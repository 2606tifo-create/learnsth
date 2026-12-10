    // Additive adapter: old raw records stay intact, account records also live
    // in the existing durable workspace. No authentication or network here.
    function createGrammarCloudBridge(options) {
      const { raw, storage, rules, uid, guard, backup } = options;
      const seenPreferences = new Map(), savedConflicts = new Set();
      let scan = null, damaged = false, pending = false;
      const same = (a, b) => JSON.stringify(Object.keys(a).sort().map(key => [key, a[key]])) === JSON.stringify(Object.keys(b).sort().map(key => [key, b[key]]));
      function context() {
        guard(); const account = uid();
        if (account !== null && (typeof account !== "string" || !/^[A-Za-z0-9_-]{1,128}$/.test(account))) throw Error("Ungültiges Grammatikkonto.");
        return { account, prefix: "learnsth-grammar-v1:" + (account ? "account-" + account : "guest") + ":",
          marker: account ? "learnsth-grammar-cloud-v1:selection-pending:" + account : null };
      }
      function conflict(key, original, incoming) {
        damaged = true; pending = true;
        const identity = key + "\n" + incoming;
        if (backup && !savedConflicts.has(identity)) {
          backup("Grammatik-Original vor Konflikt", { [key]: original });
          backup("Grammatik-Ergänzung vor Konflikt", { [key]: incoming });
          savedConflicts.add(identity);
        }
        throw Object.assign(Error("Widersprüchliche Grammatikdaten. Die Originale bleiben erhalten."), { code: "cloud/manual-conflict" });
      }
      function preference(value) {
        if (typeof value !== "string" || value.length > 2000) throw Error("Ungültige alte Grammatikauswahl.");
        const data = JSON.parse(value);
        if (!data || data.version !== 1 || !Number.isSafeInteger(data.time) || data.time < 0
          || Object.keys(data).some(key => !["version", "time", "selected"].includes(key))) throw Error("Ungültige alte Grammatikauswahl.");
        rules.read(rules.selectionKey, JSON.stringify({ version: 1, selected: data.selected })); return data;
      }
      function marker(ctx) {
        const token = raw.getItem(ctx.marker);
        if (token === null) return null;
        if (typeof token !== "string" || token.length > 5000) throw Error("Ungültige lokale Grammatikauswahl-Übertragung.");
        const value = JSON.parse(token);
        if (!value || value.version !== 1 || Object.keys(value).length !== 3 || typeof value.key !== "string"
          || !value.key.startsWith(ctx.prefix + "prefs:")) throw Error("Ungültige lokale Grammatikauswahl-Übertragung.");
        const data = preference(value.raw);
        return { token, selection: JSON.stringify({ version: 1, selected: data.selected }) };
      }
      function commitSelection(ctx) {
        const item = marker(ctx); if (!item) return;
        const previous = storage.getItem(rules.selectionKey);
        if (previous !== null) rules.read(rules.selectionKey, previous);
        guard(); storage.setItem(rules.selectionKey, item.selection);
        if (storage.getItem(rules.selectionKey) !== item.selection) throw Error("Grammatikauswahl konnte nicht lokal bestätigt werden.");
        if (raw.getItem(ctx.marker) === item.token) raw.removeItem(ctx.marker);
      }
      function keys() {
        const ctx = context(); if (scan) return scan;
        const found = new Set();
        for (let i = 0; i < raw.length; i++) { const key = raw.key(i); if (key?.startsWith(ctx.prefix)) found.add(key); }
        if (ctx.account) for (const key of typeof storage.keys === "function" ? storage.keys() : Array.from({ length: storage.length }, (_, i) => storage.key(i))) {
          if (key?.startsWith(rules.attemptPrefix)) found.add(ctx.prefix + "attempt:" + key.slice(rules.attemptPrefix.length));
        }
        scan = [...found]; return scan;
      }
      function snapshotKeys() {
        const before = context();
        scan = null;
        try {
          const result = keys().slice();
          if (context().account !== before.account) throw Error("Das Grammatikkonto wurde während des Lesens gewechselt.");
          return result;
        } catch (error) { scan = null; throw error; }
      }
      function read(key) {
        const ctx = context(); if (typeof key !== "string" || !key.startsWith(ctx.prefix)) return null;
        const original = raw.getItem(key), cloudKey = ctx.account && rules.fromLegacyKey(key, ctx.account);
        const remote = cloudKey ? storage.getItem(cloudKey) : null;
        if (original !== null && remote !== null) {
          try { if (!same(rules.read(cloudKey, original), rules.read(cloudKey, remote))) { damaged = true; pending = true; } }
          catch (_) { damaged = true; }
        }
        return original ?? remote;
      }
      function write(key, value) {
        const ctx = context(); scan = null;
        if (typeof key !== "string" || !key.startsWith(ctx.prefix)) throw Error("Fremdes Grammatikkonto.");
        try {
          if (key.startsWith(ctx.prefix + "attempt:")) {
            const cloudKey = rules.attemptPrefix + key.slice((ctx.prefix + "attempt:").length), record = rules.read(cloudKey, value);
            const original = raw.getItem(key), remote = ctx.account ? storage.getItem(cloudKey) : null;
            for (const prior of [original, remote]) if (prior !== null && !same(rules.read(cloudKey, prior), record)) conflict(cloudKey, prior, value);
            raw.setItem(key, value);
            if (raw.getItem(key) !== value) throw Error("Grammatikversuch konnte nicht lokal gesichert werden.");
            if (ctx.account && remote === null) { guard(); storage.setItem(cloudKey, value); if (storage.getItem(cloudKey) !== value) throw Error("Grammatikübertragung bleibt lokal ausstehend."); }
          } else if (key.startsWith(ctx.prefix + "prefs:")) {
            preference(value);
            if (!ctx.account) { raw.setItem(key, value); return; }
            const token = JSON.stringify({ version: 1, key, raw: value }), prior = seenPreferences.get(key), active = raw.getItem(ctx.marker);
            const previousSelection = storage.getItem(rules.selectionKey);
            const retry = prior && prior.value === value;
            // A later explicit choice in another tab supersedes an old retry.
            if (retry && (prior.staged ? active !== token : active !== null && active !== token || previousSelection !== prior.selection)) {
              raw.setItem(key, value); return;
            }
            if (!retry) seenPreferences.set(key, { value, selection: previousSelection, staged: false });
            if (active !== null && active !== token && backup) backup("Grammatikauswahl vor neuer lokaler Auswahl", { [rules.selectionKey]: marker(ctx).selection });
            raw.setItem(ctx.marker, token);
            if (raw.getItem(ctx.marker) !== token) throw Error("Grammatikauswahl konnte nicht vorgemerkt werden.");
            seenPreferences.get(key).staged = true;
            raw.setItem(key, value); commitSelection(ctx);
          } else throw Error("Unbekannter Grammatik-Speichereintrag.");
        } catch (error) { pending = true; throw error; }
      }
      function legacy(ctx) {
        const data = {}, copies = []; let latest = null;
        for (let i = 0; i < raw.length; i++) {
          const key = raw.key(i); if (!key?.startsWith(ctx.prefix)) continue;
          const value = raw.getItem(key);
          try {
            if (key.startsWith(ctx.prefix + "attempt:")) {
              const target = rules.attemptPrefix + key.slice((ctx.prefix + "attempt:").length); rules.read(target, value);
              data[target] = value; copies.push([target, value]);
            } else if (key.startsWith(ctx.prefix + "prefs:")) {
              const choice = preference(value);
              if (!latest || choice.time > latest.time || choice.time === latest.time && key > latest.key) latest = { ...choice, key };
            }
          } catch (_) { damaged = true; }
        }
        if (latest) data[rules.selectionKey] = JSON.stringify({ version: 1, selected: latest.selected });
        return { data, copies };
      }
      function flush() {
        const ctx = context(); scan = null; damaged = false; pending = false;
        if (!ctx.account) return;
        try {
          const previous = legacy(ctx);
          for (const [key, value] of previous.copies) {
            const current = storage.getItem(key);
            if (current !== null && !same(rules.read(key, current), rules.read(key, value))) conflict(key, current, value);
          }
          for (const [key, value] of previous.copies) if (storage.getItem(key) === null) {
            guard(); storage.setItem(key, value); if (storage.getItem(key) !== value) throw Error("Grammatikübertragung bleibt lokal ausstehend.");
          }
          if (raw.getItem(ctx.marker) !== null) commitSelection(ctx);
          else if (storage.getItem(rules.selectionKey) === null && previous.data[rules.selectionKey]) {
            guard(); storage.setItem(rules.selectionKey, previous.data[rules.selectionKey]);
            if (storage.getItem(rules.selectionKey) !== previous.data[rules.selectionKey]) throw Error("Grammatikauswahl bleibt lokal ausstehend.");
          }
          const choice = storage.getItem(rules.selectionKey); if (choice !== null) rules.read(rules.selectionKey, choice);
        } catch (error) { pending = true; throw error; }
      }
      function selection() {
        const ctx = context(); if (!ctx.account) return null;
        const item = marker(ctx), value = item ? item.selection : storage.getItem(rules.selectionKey);
        return value === null ? null : rules.read(rules.selectionKey, value).selected.slice();
      }
      return Object.freeze({ storage: { keys: snapshotKeys, get length() { return keys().length; }, key: i => keys()[i] ?? null, getItem: read, setItem: write },
        flush, selection, status: () => ({ damaged, pending }),
        guestData: () => { const ctx = context(); return ctx.account ? {} : legacy(ctx).data; } });
    }
