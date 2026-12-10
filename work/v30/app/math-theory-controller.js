    const arithmeticTheoryScreens = ["fractionTheoryScreen", "klapustriTheoryScreen", "signTheoryScreen", "termTheoryScreen"].map(id => document.getElementById(id));
    const mathTheoryController = (() => {
      const catalog = createMathTheoryCatalog(), view = createMathTheoryView(mathView);
      function initialize() {
        const entries = [];
        for (const [id, prefix, mode] of [["fractions", "fraction", "fraction"], ["klapustri", "klapustri", "klapustri"], ["signs", "sign", "integer"], ["terms", "term", "terms"]]) {
          const topic = catalog.topics.find(item => item.id === id), screen = document.getElementById(prefix + "TheoryScreen");
          let rendered = false;
          function render() { if (!rendered) { view.render(topic, document.getElementById(prefix + "TheoryBody")); rendered = true; } }
          // The larger new lesson is built only when opened, including search entry.
          if (id !== "terms") render();
          document.getElementById(prefix + "TheoryButton").addEventListener("click", () => { render(); openLearningScreen(screen); });
          document.getElementById(prefix + "TheoryTasksButton").addEventListener("click", () => chooseMathMode(mode, screen));
          const entry = { id: "math-theory:" + id, title: topic.title, subject: "Mathematik · Theorie", keywords: topic.keywords, icon: "math",
            open: () => { render(); openMath(); openLearningScreen(document.getElementById("theoryScreen")); openLearningScreen(screen); } };
          entries.push(entry); mathHub.registerTopic({ ...entry, category: "arithmetic", theory: entry.open });
        }
        homeSearch.registerProvider("arithmetic-theory", () => entries, {subject:"math",content:"theory"});
      }
      return Object.freeze({ initialize });
    })();
