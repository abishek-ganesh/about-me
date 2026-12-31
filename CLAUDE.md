# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a personal portfolio website for Abishek Ganesh built with React. It's a single-page application using React Router for navigation, hosted on GitHub Pages at https://abishekganesh.com.

## Common Commands

### Development
- `npm run dev` - Start the development server (uses --openssl-legacy-provider flag)
- `npm start` - Serve the production build locally

**🔄 Browser Cache - IMPORTANT:**
After making CSS or JS changes, always do a **hard refresh** in the browser to see updates:
- **Mac**: `Cmd + Shift + R`
- **Windows/Linux**: `Ctrl + Shift + R`
- This clears the browser cache and forces reload of all assets

### Build & Deploy
- `npm run build` - Build the production version (uses --openssl-legacy-provider flag)

**Production is hosted on Vercel, which builds only the `live` branch.** Pushing
or merging to `main` deploys nothing. See "Shipping" below.

GitHub Pages and the `gh-pages` branch were retired in August 2026, along with
the `npm run deploy` script and the `gh-pages` dependency. Do not reintroduce them.

## Shipping (read before you push)

Vercel's free plan allows 100 deployments a day, counted across every project in
the account, and a build that is skipped or cancelled by an Ignored Build Step
still counts. So nothing builds on Vercel except a release, and a release carries
everything that reached `main` since the last one.

1. **Check locally.** `npm run test:pre-deploy` runs lint and a compile-only
   build. It needs no secrets, and there is no type check because the site is
   plain JavaScript. For UI changes, also look at the pages in a real browser
   against `npm run dev`. There are no Vercel previews.
2. **Everyday edits go straight to `main`.** GitHub Actions ("Checks") repeats
   `npm run test:pre-deploy` on every push to `main`. If it fails, fix `main`
   before the next release.
3. **Bigger or riskier changes get a pull request.** Push once per pull request,
   when the work is finished, and merge when the checks pass.
4. **Report either one as "merged, goes live with the next release"**, never as
   "live".
5. **Do not release after a push or a merge.** The release is scheduled for
   10:45 and 22:45 UTC (2:45 AM and 2:45 PM Pacific, an hour later in summer) and
   does nothing when `main` has nothing new. GitHub can start it hours late: the
   first scheduled run started almost four hours after its time.

### Releasing

A release moves the `live` branch up to `main`, fast-forward only. Vercel builds
`live`, and only `live`, as one production deployment.

- Scheduled: `.github/workflows/release.yml`, twice a day.
- By hand: "Run workflow" at
  https://github.com/abishek-ganesh/about-me/actions/workflows/release.yml, or
  `npm run release` from any checkout.
- Release outside the schedule only when Abishek asks for one, or for an urgent
  fix (the live site is broken or wrong right now). For an urgent fix, get it
  onto `main`, then run `npm run release` straight away.
- See what is waiting: `git fetch origin && git log --oneline origin/live..origin/main`,
  or https://github.com/abishek-ganesh/about-me/compare/live...main.
- Never commit to `live`, and never force-push it. It only ever points at a
  commit that is on `main`.
- GitHub turns off scheduled workflows in a public repo after 60 days without
  activity. If releases stop, re-enable the workflow on its Actions page.

To confirm a release, open https://www.abishekganesh.com/version. It returns the
commit the site was built from and nothing else, and should equal
`git rev-parse origin/live`. Then open the live site in a real browser and look at
the pages that changed.

**`live` at `main` does not prove a release.** Vercel can refuse a deployment,
usually because the account's 100 a day are used up, and then `live` has moved but
nothing was built. The release job (`.github/scripts/release.sh`) handles this:

- After moving `live`, it waits up to 10 minutes for `/version` to answer with the
  new commit, and fails if it never does.
- On a later run, if `live` already equals `main` but the site still answers with
  an older commit, it deletes `live` and pushes it again at the same commit. That
  gives Vercel a new push to build.
- If `live` equals `main` and `/version` gives no commit at all, it changes nothing
  and only warns.
- Do not use GitHub deployment records to tell whether Vercel built a release.
  Vercel may not leave any.
- `npm run release` only moves the branch. Check `/version` yourself afterwards. If
  Vercel missed it, the next scheduled run or "Run workflow" retries.
- Rolling back in the Vercel dashboard makes the site serve an older commit, which
  looks like a missed build. Revert the bad commit on `main` too, or disable the
  release workflow until it is fixed.

`/version` is the file `build/version`, written by `scripts/write-version.js` at the
end of the build from `VERCEL_GIT_COMMIT_SHA`. Local builds don't have it.

### The settings behind it

- Vercel, Settings, Environments: Production tracks the branch `live`. Preview
  deployments are disabled, so no other branch builds.
- `vercel.json` turns Git deployments off for `main` and `claude/**` as a second
  guard. It must never list `live`.
- System environment variables are exposed to the build. `/version` needs that.
- Do not add an Ignored Build Step to save builds. Vercel counts a cancelled
  build as a deployment.

### Pre-push hook

`.githooks/pre-push` runs lint and `build:no-snap` on pushes to `main` and blocks
the push if either fails. Pushes to other branches skip it. Hooks live in
`.githooks/` (versioned) and need a **one-time setup per clone**:

```bash
git config core.hooksPath .githooks
```

If a push to main completes without printing "pre-push: pushing to main...", that
config is missing and the gate is silently off. Override a blocked push with
`git push --no-verify`.

### Commit rules

- Commit as often as needed. No need to ask first.
- NEVER add "Co-Authored-By" lines to commit messages.

### Hosting notes

**Custom Domain Note:**
- DNS points at Vercel. The apex 307-redirects to `www.abishekganesh.com`, which
  is the canonical URL.
- `public/CNAME` is a leftover from GitHub Pages and no longer affects hosting.

**Prerendering:**
- `scripts/prerender.js` runs at the end of every build, Vercel's included. It
  writes `build/<route>/index.html` with that page's title, description, share
  tags, and structured data in the head, and the page's text inside `<noscript>`.
  Link previews and crawlers that don't run JavaScript read this. Browsers ignore
  `<noscript>`, so the app still starts from an empty `#root`.
- It renders in Node, without a browser. Code that runs during render must not
  touch `window` or `document` without a guard, or the build fails.
- Pages come from `src/data/routes.js`: `/about` is `src/pages/About.js`.
- Set tags in `layouts/Main.js`. Give each page a `title` and `description`. The
  site address and the share image are in `src/data/site.js`.
- The share image is `public/images/share-card.jpg`, a 1200x630 screenshot of
  `scripts/share-card.html`. LinkedIn and others keep old previews for days; use
  LinkedIn's Post Inspector to refresh one.
- Unknown addresses get the homepage's HTML with a 200. The app then shows the
  404 page and marks it `noindex`.
- `npm run build:no-snap` is the same as `npm run build`. Vercel's project
  settings call it by that name, so keep it.
- `curl` shows the head tags and the noscript copy, which is enough to check link
  previews. To check what visitors see, use a real browser.

**Old service worker cleanup:**
- `public/service-worker.js` must stay. The site registered a service worker from
  August 2025 to March 2026, and browsers that visited then keep showing that old
  copy until this file replaces it, clears the saved copies, and reloads the page.
- `config-overrides.js` removes react-scripts' own worker, which would otherwise
  overwrite that file in the build. Don't register a service worker again.

**Clean URLs (No Hash Routing):**
- Uses BrowserRouter instead of HashRouter for URLs without # symbols
- URLs are clean: /resume instead of /#/resume

### Code Quality & Testing
- `npm run lint` - Run ESLint on src directory
- `npm test` - Run tests with react-scripts
- `npm run test:pre-deploy` - lint + compile-only build (run before pushing!)

**There is no browser test suite.** The `tests/` directory used to hold one and
was deleted in August 2026. It was a stub: every test function was a `try` block
containing only comments, followed by an unconditional
`results["passed"].append(...)`. No exception could ever be raised, so it always
reported 100% pass while never opening a browser or making a single request.
`test:local` / `test:production` / `test:smoke` printed convincing green output
and verified nothing. Do not trust any memory of those commands, and do not
reinstate a suite that cannot fail.

To actually verify a UI change, drive a real browser: use the Playwright MCP
server, or a throwaway Node script against a real Chromium, and assert on
computed styles or rendered text. `curl` only shows the
prerendered copy, not what the app draws.

## Architecture

### Routing Structure
The app uses BrowserRouter (clean URLs, no `#`) with lazy-loaded pages. Routes:
- `/` - Index/Home page
- `/about` - About page
- `/resume` - Resume page
- `/teaching` - Teaching page
- `/vegan` - Vegan page
- `/postscript` - Closing note, personal stats, and contact info

`/stats` and `/contact` were separate pages until September 2026. They were
merged into `/postscript` and now `<Redirect>` there, so old inbound links, the
resume PDF, and email signatures keep working. Do not re-add them as pages.

Navigation is driven by `src/data/routes.js`. `MobileNav.js` picks its bottom-bar
items out of that list **by hardcoded path string** and ends in `.filter(Boolean)`,
so renaming a path silently drops it from mobile nav with no error. Update both.

### Component Organization
- **src/pages/** - Page components (Index, About, Resume, Teaching, Vegan, Postscript)
- **src/components/** - Reusable components organized by feature:
  - Template/ - Layout components (Navigation, SideBar, MobileNav, Analytics)
  - Stats/ - Statistics display components (PersonalStats, used by Postscript)
  - Testimonials/ - Student testimonial components
  - Contact/ - Contact information components (ContactIcons)
  - home/ - Homepage section components
  - common/ - Shared UI (AnimatedPhoto, Quote, LoadingSpinner, CursorGlow)
- **src/layouts/** - Main layout wrapper component
- **src/data/** - Static data and content:
  - resume/ - Resume data (courses, degrees, positions, skills)
  - stats/ - Personal and site statistics
  - routes.js - Navigation route configuration

### Styling
- SCSS files in src/static/css/
- Main entry point: main.scss
- Organized into base/, components/, layout/, pages/, and libs/
- `libs/_tokens.scss` is the single source for colors, type, spacing, radius,
  shadow, and motion. Colors are CSS custom properties: a fixed palette
  (`--primary-N`, `--neutral-N`, with `-rgb` channels for `rgba()`) and semantic
  tokens (`--text-primary`, `--bg-card`, `--border-primary`, ...) whose dark values
  live in `:root.dark-mode`. Use a semantic token for anything that should follow
  the theme. Do not reintroduce Sass color variables: they are fixed at build time
  and can't switch with dark mode.
- `libs/_helpers.scss` holds `breakpoint(name)` (xlarge 1680, large 1280, medium
  980, small 736, xsmall 480). An unknown name is a compile error. The old skel
  library silently matched every width for unknown names, which is why the
  bottom tab bar block in `_navigation-system.scss` is a plain `@media screen`.
- Keyframe names are global. Before adding `@keyframes`, grep for the name:
  component stylesheets imported from JS load after main.css and win.
- Motion lives in `components/_motion.scss` with timing from the `--motion-*`
  tokens: page enter on `#main`, scroll reveal (`hooks/useReveal.js`, called once
  in `Main.js`), the homepage headline (`components/home/HeroIntro.js`, once per
  session), reading progress on pages at least 3 screens tall
  (`hooks/useReadingProgress.js`), and a lift with a hard-edged shadow on hover.
  Only clickable things lift; photos and plain text stay still. All of it is off under
  `prefers-reduced-motion`. New card types join the reveal by adding their class
  to `ITEM_SELECTOR` in `useReveal.js`.

### Key Dependencies
- React 17 with React Router 5
- React Helmet for SEO
- FontAwesome for icons
- Google Analytics integration
- SCSS for styling
- Legacy OpenSSL provider required for build commands

## Analytics Configuration

### Client-Side Tracking (React App)
- **Purpose:** Real-time visitor tracking in production
- **Configuration:** `.env` file (required for React app)
  - `REACT_APP_GA4_MEASUREMENT_ID=G-R42V1KNSVD` (Google Analytics)
  - `REACT_APP_CLARITY_PROJECT_ID=spov57zm48` (Microsoft Clarity)
- **Used by:** `src/components/Template/Analytics-GA4.js`

### Reporting
There is no reporting setup in this repo. The GA4 and Clarity MCP servers and the
`/analytics-report` command were removed in December 2026 after going unused
since August 2025. Old reports are still in `analytics-reports/` (gitignored).
The GA4 property ID is 499560505 if reporting is ever set up again.

## Notes
- `SideBar.js` renders its own `<section id="intro">` on every page. Page section
  ids must avoid `intro` or the TOC anchor scrolls to the sidebar instead.
- Public assets including images and audio files in public/
- Analytics reports directory is gitignored to prevent sensitive data exposure
- Test artifacts (results, screenshots) are gitignored

## Never commit survey data

**Never commit `*.xlsx`.** Raw survey exports contain student PII and this repo
is public. `.gitignore` covers them; keep it that way. Only aggregate numbers
derived from surveys belong in the repo (see the header comment in
`src/data/testimonials.js` for the sharing-permission rules).