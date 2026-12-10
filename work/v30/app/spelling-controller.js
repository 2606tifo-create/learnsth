const germanScreen=document.getElementById('germanScreen');
const spellingScreens=['germanScreen','spellingScreen','commaTheoryScreen','caseTheoryScreen','spellingSettingsScreen','spellingPracticeScreen','spellingResultScreen'].map(id=>document.getElementById(id));
const spellingController=(()=>{
  const catalog=createSpellingCatalog(),rules=createSpellingRules(catalog),view=createSpellingView(catalog),codec=createSpellingProgressRules(catalog),get=id=>document.getElementById(id),open=id=>openLearningScreen(get(id));
  let state=null,owner=null,sequence=0,parent='spellingScreen',roundParent=null,lastId=null,selection={kind:'comma',level:'easy',mode:'random'};
  function guard(){cloudWorkspace.assertCurrent();if(!cloudCanUseLocalData())throw Error('Dein Kontostand ist noch nicht verfügbar.');}
  function owns(){if(!state||!owner||owner.uid!==cloudWorkspace.uid)return false;try{guard();owner.assertCurrent();return true;}catch(_){return false;}}
  function entries(){
    guard();const found=[];for(let index=0,length=rawAppStorage.length;index<length;index++){const key=cloudWorkspace.translate(rawAppStorage.key(index));if(key?.startsWith(codec.prefix))found.push([key,appStorage.getItem(key)]);}guard();return found;
  }
  const progress=createSpellingProgress(codec,{storage:appStorage,entries,guard,uuid:()=>window.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2),now:()=>Date.now(),temporary:()=>browserStorage.isTemporary()});
  const statistics=()=>progress.read(),summary=()=>view.summary(statistics());
  function setParent(value){parent=['spellingScreen','commaTheoryScreen','caseTheoryScreen','germanScreen'].includes(value)?value:'spellingScreen';get('spellingSettingsScreen').setAttribute('data-back-target',parent);}
  function setSelection(value){
    if(value&&['comma','case','mixed'].includes(value.kind)&&['easy','medium','hard'].includes(value.level)){
      selection={kind:value.kind,level:value.level,mode:value.kind==='case'&&value.mode==='fixed'?'fixed':'random'};
    }
    view.selection(selection);
    if(currentScreen===get('spellingSettingsScreen')&&selection.mode==='fixed')showFixedStages();
  }
  function setCaseTheoryReturn(fromFixed){
    get('caseTheoryScreen').setAttribute('data-back-target',fromFixed?'spellingSettingsScreen':'spellingScreen');
  }
  const isFixedTheory=()=>get('caseTheoryScreen').getAttribute('data-back-target')==='spellingSettingsScreen';
  function topic(){open('germanScreen');open('spellingScreen');}
  function theory(kind='comma'){topic();setCaseTheoryReturn(false);view.theory(kind);open(kind==='case'?'caseTheoryScreen':'commaTheoryScreen');}
  function settings(origin='spellingScreen',kind=null,options=null){
    setSelection(options||{...selection,kind:kind||selection.kind,mode:'random'});
    setParent(origin);open('spellingSettingsScreen');
  }
  function openFixedSettings(origin){
    settings(origin,'case',{...selection,kind:'case',mode:'fixed'});
  }
  function startFixedTexts(stage){
    start(null,{...selection,kind:'comma'},stage);
  }
  function showFixedStages(){
    view.stages(stage=>{
      if(currentScreen!==get('spellingSettingsScreen')||selection.mode!=='fixed')return;
      germanFixedStages.begin('case',stage,()=>start(null,selection,stage),()=>owns()?state:null);
    });
  }
  function directTasks(kind='comma'){topic();settings('spellingScreen',kind);}
  function render(){view.question(state,choose);}
  function start(items=null,options=selection,stage=null){
    try{guard();if(items&&!owns())return;}catch(_){get('spellingSessionStatus').textContent='Dein aktueller Kontostand ist noch nicht verfügbar. Deine bisherige Runde bleibt erhalten.';return;}
    const questions=items||(stage?rules.fixedQuestions(stage):rules.questions({...options,limit:6,lastId:lastId||statistics().latest?.text},Math.random));
    owner=cloudWorkspace;state=rules.start(questions);state.selection={...options};state.stage=stage;state.id=++sequence;if(!items)roundParent=parent;get('spellingSessionStatus').textContent='';render();open('spellingPracticeScreen');get('spellingText').querySelector('button')?.focus({preventScroll:true});
  }
  function choose(id){if(currentScreen!==get('spellingPracticeScreen')||!owns())return;const result=rules.choose(state,id);if(!result)return;view.decisions(state);view.decision(result);mathNavigation.refresh();}
  function finish(){
    if(currentScreen!==get('spellingPracticeScreen')||!owns())return;const result=rules.finish(state);if(!result)return;
    progress.record(result,{id:state.id,index:state.index});germanFixedStages.mark(state,state.index,result.correct);lastId=result.task.id;view.finished(state);summary();mathNavigation.refresh();get('spellingNextButton').focus({preventScroll:true});
  }
  function next(){
    if(currentScreen!==get('spellingPracticeScreen')||!owns()||!rules.next(state))return;
    if(state.done){germanFixedStages.complete(state);view.result(state);summary();open('spellingResultScreen');return;}render();mathNavigation.refresh();get('spellingText').querySelector('button')?.focus({preventScroll:true});
  }
  function info(){return owns()&&!state.done?{label:(state.selection.kind==='case'?'Groß-/Kleinschreibung':state.selection.kind==='mixed'?'Kommas und Groß-/Kleinschreibung':'Kommasetzung')+' · '+(state.index+1)+'/'+state.questions.length}:null;}
  function resume(){if(!info())return;topic();settings(roundParent,null,state.selection);render();open('spellingPracticeScreen');}
  function resolve(screen){if(![get('spellingPracticeScreen'),get('spellingResultScreen')].includes(screen))return screen;if(!owns())return get('spellingSettingsScreen');if(screen===get('spellingPracticeScreen')&&state.done)return get('spellingResultScreen');return screen;}
  function screenChanged(screen){
    if(screen!==get('caseTheoryScreen'))setCaseTheoryReturn(false);
    if(!spellingScreens.includes(screen))return;summary();if(screen===get('commaTheoryScreen'))view.theory();if(screen===get('caseTheoryScreen'))view.theory('case');if(screen===get('spellingSettingsScreen')){view.selection(selection);if(selection.mode==='fixed')showFixedStages();}if(screen===get('spellingPracticeScreen')&&owns())render();if(screen===get('spellingResultScreen')&&owns())view.result(state);
  }
  function flushProgress(){progress.retry();const data=statistics();view.summary(data);if(data.pending)throw Error('Ein Rechtschreibergebnis wartet noch auf die lokale Sicherung.');}
  function initialize(){
    get('germanSpellingButton').addEventListener('click',()=>open('spellingScreen'));get('spellingCommaTheoryButton').addEventListener('click',()=>theory());get('spellingCaseTheoryButton').addEventListener('click',()=>theory('case'));get('spellingTasksButton').addEventListener('click',()=>settings());get('commaTheoryTasksButton').addEventListener('click',()=>settings('commaTheoryScreen','comma'));
    get('caseTheoryTasksButton').addEventListener('click',()=>isFixedTheory()?goBackOneLevel():settings('caseTheoryScreen','case'));
    get('spellingFixedTheoryButton').addEventListener('click',()=>{
      if(currentScreen!==get('spellingSettingsScreen')||selection.mode!=='fixed')return;
      setCaseTheoryReturn(true);open('caseTheoryScreen');
    });
    for(const id of ['spellingRandomMode','spellingFixedMode']){
      const radio=get(id);
      radio.addEventListener('change',()=>{if(radio.checked){setSelection({...selection,mode:radio.value});mathNavigation.refresh();}});
    }
    for(const[id,kind]of[['spellingCommaOption','comma'],['spellingCaseOption','case'],['spellingBothOption','mixed']])get(id).addEventListener('click',()=>{setSelection({...selection,kind});mathNavigation.refresh();});
    for(const button of get('spellingDifficultyChoices').querySelectorAll('button'))button.addEventListener('click',()=>{setSelection({...selection,level:button.dataset.spellingLevel});mathNavigation.refresh();});
    get('spellingStartButton').addEventListener('click',()=>start());get('spellingFinishButton').addEventListener('click',finish);get('spellingNextButton').addEventListener('click',next);
    get('spellingWrongButton').addEventListener('click',()=>{if(owns()&&state.done&&state.wrong.length)start(state.wrong,state.selection,state.stage);});get('spellingNewButton').addEventListener('click',()=>{if(owns())start(null,state.selection,state.stage);});get('spellingChooseButton').addEventListener('click',()=>owns()&&state.stage?settings(roundParent,null,state.selection):settings());for(const id of['spellingProgressRetry','spellingResultRetry'])get(id).addEventListener('click',()=>{progress.retry();summary();});
    subjectResume.registerGerman({info,resume,matches:screen=>screen===get('spellingPracticeScreen')});
    mathNavigation.addTopicAdapter('spelling',{snapshot:screen=>({parent,...selection,session:state?.id||null,fixedTheory:screen===get('caseTheoryScreen')&&isFixedTheory()}),restore(route,screen){
      if(!spellingScreens.includes(screen))return screen;setParent(route?.parent);setSelection(route);
      setCaseTheoryReturn(screen===get('caseTheoryScreen')&&route?.fixedTheory===true&&selection.mode==='fixed');
      if([get('spellingPracticeScreen'),get('spellingResultScreen')].includes(screen)&&(!owns()||state.id!==route?.session))return get('spellingSettingsScreen');
      screen=resolve(screen);if(screen===get('spellingPracticeScreen'))render();if(screen===get('spellingResultScreen')&&state)view.result(state);if(screen===get('commaTheoryScreen'))view.theory();if(screen===get('caseTheoryScreen'))view.theory('case');return screen;
    }});
    homeSearch.registerProvider('spelling',()=>[
      {id:'german',facets:{content:'subject'},title:'Deutsch',subject:'Deutsch',keywords:'Rechtschreibung Kommasetzung Groß Kleinschreibung',icon:'book',open:()=>open('germanScreen')},
      {id:'spelling',facets:{content:['theory','tasks']},title:'Rechtschreibung',subject:'Deutsch',keywords:'Komma Kommasetzung Satzzeichen Groß Kleinschreibung',icon:'book',open:topic},
      {id:'spelling-commas',facets:{content:'theory'},title:'Kommasetzung',subject:'Deutsch · Rechtschreibung',keywords:'Komma Nebensatz Hauptsatz Relativsatz Aufzählung Infinitivgruppen',icon:'book',open:()=>theory()},
      {id:'spelling-tasks',title:'Komma-Aufgaben',subject:'Deutsch · Rechtschreibung',keywords:'Kommas einsetzen Satzzeichen Aufgaben',icon:'book',open:()=>directTasks()},
      {id:'spelling-case',facets:{content:'theory'},title:'Groß- und Kleinschreibung',subject:'Deutsch · Rechtschreibung',keywords:'Nomen Namen Substantivierung Satzanfang Anrede',icon:'book',open:()=>theory('case')},
      {id:'spelling-case-tasks',title:'Groß-/Kleinschreibung Aufgaben',subject:'Deutsch · Rechtschreibung',keywords:'Wörter groß klein schreiben',icon:'book',open:()=>directTasks('case')},
      {id:'spelling-mixed',title:'Kommas und Groß-/Kleinschreibung',subject:'Deutsch · Rechtschreibung',keywords:'Beides Komma Groß Kleinschreibung gemischte Aufgaben',icon:'book',open:()=>directTasks('mixed')}
    ],{subject:'german',content:'tasks'});
    window.addEventListener('storage',event=>{if(cloudWorkspace.translate(event.key)?.startsWith(codec.prefix))summary();});summary();
  }
  return Object.freeze({initialize,openSettings:settings,openFixedSettings,startFixedTexts,screenChanged,resolve,statistics,flushProgress,session:()=>owns()?state:null});
})();
