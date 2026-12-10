    function createDelimitedListImport({keys, header, error, limitMessage, prompt}) {
      function parse(text) {
        if(typeof text!=='string'||text.length>1300000)throw Error('Der Text ist zu lang. Bitte in kleinere Listen aufteilen.');
        const rows=[];
        text.replace(/^\uFEFF/,'').split(/\r\n?|\n/).forEach((source,index)=>{
          const line=source.trim();if(!line||/^```(?:text|tsv|csv)?\s*$/i.test(line))return;
          const parts=line.includes('\t')?line.split('\t'):line.split('|');
          if(parts.length===keys.length&&header.every((pattern,i)=>pattern.test(parts[i].trim())))return;
          const row={line:index+1,sourceText:source};
          keys.forEach((key,i)=>{row[key]=(parts[i]||'').trim();});
          row.error=parts.length!==keys.length?'Trennung unklar. Bitte anhand der Originalzeile korrigieren.':error(row);
          rows.push(row);if(rows.length>2000)throw Error(limitMessage);
        });return {rows};
      }
      return {parse,error,prompt};
    }

    function createCustomImportRules() {
      return createDelimitedListImport({
        keys:['english','german'], header:[/^(english|englisch)$/i,/^(german|deutsch)$/i],
        limitMessage:'Eine Liste darf höchstens 2000 Vokabeln enthalten. Bitte den Text aufteilen.',
        prompt:'Lies die englischen Vokabeln und ihre deutschen Übersetzungen aus meinem Foto. Gib ausschließlich eine Zeile pro Wortpaar im Format Englisch | Deutsch aus. Behalte die Reihenfolge bei. Keine Nummern, Überschriften, Beispielsätze oder Markdown-Tabelle. Nichts erfinden und keine unleserliche Übersetzung raten: lasse die unleserliche Seite leer, behalte aber die Zeile mit | bei. Schreibe nur die tatsächlich sichtbaren Vokabeln. Beispiel: apple | Apfel',
        error(row) {
          if(!row.english.trim()||!row.german.trim())return 'Bitte beide Sprachen ergänzen.';
          if(row.english.length>300||row.german.length>300)return 'Je Sprache sind höchstens 300 Zeichen möglich.';
          return '';
        }
      });
    }
