    function createGrammarPaperController(options) {
      const get=id=>document.getElementById(id),view=createGrammarPaperView(options.catalog),review=createGrammarPaperRules(paperRules);
      let round=null,model=null,revision=0;
      function accessible(){return round&&!round.finished&&options.allowed(round.account);}
      function render(){if(!model)return;revision++;view.render(round,model);if(currentScreen===get("grammarPaperScreen"))options.changed?.();}
      function capture(){return model?{round,model,revision,index:model.index,stage:model.stage}:null;}
      function current(intent){return intent&&!intent.invalid&&intent.round===round&&intent.model===model&&intent.revision===revision&&intent.index===model.index&&intent.stage===model.stage&&accessible()&&currentScreen===get("grammarPaperScreen")&&!model.busy;}
      function bind(id,action){
        const button=get(id);let press=null;
        button.addEventListener("pointerdown",event=>{if(event.button===0&&event.isPrimary!==false)press=capture();});
        button.addEventListener("keydown",event=>{if(!["Enter"," "].includes(event.key))return;if(event.repeat||event.isComposing){event.preventDefault();return;}press=capture();});
        for(const type of ["pointercancel","blur"])button.addEventListener(type,()=>{if(press)press.invalid=true;});
        button.addEventListener("click",event=>{const intent=press||capture();press=null;if(event.detail>1||!current(intent))return;action();});
      }
      function start(state){revision++;round=state;model={...review.createSelf(round.tasks),stage:"work",index:0,photos:[],busy:false,committing:false,status:""};render();openLearningScreen(get("grammarPaperScreen"));}
      function resume(){if(!accessible())return;render();openLearningScreen(get("grammarPaperScreen"));}
      function move(){if(model.stage!=="work")return;if(model.index===round.tasks.length-1){model.stage="review";model.index=0;}else model.index++;render();get(model.stage==="work"?"grammarPaperSentence":"grammarPaperSelfSolution").focus({preventScroll:true});}
      function pick(correct){
        if(model.stage!=="review"||model.committing&&model.answers[model.index].selfCorrect!==correct||!review.pickSelf(model,model.index+1,correct))return;
        if(model.index===round.tasks.length-1){grade();return;}
        model.index++;render();get("grammarPaperSelfSolution").focus({preventScroll:true});
      }
      function grade(){
        if(!accessible()||model.busy||!review.validateSelf(model))return;const result=review.evaluateSelf(model);model.busy=true;model.committing=true;model.status="";let failed=false;
        try{
          while(!round.finished){
            if(!accessible())return;
            const row=result.rows[round.index],answer=round.checked?round.last:options.rules.answer(round,row.correct?row.expected:"");if(!answer)return;answer.selfChecked=true;options.record(answer,round);
            if(!accessible())return;options.rules.next(round);
          }
          if(options.allowed(round.account))options.completed(round);
        }catch(_){failed=true;model.status="Ergebnisse noch nicht gesichert. Tippe deine letzte Auswahl erneut, um es zu versuchen.";}
        finally{model.busy=false;if(accessible()&&currentScreen===get("grammarPaperScreen")){render();if(failed)get("grammarPaperStatus").focus({preventScroll:false});}}
      }
      function initialize(){
        bind("grammarPaperNextButton",move);bind("grammarPaperSelfRightButton",()=>pick(true));bind("grammarPaperSelfWrongButton",()=>pick(false));
        for(const id of ["grammarPaperCamera","grammarPaperUpload","grammarPaperOCRButton","grammarPaperCancelButton","grammarPaperGradeButton","grammarPaperBackButton","grammarPaperPreviousButton"]){get(id).disabled=true;get(id).hidden=true;}
        get("grammarPrintButton").addEventListener("click",()=>{if(!accessible()||model.stage!=="work"||currentScreen!==get("grammarPaperScreen"))return;document.body.classList.add("grammar-printing");try{window.print();}finally{document.body.classList.remove("grammar-printing");}});
      }
      return {initialize,start,resume,beforeLeave:screen=>{revision++;if(screen===get("grammarPaperScreen")&&accessible())render();},position:()=>model?.index||0,model:()=>model};
    }
