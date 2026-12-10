"use strict";
const assert = require("node:assert/strict");
const Store = require("./progress-store.js");
const MAIN = "vokabelkarten-progress-v1", RESUME = "vokabelkarten-resumable-exercise-v1";
const apple = { id: "school-apple", english: "apple", german: "Apfel" };
const pear = { id: "school-pear", english: "pear", german: "Birne" };
let serial = 0, time = 1000, checks = 0;
function memory(seed = {}) {
  const values = new Map(Object.entries(seed)), writes = [];
  return { values, writes, get length() { return values.size; }, key: index => Array.from(values.keys())[index] ?? null,
    getItem: key => values.get(key) ?? null, setItem(key, value) { writes.push(key); values.set(key, String(value)); },
    removeItem(key) { writes.push(key); values.delete(key); } };
}
const make = storage => Store.create(storage, { randomUUID: () => "tab-" + (++serial), now: () => ++time });
const snapshot = () => ({ version: 1, screen: "subjectScreen", learningMode: "cards", practiceScope: "all",
  grades: [], groups: [], available: [], vocabulary: [], words: [], session: null });
const totals = store => new Map(JSON.parse(store.read()).words);
const rate = (store, card, correct = true, first = true, error = false) => store.rate(card, correct, first, error, ++time);
function check(name, action) { action(); checks += 1; console.log("PASS " + name); }

check("Legacy reads are read-only and preserve all original data and settings", () => {
  const old = snapshot(); old.words = [[apple.id, { ...apple, correct: 7, incorrect: 2, lastCorrect: true, lastPracticed: 30 }]];
  const raw = JSON.stringify(old), lists = '{"lists":["unchanged"]}';
  const storage = memory({ [MAIN]: raw, "learnnovas-custom-vocabulary-v1": lists, "vokabelkarten-theme-v1": "dark" });
  const store = make(storage); assert.equal(store.read(), raw); assert.deepEqual(storage.writes, []);
  rate(store, pear); store.save(snapshot());
  assert.equal(totals(store).get(apple.id).correct, 7); assert.equal(totals(store).get(apple.id).incorrect, 2);
  assert.equal(JSON.parse(storage.getItem(Store.baseKey)).progress.words[0][1].correct, 7);
  assert.equal(storage.getItem("learnnovas-custom-vocabulary-v1"), lists);
  assert.equal(storage.getItem("vokabelkarten-theme-v1"), "dark");
});

check("Two stale tabs learning different words retain both results after reload", () => {
  const storage = memory(), a = make(storage), b = make(storage);
  a.read(); b.read(); rate(a, apple); a.save(snapshot()); rate(b, pear, false); b.save(snapshot());
  const words = totals(make(storage)); assert.equal(words.get(apple.id).correct, 1); assert.equal(words.get(pear.id).incorrect, 1);
});

check("Overlapping first-time initialization uses the same old baseline", () => {
  const storage = memory({ [MAIN]: JSON.stringify(snapshot()) }), a = make(storage), b = make(storage);
  const original = storage.getItem; let overlap = true;
  storage.getItem = key => {
    if (key === MAIN && overlap) { overlap = false; rate(b, pear); b.save(snapshot()); }
    return original(key);
  };
  rate(a, apple); a.save(snapshot());
  const result = totals(make(storage)); assert.equal(result.get(apple.id).correct, 1); assert.equal(result.get(pear.id).correct, 1);
});

check("Same-word answers add once; passive repeated saves do not double counts", () => {
  const storage = memory(), a = make(storage), b = make(storage);
  rate(a, apple); a.save(snapshot()); rate(b, apple); b.save(snapshot());
  for (let index = 0; index < 5; index++) { a.save(snapshot()); b.save(snapshot()); }
  const record = totals(make(storage)).get(apple.id); assert.equal(record.correct, 2); assert.equal(record.correctSessionStreak, 2);
});

check("Forced overlapping writes recover both results even if the compatibility cache is stale", () => {
  const storage = memory(), a = make(storage), b = make(storage);
  const original = storage.setItem; let interleave = true;
  storage.setItem = (key, value) => {
    if (key === MAIN && interleave) { interleave = false; rate(b, pear); b.save(snapshot()); }
    original.call(storage, key, value);
  };
  rate(a, apple); a.save(snapshot());
  assert.equal(JSON.parse(storage.getItem(MAIN)).words.length, 1, "Overlap really leaves an older compatibility view");
  const recovered = totals(make(storage)); assert.equal(recovered.get(apple.id).correct, 1); assert.equal(recovered.get(pear.id).correct, 1);
});

check("Undo removes only its own rating and preserves the other tab's same-word answer", () => {
  const storage = memory(), a = make(storage), b = make(storage);
  const first = rate(a, apple, false); a.save(snapshot()); rate(b, apple); b.save(snapshot());
  a.undo(first, apple, null, false); a.save(snapshot());
  const record = totals(make(storage)).get(apple.id); assert.equal(record.correct, 1); assert.equal(record.incorrect, 0);
  assert.equal(record.lastCorrect, true); assert.equal(record.lastSessionHadError, false); assert.equal(record.correctSessionStreak, 1);
  b.undo(first, apple, null, false); b.save(snapshot()); assert.equal(totals(b).get(apple.id).correct, 1);
});

check("Undo after reopen remains tied to the original rating identifier", () => {
  const storage = memory(), a = make(storage), b = make(storage);
  const first = rate(a, apple); a.save(snapshot()); rate(b, apple); b.save(snapshot());
  const reopened = make(storage); reopened.undo(first, apple, null, true); reopened.save(snapshot());
  assert.equal(totals(make(storage)).get(apple.id).correct, 1);
});

check("Legacy undo precedes new answers and is idempotent across tabs", () => {
  const old = snapshot(); old.words = [[apple.id, { english: apple.english, german: apple.german,
    correct: 1, incorrect: 0, lastCorrect: true, lastPracticed: 4, correctSessionStreak: 1, lastSessionHadError: false }]];
  const storage = memory({ [MAIN]: JSON.stringify(old) }), a = make(storage), b = make(storage);
  rate(a, apple); a.save(snapshot()); b.undo(null, apple, null, true); b.save(snapshot());
  assert.equal(totals(b).get(apple.id).correct, 1);
  const third = make(storage); third.undo(null, apple, null, true); third.save(snapshot());
  assert.equal(totals(third).get(apple.id).correct, 1);
});

check("Error repetitions and first-attempt streaks preserve existing rules", () => {
  const storage = memory(), a = make(storage);
  rate(a, apple, false); a.save(snapshot()); rate(a, apple, true, false, true); a.save(snapshot());
  let record = totals(a).get(apple.id); assert.equal(record.correct, 1); assert.equal(record.incorrect, 1);
  assert.equal(record.lastSessionHadError, true); assert.equal(record.correctSessionStreak, 0);
  rate(a, apple); a.save(snapshot()); record = totals(a).get(apple.id);
  assert.equal(record.lastSessionHadError, false); assert.equal(record.correctSessionStreak, 1);
  rate(a, apple); a.save(snapshot()); assert.equal(totals(a).get(apple.id).correctSessionStreak, 2);
});

check("A failed compatibility write cannot lose the already durable answer", () => {
  const storage = memory(), a = make(storage), original = storage.setItem;
  storage.setItem = (key, value) => { if (key === MAIN) throw Error("Quota"); original.call(storage, key, value); };
  rate(a, apple); assert.throws(() => a.save(snapshot()), /Quota/);
  assert.equal(totals(make(storage)).get(apple.id).correct, 1);
});

check("A failed journal write preserves the old save and can be retried exactly once", () => {
  const old = JSON.stringify(snapshot()), storage = memory({ [MAIN]: old }), a = make(storage), original = storage.setItem;
  let blocked = true;
  storage.setItem = (key, value) => { if (blocked && key.startsWith(Store.journalPrefix)) throw Error("Quota"); original.call(storage, key, value); };
  rate(a, apple); assert.throws(() => a.save(snapshot()), /Quota/); assert.equal(storage.getItem(MAIN), old);
  assert.equal(totals(make(storage)).size, 0); blocked = false; a.save(snapshot()); a.save(snapshot());
  assert.equal(totals(make(storage)).get(apple.id).correct, 1);
});

check("Corrupt legacy data, baseline or journals are preserved instead of silently reset", () => {
  for (const badKey of [MAIN, Store.baseKey, Store.journalPrefix + "bad"]) {
    const storage = memory({ [badKey]: "{broken" }), a = make(storage);
    assert.throws(() => a.save(snapshot())); assert.equal(storage.getItem(badKey), "{broken");
  }
});

check("Undo does not remove another tab's resumable exercise", () => {
  const storage = memory(), a = make(storage), b = make(storage);
  function lesson(card) {
    const value = snapshot(); value.available = [card.id]; value.vocabulary = [[card.id, card.english, card.german]];
    value.session = { cards: [card.id], rounds: [{ queue: [card.id], wrong: [] }], round: 0, queueIndex: 0, history: [] };
    return value;
  }
  a.save(lesson(apple)); b.save(lesson(pear)); a.save(snapshot());
  assert.equal(JSON.parse(make(storage).readResume()).session.cards[0], pear.id);
});

check("Navigation from a stale tab cannot replace a newer lesson position", () => {
  const storage = memory(), a = make(storage);
  const first = snapshot(); first.available = [apple.id]; first.vocabulary = [[apple.id, apple.english, apple.german]];
  first.session = { cards: [apple.id], rounds: [{ queue: [apple.id], wrong: [] }], round: 0, queueIndex: 0, history: [], typedValue: "" };
  a.save(first);
  const b = make(storage); const stale = JSON.parse(b.read());
  const changed = JSON.parse(a.read()); changed.session.typedValue = "new answer"; a.save(changed);
  stale.screen = "selectionScreen"; stale.grades = [2]; b.save(stale);
  assert.equal(JSON.parse(make(storage).readResume()).session.typedValue, "new answer");
  stale.session.typedValue = "intentional edit"; b.save(stale);
  assert.equal(JSON.parse(make(storage).readResume()).session.typedValue, "intentional edit");
});

console.log("Completed " + checks + " concurrent storage checks with simulated storage only.");
