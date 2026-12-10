    function progressSnapshot() {
      return progressCodec.snapshot({
        studyCards, availableCards, queue, queueIndex, wrongThisRound, roundNumber, sessionMode, studyOrder,
        difficulty, ratingHistory, learningMode, practiceScope, revealed, typedEvaluation, typedSolutionShown,
        typedValue: typedAnswer.value, selectedGrades, selectedGroups, wordProgress, paperState,
        errorContext: snapshotErrorContext(),
        screen: (currentScreen === newsScreen ? newsReturnScreen : currentScreen).id
      });
    }

    function requireProgress(condition) {
      return progressCodec.requireProgress(condition);
    }

    function readProgressCards(ids) {
      return progressCodec.readProgressCards(ids);
    }

    function readWordProgress(record, card) {
      return progressCodec.readWordProgress(record, card);
    }

    function readProgressFrame(frame) {
      return progressCodec.readProgressFrame(frame);
    }

    function readProgressSession(saved) {
      return progressCodec.readProgressSession(saved);
    }

    function readResumableExercise(data) {
      return progressCodec.readResumableExercise(data);
    }

