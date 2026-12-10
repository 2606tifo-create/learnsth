function createSubjectHubCatalog(){
  const groups={grammar:"Grammatik",spelling:"Rechtschreibung",language:"Sprache",abc:"ABC",writing:"Schreiben"};
  const rows=[];
  const parents={irregularSettingsScreen:"englishScreen",irregularTheoryScreen:"englishScreen",grammarLearnScreen:"grammarTensesScreen",grammarSelectionScreen:"grammarTensesScreen",vocabularyHubScreen:"englishScreen",learningPackScreen:"englishScreen",commaTheoryScreen:"spellingScreen",caseTheoryScreen:"spellingScreen",spellingSettingsScreen:"germanScreen",wordClassTheoryScreen:"wordClassScreen",wordClassSettingsScreen:"wordClassScreen",styleTheoryScreen:"styleScreen",styleSettingsScreen:"styleScreen",abcTheoryScreen:"abcScreen",abcSettingsScreen:"abcScreen",musicTheoryScreen:"musicNotesScreen",musicSettingsScreen:"musicTasksHubScreen"};
  function add(subject,kind,group,key,title,target,flow){rows.push(Object.freeze({id:subject+"-"+kind+"-"+key,subject,kind,group,groupTitle:groups[group],title,target,flow,parent:target==="tracingSettingsScreen"?(subject==="german"?"abcScreen":"musicScreen"):parents[target]}));}
  add("english","theory","grammar","tenses","Zeitformen","grammarLearnScreen","grammar");
  add("english","tasks",null,"vocabulary","Vokabeln","vocabularyHubScreen","vocabulary");
  add("english","tasks",null,"packs","Lernpakete","learningPackScreen","packs");
  add("english","tasks","grammar","irregular","Irregular Verbs","irregularSettingsScreen","irregular");
  add("english","theory","grammar","irregular","Irregular Verbs","irregularTheoryScreen","irregular");
  add("english","tasks","grammar","tenses","Zeitformen","grammarSelectionScreen","grammar");
  for(const [key,title,theory]of [["comma","Kommasetzung","commaTheoryScreen"],["case","Groß- und Kleinschreibung","caseTheoryScreen"]]){
    add("german","theory","spelling",key,title,theory,"spelling");
    add("german","tasks","spelling",key,title,"spellingSettingsScreen","spelling");
  }
  for(const kind of ["theory","tasks"]){
    add("german",kind,"language","classes","Wortarten erkennen",kind==="theory"?"wordClassTheoryScreen":"wordClassSettingsScreen","wordClass");
    add("german",kind,"language","style","Nominalstil und Verbalstil",kind==="theory"?"styleTheoryScreen":"styleSettingsScreen","style");
    add("german",kind,"abc","alphabet","Alphabetische Reihenfolge",kind==="theory"?"abcTheoryScreen":"abcSettingsScreen","abc");
  }
  add("german","tasks","abc","tracing","Buchstaben nachziehen","tracingSettingsScreen","tracing");
  add("music","theory",null,"notes","Noten und Schlüssel lesen","musicTheoryScreen","music");
  add("music","tasks",null,"notes","Noten lesen","musicSettingsScreen","music");
  add("music","tasks","writing","tracing","Schlüssel nachziehen","tracingSettingsScreen","tracing");
  const mathGroups=Object.freeze([
    {id:"arithmetic",title:"Arithmetik",theory:["fractionTheoryButton","klapustriTheoryButton","signTheoryButton","termTheoryButton"],tasks:["mentalArithmeticButton"]},
    {id:"geometry",title:"Geometrie",theory:["theoryPlanesButton","theorySolidsButton","pythagorasTheoryButton"],tasks:["geometryPlanesTasksButton","geometrySolidsTasksButton","pythagorasTasksButton"]},
    {id:"numbers",title:"Zahlentheorie",theory:["primeTheoryButton","factorTheoryButton"],tasks:["primeTasksButton","factorTasksButton"]}
  ].map(row=>Object.freeze({...row,theory:Object.freeze(row.theory),tasks:Object.freeze(row.tasks)})));
  return Object.freeze({rows:Object.freeze(rows),mathGroups,entry:id=>rows.find(r=>r.id===id)||null,entries:(subject,kind)=>Object.freeze(rows.filter(r=>r.subject===subject&&r.kind===kind))});
}
