"use strict";
const fs = require("node:fs"), vm = require("node:vm"), assert = require("node:assert/strict");
const { createHash, webcrypto } = require("node:crypto");
const { renderVersionedScript, ocrCacheAssets } = require("../v30/build-assembly.cjs");

function harness(prefix = "/", version = "20261007-v2-1-focus", sharedStores, options = {}) {
  const code = options.code || fs.readFileSync("work/custom/sw-custom.js", "utf8");
  const state = { offline: false, missing: null, badMime: null, badWasm: false, emptyData: false,
    badHtml: false, quota: false, hang: false, requests: [], skipped: 0, claimed: 0,
    contents: new Map(Object.entries(options.contents || {})), failOCRPut: null, denyOCROpen: false, ocrQuota: false };
  const stores = sharedStores || new Map(), handlers = {}, scope = "https://example.test" + prefix;
  const cacheAPI = {
    async open(name) {
      if (state.denyOCROpen && name.startsWith("learnnovas-ocr-assets-")) throw new Error("SecurityError");
      if (!stores.has(name)) stores.set(name, new Map());
      const map = stores.get(name);
      return {
        async match(key) { const value = map.get(new URL(typeof key === "string" ? key : key.url, scope).href); return value ? value.clone() : undefined; },
        async put(key, response) {
          if (state.quota || name.startsWith("learnnovas-ocr-assets-") && (state.ocrQuota || state.failOCRPut && String(key).includes(state.failOCRPut)))
            throw new Error("QuotaExceededError");
          map.set(new URL(key, scope).href, new Response(await response.arrayBuffer(), { status: response.status, headers: response.headers }));
        },
        async keys() { return Array.from(map.keys(), url => ({ url })); }
      };
    },
    async keys() { return Array.from(stores.keys()); },
    async delete(name) { return stores.delete(name); }
  };
  function normalBody(file) {
    if (state.contents.has(file)) return state.contents.get(file);
    if (file.endsWith(".html")) return '<html><section id="quizScreen">learnnovas ' + version + '</section><script src="offline-app.js?v=' + version + '"></script></html>';
    if (file === "offline-app.js") return "const BUILD = '" + version + "';";
    if (file.endsWith(".webmanifest")) return JSON.stringify({ name: "learnnovas", display: "fullscreen", icons: [] });
    if (file.endsWith(".wasm")) return new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0]);
    if (file.endsWith(".traineddata")) return new Uint8Array([1, 2, 3, 4]);
    if (file.endsWith(".png")) return new Uint8Array([137, 80, 78, 71]);
    return "/* mocked locally hosted JavaScript: " + file + " */";
  }
  function body(file) {
    if (state.badHtml && file.endsWith(".html")) return "<html>fallback</html>";
    if (state.badWasm && file.endsWith(".wasm")) return new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8]);
    if (state.emptyData && file.endsWith(".traineddata")) return new Uint8Array([]);
    return normalBody(file);
  }
  async function fetchMock(url, fetchOptions) {
    const parsed = new URL(url), file = parsed.pathname.slice(prefix.length) || "index.html";
    state.requests.push({ url: parsed.href, options: fetchOptions });
    if (state.hang) return new Promise((_, reject) => fetchOptions.signal.addEventListener("abort",
      () => reject(Object.assign(new Error("Aborted"), { name: "AbortError" })), { once: true }));
    if (state.offline) throw new Error("Offline");
    if (state.missing === file) return new Response("missing", { status: 404 });
    const mime = state.badMime === file ? "text/html"
      : file.endsWith(".js") ? "application/javascript" : file.endsWith(".wasm") ? "application/wasm"
      : file.endsWith(".traineddata") ? "application/octet-stream" : file.endsWith(".webmanifest") ? "application/manifest+json"
      : file.endsWith(".png") ? "image/png" : "text/html";
    return new Response(body(file), { headers: { "Content-Type": mime } });
  }
  const fingerprints = options.fingerprints || Object.fromEntries(Object.keys(ocrCacheAssets(process.cwd())).map(file => {
    const bytes = Buffer.from(normalBody(file.slice(2)));
    return [file, { bytes: bytes.length, sha256: createHash("sha256").update(bytes).digest("hex") }];
  }));
  const context = vm.createContext({ URL, Response, AbortController, Uint8Array, Map, crypto: webcrypto,
    setTimeout: options.timers?.setTimeout || setTimeout, clearTimeout: options.timers?.clearTimeout || clearTimeout,
    caches: cacheAPI, fetch: fetchMock,
    self: { location: new URL(scope + "sw.js?build=" + version), addEventListener(type, action) { handlers[type] = action; },
      async skipWaiting() { state.skipped += 1; }, clients: { async claim() { state.claimed += 1; } } } });
  vm.runInContext(renderVersionedScript(code, version, "sw-custom.js",
    code.includes("{{build:ocr-assets}}") ? { "ocr-assets": JSON.stringify(fingerprints) } : {}), context);
  async function dispatch(type, extra = {}) {
    const pending = []; let response, active = true;
    handlers[type]({ ...extra, waitUntil(promise) { assert.equal(active, true); pending.push(promise); },
      respondWith(promise) { assert.equal(active, true); response = promise; } });
    active = false;
    await Promise.all(pending);
    return response ? await response : undefined;
  }
  async function message(type, appInstalled = true) {
    const messages = [];
    await dispatch("message", { data: { type, appInstalled }, ports: [{ postMessage(value) { messages.push(value); } }] });
    return { messages, result: messages.at(-1) };
  }
  function run(expression) { return vm.runInContext(expression, context); }
  function fetchPath(relative, method = "GET") { return dispatch("fetch", { request: { method, url: new URL(relative, scope).href } }); }
  function ocrKey(relative) { return run("ocrCacheKey(" + JSON.stringify(new URL(relative, scope).href) + ")"); }
  async function installApp() {
    await dispatch("install");
    const prepared = await message("PREPARE_OFFLINE", true);
    if (!prepared.result.ok) throw Object.assign(new Error(prepared.result.code), { code: prepared.result.code });
  }
  return { state, stores, scope, dispatch, message, installApp, run, fetchPath, ocrKey, fingerprints,
    cache: () => stores.get(run("CACHE")), ocrCache: () => stores.get(run("OCR_CACHE")) };
}

module.exports = { harness };
