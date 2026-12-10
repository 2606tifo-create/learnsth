    function createPythagorasFigure() {
      const ns="http://www.w3.org/2000/svg";
      function element(tag,attributes,text){const item=document.createElementNS(ns,tag);for(const[key,value]of Object.entries(attributes||{}))item.setAttribute(key,String(value));if(text!==undefined)item.textContent=text;return item;}
      return function draw(question,options={}){
        // Converse questions use their side list, without suggesting a right angle.
        if(question.type==="converse")return null;
        const given=question.given;let a=Number(given.a),b=Number(given.b);
        if(question.target==="a")a=Math.sqrt(Number(given.c)**2-b*b);
        if(question.target==="b")b=Math.sqrt(Number(given.c)**2-a*a);
        if(!Number.isFinite(a)||!Number.isFinite(b)||a<=0||b<=0)throw Error("Ungültige Skizzenlängen.");
        const rotation=question.rotation||0;
        const rotate=([x,y])=>rotation===90?[-y,x]:rotation===180?[-x,-y]:rotation===270?[y,-x]:[x,y];
        const raw=[[0,0],[a,0],[0,b]].map(rotate),xs=raw.map(p=>p[0]),ys=raw.map(p=>p[1]);
        const minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);
        const scale=Math.min(272/(maxX-minX),152/(maxY-minY));
        const points=raw.map(([x,y])=>[180+(x-(minX+maxX)/2)*scale,120+(y-(minY+maxY)/2)*scale]);
        const format=value=>Number(value.toFixed(4)),point=p=>p.map(format).join(",");
        const svg=element("svg",{viewBox:"0 0 360 240",class:"pythagoras-figure",role:"img","aria-label":options.theory?"Rechtwinkliges Dreieck mit Katheten a und b und Hypotenuse c.":"Dreieck mit markiertem rechtem Winkel und beschrifteten Seiten."});
        svg.appendChild(element("polygon",{points:points.map(point).join(" ")}));
        const center=[points.reduce((sum,p)=>sum+p[0],0)/3,points.reduce((sum,p)=>sum+p[1],0)/3];
        for(const[key,first,last]of[["a",0,1],["b",0,2],["c",1,2]]){
          const start=points[first],end=points[last],mid=[(start[0]+end[0])/2,(start[1]+end[1])/2];
          const dx=mid[0]-center[0],dy=mid[1]-center[1],distance=Math.hypot(dx,dy);
          const label=question.labels?.[key]||key;
          svg.appendChild(element("text",{x:format(mid[0]+dx/distance*18),y:format(mid[1]+dy/distance*18),"text-anchor":"middle","dominant-baseline":"central"},label+(question.target===key?" ?":"")));
        }
        const origin=points[0],unit=end=>{const dx=end[0]-origin[0],dy=end[1]-origin[1],length=Math.hypot(dx,dy);return[dx/length,dy/length];},u=unit(points[1]),w=unit(points[2]);
        const at=(x,y)=>[origin[0]+u[0]*x+w[0]*y,origin[1]+u[1]*x+w[1]*y];
        svg.appendChild(element("polyline",{class:"pythagoras-right-angle",points:[at(11,0),at(11,11),at(0,11)].map(point).join(" ")}));
        const angle=at(24,24);svg.appendChild(element("text",{class:"pythagoras-angle-label",x:format(angle[0]),y:format(angle[1]),"text-anchor":"middle","dominant-baseline":"central"},"90°"));
        return svg;
      };
    }
