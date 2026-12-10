"use strict";
const fs = require("node:fs"), assert = require("node:assert/strict");
const { createApp } = require("./dom-harness.cjs");
const { compileDesign } = require("./build-design.cjs");
let app, count = 0;
async function check(name, action) { await action(); count++; console.log("PASS " + name); }
const screen = app => app.run("currentScreen.id");
async function openMath(app, mode = "integer", difficulty = "easy", negative = false, letters = false, numeric = "integer", positive = true) {
  await app.get("mathSubjectButton").click(); assert.equal(screen(app), "mathScreen");
  await app.get("mathTasksButton").click(); assert.equal(screen(app), "mathTasksScreen");
  await app.get("mentalArithmeticButton").click(); assert.equal(screen(app), "mathModeScreen");
  const modeButton = app.get("mathModeChoices").querySelector('[data-math-mode="' + mode + '"]');
  await modeButton.click(); assert.equal(screen(app), "mathSettingsScreen");
  app.get("mathPositive").checked = positive;
  app.get("mathNegative").checked = negative; app.get("mathLetters").checked = letters;
  app.get("mathNumericOptions").querySelectorAll("input").forEach(input => { input.checked = input.value === numeric; });
  await app.get("mathSettingsForm").dispatch("submit"); assert.equal(screen(app), "mathDifficultyScreen");
  await app.get("mathDifficultyChoices").querySelector('[data-math-difficulty="' + difficulty + '"]').click();
  if (!app.get("mathHelpDialog").hidden) await app.get("mathHelpContinue").click();
  assert.equal(screen(app), "mathPracticeScreen");
}
function historyFixture(native, context, window) {
  const stack = [null]; let index = 0;
  const history = { get state() { return stack[index]; }, get length() { return stack.length; },
    replaceState(state) { stack[index] = structuredClone(state); },
    pushState(state) { stack.splice(index + 1); stack.push(structuredClone(state)); index++; },
    go(delta) { const next = index + delta; if (next < 0 || next >= stack.length) return; index = next; app.dispatchWindow("popstate", { state: stack[index] }); },
    back() { this.go(-1); }, forward() { this.go(1); }
  };
  window.history = history;
  // Keyboard dimensions are simulated. A real-device check remains separate.
  window.visualViewport = { height: 390, offsetTop: 0, addEventListener() {} };
  context.navigator.onLine = false;
}
async function run() {
  const { html, css } = await compileDesign();
  await check("Terme has its own entry and always grades algebraic expressions", async () => {
    const instance=createApp(html,new Map(),"browser");
    await openMath(instance,"terms","easy",true,false,"fraction");
    assert.equal(instance.run("mathSession.settings.mode"),"terms");
    assert.equal(instance.run("mathSession.settings.letters"),true);
    assert.equal(instance.run("mathSession.settings.numeric"),"fraction");
    assert.equal(instance.get("mathLetters").disabled,true);
    assert.equal(instance.get("mathNumericOptions").hidden,false);
    assert.match(instance.run("mathSession.task.key"),/[abxy]/);
    instance.get("mathAnswer").value=instance.run("mathSession.task.answer");
    await instance.get("mathAnswerForm").dispatch("submit");
    assert.equal(instance.run("mathSession.correct"),1);
    assert.equal(instance.run("mathConfig.letters"),false,"Other math modes keep their letter preference");
  });
  await check("Enter advances checked arithmetic from the exercise itself without skipping or intercepting controls", async () => {
    const instance = createApp(html);
    instance.run('mathHelpSeen=true;startMathExercise("easy")');
    const heading = instance.get("mathPracticeScreen").querySelector("h1"), input = instance.get("mathAnswer");
    const enter = (target, modifiers = {}) => instance.dispatchDocument("keydown", {
      key: "Enter", target, preventDefault() {}, ...modifiers
    });
    await enter(heading);
    assert.equal(instance.get("mathTaskNumber").textContent, "Aufgabe 1");
    assert.equal(instance.run("mathSession.feedback"), null);
    input.value = instance.run("mathSession.task.answer");
    await instance.get("mathAnswerForm").dispatch("submit");
    for (const modifiers of [{ repeat: true }, { isComposing: true }, { ctrlKey: true }, { defaultPrevented: true }])
      await enter(heading, modifiers);
    await enter(instance.get("mathEndButton"));
    assert.equal(instance.run("mathSession.feedback"), "correct");
    await enter(heading);
    assert.equal(instance.get("mathTaskNumber").textContent, "Aufgabe 2");
    assert.equal(instance.run("mathSession.feedback"), null);
    assert.equal(instance.run("mathSession.correct"), 1);
    assert.equal(input.value, "");
    assert.equal(instance.document.activeElement, input);
  });
  await check("Math pages use local sources, existing controls, accessible fields and scoped responsive styles", () => {
    for (const id of ["mathScreen","mathModeScreen","mathSettingsScreen","mathDifficultyScreen","mathPracticeScreen","mathFinishScreen"])
      assert.ok(html.includes('id="' + id + '"'));
    assert.ok(css.includes(".math-mode-grid"));assert.ok(css.includes(".math-expression"));assert.ok(css.includes("--math-viewport-height"));
    // Canonical is public metadata, not a fetched runtime dependency.
    const runtimeMarkup = html.replace('<link rel="canonical" href="https://learnsth.netlify.app/">', "");
    assert.ok(!/<(?:script|link)[^>]+(?:src|href)="https?:/.test(runtimeMarkup));
    assert.equal((html.match(/id="mathAnswer"/g)||[]).length,1);
  });
  await check("First-use fraction help precedes practice, supports cancellation and is remembered locally", async () => {
    const instance = createApp(html);
    if (instance.run("cloudWelcomeOpen")) instance.run("cloudWelcomeClose()");
    instance.run('openLearningScreen(mathDifficultyScreen); startMathExercise("hard");');
    assert.equal(screen(instance), "mathDifficultyScreen");
    assert.equal(instance.run("mathSession"), null);
    assert.equal(instance.get("mathHelpDialog").hidden, false);
    assert.ok(instance.get("mathHelpDialog").textContent.includes("3/4"));
    await instance.get("mathHelpDialog").dispatch("cancel");
    assert.equal(instance.get("mathHelpDialog").hidden, true);
    assert.equal(instance.stored.has("learnnovas-math-input-help-v1"), false);
    instance.run('startMathExercise("hard");');
    await instance.get("mathHelpContinue").click();
    assert.equal(screen(instance), "mathPracticeScreen");
    assert.equal(instance.stored.get("learnnovas-math-input-help-v1"), "1");
    assert.equal(instance.get("mathInputHint").closest("#mathPracticeScreen"), null);
    const reopened = createApp(html, instance.stored);
    reopened.run('startMathExercise("easy");');
    assert.equal(screen(reopened), "mathPracticeScreen");
    assert.equal(reopened.get("mathHelpDialog").hidden, true);
    reopened.run('openLearningScreen(mathSettingsScreen);');
    await reopened.get("mathHelpButton").click(); assert.equal(reopened.get("mathHelpDialog").hidden, false);
    await reopened.get("mathHelpContinue").click(); assert.equal(screen(reopened), "mathSettingsScreen");
  });
  await check("A failed onboarding write still starts practice and explains input again after reopening", async () => {
    const instance = createApp(html, new Map(), "browser", {configureStorage(raw, context, window) {
      Object.defineProperty(window, "localStorage", {get() {throw Error("blocked");}});
    }});
    instance.run('openLearningScreen(mathDifficultyScreen); startMathExercise("expert");');
    await instance.get("mathHelpContinue").click(); assert.equal(screen(instance), "mathPracticeScreen");
    instance.run('startMathExercise("easy");'); assert.equal(instance.get("mathHelpDialog").hidden, true);
    assert.equal(instance.stored.has("learnnovas-math-input-help-v1"), false);
  });
  await check("Compact viewport follows keyboard size and stays active through all math pages until leaving mathematics", async () => {
    const instance = createApp(html, new Map(), "browser", {configureStorage(raw, context, window) {
      window.visualViewport={height:390,offsetTop:12,addEventListener(){}};
    }});
    await openMath(instance, "fraction", "expert", true, true);
    assert.equal(instance.document.body.classList.contains("math-compact-active"), true);
    assert.equal(instance.document.body.classList.contains("math-keyboard-active"), true);
    assert.equal(instance.document.documentElement.style["--math-viewport-top"], "12px");
    const key = instance.run("mathSession.task.key");
    instance.get("mathAnswer").value = "3/4";
    await instance.get("mathAnswer").dispatch("input");
    instance.window.visualViewport.height = 300; instance.run("mathView.viewport()");
    assert.equal(instance.document.body.classList.contains("math-short-viewport"), true);
    assert.equal(instance.get("mathAnswer").value, "3/4");
    assert.equal(instance.run("mathSession.task.key"), key);
    instance.window.visualViewport.height = 390; instance.run("mathView.viewport()");
    assert.equal(instance.document.body.classList.contains("math-short-viewport"), false);
    await instance.get("mathEndButton").click();
    assert.equal(instance.document.body.classList.contains("math-compact-active"), true);
    assert.equal(instance.get("mathFinishDescription").hidden, true);
    assert.equal(instance.get("mathEndButton").textContent, "Auswerten");
    await instance.get("backButton").click(); assert.equal(screen(instance), "mathDifficultyScreen");
    assert.equal(instance.document.body.classList.contains("math-compact-active"), true);
    await instance.get("backButton").click();
    assert.equal(screen(instance), "mathSettingsScreen");
    assert.equal(instance.document.body.classList.contains("math-compact-active"), true);
    await instance.get("backButton").click(); assert.equal(screen(instance), "mathModeScreen");
    assert.equal(instance.document.body.classList.contains("math-compact-active"), true);
    await instance.get("backButton").click(); assert.equal(screen(instance), "mathTasksScreen");
    assert.equal(instance.document.body.classList.contains("math-compact-active"), false);
    await instance.get("backButton").click(); assert.equal(screen(instance), "mathScreen");
    assert.equal(instance.document.body.classList.contains("math-compact-active"), true);
    await instance.get("backButton").click(); assert.equal(screen(instance), "subjectScreen");
    assert.equal(instance.document.body.classList.contains("math-compact-active"), false);
    assert.equal(instance.document.documentElement.style["--math-viewport-height"], undefined);
  });
  await check("Mode and settings viewport changes preserve independent signs, letters and numeric choices", async () => {
    const listeners = {}, viewport = { width: 390, height: 650, scale: 1, offsetTop: 0,
      addEventListener(type, callback) { (listeners[type] ||= []).push(callback); } };
    const instance = createApp(html, new Map(), "browser", { configureStorage(raw, context, window) { window.visualViewport = viewport; } });
    if (instance.run("cloudWelcomeOpen")) instance.run("cloudWelcomeClose()");
    await instance.get("mathSubjectButton").click();
    await instance.get("mentalArithmeticButton").click();
    const body = instance.document.body, root = instance.document.documentElement;
    assert.equal(body.classList.contains("math-setup-active"), true);
    assert.equal(body.classList.contains("math-compact-active"), true);
    await instance.get("mathModeChoices").querySelector('[data-math-mode="klapustri"]').click();
    assert.equal(instance.get("mathPositive").closest("label").querySelector("strong").textContent, "Pluszahlen");
    const positive = instance.get("mathPositive"), negative = instance.get("mathNegative"), letters = instance.get("mathLetters");
    assert.equal(positive.getAttribute("type"), "checkbox"); assert.equal(negative.getAttribute("type"), "checkbox");
    assert.notEqual(positive.getAttribute("name"), negative.getAttribute("name"));
    assert.equal(letters.getAttribute("type"), "checkbox");
    assert.equal(new Set([positive, negative, letters].map(input=>input.closest("label"))).size, 3);
    positive.checked = false; negative.checked = true; letters.checked = true;
    instance.get("mathNumericOptions").querySelectorAll("input").forEach(input=>{ input.checked = input.value === "mixed"; });
    await instance.get("mathSettingsForm").dispatch("submit");
    await instance.get("backButton").click();
    const config = instance.run("JSON.stringify(mathConfig)"), saved = Array.from(instance.stored);
    for (const [width,height] of [[320,400],[390,650],[768,1024],[568,270]]) {
      Object.assign(viewport, { width, height, scale: 1 });
      for (const callback of listeners.resize) callback();
      assert.equal(root.style["--math-viewport-height"], height + "px");
      assert.equal(body.classList.contains("math-setup-short"), height < 480);
      assert.equal(body.classList.contains("math-setup-landscape"), width >= 480 && height < 400);
      assert.equal(positive.checked, false); assert.equal(negative.checked, true); assert.equal(letters.checked, true);
      assert.equal(instance.get("mathNumericOptions").querySelectorAll("input").find(input=>input.checked).value, "mixed");
      assert.equal(instance.run("JSON.stringify(mathConfig)"), config);
      assert.deepEqual(Array.from(instance.stored), saved);
    }
    viewport.scale = 2; for (const callback of listeners.resize) callback();
    assert.equal(body.classList.contains("math-zoomed"), true, "Zoom retains accessible scrolling");
    await instance.get("settingsButton").click();
    for (const name of ["math-compact-active","math-setup-active","math-setup-short","math-setup-landscape","math-zoomed"]) assert.equal(body.classList.contains(name), false);
    assert.equal(root.style["--math-viewport-height"], undefined);
    await instance.get("backButton").click();
    assert.equal(screen(instance), "mathSettingsScreen");
    assert.equal(instance.run("JSON.stringify(mathConfig)"), config);
    assert.equal(positive.checked, false); assert.equal(negative.checked, true); assert.equal(letters.checked, true);
  });
  await check("Narrow expression layout preserves subtraction of a grouped sum and the task itself", () => {
    const instance=createApp(html), target=instance.get("mathTaskExpression");
    target.clientWidth=180;
    instance.run('var wrappingAST={kind:"binary",op:"-",left:{kind:"number",text:"123456789"},right:{kind:"binary",op:"+",left:{kind:"number",text:"1"},right:{kind:"number",text:"2"}}}; mathView.expression(document.getElementById("mathTaskExpression"),wrappingAST,true);');
    assert.ok(target.querySelector("mtable"), "Long expressions wrap at valid top-level operators");
    assert.ok(target.textContent.includes("−(1+2)"));
    assert.equal(instance.run("mathExpressions.evaluate(wrappingAST).get('0,0,0,0')?.n === 123456786n"), true);
  });
  await check("All modes and all settings start exercises, including fractional/mixed KlaPuStri and variables", async () => {
    for (const [mode,numeric] of [["integer","integer"],["fraction","integer"],["klapustri","integer"],["klapustri","fraction"],["klapustri","mixed"]]) {
      for (const letters of [false,true]) {
        const instance = createApp(html); if(instance.run("cloudWelcomeOpen")) instance.run("cloudWelcomeClose()");
        await openMath(instance,mode,"expert",true,letters,numeric);
        assert.equal(instance.run("mathSession.settings.mode"),mode);
        assert.equal(instance.run("mathSession.settings.numeric"),numeric);
        assert.equal(instance.run("mathSession.settings.letters"),letters);
        assert.equal(instance.get("mathNumericOptions").hidden,mode!=="klapustri");
        assert.equal(instance.get("mathLetterKeys").hidden,!letters);
        assert.equal(instance.get("mathAnswer").getAttribute("inputmode"),"text");
        assert.equal(instance.get("settingsButton").hidden,true);assert.equal(instance.get("dashboardButton").hidden,true);
        assert.equal(instance.run("isActiveLearningScreen()"),true);
        assert.equal(instance.document.activeElement.id,"mathAnswer");
        const kinds = [];
        function walk(element) { kinds.push(element.tagName); element.children.forEach(walk); }walk(instance.get("mathTaskExpression"));
        assert.ok(kinds.includes("MATH")); if(mode==="fraction"||mode==="klapustri"&&numeric!=="integer")assert.ok(kinds.includes("MFRAC"));
      }
    }
  });
  await check("Explicit Pluszahlen selection excludes negative operands and coefficients after changing from negative practice", async () => {
    for (const [mode,numeric] of [["integer","integer"],["fraction","integer"],["klapustri","integer"],["klapustri","fraction"],["klapustri","mixed"]]) {
      for (const letters of [false,true]) {
        const instance=createApp(html);
        if(instance.run("cloudWelcomeOpen")) instance.run("cloudWelcomeClose()");
        await openMath(instance,mode,"hard",true,letters,numeric);
        await instance.get("backButton").click(); await instance.get("backButton").click();
        assert.equal(screen(instance),"mathSettingsScreen");
        const positive=instance.get("mathPositive"), negative=instance.get("mathNegative");
        assert.equal(positive.getAttribute("type"),"checkbox"); assert.equal(negative.getAttribute("type"),"checkbox");
        assert.notEqual(positive.getAttribute("name"),negative.getAttribute("name"));
        assert.equal(positive.checked,true); assert.equal(negative.checked,true);
        // Choose Pluszahlen alone, preserving the existing nonnegative-task contract.
        positive.checked=true; negative.checked=false;
        await instance.get("mathSettingsForm").dispatch("submit");
        await instance.get("mathDifficultyChoices").querySelector('[data-math-difficulty="expert"]').click();
        assert.equal(instance.run("mathSession.settings.negative"),false);
        assert.equal(instance.run("mathSession.settings.letters"),letters);
        for(let i=0;i<8;i++) {
          assert.equal(instance.run("Array.from(mathSession.task.solution.values()).every(value=>value.n>=0n)"),true);
          const walk=node=>{
            assert.notEqual(node.kind,"unary","No negative operands in Pluszahlen tasks");
            if(node.left)walk(node.left); if(node.right)walk(node.right); if(node.value)walk(node.value);
          };
          walk(instance.run("mathSession.task.ast")); instance.run("nextMathTask(false)");
        }
        await instance.get("backButton").click(); await instance.get("backButton").click();
        assert.equal(positive.checked,true); assert.equal(negative.checked,false);
      }
    }
  });
  await check("Both signs can be selected; empty signs cannot start; negative-only choices survive Back", async () => {
    const instance=createApp(html); if(instance.run("cloudWelcomeOpen"))instance.run("cloudWelcomeClose()");
    await instance.get("mathSubjectButton").click(); await instance.get("mentalArithmeticButton").click();
    await instance.get("mathModeChoices").querySelector('[data-math-mode="integer"]').click();
    const positive=instance.get("mathPositive"),negative=instance.get("mathNegative"),letters=instance.get("mathLetters");
    negative.checked=true; await negative.dispatch("change");
    assert.equal(positive.checked,true); assert.equal(negative.checked,true);
    positive.checked=false;negative.checked=false;await negative.dispatch("change");
    assert.equal(instance.get("mathContinueButton").disabled,true);assert.equal(instance.get("mathSignsError").hidden,false);
    await instance.get("mathSettingsForm").dispatch("submit");assert.equal(screen(instance),"mathSettingsScreen");
    assert.equal(instance.run("mathSession"),null);
    negative.checked=true;letters.checked=true;await negative.dispatch("change");
    assert.equal(instance.get("mathContinueButton").disabled,false);assert.equal(instance.get("mathSignsError").hidden,true);
    await instance.get("mathSettingsForm").dispatch("submit");assert.equal(screen(instance),"mathDifficultyScreen");
    assert.equal(instance.run("mathConfig.positive"),false);assert.equal(instance.run("mathConfig.negative"),true);
    await instance.get("backButton").click();assert.equal(positive.checked,false);assert.equal(negative.checked,true);assert.equal(letters.checked,true);
    for(const mode of ["integer","fraction","klapustri"]) {
      const test=createApp(html);await openMath(test,mode,"expert",true,true,mode==="klapustri"?"mixed":"integer",false);
      assert.equal(test.run("mathSession.settings.positive"),false);assert.equal(test.run("mathSession.settings.negative"),true);
      test.get("mathAnswer").value=test.run("mathSession.task.answer");await test.get("mathAnswerForm").dispatch("submit");
      assert.equal(test.run("mathSession.correct"),1);
    }
  });
  await check("Invalid input preserves the task and counts; right/wrong answers receive feedback before the next task", async () => {
    const instance = createApp(html); await openMath(instance);
    const task = instance.run("mathSession.task.key");
    instance.get("mathAnswer").value="alert(1)";await instance.get("mathAnswerForm").dispatch("submit");
    assert.equal(instance.run("mathSession.correct+mathSession.incorrect"),0);
    assert.equal(instance.run("mathSession.task.key"),task);assert.equal(instance.get("mathAnswer").readOnly,false);
    assert.ok(instance.get("mathFeedback").textContent.includes("Verwende"));
    instance.get("mathAnswer").value=instance.run("mathSession.task.answer");await instance.get("mathAnswerForm").dispatch("submit");
    assert.equal(instance.run("mathSession.correct"),1);assert.equal(instance.run("mathSession.incorrect"),0);
    assert.equal(instance.get("mathAnswer").readOnly,false);assert.equal(instance.get("mathSolution").hidden,true);
    assert.equal(instance.document.activeElement.id,"mathAnswer","Checking from the input retains its focus and editable keyboard context");
    const checkedDraft=instance.get("mathAnswer").value;
    let blocked=false;
    await instance.get("mathAnswer").dispatch("beforeinput",{preventDefault(){blocked=true;}});
    assert.equal(blocked,true,"Rated answer remains protected without readonly keyboard dismissal");
    instance.get("mathAnswer").value="changed after rating";await instance.get("mathAnswer").dispatch("input");
    assert.equal(instance.get("mathAnswer").value,checkedDraft);assert.equal(instance.run("mathSession.correct"),1);
    await instance.get("mathSymbolKeys").querySelector('[data-math-symbol="/"]').click();
    assert.equal(instance.get("mathAnswer").value,checkedDraft,"Hidden symbol actions cannot edit a checked answer");
    let retained=false;await instance.get("mathCheckButton").dispatch("pointerdown",{button:0,preventDefault(){retained=true;}});
    assert.equal(retained,true);
    instance.get("mathCheckButton").focus();retained=false;
    await instance.get("mathCheckButton").dispatch("pointerdown",{button:0,preventDefault(){retained=true;}});assert.equal(retained,false,"Keyboard button navigation stays native");
    await instance.get("mathAnswerForm").dispatch("submit");
    assert.notEqual(instance.run("mathSession.task.key"),task);assert.equal(instance.get("mathAnswer").readOnly,false);
    assert.equal(instance.get("mathAnswer").value,"");
    assert.equal(instance.document.activeElement.id,"mathAnswer");
    instance.get("mathAnswer").value="99999999999999999999";await instance.get("mathAnswerForm").dispatch("submit");
    assert.equal(instance.run("mathSession.incorrect"),1);assert.equal(instance.get("mathSolution").hidden,false);
    assert.ok(instance.get("mathSolution").querySelector("math"));
    await instance.get("mathEndButton").click();assert.equal(screen(instance),"mathFinishScreen");
    assert.equal(instance.get("mathFinishRate").textContent,"50 %");assert.equal(instance.get("mathFinishTotal").textContent,"2");
    assert.equal(instance.get("homeButton").hidden,false);
    await instance.get("mathRepeatButton").click();assert.equal(screen(instance),"mathPracticeScreen");
    assert.equal(instance.run("mathSession.correct+mathSession.incorrect"),0);
  });
  await check("Touch symbol insertion preserves caret/replacement and repeated/composing Enter is suppressed", async () => {
    const instance = createApp(html);await openMath(instance,"fraction","hard",true,true);
    const input=instance.get("mathAnswer");input.value="3x+1";input.selectionStart=2;input.selectionEnd=3;
    input.setSelectionRange=(start,end)=>{input.selectionStart=start;input.selectionEnd=end;};
    await instance.get("mathSymbolKeys").querySelector('[data-math-symbol="/"]').click();
    assert.equal(input.value,"3x/1");assert.equal(instance.run("mathSession.draft"),"3x/1");assert.equal(input.selectionStart,3);
    let suppressed=0;
    for(const extra of [{key:"Enter",repeat:true},{key:"Enter",isComposing:true}])await input.dispatch("keydown",{...extra,preventDefault(){suppressed++;}});
    assert.equal(suppressed,2);
    input.value=instance.run("mathSession.task.answer");await instance.get("mathAnswerForm").dispatch("submit",{isComposing:true});
    assert.equal(instance.run("mathSession.correct+mathSession.incorrect"),0);
  });
  await check("Browser Back/Forward, semantic Back and utility returns preserve configuration, answer draft and math score", async () => {
    app=createApp(html,new Map(),"browser",{configureStorage:historyFixture});if(app.run("cloudWelcomeOpen"))app.run("cloudWelcomeClose()");
    await openMath(app,"klapustri","hard",true,true,"mixed");
    const task=app.run("mathSession.task.key");app.get("mathAnswer").value="3x+unfinished";await app.get("mathAnswer").dispatch("input");
    app.window.history.back();assert.equal(screen(app),"mathDifficultyScreen");
    assert.equal(app.get("mathAnswer").readOnly,false);app.window.history.forward();assert.equal(screen(app),"mathPracticeScreen");
    assert.equal(app.run("mathSession.task.key"),task);assert.equal(app.get("mathAnswer").value,"3x+unfinished");
    assert.equal(app.document.documentElement.style["--math-viewport-height"],"390px");
    await app.get("backButton").click();assert.equal(screen(app),"mathDifficultyScreen");
    await app.get("settingsButton").click();await app.get("dashboardButton").click();assert.equal(screen(app),"dashboardScreen");
    await app.get("backButton").click();assert.equal(screen(app),"settingsScreen");
    await app.get("backButton").click();assert.equal(screen(app),"mathDifficultyScreen");
    await app.get("backButton").click();assert.equal(screen(app),"mathSettingsScreen");
    assert.equal(app.get("mathNegative").checked,true);assert.equal(app.get("mathLetters").checked,true);
    assert.equal(app.get("mathNumericOptions").querySelectorAll("input").filter(input=>input.checked).length,1);
    assert.equal(app.get("mathNumericOptions").querySelectorAll("input").find(input=>input.checked).value,"mixed");
    await app.get("backButton").click();assert.equal(screen(app),"mathModeScreen");
    await app.get("backButton").click();assert.equal(screen(app),"mathTasksScreen");
    await app.get("backButton").click();assert.equal(screen(app),"mathScreen");
    await app.get("backButton").click();assert.equal(screen(app),"subjectScreen");
    app.window.history.forward();assert.equal(screen(app),"mathScreen");
  });
  await check("Ending an exercise and selecting a new mode keep one-system Back and stale rounds are not resumed", async () => {
    app=createApp(html,new Map(),"browser",{configureStorage:historyFixture});await openMath(app);
    await app.get("mathEndButton").click();assert.equal(screen(app),"mathFinishScreen");
    await app.get("backButton").click();assert.equal(screen(app),"mathDifficultyScreen");
    app.window.history.forward();assert.equal(screen(app),"mathPracticeScreen");
    app.window.history.forward();assert.equal(screen(app),"mathFinishScreen");
    await app.get("mathNewChoiceButton").click();assert.equal(screen(app),"mathModeScreen");
    await app.get("backButton").click();assert.equal(screen(app),"mathTasksScreen");
    await app.get("backButton").click();assert.equal(screen(app),"mathScreen");
  });
  await check("Home is available alongside Back and preserves the math round and browser Back", async () => {
    app=createApp(html,new Map(),"browser",{configureStorage:historyFixture});await openMath(app,"fraction");
    app.get("mathAnswer").value="3/4";await app.get("mathAnswer").dispatch("input");
    const before=app.run('JSON.stringify({key:mathSession.task.key,draft:mathSession.draft,correct:mathSession.correct,incorrect:mathSession.incorrect})');
    assert.equal(app.get("homeButton").hidden,false,"Home accompanies Back during active practice");
    for(const id of ["mathScreen","mathModeScreen","mathSettingsScreen","mathDifficultyScreen","mathFinishScreen"]) {
      app.run("openLearningScreen("+id+")");
      assert.equal(app.get("homeButton").hidden,false,id);
      await app.get("homeButton").click();assert.equal(screen(app),"subjectScreen");
      assert.equal(app.get("homeButton").hidden,true);
      assert.equal(app.run('JSON.stringify({key:mathSession.task.key,draft:mathSession.draft,correct:mathSession.correct,incorrect:mathSession.incorrect})'),before);
      app.window.history.back();assert.equal(screen(app),id,"Browser Back returns from Home");
    }
  });
  await check("History-disabled previews fall back to ordinary visible Back controls", async () => {
    const instance=createApp(html,new Map(),"browser",{configureStorage(native,context,window){window.history={pushState(){throw Error("denied");},replaceState(){throw Error("denied");},state:null};}});
    await openMath(instance);await instance.get("backButton").click();assert.equal(screen(instance),"mathDifficultyScreen");
    await instance.get("backButton").click();assert.equal(screen(instance),"mathSettingsScreen");
  });
  await check("Mathematics works offline with blocked storage and in installed-app display modes", async () => {
    for(const display of ["browser","standalone","ios"]) {
      const instance=createApp(html,new Map(),display,{configureStorage(native,context,window){context.navigator.onLine=false;Object.defineProperty(window,"localStorage",{get(){throw Error("blocked");}});}});
      await openMath(instance,"fraction","expert",true,true);instance.get("mathAnswer").value=instance.run("mathSession.task.answer");
      await instance.get("mathAnswerForm").dispatch("submit");assert.equal(instance.run("mathSession.correct"),1);
      assert.equal(instance.get("fullscreenSettingsButton").hidden,display!=="browser");
      instance.run('setThemeMode("dark"); applyAccent("blue");');assert.equal(instance.run("themeMode"),"dark");
    }
  });
  await check("Existing vocabulary drafts, Undo, error journals, exact repeats, settings and custom lists survive a math journey and reload", async () => {
    const instance=createApp(html);instance.run('var mathTestList=customStore.saveList({name:"Preserve",grade:null,entries:[{english:"apple",german:"Apfel"},{english:"pear",german:"Birne"}]}); registerCustomVocabulary(); startCustomList(mathTestList.id); startModeSession("write"); showTypedSolution(); submitTypedAnswer({preventDefault(){}}); typedAnswer.value="My vocabulary draft"; saveProgress(); openLearningScreen(subjectScreen);');
    const before=instance.run('JSON.stringify({list:customStore.snapshot(),words:Array.from(wordProgress),session:progressSnapshot().session,resume:resumableExercise,settings:[themeMode,selectedAccent],target:newErrorSuccessTarget})');
    const resumeBytes=instance.stored.get("vokabelkarten-resumable-exercise-v1");
    await openMath(instance,"klapustri","expert",false,true,"mixed");
    instance.get("mathAnswer").value=instance.run("mathSession.task.answer");await instance.get("mathAnswerForm").dispatch("submit");
    assert.equal(instance.get("homeButton").hidden,false); await instance.get("backButton").click();
    await instance.get("homeButton").click();assert.equal(screen(instance),"subjectScreen");
    instance.run("saveProgress()");
    assert.equal(instance.run('JSON.stringify({list:customStore.snapshot(),words:Array.from(wordProgress),session:progressSnapshot().session,resume:resumableExercise,settings:[themeMode,selectedAccent],target:newErrorSuccessTarget})'),before);
    assert.equal(instance.stored.get("vokabelkarten-resumable-exercise-v1"),resumeBytes);
    const reopened=createApp(html,instance.stored);await reopened.get("homeResumeButton").click();
    assert.equal(screen(reopened),"quizScreen");assert.equal(reopened.get("typedAnswer").value,"My vocabulary draft");
    await reopened.get("undoButton").click();assert.equal(reopened.run("queueIndex"),0);
    assert.equal(reopened.run("ratingHistory.length"),0);
    assert.equal(reopened.run("customStore.snapshot().lists.length"),1);
  });
  console.log("Completed "+count+" math integration checks. Browser history/viewport and offline APIs are simulated; real device tests remain separate.");
}
if(require.main===module)run().catch(error=>{console.error(error);process.exitCode=1;});
