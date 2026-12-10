function createLearningPackSession(options){
  const {rules,store}=options;let event=null,owner=null,binding=null;const paperResults=new Map(),vocabularyResults=new Map(),grammarResults=new Map();
  function clearResults(){paperResults.clear();vocabularyResults.clear();grammarResults.clear();}
  function allowed(){try{options.guard();return !!event&&owner===options.owner();}catch(_){return false;}}
  const part=()=>event?.parts.find(row=>!row.completed)||null;
  function matched(){
    if(!allowed()||!binding||binding.kind!==part()?.kind)return false;
    if(binding.kind==='grammar'){const source=options.grammar();return source?.learningPackToken===binding.token&&source.mode===event.modes.grammar;}
    const source=options.vocabulary();return source.token===binding.token&&source.mode===event.modes.vocabulary&&source.cardIds.length>0&&source.cardIds.every(id=>event.cardIds.includes(id));
  }
  function observe(){
    if(!matched())return;
    if(binding.kind==='grammar'){const state=options.grammar();if(state.finished)grammarResults.set(state,state.results.map(result=>({key:'grammar:'+result.task.tense,correct:result.correct})));else grammarResults.delete(state);return;}
    const source=options.vocabulary();
    if(event.modes.vocabulary==='paper'){const result=source.paperResult;if(result&&!paperResults.has(result))paperResults.set(result,result.rows.map(row=>({cardId:row.cardId,wasCorrect:row.correct})));}
    else if(source.finished){const ids=source.ratingIds,rows=options.ratings(ids);if(rows.length!==new Set(ids).size)throw Error('Eine Bewertung wurde in einem anderen Tab geändert. Der bisherige Stand bleibt erhalten.');vocabularyResults.set(source.round,rows);}
    else vocabularyResults.delete(source.round);
  }
  function ready(){if(!matched())return false;observe();return binding.kind==='grammar'?options.grammar().finished:options.vocabulary().finished;}
  function show(){if(!allowed())return false;options.openRun();options.changed();return true;}
  function launch(){
    if(!allowed())return false;const next=part();if(!next)return show();
    if(next.kind==='vocabulary'){
      const cards=event.cardIds.map(id=>options.card(id));
      if(cards.some((card,index)=>!card||card.id!==event.cardIds[index]))throw Error('Nicht alle ursprünglichen Wortfassungen sind gerade verfügbar. Deine bisherigen Ergebnisse bleiben erhalten.');
      clearResults();const token={};if(!options.startVocabulary(cards,event.modes.vocabulary,token))throw Error('Die Vokabelrunde konnte nicht gestartet werden.');binding={kind:'vocabulary',token};
    }else{clearResults();const token={};if(!options.startGrammar(event.grammarIds,event.modes.grammar,token))throw Error('Die Grammatikrunde ist gerade nicht verfügbar.');binding={kind:'grammar',token};}
    options.changed();return true;
  }
  function start(definition,resolved,modes){
    options.guard();if(resolved.missing.length||!resolved.cardIds.length&&!resolved.grammarIds.length)throw Error('Wähle mindestens einen verfügbaren Inhalt.');
    const used=new Set(),allocation=resolved.bySource.filter(row=>row.cardIds.length).map(row=>{const ids=row.cardIds.filter(id=>!used.has(id));ids.forEach(id=>used.add(id));return {key:row.key,cardIds:ids};}).filter(row=>row.cardIds.length);
    const selected=new Set(resolved.bySource.map(row=>row.key)),sources=definition.sources.filter(source=>selected.has(rules.sourceKey(source)));
    const parts=[...(resolved.cardIds.length?['vocabulary']:[]),...(resolved.grammarIds.length?['grammar']:[])].map(kind=>({kind,completed:false,correct:0,incorrect:0,bySource:[]}));
    const saved=store.saveRun({pack:definition.pack,definition:definition.id,name:definition.name,sources,cardIds:resolved.cardIds,grammarIds:resolved.grammarIds,allocation,modes,parts},[]);
    event=saved.event;owner=options.owner();binding=null;clearResults();show();return launch();
  }
  function openSaved(row){options.guard();event=row.event;owner=options.owner();binding=null;clearResults();return show();}
  function resume(){
    if(!allowed())return false;if(!part())return show();if(!matched())return launch();
    if(binding.kind==='grammar'){if(options.grammar().finished)options.openGrammarResult();else options.resumeGrammar();}
    else options.resumeVocabulary();options.changed();return true;
  }
  function results(){
    if(!ready())throw Error('Schließe zuerst den aktuellen Abschnitt ab.');
    if(binding.kind==='grammar'){
      const state=options.grammar();if(state.results.length!==state.tasks.length)throw Error('Die Grammatikrunde ist noch nicht vollständig.');
      return [...grammarResults.values()].flat();
    }
    let answers;
    if(event.modes.vocabulary==='paper'){observe();answers=[...paperResults.values()].flat();}
    else{
      const ids=options.vocabulary().ratingIds;if(ids.some(id=>typeof id!=='string'))throw Error('Nicht alle Antworten besitzen eine sichere Bewertungskennung.');
      const captured=[...vocabularyResults.values()].flat();answers=options.ratings(captured.map(answer=>answer.id));if(answers.length!==captured.length)throw Error('Eine frühere Bewertung wurde in einem anderen Tab rückgängig gemacht. Starte den offenen Abschnitt erneut; die Originale bleiben erhalten.');
    }
    const allocation=new Map(event.allocation.flatMap(row=>row.cardIds.map(id=>[id,row.key])));
    return answers.map(answer=>{const key=allocation.get(answer.cardId);if(!key)throw Error('Eine Antwort gehört nicht zu dieser Paketauswahl.');return {key,correct:answer.wasCorrect};});
  }
  function complete(){
    if(!allowed())return false;const current=part();if(!current)return show();
    const answers=results(),counts=new Map();let correct=0;
    for(const answer of answers){if(typeof answer.correct!=='boolean'||!event.sources.some(source=>rules.sourceKey(source)===answer.key))throw Error('Unpassende Paketauswertung.');const row=counts.get(answer.key)||{key:answer.key,correct:0,incorrect:0};row[answer.correct?'correct':'incorrect']++;counts.set(answer.key,row);if(answer.correct)correct++;}
    const completed={kind:current.kind,completed:true,correct,incorrect:answers.length-correct,bySource:[...counts.values()]};
    const parts=event.parts.map(row=>row===current?completed:row),saved=store.saveRun({...event,parts},[event.id]);event=saved.event;binding=null;clearResults();
    if(part())return launch();return show();
  }
  function step(){if(!allowed())return false;return ready()?complete():resume();}
  function restart(){if(!allowed()||!part())return false;binding=null;clearResults();return launch();}
  function matches(screen){
    if(!matched())return false;
    return binding.kind==='grammar'?['grammarExerciseScreen','grammarPaperScreen','grammarResultScreen'].includes(screen.id):['quizScreen','finishScreen','paperScreen','paperResultScreen'].includes(screen.id);
  }
  function info(){return allowed()&&part()?{label:event.name+' · Lernpaket · '+(part().kind==='vocabulary'?'Vokabeln':'Grammatik')}:null;}
  return Object.freeze({start,openSaved,resume,step,restart,observe,ready,matches,info,event:()=>allowed()?event:null,context:()=>({matched:matched(),ready:ready()}),nextKind:()=>part()?.kind==='vocabulary'&&event.parts.some(row=>row.kind==='grammar'&&!row.completed)?'grammar':null});
}
