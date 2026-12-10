"use strict";
const fs = require("node:fs"), vm = require("node:vm"), assert = require("node:assert/strict");
const { createApp } = require("./dom-harness.cjs");
const { validateApplication } = require("./build-template.cjs");
const { loadSources, renderMainSource } = require("./build-assembly.cjs");
const Store = require("./progress-store.js");
const MAIN = "vokabelkarten-progress-v1", RESUME = "vokabelkarten-resumable-exercise-v1";
const CHECKPOINT = "work/v30/fixtures/vocabulary-compatibility.zip";

function schoolData(html) {
  const start = html.indexOf("    const rawGroups = ");
  const end = html.indexOf("    const selectionScreen = ", start);
  assert.ok(start >= 0 && end > start, "School catalog boundaries must exist");
  return JSON.parse(vm.runInNewContext(html.slice(start, end)
    + "; JSON.stringify({rawGroups, groupOrder, groups})", Object.create(null), { timeout: 1000 }));
}
function compatibleData(html) {
  const data = schoolData(html);
  // The only allowed data addition is the explicit ID. Keep every original field and computed card ID.
  data.rawGroups.forEach(group => { group.rows = group.rows.map(row => row.slice(0, 2)); });
  return data;
}
function assertCatalogPreserved(after, before) {
  assert.deepEqual(compatibleData(after), compatibleData(before),
    "Every school word, translation, order, group field and original ID must be preserved");
}
function replaceRows(html, edit) {
  const data = schoolData(html); edit(data.rawGroups);
  const start = html.indexOf("    const rawGroups = "), end = html.indexOf("    const groupOrder = ", start);
  return html.slice(0, start) + "    const rawGroups = " + JSON.stringify(data.rawGroups) + ";\n\n" + html.slice(end);
}
function rearranged(html) {
  return replaceRows(html, groups => {
    const [moved] = groups[0].rows.splice(1, 1);
    groups[0].rows.reverse();
    groups[0].rows.unshift(["new test word", "neues Testwort", "school-word-inserted-test"]);
    groups[1].rows.splice(1, 0, moved);
  });
}
const result = (app, expression) => JSON.parse(app.run("JSON.stringify(" + expression + ")"));
const cards = app => result(app, "groups[0].entries.slice(0,3)");
function start(app, chosen, mode = "cards") {
  app.run("chooseLearningMode(" + JSON.stringify(chosen) + "); learningMode=" + JSON.stringify(mode)
    + "; studyOrder='random'; startSession(availableCards,'all'); queue=studyCards.slice(); showCard(); saveProgress();");
}
function answer(app, correct) {
  if (app.run("learningMode") === "write") {
    app.get("typedAnswer").value = correct ? app.run("queue[queueIndex].english") : "definitely incorrect";
    app.run("submitTypedAnswer({preventDefault(){}}); submitTypedAnswer({preventDefault(){}});");
  } else app.run("revealAnswer(); rateCard(" + correct + ");");
}
function lesson(app) {
  const snapshot = result(app, "progressSnapshot()");
  snapshot.session.order ||= "random";
  snapshot.session.history.forEach(entry => { entry.progressEventId ||= null; });
  return { available: snapshot.available, vocabulary: snapshot.vocabulary, learningMode: snapshot.learningMode,
    practiceScope: snapshot.practiceScope, session: snapshot.session };
}
const progressBytes = storage => Array.from(storage).filter(([key]) => key === MAIN || key === RESUME || key.startsWith(Store.prefix))
  .sort(([a], [b]) => a.localeCompare(b));

async function run() {
  const JSZip = require("./build-dependencies.cjs").loadTool("jszip");
  const zip = await JSZip.loadAsync(fs.readFileSync(CHECKPOINT), { checkCRC32: true });
  const before = await zip.file("outputs/index.html").async("string");
  const html = fs.readFileSync("outputs/index.html", "utf8"), baseline = renderMainSource(loadSources(process.cwd()));
  const changed = rearranged(html), legacyHtml = fs.readFileSync("work/v30/fixtures/pre-custom.html", "utf8");
  let checks = 0;
  function check(name, action) { action(); checks++; console.log("PASS " + name); }

  check("All 3,432 school IDs retain their exact original assignment; source and built catalog match", () => {
    assertCatalogPreserved(html, before); assertCatalogPreserved(baseline, before);
    assert.deepEqual(schoolData(html), schoolData(baseline));
    const data = schoolData(html), ids = new Set();
    for (const group of data.rawGroups) for (const row of group.rows) {
      assert.equal(row.length, 3); assert.equal(typeof row[2], "string"); assert.ok(row[2]);
      assert.ok(!ids.has(row[2])); ids.add(row[2]);
    }
    assert.equal(data.rawGroups.length, 122); assert.equal(ids.size, 3432);
    assert.ok(!/id: group\.id \+ "-" \+ index/.test(baseline), "No runtime positional ID fallback");
  });

  check("Reordering, inserting and moving between units preserve every existing word ID", () => {
    const original = schoolData(html).groups.flatMap(g => g.entries);
    const newCards = new Map(schoolData(changed).groups.flatMap(g => g.entries).map(c => [c.id, c]));
    for (const card of original) {
      const retained = newCards.get(card.id); assert.ok(retained);
      assert.equal(retained.english, card.english); assert.equal(retained.german, card.german);
    }
    const moved = original[1];
    assert.ok(schoolData(changed).groups[1].entries.some(c => c.id === moved.id));
    assert.equal(newCards.size, original.length + 1);
  });

  check("Legacy totals for the entire curriculum load after insertion and moves without rewriting the save", () => {
    const school = schoolData(before).groups.flatMap(g => g.entries);
    const words = school.map((card, index) => [card.id, { english: card.english, german: card.german,
      correct: index + 1, incorrect: index % 3, lastCorrect: true, lastPracticed: 1000 + index,
      lastSessionHadError: index % 3 > 0, correctSessionStreak: 1 }]);
    const saved = JSON.stringify({ version: 1, screen: "subjectScreen", learningMode: "cards", practiceScope: "all",
      grades: [], groups: [], available: [], vocabulary: [], words, session: null });
    const storage = new Map([[MAIN, saved]]), app = createApp(changed, storage);
    assert.deepEqual(result(app, "Array.from(wordProgress)"), words);
    assert.equal(storage.get(MAIN), saved); assert.ok(!storage.has(Store.baseKey));
    assert.equal(result(app, "wordProgress.get('school-word-inserted-test') || null"), null);
  });

  for (const mode of ["cards", "write"]) check("Original v1 " + mode + " session retains queue, errors, Undo and draft across moves", () => {
    const storage = new Map(), old = createApp(legacyHtml, storage), chosen = cards(old);
    start(old, chosen, mode); answer(old, false);
    if (mode === "write") { old.get("typedAnswer").value = "unsaved answer draft"; old.run("saveProgress()"); }
    const expected = lesson(old), words = result(old, "Array.from(wordProgress)"), raw = storage.get(MAIN);
    // Existing startup normalizes old resume fields. The ID change must behave exactly like the checkpoint.
    const referenceStorage = new Map(storage); createApp(before, referenceStorage);
    const upgraded = createApp(changed, storage);
    assert.equal(storage.get(MAIN), raw); assert.deepEqual(progressBytes(storage), progressBytes(referenceStorage));
    upgraded.run("resumeExercise()"); assert.deepEqual(lesson(upgraded), expected);
    assert.deepEqual(result(upgraded, "Array.from(wordProgress)"), words);
    upgraded.run("undoLastRating()"); assert.equal(upgraded.run("queueIndex"), 0);
    assert.equal(upgraded.run("difficulty.has(queue[0].id)"), false);
    assert.equal(upgraded.run("wordProgress.has(queue[0].id)"), false);
    assert.equal(storage.get(Store.baseKey) && JSON.parse(storage.get(Store.baseKey)).progress.words[0][0], chosen[0].id);
  });

  check("Existing tab journals, baseline, resume and rating/Undo IDs survive unchanged and continue merging", () => {
    const storage = new Map(), a = createApp(before, storage), chosen = cards(a);
    start(a, chosen, "write"); answer(a, true); answer(a, false); a.run("undoLastRating()");
    const b = createApp(before, storage); start(b, chosen, "write"); answer(b, false);
    b.get("typedAnswer").value = "latest tab draft"; b.run("saveProgress()");
    const expected = lesson(b), expectedWords = result(b, "Array.from(wordProgress)"), bytes = progressBytes(storage);
    const fixed = createApp(changed, storage); assert.deepEqual(progressBytes(storage), bytes);
    fixed.run("resumeExercise()"); assert.deepEqual(lesson(fixed), expected);
    assert.deepEqual(result(fixed, "Array.from(wordProgress)"), expectedWords);
    fixed.run("undoLastRating()");
    const reopened = createApp(changed, storage), record = result(reopened, "wordProgress.get(" + JSON.stringify(chosen[0].id) + ")");
    assert.equal(record.correct, 1); assert.equal(record.incorrect, 0);
    const base = storage.get(Store.baseKey);
    start(a, chosen); answer(a, true);
    const second = createApp(changed, storage); start(second, [JSON.parse(JSON.stringify(chosen[0])), chosen[2]]); answer(second, false);
    const final = result(createApp(changed, storage), "wordProgress.get(" + JSON.stringify(chosen[0].id) + ")");
    assert.equal(final.correct, 2); assert.equal(final.incorrect, 1); assert.equal(storage.get(Store.baseKey), base);
  });

  check("Legacy Undo remains deduplicated when old and reordered tabs undo the same saved answer", () => {
    const storage = new Map(), old = createApp(legacyHtml, storage), chosen = cards(old);
    start(old, chosen); answer(old, true);
    const a = createApp(changed, storage), b = createApp(before, storage);
    a.run("resumeExercise()"); b.run("resumeExercise()");
    const c = createApp(changed, storage); start(c, chosen); answer(c, true);
    a.run("undoLastRating()"); b.run("undoLastRating()");
    assert.equal(createApp(changed, storage).run("wordProgress.get(" + JSON.stringify(chosen[0].id) + ").correct"), 1);
  });

  check("Two identical word pairs have separate identities and never inherit each other's results", () => {
    const duplicate = replaceRows(html, groups => groups[0].rows.unshift([
      groups[0].rows[0][0], groups[0].rows[0][1], "school-word-new-duplicate"]));
    const storage = new Map(), old = createApp(before, storage), chosen = cards(old);
    start(old, chosen); answer(old, true);
    const app = createApp(duplicate, storage), pair = result(app, "[cardCatalog.get('school-word-new-duplicate'), cardCatalog.get(" + JSON.stringify(chosen[0].id) + ")]");
    assert.equal(app.run("wordProgress.has('school-word-new-duplicate')"), false);
    start(app, pair); answer(app, false);
    const reopened = createApp(duplicate, storage);
    assert.equal(reopened.run("wordProgress.get('school-word-new-duplicate').incorrect"), 1);
    assert.equal(reopened.run("wordProgress.get(" + JSON.stringify(chosen[0].id) + ").correct"), 1);
    assert.equal(reopened.run("wordProgress.get(" + JSON.stringify(chosen[0].id) + ").incorrect"), 0);
  });

  check("Missing, blank, duplicate and custom-namespace school IDs fail the catalog validation", () => {
    for (const edit of [groups => groups[0].rows[0].pop(), groups => { groups[0].rows[0][2] = " "; },
      groups => { groups[1].rows[0][2] = groups[0].rows[0][2]; }, groups => { groups[0].rows[0][2] = "custom-word-collision"; }]) {
      const invalid = replaceRows(html, edit);
      assert.throws(() => schoolData(invalid), /feste Vokabelkennung/);
      assert.throws(() => validateApplication(invalid), /feste Vokabelkennung/);
    }
  });

  check("Existing own-list IDs, archive, settings and own-word progress remain byte-for-byte compatible", () => {
    const card = { id: "custom-word-preserved", english: "personal word", german: "eigenes Wort" };
    const lists = JSON.stringify({ version: 1, lists: [{ id: "custom-list-preserved", name: "Meine Wörter", grade: 2, entries: [card] }],
      archive: [{ ...card, group: "Meine Wörter" }] });
    const goal = JSON.stringify({ version: 1, minutes: 35 });
    const storage = new Map([["learnnovas-custom-vocabulary-v1", lists], ["vokabelkarten-theme-v1", "dark"],
      ["vokabelkarten-accent", "blue"], ["vokabelkarten-daily-goal-v1", goal]]);
    const old = createApp(before, storage); start(old, [card, cards(old)[0]]); answer(old, false);
    const words = result(old, "Array.from(wordProgress)"), bytes = progressBytes(storage);
    const updated = createApp(changed, storage);
    assert.deepEqual(result(updated, "Array.from(wordProgress)"), words); assert.deepEqual(progressBytes(storage), bytes);
    assert.equal(storage.get("learnnovas-custom-vocabulary-v1"), lists);
    assert.equal(storage.get("vokabelkarten-theme-v1"), "dark"); assert.equal(storage.get("vokabelkarten-accent"), "blue");
    assert.equal(storage.get("vokabelkarten-daily-goal-v1"), goal); assert.equal(updated.run("dailyGoalMinutes"), 35);
  });

  check("ID matching still rejects a mismatched translation without altering the original saved bytes", () => {
    const storage = new Map(), old = createApp(before, storage), chosen = cards(old); start(old, chosen); answer(old, true);
    const legacy = JSON.parse(storage.get(MAIN)); delete legacy.learnnovasTabs;
    legacy.words[0][1].german = "wrong historical translation";
    const raw = JSON.stringify(legacy), seed = new Map([[MAIN, raw]]), updated = createApp(changed, seed);
    assert.equal(updated.run("wordProgress.has(" + JSON.stringify(chosen[0].id) + ")"), false);
    assert.equal(seed.get(MAIN), raw);
  });
  console.log("Completed " + checks + " stable-ID and saved-data scenarios using simulated DOM/storage only.");
}

module.exports = { schoolData, compatibleData, assertCatalogPreserved };
if (require.main === module) run().catch(error => { console.error(error); process.exitCode = 1; });
