"use strict";
const fs = require("node:fs"), path = require("node:path"), vm = require("node:vm"), assert = require("node:assert/strict");
const JSZip = require("./build-dependencies.cjs").loadTool("jszip");
const { appFiles, loadSources, renderMainSource, renderApplication, readVersion } = require("./build-assembly.cjs");
const { buildDesign } = require("./build-design.cjs");
const { createApp } = require("./dom-harness.cjs");
const CHECKPOINT = "work/v30/fixtures/archive-compatibility.zip";

async function run() {
  const root = process.cwd(), sources = loadSources(root), clone = () => structuredClone(sources);
  const zip = await JSZip.loadAsync(fs.readFileSync(CHECKPOINT), { checkCRC32: true });
  const oldHtml = await zip.file("outputs/index.html").async("string");
  const oldVersion = JSON.parse(await zip.file("work/v30/build-config.json").async("string")).version;
  const options = { css: fs.readFileSync("work/v30/design.compiled.css", "utf8"),
    motion: fs.readFileSync("work/v30/motion.bundle.js", "utf8"), version: readVersion(root) };
  let count = 0;
  async function check(name, action) { await action(); count++; console.log("PASS " + name); }

  await check("Paper feature changes stay in explicit modules; unaffected modules and original styles are unchanged", async () => {
    const changed = new Set(["storage-access", "app-state", "dom-bindings", "services", "time-and-goals", "dashboard", "progress-codec", "progress-adapter", "progress-and-resume", "progress-view", "resume-controller", "navigation", "navigation-rules", "navigation-view", "screen-view", "school-selection", "fullscreen-and-navigation", "learning-session", "quiz-view", "events", "startup", "update-content", "update-sheets", "answer-rules", "writing-mode", "writing-view"]);
    const added = new Set(["irregular-catalog","irregular-rules","irregular-view","irregular-controller","grammar-cloud-rules", "grammar-cloud", "cloud-scheduler", "custom-import-rules", "custom-import", "paper-self-rules", "grammar-progress", "grammar-paper-rules", "grammar-paper-view", "grammar-paper-controller", "grammar-dom", "grammar-view", "grammar-controller", "grammar-catalog", "grammar-sentences", "grammar-rules", "subject-resume", "answer-feedback-view", "school-section-rules", "settings-view", "home-search-rules", "home-search", "geometry-catalog", "geometry-rules", "geometry-figure", "geometry-view", "geometry-controller", "rights-protection", "paper-rules", "paper-codec", "paper-controller", "paper-view", "error-context", "cloud-welcome", "cloud-controller", "cloud-transfer", "launch-flow",
      "math-dom", "math-rational", "math-algebra", "math-expressions", "math-generator", "math-view", "math-navigation", "math-controller", "math-theory-catalog", "math-theory-view", "math-theory-controller", "math-term-theory", "math-topic-registry", "math-hub-view", "math-hub", "pythagoras-catalog", "pythagoras-rules", "pythagoras-figure", "pythagoras-view", "pythagoras-controller", "prime-rules", "prime-view", "prime-controller", "prime-factor-catalog", "prime-factor-rules", "prime-factor-view", "prime-factor-controller", "spelling-case-catalog", "spelling-catalog", "spelling-rules", "spelling-progress-rules", "spelling-progress", "spelling-view", "spelling-controller"]);
    for (const name of ["learning-pack-rules", "learning-pack-store", "learning-pack-view", "learning-pack-session", "learning-pack-controller", "learning-area-registry", "learning-areas", "cloud-domain-validation", "cloud-account-controller"]) added.add(name);
    for(const name of ["abc-catalog","abc-rules","abc-view","abc-controller"])added.add(name);
    for(const name of ["subject-sections","accent-color-rules","accent-color-view","music-practice-rules","tracing-catalog","tracing-rules","tracing-guide-rules","tracing-view","tracing-controller"])added.add(name);
    added.add("practice-explanation");added.add("school-vocabulary-text");added.add("privacy-view");added.add("search-filters-view");
    for(const name of ["subject-settings-catalog","subject-settings-view","subject-settings-controller"])added.add(name);
    for(const name of ["subject-hub-catalog","subject-hubs","german-fixed-stages"])added.add(name);
    for(const name of ["music-rules","music-input-layout","music-figure","music-theory-catalog","music-view","music-controller"])added.add(name);
    for(const name of ["style-catalog","style-rules","style-theory-catalog","style-view","style-controller"])added.add(name);
    for(const name of ["word-class-catalog","word-class-rules","word-class-theory-catalog","word-class-view","word-class-controller"])added.add(name);
    assert.equal(sources.template, fs.readFileSync("work/v30/baseline.html", "utf8"));
    for (const [name, file] of Object.entries(appFiles)) {
      if (added.has(name)) { assert.ok(!zip.file("work/v30/app/" + file)); continue; }
      if (name === "animations") {
        // The approved motion redesign changes timing, press targets and entry
        // decoration. Keep the unrelated text/input/release behavior pinned.
        const original = await zip.file("work/v30/app/" + file).async("string");
        const current = sources.appModules[name];
        const fn = (text, name) => text.match(new RegExp('^    function ' + name + '\\([^]*?\\n    \\}', 'm'))?.[0];
        for (const unchanged of ['endPressFeedback','animateTyping','updateAnimatedText'])
          assert.equal(fn(current,unchanged),fn(original,unchanged),'Unchanged motion behavior: '+unchanged);
        const phoneFade = /      if \(usesPhoneMotion\(\)\) \{\r?\n        playMotion\(element, \[\{ opacity: \.35 \}, \{ opacity: 1 \}\], 260\);\r?\n        return;\r?\n      \}\r?\n/;
        assert.match(fn(current,'animateContent'), phoneFade, 'The mobile-only fade is explicit');
        assert.equal(fn(current,'animateContent').replace(phoneFade,''),fn(original,'animateContent'),'Unchanged desktop animation');
        const press = text => fn(text,'beginPressFeedback').replace('button, .set-option, .practice-option, .study-order-option, .math-toggle, .paper-answer-confirm, summary','button, .set-option, summary');
        assert.equal(press(current),press(original),'Only decorative press targets expand; pointer/release rules remain exact');
        for (const name of ['animateCard','animateRating']) {
          assert.match(fn(current,name), /#quizScreen \.study-card/);
          assert.doesNotMatch(fn(current,name), /transform|clipPath/, "Card feedback preserves its dimensions");
        }
        const playback = text => fn(text,'playMotion').replace('duration = 240','duration = 200').replace('      if (!element) return;\n','').replace('      return animation;\n','').replaceAll('cubic-bezier(.2, .9, .2, 1)','cubic-bezier(.2, .7, .3, 1)');
        assert.equal(playback(current),playback(original),'Cancellation, reduced motion and fallback stay exact');
        assert.equal(current.split('document.querySelector("#quizScreen .study-card")').length,3,'Both card feedback targets stay scoped away from paper mode');
        assert.ok(!/\b(?:appStorage|localStorage|wordProgress|rateCurrent|saveProgress)\b/.test(current),'Decorative motion cannot write learner state');
      } else if (name === "appearance") {
        const original = await zip.file("work/v30/app/" + file).async("string");
        // The approved palette hides unselected legacy swatches. Existing
        // contrast, accent actions and persistence stay pinned.
        const fn = (text, name) => text.match(new RegExp('^    function ' + name + '\\([^]*?\\n    \\}', 'm'))?.[0];
        for (const name of ['colorChannels','blendColor','designLuminance','designContrast','designReadableAccent'])
          assert.equal(fn(sources.appModules.appearance, name), fn(original, name), 'Unchanged appearance rule: ' + name);
        const swatchControl = text => fn(text, 'renderAccentOptions').replace(/swatch\.innerHTML = '[^\n]*';/, 'SWATCH_ICON;')
          .replace('        button.hidden = Boolean(option.legacyOnly && option.id !== selectedAccent);\n','');
        assert.equal(swatchControl(sources.appModules.appearance), swatchControl(original), 'Only the swatch icon and requested legacy visibility change');
        const accentPersistence = text => fn(text, 'applyAccent').slice(fn(text, 'applyAccent').indexOf('      if (persist || id === "teal")'))
          .replace(/updateAnimatedText\(accentStatus,[^]*?;/, 'STATUS;');
        assert.equal(accentPersistence(sources.appModules.appearance), accentPersistence(original), 'Existing accent save/failure path remains exact');
        const themePersistence = text => fn(text, 'setThemeMode').split('      document.getElementById("themeStatus")')[0]
          .replace(/^ {6}document\.getElementById\("darkModeToggle"\)\.checked = [^\n]+;\n/m, '')
          .replace(/^ {6}document\.querySelectorAll\("\[data-theme-mode\]"\)[\s\S]*?^ {6}\}\);\n/m, '');
        assert.equal(themePersistence(sources.appModules.appearance), themePersistence(original), 'Existing theme storage and applyAccent call remain exact');
      } else if (name === "learning-rules" || name === "completion") {
        const original = (await zip.file("work/v30/app/" + file).async("string")).replaceAll("\r\n", "\n");
        const current = sources.appModules[name].replaceAll("\r\n", "\n");
        const existing = name === "learning-rules" ? current
          .replace(/^ {6}function isLastWordRetry\b[\s\S]*?(?=^ {6}function advance\b)/m, "")
          .replace(/^ {10}const last = state\.ratingHistory\.at\(-1\), previous = state\.ratingHistory\.at\(-2\);\n {10}if \(!isLastWordRetry\(last, previous\)\) /m, "          ")
          .replace(", difficultCards, unfinishedLastWord });", ", difficultCards });")
          : current.replace(/^ {6}const unfinished = learningRules\.unfinishedLastWord\(learningSessionState\);\n {6}if \(unfinished\) renderUnfinishedVocabulary\(unfinished\);\n/m, "");
        assert.notEqual(current, existing, "The new final retry path is present");
        assert.equal(existing, original, "Other learning rules and completion paths remain exact");
      } else if (name === "completion-view") {
        const original = await zip.file("work/v30/app/" + file).async("string");
        // Only the approved decorative success/Undo glyphs change. Summary
        // branching, action callbacks, lists and all visible outcomes stay exact.
        const glyphs = text => text.replace(/finishIcon\.(?:textContent|innerHTML) = [^\n]+;/g, 'FINISH_SYMBOL;');
        const current = sources.appModules[name].replace(/const undoAction = makeAction\("Rückgängig", "secondary-button", actions\.undo\);\s*undoAction\.innerHTML = "[^\n]+";\s*finishUndoActions\.appendChild\(undoAction\);/, 'finishUndoActions.appendChild(makeAction("↶ Rückgängig", "secondary-button", actions.undo));');
        const priorView = current.replace(/^ {4}function renderUnfinishedVocabulary\(card\) \{\r?\n[^}]+^ {4}\}\r?\n\r?\n/m, "");
        assert.notEqual(priorView, current, "The unfinished vocabulary has a dedicated result message");
        const withoutDisclosure = priorView.replace(/^ {6}const difficult = hardList\.closest\("details"\);\r?\n {6}difficult\.open = false;\r?\n {6}difficult\.hidden = !summary\.missed\.length \|\| summary\.sessionMode === "focus";\r?\n/m, "");
        assert.notEqual(withoutDisclosure, priorView, "The difficult-word disclosure is reset and only shown when applicable");
        assert.equal(glyphs(withoutDisclosure).replaceAll("vocabularyText.german(card)","card.german"), glyphs(original), 'Existing result actions and text remain exact');
      } else if (name === "writing-view") {
        const original = (await zip.file("work/v30/app/" + file).async("string")).replaceAll("\r\n", "\n");
        const current = sources.appModules[name].replaceAll("\r\n", "\n");
        const boundary = "    function renderTypedFeedback";
        const feedback = text => text.slice(text.indexOf(boundary))
          .replace("      typedAnswer.blur();\n", "")
          .replace("      checkAnswerButton.focus({ preventScroll: true });\n", "");
        const verdictCall = '      renderAnswerVerdict(answerHint, wasCorrect ? "correct" : solutionShown ? "solution" : "incorrect");';
        const oldVerdict = original.split("\n").find(line => line.startsWith("      answerHint.textContent = wasCorrect ? "));
        assert.ok(oldVerdict, "Pinned legacy verdict expression is present");
        assert.equal(current.split(verdictCall).length, 2, "Exactly one approved shared verdict replaces the old text assignment");
        const fitCall = "      requestAnimationFrame(fitStudyCardText);\n";
        assert.equal(current.split(fitCall).length, 2, "Feedback checks content overflow exactly once");
        assert.equal(feedback(current.replace(verdictCall, oldVerdict).replace(fitCall, "")), feedback(original), "Outside verdict presentation, Weiter focus and card fitting, evaluation, readonly state, animation and rating stay exact");
        assert.equal(current.split("checkAnswerButton.focus({ preventScroll: true });").length, 2);
        const paperBoundary = "      const isPaper = ";
        const tinyClass='      document.body.classList.toggle("quiz-tiny-viewport", isQuiz && height < 280);\n';
        assert.equal(current.split(tinyClass).length,2,'One visual-height class supplies the tiny quiz layout');
        assert.equal(current.replace(tinyClass,'').slice(0, current.replace(tinyClass,'').indexOf(paperBoundary)), original.slice(0, original.indexOf("\n    }\n") + 1), "Original quiz viewport behavior stays unchanged outside the explicit tiny-height class");
      } else if (!changed.has(name)) assert.equal(sources.appModules[name], await zip.file("work/v30/app/" + file).async("string"), file);
    }
    assert.ok(fs.readFileSync("work/v30/design.css", "utf8").startsWith(fs.readFileSync("work/v30/fixtures/pre-paper-design.css", "utf8")), "Existing style rules preserved");
  });
  await check("Source modules contain complete statements and explicit domain/view contracts in the original strict script scope", () => {
    assert.equal(Object.keys(sources.appModules).length, Object.keys(appFiles).length);
    for (const name of ["learning-rules", "answer-rules", "progress-codec", "navigation-rules", "services", "quiz-view", "navigation-view", "completion-view"])
      assert.ok(Object.hasOwn(sources.appModules, name), "Missing architectural boundary " + name);
    for (const [name, text] of Object.entries(sources.appModules)) {
      new vm.Script(text, { filename: appFiles[name] });
      if (name !== "school-vocabulary") assert.ok(text.split("\n").length <= 450, "Oversized executable source: " + name);
      assert.ok(!/^\s*(?:import\s|export\s)/m.test(text), "No new browser module dependency: " + name);
    }
    assert.ok(renderMainSource(sources).startsWith('    "use strict";\n'));
    // Keep the pre-prime UI budget; bound the explicitly approved new screen separately.
    const nonVector=sources.template.replace(/<svg\b[^>]*data-symbol="[^\"]+"[^>]*>[^]*?<\/svg>/g,'<svg/>').replace(/class="([^"]*)"/g,(_,value)=>'class="'+value.split(' ').filter(name=>!['task-start','task-start-screen'].includes(name)).join(' ')+'"');
    const primeScreenMarkup=nonVector.match(/<section class="screen theory-screen prime-screen"[^]*?(?=<section class="screen theory-screen pythagoras-screen")/g)||[];
    const primeEntries=nonVector.match(/<button[^>]*id="prime(?:Theory|Tasks)Button"[^]*?<\/button>/g)||[];
    assert.equal(primeScreenMarkup.length,1);assert.equal(primeEntries.length,2);
    const primeMarkup=[...primeScreenMarkup,...primeEntries];
    assert.ok(primeMarkup.reduce((size,text)=>size+Buffer.byteLength(text),0)<3000,'Prime screen and entries remain below their 3 KB UI budget');
    const factorScreensMarkup=nonVector.match(/<section class="screen theory-screen factor-screen" id="factorScreen"[^]*?(?=<section class="screen math-screen" id="mathModeScreen")/g)||[];
    const factorEntries=nonVector.match(/<button[^>]*id="factor(?:Theory|Tasks)Button"[^]*?<\/button>/g)||[];
    assert.equal(factorScreensMarkup.length,1);assert.equal(factorEntries.length,2);
    const factorMarkup=[...factorScreensMarkup,...factorEntries];
    assert.ok(factorMarkup.reduce((size,text)=>size+Buffer.byteLength(text),0)<7000,'Prime factor screens and entries remain below their measured 7 KB UI budget');
    const spellingMarkup=nonVector.match(/<section class="screen spelling-screen german-screen"[^]*?(?=<section class="screen english-screen")/g)||[];
    assert.equal(spellingMarkup.length,1);assert.ok(Buffer.byteLength(spellingMarkup[0])<8500,'The complete German/spelling UI stays below its measured 8.5 KB budget; established UI budgets remain unchanged');
    const packScreens=nonVector.match(/<aside id="learningPackContext"[^]*?(?=<section class="screen local-topic-screen" id="germanFixedTopicScreen")/g)||[];
    const fixedStageMarkup=nonVector.match(/<section class="screen local-topic-screen" id="germanFixedTopicScreen"[^]*?(?=<section class="screen spelling-screen german-screen")/g)||[];
    assert.equal(fixedStageMarkup.length,1);
    assert.ok(Buffer.byteLength(fixedStageMarkup[0])<1000,"The German fixed-stage selection and explanation screens have a separate 1 KB budget");
    const packEntries=nonVector.match(/<button[^>]*id="learningPacksButton"[^]*?<\/button>/g)||[];
    assert.equal(packScreens.length,1);assert.equal(packEntries.length,1);
    const packMarkup=[...packScreens,...packEntries];
    assert.ok(packMarkup.reduce((size,text)=>size+Buffer.byteLength(text),0)<5500,'The package entry, context and four screens stay below their measured 5.5 KB UI budget');
    const loadingMarkup=nonVector.match(/  <div class="app-loading"[^]*?(?=  <main id="appContent")/g)||[];
    assert.equal(loadingMarkup.length,1);assert.doesNotMatch(nonVector,/id="vocabularyWheel"/);
    assert.ok(Buffer.byteLength(loadingMarkup[0])<2200,'Branded loader, no-JS text and early error guard remain bounded to 2.2 KB');
    const readingMarkup=[...(nonVector.match(/<button id="studyReadingButton"[^]*?<\/button>/g)||[]),...(nonVector.match(/<dialog id="studyReadingDialog"[^]*?<\/dialog>/g)||[])];
    assert.equal(readingMarkup.length,0,'The explicitly removed full-text button and separate dialog must not return');
    const musicMarkup=nonVector.match(/    <section class="screen local-topic-screen music-screen" id="musicScreen"[^]*?(?=    <section class="screen local-topic-screen tracing-screen(?: task-start-screen)?" id="tracingSettingsScreen")/g)||[];
    const musicEntry=nonVector.match(/      <section class="subject-group" id="minorSubjects"[^]*?<\/section>/g)||[];
    assert.equal(musicMarkup.length,1);assert.equal(musicEntry.length,1);
    const musicPreferences=[...(musicMarkup[0].match(/<div id="music(?:Naming|Input)Choices"[^]*?<\/div>/g)||[]),...(musicMarkup[0].match(/<div class="word-class-formats music-accidentals"[^]*?<\/div>/g)||[])];
    const pianoLabels=musicMarkup[0].match(/<label id="musicPianoLabelOption"[^]*?<\/label>/g)||[];assert.equal(pianoLabels.length,1);assert.ok(Buffer.byteLength(pianoLabels[0])<250,'Optional piano-label control stays below 250 bytes');
    const stripChoiceBoxes=text=>text.replace(/<span class="music-choice-box"[^]*?<\/span>/g,'').replaceAll(' practice-option music-choice','').replace(/<button id="musicClefNextButton"[^]*?<\/button>/g,'').replace(/<span class="music-choice-copy">(<strong>[^]*?<\/strong><span>[^]*?<\/span>)<\/span>/g,'$1').replaceAll(' music-setup-screen','').replaceAll(' task-start-screen','').replaceAll(' task-start','');
    const preferenceNotes=musicMarkup[0].match(/<p class="geometry-note">(?:Stammtöne|Die Oktavlage)[^]*?<\/p>/g)||[];
    assert.equal(musicPreferences.length,3);assert.equal(preferenceNotes.length,0,'Both redundant music setup notes were removed');
    assert.ok(musicPreferences.reduce((size,text)=>size+Buffer.byteLength(stripChoiceBoxes(text)),0)<1500,'Existing preference controls retain their 1.5 KB budget apart from the requested choice boxes');
    const setupPages=musicMarkup[0].match(/<section[^>]+id="music(?:Naming|Input|Accidental|Level)SettingsScreen"[^]*?<\/section>/g)||[];assert.equal(setupPages.length,4);
    let musicCore=musicMarkup[0];
    for(const page of setupPages){assert.match(page,/hidden[^>]*data-legacy-music-step="true"><\/section>$/,'Old route IDs remain hidden empty compatibility shells');musicCore=musicCore.replace(page,'');}
    const oldNext=musicCore.match(/<button id="music(?:Clef|Naming|Input|Accidental)NextButton"[^]*?<\/button>/g)||[];assert.equal(oldNext.length,4);for(const control of oldNext){assert.match(control,/hidden/);musicCore=musicCore.replace(control,'');}
    const menuHeadings=musicCore.match(/<h2 id="music(?:Naming|Input|Accidental|Level)SettingsTitle"[^]*?<\/h2>/g)||[];assert.equal(menuHeadings.length,4);for(const heading of menuHeadings)musicCore=musicCore.replace(heading,'');
    const wizardBytes=Buffer.byteLength(musicMarkup[0])-Buffer.byteLength(stripChoiceBoxes(musicCore));assert.ok(wizardBytes>0&&wizardBytes<3000,'Retained legacy route IDs/actions, menu section headings and nine choice boxes keep the existing separate 3 KB allowance');
    for(const preference of [...musicPreferences,...preferenceNotes])musicCore=musicCore.replace(preference,'');musicCore=stripChoiceBoxes(musicCore.replace(pianoLabels[0],''));
    assert.ok(Buffer.byteLength(musicCore)<6500,'Established music UI retains its 6.5 KB budget outside explicit new wizard scaffolding/preferences');
    assert.ok(Buffer.byteLength(musicMarkup[0])<11000,'Existing 8 KB music UI plus separately bounded 3 KB setup extension');
    const withoutDisclosure=markup=>markup.replace(/<h2 id="(major|minor)SubjectsTitle">[^]*?<\/h2>/g,(_all,key)=>'<h2 id="'+key+'SubjectsTitle">'+(key==='major'?'Hauptfächer':'Nebenfächer')+'</h2>');
    assert.ok(Buffer.byteLength(withoutDisclosure(musicEntry[0]))<1000,'Existing subject group keeps its 1 KB budget after excluding its separately tested disclosure');
    assert.ok(Buffer.byteLength(musicEntry[0])<1300,'Subject disclosure and music entry remain bounded together');
    const tracingMarkup=nonVector.match(/    <section class="screen local-topic-screen tracing-screen" id="tracingSettingsScreen"[^]*?(?=    <aside id="learningPackContext")/g)||[];
    assert.equal(tracingMarkup.length,1);
    const tracingRepeat=tracingMarkup[0].match(/<label id="tracingRepetitionChoice"[^]*?<\/label>/)?.[0];
    assert.ok(tracingRepeat && Buffer.byteLength(tracingRepeat)<500,'The letter repeat selector has a separate byte budget');
    assert.ok(Buffer.byteLength(tracingMarkup[0].replace(tracingRepeat,''))<3000,'Three shared tracing screens keep their existing 3 KB static UI budget');
    const accentDialog=nonVector.match(/<dialog id="accentColorDialog"[^]*?<\/dialog>/g)||[],accentButton=nonVector.match(/<button id="accentCustomButton"[^]*?<\/button>/g)||[];
    assert.equal(accentDialog.length,1);assert.equal(accentButton.length,1);assert.ok(Buffer.byteLength(accentDialog[0])+Buffer.byteLength(accentButton[0])<2000,'Color-wheel dialog and entry add less than 2 KB');
    const wordClassMarkup=nonVector.match(/    <section class="screen local-topic-screen german-topic-screen" id="wordClassScreen"[^]*?(?=    <section class="screen local-topic-screen music-screen" id="musicScreen")/g)||[];
    assert.equal(wordClassMarkup.length,1);
    const wordClassTheory=wordClassMarkup[0].match(/    <section[^>]*id="wordClassTheoryScreen"[^]*?(?=    <section[^>]*id="wordClassSettingsScreen")/g)||[];
    const wordClassTheoryEntry=wordClassMarkup[0].match(/<button[^>]*id="wordClassTheoryButton"[^]*?<\/button>/g)||[];
    assert.equal(wordClassTheory.length,1);assert.equal(wordClassTheoryEntry.length,1);
    assert.ok(Buffer.byteLength(wordClassTheory[0])+Buffer.byteLength(wordClassTheoryEntry[0])<850,'Theory wrapper/endaction/entry stay within a separate 850 byte UI budget');
    assert.ok(Buffer.byteLength([...wordClassTheory,...wordClassTheoryEntry].reduce((markup,text)=>markup.replace(text,''),wordClassMarkup[0]))<5000,'Existing four word-class screens keep their 5 KB UI budget');
    const styleMarkup=nonVector.match(/    <section[^>]*id="styleScreen"[^]*?(?=    <section[^>]*id="wordClassScreen")/g)||[];
    const styleEntry=nonVector.match(/<button[^>]*id="germanStyleButton"[^]*?<\/button>/g)||[];
    assert.equal(styleMarkup.length,1);assert.equal(styleEntry.length,1);assert.ok(Buffer.byteLength(styleMarkup[0])+Buffer.byteLength(styleEntry[0])<6000,'Five new style screens stay below 6 KB');
    const abcMarkup=nonVector.match(/    <section[^>]*id="abcScreen"[^]*?(?=    <section[^>]*id="styleScreen")/g)||[];
    assert.equal(abcMarkup.length,1);assert.ok(Buffer.byteLength(abcMarkup[0])<5000,"Five ABC screens remain below 5 KB");
    const subjectPages=nonVector.match(/    <section class="screen subject-settings-screen"[^]*?(?=    <section class="screen" id="dashboardScreen")/g)||[],subjectEntry=nonVector.match(/<button[^>]*id="settingsSubjectsGroup"[^>]*>[^]*?<\/button>/g)||[];
    const subjectCategory=nonVector.match(/<section[^>]*id="settingsSubjectsScreen"[^>]*?>[^]*?<\/section>/g)||[];
    assert.equal(subjectPages.length,1);assert.equal(subjectEntry.length,1);assert.equal(subjectCategory.length,1);
    assert.ok(Buffer.byteLength(subjectPages[0]+subjectEntry[0]+subjectCategory[0])<3500,"Subject settings pages and category entry retain the 3.5 KB limit");
    const hubPages=nonVector.match(/    <section class="screen local-topic-screen subject-hub-screen[^"]*"[^]*?<\/section>/g)||[];
    assert.equal(hubPages.length,6);assert.ok(Buffer.byteLength(hubPages.join(''))<3000,'Six simple subject hub shells remain below 3 KB, separately from existing UI');
    for(const subject of ['english','german','music'])for(const kind of ['Theory','Tasks'])assert.ok(hubPages.some(page=>page.includes('id="'+subject+kind+'HubScreen"')&&page.includes('data-back-target="'+subject+'Screen"')));
    const irregularMarkup=nonVector.match(/    <section class="screen local-topic-screen irregular-screen"[^]*?<\/section>/g)||[];
    assert.equal(irregularMarkup.length,4);
    const irregularEditor=irregularMarkup.find(page=>page.includes('id="irregularListEditor"'));
    const irregularImport=irregularEditor?.match(/<details [^>]*id="irregularAIEntry"[^>]*>[^]*?(?=<details [^>]*id="irregularKeyboardEntry")/)?.[0];
    assert.ok(irregularImport && Buffer.byteLength(irregularImport)<2400,'Verb text import has its own UI budget');
    assert.ok(Buffer.byteLength(irregularMarkup.join('').replace(irregularImport,''))<5500,'The established irregular table screens retain their 5.5 KB budget');
    const explanationMarkup=nonVector.match(/<button[^>]+id="practiceExplanationButton"[^]*?<\/button>|<section[^>]+id="practiceExplanationScreen"[^]*?<\/section>/g)||[];
    assert.equal(explanationMarkup.length,2);
    assert.ok(Buffer.byteLength(explanationMarkup.join(""))<850);
    const privacyMarkup=nonVector.match(/^ {6}<details class="settings-card" id="privacySettings"[^]*?<\/details>\r?\n|^ {2}<aside id="privacyBanner"[^]*?<\/aside>\r?\n/gm)||[];
    assert.equal(privacyMarkup.length,2,'Privacy settings and optional banner are present');
    assert.ok(Buffer.byteLength(privacyMarkup.join(''))<2500,'Privacy UI retains a separate 2.5 KB limit');
    const homeSearchMarkup = [
      ...nonVector.matchAll(/<form\b[^>]*\bid="homeSearchForm"[^>]*>[\s\S]*?<\/form>/g),
      ...nonVector.matchAll(/<section\b[^>]*\bid="homeSearchResults"[^>]*>[\s\S]*?<\/section>/g)
    ].map(match => match[0]);
    assert.equal(homeSearchMarkup.length, 2, "The home search form and results are both present");
    assert.ok(Buffer.byteLength(homeSearchMarkup.join("")) < 1000, "Home search has a separate 1 KB limit");
    const newSettingsControls = [
      ...nonVector.matchAll(/<button[^>]*id="settings(?:Appearance|Learning|Help)Group"[^>]*>[^]*?<\/button>/g),
      ...nonVector.matchAll(/<section[^>]*id="settings(?:Appearance|Learning|Privacy)Screen"[^>]*>\s*<div class="intro"><h1[^>]*>[^]*?<\/h1><\/div>/g),
      ...nonVector.matchAll(/<div[^>]*id="settingsSearchResults"[^>]*><\/div>/g)
    ].map(match=>match[0]);
    assert.equal(newSettingsControls.length,7,"The three added settings pages and search results have bounded structural overhead");
    assert.ok(Buffer.byteLength(newSettingsControls.join(""))<2000,"New settings navigation markup stays below 2 KB");

    const sidebarMarkup = [
      ...nonVector.matchAll(/<button[^>]*id="siteNavigationToggle"[^>]*>[^]*?<\/button>/g),
      ...nonVector.matchAll(/<nav[^>]*id="siteSidebar"[^>]*>[^]*?<\/nav>/g),
      ...nonVector.matchAll(/<div[^>]*id="siteSidebarShade"[^>]*><\/div>/g),
      ...nonVector.matchAll(/<section[^>]*id="profileScreen"[^>]*>\s*<div class="intro"><h1[^>]*>[^]*?<\/h1><\/div>\s*<p class="profile-local">[^]*?<\/p>/g)
    ].map(match => match[0]);
    assert.equal(sidebarMarkup.length, 4, "Sidebar toggle, drawer, shade and profile introduction are present");
    assert.ok(Buffer.byteLength(sidebarMarkup.join("")) < 3700, "Sidebar and profile navigation have a separate 3.7 KB limit");
    const existingMarkup = nonVector.replace('<h2 id="settingsHelpTitle">Datenschutz &amp; Cookies</h2>','<h2 id="settingsHelpTitle">Datenschutz</h2>')
      .replace(/^\{\{build:privacy-(?:catalog|consent)\}\}\r?\n/gm,"");
    const established=withoutDisclosure([...privacyMarkup,...homeSearchMarkup,...sidebarMarkup,...irregularMarkup,...hubPages,...subjectPages,...subjectEntry,...subjectCategory,...newSettingsControls,...abcMarkup,...styleMarkup,...primeMarkup,...factorMarkup,...spellingMarkup,...packMarkup,...fixedStageMarkup,...loadingMarkup,...explanationMarkup,...readingMarkup,...musicMarkup,...musicEntry,...tracingMarkup,...accentDialog,...accentButton,...wordClassMarkup,...styleEntry].reduce((html,text)=>html.replace(text,''),existingMarkup));
    assert.ok(Buffer.byteLength(established)<86000,'Existing non-vector UI keeps its original budget; vectors are separately pinned and tested');
    assert.ok(!sources.template.includes("    const rawGroups = "));
    assert.equal((sources.template.match(/\{\{build:app-script\}\}/g) || []).length, 1);
  });
  await check("Actual loaded modules preserve all existing DOM listeners, shared storage keys, initial state and saved bytes", () => {
    const firstStorage = new Map([["vokabelkarten-theme-v1", "dark"], ["vokabelkarten-accent", "blue"]]);
    const secondStorage = new Map(firstStorage), before = createApp(oldHtml, firstStorage);
    const after = createApp(renderApplication(sources, options), secondStorage);
    const summary = app => JSON.parse(app.run('JSON.stringify({ current: currentScreen.id, mode: learningMode, theme: themeMode, accent: selectedAccent, words: Array.from(wordProgress), groupIds: groups.map(g=>g.id), cards: cardCatalog.size })'));
    assert.deepEqual(summary(after), summary(before));
    assert.equal(secondStorage.get("learnnovas-cloud-v1:welcome-seen"), "1");
    assert.deepEqual(Array.from(secondStorage).filter(([key]) => key !== "learnnovas-cloud-v1:welcome-seen"), Array.from(firstStorage));
    for (const element of before.document.querySelectorAll("[id]")) {
      const id = element.id, current = after.get(id);
      if (element.closest('.custom-photo-section')) { assert.equal(Boolean(current),false,'Own-list photo UI is archived; shared grammar OCR remains independently covered: '+id); continue; }
      if (id === "grammarAvailability") { assert.equal(current,null,"Grammar is now implemented; new grammar suites cover its routes"); continue; }
      if (id === "fullscreenButton") { assert.equal(current, null, "Fullscreen now uses only its Settings control"); continue; }
      if (id === "homeNewsButton") { assert.equal(current, null, "Update Sheets now use only their Settings entry"); continue; }
      if (id === "offlineFileDownload") { assert.equal(current, null, "Settings offer Chrome installation without an HTML download"); continue; }
      assert.ok(current, "Missing DOM reference " + id);
      const listeners = Object.fromEntries(Object.entries(current.listeners).map(([event, handlers]) => [event, handlers.length]));
      if (id === "writingForm") {
        for (const event of ["keyup", "compositionstart", "compositionend"]) { assert.equal(listeners[event], 1); delete listeners[event]; }
      }
      if (id === "checkAnswerButton") { assert.equal(listeners.keydown, 1); delete listeners.keydown; }
      if (id === "customListGrade") { assert.equal(listeners.keydown, 1,"Enter opens the input choices after the class number");delete listeners.keydown; }
      if (id === "settingsButton") { assert.equal(listeners.click,2,'One original Settings action and one accepted-navigation subject-scope reset');listeners.click--; }
      assert.deepEqual(listeners,
        Object.fromEntries(Object.entries(element.listeners).map(([event, handlers]) => [event, handlers.length])), "Event registration changed: " + id);
    }
  });
  await check("A direct module edit is propagated once without changing other modules", () => {
    const changed = clone(); changed.appModules.animations += "\n    function moduleFixtureFunction() { return 7; }\n";
    const html = renderApplication(changed, options), app = createApp(html);
    assert.equal(app.run("moduleFixtureFunction()"), 7);
    assert.equal(html.split("function moduleFixtureFunction").length, 2);
    for (const name of Object.keys(appFiles)) if (name !== "animations") assert.equal(changed.appModules[name], sources.appModules[name]);
  });
  await check("Missing, empty and invalid module sources fail instead of creating a partial application", () => {
    for (const value of [undefined, "", " \n ", "const broken = ;"]) {
      const changed = clone(); changed.appModules["progress-and-resume"] = value;
      assert.throws(() => renderMainSource(changed), /missing or empty|Unexpected token/);
    }
    const changed = clone(); delete changed.appModules["startup"];
    assert.throws(() => renderMainSource(changed), /missing or empty/);
  });
  await check("Unknown, omitted and duplicate application slots are rejected in the assembly entry", () => {
    for (const edit of [text => text + "{{build:unknown}}", text => text + "{{build:startup}}",
      text => text.replace("{{build:startup}}", "")]) {
      const changed = clone(); changed.appTemplate = edit(changed.appTemplate);
      assert.throws(() => renderMainSource(changed), /slot/);
    }
  });
  await check("Conflicting declarations across individually valid files fail the combined-script syntax guard", () => {
    const changed = clone(); changed.appModules["app-state"] += "\n    const appStorage = null;\n";
    new vm.Script(changed.appModules["app-state"]);
    assert.throws(() => renderMainSource(changed), /already been declared/);
  });
  await check("A real build with a missing module leaves all previous output files intact", async () => {
    const fixture = require("./test-workspace.cjs").createTestWorkspace("missing-module");
    fs.writeFileSync(path.join(fixture, "main.template.js"), sources.appTemplate);
    const outputDirectory = path.join(fixture, "output"); fs.mkdirSync(outputDirectory);
    for (const file of ["index.html", "motion.bundle.js", "design.compiled.css"]) fs.writeFileSync(path.join(outputDirectory, file), "keep-" + file);
    await assert.rejects(buildDesign({ root, appDirectory: fixture, outputDirectory, compiledDirectory: outputDirectory }), /ENOENT/);
    assert.equal(fs.readdirSync(outputDirectory).length, 3);
    for (const file of fs.readdirSync(outputDirectory)) assert.equal(fs.readFileSync(path.join(outputDirectory, file), "utf8"), "keep-" + file);
  });
  console.log("Completed " + count + " module-boundary, UI-preservation and integration checks; no real browser data accessed.");
}
if (require.main === module) run().catch(error => { console.error(error); process.exitCode = 1; });
