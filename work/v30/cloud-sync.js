(function (root, factory) {
  "use strict";
  const api = factory(root);
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.LearnnovasCloudSync = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (root) {
  "use strict";
  const hashPattern = /^[a-f0-9]{64}$/;
  const revisionPattern = /^[A-Za-z0-9-]{1,100}$/;
  const isHash = value => typeof value === "string" && hashPattern.test(value);
  const isRevision = value => typeof value === "string" && revisionPattern.test(value);
  function head(value) {
    if (value === null) return null;
    if (!value || value.version !== 1 || !isRevision(value.revision)
      || !Number.isSafeInteger(value.sequence) || value.sequence < 1
      || !(value.previousRevision === null || isRevision(value.previousRevision))) throw Error("Ungültiger Cloud-Verweis.");
    return value;
  }
  const sameHead = (a, b) => (a === null && b === null) || (a && b && a.revision === b.revision && a.sequence === b.sequence);
  async function hash(text, crypto = root.crypto) {
    const bytes = new TextEncoder().encode(text);
    return Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)), byte => byte.toString(16).padStart(2, "0")).join("");
  }
  function create({ transport, uid, validate, canonical, crypto = root.crypto, randomUUID = () => crypto.randomUUID(), assertActive = () => {} }) {
    const verifiedChunks = new Set();
    let busy = false;
    async function pull(reference) {
      assertActive(); head(reference);
      if (!reference) return null;
      const record = await transport.revision(uid, reference.revision); assertActive();
      if (!record || record.version !== 1 || !Array.isArray(record.chunks) || !record.chunks.length || record.chunks.length > 160
        || !Array.from(record.chunks).every(isHash) || !isHash(record.digest)) throw Error("Unvollständiger Cloud-Lernstand.");
      let text = "";
      for (const id of record.chunks) {
        const chunk = await transport.chunk(uid, id); assertActive();
        if (!chunk || chunk.version !== 1 || chunk.sha256 !== id || typeof chunk.payload !== "string"
          || chunk.payload.length > 100000 || await hash(chunk.payload, crypto) !== id) throw Error("Beschädigter Cloud-Datenblock.");
        assertActive(); text += chunk.payload;
        if (text.length > 16000000) throw Error("Cloud-Lernstand ist zu groß.");
        verifiedChunks.add(id);
      }
      if (await hash(text, crypto) !== record.digest) throw Error("Cloud-Prüfsumme stimmt nicht.");
      const envelope = JSON.parse(text);
      if (!envelope || envelope.version !== 1) throw Error("Unbekanntes Cloud-Format.");
      return validate(envelope.data);
    }
    async function push(data, previous) {
      if (busy) throw Error("Synchronisierung läuft bereits.");
      busy = true;
      try {
        assertActive(); head(previous); validate(data);
        const text = JSON.stringify({ version: 1, data: JSON.parse(canonical(data)) }), ids = [];
        const bytes = new TextEncoder().encode(text);
        if (bytes.length > 15999000) throw Error("Lernstand ist zu groß für die Cloud. Alle Daten bleiben lokal.");
        for (let start = 0; start < bytes.length;) {
          let end = Math.min(start + 100000, bytes.length);
          while (end < bytes.length && (bytes[end] & 192) === 128) end--;
          // U+FEFF inside JSON is user data, including at the start of a block.
          const payload = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes.subarray(start, end)); start = end;
          const id = await hash(payload, crypto); assertActive();
          ids.push(id);
          if (!verifiedChunks.has(id)) { await transport.putChunk(uid, id, { version: 1, sha256: id, payload }); assertActive(); verifiedChunks.add(id); }
        }
        const revision = randomUUID(), digest = await hash(text, crypto); assertActive();
        await transport.putRevision(uid, revision, { version: 1, chunks: ids, digest, createdAt: Date.now() }); assertActive();
        const published = await transport.publish(uid, previous, revision); assertActive();
        return head(published);
      } finally { busy = false; }
    }
    return { pull, push, readHead: async () => { const value = await transport.head(uid); assertActive(); return head(value); } };
  }
  return { create, head, sameHead, hash };
});
