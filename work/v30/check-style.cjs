"use strict";
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const context=vm.createContext({});
for(const name of ["geometry-rules","style-catalog","style-rules"])vm.runInContext(fs.readFileSync("work/v30/app/"+name+".js","utf8"),context);
const catalog=vm.runInContext("createStyleCatalog()",context),rules=vm.runInContext("createStyleRules(createStyleCatalog(),createGeometryRules({shapes:[],solids:[],parts:[]}))",context);
assert.deepEqual(Object.keys(catalog.modes),["recognize","rewrite"]);assert.deepEqual(Object.keys(catalog.levels),["easy","medium","hard"]);
assert.ok(catalog.pairs.length>=24);assert.equal(new Set(catalog.pairs.map(p=>p.id)).size,catalog.pairs.length);
const average=[];for(const level of ["easy","medium","hard"]){
 const pairs=catalog.pairs.filter(pair=>pair.level===level);assert.ok(pairs.length>=8);
 const sentences=pairs.flatMap(pair=>[...pair.nominal,...pair.verbal]);average.push(sentences.reduce((n,text)=>n+text.split(/\s+/).length,0)/sentences.length);
 for(const pair of pairs){assert.ok(pair.nominal.length>=2&&pair.verbal.length>=2);assert.ok(pair.explanations.nominal.length>20&&pair.explanations.verbal.length>20);assert.ok(pair.nominal.every(text=>!pair.verbal.includes(text)));}
 for(const mode of ["recognize","rewrite"]){
  const questions=rules.questions(mode,level,()=>.37);assert.equal(questions.length,12);assert.equal(new Set(questions.map(q=>q.id)).size,12);assert.ok(questions.every(q=>q.level===level&&q.mode===mode));
  assert.deepEqual([...new Set(questions.map(q=>mode==="rewrite"?q.target:q.answer))].sort(),["nominal","verbal"]);
  const state=rules.start(questions);assert.equal(rules.next(state),false);
  const q=questions[0],answer=mode==="rewrite"?q.variants[0]:q.answer;
  const result=rules.answer(state,answer);assert.equal(result.kind,"correct");assert.equal(state.correct,1);assert.equal(rules.answer(state,answer),null);assert.equal(rules.next(state),true);
  assert.equal(state.responses.length,1);assert.equal(state.responses[0].input,answer,"Submitted raw answers remain available for local review after Next");
 }
 for(const q of rules.bank("rewrite",level))for(const variant of q.variants){assert.equal(rules.evaluate(q,variant).kind,"correct");assert.equal(rules.evaluate(q,"  "+variant.replaceAll(" ","  ")+"  ").kind,"correct");}
}
assert.ok(average[0]<average[1]&&average[1]<average[2]);assert.ok(average[2]>=18);
const rhythms=new Set();for(let seed=1;seed<=12;seed++){let n=seed;const random=()=>{n=(n*1664525+1013904223)>>>0;return n/4294967296;};const qs=rules.questions("recognize","easy",random);rhythms.add(qs.map(q=>q.answer).join(","));assert.ok(qs.every((q,i)=>!i||q.pairId!==qs[i-1].pairId));}
assert.ok(rhythms.size>1,"Recognition answers must not follow one predictable alternating rhythm");
const q=rules.bank("rewrite","easy").find(q=>q.id==="style-easy-1-rewrite-nominal");assert.ok(q);
const plausible="Die Säuberung des Klassenraums erfolgt durch uns.";assert.equal(rules.evaluate(q,plausible).kind,"uncertain");
const uncertain=rules.start([q]);assert.equal(rules.answer(uncertain,plausible).kind,"uncertain");assert.equal(uncertain.correct,0);assert.equal(uncertain.wrong.length,0);assert.equal(uncertain.uncertain.length,1);
assert.equal(uncertain.responses[0].input,plausible);assert.equal(uncertain.responses[0].kind,"uncertain");
for(const value of ["","  ","x".repeat(2001),null,{}]){const state=rules.start([q]);assert.equal(rules.answer(state,value).status,"invalid");assert.equal(state.checked,false);assert.equal(state.wrong.length,0);}
for(const args of [["other","easy"],["rewrite","extreme"]])assert.throws(()=>rules.questions(...args));
console.log("PASS 24 local style pairs/96 variants, two modes/three meaningful grades, exact variants, uncertain free answers, invalid input and finite shared rounds");
async function ui(){
 const path=require('node:path'),{loadSources,renderApplication}=require('./build-assembly.cjs'),{createApp}=require('./dom-harness.cjs');
 const html=renderApplication(loadSources(process.cwd()),{css:'',motion:'',version:'style-test',readAsset:file=>fs.readFileSync(path.join('work/v30/assets',file))});
 const app=createApp(html,new Map(),'browser'),get=id=>app.get(id),visible=()=>app.document.querySelectorAll('.screen').filter(s=>!s.hidden).map(s=>s.id);
 const automatic=new Map();let timerSequence=0;app.ctx.setTimeout=(fn,delay)=>{const id=++timerSequence;automatic.set(id,{fn,delay});return id;};app.ctx.clearTimeout=id=>automatic.delete(id);
 function continueRecognition(){const task=[...automatic].find(([,timer])=>timer.delay===900);assert.ok(task);automatic.delete(task[0]);task[1].fn();}
 assert.ok(get('germanStyleButton'),'German offers the two real style modes');
 await get('germanSubjectButton').click();await get('germanStyleButton').click();await get('styleTheoryButton').click();assert.deepEqual(visible(),['styleTheoryScreen']);
 assert.ok(get('styleTheoryBody').querySelectorAll('details').length>=5);await get('styleTheoryTasksButton').click();assert.deepEqual(visible(),['styleSettingsScreen']);await get('backButton').click();assert.deepEqual(visible(),['styleTheoryScreen']);
 for(const mode of ['recognize','rewrite'])for(const level of ['easy','medium','hard']){
  app.run('styleController.openTasks()');await get('styleMode-'+mode).click();await get('styleLevel-'+level).click();await get('styleStartButton').click();assert.deepEqual(visible(),['stylePracticeScreen']);
  const q=app.run('styleController.session().questions[0]');assert.equal(q.mode,mode);assert.equal(q.level,level);
  if(mode==='recognize'){const old=get('styleAnswers').children[0];await get('styleAnswers').querySelector('[data-style="'+q.answer+'"]').click();assert.match(get('styleFeedback').textContent,/Richtig/);assert.equal(get('styleNextButton').hidden,true);continueRecognition();assert.equal(app.run('styleController.session().index'),1);const before=app.run('JSON.stringify(styleController.session())');await old.click();assert.equal(app.run('JSON.stringify(styleController.session())'),before);}
  else{get('styleInput').value=q.variants[1];await get('styleInput').dispatch('input');await get('styleSubmitButton').click();assert.match(get('styleFeedback').textContent,/Richtig/);await get('styleNextButton').click();get('styleInput').value='Eine weitere mögliche eigene Formulierung.';await get('styleInput').dispatch('input');await get('styleSubmitButton').click();assert.match(get('styleFeedback').textContent,/Automatische Bewertung unsicher/);assert.match(get('styleFeedback').textContent,/\?/);assert.equal(app.run('styleController.session().wrong.length'),0);assert.equal(app.run('styleController.session().uncertain.length'),1);assert.equal(get('styleModels').children.length,2);}
 }
 app.run('styleController.openTasks()');await get('styleMode-rewrite').click();await get('styleStartButton').click();get('styleInput').value='<img src=x> Meine Formulierung';await get('styleInput').dispatch('input');const before=app.run('JSON.stringify(styleController.session())');await get('homeButton').click();await get('homeResumeButton').click();assert.equal(app.run('JSON.stringify(styleController.session())'),before);assert.equal(get('styleInput').value,'<img src=x> Meine Formulierung');
 let prevented=false;await get('styleInput').dispatch('keydown',{key:'Enter',repeat:true,preventDefault(){prevented=true;}});assert.equal(prevented,true);assert.equal(app.run('styleController.session().checked'),false);
 await get('styleSubmitButton').click();while(app.run('currentScreen.id')==='stylePracticeScreen'){if(!app.run('styleController.session().checked')){get('styleInput').value='Eigene Antwort';await get('styleInput').dispatch('input');await get('styleSubmitButton').click();}await get('styleNextButton').click();}
 assert.deepEqual(visible(),['styleResultScreen']);assert.match(get('styleReview').textContent,/<img src=x>/);assert.equal(get('styleReview').querySelectorAll('img').length,0);const ids=app.run('JSON.stringify(styleController.session().uncertain.map(q=>q.id))');await get('styleUncertainButton').click();assert.equal(app.run('JSON.stringify(styleController.session().questions.map(q=>q.id))'),ids);
 const held=app.run('JSON.stringify(styleController.session())');app.run('cloudUser={uid:"foreign-style"};openLearningScreen(document.getElementById("stylePracticeScreen"))');assert.deepEqual(visible(),['styleSettingsScreen']);assert.equal(get('styleInput').value,'');app.run('cloudUser=null');assert.equal(app.run('JSON.stringify(styleController.session())'),held);assert.equal(app.run('ratingHistory.length'),0);assert.equal(app.run('wordProgress.size'),0);
 const workspace=require("./cloud-workspace.js"),raw=new Map(),session=workspace.memory({}),uid="synthetic-style-account";
 const storage={get length(){return raw.size;},key:i=>[...raw.keys()][i]??null,getItem:k=>raw.get(k)??null,setItem:(k,v)=>raw.set(k,String(v))};
 const seed=workspace.create(storage,session,{uuid:()=>"style-generation-one"});seed.adopt(uid,{},{});
 const account=createApp(html,raw,"browser",{configureStorage(_r,_c,w){w.sessionStorage=session;}});account.run('cloudAwaiting=false;cloudUser={uid:"synthetic-style-account"};styleController.start()');const round=account.run("styleController.session()"),saved=JSON.stringify(round);assert.ok(round);raw.set(seed.metaKey(uid).replace(/sync$/,"generation"),"style-generation-two");assert.equal(account.run("styleController.session()"),null);account.run('openLearningScreen(document.getElementById("stylePracticeScreen"))');assert.equal(account.run("currentScreen.id"),"styleSettingsScreen");assert.equal(JSON.stringify(round),saved);
 console.log('PASS style UI: six configurations, theory/route, exact/free/uncertain answers, models, raw drafts/results, stale/owner/keyboard guards and no vocabulary writes');
}
ui().catch(error=>{console.error(error);process.exitCode=1;});
