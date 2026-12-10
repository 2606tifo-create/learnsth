    function showFinish() {
      const missed = learningRules.difficultCards(studyCards, difficulty);
      renderFinish({ missed: missed.slice(0, 5).map(function (card) { return { card: card, count: difficulty.get(card.id) || 0 }; }),
        canUndo: ratingHistory.length > 0, count: studyCards.length, sessionMode: sessionMode,
        roundNumber: roundNumber, learningMode: learningMode }, {
        undo: undoLastRating,
        practiceDifficult: function () { startSession(missed.slice(0, 5), "focus"); },
        chooseSelection: function () { openLearningScreen(studyCards.every(isCustomVocabularyCard) ? customListsScreen : selectionScreen); }
      });
      const unfinished = learningRules.unfinishedLastWord(learningSessionState);
      if (unfinished) renderUnfinishedVocabulary(unfinished);
      showScreen(finishScreen);
    }

