    function createGrammarRules(catalog,sentences,random=Math.random) {
      let round=0;
      const recent=[];
      const modes=["recognize","transform","paper"],kinds=["positive","negative","question"];
      const name=text=>sentences.normalize(text).replace(/[-–]/g," ").replace(/\s+/g," ");
      function check(task,text) {
        const value=sentences.normalize(text);if(!value)return false;
        const tense=catalog.tenses.find(t=>t.id===task.tense);if(!tense)return false;
        if(task.mode==="recognize")return [tense.id,tense.name,...tense.aliases].some(a=>name(a)===name(text));
        return task.mode==="transform"&&Array.isArray(task.answers)&&task.answers.some(a=>sentences.normalize(a)===value);
      }
      function shuffle(items) {
        const result=items.slice();for(let i=result.length-1;i>0;i--){const n=Number(random()),j=Number.isFinite(n)?Math.min(i,Math.max(0,Math.floor(n*(i+1)))):0;[result[i],result[j]]=[result[j],result[i]];}return result;
      }
      function tasks(mode,selected,count=12) {
        const chosen=Array.from(new Set(selected)).filter(id=>catalog.tenses.some(t=>t.id===id));
        if(!modes.includes(mode)||!chosen.length)throw Error("Wähle mindestens eine verfügbare Zeitform.");
        const requested=Number.isInteger(count)?Math.max(1,Math.min(40,count)):12,total=Math.max(chosen.length,requested);
        const order=shuffle(chosen),r=Number(random()),offset=(++round*17)+(Number.isFinite(r)?Math.floor(Math.max(0,Math.min(.999999,r))*1000):0),result=[];
        for(let i=0;i<total;i++) {
          const tense=order[i%order.length],item=catalog.tenses.find(t=>t.id===tense);
          const actualMode=mode==="paper"?(i%2?"transform":"recognize"):mode;
          const size=catalog.people.length*catalog.verbs.length*kinds.length;
          let person,verb,kind,id;
          for(let attempt=0;attempt<size;attempt++) {
            const slot=(offset+(i+attempt)*37)%size;
            person=catalog.people[slot%catalog.people.length];verb=catalog.verbs[Math.floor(slot/catalog.people.length)%catalog.verbs.length];kind=kinds[Math.floor(slot/(catalog.people.length*catalog.verbs.length))];
            id=[actualMode,tense,person.id,verb.id,kind].join(":");
            if(!recent.includes(id)&&!result.some(task=>task.id===id))break;
          }
          const sourceIndex=catalog.tenses.findIndex(t=>t.id===tense),sourceTense=catalog.tenses[(sourceIndex+1+(i%12))%13].id;
          const target=sentences.render(tense,person.id,verb.id,kind);
          let sentence=actualMode==="recognize"?target:sentences.render(sourceTense,person.id,verb.id,kind);
          if(actualMode==="recognize")sentence=sentence.slice(0,-1)+" "+(kind==="negative"&&item.negativeTime?item.negativeTime:item.time)+sentence.slice(-1);
          const pool=chosen.length===1?catalog.tenses.map(t=>t.id):chosen;
          const choices=shuffle([tense,...shuffle(pool.filter(id=>id!==tense)).slice(0,3)]);
          result.push({id,mode:actualMode,tense,sourceTense,person:person.id,verb:verb.id,kind,sentence,target,answers:sentences.variants(target),choices,clue:item.clue,context:item.context});
        }
        recent.push(...result.map(task=>task.id));if(recent.length>80)recent.splice(0,recent.length-80);
        return shuffle(result);
      }
      function start(items,mode,selected) {
        if(!modes.includes(mode)||!Array.isArray(items)||!items.length)throw Error("Keine Aufgaben verfügbar.");
        return {tasks:items.slice(),mode,selected:selected.slice(),index:0,checked:false,finished:false,correct:0,wrong:[],results:[],last:null};
      }
      function answer(state,text) {
        if(!state||state.finished||state.checked||typeof text!=="string"||text.length>2000)return null;
        const task=state.tasks[state.index];if(!task)return null;
        const result={task,answer:text,correct:check(task,text)};state.last=result;state.results.push(result);state.checked=true;
        if(result.correct)state.correct++;else state.wrong.push(task);return result;
      }
      function next(state) {
        if(!state||state.finished||!state.checked)return false;
        state.index++;state.checked=false;state.finished=state.index===state.tasks.length;return true;
      }
      return {tasks,start,answer,next,check};
    }
