function createStyleView(catalog){
 const get=id=>document.getElementById(id),el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;},name=s=>s==="nominal"?"Nominalstil":"Verbalstil";
 function settings(config){for(const [kind,values] of [["Mode",catalog.modes],["Level",catalog.levels]])for(const key of Object.keys(values))get("style"+kind+"-"+key).setAttribute("aria-pressed",String(config[kind==="Mode"?"mode":"level"]===key));}
 function question(state,answer){
  const q=state.questions[state.index],rewrite=q.mode==="rewrite";
  get("styleQuestionNumber").textContent="Aufgabe "+(state.index+1)+" von "+state.questions.length;
  get("styleQuestionTitle").textContent=rewrite?"Schreibe im "+name(q.target):"Welcher Stil ist das?";
  get("styleQuestion").textContent=q.text;get("styleInputArea").hidden=!rewrite;get("styleAnswers").hidden=rewrite;
  animateUpdatedPracticeQuestion(get("styleQuestion"),state);
  get("styleInput").value=state.draft||"";get("styleInput").readOnly=state.checked;get("styleSubmitButton").hidden=state.checked;
  get("styleAnswers").replaceChildren(...(q.choices||[]).map(value=>{const button=el("button",name(value));button.type="button";button.className="secondary-button";button.setAttribute("data-style",value);button.disabled=state.checked;button.addEventListener("click",()=>answer(value,state.id,q.id));return button;}));
  renderAnswerVerdict(get("styleFeedback"),state.feedback?.kind||null,state.feedback?(rewrite?"Vergleiche Bedeutung, handelnde Personen und Zeit mit den Mustern. ":name(q.answer)+". ")+q.explanation:"");
  get("styleModels").replaceChildren(...(state.feedback?.variants||[]).map(value=>el("p",value)));get("styleModelArea").hidden=!state.feedback?.variants;
  get("styleNextButton").hidden=!state.checked||!rewrite;get("styleStatus").textContent="";
 }
 function result(state){
  get("styleResultSummary").textContent=state.correct+" von "+state.questions.length+" Antworten bestätigt; "+state.wrong.length+" sichere Zuordnungsfehler; "+state.uncertain.length+" Antworten automatisch nicht beurteilt.";
  get("styleWrongButton").hidden=!state.wrong.length;get("styleUncertainButton").hidden=!state.uncertain.length;
  get("styleReview").replaceChildren(...state.responses.map(response=>{const q=state.questions.find(q=>q.id===response.questionId),box=el("details");box.className="geometry-panel";box.append(el("summary",q.text),el("p","Deine Antwort: "+(q.mode==="recognize"?name(response.input):response.input)),el("p",response.kind==="uncertain"?"Automatische Bewertung unsicher":response.kind==="correct"?"Antwort bestätigt":"Zuordnung falsch"));for(const model of q.variants||[name(q.answer)])box.append(el("p","Muster: "+model));return box;}));
 }
 function theory(sections){get("styleTheoryBody").replaceChildren(...sections.map((s,i)=>{const d=el("details");d.className="geometry-panel";d.open=i===0;d.append(el("summary",s.title));for(const text of s.paragraphs)d.append(el("p",text));for(const ex of s.examples)d.append(el("p","Nominalstil: "+ex.nominal),el("p","Verbalstil: "+ex.verbal));return d;}));}
 return Object.freeze({settings,question,result,theory});
}
