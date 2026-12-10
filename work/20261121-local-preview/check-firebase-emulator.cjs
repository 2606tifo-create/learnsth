"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { runInThisContext } = require("node:vm");
const { transformSync } = require("esbuild");
const { deleteApp } = require("firebase/app");
const { GoogleAuthProvider, signInWithCredential, signInAnonymously } = require("firebase/auth");
const { doc, collection, getDocFromServer, getDocsFromServer, setDoc, deleteDoc, terminate } = require("firebase/firestore");
const workspace = require("../v30/cloud-workspace.js");
const sync = require("../v30/cloud-sync.js");

const projectId = "demo-learnsth-local";
const host = "127.0.0.1";
const authPort = 60881;
const firestorePort = 60880;
const config = { projectId, apiKey: "demo-learnsth-local-key", authDomain: projectId + ".firebaseapp.com" };
const clients = [];
let assertions = 0;

function adapterSource({ exposeClients = false, browser = false } = {}) {
  const file = path.join(__dirname, "../v30/firebase-entry.js");
  let source = fs.readFileSync(file, "utf8");
  function replace(before, after) {
    assert.equal(source.split(before).length, 2, "Firebase adapter seam changed: " + before);
    source = source.replace(before, after);
  }
  source = 'import { connectAuthEmulator } from "firebase/auth";\nimport { connectFirestoreEmulator } from "firebase/firestore";\n' + source;
  replace('export function create(config) {', 'export function create(config, appName = "learnnovas-cloud") {\n'
    + '  if (locationGuard(config) !== true) throw Error("Local demo configuration required");');
  replace('initializeApp(config, "learnnovas-cloud")', 'initializeApp(config, appName)');
  replace('  const provider =', '  connectAuthEmulator(auth, "http://' + host + ':' + authPort + '", { disableWarnings: true });\n'
    + '  connectFirestoreEmulator(db, "' + host + '", ' + firestorePort + ');\n  const provider =');
  if (exposeClients) replace('  return {\n    login:', '  return { app, auth, db,\n    login:');
  if (browser) {
    source = 'import { signInWithCredential } from "firebase/auth";\n' + source;
    replace('login: () => signInWithPopup(auth, provider)', 'login: () => signInWithCredential(auth, GoogleAuthProvider.credential(localIdentity()))');
    source += `\nfunction localIdentity() {
      if (window.location.origin !== "http://localhost:60733") throw Error("Local fixture origin required");
      const id = new URLSearchParams(window.location.search).get("identity") === "b" ? "learnsth-browser-b" : "learnsth-browser-a";
      return JSON.stringify({ sub: id, email: id + "@example.test", email_verified: true });
    }\n`;
  }
  return source + '\nfunction locationGuard(config) { return config.projectId === ' + JSON.stringify(projectId)
    + ' && config.authDomain === ' + JSON.stringify(config.authDomain) + '; }\n';
}
function createAdapter() {
  const { code } = transformSync(adapterSource({ exposeClients: true }), { format: "cjs" });
  const module = { exports: {} };
  runInThisContext("(function (module, require) {" + code + "\n})")(module, require);
  return module.exports.create;
}
function engine(client, uid = client.auth.currentUser.uid, overrides) {
  return sync.create({ uid, transport: { ...client, ...overrides }, validate: workspace.validate, canonical: workspace.canonical });
}
function ref(client, uid, group, id) {
  return doc(client.db, "learnnovasUsers", uid, group, id);
}
async function denied(label, run) {
  await assert.rejects(run, { code: "permission-denied" }, label);
  assertions++;
  console.log("DENIED " + label);
}
async function step(label, run) {
  await run();
  assertions++;
  console.log("PASS " + label);
}
function credentials(id) {
  return GoogleAuthProvider.credential(JSON.stringify({ sub: id, email: id + "@example.test", email_verified: true }));
}
async function login(client, id) {
  const result = await signInWithCredential(client.auth, credentials(id));
  assert.equal((await result.user.getIdTokenResult()).signInProvider, "google.com");
  return result.user.uid;
}
async function probeEmulator(port, route, request = fetch) {
  const service = port === authPort ? "Authentication" : "Firestore";
  const label = "Lokaler " + service + "-Emulator auf " + host + ":" + port;
  let response;
  try {
    response = await request("http://" + host + ":" + port + route, { signal: AbortSignal.timeout(3500) });
  } catch (error) {
    throw new Error(label + " ist nicht erreichbar. Starte demo-learnsth-local.", { cause: error });
  }
  if (!response.ok) throw new Error(label + " antwortet mit HTTP " + response.status + ".");
}
async function main() {
  await probeEmulator(authPort, "/emulator/v1/projects/" + projectId + "/config");
  await probeEmulator(firestorePort, "/");
  const create = createAdapter();
  const make = name => {
    const client = create(config, name);
    clients.push(client);
    return client;
  };
  const a = make("test-a"), b = make("test-b"), guest = make("test-guest");
  let uidA, uidB;
  const namespace = "learnsth-test-" + crypto.randomUUID();
  await step("two synthetic Google provider sessions via Auth emulator", async () => {
    [uidA, uidB] = await Promise.all([login(a, namespace + "-a"), login(b, namespace + "-b")]);
    assert.notEqual(uidA, uidB);
    assert.equal(guest.auth.currentUser, null);
  });
  const key = "vokabelkarten-accent";
  const dataA = { [key]: "blue" }, dataB = { [key]: "orange" };
  const as = engine(a), bs = engine(b);
  let headA, headB;
  await step("both owners write and read private snapshots through actual app adapter", async () => {
    [headA, headB] = await Promise.all([as.push(dataA, null), bs.push(dataB, null)]);
    const restored = await Promise.all([as.pull(await as.readHead()), bs.pull(await bs.readHead())]);
    assert.deepEqual(restored.map(value => ({ ...value })), [dataA, dataB]);
  });
  const currentA = ref(a, uidA, "state", "current");
  const currentB = ref(b, uidB, "state", "current");
  const revA = ref(a, uidA, "revisions", headA.revision);
  const chunkId = (await getDocFromServer(revA)).data().chunks[0];
  const chunk = (await getDocFromServer(ref(a, uidA, "chunks", chunkId))).data();
  for (const [client, uid, label] of [[a, uidB, "A → B"], [b, uidA, "B → A"], [guest, uidA, "signed out → A"]]) {
    const theirs = ref(client, uid, "state", "current");
    await denied(label + " read head", () => getDocFromServer(theirs));
    await denied(label + " write chunk", () => setDoc(ref(client, uid, "chunks", chunkId), chunk));
    await denied(label + " replace head", () => setDoc(theirs, headA));
    await denied(label + " delete head", () => deleteDoc(theirs));
  }
  await denied("B → A read revision", () => getDocFromServer(ref(b, uidA, "revisions", headA.revision)));
  await denied("B → A read chunk", () => getDocFromServer(ref(b, uidA, "chunks", chunkId)));
  await denied("collection listing", () => getDocsFromServer(collection(a.db, "learnnovasUsers", uidA, "state")));
  await denied("unlisted owner path", () => getDocFromServer(ref(a, uidA, "state", "other")));
  await denied("invalid document shape", () => setDoc(ref(a, uidA, "revisions", "invalid"), { version: 1 }));
  await denied("extra chunk field", () => setDoc(ref(a, uidA, "chunks", "a".repeat(64)),
    { version: 1, sha256: "a".repeat(64), payload: "demo", extra: true }));
  await denied("immutable chunk modification", () => setDoc(ref(a, uidA, "chunks", chunkId), { ...chunk, payload: "different" }));
  await denied("missing revision cannot become current", () => setDoc(currentA,
    { version: 1, revision: "missing", previousRevision: headA.revision, sequence: 2 }));
  await step("permission failures preserve both stored heads and documents", async () => {
    assert.deepEqual((await getDocFromServer(currentA)).data(), headA);
    assert.deepEqual((await getDocFromServer(currentB)).data(), headB);
    assert.deepEqual((await getDocFromServer(ref(a, uidA, "chunks", chunkId))).data(), chunk);
  });
  await step("missing and corrupt stored blocks are rejected without changing the current head", async () => {
    const digest = await sync.hash("expected");
    for (const [label, payload] of [["missing", null], ["corrupt", "different"]]) {
      const revision = crypto.randomUUID();
      const blockId = label === "missing" ? await sync.hash(label) : digest;
      if (payload !== null) await a.putChunk(uidA, blockId, { version: 1, sha256: blockId, payload });
      await a.putRevision(uidA, revision, { version: 1, chunks: [blockId], digest, createdAt: Date.now() });
      await assert.rejects(() => as.pull({ ...headA, revision }), /Beschädigter Cloud-Datenblock/);
      assert.deepEqual(await as.readHead(), headA);
    }
  });
  await step("Unicode splits at real block boundaries and restores exactly", async () => {
    const key = "vokabelkarten-accent";
    const sample = "🦊e\u0301ä\uFEFF";
    const envelope = JSON.stringify({ version: 1, data: { [key]: "" } });
    const prefix = envelope.indexOf(':""') + 2;
    const snapshot = { [key]: "x".repeat(99998 - prefix) + sample + sample.repeat(250) };
    headA = await as.push(snapshot, headA);
    const revision = await a.revision(uidA, headA.revision);
    assert.equal(revision.chunks.length, 2);
    assert.ok((await a.chunk(uidA, revision.chunks[1])).payload.startsWith(sample));
    assert.deepEqual({ ...await as.pull(headA) }, snapshot);
  });
  await step("storage interruption keeps old head and retries successfully", async () => {
    const previous = headA;
    const snapshot = { [key]: "retry-📝" };
    const broken = engine(a, uidA, { putRevision: async () => { throw Error("test storage interruption"); } });
    await assert.rejects(() => broken.push(snapshot, previous), /test storage interruption/);
    assert.deepEqual(await as.readHead(), previous);
    headA = await as.push(snapshot, previous);
    assert.deepEqual({ ...await as.pull(headA) }, snapshot);
  });
  await step("concurrent clients cannot overwrite a more recent head", async () => {
    const previous = headA, parallel = make("parallel-a");
    assert.equal(await login(parallel, namespace + "-a"), uidA);
    const updates = [{ [key]: "parallel-one" }, { [key]: "parallel-two" }];
    const results = await Promise.allSettled([as.push(updates[0], previous), engine(parallel).push(updates[1], previous)]);
    const winner = results.findIndex(result => result.status === "fulfilled");
    assert.ok(winner >= 0);
    assert.equal(results[1 - winner].status, "rejected");
    assert.match(results[1 - winner].reason.message, /cloud\/conflict/);
    headA = await as.readHead();
    assert.equal(headA.sequence, previous.sequence + 1);
    assert.deepEqual({ ...await as.pull(headA) }, updates[winner]);
  });
  await denied("actual publish denial is preserved when the head did not advance",
    () => a.publish(uidA, headA, "missing"));
  await step("a known stale baseline also returns a conflict without a write", async () => {
    await assert.rejects(() => a.publish(uidA, null, headA.revision), /cloud\/conflict/);
    assert.deepEqual(await as.readHead(), headA);
  });
  await step("sign-out, account switch and re-login preserve account boundaries", async () => {
    await a.logout();
    assert.equal(a.auth.currentUser, null);
    await assert.rejects(() => a.head(uidA), /Konto wurde gewechselt/);
    assert.equal(await login(a, namespace + "-b"), uidB);
    await assert.rejects(() => a.head(uidA), /Konto wurde gewechselt/);
    assert.deepEqual({ ...await engine(a).pull(headB) }, dataB);
    await a.logout();
    assert.equal(await login(a, namespace + "-a"), uidA);
    assert.deepEqual(await as.readHead(), headA);
  });
  await signInAnonymously(guest.auth);
  await denied("anonymous provider is denied even on own path",
    () => getDocFromServer(ref(guest, guest.auth.currentUser.uid, "state", "current")));
  assert.equal(assertions, 31, "Every planned emulator check must run");
  console.log(assertions + " Firebase emulator checks passed.");
}
module.exports = { adapterSource, config, host, authPort, firestorePort, probeEmulator };
if (require.main === module) {
  const timer = setTimeout(() => { console.error("Firebase emulator tests timed out"); process.exit(1); }, 105000);
  main().catch(error => { console.error(error); process.exitCode = 1; }).finally(async () => {
    try { await Promise.allSettled(clients.map(async c => { await terminate(c.db); await deleteApp(c.app); })); }
    finally { clearTimeout(timer); }
  });
}

