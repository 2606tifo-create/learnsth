    function createGrammarPaperView(catalog) {
      const get=id=>document.getElementById(id),tense=id=>catalog.displayName(id);
      const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;};
      function prompt(task){return task.mode==="recognize"?"Benenne die Zeitform.":"Schreibe den Satz in "+tense(task.tense)+". Behalte Person, Satzart und alle anderen Wörter bei; ergänze keine Zeitangabe.";}
      function render(round,model,actions){
        get("grammarPaperWork").hidden=model.stage!=="work";get("grammarPaperReview").hidden=model.stage!=="review";
        const task=round.tasks[model.index];get("grammarPaperCounter").textContent="Aufgabe "+(model.index+1)+" von "+round.tasks.length;
        get("grammarPaperPrompt").textContent=prompt(task);get("grammarPaperSentence").textContent=(model.index+1)+". "+task.sentence;
        get("grammarPaperPreviousButton").disabled=model.index===0;get("grammarPaperNextButton").textContent=model.index===round.tasks.length-1?"Antworten kontrollieren":"Nächste Aufgabe";
        const print=get("grammarPrintSheet");print.replaceChildren(el("h1","Englisch · Zeitformen"),el("p","Name: ____________________    Datum: _______________"),el("p","Notiere jede Antwort mit ihrer Aufgabennummer. Bei Umwandlungen nur die Verbform ändern."));
        round.tasks.forEach((item,index)=>{const block=el("section",undefined,"grammar-print-task");block.append(el("h2","Aufgabe "+(index+1)),el("p",prompt(item)),el("p",item.sentence),el("p","________________________________________________________________"));print.appendChild(block);});
        if(model.stage!=="review")return;
        const rows=get("grammarPaperAnswers");rows.replaceChildren();model.answers.forEach((answer,index)=>{
          const item=round.tasks[index],panel=el("section",undefined,"grammar-panel grammar-paper-answer");panel.append(el("h2","Aufgabe "+answer.number),el("p",prompt(item)),el("p",item.sentence,"grammar-english"));
          const label=el("label","Antwort vom Blatt"),input=el("textarea");input.id="grammarPaperAnswer"+answer.number;input.rows=2;input.maxLength=2000;input.value=answer.text;input.disabled=model.busy||answer.blank;input.setAttribute("spellcheck","false");label.setAttribute("for",input.id);
          input.addEventListener("input",()=>{actions.edit(answer.number,input.value);checkbox.checked=false;});panel.append(label,input);
          const checked=el("label",undefined,"practice-option"),checkbox=el("input");checkbox.type="checkbox";checkbox.checked=answer.confirmed;checkbox.disabled=model.busy;checkbox.addEventListener("change",()=>actions.confirm(answer.number,checkbox.checked));checked.append(checkbox,el("span","Nummer und Antwort mit meinem Blatt verglichen"));panel.appendChild(checked);
          const blankLabel=el("label",undefined,"practice-option"),blank=el("input");blank.type="checkbox";blank.checked=answer.blank;blank.disabled=model.busy;blank.addEventListener("change",()=>actions.blank(answer.number,blank.checked));blankLabel.append(blank,el("span","Auf meinem Blatt bewusst leer gelassen"));panel.appendChild(blankLabel);
          answer.issues.forEach(issue=>panel.appendChild(el("p",issue,"grammar-note")));rows.appendChild(panel);
        });
        const photos=get("grammarPaperPhotos");photos.replaceChildren();model.photos.forEach((photo,index)=>{const row=el("div",undefined,"grammar-photo");const image=el("img");image.src=photo.url;image.alt="Antwortfoto "+(index+1);const remove=el("button","Foto "+(index+1)+" entfernen","secondary-button");remove.type="button";remove.disabled=model.busy;remove.addEventListener("click",()=>actions.remove(index));row.append(image,remove);photos.appendChild(row);});
        const labels={missing:"Nummer fehlt",duplicate:"Nummer mehrfach erkannt",unknown:"Unbekannte Nummer",unnumbered:"Text ohne Nummer"};
        get("grammarPaperIssues").textContent=model.issues.map(issue=>(issue.number?issue.number+": ":"")+(labels[issue.kind]||"Zuordnung prüfen")).join(" · ");
        status(model,actions.valid());
      }
      function status(model,valid){get("grammarPaperStatus").textContent=model.status;get("grammarPaperGradeButton").disabled=model.busy||!valid;get("grammarPaperOCRButton").disabled=model.busy||!model.photos.length;get("grammarPaperCancelButton").hidden=!model.busy;get("grammarPaperCamera").disabled=model.busy;get("grammarPaperUpload").disabled=model.busy;}
      return {render,status};
    }
