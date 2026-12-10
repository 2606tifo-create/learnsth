"use strict";
// Incremental lexical isolation. Legacy modules deliberately keep their old scope.
const isolatedModules = Object.freeze({
  "learning-rules": Object.freeze(["createLearningRules"]),
  "answer-rules": Object.freeze(["createAnswerRules"]),
  "navigation-rules": Object.freeze(["createNavigationRules"]),
  "math-rational": Object.freeze(["createMathRationals"]),
  "math-algebra": Object.freeze(["createMathAlgebra"]),
  "math-expressions": Object.freeze(["createMathExpressions"]),
  "math-generator": Object.freeze(["createMathGenerator"]),
  "learning-area-registry": Object.freeze(["createLearningAreaRegistry"]),
  "cloud-domain-validation": Object.freeze(["createCloudDomainValidation"])
});
function isolateModule(name, source) {
  const exports = isolatedModules[name];
  if (!exports) return source;
  // This is a conservative dependency guard, not a JavaScript security sandbox.
  if (/\b(?:window|document|navigator|localStorage|sessionStorage|appStorage|rawAppStorage|cloudWorkspace|currentScreen)\b/.test(source))
    throw Error(name + ": implicit browser/state dependency crosses pure-module boundary");
  for (const id of exports) if (!new RegExp("\\bfunction\\s+" + id + "\\s*\\(").test(source))
    throw Error(name + ": missing explicit export " + id);
  return "const { " + exports.join(", ") + " } = (() => {\n\"use strict\";\n" + source
    + "\nreturn Object.freeze({ " + exports.join(", ") + " });\n})();\n";
}
module.exports = { isolateModule, isolatedModules };
