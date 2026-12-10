    fullscreenSettingsButton.addEventListener("click", toggleFullscreen);
    document.addEventListener("keydown",function(event){
      if(!["Enter"," "].includes(event.key)||!event.repeat&&!event.isComposing)return;
      const button=event.target?.closest?.("button");
      if(button?.closest(".local-topic-screen"))event.preventDefault();
    });
    document.addEventListener("fullscreenchange", updateFullscreenUI);
    ["standalone", "fullscreen", "minimal-ui"].forEach(function (mode) {
      const media = window.matchMedia("(display-mode: " + mode + ")");
      if (media.addEventListener) media.addEventListener("change", updateFullscreenUI);
    });
    updateFullscreenUI();
    dashboardButton.addEventListener("click", function () {
      showScreen(dashboardScreen);
      document.getElementById("dashboardTitle").focus({ preventScroll: true });
    });
    dashboardMistakesToggle.addEventListener("click", function () {
      const expanded = dashboardMistakesToggle.getAttribute("aria-expanded") !== "true";
      dashboardMistakesToggle.setAttribute("aria-expanded", String(expanded));
      dashboardMistakesContent.hidden = !expanded;
      if (expanded) animateContent(dashboardMistakesContent, 0);
    });
    dashboardPracticeCount.addEventListener("input", function () { updateDashboardPractice(); });
    dashboardPracticeAll.addEventListener("click", function () {
      dashboardPracticeCount.value = dashboardPracticeCount.max;
      updateDashboardPractice();
    });
    dashboardPracticeForm.addEventListener("submit", startDashboardPractice);
    settingsButton.addEventListener("click", function () {
      settingsView.reset(true);
      renderDailyGoalSettings();
      showScreen(settingsScreen);
      document.getElementById("settingsTitle").focus({ preventScroll: true });
    });
    dailyGoalOverview.addEventListener("click", function () {
      settingsView.reset();
      renderDailyGoalSettings();
      settingsView.openItem(dailyGoalSettings);
    });
    dailyGoalSettings.querySelectorAll("[data-minutes]").forEach(function (button) {
      button.addEventListener("click", function () { applyDailyGoal(Number(button.dataset.minutes)); });
    });
    dailyGoalInput.addEventListener("input", function () { updateDailyGoalForm(); });
    dailyGoalForm.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!updateDailyGoalForm(true)) { dailyGoalInput.focus({ preventScroll: true }); return; }
      applyDailyGoal(dailyGoalInput.valueAsNumber);
    });
    siteSidebarView.initialize();
    backButton.addEventListener("click", goBackOneLevel);
    homeButton.addEventListener("click", function () {
      homeSearch.clear();
      if (currentScreen === newsScreen) acknowledgeRelease();
      openLearningScreen(subjectScreen);
    });
    document.getElementById("englishSubjectButton").addEventListener("click", function () { openLearningScreen(englishScreen); });
    document.getElementById("germanSubjectButton").addEventListener("click", function () { openLearningScreen(germanScreen); });
    document.getElementById("mathSubjectButton").addEventListener("click", openMath);
    document.getElementById("vocabularyButton").addEventListener("click", function () { openLearningScreen(vocabularyHubScreen); });
    document.getElementById("futureReturnButton").addEventListener("click", function () { openLearningScreen(futureReturnScreen); });
    document.getElementById("resumeExerciseButton").addEventListener("click", resumeExercise);
    document.getElementById("openNewsButton").addEventListener("click", function () { showReleaseNotes(); });
    document.getElementById("closeNewsButton").addEventListener("click", function () {
      acknowledgeRelease();
      showScreen(newsReturnScreen);
      const heading = newsReturnScreen.querySelector("h1");
      if (heading) { heading.setAttribute("tabindex", "-1"); heading.focus({ preventScroll: true }); }
    });
    document.getElementById("selectAllButton").addEventListener("click", function () {
      activeGroups().forEach(function (group) { schoolSections.all(selectedGroups, group, true); });
      renderOptions();
    });
    document.getElementById("clearButton").addEventListener("click", function () {
      selectedGroups.clear();
      renderOptions();
    });
    startButton.addEventListener("click", startSelected);
    [allWordsFilter, mistakesFilter, allMistakesFilter, legacyMistakesFilter].forEach(function (input) {
      input.addEventListener("change", function () {
        practiceScope = input.value;
        renderModeChoices();
        saveProgress();
        animateTap(input.closest("label"));
      });
    });
    document.getElementById("cardsModeButton").addEventListener("click", function () {
      selectLearningMode("cards");
    });
    document.getElementById("writeModeButton").addEventListener("click", function () {
      selectLearningMode("write");
    });
    document.getElementById("paperModeButton").addEventListener("click", function () { selectLearningMode("paper"); });
    document.getElementById("startModeButton").addEventListener("click", function () {
      if (modeChoiceMode) startModeSession(modeChoiceMode);
    });
    document.getElementById("errorTargetForm").addEventListener("submit", saveErrorTargetSetting);
    writingForm.addEventListener("submit", submitTypedAnswer);
    showSolutionButton.addEventListener("click", showTypedSolution);
    typedAnswer.addEventListener("input", scheduleProgressSave);
    typedAnswer.addEventListener("input", animateTyping);
    typedAnswer.addEventListener("blur", saveProgress);
    typedAnswer.addEventListener("keydown", handleWritingEnter);
    checkAnswerButton.addEventListener("keydown", handleWritingEnter);
    writingForm.addEventListener("keyup", releaseWritingEnter);
    writingForm.addEventListener("compositionstart", function () { writingComposing = true; });
    writingForm.addEventListener("compositionend", function () { writingComposing = false; });
    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", updateWritingViewport);
      window.visualViewport.addEventListener("scroll", updateWritingViewport);
      window.visualViewport.addEventListener("resize", updateHomeViewport);
    }
    window.addEventListener("resize", updateWritingViewport);
    window.addEventListener("resize", updateHomeViewport);
    document.getElementById("revealButton").addEventListener("click", revealAnswer);
    document.getElementById("wrongButton").addEventListener("click", function () { rateCard(false); });
    document.getElementById("rightButton").addEventListener("click", function () { rateCard(true); });
    document.getElementById("undoButton").addEventListener("click", undoLastRating);
    document.getElementById("repeatAgainButton").addEventListener("click", repeatCompletedSelection);
    document.addEventListener("click", function (event) {
      const button = event.target.closest("button, summary");
      if (button && !button.disabled && button.isConnected && button.getClientRects().length) {
        animateTap(button);
      }
    });
    document.addEventListener("pointerdown", beginPressFeedback, { passive: true });
    document.addEventListener("pointerup", endPressFeedback, { passive: true });
    document.addEventListener("pointercancel", endPressFeedback, { passive: true });
    window.addEventListener("blur", function () { endPressFeedback(); releaseWritingEnter(); writingComposing = false; });
    window.addEventListener("pagehide", saveProgress);
    window.addEventListener("pagehide", function () {
      flushUsage(); flushLearningTime();
      usageStartedAt = null; learningStartedAt = null;
    });
    window.addEventListener("pageshow", updateUsageTracking);
    window.addEventListener("focus", updateUsageTracking);
    window.addEventListener("blur", updateUsageTracking);
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "hidden") { endPressFeedback(); saveProgress(); }
      updateUsageTracking();
    });
    window.addEventListener("storage", function (event) {
      if (progressStore && progressStore.isStorageKey(event.key)) syncSharedWordProgress();
      if (event.key === errorTargetStorageKey) loadErrorTargetSetting();
      if (event.key === "vokabelkarten-theme-v1") setThemeMode(event.newValue);
      if (event.key === dailyGoalStorageKey) {
        flushLearningTime();
        dailyGoalMinutes = null;
        loadDailyGoal();
        renderDailyGoal();
        recordGoalDays();
        renderGoalStreak();
      }
      if (event.key === goalStreakStorageKey || event.key === learningTimeStorageKey) {
        loadLearningTime();
        loadGoalStreak();
        renderGoalStreak();
      }
    });

