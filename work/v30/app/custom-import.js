    // Preview and append only. The owning editor controls storage and identity.
    function createLocalListImport(prefix,{rules,fields,isActive,append}) {
      const get=suffix=>document.getElementById(prefix+suffix);
      const input=get('TextInput'),preview=get('TextPreview'),apply=get('TextApplyButton'),status=get('TextStatus');
      let rows=[];
      const dirty=()=>Boolean(input.value.trim()||rows.length);
      function message(text,error=false){status.textContent=text;status.classList.toggle('is-error',error);}
      function reset(){rows=[];input.value='';preview.replaceChildren();apply.hidden=true;apply.disabled=true;message('');}
      function refresh(){apply.disabled=!rows.length||rows.some(row=>row.error||rules.error(row));}
      function render(){
        preview.replaceChildren();apply.hidden=!rows.length;
        rows.forEach((row,index)=>{
          const item=document.createElement('div');item.className='custom-word-row custom-import-row';
          addText(item,'span','custom-word-number',String(index+1));
          const note=document.createElement('p');note.className='custom-word-hint';note.textContent=row.error;
          fields.forEach(([key,title])=>{
            const field=document.createElement('div');field.className='custom-word-field';
            const label=addText(field,'label','',title);
            const edit=document.createElement('input');edit.type='text';edit.id=prefix+'-import-'+key+'-'+index;edit.value=row[key];
            label.setAttribute('for',edit.id);edit.setAttribute('aria-label','Import '+(index+1)+' · '+label.textContent);edit.setAttribute('autocomplete','off');edit.setAttribute('autocapitalize','none');edit.setAttribute('spellcheck','false');
            edit.addEventListener('input',()=>{if(!isActive()||!rows.includes(row))return;row[key]=edit.value;row.error=rules.error(row);note.textContent=row.error;source.hidden=!row.error;refresh();});
            field.appendChild(edit);item.appendChild(field);
          });
          const remove=makeAction('×','small-action custom-word-remove',()=>{if(isActive()&&rows[index]===row){rows.splice(index,1);render();}});remove.setAttribute('aria-label','Importzeile '+(index+1)+' entfernen');item.appendChild(remove);
          const source=addText(item,'p','custom-import-source','Originalzeile '+row.line+': '+row.sourceText);source.hidden=!row.error;item.appendChild(note);preview.appendChild(item);
        });refresh();
      }
      get('TextPreviewButton').addEventListener('click',()=>{
        if(!isActive())return;
        try{rows=rules.parse(input.value).rows;render();message(rows.length?rows.length+' Zeilen. Prüfe und korrigiere die Vorschau. Noch nichts übernommen.':'Füge zuerst Text ein.',!rows.length);}
        catch(error){rows=[];render();message(error.message,true);}
      });
      input.addEventListener('input',()=>{if(rows.length){rows=[];render();message('Text geändert. Bitte die Vorschau erneut öffnen.');}});
      apply.addEventListener('click',()=>{
        if(!isActive()||!rows.length||rows.some(row=>row.error||rules.error(row)))return;
        try{
          append(rows.map(row=>Object.fromEntries(fields.map(([key])=>[key,row[key].trim()]))));
          reset();
          message('Zeilen übernommen. Speichere jetzt die Liste.');
        }catch(error){message(error.message,true);}
      });
      get('TextClearButton').addEventListener('click',reset);
      const prompt=get('AIPrompt');prompt.value=rules.prompt;
      get('PromptCopyButton').addEventListener('click',async()=>{
        try{if(!navigator.clipboard?.writeText)throw Error('clipboard');await navigator.clipboard.writeText(rules.prompt);get('PromptStatus').textContent='Prompt kopiert.';}
        catch(_){prompt.focus();if(typeof prompt.select==='function')prompt.select();get('PromptStatus').textContent='Bitte den Prompt im Feld markieren und kopieren.';}
      });return {reset,dirty};
    }

    const customTextImport=createLocalListImport('custom',{
      rules:createCustomImportRules(),
      fields:[['english','Englisch'],['german','Deutsch']],
      isActive:()=>Boolean(customEditorDraft&&currentScreen===customEditorScreen),
      append(rows){
        cloudWorkspace.assertCurrent();
        const existing=customEditorDraft.entries.filter(entry=>entry.id||entry.english.trim()||entry.german.trim());
        if(existing.length+rows.length>2000)throw Error('Mit diesen Zeilen hätte die Liste mehr als 2000 Vokabeln. Bitte teile den Import auf.');
        customEditorDraft.entries=existing.concat(rows);
        renderCustomDraftWords();
        setCustomStatus('customEditorStatus','Vokabeln übernommen. Speichere jetzt die Liste.');
      }
    });
