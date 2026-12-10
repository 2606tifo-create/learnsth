"use strict";
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict"),{compileDesign}=require("./build-design.cjs"),{createApp}=require("./dom-harness.cjs");
const source=["paper-rules","paper-self-rules"].map(name=>fs.readFileSync("work/v30/app/"+name+".js","utf8")).join("\n");
const rules=vm.runInNewContext(source+';createPaperSelfRules(createPaperRules({isAnswerCorrect:(a,b)=>a===b}))');
const tasks=[{number:1,cardId:"a",english:"apple",german:"Apfel"},{number:2,cardId:"b",english:"pear",german:"Birne"}];
assert.throws(()=>rules.evaluate(tasks,[{number:1,text:"",confirmed:true,selfCorrect:true}]));
assert.throws(()=>rules.evaluate(tasks,tasks.map(t=>({number:t.number,text:t.english,confirmed:true,selfCorrect:null}))));
const result=rules.evaluate(tasks,[{number:1,text:"wrong original OCR",confirmed:true,selfCorrect:true},{number:2,text:"pear",confirmed:true,selfCorrect:false}]);assert.equal(result.correct,1);assert.equal(result.wrongCards[0].id,"b");assert.equal(result.rows[0].answer,"wrong original OCR","Historical text is preserved; explicit self-choice determines result");
async function run(){const {html}=await compileDesign(),app=createApp(html);app.run('chooseLearningMode(groups[0].entries.slice(0,3));startModeSession("paper");beginPaperTest()');
 assert.equal(app.run('paperState.reviewMethod'),"self");
 const tasks=app.run('paperState.tasks');for(let i=0;i<tasks.length;i++)await app.get("paperNextTaskButton").click();
 assert.equal(app.run("paperState.stage"),"review");assert.equal(app.get("paperSelfSolution").textContent,tasks[0].english);assert.equal(app.get("paperSelfGerman").textContent,tasks[0].german);assert.equal(app.run("wordProgress.size"),0);
 assert.equal(app.get("paperSelfNextButton").disabled,true);await app.get("paperSelfWrongButton").click();await app.get("paperSelfNextButton").click();
 assert.equal(app.get("paperSelfSolution").textContent,tasks[1].english);await app.get("paperSelfRightButton").click();await app.get("paperSelfNextButton").click();
 const saved=app.stored.get("vokabelkarten-resumable-exercise-v1"),reopened=createApp(html,new Map(app.stored));reopened.run("resumeExercise()");assert.equal(reopened.get("paperSelfSolution").textContent,tasks[2].english);assert.ok(saved.includes('selfCorrect'));
 await app.get("paperSelfWrongButton").click();await app.get("paperSelfNextButton").click();assert.equal(app.run("currentScreen.id"),"paperResultScreen");assert.equal(app.run("paperState.result.incorrect"),2);
 const ratings=app.run('JSON.stringify(Array.from(wordProgress))');await app.get("paperSelfNextButton").click();assert.equal(app.run('JSON.stringify(Array.from(wordProgress))'),ratings);
 await app.get("paperRepeatWrongButton").click();assert.deepEqual(Array.from(app.run("paperState.tasks.map(t=>t.cardId)")).sort(),[tasks[0].cardId,tasks[2].cardId].sort());
 for(let round=0;round<2;round++){const n=app.run("paperState.tasks.length");for(let i=0;i<n;i++)await app.get("paperNextTaskButton").click();for(let i=0;i<n;i++){await app.get(round?"paperSelfRightButton":"paperSelfWrongButton").click();await app.get("paperSelfNextButton").click();}if(!round)await app.get("paperRepeatWrongButton").click();}
 assert.equal(app.run("paperState.result.incorrect"),0);assert.equal(app.get("paperRepeatWrongButton").hidden,true);
 assert.equal(app.get("paperResultRemaining").hidden,true,"Completed self-control rounds are not confused with the separate saved error target");
 assert.equal(app.get("paperCameraInput"),null);assert.equal(app.get("paperRecognizeButton"),null);
 console.log("PASS Self-controlled paper: numbered solutions, explicit choices, no premature/double rating, exact error rounds to zero, resume and inactive photo UI.");}
run().catch(e=>{console.error(e);process.exitCode=1;});
