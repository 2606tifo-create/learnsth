const learningPackScreens=['learningPackScreen','learningPackEditorScreen','learningPackDetailScreen','learningPackRunScreen'].map(id=>document.getElementById(id));
const learningPackController=(()=>{
  const rules=createLearningPackRules({grammarIds:createGrammarCatalog().tenses.map(tense=>tense.id)}),view=createLearningPackView(rules),get=id=>document.getElementById(id),open=id=>openLearningScreen(get(id));
  let currentPackage=null,currentRow=null,selected=new Set(),modes={vocabulary:'cards',grammar:'recognize'},draft=null,editorSerial=0;
  function guard(){cloudWorkspace.assertCurrent();if(!cloudCanUseLocalData())throw Error('Dein Kontostand ist gerade nicht verfügbar.');}
  function usable(){try{guard();return true;}catch(_){return false;}}
  function entries(){guard();const rows=[];for(let index=0,length=rawAppStorage.length;index<length;index++){const key=cloudWorkspace.translate(rawAppStorage.key(index));if(key?.startsWith(rules.prefix))rows.push([key,appStorage.getItem(key)]);}guard();return rows;}
  const store=createLearningPackStore(rules,{storage:appStorage,entries,guard,uuid:()=>window.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2),now:()=>Date.now(),temporary:()=>browserStorage.isTemporary()});
  const data=()=>store.read();
  function providers(references=[]){
    guard();const loaded=customStore.load([], {includeArchive:false});if(loaded.readOnly||loaded.warning)throw Error('Eigene Listen sind gerade nicht sicher verfügbar. Ihre Originale bleiben erhalten.');registerCustomVocabulary();
    const active=new Map(),descriptors=[];
    for(const group of groups){group.entries.forEach(card=>active.set(card.id,card));descriptors.push({kind:'school',id:group.id,label:group.kicker+' · '+group.title,category:group.grade+'. Klasse',cardIds:group.entries.map(card=>card.id),words:()=>{guard();return group.entries;}});}
    for(const summary of customStore.listSummaries()){const list=customStore.getList(summary.id);if(!list)continue;list.entries.forEach(card=>active.set(card.id,card));descriptors.push({kind:'custom',id:list.id,label:list.name,category:'Eigene Vokabeln',cardIds:list.entries.map(card=>card.id),words:()=>{guard();return list.entries;}});}
    createGrammarCatalog().tenses.forEach(tense=>descriptors.push({kind:'grammar',id:tense.id,label:createGrammarCatalog().displayName(tense),category:'Grammatik'}));
    for(const source of references)if(source.kind==='word'&&active.has(source.id)&&!descriptors.some(item=>item.kind==='word'&&item.id===source.id)){const card=active.get(source.id);descriptors.push({kind:'word',id:card.id,label:card.english+' – '+vocabularyText.german(card),category:'Einzelne Wörter',cardIds:[card.id]});}
    guard();return descriptors;
  }
  const flow=createLearningPackSession({rules,store,guard,owner:()=>cloudWorkspace,card:id=>{guard();return cardCatalog.get(id);},openRun:()=>open('learningPackRunScreen'),changed:refresh,
    startVocabulary(cards,mode,token){chooseLearningMode(cards,false);vocabularyPackToken=token;practiceScope='all';startModeSession(mode);return studyCards.length>0;},
    vocabulary:()=>({token:vocabularyPackToken,round:studyCards,mode:learningMode,cardIds:studyCards.map(card=>card.id),ratingIds:ratingHistory.map(row=>row.progressEventId),finished:learningMode==='paper'?paperState?.stage==='result':queue.length>0&&queueIndex===queue.length&&!wrongThisRound.length,paperResult:paperState?.stage==='result'?paperState.result:null}),
    ratings:ids=>progressStore.activeRatings(ids),grammar:()=>grammarController.session(),startGrammar:(ids,mode,token)=>grammarController.startForPack(mode,ids,token),resumeGrammar:()=>grammarController.resume(),openGrammarResult:()=>open('grammarResultScreen'),
    resumeVocabulary(){if(learningMode==='paper'){open(paperState.stage==='result'?'paperResultScreen':'paperScreen');renderPaperTest();}else open(queueIndex>=queue.length&&!wrongThisRound.length?'finishScreen':'quizScreen');}
  });
  function error(message){const id=currentScreen===get('learningPackEditorScreen')?'packEditorError':currentScreen===get('learningPackDetailScreen')?'packDetailError':'packRunError';get(id).textContent=message;if(!learningPackScreens.includes(currentScreen)&&flow.event()){get('learningPackContext').hidden=false;get('packContextName').textContent=message;get('packSegmentContinue').disabled=true;}}
  function action(callback){try{return callback();}catch(failure){error(failure.message||'Dieser Schritt konnte nicht sicher ausgeführt werden. Deine Daten bleiben erhalten.');return false;}}
  function refresh(){
    const state=flow.event();view.status(data());
    if(state&&currentScreen===get('learningPackRunScreen')){let context;try{context=flow.context();}catch(failure){context={matched:true,ready:false};error(failure.message);}action(()=>view.run(state,context,providers(state.sources)));}
    let show=false,contextFailure=null;try{show=!!state&&flow.matches(currentScreen)&&flow.ready()&&['finishScreen','paperResultScreen','grammarResultScreen'].includes(currentScreen.id);}catch(failure){contextFailure=failure.message;}
    view.context(state,show,flow.nextKind());if(contextFailure)error(contextFailure);subjectResume.refresh();
  }
  function overview(){guard();currentPackage=null;currentRow=null;view.overview(data(),id=>action(()=>detail(id)),(id,version)=>action(()=>edit(id,version)));open('learningPackScreen');}
  function edit(id=null,version=null){
    guard();const snapshot=data(),row=id?[...snapshot.packs,...snapshot.conflicts].find(row=>row.id===id):null;if(id&&!row)throw Error('Dieses Lernpaket ist gerade nicht verfügbar.');
    const event=row?.event||row?.versions.find(event=>event.id===version);if(row&&!event)throw Error('Wähle eine der erhaltenen Fassungen.');
    draft={serial:++editorSerial,pack:id,name:event?.name||'',sources:event?.sources.slice()||[],selected:new Set(event?.sources.map(rules.sourceKey)||[]),heads:row?.heads.slice()||[],dirty:false,conflict:!!row?.versions};
    get('learningPackEditorScreen').setAttribute('data-back-target',id&&row.event?'learningPackDetailScreen':'learningPackScreen');view.editor(draft,providers(draft.sources),toggleDraft);open('learningPackEditorScreen');get('packName').focus({preventScroll:true});
  }
  function toggleDraft(source,checked){
    action(()=>{guard();if(!draft)return;const key=rules.sourceKey(source);if(checked){draft.selected.add(key);if(!draft.sources.some(item=>rules.sourceKey(item)===key))draft.sources.push({kind:source.kind,id:source.id});}else draft.selected.delete(key);draft.dirty=true;view.sync('packEditorSources',draft.selected);get('packEditorCount').textContent=draft.selected.size+' Inhalte ausgewählt';});
  }
  function save(){
    guard();if(!draft)return;if(draft.pack&&!draft.dirty&&!draft.conflict){store.retry();if(data().pending){view.status(data());return;}const id=draft.pack;draft=null;detail(id);return;}draft.name=get('packName').value;const sources=draft.sources.filter(source=>draft.selected.has(rules.sourceKey(source))),saved=store.save({pack:draft.pack,name:draft.name,sources},draft.heads);
    draft.pack=saved.event.pack;draft.heads=[saved.event.id];draft.dirty=false;currentPackage=saved.event.pack;
    if(saved.pending){view.status(data());get('packEditorError').textContent='Noch nicht dauerhaft gespeichert. Behalte diese Seite geöffnet.';return;}
    draft=null;detail(saved.event.pack);
  }
  function current(){const row=data().packs.find(row=>row.id===currentPackage);if(!row)throw Error('Dieses Lernpaket wurde verändert oder entfernt. Die bisherigen Lernläufe bleiben erhalten.');return row;}
  function detail(id){
    guard();currentPackage=id;currentRow=current();selected=new Set(currentRow.event.sources.map(rules.sourceKey));renderDetail();open('learningPackDetailScreen');
  }
  function renderDetail(){const snapshot=data();view.detail(currentRow,providers(currentRow.event.sources),selected,modes,toggleDetail,snapshot.runs,id=>action(()=>openRun(id)));selection();view.status(snapshot);}
  function selection(){if(!currentRow)return;const resolved=rules.resolve(currentRow.event,[...selected],providers(currentRow.event.sources),'all');view.selection(resolved);return resolved;}
  function toggleDetail(source,checked){action(()=>{guard();const key=rules.sourceKey(source);if(checked)selected.add(key);else selected.delete(key);view.sync('packDetailSources',selected);selection();});}
  function subset(kind){guard();if(!currentRow)return;selected.clear();currentRow.event.sources.filter(source=>kind==='all'||(source.kind==='grammar')===(kind==='grammar')).forEach(source=>selected.add(rules.sourceKey(source)));view.sync('packDetailSources',selected);selection();}
  function start(){
    guard();const latest=current();if(!currentRow||latest.event.id!==currentRow.event.id)throw Error('Dieses Lernpaket wurde inzwischen verändert. Öffne es erneut; deine bisherige Runde bleibt erhalten.');
    get('packRunError').textContent='';flow.start(currentRow.event,selection(),{...modes});subjectResume.changed(currentScreen);
  }
  function openRun(id){guard();const row=data().runs.find(row=>row.id===id);if(!row)throw Error('Dieser Lernlauf ist gerade nicht eindeutig verfügbar.');currentPackage=row.event.pack;get('packRunError').textContent='';if(flow.event()?.id===row.event.id){open('learningPackRunScreen');refresh();}else flow.openSaved(row);}
  function step(){guard();get('packRunError').textContent='';flow.step();refresh();subjectResume.changed(currentScreen);}
  function remove(){guard();const row=current();if(!window.confirm('Nur das Lernpaket „'+row.event.name+'“ löschen? Deine Vokabeln, Grammatikthemen und bisherigen Ergebnisse bleiben erhalten.'))return;store.remove(row.id,row.heads);overview();}
  function canLeave(screen){
    if(currentScreen!==get('learningPackEditorScreen')||screen===currentScreen||!draft?.dirty)return true;
    if(!usable())return true;if(!window.confirm('Nicht gespeicherte Änderungen an diesem Lernpaket verwerfen?'))return false;draft=null;return true;
  }
  function resolve(screen){
    if(!learningPackScreens.includes(screen))return screen;if(!usable())return get('learningPackScreen');
    if(screen===get('learningPackEditorScreen')&&!draft)return get('learningPackScreen');if(screen===get('learningPackRunScreen')&&!flow.event())return get('learningPackScreen');return screen;
  }
  function screenChanged(screen){
    if(!learningPackScreens.includes(screen)&&!flow.event()){view.context(null,false,null);return;}
    action(()=>{if(screen===get('learningPackScreen'))view.overview(data(),id=>action(()=>detail(id)),(id,version)=>action(()=>edit(id,version)));if(screen===get('learningPackDetailScreen')&&currentPackage){currentRow=current();renderDetail();}flow.observe();});refresh();
  }
  function backTarget(){if(flow.matches(currentScreen))return get('learningPackRunScreen');return null;}
  function flushProgress(){store.retry();if(data().pending)throw Error('Ein Lernpaketstand wartet noch auf die lokale Sicherung.');}
  function initialize(){
    get('learningPacksButton').addEventListener('click',()=>action(overview));get('newLearningPackButton').addEventListener('click',()=>action(()=>edit()));
    get('learningPackEditorForm').addEventListener('submit',event=>{event.preventDefault();action(save);});get('packName').addEventListener('input',()=>{if(draft){draft.name=get('packName').value;draft.dirty=true;}});
    for(const[id,kind]of[['packAllContents','all'],['packOnlyVocabulary','vocabulary'],['packOnlyGrammar','grammar']])get(id).addEventListener('click',()=>action(()=>subset(kind)));
    get('packVocabularyMode').addEventListener('change',()=>{if(['cards','write','paper'].includes(get('packVocabularyMode').value))modes.vocabulary=get('packVocabularyMode').value;});get('packGrammarMode').addEventListener('change',()=>{if(['recognize','transform','paper'].includes(get('packGrammarMode').value))modes.grammar=get('packGrammarMode').value;});
    get('packStartButton').addEventListener('click',()=>action(start));get('packEditButton').addEventListener('click',()=>action(()=>edit(currentPackage)));get('packDeleteButton').addEventListener('click',()=>action(remove));
    for(const id of['packSegmentContinue','packRunContinueButton'])get(id).addEventListener('click',()=>action(step));get('packRunBackButton').addEventListener('click',()=>action(()=>{if(data().packs.some(row=>row.id===currentPackage))detail(currentPackage);else overview();}));
    get('packRunRestartButton').addEventListener('click',()=>action(()=>{if(window.confirm('Den offenen Abschnitt neu starten? Bisherige Einzelbewertungen und abgeschlossene Abschnitte bleiben erhalten.')){get('packRunError').textContent='';flow.restart();refresh();subjectResume.changed(currentScreen);}}));
    for(const id of['packRetryButton','packEditorRetry'])get(id).addEventListener('click',()=>action(()=>{store.retry();if(currentScreen===get('learningPackScreen'))view.overview(data(),id=>action(()=>detail(id)),(id,version)=>action(()=>edit(id,version)));refresh();}));
    subjectResume.registerEnglish('learning-packs',{info:()=>flow.info(),resume:()=>action(()=>{open('learningPackRunScreen');step();}),matches:screen=>screen===get('learningPackRunScreen')&&!!flow.info()||flow.matches(screen)});
    mathNavigation.addTopicAdapter('learning-packs',{snapshot:()=>({pack:currentPackage,editor:draft?.serial||null,run:flow.event()?.run||null}),restore(route,screen){
      if(!learningPackScreens.includes(screen))return screen;currentPackage=route?.pack||currentPackage;
      if(screen===get('learningPackEditorScreen')&&draft?.serial!==route?.editor)return get('learningPackScreen');
      if(screen===get('learningPackRunScreen')&&flow.event()?.run!==route?.run){const row=data().runs.find(row=>row.id===route?.run);if(!row)return get('learningPackScreen');flow.openSaved(row);}
      if(screen===get('learningPackDetailScreen')){const row=data().packs.find(row=>row.id===currentPackage);if(!row)return get('learningPackScreen');currentRow=row;selected=new Set(row.event.sources.map(rules.sourceKey));renderDetail();}return resolve(screen);
    }});
    homeSearch.registerProvider('learning-packs',()=>usable()?[{id:'learning-packs',title:'Lernpakete',subject:'Englisch',keywords:'Schularbeit Units Grammatik eigene Auswahl',icon:'book',open:()=>action(overview)},...data().packs.map(row=>({id:'learning-pack:'+row.id,title:row.event.name,subject:'Englisch · Lernpakete',keywords:'Paket lernen Vokabeln Grammatik',icon:'book',open:()=>action(()=>detail(row.id))}))]:[],{subject:'english',content:'package'});
    window.addEventListener('storage',event=>{if(cloudWorkspace.translate(event.key)?.startsWith(rules.prefix)&&learningPackScreens.includes(currentScreen)){view.status(data());if(currentScreen===get('learningPackScreen'))screenChanged(currentScreen);}});
  }
  return Object.freeze({initialize,screenChanged,resolve,canLeave,backTarget,flushProgress,data,currentPackage:()=>currentPackage,activeRun:()=>flow.event()});
})();
