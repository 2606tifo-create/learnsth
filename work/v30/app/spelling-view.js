function createSpellingView(catalog){
  const get=id=>document.getElementById(id),buttons=new Map(),theoryReady=new Set();
  let liveProgressRound;
  const node=(tag,text,cls='')=>{const element=document.createElement(tag);element.className=cls;if(text!==undefined)element.textContent=String(text);return element;};
  function theory(kind='comma'){
    if(theoryReady.has(kind))return;theoryReady.add(kind);const target=get(kind==='case'?'caseTheoryBody':'commaTheoryBody');
    for(const [id,rule] of Object.entries(catalog.rules).filter(([id])=>id.startsWith('case-')===(kind==='case'))){
      const article=node('article',undefined,'geometry-panel');article.append(node('h2',rule.title),node('p',rule.explanation),node('p',rule.example,'spelling-example'));
      target.appendChild(article);
    }
    if(kind==='comma')target.appendChild(node('p','Nicht jede Stelle mit „und“, „oder“ oder „zu“ verlangt ein Komma. Wir verwenden eindeutige Aufgaben und unterscheiden die Satzstruktur.','geometry-note'));
  }
  function segments(target,state){
    target.hidden=!state.stage;
    if(target.hidden){target.replaceChildren();return;}
    const wrongIds=new Set(state.wrong.map(item=>item.id)),graded=state.correct+state.incorrect;
    const labels={pending:'offen',correct:'richtig',incorrect:'falsch'};
    const tones=state.questions.map((task,index)=>index>=graded?'pending':wrongIds.has(task.id)?'incorrect':'correct');
    const live=target.id==='spellingFixedProgress';
    if(!live||liveProgressRound!==state.id||target.children.length!==tones.length){
      target.replaceChildren(...tones.map(()=>{
        const segment=node('span');segment.setAttribute('aria-hidden','true');return segment;
      }));
    }
    if(live)liveProgressRound=state.id;
    tones.forEach((tone,index)=>{
      const segment=target.children[index];
      if(segment.dataset.tone===tone)return;
      segment.dataset.tone=tone;segment.textContent=tone==='pending'?'':tone==='correct'?'✓':'×';
    });
    target.setAttribute('aria-label',tones.map((tone,index)=>'Text '+(index+1)+': '+labels[tone]).join(', '));
  }
  function progress(state){
    const percent=(state.correct+state.incorrect)/state.questions.length*100;
    get('spellingCounter').textContent=(state.index+1)+' / '+state.questions.length+' · '+state.correct+' fehlerfrei';
    const track=get('spellingProgress');track.hidden=!!state.stage;
    if(!track.hidden){
      get('spellingProgressFill').style.width=percent+'%';
      track.style.setProperty('--progress-end',percent+'%');
      track.setAttribute('aria-valuenow',String(Math.round(percent)));
    }
    segments(get('spellingFixedProgress'),state);
  }
  function decisions(state){
    const item=state.questions[state.index],graded=!!state.feedback;
    for(const position of item.positions){
      const button=buttons.get(position.id),found=state.decisions.found.includes(position.id),wrong=state.decisions.wrong.includes(position.id),missed=graded&&item.targets.some(target=>target.id===position.id)&&!found;
      const selected=found||wrong,tone=graded?(found?'found':missed?'missed':wrong?'wrong':'neutral'):(selected?'selected':'neutral');if(button.dataset.tone!==tone)button.dataset.tone=tone;button.disabled=graded;
      if(item.kind==='case'){
        const lower=position.expected.toLowerCase(),text=graded?(found||missed?position.expected:lower):(selected?lower.replace(/\p{L}/u,letter=>letter.toLocaleUpperCase('de')):lower);button.textContent=text+(graded&&wrong?' ×':'');
        button.setAttribute('aria-label',text+(graded?(wrong?' – bleibt klein':missed?' – fehlende Großschreibung':found?' – richtig großgeschrieben':' – bleibt klein'):(selected?' – Großschreibung ausgewählt':' – auswählen')));
      }else{button.textContent=graded?(found||missed?',':wrong?'×':'·'):(selected?',':'·');button.setAttribute('aria-label',(graded?(found?'Komma gesetzt':missed?'Fehlendes Komma':wrong?'Hier steht kein Komma':'Keine Markierung'):(selected?'Komma ausgewählt':'Komma auswählen'))+' nach „'+item.tokens[position.index]+'“');}
      button.setAttribute('aria-pressed',String(selected));
    }
  }
  function decision(){const target=get('spellingDecision');target.textContent='';target.classList.remove('is-incorrect');}
  function question(state,onChoose){
    const item=state.questions[state.index],target=get('spellingText');target.replaceChildren();buttons.clear();
    const isCase=item.kind==='case';get('spellingPracticeTitle').textContent=state.stage?.title||(isCase?'Groß und klein':'Kommas setzen');get('spellingTaskTitle').textContent=isCase?'Welche Wörter beginnen groß?':'Setze die fehlenden Kommas.';get('spellingTaskInstruction').textContent=isCase?'Markiere die Wörter, die großgeschrieben werden sollen. Erneutes Tippen hebt die Auswahl auf. Prüfe danach mit Text auswerten.':'Markiere die gewünschten Kommas. Erneutes Tippen entfernt sie. Prüfe danach mit Text auswerten.';
    get('spellingDecision').textContent='';get('spellingSolution').hidden=true;get('spellingSolution').textContent='';get('spellingFinishButton').hidden=false;get('spellingNextButton').hidden=true;renderAnswerVerdict(get('spellingFeedback'),null);
    item.tokens.forEach((token,index)=>{
      const unit=node('span',undefined,'spelling-unit');
      if(isCase){const position=item.positions[index],button=node('button',token.toLowerCase(),'spelling-gap spelling-word');button.type='button';button.dataset.position=position.id;button.addEventListener('click',()=>onChoose(position.id));unit.appendChild(button);buttons.set(position.id,button);}
      else {unit.appendChild(node('span',token));
      const position=item.positions[index];if(position){const button=node('button','·','spelling-gap');button.type='button';button.dataset.position=position.id;button.addEventListener('click',()=>onChoose(position.id));unit.appendChild(button);buttons.set(position.id,button);}
      }
      target.appendChild(unit);if(index<item.tokens.length-1)target.appendChild(node('span',' '));
    });
    animateUpdatedPracticeQuestion(target,state);
    decisions(state);progress(state);if(state.lastDecision&&!state.feedback)decision(state.lastDecision);if(state.feedback)finished(state);
  }
  function finished(state){
    decisions(state);progress(state);get('spellingDecision').textContent='';renderAnswerVerdict(get('spellingFeedback'),state.feedback.status,state.feedback.message);
    const task=state.questions[state.index],solution=get('spellingSolution');
    solution.hidden=task.kind==='case';
    solution.textContent=solution.hidden?'':task.correctText;
    get('spellingFinishButton').hidden=true;get('spellingNextButton').hidden=false;get('spellingNextButton').textContent=state.index===state.questions.length-1?'Ergebnis ansehen':'Weiter';
  }
  function summary(data){
    const message=data.unavailable?'Dein aktueller Kontostand ist noch nicht verfügbar.':data.damaged?'Ein gespeicherter Rechtschreibeintrag ist beschädigt oder widersprüchlich. Die Originale bleiben erhalten.':data.pending?'Ein Ergebnis konnte noch nicht dauerhaft gespeichert werden. Behalte diese Seite geöffnet und versuche es erneut.':data.temporary?'Deine Ergebnisse bleiben nur in dieser geöffneten Seite gespeichert.':'';
    for(const id of['spellingLiveSaveStatus','spellingResultSaveStatus'])get(id).textContent=message;
    for(const id of['spellingProgressRetry','spellingResultRetry'])get(id).hidden=!data.pending||data.unavailable||data.damaged;
  }
  function result(state){
    get('spellingResultTitle').textContent=state.stage?.title||'Runde geschafft';
    segments(get('spellingFixedResultProgress'),state);
    get('spellingNewButton').textContent=state.stage?'Stufe wiederholen':'Neue Texte';
    get('spellingChooseButton').textContent=state.stage?'Stufen wählen':'Thema wählen';
    get('spellingResultSummary').textContent=state.correct+' von '+state.questions.length+' Texten fehlerfrei';
    for(const[id,value]of[['spellingResultTotal',state.questions.length],['spellingResultCorrect',state.correct],['spellingResultIncorrect',state.incorrect],['spellingResultRate',Math.round(state.correct/state.questions.length*100)+' %']])get(id).textContent=String(value);
    get('spellingWrongButton').hidden=state.wrong.length===0;
    get('spellingResultByKind').textContent=['comma','case'].map(kind=>{const count=state.questions.filter(item=>item.kind===kind).length,wrong=state.wrong.filter(item=>item.kind===kind).length;return count?(kind==='comma'?'Kommas':'Groß/Klein')+': '+(count-wrong)+' / '+count+' fehlerfrei':'';}).filter(Boolean).join(' · ');
  }
  function selection(options){
    for(const[id,kind]of[['spellingCommaOption','comma'],['spellingCaseOption','case'],['spellingBothOption','mixed']])get(id).setAttribute('aria-pressed',String(options.kind===kind));
    const fixed=options.mode==='fixed';
    get('spellingModeChoice').hidden=false;
    const fixedRadio=get('spellingFixedMode');
    get('spellingRandomMode').checked=!fixed;fixedRadio.checked=fixed;
    fixedRadio.disabled=options.kind!=='case';
    fixedRadio.closest('label').title=fixedRadio.disabled?'Feste Aufgaben gibt es hier für Groß- und Kleinschreibung.':'';
    get('spellingFixedPanel').hidden=!fixed;
    get('spellingTopicChoices').hidden=fixed;
    get('spellingDifficultyGroup').hidden=options.kind==='comma'||fixed;
    get('spellingSelectionDescription').hidden=fixed;
    get('spellingStartButton').hidden=fixed;
    for(const button of get('spellingDifficultyChoices').querySelectorAll('button'))button.setAttribute('aria-pressed',String(button.dataset.spellingLevel===options.level));
    get('spellingSelectionDescription').textContent=options.kind==='comma'?'Setze die fehlenden Kommas in sechs kurzen Texten.':options.kind==='case'?'Finde die großzuschreibenden Wörter in sechs Texten.':'Kommas und Groß-/Kleinschreibung wechseln sich ab: je drei Texte, mit klarer Aufgabe pro Text.';
  }
  function stages(onStart){
    germanFixedStages.renderStages(get('spellingFixedStages'),'case',catalog.fixedStages,onStart);
  }
  return Object.freeze({theory,question,decisions,decision,finished,summary,result,selection,stages});
}
