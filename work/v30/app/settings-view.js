    // Search settings by their labels without moving, duplicating or changing the controls.
    const settingsView = (function () {
      const categories = [
        { id: "appearance", label: "Darstellung", screen: "settingsAppearanceScreen", row: "settingsAppearanceGroup" },
        { id: "learning", label: "Lernen", screen: "settingsLearningScreen", row: "settingsLearningGroup" },
        { id: "subjects", label: "Fächereinstellungen", screen: "settingsSubjectsScreen", row: "settingsSubjectsGroup" },
        { id: "privacy", label: "Datenschutz & Cookies", screen: "settingsPrivacyScreen", row: "settingsHelpGroup" }
      ].map(function (category) {
        return { ...category, screen: document.getElementById(category.screen), row: document.getElementById(category.row) };
      });
      const pages = Object.freeze(categories.map(function (category) { return category.screen; }));
      const accountCategory = { id: "account", label: "Profil", screen: document.getElementById("profileScreen") };
      let input, clear, status, overview, results, account, items, filters;
      let previousScreen, returnFocus = false, focusId = null, resultButtons = new Map();

      function isPage(screen) { return screen === settingsScreen || pages.includes(screen); }

      function normalize(value) {
        return String(value).toLowerCase().replace(/ß/g, "ss").normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "").replace(/ae/g, "a").replace(/oe/g, "o").replace(/ue/g, "u");
      }

      function focusControl(item) {
        const control = ["BUTTON", "INPUT", "SELECT"].includes(item.tagName) ? item
          : item.querySelector("summary") || Array.from(item.querySelectorAll("button,input,select")).find(function (node) {
            return !node.hidden && !node.disabled;
          });
        if (!control) return;
        control.focus({ preventScroll: true });
        // Scroll vertically so a page entering from the side cannot pull the navigation with it.
        const container = document.getElementById("appContent");
        const region = container.getBoundingClientRect(), target = control.getBoundingClientRect();
        const style = window.getComputedStyle?.(container);
        const top = region.top + (parseFloat(style?.scrollPaddingTop) || 0);
        const bottom = region.top + (container.clientHeight || region.height) - (parseFloat(style?.scrollPaddingBottom) || 0);
        const end = target.top + target.height;
        if (target.top < top) container.scrollTop += target.top - top;
        else if (end > bottom) container.scrollTop += end - bottom;
      }

      function openItem(item, focus = true) {
        const entry = items.find(function (value) { return value.item === item; });
        if (!entry || (item !== account && item.hidden)) return false;
        focusId = item.id;
        const screen = entry.category.screen;
        if (!isPage(currentScreen) && !utilityReturnTrail.includes(screen)) openLearningScreen(settingsScreen);
        if (!isPage(currentScreen) && !utilityReturnTrail.includes(screen)) return false;
        if (screen === settingsScreen) reset();
        if (currentScreen !== screen) openLearningScreen(screen);
        if (currentScreen !== screen) return false;
        if (item.tagName === "DETAILS") item.open = true;
        if (focus && item !== account) focusControl(item);
        return true;
      }

      function render() {
        const query = normalize(input.value).trim();
        const words = query.split(/\s+/).filter(Boolean);
        const searching = Boolean(words.length || filters.active());
        overview.hidden = searching;
        results.hidden = !searching;
        clear.hidden = !input.value;
        resultButtons = new Map();

        const matches = searching ? items.filter(function (entry) {
          return (entry.item === account || !entry.item.hidden) && filters.matches({ category: entry.category.id })
            && words.every(function (word) { return entry.search.includes(word); });
        }) : [];
        const buttons = matches.map(function (entry) {
          const button = document.createElement("button"), name = document.createElement("strong"), group = document.createElement("span");
          button.type = "button";
          button.className = "module-card settings-page-row settings-search-result";
          button.dataset.settingTarget = entry.item.id;
          name.textContent = entry.label;
          group.textContent = entry.category.label;
          button.append(name, group);
          button.addEventListener("click", function () { openItem(entry.item); });
          resultButtons.set(entry.item.id, button);
          return button;
        });
        results.replaceChildren(...buttons);
        status.classList.toggle("visually-hidden", !searching || matches.length > 0);
        status.textContent = !searching ? "" : matches.length === 0 ? "Keine Einstellung gefunden. Ändere Suchbegriff oder Filter."
          : matches.length + (matches.length === 1 ? " Einstellung gefunden." : " Einstellungen gefunden.");
      }

      function reset(collapse = false) {
        if (!input) return;
        input.value = "";
        filters.reset();
        if (collapse) pages.forEach(function (page) {
          page.querySelectorAll("details").forEach(function (panel) { panel.open = false; });
        });
        focusId = null;
        render();
      }

      function screenChanged(screen) {
        returnFocus = screen === settingsScreen && (pages.includes(previousScreen) || previousScreen === accountCategory.screen);
        previousScreen = screen;
      }

      function focusOverview() {
        if (!returnFocus) return false;
        returnFocus = false;
        const result = resultButtons.get(focusId);
        const target = result || categories.find(function (category) { return category.row.id === focusId; })?.row;
        if (!target || (result ? results.hidden : overview.hidden)) return false;
        target.focus({ preventScroll: true });
        return true;
      }

      function initialize() {
        input = document.getElementById("settingsSearch");
        clear = document.getElementById("settingsSearchClear");
        status = document.getElementById("settingsSearchStatus");
        overview = document.getElementById("settingsCategoryRows");
        results = document.getElementById("settingsSearchResults");
        account = document.getElementById("cloudSettings");
        items = [accountCategory, ...categories].flatMap(function (category) {
          const controls = category === accountCategory ? [account] : Array.from(category.screen.querySelectorAll("[data-setting]"));
          return controls.map(function (item) {
            const label = item.dataset.settingLabel || (item.querySelector("summary") || item).textContent.trim();
            return { item, category, label, search: normalize(category.label + " " + label + " " + item.dataset.search) };
          });
        });
        filters = createSearchFiltersView({
          anchor: input.closest(".settings-search"),
          groups: [{ id: "category", label: "Kategorie", options: [accountCategory, ...categories].map(function (category) {
            return { id: category.id, label: category.label };
          }) }],
          onChange: render
        });
        categories.forEach(function (category) {
          category.row.addEventListener("click", function () {
            focusId = category.row.id;
            openLearningScreen(category.screen);
          });
        });
        input.addEventListener("input", render);
        input.addEventListener("keydown", function (event) {
          if (event.isComposing || event.repeat) return;
          if (event.key === "Escape") {
            event.preventDefault();
            if (!filters.dismiss()) {
              input.value = "";
              render();
            }
          } else if (event.key === "Enter") {
            event.preventDefault();
            resultButtons.values().next().value?.click();
          }
        });
        clear.addEventListener("click", function () {
          input.value = "";
          render();
          input.focus();
        });
        render();
      }
      return Object.freeze({ initialize, reset, openItem, isPage, pages, screenChanged, focusOverview, refresh: function () { if (input) render(); } });
    })();
