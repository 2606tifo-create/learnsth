const abcController=(function(){
 const get=id=>document.getElementById(id),open=id=>openLearningScreen(get(id)),screens=["abcScreen","abcTheoryScreen","abcSettingsScreen","abcPracticeScreen","abcResultScreen"];
 const catalog=createAbcCatalog(),rules=createAbcRules(catalog,createGeometryRules({shapes:[],solids:[],parts:[]})),view=createAbcView(catalog);
 let level="easy",state=null,owner=null,sequence=0,parent="abcScreen",roundParent=null,theoryReady=false;
 function usable(){try{cloudWorkspace.assertCurrent();return cloudCanUseLocalData();}catch(_){return false;}}
 function owns(){if(!state||!owner||!usable()||owner.uid!==cloudWorkspace.uid)return false;try{owner.assertCurrent();return true;}catch(_){return false;}}
 const done=()=>state&&state.index>=state.questions.length;
 function openTasks(origin="abcScreen"){parent=origin==="abcTheoryScreen"?origin:"abcScreen";get("abcSettingsScreen").setAttribute("data-back-target",parent);view.settings(level);open("abcSettingsScreen");}
 function render(){if(owns()){if(done())view.result(state);else view.question(state,choose);}}
 function start(items=null,fixed=null){
  if(!usable()||items&&!owns()){get("abcSetupStatus").textContent="Dein aktueller Kontostand ist noch nicht verfügbar. Die bisherige Runde bleibt erhalten.";return;}
  const selected=items?state.level:fixed?.level||level,questions=items||rules.questions(selected,fixed?()=>fixed.seed:Math.random).slice(0,fixed?.limit??6);
  if(!items&&!fixed&&questions[0].id===state?.questions[Math.min(state.index,state.questions.length-1)]?.id)questions.push(questions.shift());
  owner=cloudWorkspace;state=rules.start(questions);state.id=++sequence;state.level=selected;level=selected;if(!items)roundParent=parent;render();open("abcPracticeScreen");mathNavigation.refresh();get("abcQuestionTitle").focus({preventScroll:true});
 }
 function active(roundId,questionId){return currentScreen===get("abcPracticeScreen")&&owns()&&!done()&&!state.checked&&state.id===roundId&&state.questions[state.index].id===questionId;}
 function focusChoice(){const next=Array.from(get("abcWords").children).find(b=>!b.disabled);(next||get("abcSubmitButton")).focus({preventScroll:true});}
 function choose(word,remove,roundId,questionId){
  if(!active(roundId,questionId)||!state.questions[state.index].words.includes(word))return;
  if(remove)state.order=state.order.filter(value=>value!==word);else if(!state.order.includes(word))state.order.push(word);
  render();mathNavigation.refresh();subjectResume.refresh();focusChoice();
 }
 function clear(){if(!owns()||!active(state.id,state.questions[state.index]?.id))return;state.order=[];render();mathNavigation.refresh();focusChoice();}
 function submit(){
  if(!owns()||!active(state.id,state.questions[state.index]?.id))return;const result=rules.answer(state,state.order);if(!result)return;
  if(result.status==="invalid"){get("abcStatus").textContent=result.message;return;}germanFixedStages.mark(state,state.index,result.kind==="correct");render();mathNavigation.refresh();subjectResume.refresh();get("abcNextButton").focus({preventScroll:true});
 }
 function next(){if(currentScreen!==get("abcPracticeScreen")||!owns()||!rules.next(state))return;render();if(done()){germanFixedStages.complete(state);open("abcResultScreen");}else{mathNavigation.refresh();get("abcQuestionTitle").focus({preventScroll:true});}subjectResume.refresh();}
 function info(){return owns()&&!done()?{label:"ABC · "+catalog.levels[state.level]+" · "+(state.index+1)+"/"+state.questions.length}:null;}
 function resume(){if(!info())return;level=state.level;open("germanScreen");open("abcScreen");openTasks(roundParent);render();open("abcPracticeScreen");}
 function resolve(screen){
  if(!screens.includes(screen.id))return screen;
  if(["abcPracticeScreen","abcResultScreen"].includes(screen.id)){if(!owns()){get("abcWords").replaceChildren();get("abcOrder").replaceChildren();return get("abcSettingsScreen");}render();return get(done()?"abcResultScreen":"abcPracticeScreen");}
  if(screen.id==="abcSettingsScreen")view.settings(level);if(screen.id==="abcTheoryScreen"&&!theoryReady){view.theory();theoryReady=true;}return screen;
 }
 function initialize(){
  get("germanAbcButton").addEventListener("click",()=>open("abcScreen"));get("abcTasksButton").addEventListener("click",()=>openTasks());get("abcTheoryButton").addEventListener("click",()=>open("abcTheoryScreen"));get("abcTheoryTasksButton").addEventListener("click",()=>openTasks("abcTheoryScreen"));
  for(const key of Object.keys(catalog.levels))get("abcLevel-"+key).addEventListener("click",()=>{level=key;view.settings(level);mathNavigation.refresh();});
  get("abcStartButton").addEventListener("click",()=>start());get("abcSubmitButton").addEventListener("click",submit);get("abcClearButton").addEventListener("click",clear);get("abcNextButton").addEventListener("click",next);
  get("abcWrongButton").addEventListener("click",()=>{if(owns()&&done()&&state.wrong.length)start(state.wrong);});get("abcAgainButton").addEventListener("click",()=>{if(owns()&&done())start(state.questions);});get("abcChooseButton").addEventListener("click",()=>openTasks());
  subjectResume.registerTopic("german","abc",{info,resume,matches:screen=>screen===get("abcPracticeScreen")&&owns()});
  homeSearch.registerProvider("abc",()=>[{id:"abc",title:"ABC und alphabetische Reihenfolge",subject:"Deutsch · Aufgaben",keywords:"Alphabet Wörter ordnen sortieren Buchstaben",icon:"book",open:()=>{open("germanScreen");open("abcScreen");openTasks();}}],{subject:"german",content:"tasks"});
  mathNavigation.addTopicAdapter("abc",{snapshot:()=>({parent,level,session:state?.id||null}),restore(route,screen){if(!screens.includes(screen.id))return screen;parent=route?.parent==="abcTheoryScreen"?route.parent:"abcScreen";get("abcSettingsScreen").setAttribute("data-back-target",parent);if(Object.hasOwn(catalog.levels,route?.level))level=route.level;if(["abcPracticeScreen","abcResultScreen"].includes(screen.id)&&(!owns()||state.id!==route?.session))return get("abcSettingsScreen");return resolve(screen);}});
  view.settings(level);
 }
 return Object.freeze({initialize,resolve,openTasks,start,startFixed:(level,seed,limit)=>start(null,{level,seed,limit}),session:()=>owns()?state:null});
})();
