function createTracingView(catalog,rules){
  const get=id=>document.getElementById(id),node=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;};
  const svgNode=(tag,attrs)=>{const e=document.createElementNS("http://www.w3.org/2000/svg",tag);for(const [key,value]of Object.entries(attrs))e.setAttribute(key,String(value));return e;};
  const path=points=>points.map(([x,y],index)=>(index?"L":"M")+x.toFixed(2)+" "+y.toFixed(2)).join(" ");
  const guide=createTracingGuideRules(),progressEpsilon=1e-6;let pending=null,renderRevision=0;
  let drag=null,suppressClick=false;
  function cancelSelection(){drag=null;suppressClick=false;}
  function initializeSelection(change,commit){
    const list=get("tracingChoiceList");
    function choice(target){
      const label=target?.closest(".trace-choice");
      return label?.parentElement?.classList.contains("trace-letter-grid")?label.querySelector("input"):null;
    }
    function finish(){
      if(drag?.visited.size)commit();
      drag=null;
    }
    list.addEventListener("pointerdown",event=>{
      cancelSelection();
      const input=choice(event.target);
      if(input&&event.pointerType==="mouse"&&event.button===0&&event.isPrimary!==false)
        drag={pointerId:event.pointerId,first:input,checked:!input.checked,visited:new Set()};
    });
    list.addEventListener("pointerover",event=>{
      if(drag?.pointerId!==event.pointerId)return;
      if(!(event.buttons&1)){finish();return;}
      const input=choice(event.target);
      if(!input||input===drag.first||drag.visited.has(input))return;
      for(const field of [drag.first,input]){
        if(drag.visited.has(field))continue;
        drag.visited.add(field);
        field.checked=drag.checked;change(field.value,field.checked,false);
      }
      suppressClick=true;
    });
    list.addEventListener("click",event=>{
      if(suppressClick&&event.detail>0){event.preventDefault();suppressClick=false;}
    });
    for(const type of ["pointerup","pointercancel"])
      window.addEventListener(type,event=>{if(drag?.pointerId===event.pointerId)finish();});
    window.addEventListener("blur",()=>{finish();suppressClick=false;});
  }
  function cancel(){if(pending){pending.path.setAttribute("d","");pending.dot.setAttribute("cx",pending.start[0]);pending.dot.setAttribute("cy",pending.start[1]);}pending=null;}
  function selectionStatus(count){get("tracingSelectionStatus").textContent=count+" Vorlagen ausgewählt";get("tracingStartButton").disabled=!count;}
  function selection(mode,selected,change){
    get("tracingSettingsTitle").textContent=mode==="clefs"?"Schlüssel nachzeichnen":"Buchstaben nachzeichnen";
    get("tracingSelectionHint").textContent=mode==="clefs"?"Wähle einen oder beide Schlüssel. Du zeichnest sie auf Notenlinien nach.":"Klicke einzelne Buchstaben an oder ziehe mit gedrückter Maustaste über mehrere.";
    get("tracingLetterActions").hidden=mode!=="letters";
    get("tracingRepetitionChoice").hidden=mode!=="letters";
    const groups=mode==="letters"?[["upper","Großbuchstaben"],["lower","Kleinbuchstaben"]]:[[null,"Notenschlüssel"]];
    get("tracingChoiceList").replaceChildren(...groups.map(([size,title])=>{
      const field=node("fieldset",undefined,"trace-selection-group"),legend=node("legend",title),grid=node("div",undefined,mode==="letters"?"trace-letter-grid":"trace-clef-grid");field.append(legend,grid);
      for(const entry of catalog.filter(item=>item.mode===mode&&(!size||item.size===size))){
        const label=node("label",undefined,"trace-choice"),input=node("input");input.type="checkbox";input.value=entry.id;input.checked=selected.has(entry.id);
        input.setAttribute("aria-label",mode==="letters"?(size==="upper"?"Großes ":"Kleines ")+entry.label:entry.label);
        label.append(input);
        if(mode==="clefs"){const symbol=createMusicFigure(document).clef(entry.id);symbol.setAttribute("aria-hidden","true");label.append(symbol);}
        label.append(node("span",entry.label));input.addEventListener("change",()=>change(entry.id,input.checked));grid.append(label);
      }
      return field;
    }));selectionStatus(selected.size);
  }
  function status(message){get("tracingStatus").textContent=message;}
  function board(state,index,handlers,entry,activeIndex,plan){
    const roundId=state.id,serial=state.serial,revision=renderRevision;
    const card=node("section",undefined,"trace-board"),heading=node("h2","Wiederholung "+(index+1)+" von "+state.boards.length);card.hidden=index!==activeIndex;card.append(heading);
    const svg=svgNode("svg",{viewBox:"0 0 240 240",class:"trace-canvas",tabindex:state.checked?"-1":"0",role:"group","aria-label":"Zeichenfläche Vorlage "+(index+1)+": "+entry.label,"aria-describedby":"tracingKeyboardHint"});
    for(const y of entry.staff?[100,120,140,160,180]:[45,100,190,230])svg.append(svgNode("line",{x1:8,x2:232,y1:y,y2:y,class:"trace-guide"}));
    for(const line of entry.strokes)svg.append(svgNode("path",{d:path(line),class:"trace-template"}));
    for(const line of state.boards[index])svg.append(svgNode("path",{d:path(line),class:"trace-ink"}));
    const saved=guide.resume(plan,state.boards[index]),track=plan[saved.index],cursor=saved.point,dot=svgNode("circle",{cx:cursor[0],cy:cursor[1],r:7,class:"trace-cursor"});if(saved.done)dot.setAttribute("visibility","hidden");svg.append(dot);card.append(svg);
    const valid=()=>index===activeIndex&&revision===renderRevision&&handlers.canDraw(roundId,serial);
    function begin(pointer,point){if(!valid()||pending||saved.done||Math.hypot(point[0]-cursor[0],point[1]-cursor[1])>12)return false;const ink=svgNode("path",{d:path([cursor]),class:"trace-ink"});svg.append(ink);pending={svg,pointer,path:ink,dot,start:cursor.slice(),distance:saved.distance,steps:[{distance:saved.distance,point:cursor.slice()}],index};return true;}
    function show(){pending.path.setAttribute("d",path(pending.steps.map(s=>s.point)));const p=pending.steps.at(-1).point;dot.setAttribute("cx",p[0]);dot.setAttribute("cy",p[1]);}
    function move(point){if(!pending||pending.svg!==svg||!valid()){cancel();return;}const next=guide.advance(track,pending.distance,point);if(!next||next.distance-pending.distance<=progressEpsilon)return;if(pending.steps.length>=2048){cancel();status("Diese Linie ist zu lang. Bitte in kürzeren Linien nachziehen.");return;}pending.distance=next.distance;pending.steps.push(next);show();}
    function commit(){if(!pending||pending.svg!==svg)return;if(!valid()||pending.distance-saved.distance<=progressEpsilon){cancel();return;}const points=pending.steps.map(s=>s.point.slice());pending=null;handlers.stroke(index,points,roundId,serial);}
    const point=event=>rules.point(event.clientX,event.clientY,svg.getBoundingClientRect());
    svg.addEventListener("pointerdown",event=>{if(event.isPrimary===false||event.button>0||!valid()||pending)return;event.preventDefault();svg.focus({preventScroll:true});if(begin(event.pointerId,point(event)))svg.setPointerCapture?.(event.pointerId);});
    svg.addEventListener("pointermove",event=>{if(pending?.svg===svg&&pending.pointer===event.pointerId)move(point(event));});
    svg.addEventListener("pointerup",event=>{if(pending?.svg===svg&&pending.pointer===event.pointerId){move(point(event));commit();}});
    for(const type of ["pointercancel","lostpointercapture"])svg.addEventListener(type,event=>{if(pending?.svg===svg&&pending.pointer===event.pointerId)cancel();});
    svg.addEventListener("blur",()=>{if(pending?.svg===svg)cancel();});
    svg.addEventListener("keydown",event=>{
      if(!["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"," ","Escape"].includes(event.key))return;event.preventDefault();if(!valid()){cancel();return;}
      if(event.key==="Escape"){cancel();return;}
      if(event.key===" "){if(event.repeat)return;if(pending?.svg===svg&&pending.pointer==="keyboard")commit();else begin("keyboard",cursor.slice());return;}
      if(pending?.svg!==svg||pending.pointer!=="keyboard")return;
      const delta=event.shiftKey?8:4,distance=Math.max(saved.distance,Math.min(track.length,pending.distance+(["ArrowLeft","ArrowUp"].includes(event.key)?-delta:delta)));
      if(distance<pending.distance){pending.steps=pending.steps.filter(s=>s.distance<distance);pending.steps.push({distance,point:guide.at(track,distance)});pending.distance=distance;show();}else move(guide.at(track,distance));
    });
    const actions=node("div",undefined,"trace-board-actions");
    for(const [kind,title]of [["Undo","Letzte Linie zurück"],["Clear","Vorlage leeren"]]){
      const button=node("button",title,"secondary-button");button.type="button";button.dataset["trace"+kind]=String(index);button.setAttribute("aria-label",title+" · Vorlage "+(index+1));button.disabled=state.checked||!state.boards[index].length;button.addEventListener("click",()=>{if(valid())handlers.edit(index,kind==="Clear",roundId,serial);});actions.append(button);
    }
    const verdict=node("p",state.results?(state.results[index].correct?"✓ Gut nachgezeichnet":"Folge allen grauen Linien."):"",state.results?.[index].correct?"trace-good":"trace-board-hint");card.append(actions,verdict);return card;
  }
  function practice(state,handlers,focus=null){
    cancel();renderRevision++;const entry=rules.entry(state.ids[state.index]);get("tracingPracticeTitle").textContent=entry.label+" nachzeichnen";
    get("tracingCounter").textContent=(state.index+1)+" / "+state.ids.length+" · "+state.complete+" geschafft";
    const plan=guide.prepare(entry.strokes),unfinished=state.boards.findIndex(lines=>!guide.resume(plan,lines).done||!rules.evaluate(entry.id,lines).correct),activeIndex=unfinished<0?state.boards.length-1:unfinished;
    get("tracingBoards").replaceChildren(...state.boards.map((_,index)=>board(state,index,handlers,entry,activeIndex,plan)));
    get("tracingCheckButton").hidden=!state.fixedAssessment;
    get("tracingCheckButton").disabled=state.checked||!state.boards.some(lines=>lines.length);
    get("tracingCheckButton").textContent=state.fixedAssessment?"Vorlage auswerten":"Antwort prüfen";
    get("tracingNextButton").hidden=!state.checked;
    get("tracingNextButton").textContent=state.index+1===state.ids.length?"Ergebnis ansehen":"Nächste Vorlage";
    if(focus!==null)get("tracingBoards").querySelectorAll("svg")[focus]?.focus({preventScroll:true});
  }
  function result(state){cancel();get("tracingResultSummary").textContent=state.complete+" von "+state.ids.length+" Vorlagen geschafft · "+state.boards.length+"× pro Vorlage. Deine Zeichnungen bleiben nur in diesem Tab.";}
  return Object.freeze({initializeSelection,cancelSelection,selection,selectionStatus,practice,result,cancel,status});
}
