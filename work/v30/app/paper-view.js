    function createPaperView(options){
      const germanText=options.germanText||(card=>card.german);
      const document=options.document,get=id=>document.getElementById(id),addText=options.addText;let actions={},lastTask=null,lastReviewTask=null;
      const bind=(id,name,...args)=>get(id).addEventListener("click",()=>actions[name]?.(...args));
      [["paperBeginButton","begin"],["paperPreviousTaskButton","previousTask"],["paperNextTaskButton","nextTask"],["paperTaskExpandButton","toggleTaskText"],["paperHelpButton","help"],["paperHelpCloseButton","closeHelp"],["paperSelfPreviousButton","previousReview"],["paperSelfNextButton","nextReview"],["paperBackToTasksButton","backToTasks"],["paperRepeatWrongButton","repeatWrong"],["paperRepeatSelectionButton","repeatSelection"],["paperChooseSelectionButton","chooseSelection"]].forEach(pair=>bind(...pair));
      let reviewNumber=null;
      for(const [id,correct]of [["paperSelfRightButton",true],["paperSelfWrongButton",false]]){
        const button=get(id);let press=null;
        const capture=()=>{press={pick:actions.pick,number:reviewNumber};};
        button.addEventListener("pointerdown",event=>{if(event.button===0&&event.isPrimary!==false)capture();});
        button.addEventListener("keydown",event=>{if(!["Enter"," "].includes(event.key))return;if(event.repeat||event.isComposing){event.preventDefault();return;}capture();});
        for(const type of ["pointercancel","blur"])button.addEventListener(type,()=>{press=null;});
        button.addEventListener("click",event=>{const intent=press||{pick:actions.pick,number:reviewNumber};press=null;if(event.detail>1)return;intent.pick?.(correct,intent.number);});
      }
      function render(state,nextActions){
        actions=nextActions;const initial=state.stage==="instructions",review=state.stage==="review",task=state.tasks[state.taskIndex||0];
        if(task!==lastTask){get("paperTasks").scrollTop=0;lastTask=task;}
        get("paperInstructions").hidden=!initial&&!state.helpOpen;get("paperBeginButton").hidden=!initial;get("paperHelpCloseButton").hidden=initial||!state.helpOpen;get("paperHelpButton").hidden=initial;
        get("paperHelpButton").setAttribute("aria-expanded",String(Boolean(state.helpOpen)));get("paperTasksPanel").hidden=initial||review;get("paperReviewPanel").hidden=!review;
        get("paperDescription").textContent=review?"Vergleiche dein Blatt mit der Lösung und wähle Richtig oder Falsch.":"Schreibe nummerierte englische Antworten auf Papier. Danach kontrollierst du selbst.";
        get("paperRoundLabel").textContent="Runde "+state.roundNumber+" · "+state.tasks.length+" Aufgaben";get("paperStatus").textContent=state.status||"";
        get("paperSelectionLabel").textContent=state.selectionLabel;get("paperTaskNumber").textContent="Nummer "+task.number;get("paperTaskPrompt").textContent=germanText(task);get("paperTaskCount").textContent="Karte "+task.number+" von "+state.tasks.length;
        const percent=Math.round((state.writingFinished?state.tasks.length:state.taskIndex)/state.tasks.length*100);get("paperTaskProgressFill").style.width=percent+"%";options.animateProgress?.(get("paperTaskProgressFill"));get("paperTaskProgress").setAttribute("aria-valuenow",String(percent));
        get("paperPreviousTaskButton").hidden=true;get("paperPreviousTaskButton").disabled=true;get("paperNextTaskButton").textContent=state.taskIndex===state.tasks.length-1?"Selbst kontrollieren":"Nächste Vokabel";
        for(const id of ["paperSelfPreviousButton","paperSelfNextButton","paperBackToTasksButton"]){get(id).hidden=true;get(id).disabled=true;}
        get("paperTaskExpandButton").textContent=state.expanded?"Zur kompakten Karte":"Text vollständig ansehen";get("paperTaskExpandButton").setAttribute("aria-expanded",String(Boolean(state.expanded)));
        if(review){const index=state.reviewIndex||0,current=state.tasks[index],choice=state.answers[index]?.selfCorrect;
          if(current!==lastReviewTask){get("paperSelfSolution").parentElement.scrollTop=0;lastReviewTask=current;}
          reviewNumber=current.number;get("paperSelfNumber").textContent="Nummer "+current.number;get("paperSelfSolution").textContent=current.english;get("paperSelfGerman").textContent=germanText(current);
          get("paperSelfRightButton").setAttribute("aria-pressed",String(choice===true));get("paperSelfWrongButton").setAttribute("aria-pressed",String(choice===false));
          get("paperSelfStatus").textContent=choice===true?"Als richtig markiert":choice===false?"Als falsch markiert":"Vergleiche die Schreibweise auf deinem Blatt.";
        }
      }
      function setWritingLayout(layout){const was=document.body.classList.contains("paper-writing-active");[document.documentElement,document.body].forEach(e=>{e.classList.toggle("paper-writing-active",layout.locked===true);e.classList.toggle("paper-text-expanded",layout.expanded===true);});if(was!==layout.locked)document.querySelector("main").scrollTop=0;}
      function fitTask(){
        const word=get("paperTaskPrompt"),card=get("paperTasks"),button=get("paperTaskExpandButton");word.style.removeProperty("font-size");button.hidden=true;button.disabled=true;
        if(!document.body.classList.contains("paper-writing-active"))return;
        if(!(card.clientHeight>0))return;
        if(!options.window?.getComputedStyle)return;let size=parseFloat(options.window.getComputedStyle(word).fontSize);if(!Number.isFinite(size))return;
        while(card.scrollHeight>card.clientHeight+1&&size>16){size=Math.max(16,size-2);word.style.fontSize=size+"px";}
      }
      function renderResult(result,nextActions){
        actions=nextActions;get("paperResultTitle").textContent=result.incorrect?"Runde kontrolliert":"Alle Antworten richtig!";
        get("paperResultSummary").textContent=result.correct+" von "+result.total+" richtig · "+result.incorrect+" falsch · "+result.percentage+" %.";
        get("paperResultRows").replaceChildren();get("paperResultRows").hidden=true;
        get("paperResultWrongSummary").textContent=result.incorrect?"In der nächsten Runde stehen nur die "+result.incorrect+" Fehler dieser Runde.":"Alle Wörter dieser Runde waren richtig.";get("paperRepeatWrongButton").hidden=!result.incorrect;get("paperRepeatSelectionButton").disabled=!result.total;
        get("paperResultRemaining").hidden=result.selfChecked===true||!Number.isInteger(result.remaining);get("paperResultRemaining").textContent=Number.isInteger(result.remaining)?result.remaining+" gespeicherte Fehlerwörter bis zum Wiederholungsziel.":"";
      }
      return {render,renderResult,setWritingLayout,fitTask};
    }
