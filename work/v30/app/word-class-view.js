function createWordClassView(catalog,rules) {
  const get=id=>document.getElementById(id),element=(tag,text)=>{const node=document.createElement(tag);if(text!==undefined)node.textContent=text;return node;};
  function initialize(changeCategory,changeFormat){
    get("wordClassCategories").replaceChildren(...Object.entries(catalog.categories).map(([category,name])=>{
      const label=element("label");label.className="set-option word-class-category";
      const input=element("input");input.type="checkbox";input.value=category;input.id="wordClassCategory-"+category;
      label.setAttribute("for",input.id);input.addEventListener("change",()=>changeCategory(category,input.checked));label.append(input,element("span",name));return label;
    }));
    get("wordClassFormats").querySelectorAll("[data-word-class-format]").forEach(button=>button.addEventListener("click",()=>changeFormat(button.dataset.wordClassFormat)));
  }
  function settings(config){
    for(const category of Object.keys(catalog.categories)){
      const input=get("wordClassCategory-"+category),excluded=config.format==="word"&&category==="attributive";
      input.checked=config.categories.includes(category);input.disabled=excluded;input.closest("label").hidden=excluded;
    }
    get("wordClassFormats").querySelectorAll("[data-word-class-format]").forEach(button=>button.setAttribute("aria-pressed",String(button.dataset.wordClassFormat===config.format)));
    const count=rules.available(config).length;
    get("wordClassAvailable").textContent=count?"Für diese Auswahl stehen "+count+" Beispiele bereit. Eine Runde enthält bis zu 12 verschiedene Aufgaben.":"Wähle mindestens eine passende Kategorie aus.";
    get("wordClassArticleNote").hidden=config.format!=="word"||!config.categories.includes("article");
    get("wordClassStartButton").disabled=count===0;
  }
  function question(state,answer){
    const current=state.questions[state.index];if(!current)return;
    get("wordClassQuestionNumber").textContent="Aufgabe "+(state.index+1)+" von "+state.questions.length;
    get("wordClassQuestionTitle").textContent=state.config.format==="word"?"Welche Kategorie passt?":"Bestimme das markierte Wort";
    const target=get("wordClassQuestion");
    if(state.config.format==="word")target.textContent=current.word;
    else{const mark=element("mark",current.word);mark.className="word-class-target";target.replaceChildren(element("span",current.before),mark,element("span",current.after));}
    animateUpdatedPracticeQuestion(target,state);
    get("wordClassAnswers").replaceChildren(...current.choices.map(category=>{
      const button=element("button",catalog.categories[category]);button.type="button";button.className="secondary-button";button.setAttribute("data-category",category);button.setAttribute("aria-pressed",String(state.chosen===category));button.disabled=state.checked;
      button.addEventListener("click",()=>answer(category,state.id,current.id));return button;
    }));
    renderAnswerVerdict(get("wordClassFeedback"),state.checked?state.chosen===current.answer?"correct":"incorrect":null,"Kategorie: "+catalog.categories[current.answer]+". "+current.explanation);
    get("wordClassNextButton").hidden=!state.checked;
  }
  function result(state){
    get("wordClassResultSummary").textContent=state.correct+" von "+state.questions.length+" Aufgaben richtig zugeordnet.";
    get("wordClassWrongButton").hidden=state.wrong.length===0;get("wordClassAgainButton").hidden=state.questions.length===1;
    get("wordClassSingletonNote").hidden=state.questions.length!==1;
  }
  function theory(sections){
    get("wordClassTheoryBody").replaceChildren(...sections.map((section,index)=>{
      const details=element("details");details.className="geometry-panel word-class-theory-section";details.open=index===0;details.append(element("summary",section.title));
      for(const text of section.paragraphs)details.append(element("p",text));
      for(const example of section.examples||[]){
        const box=element("div");box.className="word-class-theory-example";
        const sentence=element("p"),mark=element("mark",example.word);mark.className="word-class-target";
        sentence.append(element("span",example.before),mark,element("span",example.after));
        box.append(sentence,element("p","Kategorie: "+catalog.categories[example.category]+". "+example.explanation));details.append(box);
      }
      return details;
    }));
  }
  return Object.freeze({initialize,settings,question,result,theory});
}
