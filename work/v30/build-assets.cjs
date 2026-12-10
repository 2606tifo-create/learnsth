"use strict";
const fs = require("node:fs"), path = require("node:path"), crypto = require("node:crypto");
const { childPath, relativeFile, assertNoSymlinks } = require("./build-paths.cjs");
const { embeddedFiles } = require("./build-assembly.cjs");

const requiredAssets = Object.freeze([
  "icons/apple-touch-icon.png", "icons/favicon-32.png", "icons/favicon-48.png",
  "icons/vokabeln-192.png", "icons/vokabeln-512.png", "icons/vokabeln-maskable-512.png",
  ...embeddedFiles.map(file => "ocr/" + file),
  ...["lstm", "simd-lstm", "relaxedsimd-lstm"].map(name => "ocr/core/tesseract-core-" + name + ".wasm"),
  "ocr/LICENSE-tessdata-fast.txt", "ocr/LICENSE-tesseract.js-core.txt",
  "ocr/LICENSE-tesseract.js.txt", "ocr/SOURCES.json"
]);
const sha256 = bytes => crypto.createHash("sha256").update(bytes).digest("hex");

function validateAssetManifest(manifest) {
  if (manifest?.version !== 1 || !Array.isArray(manifest.files) || !manifest.files.length)
    throw new Error("assets-manifest.json: invalid asset inventory");
  const names = new Set();
  for (const entry of manifest.files) {
    relativeFile(entry?.file);
    if (!/^(icons|ocr)\//.test(entry.file) || names.has(entry.file)
      || !Number.isSafeInteger(entry.bytes) || entry.bytes <= 0 || !/^[a-f0-9]{64}$/.test(entry.sha256))
      throw new Error("assets-manifest.json: invalid or duplicate asset: " + entry.file);
    names.add(entry.file);
  }
  for (const file of requiredAssets)
    if (!names.has(file)) throw new Error("assets-manifest.json: required asset missing: " + file);
  return manifest.files;
}

function loadAssets({ root = process.cwd(), assetsDirectory = path.join(root, "work/v30/assets"),
  manifestPath = path.join(root, "work/v30/assets-manifest.json") } = {}) {
  assertNoSymlinks(manifestPath);
  const entries = validateAssetManifest(JSON.parse(fs.readFileSync(manifestPath, "utf8")));
  const files = new Map();
  for (const entry of entries) {
    const target = childPath(assetsDirectory, entry.file);
    assertNoSymlinks(target);
    if (!fs.statSync(target).isFile()) throw new Error("Asset must be a file: " + entry.file);
    const bytes = fs.readFileSync(target);
    if (bytes.length !== entry.bytes || sha256(bytes) !== entry.sha256)
      throw new Error("Asset size or SHA-256 differs: " + entry.file);
    if (entry.file.endsWith(".png") && !bytes.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex")))
      throw new Error("Invalid PNG asset: " + entry.file);
    if (entry.file.endsWith(".wasm") && !bytes.subarray(0, 8).equals(Buffer.from("0061736d01000000", "hex")))
      throw new Error("Invalid WASM asset: " + entry.file);
    files.set(entry.file, bytes);
  }
  const provenance = JSON.parse(files.get("ocr/SOURCES.json").toString("utf8")), recorded = new Set();
  if (!Array.isArray(provenance.files)) throw new Error("OCR sources inventory missing");
  for (const entry of provenance.files) {
    const file = "ocr/" + relativeFile(entry.file), bytes = files.get(file);
    if (recorded.has(file) || !bytes || bytes.length !== entry.bytes || sha256(bytes) !== entry.sha256)
      throw new Error("OCR source metadata differs: " + file);
    recorded.add(file);
  }
  for (const file of files.keys())
    if (file.startsWith("ocr/") && file !== "ocr/SOURCES.json" && !recorded.has(file))
      throw new Error("OCR source metadata missing: " + file);
  return files;
}

module.exports = { loadAssets, validateAssetManifest, requiredAssets, sha256 };
