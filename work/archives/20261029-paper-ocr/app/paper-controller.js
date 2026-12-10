    function clearPaperPhotos() {
      cancelPaperOCR();
      paperPhotos.forEach(function (photo) { URL.revokeObjectURL(photo.url); });
      paperPhotos = []; paperPhotosMissing = false;
    }

    function startPaperTest(cards) {
      if (!cards.length) return;
      clearPaperPhotos();
      learningMode = "paper";
      learningRules.start(learningSessionState, cards, "all", studyOrder);
      captureErrorSelection(cards);
      const seen = appStorage.getItem(paperHelpStorageKey) === "yes";
      paperState = { stage: seen ? "test" : "instructions", roundNumber: 1, taskIndex: 0, writingFinished: false,
        tasks: paperRules.createRound(queue, 1), answers: queue.map(function (_, index) { return { number: index + 1, text: "", confirmed: false, blank: false, issues: [] }; }), rawPages: [], issues: [], result: null, hadPhotos: false };
      paperOCRStatus = ""; paperHelpOpen = false; paperTaskExpanded = false;
      showScreen(paperScreen); renderPaperTest(); saveProgress();
    }

    function restorePaperTest(saved) {
      clearPaperPhotos(); paperState = paperCodec.read(saved);
      paperPhotosMissing = paperState.hadPhotos;
      paperHelpOpen = false; paperTaskExpanded = false; paperOCRStatus = "";
      showScreen(paperState.stage === "result" ? paperResultScreen : paperScreen);
      renderPaperTest();
    }

    function beginPaperTest() {
      if (!paperState) return;
      paperState.stage = "test";
      try { appStorage.setItem(paperHelpStorageKey, "yes"); }
      catch (error) { paperOCRStatus = "Der Browser konnte die gelesene Anleitung nicht speichern; sie kann beim nächsten Öffnen erneut erscheinen."; }
      updateUsageTracking();
      renderPaperTest(); saveProgress();
    }

    function paperActions() {
      return { begin: beginPaperTest,
        previousTask: function () { movePaperTask(-1); },
        nextTask: function () { movePaperTask(1); },
        returnToCards: showPaperTasks,
        toggleTaskText: function () {
          if (!paperState || paperState.stage !== "test" || paperState.writingFinished || paperOCRBusy) return;
          paperTaskExpanded = !paperTaskExpanded; renderPaperTest();
        },
        help: function () { paperHelpOpen = true; renderPaperTest(); },
        closeHelp: function () { paperHelpOpen = false; renderPaperTest(); },
        addPhotos: addPaperPhotos, removePhoto: removePaperPhoto, recognize: recognizePaperPhotos, cancelOCR: cancelPaperOCR,
        reviewManually: function () { if (!paperState || paperOCRBusy) return; paperState.stage = "review"; paperOCRStatus = "Übertrage nur die Antworten, die auf deinem Blatt stehen, und bestätige die Kontrolle."; renderPaperTest(); saveProgress(); },
        changeAnswer: changePaperAnswer, confirmAnswer: confirmPaperAnswer,
        confirmAll: function () { if (!paperState || paperOCRBusy) return; paperState.answers.forEach(function (answer) { answer.confirmed = true; answer.blank = !answer.text.trim(); }); renderPaperTest(); saveProgress(); },
        backToTasks: showPaperTasks,
        evaluate: evaluatePaperTest, repeatWrong: repeatPaperWrongRound, repeatSelection: repeatPaperSelection,
        chooseSelection: function () { cancelPaperOCR(); renderModeChoices(); openLearningScreen(modeScreen); } };
    }

    // Browsing tasks does not submit answers or advance the grading queue.
    // Frozen round order keeps every paper number stable when going back.
    function movePaperTask(direction) {
      if (!paperState || paperState.stage !== "test" || paperState.writingFinished || paperOCRBusy) return;
      const next = paperState.taskIndex + direction;
      if (direction === 1 && next === paperState.tasks.length) {
        paperState.writingFinished = true;
      } else if (next >= 0 && next < paperState.tasks.length) {
        paperState.taskIndex = next;
      } else return;
      paperTaskExpanded = false;
      renderPaperTest(); saveProgress();
      if (paperState.writingFinished) document.getElementById("paperCameraButton").focus({ preventScroll: true });
    }

    function showPaperTasks() {
      if (!paperState || paperState.stage === "result" || paperOCRBusy) return;
      paperState.stage = "test"; paperState.writingFinished = false;
      paperTaskExpanded = false;
      renderPaperTest(); saveProgress();
      document.getElementById("paperNextTaskButton").focus({ preventScroll: true });
    }

    function renderPaperTest() {
      if (!paperState) return;
      if (paperState.stage === "result") {
        const ids = new Set(paperState.tasks.map(function (task) { return task.cardId; }));
        const remaining = readModeErrors().filter(function (error) {
          return error.open && error.mode === "paper" && ids.has(error.cardId) && currentErrorSources.has(error.cardId) && error.sourceId === currentErrorSources.get(error.cardId).sourceId;
        }).length;
        paperView.renderResult(Object.assign({}, paperState.result, { remaining: remaining }), paperActions());
      } else {
        const sourceNames = new Set(paperState.tasks.map(function (task) {
          const source = currentErrorSources.get(task.cardId);
          return source ? source.sourceName : "Deine Vokabelauswahl";
        }));
        paperView.render(Object.assign({}, paperState, { photos: paperPhotos, busy: paperOCRBusy, status: paperOCRStatus,
          selectionLabel: Array.from(sourceNames).join(" · "),
          helpOpen: paperHelpOpen, expanded: paperTaskExpanded, restoredPhotosMissing: paperPhotosMissing,
          canEvaluate: paperRules.validateReview(paperState.tasks, paperState.answers).valid }), paperActions());
      }
      updatePaperWritingLayout();
      updateWritingViewport();
    }

    function updatePaperWritingLayout() {
      const writing = currentScreen === paperScreen && paperState && paperState.stage === "test" && !paperState.writingFinished && !paperHelpOpen;
      paperView.setWritingLayout({ locked: Boolean(writing && !paperTaskExpanded), expanded: Boolean(writing && paperTaskExpanded) });
    }

    function addPaperPhotos(files) {
      if (!paperState || paperState.stage === "result" || paperOCRBusy) return;
      let bytes = paperPhotos.reduce(function (sum, photo) { return sum + photo.file.size; }, 0);
      const accepted = [];
      files.forEach(function (file) {
        if (paperPhotos.length + accepted.length >= 20 || !file || !Number.isFinite(file.size) || file.size <= 0 || file.size > 30 * 1024 * 1024 || bytes + file.size > 100 * 1024 * 1024) return;
        if (!/\.(jpe?g|png|webp)$/i.test(file.name || "") && !/^image\/(jpeg|png|webp)$/.test(file.type || "")) return;
        accepted.push({ file: file, name: String(file.name || "Antwortblatt").slice(0, 500), url: URL.createObjectURL(file) }); bytes += file.size;
      });
      paperPhotos.push.apply(paperPhotos, accepted);
      paperState.hadPhotos = paperPhotos.length > 0; paperPhotosMissing = false;
      paperOCRStatus = accepted.length === files.length ? "Fotos sind bereit. Nummern und Antworten werden lokal erkannt." : "Einige Fotos wurden nicht hinzugefügt. Erlaubt: JPG, PNG, WebP; maximal 20 Fotos, 30 MB je Foto und 100 MB insgesamt.";
      renderPaperTest(); saveProgress();
    }

    function removePaperPhoto(index) {
      if (paperOCRBusy || !paperPhotos[index]) return;
      URL.revokeObjectURL(paperPhotos[index].url); paperPhotos.splice(index, 1);
      paperState.hadPhotos = paperPhotos.length > 0; renderPaperTest(); saveProgress();
    }

    function cancelPaperOCR() {
      paperOCRGeneration += 1;
      if (paperOCRController) paperOCRController.abort();
      paperOCRController = null; paperOCRBusy = false;
      if (paperState && paperState.stage !== "result") { paperOCRStatus = "Erkennung abgebrochen. Dein Entwurf bleibt erhalten."; renderPaperTest(); }
    }

    async function recognizePaperPhotos() {
      if (!paperState || paperState.stage === "result" || paperOCRBusy || !paperPhotos.length) return;
      const ocr = window.LearnnovasOCR || globalThis.LearnnovasOCR;
      const state = paperState, generation = ++paperOCRGeneration;
      const controller = new AbortController(); paperOCRController = controller; paperOCRBusy = true;
      const rawPages = [], failures = [];
      renderPaperTest();
      try {
        for (let index = 0; index < paperPhotos.length; index += 1) {
          try {
            const result = await ocr.recognize(paperPhotos[index].file, { signal: controller.signal, languageLeft: "english", onProgress: function (message) {
              if (generation !== paperOCRGeneration) return;
              paperOCRStatus = "Foto " + (index + 1) + " von " + paperPhotos.length + ": " + String(message.message || message.status || "wird erkannt"); renderPaperTest();
            } });
            if (generation !== paperOCRGeneration || state !== paperState) return;
            rawPages.push(result.rawText || "");
          } catch (error) {
            if (generation !== paperOCRGeneration || controller.signal.aborted) return;
            rawPages.push(""); failures.push({ message: "Foto " + (index + 1) + " konnte nicht erkannt werden. Trage die darauf geschriebenen Antworten selbst ein." });
          }
        }
        const parsed = paperRules.mergeNumberedPages(rawPages, state.tasks.length);
        const byNumber = new Map();
        parsed.suggestions.forEach(function (answer) {
          if (!byNumber.has(answer.number)) byNumber.set(answer.number, []);
          byNumber.get(answer.number).push(answer);
        });
        const previousAnswers = new Map(state.answers.map(function (answer) { return [answer.number, answer]; }));
        state.rawPages = rawPages; state.issues = failures.concat(parsed.issues.map(paperIssueMessage));
        state.answers = state.tasks.map(function (task) {
          const suggestions = byNumber.get(task.number) || [];
          const old = previousAnswers.get(task.number);
          const text = old && old.edited ? old.text : suggestions.length === 1 ? suggestions[0].text : "";
          return { number: task.number, text: text, confirmed: false, blank: false, edited: Boolean(old && old.edited),
            issues: suggestions.length !== 1 ? [suggestions.length > 1 ? "Nummer mehrfach erkannt. Prüfe dein Blatt und trage die richtige Antwort ein." : "Antwort nicht eindeutig erkannt. Prüfe dein Blatt; fehlende Erkennung ist kein Vokabelfehler."] : ["Handschrift kann falsch erkannt sein. Bitte mit deinem Blatt vergleichen."] };
        });
        state.stage = "review";
        paperOCRStatus = "Erkennung abgeschlossen. Kontrolliere und bestätige jede Antwort vor der Bewertung.";
      } catch (error) {
        state.stage = "review"; paperOCRStatus = "Erkennung nicht möglich. Du kannst die Antworten von deinem Blatt hier selbst eintragen und bestätigen.";
      } finally {
        if (generation === paperOCRGeneration && state === paperState) { paperOCRBusy = false; paperOCRController = null; renderPaperTest(); saveProgress(); }
      }
    }

    function paperIssueMessage(issue) {
      const labels = { missing: "Nummer fehlt", duplicate: "Nummer mehrfach erkannt", unknown: "Nummer außerhalb des Tests", unnumbered: "Text ohne eindeutige Nummer" };
      return { message: (issue.number ? "Nummer " + issue.number + ": " : "") + (labels[issue.kind] || "Zuordnung prüfen") + (issue.text ? " · " + issue.text : "") };
    }

    function changePaperAnswer(number, text) {
      if (!paperState || paperOCRBusy || paperState.stage === "result") return;
      const answer = paperState.answers[number - 1]; if (!answer) return;
      answer.text = String(text).slice(0, 2000); answer.confirmed = false; answer.blank = false; answer.edited = true;
      renderPaperTest(); scheduleProgressSave();
    }

    function confirmPaperAnswer(number, confirmed) {
      if (!paperState || paperOCRBusy || paperState.stage === "result") return;
      const answer = paperState.answers[number - 1]; if (!answer) return;
      answer.confirmed = confirmed === true; answer.blank = answer.confirmed && !answer.text.trim();
      renderPaperTest(); saveProgress();
    }

    function evaluatePaperTest() {
      if (!paperState || paperState.stage !== "review" || paperOCRBusy) return;
      if (!paperRules.validateReview(paperState.tasks, paperState.answers).valid) { paperOCRStatus = "Kontrolliere zuerst alle Antworten und bestätige sie."; renderPaperTest(); return; }
      const result = paperRules.evaluate(paperState.tasks, paperState.answers);
      result.rows.forEach(function (row) {
        const card = cardCatalog.get(row.cardId), previous = wordProgress.get(card.id) || null;
        const hadError = (difficulty.get(card.id) || 0) > 0, now = Date.now();
        progressStore.rate(card, row.correct, roundNumber === 1, hadError, now, errorContextFor(card));
        wordProgress.set(card.id, learningRules.wordResult(card, previous, row.correct, roundNumber === 1, hadError, now));
        if (!row.correct) difficulty.set(card.id, (difficulty.get(card.id) || 0) + 1);
      });
      paperState.result = result; paperState.stage = "result"; queueIndex = queue.length; wrongThisRound = [];
      showScreen(paperResultScreen); saveProgress(); renderPaperTest();
    }

    function beginPaperRound(cards, number) {
      clearPaperPhotos(); queue = shuffle(cards); queueIndex = 0; roundNumber = number; wrongThisRound = [];
      captureErrorTargets(cards);
      paperState = { stage: "test", roundNumber: number, taskIndex: 0, writingFinished: false, tasks: paperRules.createRound(queue, number),
        answers: queue.map(function (_, index) { return { number: index + 1, text: "", confirmed: false, blank: false, issues: [] }; }), rawPages: [], issues: [], result: null, hadPhotos: false };
      paperOCRStatus = ""; paperTaskExpanded = false; showScreen(paperScreen); renderPaperTest(); saveProgress();
    }

    function repeatPaperWrongRound() {
      if (!paperState || paperState.stage !== "result" || !paperState.result.wrongCards.length) return;
      const cards = paperState.result.wrongCards.map(function (card) { return cardCatalog.get(card.id); });
      beginPaperRound(cards, roundNumber + 1);
    }

    function repeatPaperSelection() {
      if (!paperState || paperState.stage !== "result" || !studyCards.length) return;
      const cards = studyCards.slice(); difficulty = new Map(); captureErrorSelection(cards); beginPaperRound(cards, 1);
    }
