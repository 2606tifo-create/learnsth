"use strict";
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const context=vm.createContext({});
for(const name of ["geometry-rules","word-class-catalog","word-class-rules","word-class-theory-catalog"])vm.runInContext(fs.readFileSync("work/v30/app/"+name+".js","utf8"),context);
const catalog=vm.runInContext("createWordClassCatalog()",context),rules=vm.runInContext("createWordClassRules(createWordClassCatalog(),createGeometryRules({shapes:[],solids:[],parts:[]}))",context);
const plain=value=>JSON.parse(JSON.stringify(value)),categories=["preposition","article","pronoun","attributive"];
assert.deepEqual(Object.keys(catalog.categories),categories);assert.ok(catalog.sentences.length>=48);
const all=[...catalog.words,...catalog.sentences];assert.equal(new Set(all.map(q=>q.id)).size,all.length);
for(const category of categories)assert.ok(catalog.sentences.filter(q=>q.category===category).length>=12);
for(const question of all){assert.ok(question.word.length>0&&!/\s/.test(question.word));assert.ok(categories.includes(question.category));assert.ok(question.explanation.length>=15);}
assert.ok(catalog.sentences.some(q=>q.word.toLowerCase()==="den"&&q.category==="article"));
assert.ok(catalog.sentences.some(q=>q.word.toLowerCase()==="den"&&q.category==="pronoun"));
assert.ok(!catalog.words.some(q=>["der","die","das","den","dem","des","kein","eine","einer","einen","einem","eines","während","im","am"].includes(q.word.toLowerCase())));
assert.ok(!catalog.words.some(q=>q.category==="attributive"));
for(let mask=1;mask<16;mask++)for(const format of ["word","sentence"]){
 const chosen=categories.filter((_,index)=>mask&(1<<index));
 const config=rules.settings({categories:chosen,format});
 assert.equal(config.categories.includes("attributive"),format==="sentence"&&chosen.includes("attributive"));
 const bank=rules.available(config),questions=rules.questions(config,()=>.37);
 assert.equal(questions.length,Math.min(12,bank.length));assert.equal(new Set(questions.map(q=>q.id)).size,questions.length);
 for(const q of questions){assert.ok(chosen.includes(q.answer));assert.deepEqual(plain(q.choices),plain(config.categories));assert.ok(bank.some(entry=>entry.id===q.id));}
 if(questions.length){
  for(const category of config.categories)assert.ok(questions.some(q=>q.category===category));
  const state=rules.start(questions);assert.equal(rules.next(state),false);assert.equal(rules.answer(state,"invented"),false);
  assert.equal(rules.answer(state,questions[0].answer),true);assert.equal(state.correct,1);assert.equal(rules.answer(state,questions[0].answer),false);
  assert.equal(rules.next(state),true);
 }
}
for(const config of [{format:"unknown",categories:["article"]},{format:"word",categories:["invented"]},{format:"sentence",categories:"article"}])assert.throws(()=>rules.settings(config));
console.log("PASS local word/sentence banks, unique stable targets, ambiguous form exclusions, all category subsets/formats, finite balanced rounds and duplicate guards");
const theory=vm.runInContext("createWordClassTheoryCatalog(createWordClassCatalog())",context);
assert.equal(theory.length,6);const theoryExamples=theory.flatMap(section=>section.examples||[]);
assert.ok(theoryExamples.length>=10);for(const example of theoryExamples){assert.ok(catalog.sentences.some(q=>q.id===example.id&&q.category===example.category&&q.word===example.word));}
assert.deepEqual([...new Set(theoryExamples.map(example=>example.category))].sort(),categories.slice().sort());
console.log("PASS six theory sections reference the exact existing exercise categories/targets without a parallel exercise bank");
async function ui(){
 const path=require("node:path"),{loadSources,renderApplication}=require("./build-assembly.cjs"),{createApp}=require("./dom-harness.cjs");
 const html=renderApplication(loadSources(process.cwd()),{css:"",motion:"",version:"word-class-test",readAsset:file=>fs.readFileSync(path.join("work/v30/assets",file))});
 const stack=[null];let cursor=0,app;
 const history={get state(){return stack[cursor];},replaceState(s){stack[cursor]=structuredClone(s);},pushState(s){stack.splice(cursor+1);stack.push(structuredClone(s));cursor++;},go(delta){const next=cursor+delta;if(next<0||next>=stack.length)return;cursor=next;app.dispatchWindow("popstate",{state:stack[cursor]});},back(){this.go(-1);},forward(){this.go(1);}};
 app=createApp(html,new Map(),"browser",{configureStorage(_raw,_ctx,win){win.history=history;}});
 assert.ok(app.get("germanWordClassesButton"),"German offers the real word-class exercise");
 await app.get("germanSubjectButton").click();await app.get("germanSpellingButton").click();await app.get("spellingTasksButton").click();await app.get("spellingStartButton").click();
 const spellingBefore=app.run("JSON.stringify(spellingController.session())");assert.notEqual(spellingBefore,"null");await app.get("homeButton").click();
 const visible=()=>app.document.querySelectorAll(".screen").filter(screen=>!screen.hidden).map(screen=>screen.id);
 await app.get("germanSubjectButton").click();await app.get("germanWordClassesButton").click();assert.deepEqual(visible(),["wordClassScreen"]);
 await app.get("wordClassTheoryButton").click();assert.deepEqual(visible(),["wordClassTheoryScreen"]);
 const details=app.get("wordClassTheoryBody").querySelectorAll("details");assert.equal(details.length,6);assert.equal(details[0].open,true);assert.ok(details.slice(1).every(section=>!section.open));assert.ok(app.get("wordClassTheoryBody").querySelectorAll("mark").length>=10);
 assert.equal(app.get("wordClassTheoryScreen").children.at(-1).id,"wordClassTheoryTasksButton");await app.get("wordClassTheoryTasksButton").click();assert.deepEqual(visible(),["wordClassSettingsScreen"]);
 await app.get("backButton").click();assert.deepEqual(visible(),["wordClassTheoryScreen"]);history.forward();assert.deepEqual(visible(),["wordClassSettingsScreen"]);
 app.run('openLearningScreen(document.getElementById("wordClassScreen"))');
 await app.get("wordClassTasksButton").click();assert.deepEqual(visible(),["wordClassSettingsScreen"]);
 const checkboxes=()=>app.get("wordClassCategories").querySelectorAll("input");
 async function select(chosen){for(const input of checkboxes()){input.checked=chosen.includes(input.value);await input.dispatch("change");}}
 for(const format of ["sentence","word"]){
  await app.get("wordClassFormats").querySelector('[data-word-class-format="'+format+'"]').click();
  const allowed=format==="word"?categories.slice(0,3):categories;
  for(const chosen of [allowed,...allowed.map(category=>[category])]){
   await select(chosen);assert.equal(app.get("wordClassStartButton").disabled,false);
   await app.get("wordClassStartButton").click();assert.deepEqual(visible(),["wordClassPracticeScreen"]);
   history.back();assert.deepEqual(visible(),["wordClassSettingsScreen"]);
   assert.deepEqual(checkboxes().filter(input=>input.checked).map(input=>input.value),chosen,"Back preserves the exact chosen categories");
   assert.equal(app.get("wordClassFormats").querySelector('[data-word-class-format="'+format+'"]').getAttribute("aria-pressed"),"true");
   history.forward();assert.deepEqual(visible(),["wordClassPracticeScreen"]);
   assert.equal(app.run("isActiveLearningScreen()"),true);
   assert.equal(app.get("wordClassQuestion").querySelectorAll("mark").length,format==="sentence"?1:0);
   const state=app.run("wordClassController.session()"),q=state.questions[0];
   assert.equal(app.get("wordClassQuestion").textContent,(q.before||"")+q.word+(q.after||""));
   assert.deepEqual(app.get("wordClassAnswers").children.map(button=>button.getAttribute("data-category")),chosen);
   const correct=app.get("wordClassAnswers").querySelector('[data-category="'+q.answer+'"]');await correct.click();
   assert.match(app.get("wordClassFeedback").textContent,/Richtig/);assert.equal(app.run("wordClassController.session().correct"),1);
   await correct.click();assert.equal(app.run("wordClassController.session().correct"),1);
   if(state.questions.length>1){await app.get("wordClassNextButton").click();const before=app.run("JSON.stringify(wordClassController.session())");await correct.click();assert.equal(app.run("JSON.stringify(wordClassController.session())"),before,"Detached old answer cannot grade the next target");}
   app.run('openLearningScreen(document.getElementById("wordClassSettingsScreen"))');
  }
  if(format==="word"){assert.equal(app.get("wordClassCategory-attributive").closest("label").hidden,true);assert.equal(app.get("wordClassCategory-attributive").checked,false);}
 }
 await select([]);assert.equal(app.get("wordClassStartButton").disabled,true);
 await select(["article"]);await app.get("wordClassStartButton").click();assert.equal(app.run("wordClassController.session().questions.length"),1);await app.get("wordClassAnswers").children[0].click();await app.get("wordClassNextButton").click();assert.deepEqual(visible(),["wordClassResultScreen"]);
 await app.get("wordClassChooseButton").click();await app.get("wordClassFormats").querySelector('[data-word-class-format="sentence"]').click();await select(categories);await app.get("wordClassStartButton").click();
 const frozen=app.run("JSON.stringify(wordClassController.session())");await app.get("homeButton").click();await app.get("germanSubjectButton").click();assert.equal(app.get("germanResumeCard").hidden,false);await app.get("germanResumeButton").click();assert.equal(app.run("JSON.stringify(wordClassController.session())"),frozen);
 history.back();assert.deepEqual(visible(),["wordClassSettingsScreen"]);history.forward();assert.deepEqual(visible(),["wordClassPracticeScreen"]);
 const before=app.run("JSON.stringify(wordClassController.session())"),oldButton=app.get("wordClassAnswers").children[0];
 app.run('cloudUser={uid:"foreign-word-class-user"};openLearningScreen(document.getElementById("wordClassPracticeScreen"))');assert.equal(app.run("wordClassController.session()"),null);assert.deepEqual(visible(),["wordClassSettingsScreen"]);await oldButton.click();app.run("cloudUser=null");assert.equal(app.run("JSON.stringify(wordClassController.session())"),before);
 await app.get("homeButton").click();await app.get("homeResumeButton").click();
 let prevented=false;await app.dispatchDocument("keydown",{target:app.get("wordClassNextButton"),key:"Enter",repeat:true,preventDefault(){prevented=true;}});assert.equal(prevented,true,"Holding Enter never skips a new local exercise question");
 assert.equal(app.run("ratingHistory.length"),0);assert.equal(app.run("wordProgress.size"),0);
 assert.equal(app.run("JSON.stringify(spellingController.session())"),spellingBefore,"Existing German spelling round survives independently");
 app.run('openLearningScreen(document.getElementById("wordClassSettingsScreen"))');await app.get("wordClassFormats").querySelector('[data-word-class-format="sentence"]').click();await select(categories);await app.get("wordClassStartButton").click();
 const ratingCount=app.run("ratingHistory.length");let roundGuard=0;
 while(app.run("currentScreen.id")==="wordClassPracticeScreen"){
  const q=app.run("wordClassController.session().questions[wordClassController.session().index]");
  await app.get("wordClassAnswers").querySelector('[data-category="'+q.choices.find(value=>value!==q.answer)+'"]').click();assert.match(app.get("wordClassFeedback").textContent,/Falsch/);
  await app.get("wordClassNextButton").click();assert.ok(++roundGuard<=12);
 }
 const wrong=app.run("JSON.stringify(wordClassController.session().wrong.map(q=>q.id))");await app.get("wordClassWrongButton").click();assert.equal(app.run("JSON.stringify(wordClassController.session().questions.map(q=>q.id))"),wrong);
 const pendingBefore=app.run("JSON.stringify(wordClassController.session())");
 app.run('openLearningScreen(document.getElementById("wordClassSettingsScreen"))');await app.get("wordClassFormats").querySelector('[data-word-class-format="word"]').click();await select(["article"]);
 await app.get("homeButton").click();assert.match(app.get("homeResumeDescription").textContent,/Wörter im Satz/);await app.get("homeResumeButton").click();assert.equal(app.run("JSON.stringify(wordClassController.session())"),pendingBefore);
 app.run('var unsafeWordView=createWordClassView(createWordClassCatalog(),createWordClassRules(createWordClassCatalog(),createGeometryRules({shapes:[],solids:[],parts:[]})));unsafeWordView.question({id:0,questions:[{id:"unsafe",before:"",word:"<img src=x onerror=alert(1)>",after:"",answer:"pronoun",choices:["pronoun"]}],index:0,config:{format:"sentence"},checked:false,chosen:null},function(){})');
 assert.equal(app.get("wordClassQuestion").querySelectorAll("img").length,0);assert.match(app.get("wordClassQuestion").textContent,/<img src=x/);
 app.run('openLearningScreen(document.getElementById("wordClassPracticeScreen"))');assert.equal(app.run("JSON.stringify(wordClassController.session())"),pendingBefore);assert.equal(app.run("ratingHistory.length"),ratingCount);
 const oldRoute=structuredClone(history.state);app.run("wordClassController.start()");await app.dispatchWindow("popstate",{state:oldRoute});assert.deepEqual(visible(),["wordClassSettingsScreen"],"Old round route cannot open a replacement generation");
 const workspace=require("./cloud-workspace.js"),raw=new Map(),accountSession=workspace.memory({}),uid="synthetic-word-class-account";
 const storage={get length(){return raw.size;},key:index=>[...raw.keys()][index]??null,getItem:key=>raw.get(key)??null,setItem:(key,value)=>raw.set(key,String(value))};
 const seed=workspace.create(storage,accountSession,{uuid:()=>"word-class-generation-one"});seed.adopt(uid,{},{});
 const account=createApp(html,raw,"browser",{configureStorage(_raw,_ctx,win){win.sessionStorage=accountSession;}});
 account.run('cloudAwaiting=false;cloudUser={uid:"synthetic-word-class-account"};wordClassController.start()');const held=account.run("wordClassController.session()"),heldBefore=JSON.stringify(held);assert.ok(held);
 raw.set(seed.metaKey(uid).replace(/sync$/,"generation"),"word-class-generation-two");assert.equal(account.run("wordClassController.session()"),null);account.run('openLearningScreen(document.getElementById("wordClassPracticeScreen"))');assert.equal(account.run("currentScreen.id"),"wordClassSettingsScreen");assert.equal(JSON.stringify(held),heldBefore);
 const blocked=createApp(html,new Map(),"standalone",{configureStorage(raw){raw.getItem=()=>{throw Error("blocked");};raw.setItem=()=>{throw Error("quota");};}});blocked.run("wordClassController.start()");assert.equal(blocked.run("currentScreen.id"),"wordClassPracticeScreen");assert.equal(blocked.run("wordProgress.size"),0);
 console.log("PASS all selected categories/formats, exact targets/choices, finite singleton, safe stale answers, resume/history/account and keyboard guards; synthetic UI");
 console.log("PASS independent spelling round, exact wrong repeat, frozen selection vs new draft, text safety, real workspace-generation refusal and blocked-storage local use");
}
ui().catch(error=>{console.error(error);process.exitCode=1;});
