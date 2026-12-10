    // Available topic metadata and actions only; matching uses the Home rules.
    function createMathTopicRegistry(searchRules) {
      const topics = new Map();
      const categories = ["arithmetic", "geometry", "number-theory"];
      function register(entry) {
        if (!entry || typeof entry.id !== "string" || !/^[a-z][a-z0-9:-]{0,99}$/.test(entry.id)
          || topics.has(entry.id) || typeof entry.title !== "string" || !entry.title.trim() || entry.title.length > 160
          || entry.keywords !== undefined && (typeof entry.keywords !== "string" || entry.keywords.length > 2048)
          || entry.subject !== undefined && (typeof entry.subject !== "string" || entry.subject.length > 200)
          || entry.category !== undefined && !categories.includes(entry.category)
          || ["theory", "tasks"].some(kind => entry[kind] !== undefined && typeof entry[kind] !== "function")
          || typeof entry.theory !== "function" && typeof entry.tasks !== "function") throw Error("Ungültiges oder doppeltes Mathematikthema.");
        topics.set(entry.id, Object.freeze({ id: entry.id, title: entry.title.trim(), keywords: entry.keywords || "",
          subject: entry.subject || "Mathematik", category: entry.category, theory: entry.theory, tasks: entry.tasks }));
      }
      function entries(kind) {
        if (!["theory", "tasks"].includes(kind)) throw Error("Unbekannter Mathematikbereich.");
        return [...topics.values()].filter(entry => typeof entry[kind] === "function").map(entry => ({
          id: entry.id, title: entry.title, keywords: entry.keywords, subject: entry.subject, category: entry.category, icon: "math", open: entry[kind]
        }));
      }
      function search(kind, query, limit = 24, matches = null) {
        const candidates = entries(kind);
        return searchRules.search(matches ? candidates.filter(matches) : candidates, query, limit, Boolean(matches));
      }
      return Object.freeze({ register, entries, search });
    }
