"use strict";
const fs = require("node:fs"), assert = require("node:assert/strict");
const { createApp } = require("./dom-harness.cjs");
const { loadSources, renderMainSource } = require("./build-assembly.cjs");
const { compactScript } = require("./build-production.cjs");
const { loadTool } = require("./build-dependencies.cjs");
const html = fs.readFileSync("outputs/index.html", "utf8");
const fresh = () => {
  const app = createApp(html);
  if (app.run("cloudWelcomeOpen")) app.run("cloudWelcomeClose()");
  return app;
};
const value = (app, expression) => JSON.parse(app.run("JSON.stringify(" + expression + ")"));
async function event(app, type, target, extra = {}) {
  let prevented = false;
  await app.dispatchDocument(type, { target, defaultPrevented: false,
    preventDefault() { prevented = true; },
    get clipboardData() { throw Error("Do not read or change clipboard data"); }, ...extra });
  return prevented;
}
function select(app, nodes, intersections) {
  app.window.getSelection = () => ({ isCollapsed: false, rangeCount: nodes.length,
    getRangeAt: index => ({ commonAncestorContainer: { nodeType: 3, parentElement: nodes[index] },
      ...(intersections ? { intersectsNode: node => intersections.includes(node) } : {}) }) });
}
async function run() {
  let checks = 0;
  async function check(name, action) { await action(); checks++; console.log("PASS " + name); }
  await check("The Settings-only footer opens legal text without losing a lesson; the year updates after calendar changes", async () => {
    const app = fresh();
    assert.match(app.get("copyrightFooter").textContent, /© .*learnsth\. Alle Rechte vorbehalten\./);
    assert.equal(app.get("copyrightFooter").closest("#settingsScreen"), app.get("settingsScreen"));
    assert.equal(app.get("copyrightFooter").hidden, true);
    const notice = app.get("copyrightNotice"); assert.equal(notice.open, false);
    app.run('chooseLearningMode(groups[0].entries.slice(0,3));startModeSession("write");typedAnswer.value="keep draft";saveProgress();openLearningScreen(selectionScreen)');
    const resume = app.stored.get("vokabelkarten-resumable-exercise-v1");
    const lesson = value(app, "({ids:studyCards.map(c=>c.id),index:queueIndex,mode:learningMode,words:Array.from(wordProgress),targets:snapshotErrorContext()})");
    await app.get("settingsButton").click();
    assert.equal(app.get("copyrightFooter").hidden, false);
    await app.get("copyrightLink").click();
    assert.equal(app.run("currentScreen.id"), "settingsPrivacyScreen");
    assert.equal(app.get("helpCenterSettings").open, true);
    assert.equal(notice.open, true); assert.equal(app.document.activeElement.id, "copyrightTitle");
    assert.deepEqual(value(app, "({ids:studyCards.map(c=>c.id),index:queueIndex,mode:learningMode,words:Array.from(wordProgress),targets:snapshotErrorContext()})"), lesson);
    assert.equal(app.stored.get("vokabelkarten-resumable-exercise-v1"), resume);
    await app.get("backButton").click(); assert.equal(app.run("currentScreen.id"), "settingsScreen");
    await app.get("backButton").click(); assert.equal(app.run("currentScreen.id"), "selectionScreen");
    assert.equal(app.get("copyrightFooter").hidden, true);
    class LaterDate extends Date { constructor(...args) { super(...(args.length ? args : ["2029-01-01T12:00:00Z"])); } }
    app.ctx.Date = LaterDate;
    await app.dispatchWindow("pageshow");
    assert.deepEqual(app.document.querySelectorAll("[data-copyright-year]").map(n=>n.textContent), ["2029", "2029"]);
    for (const mode of ["cards", "write", "paper"]) {
      app.run('chooseLearningMode(groups[0].entries.slice(0,1));startModeSession(' + JSON.stringify(mode) + ')');
      assert.equal(app.get("copyrightFooter").hidden, true, "Footer does not consume learning space");
    }
    for (const id of ["subjectScreen", "englishScreen", "mathScreen", "mathDifficultyScreen", "mathPracticeScreen", "mathFinishScreen", "dashboardScreen", "customListsScreen"]) {
      app.run("showScreen(" + id + ")"); assert.equal(app.get("copyrightFooter").hidden, true);
    }
  });
  await check("A hidden legal link cannot navigate away from an unsaved own list or disturb its focus", async () => {
    const app = fresh(); app.run("openCustomEditor()");
    app.get("customListName").value = "Unsaved list";
    await app.get("customListName").dispatch("input"); app.get("customListName").focus();
    const draft = value(app, "customDraftValue()"), saved = Array.from(app.stored);
    let confirmations = 0; app.window.confirm = () => { confirmations++; return false; };
    assert.equal(app.get("copyrightFooter").hidden, true);
    await app.get("copyrightLink").click();
    assert.equal(confirmations, 0);
    assert.equal(app.run("currentScreen.id"), "customEditorScreen");
    assert.equal(app.document.activeElement.id, "customListName");
    assert.equal(app.get("copyrightNotice").open, false);
    assert.deepEqual(value(app, "customDraftValue()"), draft);
    assert.deepEqual(Array.from(app.stored), saved);
  });
  await check("Ordinary right-click and artwork dragging are restricted; controls, learning, user data and access tools remain usable", async () => {
    const app = fresh(), saved = Array.from(app.stored);
    assert.equal(await event(app, "contextmenu", app.get("subjectsTitle")), true);
    assert.equal(await event(app, "contextmenu", app.get("subjectsTitle"), { shiftKey: true }), false);
    assert.equal(await event(app, "contextmenu", app.get("englishSubjectButton").querySelector(".subject-icon")), true);
    assert.equal(await event(app, "dragstart", app.get("englishSubjectButton").querySelector(".subject-icon")), true);
    for (const id of ["typedAnswer", "mathAnswer", "settingsSearch", "customListName", "copyrightLink", "copyrightTitle", "quizScreen", "selectionScreen", "modeScreen", "paperScreen", "paperResultScreen", "finishScreen", "mathPracticeScreen", "mathFinishScreen", "customEditorScreen", "customListsScreen", "dashboardScreen"]) {
      assert.equal(await event(app, "contextmenu", app.get(id)), false, id);
      assert.equal(await event(app, "dragstart", app.get(id)), false, id);
    }
    for (const node of [app.document.createElement("textarea"), app.document.createElement("a"), app.document.createElement("summary")])
      assert.equal(await event(app, "contextmenu", node), false);
    const editable = app.document.createElement("div"); editable.setAttribute("contenteditable", "true");
    assert.equal(await event(app, "contextmenu", editable), false);
    const photo = app.document.createElement("img"); app.get("customEditorScreen").appendChild(photo);
    assert.equal(await event(app, "contextmenu", photo), false); assert.equal(await event(app, "dragstart", photo), false);
    assert.deepEqual(Array.from(app.stored), saved, "Protection uses no additional storage or personal data");
  });
  await check("Copy exceptions preserve typed text, vocabulary, own lists, license text and mixed selections", async () => {
    const app = fresh(); app.document.body.focus(); select(app, [app.get("subjectsTitle")]);
    assert.equal(await event(app, "copy", app.get("subjectsTitle")), true);
    app.get("englishSubjectButton").focus();
    assert.equal(await event(app, "copy", app.get("subjectsTitle")), true, "A focused ordinary button cannot bypass the copy restriction");
    app.document.body.focus();
    for (const id of ["quizScreen", "selectionScreen", "modeScreen", "mathPracticeScreen"]) {
      select(app, [app.get(id)]); assert.equal(await event(app, "copy", app.get(id)), true, id);
    }
    for (const id of ["typedAnswer", "mathAnswer", "customListName", "customAIPrompt", "paperSelfSolution", "copyrightTitle", "thirdPartyLicenses"]) {
      select(app, [app.get(id)]); assert.equal(await event(app, "copy", app.get(id)), false, id);
    }
    select(app, [app.get("subjectsTitle"), app.get("customListName")]);
    assert.equal(await event(app, "copy", app.document.body), false);
    select(app, [app.document.body]); assert.equal(await event(app, "copy", app.document.body), true);
    select(app, [app.document.body], [app.get("typedAnswer"), app.get("copyrightFooter")]);
    assert.equal(await event(app, "copy", app.document.body), true, "Hidden learning controls and legal text cannot authorize a page selection");
    app.run('chooseLearningMode(groups[0].entries.slice(0,1));startModeSession("write")');
    app.document.body.focus(); select(app, [app.document.body], []);
    assert.equal(await event(app, "copy", app.document.body), true, "An unselected visible input cannot authorize ordinary interface text");
    select(app, [app.document.body], [app.get("typedAnswer")]);
    assert.equal(await event(app, "copy", app.document.body), false, "Mixed ranges actually containing visible learning input remain copyable");
    app.get("typedAnswer").focus(); select(app, [app.get("subjectsTitle")]);
    assert.equal(await event(app, "copy", app.get("typedAnswer")), false);
    const editable = app.document.createElement("div"); editable.setAttribute("contenteditable", "true");
    app.document.body.appendChild(editable); editable.focus();
    assert.equal(await event(app, "copy", editable), false);
    app.window.getSelection = () => null; app.document.body.focus();
    assert.equal(await event(app, "copy", app.document.body), false);
  });
  await check("The rights statement reserves only protected own expression and preserves exceptions and third-party license texts", () => {
    const app = fresh(), legal = app.get("copyrightNotice").textContent;
    for (const text of ["gesetzlichen Schutzvoraussetzungen", "unabhängig entwickelte Website", "gesetzliche Erlaubnis", "Gesetzliche Ausnahmen", "Rechte Dritter", "keine Open-Source-Lizenz", "keine Screenshots"])
      assert.ok(legal.includes(text), text);
    for (const text of ["Name und Logo", "Soweit die gesetzlichen Voraussetzungen erfüllt sind", "keine Markenregistrierung",
      "Mit KI erzeugtes Logo", "kein gesicherter eigener Urheberrechtsschutz", "Konkrete Ausgestaltung der Lernmodi",
      "Hauptideen", "nicht exklusiv reserviert", "ältere Rechte Dritter"])
      assert.ok(legal.includes(text), "Qualified identity and learning-mode notice: " + text);
    const raw = fs.readFileSync("outputs/OPEN-SOURCE-LICENSES.txt", "utf8");
    assert.ok(raw.includes("nicht für eigenen learnsth-Code"));
    for (const file of ["outputs/index.html", "outputs/learnsth-offline.html"]) {
      const page = fs.readFileSync(file, "utf8");
      const embedded = page.match(/<pre id="thirdPartyLicenses">([\s\S]*?)<\/pre>/)[1]
        .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
      assert.equal(embedded, raw, "Full license notices travel with both HTML variants");
    }
    assert.ok(fs.readFileSync("COPYRIGHT.md", "utf8").includes("Rein KI-generierte Bestandteile"));
  });
  await check("Production compaction preserves shared names, literal text, legal comments and exact script behavior without source maps", async () => {
    const vm = require("node:vm"), source = '/*! Required legal notice */\nconst state={count:2};function add(value){state.count+=value;}add(3);';
    const compact = compactScript(source), context = vm.createContext({});
    vm.runInContext(compact, context); assert.equal(vm.runInContext("state.count", context), 5);
    assert.ok(compact.includes("Required legal notice")); assert.ok(compact.includes("function add("));
    const original = renderMainSource(loadSources(process.cwd()));
    const production = html.match(/<script>\s*("use strict";[\s\S]*?)<\/script>/)[1];
    assert.ok(production.length < original.length - 10000, "Only production output is compacted");
    assert.ok(production.includes("Eigene geschützte Projektbestandteile"));
    assert.ok(!production.includes("sourceMappingURL"));
    const zip = await loadTool("jszip").loadAsync(fs.readFileSync("outputs/learnsth-v3.0.zip"), { checkCRC32: true });
    assert.ok(!Object.keys(zip.files).some(file=>file.endsWith(".map") || /^(?:work|app)\//.test(file) || file.includes("quellprojekt")));
    console.log("Production main script saved " + (original.length-production.length) + " characters; complete third-party licenses remain embedded.");
  });
  console.log("Completed " + checks + " copyright/copy/production checks with simulated browser APIs; real right-click, long-press and assistive-device checks remain open.");
}
run().catch(error => { console.error(error); process.exitCode = 1; });
