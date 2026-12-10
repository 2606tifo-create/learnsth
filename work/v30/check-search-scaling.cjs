"use strict";
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const source=fs.readFileSync("work/v30/app/home-search-rules.js","utf8");
const context=vm.createContext({});
vm.runInContext("var largestSort=0;const nativeSort=Array.prototype.sort;Array.prototype.sort=function(compare){if(this[0]&&this[0].entry)largestSort=Math.max(largestSort,this.length);return nativeSort.call(this,compare);};"+source,context);
const rules=vm.runInContext("createHomeSearchRules()",context);
// Previous exhaustive ranking, retained as an independent differential oracle.
function reference(entries,value,limit){
  const query=rules.normalize(String(value||"").slice(0,128));if(!query)return {results:[],total:0};
  const words=query.split(" "),seen=new Set(),matches=[];
  (Array.isArray(entries)?entries:[]).forEach((entry,index)=>{
    if(!entry||entry.available===false||typeof entry.id!=="string"||typeof entry.title!=="string"||!entry.title||seen.has(entry.id))return;
    seen.add(entry.id);
    const title=rules.normalize(entry.title),subject=rules.normalize(entry.subject),keywords=rules.normalize(entry.keywords);
    if(!words.every(word=>(title+" "+subject+" "+keywords).includes(word)))return;
    const score=(title===query?1000:title.startsWith(query)?700:title.includes(query)?450:keywords===query?400:0)
      +words.reduce((sum,word)=>sum+(title.split(" ").some(part=>part.startsWith(word))?80:title.includes(word)?45:keywords.includes(word)?15:5),0);
    matches.push({entry,score,index});
  });
  matches.sort((a,b)=>b.score-a.score||a.index-b.index);
  return {results:matches.slice(0,Math.max(1,Math.min(24,Number.isInteger(limit)?limit:12))).map(item=>item.entry),total:matches.length};
}
const large=Array.from({length:5000},(_,i)=>({id:"synthetic60538-"+i,title:"Lernen "+(i%37),subject:"Mathematik",keywords:"Brüche Unit 1"}));
const big=rules.search(large,"lernen",24),expected=reference(large,"lernen",24);
assert.equal(big.total,5000);assert.deepEqual(Array.from(big.results),expected.results);
console.log("MEASURE synthetic 5000 matching entries: largest sorted candidate array="+context.largestSort);
assert.ok(context.largestSort<=24,"Search must not sort the entire matching catalog for at most 24 visible results");
let seed=60538,cases=0;
const random=()=>{seed=(1664525*seed+1013904223)>>>0;return seed;};
for(let round=0;round<12;round++){
  const entries=Array.from({length:300},(_,i)=>({id:"id-"+(i%281),title:["Brüche lernen","Lernen","Unit 1","Mathematik lernen","Zeiten"][random()%5],subject:i%2?"Englisch":"Mathematik",keywords:"Kopf rechnen",available:i%19!==0}));
  entries.unshift(null,{id:"missing"},{id:3,title:"Lernen"},{id:"",title:""},...entries.slice(3,8));
  const before=JSON.stringify(entries);
  for(const query of ["lernen","brueche","unit1","kopf rechnen","mathe","   ","unknown", "Lernen "+"x".repeat(140)])
    for(const limit of [undefined,1,12,24,100,-2,1.5]){
      const actual=rules.search(entries,query,limit),golden=reference(entries,query,limit);
      assert.equal(actual.total,golden.total);assert.deepEqual(Array.from(actual.results),golden.results);cases++;
    }
  assert.equal(JSON.stringify(entries),before,"Search must not mutate catalog entries");
}
const own=[{id:"own",title:"Alter Name"}];assert.equal(rules.search(own,"alter").total,1);
own[0].title="Neuer Name";assert.equal(rules.search(own,"alter").total,0);assert.equal(rules.search(own,"neuer").total,1);
own[0].available=false;assert.equal(rules.search(own,"neuer").total,0);
console.log("PASS "+cases+" differential rankings: exact identities, ties, duplicates, limits, normalization, current metadata and no mutation.");
