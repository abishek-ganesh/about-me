/**
 * Writes build/version, served at /version: the commit this build came from and
 * nothing else. The release job (.github/scripts/release.sh) reads it to tell
 * whether Vercel really built a release.
 *
 * Runs after the build because react-scripts empties build/ first. Outside
 * Vercel there is no VERCEL_GIT_COMMIT_SHA, so no file is written.
 */
const fs = require("fs");
const path = require("path");

const sha = process.env.VERCEL_GIT_COMMIT_SHA;

if (sha) {
  fs.writeFileSync(path.join(__dirname, "..", "build", "version"), sha);
  console.log(`Wrote build/version: ${sha}`);
} else {
  console.log("No VERCEL_GIT_COMMIT_SHA, so build/version was not written.");
}
