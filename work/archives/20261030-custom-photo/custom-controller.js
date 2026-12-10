    function isCustomVocabularyCard(card) {
      return Boolean(card && /^custom-word-[A-Za-z0-9-]+$/.test(card.id));
    }

    function registerCustomVocabulary() {
      customStore.registerCatalog(cardCatalog);
    }

    function loadCustomVocabulary() {
      const recovery = [];
      [progressStorageKey, resumableExerciseStorageKey].forEach(function (key) {
        try { const value = appStorage.getItem(key); if (value) recovery.push(JSON.parse(value)); } catch (_) {}
      });
      customStore.load(recovery, { includeArchive: false });
      registerCustomVocabulary();
      renderCustomLists();
      homeSearch.refresh();
    }

    function setCustomStatus(id, message, error = false) {
      const element = document.getElementById(id);
      element.textContent = message;
      element.classList.toggle("is-error", error);
      element.classList.toggle("is-success", Boolean(message) && !error);
    }

    function renderCustomLists() {
      const state = customStore.snapshot({ includeArchive: false });
      const grid = document.getElementById("customListsGrid");
      grid.replaceChildren();
      document.getElementById("customListsEmpty").hidden = state.lists.length > 0;
      document.getElementById("newCustomListButton").disabled = state.readOnly;
      document.getElementById("customStorageNote").textContent = browserStorage.isTemporary()
        ? "Deine Listen bleiben nur in dieser geöffneten Seite. Beim Neuladen oder Schließen gehen neue Listen und Änderungen verloren."
        : state.warning || "";
      state.lists.forEach(function (list) {
        const article = document.createElement("article");
        article.className = "custom-list-card";
        article.setAttribute("data-list-id", list.id);
        addText(article, "h2", "", list.name);
        if (list.grade) addText(article, "p", "custom-list-meta", list.grade + ". Klasse");
        const learn = makeAction("Lernen →", "primary-button", function () { startCustomList(list.id); });
        learn.disabled = list.entries.length === 0;
        learn.setAttribute("aria-label", list.name + " lernen");
        article.appendChild(learn);
        const actions = document.createElement("div");
        actions.className = "custom-list-actions";
        const edit = makeAction("Öffnen & bearbeiten", "secondary-button", function () { openCustomEditor(list.id); });
        edit.setAttribute("aria-label", list.name + " öffnen, umbenennen und bearbeiten");
        const remove = makeAction("Löschen", "small-action custom-delete-list", function () { deleteCustomList(list.id); });
        remove.setAttribute("aria-label", list.name + " löschen");
        remove.disabled = state.readOnly;
        actions.append(edit, remove);
        article.appendChild(actions);
        grid.appendChild(article);
      });
    }

    function deleteCustomList(id) {
      const list = customStore.getList(id);
      if (!list || !window.confirm("Vokabelliste „" + list.name + "“ löschen? Deine bisherigen Lernfortschritte und eine laufende Übung bleiben erhalten.")) return;
      try {
        customStore.deleteList(id);
        registerCustomVocabulary();
        renderCustomLists();
        document.getElementById("customStorageNote").textContent = "Liste gelöscht. Dein bisheriger Lernfortschritt bleibt erhalten.";
      } catch (error) { document.getElementById("customStorageNote").textContent = error.message; }
    }

    function customDraftValue() {
      if (!customEditorDraft) return null;
      return {
        id: customEditorDraft.id,
        name: document.getElementById("customListName").value,
        grade: document.getElementById("customListGrade").value ? Number(document.getElementById("customListGrade").value) : null,
        entries: customEditorDraft.entries.map(function (entry) { return { id: entry.id || "", english: entry.english, german: entry.german }; })
      };
    }

    function customEditorIsDirty() {
      return Boolean(customEditorDraft && JSON.stringify(customDraftValue()) !== customEditorBaseline);
    }

    function resetCustomPhoto() {
      customOCRGeneration += 1;
      if (customOCRController) customOCRController.abort();
      customOCRController = null;
      customOCRBusy = false;
      customSelectedPhoto = null;
      if (customPhotoURL) URL.revokeObjectURL(customPhotoURL);
      customPhotoURL = null;
      document.getElementById("customPhotoPreview").removeAttribute("src");
      document.getElementById("customPhotoPreview").hidden = true;
      document.getElementById("customImportPanel").hidden = true;
      document.getElementById("customOCRDetails").hidden = true;
      document.getElementById("customOCRErrorDetails").hidden = true;
      document.getElementById("customOCRErrorText").textContent = "";
      document.getElementById("customCameraInput").value = "";
      document.getElementById("customUploadInput").value = "";
      setCustomOCRBusy(false);
    }

    function canLeaveCustomEditor(screen) {
      if (currentScreen !== customEditorScreen || screen === customEditorScreen) return true;
      if (customEditorIsDirty() && !window.confirm("Ungespeicherte Änderungen an dieser Vokabelliste verwerfen?")) return false;
      resetCustomPhoto();
      customEditorDraft = null;
      customEditorBaseline = null;
      return true;
    }

    function openCustomEditor(id = null) {
      const list = id ? customStore.getList(id) : null;
      if (id && !list) { renderCustomLists(); return; }
      resetCustomPhoto();
      customEditorDraft = list ? JSON.parse(JSON.stringify(list)) : { name: "", grade: null, entries: [{ english: "", german: "" }] };
      document.getElementById("customEditorTitle").textContent = list ? "Vokabelliste bearbeiten" : "Neue Vokabelliste";
      document.getElementById("customListName").value = customEditorDraft.name;
      document.getElementById("customListGrade").value = customEditorDraft.grade ? String(customEditorDraft.grade) : "";
      document.getElementById("customPhotoLanguageLeft").value = "en";
      document.getElementById("customOCRDetails").hidden = true;
      document.getElementById("customOCRRawText").textContent = "";
      setCustomStatus("customEditorStatus", "");
      setCustomStatus("customOCRStatus", "");
      renderCustomDraftWords();
      customEditorBaseline = JSON.stringify(customDraftValue());
      document.getElementById("prepareOCROfflineButton").hidden = Boolean(document.getElementById("learnnovas-ocr-assets"))
        || !window.LearnnovasOffline || typeof window.LearnnovasOffline.isApp !== "function" || !window.LearnnovasOffline.isApp();
      openLearningScreen(customEditorScreen);
      if (!list) document.getElementById("customListName").focus({ preventScroll: true });
    }

    function renderCustomDraftWords() {
      const rows = document.getElementById("customWordRows");
      rows.replaceChildren();
      if (!customEditorDraft) return;
      customEditorDraft.entries.forEach(function (entry, index) {
        const row = document.createElement("div");
        row.className = "custom-word-row" + (entry.review ? " is-uncertain" : "");
        addText(row, "span", "custom-word-number", String(index + 1));
        ["english", "german"].forEach(function (language) {
          const field = document.createElement("div");
          field.className = "custom-word-field";
          const input = document.createElement("input");
          input.type = "text";
          input.id = "custom-" + language + "-" + index;
          input.value = entry[language] || "";
          input.maxLength = 300;
          input.setAttribute("autocomplete", "off");
          input.setAttribute("autocapitalize", "none");
          input.setAttribute("spellcheck", "false");
          input.setAttribute("aria-label", "Vokabel " + (index + 1) + " · " + (language === "english" ? "Englisch" : "Deutsch"));
          const label = addText(field, "label", "", language === "english" ? "Englisch" : "Deutsch");
          label.setAttribute("for", input.id);
          field.appendChild(input);
          input.addEventListener("input", function () {
            entry[language] = input.value;
            input.removeAttribute("aria-invalid");
          });
          row.appendChild(field);
        });
        const remove = makeAction("×", "small-action custom-word-remove", function () { removeCustomDraftWord(index); });
        remove.setAttribute("aria-label", "Vokabel " + (index + 1) + " entfernen");
        row.appendChild(remove);
        if (entry.review) addText(row, "p", "custom-word-hint", "Bitte prüfen: " + (entry.sourceText || "Die Erkennung dieser Zeile ist unsicher."));
        rows.appendChild(row);
      });
    }

    function removeCustomDraftWord(index) {
      if (!customEditorDraft) return;
      customEditorDraft.entries.splice(index, 1);
      renderCustomDraftWords();
    }

    function saveCustomEditor(andLearn = false) {
      if (!customEditorDraft || customOCRBusy) return null;
      const draft = customDraftValue();
      draft.entries = draft.entries.filter(function (entry) { return entry.english.trim() || entry.german.trim(); });
      const incomplete = draft.entries.findIndex(function (entry) { return !entry.english.trim() || !entry.german.trim(); });
      if (incomplete >= 0) {
        setCustomStatus("customEditorStatus", "Bitte ergänze bei jeder Vokabel das englische Wort und die deutsche Übersetzung oder entferne unvollständige Zeilen.", true);
        document.querySelectorAll(".custom-word-field input").forEach(function (input) { if (!input.value.trim()) input.setAttribute("aria-invalid", "true"); });
        return null;
      }
      try {
        const saved = customStore.saveList(draft);
        registerCustomVocabulary();
        customEditorDraft = null;
        customEditorBaseline = null;
        resetCustomPhoto();
        renderCustomLists();
        if (andLearn && saved.entries.length) startCustomList(saved.id);
        else {
          openLearningScreen(customListsScreen);
          document.getElementById("customStorageNote").textContent = browserStorage.isTemporary()
            ? "„" + saved.name + "“ bleibt nur in dieser geöffneten Seite. Beim Neuladen oder Schließen geht diese Änderung verloren."
            : "„" + saved.name + "“ gespeichert." + (!saved.entries.length ? " Ergänze Wörter, um mit dieser Liste zu lernen." : "");
        }
        return saved;
      } catch (error) { setCustomStatus("customEditorStatus", error.message, true); return null; }
    }

    function startCustomList(id) {
      const list = customStore.getList(id);
      if (!list || !list.entries.length) return;
      registerCustomVocabulary();
      chooseLearningMode(list.entries.map(function (entry) { return cardCatalog.get(entry.id); }));
    }

    function updateCustomModeContext() {
      const own = availableCards.length > 0 && availableCards.every(isCustomVocabularyCard);
      document.getElementById("customStudyOrder").hidden = !own;
      modeScreen.setAttribute("data-back-target", own ? "customListsScreen" : "selectionScreen");
      document.getElementById("customOriginalOrder").checked = studyOrder === "original";
      document.getElementById("customRandomOrder").checked = studyOrder !== "original";
    }

    function setCustomOCRBusy(busy) {
      customOCRBusy = busy;
      ["customRecognizeButton", "customCameraButton", "customUploadButton", "customSaveButton", "customSaveAndLearnButton", "customPhotoLanguageLeft", "customPhotoLayout"].forEach(function (id) { document.getElementById(id).disabled = busy; });
      document.getElementById("customOCRCancelButton").hidden = !busy;
      document.getElementById("customOCRProgress").hidden = !busy;
    }

    function chooseCustomPhoto(file) {
      if (!customEditorDraft || !file) return;
      resetCustomPhoto();
      customSelectedPhoto = file;
      try {
        customPhotoURL = URL.createObjectURL(file);
        document.getElementById("customPhotoPreview").src = customPhotoURL;
        document.getElementById("customPhotoPreview").hidden = false;
      } catch (_) {}
      document.getElementById("customImportPanel").hidden = false;
      setCustomStatus("customOCRStatus", "Foto ausgewählt. Prüfe die Sprache links und den Aufbau der Liste. Bei Schulbuchseiten mit Beispielsätzen wähle drei Spalten. Handschrift kann unzuverlässig sein.");
    }

    async function recognizeCustomPhoto() {
      if (!customEditorDraft || !customSelectedPhoto || customOCRBusy) return;
      const generation = ++customOCRGeneration;
      const controller = new AbortController();
      customOCRController = controller;
      const photo = customSelectedPhoto;
      const languageLeft = document.getElementById("customPhotoLanguageLeft").value === "de" ? "german" : "english";
      setCustomOCRBusy(true);
      document.getElementById("customOCRErrorDetails").hidden = true;
      document.getElementById("customOCRErrorText").textContent = "";
      setCustomStatus("customOCRStatus", "Fotoerkennung wird auf deinem Gerät gestartet …");
      try {
        const result = await window.LearnnovasOCR.recognize(photo, {
          languageLeft: languageLeft, layout: document.getElementById("customPhotoLayout").value, signal: controller.signal,
          onProgress: function (progress) {
            if (generation !== customOCRGeneration) return;
            document.getElementById("customOCRProgress").value = progress.progress;
            setCustomStatus("customOCRStatus", progress.status + " · " + Math.round(progress.progress * 100) + " %");
          }
        });
        if (generation !== customOCRGeneration || currentScreen !== customEditorScreen || !customEditorDraft) return;
        const pairs = result.pairs || [];
        const existing = customEditorDraft.entries.filter(function (entry) { return entry.english.trim() || entry.german.trim(); });
        if (pairs.length + existing.length > 2000) throw new Error("Dieses Foto enthält zu viele Zeilen. Bitte teile es auf mehrere Listen mit jeweils höchstens 2000 Vokabeln auf.");
        customEditorDraft.entries = existing;
        pairs.forEach(function (pair) { customEditorDraft.entries.push({ english: pair.english || "", german: pair.german || "", review: Boolean(pair.review), sourceText: pair.sourceText || "" }); });
        renderCustomDraftWords();
        document.getElementById("customOCRRawText").textContent = result.rawText || "";
        document.getElementById("customOCRDetails").hidden = !result.rawText;
        setCustomStatus("customOCRStatus", pairs.length + (pairs.length === 1 ? " Zeile erkannt." : " Zeilen erkannt.") + " Bitte kontrolliere jede Zuordnung. Noch nichts gespeichert. " + (result.warnings || []).join(" "));
      } catch (error) {
        if (generation === customOCRGeneration) {
          setCustomStatus("customOCRStatus", error.name === "AbortError" ? "Erkennung abgebrochen. Deine bisherigen Wörter bleiben erhalten." : error.message, error.name !== "AbortError");
          document.getElementById("customOCRErrorText").textContent = error.details || "";
          document.getElementById("customOCRErrorDetails").hidden = !error.details || error.name === "AbortError";
        }
      } finally {
        if (generation === customOCRGeneration) { customOCRController = null; setCustomOCRBusy(false); }
      }
    }

    async function prepareCustomOCROffline() {
      const button = document.getElementById("prepareOCROfflineButton");
      button.disabled = true;
      setCustomStatus("customOCROfflineStatus", "Die Fotoerkennung wird auf diesem Gerät gespeichert …");
      try {
        if (!window.LearnnovasOffline) throw new Error("Bitte öffne die Website über ihre Netlify-Adresse. Die einzelne Offline-HTML-Datei enthält die Fotoerkennung bereits.");
        const result = await window.LearnnovasOffline.prepareOCR(function (data) { setCustomStatus("customOCROfflineStatus", "Fotoerkennung speichern: " + data.done + " von " + data.total + " Dateien …"); });
        if (!result.ready) throw new Error("Die Fotoerkennung konnte nicht vollständig gespeichert werden. Bitte mit Internet erneut versuchen; deine Lernlisten bleiben erhalten.");
        setCustomStatus("customOCROfflineStatus", "Bereit: Die Fotoerkennung ist jetzt auch ohne Internet verfügbar.");
      } catch (error) { setCustomStatus("customOCROfflineStatus", error.message, true); }
      finally { button.disabled = false; }
    }

    function initializeCustomVocabulary() {
      document.getElementById("schoolVocabularyButton").addEventListener("click", function () { updateGradeView(); openLearningScreen(selectionScreen); });
      document.getElementById("customVocabularyButton").addEventListener("click", function () { renderCustomLists(); openLearningScreen(customListsScreen); });
      document.getElementById("newCustomListButton").addEventListener("click", function () { openCustomEditor(); });
      document.getElementById("addCustomWordButton").addEventListener("click", function () {
        if (!customEditorDraft) return;
        customEditorDraft.entries.push({ english: "", german: "" });
        renderCustomDraftWords();
        const inputs = document.getElementById("customWordRows").querySelectorAll("input");
        if (inputs.length) inputs[inputs.length - 2].focus();
      });
      document.getElementById("customListForm").addEventListener("submit", function (event) { event.preventDefault(); saveCustomEditor(false); });
      document.getElementById("customSaveAndLearnButton").addEventListener("click", function () { saveCustomEditor(true); });
      document.getElementById("customCameraButton").addEventListener("click", function () { document.getElementById("customCameraInput").click(); });
      document.getElementById("customUploadButton").addEventListener("click", function () { document.getElementById("customUploadInput").click(); });
      ["customCameraInput", "customUploadInput"].forEach(function (id) {
        document.getElementById(id).addEventListener("change", function (event) { chooseCustomPhoto(event.target.files && event.target.files[0]); });
      });
      document.getElementById("customRecognizeButton").addEventListener("click", recognizeCustomPhoto);
      document.getElementById("customOCRCancelButton").addEventListener("click", function () { if (customOCRController) customOCRController.abort(); });
      document.getElementById("prepareOCROfflineButton").addEventListener("click", prepareCustomOCROffline);
      ["customOriginalOrder", "customRandomOrder"].forEach(function (id) {
        document.getElementById(id).addEventListener("change", function (event) { studyOrder = event.target.value; updateCustomModeContext(); saveProgress(); });
      });
      window.addEventListener("beforeunload", function (event) {
        if (currentScreen === customEditorScreen && customEditorIsDirty()) { event.preventDefault(); event.returnValue = ""; }
      });
      window.addEventListener("storage", function (event) {
        if (event.key === "learnnovas-custom-vocabulary-v1") {
          if (customEditorDraft) { setCustomStatus("customEditorStatus", "Die Listen wurden in einem anderen Tab geändert. Speichere deine Änderungen erst nach der Prüfung.", true); return; }
          loadCustomVocabulary();
        }
      });
    }
