    function resumeExercise() {
      vocabularyPackToken = null;
      if (!resumableExercise) {
        const completed = completedExerciseScreen();
        if (!completed) return;
        modeChoiceMode = null;
        if (completed === paperResultScreen) { renderPaperTest(); openLearningScreen(paperResultScreen); }
        else { showFinish(); focusScreenHeading(finishScreen); }
        saveProgress();
        return;
      }
      let restored;
      try { restored = readResumableExercise(resumableExercise); }
      catch (error) { resumableExercise = null; updateResumeExercise(); return; }
      const saved = restored.session;
      modeChoiceMode = null;
      learningMode = resumableExercise.learningMode;
      practiceScope = resumableExercise.practiceScope;
      availableCards = restored.available;
      studyCards = saved.studyCards;
      queue = saved.queue;
      queueIndex = saved.queueIndex;
      wrongThisRound = saved.wrongThisRound;
      roundNumber = saved.roundNumber;
      difficulty = saved.difficulty;
      ratingHistory = saved.history;
      sessionMode = saved.mode;
      studyOrder = saved.order;
      restoreErrorContext(restored.errorContext, studyCards);
      updateCustomModeContext();
      progressLoadWarning = "";
      if (saved.paper) restorePaperTest(saved.paper);
      else { clearPaperPhotos(); paperState = null; showScreen(quizScreen); showCard(); restoreProgressFrame(saved); }
      saveProgress();
    }

