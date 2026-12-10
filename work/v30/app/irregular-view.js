function createIrregularView(){
 const get=id=>document.getElementById(id),node=(tag,text)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e;};
 function field(id,value,label,change,disabled=false){const e=node('input');e.id=id;e.type='text';e.value=value;e.disabled=disabled;e.autocomplete='off';e.setAttribute('autocapitalize','none');e.setAttribute('spellcheck','false');e.setAttribute('aria-label',label);e.addEventListener('input',()=>change(e.value));return e;}
 function sources(lists,selected,prefix){const s=get('irregularSource');s.replaceChildren();const builtin=node('option','Wichtigste Verben · 300');builtin.value='catalog';s.append(builtin);for(const l of lists){const o=node('option',(l.name.startsWith(prefix)?l.name.slice(prefix.length):l.name)+' · '+l.entries.length);o.value=l.id;s.append(o);}s.value=selected;}
 function tableHead(table,edit=false){const head=node('thead'),tr=node('tr');for(const title of ['Grundform','Past Simple','Past Participle',...(edit?['']:[])]){const th=node('th',title);th.setAttribute('scope','col');tr.append(th);}head.append(tr);table.append(head);}
 function practice(state,change){
 const body=get('irregularRows');body.replaceChildren();
 state.items.forEach((item,index)=>{const row=node('tr'),base=node('th',(index+1)+'. '+item.base);base.setAttribute('scope','row');row.append(base);
 for(const key of ['past','participle']){const cell=node('td'),id='irregular'+(key==='past'?'Past':'Participle')+'-'+index;cell.append(field(id,state.drafts[index][key],item.base+' · '+(key==='past'?'Past Simple':'Past Participle'),value=>change(state,index,key,value),state.checked));if(state.checked){const ok=state.results[index][key],note=node('p',(ok?'✓ Richtig':'✕ Falsch · Lösung: '+item[key].join(' / ')));note.className=ok?'irregular-correct':'irregular-wrong';cell.append(note);}row.append(cell);}body.append(row);});
 get('irregularPracticeTitle').textContent=state.items.length+' Irregular Verbs';get('irregularCheckButton').hidden=state.checked;get('irregularFinishButton').hidden=!state.checked;get('irregularPracticeStatus').textContent=state.checked?state.correct+' von '+state.items.length+' vollständig richtig.':'';
 }
 const editorFields=[['base','Grundform'],['past','Past Simple'],['participle','Past Participle']];
 function showEditor(mode){
  get('irregularListEditor').hidden=!mode;
  get('irregularTaskOptions').hidden=Boolean(mode);
  get('irregularSettingsTitle').textContent=mode||'Irregular Verbs';
  get('irregularAIEntry').open=false;
  get('irregularKeyboardEntry').open=false;
 }
 function editor(rows,change,remove){
  const body=get('irregularEditRows');body.replaceChildren();
  rows.forEach((row,index)=>{
   const card=node('div');card.className='custom-word-row irregular-editor-row';
   const number=node('span',String(index+1));number.className='custom-word-number';card.append(number);
   for(const [key,title] of editorFields){
    const wrapper=node('div'),label=node('label',title);
    wrapper.className='custom-word-field';
    const id='irregularEdit'+key[0].toUpperCase()+key.slice(1)+'-'+index;
    label.setAttribute('for',id);
    wrapper.append(label,field(id,row[key],(index+1)+'. '+title,value=>change(rows,index,key,value)));
    card.append(wrapper);
   }
   const button=node('button','×');
   button.type='button';button.className='small-action custom-word-remove';
   button.setAttribute('aria-label','Zeile '+(index+1)+' entfernen');
   button.addEventListener('click',()=>remove(rows,index));
   card.append(button);body.append(card);
  });
 }
 function theory(rows){const body=get('irregularTheoryRows');body.replaceChildren(...rows.map(r=>{const tr=node('tr');for(const text of [r.base,r.past.join(' / '),r.participle.join(' / ')])tr.append(node('td',text));return tr;}));}
 function result(state){get('irregularResultSummary').textContent=state.correct+' von '+state.items.length+' Verben vollständig richtig.';get('irregularWrongButton').hidden=!state.wrong.length;}
 return Object.freeze({sources,practice,editor,showEditor,editorFields,theory,result});
}
