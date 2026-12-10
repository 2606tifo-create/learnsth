(function (root, factory) {
  "use strict";
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.LearnnovasCloudWorkspace = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  const prefix = "learnnovas-cloud-v1:", activeKey = prefix + "active";
  const exact = new Set(["vokabelkarten-progress-v1", "vokabelkarten-resumable-exercise-v1",
    "learnnovas-custom-vocabulary-v1", "vokabelkarten-usage-v1", "vokabelkarten-learning-time-v1",
    "vokabelkarten-daily-goal-v1", "vokabelkarten-daily-goal-streak-v1", "vokabelkarten-accent",
    "vokabelkarten-theme-v1", "learnnovas-error-target-v1", "learnnovas-paper-help-seen-v1",
    "vokabelkarten-release-seen-v1", "learnnovas-progress-tabs-v1:base", "learnsth-launch-v1"]);
  const allowed = key => exact.has(key) || key === "learnsth-grammar-selection-v1"
    || /^learnsth-grammar-attempt-v1:[A-Za-z0-9-]{1,160}$/.test(key)
    || /^learnsth-spelling-attempt-v1:[A-Za-z0-9-]{1,160}$/.test(key)
    || /^learnsth-learning-pack-v1:event:[A-Za-z0-9-]{1,160}$/.test(key)
    || /^learnnovas-progress-tabs-v1:journal:[A-Za-z0-9-]{1,160}$/.test(key);
  const checkedUID = uid => { if (typeof uid !== "string" || !/^[A-Za-z0-9_-]{1,128}$/.test(uid)) throw Error("Ungültiges Konto."); return uid; };
  const canonical = data => JSON.stringify(Object.fromEntries(Object.keys(data).sort().map(key => [key, data[key]])));
  function validate(data) {
    if (!data || typeof data !== "object" || Array.isArray(data) || Object.keys(data).length > 20000) throw Error("Ungültiger Cloud-Lernstand.");
    let size = 0;
    for (const [key, value] of Object.entries(data)) {
      if (!allowed(key) || typeof value !== "string") throw Error("Unzulässiger Speichereintrag.");
      size += key.length + value.length;
      if (size > 8000000) throw Error("Dieser Lernstand ist für die Cloud zu groß. Er bleibt lokal erhalten.");
      if (key === "learnnovas-paper-help-seen-v1") {
        // The original help controller stores a literal flag, not JSON. Keep its
        // bytes unchanged in backups, account generations and cloud envelopes.
        if (value !== "yes") throw Error("Ungültige Papier-Hilfemarkierung.");
      } else if (key !== "vokabelkarten-accent" && key !== "vokabelkarten-theme-v1" && key !== "vokabelkarten-release-seen-v1") JSON.parse(value);
    }
    return data;
  }
  function collect(storage) {
    const result = Object.create(null);
    const names = typeof storage.keys === "function" ? storage.keys()
      : Array.from({ length: storage.length }, (_, index) => storage.key(index));
    for (const key of names) {
      if (!allowed(key)) continue;
      const value = storage.getItem(key);
      if (value !== null) result[key] = value;
    }
    return validate(result);
  }
  function memory(data) {
    return { keys: () => Object.keys(data), get length() { return Object.keys(data).length; }, key: i => Object.keys(data)[i] ?? null,
      getItem: key => data[key] ?? null, setItem: (key, value) => { data[key] = String(value); }, removeItem: key => { delete data[key]; } };
  }
  function measure(data) {
    validate(data);
    const names = Object.keys(data);
    const characters = names.reduce((total, key) => total + key.length + data[key].length, 0);
    return Object.freeze({ keyCount: names.length, characters, maxKeys: 20000,
      maxCharacters: 8000000, remainingCharacters: 8000000 - characters });
  }
  function create(raw, session, options = {}) {
    const uuid = options.uuid || (() => globalThis.crypto.randomUUID());
    let uid = null;
    try { const saved = session.getItem(activeKey); if (saved) uid = checkedUID(saved); } catch (_) {}
    const accountPrefix = account => prefix + "account:" + checkedUID(account) + ":";
    const pointerKey = account => accountPrefix(account) + "generation";
    const generation = uid ? raw.getItem(pointerKey(uid)) : null;
    const scopedPrefix = uid ? accountPrefix(uid) + "data:" + (generation || "uninitialized") + ":" : "";
    function guard() {
      if (uid && raw.getItem(pointerKey(uid)) !== generation) throw Error("Der Kontostand wurde in einem anderen Tab gewechselt. Bitte neu laden; ungespeicherte Eingaben bleiben hier sichtbar.");
    }
    const storage = {
      // A fresh operation snapshot, never a cache shared between tabs or reads.
      keys,
      get length() { return uid ? keys().length : raw.length; },
      key(index) { return uid ? keys()[index] ?? null : raw.key(index); },
      getItem(key) { guard(); const value = raw.getItem(scopedPrefix + String(key)); guard(); return value; },
      setItem(key, value) { guard(); raw.setItem(scopedPrefix + String(key), String(value)); if (options.onWrite) options.onWrite(String(key)); },
      removeItem(key) { guard(); raw.removeItem(scopedPrefix + String(key)); if (options.onWrite) options.onWrite(String(key)); }
    };
    function keys() {
      guard();
      const result = [];
      const names = typeof raw.keys === "function" ? raw.keys()
        : Array.from({ length: raw.length }, (_, index) => raw.key(index));
      for (const key of names) if (key && key.startsWith(scopedPrefix)) result.push(key.slice(scopedPrefix.length));
      guard();
      return result;
    }
    function accountData(account) {
      const gen = raw.getItem(pointerKey(account));
      if (!gen) return null;
      const pre = accountPrefix(account) + "data:" + gen + ":", result = Object.create(null);
      for (let i = 0; i < raw.length; i++) { const key = raw.key(i); if (key && key.startsWith(pre)) result[key.slice(pre.length)] = raw.getItem(key); }
      if (raw.getItem(pointerKey(account)) !== gen) throw Error("Der Kontostand wurde in einem anderen Tab gewechselt. Bitte erneut laden.");
      return validate(result);
    }
    function backup(label, data) {
      validate(data);
      const key = prefix + "backup:" + uuid();
      raw.setItem(key, JSON.stringify({ version: 1, label: String(label).slice(0, 160), data }));
      return key;
    }
    function enter(account, expected) {
      checkedUID(account);
      const previousGeneration = raw.getItem(pointerKey(account)), current = accountData(account);
      if (!previousGeneration || !current || canonical(current) !== canonical(expected))
        throw Error("Der gespeicherte Kontostand hat sich geändert. Bitte erneut laden.");
      if (raw.getItem(pointerKey(account)) !== previousGeneration)
        throw Error("Der Kontostand wurde in einem anderen Tab gewechselt. Bitte erneut laden.");
      // Reopen the existing account generation without copying, deleting or
      // importing guest data. Controllers are rebound by the normal reload.
      session.setItem(activeKey, account);
      if (session.getItem(activeKey) !== account) throw Error("Dieser Browser kann den Kontowechsel nicht speichern.");
    }
    // Data in this namespace stays on this device and survives new generations of the same account.
    function deviceStore(namespace) {
      if (typeof namespace !== "string" || !/^[a-z0-9-]{1,60}$/.test(namespace)) throw Error("Ungültiger lokaler Speicherbereich.");
      const base = (uid ? accountPrefix(uid) : prefix + "guest:") + "device:" + namespace + ":";
      const keyFor = id => {
        if (typeof id !== "string" || !/^[A-Za-z0-9-]{1,100}$/.test(id)) throw Error("Ungültige lokale Kennung.");
        return base + id;
      };
      return {
        keys() {
          guard();
          const names = typeof raw.keys === "function" ? raw.keys() : Array.from({length: raw.length}, (_, index) => raw.key(index));
          const result = names.filter(key => key?.startsWith(base)).map(key => key.slice(base.length));
          guard();
          return result;
        },
        getItem(id) { guard(); const value = raw.getItem(keyFor(id)); guard(); return value; },
        setItem(id, value) { guard(); raw.setItem(keyFor(id), String(value)); guard(); }
      };
    }
    function adopt(account, data, expected) {
      checkedUID(account); validate(data);
      const old = accountData(account);
      if (expected !== undefined && canonical(old || {}) !== canonical(expected || {})) throw Error("Der lokale Stand wurde inzwischen geändert. Bitte die Auswahl erneut prüfen.");
      // Old generations and the original guest keys are never removed.
      const gen = uuid(), pre = accountPrefix(account) + "data:" + gen + ":";
      for (const [key, value] of Object.entries(data)) raw.setItem(pre + key, value);
      for (const [key, value] of Object.entries(data)) if (raw.getItem(pre + key) !== value) throw Error("Kontosicherung konnte nicht geprüft werden.");
      if (canonical(accountData(account) || {}) !== canonical(old || {})) throw Error("Ein anderer Tab hat den Stand geändert. Die bisherigen Daten bleiben erhalten.");
      raw.setItem(pointerKey(account), gen);
      session.setItem(activeKey, account);
      if (session.getItem(activeKey) !== account) throw Error("Dieser Browser kann den Kontowechsel nicht speichern.");
      return gen;
    }
    return { storage, uid, collect: () => { guard(); const result = collect(storage); guard(); return result; }, assertCurrent: guard, accountData, backup, adopt, enter, deviceStore,
      guestData: () => collect(raw), metaKey: account => accountPrefix(account) + "sync",
      leave: () => session.removeItem(activeKey),
      translate: key => uid ? (typeof key === "string" && key.startsWith(scopedPrefix) ? key.slice(scopedPrefix.length) : null) : key,
      changedGeneration: key => uid && key === pointerKey(uid) && raw.getItem(key) !== generation };
  }
  return { create, collect, validate, measure, canonical, memory, allowed, prefix, activeKey };
});
