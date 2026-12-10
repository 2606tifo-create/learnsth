function createPrimeFactorRules(primes,catalog){
  function natural(value){if(typeof value!=='number'||!Number.isInteger(value)||value<2||value>1000)throw new RangeError('Zahlen von2 bis1000 erforderlich.');return value;}
  function factorize(value){
    let rest=natural(value);const factors=[];
    for(let divisor=2;divisor*divisor<=rest;divisor++)while(rest%divisor===0){factors.push(divisor);rest/=divisor;}
    if(rest>1)factors.push(rest);return factors;
  }
  function trace(value,entries){
    let remaining=natural(value);const rows=[];
    if(!Array.isArray(entries)||entries.length>10)return {status:'invalid',rows,remaining,at:0,reason:'Verwende höchstens10 Primteiler.'};
    entries=entries.slice();while(entries.length&&typeof entries[entries.length-1]==='string'&&entries[entries.length-1].trim()==='')entries.pop();
    for(let index=0;index<entries.length;index++){
      const raw=entries[index],text=typeof raw==='number'&&Number.isInteger(raw)?String(raw):typeof raw==='string'?raw.trim():null;
      if(text===null||text.length>4||text!==''&&!/^\d+$/.test(text))return {status:'invalid',rows,remaining,at:index,reason:'Gib eine ganze positive Zahl ein.'};
      if(text==='')return {status:'incomplete',rows,remaining,at:index,reason:'Trage den nächsten Primteiler ein.'};
      const factor=Number(text);
      if(remaining===1)return {status:'incorrect',rows,remaining,at:index,reason:'Die Zerlegung endet bei1. Entferne weitere Faktoren.'};
      if(!primes.isPrime(factor))return {status:'incorrect',rows,remaining,at:index,reason:factor+' ist keine Primzahl.'};
      if(remaining%factor!==0)return {status:'incorrect',rows,remaining,at:index,reason:remaining+' ist nicht ohne Rest durch'+factor+' teilbar.'};
      const quotient=remaining/factor;rows.push({dividend:remaining,factor,quotient});remaining=quotient;
    }
    return {status:remaining===1?'complete':'incomplete',rows,remaining,at:entries.length,reason:remaining===1?'':remaining+' muss noch weiter zerlegt werden.'};
  }
  function grade(value,entries){
    const result=trace(value,entries);
    if(result.status==='invalid'||Array.isArray(entries)&&entries.every(item=>String(item??'').trim()===''))return {status:'invalid',message:result.reason||'Trage zuerst einen Primteiler ein.'};
    return {status:result.status==='complete'?'correct':'incorrect',message:result.status==='complete'?'Richtig!':result.reason,solution:factorize(value)};
  }
  function hint(value,entries){
    const result=trace(value,entries);if(result.remaining===1)return 'Du bist bei1 angekommen. Überprüfe jetzt deine Zerlegung.';
    if(result.status==='incorrect')return 'Achte darauf, nur Primzahlen zu verwenden, die die aktuelle Zahl ohne Rest teilen.';
    if(result.remaining%2===0)return 'Prüfe die letzte Ziffer: Ist die aktuelle Zahl durch2 teilbar?';
    if(result.remaining%3===0)return 'Bilde die Quersumme. Ist sie durch3 teilbar?';
    if(result.remaining%5===0)return 'Achte auf die letzte Ziffer:0 oder5 bedeutet durch5 teilbar.';
    return 'Versuche weitere Primzahlen. Vielleicht ist die aktuelle Zahl selbst schon prim.';
  }
  function questions(level,random=()=>0.5){
    if(!Object.hasOwn(catalog.banks,level))throw new TypeError('Unbekannte Schwierigkeit.');
    const items=catalog.banks[level].map(value=>({id:'factors-'+level+'-'+value,level,value:natural(value)}));
    for(let index=items.length-1;index>0;index--){const sample=random(),next=Math.floor((Number.isFinite(sample)?Math.max(0,Math.min(0.999999,sample)):0.5)*(index+1));[items[index],items[next]]=[items[next],items[index]];}
    return items;
  }
  function start(items){
    if(!Array.isArray(items)||!items.length||items.length>24||new Set(items.map(item=>item.id)).size!==items.length)throw new TypeError('Ungültige Aufgabenrunde.');
    return {questions:items.map(item=>({...item,value:natural(item.value)})),index:0,correct:0,incorrect:0,wrong:[],feedback:null,done:false};
  }
  function answer(state,entries){
    if(state.done||state.feedback)return null;const item=state.questions[state.index],result=grade(item.value,entries);
    if(result.status==='invalid')return result;
    state.feedback=result;if(result.status==='correct')state.correct++;else{state.incorrect++;state.wrong.push(item);}return result;
  }
  function next(state){if(state.done||!state.feedback)return false;state.index++;state.done=state.index>=state.questions.length;if(!state.done)state.feedback=null;return true;}
  const repeatWrong=state=>state.done&&state.wrong.length?start(state.wrong):null;
  return Object.freeze({factorize,trace,grade,hint,questions,start,answer,next,repeatWrong});
}
