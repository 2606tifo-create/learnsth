function createMusicView(figure,practice) {
  const get = id => document.getElementById(id);
  const clefName = clef => ({treble:"Violinschlüssel",bass:"Bassschlüssel",mixed:"Violin- und Bassschlüssel"}[clef]);
  const layout=createMusicInputLayout(practice);
  let feedbackTimer=null,questionRevision=0,keyReleases=[];
  function releaseKeys(){keyReleases.forEach(release=>release());}
  function bindPianoKey(key,submit,valid){
    let held=null,pointer=null;
    const release=()=>{held=null;pointer=null;key.removeAttribute("data-pressed");};keyReleases.push(release);
    const press=()=>{key.setAttribute("data-pressed","true");try{window.navigator?.vibrate?.(20);}catch(_){};};
    key.addEventListener("pointerdown",event=>{if(!key.disabled&&valid()&&event.button===0&&event.isPrimary!==false&&pointer===null){pointer=event.pointerId;press();}});
    for(const type of ["pointerup","pointerleave","pointercancel","blur"])key.addEventListener(type,release);
    key.addEventListener("keydown",event=>{
      if(["ArrowLeft","ArrowRight","Home","End"].includes(event.key)){event.preventDefault();if(!valid())return;const keys=Array.from(key.parentElement.querySelectorAll("button")).filter(k=>!k.disabled),index=keys.indexOf(key),next=event.key==="Home"?0:event.key==="End"?keys.length-1:(index+(event.key==="ArrowLeft"?-1:1)+keys.length)%keys.length;keys[next]?.focus({preventScroll:true});return;}
      if(!["Enter"," "].includes(event.key))return;event.preventDefault();if(key.disabled||!valid()||event.repeat||event.isComposing||held!==null)return;held=event.key;press();
    });
    key.addEventListener("keyup",event=>{if(!["Enter"," "].includes(event.key))return;event.preventDefault();if(key.disabled||held!==event.key)return;release();if(valid())return key.click();});
    key.addEventListener("click",()=>{release();if(!key.disabled&&valid())submit();});
  }
  function settings(config,pianoLabels=true) {
    get("musicClefChoices").querySelectorAll("[data-music-clef]").forEach(button => button.setAttribute("aria-pressed", String(config.clef==="mixed"||button.dataset.musicClef===config.clef)));
    get("musicLevelGroup").hidden = false;
    get("musicLevelChoices").querySelectorAll("[data-music-level]").forEach(button => button.setAttribute("aria-pressed", String(button.dataset.musicLevel === config.level)));
    for(const field of ["naming","input"])get(field==="naming"?"musicNamingChoices":"musicInputChoices").querySelectorAll("button").forEach(button=>button.setAttribute("aria-pressed",String(button.dataset[field==="naming"?"musicNaming":"musicInput"]===config[field])));
    get("musicSharps").checked=config.sharps;get("musicFlats").checked=config.flats;
    get("musicPianoLabelOption").hidden=true;get("musicPianoLabels").checked=false;get("musicPianoLabels").disabled=true;
    get("musicStartButton").disabled = !config.clef || !config.level;
    get("musicClefNextButton").disabled = !config.clef;
  }
  function clearFeedback(){releaseKeys();keyReleases=[];if(feedbackTimer!==null)clearTimeout(feedbackTimer);feedbackTimer=null;get("musicFeedback").textContent="";get("musicFeedback").removeAttribute("aria-label");}
  function question(state, answer, flash=false,pianoLabels=true,canAnswer=()=>true) {
    const current = state.current; if (!current) return;
    const revision=++questionRevision;
    clearFeedback();get("musicQuestionNumber").textContent = "Noten lesen";
    get("musicCorrectCount").textContent=state.correct+" richtig";
    get("musicCurrentClef").textContent = clefName(current.clef);
    get("musicFigure").replaceChildren(figure.render(current,current.accidental));
    if(flash)playMotion(get("musicFigure"),[{opacity:.25},{opacity:1}],220);
    const piano=state.config.input==="piano";get("musicAnswers").hidden=piano;get("musicPiano").hidden=!piano;
    get("musicCompactAnswerGroup").replaceChildren();get("musicCompactAnswerGroup").hidden=true;
    const serial=state.serial,roundId=state.id,valid=()=>revision===questionRevision&&canAnswer(roundId,serial);
    const keys=layout.keys(state.config,current).map(item=>{
      const key=document.createElement("button"),label=piano?practice.pianoLabel(item.pitch,state.config):item.label;
      key.type="button";key.className=piano?"piano-key "+(item.black?"piano-black":"piano-white"):"secondary-button music-answer "+(item.black?"note-altered":"note-natural");key.dataset.pitch=String(item.pitch);if(!piano){key.dataset.note=item.value;key.hidden=item.disabled;key.style.setProperty("--note-column",String(item.black?2*({1:1,3:2,6:4,8:5,10:6})[item.pitch]:2*({0:0,2:1,4:2,5:3,7:4,9:5,11:6})[item.pitch]+1));}
      const text=document.createElement("span");text.className="piano-label";text.textContent=label;text.hidden=piano;key.append(text);key.setAttribute("aria-label",label||"Nicht verwendete schwarze Taste");key.disabled=piano?!label:item.disabled;
      key.style.setProperty("--piano-position",String(({1:1,3:2,6:4,8:5,10:6})[item.pitch]||0));
      bindPianoKey(key,()=>answer(piano?"pitch:"+item.pitch:item.value,roundId,serial),valid);return key;
    });
    get("musicAnswers").classList.remove("music-piano");get(piano?"musicAnswers":"musicPiano").replaceChildren();get(piano?"musicPiano":"musicAnswers").replaceChildren(...keys);
    if (state.feedback==="incorrect" || flash) {
      const feedback=get("musicFeedback"), correct=state.feedback!=="incorrect";
      const mark=document.createElement("span");
      mark.className="music-verdict-mark";
      mark.textContent=correct?"✓ Richtig":"Falsch";
      feedback.className="music-verdict "+(correct?"correct":"incorrect");
      feedback.replaceChildren(mark);
      if (correct) {
        feedback.setAttribute("aria-label","Richtig");
        feedbackTimer=setTimeout(()=>{feedback.textContent="";feedback.removeAttribute("aria-label");feedbackTimer=null;},950);
      }
    }
    get("musicNextButton").hidden = true;
  }
  function result(state) {
    clearFeedback();const accuracy=state.attempts?Math.round(state.correct/state.attempts*100):0;
    get("musicResultSummary").textContent = state.correct + " richtig · "+state.attempts+" Versuche · "+(state.attempts-state.correct)+" falsche Versuche · "+accuracy+" % richtig.";
    get("musicResultCorrect").textContent=String(state.correct);get("musicResultAttempts").textContent=String(state.attempts);
    get("musicResultIncorrect").textContent=String(state.attempts-state.correct);get("musicResultRate").textContent=state.attempts?accuracy+" %":"–";
    get("musicWrongButton").hidden = !state.wrong.length;
  }
  function theory(catalog,rules) {
    const element=(tag,text)=>{const node=document.createElement(tag);if(text!==undefined)node.textContent=text;return node;};
    get("musicTheoryBody").replaceChildren(...catalog.map((section,index)=>{
      const details=element("details");details.className="geometry-panel music-theory-section";details.open=index===0;
      details.append(element("summary",section.title));
      for(const text of section.paragraphs)details.append(element("p",text));
      for(const example of section.examples||[]){
        const figureElement=element("figure");
        figureElement.append(figure.render(rules.note(example.clef,example.step),example.accidental||null,example.signature||null),element("figcaption",example.caption));details.append(figureElement);
      }
      return details;
    }));
  }
  return Object.freeze({settings,question,result,clefName,theory,clearFeedback,releaseKeys});
}
