    // Composition root. These adapters retain existing state/save formats while
    // keeping the domain modules independent of the UI and storage controllers.
    const cardCatalog = createVocabularyCatalog(groups);
    const vocabularyText = createSchoolVocabularyTextRules();
    const customStore = (window.LearnnovasCustomStore || globalThis.LearnnovasCustomStore).create(appStorage);
    const learningRules = createLearningRules({ successTarget: errorWordSuccessTarget, isCustomCard: isCustomVocabularyCard });
    const answerRules = createAnswerRules(groups);
    const paperRules = createPaperRules({ isAnswerCorrect: answerRules.isAnswerCorrect });
    const paperSelfRules = createPaperSelfRules(paperRules);
    const paperCodec = createPaperCodec({ catalog: cardCatalog, rules: paperRules, selfRules: paperSelfRules });
    const paperView = createPaperView({ germanText: vocabularyText.german, document: document, window: window, addText: addText, animateTask: animateContent, animateProgress: animateProgress });
    const navigationRules = createNavigationRules();
    const progressCodec = createProgressCodec({ catalog: cardCatalog, isCustomCard: isCustomVocabularyCard,
      validCount: learningRules.validCount, correctSessionStreak: learningRules.correctSessionStreak, paperCodec: paperCodec });

    // A state port, not a second copy. Existing controllers and old saves use
    // the exact same arrays/maps; round references must stay shared for Undo.
    const learningSessionState = {
      get studyCards() { return studyCards; }, set studyCards(value) { studyCards = value; },
      get availableCards() { return availableCards; }, set availableCards(value) { availableCards = value; },
      get queue() { return queue; }, set queue(value) { queue = value; },
      get queueIndex() { return queueIndex; }, set queueIndex(value) { queueIndex = value; },
      get wrongThisRound() { return wrongThisRound; }, set wrongThisRound(value) { wrongThisRound = value; },
      get roundNumber() { return roundNumber; }, set roundNumber(value) { roundNumber = value; },
      get revealed() { return revealed; }, set revealed(value) { revealed = value; },
      get ratingHistory() { return ratingHistory; }, set ratingHistory(value) { ratingHistory = value; },
      get difficulty() { return difficulty; }, set difficulty(value) { difficulty = value; },
      get sessionMode() { return sessionMode; }, set sessionMode(value) { sessionMode = value; },
      get practiceScope() { return practiceScope; }, set practiceScope(value) { practiceScope = value; }
    };
    Object.freeze(learningSessionState); // Freeze the port shape, never the shared arrays/maps or setters.

