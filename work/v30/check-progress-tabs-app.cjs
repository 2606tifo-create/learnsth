"use strict";
const fs = require("node:fs"), assert = require("node:assert/strict");
const { createApp } = require("./dom-harness.cjs");
const html = fs.readFileSync("outputs/index.html", "utf8");
const Store = require("./progress-store.js");
const MAIN = "vokabelkarten-progress-v1";
const fresh = storage => createApp(html, storage);
const cards = app => JSON.parse(app.run("JSON.stringify(groups[0].entries.slice(0, 3))"));
const record = (app, id) => JSON.parse(app.run("JSON.stringify(wordProgress.get(" + JSON.stringify(id) + ") || null)"));
let checks = 0;
async function check(name, action) { await action(); checks += 1; console.log("PASS " + name); }
function start(app, chosen, mode = "cards") {
  app.run("chooseLearningMode(" + JSON.stringify(chosen) + "); learningMode=" + JSON.stringify(mode)
    + "; startSession(availableCards,'all'); queue=studyCards.slice(); showCard(); saveProgress();");
}
function answer(app, correct) {
  if (app.run("learningMode") === "write") {
    app.get("typedAnswer").value = correct ? app.run("queue[queueIndex].english") : "clearly incorrect";
    app.run("submitTypedAnswer({preventDefault(){}}); submitTypedAnswer({preventDefault(){}});");
  } else app.run("revealAnswer(); rateCard(" + correct + ");");
}

(async () => {
  await check("Real controllers: two open tabs preserve different words and their own current cards", () => {
    const storage = new Map(), a = fresh(storage), b = fresh(storage), chosen = cards(a);
    start(a, chosen.slice(0, 2)); start(b, chosen.slice(1));
    answer(a, true); answer(b, false);
    const reopened = fresh(storage);
    assert.equal(record(reopened, chosen[0].id).correct, 1);
    assert.equal(record(reopened, chosen[1].id).incorrect, 1);
    assert.equal(a.run("queue[queueIndex].id"), chosen[1].id);
    assert.equal(b.run("queue[queueIndex].id"), chosen[2].id);
  });

  await check("Both learning modes add same-word results, including error statistics", () => {
    for (const mode of ["cards", "write"]) {
      const storage = new Map(), a = fresh(storage), b = fresh(storage), chosen = cards(a);
      start(a, chosen, mode); start(b, chosen, mode); answer(a, true); answer(b, false);
      const result = record(fresh(storage), chosen[0].id);
      assert.equal(result.correct, 1); assert.equal(result.incorrect, 1); assert.equal(result.lastCorrect, false);
    }
  });

  await check("A passive tab receives totals, and pagehide cannot replace the latest exercise", async () => {
    const storage = new Map(), a = fresh(storage), b = fresh(storage), chosen = cards(a);
    start(a, chosen); start(b, chosen); answer(a, true);
    await b.dispatchWindow("storage", { key: MAIN });
    assert.equal(record(b, chosen[0].id).correct, 1);
    const before = JSON.stringify(Array.from(storage));
    await b.dispatchWindow("pagehide");
    assert.equal(JSON.stringify(Array.from(storage)), before);
    const reopened = fresh(storage); reopened.run("resumeExercise()");
    assert.equal(reopened.run("queueIndex"), 1);
  });

  await check("Undo after receiving another tab's answer removes only the local answer", async () => {
    for (const mode of ["cards", "write"]) {
      const storage = new Map(), a = fresh(storage), b = fresh(storage), chosen = cards(a);
      start(a, chosen, mode); start(b, chosen, mode); answer(a, false); answer(b, true);
      await a.dispatchWindow("storage", { key: MAIN }); a.run("undoLastRating()");
      const result = record(fresh(storage), chosen[0].id);
      assert.equal(result.correct, 1); assert.equal(result.incorrect, 0); assert.equal(result.lastCorrect, true);
      assert.equal(a.run("queueIndex"), 0);
      if (mode === "write") { assert.equal(a.get("typedAnswer").value, "clearly incorrect"); assert.equal(a.run("typedEvaluation"), false); }
    }
  });

  await check("Resume and Undo after reopening keep rating identifiers and other-tab totals", () => {
    const storage = new Map(), a = fresh(storage), b = fresh(storage), chosen = cards(a);
    start(a, chosen); start(b, chosen); answer(a, true); answer(b, true);
    const id = b.run("ratingHistory[0].progressEventId"); assert.equal(typeof id, "string");
    const reopened = fresh(storage); reopened.run("resumeExercise()");
    assert.equal(reopened.run("ratingHistory[0].progressEventId"), id);
    reopened.run("undoLastRating()");
    assert.equal(record(fresh(storage), chosen[0].id).correct, 1);
  });

  await check("Navigating from an older open tab cannot rewind another tab's current lesson", () => {
    for (const mode of ["cards", "write"]) {
      const storage = new Map(), a = fresh(storage), chosen = cards(a); start(a, chosen, mode);
      const b = fresh(storage); answer(a, true);
      if (mode === "write") { a.get("typedAnswer").value = "newest draft"; a.run("saveProgress()"); }
      b.run("selectedGrades.add(2); updateGradeView();");
      const reopened = fresh(storage); reopened.run("resumeExercise()");
      assert.equal(reopened.run("queueIndex"), 1);
      if (mode === "write") assert.equal(reopened.get("typedAnswer").value, "newest draft");
    }
  });

  await check("An existing v1 exercise upgrades with draft, history, settings and safe legacy Undo", () => {
    const storage = new Map(), old = createApp(fs.readFileSync("work/v30/fixtures/pre-custom.html", "utf8"), storage);
    const chosen = cards(old); start(old, chosen, "write"); answer(old, true);
    old.get("typedAnswer").value = "existing draft"; old.run("saveProgress()");
    const original = storage.get(MAIN);
    storage.set("vokabelkarten-theme-v1", "dark"); storage.set("vokabelkarten-accent", "blue");
    storage.set("learnnovas-custom-vocabulary-v1", '{"version":1,"lists":[],"archive":[]}');
    const ownLists = storage.get("learnnovas-custom-vocabulary-v1");
    const upgraded = fresh(storage);
    assert.equal(storage.get(MAIN), original, "Opening alone must not migrate or replace the old main save");
    upgraded.run("resumeExercise()"); assert.equal(upgraded.get("typedAnswer").value, "existing draft");
    assert.equal(upgraded.run("ratingHistory.length"), 1); assert.equal(record(upgraded, chosen[0].id).correct, 1);
    const second = fresh(storage); start(second, chosen); answer(second, true);
    upgraded.run("undoLastRating()"); assert.equal(record(fresh(storage), chosen[0].id).correct, 1);
    assert.equal(storage.get("learnnovas-custom-vocabulary-v1"), ownLists);
    assert.equal(storage.get("vokabelkarten-theme-v1"), "dark"); assert.equal(storage.get("vokabelkarten-accent"), "blue");
  });

  await check("A durable journal recovers controller results after the compatibility write fails", () => {
    const storage = new Map(), app = fresh(storage), chosen = cards(app); start(app, chosen);
    const original = app.ctx.localStorage.setItem;
    app.ctx.localStorage.setItem = (key, value) => { if (key === MAIN) throw Error("Quota"); original(key, value); };
    answer(app, true); assert.equal(app.run("progressStorageAvailable"), false);
    assert.equal(record(fresh(storage), chosen[0].id).correct, 1);
  });

  await check("A failed journal write leaves prior results intact and reports the existing storage warning", () => {
    const storage = new Map(), app = fresh(storage), chosen = cards(app); start(app, chosen);
    const original = app.ctx.localStorage.setItem;
    app.ctx.localStorage.setItem = (key, value) => { if (key.startsWith(Store.journalPrefix)) throw Error("Quota"); original(key, value); };
    answer(app, true); assert.equal(app.run("progressStorageAvailable"), false);
    assert.equal(record(fresh(storage), chosen[0].id), null);
    app.ctx.localStorage.setItem = original; app.run("saveProgress()");
    assert.equal(record(fresh(storage), chosen[0].id).correct, 1);
  });

  console.log("Completed " + checks + " real-controller scenarios with simulated DOM/storage; no user browser data accessed.");
})().catch(error => { console.error(error); process.exitCode = 1; });
