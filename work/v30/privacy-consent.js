(function (root, factory) {
  "use strict";
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.LearnsthPrivacy = api;
})(globalThis, function () {
  "use strict";
  const key = "learnsth-privacy-choices-v1";
  const recoveryKey = key + "-blocked";

  function createPrivacyConsent(entries, integrations, getStorage, getSession = () => null) {
    const bindings = new Map(Object.entries(integrations).filter(([, binding]) =>
      typeof binding?.start === "function" && typeof binding.clear === "function"));
    const offered = Object.freeze(entries.filter(entry => entry.mode === "optional" && Boolean(entry.scope) && bindings.has(entry.id)));
    const offers = new Map(offered.map(entry => [entry.id, entry]));
    let choices = Object.create(null), queue = Promise.resolve(), storageFailed = false;
    const running = new Map(), pendingCleanup = new Set(), failedStarts = new Set();

    const allows = id => offers.has(id) && choices[id]?.scope === offers.get(id).scope && choices[id].allowed === true;
    const needsChoice = () => offered.some(entry => choices[entry.id]?.scope !== entry.scope);
    function reconcile() {
      for (const [id, controller] of running) {
        if (allows(id)) continue;
        controller.abort();
        running.delete(id);
        pendingCleanup.add(id);
      }
      queue = queue.then(async () => {
        for (const id of pendingCleanup) {
          try { await bindings.get(id).clear(); pendingCleanup.delete(id); } catch (_) { /* Retry cleanup before another start. */ }
        }
        for (const { id } of offered) {
          if (!allows(id) || running.has(id) || pendingCleanup.has(id) || failedStarts.has(id)) continue;
          const controller = new AbortController();
          running.set(id, controller);
          try { await bindings.get(id).start(controller.signal); }
          catch (_) {
            if (controller.signal.aborted) continue;
            controller.abort();
            running.delete(id);
            failedStarts.add(id);
            try { await bindings.get(id).clear(); } catch (_) { pendingCleanup.add(id); }
          }
        }
      });
      return queue;
    }
    function reload() {
      if (!bindings.size) return Promise.resolve();
      const next = Object.create(null);
      storageFailed = false;
      try {
        const raw = getStorage().getItem(key);
        const record = raw === null ? null : JSON.parse(raw);
        if (record?.version === 1 && record.choices && typeof record.choices === "object") {
          for (const [id, decision] of Object.entries(record.choices)) {
            if (!bindings.has(id) || typeof decision?.allowed !== "boolean") continue;
            if (offers.has(id) && offers.get(id).scope === decision.scope) next[id] = decision;
            else if (decision.allowed) pendingCleanup.add(id);
          }
        }
      } catch (_) { storageFailed = true; }
      try {
        if (getSession()?.getItem(recoveryKey) === "1") {
          storageFailed = true;
          for (const id of Object.keys(next)) {
            if (next[id].allowed) pendingCleanup.add(id);
            delete next[id];
          }
        }
      } catch (_) { /* Session Storage is a secondary recovery channel. */ }
      choices = next;
      return reconcile();
    }
    async function choose(ids) {
      if (!offered.length || !Array.isArray(ids) || ids.some(id => !offers.has(id))) return false;
      const selected = new Set(ids);
      const next = Object.fromEntries(offered.map(entry => [entry.id, {
        scope: entry.scope, allowed: selected.has(entry.id)
      }]));
      // Stop an existing lease before any new authorization or durable write.
      for (const id of running.keys()) if (!selected.has(id)) {
        running.get(id).abort();
        running.delete(id);
        pendingCleanup.add(id);
      }
      const raw = JSON.stringify({ version: 1, choices: next });
      try {
        const storage = getStorage();
        storage.setItem(key, raw);
        if (storage.getItem(key) !== raw) throw Error("Consent was not stored");
        choices = next;
        storageFailed = false;
        try { getSession()?.removeItem(recoveryKey); } catch (_) { /* Existing recovery markers stay conservative. */ }
      } catch (_) {
        storageFailed = true;
        choices = Object.create(null);
        try { getSession()?.setItem(recoveryKey, "1"); } catch (_) { /* Browser denied the secondary recovery marker. */ }
        // Remove a previous grant if durable overwrite is blocked.
        try { getStorage().removeItem(key); } catch (_) { /* Browser denied durable revocation too. */ }
      }
      failedStarts.clear();
      await reconcile();
      return !storageFailed;
    }
    return Object.freeze({ offered, allows, needsChoice, reload, choose,
      status: () => ({ storageFailed, cleanupPending: pendingCleanup.size > 0, serviceFailed: failedStarts.size > 0 }) });
  }
  return Object.freeze({ key, createPrivacyConsent });
});
