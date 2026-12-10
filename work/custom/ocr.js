/* learnnovas — Tesseract.js runs in a local worker. Images never leave this device. */
(function (root) {
  "use strict";
  const baseUrl = new URL(root.LEARNNOVAS_OCR_BASE || "./ocr/", document.baseURI).href;
  let libraryPromise = null, busy = false;
  const abortError = () => { const error = new Error("Fotoerkennung abgebrochen."); error.name = "AbortError"; return error; };
  const checkAbort = signal => { if (signal && signal.aborted) throw abortError(); };
  function notify(options, status, progress) {
    if (typeof options.onProgress === "function") options.onProgress({ status, progress: Math.min(1, Math.max(0, Number(progress) || 0)) });
  }
  function assetMap() {
    // In the portable HTML only: inert JSON keeps the large OCR payload out of the initial JS execution.
    if (root.LEARNNOVAS_OCR_ASSETS) return root.LEARNNOVAS_OCR_ASSETS;
    const element = document.getElementById("learnnovas-ocr-assets");
    if (!element) return null;
    root.LEARNNOVAS_OCR_ASSETS = JSON.parse(element.textContent);
    return root.LEARNNOVAS_OCR_ASSETS;
  }
  function bytes(base64) {
    const binary = root.atob(base64), array = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) array[i] = binary.charCodeAt(i);
    return array;
  }
  function embeddedUrl(relative, type, urls) {
    const assets = assetMap();
    if (!assets || !assets[relative]) throw new Error("Die Offline-Datei enthält die Fotoerkennung nicht vollständig. Bitte die aktuelle Datei verwenden.");
    const url = URL.createObjectURL(new Blob([bytes(assets[relative])], { type: type || "application/octet-stream" }));
    if (urls) urls.push(url);
    return url;
  }
  async function loadLibrary() {
    if (root.Tesseract) return root.Tesseract;
    if (libraryPromise) return libraryPromise;
    libraryPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      let temporary = null;
      try {
        temporary = assetMap() ? embeddedUrl("tesseract.min.js", "text/javascript") : null;
        script.src = temporary || new URL("tesseract.min.js", baseUrl).href;
      } catch (error) { reject(error); return; }
      script.onload = () => {
        if (temporary) URL.revokeObjectURL(temporary);
        if (!root.Tesseract) reject(new Error("Die Fotoerkennung konnte nicht gestartet werden."));
        else resolve(root.Tesseract);
      };
      script.onerror = () => {
        if (temporary) URL.revokeObjectURL(temporary);
        script.remove();
        reject(new Error("Die Fotoerkennung ist noch nicht auf diesem Gerät verfügbar. Bitte einmal online öffnen und erneut versuchen."));
      };
      document.head.append(script);
    }).catch(error => { libraryPromise = null; throw error; });
    return libraryPromise;
  }
  function awaitAbortable(promise, signal) {
    if (!signal) return promise;
    checkAbort(signal);
    return new Promise((resolve, reject) => {
      const abort = () => { cleanup(); reject(abortError()); };
      const cleanup = () => signal.removeEventListener("abort", abort);
      signal.addEventListener("abort", abort, { once: true });
      promise.then(value => { cleanup(); resolve(value); }, error => { cleanup(); reject(error); });
    });
  }
  function createLocalWorker(engine, languages, config, rememberWorker) {
    // The official API resolves only after language initialization. Capture its synchronous Worker
    // construction so Cancel can also terminate it during that first initialization.
    const NativeWorker = root.Worker;
    function CapturingWorker(...args) {
      const worker = new NativeWorker(...args);
      if (String(args[0]) === String(config.workerPath)) rememberWorker(worker);
      return worker;
    }
    CapturingWorker.prototype = NativeWorker.prototype;
    Object.setPrototypeOf(CapturingWorker, NativeWorker);
    let capturedConstructor = false;
    try { root.Worker = CapturingWorker; capturedConstructor = root.Worker === CapturingWorker; } catch (_) {}
    try { return engine.createWorker(languages, 1, config); }
    finally { if (capturedConstructor && root.Worker === CapturingWorker) root.Worker = NativeWorker; }
  }
  async function readPhotoImage(file, signal) {
    // Some JPEG decoders reject createImageBitmap while the ordinary image decoder accepts the photo.
    // Retry locally using an image element; neither path uploads the image.
    if (typeof root.createImageBitmap === "function") {
      try {
        const bitmapTask = root.createImageBitmap(file, { imageOrientation: "from-image" });
        bitmapTask.then(bitmap => { if (signal && signal.aborted && typeof bitmap.close === "function") bitmap.close(); }, () => {});
        const bitmap = await awaitAbortable(bitmapTask, signal);
        if (bitmap.width && bitmap.height) return { image: bitmap, release: () => bitmap.close() };
        if (typeof bitmap.close === "function") bitmap.close();
      } catch (error) { checkAbort(signal); }
    }
    checkAbort(signal);
    const url = URL.createObjectURL(file), picture = new Image();
    let timer = null;
    try {
      const loaded = new Promise((resolve, reject) => {
        picture.onload = () => resolve(picture);
        picture.onerror = () => reject(new Error("Das Bild konnte nicht gelesen werden. Bitte speichere es erneut als JPG oder PNG und versuche es noch einmal."));
        timer = setTimeout(() => reject(new Error("Das Lesen des Fotos hat zu lange gedauert. Bitte wähle das Foto erneut aus.")), 30000);
        picture.src = url;
      });
      await awaitAbortable(loaded, signal);
      checkAbort(signal);
      return { image: picture, release: () => { picture.onload = picture.onerror = null; picture.src = ""; URL.revokeObjectURL(url); } };
    } catch (error) {
      picture.onload = picture.onerror = null; picture.src = ""; URL.revokeObjectURL(url);
      throw error;
    } finally { if (timer) clearTimeout(timer); }
  }
  async function prepareImage(file, signal, options) {
    checkAbort(signal);
    if (!(file instanceof Blob)) throw new Error("Bitte ein Foto als JPG, PNG oder WebP auswählen.");
    if (!file.size) throw new Error("Das ausgewählte Bild ist leer.");
    if (file.size > 30 * 1024 * 1024) throw new Error("Das Bild ist zu groß. Bitte ein Foto unter 30 MB verwenden.");
    // Cameras/file managers may label JPEGs as image/pjpeg, image/jfif or generic binary data.
    // Inspect the actual signature rather than refusing a valid photo because of its MIME label.
    const header = new Uint8Array(await awaitAbortable(file.slice(0, 16).arrayBuffer(), signal));
    const jpeg = header[0] === 255 && header[1] === 216 && header[2] === 255;
    const png = header[0] === 137 && header[1] === 80 && header[2] === 78 && header[3] === 71 && header[4] === 13 && header[5] === 10 && header[6] === 26 && header[7] === 10;
    const webp = header[0] === 82 && header[1] === 73 && header[2] === 70 && header[3] === 70 && header[8] === 87 && header[9] === 69 && header[10] === 66 && header[11] === 80;
    if (!jpeg && !png && !webp) throw new Error("Die Datei enthält kein lesbares JPG, PNG oder WebP. Bitte das Originalfoto in einem dieser Formate auswählen.");
    const photo = file.slice(0, file.size, jpeg ? "image/jpeg" : png ? "image/png" : "image/webp");
    let decoded = null;
    try {
      decoded = await readPhotoImage(photo, signal);
      const image = decoded.image;
      checkAbort(signal);
      const width = image.width || image.naturalWidth, height = image.height || image.naturalHeight;
      if (!width || !height) throw new Error("Das Foto konnte nicht gelesen werden.");
      // Bound camera-image memory without reducing ordinary textbook photos below readable resolution.
      const size = root.LearnnovasOCRImage.dimensions(width, height);
      const canvas = document.createElement("canvas");
      canvas.width = size.width; canvas.height = size.height;
      const context = canvas.getContext("2d", { alpha: false });
      if (!context) throw new Error("Dein Browser kann das Foto nicht verarbeiten.");
      context.fillStyle = "#fff"; context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      async function encoded() {
        const blob = await new Promise((resolve, reject) => canvas.toBlob(value => value ? resolve(value) : reject(new Error("Das Foto konnte nicht verarbeitet werden.")), "image/png"));
        return new Uint8Array(await awaitAbortable(blob.arrayBuffer(), signal));
      }
      const original = await encoded();
      if (typeof context.getImageData === "function" && typeof context.putImageData === "function") {
        const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
        await root.LearnnovasOCRImage.normalizeRGBAAsync(pixels.data, canvas.width, canvas.height, async progress => {
          await new Promise(resolve => setTimeout(resolve, 0)); checkAbort(signal);
          notify(options, "Schatten und Kontrast ausgleichen", .01 + progress * .025);
        });
        context.putImageData(pixels, 0, 0);
      }
      checkAbort(signal);
      // Pass bytes to Tesseract, avoiding a second FileReader/Blob conversion in its browser adapter.
      const input = typeof context.getImageData === "function" ? await encoded() : original;
      if (!input.length) throw new Error("Das Foto konnte nicht verarbeitet werden.");
      return { input, original };
    } finally {
      if (decoded) decoded.release();
    }
  }
  function offlineWorkerOptions(urls) {
    const assets = assetMap(), resources = {};
    for (const relative of Object.keys(assets)) {
      if (/\.wasm\.js$|worker\.min\.js$/.test(relative)) resources[relative.split("/").pop()] = embeddedUrl(relative, "text/javascript", urls);
    }
    // Tesseract-core 7's .wasm.js distribution contains its WASM bytes. Keep the portable file lean:
    // the worker selects one compatible self-contained LSTM core and never fetches a .wasm URL.
    const languageData = {};
    for (const code of ["eng", "deu"]) {
      const relative = "lang/" + code + ".traineddata";
      if (!assets[relative]) throw new Error("Die Offline-Datei enthält die Sprachdateien nicht vollständig. Bitte die aktuelle Datei verwenden.");
      languageData[code + ".traineddata"] = assets[relative];
    }
    const bootstrap = "\"use strict\";\n" +
      "const resources=" + JSON.stringify(resources) + ";\n" +
      "const languages=" + JSON.stringify(languageData) + ";\n" +
      "const nativeImport=self.importScripts.bind(self);\n" +
      "function decode(s){const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a;}\n" +
      "self.importScripts=function(...names){for(const name of names){const key=String(name).split('/').pop();if(!resources[key])throw Error('Unknown local OCR script');nativeImport(resources[key]);}};\n" +
      "self.fetch=function(resource){const key=String(resource&&resource.url||resource).split('/').pop();if(!languages[key])return Promise.reject(Error('Unknown local OCR resource'));return Promise.resolve(new Response(decode(languages[key]),{status:200}));};\n" +
      "nativeImport(resources['worker.min.js']);\n";
    const workerPath = URL.createObjectURL(new Blob([bootstrap], { type: "text/javascript" })); urls.push(workerPath);
    return {
      workerPath,
      corePath: "./learnnovas-local-core",
      workerBlobURL: false,
      gzip: false,
      cacheMethod: "none"
    };
  }
  async function recognize(file, options) {
    options = options || {};
    const signal = options.signal;
    checkAbort(signal);
    if (busy) throw new Error("Eine Fotoerkennung läuft bereits. Bitte warten oder abbrechen.");
    if (typeof Worker === "undefined" || typeof WebAssembly === "undefined") throw new Error("Dein Browser unterstützt die lokale Fotoerkennung nicht. Du kannst die Wörter weiterhin manuell eingeben.");
    if (!root.LearnnovasOCRParser || !root.LearnnovasOCRImage) throw new Error("Die Vokabelerkennung wurde nicht vollständig geladen.");
    busy = true;
    const temporaryUrls = [];
    let worker = null, nativeWorker = null, workerPromise = null, aborted = false, timedOut = false, timer = null;
    let phase = "Bild lesen";
    const internalAbort = new AbortController();
    const abort = () => {
      aborted = true; internalAbort.abort();
      if (nativeWorker) nativeWorker.terminate();
      if (worker) worker.terminate().catch(() => {});
    };
    if (signal) signal.addEventListener("abort", abort, { once: true });
    try {
      notify(options, "Foto vorbereiten", 0.01);
      const image = await prepareImage(file, internalAbort.signal, options);
      phase = "Erkennung laden";
      const appOffline = root.LearnnovasOffline && typeof root.LearnnovasOffline.isApp === "function" && root.LearnnovasOffline.isApp();
      if (appOffline && !assetMap()) {
        // Only an installed app prepares durable OCR assets, on first photo use.
        // A failed cache write must not prevent online recognition.
        await awaitAbortable(root.LearnnovasOffline.prepareOCR(data => {
          if (!internalAbort.signal.aborted) notify(options, "Fotoerkennung für die App vorbereiten", 0.02 + (data.done / data.total) * 0.02);
        }).catch(() => null), internalAbort.signal);
      }
      notify(options, "Fotoerkennung laden", 0.04);
      const engine = await awaitAbortable(loadLibrary(), internalAbort.signal);
      checkAbort(internalAbort.signal);
      let config = {
        workerPath: new URL("worker.min.js", baseUrl).href,
        corePath: new URL("core/", baseUrl).href,
        langPath: new URL("lang/", baseUrl).href.replace(/\/$/, ""),
        gzip: false,
        workerBlobURL: false,
        cachePath: "learnnovas-ocr-7-fast",
        cacheMethod: appOffline ? "write" : "none"
      };
      let languages = ["eng", "deu"];
      if (assetMap()) {
        const embedded = offlineWorkerOptions(temporaryUrls);
        config = Object.assign(config, embedded);
      } else if (location.protocol === "file:") {
        throw new Error("Bitte die komplette Offline-HTML-Datei verwenden oder die Website über Netlify öffnen, damit die Fotoerkennung verfügbar ist.");
      }
      let secondPass = false;
      config.logger = message => {
        if (aborted) return;
        const status = message.status === "recognizing text" ? "Vokabeln erkennen" : message.status === "loading language traineddata" ? "Sprachdateien laden" : "Fotoerkennung vorbereiten";
        notify(options, status, message.status === "recognizing text" ? (secondPass ? .76 : .25) + message.progress * (secondPass ? .18 : .5) : 0.06 + (Number(message.progress) || 0) * 0.16);
      };
      let rejectEngineFailure;
      const engineFailure = new Promise((_, reject) => { rejectEngineFailure = reject; });
      config.errorHandler = error => rejectEngineFailure(new Error(String(error)));
      // A stuck engine must not leave the editor unusable. The user may cancel at every stage.
      timer = setTimeout(() => { timedOut = true; abort(); }, 120000);
      phase = "Erkennung starten";
      workerPromise = createLocalWorker(engine, languages, config, created => { nativeWorker = created; });
      workerPromise.then(created => { if (aborted) created.terminate().catch(() => {}); }).catch(() => {});
      worker = await awaitAbortable(Promise.race([workerPromise, engineFailure]), internalAbort.signal);
      phase = "Text erkennen";
      await awaitAbortable(worker.setParameters({ preserve_interword_spaces: "1", user_defined_dpi: "300", tessedit_pageseg_mode: options.layout === "examples-right" ? "3" : "6" }), internalAbort.signal);
      function parsedResult(result) {
        const parsed = root.LearnnovasOCRParser.parse(result.data, { languageLeft: options.languageLeft === "german" ? "german" : "english", layout: options.layout });
        return Object.assign(parsed, { confidence: Number(result.data.confidence) || 0 });
      }
      async function recognizeImage(input) {
        return parsedResult(await awaitAbortable(Promise.race([worker.recognize(input, { rotateAuto: true }, { text: true, blocks: true }), engineFailure]), internalAbort.signal));
      }
      let parsed = await recognizeImage(image.input);
      checkAbort(internalAbort.signal);
      const complete = data => data.pairs.filter(pair => pair.english && pair.german).length;
      if (!complete(parsed) || parsed.confidence < 62) {
        secondPass = true; notify(options, "Originalfoto gegenprüfen", .76);
        const original = await recognizeImage(image.original);
        const score = data => complete(data) * 100 + data.confidence - data.pairs.filter(pair => !pair.english || !pair.german).length * 10;
        if (score(original) > score(parsed)) parsed = original;
      }
      if (!parsed.pairs.length && !parsed.warnings.length) parsed.warnings.push("Kein Text erkannt. Bitte ein scharfes Foto der Vokabelliste verwenden oder Wörter manuell ergänzen.");
      notify(options, "Erkennung abgeschlossen – bitte alle Wörter prüfen", 1);
      return parsed;
    } catch (error) {
      if (timedOut) throw new Error("Die Fotoerkennung hat zu lange gedauert. Bitte ein kleineres, scharfes Foto verwenden oder die Wörter manuell eingeben.");
      if (aborted || error && error.name === "AbortError") throw abortError();
      const detail = error && error.message ? error.message : String(error);
      const restrictedWorker = phase === "Erkennung starten" && (error && error.name === "SecurityError" || /blocked|content security|sandbox|securityerror/i.test(detail));
      const message = restrictedWorker ? "Die Fotoerkennung wird in dieser Ansicht blockiert. Öffne die vollständige HTML-Datei direkt in Chrome oder nutze deine Netlify-Website."
        : /^Bitte|^Das |^Die |^Dieses |^Dein |^Eine /.test(detail) ? detail
        : phase === "Bild lesen" ? "Das Bild konnte nicht gelesen werden. Bitte speichere es erneut als JPG oder PNG und versuche es noch einmal."
        : phase === "Erkennung laden" || phase === "Erkennung starten" ? "Die Fotoerkennung konnte nicht gestartet werden. Bitte öffne die aktuelle vollständige HTML-Datei oder lade die Netlify-Seite neu."
        : "Die Texterkennung ist fehlgeschlagen. Bitte versuche es mit einem kleineren, gut lesbaren Foto erneut.";
      const failure = new Error(message);
      failure.details = phase + ": " + (error && error.name || "Error") + " – " + detail.slice(0, 500);
      throw failure;
    } finally {
      if (timer) clearTimeout(timer);
      if (signal) signal.removeEventListener("abort", abort);
      if (worker) await worker.terminate().catch(() => {});
      if (nativeWorker) nativeWorker.terminate();
      // If cancellation occurs during initialization, retain URLs until that late worker is terminated.
      const cleanup = () => temporaryUrls.forEach(url => URL.revokeObjectURL(url));
      if (aborted && workerPromise && !worker && !nativeWorker) workerPromise.then(created => created.terminate().catch(() => {})).finally(cleanup).catch(cleanup);
      else cleanup();
      busy = false;
    }
  }
  root.LearnnovasOCR = { recognize };
})(window);
