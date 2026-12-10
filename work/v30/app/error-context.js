    // Mode errors are a projection of the existing additive rating journal.
    // Never infer old origins from the last selected screen or from word text.
    function readModeErrors() {
      if (!progressStore || !progressStore.readErrors) return [];
      try { return progressStore.readErrors(); }
      catch (error) { progressStorageAvailable = false; updateProgressStorageNote(); return []; }
    }

    function errorSourcesFor(cards, records) {
      const wanted = new Set(cards.map(function (card) { return card.id; }));
      const sources = new Map();
      groups.forEach(function (group) {
        group.entries.forEach(function (card) {
          if (wanted.has(card.id)) sources.set(card.id, { sourceId: "school:" + group.id, sourceName: group.grade + ". Klasse · " + group.kicker + " · " + group.title });
        });
      });
      customStore.snapshot({ includeArchive: false }).lists.forEach(function (list) {
        list.entries.forEach(function (card) {
          if (wanted.has(card.id)) sources.set(card.id, { sourceId: "custom:" + list.id, sourceName: list.name });
        });
      });
      const missing = cards.filter(function (card) { return !sources.has(card.id); });
      const archivedSources = new Map();
      if (missing.length) {
        (records || readModeErrors()).forEach(function (error) {
          if (!error.sourceId || !error.sourceId.startsWith("custom:") || !wanted.has(error.cardId)) return;
          const card = cardCatalog.get(error.cardId);
          if (!card || card.english !== error.english || card.german !== error.german) return;
          if (!archivedSources.has(card.id)) archivedSources.set(card.id, new Map());
          archivedSources.get(card.id).set(error.sourceId, { sourceId: error.sourceId, sourceName: error.sourceName || "Archivierte eigene Liste" });
        });
      }
      missing.forEach(function (card) {
        const known = currentErrorSources.get(card.id), candidates = archivedSources.get(card.id);
        const source = known || (candidates && candidates.size === 1 ? candidates.values().next().value : null);
        sources.set(card.id, source || { sourceId: "unknown:" + card.id, sourceName: "Liste nicht mehr eindeutig zuordenbar" });
      });
      return sources;
    }

    function matchingError(error, card, mode, scope, sources) {
      if (!error.open || error.cardId !== card.id || error.english !== card.english || error.german !== card.german) return false;
      if (scope === "legacy") return error.mode === "legacy";
      if (scope === "mistakes-all") return true;
      const source = sources.get(card.id);
      return error.mode === mode && source && error.sourceId === source.sourceId;
    }

    function cardsForPractice(mode, scope, records) {
      if (scope === "all") return availableCards.slice();
      const errors = records || readModeErrors();
      const sources = errorSourcesFor(availableCards, errors);
      const byCard = new Map();
      errors.forEach(function (error) {
        if (!error.open) return;
        if (!byCard.has(error.cardId)) byCard.set(error.cardId, []);
        byCard.get(error.cardId).push(error);
      });
      return availableCards.filter(function (card) {
        return (byCard.get(card.id) || []).some(function (error) { return matchingError(error, card, mode, scope, sources); });
      });
    }

    function captureErrorTargets(cards) {
      const errors = readModeErrors();
      const byCard = new Map();
      errors.forEach(function (error) {
        if (!error.open) return;
        if (!byCard.has(error.cardId)) byCard.set(error.cardId, []);
        byCard.get(error.cardId).push(error);
      });
      currentErrorTargets = new Map(cards.map(function (card) {
        return [card.id, (byCard.get(card.id) || []).filter(function (error) {
          return matchingError(error, card, learningMode, practiceScope, currentErrorSources);
        }).map(function (error) { return error.id; })];
      }));
    }

    function captureErrorSelection(cards) {
      currentErrorSources = errorSourcesFor(cards);
      errorSessionId = "lesson:" + Date.now().toString(36) + ":" + Math.random().toString(36).slice(2);
      captureErrorTargets(cards);
    }

    function errorContextFor(card) {
      const source = currentErrorSources.get(card.id);
      if (!source) throw new Error("Missing vocabulary source");
      if (!errorSessionId) errorSessionId = "lesson:" + Date.now().toString(36) + ":" + Math.random().toString(36).slice(2);
      return { mode: learningMode, sourceId: source.sourceId, sourceName: source.sourceName,
        scope: practiceScope === "mistakes-all" ? "all" : practiceScope === "legacy" ? "legacy" : "mode",
        target: newErrorSuccessTarget, targets: (currentErrorTargets.get(card.id) || []).slice(),
        targetsCaptured: true, sessionId: errorSessionId };
    }

    function snapshotErrorContext() {
      return errorSessionId ? paperCodec.readErrorContext({ sources: Array.from(currentErrorSources),
        targets: Array.from(currentErrorTargets), sessionId: errorSessionId }) : null;
    }

    function restoreErrorContext(context, cards) {
      currentErrorSources = errorSourcesFor(cards);
      currentErrorTargets = new Map(cards.map(function (card) { return [card.id, []]; }));
      errorSessionId = "";
      if (!context) return; // Old resumes have no captured targets: never clear unseen modern errors.
      const saved = paperCodec.readErrorContext(context);
      const allowed = new Set(cards.map(function (card) { return card.id; }));
      saved.sources.forEach(function (pair) { if (allowed.has(pair[0])) currentErrorSources.set(pair[0], pair[1]); });
      saved.targets.forEach(function (pair) { if (allowed.has(pair[0])) currentErrorTargets.set(pair[0], pair[1]); });
      errorSessionId = saved.sessionId;
    }

    function loadErrorTargetSetting() {
      const value = appStorage.getItem(errorTargetStorageKey);
      const number = value === null ? 2 : Number(value);
      newErrorSuccessTarget = Number.isInteger(number) && number >= 1 && number <= 10 ? number : 2;
      document.getElementById("errorTargetInput").value = String(newErrorSuccessTarget);
    }

    function saveErrorTargetSetting(event) {
      event.preventDefault();
      const input = document.getElementById("errorTargetInput");
      const number = input.valueAsNumber;
      const valid = Number.isInteger(number) && number >= 1 && number <= 10;
      input.setAttribute("aria-invalid", String(!valid));
      const status = document.getElementById("errorTargetStatus");
      if (!valid) { status.textContent = "Gib eine ganze Zahl von 1 bis 10 ein."; return; }
      newErrorSuccessTarget = number;
      try { appStorage.setItem(errorTargetStorageKey, String(number)); }
      catch (error) { status.textContent = "Die Einstellung gilt in dieser Seite, konnte aber nicht dauerhaft gespeichert werden."; return; }
      status.textContent = browserStorage.isTemporary() ? "Die Einstellung gilt nur in dieser geöffneten Seite." : "Gespeichert.";
    }
