"use strict";
const fs = require("node:fs"), assert = require("node:assert/strict");
const JSZip = require("../v30/build-dependencies.cjs").loadTool("jszip");
const { harness } = require("./service-worker-harness.cjs");
const { ocrCacheAssets } = require("../v30/build-assembly.cjs");

async function run() {
  const backup = await JSZip.loadAsync(fs.readFileSync("work/v30/fixtures/archive-compatibility.zip"), { checkCRC32: true });
  const legacyCode = await backup.file("work/custom/sw-custom.js").async("string");
  let count = 0;
  async function check(name, action) { await action(); count++; console.log("PASS " + name); }
  const ocrRequests = h => h.state.requests.filter(request => new URL(request.url).pathname.includes("/ocr/"));
  async function prepare(h) {
    const result = await h.message("PREPARE_OCR_OFFLINE");
    assert.equal(result.result.ok, true); assert.equal(result.result.ready, true);
    assert.equal(result.messages.filter(item => item.type === "PROGRESS").length, 10);
    return result;
  }
  async function legacy(prefix = "/") {
    const old = harness(prefix, "legacy-before-cache-fix", undefined, { code: legacyCode });
    await old.dispatch("install"); await prepare(old);
    return old;
  }
  async function modern(prefix = "/") {
    const h = harness(prefix, "content-cache-first"); await h.installApp(); await prepare(h);
    return h;
  }

  await check("The exact previous worker reproduces losing saved OCR during a normal version update", async () => {
    const old = await legacy(), next = harness("/", "legacy-second-build", old.stores, { code: legacyCode });
    await next.dispatch("install"); await next.dispatch("activate");
    assert.equal(old.stores.has(old.run("CACHE")), false);
    next.state.offline = true;
    assert.equal((await next.message("VERIFY_OCR_OFFLINE")).result.ready, false);
    assert.equal((await next.fetchPath("ocr/worker.min.js")).status, 503);
  });
  await check("A complete legacy OCR cache migrates before deletion, with zero OCR downloads", async () => {
    const old = await legacy(), next = harness("/", "first-fixed-build", old.stores);
    await next.installApp(); await next.dispatch("activate");
    assert.equal(next.state.claimed, 1); assert.equal(next.ocrCache().size, 10);
    assert.equal(old.stores.has(old.run("CACHE")), false); assert.equal(ocrRequests(next).length, 0);
    next.state.offline = true;
    assert.equal((await next.message("VERIFY_OCR_OFFLINE")).result.ready, true);
    await prepare(next);
    for (const file of Array.from(next.run("OCR_FILES"))) assert.equal((await next.fetchPath(file + "?old=query")).status, 200);
    assert.equal(ocrRequests(next).length, 0);
  });
  await check("Repeated website-version updates retain the same ten OCR entries without redownloading", async () => {
    const first = await modern(); let current = first;
    const name = first.run("OCR_CACHE"), keys = Array.from(first.ocrCache().keys()).sort();
    for (const version of ["site-update-two", "site-update-three", "site-update-four"]) {
      const next = harness("/", version, current.stores); await next.installApp(); await next.dispatch("activate");
      assert.equal(next.run("OCR_CACHE"), name);
      assert.deepEqual(Array.from(next.ocrCache().keys()).sort(), keys);
      next.state.offline = true; await prepare(next);
      assert.equal((await next.message("VERIFY_OCR_OFFLINE")).result.version, version);
      assert.equal(ocrRequests(next).length, 0); current = next;
    }
  });
  await check("Changing just one language file downloads only that file and preserves the old revision", async () => {
    const old = await modern(), originalKey = old.ocrKey("ocr/lang/deu.traineddata");
    const next = harness("/", "one-language-update", old.stores, { contents: { "ocr/lang/deu.traineddata": new Uint8Array([8, 7, 6, 5]) } });
    await next.installApp(); await next.dispatch("activate");
    const before = await next.message("VERIFY_OCR_OFFLINE");
    assert.equal(before.result.ready, false);
    assert.deepEqual(Array.from(before.result.missing), [next.scope + "ocr/lang/deu.traineddata"]);
    await prepare(next);
    assert.deepEqual(ocrRequests(next).map(request => new URL(request.url).pathname), ["/ocr/lang/deu.traineddata"]);
    assert.equal(next.ocrCache().size, 11); assert.ok(next.ocrCache().has(originalKey));
    old.state.offline = true; next.state.offline = true;
    assert.deepEqual(Array.from(new Uint8Array(await (await old.fetchPath("ocr/lang/deu.traineddata")).arrayBuffer())), [1, 2, 3, 4]);
    assert.deepEqual(Array.from(new Uint8Array(await (await next.fetchPath("ocr/lang/deu.traineddata")).arrayBuffer())), [8, 7, 6, 5]);
  });
  await check("Eviction repairs only the missing file, without reloading the rest of the OCR bundle", async () => {
    const h = await modern(); h.state.requests.length = 0;
    h.ocrCache().delete(h.ocrKey("ocr/lang/eng.traineddata"));
    assert.equal((await h.message("VERIFY_OCR_OFFLINE")).result.ready, false);
    await prepare(h);
    assert.deepEqual(ocrRequests(h).map(request => new URL(request.url).pathname), ["/ocr/lang/eng.traineddata"]);
  });
  await check("A same-size corrupted cached script fails its checksum and is repaired individually", async () => {
    const h = await modern(), key = h.ocrKey("ocr/worker.min.js");
    const original = new Uint8Array(await h.ocrCache().get(key).clone().arrayBuffer()), changed = original.slice();
    changed[10] ^= 1;
    h.ocrCache().set(key, new Response(changed, { headers: { "Content-Type": "application/javascript" } }));
    assert.equal((await h.message("VERIFY_OCR_OFFLINE")).result.ready, false);
    h.state.offline = true; assert.equal((await h.fetchPath("ocr/worker.min.js")).status, 503);
    h.state.offline = false; h.state.requests.length = 0; await prepare(h);
    assert.deepEqual(ocrRequests(h).map(request => new URL(request.url).pathname), ["/ocr/worker.min.js"]);
    assert.deepEqual(new Uint8Array(await h.ocrCache().get(key).clone().arrayBuffer()), original);
  });
  await check("Partial legacy OCR migrates only existing files and never triggers an automatic full download", async () => {
    const old = harness("/", "legacy-partial", undefined, { code: legacyCode }); await old.dispatch("install");
    assert.equal((await old.fetchPath("ocr/worker.min.js")).status, 200);
    const next = harness("/", "fixed-partial", old.stores); await next.installApp(); await next.dispatch("activate");
    assert.equal(next.ocrCache().size, 1); assert.equal(ocrRequests(next).length, 0);
    assert.equal((await next.message("VERIFY_OCR_OFFLINE")).result.ready, false);
    await prepare(next);
    assert.equal(ocrRequests(next).length, 9);
    assert.ok(ocrRequests(next).every(request => !request.url.endsWith("ocr/worker.min.js")));
  });
  await check("Full cache storage retains the complete legacy cache and serves OCR offline after activation", async () => {
    const old = await legacy(), name = old.run("CACHE");
    const next = harness("/", "fixed-quota", old.stores); next.state.ocrQuota = true; await next.installApp();
    next.state.quota = true; await next.dispatch("activate"); next.state.offline = true;
    assert.ok(next.stores.has(name)); assert.equal(next.state.claimed, 1);
    assert.equal((await next.message("VERIFY_OCR_OFFLINE")).result.ready, true);
    for (const file of Array.from(next.run("OCR_FILES"))) assert.equal((await next.fetchPath(file)).status, 200);
    assert.equal(ocrRequests(next).length, 0);
    const result = await next.message("PREPARE_OCR_OFFLINE");
    assert.equal(result.result.ok, false); assert.equal(result.result.code, "STORAGE"); assert.equal(result.result.ready, true);
    assert.ok(next.stores.has(name));
  });
  await check("A partially failed migration retains its source; a later update finishes without downloads", async () => {
    const old = await legacy(), name = old.run("CACHE"), next = harness("/", "fixed-partial-quota", old.stores);
    next.state.failOCRPut = "deu.traineddata"; await next.installApp(); await next.dispatch("activate");
    assert.equal(next.ocrCache().size, 9); assert.ok(next.stores.has(name));
    next.state.offline = true; assert.equal((await next.message("VERIFY_OCR_OFFLINE")).result.ready, true);
    const later = harness("/", "fixed-after-quota", next.stores); await later.installApp(); await later.dispatch("activate");
    assert.equal(later.ocrCache().size, 10); assert.equal(later.stores.has(name), false);
    assert.equal(ocrRequests(later).length, 0); later.state.offline = true; await prepare(later);
  });
  await check("Blocked durable cache storage preserves legacy copies and gives an explicit storage result", async () => {
    const old = await legacy(), next = harness("/", "fixed-blocked-cache", old.stores);
    next.state.denyOCROpen = true; await next.installApp(); await next.dispatch("activate");
    assert.ok(next.stores.has(old.run("CACHE"))); next.state.offline = true;
    assert.equal((await next.message("VERIFY_OCR_OFFLINE")).result.ready, true);
    assert.equal((await next.fetchPath("ocr/worker.min.js")).status, 200);
    const result = await next.message("PREPARE_OCR_OFFLINE");
    assert.equal(result.result.ok, false); assert.equal(result.result.code, "STORAGE"); assert.equal(result.result.ready, true);
  });
  await check("Incorrect legacy content is retained, never trusted, and only its current replacement is fetched", async () => {
    const old = await legacy(), badURL = old.scope + "ocr/lang/deu.traineddata";
    old.cache().set(badURL, new Response(new Uint8Array([9, 9, 9, 9]), { headers: { "Content-Type": "application/octet-stream" } }));
    const next = harness("/", "fixed-wrong-legacy", old.stores); await next.installApp(); await next.dispatch("activate");
    assert.ok(next.stores.has(old.run("CACHE"))); assert.equal((await next.message("VERIFY_OCR_OFFLINE")).result.ready, false);
    await prepare(next);
    assert.deepEqual(ocrRequests(next).map(request => new URL(request.url).pathname), ["/ocr/lang/deu.traineddata"]);
    assert.ok(next.stores.has(old.run("CACHE")), "Unknown old content remains available for its previous version");
  });
  await check("Unknown legacy entries, other app folders and unrelated caches are preserved", async () => {
    const old = await legacy("/trainer/"), other = await modern("/other/");
    for (const [name, cache] of other.stores) old.stores.set(name, cache);
    old.stores.set("unrelated-cache", new Map([["https://example.test/private", new Response("keep")]]));
    old.cache().set(old.scope + "ocr/unknown-version.js", new Response("keep"));
    const next = harness("/trainer/", "fixed-isolated", old.stores); await next.installApp(); await next.dispatch("activate");
    assert.ok(next.stores.has(old.run("CACHE"))); assert.ok(next.stores.has(other.run("OCR_CACHE")));
    assert.ok(next.stores.has(other.run("CACHE"))); assert.ok(next.stores.has("unrelated-cache"));
    assert.equal(await next.fetchPath("https://example.test/other/ocr/worker.min.js"), undefined);
    assert.equal((await next.message("VERIFY_OCR_OFFLINE")).result.ready, true);
    assert.equal(ocrRequests(next).length, 0);
  });
  await check("Mixed unscoped legacy caches remain intact and same-folder OCR works offline", async () => {
    const old = await legacy("/trainer/"), original = old.cache();
    old.stores.delete(old.run("CACHE")); old.stores.set("learnnovas-vokabeln-legacy-mixed", original);
    original.set("https://example.test/other/index.html", new Response("keep-other-app"));
    const next = harness("/trainer/", "fixed-mixed-legacy", old.stores); await next.installApp(); await next.dispatch("activate");
    assert.ok(next.stores.has("learnnovas-vokabeln-legacy-mixed"));
    next.state.offline = true; await prepare(next); assert.equal(ocrRequests(next).length, 0);
    assert.ok(original.has("https://example.test/other/index.html"));
  });
  await check("A failed application update cannot remove previously saved OCR or the old app shell", async () => {
    const old = await legacy(), next = harness("/", "failed-core-update", old.stores);
    next.state.missing = "icons/vokabeln-512.png";
    await assert.rejects(next.installApp(), error => error.code === "MISSING_FILE");
    assert.equal(next.state.skipped, 1); assert.ok(next.stores.has(old.run("CACHE")));
    next.state.offline = true;
    assert.equal((await next.fetchPath("ocr/worker.min.js")).status, 200);
    assert.equal((await next.fetchPath("?fallback")).status, 200);
  });
  await check("An old readiness marker never substitutes for evicted or incorrectly sized OCR files", async () => {
    const h = await modern();
    h.cache().set(h.run("OCR_READY_URL"), new Response(JSON.stringify({ version: "old", kind: "ocr", total: 10 })));
    h.ocrCache().set(h.ocrKey("ocr/lang/eng.traineddata"), new Response(new Uint8Array([1, 2, 3]), { headers: { "Content-Type": "application/octet-stream" } }));
    assert.equal((await h.message("VERIFY_OCR_OFFLINE")).result.ready, false);
    assert.equal((await h.message("VERIFY_OFFLINE")).result.ready, true);
  });
  await check("Valid online OCR remains usable when durable cache access or writes are blocked", async () => {
    for (const denial of ["denyOCROpen", "quota"]) {
      const h = harness(); await h.installApp(); h.state[denial] = true;
      assert.equal((await h.fetchPath("ocr/worker.min.js")).status, 200);
      assert.equal((await h.message("VERIFY_OCR_OFFLINE")).result.ready, false);
      assert.equal((await h.message("VERIFY_OFFLINE")).result.ready, true);
    }
  });
  await check("Query strings reuse canonical fingerprinted entries; photo uploads and unknown paths remain untouched", async () => {
    const h = await modern("/trainer/"); h.state.offline = true; h.state.requests.length = 0;
    assert.equal((await h.fetchPath("ocr/worker.min.js?cache=first")).status, 200);
    assert.equal((await h.fetchPath("ocr/worker.min.js?sha256=wrong&cache=second")).status, 200);
    assert.equal(await h.fetchPath("ocr/worker.min.js", "POST"), undefined);
    assert.equal(await h.fetchPath("ocr/unknown.js"), undefined);
    assert.equal(h.state.requests.length, 0);
  });
  await check("A changed same-size network file is rejected without saving it under the expected fingerprint", async () => {
    const h = harness(); await h.installApp();
    const path = "ocr/worker.min.js", bytes = Buffer.from("/* mocked locally hosted JavaScript: " + path + " */"); bytes[10] ^= 1;
    h.state.contents.set(path, bytes);
    assert.equal((await h.fetchPath(path)).status, 503);
    assert.equal(h.ocrCache(), undefined);
    const result = await h.message("PREPARE_OCR_OFFLINE");
    assert.equal(result.result.ok, false); assert.equal(result.result.code, "MISSING_FILE");
    assert.equal((await h.message("VERIFY_OFFLINE")).result.ready, true);
  });
  await check("All ten real packaged OCR files migrate with their production checksums and remain usable offline", async () => {
    const fingerprints = ocrCacheAssets(process.cwd());
    const contents = Object.fromEntries(Object.keys(fingerprints).map(file => [file.slice(2), fs.readFileSync("outputs/" + file.slice(2))]));
    const old = harness("/real-assets/", "legacy-real-files", undefined, { code: legacyCode, contents });
    await old.dispatch("install"); await prepare(old);
    const next = harness("/real-assets/", "fixed-real-files", old.stores, { fingerprints, contents });
    await next.installApp(); await next.dispatch("activate"); next.state.offline = true;
    assert.equal((await next.message("VERIFY_OCR_OFFLINE")).result.ready, true);
    for (const file of Object.keys(fingerprints)) {
      const response = await next.fetchPath(file);
      assert.equal(response.status, 200);
      assert.ok(Buffer.from(await response.arrayBuffer()).equals(contents[file.slice(2)]), file);
    }
    assert.equal(ocrRequests(next).length, 0);
    assert.equal(next.stores.has(old.run("CACHE")), false);
  });
  console.log("Completed " + count + " OCR content-cache/update/migration scenarios using isolated CacheStorage and real WebCrypto; no user browser storage accessed.");
}
if (require.main === module) run().catch(error => { console.error(error); process.exitCode = 1; });
