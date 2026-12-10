    const pythagorasScreens=["pythagorasScreen","pythagorasTheoryScreen","pythagorasSettingsScreen","pythagorasPracticeScreen","pythagorasResultScreen"].map(id=>document.getElementById(id));
    const pythagorasController=(()=>{
      const catalog=createPythagorasCatalog(),rules=createPythagorasRules(createMathRationals(),catalog);
      const view=createPythagorasView(mathView,createPythagorasFigure(),catalog),get=id=>document.getElementById(id),open=id=>openLearningScreen(get(id));
      let state=null,sequence=0,draft="",parent="mathTasksScreen",owner=null;
      function usableWorkspace(){try{cloudWorkspace.assertCurrent();return cloudCanUseLocalData();}catch(_){return false;}}
      function canUseRound(){if(!state||!owner||!usableWorkspace()||owner.uid!==cloudWorkspace.uid)return false;try{owner.assertCurrent();return true;}catch(_){return false;}}
      const practice=()=>get("pythagorasPracticeScreen");
      function setParent(value){parent=["mathTasksScreen","pythagorasScreen","pythagorasTheoryScreen"].includes(value)?value:"mathTasksScreen";get("pythagorasSettingsScreen").setAttribute("data-back-target",parent);}
      function topic(){openMath();open("theoryScreen");open("pythagorasScreen");}
      function openTasks(origin=get("mathTasksScreen")){setParent(origin?.id);open("pythagorasSettingsScreen");}
      function directTasks(){mathHub.openTasks();openTasks();}
      function render(){view.question(state,draft,answer);}
      function start(level,items=null){
        if(!usableWorkspace()||items&&!canUseRound()){get("pythagorasSessionStatus").textContent="Dein aktueller Kontostand ist noch nicht verfügbar. Die bisherige Runde bleibt erhalten.";return;}
        owner=cloudWorkspace;get("pythagorasSessionStatus").textContent="";
        state=rules.start(items||rules.questions(level,Math.random));state.id=++sequence;draft="";render();open("pythagorasPracticeScreen");
        if(state.questions[0].type==="calculate")get("pythagorasAnswer").focus({preventScroll:true});
      }
      function answer(value){
        if(currentScreen!==practice()||!canUseRound())return;
        const result=rules.answer(state,value);if(!result)return;
        if(result.status==="invalid"){view.invalid(result.message);get("pythagorasAnswer").focus({preventScroll:true});return;}
        view.feedback(state);mathNavigation.refresh();
        if(state.questions[state.index].type==="calculate")get("pythagorasAnswer").focus({preventScroll:true});else get("pythagorasNextButton").focus({preventScroll:true});
      }
      function next(){
        if(currentScreen!==practice()||!canUseRound()||!rules.next(state))return;draft="";
        if(state.done){view.result(state);open("pythagorasResultScreen");return;}
        render();mathNavigation.refresh();
        if(state.questions[state.index].type==="calculate")get("pythagorasAnswer").focus({preventScroll:true});else get("pythagorasQuestion").focus({preventScroll:true});
      }
      function resumeInfo(){return canUseRound()&&!state.done?{label:"Pythagoras · "+(state.index+1)+"/"+state.questions.length}:null;}
      function resolve(screen){return [practice(),get("pythagorasResultScreen")].includes(screen)&&!canUseRound()?get("pythagorasSettingsScreen"):screen;}
      function resume(){if(!resumeInfo())return;mathHub.openTasks();openTasks();render();open("pythagorasPracticeScreen");if(state.questions[state.index].type==="calculate")get("pythagorasAnswer").focus({preventScroll:true});}
      function screenChanged(screen){view.viewport(screen);if(screen!==practice())get("pythagorasAnswer").blur();}
      function initialize(){
        get("pythagorasTheoryButton").addEventListener("click",topic);
        get("pythagorasUnderstandButton").addEventListener("click",()=>{view.theory();open("pythagorasTheoryScreen");});
        get("pythagorasTopicTasksButton").addEventListener("click",()=>openTasks(get("pythagorasScreen")));
        get("pythagorasTasksButton").addEventListener("click",directTasks);
        get("pythagorasTheoryTasksButton").addEventListener("click",()=>openTasks(get("pythagorasTheoryScreen")));
        get("pythagorasDifficultyChoices").querySelectorAll("[data-pythagoras-difficulty]").forEach(button=>button.addEventListener("click",()=>start(button.dataset.pythagorasDifficulty)));
        const input=get("pythagorasAnswer");input.addEventListener("input",()=>{if(!canUseRound()||state.done)return;if(state.feedback)input.value=draft;else draft=input.value;});
        input.addEventListener("beforeinput",event=>{if(canUseRound()&&state.feedback)event.preventDefault();});
        get("pythagorasAnswerForm").addEventListener("submit",event=>{event.preventDefault();answer(input.value);});
        input.addEventListener("keydown",event=>{if(event.key!=="Enter")return;event.preventDefault();if(event.repeat||event.isComposing)return;if(state?.feedback)next();else answer(input.value);});
        get("pythagorasNextButton").addEventListener("click",next);
        for(const id of["pythagorasCheckButton","pythagorasNextButton"])for(const type of["pointerdown","mousedown"])get(id).addEventListener(type,event=>{if(document.activeElement===input)event.preventDefault();});
        get("pythagorasWrongButton").addEventListener("click",()=>{if(state?.done&&state.wrong.length)start(null,state.wrong);});
        get("pythagorasAgainButton").addEventListener("click",()=>{if(state)start(null,state.questions);});
        get("pythagorasChooseButton").addEventListener("click",()=>openTasks());
        mathHub.registerTopic({id:"pythagoras",category:"geometry",title:catalog.theory.title,keywords:catalog.theory.keywords,theory:topic,tasks:directTasks});
        homeSearch.registerProvider("pythagoras",()=>[{id:"pythagoras",title:catalog.theory.title,subject:"Mathematik",keywords:catalog.theory.keywords,icon:"math",open:topic}],{subject:"math",content:"theory"});
        subjectResume.registerMath("pythagoras",{info:resumeInfo,resume,matches:screen=>screen===practice()});
        mathNavigation.addTopicAdapter("pythagoras",{snapshot:()=>({parent,session:state?.id||null}),restore(route,screen){
          if(!pythagorasScreens.includes(screen))return screen;setParent(route?.parent);
          if([practice(),get("pythagorasResultScreen")].includes(screen)&&(!canUseRound()||state.id!==route?.session))return get("pythagorasSettingsScreen");
          if(screen===practice()){if(state.done)return get("pythagorasResultScreen");render();}
          if(screen===get("pythagorasResultScreen")&&state)view.result(state);
          if(screen===get("pythagorasTheoryScreen"))view.theory();return screen;
        }});
        const resize=()=>view.viewport(currentScreen);window.addEventListener("resize",resize);window.visualViewport?.addEventListener("resize",resize);
      }
      return Object.freeze({initialize,screenChanged,openTasks,resumeInfo,resume,resolve,session:()=>canUseRound()?state:null});
    })();
