"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { loadSources, renderApplication } = require("./build-assembly.cjs");
const { createApp } = require("./dom-harness.cjs");

async function main() {
  assert.doesNotMatch(fs.readFileSync("work/v30/baseline.html", "utf8"), /id="vocabularyWheel"/,
    "The learning card has no wheel control");
  const html = renderApplication(loadSources(process.cwd()), {
    css: "", motion: "", version: "study-card-test",
    readAsset: file => fs.readFileSync("work/v30/assets/" + file)
  });
  const app = createApp(html, new Map(), "browser");
  const get = app.get;
  app.run('chooseLearningMode(groups[0].entries.slice(0,3));startModeSession("cards")');
  const card = app.document.querySelector("#quizScreen .study-card");
  const css = fs.readFileSync("work/v30/interface.css", "utf8");
  assert.match(css, /#quizScreen \.study-card-content\s*\{[^}]*text-align:center[^}]*overflow-y:auto/);
  assert.match(css, /#quizScreen :is\(#rightButton,#wrongButton\) \{ grid-column:1; grid-row:1;/);
  assert.match(css, /#quizScreen #revealButton,#quizScreen #ratingActions:not\(\.single-rating\) #rightButton \{ grid-column:2; grid-row:1;/);
  assert.equal(get("ratingActions").classList.contains("single-rating"), true);
  assert.equal(get("revealActions").hidden, false);
  assert.equal(get("rightButton").hidden, false);
  assert.equal(get("wrongButton").hidden, true);
  const content = get("studyCardContent");
  content.clientHeight = 150;
  content.scrollHeight = 500;
  app.run("fitStudyCardText()");
  assert.equal(content.getAttribute("tabindex"), "0", "Very long text remains keyboard-scrollable");
  await card.click();
  assert.equal(get("answerWord").hidden, true);
  await get("revealButton").click();
  assert.equal(get("answerWord").hidden, false);
  assert.equal(get("wrongButton").hidden, false);
  assert.equal(get("rightButton").hidden, false);
  assert.equal(get("revealActions").hidden, true);
  assert.equal(get("ratingActions").classList.contains("single-rating"), false);
  assert.deepEqual(get("ratingActions").children.map(button => button.id), ["wrongButton", "rightButton"], "Tab order follows the revealed visual order");
  assert.equal(app.document.activeElement, get("rightButton"), "Focus follows the right-hand action after uncovering the answer");
  assert.equal(app.document.querySelector("#quizScreen .study-card"), card);
  const answer = get("answerWord").textContent;
  const before = app.run("queueIndex");
  await get("practiceExplanationButton").click();
  assert.equal(app.run("currentScreen.id"), "practiceExplanationScreen");
  assert.match(get("practiceExplanationText").textContent, /Übersetzung/);
  await get("backButton").click();
  assert.equal(app.run("currentScreen.id"), "quizScreen");
  assert.equal(app.run("queueIndex"), before);
  assert.equal(get("answerWord").hidden, false);
  assert.equal(get("answerWord").textContent, answer);
  await get("rightButton").click();
  assert.equal(app.run("queueIndex"), before + 1);
  assert.equal(get("ratingActions").classList.contains("single-rating"), true, "The next card places Gewusst back on the left");
  assert.equal(content.scrollTop, 0);
  assert.equal(app.document.querySelector("#quizScreen .study-card"), card);
  console.log("PASS stable vocabulary card and explanation return preserve the running round");

  await verifyLastWordRetry(html);
  await verifyRetryAfterMultipleWords(html);
  await verifyWrittenRetry(html);
  console.log("PASS last-word retry, result, reload, Undo and previous-error hint");
}

async function markWrong(app) {
  await app.get("revealButton").click();
  await app.get("wrongButton").click();
}

function beginCards(app, count) {
  app.run("chooseLearningMode(groups[0].entries.slice(0," + count + '));startModeSession("cards")');
}

async function verifyLastWordRetry(html) {
  const storage = new Map();
  let app = createApp(html, storage, "browser");
  beginCards(app, 1);
  const cardId = app.run("queue[queueIndex].id");
  await markWrong(app);
  assert.equal(app.run("currentScreen.id"), "quizScreen", "One mistake leaves one last try");
  assert.equal(app.run("roundNumber"), 2);
  assert.equal(app.run("queue[queueIndex].id"), cardId);

  app = createApp(html, storage, "browser");
  if (app.run("currentScreen.id") !== "quizScreen") app.run("resumeExercise()");
  assert.equal(app.run("queue[queueIndex].id"), cardId, "Reload preserves the only pending retry");
  await markWrong(app);
  assert.equal(app.run("currentScreen.id"), "finishScreen", "A second miss on the last word ends the round");
  assert.equal(app.run("wordProgress.get(queue[0].id).incorrect"), 2);
  assert.match(app.get("finishCopy").textContent, /noch üben/i);
  const difficult = app.get("hardWordsDetails");
  const undo = app.get("finishUndoActions");
  assert.ok(difficult, "The difficult words are in a disclosure");
  assert.equal(difficult.open, false, "The list stays collapsed at the result");
  assert.equal(difficult.hidden, false);
  assert.equal(difficult.querySelector("#hardList").children.length, 1);
  assert.equal(undo.parentElement.children[0], undo, "Undo precedes the result card content");
  assert.equal(undo.hidden, false, "Undo remains available while the list is collapsed");

  app = createApp(html, storage, "browser");
  if (app.run("currentScreen.id") !== "finishScreen") app.run("resumeExercise()");
  assert.equal(app.run("currentScreen.id"), "finishScreen");
  assert.match(app.get("finishCopy").textContent, /noch üben/i);
  await app.get("finishUndoActions").children[0].click();
  assert.equal(app.run("currentScreen.id"), "quizScreen");
  assert.equal(app.run("roundNumber"), 2);
  assert.equal(app.get("vocabularyRetryBadge").hidden, false, "Undo keeps the previously missed label");
  await app.get("rightButton").click();
  assert.equal(app.run("currentScreen.id"), "finishScreen");
  assert.doesNotMatch(app.get("finishCopy").textContent, /kannst du später noch üben/i);
}

async function verifyRetryAfterMultipleWords(html) {
  const app = createApp(html, new Map(), "browser");
  beginCards(app, 2);
  const badge = app.get("vocabularyRetryBadge");
  assert.equal(badge.hidden, true, "New words have no previous-error label");
  await markWrong(app);
  assert.equal(badge.hidden, true, "An unrelated new card has no label");
  await markWrong(app);
  assert.equal(app.run("queue.length"), 2, "Two unresolved words still return");
  assert.equal(badge.hidden, false);
  assert.match(badge.textContent, /Zuvor gemachter Fehler/);
  await app.get("rightButton").click();
  const lastId = app.run("queue[queueIndex].id");
  await markWrong(app);
  assert.equal(app.run("queue[queueIndex].id"), lastId, "A mistake when only one remains grants a final try");
  await markWrong(app);
  assert.equal(app.run("currentScreen.id"), "finishScreen");
}

async function verifyWrittenRetry(html) {
  const app = createApp(html, new Map(), "browser");
  app.run('chooseLearningMode(groups[0].entries.slice(0,1));startModeSession("write")');
  const finishWrongAnswer = () => app.run("showTypedSolution(); submitTypedAnswer({preventDefault(){}})");
  finishWrongAnswer();
  assert.equal(app.run("roundNumber"), 2);
  assert.equal(app.get("vocabularyRetryBadge").hidden, false);
  finishWrongAnswer();
  assert.equal(app.run("currentScreen.id"), "finishScreen");
  assert.match(app.get("finishCopy").textContent, /noch üben/i);
}

main().catch(error => { console.error(error); process.exitCode = 1; });
