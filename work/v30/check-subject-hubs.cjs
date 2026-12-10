'use strict';
const {startMusicThroughSetup}=require('./music-setup-test-helpers.cjs');
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),file='work/v30/app/subject-hub-catalog.js';
assert.ok(fs.existsSync(file),'An explicit available-subject Theory/Tasks catalog must exist');const ctx=vm.createContext({});vm.runInContext(fs.readFileSync(file,'utf8'),ctx);const catalog=vm.runInContext('createSubjectHubCatalog()',ctx);
assert.ok(Object.isFrozen(catalog.rows));assert.equal(new Set(catalog.rows.map(r=>r.id)).size,catalog.rows.length);
for(const subject of ['english','german','music'])for(const kind of ['theory','tasks']){const rows=catalog.entries(subject,kind);assert.ok(rows.length>0);assert.ok(rows.every(r=>Object.isFrozen(r)&&r.subject===subject&&r.kind===kind&&r.target.endsWith('Screen')&&(r.group===null||typeof r.group==='string')));for(const r of rows)assert.equal(catalog.entry(r.id),r);}
assert.equal(catalog.entries('unknown','tasks').length,0);assert.equal(catalog.entry('__proto__'),null);
const geometry=catalog.mathGroups.find(g=>g.id==='geometry');assert.ok(geometry.theory.includes('theoryPlanesButton')&&geometry.theory.includes('theorySolidsButton'));assert.ok(geometry.tasks.includes('geometryPlanesTasksButton')&&geometry.tasks.includes('geometrySolidsTasksButton'));
assert.ok(catalog.rows.every(r=>!['quizScreen','paperScreen','mathPracticeScreen'].includes(r.target)),'Hubs never start or grade a lesson implicitly');
console.log('PASS explicit existing destination matrix, three subject pairs, unique immutable identities, grouped planes/solids, no implicit session start');
async function ui(){
 const path=require('node:path'),{loadSources,renderApplication}=require('./build-assembly.cjs'),{createApp}=require('./dom-harness.cjs');
 const html=renderApplication(loadSources(process.cwd()),{css:'',motion:'',version:'hub-test',readAsset:f=>fs.readFileSync(path.join('work/v30/assets',f))});
 function fixture(coarse=false,reduced=null){let app,cursor=0;const stack=[null],history={get state(){return stack[cursor];},replaceState(s){stack[cursor]=structuredClone(s);},pushState(s){stack.splice(cursor+1);stack.push(structuredClone(s));cursor++;},go(d){const n=cursor+d;if(n<0||n>=stack.length)return;cursor=n;app.dispatchWindow('popstate',{state:stack[cursor]});},back(){this.go(-1);},forward(){this.go(1);}};app=createApp(html,new Map(),'browser',{configureStorage(_r,_c,w){
   w.history=history;
   if(coarse||reduced!==null){
     const match=w.matchMedia;
     w.matchMedia=query=>{
       if(coarse&&query==='(pointer: coarse)')return {matches:true};
       if(reduced!==null&&query==='(prefers-reduced-motion: reduce)')return {matches:reduced};
       return match(query);
     };
   }
 }});return {app,get:app.get,history};}
 const visible=f=>f.app.document.querySelectorAll('.screen').filter(s=>!s.hidden).map(s=>s.id),hub=(s,k)=>s+(k==='theory'?'Theory':'Tasks')+'HubScreen',button=(s,k)=>s+(k==='theory'?'Theory':'Tasks')+'HubButton';
 let passed=0,failed=0;async function check(name,fn){try{await fn();passed++;console.log('PASS '+name);}catch(e){failed++;console.error('FAIL '+name+': '+e.message);}}
 await check('Four subject entrances show equal compact tabs and switch content without a second overview',async()=>{
   const f=fixture(false,false);
   for(const subject of ['english','german','math','music']){
     await f.get(subject+'SubjectButton').click();
     const root=f.get(subject+'Screen');
     assert.equal(f.app.run('currentScreen.id'),root.id);
     const tabs=root.querySelectorAll('.subject-page-tabs button');
     assert.equal(tabs.length,2,subject+' has the same two choices');
     const [theory,tasks]=tabs;
     assert.equal(tasks.getAttribute('aria-pressed'),'true');
     const tasksId=subject==='math'?'mathTaskCards':hub(subject,'tasks')+'Groups';
     const theoryId=subject==='math'?'mathTheoryCards':hub(subject,'theory')+'Groups';
     assert.ok(root.querySelector('#'+tasksId),subject+' shows tasks immediately');
     await theory.click();
     assert.equal(f.app.run('currentScreen.id'),root.id);
     assert.equal(theory.getAttribute('aria-pressed'),'true');
     assert.ok(root.querySelector('#'+theoryId));
     assert.ok(!root.querySelector('#'+tasksId),'The inactive task panel returns to its dedicated screen');
     await tasks.click();
     assert.ok(root.querySelector('#'+tasksId));
     if(subject==='english'){
       await root.querySelector('[data-hub-topic="english-tasks-vocabulary"]').click();
       assert.equal(f.app.run('currentScreen.id'),'selectionScreen','Vocabulary opens directly at school selection');
       const options=f.get('selectionScreen').querySelectorAll('.subject-page-tabs button');
       assert.deepEqual(options.map(option=>option.textContent),['Schulvokabeln','Eigene Vokabeln']);
       await options[1].click();
       assert.equal(f.app.run('currentScreen.id'),'customListsScreen');
       const customTabs=f.get('customListsScreen').querySelector('.subject-page-tabs');
       assert.equal(customTabs.getAttribute('data-slide-from'),'start');
       await customTabs.querySelectorAll('button')[0].click();
       assert.equal(f.app.run('currentScreen.id'),'selectionScreen');
       assert.equal(customTabs.getAttribute('data-slide-from'),null);
       assert.equal(options[0].parentElement.getAttribute('data-slide-from'),'end');
       await options[0].parentElement.dispatch('animationend',{animationName:'segment-slide-in'});
       assert.equal(options[0].parentElement.getAttribute('data-slide-from'),null);
       await f.get('backButton').click();
       assert.equal(f.app.run('currentScreen.id'),root.id);
     }
     await f.get('homeButton').click();
   }
 });
 await check('Reduced motion switches vocabulary pages without a slide hint',async()=>{
   const f=fixture(false,true);
   await f.get('englishSubjectButton').click();
   await f.get('englishScreen').querySelector('[data-hub-topic="english-tasks-vocabulary"]').click();
   await f.get('selectionScreen').querySelectorAll('.subject-page-tabs button')[1].click();
   assert.deepEqual(visible(f),['customListsScreen']);
   assert.equal(f.get('customListsScreen').querySelector('.subject-page-tabs').getAttribute('data-slide-from'),null);
 });
 await check('The inline German switch changes the visible panel and preserves the fixed selection on Back',async()=>{
   const f=fixture();
   await f.get('germanSubjectButton').click();
   const switcher=f.get('germanScreen').querySelector('.task-mode-choice');
   const random=switcher.querySelector('[value="random"]'),fixed=switcher.querySelector('[value="fixed"]');
   assert.equal(random.checked,true);
   fixed.checked=true;await fixed.dispatch('change');
   assert.deepEqual(visible(f),['germanScreen']);
   assert.equal(f.get('germanTasksHubScreenGroups').hidden,true);
   assert.equal(f.get('germanFixedTopicChoices').hidden,false);
   await f.get('germanFixed-alphabet').click();
   assert.deepEqual(visible(f),['germanFixedTopicScreen']);
   await f.get('backButton').click();
   assert.deepEqual(visible(f),['germanScreen']);
   assert.equal(fixed.checked,true);
   assert.equal(f.get('germanFixedTopicChoices').hidden,false);
   random.checked=true;await random.dispatch('change');
   assert.equal(f.get('germanTasksHubScreenGroups').hidden,false);
   assert.equal(f.get('germanFixedTopicChoices').hidden,true);
 });
 await check('The centered task switch starts at the entrance and stays in setup only',async()=>{
  const f=fixture(),mode=id=>f.get(id).querySelector('.task-mode-choice');
  for(const id of ['germanTasksHubScreen','spellingSettingsScreen']){
   assert.ok(mode(id),id+' has the task switch');
   const children=f.get(id).children;
   assert.equal(children[1],mode(id),id+' places the switch immediately after the heading');
  }
  for(const id of ['englishTasksHubScreen','musicTasksHubScreen','mathTasksScreen','musicSettingsScreen','mathDifficultyScreen','grammarModesScreen','modeScreen','englishTheoryHubScreen','germanTheoryHubScreen','spellingPracticeScreen','mathPracticeScreen','quizScreen'])
   assert.equal(mode(id),null,id+' has no task switch');
  const english=f.get('englishTasksHubScreenGroups');
  assert.equal(english.querySelectorAll('.english-task-row').length,3);
  await f.get('germanSubjectButton').click();await f.get(button('german','tasks')).click();
  const germanMode=mode('germanTasksHubScreen');
  assert.equal(germanMode.querySelector('[value="random"]').checked,true);
  const fixed=germanMode.querySelector('[value="fixed"]');
  fixed.checked=true;await fixed.dispatch('change');
  assert.equal(f.get('germanTasksHubScreenGroups').hidden,true);
  await f.get('germanFixedSpellingButton').click();
  assert.deepEqual(visible(f),['spellingSettingsScreen']);
  assert.equal(f.get('spellingFixedMode').checked,true);
  assert.equal(f.get('spellingFixedStages').querySelectorAll('[data-fixed-stage]').length,6);
  await f.get('spellingFixedStages').querySelector('button').click();
  assert.deepEqual(visible(f),['spellingPracticeScreen']);
  await f.get('backButton').click();
  await f.get('backButton').click();
  assert.deepEqual(visible(f),['germanTasksHubScreen']);
  assert.equal(fixed.checked,true);
  assert.equal(f.get('germanFixedTopicChoices').querySelectorAll('button').length,6);
  assert.equal(f.get('germanTasksHubScreen').querySelector('#germanFixedExplanationButton'),null);
  for(const [key,practice] of [['comma','spellingPracticeScreen'],['classes','wordClassPracticeScreen'],['style','stylePracticeScreen'],['alphabet','abcPracticeScreen'],['tracing','tracingPracticeScreen']]){
   await f.get('germanFixed-'+key).click();
   assert.deepEqual(visible(f),['germanFixedTopicScreen']);
   assert.equal(f.get('germanFixedStages').querySelectorAll('[data-fixed-stage]').length,6,key);
   await f.get('germanFixedExplanationButton').click();
   assert.deepEqual(visible(f),['germanFixedTheoryScreen']);
   assert.ok(f.get('germanFixedTheoryText').textContent.length>40);
   await f.get('backButton').click();
   assert.deepEqual(visible(f),['germanFixedTopicScreen']);
   for(let index=0;index<6;index++){
    await f.get('germanFixedStages').querySelectorAll('[data-fixed-stage]')[index].click();
    assert.deepEqual(visible(f),[practice],key+' stage '+(index+1));
    if(index===0&&key==='alphabet'){
     for(let answerIndex=0;answerIndex<3;answerIndex++){
      const state=f.app.run('abcController.session()');
      const expected=Array.from(state.questions[state.index].solution);
      if(answerIndex===0)expected.reverse();
      for(const word of expected)await f.get('abcWords').querySelectorAll('button').find(button=>button.textContent===word).click();
      await f.get('abcSubmitButton').click();
      const tones=f.get(practice).querySelector('.spelling-segments').querySelectorAll('span').map(part=>part.dataset.tone);
      assert.equal(tones[answerIndex],answerIndex===0?'incorrect':'correct');
      await f.get('abcNextButton').click();
     }
     assert.deepEqual(visible(f),['abcResultScreen']);
    }
    await f.get('backButton').click();
    assert.deepEqual(visible(f),['germanFixedTopicScreen']);
   }
   if(key==='alphabet')assert.match(f.get('germanFixedStages').textContent,/2 von 3 richtig/);
   await f.get('backButton').click();
   assert.deepEqual(visible(f),['germanTasksHubScreen']);
   assert.equal(fixed.checked,true);
  }
 });
 await check('English vocabulary and packs, and music reading, open directly',async()=>{
  const f=fixture();
  const topic=id=>f.app.document.querySelector('[data-hub-topic="'+id+'"]');
  for(const id of ['english-tasks-vocabulary','english-tasks-packs','music-tasks-notes','music-theory-notes'])assert.equal(topic(id).closest('details'),null,id);
  await f.get('musicSubjectButton').click();await f.get(button('music','tasks')).click();await topic('music-tasks-notes').click();
  assert.deepEqual(visible(f),['musicSettingsScreen']);
  assert.equal(f.app.run('getBackTarget().id'),'musicTasksHubScreen');
  await f.get('backButton').click();assert.deepEqual(visible(f),['musicTasksHubScreen']);
  await f.get('englishSubjectButton').click();await f.get(button('english','tasks')).click();await topic('english-tasks-tenses').click();
  assert.deepEqual(visible(f),['grammarSelectionScreen']);
  const tenseGroups=f.get('grammarTenseSelection').querySelectorAll('details');
  assert.equal(tenseGroups.length,3);
  assert.ok(tenseGroups.every(group=>group.classList.contains('subject-topic-group')));
 });
 await check('German lists only the individual spelling topics and keeps combined practice available',async()=>{
  const f=fixture();
  await f.get('germanSubjectButton').click();
  assert.ok(!f.get('spellingProgressDescription'),'No progress card on the German subject page');
  await f.get(button('german','tasks')).click();
  const group=f.get('german-tasks-spelling');
  assert.deepEqual(group.querySelectorAll('button').map(button=>button.textContent),['Kommasetzung','Groß- und Kleinschreibung']);
  await group.querySelector('button').click();
  const mixed=f.get('spellingBothOption');
  assert.equal(mixed.querySelector('strong').textContent,'Kommas und Groß-/Kleinschreibung');
  await mixed.click();
  assert.equal(mixed.getAttribute('aria-pressed'),'true');
  await f.get('spellingStartButton').click();
  assert.equal(f.app.run('spellingController.session().selection.kind'),'mixed');
 });
 await check('Touch browser Back follows the visible hierarchy and closes in-screen mode choices first',async()=>{
  const f=fixture(true);
  await f.get('englishSubjectButton').click();
  await f.get(button('english','tasks')).click();
  const topic=f.get(hub('english','tasks')).querySelector('[data-hub-topic="english-tasks-vocabulary"]');
  assert.equal(topic.closest('details'),null);
  await topic.click();
  f.history.back();assert.deepEqual(visible(f),[hub('english','tasks')]);
  f.history.back();assert.deepEqual(visible(f),['englishScreen']);
  f.app.run('chooseLearningMode(groups[0].entries.slice(0,3));selectLearningMode("write")');
  f.history.back();assert.deepEqual(visible(f),['modeScreen']);assert.equal(f.app.run('modeChoiceMode'),null);
  const expected=f.app.run('getBackTarget().id');
  f.history.back();assert.deepEqual(visible(f),[expected]);
 });
 await check('All subject roots have Theory/Tasks with independent collapsible groups',async()=>{
  const f=fixture();for(const s of ['english','german','music']){assert.ok(f.get(button(s,'theory')));assert.ok(f.get(button(s,'tasks')));const root=f.get(s+'Screen');assert.ok(root.querySelector('.subject-hub-root'));assert.equal(root.querySelector('.subject-legacy-links').hidden,true);for(const kind of ['theory','tasks']){await f.get(button(s,kind)).click();assert.deepEqual(visible(f),[hub(s,kind)]);const details=f.get(hub(s,kind)).querySelectorAll('details');assert.ok(details.length||s==='music'&&kind==='theory');assert.ok(details.every(d=>!d.open&&d.querySelector('summary svg')));await f.get('backButton').click();assert.deepEqual(visible(f),[s+'Screen']);}}
 });
 await check('Every catalog entry reaches its actual original screen and returns to its own hub',async()=>{
  const f=fixture(),before=f.app.run('JSON.stringify([wordProgress,ratingHistory,resumableExercise])');
  for(const row of catalog.rows){await f.get(button(row.subject,row.kind)).click();const choice=f.get(hub(row.subject,row.kind)).querySelector('[data-hub-topic="'+row.id+'"]');assert.ok(choice,row.id);const disclosure=choice.closest('details');assert.equal(Boolean(disclosure),Boolean(row.group),row.id+' group');if(disclosure)disclosure.open=true;await choice.click();assert.deepEqual(visible(f),[row.target],row.id);assert.equal(f.app.run('getBackTarget()?.id'),hub(row.subject,row.kind),row.id+' hierarchy parent');await f.get('backButton').click();assert.deepEqual(visible(f),[hub(row.subject,row.kind)]);await f.get('backButton').click();}
  assert.equal(f.app.run('JSON.stringify([wordProgress,ratingHistory,resumableExercise])'),before);
 });
 await check('History restores group state and scoped parent; theory-end actions keep their theory parent',async()=>{
  const f=fixture();await f.get(button('german','theory')).click();const choice=f.get(hub('german','theory')).querySelector('[data-hub-topic="german-theory-alphabet"]'),group=choice.closest('details');group.open=true;await group.dispatch('toggle');await choice.click();const target=f.history.state;f.history.back();assert.deepEqual(visible(f),[hub('german','theory')]);assert.equal(group.open,true);f.history.forward();assert.deepEqual(visible(f),['abcTheoryScreen']);assert.equal(f.app.run('getBackTarget().id'),hub('german','theory'));
  await f.get('abcTheoryTasksButton').click();assert.deepEqual(visible(f),['abcSettingsScreen']);assert.equal(f.app.run('getBackTarget().id'),'abcTheoryScreen');await f.get('backButton').click();assert.deepEqual(visible(f),['abcTheoryScreen']);await f.get('backButton').click();assert.deepEqual(visible(f),[hub('german','theory')]);
  const bad=structuredClone(target);bad.learnnovasMathRoute.topics['subject-hubs']={entry:'__proto__',groups:['foreign-group']};await f.app.dispatchWindow('popstate',{state:bad});assert.equal(f.app.run('subjectHubs.snapshot().entry'),null);
 });
 await check('Planes/solids share Geometry in both Math trees; existing search still opens exact targets',async()=>{
  const f=fixture();for(const [container,a,b]of [['mathTaskCards','geometryPlanesTasksButton','geometrySolidsTasksButton'],['mathTheoryCards','theoryPlanesButton','theorySolidsButton']]){assert.equal(f.get(a).closest('details'),f.get(b).closest('details'));assert.ok(f.get(a).closest('details'));assert.equal(f.get(container).querySelectorAll('details').length,3);}
  await f.get('mathSubjectButton').click();await f.get('mathTasksButton').click();f.get('mathTaskSearchInput').value='Körper';await f.get('mathTaskSearchInput').dispatch('input');await f.get('mathTaskSearchForm').dispatch('submit');assert.deepEqual(visible(f),['theoryModesScreen']);assert.equal(f.app.run('getBackTarget().id'),'mathTasksScreen');
 });
 await check('Home/resume and Settings provenance do not inherit stale hub parents',async()=>{
  const f=fixture();await f.get(button('german','tasks')).click();await f.get(hub('german','tasks')).querySelector('[data-hub-topic="german-tasks-alphabet"]').click();await f.get('abcStartButton').click();const round=f.app.run('JSON.stringify(abcController.session())');await f.get('homeButton').click();await f.get('homeResumeButton').click();assert.equal(f.app.run('JSON.stringify(abcController.session())'),round);
  await f.get('backButton').click();assert.deepEqual(visible(f),['abcSettingsScreen']);assert.equal(f.app.run('getBackTarget().id'),hub('german','tasks'),'Resume keeps the original task hub instead of reintroducing an old topic menu');
  await f.get('settingsButton').click();await f.get('settingsMajorSubjectsButton').click();await f.get('subjectSettingsList').querySelector('[data-subject="german"]').click();await f.get('subjectSettingsOptions').querySelector('[data-subject-option="german-abc"]').click();assert.equal(f.app.run('getBackTarget().id'),'subjectSettingsOptionsScreen');
 });
 for(const [rowId,flow,end,start]of [['german-theory-alphabet','abc','abcTheoryTasksButton','abcStartButton'],['german-theory-style','style','styleTheoryTasksButton','styleStartButton'],['german-theory-classes','wordClass','wordClassTheoryTasksButton','wordClassStartButton'],['german-theory-comma','spelling','commaTheoryTasksButton','spellingStartButton'],['music-theory-notes','music','musicTheoryTasksButton','musicStartButton']])await check('Theory-origin '+flow+' retains its theory parent after Home/resume',async()=>{
   const f=fixture(),row=catalog.entry(rowId);await f.get(button(row.subject,'theory')).click();await f.get(hub(row.subject,'theory')).querySelector('[data-hub-topic="'+rowId+'"]').click();await f.get(end).click();
   if(flow==='music'){await f.get('musicClefChoices').querySelector('[data-music-clef="treble"]').click();await f.get('musicLevelChoices').querySelector('[data-music-level="easy"]').click();}
   if(flow==='music')await startMusicThroughSetup(f.app);else await f.get(start).click();const before=f.app.run('JSON.stringify('+flow+'Controller.session())');assert.ok(before&&before!=='null');await f.get('homeButton').click();
   await f.get(button(row.subject,'tasks')).click();await f.get(hub(row.subject,'tasks')).querySelector('[data-hub-topic="'+rowId.replace('-theory-','-tasks-')+'"]').click();await f.get('homeButton').click();
   await f.get('homeResumeButton').click();assert.equal(f.app.run('JSON.stringify('+flow+'Controller.session())'),before,'Visiting other settings does not alter the open round');
   await f.get('backButton').click();assert.equal(f.app.run('getBackTarget().id'),row.target,flow+' retains its actual theory origin after resume');
 });
 assert.equal(failed,0,failed+' subject hub scenarios failed');console.log('PASS '+passed+' subject hub integration scenarios; synthetic DOM/history only');
}
ui().catch(e=>{console.error(e);process.exitCode=1;});
