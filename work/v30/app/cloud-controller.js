    let cloudSDK = null, cloudUser = null, cloudEngine = null, cloudUnwatch = null;
    let cloudEpoch = 0, cloudDirty = false, cloudBusy = false, cloudRetryAt = 0, cloudMeta = null, cloudChoice = null;
    let cloudNeedsPull = false, cloudAwaiting = false, cloudCachedReady = false;
    let cloudAccountLock = null, cloudAccountTransition = false;
    let cloudAccountUnconfirmed = false;
    const cloudAccountHistoryKey = "learnsthAccountTransition";
    const validateCloudDomains = createCloudDomainValidation({
      grammar: () => createGrammarCloudRules(createGrammarCatalog()),
      spelling: () => createSpellingProgressRules(createSpellingCatalog()),
      packs: () => createLearningPackRules({ grammarIds: createGrammarCatalog().tenses.map(tense => tense.id) })
    });
    const cloudStatus = document.getElementById("cloudStatus");
    const cloudDialog = document.getElementById("cloudDecision");
    const cloudScheduler = createCloudScheduler({ now: () => Date.now(), defer: setTimeout, cancel: clearTimeout,
      ready: () => Boolean(cloudUser && cloudEngine && !cloudChoice), pending: () => cloudDirty || browserStorage.hasWriteFailures(),
      run: force => cloudSynchronize(force || navigator.onLine === false) });
    function cloudLocalChanged(key) {
      if (!LearnnovasCloudWorkspace.allowed(key)) return;
      cloudDirty = true; cloudScheduler.changed();
      if (cloudUser && !cloudBusy && !cloudAwaiting) cloudMessage("Lokal gespeichert. Cloud-Abgleich vorgemerkt.");
    }
    function cloudMessage(text) {
      if (cloudAccountLock) return;
      guardLocalTopicOwner();
      cloudStatus.textContent = text; cloudWelcomeMessage(text);
      homeSearch.refresh();
      if (cloudAwaiting) document.getElementById("cloudDecisionInfo").textContent = text;
    }
    function cloudAssert(epoch, uid) {
      if (cloudEpoch !== epoch || !cloudUser || cloudUser.uid !== uid) throw Error("Das Konto wurde inzwischen gewechselt.");
      cloudWorkspace.assertCurrent();
    }
    function cloudCanUseLocalData() {
      if (cloudAccountLock) return false;
      try {
        cloudWorkspace.assertCurrent();
        return !cloudAwaiting && (!cloudWorkspace.uid || cloudUser?.uid === cloudWorkspace.uid)
          && !(cloudUser && cloudUser.uid !== cloudWorkspace.uid);
      } catch (_) { return false; }
    }
    function cloudReadCached(uid) {
      const raw = rawAppStorage.getItem(cloudWorkspace.metaKey(uid));
      if (!raw) return null;
      const meta = JSON.parse(raw);
      if (meta.version !== 1) throw Error("Unbekannter Cloud-Zwischenstand.");
      LearnnovasCloudSync.head(meta.head); cloudValidate(meta.base);
      const data = cloudWorkspace.accountData(uid);
      if (!meta.head || !data) return null;
      cloudValidate(data);
      return { meta, data };
    }
    function cloudOpenCached(uid, cached) {
      if (!cached) return false;
      if (browserStorage.isTemporary() || browserStorage.hasWriteFailures() || cloudSessionStorage.isTemporary())
        throw Error("Der Browser kann den gespeicherten Kontostand gerade nicht zuverlässig öffnen.");
      if (cloudWorkspace.uid !== uid) {
        cloudWorkspace.enter(uid, cached.data); cloudReload(); return "reload";
      }
      cloudMeta = cached.meta; cloudCachedReady = true; cloudFinishWaiting();
      return "ready";
    }
    function cloudFlush() {
      saveProgress(); flushUsage(); flushLearningTime(); learningAreas.run("flushProgress");
      retryLocalSettings();
      if(browserStorage.isTemporary()||cloudSessionStorage.isTemporary())throw Object.assign(Error("Der Browser kann die lokale Sicherung nicht dauerhaft speichern."),{code:"storage/unavailable"});
      if (browserStorage.hasWriteFailures()) throw Object.assign(Error("Neue Änderungen konnten nicht gesichert werden. Der bisherige Stand bleibt geöffnet."),{code:"storage/write-failed"});
    }
    function cloudReload() { window.location.reload(); }
    function cloudValidate(data) {
      LearnnovasCloudWorkspace.validate(data);
      validateCloudDomains(data);
      const storage = LearnnovasCloudWorkspace.memory({ ...data });
      const ownStore = LearnnovasCustomStore.create(storage);
      const ownState = ownStore.load();
      if (ownState.warning) throw Error("Eigene Listen im Lernstand sind beschädigt. Keine Daten wurden übernommen.");
      const catalog = createVocabularyCatalog(groups);
      ownStore.registerCatalog(catalog);
      const codec = createProgressCodec({ catalog: catalog, isCustomCard: isCustomVocabularyCard,
        validCount: learningRules.validCount, correctSessionStreak: learningRules.correctSessionStreak,
        paperCodec: createPaperCodec({ catalog: catalog, rules: paperRules, selfRules: paperSelfRules }) });
      const store = LearnnovasProgressStore.create(storage);
      const progress = store.read();
      if (progress) {
        const snapshot = JSON.parse(progress);
        if (snapshot.version !== 1 || !Array.isArray(snapshot.words)) throw Error("Ungültiger Lernstand.");
        for (const [id, value] of snapshot.words) {
          const card = catalog.get(id);
          if (!card) throw Error("Im Lernstand fehlt eine historische Vokabel.");
          codec.readWordProgress(value, card);
        }
        if (snapshot.session) codec.readProgressSession(snapshot.session);
      }
      store.readErrors();
      const resume = store.readResume() || data[resumableExerciseStorageKey];
      if (resume) codec.readResumableExercise(JSON.parse(resume));
      for (const key of [usageStorageKey, learningTimeStorageKey]) if (data[key]) {
        const value = JSON.parse(data[key]);
        if (value.version !== 1 || !Array.isArray(value.days)) throw Error("Ungültige Zeitstatistik.");
        const seen = new Set();
        for (const pair of value.days) {
          if (!Array.isArray(pair) || !/^\d{4}-\d{2}-\d{2}$/.test(pair[0]) || seen.has(pair[0])
            || !Number.isFinite(pair[1]) || pair[1] < 0 || pair[1] > Number.MAX_SAFE_INTEGER) throw Error("Ungültige Zeitstatistik.");
          seen.add(pair[0]);
        }
      }
      return data;
    }
    function cloudError(error) {
      const code = String(error && error.code || (error?.message === "cloud/conflict" ? "cloud/conflict" : ""));
      cloudRetryAt = cloudScheduler.failed(code);
      const messages = {
        "storage/unavailable": "Der lokale oder Sitzungsspeicher ist gesperrt. Die Anmeldung und Cloud-Übernahme bleiben pausiert. Neue Änderungen bleiben nur in dieser geöffneten Seite; vorhandene gespeicherte Daten werden nicht gelöscht.",
        "storage/write-failed": "Lokales Speichern ist momentan nicht möglich. Neue Änderungen konnten nicht gesichert werden. Die Anmeldung oder der Cloud-Abgleich wurde zum Schutz deiner Daten angehalten. Lass diese Seite geöffnet; vorhandene Daten werden nicht gelöscht.",
        "cloud/local-changed": "Neuere Änderungen sind lokal gespeichert. Der automatische Cloud-Abgleich wird innerhalb einer Minute erneut versucht.",
        "cloud/manual-conflict": "Der Cloud-Abgleich ist wegen eines Konflikts pausiert. Beide Stände bleiben gesichert. Prüfe die betroffenen Daten und versuche es anschließend erneut.",
        "unauthenticated": "Lokal gespeichert. Bitte melde dich für die Cloud erneut an.",
        "auth/user-token-expired": "Lokal gespeichert. Bitte melde dich für die Cloud erneut an.",
        "auth/invalid-user-token": "Lokal gespeichert. Bitte melde dich für die Cloud erneut an.",
        "auth/popup-closed-by-user": "Anmeldung geschlossen. Du kannst lokal weiterlernen.",
        "auth/cancelled-popup-request": "Anmeldung abgebrochen. Deine lokalen Daten bleiben erhalten.",
        "auth/popup-blocked": "Der Browser hat das Anmeldefenster blockiert. Erlaube Pop-ups für diese Website und klicke erneut auf Anmelden.",
        "auth/unauthorized-domain": "Diese Website-Adresse ist in Firebase noch nicht für Google-Anmeldungen freigegeben.",
        "permission-denied": "Cloud-Zugriff ist gesperrt. Die passenden Firestore-Regeln müssen zuerst eingerichtet werden. Alle Änderungen bleiben lokal.",
        "resource-exhausted": "Die kostenlose Cloud-Grenze ist erreicht. Du kannst lokal weiterlernen; die Übertragung wird später erneut versucht.",
        "unavailable": "Die Cloud ist momentan nicht erreichbar. Neue Änderungen bleiben lokal gespeichert."
      };
      if (["unauthenticated", "auth/user-token-expired", "auth/invalid-user-token"].includes(code)) document.getElementById("cloudSignIn").hidden = false;
      cloudMessage(messages[code] || "Die Cloud konnte nicht sicher aktualisiert werden. Deine lokalen Daten bleiben erhalten. " + String(error && error.message || "Bitte später erneut versuchen.").slice(0, 200));
    }
    function cloudWaiting(text, importing = false) {
      cloudAwaiting = true;
      document.getElementById("cloudDecisionTitle").textContent = importing ? "Lernstand übernehmen?" : "Cloud-Stand laden";
      document.getElementById("cloudDecisionInfo").textContent = text;
      document.getElementById("cloudUseLocal").hidden = !importing;
      const retry = document.getElementById("cloudRetry");
      retry.hidden = importing;
      retry.textContent = cloudAccountUnconfirmed && !cloudUser ? "Mit Google anmelden" : "Erneut versuchen";
      usageStartedAt = null; learningStartedAt = null;
      cloudDialog.hidden = false;
      if (typeof cloudDialog.showModal === "function" && !cloudDialog.open) cloudDialog.showModal();
    }
    function cloudFinishWaiting() {
      if (cloudAccountLock) return;
      if (cloudAccountUnconfirmed) {
        if (!cloudUser || cloudUser.uid !== cloudWorkspace.uid) return;
        cloudAccountUnconfirmed = false;
        document.body.classList.remove("cloud-account-unconfirmed");
        document.getElementById("appContent").removeAttribute("inert");
      }
      cloudAwaiting = false; cloudChoice = null;
      if (typeof cloudDialog.close === "function" && cloudDialog.open) cloudDialog.close();
      cloudDialog.hidden = true; updateUsageTracking();
      finishLaunch();
    }
    async function cloudCloseChoice(event) {
      if (event && event.preventDefault) event.preventDefault();
      await cloudLogout();
    }
    function cloudLocalFor(uid) {
      if (cloudWorkspace.uid === uid) return cloudWorkspace.collect();
      const existing = cloudWorkspace.accountData(uid);
      if (existing) return existing;
      if (cloudWorkspace.uid) throw Error("Ein anderes Konto ist noch geöffnet.");
      // Read-only proposal. Guest records enter only a confirmed empty account.
      return { ...cloudWorkspace.guestData(), ...grammarController.guestCloudData() };
    }
    function cloudCheckLocal(uid, expected) {
      cloudFlush();
      if (LearnnovasCloudWorkspace.canonical(cloudLocalFor(uid)) !== LearnnovasCloudWorkspace.canonical(expected))
        throw Object.assign(Error("Der lokale Stand hat sich inzwischen geändert. Bitte erneut synchronisieren."), { code: "cloud/local-changed" });
    }
    function cloudStoreMeta(uid, reference, data) {
      const meta = { version: 1, head: reference, base: data };
      rawAppStorage.setItem(cloudWorkspace.metaKey(uid), JSON.stringify(meta));
      cloudRetryAt = 0; cloudScheduler.succeeded();
      return meta;
    }
    function cloudAdopt(uid, data, reference, expected, confirmed = data) {
      // Advance the confirmed baseline only after adopting the complete data.
      // Otherwise a failed adoption could mistake the old generation for new
      // offline edits and later upload it over the server snapshot.
      rawAppStorage.setItem(LearnnovasCloudWorkspace.prefix + "enabled", "1");
      cloudWorkspace.adopt(uid, data, expected);
      try { cloudStoreMeta(uid, reference, confirmed); cloudTransferClear(uid); }
      catch (error) { cloudReload(); throw error; }
      cloudReload();
    }
    function cloudShowChoice(local, reference, accountExpected) {
      cloudValidate(local);
      cloudChoice = { uid: cloudUser.uid, epoch: cloudEpoch, local, head: reference, accountExpected };
      cloudWaiting("Dieses Konto hat noch keinen Cloud-Stand. Lernfortschritte, Listen und Einstellungen einmalig übernehmen? Deine bisherigen Daten bleiben erhalten.", true);
    }
    async function cloudUseRemote(local, remote, reference, epoch, uid, accountExpected) {
      cloudValidate(remote); cloudCheckLocal(uid, local);
      if (cloudWorkspace.uid === uid && cloudMeta?.head && LearnnovasCloudMerge.historyConflicts(local, remote, cloudMeta.base).length) {
        cloudWorkspace.backup("Lokale Originale vor Historienkonflikt", local);
        cloudWorkspace.backup("Cloud-Originale vor Historienkonflikt", remote);
        throw Object.assign(Error("Widersprüchliche oder fehlende historische Kennungen."), { code: "cloud/manual-conflict" });
      }
      const latest = await cloudEngine.readHead(); cloudAssert(epoch, uid);
      if (!LearnnovasCloudSync.sameHead(latest, reference)) throw Error("Der Cloud-Stand wurde inzwischen geändert. Bitte erneut synchronisieren.");
      cloudCheckLocal(uid, local);
      if (cloudWorkspace.uid === uid && LearnnovasCloudWorkspace.canonical(local) === LearnnovasCloudWorkspace.canonical(remote)) {
        cloudMeta = cloudStoreMeta(uid, reference, remote); cloudDirty = false;
        cloudTransferClear(uid);
        cloudNeedsPull = false; cloudFinishWaiting(); cloudMessage("Cloud-Stand geladen."); return;
      }
      cloudWorkspace.backup("Lokaler Stand vor automatischem Cloud-Laden", local);
      cloudWorkspace.backup("Cloud-Stand vor automatischem Laden", remote);
      cloudAssert(epoch, uid); cloudNeedsPull = false;
      cloudAdopt(uid, remote, reference, accountExpected);
    }
    async function cloudChoose(which) {
      if (!cloudChoice || cloudBusy || which !== "local") return;
      cloudBusy = true; const choice = cloudChoice; let loadRemote = false;
      try {
        cloudAssert(choice.epoch, choice.uid);
        cloudCheckLocal(choice.uid, choice.local);
        const latest = await cloudEngine.readHead(); cloudAssert(choice.epoch, choice.uid);
        if (latest !== null) {
          cloudChoice = null; cloudNeedsPull = true;
          cloudMessage("Cloud-Stand inzwischen vorhanden. Bitte erneut laden.");
          document.getElementById("cloudUseLocal").hidden = true;
          document.getElementById("cloudRetry").hidden = false; loadRemote = true; return;
        }
        cloudWorkspace.backup("Lokaler Stand vor Kontoübernahme", choice.local);
        cloudValidate(choice.local);
        const published = await cloudEngine.push(choice.local, null);
        cloudAssert(choice.epoch, choice.uid);
        cloudCheckLocal(choice.uid, choice.local);
        cloudAdopt(choice.uid, choice.local, published, choice.accountExpected);
      } catch (error) { if (cloudEpoch === choice.epoch) cloudError(error); } finally {
        cloudBusy = false;
        if (cloudUser && (loadRemote || cloudEpoch !== choice.epoch)) await cloudSynchronize(true);
      }
    }
    async function cloudSynchronize(force = false) {
      if (cloudBusy || !cloudUser || !cloudEngine || cloudChoice) return;
      if (!force && (Date.now() < cloudRetryAt || (!cloudDirty && !browserStorage.hasWriteFailures() && cloudMeta))) return;
      if (navigator.onLine === false && !force) {
        try {
          if (cloudMeta && cloudMeta.head) {
            if (cloudWorkspace.uid === cloudUser.uid) cloudFinishWaiting();
            else {
              if (browserStorage.isTemporary() || browserStorage.hasWriteFailures() || cloudSessionStorage.isTemporary())
                throw Error("Der Browser kann den gespeicherten Kontostand gerade nicht zuverlässig öffnen.");
              const cached = cloudWorkspace.accountData(cloudUser.uid);
              if (cached) { cloudValidate(cached); cloudWorkspace.enter(cloudUser.uid, cached); cloudReload(); return; }
            }
          }
          cloudMessage(cloudAwaiting ? "Verbinde dich einmal mit dem Internet, um deinen Cloud-Stand zu laden." : "Offline: Letzter Cloud-Stand. Neue Fortschritte werden später übertragen.");
        } catch (error) { cloudError(error); }
        return;
      }
      if (browserStorage.isTemporary() || cloudSessionStorage.isTemporary()) {
        cloudMessage("Cloud-Übernahme pausiert: Der Browser kann die nötige lokale Sicherung nicht zuverlässig speichern."); return;
      }
      const epoch = cloudEpoch, uid = cloudUser.uid; cloudBusy = true;
      try {
        // Retry guarded local drafts before the failure check inside cloudFlush.
        // A successful retry clears only the actual persisted key's failure.
        cloudFlush();
        const local = cloudLocalFor(uid), accountExpected = cloudWorkspace.accountData(uid);
        cloudValidate(local);
        const reference = await cloudEngine.readHead(); cloudAssert(epoch, uid);
        if (cloudNeedsPull || force || cloudWorkspace.uid !== uid || !cloudMeta || !LearnnovasCloudSync.sameHead(reference, cloudMeta.head)) {
          const remote = await cloudEngine.pull(reference); cloudAssert(epoch, uid);
          if (!remote) {
            if (cloudMeta && cloudMeta.head) throw Error("Der bisherige Cloud-Stand fehlt. Deine gesicherten Daten bleiben erhalten.");
            cloudNeedsPull = false; cloudShowChoice(local, reference, accountExpected); return;
          }
          // Only replay this account's durable offline queue when the verified
          // server snapshot is still exactly its confirmed baseline.
          const pending = cloudWorkspace.uid === uid && cloudMeta && LearnnovasCloudSync.sameHead(reference, cloudMeta.head)
            && LearnnovasCloudWorkspace.canonical(remote) === LearnnovasCloudWorkspace.canonical(cloudMeta.base)
            && LearnnovasCloudWorkspace.canonical(local) !== LearnnovasCloudWorkspace.canonical(cloudMeta.base);
          if (!pending) {
            if (cloudWorkspace.uid === uid && cloudMeta && cloudMeta.head
              && (isActiveLearningScreen() || customEditorDraft || irregularController.isEditing() || customOCRBusy || paperOCRBusy)) {
              cloudDirty = true; cloudScheduler.succeeded(); cloudFinishWaiting();
              cloudMessage("Ein neuer Cloud-Stand wartet. Er wird nach deiner Übung oder Bearbeitung geladen."); return;
            }
            if (cloudWorkspace.uid === uid && cloudMeta && cloudMeta.head
              && LearnnovasCloudWorkspace.canonical(local) !== LearnnovasCloudWorkspace.canonical(cloudMeta.base)) {
              await cloudTransferReconcile(local, remote, reference, epoch, uid, accountExpected); return;
            }
            if (!cloudCachedReady) cloudWaiting("Cloud-Stand wird geladen …");
            await cloudUseRemote(local, remote, reference, epoch, uid, accountExpected); return;
          }
          cloudNeedsPull = false;
        }
        if (LearnnovasCloudWorkspace.canonical(local) === LearnnovasCloudWorkspace.canonical(cloudMeta.base)) {
          // A setting can change while readHead is pending even when the
          // captured snapshot was clean. Do not erase that newer dirty flag.
          cloudRetryAt = 0; cloudScheduler.succeeded();
          cloudDirty = LearnnovasCloudWorkspace.canonical(cloudLocalFor(uid)) !== LearnnovasCloudWorkspace.canonical(local);
          cloudFinishWaiting();
          cloudMessage(cloudDirty ? "Neuere lokale Änderungen werden beim nächsten automatischen Abgleich übertragen." : "Cloud-Stand aktuell."); return;
        }
        cloudMessage("Lernstand wird synchronisiert. Du kannst weiterlernen.");
        await cloudTransferStage(uid, local, local, reference, epoch);
        const published = await cloudEngine.push(local, reference); cloudAssert(epoch, uid);
        cloudMeta = cloudStoreMeta(uid, published, local); cloudTransferClear(uid);
        cloudDirty = LearnnovasCloudWorkspace.canonical(cloudWorkspace.collect()) !== LearnnovasCloudWorkspace.canonical(local);
        cloudFinishWaiting();
        cloudMessage(cloudDirty ? "Cloud aktualisiert. Neuere lokale Änderungen werden als Nächstes übertragen." : "Lokal und Cloud sind synchron. Angemeldet als " + cloudUser.name + ".");
      } catch (error) {
        if (cloudEpoch === epoch) {
          if (cloudWorkspace.uid === uid && cloudMeta && cloudMeta.head) cloudFinishWaiting();
          cloudError(error); cloudDirty = true;
        }
      } finally {
        cloudBusy = false;
        if (cloudUser && cloudEpoch !== epoch) await cloudSynchronize(true);
        else if (cloudDirty) cloudScheduler.changed();
      }
    }
