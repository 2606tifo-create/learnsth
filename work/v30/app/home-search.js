    // Transient Home UI. No query, index or private list is saved or sent.
    const homeSearch = (function () {
      const rules=createHomeSearchRules(),providers=new Map();
      let input,form,clearButton,panel,status,list,filters;
      function entry(id,title,subject,keywords,icon,open,facets) { return {id,title,subject,keywords,icon,open,facets}; }
      function builtins() {
        return [
          entry("english","Englisch","Fach","English Sprache","book",()=>openLearningScreen(englishScreen),{subject:"english",content:"subject"}),
          entry("vocabulary","Vokabeln","Englisch · Lernkarten, Eintippen & Papiertest","Vokabeltrainer Karteikarten Wörter schreiben Schriftlicher Test Antworten lernen","book",()=>openLearningScreen(vocabularyHubScreen),{subject:"english",content:"vocabulary"}),
          entry("school","Schulvokabeln","Englisch · Klassen & Units","Schulbuch Themen","book",()=>document.getElementById("schoolVocabularyButton").click(),{subject:"english",content:"vocabulary"}),
          entry("own","Eigene Vokabeln","Englisch · deine Listen","Vokabellisten eigene Wörter Foto Erkennung OCR Kamera Bild importieren","own",()=>document.getElementById("customVocabularyButton").click(),{subject:"english",content:"vocabulary"}),
          entry("math","Mathematik","Fach","Mathe Rechnen","math",openMath,{subject:"math",content:"subject"}),
          entry("mental","Kopfrechnen","Mathematik","Rechnen im Kopf","math",()=>mathHub.openMental(),{subject:"math",content:"tasks"}),
          ...[["integer","Normale Zahlen","Pluszahlen negative Zahlen Grundrechnungsarten Vorzeichen Minus Plus Gegenzahl"],["fraction","Brüche","Bruchrechnen Zähler Nenner"],["klapustri","KlaPuStri","Klammern Punkt Strich Terme Buchstaben Variablen"]].map(([mode,title,keywords])=>entry("math-"+mode,title,"Mathematik · Kopfrechnen",keywords,"math",()=>mathHub.openMental(mode),{subject:"math",content:"tasks"})),
          entry("dashboard","Lernfortschritt","Dashboard","Statistik Lernzeit Serie Streak","chart",()=>dashboardButton.click(),{content:"progress"}),
          entry("mistakes","Fehlerwörter","Dashboard","Fehler Wiederholung schwierige Wörter Nicht gewusst","chart",()=>{dashboardButton.click();if(dashboardMistakesToggle.getAttribute("aria-expanded")!=="true")dashboardMistakesToggle.click();},{content:"progress"})
        ];
      }
      function schoolEntries() {
        return groups.filter(group=>group.entries.length>0).map(group=>entry("school:"+group.id,group.kicker+" · "+group.title,
          "Englisch · "+group.grade+". Klasse",group.entries.map(card=>card.english+" "+vocabularyText.german(card)).join(" "),"book",()=>{
            selectedGrades.clear();selectedGrades.add(group.grade);selectedGroups.clear();selectedGroups.add(group.id);
            updateGradeView();openLearningScreen(selectionScreen);
          },{subject:"english",content:"vocabulary"}));
      }
      // Derive public search text once, when the first search needs it.
      let schoolCatalog;
      function schoolSearchEntries() {
        if (schoolCatalog === undefined) schoolCatalog = schoolEntries();
        return schoolCatalog;
      }
      function ownEntries() {
        try {
          cloudWorkspace.assertCurrent();
          if(!cloudCanUseLocalData()) return [];
          return customStore.listSummaries().filter(item=>item.count>0).map(item=>entry("own:"+item.id,item.name,
            "Eigene Vokabeln · "+item.count+(item.count===1?" Wort":" Wörter")+(item.grade?" · "+item.grade+". Klasse":""),"Liste eigene Vokabeln","own",()=>startCustomList(item.id),{subject:"english",content:"vocabulary"}));
        } catch (_) { return []; }
      }
      function registerProvider(id,provide,facets) {
        if(typeof provide!=="function") throw Error("Invalid search provider");
        providers.set(id,{provide,facets});refresh();
      }
      registerProvider("app",builtins);registerProvider("school",schoolSearchEntries);registerProvider("own",ownEntries);
      function entries() {
        const result=[];
        providers.forEach(function({provide,facets}) {
          const value=provide();
          if(!Array.isArray(value)) return;
          value.forEach(item=>result.push(facets&&item ? {...item,facets:{...facets,...item.facets}} : item));
        });
        return result;
      }
      function icon(kind) {
        const selectors={math:"#mathSubjectButton .material-icon",book:"#schoolVocabularyButton .material-icon",own:"#customVocabularyButton .material-icon",settings:"#settingsButton .material-icon",chart:"#dashboardButton .material-icon",help:"#settingsHelpGroup .settings-category-icon .material-icon"};
        const source=document.querySelector(selectors[kind]||selectors.book);
        return source?source.cloneNode(true):null;
      }
      function activate(id) {
        if(currentScreen!==subjectScreen || cloudAwaiting) return;
        const current=entries().find(item=>item.id===id && item.available!==false && filters.matches(item.facets));
        if(!current || typeof current.open!=="function") {refresh();return;}
        filters.dismiss();input.blur();current.open();
      }
      function render() {
        if(!input) return;
        const filtered=filters.active(),searching=Boolean(rules.normalize(input.value))||filtered,atHome=currentScreen===subjectScreen;
        document.body.classList.toggle("home-search-active",atHome&&searching);
        document.body.classList.toggle("home-search-focused",atHome&&document.activeElement===input);
        clearButton.hidden=!input.value&&!filtered;
        panel.hidden=!searching;
        list.replaceChildren();
        if(!searching || !atHome) {status.textContent="";return;}
        const candidates=entries();
        const found=rules.search(filtered ? candidates.filter(item=>item&&filters.matches(item.facets)) : candidates,input.value,12,filtered);
        status.textContent=found.total===0?(filtered?"Keine Inhalte passen zu dieser Suche und den Filtern.":"Keine passenden Inhalte gefunden. Versuche „Vokabeln“ oder „Brüche“.")
          :(found.total>found.results.length?found.results.length+" von ":"")+found.total+(found.total===1?" Treffer":" Treffer");
        found.results.forEach(function(item){
          const button=document.createElement("button");button.type="button";button.className="home-search-result";button.dataset.resultId=item.id;
          const badge=document.createElement("span");badge.className="home-search-icon";badge.setAttribute("aria-hidden","true");const glyph=icon(item.icon);if(glyph)badge.appendChild(glyph);
          const copy=document.createElement("span");copy.className="home-search-copy";if(item.id.startsWith("own:"))copy.setAttribute("data-copy-allowed","");addText(copy,"strong","",item.title);addText(copy,"span","",item.subject||"");
          button.append(badge,copy);button.addEventListener("click",()=>activate(item.id));list.appendChild(button);
        });
      }
      function refresh() { if(input)render(); }
      function clear(focus=false) {if(!input)return;input.value="";filters.reset();render();if(focus)input.focus();}
      function initialize() {
        input=document.getElementById("homeSearchInput");form=document.getElementById("homeSearchForm");clearButton=document.getElementById("homeSearchClear");
        panel=document.getElementById("homeSearchResults");status=document.getElementById("homeSearchStatus");list=document.getElementById("homeSearchList");
        filters=createSearchFiltersView({anchor:form,onChange:render,groups:[
          {id:"subject",label:"Fach",options:[{id:"english",label:"Englisch"},{id:"german",label:"Deutsch"},{id:"math",label:"Mathematik"},{id:"music",label:"Musik"}]},
          {id:"content",label:"Inhalt",options:[{id:"subject",label:"Fächer"},{id:"tasks",label:"Aufgaben"},{id:"theory",label:"Theorie"},{id:"vocabulary",label:"Vokabeln"},{id:"package",label:"Lernpakete"},{id:"progress",label:"Lernfortschritt"}]}
        ]});
        input.addEventListener("input",render);input.addEventListener("focus",render);input.addEventListener("blur",()=>{document.body.classList.remove("home-search-focused");});
        input.addEventListener("keydown",event=>{
          if(event.key==="Escape"){event.preventDefault();if(!filters.dismiss()){clear();input.blur();}}
          if(event.key==="Enter"&&(event.isComposing||event.repeat))event.preventDefault();
          if(event.key==="ArrowDown"&&list.children.length){event.preventDefault();list.children[0].focus();}
        });
        clearButton.addEventListener("click",()=>clear(true));
        form.addEventListener("submit",event=>{event.preventDefault();if(list.children.length)list.children[0].click();});
        render();
      }
      return {initialize,sync:refresh,refresh,clear,registerProvider};
    })();
