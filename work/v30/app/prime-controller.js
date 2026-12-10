const primeScreen=document.getElementById('primeScreen');
const primeController=(()=>{
  const rules=createPrimeRules(),view=createPrimeView(rules),get=id=>document.getElementById(id);
  let state=rules.create(),owner=null,parent='theoryScreen',generation=0;
  function usable(){try{cloudWorkspace.assertCurrent();return cloudCanUseLocalData();}catch(_){return false;}}
  function owns(){if(!owner)return true;if(!usable()||owner.uid!==cloudWorkspace.uid)return false;try{owner.assertCurrent();return true;}catch(_){return false;}}
  function render(){view.render(owns()?state:rules.create(),'');}
  function setParent(value){parent=['theoryScreen','mathTasksScreen','factorTheoryScreen'].includes(value)?value:'theoryScreen';primeScreen.setAttribute('data-back-target',parent);}
  function switchMode(mode){
    if(!usable()||!owns()){view.render(rules.create(),'Diese Auswahl gehört zu einem anderen Kontostand. Deine bisherige Runde bleibt erhalten.');return false;}
    if(mode==='tasks'&&!owner){owner=cloudWorkspace;generation++;}
    state=rules.switchMode(state,mode);render();if(currentScreen===primeScreen)updateNavigation();mathNavigation.refresh();subjectResume.changed(primeScreen);return true;
  }
  function open(mode,origin){
    if(!usable()||!owns())return;
    setParent(origin);switchMode(mode);openLearningScreen(primeScreen);
  }
  function theory(){openMath();openLearningScreen(get('theoryScreen'));open('learn','theoryScreen');}
  function tasks(){mathHub.openTasks();open('tasks','mathTasksScreen');}
  function toggle(value){if(currentScreen!==primeScreen||!owns()||!usable())return;state=rules.toggle(state,value);render();mathNavigation.refresh();subjectResume.changed(primeScreen);}
  function check(){if(currentScreen!==primeScreen||!owns()||!usable())return;state=rules.evaluate(state);render();mathNavigation.refresh();subjectResume.refresh();get('primeResult').focus({preventScroll:true});}
  function retry(){if(!owns()||!usable())return;state=rules.reset();render();mathNavigation.refresh();subjectResume.changed(primeScreen);get('primeGrid').querySelector('button').focus({preventScroll:true});}
  function info(){return owns()&&state.mode==='tasks'&&!state.result&&state.selected.length?{label:'Primzahlen · '+state.selected.length+' ausgewählt'}:null;}
  function resume(){if(!info())return;tasks();}
  function resolve(screen){if(screen!==primeScreen)return screen;if(!owns())return get('mathTasksScreen');render();return screen;}
  function initialize(){
    view.initialize(toggle);render();
    get('primeTheoryButton').addEventListener('click',theory);get('primeTasksButton').addEventListener('click',tasks);
    get('primeLearnTab').addEventListener('click',()=>switchMode('learn'));get('primeTasksTab').addEventListener('click',()=>switchMode('tasks'));
    get('primeLearnTasksButton').addEventListener('click',()=>switchMode('tasks'));get('primeCheckButton').addEventListener('click',check);get('primeRetryButton').addEventListener('click',retry);
    const keywords='Primzahl Primzahlen Zahlentabelle Teiler teilbar 1 bis 100';
    mathHub.registerTopic({id:'primes',category:'number-theory',title:'Primzahlen',keywords,theory,tasks});
    homeSearch.registerProvider('primes',()=>[{id:'primes',title:'Primzahlen',subject:'Mathematik',keywords,icon:'math',open:theory}],{subject:'math',content:'theory'});
    subjectResume.registerMath('primes',{info,resume,matches:screen=>screen===primeScreen&&state.mode==='tasks'&&owns()});
    mathNavigation.addTopicAdapter('primes',{snapshot:()=>({parent,mode:state.mode,generation}),restore(route,screen){
      if(screen!==primeScreen)return screen;
      if(!owns()||route?.generation!==generation)return get('mathTasksScreen');
      setParent(route?.parent);state=rules.switchMode(state,route?.mode==='tasks'?'tasks':'learn');render();return screen;
    }});
  }
  return Object.freeze({initialize,resolve,open,session:()=>owns()?state:null});
})();
