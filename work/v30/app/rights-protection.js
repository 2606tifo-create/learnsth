    /*! © 2026 learnsth. Eigene geschützte Projektbestandteile: Alle Rechte vorbehalten. Drittanbieter-Lizenzen und gesetzliche Nutzungsrechte bleiben unberührt. Siehe COPYRIGHT.md. */
    const rightsProtection = (function () {
      const editable = "input,textarea,select,[contenteditable],[role='textbox']";
      const copyAllowed = editable + ",[data-copy-allowed]";
      const freeUse = "button,a,summary," + copyAllowed + ",#quizScreen,#selectionScreen,#modeScreen,#finishScreen,#paperScreen,#paperResultScreen,#mathPracticeScreen,#mathFinishScreen,#customListsScreen,#customEditorScreen,#dashboardScreen,.cloud-dialog,#helpCenterSettings,#newsScreen,#settingsReleaseList";
      const artwork = ".subject-icon,.module-icon,.topbar svg";
      function element(node) { return node && (node.nodeType === 3 ? node.parentElement : node); }
      function editableOrLearning(node) {
        return !node || typeof node.closest !== "function" || Boolean(node.closest(freeUse));
      }
      function ownArtwork(node) { return node && typeof node.closest === "function" && node.closest(artwork); }
      function isVisible(node) {
        for (let ancestor = node; ancestor; ancestor = ancestor.parentElement) if (ancestor.hidden) return false;
        return typeof node.getClientRects === "function" && node.getClientRects().length > 0;
      }
      function contextMenu(event) {
        const node = element(event.target);
        if (event.defaultPrevented || event.shiftKey) return;
        // Explicit Shift + right-click remains available for browser/accessibility tools.
        if (ownArtwork(node) || !editableOrLearning(node)) event.preventDefault();
      }
      function dragArtwork(event) {
        if (ownArtwork(element(event.target))) event.preventDefault();
      }
      function copyContent(event) {
        const active = element(document.activeElement);
        if (event.defaultPrevented || active && typeof active.closest === "function" && active.closest(editable)) return;
        const selection = typeof window.getSelection === "function" && window.getSelection();
        if (!selection || selection.isCollapsed || !selection.rangeCount) return;
        for (let index = 0; index < selection.rangeCount; index++) {
          const range = selection.getRangeAt(index);
          const node = element(range.commonAncestorContainer);
          // Mixed selections containing learning data or controls are always allowed.
          if (!node || typeof node.closest !== "function" || node.closest(copyAllowed)) return;
          if (typeof range.intersectsNode === "function" && typeof node.querySelectorAll === "function"
            && Array.from(node.querySelectorAll(copyAllowed)).some(function (item) { return isVisible(item) && range.intersectsNode(item); })) return;
        }
        event.preventDefault();
      }
      function refreshYear() {
        document.querySelectorAll("[data-copyright-year]").forEach(function (node) {
          node.textContent = String(new Date().getFullYear());
        });
      }
      function openNotice() {
        if (currentScreen !== settingsScreen) return;
        settingsView.reset();
        const help = document.getElementById("helpCenterSettings");
        if (!settingsView.openItem(help, false)) return;
        document.getElementById("copyrightNotice").open = true;
        const heading = document.getElementById("copyrightTitle");
        heading.focus({ preventScroll: true });
        heading.scrollIntoView({ block: "start" });
      }
      document.addEventListener("contextmenu", contextMenu);
      document.addEventListener("dragstart", dragArtwork);
      document.addEventListener("copy", copyContent);
      document.getElementById("copyrightLink").addEventListener("click", openNotice);
      window.addEventListener("pageshow", refreshYear);
      document.addEventListener("visibilitychange", refreshYear);
      setInterval(refreshYear, 3600000);
      refreshYear();
      return Object.freeze({ contextMenu: contextMenu, dragArtwork: dragArtwork,
        copyContent: copyContent, refreshYear: refreshYear });
    })();
