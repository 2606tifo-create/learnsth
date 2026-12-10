"use strict";
const fs = require("node:fs"), vm = require("node:vm"), assert = require("node:assert/strict");
assert.ok(fs.existsSync("work/v30/build-isolation.cjs"), "Explicit pure-module export boundaries must exist");
const { isolateModule, isolatedModules } = require("./build-isolation.cjs");
const learningBoundaries = {
  "learning-rules": "createLearningRules", "answer-rules": "createAnswerRules", "navigation-rules": "createNavigationRules"
};
for (const [name, exported] of Object.entries(learningBoundaries))
  assert.deepEqual(isolatedModules[name], [exported], name + " needs an explicit private factory boundary");
const learningContext = vm.createContext({});
for (const name of Object.keys(learningBoundaries))
  vm.runInContext(isolateModule(name, fs.readFileSync("work/v30/app/" + name + ".js", "utf8")), learningContext);
const result = JSON.parse(vm.runInContext(`JSON.stringify((()=>{
  const rules=createLearningRules({successTarget:2,isCustomCard:()=>true,random:()=>0});
  const cards=[{id:'synthetic60538-a'},{id:'synthetic60538-b'}],state={difficulty:new Map()};
  rules.start(state,cards,'all','original');
  const frame=rules.ratingFrame(state,null,null,{typedValue:'',typedEvaluation:null,typedSolutionShown:false});
  rules.advance(state,cards[0],false);rules.advance(state,cards[1],true);rules.repeatWrong(state,'original');
  const repeated=state.queue.map(card=>card.id);rules.restoreRound(state,frame);
  const answers=createAnswerRules([{entries:[{english:'to notice sth.'}]}]);
  return {repeated,undo:state.queueIndex,sameRound:state.queue===frame.queue,
    correct:answers.isAnswerCorrect('notice','to notice sth.'),wrong:answers.isAnswerCorrect('apple','to notice sth.'),
    parent:createNavigationRules().backTarget({current:'quizScreen',parent:'modeScreen'})};
})())`, learningContext));
assert.deepEqual(result,{repeated:['synthetic60538-a'],undo:0,sameRound:true,correct:true,wrong:false,parent:'modeScreen'});
console.log("PASS Isolated learning, answer and navigation factories execute repeat/Undo/grading/Back without application globals.");
let count = 0;
for (const [name, exports] of Object.entries(isolatedModules)) {
  const original = fs.readFileSync("work/v30/app/" + name + ".js", "utf8");
  const context = vm.createContext({});
  vm.runInContext(isolateModule(name, original + "\nconst privateProbe60538 = 1;"), context);
  assert.equal(vm.runInContext("typeof privateProbe60538", context), "undefined");
  for (const exported of exports) assert.equal(vm.runInContext("typeof " + exported, context), "function");
  assert.throws(() => isolateModule(name, original + "\nappStorage.getItem('bad');"), /implicit|boundary/i);
  assert.throws(() => isolateModule(name, "const replaced = 1;"), /export/i);
  count++;
}
assert.equal(isolateModule("legacy", "unchanged"), "unchanged");
console.log("PASS " + count + " pure factory modules hide private bindings, retain explicit exports and reject implicit UI/storage dependencies.");
