    function updateWritingViewport() {
      const viewport = window.visualViewport;
      const root = document.documentElement;
      const isQuiz = !quizScreen.hidden;
      const height = viewport ? viewport.height : window.innerHeight;
      document.body.classList.toggle("compact-quiz", isQuiz && height < 520);
      document.body.classList.toggle("quiz-tiny-viewport", isQuiz && height < 280);
      if (viewport && isQuiz) {
        root.style.setProperty("--writing-viewport-height", viewport.height + "px");
        root.style.setProperty("--writing-viewport-top", viewport.offsetTop + "px");
      } else {
        root.style.removeProperty("--writing-viewport-height");
        root.style.removeProperty("--writing-viewport-top");
      }
      const isPaper = document.body.classList.contains("paper-writing-active");
      document.body.classList.toggle("compact-paper", isPaper && height < 520);
      if (viewport && isPaper) {
        root.style.setProperty("--paper-viewport-height", viewport.height + "px");
        root.style.setProperty("--paper-viewport-top", viewport.offsetTop + "px");
      } else {
        root.style.removeProperty("--paper-viewport-height");
        root.style.removeProperty("--paper-viewport-top");
      }
      // Measure after the flex layout and viewport dimensions have settled.
      updateFullscreenViewport(viewport);
      requestAnimationFrame(function () { paperView.fitTask(); fitStudyCardText(); });
    }

    function renderTypedFeedback(wasCorrect, solutionShown = false) {
      typedAnswer.readOnly = true;
      typedAnswer.setAttribute("aria-invalid", String(!wasCorrect));
      typedAnswer.classList.toggle("is-correct", wasCorrect);
      answerWord.hidden = false;
      answerHint.hidden = false;
      renderAnswerVerdict(answerHint, wasCorrect ? "correct" : solutionShown ? "solution" : "incorrect");
      answerHint.classList.toggle("is-correct", wasCorrect);
      answerHint.classList.toggle("is-wrong", !wasCorrect);
      checkAnswerButton.textContent = "Weiter";
      checkAnswerButton.focus({ preventScroll: true });
      showSolutionButton.hidden = true;
      animateContent(answerWord);
      animateContent(answerHint, 0);
      animateRating(wasCorrect);
      requestAnimationFrame(fitStudyCardText);
    }

