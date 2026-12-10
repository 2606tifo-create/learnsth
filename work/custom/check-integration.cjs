"use strict";
// Full controller checks with isolated DOM/storage. No user's browser or real progress is touched.
const fs = require("node:fs");
const assert = require("node:assert/strict");
const { createApp } = require("../v30/dom-harness.cjs");
const html = fs.readFileSync("outputs/index.html", "utf8");
const CUSTOM_KEY = "learnnovas-custom-vocabulary-v1";
assert.ok(html.includes('id="customEditorScreen"'), "Build the own-vocabulary feature before running these checks.");
const snapshot = (app, expression) => JSON.parse(app.run("JSON.stringify(" + expression + ")"));
const current = app => app.run("currentScreen.id");
const storedLists = app => snapshot(app, "customStore.snapshot().lists");
const ids = (app, expression = "studyCards") => snapshot(app, expression + ".map(card => card.id)");
let passes = 0;
async function check(name, action) {
  await action(); passes += 1; console.log("PASS " + name);
}
function fresh(storage = new Map()) {
  const app = createApp(html, storage);
  app.ctx.window.confirm = () => true;
  return app;
}
async function press(app, id) {
  // Home now requires the user's independent Hauptfächer disclosure first.
  if (id === "englishSubjectButton" && app.get("majorSubjectsList").hidden) {
    await press(app, "majorSubjectsToggle");
    assert.equal(app.get("majorSubjectsToggle").getAttribute("aria-expanded"), "true");
  }
  const element = app.get(id);
  await pressElement(element,id);
}
async function pressElement(element,id) {
  assert.ok(element, "Button exists: " + id);
  for (let parent = element; parent; parent = parent.parentElement) assert.equal(parent.hidden, false, "Visible control: " + id);
  assert.equal(element.disabled, false, "Enabled control: " + id);
  await element.click();
}
async function openVocabulary(app) {
  assert.equal(current(app),"englishScreen");
  const entry = app.get("englishScreen").querySelector('[data-hub-topic="english-tasks-vocabulary"]');
  assert.equal(entry?.closest("details"), null, "Vocabulary is a standalone choice on the English tasks tab");
  await pressElement(entry, "visible vocabulary entry");
  assert.equal(current(app),"selectionScreen");
}
async function input(app, id, value) {
  const element = app.get(id); assert.ok(element, "Input exists: " + id);
  element.value = value; await element.dispatch("input"); await element.dispatch("change");
}
function rows(app) { return app.get("customWordRows").querySelectorAll(".custom-word-row"); }
async function fillWords(app, pairs) {
  while (rows(app).length < pairs.length) await press(app, "addCustomWordButton");
  assert.equal(rows(app).length, pairs.length, "Exactly the intended number of draft rows");
  for (let index = 0; index < pairs.length; index += 1) {
    const fields = rows(app)[index].querySelectorAll("input");
    assert.equal(fields.length, 2, "English/German inputs in row " + index);
    fields[0].value = pairs[index][0]; await fields[0].dispatch("input");
    fields[1].value = pairs[index][1]; await fields[1].dispatch("input");
  }
}
async function openOwnFromSchool(app) {
  const own = app.get("selectionScreen").querySelectorAll(".subject-page-tabs button")[1];
  await pressElement(own, "own vocabulary tab");
}
async function openOwn(app) {
  if (current(app) === "subjectScreen") await press(app, "englishSubjectButton");
  if (current(app) === "englishScreen") await openVocabulary(app);
  if (current(app) === "selectionScreen") await openOwnFromSchool(app);
  assert.equal(current(app), "customListsScreen");
}
async function createList(app, name = "Meine Unit", pairs = [["apple", "Apfel"], ["pear", "Birne"], ["plant", "Pflanze"]], grade = "") {
  await openOwn(app); await press(app, "newCustomListButton");
  assert.equal(current(app), "customEditorScreen");
  await input(app, "customListName", name); await input(app, "customListGrade", grade);
  await fillWords(app, pairs); await press(app, "customSaveButton");
  assert.equal(current(app), "customListsScreen");
  const lists = storedLists(app); assert.ok(lists.length);
  return lists.at(-1);
}
async function openMode(app, list, order = "original", mode = "cards") {
  const card = app.get("customListsGrid").querySelectorAll(".custom-list-card").find(element => element.querySelector("h2")?.textContent === list.name);
  assert.ok(card, "Saved list is displayed as a usable card");
  const learn = card.querySelector(".primary-button"); assert.ok(learn, "Saved list has a Learn button"); await learn.click();
  assert.equal(current(app), "modeScreen");
  await press(app, mode === "cards" ? "cardsModeButton" : "writeModeButton");
  const radio = app.get(order === "original" ? "customOriginalOrder" : "customRandomOrder");
  assert.ok(radio, "Existing learning modes offer custom word order");
  app.get(order === "original" ? "customRandomOrder" : "customOriginalOrder").checked = false;
  radio.checked = true;
  await radio.dispatch("change");
  await press(app, "startModeButton");
  assert.equal(current(app), "quizScreen");
}
async function rateCurrent(app, correct = true) {
  if (app.run("learningMode") === "write") {
    app.get("typedAnswer").value = correct ? app.run("queue[queueIndex].english") : "a clearly incorrect answer";
    await press(app, "checkAnswerButton");
    assert.equal(app.run("typedEvaluation"), correct);
    await press(app, "checkAnswerButton");
  } else if (correct) await press(app, "rightButton");
  else { await press(app, "revealButton"); await press(app, "wrongButton"); }
}
async function finishCorrect(app) {
  let count = 0;
  while (current(app) === "quizScreen") {
    assert.ok(count++ < 5000, "Practice finishes without looping indefinitely");
    await rateCurrent(app, true);
  }
  assert.equal(current(app), "finishScreen");
}
function gradeRecords(app, selectedIds, streak = 0) {
  // Seed through the production answer journal, rather than bypassing persistence.
  app.run("for (const id of " + JSON.stringify(selectedIds) + ") { const card=cardCatalog.get(id); progressStore.rate(card,false,true,false,1); for(let attempt=0;attempt<" + streak + ";attempt++) progressStore.rate(card,true,true,false,2+attempt); } progressStore.save(progressSnapshot()); adoptSharedWordProgress(progressStore.words()); renderModeChoices();");
}

(async () => {
  await check("direct school vocabulary, school/own tabs and one-level Back", async () => {
    const app = fresh();
    await press(app, "englishSubjectButton"); await openVocabulary(app);
    assert.equal(app.get("homeButton").hidden, false);
    assert.equal(current(app), "selectionScreen");
    const school = snapshot(app, "groups.map(group=>({id:group.id,grade:group.grade,entries:group.entries}))");
    await app.get("gradeGrid").children[0].click();
    const unit = app.get("setGrid").querySelector("input");
    unit.checked = true; await unit.dispatch("change");
    const groupSelection = snapshot(app, "Array.from(selectedGroups)");
    await press(app, "startButton"); await press(app, "backButton");
    assert.equal(current(app), "selectionScreen");
    assert.deepEqual(snapshot(app, "Array.from(selectedGroups)"), groupSelection);
    await openOwnFromSchool(app); assert.equal(current(app), "customListsScreen");
    await press(app, "newCustomListButton"); assert.equal(current(app), "customEditorScreen");
    await press(app, "backButton"); assert.equal(current(app), "customListsScreen");
    await press(app, "backButton"); assert.equal(current(app), "englishScreen");
    assert.deepEqual(snapshot(app, "groups.map(group=>({id:group.id,grade:group.grade,entries:group.entries}))"), school);
  });

  await check("manual creation, optional grade, metadata, rename, addition/removal and persistent reload", async () => {
    const app = fresh();
    const list = await createList(app, "Meine Unit", [["apple", "Apfel"], ["pear", "Birne"]]);
    assert.equal(list.grade, null); assert.equal(list.name, "Meine Unit");
    assert.deepEqual(list.entries.map(entry => entry.english), ["apple", "pear"]);
    assert.match(app.get("customListsGrid").textContent, /Meine Unit/);
    assert.equal(app.get("customListsGrid").querySelector(".custom-list-meta"), null, "No count or unassigned-class label");
    app.run("openCustomEditor(" + JSON.stringify(list.id) + ")");
    await input(app, "customListName", "Umbenannt"); await input(app, "customListGrade", "3");
    await press(app, "customSaveButton");
    let changed = storedLists(app)[0];
    assert.equal(changed.id, list.id); assert.equal(changed.grade, 3);
    assert.deepEqual(changed.entries.map(entry => entry.id), list.entries.map(entry => entry.id));
    app.run("openCustomEditor(" + JSON.stringify(list.id) + ")");
    await fillWords(app, [["apple", "Apfel"], ["pear", "Birne"], ["plant", "Pflanze"]]);
    const remove = rows(app)[1].querySelector(".custom-word-remove"); assert.ok(remove); await remove.click();
    await press(app, "customSaveButton"); changed = storedLists(app)[0];
    assert.deepEqual(changed.entries.map(entry => entry.english), ["apple", "plant"]);
    assert.equal(changed.entries[0].id, list.entries[0].id);
    const reopened = fresh(app.stored); await openOwn(reopened);
    assert.deepEqual(storedLists(reopened), [changed]);
    assert.equal(reopened.get("customListsEmpty").hidden, true);
    assert.equal(reopened.run("customStore.catalog().some(card=>card.id===" + JSON.stringify(list.entries[1].id) + ")"), true, "Removed word remains available for old saved progress");
    reopened.ctx.window.confirm = () => false;
    reopened.run("deleteCustomList(" + JSON.stringify(list.id) + ")");
    assert.deepEqual(storedLists(reopened), [changed], "Cancelling deletion keeps the whole saved list");
  });

  await check("list names/word text are displayed safely rather than parsed as HTML", async () => {
    const app = fresh(); const dangerous = '<img src=x onerror="alert(1)">';
    const list = await createList(app, dangerous, [["<script>alert(1)</script>", "<b>Wort</b>"]]);
    assert.equal(list.name, dangerous);
    assert.ok(app.get("customListsGrid").textContent.includes(dangerous));
    assert.equal(app.get("customListsGrid").querySelectorAll("img,script").length, 0);
    app.run("openCustomEditor(" + JSON.stringify(list.id) + ")");
    assert.equal(rows(app)[0].querySelectorAll("input")[0].value, "<script>alert(1)</script>");
    assert.equal(rows(app)[0].querySelectorAll("input")[1].value, "<b>Wort</b>");
  });

  await check("Unreliable own-list photo UI is inactive and its complete implementation is restorable", async () => {
    const app=fresh();await openOwn(app);await press(app,"newCustomListButton");
    assert.equal(Boolean(app.document.querySelector('#customUploadButton')),false);
    assert.equal(Boolean(app.document.querySelector('#customCameraInput')),false);
    for(const name of ['custom-controller.js','check-integration.cjs','baseline.html','README.md'])assert.ok(fs.readFileSync('work/archives/20261030-custom-photo/'+name).length>100);
    assert.match(fs.readFileSync('work/archives/20261030-custom-photo/custom-controller.js','utf8'),/async function recognizeCustomPhoto/);
  });

  await check("failed local saving preserves draft and the previously saved list", async () => {
    const app = fresh(); const list = await createList(app, "Vorher", [["before", "vorher"]]);
    const before = app.stored.get(CUSTOM_KEY);
    app.run("openCustomEditor(" + JSON.stringify(list.id) + ")"); await input(app, "customListName", "Nachher");
    const write = app.ctx.localStorage.setItem;
    app.ctx.localStorage.setItem = (key, value) => { if (key === CUSTOM_KEY) throw new Error("QuotaExceededError"); return write(key, value); };
    assert.equal(app.run("saveCustomEditor(false)"), null);
    assert.equal(current(app), "customEditorScreen");
    assert.equal(app.get("customListName").value, "Nachher");
    assert.equal(app.stored.get(CUSTOM_KEY), before); assert.equal(storedLists(app)[0].name, "Vorher");
    assert.match(app.get("customEditorStatus").textContent, /speichern|Speicher|Entwurf/);
    app.ctx.localStorage.setItem = write;
    await press(app, "customSaveButton"); assert.equal(storedLists(app)[0].name, "Nachher");
  });

  await check("cancelling unsaved Back/Settings navigation keeps the entire draft; confirmed discard never saves", async () => {
    const app = fresh(); await openOwn(app); await press(app, "newCustomListButton");
    await input(app, "customListName", "Nicht gespeichert"); await fillWords(app, [["draft", "Entwurf"]]);
    const before = snapshot(app, "customDraftValue()");
    app.ctx.window.confirm = () => false;
    await press(app, "backButton"); assert.equal(current(app), "customEditorScreen");
    assert.deepEqual(snapshot(app, "customDraftValue()"), before);
    await press(app, "settingsButton"); assert.equal(current(app), "customEditorScreen");
    assert.deepEqual(snapshot(app, "customDraftValue()"), before);
    assert.equal(app.stored.has(CUSTOM_KEY), false);
    app.ctx.window.confirm = () => true; await press(app, "backButton");
    assert.equal(current(app), "customListsScreen"); assert.equal(storedLists(app).length, 0);
    assert.equal(app.stored.has(CUSTOM_KEY), false);
    await press(app, "newCustomListButton");
    assert.equal(app.get("customListName").value, "");
    assert.deepEqual(snapshot(app, "customEditorDraft.entries").map(entry => [entry.english, entry.german]), [["", ""]]);
  });

  await check("empty lists remain editable but cannot learn; partial/manual rows require both languages", async () => {
    const app = fresh(); await openOwn(app); await press(app, "newCustomListButton");
    await press(app, "customSaveAndLearnButton");
    assert.equal(current(app), "customEditorScreen"); assert.equal(storedLists(app).length, 0);
    await input(app, "customListName", "Leere Liste"); await press(app, "customSaveAndLearnButton");
    assert.equal(current(app), "customListsScreen");
    const list = storedLists(app)[0]; assert.equal(list.entries.length, 0);
    assert.equal(app.get("customListsGrid").querySelector(".primary-button").disabled, true);
    app.run("openCustomEditor(" + JSON.stringify(list.id) + ")");
    await press(app, "addCustomWordButton"); await fillWords(app, [["word", ""]]);
    const before = app.stored.get(CUSTOM_KEY);
    assert.equal(app.run("saveCustomEditor(false)"), null);
    assert.equal(app.stored.get(CUSTOM_KEY), before);
    assert.equal(rows(app)[0].querySelectorAll("input")[1].getAttribute("aria-invalid"), "true");
    await fillWords(app, [["word", "Wort"]]); await press(app, "customSaveAndLearnButton");
    assert.equal(current(app), "modeScreen"); assert.equal(storedLists(app)[0].id, list.id);
    assert.equal(storedLists(app)[0].entries.length, 1);
  });

  await check("cross-tab conflicts protect the newest list and keep a stale draft; discard refreshes the list view", async () => {
    const first = fresh(); const list = await createList(first, "Gemeinsam", [["safe", "sicher"]]);
    const second = fresh(first.stored); await openOwn(second);
    first.run("openCustomEditor(" + JSON.stringify(list.id) + ")"); await input(first, "customListName", "Mein Entwurf");
    second.run("openCustomEditor(" + JSON.stringify(list.id) + ")"); await input(second, "customListName", "Im anderen Tab");
    await press(second, "customSaveButton");
    if (first.dispatchWindow) await first.dispatchWindow("storage", { key: CUSTOM_KEY });
    const newest = first.stored.get(CUSTOM_KEY);
    assert.equal(first.run("saveCustomEditor(false)"), null);
    assert.equal(first.stored.get(CUSTOM_KEY), newest);
    assert.equal(first.get("customListName").value, "Mein Entwurf");
    assert.equal(current(first), "customEditorScreen");
    assert.match(first.get("customEditorStatus").textContent, /anderen|geändert/);
    await press(first, "backButton"); assert.equal(current(first), "customListsScreen");
    assert.equal(storedLists(first)[0].name, "Im anderen Tab");
    assert.ok(first.get("customListsGrid").textContent.includes("Im anderen Tab"));
  });

  await check("both existing learning modes accept exact custom cards in original/random order", async () => {
    for (const mode of ["cards", "write"]) for (const order of ["original", "random"]) {
      const app = fresh(); const list = await createList(app);
      app.run("Math.random = function () { return 0; };");
      await openMode(app, list, order, mode);
      const expected = list.entries.map(entry => entry.id), actual = ids(app, "queue");
      assert.deepEqual(ids(app), expected);
      if (order === "original") assert.deepEqual(actual, expected);
      else { assert.deepEqual(actual.slice().sort(), expected.slice().sort()); assert.notDeepEqual(actual, expected); }
      assert.equal(app.run("learningMode"), mode);
      await finishCorrect(app);
      for (const entry of list.entries) assert.equal(app.run("wordProgress.get(" + JSON.stringify(entry.id) + ").correct"), 1);
      await press(app, "repeatAgainButton");
      assert.deepEqual(ids(app), expected); assert.equal(app.run("learningMode"), mode);
      await finishCorrect(app);
    }
  });

  await check("Save and learn opens the existing mode selector, and New selection returns to own lists", async () => {
    const app = fresh(); await openOwn(app); await press(app, "newCustomListButton");
    await input(app, "customListName", "Direkt lernen"); await fillWords(app, [["learn", "lernen"]]);
    await press(app, "customSaveAndLearnButton");
    assert.equal(current(app), "modeScreen"); assert.equal(storedLists(app).length, 1);
    await press(app, "cardsModeButton"); await press(app, "startModeButton"); await finishCorrect(app);
    const select = app.get("finishActions").querySelector("button"); assert.ok(select); await select.click();
    assert.equal(current(app), "customListsScreen");
    assert.equal(app.get("homeButton").hidden, false);
  });

  await check("existing Undo restores the same custom word, evaluation and statistics", async () => {
    for (const mode of ["cards", "write"]) {
      const app = fresh(); const list = await createList(app); await openMode(app, list, "original", mode);
      const first = app.run("queue[queueIndex].id");
      await rateCurrent(app, false);
      assert.equal(app.run("wordProgress.get(" + JSON.stringify(first) + ").incorrect"), 1);
      await press(app, "undoButton");
      assert.equal(app.run("queue[queueIndex].id"), first); assert.equal(app.run("queueIndex"), 0);
      assert.equal(app.run("wordProgress.has(" + JSON.stringify(first) + ")"), false);
      if (mode === "write") {
        assert.equal(app.get("typedAnswer").value, "a clearly incorrect answer");
        assert.equal(app.run("typedEvaluation"), false);
      } else assert.equal(app.run("revealed"), true);
    }
  });

  await check("legacy errors retain unknown origin, explicit filtering works in both modes and repeat keeps exact selection", async () => {
    for (const mode of ["cards", "write"]) {
      const app = fresh(); const list = await createList(app);
      app.run("startCustomList(" + JSON.stringify(list.id) + ")");
      const failed = list.entries.slice(0, 2).map(entry => entry.id); gradeRecords(app, failed, 1);
      assert.equal(app.run("cardsForPractice('cards','mistakes').length"), 0);
      assert.equal(app.run("cardsForPractice('write','mistakes').length"), 0);
      assert.equal(app.run("readModeErrors().filter(error=>error.open&&error.mode==='legacy').length"), 2);
      await press(app, mode === "cards" ? "cardsModeButton" : "writeModeButton");
      const filter = app.get("legacyMistakesFilter"); filter.checked = true; await filter.dispatch("change");
      const original = app.get("customOriginalOrder"); app.get("customRandomOrder").checked = false; original.checked = true; await original.dispatch("change");
      await press(app, "startModeButton");
      assert.deepEqual(ids(app), failed); assert.equal(app.run("availableCards.length"), 3);
      await finishCorrect(app);
      assert.equal(app.run("studyCards.some(needsErrorPractice)"), false);
      await press(app, "repeatAgainButton");
      assert.deepEqual(ids(app), failed); assert.equal(app.run("availableCards.length"), 3);
      assert.equal(app.run("learningMode"), mode);
      await finishCorrect(app);
    }
  });

  await check("hard-word focus practice reuses existing mode and repeats only its selection", async () => {
    const app = fresh(); const list = await createList(app); await openMode(app, list);
    const difficult = app.run("queue[queueIndex].id");
    await rateCurrent(app, false); await finishCorrect(app);
    const focus = app.get("hardPracticeActions").querySelector("button"); assert.ok(focus); await focus.click();
    assert.equal(app.run("sessionMode"), "focus"); assert.deepEqual(ids(app), [difficult]);
    await finishCorrect(app); await press(app, "repeatAgainButton");
    assert.equal(app.run("sessionMode"), "focus"); assert.deepEqual(ids(app), [difficult]);
    await finishCorrect(app);
  });

  await check("custom mistakes appear in the existing Dashboard and use its existing practice flow", async () => {
    const app = fresh(); const list = await createList(app); await openMode(app, list);
    const difficult = app.run("queue[queueIndex].id");
    const german = app.run("queue[queueIndex].german");
    await rateCurrent(app, false); await finishCorrect(app);
    await press(app, "settingsButton"); await press(app, "settingsLearningGroup");
    app.get("dashboardSettings").open = true;
    await press(app, "dashboardButton"); await press(app, "dashboardMistakesToggle");
    assert.ok(app.get("dashboardMistakes").textContent.includes(german));
    await input(app, "dashboardPracticeCount", "1");
    await press(app, "dashboardPracticeButton");
    assert.equal(current(app), "modeScreen"); assert.deepEqual(ids(app, "availableCards"), [difficult]);
    await press(app, "writeModeButton"); await press(app, "startModeButton"); assert.deepEqual(ids(app), [difficult]);
    await finishCorrect(app);
  });

  await check("editing/deleting a list retains an unfinished writing session, old card text and draft on reload", async () => {
    const app = fresh(); const list = await createList(app); await openMode(app, list, "original", "write");
    await rateCurrent(app, true);
    const activeId = app.run("queue[queueIndex].id");
    const studyIds = ids(app), oldEnglish = app.run("queue[queueIndex].english");
    app.get("typedAnswer").value = "unfinished typed answer"; await app.get("typedAnswer").dispatch("input"); app.run("saveProgress()");
    await press(app, "backButton"); await press(app, "backButton");
    assert.equal(current(app), "customListsScreen");
    app.run("openCustomEditor(" + JSON.stringify(list.id) + ")");
    await input(app, "customListName", "Edited list");
    const field = rows(app)[1].querySelectorAll("input")[0]; field.value = "edited pear"; await field.dispatch("input");
    await press(app, "customSaveButton");
    const changed = storedLists(app)[0];
    assert.equal(changed.id, list.id);
    assert.equal(changed.entries[0].id, list.entries[0].id);
    assert.notEqual(changed.entries[1].id, activeId);
    assert.equal(app.run("cardCatalog.get(" + JSON.stringify(activeId) + ").english"), oldEnglish);
    let reopened = fresh(app.stored);
    assert.equal(current(reopened), "subjectScreen", "Opening keeps the archived lesson available from Subjects");
    assert.equal(reopened.get("homeResumeCard").hidden, false); await press(reopened, "homeResumeButton");
    assert.equal(reopened.run("queue[queueIndex].id"), activeId); assert.deepEqual(ids(reopened), studyIds);
    assert.equal(reopened.get("typedAnswer").value, "unfinished typed answer");
    assert.equal(reopened.run("queue[queueIndex].english"), oldEnglish);
    await press(reopened, "backButton"); await press(reopened, "backButton");
    assert.equal(current(reopened), "customListsScreen");
    reopened.run("deleteCustomList(" + JSON.stringify(list.id) + ")");
    assert.equal(storedLists(reopened).length, 0);
    reopened = fresh(reopened.stored); assert.equal(current(reopened), "subjectScreen");
    await press(reopened,"homeResumeButton"); assert.equal(current(reopened),"quizScreen");
    assert.equal(reopened.run("queue[queueIndex].id"), activeId);
    assert.equal(reopened.get("typedAnswer").value, "unfinished typed answer");
    assert.deepEqual(ids(reopened), studyIds);
    await finishCorrect(reopened);
  });

  await check("previous school vocabulary save upgrades without losing selection, mode, draft or word progress", async () => {
    const beforePath = "work/v30/fixtures/pre-custom.html";
    assert.ok(fs.existsSync(beforePath), "Previous website snapshot available for upgrade check");
    const old = createApp(fs.readFileSync(beforePath, "utf8"));
    old.run('selectedGrades.add(1); selectedGroups.add(groups.find(group=>group.grade===1).id); updateGradeView(); startSelected(); startModeSession("write");');
    await rateCurrent(old, true);
    const activeId = old.run("queue[queueIndex].id"), oldCards = ids(old), oldWords = snapshot(old, "Array.from(wordProgress)");
    old.get("typedAnswer").value = "before custom feature"; await old.get("typedAnswer").dispatch("input"); old.run("saveProgress()");
    const upgraded = fresh(old.stored); assert.equal(current(upgraded), "subjectScreen", "Upgrade opens Subjects with the legacy draft preserved");
    await press(upgraded,"homeResumeButton"); assert.equal(current(upgraded),"quizScreen");
    assert.equal(upgraded.run("learningMode"), "write");
    assert.equal(upgraded.run("queue[queueIndex].id"), activeId); assert.deepEqual(ids(upgraded), oldCards);
    assert.equal(upgraded.get("typedAnswer").value, "before custom feature");
    assert.deepEqual(snapshot(upgraded, "Array.from(wordProgress)"), oldWords);
    assert.deepEqual(snapshot(upgraded, "Array.from(selectedGrades)"), [1]);
    assert.equal(storedLists(upgraded).length, 0);
    assert.equal(upgraded.stored.has(CUSTOM_KEY), false, "Upgrade alone does not create or replace custom storage");
    await finishCorrect(upgraded);
  });

  console.log(passes + " meaningful own-vocabulary integration scenarios passed with isolated DOM/storage. Real OCR assets/geometry are checked separately.");
})().catch(error => { console.error(error); process.exitCode = 1; });
