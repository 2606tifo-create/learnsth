function createTracingCatalog(){
  // Original monoline print-letter templates; no external font or handwriting data.
  const ellipse=(x,y,rx,ry)=>{const k=.55228475;return `M${x+rx} ${y} C${x+rx} ${y+ry*k} ${x+rx*k} ${y+ry} ${x} ${y+ry} C${x-rx*k} ${y+ry} ${x-rx} ${y+ry*k} ${x-rx} ${y} C${x-rx} ${y-ry*k} ${x-rx*k} ${y-ry} ${x} ${y-ry} C${x+rx*k} ${y-ry} ${x+rx} ${y-ry*k} ${x+rx} ${y} Z`;};
  function points(path){
    const tokens=path.match(/[MLCQZ]|-?(?:\d*\.)?\d+/g)||[],strokes=[];let index=0,command=null,current=[0,0],first=null,stroke=null;
    const number=()=>{const value=Number(tokens[index++]);if(!Number.isFinite(value))throw Error("Ungültige Vorlage.");return value;},pair=()=>[number(),number()];
    while(index<tokens.length){
      if(/^[MLCQZ]$/.test(tokens[index]))command=tokens[index++];
      if(command==="M"){current=pair();first=current;stroke=[current];strokes.push(stroke);command="L";}
      else if(command==="L"){current=pair();stroke.push(current);}
      else if(command==="C"||command==="Q"){
        const origin=current,a=pair(),b=pair(),c=command==="C"?pair():null;
        for(let n=1;n<=24;n++){const t=n/24,u=1-t;stroke.push([0,1].map(i=>c?u*u*u*origin[i]+3*u*u*t*a[i]+3*u*t*t*b[i]+t*t*t*c[i]:u*u*origin[i]+2*u*t*a[i]+t*t*b[i]));}current=c||b;
      }else if(command==="Z"){stroke.push(first);current=first;command=null;}
      else throw Error("Nicht unterstützte Vorlagenlinie.");
    }
    return strokes.map(line=>Object.freeze(line.map(point=>Object.freeze(point))));
  }
  const upper={
    A:"M45 190 L120 45 L195 190 M75 135 L165 135",
    B:"M65 190 L65 45 L120 45 C195 45 195 115 120 115 L65 115 M120 115 C205 115 205 190 120 190 L65 190",
    C:"M185 65 C80 0 15 140 90 185 C125 205 165 190 185 170",
    D:"M60 190 L60 45 L105 45 C220 45 220 190 105 190 L60 190",
    E:"M185 45 L65 45 L65 190 L185 190 M65 115 L160 115",
    F:"M185 45 L65 45 L65 190 M65 115 L160 115",
    G:"M185 65 C80 0 15 140 90 185 C125 205 175 185 185 165 L185 125 L135 125",
    H:"M65 45 L65 190 M175 45 L175 190 M65 115 L175 115",
    I:"M80 45 L160 45 M120 45 L120 190 M80 190 L160 190",
    J:"M175 45 L175 150 C175 215 65 210 65 160 M115 45 L175 45",
    K:"M65 45 L65 190 M175 45 L65 125 L185 190",
    L:"M65 45 L65 190 L185 190",
    M:"M45 190 L45 45 L120 145 L195 45 L195 190",
    N:"M60 190 L60 45 L180 190 L180 45",
    O:ellipse(120,118,70,76),
    P:"M65 190 L65 45 L120 45 C205 45 205 125 120 125 L65 125",
    Q:ellipse(120,118,70,76)+" M145 155 L200 210",
    R:"M65 190 L65 45 L120 45 C205 45 205 125 120 125 L65 125 M120 125 L190 190",
    S:"M180 65 C140 15 50 45 60 90 C70 130 180 105 185 155 C190 205 90 210 55 170",
    T:"M40 45 L200 45 M120 45 L120 190",
    U:"M55 45 L55 140 C55 215 185 215 185 140 L185 45",
    V:"M45 45 L120 190 L195 45",
    W:"M30 45 L70 190 L120 95 L170 190 L210 45",
    X:"M55 45 L185 190 M185 45 L55 190",
    Y:"M45 45 L120 120 L195 45 M120 120 L120 190",
    Z:"M50 45 L190 45 L50 190 L190 190",
    "ẞ":"M60 190 L60 45 L140 45 C180 45 175 95 135 110 C205 140 180 190 110 190 L95 190"
  };
  const lower={
    a:ellipse(105,145,45,45)+" M150 100 L150 190",
    b:"M65 45 L65 190 "+ellipse(110,145,45,45),
    c:"M160 110 C90 65 35 145 85 185 C110 200 140 190 160 180",
    d:ellipse(105,145,45,45)+" M150 45 L150 190",
    e:"M60 145 L160 145 C160 80 65 80 60 140 C55 195 125 210 160 175",
    f:"M160 55 C145 25 95 40 95 80 L95 190 M60 105 L145 105",
    g:ellipse(105,140,45,42)+" M150 100 L150 200 C150 235 90 235 65 215",
    h:"M65 45 L65 190 M65 130 C65 85 155 85 155 135 L155 190",
    i:ellipse(120,65,3,3)+" M120 100 L120 190",
    j:ellipse(130,65,3,3)+" M130 100 L130 200 C130 235 80 235 75 215",
    k:"M70 45 L70 190 M155 100 L70 150 L160 190",
    l:"M115 45 L115 165 C115 190 125 195 145 185",
    m:"M45 100 L45 190 M45 125 C45 85 115 85 115 125 L115 190 M115 125 C115 85 185 85 185 125 L185 190",
    n:"M65 100 L65 190 M65 130 C65 85 155 85 155 135 L155 190",
    o:ellipse(120,145,50,45),
    p:"M65 100 L65 230 "+ellipse(110,145,45,45),
    q:ellipse(105,145,45,45)+" M150 100 L150 230",
    r:"M80 100 L80 190 M80 130 C80 95 125 85 160 110",
    s:"M155 110 C120 80 65 95 70 125 C75 155 155 135 160 165 C165 200 95 205 65 180",
    t:"M110 60 L110 165 C110 195 140 200 160 180 M70 100 L155 100",
    u:"M65 100 L65 155 C65 205 155 205 155 155 M155 100 L155 190",
    v:"M55 100 L115 190 L175 100",
    w:"M35 100 L75 190 L120 120 L165 190 L205 100",
    x:"M60 100 L170 190 M170 100 L60 190",
    y:"M55 100 L115 190 M175 100 L100 215 C90 235 70 235 60 225",
    z:"M65 100 L175 100 L65 190 L175 190",
    "ß":"M65 190 L65 80 C65 25 155 25 155 75 C155 98 125 108 125 108 C195 130 165 200 100 185"
  };
  for(const [label,base]of [["Ä","A"],["Ö","O"],["Ü","U"]])upper[label]=upper[base]+" "+ellipse(96,23,3,3)+" "+ellipse(144,23,3,3);
  for(const [label,base]of [["ä","a"],["ö","o"],["ü","u"]])lower[label]=lower[base]+" "+ellipse(96,73,3,3)+" "+ellipse(144,73,3,3);
  const result=[];
  for(const [size,forms]of [["upper",upper],["lower",lower]])for(const [label,path]of Object.entries(forms))result.push(Object.freeze({id:size+"-"+label,label,mode:"letters",size,staff:false,strokes:Object.freeze(points(path))}));
  const paths=createMusicFigure().paths;
  for(const [id,label]of [["treble","Violinschlüssel"],["bass","Bassschlüssel"]]){
    const path=paths[id]+(id==="bass"?" "+ellipse(76,94,3.5,3.5)+" "+ellipse(76,110,3.5,3.5):"");
    const strokes=points(path).map(stroke=>Object.freeze(stroke.map(([x,y])=>Object.freeze([(x-54)*2.2+120,y*1.25-7.5]))));
    result.push(Object.freeze({id,label,mode:"clefs",staff:true,strokes:Object.freeze(strokes)}));
  }
  return Object.freeze(result);
}
