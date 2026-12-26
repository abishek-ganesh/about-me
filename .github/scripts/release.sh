#!/usr/bin/env bash
# Moves the `live` branch up to main and makes sure the site really changed.
#
# Vercel builds production from `live` only, so moving `live` is the release.
# Vercel can refuse a deployment (the free plan allows 100 a day across the
# whole account). A refusal leaves `live` at main with nothing built, so
# "live equals main" is not proof of a release. The proof is the site itself:
# $SITE_URL/version answers with the commit it was built from
# (scripts/write-version.js). When `live` is at main and the site still serves
# an older commit, the next run pushes `live` again instead of skipping.
#
# Needs: a full checkout, SITE_URL, and a token allowed to write contents.
# See CLAUDE.md, "Shipping".
set -euo pipefail

SITE_URL="${SITE_URL:?}"
SUMMARY="${GITHUB_STEP_SUMMARY:-/dev/null}"
BUILD_WAIT="${BUILD_WAIT:-600}" # seconds for Vercel to build and switch the site over
POLL="${POLL:-10}"

say() { echo "$1" | tee -a "$SUMMARY"; }

# The commit the site is serving, or "unknown" when it gives none. Without a
# /version file the site answers with its HTML shell, which also means unknown.
site_sha() {
  local answer
  answer=$(curl -fsSL --max-time 15 "$SITE_URL/version" 2>/dev/null | head -c 200 | tr -d '[:space:]' || true)
  if [[ "$answer" =~ ^[0-9a-f]{40}$ ]]; then
    echo "$answer"
  else
    echo unknown
  fi
}

# Waits until the site serves the commit. Fails when the time runs out.
wait_for_site() {
  local sha=$1 waited=0
  while [ "$(site_sha)" != "$sha" ]; do
    if [ "$waited" -ge "$BUILD_WAIT" ]; then
      return 1
    fi
    sleep "$POLL"
    waited=$((waited + POLL))
  done
}

git fetch --quiet origin main
main_sha=$(git rev-parse origin/main)
if git fetch --quiet origin live 2>/dev/null; then
  live_sha=$(git rev-parse FETCH_HEAD)
else
  live_sha=""
fi

if [ "$main_sha" = "$live_sha" ]; then
  # A release pushed moments ago may still be building, so an older commit gets
  # the full wait before it counts as a missed build.
  serving=$(site_sha)
  if [ "$serving" != unknown ] && wait_for_site "$main_sha"; then
    say "Nothing new on main, and the site serves ${main_sha:0:7}. No deployment made."
    exit 0
  fi
  serving=$(site_sha)
  if [ "$serving" = unknown ]; then
    echo "::warning::$SITE_URL/version did not answer with a commit, so this run cannot tell whether the last release was built. Nothing was changed."
    say "Nothing new on main. Could not confirm that the site serves the last release."
    exit 0
  fi
  if ! git merge-base --is-ancestor "$serving" "$main_sha" 2>/dev/null; then
    echo "::error::The site serves ${serving:0:7}, which is not an older commit of main. Nothing was changed."
    exit 1
  fi
  say "live is at main, but the site still serves ${serving:0:7}. Vercel refused that release or its build failed. Trying again."
  # Vercel only reacts to a push, and pushing an unchanged branch does nothing,
  # so the branch is removed and put back at the same commit. If the second push
  # fails, the next run finds no `live` and creates it.
  git push origin ":refs/heads/live"
  sleep 5
  git push origin "$main_sha:refs/heads/live"
else
  if [ -n "$live_sha" ] && ! git merge-base --is-ancestor "$live_sha" "$main_sha"; then
    echo "::error::live has commits that main does not. Merge them into main first; a release never rewrites live."
    exit 1
  fi
  {
    echo "## Moving live up to main"
    echo
    if [ -n "$live_sha" ]; then
      git log --format='- %s' "$live_sha..$main_sha"
    else
      echo "- live did not exist. Creating it at: $(git log -1 --format=%s "$main_sha")"
    fi
    echo
  } >>"$SUMMARY"
  git push origin "$main_sha:refs/heads/live"
  echo "live is now at $main_sha."
fi

if wait_for_site "$main_sha"; then
  say "The site is serving ${main_sha:0:7}. Released."
  exit 0
fi

serving=$(site_sha)
echo "::error::live is at ${main_sha:0:7}, but after $BUILD_WAIT seconds $SITE_URL/version answers with: ${serving:0:7}. Vercel refused the deployment (usually the account's 100 a day are used up), or the build failed or is still queued. The next run checks again."
say "Not confirmed: the site does not serve ${main_sha:0:7}. The next run checks again."
exit 1
