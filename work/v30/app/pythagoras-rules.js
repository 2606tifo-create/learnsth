    function createPythagorasRules(numbers, catalog) {
      const zero = numbers.rational(0), square = value => numbers.multiply(value,value);
      const copy = value => JSON.parse(JSON.stringify(value));
      function isqrt(value) {
        if(value<0n)throw Error("Eine negative Zahl hat hier keine Quadratwurzel.");
        if(value<2n)return value;
        let x=value,y=(x+1n)/2n;
        while(y<x){x=y;y=(x+value/x)/2n;}return x;
      }
      function roundedRoot(value) {
        if(value.n<0n||value.d<=0n)throw Error("Das Quadrat einer Seitenlänge muss nichtnegativ sein.");
        const scaled=value.n*10000n,k=isqrt(scaled/value.d);
        return 4n*scaled>=value.d*(2n*k+1n)**2n?k+1n:k;
      }
      function formatHundredths(value){return(value/100n).toString()+","+(value%100n).toString().padStart(2,"0");}
      function positive(value){const result=numbers.decimal(value);if(numbers.compare(result,zero)<=0)throw Error("Seitenlängen müssen positiv sein.");return result;}
      function prepare(template,level){
        const question={...copy(template),id:level+":"+template.id,level,labels:{a:"a",b:"b",c:"c"}};
        if(question.type==="calculate"){
          const given=question.given;let value;
          if(question.target==="c")value=numbers.add(square(positive(given.a)),square(positive(given.b)));
          else{const known=question.target==="a"?"b":"a",hyp=positive(given.c),leg=positive(given[known]);if(numbers.compare(hyp,leg)<=0)throw Error("Die Hypotenuse muss länger sein.");value=numbers.subtract(square(hyp),square(leg));}
          const hundredths=roundedRoot(value);if(hundredths<=0n)throw Error("Die gerundete Seite muss positiv bleiben.");
          question.square={n:value.n.toString(),d:value.d.toString()};question.hundredths=hundredths.toString();question.answer=formatHundredths(hundredths);
          const exact=hundredths*hundredths*value.d===value.n*10000n;
          question.solution=question.target+" = √("+numbers.format(value)+")"+(exact?" = ":" ≈ ")+question.answer+" cm";
        }else if(question.type==="converse"){
          const sides=question.sides.map(positive).sort(numbers.compare);
          if(numbers.compare(numbers.add(sides[0],sides[1]),sides[2])<=0)throw Error("Diese Seiten bilden kein Dreieck.");
          const left=numbers.add(square(sides[0]),square(sides[1])),right=square(sides[2]);
          question.answer=numbers.equal(left,right)?"yes":"no";
          question.check={left:numbers.format(left),right:numbers.format(right),sides:sides.map(numbers.format)};
          question.solution=numbers.format(left)+(question.answer==="yes"?" = ":" ≠ ")+numbers.format(right)+" (Quadrate in cm²). "+(question.answer==="yes"?"Das Dreieck ist rechtwinklig.":"Das Dreieck ist nicht rechtwinklig.");
        }else if(question.type==="identify"){
          positive(question.given.a);positive(question.given.b);
          question.labels=copy([{a:"a",b:"b",c:"c"},{a:"b",b:"c",c:"a"},{a:"c",b:"a",c:"b"}][question.labelCase]);
          if(!question.labels)throw Error("Ungültige Seitenbeschriftung.");
          question.answer=question.labels.c;question.solution="Seite "+question.answer+" liegt dem rechten Winkel gegenüber und ist die Hypotenuse.";
        }else throw Error("Unbekannter Aufgabentyp.");
        return question;
      }
      function questions(level,random=()=>0.5){
        if(!Object.hasOwn(catalog.banks,level)||typeof random!=="function")throw Error("Unbekannter Schwierigkeitsgrad.");
        const result=catalog.banks[level].map(item=>prepare(item,level));
        for(let i=result.length-1;i>0;i--){const value=random(),j=Number.isFinite(value)&&value>=0&&value<1?Math.floor(value*(i+1)):0;[result[i],result[j]]=[result[j],result[i]];}return result;
      }
      function grade(question,input){
        const invalid=message=>({status:"invalid",message});
        if(typeof input!=="string"||input.length>64)return invalid("Gib eine kurze, gültige Antwort ein.");
        const text=input.trim();let correct;
        if(question.type==="calculate"){
          if(!/^\+?\d+(?:[.,]\d{1,2})?$/.test(text))return invalid("Gib eine positive Zahl mit höchstens zwei Nachkommastellen ein.");
          const parts=text.replace(/^\+/,"").replace(",",".").split("."),value=BigInt(parts[0])*100n+BigInt((parts[1]||"").padEnd(2,"0"));
          if(value<=0n)return invalid("Eine Seitenlänge muss größer als 0 sein.");
          correct=value===BigInt(question.hundredths);
        }else{
          const answer=text.toLowerCase(),normalized=answer==="ja"?"yes":answer==="nein"?"no":answer;
          const allowed=question.type==="converse"?["yes","no"]:Object.values(question.labels);
          if(!allowed.includes(normalized))return invalid("Wähle eine der angebotenen Antworten.");correct=normalized===question.answer;
        }
        return{status:correct?"correct":"incorrect",message:question.solution};
      }
      function start(items){
        if(!Array.isArray(items)||!items.length||items.length>100||new Set(items.map(item=>item.id)).size!==items.length)throw Error("Eine Runde braucht eindeutige Aufgaben.");
        for(const item of items)if(typeof item.id!=="string"||item.id.length>100||!["calculate","converse","identify"].includes(item.type)||typeof item.answer!=="string")throw Error("Ungültige Aufgabe.");
        return{questions:copy(items),index:0,correct:0,incorrect:0,wrong:[],feedback:null,done:false};
      }
      function answer(state,input){
        if(!state||state.done||state.feedback)return null;
        const question=state.questions[state.index],result=grade(question,input);if(result.status==="invalid")return result;
        state.feedback=result;if(result.status==="correct")state.correct++;else{state.incorrect++;state.wrong.push(copy(question));}return result;
      }
      function next(state){if(!state||state.done||!state.feedback)return false;state.index++;state.feedback=null;state.done=state.index===state.questions.length;return true;}
      function repeatWrong(state){return state?.done&&state.wrong.length?start(state.wrong):null;}
      return Object.freeze({questions,grade,start,answer,next,repeatWrong,roundedRoot,formatHundredths});
    }
