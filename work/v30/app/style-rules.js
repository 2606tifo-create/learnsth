function createStyleRules(catalog,roundRules) {
  const styles=["nominal","verbal"];
  function index(random,length){const value=Number(random());return Number.isFinite(value)?Math.max(0,Math.min(length-1,Math.floor(value*length))):0;}
  function shuffle(items,random){const result=items.slice();for(let i=result.length-1;i>0;i--){const j=index(random,i+1);[result[i],result[j]]=[result[j],result[i]];}return result;}
  function bank(mode,level,random=()=>0){
    if(!Object.hasOwn(catalog.modes,mode)||!Object.hasOwn(catalog.levels,level))throw Error("Unbekannter Stilmodus oder Grad");
    return catalog.pairs.filter(pair=>pair.level===level).flatMap(pair=>styles.map(style=>{
      if(mode==="recognize"){
        const variant=index(random,pair[style].length);
        return {id:pair.id+"-recognize-"+style+"-"+variant,pairId:pair.id,level,mode,text:pair[style][variant],answer:style,choices:styles.slice(),explanation:pair.explanations[style]};
      }
      const source=style==="nominal"?"verbal":"nominal";
      return {id:pair.id+"-rewrite-"+style,pairId:pair.id,level,mode,text:pair[source][0],target:style,variants:pair[style].slice(),explanation:pair.explanations[style]};
    }));
  }
  function questions(mode,level,random=Math.random){
    const items=shuffle(bank(mode,level,random),random),result=[],limit=Math.min(12,items.length);
    while(result.length<limit){const next=items.findIndex(q=>q.pairId!==result.at(-1)?.pairId);result.push(items.splice(next<0?0:next,1)[0]);}
    return result;
  }
  const normalize=text=>text.normalize("NFC").trim().replace(/\s+/g," ").replace(/\.$/,"");
  function evaluate(question,input){
    if(typeof input!=="string"||input.length>2000||!input.trim())return {status:"invalid",message:"Gib eine Antwort mit höchstens 2000 Zeichen ein."};
    if(question.mode==="recognize"){
      if(!question.choices.includes(input))return {status:"invalid",message:"Wähle Nominalstil oder Verbalstil."};
      return {status:"ok",kind:input===question.answer?"correct":"incorrect",explanation:question.explanation};
    }
    if(question.mode!=="rewrite")throw Error("Unbekannte Stilfrage");
    const matched=question.variants.some(variant=>normalize(variant)===normalize(input));
    return {status:"ok",kind:matched?"correct":"uncertain",variants:question.variants.slice(),explanation:question.explanation};
  }
  function start(items){
    if(!Array.isArray(items)||!items.length||items.some(item=>item.mode!==items[0].mode))throw Error("Ungültige Stilrunde");
    return {...roundRules.start(items),uncertain:[],responses:[],feedback:null};
  }
  function answer(state,input){
    const question=state.questions[state.index];if(!question||state.checked)return null;
    const result=evaluate(question,input);if(result.status!=="ok")return result;
    if(question.mode==="recognize"){if(!roundRules.answer(state,input))return null;}
    else{state.checked=true;state.chosen=input;if(result.kind==="correct")state.correct++;else state.uncertain.push(question);}
    state.responses.push(Object.freeze({questionId:question.id,input,kind:result.kind}));
    state.feedback=result;return result;
  }
  function next(state){if(!roundRules.next(state))return false;state.feedback=null;return true;}
  return Object.freeze({bank,questions,normalize,evaluate,start,answer,next});
}
