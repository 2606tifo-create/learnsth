"use strict";
const fs = require("node:fs"), assert = require("node:assert/strict");
const { createApp } = require("./dom-harness.cjs");
const html = fs.readFileSync("outputs/index.html", "utf8");
const value = (app, code) => JSON.parse(app.run("JSON.stringify(" + code + ")"));
const fresh = (storage = new Map(), options = {}) => createApp(html, storage, "browser", options);
let checks = 0;
async function check(name, action) { await action(); checks++; console.log("PASS " + name); }
function start(app, count = 30) {
  app.run("chooseLearningMode(groups[0].entries.slice(0," + count + "));startModeSession('paper');");
  if (app.run("paperState.stage") === "instructions") app.get("paperBeginButton").click();
}
function review(app, wrong = []) {
  app.run("paperState.stage='review'; paperState.answers=paperState.tasks.map(t=>({number:t.number,text:" + JSON.stringify(wrong) + ".includes(t.number)?'clearly wrong':t.english,confirmed:false,blank:false}));renderPaperTest();");
}
function assertPaperWritingLayout(app, locked) {
  for (const element of [app.document.documentElement, app.document.body]) {
    assert.equal(element.classList.contains("paper-writing-active"), locked, "Only the paper-writing step locks the viewport");
  }
}
function viewportApp(height = 700, offsetTop = 0, storage = new Map()) {
  const listeners = new Map();
  const viewport = { height, offsetTop,
    addEventListener(type, listener) {
      const current = listeners.get(type) || []; current.push(listener); listeners.set(type, current);
    },
    dispatch(type) { (listeners.get(type) || []).forEach(listener => listener()); }
  };
  const app = fresh(storage, { configureStorage(native, ctx, window) { window.visualViewport = viewport; } });
  return { app, viewport };
}
async function grade(app, wrong = []) {
  review(app, wrong); await app.get("paperConfirmAllButton").click(); await app.get("paperEvaluateButton").click();
}
(async () => {
  await check("All 30 numbered flashcards hide solutions until the whole written round is reviewed", async () => {
    const app = fresh(); start(app);
    assert.equal(app.run("paperState.tasks.length"), 30);
    assert.deepEqual(value(app, "paperState.tasks.map(t=>t.number)"), Array.from({ length: 30 }, (_, i) => i + 1));
    const tasks = value(app, "paperState.tasks");
    assert.equal(app.get("paperTasks").tagName, "ARTICLE");
    assert.equal(app.get("paperTasks").classList.contains("study-card"), true);
    assert.equal(app.get("paperTasks").querySelectorAll(".hard-translation").length, 0);
    assert.equal(app.get("paperPreviousTaskButton").disabled, true);
    assert.equal(app.get("paperPhotoPanel").hidden, true);
    await app.get("paperNextTaskButton").click();
    await app.get("paperPreviousTaskButton").click();
    assert.equal(app.run("paperState.taskIndex"), 0);
    assert.deepEqual(value(app, "paperState.tasks"), tasks, "Going back never renumbers or reshuffles the written test");
    for (let index = 0; index < tasks.length; index++) {
      assert.equal(app.run("paperState.taskIndex"), index);
      assert.equal(app.get("paperTaskNumber").textContent, "Nummer " + (index + 1));
      assert.equal(app.get("paperTaskPrompt").textContent, tasks[index].german);
      assert.equal(app.get("paperTaskCount").textContent, "Karte " + (index + 1) + " von 30");
      assert.equal(app.get("paperPhotoPanel").hidden, true);
      await app.get("paperNextTaskButton").click();
    }
    assert.equal(app.run("paperState.writingFinished"), true);
    assert.equal(app.run("paperState.taskIndex"), 29);
    assert.equal(app.get("paperTasksPanel").hidden, true);
    assert.equal(app.get("paperPhotoPanel").hidden, false);
    assert.equal(app.run("wordProgress.size"), 0, "Card navigation cannot grade answers or add learning results");
    assert.equal(value(app, "readModeErrors()").length, 0);
    assert.equal(app.run("queueIndex"), 0);
    await app.get("paperReturnToCardsButton").click();
    assert.equal(app.run("paperState.writingFinished"), false);
    assert.equal(app.run("paperState.taskIndex"), 29);
    assert.equal(app.get("paperTaskNumber").textContent, "Nummer 30");
    assert.equal(app.get("paperTasksPanel").hidden, false);
    await app.get("paperNextTaskButton").click();
    await app.get("paperManualReviewButton").click();
    await app.get("paperBackToTasksButton").click();
    assert.equal(app.run("paperState.writingFinished"), false);
    assert.equal(app.run("paperState.taskIndex"), 29);
    await grade(app, [4, 9, 13, 21, 27]);
    assert.deepEqual(value(app, "[paperState.result.total,paperState.result.correct,paperState.result.incorrect,paperState.result.percentage]"), [30, 25, 5, 83]);
    assert.deepEqual(value(app, "paperState.result.rows.filter(r=>!r.correct).map(r=>r.number)"), [4, 9, 13, 21, 27]);
    assert.equal(value(app, "readModeErrors().filter(e=>e.mode==='paper'&&e.open)").length, 5);
    assert.equal(app.get("paperResultRows").children.length, 30);
  });
  await check("The actual Unit selection retains all 44 or 51 words; the seven-word supplemental selection stays exact", async () => {
    for (const [ids, total] of [[['unit-3'], 44], [['unit-3', 'unit-3-pages'], 51], [['unit-3-pages'], 7]]) {
      const app = fresh();
      app.run("selectedGrades.add(4);" + ids.map(id => "selectedGroups.add(" + JSON.stringify(id) + ");").join("") + "startSelected();startModeSession('paper');");
      if (app.run("paperState.stage") === "instructions") await app.get("paperBeginButton").click();
      assert.equal(app.run("paperState.tasks.length"), total);
      assert.equal(app.run("availableCards.length"), total);
      assert.equal(app.get("paperTaskCount").textContent, "Karte 1 von " + total);
      const expectedIds = value(app, "groups.filter(g=>" + JSON.stringify(ids) + ".includes(g.id)).flatMap(g=>g.entries.map(c=>c.id)).sort()");
      assert.deepEqual(value(app, "paperState.tasks.map(t=>t.cardId).sort()"), expectedIds);
      assert.ok(app.get("paperSelectionLabel").textContent.includes("Unit 3"));
      if (ids.includes("unit-3-pages")) assert.ok(app.get("paperSelectionLabel").textContent.includes("Waste and action"));
    }
  });
  await check("An own list with 30 entries keeps its complete original order and numbered prompts", async () => {
    const app = fresh();
    app.run("var own=customStore.saveList({name:'Eigene lange Liste',grade:null,entries:Array.from({length:30},(_,i)=>({english:'Answer '+i,german:'Aufgabe '+i}))});loadCustomVocabulary();startCustomList(own.id);startModeSession('paper');");
    if (app.run("paperState.stage") === "instructions") await app.get("paperBeginButton").click();
    assert.equal(app.run("paperState.tasks.length"), 30);
    assert.deepEqual(value(app, "paperState.tasks.map(t=>t.cardId)"), value(app, "own.entries.map(c=>c.id)"));
    assert.ok(app.get("paperSelectionLabel").textContent.includes("Eigene lange Liste"));
    for (let index = 0; index < 30; index++) {
      assert.equal(app.get("paperTaskPrompt").textContent, "Aufgabe " + index);
      assert.equal(app.get("paperTaskNumber").textContent, "Nummer " + (index + 1));
      await app.get("paperNextTaskButton").click();
    }
    assert.equal(app.get("paperPhotoPanel").hidden, false);
  });
  await check("Existing card and typing modes animate their own quiz card, never the hidden paper card", async () => {
    for (const mode of ["cards", "write"]) {
      const app = fresh();
      app.run("var motionTargets=[];playMotion=function(element){motionTargets.push(element)};chooseLearningMode(groups[0].entries.slice(0,2));startModeSession(" + JSON.stringify(mode) + ");");
      assert.equal(app.run("motionTargets.includes(document.querySelector('#quizScreen .study-card'))"), true);
      app.run("motionTargets=[];animateRating(true)");
      assert.equal(app.run("motionTargets.length"), 1);
      assert.equal(app.run("motionTargets[0]===document.querySelector('#quizScreen .study-card')"), true);
      assert.equal(app.run("motionTargets.includes(document.getElementById('paperTasks'))"), false);
    }
  });
  await check("Only writing paper cards locks scrolling; instructions, help, photos, review and results remain unrestricted", async () => {
    const app = fresh();
    assertPaperWritingLayout(app, false);
    app.run("chooseLearningMode(groups[0].entries.slice(0,3));startModeSession('paper');");
    assert.equal(app.run("paperState.stage"), "instructions");
    assertPaperWritingLayout(app, false);
    await app.get("paperBeginButton").click(); assertPaperWritingLayout(app, true);
    await app.get("paperHelpButton").click(); assertPaperWritingLayout(app, false);
    assert.equal(app.get("paperInstructions").hidden, false);
    await app.get("paperHelpCloseButton").click(); assertPaperWritingLayout(app, true);
    for (let index = 0; index < 3; index++) await app.get("paperNextTaskButton").click();
    assert.equal(app.get("paperPhotoPanel").hidden, false); assertPaperWritingLayout(app, false);
    await app.get("paperReturnToCardsButton").click(); assertPaperWritingLayout(app, true);
    await app.get("paperNextTaskButton").click();
    await app.get("paperManualReviewButton").click(); assertPaperWritingLayout(app, false);
    await app.get("paperBackToTasksButton").click(); assertPaperWritingLayout(app, true);
    app.run("openLearningScreen(modeScreen)"); assertPaperWritingLayout(app, false);
    app.run("showScreen(paperScreen);renderPaperTest()"); assertPaperWritingLayout(app, true);
    await grade(app, [2]); assert.equal(app.run("currentScreen.id"), "paperResultScreen"); assertPaperWritingLayout(app, false);
    await app.get("paperRepeatWrongButton").click(); assertPaperWritingLayout(app, true);
    assert.equal(app.run("paperState.tasks.length"), 1);
    assert.equal(app.run("queueIndex"), 0, "A layout transition does not submit an answer");
  });
  await check("Paper layout follows viewport resize and scroll without leaking dimensions into help or other screens", async () => {
    const { app, viewport } = viewportApp(740, 0); start(app, 2);
    const root = app.document.documentElement;
    assertPaperWritingLayout(app, true);
    assert.equal(root.style["--paper-viewport-height"], "740px");
    assert.equal(root.style["--paper-viewport-top"], "0px");
    assert.equal(app.document.body.classList.contains("compact-paper"), false);
    viewport.height = 430; viewport.offsetTop = 18; viewport.dispatch("resize");
    assert.equal(root.style["--paper-viewport-height"], "430px");
    assert.equal(root.style["--paper-viewport-top"], "18px");
    assert.equal(app.document.body.classList.contains("compact-paper"), true);
    viewport.offsetTop = 7; viewport.dispatch("scroll");
    assert.equal(root.style["--paper-viewport-top"], "7px");
    await app.get("paperHelpButton").click();
    assertPaperWritingLayout(app, false);
    assert.equal(root.style["--paper-viewport-height"], undefined);
    assert.equal(root.style["--paper-viewport-top"], undefined);
    assert.equal(app.document.body.classList.contains("compact-paper"), false);
    viewport.height = 810; viewport.dispatch("resize");
    assert.equal(root.style["--paper-viewport-height"], undefined);
    await app.get("paperHelpCloseButton").click();
    assert.equal(root.style["--paper-viewport-height"], "810px");
    app.run("openLearningScreen(modeScreen)");
    assertPaperWritingLayout(app, false);
    assert.equal(root.style["--paper-viewport-height"], undefined);
    assert.equal(root.style["--paper-viewport-top"], undefined);
    viewport.height = 390; viewport.dispatch("resize");
    assert.equal(app.document.body.classList.contains("compact-paper"), false);
  });
  await check("Window-height fallback handles rotation and preserves the existing cards and typing viewport contracts", async () => {
    const app = fresh(); start(app, 2);
    app.window.innerHeight = 440; await app.dispatchWindow("resize");
    assertPaperWritingLayout(app, true);
    assert.equal(app.document.body.classList.contains("compact-paper"), true);
    app.window.innerHeight = 800; await app.dispatchWindow("resize");
    assert.equal(app.document.body.classList.contains("compact-paper"), false);
    for (const mode of ["cards", "write"]) {
      const { app: quiz, viewport } = viewportApp(480, 12);
      quiz.run("chooseLearningMode(groups[0].entries.slice(0,2));startModeSession(" + JSON.stringify(mode) + ");");
      assertPaperWritingLayout(quiz, false);
      assert.equal(quiz.document.body.classList.contains("quiz-active"), true);
      assert.equal(quiz.document.body.classList.contains("writing-active"), mode === "write");
      assert.equal(quiz.document.body.classList.contains("compact-quiz"), true);
      assert.equal(quiz.document.body.classList.contains("compact-paper"), false);
      assert.equal(quiz.document.documentElement.style["--writing-viewport-height"], "480px");
      assert.equal(quiz.document.documentElement.style["--writing-viewport-top"], "12px");
      assert.equal(quiz.document.documentElement.style["--paper-viewport-height"], undefined);
      viewport.height = 730; viewport.offsetTop = 0; viewport.dispatch("resize");
      assert.equal(quiz.document.body.classList.contains("compact-quiz"), false);
      assert.equal(quiz.document.documentElement.style["--writing-viewport-height"], "730px");
      quiz.run("openLearningScreen(modeScreen)");
      assert.equal(quiz.document.body.classList.contains("quiz-active"), false);
      assert.equal(quiz.document.body.classList.contains("compact-quiz"), false);
      assert.equal(quiz.document.documentElement.style["--writing-viewport-height"], undefined);
      assert.equal(quiz.document.documentElement.style["--writing-viewport-top"], undefined);
    }
  });
  await check("Long paper prompts fit within a readable font floor and offer a reversible full-text escape without saving layout state", async () => {
    const app = fresh();
    const longGerman = "Ausführliche Übersetzung mit mehreren Bedeutungen. ".repeat(5).trim();
    app.run("var fitList=customStore.saveList({name:'Lange Kartentexte',grade:null,entries:[{english:'answer',german:" + JSON.stringify(longGerman) + "},{english:'short',german:'Kurz'}]});loadCustomVocabulary();startCustomList(fitList.id);startModeSession('paper');");
    if (app.run("paperState.stage") === "instructions") await app.get("paperBeginButton").click();
    const card = app.get("paperTasks"), prompt = app.get("paperTaskPrompt"), expand = app.get("paperTaskExpandButton");
    let cardHeight = 200, lines = 8;
    app.window.getComputedStyle = () => ({ fontSize: "32px" });
    Object.defineProperty(card, "clientHeight", { get: () => cardHeight });
    Object.defineProperty(card, "scrollHeight", { get: () => (parseFloat(prompt.style.fontSize) || 32) * (prompt.textContent === longGerman ? lines : 2) });
    assert.equal(prompt.textContent, longGerman);
    app.run("paperView.fitTask()");
    assert.ok(parseFloat(prompt.style.fontSize) >= 16, "Fitting never shrinks text below the readability floor");
    assert.ok(parseFloat(prompt.style.fontSize) < 32, "A measured overflowing card receives a bounded size adjustment");
    assert.ok(card.scrollHeight <= card.clientHeight + 1);
    assert.equal(expand.hidden, true);
    assertPaperWritingLayout(app, true);
    cardHeight = 90; lines = 20; app.run("paperView.fitTask()");
    assert.equal(parseFloat(prompt.style.fontSize), 16);
    assert.equal(expand.hidden, false, "Unfittable text is accessible rather than silently clipped");
    assert.equal(prompt.textContent, longGerman);
    const before = value(app, "paperCodec.snapshot(paperState)");
    await expand.click();
    assertPaperWritingLayout(app, false);
    for (const element of [app.document.documentElement, app.document.body]) assert.equal(element.classList.contains("paper-text-expanded"), true);
    assert.equal(expand.textContent, "Zur kompakten Karte");
    assert.equal(expand.hidden, false, "The route back to the compact card remains available");
    assert.equal(prompt.textContent, longGerman);
    app.run("saveProgress()");
    assert.deepEqual(value(app, "paperCodec.snapshot(paperState)"), before, "Font fitting and expansion never alter stored paper tasks or answers");
    assert.equal(app.run("JSON.stringify(progressSnapshot()).includes('paperTaskExpanded')"), false);
    assert.equal(app.run("JSON.stringify(progressSnapshot()).includes('fontSize')"), false);
    await expand.click(); assertPaperWritingLayout(app, true);
    assert.equal(app.document.body.classList.contains("paper-text-expanded"), false);
    await expand.click(); assertPaperWritingLayout(app, false);
    cardHeight = 200; await app.get("paperNextTaskButton").click();
    assert.equal(app.run("paperTaskExpanded"), false);
    assertPaperWritingLayout(app, true);
    assert.equal(app.document.body.classList.contains("paper-text-expanded"), false);
    assert.equal(prompt.textContent, "Kurz");
    assert.equal(expand.hidden, true);
    assert.equal(app.run("queueIndex"), 0);
    assert.equal(app.run("wordProgress.size"), 0);
    cardHeight = 0; prompt.style.fontSize = "";
    app.run("paperView.fitTask()");
    assert.equal(prompt.style.fontSize, "", "An unmeasured or hidden card is not treated as overflowing");
    const panel = app.get("paperTasksPanel");
    Object.defineProperty(panel, "clientHeight", { get: () => 70 });
    Object.defineProperty(panel, "scrollHeight", { get: () => 140 });
    app.run("paperView.fitTask()");
    assert.equal(expand.hidden, false, "A measured visible panel with no remaining card space still offers the reading escape");
    await expand.click(); assertPaperWritingLayout(app, false);
  });
  await check("Resume preserves the numbered card cursor and completed-writing state; old drafts start safely at card one", async () => {
    const storage = new Map(), a = fresh(storage); start(a, 12);
    for (let index = 0; index < 6; index++) await a.get("paperNextTaskButton").click();
    const tasks = value(a, "paperState.tasks");
    const b = fresh(storage); b.run("resumeExercise()");
    assert.equal(b.run("paperState.taskIndex"), 6);
    assert.equal(b.run("paperState.writingFinished"), false);
    assertPaperWritingLayout(b, true);
    assert.equal(b.get("paperTaskNumber").textContent, "Nummer 7");
    assert.equal(b.get("paperTaskPrompt").textContent, tasks[6].german);
    assert.deepEqual(value(b, "paperState.tasks"), tasks);
    for (let index = 6; index < 12; index++) await b.get("paperNextTaskButton").click();
    const c = fresh(storage); c.run("resumeExercise()");
    assert.equal(c.run("paperState.taskIndex"), 11);
    assert.equal(c.run("paperState.writingFinished"), true);
    assert.equal(c.get("paperPhotoPanel").hidden, false);
    assert.equal(c.get("paperTasksPanel").hidden, true);
    assertPaperWritingLayout(c, false);
    c.run("var oldPaperDraft=JSON.parse(JSON.stringify(paperCodec.snapshot(paperState)));delete oldPaperDraft.taskIndex;delete oldPaperDraft.writingFinished;restorePaperTest(oldPaperDraft);");
    assert.equal(c.run("paperState.taskIndex"), 0);
    assert.equal(c.run("paperState.writingFinished"), false);
    assertPaperWritingLayout(c, true);
    assert.deepEqual(value(c, "paperState.tasks"), tasks);
    assert.equal(c.get("paperTaskNumber").textContent, "Nummer 1");
    assert.equal(c.run("wordProgress.size"), 0);
    c.run("oldPaperDraft.hadPhotos=true;restorePaperTest(oldPaperDraft);");
    assert.equal(c.get("paperPhotoPanel").hidden, false, "Older drafts with photos retain the photo-processing step");
    assertPaperWritingLayout(c, false);
    assert.equal(c.get("paperRestoredPhotosNote").hidden, false);
    assert.deepEqual(value(c, "paperState.answers"), value(c, "oldPaperDraft.answers"));
  });
  await check("Corrupt saved card positions and non-boolean completion markers are rejected without changing the live round", async () => {
    const app = fresh(); start(app, 3);
    const before = value(app, "paperCodec.snapshot(paperState)");
    for (const index of [-1, 3, 1.5, "1", null]) {
      assert.throws(() => app.run("paperCodec.read(Object.assign({},paperCodec.snapshot(paperState),{taskIndex:" + JSON.stringify(index) + "}))"), /Invalid paper/);
    }
    for (const flag of ["true", 1, null]) {
      assert.throws(() => app.run("paperCodec.read(Object.assign({},paperCodec.snapshot(paperState),{writingFinished:" + JSON.stringify(flag) + "}))"), /Invalid paper/);
    }
    assert.deepEqual(value(app, "paperCodec.snapshot(paperState)"), before);
  });
  await check("Immediate retry includes all eight errors, then only the last round's one error", async () => {
    const app = fresh(); start(app, 12); await grade(app, [1, 2, 3, 4, 5, 6, 7, 8]);
    const original = value(app, "studyCards.map(c=>c.id)");
    await app.get("paperRepeatWrongButton").click(); assert.equal(app.run("paperState.tasks.length"), 8);
    await grade(app, [3]); const id = app.run("paperState.result.wrongCards[0].id");
    await app.get("paperRepeatWrongButton").click(); assert.deepEqual(value(app, "queue.map(c=>c.id)"), [id]);
    await grade(app); assert.equal(app.run("paperState.result.incorrect"), 0);
    assert.equal(value(app, "readModeErrors().filter(e=>e.mode==='paper'&&e.open)").length, 8, "Older open targets stay saved until enough correct repeats");
    await app.get("paperRepeatSelectionButton").click(); assert.deepEqual(value(app, "studyCards.map(c=>c.id)"), original);
  });
  await check("Unconfirmed and missing OCR never create ratings; explicit blank confirmation is required", async () => {
    const app = fresh(); start(app, 3); review(app, [2]);
    app.run("evaluatePaperTest()"); assert.equal(app.run("wordProgress.size"), 0);
    app.run("paperState.answers[1].text='';paperState.answers.forEach(a=>a.confirmed=true);renderPaperTest();evaluatePaperTest();");
    assert.equal(app.run("wordProgress.size"), 0); assert.equal(app.get("paperEvaluateButton").disabled, true);
    await app.get("paperConfirmAllButton").click(); await app.get("paperEvaluateButton").click();
    assert.equal(app.run("paperState.result.incorrect"), 1);
  });
  await check("First-use instructions, persistent acknowledgment and reusable help", async () => {
    const storage = new Map(), a = fresh(storage); a.run("chooseLearningMode(groups[0].entries.slice(0,2));startModeSession('paper');");
    assert.equal(a.run("paperState.stage"), "instructions"); await a.get("paperBeginButton").click();
    const b = fresh(storage); start(b, 2); assert.equal(b.run("paperState.stage"), "test");
    await b.get("paperHelpButton").click(); assert.equal(b.get("paperInstructions").hidden, false);
    await b.get("paperHelpCloseButton").click(); assert.equal(b.get("paperInstructions").hidden, true);
  });
  await check("Draft resume preserves answers and captured targets; grading twice adds no duplicates", async () => {
    const storage = new Map(), a = fresh(storage); start(a, 3); review(a); a.run("changePaperAnswer(1,'my draft');saveProgress()");
    const targets = value(a, "snapshotErrorContext()"); const b = fresh(storage); b.run("resumeExercise()");
    assert.equal(b.run("paperState.stage"), "review"); assert.equal(b.run("paperState.answers[0].text"), "my draft");
    assert.deepEqual(value(b, "snapshotErrorContext()"), targets);
    await grade(b, [1]); const before = value(b, "Array.from(wordProgress)"); b.run("evaluatePaperTest()");
    assert.deepEqual(value(b, "Array.from(wordProgress)"), before);
    const c = fresh(storage); assert.equal(c.run("resumableExercise"), null);
    assert.equal(value(c, "readModeErrors().filter(e=>e.open)").length, 1);
  });
  await check("Paper, typed and cards errors stay separate; common repeat clears only captured episodes", async () => {
    const app = fresh(); start(app, 1); await grade(app, [1]);
    for (const mode of ["cards", "write"]) {
      app.run("chooseLearningMode(groups[0].entries.slice(0,1)); startModeSession('" + mode + "');");
      if (mode === "cards") app.run("revealAnswer();rateCard(false)");
      else app.run("typedAnswer.value='wrong';submitTypedAnswer({preventDefault(){}});submitTypedAnswer({preventDefault(){}});");
    }
    assert.deepEqual(value(app, "readModeErrors().filter(e=>e.open).map(e=>e.mode).sort()"), ["cards", "paper", "write"]);
    app.run("chooseLearningMode(groups[0].entries.slice(0,1));newErrorSuccessTarget=1;startModeSession('cards');rateCard(true)");
    assert.equal(value(app, "readModeErrors().find(e=>e.mode==='paper')").remaining, 2);
    for (let i = 0; i < 2; i++) app.run("chooseLearningMode(groups[0].entries.slice(0,1));practiceScope='mistakes-all';startModeSession('cards');rateCard(true)");
    assert.equal(value(app, "readModeErrors().filter(e=>e.open)").length, 0);
  });
  await check("Own vocabulary lists use all three modes and retain exact source identity", async () => {
    const app = fresh(); app.run("customStore.saveList({name:'Same words',grade:null,entries:[{english:'apple',german:'Apfel'}]});loadCustomVocabulary();chooseLearningMode(customStore.snapshot({includeArchive:false}).lists[0].entries);startModeSession('paper');");
    await app.get("paperBeginButton").click(); await grade(app, [1]);
    const error = value(app, "readModeErrors().find(e=>e.open)"); assert.ok(error.sourceId.startsWith("custom:")); assert.equal(error.sourceName, "Same words");
    app.run("chooseLearningMode(customStore.snapshot({includeArchive:false}).lists[0].entries);practiceScope='mistakes';renderModeChoices()");
    for (const mode of ["paper", "write", "cards"]) assert.equal(app.get(mode + "ModeButton").disabled, false, "Modes are selected before the error scope");
    await app.get("paperModeButton").click(); assert.equal(app.get("mistakesFilter").disabled, false);
    assert.equal(app.get("mistakesCount").textContent, "1 Fehlerwort");
    await app.get("backButton").click(); await app.get("writeModeButton").click();
    assert.equal(app.get("mistakesFilter").disabled, true); assert.equal(app.get("allWordsFilter").checked, true);
  });
  await check("Review text is escaped, edits retain input identity, corrupt frozen tasks are rejected", async () => {
    const app = fresh(); start(app, 2); review(app); const input = app.get("paperAnswerRows").querySelector("input"); input.focus();
    app.run("changePaperAnswer(1,'<img src=x onerror=evil()>')");
    assert.equal(app.get("paperAnswerRows").querySelector("input"), input); assert.equal(app.document.activeElement, input);
    assert.equal(app.get("paperAnswerRows").querySelectorAll("img").length, 0);
    assert.throws(() => app.run("let broken=JSON.parse(JSON.stringify(paperCodec.snapshot(paperState)));broken.tasks[0].english='wrong';paperCodec.read(broken)"), /Invalid paper/);
  });
  await check("New target setting changes only future failures; archived custom cards retain known list origin", async () => {
    const app = fresh();
    app.run("var own=customStore.saveList({name:'Archive',grade:null,entries:[{english:'apple',german:'Apfel'}]});loadCustomVocabulary();chooseLearningMode(own.entries);startModeSession('paper');");
    await app.get("paperBeginButton").click(); await grade(app, [1]);
    const source = app.run("readModeErrors().find(e=>e.open).sourceId");
    app.get("errorTargetInput").value = "4"; await app.get("errorTargetForm").dispatch("submit");
    assert.equal(app.run("readModeErrors().find(e=>e.open).target"), 2);
    app.run("customStore.deleteList(own.id);registerCustomVocabulary();");
    await app.get("paperRepeatSelectionButton").click(); await grade(app, [1]);
    assert.equal(app.run("readModeErrors().find(e=>e.open).sourceId"), source);
    assert.equal(app.run("readModeErrors().find(e=>e.open).target"), 4);
  });
  await check("Late OCR after cancellation cannot change another lesson, no photos enter the saved draft", async () => {
    const app = fresh(); start(app, 2);
    let release;
    app.ctx.window.LearnnovasOCR = { recognize: () => new Promise(resolve => { release = resolve; }) };
    app.run("paperPhotos=[{file:new Blob(['test'],{type:'image/jpeg'}),name:'test.jpg',url:URL.createObjectURL(new Blob(['test']))}];paperState.hadPhotos=true;");
    const pending = app.run("recognizePaperPhotos()");
    assert.equal(app.run("paperOCRBusy"), true);
    app.run("chooseLearningMode(groups[0].entries.slice(0,1));startModeSession('cards')");
    release({ rawText: "1. should never arrive" }); await pending;
    assert.equal(app.run("paperState"), null); assert.equal(app.run("currentScreen.id"), "quizScreen");
    assert.ok(!app.run("JSON.stringify(progressSnapshot())").includes("blob:"));
  });
  await check("Blocked storage supports paper mode and reports temporary persistence", async () => {
    const app = fresh(new Map(), { configureStorage(native, ctx, window) { Object.defineProperty(window, "localStorage", { get() { throw Error("Blocked"); } }); } });
    start(app, 2); await grade(app, [1]); assert.equal(app.run("paperState.result.incorrect"), 1);
    assert.equal(app.run("browserStorage.isTemporary()"), true); assert.equal(app.get("browserStorageNotice").hidden, false);
  });
  await check("Strict numbering across multiple local OCR pages never shifts missing or duplicate answers", async () => {
    const app = fresh(); start(app, 3);
    app.ctx.window.LearnnovasOCR = { recognize: async file => ({ rawText: file.name === "a.jpg" ? "1. alpha\n3. gamma" : "3. repeated" }) };
    app.run("paperPhotos=[{file:{name:'a.jpg'},name:'a.jpg',url:'blob:a'},{file:{name:'b.jpg'},name:'b.jpg',url:'blob:b'}]");
    await app.run("recognizePaperPhotos()");
    assert.deepEqual(value(app, "paperState.answers.map(a=>[a.number,a.text,a.confirmed])"), [[1, "alpha", false], [2, "", false], [3, "", false]]);
    assert.equal(app.run("wordProgress.size"), 0); assert.equal(app.run("paperState.stage"), "review");
  });
  console.log("Completed " + checks + " actual-controller paper integration checks. DOM/OCR fixture responses simulated; no claim of handwriting accuracy.");
})().catch(error => { console.error(error); process.exitCode = 1; });
