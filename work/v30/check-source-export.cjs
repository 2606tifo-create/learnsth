"use strict";
const fs = require("node:fs"), path = require("node:path"), assert = require("node:assert/strict");
const { projectRoot, loadTool } = require("./build-dependencies.cjs");
const { prepareSource, packageSource, verifySourceZip } = require("./package-source.cjs");
const { childPath } = require("./build-paths.cjs");
const { sha256 } = require("./build-assets.cjs");
const JSZip = loadTool("jszip");

async function run() {
  const fixture = require("./test-workspace.cjs").createTestWorkspace("source-export");
  const prepared = await prepareSource(), archive = await verifySourceZip(prepared.bytes, prepared.files);
  let count = 0;
  async function check(name, action) { await action(); count++; console.log("PASS " + name); }
  const agents = fs.readFileSync(path.join(projectRoot, "AGENTS.md"));

  await check("The actual source package contains current guidelines and package.json at the ZIP root", async () => {
    assert.ok((await archive.file("AGENTS.md").async("nodebuffer")).equals(agents));
    assert.ok(archive.file("package.json"));
    assert.equal(archive.file("work/v30/AGENTS.md"), null);
    const manifest = JSON.parse(await archive.file("SOURCE-MANIFEST.json").async("string"));
    assert.equal(manifest.files["AGENTS.md"], sha256(agents));
    assert.deepEqual(Object.keys(manifest.files).sort(), [...prepared.files.keys()].sort());
    for (const name of prepared.files.keys())
      assert.ok(!/(^|\/)(node_modules|outputs|vendor-cache|browser-profile|build-tests|build-stage)(\/|$)/.test(name), name);
  });
  await check("Extracting the verified export places identical AGENTS.md beside package.json", async () => {
    for (const entry of Object.values(archive.files)) {
      const target = childPath(fixture, entry.name);
      assert.equal(entry.dir, false);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, await entry.async("nodebuffer"), { flag: "wx" });
    }
    assert.ok(fs.readFileSync(path.join(fixture, "AGENTS.md")).equals(agents));
    assert.ok(fs.existsSync(path.join(fixture, "package.json")));
    assert.ok(fs.existsSync(path.join(fixture, "work/v30/check-source-export.cjs")), "The new export checks travel with the sources");
  });
  await check("Repeating the source export produces identical bytes in a different project directory", async () => {
    const copy = await prepareSource({ root: fixture });
    assert.ok(copy.bytes.equals(prepared.bytes));
  });
  await check("A later guideline edit is included as current bytes and a new checksum", async () => {
    const changed = Buffer.concat([agents, Buffer.from("\n<!-- isolated export regression fixture -->\n")]);
    fs.writeFileSync(path.join(fixture, "AGENTS.md"), changed);
    const updated = await prepareSource({ root: fixture }), zip = await verifySourceZip(updated.bytes, updated.files);
    assert.ok((await zip.file("AGENTS.md").async("nodebuffer")).equals(changed));
    assert.equal(JSON.parse(await zip.file("SOURCE-MANIFEST.json").async("string")).files["AGENTS.md"], sha256(changed));
    assert.ok(!updated.bytes.equals(prepared.bytes));
  });
  await check("Missing or relocated guidelines cannot pass verification, even with a matching reduced inventory", async () => {
    const missing = await JSZip.loadAsync(prepared.bytes); missing.remove("AGENTS.md");
    const reduced = new Map(prepared.files); reduced.delete("AGENTS.md");
    await assert.rejects(verifySourceZip(await missing.generateAsync({ type: "nodebuffer" }), reduced), /Required root source file missing: AGENTS.md/);
    missing.file("nested/AGENTS.md", agents, { createFolders: false });
    await assert.rejects(verifySourceZip(await missing.generateAsync({ type: "nodebuffer" }), prepared.files), /Required root source file missing: AGENTS.md/);
  });
  await check("Altered guideline bytes or checksums fail archive validation", async () => {
    const altered = await JSZip.loadAsync(prepared.bytes);
    altered.file("AGENTS.md", "changed without updating the checked source", { createFolders: false });
    await assert.rejects(verifySourceZip(await altered.generateAsync({ type: "nodebuffer" }), prepared.files), /content or checksum differs: AGENTS.md/);
    const wrongHash = await JSZip.loadAsync(prepared.bytes), manifest = JSON.parse(await wrongHash.file("SOURCE-MANIFEST.json").async("string"));
    manifest.files["AGENTS.md"] = "0".repeat(64);
    wrongHash.file("SOURCE-MANIFEST.json", JSON.stringify(manifest), { createFolders: false });
    await assert.rejects(verifySourceZip(await wrongHash.generateAsync({ type: "nodebuffer" }), prepared.files), /content or checksum differs: AGENTS.md/);
  });
  await check("A missing source guideline stops the real export without replacing the existing ZIP", async () => {
    fs.renameSync(path.join(fixture, "AGENTS.md"), path.join(fixture, "AGENTS.saved-for-test.md"));
    const outputDirectory = path.join(fixture, "outputs"); fs.mkdirSync(outputDirectory);
    const existing = path.join(outputDirectory, "learnsth-quellprojekt.zip"); fs.writeFileSync(existing, prepared.bytes, { flag: "wx" });
    await assert.rejects(packageSource({ root: fixture, outputDirectory }), error => error.code === "ENOENT" && path.basename(error.path) === "AGENTS.md");
    assert.ok(fs.readFileSync(existing).equals(prepared.bytes));
    assert.equal(fs.existsSync(path.join(fixture, "work/build-stage/publish.lock")), false);
  });
  console.log("Completed " + count + " source-export/guideline scenarios with isolated files; no browser data accessed.");
}
module.exports = { run };
if (require.main === module) run().catch(error => { console.error(error); process.exitCode = 1; });
