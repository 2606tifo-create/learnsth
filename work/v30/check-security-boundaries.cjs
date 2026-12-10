"use strict";
const fs = require("node:fs"), vm = require("node:vm"), assert = require("node:assert/strict");
const workspace = require("./cloud-workspace.js");
let count = 0;
function check(name, action) { action(); count++; console.log("PASS " + name); }
check("Storage diagnostics expose sizes only and never mutate data or raise old limits", () => {
  assert.equal(typeof workspace.measure, "function", "A read-only size diagnostic must exist");
  const data = { "vokabelkarten-theme-v1": "dark" }, before = JSON.stringify(data), info = workspace.measure(data);
  assert.equal(info.keyCount, 1); assert.equal(info.characters, "vokabelkarten-theme-v1".length + 4);
  assert.equal(info.maxKeys, 20000); assert.equal(info.maxCharacters, 8000000);
  assert.equal(JSON.stringify(data), before); assert.ok(Object.isFrozen(info));
  assert.deepEqual(Object.keys(info).sort(), ["characters", "keyCount", "maxCharacters", "maxKeys", "remainingCharacters"].sort());
  assert.throws(() => workspace.measure({ "foreign-token": "secret" }), /Unzulässiger/);
  assert.throws(() => workspace.measure({ "vokabelkarten-accent": "x".repeat(8000001) }), /zu groß/);
});
check("Cloud domain schemas are injected, reused and retain immutable-pack rejection", () => {
  const file = "work/v30/app/cloud-domain-validation.js";
  assert.ok(fs.existsSync(file), "Typed cloud domain validation must have an independent module");
  const create = vm.runInNewContext(fs.readFileSync(file, "utf8") + ";createCloudDomainValidation");
  const calls = { grammar: 0, spelling: 0, packs: 0 }, read = [];
  const providers = {
    grammar() { calls.grammar++; return { selectionKey: "selection", attemptPrefix: "grammar:", read: (key, value) => { read.push(key); if (value === "bad") throw Error("invalid-grammar"); } }; },
    spelling() { calls.spelling++; return { prefix: "spelling:", read: key => read.push(key) }; },
    packs() { calls.packs++; return { prefix: "packs:", read: (key, value) => ({ key, value }), project: records => ({ damaged: records.some(record => record.value === "bad") }) }; }
  };
  const validate = create(providers);
  assert.deepEqual(calls, { grammar: 0, spelling: 0, packs: 0 });
  for (let i = 0; i < 2; i++) validate({ "grammar:a": "ok", "spelling:a": "ok", "packs:a": "ok" });
  assert.deepEqual(calls, { grammar: 1, spelling: 1, packs: 1 }); assert.equal(read.length, 4);
  assert.throws(() => validate({ "grammar:a": "bad" }), /invalid-grammar/);
  assert.throws(() => validate({ "packs:a": "bad" }), /Originale bleiben erhalten/);
});
check("Application executable sinks remain fixed templates, never user input", () => {
  const files = fs.readdirSync("work/v30/app").filter(name => name.endsWith(".js")).map(name => "work/v30/app/" + name);
  files.push("work/custom/custom-controller.js");
  let staticTemplates = 0;
  for (const file of files) {
    const source = fs.readFileSync(file, "utf8");
    assert.doesNotMatch(source, /\beval\s*\(|\bnew\s+Function\s*\(|\.insertAdjacentHTML\s*\(|\.outerHTML\s*=/, file);
    for (const match of source.matchAll(/\.innerHTML\s*=\s*([^\n]+)/g)) {
      assert.match(match[1], /^(?:'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*");\s*$/, file + ": HTML must be a literal template");
      staticTemplates++;
    }
  }
  assert.equal(staticTemplates, 4, "Only four reviewed static SVG assignments are allowed");
});
check("Offline cache headers target the actual portable filename", () => {
  const headers = fs.readFileSync("work/v30/_headers", "utf8");
  assert.match(headers, /\/learnsth-offline\.html\r?\n\s+Cache-Control: no-cache/);
  assert.doesNotMatch(headers, /\/vokabeltrainer-offline\.html/);
});
check("Reviewed RE2JS security patch is exact in manifest, lock and installed dependency", () => {
  const manifest = JSON.parse(fs.readFileSync("package.json", "utf8"));
  const lock = JSON.parse(fs.readFileSync("package-lock.json", "utf8"));
  const installed = JSON.parse(fs.readFileSync("node_modules/re2js/package.json", "utf8"));
  assert.equal(manifest.overrides.re2js, "2.8.7", "Pin the reviewed patched version, not an open range");
  assert.equal(lock.packages["node_modules/re2js"].version, "2.8.7");
  assert.equal(installed.version, "2.8.7"); assert.equal(installed.license, "MIT");
  assert.ok(!manifest.devDependencies.re2js && !manifest.dependencies?.re2js, "Keep the package transitive");
  const { RE2JS } = require("re2js");
  const matcher = RE2JS.compile("(?<=a)b", RE2JS.LOOKBEHINDS).matcher("ab".repeat(50));
  let matches = 0; while (matcher.find()) matches++;
  assert.equal(matches, 50, "Bounded lookbehind matching preserves expected results");
  assert.equal(RE2JS.compile("a+").matcher("aaaa").matches(), true);
});
async function checkCloudReferenceTypes() {
  const sync = require("./cloud-sync.js");
  const valid = { version: 1, revision: "revision-1", previousRevision: null, sequence: 1 };
  assert.equal(sync.head(valid), valid, "Existing valid heads keep their original identity");
  for (const bad of [{ revision: 123 }, { revision: ["revision-1"] }, { previousRevision: ["previous-1"] }]) {
    assert.throws(() => sync.head({ ...valid, ...bad }), /Ungültiger Cloud-Verweis/);
  }
  const hash = "a".repeat(64);
  let record, chunkReads = 0;
  const transport = {
    revision: async () => record,
    chunk: async () => { chunkReads++; throw new Error("Unexpected chunk read"); }
  };
  const engine = sync.create({ transport, uid: "synthetic-user" });
  for (const bad of [{ chunks: [[hash]], digest: hash }, { chunks: [hash], digest: [hash] }, { chunks: Array(1), digest: hash }]) {
    record = { version: 1, ...bad };
    await assert.rejects(engine.pull(valid), /Unvollständiger Cloud-Lernstand/);
    assert.equal(chunkReads, 0, "Reject invalid references before loading any chunk");
  }
  count++;
  console.log("PASS Cloud reference IDs and digests must be actual strings before downstream reads");
  console.log("Completed " + count + " local security/data-boundary groups; no real user/account data.");
}
checkCloudReferenceTypes().catch(error => { console.error(error); process.exitCode = 1; });
