"use strict";
const fs = require("node:fs"), path = require("node:path"), vm = require("node:vm");
const { projectRoot, loadTool } = require("./build-dependencies.cjs");
const JSZip = loadTool("jszip");
const { readText, offlineClient, serviceWorker, renderApplication, embeddedFiles } = require("./build-assembly.cjs");
const { compileDesign } = require("./build-design.cjs");
const { loadAssets, sha256 } = require("./build-assets.cjs");
const { relativeFile } = require("./build-paths.cjs");
const { publishFiles } = require("./build-outputs.cjs");
const { buildLicenses } = require("./build-licenses.cjs");
const { seoFiles, seoHeaders, verifySeoPackage } = require("./build-seo.cjs");

function buildHeaders(root) {
  let headers = readText(root, "work/v30/_headers").trim() + "\n";
  for (const name of ["tesseract-core-lstm", "tesseract-core-simd-lstm", "tesseract-core-relaxedsimd-lstm"]) {
    headers += "/ocr/core/" + name + ".wasm\n  Content-Type: application/wasm\n";
    headers += "/ocr/core/" + name + ".wasm.js\n  Content-Type: application/javascript; charset=utf-8\n";
  }
  for (const lang of ["eng", "deu"]) headers += "/ocr/lang/" + lang + ".traineddata\n  Content-Type: application/octet-stream\n";
  for (const script of ["tesseract.min.js", "worker.min.js"])
    headers += "/ocr/" + script + "\n  Content-Type: application/javascript; charset=utf-8\n";
  return headers + seoHeaders();
}

const generatedNames = Object.freeze(["index.html", "manifest.webmanifest", "offline-app.js", "sw.js",
  "_headers", "learnsth-offline.html", "ANLEITUNG.txt", "OPEN-SOURCE-LICENSES.txt", "robots.txt", "sitemap.xml"]);

function requireFile(files, file, label) {
  relativeFile(file);
  if (!files.has(file)) throw new Error(label + ": missing package file " + file);
  return files.get(file);
}

function validateHtmlReferences(files, file) {
  // Keep opening script tags, discard only executable bodies and style contents.
  const markup = files.get(file).toString("utf8")
    .replace(/(<script\b[^>]*>)[\s\S]*?<\/script>/gi, "$1</script>")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "");
  for (const tag of markup.matchAll(/<(?:script|link|img|a|source)\b[^>]*>/gi)) {
    for (const attribute of tag[0].matchAll(/\b(?:src|href)\s*=\s*(["'])(.*?)\1/gi)) {
      const url = attribute[2];
      if (!url || url.startsWith("#") || /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(url)) continue;
      const reference = decodeURIComponent(url.split(/[?#]/)[0]).replace(/^\.?\//, "") || "index.html";
      requireFile(files, reference, file);
      if (file === "learnsth-offline.html")
        throw new Error("Portable HTML must not require adjacent files: " + reference);
    }
  }
}

function verifyPackageFiles(files, assets) {
  const expected = [...generatedNames, ...assets.keys()].sort();
  assertFileList(Array.from(files.keys()).sort(), expected, "Package");
  for (const file of generatedNames) requireFile(files, file, "Package");
  for (const [file, bytes] of assets)
    if (!bytes.equals(files.get(file))) throw new Error("Package asset differs: " + file);
  for (const file of ["index.html", "learnsth-offline.html"]) validateHtmlReferences(files, file);
  verifySeoPackage(files);
  const manifest = JSON.parse(files.get("manifest.webmanifest").toString("utf8"));
  if (!manifest.name || !Array.isArray(manifest.icons) || !manifest.icons.length
    || !["standalone", "fullscreen", "minimal-ui"].includes(manifest.display))
    throw new Error("Invalid app manifest");
  const start = (manifest.start_url || "./").split(/[?#]/)[0].replace(/^\.?\//, "") || "index.html";
  requireFile(files, start, "Manifest start_url");
  for (const icon of manifest.icons) {
    const bytes = requireFile(files, typeof icon.src === "string" ? icon.src.split(/[?#]/)[0] : icon.src, "Manifest icon");
    if (icon.type !== "image/png" || bytes.length < 24
      || !bytes.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex"))
      || icon.sizes !== bytes.readUInt32BE(16) + "x" + bytes.readUInt32BE(20))
      throw new Error("Manifest icon dimensions differ: " + icon.src);
  }
  const worker = files.get("sw.js").toString("utf8");
  let ocrFiles;
  for (const name of ["FILES", "OCR_FILES"]) {
    const array = worker.match(new RegExp("const " + name + " = (\\[[\\s\\S]*?\\]);"));
    if (!array) throw new Error("Service worker file inventory missing: " + name);
    const references = vm.runInNewContext(array[1], {}, { timeout: 1000 });
    if (!Array.isArray(references)) throw new Error("Service worker file inventory invalid: " + name);
    for (const reference of references) requireFile(files, reference.replace(/^\.\//, ""), "Service worker " + name);
    if (name === "OCR_FILES") ocrFiles = Array.from(references);
  }
  const fingerprintSource = worker.match(/const OCR_ASSETS = ([^\r\n]+);/);
  if (!fingerprintSource) throw new Error("Service worker OCR fingerprints missing");
  const fingerprints = JSON.parse(fingerprintSource[1]);
  assertFileList(Object.keys(fingerprints).sort(), ocrFiles.slice().sort(), "OCR fingerprints");
  for (const [file, metadata] of Object.entries(fingerprints)) {
    const bytes = requireFile(files, file.replace(/^\.\//, ""), "OCR fingerprints");
    if (metadata.bytes !== bytes.length || metadata.sha256 !== sha256(bytes))
      throw new Error("OCR fingerprint differs: " + file);
  }
  const html = files.get("index.html").toString("utf8"), offline = files.get("learnsth-offline.html").toString("utf8");
  if (/<script[^>]+id="learnnovas-ocr-assets"/.test(html)) throw new Error("Large OCR payload should never enter normal index");
  const payload = offline.match(/<script id="learnnovas-ocr-assets" type="application\/json">([\s\S]*?)<\/script>/);
  if (!payload) throw new Error("Portable OCR payload missing");
  const embedded = JSON.parse(payload[1]);
  assertFileList(Object.keys(embedded).sort(), embeddedFiles.slice().sort(), "Portable OCR");
  for (const file of embeddedFiles)
    if (!Buffer.from(embedded[file], "base64").equals(requireFile(files, "ocr/" + file, "Portable OCR")))
      throw new Error("Portable asset differs: " + file);
}

function assertFileList(actual, expected, label) {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error(label + " file list differs");
}

async function verifyZip(bytes, files) {
  const checked = await JSZip.loadAsync(bytes, { checkCRC32: true });
  for (const entry of Object.values(checked.files))
    if (entry.dir || entry.unsafeOriginalName !== entry.name) throw new Error("Unexpected or unsafe ZIP entry: " + entry.name);
  assertFileList(Object.values(checked.files).filter(entry => !entry.dir).map(entry => entry.name).sort(),
    Array.from(files.keys()).sort(), "ZIP");
  if (!checked.file("index.html")) throw new Error("ZIP root index.html missing");
  for (const [file, data] of files) {
    const entry = checked.file(file);
    if (!entry || !(await entry.async("nodebuffer")).equals(data)) throw new Error("ZIP content differs: " + file);
  }
}

async function preparePackage({ root = projectRoot, compiled, assetsDirectory, manifestPath } = {}) {
  if (!compiled) throw new Error("Compiled source snapshot is required");
  const { sources, version, css, motion, firebase, html } = compiled;
  if (html !== renderApplication(sources, { css, motion, firebase, version }))
    throw new Error("Compiled HTML differs from its source snapshot");
  const assets = loadAssets({ root, assetsDirectory, manifestPath });
  const readAsset = file => requireFile(assets, file, "Source assets");
  const client = offlineClient(root, version), worker = serviceWorker(root, version);
  const offline = renderApplication(sources, { css, motion, firebase, version, portable: true, readAsset, client });
  const manifest = readText(root, "work/v30/manifest.webmanifest");
  const generated = {
    ...seoFiles(sources.seo),
    "index.html": html, "manifest.webmanifest": manifest, "offline-app.js": client, "sw.js": worker,
    "_headers": buildHeaders(root), "learnsth-offline.html": offline,
    "ANLEITUNG.txt": readText(root, "work/custom/ANLEITUNG.txt"),
    "OPEN-SOURCE-LICENSES.txt": buildLicenses(root, readAsset)
  };
  const files = new Map(Object.entries(generated).map(([file, text]) => [file, Buffer.from(text)]));
  for (const [file, bytes] of assets) files.set(file, bytes);
  verifyPackageFiles(files, assets);
  const zip = new JSZip();
  // Stable ordering and timestamps make identical inputs produce identical archives.
  for (const file of Array.from(files.keys()).sort())
    zip.file(file, files.get(file), { date: new Date("2000-01-01T00:00:00Z"), createFolders: false });
  const bytes = await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" });
  await verifyZip(bytes, files);
  return { files, bytes, summary: { files: files.size, bytes: bytes.length,
    htmlBytes: Buffer.byteLength(html), offlineBytes: Buffer.byteLength(offline) } };
}

function packageOutputs(prepared, outputDirectory) {
  return [...Array.from(prepared.files, ([file, data]) => ({ directory: outputDirectory, file, data })),
    { directory: outputDirectory, file: "learnsth-v3.0.zip", data: prepared.bytes }];
}

async function buildPackage({ root = projectRoot, outputDirectory = path.join(root, "outputs"),
  compiledDirectory = path.join(root, "work/v30"), assetsDirectory, manifestPath, renameFile, ...options } = {}) {
  const compiled = await compileDesign({ root, ...options });
  if (compiled.html !== fs.readFileSync(path.join(outputDirectory, "index.html"), "utf8"))
    throw new Error("index.html does not match the current sources; run build-design.cjs or build.cjs before packaging");
  const prepared = await preparePackage({ root, compiled, assetsDirectory, manifestPath });
  publishFiles([
    { directory: compiledDirectory, file: "design.compiled.css", data: compiled.css },
    { directory: compiledDirectory, file: "motion.bundle.js", data: compiled.motion },
    ...packageOutputs(prepared, outputDirectory)
  ], { root, renameFile });
  return prepared.summary;
}

module.exports = { buildPackage, preparePackage, packageOutputs, verifyPackageFiles, verifyZip, generatedNames };
if (require.main === module) buildPackage().then(result => {
  console.log("V 3.0 package verified:", result.files, "files with matching content, root index.html,",
    result.bytes, "bytes; normal HTML:", result.htmlBytes, "bytes; single-file HTML:", result.offlineBytes,
    "bytes; seven embedded OCR assets match.");
}).catch(error => { console.error(error); process.exitCode = 1; });
