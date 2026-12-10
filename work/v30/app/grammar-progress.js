    // Immutable attempts through the injected local/account storage adapter.
    function createGrammarProgress(catalog,options) {
      const storage=options.storage,known=new Set(catalog.tenses.map(t=>t.id)),modes=new Set(["recognize","transform","paper"]),pending=new Map();
      const writer=String(options.uuid()).replace(/[^A-Za-z0-9-]/g,"").slice(0,100);let failure=false,clock=0;
      function scope(){options.guard();const account=options.account();if(typeof account!=="string"||! /^(?:guest|account-[A-Za-z0-9_-]{1,128})$/.test(account))throw Error("Ungültiges Konto");return "learnsth-grammar-v1:"+account+":";}
      function checked(raw,key,prefix){
        if(typeof raw!=="string"||raw.length>2000)throw Error("Ungültiger Eintrag");const value=JSON.parse(raw);
        if(!value||value.version!==1||!Number.isSafeInteger(value.time)||value.time<0)throw Error("Ungültiger Eintrag");
        if(key.startsWith(prefix+"attempt:")){
          if(typeof value.id!=="string"||! /^[A-Za-z0-9-]{1,160}$/.test(value.id)||key!==prefix+"attempt:"+value.id||!known.has(value.tense)||!modes.has(value.mode)||typeof value.correct!=="boolean")throw Error("Ungültiger Versuch");
        }else if(key.startsWith(prefix+"prefs:")){
          if(!Array.isArray(value.selected)||value.selected.length>13||new Set(value.selected).size!==value.selected.length||value.selected.some(id=>!known.has(id)))throw Error("Ungültige Auswahl");
        }else throw Error("Unbekannter Eintrag");return value;
      }
      function persist(key,value,prefix){
        const raw=JSON.stringify(value);pending.set(key,raw);
        try{
          const old=storage.getItem(key);if(old!==null&&old!==raw){checked(old,key,prefix);if(key.startsWith(prefix+"attempt:"))throw Error("Kennung bereits vorhanden");}
          storage.setItem(key,raw);pending.delete(key);failure=false;
        }catch(_){failure=true;}
      }
      function read(){
        const result={total:0,correct:0,byTense:{},selected:[],damaged:false,pending:false,temporary:options.temporary(),unavailable:false};
        let prefix;try{prefix=scope();}catch(_){return {...result,unavailable:true};}
        try{options.beforeRead?.();}catch(_){result.pending=true;}
        const values=new Map();try{const keys=typeof storage.keys==="function"?storage.keys():Array.from({length:storage.length},(_,i)=>storage.key(i));for(const key of keys){if(key&&key.startsWith(prefix))values.set(key,storage.getItem(key));}}catch(_){result.unavailable=true;}
        let pendingPreference=false;
        pending.forEach((raw,key)=>{if(key.startsWith(prefix)){if(!values.has(key)||key.startsWith(prefix+"prefs:"))values.set(key,raw);if(key.startsWith(prefix+"prefs:"))pendingPreference=true;result.pending=true;}});
        let latest=null;values.forEach((raw,key)=>{try{const value=checked(raw,key,prefix);
          if(key.startsWith(prefix+"attempt:")){result.total++;if(value.correct)result.correct++;const row=result.byTense[value.tense]||(result.byTense[value.tense]={total:0,correct:0});row.total++;if(value.correct)row.correct++;}
          else if(!latest||value.time>latest.time||value.time===latest.time&&key>latest.key)latest={...value,key};
        }catch(_){result.damaged=true;}});if(latest)result.selected=latest.selected.slice();
        try{const choice=options.selection?.();if(choice&&!pendingPreference)result.selected=choice.slice();const status=options.status?.();result.damaged=result.damaged||Boolean(status?.damaged);result.pending=result.pending||Boolean(status?.pending);}catch(_){result.damaged=true;}
        result.pending=result.pending||failure;return result;
      }
      function record(result,round){
        let prefix;try{prefix=scope();}catch(_){return;}
        if(!result||!known.has(result.task?.tense)||typeof result.correct!=="boolean"||!modes.has(round?.mode)||!Number.isSafeInteger(round.id)||!Number.isSafeInteger(round.index))return;
        const id=writer+"-"+round.id+"-"+round.index,key=prefix+"attempt:"+id;
        // Same task/round is one event, including a retry after an interrupted write.
        if(pending.has(key))return;
        const existing=storage.getItem(key);if(existing!==null){try{checked(existing,key,prefix);}catch(_){failure=true;}return;}
        persist(key,{version:1,id,time:Math.max(0,Math.floor(options.now())),tense:result.task.tense,mode:round.mode,correct:result.correct},prefix);
      }
      function select(ids){let prefix;try{prefix=scope();}catch(_){return;}if(!Array.isArray(ids)||ids.length>13||ids.some(id=>!known.has(id)))return;clock=Math.max(clock+1,Math.floor(options.now()));persist(prefix+"prefs:"+writer,{version:1,time:clock,selected:Array.from(new Set(ids))},prefix);}
      function retry(){let prefix;try{prefix=scope();}catch(_){return;}for(const[key,raw]of pending)if(key.startsWith(prefix)){try{persist(key,checked(raw,key,prefix),prefix);}catch(_){failure=true;}}}
      return {read,record,select,retry};
    }
