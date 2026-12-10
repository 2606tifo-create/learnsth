    // Pure draft validation. Photos, workers and object URLs are never serialized.
    function createPaperCodec(options) {
      const catalog = options.catalog, rules = options.rules;
      function requirePaper(condition) { if (!condition) throw new Error("Invalid paper draft"); }
      function boundedText(value, limit) { return typeof value === "string" && value.length <= limit; }
      function readErrorContext(context) {
        requirePaper(context && boundedText(context.sessionId, 300) && context.sessionId.length > 0);
        requirePaper(Array.isArray(context.sources) && context.sources.length <= 10000 && Array.isArray(context.targets) && context.targets.length <= 10000);
        const sources = new Set(), targets = new Set();
        return { sessionId: context.sessionId,
          sources: context.sources.map(function (pair) {
            requirePaper(Array.isArray(pair) && catalog.has(pair[0]) && !sources.has(pair[0])); sources.add(pair[0]);
            requirePaper(pair[1] && boundedText(pair[1].sourceId, 400) && /^(school|custom|unknown):.+/.test(pair[1].sourceId) && boundedText(pair[1].sourceName, 300) && pair[1].sourceName.length > 0);
            return [pair[0], { sourceId: pair[1].sourceId, sourceName: pair[1].sourceName }];
          }),
          targets: context.targets.map(function (pair) {
            requirePaper(Array.isArray(pair) && catalog.has(pair[0]) && !targets.has(pair[0]) && Array.isArray(pair[1]) && pair[1].length <= 10000);
            targets.add(pair[0]);
            requirePaper(pair[1].every(function (id) { return boundedText(id, 1000) && id.length > 0; }));
            return [pair[0], Array.from(new Set(pair[1]))];
          }) };
      }
      function read(saved) {
        requirePaper(saved && ["instructions", "test", "review", "result"].includes(saved.stage));
        requirePaper(Number.isSafeInteger(saved.roundNumber) && saved.roundNumber >= 1);
        requirePaper(Array.isArray(saved.tasks) && saved.tasks.length > 0 && saved.tasks.length <= 10000);
        const cards = saved.tasks.map(function (task, index) {
          const card = task && catalog.get(task.cardId);
          requirePaper(card && task.number === index + 1 && task.english === card.english && task.german === card.german);
          return card;
        });
        requirePaper(new Set(cards.map(function (card) { return card.id; })).size === cards.length);
        const tasks = rules.createRound(cards, saved.roundNumber);
        // Additive UI fields: older drafts start at card one and retain access
        // to photo processing if they already contained photos or OCR text.
        const taskIndex = saved.taskIndex === undefined ? 0 : saved.taskIndex;
        requirePaper(Number.isSafeInteger(taskIndex) && taskIndex >= 0 && taskIndex < tasks.length);
        requirePaper(saved.writingFinished === undefined || typeof saved.writingFinished === "boolean");
        requirePaper(Array.isArray(saved.answers) && saved.answers.length === tasks.length);
        const answers = saved.answers.map(function (answer, index) {
          requirePaper(answer && answer.number === index + 1 && boundedText(answer.text, 2000) && typeof answer.confirmed === "boolean");
          return { number: answer.number, text: answer.text, confirmed: answer.confirmed, blank: answer.blank === true, edited: answer.edited === true, issues: [] };
        });
        const rawPages = saved.rawPages || [];
        requirePaper(Array.isArray(rawPages) && rawPages.length <= 100 && rawPages.every(function (text) { return boundedText(text, 2000000); }) && rawPages.reduce(function (n, text) { return n + text.length; }, 0) <= 2000000);
        const parsed = rawPages.length ? rules.mergeNumberedPages(rawPages, tasks.length) : { issues: [] };
        const issues = parsed.issues.map(function (issue) {
          const labels = { missing: "Nummer fehlt", duplicate: "Nummer mehrfach erkannt", unknown: "Nummer außerhalb des Tests", unnumbered: "Text ohne eindeutige Nummer" };
          return { message: (issue.number ? "Nummer " + issue.number + ": " : "") + (labels[issue.kind] || "Zuordnung prüfen") + (issue.text ? " · " + issue.text : "") };
        });
        const result = saved.stage === "result" ? rules.evaluate(tasks, answers) : null;
        const writingFinished = saved.writingFinished === undefined
          ? saved.hadPhotos === true || rawPages.length > 0 || saved.stage === "review" || saved.stage === "result"
          : saved.writingFinished;
        return { stage: saved.stage, roundNumber: saved.roundNumber, taskIndex: taskIndex, writingFinished: writingFinished, tasks: tasks, answers: answers,
          rawPages: rawPages.slice(), issues: issues, result: result, hadPhotos: saved.hadPhotos === true };
      }
      function snapshot(state) {
        if (!state) throw new Error("Missing paper state");
        return read({ stage: state.stage, roundNumber: state.roundNumber, taskIndex: state.taskIndex, writingFinished: state.writingFinished, tasks: state.tasks,
          answers: state.answers, rawPages: state.rawPages, hadPhotos: state.hadPhotos });
      }
      return Object.freeze({ snapshot: snapshot, read: read, readErrorContext: readErrorContext });
    }
