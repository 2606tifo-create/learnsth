'use strict';
const {startMusicThroughSetup}=require('./music-setup-test-helpers.cjs');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{loadSources,renderApplication}=require('./build-assembly.cjs'),{createApp}=require('./dom-harness.cjs');
const html=renderApplication(loadSources(process.cwd()),{css:'',motion:'',version:'subject-settings-test',readAsset:f=>fs.readFileSync(path.join('work/v30/assets',f))});
function fixture(){
 let app,cursor=0;const stack=[null],history={get state(){return stack[cursor];},replaceState(s){stack[cursor]=structuredClone(s);},pushState(s){stack.splice(cursor+1);stack.push(structuredClone(s));cursor++;},go(delta){const next=cursor+delta;if(next<0||next>=stack.length)return;cursor=next;app.dispatchWindow('popstate',{state:stack[cursor]});},back(){this.go(-1);},forward(){this.go(1);}};
 app=createApp(html,new Map(),'browser',{configureStorage(_raw,_ctx,w){w.history=history;}});return {app,get:app.get,history};
}
const shown=app=>app.document.querySelectorAll('.screen').filter(e=>!e.hidden).map(e=>e.id);
const subject=(f,id)=>f.get('subjectSettingsList').querySelectorAll('button').find(b=>b.getAttribute('data-subject')===id);
const option=(f,id)=>f.get('subjectSettingsOptions').querySelectorAll('button').find(b=>b.getAttribute('data-subject-option')===id);
async function openSubject(f,group,id){await f.get('settingsButton').click();await f.get('settingsSubjectsGroup').click();await f.get(group==='major'?'settingsMajorSubjectsButton':'settingsMinorSubjectsButton').click();await subject(f,id).click();}
async function checkEntryMotion(){
 const f=fixture(),frames=[];
 f.app.window.matchMedia=()=>({matches:false});
 Object.getPrototypeOf(f.get('subjectSettingsList')).animate=function(keyframes){
  if(this.closest('.subject-settings-screen'))frames.push(...keyframes);
  return {cancel(){}};
 };
 await openSubject(f,'major','math');
 assert.ok(frames.some(frame=>Object.hasOwn(frame,'opacity')),'Subject settings retain a short fade');
 assert.ok(frames.some(frame=>/^translate3d\([1-9]/.test(frame.transform||'')),'Entering a subject settings page slides forward');
 assert.ok(frames.every(frame=>!Object.hasOwn(frame,'marginLeft')&&!Object.hasOwn(frame,'marginRight')),'Settings page motion leaves the layout margins stable');
}
async function run(){
 await checkEntryMotion();
 const first=fixture();assert.equal(Boolean(first.get('settingsSubjectsGroup')),true,'Normal Settings include the requested subject settings');
 await first.get('settingsButton').click();await first.get('settingsSubjectsGroup').click();await first.get('settingsMajorSubjectsButton').click();assert.deepEqual(shown(first.app),['subjectSettingsListScreen']);assert.equal(first.get('subjectSettingsListTitle').textContent,'Hauptfächer');
 assert.deepEqual(first.get('subjectSettingsList').querySelectorAll('button').map(b=>b.textContent.trim()),['Englisch','Deutsch','Mathematik']);
 await first.get('backButton').click();await first.get('settingsMinorSubjectsButton').click();assert.deepEqual(first.get('subjectSettingsList').querySelectorAll('button').map(b=>b.textContent.trim()),['Musik']);
 const cases=[
 ['major','english','english-school','selectionScreen'],['major','english','english-custom','customListsScreen'],['major','english','english-grammar','grammarSelectionScreen'],['major','english','english-packs','learningPackScreen'],
 ['major','german','german-abc','abcSettingsScreen'],['major','german','german-tracing','tracingSettingsScreen'],['major','german','german-comma','spellingSettingsScreen'],['major','german','german-case','spellingSettingsScreen'],['major','german','german-mixed','spellingSettingsScreen'],['major','german','german-classes','wordClassSettingsScreen'],['major','german','german-style','styleSettingsScreen'],
 ['major','math','math-integer','mathSettingsScreen'],['major','math','math-fraction','mathSettingsScreen'],['major','math','math-klapustri','mathSettingsScreen'],['major','math','math-planes','theoryModesScreen'],['major','math','math-solids','theoryModesScreen'],['major','math','math-pythagoras','pythagorasSettingsScreen'],['major','math','math-primes','primeScreen'],['major','math','math-factors','factorSettingsScreen'],
 ['minor','music','music-notes','musicSettingsScreen'],['minor','music','music-tracing','tracingSettingsScreen']];
 for(const [group,id,entry,target]of cases){
  const f=fixture(),before=f.get(target),journals=f.app.run('JSON.stringify([wordProgress,ratingHistory,resumableExercise])');await openSubject(f,group,id);
  assert.deepEqual(shown(f.app),['subjectSettingsOptionsScreen']);assert.ok(option(f,entry),'Registered option '+entry);await option(f,entry).click();
  assert.deepEqual(shown(f.app),[target],entry+' opens its existing actual configuration screen');assert.equal(f.get(target)===before,true,'Configuration DOM is shared, not cloned');assert.equal(f.app.run('getBackTarget().id'),'subjectSettingsOptionsScreen');
  assert.equal(f.app.run('JSON.stringify([wordProgress,ratingHistory,resumableExercise])'),journals,'Opening settings never rates a word');
  await f.get('backButton').click();assert.deepEqual(shown(f.app),['subjectSettingsOptionsScreen']);await f.get('backButton').click();assert.deepEqual(shown(f.app),['subjectSettingsListScreen']);await f.get('backButton').click();assert.deepEqual(shown(f.app),['settingsSubjectsScreen']);await f.get('backButton').click();assert.deepEqual(shown(f.app),['settingsScreen']);
 }
 const route=fixture();route.app.run('mathHub.openMental("fraction")');await openSubject(route,'minor','music');await option(route,'music-notes').click();
 route.history.back();assert.deepEqual(shown(route.app),['subjectSettingsOptionsScreen']);route.history.forward();assert.deepEqual(shown(route.app),['musicSettingsScreen']);
 for(let i=0;i<4;i++)await route.get('backButton').click();assert.deepEqual(shown(route.app),['settingsScreen']);await route.get('backButton').click();assert.deepEqual(shown(route.app),['mathSettingsScreen'],'Settings retain the original utility return path');
 await route.get('homeButton').click();route.app.run('mathHub.openMental("fraction")');assert.equal(route.app.run('getBackTarget().id'),'mathModeScreen','Ordinary task routes do not inherit Settings provenance');
 const search=fixture();await search.get('settingsButton').click();search.get('settingsSearch').value='Musik';await search.get('settingsSearch').dispatch('input');await search.get('settingsSearch').dispatch('keydown',{key:'Enter'});assert.deepEqual(shown(search.app),['settingsSubjectsScreen']);assert.equal(search.app.document.activeElement.id,'settingsMinorSubjectsButton');
 const invalid=fixture();await openSubject(invalid,'major','math');const stale=structuredClone(invalid.history.state);stale.learnnovasMathRoute.topics['subject-settings']={group:'major',subject:'music',entry:'music-notes'};await invalid.app.dispatchWindow('popstate',{state:stale});assert.deepEqual(shown(invalid.app),['settingsScreen'],'Malformed subject/group metadata cannot open an inconsistent hierarchy');
 const music=fixture();await openSubject(music,'minor','music');await option(music,'music-notes').click();
 await music.get('musicClefChoices').querySelector('[data-music-clef="treble"]').click();await music.get('musicLevelChoices').querySelector('[data-music-level="easy"]').click();await music.get('musicInputChoices').querySelector('[data-music-input="piano"]').click();
 music.get('musicPianoLabels').checked=false;await music.get('musicPianoLabels').dispatch('change');await startMusicThroughSetup(music.app);const round=music.app.run('JSON.stringify(musicController.session())');
 await music.get('backButton').click();music.get('musicPianoLabels').checked=true;await music.get('musicPianoLabels').dispatch('change');music.history.forward();assert.deepEqual(shown(music.app),['musicPracticeScreen']);assert.ok(music.get('musicPiano').querySelectorAll('.piano-label').every(label=>label.hidden),'History restores its actual label option');assert.equal(music.app.run('JSON.stringify(musicController.session())'),round,'Configuration visits preserve the open round exactly');
 music.app.run('var originalMusicRound=musicController.session()');const held=music.get('musicPiano').querySelectorAll('button').find(b=>!b.disabled);await held.dispatch('keydown',{key:'Enter'});music.app.run('cloudUser={uid:"foreign-settings-test"};openLearningScreen(document.getElementById("musicPracticeScreen"))');assert.deepEqual(shown(music.app),['musicSettingsScreen']);assert.equal(held.getAttribute('data-pressed'),null);await held.dispatch('keyup',{key:'Enter'});assert.equal(music.app.run('JSON.stringify(originalMusicRound)'),round,'A stale held key cannot rate the former owner round');
 const gear=fixture();await openSubject(gear,'minor','music');await option(gear,'music-notes').click();await gear.get('settingsButton').click();assert.deepEqual(shown(gear.app),['settingsScreen']);assert.equal(gear.app.run('getBackTarget().id'),'musicSettingsScreen','A fresh global Settings visit keeps its immediate origin');await gear.get('backButton').click();assert.deepEqual(shown(gear.app),['musicSettingsScreen']);
 for(const id of ['math-integer','math-fraction','math-klapustri']){
  const edit=fixture();edit.app.run('mathHelpSeen=true;startMathExercise("easy")');const activeRound=edit.app.run('JSON.stringify(mathSession)');await openSubject(edit,'major','math');await option(edit,id).click();
  edit.get('mathPositive').checked=false;edit.get('mathNegative').checked=true;await edit.get('mathSettingsForm').dispatch('submit');const committed=edit.app.run('JSON.stringify(mathConfig)');
  await edit.get('backButton').click();assert.deepEqual(shown(edit.app),['mathSettingsScreen']);await edit.get('backButton').click();assert.deepEqual(shown(edit.app),['subjectSettingsOptionsScreen']);
  assert.equal(edit.app.run('JSON.stringify(mathConfig)'),committed,'Visible hierarchy Back preserves committed arithmetic settings: '+id);
  await option(edit,id).click();assert.equal(edit.get('mathPositive').checked,false);assert.equal(edit.get('mathNegative').checked,true);
  for(let i=0;i<4;i++)await edit.get('backButton').click();assert.equal(edit.app.run('JSON.stringify(mathConfig)'),committed,'Remaining hierarchy return preserves committed configuration');await edit.get('backButton').click();assert.equal(edit.app.run('JSON.stringify(mathSession)'),activeRound,'Changing options and returning never changes the existing round');
 }
 const browser=fixture();await openSubject(browser,'major','math');const initial=browser.app.run('JSON.stringify(mathConfig)');await option(browser,'math-integer').click();browser.get('mathPositive').checked=false;browser.get('mathNegative').checked=true;await browser.get('mathSettingsForm').dispatch('submit');browser.history.back();assert.equal(browser.get('mathNegative').checked,true);browser.history.back();assert.deepEqual(shown(browser.app),['subjectSettingsOptionsScreen']);assert.equal(browser.app.run('JSON.stringify(mathConfig)'),initial,'Intentional Browser Back still restores its historical configuration');browser.history.forward();assert.equal(browser.get('mathNegative').checked,true,'Browser Forward restores the committed entry snapshot');
 console.log('PASS subject settings: exact groups/all21 shared existing options, actual visibility, Back/Forward/original utility return, committed arithmetic options, ordinary routes, search focus, malformed metadata and unchanged learning journals; synthetic DOM.');
}run().catch(e=>{console.error(e);process.exitCode=1;});
