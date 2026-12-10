'use strict';
const assert = require('node:assert/strict');
let passed = 0;
function pass(name) { passed += 1; process.stdout.write('PASS ' + name + '\n'); }

const { harness } = require('./service-worker-harness.cjs');

(async () => {
  const browser = harness();
  await browser.dispatch('install'); await browser.dispatch('activate');
  assert.equal(browser.state.requests.length, 0); assert.equal(browser.stores.size, 0);
  for (const file of ['index.html', 'offline-app.js', 'ocr/worker.min.js', 'ocr/lang/eng.traineddata', 'learnsth-offline.html']) assert.equal((await browser.fetchPath(file)).status, 200);
  assert.equal(browser.stores.size, 0, 'Browser fetches must not create even empty caches');
  const browserRequests = browser.state.requests.length;
  for (const type of ['PREPARE_OFFLINE', 'PREPARE_OCR_OFFLINE']) {
    const refused = await browser.message(type, false);
    assert.equal(refused.result.ok, false); assert.equal(refused.result.code, 'APP_REQUIRED');
  }
  assert.equal(browser.stores.size, 0); assert.equal(browser.state.requests.length, browserRequests);
  pass('Worker install, activation, ordinary browser fetches and denied preparation create no offline caches');
  const h = harness();
  assert.equal((await h.message('VERIFY_OFFLINE')).result.ready, false);
  assert.equal((await h.message('VERIFY_OCR_OFFLINE')).result.ready, false);
  assert.equal(h.state.requests.length, 0);
  pass('Empty caches report core and OCR independently unready without downloads');

  await h.installApp();
  assert.equal((await h.message('VERIFY_OFFLINE')).result.ready, true);
  assert.equal((await h.message('VERIFY_OCR_OFFLINE')).result.ready, false);
  assert.equal(h.state.requests.length, 9);
  assert.ok(h.state.requests.every(request => !request.url.includes('/ocr/') && !request.url.includes('learnsth-offline.html')));
  assert.equal(h.cache().has(h.scope + 'learnsth-offline.html'), false);
  assert.equal(h.state.skipped, 1);
  pass('Authorized installed-app preparation saves only nine app assets, without preloading OCR or portable HTML');

  h.state.offline = true;
  for (const path of ['?opened=app', 'index.html?query=1', 'offline-app.js?v=20261007-v2-1-focus', 'icons/vokabeln-512.png']) assert.equal((await h.fetchPath(path)).status, 200);
  assert.equal((await h.fetchPath('ocr/tesseract.min.js')).status, 503);
  assert.equal((await h.fetchPath('learnsth-offline.html')).status, 503);
  assert.equal((await h.message('VERIFY_OFFLINE')).result.ready, true);
  pass('Core offline navigation works when optional OCR/downloads have never been saved');

  const paired = harness('/', 'paired-a');
  await paired.installApp();
  paired.state.contents.set('offline-app.js', "const BUILD = 'paired-b';");
  assert.match(await (await paired.fetchPath('offline-app.js?v=paired-b')).text(), /paired-b/, 'A cached loader must never override B from the network');
  paired.state.offline = true;
  assert.equal((await paired.fetchPath('offline-app.js?v=paired-b')).status, 503);
  const updating = harness('/', 'paired-b', paired.stores);
  updating.state.offline = true;
  assert.match(await (await updating.fetchPath('offline-app.js?v=paired-a')).text(), /paired-a/, 'An offline fallback shell still loads its matching previous script');
  updating.state.offline = false;
  updating.state.contents.set('index.html', '<html><section id="quizScreen"></section><script src="offline-app.js?v=paired-a"></script></html>');
  await assert.rejects(updating.installApp(), e => e.code === 'MISSING_FILE');
  assert.ok(updating.stores.has(paired.run('CACHE')), 'An incomplete update preserves the verified A cache');
  pass('Cached and network loaders must match their versioned URL, and mixed updates preserve the previous cache');

  h.state.offline = false;
  assert.equal((await h.fetchPath('learnsth-offline.html?download=1')).status, 200);
  assert.equal(h.cache().has(h.scope + 'learnsth-offline.html'), false);
  h.state.offline = true;
  assert.equal((await h.fetchPath('learnsth-offline.html')).status, 503);
  h.state.offline = false;
  pass('Downloading portable HTML does not create an additional durable service-worker copy');

  const prepared = await h.message('PREPARE_OCR_OFFLINE');
  assert.equal(prepared.result.ok, true); assert.equal(prepared.result.ready, true); assert.equal(prepared.result.kind, 'ocr');
  const progress = prepared.messages.filter(message => message.type === 'PROGRESS');
  assert.equal(progress.length, 10);
  assert.deepEqual(progress.map(message => message.done), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  assert.ok(progress.every(message => message.total === 10 && message.version === '20261007-v2-1-focus' && message.kind === 'ocr'));
  assert.equal((await h.message('VERIFY_OFFLINE')).result.ready, true);
  h.state.offline = true;
  for (const path of Array.from(h.run('OCR_FILES'))) assert.equal((await h.fetchPath(path + '?build=current')).status, 200);
  h.state.offline = false;
  pass('Explicit OCR save downloads engine, all six core assets and both languages with progress, then works offline');

  h.ocrCache().delete(h.ocrKey('ocr/lang/deu.traineddata'));
  assert.equal((await h.message('VERIFY_OCR_OFFLINE')).result.ready, false);
  assert.equal((await h.message('VERIFY_OFFLINE')).result.ready, true);
  h.state.missing = 'ocr/lang/deu.traineddata';
  const failedOCR = await h.message('PREPARE_OCR_OFFLINE');
  assert.equal(failedOCR.result.ok, false); assert.equal(failedOCR.result.code, 'MISSING_FILE'); assert.equal(failedOCR.result.ready, false);
  assert.equal((await h.message('VERIFY_OFFLINE')).result.ready, true);
  h.state.missing = null;
  await h.message('PREPARE_OCR_OFFLINE');
  pass('Missing OCR assets prevent OCR readiness while the normal app remains ready');

  const marker = h.run('OCR_READY_URL');
  h.cache().set(marker, new Response(JSON.stringify({ version: 'older-version', kind: 'ocr', total: 10 }), { headers: { 'Content-Type': 'application/json' } }));
  assert.equal((await h.message('VERIFY_OCR_OFFLINE')).result.ready, true);
  assert.equal((await h.message('VERIFY_OFFLINE')).result.ready, true);
  await h.message('PREPARE_OCR_OFFLINE');
  pass('An old app marker never invalidates complete content-verified OCR files');

  const coreBefore = Array.from(h.cache()).filter(([url]) => !url.includes('/ocr/') && url !== marker).map(([url]) => url);
  h.state.quota = true;
  const quota = await h.message('PREPARE_OCR_OFFLINE');
  assert.equal(quota.result.ok, true); assert.equal(quota.result.ready, true);
  assert.deepEqual(Array.from(h.cache()).filter(([url]) => !url.includes('/ocr/') && url !== marker).map(([url]) => url), coreBefore);
  assert.equal((await h.message('VERIFY_OFFLINE')).result.ready, true);
  h.state.quota = false;
  pass('A complete OCR copy is reused without writes even when cache storage is full');

  for (const kind of ['badMime', 'badWasm', 'emptyData']) {
    const broken = harness(); await broken.installApp();
    if (kind === 'badMime') broken.state.badMime = 'ocr/worker.min.js';
    else broken.state[kind] = true;
    const result = await broken.message('PREPARE_OCR_OFFLINE');
    assert.equal(result.result.ok, false); assert.equal(result.result.code, 'MISSING_FILE');
    assert.equal((await broken.message('VERIFY_OCR_OFFLINE')).result.ready, false);
    assert.equal((await broken.message('VERIFY_OFFLINE')).result.ready, true);
  }
  pass('OCR script MIME errors, invalid WASM and empty language data cannot produce readiness');

  const lazy = harness(); await lazy.installApp();
  const beforeLazy = lazy.state.requests.length;
  assert.equal((await lazy.fetchPath('ocr/tesseract.min.js?v=one')).status, 200);
  assert.equal(lazy.state.requests.length, beforeLazy + 1);
  lazy.state.offline = true;
  assert.equal((await lazy.fetchPath('ocr/tesseract.min.js?v=two')).status, 503);
  assert.equal(lazy.ocrCache(), undefined);
  assert.equal((await lazy.message('VERIFY_OCR_OFFLINE')).result.ready, false);
  assert.equal((await lazy.message('VERIFY_OFFLINE')).result.ready, true);
  pass('Ordinary OCR loading stays read-only; only explicit app preparation saves the full OCR bundle');

  const isolated = harness('/trainer/'); await isolated.installApp();
  const beforeIsolation = isolated.state.requests.length;
  for (const url of ['https://external.test/trainer/ocr/worker.min.js', 'https://example.test/ocr/worker.min.js', isolated.scope + 'ocr/unknown.js', isolated.scope + 'ocr/%2e%2e/%2e%2e/secret.js', isolated.scope + 'ocr/%2fsecret.js']) {
    assert.equal(await isolated.dispatch('fetch', { request: { method: 'GET', url } }), undefined);
  }
  assert.equal(await isolated.fetchPath('ocr/worker.min.js', 'POST'), undefined);
  assert.equal(isolated.state.requests.length, beforeIsolation);
  await isolated.message('PREPARE_OCR_OFFLINE');
  assert.ok(isolated.state.requests.every(request => request.url.startsWith(isolated.scope)));
  assert.ok(isolated.state.requests.every(request => request.options.credentials === 'same-origin' && !('body' in request.options)));
  pass('Scope/allowlist prevent cross-origin, outside-folder, unknown/traversal and photo POST interception');

  isolated.state.offline = true;
  assert.equal((await isolated.fetchPath('?app=1')).status, 200);
  assert.equal((await isolated.fetchPath('ocr/lang/eng.traineddata')).status, 200);
  pass('Core and OCR offline routes work from a nested deployment folder');

  const old = harness('/trainer/', 'old-build'); await old.installApp();
  const next = harness('/trainer/', 'new-build', old.stores);
  next.state.missing = 'icons/vokabeln-512.png';
  await assert.rejects(next.installApp(), error => error.code === 'MISSING_FILE');
  assert.equal((await next.message('VERIFY_OFFLINE')).result.ready, false);
  next.state.offline = true;
  const fallback = await next.fetchPath('?after=failed-update');
  assert.equal(fallback.status, 200); assert.match(await fallback.text(), /old-build/);
  assert.equal((await next.fetchPath('offline-app.js')).status, 200);
  assert.equal(old.stores.has(old.run('CACHE')), true);
  pass('A failed new installation retains and serves the previous scoped app shell');

  const legacy = new Map([[next.scope + 'index.html', new Response('<section id="quizScreen">legacy</section>', { headers: { 'Content-Type': 'text/html' } })]]);
  old.stores.set('learnnovas-vokabeln-legacy', legacy);
  old.stores.set('unrelated-cache', new Map());
  const other = harness('/other/', 'other-build', old.stores); await other.installApp();
  const otherCache = other.run('CACHE');
  const complete = harness('/trainer/', 'complete-build', old.stores); await complete.installApp(); await complete.dispatch('activate');
  assert.equal(old.stores.has(old.run('CACHE')), false);
  assert.equal(old.stores.has('learnnovas-vokabeln-legacy'), false);
  assert.equal(old.stores.has(otherCache), true);
  assert.equal(old.stores.has('unrelated-cache'), true);
  assert.equal(complete.state.claimed, 1);
  pass('Authorized app preparation cleans only its folder’s old caches; activation itself remains read-only');

  const brokenCore = harness(); brokenCore.state.badHtml = true;
  await assert.rejects(brokenCore.installApp(), error => error.code === 'MISSING_FILE');
  const fullDisk = harness(); fullDisk.state.quota = true;
  await assert.rejects(fullDisk.installApp(), error => error.code === 'STORAGE');
  assert.equal((await fullDisk.message('VERIFY_OFFLINE')).result.ready, false);
  assert.equal(fullDisk.state.skipped, 1);
  pass('Invalid core pages and cache quota failures never report an installed app ready offline');

  h.state.missing = 'icons/vokabeln-512.png';
  const failedUpdate = await h.message('PREPARE_OFFLINE');
  assert.equal(failedUpdate.result.ok, false); assert.equal(failedUpdate.result.ready, true);
  h.state.missing = null; h.cache().delete(h.scope + 'icons/vokabeln-192.png');
  assert.equal((await h.message('VERIFY_OFFLINE')).result.ready, false);
  const repaired = await h.message('PREPARE_OFFLINE');
  assert.equal(repaired.result.ready, true); assert.equal(repaired.messages.filter(message => message.type === 'PROGRESS').length, 9);
  pass('Normal explicit saving retains a prior complete copy on failure and repairs eviction');

  const timers = new Map();
  let nextTimer = 0;
  const clockWorker = harness('/', 'virtual-time-build', undefined, { timers: {
    setTimeout(fn, delay) { const id = ++nextTimer; timers.set(id, { fn, delay }); return id; },
    clearTimeout(id) { timers.delete(id); }
  } });
  await clockWorker.installApp();
  assert.equal(timers.size, 0);
  clockWorker.state.hang = true;
  let settled = false;
  const slowNavigation = clockWorker.fetchPath('?slow=1').then(response => { settled = true; return response; });
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(settled, false, 'No fallback before the scheduled timeout');
  assert.deepEqual([...timers.values()].map(timer => timer.delay), [3500]);
  const request = clockWorker.state.requests.at(-1);
  assert.equal(request.options.signal.aborted, false);
  const watchdog = [...timers.values()][0];
  watchdog.fn();
  const saved = await slowNavigation;
  assert.equal(saved.status, 200);
  assert.match(await saved.text(), /virtual-time-build/);
  assert.equal(request.options.signal.aborted, true);
  assert.equal(timers.size, 0, 'The request clears its timer after falling back');
  pass('A stalled navigation falls back to the saved page after the existing 3.5-second timeout');

  clockWorker.state.hang = false;
  clockWorker.state.contents.set('index.html', '<html><section id="quizScreen">live only</section></html>');
  const cacheKeys = [...clockWorker.cache().keys()].sort();
  for (const offline of [true, false, true, false, true]) {
    clockWorker.state.offline = offline;
    const response = await clockWorker.fetchPath('?network=toggle');
    assert.equal(response.status, 200);
    assert.match(await response.text(), offline ? /virtual-time-build/ : /live only/);
    assert.deepEqual([...clockWorker.cache().keys()].sort(), cacheKeys);
    assert.equal((await clockWorker.message('VERIFY_OFFLINE')).result.ready, true);
    assert.equal(timers.size, 0);
  }
  pass('Repeated offline and online navigations never overwrite the verified offline shell');
  process.stdout.write(passed + ' custom offline checks passed (mocked browser Cache/Service Worker APIs).\n');
})().catch(error => { console.error(error); process.exitCode = 1; });
