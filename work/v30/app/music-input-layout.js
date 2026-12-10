function createMusicInputLayout(practice){
  const black=new Set([1,3,6,8,10]);
  function keys(value,current){
    const config=practice.config(value),accidental=current?.accidental;
    if(![null,"sharp","flat"].includes(accidental))throw Error("Ungültiger Notenkontext.");
    const result=Array.from({length:12},(_,pitch)=>({pitch,black:black.has(pitch),label:"",value:"",disabled:true}));
    function place(acc,onlyBlack=false){
      for(let step=5;step<12;step++){
        const pitch=practice.pitch("treble",step,acc),name=practice.name("treble",step,acc,config.naming);
        if(onlyBlack&&!black.has(pitch)||!current.choices?.includes(name))continue;
        Object.assign(result[pitch],{label:name,value:name,disabled:false});
      }
    }
    place(null);
    if(accidental){
      place(accidental,true);
      // Preserve exact spelling when an accidental lands on a white key.
      if(!black.has(current.pitch))Object.assign(result[current.pitch],{label:current.answer,value:current.answer});
    }
    else if(config.sharps)place("sharp",true);
    else if(config.flats)place("flat",true);
    return Object.freeze(result.map(Object.freeze));
  }
  return Object.freeze({keys});
}
