"use strict";
const fs = require("node:fs"), path = require("node:path"), assert = require("node:assert/strict");
const { projectRoot, loadTool, packageDirectory } = require("./build-dependencies.cjs");
const manifest = JSON.parse(fs.readFileSync(path.join(projectRoot, "package.json"), "utf8"));
const lock = JSON.parse(fs.readFileSync(path.join(projectRoot, "package-lock.json"), "utf8"));
assert.equal(lock.lockfileVersion, 3);
assert.deepEqual(lock.packages[""].devDependencies, manifest.devDependencies);
for (const [name, version] of Object.entries({ ...manifest.devDependencies, ...manifest.overrides })) {
  // Motion's browser mini entry is bundled by esbuild. Requiring its full
  // React API in Node would test an unused integration and require React.
  if (["tailwindcss", "esbuild", "jszip"].includes(name)) loadTool(name);
  assert.equal(JSON.parse(fs.readFileSync(path.join(packageDirectory(name), "package.json"))).version, version);
  assert.equal(lock.packages["node_modules/" + name].version, version);
  assert.match(lock.packages["node_modules/" + name].integrity, /^sha512-/);
}
console.log("PASS All declared build/runtime-bundle packages match exact lockfile versions and integrity metadata.");

function projectFixture() {
  const fixture = require("./test-workspace.cjs").createTestWorkspace("dependency-scope");
  fs.mkdirSync(path.join(fixture, "work/v30"), { recursive: true });
  fs.copyFileSync(path.join(projectRoot, "work/v30/build-dependencies.cjs"), path.join(fixture, "work/v30/build-dependencies.cjs"));
  fs.writeFileSync(path.join(fixture, "package.json"), JSON.stringify({ devDependencies: { jszip: "3.10.1" } }));
  return fixture;
}
const fixture = projectFixture(), isolated = require(path.join(fixture, "work/v30/build-dependencies.cjs"));
assert.throws(() => isolated.loadTool("jszip"), /fehlt.*Projekt|Build-Paket fehlt/);
console.log("PASS A project without dependencies rejects packages from parent folders and explains npm ci.");
// A second project also isolates Node's successful module-resolution cache.
const versionFixture = projectFixture(), fake = path.join(versionFixture, "node_modules/jszip"); fs.mkdirSync(fake, { recursive: true });
fs.writeFileSync(path.join(fake, "package.json"), JSON.stringify({ name: "jszip", version: "0.0.0", main: "index.js" }));
fs.writeFileSync(path.join(fake, "index.js"), "throw Error('A wrong version must never be executed');");
const wrongVersion = require(path.join(versionFixture, "work/v30/build-dependencies.cjs"));
assert.throws(() => wrongVersion.loadTool("jszip"), /Version 0\.0\.0 statt 3\.10\.1/);
console.log("PASS Wrong package versions are rejected before loading code.");
