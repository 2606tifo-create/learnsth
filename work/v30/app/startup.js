    settingsView.initialize();
    initializeSubjectSections();
    accentColorPicker.initialize();
    homeSearch.initialize();
    learningAreas.run("initialize");
    practiceExplanation.initialize();

    initializeCustomVocabulary();
    renderAccentOptions();
    let savedAccent = "blue";
    try {
      savedAccent = appStorage.getItem("vokabelkarten-accent") || "blue";
    } catch (error) {
      accentStored = false;
    }
    try { themeMode = appStorage.getItem("vokabelkarten-theme-v1") === "dark" ? "dark" : "light"; } catch (error) {}
    applyAccent(savedAccent);
    setThemeMode(themeMode);
    loadUsage();
    loadLearningTime();
    loadDailyGoal();
    loadGoalStreak();
    loadCustomVocabulary();
    loadErrorTargetSetting();
    loadProgress();
    loadResumableExercise();
    prepareLaunch();
    lastProgressSnapshot = JSON.stringify(progressSnapshot());
    progressReady = true;
    renderReleaseNotes();
    updateProgressStorageNote();
    usageStartedAt = document.visibilityState === "visible" && document.hasFocus() ? performance.now() : null;
    renderDailyGoal();
    cloudStart();
    // Local initialization is synchronous; optional authentication/network is not a loading gate.
    const appLoadingView = document.getElementById("appLoading");
    if (appLoadingView) appLoadingView.hidden = true;
    const appContentView = document.getElementById("appContent");
    if (appContentView && !cloudAccountLock && !cloudAccountUnconfirmed) appContentView.removeAttribute("inert");
    const usageTimer = setInterval(function () {
      if (document.visibilityState !== "visible" || !document.hasFocus()) updateUsageTracking();
      else { flushUsage(); flushLearningTime(); }
      if (!dashboardScreen.hidden) renderDashboardUsage();
      else renderDailyGoal();
    }, 10000);
    const dailyGoalTimer = setInterval(function () {
      if (!dashboardScreen.hidden) renderDashboardUsage();
      else if (dailyGoalMinutes !== null && isActiveLearningScreen() && document.visibilityState === "visible" && document.hasFocus()) renderDailyGoal();
    }, 1000);
