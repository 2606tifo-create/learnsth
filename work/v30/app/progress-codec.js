    // Explicit dependencies only; this module does not access browser APIs.
    function createProgressCodec(options) {
      const cardCatalog = options.catalog;
      const isCustomVocabularyCard = options.isCustomCard;
      const validProgressCount = options.validCount;
      const getCorrectSessionStreak = options.correctSessionStreak;
      const paperCodec = options.paperCodec;

      function snapshot(state) {
        const rounds = [];
        const roundIndexes = new Map();
        function roundIndex(cards, wrong) {
          if (!roundIndexes.has(cards)) {
            roundIndexes.set(cards, rounds.length);
            rounds.push({ queue: cards.map(function (card) { return card.id; }), wrong: wrong.map(function (card) { return card.id; }) });
          }
          return roundIndexes.get(cards);
        }
        // Store each round once, so saving a long lesson does not copy its queue for every answer.
        const history = state.ratingHistory.map(function (previous) {
          return {
            round: roundIndex(previous.queue, previous.wrongThisRound),
            queueIndex: previous.queueIndex,
            wrongCount: previous.wrongCount,
            roundNumber: previous.roundNumber,
            difficultyBefore: previous.difficultyBefore,
            wordProgressBefore: previous.wordProgressBefore,
            progressEventId: previous.progressEventId || null,
            revealed: previous.revealed,
            typedValue: previous.typedValue,
            typedEvaluation: previous.typedEvaluation,
            typedSolutionShown: previous.typedSolutionShown
          };
        });
        const session = state.studyCards.length ? {
          cards: state.studyCards.map(function (card) { return card.id; }),
          round: roundIndex(state.queue, state.wrongThisRound),
          queueIndex: state.queueIndex,
          roundNumber: state.roundNumber,
          mode: state.sessionMode,
          order: state.studyOrder,
          difficulty: Array.from(state.difficulty),
          history: history,
          rounds: rounds,
          revealed: state.revealed,
          typedValue: state.typedValue,
          typedEvaluation: state.typedEvaluation,
          typedSolutionShown: state.typedSolutionShown
        } : null;
        if (session && state.learningMode === "paper") {
          session.kind = "paper";
          session.paper = paperCodec.snapshot(state.paperState);
        }
        const cardIds = new Set(state.availableCards.map(function (card) { return card.id; }));
        if (session) {
          session.cards.forEach(function (id) { cardIds.add(id); });
          rounds.forEach(function (round) { round.queue.forEach(function (id) { cardIds.add(id); }); });
        }
        const result = {
          version: 1,
          screen: state.screen,
          learningMode: state.learningMode,
          practiceScope: state.practiceScope,
          grades: Array.from(state.selectedGrades),
          groups: Array.from(state.selectedGroups),
          available: state.availableCards.map(function (card) { return card.id; }),
          vocabulary: Array.from(cardIds, function (id) {
            const card = cardCatalog.get(id);
            return [id, card.english, card.german];
          }),
          words: Array.from(state.wordProgress),
          session: session
        };
        if (state.errorContext) result.errorContext = state.errorContext;
        return result;
      }

      function requireProgress(condition) {
        if (!condition) throw new Error("Invalid saved progress");
      }

      function readProgressCards(ids) {
        requireProgress(Array.isArray(ids) && ids.length <= cardCatalog.size && new Set(ids).size === ids.length);
        return ids.map(function (id) {
          const card = cardCatalog.get(id);
          requireProgress(Boolean(card));
          return card;
        });
      }

      function readWordProgress(record, card) {
        requireProgress(record && record.english === card.english && record.german === card.german);
        requireProgress(validProgressCount(record.correct) && validProgressCount(record.incorrect));
        requireProgress(typeof record.lastCorrect === "boolean" && Number.isFinite(record.lastPracticed) && record.lastPracticed >= 0);
        requireProgress(record.lastSessionHadError === undefined || typeof record.lastSessionHadError === "boolean");
        requireProgress(record.correctSessionStreak === undefined || validProgressCount(record.correctSessionStreak));
        return {
          english: card.english, german: card.german,
          correct: record.correct, incorrect: record.incorrect,
          lastCorrect: record.lastCorrect, lastPracticed: record.lastPracticed,
          // Earlier saves have no session result; keep their previous mistakes available to practise.
          lastSessionHadError: record.lastSessionHadError === undefined ? record.incorrect > 0 || !record.lastCorrect : record.lastSessionHadError,
          correctSessionStreak: getCorrectSessionStreak(record)
        };
      }

      function readProgressFrame(frame) {
        requireProgress(typeof frame.revealed === "boolean" && typeof frame.typedValue === "string");
        requireProgress(frame.typedEvaluation === null || typeof frame.typedEvaluation === "boolean");
        requireProgress(typeof frame.typedSolutionShown === "boolean");
        requireProgress(!frame.typedSolutionShown || frame.typedEvaluation === false);
        requireProgress(frame.typedEvaluation === null || frame.revealed);
        return { revealed: frame.revealed, typedValue: frame.typedValue, typedEvaluation: frame.typedEvaluation, typedSolutionShown: frame.typedSolutionShown };
      }

      function readProgressSession(saved) {
        requireProgress(saved && (saved.mode === "all" || saved.mode === "focus"));
        const cards = readProgressCards(saved.cards);
        requireProgress(cards.length > 0 && Array.isArray(saved.rounds) && saved.rounds.length > 0);
        const cardIds = new Set(cards.map(function (card) { return card.id; }));
        const rounds = saved.rounds.map(function (round) {
          const roundQueue = readProgressCards(round.queue);
          const wrong = readProgressCards(round.wrong);
          requireProgress(roundQueue.length > 0 && roundQueue.every(function (card) { return cardIds.has(card.id); }));
          const ids = new Set(roundQueue.map(function (card) { return card.id; }));
          requireProgress(wrong.every(function (card) { return ids.has(card.id); }));
          return { queue: roundQueue, wrong: wrong };
        });
        requireProgress(validProgressCount(saved.round) && Boolean(rounds[saved.round]));
        const round = rounds[saved.round];
        requireProgress(validProgressCount(saved.queueIndex) && saved.queueIndex <= round.queue.length);
        requireProgress(validProgressCount(saved.roundNumber) && saved.roundNumber > 0);
        requireProgress(round.wrong.every(function (card) { return round.queue.indexOf(card) < saved.queueIndex; }));
        requireProgress(Array.isArray(saved.difficulty) && Array.isArray(saved.history));
        const savedDifficulty = new Map(saved.difficulty.map(function (pair) {
          requireProgress(Array.isArray(pair) && cardCatalog.has(pair[0]) && validProgressCount(pair[1]));
          return [pair[0], pair[1]];
        }));
        const history = saved.history.map(function (previous) {
          requireProgress(validProgressCount(previous.round) && Boolean(rounds[previous.round]));
          const previousRound = rounds[previous.round];
          requireProgress(validProgressCount(previous.queueIndex) && previous.queueIndex < previousRound.queue.length);
          requireProgress(validProgressCount(previous.wrongCount) && previous.wrongCount <= previousRound.wrong.length);
          requireProgress(validProgressCount(previous.roundNumber) && previous.roundNumber > 0 && previous.roundNumber <= saved.roundNumber);
          requireProgress(validProgressCount(previous.difficultyBefore));
          const card = previousRound.queue[previous.queueIndex];
          return Object.assign(readProgressFrame(previous), {
            queue: previousRound.queue, queueIndex: previous.queueIndex,
            wrongThisRound: previousRound.wrong, wrongCount: previous.wrongCount,
            roundNumber: previous.roundNumber, sessionMode: saved.mode,
            difficultyBefore: previous.difficultyBefore,
            wordProgressBefore: previous.wordProgressBefore === null ? null : readWordProgress(previous.wordProgressBefore, card),
            progressEventId: typeof previous.progressEventId === "string" ? previous.progressEventId : null
          });
        });
        const paper = saved.kind === "paper" ? paperCodec.read(saved.paper) : null;
        if (paper) {
          requireProgress(paper.roundNumber === saved.roundNumber && paper.tasks.length === round.queue.length);
          requireProgress(paper.tasks.every(function (task, index) { return task.cardId === round.queue[index].id; }));
          requireProgress(saved.queueIndex === (paper.stage === "result" ? round.queue.length : 0));
        }
        return Object.assign(readProgressFrame(saved), {
          studyCards: cards, queue: round.queue, wrongThisRound: round.wrong,
          queueIndex: saved.queueIndex, roundNumber: saved.roundNumber,
          difficulty: savedDifficulty, history: history, mode: saved.mode, paper: paper,
          order: saved.order === "original" && cards.every(isCustomVocabularyCard) ? "original" : "random"
        });
      }

      function readResumableExercise(data) {
        requireProgress(data && data.version === 1 && Array.isArray(data.vocabulary));
        requireProgress(["cards", "write", "paper"].includes(data.learningMode));
        requireProgress(["all", "mistakes", "mistakes-all", "legacy"].includes(data.practiceScope));
        const vocabularyIds = new Set();
        data.vocabulary.forEach(function (entry) {
          const card = Array.isArray(entry) && cardCatalog.get(entry[0]);
          requireProgress(card && card.english === entry[1] && card.german === entry[2]);
          vocabularyIds.add(card.id);
        });
        const available = readProgressCards(data.available);
        const session = readProgressSession(data.session);
        requireProgress((data.learningMode === "paper") === Boolean(session.paper));
        requireProgress(session.queueIndex < session.queue.length);
        requireProgress(session.studyCards.every(function (card) { return vocabularyIds.has(card.id); }));
        requireProgress(available.every(function (card) { return vocabularyIds.has(card.id); }));
        const context = data.errorContext ? paperCodec.readErrorContext(data.errorContext) : null;
        return { available: available, session: session, errorContext: context };
      }

      return Object.freeze({ snapshot, requireProgress, readProgressCards, readWordProgress, readProgressFrame, readProgressSession, readResumableExercise });
    }

