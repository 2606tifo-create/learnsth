    // Controlled active sentences only. No inference about arbitrary English.
    function createGrammarSentences(catalog) {
      const normalize=text=>typeof text==="string"&&text.length<=2000?text.normalize("NFKC").replace(/[’‘]/g,"'").trim().replace(/[.!?]+$/u,"").trim().replace(/\s+/g," ").toLowerCase():"";
      function render(tense,person,verb,kind) {
        const t=catalog.tenses.find(t=>t.id===tense),p=catalog.people.find(p=>p.id===person),v=catalog.verbs.find(v=>v.id===verb);
        if(!t||!p||!v||!["positive","negative","question"].includes(kind))throw Error("Unbekannte Satzvorlage.");
        let aux,rest;
        if(tense==="present-simple"||tense==="past-simple") {
          const past=tense==="past-simple";
          if(kind==="positive")rest=[past?v.past:p.third?v.singular:v.base];
          else {aux=past?"did":p.third?"does":"do";rest=[v.base];}
        } else {
          const forms={
            "present-continuous":[p.be,v.ing],"past-continuous":[p.was,v.ing],
            "present-perfect":[p.third?"has":"have",v.participle],"past-perfect":["had",v.participle],
            "present-perfect-continuous":[p.third?"has":"have","been",v.ing],"past-perfect-continuous":["had","been",v.ing],
            "future-simple":["will",v.base],"going-to":[p.be,"going","to",v.base],
            "future-continuous":["will","be",v.ing],"future-perfect":["will","have",v.participle],"future-perfect-continuous":["will","have","been",v.ing]
          };
          [aux,...rest]=forms[tense];
        }
        const words=kind==="question"?[aux,p.word,...rest]:[p.word,...(aux?[aux]:[]),...(kind==="negative"?["not"]:[]),...rest];
        const text=words.concat(v.tail).join(" ");
        return text[0].toUpperCase()+text.slice(1)+(kind==="question"?"?":".");
      }
      function variants(text) {
        const values=new Set([text]),negative={"do not":"don't","does not":"doesn't","did not":"didn't","is not":"isn't","are not":"aren't","was not":"wasn't","were not":"weren't","have not":"haven't","has not":"hasn't","had not":"hadn't","will not":"won't","shall not":"shan't"};
        const prefixes={"I am":"I'm","you are":"you're","he is":"he's","she is":"she's","we are":"we're","they are":"they're","I have":"I've","you have":"you've","he has":"he's","she has":"she's","we have":"we've","they have":"they've"};
        for(const p of catalog.people){prefixes[p.word+" had"]=p.word+"'d";prefixes[p.word+" will"]=p.word+"'ll";}
        if(/^(I|We) will\b/.test(text))values.add(text.replace(" will"," shall"));
        if(/^Will (I|we)\b/.test(text))values.add(text.replace(/^Will/,"Shall"));
        for(const value of values) {
          for(const [full,short] of Object.entries(negative)) {
            const next=value.replace(new RegExp("\\b"+full+"\\b","i"),short);
            if(next!==value)values.add(next[0].toUpperCase()+next.slice(1));
          }
          for(const [full,short] of Object.entries(prefixes)) {
            const next=value.replace(new RegExp("^"+full+"\\b","i"),short);
            if(next!==value)values.add(next[0].toUpperCase()+next.slice(1));
          }
        }
        return Array.from(values);
      }
      return {render,variants,normalize};
    }
