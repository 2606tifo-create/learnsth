function createLearningPackStore(rules,options){
  const pending=new Map();let blocked=false,failure='',clock=0;
  const same=(left,right)=>JSON.stringify(left)===JSON.stringify(right);
  const headsEqual=(left,right)=>Array.isArray(left)&&Array.isArray(right)&&same(left.slice().sort(),right.slice().sort());
  function collect(includePending=true){
    options.guard();const values=new Map(),events=[];let damaged=blocked;
    for(const [key,raw]of options.entries())if(typeof key==='string'&&key.startsWith(rules.prefix))values.set(key,raw);
    if(includePending)for(const [key,raw]of pending){
      if(values.has(key)){try{if(!same(rules.read(key,values.get(key)),rules.read(key,raw)))damaged=true;}catch(_){damaged=true;}}
      else values.set(key,raw);
    }
    for(const [key,raw]of values)try{events.push(rules.read(key,raw));}catch(_){damaged=true;}
    options.guard();const projected=rules.project(events);
    return {...projected,records:events,damaged:damaged||projected.damaged,pending:pending.size>0,temporary:options.temporary(),unavailable:false,message:failure};
  }
  function read(){
    try{const {records,...data}=collect();return data;}catch(_){return {packs:[],deleted:[],conflicts:[],runs:[],runConflicts:[],damaged:false,pending:pending.size>0,temporary:options.temporary(),unavailable:true,message:'Dein Kontostand ist gerade nicht verfügbar.'};}
  }
  function write(key,raw){
    options.guard();const event=rules.read(key,raw),existing=options.storage.getItem(key);
    if(existing!==null){if(!same(rules.read(key,existing),event)){blocked=true;throw Error('Diese Revisionskennung ist widersprüchlich. Die Originale bleiben erhalten.');}}
    else{
      // A delayed retry may create a visible causal fork after another tab's
      // edit. Appending preserves both versions; it never overwrites either.
      for(const parent of event.parents){const text=options.storage.getItem(rules.prefix+parent);if(text===null)throw Error('Ein Vorgänger wartet noch auf die lokale Sicherung.');const previous=rules.read(rules.prefix+parent,text);if(previous.pack!==event.pack||previous.type!==event.type||event.type==='run'&&previous.run!==event.run)throw Error('Unpassender Paketvorgänger.');}
      options.storage.setItem(key,raw);
      if(options.storage.getItem(key)!==raw)throw Error('Die lokale Sicherung konnte nicht bestätigt werden.');
    }
    options.guard();pending.delete(key);
  }
  function retry(){
    try{options.guard();}catch(_){return false;}
    failure='';for(const [key,raw]of [...pending])try{write(key,raw);}catch(error){failure=error.message||'Das Lernpaket konnte noch nicht gespeichert werden.';}
    return !pending.size;
  }
  const find=(data,id)=>[...data.packs,...data.deleted,...data.conflicts].find(row=>row.id===id);
  function enqueue(event){
    const key=rules.prefix+event.id,raw=JSON.stringify(event),previous=pending.get(key);
    if(previous!==undefined&&previous!==raw){blocked=true;throw Error('Eine neue Kennung konnte nicht sicher erstellt werden. Die vorhandene Fassung bleibt erhalten.');}
    pending.set(key,raw);retry();return {event,pending:pending.has(key)};
  }
  function save(draft,expectedHeads){
    options.guard();retry();const data=read();if(data.unavailable)throw Error('Dein Kontostand ist gerade nicht verfügbar.');if(data.damaged)throw Error('Ein Lernpaketeintrag ist beschädigt. Die Originale und dein Entwurf bleiben erhalten.');
    if(!draft||typeof draft!=='object'||typeof draft.name!=='string')throw new TypeError('Gib einen Lernpaketnamen ein.');
    const creating=!draft.pack,pack=creating?String(options.uuid()):draft.pack,current=creating?null:find(data,pack),heads=current?.heads||[];
    if(creating&&find(data,pack))throw Error('Eine neue Paketkennung konnte nicht sicher erstellt werden. Vorhandene Pakete bleiben erhalten.');
    if(!headsEqual(expectedHeads,heads)||!creating&&!current)throw Error('Dieses Lernpaket wurde inzwischen geändert. Dein Entwurf bleibt erhalten; öffne die aktuellen Fassungen.');
    clock=Math.max(clock+1,Math.floor(options.now()));
    const event=rules.definition({id:String(options.uuid()),pack,parents:heads,time:clock,name:draft.name.trim(),sources:draft.sources,deleted:draft.deleted===true});
    return enqueue(event);
  }
  function saveRun(draft,expectedHeads){
    options.guard();retry();const data=collect();if(data.damaged)throw Error('Ein gespeicherter Paketstand ist beschädigt. Die Originale bleiben erhalten.');
    const creating=!draft.run,run=creating?String(options.uuid()):draft.run,current=data.runs.find(row=>row.id===run),conflict=data.runConflicts.find(row=>row.id===run);
    if(conflict||creating&&current||!creating&&!current||!headsEqual(expectedHeads,current?.heads||[]))throw Error('Dieser Paketlauf wurde inzwischen geändert. Dein bisheriger Stand bleibt erhalten.');
    clock=Math.max(clock+1,Math.floor(options.now()));
    const event=rules.run({...draft,id:String(options.uuid()),run,parents:current?.heads||[],time:clock});
    rules.advanceRun(current?[current.event]:[],event);
    if(current&&same(current.event.parts,event.parts))return {event:current.event,pending:pending.has(rules.prefix+current.event.id)};
    if(rules.project([...data.records,event]).damaged)throw Error('Die Paketzuordnung konnte nicht sicher bestätigt werden.');
    return enqueue(event);
  }
  function remove(pack,expectedHeads){
    options.guard();const data=read(),current=find(data,pack);if(data.unavailable||data.damaged||!current)throw Error('Dieses Lernpaket ist gerade nicht sicher verfügbar.');
    const event=current.event||current.versions?.[0];if(!event)throw Error('Keine eindeutige Paketfassung.');
    return save({pack,name:event.name,sources:event.sources,deleted:true},expectedHeads);
  }
  return Object.freeze({read,save,saveRun,remove,retry});
}
