    function updateProgressStorageNote() {
      progressStorageNote.textContent = typeof browserStorage !== "undefined" && browserStorage.isTemporary()
        ? "Dein Lernstand bleibt nur in dieser geöffneten Seite erhalten. Beim Neuladen oder Schließen geht der neue Fortschritt verloren."
        : progressStorageAvailable
        ? (progressLoadWarning || "")
        : "Dein Browser konnte den Lernstand nicht speichern. Er bleibt in dieser geöffneten Seite erhalten.";
      if (!quizScreen.hidden && !progressStorageAvailable && !quizHint.textContent) quizHint.textContent = storageWarningText;
      if (progressStorageAvailable && quizHint.textContent === storageWarningText) quizHint.textContent = "";
      updateDashboardStorageStatus();
    }

    function completedExerciseScreen() {
      if (resumableExercise || progressLoadWarning || !studyCards.length) return null;
      if (learningMode === "paper") return paperState?.stage === "result" && paperState.result ? paperResultScreen : null;
      return queue.length && queueIndex === queue.length && !wrongThisRound.length ? finishScreen : null;
    }

    function updateResumeExercise() {
      const completed = completedExerciseScreen();
      const card = document.getElementById("resumeExerciseCard");
      card.hidden = !resumableExercise && !completed;
      ["resumeExerciseButton"].forEach(function (id) {
        const label = document.getElementById(id).querySelector(".resume-copy strong");
        if (label) label.textContent = completed ? "Ergebnis ansehen" : "Fortsetzen";
      });
      if (completed) {
        const text = (learningMode === "paper" ? "Schriftlicher Test" : learningMode === "write" ? "Eintippen" : "Lernkarten") + " · abgeschlossen";
        document.getElementById("resumeExerciseDescription").textContent = text;
        subjectResume.refresh();
        return;
      }
      if (!resumableExercise) { subjectResume.refresh(); return; }
      const session = resumableExercise.session;
      const round = session.rounds[session.round];
      document.getElementById("resumeExerciseDescription").textContent =
        (resumableExercise.learningMode === "paper" ? "Schriftlicher Vokabeltest" : resumableExercise.learningMode === "write" ? "Antwort eintippen" : "Lernkarten")
        + " · " + (session.queueIndex + 1) + "/" + round.queue.length;
      if (resumableExercise.learningMode === "paper") document.getElementById("resumeExerciseDescription").textContent = "Schriftlicher Test · " + round.queue.length + " Aufgaben";
      subjectResume.refresh();
    }

    function restoreProgressFrame(frame) {
      typedAnswer.value = frame.typedValue;
      if (learningMode === "write" && frame.typedEvaluation !== null) showTypedFeedback(frame.typedEvaluation, frame.typedSolutionShown);
      else if (learningMode === "cards" && frame.revealed) revealAnswer();
    }

