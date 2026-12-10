    // Latest unfinished lesson on Home; independent lessons remain in each subject.
    const subjectResume = (function () {
      let recent = ["vocabulary", "grammar", "arithmetic", "theory"];
      const mathAdapters=new Map(),mathKinds=()=>["arithmetic","theory",...mathAdapters.keys()];
      const englishAdapters=new Map(),englishKinds=()=>['vocabulary','grammar',...englishAdapters.keys()];
      let germanAdapter=null;
      const topicAdapters=new Map();
      const topicKinds=subject=>Array.from(topicAdapters).filter(([,value])=>value.subject===subject).map(([id])=>id);
      const get = id => document.getElementById(id);
      function allowed() {
        try {
          cloudWorkspace.assertCurrent();
          return cloudCanUseLocalData();
        } catch (_) { return false; }
      }
      function info(kind) {
        if(kind==="vocabulary")return resumableExercise?{label:get("resumeExerciseDescription").textContent}:null;
        if(kind==="grammar")return grammarController.resumeInfo();
        if(kind==="theory")return geometryController.resumeInfo();
        if(kind==="spelling")return germanAdapter?.info()||null;
        if(topicAdapters.has(kind))return topicAdapters.get(kind).adapter.info();
        if(englishAdapters.has(kind))return englishAdapters.get(kind).info();
        if(mathAdapters.has(kind))return mathAdapters.get(kind).info();
        if(kind!=="arithmetic")return null;
        return mathSession&&mathSession.task&&!mathSession.finished?{label:get("mathPracticeCaption").textContent+" · "+get("mathTaskNumber").textContent}:null;
      }
      const target=kinds=>recent.find(kind=>kinds.includes(kind)&&info(kind))||null;
      function refresh() {
        const accessible=allowed(),english=target(englishKinds()),math=target(mathKinds()),home=target(recent);
        get("englishResumeCard").hidden=!accessible||!english;
        get("englishResumeDescription").textContent=english?info(english).label:"";
        get("mathResumeCard").hidden=!accessible||!math;
        get("mathResumeDescription").textContent=math?info(math).label:"";
        const german=target(["spelling",...topicKinds("german")]),music=target(topicKinds("music"));
        get("germanResumeCard").hidden=!accessible||!german;get("germanResumeDescription").textContent=german?info(german).label:"";
        get("musicResumeCard").hidden=!accessible||!music;get("musicResumeDescription").textContent=music?info(music).label:"";
        const completed=!home&&completedExerciseScreen();
        get("homeResumeCard").hidden=!accessible||!(home||completed);
        get("homeResumeButton").querySelector(".resume-copy strong").textContent=completed?"Ergebnis ansehen":"Fortsetzen";
        get("homeResumeDescription").textContent=home?(home==="spelling"||topicAdapters.get(home)?.subject==="german"?"Deutsch · ":topicAdapters.get(home)?.subject==="music"?"Musik · ":englishKinds().includes(home)?"Englisch · ":"Mathematik · ")+info(home).label:completed?get("resumeExerciseDescription").textContent:"";
      }
      function resume(kind) {
        if(!allowed())return;subjectHubs.resume(kind,()=>resumeCurrent(kind));
      }
      function resumeCurrent(kind) {
        if (!allowed()) return;
        if(kind==="vocabulary"){if(resumableExercise)resumeExercise();return;}
        if(kind==="grammar"){grammarController.resume();return;}
        if(kind==="theory"){geometryController.resume();return;}
        if(kind==="spelling"){if(info(kind))germanAdapter.resume();return;}
        if(topicAdapters.has(kind)){if(info(kind))topicAdapters.get(kind).adapter.resume();return;}
        if(englishAdapters.has(kind)){if(info(kind))englishAdapters.get(kind).resume();return;}
        if(mathAdapters.has(kind)){if(info(kind))mathAdapters.get(kind).resume();return;}
        if(kind!=="arithmetic"||!info(kind))return;
        mathConfig = mathGenerator.settings(mathSession.settings); mathView.settings(mathConfig);
        [mathScreen, mathTasksScreen, mathModeScreen, mathSettingsScreen, mathDifficultyScreen].forEach(openLearningScreen);
        mathView.practice(mathSession); openLearningScreen(mathPracticeScreen);
        get("mathAnswer").focus({ preventScroll: true });
      }
      ["englishResumeButton", "mathResumeButton", "germanResumeButton", "musicResumeButton"].forEach(function (id) {
        const button = get(id), copy = button.querySelector(".resume-copy"), icon = get("homeResumeButton").querySelector("svg");
        if (icon) button.replaceChildren(icon.cloneNode(true), copy);
      });
      get("englishResumeButton").addEventListener("click",()=>resume(target(englishKinds())));
      get("mathResumeButton").addEventListener("click",()=>resume(target(mathKinds())));
      get("germanResumeButton").addEventListener("click",()=>resume(target(["spelling",...topicKinds("german")])));
      get("musicResumeButton").addEventListener("click",()=>resume(target(topicKinds("music"))));
      get("homeResumeButton").addEventListener("click",()=>{
        if(!allowed())return;
        const latest=target(recent);if(latest)resume(latest);else if(completedExerciseScreen())resumeExercise();
      });
      function registerMath(id,adapter){if(typeof id!=="string"||!/^[a-z][a-z0-9-]*$/.test(id)||recent.includes(id)||typeof adapter?.info!=="function"||typeof adapter?.resume!=="function"||typeof adapter?.matches!=="function")throw Error("Ungültiger Mathematik-Fortsetzenadapter.");mathAdapters.set(id,adapter);recent.push(id);}
      function registerGerman(adapter){if(germanAdapter||typeof adapter?.info!=="function"||typeof adapter?.resume!=="function"||typeof adapter?.matches!=="function")throw Error("Ungültiger Deutsch-Fortsetzenadapter.");germanAdapter=adapter;recent.push("spelling");}
      function registerEnglish(id,adapter){if(typeof id!=='string'||!/^[a-z][a-z0-9-]*$/.test(id)||recent.includes(id)||typeof adapter?.info!=='function'||typeof adapter?.resume!=='function'||typeof adapter?.matches!=='function')throw Error('Ungültiger Englisch-Fortsetzenadapter.');englishAdapters.set(id,adapter);recent.push(id);}
      function registerTopic(subject,id,adapter){if(!["german","music"].includes(subject)||typeof id!=="string"||!/^[a-z][a-z0-9-]*$/.test(id)||recent.includes(id)||typeof adapter?.info!=="function"||typeof adapter?.resume!=="function"||typeof adapter?.matches!=="function")throw Error("Ungültiger Fach-Fortsetzenadapter.");topicAdapters.set(id,{subject,adapter});recent.push(id);}
      return Object.freeze({ refresh, registerMath, registerGerman, registerEnglish, registerTopic, changed: function (screen) {
        const kind=Array.from(topicAdapters).find(([,value])=>value.adapter.matches(screen))?.[0]||Array.from(englishAdapters).find(([,adapter])=>adapter.matches(screen))?.[0]|| (screen===mathPracticeScreen?"arithmetic":screen===theoryQuizScreen?"theory":["grammarExerciseScreen","grammarPaperScreen"].includes(screen.id)?"grammar":screen===quizScreen||screen===paperScreen?"vocabulary":germanAdapter?.matches(screen)?"spelling":Array.from(mathAdapters).find(([,adapter])=>adapter.matches(screen))?.[0]||null);
        if(kind){subjectHubs.rememberResume(kind);recent=[kind,...recent.filter(item=>item!==kind)];}
        refresh();
      } });
    })();
