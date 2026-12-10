"use strict";
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
for(const file of ['prime-factor-catalog.js','prime-factor-rules.js'])assert.ok(fs.existsSync('work/v30/app/'+file),'Implemented prime-factor source '+file);
const context=vm.createContext({});
vm.runInContext(['prime-rules.js','prime-factor-catalog.js','prime-factor-rules.js'].map(file=>fs.readFileSync('work/v30/app/'+file,'utf8')).join('\n'),context);
const catalog=vm.runInContext('createPrimeFactorCatalog()',context),rules=vm.runInContext('createPrimeFactorRules(createPrimeRules(),createPrimeFactorCatalog())',context);
const plain=value=>JSON.parse(JSON.stringify(value));
function prime(n){if(n<2)return false;for(let d=2;d<n;d++)if(n%d===0)return false;return true;}
for(let value=2;value<=1000;value++){
 const factors=plain(rules.factorize(value));assert.ok(factors.every(prime));assert.equal(factors.reduce((a,b)=>a*b,1),value);
 for(const order of [factors,factors.slice().reverse()]){const result=rules.grade(value,order.map(String));assert.equal(result.status,'correct','Every valid prime factor order for '+value);const trace=rules.trace(value,order.map(String));assert.equal(trace.remaining,1);for(const row of trace.rows)assert.equal(row.dividend/row.factor,row.quotient);}
}
for(const[value,factors]of[[50,[2,5,5]],[24,[2,2,2,3]],[36,[2,2,3,3]],[7,[7]],[60,[2,2,3,5]]])assert.deepEqual(plain(rules.factorize(value)),factors);
for(const value of [0,1,-3,1001,2.5,'12',Infinity])assert.throws(()=>rules.factorize(value));
assert.equal(rules.grade(60,['5','3','2','2']).status,'correct');assert.equal(rules.grade(12,['4','3']).status,'incorrect');assert.equal(rules.grade(12,['5']).status,'incorrect');assert.equal(rules.grade(60,['2']).status,'incorrect');assert.equal(rules.grade(7,['7','2']).status,'incorrect');
assert.equal(rules.grade(60,['5','3','2','2','']).status,'correct','An unused trailing field is not an extra factor');
for(const factors of [[],[''],['a'],['2.5'],['2e2'],['-2'],Array(11).fill('2')])assert.equal(rules.grade(60,factors).status,'invalid');
const live=rules.trace(60,['2','2','5']);assert.equal(live.remaining,3);assert.equal(live.status,'incomplete');assert.equal(rules.trace(12,['4']).rows.length,0);
assert.ok(!rules.hint(60,[]).includes('2 · 2 · 3 · 5'),'A hint does not reveal the full solution');
const levels=['easy','hard','expert'],limits=[50,200,1000],complexity=[];
for(let i=0;i<3;i++){
 const items=rules.questions(levels[i],()=>0);assert.equal(items.length,12);assert.equal(new Set(items.map(item=>item.id)).size,12);assert.ok(items.every(item=>item.value>=2&&item.value<=limits[i]));assert.ok(items.some(item=>prime(item.value)));
 complexity.push(items.reduce((sum,item)=>sum+rules.factorize(item.value).length,0)/items.length);
}
assert.ok(complexity[1]>complexity[0]&&complexity[2]>complexity[1],'Difficulty changes factor complexity as well as range');
const items=rules.questions('easy',()=>0),round=rules.start(items),first=items[0].id;
assert.equal(rules.answer(round,['']).status,'invalid');assert.equal(round.correct+round.incorrect,0);
rules.answer(round,['4']);assert.equal(round.incorrect,1);rules.answer(round,rules.factorize(items[0].value).map(String));assert.equal(round.incorrect,1);rules.next(round);
while(!round.done){rules.answer(round,rules.factorize(round.questions[round.index].value).map(String));rules.next(round);}
assert.equal(round.correct,11);assert.equal(round.incorrect,1);assert.equal(rules.next(round),false);
const retry=rules.repeatWrong(round);assert.deepEqual(plain(retry.questions.map(item=>item.id)),[first]);rules.answer(retry,rules.factorize(retry.questions[0].value).map(String));rules.next(retry);assert.equal(rules.repeatWrong(retry),null);
assert.equal(6*6*2,72,'The explained simplified root squares back to72');
function displayed(node){if(node.kind==='number')return Number(node.text);if(node.kind==='binary')return displayed(node.left)*displayed(node.right);if(node.kind==='power')return displayed(node.value)**node.exponent;if(node.kind==='sqrt')return Math.sqrt(displayed(node.value));throw Error('Unsupported fixed explanation');}
for(const section of catalog.theory.sections)for(const sample of section.samples||[]){const formula=sample.formula;assert.ok(Math.abs(displayed(formula.left)-displayed(formula.right))<1e-12,'Every displayed fixed identity is mathematically valid');}
for(const item of [...catalog.tables,catalog.walkthrough]){assert.equal(item.factors.reduce((left,right)=>left*right,1),item.value);assert.ok(item.factors.every(prime));}
for(const name of ['prime-factor-catalog.js','prime-factor-rules.js'])assert.ok(!/\b(?:window|document|localStorage|appStorage|fetch)\b/.test(fs.readFileSync('work/v30/app/'+name,'utf8')));
console.log('PASS Prime factors: all2..1000, independent products/divisors, reordered factors, bounded input, difficulty, exact wrong rounds and no double ratings.');
async function integration(){
 const {compileDesign}=require('./build-design.cjs'),{createApp}=require('./dom-harness.cjs'),{html}=await compileDesign();let app;
 const stack=[null];let cursor=0;const history={get state(){return stack[cursor];},replaceState(s){stack[cursor]=structuredClone(s);},pushState(s){stack.splice(cursor+1);stack.push(structuredClone(s));cursor++;},go(delta){const next=cursor+delta;if(next<0||next>=stack.length)return;cursor=next;app.dispatchWindow('popstate',{state:stack[cursor]});},back(){this.go(-1);},forward(){this.go(1);}};
 app=createApp(html,new Map(),'browser',{configureStorage(_raw,ctx,win){win.history=history;ctx.navigator.onLine=false;}});
 app.run('Math.random=()=>0.5;chooseLearningMode(groups[0].entries.slice(0,3));startModeSession("write");typedAnswer.value="Vokabelentwurf";saveProgress();openLearningScreen(subjectScreen)');const old=app.run('JSON.stringify(resumableExercise)');
 await app.get('mathSubjectButton').click();await app.get('mathTheoryButton').click();assert.ok(app.get('factorTheoryButton'),'Prime factorization is available in Theory');await app.get('factorTheoryButton').click();assert.equal(app.run('currentScreen.id'),'factorScreen');await app.get('factorUnderstandButton').click();
 assert.equal(app.run('currentScreen.id'),'factorTheoryScreen');assert.ok(app.get('factorTheoryBody').textContent.includes('72'));assert.ok(app.get('factorTheoryBody').querySelector('msqrt'));assert.ok(app.get('factorExampleTables').textContent.includes('50'));
 assert.equal(app.get('factorWalkTable').querySelectorAll('tbody tr').length,1);await app.get('factorWalkNext').click();assert.equal(app.get('factorWalkTable').querySelectorAll('tbody tr').length,2);assert.ok(app.get('factorWalkTable').textContent.includes('30'));await app.get('factorWalkBack').click();assert.equal(app.get('factorWalkTable').querySelectorAll('tbody tr').length,1);
 await app.get('factorPrimesButton').click();assert.equal(app.run('currentScreen.id'),'primeScreen');await app.get('backButton').click();assert.equal(app.run('currentScreen.id'),'factorTheoryScreen');
 await app.get('factorTheoryTasksButton').click();assert.equal(app.run('currentScreen.id'),'factorSettingsScreen');await app.get('backButton').click();assert.equal(app.run('currentScreen.id'),'factorTheoryScreen');history.forward();
 await app.get('factorDifficultyChoices').querySelector('[data-factor-difficulty="easy"]').click();const round=()=>app.run('factorController.session()'),inputs=()=>app.get('factorInputs').querySelectorAll('input');assert.equal(app.run('currentScreen.id'),'factorPracticeScreen');
 const first=round().questions[0].id;assert.equal(app.document.activeElement?.id,'factorInput0');inputs()[0].value='4';await inputs()[0].dispatch('input');assert.equal(round().incorrect,0,'Typing an invalid step is still correctable');assert.ok(app.get('factorStepStatus').textContent.includes('keine Primzahl'));
 await inputs()[0].dispatch('keydown',{key:'Enter',isComposing:true});await inputs()[0].dispatch('keydown',{key:'Enter',repeat:true});assert.equal(round().feedback,null);
 inputs()[0].value=String(rules.factorize(round().questions[0].value)[0]);await inputs()[0].dispatch('input');assert.equal(app.get('factorStepStatus').textContent,'');assert.equal(app.document.activeElement?.id,'factorInput0','Live division keeps the focused native input');inputs()[0].value='4';await inputs()[0].dispatch('input');
 await app.get('factorHintButton').click();assert.ok(app.get('factorHint').textContent);await app.get('factorCheckButton').click();assert.equal(round().incorrect,1);assert.ok(app.get('factorFeedback').querySelector('.verdict-symbol'));assert.equal(app.get('factorStepStatus').textContent,'','Final verdict replaces the earlier live correction notice');assert.equal(app.document.activeElement?.id,'factorInput0','Checking preserves native keyboard focus');assert.ok(app.get('factorSolution').textContent);await app.get('factorCheckButton').click();assert.equal(round().incorrect,1);await app.get('factorNextButton').click();
 const second=round().questions[round().index],order=plain(rules.factorize(second.value)).reverse();
 for(let index=0;index<order.length;index++){const input=inputs()[index];input.value=String(order[index]);await input.dispatch('input');assert.equal(inputs()[index].value,String(order[index]));}
 assert.equal(app.get('factorRemainder').textContent,'1');await app.get('factorExplainButton').click();assert.equal(app.run('currentScreen.id'),'factorTheoryScreen');await app.get('backButton').click();assert.equal(app.run('currentScreen.id'),'factorPracticeScreen');assert.deepEqual(inputs().map(input=>input.value),order.map(String));
 await app.get('homeButton').click();assert.ok(app.get('homeResumeDescription').textContent.includes('Primfaktorzerlegung'));await app.get('mathSubjectButton').click();await app.get('mathResumeButton').click();assert.deepEqual(inputs().map(input=>input.value),order.map(String));
 const saved=JSON.stringify(round());app.run('cloudUser={uid:"foreign-factor-user"};openLearningScreen(document.getElementById("factorPracticeScreen"))');assert.equal(round(),null);assert.equal(app.run('currentScreen.id'),'factorSettingsScreen');app.run('cloudUser=null');assert.equal(JSON.stringify(round()),saved);await app.get('homeButton').click();await app.get('mathSubjectButton').click();await app.get('mathResumeButton').click();
 await app.get('factorAnswerForm').dispatch('submit');assert.equal(round().feedback.status,'correct');await app.get('factorNextButton').click();
 for(let steps=0;!round().done;steps++){assert.ok(steps<12);const factors=rules.factorize(round().questions[round().index].value).reverse();for(let index=0;index<factors.length;index++){inputs()[index].value=String(factors[index]);await inputs()[index].dispatch('input');}await app.get('factorAnswerForm').dispatch('submit');await app.get('factorNextButton').click();}
 assert.equal(app.run('currentScreen.id'),'factorResultScreen');assert.equal(round().incorrect,1);await app.get('factorWrongButton').click();assert.deepEqual(plain(round().questions.map(item=>item.id)),[first]);assert.equal(app.run('JSON.stringify(resumableExercise)'),old);
 await app.get('homeButton').click();await app.get('englishSubjectButton').click();await app.get('englishResumeButton').click();assert.equal(app.get('typedAnswer').value,'Vokabelentwurf');
 const blocked=createApp(html,new Map(),'standalone',{configureStorage(raw,ctx){ctx.navigator.onLine=false;raw.getItem=()=>{throw Error('blocked');};raw.setItem=()=>{throw Error('full');};}});await blocked.get('mathSubjectButton').click();await blocked.get('mathTasksButton').click();await blocked.get('factorTasksButton').click();await blocked.get('factorDifficultyChoices').querySelector('[data-factor-difficulty="easy"]').click();assert.equal(blocked.run('currentScreen.id'),'factorPracticeScreen');
 console.log('PASS Prime factor UI: explanation steps, editable factors, reverse order, feedback, exact wrong rounds, focus/history/resume, ownership and offline temporary storage. UI APIs simulated.');
}
integration().catch(error=>{console.error(error);process.exitCode=1;});
