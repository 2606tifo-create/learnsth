    // Share browser history across subjects and keep each subject's route data.
    function createMathNavigation(options) {
      const history = window.history, marker = "learnnovasMathRoute";
      let token = null, flow = 0;
      let tracking = false, restoring = false, index = 0, hierarchyBack = null, systemBackIndex = null;
      const entries = [];
      let routeAdapter=null,grammarRouteAdapter=null;
      const topicAdapters=new Map();
      const available = history && typeof history.pushState === "function" && typeof history.replaceState === "function";
      function snapshot(screen) {
        return { token, index, screen: screen.id, geometry: routeAdapter?.snapshot(screen), grammar: grammarRouteAdapter?.snapshot(screen), config: { ...options.config() },
          trail: utilityReturnTrail.map(item => item.id), session: options.sessionId(), settingsParent: mathSettingsScreen.getAttribute("data-back-target"),
          topics:Object.fromEntries(Array.from(topicAdapters,([id,adapter])=>[id,adapter.snapshot(screen)])) };
      }
      function write(screen, replace) {
        entries[index] = screen.id;
        if (!replace) entries.length = index + 1;
        if (!available) return;
        try {
          const existing = history.state && typeof history.state === "object" ? history.state : {};
          history[replace ? "replaceState" : "pushState"]({ ...existing, [marker]: snapshot(screen) }, "");
        } catch (_) { /* file: / sandbox previews can forbid history; visible Back still works. */ }
      }
      function changed(previous, screen) {
        if (restoring || previous === screen) return;
        if (!tracking && screen !== subjectScreen) { token = "math-" + Date.now() + "-" + (++flow); index = 0; entries.length = 0; write(previous, true); tracking = true; }
        if (tracking) { index++; write(screen, false); if (screen === subjectScreen) tracking = false; }
        else if (available && history.state && history.state[marker]?.token === token) write(screen, true);
      }
      function back(parent, preserveConfig = false) {
        hierarchyBack = null;
        const state = available && history.state && history.state[marker];
        if (!tracking || !state || state.token !== token || state.index !== index || index < 1) return false;
        let destination = index - 1;
        while (destination >= 0 && entries[destination] !== parent.id) destination--;
        if (destination < 0) return false;
        hierarchyBack = { token, index: destination, config: preserveConfig ? { ...options.config() } : null };
        history.go(destination - index); return true;
      }
      function followSystemBack(route) {
        const parent = getBackTarget();
        if (!parent) { history.go(index - route.index); return; }
        if (systemBackIndex === null && parent !== currentScreen) {
          const destination = entries.lastIndexOf(parent.id, route.index);
          if (destination >= 0 && destination < route.index) {
            systemBackIndex = destination;
            history.go(destination - route.index);
            return;
          }
        }
        systemBackIndex = null;
        const previous = currentScreen;
        restoring = true;
        try { goBackOneLevel(true); } finally { restoring = false; }
        if (currentScreen === previous && parent !== previous) { history.go(index - route.index); return; }
        // A shortcut can have no parent entry behind it. Retain the root
        // entry so the next system Back can still reach the app hierarchy.
        const keepRoot = route.index === 0 && entries[0] === subjectScreen.id && currentScreen !== subjectScreen;
        index = route.index + Number(keepRoot);
        write(currentScreen, !keepRoot);
        tracking = currentScreen !== subjectScreen;
      }
      function pop(event) {
        const preserved = hierarchyBack; hierarchyBack = null;
        const route = event.state && event.state[marker];
        if (!route || route.token !== token || !Number.isInteger(route.index) || !Array.isArray(route.trail)) return;
        if (!preserved && tracking && route.index < index && window.matchMedia("(pointer: coarse)").matches) {
          followSystemBack(route);
          return;
        }
        let screen = document.getElementById(route.screen);
        if (!screen) return;
        const previousIndex = index;
        restoring = true;
        try {
          if (!canLeaveCustomEditor(screen)||!learningPackController.canLeave(screen)||!irregularController.canLeave(screen)) { history.go(previousIndex - route.index); return; }
          // Visible Settings Back keeps the just-committed options. Browser
          // Back/Forward still restores the original history snapshots.
          options.restore(preserved?.token === token && preserved.index === route.index && preserved.config ? preserved.config : route.config, route.session);
          const theoryParent = document.getElementById(route.settingsParent);
          mathSettingsScreen.setAttribute("data-back-target", theoryParent?.classList.contains("theory-screen") ? theoryParent.id : "mathModeScreen");
          if(routeAdapter) screen=routeAdapter.restore(route.geometry,screen);
          if(grammarRouteAdapter) screen=grammarRouteAdapter.restore(route.grammar,screen);
          for(const[id,adapter]of topicAdapters)screen=adapter.restore(route.topics?.[id],screen);
          const destination = [mathPracticeScreen, mathFinishScreen].includes(screen) && !options.canResume(route.session) ? mathDifficultyScreen : screen;
          openLearningScreen(destination, route.index < previousIndex ? -1 : 1);
          utilityReturnTrail.splice(0, utilityReturnTrail.length, ...route.trail.map(id => document.getElementById(id)).filter(Boolean));
          index = route.index; tracking = destination !== subjectScreen;
          updateNavigation();
        } finally { restoring = false; }
      }
      window.addEventListener("popstate", pop);
      function addTopicAdapter(id,adapter){if(typeof id!=="string"||!/^[a-z][a-z0-9-]*$/.test(id)||topicAdapters.has(id)||typeof adapter?.snapshot!=="function"||typeof adapter?.restore!=="function")throw Error("Ungültiger Themen-Routenadapter.");topicAdapters.set(id,adapter);}
      return Object.freeze({ changed, back, addTopicAdapter, setRouteAdapter: adapter => {routeAdapter=adapter;}, setGrammarRouteAdapter: adapter => {grammarRouteAdapter=adapter;}, refresh: () => { if (tracking) write(currentScreen, true); } });
    }
