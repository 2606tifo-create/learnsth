"use strict";
const fs = require("node:fs"), path = require("node:path"), crypto = require("node:crypto");
const hash = value => crypto.createHash("sha256").update(value).digest("hex");
const fields = ["id", "title", "category", "provider", "technology", "purpose", "data", "retention", "identifiers", "mode", "necessity", "personalData"];
const modes = new Set(["essential", "requested", "hosting", "optional", "pending"]);
const boundary = new Set(["work/v30/firebase-entry.js", "work/v30/firebase-config.json",
  "work/v30/_headers", "work/v30/manifest.webmanifest", "work/v30/assets-manifest.json", "work/v30/app/privacy-view.js", "work/v30/privacy-consent.js", "work/v30/app/cloud-account-controller.js", "package.json", "package-lock.json"]);
const runtimeFiles = ["work/v30/browser-storage.js", "work/v30/cloud-workspace.js", "work/v30/cloud-merge.js",
  "work/v30/cloud-sync.js", "work/v30/mode-error-rules.js", "work/v30/progress-store.js", "work/v30/privacy-consent.js",
  "work/v30/firebase-entry.js", "work/v30/firebase-config.json", "work/v30/motion-entry.js",
  "work/v30/_headers", "work/v30/offline-app.js", "work/v30/manifest.webmanifest", "work/v30/assets-manifest.json",
  "work/v30/interface.css", "work/v30/design.css",
  "work/v30/settings-motion.css", "work/v30/navigation-motion.css", "work/v30/practice-motion.css", "work/v30/search-filters.css", "work/v30/settings-pages.css", "work/custom/custom.css", "work/custom/custom-store.js",
  "work/custom/custom-controller.js", "work/custom/sw-custom.js", "work/custom/ocr-image.js", "work/custom/ocr-parser.js",
  "work/custom/ocr.js", "work/v30/build-assembly.cjs", "work/v30/build-design.cjs", "work/v30/build-package.cjs", "package.json", "package-lock.json"];
const manifestFile = "work/v30/privacy-catalog.json";

function validateCatalog(entries) {
  if (!Array.isArray(entries) || !entries.length) throw Error("Datenschutzverzeichnis ist leer.");
  const ids = new Set();
  return entries.map(entry => {
    if (!entry || !fields.every(field => typeof entry[field] === "string" && entry[field].trim()) ||
        !/^[a-z][a-z0-9-]*$/.test(entry.id) || !modes.has(entry.mode) || ids.has(entry.id)) {
      throw Error("Ungültiger oder doppelter Datenschutzeintrag: " + (entry?.id ?? "?"));
    }
    ids.add(entry.id);
    // Browser consent depends on purpose and data scope, independently of internal builds.
    const scope = hash(JSON.stringify([entry.id, entry.category, entry.provider, entry.technology, entry.purpose,
      entry.data, entry.retention, entry.identifiers, entry.personalData, entry.revision ?? 0]));
    return { ...Object.fromEntries(fields.map(field => [field, entry[field]])), scope };
  });
}
function readCatalog(root) {
  const { entries, reviewed } = JSON.parse(fs.readFileSync(path.join(root, manifestFile), "utf8"));
  return { entries: validateCatalog(entries), reviewed };
}

const access = /\b(?:localStorage|sessionStorage|indexedDB|IDBFactory|openDatabase|cookieStore|getItem|setItem|removeItem|serviceWorker|caches|sendBeacon|XMLHttpRequest|WebSocket|EventSource|fetch|dataLayer|gtag|telemetry|analytics|trackingPixel|sendMessageToServer|persistedQuery)\b|(?:\.\s*cookie\b|\[\s*["']cookie["']\s*\])|\bcreateElement(?:NS)?\s*\([^)]*["'](?:script|iframe|img|link|object|embed)["']|\bnew\s+Image\s*\(|\b(?:navigator\s*\.\s*storage|showOpenFilePicker|showSaveFilePicker|importScripts|BroadcastChannel)\b|https?:\/\/|["'\x60](?:vokabelkarten-|learnnovas-|learnsth-|firebase:)[^"'\x60]+/i;
const asset = /<\s*(?:script|img|iframe|link|source|object|embed|video|audio|form|base)\b[^>]*>|\b(?:srcdoc|ping)\s*=|url\s*\(\s*["']?(?:https?:)?\/\//i;

function inspectSource(file, source) {
  const lines = source.split(/\r?\n/);
  const isMarkup = file.endsWith(".html"), isStyle = file.endsWith(".css");
  const signals = lines.flatMap((line, index) => {
    const text = line.trim();
    if (!text || /^(?:\/\/|<!--|\*)/.test(text)) return [];
    const relevant = isMarkup ? asset.test(text) || access.test(text)
      : isStyle ? /url\s*\(|@import\b/i.test(text) : access.test(text);
    if (!boundary.has(file) && !relevant) return [];
    return [{ line: index + 1, text }];
  });
  return { signals, hash: hash(signals.map(signal => signal.text).join("\n")) };
}
function inventory(root, { appDirectory = "work/v30/app", templatePath = "work/v30/baseline.html" } = {}) {
  const paths = runtimeFiles.map(name => [name, name]);
  paths.push(["work/v30/baseline.html", templatePath]);
  for (const entry of fs.readdirSync(path.resolve(root, appDirectory), { withFileTypes: true })) {
    if (entry.isFile() && entry.name.endsWith(".js")) paths.push(["work/v30/app/" + entry.name, path.join(appDirectory, entry.name)]);
  }
  return Object.fromEntries(paths.sort(([a], [b]) => a.localeCompare(b)).flatMap(([name, file]) => {
    const result = inspectSource(name, fs.readFileSync(path.resolve(root, file), "utf8"));
    return result.signals.length ? [[name, result]] : [];
  }));
}
function auditPrivacy(root, options) {
  const { entries, reviewed } = readCatalog(root);
  if (!reviewed || Array.isArray(reviewed) || typeof reviewed !== "object") throw Error("Datenschutz-Prüfstand fehlt.");
  const entriesById = new Map(entries.map(entry => [entry.id, entry]));
  const actual = inventory(root, options);
  const differences = [];
  for (const [file, observed] of Object.entries(actual)) {
    const record = reviewed[file];
    if (record?.hash !== observed.hash || !Array.isArray(record.entries) || !record.entries.length ||
        record.entries.some(id => !entriesById.has(id) || entriesById.get(id).mode === "pending"
          || entriesById.get(id).mode === "optional" && file !== "work/v30/app/privacy-view.js")) {
      differences.push(file + " (Prüfstellen: " + observed.signals.slice(0, 8).map(signal => signal.line).join(", ") + ")");
    }
  }
  for (const file of Object.keys(reviewed)) if (!Object.hasOwn(actual, file)) differences.push(file + " (entfallen)");
  if (differences.length) throw Error("Ungeklärte Datenschutzänderung. Verzeichnis und Zweck/Zugriffsgrenze prüfen:\n" + differences.join("\n"));
  return entries;
}
module.exports = { auditPrivacy, inspectSource, inventory, readCatalog, validateCatalog };
