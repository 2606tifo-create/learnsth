"use strict";
const fs = require("node:fs"), assert = require("node:assert/strict");
const { createApp } = require("./dom-harness.cjs");
const Store = require("./progress-store.js");
const MAIN = "vokabelkarten-progress-v1", CUSTOM = "learnnovas-custom-vocabulary-v1";
const html = fs.readFileSync("outputs/index.html", "utf8");
const denied = () => Object.assign(new Error("Browser storage blocked"), { name: "SecurityError" });
const json = (app, expression) => JSON.parse(app.run("JSON.stringify(" + expression + ")"));
const chosen = app => json(app, "groups[0].entries.slice(0,3)");
function start(app, cards, mode = "cards") {
  app.run("chooseLearningMode(" + JSON.stringify(cards) + "); learningMode=" + JSON.stringify(mode)
    + "; startSession(availableCards,'all'); queue=studyCards.slice(); showCard(); saveProgress();");
}
function answer(app, correct) {
  if (app.run("learningMode") === "write") {
    app.get("typedAnswer").value = correct ? app.run("queue[queueIndex].english") : "definitely wrong";
    app.run("submitTypedAnswer({preventDefault(){}}); submitTypedAnswer({preventDefault(){}});");
  } else app.run("revealAnswer(); rateCard(" + correct + ");");
}
const blockedOptions = kind => ({ configureStorage(native, ctx) {
  if (kind === "getter") Object.defineProperty(ctx, "localStorage", { configurable: true, get() { throw denied(); } });
  if (kind === "read") native.getItem = () => { throw denied(); };
  if (kind === "length") Object.defineProperty(native, "length", { configurable: true, get() { throw denied(); } });
  if (kind === "key") native.key = () => { throw denied(); };
} });
function temporaryNotice(app) {
  assert.equal(app.run("browserStorage.isTemporary()"), true);
  const note = app.get("browserStorageNotice"); assert.equal(note.hidden, false); assert.equal(note.getAttribute("role"), "status");
  assert.match(note.textContent, /nur in diesem Tab/); assert.match(note.textContent, /geöffnet/);
}
async function makeList(app, name = "Temporäre Liste") {
  app.run("showScreen(customListsScreen); openCustomEditor();");
  app.get("customListName").value = name; await app.get("customListName").dispatch("input");
  const row = app.get("customWordRows").querySelectorAll(".custom-word-row")[0], inputs = row.querySelectorAll("input");
  inputs[0].value = "apple"; inputs[1].value = "Apfel";
  await inputs[0].dispatch("input"); await inputs[1].dispatch("input");
  return app.run("saveCustomEditor(false)");
}

(async () => {
  const JSZip = require("./build-dependencies.cjs").loadTool("jszip");
  const backup = await JSZip.loadAsync(fs.readFileSync("work/v30/fixtures/storage-compatibility.zip"), { checkCRC32: true });
  const before = await backup.file("outputs/index.html").async("string");
  const personal = { id: "custom-word-previous", english: "personal", german: "persönlich" };
  const own = JSON.stringify({ version: 1, lists: [{ id: "custom-list-previous", name: "Bisherige Liste", grade: null, entries: [personal] }],
    archive: [{ ...personal, group: "Bisherige Liste" }] });
  const seed = new Map([[CUSTOM, own], ["vokabelkarten-theme-v1", "dark"], ["vokabelkarten-accent", "blue"],
    ["vokabelkarten-daily-goal-v1", '{"version":1,"minutes":15}'], ["unrelated-app", "preserve this"]]);
  const initial = createApp(before, seed); start(initial, chosen(initial), "write"); answer(initial, true);
  initial.get("typedAnswer").value = "original saved draft"; initial.run("saveProgress()");
  let checks = 0;
  async function check(name, action) { await action(); checks++; console.log("PASS " + name); }

  await check("The checkpoint reproduces the startup failure when the browser's localStorage property throws", () => {
    // VM global-name resolution may surface a throwing property as ReferenceError.
    assert.throws(() => createApp(before, new Map(seed), "browser", blockedOptions("getter")), error =>
      /Browser storage blocked|localStorage is not defined/.test(error.message) && /create\(localStorage\)/.test(error.stack));
  });

  for (const kind of ["getter", "read", "length", "key"]) await check("Blocked " + kind + ": startup, navigation, rating and lifecycle work without changing stored data", async () => {
    const storage = new Map(seed), bytes = Array.from(storage), app = createApp(html, storage, "browser", blockedOptions(kind));
    temporaryNotice(app); assert.equal(app.run("progressReady"), true);
    for (const page of ["subjectScreen", "englishScreen", "vocabularyHubScreen", "selectionScreen", "settingsScreen", "dashboardScreen"]) {
      app.run("showScreen(" + page + ")"); assert.equal(app.run("currentScreen.id"), page);
    }
    start(app, chosen(app)); answer(app, false); app.run("undoLastRating()"); assert.equal(app.run("queueIndex"), 0);
    answer(app, true); assert.equal(app.run("queueIndex"), 1);
    app.tick(12000); app.run("flushUsage(); flushLearningTime(); renderDashboard();");
    await app.dispatchWindow("pagehide"); await app.dispatchWindow("focus");
    assert.deepEqual(Array.from(storage), bytes); temporaryNotice(app);
  });

  for (const mode of ["cards", "write"]) await check("Temporary " + mode + " learning preserves errors, Undo, resume and completion inside the open page", () => {
    const storage = new Map(seed), bytes = Array.from(storage), app = createApp(html, storage, "browser", blockedOptions("getter"));
    const cards = chosen(app); start(app, cards, mode); answer(app, false);
    if (mode === "write") { app.get("typedAnswer").value = "temporary draft"; app.run("saveProgress()"); }
    const event = app.run("ratingHistory[0].progressEventId"); assert.equal(typeof event, "string");
    app.run("showScreen(subjectScreen); resumeExercise()"); assert.equal(app.run("queueIndex"), 1);
    assert.equal(app.run("ratingHistory[0].progressEventId"), event);
    if (mode === "write") assert.equal(app.get("typedAnswer").value, "temporary draft");
    app.run("undoLastRating()"); assert.equal(app.run("queueIndex"), 0); assert.equal(app.run("wordProgress.size"), 0);
    let count = 0; while (app.run("currentScreen.id") === "quizScreen") { assert.ok(++count < 10); answer(app, true); }
    assert.equal(app.run("currentScreen.id"), "finishScreen"); assert.equal(app.run("wordProgress.size"), 3);
    assert.equal(app.get("resumeExerciseCard").hidden, false,"The completed result remains reachable even in temporary storage"); assert.deepEqual(Array.from(storage), bytes);
  });

  await check("Temporary own lists can be created, edited and learned, with explicit temporary-save wording", async () => {
    const storage = new Map(seed), bytes = Array.from(storage), app = createApp(html, storage, "browser", blockedOptions("read"));
    const saved = await makeList(app); assert.ok(saved); assert.match(app.get("customStorageNote").textContent, /nur in dieser geöffneten Seite/);
    const id = saved.id, cardId = saved.entries[0].id;
    app.run("openCustomEditor(" + JSON.stringify(id) + ")"); app.get("customListName").value = "Umbenannt";
    await app.get("customListName").dispatch("input"); assert.ok(app.run("saveCustomEditor(false)"));
    app.run("startCustomList(" + JSON.stringify(id) + "); startSession(availableCards,'all')"); answer(app, true);
    assert.equal(app.run("wordProgress.get(" + JSON.stringify(cardId) + ").correct"), 1);
    assert.equal(app.run("customStore.snapshot().lists[0].name"), "Umbenannt");
    assert.deepEqual(Array.from(storage), bytes); assert.equal(storage.get(CUSTOM), own);
  });

  await check("Accent, theme, daily goal and time counters remain usable without false permanent-save claims", () => {
    const storage = new Map(seed), bytes = Array.from(storage), app = createApp(html, storage, "browser", blockedOptions("getter"));
    app.run("applyAccent('green',true); setThemeMode('dark',true); applyDailyGoal(20)");
    assert.equal(app.run("selectedAccent"), "green"); assert.equal(app.run("themeMode"), "dark");
    assert.equal(app.run("dailyGoalMinutes"), 20); assert.equal(app.run("dailyGoalStorageAvailable"), false);
    assert.match(app.get("accentStatus").textContent, /geöffnete Seite/); assert.match(app.get("dailyGoalStatus").textContent, /geöffnete Seite/);
    start(app, chosen(app)); app.tick(6000); app.run("flushUsage(); flushLearningTime(); renderDashboard()");
    assert.ok(app.run("usageSummary().total") >= 6000); assert.ok(app.run("learningToday()") >= 6000);
    assert.match(app.get("dashboardStorageStatus").textContent, /nur in dieser geöffneten Seite/);
    assert.deepEqual(Array.from(storage), bytes);
  });

  await check("A write-only denial still loads prior progress and lists, keeps the lesson responsive and preserves an unsaved list draft", async () => {
    const storage = new Map(seed), app = createApp(html, storage, "browser", { configureStorage(native) {
      native.setItem = () => { throw denied(); }; native.removeItem = () => { throw denied(); };
    } });
    assert.equal(app.run("browserStorage.isTemporary()"), false); assert.equal(app.run("wordProgress.size"), 1);
    assert.equal(app.run("customStore.snapshot().lists[0].name"), "Bisherige Liste");
    const bytes = Array.from(storage); start(app, chosen(app)); answer(app, true); assert.equal(app.run("queueIndex"), 1);
    const saved = await makeList(app, "Not committed"); assert.equal(saved, null);
    assert.ok(app.run("customEditorDraft !== null")); assert.match(app.get("customEditorStatus").textContent, /nicht dauerhaft speichern/);
    assert.equal(app.get("browserStorageNotice").hidden, false); assert.deepEqual(Array.from(storage), bytes);
  });

  await check("A mid-session read denial retains loaded results/draft; restoring access cannot overwrite the old disk data", () => {
    const storage = new Map(seed), app = createApp(html, storage); const native = app.ctx.localStorage, read = native.getItem;
    const expected = app.run("wordProgress.get(groups[0].entries[0].id).correct"), bytes = Array.from(storage);
    native.getItem = () => { throw denied(); };
    app.get("typedAnswer").value = "new temporary draft"; app.run("saveProgress()"); temporaryNotice(app);
    app.run("showScreen(subjectScreen); resumeExercise()"); assert.equal(app.get("typedAnswer").value, "new temporary draft");
    assert.equal(app.run("wordProgress.get(groups[0].entries[0].id).correct"), expected);
    answer(app, true); native.getItem = read; app.run("saveProgress(); flushUsage(); flushLearningTime()");
    assert.deepEqual(Array.from(storage), bytes);
    const reopened = createApp(html, storage); assert.equal(reopened.run("browserStorage.isTemporary()"), false);
    reopened.run("resumeExercise()"); assert.equal(reopened.get("typedAnswer").value, "original saved draft");
    assert.equal(reopened.run("wordProgress.get(groups[0].entries[0].id).correct"), expected);
  });

  await check("Quota failures keep pending ratings and drafts; an explicit retry saves once and removes the resolved warning", async () => {
    const storage = new Map(seed), app = createApp(html, storage), native = app.ctx.localStorage, write = native.setItem;
    const bytes = Array.from(storage); native.setItem = () => { throw Object.assign(new Error("Quota"), { name: "QuotaExceededError" }); };
    start(app, chosen(app)); answer(app, true); assert.equal(app.run("queueIndex"), 1); assert.equal(app.run("progressStorageAvailable"), false);
    assert.equal(await makeList(app, "Retry list"), null); assert.ok(app.run("customEditorDraft !== null"));
    assert.deepEqual(Array.from(storage), bytes); native.setItem = write;
    assert.ok(app.run("saveCustomEditor(false)")); app.run("saveProgress()");
    assert.equal(app.run("browserStorage.hasWriteFailures()"), false); assert.equal(app.get("browserStorageNotice").hidden, true);
    assert.equal(createApp(html, storage).run("wordProgress.get(groups[0].entries[0].id).correct"), 2);
  });

  await check("A restored browser reads original stored data; temporary lists and results were never made permanent", async () => {
    const storage = new Map(seed), bytes = Array.from(storage), blocked = createApp(html, storage, "browser", blockedOptions("getter"));
    assert.ok(await makeList(blocked)); start(blocked, chosen(blocked)); answer(blocked, false);
    const reopened = createApp(html, storage); assert.equal(reopened.get("browserStorageNotice").hidden, true);
    assert.equal(reopened.run("customStore.snapshot().lists.length"), 1);
    assert.equal(reopened.run("customStore.snapshot().lists[0].name"), "Bisherige Liste");
    assert.equal(reopened.run("themeMode"), "dark"); assert.equal(reopened.run("selectedAccent"), "blue");
    assert.equal(reopened.run("dailyGoalMinutes"), 15);
    assert.equal(storage.get("learnnovas-cloud-v1:welcome-seen"), "1");
    assert.deepEqual(Array.from(storage).filter(([key]) => key !== "learnnovas-cloud-v1:welcome-seen"), bytes);
  });
  console.log("Completed " + checks + " application storage-failure scenarios using isolated DOM/storage; no real browser data accessed.");
})().catch(error => { console.error(error); process.exitCode = 1; });
