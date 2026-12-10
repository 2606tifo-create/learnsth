"use strict";
const path = require("node:path");
const { projectRoot } = require("./build-dependencies.cjs");
const { compileDesign } = require("./build-design.cjs");
const { preparePackage, packageOutputs } = require("./build-package.cjs");
const { publishFiles } = require("./build-outputs.cjs");

async function build({ root = projectRoot, outputDirectory = path.join(root, "outputs"),
  compiledDirectory = path.join(root, "work/v30"), assetsDirectory, manifestPath, renameFile, ...options } = {}) {
  const compiled = await compileDesign({ root, ...options });
  require("./privacy-audit.cjs").auditPrivacy(root, options);
  const prepared = await preparePackage({ root, compiled, assetsDirectory, manifestPath });
  // Neither HTML variant nor an old package is replaced while inputs are still being checked.
  publishFiles([
    { directory: compiledDirectory, file: "design.compiled.css", data: compiled.css },
    { directory: compiledDirectory, file: "motion.bundle.js", data: compiled.motion },
    ...packageOutputs(prepared, outputDirectory)
  ], { root, renameFile });
  return prepared.summary;
}

module.exports = { build };
if (require.main === module) build().then(result => {
  console.log("V 3.0 complete build verified:", result.files, "package files; root index.html;",
    result.htmlBytes, "HTML bytes;", result.offlineBytes, "portable HTML bytes;", result.bytes, "ZIP bytes.");
}).catch(error => { console.error(error); process.exitCode = 1; });
