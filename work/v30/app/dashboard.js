    function frequentMistakes() {
      const combined = new Map();
      readModeErrors().forEach(function (record) {
        const card = cardCatalog.get(record.cardId);
        if (!record.open || !card || card.english !== record.english || card.german !== record.german) return;
        const existing = combined.get(card.id);
        if (existing) { existing.incorrect += record.incorrect; existing.errors.push(record); }
        else combined.set(card.id, { english: record.english, german: record.german, incorrect: record.incorrect, card: card, errors: [record] });
      });
      return Array.from(combined.values()).sort(function (a, b) {
        return b.incorrect - a.incorrect || a.german.localeCompare(b.german, "de") || a.english.localeCompare(b.english, "en");
      });
    }

    function updateDashboardPractice(showError = false) {
      const limit = Number(dashboardPracticeCount.max);
      const count = dashboardPracticeCount.valueAsNumber;
      const valid = Number.isInteger(count) && count >= 1 && count <= limit && !dashboardPracticeCount.disabled;
      dashboardPracticeButton.disabled = !valid;
      dashboardPracticeCount.setAttribute("aria-invalid", String(!valid && showError));
      dashboardPracticeHint.classList.toggle("is-error", !valid && showError);
      const message = valid
        ? (count === 1 ? "Das Wort mit den meisten Fehlern ist ausgewählt." : count + " Wörter mit den meisten Fehlern sind ausgewählt.")
        : "Gib eine ganze Zahl von 1 bis " + limit + " ein.";
      if (dashboardPracticeHint.textContent !== message) dashboardPracticeHint.textContent = message;
      if (valid) dashboardPracticeAmount = count;
      return valid;
    }

    function renderDashboard() {
      renderDashboardUsage();
      const vocabularyContext = navigationRules.isVocabularyContext({ current: currentScreen.id,
        trail: utilityReturnTrail.map(screen => screen.id), newsReturn: newsReturnScreen.id, settingsPages: settingsView.pages.map(screen => screen.id) });
      document.getElementById("dashboardMistakesSection").hidden = !vocabularyContext;
      if (!vocabularyContext) return;
      const mistakes = frequentMistakes();
      dashboardMistakes.textContent = "";
      dashboardMistakes.hidden = mistakes.length === 0;
      dashboardEmpty.hidden = mistakes.length !== 0;
      dashboardMistakesSummary.textContent = mistakes.length
        ? mistakes.length + (mistakes.length === 1 ? " Wort zum Wiederholen" : " Wörter zum Wiederholen")
        : "Noch keine Fehler gespeichert";
      dashboardPracticeForm.hidden = mistakes.length === 0;
      dashboardPracticeCount.disabled = mistakes.length === 0;
      dashboardPracticeCount.max = String(mistakes.length || 1);
      dashboardPracticeCount.value = String(Math.min(dashboardPracticeAmount, mistakes.length || 1));
      dashboardPracticeAll.textContent = "Alle (" + mistakes.length + ")";
      updateDashboardPractice();
      mistakes.slice(0, 200).forEach(function (record) {
        const item = document.createElement("li");
        item.className = "hard-item";
        const copy = document.createElement("div");
        addText(copy, "div", "hard-word", vocabularyText.german(record.card)).lang = "de";
        addText(copy, "div", "hard-translation", record.english).lang = "en";
        record.errors.forEach(function (error) {
          const names = { cards: "Lernkarten", write: "Antwort eintippen", paper: "Schriftlicher Test", legacy: "Bisherige Fehler – Modus unbekannt" };
          addText(copy, "div", "error-context-label", names[error.mode] + " · " + (error.sourceName || "Ursprüngliche Liste unbekannt") + " · noch " + error.remaining + " richtige Wiederholungen");
        });
        item.appendChild(copy);
        addText(item, "span", "miss-count", record.incorrect + "× falsch");
        dashboardMistakes.appendChild(item);
      });
      dashboardMistakesContent.scrollTop = 0;
      if (mistakes.length > 200) addText(dashboardMistakes, "li", "error-context-label", "Die ersten 200 Wörter werden angezeigt. Alle " + mistakes.length + " Wörter sind über die Wiederholung auswählbar.");
    }

