    function createGeometryRules(catalog, random = Math.random) {
      function shuffle(items) {
        const result=items.slice();
        for(let i=result.length-1;i>0;i--){const value=Number(random());const j=Number.isFinite(value)?Math.max(0,Math.min(i,Math.floor(value*(i+1)))):0;[result[i],result[j]]=[result[j],result[i]];}
        return result;
      }
      function question(id,shape,prompt,answer,wrong,mark="") {
        return {id,shape,prompt,answer,mark,choices:shuffle([answer,...wrong.filter(x=>x!==answer).slice(0,3)])};
      }
      function questions(mode,category="all") {
        if(!["all","planes","solids"].includes(category))throw Error("Unbekannter Theoriebereich");
        const members=category==="planes"?catalog.shapes:category==="solids"?catalog.solids:[...catalog.shapes,...catalog.solids];
        const isSolid=shape=>catalog.solids.includes(shape);
        if(mode==="names")return shuffle(members.map(shape=>{
          const others=members.filter(other=>other.id!==shape.id&&!(shape.belongsTo||[]).includes(other.id)&&!(other.belongsTo||[]).includes(shape.id));
          return question("name-"+shape.id,shape.id,isSolid(shape)?"Welcher Körper ist dargestellt?":"Wie heißt diese Form?",shape.name,shuffle(others).slice(0,3).map(other=>other.name));
        }));
        if(mode==="parts")return shuffle(catalog.parts.filter(part=>members.some(shape=>shape.id===part.shape)).map(part=>question(part.id,part.shape,part.prompt,part.answer,part.wrong,part.mark)));
        if(mode==="formulas")return shuffle(members.map(shape=>question("formula-"+shape.id,shape.id,
          isSolid(shape)?"Welche Formel berechnet das Volumen dieses Körpers?":"Welche Formel berechnet die Fläche: "+shape.name+"?",
          shape.formulas[isSolid(shape)?0:1],isSolid(shape)?["V = G + h","V = 2G · h",shape.id==="pyramid"?"V = G · h":"V = G · h / 3"]:["A = "+(shape.id==="circle"?"2πr":"a + b"),"A = "+(shape.id==="square"?"2a²":"U"),"A = "+(shape.id==="circle"?"πd²":"2(a + b)")])));
        throw Error("Unbekannter Theoriemodus");
      }
      function start(items){return {questions:items.slice(),index:0,correct:0,wrong:[],checked:false,chosen:null};}
      function answer(state,choice){const q=state.questions[state.index];if(!q||state.checked||!q.choices.includes(choice))return false;state.checked=true;state.chosen=choice;if(choice===q.answer)state.correct++;else state.wrong.push(q);return true;}
      function next(state){if(!state.checked||state.index>=state.questions.length)return false;state.index++;state.checked=false;state.chosen=null;return true;}
      return {questions,start,answer,next};
    }
