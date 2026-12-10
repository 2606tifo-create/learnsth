const styleController=(function(){
 const get=id=>document.getElementById(id),open=id=>openLearningScreen(get(id)),screens=["styleScreen","styleTheoryScreen","styleSettingsScreen","stylePracticeScreen","styleResultScreen"];
 const catalog=createStyleCatalog(),rules=createStyleRules(catalog,createGeometryRules({shapes:[],solids:[],parts:[]})),view=createStyleView(catalog);
 let config={mode:"recognize",level:"easy"},state=null,owner=null,sequence=0,parent="styleScreen",roundParent=null,theoryReady=false;
 let advanceTimer=null,advanceTicket=0;
 function cancelAdvance(){if(advanceTimer!==null)clearTimeout(advanceTimer);advanceTimer=null;advanceTicket++;}
 function queueAdvance(){
  cancelAdvance();if(currentScreen!==get("stylePracticeScreen")||!owns()||!state.checked||state.config.mode!=="recognize")return;
  const ticket=advanceTicket,round=state.id,index=state.index,question=state.questions[index]?.id;
  advanceTimer=setTimeout(()=>{
   if(ticket!==advanceTicket)return;advanceTimer=null;
   if(currentScreen===get("stylePracticeScreen")&&owns()&&state.id===round&&state.index===index&&state.questions[index]?.id===question&&state.checked&&state.config.mode==="recognize")next();
  },900);
 }
 function usable(){try{cloudWorkspace.assertCurrent();return cloudCanUseLocalData();}catch(_){return false;}}
 function owns(){if(!state||!owner||!usable()||owner.uid!==cloudWorkspace.uid)return false;try{owner.assertCurrent();return true;}catch(_){return false;}}
 const done=()=>state&&state.index>=state.questions.length;
 function valid(value){return value&&Object.hasOwn(catalog.modes,value.mode)&&Object.hasOwn(catalog.levels,value.level);}
 function openTasks(origin="styleScreen"){parent=origin==="styleTheoryScreen"?origin:"styleScreen";get("styleSettingsScreen").setAttribute("data-back-target",parent);view.settings(config);open("styleSettingsScreen");}
 function render(){if(owns()){if(done())view.result(state);else view.question(state,answer);}}
 function start(items=null,fixedConfig=null){
  if(!usable()||items&&!owns()){get("styleSetupStatus").textContent="Dein aktueller Kontostand ist noch nicht verfügbar. Die bisherige Runde bleibt erhalten.";return;}
  cancelAdvance();const frozen=items?state.config:fixedConfig?{mode:"recognize",level:fixedConfig.level}:{...config};
  const questions=items||rules.questions(frozen.mode,frozen.level,fixedConfig?()=>fixedConfig.seed:Math.random).slice(0,fixedConfig?.limit??12);
  owner=cloudWorkspace;state=rules.start(questions);state.id=++sequence;state.config=Object.freeze({...frozen});state.draft="";config={...frozen};if(!items)roundParent=parent;render();open("stylePracticeScreen");mathNavigation.refresh();get("styleQuestionTitle").focus({preventScroll:true});
 }
 function answer(value,roundId,questionId){
  if(currentScreen!==get("stylePracticeScreen")||!owns()||state.id!==roundId||state.questions[state.index]?.id!==questionId)return;
  const result=rules.answer(state,value);if(!result)return;if(result.status==="invalid"){get("styleStatus").textContent=result.message;return;}
  germanFixedStages.mark(state,state.index,result.kind==="correct");
  render();mathNavigation.refresh();subjectResume.refresh();
  if(state.config.mode==="recognize"){queueAdvance();get("styleFeedback").setAttribute("tabindex","-1");get("styleFeedback").focus({preventScroll:true});}else get("styleNextButton").focus({preventScroll:true});
 }
 function submit(){if(currentScreen!==get("stylePracticeScreen")||!owns()||state.config.mode!=="rewrite")return;answer(state.draft,state.id,state.questions[state.index]?.id);}
 function next(){if(currentScreen!==get("stylePracticeScreen")||!owns()||!rules.next(state))return;cancelAdvance();state.draft="";render();if(done()){germanFixedStages.complete(state);open("styleResultScreen");}else{mathNavigation.refresh();get("styleQuestionTitle").focus({preventScroll:true});}subjectResume.refresh();}
 function screenChanged(screen){if(screen===get("stylePracticeScreen"))queueAdvance();else cancelAdvance();}
 function info(){return owns()&&!done()?{label:catalog.modes[state.config.mode]+" · "+catalog.levels[state.config.level]+" · "+(state.index+1)+"/"+state.questions.length}:null;}
 function resume(){if(!info())return;config={...state.config};open("germanScreen");open("styleScreen");openTasks(roundParent);render();open("stylePracticeScreen");}
 function resolve(screen){
  if(!screens.includes(screen.id))return screen;
  if(["stylePracticeScreen","styleResultScreen"].includes(screen.id)){if(!owns()){get("styleInput").value="";view.settings(config);return get("styleSettingsScreen");}render();return get(done()?"styleResultScreen":"stylePracticeScreen");}
  if(screen.id==="styleSettingsScreen")view.settings(config);if(screen.id==="styleTheoryScreen"&&!theoryReady){view.theory(createStyleTheoryCatalog(catalog));theoryReady=true;}return screen;
 }
 function initialize(){
  get("germanStyleButton").addEventListener("click",()=>open("styleScreen"));get("styleTasksButton").addEventListener("click",()=>openTasks());get("styleTheoryButton").addEventListener("click",()=>open("styleTheoryScreen"));get("styleTheoryTasksButton").addEventListener("click",()=>openTasks("styleTheoryScreen"));
  for(const [kind,values] of [["Mode",catalog.modes],["Level",catalog.levels]])for(const key of Object.keys(values))get("style"+kind+"-"+key).addEventListener("click",()=>{config={...config,[kind==="Mode"?"mode":"level"]:key};view.settings(config);mathNavigation.refresh();});
  get("styleStartButton").addEventListener("click",()=>start());get("styleSubmitButton").addEventListener("click",submit);get("styleNextButton").addEventListener("click",()=>{if(owns()&&state.config.mode==="rewrite")next();});
  get("styleInput").addEventListener("input",()=>{if(currentScreen===get("stylePracticeScreen")&&owns()&&!state.checked)state.draft=get("styleInput").value.slice(0,2000);else get("styleInput").value=owns()?state.draft:"";});
  get("styleInput").addEventListener("keydown",event=>{if(event.key!=="Enter"||event.shiftKey||!owns()||state.config.mode!=="rewrite"||currentScreen!==get("stylePracticeScreen"))return;event.preventDefault();if(event.repeat||event.isComposing||event.keyCode===229)return;if(state.checked)next();else submit();});
  for(const [id,field] of [["styleWrongButton","wrong"],["styleUncertainButton","uncertain"],["styleAgainButton","questions"]])get(id).addEventListener("click",()=>{if(owns()&&done()&&state[field].length)start(state[field]);});get("styleChooseButton").addEventListener("click",()=>openTasks());
  subjectResume.registerTopic("german","styles",{info,resume,matches:screen=>screen===get("stylePracticeScreen")&&owns()});
  homeSearch.registerProvider("styles",()=>[{id:"styles",title:"Nominalstil und Verbalstil",subject:"Deutsch · Aufgaben",keywords:"Stil erkennen Sätze umschreiben nominalisieren",icon:"book",open:()=>{open("germanScreen");open("styleScreen");openTasks();}}],{subject:"german",content:"tasks"});
  mathNavigation.addTopicAdapter("styles",{snapshot:()=>({parent,session:state?.id||null,config:{...config}}),restore(route,screen){if(!screens.includes(screen.id))return screen;parent=route?.parent==="styleTheoryScreen"?route.parent:"styleScreen";get("styleSettingsScreen").setAttribute("data-back-target",parent);if(valid(route?.config))config={...route.config};if(["stylePracticeScreen","styleResultScreen"].includes(screen.id)&&(!owns()||state.id!==route?.session))return get("styleSettingsScreen");return resolve(screen);}});
  view.settings(config);
 }
 return Object.freeze({initialize,resolve,openTasks,start,startFixed:(level,seed,limit)=>start(null,{level,seed,limit}),screenChanged,session:()=>owns()?state:null});
})();
