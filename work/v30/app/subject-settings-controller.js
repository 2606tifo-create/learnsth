const subjectSettingsScreens=["subjectSettingsListScreen","subjectSettingsOptionsScreen"].map(id=>document.getElementById(id));
const subjectSettingsController=(()=>{
  const catalog=createSubjectSettingsCatalog(),view=createSubjectSettingsView(catalog),get=id=>document.getElementById(id);
  let group=null,subject=null,entry=null,returnedFrom=null;
  const vocabulary=[vocabularyHubScreen,selectionScreen,customListsScreen,customEditorScreen,modeScreen,quizScreen,paperScreen,paperResultScreen,finishScreen];
  const flows={vocabulary,grammar:grammarScreens,packs:[...learningPackScreens,...vocabulary,...grammarScreens],math:mathScreens,geometry:theoryScreens,pythagoras:pythagorasScreens,primes:[primeScreen],factors:factorScreens,spelling:spellingScreens,music:musicScreens,
    abc:["abcScreen","abcTheoryScreen","abcSettingsScreen","abcPracticeScreen","abcResultScreen"].map(get),wordClass:["wordClassScreen","wordClassTheoryScreen","wordClassSettingsScreen","wordClassPracticeScreen","wordClassResultScreen"].map(get),style:["styleScreen","styleTheoryScreen","styleSettingsScreen","stylePracticeScreen","styleResultScreen"].map(get),tracing:["tracingSettingsScreen","tracingPracticeScreen","tracingResultScreen"].map(get)};
  const actions={
    "english-school":()=>get("schoolVocabularyButton").click(),"english-custom":()=>get("customVocabularyButton").click(),"english-grammar":()=>grammarController.openTasks(),"english-packs":()=>openLearningScreen(get("learningPackScreen")),
    "german-abc":()=>abcController.openTasks(),"german-tracing":()=>tracingController.openSettings("letters"),"german-comma":()=>spellingController.openSettings("germanScreen","comma"),"german-case":()=>spellingController.openSettings("germanScreen","case"),"german-mixed":()=>spellingController.openSettings("germanScreen","mixed"),"german-classes":()=>wordClassController.openTasks(),"german-style":()=>styleController.openTasks(),
    "math-integer":()=>chooseMathMode("integer"),"math-fraction":()=>chooseMathMode("fraction"),"math-klapustri":()=>chooseMathMode("klapustri"),"math-planes":()=>geometryController.openTasks("planes"),"math-solids":()=>geometryController.openTasks("solids"),"math-pythagoras":()=>pythagorasController.openTasks(),"math-primes":()=>openLearningScreen(primeScreen),"math-factors":()=>factorController.openSettings(),
    "music-notes":()=>musicController.openTasks(),"music-tracing":()=>tracingController.openSettings("clefs")};
  function reset(){group=null;subject=null;entry=null;returnedFrom=null;}
  function preservesTrail(screen){return screen.id==="settingsSubjectsScreen"||!!group&&(settingsView.isPage(screen)||subjectSettingsScreens.includes(screen)||!!entry&&flows[entry.flow].includes(screen));}
  function changed(previous,screen){
    if(subjectSettingsScreens.includes(screen))entry=null;
    if(group&&screen===settingsScreen&&previous!==screen)returnedFrom=previous;
    if(group&&!preservesTrail(screen))reset();
  }
  function openGroup(id){const next=catalog.group(id);if(!next)return;group=next;subject=null;entry=null;returnedFrom=null;view.subjects(group,openSubject);openLearningScreen(get("subjectSettingsListScreen"));}
  function openSubject(id){const next=catalog.subject(id);if(!group||next?.group!==group.id)return;subject=next;entry=null;view.options(subject,openEntry);openLearningScreen(get("subjectSettingsOptionsScreen"));}
  function openEntry(id){const next=catalog.entry(id);if(currentScreen!==get("subjectSettingsOptionsScreen")||!subject||next?.subject!==subject.id)return;entry=next;actions[next.id]();if(currentScreen.id!==next.target)entry=null;mathNavigation.refresh();updateNavigation();}
  function resolve(screen){
    if(screen===get("subjectSettingsListScreen")){if(!group)return settingsScreen;view.subjects(group,openSubject);}
    if(screen===get("subjectSettingsOptionsScreen")){if(!group||subject?.group!==group.id)return settingsScreen;view.options(subject,openEntry);}
    return screen;
  }
  function backTarget(screen){return entry&&screen.id===entry.target?get("subjectSettingsOptionsScreen"):null;}
  function snapshot(){return {group:group?.id||null,subject:subject?.id||null,entry:entry?.id||null};}
  function restore(route,screen){
    reset();const nextGroup=catalog.group(route?.group),nextSubject=catalog.subject(route?.subject),nextEntry=catalog.entry(route?.entry);
    if(!nextGroup||route?.subject!==null&&(!nextSubject||nextSubject.group!==nextGroup.id)||route?.entry!==null&&(!nextEntry||nextEntry.subject!==nextSubject?.id))return subjectSettingsScreens.includes(screen)?settingsScreen:screen;
    group=nextGroup;subject=nextSubject||null;entry=nextEntry||null;
    if(!preservesTrail(screen)){reset();return screen;}
    return resolve(screen);
  }
  function initialize(){
    view.initialize();get("settingsMajorSubjectsButton").addEventListener("click",()=>openGroup("major"));get("settingsMinorSubjectsButton").addEventListener("click",()=>openGroup("minor"));
    // Existing Settings navigation runs first. A cancelled editor leave must keep this scope.
    get("settingsButton").addEventListener("click",()=>{if(currentScreen!==settingsScreen)return;if(group&&returnedFrom&&utilityReturnTrail.at(-1)!==returnedFrom)utilityReturnTrail.push(returnedFrom);reset();mathNavigation.refresh();});
    mathNavigation.addTopicAdapter("subject-settings",{snapshot,restore});
  }
  return Object.freeze({initialize,resolve,changed,preservesTrail,backTarget});
})();
