function createAbcView(catalog){
 const get=id=>document.getElementById(id),el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
 function settings(level){for(const key of Object.keys(catalog.levels))get("abcLevel-"+key).setAttribute("aria-pressed",String(key===level));}
 function question(state,choose){
  const q=state.questions[state.index];get("abcCounter").textContent="Wortgruppe "+(state.index+1)+" von "+state.questions.length;
  get("abcWords").replaceChildren(...q.words.map(word=>{const b=el("button",word);b.className="secondary-button";b.type="button";b.disabled=state.checked||state.order.includes(word);b.setAttribute("aria-pressed",String(state.order.includes(word)));b.addEventListener("click",()=>choose(word,false,state.id,q.id));return b;}));
  animateUpdatedPracticeQuestion(get("abcWords"),state);
  get("abcOrder").replaceChildren(...state.order.map((word,index)=>{const item=el("li"),b=el("button",word);b.type="button";b.className="secondary-button";b.setAttribute("aria-label",(index+1)+". "+word+" – aus der Reihenfolge entfernen");b.disabled=state.checked;b.addEventListener("click",()=>choose(word,true,state.id,q.id));item.append(b);return item;}));
  get("abcSubmitButton").disabled=state.checked||state.order.length!==q.words.length;get("abcSubmitButton").hidden=state.checked;
  get("abcClearButton").disabled=state.checked||!state.order.length;
  renderAnswerVerdict(get("abcFeedback"),state.feedback?.kind||null,state.feedback?.message||"");
  get("abcSolution").hidden=!state.checked;get("abcSolution").textContent=state.checked?"Richtige Reihenfolge: "+q.solution.join(" → "):"";
  get("abcNextButton").hidden=!state.checked;get("abcStatus").textContent="";
 }
 function result(state){get("abcResultSummary").textContent=state.correct+" von "+state.questions.length+" Wortgruppen richtig geordnet.";get("abcWrongButton").hidden=!state.wrong.length;}
 function theory(){get("abcTheoryBody").replaceChildren(...catalog.theory.map((section,i)=>{const d=el("details");d.className="geometry-panel";d.open=i===0;d.append(el("summary",section.title));for(const p of section.paragraphs)d.append(el("p",p));return d;}));}
 return Object.freeze({settings,question,result,theory});
}
