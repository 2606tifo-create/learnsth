"use strict";
const fs = require("node:fs"), path = require("node:path"), assert = require("node:assert/strict");
const JSZip = require("./build-dependencies.cjs").loadTool("jszip");
const { build } = require("./build.cjs");
const { loadAssets, validateAssetManifest, sha256 } = require("./build-assets.cjs");
const { compileDesign } = require("./build-design.cjs");
const { preparePackage, verifyPackageFiles, verifyZip, generatedNames } = require("./build-package.cjs");
const { publishFiles } = require("./build-outputs.cjs");
const { appFiles, readVersion, serviceWorker } = require("./build-assembly.cjs");

async function run() {
  const root = process.cwd();
  const fixture = require("./test-workspace.cjs").createTestWorkspace("deliverables");
  const outputDirectory = path.join(fixture, "fresh-output"), compiledDirectory = path.join(fixture, "compiled");
  const options = { root, outputDirectory, compiledDirectory };
  const version = readVersion(root);
  // Golden output from the preceding normal build; historical backup checks
  // remain separate. Empty-folder, repeat and failure tests are now portable.
  const assets = loadAssets(), inventory = JSON.parse(fs.readFileSync("work/v30/assets-manifest.json", "utf8"));
  const expected = new Map([...generatedNames, ...assets.keys()].map(file => [file, fs.readFileSync(path.join(root, "outputs", file))]));
  let count = 0;
  async function check(name, action) { await action(); count++; console.log("PASS " + name); }
  const initial = new Map([...expected].map(([file, bytes]) => [file, sha256(bytes)]));
  let firstZip;
  function assertPreserved() {
    for (const [file, hash] of initial) assert.equal(sha256(fs.readFileSync(path.join(outputDirectory, file))), hash, file);
    assert.ok(fs.readFileSync(path.join(outputDirectory, "learnsth-v3.0.zip")).equals(firstZip));
    for (const file of ["design.compiled.css", "motion.bundle.js"])
      assert.ok(fs.readFileSync(path.join(compiledDirectory, file)).equals(fs.readFileSync("work/v30/" + file)));
  }
  async function rejectBuild(extra, pattern) {
    await assert.rejects(build({ ...options, ...extra }), pattern);
    assertPreserved();
  }

  await check("All 20 authoritative assets match their SHA-256 inventory, current outputs and OCR provenance", () => {
    assert.equal(assets.size, 20);
    for (const [file, bytes] of assets) assert.ok(bytes.equals(expected.get(file)), file);
  });
  await check("A common build in an empty directory recreates both HTML variants and every Netlify file", async () => {
    assert.ok(!fs.existsSync(outputDirectory)); assert.ok(!fs.existsSync(compiledDirectory));
    const result = await build(options);
    assert.equal(result.files, 30);
    for (const [file, bytes] of expected) assert.ok(fs.readFileSync(path.join(outputDirectory, file)).equals(bytes), file);
    firstZip = fs.readFileSync(path.join(outputDirectory, "learnsth-v3.0.zip"));
    await verifyZip(firstZip, expected);
    verifyPackageFiles(expected, assets);
    assertPreserved();
  });
  await check("Repeated builds produce identical ZIP bytes and exclude unrelated output files", async () => {
    for (const file of ["user-photo.jpg", "icons/unlisted.png", "ocr/unlisted.txt"])
      fs.writeFileSync(path.join(outputDirectory, file), "unrelated-" + file);
    fs.writeFileSync(path.join(compiledDirectory, "design.compiled.css"), "stale generated CSS");
    fs.writeFileSync(path.join(compiledDirectory, "motion.bundle.js"), "stale generated Motion");
    await build(options);
    assertPreserved();
    for (const file of ["user-photo.jpg", "icons/unlisted.png", "ocr/unlisted.txt"])
      assert.equal(fs.readFileSync(path.join(outputDirectory, file), "utf8"), "unrelated-" + file);
    const zip = await JSZip.loadAsync(firstZip);
    assert.equal(Object.keys(zip.files).length, 30);
  });
  await check("Missing source assets stop the common build without replacing prior outputs", async () => {
    await rejectBuild({ assetsDirectory: path.join(fixture, "missing-assets") }, /ENOENT/);
  });
  await check("A damaged source asset stops the common build before any output replacement", async () => {
    const damaged = path.join(fixture, "damaged-assets"), first = inventory.files[0];
    fs.mkdirSync(path.dirname(path.join(damaged, first.file)), { recursive: true });
    const bytes = Buffer.from(assets.get(first.file)); bytes[bytes.length - 1] ^= 1;
    fs.writeFileSync(path.join(damaged, first.file), bytes);
    await rejectBuild({ assetsDirectory: damaged }, /size or SHA-256 differs/);
  });
  await check("Unsafe, duplicate, incomplete and malformed asset inventories are rejected", async () => {
    for (const change of [
      value => { value.files[0].file = "../index.html"; },
      value => { value.files.push({ ...value.files[0] }); },
      value => { value.files.pop(); },
      value => { value.files[0].sha256 = "not-a-checksum"; },
      value => { value.version = 2; }
    ]) {
      const changed = structuredClone(inventory); change(changed);
      assert.throws(() => validateAssetManifest(changed));
    }
    const manifestPath = path.join(fixture, "invalid-assets-manifest.json");
    const invalid = structuredClone(inventory); invalid.files[0].file = "../index.html";
    fs.writeFileSync(manifestPath, JSON.stringify(invalid));
    await rejectBuild({ manifestPath }, /Unsafe build file/);
  });
  await check("Broken application source leaves both HTML files, compiled files and ZIP untouched", async () => {
    const appDirectory = path.join(fixture, "invalid-app"); fs.mkdirSync(appDirectory);
    for (const file of ["main.template.js", ...Object.values(appFiles)])
      fs.copyFileSync("work/v30/app/" + file, path.join(appDirectory, file));
    fs.appendFileSync(path.join(appDirectory, "storage-access.js"), "\nconst broken = ;");
    await rejectBuild({ appDirectory }, SyntaxError);
  });
  await check("Missing HTML, manifest and service-worker references are detected before publication", async () => {
    const templatePath = path.join(fixture, "missing-reference.html");
    const template = fs.readFileSync("work/v30/baseline.html", "utf8");
    const mainTags = template.match(/<main\b[^>]*>/g);
    assert.equal(mainTags?.length, 1, "Exactly one semantic main target for the missing-asset fixture");
    const missingImage = template.replace(mainTags[0], mainTags[0] + '<img src="icons/not-present.png" alt="">');
    assert.ok(missingImage.includes('src="icons/not-present.png"'), "The negative fixture really contains the missing image");
    fs.writeFileSync(templatePath, missingImage);
    await rejectBuild({ templatePath }, /Ungeklärte Datenschutzänderung/);
    // Inspect the same fixture at the package boundary independently of the
    // privacy guard. Neither validation stage may replace the known-good output.
    const compiled = await compileDesign({ root, templatePath });
    await assert.rejects(preparePackage({ root, compiled }), /missing package file icons\/not-present.png/);
    assertPreserved();
    for (const [file, edit] of [
      ["manifest.webmanifest", text => { const value = JSON.parse(text); value.icons[0].src = "icons/not-present.png"; return JSON.stringify(value); }],
      ["manifest.webmanifest", text => { const value = JSON.parse(text); value.icons[0].sizes = "1x1"; return JSON.stringify(value); }],
      ["sw.js", text => text.replace("'./index.html'", "'./not-present.html'")],
      ["sw.js", text => text.replace(/("sha256":")[a-f0-9]{64}/, "$1" + "0".repeat(64))],
      ["index.html", text => text.replace('</body>', '<script src="not-present.js?v=fixture"></script></body>')]
    ]) {
      const original = expected.get(file).toString("utf8");
      const edited = edit(original);
      assert.notEqual(edited, original, "Negative fixture must change " + file);
      const files = new Map(expected); files.set(file, Buffer.from(edited));
      assert.throws(() => verifyPackageFiles(files, assets), /missing package file|dimensions differ|OCR fingerprint differs/);
    }
  });
  await check("Portable OCR payload must contain exactly seven unmodified assets with no adjacent-file requests", () => {
    for (const edit of [
      text => text.replace('id="learnnovas-ocr-assets"', 'id="payload-missing"'),
      text => text.replace('{"tesseract.min.js":"', '{"unlisted.js":"","tesseract.min.js":"'),
      text => text.replace(/"tesseract\.min\.js":"[^"]+"/, '"tesseract.min.js":"YQ=="'),
      text => text.replace("</head>", '<script src="offline-app.js"></script></head>')
    ]) {
      const files = new Map(expected);
      files.set("learnsth-offline.html", Buffer.from(edit(files.get("learnsth-offline.html").toString("utf8"))));
      assert.throws(() => verifyPackageFiles(files, assets), /payload missing|file list differs|asset differs|adjacent files/);
    }
  });
  await check("ZIP checks reject missing, extra or relocated root files and checksum corruption", async () => {
    for (const file of ["nested/index.html", "extra.txt"]) {
      const zip = new JSZip(); zip.file(file, "bad", { createFolders: false });
      await assert.rejects(verifyZip(await zip.generateAsync({ type: "nodebuffer" }), expected), /file list differs/);
    }
    const zip = new JSZip(); zip.file("index.html", expected.get("index.html"), { createFolders: false });
    const bytes = await zip.generateAsync({ type: "nodebuffer", compression: "STORE" });
    const dataStart = 30 + bytes.readUInt16LE(26) + bytes.readUInt16LE(28);
    bytes[dataStart + 100] ^= 1;
    await assert.rejects(verifyZip(bytes, new Map([["index.html", expected.get("index.html")]])), /CRC32/);
    const traversal = new JSZip(); traversal.file("../index.html", expected.get("index.html"), { createFolders: false });
    await assert.rejects(verifyZip(await traversal.generateAsync({ type: "nodebuffer" }),
      new Map([["index.html", expected.get("index.html")]])), /unsafe ZIP entry/);
  });
  await check("A real common-build replacement failure rolls back HTML, styles, assets and ZIP", async () => {
    // Identical builds now do no replacement. Seed genuinely different prior
    // bytes in this isolated fixture so the injection still exercises rollback.
    const targets = ["index.html", "learnsth-offline.html", "learnsth-v3.0.zip", "offline-app.js", inventory.files[0].file]
      .map(file => path.join(outputDirectory, file))
      .concat(["design.compiled.css", "motion.bundle.js"].map(file => path.join(compiledDirectory, file)));
    const originals = new Map(targets.map(file => [file, fs.readFileSync(file)]));
    const prior = new Map(targets.map(file => [file, Buffer.from("synthetic previous " + path.basename(file))]));
    let calls = 0;
    try {
      for (const [file, bytes] of prior) fs.writeFileSync(file, bytes);
      const failAt = targets.length * 2;
      await assert.rejects(build({ ...options, renameFile(from, to) {
        if (++calls === failAt) throw new Error("injected publish failure");
        fs.renameSync(from, to);
      } }), /injected publish failure/);
      assert.ok(calls > failAt, "Rollback actually ran after partial replacement");
      for (const [file, bytes] of prior) assert.ok(fs.readFileSync(file).equals(bytes), file);
      for (const [file, hash] of initial) if (!prior.has(path.join(outputDirectory, file)))
        assert.equal(sha256(fs.readFileSync(path.join(outputDirectory, file))), hash, file);
    } finally { for (const [file, bytes] of originals) fs.writeFileSync(file, bytes); }
    assertPreserved();
  });
  await check("Rollback restores old files and removes files newly created by the failing publication", () => {
    const directory = path.join(fixture, "rollback"); fs.mkdirSync(directory);
    fs.writeFileSync(path.join(directory, "old.txt"), "previous");
    let calls = 0;
    assert.throws(() => publishFiles(["old.txt", "new.txt", "fail.txt"].map(file => ({ directory, file, data: "next" })), {
      root, renameFile(from, to) { if (++calls === 4) throw new Error("injected partial failure"); fs.renameSync(from, to); }
    }), /injected partial failure/);
    assert.equal(fs.readFileSync(path.join(directory, "old.txt"), "utf8"), "previous");
    assert.deepEqual(fs.readdirSync(directory), ["old.txt"]);
  });
  await check("Unsafe and duplicate output targets are rejected without touching existing files", () => {
    for (const entries of [
      [{ directory: outputDirectory, file: "../index.html", data: "bad" }],
      [{ directory: outputDirectory, file: "index.html", data: "a" }, { directory: outputDirectory, file: "INDEX.HTML", data: "b" }]
    ]) assert.throws(() => publishFiles(entries, { root }), /Unsafe build file|Duplicate build output/);
    assertPreserved();
  });
  await check("A concurrent or interrupted publisher is blocked without replacing any output", () => {
    const lock = path.join(root, "work/build-stage/publish.lock");
    fs.writeFileSync(lock, "test-owned-lock", { flag: "wx" });
    try {
      assert.throws(() => publishFiles([{ directory: outputDirectory, file: "index.html", data: "bad" }], { root }), /Another build/);
      assertPreserved();
    } finally { assert.equal(fs.readFileSync(lock, "utf8"), "test-owned-lock"); fs.unlinkSync(lock); }
  });
  await check("A failed rollback retains the original file, recovery manifest and lock for recovery", () => {
    const isolatedRoot = path.join(fixture, "failed-recovery"), directory = path.join(isolatedRoot, "outputs");
    fs.mkdirSync(directory, { recursive: true }); fs.writeFileSync(path.join(directory, "old.txt"), "recover-me");
    let calls = 0;
    assert.throws(() => publishFiles([{ directory, file: "old.txt", data: "next" }], {
      root: isolatedRoot, renameFile(from, to) {
        if (++calls >= 2) throw new Error("injected persistent failure");
        fs.renameSync(from, to);
      }
    }), /rollback could not finish.*recovery files/);
    const staging = path.join(isolatedRoot, "work/build-stage");
    const stage = fs.readdirSync(staging).find(file => file.startsWith("publish-"));
    assert.ok(stage && fs.existsSync(path.join(staging, "publish.lock")));
    assert.equal(fs.readFileSync(path.join(staging, stage, "previous-0"), "utf8"), "recover-me");
    assert.ok(fs.existsSync(path.join(staging, stage, "recovery.json")));
  });
  console.log("Completed " + count + " deliverable, integrity and publication-failure scenarios. Isolated fixtures: " + fixture);
}
if (require.main === module) run().catch(error => { console.error(error); process.exitCode = 1; });
