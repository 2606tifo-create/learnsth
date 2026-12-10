"use strict";
const fs = require("node:fs"), path = require("node:path"), assert = require("node:assert/strict");
const { renderTemplate, scriptBlock } = require("./build-template.cjs");
const { loadSources, readVersion, renderMainSource, appFiles, renderApplication, offlineClient, serviceWorker } = require("./build-assembly.cjs");
const { buildDesign, compileDesign } = require("./build-design.cjs");
const { buildPackage } = require("./build-package.cjs");
const { schoolData } = require("./check-vocabulary-ids.cjs");

async function run() {
  const root = process.cwd(), sources = loadSources(root), version = readVersion(root);
  const css = fs.readFileSync("work/v30/design.compiled.css", "utf8"), motion = fs.readFileSync("work/v30/motion.bundle.js", "utf8");
  const { firebase } = await compileDesign({ root });
  const options = { css, motion, firebase, version }, clone = () => structuredClone(sources);
  let count = 0;
  async function check(name, action) { await action(); count++; console.log("PASS " + name); }
  function withRows(edit) {
    const modified = clone(), data = schoolData(renderMainSource(modified)); edit(data.rawGroups);
    const catalog = modified.appModules["school-vocabulary"];
    const start = catalog.indexOf("    const rawGroups = "), end = catalog.indexOf("    const groupOrder = ", start);
    modified.appModules["school-vocabulary"] = catalog.slice(0, start) + "    const rawGroups = " + JSON.stringify(data.rawGroups)
      + ";\n\n" + catalog.slice(end);
    return modified;
  }

  await check("Named slots preserve literal replacement characters without evaluating inserted text", () => {
    assert.equal(renderTemplate("{{build:body}}", { body: "$& $1 $$ `$literal`" }), "$& $1 $$ `$literal`");
  });
  await check("Missing, duplicate, unknown, malformed and non-text slots are rejected", () => {
    for (const [template, slots] of [["text", { body: "x" }], ["{{build:body}}{{build:body}}", { body: "x" }],
      ["{{build:other}}", { body: "x" }], ["{{build:body}} {{build:broken}", { body: "x" }],
      ["{{build:body}}", { body: null }]]) assert.throws(() => renderTemplate(template, slots), /slot/);
    assert.throws(() => renderTemplate("{{build:body}}", { body: "{{build:other}}" }), /unresolved/);
  });
  await check("Current application is assembled exactly, and repeated rendering has identical bytes", () => {
    const html = renderApplication(sources, options);
    assert.equal(html, fs.readFileSync("outputs/index.html", "utf8"));
    assert.equal(renderApplication(clone(), options), html);
    assert.ok(!html.includes("{{build:"));
  });
  await check("The web document carries its own offline client across upgrades from older workers", () => {
    const html = renderApplication(sources, { ...options, version: "future-test" });
    assert.ok(html.includes(scriptBlock("learnsthOfflineClient", offlineClient(root, "future-test")).trim()));
    assert.doesNotMatch(html, /<script[^>]+src="offline-app\.js/);
  });
  await check("Portable HTML embeds exactly the current seven OCR assets and icons", () => {
    const html = renderApplication(sources, { ...options, portable: true,
      readAsset: file => fs.readFileSync("outputs/" + file), client: offlineClient(root, version) });
    assert.equal(html, fs.readFileSync("outputs/learnsth-offline.html", "utf8"));
    assert.ok(!/rel="manifest"/.test(html)); assert.ok(html.includes("window.VOKABELN_OFFLINE_DATEI = true"));
  });
  await check("Offline client and service worker use the same explicit version without feature patches", () => {
    assert.equal(offlineClient(root, version), fs.readFileSync("outputs/offline-app.js", "utf8"));
    assert.equal(serviceWorker(root, version), fs.readFileSync("outputs/sw.js", "utf8"));
    for (const source of [offlineClient(root, "future-test"), serviceWorker(root, "future-test")])
      assert.ok(source.includes("'future-test'") && !source.includes(version));
  });
  await check("An existing runtime and custom controller change appear exactly once from their source slots", () => {
    const changed = clone();
    changed.runtimes["browser-storage"] += "\n// fixture-runtime-change\n";
    changed.controller += "\n    const fixtureControllerChange = 1;\n";
    const html = renderApplication(changed, options);
    assert.equal(html.split("fixture-runtime-change").length, 2);
    assert.equal(html.split("fixtureControllerChange").length, 2);
  });
  await check("Future markup and main-code additions can be made directly without a text-patch feature script", () => {
    const changed = clone();
    const mainTags = changed.template.match(/<main\b[^>]*>/g);
    assert.equal(mainTags?.length, 1, "Exactly one semantic main target for the fixture");
    changed.template = changed.template.replace(mainTags[0], mainTags[0] + '\n<p id="fixtureFeature">Fixture</p>');
    changed.appModules["storage-access"] = changed.appModules["storage-access"].replace('    "use strict";', '    "use strict";\n    const fixtureMainFeature = true;');
    const html = renderApplication(changed, options);
    assert.ok(html.includes('id="fixtureFeature"')); assert.ok(html.includes("const fixtureMainFeature = true;"));
  });
  await check("Unknown and repeated application slots fail instead of silently omitting a feature", () => {
    for (const addition of ["{{build:unknown-feature}}", "{{build:motion}}"]) {
      const changed = clone(); changed.template += addition;
      assert.throws(() => renderApplication(changed, options), /slot/);
    }
  });
  await check("Broken runtime, controller and main-script syntax fails assembly", () => {
    const runtime = clone(); runtime.runtimes["browser-storage"] += "\nconst broken = ;";
    const controller = clone(); controller.controller += "\nconst broken = ;";
    const main = clone(); main.appModules["storage-access"] += '\n    const broken = ;';
    for (const changed of [runtime, controller, main]) assert.throws(() => renderApplication(changed, options), SyntaxError);
  });
  await check("Missing and duplicate permanent vocabulary IDs are still rejected before publishing", () => {
    for (const edit of [groups => groups[0].rows[0].pop(), groups => { groups[1].rows[0][2] = groups[0].rows[0][2]; }])
      assert.throws(() => renderApplication(withRows(edit), options), /feste Vokabelkennung/);
  });
  await check("Duplicate DOM IDs and unsafe inline script/style terminators stop assembly", () => {
    const changed = clone(); changed.template += '<div id="homeButton"></div>';
    assert.throws(() => renderApplication(changed, options), /duplicate element ID/);
    const singleQuoted = clone(); singleQuoted.template += "<div id='homeButton'></div>";
    assert.throws(() => renderApplication(singleQuoted, options), /duplicate element ID/);
    const dataAttributes = clone(); dataAttributes.template += "<div data-id='a'></div><div data-id='a'></div>";
    assert.doesNotThrow(() => renderApplication(dataAttributes, options));
    assert.throws(() => scriptBlock("test", 'const html = "</SCRIPT>";'), /terminator/);
    assert.throws(() => renderApplication(sources, { ...options, css: "</STYLE>" }), /terminator/);
  });

  const fixture = require("./test-workspace.cjs").createTestWorkspace("templates");
  const output = path.join(fixture, "output"); fs.mkdirSync(output);
  const sentinels = new Map(["index.html", "design.compiled.css", "motion.bundle.js"].map(file => [file, "existing-" + file]));
  for (const [file, text] of sentinels) fs.writeFileSync(path.join(output, file), text);
  function assertSentinels() {
    assert.deepEqual(fs.readdirSync(output).sort(), Array.from(sentinels.keys()).sort());
    for (const [file, text] of sentinels) assert.equal(fs.readFileSync(path.join(output, file), "utf8"), text);
  }
  const invalidMain = clone(); invalidMain.appModules["storage-access"] += '\n    const broken = ;';
  for (const [name, changed] of [["unknown slot", { ...clone(), template: sources.template + "{{build:unknown}}" }],
    ["invalid main syntax", invalidMain],
    ["missing permanent ID", withRows(groups => groups[0].rows[0].pop())]]) {
    await check("Actual design build keeps previous output files intact after " + name, async () => {
      const templatePath = path.join(fixture, name.replaceAll(" ", "-") + ".html"); fs.writeFileSync(templatePath, changed.template);
      const appDirectory = path.join(fixture, name.replaceAll(" ", "-") + "-app"); fs.mkdirSync(appDirectory);
      fs.writeFileSync(path.join(appDirectory, "main.template.js"), changed.appTemplate);
      for (const [module, file] of Object.entries(appFiles)) fs.writeFileSync(path.join(appDirectory, file), changed.appModules[module]);
      await assert.rejects(buildDesign({ root, templatePath, appDirectory, outputDirectory: output, compiledDirectory: output }));
      assertSentinels();
    });
  }
  await check("Actual successful design build reproduces all three files in an isolated output directory", async () => {
    const result = await buildDesign({ root, outputDirectory: output, compiledDirectory: output });
    assert.equal(result.css, css); assert.equal(result.motion, motion);
    assert.equal(result.html, fs.readFileSync("outputs/index.html", "utf8"));
    for (const [file, text] of [["index.html", result.html], ["design.compiled.css", css], ["motion.bundle.js", motion]])
      assert.equal(fs.readFileSync(path.join(output, file), "utf8"), text);
  });
  await check("Package rejects stale HTML and leaves every existing package output untouched", async () => {
    const out = path.join(fixture, "package"); fs.mkdirSync(out);
    for (const file of ["index.html", "sw.js", "offline-app.js", "learnsth-offline.html", "learnsth-v3.0.zip"])
      fs.writeFileSync(path.join(out, file), "keep-" + file);
    await assert.rejects(buildPackage({ root, outputDirectory: out }), /run build-design/);
    for (const file of fs.readdirSync(out)) assert.equal(fs.readFileSync(path.join(out, file), "utf8"), "keep-" + file);
  });
  await check("Package rejects missing photo/icon assets before overwriting offline scripts or ZIP", async () => {
    const out = path.join(fixture, "package"); fs.writeFileSync(path.join(out, "index.html"), fs.readFileSync("outputs/index.html"));
    await assert.rejects(buildPackage({ root, outputDirectory: out, assetsDirectory: path.join(fixture, "missing-source-assets") }), /ENOENT/);
    assert.equal(fs.readFileSync(path.join(out, "index.html"), "utf8"), fs.readFileSync("outputs/index.html", "utf8"));
    for (const file of ["sw.js", "offline-app.js", "learnsth-offline.html", "learnsth-v3.0.zip"])
      assert.equal(fs.readFileSync(path.join(out, file), "utf8"), "keep-" + file);
  });
  await check("Active build entry points no longer load the historical feature-replacement chain", () => {
    for (const file of ["build-design.cjs", "build-package.cjs", "build-template.cjs", "build-assembly.cjs"])
      assert.ok(!/require\([^)]*(?:learnnovas-features|learnnovas-navigation|custom-feature|build-offline-client)/.test(fs.readFileSync("work/v30/" + file, "utf8")));
  });
  console.log("Completed " + count + " template, source-integration and actual build-failure scenarios. Scratch fixtures: " + fixture);
}
if (require.main === module) run().catch(error => { console.error(error); process.exitCode = 1; });
