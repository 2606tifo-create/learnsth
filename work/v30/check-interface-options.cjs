"use strict";
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {loadSources,renderApplication}=require('./build-assembly.cjs'),{createApp}=require('./dom-harness.cjs');
const html=renderApplication(loadSources(process.cwd()),{css:'',motion:'',version:'interface-options-test',readAsset:file=>fs.readFileSync(path.join('work/v30/assets',file))});
async function main(){
 const phone=createApp(html,new Map(),'browser',{configureStorage(_raw,_ctx,window){
  window.innerHeight=800;
  window.visualViewport={height:520,offsetTop:20,scale:1,addEventListener(){}};
 }});
 const root=phone.document.documentElement,viewport=phone.window.visualViewport;
 await phone.get('fullscreenSettingsButton').click();
 assert.equal(root.classList.contains('is-fullscreen'),true);
 assert.equal(root.style['--fullscreen-visible-height'],'520px','Fullscreen content follows the visual keyboard viewport');
 assert.equal(root.style['--fullscreen-hidden-bottom'],'260px');
 viewport.scale=1.25;phone.run('updateWritingViewport()');
 assert.equal(root.classList.contains('fullscreen-zoomed'),true,'Pinch zoom releases fullscreen viewport layout overrides');
 await phone.get('fullscreenSettingsButton').click();
 assert.equal(root.style['--fullscreen-hidden-bottom'],undefined,'Leaving fullscreen clears the visual viewport override');
 assert.equal(root.classList.contains('fullscreen-zoomed'),false);
 const memory=new Map(),app=createApp(html,memory),get=app.get;
 for(const name of ['major','minor']){
  const toggle=get(name+'SubjectsToggle'),list=get(name+'SubjectsList');
  assert.ok(toggle&&list,'Accessible '+name+' subject disclosure exists');
  assert.equal(toggle.getAttribute('aria-controls'),list.id);
  assert.equal(toggle.getAttribute('aria-expanded'),String(name==='major'));
  assert.equal(list.hidden,name==='minor');
 }
 const before=JSON.stringify([...memory]);
 await get('minorSubjectsToggle').click();assert.equal(get('majorSubjectsList').hidden,true);assert.equal(get('minorSubjectsList').hidden,false);assert.equal(get('majorSubjectsToggle').getAttribute('aria-expanded'),'false');
 await get('majorSubjectsToggle').click();assert.equal(get('majorSubjectsList').hidden,false);assert.equal(get('minorSubjectsList').hidden,true);assert.equal(get('minorSubjectsToggle').getAttribute('aria-expanded'),'false');
 await get('majorSubjectsToggle').click();assert.equal(get('majorSubjectsList').hidden,true);assert.equal(get('minorSubjectsList').hidden,true);
 assert.equal(JSON.stringify([...memory]),before,'Disclosures do not persist or alter learner data');
 assert.equal(get('settingsHelpTitle').textContent.trim(),'Datenschutz & Cookies');
 assert.equal(get('helpCenterSettings').querySelector('summary span').textContent.trim(),'Datenschutz');
 const labels=app.run('(()=>{const c=createGrammarCatalog();return c.tenses.map(t=>({id:t.id,name:t.name,aliases:t.aliases,label:c.displayName(t)}));})()');
 assert.ok(labels.length>=12);
 for(const tense of labels){assert.ok(tense.label.startsWith(tense.name));for(const alias of tense.aliases.filter(a=>a!==tense.name))assert.ok(tense.label.includes(alias),'Alias '+alias);assert.match(tense.label,/\(.+\)/);}
 await get('grammarLearnButton').click();
 assert.ok(get('grammarLessonList').textContent.includes('Present Continuous (Present Progressive)'));
 const lesson=get('grammarLessonList').querySelectorAll('button').find(button=>button.dataset.tense==='present-continuous');await lesson.click();assert.equal(get('grammarLessonTitle').textContent,'Present Continuous (Present Progressive)');
 console.log('PASS open main subjects on first load, exclusive disclosures, no storage mutation, privacy labels and stable tense aliases');
 await get('settingsButton').click();get('settingsSearch').value='Farbkreis';await get('settingsSearch').dispatch('input');assert.equal(get('accentSettings').classList.contains('settings-search-hidden'),false,'Color wheel is discoverable through existing Settings search');await get('settingsSearchClear').click();
 const color=app.run('createAccentColorRules()');
 for(const hex of ['#000000','#ffffff','#ff0000','#00ff00','#0000ff','#ab7e23','#777777']){
  assert.equal(color.hsvToHex(color.hexToHsv(hex)),hex);
 }
 assert.equal(color.normalizeHex('#aBc123'),'#abc123');for(const invalid of [null,{},'#fff','red','#123456;','javascript:1'])assert.equal(color.normalizeHex(invalid),null);
 assert.equal(color.hsvToHex({h:360,s:1,v:1}),'#ff0000');assert.throws(()=>color.hsvToHex({h:NaN,s:0,v:1}));
 assert.equal(color.point(50,0,{left:0,top:0,width:100,height:100}).s,1);
 assert.equal(color.point(50,50,{left:0,top:0,width:100,height:100}).s,0);
 assert.throws(()=>color.point(1,1,{left:0,top:0,width:0,height:0}));
 await get('accentCustomButton').click();assert.equal(get('accentColorDialog').hidden,false);
 const previous=app.run('selectedAccent');get('accentHex').value='#123456';await get('accentHex').dispatch('input');await get('accentCancelButton').click();assert.equal(app.run('selectedAccent'),previous);
 await get('accentCustomButton').click();get('accentHex').value='#ab3412';await get('accentHex').dispatch('input');await get('accentSaveButton').click();assert.equal(app.run('selectedAccent'),'#ab3412');assert.equal(memory.get('vokabelkarten-accent'),'#ab3412');
 const reload=createApp(html,new Map(memory));assert.equal(reload.run('selectedAccent'),'#ab3412');
 for(const mode of ['light','dark'])for(const hex of ['#000000','#ffffff','#777777','#00ff00','#ff0000','#0000ff','#eae011']){
  app.run(`setThemeMode('${mode}');applyAccent('${hex}')`);
  const contrast=app.run(`designContrast(document.documentElement.style['--on-accent'],'${hex}')`);assert.ok(contrast>=4.5,'Custom accent text contrast '+mode+hex);
 }
 await get('accentCustomButton').click();get('accentHex').value='#987654';await get('accentHex').dispatch('input');app.run('cloudAwaiting=true');await get('accentSaveButton').click();assert.notEqual(memory.get('vokabelkarten-accent'),'#987654','Unusable workspace rejects stale dialog save');
 console.log('PASS HSV/hex geometry, dialog cancel/save/reload, existing rawkey, light/dark custom contrast and account readiness guard');
}
main().catch(error=>{console.error(error);process.exitCode=1;});
