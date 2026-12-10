const wordClassScreens=["wordClassScreen","wordClassTheoryScreen","wordClassSettingsScreen","wordClassPracticeScreen","wordClassResultScreen"].map(id=>document.getElementById(id));
const wordClassController=(function(){
  const get=id=>document.getElementById(id),open=id=>openLearningScreen(get(id)),catalog=createWordClassCatalog();
  const rules=createWordClassRules(catalog,createGeometryRules({shapes:[],solids:[],parts:[]})),view=createWordClassView(catalog,rules);
  const theoryCatalog=createWordClassTheoryCatalog(catalog);let theoryReady=false;
  let config=rules.settings(),state=null,owner=null,sequence=0,parent="wordClassScreen",roundParent=null;
  function usable(){try{cloudWorkspace.assertCurrent();return cloudCanUseLocalData();}catch(_){return false;}}
  function owns(){if(!state||!owner||!usable()||owner.uid!==cloudWorkspace.uid)return false;try{owner.assertCurrent();return true;}catch(_){return false;}}
  const done=()=>state&&state.index>=state.questions.length;
  function setParent(value){parent=["wordClassScreen","wordClassTheoryScreen"].includes(value)?value:"wordClassScreen";get("wordClassSettingsScreen").setAttribute("data-back-target",parent);}
  function openTasks(origin="wordClassScreen"){setParent(origin);view.settings(config);get("wordClassStatus").textContent="";open("wordClassSettingsScreen");}
  function render(){if(owns()){if(done())view.result(state);else view.question(state,answer);}}
  function start(items=null,fixed=null){
    if(!usable()||items&&!owns()){get("wordClassStatus").textContent="Dein aktueller Kontostand ist noch nicht verfügbar. Die alte Runde bleibt erhalten.";return;}
    const selected=items?state.config:rules.settings(fixed||config);
    const questions=items||rules.questions(selected,fixed?()=>fixed.seed:Math.random).slice(0,fixed?.limit??12);
    if(!questions.length){view.settings(config);return;}
    const previous=state?.questions[Math.min(state.index,state.questions.length-1)]?.id;
    if(!items&&!fixed&&questions[0]?.id===previous&&questions.length>1)questions.push(questions.shift());
    config=rules.settings(selected);owner=cloudWorkspace;state=rules.start(questions);state.id=++sequence;
    if(!items)roundParent=parent;
    state.config=Object.freeze({format:config.format,categories:Object.freeze(config.categories.slice())});
    render();open("wordClassPracticeScreen");mathNavigation.refresh();get("wordClassQuestionTitle").focus({preventScroll:true});
  }
  function answer(value,roundId,questionId){
    if(currentScreen!==get("wordClassPracticeScreen")||!owns()||state.id!==roundId||state.questions[state.index]?.id!==questionId||!rules.answer(state,value))return;
    germanFixedStages.mark(state,state.index,value===state.questions[state.index].answer);
    render();mathNavigation.refresh();subjectResume.refresh();get("wordClassNextButton").focus({preventScroll:true});
  }
  function next(){
    if(currentScreen!==get("wordClassPracticeScreen")||!owns()||!rules.next(state))return;
    render();if(done()){germanFixedStages.complete(state);open("wordClassResultScreen");}else{mathNavigation.refresh();get("wordClassQuestionTitle").focus({preventScroll:true});}subjectResume.refresh();
  }
  function info(){return owns()&&!done()?{label:"Wortarten · "+(state.config.format==="word"?"Einzelne Wörter":"Wörter im Satz")+" · "+(state.index+1)+"/"+state.questions.length}:null;}
  function resume(){if(!info())return;config=rules.settings(state.config);open("germanScreen");open("wordClassScreen");openTasks(roundParent);render();open("wordClassPracticeScreen");}
  function resolve(screen){
    if(!wordClassScreens.includes(screen))return screen;
    if([get("wordClassPracticeScreen"),get("wordClassResultScreen")].includes(screen)){if(!owns()){view.settings(config);return get("wordClassSettingsScreen");}render();return done()?get("wordClassResultScreen"):get("wordClassPracticeScreen");}
    if(screen===get("wordClassSettingsScreen"))view.settings(config);
    if(screen===get("wordClassTheoryScreen")&&!theoryReady){view.theory(theoryCatalog);theoryReady=true;}return screen;
  }
  function initialize(){
    view.initialize((category,checked)=>{const chosen=new Set(config.categories);if(checked)chosen.add(category);else chosen.delete(category);config=rules.settings({...config,categories:[...chosen]});view.settings(config);mathNavigation.refresh();},format=>{config=rules.settings({...config,format});view.settings(config);mathNavigation.refresh();});
    get("germanWordClassesButton").addEventListener("click",()=>open("wordClassScreen"));get("wordClassTasksButton").addEventListener("click",()=>openTasks());
    get("wordClassTheoryButton").addEventListener("click",()=>open("wordClassTheoryScreen"));get("wordClassTheoryTasksButton").addEventListener("click",()=>openTasks("wordClassTheoryScreen"));
    get("wordClassStartButton").addEventListener("click",()=>start());get("wordClassNextButton").addEventListener("click",next);
    get("wordClassWrongButton").addEventListener("click",()=>{if(owns()&&done()&&state.wrong.length)start(state.wrong);});get("wordClassAgainButton").addEventListener("click",()=>{if(owns()&&done())start(state.questions);});get("wordClassChooseButton").addEventListener("click",()=>openTasks());
    subjectResume.registerTopic("german","word-classes",{info,resume,matches:screen=>screen===get("wordClassPracticeScreen")&&owns()});
    homeSearch.registerProvider("word-classes",()=>[{id:"word-classes",title:"Wortarten erkennen",subject:"Deutsch · Aufgaben",keywords:"Präposition Artikel Pronomen Adjektivattribut Wortarten Satz",icon:"book",open:()=>{open("germanScreen");open("wordClassScreen");openTasks();}}],{subject:"german",content:"tasks"});
    mathNavigation.addTopicAdapter("word-classes",{snapshot:()=>({parent,session:state?.id||null,config:rules.settings(config)}),restore(route,screen){
      if(!wordClassScreens.includes(screen))return screen;setParent(route?.parent);
      if(route?.config){try{config=rules.settings(route.config);}catch(_){return get("wordClassSettingsScreen");}}
      if([get("wordClassPracticeScreen"),get("wordClassResultScreen")].includes(screen)&&(!owns()||state.id!==route?.session))return get("wordClassSettingsScreen");return resolve(screen);
    }});
    view.settings(config);
  }
  return Object.freeze({initialize,openTasks,start,startFixed:(format,categories,seed,limit)=>start(null,{format,categories,seed,limit}),resolve,session:()=>owns()?state:null});
})();
