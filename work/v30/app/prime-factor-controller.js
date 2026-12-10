const factorScreens=['factorScreen','factorTheoryScreen','factorSettingsScreen','factorPracticeScreen','factorResultScreen'].map(id=>document.getElementById(id));
const factorController=(()=>{
  const catalog=createPrimeFactorCatalog(),rules=createPrimeFactorRules(createPrimeRules(),catalog),view=createPrimeFactorView(rules,catalog,mathView),get=id=>document.getElementById(id),open=id=>openLearningScreen(get(id));
  let state=null,drafts=[],owner=null,sequence=0,parent='mathTasksScreen',theoryParent='factorScreen',walkIndex=0;
  function usable(){try{cloudWorkspace.assertCurrent();return cloudCanUseLocalData();}catch(_){return false;}}
  function owns(){if(!state||!owner||!usable()||owner.uid!==cloudWorkspace.uid)return false;try{owner.assertCurrent();return true;}catch(_){return false;}}
  function setParent(value){parent=['mathTasksScreen','factorScreen','factorTheoryScreen'].includes(value)?value:'mathTasksScreen';get('factorSettingsScreen').setAttribute('data-back-target',parent);}
  function setTheoryParent(value){theoryParent=['factorScreen','factorPracticeScreen'].includes(value)?value:'factorScreen';get('factorTheoryScreen').setAttribute('data-back-target',theoryParent);}
  function topic(){openMath();open('theoryScreen');open('factorScreen');}
  function theory(origin='factorScreen'){setTheoryParent(origin);view.theory();view.walkthrough(walkIndex);open('factorTheoryScreen');}
  function settings(origin='mathTasksScreen'){setParent(origin);open('factorSettingsScreen');}
  function tasks(){mathHub.openTasks();settings();}
  function render(){view.question(state,drafts,edit,key);}
  function start(level,items=null){
    if(!usable()||items&&!owns()){get('factorSessionStatus').textContent='Dein aktueller Kontostand ist noch nicht verfügbar. Die bisherige Runde bleibt erhalten.';return;}
    owner=cloudWorkspace;state=rules.start(items||rules.questions(level,Math.random));state.id=++sequence;drafts=[];get('factorSessionStatus').textContent='';render();open('factorPracticeScreen');get('factorInput0').focus({preventScroll:true});
  }
  function edit(index,value){
    if(!owns()||state.done)return;if(!state.feedback){drafts[index]=value;while(drafts.length&&drafts[drafts.length-1]==='')drafts.pop();}
    view.entries(state.questions[state.index],drafts,edit,key,!!state.feedback);mathNavigation.refresh();
  }
  function key(event,index){
    if(event.key!=='Enter')return;event.preventDefault();if(event.repeat||event.isComposing||!owns())return;
    if(state.feedback){next();return;}
    const trace=rules.trace(state.questions[state.index].value,drafts);
    if(trace.status==='complete')answer();else if(trace.rows.length>index)get('factorInput'+(index+1))?.focus({preventScroll:true});else view.invalid(trace.reason);
  }
  function answer(){
    if(currentScreen!==get('factorPracticeScreen')||!owns())return;const result=rules.answer(state,drafts);if(!result)return;
    if(result.status==='invalid'){view.invalid(result.message);return;}
    view.feedback(state);mathNavigation.refresh();subjectResume.refresh();
  }
  function next(){
    if(currentScreen!==get('factorPracticeScreen')||!owns()||!rules.next(state))return;drafts=[];
    if(state.done){view.result(state);open('factorResultScreen');return;}
    render();mathNavigation.refresh();get('factorInput0').focus({preventScroll:true});
  }
  function info(){return owns()&&!state.done?{label:'Primfaktorzerlegung · '+(state.index+1)+'/'+state.questions.length}:null;}
  function resume(){if(!info())return;tasks();render();open('factorPracticeScreen');get('factorInput0').focus({preventScroll:true});}
  function resolve(screen){return [get('factorPracticeScreen'),get('factorResultScreen')].includes(screen)&&!owns()?get('factorSettingsScreen'):screen;}
  function screenChanged(screen){view.viewport(screen);if(screen===get('factorPracticeScreen')&&owns())render();}
  function initialize(){
    get('factorTheoryButton').addEventListener('click',topic);get('factorUnderstandButton').addEventListener('click',()=>theory());get('factorTopicTasksButton').addEventListener('click',()=>settings('factorScreen'));get('factorTasksButton').addEventListener('click',tasks);
    get('factorTheoryTasksButton').addEventListener('click',()=>{if(theoryParent==='factorPracticeScreen'&&info()){render();open('factorPracticeScreen');}else settings('factorTheoryScreen');});
    get('factorPrimesButton').addEventListener('click',()=>primeController.open('learn','factorTheoryScreen'));
    for(const[id,delta]of[['factorWalkBack',-1],['factorWalkNext',1]])get(id).addEventListener('click',()=>{walkIndex=Math.max(0,Math.min(catalog.walkthrough.factors.length,walkIndex+delta));view.walkthrough(walkIndex);mathNavigation.refresh();});
    get('factorDifficultyChoices').querySelectorAll('[data-factor-difficulty]').forEach(button=>button.addEventListener('click',()=>start(button.dataset.factorDifficulty)));
    get('factorAnswerForm').addEventListener('submit',event=>{event.preventDefault();answer();});get('factorNextButton').addEventListener('click',next);
    for(const id of['factorCheckButton','factorNextButton'])for(const type of['pointerdown','mousedown'])get(id).addEventListener(type,event=>{if(document.activeElement?.closest('#factorInputs'))event.preventDefault();});
    get('factorHintButton').addEventListener('click',()=>{if(owns()&&!state.done)get('factorHint').textContent=rules.hint(state.questions[state.index].value,drafts);});
    get('factorExplainButton').addEventListener('click',()=>{if(owns())theory('factorPracticeScreen');});
    get('factorWrongButton').addEventListener('click',()=>{if(owns()&&state.done&&state.wrong.length)start(null,state.wrong);});get('factorAgainButton').addEventListener('click',()=>{if(owns())start(null,state.questions);});get('factorChooseButton').addEventListener('click',()=>settings());
    const keywords=catalog.theory.keywords;mathHub.registerTopic({id:'prime-factors',category:'number-theory',title:catalog.theory.title,keywords,theory:topic,tasks});homeSearch.registerProvider('prime-factors',()=>[{id:'prime-factors',title:catalog.theory.title,subject:'Mathematik',keywords,icon:'math',open:topic}],{subject:'math',content:'theory'});
    subjectResume.registerMath('prime-factors',{info,resume,matches:screen=>screen===get('factorPracticeScreen')});
    mathNavigation.addTopicAdapter('prime-factors',{snapshot:()=>({parent,theoryParent,walkIndex,session:state?.id||null}),restore(route,screen){
      if(!factorScreens.includes(screen))return screen;setParent(route?.parent);setTheoryParent(route?.theoryParent);walkIndex=Number.isInteger(route?.walkIndex)?Math.max(0,Math.min(4,route.walkIndex)):0;
      if([get('factorPracticeScreen'),get('factorResultScreen')].includes(screen)&&(!owns()||state.id!==route?.session))return get('factorSettingsScreen');
      if(screen===get('factorPracticeScreen')){if(state.done)return get('factorResultScreen');render();}
      if(screen===get('factorResultScreen')&&state)view.result(state);if(screen===get('factorTheoryScreen')){view.theory();view.walkthrough(walkIndex);}return screen;
    }});
    const resize=()=>view.viewport(currentScreen);window.addEventListener('resize',resize);window.visualViewport?.addEventListener('resize',resize);
  }
  return Object.freeze({initialize,openSettings:settings,resolve,screenChanged,session:()=>owns()?state:null});
})();
