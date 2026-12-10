"use strict";
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const paths=['work/v30/app/pythagoras-catalog.js','work/v30/app/pythagoras-rules.js'];
for(const path of paths)assert.ok(fs.existsSync(path),'Implemented Pythagoras source: '+path);
const sources=paths.map(path=>fs.readFileSync(path,'utf8')),context=vm.createContext({});
vm.runInContext(fs.readFileSync('work/v30/app/math-rational.js','utf8')+'\n'+sources.join('\n'),context);
const numbers=vm.runInContext('createMathRationals()',context),catalog=vm.runInContext('createPythagorasCatalog()',context);context.testNumbers=numbers;context.testCatalog=catalog;
const rules=vm.runInContext('createPythagorasRules(testNumbers,testCatalog)',context),before=JSON.stringify(catalog);
const plain=value=>JSON.parse(JSON.stringify(value));
for(const[square,want]of[[numbers.rational(2),141n],[numbers.rational(3),173n],[numbers.rational(25),500n],[numbers.rational(225,100),150n],
 [numbers.rational(10049n**2n,10000n**2n),100n],[numbers.rational(10050n**2n,10000n**2n),101n],[numbers.rational(10051n**2n,10000n**2n),101n]])assert.equal(rules.roundedRoot(square),want);
assert.equal(rules.roundedRoot(numbers.rational(0)),0n);assert.throws(()=>rules.roundedRoot(numbers.rational(-1)));
assert.equal(rules.formatHundredths(500n),'5,00');assert.equal(rules.formatHundredths(141n),'1,41');
let total=0;const all=[];
for(const level of ['easy','hard','expert']){
 const questions=rules.questions(level,()=>0);assert.equal(questions.length,12);assert.equal(new Set(questions.map(q=>q.id)).size,12);all.push(...questions);
 assert.ok(questions.every(q=>q.level===level));
 for(const type of ['calculate','converse','identify'])assert.ok(questions.some(q=>q.type===type));
 assert.equal(questions.filter(q=>q.type==='calculate'&&q.target==='c').length,level==='easy'?8:level==='hard'?4:3);
 for(const q of questions){
  total++;assert.equal(rules.grade(q,q.answer).status,'correct',q.id);
  if(q.type==='calculate'){
   const given=q.given,target=q.target;let square;
   if(target==='c')square=numbers.add(numbers.multiply(numbers.decimal(given.a),numbers.decimal(given.a)),numbers.multiply(numbers.decimal(given.b),numbers.decimal(given.b)));
   else{const known=target==='a'?'b':'a';square=numbers.subtract(numbers.multiply(numbers.decimal(given.c),numbers.decimal(given.c)),numbers.multiply(numbers.decimal(given[known]),numbers.decimal(given[known])));}
   const k=BigInt(q.hundredths);assert.ok(k>0n);const scaled=4n*square.n*10000n;
   assert.ok(scaled>=square.d*(2n*k-1n)**2n&&scaled<square.d*(2n*k+1n)**2n,q.id+' is independently inside the correct rounding interval');
   assert.equal(rules.grade(q,q.answer.replace(',','.')).status,'correct');assert.notEqual(rules.grade(q,'-'+q.answer).status,'correct');
   assert.ok(q.solution.includes('√'),'The correction includes the square-root step');
  }else if(q.type==='converse'){
   const sides=q.sides.map(s=>numbers.decimal(s)).sort(numbers.compare);assert.ok(numbers.compare(numbers.add(sides[0],sides[1]),sides[2])>0);
   const right=numbers.equal(numbers.add(numbers.multiply(sides[0],sides[0]),numbers.multiply(sides[1],sides[1])),numbers.multiply(sides[2],sides[2]));assert.equal(q.answer,right?'yes':'no');
   assert.ok(q.solution.includes(q.check.left)&&q.solution.includes(q.check.right),'Converse feedback shows the actual squared values');
  }else assert.equal(q.answer,q.labels.c);
 }
}
assert.equal(total,36);assert.ok(new Set(all.filter(q=>q.type==='identify').map(q=>q.rotation)).size>=3);assert.ok(new Set(all.filter(q=>q.type==='identify').map(q=>q.answer)).size>=2);
const easy=rules.questions('easy',()=>0.5),hyp=easy.find(q=>q.target==='c'&&q.given.a==='3'&&q.given.b==='4');assert.ok(hyp);
for(const input of ['5','5.0','5,00','+5'])assert.equal(rules.grade(hyp,input).status,'correct');
assert.equal(rules.grade(hyp,'4.99').status,'incorrect');
for(const input of ['-5','0','5.001','NaN','Infinity','5 cm','1e2','<script>','1'.repeat(1000)])assert.equal(rules.grade(hyp,input).status,'invalid');
assert.throws(()=>rules.questions('other',()=>0));
const state=rules.start(easy.slice(0,3)),ids=state.questions.map(q=>q.id);assert.equal(rules.next(state),false);const empty=JSON.stringify(state);assert.equal(rules.answer(state,'').status,'invalid');assert.equal(JSON.stringify(state),empty,'Invalid input never changes scores or answers');
for(let i=0;i<3;i++){
 const q=state.questions[state.index];const wrong=q.type==='calculate'?'0.01':q.type==='converse'?(q.answer==='yes'?'no':'yes'):Object.values(q.labels).find(value=>value!==q.answer);
 assert.equal(rules.answer(state,i===1?q.answer:wrong).status,i===1?'correct':'incorrect');const once=JSON.stringify(state);assert.equal(rules.answer(state,q.answer),null);assert.equal(JSON.stringify(state),once,'Double grading is inert');assert.equal(rules.next(state),true);
}
assert.equal(state.done,true);assert.equal(state.correct,1);assert.equal(state.incorrect,2);assert.equal(rules.next(state),false);
const retry=rules.repeatWrong(state);assert.deepEqual(plain(retry.questions.map(q=>q.id)),plain([ids[0],ids[2]]));
while(!retry.done){const q=retry.questions[retry.index];rules.answer(retry,q.answer);rules.next(retry);}assert.equal(rules.repeatWrong(retry),null);
assert.equal(JSON.stringify(catalog),before,'Creating, grading and repeating rounds never mutate the fixed catalog');
for(const source of sources)assert.ok(!/\b(?:document|window|appStorage|localStorage|fetch)\b/.test(source));
console.log('PASS Pythagoras: 36 questions, exact rational squared lengths and hundredth boundaries, rotated labels, strict answers and finite exact-error rounds.');
async function integration(){
 const {compileDesign}=require('./build-design.cjs'),{createApp}=require('./dom-harness.cjs'),{html}=await compileDesign();let app;
 const stack=[null];let cursor=0;
 const history={get state(){return stack[cursor];},replaceState(s){stack[cursor]=structuredClone(s);},pushState(s){stack.splice(cursor+1);stack.push(structuredClone(s));cursor++;},go(delta){const next=cursor+delta;if(next<0||next>=stack.length)return;cursor=next;app.dispatchWindow('popstate',{state:stack[cursor]});},back(){this.go(-1);},forward(){this.go(1);}};
 app=createApp(html,new Map(),'browser',{configureStorage(_raw,ctx,win){win.history=history;ctx.navigator.onLine=false;win.visualViewport={height:390,width:390,offsetTop:0,addEventListener(){}};}});
 app.run('Math.random=()=>0.5;chooseLearningMode(groups[0].entries.slice(0,3));startModeSession("write");typedAnswer.value="Alter Entwurf";saveProgress();openLearningScreen(subjectScreen)');const oldLesson=app.run('JSON.stringify(resumableExercise)');
 await app.get('mathSubjectButton').click();await app.get('mathTheoryButton').click();assert.ok(app.get('pythagorasTheoryButton'),'Pythagoras is a real Theory topic');await app.get('pythagorasTheoryButton').click();assert.equal(app.run('currentScreen.id'),'pythagorasScreen');
 await app.get('pythagorasUnderstandButton').click();assert.equal(app.run('currentScreen.id'),'pythagorasTheoryScreen');assert.ok(app.get('pythagorasTheoryFigure').querySelector('svg'));assert.ok(app.get('pythagorasTheoryBody').querySelectorAll('msqrt').length>=5);assert.ok(app.get('pythagorasTheoryBody').textContent.includes('cm'));
 const end=app.get('pythagorasTheoryTasksButton');assert.equal(end.parentElement.children.at(-1)?.id,end.id);await end.click();assert.equal(app.run('currentScreen.id'),'pythagorasSettingsScreen');await app.get('backButton').click();assert.equal(app.run('currentScreen.id'),'pythagorasTheoryScreen');history.forward();assert.equal(app.run('currentScreen.id'),'pythagorasSettingsScreen');history.back();
 await app.get('homeButton').click();await app.get('mathSubjectButton').click();await app.get('mathTasksButton').click();await app.get('pythagorasTasksButton').click();assert.equal(app.run('currentScreen.id'),'pythagorasSettingsScreen');await app.get('backButton').click();assert.equal(app.run('currentScreen.id'),'mathTasksScreen');history.forward();
 await app.get('pythagorasDifficultyChoices').querySelector('[data-pythagoras-difficulty="easy"]').click();assert.equal(app.run('currentScreen.id'),'pythagorasPracticeScreen');
 const round=()=>app.run('pythagorasController.session()');assert.equal(round().questions.length,12);const answer=app.get('pythagorasAnswer'),id=round().questions[0].id;
 const svg=app.get('pythagorasFigure').querySelector('svg');assert.ok(svg);assert.ok(svg.querySelector('.pythagoras-right-angle'));
 for(const q of all.filter(q=>q.type==='identify')){
  app.ctx.figureQuestion=copyForVM(q);const figure=app.run('createPythagorasFigure()(figureQuestion)');
  const points=figure.querySelector('polygon').getAttribute('points').split(' ').map(p=>p.split(',').map(Number));const dot=(points[1][0]-points[0][0])*(points[2][0]-points[0][0])+(points[1][1]-points[0][1])*(points[2][1]-points[0][1]);assert.ok(Math.abs(dot)<0.01,'Drawn legs remain orthogonal after rotation');
  const label=figure.querySelectorAll('text').find(text=>text.textContent===q.answer),position=[Number(label.getAttribute('x')),Number(label.getAttribute('y'))];const distance=(a,b)=>Math.hypot(position[0]-(a[0]+b[0])/2,position[1]-(a[1]+b[1])/2);assert.ok(distance(points[1],points[2])<distance(points[0],points[1])&&distance(points[1],points[2])<distance(points[0],points[2]),'The correct letter is drawn on the opposite side, not on a leg');
  assert.ok(!figure.getAttribute('aria-label').includes('Hypotenuse '+q.answer),'Accessible text does not give the identification answer');
 }
 answer.value='2,30';await answer.dispatch('input');await app.get('homeButton').click();assert.ok(app.get('homeResumeDescription').textContent.includes('Pythagoras'));await app.get('mathSubjectButton').click();assert.equal(app.get('mathResumeCard').hidden,false);await app.get('mathResumeButton').click();assert.equal(round().questions[round().index].id,id);assert.equal(answer.value,'2,30');
 await app.get('homeButton').click();await app.get('englishSubjectButton').click();assert.equal(app.get('englishResumeCard').hidden,false);await app.get('englishResumeButton').click();assert.equal(app.run('currentScreen.id'),'quizScreen');assert.equal(app.get('typedAnswer').value,'Alter Entwurf');
 const originalRound=JSON.stringify(round());app.run('cloudUser={uid:"foreign-pythagoras-account"}');assert.equal(app.run('pythagorasController.resumeInfo()'),null);assert.equal(app.run('pythagorasController.session()'),null);app.run('openLearningScreen(document.getElementById("pythagorasPracticeScreen"))');assert.equal(app.run('currentScreen.id'),'pythagorasSettingsScreen','A foreign account cannot reopen another round via a stale route');app.run('cloudUser=null');assert.equal(JSON.stringify(round()),originalRound,'Refusing a foreign account never destroys the original tab round');
 await app.get('homeButton').click();await app.get('mathSubjectButton').click();await app.get('mathResumeButton').click();answer.value='1';await answer.dispatch('input');await answer.dispatch('keydown',{key:'Enter',isComposing:true});assert.equal(round().feedback,null);await answer.dispatch('keydown',{key:'Enter',repeat:true});assert.equal(round().feedback,null);
 await app.get('pythagorasAnswerForm').dispatch('submit');assert.equal(round().feedback.status,'incorrect');assert.ok(app.get('pythagorasFeedback').classList.contains('is-incorrect'));assert.ok(app.get('pythagorasFeedback').querySelector('.verdict-symbol'));assert.equal(app.document.activeElement?.id,answer.id);
 answer.value=round().questions[round().index].answer;await answer.dispatch('input');assert.equal(answer.value,'1','A graded answer stays visible while the keyboard context remains active');
 const wrong=round().incorrect;await app.get('pythagorasCheckButton').click();assert.equal(round().incorrect,wrong,'Double check cannot count twice');await app.get('pythagorasNextButton').click();assert.equal(app.document.activeElement?.id,round().questions[round().index].type==='calculate'?answer.id:'pythagorasQuestion','Focus follows the next numerical or choice task');
 for(let uiSteps=0;app.run('currentScreen.id')==='pythagorasPracticeScreen';uiSteps++){assert.ok(uiSteps<13,'The UI round must terminate after its finite questions');
  const q=round().questions[round().index];if(q.type==='calculate'){answer.value=q.answer;await answer.dispatch('input');await app.get('pythagorasAnswerForm').dispatch('submit');}else await app.get('pythagorasChoices').querySelectorAll('button').find(button=>button.dataset.answer===q.answer).click();await app.get('pythagorasNextButton').click();if(app.run('currentScreen.id')==='pythagorasPracticeScreen'&&round().questions[round().index].type==='calculate')assert.equal(app.document.activeElement?.id,answer.id,'Next keeps the numerical answer context focused');
 }
 assert.equal(app.run('currentScreen.id'),'pythagorasResultScreen');assert.equal(round().incorrect,1);await app.get('pythagorasWrongButton').click();assert.deepEqual(plain(round().questions.map(q=>q.id)),[id]);answer.value=round().questions[0].answer;await answer.dispatch('input');await app.get('pythagorasAnswerForm').dispatch('submit');await app.get('pythagorasNextButton').click();assert.equal(round().incorrect,0);assert.equal(app.get('pythagorasWrongButton').hidden,true);assert.equal(app.run('JSON.stringify(resumableExercise)'),oldLesson);
 await app.get('homeButton').click();app.get('homeSearchInput').value='Hypotenuse';await app.get('homeSearchInput').dispatch('input');assert.ok(app.get('homeSearchList').children.some(button=>button.dataset.resultId==='pythagoras'));
 await app.get('homeButton').click();await app.get('mathSubjectButton').click();await app.get('mathTheoryButton').click();await app.get('theoryPlanesButton').click();await app.get('theoryExplainButton').click();app.run('geometryController.theoryEntries().find(entry=>entry.id==="geometry:rectangle").open()');assert.ok(app.get('theoryDetailTasksButton'));await app.get('theoryDetailTasksButton').click();assert.equal(app.run('currentScreen.id'),'theoryModesScreen');assert.equal(app.get('theoryModesScreen').getAttribute('data-back-target'),'theoryDetailScreen');await app.get('backButton').click();assert.equal(app.run('currentScreen.id'),'theoryDetailScreen');history.forward();await app.get('theoryNamesButton').click();assert.equal(app.get('backButton').getAttribute('aria-label'),'Zurück zu Aufgaben');
 await app.get('homeButton').click();await app.get('mathSubjectButton').click();await app.get('mathTasksButton').click();await app.get('mentalArithmeticButton').click();await app.get('mathModeChoices').querySelector('[data-math-mode="integer"]').click();await app.get('mathSettingsForm').dispatch('submit');await app.get('mathDifficultyChoices').querySelector('[data-math-difficulty="easy"]').click();if(!app.get('mathHelpDialog').hidden)await app.get('mathHelpContinue').click();await app.get('homeButton').click();await app.get('mathSubjectButton').click();await app.get('mathResumeButton').click();
 for(const screen of ['mathDifficultyScreen','mathSettingsScreen','mathModeScreen','mathTasksScreen']){history.back();assert.equal(app.run('currentScreen.id'),screen,'Arithmetic resume retains the complete newer hierarchy in browser history');}
 const blocked=createApp(html,new Map(),'standalone',{configureStorage(raw,ctx){ctx.navigator.onLine=false;raw.getItem=()=>{throw Error('blocked');};raw.setItem=()=>{throw Error('full');};}});await blocked.get('mathSubjectButton').click();await blocked.get('mathTasksButton').click();await blocked.get('pythagorasTasksButton').click();await blocked.get('pythagorasDifficultyChoices').querySelector('[data-pythagoras-difficulty="easy"]').click();assert.equal(blocked.run('currentScreen.id'),'pythagorasPracticeScreen','The public mathematics round remains usable offline with temporary storage');
 console.log('PASS Pythagoras UI, rotated geometry, exact error repetition, keyboard guards, Home/subject resume, matching theory links and browser history. All browser/viewport APIs simulated.');
}
function copyForVM(value){return JSON.parse(JSON.stringify(value));}
integration().catch(error=>{console.error(error);process.exitCode=1;});
