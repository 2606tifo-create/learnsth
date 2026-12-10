"use strict";
const {startMusicThroughSetup}=require("./music-setup-test-helpers.cjs");

const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const ctx=vm.createContext({});for(const file of ['geometry-rules','music-rules','music-practice-rules'])vm.runInContext(fs.readFileSync('work/v30/app/'+file+'.js','utf8'),ctx);
const rules=vm.runInContext('createMusicPracticeRules(createMusicRules(createGeometryRules({shapes:[],solids:[],parts:[]})),createGeometryRules({shapes:[],solids:[],parts:[]}))',ctx);
const plain=value=>JSON.parse(JSON.stringify(value));
for(const clef of ['treble','bass','mixed'])for(const level of ['easy','medium','hard'])for(const naming of ['german','french'])for(const input of ['names','piano'])for(const sharps of [false,true])for(const flats of [false,true]){
 const config={clef,level,naming,input,sharps,flats},state=rules.start(config,()=>.37);assert.deepEqual(plain(state.config),config);assert.ok(Object.isFrozen(state.config));
 assert.deepEqual(plain(state.current.choices.slice(0,7)),naming==='german'?['C','D','E','F','G','A','H']:['Do','Ré','Mi','Fa','Sol','La','Si'],'Canonical natural-note order');
 assert.ok(state.questions.every(q=>clef==='mixed'||q.clef===clef));assert.equal(state.questions.some(q=>q.accidental==='sharp'),sharps);assert.equal(state.questions.some(q=>q.accidental==='flat'),flats);
 assert.equal(state.questions.some(q=>q.accidental===null),true);
 const question=state.current,wrong=input==='piano'?'pitch:'+((question.pitch+1)%12):question.choices.find(name=>name!==question.answer);
 assert.equal(rules.answer(state,wrong,state.serial),false);assert.equal(state.current.id,question.id);assert.equal(state.correct,0);assert.equal(state.attempts,1);assert.equal(state.feedback,'incorrect');
 const serial=state.serial,answer=input==='piano'?'pitch:'+question.pitch:question.answer;
 assert.equal(rules.answer(state,answer,serial),true);assert.equal(state.correct,1);assert.equal(state.attempts,2);assert.notEqual(state.current.id,question.id);
 assert.equal(rules.answer(state,answer,serial),null,'Detached answer is stale');
 for(let i=0;i<200;i++)assert.equal(rules.answer(state,input==='piano'?'pitch:'+state.current.pitch:state.current.answer,state.serial),true);
 assert.equal(state.finished,false);assert.equal(state.correct,201);assert.ok(state.questions.length<=102);assert.equal(state.wrong.length,1);
 assert.equal(rules.finish(state),true);assert.equal(rules.finish(state),false);assert.equal(rules.answer(state,answer,state.serial),null);
}
assert.equal(rules.name('treble',4,'flat','german'),'B');assert.equal(rules.name('treble',4,null,'german'),'H');assert.equal(rules.name('treble',4,'flat','french'),'Si♭');
assert.equal(rules.name('treble',-2,null,'french'),'Do');
assert.equal(rules.pitch('treble',0,'sharp'),rules.pitch('treble',1,null),'Eis and F share a piano key');
assert.equal(rules.pitch('treble',4,'sharp'),rules.pitch('treble',5,null),'His and C share a piano key');
assert.throws(()=>rules.start({clef:'alto',level:'easy'}));assert.throws(()=>rules.start({clef:'bass',level:'easy',naming:'unknown'}));
const zero=rules.start({clef:'bass',level:'easy'});assert.equal(rules.finish(zero),true);assert.equal(zero.attempts,0);
console.log('PASS 144 configurations, endless bounded sessions, exact retry/answer/serial guards, German/French H/B, enharmonic piano keys, explicit zero-answer finish');
async function ui(){
 const {loadSources,renderApplication}=require('./build-assembly.cjs'),{createApp}=require('./dom-harness.cjs'),path=require('node:path');
 const html=renderApplication(loadSources(process.cwd()),{css:'',motion:'',version:'music-practice-test',readAsset:file=>fs.readFileSync(path.join('work/v30/assets',file))});
 const stack=[null];let cursor=0,app;const history={get state(){return stack[cursor];},replaceState(s){stack[cursor]=structuredClone(s);},pushState(s){stack.splice(cursor+1);stack.push(structuredClone(s));cursor++;},go(delta){const n=cursor+delta;if(n<0||n>=stack.length)return;cursor=n;app.dispatchWindow('popstate',{state:stack[cursor]});},back(){this.go(-1);},forward(){this.go(1);}};
 app=createApp(html,new Map(),'browser',{configureStorage(_raw,_ctx,win){win.history=history;}});const get=app.get,session=()=>app.run('musicController.session()'),visible=()=>app.document.querySelectorAll('.screen').filter(s=>!s.hidden).map(s=>s.id);
 assert.ok(get('musicFinishButton'),'Practice has an explicit finish action');assert.equal(get('musicClefChoices').querySelectorAll('button').length,2,'No third Beides option');
 const clef=value=>get('musicClefChoices').querySelector('[data-music-clef="'+value+'"]');
 await get('musicTasksButton').click();await clef('treble').click();await clef('bass').click();assert.equal(clef('treble').getAttribute('aria-pressed'),'true');assert.equal(clef('bass').getAttribute('aria-pressed'),'true');assert.ok(clef('bass').querySelector('svg'));
 await get('musicLevelChoices').querySelector('[data-music-level="easy"]').click();
 get('musicSharps').checked=true;await get('musicSharps').dispatch('change');get('musicFlats').checked=true;await get('musicFlats').dispatch('change');
 await get('musicNamingChoices').querySelector('[data-music-naming="french"]').click();await startMusicThroughSetup(app);
 assert.deepEqual(visible(),['musicPracticeScreen']);assert.equal(session().config.clef,'mixed');assert.equal(session().config.naming,'french');assert.equal(app.document.body.classList.contains('music-practice-active'),true);
 const noteMotion=[];
 app.run("window.matchMedia=()=>({matches:false})");
 get('musicFigure').animate=frames=>{noteMotion.push(frames);return {cancel(){}};};
 const first=session().current,button=value=>get('musicAnswers').querySelectorAll('button').find(b=>b.dataset.note===value),wrong=get('musicAnswers').querySelectorAll('button').find(b=>!b.disabled&&b.dataset.note!==first.answer).dataset.note;
 const wrongButton=button(wrong);await wrongButton.click();assert.equal(get('musicFeedback').textContent,'Falsch');assert.equal(session().current.id,first.id);assert.equal(get('musicNextButton').hidden,true);assert.equal(session().correct,0);assert.equal(noteMotion.length,0);
 const afterWrong=JSON.stringify(session());await wrongButton.click();assert.equal(JSON.stringify(session()),afterWrong,'Detached wrong-answer button cannot count another attempt');
 const held=button(first.answer);await held.click();assert.equal(session().correct,1);assert.notEqual(session().current.id,first.id);assert.ok(get('musicFeedback').textContent.includes('✓'));assert.match(get('musicCorrectCount').textContent,/1/);assert.equal(noteMotion.length,1);assert.ok(noteMotion[0].every(frame=>Object.keys(frame).every(key=>key==='opacity')));
 const after=JSON.stringify(session());await held.click();assert.equal(JSON.stringify(session()),after,'Detached answers cannot grade next note');
 const beforeHistory=button(session().current.answer);history.back();assert.deepEqual(visible(),['musicSettingsScreen']);history.forward();assert.deepEqual(visible(),['musicPracticeScreen']);assert.equal(JSON.stringify(session()),after);await beforeHistory.click();assert.equal(JSON.stringify(session()),after,'History replaces event handles without changing the lesson');
 const ratings=app.run('JSON.stringify([wordProgress,ratingHistory,queue,resumableExercise])');
 await get('homeButton').click();assert.equal(get('homeResumeCard').hidden,false);await get('homeResumeButton').click();assert.equal(JSON.stringify(session()),after);
 assert.equal(app.run('isActiveLearningScreen()'),true);
 await get('musicFinishButton').click();assert.deepEqual(visible(),['musicResultScreen']);assert.equal(session().finished,true);assert.match(get('musicResultSummary').textContent,/1.*richtig/);assert.match(get('musicResultSummary').textContent,/2.*Versuch/);
 assert.equal(get('musicResultCorrect').textContent,'1');assert.equal(get('musicResultAttempts').textContent,'2');assert.equal(get('musicResultIncorrect').textContent,'1');assert.equal(get('musicResultRate').textContent,'50 %');
 const wrongIds=session().wrong.map(q=>q.id);await get('musicWrongButton').click();assert.deepEqual(plain(session().questions.map(q=>q.id)).sort(),plain(wrongIds).sort());assert.equal(session().finished,false);
 await get('musicFinishButton').click();await get('musicChooseButton').click();
 await get('musicInputChoices').querySelector('[data-music-input="piano"]').click();await clef('bass').click();await startMusicThroughSetup(app);
 assert.equal(session().config.clef,'treble');assert.equal(session().config.input,'piano');assert.equal(get('musicPiano').hidden,false);assert.equal(get('musicPiano').querySelectorAll('button').length,12);
 const q=session().current;await get('musicPiano').querySelectorAll('button').find(b=>b.dataset.pitch===String(q.pitch)).click();assert.equal(session().correct,1);
 assert.equal(app.run('JSON.stringify([wordProgress,ratingHistory,queue,resumableExercise])'),ratings,'Music cannot write vocabulary progress');
 const frozen=JSON.stringify(session());app.run('cloudUser={uid:"foreign-music"};openLearningScreen(document.getElementById("musicPracticeScreen"))');assert.equal(session(),null);assert.deepEqual(visible(),['musicSettingsScreen']);app.run('cloudUser=null');await get('homeButton').click();await get('homeResumeButton').click();assert.equal(JSON.stringify(session()),frozen);
 const stale=structuredClone(history.state);app.run('musicController.start()');await app.dispatchWindow('popstate',{state:stale});assert.deepEqual(visible(),['musicSettingsScreen']);
 const small=createApp(html,new Map(),'browser'),sget=small.get;
 await sget('musicTasksButton').click();await sget('musicClefChoices').querySelector('[data-music-clef="treble"]').click();await sget('musicLevelChoices').querySelector('[data-music-level="hard"]').click();
 for(const id of ['musicSharps','musicFlats']){sget(id).checked=true;await sget(id).dispatch('change');}
 await sget('musicNamingChoices').querySelector('[data-music-naming="french"]').click();await startMusicThroughSetup(small);
 const keys=()=>sget('musicAnswers').querySelectorAll('button'),ss=()=>small.run('musicController.session()');
 assert.equal(sget('musicCompactAnswerGroup').hidden,true,'Twelve-key input replaces the 21-name dropdown');assert.equal(keys().length,12);
 const sq=ss().current,wrongKey=keys().find(k=>!k.disabled&&k.dataset.note!==sq.answer),wrongPitch=wrongKey.dataset.pitch;
 await wrongKey.focus();await wrongKey.click();assert.equal(ss().current.id,sq.id);assert.equal(sget('musicFeedback').textContent,'Falsch');assert.equal(small.document.activeElement.dataset.pitch,wrongPitch);
 const snap=JSON.stringify(ss());await wrongKey.click();assert.equal(JSON.stringify(ss()),snap,'Detached key cannot repeat an attempt');
 await keys().find(k=>k.dataset.note===sq.answer).click();assert.equal(ss().correct,1);assert.notEqual(ss().current.id,sq.id);
 const feedback=sget('musicFeedback');
 const firstMark=feedback.querySelector('.music-verdict-mark');
 assert.ok(firstMark,'The first success has an independent motion element');
 await keys().find(k=>k.dataset.note===ss().current.answer).click();
 assert.equal(ss().correct,2);
 const secondMark=feedback.querySelector('.music-verdict-mark');
 assert.ok(secondMark&&secondMark!==firstMark,'Consecutive correct answers each restart the success animation');
 assert.equal(feedback.getAttribute('aria-label'),'Richtig');
 await sget('musicFinishButton').click();await sget('musicChooseButton').click();await sget('musicInputChoices').querySelector('[data-music-input="piano"]').click();await startMusicThroughSetup(small);assert.equal(sget('musicCompactAnswerGroup').hidden,true,'Native names cannot cover the piano');
 console.log('PASS real controller/DOM: independent symbol choices, French accidentals, Falsch retry, instant next/check, finish/stats, piano, History/Home resume, detached/owner guards and untouched learner journals; contextual twelve-key input, physical keyboard focus and stale guards');
}
async function displayRequests(){
 const mode=process.env.MUSIC_UI_REQUEST||'all',{loadSources,renderApplication}=require('./build-assembly.cjs'),{createApp}=require('./dom-harness.cjs'),path=require('node:path');
 const html=renderApplication(loadSources(process.cwd()),{css:'',motion:'',version:'music-display-test',readAsset:f=>fs.readFileSync(path.join('work/v30/assets',f))});
 const start=async naming=>{const app=createApp(html,new Map(),'browser'),get=app.get;app.run('musicController.openTasks()');await get('musicClefChoices').querySelector('[data-music-clef="treble"]').click();await get('musicLevelChoices').querySelector('[data-music-level="hard"]').click();for(const id of ['musicSharps','musicFlats']){get(id).checked=true;await get(id).dispatch('change');}await get('musicNamingChoices').querySelector('[data-music-naming="'+naming+'"]').click();await get('musicInputChoices').querySelector('[data-music-input="piano"]').click();return {app,get,session:()=>app.run('musicController.session()')};};
 if(mode==='all'||mode==='labels')for(const naming of ['german','french']){
  const f=await start(naming);assert.equal(Boolean(f.get('musicPianoLabels')),true,'Piano labels have an explicit setting');f.get('musicPianoLabels').checked=false;await f.get('musicPianoLabels').dispatch('change');await startMusicThroughSetup(f.app);
  const keys=()=>f.get('musicPiano').querySelectorAll('button');assert.equal(keys().length,12);assert.ok(keys().every(k=>k.querySelector('.piano-label').hidden));assert.ok(keys().every(k=>k.getAttribute('aria-label')),'Hidden visual labels preserve accessible names');assert.ok(keys().every(k=>!k.disabled),'Hiding labels cannot disable usable notes');
  assert.match(keys().find(k=>k.dataset.pitch==='11').getAttribute('aria-label'),naming==='german'?/H/:/Si/);
  const before=JSON.stringify(f.session());f.app.run('musicController.openTasks()');f.get('musicPianoLabels').checked=true;await f.get('musicPianoLabels').dispatch('change');await f.get('homeButton').click();await f.get('homeResumeButton').click();assert.equal(JSON.stringify(f.session()),before);assert.ok(keys().every(k=>k.querySelector('.piano-label').hidden),'Explicit new unlabeled keyboard supersedes legacy label preference');
 }
 if(mode==='all'||mode==='press'){
  const f=await start('german');await startMusicThroughSetup(f.app);const keys=()=>f.get('musicPiano').querySelectorAll('button'),key=keys().find(k=>k.dataset.pitch==='1'),attempts=()=>f.session().attempts;
  await key.dispatch('pointerdown',{button:0,isPrimary:true,pointerId:1});assert.equal(key.getAttribute('data-pressed'),'true','A held black key visibly depresses');assert.equal(attempts(),0);await key.dispatch('pointercancel');assert.equal(key.getAttribute('data-pressed'),null);assert.equal(attempts(),0);
  const white=keys().find(k=>k.dataset.pitch==='0');await white.dispatch('keydown',{key:'Enter'});assert.equal(white.getAttribute('data-pressed'),'true');assert.equal(attempts(),0,'Holding a keyboard key does not answer early');await white.dispatch('keydown',{key:'Enter',repeat:true});await white.dispatch('keyup',{key:'Enter'});assert.equal(attempts(),1,'One release makes exactly one existing answer');
  await f.app.dispatchWindow('blur');const held=keys()[0],before=JSON.stringify(f.session());await held.dispatch('keydown',{key:' '});await f.get('homeButton').click();assert.equal(held.getAttribute('data-pressed'),null,'Leaving still clears a held key after an earlier window blur');await held.dispatch('keyup',{key:' '});assert.equal(JSON.stringify(f.session()),before,'Leaving cancels held keys without grading');
 }
 console.log('PASS requested piano display cases: '+mode+'; no real audio, account, storage or device.');
}
displayRequests().then(ui).catch(error=>{console.error(error);process.exitCode=1;});
