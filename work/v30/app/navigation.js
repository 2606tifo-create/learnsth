    function showScreen(screen, direction) {
      screen = learningAreas.resolve(screen);
      if (!canLeaveCustomEditor(screen)||!learningAreas.canLeave(screen)) return;
      endPressFeedback();
      flushLearningTime();
      const previousScreen = currentScreen;
      const movesBack = previousScreen !== screen && (direction === -1 ||
        (direction !== 1 && (screen === subjectScreen || screen === getBackTarget())));
      learningAreas.run("beforeLeave", screen);
      if (previousScreen === paperScreen && screen !== paperScreen && paperOCRBusy) cancelPaperOCR();
      rememberNavigationParent(screen, previousScreen);
      currentScreen = screen;
      subjectSettingsController.changed(previousScreen,screen);
      subjectHubs.changed(previousScreen,screen);
      mathNavigation.changed(previousScreen, screen);
      const isQuizScreen = screen === quizScreen;
      renderScreenVisibility(screen, isQuizScreen);
      learningStartedAt = isActiveLearningScreen() && document.visibilityState === "visible" && document.hasFocus() ? performance.now() : null;
      renderScreenMode(screen, isQuizScreen);
      updateNavigation();
      if (screen === customListsScreen) loadCustomVocabulary();
      if (screen === dashboardScreen) { flushUsage(); renderDashboard(); }
      else renderDailyGoal();
      homeSearch.sync();
      subjectResume.changed(screen);
      resetScreenScroll();
      if (previousScreen !== screen) {
        const previousMotion = contentAnimations.get(previousScreen);
        if (previousMotion) {
          previousMotion.cancel();
          contentAnimations.delete(previousScreen);
        }
        animateScreen(screen, movesBack ? -1 : 1);
      }
      scheduleProgressSave();
      rememberLaunch(screen);
    }

    function rememberNavigationParent(screen, previousScreen) {
      if(settingsView.isPage(screen)&&settingsView.isPage(previousScreen))return;
      if(subjectSettingsController.preservesTrail(screen)&&subjectSettingsController.preservesTrail(previousScreen))return;
      const trail = navigationRules.remember(screen.id, previousScreen.id, utilityReturnTrail.map(function (item) { return item.id; }), newsReturnScreen.id);
      utilityReturnTrail.splice(0, utilityReturnTrail.length, ...trail.map(function (id) { return document.getElementById(id); }));
    }

    function getBackTarget() {
      if (currentScreen === practiceExplanation.screen) return document.getElementById(currentScreen.getAttribute("data-back-target"));
      if(currentScreen.id==="grammarPaperScreen"&&!grammarController.paperBackAllowed())return null;
      if(currentScreen===paperScreen&&paperState&&((paperState.stage==="test"&&paperState.taskIndex>0)||(paperState.stage==="review"&&paperState.reviewIndex>0)))return null;
      const subjectSettingsTarget=subjectSettingsController.backTarget(currentScreen);if(subjectSettingsTarget)return subjectSettingsTarget;
      const hubTarget=subjectHubs.backTarget(currentScreen);if(hubTarget)return hubTarget;
      const packTarget=learningPackController.backTarget();if(packTarget)return packTarget;
      if (currentScreen === modeScreen && modeChoiceMode) return modeScreen;
      const id = navigationRules.backTarget({
        current: currentScreen.id, parent: currentScreen.getAttribute("data-back-target"),
        newsReturn: newsReturnScreen.id, futureReturn: futureReturnScreen.id,
        trail: utilityReturnTrail.map(function (screen) { return screen.id; })
      });
      return id ? document.getElementById(id) : null;
    }

    function goBackOneLevel(useCurrentHistoryEntry = false) {
      if (backToLearningModes()) return;
      const parent = getBackTarget();
      if (!parent) return;
      if (!settingsView.isPage(currentScreen) || !settingsView.isPage(parent)) saveProgress();
      const preserveSubjectConfig = subjectSettingsController.preservesTrail(currentScreen) && (subjectSettingsScreens.includes(parent) || settingsView.isPage(parent));
      musicController.preserveSetupBack(parent);
      if (useCurrentHistoryEntry !== true && mathNavigation.back(parent, preserveSubjectConfig)) return;
      if (currentScreen === newsScreen) acknowledgeRelease();
      if (parent === modeScreen) renderModeChoices();
      openLearningScreen(parent, -1);
    }

    function updateNavigation() {
      practiceExplanation.update(currentScreen);
      const isTraining = currentScreen === quizScreen || currentScreen === paperScreen || currentScreen === mathPracticeScreen || currentScreen === theoryQuizScreen || ["grammarExerciseScreen","grammarPaperScreen"].includes(currentScreen.id);
      document.getElementById("copyrightFooter").hidden = currentScreen !== settingsScreen;
      renderNavigation({ isQuiz: isTraining, atSettings: settingsView.isPage(currentScreen)||currentScreen.classList.contains("subject-settings-screen"),
        atDashboard: !dashboardScreen.hidden, showHome: currentScreen !== subjectScreen,
        parent: getBackTarget() });
    }

    function isActiveLearningScreen() {
      return currentScreen === quizScreen || currentScreen === mathPracticeScreen || currentScreen === theoryQuizScreen || ["grammarExerciseScreen","grammarPaperScreen","pythagorasPracticeScreen","factorPracticeScreen","spellingPracticeScreen","musicPracticeScreen","wordClassPracticeScreen","stylePracticeScreen","abcPracticeScreen","tracingPracticeScreen","irregularPracticeScreen"].includes(currentScreen.id) || (currentScreen === paperScreen && paperState && ["test", "review"].includes(paperState.stage));
    }

    function openLearningScreen(screen, direction) {
      showScreen(screen, direction);
      if (currentScreen !== screen) return;
      focusScreenHeading(screen);
    }

    function showComingSoon(name, returnScreen) {
      futureReturnScreen = returnScreen;
      renderComingSoon(name, returnScreen === englishScreen);
      openLearningScreen(futureScreen);
    }


    // Revalidate only protected local-topic pages; preserve their private tab state.
    function guardLocalTopicOwner() {
      if (!currentScreen?.classList.contains("local-topic-screen")) return;
      for (const [name,controller] of [["music",musicController],["wordClass",wordClassController],["style",styleController],["abc",abcController],["tracing",tracingController]]) {
        if ([name+"PracticeScreen",name+"ResultScreen"].includes(currentScreen.id) && !controller.session()) {
          const target=document.getElementById(name+"SettingsScreen");showScreen(target);focusScreenHeading(target);return;
        }
      }
    }
