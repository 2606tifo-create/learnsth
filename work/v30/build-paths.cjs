"use strict";
const fs = require("node:fs"), path = require("node:path");

function relativeFile(file) {
  if (typeof file !== "string" || !/^[A-Za-z0-9_./-]+$/.test(file)
    || file.split("/").some(part => !part || part === "." || part === "..")
    || path.isAbsolute(file)) throw new Error("Unsafe build file: " + file);
  return file;
}

function childPath(directory, file) {
  const base = path.resolve(directory), target = path.resolve(base, relativeFile(file));
  const relative = path.relative(base, target);
  if (!relative || relative === ".." || relative.startsWith(".." + path.sep) || path.isAbsolute(relative))
    throw new Error("Build file escapes its directory: " + file);
  return target;
}

function assertNoSymlinks(target) {
  let current = path.resolve(target);
  while (true) {
    let info;
    try { info = fs.lstatSync(current); }
    catch (error) { if (error.code !== "ENOENT") throw error; }
    if (info?.isSymbolicLink()) throw new Error("Build path must not be a symbolic link: " + current);
    const parent = path.dirname(current);
    if (parent === current) break;
    current = parent;
  }
}

module.exports = { relativeFile, childPath, assertNoSymlinks };
