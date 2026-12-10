function createSpellingRules(catalog){
  const known=new Map(catalog.texts.map(item=>[item.id,item]));
  function fixedQuestions(stage){
    return stage.textIds.map(id=>known.get(id));
  }
  function shuffle(values,random){const result=values.slice();for(let index=result.length-1;index>0;index--){const value=random(),sample=Number.isFinite(value)?Math.min(0.999999,Math.max(0,value)):0.5,next=Math.floor(sample*(index+1));[result[index],result[next]]=[result[next],result[index]];}return result;}
  function questions(options={},random=()=>0.5){
    const kind=options.kind||'comma',level=kind==='comma'?'mixed':options.level||'easy',limit=options.limit??6;
    if(![...catalog.kinds,'mixed'].includes(kind)||!Number.isInteger(limit)||limit<1||limit>20)throw new TypeError('Unbekannte Rechtschreibauswahl.');
    if(kind==='mixed'){
      const order=known.get(options.lastId)?.kind==='comma'?['case','comma']:['comma','case'];
      const buckets=order.map(type=>questions({kind:type,level,limit:Math.ceil(limit/2)},random)),selected=[];
      while(selected.length<limit&&buckets.some(items=>items.length))for(const bucket of buckets){if(bucket.length)selected.push(bucket.shift());if(selected.length===limit)break;}
      return selected;
    }
    const candidates=catalog.texts.filter(item=>item.kind===kind&&item.level===level);if(!candidates.length)throw new TypeError('Dieses Thema ist noch nicht verfügbar.');
    const groups=new Map();for(const item of candidates){if(!groups.has(item.primaryRule))groups.set(item.primaryRule,[]);groups.get(item.primaryRule).push(item);}
    const buckets=shuffle([...groups.values()].map(items=>shuffle(items,random)),random),selected=[];
    while(selected.length<Math.min(limit,candidates.length)){for(const bucket of buckets){if(bucket.length)selected.push(bucket.shift());if(selected.length>=limit)break;}}
    if(selected.length>1&&selected[0].id===options.lastId)[selected[0],selected[1]]=[selected[1],selected[0]];
    return selected;
  }
  const freshDecisions=()=>({found:[],wrong:[]});
  function start(items){
    if(!Array.isArray(items)||!items.length||items.length>20||new Set(items.map(item=>item.id)).size!==items.length||items.some(item=>!known.has(item.id)))throw new TypeError('Ungültige Rechtschreibrunde.');
    return {questions:items.map(item=>known.get(item.id)),index:0,correct:0,incorrect:0,wrong:[],decisions:freshDecisions(),feedback:null,lastDecision:null,done:false};
  }
  function choose(state,id){
    if(state.done||state.feedback)return null;const item=state.questions[state.index],position=item.positions.find(value=>value.id===id);
    if(!position)return null;
    const chosen=state.decisions[item.targets.some(value=>value.id===id)?'found':'wrong'],index=chosen.indexOf(id),selected=index<0;
    if(selected)chosen.push(id);else chosen.splice(index,1);
    const result={status:'selected',id,selected};state.lastDecision=result;return result;
  }
  function finish(state){
    if(state.done||state.feedback)return null;const task=state.questions[state.index],missedIds=task.targets.filter(target=>!state.decisions.found.includes(target.id)).map(target=>target.id);
    const result={task,found:state.decisions.found.length,wrong:state.decisions.wrong.length,missed:missedIds.length,missedIds,correct:!missedIds.length&&!state.decisions.wrong.length};
    state.feedback={...result,status:result.correct?'correct':'incorrect',message:result.correct?(task.kind==='case'?'Alle Wörter richtig geschrieben.':'Alle Kommas richtig gesetzt.'):result.wrong+' falsche Stellen · '+result.missed+(task.kind==='case'?' fehlende Großschreibungen.':' fehlende Kommas.')};
    if(result.correct)state.correct++;else{state.incorrect++;state.wrong.push(task);}return result;
  }
  function next(state){if(state.done||!state.feedback)return false;state.index++;state.done=state.index>=state.questions.length;if(!state.done){state.decisions=freshDecisions();state.feedback=null;state.lastDecision=null;}return true;}
  const repeatWrong=state=>state.done&&state.wrong.length?start(state.wrong):null;
  return Object.freeze({questions,fixedQuestions,start,choose,finish,next,repeatWrong});
}
