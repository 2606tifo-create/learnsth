'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const context=vm.createContext({});
for(const file of ['spelling-case-catalog','spelling-catalog','spelling-rules'])vm.runInContext(fs.readFileSync('work/v30/app/'+file+'.js','utf8'),context);
const catalog=vm.runInContext('createSpellingCatalog()',context),rules=vm.runInContext('createSpellingRules(createSpellingCatalog())',context),plain=v=>JSON.parse(JSON.stringify(v));
const task=id=>catalog.texts.find(q=>q.id===id);
const caseTask=task('case-easy-01-v1'),commaTask=task('comma-relative-01-v1');
assert.ok(caseTask&&commaTask);
for(const [q,right,wrong]of [[caseTask,0,1],[commaTask,1,0]]){
 const state=rules.start([q]);
 for(const index of [right,wrong]){
  const result=rules.choose(state,q.positions[index].id);
  assert.deepEqual(plain(result),{status:'selected',id:q.positions[index].id,selected:true},'Selection does not reveal whether the position is correct');
  assert.equal(state.correct+state.incorrect,0);assert.equal(state.feedback,null);
  assert.equal(rules.choose(state,q.positions[index].id).selected,false,'A second click removes the choice');
 }
 assert.equal(state.decisions.found.length+state.decisions.wrong.length,0);
 assert.equal(rules.choose(state,'unknown'),null);
}
for(const [q,indices]of [[caseTask,[0,2,5,8,9,15]],[commaTask,[1,6]]]){
 const state=rules.start([q]);for(const i of indices)rules.choose(state,q.positions[i].id);
 const result=rules.finish(state);assert.deepEqual({found:result.found,wrong:result.wrong,missed:result.missed,correct:result.correct},{found:indices.length,wrong:0,missed:0,correct:true});
 assert.equal(state.correct,1);assert.equal(rules.finish(state),null);assert.equal(rules.choose(state,q.positions[0].id),null);assert.equal(rules.next(state),true);assert.equal(state.done,true);
}
const failed=rules.start([caseTask]);rules.choose(failed,caseTask.positions[0].id);rules.choose(failed,caseTask.positions[1].id);
const result=rules.finish(failed);assert.deepEqual({found:result.found,wrong:result.wrong,missed:result.missed,correct:result.correct},{found:1,wrong:1,missed:5,correct:false});
console.log('PASS neutral reversible case/comma choices, exact explicit grading and no early counters');

async function ui(){
 const {loadSources,renderApplication}=require('./build-assembly.cjs'),{createApp}=require('./dom-harness.cjs');
 const html=renderApplication(loadSources(process.cwd()),{css:'',motion:'',version:'german-feedback-test',readAsset:file=>fs.readFileSync(path.join('work/v30/assets',file))});
 for(const kind of ['case','comma']){
  const values=new Map(),app=createApp(html,values,'browser'),get=id=>app.get(id);
  app.run('spellingController.openSettings("germanScreen",'+JSON.stringify(kind)+')');await get('spellingStartButton').click();
  assert.equal(app.run('currentScreen.id'),'spellingPracticeScreen');
  const current=app.run('spellingController.session().questions[0]'),good=current.positions.findIndex(p=>p.id===current.targets[0].id),bad=current.positions.findIndex(p=>!current.targets.some(t=>t.id===p.id));
  assert.ok(good>=0&&bad>=0);
  const buttons=get('spellingText').querySelectorAll('button'),saved=JSON.stringify([...values]);
  for(const index of [good,bad]){
   await buttons[index].click();
   assert.equal(buttons[index].getAttribute('aria-pressed'),'true');assert.equal(buttons[index].dataset.tone,'selected');
   assert.doesNotMatch(buttons[index].getAttribute('aria-label'),/richtig|falsch|fehlend|bleibt klein/i);
   assert.equal(get('spellingDecision').textContent,'');assert.equal(get('spellingFeedback').textContent,'');assert.equal(get('spellingSolution').hidden,true);
  }
  if(kind==='case')assert.notEqual(buttons[bad].textContent,current.tokens[bad].toLowerCase(),'Wrong guess is displayed neutrally in uppercase too');
  assert.equal(JSON.stringify([...values]),saved,'Marking alone writes no learning result');
  assert.equal(app.run('spellingController.session().correct+spellingController.session().incorrect'),0);
  await get('homeButton').click();await get('homeResumeButton').click();
  assert.equal(app.run('currentScreen.id'),'spellingPracticeScreen');
  const restored=get('spellingText').querySelectorAll('button');assert.equal(restored[bad].getAttribute('aria-pressed'),'true');assert.equal(restored[bad].dataset.tone,'selected');
  await restored[bad].click();assert.equal(restored[bad].getAttribute('aria-pressed'),'false');assert.equal(restored[bad].dataset.tone,'neutral');
  assert.equal(JSON.stringify([...values]),saved);
  await restored[bad].click();assert.equal(restored[bad].dataset.tone,'selected');
  await get('spellingFinishButton').click();assert.match(get('spellingFeedback').textContent,/Falsch/);assert.equal(get('spellingSolution').hidden,kind==='case'); if(kind==='case'){assert.equal(get('spellingSolution').textContent,'');assert.equal(restored[good].textContent,current.positions[good].expected);assert.equal(restored[bad].dataset.tone,'wrong');}
  const committed=JSON.stringify([...values]);assert.notEqual(committed,saved);await get('spellingFinishButton').click();assert.equal(JSON.stringify([...values]),committed,'Repeated Finish cannot add another event');
  const state=app.run('JSON.stringify(spellingController.session())');await restored[bad].click();assert.equal(app.run('JSON.stringify(spellingController.session())'),state);
  assert.equal(app.run('ratingHistory.length'),0);assert.equal(app.run('wordProgress.size'),0);
  app.run('cloudUser={uid:"foreign-feedback-account"}');await restored[good].click();assert.equal(app.run('spellingController.session()'),null);assert.equal(JSON.stringify([...values]),committed);
 }
 console.log('PASS neutral rendered/accessible selection, undo by toggle, Home resume, explicit immutable commit, stale/owner guards and untouched vocabulary');
 let reduceMotion=false;
 const motionApp=createApp(html,new Map(),'browser',{configureStorage(_raw,_ctx,win){
  const media=win.matchMedia;
  win.matchMedia=query=>query.includes('prefers-reduced-motion')?{matches:reduceMotion}:media(query);
 }});
 const motionText=motionApp.get('spellingText'), questionAnimations=[];
 motionText.animate=(frames)=>{questionAnimations.push(frames);return {cancel(){}};};
 motionApp.run('spellingController.openSettings("germanScreen","case")');
 await motionApp.get('spellingStartButton').click();
 const startingAnimations=questionAnimations.length;
 await motionText.querySelector('button').click();
 await motionApp.get('spellingFinishButton').click();
 assert.equal(questionAnimations.length,startingAnimations,'Selection and grading leave the current text stationary');
 await motionApp.get('spellingNextButton').click();
 assert.equal(questionAnimations.length,startingAnimations+1,'The next text gets exactly one entrance animation');
 assert.equal(motionApp.run('spellingController.session().index'),1);
 reduceMotion=true;
 await motionApp.get('spellingFinishButton').click();
 await motionApp.get('spellingNextButton').click();
 assert.equal(questionAnimations.length,startingAnimations+1,'Reduced motion preserves the next text without entrance animation');
 assert.equal(motionApp.run('spellingController.session().index'),2);
 console.log('PASS only the next spelling text receives question motion and reduced motion skips it');
 let app;const stack=[null];let cursor=0;
 const history={get state(){return stack[cursor];},replaceState(s){stack[cursor]=structuredClone(s);},pushState(s){stack.splice(cursor+1);stack.push(structuredClone(s));cursor++;},go(delta){const to=cursor+delta;if(to<0||to>=stack.length)return;cursor=to;app.dispatchWindow('popstate',{state:stack[cursor]});},back(){this.go(-1);},forward(){this.go(1);}};
 app=createApp(html,new Map(),'browser',{configureStorage(_raw,_ctx,win){win.history=history;}});const get=id=>app.get(id),jobs=new Map();let timerId=0;
 app.ctx.setTimeout=(fn,delay)=>{const id=++timerId;jobs.set(id,{fn,delay});return id;};app.ctx.clearTimeout=id=>jobs.delete(id);
 const pending=()=>[...jobs].find(([,job])=>job.delay===900),flush=()=>{const found=pending();assert.ok(found,'An answered recognition task schedules automatic continuation');jobs.delete(found[0]);found[1].fn();};
 app.run('styleController.openTasks()');await get('styleStartButton').click();
 const state=()=>app.run('styleController.session()'),question=()=>state().questions[state().index],old=get('styleAnswers').querySelector('[data-style="'+question().answer+'"]');
 await old.click();assert.equal(state().index,0);assert.equal(state().correct,1);assert.match(get('styleFeedback').textContent,/Richtig/);assert.equal(get('styleNextButton').hidden,true,'Recognition never needs a Next click');
 await get('styleNextButton').click();assert.equal(state().index,0,'Hidden legacy Next is inert for recognition');flush();assert.equal(state().index,1);assert.equal(state().checked,false);
 const previous=JSON.stringify(state());await old.click();assert.equal(JSON.stringify(state()),previous,'Detached previous-question action cannot answer the next item');
 const wrong=question().answer==='nominal'?'verbal':'nominal',wrongId=question().id;await get('styleAnswers').querySelector('[data-style="'+wrong+'"]').click();assert.match(get('styleFeedback').textContent,/Falsch/);
 const beforeHistory=JSON.stringify(state()),historyTimer=pending()[1].fn;history.back();assert.equal(app.run('currentScreen.id'),'styleSettingsScreen');historyTimer();assert.equal(JSON.stringify(state()),beforeHistory);history.forward();assert.equal(app.run('currentScreen.id'),'stylePracticeScreen');historyTimer();assert.equal(JSON.stringify(state()),beforeHistory,'Restored browser route rejects its old timer');
 const cancelled=pending()[1].fn,saved=JSON.stringify(state());await get('homeButton').click();cancelled();assert.equal(JSON.stringify(state()),saved,'Home cancels automatic continuation');
 await get('homeResumeButton').click();assert.equal(app.run('currentScreen.id'),'stylePracticeScreen');cancelled();assert.equal(JSON.stringify(state()),saved,'A stale timer cannot resume after navigation');flush();assert.equal(state().index,2);
 while(app.run('currentScreen.id')==='stylePracticeScreen'){await get('styleAnswers').querySelector('[data-style="'+question().answer+'"]').click();flush();}
 assert.equal(app.run('currentScreen.id'),'styleResultScreen');assert.equal(state().responses.length,12);assert.deepEqual(plain(state().wrong.map(q=>q.id)),[wrongId]);await get('styleWrongButton').click();assert.deepEqual(plain(state().questions.map(q=>q.id)),[wrongId]);
 await get('styleAnswers').querySelector('[data-style="'+question().answer+'"]').click();const held=state(),heldBytes=JSON.stringify(held),foreignTimer=pending()[1].fn;app.run('cloudUser={uid:"foreign-style-feedback"}');foreignTimer();assert.equal(JSON.stringify(held),heldBytes);assert.equal(state(),null);
 assert.equal(app.run('ratingHistory.length'),0);assert.equal(app.run('wordProgress.size'),0);
 const rewrite=createApp(html,new Map(),'browser');rewrite.run('styleController.openTasks()');await rewrite.get('styleMode-rewrite').click();await rewrite.get('styleStartButton').click();rewrite.get('styleInput').value=rewrite.run('styleController.session().questions[0].variants[0]');await rewrite.get('styleInput').dispatch('input');await rewrite.get('styleSubmitButton').click();assert.equal(rewrite.get('styleNextButton').hidden,false);assert.equal(rewrite.run('styleController.session().index'),0);
 console.log('PASS immediate style verdict, automatic recognition advance, exact wrong repeat, stale/cancel/resume/owner guards and unchanged explicit rewrite');
 for(const category of ['preposition','article','pronoun','attributive']){
  const words=createApp(html,new Map(),'browser');words.run('wordClassController.openTasks()');
  for(const input of words.get('wordClassCategories').querySelectorAll('input')){input.checked=input.value===category;await input.dispatch('change');}
  await words.get('wordClassStartButton').click();assert.equal(words.run('currentScreen.id'),'wordClassPracticeScreen');await words.get('wordClassAnswers').querySelector('[data-category="'+category+'"]').click();
  assert.match(words.get('wordClassFeedback').textContent,/Richtig/);assert.ok(words.get('wordClassFeedback').querySelector('.verdict-symbol'));assert.equal(words.run('wordClassController.session().correct'),1);assert.equal(words.run('ratingHistory.length'),0);
 }
 console.log('PASS all four word-class categories provide direct feedback without vocabulary writes');
 const homeValues=new Map(),home=createApp(html,homeValues,'browser'),savedHome=JSON.stringify([...homeValues]);
 for(const name of ['major','minor']){
  assert.equal(home.get(name+'SubjectsToggle').getAttribute('aria-expanded'),String(name==='major'));
  assert.equal(home.get(name+'SubjectsList').hidden,name==='minor');
 }
 await home.get('minorSubjectsToggle').click();assert.equal(home.get('majorSubjectsList').hidden,true,'Opening minor subjects closes major subjects');assert.equal(home.get('majorSubjectsToggle').getAttribute('aria-expanded'),'false');assert.equal(home.get('minorSubjectsList').hidden,false);
 await home.get('minorSubjectsToggle').click();assert.equal(home.get('minorSubjectsList').hidden,true);assert.equal(home.get('majorSubjectsList').hidden,true);
 await home.get('minorSubjectsToggle').click();await home.get('majorSubjectsToggle').click();assert.equal(home.get('minorSubjectsList').hidden,true);assert.equal(home.get('minorSubjectsToggle').getAttribute('aria-expanded'),'false');assert.equal(home.get('majorSubjectsList').hidden,false);
 assert.equal(JSON.stringify([...homeValues]),savedHome);assert.equal(home.get('majorSubjectsList').querySelectorAll('#germanSubjectButton').length,1);
 console.log('PASS exclusive Home subject disclosures, both-closed state, accessible toggles and no persisted mutations');
}
ui().catch(e=>{console.error(e);process.exitCode=1;});
