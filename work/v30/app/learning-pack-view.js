function createLearningPackView(rules){
  const get=id=>document.getElementById(id),node=(tag,text,cls='')=>{const item=document.createElement(tag);item.className=cls;if(text!==undefined)item.textContent=String(text);return item;};
  const button=(text,action,cls='secondary-button')=>{const item=node('button',text,cls);item.type='button';item.addEventListener('click',action);return item;};
  const sourceName=(source,descriptors)=>descriptors.find(item=>rules.sourceKey(item)===rules.sourceKey(source))?.label||'Nicht verfügbar: '+source.id;
  function status(data){
    const message=data.unavailable?'Dein Kontostand ist gerade nicht verfügbar.':data.damaged?'Ein gespeicherter Paketstand ist beschädigt. Die Originale bleiben erhalten.':data.pending?'Noch nicht dauerhaft gespeichert. Behalte diese Seite geöffnet und versuche es erneut.':data.temporary?'Die neuen Lernpakete bleiben nur in dieser geöffneten Seite gespeichert.':'';
    for(const id of['packStatus','packEditorStatus','packDetailStatus','packRunStatus'])get(id).textContent=message;
    for(const id of['packRetryButton','packEditorRetry'])get(id).hidden=!data.pending||data.unavailable||data.damaged;
  }
  function overview(data,onOpen,onVersion){
    status(data);const target=get('learningPackList');target.replaceChildren();
    for(const row of data.packs.slice().sort((left,right)=>left.event.name.localeCompare(right.event.name))){
      const card=button('',()=>onOpen(row.id),'module-card available'),copy=node('span',undefined,'pack-card-copy');copy.append(node('strong',row.event.name),node('span',row.event.sources.filter(source=>source.kind!=='grammar').length+' Vokabelauswahlen · '+row.event.sources.filter(source=>source.kind==='grammar').length+' Grammatikthemen','geometry-note'));card.appendChild(copy);target.appendChild(card);
    }
    if(!data.packs.length&&!data.unavailable)target.appendChild(node('p','Stelle dein erstes Lernpaket zusammen.','geometry-note'));
    const conflicts=get('learningPackConflicts');conflicts.replaceChildren();
    for(const row of data.conflicts){const panel=node('article',undefined,'geometry-panel');panel.append(node('h2','Mehrere Fassungen'),node('p','Dieses Paket wurde gleichzeitig verändert. Öffne eine Fassung und prüfe sie vor dem Speichern. Alle ursprünglichen Fassungen bleiben erhalten.'));row.versions.forEach((event,index)=>panel.appendChild(button('Fassung '+(index+1)+': '+event.name,()=>onVersion(row.id,event.id))));conflicts.appendChild(panel);}
    if(data.runConflicts.length)conflicts.appendChild(node('p','Ein Lernlauf wurde gleichzeitig geändert. Seine Fassungen bleiben erhalten und werden nicht doppelt gezählt.','geometry-note'));
  }
  function checkbox(source,descriptors,selected,onToggle){
    const key=rules.sourceKey(source),descriptor=descriptors.find(item=>rules.sourceKey(item)===key),label=node('label',undefined,'pack-source-row'),input=node('input');input.type='checkbox';input.dataset.packSource=key;input.checked=selected.has(key);input.addEventListener('change',()=>onToggle(source,input.checked));
    const copy=node('span',undefined,'pack-source-copy');copy.appendChild(node('span',descriptor?.label||sourceName(source,descriptors)));
    if(!descriptor||descriptor.available===false)copy.appendChild(node('small','Nicht verfügbar – abwählen oder später erneut öffnen.','geometry-note'));
    label.append(input,copy);return label;
  }
  function sync(id,selected){for(const input of get(id).querySelectorAll('input'))if(input.dataset.packSource)input.checked=selected.has(input.dataset.packSource);}
  function editor(draft,descriptors,onToggle){
    get('packName').value=draft.name;get('learningPackEditorTitle').textContent=draft.pack?'Lernpaket bearbeiten':'Lernpaket erstellen';get('packEditorError').textContent=draft.conflict?'Speichern übernimmt diese geprüfte Fassung. Alle bisherigen Fassungen bleiben erhalten.':'';
    const target=get('packEditorSources');target.replaceChildren();const groups=new Map();
    for(const source of descriptors){const category=source.category||'Weitere Inhalte';if(!groups.has(category))groups.set(category,[]);groups.get(category).push(source);}
    for(const source of draft.sources)if(!descriptors.some(item=>rules.sourceKey(item)===rules.sourceKey(source))){if(!groups.has('Nicht verfügbare Inhalte'))groups.set('Nicht verfügbare Inhalte',[]);groups.get('Nicht verfügbare Inhalte').push(source);}
    for(const [category,sources]of groups){
      const block=node('details',undefined,'geometry-panel pack-source-group');block.appendChild(node('summary',category));
      for(const source of sources){block.appendChild(checkbox(source,descriptors,draft.selected,onToggle));
        if(source.words){const words=node('details',undefined,'pack-word-choices'),body=node('div');words.append(node('summary','Einzelne Wörter auswählen'),body);let ready=false;
          words.addEventListener('toggle',()=>{if(!words.open||ready)return;ready=true;try{for(const card of source.words()){const ref={kind:'word',id:card.id},meta={...ref,label:card.english+' – '+vocabularyText.german(card)};body.appendChild(checkbox(ref,[meta],draft.selected,onToggle));}}catch(_){body.appendChild(node('p','Die Wörter sind gerade nicht verfügbar. Deine Auswahl bleibt erhalten.','geometry-note'));}});block.appendChild(words);
        }
      }
      target.appendChild(block);
    }
    get('packEditorCount').textContent=draft.selected.size+' Inhalte ausgewählt';
  }
  function detail(row,descriptors,selected,modes,onToggle,runs,onRun){
    get('packDetailTitle').textContent=row.event.name;get('packDetailError').textContent='';const target=get('packDetailSources');target.replaceChildren();
    row.event.sources.forEach(source=>target.appendChild(checkbox(source,descriptors,selected,onToggle)));
    get('packVocabularyMode').value=modes.vocabulary;get('packGrammarMode').value=modes.grammar;
    const history=get('packRunHistory');history.replaceChildren();const recent=runs.filter(run=>run.event.pack===row.id).sort((a,b)=>b.event.time-a.event.time).slice(0,10);
    for(const run of recent){const score=rules.weight(run.event.parts),done=run.event.parts.every(part=>part.completed);history.appendChild(button((done?'Ergebnis ansehen':'Offenen Lernlauf öffnen')+' · '+(score.total?score.correct+' / '+score.total+' richtig':'noch keine abgeschlossenen Abschnitte'),()=>onRun(run.id)));}
    if(!recent.length)history.appendChild(node('p','Hier erscheinen deine Lernläufe und ihre abgeschlossenen Abschnitte.','geometry-note'));
  }
  function selection(resolved){
    get('packSelectionCount').textContent=resolved.cardIds.length+' Vokabeln · '+resolved.grammarIds.length+' Grammatikthemen'+(resolved.missing.length?' · '+resolved.missing.length+' ausgewählte Inhalte fehlen':'');
    get('packVocabularyModeGroup').hidden=!resolved.cardIds.length;get('packGrammarModeGroup').hidden=!resolved.grammarIds.length;get('packStartButton').disabled=!!resolved.missing.length||!resolved.cardIds.length&&!resolved.grammarIds.length;
  }
  function run(event,context,descriptors){
    get('packRunTitle').textContent=event.name;const score=rules.weight(event.parts),done=event.parts.every(part=>part.completed);
    get('packRunSummary').textContent=(done?'Lernpaket abgeschlossen. ':'Dein Zwischenstand. ')+(score.total?score.correct+' von '+score.total+' Antworten richtig · '+score.percent+' %':'Noch kein Abschnitt abgeschlossen.');
    const target=get('packRunParts');target.replaceChildren();
    for(const part of event.parts){const panel=node('section',undefined,'geometry-panel');panel.append(node('h2',part.kind==='vocabulary'?'Vokabeln':'Grammatik'),node('p',part.completed?part.correct+' richtig · '+part.incorrect+' Fehler':'Noch offen'));
      for(const row of part.bySource){const source=event.sources.find(source=>rules.sourceKey(source)===row.key);panel.appendChild(node('p',sourceName(source,descriptors)+': '+row.correct+' richtig · '+row.incorrect+' Fehler','geometry-note'));}target.appendChild(panel);
    }
    get('packRunContinueButton').hidden=done;get('packRunContinueButton').textContent=context.ready?'Abschnitt abschließen':context.matched?'Fortsetzen':'Offenen Abschnitt neu starten';
    get('packRunRestartButton').hidden=done||!context.matched;
    get('packRunRestartNote').textContent=!done&&!context.matched?'Der offene Abschnitt beginnt mit den ursprünglich gewählten Inhalten neu. Bereits abgeschlossene Abschnitte und bisherige Einzelbewertungen bleiben erhalten.':'';
  }
  function context(event,visible,nextKind){get('learningPackContext').hidden=!visible;get('packContextName').textContent=visible?event.name:'';get('packSegmentContinue').disabled=false;get('packSegmentContinue').textContent=nextKind==='grammar'?'Weiter zur Grammatik':'Paket abschließen';}
  return Object.freeze({status,overview,editor,detail,selection,run,context,sync});
}
