    function createGrammarCloudRules(catalog) {
      const lessons = new Set(catalog.tenses.map(lesson => lesson.id));
      const modes = new Set(["recognize", "transform", "paper"]), identity = /^[A-Za-z0-9-]{1,160}$/;
      const attemptPrefix = "learnsth-grammar-attempt-v1:", selectionKey = "learnsth-grammar-selection-v1";
      function read(key, raw) {
        if (typeof key !== "string" || typeof raw !== "string" || raw.length > 2000) throw Error("Ungültiger Grammatik-Cloud-Eintrag.");
        const value = JSON.parse(raw);
        if (!value || typeof value !== "object" || Array.isArray(value) || value.version !== 1) throw Error("Ungültiger Grammatik-Cloud-Eintrag.");
        if (key.startsWith(attemptPrefix)) {
          const id = key.slice(attemptPrefix.length), fields = ["version", "id", "time", "tense", "mode", "correct"];
          if (!identity.test(id) || value.id !== id || Object.keys(value).length !== fields.length
            || Object.keys(value).some(field => !fields.includes(field)) || !Number.isSafeInteger(value.time) || value.time < 0
            || !lessons.has(value.tense) || !modes.has(value.mode) || typeof value.correct !== "boolean") throw Error("Ungültiger Grammatikversuch.");
        } else if (key === selectionKey) {
          if (Object.keys(value).length !== 2 || !Array.isArray(value.selected) || value.selected.length > lessons.size
            || new Set(value.selected).size !== value.selected.length || value.selected.some(id => !lessons.has(id))) throw Error("Ungültige Grammatikauswahl.");
        } else throw Error("Unbekannter Grammatik-Cloud-Eintrag.");
        return value;
      }
      function fromLegacyKey(key, uid) {
        if (typeof uid !== "string" || !/^[A-Za-z0-9_-]{1,128}$/.test(uid) || typeof key !== "string") return null;
        const prefix = "learnsth-grammar-v1:account-" + uid + ":attempt:";
        if (!key.startsWith(prefix)) return null;
        const id = key.slice(prefix.length);
        return identity.test(id) ? attemptPrefix + id : null;
      }
      return Object.freeze({ read, fromLegacyKey, attemptPrefix, selectionKey });
    }
