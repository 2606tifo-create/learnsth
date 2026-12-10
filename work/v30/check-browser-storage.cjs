"use strict";
const assert = require("node:assert/strict");
const Adapter = require("./browser-storage.js");
const CustomStore = require("../custom/custom-store.js");
const ProgressStore = require("./progress-store.js");
const denied = () => Object.assign(new Error("Storage denied"), { name: "SecurityError" });
function native(seed = {}) {
  const values = new Map(Object.entries(seed)), writes = [];
  return { values, writes, get length() { return values.size; }, key: index => Array.from(values.keys())[index] ?? null,
    getItem: key => values.get(key) ?? null, setItem(key, value) { values.set(key, value); writes.push([key, value]); },
    removeItem(key) { values.delete(key); writes.push([key, null]); } };
}
let checks = 0;
function check(name, action) { action(); checks++; console.log("PASS " + name); }

check("Available storage is passed through without probes, changed keys or eager writes", () => {
  const real = native({ existing: "original" }), changes = [], adapter = Adapter.create(() => real, { onChange: s => changes.push(s) });
  const storage = adapter.storage;
  assert.equal(storage.getItem("existing"), "original"); assert.equal(storage.length, 1); assert.equal(storage.key(0), "existing");
  assert.deepEqual(real.writes, []); assert.deepEqual(changes, []);
  storage.setItem("new", 12); assert.equal(real.getItem("new"), "12"); storage.removeItem("new");
  assert.equal(real.getItem("existing"), "original"); assert.equal(adapter.isTemporary(), false);
});

check("A throwing native property starts an isolated, explicitly temporary session", () => {
  let accesses = 0; const changes = [];
  const adapter = Adapter.create(() => { accesses++; throw denied(); }, { onChange: s => changes.push(s) });
  const storage = adapter.storage;
  assert.equal(storage.getItem("old"), null); storage.setItem("draft", "words");
  assert.equal(storage.getItem("draft"), "words"); assert.equal(storage.length, 1); assert.equal(storage.key(0), "draft");
  storage.removeItem("draft"); assert.equal(storage.length, 0); assert.equal(storage.key(0), null);
  assert.equal(accesses, 1); assert.equal(changes.length, 1); assert.equal(changes[0].temporary, true);
});

check("Missing storage or a throwing method accessor also preserves a usable temporary session", () => {
  for (const value of [undefined, {}, { get getItem() { throw denied(); } }]) {
    const adapter = Adapter.create(() => value); adapter.storage.setItem("draft", "value");
    assert.equal(adapter.storage.getItem("draft"), "value"); assert.equal(adapter.isTemporary(), true);
  }
});

check("A read failure never clears, overwrites or later replays into unread real data", () => {
  const real = native({ hidden: "valuable original" }), get = real.getItem; let blocked = true;
  real.getItem = key => { if (blocked) throw denied(); return get(key); };
  const adapter = Adapter.create(() => real), storage = adapter.storage;
  assert.equal(storage.getItem("hidden"), null); storage.setItem("hidden", "temporary draft");
  blocked = false; storage.setItem("later", "still temporary"); storage.removeItem("hidden");
  assert.deepEqual(Array.from(real.values), [["hidden", "valuable original"]]); assert.deepEqual(real.writes, []);
  assert.equal(Adapter.create(() => real).storage.getItem("hidden"), "valuable original");
});

check("A later read failure retains already read values while leaving real records intact", () => {
  const real = native({ known: "saved", unread: "preserved" }), adapter = Adapter.create(() => real);
  assert.equal(adapter.storage.getItem("known"), "saved"); real.getItem = () => { throw denied(); };
  assert.equal(adapter.storage.getItem("unread"), null); assert.equal(adapter.storage.getItem("known"), "saved");
  adapter.storage.setItem("known", "session edit"); assert.equal(real.values.get("known"), "saved");
  assert.equal(real.values.get("unread"), "preserved"); assert.deepEqual(real.writes, []);
});

for (const field of ["length", "key"]) check("Failure of storage " + field + " falls back without an uncaught exception", () => {
  const real = native({ cached: "data", other: "untouched" }), adapter = Adapter.create(() => real);
  adapter.storage.getItem("cached");
  if (field === "length") Object.defineProperty(real, "length", { get() { throw denied(); } });
  else real.key = () => { throw denied(); };
  assert.equal(field === "length" ? adapter.storage.length : adapter.storage.key(0), field === "length" ? 1 : "cached");
  adapter.storage.setItem("new", "temporary"); assert.equal(adapter.isTemporary(), true); assert.deepEqual(real.writes, []);
});

for (const name of ["QuotaExceededError", "SecurityError"]) check(name + " on writes is reported as failure, with readable records preserved", () => {
  const real = native({ list: "committed" }), write = real.setItem, changes = [];
  const adapter = Adapter.create(() => real, { onChange: s => changes.push(s) }); adapter.storage.getItem("list");
  real.setItem = () => { throw Object.assign(new Error(name), { name }); };
  assert.throws(() => adapter.storage.setItem("list", "draft"), new RegExp(name));
  assert.equal(adapter.storage.getItem("list"), "committed"); assert.equal(adapter.isTemporary(), false);
  assert.equal(adapter.hasWriteFailures(), true); assert.equal(real.values.get("list"), "committed");
  real.setItem = write; adapter.storage.setItem("list", "explicit retry");
  assert.equal(real.getItem("list"), "explicit retry"); assert.equal(adapter.hasWriteFailures(), false);
  assert.deepEqual(changes.at(-1).failedWrites, []);
});

check("A failed deletion does not remove either the real or cached entry", () => {
  const real = native({ resume: "lesson" }), remove = real.removeItem, adapter = Adapter.create(() => real);
  adapter.storage.getItem("resume"); real.removeItem = () => { throw denied(); };
  assert.throws(() => adapter.storage.removeItem("resume"), /Storage denied/); assert.equal(adapter.storage.getItem("resume"), "lesson");
  real.removeItem = remove; adapter.storage.removeItem("resume"); assert.equal(adapter.hasWriteFailures(), false);
});

check("Saving another key cannot hide a still unresolved write failure", () => {
  const real = native(), write = real.setItem, adapter = Adapter.create(() => real);
  real.setItem = (key, value) => { if (key === "failed") throw denied(); write(key, value); };
  assert.throws(() => adapter.storage.setItem("failed", "draft")); adapter.storage.setItem("other", "saved");
  assert.deepEqual(adapter.state().failedWrites, ["failed"]);
});

check("Temporary-memory writes cannot clear a previous failed durable write",()=>{
  const real=native({setting:"old"}),write=real.setItem,adapter=Adapter.create(()=>real);
  adapter.storage.getItem("setting");real.setItem=()=>{throw Object.assign(Error("Quota"),{name:"QuotaExceededError"});};
  assert.throws(()=>adapter.storage.setItem("setting","pending"));real.setItem=write;real.getItem=()=>{throw denied();};adapter.storage.getItem("setting");
  assert.equal(adapter.isTemporary(),true);adapter.storage.setItem("setting","pending");assert.equal(real.values.get("setting"),"old");assert.equal(adapter.hasWriteFailures(),true);assert.deepEqual(adapter.state().failureKinds,["quota"]);
});

check("Invalid JSON remains invalid and protected by existing list/progress validators", () => {
  const key = "learnnovas-custom-vocabulary-v1", real = native({ [key]: "{bad JSON", [ProgressStore.baseKey]: "{bad baseline" });
  const adapter = Adapter.create(() => real); assert.equal(CustomStore.create(adapter.storage).load().readOnly, true);
  assert.throws(() => ProgressStore.create(adapter.storage).read()); assert.equal(adapter.isTemporary(), false);
  assert.equal(real.values.get(key), "{bad JSON"); assert.equal(real.values.get(ProgressStore.baseKey), "{bad baseline");
  assert.deepEqual(real.writes, []);
});

console.log("Completed " + checks + " storage-access scenarios; all data and failures are simulated.");
