function createSpellingProgress(codec,options){
  const writer=String(options.uuid()).replace(/[^A-Za-z0-9-]/g,'').slice(0,100),pending=new Map();let damaged=false,clock=0;
  if(!writer)throw Error('Fehlende Rechtschreibkennung.');
  const canonical=value=>JSON.stringify(Object.keys(value).sort().map(key=>[key,value[key]]));
  function write(key,raw){
    options.guard();const incoming=codec.read(key,raw),existing=options.storage.getItem(key);
    if(existing!==null){if(canonical(codec.read(key,existing))!==canonical(incoming)){damaged=true;throw Error('Widersprüchliche Rechtschreibkennung.');}}
    else{options.storage.setItem(key,raw);if(options.storage.getItem(key)!==raw)throw Error('Das Rechtschreibergebnis konnte nicht lokal bestätigt werden.');}
    options.guard();pending.delete(key);
  }
  function read(){
    const result={total:0,correct:0,byKind:Object.create(null),byText:Object.create(null),latest:null,damaged,pending:false,temporary:options.temporary(),unavailable:false};
    try{options.guard();}catch(_){return {...result,total:0,correct:0,unavailable:true};}
    const values=new Map();try{for(const[key,raw]of options.entries())if(typeof key==='string'&&key.startsWith(codec.prefix))values.set(key,raw);options.guard();}catch(_){return {...result,unavailable:true};}
    for(const[key,raw]of pending){result.pending=true;if(!values.has(key))values.set(key,raw);else try{if(canonical(codec.read(key,values.get(key)))!==canonical(codec.read(key,raw)))result.damaged=true;}catch(_){result.damaged=true;}}
    for(const[key,raw]of values)try{
      const value=codec.read(key,raw);result.total++;if(value.correct)result.correct++;
      for(const[target,id]of[[result.byKind,value.kind],[result.byText,value.text]]){const row=target[id]||(target[id]={total:0,correct:0,found:0,wrong:0,missed:0});row.total++;if(value.correct)row.correct++;row.found+=value.found;row.wrong+=value.wrong;row.missed+=value.missed;}
      if(!result.latest||value.time>result.latest.time||value.time===result.latest.time&&value.id>result.latest.id)result.latest=value;
    }catch(_){result.damaged=true;}
    return result;
  }
  function record(result,round){
    try{options.guard();}catch(_){return false;}
    try{
      if(!result?.task||!Number.isSafeInteger(round?.id)||round.id<0||!Number.isSafeInteger(round.index)||round.index<0)return false;
      const roundId=writer+'-'+round.id,key=codec.prefix+roundId+'-'+round.index,previous=pending.get(key)??options.storage.getItem(key);
      const old=previous===null?null:codec.read(key,previous);clock=Math.max(clock+1,Math.floor(options.now()));
      const value={version:1,id:roundId+'-'+round.index,time:old?.time??clock,text:result.task.id,kind:result.task.kind,level:result.task.level,found:result.found,wrong:result.wrong,missed:result.missed,correct:result.correct,round:roundId};
      const raw=JSON.stringify(value);codec.read(key,raw);
      if(old&&canonical(old)!==canonical(value)){damaged=true;return false;}
      pending.set(key,previous??raw);try{write(key,previous??raw);return true;}catch(_){return false;}
    }catch(_){damaged=true;return false;}
  }
  function retry(){try{options.guard();}catch(_){return;}for(const[key,raw]of [...pending])try{write(key,raw);}catch(_){} }
  return Object.freeze({read,record,retry});
}
