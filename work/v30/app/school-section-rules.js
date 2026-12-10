    // Section boundaries refer to permanent vocabulary ids, never to inferred halves.
    // Public publisher preview evidence is documented in BUILD.md.
    function createSchoolSectionRules(catalog, boundaries) {
      const starts = boundaries || {
        "g1-unit-1": "g1-unit-1-29", "g1-unit-2": "g1-unit-2-27",
        "g1-unit-3": "g1-unit-3-25", "g1-unit-4": "g1-unit-4-31",
        "g1-unit-5": "g1-unit-5-30", "g1-unit-6": "g1-unit-6-21",
        "g1-unit-7": "g1-unit-7-26", "g1-unit-8": "g1-unit-8-23",
        "g1-unit-9": "g1-unit-9-61", "g1-unit-10": "g1-unit-10-19",
        "g1-unit-11": "g1-unit-11-33", "g1-unit-12": "g1-unit-12-18",
        "g1-unit-13": "g1-unit-13-24", "g1-unit-14": "g1-unit-14-12",
        "g1-unit-15": "g1-unit-15-19",
        "g2-unit-1": "g2-unit-1-30", "g2-unit-2": "g2-unit-2-19",
        "g2-unit-3": "g2-unit-3-30", "g2-unit-4": "g2-unit-4-21",
        "g2-unit-5": "g2-unit-5-24", "g2-unit-6": "g2-unit-6-34",
        "g2-unit-8": "g2-unit-8-36", "g2-unit-9": "g2-unit-9-25",
        "g2-unit-10": "g2-unit-10-21", "g2-unit-11": "g2-unit-11-22",
        "g2-unit-12": "g2-unit-12-29", "g2-unit-13": "g2-unit-13-22",
        "g2-unit-14": "g2-unit-14-17", "g2-unit-15": "g2-unit-15-31",
        "g3-unit-1": "g3-unit-1-33", "g3-unit-2": "g3-unit-2-23",
        "g3-unit-3": "g3-unit-3-28", "g3-unit-4": "g3-unit-4-29",
        "g3-unit-5": "g3-unit-5-24", "g3-unit-6": "g3-unit-6-29",
        "g3-unit-7": "g3-unit-7-25", "g3-unit-8": "g3-unit-8-26",
        "g3-unit-9": "g3-unit-9-23", "g3-unit-10": "g3-unit-10-35",
        "g3-unit-11": "g3-unit-11-30", "g3-unit-12": "g3-unit-12-36",
        "g3-unit-13": "g3-unit-13-21", "g3-unit-14": "g3-unit-14-25",
        "g3-unit-15": "g3-unit-15-26",
        "unit-1": "unit-1-21", "unit-2": "unit-2-21", "unit-3": "unit-3-21",
        "culture-usa": "culture-usa-15", "unit-4": "unit-4-33", "unit-5": "unit-5-25",
        "unit-6": "unit-6-18", "culture-australia": "culture-australia-14",
        "unit-7": "unit-7-16", "unit-8": "unit-8-19", "unit-9": "unit-9-24",
        "culture-new-zealand": "culture-new-zealand-12", "unit-10": "unit-10-18",
        "unit-11": "unit-11-30", "unit-12": "unit-12-18"
      };
      const groupsByKey = new Map(), parts = new Map();
      catalog.forEach(function (group) {
        groupsByKey.set(group.id, group);
        if (!Object.hasOwn(starts, group.id)) return;
        const boundary = group.entries.findIndex(function (card) { return card.id === starts[group.id]; });
        if (boundary <= 0) throw new Error("Invalid school section boundary: " + group.id);
        parts.set(group.id, { A: group.entries.slice(0, boundary), B: group.entries.slice(boundary) });
        ["A", "B"].forEach(function (part) { groupsByKey.set(group.id + "#" + part, group); });
      });
      function selected(group, selection, part) {
        if (selection.has(group.id)) return true;
        if (part) return parts.has(group.id) && selection.has(group.id + "#" + part);
        return parts.has(group.id) && ["A", "B"].some(function (key) { return selection.has(group.id + "#" + key); });
      }
      function toggle(selection, group, part, checked) {
        if (!parts.has(group.id) || !["A", "B"].includes(part)) return;
        const a = part === "A" ? checked : selected(group, selection, "A");
        const b = part === "B" ? checked : selected(group, selection, "B");
        selection.delete(group.id); selection.delete(group.id + "#A"); selection.delete(group.id + "#B");
        if (a && b) selection.add(group.id);
        else if (a) selection.add(group.id + "#A");
        else if (b) selection.add(group.id + "#B");
      }
      function all(selection, group, checked) {
        selection.delete(group.id); selection.delete(group.id + "#A"); selection.delete(group.id + "#B");
        if (checked) selection.add(group.id);
      }
      return Object.freeze({
        hasParts: function (group) { return parts.has(group.id); },
        groupFor: function (key) { return groupsByKey.get(key) || null; },
        selected: selected, toggle: toggle, all: all,
        cards: function (group, selection) {
          if (selection.has(group.id)) return group.entries;
          if (!parts.has(group.id)) return [];
          return ["A", "B"].flatMap(function (part) { return selection.has(group.id + "#" + part) ? parts.get(group.id)[part] : []; });
        }
      });
    }
