function createTracingRules(catalog){
  const entry=id=>{const value=catalog.find(item=>item.id===id);if(!value)throw Error("Unbekannte Vorlage.");return value;};
  function validate(strokes){
    if(!Array.isArray(strokes)||strokes.length>64)throw Error("Zu viele Linien. Bitte diese Vorlage leeren und erneut beginnen.");
    let total=0;
    for(const line of strokes){if(!Array.isArray(line)||line.length<2||(total+=line.length)>2048)throw Error("Zu viele Zeichenpunkte.");for(const p of line)if(!Array.isArray(p)||p.length!==2||!p.every(v=>Number.isFinite(v)&&v>=0&&v<=240))throw Error("Zeichenpunkt außerhalb der Vorlage.");}
    return strokes;
  }
  function point(x,y,rect){
    if(![x,y,rect?.left,rect?.top,rect?.width,rect?.height].every(Number.isFinite)||rect.width<=0||rect.height<=0)throw Error("Zeichenfläche nicht verfügbar.");
    return [Math.max(0,Math.min(240,(x-rect.left)*240/rect.width)),Math.max(0,Math.min(240,(y-rect.top)*240/rect.height))];
  }
  const segments=lines=>lines.flatMap(line=>line.slice(1).map((b,index)=>[line[index],b]));
  function samples(line){const out=[];for(let i=1;i<line.length;i++){const a=line[i-1],b=line[i],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/4));for(let k=0;k<n;k++)out.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n]);}out.push(line.at(-1));return out;}
  function distance(p,lines){let best=Infinity;for(const [a,b]of lines){const dx=b[0]-a[0],dy=b[1]-a[1],length=dx*dx+dy*dy,t=length?Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/length)):0;best=Math.min(best,Math.hypot(p[0]-a[0]-dx*t,p[1]-a[1]-dy*t));}return best;}
  function evaluate(id,strokes){
    const template=entry(id);validate(strokes);if(!strokes.length)return {correct:false,coverage:0,precision:0};
    const drawn=segments(strokes),model=segments(template.strokes),perStroke=template.strokes.map(line=>{const dots=samples(line);return dots.filter(p=>distance(p,drawn)<=10).length/dots.length;});
    const dots=strokes.flatMap(samples),precision=dots.filter(p=>distance(p,model)<=12).length/dots.length,coverage=perStroke.reduce((a,b)=>a+b,0)/perStroke.length;
    return {correct:perStroke.every(value=>value>=.8)&&coverage>=.88&&precision>=.8,coverage,precision};
  }
  const defaultRepetitions=3;
  const validRepetitions=count=>Number.isInteger(count)&&count>=1&&count<=10;
  function start(mode,ids,repetitions=defaultRepetitions){
    if(!["letters","clefs"].includes(mode)||!Array.isArray(ids)||!ids.length||ids.length>60||new Set(ids).size!==ids.length||ids.some(id=>entry(id).mode!==mode))throw Error("Bitte passende Vorlagen auswählen.");
    if(!validRepetitions(repetitions)||mode==="clefs"&&repetitions!==defaultRepetitions)throw Error("Ungültige Wiederholungszahl.");
    return {mode,ids:Object.freeze(ids.slice()),index:0,boards:Array.from({length:repetitions},()=>[]),checked:false,complete:0,finished:false,serial:1};
  }
  return Object.freeze({entry,validate,point,evaluate,start,defaultRepetitions,validRepetitions});
}
