function createSpellingProgressRules(catalog){
  const prefix='learnsth-spelling-attempt-v1:',identity=/^[A-Za-z0-9-]{1,160}$/,known=new Map(catalog.texts.map(item=>[item.id,item]));
  const fields=['version','id','time','text','kind','level','found','wrong','missed','correct','round'];
  function read(key,raw){
    if(typeof key!=='string'||!key.startsWith(prefix)||!identity.test(key.slice(prefix.length))||typeof raw!=='string'||raw.length>2048)throw Error('Ungültiger Rechtschreibeintrag.');
    const value=JSON.parse(raw);
    if(!value||typeof value!=='object'||Array.isArray(value)||Object.keys(value).length!==fields.length||Object.keys(value).some(field=>!fields.includes(field)))throw Error('Unbekanntes Rechtschreibformat.');
    const item=known.get(value.text),validCount=count=>Number.isSafeInteger(count)&&count>=0;
    if(value.version!==1||value.id!==key.slice(prefix.length)||!identity.test(value.id)||!identity.test(value.round)||!value.id.startsWith(value.round+'-')
      ||!Number.isSafeInteger(value.time)||value.time<0||!item||value.kind!==item.kind||value.level!==item.level
      ||!validCount(value.found)||!validCount(value.wrong)||!validCount(value.missed)||value.found+value.missed!==item.targets.length
      ||value.wrong>item.positions.length-item.targets.length||typeof value.correct!=='boolean'||value.correct!==(value.wrong===0&&value.missed===0))throw Error('Ungültiges Rechtschreibergebnis.');
    return value;
  }
  return Object.freeze({prefix,read});
}
