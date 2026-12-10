    // A small account-scoped navigation preference, not a second learning save.
    const launchStorageKey = "learnsth-launch-v1";
    const launchScreens = new Set(["englishScreen", "vocabularyHubScreen", "selectionScreen", "customListsScreen",
      "modeScreen", "quizScreen", "paperScreen", "finishScreen", "mathScreen", "mathModeScreen",
      "mathSettingsScreen", "mathDifficultyScreen", "mathPracticeScreen", "mathFinishScreen"]);
    let launchReady = false, launchStarted = false, launchRestoring = false, launchInitialScreen = null, launchPreferenceDamaged = false;

    function readLaunchPreference() {
      const raw = appStorage.getItem(launchStorageKey);
      if (!raw) return null;
      try {
        const value = JSON.parse(raw);
        if (raw.length > 2048 || value.version !== 1 || !launchScreens.has(value.screen)
          || !["vocabulary", "math"].includes(value.kind) || value.kind !== (value.screen.startsWith("math") ? "math" : "vocabulary")
          || value.mode !== undefined && !["cards", "write", "paper"].includes(value.mode))
          throw Error("Invalid launch preference");
        return value;
      } catch (_) { launchPreferenceDamaged = true; return null; }
    }
    function rememberLaunch(screen) {
      if (!launchReady || launchRestoring || !progressReady || cloudAwaiting || launchPreferenceDamaged) return;
      const id = screen === customEditorScreen ? "customListsScreen" : screen.id;
      if (!launchScreens.has(id)) return;
      const value = { version: 1, kind: id.startsWith("math") ? "math" : "vocabulary", screen: id };
      if (value.kind === "math") value.math = { ...mathConfig };
      else value.mode = modeChoiceMode || learningMode;
      try {
        const raw = JSON.stringify(value);
        if (appStorage.getItem(launchStorageKey) !== raw) appStorage.setItem(launchStorageKey, raw);
      } catch (_) { /* The shared storage adapter displays write limitations. */ }
    }
    function prepareLaunch() {
      launchInitialScreen = currentScreen;
      launchStarted = true;
      // Auth must settle before a guest lesson or a stale account is resumed.
      showScreen(subjectScreen);
    }
    function finishLaunch() {
      if (!launchStarted || launchReady || cloudAwaiting || cloudWelcomeOpen) return;
      let preference = null;
      try { preference = readLaunchPreference(); } catch (_) { launchPreferenceDamaged = true; }
      launchReady = true;
      launchRestoring = true;
      try {
        if (preference?.kind === "math") {
          mathConfig = mathGenerator.settings(preference.math && typeof preference.math === "object" ? preference.math : {});
          mathView.settings(mathConfig);
        } else if (preference?.screen === "modeScreen" && preference.mode) selectLearningMode(preference.mode);
        // Opening the app always shows subjects. Loading the account/lesson
        // remains separate; only the existing Continue action resumes it.
        openLearningScreen(subjectScreen);
      } finally {
        launchRestoring = false;
        // Restoring an existing lesson is not a new edit, rating or journal.
        lastProgressSnapshot = JSON.stringify(progressSnapshot());
      }
    }
