    function createAccentColorRules() {
      const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
      function normalizeHex(value){return typeof value==="string"&&/^#[\da-f]{6}$/i.test(value)?value.toLowerCase():null;}
      function hsvToHex({h,s,v}){
        if(![h,s,v].every(Number.isFinite))throw Error("Ungültige Farbe.");
        h=((h%360)+360)%360;s=clamp(s,0,1);v=clamp(v,0,1);
        const channel=n=>{const k=(n+h/60)%6;return Math.round((v-v*s*Math.max(0,Math.min(k,4-k,1)))*255).toString(16).padStart(2,"0");};
        return "#"+channel(5)+channel(3)+channel(1);
      }
      function hexToHsv(value){
        const hex=normalizeHex(value);if(!hex)throw Error("Sechsstelligen Hex-Farbcode verwenden.");
        const [r,g,b]=[1,3,5].map(index=>parseInt(hex.slice(index,index+2),16)/255),max=Math.max(r,g,b),min=Math.min(r,g,b),delta=max-min;
        let hue=delta===0?0:max===r?((g-b)/delta)%6:max===g?(b-r)/delta+2:(r-g)/delta+4;
        return {h:(hue*60+360)%360,s:max?delta/max:0,v:max};
      }
      function point(x,y,rect){
        if(![x,y,rect?.left,rect?.top,rect?.width,rect?.height].every(Number.isFinite)||rect.width<=0||rect.height<=0)throw Error("Farbkreis nicht verfügbar.");
        const dx=x-rect.left-rect.width/2,dy=y-rect.top-rect.height/2;
        return {h:(Math.atan2(dx,-dy)*180/Math.PI+360)%360,s:clamp(Math.hypot(dx,dy)/(Math.min(rect.width,rect.height)/2),0,1)};
      }
      return Object.freeze({normalizeHex,hsvToHex,hexToHsv,point});
    }
