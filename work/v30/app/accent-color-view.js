    const accentColorPicker=(()=>{
      const rules=createAccentColorRules(),get=id=>document.getElementById(id);
      let color={h:0,s:1,v:1},owner=null,pointer=null;
      function allowed(){try{cloudWorkspace.assertCurrent();return cloudCanUseLocalData();}catch(_){return false;}}
      function owns(){try{owner?.assertCurrent();return Boolean(owner&&owner===cloudWorkspace&&allowed());}catch(_){return false;}}
      function render(updateHex=true){
        const hex=rules.hsvToHex(color),wheel=get("accentColorWheel");
        wheel.style.setProperty("--wheel-darkness",String(1-color.v));
        const rad=color.h*Math.PI/180;
        get("accentColorCursor").style.left=(50+Math.sin(rad)*color.s*50)+"%";
        get("accentColorCursor").style.top=(50-Math.cos(rad)*color.s*50)+"%";
        wheel.setAttribute("aria-valuenow",String(Math.round(color.h)));
        wheel.setAttribute("aria-valuetext",Math.round(color.h)+" Grad, Sättigung "+Math.round(color.s*100)+" Prozent");
        get("accentBrightness").value=String(Math.round(color.v*100));get("accentSaturation").value=String(Math.round(color.s*100));
        get("accentColorPreview").style.backgroundColor=hex;get("accentColorValue").textContent=hex;
        if(updateHex)get("accentHex").value=hex;
        get("accentColorError").textContent="";get("accentSaveButton").disabled=false;
      }
      function cancel(){
        const dialog=get("accentColorDialog");pointer=null;owner=null;
        if(dialog.open&&typeof dialog.close==="function")dialog.close();
        dialog.removeAttribute("open");dialog.hidden=true;
      }
      function open(){
        if(!allowed())return;
        owner=cloudWorkspace;
        const current=rules.normalizeHex(selectedAccent)||accentOptions.find(option=>option.id===selectedAccent)?.color||"#8accf4";
        color=rules.hexToHsv(current);render();
        const dialog=get("accentColorDialog");dialog.hidden=false;
        if(typeof dialog.showModal==="function")dialog.showModal();else dialog.setAttribute("open","");
        get("accentColorWheel").focus({preventScroll:true});
      }
      function point(event){if(!owns()){cancel();return;}try{color={...color,...rules.point(event.clientX,event.clientY,get("accentColorWheel").getBoundingClientRect())};render();}catch(_){}}
      function initialize(){
        const wheel=get("accentColorWheel");get("accentCustomButton").addEventListener("click",open);
        get("accentCancelButton").addEventListener("click",()=>{cancel();get("accentCustomButton").focus({preventScroll:true});});
        get("accentColorDialog").addEventListener("cancel",event=>{event.preventDefault();cancel();get("accentCustomButton").focus({preventScroll:true});});
        get("accentSaveButton").addEventListener("click",()=>{
          if(!owns()){cancel();get("accentStatus").textContent="Konto hat gewechselt. Bitte öffne den Farbkreis erneut.";return;}
          if(get("accentSaveButton").disabled)return;
          applyAccent(rules.hsvToHex(color),true);cancel();get("accentCustomButton").focus({preventScroll:true});
        });
        wheel.addEventListener("pointerdown",event=>{if(event.isPrimary===false||event.button>0||pointer!==null)return;pointer=event.pointerId;wheel.setPointerCapture?.(pointer);point(event);});
        wheel.addEventListener("pointermove",event=>{if(pointer!==null&&event.pointerId===pointer)point(event);});
        for(const type of ["pointerup","pointercancel","lostpointercapture"])wheel.addEventListener(type,event=>{if(event.pointerId===pointer){if(type==="pointerup")point(event);pointer=null;}});
        wheel.addEventListener("keydown",event=>{
          if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Home","End"].includes(event.key))return;event.preventDefault();if(!owns()){cancel();return;}
          const step=event.shiftKey?10:1;
          if(event.key==="ArrowLeft")color.h=(color.h-step+360)%360;
          if(event.key==="ArrowRight")color.h=(color.h+step)%360;
          if(event.key==="ArrowUp")color.s=Math.min(1,color.s+step/100);
          if(event.key==="ArrowDown")color.s=Math.max(0,color.s-step/100);
          if(event.key==="Home")color.h=0;if(event.key==="End")color.h=359;render();
        });
        for(const [id,field]of [["accentBrightness","v"],["accentSaturation","s"]])get(id).addEventListener("input",()=>{if(!owns()){cancel();return;}const value=Number(get(id).value);if(Number.isFinite(value)){color[field]=Math.max(0,Math.min(1,value/100));render();}});
        get("accentHex").addEventListener("input",()=>{
          const hex=rules.normalizeHex(get("accentHex").value.trim());
          if(!hex){get("accentColorError").textContent="Bitte einen Farbcode wie #269ee5 eingeben.";get("accentSaveButton").disabled=true;return;}
          color=rules.hexToHsv(hex);render(false);
        });
      }
      return Object.freeze({initialize,cancel});
    })();
