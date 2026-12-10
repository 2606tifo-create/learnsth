function createSubjectSettingsCatalog(){
  const groups=Object.freeze([{id:"major",title:"Hauptfächer"},{id:"minor",title:"Nebenfächer"}].map(Object.freeze));
  const subjects=Object.freeze([["english","major","Englisch","englishSubjectButton"],["german","major","Deutsch","germanSubjectButton"],["math","major","Mathematik","mathSubjectButton"],["music","minor","Musik","musicSubjectButton"]].map(([id,group,title,icon])=>Object.freeze({id,group,title,icon})));
  const entries=Object.freeze([
    ["english-school","english","Schulvokabeln","selectionScreen","vocabulary"],["english-custom","english","Eigene Vokabeln","customListsScreen","vocabulary"],["english-grammar","english","Grammatik","grammarSelectionScreen","grammar"],["english-packs","english","Lernpakete","learningPackScreen","packs"],
    ["german-abc","german","ABC","abcSettingsScreen","abc"],["german-tracing","german","Buchstaben nachzeichnen","tracingSettingsScreen","tracing"],["german-comma","german","Kommas","spellingSettingsScreen","spelling"],["german-case","german","Groß- und Kleinschreibung","spellingSettingsScreen","spelling"],["german-mixed","german","Kommas und Groß-/Kleinschreibung","spellingSettingsScreen","spelling"],["german-classes","german","Wortarten","wordClassSettingsScreen","wordClass"],["german-style","german","Stil","styleSettingsScreen","style"],
    ["math-integer","math","Normale Zahlen und Vorzeichen","mathSettingsScreen","math"],["math-fraction","math","Brüche","mathSettingsScreen","math"],["math-klapustri","math","KlaPuStri und Terme","mathSettingsScreen","math"],["math-planes","math","Flächen","theoryModesScreen","geometry"],["math-solids","math","Körper","theoryModesScreen","geometry"],["math-pythagoras","math","Pythagoras","pythagorasSettingsScreen","pythagoras"],["math-primes","math","Primzahlen","primeScreen","primes"],["math-factors","math","Primfaktorzerlegung","factorSettingsScreen","factors"],
    ["music-notes","music","Noten lesen","musicSettingsScreen","music"],["music-tracing","music","Notenschlüssel nachzeichnen","tracingSettingsScreen","tracing"]
  ].map(([id,subject,title,target,flow])=>Object.freeze({id,subject,title,target,flow})));
  const find=(items,id)=>typeof id==="string"?items.find(item=>item.id===id):undefined;
  return Object.freeze({groups,subjects,entries,group:id=>find(groups,id),subject:id=>find(subjects,id),entry:id=>find(entries,id)});
}
