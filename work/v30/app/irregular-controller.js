const irregularController=(()=>{
 const get=id=>document.getElementById(id),screens=['irregularTheoryScreen','irregularSettingsScreen','irregularPracticeScreen','irregularResultScreen'];
 const catalog=createIrregularCatalog(),rules=createIrregularRules(answerRules),view=createIrregularView();let state=null,owner=null,sequence=0,source='catalog',parent='englishScreen',editing=null,editRows=[],editorOwner=null,editorBaseline=null,editingSnapshot=null,composing=false;
 const usable=()=>{try{cloudWorkspace.assertCurrent();return cloudCanUseLocalData();}catch(_){return false;}};
 function sameOwner(o){if(!o||!usable()||o.uid!==cloudWorkspace.uid)return false;try{o.assertCurrent();return true;}catch(_){return false;}}
 const owns=()=>Boolean(state&&sameOwner(owner)),open=id=>openLearningScreen(get(id)),notice=t=>{get('irregularSetupStatus').textContent=t;};
 function lists(){return customStore.snapshot({includeArchive:false}).lists.filter(l=>l.name.startsWith(rules.prefix)||(l.entries.length&&l.entries.every(e=>e.german.split('|').length===2)));}
 function syncPresets(){for(const n of [50,100,200,300])get("irregularPreset"+n).setAttribute("aria-pressed",String(source==='catalog'&&get("irregularCount").value.trim()===String(n)));}
 function refreshSources(){const rows=lists();if(source!=='catalog'&&!rows.some(l=>l.id===source))source='catalog';view.sources(rows,source,rules.prefix);get('irregularEditListButton').hidden=source==='catalog';syncPresets();}
 function cancelEditor(){
  editing=null;editRows=[];editorOwner=null;editorBaseline=null;editingSnapshot=null;
  textImport.reset();get('irregularListName').value='';get('irregularEditRows').replaceChildren();view.showEditor(null);
 }
 function openTasks(origin='englishScreen'){if(!discardAllowed())return;if(!usable()){notice('Dein lokaler Kontostand ist noch nicht verfügbar.');return;}parent=origin==='irregularTheoryScreen'?origin:'englishScreen';get('irregularSettingsScreen').setAttribute('data-back-target',parent);loadCustomVocabulary();cancelEditor();refreshSources();notice('');open('irregularSettingsScreen');}
 function selected(){return source==='catalog'?catalog:rules.fromList(customStore.getList(source));}
 function start(items=null){if(!usable()||(!items&&(currentScreen!==get('irregularSettingsScreen')||editorOwner))||(items&&(currentScreen!==get('irregularResultScreen')||!owns())))return;try{if(items){source=state.source;parent=state.parent;}const chosen=items||rules.select(selected(),get('irregularCount').value);composing=false;owner=cloudWorkspace;state={id:++sequence,source,parent,items:chosen.map(r=>({...r,past:[...r.past],participle:[...r.participle]})),drafts:chosen.map(()=>({past:'',participle:''})),checked:false,results:[],wrong:[],correct:0};render();open('irregularPracticeScreen');mathNavigation.refresh();get('irregularPast-0').focus({preventScroll:true});}catch(e){notice(e.message);}}
 function change(round,index,key,value){if(currentScreen!==get('irregularPracticeScreen')||!owns()||state!==round||state.checked)return;state.drafts[index][key]=value;}
 function render(){if(owns())view.practice(state,change);}
 function check(){if(composing||currentScreen!==get('irregularPracticeScreen')||!owns()||state.checked)return;const blank=state.drafts.findIndex(d=>!d.past.trim()||!d.participle.trim());if(blank>=0){get('irregularPracticeStatus').textContent='Ergänze zuerst beide Formen in Zeile '+(blank+1)+'.';get('irregular'+(!state.drafts[blank].past.trim()?'Past':'Participle')+'-'+blank).focus({preventScroll:true});return;}state.results=state.items.map((r,i)=>rules.grade(r,state.drafts[i].past,state.drafts[i].participle));state.wrong=state.items.filter((_,i)=>!state.results[i].correct);state.correct=state.items.length-state.wrong.length;state.checked=true;render();mathNavigation.refresh();get('irregularFinishButton').focus({preventScroll:true});subjectResume.refresh();}
 function edit(list=null){
  if(!usable()||!discardAllowed())return;
  try{
   const rows=list?rules.fromList(list).map((row,index)=>{
    const forms={base:row.base,past:row.past.join(' / '),participle:row.participle.join(' / ')};
    return {id:row.id,...forms,original:{english:list.entries[index].english,german:list.entries[index].german,...forms}};
   }):[{base:'',past:'',participle:''}];
   cancelEditor();
   editorOwner=cloudWorkspace;editing=list?.id||null;editingSnapshot=list?JSON.parse(JSON.stringify(list)):null;editRows=rows;
   get('irregularListName').value=list?(list.name.startsWith(rules.prefix)?list.name.slice(rules.prefix.length):list.name):'';
   editorBaseline=JSON.stringify([get('irregularListName').value,editRows]);
   view.showEditor(list?'Verbliste bearbeiten':'Neue Verbliste');
   renderEditor();notice('');get('irregularListName').focus({preventScroll:true});
  }catch(error){notice(error.message);}
 }
 const editorActive=rows=>currentScreen===get('irregularSettingsScreen')&&sameOwner(editorOwner)&&rows===editRows;
 const textImport=createLocalListImport('irregular',{
  rules:createIrregularImportRules(),fields:view.editorFields,isActive:()=>editorActive(editRows),
  append(rows){
   const existing=editRows.filter(row=>row.id||view.editorFields.some(([key])=>row[key].trim()));
   if(existing.length+rows.length>2000)throw Error('Eine Liste darf höchstens 2000 Verben enthalten. Bitte teile den Import auf.');
   editRows=existing.concat(rows);renderEditor();
  }
 });
 function renderEditor(){view.editor(editRows,(rows,i,key,v)=>{if(editorActive(rows))rows[i][key]=v;},(rows,i)=>{if(editorActive(rows)){rows.splice(i,1);renderEditor();}});}
 function saveList(){if(!editorActive(editRows))return;if(textImport.dirty()){notice('Bitte den Textimport erst prüfen und übernehmen oder leeren.');return;}try{const draft=rules.draft(get('irregularListName').value,editRows,editing);if(editingSnapshot){draft.grade=editingSnapshot.grade;draft.name=(editingSnapshot.name.startsWith(rules.prefix)?rules.prefix:'')+get('irregularListName').value.trim();}const saved=customStore.saveList(draft);source=saved.id;registerCustomVocabulary();renderCustomLists();refreshSources();cancelEditor();notice('Liste gespeichert. Sie ist auch unter Eigene Vokabellisten erreichbar.');get('irregularCount').value=String(saved.entries.length);syncPresets();get('irregularStartButton').focus({preventScroll:true});}catch(e){notice(e.message);}}
 function dirtyEditor(){return sameOwner(editorOwner)&&(textImport.dirty()||JSON.stringify([get('irregularListName').value,editRows])!==editorBaseline);}
 function discardAllowed(){return !dirtyEditor()||window.confirm('Ungespeicherte Änderungen an der Verbenliste verwerfen?');}
 function canLeave(screen){if(screen===get('irregularSettingsScreen')||[settingsScreen,dashboardScreen,newsScreen].includes(screen))return true;if(!discardAllowed())return false;cancelEditor();return true;}
 function resolve(screen){if(!screens.includes(screen.id))return screen;if(['irregularPracticeScreen','irregularResultScreen'].includes(screen.id)){if(!owns()){get('irregularRows').replaceChildren();return get('irregularSettingsScreen');}render();if(screen.id==='irregularResultScreen'&&state.checked)view.result(state);}return screen;}
 function initialize(){
 get('irregularStartButton').addEventListener('click',()=>start());get('irregularCheckButton').addEventListener('click',check);get('irregularAnswerForm').addEventListener('compositionstart',()=>{composing=true;});get('irregularAnswerForm').addEventListener('compositionend',()=>{composing=false;});get('irregularAnswerForm').addEventListener('submit',e=>{e.preventDefault();if(!e.isComposing)check();});
 get('irregularFinishButton').addEventListener('click',()=>{if(currentScreen===get('irregularPracticeScreen')&&owns()&&state.checked){view.result(state);open('irregularResultScreen');}});
 get('irregularAgainButton').addEventListener('click',()=>{if(currentScreen===get('irregularResultScreen')&&owns())start(state.items);});get('irregularWrongButton').addEventListener('click',()=>{if(currentScreen===get('irregularResultScreen')&&owns()&&state.wrong.length)start(state.wrong);});get('irregularChooseButton').addEventListener('click',()=>openTasks(parent));
 get('irregularTheoryTasksButton').addEventListener('click',()=>openTasks('irregularTheoryScreen'));get('irregularSource').addEventListener('change',()=>{if(currentScreen!==get('irregularSettingsScreen')||!usable())return;if(!discardAllowed()){refreshSources();return;}source=get('irregularSource').value;cancelEditor();refreshSources();try{get('irregularCount').value=String(selected().length);syncPresets();}catch(e){notice(e.message);}});
 for(const n of [50,100,200,300])get('irregularPreset'+n).addEventListener('click',()=>{if(currentScreen!==get('irregularSettingsScreen')||!usable())return;if(!discardAllowed())return;source='catalog';cancelEditor();refreshSources();get('irregularCount').value=String(n);for(const m of [50,100,200,300])get('irregularPreset'+m).setAttribute('aria-pressed',String(m===n));});
 get('irregularNewListButton').addEventListener('click',()=>{if(currentScreen===get('irregularSettingsScreen'))edit();});get('irregularEditListButton').addEventListener('click',()=>{if(currentScreen===get('irregularSettingsScreen')&&source!=='catalog')edit(customStore.getList(source));});get('irregularSaveListButton').addEventListener('click',saveList);get('irregularCancelListButton').addEventListener('click',cancelEditor);get('irregularAddRowButton').addEventListener('click',()=>{if(editorActive(editRows)&&editRows.length<2000){editRows.push({base:'',past:'',participle:''});renderEditor();}});
 get('irregularCount').addEventListener('input',()=>{if(currentScreen===get('irregularSettingsScreen'))syncPresets();});
 view.theory(catalog);subjectResume.registerEnglish('irregular',{info:()=>owns()&&!state.checked?{label:'Irregular Verbs · '+state.items.length+' Verben'}:null,resume:()=>{if(owns()){parent=state.parent;get('irregularSettingsScreen').setAttribute('data-back-target',parent);render();open('irregularPracticeScreen');}},matches:s=>s.id==='irregularPracticeScreen'&&owns()});
 mathNavigation.addTopicAdapter('irregular',{snapshot:()=>({session:state?.id||null,parent,source,count:get('irregularCount').value}),restore(route,screen){if(!screens.includes(screen.id))return screen;parent=route?.parent==='irregularTheoryScreen'?route.parent:'englishScreen';get('irregularSettingsScreen').setAttribute('data-back-target',parent);if(screen.id==='irregularSettingsScreen'&&usable()){source=route?.source||'catalog';refreshSources();if(typeof route?.count==='string')get('irregularCount').value=route.count;syncPresets();}if(['irregularPracticeScreen','irregularResultScreen'].includes(screen.id)&&(!owns()||state.id!==route?.session))return get('irregularSettingsScreen');return resolve(screen);}});
 homeSearch.registerProvider('irregular',()=>[{id:'irregular',title:'Irregular Verbs',subject:'Englisch · Aufgaben',keywords:'unregelmäßige Verben Grundform Past Simple Past Participle Tabelle',icon:'book',open:()=>openTasks()}],{subject:'english',content:'tasks'});
 window.addEventListener('storage',()=>{if(editorOwner&&!sameOwner(editorOwner))cancelEditor();if(state&&!owns()){get('irregularRows').replaceChildren();if(currentScreen.id==='irregularPracticeScreen'||currentScreen.id==='irregularResultScreen')open('irregularSettingsScreen');}});
 }
 return Object.freeze({initialize,openTasks,resolve,start,canLeave,isEditing:()=>sameOwner(editorOwner),isDirty:dirtyEditor,notifyConflict:()=>notice("Die Liste wurde in einem anderen Tab geändert. Dein Entwurf bleibt offen; prüfe beide Fassungen vor dem Speichern."),session:()=>owns()?state:null});
})();
