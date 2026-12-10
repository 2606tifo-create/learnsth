    function renderModeChoiceView(choice) {
      const mistakes = choice.mistakes;
      const selectingMode = !choice.selectedMode;
      document.getElementById("learningPracticeChoices").hidden = selectingMode;
      allWordsFilter.checked = choice.scope === "all";
      mistakesFilter.checked = choice.scope === "mistakes";
      mistakesFilter.disabled = mistakes === 0;
      allMistakesFilter.checked = choice.scope === "mistakes-all";
      legacyMistakesFilter.checked = choice.scope === "legacy";
      allMistakesFilter.disabled = choice.all === 0;
      legacyMistakesFilter.disabled = choice.legacy === 0;
      const errorCount = count => count === 0 ? "Keine Fehler" : count + (count === 1 ? " Fehlerwort" : " Fehlerwörter");
      document.getElementById("allMistakesCount").textContent = errorCount(choice.all);
      document.getElementById("legacyMistakesCount").textContent = errorCount(choice.legacy);
      document.getElementById("legacyMistakesHint").hidden = choice.legacy === 0;
      const additional = document.getElementById("additionalErrorChoices");
      additional.hidden = choice.all === 0 && choice.legacy === 0;
      if (["mistakes-all", "legacy"].includes(choice.scope)) additional.open = true;
      document.getElementById("allWordsCount").textContent = choice.total + (choice.total === 1 ? " Wort" : " Wörter");
      document.getElementById("mistakesCount").textContent = errorCount(mistakes);
      const count = choice.scope === "all" ? choice.total : choice.scope === "mistakes-all" ? choice.all : choice.scope === "legacy" ? choice.legacy : mistakes;
      modeDescription.textContent = count + (count === 1 ? " Vokabel bereit zum Lernen." : " Vokabeln bereit zum Lernen.");
      practiceScopeHint.textContent = choice.scope === "mistakes-all" ? "Verbessert die Fehler dieser Wörter aus allen Lernmodi."
        : choice.scope === "legacy" ? "Verbessert nur ältere Fehler mit unbekanntem Lernmodus." : "";
      document.getElementById("startModeButton").disabled = selectingMode || count === 0;
      ["cards", "write", "paper"].forEach(function (mode) {
        const button = document.getElementById(mode + "ModeButton");
        button.disabled = choice.total === 0;
        button.setAttribute("aria-pressed", String(mode === choice.selectedMode));
        document.getElementById(mode + "ModeErrors").textContent = errorCount(choice.counts[mode]);
      });
    }

    function renderLearningCard(card) {
      promptWord.textContent = vocabularyText.german(card);
      answerWord.textContent = card.english;
      answerWord.hidden = true;
      answerHint.hidden = false;
      answerHint.classList.remove("is-correct", "is-wrong");
      const isWriting = learningMode === "write";
      renderAnswerVerdict(answerHint, null);
      revealActions.hidden = isWriting;
      ratingActions.hidden = isWriting;
      writingForm.hidden = !isWriting;
      typedEvaluation = null;
      typedSolutionShown = false;
      typedAnswer.value = "";
      lastTypingMotionAt = -Infinity;
      const typingMotion = contentAnimations.get(typedAnswer);
      if (typingMotion) typingMotion.cancel();
      typedAnswer.readOnly = false;
      typedAnswer.removeAttribute("aria-invalid");
      typedAnswer.classList.remove("is-correct");
      checkAnswerButton.textContent = "Prüfen";
      showSolutionButton.hidden = false;
      ratingActions.classList.add("single-rating");
      wrongButton.hidden = true;
      document.getElementById("vocabularyRetryBadge").hidden =
        roundNumber === 1 && sessionMode !== "focus" && practiceScope === "all";
      undoButton.disabled = ratingHistory.length === 0;
      revealed = false;
      updateAnimatedText(progressText, "Karte " + (queueIndex + 1) + " von " + queue.length);
      updateAnimatedText(roundText, (sessionMode === "focus" ? "Wiederholung · " : "") + "Runde " + roundNumber);
      const percent = Math.round((queueIndex / queue.length) * 100);
      progressFill.style.width = percent + "%";
      animateProgress(progressFill);
      progressBar.setAttribute("aria-valuenow", String(percent));
      quizHint.textContent = "";
      updateProgressStorageNote();
      animateCard();
      animateContent(promptWord, 8);
      document.getElementById("studyCardContent").scrollTop = 0;
      requestAnimationFrame(fitStudyCardText);
      if (isWriting) {
        playMotion(writingForm, [{ opacity: .65 }, { opacity: 1 }], 180);
        typedAnswer.focus({ preventScroll: true });
      }
    }

    function makeAction(label, className, handler) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = className;
      button.textContent = label;
      button.addEventListener("click", handler);
      return button;
    }

    function renderRevealedAnswer() {
      answerWord.hidden = false;
      playMotion(answerWord, [
        { opacity: 0, transform: "translateY(8px) scale(.98)" },
        { opacity: 1, transform: "translateY(0) scale(1)" }
      ], 260);
      answerHint.hidden = true;
      revealActions.hidden = true;
      wrongButton.hidden = false;
      ratingActions.classList.remove("single-rating");
      document.getElementById("rightButton").focus({ preventScroll: true });
      requestAnimationFrame(fitStudyCardText);
    }

    function fitStudyCardText() {
      if (quizScreen.hidden) return;
      const content = document.getElementById("studyCardContent");
      if (content.scrollHeight > content.clientHeight + 1) content.setAttribute("tabindex", "0");
      else content.removeAttribute("tabindex");
    }

    function renderCompletedRound() {
      progressFill.style.width = "100%";
      animateProgress(progressFill);
      progressBar.setAttribute("aria-valuenow", "100");
    }

