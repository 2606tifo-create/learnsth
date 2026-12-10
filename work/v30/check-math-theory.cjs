"use strict";
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const file='work/v30/app/math-theory-catalog.js';
assert.ok(fs.existsSync(file),'Arithmetic theory catalog must exist before a theory link can be offered');
const termFile='work/v30/app/math-term-theory.js';assert.ok(fs.existsSync(termFile),'Term theory has a separate pure data source');
const termSource=fs.readFileSync(termFile,'utf8');
const source=fs.readFileSync(file,'utf8'),catalog=vm.runInNewContext(termSource+'\n'+source+';createMathTheoryCatalog()'),topic=catalog.topics.find(t=>t.id==='fractions');
assert.ok(topic,'Fractions explanation is available');assert.equal(topic.title,'Brüche rechnen');
const expected={'add-same':[3n,5n],'add-unlike':[5n,6n],'subtract-same':[1n,2n],'subtract-unlike':[7n,12n],'multiply':[3n,5n],'cancel-first':[3n,5n],'divide':[15n,8n]};
function value(node){
 if(node.kind==='number')return[BigInt(node.text),1n];
 if(node.kind==='fraction'){assert.notEqual(BigInt(node.d),0n);return[BigInt(node.n),BigInt(node.d)];}
 if(node.kind==='group')return value(node.value);
 if(node.kind==='unary'){const[n,d]=value(node.value);return[node.op==='-'?-n:n,d];}
 if(node.kind==='power'){const[n,d]=value(node.value);return[n**BigInt(node.exponent),d**BigInt(node.exponent)];}
 if(node.kind==='sqrt'){
  const[n,d]=value(node.value);assert.ok(n>=0n&&d>0n);const root=x=>{let r=0n;while((r+1n)*(r+1n)<=x)r++;assert.equal(r*r,x);return r;};return[root(n),root(d)];
 }
 const[a,b]=value(node.left),[c,d]=value(node.right);
 if(node.op==='+')return[a*d+c*b,b*d];if(node.op==='-')return[a*d-c*b,b*d];if(node.op==='*')return[a*c,b*d];assert.notEqual(c,0n);return[a*d,b*c];
}
const gcd=(a,b)=>b?gcd(b,a%b):a<0n?-a:a;
const seen=new Set();let steps=0;
for(const section of topic.sections){
 assert.ok(section.rule&&section.mistake);assert.ok(section.examples.length);
 for(const example of section.examples){
  assert.ok(expected[example.id],example.id);assert.ok(!seen.has(example.id));seen.add(example.id);
  for(const step of example.steps){const[a,b]=value(step.left),[c,d]=value(step.right);assert.equal(a*d,c*b,example.id+': '+step.label);assert.ok(step.label);steps++;}
  const[n,d]=value(example.result),[wantN,wantD]=expected[example.id];assert.equal(n*wantD,wantN*d,example.id);assert.equal(gcd(n,d),1n,'Final fraction is reduced: '+example.id);
 }
}
assert.equal(topic.sections.length,4);assert.equal(seen.size,7);assert.ok(steps>=14);
assert.ok(!/\b(?:document|window|localStorage|appStorage|fetch)\b/.test(source),'Theory data has no browser/storage/network dependency');
console.log('PASS Four fraction operations, seven hand-checked examples and '+steps+' exact intermediate equalities; no new exercise logic.');
const kla=catalog.topics.find(item=>item.id==='klapustri');assert.ok(kla,'KlaPuStri explanation is implemented');
const klaExpected={'brackets':32n,'power':14n,'root':8n,'point-first':20n,'equal-multiply':8n,'equal-add':8n,'combined':29n,'nested':20n,'negative-group':9n,'negative-power':-9n},klaSeen=new Set();
for(const section of kla.sections){assert.ok(section.rule&&section.mistake);for(const example of section.examples){
 assert.ok(Object.hasOwn(klaExpected,example.id));assert.ok(!klaSeen.has(example.id));klaSeen.add(example.id);
 for(const step of example.steps){const[a,b]=value(step.left),[c,d]=value(step.right);assert.equal(a*d,c*b,example.id+': '+step.label);}
 const[n,d]=value(example.result);assert.equal(n,klaExpected[example.id]*d,example.id);
}}
assert.equal(klaSeen.size,10);assert.match(JSON.stringify(kla),/gleichrangig/);assert.match(JSON.stringify(kla),/links nach rechts/);assert.match(JSON.stringify(kla),/geschweifte/);
console.log('PASS KlaPuStri priority, roots, ten independently evaluated examples and the distinction between (-3)² and −3².');
const signs=catalog.topics.find(item=>item.id==='signs');assert.ok(signs,'Sign rules have their own explanation');
const signExpected={'add-pp':8n,'add-pn':2n,'add-np':-2n,'add-nn':-8n,'add-opposites':0n,'subtract-negative':11n,'subtract-positive':-8n,'subtract-double-negative':-2n,'multiply-pp':12n,'multiply-pn':-12n,'multiply-np':-12n,'multiply-nn':12n,'multiply-zero':0n,'divide-pp':4n,'divide-np':-4n,'divide-pn':-4n,'divide-nn':4n,'divide-zero':0n},signSeen=new Set();
for(const section of signs.sections){assert.ok(section.rule&&section.mistake);for(const example of section.examples){
 assert.ok(Object.hasOwn(signExpected,example.id));assert.ok(!signSeen.has(example.id));signSeen.add(example.id);
 for(const step of example.steps){const[a,b]=value(step.left),[c,d]=value(step.right);assert.equal(a*d,c*b,example.id+': '+step.label);}
 const[n,d]=value(example.result);assert.equal(n,signExpected[example.id]*d,example.id);
}}
assert.equal(signs.sections.length,4);assert.equal(signSeen.size,18);assert.match(JSON.stringify(signs),/Gegenzahl/);assert.match(JSON.stringify(signs),/größeren Betrag/);assert.match(JSON.stringify(signs),/auch 0 : 0/);assert.match(JSON.stringify(signs),/nicht pauschal/);
console.log('PASS All four sign combinations for arithmetic, eighteen exact examples, opposite-number subtraction and explicit zero limits.');
const terms=catalog.topics.find(item=>item.id==='terms');assert.ok(terms,'Terms are an implemented theory topic');
const algebraContext=vm.createContext({});vm.runInContext(fs.readFileSync('work/v30/app/math-rational.js','utf8')+'\n'+fs.readFileSync('work/v30/app/math-algebra.js','utf8')+'\n'+fs.readFileSync('work/v30/app/math-expressions.js','utf8'),algebraContext);
const numbers=vm.runInContext('createMathRationals()',algebraContext);algebraContext.testNumbers=numbers;
const algebra=vm.runInContext('createMathAlgebra(testNumbers)',algebraContext);algebraContext.testAlgebra=algebra;
const expressions=vm.runInContext('createMathExpressions(testNumbers,testAlgebra)',algebraContext);
const one=()=>algebra.constant(numbers.rational(1));
function pair(node){
 if(node.kind==='number')return[algebra.constant(numbers.rational(BigInt(node.text))),one()];
 if(node.kind==='variable')return[algebra.variable(node.name),one()];
 if(node.kind==='fraction')return[algebra.constant(numbers.rational(BigInt(node.n))),algebra.constant(numbers.rational(BigInt(node.d)))];
 if(node.kind==='group')return pair(node.value);
 if(node.kind==='unary'){const[a,b]=pair(node.value);return[node.op==='-'?algebra.negate(a):a,b];}
 if(node.kind==='power'){const[a,b]=pair(node.value);let top=one(),bottom=one();for(let i=0;i<node.exponent;i++){top=algebra.multiply(top,a);bottom=algebra.multiply(bottom,b);}return[top,bottom];}
 const [a,b]=pair(node.kind==='quotient'?node.numerator:node.left),[c,d]=pair(node.kind==='quotient'?node.denominator:node.right);
 if(node.kind==='quotient'||node.op==='/'){const denominator=algebra.multiply(b,c);assert.ok(denominator.size,'A theory denominator is not the zero polynomial');return[algebra.multiply(a,d),denominator];}
 if(node.op==='*')return[algebra.multiply(a,c),algebra.multiply(b,d)];
 return[(node.op==='+'?algebra.add:algebra.subtract)(algebra.multiply(a,d),algebra.multiply(c,b)),algebra.multiply(b,d)];
}
function identical(left,right,label){const[a,b]=pair(left),[c,d]=pair(right);assert.ok(algebra.equal(algebra.multiply(a,d),algebra.multiply(c,b)),label);}
const termExpected={'like-add':'5x','like-chain':'5x','two-variables':'2x+8y','square':'x^2','different-product':'xy','coefficient-product':'6x^2','powers-product':'x*x*x*x*x','plus-bracket':'3x-4','minus-bracket':'-3x-5','minus-many':'-4x+3y-2','minus-subtraction':'-x+3','distribute-number':'3x+12','distribute-term':'2x^2+4xy-6x','two-brackets':'x^2+5x+6','divide-variable':'2y','divide-square':'4x','combine-rules':'4x+17','probe-like':10n,'probe-bracket':32n,'point-mistake':11n};
const termSeen=new Set();
for(const section of terms.sections){assert.ok(section.rule&&section.mistake);for(const example of section.examples||[]){
 assert.ok(Object.hasOwn(termExpected,example.id),example.id);assert.ok(!termSeen.has(example.id));termSeen.add(example.id);
 for(const step of example.steps)identical(step.left,step.right,example.id+': '+step.label);
 const expected=termExpected[example.id];
 if(typeof expected==='bigint'){const[n,d]=value(example.result);assert.equal(n,expected*d);}
 else {const[actual,denominator]=pair(example.result);assert.ok(algebra.equal(actual,algebra.multiply(expressions.evaluate(expressions.parse(expected)),denominator)),example.id+' has an independently stated canonical result');}
 if(example.id.startsWith('divide-'))assert.equal(example.condition,'x ≠ 0');
}}
assert.equal(termSeen.size,20);assert.ok(terms.sections[0].samples.length>=3);assert.match(JSON.stringify(terms),/Koeffizient/);assert.match(JSON.stringify(terms),/Konstante/);assert.match(JSON.stringify(terms),/kein Beweis/);assert.match(JSON.stringify(terms),/Summanden/);assert.match(JSON.stringify(terms),/nicht 5xy/);
const[uncancelled,uncancelledDenominator]=pair(terms.sections.find(section=>section.id==='division').samples[0].formula);assert.equal(algebra.equal(uncancelled,algebra.multiply(algebra.constant(numbers.rational(3)),uncancelledDenominator)),false,'The forbidden cancellation is algebraically unequal, not just a wording warning');
assert.ok(!/\b(?:document|window|appStorage|localStorage|fetch)\b/.test(termSource));
console.log('PASS Term identities use exact canonical polynomials/cross-products, twenty independent results, variable-division conditions and meaningful probe limits.');
async function visibilityJourneys(html,createApp){
 let app;const stack=[null];let cursor=0;
 const history={get state(){return stack[cursor];},replaceState(value){stack[cursor]=structuredClone(value);},pushState(value){stack.splice(cursor+1);stack.push(structuredClone(value));cursor++;},go(delta){const next=cursor+delta;if(next<0||next>=stack.length)return;cursor=next;app.dispatchWindow('popstate',{state:stack[cursor]});},back(){this.go(-1);},forward(){this.go(1);}};
 app=createApp(html,new Map(),'browser',{configureStorage(_raw,ctx,win){ctx.navigator.onLine=false;win.history=history;}});
 function visible(id){
  assert.equal(app.run('currentScreen.id'),id);
  assert.deepEqual(app.document.querySelectorAll('.screen').filter(screen=>!screen.hidden).map(screen=>screen.id),[id],'The selected screen must actually be displayed, with every previous screen hidden: '+id);
  for(let node=app.get(id);node;node=node.parentElement)assert.equal(node.hidden,false,'No hidden ancestor may conceal '+id);
  assert.ok(app.get(id).querySelector('h1')?.textContent.trim(),'A meaningful page heading is present: '+id);
 }
 visible('subjectScreen');
 for(const[prefix,title,topic]of[['fraction','Brüche rechnen','fractions'],['klapustri','KlaPuStri','klapustri'],['sign','Vorzeichenregeln','signs'],['term','Terme','terms']]){
  const id=prefix+'TheoryScreen';await app.get('mathSubjectButton').click();visible('mathScreen');await app.get('mathTheoryButton').click();visible('theoryScreen');
  await app.get(prefix+'TheoryButton').click();visible(id);
  await app.get(prefix+'TheoryTasksButton').click();visible('mathSettingsScreen');await app.get('backButton').click();visible(id);
  history.forward();visible('mathSettingsScreen');history.back();visible(id);
  await app.get('settingsButton').click();visible('settingsScreen');await app.get('backButton').click();visible(id);
  await app.get('homeButton').click();visible('subjectScreen');
  app.get('homeSearchInput').value=title;await app.get('homeSearchInput').dispatch('input');const result=app.get('homeSearchList').children.find(button=>button.dataset.resultId==='math-theory:'+topic);assert.ok(result);await result.click();visible(id);
  await app.get('homeButton').click();visible('subjectScreen');await app.get('mathSubjectButton').click();await app.get('mathTheoryButton').click();app.get('mathTheorySearchInput').value=title;await app.get('mathTheorySearchInput').dispatch('input');await app.get('mathTheorySearchForm').dispatch('submit');visible(id);
  await app.get('homeButton').click();visible('subjectScreen');
 }
 console.log('PASS All four arithmetic theories are actually visible through cards, both searches, task/Settings returns and Back/Forward; all inactive screens stay hidden. DOM simulation only.');
}
async function integration(){
 const {compileDesign}=require('./build-design.cjs'),{createApp}=require('./dom-harness.cjs'),{html}=await compileDesign();let app;
 await visibilityJourneys(html,createApp);
 const stack=[null];let cursor=0;
 const history={get state(){return stack[cursor];},replaceState(s){stack[cursor]=structuredClone(s);},pushState(s){stack.splice(cursor+1);stack.push(structuredClone(s));cursor++;},go(delta){const next=cursor+delta;if(next<0||next>=stack.length)return;cursor=next;app.dispatchWindow('popstate',{state:stack[cursor]});},back(){this.go(-1);},forward(){this.go(1);}};
 app=createApp(html,new Map(),'browser',{configureStorage(_raw,_ctx,win){win.history=history;}});
 await app.get('mathSubjectButton').click();await app.get('mathTheoryButton').click();
 assert.ok(app.get('fractionTheoryButton'),'Existing theory must offer its implemented fraction explanation');await app.get('fractionTheoryButton').click();
 assert.equal(app.run('currentScreen.id'),'fractionTheoryScreen');assert.ok(app.get('fractionTheoryBody').querySelectorAll('math').length>=28,'Readable native MathML for both sides of every step');
 const end=app.get('fractionTheoryTasksButton');assert.equal(end.textContent,'Zu den Aufgaben');assert.equal(end.parentElement.children.at(-1),end,'Exercise action is at the end of the explanation');
 app.run('mathConfig=mathGenerator.settings({...mathConfig,positive:false,negative:true,letters:true})');await end.click();
 assert.equal(app.run('currentScreen.id'),'mathSettingsScreen');assert.equal(app.run('mathConfig.mode'),'fraction');assert.equal(app.run('mathConfig.negative'),true);assert.equal(app.run('mathConfig.positive'),false);assert.equal(app.run('mathConfig.letters'),true);
 await app.get('backButton').click();assert.equal(app.run('currentScreen.id'),'fractionTheoryScreen','Visible Back returns directly to the explanation');
 history.forward();assert.equal(app.run('currentScreen.id'),'mathSettingsScreen');history.back();assert.equal(app.run('currentScreen.id'),'fractionTheoryScreen');
 await end.click();await app.get('homeButton').click();await app.get('mathSubjectButton').click();await app.get('mentalArithmeticButton').click();
 await app.get('mathModeChoices').querySelector('[data-math-mode="integer"]').click();await app.get('backButton').click();assert.equal(app.run('currentScreen.id'),'mathModeScreen','An ordinary math journey does not retain an old theory parent');
 await app.get('homeButton').click();app.get('homeSearchInput').value='Brüche rechnen';await app.get('homeSearchInput').dispatch('input');
 assert.ok(app.get('homeSearchList').children.some(button=>button.dataset.resultId==='math-theory:fractions'),'Home search exposes only the implemented explanation');
 await app.get('homeButton').click();await app.get('mathSubjectButton').click();await app.get('mathTheoryButton').click();await app.get('klapustriTheoryButton').click();
 assert.equal(app.run('currentScreen.id'),'klapustriTheoryScreen');assert.ok(app.get('klapustriTheoryBody').querySelectorAll('msqrt').length>0,'Roots render as native MathML');
 assert.ok(app.get('klapustriTheoryBody').querySelectorAll('math').some(element=>element.getAttribute('aria-label').toLowerCase().includes('wurzel')),'Root pronunciation is available');
 app.run('mathConfig=mathGenerator.settings({...mathConfig,positive:false,negative:true,letters:true})');
 const klaEnd=app.get('klapustriTheoryTasksButton');assert.equal(klaEnd.parentElement.children.at(-1),klaEnd);await klaEnd.click();assert.equal(app.run('mathConfig.mode'),'klapustri');assert.equal(app.run('mathConfig.negative'),true);assert.equal(app.run('mathConfig.positive'),false);assert.equal(app.run('mathConfig.letters'),true);
 await app.get('backButton').click();assert.equal(app.run('currentScreen.id'),'klapustriTheoryScreen');history.forward();assert.equal(app.run('currentScreen.id'),'mathSettingsScreen');history.back();
 await app.get('homeButton').click();app.get('homeSearchInput').value='Wurzeln';await app.get('homeSearchInput').dispatch('input');assert.ok(app.get('homeSearchList').children.some(button=>button.dataset.resultId==='math-theory:klapustri'));
 await app.get('homeButton').click();await app.get('mathSubjectButton').click();await app.get('mathTheoryButton').click();
 app.get('mathTheorySearchInput').value='Gegenzahl';await app.get('mathTheorySearchInput').dispatch('input');await app.get('mathTheorySearchForm').dispatch('submit');assert.equal(app.run('currentScreen.id'),'signTheoryScreen');
 assert.ok(app.get('signTheoryBody').querySelectorAll('math').length>=36);
 app.run('mathConfig=mathGenerator.settings({...mathConfig,positive:false,negative:true,letters:true})');await app.get('signTheoryTasksButton').click();assert.equal(app.run('currentScreen.id'),'mathSettingsScreen');assert.equal(app.run('mathConfig.mode'),'integer');assert.equal(app.run('mathConfig.positive'),false);assert.equal(app.run('mathConfig.negative'),true);assert.equal(app.run('mathConfig.letters'),true);
 await app.get('backButton').click();assert.equal(app.run('currentScreen.id'),'signTheoryScreen');history.forward();assert.equal(app.run('currentScreen.id'),'mathSettingsScreen');history.back();
 await app.get('homeButton').click();await app.get('mathSubjectButton').click();await app.get('mathTasksButton').click();app.get('mathTaskSearchInput').value='Minus';await app.get('mathTaskSearchInput').dispatch('input');await app.get('mathTaskSearchForm').dispatch('submit');assert.equal(app.run('mathConfig.mode'),'integer');await app.get('backButton').click();assert.equal(app.run('currentScreen.id'),'mathModeScreen');
 assert.equal(app.get('termTheoryBody').children.length,0,'The large new lesson does not build hidden formula trees during startup');
 await app.get('homeButton').click();await app.get('mathSubjectButton').click();await app.get('mathTheoryButton').click();await app.get('termTheoryButton').click();assert.equal(app.run('currentScreen.id'),'termTheoryScreen');
 assert.ok(app.get('termTheoryBody').querySelectorAll('mfrac').length>=3,'Variable quotients have native fraction bars');assert.ok(app.get('termTheoryBody').querySelectorAll('.math-theory-condition').length>=2,'Required domain conditions remain visible');
 const termSections=app.get('termTheoryBody').querySelectorAll('details.math-theory-section');assert.equal(termSections.length,terms.sections.length,'Long theory exposes native collapsible sections instead of a fully expanded page');
 assert.equal(termSections[0].open,true,'The introduction section is initially available');assert.ok(termSections.slice(1).every(section=>!section.open),'Remaining lengthy sections start collapsed');
 for(const section of termSections){assert.equal(section.children[0].tagName,'SUMMARY');assert.equal(section.children[0].querySelector('h2').textContent,terms.sections[termSections.indexOf(section)].title);}
 assert.equal(app.get('fractionTheoryBody').querySelectorAll('details').length,0,'Short theory keeps its established presentation');termSections[1].open=true;
 app.run('mathConfig=mathGenerator.settings({...mathConfig,positive:true,negative:true,letters:false})');await app.get('termTheoryTasksButton').click();assert.equal(app.run('mathConfig.mode'),'terms');assert.equal(app.run('mathConfig.letters'),false);assert.equal(app.run('mathConfig.positive'),true);assert.equal(app.run('mathConfig.negative'),true);await app.get('backButton').click();assert.equal(app.run('currentScreen.id'),'termTheoryScreen');history.forward();assert.equal(app.run('currentScreen.id'),'mathSettingsScreen');history.back();
 assert.equal(termSections[1].open,true,'The open section survives theory-to-task navigation and Back/Forward');
 const fresh=createApp(html);fresh.get('homeSearchInput').value='Terme';await fresh.get('homeSearchInput').dispatch('input');await fresh.get('homeSearchForm').dispatch('submit');assert.equal(fresh.run('currentScreen.id'),'termTheoryScreen');assert.ok(fresh.get('termTheoryBody').querySelectorAll('mfrac').length>=3,'Direct search also renders the deferred lesson');
 assert.equal(fresh.get('termTheoryBody').querySelectorAll('details.math-theory-section').length,terms.sections.length,'Search and ordinary entry offer the same native sections');
 console.log('PASS Fraction/KlaPuStri/sign/term theory, native MathML, visible conditions, end actions, unchanged existing task settings and Back/Forward. DOM/history simulated.');
}
integration().catch(error=>{console.error(error);process.exitCode=1;});
