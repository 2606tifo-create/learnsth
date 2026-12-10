    function cloudLockAccount(mode) {
      cloudAccountLock = mode;
      document.body.classList.add("cloud-account-locked");
      document.getElementById("appContent").setAttribute("inert", "");
      cloudMarkAccountHistory(mode);
      cloudWaiting("Bitte warten. Der bisherige Lernstand bleibt gesperrt.");
      document.getElementById("cloudDecisionTitle").textContent = mode === "logout" ? "Abmelden" : "Konto wechseln";
    }
    function cloudRequireAccount(text) {
      cloudAccountUnconfirmed = true; cloudCachedReady = false;
      document.body.classList.add("cloud-account-unconfirmed");
      document.getElementById("appContent").setAttribute("inert", "");
      cloudWaiting(text);
    }
    function cloudMarkAccountHistory(mode) {
      // Independent of session-storage writes; never record an account ID or draft.
      try {
        const history = window.history;
        if (!history || typeof history.replaceState !== "function") return;
        const state = { ...history.state };
        if (mode) state[cloudAccountHistoryKey] = mode;
        else delete state[cloudAccountHistoryKey];
        history.replaceState(state, "");
      } catch (_) { /* The current document remains locked. */ }
    }
    function cloudAccountFailure(step) {
      document.getElementById("cloudDecisionInfo").textContent =
        step + " Lass diese Seite geöffnet und versuche es erneut. Dein bisheriger Lernstand bleibt gesperrt; gespeicherte Daten werden nicht gelöscht.";
    }
    function cloudLeaveAccount() {
      cloudWorkspace.leave();
      const active = cloudSessionStorage.storage.getItem(LearnnovasCloudWorkspace.activeKey);
      if (cloudSessionStorage.isTemporary() || active !== null) throw Error("Der Kontowechsel konnte nicht gespeichert werden.");
    }
    function cloudLeaveLockedAccount() {
      let step = "Der bisherige Lernstand konnte nicht gespeichert werden.";
      try {
        cloudFlush();
        step = "Das bisherige Konto konnte nicht sicher verlassen werden.";
        cloudLeaveAccount();
        step = "Die Seite konnte nicht neu geladen werden.";
        cloudMarkAccountHistory(null);
        cloudReload();
      } catch (_) { cloudAccountFailure(step); }
    }
    async function cloudAuthChanged(user) {
      if (cloudAccountLock) return;
      const switching = cloudWorkspace.uid && user && user.uid !== cloudWorkspace.uid;
      if (switching) cloudLockAccount("switch");
      cloudEpoch++; cloudScheduler.reset();
      if (cloudUnwatch) { cloudUnwatch(); cloudUnwatch = null; }
      cloudUser = user; cloudEngine = null; cloudChoice = null; cloudMeta = null;
      if (switching) {
        cloudNeedsPull = false; cloudCachedReady = false;
        cloudLeaveLockedAccount(); return;
      }
      guardLocalTopicOwner();
      cloudNeedsPull = Boolean(user);
      if (user) cloudWelcomeClose(false);
      document.getElementById("cloudSignIn").hidden = Boolean(user);
      document.getElementById("cloudSignOut").hidden = !user && !cloudWorkspace.uid;
      document.getElementById("cloudSyncNow").hidden = !user;
      if (!user) {
        if (cloudWorkspace.uid) {
          cloudRequireAccount("Melde dich mit dem bisherigen Google-Konto an, um deinen Lernstand wieder zu öffnen. Deine gespeicherten Daten bleiben erhalten.");
          return;
        }
        cloudCachedReady = false; cloudFinishWaiting(); cloudMessage(""); return;
      }
      const epoch = cloudEpoch, uid = user.uid;
      document.getElementById("cloudRetry").textContent = "Erneut versuchen";
      cloudEngine = LearnnovasCloudSync.create({ transport: cloudSDK, uid: uid, validate: cloudValidate,
        canonical: LearnnovasCloudWorkspace.canonical, assertActive: function () { cloudAssert(epoch, uid); } });
      try {
        cloudFlush();
        const cached = cloudReadCached(uid);
        if (cloudOpenCached(uid, cached) === "reload") return;
        if (!cached) cloudWaiting("Cloud-Stand wird geladen …");
        cloudMessage("Angemeldet als " + user.name + ". Cloud-Stand wird geladen …"); cloudDirty = true;
        cloudUnwatch = cloudSDK.watch(uid, function (reference) {
          if (cloudEpoch !== epoch) return;
          try {
            LearnnovasCloudSync.head(reference);
            if (!cloudMeta || !LearnnovasCloudSync.sameHead(reference, cloudMeta.head)) { cloudDirty = true; cloudScheduler.wake(); }
          } catch (error) { cloudError(error); }
        }, function (error) { if (cloudEpoch === epoch) cloudError(error); });
        await cloudSynchronize(true);
      } catch (error) {
        // Setup/confirmation failure has no verified ancestor. Ordinary retry
        // must not treat this as a new account and replace its pending edits.
        if (cloudEpoch === epoch) { cloudEngine = null; cloudError(error); }
      }
    }
    function cloudInitialize() {
      if (cloudSDK) return cloudSDK;
      if (location.protocol !== "https:" && location.hostname !== "localhost") throw Error("Google-Anmeldung funktioniert über die veröffentlichte HTTPS-Website. Diese HTML-Datei kannst du weiterhin lokal nutzen.");
      if (!window.LearnFirebaseSdk) {
        const source = document.getElementById("firebaseSdkSource");
        if (!source || !source.textContent.trim()) throw Error("Firebase-Bibliothek fehlt.");
        const script = document.createElement("script"); script.textContent = source.textContent; document.head.appendChild(script);
      }
      const config = JSON.parse(document.getElementById("firebasePublicConfig").textContent);
      if (!config || typeof config.projectId !== "string" || config.authDomain !== config.projectId + ".firebaseapp.com") throw Error("Firebase-Konfiguration passt nicht zum Projekt.");
      cloudSDK = window.LearnFirebaseSdk.create(config);
      cloudSDK.observe(function (user) { cloudAuthChanged(user).catch(cloudError); });
      return cloudSDK;
    }
    async function cloudLogin() {
      try {
        if (browserStorage.isTemporary() || cloudSessionStorage.isTemporary()) throw Object.assign(Error("Die Anmeldung benötigt zugänglichen lokalen Browserspeicher für die Kontosicherung."),{code:"storage/unavailable"});
        cloudFlush(); cloudMessage("Google-Anmeldung wird geöffnet …");
        const sdk = cloudInitialize(); await sdk.login();
        if (cloudUser && !cloudEngine) await cloudAuthChanged(cloudUser);
        rawAppStorage.setItem(LearnnovasCloudWorkspace.prefix + "enabled", "1");
      } catch (error) { cloudError(error); }
    }
    async function cloudLogout() {
      if (cloudAccountTransition) return;
      cloudAccountTransition = true;
      let step = "Der bisherige Lernstand konnte nicht gespeichert werden.";
      try {
        cloudFlush();
        if (cloudWorkspace.uid || cloudAccountLock) cloudLockAccount("logout");
        cloudEpoch++; cloudScheduler.cancel();
        if (cloudUnwatch) { cloudUnwatch(); cloudUnwatch = null; }
        cloudUser = null; cloudEngine = null; cloudChoice = null; cloudNeedsPull = false; cloudCachedReady = false;
        step = "Die Google-Abmeldung konnte nicht bestätigt werden.";
        await cloudSDK.logout();
        step = "Das bisherige Konto konnte nicht sicher verlassen werden.";
        cloudLeaveAccount();
        rawAppStorage.removeItem(LearnnovasCloudWorkspace.prefix + "enabled");
        cloudMarkAccountHistory(null); cloudFinishWaiting(); cloudReload();
      } catch (error) {
        if (cloudAccountLock) cloudAccountFailure(step);
        else cloudError(error);
      } finally { cloudAccountTransition = false; }
    }
    function cloudRetrySync() {
      if (cloudAccountTransition) return;
      if (cloudAccountLock === "switch") return cloudLeaveLockedAccount();
      if (cloudAccountLock === "logout") return cloudLogout();
      if (cloudAccountUnconfirmed && !cloudUser) return cloudLogin();
      cloudRetryAt = 0;
      return cloudUser && !cloudEngine ? cloudAuthChanged(cloudUser) : cloudSynchronize(true);
    }
    function cloudStart() {
      document.getElementById("cloudSignIn").addEventListener("click", cloudLogin);
      document.getElementById("cloudSignOut").addEventListener("click", cloudLogout);
      document.getElementById("cloudSyncNow").addEventListener("click", cloudRetrySync);
      document.getElementById("cloudUseLocal").addEventListener("click", function () { return cloudChoose("local"); });
      document.getElementById("cloudRetry").addEventListener("click", cloudRetrySync);
      document.getElementById("cloudCancel").addEventListener("click", cloudCloseChoice); cloudDialog.addEventListener("cancel", cloudCloseChoice);
      window.addEventListener("online", function () { return cloudScheduler.online(); });
      window.addEventListener("focus", function () { cloudScheduler.wake(); });
      window.addEventListener("pageshow", function () { cloudScheduler.wake(); });
      document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible") cloudScheduler.wake(); });
      window.addEventListener("offline", function () { if (cloudUser) cloudMessage("Offline: Dein Lernstand wird lokal gespeichert und später synchronisiert."); });
      window.addEventListener("storage", function (event) {
        if (cloudWorkspace.changedGeneration(event.key)) { cloudMessage("Der Kontostand wurde in einem anderen Tab gewechselt. Lade diese Seite neu; ungespeicherte Eingaben bleiben in diesem Tab erhalten."); return; }
        const translated = cloudWorkspace.translate(event.key);
        if (translated && LearnnovasCloudWorkspace.allowed(translated)) { cloudDirty = true; cloudScheduler.changed(); }
        if (cloudWorkspace.uid && translated && typeof StorageEvent === "function")
          window.dispatchEvent(new StorageEvent("storage", { key: translated, newValue: event.newValue, oldValue: event.oldValue, url: event.url }));
      });
      setInterval(function () { return cloudScheduler.poll(); }, 60000);
      const interrupted = window.history?.state?.[cloudAccountHistoryKey];
      if (cloudWorkspace.uid && (interrupted === "switch" || interrupted === "logout")) {
        cloudLockAccount(interrupted);
        cloudAccountFailure("Der vorherige Kontowechsel wurde nicht abgeschlossen.");
        try { cloudInitialize(); } catch (_) { /* The account view stays locked. */ }
        return;
      }
      const enabled = cloudWorkspace.uid || rawAppStorage.getItem(LearnnovasCloudWorkspace.prefix + "enabled") === "1";
      if (enabled) {
        if (cloudWorkspace.uid) cloudRequireAccount("Die Anmeldung für diesen Lernstand wird geprüft. Deine gespeicherten Daten bleiben erhalten.");
        else cloudWaiting("Cloud-Stand wird geladen …");
        // A damaged confirmation must not prevent SDK sign-out/re-authentication.
        try { cloudInitialize(); } catch (error) { cloudError(error); }
      }
      cloudWelcomeStart();
      if (!enabled) finishLaunch();
    }
