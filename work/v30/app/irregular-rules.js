function createIrregularRules(answers){
 const prefix='[Irregular Verbs] ';
 function select(rows,value){const text=String(value).trim(),n=Number(text);if(!/^\d+$/.test(text)||!Number.isSafeInteger(n)||n<1||n>rows.length)throw Error('Gib eine ganze Anzahl von 1 bis '+rows.length+' ein.');return rows.slice(0,n);}
 function grade(row,past,participle){const p=row.past.some(v=>answers.isAnswerCorrect(past,v)),pp=row.participle.some(v=>answers.isAnswerCorrect(participle,v));return{past:p,participle:pp,correct:p&&pp};}
 function fromList(list){if(!list||!Array.isArray(list.entries)||!list.entries.length)throw Error('Wähle eine gefüllte Irregular-Verbs-Liste.');return list.entries.map(e=>{const forms=e.german.split('|').map(s=>s.trim());if(forms.length!==2||forms.some(f=>!f||f.split('/').some(v=>!v.trim())))throw Error('Die Liste benötigt Past Simple und Past Participle, getrennt mit |.');return{id:e.id,base:e.english,past:forms[0].split('/').map(f=>f.trim()),participle:forms[1].split('/').map(f=>f.trim())};});}
 function draft(name,rows,id){if(!name.trim())throw Error('Gib einen Listennamen ein.');if(!rows.length||rows.some(r=>!r.base.trim()||!r.past.trim()||!r.participle.trim()||[r.past,r.participle].some(f=>f.split('/').some(v=>!v.trim()))||/[|]/.test(r.past+r.participle)))throw Error('Ergänze alle drei Formen; Varianten kannst du mit / trennen.');return{...(id?{id}:{}),name:prefix+name.trim(),grade:null,entries:rows.map(r=>{const forms=f=>f.split('/').map(v=>v.trim()).join(' / '),unchanged=r.original&&r.base.trim()===r.original.base&&forms(r.past)===r.original.past&&forms(r.participle)===r.original.participle;return{id:r.id||'',english:unchanged?r.original.english:r.base.trim(),german:unchanged?r.original.german:r.past.trim()+' | '+r.participle.trim()};})};}
 return Object.freeze({select,grade,fromList,draft,prefix});
}

function createIrregularImportRules(){
 return createDelimitedListImport({
  keys:['base','past','participle'],
  header:[/^(grundform|base(?: form)?|infinitive)$/i,/^(past simple|simple past)$/i,/^past participle$/i],
  limitMessage:'Eine Liste darf höchstens 2000 Verben enthalten. Bitte den Text aufteilen.',
  prompt:'Lies die englischen unregelmäßigen Verben und ihre Formen aus meiner Vorlage. Gib eine Zeile pro Verb im Format Grundform | Past Simple | Past Participle aus. Trenne gültige Varianten innerhalb einer Form mit /. Behalte die Reihenfolge bei. Gib keine Überschrift, Nummerierung, Übersetzung oder Markdown-Tabelle aus. Nichts erfinden: Lass unleserliche Felder leer und behalte die Trennzeichen bei. Beispiel: go | went | gone',
  error(row){
   const forms=[row.base,row.past,row.participle].map(value=>value.trim());
   if(forms.some(form=>!form||form.includes('|'))||forms.slice(1).some(form=>form.split('/').some(variant=>!variant.trim())))
    return 'Bitte alle drei Formen ergänzen. Varianten mit / trennen.';
   if(forms[0].length>300||forms[1].length+forms[2].length+3>300)
    return 'Grundform und die zusammengefassten Vergangenheitsformen dürfen jeweils höchstens 300 Zeichen enthalten.';
   return '';
  }
 });
}
