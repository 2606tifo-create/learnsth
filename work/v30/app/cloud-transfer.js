    function cloudTransferKey(uid) { return cloudWorkspace.metaKey(uid) + ":transfer"; }
    function cloudTransferClear(uid) { rawAppStorage.removeItem(cloudTransferKey(uid)); }
    async function cloudTransferStage(uid, local, combined, reference, epoch) {
      const hash = await LearnnovasCloudSync.hash(LearnnovasCloudWorkspace.canonical(combined));
      cloudAssert(epoch, uid);
      // Publish the captured immutable snapshot. Time tracking or newer edits
      // may already have advanced locally while hashing; they stay queued. No
      // local generation is replaced here, so equality with live data is not
      // required. Adoption below still checks its latest expected generation.
      const receipt = { version: 1, uid, head: reference, hash, localBackup: null };
      if (LearnnovasCloudWorkspace.canonical(local) !== LearnnovasCloudWorkspace.canonical(combined))
        receipt.localBackup = cloudWorkspace.backup("Offline-Stand vor sicherem Abgleich", local);
      // Small durable publication receipt: an interrupted acknowledgment must
      // never make a retry add the same time/progress for a second time.
      rawAppStorage.setItem(cloudTransferKey(uid), JSON.stringify(receipt));
    }
    function cloudTransferMerge(local, remote, ancestor) {
      const result = LearnnovasCloudMerge.reconcile(local, remote, ancestor);
      if (result.conflicts.length) throw Object.assign(Error("Nicht eindeutig zuordenbare Listen oder Daten. Beide Stände bleiben gesichert; automatische Übertragung pausiert."), {code:"cloud/manual-conflict"});
      return cloudValidate(result.data);
    }
    async function cloudTransferRecover(uid, local, remote, reference, epoch) {
      const raw = rawAppStorage.getItem(cloudTransferKey(uid));
      if (!raw) return null;
      const receipt = JSON.parse(raw);
      if (receipt.version !== 1 || receipt.uid !== uid || !/^[a-f0-9]{64}$/.test(receipt.hash)) throw Error("Unvollständige Übertragungsbestätigung. Deine Daten bleiben erhalten.");
      LearnnovasCloudSync.head(receipt.head);
      const hash = await LearnnovasCloudSync.hash(LearnnovasCloudWorkspace.canonical(remote));
      cloudAssert(epoch, uid);
      if (hash === receipt.hash) {
        if (!receipt.localBackup) return local; // Remote is exactly our former local snapshot.
        if (typeof receipt.localBackup !== "string" || !receipt.localBackup.startsWith(LearnnovasCloudWorkspace.prefix + "backup:")) throw Error("Ungültige Übertragungssicherung.");
        const backup = JSON.parse(rawAppStorage.getItem(receipt.localBackup));
        if (!backup || backup.version !== 1) throw Error("Übertragungssicherung fehlt.");
        return cloudTransferMerge(local, remote, cloudValidate(backup.data));
      }
      if (!LearnnovasCloudSync.sameHead(reference, receipt.head))
        throw Object.assign(Error("Die Cloud hat sich während einer unbestätigten Übertragung geändert. Dein Offline-Stand bleibt erhalten; der Abgleich ist vorsichtshalber pausiert."), {code:"cloud/manual-conflict"});
      return null; // Previous attempt did not advance the verified server head.
    }
    async function cloudTransferReconcile(local, remote, reference, epoch, uid, accountExpected) {
      // Keep originals even when a genuine conflict prevents an automatic join.
      cloudWorkspace.backup("Offline-Stand vor Cloud-Abgleich", local);
      cloudWorkspace.backup("Cloud-Stand vor Offline-Abgleich", remote);
      const recovered = await cloudTransferRecover(uid, local, remote, reference, epoch);
      const combined = recovered || cloudTransferMerge(local, remote, cloudMeta.base);
      cloudAssert(epoch, uid);
      if (LearnnovasCloudWorkspace.canonical(combined) === LearnnovasCloudWorkspace.canonical(remote)) {
        await cloudUseRemote(local, remote, reference, epoch, uid, accountExpected); return;
      }
      await cloudTransferStage(uid, local, combined, reference, epoch);
      const published = await cloudEngine.push(combined, reference); cloudAssert(epoch, uid);
      cloudFlush();
      const latestLocal = cloudWorkspace.collect();
      const next = LearnnovasCloudWorkspace.canonical(latestLocal) === LearnnovasCloudWorkspace.canonical(local)
        ? combined : cloudTransferMerge(latestLocal, combined, local);
      if (next !== combined) cloudWorkspace.backup("Neuere Eingaben während Cloud-Abgleich", latestLocal);
      // Confirm only what was published; any newer edits remain queued after reload.
      cloudAdopt(uid, next, published, latestLocal, combined);
    }
