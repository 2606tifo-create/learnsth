function createTracingGuideRules(){
  const point=p=>Array.isArray(p)&&p.length===2&&p.every(n=>Number.isFinite(n)&&n>=0&&n<=240);
  function prepare(strokes){
    if(!Array.isArray(strokes)||!strokes.length||strokes.length>12)throw Error("Ungültige Führung.");
    return Object.freeze(strokes.map(line=>{
      if(!Array.isArray(line)||line.length<2||line.length>2048||!line.every(point))throw Error("Ungültige Führungslinie.");
      const segments=[];let length=0;
      for(let i=1;i<line.length;i++){const a=line[i-1],b=line[i],size=Math.hypot(b[0]-a[0],b[1]-a[1]);if(size>0){segments.push(Object.freeze({a:Object.freeze(a.slice()),b:Object.freeze(b.slice()),start:length,end:length+size,size}));length+=size;}}
      if(!length)throw Error("Leere Führungslinie.");return Object.freeze({segments:Object.freeze(segments),length});
    }));
  }
  function at(track,distance){
    if(!Number.isFinite(distance))throw Error("Ungültiger Führungsfortschritt.");
    const d=Math.max(0,Math.min(track.length,distance)),segment=track.segments.find(s=>s.end>=d)||track.segments.at(-1),t=(d-segment.start)/segment.size;
    return [segment.a[0]+(segment.b[0]-segment.a[0])*t,segment.a[1]+(segment.b[1]-segment.a[1])*t];
  }
  function advance(track,distance,target){
    if(!point(target)||!Number.isFinite(distance)||distance<0||distance>track.length)return null;
    const end=Math.min(track.length,distance+16);let best=null,error=Infinity;
    for(const segment of track.segments){
      const low=Math.max(distance,segment.start),high=Math.min(end,segment.end);if(low>high)continue;
      const dx=segment.b[0]-segment.a[0],dy=segment.b[1]-segment.a[1],projection=segment.start+((target[0]-segment.a[0])*dx+(target[1]-segment.a[1])*dy)/segment.size;
      const d=Math.max(low,Math.min(high,projection)),p=at(track,d),gap=Math.hypot(p[0]-target[0],p[1]-target[1]);
      if(gap<error){best={distance:d,point:p};error=gap;}
    }
    return error<=12?best:null;
  }
  function resume(plan,lines){
    let index=0,distance=0;
    for(const line of Array.isArray(lines)?lines:[]){
      if(index>=plan.length)break;
      if(!Array.isArray(line)||line.length<2||!line.every(point)||Math.hypot(...line[0].map((v,i)=>v-at(plan[index],distance)[i]))>.5)continue;
      let candidate=distance,valid=true;
      for(let i=1;i<line.length&&valid;i++){
        const a=line[i-1],b=line[i],steps=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/4));
        for(let n=1;n<=steps;n++){const next=advance(plan[index],candidate,a.map((v,k)=>v+(b[k]-v)*n/steps));if(!next){valid=false;break;}candidate=next.distance;}
      }
      if(!valid)continue;distance=candidate;
      if(plan[index].length-distance<.01){index++;distance=0;}
    }
    return {index,distance,point:index<plan.length?at(plan[index],distance):at(plan.at(-1),plan.at(-1).length),done:index===plan.length};
  }
  return Object.freeze({prepare,at,advance,resume});
}
