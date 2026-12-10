(function (root, factory) {
  "use strict";
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.LearnnovasCloudMerge = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  const baseKey = "learnnovas-progress-tabs-v1:base", journalPrefix = "learnnovas-progress-tabs-v1:journal:";
  const equal = (a, b) => a === b;
  const immutableAttempt = key => key.startsWith("learnsth-grammar-attempt-v1:") || key.startsWith("learnsth-spelling-attempt-v1:") || key.startsWith("learnsth-learning-pack-v1:event:");
  function unionRecords(first, second) {
    const result = new Map();
    for (const value of [...first, ...second]) {
      const id = typeof value === "string" ? value : value.id;
      if (typeof id !== "string") throw Error("Ungültige Verlaufkennung.");
      if (result.has(id) && JSON.stringify(result.get(id)) !== JSON.stringify(value)) throw Error("Widersprüchliche Verlaufkennung.");
      result.set(id, value);
    }
    return Array.from(result.values());
  }
  function journal(first, second) {
    const a = JSON.parse(first), b = JSON.parse(second);
    if (a.id !== b.id || a.version !== 1 || b.version !== 1) throw Error("Ungültiger Verlauf.");
    const later = a.clock >= b.clock ? a : b;
    if (a.clock === b.clock && JSON.stringify(a.snapshot) !== JSON.stringify(b.snapshot)) throw Error("Widersprüchlicher Übungsstand.");
    return JSON.stringify({ ...later, events: unionRecords(a.events, b.events), undos: unionRecords(a.undos, b.undos), legacyUndos: unionRecords(a.legacyUndos, b.legacyUndos) });
  }
  function merge(local, remote, ancestor = null) {
    const result = Object.create(null), conflicts = [];
    const keys = new Set([...Object.keys(local), ...Object.keys(remote)]);
    const sharedBase = equal(local[baseKey], remote[baseKey]);
    for (const key of keys) {
      const a = local[key], b = remote[key], old = ancestor && ancestor[key];
      try {
        if (immutableAttempt(key)) {
          const versions = [a, b, old].filter(value => value !== undefined).map(value => {
            const record = JSON.parse(value);
            return JSON.stringify(Object.keys(record).sort().map(field => [field, record[field]]));
          });
          if (new Set(versions).size > 1) throw Error("Widersprüchliche Lernkennung.");
          // Attempts are immutable history, not deletable preferences.
          result[key] = a ?? b ?? old; continue;
        }
        if (equal(a, b)) { if (a !== undefined) result[key] = a; }
        else if (ancestor && equal(a, old)) { if (b !== undefined) result[key] = b; }
        else if (ancestor && equal(b, old)) { if (a !== undefined) result[key] = a; }
        else if (key.startsWith(journalPrefix) && sharedBase) result[key] = a === undefined ? b : b === undefined ? a : journal(a, b);
        else if (["vokabelkarten-progress-v1", "vokabelkarten-resumable-exercise-v1"].includes(key) && sharedBase && local[baseKey]) {
          // Derived compatibility views are recalculated by the existing store.
          if (a !== undefined) result[key] = a;
        } else if (a === undefined && !ancestor && key !== baseKey) result[key] = b;
        else if (b === undefined && !ancestor && key !== baseKey) result[key] = a;
        else conflicts.push(key);
      } catch (_) { conflicts.push(key); }
    }
    if (!sharedBase && local[baseKey] && remote[baseKey]) conflicts.push(baseKey);
    return { data: result, conflicts: Array.from(new Set(conflicts)) };
  }
  function timeDays(raw) {
    if (raw === undefined) return new Map();
    const value = JSON.parse(raw);
    if (value.version !== 1 || !Array.isArray(value.days)) throw Error("Ungültige Zeitstatistik.");
    const days = new Map();
    for (const pair of value.days) {
      if (!Array.isArray(pair) || !/^\d{4}-\d{2}-\d{2}$/.test(pair[0]) || days.has(pair[0])
        || !Number.isSafeInteger(pair[1]) || pair[1] < 0) throw Error("Ungültige Zeitstatistik.");
      days.set(pair[0], pair[1]);
    }
    return days;
  }
  function addTime(local, remote, ancestor) {
    const a = timeDays(local), b = timeDays(remote), old = timeDays(ancestor), result = [];
    for (const day of new Set([...a.keys(), ...b.keys(), ...old.keys()])) {
      const before = old.get(day) || 0, first = a.get(day) || 0, second = b.get(day) || 0;
      if (first < before || second < before) throw Error("Eine Zeitstatistik wurde verkleinert.");
      const total = first + second - before;
      if (!Number.isSafeInteger(total)) throw Error("Zeitstatistik zu groß.");
      result.push([day, total]);
    }
    return JSON.stringify({ version: 1, days: result.sort((a, b) => a[0].localeCompare(b[0])) });
  }
  function goalDays(raw) {
    if (raw === undefined) return new Set();
    const value = JSON.parse(raw);
    if (value.version !== 1 || !Array.isArray(value.days)
      || value.days.some(day => typeof day !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(day))) throw Error("Ungültige Lerntage.");
    return new Set(value.days);
  }
  const sameRecord = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  function preferLocal(a, b, old) {
    if (sameRecord(a, b) || sameRecord(b, old)) return a;
    if (sameRecord(a, old)) return b;
    return a;
  }
  function records(values, prefix) {
    if (!Array.isArray(values)) throw Error("Ungültige Listendaten.");
    const result = new Map();
    for (const value of values) {
      if (!value || typeof value !== "object" || typeof value.id !== "string"
        || !value.id.startsWith(prefix) || value.id.length > 172 || result.has(value.id)) throw Error("Ungültige oder doppelte Kennung.");
      result.set(value.id, value);
    }
    return result;
  }
  function ownLists(raw) {
    if (raw === undefined) return { version: 1, lists: [], archive: [] };
    const value = JSON.parse(raw);
    if (!value || value.version !== 1) throw Error("Ungültige eigenen Listen.");
    records(value.lists, "custom-list-"); records(value.archive, "custom-word-");
    value.lists.forEach(list => { records(list.entries, "custom-word-"); });
    return value;
  }
  function localFirstLists(local, remote, ancestor) {
    const a = ownLists(local), b = ownLists(remote), old = ownLists(ancestor);
    const first = records(a.lists, "custom-list-"), second = records(b.lists, "custom-list-"), before = records(old.lists, "custom-list-");
    const lists = [], archive = new Map();
    // Text/identity is immutable even when a word is removed or a list renamed.
    // A collision cannot be resolved by choosing one text and reusing ratings.
    function keepWord(word, group) {
      const saved = archive.get(word.id);
      if (saved && (saved.english !== word.english || saved.german !== word.german)) throw Error("Widersprüchliche Vokabelkennung.");
      if (!saved) archive.set(word.id, { id: word.id, english: word.english, german: word.german, group });
    }
    for (const state of [a, b, old]) {
      state.archive.forEach(word => keepWord(word, word.group));
      state.lists.forEach(list => list.entries.forEach(word => keepWord(word, list.name)));
    }
    for (const id of new Set([...first.keys(), ...second.keys(), ...before.keys()])) {
      const x = first.get(id), y = second.get(id), z = before.get(id);
      let value;
      if (!x || !y || sameRecord(x, y) || sameRecord(x, z) || sameRecord(y, z)) value = preferLocal(x, y, z);
      else {
        const entries = [], p = records(x.entries, "custom-word-"), q = records(y.entries, "custom-word-"), r = records(z?.entries || [], "custom-word-");
        for (const wordID of new Set([...p.keys(), ...q.keys(), ...r.keys()])) {
          const word = preferLocal(p.get(wordID), q.get(wordID), r.get(wordID));
          if (word) entries.push({ id: word.id, english: word.english, german: word.german });
        }
        value = { id, name: preferLocal(x.name, y.name, z?.name), grade: preferLocal(x.grade, y.grade, z?.grade), entries };
      }
      if (value) lists.push(value);
    }
    return JSON.stringify({ version: 1, lists, archive: [...archive.values()] });
  }
  // Only use with a verified common account baseline. Callers must also guard
  // publication/retries; adding aggregate times twice would otherwise be unsafe.
  function reconcile(local, remote, ancestor) {
    if (!ancestor || local[baseKey] !== remote[baseKey])
      return { data: {}, conflicts: [baseKey] };
    // Two devices may create their first journal after downloading the same
    // legacy account. Accept only a byte-identical seed of that exact ancestor.
    if (local[baseKey] !== ancestor[baseKey]) {
      try {
        const seed = JSON.parse(local[baseKey]);
        if (ancestor[baseKey] !== undefined || seed.version !== 1
          || JSON.stringify(seed.progress) !== JSON.stringify(ancestor["vokabelkarten-progress-v1"] ? JSON.parse(ancestor["vokabelkarten-progress-v1"]) : null)
          || seed.resumeRaw !== (ancestor["vokabelkarten-resumable-exercise-v1"] ?? null)) throw Error("Different seed");
      } catch (_) { return { data: {}, conflicts: [baseKey] }; }
    }
    const result = merge(local, remote, ancestor), remaining = [];
    const listKey = "learnnovas-custom-vocabulary-v1";
    if ([local, remote, ancestor].some(state => state[listKey] !== undefined)) {
      try {
        // Check historical identities even if just one device changed a list.
        // Retain archives when a removed list/key no longer has active entries.
        result.data[listKey] = localFirstLists(local[listKey], remote[listKey], ancestor[listKey]);
        result.conflicts = result.conflicts.filter(key => key !== listKey);
      } catch (_) { if (!result.conflicts.includes(listKey)) result.conflicts.push(listKey); }
    }
    const preferences = new Set(["vokabelkarten-accent", "vokabelkarten-theme-v1", "vokabelkarten-daily-goal-v1",
      "learnnovas-error-target-v1", "learnnovas-paper-help-seen-v1", "vokabelkarten-release-seen-v1", "learnsth-launch-v1", "learnsth-grammar-selection-v1"]);
    for (const key of result.conflicts) {
      try {
        if (["vokabelkarten-usage-v1", "vokabelkarten-learning-time-v1"].includes(key))
          result.data[key] = addTime(local[key], remote[key], ancestor[key]);
        else if (key === "vokabelkarten-daily-goal-streak-v1") {
          const a = goalDays(local[key]), b = goalDays(remote[key]), old = goalDays(ancestor[key]);
          if ([...old].some(day => !a.has(day) || !b.has(day))) throw Error("Lerntage wurden entfernt.");
          result.data[key] = JSON.stringify({ version: 1, days: [...new Set([...a, ...b])].sort() });
        } else if (preferences.has(key)) {
          // Only unresolved simultaneous changes reach here. The new explicit
          // Local First contract prefers the unsynchronized local value/removal.
          if (local[key] !== undefined) result.data[key] = local[key];
        } else remaining.push(key);
      } catch (_) { remaining.push(key); }
    }
    return { data: result.data, conflicts: remaining };
  }
  // A clean local snapshot still owns its confirmed historical identities.
  // Remote removal of active lists is valid only with their word archive intact.
  function historyConflicts(local, remote, ancestor) {
    const conflicts = new Set(), prior = [local, ancestor || {}];
    const canonicalRecord = raw => {
      const value = JSON.parse(raw);
      return JSON.stringify(Object.keys(value).sort().map(key => [key, value[key]]));
    };
    for (const state of prior) for (const [key, value] of Object.entries(state)) if (immutableAttempt(key)) {
      try { if (remote[key] === undefined || canonicalRecord(value) !== canonicalRecord(remote[key])) conflicts.add(key); }
      catch (_) { conflicts.add(key); }
    }
    const key = "learnnovas-custom-vocabulary-v1";
    try {
      const words = raw => {
        const state = ownLists(raw), result = new Map();
        for (const word of [...state.archive, ...state.lists.flatMap(list => list.entries)]) {
          const text = JSON.stringify([word.english, word.german]);
          if (result.has(word.id) && result.get(word.id) !== text) throw Error("Widersprüchliche Vokabelkennung.");
          result.set(word.id, text);
        }
        return result;
      };
      const incoming = words(remote[key]);
      for (const state of prior) for (const [id, text] of words(state[key])) if (incoming.get(id) !== text) conflicts.add(key);
    } catch (_) { conflicts.add(key); }
    return [...conflicts];
  }
  return { merge, reconcile, historyConflicts };
});
