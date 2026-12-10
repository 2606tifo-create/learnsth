    // Pending presentation choice; never stored as an active lesson mode.
    let modeChoiceMode = null;

    function shuffle(items) {
      return learningRules.shuffle(items, studyOrder);
    }

    function startSession(cards, mode) {
      clearPaperPhotos(); paperState = null;
      learningRules.start(learningSessionState, cards, mode, studyOrder);
      captureErrorSelection(cards);
      progressLoadWarning = "";
      quizHint.textContent = "";
      showScreen(quizScreen);
      showCard();
      saveProgress();
    }

    function startSelected() {
      const chosen = activeGroups()
        .flatMap(function (group) { return schoolSections.cards(group, selectedGroups); });
      chooseLearningMode(chosen);
    }

    function chooseLearningMode(cards, showChoice = true) {
      if (!cards.length) return;
      vocabularyPackToken = null;
      studyOrder = learningRules.choose(learningSessionState, cards);
      clearPaperPhotos(); paperState = null;
      currentErrorSources = new Map(); currentErrorTargets = new Map(); errorSessionId = "";
      modeChoiceMode = null;
      document.getElementById("additionalErrorChoices").open = false;
      renderModeChoices();
      if(showChoice)showScreen(modeScreen);
      saveProgress();
    }

    function startModeSession(mode) {
      const cards = cardsForPractice(mode, practiceScope);
      if (!cards.length) { renderModeChoices(); return; }
      learningMode = mode;
      modeChoiceMode = null;
      if (mode === "paper") { startPaperTest(cards); return; }
      startSession(cards, "all");
    }

    function renderModeChoices() {
      updateCustomModeContext();
      const errors = readModeErrors();
      const counts = Object.fromEntries(["cards", "write", "paper"].map(function (mode) { return [mode, cardsForPractice(mode, "mistakes", errors).length]; }));
      const all = cardsForPractice("cards", "mistakes-all", errors).length;
      const legacy = cardsForPractice("cards", "legacy", errors).length;
      if (!["all", "mistakes", "mistakes-all", "legacy"].includes(practiceScope)) practiceScope = "all";
      const choice = { selectedMode: modeChoiceMode, scope: practiceScope, total: availableCards.length,
        mistakes: modeChoiceMode ? counts[modeChoiceMode] : 0, counts: counts, all: all, legacy: legacy };
      renderModeChoiceView(choice);
    }

    function selectLearningMode(mode) {
      if (!["cards", "write", "paper"].includes(mode) || !availableCards.length) return;
      modeChoiceMode = mode;
      if (!cardsForPractice(mode, practiceScope).length) practiceScope = "all";
      renderModeChoices();
      updateNavigation();
      resetScreenScroll();
      focusScreenHeading(modeScreen);
      rememberLaunch(modeScreen);
    }

    function backToLearningModes() {
      if (currentScreen !== modeScreen || !modeChoiceMode) return false;
      modeChoiceMode = null;
      renderModeChoices();
      updateNavigation();
      resetScreenScroll();
      focusScreenHeading(modeScreen);
      return true;
    }

    function showCard() {
      const card = queue[queueIndex];
      if (!card) { finishRound(); return; }
      renderLearningCard(card);
    }

    function startDashboardPractice(event) {
      event.preventDefault();
      if (dashboardScreen.hidden || !updateDashboardPractice(true)) return;
      const mistakes = frequentMistakes();
      const count = dashboardPracticeCount.valueAsNumber;
      if (count > mistakes.length) { renderDashboard(); return; }
      chooseLearningMode(mistakes.slice(0, count).map(function (record) { return record.card; }));
      practiceScope = "mistakes-all"; renderModeChoices(); saveProgress();
    }

    function revealAnswer() {
      if (revealed || learningMode !== "cards") return;
      revealed = true;
      renderRevealedAnswer();
      saveProgress();
    }

    function rateCard(wasCorrect) {
      if (learningMode === "write") {
        if (typedEvaluation === null) return;
        wasCorrect = typedEvaluation;
      }
      if (!revealed && !wasCorrect) return;
      const card = queue[queueIndex];
      const previousWordProgress = wordProgress.get(card.id) || null;
      const practicedAt = Date.now();
      const progressEventId = typeof progressStore !== "undefined" && progressStore
        ? progressStore.rate(card, wasCorrect, roundNumber === 1, (difficulty.get(card.id) || 0) > 0, practicedAt, errorContextFor(card)) : null;
      ratingHistory.push(learningRules.ratingFrame(learningSessionState, previousWordProgress, progressEventId, {
        typedValue: typedAnswer.value, typedEvaluation: typedEvaluation, typedSolutionShown: typedSolutionShown
      }));
      wordProgress.set(card.id, learningRules.wordResult(card, previousWordProgress, wasCorrect, roundNumber === 1, (difficulty.get(card.id) || 0) > 0, practicedAt));
      learningRules.advance(learningSessionState, card, wasCorrect);
      if (queueIndex >= queue.length) {
        const remaining = wrongThisRound.length;
        if (remaining) {
          quizHint.textContent = remaining + (remaining === 1 ? " Wort kommt am Ende noch einmal." : " Wörter kommen am Ende noch einmal.");
        }
        finishRound();
      } else {
        showCard();
      }
      if (!quizScreen.hidden) animateRating(wasCorrect);
      saveProgress();
    }

    function undoLastRating() {
      const previous = ratingHistory.pop();
      if (!previous) return;
      const cardId = learningRules.restoreRound(learningSessionState, previous).id;
      if (typeof progressStore !== "undefined" && progressStore) {
        progressStore.undo(previous.progressEventId, queue[queueIndex], previous.wordProgressBefore,
          (difficulty.get(cardId) || 0) === previous.difficultyBefore);
      }
      learningRules.restoreDifficulty(learningSessionState, cardId, previous);
      if (previous.wordProgressBefore) wordProgress.set(cardId, previous.wordProgressBefore);
      else wordProgress.delete(cardId);
      showScreen(quizScreen);
      showCard();
      if (learningMode === "write") {
        typedAnswer.value = previous.typedValue;
        if (previous.typedEvaluation !== null) showTypedFeedback(previous.typedEvaluation, previous.typedSolutionShown);
      } else if (previous.revealed) revealAnswer();
      quizHint.textContent = "Letzte Bewertung rückgängig gemacht.";
      saveProgress();
    }

    function finishRound() {
      renderCompletedRound();
      if (learningRules.repeatWrong(learningSessionState, studyOrder)) {
        captureErrorTargets(queue);
        showCard();
      } else {
        showFinish();
      }
    }

    function repeatCompletedSelection() {
      if (!studyCards.length) return;
      const repeatedCards = studyCards.slice();
      const repeatedMode = sessionMode;
      difficulty = new Map();
      startSession(repeatedCards, repeatedMode);
    }

