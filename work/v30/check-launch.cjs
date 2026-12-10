"use strict";
const fs = require("node:fs"), assert = require("node:assert/strict");
const { createApp } = require("./dom-harness.cjs");
const workspace = require("./cloud-workspace.js");
const html = fs.readFileSync("outputs/index.html", "utf8");
const json = (app, expression) => JSON.parse(app.run("JSON.stringify(" + expression + ")"));
let count = 0;
async function check(name, run) { await run(); count++; console.log("PASS " + name); }
async function run() {
  await check("First use offers device/Google once and never starts the SDK for a local choice", async () => {
    const stored = new Map(), first = createApp(html, stored, "browser", { keepWelcome: true });
    assert.equal(first.run("cloudWelcomeOpen"), true); assert.equal(first.run("launchReady"), false);
    assert.equal(first.get("cloudWelcomeLater").textContent, "Auf diesem Gerät");
    await first.get("cloudWelcomeLater").click();
    assert.equal(first.run("launchReady"), true); assert.equal(first.run("cloudSDK"), null);
    assert.equal(createApp(html, stored).run("cloudWelcomeOpen"), false);
  });
  for (const mode of ["cards", "write", "paper"]) await check("Subjects first, explicit exact resume, Undo and round errors: " + mode, async () => {
    const first = createApp(html);
    first.run('chooseLearningMode(groups[0].entries.slice(0,3)); startModeSession(' + JSON.stringify(mode) + ');');
    if (mode === "cards") first.run("revealAnswer(); rateCard(false); rateCard(true); revealAnswer();");
    if (mode === "write") first.run('typedAnswer.value="wrong"; submitTypedAnswer({preventDefault(){}}); submitTypedAnswer({preventDefault(){}}); typedAnswer.value="a long unfinished answer"; saveProgress();');
    const saved = json(first, "resumableExercise"); assert.ok(saved);
    const reopened = createApp(html, first.stored);
    assert.equal(reopened.run("currentScreen.id"), "subjectScreen");
    assert.deepEqual(json(reopened,"resumableExercise"),saved,"Opening the subjects never changes the saved lesson");
    await reopened.get("homeResumeButton").click();
    assert.equal(reopened.run("learningMode"), mode);
    assert.equal(reopened.run("currentScreen.id"), mode === "paper" ? "paperScreen" : "quizScreen");
    assert.deepEqual(json(reopened, "progressSnapshot().session"), json(first, "progressSnapshot().session"));
    assert.deepEqual(json(reopened, "studyCards.map(card=>card.id)"), saved.session.cards);
    if (mode !== "paper") {
      reopened.run("undoLastRating()");
      assert.equal(reopened.run("queueIndex"), first.run("queueIndex") - 1);
    }
  });
  await check("A completed lesson opens subjects, preserves its result and repeats the same exact words", async () => {
    const first = createApp(html);
    first.run('chooseLearningMode(groups[0].entries.slice(0,2)); startModeSession("write"); while(currentScreen===quizScreen){typedAnswer.value=queue[queueIndex].english; submitTypedAnswer({preventDefault(){}}); submitTypedAnswer({preventDefault(){}});} saveProgress();');
    const ids = json(first, "availableCards.map(card=>card.id)"), reopened = createApp(html, first.stored);
    assert.equal(reopened.run("currentScreen.id"),"subjectScreen");
    assert.equal(reopened.get("homeResumeCard").hidden,false);
    assert.match(reopened.get("homeResumeButton").textContent,/Ergebnis ansehen/);
    await reopened.get("homeResumeButton").click();
    assert.equal(reopened.run("currentScreen.id"), "finishScreen"); assert.equal(reopened.run("learningMode"), "write");
    assert.deepEqual(json(reopened, "availableCards.map(card=>card.id)"), ids);
    await reopened.get("repeatAgainButton").click();
    assert.equal(reopened.run("currentScreen.id"), "quizScreen"); assert.equal(reopened.run("learningMode"), "write");
    assert.deepEqual(json(reopened, "studyCards.map(card=>card.id)"), ids);
  });
  await check("A finished focus subset never expands to the whole Unit and still supports Undo after reload", async () => {
    const first = createApp(html);
    first.run('chooseLearningMode(groups[0].entries.slice(0,3));learningMode="cards";startSession([availableCards[0]],"focus");rateCard(true);saveProgress();');
    const subset = json(first, "studyCards.map(card=>card.id)"), reopened = createApp(html, first.stored);
    assert.equal(reopened.run("currentScreen.id"),"subjectScreen");
    assert.equal(reopened.get("homeResumeCard").hidden,false);
    await reopened.get("homeResumeButton").click();
    assert.equal(reopened.run("currentScreen.id"), "finishScreen");
    assert.deepEqual(json(reopened, "studyCards.map(card=>card.id)"), subset);
    assert.equal(reopened.run("ratingHistory.length"), 1);
    await reopened.get("finishUndoActions").children[0].click(); assert.equal(reopened.run("queueIndex"), 0);
    assert.deepEqual(json(reopened, "queue.map(card=>card.id)"), subset);
  });
  await check("A completed paper test retains its result and exact wrong-round repetition after reload", async () => {
    const first = createApp(html);
    first.run('chooseLearningMode(groups[0].entries.slice(0,3));startModeSession("paper");paperState.stage="review";paperState.answers=paperState.tasks.map(t=>({number:t.number,text:"",selfCorrect:t.number!==2,confirmed:true,blank:false,issues:[]}));evaluatePaperTest();saveProgress();');
    const wrong = json(first, "paperState.result.wrongCards.map(card=>card.id)"), reopened = createApp(html, first.stored);
    assert.equal(reopened.run("currentScreen.id"),"subjectScreen");
    assert.equal(reopened.get("homeResumeCard").hidden,false);
    await reopened.get("homeResumeButton").click();
    assert.equal(reopened.run("currentScreen.id"), "paperResultScreen");
    assert.deepEqual(json(reopened, "paperState.result.wrongCards.map(card=>card.id)"), wrong);
    reopened.run("repeatPaperWrongRound()");
    assert.deepEqual(json(reopened, "queue.map(card=>card.id)"), wrong);
  });
  await check("Subjects open with last math settings preserved and no fabricated persisted round or vocabulary results", () => {
    const first = createApp(html);
    first.run('mathHelpSeen=true; chooseMathMode("fraction"); mathConfig=mathGenerator.settings({...mathConfig,positive:true,negative:true,letters:true}); startMathExercise("hard"); saveProgress();');
    const reopened = createApp(html, first.stored);
    assert.equal(reopened.run("currentScreen.id"), "subjectScreen");
    assert.deepEqual(json(reopened, "mathConfig"), json(first, "mathConfig"));
    assert.equal(reopened.run("mathSession"), null); assert.equal(reopened.run("wordProgress.size"), 0);
  });
  await check("Subjects retain a newly opened vocabulary selection and a separate older resumable lesson", () => {
    const first = createApp(html);
    first.run('chooseLearningMode(groups[0].entries.slice(0,2)); startModeSession("write"); typedAnswer.value="old draft"; saveProgress(); chooseLearningMode(groups[1].entries.slice(0,3)); selectLearningMode("cards");');
    const old = json(first, "resumableExercise"), selected = json(first, "availableCards.map(card=>card.id)");
    const reopened = createApp(html, first.stored);
    assert.equal(reopened.run("currentScreen.id"), "subjectScreen"); assert.equal(reopened.run("modeChoiceMode"), "cards");
    assert.deepEqual(json(reopened, "availableCards.map(card=>card.id)"), selected);
    assert.deepEqual(json(reopened, "resumableExercise"), old);
    reopened.run("resumeExercise()");
    assert.equal(reopened.run("modeChoiceMode"),null,"Explicit resume restores the active lesson, not a pending new mode choice");
  });
  await check("An activated account never auto-resumes guest data before authentication settles", () => {
    const first = createApp(html); first.run('chooseLearningMode(groups[0].entries.slice(0,2)); startModeSession("write");');
    const stored = new Map(first.stored), progressBefore = stored.get("vokabelkarten-progress-v1");
    stored.set(workspace.prefix + "enabled", "1");
    const waiting = createApp(html, stored, "browser", { configureStorage(_raw, ctx, win) {
      win.LearnFirebaseSdk = { create: () => ({ observe: () => {} }) };
    } });
    assert.equal(waiting.run("launchReady"), false); assert.equal(waiting.run("currentScreen.id"), "subjectScreen");
    assert.equal(waiting.get("cloudDecision").hidden, false);
    waiting.run("saveProgress()"); assert.equal(stored.get("vokabelkarten-progress-v1"), progressBefore);
  });
  await check("Invalid launch data is preserved and cannot navigate to arbitrary elements", () => {
    const bad = '{"version":1,"kind":"math","screen":"cloudSignOut"}', stored = new Map([["learnsth-launch-v1", bad]]);
    const app = createApp(html, stored); assert.equal(app.run("currentScreen.id"), "subjectScreen");
    app.run("chooseMathMode('integer')"); assert.equal(stored.get("learnsth-launch-v1"), bad);
  });
  console.log("PASS " + count + " launch checks. Synthetic storage/DOM; real devices remain separate.");
}
run().catch(error => { console.error(error); process.exitCode = 1; });
