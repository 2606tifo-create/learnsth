function createPrimeRules(){
  const numbers=Object.freeze(Array.from({length:100},(_,index)=>index+1));
  function isPrime(value){
    if(typeof value!=='number'||!Number.isInteger(value)||value<2)return false;
    if(value>1000000)throw new RangeError('Primzahlprüfung unterstützt Zahlen bis 1000000.');
    if(value===2)return true;if(value%2===0)return false;
    for(let divisor=3;divisor*divisor<=value;divisor+=2)if(value%divisor===0)return false;
    return true;
  }
  const primes=Object.freeze(numbers.filter(isPrime));
  const modeOf=mode=>{if(mode!=='learn'&&mode!=='tasks')throw new TypeError('Unbekannte Primzahlfunktion.');return mode;};
  const inTable=value=>Number.isInteger(value)&&value>=1&&value<=100;
  const state=(mode,selected=[],result=null)=>Object.freeze({mode:modeOf(mode),selected:Object.freeze(selected.slice()),result});
  const create=(mode='learn')=>state(mode);
  const switchMode=(current,mode)=>state(mode,current.selected,current.result);
  function toggle(current,value){
    if(current.mode!=='tasks'||current.result||!inTable(value))return current;
    const selected=current.selected.includes(value)?current.selected.filter(n=>n!==value):[...current.selected,value].sort((a,b)=>a-b);
    return state(current.mode,selected);
  }
  function evaluate(current){
    if(current.mode!=='tasks'||current.result)return current;
    const correctValues=Object.freeze(current.selected.filter(isPrime));
    const incorrectValues=Object.freeze(current.selected.filter(n=>!isPrime(n)));
    const missedValues=Object.freeze(primes.filter(n=>!current.selected.includes(n)));
    return state(current.mode,current.selected,Object.freeze({correctValues,incorrectValues,missedValues,
      found:correctValues.length,incorrect:incorrectValues.length,missed:missedValues.length,totalPrimes:primes.length}));
  }
  const reset=()=>create('tasks');
  function cell(current,value){
    if(!inTable(value))throw new RangeError('Zahl außerhalb der Tabelle.');
    if(current.mode==='learn')return {tone:isPrime(value)?'prime':'neutral',selected:false};
    const selected=current.selected.includes(value);
    if(!current.result)return {tone:selected?'selected':'neutral',selected};
    return {tone:current.result.correctValues.includes(value)?'correct':current.result.incorrectValues.includes(value)?'incorrect':current.result.missedValues.includes(value)?'missed':'neutral',selected};
  }
  return Object.freeze({numbers,primes,isPrime,create,switchMode,toggle,evaluate,reset,cell});
}
