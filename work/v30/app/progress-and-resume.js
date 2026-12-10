    function rememberResumableExercise(snapshot) {
      if (typeof progressStore !== "undefined" && progressStore && progressStore.hasBaseline()) {
        const serialized = progressStore.readResume();
        if (serialized) readResumableExercise(JSON.parse(serialized));
        resumableExercise = serialized ? JSON.parse(serialized) : null;
        lastResumableExerciseSnapshot = serialized;
        return;
      }
      if (!snapshot.session) return;
      const session = snapshot.session;
      const round = session.rounds[session.round];
      const active = session.kind === "paper" ? session.paper.stage !== "result" : session.queueIndex < round.queue.length;
      resumableExercise = active ? {
        version: 1, learningMode: snapshot.learningMode, practiceScope: snapshot.practiceScope,
        available: snapshot.available, vocabulary: snapshot.vocabulary, session: session
      } : null;
      if (resumableExercise && snapshot.errorContext) resumableExercise.errorContext = snapshot.errorContext;
      const serialized = resumableExercise ? JSON.stringify(resumableExercise) : null;
      if (serialized !== lastResumableExerciseSnapshot) {
        if (serialized) appStorage.setItem(resumableExerciseStorageKey, serialized);
        else appStorage.removeItem(resumableExerciseStorageKey);
        lastResumableExerciseSnapshot = serialized;
      }
    }

    function loadResumableExercise() {
      try {
        const serialized = typeof progressStore !== "undefined" && progressStore
          ? progressStore.readResume() : appStorage.getItem(resumableExerciseStorageKey);
        if (serialized) {
          const data = JSON.parse(serialized);
          readResumableExercise(data);
          resumableExercise = data;
          lastResumableExerciseSnapshot = serialized;
        }
        // Adopt a previously saved lesson when updating from versions without this button.
        rememberResumableExercise(progressSnapshot());
      } catch (error) {
        // A damaged separate save must not affect the main learning statistics.
        resumableExercise = null;
        lastResumableExerciseSnapshot = null;
        try { rememberResumableExercise(progressSnapshot()); } catch (storageError) { progressStorageAvailable = false; }
      }
      updateResumeExercise();
    }

    function saveProgress() {
      if (!progressReady || !launchReady || launchRestoring) return;
      clearTimeout(progressSaveTimer);
      progressSaveTimer = null;
      let data = null;
      let changed = false;
      try {
        data = progressSnapshot();
        const snapshot = JSON.stringify(data);
        // Closing an unchanged older tab must not overwrite a newer learning round.
        if (snapshot !== lastProgressSnapshot) {
          changed = true;
          if (typeof progressStore !== "undefined" && progressStore) {
            const result = progressStore.save(data);
            adoptSharedWordProgress(result.data.words);
            lastProgressSnapshot = JSON.stringify(progressSnapshot());
          } else {
            appStorage.setItem(progressStorageKey, snapshot);
            lastProgressSnapshot = snapshot;
          }
          progressStorageAvailable = !(typeof browserStorage !== "undefined" && browserStorage.isTemporary());
        }
      } catch (error) {
        progressStorageAvailable = false;
      }
      if (changed) {
        try { rememberResumableExercise(data); } catch (error) { progressStorageAvailable = false; }
      }
      updateProgressStorageNote();
      updateResumeExercise();
    }

    function scheduleProgressSave() {
      if (!progressReady) return;
      clearTimeout(progressSaveTimer);
      progressSaveTimer = setTimeout(saveProgress, 200);
    }

    function adoptSharedWordProgress(words) {
      const shared = new Map();
      words.forEach(function (pair) {
        try {
          requireProgress(Array.isArray(pair) && cardCatalog.has(pair[0]));
          shared.set(pair[0], readWordProgress(pair[1], cardCatalog.get(pair[0])));
        } catch (error) { /* Keep outdated records in storage, outside the active catalog. */ }
      });
      wordProgress = shared;
    }

    function syncSharedWordProgress() {
      if (!progressStore || !progressReady) return;
      try {
        const dirty = JSON.stringify(progressSnapshot()) !== lastProgressSnapshot;
        const words = progressStore.words();
        if (!words) return;
        adoptSharedWordProgress(words);
        // Receiving another tab's results is not a local lesson edit.
        if (!dirty) lastProgressSnapshot = JSON.stringify(progressSnapshot());
        if (currentScreen === dashboardScreen) renderDashboard();
        if (currentScreen === modeScreen) renderModeChoices();
      } catch (error) {
        progressStorageAvailable = false;
        updateProgressStorageNote();
      }
    }

    function validProgressCount(count) {
      return learningRules.validCount(count);
    }

    function getCorrectSessionStreak(record) {
      return learningRules.correctSessionStreak(record);
    }

    function loadProgress() {
      let data;
      try {
        if (typeof LearnnovasProgressStore !== "undefined") {
          progressStore = LearnnovasProgressStore.create(appStorage, {
            progressKey: progressStorageKey, resumeKey: resumableExerciseStorageKey, successTarget: errorWordSuccessTarget
          });
        }
        const saved = typeof progressStore !== "undefined" && progressStore
          ? progressStore.read() : appStorage.getItem(progressStorageKey);
        if (typeof browserStorage !== "undefined" && browserStorage.isTemporary()) progressStorageAvailable = false;
        if (!saved) { updateGradeView(); return; }
        data = JSON.parse(saved);
        requireProgress(data && data.version === 1 && Array.isArray(data.words));
      } catch (error) {
        if (data === undefined && !(error instanceof SyntaxError)) progressStorageAvailable = false;
        else progressLoadWarning = "Der gespeicherte Lernstand konnte nicht geladen werden. Du kannst neu starten.";
        updateGradeView();
        return;
      }
      data.words.forEach(function (pair) {
        try {
          requireProgress(Array.isArray(pair) && cardCatalog.has(pair[0]));
          wordProgress.set(pair[0], readWordProgress(pair[1], cardCatalog.get(pair[0])));
        } catch (error) { /* Ignore outdated words without losing the other records. */ }
      });
      if (Array.isArray(data.grades)) data.grades.forEach(function (grade) { if ([1, 2, 3, 4].includes(grade)) selectedGrades.add(grade); });
      if (Array.isArray(data.groups)) data.groups.forEach(function (id) {
        const group = schoolSections.groupFor(id);
        if (group && selectedGrades.has(group.grade)) selectedGroups.add(id);
      });
      learningMode = ["write", "paper"].includes(data.learningMode) ? data.learningMode : "cards";
      practiceScope = ["mistakes", "mistakes-all", "legacy"].includes(data.practiceScope) ? data.practiceScope : "all";
      updateGradeView();
      try {
        requireProgress(Array.isArray(data.vocabulary));
        data.vocabulary.forEach(function (entry) {
          const card = Array.isArray(entry) && cardCatalog.get(entry[0]);
          requireProgress(card && card.english === entry[1] && card.german === entry[2]);
        });
        availableCards = readProgressCards(data.available);
        const saved = data.session === null ? null : readProgressSession(data.session);
        if (saved) {
          studyCards = saved.studyCards;
          queue = saved.queue;
          queueIndex = saved.queueIndex;
          wrongThisRound = saved.wrongThisRound;
          roundNumber = saved.roundNumber;
          difficulty = saved.difficulty;
          ratingHistory = saved.history;
          sessionMode = saved.mode;
      studyOrder = saved.order;
      updateCustomModeContext();
          revealed = saved.revealed;
          typedAnswer.value = saved.typedValue;
          typedEvaluation = saved.typedEvaluation;
          typedSolutionShown = saved.typedSolutionShown;
          restoreErrorContext(data.errorContext, studyCards);
          if (saved.paper) restorePaperTest(saved.paper);
        }
        if (saved && saved.paper) {
          requireProgress(learningMode === "paper");
        } else if (data.screen === quizScreen.id) {
          requireProgress(saved && queueIndex < queue.length);
          showScreen(quizScreen);
          showCard();
          restoreProgressFrame(saved);
        } else if (data.screen === finishScreen.id) {
          requireProgress(saved && queueIndex === queue.length && wrongThisRound.length === 0);
          showFinish();
        } else if (data.screen === modeScreen.id) {
          requireProgress(availableCards.length > 0);
          renderModeChoices();
          showScreen(modeScreen);
        } else if (data.screen === settingsScreen.id) showScreen(settingsScreen);
        else if (data.screen === dashboardScreen.id) showScreen(dashboardScreen);
      } catch (error) {
        studyCards = []; availableCards = []; queue = []; wrongThisRound = []; ratingHistory = [];
        difficulty = new Map(); queueIndex = 0; roundNumber = 1; revealed = false; typedEvaluation = null; typedSolutionShown = false;
        progressLoadWarning = "Diese Lernrunde konnte nicht wiederhergestellt werden. Dein übriger Lernstand bleibt erhalten.";
        showScreen(selectionScreen);
      }
    }

