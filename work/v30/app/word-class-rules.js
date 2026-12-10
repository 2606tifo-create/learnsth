function createWordClassRules(catalog,roundRules) {
  const names=Object.keys(catalog.categories);
  function settings(value={}) {
    if(!value||typeof value!=="object"||Array.isArray(value))throw Error("Ungültige Wortartenauswahl");
    const format=value.format??"sentence",selected=value.categories??names;
    if(!["word","sentence"].includes(format)||!Array.isArray(selected)||selected.some(category=>!names.includes(category)))throw Error("Unbekannte Wortart oder Aufgabenform");
    return {format,categories:names.filter(category=>selected.includes(category)&&(format!=="word"||category!=="attributive"))};
  }
  function available(value) {
    const config=settings(value),bank=config.format==="word"?catalog.words:catalog.sentences;
    return bank.filter(question=>config.categories.includes(question.category));
  }
  function shuffle(items,random){
    const result=items.slice();
    for(let index=result.length-1;index>0;index--){const draw=Number(random()),target=Number.isFinite(draw)?Math.max(0,Math.min(index,Math.floor(draw*(index+1)))):0;[result[index],result[target]]=[result[target],result[index]];}
    return result;
  }
  function questions(value,random=Math.random) {
    const config=settings(value),bank=available(config),limit=Math.min(12,bank.length),result=[];
    const pools=shuffle(config.categories,random).map(category=>shuffle(bank.filter(question=>question.category===category),random));
    while(result.length<limit){let added=false;for(const pool of pools){if(pool.length&&result.length<limit){const question=pool.shift();result.push({...question,answer:question.category,choices:config.categories.slice()});added=true;}}if(!added)break;}
    return result;
  }
  return Object.freeze({settings,available,questions,start:roundRules.start,answer:roundRules.answer,next:roundRules.next});
}
