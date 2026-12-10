    // Navigation policy uses route IDs only; rendering and persistence stay outside.
    function createNavigationRules() {
      const utilityPages = ["settingsScreen", "dashboardScreen", "profileScreen"];

      function remember(screen, previous, trail, newsReturn) {
        const result = trail.slice();
        if (screen === previous || (previous === "newsScreen" && screen === newsReturn)) return result;
        const previousIndex = result.indexOf(screen);
        if (previousIndex >= 0) { result.length = previousIndex; return result; }
        if (utilityPages.includes(screen)) {
          result.push(previous);
        } else if (screen !== "newsScreen") result.length = 0;
        return result;
      }

      function backTarget(route) {
        if (route.current === "subjectScreen") return null;
        if (route.current === "newsScreen") return route.newsReturn;
        if (utilityPages.includes(route.current))
          return route.trail[route.trail.length - 1] || "subjectScreen";
        if (route.current === "futureScreen") return route.futureReturn;
        return route.parent || "subjectScreen";
      }

      function isVocabularyContext(route) {
        const utilities = new Set([...utilityPages, "newsScreen", ...(route.settingsPages || [])]);
        let origin = route.current;
        if (utilities.has(origin)) origin = route.trail.slice().reverse().find(id => !utilities.has(id)) || route.newsReturn;
        return ["vocabularyHubScreen", "selectionScreen", "customListsScreen", "customEditorScreen", "modeScreen", "quizScreen", "finishScreen", "paperScreen", "paperResultScreen"].includes(origin);
      }

      return Object.freeze({ remember, backTarget, isVocabularyContext });
    }

