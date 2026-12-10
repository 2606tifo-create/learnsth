"use strict";
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict"),{compileDesign}=require("./build-design.cjs"),{createApp}=require("./dom-harness.cjs");
const source=fs.readFileSync("work/v30/app/grammar-progress.js","utf8"),catalog=fs.readFileSync("work/v30/app/grammar-catalog.js","utf8");
const create=vm.runInNewContext(catalog+source+";options=>createGrammarProgress(createGrammarCatalog(),options)");
const map=new Map([["vokabelkarten-progress-v1","{}"]]);let full=false,uid="guest",stale=false;
const storage={get length(){return map.size;},key:i=>[...map.keys()][i]??null,getItem:k=>map.get(k)??null,setItem(k,v){if(full)throw Error("Quota");map.set(k,String(v));}};
const options=id=>({storage,account:()=>uid,guard:()=>{if(stale)throw Error("stale");},uuid:()=>id,now:()=>1000,temporary:()=>false});
const a=create(options("writer-a")),b=create(options("writer-b"));assert.equal(a.read().total,0);assert.equal(map.size,1,"Reading creates no entries");
const event={task:{tense:"past-simple"},correct:true};a.record(event,{id:1,mode:"transform",index:0});a.record(event,{id:1,mode:"transform",index:0});b.record({...event,correct:false},{id:1,mode:"recognize",index:0});assert.equal(a.read().total,2);assert.equal(a.read().correct,1);
a.select(["past-simple","present-perfect"]);assert.equal(b.read().selected.join(","),"past-simple,present-perfect");
uid="account-test";assert.equal(a.read().total,0);assert.equal(a.read().selected.length,0);a.record(event,{id:2,mode:"paper",index:0});assert.equal(a.read().total,1);uid="guest";assert.equal(b.read().total,2);
map.set("learnsth-grammar-v1:guest:attempt:broken","bad JSON");assert.equal(a.read().damaged,true);assert.equal(map.get("learnsth-grammar-v1:guest:attempt:broken"),"bad JSON");
full=true;a.record(event,{id:3,mode:"transform",index:0});a.select(["future-simple"]);assert.equal(a.read().selected.join(","),"future-simple","A pending preference remains usable in this tab");assert.equal(a.read().total,3);assert.equal(a.read().pending,true);full=false;a.retry();assert.equal(a.read().pending,false);assert.equal(b.read().total,3);
stale=true;const before=JSON.stringify([...map]);a.record(event,{id:4,mode:"paper",index:0});assert.equal(a.read().unavailable,true);assert.equal(JSON.stringify([...map]),before);stale=false;
const cloud=require("./cloud-workspace.js");assert.deepEqual(Object.keys(cloud.collect(storage)),["vokabelkarten-progress-v1"]);assert.equal(map.get("vokabelkarten-progress-v1"),"{}");
async function run(){
 const {html}=await compileDesign(),app=createApp(html);for(const id of ["englishSubjectButton","grammarButton","grammarTensesButton","grammarPracticeButton","grammarSelectAllButton","grammarStartButton","grammarRecognizeButton"])await app.get(id).click();
 const task=app.run("grammarController.session().tasks[0]");await app.get("grammarChoices").children.find(b=>b.dataset.tense===task.tense).click();
 const reopened=createApp(html,app.stored);for(const id of ["englishSubjectButton","grammarButton","grammarTensesButton"])await reopened.get(id).click();assert.match(reopened.get("grammarSummary").textContent,/1 Aufgabe/);await reopened.get("grammarPracticeButton").click();assert.equal(reopened.get("grammarTenseSelection").querySelectorAll("input").filter(i=>i.checked).length,13);
 const blocked=createApp(html,new Map(),"browser",{configureStorage(raw){raw.getItem=()=>{throw Error("blocked")};raw.setItem=()=>{throw Error("blocked")};}});for(const id of ["englishSubjectButton","grammarButton","grammarTensesButton"])await blocked.get(id).click();assert.match(blocked.get("grammarSummary").textContent,/geöffneten|dauerhaft|gesperrt/);
 console.log("PASS Grammar progress: separate local account prefix, immutable idempotent events, multi-tab merge, preferences, corrupt/quota/stale safety, unchanged cloud contract and reload.");
}
run().catch(error=>{console.error(error);process.exitCode=1;});
