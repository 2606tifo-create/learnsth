    function releaseSummary(tag, title) {
      const summary = document.createElement("summary");
      summary.className = "settings-toggle";
      addText(summary, tag, "release-heading", title);
      const chevron = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      chevron.setAttribute("class", "settings-chevron");
      chevron.setAttribute("viewBox", "0 0 24 24");
      chevron.setAttribute("fill", "none");
      chevron.setAttribute("stroke", "currentColor");
      chevron.setAttribute("stroke-width", "2");
      chevron.setAttribute("aria-hidden", "true");
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", "m6 9 6 6 6-6");
      chevron.appendChild(path);
      summary.appendChild(chevron);
      return summary;
    }

    function renderReleaseGroups(parent, groups, name, scrollList) {
      groups.forEach(function (group) {
        addText(parent, "h3", "release-group-title", group.title);
        group.items.forEach(function (item) {
          const details = document.createElement("details");
          details.className = "settings-card release-item";
          details.setAttribute("name", name);
          const summary = releaseSummary("h4", item.title);
          details.appendChild(summary);
          const panel = document.createElement("div");
          panel.className = "settings-panel";
          item.paragraphs.forEach(function (paragraph) { addText(panel, "p", "settings-copy", paragraph.replace("Einstellungen → Was ist neu?", "Einstellungen → Update Sheets")); });
          details.appendChild(panel);
          if (scrollList) details.addEventListener("toggle", function () {
            if (!details.open || newsScreen.hidden) return;
            requestAnimationFrame(function () {
              if (!details.open || newsScreen.hidden) return;
              const top = scrollList.scrollTop + summary.getBoundingClientRect().top - scrollList.getBoundingClientRect().top - 4;
              scrollList.scrollTo({ top: Math.max(0, top), behavior: "auto" });
            });
          });
          parent.appendChild(details);
        });
      });
    }

    function renderReleaseNotes(list = document.getElementById("settingsReleaseList")) {
      list.replaceChildren();
      Object.keys(updateSheets).forEach(function (version) {
        const details = document.createElement("details");
        details.className = "settings-card release-version";
        details.setAttribute("name", "release-versions-" + list.id);
        details.setAttribute("data-version", version);
        details.appendChild(releaseSummary("h2", updateSheets[version].label));
        const panel = document.createElement("div");
        panel.className = "settings-panel release-version-panel";
        renderReleaseGroups(panel, updateSheets[version].groups, "release-items-" + list.id + "-" + version,
          list.id === "releaseList" ? list : null);
        details.appendChild(panel);
        list.appendChild(details);
      });
    }

    function showReleaseNotes(version = currentReleaseVersion) {
      currentUpdateSheet = Object.hasOwn(updateSheets, version) ? version : currentReleaseVersion;
      if (currentScreen !== newsScreen) newsReturnScreen = currentScreen;
      const list = document.getElementById("releaseList");
      renderReleaseNotes(list);
      document.getElementById("newsVersion").textContent = "V " + currentReleaseVersion;
      document.getElementById("closeNewsButton").textContent = settingsView.isPage(newsReturnScreen) ? "Zurück zu den Einstellungen" : "Weiter →";
      showScreen(newsScreen);
      document.getElementById("releaseList").scrollTop = 0;
      document.getElementById("newsTitle").focus({ preventScroll: true });
    }

    function acknowledgeRelease() {
      if (currentUpdateSheet !== currentReleaseVersion) return;
      releaseAcknowledged = true;
      try { appStorage.setItem(releaseSeenStorageKey, releaseRevision); } catch (error) {}
    }

    function showNewRelease() {
      let seen = null;
      try { seen = appStorage.getItem(releaseSeenStorageKey); } catch (error) {}
      if (!releaseAcknowledged && seen !== releaseRevision) showReleaseNotes();
    }

