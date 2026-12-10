    const theoryScreens=["theoryScreen","theoryTopicScreen","theoryExplainScreen","theoryDetailScreen","theoryLabelsScreen","theoryModesScreen","theoryQuizScreen","theoryResultScreen"].map(id=>document.getElementById(id));
    const theoryQuizScreen=document.getElementById("theoryQuizScreen");
    const geometryController=(()=>{
      const catalog=createGeometryCatalog(),rules=createGeometryRules(catalog),draw=createGeometryFigure(catalog),view=createGeometryView(catalog,draw);
      let selected="square",category="planes",mode="names",state=null,sequence=0;
      const get=id=>document.getElementById(id),open=id=>openLearningScreen(get(id));
      const modesParents=["mathTasksScreen","theoryDetailScreen","theoryLabelsScreen","theoryExplainScreen"];
      const members=id=>id==="solids"?catalog.solids:catalog.shapes;
      function configureCategory(id){
        if(!catalog.categories.some(item=>item.id===id))return false;
        category=id;if(!members(id).some(item=>item.id===selected))selected=members(id)[0].id;
        view.topic(id);view.catalog(detail,id);view.labels(id);return true;
      }
      function chooseCategory(id){if(configureCategory(id))open("theoryTopicScreen");}
      function openTasks(id,origin=null){
        if(!configureCategory(id))return;
        get("theoryModesScreen").setAttribute("data-back-target",modesParents.includes(origin?.id)?origin.id:"theoryTopicScreen");
        open("theoryModesScreen");
      }
      function detail(id){
        if(id==="labels"){view.labels(category);open("theoryLabelsScreen");return;}
        if(!catalog.shapes.concat(catalog.solids).some(s=>s.id===id))return;
        configureCategory(catalog.solids.some(s=>s.id===id)?"solids":"planes");selected=id;view.detail(id);open("theoryDetailScreen");
      }
      function renderQuestion(){view.quiz(state,mode);view.choices(state,answer);animateContent(get("theoryExercise"));}
      function start(nextMode,items=null){
        const roundCategory=items&&state?state.category:category;configureCategory(roundCategory);
        mode=nextMode;state=rules.start(items||rules.questions(mode,category));state.id=++sequence;state.category=category;renderQuestion();open("theoryQuizScreen");
      }
      function answer(choice){if(currentScreen!==theoryQuizScreen||!state||!rules.answer(state,choice))return;view.feedback(state);}
      function next(){if(currentScreen!==theoryQuizScreen||!state||!rules.next(state))return;if(state.index===state.questions.length){view.result(state,mode);open("theoryResultScreen");}else{renderQuestion();get("theoryQuestion").focus();}}
      function resumeInfo(){return state&&state.index<state.questions.length?{label:catalog.categories.find(item=>item.id===state.category).name+" · "+get("theoryQuizTitle").textContent+" · "+(state.index+1)+"/"+state.questions.length}:null;}
      function resume(){if(!resumeInfo())return;configureCategory(state.category);open("theoryScreen");open("theoryTopicScreen");open("theoryModesScreen");renderQuestion();open("theoryQuizScreen");if(state.chosen!==null)view.feedback(state);}
      function initialize(){
        const icon=document.querySelector("#schoolVocabularyButton .material-icon");if(icon)get("mathTheoryButton").querySelector(".module-icon").appendChild(icon.cloneNode(true));
        configureCategory(category);view.detail(selected);
        get("mathTheoryButton").addEventListener("click",()=>open("theoryScreen"));
        get("theoryPlanesButton").addEventListener("click",()=>chooseCategory("planes"));get("theorySolidsButton").addEventListener("click",()=>chooseCategory("solids"));
        get("theoryExplainButton").addEventListener("click",()=>open("theoryExplainScreen"));get("theoryLearnButton").addEventListener("click",()=>openTasks(category));
        for(const[button,screen]of[["theoryDetailTasksButton","theoryDetailScreen"],["theoryLabelsTasksButton","theoryLabelsScreen"],["theoryExplainTasksButton","theoryExplainScreen"]])get(button).addEventListener("click",()=>openTasks(category,get(screen)));
        [["theoryNamesButton","names"],["theoryPartsButton","parts"],["theoryFormulasButton","formulas"]].forEach(([id,value])=>get(id).addEventListener("click",()=>start(value)));
        get("theoryNextButton").addEventListener("click",next);get("theoryWrongButton").addEventListener("click",()=>{if(state?.wrong.length)start(mode,state.wrong);});get("theoryAgainButton").addEventListener("click",()=>{if(state)start(mode,state.questions);});get("theoryChooseButton").addEventListener("click",()=>open("theoryModesScreen"));
        mathNavigation.setRouteAdapter({snapshot:()=>({selected,category,session:state?.id||null,modesParent:get("theoryModesScreen").getAttribute("data-back-target")}),restore:function(route,screen){
          get("theoryModesScreen").setAttribute("data-back-target",modesParents.includes(route?.modesParent)?route.modesParent:"theoryTopicScreen");
          if(route?.category)configureCategory(route.category);
          if(route&&catalog.shapes.concat(catalog.solids).some(s=>s.id===route.selected)){selected=route.selected;view.detail(selected);}
          if([theoryQuizScreen,get("theoryResultScreen")].includes(screen)&&(!state||state.id!==route?.session))return get("theoryModesScreen");
          if(screen===theoryQuizScreen&&state?.index===state.questions.length)return get("theoryResultScreen");return screen;
        }});
        homeSearch.registerProvider("geometry",theoryEntries,{subject:"math",content:"theory"});
      }
      function theoryEntries(){return [
          {id:"theory",title:"Theorie",subject:"Mathematik",keywords:"Formen Flächen Körper Brüche Umfang Prisma Pyramide Beschriften Erklärung Prüfen Erklärteil Lernteil",icon:"math",open:()=>{openMath();open("theoryScreen");}},
          ...catalog.categories.map(item=>({id:"geometry-category:"+item.id,title:item.name,subject:"Mathematik · Theorie",keywords:item.id==="solids"?"Prisma Pyramide Volumen Oberfläche Mantel":"Formen Umfang Flächeninhalt",icon:"math",open:()=>{openMath();open("theoryScreen");chooseCategory(item.id);}})),
          ...catalog.shapes.concat(catalog.solids).map(shape=>({id:"geometry:"+shape.id,title:shape.name,subject:"Mathematik · Theorie",keywords:shape.description+" "+shape.letters.join(" "),icon:"math",open:()=>{openMath();open("theoryScreen");chooseCategory(catalog.solids.includes(shape)?"solids":"planes");open("theoryExplainScreen");detail(shape.id);}})),
          {id:"geometry:labels",title:"Figuren beschriften",subject:"Mathematik · Theorie",keywords:"Ecken Seiten Winkel Höhen Diagonalen Beschriftung",icon:"math",open:()=>{openMath();open("theoryScreen");chooseCategory("planes");open("theoryExplainScreen");detail("labels");}}
        ];
      }
      return {initialize,session:()=>state,resumeInfo,resume,openTasks,theoryEntries};
    })();
