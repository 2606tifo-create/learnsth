    function renderNavigation(state) {
      updateHomeViewport();
      siteSidebarView.render(state);
      const isQuiz = state.isQuiz;
      settingsButton.hidden = isQuiz || state.atSettings;
      dashboardButton.hidden = isQuiz;
      if (state.atSettings) settingsButton.setAttribute("aria-current", "page");
      else settingsButton.removeAttribute("aria-current");
      if (state.atDashboard) dashboardButton.setAttribute("aria-current", "page");
      else dashboardButton.removeAttribute("aria-current");
      homeButton.hidden = !state.showHome;
      const parent = state.parent;
      backButton.hidden = !parent;
      navigationControls.hidden = backButton.hidden && homeButton.hidden;
      if (parent) {
        const labels = { subjectScreen: "Zur Fächerauswahl", englishScreen: "Zurück zu Englisch", selectionScreen: "Zurück zur Schulvokabelauswahl", vocabularyHubScreen: "Zurück zu den Vokabelbereichen", customListsScreen: "Zurück zu eigenen Vokabeln", customEditorScreen: "Zurück zur Vokabelliste", modeScreen: "Zurück zur Lernmodus-Auswahl", dashboardScreen: "Zurück zum Dashboard", settingsScreen: "Zurück zu den Einstellungen" };
        const mathLabels = { mathScreen: "Zurück zu Mathematik", mathModeScreen: "Zurück zur Rechenmodus-Auswahl", mathSettingsScreen: "Zurück zu den Recheneinstellungen", mathDifficultyScreen: "Zurück zur Schwierigkeit" };
        const theoryLabels={theoryScreen:"Zurück zur Theorie",theoryExplainScreen:"Zurück zur Erklärung",theoryModesScreen:"Zurück zu Aufgaben",mathTasksScreen:"Zurück zu Aufgaben",pythagorasSettingsScreen:"Zurück zur Schwierigkeit"};
        const subjectSettingsLabels={subjectSettingsListScreen:"Zurück zur Fachauswahl",subjectSettingsOptionsScreen:"Zurück zu den Facheinstellungen"};
        const label = currentScreen === practiceExplanation.screen ? "Zurück zur Übung"
          : labels[parent.id] || mathLabels[parent.id] || theoryLabels[parent.id] || subjectSettingsLabels[parent.id] || "Eine Ebene zurück";
        backButton.setAttribute("aria-label", label);
        backButton.setAttribute("aria-controls", parent.id);
        backButton.setAttribute("title", label);
      } else backButton.removeAttribute("aria-controls");
    }

    function updateHomeViewport() {
      const home = currentScreen === subjectScreen, viewport = window.visualViewport;
      const height = viewport ? viewport.height : window.innerHeight;
      const width = viewport ? viewport.width : window.innerWidth;
      const root = document.documentElement;
      document.body.classList.toggle("home-compact", home);
      document.body.classList.toggle("home-short-viewport", home && height < 480);
      document.body.classList.toggle("home-landscape", home && width >= 480 && height < 400);
      document.body.classList.toggle("home-zoomed", home && Boolean(viewport && viewport.scale > 1));
      if (home && viewport) root.style.setProperty("--home-viewport-height", height + "px");
      else root.style.removeProperty("--home-viewport-height");
    }


    const siteSidebarView = (function () {
      const get = id => document.getElementById(id);
      const toggle = get("siteNavigationToggle");
      const sidebar = get("siteSidebar");
      const dismiss = get("siteSidebarClose");
      const shade = get("siteSidebarShade");
      const desktop = window.matchMedia("(min-width: 1040px)");
      const targets = [
        [get("siteSidebarHome"), () => currentScreen === subjectScreen, () => homeButton.click()],
        [get("siteSidebarProgress"), () => currentScreen === dashboardScreen, () => dashboardButton.click()],
        [get("siteSidebarSettings"), () => settingsView.isPage(currentScreen) || currentScreen.classList.contains("subject-settings-screen"), () => settingsButton.click()],
        [get("siteSidebarProfile"), () => currentScreen.id === "profileScreen", () => openLearningScreen(get("profileScreen"))]
      ];
      const background = new Set();
      let open = desktop.matches, available = true, lastScreen;
      function update() {
        const expanded = open && available, modal = expanded && !desktop.matches;
        const label = expanded ? "Seitenleiste schließen" : "Seitenleiste öffnen";
        toggle.hidden = !available;
        toggle.setAttribute("aria-expanded", String(expanded));
        toggle.setAttribute("aria-label", label);
        toggle.title = label;
        sidebar.setAttribute("data-open", String(expanded));
        shade.setAttribute("data-open", String(modal));
        if (modal) {
          sidebar.setAttribute("role", "dialog");
          sidebar.setAttribute("aria-modal", "true");
          for (const element of [toggle.closest("header"), currentScreen]) {
            if (!element || element.hasAttribute("inert")) continue;
            element.setAttribute("inert", "");
            background.add(element);
          }
        } else {
          sidebar.removeAttribute("role");
          sidebar.removeAttribute("aria-modal");
          for (const element of background) element.removeAttribute("inert");
          background.clear();
        }
        if (expanded) sidebar.removeAttribute("inert");
        else sidebar.setAttribute("inert", "");
      }
      function close(restoreFocus) {
        open = false;
        update();
        if (restoreFocus && available) toggle.focus({ preventScroll: true });
      }
      function initialize() {
        update();
        desktop.addEventListener?.("change", function () {
          const focus = document.activeElement;
          open = desktop.matches;
          update();
          if (focus === dismiss || (!open && sidebar.contains(focus))) toggle.focus({ preventScroll: true });
        });
        toggle.addEventListener("click", function () {
          if (open) { close(true); return; }
          open = true;
          update();
          if (!desktop.matches) dismiss.focus({ preventScroll: true });
        });
        dismiss.addEventListener("click", () => close(true));
        shade.addEventListener("click", () => close(true));
        targets.forEach(function ([button, active, activate]) {
          button.addEventListener("click", function () {
            if (!open || !available) return;
            if (!desktop.matches) close(true);
            if (!active()) activate();
          });
        });
        document.addEventListener("keydown", function (event) {
          if (!open || !available) return;
          if (event.key === "Escape" && (!desktop.matches || sidebar.contains(document.activeElement))) {
            event.preventDefault();
            close(true);
          } else if (event.key === "Tab" && !desktop.matches) {
            const last = targets[targets.length - 1][0], focus = document.activeElement;
            if ((!event.shiftKey && focus === last) || (event.shiftKey && focus === dismiss) || !sidebar.contains(focus)) {
              event.preventDefault();
              (event.shiftKey ? last : dismiss).focus({ preventScroll: true });
            }
          }
        });
      }
      function render(state) {
        available = !state.isQuiz && !isActiveLearningScreen();
        if (!desktop.matches && (!available || (lastScreen && lastScreen !== currentScreen))) open = false;
        lastScreen = currentScreen;
        update();
        targets.forEach(function ([button, active]) {
          if (active()) button.setAttribute("aria-current", "page");
          else button.removeAttribute("aria-current");
        });
      }
      return { initialize, render };
    })();
