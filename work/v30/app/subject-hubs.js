const subjectHubs=(()=>{
  const catalog=createSubjectHubCatalog(),get=id=>document.getElementById(id),groups=new Map(),roots=["english","german","music"];
  const hubId=(subject,kind)=>subject+(kind==="theory"?"Theory":"Tasks")+"HubScreen";
  const retiredGroups=new Set(["english-tasks-vocabulary","music-tasks-notation","music-theory-notation"]);
  let entry=null,resuming=false;const resumeOrigins=new Map();
  const courseViews=new Map();
  const courseTabs=[["theory","Theorie"],["tasks","Aufgaben"]];
  let mountedCourse=null,entryInline=false;
  let fixedTasks=false,germanMode=null,fixedTopic=null;
  const fixedTopics={
    comma:{theory:"Kommas trennen Teile einer Aufzählung und grenzen Nebensätze vom Hauptsatz ab. Achte beim Lesen zuerst darauf, welche Satzteile allein stehen können.",stages:[
      ["Aufzählungen",["list-01","list-02","list-04"]],
      ["Haupt- und Nebensätze",["subordinate-01","subordinate-02","subordinate-03"]],
      ["Sätze mit mehreren Teilen",["main-01","main-02","main-03","subordinate-05"]],
      ["Relativsätze und Einschübe",["relative-01","relative-02","relative-03","relative-04"]],
      ["Infinitivgruppen",["infinitive-01","infinitive-02","infinitive-03","infinitive-04"]],
      ["Gemischte Kommasetzung",["list-03","subordinate-04","relative-04","infinitive-05","infinitive-06"]]
    ]},
    classes:{theory:"Artikel begleiten Nomen, Pronomen können sie vertreten. Präpositionen zeigen eine Beziehung an. Ein Adjektivattribut beschreibt ein Nomen näher, zum Beispiel „das rote Fahrrad“.",stages:[
      ["Artikel und Präpositionen an Wörtern",["word",["article","preposition"],0.2,4]],
      ["Pronomen an einzelnen Wörtern",["word",["article","preposition","pronoun"],0.4,6]],
      ["Artikel und Präpositionen im Satz",["sentence",["article","preposition"],0.3,6]],
      ["Pronomen im Satz unterscheiden",["sentence",["article","preposition","pronoun"],0.6,8]],
      ["Adjektivattribute im Satz",["sentence",["attributive","article","pronoun"],0.4,10]],
      ["Alle vier Kategorien im Satz",["sentence",["article","preposition","pronoun","attributive"],0.75,12]]
    ]},
    style:{theory:"Im Nominalstil trägt ein Nomen die Handlung, etwa „nach der Überprüfung“. Im Verbalstil steht dafür ein Verb, etwa „nachdem wir es überprüft haben“.",stages:[
      ["Stile an kurzen Sätzen erkennen",["easy",0.15,4]],
      ["Ähnliche einfache Sätze vergleichen",["easy",0.75,6]],
      ["Stile in längeren Sätzen",["medium",0.15,6]],
      ["Stile bei ähnlichen Formulierungen",["medium",0.75,8]],
      ["Komplexere Sätze zuordnen",["hard",0.15,8]],
      ["Stile im Abschlusstest unterscheiden",["hard",0.75,12]]
    ]},
    alphabet:{theory:"Ordne Wörter nach dem Alphabet. Beginnen sie mit demselben Buchstaben, vergleiche die nächste Stelle. Ist ein Wort der Anfang des anderen, steht das kürzere zuerst.",stages:[
      ["Erste Buchstaben vergleichen",["easy",0.15,3]],
      ["Mehr Wörter alphabetisch ordnen",["easy",0.75,5]],
      ["Wörter mit gleichem Anfang",["medium",0.15,4]],
      ["Zweite und dritte Stelle vergleichen",["medium",0.75,6]],
      ["Sehr ähnliche Wörter sortieren",["hard",0.15,5]],
      ["Lange gemeinsame Wortanfänge",["hard",0.75,6]]
    ]},
    tracing:{theory:"Setze am markierten Punkt an und folge der grauen Spur. Bei einem neuen Strich hebst du Finger oder Maus ab und setzt am nächsten Startpunkt an.",stages:[
      ["Gerade Linien",["upper-I","upper-L","upper-T","upper-H"]],
      ["Diagonalen und Richtungswechsel",["upper-A","upper-V","upper-W","upper-Z"]],
      ["Bögen und Rundungen",["upper-C","upper-O","upper-D","upper-P"]],
      ["Kleine Bögen und Schleifen",["lower-c","lower-o","lower-e","lower-s"]],
      ["Ober- und Unterlängen",["lower-b","lower-d","lower-g","lower-y"]],
      ["Umlaute und gemischte Formen",["upper-Ä","lower-ö","lower-ü","upper-Q","lower-g"]]
    ]}
  };
  const fixedPlayers = {
    comma: { start: (stage) => spellingController.startFixedTexts({title:stage.title,textIds:stage.options.map(id=>"comma-"+id+"-v1")}), session: () => spellingController.session() },
    classes: { start: (stage) => wordClassController.startFixed(...stage.options), session: () => wordClassController.session() },
    style: { start: (stage) => styleController.startFixed(...stage.options), session: () => styleController.session() },
    alphabet: { start: (stage) => abcController.startFixed(...stage.options), session: () => abcController.session() },
    tracing: { start: (stage) => tracingController.startFixedLetters(stage.options), session: () => tracingController.session("letters") }
  };
  const flowScreens={
    irregular:["irregularSettingsScreen","irregularTheoryScreen","irregularPracticeScreen","irregularResultScreen"].map(get),
    vocabulary:[vocabularyHubScreen,selectionScreen,customListsScreen,customEditorScreen,modeScreen,quizScreen,paperScreen,paperResultScreen,finishScreen],
    grammar:grammarScreens,packs:[...learningPackScreens,...grammarScreens,vocabularyHubScreen,selectionScreen,modeScreen,quizScreen,paperScreen,paperResultScreen,finishScreen],spelling:spellingScreens,music:musicScreens,
    abc:["abcScreen","abcTheoryScreen","abcSettingsScreen","abcPracticeScreen","abcResultScreen"].map(get),style:["styleScreen","styleTheoryScreen","styleSettingsScreen","stylePracticeScreen","styleResultScreen"].map(get),wordClass:["wordClassScreen","wordClassTheoryScreen","wordClassSettingsScreen","wordClassPracticeScreen","wordClassResultScreen"].map(get),tracing:["tracingSettingsScreen","tracingPracticeScreen","tracingResultScreen"].map(get)
  };
  function node(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;}
  function card(title,kind,action,id=null,mathStyle=false){
    const button=node("button",mathStyle?"geometry-entry":"module-card available"),icon=node("span",mathStyle?"module-icon geometry-step":"module-icon");button.type="button";if(id)button.id=id;icon.setAttribute("aria-hidden","true");
    const source=get(kind==="theory"?"mathTheoryButton":"mathTasksButton").querySelector(".module-icon");if(source)icon.replaceChildren(...Array.from(source.children).map(e=>e.cloneNode(true)));
    button.append(icon,node("strong",null,title));button.addEventListener("click",action);return button;
  }
  function pageTabs(screen,label,options,select,initial){
    const bar=node("div","subject-page-tabs"),buttons=new Map();
    bar.setAttribute("role","group");
    bar.setAttribute("aria-label",label);
    function finishSlide(event){
      if(event.target===bar&&event.animationName==="segment-slide-in")bar.removeAttribute("data-slide-from");
    }
    bar.addEventListener("animationend",finishSlide);
    bar.addEventListener("animationcancel",finishSlide);
    for(const [key,title] of options){
      const button=node("button","subject-page-tab",title);
      button.type="button";
      button.addEventListener("click",()=>select(key));
      buttons.set(key,button);
      bar.append(button);
    }
    screen.querySelector(".intro").append(bar);
    function showActive(active){
      for(const [key,button] of buttons)button.setAttribute("aria-pressed",String(key===active));
    }
    showActive(initial);
    return showActive;
  }
  function openTabPage(screen,fromStart,open){
    const tabs=screen.querySelector(".subject-page-tabs");
    if(!window.matchMedia("(prefers-reduced-motion: reduce)").matches){
      tabs.setAttribute("data-slide-from",fromStart?"start":"end");
    }
    open();
    if(currentScreen!==screen)tabs.removeAttribute("data-slide-from");
  }
  function revealPanel(panel){
    playMotion(panel,[{opacity:.55},{opacity:1}],220);
  }
  function coursePage(subject,kind){
    return get(subject==="math"?(kind==="theory"?"theoryScreen":"mathTasksScreen"):hubId(subject,kind));
  }
  function restoreCoursePanel(){
    if(!mountedCourse)return;
    const {page,children}=mountedCourse;
    for(const child of children){child.remove();page.append(child);}
    mountedCourse=null;
  }
  function showCoursePanel(view,kind,reveal=false){
    if(mountedCourse?.view===view&&view.kind===kind)return;
    restoreCoursePanel();
    view.kind=kind;
    view.select(kind);
    const page=coursePage(view.subject,kind);
    const intro=page.querySelector(".intro");
    const children=Array.from(page.children).filter(child=>child!==intro);
    for(const child of children){child.remove();view.content.append(child);}
    mountedCourse={view,page,children};
    if(reveal)revealPanel(view.content);
  }
  function initializeCoursePages(){
    for(const subject of [...roots,"math"]){
      const root=get(subject+"Screen");
      const legacy=root.querySelector(subject==="math"?".math-module-grid":".subject-hub-root");
      legacy.hidden=true;
      const content=node("div","subject-layout-content"),view={subject,content,kind:"tasks"};
      view.select=pageTabs(root,"Theorie oder Aufgaben",courseTabs,kind=>showCoursePanel(view,kind,true),view.kind);
      root.append(content);
      courseViews.set(root,view);
      for(const [kind] of courseTabs){
        const page=coursePage(subject,kind);
        pageTabs(page,"Theorie oder Aufgaben",courseTabs,next=>{
          if(next===kind)return;
          const destination=coursePage(subject,next);
          openTabPage(destination,kind==="theory",()=>openLearningScreen(destination));
        },kind);
      }
    }
    const choices=[["school","Schulvokabeln"],["custom","Eigene Vokabeln"]];
    for(const [screen,active] of [[selectionScreen,"school"],[customListsScreen,"custom"]]){
      pageTabs(screen,"Vokabelbereich",choices,next=>{
        if(next===active)return;
        const school=next==="school";
        openTabPage(school?selectionScreen:customListsScreen,active==="school",()=>{
          get(school?"schoolVocabularyButton":"customVocabularyButton").click();
        });
      },active);
    }
  }
  function group(container,id,title){
    const details=node("details","settings-card subject-topic-group"),summary=node("summary","settings-toggle"),body=node("div","module-grid minimal-choices subject-topic-items");details.id=id;
    summary.append(node("span",null,title));const chevron=get("dailyGoalSettings").querySelector(".settings-chevron");if(chevron)summary.append(chevron.cloneNode(true));details.append(summary,body);container.append(details);groups.set(id,details);
    details.addEventListener("toggle",()=>{if(currentScreen===details.closest(".screen"))mathNavigation.refresh();});return body;
  }
  function renderGermanTaskMode(){
    if(!germanMode)return;
    germanMode.random.checked=!fixedTasks;
    germanMode.fixed.checked=fixedTasks;
    get("germanTasksHubScreenGroups").hidden=fixedTasks;
    get("germanFixedTopicChoices").hidden=!fixedTasks;
  }
  function addTaskModeChoices(){
    for(const id of ["germanTasksHubScreen"]){
      const screen=get(id),existing=Array.from(screen.children);
      const field=node("fieldset","task-mode-choice");
      field.setAttribute("aria-label","Aufgabenmodus");
      const radios={};
      for(const [mode,title] of [["random","Zufällig"],["fixed","Feste Aufgaben"]]){
        const label=node("label"),radio=node("input");
        radio.type="radio";
        radio.setAttribute("name",id+"-task-mode");
        radio.setAttribute("value",mode);
        radio.checked=mode==="random";
        label.append(radio,node("span",null,title));
        field.append(label);radios[mode]=radio;
      }
      const heading=existing.findIndex(child=>child.classList.contains("intro")||child.tagName==="H1");
      const position=heading+1;
      screen.replaceChildren(...existing.slice(0,position),field,...existing.slice(position));
      germanMode=radios;
      for(const [mode,radio] of Object.entries(radios)){
        radio.addEventListener("change",()=>{
          if(currentScreen!==field.closest(".screen")||!radio.checked)return;
          fixedTasks=mode==="fixed";
          renderGermanTaskMode();
          revealPanel(get(fixedTasks?"germanFixedTopicChoices":"germanTasksHubScreenGroups"));
          mathNavigation.refresh();
        });
      }
    }
    const choices=node("div","subject-hub-groups german-fixed-actions");
    choices.id="germanFixedTopicChoices";
    for(const row of catalog.entries("german","tasks")){
      const key=row.id.split("-").at(-1);
      choices.append(card(row.title,"tasks",()=>openFixedTopic(key),key==="case"?"germanFixedSpellingButton":"germanFixed-"+key,true));
    }
    get("germanTasksHubScreen").append(choices);
    get("germanFixedExplanationButton").addEventListener("click",()=>openLearningScreen(get("germanFixedTheoryScreen")));
    renderGermanTaskMode();
  }
  function renderFixedTopic(){
    const topic=fixedTopics[fixedTopic];
    if(!topic)return;
    get("germanFixedTopicTitle").textContent=catalog.entry("german-tasks-"+fixedTopic).title;
    get("germanFixedTheoryText").textContent=topic.theory;
    get("germanFixedStatus").textContent="";
    const key=fixedTopic, player=fixedPlayers[key];
    const stages=topic.stages.map(([title,options],index)=>({id:String(index+1),title,options}));
    germanFixedStages.renderStages(get("germanFixedStages"),key,stages,stage=>{
      if(currentScreen!==get("germanFixedTopicScreen"))return;
      if(!germanFixedStages.begin(key,stage,()=>player.start(stage),player.session))
        get("germanFixedStatus").textContent="Die Übungsreihe konnte gerade nicht gestartet werden.";
    });
  }
  function openFixedTopic(key){
    if(key==="case"){openTopic(catalog.entry("german-tasks-case"),true);return;}
    entryInline=courseViews.has(currentScreen);fixedTopic=key;openLearningScreen(get("germanFixedTopicScreen"));
  }
  function openHub(subject,kind){
    entry=null;entryInline=false;
    if(subject==="german"&&kind==="tasks"){fixedTasks=false;fixedTopic=null;renderGermanTaskMode();}
    openLearningScreen(get(hubId(subject,kind)));
  }
  function openTopic(row,fixed=false){
    const inline=courseViews.has(currentScreen);
    entry=null;entryInline=false;fixedTopic=null;
    if(row.kind==="theory")openLearningScreen(get(row.target));
    else if(row.id==="english-tasks-vocabulary")get(inline?"schoolVocabularyButton":"vocabularyButton").click();
    else if(row.id==="english-tasks-packs")get("learningPacksButton").click();
    else if(row.flow==="irregular")irregularController.openTasks();
    else if(row.flow==="grammar")grammarController.openTasks();
    else if(row.flow==="spelling"){
      if(fixed)spellingController.openFixedSettings("germanScreen");
      else spellingController.openSettings("germanScreen",row.id.split("-").at(-1));
    }
    else if(row.flow==="abc")abcController.openTasks();
    else if(row.flow==="wordClass")wordClassController.openTasks();
    else if(row.flow==="style")styleController.openTasks();
    else if(row.flow==="music")musicController.openTasks(row.parent);
    else if(row.flow==="tracing")tracingController.openSettings(row.subject==="music"?"clefs":"letters");
    if(currentScreen.id===row.target||(inline&&row.flow==="vocabulary"&&currentScreen===selectionScreen)){
      entry=row;
      entryInline=inline;
    }
    mathNavigation.refresh();updateNavigation();
  }
  function changed(previous,screen){
    if(previous!==screen)previous.querySelector(".subject-page-tabs[data-slide-from]")?.removeAttribute("data-slide-from");
    const view=courseViews.get(screen);
    if(view){
      if(previous===subjectScreen){
        view.kind="tasks";
        if(view.subject==="german"){fixedTasks=false;fixedTopic=null;renderGermanTaskMode();}
      }
      showCoursePanel(view,view.kind);
    }else restoreCoursePanel();
    if(fixedTopic&&![get("germanFixedTopicScreen"),get("germanFixedTheoryScreen"),practiceExplanation.screen].includes(screen)){
      const row=catalog.entry("german-tasks-"+fixedTopic);
      if(!flowScreens[row.flow].includes(screen)||!/PracticeScreen$|ResultScreen$/.test(screen.id))fixedTopic=null;
    }
    if(resuming||screen===practiceExplanation.screen)return;
    if(screen===get("germanFixedTopicScreen"))renderFixedTopic();
    if(!entry)return;
    if(roots.some(s=>screen.id===s+"Screen")||screen===subjectScreen||screen.classList.contains("subject-hub-screen")||subjectSettingsScreens.includes(screen)){entry=null;return;}
    if(!settingsView.isPage(screen)&&![dashboardScreen,newsScreen].includes(screen)&&!flowScreens[entry.flow].includes(screen))entry=null;
  }
  function backTarget(screen){
    if(fixedTopic&&/PracticeScreen$|ResultScreen$/.test(screen.id)&&flowScreens[catalog.entry("german-tasks-"+fixedTopic).flow].includes(screen))return get("germanFixedTopicScreen");
    if(fixedTopic&&entryInline&&screen===get("germanFixedTopicScreen"))return get("germanScreen");
    if(!entry)return null;
    if(entryInline&&entry.flow==="vocabulary"&&[selectionScreen,customListsScreen].includes(screen))return englishScreen;
    if(screen.id!==entry.target||screen.getAttribute("data-back-target")!==entry.parent)return null;
    return get(entryInline?entry.subject+"Screen":hubId(entry.subject,entry.kind));
  }
  function rememberResume(kind){if(resuming)return;if(entry&&flowScreens[entry.flow].includes(currentScreen))resumeOrigins.set(kind,{entry,entryInline,owner:cloudWorkspace});else resumeOrigins.delete(kind);}
  function resume(kind,action){
    const saved=resumeOrigins.get(kind);let origin=null;
    try{if(saved&&saved.owner.uid===cloudWorkspace.uid){saved.owner.assertCurrent();cloudWorkspace.assertCurrent();origin=saved.entry;}}catch(_){}
    entry=origin;entryInline=Boolean(origin&&saved.entryInline);resuming=true;try{action();}finally{resuming=false;}
    entry=origin&&flowScreens[origin.flow].includes(currentScreen)?origin:null;mathNavigation.refresh();updateNavigation();
  }
  function snapshot(){return {entry:entry?.id||null,groups:Array.from(groups).filter(([,d])=>d.open).map(([id])=>id),fixedTasks,fixedTopic,inline:entryInline&&(Boolean(entry)||Boolean(fixedTopic))};}
  function restore(route,screen){
    entry=null;
    const valid=route&&["entry","groups"].every(k=>Object.hasOwn(route,k))&&(route.entry===null||catalog.entry(route.entry))&&Array.isArray(route.groups)&&route.groups.length<=groups.size+retiredGroups.size&&new Set(route.groups).size===route.groups.length&&route.groups.every(id=>groups.has(id)||retiredGroups.has(id));
    if(valid)entry=catalog.entry(route.entry);
    entryInline=Boolean(valid&&route.inline===true);
    fixedTasks=Boolean(valid&&route.fixedTasks===true);
    fixedTopic=valid&&Object.hasOwn(fixedTopics,route.fixedTopic)?route.fixedTopic:null;
    renderGermanTaskMode();
    if(screen===get("germanFixedTopicScreen")||screen===get("germanFixedTheoryScreen")){
      if(!fixedTopic)return get("germanTasksHubScreen");
      if(screen===get("germanFixedTheoryScreen"))get("germanFixedTheoryText").textContent=fixedTopics[fixedTopic].theory;
    }
    for(const [id,details]of groups)details.open=Boolean(valid&&route.groups.includes(id));return screen;
  }
  function initialize(){
    for(const subject of roots){
      const root=get(subject+"Screen"),legacy=root.querySelector(".module-grid");legacy.hidden=true;legacy.classList.add("subject-legacy-links");
      const choices=node("div","module-grid minimal-choices subject-hub-root");
      for(const [kind,title]of [["theory","Theorie"],["tasks","Aufgaben"]]){
        choices.append(card(title,kind,()=>openHub(subject,kind),subject+(kind==="theory"?"Theory":"Tasks")+"HubButton"));
        const container=get(hubId(subject,kind)+"Groups"),bodies=new Map();
        for(const row of catalog.entries(subject,kind)){
          if(row.group&&!bodies.has(row.group)){
            const body=group(container,subject+"-"+kind+"-"+row.group,row.groupTitle);
            bodies.set(row.group,body);
            if(subject==="english"&&kind==="tasks")body.parentElement.querySelector("summary").classList.add("english-task-row");
          }
          const button=card(row.title,kind,()=>openTopic(row),null,subject==="german"&&kind==="tasks");
          button.setAttribute("data-hub-topic",row.id);
          if(subject==="english"&&kind==="tasks"&&!row.group)button.classList.add("english-task-row");
          (row.group?bodies.get(row.group):container).append(button);
        }
      }
      root.replaceChildren(...Array.from(root.children).flatMap(child=>child===legacy?[choices,child]:[child]));
    }
    for(const [kind,container]of [["theory",get("mathTheoryCards")],["tasks",get("mathTaskCards")]]){
      container.classList.add("subject-hub-groups");
      for(const row of catalog.mathGroups){const body=group(container,"math-"+kind+"-"+row.id,row.title);for(const id of row[kind])body.append(get(id));}
    }
    addTaskModeChoices();
    initializeCoursePages();
    mathNavigation.addTopicAdapter("subject-hubs",{snapshot,restore});
  }
  return Object.freeze({initialize,changed,backTarget,snapshot,rememberResume,resume});
})();
