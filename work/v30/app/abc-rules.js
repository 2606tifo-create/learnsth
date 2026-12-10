function createAbcRules(catalog,roundRules){
 function text(value){if(typeof value!=="string"||!/^[A-Za-z]+$/.test(value))throw Error("Nur A–Z-Wörter unterstützt");return value.toLowerCase();}
 function compare(a,b){a=text(a);b=text(b);return a<b?-1:a>b?1:0;}
 function shuffle(items,random){const out=items.slice();for(let i=out.length-1;i>0;i--){const n=Number(random()),j=Number.isFinite(n)?Math.max(0,Math.min(i,Math.floor(n*(i+1)))):0;[out[i],out[j]]=[out[j],out[i]];}return out;}
 function questions(level,random=Math.random){
  if(!Object.hasOwn(catalog.levels,level))throw Error("Unbekannter ABC-Grad");
  return shuffle(catalog.groups.filter(q=>q.level===level),random).slice(0,6).map(q=>{
   const solution=q.words.slice().sort(compare),words=shuffle(q.words,random);if(words.every((w,i)=>w===solution[i]))words.push(words.shift());
   return {id:q.id,level,words,solution,answer:"correct",choices:["correct","incorrect"]};
  });
 }
 function evaluate(q,order){
  if(!Array.isArray(order)||order.length!==q.words.length||new Set(order).size!==order.length||order.some(w=>!q.words.includes(w)))return {status:"invalid",message:"Wähle jedes Wort genau einmal aus."};
  for(let i=0;i<order.length-1;i++)if(compare(order[i],order[i+1])>0){
   const left=text(order[i]),right=text(order[i+1]);let at=0;while(at<left.length&&at<right.length&&left[at]===right[at])at++;
   const reason=at===right.length?"„"+order[i+1]+"“ endet früher und gehört deshalb vor „"+order[i]+"“.":"An der "+(at+1)+". Buchstabenstelle kommt „"+right[at].toUpperCase()+"“ vor „"+left[at].toUpperCase()+"“. Deshalb gehört „"+order[i+1]+"“ vor „"+order[i]+"“.";
   return {status:"ok",kind:"incorrect",position:i,message:"Das erste verkehrt stehende Nachbarpaar ist „"+order[i]+"“ / „"+order[i+1]+"“. "+reason};
  }
  return {status:"ok",kind:"correct",message:"Alle Wörter stehen in alphabetischer Reihenfolge."};
 }
 function start(items){if(!Array.isArray(items)||!items.length)throw Error("Leere ABC-Runde");return {...roundRules.start(items),order:[],feedback:null};}
 function answer(state,order){if(state.checked||!state.questions[state.index])return null;const result=evaluate(state.questions[state.index],order);if(result.status!=="ok")return result;if(!roundRules.answer(state,result.kind))return null;state.order=order.slice();state.feedback=result;return result;}
 function next(state){if(!roundRules.next(state))return false;state.order=[];state.feedback=null;return true;}
 return Object.freeze({compare,questions,evaluate,start,answer,next});
}
