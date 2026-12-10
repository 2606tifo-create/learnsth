"use strict";
const assert = require("node:assert/strict");
const { createPrivacyConsent } = require("./privacy-consent.js");
const { inspectSource, validateCatalog } = require("./privacy-audit.cjs");

const entry = { id: "synthetic-purpose", mode: "optional", scope: "scope-a" };
function fixture(initial = null, entries = [entry], blocked = false, session = new Map()) {
  let stored = initial, fail = blocked;
  const events = [];
  const consent = createPrivacyConsent(entries, {
    "synthetic-purpose": {
      start(signal) { events.push("start"); signal.addEventListener("abort", () => events.push("abort")); },
      clear() { events.push("clear"); }
    },
    "another-purpose": { start() { events.push("another"); }, clear() {} }
  }, () => ({
    getItem() { if (fail) throw Error("blocked"); return stored; },
    setItem(_, value) { if (fail) throw Error("blocked"); stored = value; },
    removeItem() { if (fail) throw Error("blocked"); stored = null; }
  }), () => ({ getItem: key => session.get(key), setItem: (key, value) => session.set(key, value), removeItem: key => session.delete(key) }));
  return { consent, events, stored: () => stored, session, block: () => { fail = true; } };
}
async function run() {
  const guest = fixture(null, []);
  await guest.consent.reload();
  assert.equal(guest.consent.needsChoice(), false);
  assert.equal(guest.stored(), null);
  const optional = fixture();
  await optional.consent.reload();
  assert.equal(optional.consent.needsChoice(), true);
  assert.deepEqual(optional.events, []);
  assert.equal(await optional.consent.choose([]), true);
  assert.equal(optional.consent.needsChoice(), false);
  assert.equal(fixture(optional.stored()).consent.offered.length, 1);
  assert.deepEqual(optional.events, []);
  assert.equal(await optional.consent.choose([entry.id]), true);
  assert.deepEqual(optional.events, ["start"]);
  const samePurpose = fixture(optional.stored());
  await samePurpose.consent.reload();
  assert.equal(samePurpose.consent.needsChoice(), false);
  assert.deepEqual(samePurpose.events, ["start"]);
  const changedPurpose = fixture(optional.stored(), [{ ...entry, scope: "scope-b" }]);
  await changedPurpose.consent.reload();
  assert.equal(changedPurpose.consent.needsChoice(), true);
  assert.deepEqual(changedPurpose.events, ["clear"]);
  assert.equal(await optional.consent.choose([]), true);
  assert.deepEqual(optional.events, ["start", "abort", "clear"]);
  const afterRevocation = fixture(optional.stored());
  await afterRevocation.consent.reload();
  assert.deepEqual(afterRevocation.events, []);
  const blocked = fixture(null, [entry], true);
  await blocked.consent.reload();
  assert.equal(await blocked.consent.choose([entry.id]), false);
  assert.deepEqual(blocked.events, []);
  const pending = fixture(null, [{ ...entry, mode: "pending" }]);
  await pending.consent.reload();
  assert.equal(pending.consent.needsChoice(), false);
  assert.equal(await pending.consent.choose([entry.id]), false);
  assert.deepEqual(pending.events, []);
  const allowed = fixture(samePurpose.stored());
  await allowed.consent.reload();
  allowed.block();
  assert.equal(await allowed.consent.choose([]), false);
  assert.deepEqual(allowed.events, ["start", "abort", "clear"]);
  const restartedAfterBlockedRevocation = fixture(allowed.stored(), [entry], false, allowed.session);
  await restartedAfterBlockedRevocation.consent.reload();
  assert.equal(restartedAfterBlockedRevocation.consent.allows(entry.id), false);
  assert.deepEqual(restartedAfterBlockedRevocation.events, ["clear"]);
  for (const [file, code] of [
    ["feature.js", 'document.cookie = "test=1"'],
    ["feature.js", 'localStorage.setItem("new-key", "value")'],
    ["feature.js", 'sessionStorage["setItem"]("tab-key", "value")'],
    ["feature.js", 'indexedDB.open("new-db")'],
    ["feature.js", 'window.fetch("https://example.test/");'],
    ["feature.js", 'navigator.sendBeacon("/test", payload);'],
    ["feature.html", '<script src="//example.test/script.js"></script>']
  ]) assert.ok(inspectSource(file, code).signals.length, code);
  assert.equal(inspectSource("math.js", "const value = 2+3;").signals.length, 0);
  assert.notEqual(inspectSource("feature.js", 'sessionStorage.setItem("tab-a", data)').hash,
    inspectSource("feature.js", 'sessionStorage.setItem("tab-b", data)').hash);
  assert.throws(() => validateCatalog([{ id: "unknown", mode: "essential" }]), /unknown/);
  const { auditPrivacy, readCatalog } = require("./privacy-audit.cjs");
  const fs = require("node:fs"), path = require("node:path");
  const { createTestWorkspace } = require("./test-workspace.cjs");
  const { createApp } = require("./dom-harness.cjs");
  const root = process.cwd(), catalog = readCatalog(root);
  assert.equal(auditPrivacy(root).length, catalog.entries.length);
  const fixtureDir = createTestWorkspace("privacy");
  for (const [label, payload] of [
    ["cookie", '<script>document.cookie = "unknown=1"</script>'],
    ["external", '<script src="https://example.test/unknown.js"></script>']
  ]) {
    const file = path.join(fixtureDir, label + ".html");
    fs.writeFileSync(file, fs.readFileSync("work/v30/baseline.html", "utf8") + payload);
    assert.throws(() => auditPrivacy(root, { templatePath: file }), /Ungeklärte Datenschutzänderung/);
  }
  const expanded = fixture(samePurpose.stored(), [entry, { ...entry, id: "another-purpose" }]);
  await expanded.consent.reload();
  assert.equal(expanded.consent.needsChoice(), true, "A new independent purpose needs its own decision");
  assert.equal(expanded.consent.allows(entry.id), true);
  assert.equal(expanded.consent.allows("another-purpose"), false);
  assert.deepEqual(expanded.events, ["start"]);
  const unbound = fixture(null, [{ ...entry, id: "unbound" }]);
  await unbound.consent.reload();
  assert.equal(unbound.consent.needsChoice(), false, "Unbound services must not be offered");
  const app = createApp(fs.readFileSync("outputs/index.html", "utf8"));
  assert.equal(app.get("privacyBanner").hidden, true, "No live optional integrations and no first-visit banner");
  assert.equal(app.get("privacyOptions").hidden, true);
  assert.equal(app.stored.has("learnsth-privacy-choices-v1"), false);
  app.get("privacySettings").open = true;
  await app.get("privacySettings").dispatch("toggle");
  assert.equal(app.get("privacyInventory").querySelectorAll(".privacy-entry").length, catalog.entries.length);
  await app.get("privacySettings").dispatch("toggle");
  assert.equal(app.get("privacyInventory").querySelectorAll(".privacy-entry").length, catalog.entries.length);
  const offline = fs.readFileSync("outputs/learnsth-offline.html", "utf8");
  assert.ok(offline.includes('id="privacyConsentRuntime"') && offline.includes('id="privacySettings"'));

  console.log("PASS Privacy consent: offline/local decisions, no default opt-in, scope changes, revocation, storage failures, pending services and source detection");
}
run().catch(error => { console.error(error); process.exitCode = 1; });
