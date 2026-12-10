    let writingEnterHeld = false;
    let writingComposing = false;

    function handleWritingEnter(event) {
      if (event.key !== "Enter") return;
      event.preventDefault();
      if (event.repeat || writingEnterHeld || writingComposing || event.isComposing || event.keyCode === 229 || event.ctrlKey || event.altKey || event.metaKey) return;
      writingEnterHeld = true;
      submitTypedAnswer(event);
    }

    function releaseWritingEnter(event) {
      if (!event || event.key === "Enter") writingEnterHeld = false;
    }

    function showTypedFeedback(wasCorrect, solutionShown = false) {
      typedEvaluation = wasCorrect;
      typedSolutionShown = solutionShown;
      revealed = true;
      renderTypedFeedback(wasCorrect, solutionShown);
      saveProgress();
    }

    function submitTypedAnswer(event) {
      event.preventDefault();
      if (learningMode !== "write" || quizScreen.hidden || writingComposing || event.isComposing) return;
      if (typedEvaluation !== null) { rateCard(typedEvaluation); return; }
      if (!typedAnswer.value.trim()) {
        answerHint.textContent = "Schreib zuerst deine englische Antwort.";
        animateContent(answerHint, 0);
        typedAnswer.focus({ preventScroll: true });
        return;
      }
      showTypedFeedback(isAnswerCorrect(typedAnswer.value, queue[queueIndex].english));
    }

    function showTypedSolution() {
      if (learningMode !== "write" || quizScreen.hidden || typedEvaluation !== null) return;
      showTypedFeedback(false, true);
    }

