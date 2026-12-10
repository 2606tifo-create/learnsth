    function createPaperView(options) {
      const document = options.document;
      const addText = options.addText;
      const elements = {};
      ["paperTitle", "paperDescription", "paperRoundLabel", "paperInstructions", "paperBeginButton", "paperHelpButton", "paperHelpCloseButton", "paperTasksPanel", "paperTasks", "paperPhotoPanel", "paperCameraButton", "paperCameraInput", "paperUploadButton", "paperUploadInput", "paperPhotos", "paperRecognizeButton", "paperOCRCancelButton", "paperOCRProgress", "paperStatus", "paperReviewPanel", "paperAnswerRows", "paperIssues", "paperReviewCount", "paperConfirmAllButton", "paperBackToTasksButton", "paperEvaluateButton", "paperRestoredPhotosNote", "paperResultTitle", "paperResultSummary", "paperResultRows", "paperResultWrongSummary", "paperResultRemaining", "paperRepeatWrongButton", "paperRepeatSelectionButton", "paperChooseSelectionButton"].forEach(function (id) {
        elements[id] = document.getElementById(id);
      });
      ["paperTaskNumber", "paperTaskPrompt", "paperTaskCount", "paperTaskProgress", "paperTaskProgressFill", "paperPreviousTaskButton", "paperNextTaskButton", "paperReturnToCardsButton", "paperSelectionLabel", "paperWrittenCount", "paperTaskExpandButton"].forEach(function (id) {
        elements[id] = document.getElementById(id);
      });
      let actions = {};
      let taskSignature = "";
      let answerSignature = "";
      let photoSignature = "";
      let answerRows = new Map();

      function invoke(name) {
        if (typeof actions[name] === "function") return actions[name].apply(null, Array.prototype.slice.call(arguments, 1));
      }
      function bind(id, action) {
        elements[id].addEventListener("click", function () { invoke(action); });
      }
      bind("paperBeginButton", "begin");
      bind("paperPreviousTaskButton", "previousTask");
      bind("paperNextTaskButton", "nextTask");
      bind("paperTaskExpandButton", "toggleTaskText");
      bind("paperReturnToCardsButton", "returnToCards");
      bind("paperHelpButton", "help");
      bind("paperHelpCloseButton", "closeHelp");
      bind("paperRecognizeButton", "recognize");
      document.getElementById("paperManualReviewButton").addEventListener("click", function () { invoke("reviewManually"); });
      bind("paperOCRCancelButton", "cancelOCR");
      bind("paperConfirmAllButton", "confirmAll");
      bind("paperBackToTasksButton", "backToTasks");
      bind("paperEvaluateButton", "evaluate");
      bind("paperRepeatWrongButton", "repeatWrong");
      bind("paperRepeatSelectionButton", "repeatSelection");
      bind("paperChooseSelectionButton", "chooseSelection");
      [["paperCameraButton", "paperCameraInput"], ["paperUploadButton", "paperUploadInput"]].forEach(function (pair) {
        const input = elements[pair[1]];
        elements[pair[0]].addEventListener("click", function () { input.click(); });
        input.addEventListener("change", function () {
          const files = Array.from(input.files || []);
          input.value = "";
          if (files.length) invoke("addPhotos", files);
        });
      });

      function issueText(issue) {
        if (typeof issue === "string") return issue;
        if (issue && typeof issue.message === "string") return issue.message;
        if (issue && typeof issue.text === "string") return issue.text;
        return "Die Erkennung ist an dieser Stelle unsicher. Vergleiche die Antwort mit deinem Blatt.";
      }
      function renderIssues(container, issues) {
        container.textContent = "";
        (issues || []).forEach(function (issue) { addText(container, "li", "", issueText(issue)); });
        container.hidden = !issues || issues.length === 0;
      }
      function signature(tasks) {
        return JSON.stringify(tasks.map(function (task) { return [task.number, task.cardId, task.german]; }));
      }
      function renderTasks(tasks, state) {
        const index = Number.isInteger(state.taskIndex) ? state.taskIndex : 0;
        const task = tasks[index];
        if (!task) return;
        const nextSignature = JSON.stringify([task.number, task.cardId, task.german]);
        if (nextSignature !== taskSignature) {
          taskSignature = nextSignature;
          elements.paperTaskNumber.textContent = "Nummer " + task.number;
          elements.paperTaskPrompt.textContent = task.german;
          if (typeof options.animateTask === "function") options.animateTask(elements.paperTaskPrompt, 8);
        }
        const count = "Karte " + task.number + " von " + tasks.length;
        elements.paperTaskCount.textContent = count;
        elements.paperSelectionLabel.textContent = typeof state.selectionLabel === "string" ? state.selectionLabel : "Deine Vokabelauswahl";
        const percent = Math.round((state.writingFinished ? tasks.length : index) / tasks.length * 100);
        elements.paperTaskProgressFill.style.width = percent + "%";
        if (typeof options.animateProgress === "function") options.animateProgress(elements.paperTaskProgressFill);
        elements.paperTaskProgress.setAttribute("aria-valuenow", String(percent));
        elements.paperTaskProgress.setAttribute("aria-valuetext", count);
        elements.paperPreviousTaskButton.disabled = state.busy === true || index === 0;
        elements.paperNextTaskButton.disabled = state.busy === true;
        elements.paperNextTaskButton.textContent = index === tasks.length - 1 ? "Blatt fotografieren →" : "Nächste Vokabel →";
        elements.paperTaskExpandButton.textContent = state.expanded ? "Zur kompakten Karte" : "Text vollständig ansehen";
        elements.paperTaskExpandButton.setAttribute("aria-expanded", String(state.expanded === true));
        elements.paperTaskExpandButton.disabled = state.busy === true;
        elements.paperWrittenCount.textContent = "Antwortblätter für alle " + tasks.length + (tasks.length === 1 ? " Vokabel" : " Vokabeln") + " dieser Runde · Nummern 1" + (tasks.length > 1 ? " bis " + tasks.length : "") + ".";
      }
      function renderPhotos(photos, busy) {
        const nextSignature = JSON.stringify(photos.map(function (photo) { return [photo.name, photo.url]; }));
        if (nextSignature !== photoSignature) {
          photoSignature = nextSignature;
          elements.paperPhotos.textContent = "";
          photos.forEach(function (photo, index) {
            const row = document.createElement("li");
            row.className = "paper-photo";
            if (typeof photo.url === "string" && photo.url.indexOf("blob:") === 0) {
              const image = document.createElement("img");
              image.className = "paper-photo-preview";
              image.src = photo.url;
              image.alt = "Antwortblatt " + (index + 1);
              image.loading = "lazy";
              row.appendChild(image);
            }
            const copy = document.createElement("div");
            copy.className = "paper-photo-copy";
            addText(copy, "strong", "", "Foto " + (index + 1));
            addText(copy, "span", "", photo.name || "Antwortblatt");
            row.appendChild(copy);
            const remove = document.createElement("button");
            remove.type = "button";
            remove.className = "small-action paper-photo-remove";
            remove.textContent = "Entfernen";
            remove.setAttribute("aria-label", "Foto " + (index + 1) + " entfernen");
            remove.addEventListener("click", function () { invoke("removePhoto", index); });
            row.appendChild(remove);
            elements.paperPhotos.appendChild(row);
          });
        }
        elements.paperPhotos.querySelectorAll("button").forEach(function (button) { button.disabled = busy; });
      }
      function setWritingLayout(layout) {
        const wasLocked = document.body.classList.contains("paper-writing-active");
        [document.documentElement, document.body].forEach(function (element) {
          element.classList.toggle("paper-writing-active", layout.locked === true);
          element.classList.toggle("paper-text-expanded", layout.expanded === true);
        });
        if (wasLocked !== layout.locked) document.querySelector("main").scrollTop = 0;
      }
      function fitTask() {
        const word = elements.paperTaskPrompt, card = elements.paperTasks, button = elements.paperTaskExpandButton;
        word.style.removeProperty("font-size");
        word.style.fontSize = "";
        button.hidden = !document.body.classList.contains("paper-text-expanded");
        if (!document.body.classList.contains("paper-writing-active")) return;
        const panel = elements.paperTasksPanel;
        if (!(card.clientHeight > 0)) {
          // A visible panel with no remaining card space needs an accessible
          // escape too. A hidden/unmeasured panel is not a layout measurement.
          button.hidden = !(panel.clientHeight > 0);
          return;
        }
        if (!options.window || !options.window.getComputedStyle) return;
        let size = parseFloat(options.window.getComputedStyle(word).fontSize);
        if (!Number.isFinite(size)) return;
        // Keep a readable floor. Exceptional long text is available through an
        // explicit reading view instead of trapping it inside a clipped card.
        while (card.scrollHeight > card.clientHeight + 1 && size > 16) {
          size = Math.max(16, size - 2);
          word.style.fontSize = size + "px";
        }
        button.hidden = card.scrollHeight <= card.clientHeight + 1 && !(panel.clientHeight > 0 && panel.scrollHeight > panel.clientHeight + 1);
      }
      function createAnswerRow(task) {
        const row = document.createElement("article");
        row.className = "paper-answer-row";
        const titleId = "paperAnswerTitle-" + task.number;
        row.setAttribute("aria-labelledby", titleId);
        const heading = addText(row, "h3", "paper-answer-title", String(task.number) + ". " + task.german);
        heading.id = titleId;
        heading.lang = "de";
        const inputId = "paperAnswer-" + task.number;
        const inputLabel = addText(row, "label", "writing-label", "Auf dem Blatt geschriebene Antwort");
        inputLabel.setAttribute("for", inputId);
        const input = document.createElement("input");
        input.type = "text";
        input.id = inputId;
        input.className = "typed-answer";
        input.lang = "en";
        input.maxLength = 1000;
        input.autocomplete = "off";
        input.setAttribute("autocorrect", "off");
        input.setAttribute("autocapitalize", "none");
        input.spellcheck = false;
        input.placeholder = "Erkannte Antwort kontrollieren";
        input.addEventListener("input", function () { invoke("changeAnswer", task.number, input.value); });
        row.appendChild(input);
        const issues = document.createElement("ul");
        issues.id = "paperAnswerIssues-" + task.number;
        issues.className = "paper-issues";
        row.appendChild(issues);
        const hint = addText(row, "p", "paper-answer-hint", "Wenn auf deinem Blatt keine Antwort steht, lasse dieses Feld leer und bestätige die Kontrolle.");
        hint.id = "paperAnswerHint-" + task.number;
        input.setAttribute("aria-describedby", issues.id + " " + hint.id);
        const confirmationLabel = document.createElement("label");
        confirmationLabel.className = "paper-answer-confirm";
        const confirmation = document.createElement("input");
        confirmation.type = "checkbox";
        confirmation.addEventListener("change", function () { invoke("confirmAnswer", task.number, confirmation.checked); });
        confirmationLabel.appendChild(confirmation);
        addText(confirmationLabel, "span", "", "Mit meinem Blatt verglichen");
        row.appendChild(confirmationLabel);
        elements.paperAnswerRows.appendChild(row);
        return { row: row, input: input, issues: issues, confirmation: confirmation };
      }
      function renderAnswers(tasks, answers, busy) {
        const nextSignature = signature(tasks);
        if (nextSignature !== answerSignature) {
          answerSignature = nextSignature;
          answerRows = new Map();
          elements.paperAnswerRows.textContent = "";
          tasks.forEach(function (task) { answerRows.set(task.number, createAnswerRow(task)); });
        }
        const byNumber = new Map(answers.map(function (answer) { return [answer.number, answer]; }));
        let confirmed = 0;
        tasks.forEach(function (task) {
          const answer = byNumber.get(task.number) || { text: "", confirmed: false, issues: [] };
          const view = answerRows.get(task.number);
          const text = typeof answer.text === "string" ? answer.text : "";
          if (view.input.value !== text) view.input.value = text;
          view.input.disabled = busy;
          view.confirmation.checked = answer.confirmed === true;
          view.confirmation.disabled = busy;
          view.row.classList.toggle("is-confirmed", answer.confirmed === true);
          renderIssues(view.issues, answer.issues);
          if (answer.confirmed === true) confirmed += 1;
        });
        elements.paperReviewCount.textContent = confirmed + " von " + tasks.length + " Antworten kontrolliert und bestätigt.";
        elements.paperEvaluateButton.disabled = busy || !tasks.length || confirmed !== tasks.length;
      }
      function render(state, nextActions) {
        actions = nextActions || {};
        const tasks = state.tasks || [];
        const photos = state.photos || [];
        const busy = state.busy === true;
        const initial = state.stage === "instructions";
        const review = state.stage === "review";
        elements.paperInstructions.hidden = !initial && !state.helpOpen;
        elements.paperBeginButton.hidden = !initial;
        elements.paperBeginButton.disabled = busy || !tasks.length;
        elements.paperHelpCloseButton.hidden = initial || !state.helpOpen;
        elements.paperHelpButton.hidden = initial;
        elements.paperHelpButton.setAttribute("aria-expanded", String(!!state.helpOpen));
        elements.paperTasksPanel.hidden = initial || review || state.writingFinished === true;
        elements.paperPhotoPanel.hidden = initial || (!review && state.writingFinished !== true);
        elements.paperReviewPanel.hidden = !review;
        elements.paperReviewPanel.setAttribute("aria-busy", String(busy));
        elements.paperPhotoPanel.setAttribute("aria-busy", String(busy));
        elements.paperRoundLabel.textContent = "Runde " + (state.roundNumber || 1) + " · " + tasks.length + (tasks.length === 1 ? " Aufgabe" : " Aufgaben");
        elements.paperDescription.textContent = review ? "Prüfe die Texterkennung. Deine Lösungen bleiben bis zum Bewerten verborgen." : "Schreibe deine Antworten auf Papier. Lösungen erscheinen erst nach „Bewerten“.";
        elements.paperRestoredPhotosNote.hidden = !state.restoredPhotosMissing;
        elements.paperStatus.textContent = typeof state.status === "string" ? state.status : "";
        ["paperCameraButton", "paperUploadButton", "paperCameraInput", "paperUploadInput", "paperConfirmAllButton", "paperBackToTasksButton", "paperReturnToCardsButton"].forEach(function (id) { elements[id].disabled = busy; });
        elements.paperRecognizeButton.disabled = busy || !photos.length;
        document.getElementById("paperManualReviewButton").disabled = busy;
        elements.paperOCRCancelButton.hidden = !busy;
        elements.paperOCRProgress.hidden = !busy;
        renderTasks(tasks, state);
        renderPhotos(photos, busy);
        if (review) {
          renderIssues(elements.paperIssues, state.issues);
          renderAnswers(tasks, state.answers || [], busy);
          if (state.canEvaluate === false) elements.paperEvaluateButton.disabled = true;
        }
      }
      function renderResult(result, nextActions) {
        actions = nextActions || {};
        const rows = result.rows || [];
        const incorrect = rows.filter(function (row) { return row.correct !== true; }).length;
        const total = rows.length;
        const correct = total - incorrect;
        const percentage = Number.isFinite(result.percentage) ? result.percentage : (total ? Math.round(correct / total * 100) : 0);
        elements.paperResultTitle.textContent = incorrect === 0 && total ? "Alle Antworten richtig!" : "Test ausgewertet";
        elements.paperResultSummary.textContent = correct + " von " + total + " richtig · " + incorrect + " falsch · " + percentage + " %.";
        elements.paperResultRows.textContent = "";
        rows.forEach(function (answer) {
          const row = document.createElement("li");
          row.className = "paper-result-row " + (answer.correct === true ? "is-correct" : "is-wrong");
          const heading = document.createElement("div");
          heading.className = "paper-result-heading";
          const prompt = addText(heading, "h3", "", String(answer.number) + ". " + answer.german);
          prompt.lang = "de";
          addText(heading, "span", "paper-result-mark", answer.correct === true ? "Richtig" : "Noch üben");
          row.appendChild(heading);
          const values = document.createElement("dl");
          values.className = "paper-result-values";
          addText(values, "dt", "", "Deine Antwort");
          const given = addText(values, "dd", "", answer.answer || "Keine Antwort");
          given.lang = "en";
          addText(values, "dt", "", "Lösung");
          const expected = addText(values, "dd", "", answer.expected || "");
          expected.lang = "en";
          row.appendChild(values);
          elements.paperResultRows.appendChild(row);
        });
        elements.paperResultWrongSummary.textContent = incorrect ? "Wiederhole nur die " + incorrect + (incorrect === 1 ? " falsche Antwort" : " falschen Antworten") + " dieser gerade bewerteten Runde." : "In dieser Runde sind keine Fehler mehr offen.";
        elements.paperRepeatWrongButton.hidden = incorrect === 0;
        elements.paperRepeatSelectionButton.disabled = total === 0;
        const remaining = result.remaining;
        elements.paperResultRemaining.hidden = !Number.isInteger(remaining) || remaining < 0;
        elements.paperResultRemaining.textContent = Number.isInteger(remaining) && remaining >= 0 ? remaining + (remaining === 1 ? " gespeichertes Fehlerwort braucht" : " gespeicherte Fehlerwörter brauchen") + " noch richtige Wiederholungen bis zum jeweiligen Ziel." : "";
      }
      return Object.freeze({ render: render, renderResult: renderResult, setWritingLayout: setWritingLayout, fitTask: fitTask });
    }
