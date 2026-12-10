"use strict";
const fs = require("node:fs"), path = require("node:path");
const { childPath, assertNoSymlinks } = require("./build-paths.cjs");

// Prepare every file before replacing any target. Original files stay available
// under work/build-stage until the entire publish succeeds. No directory is removed recursively.
function publishFiles(entries, { root = process.cwd(), renameFile = fs.renameSync } = {}) {
  const names = new Set();
  let records = entries.map(({ directory, file, data }) => {
    const target = childPath(directory, file), key = target.toLowerCase();
    assertNoSymlinks(target);
    if (names.has(key)) throw new Error("Duplicate build output: " + target);
    names.add(key);
    if (fs.existsSync(target) && !fs.lstatSync(target).isFile())
      throw new Error("Build output must be a file: " + target);
    return { target, data: Buffer.from(data), originalMoved: false, published: false };
  });
  if (!records.length) throw new Error("Build output list is empty");
  const totalFiles = records.length;
  const stagingRoot = childPath(root, "work/build-stage");
  assertNoSymlinks(stagingRoot);
  fs.mkdirSync(stagingRoot, { recursive: true });
  const lock = childPath(stagingRoot, "publish.lock");
  let lockHandle;
  try { lockHandle = fs.openSync(lock, "wx"); }
  catch (error) {
    if (error.code === "EEXIST") throw new Error("Another build is publishing, or a stopped build needs recovery: " + lock);
    throw error;
  }
  let stage, retainStage = false;
  try {
    fs.writeFileSync(lockHandle, JSON.stringify({ pid: process.pid }));
    // Compare under the same lock as replacement. No persistent file cache:
    // external edits are re-read on every call and errors abort before staging.
    records = records.filter(record => {
      assertNoSymlinks(record.target);
      return !fs.existsSync(record.target) || !fs.readFileSync(record.target).equals(record.data);
    });
    if (!records.length) return { files: totalFiles };
    stage = fs.mkdtempSync(path.join(stagingRoot, "publish-"));
    records.forEach((record, index) => {
      record.next = childPath(stage, "next-" + index);
      record.previous = childPath(stage, "previous-" + index);
      fs.writeFileSync(record.next, record.data, { flag: "wx" });
      if (!fs.readFileSync(record.next).equals(record.data)) throw new Error("Staged output differs: " + record.target);
    });
    fs.writeFileSync(childPath(stage, "recovery.json"), JSON.stringify(records.map(record => ({
      target: record.target, next: record.next, previous: record.previous
    })), null, 2));
    try {
      for (const record of records) {
        assertNoSymlinks(record.target);
        fs.mkdirSync(path.dirname(record.target), { recursive: true });
        if (fs.existsSync(record.target)) {
          if (!fs.lstatSync(record.target).isFile()) throw new Error("Build output must be a file: " + record.target);
          renameFile(record.target, record.previous);
          record.originalMoved = true;
        }
        renameFile(record.next, record.target);
        record.published = true;
      }
    } catch (error) {
      const failures = [];
      for (const record of records.slice().reverse()) {
        try {
          assertNoSymlinks(record.target);
          if (record.published) renameFile(record.target, record.next);
          if (record.originalMoved) renameFile(record.previous, record.target);
        } catch (restoreError) { failures.push(restoreError); }
      }
      if (failures.length) {
        retainStage = true;
        throw new Error("Build failed and rollback could not finish. Keep recovery files at " + stage
          + ". Original error: " + error.message + ". Recovery errors: " + failures.map(item => item.message).join("; "));
      }
      throw error;
    }
  } finally {
    if (stage && !retainStage) {
      try {
        const temporaryFiles = records.flatMap(record => [record.next, record.previous]).filter(Boolean)
          .concat(childPath(stage, "recovery.json"));
        for (const file of temporaryFiles) if (fs.existsSync(file)) {
          assertNoSymlinks(file);
          fs.unlinkSync(file);
        }
        fs.rmdirSync(stage); // Only an empty staging directory made by this invocation.
      } catch (error) { console.warn("Build staging retained for inspection: " + stage + ": " + error.message); }
    }
    fs.closeSync(lockHandle);
    if (!retainStage) fs.unlinkSync(lock);
  }
  return { files: totalFiles };
}

module.exports = { publishFiles };
