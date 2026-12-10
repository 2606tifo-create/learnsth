"use strict";
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const context=vm.createContext({});
for(const name of ["grammar-catalog","grammar-sentences","grammar-rules"])
  vm.runInContext(fs.readFileSync("work/v30/app/"+name+".js","utf8"),context,{filename:name});
const catalog=vm.runInContext("createGrammarCatalog()",context);
const sentences=vm.runInContext("createGrammarSentences(createGrammarCatalog())",context);
const rules=vm.runInContext("createGrammarRules(createGrammarCatalog(),createGrammarSentences(createGrammarCatalog()),()=>0)",context);
const plain=x=>JSON.parse(JSON.stringify(x));
const ids=["present-simple","present-continuous","present-perfect","present-perfect-continuous","past-simple","past-continuous","past-perfect","past-perfect-continuous","future-simple","going-to","future-continuous","future-perfect","future-perfect-continuous"];
assert.deepEqual(plain(catalog.tenses.map(t=>t.id)),ids);
for(const tense of catalog.tenses){
  assert.ok(tense.use.length && tense.signals.length && tense.note && tense.context && tense.clue);
  assert.deepEqual(Object.keys(tense.formation).sort(),["negative","positive","question"]);
  assert.ok(tense.examples.length>=3 && tense.examples.every(e=>e.en&&e.de));
}
const expected=["She plays tennis.","She is playing tennis.","She has played tennis.","She has been playing tennis.","She played tennis.","She was playing tennis.","She had played tennis.","She had been playing tennis.","She will play tennis.","She is going to play tennis.","She will be playing tennis.","She will have played tennis.","She will have been playing tennis."];
ids.forEach((id,i)=>assert.equal(sentences.render(id,"she","play","positive"),expected[i]));
assert.equal(sentences.render("present-simple","she","study","question"),"Does she study English?");
assert.equal(sentences.render("past-simple","they","write","negative"),"They did not write a letter.");
assert.equal(sentences.render("present-perfect","he","write","positive"),"He has written a letter.");
assert.equal(sentences.render("past-continuous","I","swim","question"),"Was I swimming in the pool?");
assert.equal(sentences.render("going-to","I","work","negative"),"I am not going to work in the garden.");
for(const tense of ids)for(const person of catalog.people)for(const verb of catalog.verbs)for(const kind of ["positive","negative","question"]){
  const text=sentences.render(tense,person.id,verb.id,kind);assert.ok(text.length<200);
  const task={mode:"transform",tense,target:text,answers:sentences.variants(text)};
  assert.ok(rules.check(task,text));
  assert.ok(rules.check(task,"  "+text.replace(/[.?]$/,"").toLowerCase()+"!!!  "));
  for(const alternative of task.answers)assert.ok(rules.check(task,alternative),alternative);
  assert.equal(rules.check(task,text+" extra words"),false,"Meaning-changing additions are not ignored");
  assert.equal(rules.check(task,"I do whatever I want."),false);
}
const transform=(tense,person,verb,kind)=>{const target=sentences.render(tense,person,verb,kind);return {mode:"transform",tense,target,answers:sentences.variants(target)};};
const negative=transform("present-perfect","she","write","negative");
for(const text of ["She hasn't written a letter.","She hasn’t written a letter!","She's not written a letter."])
  assert.ok(rules.check(negative,text),text);
for(const text of ["She has wrote a letter.","She has written a letter.","She haven't written a letter.","He hasn't written a letter.","She didn't write a letter.","She has, not written a letter."])
  assert.equal(rules.check(negative,text),false,text);
assert.ok(rules.check(transform("future-simple","I","play","negative"),"I won't play tennis."));
assert.ok(rules.check(transform("present-continuous","I","work","negative"),"I'm not working in the garden."));
assert.equal(rules.check(transform("present-simple","she","play","positive"),"She play tennis."),false);
assert.equal(rules.check(transform("present-simple","she","play","question"),"Does she plays tennis?"),false);
assert.equal(rules.check(transform("past-simple","he","write","negative"),"He didn't wrote a letter."),false);
assert.equal(rules.check(transform("present-continuous","they","swim","positive"),"They is swimming in the pool."),false);
assert.equal(rules.check(negative,"x".repeat(5000)),false);
for(const mode of ["recognize","transform","paper"]){
  const tasks=rules.tasks(mode,ids);assert.equal(tasks.length,13);
  assert.deepEqual([...new Set(tasks.map(t=>t.tense))].sort(),ids.slice().sort());
  assert.equal(new Set(tasks.map(t=>t.id)).size,tasks.length);
  for(const task of tasks){
    assert.ok(ids.includes(task.tense));assert.ok(task.sentence&&task.clue);
    assert.ok(rules.check(task,task.mode==="recognize"?task.tense:task.target));
    if(task.mode==="recognize")assert.ok(task.choices.includes(task.tense)&&task.choices.length>=2);
    else assert.notEqual(task.sourceTense,task.tense);
  }
  const single=rules.tasks(mode,["past-perfect"]);assert.equal(single.length,12);
  assert.ok(single.every(t=>t.tense==="past-perfect"));assert.equal(new Set(single.map(t=>t.id)).size,12);
  if(mode==="recognize")assert.ok(single.every(t=>t.choices.length===4));
  if(mode==="paper")assert.deepEqual([...new Set(single.map(t=>t.mode))].sort(),["recognize","transform"]);
  const state=rules.start(tasks,mode,ids),wrong=[];
  tasks.forEach((task,i)=>{
    const answer=i%2===0?"definitely wrong":task.mode==="recognize"?task.tense:task.target;
    assert.ok(rules.answer(state,answer));if(i%2===0)wrong.push(task.id);
    assert.equal(rules.answer(state,answer),null,"Double answers cannot count twice");
    assert.ok(rules.next(state));assert.equal(rules.next(state),false,"Double Next cannot skip tasks");
  });
  assert.ok(state.finished);assert.equal(state.correct,tasks.length-wrong.length);
  assert.deepEqual(plain(state.wrong.map(t=>t.id)),wrong);
  const repeat=rules.start(state.wrong,mode,state.selected);
  assert.deepEqual(plain(repeat.tasks.map(t=>t.id)),wrong);
  repeat.tasks.forEach(t=>{rules.answer(repeat,t.mode==="recognize"?t.tense:t.target);rules.next(repeat);});
  assert.equal(repeat.wrong.length,0,"Successful second round leaves no phantom errors");
}
const first=rules.tasks("recognize",["present-simple","past-simple"]);
const second=rules.tasks("recognize",["present-simple","past-simple"]);
assert.notDeepEqual(plain(first.map(t=>t.id)),plain(second.map(t=>t.id)),"Fresh rounds vary even with a constant random source");
assert.ok(second.every(t=>!first.some(old=>old.id===t.id)),"Fresh rounds avoid immediately repeated sentences even with constant randomness");
const oneBefore=rules.tasks("transform",["past-simple"]),oneAfter=rules.tasks("transform",["past-simple"]);
assert.ok(oneAfter.every(t=>!oneBefore.some(old=>old.id===t.id)),"Single-tense practice also avoids immediate sentence repetition");
assert.equal(rules.check({mode:"recognize",tense:"present-perfect-continuous"},"Present Perfect Progressive"),true);
assert.throws(()=>rules.tasks("transform",[]));assert.throws(()=>rules.tasks("unknown",ids));
assert.throws(()=>sentences.render("unavailable","she","play","positive"));
console.log("PASS Grammar rules: 13 forms, complete local morphology, contractions/negation/question counterexamples, controlled alternatives, finite diverse rounds and exact repeated errors; no browser/storage globals.");
