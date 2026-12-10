    const mathNumbers = createMathRationals();
    const mathAlgebra = createMathAlgebra(mathNumbers);
    const mathExpressions = createMathExpressions(mathNumbers, mathAlgebra);
    const mathGenerator = createMathGenerator(mathNumbers, mathAlgebra, mathExpressions);
    const mathView = createMathView();
    let mathConfig = mathGenerator.settings();
    let mathSession = null, mathSessionSequence = 0;
    const mathHelpDialog = document.getElementById("mathHelpDialog");
    const mathHelpSeenKey = "learnnovas-math-input-help-v1";
    let mathHelpSeen = false, mathHelpPending = null, mathHelpFocus = null;
    try { mathHelpSeen = rawAppStorage.getItem(mathHelpSeenKey) === "1"; } catch (_) {}
    function showMathHelp(difficulty = null) {
      mathHelpPending = difficulty; mathHelpFocus = document.activeElement;
      mathHelpDialog.hidden = false;
      if (typeof mathHelpDialog.showModal === "function") mathHelpDialog.showModal();
      document.getElementById("mathHelpContinue").textContent = difficulty ? "Übung starten" : "Verstanden";
      document.getElementById("mathHelpContinue").focus();
    }
    function closeMathHelp(confirmed = false) {
      if (mathHelpDialog.hidden) return;
      const difficulty = mathHelpPending;
      mathHelpPending = null; mathHelpDialog.hidden = true;
      if (typeof mathHelpDialog.close === "function" && mathHelpDialog.open) mathHelpDialog.close();
      if (confirmed) {
        mathHelpSeen = true;
        // Device-local onboarding, never part of a cloud learning snapshot.
        try { rawAppStorage.setItem(mathHelpSeenKey, "1"); } catch (_) {}
      }
      if (confirmed && difficulty) startMathExercise(difficulty);
      else if (mathHelpFocus?.isConnected) mathHelpFocus.focus({ preventScroll: true });
    }
    const mathNavigation = createMathNavigation({
      config: () => mathConfig, sessionId: () => mathSession ? mathSession.id : null,
      canResume: id => mathSession && mathSession.id === id,
      restore: config => { mathConfig = mathGenerator.settings(config); mathView.settings(mathConfig); }
    });
    function openMath() { openLearningScreen(mathScreen); }
    function chooseMathMode(mode, theoryOrigin = null) {
      mathSettingsScreen.setAttribute("data-back-target", theoryOrigin?.classList?.contains("theory-screen") ? theoryOrigin.id : "mathModeScreen");
      mathConfig = mathGenerator.settings({ ...mathConfig, mode });
      mathView.settings(mathConfig); openLearningScreen(mathSettingsScreen);
    }
    function chooseMathSettings(event) {
      event.preventDefault();
      if (!mathView.signChoice()) { document.getElementById("mathPositive").focus(); return; }
      const numeric = Array.from(document.getElementById("mathNumericOptions").querySelectorAll("input")).find(input => input.checked)?.value || "integer";
      mathConfig = mathGenerator.settings({ ...mathConfig, positive: document.getElementById("mathPositive").checked,
        negative: document.getElementById("mathNegative").checked,
        letters: mathConfig.mode === "terms" ? mathConfig.letters : document.getElementById("mathLetters").checked, numeric });
      mathView.settings(mathConfig); mathNavigation.refresh(); openLearningScreen(mathDifficultyScreen);
    }
    function nextMathTask(focus = true) {
      if (!mathSession) return;
      try {
        mathSession.task = mathGenerator.create(mathSession.settings, mathSession.recent);
        mathSession.recent.push(mathSession.task.key); if (mathSession.recent.length > 30) mathSession.recent.shift();
        mathSession.draft = ""; mathSession.feedback = null;
        mathSession.finished = false;
        mathView.practice(mathSession);
        if (focus) document.getElementById("mathAnswer").focus({ preventScroll: true });
        animateContent(document.getElementById("mathExerciseCard"));
      } catch (error) { mathView.invalid(error.message); }
    }
    function startMathExercise(difficulty) {
      if (!mathHelpSeen) { showMathHelp(difficulty); return; }
      mathConfig = mathGenerator.settings({ ...mathConfig, difficulty });
      const settings = mathConfig.mode === "terms" ? mathGenerator.settings({ ...mathConfig, letters: true }) : mathConfig;
      mathSession = { id: ++mathSessionSequence, settings, correct: 0, incorrect: 0, recent: [], task: null, draft: "", feedback: null };
      nextMathTask(false); openLearningScreen(mathPracticeScreen);
      document.getElementById("mathAnswer").focus({ preventScroll: true });
    }
    function submitMathAnswer(event) {
      event.preventDefault();
      if (currentScreen !== mathPracticeScreen || !mathSession?.task || event.isComposing) return;
      if (mathSession.feedback) { nextMathTask(); return; }
      const input = document.getElementById("mathAnswer");
      mathSession.draft = input.value;
      const checked = mathExpressions.check(input.value, mathSession.task.solution, mathSession.settings.letters);
      if (checked.status === "invalid") { mathView.invalid(checked.message); input.focus({ preventScroll: true }); return; }
      mathSession.feedback = checked.status;
      if (checked.status === "correct") mathSession.correct++; else mathSession.incorrect++;
      const keepInputFocus = document.activeElement === input;
      mathView.practice(mathSession);
      (keepInputFocus ? input : document.getElementById("mathCheckButton")).focus({ preventScroll: true });
      animateContent(document.getElementById("mathFeedback"), 0);
    }
    function finishMathExercise() {
      if (!mathSession) return;
      mathSession.finished = true;
      mathView.finish(mathSession); openLearningScreen(mathFinishScreen);
    }
    function insertMathSymbol(symbol) {
      const input = document.getElementById("mathAnswer");
      if (!mathSession || mathSession.feedback || input.readOnly) return;
      const start = Number.isInteger(input.selectionStart) ? input.selectionStart : input.value.length;
      const end = Number.isInteger(input.selectionEnd) ? input.selectionEnd : start;
      const updated = input.value.slice(0, start) + symbol + input.value.slice(end);
      if (updated.length > 240) return;
      input.value = updated; mathSession.draft = updated;
      input.focus({ preventScroll: true });
      if (typeof input.setSelectionRange === "function") input.setSelectionRange(start + symbol.length, start + symbol.length);
    }
    document.getElementById("mentalArithmeticButton").addEventListener("click", () => openLearningScreen(mathModeScreen));
    document.getElementById("mathModeChoices").querySelectorAll("[data-math-mode]").forEach(button => button.addEventListener("click", () => chooseMathMode(button.dataset.mathMode)));
    document.getElementById("mathSettingsForm").addEventListener("submit", chooseMathSettings);
    document.getElementById("mathDifficultyChoices").querySelectorAll("[data-math-difficulty]").forEach(button => button.addEventListener("click", () => startMathExercise(button.dataset.mathDifficulty)));
    document.getElementById("mathAnswerForm").addEventListener("submit", submitMathAnswer);
    document.addEventListener("keydown", event => {
      if (event.key !== "Enter" || event.defaultPrevented || event.repeat || event.isComposing ||
          event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (currentScreen !== mathPracticeScreen || !mathSession?.feedback || document.querySelector("dialog[open]")) return;
      const control = event.target?.closest?.("button,input,select,textarea,a[href],summary,[contenteditable],[role=button]");
      if (control && control.id !== "mathAnswer" && control.id !== "mathCheckButton") return;
      submitMathAnswer(event);
    });
    document.getElementById("mathCheckButton").addEventListener("pointerdown", event => {
      // Keep the open software keyboard; Tab activation stays native.
      if (event.button === 0 && document.activeElement === document.getElementById("mathAnswer")) event.preventDefault();
    });
    document.getElementById("mathAnswer").addEventListener("beforeinput", event => {
      if (mathSession?.feedback) event.preventDefault();
    });
    document.getElementById("mathAnswer").addEventListener("input", event => {
      if (mathSession && !mathSession.feedback) mathSession.draft = event.target.value;
      else if (mathSession?.feedback) event.target.value = mathSession.draft;
    });
    document.getElementById("mathAnswer").addEventListener("keydown", event => {
      if (event.key === "Enter" && (event.repeat || event.isComposing)) event.preventDefault();
    });
    document.getElementById("mathCheckButton").addEventListener("keydown", event => { if (event.key === "Enter" && event.repeat) event.preventDefault(); });
    document.getElementById("mathSymbolKeys").querySelectorAll("[data-math-symbol]").forEach(button => {
      button.addEventListener("pointerdown", event => event.preventDefault());
      button.addEventListener("click", () => insertMathSymbol(button.dataset.mathSymbol));
    });
    document.getElementById("mathEndButton").addEventListener("click", finishMathExercise);
    document.getElementById("mathRepeatButton").addEventListener("click", () => {
      mathConfig = mathSession.settings; startMathExercise(mathConfig.difficulty);
    });
    document.getElementById("mathNewChoiceButton").addEventListener("click", () => openLearningScreen(mathModeScreen));
    document.getElementById("mathHelpButton").addEventListener("click", () => showMathHelp());
    ["mathPositive", "mathNegative"].forEach(id => document.getElementById(id).addEventListener("change", mathView.signChoice));
    document.getElementById("mathHelpContinue").addEventListener("click", () => closeMathHelp(true));
    document.getElementById("mathHelpCancel").addEventListener("click", () => closeMathHelp());
    mathHelpDialog.addEventListener("cancel", event => { event.preventDefault(); closeMathHelp(); });
    mathHelpDialog.addEventListener("close", () => closeMathHelp());
    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", mathView.viewport);
      window.visualViewport.addEventListener("scroll", mathView.viewport);
    }
    window.addEventListener("resize", mathView.viewport);
