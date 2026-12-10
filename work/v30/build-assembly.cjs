"use strict";
const fs = require("node:fs"), path = require("node:path");
const { renderTemplate, scriptBlock, validateScript, validateApplication } = require("./build-template.cjs");
const { readSeo, renderSeo } = require("./build-seo.cjs");
const { isolateModule } = require("./build-isolation.cjs");
const { readCatalog } = require("./privacy-audit.cjs");

const runtimeFiles = {
  "privacy-consent": ["privacyConsentRuntime", "work/v30/privacy-consent.js"],
  "browser-storage": ["browserStorageRuntime", "work/v30/browser-storage.js"],
  "cloud-workspace": ["cloudWorkspaceRuntime", "work/v30/cloud-workspace.js"],
  "cloud-merge": ["cloudMergeRuntime", "work/v30/cloud-merge.js"],
  "cloud-sync": ["cloudSyncRuntime", "work/v30/cloud-sync.js"],
  "mode-error-rules": ["modeErrorRulesRuntime", "work/v30/mode-error-rules.js"],
  "progress-store": ["progressStoreRuntime", "work/v30/progress-store.js"],
  "custom-store": ["customStoreRuntime", "work/custom/custom-store.js"],
  "ocr-image": ["ocrImageRuntime", "work/custom/ocr-image.js"],
  "ocr-parser": ["ocrParserRuntime", "work/custom/ocr-parser.js"],
  "ocr-bridge": ["ocrBridgeRuntime", "work/custom/ocr.js"]
};
const iconFiles = {
  "icon-32-url": "icons/favicon-32.png", "icon-48-url": "icons/favicon-48.png",
  "icon-192-url": "icons/vokabeln-192.png", "icon-touch-url": "icons/apple-touch-icon.png",
  "icon-loading-url": "icons/vokabeln-192.png"
};
const embeddedFiles = ["tesseract.min.js", "worker.min.js", "core/tesseract-core-lstm.wasm.js",
  "core/tesseract-core-simd-lstm.wasm.js", "core/tesseract-core-relaxedsimd-lstm.wasm.js",
  "lang/eng.traineddata", "lang/deu.traineddata"];
const appFiles = Object.freeze({
  "german-fixed-stages": "german-fixed-stages.js",
  "learning-area-registry": "learning-area-registry.js", "learning-areas": "learning-areas.js",
  "cloud-domain-validation": "cloud-domain-validation.js",
  "irregular-catalog":"irregular-catalog.js", "irregular-rules":"irregular-rules.js", "irregular-view":"irregular-view.js", "irregular-controller":"irregular-controller.js",
  "custom-import-rules": "custom-import-rules.js", "custom-import": "custom-import.js",
  "storage-access": "storage-access.js", "school-vocabulary": "school-vocabulary.js",
  "dom-bindings": "dom-bindings.js", "update-content": "update-content.js",
  "school-vocabulary-text": "school-vocabulary-text.js",
  "vocabulary-catalog": "vocabulary-catalog.js",
  "app-state": "app-state.js", "time-and-goals": "time-and-goals.js", "dashboard": "dashboard.js",
  "learning-rules": "learning-rules.js", "answer-rules": "answer-rules.js", "progress-codec": "progress-codec.js",
  "paper-rules": "paper-rules.js", "paper-codec": "paper-codec.js", "error-context": "error-context.js",
  "paper-controller": "paper-controller.js", "paper-view": "paper-view.js",
  "navigation-rules": "navigation-rules.js", services: "services.js", "progress-adapter": "progress-adapter.js",
  "progress-view": "progress-view.js", "resume-controller": "resume-controller.js",
  "progress-and-resume": "progress-and-resume.js", "answer-checking": "answer-checking.js",
  "writing-mode": "writing-mode.js", "writing-view": "writing-view.js", "appearance": "appearance.js",
  "accent-color-rules": "accent-color-rules.js", "accent-color-view": "accent-color-view.js",
  "fullscreen-and-navigation": "fullscreen-and-navigation.js", navigation: "navigation.js", "navigation-view": "navigation-view.js",
  "search-filters-view": "search-filters-view.js", "settings-view": "settings-view.js", "rights-protection": "rights-protection.js", "update-sheets": "update-sheets.js", "quiz-view": "quiz-view.js", "screen-view": "screen-view.js",
  "subject-sections": "subject-sections.js",
  "home-search-rules": "home-search-rules.js", "home-search": "home-search.js",
  "math-topic-registry": "math-topic-registry.js", "math-hub-view": "math-hub-view.js", "math-hub": "math-hub.js",
  "grammar-catalog": "grammar-catalog.js", "grammar-sentences": "grammar-sentences.js", "grammar-rules": "grammar-rules.js",
  "grammar-dom": "grammar-dom.js", "grammar-view": "grammar-view.js", "grammar-controller": "grammar-controller.js",
  "grammar-paper-rules": "grammar-paper-rules.js", "grammar-paper-view": "grammar-paper-view.js", "grammar-paper-controller": "grammar-paper-controller.js",
  "grammar-cloud-rules": "grammar-cloud-rules.js", "grammar-cloud": "grammar-cloud.js",
  "grammar-progress": "grammar-progress.js", "paper-self-rules": "paper-self-rules.js",
  "geometry-catalog": "geometry-catalog.js", "geometry-rules": "geometry-rules.js", "geometry-figure": "geometry-figure.js",
  "geometry-view": "geometry-view.js", "geometry-controller": "geometry-controller.js",
  "math-theory-catalog": "math-theory-catalog.js", "math-theory-view": "math-theory-view.js", "math-theory-controller": "math-theory-controller.js",
  "math-term-theory": "math-term-theory.js",
  "pythagoras-catalog": "pythagoras-catalog.js", "pythagoras-rules": "pythagoras-rules.js", "pythagoras-figure": "pythagoras-figure.js",
  "pythagoras-view": "pythagoras-view.js", "pythagoras-controller": "pythagoras-controller.js",
  "prime-rules": "prime-rules.js", "prime-view": "prime-view.js", "prime-controller": "prime-controller.js",
  "prime-factor-catalog": "prime-factor-catalog.js", "prime-factor-rules": "prime-factor-rules.js", "prime-factor-view": "prime-factor-view.js", "prime-factor-controller": "prime-factor-controller.js",
  "spelling-case-catalog": "spelling-case-catalog.js", "spelling-catalog": "spelling-catalog.js", "spelling-rules": "spelling-rules.js", "spelling-progress-rules": "spelling-progress-rules.js", "spelling-progress": "spelling-progress.js",
  "spelling-view": "spelling-view.js", "spelling-controller": "spelling-controller.js",
  "music-rules": "music-rules.js", "music-practice-rules": "music-practice-rules.js", "music-input-layout": "music-input-layout.js", "music-figure": "music-figure.js", "music-view": "music-view.js", "music-controller": "music-controller.js",
  "music-theory-catalog": "music-theory-catalog.js",
  "style-catalog": "style-catalog.js",
  "style-rules": "style-rules.js",
  "style-theory-catalog": "style-theory-catalog.js",
  "style-view": "style-view.js",
  "style-controller": "style-controller.js",
  "abc-catalog": "abc-catalog.js",
  "abc-rules": "abc-rules.js",
  "abc-view": "abc-view.js",
  "abc-controller": "abc-controller.js",
  "tracing-catalog": "tracing-catalog.js", "tracing-rules": "tracing-rules.js", "tracing-guide-rules": "tracing-guide-rules.js", "tracing-view": "tracing-view.js", "tracing-controller": "tracing-controller.js",
  "subject-hub-catalog": "subject-hub-catalog.js", "subject-hubs": "subject-hubs.js",
  "word-class-catalog": "word-class-catalog.js", "word-class-rules": "word-class-rules.js", "word-class-view": "word-class-view.js", "word-class-controller": "word-class-controller.js",
  "word-class-theory-catalog": "word-class-theory-catalog.js",
  "learning-pack-rules": "learning-pack-rules.js", "learning-pack-store": "learning-pack-store.js",
  "learning-pack-view": "learning-pack-view.js", "learning-pack-session": "learning-pack-session.js", "learning-pack-controller": "learning-pack-controller.js",
  animations: "animations.js", "practice-explanation": "practice-explanation.js", "answer-feedback-view": "answer-feedback-view.js", "subject-resume": "subject-resume.js", "school-section-rules": "school-section-rules.js", "school-selection": "school-selection.js", "learning-session": "learning-session.js",
  completion: "completion.js", "completion-view": "completion-view.js", events: "events.js",
  "cloud-welcome": "cloud-welcome.js", "cloud-scheduler": "cloud-scheduler.js", "cloud-controller": "cloud-controller.js", "cloud-account-controller": "cloud-account-controller.js", "cloud-transfer": "cloud-transfer.js", "launch-flow": "launch-flow.js",
  "math-dom": "math-dom.js", "math-rational": "math-rational.js", "math-algebra": "math-algebra.js",
  "math-expressions": "math-expressions.js", "math-generator": "math-generator.js", "math-view": "math-view.js",
  "math-navigation": "math-navigation.js", "math-controller": "math-controller.js", "subject-settings-catalog":"subject-settings-catalog.js", "subject-settings-view":"subject-settings-view.js", "subject-settings-controller":"subject-settings-controller.js", "privacy-view": "privacy-view.js", startup: "startup.js"
});

function readText(root, file) { return fs.readFileSync(path.resolve(root, file), "utf8"); }
function readVersion(root) {
  const { version } = JSON.parse(readText(root, "work/v30/build-config.json"));
  if (typeof version !== "string" || !/^[a-zA-Z0-9][a-zA-Z0-9.-]*$/.test(version))
    throw new Error("build-config.json: invalid version");
  return version;
}
function loadSources(root, templatePath = "work/v30/baseline.html", appDirectory = "work/v30/app") {
  return {
    seo: readSeo(root),
    privacyCatalog: readCatalog(root).entries,
    template: readText(root, templatePath),
    appTemplate: readText(root, path.join(appDirectory, "main.template.js")),
    appModules: Object.fromEntries(Object.entries(appFiles).map(([name, file]) => [name, readText(root, path.join(appDirectory, file))])),
    runtimes: Object.fromEntries(Object.entries(runtimeFiles).map(([name, [, file]]) => [name, readText(root, file)])),
    controller: readText(root, "work/custom/custom-controller.js"),
    offlineSource: readText(root, "work/v30/offline-app.js"),
    firebaseConfig: readText(root, "work/v30/firebase-config.json"),
    licenses: require("./build-licenses.cjs").buildLicenses(root,
      file => fs.readFileSync(path.join(root, "work/v30/assets", file)))
  };
}
function renderMainSource(sources) {
  for (const [name, file] of Object.entries(appFiles)) {
    if (!Object.hasOwn(sources.appModules, name) || typeof sources.appModules[name] !== "string" || !sources.appModules[name].trim())
      throw new Error("app/" + file + ": missing or empty application module");
    validateScript(sources.appModules[name], "app/" + file);
  }
  if (typeof sources.controller !== "string" || !sources.controller.trim()) throw new Error("custom/custom-controller.js: missing or empty application module");
  validateScript(sources.controller, "custom/custom-controller.js");
  const modules = Object.fromEntries(Object.entries(sources.appModules).map(([name, source]) => [name, isolateModule(name, source)]));
  const script = renderTemplate(sources.appTemplate, { ...modules, "custom-controller": sources.controller }, "app/main.template.js");
  validateScript(script, "learnsth main script");
  return script;
}
function renderVersionedScript(source, version, label, slots = {}) {
  const result = renderTemplate(source, { ...slots, version }, label);
  validateScript(result, label);
  return result;
}
function renderProductionSource(sources) {
  renderMainSource(sources); // Validate all original modules and their shared scope first.
  const { compactScript } = require("./build-production.cjs");
  // Keep the permanent vocabulary boundaries and palette inspection contract.
  const readable = new Set(["storage-access", "school-vocabulary", "dom-bindings", "app-state", "appearance"]);
  return renderMainSource({ ...sources,
    appModules: Object.fromEntries(Object.entries(sources.appModules).map(([name, source]) =>
      [name, readable.has(name) ? source : compactScript(source)])),
    controller: compactScript(sources.controller)
  });
}
function offlineClient(root, version) {
  return renderVersionedScript(readText(root, "work/v30/offline-app.js"), version, "offline-app.js");
}
function serviceWorker(root, version) {
  return renderVersionedScript(readText(root, "work/custom/sw-custom.js"), version, "sw.js", {
    "ocr-assets": JSON.stringify(ocrCacheAssets(root))
  });
}
function ocrCacheAssets(root) {
  // Use the already maintained source inventory, not the application version.
  // Loaded lazily to avoid the asset loader's assembly-constants dependency cycle.
  const { validateAssetManifest } = require("./build-assets.cjs");
  const entries = validateAssetManifest(JSON.parse(readText(root, "work/v30/assets-manifest.json")));
  return Object.fromEntries(entries.filter(entry => /^ocr\/.*(?:\.js|\.wasm|\.traineddata)$/.test(entry.file))
    .map(entry => ["./" + entry.file, { bytes: entry.bytes, sha256: entry.sha256 }]));
}

function renderApplication(sources, { css, motion, firebase = "", version, portable = false, readAsset, client }) {
  if (/<\/style\b/i.test(css)) throw new Error("design.css: unescaped HTML style terminator");
  const slots = {
    seo: renderSeo(sources.seo, { portable }),
    "privacy-catalog": scriptBlock("privacyCatalogRuntime", "const privacyCatalog = Object.freeze(" + JSON.stringify(sources.privacyCatalog).replace(/</g, "\\u003c") + ");"),
    "manifest-link": portable ? "" : '  <link rel="manifest" href="manifest.webmanifest?v=' + version + '">\n',
    design: '  <style id="designV3">\n' + css + '\n  </style>',
    "third-party-licenses": sources.licenses.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"),
    motion: scriptBlock("motionRuntime", motion),
    firebase: '<script id="firebaseSdkSource" type="text/plain">' + firebase.replace(/<\/script/gi, "<\\/script") + '</script>',
    "firebase-config": '<script id="firebasePublicConfig" type="application/json">' + JSON.stringify(JSON.parse(sources.firebaseConfig)) + '</script>',
    "app-script": renderProductionSource(sources),
    "offline-loader": portable ? "" : scriptBlock("learnsthOfflineClient",
      renderVersionedScript(sources.offlineSource, version, "offline-app.js"))
  };
  for (const [name, [id]] of Object.entries(runtimeFiles)) slots[name] = scriptBlock(id, sources.runtimes[name]);
  for (const [name, file] of Object.entries(iconFiles))
    slots[name] = portable ? "data:image/png;base64," + readAsset(file).toString("base64") : file + "?v=" + version;
  if (portable) {
    const embedded = Object.fromEntries(embeddedFiles.map(file => [file, readAsset("ocr/" + file).toString("base64")]));
    slots["ocr-bridge"] = '  <script id="learnnovas-ocr-assets" type="application/json">' + JSON.stringify(embedded)
      + '</script>\n' + slots["ocr-bridge"];
    validateScript(client, "portable offline-app.js");
    const escaped = client.replace(/<\/script/gi, "<\\/script");
    slots["offline-loader"] = '  <script>window.VOKABELN_OFFLINE_DATEI = true;\n' + escaped + '\n</script>';
  }
  const html = renderTemplate(sources.template, slots, portable ? "portable HTML" : "index.html");
  validateApplication(html, portable ? "learnsth-offline.html" : "index.html");
  return html;
}

module.exports = { readText, readVersion, loadSources, renderMainSource, appFiles, offlineClient, serviceWorker,
  renderVersionedScript, renderApplication, embeddedFiles, ocrCacheAssets };
