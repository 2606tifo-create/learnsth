"use strict";
const fs=require("node:fs"),assert=require("node:assert/strict"),{compileDesign}=require("./build-design.cjs"),{createApp}=require("./dom-harness.cjs");
const plain=value=>JSON.parse(JSON.stringify(value));
async function run(){const {html}=await compileDesign();let checks=0;
 const fresh=(stored=new Map(),options={})=>createApp(html,stored,"browser",options);
 const start=(app,count=3)=>{app.run('chooseLearningMode(groups[0].entries.slice(0,'+count+'));startModeSession("paper");beginPaperTest()');};
 const write=async app=>{for(let i=app.run("paperState.taskIndex");i<app.run("paperState.tasks.length");i++)await app.get("paperNextTaskButton").click();};
 const grade=async(app,wrong=[])=>{if(app.run('paperState.stage')!=="review")await write(app);while(app.run('paperState.stage')==="review"){const number=app.run('paperState.reviewIndex')+1;await app.get(wrong.includes(number)?"paperSelfWrongButton":"paperSelfRightButton").click();}};
 async function check(name,fn){await fn();console.log("PASS "+name);checks++;}
 await check("Every selected word is numbered and writing hides solutions without rating",async()=>{
  const app=fresh();start(app,30);const tasks=plain(app.run("paperState.tasks"));assert.equal(tasks.length,30);for(let i=0;i<30;i++){assert.equal(app.get("paperTaskPrompt").textContent,tasks[i].german);assert.equal(app.get("paperTaskNumber").textContent,"Nummer "+(i+1));assert.equal(app.get("paperReviewPanel").hidden,true);await app.get("paperNextTaskButton").click();}assert.equal(app.run("wordProgress.size"),0);assert.equal(app.run("queueIndex"),0);assert.equal(app.get("paperReviewPanel").hidden,false);assert.deepEqual(plain(app.run("paperState.tasks")),tasks);
 });
 await check("Whole school Units and own-list order keep their exact vocabulary IDs",async()=>{
  for(const count of [44,51]){const app=fresh();app.run('var unit=groups.find(g=>g.entries.length==='+count+');chooseLearningMode(unit.entries);startModeSession("paper")');assert.equal(app.run("paperState.tasks.length"),count);}
  const app=fresh();app.run('var ownPaper=customStore.saveList({name:"Paper",entries:Array.from({length:30},(_,i)=>({english:"word"+i,german:"Wort"+i}))});loadCustomVocabulary();startCustomList(ownPaper.id);startModeSession("paper")');assert.deepEqual(plain(app.run("paperState.tasks.map(t=>t.cardId)")),plain(app.run("ownPaper.entries.map(t=>t.id)")));
 });
 await check("Instructions/help/writing/review/results preserve safe viewport and scrolling transitions",async()=>{
  const app=fresh();start(app);assert.equal(app.document.body.classList.contains("paper-writing-active"),true);await app.get("paperHelpButton").click();assert.equal(app.document.body.classList.contains("paper-writing-active"),false);await app.get("paperHelpCloseButton").click();assert.equal(app.document.body.classList.contains("paper-writing-active"),true);await write(app);assert.equal(app.document.body.classList.contains("paper-writing-active"),true);assert.equal(app.get("paperBackToTasksButton").hidden,true);await app.get("paperBackToTasksButton").click();assert.equal(app.run("paperState.stage"),"review");await grade(app,[1]);assert.equal(app.document.body.classList.contains("paper-writing-active"),false);
 });
 await check("Legacy OCR drafts retain original answers/raw pages and require new explicit self-choices",async()=>{
  const app=fresh();start(app);const old=plain(app.run("paperState"));delete old.reviewMethod;delete old.reviewIndex;old.stage="review";old.writingFinished=true;old.hadPhotos=true;old.rawPages=["1. Original OCR text"];old.answers.forEach((a,i)=>{delete a.selfCorrect;a.text=i?"original draft":"Original OCR text";a.confirmed=true;});app.run('restorePaperTest('+JSON.stringify(old)+')');assert.equal(app.run("paperState.answers[0].text"),"Original OCR text");assert.deepEqual(plain(app.run("paperState.rawPages")),old.rawPages);assert.equal(app.get("paperSelfNextButton").disabled,true);assert.equal(app.run("wordProgress.size"),0);assert.equal(app.get("paperCameraButton"),null);assert.equal(app.run('typeof recognizePaperPhotos'),"undefined");
  const copy=app.run("paperCodec.snapshot(paperState)");assert.equal(copy.answers[1].text,"original draft");assert.equal(copy.hadPhotos,true);assert.ok(!JSON.stringify(copy).includes("blob:"));
 });
 await check("Completed legacy results remain readable; malformed self-results cannot fall back to automatic grading",async()=>{
  const app=fresh();start(app);const old=plain(app.run("paperState"));delete old.reviewMethod;delete old.reviewIndex;old.stage="result";old.writingFinished=true;old.answers.forEach((a,i)=>{delete a.selfCorrect;a.text=old.tasks[i].english;a.confirmed=true;});const result=app.run('paperCodec.read('+JSON.stringify(old)+')');assert.equal(result.result.correct,3);old.reviewMethod="self";assert.throws(()=>app.run('paperCodec.read('+JSON.stringify(old)+')'));
 });
 await check("Checked choices and review position resume exactly without premature or duplicate ratings",async()=>{
  const app=fresh();start(app);await write(app);await app.get("paperSelfWrongButton").click();await app.get("paperSelfRightButton").click();app.run("saveProgress()");const reopened=fresh(new Map(app.stored));reopened.run("resumeExercise()");assert.equal(reopened.run("paperState.reviewIndex"),2);assert.equal(reopened.get("paperSelfRightButton").getAttribute("aria-pressed"),"false");assert.equal(reopened.run("paperState.answers[0].selfCorrect"),false);assert.equal(reopened.run("paperState.answers[1].selfCorrect"),true);assert.equal(reopened.run("wordProgress.size"),0);await reopened.get("paperSelfRightButton").click();const before=reopened.run("JSON.stringify(Array.from(wordProgress))");reopened.run("evaluatePaperTest()");assert.equal(reopened.run("JSON.stringify(Array.from(wordProgress))"),before);
 });
 await check("Wrong-only rounds preserve mode errors and the exact previous subset through multiple repetitions",async()=>{
  const app=fresh();start(app,4);const initial=plain(app.run("paperState.tasks"));await grade(app,[1,3]);await app.get("paperRepeatWrongButton").click();assert.deepEqual(plain(app.run("paperState.tasks.map(t=>t.cardId)")).sort(),[initial[0].cardId,initial[2].cardId].sort());await grade(app,[1]);const id=app.run("paperState.result.wrongCards[0].id");await app.get("paperRepeatWrongButton").click();assert.deepEqual(plain(app.run("paperState.tasks.map(t=>t.cardId)")),[id]);await grade(app);assert.equal(app.get("paperRepeatWrongButton").hidden,true);assert.ok(plain(app.run("readModeErrors()")).every(error=>error.mode==="paper"));await app.get("paperRepeatSelectionButton").click();assert.deepEqual(plain(app.run("paperState.tasks.map(t=>t.cardId)")).sort(),initial.map(t=>t.cardId).sort());
 });
 await check("Blocked/full storage keeps self-control usable and cannot claim saved results",async()=>{
  for(const blocked of [true,false]){let deny=blocked;const app=fresh(new Map(),{configureStorage(raw){const set=raw.setItem.bind(raw);raw.setItem=(k,v)=>{if(deny)throw Error("quota");set(k,v);};if(blocked)raw.getItem=()=>{throw Error("blocked")};}});start(app,2);deny=true;await grade(app,[1]);assert.equal(app.run("paperState.result.incorrect"),1);assert.equal(app.get("browserStorageNotice").hidden,false);}
 });
 await check("A foreign/pending account cannot change or grade an older paper draft",async()=>{
  const app=fresh();start(app);await write(app);const saved=app.run("JSON.stringify(paperState.answers)");app.run('cloudUser={uid:"foreign"}');await app.get("paperSelfRightButton").click();await app.get("paperSelfNextButton").click();assert.equal(app.run("JSON.stringify(paperState.answers)"),saved);assert.equal(app.run("wordProgress.size"),0);
 });
 await check("Other vocabulary modes still animate only their own card",async()=>{
  for(const mode of ["cards","write"]){const app=fresh();app.run('var motionTargets=[];playMotion=e=>motionTargets.push(e);chooseLearningMode(groups[0].entries.slice(0,2));startModeSession('+JSON.stringify(mode)+')');assert.equal(app.run('motionTargets.includes(document.querySelector("#quizScreen .study-card"))'),true);assert.equal(app.run('motionTargets.includes(document.getElementById("paperTasks"))'),false);}
 });
 console.log("PASS "+checks+" paper self-control/legacy/storage integration scenarios; archived OCR research tests remain outside the active app.");}
run().catch(error=>{console.error(error);process.exitCode=1;});
