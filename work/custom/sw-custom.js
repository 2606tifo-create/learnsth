'use strict';
const VERSION = '{{build:version}}';
const CACHE_PREFIX = 'learnnovas-vokabeln-';
const SCOPE = new URL('./', self.location.href);
const SCOPE_SUFFIX = '-scope-' + encodeURIComponent(SCOPE.pathname);
const CACHE = CACHE_PREFIX + VERSION + SCOPE_SUFFIX;
const FILES = [
  './index.html', './manifest.webmanifest', './offline-app.js',
  './icons/favicon-32.png', './icons/favicon-48.png', './icons/apple-touch-icon.png',
  './icons/vokabeln-192.png', './icons/vokabeln-512.png', './icons/vokabeln-maskable-512.png'
];
// OCR is saved only by an explicit request or by fetching a required asset.
const OCR_FILES = [
  './ocr/tesseract.min.js', './ocr/worker.min.js',
  './ocr/core/tesseract-core-lstm.wasm.js', './ocr/core/tesseract-core-lstm.wasm',
  './ocr/core/tesseract-core-simd-lstm.wasm.js', './ocr/core/tesseract-core-simd-lstm.wasm',
  './ocr/core/tesseract-core-relaxedsimd-lstm.wasm.js', './ocr/core/tesseract-core-relaxedsimd-lstm.wasm',
  './ocr/lang/eng.traineddata', './ocr/lang/deu.traineddata'
];
const OCR_ASSETS = {{build:ocr-assets}};
const OCR_CACHE = 'learnnovas-ocr-assets-v1' + SCOPE_SUFFIX;
const URLS = FILES.map(file => new URL(file, SCOPE).href);
const OCR_URLS = OCR_FILES.map(file => new URL(file, SCOPE).href);
const OCR_METADATA = new Map(OCR_FILES.map(file => [new URL(file, SCOPE).href, OCR_ASSETS[file]]));
if (Object.keys(OCR_ASSETS).length !== OCR_FILES.length || OCR_FILES.some(file => !OCR_ASSETS[file]
  || !Number.isSafeInteger(OCR_ASSETS[file].bytes) || OCR_ASSETS[file].bytes <= 0 || !/^[a-f0-9]{64}$/.test(OCR_ASSETS[file].sha256)))
  throw new Error('Invalid OCR asset fingerprints');
const APP_URL = new URL('./index.html', SCOPE).href;
const OFFLINE_CLIENT_URL = new URL('./offline-app.js', SCOPE).href;
const DOWNLOAD_URL = new URL('./learnsth-offline.html', SCOPE).href;
const CORE_READY_URL = new URL('./.learnnovas-offline-core-ready', SCOPE).href;
// Retained in the legacy allowlist; current OCR readiness checks actual file content.
const OCR_READY_URL = new URL('./.learnnovas-offline-ocr-ready', SCOPE).href;
const KNOWN_URLS = URLS.concat(OCR_URLS, DOWNLOAD_URL, CORE_READY_URL, OCR_READY_URL);

function failure(code, file) {
  const error = new Error(code);
  error.code = code;
  error.file = file || '';
  return error;
}

function isInScope(url) {
  if (url.origin !== SCOPE.origin || !url.pathname.startsWith(SCOPE.pathname)) return false;
  // Encoded slashes/parent segments cannot escape the exact asset allowlist.
  try {
    const decoded = decodeURIComponent(url.pathname);
    if (decoded.split('/').some(segment => segment === '..' || segment === '.')) return false;
    if (/[\\\u0000]/.test(decoded)) return false;
  } catch (_) { return false; }
  return true;
}

async function fetchWithTimeout(url, milliseconds = 15000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), milliseconds);
  try { return await fetch(url, { cache: 'no-store', credentials: 'same-origin', signal: controller.signal }); }
  catch (error) { throw failure(error.name === 'AbortError' ? 'TIMEOUT' : 'NETWORK', url); }
  finally { clearTimeout(timer); }
}

async function validate(response, url, build = null) {
  if (!response.ok || response.type === 'opaque') throw failure('MISSING_FILE', url);
  const pathname = new URL(url).pathname;
  const mime = (response.headers.get('content-type') || '').trim();
  const isCorrect = pathname.endsWith('.png') ? mime.includes('image/png')
    : pathname.endsWith('.js') ? /(?:javascript|ecmascript)/i.test(mime)
    : pathname.endsWith('.wasm') ? /^application\/wasm(?:;|$)/i.test(mime)
    : pathname.endsWith('.traineddata') ? /^application\/octet-stream(?:;|$)/i.test(mime)
    : pathname.endsWith('.webmanifest') ? /(?:json|manifest)/i.test(mime)
    : mime.includes('text/html');
  if (!isCorrect) throw failure('MISSING_FILE', url);
  if (pathname.endsWith('.webmanifest')) {
    try {
      const manifest = await response.clone().json();
      if (!manifest.name || !Array.isArray(manifest.icons) || !['standalone', 'fullscreen', 'minimal-ui'].includes(manifest.display)) throw new Error();
    } catch (_) { throw failure('MISSING_FILE', url); }
  }
  if (pathname.endsWith('.html')) {
    const html = await response.clone().text();
    if (!html.includes('id="quizScreen"')) throw failure('MISSING_FILE', url);
    if (build !== null) {
      const inline = html.match(/<script id="learnsthOfflineClient">([\s\S]*?)<\/script>/)?.[1];
      const matches = inline ? containsClientBuild(inline, build) : html.includes('src="offline-app.js?v=' + build + '"');
      if (!matches) throw failure('MISSING_FILE', url);
    }
  }
  if (url === OFFLINE_CLIENT_URL && build !== null && !containsClientBuild(await response.clone().text(), build))
    throw failure('MISSING_FILE', url);
  if (pathname.endsWith('.wasm')) {
    const bytes = new Uint8Array(await response.clone().arrayBuffer());
    if (bytes.length < 8 || bytes[0] !== 0 || bytes[1] !== 97 || bytes[2] !== 115 || bytes[3] !== 109) throw failure('MISSING_FILE', url);
  }
  if (pathname.endsWith('.traineddata') && !(await response.clone().arrayBuffer()).byteLength) throw failure('MISSING_FILE', url);
  return response;
}

function containsClientBuild(source, build) {
  return source.includes("const BUILD = '" + build + "';");
}

function ocrCacheKey(url) {
  const key = new URL(url);
  key.searchParams.set('sha256', OCR_METADATA.get(url).sha256);
  return key.href;
}

async function validateOCR(response, url) {
  const metadata = OCR_METADATA.get(url);
  if (!metadata) throw failure('MISSING_FILE', url);
  await validate(response, url);
  // One file at a time bounds peak memory, including during legacy-cache migration.
  const bytes = await response.clone().arrayBuffer();
  if (bytes.byteLength !== metadata.bytes) throw failure('MISSING_FILE', url);
  if (typeof crypto === 'undefined' || !crypto.subtle) throw failure('STORAGE', url);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  const hash = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
  if (hash !== metadata.sha256) throw failure('MISSING_FILE', url);
  return response;
}

async function legacyCacheNames() {
  return (await caches.keys()).filter(name => name.startsWith(CACHE_PREFIX)
    && (!name.includes('-scope-') || name.endsWith(SCOPE_SUFFIX))).reverse();
}

async function savedOCRResponse(url) {
  let saved;
  try {
    const cache = await existingCache(OCR_CACHE);
    if (cache) saved = await cache.match(ocrCacheKey(url));
  } catch (_) { /* Keep valid legacy/online resources usable when the durable cache is blocked. */ }
  if (saved) {
    try { return await validateOCR(saved, url); } catch (_) { /* Try a valid legacy copy. */ }
  }
  let names;
  try { names = await legacyCacheNames(); } catch (_) { return null; }
  for (const name of names) {
    let previous;
    try { const legacy = await caches.open(name); previous = await legacy.match(url); } catch (_) { continue; }
    if (!previous) continue;
    try { return await validateOCR(previous, url); } catch (_) { /* Wrong content never crosses an OCR version. */ }
  }
  return null;
}

async function verifyOCRSet() {
  const missing = [];
  for (const url of OCR_URLS) if (!(await savedOCRResponse(url))) missing.push(url);
  // Readiness follows actual verified files; a marker from an old app cannot prove completeness.
  return { ready: missing.length === 0, missing, version: VERSION, total: OCR_URLS.length, kind: 'ocr' };
}

async function verifySet(kind) {
  if (kind === 'ocr') return verifyOCRSet();
  const cache = await existingCache(CACHE);
  const urls = kind === 'ocr' ? OCR_URLS : URLS;
  const marker = kind === 'ocr' ? OCR_READY_URL : CORE_READY_URL;
  const missing = [];
  for (const url of urls) if (!cache || !(await cache.match(url))) missing.push(url);
  try {
    const savedMarker = cache && await cache.match(marker);
    if (!savedMarker) throw new Error();
    const data = await savedMarker.json();
    if (data.version !== VERSION || data.kind !== kind || data.total !== urls.length) throw new Error();
  } catch (_) { missing.push(marker); }
  return { ready: missing.length === 0, missing, version: VERSION, total: urls.length, kind };
}
function verifyOffline() { return verifySet('core'); }
function verifyOCROffline() { return verifySet('ocr'); }

async function existingCache(name) {
  return (await caches.keys()).includes(name) ? caches.open(name) : null;
}

async function markReady(cache, kind, total) {
  const url = kind === 'ocr' ? OCR_READY_URL : CORE_READY_URL;
  try {
    await cache.put(url, new Response(JSON.stringify({ version: VERSION, kind, total }), { headers: { 'Content-Type': 'application/json' } }));
  } catch (_) { throw failure('STORAGE'); }
}

async function prepareOffline(report = () => {}) {
  let done = 0;
  // Validate the small app shell completely before replacing saved files.
  const responses = await Promise.all(URLS.map(async url => {
    const build = url === OFFLINE_CLIENT_URL || url === APP_URL ? VERSION : null;
    const response = await validate(await fetchWithTimeout(url), url, build);
    report({ type: 'PROGRESS', done: ++done, total: URLS.length, kind: 'core', version: VERSION });
    return response;
  }));
  const cache = await caches.open(CACHE);
  try { await Promise.all(URLS.map((url, i) => cache.put(url, responses[i]))); }
  catch (_) { throw failure('STORAGE'); }
  await markReady(cache, 'core', URLS.length);
  const result = await verifyOffline();
  if (!result.ready) throw failure('STORAGE');
  // Migration/cleanup writes only follow an authorized app preparation.
  await removeOlderScopedCaches();
  return result;
}

async function prepareOCROffline(report = () => {}) {
  let cache;
  try { cache = await caches.open(OCR_CACHE); } catch (_) { throw failure('STORAGE'); }
  let done = 0;
  // Reuse independently verified content, regardless of the application version.
  for (const url of OCR_URLS) {
    const key = ocrCacheKey(url);
    let saved = await cache.match(key), valid = false;
    if (saved) try { await validateOCR(saved, url); valid = true; } catch (_) { /* Repair only this file. */ }
    if (!valid) {
      const response = await savedOCRResponse(url) || await validateOCR(await fetchWithTimeout(url, 90000), url);
      try { await cache.put(key, response); }
      catch (_) { throw failure('STORAGE'); }
    }
    report({ type: 'PROGRESS', done: ++done, total: OCR_URLS.length, kind: 'ocr', version: VERSION });
  }
  const result = await verifyOCROffline();
  if (!result.ready) throw failure('STORAGE');
  return result;
}

async function preserveLegacyOCR(cache) {
  // Never discard an old app cache until every OCR file it contains has a durable,
  // checksum-verified copy. Changed/unknown files and storage failures retain that cache.
  let durable;
  try { durable = await caches.open(OCR_CACHE); } catch (_) { return false; }
  for (const url of OCR_URLS) {
    const previous = await cache.match(url);
    if (!previous) continue;
    try {
      await validateOCR(previous, url);
      const key = ocrCacheKey(url), saved = await durable.match(key);
      let valid = false;
      if (saved) try { await validateOCR(saved, url); valid = true; } catch (_) { /* Replace damaged copy. */ }
      if (!valid) {
        await durable.put(key, previous);
        const stored = await durable.match(key);
        if (!stored) return false;
        await validateOCR(stored, url);
      }
    } catch (_) { return false; }
  }
  if (typeof cache.keys !== 'function') return false;
  const requests = await cache.keys();
  return requests.every(request => KNOWN_URLS.includes(new URL(request.url || request, SCOPE).href));
}

async function previousSavedResponse(key, build) {
  const names = (await caches.keys()).filter(name => name.startsWith(CACHE_PREFIX) && name !== CACHE).reverse();
  for (const name of names) {
    const cache = await caches.open(name);
    const saved = await cache.match(key);
    if (!saved) continue;
    try { return await validate(saved, key, build); } catch (_) { /* Try another previously valid copy. */ }
  }
  return null;
}

async function removeOlderScopedCaches() {
  const names = await caches.keys();
  for (const name of names) {
    if (!name.startsWith(CACHE_PREFIX) || name === CACHE) continue;
    if (name.includes('-scope-')) {
      if (name.endsWith(SCOPE_SUFFIX)) {
        const cache = await caches.open(name);
        if (await preserveLegacyOCR(cache)) await caches.delete(name);
      }
      continue;
    }
    // Legacy versions shared a cache name across folders. Retain mixed caches.
    const cache = await caches.open(name);
    if (!(await cache.match(APP_URL)) || typeof cache.keys !== 'function') continue;
    const requests = await cache.keys();
    if (requests.length && requests.every(request => KNOWN_URLS.includes(new URL(request.url || request, SCOPE).href))
      && await preserveLegacyOCR(cache)) await caches.delete(name);
  }
}

self.addEventListener('install', event => {
  // Registration and updates alone never create or populate offline caches.
  event.waitUntil(self.skipWaiting());
});
self.addEventListener('activate', event => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('message', event => {
  const type = event.data && event.data.type;
  if (!['VERIFY_OFFLINE', 'PREPARE_OFFLINE', 'VERIFY_OCR_OFFLINE', 'PREPARE_OCR_OFFLINE'].includes(type)) return;
  const port = event.ports && event.ports[0];
  if (!port) return;
  event.waitUntil((async () => {
    const isOCR = type.includes('OCR');
    const verify = isOCR ? verifyOCROffline : verifyOffline;
    const prepare = isOCR ? prepareOCROffline : prepareOffline;
    try {
      if (type.startsWith('PREPARE_') && event.data.appInstalled !== true) throw failure('APP_REQUIRED');
      const result = type.startsWith('PREPARE_') ? await prepare(progress => port.postMessage(progress)) : await verify();
      port.postMessage({ type: 'RESULT', ok: true, ...result });
    } catch (error) {
      const saved = await verify().catch(() => ({ ready: false }));
      port.postMessage({ type: 'RESULT', ok: false, ready: saved.ready, code: error.code || 'NETWORK', version: VERSION, kind: isOCR ? 'ocr' : 'core' });
    }
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || !isInScope(url)) return;
  const isAppPage = url.pathname === SCOPE.pathname || url.pathname === new URL(APP_URL).pathname;
  const coreAsset = URLS.find(item => new URL(item).pathname === url.pathname);
  const ocrAsset = OCR_URLS.find(item => new URL(item).pathname === url.pathname);
  const download = url.pathname === new URL(DOWNLOAD_URL).pathname ? DOWNLOAD_URL : null;
  if (!isAppPage && !coreAsset && !ocrAsset && !download) return;
  event.respondWith((async () => {
    if (ocrAsset) {
      const saved = await savedOCRResponse(ocrAsset);
      if (saved) return saved;
      try {
        // Ordinary requests, including worker requests, remain read-only.
        return await validateOCR(await fetchWithTimeout(request.url, 90000), ocrAsset);
      } catch (_) {
        return new Response('Die Fotoerkennung ist noch nicht offline gespeichert. Öffne die Website mit Internet und speichere die Fotoerkennung im Bereich Eigene Vokabeln.', {
          status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' }
        });
      }
    }
    const cache = await existingCache(CACHE);
    const key = isAppPage ? APP_URL : coreAsset || ocrAsset || download;
    const build = key === OFFLINE_CLIENT_URL ? url.searchParams.get('v') : null;
    let saved = cache && await cache.match(key);
    if (saved && build !== null) saved = await validate(saved, key, build).catch(() => null);
    if (!isAppPage && saved) return saved;
    try {
      const response = await validate(await fetchWithTimeout(request.url, isAppPage ? 3500 : ocrAsset ? 90000 : 15000), key, build);
      return response;
    } catch (_) {
      if (saved) return saved;
      // A failed new app update must keep the previous valid app shell usable.
      const previous = await previousSavedResponse(key, build);
      if (previous) return previous;
      return new Response(ocrAsset
        ? 'Die Fotoerkennung ist noch nicht offline gespeichert. Öffne die Website mit Internet und speichere die Fotoerkennung im Bereich Eigene Vokabeln.'
        : 'Die Offline-Version ist noch nicht gespeichert. Öffne die Website einmal mit Internet und wähle in den Einstellungen „Offline speichern“.', {
        status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' }
      });
    }
  })());
});
