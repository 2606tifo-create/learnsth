    function createPythagorasView(mathView,draw,catalog) {
      const get=id=>document.getElementById(id),theoryView=createMathTheoryView(mathView);
      const levels={easy:"Leicht",hard:"Schwer",expert:"Sehr schwer"};let theoryReady=false;
      function theory(){
        if(theoryReady)return;theoryReady=true;
        theoryView.render(catalog.theory,get("pythagorasTheoryBody"));
        const figure=draw({type:"identify",given:{a:"3",b:"4"},labels:{a:"a",b:"b",c:"c"},rotation:0},{theory:true});
        get("pythagorasTheoryFigure").replaceChildren(figure);
      }
      function progress(state){const percent=(state.correct+state.incorrect)/state.questions.length*100;get("pythagorasProgressFill").style.width=percent+"%";get("pythagorasProgress").style.setProperty("--progress-end",percent+"%");get("pythagorasProgress").setAttribute("aria-valuenow",String(Math.round(percent)));}
      function question(state,draft,onAnswer){
        const q=state.questions[state.index],numeric=q.type==="calculate";
        get("pythagorasPracticeScreen").dataset.kind=q.type;
        get("pythagorasCounter").textContent=levels[q.level]+" · "+(state.index+1)+" / "+state.questions.length;progress(state);
        let text;
        if(numeric)text="Gegeben: "+Object.entries(q.given).map(([key,value])=>key+" = "+value.replace(".",",")+" cm").join(", ")+". Gesucht: "+q.target+".";
        else if(q.type==="converse")text="Seiten: "+q.sides.map(value=>value.replace(".",",")+" cm").join(", ")+". Ist das Dreieck rechtwinklig?";
        else text="Welche Seite ist die Hypotenuse?";
        get("pythagorasQuestion").textContent=text;
        const svg=draw(q),figure=get("pythagorasFigure");figure.replaceChildren();figure.hidden=!svg;if(svg)figure.appendChild(svg);
        animateUpdatedPracticeQuestion(get("pythagorasQuestion"),state);
        if(svg)animateUpdatedPracticeQuestion(figure,state);
        get("pythagorasAnswerForm").hidden=!numeric;get("pythagorasChoices").hidden=numeric;
        get("pythagorasAnswer").value=draft||"";get("pythagorasAnswer").setAttribute("aria-readonly","false");get("pythagorasCheckButton").hidden=false;
        renderAnswerVerdict(get("pythagorasFeedback"),null);get("pythagorasNextButton").hidden=true;
        const choices=get("pythagorasChoices");choices.replaceChildren();
        if(!numeric){
          const values=q.type==="converse"?[["yes","Ja"],["no","Nein"]]:Object.values(q.labels).sort().map(value=>[value,"Seite "+value]);
          for(const[value,label]of values){const button=document.createElement("button");button.type="button";button.className="geometry-choice";button.dataset.answer=value;button.textContent=label;button.addEventListener("click",()=>onAnswer(value));choices.appendChild(button);}
        }
        if(state.feedback)feedback(state);
      }
      function feedback(state){
        const q=state.questions[state.index];renderAnswerVerdict(get("pythagorasFeedback"),state.feedback.status,state.feedback.message);
        get("pythagorasAnswer").setAttribute("aria-readonly","true");
        get("pythagorasCheckButton").hidden=true;get("pythagorasNextButton").hidden=false;
        get("pythagorasNextButton").textContent=state.index===state.questions.length-1?"Ergebnis ansehen":"Weiter";
        for(const button of get("pythagorasChoices").children){button.disabled=true;button.classList.toggle("is-answer",button.dataset.answer===q.answer);}
        progress(state);
      }
      function invalid(message){const target=get("pythagorasFeedback");renderAnswerVerdict(target,null);target.textContent=message;}
      function result(state){
        get("pythagorasResultSummary").textContent=state.correct+" von "+state.questions.length+" richtig";
        for(const[id,value]of[["pythagorasResultTotal",state.questions.length],["pythagorasResultCorrect",state.correct],["pythagorasResultIncorrect",state.incorrect],["pythagorasResultRate",Math.round(state.correct/state.questions.length*100)+" %"]])get(id).textContent=String(value);
        get("pythagorasWrongButton").hidden=state.wrong.length===0;
      }
      function viewport(screen){
        const active=screen.id==="pythagorasPracticeScreen",viewport=window.visualViewport,height=viewport?viewport.height:window.innerHeight;
        document.body.classList.toggle("pythagoras-practice-active",active);document.body.classList.toggle("pythagoras-short",active&&height<500);
        if(active)document.documentElement.style.setProperty("--pythagoras-height",height+"px");else document.documentElement.style.removeProperty("--pythagoras-height");
      }
      return Object.freeze({theory,question,feedback,invalid,result,viewport});
    }
