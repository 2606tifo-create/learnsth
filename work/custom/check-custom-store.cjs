"use strict";
const assert = require("node:assert/strict");
const Store = require("./custom-store.js");
function memory(seed = {}) {
  const values = new Map(Object.entries(seed));
  const writes = [];
  let blocked = false;
  return {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { if (blocked) throw new Error("QuotaExceededError"); writes.push(key); values.set(key, value); },
    values, writes, block(value) { blocked = value; }
  };
}
let identifier = 0;
const options = { randomUUID: () => "test-" + (++identifier) };
const make = storage => Store.create(storage, options);
let count = 0;
function check(name, action) { action(); count += 1; process.stdout.write("PASS " + name + "\n"); }

check("save, reload, optional grade, original order and safe copies", () => {
  const storage = memory({ "vokabelkarten-progress-v1": "old-progress", "vokabelkarten-theme-v1": "dark" });
  const store = make(storage);
  assert.deepEqual(store.load(), { lists: [], archive: [], warning: "", readOnly: false });
  const draft = { name: "  My Unit 5  ", grade: null, entries: [{ english: " apple ", german: " Apfel " }, { english: "pear", german: "Birne" }] };
  const saved = store.saveList(draft);
  assert.match(saved.id, /^custom-list-/);
  assert.equal(saved.name, "My Unit 5");
  assert.equal(saved.grade, null);
  assert.deepEqual(saved.entries.map(row => row.english), ["apple", "pear"]);
  assert.ok(saved.entries.every(row => /^custom-word-/.test(row.id)));
  assert.notEqual(saved.entries[0].id, saved.entries[1].id);
  draft.entries[0].english = "unsafe input mutation";
  saved.entries[0].english = "unsafe output mutation";
  const snapshot = store.snapshot();
  snapshot.lists[0].entries[0].english = "unsafe snapshot mutation";
  const catalog = store.catalog(); catalog[0].german = "unsafe catalog mutation";
  assert.equal(store.snapshot().lists[0].entries[0].english, "apple");
  assert.equal(store.catalog()[0].german, "Apfel");
  assert.equal(storage.values.get("vokabelkarten-progress-v1"), "old-progress");
  assert.equal(storage.values.get("vokabelkarten-theme-v1"), "dark");
  assert.deepEqual(storage.writes, [Store.key]);
  assert.deepEqual(make(storage).load().lists, store.snapshot().lists);
});

check("rename, grade and reorder preserve immutable card IDs", () => {
  const store = make(memory()); store.load();
  const first = store.saveList({ name: "First", entries: [{ english: "a", german: "A" }, { english: "b", german: "B" }] });
  const updated = store.saveList({ id: first.id, name: "Renamed", grade: 4, entries: first.entries.slice().reverse() });
  assert.equal(updated.id, first.id);
  assert.deepEqual(updated.entries.map(row => row.id), first.entries.map(row => row.id).reverse());
  assert.equal(updated.grade, 4);
  assert.equal(store.catalog().length, 2);
  assert.ok(store.catalog().every(card => card.group === "Renamed"));
  const ungraded = store.saveList({ ...updated, grade: null });
  assert.equal(ungraded.grade, null);
  assert.deepEqual(ungraded.entries, updated.entries);
});

check("text edit and row/list removal keep historical card snapshots", () => {
  const storage = memory(); const store = make(storage); store.load();
  const first = store.saveList({ name: "History", entries: [{ english: "old", german: "alt" }, { english: "same", german: "gleich" }] });
  const changed = store.saveList({ ...first, entries: [{ ...first.entries[0], english: "new" }, first.entries[1]] });
  assert.notEqual(changed.entries[0].id, first.entries[0].id);
  assert.equal(changed.entries[1].id, first.entries[1].id);
  assert.equal(store.catalog().find(card => card.id === first.entries[0].id).english, "old");
  assert.equal(store.catalog().length, 3);
  const pruned = store.saveList({ ...changed, entries: [changed.entries[0]] });
  assert.equal(pruned.entries.length, 1);
  assert.equal(store.catalog().length, 3);
  assert.equal(store.deleteList(first.id), true);
  assert.equal(store.snapshot().lists.length, 0);
  assert.equal(store.catalog().length, 3);
  assert.equal(store.deleteList(first.id), false);
  assert.equal(make(storage).load().archive.length, 3);
});

check("identical words in separate lists receive separate identities", () => {
  const store = make(memory()); store.load();
  const first = store.saveList({ name: "One", entries: [{ english: "same", german: "gleich" }] });
  const second = store.saveList({ name: "Two", entries: [{ english: "same", german: "gleich" }] });
  assert.notEqual(first.id, second.id);
  assert.notEqual(first.entries[0].id, second.entries[0].id);
  assert.equal(store.catalog().length, 2);
});

check("quota failure keeps committed memory and raw storage unchanged", () => {
  const storage = memory(); const store = make(storage); store.load();
  const first = store.saveList({ name: "Good", entries: [{ english: "good", german: "gut" }] });
  const prior = store.snapshot(), priorRaw = storage.values.get(Store.key);
  storage.block(true);
  assert.throws(() => store.saveList({ ...first, name: "Changed", entries: [{ ...first.entries[0], english: "edited" }] }), /nicht dauerhaft speichern/);
  assert.deepEqual(store.snapshot(), prior);
  assert.equal(storage.values.get(Store.key), priorRaw);
  assert.throws(() => store.deleteList(first.id), /nicht dauerhaft speichern/);
  assert.deepEqual(store.snapshot(), prior);
  storage.block(false);
  assert.equal(store.saveList({ ...first, name: "Now saved" }).name, "Now saved");
});

check("corrupt custom storage is read-only and raw content is preserved", () => {
  const storage = memory({ [Store.key]: "{broken", "vokabelkarten-progress-v1": "old-progress" });
  const store = make(storage);
  const loaded = store.load([{ vocabulary: [["custom-word-restored", "restored", "wiederhergestellt"]] }]);
  assert.equal(loaded.readOnly, true);
  assert.match(loaded.warning, /Änderungen.*gesperrt/);
  assert.equal(loaded.archive[0].id, "custom-word-restored");
  assert.throws(() => store.saveList({ name: "New", entries: [] }), /geschützt/);
  assert.throws(() => store.deleteList("custom-list-anything"), /geschützt/);
  assert.equal(storage.values.get(Store.key), "{broken");
  assert.deepEqual(storage.writes, []);
  assert.equal(storage.values.get("vokabelkarten-progress-v1"), "old-progress");
});

check("recovery from progress/resume is in memory until explicit saving", () => {
  const storage = memory(); const store = make(storage);
  const vocabulary = ["custom-word-vocab", "before", "vorher"];
  const recovered = store.load([
    { vocabulary: [vocabulary, ["unit-1-0", "school", "Schule"], ["custom-word-invalid", "", "leer"]], words: [["custom-word-stat", { english: "stats", german: "Statistik" }]] },
    { vocabulary: [["custom-word-resume", "resume", "fortsetzen"], vocabulary] }
  ]);
  assert.equal(recovered.readOnly, false);
  assert.equal(recovered.lists.length, 0);
  assert.equal(recovered.archive.length, 3);
  assert.equal(storage.values.has(Store.key), false);
  assert.equal(storage.writes.length, 0);
  store.saveList({ name: "Fresh", entries: [] });
  assert.equal(JSON.parse(storage.values.get(Store.key)).archive.length, 3);
  assert.equal(make(storage).load().archive.length, 3);
});

check("recovery does not overwrite conflicting immutable text", () => {
  const storage = memory(); const store = make(storage); store.load();
  const first = store.saveList({ name: "Trusted", entries: [{ english: "trusted", german: "verlässlich" }] });
  const oldRaw = storage.values.get(Store.key);
  const recovered = store.load([{ vocabulary: [[first.entries[0].id, "conflicting", "anders"]] }]);
  assert.equal(recovered.archive[0].english, "trusted");
  assert.match(recovered.warning, /widerspricht/);
  assert.equal(storage.values.get(Store.key), oldRaw);
});

check("invalid lists, namespaces, duplicate IDs and forged foreign IDs are rejected", () => {
  const store = make(memory()); store.load();
  const row = { english: "a", german: "A" };
  assert.throws(() => store.saveList({ name: "", entries: [] }), /Listenname/);
  assert.throws(() => store.saveList({ name: "x".repeat(101), entries: [] }), /Listenname/);
  assert.throws(() => store.saveList({ name: "bad", grade: 0, entries: [] }), /Schulklasse/);
  assert.throws(() => store.saveList({ name: "bad", entries: [{ english: "", german: "A" }] }), /Englische/);
  assert.throws(() => store.saveList({ name: "bad", entries: [{ english: "x".repeat(301), german: "A" }] }), /Englische/);
  assert.throws(() => store.saveList({ name: "bad", entries: Array.from({ length: 2001 }, () => row) }), /höchstens/);
  assert.throws(() => store.saveList({ id: "unit-1", name: "bad", entries: [] }), /Listenkennung/);
  const one = store.saveList({ name: "one", entries: [row] });
  const two = store.saveList({ name: "two", entries: [row] });
  assert.throws(() => store.saveList({ ...one, entries: [two.entries[0]] }), /gehört nicht/);
  assert.throws(() => store.saveList({ ...one, entries: [one.entries[0], one.entries[0]] }), /mehrfach/);
  assert.equal(store.snapshot().lists.length, 2);
});

check("malformed stored namespaces and cross-list identity collisions protect raw saves", () => {
  const bad = { version: 1, lists: [{ id: "custom-list-a", name: "A", grade: null, entries: [{ id: "school-0", english: "a", german: "A" }] }], archive: [] };
  const storage = memory({ [Store.key]: JSON.stringify(bad) });
  assert.equal(make(storage).load().readOnly, true);
  assert.equal(storage.values.get(Store.key), JSON.stringify(bad));
  const row = { id: "custom-word-a", english: "a", german: "A" };
  bad.lists[0].entries = [row];
  bad.lists.push({ id: "custom-list-b", name: "B", grade: 2, entries: [row] });
  storage.values.set(Store.key, JSON.stringify(bad));
  assert.equal(make(storage).load().readOnly, true);
});

check("concurrent additions merge, conflicting edits/deletions keep drafts safe", () => {
  const storage = memory(); const firstTab = make(storage), secondTab = make(storage);
  firstTab.load(); secondTab.load();
  const first = firstTab.saveList({ name: "First", entries: [{ english: "first", german: "erste" }] });
  secondTab.saveList({ name: "Second", entries: [{ english: "second", german: "zweite" }] });
  assert.equal(secondTab.snapshot().lists.length, 2);
  firstTab.load(); secondTab.load();
  secondTab.saveList({ ...first, name: "Renamed elsewhere" });
  const before = storage.values.get(Store.key);
  assert.throws(() => firstTab.saveList({ ...first, name: "Stale draft" }), /anderen geöffneten Seite geändert/);
  assert.throws(() => firstTab.deleteList(first.id), /anderen geöffneten Seite geändert/);
  assert.equal(storage.values.get(Store.key), before);
  firstTab.load(); secondTab.load();
  const current = firstTab.snapshot().lists.find(list => list.id === first.id);
  secondTab.deleteList(first.id);
  assert.throws(() => firstTab.saveList({ ...current, name: "Reappear?" }), /nicht mehr verfügbar/);
  assert.equal(JSON.parse(storage.values.get(Store.key)).lists.length, 1);
  assert.equal(JSON.parse(storage.values.get(Store.key)).archive.length, 2);
});

check("external corruption after initial load blocks writing without losing committed lists", () => {
  const storage = memory(); const store = make(storage); store.load();
  const first = store.saveList({ name: "Preserved", entries: [{ english: "old", german: "alt" }] });
  const committed = store.snapshot();
  storage.values.set(Store.key, "external corruption");
  assert.throws(() => store.saveList({ ...first, name: "New" }), /nicht sicher gelesen/);
  assert.deepEqual(store.snapshot().lists, committed.lists);
  assert.deepEqual(store.snapshot().archive, committed.archive);
  assert.equal(store.snapshot().readOnly, true);
  assert.equal(storage.values.get(Store.key), "external corruption");
});


check('positive safe class numbers preserve lists, IDs and reload',()=>{
 const storage=memory(),store=make(storage);store.load();
 let list=store.saveList({name:'Higher classes',grade:5,entries:[{english:'apple',german:'Apfel'}]});const id=list.entries[0].id;
 for(const grade of [12,1000,Number.MAX_SAFE_INTEGER]){list=store.saveList({...list,grade});assert.equal(list.grade,grade);assert.equal(list.entries[0].id,id);assert.deepEqual(make(storage).load().lists[0],list);}
 const raw=storage.values.get(Store.key);
 for(const grade of [0,-1,1.5,Infinity,NaN,Number.MAX_SAFE_INTEGER+1,'12']){assert.throws(()=>store.saveList({...list,grade}),/Schulklasse/);assert.equal(storage.values.get(Store.key),raw);}
});

process.stdout.write("Custom store: " + count + " focused checks passed.\n");
