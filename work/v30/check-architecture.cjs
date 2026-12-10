"use strict";
const fs = require("node:fs"), vm = require("node:vm"), assert = require("node:assert/strict");
const JSZip = require("./build-dependencies.cjs").loadTool("jszip");
const { createApp } = require("./dom-harness.cjs");
const { schoolData } = require("./check-vocabulary-ids.cjs");
const { loadSources, renderMainSource } = require("./build-assembly.cjs");
const checkpoint = "work/v30/fixtures/archive-compatibility.zip";
const value = (app, expression) => JSON.parse(app.run("JSON.stringify(" + expression + ")"));

function domState(element) {
  return { tag: element.tagName, attributes: element.attributes, text: element.text,
    hidden: element.hidden, disabled: element.disabled, checked: element.checked,
    readOnly: element.readOnly, value: element.value, open: element.open, scrollTop: element.scrollTop,
    style: Object.fromEntries(Object.entries(element.style).filter(([, item]) => typeof item !== "function")),
    listeners: Object.fromEntries(Object.entries(element.listeners).map(([name, handlers]) => [name, handlers.length])),
    children: element.children.map(domState) };
}
function deterministicApp(html, storage = new Map(), display = "browser", blocked = false) {
  const app = createApp(html, storage, display, { configureStorage(native, context, window) {
    class FixedDate extends Date {
      constructor(...args) { super(...(args.length ? args : [1791555839000])); }
      static now() { return 1791555839000; }
    }
    context.Date = FixedDate;
    context.Math = Object.create(Math);
    context.Math.random = () => .37;
    // Stable across the before/after pair, unique across simulated reloads.
    // A frozen clock and RNG must not overwrite the previous tab's journal ID.
    let uuid = [...storage.keys()].filter(key => key.startsWith("learnnovas-progress-tabs-v1:journal:")).length;
    context.crypto = { randomUUID: () => "fixture-" + (++uuid) };
    if (blocked) Object.defineProperty(window, "localStorage", { get() { throw new Error("Storage blocked"); } });
  } });
  // First-visit UI is separately covered by check-cloud. Compare the unchanged
  // learning application after the user dismisses that explicitly added dialog.
  if (app.run("typeof cloudWelcomeOpen !== 'undefined' && cloudWelcomeOpen")) app.run("cloudWelcomeClose()");
  // Compare the existing learning controls from the same Home entry point.
  // Subjects-first opening is asserted separately by check-launch, including
  // the exact saved session, draft, error selection and Undo history.
  app.run('if(currentScreen!==subjectScreen) showScreen(subjectScreen); lastProgressSnapshot=JSON.stringify(progressSnapshot()); if(document.activeElement) document.activeElement.blur();');
  return app;
}
function unchangedControlState(element, completedResult = false) {
  const state = structuredClone(domState(element));
  // Only the requested presentation changes are normalized. Inputs, event
  // handlers, routes, enabled states and all learning/storage data stay exact.
  // check-ui-clarity and check-settings assert the new visible labels and structure.
  const hiddenCopy = new Set(["selectionDescription", "selectionCount", "startNote"]);
  const minimalCards = new Set(["schoolVocabularyButton", "customVocabularyButton", "vocabularyButton", "grammarButton"]);
  const shortenedTitles = new Set(["subjectsTitle", "vocabularyHubTitle", "selectionTitle"]);
  const introductoryScreens = new Set(["subjectScreen", "englishScreen", "vocabularyHubScreen", "selectionScreen", "customListsScreen", "customEditorScreen"]);
  const classes = item => (item.attributes.class || "").split(/\s+/);
  const shorterCopy = new Map([
    ["Wortpaare mit KI vorbereiten oder selbst eintippen.", "Wörter eintippen oder aus einem Foto importieren."],
    ["Dein Lernstand wird automatisch auf diesem Gerät gespeichert.", ""],
    ["Deine Listen und Lernfortschritte werden lokal in diesem Browser auf diesem Gerät gespeichert.", ""],
    ["Erstelle eine Vokabelliste und tippe deine Wörter ein oder importiere sie aus einem Foto.", "Wörter eintippen oder aus einem Foto importieren."],
    ["Fotografiere die englischen Wörter und ihre deutschen Übersetzungen möglichst gerade und gut lesbar.", "Beide Sprachen gerade und gut lesbar fotografieren."],
    ["Kostenlose Texterkennung auf deinem Gerät. Dein Foto wird nicht an einen Server hochgeladen.", "Texterkennung auf deinem Gerät. Kein Foto-Upload."],
    ["Die Erkennungsdateien werden nur bei Bedarf geladen. Für Fotoimport ohne Internet kannst du sie hier kostenlos auf diesem Gerät speichern.", "Offline-Dateien werden nur in der installierten App gespeichert."],
    ["Erkennungsdateien für den Fotoimport ohne Internet speichern.", "Offline-Dateien werden nur in der installierten App gespeichert."],
    ["Starte genau die Wörter der gerade abgeschlossenen Übung erneut.", "Dieselben Wörter erneut üben."],
    ["Überlege kurz, zeig dir die Lösung oder drücke direkt auf „Gewusst“.", "Lösung zeigen oder direkt „Gewusst“ wählen."]
  ]);
  function omit(item, parent, inIntro) {
    if (item.attributes.id === "studyReadingButton") {
      assert.equal(element.id,"quizScreen");assert.equal(item.tag,"BUTTON");
      assert.equal(item.attributes.type,"button");assert.equal(item.attributes.class,"secondary-button");
      assert.equal(item.hidden,true);assert.equal(item.text,"Text vollständig lesen");
      assert.deepEqual(item.listeners,{click:1});
      return true; // Normalize the earlier dedicated overflow reading control.
    }
    if(element.id==="englishScreen"&&item.attributes.id==="learningPacksButton"){
      assert.equal(item.tag,"BUTTON");assert.equal(item.attributes.type,"button");
      assert.ok(classes(item).includes("available"));assert.equal(item.listeners.click,1);
      assert.ok(item.children.some(child=>child.tag==="STRONG"&&child.text==="Lernpakete"));
      return true; // Only this new entry differs; check-learning-packs covers its complete routes.
    }
    if(element.id==="customEditorScreen"&&classes(item).some(name=>["custom-photo-section","custom-text-import"].includes(name))){
      if(classes(item).includes("custom-text-import")){
        assert.equal(item.tag,"DETAILS");
        const text=JSON.stringify(item);for(const id of ["customTextInput","customTextPreviewButton","customTextApplyButton","customAIPrompt"])assert.ok(text.includes('"id":"'+id+'"'),"Explicit replacement import control: "+id);
      }else assert.equal(item.tag,"SECTION");
      // Only the operator-authorized photo-to-text replacement is different;
      // current import/archival suites cover it. Existing editor fields stay exact.
      return true;
    }
    // The additive Home search has its own interaction/privacy/navigation
    // suite. Compare every pre-existing Home control without these two new
    // subtrees; do not normalize subjects, resume or their handlers/state.
    if (["homeSearchForm", "homeSearchInputFilters", "homeSearchResults"].includes(item.attributes.id)) return true;
    if (["englishResumeCard","mathResumeCard"].includes(item.attributes.id)) {
      const prefix=item.attributes.id==="englishResumeCard"?"english":"math";
      assert.ok(classes(item).includes("subject-resume"));assert.equal(item.children.length,1);
      assert.equal(item.children[0].attributes.id,prefix+"ResumeButton");assert.equal(item.children[0].tag,"BUTTON");
      return true; // Additive subject entry, checked end-to-end by check-subject-resume.
    }
    // Decorative arrows and rating glyphs were replaced by official vectors.
    // Keep the enclosing actionable controls and every handler unchanged.
    if (item.attributes['aria-hidden'] === 'true' && (item.tag === 'SPAN' && ['→','✕','✓'].includes(item.text) || item.tag === 'SVG' && ['arrow_forward','cancel','check_circle','undo'].includes(item.attributes['data-symbol']))) return true;
    if (item.attributes.id === "vocabularyRetryBadge") {
      assert.equal(element.id, "quizScreen");
      assert.equal(item.tag, "SPAN");
      assert.equal(item.text, "Zuvor gemachter Fehler");
      return true;
    }
    if (classes(item).includes("subject-page-tabs") || classes(item).includes("subject-layout-content")) return true;
    if (hiddenCopy.has(item.attributes.id)) return true;
    if (classes(item).includes("app-wordmark") || classes(item).includes("custom-privacy-note")) return true;
    if (item.tag === "P" && ["Fotografiere die englischen Wörter und ihre deutschen Übersetzungen möglichst gerade und gut lesbar.", "Beide Sprachen gerade und gut lesbar fotografieren."].includes(item.text)) return true;
    if (classes(item).some(name => ["section-breadcrumb", "selection-steps", "grade-detail", "set-info", "custom-list-meta", "card-arrow", "home-footer", "selection-signature"].includes(name))) return true;
    if (parent.attributes.id === "backButton" && item.tag === "SPAN" && item.text === "Zurück") return true;
    if (parent.attributes.id === "startButton" && item.tag === "SPAN" && item.attributes["aria-hidden"] === "true" && item.text === "→") return true;
    if (inIntro && (classes(item).includes("eyebrow") || item.tag === "P" && !item.attributes.id)) return true;
    if (minimalCards.has(parent.attributes.id) && classes(item).some(name => ["module-description", "module-action", "availability-tag", "visually-hidden"].includes(name))) return true;
    if (classes(parent).includes("subject-copy") && item.tag !== "STRONG") return true;
    if (classes(parent).includes("custom-save-area") && item.tag === "P") return true;
    return item.tag === "P" && ["Prüfe erkannte Wörter und Übersetzungen. Du kannst jede Zeile bearbeiten, ergänzen oder entfernen. Die Reihenfolge bleibt erhalten.", "Prüfe den Fotoimport vor dem Speichern.", "Gib Englisch und Deutsch ein und prüfe die Wörter vor dem Speichern."].includes(item.text);
  }
  function visit(item, inIntro = false) {
    // Operator14.11: two disclosure entry methods and keyboard class numbers.
    // Normalize only their exact wrappers/type; values/listeners/words stay exact.
    if(element.id==='customEditorScreen'&&item.attributes.id==='customKeyboardEntry'){
      assert.equal(item.tag,'DETAILS');assert.equal(item.children[0].tag,'SUMMARY');assert.equal(item.children[0].text.trim(),'Mit der Tastatur eingeben');assert.equal(item.children[1].attributes.class,'custom-keyboard-body');assert.equal(item.children.length,2);
      item.tag='SECTION';item.attributes={class:'custom-words-section','aria-labelledby':'customWordsHeading'};item.children=item.children[1].children;item.open=false;
    }
    if(element.id==='customEditorScreen'&&item.attributes.id==='customListGrade'){
      if(item.tag==='INPUT'){
        assert.deepEqual(item.attributes,{id:'customListGrade',name:'customListGrade',type:'text',inputmode:'numeric',pattern:'[0-9]*',maxlength:'32',placeholder:'Zum Beispiel: 12',autocomplete:'off'});
        assert.deepEqual(item.listeners,{keydown:1},'Enter moves from the class field to the entry methods');
        item.listeners={};
      }
      else {assert.equal(item.tag,'SELECT');assert.deepEqual(item.children.map(o=>o.attributes.value),['','1','2','3','4']);}
      item.tag='CLASS-KEYBOARD';item.attributes={id:'customListGrade',name:'customListGrade'};item.children=[];
    }
    if (!item.text.trim()) item.text = "";
    if (classes(item).includes("task-start")) {
      assert.equal(item.attributes.id, "startButton", "Only the requested Start styling enters this archived vocabulary comparison");
      item.attributes.class = classes(item).filter(name => name !== "task-start").join(" ");
    }
    if (element.id === "englishScreen" && item.attributes.id === "englishScreen") {
      // The requested Theory/Tasks hub adds two visible entry controls. Keep
      // every old English control/listener/state in the archived comparison.
      const hub = item.children.find(child => classes(child).includes("subject-hub-root"));
      if (hub) {
        assert.equal(hub.tag, "DIV"); assert.equal(hub.hidden, true);
        assert.deepEqual(hub.children.map(child => child.attributes.id), ["englishTheoryHubButton", "englishTasksHubButton"]);
        for (const button of hub.children) {
          assert.equal(button.tag, "BUTTON"); assert.equal(button.attributes.type, "button");
          assert.equal(button.disabled, false); assert.equal(button.hidden, false);
          assert.deepEqual(button.listeners, {click: 1});
        }
        item.children = item.children.filter(child => child !== hub);
      }
    }
    if (element.id === "englishScreen" && classes(item).includes("subject-legacy-links")) {
      assert.equal(item.tag, "DIV"); assert.equal(item.hidden, true);
      assert.equal(item.attributes.role, "group");
      item.hidden = false; delete item.attributes.hidden;
      item.attributes.class = classes(item).filter(name => name !== "subject-legacy-links").join(" ");
    }
    if (item.attributes.id === "selectionScreen") {
      const actions = item.children.find(child => classes(child).includes("selection-actions"));
      if (actions) {
        // Requested compact Continue stays in normal flow; only Start floats.
        // Reconstruct archived nesting, preserving every control/listener/state.
        assert.equal(actions.tag, "DIV"); assert.equal(actions.children.length, 1);
        assert.deepEqual(actions.listeners, {}); assert.equal(actions.hidden, false);
        const [start] = actions.children;
        const resume = item.children.find(child => child.attributes.id === "resumeExerciseCard");
        assert.ok(resume, "Continue is outside the fixed Start dock");
        assert.ok(classes(start).includes("start-row")); assert.equal(start.children.length, 2);
        assert.deepEqual(start.children.map(child => child.attributes.id), ["startNote","startButton"]);
        const intro = item.children.find(child => classes(child).includes("selection-intro"));
        const content = item.children.find(child => child.attributes.id === "selectionContent");
        assert.ok(intro && content); assert.equal(content.children.at(-1).attributes.id, "progressStorageNote");
        assert.equal(item.children.indexOf(resume), item.children.indexOf(intro) + 1, "Compact Continue follows the selection heading");
        item.children = item.children.filter(child => child !== actions);
        content.children.splice(content.children.length - 1, 0, start);
      }
    }
    if (element.id === "subjectScreen" && classes(item).includes("subject-groups")) {
      // Assert the requested grouping, then compare every original subject
      // button, listener and enabled state with the archived flat list.
      assert.equal(item.tag, "DIV"); assert.equal(item.children.length, 2);
      const [major, minor] = item.children;
      for (const [group, prefix, title, label] of [[major,"major","Hauptfächer","Hauptfach auswählen"],[minor,"minor","Nebenfächer","Nebenfach auswählen"]]) {
        assert.equal(group.tag, "SECTION"); assert.equal(group.attributes.id, prefix + "Subjects");
        assert.equal(group.attributes["aria-labelledby"], prefix + "SubjectsTitle");
        assert.equal(group.children.length, 2);
        assert.equal(group.children[0].tag, "H2");
        const toggle=group.children[0].children[0];assert.equal(group.children[0].children.length,1);
        assert.equal(toggle.tag,"BUTTON");assert.equal(toggle.attributes.id,prefix+"SubjectsToggle");
        assert.equal(toggle.attributes.type,"button");assert.equal(toggle.listeners.click,1);
        assert.equal(toggle.children[0].text,title);assert.equal(toggle.attributes["aria-controls"],prefix+"SubjectsList");
        assert.ok(["true","false"].includes(toggle.attributes["aria-expanded"]));
        assert.equal(group.children[1].attributes.id,prefix+"SubjectsList");assert.equal(group.children[1].hidden,toggle.attributes["aria-expanded"]!=="true");
        assert.equal(group.children[0].attributes.id, prefix + "SubjectsTitle");
        assert.equal(group.children[1].attributes.role, "group");
        assert.equal(group.children[1].attributes["aria-label"], label);
      }
      const existing = major.children[1].children, added = minor.children[1].children;
      assert.deepEqual(existing.map(child => child.attributes.id), ["englishSubjectButton","germanSubjectButton","mathSubjectButton"]);
      assert.equal(added.length, 1); assert.equal(added[0].attributes.id, "musicSubjectButton");
      assert.equal(added[0].tag, "BUTTON"); assert.equal(added[0].attributes.type, "button");
      assert.equal(added[0].hidden, false); assert.equal(added[0].disabled, false);
      assert.equal(added[0].listeners.click, 1);
      assert.ok(added[0].children.some(child => child.children.some(copy => copy.tag === "STRONG" && copy.text === "Musik")));
      item.attributes = {class:"subject-grid",role:"group","aria-label":"Lernfach auswählen"};
      item.children = existing; // Only the additive Music entry is absent in the archive.
    }
    if (item.attributes.id === "finishCard") {
      const details = item.children.find(child => child.attributes.id === "hardWordsDetails");
      if (details) {
        const [summary, list, practice] = details.children;
        const [undo] = item.children;
        assert.equal(undo.attributes.id, "finishUndoActions");
        assert.equal(details.tag, "DETAILS");
        assert.equal(summary.tag, "SUMMARY");
        assert.equal(summary.children[0].attributes.id, "hardTitle");
        assert.equal(list.attributes.id, "hardList");
        assert.equal(practice.attributes.id, "hardPracticeActions");
        item.children = item.children.slice(1).flatMap(child =>
          child === details ? [summary.children[0], list, practice, undo] : [child]);
      }
    }
    if (element.id === "quizScreen" && classes(item).includes("quiz-wrap")) {
      const actions = item.children.find(child => classes(child).includes("study-card-actions"));
      if (actions) {
        const [rating, reveal] = actions.children;
        assert.deepEqual(actions.children.map(child => child.attributes.id), ["ratingActions", "revealActions"]);
        assert.deepEqual(rating.children.map(child => child.attributes.id), ["wrongButton", "rightButton"],
          "The rating controls follow the left-to-right order after reveal");
        // Compare the controls in the archive's order after unwrapping the grid.
        item.children = item.children.flatMap(child => child === actions ? [reveal, rating] : [child]);
      }
    }
    if (element.id === "quizScreen" && classes(item).includes("study-card")) {
      const content = item.children.find(child => child.attributes.id === "studyCardContent");
      if (content) {
        assert.equal(content.tag, "DIV");
        assert.deepEqual(content.attributes, {class:"study-card-content",id:"studyCardContent"});
        assert.deepEqual(content.listeners, {});
        assert.deepEqual(content.children.map(child => child.attributes.class), ["card-label", "prompt-word", "answer-area"]);
        // Keep every original child in the exact comparison after unwrapping
        // the scroll container introduced for the fixed-size card.
        item.children = item.children.flatMap(child => child === content ? content.children : [child]);
      }
    }
    // Only the formerly unavailable grammar entry changes; new grammar suites verify its real routes.
    if(item.attributes.id==="grammarButton"){item.attributes.class="module-card grammar-entry";delete item.attributes["aria-describedby"];}
    if (item.attributes.id === "setGrid") {
      // The requested independent sections add only a wrapper and two native
      // checkboxes. Preserve each original whole-unit label/input/listener in
      // this legacy comparison; check-school-sections exercises the new paths.
      item.children = item.children.map(function (unit) {
        if (!classes(unit).includes("school-unit")) return unit;
        assert.equal(unit.tag, "DIV"); assert.ok([1,2].includes(unit.children.length));
        const original = unit.children[0]; assert.equal(original.tag, "LABEL");
        assert.ok(classes(original).includes("set-option"));
        if (unit.children[1]) {
          const parts = unit.children[1]; assert.equal(parts.attributes.role, "group"); assert.equal(parts.children.length, 2);
          parts.children.forEach(function (part, index) {
            assert.equal(part.tag, "LABEL"); const input = part.children[0]; assert.equal(input.tag, "INPUT");
            assert.equal(input.value, original.children[0].value + "#" + ["A","B"][index]);
            assert.equal(input.checked, original.children[0].checked, "Legacy whole-unit selections keep both exact section controls in sync");
          });
        }
        return original;
      });
    }
    if (Object.hasOwn(item.style,"--progress-end")) {
      // The requested rail/wave boundary is presentation only. Assert it is
      // derived from the unchanged real fill before normalizing that one field.
      assert.ok(classes(item).some(name=>["progress-track","daily-goal-track"].includes(name)));
      const fill=item.children.find(child=>classes(child).some(name=>["progress-fill","daily-goal-fill"].includes(name)));
      assert.ok(fill);const percent=parseFloat(fill.style.width);assert.ok(Number.isFinite(percent));
      assert.equal(item.style["--progress-end"],Math.max(0,Math.min(100,percent))+"%");
      delete item.style["--progress-end"];
    }
    // Operator explicitly requested a unified icon family. Only decorative
    // vectors/badges are normalized; controls/listeners/data stay exact.
    if (item.tag === 'SVG') { const legacyClass = classes(item).filter(name => name && name !== 'material-icon').join(' '); item.attributes = { 'aria-hidden':'true', ...(legacyClass ? {class:legacyClass} : {}) }; item.children=[]; item.text=''; }
    if (['undoButton','wrongButton','rightButton'].includes(item.attributes.id)) item.text = item.text.replace(/^[↶✕✓]\s*/, '').trim();
    if (item.tag === 'BUTTON' && item.text.trim() === '↶ Rückgängig') item.text = 'Rückgängig';
    if (item.attributes.id === 'finishIcon') { item.text = 'completion symbol'; item.children = []; }
    if ((item.attributes.class || '').split(' ').some(c=>['subject-icon','module-icon'].includes(c))) { item.children=[]; item.text='decorative icon'; }
    if (["homeResumeCard","resumeExerciseCard"].includes(item.attributes.id)) {
      // A completed lesson now has an explicit result entry from Subjects.
      // check-launch exercises its real button, exact subset and Undo. Only
      // that additive visibility differs from the archived UI comparison.
      if (completedResult) item.hidden = true;
      // Approved single clickable capsule. Keep its real button/listener/state
      // and description in this comparison, normalize decorative nesting only.
      const find = (node, id) => node.attributes.id === id ? node : node.children.map(child => find(child, id)).find(Boolean);
      const home = item.attributes.id === "homeResumeCard";
      const button = find(item, home ? "homeResumeButton" : "resumeExerciseButton"), description = find(item, home ? "homeResumeDescription" : "resumeExerciseDescription");
      assert.ok(button && description); assert.equal(button.tag, "BUTTON");
      button.text = "Fortsetzen"; button.children = [];
      description.tag = "P"; description.attributes = { id: home ? "homeResumeDescription" : "resumeExerciseDescription" };
      item.children = [button, description];
    }
    if (["Fotoerkennung auch offline nutzen", "Offline-Erkennung"].includes(item.text)) item.text = "Offline-Erkennung";
    if (item.attributes.id === "typedAnswer" && item.tag === "TEXTAREA") {
      // Requested wrapping field; its draft, validation and original listeners
      // still compare exactly. check-writing verifies the actual new control.
      item.tag = "INPUT"; item.attributes.type = "text"; delete item.attributes.rows;
    }
    if (item.attributes.id === "writingForm") {
      for (const event of ["keyup", "compositionstart", "compositionend"]) delete item.listeners[event];
    }
    if (item.attributes.id === "checkAnswerButton") delete item.listeners.keydown;
    if (item.attributes.id === "checkAnswerButton" && item.text === "Antwort prüfen") item.text = "Prüfen";
    if (item.attributes.id === "answerHint") {
      if (classes(item).includes("answer-verdict")) {
        const label = item.children.find(child=>classes(child).includes("verdict-label"));
        const icon = item.children.find(child=>classes(child).includes("verdict-symbol"));
        assert.ok(label && icon); assert.equal(icon.attributes["aria-hidden"],"true");
        const old = {"Richtig!":"Richtig!","Falsch!":"Noch nicht richtig. Diese Vokabel kommt wieder dran.","Lösung angezeigt":"Lösung angezeigt. Diese Vokabel kommt wieder dran."};
        assert.ok(Object.hasOwn(old,label.text));
        assert.equal(icon.text,label.text==="Richtig!"?"✓":label.text==="Falsch!"?"×":"↪");
        item.text = old[label.text]; item.children=[];
        item.attributes.class=classes(item).filter(name=>!["answer-verdict","is-incorrect","is-solution"].includes(name)).join(" ");
      }
      if (["Überlege kurz, zeig dir die Lösung oder drücke direkt auf „Gewusst“.", "Lösen oder direkt „Gewusst“ wählen.", "Lösung zeigen oder direkt „Gewusst“ wählen."].includes(item.text)) item.text = "";
      if (item.text === "Schreib die Lösung. Platzhalter wie „sth.“ sind optional.") item.text = "";
    }
    if (shorterCopy.has(item.text)) item.text = shorterCopy.get(item.text);
    if (element.id === "selectionScreen" && item.tag === "H2" && ["Units", "Wähle deine Units"].includes(item.text)) item.text = "Units";
    if (item.attributes.id === "mathSubjectButton") {
      item.attributes.class = "subject-card coming-later";
      item.children[0].text = "math symbol";
    }
    if(item.attributes.id==="germanSubjectButton")item.attributes.class="subject-card coming-later"; // Approved availability change; real German routes are checked separately.
    if (item.attributes.class) item.attributes.class = classes(item).filter(name => !["minimal-choices","material-icon"].includes(name)).join(" ");
    if (shortenedTitles.has(item.attributes.id) || ["startButton", "homeResumeDescription", "resumeExerciseDescription"].includes(item.attributes.id)) item.text = "requested shorter label";
    if (item.attributes.id === "prepareOCROfflineButton") {
      // The requested app-only visibility is checked in check-offline; retain
      // exact comparisons of its type, listener, enabled state and all data.
      item.hidden = true;
      delete item.attributes.hidden;
    }
    if (item.attributes.id === "homeButton") {
      item.hidden = false;
      // Only replace the old text with the requested decorative home icon.
      assert.equal(item.children.length, 1);
      assert.ok(item.children[0].tag === "SPAN" && item.children[0].text === "Startseite"
        || item.children[0].tag === "SVG" && item.children[0].attributes["aria-hidden"] === "true");
      item.children = [];
    }
    const intro = inIntro || introductoryScreens.has(element.id) && (classes(item).includes("intro") || classes(item).includes("portal-intro"));
    item.children = item.children.filter(child => !omit(child, item, intro));
    item.children.forEach(child => visit(child, intro));
  }
  visit(state); return state;
}
function same(before, after, label) {
  // Only the explicitly added origin metadata is allowed to differ. Existing
  // statistics, drafts, queues, round references, history and settings stay equal.
  const withoutContext = data => {
    if (Array.isArray(data)) return data.map(withoutContext);
    if (data && typeof data === "object") return Object.fromEntries(Object.entries(data).filter(([key]) => key !== "errorContext").map(([key,item]) => [key,withoutContext(item)]));
    return data;
  };
  assert.deepEqual(withoutContext(value(after, "progressSnapshot()")), value(before, "progressSnapshot()"), "Existing saved schema/learning state: " + label);
  const completedResult = Boolean(after.run("completedExerciseScreen()"));
  for (const id of ["subjectScreen", "englishScreen", "futureScreen", "vocabularyHubScreen", "selectionScreen", "customListsScreen", "customEditorScreen", "quizScreen", "finishScreen", "backButton", "homeButton"])
    assert.deepEqual(unchangedControlState(after.get(id),completedResult), unchangedControlState(before.get(id),completedResult), "Unchanged controls outside requested presentation " + id + ": " + label);
  assert.equal(after.get("homeButton").hidden, after.run("currentScreen===subjectScreen"), "Home and Back remain available together outside Home");
  if (after.run("learningMode === 'write' && !quizScreen.hidden && typedEvaluation !== null"))
    assert.equal(after.document.activeElement?.id, "checkAnswerButton", "Requested Enter continuation focus: " + label);
  else {
    const oldFocus = before.document.activeElement?.id;
    const expectedFocus = oldFocus === "wrongButton" ? "rightButton" : oldFocus;
    assert.equal(after.document.activeElement?.id, expectedFocus, "Focus: " + label);
  }
  const storage = app => [...app.stored].filter(([key,text]) => {
    if (key === "learnsth-launch-v1") {
      const launch = JSON.parse(text);
      assert.equal(launch.version, 1); assert.ok(["math", "vocabulary"].includes(launch.kind));
      return false; // Additive navigation preference; no learning data is normalized.
    }
    if (key !== "learnnovas-cloud-v1:welcome-seen") return true;
    assert.equal(text, "1", "Only the local first-visit acknowledgment is added");
    return false;
  }).sort().map(([key,text]) => {
    if (key === "vokabelkarten-release-seen-v1") {
      assert.equal(text, app.run("releaseRevision"), "Release acknowledgment matches the current notes");
      return [key,"acknowledged current revision"];
    }
    try { return [key,withoutContext(JSON.parse(text))]; } catch (_) { return [key,text]; }
  });
  assert.deepEqual(storage(after), storage(before), "Existing stored fields: " + label);
  assert.deepEqual(withoutContext(value(after, "({parent:getBackTarget()?.id||null,trail:utilityReturnTrail.map(screen=>screen.id),resume:resumableExercise})")),
    value(before, "({parent:getBackTarget()?.id||null,trail:utilityReturnTrail.map(screen=>screen.id),resume:resumableExercise})"), "Navigation/resume: " + label);
}
async function run() {
  const zip = await JSZip.loadAsync(fs.readFileSync(checkpoint), { checkCRC32: true }), beforeHtml = await zip.file("outputs/index.html").async("string");
  const html = fs.readFileSync("outputs/index.html", "utf8"), sources = loadSources(process.cwd());
  let checks = 0, comparisons = 0;
  async function check(name, action) { await action(); checks++; console.log("PASS " + name); }
  function pair(display = "browser", seed = new Map(), blocked = false) {
    return [deterministicApp(beforeHtml, new Map(seed), display, blocked), deterministicApp(html, new Map(seed), display, blocked)];
  }
  function compare(apps, label) { same(...apps, label); comparisons++; }
  function step(apps, code, label = code) { apps.forEach(app => app.run(code)); compare(apps, label); }
  async function click(apps, id) { for (const app of apps) await app.get(id).click(); compare(apps, "Click " + id); }
  async function finish(apps) {
    let guard = 0;
    while (apps[0].run("currentScreen === quizScreen")) {
      assert.ok(guard++ < 100, "Lesson must terminate");
      step(apps, apps[0].run("learningMode") === "write"
        ? 'typedAnswer.value=queue[queueIndex].english; submitTypedAnswer({preventDefault(){}}); submitTypedAnswer({preventDefault(){}});'
        : "rateCard(true);", "Correct answer");
    }
    assert.equal(apps[0].run("currentScreen.id"), "finishScreen");
  }

  await check("Domain modules execute without any DOM, browser, storage or application-controller globals", () => {
    const modules = ["learning-rules", "answer-rules", "progress-codec", "navigation-rules", "vocabulary-catalog"];
    for (const name of modules) assert.ok(!/\b(?:document|window|navigator|localStorage|appStorage|progressStore|showScreen|saveProgress|renderDashboard)\b/.test(sources.appModules[name]), name);
    const context = vm.createContext(Object.create(null));
    vm.runInContext(modules.map(name => sources.appModules[name]).join("\n"), context);
    const groups = schoolData(html).groups;
    context.fixtureGroups = groups;
    const result = JSON.parse(vm.runInContext(`JSON.stringify((()=>{
      const rules=createLearningRules({successTarget:2,isCustomCard:card=>card.id.startsWith('custom-word-'),random:()=>0});
      const cards=[{id:'custom-word-a',english:'apple',german:'Apfel'},{id:'custom-word-b',english:'pear',german:'Birne'}];
      const state={difficulty:new Map()};rules.start(state,cards,'all','original');
      const frame=rules.ratingFrame(state,null,null,{typedValue:'',typedEvaluation:null,typedSolutionShown:false});
      rules.advance(state,cards[0],false);rules.advance(state,cards[1],true);rules.repeatWrong(state,'original');
      const repeated=state.queue.map(card=>card.id);rules.restoreRound(state,frame);rules.restoreDifficulty(state,cards[0].id,frame);
      const codec=createProgressCodec({catalog:new Map(cards.map(card=>[card.id,card])),isCustomCard:card=>card.id.startsWith('custom-word-'),validCount:rules.validCount,correctSessionStreak:rules.correctSessionStreak});
      return {order:state.studyCards.map(card=>card.id),repeated,undo:state.queueIndex,wrong:state.wrongThisRound.length,
        sameRound:state.queue===frame.queue,empty:codec.readProgressCards([]),answer:createAnswerRules(fixtureGroups).isAnswerCorrect('notice','to notice sth.'),
        parent:createNavigationRules().backTarget({current:'quizScreen',parent:'modeScreen'})};
    })())`, context));
    assert.deepEqual(result, {order:["custom-word-a","custom-word-b"],repeated:["custom-word-a"],undo:0,wrong:0,sameRound:true,empty:[],answer:true,parent:"modeScreen"});
  });

  await check("Every school vocabulary answer keeps the previous normalization and acceptance rules", async () => {
    const original = deterministicApp(beforeHtml);
    const modern = vm.createContext({ groups: schoolData(html).groups });
    vm.runInContext(sources.appModules["answer-rules"] + "\nconst checker=createAnswerRules(groups);", modern);
    let checked = 0;
    for (const group of schoolData(beforeHtml).groups) for (const card of group.entries) {
      for (const answer of [card.english, card.english.replace(/\b(?:sth\.|sb\.)/g,""), "zzzz unrelated answer"]) {
        const args = JSON.stringify(answer) + "," + JSON.stringify(card.english);
        assert.equal(vm.runInContext("checker.isAnswerCorrect(" + args + ")", modern), original.run("isAnswerCorrect(" + args + ")"), card.id + ": " + answer);
        checked++;
      }
    }
    assert.equal(checked, 10296);
  });

  await check("Composition has one state port; domain and views do not own or write browser data", () => {
    const apps = pair();
    step(apps, 'learningMode="cards"; chooseLearningMode(groups[0].entries.slice(0,3)); startSession(availableCards,"all");');
    assert.equal(apps[1].run("learningSessionState.queue === queue && learningSessionState.difficulty === difficulty && learningSessionState.ratingHistory === ratingHistory"), true);
    apps[1].run("learningSessionState.queueIndex=2"); assert.equal(apps[1].run("queueIndex"), 2);
    apps[1].run("queueIndex=0"); assert.equal(apps[1].run("learningSessionState.queueIndex"), 0);
    for (const name of ["quiz-view","completion-view","navigation-view","screen-view","writing-view"])
      assert.ok(!/\b(?:appStorage|localStorage|progressStore|saveProgress|startSession|chooseLearningMode|showScreen)\b/.test(sources.appModules[name]), name + " owns no persistence or navigation");
  });

  await check("School flashcards, wrong-answer rounds, Undo across rounds and repeating the exact difficult subset match", async () => {
    const apps = pair(); compare(apps, "Initial screen");
    step(apps, 'selectedGrades.add(1); selectedGroups.add(groups[0].id); updateGradeView(); chooseLearningMode(groups[0].entries.slice(0,4)); startModeSession("cards");');
    step(apps, "revealAnswer(); rateCard(false);"); step(apps, "rateCard(true);"); step(apps, "revealAnswer(); rateCard(false);"); step(apps, "rateCard(true);");
    step(apps, "revealAnswer(); rateCard(false);"); step(apps, "undoLastRating();");
    await finish(apps);
    step(apps, "undoLastRating();"); await finish(apps);
    for (const app of apps) await app.get("hardPracticeActions").children[0].click(); compare(apps, "Practice difficult words");
    const subset = value(apps[0], "studyCards.map(card=>card.id)"); assert.equal(subset.length, 2);
    await finish(apps); await click(apps, "repeatAgainButton");
    assert.deepEqual(value(apps[1], "studyCards.map(card=>card.id)"), subset);
    await finish(apps);
  });

  await check("Writing mode keeps drafts, checks, shown solutions and Undo identically before and after reload", async () => {
    let apps = pair();
    step(apps, 'chooseLearningMode(groups[1].entries.slice(0,3)); startModeSession("write"); typedAnswer.value="unfinished answer"; saveProgress();');
    apps = [deterministicApp(beforeHtml, apps[0].stored), deterministicApp(html, apps[1].stored)]; compare(apps, "Reopen with draft");
    step(apps, "resumeExercise();");
    step(apps, "showTypedSolution(); submitTypedAnswer({preventDefault(){}});");
    step(apps, "undoLastRating();");
    step(apps, "submitTypedAnswer({preventDefault(){}});");
    await finish(apps);
    step(apps, "undoLastRating();"); await finish(apps);
  });

  await check("Own lists save in the same order, work in both modes and remain usable after reopening", async () => {
    for (const mode of ["cards", "write"]) {
      let apps = pair();
      await click(apps,"englishSubjectButton"); await click(apps,"vocabularyButton"); await click(apps,"customVocabularyButton"); await click(apps,"newCustomListButton");
      for (const app of apps) { app.get("customListName").value="Meine Unit"; await app.get("customListName").dispatch("input"); }
      compare(apps,"Own list name");
      for (const app of apps) {
        const fields = app.get("customWordRows").querySelectorAll("input");
        fields[0].value="apple";await fields[0].dispatch("input");fields[1].value="Apfel";await fields[1].dispatch("input");
      }
      compare(apps,"Own draft"); await click(apps,"customSaveButton");
      step(apps,'chooseLearningMode(customStore.catalog()); startModeSession('+JSON.stringify(mode)+');');
      assert.equal(apps[1].run("studyOrder"), "original");
      if (mode === "cards") step(apps,"revealAnswer(); rateCard(false);");
      else step(apps,"showTypedSolution(); submitTypedAnswer({preventDefault(){}});");
      apps = [deterministicApp(beforeHtml, apps[0].stored), deterministicApp(html, apps[1].stored)]; compare(apps,"Reopen own list");
      step(apps,"resumeExercise();");await finish(apps);
    }
  });

  await check("Editing and deleting own lists retains archived cards, Undo, resume and exact repeat in both modes", async () => {
    for (const mode of ["cards", "write"]) {
      let apps = pair();
      step(apps, 'var archiveTestList=customStore.saveList({name:"Archivtest",grade:null,entries:[{english:"first",german:"erste"},{english:"second",german:"zweite"},{english:"third",german:"dritte"}]}); var archiveOldIds=archiveTestList.entries.map(card=>card.id); registerCustomVocabulary(); renderCustomLists(); startCustomList(archiveTestList.id); startModeSession(' + JSON.stringify(mode) + ');');
      const originalIds = value(apps[0], "archiveOldIds");
      if (mode === "cards") step(apps, "revealAnswer(); rateCard(false); revealAnswer(); saveProgress();");
      else step(apps, 'showTypedSolution(); submitTypedAnswer({preventDefault(){}}); typedAnswer.value="Noch nicht fertig"; saveProgress();');
      step(apps, 'archiveTestList=customStore.saveList({...archiveTestList,name:"Geändert",entries:[archiveTestList.entries[2],{...archiveTestList.entries[1],english:"new second"}]}); registerCustomVocabulary(); renderCustomLists(); deleteCustomList(archiveTestList.id); saveProgress();');
      assert.equal(apps[1].run("customStore.snapshot().archive.length"), 4);
      apps = [deterministicApp(beforeHtml, apps[0].stored), deterministicApp(html, apps[1].stored)];
      compare(apps, "Deleted list reload: " + mode);
      step(apps, "resumeExercise();", "Archived session resumes: " + mode);
      assert.deepEqual(value(apps[1], "studyCards.map(card=>card.id)"), originalIds);
      if (mode === "write") assert.equal(apps[1].get("typedAnswer").value, "Noch nicht fertig");
      step(apps, "undoLastRating();", "Historical Undo: " + mode);
      assert.equal(apps[1].run("queueIndex"), 0);
      await finish(apps);
      step(apps, "repeatCompletedSelection();", "Repeat deleted list selection: " + mode);
      assert.deepEqual(value(apps[1], "studyCards.map(card=>card.id)"), originalIds);
      assert.deepEqual(value(apps[1], "studyCards.map(card=>card.english)"), ["first", "second", "third"]);
    }
  });

  await check("Subject, school/custom, nested utility screens, update sheets and Back retain their routes and rendered controls", async () => {
    const apps = pair();
    const [before, after] = apps;
    for (const id of ["englishSubjectButton","vocabularyButton","schoolVocabularyButton","settingsButton"]) await click(apps,id);
    await after.get("settingsLearningGroup").click();
    assert.equal(after.run("currentScreen.id"), "settingsLearningScreen");
    for (const app of apps) {
      if (app === after) app.get("dashboardSettings").open = true;
      await app.get("dashboardButton").click();
      assert.equal(app.run("currentScreen.id"), "dashboardScreen");
      await app.get("backButton").click();
    }
    assert.equal(after.run("currentScreen.id"), "settingsLearningScreen");
    await after.get("backButton").click();
    assert.equal(before.run("currentScreen.id"), "settingsScreen");
    assert.equal(after.run("currentScreen.id"), "settingsScreen");
    await after.get("settingsHelpGroup").click();
    for (const app of apps) {
      if (app === after) app.get("updateSheetsSettings").open = true;
      await app.get("openNewsButton").click();
      assert.equal(app.run("currentScreen.id"), "newsScreen");
      await app.get("closeNewsButton").click();
    }
    assert.equal(after.run("currentScreen.id"), "settingsPrivacyScreen");
    await after.get("backButton").click();
    for (const id of ["backButton","backButton","customVocabularyButton","backButton","backButton","backButton"]) await click(apps,id);
    compare(apps,'All retained subject and utility routes');
    // The explicitly new German route saves its own screen metadata. Test it
    // separately rather than comparing that new history to the old placeholder.
    const german = deterministicApp(html);
    const lessonBefore = value(german, '({session:progressSnapshot().session,words:progressSnapshot().words,vocabulary:progressSnapshot().vocabulary,resume:resumableExercise})');
    await german.get('germanSubjectButton').click();
    assert.equal(german.run('currentScreen.id'),'germanScreen');
    await german.get('backButton').click();
    assert.equal(german.run('currentScreen.id'),'subjectScreen');
    assert.deepEqual(value(german, '({session:progressSnapshot().session,words:progressSnapshot().words,vocabulary:progressSnapshot().vocabulary,resume:resumableExercise})'),lessonBefore,'New German navigation retains all lesson data');
  });

  await check("Installed app display modes and blocked storage show the same UI and retain usable learning sessions", async () => {
    for (const display of ["standalone","fullscreen","minimal-ui","ios"]) {
      const apps = pair(display); compare(apps,display); assert.ok(apps[1].get("fullscreenSettingsButton").hidden);
      step(apps,'chooseLearningMode(groups[0].entries.slice(0,2)); startModeSession("cards"); rateCard(true);');
    }
    const apps = pair("browser",new Map(),true); compare(apps,"Blocked storage");
    step(apps,'chooseLearningMode(groups[0].entries.slice(0,2)); startModeSession("cards"); revealAnswer(); rateCard(false); undoLastRating();');
    await finish(apps);
    assert.equal(apps[1].stored.size,0);
  });

  await check("Mixed old/new tabs merge ratings and Undo without replacing either tab's current lesson", () => {
    const storage = new Map(), old = createApp(beforeHtml,storage), modern = createApp(html,storage);
    for (const app of [old,modern]) app.run('chooseLearningMode(groups[0].entries.slice(0,3)); startSession(availableCards,"all"); queue=studyCards.slice(); showCard();');
    old.run("rateCard(true)");modern.run("revealAnswer(); rateCard(false)");old.run("syncSharedWordProgress()");modern.run("syncSharedWordProgress()");
    for (const app of [old,modern]) assert.deepEqual(value(app,"({correct:wordProgress.get(studyCards[0].id).correct,incorrect:wordProgress.get(studyCards[0].id).incorrect,index:queueIndex})"),{correct:1,incorrect:1,index:1});
    old.run("undoLastRating()");modern.run("syncSharedWordProgress()");
    assert.equal(modern.run("wordProgress.get(studyCards[0].id).incorrect"),1);assert.equal(modern.run("wordProgress.get(studyCards[0].id).correct"),0);assert.equal(modern.run("queueIndex"),1);
    const reopened=createApp(html,storage);assert.equal(reopened.run("wordProgress.get(groups[0].entries[0].id).incorrect"),1);
  });

  assert.equal(renderMainSource(sources).match(/function createAnswerRules\(/g).length,1);
  console.log("Completed "+checks+" architecture checks, "+comparisons+" existing state/UI/storage comparisons (additive origin metadata excluded) and 10,296 answer comparisons. Tests use simulated DOM/storage, not a real phone or browser.");
}
if(require.main===module)run().catch(error=>{console.error(error);process.exitCode=1;});
