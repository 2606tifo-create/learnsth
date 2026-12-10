"use strict";
const fs = require("node:fs"), vm = require("node:vm"), assert = require("node:assert/strict");
const { performance } = require("node:perf_hooks");
const JSZip = require("../v30/build-dependencies.cjs").loadTool("jszip");
const Store = require("./custom-store.js");
const checkpoint = "work/v30/fixtures/archive-compatibility.zip";
const normal = value => JSON.parse(JSON.stringify(value));
function memory(seed = {}) {
  const values = new Map(Object.entries(seed)), writes = [];
  let reads = 0, blocked = false;
  return { values, writes, get reads() { return reads; }, block(value) { blocked = value; },
    getItem(key) { reads++; return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { if (blocked) throw new Error("QuotaExceededError"); values.set(key, value); writes.push([key, value]); }
  };
}
function trackedAPI(source) {
  const metrics = { archiveCopies: 0, characters: 0, calls: 0 };
  const context = { module: { exports: {} }, JSON: {
    parse: JSON.parse,
    stringify(value) {
      const result = JSON.stringify(value); metrics.calls++; metrics.characters += result.length;
      if (Array.isArray(value)) metrics.archiveCopies += value.length;
      else if (value && Array.isArray(value.archive)) metrics.archiveCopies += value.archive.length;
      return result;
    }
  } };
  vm.runInNewContext(source, context, { filename: "isolated-custom-store.js" });
  return { api: context.module.exports, metrics, reset() { for (const key of Object.keys(metrics)) metrics[key] = 0; } };
}
function make(api, storage) {
  let sequence = 0;
  return api.create(storage, { randomUUID: () => "archive-test-" + (++sequence) });
}
const draft = { name: "Meine Liste", grade: null, entries: [
  { english: "first", german: "erste" }, { english: "second", german: "zweite" }, { english: "third", german: "dritte" }
] };
function register(store, target, optimized) {
  if (optimized) return store.registerCatalog(target);
  let added = 0;
  store.catalog().forEach(card => { if (!target.has(card.id)) { target.set(card.id, card); added++; } });
  return added;
}
async function run() {
  const backup = await JSZip.loadAsync(fs.readFileSync(checkpoint), { checkCRC32: true });
  const oldSource = await backup.file("work/custom/custom-store.js").async("string");
  const old = trackedAPI(oldSource), currentSource = fs.readFileSync("work/custom/custom-store.js", "utf8");
  let count = 0;
  function check(name, action) { action(); count++; console.log("PASS " + name); }
  check("Legacy default load/snapshot/catalog results retain their exact shape and safe copies", () => {
    const beforeStorage = memory(), afterStorage = memory();
    const before = make(old.api, beforeStorage), after = make(Store, afterStorage);
    assert.deepEqual(normal(after.load()), normal(before.load()));
    assert.deepEqual(normal(after.saveList(draft)), normal(before.saveList(draft)));
    assert.deepEqual(after.snapshot(), normal(before.snapshot()));
    assert.deepEqual(after.catalog(), normal(before.catalog()));
    assert.deepEqual(afterStorage.writes, normal(beforeStorage.writes));
    const summary = after.snapshot({ includeArchive: false });
    assert.deepEqual(summary, { lists: after.snapshot().lists, warning: "", readOnly: false });
    assert.ok(!Object.hasOwn(summary, "archive"));
    summary.lists[0].entries[0].english = "Mutated externally";
    assert.equal(after.getList(after.snapshot().lists[0].id).entries[0].english, "first");
  });
  check("A single-list lookup keeps exact text/order/grade and never exposes store references", () => {
    const storage = memory(), store = make(Store, storage); store.load();
    const saved = store.saveList(draft), raw = storage.values.get(Store.key);
    const selected = store.getList(saved.id);
    assert.deepEqual(selected, saved);
    selected.name = "Unsafe rename"; selected.entries[0].german = "Unsafe edit"; selected.entries.reverse();
    assert.deepEqual(store.getList(saved.id), saved);
    assert.equal(store.getList("custom-list-missing"), null);
    assert.equal(store.getList(undefined), null);
    assert.equal(storage.values.get(Store.key), raw);
  });
  check("Catalog registration copies only missing cards and retains existing school/session objects", () => {
    const storage = memory(), store = make(Store, storage); store.load();
    const saved = store.saveList(draft), ids = saved.entries.map(card => card.id);
    const school = { id: "school-existing", english: "school", german: "Schule" };
    const existing = { ...store.catalog()[0], group: "Laufende Übung" };
    const target = new Map([[school.id, school], [existing.id, existing]]);
    assert.equal(store.registerCatalog(target), 2);
    assert.strictEqual(target.get(school.id), school);
    assert.strictEqual(target.get(existing.id), existing);
    assert.equal(store.registerCatalog(target), 0);
    target.get(ids[1]).german = "Unsafe catalog mutation";
    assert.equal(store.catalog().find(card => card.id === ids[1]).german, "zweite");
    target.delete(ids[2]); assert.equal(store.registerCatalog(target), 1);
    assert.throws(() => store.registerCatalog(null), /Vokabelkatalog/);
  });
  check("Read-only list/catalog methods do not re-read or write browser storage", () => {
    const storage = memory(), store = make(Store, storage); store.load();
    const saved = store.saveList(draft), reads = storage.reads, writes = storage.writes.length;
    store.snapshot({ includeArchive: false }); store.getList(saved.id); store.registerCatalog(new Map());
    assert.equal(storage.reads, reads); assert.equal(storage.writes.length, writes);
  });
  check("Rename, grade change, reorder, text revision, row deletion and list deletion preserve exact saved bytes", () => {
    function exercise(api, optimized) {
      const storage = memory({ "vokabelkarten-progress-v1": "untouched-progress", "vokabelkarten-theme-v1": "dark" });
      const store = make(api, storage); store.load();
      const states = [], raw = [], catalog = new Map();
      let list = store.saveList(draft);
      function remember() { register(store, catalog, optimized); states.push(normal(store.snapshot())); raw.push(storage.values.get(Store.key)); }
      remember();
      list = store.saveList({ ...list, name: "Umbenannt", grade: 4, entries: list.entries.slice().reverse() }); remember();
      list = store.saveList({ ...list, grade: null }); remember();
      list = store.saveList({ ...list, entries: [{ ...list.entries[0], english: "revised", german: "geändert" }, ...list.entries.slice(1)] }); remember();
      list = store.saveList({ ...list, entries: list.entries.slice(0, 2) }); remember();
      store.deleteList(list.id); remember();
      assert.equal(store.snapshot().archive.length, 4);
      assert.equal(catalog.size, 4);
      assert.equal(storage.values.get("vokabelkarten-progress-v1"), "untouched-progress");
      assert.equal(storage.values.get("vokabelkarten-theme-v1"), "dark");
      return { states, raw, catalog: normal(Array.from(catalog)), writes: normal(storage.writes) };
    }
    assert.deepEqual(exercise(Store, true), exercise(old.api, false));
  });
  check("Deleted list and previous revisions still register after a full reload", () => {
    const storage = memory(), store = make(Store, storage); store.load();
    const first = store.saveList(draft);
    store.saveList({ ...first, entries: first.entries.map((card, index) => index === 0 ? { ...card, english: "new" } : card) });
    store.deleteList(first.id);
    const reloaded = make(Store, storage); reloaded.load([], { includeArchive: false });
    assert.equal(reloaded.getList(first.id), null);
    assert.equal(reloaded.snapshot({ includeArchive: false }).lists.length, 0);
    const target = new Map(); assert.equal(reloaded.registerCatalog(target), 4);
    assert.equal(target.get(first.entries[0].id).english, "first");
    assert.equal(reloaded.snapshot().archive.length, 4);
  });
  check("Recovery from main progress and resume is retained without automatic persistence", () => {
    const storage = memory(), store = make(Store, storage);
    const recovery = [{ vocabulary: [["custom-word-resume", "resume", "fortsetzen"]],
      words: [["custom-word-record", { english: "record", german: "Eintrag" }]] }];
    const summary = store.load(recovery, { includeArchive: false });
    assert.ok(!Object.hasOwn(summary, "archive")); assert.match(summary.warning, /wiederhergestellt/);
    const target = new Map(); assert.equal(store.registerCatalog(target), 2);
    assert.equal(target.get("custom-word-resume").german, "fortsetzen");
    assert.equal(storage.writes.length, 0);
    store.saveList({ name: "Neue Liste", entries: [] });
    assert.equal(JSON.parse(storage.values.get(Store.key)).archive.length, 2);
  });
  check("Corrupt custom saves remain protected and recovered archive cards stay accessible", () => {
    const storage = memory({ [Store.key]: "{broken" }), store = make(Store, storage);
    const summary = store.load([{ vocabulary: [["custom-word-recovered", "old", "alt"]] }], { includeArchive: false });
    assert.equal(summary.readOnly, true); assert.match(summary.warning, /gesperrt/);
    assert.equal(store.registerCatalog(new Map()), 1);
    assert.throws(() => store.saveList(draft), /geschützt/);
    assert.equal(storage.values.get(Store.key), "{broken"); assert.equal(storage.writes.length, 0);
  });
  check("Storage quota failures retain lists, all revisions and the existing serialized save", () => {
    const storage = memory(), store = make(Store, storage); store.load();
    const list = store.saveList(draft), raw = storage.values.get(Store.key), archive = store.catalog();
    storage.block(true);
    assert.throws(() => store.saveList({ ...list, entries: [{ ...list.entries[0], english: "changed" }] }), /nicht dauerhaft/);
    assert.throws(() => store.deleteList(list.id), /nicht dauerhaft/);
    assert.deepEqual(store.getList(list.id), list); assert.deepEqual(store.catalog(), archive);
    assert.equal(storage.values.get(Store.key), raw);
    assert.equal(store.registerCatalog(new Map()), 3);
  });
  check("Interleaved tabs retain the union of revisions and reject stale list edits", () => {
    const storage = memory(), first = make(Store, storage), second = make(Store, storage);
    first.load(); second.load();
    const initial = first.saveList(draft); second.load();
    const changed = second.saveList({ ...initial, entries: [{ ...initial.entries[0], english: "edited" }, ...initial.entries.slice(1)] });
    const raw = storage.values.get(Store.key);
    assert.throws(() => first.saveList({ ...initial, name: "Stale edit" }), /anderen geöffneten Seite/);
    assert.equal(storage.values.get(Store.key), raw);
    first.load([], { includeArchive: false }); assert.deepEqual(first.getList(initial.id), changed);
    first.deleteList(initial.id);
    second.load([], { includeArchive: false });
    assert.equal(second.snapshot().archive.length, 4);
    const target = new Map(); assert.equal(second.registerCatalog(target), 4);
    assert.equal(target.get(initial.entries[0].id).english, "first");
  });
  check("The optimized UI never requests a full archive snapshot or full catalog copy", () => {
    const controller = fs.readFileSync("work/custom/custom-controller.js", "utf8");
    assert.ok(!controller.includes("customStore.catalog()"));
    assert.ok(!controller.includes("customStore.snapshot()"));
    assert.equal((controller.match(/customStore\.getList\(id\)/g) || []).length, 3);
    assert.ok(controller.includes("customStore.load(recovery, { includeArchive: false })"));
    assert.ok(controller.includes("customStore.snapshot({ includeArchive: false })"));
    assert.ok(controller.includes("customStore.registerCatalog(cardCatalog)"));
  });
  check("An archive of 10000 revisions produces no history copies for an already registered three-word list", () => {
    const archived = Array.from({ length: 10000 }, (_, i) => ({ id: "custom-word-history-" + i,
      english: "word " + i, german: "Wort " + i, group: "Frühere Liste" }));
    const list = { id: "custom-list-current", name: "Aktuelle Liste", grade: null,
      entries: archived.slice(0, 3).map(({ group, ...card }) => card) };
    const raw = JSON.stringify({ version: 1, lists: [list], archive: archived });
    function measure(source, optimized) {
      const tracked = trackedAPI(source), storage = memory({ [Store.key]: raw }), store = make(tracked.api, storage);
      store.load([], optimized ? { includeArchive: false } : undefined);
      const target = new Map(); register(store, target, optimized);
      const summary = () => store.snapshot(optimized ? { includeArchive: false } : undefined);
      const lookup = () => optimized ? store.getList(list.id) : store.snapshot().lists.find(item => item.id === list.id);
      function accesses() {
        assert.equal(summary().lists[0].entries.length, 3);
        assert.equal(lookup().entries[0].english, "word 0");
        assert.equal(lookup().entries[2].english, "word 2");
        assert.equal(register(store, target, optimized), 0);
      }
      for (let i = 0; i < 3; i++) accesses();
      tracked.reset(); const timings = [];
      for (let i = 0; i < 7; i++) { const start = performance.now(); accesses(); timings.push(performance.now() - start); }
      assert.equal(storage.values.get(Store.key), raw); assert.equal(storage.writes.length, 0);
      const metrics = { ...tracked.metrics };
      assert.equal(store.catalog().length, 10000);
      return { archiveCopies: metrics.archiveCopies / 7,
        characters: metrics.characters / 7,
        medianMs: timings.sort((a, b) => a - b)[3] };
    }
    const before = measure(oldSource, false), after = measure(currentSource, true);
    assert.equal(before.archiveCopies, 40000); assert.equal(after.archiveCopies, 0);
    assert.ok(after.characters < before.characters / 1000);
    console.log("MEASURE synthetic archive (10000 revisions, 3 active words): " + JSON.stringify({ before, after }));
  });
  console.log("Vocabulary archive: " + count + " focused checks passed. No real browser saves were read or changed.");
}
module.exports = { run };
if (require.main === module) run().catch(error => { console.error(error); process.exitCode = 1; });
