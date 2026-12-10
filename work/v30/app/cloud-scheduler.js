    // Timing only. Durable data, account checks and publication stay in their
    // existing adapters; clocks/timers/transport are explicit injected ports.
    function createCloudScheduler(options) {
      const { now, defer, cancel, ready, pending, run } = options;
      let timer = null, due = Infinity, queuedAt = null, pull = false, running = false;
      let lastSuccess = -Infinity, lastAttempt = -Infinity, retryAt = 0, failures = 0, failureKind = "";
      function stopTimer() { if (timer !== null) cancel(timer); timer = null; due = Infinity; }
      function request(force, immediate) {
        pull = pull || force;
        if (queuedAt === null) queuedAt = now();
        if (running || !ready()) return;
        const target = Math.max(retryAt, lastSuccess + 60000, lastAttempt + 1000,
          immediate ? now() : Math.min(now() + 5000, queuedAt + 60000));
        if (!Number.isFinite(target)) { stopTimer(); return; }
        if (timer !== null && due <= target) return;
        stopTimer(); due = target; timer = defer(dispatch, Math.max(0, target - now()));
      }
      async function dispatch() {
        stopTimer();
        if (running || !ready()) return;
        if (now() < Math.max(retryAt, lastSuccess + 60000, lastAttempt + 1000)) { request(false, true); return; }
        const force = pull; pull = false; queuedAt = null; running = true; lastAttempt = now();
        try { await run(force); }
        catch (error) { failed(String(error?.code || "unavailable")); }
        finally { running = false; if (queuedAt !== null || pending() || pull) request(false, false); }
      }
      function failed(code) {
        failures++; failureKind = code;
        const blocked = ["permission-denied", "unauthenticated", "auth/user-token-expired", "auth/invalid-user-token", "cloud/manual-conflict"].includes(code);
        const transient = ["unavailable", "deadline-exceeded", "auth/network-request-failed", "cloud/conflict"].includes(code);
        retryAt = blocked ? Infinity : now() + (code === "resource-exhausted" ? 3600000
          : code === "cloud/local-changed" ? 1000 : transient ? Math.min(300000, 5000 * 2 ** Math.min(failures - 1, 6)) : 300000);
        request(false, false); return retryAt;
      }
      function succeeded() { failures = 0; failureKind = ""; retryAt = 0; lastSuccess = now(); }
      function reset() { stopTimer(); queuedAt = null; pull = false; failures = 0; failureKind = ""; retryAt = 0; lastSuccess = -Infinity; lastAttempt = -Infinity; }
      return Object.freeze({
        changed: () => request(false, false), wake: () => request(true, true),
        online: () => {
          if (["unavailable", "deadline-exceeded", "auth/network-request-failed", "cloud/conflict", "cloud/local-changed"].includes(failureKind)) retryAt = 0;
          if (!failureKind) lastSuccess = -Infinity;
          pull = true; if (queuedAt === null) queuedAt = now();
          return dispatch();
        },
        poll: () => { if (queuedAt !== null || pending() || pull) return dispatch(); },
        failed, succeeded, reset,
        cancel: () => { stopTimer(); queuedAt = null; pull = false; }
      });
    }
