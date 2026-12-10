"use strict";
const fs = require("node:fs"), path = require("node:path");
const { createRequire } = require("node:module");
const projectRoot = path.resolve(__dirname, "../..");
const requireProject = createRequire(path.join(projectRoot, "package.json"));
function packageDirectory(name) {
  let directory;
  try { directory = path.dirname(requireProject.resolve(name)); }
  catch (error) {
    if (error.code === "ERR_PACKAGE_PATH_NOT_EXPORTED") directory = path.join(projectRoot, "node_modules", name);
    else if (error.code === "MODULE_NOT_FOUND") throw new Error("Build-Paket fehlt: " + name + ". Installiere im Projektordner mit npm ci die festgelegten Werkzeuge.", { cause: error });
    else throw error;
  }
  while (true) {
    const file = path.join(directory, "package.json");
    if (fs.existsSync(file) && JSON.parse(fs.readFileSync(file, "utf8")).name === name) {
      const relative = path.relative(path.join(projectRoot, "node_modules"), directory);
      if (!relative || relative === ".." || relative.startsWith(".." + path.sep) || path.isAbsolute(relative))
        throw new Error("Build-Paket " + name + " fehlt im Projekt. Pakete aus übergeordneten Ordnern werden nicht verwendet; bitte npm ci ausführen.");
      return directory;
    }
    const parent = path.dirname(directory);
    if (parent === directory) throw new Error("Paketverzeichnis fehlt: " + name);
    directory = parent;
  }
}
function loadTool(name) {
  const directory = packageDirectory(name);
  const manifest = JSON.parse(fs.readFileSync(path.join(projectRoot, "package.json"), "utf8"));
  const expected = manifest.devDependencies[name] || manifest.overrides[name];
  if (!expected) throw new Error("Nicht deklariertes Build-Paket: " + name);
  const metadata = JSON.parse(fs.readFileSync(path.join(directory, "package.json"), "utf8"));
  if (expected && expected !== metadata.version) throw new Error("Build-Paket " + name + " hat Version " + metadata.version + " statt " + expected + ". Bitte npm ci ausführen.");
  return requireProject(name);
}
module.exports = { projectRoot, loadTool, packageDirectory };
