    // Numbering and explicit review reuse the existing paper contract. No grading here.
    function createGrammarPaperRules(numberRules) {
      function create(tasks){return {tasks:tasks.map((task,index)=>({number:index+1,cardId:String(index+1)+":"+task.id,german:task.sentence,english:task.target})),answers:tasks.map((_,index)=>({number:index+1,text:"",confirmed:false,blank:false,edited:false,issues:[]})),issues:[]};}
      function merge(model,pages){
        const parsed=numberRules.mergeNumberedPages(pages,model.tasks.length);model.issues=parsed.issues;
        model.answers=model.answers.map(old=>{
          if(old.edited)return old;const matches=parsed.suggestions.filter(item=>item.number===old.number);
          return {...old,text:matches.length===1?matches[0].text:"",confirmed:false,blank:false,issues:matches.length===1?[]:[matches.length?"Nummer mehrfach erkannt. Antwort selbst eintragen.":"Nummer fehlt. Antwort selbst eintragen."]};
        });
      }
      function edit(model,number,value){const row=model.answers.find(item=>item.number===number);if(!row||typeof value!=="string")return;row.text=value.slice(0,2000);row.edited=true;row.confirmed=false;row.blank=false;}
      function confirm(model,number,checked){const row=model.answers.find(item=>item.number===number);if(row)row.confirmed=checked===true;}
      function blank(model,number,checked){const row=model.answers.find(item=>item.number===number);if(!row)return;row.blank=checked===true;row.confirmed=false;row.edited=true;if(row.blank)row.text="";}
      return {create,merge,edit,confirm,blank,validate:model=>numberRules.validateReview(model.tasks,model.answers)};
    }
