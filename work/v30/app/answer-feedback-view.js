    // Shared presentation only: callers retain answer checking, scores and focus.
    function renderAnswerVerdict(target, kind, detail) {
      target.replaceChildren();
      target.classList.toggle("answer-verdict", Boolean(kind));
      ["correct", "incorrect", "solution", "uncertain"].forEach(function (value) { target.classList.toggle("is-" + value, kind === value); });
      if (!kind) return;
      const icon = document.createElement("span");
      icon.className = "verdict-symbol"; icon.setAttribute("aria-hidden", "true");
      icon.textContent = kind === "correct" ? "✓" : kind === "incorrect" ? "×" : kind === "uncertain" ? "?" : "↪";
      const label = document.createElement("strong"); label.className = "verdict-label";
      label.textContent = kind === "correct" ? "Richtig!" : kind === "incorrect" ? "Falsch!" : kind === "uncertain" ? "Automatische Bewertung unsicher" : "Lösung angezeigt";
      target.append(icon, label);
      if (detail) { const note = document.createElement("span"); note.className = "verdict-detail"; note.textContent = detail; target.appendChild(note); }
    }

    const shownPracticeQuestions = new WeakMap();
    function animateUpdatedPracticeQuestion(element, state) {
      // A render can grade or edit the current answer without advancing it.
      const shown = shownPracticeQuestions.get(element);
      if (shown?.round === state.id && shown?.index === state.index) return;
      shownPracticeQuestions.set(element, { round: state.id, index: state.index });
      playMotion(element, [{ opacity: .48 }, { opacity: 1 }], 220);
    }

