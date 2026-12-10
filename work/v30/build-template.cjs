"use strict";
const vm = require("node:vm");

// Only explicitly named, unique slots are substituted. Inserted code is not
// searched again, and an absent feature can never silently disappear.
function renderTemplate(template, slots, label = "template") {
  if (typeof template !== "string") throw new TypeError(label + ": template must be text");
  const pattern = /\{\{build:([a-z][a-z0-9-]*)\}\}/g;
  const counts = new Map();
  for (const match of template.matchAll(pattern)) {
    const name = match[1];
    if (!Object.hasOwn(slots, name)) throw new Error(label + ": unknown build slot " + name);
    counts.set(name, (counts.get(name) || 0) + 1);
  }
  for (const [name, value] of Object.entries(slots)) {
    if (counts.get(name) !== 1) throw new Error(label + ": build slot " + name + " must occur exactly once");
    if (typeof value !== "string") throw new TypeError(label + ": build slot " + name + " must contain text");
  }
  const result = template.replace(pattern, (_, name) => slots[name]);
  if (result.includes("{{build:")) throw new Error(label + ": malformed or unresolved build slot");
  return result;
}

function validateScript(source, label) {
  new vm.Script(source, { filename: label });
}

function scriptBlock(id, source) {
  validateScript(source, id + ".js");
  if (/<\/script\b/i.test(source)) throw new Error(id + ": unescaped HTML script terminator");
  return '  <script id="' + id + '">\n' + source + '\n  </script>';
}

function validateApplication(html, label = "index.html") {
  for (const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    if (match[1].includes("application/json")) JSON.parse(match[2]);
    else if (match[2].trim()) validateScript(match[2], label + " inline script");
  }
  const markup = html.replace(/(<script\b[^>]*>)[\s\S]*?<\/script>/gi, "$1</script>")
    .replace(/(<style\b[^>]*>)[\s\S]*?<\/style>/gi, "$1</style>");
  const ids = new Set();
  for (const match of markup.matchAll(/\sid\s*=\s*(["'])(.*?)\1/gi)) {
    if (ids.has(match[2])) throw new Error(label + ": duplicate element ID " + match[2]);
    ids.add(match[2]);
  }
  // Preserve the permanent-ID guard before any generated application is saved.
  const startMarker = "    const rawGroups = ", endMarker = "    const selectionScreen = ";
  if (html.split(startMarker).length !== 2 || html.split(endMarker).length !== 2)
    throw new Error(label + ": school vocabulary source boundaries missing or repeated");
  const start = html.indexOf(startMarker), end = html.indexOf(endMarker, start);
  if (end <= start) throw new Error(label + ": school vocabulary source boundaries out of order");
  vm.runInNewContext(html.slice(start, end), Object.create(null), { timeout: 1000 });
}

module.exports = { renderTemplate, scriptBlock, validateScript, validateApplication };
