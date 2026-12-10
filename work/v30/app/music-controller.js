const musicSettingsSteps=Object.freeze(["musicSettingsScreen","musicNamingSettingsScreen","musicInputSettingsScreen","musicAccidentalSettingsScreen","musicLevelSettingsScreen"]);
const musicScreens=["musicScreen","musicNotesScreen","musicTheoryScreen",...musicSettingsSteps,"musicPracticeScreen","musicResultScreen"].map(id=>document.getElementById(id));
const musicController=(()=>{
  const get=id=>document.getElementById(id),open=id=>openLearningScreen(get(id));
  const rounds=createGeometryRules({shapes:[],solids:[],parts:[]}),music=createMusicRules(rounds),rules=createMusicPracticeRules(music,rounds),figure=createMusicFigure(document),view=createMusicView(figure,rules);
  const theoryCatalog=createMusicTheoryCatalog();let theoryReady=false,pianoLabels=true;
  let config={clef:null,level:null,naming:"german",input:"names",sharps:false,flats:false},state=null,owner=null,sequence=0,parent="musicNotesScreen",roundParent=null;
  // Compatibility hook for the navigation adapter; setup is one page again.
  function preserveSetupBack(){}
  function usable(){try{cloudWorkspace.assertCurrent();return cloudCanUseLocalData();}catch(_){return false;}}
  function owns(){if(!state||!owner||!usable()||owner.uid!==cloudWorkspace.uid)return false;try{owner.assertCurrent();return true;}catch(_){return false;}}
  function canAnswer(id,serial){return currentScreen===get("musicPracticeScreen")&&owns()&&!state.finished&&state.id===id&&state.serial===serial;}
  function render(flash=false){if(owns()){if(state.finished)view.result(state);else view.question(state,answer,flash,pianoLabels,canAnswer);}}
  function setParent(value){parent=["musicScreen","musicTasksHubScreen","musicNotesScreen","musicTheoryScreen"].includes(value)?value:"musicNotesScreen";get("musicSettingsScreen").setAttribute("data-back-target",parent);}
  function openTasks(origin="musicNotesScreen"){setParent(origin);view.settings(config,pianoLabels);get("musicSessionStatus").textContent="";open("musicSettingsScreen");}
  function start(repeat=null){
    if(!usable()||!config.clef||!config.level||repeat&&!owns()){get("musicSessionStatus").textContent="Bitte Schlüssel und Schwierigkeit auswählen. Dein aktueller Kontostand muss verfügbar sein.";return;}
    const selected=repeat?state.config:config,ids=repeat?repeat.map(q=>q.id):null;
    const next=rules.start(selected,Math.random,ids);owner=cloudWorkspace;state=next;state.id=++sequence;config={...state.config};
    if(!repeat)roundParent=parent;
    render();open("musicPracticeScreen");mathNavigation.refresh();get("musicQuestionTitle").focus({preventScroll:true});
  }
  function answer(value,roundId,serial){
    if(!canAnswer(roundId,serial))return;
    const group=get(state.config.input==="piano"?"musicPiano":"musicAnswers"),chosen=Array.from(group.querySelectorAll("button")).find(button=>state.config.input==="piano"?"pitch:"+button.dataset.pitch===value:button.dataset.note===value),pitch=chosen?.dataset.pitch;
    const result=rules.answer(state,value,serial);if(result===null)return;
    render(result===true);mathNavigation.refresh();subjectResume.refresh();
    const target=Array.from(group.querySelectorAll("button")).find(button=>button.dataset.pitch===pitch&&!button.disabled)||Array.from(group.querySelectorAll("button")).find(button=>!button.disabled);target?.focus({preventScroll:true});
  }
  function finish(){if(currentScreen!==get("musicPracticeScreen")||!owns()||!rules.finish(state))return;render();open("musicResultScreen");subjectResume.refresh();}
  function info(){return owns()&&!state.finished?{label:"Noten lesen · "+view.clefName(state.config.clef)+" · "+state.correct+" richtig"}:null;}
  function resume(){if(!info())return;config={...state.config};open("musicScreen");if(roundParent&&roundParent!=="musicScreen")open(roundParent);openTasks(roundParent);render();open("musicPracticeScreen");}
  function resolve(screen){
    if(!musicScreens.includes(screen))return screen;
    if([get("musicPracticeScreen"),get("musicResultScreen")].includes(screen)){
      if(!owns()){view.settings(config,pianoLabels);return get("musicSettingsScreen");}
      render();return get(state.finished?"musicResultScreen":"musicPracticeScreen");
    }
    if(musicSettingsSteps.includes(screen.id)){screen=get("musicSettingsScreen");view.settings(config,pianoLabels);}
    if(screen===get("musicTheoryScreen")&&!theoryReady){view.theory(theoryCatalog,music);theoryReady=true;}
    return screen;
  }
  function restoreConfig(value){
    if(!value||![null,"treble","bass","mixed"].includes(value.clef)||![null,"easy","medium","hard"].includes(value.level))return;
    try{config={...rules.config({...value,clef:value.clef||"treble",level:value.level||"easy"}),clef:value.clef,level:value.level};}catch(_){}
  }
  function initialize(){
    get("musicSubjectButton").addEventListener("click",()=>open("musicScreen"));get("musicNotesButton").addEventListener("click",()=>open("musicNotesScreen"));
    get("musicTasksButton").addEventListener("click",()=>openTasks());get("musicTheoryButton").addEventListener("click",()=>open("musicTheoryScreen"));get("musicTheoryTasksButton").addEventListener("click",()=>openTasks("musicTheoryScreen"));
    get("musicClefChoices").querySelectorAll("button").forEach(button=>{
      const symbol=figure.clef(button.dataset.musicClef);symbol.setAttribute("aria-hidden","true");button.replaceChildren(symbol,...Array.from(button.children));
      button.addEventListener("click",()=>{const active=new Set(config.clef==="mixed"?["treble","bass"]:config.clef?[config.clef]:[]);const key=button.dataset.musicClef;if(active.has(key))active.delete(key);else active.add(key);config.clef=active.size===2?"mixed":Array.from(active)[0]||null;view.settings(config,pianoLabels);mathNavigation.refresh();});
    });
    get("musicLevelChoices").querySelectorAll("button").forEach(button=>button.addEventListener("click",()=>{config.level=button.dataset.musicLevel;view.settings(config,pianoLabels);mathNavigation.refresh();}));
    for(const field of ["naming","input"])get(field==="naming"?"musicNamingChoices":"musicInputChoices").querySelectorAll("button").forEach(button=>button.addEventListener("click",()=>{config[field]=button.dataset[field==="naming"?"musicNaming":"musicInput"];view.settings(config,pianoLabels);mathNavigation.refresh();}));
    get("musicPianoLabels").addEventListener("change",()=>{pianoLabels=get("musicPianoLabels").checked;view.settings(config,pianoLabels);mathNavigation.refresh();});
    window.addEventListener("blur",view.releaseKeys);document.addEventListener("visibilitychange",()=>{if(document.visibilityState!=="visible")view.releaseKeys();});
    for(const [id,field]of [["musicSharps","sharps"],["musicFlats","flats"]])get(id).addEventListener("change",()=>{config[field]=get(id).checked;mathNavigation.refresh();});
    get("musicStartButton").addEventListener("click",()=>{if(currentScreen.id==="musicSettingsScreen")start();});get("musicFinishButton").addEventListener("click",finish);
    get("musicWrongButton").addEventListener("click",()=>{if(owns()&&state.finished&&state.wrong.length)start(state.wrong);});get("musicAgainButton").addEventListener("click",()=>{if(owns()&&state.finished)start(state.questions);});get("musicChooseButton").addEventListener("click",()=>openTasks(roundParent));
    subjectResume.registerTopic("music","music-notes",{info,resume,matches:screen=>screen===get("musicPracticeScreen")&&owns()});
    homeSearch.registerProvider("music",()=>[{id:"music",facets:{content:"subject"},title:"Musik",subject:"Nebenfach",keywords:"Noten Bassschlüssel Violinschlüssel",icon:"book",open:()=>open("musicScreen")},{id:"music-notes",title:"Noten lesen",subject:"Musik · Aufgaben",keywords:"Bassschlüssel Violinschlüssel Notensystem Hilfslinien Klavier",icon:"book",open:()=>{open("musicScreen");openTasks("musicScreen");}}],{subject:"music",content:"tasks"});
    mathNavigation.addTopicAdapter("music",{snapshot:()=>({parent,session:state?.id||null,config:{...config},pianoLabels}),restore(route,screen){if(!musicScreens.includes(screen))return screen;setParent(route?.parent);if(typeof route?.pianoLabels==="boolean")pianoLabels=route.pianoLabels;restoreConfig(route?.config);if([get("musicPracticeScreen"),get("musicResultScreen")].includes(screen)&&(!owns()||state.id!==route?.session))return get("musicSettingsScreen");return resolve(screen);}});
    view.settings(config,pianoLabels);
  }
  function screenChanged(screen){const active=screen===get("musicPracticeScreen");document.body.classList.toggle("music-practice-active",active);if(!active)view.clearFeedback();}
  return Object.freeze({initialize,openTasks,start,resolve,screenChanged,preserveSetupBack,session:()=>owns()?state:null});
})();
