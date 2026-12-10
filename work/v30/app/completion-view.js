    function renderUnfinishedVocabulary(card) {
      finishTitle.textContent = "Runde beendet";
      finishCopy.textContent = "„" + vocabularyText.german(card) + "“ kannst du später noch üben.";
    }

    function renderFinish(summary, actions) {
      const difficult = hardList.closest("details");
      difficult.open = false;
      difficult.hidden = !summary.missed.length || summary.sessionMode === "focus";
      hardList.textContent = "";
      hardPracticeActions.textContent = "";
      hardPracticeActions.hidden = true;
      finishActions.textContent = "";
      finishUndoActions.textContent = "";
      finishUndoActions.hidden = true;
      finishCard.classList.toggle("focus-finish", summary.sessionMode === "focus");
      repeatAgain.hidden = summary.count === 0;

      if (summary.canUndo) {
        const undoAction = makeAction("Rückgängig", "secondary-button", actions.undo);
        undoAction.innerHTML = "<svg class=\"material-icon\" data-symbol=\"undo\" viewBox=\"0 -960 960 960\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M320-200q-17 0-28.5-11.5T280-240q0-17 11.5-28.5T320-280h244q63 0 109.5-40T720-420q0-60-46.5-100T564-560H312l76 76q11 11 11 28t-11 28q-11 11-28 11t-28-11L188-572q-6-6-8.5-13t-2.5-15q0-8 2.5-15t8.5-13l144-144q11-11 28-11t28 11q11 11 11 28t-11 28l-76 76h252q97 0 166.5 63T800-420q0 94-69.5 157T564-200H320Z\"/></svg> Rückgängig";
        finishUndoActions.appendChild(undoAction);
        finishUndoActions.hidden = false;
      }

      if (summary.sessionMode === "focus") {
        finishIcon.innerHTML = "<svg class=\"material-icon\" data-symbol=\"check_circle\" viewBox=\"0 -960 960 960\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"m424-408-86-86q-11-11-28-11t-28 11q-11 11-11 28t11 28l114 114q12 12 28 12t28-12l226-226q11-11 11-28t-11-28q-11-11-28-11t-28 11L424-408Zm56 328q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Z\"/></svg>";
        finishTitle.textContent = "Gut wiederholt!";
        finishCopy.textContent = "Du hast die schwierigen Wörter noch einmal geübt. Insgesamt hast du diese Runde in " + summary.roundNumber + (summary.roundNumber === 1 ? " Runde" : " Runden") + " geschafft.";
        hardTitle.textContent = "Weiter geht's";
        finishActions.appendChild(makeAction("Zur Themenauswahl", "primary-button", actions.chooseSelection));
        return;
      }

      finishIcon.innerHTML = "<svg class=\"material-icon\" data-symbol=\"check_circle\" viewBox=\"0 -960 960 960\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"m424-408-86-86q-11-11-28-11t-28 11q-11 11-11 28t11 28l114 114q12 12 28 12t28-12l226-226q11-11 11-28t-11-28q-11-11-28-11t-28 11L424-408Zm56 328q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Z\"/></svg>";
      finishTitle.textContent = summary.missed.length ? "Fertig! Du hast alle Wörter geschafft." : (summary.learningMode === "write" ? "Alle Antworten richtig!" : "Alles beim ersten Mal gewusst!");
      finishCopy.textContent = summary.missed.length
        ? "Du hast " + summary.count + " Vokabeln gelernt. Hier sind die Wörter, bei denen du am öftesten noch üben musstest."
        : "Stark! Du hast alle " + summary.count + (summary.learningMode === "write" ? " Vokabeln richtig geschrieben." : " Vokabeln gleich gewusst.");

      if (summary.missed.length) {
        hardTitle.textContent = "Diese Wörter waren am schwierigsten:";
        summary.missed.forEach(function (entry) {
          const card = entry.card;
          const item = document.createElement("li");
          item.className = "hard-item";
          const word = document.createElement("div");
          addText(word, "div", "hard-word", vocabularyText.german(card));
          addText(word, "div", "hard-translation", card.english);
          item.appendChild(word);
          addText(item, "span", "miss-count", entry.count + "× falsch");
          hardList.appendChild(item);
        });
        hardPracticeActions.hidden = false;
        hardPracticeActions.appendChild(makeAction("Ja, die schwierigsten Wörter üben", "primary-button", actions.practiceDifficult));
      } else {
        hardTitle.textContent = "Prima gemacht!";
      }
      finishActions.appendChild(makeAction("Neue Auswahl", "secondary-button", actions.chooseSelection));
    }
