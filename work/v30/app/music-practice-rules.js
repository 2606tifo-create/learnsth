function createMusicPracticeRules(music,rounds){
  const french=["Do","Ré","Mi","Fa","Sol","La","Si"],semitones=[0,2,4,5,7,9,11];
  function config(value){
    if(!value||!["treble","bass","mixed"].includes(value.clef)||!Object.hasOwn(music.levels,value.level))throw Error("Schlüssel und Schwierigkeit auswählen.");
    const result={clef:value.clef,level:value.level,naming:value.naming??"german",input:value.input??"names",sharps:value.sharps??false,flats:value.flats??false};
    if(!["german","french"].includes(result.naming)||!["names","piano"].includes(result.input)||typeof result.sharps!=="boolean"||typeof result.flats!=="boolean")throw Error("Ungültige Notenauswahl.");
    return Object.freeze(result);
  }
  function name(clef,step,accidental,naming){
    const note=music.note(clef,step);if(![null,"sharp","flat"].includes(accidental))throw Error("Ungültiges Vorzeichen.");
    if(naming==="german")return music.alteredName(clef,step,accidental);
    if(naming!=="french")throw Error("Unbekanntes Notennamensystem.");
    return french[music.names.indexOf(note.name)]+(accidental==="sharp"?"♯":accidental==="flat"?"♭":"");
  }
  function pitch(clef,step,accidental=null){
    const value=music.note(clef,step);if(![null,"sharp","flat"].includes(accidental))throw Error("Ungültiges Vorzeichen.");
    return (semitones[music.names.indexOf(value.name)]+(accidental==="sharp"?1:accidental==="flat"?-1:0)+12)%12;
  }
  function bank(settings,random){
    const keys=settings.clef==="mixed"?["treble","bass"]:[settings.clef],accidentals=[null,...(settings.sharps?["sharp"]:[]),...(settings.flats?["flat"]:[])];
    const [low,high]=music.levels[settings.level];
    const choices=Object.freeze([...new Set(accidentals.flatMap(acc=>Array.from({length:7},(_,index)=>name("treble",5+index,acc,settings.naming))))]);
    const result=keys.flatMap(clef=>Array.from({length:high-low+1},(_,index)=>low+index).flatMap(step=>accidentals.map(accidental=>Object.freeze({...music.note(clef,step),id:"note-"+clef+"-"+step+"-"+(accidental||"natural"),accidental,answer:name(clef,step,accidental,settings.naming),pitch:pitch(clef,step,accidental),choices}))));
    for(let index=result.length-1;index>0;index--){const draw=Number(random()),other=Number.isFinite(draw)?Math.max(0,Math.min(index,Math.floor(draw*(index+1)))):0;[result[index],result[other]]=[result[other],result[index]];}
    return result;
  }
  function start(value,random=Math.random,restricted=null){
    const settings=config(value);let questions=bank(settings,random);
    if(restricted){const ids=new Set(restricted);questions=questions.filter(q=>ids.has(q.id));if(!questions.length)throw Error("Keine passenden Wiederholungsnoten.");}
    questions=Object.freeze(questions);
    return {config:settings,questions,current:questions[0],index:0,serial:1,correct:0,attempts:0,wrong:[],feedback:null,finished:false};
  }
  function answer(state,value,serial){
    if(!state||state.finished||state.serial!==serial)return null;
    const current=state.current,piano=state.config.input==="piano",choices=piano?Array.from({length:12},(_,n)=>"pitch:"+n):current.choices;
    if(!choices.includes(value))return null;
    const expected=piano?"pitch:"+current.pitch:current.answer;
    // Retain the shared exact local-round grader; only practice pacing changes.
    const attempt=rounds.start([{...current,answer:expected,choices}]);
    if(!rounds.answer(attempt,value))return null;
    state.attempts++;
    if(!attempt.correct){state.feedback="incorrect";if(!state.wrong.some(q=>q.id===current.id))state.wrong.push(current);return false;}
    state.correct++;state.feedback="correct";state.index=(state.index+1)%state.questions.length;state.current=state.questions[state.index];state.serial++;
    return true;
  }
  function finish(state){if(!state||state.finished)return false;state.finished=true;state.feedback=null;return true;}
  function pianoLabel(value,settings){
    if(!Number.isInteger(value)||value<0||value>11)throw Error("Unbekannte Klaviertaste.");
    const names=[];
    for(const acc of [null,...(settings.sharps?["sharp"]:[]),...(settings.flats?["flat"]:[])])for(let index=0;index<7;index++){const step=5+index;if(pitch("treble",step,acc)===value)names.push(name("treble",step,acc,settings.naming));}
    return [...new Set(names)].join(" / ");
  }
  return Object.freeze({config,name,pitch,start,answer,finish,pianoLabel});
}
