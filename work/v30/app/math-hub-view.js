    // Two transient search fields share the Home result style and local matcher.
    function createMathHubView(options) {
      const groups = [{id:"category",label:"Themenbereich",options:[{id:"arithmetic",label:"Arithmetik"},{id:"geometry",label:"Geometrie"},{id:"number-theory",label:"Zahlentheorie"}]}];
      function bind(prefix, kind, emptyText) {
        const get = suffix => document.getElementById(prefix + suffix);
        const input = get("SearchInput"), clear = get("SearchClear"), results = get("SearchResults"), cards = get("Cards");
        const filters = createSearchFiltersView({ anchor: input.closest("form"), groups, onChange: render });
        function open(entry) { filters.dismiss();input.blur();options.onOpen(entry); }
        function render() {
          const query = input.value.trim();
          const filtered = filters.active(), searching = Boolean(query)||filtered;
          clear.hidden = !searching; results.hidden = !searching; cards.hidden = searching;
          results.replaceChildren(); if (!searching) return;
          const found = options.search(kind, query, filtered ? entry=>filters.matches({category:entry.category}) : null);
          const status = document.createElement("p"); status.className = "geometry-note"; status.setAttribute("role", "status");
          status.textContent = found.total ? found.total + " Treffer" : emptyText; results.appendChild(status);
          for (const entry of found.results) {
            const button = document.createElement("button"); button.type = "button"; button.className = "home-search-result";
            button.dataset.resultId = entry.id;
            const badge = document.createElement("span"); badge.className = "home-search-icon"; badge.setAttribute("aria-hidden", "true");
            const icon = document.querySelector("#mathSubjectButton .material-icon"); if (icon) badge.appendChild(icon.cloneNode(true));
            button.appendChild(badge);
            const label = document.createElement("span"), title = document.createElement("strong"), subject = document.createElement("span"); label.className = "home-search-copy";
            title.textContent = entry.title; subject.textContent = entry.subject; label.append(title, subject); button.appendChild(label);
            button.addEventListener("click", () => open(entry)); results.appendChild(button);
          }
        }
        function reset(focus = false) { input.value = ""; filters.reset();render(); if (focus) input.focus({ preventScroll: true }); }
        function activate() { const first = results.querySelector("button"); if (first) first.click(); }
        input.closest("form")?.addEventListener("submit", event => { event.preventDefault(); activate(); });
        input.addEventListener("input", render);
        input.addEventListener("keydown", event => {
          if (event.key === "Escape") { event.preventDefault(); if(!filters.dismiss()){reset();input.blur();} }
          if (event.key === "ArrowDown") { const first = results.querySelector("button"); if (first) { event.preventDefault(); first.focus(); } }
          if (event.key === "Enter") {
            event.preventDefault(); if (event.repeat || event.isComposing) return;
            activate();
          }
        });
        clear.addEventListener("click", () => reset(true)); render();
        return Object.freeze({ refresh: render, reset });
      }
      function initialize() {
        return Object.freeze({ tasks: bind("mathTask", "tasks", "Keine passenden Aufgaben gefunden."),
          theory: bind("mathTheory", "theory", "Keine passenden Themen gefunden.") });
      }
      return Object.freeze({ initialize });
    }
