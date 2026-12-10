"use strict";
const path = require("node:path"), { spawnSync } = require("node:child_process");
const { projectRoot } = require("./build-dependencies.cjs");
const checks = Object.freeze([
  "work/v30/check-publication-io.cjs",
  "work/v30/check-search-scaling.cjs",
  "work/v30/check-test-workspace.cjs",
  "work/v30/check-screen-updates.cjs",
  "work/v30/check-storage-iteration.cjs",
  "work/v30/check-learning-areas.cjs",
  "work/v30/check-module-isolation.cjs",
  "work/v30/check-security-boundaries.cjs",
  "work/v30/check-irregular-verbs.cjs", "work/v30/check-irregular-review.cjs",
  "work/v30/check-custom-import.cjs",
  "work/v30/check-math.cjs", "work/v30/check-math-integration.cjs",
  "work/v30/check-ui-clarity.cjs", "work/v30/check-settings.cjs", "work/v30/check-subject-settings.cjs", "work/v30/check-expressive.cjs", "work/v30/check-rights.cjs",
  "work/v30/check-home-search.cjs",
  "work/v30/check-interface-options.cjs",
  "work/v30/check-school-sections.cjs",
  "work/v30/check-subject-resume.cjs",
  "work/v30/check-geometry.cjs",
  "work/v30/check-math-theory.cjs",
  "work/v30/check-math-hub.cjs",
  "work/v30/check-pythagoras.cjs",
  "work/v30/check-primes.cjs",
  "work/v30/check-prime-factors.cjs",
  "work/v30/check-spelling.cjs", "work/v30/check-german-feedback.cjs",
  "work/v30/check-learning-packs.cjs",
  "work/v30/check-learning-polish.cjs", "work/v30/check-study-card.cjs", "work/v30/check-theory-actions.cjs",
  "work/v30/check-music.cjs",
  "work/v30/check-music-practice.cjs",
  "work/v30/check-music-input.cjs",
  "work/v30/check-music-setup.cjs",
  "work/v30/check-tracing-guide.cjs",
  "work/v30/check-subject-hubs.cjs",
  "work/v30/check-word-classes.cjs",
  "work/v30/check-style.cjs",
  "work/v30/check-layout.cjs",
  "work/v30/check-vocabulary-text.cjs",
  "work/v30/check-abc.cjs",
  "work/v30/check-tracing.cjs",
  "work/v30/check-grammar-rules.cjs",
  "work/v30/check-grammar-integration.cjs",
  "work/v30/check-grammar-paper.cjs",
  "work/v30/check-grammar-progress.cjs",
  "work/v30/check-grammar-cloud.cjs",
  "work/v30/check-branding.cjs",
  "work/v30/check-seo.cjs",
  "work/v30/check-cloud-scheduler.cjs", "work/v30/check-cloud-local-first.cjs", "work/v30/check-cloud.cjs", "work/v30/check-launch.cjs",
  "work/v30/check-privacy.cjs", "work/v30/check-browser-storage.cjs", "work/v30/check-storage-login.cjs", "work/v30/check-progress-tabs.cjs",
  "work/v30/check-mode-errors.cjs", "work/v30/check-paper-rules.cjs", "work/v30/check-paper-integration.cjs", "work/v30/check-paper-flow.cjs",
  "work/v30/check-paper-self.cjs",
  "work/v30/check-progress-tabs-app.cjs", "work/v30/check-blocked-storage-app.cjs",
  "work/v30/check-vocabulary-ids.cjs", "work/custom/check-custom-store.cjs",
  "work/custom/check-vocabulary-archive.cjs", "work/custom/check-integration.cjs",
  "work/v30/check-architecture.cjs", "work/v30/check-app-modules.cjs",
  "work/v30/check-journeys.cjs", "work/v30/check-writing.cjs", "work/custom/check-ocr.cjs",
  "work/custom/check-offline-custom.cjs", "work/custom/check-ocr-cache.cjs",
  "work/v30/check-offline.cjs", "work/v30/check-design.cjs",
  "work/v30/check-build.cjs", "work/v30/check-deliverables.cjs",
  "work/v30/check-toolchain.cjs", "work/v30/check-source-export.cjs"
]);
async function run() {
  if (process.env.LEARNSTH_CLOUD_CHECK) {
    throw new Error("Volltest abgebrochen: LEARNSTH_CLOUD_CHECK vor npm test entfernen.");
  }
  process.chdir(projectRoot);
  const runId=Date.now()+"-"+process.pid;
  console.log("Test artifacts: work/build-tests/runs/"+runId+" (retained; no automatic cleanup)");
  const { build } = require("./build.cjs");
  await build();
  for (const file of checks) {
    console.log("\nCHECK " + file);
    const result = spawnSync(process.execPath, [path.join(projectRoot, file)], { cwd: projectRoot, stdio: "inherit", env:{...process.env,LEARNSTH_TEST_RUN:runId} });
    if (result.error) throw result.error;
    if (result.status !== 0) throw new Error("Prüfung fehlgeschlagen: " + file + " (" + result.status + ")");
  }
  console.log("\nPASS All " + checks.length + " portable test suites completed. Browser/device APIs are simulated; no real browser data is touched.");
}
module.exports = { checks, run };
if (require.main === module) run().catch(error => { console.error(error); process.exitCode = 1; });
