"use strict";
const fs = require("node:fs"), vm = require("node:vm"), assert = require("node:assert/strict");
const file = "work/v30/app/learning-area-registry.js";
assert.ok(fs.existsSync(file), "A pure, explicit learning-area registry must exist");
const create = vm.runInNewContext(fs.readFileSync(file, "utf8") + ";createLearningAreaRegistry");
let count = 0;
function check(name, action) { action(); count++; console.log("PASS " + name); }
check("Hooks preserve independent order, screen identity, arguments and canLeave short circuit", () => {
  const calls = [], screen = {}, next = {}, registry = create();
  registry.register("first", { initialize: () => calls.push("init-first"), resolve: value => { assert.equal(value, next); calls.push("resolve-first"); return value; }, canLeave: () => { calls.push("leave-first"); return false; } }, { initialize: 1, resolve: 2, canLeave: 0 });
  registry.register("second", { initialize: () => calls.push("init-second"), resolve: value => { assert.equal(value, screen); calls.push("resolve-second"); return next; }, canLeave: () => { throw Error("must not run"); } }, { initialize: 0, resolve: 1, canLeave: 1 });
  registry.seal(); registry.run("initialize"); assert.equal(registry.resolve(screen), next); assert.equal(registry.canLeave(screen), false);
  assert.equal(calls.join(","), "init-second,init-first,resolve-second,resolve-first,leave-first");
});
check("Duplicate/unknown hooks and late registrations fail before partial startup", () => {
  const r = create(); r.register("a", {});
  assert.throws(() => r.register("a", {}), /duplicate/i);
  assert.throws(() => r.register("b", { resovle() {} }), /hook/i);
  assert.throws(() => r.register("b", { initialize: 2 }), /function/i);
  assert.throws(() => r.register("b", {}, { initialize: NaN }), /order/i);
  r.seal(); assert.throws(() => r.register("c", {}), /sealed/i);
});
check("Errors propagate and no later hook runs after failure", () => {
  const r = create(), error = Error("original"), calls = [];
  r.register("a", { flushProgress() { throw error; } });
  r.register("b", { flushProgress() { calls.push("bad"); } }); r.seal();
  assert.throws(() => r.run("flushProgress"), value => value === error); assert.equal(calls.length, 0);
});
check("Unregistered hooks retain identity and existing empty behavior", () => {
  const r = create(), screen = {}; r.seal(); assert.equal(r.resolve(screen), screen); assert.equal(r.canLeave(screen), true); r.run("initialize");
});
check("Existing controller composition preserves all six legacy hook orders", () => {
  const sources = fs.readFileSync(file, "utf8") + fs.readFileSync("work/v30/app/learning-areas.js", "utf8");
  const names = ["geometryController", "mathTheoryController", "mathHub", "grammarController", "pythagorasController", "primeController", "factorController", "spellingController", "learningPackController", "musicController", "wordClassController", "styleController", "abcController", "tracingController", "subjectSettingsController", "subjectHubs", "irregularController", "mathView"];
  const calls = [], ports = ["initialize", "resolve", "canLeave", "beforeLeave", "screenChanged", "flushProgress"];
  const context = Object.fromEntries(names.map(name => [name, Object.fromEntries(ports.map(port => [port, value => { calls.push(name); return port === "canLeave" ? true : value; }]))]));
  const registry = vm.runInNewContext(sources + ";learningAreas", context);
  const expected = {
    initialize: names.slice(0, 17),
    resolve: ["subjectSettingsController", "tracingController", "abcController", "irregularController", "styleController", "wordClassController", "musicController", "grammarController", "pythagorasController", "primeController", "factorController", "spellingController", "learningPackController"],
    canLeave: ["learningPackController", "irregularController"], beforeLeave: ["grammarController"],
    screenChanged: ["mathView", "musicController", "styleController", "tracingController", "grammarController", "pythagorasController", "factorController", "spellingController", "learningPackController"],
    flushProgress: ["grammarController", "spellingController", "learningPackController"]
  };
  for (const [name, sequence] of Object.entries(expected)) {
    calls.length = 0;
    if (name === "resolve" || name === "canLeave") registry[name]({}); else registry.run(name, {});
    assert.deepEqual(calls, sequence, "Legacy hook order: " + name);
  }
});
check("Shared vocabulary port has one writable backing state and an immutable interface", () => {
  const source = fs.readFileSync("work/v30/app/services.js", "utf8");
  const port = source.slice(source.indexOf("    const learningSessionState"));
  const fields = [...port.matchAll(/get (\w+)\(/g)].map(match => match[1]);
  const context = vm.createContext({ value: [] });
  vm.runInContext(fields.map(name => "let " + name + ";").join("\n") + port, context);
  assert.equal(vm.runInContext("Object.isFrozen(learningSessionState)", context), true);
  assert.equal(vm.runInContext("learningSessionState.queue=value;queue===value", context), true);
  assert.throws(() => vm.runInContext("'use strict';learningSessionState.accidentalState=1", context), /extensible|read only|add property/i);
});
console.log("Completed " + count + " pure learning-area contracts; no DOM/storage/global state.");
