"use strict";
const { loadTool } = require("./build-dependencies.cjs");

// Compact code without renaming shared bindings or changing domain logic.
function compactScript(source) {
  return loadTool("esbuild").transformSync(source, {
    loader: "js", target: "esnext", minifyWhitespace: true,
    minifyIdentifiers: false, minifySyntax: false, legalComments: "inline", sourcemap: false
  }).code;
}

module.exports = { compactScript };
