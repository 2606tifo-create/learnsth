"use strict";
const fs = require("node:fs"), path = require("node:path");
const { projectRoot, loadTool, packageDirectory } = require("./build-dependencies.cjs");
const tailwind = loadTool("tailwindcss"), esbuild = loadTool("esbuild");
const { readVersion, loadSources, renderApplication } = require("./build-assembly.cjs");
const { publishFiles } = require("./build-outputs.cjs");

async function compileDesign({ root = projectRoot, templatePath = "work/v30/baseline.html", appDirectory = "work/v30/app" } = {}) {
  const base = path.resolve(root, "work/v30");
  const sources = loadSources(root, templatePath, appDirectory), version = readVersion(root);
  const compiled = await tailwind.compile(fs.readFileSync(base + "/design.css", "utf8") + "\n"
    + fs.readFileSync(path.join(root, "work/custom/custom.css"), "utf8"), {
    base,
    loadStylesheet: async (id, from) => {
      const file = id === "tailwindcss" ? path.join(packageDirectory("tailwindcss"), "index.css")
        : id.startsWith("tailwindcss/") ? path.join(packageDirectory("tailwindcss"), id.slice("tailwindcss/".length)) : path.resolve(from, id);
      return { path: file, base: path.dirname(file), content: fs.readFileSync(file, "utf8") };
    }
  });
  const css = esbuild.transformSync(compiled.build([]), { loader: "css", minify: true,
    target: ["chrome111", "safari16.4", "firefox128"] }).code;
  const motion = esbuild.buildSync({ stdin: { contents: fs.readFileSync(base + "/motion-entry.js", "utf8"),
    resolveDir: projectRoot, sourcefile: "work/v30/motion-entry.js" }, bundle: true, minify: true,
    format: "iife", globalName: "LearnMotion", target: "es2020", write: false, legalComments: "inline" }).outputFiles[0].text;
  const firebase = esbuild.buildSync({ stdin: { contents: fs.readFileSync(base + "/firebase-entry.js", "utf8"),
    resolveDir: projectRoot, sourcefile: "work/v30/firebase-entry.js" }, bundle: true, minify: true,
    format: "iife", globalName: "LearnFirebaseSdk", target: "es2020", write: false, legalComments: "inline" }).outputFiles[0].text;
  const html = renderApplication(sources, { css, motion, firebase, version });
  return { sources, version, css, motion, firebase, html };
}

async function buildDesign({ root = projectRoot, outputDirectory = path.join(root, "outputs"),
  compiledDirectory = path.join(root, "work/v30"), renameFile, ...options } = {}) {
  const compiled = await compileDesign({ root, ...options });
  require("./privacy-audit.cjs").auditPrivacy(root, options);
  publishFiles([
    { directory: compiledDirectory, file: "design.compiled.css", data: compiled.css },
    { directory: compiledDirectory, file: "motion.bundle.js", data: compiled.motion },
    { directory: outputDirectory, file: "index.html", data: compiled.html }
  ], { root, renameFile });
  return compiled;
}

module.exports = { compileDesign, buildDesign };
if (require.main === module) buildDesign().then(({ css, motion, html }) => {
  console.log("V 3.0 design built: Tailwind CSS", Buffer.byteLength(css), "bytes; Motion mini bundle",
    Buffer.byteLength(motion), "bytes; validated HTML", Buffer.byteLength(html), "bytes.");
}).catch(error => { console.error(error); process.exitCode = 1; });
