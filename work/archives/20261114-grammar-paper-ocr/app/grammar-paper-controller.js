    function createGrammarPaperController(options) {
      const get=id=>document.getElementById(id),view=createGrammarPaperView(options.catalog),review=createGrammarPaperRules(paperRules);
      let round=null,model=null,generation=0,abort=null;
      const actions={edit:(n,value)=>{if(!accessible()||model.busy)return;review.edit(model,n,value);update();},confirm:(n,value)=>{if(!accessible()||model.busy)return;review.confirm(model,n,value);update();},blank:(n,value)=>{if(!accessible()||model.busy)return;review.blank(model,n,value);render();},remove,valid:()=>review.validate(model).valid};
      function accessible(){return round&&!round.finished&&options.allowed(round.account);}
      function update(){if(model)view.status(model,review.validate(model).valid);}
      function render(){if(model)view.render(round,model,actions);}
      function cancel(){generation++;if(abort)abort.abort();abort=null;if(model&&model.busy){model.busy=false;model.status="Erkennung abgebrochen. Deine Eingaben bleiben erhalten.";render();}}
      function release(){cancel();if(model)model.photos.forEach(photo=>URL.revokeObjectURL(photo.url));}
      function start(state){release();round=state;model={...review.create(round.tasks),stage:"work",index:0,photos:[],busy:false,status:""};render();openLearningScreen(get("grammarPaperScreen"));}
      function resume(){if(!accessible())return;render();openLearningScreen(get("grammarPaperScreen"));}
      function move(direction){if(!accessible()||model.busy)return;const next=model.index+direction;if(next===round.tasks.length)model.stage="review";else if(next>=0&&next<round.tasks.length)model.index=next;render();get(model.stage==="work"?"grammarPaperSentence":"grammarPaperReviewTitle").focus({preventScroll:true});}
      function remove(index){if(!accessible()||model.busy||!model.photos[index])return;URL.revokeObjectURL(model.photos[index].url);model.photos.splice(index,1);render();}
      function photos(files){
        if(!accessible()||model.busy)return;let bytes=model.photos.reduce((sum,p)=>sum+p.file.size,0),rejected=false;
        for(const file of files){if(!file||!["image/jpeg","image/png","image/webp"].includes(file.type)||!Number.isSafeInteger(file.size)||file.size<1||file.size>20*1024*1024||bytes+file.size>64*1024*1024||model.photos.length>=8){rejected=true;continue;}model.photos.push({file,url:URL.createObjectURL(file)});bytes+=file.size;}
        model.status=rejected?"Einige Fotos wurden nicht hinzugefügt. Erlaubt: JPG, PNG, WebP; höchstens 8 Fotos, je 20 MB und zusammen 64 MB.":"Fotos bereit. Du kannst die lokale Erkennung starten oder Antworten selbst übertragen.";render();
      }
      async function recognize(){
        if(!accessible()||model.busy||!model.photos.length)return;
        const activeRound=round,activeModel=model,token=++generation,controller=new AbortController();abort=controller;model.busy=true;model.status="Fotos werden lokal gelesen …";render();
        const current=()=>token===generation&&round===activeRound&&model===activeModel&&!controller.signal.aborted&&accessible();
        try{
          const pages=[];for(let i=0;i<model.photos.length;i++){
            try{const result=await window.LearnnovasOCR.recognize(model.photos[i].file,{signal:controller.signal,languageLeft:"english",onProgress:()=>{if(current()){model.status="Foto "+(i+1)+" von "+model.photos.length+" wird lokal gelesen …";update();}}});if(!current())return;pages.push(typeof result.rawText==="string"?result.rawText:"");}
            catch(error){if(!current())return;pages.push("");}
          }
          if(!current())return;review.merge(model,pages);model.status="Erkennung beendet. Vergleiche jede Nummer und Antwort mit deinem Blatt. Handschrift kann unvollständig oder falsch erkannt sein.";
        }catch(error){if(!current())return;model.status="Keine sichere Erkennung möglich. Übertrage die Antworten selbst und bestätige sie.";}
        finally{if(current()){model.busy=false;abort=null;render();}}
      }
      function grade(){
        if(!accessible()||model.busy||!review.validate(model).valid)return;
        for(const row of model.answers){const result=options.rules.answer(round,row.blank?"":row.text);if(result)options.record(result,round);options.rules.next(round);}release();options.completed(round);
      }
      function initialize(){
        get("grammarPaperPreviousButton").addEventListener("click",()=>move(-1));get("grammarPaperNextButton").addEventListener("click",()=>move(1));
        get("grammarPaperBackButton").addEventListener("click",()=>{if(!accessible()||model.busy)return;model.stage="work";render();});
        ["grammarPaperCamera","grammarPaperUpload"].forEach(id=>get(id).addEventListener("change",event=>{photos(Array.from(event.target.files||[]));event.target.value="";}));
        get("grammarPaperOCRButton").addEventListener("click",recognize);get("grammarPaperCancelButton").addEventListener("click",cancel);get("grammarPaperGradeButton").addEventListener("click",grade);
        get("grammarPrintButton").addEventListener("click",()=>{if(!accessible())return;document.body.classList.add("grammar-printing");try{window.print();}finally{document.body.classList.remove("grammar-printing");}});
      }
      return {initialize,start,resume,beforeLeave:screen=>{if(screen!==get("grammarPaperScreen"))cancel();},model:()=>model};
    }
