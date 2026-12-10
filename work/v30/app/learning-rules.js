    // Domain rules: state is supplied explicitly; no DOM, storage or navigation.
    function createLearningRules(options) {
      const successTarget = options.successTarget;
      const isCustomCard = options.isCustomCard;
      const random = options.random || function () { return Math.random(); };

      function validCount(count) {
        return Number.isSafeInteger(count) && count >= 0;
      }

      function correctSessionStreak(record) {
        if (!record) return 0;
        if (validCount(record.correctSessionStreak)) return Math.min(successTarget, record.correctSessionStreak);
        if (!record.lastCorrect || !record.correct) return 0;
        // Older totals cannot establish consecutive clean learning sessions.
        if (!record.incorrect && !record.lastSessionHadError) return Math.min(successTarget, record.correct);
        return record.lastSessionHadError === false ? 1 : 0;
      }

      function needsPractice(card, words) {
        const record = words.get(card.id);
        return Boolean(record && (record.correct || record.incorrect)
          && (record.incorrect > 0 || !record.lastCorrect || record.lastSessionHadError)
          && correctSessionStreak(record) < successTarget);
      }

      function shuffle(cards, order) {
        const result = cards.slice();
        if (order === "original" && result.length && result.every(isCustomCard)) return result;
        for (let index = result.length - 1; index > 0; index -= 1) {
          const other = Math.floor(random() * (index + 1));
          const temporary = result[index];
          result[index] = result[other];
          result[other] = temporary;
        }
        return result;
      }

      function start(state, cards, mode, order) {
        state.studyCards = cards.slice();
        state.queue = shuffle(cards, order);
        state.queueIndex = 0;
        state.wrongThisRound = [];
        state.roundNumber = 1;
        state.revealed = false;
        state.ratingHistory = [];
        state.sessionMode = mode;
      }

      function choose(state, cards) {
        const order = cards.every(isCustomCard) ? "original" : "random";
        state.availableCards = cards.slice();
        state.studyCards = [];
        state.queue = [];
        state.queueIndex = 0;
        state.wrongThisRound = [];
        state.ratingHistory = [];
        state.difficulty = new Map();
        state.practiceScope = "all";
        return order;
      }

      function modeChoice(cards, words, scope) {
        const mistakes = cards.filter(function (card) { return needsPractice(card, words); }).length;
        const chosenScope = mistakes ? scope : "all";
        return { mistakes, scope: chosenScope, total: cards.length,
          count: chosenScope === "mistakes" ? mistakes : cards.length };
      }

      function ratingFrame(state, previousWordProgress, eventId, frame) {
        // Round array references intentionally stay shared for saved Undo history.
        const card = state.queue[state.queueIndex];
        return {
          queue: state.queue, queueIndex: state.queueIndex,
          wrongThisRound: state.wrongThisRound, wrongCount: state.wrongThisRound.length,
          roundNumber: state.roundNumber, difficultyBefore: state.difficulty.get(card.id) || 0,
          wordProgressBefore: previousWordProgress, progressEventId: eventId,
          sessionMode: state.sessionMode, revealed: state.revealed,
          typedValue: frame.typedValue, typedEvaluation: frame.typedEvaluation,
          typedSolutionShown: frame.typedSolutionShown
        };
      }

      function wordResult(card, previous, wasCorrect, firstAttempt, hadError, practicedAt) {
        const previousStreak = correctSessionStreak(previous);
        return {
          english: card.english, german: card.german,
          correct: (previous ? previous.correct : 0) + (wasCorrect ? 1 : 0),
          incorrect: (previous ? previous.incorrect : 0) + (wasCorrect ? 0 : 1),
          lastCorrect: wasCorrect, lastPracticed: practicedAt,
          // Repeat rounds preserve the result of the session's first attempt.
          lastSessionHadError: firstAttempt ? !wasCorrect : !wasCorrect || Boolean(previous && previous.lastSessionHadError) || hadError,
          correctSessionStreak: !wasCorrect ? 0 : firstAttempt ? Math.min(successTarget, previousStreak + 1) : previousStreak
        };
      }

      function isLastWordRetry(frame, previous) {
        // A new one-word round can follow the last answer of a larger round.
        // Count that earlier miss only if there were no other unresolved words.
        return Boolean(frame?.queue.length === 1 && previous &&
          frame.roundNumber === previous.roundNumber + 1 &&
          previous.queueIndex === previous.queue.length - 1 && previous.wrongCount === 0 &&
          previous.queue[previous.queueIndex].id === frame.queue[0].id);
      }

      function unfinishedLastWord(state) {
        const last = state.ratingHistory.at(-1), previous = state.ratingHistory.at(-2);
        if (!isLastWordRetry(last, previous)) return null;
        const card = last.queue[0];
        return (state.difficulty.get(card.id) || 0) > last.difficultyBefore ? card : null;
      }

      function advance(state, card, wasCorrect) {
        if (!wasCorrect) {
          state.difficulty.set(card.id, (state.difficulty.get(card.id) || 0) + 1);
          const last = state.ratingHistory.at(-1), previous = state.ratingHistory.at(-2);
          if (!isLastWordRetry(last, previous)) state.wrongThisRound.push(card);
        }
        state.queueIndex += 1;
      }

      function restoreRound(state, previous) {
        state.queue = previous.queue;
        state.queueIndex = previous.queueIndex;
        state.wrongThisRound = previous.wrongThisRound;
        state.wrongThisRound.length = previous.wrongCount;
        state.roundNumber = previous.roundNumber;
        return state.queue[state.queueIndex];
      }

      function restoreDifficulty(state, cardId, previous) {
        if (previous.difficultyBefore) state.difficulty.set(cardId, previous.difficultyBefore);
        else state.difficulty.delete(cardId);
        state.sessionMode = previous.sessionMode;
      }

      function repeatWrong(state, order) {
        if (!state.wrongThisRound.length) return false;
        const missed = state.wrongThisRound;
        state.wrongThisRound = [];
        state.queue = shuffle(missed, order);
        state.queueIndex = 0;
        state.roundNumber += 1;
        return true;
      }

      function difficultCards(cards, difficulty) {
        return cards.filter(function (card) { return (difficulty.get(card.id) || 0) > 0; })
          .sort(function (a, b) { return (difficulty.get(b.id) || 0) - (difficulty.get(a.id) || 0); });
      }

      return Object.freeze({ validCount, correctSessionStreak, needsPractice, shuffle, start, choose, modeChoice,
        ratingFrame, wordResult, advance, restoreRound, restoreDifficulty, repeatWrong, difficultCards, unfinishedLastWord });
    }

