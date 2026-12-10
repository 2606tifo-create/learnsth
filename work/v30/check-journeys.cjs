const fs = require('fs');
const assert = require('assert/strict');
const {createApp} = require('./dom-harness.cjs');
const html = fs.readFileSync('outputs/index.html', 'utf8');
const plain = (app, expression) => JSON.parse(app.run('JSON.stringify(' + expression + ')'));
const screen = app => app.run('currentScreen.id');
const wordIds = app => plain(app, 'studyCards.map(card => card.id)').sort();
async function openVocabulary(app) {
 await app.get('englishSubjectButton').click();
 assert.equal(screen(app), 'englishScreen');
 await app.get('vocabularyButton').click();
 assert.equal(screen(app), 'vocabularyHubScreen');
 await app.get('schoolVocabularyButton').click();
 assert.equal(screen(app), 'selectionScreen');
}
async function selectFirstUnit(app) {
 await app.get('gradeGrid').children[0].click();
 const checkbox = app.get('setGrid').querySelector('input');
 assert.ok(checkbox, 'Class selection reveals a Unit');
 checkbox.checked = true;
 await checkbox.dispatch('change');
 assert.equal(app.get('startButton').disabled, false);
 await app.get('startButton').click();
 assert.equal(screen(app), 'modeScreen');
}
async function finishCorrectly(app) {
 let attempts = 0;
 while (screen(app) === 'quizScreen') {
  assert.ok(attempts++ < 2000, 'Lesson reaches its finish');
  if (app.run('learningMode') === 'write') {
   app.get('typedAnswer').value = app.run('queue[queueIndex].english');
   await app.get('writingForm').dispatch('submit');
   await app.get('writingForm').dispatch('submit');
  } else {
   await app.get('rightButton').click();
  }
 }
 assert.equal(screen(app), 'finishScreen');
}
(async () => {
 const app = createApp(html);
 assert.equal(screen(app), 'subjectScreen');
 assert.equal(app.get('selectionScreen').hidden, true);
 assert.equal(app.get('homeButton').hidden, true, 'Home is not offered on the home screen');
 assert.equal(app.get('fullscreenButton'), null);
 assert.equal(app.get('homeResumeCard').hidden, true);
 await openVocabulary(app);
 for (let grade = 1; grade <= 4; grade++) {
  assert.equal(app.get('gradeGrid').children[grade-1].querySelector('.grade-detail'), null);
 }
 await selectFirstUnit(app);
 const selected = plain(app, 'Array.from(selectedGroups)');
 await app.get('backButton').click();
 assert.equal(screen(app), 'selectionScreen');
 await app.get('backButton').click();
 assert.equal(screen(app), 'vocabularyHubScreen');
 await app.get('backButton').click();
 assert.equal(screen(app), 'englishScreen');
 await app.get('grammarButton').click();
 assert.equal(screen(app), 'grammarScreen');
 await app.get('grammarTensesButton').click();assert.equal(screen(app),'grammarTensesScreen');
 await app.get('backButton').click();assert.equal(screen(app),'grammarScreen');
 await app.get('backButton').click();
 assert.equal(screen(app), 'englishScreen');
 await app.get('backButton').click();
 assert.equal(screen(app), 'subjectScreen');
 for (const [id, name] of [['germanSubjectButton','Deutsch']]) {
  await app.get(id).click();
  assert.equal(screen(app),'germanScreen');
  assert.equal(app.get('germanTitle').textContent,name);
  await app.get('backButton').click();
  assert.equal(screen(app), 'subjectScreen');
 }
 await app.get('mathSubjectButton').click();
 assert.equal(screen(app), 'mathScreen');
 await app.get('mathTasksButton').click();
 assert.equal(screen(app), 'mathTasksScreen');
 await app.get('mentalArithmeticButton').click();
 assert.equal(screen(app), 'mathModeScreen');
 await app.get('backButton').click();
 assert.equal(screen(app), 'mathTasksScreen');
 await app.get('backButton').click();
 assert.equal(screen(app), 'mathScreen');
 await app.get('backButton').click();
 assert.equal(screen(app), 'subjectScreen');
 await app.get('settingsButton').click();
 await app.get('settingsLearningGroup').click();
 app.get('dashboardSettings').open = true;
 await app.get('dashboardButton').click();
 assert.equal(screen(app), 'dashboardScreen');
 assert.equal(app.get('dashboardButton').getAttribute('aria-current'), 'page');
 await app.get('backButton').click();
 assert.equal(screen(app), 'settingsLearningScreen');
 await app.get('backButton').click();
 assert.equal(screen(app), 'settingsScreen');
 await app.get('backButton').click();
 assert.equal(screen(app), 'subjectScreen');
 assert.deepEqual(plain(app, 'Array.from(selectedGroups)'), selected);
 await app.get('settingsButton').click();
 await app.get('settingsHelpGroup').click();
 app.get('updateSheetsSettings').open = true;
 await app.get('openNewsButton').click();
 assert.equal(screen(app), 'newsScreen');
 await app.get('backButton').click();
 assert.equal(screen(app), 'settingsPrivacyScreen');
 await app.get('backButton').click();
 assert.equal(screen(app), 'settingsScreen');
 await app.get('backButton').click();
 assert.equal(screen(app), 'subjectScreen');
 await openVocabulary(app);
 assert.equal(app.get('startButton').disabled, false);
 console.log('PASS: Subject -> English -> vocabulary areas -> school class/Units; back paths, future subjects, Dashboard, Settings, Update Sheet and selections work together.');

 // Complete two previously incorrect words. They cease to qualify as errors,
 // but Repeat must continue to use these two rather than the entire Unit.
 await app.get('startButton').click();
 const availableCount = app.run('availableCards.length');
 assert.ok(availableCount > 2);
 app.run(`availableCards.slice(0,2).forEach(card => {
  progressStore.rate(card,false,true,false,Date.now());
  progressStore.rate(card,true,true,false,Date.now());
 }); progressStore.save(progressSnapshot()); adoptSharedWordProgress(progressStore.words()); renderModeChoices();`);
 assert.equal(app.run("cardsForPractice('cards','mistakes').length"),0,'Old metadata-less errors are not attributed to cards');
 await app.get('cardsModeButton').click();
 assert.equal(screen(app), 'modeScreen');
 app.get('legacyMistakesFilter').checked = true;
 await app.get('legacyMistakesFilter').dispatch('change');
 await app.get('startModeButton').click();
 const errorWords = wordIds(app);
 assert.equal(errorWords.length, 2);
 await finishCorrectly(app);
 assert.equal(app.run('availableCards.filter(needsErrorPractice).length'), 0);
 assert.equal(app.get('repeatAgain').hidden, false);
 await app.get('repeatAgainButton').click();
 assert.equal(screen(app), 'quizScreen');
 assert.deepEqual(wordIds(app), errorWords);
 assert.equal(app.run('availableCards.length'), availableCount);
 assert.equal(app.run('learningMode'), 'cards');
 await finishCorrectly(app);
 await app.get('repeatAgainButton').click();
 assert.deepEqual(wordIds(app), errorWords);
 console.log('PASS: Completed and mastered error words can be repeated repeatedly without adding other Unit words.');

 // A difficult-word session also repeats precisely its own words and retains
 // the focus mode and the writing mode, including a save/reload boundary.
 app.run('learningMode = "cards"; revealAnswer(); rateCard(false);');
 await finishCorrectly(app);
 await app.get('hardPracticeActions').children[0].click();
 const hardestWords = wordIds(app);
 assert.equal(hardestWords.length, 1);
 assert.equal(app.run('sessionMode'), 'focus');
 app.run('learningMode = "write"; showCard();');
 await finishCorrectly(app);
 await app.get('repeatAgainButton').click();
 assert.deepEqual(wordIds(app), hardestWords);
 assert.equal(app.run('sessionMode'), 'focus');
 assert.equal(app.run('learningMode'), 'write');
 app.run('saveProgress()');
 const repeatedReload = createApp(html, app.stored);
 await repeatedReload.get('homeResumeButton').click();
 assert.deepEqual(wordIds(repeatedReload), hardestWords);
 assert.equal(repeatedReload.run('sessionMode'), 'focus');
 console.log('PASS: Difficult-word writing practice and exact repeated selection persist after reload.');

 for (const mode of ['fullscreen','standalone','minimal-ui','ios']) {
  const installed = createApp(html, new Map(), mode);
  assert.ok(installed.document.documentElement.classList.contains('is-app'));
  assert.equal(installed.get('fullscreenButton'), null);
  assert.equal(installed.get('fullscreenSettingsButton').hidden, true);
  assert.equal(installed.get('displaySettings').hidden, true);
  assert.equal(installed.fullscreenRequests(), 0, 'App does not invoke browser fullscreen or its toast');
  await installed.get('englishSubjectButton').click();
  assert.equal(installed.get('fullscreenSettingsButton').hidden, true);
  assert.equal(screen(installed), 'englishScreen');
 }
 const browser = createApp(html);
 await browser.get('settingsButton').click(); await browser.get('settingsAppearanceGroup').click();
 await browser.get('fullscreenSettingsButton').click();
 assert.equal(browser.fullscreenRequests(), 1);
 assert.equal(browser.get('fullscreenSettingsButton').hidden, false, 'Exit fullscreen remains accessible in Settings');
 assert.equal(browser.get('fullscreenSettingsButton').getAttribute('aria-label'), 'Vollbild beenden');
 assert.equal(browser.document.documentElement.classList.contains('is-app'), false);
 await browser.get('fullscreenSettingsButton').click();
 assert.equal(browser.document.fullscreenElement, null);
 assert.equal(browser.get('fullscreenSettingsButton').hidden, false);
 console.log('PASS: Installed app display modes hide fullscreen controls automatically; browser fullscreen still has an exit button.');

 // Real previous-version JS writes a saved lesson; real new-version JS reads
 // it. This catches migration and startup interactions beyond isolated tests.
 const oldHTML = fs.readFileSync('work/v30/fixtures/pre-learnnovas.html', 'utf8');
 const stored = new Map();
 const old = createApp(oldHTML, stored);
 if (screen(old) === 'newsScreen') old.run('acknowledgeRelease()');
 old.run('showScreen(selectionScreen)');
 await selectFirstUnit(old);
 await old.get('writeModeButton').click();
 old.get('typedAnswer').value = old.run('queue[queueIndex].english');
 await old.get('writingForm').dispatch('submit');
 await old.get('writingForm').dispatch('submit');
 old.get('typedAnswer').value = 'Mein bisheriger Antwortentwurf';
 old.run('setThemeMode("dark"); applyAccent("blue");');
 old.get('dailyGoalMinutes').value = '15';
 await old.get('dailyGoalForm').dispatch('submit');
 old.tick(5700);
 old.run('flushLearningTime(); flushUsage(); saveProgress();');
 const previousWords = plain(old, 'Array.from(wordProgress)');
 const previousCards = wordIds(old);
 const previousCard = old.run('queue[queueIndex].id');
 const previousGroups = plain(old, 'Array.from(selectedGroups)');
 const durableKeys = ['vokabelkarten-usage-v1','vokabelkarten-learning-time-v1','vokabelkarten-daily-goal-v1','vokabelkarten-daily-goal-streak-v1','vokabelkarten-accent','vokabelkarten-theme-v1'];
 const durableValues = new Map(durableKeys.map(key => [key, stored.get(key)]));
 const upgraded = createApp(html, stored);
 assert.equal(screen(upgraded), 'subjectScreen', 'An existing exercise is available from Subjects');
 assert.equal(upgraded.get('homeResumeCard').hidden, false);
 assert.deepEqual(plain(upgraded, 'Array.from(wordProgress)'), previousWords);
 for (const [key, value] of durableValues) assert.equal(stored.get(key), value, 'Existing setting/time preserved: ' + key);
 await upgraded.get('homeResumeButton').click();
 assert.equal(screen(upgraded), 'quizScreen');
 assert.deepEqual(wordIds(upgraded), previousCards);
 assert.equal(upgraded.run('queue[queueIndex].id'), previousCard);
 assert.equal(upgraded.get('typedAnswer').value, 'Mein bisheriger Antwortentwurf');
 assert.equal(upgraded.run('learningMode'), 'write');
 assert.equal(upgraded.run('ratingHistory.length'), 1);
 assert.deepEqual(plain(upgraded, 'Array.from(selectedGroups)'), previousGroups);
 await upgraded.get('backButton').click();
 assert.equal(screen(upgraded), 'modeScreen');
 await upgraded.get('backButton').click();
 assert.equal(screen(upgraded), 'selectionScreen');
 await upgraded.get('homeButton').click();
 upgraded.run('saveProgress()');
 const reopened = createApp(html, stored);
 assert.equal(screen(reopened), 'subjectScreen', 'An interrupted lesson stays available from Subjects');
 await reopened.get('homeResumeButton').click();
 assert.equal(reopened.run('queue[queueIndex].id'), previousCard);
 assert.equal(reopened.get('typedAnswer').value, 'Mein bisheriger Antwortentwurf');
 await reopened.get('undoButton').click();
 assert.equal(reopened.run('queueIndex'), 0);
 assert.equal(reopened.run('ratingHistory.length'), 0);
 console.log('PASS: Previous saves reopen the intended lesson/mode without losing exact card, draft, Undo, words, times, daily goal, theme, accent or class/Unit selection; Home resume stays available.');
 console.log('All application journey checks passed in an in-memory DOM; no real browser data is touched.');
})().catch(error => {console.error(error);process.exitCode = 1;});
