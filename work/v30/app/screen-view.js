    const localTopicScreens=Array.from(document.querySelectorAll(".local-topic-screen"));
    function renderScreenVisibility(screen, isQuizScreen) {
      document.documentElement.classList.toggle("quiz-active", isQuizScreen);
      document.body.classList.toggle("quiz-active", isQuizScreen);
      [vocabularyHubScreen, customListsScreen, customEditorScreen, subjectScreen, englishScreen,
        futureScreen, selectionScreen, newsScreen, settingsScreen, dashboardScreen, modeScreen, quizScreen, paperScreen, paperResultScreen, ...mathScreens, ...theoryScreens, ...arithmeticTheoryScreens, ...grammarScreens, ...pythagorasScreens, primeScreen, ...factorScreens, ...spellingScreens, ...learningPackScreens, ...localTopicScreens]
        .concat(settingsView.pages, subjectSettingsScreens, practiceExplanation.screen, document.getElementById("profileScreen")).forEach(function (item) {
          const hidden = screen !== item;
          if (item.hidden !== hidden) item.hidden = hidden;
        });
    }

    function renderScreenMode(screen, isQuizScreen) {
      settingsView.screenChanged(screen);
      if(screen.id!=="settingsAppearanceScreen")accentColorPicker.cancel();
      finishScreen.hidden = screen !== finishScreen;
      document.body.classList.toggle("writing-active", isQuizScreen && learningMode === "write");
      if (!isQuizScreen) { typedAnswer.blur(); checkAnswerButton.blur(); }
      updatePaperWritingLayout();
      updateWritingViewport();
      learningAreas.run("screenChanged", screen);
      germanFixedStages.screenChanged(screen);
    }

    function resetScreenScroll() {
      document.querySelector("main").scrollTop = 0;
      window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    }

    function focusScreenHeading(screen) {
      if (screen === settingsScreen && settingsView.focusOverview()) return;
      if (screen === subjectScreen && document.body.classList.contains("home-search-active")) {
        document.getElementById("homeSearchInput").focus({ preventScroll: true });
        return;
      }
      const heading = screen.querySelector("h1");
      if (heading) { heading.setAttribute("tabindex", "-1"); heading.focus({ preventScroll: true }); }
    }

    function renderComingSoon(name, fromEnglish) {
      document.getElementById("futureTitle").textContent = name + " kommt später";
      document.getElementById("futureDescription").textContent = "Dieser Lernbereich ist in Vorbereitung. Hier stehen noch keine Übungen bereit.";
      document.getElementById("futureReturnButton").textContent = fromEnglish ? "Zurück zu Englisch" : "Zur Fächerauswahl";
    }

