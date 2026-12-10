    // Composition of available topics only. Controllers retain their own learning rules.
    const mathHub = (() => {
      const registry = createMathTopicRegistry(createHomeSearchRules());
      function openTasks() { openMath(); openLearningScreen(mathTasksScreen); }
      function openMental(mode = null) {
        openTasks(); openLearningScreen(mathModeScreen);
        if (mode !== null) chooseMathMode(mode);
      }
      function openGeometry(category) { openTasks(); geometryController.openTasks(category, mathTasksScreen); }
      function initialize() {
        registry.register({ id: "mental", category: "arithmetic", title: "Kopfrechnen", keywords: "Rechnen im Kopf", tasks: () => openMental() });
        for (const [mode, title, keywords] of [["integer", "Normale Zahlen", "Pluszahlen negative Zahlen Grundrechnungsarten Vorzeichen Minus Plus Gegenzahl"],
          ["fraction", "Brüche", "Bruchrechnen Zähler Nenner"], ["klapustri", "KlaPuStri", "Klammern Punkt Strich"], ["terms", "Terme", "Terme vereinfachen Buchstaben Variablen Ausmultiplizieren"]]) {
          registry.register({ id: "math-" + mode, category: "arithmetic", title, keywords, tasks: () => openMental(mode) });
        }
        for (const [category, title, keywords] of [["planes", "Flächen", "Formen Umfang Fläche Beschriftung Formeln"],
          ["solids", "Körper", "Prisma Pyramide Volumen Oberfläche Mantel"]]) {
          registry.register({ id: "geometry-tasks:" + category, category: "geometry", title, keywords, tasks: () => openGeometry(category) });
          document.getElementById(category === "planes" ? "geometryPlanesTasksButton" : "geometrySolidsTasksButton").addEventListener("click", () => openGeometry(category));
        }
        for (const item of geometryController.theoryEntries().filter(entry => entry.id !== "theory")) {
          registry.register({ id: item.id, category: "geometry", title: item.title, keywords: item.keywords, subject: item.subject, theory: item.open });
        }
        document.getElementById("mathTasksButton").addEventListener("click", openTasks);
        const icon = document.querySelector("#mathTasksButton .material-icon");
        if (icon) document.querySelector("#mentalArithmeticButton .module-icon").appendChild(icon.cloneNode(true));
        for (const [target, source] of [["geometryPlanesTasksButton", "theoryPlanesButton"], ["geometrySolidsTasksButton", "theorySolidsButton"]]) {
          const holder = document.querySelector("#" + target + " .module-icon"), shape = document.querySelector("#" + source + " svg");
          if (shape) holder.replaceChildren(shape.cloneNode(true));
        }
        const searchIcon = document.querySelector("#homeSearchForm .material-icon");
        for (const id of ["mathTaskSearchForm", "mathTheorySearchForm"]) {
          if (searchIcon) document.getElementById(id).querySelector(".math-search-icon").appendChild(searchIcon.cloneNode(true));
        }
        createMathHubView({ search: (kind, query, matches) => registry.search(kind, query, 24, matches), onOpen: item => item.open() }).initialize();
        homeSearch.registerProvider("math-hub", () => [{ id: "math-tasks", title: "Mathematik Aufgaben", subject: "Mathematik", keywords: "Rechnen Übungen Prüfen Testen", icon: "math", open: openTasks }], {subject:"math",content:"tasks"});
      }
      return Object.freeze({ initialize, openTasks, openMental, registerTopic: entry => registry.register(entry) });
    })();
