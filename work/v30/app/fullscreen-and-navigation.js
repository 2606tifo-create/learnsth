    function isInstalledApp() {
      return navigator.standalone === true
        || window.matchMedia("(display-mode: standalone)").matches
        || window.matchMedia("(display-mode: minimal-ui)").matches
        || (!document.fullscreenElement && window.matchMedia("(display-mode: fullscreen)").matches);
    }

    function updateFullscreenUI() {
      const active = Boolean(document.fullscreenElement);
      const installed = isInstalledApp();
      document.documentElement.classList.toggle("is-app", installed);
      document.documentElement.classList.toggle("is-fullscreen", active || installed);
      fullscreenSettingsButton.hidden = installed;
      document.getElementById("displaySettings").hidden = installed;
      fullscreenSettingsButton.setAttribute("aria-pressed", String(active));
      fullscreenSettingsButton.setAttribute("aria-label", active ? "Vollbild beenden" : "Vollbild starten");
      fullscreenLabel.textContent = active ? "Vollbild beenden" : "Vollbild starten";
      fullscreenStatus.textContent = "";
      settingsView.refresh();
      if (installed) fullscreenNotice.hidden = true;
      updateWritingViewport();
    }

    function updateFullscreenViewport(viewport) {
      const root = document.documentElement;
      const measured = root.classList.contains("is-fullscreen") && Number.isFinite(viewport?.height);
      root.classList.toggle("fullscreen-zoomed", measured && viewport.scale > 1);
      if (!measured) {
        root.style.removeProperty("--fullscreen-visible-height");
        root.style.removeProperty("--fullscreen-hidden-bottom");
        return;
      }
      const bottom = Math.max(0, window.innerHeight - viewport.height - (viewport.offsetTop || 0));
      root.style.setProperty("--fullscreen-visible-height", viewport.height + "px");
      root.style.setProperty("--fullscreen-hidden-bottom", bottom + "px");
    }

    async function toggleFullscreen() {
      if (isInstalledApp()) return;
      clearTimeout(fullscreenNoticeTimer);
      fullscreenNotice.hidden = true;
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else if (document.documentElement.requestFullscreen && document.fullscreenEnabled !== false) {
          await document.documentElement.requestFullscreen({ navigationUI: "hide" });
        } else throw new Error("Fullscreen unavailable");
        updateFullscreenUI();
      } catch (_) {
        const message = "Vollbild ist hier nicht verfügbar. Öffne die Website über deine installierte App.";
        fullscreenStatus.textContent = message;
        fullscreenNotice.textContent = message;
        fullscreenNotice.hidden = false;
        fullscreenNoticeTimer = setTimeout(function () { fullscreenNotice.hidden = true; }, 2000);
      }
    }

