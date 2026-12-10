    function createGeometryFigure(catalog) {
      const ns="http://www.w3.org/2000/svg";
      const points={square:[[85,190],[215,190],[215,60],[85,60]],rectangle:[[50,185],[250,185],[250,65],[50,65]],trapezoid:[[40,190],[260,190],[215,70],[85,70]],parallelogram:[[40,190],[210,190],[260,70],[90,70]],rhombus:[[150,30],[260,120],[150,210],[40,120]],kite:[[150,30],[230,100],[150,210],[70,100]],triangle:[[130,45],[40,190],[250,190]],isosceles:[[150,40],[60,190],[240,190]],equilateral:[[150,34.1154],[60,190],[240,190]],right:[[65,55],[240,185],[65,185]]};
      function node(tag,attrs={},text){const e=document.createElementNS(ns,tag);Object.entries(attrs).forEach(([key,value])=>e.setAttribute(key,String(value)));if(text!==undefined)e.textContent=text;return e;}
      return function draw(id,{labels=true,mark=""}={}) {
        const shape=[...catalog.shapes,...catalog.solids].find(item=>item.id===id);if(!shape)throw Error("Unknown geometry figure");
        const svg=node("svg",{viewBox:"0 0 300 240",role:"img","aria-label":shape.description,class:"geometry-figure"});
        if(mark==="vertex")svg.setAttribute("aria-label",shape.description+" Beschriftung: A oben, B unten links, C unten rechts. Der obere Eckpunkt ist dick umrandet.");
        const line=(a,b,kind="",dashed=false)=>{const e=node("line",{x1:a[0],y1:a[1],x2:b[0],y2:b[1],class:"geometry-line"+(dashed?" geometry-dashed":"")+(mark&&mark===kind?" geometry-mark":"")});svg.appendChild(e);return e;};
        const text=(p,value,attrs={})=>svg.appendChild(node("text",{x:p[0],y:p[1],"text-anchor":"middle",class:"geometry-label",...attrs},value));
        const dot=(p)=>svg.appendChild(node("circle",{cx:p[0],cy:p[1],r:5,class:"geometry-point"}));
        if(id==="circle"){
          svg.appendChild(node("circle",{cx:150,cy:120,r:76,class:"geometry-outline"}));
          line([150,44],[150,196],"diameter",true);line([150,120],[226,120],"radius");dot([150,120]);
          if(labels){text([138,139],"M");if(mark!=="radius")text([190,108],"r");text([137,68],"d");}return svg;
        }
        if(id==="prism"){
          const base=[[55,190],[205,190],[255,150],[105,150]],top=base.map(([x,y])=>[x,y-110]);
          svg.appendChild(node("polygon",{points:base.map(p=>p.join(",")).join(" "),class:"geometry-face geometry-ground"}));
          svg.appendChild(node("polygon",{points:[base[0],base[1],top[1],top[0]].map(p=>p.join(",")).join(" "),class:"geometry-face"}));
          svg.appendChild(node("polygon",{points:top.map(p=>p.join(",")).join(" "),class:"geometry-face geometry-ground"}));
          for(let i=0;i<4;i++){line(top[i],top[(i+1)%4]);line(base[i],base[(i+1)%4],"",i>1);line(base[i],top[i],i===1?"height":"",i===3);}
          if(labels){text([157,64],"Deckfläche");text([145,135],"Mantel");text([145,216],"Grundfläche G");if(mark!=="height")text([222,131],"h");}return svg;
        }
        if(id==="pyramid"){
          const base=[[55,185],[205,205],[255,145],[105,125]],apex=[150,30],foot=[150,165],mid=[130,195];
          const face=(vertices,cls,opacity=1)=>svg.appendChild(node("polygon",{points:vertices.map(p=>p.join(",")).join(" "),class:"geometry-face "+cls,opacity}));
          face(base,"geometry-ground");face([base[0],base[1],apex],"",.65);face([base[1],base[2],apex],"",.65);
          base.forEach((point,i)=>{line(point,base[(i+1)%4],"",i>1);line(point,apex,"",i===3);});
          if(labels||mark){
            line(apex,foot,"height",true);line(apex,mid,"slant-height",true);
            svg.appendChild(node("path",{d:"M150 153 h10 v12",class:"geometry-line"}));
            if(mark!=="height")text([162,113],"h");if(mark!=="slant-height")text([112,155],"hₛ");
          }
          if(labels){text([150,18],"S");text([42,199],"A");text([213,224],"B");text([272,148],"C");text([92,116],"D");text([181,175],"G");text([124,222],"a");}
          return svg;
        }
        const p=points[id],triangle=p.length===3,center=p.reduce((a,b)=>[a[0]+b[0]/p.length,a[1]+b[1]/p.length],[0,0]);
        svg.appendChild(node("polygon",{points:p.map(v=>v.join(",")).join(" "),class:"geometry-face"}));
        const sideNames=triangle?["c","a","b"]:id==="square"||id==="rhombus"?["a","a","a","a"]:id==="rectangle"||id==="parallelogram"?["a","b","a","b"]:id==="kite"?["a","b","b","a"]:["a","b","c","d"];
        p.forEach((a,i)=>{
          const b=p[(i+1)%p.length],kind=mark==="hypotenuse"&&id==="right"&&i===0?"hypotenuse":i===0?"side":"";line(a,b,kind);
          if(labels&&(!mark||mark!==kind)){const mid=[(a[0]+b[0])/2,(a[1]+b[1])/2],len=Math.hypot(mid[0]-center[0],mid[1]-center[1])||1;text([mid[0]+(mid[0]-center[0])/len*17,mid[1]+(mid[1]-center[1])/len*17+5],sideNames[i]);}
        });
        if(labels||mark==="vertex")p.forEach((v,i)=>{const len=Math.hypot(v[0]-center[0],v[1]-center[1])||1;text([v[0]+(v[0]-center[0])/len*19,v[1]+(v[1]-center[1])/len*19+5],String.fromCharCode(65+i));});
        if(mark==="vertex")svg.appendChild(node("circle",{cx:p[0][0],cy:p[0][1],r:10,class:"geometry-vertex-mark"}));
        if(["rectangle","rhombus","kite"].includes(id)&&labels||["diagonal","cross"].includes(mark)){
          line(p[0],p[2],"diagonal",mark!=="diagonal");line(p[1],p[3],"cross",mark!=="cross");
          if(labels){if(mark!=="diagonal")text(id==="rectangle"?[138,102]:[164,91],"e");if(mark!=="cross")text(id==="rectangle"?[173,151]:[101,112],"f");}
        }
        if(["triangle","isosceles","equilateral","trapezoid","parallelogram"].includes(id)&&(labels||mark==="height")){
          const top=triangle?p[0]:p[3],bottom=[top[0],190];line(top,bottom,"height",mark!=="height");
          svg.appendChild(node("path",{d:`M${bottom[0]} 178 h12 v12`,class:"geometry-line"}));if(mark!=="height")text([top[0]+18,145],triangle||id==="parallelogram"?"hₐ":"h");
        }
        if(id==="right")svg.appendChild(node("path",{d:"M65 171 h14 v14",class:"geometry-line"}));
        if(["square","rectangle"].includes(id)&&labels)svg.appendChild(node("path",{d:`M${p[0][0]} ${p[0][1]-12} h12 v12`,class:"geometry-line"}));
        if(mark==="angle") {const a=p[0];svg.appendChild(node("path",{d:`M${a[0]-12} ${a[1]+21} Q${a[0]} ${a[1]+29} ${a[0]+12} ${a[1]+21}`,class:"geometry-line geometry-mark"}));}
        if(labels&&!mark&&triangle){
          text([p[0][0]+12,p[0][1]+50],"α");
          text([p[1][0]+(id==="right"?-36:28),p[1][1]-(id==="right"?5:9)],"β");
          if(id!=="right")text([p[2][0]-28,p[2][1]-9],"γ");
        }
        return svg;
      };
    }
