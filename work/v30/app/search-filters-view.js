    // The filter state belongs to this search field and lives only in memory.
    function createSearchFiltersView({ anchor, groups, onChange }) {
      const field = anchor.querySelector('input[type="search"]');
      const selected = new Map(groups.map(group => [group.id, new Set()]));
      const controls = [];
      const trigger = document.createElement("button");
      trigger.type = "button";
      trigger.className = "search-filter-trigger";
      trigger.id = field.id + "FilterButton";
      trigger.setAttribute("aria-expanded", "false");
      const svgNamespace = "http://www.w3.org/2000/svg";
      const icon = document.createElementNS(svgNamespace, "svg");
      icon.setAttribute("class", "search-filter-icon");
      icon.setAttribute("viewBox", "0 0 24 24");
      icon.setAttribute("aria-hidden", "true");
      icon.setAttribute("focusable", "false");
      const rails = document.createElementNS(svgNamespace, "path");
      rails.setAttribute("d", "M3 5h2.5m5 0H21 M3 12h10.5m5 0H21 M3 19h4.5m5 0H21");
      icon.appendChild(rails);
      for (const [x, y] of [[8, 5], [16, 12], [10, 19]]) {
        const knob = document.createElementNS(svgNamespace, "circle");
        knob.setAttribute("cx", x);
        knob.setAttribute("cy", y);
        knob.setAttribute("r", "2.5");
        icon.appendChild(knob);
      }
      const count = document.createElement("span");
      count.className = "search-filter-count";
      count.setAttribute("aria-hidden", "true");
      trigger.append(icon, count);

      const panel = document.createElement("div");
      panel.className = "search-filter-panel";
      panel.id = field.id + "Filters";
      panel.hidden = true;
      trigger.setAttribute("aria-controls", panel.id);

      const clear = document.createElement("button");
      clear.type = "button";
      clear.className = "search-filter-reset";
      clear.textContent = "Filter zurücksetzen";

      function sync() {
        let total = 0;
        for (const choices of selected.values()) total += choices.size;
        count.hidden = total === 0;
        count.textContent = String(total);
        clear.hidden = total === 0;
        trigger.setAttribute("aria-label", total ? "Filter (" + total + " aktiv)" : "Filter");
        controls.forEach(({ button, choices, id }) => button.setAttribute("aria-pressed", String(choices.has(id))));
      }

      function dismiss() {
        if (panel.hidden) return false;
        panel.hidden = true;
        trigger.setAttribute("aria-expanded", "false");
        return true;
      }

      function reset() {
        selected.forEach(choices => choices.clear());
        dismiss();
        sync();
      }

      function matches(facets = {}) {
        return groups.every(({ id }) => {
          const choices = selected.get(id);
          const value = facets[id];
          return choices.size === 0 || (Array.isArray(value) ? value.some(item => choices.has(item)) : choices.has(value));
        });
      }

      for (const group of groups) {
        const row = document.createElement("fieldset");
        row.className = "search-filter-group";
        const title = document.createElement("legend");
        title.textContent = group.label;
        row.appendChild(title);
        const choices = selected.get(group.id);
        group.options.forEach(option => {
          const button = document.createElement("button");
          button.type = "button";
          button.className = "search-filter-chip";
          button.textContent = option.label;
          button.setAttribute("data-filter-group", group.id);
          button.setAttribute("data-filter-value", option.id);
          controls.push({ button, choices, id: option.id });
          button.addEventListener("click", () => {
            if (choices.has(option.id)) choices.delete(option.id); else choices.add(option.id);
            sync();
            onChange();
          });
          row.appendChild(button);
        });
        panel.appendChild(row);
      }
      clear.addEventListener("click", () => {
        reset();
        trigger.focus();
        onChange();
      });
      panel.appendChild(clear);
      function escape(event) {
        if (event.key !== "Escape" || !dismiss()) return;
        event.preventDefault();
        event.stopPropagation();
        trigger.focus();
      }
      trigger.addEventListener("click", () => {
        if (!dismiss()) {
          panel.hidden = false;
          trigger.setAttribute("aria-expanded", "true");
        }
      });
      trigger.addEventListener("keydown", escape);
      panel.addEventListener("keydown", escape);
      // The panel follows the search row and precedes its results in reading order.
      const siblings = Array.from(anchor.parentElement.children);
      anchor.parentElement.insertBefore(panel, siblings[siblings.indexOf(anchor) + 1] || null);
      anchor.appendChild(trigger);
      sync();
      return Object.freeze({ matches, active: () => !count.hidden, reset, dismiss });
    }
