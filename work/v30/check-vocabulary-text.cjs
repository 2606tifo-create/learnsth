"use strict";
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const context=vm.createContext({});
vm.runInContext(fs.readFileSync("work/v30/app/school-vocabulary.js","utf8")+fs.readFileSync("work/v30/app/school-vocabulary-text.js","utf8")+";this.cards=groups.flatMap(g=>g.entries);this.rules=createSchoolVocabularyTextRules();",context);
const before=JSON.stringify(context.cards),cards=context.cards,rules=context.rules;let changed=0;
assert.equal(cards.length,3432);
for(const card of cards){
 const expected=card.german.replace(/\bjdn\./g,"jemanden").replace(/\bjdm\./g,"jemandem").replace(/\bjmd\./g,"jemand");
 assert.equal(rules.german(card),expected,card.id);if(expected!==card.german)changed++;
 assert.equal(rules.german({...card,english:"other version"}),card.german);assert.equal(rules.german({...card,id:"custom-word-"+card.id}),card.german);
 assert.equal(rules.german({...card,german:"eigene jdn. Änderung"}),"eigene jdn. Änderung");
}
assert.equal(changed,46);assert.equal(JSON.stringify(cards),before);
assert.equal(rules.german(cards.find(c=>c.id==="unit-3-24")),"jemanden unterstützen");
assert.equal(rules.german(cards.find(c=>c.id==="unit-7-4")),"wollen, dass jemand etwas (nicht) tut");
assert.equal(rules.german(cards.find(c=>c.id==="story-1-10")),"jemandes Aufmerksamkeit auf jemanden oder etwas lenken");
console.log("PASS all 3432 source identities retained; 46 pinned German cases expanded, English and custom/changed versions untouched");
async function ui(){
 const path=require("node:path"),{loadSources,renderApplication}=require("./build-assembly.cjs"),{createApp}=require("./dom-harness.cjs");
 const html=renderApplication(loadSources(process.cwd()),{css:"",motion:"",version:"vocabulary-text-test",readAsset:file=>fs.readFileSync(path.join("work/v30/assets",file))}),app=createApp(html,new Map(),"browser");
 app.run('var sourceCard=cardCatalog.get("unit-3-24");chooseLearningMode([sourceCard]);startModeSession("cards")');
 assert.equal(app.get("promptWord").textContent,"jemanden unterstützen");app.run("revealAnswer()");assert.equal(app.get("answerWord").textContent,"to support sb.");
 const rawBefore=app.run("JSON.stringify(rawGroups)");app.run("rateCard(false)");const snapshot=app.run("JSON.stringify(progressSnapshot())");assert.match(snapshot,/jdn\. unterstützen/);assert.doesNotMatch(snapshot,/jemanden unterstützen/);app.run("undoLastRating()");assert.equal(app.get("promptWord").textContent,"jemanden unterstützen");app.run("rateCard(false)");assert.equal(app.run("queue[0].id"),"unit-3-24");
 app.run('chooseLearningMode([sourceCard]);startModeSession("write")');assert.equal(app.get("promptWord").textContent,"jemanden unterstützen");app.get("typedAnswer").value="support";await app.get("writingForm").dispatch("submit",{preventDefault(){}});assert.equal(app.run("typedEvaluation"),true);
 app.run('chooseLearningMode([sourceCard]);startModeSession("paper");beginPaperTest()');assert.equal(app.get("paperTaskPrompt").textContent,"jemanden unterstützen");assert.equal(app.run("paperState.tasks[0].german"),"jdn. unterstützen");
 app.run("movePaperTask(1)");assert.equal(app.get("paperSelfGerman").textContent,"jemanden unterstützen");assert.equal(app.get("paperSelfSolution").textContent,"to support sb.");
 assert.equal(app.run("JSON.stringify(rawGroups)"),rawBefore);const raw=Array.from(app.stored);const reload=createApp(html,new Map(raw),"browser");assert.equal(reload.run('cardCatalog.get("unit-3-24").german'),"jdn. unterstützen");assert.equal(reload.run('vocabularyText.german(cardCatalog.get("unit-3-24"))'),"jemanden unterstützen");
 console.log("PASS common learning text in cards/write/paper/self-review, English answer, exact raw snapshots/Undo/repeat/reload retained; synthetic data only");
}
ui().catch(error=>{console.error(error);process.exitCode=1;});
