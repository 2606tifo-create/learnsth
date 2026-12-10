function createPrimeFactorView(rules,catalog,mathView){
  const get=id=>document.getElementById(id),theoryView=createMathTheoryView(mathView);let ready=false,inputRows=[];
  const element=(tag,text,cls='')=>{const node=document.createElement(tag);node.className=cls;if(text!==undefined)node.textContent=String(text);return node;};
  function table(value,factors,count=factors.length){
    const target=element('table',undefined,'factor-table'),head=element('thead'),heading=element('tr'),body=element('tbody');
    target.appendChild(element('caption','Zerlegung von '+value));heading.append(element('th','Zahl'),element('th','Primteiler'));head.appendChild(heading);target.append(head,body);
    let rest=value;for(let index=0;index<count;index++){const row=element('tr');row.append(element('td',rest),element('td',factors[index]));body.appendChild(row);rest/=factors[index];}
    const last=element('tr');last.append(element('td',rest),element('td','–'));body.appendChild(last);return target;
  }
  function formula(value,factors){
    const n=value=>({kind:'number',text:String(value)}),counts=new Map();for(const factor of factors)counts.set(factor,(counts.get(factor)||0)+1);
    let product=null;for(const[factor,count]of[...counts].sort((a,b)=>a[0]-b[0])){const node=count===1?n(factor):{kind:'power',value:n(factor),exponent:count};product=product?{kind:'binary',op:'*',left:product,right:node}:node;}
    return {kind:'relation',op:'=',left:n(value),right:product};
  }
  function theory(){if(ready)return;ready=true;theoryView.render(catalog.theory,get('factorTheoryBody'));for(const item of catalog.tables)get('factorExampleTables').appendChild(table(item.value,item.factors));}
  function walkthrough(index){
    const item=catalog.walkthrough,target=get('factorWalkTable');target.replaceChildren(table(item.value,item.factors,index));
    get('factorWalkCount').textContent='Schritt '+index+' von '+item.factors.length;get('factorWalkBack').disabled=index===0;get('factorWalkNext').disabled=index===item.factors.length;
    const result=get('factorWalkResult');result.replaceChildren();if(index===item.factors.length)mathView.expression(result,formula(item.value,item.factors));
  }
  function entries(item,drafts,onInput,onKey,graded=false){
    const trace=rules.trace(item.value,drafts),target=get('factorInputs'),count=Math.min(10,Math.max(drafts.length,trace.rows.length+(trace.remaining>1?1:0)));
    while(inputRows.length<count){
      const index=inputRows.length,row=element('div',undefined,'factor-input-row'),left=element('span'),input=element('input');
      input.type='text';input.id='factorInput'+index;input.inputMode='numeric';input.maxLength=4;input.autocomplete='off';input.enterKeyHint='next';input.dataset.index=String(index);input.setAttribute('aria-label',(index+1)+'. Primteiler');input.setAttribute('aria-describedby','factorStepStatus');
      input.addEventListener('input',()=>onInput(index,input.value));input.addEventListener('keydown',event=>onKey(event,index));input.addEventListener('beforeinput',event=>{if(input.getAttribute('aria-readonly')==='true')event.preventDefault();});
      row.append(left,input);target.appendChild(row);inputRows.push({row,left,input});
    }
    while(inputRows.length>count)inputRows.pop().row.remove();
    inputRows.forEach(({left,input},index)=>{
      left.textContent=String(trace.rows[index]?.dividend??(index===trace.rows.length?trace.remaining:'–'));
      input.value=drafts[index]||'';input.setAttribute('aria-readonly',String(graded));input.setAttribute('aria-invalid',String(!graded&&index===trace.at&&['invalid','incorrect'].includes(trace.status)));
    });
    get('factorRemainder').textContent=String(trace.remaining);get('factorStepStatus').textContent=!graded&&['invalid','incorrect'].includes(trace.status)?trace.reason:'';
  }
  function question(state,drafts,onInput,onKey){
    const item=state.questions[state.index];get('factorQuestion').textContent='Zerlege '+item.value+' in ihre Primfaktoren.';
    animateUpdatedPracticeQuestion(get('factorQuestion'),state);
    get('factorCounter').textContent=(state.index+1)+' / '+state.questions.length+' · '+state.correct+' richtig';
    const percent=(state.correct+state.incorrect)/state.questions.length*100;get('factorProgressFill').style.width=percent+'%';get('factorProgress').style.setProperty('--progress-end',percent+'%');get('factorProgress').setAttribute('aria-valuenow',String(Math.round(percent)));
    inputRows=[];get('factorInputs').replaceChildren();entries(item,drafts,onInput,onKey,!!state.feedback);
    renderAnswerVerdict(get('factorFeedback'),null);get('factorSolution').replaceChildren();get('factorHint').textContent='';get('factorCheckButton').hidden=false;get('factorNextButton').hidden=true;if(state.feedback)feedback(state);
  }
  function feedback(state){
    get('factorStepStatus').textContent='';get('factorHint').textContent='';
    const item=state.questions[state.index],answer=state.feedback;renderAnswerVerdict(get('factorFeedback'),answer.status,answer.message);
    const target=get('factorSolution');target.replaceChildren();mathView.expression(target,formula(item.value,answer.solution));target.appendChild(table(item.value,answer.solution));
    for(const{input}of inputRows)input.setAttribute('aria-readonly','true');get('factorCheckButton').hidden=true;get('factorNextButton').hidden=false;get('factorNextButton').textContent=state.index===state.questions.length-1?'Ergebnis ansehen':'Weiter';
    get('factorCounter').textContent=(state.index+1)+' / '+state.questions.length+' · '+state.correct+' richtig';
    const percent=(state.correct+state.incorrect)/state.questions.length*100;get('factorProgressFill').style.width=percent+'%';get('factorProgress').style.setProperty('--progress-end',percent+'%');get('factorProgress').setAttribute('aria-valuenow',String(Math.round(percent)));
  }
  function invalid(message){get('factorStepStatus').textContent=message;}
  function result(state){get('factorResultSummary').textContent=state.correct+' von '+state.questions.length+' richtig';for(const[id,value]of[['factorResultTotal',state.questions.length],['factorResultCorrect',state.correct],['factorResultIncorrect',state.incorrect],['factorResultRate',Math.round(state.correct/state.questions.length*100)+' %']])get(id).textContent=String(value);get('factorWrongButton').hidden=state.wrong.length===0;}
  function viewport(screen){const active=screen.id==='factorPracticeScreen',height=window.visualViewport?.height||window.innerHeight;document.body.classList.toggle('factor-practice-active',active);if(active)document.documentElement.style.setProperty('--factor-height',height+'px');else document.documentElement.style.removeProperty('--factor-height');}
  return Object.freeze({theory,walkthrough,question,entries,feedback,invalid,result,viewport});
}
