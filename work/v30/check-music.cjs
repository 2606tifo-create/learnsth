"use strict";
const {startMusicThroughSetup}=require("./music-setup-test-helpers.cjs");

const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const ctx=vm.createContext({});
for(const name of ["geometry-rules","music-rules","music-figure","music-theory-catalog"])vm.runInContext(fs.readFileSync("work/v30/app/"+name+".js","utf8"),ctx);
const rules=vm.runInContext('createMusicRules(createGeometryRules({shapes:[],solids:[],parts:[]}))',ctx),plain=value=>JSON.parse(JSON.stringify(value));
for(const [clef,names]of [["treble","AHCDEFG AHCDEFG AHC".replaceAll(" ","")],["bass","CDEFG AHCDEFG AHCDE".replaceAll(" ","")]]){
  assert.equal(names.length,17);
  for(let step=-4;step<=12;step++)assert.equal(rules.note(clef,step).name,names[step+4],clef+" step "+step);
}
assert.equal(rules.note("treble",-2).octave,4);assert.equal(rules.note("treble",-2).name,"C");
assert.equal(rules.note("bass",10).octave,4);assert.equal(rules.note("bass",10).name,"C");
for(const clef of ["treble","bass","mixed"])for(const [level,min,max]of [["easy",0,8],["medium",-2,10],["hard",-4,12]]){
 const questions=rules.questions(clef,level,()=>.37);
 assert.equal(questions.length,clef!=="mixed"&&level==="easy"?9:12);
 assert.equal(new Set(questions.map(q=>q.id)).size,questions.length);
 assert.ok(questions.every(q=>q.step>=min&&q.step<=max&&q.choices.includes(q.answer)));
 if(clef==="mixed")assert.deepEqual([...new Set(questions.map(q=>q.clef))].sort(),["bass","treble"]);
 const state=rules.start(questions);assert.equal(rules.answer(state,"X"),false);assert.equal(rules.next(state),false);
 assert.equal(rules.answer(state,questions[0].answer),true);assert.equal(rules.answer(state,questions[0].answer),false);
 assert.equal(state.correct,1);assert.equal(rules.next(state),true);
 const wrong=questions[1].choices.find(x=>x!==questions[1].answer);rules.answer(state,wrong);
 assert.equal(state.wrong.length,1);assert.equal(rules.start(state.wrong).questions[0].id,questions[1].id);
}
for(const bad of [()=>rules.note("alto",0),()=>rules.note("treble",.5),()=>rules.note("bass",13),()=>rules.questions("mixed","impossible")])assert.throws(bad);
const figure=vm.runInContext("createMusicFigure()",ctx);
for(let step=-4;step<=12;step++){
 const geometry=figure.geometry(step);assert.equal(geometry.y,150-step*8);
 const expected=step<0?[-2,-4].filter(v=>v>=step):[10,12].filter(v=>v<=step);
 assert.deepEqual(plain(geometry.ledgerSteps),expected);
}
console.log("PASS both clefs/34 note positions, nine configurations, finite exact rounds, invalid answers, duplicate guard and ledger geometry");
const theory=vm.runInContext("createMusicTheoryCatalog()",ctx),examples=theory.flatMap(section=>section.examples||[]);
assert.equal(theory.length,8);assert.ok(examples.length>=10);
for(const example of examples)assert.equal(rules.alteredName(example.clef,example.step,example.accidental||null,example.signature||null),example.expected,example.caption);
assert.deepEqual([...new Set(examples.map(e=>e.accidental).filter(Boolean))].sort(),["flat","natural","sharp"]);
assert.ok(examples.some(e=>e.signature==="g-major"));assert.equal(rules.alteredName("treble",4,"flat"),"B");
assert.equal(rules.alteredName("treble",1,"natural","g-major"),"F");
assert.throws(()=>rules.alteredName("treble",1,"unknown"));
console.log("PASS eight theory sections and all local pitch/accidental/key-signature examples, German H/B and natural-sign override");
async function ui(){
 const {loadSources,renderApplication}=require("./build-assembly.cjs"),{createApp}=require("./dom-harness.cjs"),path=require("node:path");
 const html=renderApplication(loadSources(process.cwd()),{css:"",motion:"",version:"music-test",readAsset:file=>fs.readFileSync(path.join("work/v30/assets",file))});
 const stack=[null];let cursor=0,app;
 const history={get state(){return stack[cursor];},replaceState(s){stack[cursor]=structuredClone(s);},pushState(s){stack.splice(cursor+1);stack.push(structuredClone(s));cursor++;},go(delta){const next=cursor+delta;if(next<0||next>=stack.length)return;cursor=next;app.dispatchWindow("popstate",{state:stack[cursor]});},back(){this.go(-1);},forward(){this.go(1);}};
 app=createApp(html,new Map(),"browser",{configureStorage(_raw,_ctx,win){win.history=history;}});
 assert.ok(app.get("musicSubjectButton"),"Music is a real available subject");
 assert.equal(app.get("majorSubjects").querySelectorAll(".subject-card").length,3);
 assert.equal(app.get("minorSubjects").querySelectorAll(".subject-card").length,1);
 const visible=()=>app.document.querySelectorAll(".screen").filter(screen=>!screen.hidden).map(screen=>screen.id);
 await app.get("musicSubjectButton").click();assert.deepEqual(visible(),["musicScreen"]);
 await app.get("musicNotesButton").click();assert.deepEqual(visible(),["musicNotesScreen"]);
 await app.get("musicTheoryButton").click();assert.deepEqual(visible(),["musicTheoryScreen"]);
 const sections=app.get("musicTheoryBody").querySelectorAll("details");assert.equal(sections.length,8);assert.equal(sections[0].open,true);assert.ok(sections.slice(1).every(section=>!section.open));
 assert.ok(app.get("musicTheoryBody").querySelectorAll("svg").length>=10);
 assert.equal(app.get("musicTheoryScreen").children.at(-1).id,"musicTheoryTasksButton");
 await app.get("musicTheoryTasksButton").click();assert.deepEqual(visible(),["musicSettingsScreen"]);
 await app.get("backButton").click();assert.deepEqual(visible(),["musicTheoryScreen"]);history.forward();assert.deepEqual(visible(),["musicSettingsScreen"]);
 app.run('openLearningScreen(document.getElementById("musicNotesScreen"))');
 await app.get("musicTasksButton").click();assert.deepEqual(visible(),["musicSettingsScreen"]);
 assert.equal(app.get("musicStartButton").disabled,true);
 const before=app.run("JSON.stringify([wordProgress,ratingHistory,queue,resumableExercise])");
 for(const clef of ["treble","bass","mixed"])for(const level of ["easy","medium","hard"]){
  for(const button of app.get("musicClefChoices").querySelectorAll("button"))if(button.getAttribute("aria-pressed")==="true")await button.click();
  for(const key of clef==="mixed"?["treble","bass"]:[clef])await app.get("musicClefChoices").querySelector('[data-music-clef="'+key+'"]').click();
  await app.get("musicLevelChoices").querySelector('[data-music-level="'+level+'"]').click();await startMusicThroughSetup(app);assert.deepEqual(visible(),["musicPracticeScreen"]);
  history.back();assert.deepEqual(visible(),["musicSettingsScreen"]);assert.equal(app.get("musicLevelChoices").querySelector('[data-music-level="'+level+'"]').getAttribute("aria-pressed"),"true");history.forward();assert.deepEqual(visible(),["musicPracticeScreen"]);
  assert.equal(app.run("isActiveLearningScreen()"),true);const q=app.run("musicController.session().current");assert.equal(app.get("musicFigure").querySelectorAll("svg").length,1);
  const correct=app.get("musicAnswers").querySelectorAll("button").find(button=>button.dataset.note===q.answer);await correct.click();assert.equal(app.run("musicController.session().correct"),1);assert.equal(app.get("musicNextButton").hidden,true);
  const after=app.run("JSON.stringify(musicController.session())");await correct.click();assert.equal(app.run("JSON.stringify(musicController.session())"),after);
  await app.get("homeButton").click();assert.equal(app.get("homeResumeCard").hidden,false);await app.get("musicSubjectButton").click();await app.get("musicResumeButton").click();assert.equal(app.run("JSON.stringify(musicController.session())"),after);
  await app.get("musicFinishButton").click();assert.deepEqual(visible(),["musicResultScreen"]);app.run('openLearningScreen(document.getElementById("musicSettingsScreen"))');
 }
 assert.equal(app.run("JSON.stringify([wordProgress,ratingHistory,queue,resumableExercise])"),before);
 const workspace=require("./cloud-workspace.js"),raw=new Map(),accountSession=workspace.memory({}),uid="synthetic-music-account";
 const storage={get length(){return raw.size;},key:index=>[...raw.keys()][index]??null,getItem:key=>raw.get(key)??null,setItem:(key,value)=>raw.set(key,String(value))};
 const seed=workspace.create(storage,accountSession,{uuid:()=>"music-generation-one"});seed.adopt(uid,{},{});
 const account=createApp(html,raw,"browser",{configureStorage(_raw,_ctx,win){win.sessionStorage=accountSession;}});
 account.run('cloudAwaiting=false;cloudUser={uid:"synthetic-music-account"};document.getElementById("musicClefChoices").querySelector("[data-music-clef=treble]").click();document.getElementById("musicLevelChoices").querySelector("[data-music-level=easy]").click();musicController.start()');
 const held=account.run("musicController.session()"),heldBefore=JSON.stringify(held);assert.ok(held);
 raw.set(seed.metaKey(uid).replace(/sync$/,"generation"),"music-generation-two");
 assert.equal(account.run("musicController.session()"),null,"Real workspace generation change hides an outdated round");
 account.run('openLearningScreen(document.getElementById("musicPracticeScreen"))');
 assert.equal(account.run("currentScreen.id"),"musicSettingsScreen");assert.equal(JSON.stringify(held),heldBefore,"Old answers remain intact when another tab changes the generation");
 console.log("PASS subject groups, nine live configurations, actual SVG, independent resume, Back/Forward, shared journals and real workspace generation guards; synthetic DOM");
}
ui().catch(error=>{console.error(error);process.exitCode=1;});
