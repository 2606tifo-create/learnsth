function createLearningPackRules(options={}){
  const prefix='learnsth-learning-pack-v1:event:',identity=/^[A-Za-z0-9-]{1,160}$/,reference=/^[A-Za-z0-9_.:-]{1,160}$/;
  const kinds=new Set(['school','custom','word','grammar']),fields=['version','type','id','pack','parents','time','name','sources','deleted'];
  const runFields=['version','type','id','pack','run','definition','parents','time','name','sources','cardIds','grammarIds','allocation','modes','parts'];
  const knownGrammar=options.grammarIds?new Set(options.grammarIds):null;
  const fail=message=>{throw new TypeError(message);},count=value=>Number.isSafeInteger(value)&&value>=0;
  function sourceKey(value){
    if(!value||typeof value!=='object'||Array.isArray(value)||!kinds.has(value.kind)||typeof value.id!=='string'||!reference.test(value.id))fail('Ungültiger Lernpaketverweis.');
    return value.kind+':'+value.id;
  }
  function read(key,raw){
    if(typeof key!=='string'||!key.startsWith(prefix)||!identity.test(key.slice(prefix.length))||typeof raw!=='string'||raw.length>1000000)fail('Ungültiger Lernpaketeintrag.');
    const value=JSON.parse(raw);
    const schema=value?.type==='run'?runFields:fields;
    if(!value||typeof value!=='object'||Array.isArray(value)||Object.keys(value).length!==schema.length||Object.keys(value).some(field=>!schema.includes(field)))fail('Unbekanntes Lernpaketformat.');
    if(value.version!==1||!['definition','run'].includes(value.type)||typeof value.id!=='string'||!identity.test(value.id)||key!==prefix+value.id||typeof value.pack!=='string'||!identity.test(value.pack)||!count(value.time))fail('Ungültige Lernpaketkennung.');
    if(typeof value.name!=='string'||!value.name.trim()||value.name!==value.name.trim()||value.name.length>100||/[\u0000-\u001f\u007f]/.test(value.name))fail('Ungültiger Lernpaketname.');
    if(!Array.isArray(value.parents)||value.parents.length>64||new Set(value.parents).size!==value.parents.length||value.parents.some(id=>typeof id!=='string'||!identity.test(id)||id===value.id))fail('Ungültiger Lernpaketvorgänger.');
    if(!Array.isArray(value.sources)||value.sources.length>10512)fail('Zu viele Lernpaketverweise.');
    const seen=new Set();let words=0,other=0;
    const sources=value.sources.map(item=>{
      const id=sourceKey(item);if(Object.keys(item).length!==2||seen.has(id))fail('Doppelter oder unbekannter Lernpaketverweis.');seen.add(id);
      if(item.kind==='word')words++;else other++;
      return Object.freeze({kind:item.kind,id:item.id});
    });
    if(words>10000||other>512||!sources.length)fail('Ein Lernpaket braucht eine begrenzte Inhaltsauswahl.');
    if(value.type==='run')return readRun(value,sources);
    if(typeof value.deleted!=='boolean')fail('Ungültiger Löschstatus.');
    return Object.freeze({version:1,type:'definition',id:value.id,pack:value.pack,parents:Object.freeze(value.parents.slice().sort()),time:value.time,name:value.name,sources:Object.freeze(sources),deleted:value.deleted});
  }
  function definition(value){
    const record={version:1,type:'definition',id:value.id,pack:value.pack,parents:value.parents,time:value.time,name:value.name,sources:value.sources,deleted:value.deleted};
    return read(prefix+record.id,JSON.stringify(record));
  }
  function identifiers(values,max){
    if(!Array.isArray(values)||values.length>max||new Set(values).size!==values.length||values.some(id=>typeof id!=='string'||!reference.test(id)))fail('Ungültige eingefrorene Inhaltsauswahl.');
    return Object.freeze(values.slice());
  }
  function readRun(value,sources){
    if(typeof value.run!=='string'||!identity.test(value.run)||typeof value.definition!=='string'||!identity.test(value.definition))fail('Ungültige Paketlaufkennung.');
    const cardIds=identifiers(value.cardIds,20000),grammarIds=identifiers(value.grammarIds,13),grammar=sources.filter(source=>source.kind==='grammar').map(source=>source.id);
    if(!cardIds.length&&!grammarIds.length||Boolean(cardIds.length)!==sources.some(source=>source.kind!=='grammar')||grammar.length!==grammarIds.length||grammar.some(id=>!grammarIds.includes(id))||knownGrammar&&grammarIds.some(id=>!knownGrammar.has(id)))fail('Der Paketlauf enthält unpassende Inhalte.');
    const modes=value.modes;if(!modes||Array.isArray(modes)||Object.keys(modes).length!==2||!['cards','write','paper'].includes(modes.vocabulary)||!['recognize','transform','paper'].includes(modes.grammar))fail('Unbekannter Paketlernmodus.');
    const expected=[...(cardIds.length?['vocabulary']:[]),...(grammarIds.length?['grammar']:[])],keys=new Map(sources.map(source=>[sourceKey(source),source.kind]));
    if(!Array.isArray(value.allocation)||value.allocation.length>sources.length)fail('Ungültige eingefrorene Quellenzuordnung.');
    const allocated=new Set(),allocKeys=new Map(),allCards=new Set(cardIds);
    const allocation=value.allocation.map(row=>{
      if(!row||Array.isArray(row)||Object.keys(row).length!==2||Object.keys(row).some(key=>!['key','cardIds'].includes(key))||!keys.has(row.key)||keys.get(row.key)==='grammar'||allocKeys.has(row.key))fail('Unbekannte Quellenzuordnung.');
      const ids=identifiers(row.cardIds,20000);if(!ids.length||ids.some(id=>!allCards.has(id)||allocated.has(id)))fail('Doppelte oder unpassende eingefrorene Wortzuordnung.');
      ids.forEach(id=>allocated.add(id));allocKeys.set(row.key,ids.length);return Object.freeze({key:row.key,cardIds:ids});
    });
    if(allocated.size!==cardIds.length)fail('Nicht alle Wörter sind einer Quelle zugeordnet.');
    if(!Array.isArray(value.parts)||value.parts.length!==expected.length)fail('Ungültige Paketabschnitte.');
    let pending=false;
    const parts=value.parts.map((part,index)=>{
      if(!part||Array.isArray(part)||Object.keys(part).length!==5||Object.keys(part).some(key=>!['kind','completed','correct','incorrect','bySource'].includes(key))||part.kind!==expected[index]||typeof part.completed!=='boolean'||!count(part.correct)||!count(part.incorrect)||!Number.isSafeInteger(part.correct+part.incorrect)||!Array.isArray(part.bySource)||part.bySource.length>sources.length)fail('Ungültiges Abschnittsergebnis.');
      if(!part.completed){pending=true;if(part.correct||part.incorrect||part.bySource.length)fail('Ein offener Abschnitt darf kein fertiges Ergebnis vortäuschen.');}
      else if(pending||part.correct+part.incorrect<(part.kind==='vocabulary'?cardIds.length:grammarIds.length))fail('Die Paketabschnitte sind nicht vollständig bearbeitet.');
      let correct=0,incorrect=0;const used=new Set();
      const bySource=part.bySource.map(row=>{
        if(!row||Array.isArray(row)||Object.keys(row).length!==3||Object.keys(row).some(key=>!['key','correct','incorrect'].includes(key))||!keys.has(row.key)||used.has(row.key)||(keys.get(row.key)==='grammar')!==(part.kind==='grammar')||!count(row.correct)||!count(row.incorrect))fail('Unpassende Quellenstatistik.');
        used.add(row.key);correct+=row.correct;incorrect+=row.incorrect;return Object.freeze({key:row.key,correct:row.correct,incorrect:row.incorrect});
      });
      if(correct!==part.correct||incorrect!==part.incorrect)fail('Die Quellenzahlen stimmen nicht mit dem Abschnitt überein.');
      if(part.completed){const minimum=part.kind==='vocabulary'?allocKeys:new Map(grammarIds.map(id=>['grammar:'+id,1]));for(const [key,total]of minimum){const row=bySource.find(row=>row.key===key);if(!row||row.correct+row.incorrect<total)fail('Ein ausgewählter Inhalt wurde noch nicht vollständig bearbeitet.');}}
      return Object.freeze({kind:part.kind,completed:part.completed,correct:part.correct,incorrect:part.incorrect,bySource:Object.freeze(bySource)});
    });
    return Object.freeze({version:1,type:'run',id:value.id,pack:value.pack,run:value.run,definition:value.definition,parents:Object.freeze(value.parents.slice().sort()),time:value.time,name:value.name,sources:Object.freeze(sources),cardIds,grammarIds,allocation:Object.freeze(allocation),modes:Object.freeze({vocabulary:modes.vocabulary,grammar:modes.grammar}),parts:Object.freeze(parts)});
  }
  function run(value){const record=Object.fromEntries(runFields.map(key=>[key,key==='version'?1:key==='type'?'run':value[key]]));return read(prefix+record.id,JSON.stringify(record));}
  function advanceRun(parents,child){
    if(!parents.length&&child.parts.some(part=>part.completed))fail('Ein neuer Paketlauf beginnt mit offenen Abschnitten.');
    for(const parent of parents){
      if(parent.type!=='run'||['pack','run','definition','name','sources','cardIds','grammarIds','allocation','modes'].some(key=>JSON.stringify(parent[key])!==JSON.stringify(child[key])))fail('Eine laufende Auswahl darf nicht verändert werden.');
      parent.parts.forEach((part,index)=>{if(part.completed&&JSON.stringify(part)!==JSON.stringify(child.parts[index]))fail('Ein abgeschlossenes Ergebnis darf nicht verändert werden.');});
    }
    return true;
  }
  function project(values){
    if(!Array.isArray(values)||values.length>20000)fail('Zu viele Lernpaketrevisionen.');
    const unique=new Map(),invalid=new Set(),packs=[],deleted=[],conflicts=[],runs=[],runConflicts=[],errors=[];let damaged=false;
    const entity=event=>event.type==='run'?'run:'+event.run:'pack:'+event.pack;
    for(const incoming of values){
      try{
        const event=read(prefix+incoming.id,JSON.stringify(incoming)),previous=unique.get(event.id);
        if(previous&&JSON.stringify(previous)!==JSON.stringify(event)){invalid.add(entity(previous));invalid.add(entity(event));damaged=true;errors.push('Widersprüchliche Revisionskennung.');}
        else unique.set(event.id,event);
      }catch(_){damaged=true;errors.push('Beschädigte Paketrevision.');if(typeof incoming?.pack==='string')invalid.add(entity(incoming));}
    }
    const grouped=new Map();for(const event of unique.values()){const id=entity(event);if(!grouped.has(id))grouped.set(id,[]);grouped.get(id).push(event);}
    for(const [entityId,events]of grouped){
      const isRun=events[0].type==='run',id=isRun?events[0].run:events[0].pack;
      const ids=new Map(events.map(event=>[event.id,event])),children=new Map(events.map(event=>[event.id,[]])),remaining=new Map(),referenced=new Set();let valid=!invalid.has(entityId);
      for(const event of events){remaining.set(event.id,event.parents.length);for(const parent of event.parents){if(!ids.has(parent)){valid=false;continue;}children.get(parent).push(event.id);referenced.add(parent);}}
      const queue=events.filter(event=>!event.parents.length).map(event=>event.id);if(queue.length!==1)valid=false;
      let visited=0;for(let index=0;index<queue.length;index++){visited++;for(const child of children.get(queue[index])||[]){remaining.set(child,remaining.get(child)-1);if(remaining.get(child)===0)queue.push(child);}}
      if(visited!==events.length)valid=false;
      if(valid&&isRun)for(const event of events){
        const definition=unique.get(event.definition);
        if(!definition||definition.type!=='definition'||definition.pack!==event.pack||definition.deleted||definition.name!==event.name||event.sources.some(source=>!definition.sources.some(original=>sourceKey(original)===sourceKey(source)))){valid=false;break;}
        try{advanceRun(event.parents.map(parent=>ids.get(parent)),event);}catch(_){valid=false;break;}
      }
      if(!valid){damaged=true;errors.push('Unklare Revisionskette für '+id);continue;}
      const heads=events.filter(event=>!referenced.has(event.id)).sort((left,right)=>left.id<right.id?-1:left.id>right.id?1:0);
      if(heads.length!==1){(isRun?runConflicts:conflicts).push({id,heads:heads.map(event=>event.id),versions:heads});continue;}
      const result={id,heads:[heads[0].id],event:heads[0]};(isRun?runs:heads[0].deleted?deleted:packs).push(result);
    }
    return {packs,deleted,conflicts,runs,runConflicts,damaged,errors};
  }
  function resolve(pack,selected,descriptors,mode='all'){
    if(!['all','vocabulary','grammar'].includes(mode)||!Array.isArray(descriptors))fail('Ungültige Lernpaketauswahl.');
    const keys=pack.sources.map(sourceKey),selection=selected===null||selected===undefined?keys:selected;
    if(!Array.isArray(selection)||new Set(selection).size!==selection.length||selection.some(key=>!keys.includes(key)))fail('Die Auswahl gehört nicht zu diesem Lernpaket.');
    const available=new Map();for(const item of descriptors){const key=sourceKey(item);if(available.has(key))fail('Mehrdeutige Inhaltskennung.');available.set(key,item);}
    const cards=new Set(),grammar=new Set(),missing=[],bySource=[];
    for(const source of pack.sources){
      const key=sourceKey(source);if(!selection.includes(key)||mode==='vocabulary'&&source.kind==='grammar'||mode==='grammar'&&source.kind!=='grammar')continue;
      const descriptor=available.get(key);if(!descriptor||descriptor.available===false){missing.push(key);continue;}
      if(source.kind==='grammar'){grammar.add(source.id);bySource.push({key,grammarIds:[source.id],cardIds:[]});continue;}
      if(!Array.isArray(descriptor.cardIds)||descriptor.cardIds.length>20000||descriptor.cardIds.some(id=>typeof id!=='string'||!reference.test(id)))fail('Ungültige Vokabelreferenzen.');
      if(!descriptor.cardIds.length){missing.push(key);continue;}
      if(source.kind==='word'&&(descriptor.cardIds.length!==1||descriptor.cardIds[0]!==source.id))fail('Die Einzelwortkennung stimmt nicht überein.');
      descriptor.cardIds.forEach(id=>cards.add(id));bySource.push({key,cardIds:[...new Set(descriptor.cardIds)],grammarIds:[]});
    }
    if(cards.size>20000)fail('Diese Auswahl ist zu groß für eine einzelne Runde.');
    return Object.freeze({cardIds:Object.freeze([...cards]),grammarIds:Object.freeze([...grammar]),missing:Object.freeze(missing),bySource:Object.freeze(bySource.map(row=>Object.freeze({...row,cardIds:Object.freeze(row.cardIds),grammarIds:Object.freeze(row.grammarIds)})))});
  }
  function weight(rows){
    if(!Array.isArray(rows)||rows.length>20000)fail('Ungültige Lernpaketergebnisse.');const byKind={};let correct=0,total=0;
    for(const row of rows){if(!row||!['vocabulary','grammar'].includes(row.kind)||!count(row.correct)||!count(row.incorrect))fail('Ungültiges Abschnittsergebnis.');
      const attempts=row.correct+row.incorrect;if(!Number.isSafeInteger(attempts)||!Number.isSafeInteger(total+attempts)||!Number.isSafeInteger(correct+row.correct))fail('Zu große Ergebniszähler.');
      correct+=row.correct;total+=attempts;const part=byKind[row.kind]||(byKind[row.kind]={correct:0,total:0});part.correct+=row.correct;part.total+=attempts;
    }
    for(const part of Object.values(byKind)){part.incorrect=part.total-part.correct;part.percent=part.total?Math.round(part.correct/part.total*100):null;}
    return {correct,incorrect:total-correct,total,percent:total?Math.round(correct/total*100):null,byKind};
  }
  return Object.freeze({prefix,sourceKey,read,definition,run,advanceRun,project,resolve,weight});
}
