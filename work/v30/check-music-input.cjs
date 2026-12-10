"use strict";
const {startMusicThroughSetup}=require("./music-setup-test-helpers.cjs");

const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const context=vm.createContext({});
for(const name of ['geometry-rules','music-rules','music-practice-rules'])vm.runInContext(fs.readFileSync('work/v30/app/'+name+'.js','utf8'),context);
const modulePath='work/v30/app/music-input-layout.js';
assert.ok(fs.existsSync(modulePath),'A pure twelve-key note layout must exist');
vm.runInContext(fs.readFileSync(modulePath,'utf8'),context);
const {practice,layout}=vm.runInContext(`(()=>{const rounds=createGeometryRules({shapes:[],solids:[],parts:[]}),practice=createMusicPracticeRules(createMusicRules(rounds),rounds);return {practice,layout:createMusicInputLayout(practice)};})()`,context);
let questions=0;
for(const clef of ['treble','bass','mixed'])for(const level of ['easy','medium','hard'])for(const naming of ['german','french'])for(const sharps of [false,true])for(const flats of [false,true]){
 const state=practice.start({clef,level,naming,input:'names',sharps,flats},()=>.31);
 for(const current of state.questions){
  const keys=layout.keys(state.config,current);assert.equal(keys.length,12);assert.ok(Object.isFrozen(keys));
  assert.deepEqual(Array.from(keys,k=>k.pitch),Array.from({length:12},(_,i)=>i));
  assert.ok(keys.every(k=>Object.isFrozen(k)&&!k.label.includes('/')));
  assert.ok(keys.every(k=>k.disabled||current.choices.includes(k.value)),'Only the existing exact grader values are offered');
  assert.equal(keys[current.pitch].value,current.answer,'Even white altered notes remain exactly selectable');
  assert.equal(keys[current.pitch].disabled,false);
  assert.equal(keys.filter(k=>k.black).length,5);questions++;
 }
}
const config=practice.config({clef:'treble',level:'hard',sharps:true,flats:true});
const bank=practice.start(config,()=>0).questions;
for(const [accidental,expected]of [['sharp','Cis'],['flat','Des']]){
 const keys=layout.keys(config,bank.find(q=>q.accidental===accidental));assert.equal(keys[1].label,expected);
}
assert.throws(()=>layout.keys(config,{accidental:'invalid'}));
const flatKeys=layout.keys(config,bank.find(q=>q.accidental==='flat'&&q.answer==='Des'));
assert.deepEqual(Array.from(flatKeys.filter(k=>!k.black),k=>k.label),['C','D','E','F','G','A','H']);
assert.deepEqual(Array.from(flatKeys.filter(k=>k.black),k=>k.label),['Des','Es','Ges','As','B']);
console.log('PASS '+questions+' exact note contexts; twelve physical keys, German/French, Eis/His/Ces/Fes, immutable layout and unchanged grader values');
async function ui(){
 const {loadSources,renderApplication}=require('./build-assembly.cjs'),{createApp}=require('./dom-harness.cjs'),path=require('node:path');
 const html=renderApplication(loadSources(process.cwd()),{css:'',motion:'',version:'music-input-test',readAsset:f=>fs.readFileSync(path.join('work/v30/assets',f))});
 async function start(input='piano',vibrate,accidentals=true){
  const pulses=[],app=createApp(html,new Map(),'browser',{configureStorage(_raw,ctx,win){win.navigator=ctx.navigator;if(vibrate!==null)ctx.navigator.vibrate=vibrate||((ms)=>{pulses.push(ms);return true;});}}),get=app.get;
  app.run('musicController.openTasks()');await get('musicClefChoices').querySelector('[data-music-clef="treble"]').click();await get('musicLevelChoices').querySelector('[data-music-level="hard"]').click();
  if(accidentals)for(const id of ['musicSharps','musicFlats']){get(id).checked=true;await get(id).dispatch('change');}
  await get('musicInputChoices').querySelector('[data-music-input="'+input+'"]').click();await startMusicThroughSetup(app);
  const session=()=>app.run('musicController.session()'),keys=()=>get(input==='piano'?'musicPiano':'musicAnswers').querySelectorAll('button');return {app,get,pulses,session,keys};
 }
 let count=0,failed=0;async function check(name,fn){try{await fn();count++;console.log('PASS '+name);}catch(e){failed++;console.error('FAIL '+name+': '+e.message);}}
 await check('Twelve contextual name keys, exact answer, focus retained by physical pitch',async()=>{
  const f=await start('names');assert.equal(f.keys().length,12);assert.equal(f.get('musicCompactAnswerGroup').hidden,true);assert.equal(f.get('musicCompactAnswerGroup').children.length,0);
  assert.ok(f.keys().every(k=>k.classList.contains('music-answer')&&!k.classList.contains('piano-key')),'Names are ordinary note buttons, not piano keys');
  assert.equal(f.get('musicAnswers').classList.contains('music-piano'),false);
  const children=Array.from(f.get('musicPracticeScreen').children);assert.equal(children.indexOf(f.get('musicFeedback')),children.indexOf(f.get('musicFigure'))+1,'Verdict sits directly below the staff, before answers');
  for(let i=0;i<50;i++){
   const q=f.session().current,key=f.keys().find(k=>k.dataset.pitch===String(q.pitch));assert.equal(key.dataset.note,q.answer);assert.ok(!key.disabled);assert.ok(f.keys().every(k=>!k.textContent.includes('/')));
   await key.focus();await key.click();assert.equal(f.session().correct,i+1);assert.equal(f.app.document.activeElement.dataset.pitch,String(q.pitch));
  }
 });
 await check('Piano never shows names, including legacy label preference',async()=>{
  const f=await start();assert.ok(f.keys().every(k=>k.querySelector('.piano-label').hidden));assert.ok(f.keys().every(k=>k.getAttribute('aria-label')));
  f.app.run('musicController.openTasks()');assert.equal(f.get('musicPianoLabelOption').hidden,true);assert.equal(f.get('musicPianoLabels').disabled,true);
  f.get('musicPianoLabels').checked=true;await f.get('musicPianoLabels').dispatch('change');await f.get('homeButton').click();await f.get('homeResumeButton').click();assert.ok(f.keys().every(k=>k.querySelector('.piano-label').hidden));
 });
 await check('One haptic press; repeat/cancel/secondary never grade or vibrate twice',async()=>{
  const f=await start(),key=f.keys()[0];await key.dispatch('pointerdown',{button:2,isPrimary:true});await key.dispatch('pointerdown',{button:0,isPrimary:false});assert.deepEqual(f.pulses,[]);
  await key.dispatch('pointerdown',{button:0,isPrimary:true,pointerId:1});assert.equal(key.getAttribute('data-pressed'),'true');assert.deepEqual(f.pulses,[20]);await key.dispatch('pointercancel');assert.equal(key.getAttribute('data-pressed'),null);assert.equal(f.session().attempts,0);
  await key.dispatch('keydown',{key:'Enter'});await key.dispatch('keydown',{key:'Enter',repeat:true});assert.deepEqual(f.pulses,[20,20]);await key.dispatch('keyup',{key:'Enter'});assert.equal(f.session().attempts,1);assert.deepEqual(f.pulses,[20,20]);
 });
 await check('Stale/hidden/foreign-owner keys have no new visual or haptic side effect',async()=>{
  const f=await start(),old=f.keys().find(k=>k.dataset.pitch===String(f.session().current.pitch));await old.click();
  await old.dispatch('pointerdown',{button:0,isPrimary:true});assert.equal(old.getAttribute('data-pressed'),null);assert.deepEqual(f.pulses,[]);
  const key=f.keys()[0];await f.get('homeButton').click();await key.dispatch('keydown',{key:' '});assert.equal(key.getAttribute('data-pressed'),null);assert.deepEqual(f.pulses,[]);
  await f.get('homeResumeButton').click();const foreign=f.keys()[0];f.app.run('cloudUser={uid:"other-music"}');await foreign.dispatch('pointerdown',{button:0,isPrimary:true});assert.equal(foreign.getAttribute('data-pressed'),null);assert.deepEqual(f.pulses,[]);
 });
 await check('Absent, denied and throwing vibration leave exact answers functional',async()=>{
  for(const api of [null,()=>false,()=>{throw Error('unsupported');}]){const f=await start('piano',api),key=f.keys().find(k=>k.dataset.pitch===String(f.session().current.pitch));await key.dispatch('pointerdown',{button:0,isPrimary:true});await key.click();assert.equal(f.session().correct,1);}
 });
 await check('Arrow navigation follows pitch order and skips disabled keys',async()=>{
  const f=await start('names'),key=f.keys()[0];await key.focus();await key.dispatch('keydown',{key:'ArrowRight'});assert.equal(f.app.document.activeElement.dataset.pitch,'1');await f.app.document.activeElement.dispatch('keydown',{key:'End'});assert.equal(f.app.document.activeElement.dataset.pitch,'11');assert.equal(f.session().attempts,0);assert.deepEqual(f.pulses,[]);
  const natural=await start('names',undefined,false);assert.equal(natural.keys()[1].disabled,true);await natural.keys()[0].dispatch('keydown',{key:'ArrowRight'});assert.equal(natural.app.document.activeElement.dataset.pitch,'2','Disabled C-sharp is skipped');await natural.app.document.activeElement.dispatch('keydown',{key:'ArrowLeft'});assert.equal(natural.app.document.activeElement.dataset.pitch,'0');await natural.keys()[1].dispatch('pointerdown',{button:0,isPrimary:true});assert.deepEqual(natural.pulses,[]);assert.equal(natural.session().attempts,0);
 });
 await check('Subject chevrons reuse the actual Settings vector and toggle their own group',async()=>{
  const f=await start();const original=f.get('dailyGoalSettings').querySelector('.settings-chevron');
  for(const [section,initial] of [['major',true],['minor',false]]){
   const button=f.get(section+'SubjectsToggle'),svg=button.querySelector('.section-chevron svg'),list=f.get(section+'SubjectsList');
   assert.ok(svg);assert.equal(svg.querySelector('path').getAttribute('d'),original.querySelector('path').getAttribute('d'));
   assert.equal(button.getAttribute('aria-expanded'),String(initial));assert.equal(list.hidden,!initial);
   await button.click();assert.equal(button.getAttribute('aria-expanded'),String(!initial));assert.equal(list.hidden,initial);
  }
 });
 assert.equal(failed,0,failed+' requested input behaviors failed');console.log('PASS '+count+' music interaction scenarios; physical vibration remains unverified');
}
ui().catch(e=>{console.error(e);process.exitCode=1;});
