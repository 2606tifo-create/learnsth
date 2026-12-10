"use strict";
const fs = require("node:fs"), vm = require("node:vm"), assert = require("node:assert/strict");
const { createApp } = require("./dom-harness.cjs");
const html = fs.readFileSync("outputs/index.html", "utf8");
const context = vm.createContext({});
vm.runInContext(fs.readFileSync("work/v30/app/answer-rules.js", "utf8"), context);
const rules = vm.runInContext("createAnswerRules([{entries:[{english:'to improve sth.'},{english:'to send sth. from … to …'}]}])", context);
let checks = 0;
async function check(label, action) { await action(); checks++; console.log("PASS " + label); }
function lesson(stored = new Map()) {
  const app = createApp(html, stored);
  app.run("cloudWelcomeClose(); chooseLearningMode(groups[0].entries.slice(0,3)); startModeSession('write');");
  return app;
}
async function enter(app, id = "typedAnswer", extra = {}) {
  let prevented = false;
  await app.get(id).dispatch("keydown", { key: "Enter", ...extra, preventDefault() { prevented = true; } });
  assert.ok(prevented, "Native submission/newline is prevented to avoid a duplicate action");
}
const release = app => app.get("writingForm").dispatch("keyup", { key: "Enter" });

(async () => {
  await check("Writing uses the same card with a keyboard-scrollable text area when needed",()=>{
    const app = lesson(), content = app.get("studyCardContent");
    content.clientHeight = 180;
    content.scrollHeight = 900;
    app.run("fitStudyCardText()");
    assert.equal(content.getAttribute("tabindex"), "0");
    content.scrollHeight = 180;
    app.run("fitStudyCardText()");
    assert.equal(content.getAttribute("tabindex"), null);
  });
  await check("Punctuation and optional placeholder spellings accept the same actual word", () => {
    for (const expected of ["to improve sth.", "to improve something", "to improve s.t.h."])
      for (const answer of ["improve", "Improve.", "to improve!", "improve sth", "improve some thing", "improve something."])
        assert.equal(rules.isAnswerCorrect(answer, expected), true, answer + " / " + expected);
    for (const answer of ["arrest", "arrest sb.", "arrest s.b.", "arrest somebody", "arrest some body", "arrest someone"])
      assert.equal(rules.isAnswerCorrect(answer, "to arrest somebody"), true, answer);
    assert.equal(rules.isAnswerCorrect("See you soon", "See you soon."), true);
    assert.equal(rules.isAnswerCorrect("USA", "U.S.A."), true);
    assert.equal(rules.isAnswerCorrect("U.S.A", "USA"), true);
    assert.equal(rules.isAnswerCorrect("U.S.A.", "U.S.A"), true);
  });
  await check("Empty dictionary from/to frames are optional without erasing real directions", () => {
    for (const expected of ["to send sth. from … to …", "to send something from ... to ...", "a text message (from … to …)"]) {
      const core = expected.includes("message") ? "text message" : "send";
      for (const suffix of ["", " from to", " from … to …", " from something to something"])
        assert.equal(rules.isAnswerCorrect(core + suffix, expected), true, core + suffix + " / " + expected);
    }
    assert.equal(rules.isAnswerCorrect("from Vienna to London", "from Vienna to London"), true);
    assert.equal(rules.isAnswerCorrect("from London to Vienna", "from Vienna to London"), false);
    assert.equal(rules.isAnswerCorrect("come", "to come from …"), false);
    assert.equal(rules.isAnswerCorrect("o'clock", "from … to … o’clock"), false);
  });
  await check("Empty answers and placeholders alone cannot pass a vocabulary task", () => {
    for (const answer of ["", " .!? ", "sth.", "somebody", "from to", "something somebody", "not improve", "improvedly"])
      assert.equal(rules.isAnswerCorrect(answer, "to improve sth."), false, answer);
    assert.equal(rules.isAnswerCorrect("somebody", "somebody"), true, "A standalone placeholder is vocabulary itself");
  });
  await check("Enter checks once, focuses Weiter and advances only on a new key press", async () => {
    const app = lesson(); app.get("typedAnswer").value = app.run("queue[0].english");
    await enter(app);
    assert.equal(app.run("queueIndex"), 0); assert.equal(app.run("typedEvaluation"), true);
    assert.equal(app.document.activeElement.id, "checkAnswerButton");
    assert.equal(app.run("ratingHistory.length"), 0);
    await enter(app, "checkAnswerButton", { repeat: true });
    await enter(app, "checkAnswerButton");
    assert.equal(app.run("queueIndex"), 0, "Even duplicate keydown without repeat cannot skip feedback");
    await release(app); await enter(app, "checkAnswerButton");
    assert.equal(app.run("queueIndex"), 1); assert.equal(app.run("ratingHistory.length"), 1);
    assert.equal(app.document.activeElement.id, "typedAnswer");
    await enter(app, "typedAnswer", { repeat: true });
    assert.equal(app.run("typedEvaluation"), null); await release(app);
  });
  await check("Manually checked and shown answers support Enter with exact Undo and resume", async () => {
    const stored = new Map(), app = lesson(stored);
    app.get("typedAnswer").value = "a wrong answer";
    await app.get("writingForm").dispatch("submit");
    assert.equal(app.run("typedEvaluation"), false);
    await enter(app, "checkAnswerButton"); await release(app);
    app.run("undoLastRating()");
    assert.equal(app.get("typedAnswer").value, "a wrong answer");
    assert.equal(app.run("typedEvaluation"), false);
    assert.equal(app.document.activeElement.id, "checkAnswerButton");
    const reopened = createApp(html, stored); reopened.run("resumeExercise()");
    assert.equal(reopened.get("typedAnswer").value, "a wrong answer");
    assert.equal(reopened.run("typedEvaluation"), false);
    await enter(reopened, "checkAnswerButton"); await release(reopened);
    reopened.run("showTypedSolution()");
    assert.equal(reopened.document.activeElement.id, "checkAnswerButton");
  });
  await check("IME composition and empty submission never evaluate or advance a word", async () => {
    const app = lesson(); app.get("typedAnswer").value = app.run("queue[0].english");
    await app.get("writingForm").dispatch("compositionstart");
    await enter(app, "typedAnswer", { isComposing: true });
    await app.get("writingForm").dispatch("submit");
    assert.equal(app.run("typedEvaluation"), null);
    await app.get("writingForm").dispatch("compositionend");
    await enter(app, "typedAnswer", { keyCode: 229 });
    assert.equal(app.run("typedEvaluation"), null);
    await release(app); app.get("typedAnswer").value = " "; await enter(app);
    assert.equal(app.run("typedEvaluation"), null); assert.equal(app.run("queueIndex"), 0);
  });
  await check("Clear verdicts distinguish wrong, correct and shown solutions without changing ratings", async () => {
    const app=lesson(),hint=app.get('answerHint');
    app.get('typedAnswer').value='definitely wrong';await app.get('writingForm').dispatch('submit');
    assert.equal(hint.querySelector('.verdict-symbol')?.textContent,'×');
    assert.equal(hint.querySelector('.verdict-symbol').getAttribute('aria-hidden'),'true');
    assert.equal(hint.querySelector('.verdict-label').textContent,'Falsch!');
    assert.equal(app.run('ratingHistory.length'),0);assert.equal(app.document.activeElement.id,'checkAnswerButton');
    await app.get('writingForm').dispatch('submit');assert.equal(hint.textContent,'');
    app.get('typedAnswer').value=app.run('queue[queueIndex].english');await app.get('writingForm').dispatch('submit');
    assert.equal(hint.querySelector('.verdict-symbol').textContent,'✓');assert.equal(hint.querySelector('.verdict-label').textContent,'Richtig!');
    await app.get('writingForm').dispatch('submit');app.run('showTypedSolution()');
    assert.equal(hint.querySelector('.verdict-label').textContent,'Lösung angezeigt');
    assert.equal(hint.classList.contains('is-solution'),true,'Showing a solution is distinct from submitting a wrong answer');
  });
  await check("The wrapping answer field preserves long drafts without changing other inputs", async () => {
    const app = lesson(), input = app.get("typedAnswer");
    assert.equal(input.tagName, "TEXTAREA"); assert.equal(input.getAttribute("rows"), "2");
    assert.equal(input.getAttribute("enterkeyhint"), "done");
    input.value = "A long selected answer with punctuation, somebody and something. ".repeat(20);
    await input.dispatch("input"); app.run("saveProgress()");
    assert.equal(app.get("mathAnswer").tagName, "INPUT");
    const reopened = createApp(html, app.stored); reopened.run("resumeExercise()");
    assert.equal(reopened.get("typedAnswer").value, input.value);
    const css = fs.readFileSync("work/v30/interface.css", "utf8");
    assert.match(css, /#writingForm\s*\{[^}]*grid-template-columns:\s*minmax\(0,1fr\)/);
    assert.match(css, /#typedAnswer\s*\{[^}]*max-width:\s*100%[^}]*white-space:\s*pre-wrap/);
    assert.match(css, /#typedAnswer\s*\{[^}]*field-sizing:\s*content/);
  });
  await check("A shuffled writing round resumes in exactly the same order under a different random source", async () => {
    const stored = new Map();
    function open(random, target = stored) {
      return createApp(html, target, "browser", { configureStorage(_raw, ctx) {
        ctx.Math = Object.create(Math);
        ctx.Math.random = () => random;
      } });
    }
    const app = open(0);
    app.run("cloudWelcomeClose(); chooseLearningMode(groups[0].entries.slice(0,4)); startModeSession('write');");
    const ids = target => JSON.parse(target.run("JSON.stringify(queue.map(card=>card.id))"));
    const order = ids(app);
    assert.equal(order.length, 4);
    assert.equal(new Set(order).size, order.length);
    assert.deepEqual([...order].sort(), JSON.parse(app.run("JSON.stringify(groups[0].entries.slice(0,4).map(card=>card.id).sort())")));
    const comparison = open(0.999, new Map());
    comparison.run("cloudWelcomeClose(); chooseLearningMode(groups[0].entries.slice(0,4)); startModeSession('write');");
    assert.notDeepEqual(ids(comparison), order, "The chosen random sources produce different orders");

    app.get("typedAnswer").value = app.run("queue[0].english");
    await app.get("writingForm").dispatch("submit");
    await app.get("writingForm").dispatch("submit");
    assert.equal(app.run("queueIndex"), 1);
    assert.equal(app.run("ratingHistory.length"), 1);
    app.get("typedAnswer").value = "offener Entwurf ä 🧪";
    await app.get("typedAnswer").dispatch("input");
    app.run("saveProgress()");

    const reopened = open(0.999);
    reopened.run("resumeExercise()");
    assert.deepEqual(ids(reopened), order);
    assert.equal(reopened.run("queueIndex"), 1);
    assert.equal(reopened.run("ratingHistory.length"), 1, "Reload does not rate again");
    assert.equal(reopened.get("typedAnswer").value, "offener Entwurf ä 🧪");
    reopened.run("undoLastRating()");
    assert.deepEqual(ids(reopened), order);
    assert.equal(reopened.run("queueIndex"), 0);
    assert.equal(reopened.run("ratingHistory.length"), 0);
  });
  console.log("Completed " + checks + " focused writing scenarios using synthetic data; real selection/keyboard checks remain separate.");
})().catch(error => { console.error(error); process.exitCode = 1; });
