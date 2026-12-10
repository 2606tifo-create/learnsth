(() => {
  'use strict';
  const BUILD = '{{build:version}}';
  const status = document.getElementById('offlineStatus');
  const saveButton = document.getElementById('saveOfflineButton');
  const installButton = document.getElementById('installAppButton');
  const help = document.getElementById('installAppHelp');
  const installStatus = document.getElementById('installStatus');
  let installPrompt = null;
  let registrationTask = null;
  let operation = null;

  function showStatus(text, state) {
    status.textContent = text;
    status.classList.toggle('is-ready', state === 'ready');
    status.classList.toggle('is-error', state === 'error');
  }
  function showInstallStatus(text) { if (installStatus) installStatus.textContent = text; }
  // Browser fullscreen is not proof of an installation. Latch a real app context
  // for this page only, so entering fullscreen from an app keeps offline support.
  let standalone = ['standalone', 'minimal-ui', 'window-controls-overlay'].some(mode => window.matchMedia('(display-mode: ' + mode + ')').matches) || navigator.standalone === true;
  function appRequired() {
    const error = new Error('Offline-Dateien werden nur in der installierten App gespeichert.');
    error.code = 'APP_REQUIRED';
    return error;
  }
  function syncControls() {
    installButton.hidden = standalone;
    saveButton.hidden = !standalone;
    const ocrButton = document.getElementById('prepareOCROfflineButton');
    if (ocrButton) ocrButton.hidden = !standalone || window.VOKABELN_OFFLINE_DATEI === true;
  }
  syncControls();
  installButton.textContent = 'Installationshilfe';
  if (standalone) {
    showInstallStatus('Du verwendest learnsth bereits als App.');
    help.textContent = 'Speichere die Offline-Version. Sobald „Bereit“ erscheint, kannst du die App auch ohne Internet öffnen.';
  } else {
    showStatus('Offline-Dateien nur in der installierten App.');
    showInstallStatus('Du kannst die Website über Chrome als App installieren.');
    help.textContent = 'Öffne das Chrome-Menü ⋮ → „Zum Startbildschirm hinzufügen“ → „Installieren“ oder „App installieren“. Eine alte graue Verknüpfung kannst du danach vom Startbildschirm entfernen.';
  }

  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    installPrompt = event;
    installButton.textContent = 'App installieren';
    installButton.hidden = false;
    showInstallStatus('Chrome bietet die App-Installation jetzt an.');
  });
  installButton.addEventListener('click', async () => {
    if (!installPrompt) {
      showInstallStatus('Öffne das Chrome-Menü ⋮ → „Zum Startbildschirm hinzufügen“ → „Installieren“.');
      help.textContent = 'Wenn Chrome die App nicht installieren kann, lade die Website mit Internet erneut und prüfe, ob das Website-Paket vollständig hochgeladen ist.';
      return;
    }
    const prompt = installPrompt;
    installPrompt = null;
    installButton.disabled = true;
    try {
      await prompt.prompt();
      const choice = await prompt.userChoice;
      showInstallStatus(choice.outcome === 'accepted' ? 'Chrome führt die Installation durch …' : 'Du kannst die App später über das Chrome-Menü installieren.');
    } catch (_) { showInstallStatus('Öffne das Chrome-Menü ⋮ und wähle „App installieren“.'); }
    finally { installButton.disabled = false; installButton.textContent = 'Installationshilfe'; }
  });
  window.addEventListener('appinstalled', () => {
    installPrompt = null;
    standalone = true;
    syncControls();
    showInstallStatus('learnsth ist installiert. Öffne die App über das L-Symbol.');
    if (window.VOKABELN_OFFLINE_DATEI !== true && 'serviceWorker' in navigator && window.isSecureContext) saveOffline(true);
  });

  // A browser tab never initiates an offline download through this bridge.
  window.LearnnovasOffline = Object.freeze({
    isApp: () => standalone,
    prepareOCR: async onProgress => askWorker(await getWorker(), 'PREPARE_OCR_OFFLINE', onProgress),
    verifyOCR: async () => askWorker(await getWorker(), 'VERIFY_OCR_OFFLINE')
  });

  if (window.VOKABELN_OFFLINE_DATEI === true) {
    showStatus('Bereit: Diese Datei enthält alle Vokabeln und funktioniert ohne Internet.', 'ready');
    saveButton.hidden = true;
    installButton.hidden = true;
    showInstallStatus('Du verwendest die heruntergeladene HTML-Datei.');
    help.textContent = 'Bewahre diese Datei auf deinem Gerät auf und öffne sie zum Lernen erneut im Browser. Eine App-Installation ist dafür nicht nötig.';
    return;
  }
  if (!('serviceWorker' in navigator) || !window.isSecureContext || location.protocol === 'file:') {
    showStatus('Zum Offline-Speichern öffne die Website über ihre HTTPS-Adresse.', 'error');
    saveButton.disabled = true;
    installButton.disabled = true;
    return;
  }

  function activatedWorker(registration) {
    const worker = registration.installing || registration.waiting || registration.active;
    if (!worker) return Promise.reject(new Error('NO_WORKER'));
    if (worker.state === 'activated') return Promise.resolve(worker);
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => { cleanup(); reject(new Error('TIMEOUT')); }, 45000);
      function cleanup() { clearTimeout(timer); worker.removeEventListener('statechange', changed); }
      function changed() {
        if (worker.state === 'activated') { cleanup(); resolve(worker); }
        else if (worker.state === 'redundant') { cleanup(); reject(new Error('INSTALL_FAILED')); }
      }
      worker.addEventListener('statechange', changed);
      changed();
    });
  }

  function getWorker() {
    if (!standalone) return Promise.reject(appRequired());
    if (!registrationTask) {
      registrationTask = (async () => {
        let registration = await navigator.serviceWorker.getRegistration('./');
        if (navigator.onLine || !registration) registration = await navigator.serviceWorker.register('./sw.js?build=' + BUILD, { scope: './', updateViaCache: 'none' });
        const worker = await activatedWorker(registration);
        if (new URL(worker.scriptURL).pathname !== new URL('./sw.js', location.href).pathname) throw new Error('OLD_WORKER');
        return worker;
      })().catch(error => { registrationTask = null; throw error; });
    }
    return registrationTask;
  }

  function askWorker(worker, type, onProgress) {
    return new Promise((resolve, reject) => {
      const channel = new MessageChannel();
      const timer = setTimeout(() => { close(); reject(new Error('TIMEOUT')); }, type.includes('OCR') ? 960000 : 45000);
      function close() { clearTimeout(timer); channel.port1.close(); }
      channel.port1.onmessage = event => {
        const data = event.data || {};
        if (data.type === 'PROGRESS') {
          if (onProgress) onProgress(data);
          else showStatus('Offline speichern: ' + data.done + ' von ' + data.total + ' Dateien geladen …');
        }
        if (data.type === 'RESULT') {
          close();
          if (data.version !== BUILD) reject(new Error('OLD_WORKER'));
          else resolve(data);
        }
      };
      try { worker.postMessage({ type, appInstalled: standalone }, [channel.port2]); }
      catch (error) { close(); reject(error); }
    });
  }

  function explainFailure(code) {
    if (code === 'APP_REQUIRED') return appRequired().message;
    if (code === 'MISSING_FILE' || code === 'INSTALL_FAILED') return 'Die Website-Dateien sind noch nicht vollständig verfügbar. Lade das gesamte neue Website-Paket hoch und versuche es erneut.';
    if (code === 'STORAGE') return 'Auf diesem Gerät konnten nicht alle Dateien gespeichert werden. Prüfe den freien Speicher und versuche es erneut.';
    if (code === 'OLD_WORKER' || code === 'TIMEOUT') return 'Die Offline-Version konnte noch nicht bestätigt werden. Lade die Seite mit Internet erneut und drücke „Offline speichern“.';
    return 'Die Offline-Version ist noch nicht bereit. Stelle eine Internetverbindung her und drücke „Offline speichern“.';
  }

  async function runOffline(refresh) {
    if (!standalone) { showStatus(appRequired().message); return; }
    saveButton.disabled = true;
    showStatus(refresh ? 'Die Offline-Version wird gespeichert …' : 'Die gespeicherte Offline-Version wird geprüft …');
    try {
      const worker = await getWorker();
      let result = await askWorker(worker, refresh ? 'PREPARE_OFFLINE' : 'VERIFY_OFFLINE');
      if (!refresh && result.ok && !result.ready && navigator.onLine) result = await askWorker(worker, 'PREPARE_OFFLINE');
      if (result.ready) {
        showStatus(result.ok ? 'Bereit: Alle Vokabeln und das App-Symbol sind offline gespeichert.' : 'Bereit: Die zuletzt gespeicherte Version funktioniert offline. Die Aktualisierung hat noch nicht geklappt.', 'ready');
        saveButton.textContent = 'Offline-Version aktualisieren';
        if (refresh && navigator.storage && navigator.storage.persist) {
          try { await navigator.storage.persist(); } catch (_) { /* Offline saving remains usable. */ }
        }
      } else {
        saveButton.textContent = 'Offline speichern';
        showStatus(explainFailure(result.code), 'error');
      }
    } catch (error) {
      registrationTask = null;
      showStatus(explainFailure(error.code || error.message), 'error');
    }
    finally { saveButton.disabled = false; }
  }
  function saveOffline(refresh = false) {
    if (!operation) operation = runOffline(refresh).finally(() => { operation = null; });
    return operation;
  }
  saveButton.addEventListener('click', () => saveOffline(true));
  async function updateExistingWorker() {
    if (!navigator.onLine) return;
    // Replace an older auto-caching worker without creating a registration for
    // a fresh visitor, unregistering an installed app, or deleting its caches.
    const registration = await navigator.serviceWorker.getRegistration('./');
    if (!registration) return;
    const worker = registration.installing || registration.waiting || registration.active;
    const expected = new URL('./sw.js', location.href);
    if (!worker || new URL(worker.scriptURL).origin !== expected.origin || new URL(worker.scriptURL).pathname !== expected.pathname) return;
    if (registration.scope && registration.scope !== new URL('./', location.href).href) return;
    await navigator.serviceWorker.register('./sw.js?build=' + BUILD, { scope: './', updateViaCache: 'none' });
  }
  window.addEventListener('online', () => {
    if (standalone) saveOffline(false);
    else updateExistingWorker().catch(() => {});
  });
  if (standalone) saveOffline(false);
  else updateExistingWorker().catch(() => {});
})();
