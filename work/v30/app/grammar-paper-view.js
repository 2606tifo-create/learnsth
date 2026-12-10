    function createGrammarPaperView(catalog) {
      const get=id=>document.getElementById(id),tense=id=>catalog.displayName(id);
      const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;};
      let writingContext=null,reviewContext=null;
      function prompt(task){return task.mode==="recognize"?"Benenne die Zeitform.":"Schreibe den Satz in "+tense(task.tense)+". Behalte Person, Satzart und alle anderen Wörter bei; ergänze keine Zeitangabe.";}
      function render(round,model){
        const reviewing=model.stage==="review",task=round.tasks[model.index];
        if(reviewing){if(reviewContext?.round!==round||reviewContext.task!==task)get("grammarPaperSelfSolution").parentElement.scrollTop=0;reviewContext={round,task};}
        else{if(writingContext?.round!==round||writingContext.task!==task)get("grammarPaperWork").scrollTop=0;writingContext={round,task};}
        get("grammarPaperWork").hidden=reviewing;get("grammarPaperReview").hidden=!reviewing;get("grammarPrintButton").hidden=reviewing;
        get("grammarPaperDescription").textContent=reviewing?"Vergleiche dein Blatt mit der Lösung und wähle Richtig oder Falsch.":"Schreibe die Antworten mit ihrer Aufgabennummer auf dein Blatt. Danach kontrollierst du selbst.";
        get("grammarPaperCounter").textContent="Aufgabe "+(model.index+1)+" von "+round.tasks.length;
        get("grammarPaperPrompt").textContent=prompt(task);get("grammarPaperSentence").textContent=(model.index+1)+". "+task.sentence;
        get("grammarPaperPreviousButton").hidden=true;get("grammarPaperPreviousButton").disabled=true;get("grammarPaperNextButton").textContent=model.index===round.tasks.length-1?"Selbst kontrollieren":"Nächste Aufgabe";
        get("grammarPaperReviewTitle").textContent="Kontrolle "+(model.index+1)+" von "+round.tasks.length;
        get("grammarPaperSelfNumber").textContent=reviewing?"Nummer "+(model.index+1):"";
        get("grammarPaperSelfPrompt").textContent=reviewing?prompt(task):"";
        get("grammarPaperSelfSentence").textContent=reviewing?(model.index+1)+". "+task.sentence:"";
        get("grammarPaperSelfSolution").textContent=reviewing?task.mode==="recognize"?tense(task.tense):task.target:"";
        get("grammarPaperStatus").textContent=model.status||(reviewing?"Selbstkontrolle: Vergleiche die Lösung mit deinem Blatt.":"");
        for(const [id,correct]of [["grammarPaperSelfRightButton",true],["grammarPaperSelfWrongButton",false]]){get(id).disabled=model.busy||model.committing&&model.answers[model.index].selfCorrect!==correct;get(id).setAttribute("aria-pressed",String(model.answers[model.index].selfCorrect===correct));}
        const print=get("grammarPrintSheet");print.replaceChildren(el("h1","Englisch · Zeitformen"),el("p","Name: ____________________    Datum: _______________"),el("p","Notiere jede Antwort mit ihrer Aufgabennummer. Bei Umwandlungen nur die Verbform ändern."));
        round.tasks.forEach((item,index)=>{const block=el("section",undefined,"grammar-print-task");block.append(el("h2","Aufgabe "+(index+1)),el("p",prompt(item)),el("p",item.sentence),el("p","________________________________________________________________"));print.appendChild(block);});
      }
      return {render};
    }
