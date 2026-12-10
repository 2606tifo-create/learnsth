    function createGeometryView(catalog,draw) {
      const get=id=>document.getElementById(id), modes={names:"Formen erkennen",parts:"Beschriftung erkennen",formulas:"Formeln zuordnen"};
      function element(tag,text,cls=""){const e=document.createElement(tag);e.className=cls;if(text!==undefined)e.textContent=text;return e;}
      function list(items){const ul=element("ul");items.forEach(item=>ul.appendChild(element("li",item)));return ul;}
      function panel(title){const box=element("article",undefined,"geometry-panel");box.setAttribute("data-copy-allowed","");box.appendChild(element("h2",title));return box;}
      function topic(category){
        get("theoryTopicTitle").textContent=catalog.categories.find(item=>item.id===category).name;
        get("theoryNamesButton").querySelector("strong").textContent=category==="solids"?"Körper erkennen":"Formen erkennen";
      }
      function catalogView(open,category="planes"){
        const target=get("theoryCatalog");target.replaceChildren();
        [...(category==="solids"?catalog.solids:catalog.shapes),{id:"labels",name:category==="solids"?"Körper beschriften":"Figuren beschriften"}].forEach(shape=>{
          const button=element("button",undefined,"geometry-tile");button.type="button";button.dataset.geometry=shape.id;
          button.setAttribute("aria-label",shape.name);
          button.appendChild(draw(shape.id==="labels"?(category==="solids"?"pyramid":"triangle"):shape.id,{labels:shape.id==="labels"}));button.appendChild(element("strong",shape.name));button.addEventListener("click",()=>open(shape.id));target.appendChild(button);
        });
      }
      function detail(id){
        const shape=[...catalog.shapes,...catalog.solids].find(s=>s.id===id),target=get("theoryDetailBody"),solid=catalog.solids.includes(shape);
        get("theoryDetailTitle").textContent=shape.name;target.replaceChildren();
        const figure=panel("Die Figur");figure.append(draw(id),element("p",shape.description));target.appendChild(figure);
        const formulas=panel(solid?"Volumen & Oberfläche":"Umfang & Fläche");shape.formulas.forEach(formula=>formulas.appendChild(element("p",formula,"geometry-formula")));formulas.appendChild(element("p",solid?"Flächen in cm², Volumen in cm³. Für die Rechnung immer gleiche Längeneinheiten verwenden.":"U misst den Rand (z. B. cm), A die Fläche (z. B. cm²)."));target.appendChild(formulas);
        const labels=panel("Was bedeuten die Buchstaben?");labels.appendChild(list(shape.letters));target.appendChild(labels);
        const example=panel("Beispiel & Merkhilfe");example.append(element("p",shape.example),element("p",shape.note));target.appendChild(example);
      }
      function labels(category="planes"){
        const target=get("theoryLabelsBody");target.replaceChildren();
        get("theoryLabelsTitle").textContent=category==="solids"?"Körper beschriften":"Figuren beschriften";
        if(category==="solids"){
          const prism=panel("Grundfläche, Deckfläche & Körperhöhe");prism.append(draw("prism"),element("p","G bezeichnet den Flächeninhalt der Grundfläche. Die Deckfläche ist dazu parallel und gleich groß. h misst den senkrechten Abstand beider Flächen. Nur beim geraden Prisma ist auch die Seitenkante so lang wie h."));target.appendChild(prism);
          const pyramid=panel("Körperhöhe und Seitenhöhe unterscheiden");pyramid.append(draw("pyramid"),element("p","S ist die Spitze. A, B, C und D bezeichnen hier die Ecken der quadratischen Grundfläche. h führt senkrecht von S zur Grundfläche. hₛ liegt in einem Seitendreieck und führt zur Mitte seiner Grundkante. Diese Strecken sind verschieden; für das Volumen brauchst du h."));target.appendChild(pyramid);return;
        }
        const triangle=panel("Ecken, Seiten & Winkel");triangle.append(draw("triangle"),element("p","Ecken heißen A, B, C – in Reihenfolge um den Rand. Beim Dreieck liegt Seite a gegenüber Ecke A: a = BC, b = CA, c = AB. Der Winkel bei A heißt α, bei B β, bei C γ."));target.appendChild(triangle);
        const quad=panel("Diagonalen im Viereck");quad.append(draw("rectangle"),element("p","Die Ecken A, B, C, D laufen um den Rand. Allgemein: AB = a, BC = b, CD = c, DA = d. Diagonalen verbinden nicht benachbarte Ecken: Hier AC = e und BD = f. Beim Rechteck kennzeichnen wir gleiche Seiten mit a bzw. b."));target.appendChild(quad);
        const height=panel("Eine Höhe steht senkrecht");height.append(draw("parallelogram"),element("p","hₐ gehört zur Seite a. Das kleine Winkelzeichen zeigt 90°. Verwechsle die Höhe nicht mit einer schrägen Seite. Bei manchen Dreiecken liegt der Höhenfuß auf der Verlängerung einer Seite."));target.appendChild(height);
        const note=panel("Erst die Skizze lesen");note.appendChild(element("p","Buchstaben sind Vereinbarungen: Andere Aufgaben dürfen anders beschriften. Gleiche Striche bedeuten gleich lange Strecken; gleiche Winkelmarken bedeuten gleiche Winkel. Verwende immer die Bezeichnungen der jeweiligen Zeichnung. Unsere Skizzen erklären die Form und sind keine Messvorlagen."));target.appendChild(note);
      }
      function quiz(state,mode){
        const q=state.questions[state.index];get("theoryQuizTitle").textContent=mode==="names"&&state.category==="solids"?"Körper erkennen":modes[mode];get("theoryQuestion").textContent=q.prompt;
        get("theoryCounter").textContent="Aufgabe "+(state.index+1)+" von "+state.questions.length;
        const track=get("theoryProgress"),percent=Math.round(state.index/state.questions.length*100);track.setAttribute("aria-valuenow",String(percent));
        const fill=get("theoryProgressFill");fill.style.width=percent+"%";animateProgress(fill);
        get("theoryFigure").replaceChildren(draw(q.shape,{labels:mode!=="names",mark:q.mark}));
          renderAnswerVerdict(get("theoryFeedback"),null);get("theoryNextButton").hidden=true;get("theoryChoices").replaceChildren();
      }
      function choices(state,answer){
        const q=state.questions[state.index],target=get("theoryChoices");
        q.choices.forEach(choice=>{const button=element("button",choice,"geometry-choice");button.type="button";button.addEventListener("click",()=>answer(choice));target.appendChild(button);});
      }
      function feedback(state){
        const q=state.questions[state.index],correct=state.chosen===q.answer;
        Array.from(get("theoryChoices").children).forEach(button=>{button.disabled=true;button.classList.toggle("is-answer",button.textContent===q.answer);button.classList.toggle("is-chosen",button.textContent===state.chosen);});
          renderAnswerVerdict(get("theoryFeedback"),correct?"correct":"incorrect",correct?null:"Richtige Antwort: "+q.answer);
        const next=get("theoryNextButton");next.hidden=false;next.textContent=state.index===state.questions.length-1?"Ergebnis ansehen":"Weiter";next.focus();
      }
      function result(state,mode){get("theoryResultSummary").textContent=modes[mode]+" · "+state.correct+" von "+state.questions.length+" richtig";get("theoryWrongButton").hidden=state.wrong.length===0;get("theoryResultNote").textContent=state.wrong.length?state.wrong.length+" Aufgaben zum Wiederholen. Du kannst auch dieselben Aufgaben erneut üben.":"Alles richtig. Übe dieselben Aufgaben noch einmal oder wähle einen anderen Modus.";}
      return {catalog:catalogView,topic,detail,labels,quiz,choices,feedback,result};
    }
