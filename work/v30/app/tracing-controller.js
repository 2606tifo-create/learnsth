const tracingController=(()=>{
  const catalog=createTracingCatalog(),rules=createTracingRules(catalog),view=createTracingView(catalog,rules),get=id=>document.getElementById(id),open=id=>openLearningScreen(get(id));
  const screens=["tracingSettingsScreen","tracingPracticeScreen","tracingResultScreen"],records={letters:{selected:new Set(),state:null,owner:null},clefs:{selected:new Set(),state:null,owner:null}};
  const guide=createTracingGuideRules();
  let mode="letters",sequence=0,letterRepetitions=rules.defaultRepetitions;
  function completed(state,index){return guide.resume(guide.prepare(rules.entry(state.ids[state.index]).strokes),state.boards[index]).done&&rules.evaluate(state.ids[state.index],state.boards[index]).correct;}
  function activeBoard(state){return state.boards.findIndex((_,index)=>!completed(state,index));}
  const parent=()=>mode==="letters"?"abcScreen":"musicScreen";
  function usable(){try{cloudWorkspace.assertCurrent();return cloudCanUseLocalData();}catch(_){return false;}}
  function owns(key=mode){const row=records[key];if(!row?.state||!row.owner||!usable()||row.owner.uid!==cloudWorkspace.uid)return false;try{row.owner.assertCurrent();return true;}catch(_){return false;}}
  function active(id,serial){const state=records[mode].state;return currentScreen===get("tracingPracticeScreen")&&owns()&&!state.finished&&!state.checked&&state.id===id&&state.serial===serial;}
  function selection(){view.cancel();view.cancelSelection();get("tracingBoards").replaceChildren();get("tracingSetupStatus").textContent="";get("tracingSettingsScreen").setAttribute("data-back-target",parent());view.selection(mode,records[mode].selected,select);get("tracingRepetitions").value=String(letterRepetitions);}
  function openSettings(key=mode){if(!Object.hasOwn(records,key))return;mode=key;view.cancel();selection();open("tracingSettingsScreen");}
  function select(id,checked,refresh=true){if(!catalog.some(e=>e.mode===mode&&e.id===id))return;const set=records[mode].selected;if(checked)set.add(id);else set.delete(id);view.selectionStatus(set.size);if(refresh)mathNavigation.refresh();}
  function render(focus=null){if(!owns())return;const state=records[mode].state;if(state.finished)view.result(state);else view.practice(state,{canDraw:active,stroke,edit},focus);}
  function start(){if(!usable()){get("tracingSetupStatus").textContent="Dein Kontostand ist noch nicht verfügbar.";return;}const row=records[mode];if(!row.selected.size)return;const ids=catalog.filter(e=>e.mode===mode&&row.selected.has(e.id)).map(e=>e.id);row.owner=cloudWorkspace;row.state=rules.start(mode,ids,mode==="letters"?letterRepetitions:undefined);row.state.id=++sequence;render();view.status("");open("tracingPracticeScreen");get("tracingPracticeTitle").focus({preventScroll:true});}
  function startFixedLetters(ids){
    if(!usable())return;
    const row=records.letters;
    mode="letters";row.owner=cloudWorkspace;row.state=rules.start(mode,ids,1);row.state.id=++sequence;row.state.fixedAssessment=true;
    render();open("tracingPracticeScreen");get("tracingPracticeTitle").focus({preventScroll:true});
  }
  function stroke(index,points,id,serial){
    if(!active(id,serial)||!Number.isInteger(index))return;const state=records[mode].state;if(index<0||index>=state.boards.length||index!==activeBoard(state))return;
    try{rules.validate([...state.boards[index],points]);}catch(error){view.status(error.message);return;}
    state.boards[index].push(points.map(p=>p.slice()));state.results=null;
    if(activeBoard(state)===-1){germanFixedStages.mark(state,state.index,true);state.checked=true;state.complete++;next();return;}
    render(activeBoard(state));view.status("");mathNavigation.refresh();subjectResume.refresh();
  }
  function edit(index,clear,id,serial){if(!active(id,serial)||!Number.isInteger(index)||index<0||index>2)return;const state=records[mode].state;if(index!==activeBoard(state))return;if(clear)state.boards[index]=[];else state.boards[index].pop();state.results=null;render(index);view.status("");mathNavigation.refresh();}
  function check(){
    const state=records[mode].state;if(!state||!active(state.id,state.serial))return;view.cancel();state.results=state.boards.map(board=>rules.evaluate(state.ids[state.index],board));
    const correct=state.results.every(result=>result.correct)&&activeBoard(state)===-1;
    if(correct||state.fixedAssessment&&state.boards.some(lines=>lines.length)){
      germanFixedStages.mark(state,state.index,correct);
      state.checked=true;if(correct)state.complete++;next();return;
    }
    render();view.status("Noch einmal versuchen: Ziehe die grauen Linien vollständig nach.");mathNavigation.refresh();
  }
  function next(){const state=records[mode].state;if(currentScreen!==get("tracingPracticeScreen")||!owns()||!state.checked||state.finished)return;if(state.index+1===state.ids.length){state.finished=true;germanFixedStages.complete(state);render();open("tracingResultScreen");}else{state.index++;state.serial++;state.boards=state.boards.map(()=>[]);state.results=null;state.checked=false;render(0);view.status("");mathNavigation.refresh();}subjectResume.refresh();}
  function finish(){if(currentScreen!==get("tracingPracticeScreen")||!owns())return;view.cancel();records[mode].state.finished=true;render();open("tracingResultScreen");subjectResume.refresh();}
  function info(key){const state=records[key].state;return owns(key)&&!state.finished?{label:(key==="letters"?"Buchstaben":"Schlüssel")+" nachzeichnen · "+rules.entry(state.ids[state.index]).label}:null;}
  function resume(key){if(!info(key))return;mode=key;if(key==="letters"){open("germanScreen");open("abcScreen");}else open("musicScreen");selection();open("tracingSettingsScreen");render();open("tracingPracticeScreen");}
  function resolve(screen){
    if(!screens.includes(screen.id))return screen;
    if(screen.id==="tracingSettingsScreen"){selection();return screen;}
    if(!owns()){view.cancel();get("tracingBoards").replaceChildren();get("tracingStatus").textContent="";selection();return get("tracingSettingsScreen");}
    render();return get(records[mode].state.finished?"tracingResultScreen":"tracingPracticeScreen");
  }
  function initialize(){
    view.initializeSelection(select,()=>mathNavigation.refresh());
    get("tracingRepetitions").addEventListener("change",event=>{
      if(mode!=="letters"||currentScreen!==get("tracingSettingsScreen"))return;
      const count=Number(event.target.value);
      if(rules.validRepetitions(count))letterRepetitions=count;
      event.target.value=String(letterRepetitions);mathNavigation.refresh();
    });
    window.addEventListener("blur",view.cancel);document.addEventListener("visibilitychange",()=>{if(document.visibilityState!=="visible")view.cancel();});
    get("musicTraceButton").addEventListener("click",()=>openSettings("clefs"));get("abcTraceButton").addEventListener("click",()=>openSettings("letters"));
    for(const size of ["upper","lower"])get(size==="upper"?"tracingUpperButton":"tracingLowerButton").addEventListener("click",()=>{if(mode!=="letters")return;const ids=catalog.filter(e=>e.mode==="letters"&&e.size===size).map(e=>e.id),set=records[mode].selected,all=ids.every(id=>set.has(id));ids.forEach(id=>all?set.delete(id):set.add(id));selection();mathNavigation.refresh();});
    get("tracingClearSelection").addEventListener("click",()=>{records[mode].selected.clear();selection();mathNavigation.refresh();});
    get("tracingStartButton").addEventListener("click",start);get("tracingCheckButton").addEventListener("click",check);get("tracingNextButton").addEventListener("click",next);get("tracingFinishButton").addEventListener("click",finish);get("tracingChooseButton").addEventListener("click",()=>openSettings());
    for(const [key,subject,id]of [["letters","german","letter-tracing"],["clefs","music","clef-tracing"]])subjectResume.registerTopic(subject,id,{info:()=>info(key),resume:()=>resume(key),matches:screen=>screen===get("tracingPracticeScreen")&&mode===key&&owns(key)});
    mathNavigation.addTopicAdapter("tracing",{snapshot:()=>({mode,selection:Array.from(records[mode].selected),letterRepetitions,session:records[mode].state?.id||null}),restore(route,screen){
      if(!screens.includes(screen.id))return screen;if(!Object.hasOwn(records,route?.mode))return get("tracingSettingsScreen");mode=route.mode;
      if(mode==="letters"&&rules.validRepetitions(route.letterRepetitions))letterRepetitions=route.letterRepetitions;
      if(Array.isArray(route.selection)&&route.selection.length<=60&&route.selection.every(id=>catalog.some(e=>e.id===id&&e.mode===mode)))records[mode].selected=new Set(route.selection);
      if(screen.id!=="tracingSettingsScreen"&&(!owns()||records[mode].state.id!==route.session)){selection();return get("tracingSettingsScreen");}return resolve(screen);
    }});
    homeSearch.registerProvider("tracing",()=>[{id:"trace-letters",facets:{subject:"german"},title:"Buchstaben nachzeichnen",subject:"Deutsch · ABC",keywords:"Schreiben große kleine Buchstaben Druckbuchstaben Finger",icon:"book",open:()=>{open("germanScreen");open("abcScreen");openSettings("letters");}},{id:"trace-clefs",facets:{subject:"music"},title:"Notenschlüssel nachzeichnen",subject:"Musik",keywords:"Bassschlüssel Violinschlüssel schreiben Finger Notenlinien",icon:"book",open:()=>{open("musicScreen");openSettings("clefs");}}],{content:"tasks"});
  }
  return Object.freeze({initialize,openSettings,startFixedLetters,resolve,screenChanged:screen=>{const active=screen===get("tracingPracticeScreen");document.body.classList.toggle("tracing-practice-active",active);if(!active)view.cancel();if(screen!==get("tracingSettingsScreen"))view.cancelSelection();},session:(key=mode)=>owns(key)?records[key].state:null});
})();
