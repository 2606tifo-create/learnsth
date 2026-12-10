'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{loadSources,renderApplication}=require('./build-assembly.cjs'),{createApp}=require('./dom-harness.cjs');
const html=renderApplication(loadSources(process.cwd()),{css:'',motion:'',version:'music-menu-test',readAsset:f=>fs.readFileSync(path.join('work/v30/assets',f))});
async function run(){
 let app,cursor=0;const stack=[null],history={get state(){return stack[cursor];},replaceState(s){stack[cursor]=structuredClone(s);},pushState(s){stack.splice(cursor+1);stack.push(structuredClone(s));cursor++;},go(delta){const to=cursor+delta;if(to<0||to>=stack.length)return;cursor=to;app.dispatchWindow('popstate',{state:stack[cursor]});},back(){this.go(-1);},forward(){this.go(1);}};
 const values=new Map();app=createApp(html,values,'browser',{configureStorage(_r,_c,w){w.history=history;}});const get=id=>app.get(id),plain=v=>JSON.parse(JSON.stringify(v)),visible=()=>app.document.querySelectorAll('.screen').filter(s=>!s.hidden).map(s=>s.id),screen=id=>assert.deepEqual(visible(),[id]);
 app.run('musicController.openTasks("musicTheoryScreen")');screen('musicSettingsScreen');
 const setup=html.match(/<section [^>]*id="musicSettingsScreen"[^]*?<\/section>/)?.[0];
 assert.ok(setup);
 assert.doesNotMatch(setup,/Stammtöne sind immer dabei|Die Oktavlage wird nicht abgefragt|Übe so lange du möchtest/);
 for(const id of ['musicClefChoices','musicNamingChoices','musicInputChoices','musicSharps','musicFlats','musicLevelChoices','musicStartButton'])assert.equal(get(id).closest('.screen').id,'musicSettingsScreen','All original choices share one menu: '+id);
 for(const id of ['musicClefNextButton','musicNamingNextButton','musicInputNextButton','musicAccidentalNextButton']){assert.equal(get(id).hidden,true);await get(id).click();screen('musicSettingsScreen');}
 assert.equal(get('musicStartButton').disabled,true);await get('musicStartButton').click();screen('musicSettingsScreen');
 for(const id of ['musicClefChoices','musicNamingChoices','musicInputChoices','musicLevelChoices'])for(const button of get(id).querySelectorAll('button')){const box=button.querySelector('.music-choice-box');assert.ok(box);assert.equal(box.getAttribute('aria-hidden'),'true');}
 for(const clef of ['treble','bass'])await get('musicClefChoices').querySelector('[data-music-clef="'+clef+'"]').click();assert.equal(get('musicClefChoices').querySelectorAll('[aria-pressed="true"]').length,2);
 for(const clef of ['treble','bass'])await get('musicClefChoices').querySelector('[data-music-clef="'+clef+'"]').click();assert.equal(get('musicStartButton').disabled,true);
 for(const clef of ['treble','bass'])await get('musicClefChoices').querySelector('[data-music-clef="'+clef+'"]').click();
 const french=get('musicNamingChoices').querySelector('[data-music-naming="french"]'),piano=get('musicInputChoices').querySelector('[data-music-input="piano"]');await french.click();await piano.click();
 for(const id of ['musicSharps','musicFlats']){get(id).checked=true;await get(id).dispatch('change');}assert.equal(get('musicStartButton').disabled,true);await get('musicLevelChoices').querySelector('[data-music-level="hard"]').click();assert.equal(get('musicStartButton').disabled,false);
 const before=app.run('JSON.stringify([wordProgress,ratingHistory,queue,resumableExercise])');await get('musicStartButton').click();screen('musicPracticeScreen');
 assert.deepEqual(plain(app.run('musicController.session().config')),{clef:'mixed',level:'hard',naming:'french',input:'piano',sharps:true,flats:true});const saved=app.run('JSON.stringify(musicController.session())');
 history.back();screen('musicSettingsScreen');assert.equal(french.getAttribute('aria-pressed'),'true');assert.equal(piano.getAttribute('aria-pressed'),'true');assert.equal(get('musicSharps').checked,true);assert.equal(get('musicFlats').checked,true);history.forward();screen('musicPracticeScreen');assert.equal(app.run('JSON.stringify(musicController.session())'),saved);
 const active=app.run('musicController.session()');await get('musicStartButton').click();assert.equal(app.run('musicController.session()'),active,'Hidden Start cannot replace a live round');
 await get('homeButton').click();await get('homeResumeButton').click();screen('musicPracticeScreen');assert.equal(app.run('JSON.stringify(musicController.session())'),saved);await get('backButton').click();screen('musicSettingsScreen');await get('backButton').click();screen('musicTheoryScreen');
 for(const old of ['musicNamingSettingsScreen','musicInputSettingsScreen','musicAccidentalSettingsScreen','musicLevelSettingsScreen']){app.run('openLearningScreen(document.getElementById('+JSON.stringify(old)+'))');screen('musicSettingsScreen');assert.equal(french.getAttribute('aria-pressed'),'true');}
 app.run('musicController.openTasks()');await get('musicStartButton').click();screen('musicPracticeScreen');const round=app.run('musicController.session()'),bytes=JSON.stringify(round);app.run('cloudUser={uid:"foreign-music-menu"};openLearningScreen(document.getElementById("musicPracticeScreen"))');screen('musicSettingsScreen');assert.equal(app.run('musicController.session()'),null);assert.equal(JSON.stringify(round),bytes);assert.equal(app.run('JSON.stringify([wordProgress,ratingHistory,queue,resumableExercise])'),before);assert.equal(get('musicPianoLabels').disabled,true);
 console.log('PASS one visible music menu, all original choices/boxes, exact config, guarded Start, browser history, theory return, frozen Home resume, old routes and owner refusal');
}
run().catch(e=>{console.error(e);process.exitCode=1;});
