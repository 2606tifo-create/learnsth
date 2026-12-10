"use strict";
const fs = require("node:fs"), path = require("node:path");
const { projectRoot, loadTool } = require("./build-dependencies.cjs");
const { appFiles } = require("./build-assembly.cjs");
const { loadAssets, sha256 } = require("./build-assets.cjs");
const { childPath, relativeFile, assertNoSymlinks } = require("./build-paths.cjs");
const { publishFiles } = require("./build-outputs.cjs");
const { checks } = require("./run-checks.cjs");
const JSZip = loadTool("jszip");

function sourceFiles(root = projectRoot) {
  // An explicit inventory excludes browser profiles, photos, node_modules,
  // generated outputs, old installers and private diagnostic caches.
  const names = ["AGENTS.md", "COPYRIGHT.md", "package.json", "package-lock.json", ".npmrc", ".node-version", ".ignore",
    "docs/DESIGN-UX.md", "docs/LEARNING-CONTENT.md", "docs/TEST-STRATEGY.md", "docs/PRIVACY.md",
    "docs/PROJECT-DECISIONS.md",
    "docs/IDEAS-BACKLOG.md",
    "docs/REQUIREMENTS.md",
    "work/active/HANDOFF.md",
    "docs/requirements/20261122-design-und-entwicklung.txt",
    "docs/requirements/20261122-projektgedaechtnis.txt",
    ...["README.md","preview.cjs","firebase.preview.json","run-firebase-emulator.ps1","check-firebase-emulator.cjs"].map(file => "work/20261121-local-preview/" + file),
    "work/archives/entwicklungsrichtlinien-bis-20261121.md",
    ...["learnsth-original.png","learnsth-logo.png","build-icons.ps1","ASSETS.md"].map(file=>"work/v30/branding/"+file),
    ...["README.md","baseline.html","check-paper-integration.cjs","app/paper-controller.js","app/paper-view.js","app/paper-codec.js","app/paper-rules.js"].map(file=>"work/archives/20261029-paper-ocr/"+file),
    ...["README.md","baseline.html","custom-controller.js","check-integration.cjs"].map(file=>"work/archives/20261030-custom-photo/"+file),
    ...["README.md","ARCHIVE-MANIFEST.json","baseline.html","check-grammar-paper.cjs","app/grammar-paper-rules.js","app/grammar-paper-view.js","app/grammar-paper-controller.js"].map(file=>"work/archives/20261114-grammar-paper-ocr/"+file),
    ...["baseline.html", "design.css", "interface.css", "settings-motion.css", "navigation-motion.css", "practice-motion.css", "search-filters.css", "settings-pages.css", "motion-entry.js", "browser-storage.js", "mode-error-rules.js", "progress-store.js",
      "firebase-entry.js", "firebase-config.json", "firebase-LICENSE.txt", "firestore.rules", "FIREBASE.md", "cloud-workspace.js", "cloud-merge.js", "cloud-sync.js",
      "material-icons.json", "material-symbols-LICENSE.txt",
      "offline-app.js", "manifest.webmanifest", "_headers", "build-config.json", "assets-manifest.json", "BUILD.md", "ARCHITECTURE.md", "IRREGULAR-VERBS.md",
      "privacy-catalog.json", "privacy-audit.cjs", "privacy-consent.js", "build-dependencies.cjs", "build-assembly.cjs", "build-template.cjs", "build-design.cjs", "build-package.cjs", "build-production.cjs", "build-licenses.cjs",
      "build-assets.cjs", "build-paths.cjs", "build-outputs.cjs", "build-isolation.cjs", "build.cjs", "fetch-packages.cjs", "seo.json", "build-seo.cjs", "build-live-seo.cjs",
      "run-checks.cjs", "test-workspace.cjs", "package-source.cjs", "dom-harness.cjs", "music-setup-test-helpers.cjs"].map(file => "work/v30/" + file),
    ...["custom.css", "custom-store.js", "custom-controller.js", "ocr-image.js", "ocr-quality.cjs", "ocr-parser.js", "ocr.js", "sw-custom.js",
      "ANLEITUNG.txt", "service-worker-harness.cjs"].map(file => "work/custom/" + file),
    "work/v30/app/main.template.js",
    ...Object.values(appFiles).map(file => "work/v30/app/" + file),
    ...["archive-compatibility.zip", "vocabulary-compatibility.zip", "storage-compatibility.zip", "pre-custom.html", "pre-learnnovas.html", "pre-paper-design.css"]
      .map(file => "work/v30/fixtures/" + file),
    ...checks,
    ...Array.from(loadAssets({ root }).keys(), file => "work/v30/assets/" + file)];
  if (new Set(names).size !== names.length) throw new Error("Duplicate source package entry");
  return new Map(names.sort().map(file => {
    const target = childPath(root, file);
    assertNoSymlinks(target);
    if (!fs.statSync(target).isFile()) throw new Error("Source is not a regular file: " + file);
    return [file, fs.readFileSync(target)];
  }));
}

async function verifySourceZip(bytes, files) {
  const archive = await JSZip.loadAsync(bytes, { checkCRC32: true });
  for (const file of ["AGENTS.md", "package.json"])
    if (!files.has(file) || !archive.file(file)) throw new Error("Required root source file missing: " + file);
  for (const entry of Object.values(archive.files)) {
    relativeFile(entry.name);
    if (entry.dir || (entry.unsafeOriginalName && entry.unsafeOriginalName !== entry.name))
      throw new Error("Unsafe source ZIP entry: " + entry.name);
  }
  const names = Object.values(archive.files).filter(entry => !entry.dir).map(entry => entry.name).sort();
  if (JSON.stringify(names) !== JSON.stringify([...files.keys(), "SOURCE-MANIFEST.json"].sort()))
    throw new Error("Source ZIP inventory differs");
  const manifest = JSON.parse(await archive.file("SOURCE-MANIFEST.json").async("string"));
  if (manifest.format !== 1 || JSON.stringify(Object.keys(manifest.files).sort()) !== JSON.stringify([...files.keys()].sort()))
    throw new Error("Source ZIP checksums inventory differs");
  for (const [file, original] of files) {
    const restored = await archive.file(file).async("nodebuffer");
    if (!restored.equals(original) || manifest.files[file] !== sha256(restored))
      throw new Error("Source ZIP content or checksum differs: " + file);
  }
  return archive;
}

async function prepareSource({ root = projectRoot } = {}) {
  const files = sourceFiles(root);
  const manifest = Buffer.from(JSON.stringify({ format: 1,
    note: "Development sources and synthetic compatibility fixtures. No browser data, private photos, dependencies or generated site outputs.",
    files: Object.fromEntries([...files].map(([name, bytes]) => [name, sha256(bytes)])) }, null, 2) + "\n");
  const archive = new JSZip();
  for (const [file, bytes] of [...files, ["SOURCE-MANIFEST.json", manifest]].sort(([a], [b]) => a.localeCompare(b, "en")))
    archive.file(file, bytes, { date: new Date("2000-01-01T00:00:00Z"), createFolders: false });
  const bytes = await archive.generateAsync({ type: "nodebuffer", compression: "DEFLATE" });
  await verifySourceZip(bytes, files);
  return { files, bytes };
}

async function packageSource({ root = projectRoot, outputDirectory = path.join(root, "outputs") } = {}) {
  const { files, bytes } = await prepareSource({ root });
  publishFiles([{ directory: outputDirectory, file: "learnsth-quellprojekt.zip", data: bytes }], { root });
  return { files: files.size + 1, bytes: bytes.length };
}
module.exports = { sourceFiles, prepareSource, verifySourceZip, packageSource };
if (require.main === module) packageSource().then(result => {
  console.log("PASS Source project ZIP verified: " + result.files + " entries, " + result.bytes + " bytes. Setup: npm ci; npm test. Netlify uses learnsth-v3.0.zip.");
}).catch(error => { console.error(error); process.exitCode = 1; });
