"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const Rules = require("./mode-error-rules.js");
const Store = require("./progress-store.js");
const MAIN = "vokabelkarten-progress-v1", RESUME = "vokabelkarten-resumable-exercise-v1";
const apple = { id: "school-apple", english: "apple", german: "Apfel" };
const custom = { id: "custom-word-apple", english: "apple", german: "Apfel" };
let serial = 0, time = 1000, checks = 0;
function memory(seed = {}) {
  const values = new Map(Object.entries(seed)), writes = [];
  return { values, writes, get length() { return values.size; }, key: index => Array.from(values.keys())[index] ?? null,
    getItem: key => values.get(key) ?? null, setItem(key, value) { writes.push(key); values.set(key, String(value)); },
    removeItem(key) { writes.push(key); values.delete(key); } };
}
const make = storage => Store.create(storage, { randomUUID: () => "test-tab-" + (++serial), now: () => ++time });
const snapshot = () => ({ version: 1, screen: "subjectScreen", learningMode: "cards", practiceScope: "all",
  grades: [], groups: [], available: [], vocabulary: [], words: [], session: null });
const context = (mode = "cards", sourceId = "school:unit1", extra = {}) => ({
  mode, sourceId, sourceName: sourceId, scope: "mode", target: 2, targets: [], sessionId: "lesson-1", ...extra
});
const rate = (store, correct, metadata, card = apple, first = true) => store.rate(card, correct, first, !first, ++time, metadata);
const finish = store => store.save(snapshot());
const find = (store, mode = "cards", sourceId = "school:unit1", cardId = apple.id) => store.readErrors()
  .find(value => value.mode === mode && value.sourceId === sourceId && value.cardId === cardId);
const total = (store, id = apple.id) => new Map(JSON.parse(store.read()).words).get(id);
function check(name, action) { action(); checks += 1; console.log("PASS " + name); }
const legacyWord = extra => ({ english: apple.english, german: apple.german,
  correct: 0, incorrect: 3, lastCorrect: false, lastPracticed: 40, correctSessionStreak: 0, lastSessionHadError: true, ...extra });
function legacyStorage(word = legacyWord()) {
  const old = snapshot(); old.words = [[apple.id, word]];
  return memory({ [MAIN]: JSON.stringify(old), unrelated: "keep-me" });
}

check("Browser UMD is independent of storage and exports the same pure contracts", () => {
  const sandbox = vm.createContext({});
  vm.runInContext(fs.readFileSync(require.resolve("./mode-error-rules.js"), "utf8"), sandbox);
  assert.equal(typeof sandbox.LearnnovasModeErrorRules.project, "function");
  assert.equal(typeof sandbox.LearnnovasModeErrorRules.validateContext, "function");
  assert.deepEqual(Rules.project(), []);
});

check("Early legacy projection is read-only and has no invented mode or list", () => {
  const storage = legacyStorage(), before = Array.from(storage.values), store = make(storage);
  const errors = store.readErrors(); assert.equal(errors.length, 1);
  assert.deepEqual(errors[0], { id: "legacy:school-apple", cardId: apple.id, english: apple.english, german: apple.german,
    mode: "legacy", sourceId: null, sourceName: null, remaining: 2, target: 2, incorrect: 3, open: true });
  assert.deepEqual(Array.from(storage.values), before); assert.deepEqual(storage.writes, []);
  errors[0].remaining = 9; assert.equal(store.readErrors()[0].remaining, 2);
});

check("Legacy resolved errors are never reopened by a changed modern target", () => {
  const storage = legacyStorage(legacyWord({ correct: 2, lastCorrect: true, correctSessionStreak: 2, lastSessionHadError: false }));
  const store = Store.create(storage, { randomUUID: () => "target-change", successTarget: 10 });
  assert.equal(find(store, "legacy", null).open, false);
  rate(store, true, context("paper", "school:unit1", { target: 10 })); finish(store);
  assert.equal(find(store, "legacy", null).remaining, 0); assert.equal(find(store, "legacy", null).target, 2);
});

check("Own pending ratings are visible before baseline initialization without writes", () => {
  const storage = memory(), store = make(storage);
  const id = rate(store, false, context());
  assert.equal(find(store).id, "error:" + id); assert.equal(find(store).remaining, 2);
  assert.equal(storage.writes.length, 0); finish(store);
  const journal = JSON.parse(storage.getItem(Store.journalPrefix + id.split(":")[0]));
  assert.equal(journal.events[0].errorContext.mode, "cards");
  assert.equal(total(make(storage)).incorrect, 1);
});

check("Cards, write and paper maintain simultaneous independent errors for the same word", () => {
  const store = make(memory());
  for (const mode of ["cards", "write", "paper"]) rate(store, false, context(mode));
  finish(store); rate(store, true, context("write"), apple, false); finish(store);
  assert.equal(find(store, "write").remaining, 1); assert.equal(find(store).remaining, 2);
  assert.equal(find(store, "paper").remaining, 2);
  rate(store, true, context("write"), apple, false); finish(store);
  assert.equal(find(store, "write").open, false); assert.equal(total(store).incorrect, 3);
});

check("Every correct repetition counts, target is captured per failure, completed errors stay completed", () => {
  const store = make(memory()); rate(store, false, context("paper", "school:unit1", { target: 3 })); finish(store);
  for (let index = 0; index < 3; index++) { rate(store, true, context("paper", "school:unit1", { target: 10 }), apple, false); finish(store); }
  assert.equal(find(store, "paper").remaining, 0); assert.equal(find(store, "paper").target, 3);
  rate(store, true, context("paper", "school:unit1", { target: 1 })); finish(store);
  assert.equal(find(store, "paper").remaining, 0);
});

check("A new wrong answer resets only its mode/list and changes the episode ID", () => {
  const store = make(memory()); rate(store, false, context()); rate(store, false, context("write")); finish(store);
  const first = find(store).id; rate(store, true, context()); finish(store);
  rate(store, false, context("cards", "school:unit1", { target: 4 })); finish(store);
  assert.notEqual(find(store).id, first); assert.equal(find(store).remaining, 4); assert.equal(find(store).incorrect, 2);
  assert.equal(find(store, "write").remaining, 2);
});

check("Identical text in different lists and immutable word revisions stay isolated", () => {
  const store = make(memory());
  rate(store, false, context("cards", "custom:list-a"), custom);
  rate(store, false, context("cards", "custom:list-b"), custom);
  const revised = { ...custom, id: "custom-word-apple-revision2", english: "an apple" };
  rate(store, false, context("cards", "custom:list-a"), revised); finish(store);
  rate(store, true, context("cards", "custom:list-b"), custom); finish(store);
  assert.equal(find(store, "cards", "custom:list-a", custom.id).remaining, 2);
  assert.equal(find(store, "cards", "custom:list-b", custom.id).remaining, 1);
  assert.equal(find(store, "cards", "custom:list-a", revised.id).remaining, 2);
});

check("Renaming the source keeps its stable context while explicit unknown sources remain marked", () => {
  const store = make(memory()); rate(store, false, context("cards", "custom:list-a")); finish(store);
  rate(store, true, context("cards", "custom:list-a", { sourceName: "New name" })); finish(store);
  assert.equal(find(store, "cards", "custom:list-a").remaining, 1);
  rate(store, false, context("write", "unknown:" + apple.id, { sourceName: "Liste nicht mehr eindeutig zuordenbar" })); finish(store);
  assert.equal(find(store, "write", "unknown:" + apple.id).sourceName, "Liste nicht mehr eindeutig zuordenbar");
});

check("Modern aggregate success never closes legacy unknown errors", () => {
  const store = make(legacyStorage());
  for (let index = 0; index < 4; index++) { rate(store, true, context()); finish(store); }
  assert.equal(total(store).correctSessionStreak, 2);
  assert.equal(find(store, "legacy", null).remaining, 2);
  assert.equal(find(store), undefined);
});

check("Old journal ratings keep legacy first-attempt semantics without modern scope attribution", () => {
  const store = make(memory()); rate(store, false); finish(store);
  rate(store, true, undefined, apple, false); finish(store);
  assert.equal(find(store, "legacy", null).remaining, 2);
  rate(store, true); finish(store); assert.equal(find(store, "legacy", null).remaining, 1);
  rate(store, true); finish(store); assert.equal(find(store, "legacy", null).open, false);
});

check("Explicit all-errors success reduces only recorded exact open targets, including legacy", () => {
  const store = make(legacyStorage()); rate(store, false, context()); rate(store, false, context("write")); finish(store);
  const selected = [find(store).id, find(store, "legacy", null).id];
  rate(store, true, context("paper", "school:unit1", { scope: "all", targets: selected })); finish(store);
  assert.equal(find(store).remaining, 1); assert.equal(find(store, "legacy", null).remaining, 1);
  assert.equal(find(store, "write").remaining, 2);
  rate(store, true, context("paper", "school:unit1", { scope: "legacy", targets: selected })); finish(store);
  assert.equal(find(store).remaining, 1); assert.equal(find(store, "legacy", null).open, false);
});

check("A target cannot clear an equal-text different card or a changed word revision", () => {
  const store = make(memory()); rate(store, false, context(), apple); rate(store, false, context(), custom); finish(store);
  const target = find(store).id;
  rate(store, true, context("paper", "school:unit1", { scope: "all", targets: [target] }), custom); finish(store);
  assert.equal(find(store).remaining, 2); assert.equal(find(store, "cards", "school:unit1", custom.id).remaining, 2);
});

check("Empty captured targets cannot clear another tab's newly opened error", () => {
  const storage = memory(), a = make(storage), b = make(storage);
  const captured = context("cards", "school:unit1", { targetsCaptured: true, targets: [] });
  rate(b, false, context()); finish(b); rate(a, true, captured); finish(a);
  assert.equal(find(make(storage)).remaining, 2);
});

check("Stale global and normal targets do not close an episode reopened by another tab", () => {
  for (const scope of ["all", "mode"]) {
    const storage = memory(), a = make(storage), b = make(storage);
    rate(a, false, context()); finish(a); const oldId = find(a).id;
    rate(b, false, context()); finish(b);
    const currentId = find(b).id; assert.notEqual(currentId, oldId);
    rate(a, true, context("cards", "school:unit1", { scope, targets: [oldId], targetsCaptured: true })); finish(a);
    assert.equal(find(make(storage)).id, currentId); assert.equal(find(make(storage)).remaining, 2);
  }
});

check("Undo of a global success restores precisely all its selected states and aggregate stats", () => {
  const storage = legacyStorage(), a = make(storage); rate(a, false, context()); rate(a, false, context("write")); finish(a);
  const before = a.readErrors(), beforeCorrect = total(a).correct;
  const event = rate(a, true, context("paper", "school:unit1", { scope: "all", targets: before.map(item => item.id) })); finish(a);
  const reopened = make(storage); reopened.undo(event, apple, null, true); finish(reopened);
  assert.deepEqual(reopened.readErrors(), before); assert.equal(total(reopened).correct, beforeCorrect);
});

check("Undo of a reset restores the previous episode, and Undo of opening removes only that context", () => {
  const store = make(memory()); rate(store, false, context()); rate(store, true, context()); finish(store);
  const prior = find(store); const reset = rate(store, false, context()); finish(store);
  store.undo(reset, apple, null, false); finish(store); assert.deepEqual(find(store), prior);
  const write = rate(store, false, context("write")); finish(store);
  store.undo(write, apple, null, false); finish(store); assert.equal(find(store, "write"), undefined);
  assert.deepEqual(find(store), prior);
});

check("Legacy Undo safely adjusts the immutable legacy seed without rewriting it", () => {
  const storage = legacyStorage(legacyWord({ incorrect: 1 })), raw = storage.getItem(MAIN), store = make(storage);
  store.undo(null, apple, null, false); finish(store);
  assert.equal(store.readErrors().length, 0);
  assert.equal(JSON.stringify(JSON.parse(storage.getItem(Store.baseKey)).progress), raw);
});

check("Invalid new metadata fails before any rating mutation and corrupt persisted metadata is preserved", () => {
  const invalid = [null, {}, context("invalid"), context("cards", ""), context("cards", "school:x", { target: 0 }),
    context("cards", "school:x", { target: 11 }), context("cards", "school:x", { target: "2" }),
    context("cards", "school:x", { targets: ["x", "x"] }), context("cards", "school:x", { targetsCaptured: 1 }),
    context("cards", "school:x", { scope: "surprise" }), context("cards", "school:x", { secret: "unexpected" })];
  const storage = memory(), store = make(storage);
  invalid.forEach(value => assert.throws(() => rate(store, false, value), /Invalid rating error context/));
  assert.deepEqual(store.readErrors(), []); assert.deepEqual(storage.writes, []);
  const event = rate(store, false, context()); finish(store);
  const key = Store.journalPrefix + event.split(":")[0], journal = JSON.parse(storage.getItem(key));
  journal.events[0].errorContext.target = 99; const raw = JSON.stringify(journal); storage.values.set(key, raw);
  const another = make(storage); assert.throws(() => another.readErrors(), /Invalid rating error context/);
  assert.throws(() => another.read(), /Invalid rating error context/); assert.equal(storage.getItem(key), raw);
});

check("Failed contextual journal commit preserves old data and retry saves the rating exactly once", () => {
  const storage = legacyStorage(), store = make(storage), raw = storage.getItem(MAIN), original = storage.setItem;
  let blocked = true;
  storage.setItem = (key, value) => { if (blocked && key.startsWith(Store.journalPrefix)) throw Error("Quota"); original.call(storage, key, value); };
  rate(store, false, context()); assert.throws(() => finish(store), /Quota/);
  assert.equal(storage.getItem(MAIN), raw); assert.equal(find(make(storage)), undefined);
  blocked = false; finish(store); finish(store);
  assert.equal(find(make(storage)).incorrect, 1); assert.equal(total(make(storage)).incorrect, 4);
  assert.equal(storage.getItem("unrelated"), "keep-me");
});

check("A compatibility-write failure still preserves the durable contextual rating and Undo", () => {
  const storage = memory(), store = make(storage), original = storage.setItem;
  storage.setItem = (key, value) => { if (key === MAIN) throw Error("Quota"); original.call(storage, key, value); };
  const event = rate(store, false, context()); assert.throws(() => finish(store), /Quota/);
  assert.equal(find(make(storage)).incorrect, 1);
  store.undo(event, apple, null, false); assert.throws(() => finish(store), /Quota/);
  assert.equal(find(make(storage)), undefined);
});

check("Paper resumes preserve the entire paper draft plus immutable source/target snapshot", () => {
  const storage = memory(), store = make(storage), value = snapshot();
  value.learningMode = "paper"; value.available = [apple.id]; value.vocabulary = [[apple.id, apple.english, apple.german]];
  value.errorContext = { sources: [[apple.id, { sourceId: "school:unit1", sourceName: "Unit 1" }]],
    targets: [[apple.id, ["legacy:school-apple"]]], sessionId: "paper-1" };
  value.session = { kind: "paper", cards: [apple.id], order: "original", paper: { stage: "exercise", answers: ["draft"], index: 0 } };
  store.save(value); let resume = JSON.parse(make(storage).readResume());
  assert.deepEqual(resume.errorContext, value.errorContext); assert.deepEqual(resume.session, value.session);
  value.session.paper.stage = "review"; store.save(value); assert.equal(JSON.parse(store.readResume()).session.paper.stage, "review");
  value.session.paper.stage = "result"; store.save(value); assert.equal(store.readResume(), null);
});

check("Stale paper navigation cannot overwrite a newer draft, while context changes are resumable", () => {
  const storage = memory(), a = make(storage), value = snapshot(); value.learningMode = "paper";
  value.errorContext = { sessionId: "paper-2", sources: [], targets: [] };
  value.session = { kind: "paper", cards: [apple.id], paper: { stage: "exercise", answers: [""] } };
  a.save(value); const b = make(storage), stale = JSON.parse(b.read());
  value.session.paper.answers[0] = "new draft"; a.save(value);
  stale.screen = "selectionScreen"; b.save(stale);
  assert.equal(JSON.parse(make(storage).readResume()).session.paper.answers[0], "new draft");
  value.errorContext.targets = [[apple.id, ["error:new"]]]; a.save(value);
  assert.deepEqual(JSON.parse(make(storage).readResume()).errorContext.targets, value.errorContext.targets);
});

check("Original cards/write resumes keep their existing round branch and copy optional error context", () => {
  for (const mode of ["cards", "write"]) {
    const store = make(memory()), value = snapshot(); value.learningMode = mode;
    value.errorContext = { sessionId: mode + "-1", sources: [], targets: [] };
    value.session = { cards: [apple.id], rounds: [{ queue: [apple.id], wrong: [] }], round: 0, queueIndex: 0, history: [] };
    store.save(value); assert.deepEqual(JSON.parse(store.readResume()).errorContext, value.errorContext);
    value.session.queueIndex = 1; store.save(value); assert.equal(store.readResume(), null);
  }
});

console.log("Completed " + checks + " mode/list-error checks using isolated simulated storage only.");
