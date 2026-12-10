    function createGrammarView(catalog) {
      const get=id=>document.getElementById(id);
      const element=(tag,text,style)=>{const node=document.createElement(tag);if(text!==undefined)node.textContent=text;if(style)node.className=style;return node;};
      function panel(title){const node=element("section",undefined,"grammar-panel");node.appendChild(element("h2",title));return node;}
      function list(items){const node=element("ul");items.forEach(text=>node.appendChild(element("li",text)));return node;}
      function group(title){const node=element("section",undefined,"grammar-group");node.appendChild(element("h2",title));return node;}
      function lessons(open) {
        const target=get("grammarLessonList");target.replaceChildren();
        catalog.groups.forEach(category=>{const block=group(category.name);
          catalog.tenses.filter(t=>t.group===category.id).forEach(t=>{const button=element("button",catalog.displayName(t),"secondary-button grammar-lesson-link");button.type="button";button.dataset.tense=t.id;button.addEventListener("click",()=>open(t.id));block.appendChild(button);});target.appendChild(block);
        });
      }
      function lesson(id) {
        const tense=catalog.tenses.find(t=>t.id===id);if(!tense)return;
        get("grammarLessonTitle").textContent=catalog.displayName(tense);const target=get("grammarLessonBody");target.replaceChildren();
        const use=panel("Verwendung");use.appendChild(list(tense.use));target.appendChild(use);
        const formation=panel("Bildung");
        [["Aussage","positive"],["Verneinung","negative"],["Frage","question"]].forEach(([label,key])=>{const row=element("div",undefined,"grammar-formula");row.append(element("h3",label),element("p",tense.formation[key]));formation.appendChild(row);});
        formation.appendChild(element("p","Grundform: z. B. work. V2: Vergangenheitsform. V3: Partizip, z. B. worked oder written.","grammar-note"));target.appendChild(formation);
        const signals=panel("Signalwörter");signals.append(element("p",tense.signals.join(" · ")),element("p","Diese Wörter geben Hinweise. Erst der ganze Satz und sein Zusammenhang bestimmen die passende Form.","grammar-note"));target.appendChild(signals);
        const sample=panel("Beispiele");tense.examples.forEach(example=>{const row=element("div",undefined,"grammar-example");row.append(element("p",example.en,"grammar-english"),element("p",example.de,"grammar-note"));sample.appendChild(row);});target.appendChild(sample);
        const special=panel("Besonderheiten");special.appendChild(element("p",tense.note));target.appendChild(special);
      }
      function selection(selected,change) {
        const target=get("grammarTenseSelection");
        if(!target.children.length){
          const chevron=get("dailyGoalSettings").querySelector(".settings-chevron");
          for(const category of catalog.groups){
            const block=element("details",undefined,"settings-card subject-topic-group grammar-tense-group");
            const heading=element("summary",undefined,"settings-toggle");
            heading.appendChild(element("span",category.name));
            if(chevron)heading.appendChild(chevron.cloneNode(true));
            const options=element("div",undefined,"grammar-group");
            for(const tense of catalog.tenses.filter(t=>t.group===category.id)){
              const row=element("label",undefined,"practice-option grammar-tense-option"),input=element("input");
              input.type="checkbox";input.value=tense.id;
              input.addEventListener("change",()=>change(tense.id,input.checked));
              row.append(input,element("span",catalog.displayName(tense)));options.appendChild(row);
            }
            block.append(heading,options);target.appendChild(block);
          }
        }
        target.querySelectorAll("input").forEach(input=>{input.checked=selected.has(input.value);});
        get("grammarStartButton").disabled=selected.size===0;
      }
      function icons() {
        const source=document.querySelector("#grammarButton .material-icon");
        for(const screen of grammarScreens)screen.querySelectorAll(".module-icon").forEach(target=>{if(source&&!target.children.length)target.appendChild(source.cloneNode(true));});
      }
      const names={recognize:"Zeitform erkennen",transform:"Sätze umwandeln",paper:"Auf Papier üben"};
      const tenseName=id=>catalog.displayName(id);
      function question(state,answer) {
        const task=state.tasks[state.index];get("grammarExerciseTitle").textContent=names[state.mode];
        get("grammarCounter").textContent="Aufgabe "+(state.index+1)+" von "+state.tasks.length+" · "+state.correct+" richtig";
        const percent=Math.round(state.index/state.tasks.length*100);get("grammarProgress").setAttribute("aria-valuenow",String(percent));get("grammarProgressFill").style.width=percent+"%";animateProgress(get("grammarProgressFill"));
        get("grammarSentence").textContent=task.sentence;
        get("grammarTaskInstruction").textContent=task.mode==="recognize"?"Welche Zeitform hat dieser Satz?":"Ziel: "+tenseName(task.tense)+". Ändere nur die Verbform. Behalte Person, Satzart und alle anderen Wörter bei; ergänze keine Zeitangabe.";
        const choices=get("grammarChoices");choices.replaceChildren();choices.hidden=task.mode!=="recognize";
        if(task.mode==="recognize")task.choices.forEach(id=>{const button=element("button",tenseName(id),"secondary-button grammar-choice");button.type="button";button.dataset.tense=id;button.addEventListener("click",()=>answer(id));choices.appendChild(button);});
        get("grammarAnswerForm").hidden=task.mode!=="transform";get("grammarAnswer").value=state.draft||"";get("grammarCheckButton").disabled=state.checked;
        get("grammarAnswer").readOnly=state.checked;get("grammarNextButton").hidden=true;get("grammarClue").hidden=true;renderAnswerVerdict(get("grammarFeedback"),null);
        if(state.checked)feedback(state);
      }
      function feedback(state) {
        get("grammarCounter").textContent="Aufgabe "+(state.index+1)+" von "+state.tasks.length+" · "+state.correct+" richtig";
        const {task,correct}=state.last,solution=task.mode==="recognize"?tenseName(task.tense):task.target;
        get("grammarChoices").querySelectorAll("button").forEach(button=>{button.disabled=true;button.classList.toggle("is-answer",button.dataset.tense===task.tense);});
        renderAnswerVerdict(get("grammarFeedback"),correct?"correct":"incorrect",correct?null:"Richtige Lösung: "+solution);
        const clue=get("grammarClue");clue.hidden=correct;clue.textContent=task.clue;
        get("grammarCheckButton").disabled=true;get("grammarAnswer").readOnly=true;
        const next=get("grammarNextButton");next.hidden=false;next.textContent=state.index===state.tasks.length-1?"Ergebnis ansehen":"Weiter";
      }
      function result(state) {
        get("grammarResultSummary").textContent=state.correct+" von "+state.tasks.length+" richtig · "+Math.round(state.correct/state.tasks.length*100)+" %";
        get("grammarResultNote").textContent=state.wrong.length?state.wrong.length+" Aufgaben zum Wiederholen.":"Alles richtig!";
        get("grammarWrongButton").hidden=!state.wrong.length;
        get("grammarWrongButton").textContent=state.mode==="paper"?"Falsche nochmal üben":"Fehler wiederholen";
        get("grammarAgainButton").textContent=state.mode==="paper"?"Gleiche Auswahl wiederholen":"Alle Aufgaben wiederholen";
        get("grammarChooseButton").textContent=state.mode==="paper"?"Neue Auswahl":"Modus wählen";
        get("grammarNewButton").hidden=state.mode==="paper";get("grammarNewButton").disabled=state.mode==="paper";
        const details=get("grammarResultDetails");details.replaceChildren();details.parentElement.hidden=state.mode==="paper";
        if(state.mode==="paper"){get("grammarResultNote").textContent+=" Selbst kontrolliert.";return;}
        state.results.forEach((result,index)=>{const block=element("section"),task=result.task;block.append(element("h2",(index+1)+". "+(result.correct?"Richtig":"Falsch")),element("p",task.sentence),element("p","Deine Antwort: "+(result.answer||"Leer gelassen")),element("p","Lösung: "+(task.mode==="recognize"?tenseName(task.tense):task.target)));if(!result.correct)block.appendChild(element("p",tenseName(task.tense)+" · "+task.clue,"grammar-note"));details.appendChild(block);});
        details.parentElement.open=false;
      }
      function summary(data){
        const target=get("grammarSummary");target.hidden=false;target.replaceChildren(element("h2","Dein Grammatikfortschritt"));
        target.appendChild(element("p",data.total+" "+(data.total===1?"Aufgabe":"Aufgaben")+" · "+data.correct+" richtig"));
        target.appendChild(element("p",data.account?"Zuerst lokal gespeichert. Der Cloud-Abgleich erfolgt mit deinem Konto, sobald die Verbindung verfügbar ist.":"Auf diesem Gerät gespeichert. Gast- und Kontodaten bleiben getrennt.","grammar-note"));
        const warning=data.unavailable?"Kontostand momentan nicht zugänglich. Vorhandene Daten bleiben erhalten.":data.temporary?"Speicher gesperrt: Neue Ergebnisse bleiben nur in dieser geöffneten Seite.":data.pending?"Änderungen noch nicht dauerhaft gespeichert. Behalte diese Seite geöffnet.":"";
        if(warning)target.appendChild(element("p",warning,"grammar-note"));if(data.damaged)target.appendChild(element("p","Einige gespeicherte Einträge sind beschädigt. Sie wurden unverändert erhalten; gültige Ergebnisse werden weiter angezeigt.","grammar-note"));
        const details=element("details"),toggle=element("summary","Fortschritt nach Zeitform");details.appendChild(toggle);catalog.tenses.forEach(tense=>{const row=data.byTense[tense.id];if(row)details.appendChild(element("p",catalog.displayName(tense)+": "+row.correct+" richtig, "+(row.total-row.correct)+" Fehler"));});target.appendChild(details);get("grammarProgressRetry").hidden=!data.pending;
      }
      return {lessons,lesson,selection,icons,question,feedback,result,tenseName,summary};
    }
