    const grammarController=(()=>{
      const catalog=createGrammarCatalog(),sentences=createGrammarSentences(catalog),rules=createGrammarRules(catalog,sentences),view=createGrammarView(catalog);
      const selected=new Set();let selectedLesson="present-simple",theoryTense=null,state=null,sequence=0;
      const get=id=>document.getElementById(id),open=id=>openLearningScreen(get(id));
      const cloudBridge=createGrammarCloudBridge({raw:rawAppStorage,storage:appStorage,rules:createGrammarCloudRules(catalog),uid:()=>cloudWorkspace.uid,guard:()=>cloudWorkspace.assertCurrent(),backup:(label,data)=>cloudWorkspace.backup(label,data)});
      const progress=createGrammarProgress(catalog,{storage:cloudBridge.storage,beforeRead:()=>cloudBridge.flush(),selection:()=>cloudBridge.selection(),status:()=>cloudBridge.status(),account:()=>cloudWorkspace.uid?"account-"+cloudWorkspace.uid:"guest",guard:()=>{if(!allowed())throw Error("Konto nicht bereit");},uuid:()=>window.crypto?.randomUUID?.()||Date.now().toString(36)+"-"+Math.random().toString(36).slice(2),now:()=>Date.now(),temporary:()=>browserStorage.isTemporary()});
      const paper=createGrammarPaperController({catalog,rules,allowed,record,changed:()=>{updateNavigation();subjectResume.refresh();mathNavigation.refresh();},completed:()=>{view.result(state);summary();open("grammarResultScreen");}});
      let loadedAccount=null;
      function allowed(account=cloudWorkspace.uid||"guest"){try{cloudWorkspace.assertCurrent();return account===(cloudWorkspace.uid||"guest")&&cloudCanUseLocalData();}catch(_){return false;}}
      function summary(){const data=progress.read();view.summary({...data,account:Boolean(cloudWorkspace.uid)});const account=cloudWorkspace.uid||"guest";if(!data.unavailable&&loadedAccount!==account){selected.clear();data.selected.forEach(id=>selected.add(id));loadedAccount=account;}}
      function record(result,round){progress.record(result,round);summary();}
      function select(id,checked){if(!catalog.tenses.some(t=>t.id===id))return;if(checked)selected.add(id);else selected.delete(id);progress.select(Array.from(selected));get("grammarStartButton").disabled=!selected.size;}
      function setTheoryOrigin(id){theoryTense=catalog.tenses.some(t=>t.id===id)?id:null;get("grammarModesScreen").setAttribute("data-back-target",theoryTense?"grammarLessonScreen":"grammarSelectionScreen");}
      function showSelection(){setTheoryOrigin(null);summary();view.selection(selected,select);open("grammarSelectionScreen");}
      function lessonTasks(){if(currentScreen!==get("grammarLessonScreen")||!allowed())return;setTheoryOrigin(selectedLesson);open("grammarModesScreen");}
      function lesson(id){if(!catalog.tenses.some(t=>t.id===id))return;selectedLesson=id;view.lesson(id);open("grammarLessonScreen");}
      function render(){view.question(state,answer);animateContent(get("grammarExercise"));}
      function start(mode,items=null,explicit=null,packToken=null){
        const choice=items?state?.selected:explicit||(theoryTense?[theoryTense]:Array.from(selected));
        if(!allowed()||items&&!allowed(state?.account)||!choice?.length)return null;
        const inheritedToken=items?state?.learningPackToken:packToken,origin=items?state?.theoryTense:packToken?null:theoryTense;setTheoryOrigin(origin);
        state=rules.start(items||rules.tasks(mode,choice),mode,choice);state.id=++sequence;state.account=cloudWorkspace.uid||"guest";state.draft="";if(theoryTense)state.theoryTense=theoryTense;
        if(inheritedToken)state.learningPackToken=inheritedToken;
        if(mode==="paper")paper.start(state);else{render();open("grammarExerciseScreen");if(mode==="transform")get("grammarAnswer").focus({preventScroll:true});}mathNavigation.refresh();return state;
      }
      function startForPack(mode,ids,packToken=null){
        if(!['recognize','transform','paper'].includes(mode)||!Array.isArray(ids)||!ids.length||ids.length>catalog.tenses.length||new Set(ids).size!==ids.length||ids.some(id=>!catalog.tenses.some(tense=>tense.id===id)))throw new TypeError('Wähle verfügbare Grammatikthemen für das Lernpaket.');
        return start(mode,null,ids.slice(),packToken);
      }
      function answer(text){
        if(currentScreen!==get("grammarExerciseScreen")||!state||!allowed(state.account))return;
        if(state.mode==="transform"&&(typeof text!=="string"||!text.trim())){get("grammarFeedback").textContent="Gib zuerst deinen Satz ein.";get("grammarAnswer").focus({preventScroll:true});return;}
        const result=rules.answer(state,text);if(!result)return;record(result,state);view.feedback(state);subjectResume.refresh();
        if(state.mode==="recognize")get("grammarNextButton").focus();
      }
      function next(){
        if(currentScreen!==get("grammarExerciseScreen")||!state||!allowed(state.account)||!rules.next(state))return;
        state.draft="";if(state.finished){view.result(state);open("grammarResultScreen");}else{render();(state.mode==="transform"?get("grammarAnswer"):get("grammarSentence")).focus({preventScroll:true});}
      }
      function resumeInfo(){return state&&!state.finished&&allowed(state.account)?{label:"Grammatik · "+({recognize:"Erkennen",transform:"Umwandeln",paper:"Papier"}[state.mode])+" · "+((state.mode==="paper"?paper.position():state.index)+1)+"/"+state.tasks.length}:null;}
      function resume(){if(!resumeInfo())return;setTheoryOrigin(state.theoryTense);["grammarScreen","grammarTensesScreen"].forEach(open);if(theoryTense){open("grammarLearnScreen");lesson(theoryTense);}else open("grammarSelectionScreen");open("grammarModesScreen");if(state.mode==="paper")paper.resume();else{render();open("grammarExerciseScreen");}}
      function screenChanged(screen){document.body.classList.toggle("grammar-practice-active",screen===get("grammarExerciseScreen"));document.body.classList.toggle("grammar-paper-active",screen===get("grammarPaperScreen"));viewport();}
      function resolve(screen){return ["grammarExerciseScreen","grammarPaperScreen","grammarResultScreen"].includes(screen.id)&&(!state||!allowed(state.account))?get("grammarModesScreen"):screen;}
      function viewport(){const vp=window.visualViewport;document.documentElement.style.setProperty("--grammar-viewport-height",(vp?vp.height:window.innerHeight)+"px");document.documentElement.style.setProperty("--grammar-viewport-top",(vp?vp.offsetTop:0)+"px");}
      function initialize(){
        paper.initialize();
        view.icons();view.lessons(lesson);view.lesson(selectedLesson);view.selection(selected,select);
        get("grammarButton").addEventListener("click",()=>open("grammarScreen"));
        get("grammarTensesButton").addEventListener("click",()=>{summary();open("grammarTensesScreen");});
        get("grammarLearnButton").addEventListener("click",()=>open("grammarLearnScreen"));
        get("grammarPracticeButton").addEventListener("click",showSelection);get("grammarLessonTasksButton").addEventListener("click",lessonTasks);
        get("grammarSelectAllButton").addEventListener("click",()=>{catalog.tenses.forEach(t=>selected.add(t.id));progress.select(Array.from(selected));view.selection(selected,select);});
        get("grammarClearSelectionButton").addEventListener("click",()=>{selected.clear();progress.select([]);view.selection(selected,select);});
        get("grammarStartButton").addEventListener("click",()=>{if(selected.size)open("grammarModesScreen");});
        get("grammarRecognizeButton").addEventListener("click",()=>start("recognize"));get("grammarTransformButton").addEventListener("click",()=>start("transform"));
        get("grammarPaperButton").addEventListener("click",()=>start("paper"));
        get("grammarAnswerForm").addEventListener("submit",event=>{event.preventDefault();answer(get("grammarAnswer").value);});
        get("grammarAnswer").addEventListener("input",()=>{if(currentScreen===get("grammarExerciseScreen")&&state&&!state.checked&&allowed(state.account))state.draft=get("grammarAnswer").value;});
        get("grammarAnswer").addEventListener("keydown",event=>{if(event.key!=="Enter"||event.shiftKey)return;event.preventDefault();if(event.repeat||event.isComposing)return;if(state?.checked)next();else answer(get("grammarAnswer").value);});
        get("grammarNextButton").addEventListener("click",next);
        get("grammarWrongButton").addEventListener("click",()=>{if(state?.wrong.length)start(state.mode,state.wrong);});
        get("grammarAgainButton").addEventListener("click",()=>{if(state)start(state.mode,state.tasks);});get("grammarNewButton").addEventListener("click",()=>{if(state)start(state.mode,null,state.learningPackToken?state.selected:null,state.learningPackToken||null);});
        get("grammarChooseButton").addEventListener("click",()=>{if(state?.mode==="paper")showSelection();else open("grammarModesScreen");});
        get("grammarProgressRetry").addEventListener("click",()=>{progress.retry();summary();});
        window.addEventListener("storage",event=>{if(event.key&&event.key.startsWith("learnsth-grammar-v1:"))summary();});
        if(window.visualViewport){window.visualViewport.addEventListener("resize",viewport);window.visualViewport.addEventListener("scroll",viewport);}window.addEventListener("resize",viewport);
        mathNavigation.setGrammarRouteAdapter({snapshot:()=>({lesson:selectedLesson,theoryTense,session:state?.id||null}),restore(route,screen){
          if(!screen.classList.contains("grammar-screen"))return screen;setTheoryOrigin(route?.theoryTense);
          if(route&&catalog.tenses.some(t=>t.id===route.lesson)){selectedLesson=route.lesson;view.lesson(selectedLesson);}
          if([get("grammarExerciseScreen"),get("grammarPaperScreen"),get("grammarResultScreen")].includes(screen)){
            if(!state||state.id!==route?.session||!allowed(state.account))return get("grammarModesScreen");
            if(state.finished){view.result(state);return get("grammarResultScreen");}if(state.mode==="paper")return get("grammarPaperScreen");render();
          }return screen;
        }});
        homeSearch.registerProvider("grammar",()=>[
          {id:"grammar",title:"Grammatik",subject:"Englisch",keywords:"Zeitformen Tenses Lernen Üben",icon:"book",open:()=>{open("englishScreen");open("grammarScreen");}},
          {id:"grammar-tenses",facets:{content:"theory"},title:"Zeitformen",subject:"Englisch · Grammatik",keywords:"Tenses Present Past Future Bildung Satz",icon:"book",open:()=>{open("englishScreen");open("grammarScreen");open("grammarTensesScreen");}},
          ...catalog.tenses.map(tense=>({id:"grammar:"+tense.id,facets:{content:"theory"},title:catalog.displayName(tense),subject:"Englisch · Grammatik · Zeitformen",keywords:tense.aliases.join(" "),icon:"book",open:()=>{["englishScreen","grammarScreen","grammarTensesScreen","grammarLearnScreen"].forEach(open);lesson(tense.id);}}))
        ],{subject:"english",content:["theory","tasks"]});
      }
      return {initialize,openTasks:showSelection,selected:()=>Array.from(selected),lesson,session:()=>state,startForPack,resumeInfo,resume,screenChanged,resolve,beforeLeave:paper.beforeLeave,paperBackAllowed:()=>paper.position()===0,
        flushProgress:()=>{progress.retry();cloudBridge.flush();},guestCloudData:()=>cloudBridge.guestData()};
    })();
