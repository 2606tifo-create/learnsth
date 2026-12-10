"use strict";
const assert = require("node:assert/strict");
const workspace = require("./cloud-workspace.js");
const progress = require("./progress-store.js");
let count = 0;
function check(name, run) { run(); count++; console.log("PASS " + name); }
function fixture(amount = 0) {
  const uid = "audit60538", account = workspace.prefix + "account:" + uid + ":";
  const values = new Map([[account + "generation", "generation-a"]]);
  const scoped = account + "data:generation-a:";
  for (let i = 0; i < amount; i++) values.set(scoped + progress.journalPrefix + "tab-" + i,
    JSON.stringify({ version: 1, id: "tab-" + i, clock: i, events: [], undos: [], legacyUndos: [], snapshot: null, resume: null }));
  let names = [...values.keys()], keyCalls = 0, writes = 0, onKey = null, onGet = null;
  const raw = { get length() { return names.length; }, key(i) { keyCalls++; if (onKey) onKey(i); return names[i] ?? null; },
    getItem(key) { if (onGet) onGet(key); return values.get(key) ?? null; },
    setItem(key, value) { writes++; values.set(key, String(value)); names = [...values.keys()]; },
    removeItem(key) { writes++; values.delete(key); names = [...values.keys()]; } };
  const session = { getItem: key => key === workspace.activeKey ? uid : null };
  const owner = workspace.create(raw, session);
  return { values, raw, owner, scoped, account, reset() { keyCalls = 0; },
    replace(key, next, value) { values.delete(key); values.set(next, value); names = [...values.keys()]; },
    onKey(fn) { onKey = fn; }, onGet(fn) { onGet = fn; },
    get keyCalls() { return keyCalls; }, get writes() { return writes; } };
}

check("Journal iteration is linear for100/1000 keys, read-only and byte preserving", () => {
  for (const amount of [100, 1000]) {
    const f = fixture(amount), before = [...f.values];
    const store = progress.create(f.owner.storage, { randomUUID: () => "reader60538" });
    f.reset(); store.readErrors();
    console.log(JSON.stringify({ syntheticKeys: amount, rawKeyCalls: f.keyCalls, limit: (amount + 1) * 3 }));
    assert.ok(f.keyCalls <= (amount + 1) * 3, "Repeated whole-key enumeration must be replaced by one operation snapshot");
    assert.deepEqual([...f.values], before); assert.equal(f.writes, 0);
  }
});
check("Snapshots are fresh, independent and account/generation scoped", () => {
  const f = fixture(2), first = f.owner.storage.keys();
  f.raw.setItem(f.account + "data:old:secret", "old");
  f.raw.setItem(workspace.prefix + "account:foreign60538:data:generation-a:secret", "foreign");
  const old = f.scoped + progress.journalPrefix + "tab-0", next = f.scoped + progress.journalPrefix + "replacement";
  f.replace(old, next, "{}");
  const second = f.owner.storage.keys();
  assert.ok(first.includes(progress.journalPrefix + "tab-0"));
  assert.ok(!second.includes(progress.journalPrefix + "tab-0"));
  assert.ok(second.includes(progress.journalPrefix + "replacement"));
  assert.equal(second.length, 2); assert.notEqual(first, second);
});
check("Generation replacement during key enumeration fails closed without deleting originals", () => {
  const f = fixture(3), before = [...f.values];
  f.onKey(i => { if (i === 1) f.values.set(f.account + "generation", "generation-b"); });
  assert.throws(() => f.owner.storage.keys(), /anderen Tab/);
  assert.deepEqual([...f.values].filter(([key]) => key !== f.account + "generation"), before.filter(([key]) => key !== f.account + "generation"));
  assert.equal(f.writes, 0);
});
check("Generation replacement while reading a value fails before returning stale account data", () => {
  const f = fixture(1), key = progress.journalPrefix + "tab-0";
  f.onGet(rawKey => { if (rawKey === f.scoped + key) f.values.set(f.account + "generation", "generation-b"); });
  assert.throws(() => f.owner.storage.getItem(key), /anderen Tab/);
});
check("Corrupted journals are rejected and retained byte exactly", () => {
  const f = fixture(1), key = f.scoped + progress.journalPrefix + "tab-0";
  f.values.set(key, '{"version":999}');
  assert.throws(() => progress.create(f.owner.storage).readErrors(), /Invalid concurrent progress/);
  assert.equal(f.values.get(key), '{"version":999}'); assert.equal(f.writes, 0);
});
check("Native Storage fallback remains compatible without a keys extension", () => {
  const f = fixture(), plain = workspace.memory({ "vokabelkarten-theme-v1": "dark" });
  const legacy = { get length() { return plain.length; }, key: i => plain.key(i), getItem: key => plain.getItem(key) };
  assert.equal(workspace.collect(legacy)["vokabelkarten-theme-v1"], "dark");
  assert.equal(progress.create(legacy).read(), null); assert.equal(f.writes, 0);
});
check("Grammar reads use the same operation snapshot instead of repeated adapter scans", () => {
  const fs = require("node:fs"), vm = require("node:vm");
  const create = vm.runInNewContext(fs.readFileSync("work/v30/app/grammar-progress.js", "utf8") + ";createGrammarProgress");
  let snapshots = 0;
  const storage = { keys() { snapshots++; return []; }, get length() { throw Error("Repeated enumeration"); }, getItem: () => null };
  const store = create({ tenses: [] }, { storage, guard() {}, account: () => "guest", uuid: () => "reader60538", temporary: () => false });
  assert.equal(store.read().unavailable, false); assert.equal(snapshots, 1);
});
check("Public grammar snapshots refresh same-size replacements and never expose their internal scan", () => {
  const fs = require("node:fs"), vm = require("node:vm");
  const create = vm.runInNewContext(fs.readFileSync("work/v30/app/grammar-cloud.js", "utf8") + ";createGrammarCloudBridge");
  let uid = "audit60538";
  const prefix = "learnsth-grammar-v1:account-audit60538:attempt:", raw = workspace.memory({ [prefix + "a"]: "{}" });
  const bridge = create({ raw, storage: workspace.memory({}), rules: { attemptPrefix: "learnsth-grammar-attempt-v1:" }, uid: () => uid, guard() {} });
  const first = bridge.storage.keys(); raw.removeItem(prefix + "a"); raw.setItem(prefix + "b", "{}");
  const second = bridge.storage.keys();
  assert.equal(second.join(","), prefix + "b", "A same-size remote replacement must be visible without flush");
  assert.notEqual(first, second); second.push("caller-mutation");
  assert.equal(bridge.storage.keys().join(","), prefix + "b");
  const original = raw.key; raw.key = i => { uid = "foreign60538"; return original(i); };
  assert.throws(() => bridge.storage.keys(), /Konto|account/i);
});
console.log("Completed " + count + " storage iteration regression groups; synthetic60538 only.");
