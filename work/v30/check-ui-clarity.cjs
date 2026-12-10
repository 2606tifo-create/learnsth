"use strict";
const fs = require("node:fs"), assert = require("node:assert/strict");
const { createApp } = require("./dom-harness.cjs");
const html = fs.readFileSync("outputs/index.html", "utf8");
const plain = (app, expression) => JSON.parse(app.run("JSON.stringify(" + expression + ")"));
const current = app => app.run("currentScreen.id");
function fresh(storage = new Map(), display = "browser") {
  const app = createApp(html, storage, display);
  if (app.run("cloudWelcomeOpen")) app.run("cloudWelcomeClose()");
  return app;
}
async function dashboard(app) {
  await app.get("settingsButton").click();
  await app.get("settingsLearningGroup").click();
  app.get("dashboardSettings").open = true;
  await app.get("dashboardButton").click();
  assert.equal(current(app), "dashboardScreen");
}
async function run() {
  let checks = 0;
  async function check(name, action) { await action(); checks++; console.log("PASS " + name); }
  await check("Mode-first selection shows exact per-mode word counts and starts only the explicitly chosen errors", async () => {
    const app = fresh();
    app.run(`{
      const cards = groups[0].entries.slice(0,5), sourceId = 'school:' + groups[0].id;
      const fail = (index,mode,source=sourceId) => progressStore.rate(cards[index],false,true,false,Date.now(),{
        mode,sourceId:source,sourceName:'Test unit',scope:'mode',target:2,targets:[],sessionId:'ui-test'
      });
      fail(0,'cards'); fail(1,'cards'); fail(1,'cards'); fail(2,'write');
      fail(3,'cards','school:another-list');
      progressStore.rate(cards[4],false,true,false,Date.now());
      progressStore.save(progressSnapshot());
      chooseLearningMode(cards);
    }`);
    const errors = plain(app, "readModeErrors()");
    assert.equal(app.get("learningModeChoices").hidden, false);
    assert.equal(app.get("learningPracticeChoices").hidden, true);
    assert.equal(app.get("cardsModeErrors").textContent, "2 Fehlerwörter", "Counts words, excludes other lists and legacy errors");
    assert.equal(app.get("writeModeErrors").textContent, "1 Fehlerwort");
    assert.equal(app.get("paperModeErrors").textContent, "Keine Fehler");
    const before = plain(app, "progressSnapshot()");
    await app.get("writeModeButton").click();
    assert.equal(current(app), "modeScreen");
    assert.equal(app.get("learningModeChoices").hidden, false);
    assert.equal(app.get("learningPracticeChoices").hidden, false);
    assert.equal(app.get("modeTitle").textContent, "Lernmodus");
    assert.equal(app.get("writeModeButton").getAttribute("aria-pressed"), "true");
    assert.equal(app.get("cardsModeButton").getAttribute("aria-pressed"), "false");
    assert.equal(app.get("mistakesCount").textContent, "1 Fehlerwort", "Uses the selected mode, not the maximum across modes");
    assert.equal(app.get("additionalErrorChoices").open, false);
    assert.deepEqual(plain(app, "progressSnapshot()"), before, "Pending mode selection does not change stored learning/session data");
    await app.get("settingsButton").click(); await app.get("backButton").click();
    assert.equal(app.get("writeModeButton").getAttribute("aria-pressed"), "true", "Settings return retains the highlighted mode");
    assert.equal(app.get("backButton").getAttribute("aria-label"), "Zurück zur Lernmodus-Auswahl");
    await app.get("backButton").click();
    assert.equal(current(app), "modeScreen"); assert.equal(app.get("learningModeChoices").hidden, false);
    await app.get("writeModeButton").click();
    app.get("mistakesFilter").checked = true; await app.get("mistakesFilter").dispatch("change");
    assert.equal(app.get("allWordsFilter").checked, false);
    await app.get("startModeButton").click();
    assert.equal(current(app), "quizScreen"); assert.equal(app.run("learningMode"), "write");
    assert.deepEqual(plain(app, "studyCards.map(c=>c.id)"), plain(app, "[groups[0].entries[2].id]"));
    assert.deepEqual(plain(app, "Array.from(currentErrorTargets.values()).flat()"), errors.filter(e=>e.mode==='write').map(e=>e.id));
    app.get("typedAnswer").value = app.run("queue[queueIndex].english");
    await app.get("writingForm").dispatch("submit"); await app.get("writingForm").dispatch("submit");
    assert.equal(current(app), "finishScreen");
    const remaining = plain(app, "readModeErrors()");
    for (const error of errors.filter(e=>e.mode!=='write')) assert.deepEqual(remaining.find(e=>e.id===error.id), error);
    assert.equal(remaining.find(e=>e.mode==='write').remaining, 1);
    await app.get("finishUndoActions").querySelector("button").click();
    assert.deepEqual(plain(app, "readModeErrors()"), errors);
    await app.get("backButton").click(); assert.equal(app.get("learningModeChoices").hidden, false);
    await app.get("backButton").click(); assert.equal(current(app), "selectionScreen");
  });
  await check("A mode without errors stays usable; reload remembers its choice without changing the learning format", async () => {
    const app = fresh(); app.run("chooseLearningMode(groups[0].entries.slice(0,3))");
    await app.get("paperModeButton").click();
    assert.equal(app.get("mistakesFilter").disabled, true);
    assert.equal(app.get("allWordsFilter").checked, true);
    assert.equal(app.get("additionalErrorChoices").hidden, true);
    assert.equal(app.get("startModeButton").disabled, false);
    assert.equal(app.run("paperState"), null, "No test starts on selecting its mode");
    const saved = plain(app, "progressSnapshot()");
    assert.equal(Object.hasOwn(saved, "modeChoiceMode"), false);
    app.run("saveProgress()"); const reloaded = fresh(app.stored);
    reloaded.run("showScreen(modeScreen);renderModeChoices()");
    assert.equal(reloaded.get("learningModeChoices").hidden, false);
    assert.equal(reloaded.run("modeChoiceMode"), "paper", "The last deliberate mode is preselected after reload");
    assert.equal(reloaded.run("paperState"), null, "Remembering a mode does not start a test");
    assert.deepEqual(plain(reloaded, "availableCards.map(card=>card.id)"), plain(app, "availableCards.map(card=>card.id)"));
    await app.get("startModeButton").click(); assert.equal(current(app), "paperScreen");
    assert.equal(app.run("paperState.tasks.length"), 3);

    const empty = fresh();
    empty.run(`{
      const card = groups[0].entries[0];
      progressStore.rate(card,false,true,false,Date.now(),{mode:'cards',sourceId:'school:'+groups[0].id,
        sourceName:'Test',scope:'mode',target:2,targets:[],sessionId:'empty-test'});
      progressStore.save(progressSnapshot());chooseLearningMode([card]);
    }`);
    await empty.get("cardsModeButton").click();
    empty.get("mistakesFilter").checked = true; await empty.get("mistakesFilter").dispatch("change");
    empty.run("availableCards=[];renderModeChoices()");
    assert.equal(empty.get("startModeButton").disabled, true);
    await empty.get("startModeButton").click(); assert.equal(current(empty), "modeScreen");
  });
  await check("Subject/module choices show names and icons; only unavailable areas add the concise Bald label", () => {
    const app = fresh();
    assert.equal(app.get("subjectsTitle").textContent, "Fächer");
    assert.equal(app.get("subjectScreen").querySelector(".portal-intro p"), null);
    for (const [id, name] of [["englishSubjectButton", "Englisch"], ["germanSubjectButton", "Deutsch"], ["mathSubjectButton", "Mathematik"]]) {
      const card = app.get(id);
      assert.equal(card.querySelector("strong").textContent, name);
      assert.equal(card.querySelector(".card-arrow"), null);
      assert.equal(card.querySelector(".availability-tag"), null);
      assert.equal(card.querySelector(".subject-copy").children.filter(item => !item.classList.contains("visually-hidden")).length,1);
    }
    assert.equal(app.get("mathSubjectButton").querySelector("svg").getAttribute("data-symbol"), "calculate");
    for (const id of ["vocabularyButton", "grammarButton", "schoolVocabularyButton", "customVocabularyButton", "mentalArithmeticButton"]) {
      const card = app.get(id);
      assert.equal(card.children.filter(item => !item.classList.contains("visually-hidden")).length, 2, id);
      assert.ok(card.querySelector(".module-icon")); assert.ok(card.querySelector("strong"));
    }
    for (const id of ["mathModeChoices", "mathDifficultyChoices"]) for (const card of app.get(id).children) {
      assert.equal(card.children.length, 2); assert.ok(card.querySelector(".module-icon")); assert.ok(card.querySelector("strong"));
    }
    assert.equal(app.get("germanAvailability").textContent,"Verfügbar");
    assert.equal(app.get("grammarAvailability"),null);assert.ok(app.get("grammarButton").classList.contains("available"));
    assert.equal(app.get("settingsScreen").querySelector(".intro p"), null);
  });
  await check("Compact header keeps Back, Home and Settings together with an accessible icon-only Back action", async () => {
    const app = fresh(), header = app.document.querySelector(".topbar");
    assert.deepEqual(header.querySelectorAll("button").map(button => button.id), ["backButton", "homeButton", "practiceExplanationButton", "settingsButton"]);
    assert.equal(app.get("backButton").querySelector("span"), null);
    assert.equal(app.get("backButton").textContent.trim(), "");
    assert.equal(app.get("backButton").getAttribute("type"), "button");
    assert.equal(app.get("backButton").querySelector("svg").getAttribute("aria-hidden"), "true");
    assert.equal(app.get("homeButton").textContent.trim(), "");
    assert.equal(app.get("homeButton").querySelector("span"), null);
    assert.equal(app.get("homeButton").querySelector("svg").getAttribute("aria-hidden"), "true");
    assert.equal(app.get("homeButton").getAttribute("aria-label"), "Zur Startseite");
    assert.equal(app.get("backButton").hidden, true);
    await app.get("englishSubjectButton").click();
    assert.equal(app.get("backButton").hidden, false);
    assert.equal(app.get("backButton").getAttribute("aria-label"), "Zur Fächerauswahl");
    assert.equal(app.get("backButton").getAttribute("aria-controls"), "subjectScreen");
    await app.get("backButton").click(); assert.equal(current(app), "subjectScreen");
    await app.get("settingsButton").click(); await app.get("backButton").click();
    assert.equal(current(app), "subjectScreen");
  });
  await check("Home adapts to viewport changes and preserves exact resume through resizing, zoom and Settings", async () => {
    const listeners = {};
    const viewport = { width: 390, height: 650, scale: 1, offsetTop: 0,
      addEventListener(type, callback) { (listeners[type] ||= []).push(callback); } };
    const app = createApp(html, new Map(), "browser", { configureStorage(storage, ctx, window) { window.visualViewport = viewport; } });
    if (app.run("cloudWelcomeOpen")) app.run("cloudWelcomeClose()");
    const body = app.document.body, root = app.document.documentElement;
    assert.equal(body.classList.contains("home-compact"), true);
    assert.equal(root.style["--home-viewport-height"], "650px");
    assert.equal(app.get("homeResumeCard").hidden, true);
    app.run('chooseLearningMode(groups[0].entries.slice(0,3));startModeSession("write");typedAnswer.value="unfinished answer";saveProgress();openLearningScreen(subjectScreen)');
    assert.equal(app.get("homeResumeCard").hidden, false);
    const resume = app.stored.get("vokabelkarten-resumable-exercise-v1");
    const original = plain(app, "({ids:studyCards.map(c=>c.id),index:queueIndex,draft:typedAnswer.value})");
    for (const [width,height] of [[320,400],[390,650],[768,1024],[1024,768],[568,270]]) {
      Object.assign(viewport, { width, height, scale: 1 });
      for (const callback of listeners.resize) callback();
      assert.equal(root.style["--home-viewport-height"], height + "px");
      assert.equal(body.classList.contains("home-short-viewport"), height < 480);
      assert.equal(body.classList.contains("home-landscape"), width >= 480 && height < 400);
      assert.equal(body.classList.contains("home-zoomed"), false);
      assert.equal(app.get("homeResumeCard").hidden, false);
      assert.equal(app.stored.get("vokabelkarten-resumable-exercise-v1"), resume);
    }
    viewport.scale = 2; for (const callback of listeners.resize) callback();
    assert.equal(body.classList.contains("home-zoomed"), true, "Zoom enables the accessible scrolling layout");
    await app.get("settingsButton").click();
    for (const name of ["home-compact","home-short-viewport","home-landscape","home-zoomed"]) assert.equal(body.classList.contains(name), false);
    assert.equal(root.style["--home-viewport-height"], undefined, "Home cannot fix Settings to a viewport height");
    await app.get("backButton").click();
    assert.equal(body.classList.contains("home-zoomed"), true);
    viewport.scale = 1; await app.dispatchWindow("resize");
    assert.equal(body.classList.contains("home-zoomed"), false);
    await app.get("homeResumeButton").click();
    assert.equal(current(app), "quizScreen"); assert.equal(body.classList.contains("home-compact"), false);
    assert.deepEqual(plain(app, "({ids:studyCards.map(c=>c.id),index:queueIndex,draft:typedAnswer.value})"), original);
  });
  await check("Version and credit occur only in Settings; concise learning updates appear in independent version groups", async () => {
    const app = fresh();
    assert.equal(app.get("homeNewsButton"), null);
    assert.equal(app.document.querySelector(".home-footer"), null);
    assert.equal(app.document.querySelector(".selection-signature"), null);
    assert.ok(app.get("appVersion").closest("#settingsScreen"));
    const signature = app.get("appVersion").parentElement;
    assert.equal(signature.className, "settings-signature");
    assert.equal(signature.children[0].textContent, "V 5.0");
    assert.equal(signature.children[1].id, "copyrightLink");
    assert.equal(signature.children[2].textContent, "Made by tifo");
    assert.equal(signature.children.length, 3, "Version, rights action and credit share one row");
    assert.equal(signature.parentElement.id, "copyrightFooter");
    assert.equal(app.get("settingsScreen").children.at(-1), signature.parentElement, "The common footer follows all Settings sections");
    const original = app.run("JSON.stringify(releaseNotes.map(({title,items})=>({title,items})))");
    const latest = plain(app, 'updateSheets["5.0"].groups.flatMap(group=>group.items.map(item=>item.title))');
    for (const title of ["Vollbild am Handy", "Vokabeln", "Unregelmäßige Verben", "ABC", "Noten lesen", "Offline und Lernstand"])
      assert.ok(latest.includes(title), title + " is covered by the new release");
    assert.ok(original.length < 8100, "Release notes focus on important learning features");
    for (const title of ["Kopfrechnen und Terme", "Schriftlicher Vokabeltest", "Eigene Vokabellisten", "Optional mit Google anmelden", "Offline lernen"]) assert.ok(original.includes(title));
    assert.ok(!original.includes("Mehrtab") && !original.includes("Speicherkennungen"));
    const expectedTitles = plain(app, "releaseNotes.flatMap(group=>group.items.map(item=>item.title))");
    function versions(list) {
      assert.deepEqual(list.children.map(details => details.getAttribute("data-version")), ["5.0", "4.0", "3.0", "2.1", "2.0"]);
      assert.deepEqual(list.children.map(details => details.querySelector("summary").textContent), ["Version 5.0", "Version 4.0", "Version 3.0", "Version 2.1", "Version 2.0 Beta"]);
      assert.deepEqual(list.querySelectorAll(".release-item").map(item => item.querySelector(".release-heading").textContent), expectedTitles);
      for (const details of list.children) {
        assert.equal(details.open, false);
        assert.notEqual(details.getAttribute("name"), "settings-options", "Child versions cannot close their parent");
        const version = details.getAttribute("data-version");
        const notes = plain(app, 'updateSheets[' + JSON.stringify(version) + '].groups.flatMap(group=>group.items.map(item=>item.title))');
        assert.deepEqual(details.querySelectorAll(".release-item").map(item => item.querySelector(".release-heading").textContent), notes);
        for (const item of details.querySelectorAll(".release-item")) assert.notEqual(item.getAttribute("name"), details.getAttribute("name"));
      }
    }
    versions(app.get("settingsReleaseList"));
    assert.equal(app.get("releaseList").children.length, 0, "Large reading view is generated only on demand");
    app.run('chooseLearningMode(groups[0].entries.slice(0,3)); startModeSession("write"); typedAnswer.value="Draft stays"; saveProgress(); showScreen(selectionScreen);');
    const saved = app.stored.get("vokabelkarten-resumable-exercise-v1");
    await app.get("settingsButton").click(); await app.get("settingsHelpGroup").click();
    assert.equal(app.get("updateSheetsSettings").open, false);
    app.get("updateSheetsSettings").open = true;
    await app.get("openNewsButton").click(); assert.equal(current(app), "newsScreen");
    assert.equal(app.get("newsVersion").textContent, "V 5.0");
    versions(app.get("releaseList"));
    assert.equal(app.get("closeNewsButton").textContent, "Zurück zu den Einstellungen");
    await app.get("closeNewsButton").click(); assert.equal(current(app), "settingsPrivacyScreen");
    assert.equal(app.stored.get("vokabelkarten-resumable-exercise-v1"), saved);
    await app.get("openNewsButton").click(); versions(app.get("releaseList"));
    await app.get("backButton").click(); assert.equal(current(app), "settingsPrivacyScreen");
    await app.get("backButton").click(); assert.equal(current(app), "settingsScreen");
    await app.get("homeButton").click(); assert.equal(current(app), "subjectScreen");
    assert.equal(app.stored.get("vokabelkarten-resumable-exercise-v1"), saved);
  });
  await check("Classes and Units omit counts and selected-summary copy but retain selection, labels and all controls", async () => {
    const app = fresh();
    await app.get("englishSubjectButton").click(); await app.get("vocabularyButton").click(); await app.get("schoolVocabularyButton").click();
    assert.equal(app.get("selectionScreen").querySelector(".section-breadcrumb"), null);
    assert.equal(app.get("selectionScreen").querySelector(".selection-steps"), null);
    for (const card of app.get("gradeGrid").children) { assert.equal(card.children.length, 2); assert.ok(card.getAttribute("aria-label")); }
    await app.get("gradeGrid").children[0].click();
    const unit = app.get("setGrid").querySelector("input"); unit.checked = true; await unit.dispatch("change");
    assert.equal(app.get("setGrid").querySelector(".set-info"), null);
    for (const id of ["selectionDescription", "selectionCount", "startNote", "modeDescription"]) assert.equal(app.get(id).hidden, true);
    assert.equal(app.get("startButton").disabled, false);
    await app.get("clearButton").click(); assert.equal(app.get("startButton").disabled, true);
    await app.get("selectAllButton").click(); assert.equal(app.get("startButton").disabled, false);
    const count = app.run("selectedWordCount()"); await app.get("startButton").click();
    assert.equal(app.run("availableCards.length"), count);
  });
  await check("Last selected classes/Units and the exact unfinished lesson return after navigation and reload", async () => {
    const app = fresh();
    app.run('selectedGrades.add(1); selectedGrades.add(4); selectedGroups.add(groups.find(g=>g.grade===1).id); selectedGroups.add(groups.find(g=>g.grade===4).id); updateGradeView(); startSelected(); startModeSession("write"); typedAnswer.value="Unfinished answer"; saveProgress();');
    const selection = plain(app, "({grades:Array.from(selectedGrades),groups:Array.from(selectedGroups)})");
    const lesson = plain(app, "({ids:studyCards.map(c=>c.id),id:queue[queueIndex].id,index:queueIndex,draft:typedAnswer.value})");
    const resume = app.stored.get("vokabelkarten-resumable-exercise-v1");
    await app.get("backButton").click(); await app.get("homeButton").click();
    const reopened = fresh(app.stored);
    await reopened.get("englishSubjectButton").click(); await reopened.get("vocabularyButton").click(); await reopened.get("schoolVocabularyButton").click();
    assert.deepEqual(plain(reopened, "({grades:Array.from(selectedGrades),groups:Array.from(selectedGroups)})"), selection);
    assert.deepEqual(reopened.get("setGrid").querySelectorAll(".set-option input").filter(input => input.checked).map(input => input.value), selection.groups);
    assert.equal(reopened.stored.get("vokabelkarten-resumable-exercise-v1"), resume);
    assert.match(reopened.get("resumeExerciseDescription").textContent, /^Antwort eintippen · \d+\/\d+$/);
    assert.ok(reopened.get("resumeExerciseDescription").textContent.length < 45);
    await reopened.get("resumeExerciseButton").click();
    assert.deepEqual(plain(reopened, "({ids:studyCards.map(c=>c.id),id:queue[queueIndex].id,index:queueIndex,draft:typedAnswer.value})"), lesson);
  });
  await check("Home remains available alongside Back on every page except Home", async () => {
    const app = fresh();
    for (const id of ["subjectScreen", "englishScreen", "vocabularyHubScreen", "selectionScreen", "customListsScreen", "customEditorScreen", "modeScreen", "settingsScreen", "settingsAppearanceScreen", "settingsLearningScreen", "settingsSubjectsScreen", "settingsPrivacyScreen", "dashboardScreen", "newsScreen", "futureScreen", "finishScreen", "paperResultScreen", "mathScreen", "mathModeScreen", "mathSettingsScreen", "mathDifficultyScreen", "mathFinishScreen"]) {
      app.run("showScreen(document.getElementById(" + JSON.stringify(id) + "))"); assert.equal(app.get("homeButton").hidden, id === "subjectScreen", id);
      if (!app.get("homeButton").hidden) { await app.get("homeButton").click(); assert.equal(current(app), "subjectScreen"); }
    }
    for (const mode of ["cards", "write", "paper"]) {
      app.run('chooseLearningMode(groups[0].entries.slice(0,3)); startModeSession(' + JSON.stringify(mode) + ');');
      assert.equal(app.get("homeButton").hidden, false, mode);
      await app.get("backButton").click(); assert.equal(app.get("homeButton").hidden, false);
    }
    app.run('mathConfig.mode="fraction"; mathHelpSeen=true; startMathExercise("easy");'); assert.equal(app.get("homeButton").hidden, false);
  });
  await check("Dashboard and fullscreen exist only in Settings; fullscreen still starts, ends and stays hidden in installed apps", async () => {
    const app = fresh(); const header = app.document.querySelector(".topbar");
    assert.equal(header.parentElement.tagName, "MAIN", "Header scrolls in the same container as the page");
    assert.equal(header.querySelector("#dashboardButton"), null); assert.equal(header.querySelector("#fullscreenSettingsButton"), null);
    assert.equal(app.get("fullscreenButton"), null);
    assert.ok(app.get("dashboardButton").closest("#settingsLearningScreen")); assert.ok(app.get("fullscreenSettingsButton").closest("#settingsAppearanceScreen"));
    await app.get("settingsButton").click(); await app.get("settingsAppearanceGroup").click();
    await app.get("fullscreenSettingsButton").click(); assert.equal(app.fullscreenRequests(), 1);
    assert.equal(app.get("fullscreenLabel").textContent, "Vollbild beenden");
    await app.get("fullscreenSettingsButton").click(); assert.equal(app.document.fullscreenElement, null);
    assert.equal(app.get("fullscreenLabel").textContent, "Vollbild starten");
    for (const display of ["standalone", "fullscreen", "minimal-ui", "ios"]) {
      const installed = fresh(new Map(), display); assert.equal(installed.get("displaySettings").hidden, true);
      assert.equal(installed.get("fullscreenSettingsButton").hidden, true); assert.equal(installed.fullscreenRequests(), 0);
    }
    const help = app.get("helpCenterSettings"); assert.equal(help.tagName, "DETAILS"); assert.equal(help.open, false);
    assert.match(help.textContent, /Browserspeicher/); assert.match(help.textContent, /Cloud Firestore/); assert.match(help.textContent, /Fotos werden nicht/);
  });
  await check("Dashboard errors follow the vocabulary context through Settings, remain hidden elsewhere and retain every saved record", async () => {
    const app = fresh();
    app.run('chooseLearningMode(groups[0].entries.slice(0,3)); startModeSession("cards"); revealAnswer(); rateCard(false); saveProgress(); showScreen(selectionScreen);');
    const errors = plain(app, "readModeErrors()"); assert.equal(errors.length, 1);
    await dashboard(app); assert.equal(app.get("dashboardMistakesSection").hidden, false);
    assert.ok(app.get("dashboardMistakes").textContent.includes(errors[0].german));
    await app.get("homeButton").click(); await dashboard(app); assert.equal(app.get("dashboardMistakesSection").hidden, true);
    await app.get("homeButton").click(); await app.get("mathSubjectButton").click(); await dashboard(app);
    assert.equal(app.get("dashboardMistakesSection").hidden, true);
    await app.get("homeButton").click(); await app.get("englishSubjectButton").click(); await dashboard(app);
    assert.equal(app.get("dashboardMistakesSection").hidden, true);
    await app.get("homeButton").click(); await app.get("englishSubjectButton").click(); await app.get("vocabularyButton").click(); await dashboard(app);
    assert.equal(app.get("dashboardMistakesSection").hidden, false);
    assert.deepEqual(plain(app, "readModeErrors()"), errors);
  });
  await check("Short dashboard labels preserve goal updates and show storage warnings only when needed", async () => {
    const app = fresh(); await dashboard(app);
    assert.equal(app.get("todayUsageLabel").textContent, "Heute");
    assert.equal(app.get("dailyGoalProgressText").textContent, "Genutzte Zeit");
    assert.equal(app.get("dashboardStorageStatus").textContent, "");
    app.run("applyDailyGoal(15); renderDashboard();");
    assert.match(app.get("dailyGoalProgressText").textContent, /von 15 Min\./);
    assert.equal(app.get("dashboardStorageStatus").textContent, "");
    const blocked = createApp(html, new Map(), "browser", { configureStorage(raw, context) {
      Object.defineProperty(context, "localStorage", { get() { throw Error("blocked"); } });
    } });
    blocked.run("showScreen(dashboardScreen);");
    assert.match(blocked.get("dashboardStorageStatus").textContent, /nur in dieser geöffneten Seite/);
    assert.equal(blocked.get("dashboardStorageStatus").getAttribute("role"), "status");
  });
  console.log("Completed " + checks + " UI/navigation/persistence checks. DOM and fullscreen APIs are simulated; real scrolling and phone display require a browser/device check.");
}
run().catch(error => { console.error(error); process.exitCode = 1; });
