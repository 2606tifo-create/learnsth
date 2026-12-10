"use strict";
const fs = require("node:fs"), path = require("node:path"), { spawnSync } = require("node:child_process");
const { projectRoot } = require("./build-dependencies.cjs");
const { assertNoSymlinks } = require("./build-paths.cjs");
function install() {
  if (!fs.existsSync(path.join(projectRoot, "package-lock.json"))) throw new Error("package-lock.json fehlt; verwende das vollstaendige Quellprojekt.");
  assertNoSymlinks(path.join(projectRoot, "node_modules"));
  // Compatibility entry point. npm owns lockfile verification and platform selection.
  const cli = process.env.npm_execpath;
  const command = cli ? process.execPath : process.platform === "win32" ? "npm.cmd" : "npm";
  const args = cli ? [cli, "ci", "--ignore-scripts"] : ["ci", "--ignore-scripts"];
  const result = spawnSync(command, args, { cwd: projectRoot, stdio: "inherit", shell: !cli && process.platform === "win32" });
  if (result.error) throw new Error("Node.js 24 und npm 11 werden benoetigt. Fuehre im Projektordner npm ci aus.", { cause: result.error });
  if (result.status !== 0) throw new Error("npm ci ist fehlgeschlagen (" + result.status + "). Bestehende Website-Dateien wurden nicht veraendert.");
}
module.exports = { install };
if (require.main === module) { try { install(); } catch (error) { console.error(error); process.exitCode = 1; } }
