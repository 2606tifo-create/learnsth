"use strict";
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
assert.ok(fs.existsSync('work/v30/app/spelling-case-catalog.js'),'A local, reviewed capitalization catalog is available');
for(const file of ['spelling-catalog.js','spelling-rules.js'])assert.ok(fs.existsSync('work/v30/app/'+file),'Implemented spelling source '+file);
const context=vm.createContext({});vm.runInContext(['spelling-case-catalog.js','spelling-catalog.js','spelling-rules.js'].map(file=>fs.readFileSync('work/v30/app/'+file,'utf8')).join('\n'),context);
const catalog=vm.runInContext('createSpellingCatalog()',context),rules=vm.runInContext('createSpellingRules(createSpellingCatalog())',context),plain=value=>JSON.parse(JSON.stringify(value));
assert.ok(catalog.texts.length>=38);assert.equal(new Set(catalog.texts.map(item=>item.id)).size,catalog.texts.length);assert.deepEqual(plain(catalog.kinds),['comma','case']);
const examples={
 'comma-subordinate-01-v1':'Ich bleibe zu Hause, weil es regnet.',
 'comma-subordinate-05-v1':'Das Konzert wird, wenn es regnet, in die Halle verlegt.',
 'comma-list-01-v1':'Im Korb liegen Äpfel, Birnen und Bananen.',
 'comma-relative-01-v1':'Das Fahrrad, das vor der Schule steht, gehört Leo.',
 'comma-infinitive-01-v1':'Ich übe täglich, um sicherer zu werden.',
 'comma-main-03-v1':'Die Glocke läutet, die Kinder gehen hinein, der Unterricht beginnt.'
};
const groups=new Set();
for(const item of catalog.texts.filter(item=>item.kind==='comma')){
 assert.equal(item.kind,'comma');assert.equal(item.level,'mixed');assert.ok(item.tokens.length<=120);assert.equal(item.positions.length,item.tokens.length-1);assert.ok(item.targets.length>=1);
 assert.equal(new Set(item.positions.map(position=>position.id)).size,item.positions.length);
 const targets=new Map(item.targets.map(target=>[target.index,target]));
 for(const target of item.targets){groups.add(target.rule);assert.ok(item.positions.some(position=>position.id===target.id));assert.ok(Object.hasOwn(catalog.rules,target.rule));}
 const rebuilt=item.tokens.map((token,index)=>token+(targets.has(index)?',':'')).join(' ');assert.equal(rebuilt,item.correctText);if(examples[item.id])assert.equal(rebuilt,examples[item.id]);
}
assert.equal(groups.size,5);assert.ok(catalog.texts.some(item=>item.targets.length>1));
const embedded=catalog.texts.find(item=>item.id==='comma-relative-01-v1'),round=rules.start([embedded]);
const wrong=embedded.positions.find(position=>!embedded.targets.some(target=>target.id===position.id));
assert.equal(rules.choose(round,wrong.id).status,'selected');assert.equal(rules.choose(round,wrong.id).selected,false);assert.equal(round.decisions.wrong.length,0);assert.equal(rules.choose(round,wrong.id).selected,true);assert.equal(round.decisions.wrong.length,1);
assert.equal(rules.choose(round,'nonexistent'),null);assert.equal(round.correct+round.incorrect,0);
assert.equal(rules.choose(round,embedded.targets[0].id).status,'selected');assert.equal(rules.choose(round,embedded.targets[0].id).selected,false);assert.equal(rules.choose(round,embedded.targets[0].id).selected,true);assert.equal(round.decisions.found.length,1);
const result=rules.finish(round);assert.equal(result.correct,false);assert.equal(result.found,1);assert.equal(result.wrong,1);assert.equal(result.missed,1);assert.equal(round.incorrect,1);assert.equal(rules.finish(round),null);assert.equal(rules.choose(round,embedded.targets[1].id),null);
assert.equal(rules.next(round),true);assert.equal(round.done,true);assert.equal(rules.next(round),false);
const retry=rules.repeatWrong(round);assert.deepEqual(plain(retry.questions.map(item=>item.id)),[embedded.id]);for(const target of embedded.targets)rules.choose(retry,target.id);assert.equal(rules.finish(retry).correct,true);rules.next(retry);assert.equal(rules.repeatWrong(retry),null);
const first=rules.questions({kind:'comma',level:'mixed',limit:6},()=>0);assert.equal(first.length,6);assert.equal(new Set(first.map(item=>item.id)).size,6);
const second=rules.questions({kind:'comma',level:'mixed',limit:6,lastId:first.at(-1).id},()=>0);assert.notEqual(second[0].id,first.at(-1).id);
assert.throws(()=>rules.questions({kind:'missing'},()=>0));assert.throws(()=>rules.questions({kind:'case',level:'missing'},()=>0));
const caseTexts=catalog.texts.filter(item=>item.kind==='case'),covered=new Set();assert.equal(caseTexts.length,18);
const fixtureSentences={
 'case-easy-01-v1':'Heute geht Lea mit ihrem Hund in den Park. Dort spielt sie mit einem roten Ball.',
 'case-easy-05-v1':'Mia fährt morgen nach Wien. Sie besucht dort ihre Freundin und bleibt bis zum Sonntag.',
 'case-medium-01-v1':'Das Lesen macht Ben viel Spaß. Beim Schwimmen trifft er seine Freunde. Danach gehen sie gemeinsam nach Hause und trinken etwas Wasser.',
 'case-medium-04-v1':'Ich wünsche dir alles Gute. In deiner Tasche liegt etwas Schönes. Nach dem Öffnen erzählst du mir von deinem Geschenk und wir freuen uns gemeinsam.',
 'case-hard-03-v1':'Mein Deutsch wird durch das Lesen besser. Ich lerne die deutsche Sprache gern. Heute übe ich am liebsten mit einer kurzen Geschichte aus Österreich. Danach erzähle ich meinem Bruder etwas Neues über die Figuren.',
 'case-hard-04-v1':'Auf dem Zettel steht: Wir treffen uns heute Abend am Bahnhof. Danach fahren wir nach Salzburg und besuchen unsere Freunde. Für die Reise packen wir ein: ein Brot, einen Apfel und Wasser. Alles passt in einen kleinen Rucksack.'
};
for(const item of caseTexts){
 assert.equal(item.positions.length,item.tokens.length);assert.ok(item.targets.length>=3);assert.equal(item.tokens.join(' '),item.correctText);if(fixtureSentences[item.id])assert.equal(item.correctText,fixtureSentences[item.id]);
 for(const position of item.positions){assert.equal(position.expected,item.tokens[position.index]);assert.ok(catalog.rules[position.rule]);covered.add(position.rule);assert.equal(item.targets.some(target=>target.id===position.id),/^[A-ZÄÖÜ]/.test(position.expected),'Annotated canonical case '+item.id+' '+position.index);}
 const state=rules.start([item]),bad=item.positions.find(position=>!item.targets.some(target=>target.id===position.id));
 const no=rules.choose(state,bad.id);assert.equal(no.status,'selected');assert.equal(Object.hasOwn(no,'message'),false);assert.equal(rules.choose(state,bad.id).selected,false);assert.equal(rules.choose(state,bad.id).selected,true);
 for(const target of item.targets){assert.equal(rules.choose(state,target.id).status,'selected');assert.equal(rules.choose(state,target.id).selected,false);assert.equal(rules.choose(state,target.id).selected,true);}
 const score=rules.finish(state);assert.equal(score.found,item.targets.length);assert.equal(score.wrong,1);assert.equal(score.missed,0);assert.equal(score.correct,false);rules.next(state);assert.deepEqual(plain(rules.repeatWrong(state).questions.map(text=>text.id)),[item.id]);
}
for(const id of ['start','noun','name','verbnoun','adjnoun','daytime','calendar','formal','number','colon','language','superlative','adverb','lower'])assert.ok(covered.has('case-'+id),'Covered case rule '+id);
const lengths=[];
for(const level of ['easy','medium','hard']){const texts=caseTexts.filter(item=>item.level===level);assert.equal(texts.length,6);lengths.push(texts.reduce((sum,item)=>sum+item.tokens.length,0)/texts.length);
 const chosen=rules.questions({kind:'case',level},()=>0.3);assert.equal(chosen.length,6);assert.ok(chosen.every(item=>item.level===level));
 const mixed=rules.questions({kind:'mixed',level},()=>0.3);assert.equal(mixed.length,6);assert.equal(mixed.filter(item=>item.kind==='comma').length,3);assert.equal(mixed.filter(item=>item.kind==='case').length,3);assert.ok(mixed.every((item,index)=>!index||item.kind!==mixed[index-1].kind));assert.equal(new Set(mixed.map(item=>item.id)).size,6);
 const repeated=rules.questions({kind:'mixed',level,lastId:mixed[0].id},()=>0.3);assert.notEqual(repeated[0].id,mixed[0].id);
}
assert.ok(lengths[0]<lengths[1]&&lengths[1]<lengths[2],'Difficulty has increasing text length, alongside rule variety');
console.log('PASS Capitalization: 18 annotated texts, three real grades, unambiguous special cases, one decision per word and alternating mixed rounds.');
for(const file of ['spelling-catalog.js','spelling-rules.js'])assert.ok(!/\b(?:window|document|appStorage|localStorage|fetch)\b/.test(fs.readFileSync('work/v30/app/'+file,'utf8')));
console.log('PASS Commas: local reviewed texts, five rule groups, two-sided clauses, neutral reversible choices, idempotent explicit finish, exact errors and bounded varied selection.');
for(const file of ['spelling-progress-rules.js','spelling-progress.js'])assert.ok(fs.existsSync('work/v30/app/'+file),'Implemented safe spelling progress '+file);
vm.runInContext(['spelling-progress-rules.js','spelling-progress.js'].map(file=>fs.readFileSync('work/v30/app/'+file,'utf8')).join('\n'),context);
const codec=vm.runInContext('createSpellingProgressRules(createSpellingCatalog())',context);
const item=catalog.texts[0],event={version:1,id:'writer-1-0',time:100,text:item.id,kind:item.kind,level:item.level,found:item.targets.length,wrong:0,missed:0,correct:true,round:'writer-1'},key=codec.prefix+event.id;
assert.deepEqual(plain(codec.read(key,JSON.stringify(event))),plain(event));
for(const change of [{correct:false},{found:0},{missed:1},{wrong:-1},{time:-1},{kind:'case'},{level:'easy'},{text:'unknown'},{unexpected:true},{id:'other'}])assert.throws(()=>codec.read(key,JSON.stringify({...event,...change})));
for(const task of caseTexts){const attempt={...event,text:task.id,kind:'case',level:task.level,found:task.targets.length};assert.equal(codec.read(key,JSON.stringify(attempt)).text,task.id);assert.throws(()=>codec.read(key,JSON.stringify({...attempt,kind:'comma'})));}
const saved=new Map(),storage={getItem:key=>saved.get(key)??null,setItem:(key,value)=>saved.set(key,value)},list=()=>[...saved];let allowed=true,full=false;
context.progressOptions={storage:{getItem:storage.getItem,setItem(key,value){if(full)throw Error('quota');storage.setItem(key,value);}},entries:list,guard(){if(!allowed)throw Error('foreign generation');},uuid:()=> 'writer',now:()=>100,temporary:()=>false};
const progress=vm.runInContext('createSpellingProgress(createSpellingProgressRules(createSpellingCatalog()),progressOptions)',context),progressResult={task:item,found:item.targets.length,wrong:0,missed:0,correct:true},attempt={id:1,index:0};
progress.record(progressResult,attempt);progress.record(progressResult,attempt);assert.equal(saved.size,1);assert.equal(progress.read().total,1);assert.equal(progress.read().correct,1);
full=true;progress.record(progressResult,{id:2,index:0});assert.equal(saved.size,1);assert.equal(progress.read().total,2);assert.equal(progress.read().pending,true);full=false;progress.retry();assert.equal(saved.size,2);assert.equal(progress.read().pending,false);
allowed=false;assert.equal(progress.read().unavailable,true);progress.record(progressResult,{id:3,index:0});progress.retry();assert.equal(saved.size,2);allowed=true;
assert.equal(progress.read().damaged,false,'Refusing a foreign account does not falsely report damaged data');
const badKey=codec.prefix+'damaged-1-0';saved.set(badKey,'broken');assert.equal(progress.read().damaged,true);assert.equal(saved.get(badKey),'broken','Damaged records are never repaired or removed implicitly');
const other=vm.runInContext('createSpellingProgress(createSpellingProgressRules(createSpellingCatalog()),{...progressOptions,uuid:()=>"other-writer"})',context);other.record(progressResult,{id:1,index:0});assert.equal(progress.read().total,3,'Independent tabs union immutable IDs instead of overwriting totals');
console.log('PASS Spelling progress: strict events, no duplicate ratings, pending quota retry, damaged originals, independent writers and account guards.');
const workspace=require('./cloud-workspace.js'),merge=require('./cloud-merge.js');
assert.equal(workspace.allowed(key),true,'The existing account workspace must recognize the exact new immutable event key');
assert.equal(workspace.allowed(codec.prefix+'../other'),false);assert.throws(()=>workspace.validate({[key]:'broken'}));
const raw=JSON.stringify(event),reverse=JSON.stringify(Object.fromEntries(Object.entries(event).reverse())),remoteKey=codec.prefix+'other-1-0',remoteRaw=JSON.stringify({...event,id:'other-1-0',round:'other-1'});
workspace.validate({[key]:raw});assert.deepEqual(merge.reconcile({[key]:raw},{[remoteKey]:remoteRaw},{}).conflicts,[]);
assert.deepEqual(merge.reconcile({[key]:raw},{[key]:reverse},{}).conflicts,[],'Object property order does not create a history conflict');
assert.equal(merge.reconcile({[key]:raw},{},{[key]:raw}).data[key],raw,'Confirmed immutable history cannot be deleted by a remote omission');
assert.ok(merge.historyConflicts({[key]:raw},{},{[key]:raw}).includes(key));
assert.ok(merge.reconcile({[key]:raw},{[key]:JSON.stringify({...event,time:101})},{[key]:raw}).conflicts.includes(key),'Reusing the immutable ID is a real conflict, even with a shared ancestor');
const guest=workspace.memory({[key]:raw}),accountSession=workspace.memory({}),firstWorkspace=workspace.create(guest,accountSession,{uuid:()=> 'generation-one'});
firstWorkspace.adopt('synthetic-spelling-account',{[key]:raw},null);const account=workspace.create(guest,accountSession);assert.equal(account.collect()[key],raw);assert.equal(guest.getItem(key),raw,'Adoption retains original guest records');
account.adopt('synthetic-spelling-account',{[key]:raw,[remoteKey]:remoteRaw},{[key]:raw});assert.throws(()=>account.assertCurrent(),'An older account generation cannot keep writing');
console.log('PASS Spelling Cloud metadata: explicit keys, immutable union/identity checks, remote deletion protection, additive adoption and stale-generation refusal.');
const localRaw=workspace.memory({}),localTab=workspace.memory({});
let generationCount=0;
const makeLocal=()=>workspace.create(localRaw,localTab,{uuid:()=>'fixed-generation-'+(++generationCount)});
const namespace='learnsth-german-fixed-v1';
const localGuest=makeLocal();
localGuest.deviceStore(namespace).setItem('only-guest','guest grade');
localGuest.adopt('fixed-a',{});
const localA=makeLocal();
assert.deepEqual(localA.deviceStore(namespace).keys(),[]);
localA.deviceStore(namespace).setItem('only-a','account A grade');
assert.equal(Object.keys(localA.collect()).length,0,'Device attempts are never sent as Cloud learning metadata');
localA.adopt('fixed-a',{});
assert.throws(()=>localA.deviceStore(namespace).getItem('only-a'),/gewechselt/);
const newA=makeLocal();
assert.equal(newA.deviceStore(namespace).getItem('only-a'),'account A grade');
newA.adopt('fixed-b',{});
const localB=makeLocal();
assert.deepEqual(localB.deviceStore(namespace).keys(),[]);
localB.leave();
assert.equal(makeLocal().deviceStore(namespace).getItem('only-guest'),'guest grade');
console.log('PASS Fixed attempts are isolated by account and device, survive same-account generations and stay out of Cloud exports.');
async function cloudIntegration(){
 const {compileDesign}=require('./build-design.cjs'),{createApp}=require('./dom-harness.cjs'),{html}=await compileDesign(),values=new Map();let app;
 const stack=[null];let cursor=0;const history={get state(){return stack[cursor];},replaceState(s){stack[cursor]=structuredClone(s);},pushState(s){stack.splice(cursor+1);stack.push(structuredClone(s));cursor++;},go(delta){const next=cursor+delta;if(next<0||next>=stack.length)return;cursor=next;app.dispatchWindow('popstate',{state:stack[cursor]});},back(){this.go(-1);},forward(){this.go(1);}};
 app=createApp(html,values,'browser',{configureStorage(_raw,ctx,win){win.history=history;ctx.navigator.onLine=false;}});
 app.ctx.spellingEventKey=key;app.ctx.spellingValidRaw=raw;app.ctx.spellingInvalidRaw=JSON.stringify({...event,found:999});
 app.run('cloudValidate({[spellingEventKey]:spellingValidRaw})');
 assert.throws(()=>app.run('cloudValidate({[spellingEventKey]:spellingInvalidRaw})'),'The real Cloud boundary validates new learning metadata, not just JSON syntax');
 console.log('PASS Actual Cloud controller validates spelling event types before accepting a workspace. No network used.');
 app.run('Math.random=()=>0.5;chooseLearningMode(groups[0].entries.slice(0,3));startModeSession("write");typedAnswer.value="Englischentwurf";saveProgress();openLearningScreen(subjectScreen)');const old=app.run('JSON.stringify(resumableExercise)');
 await app.get('mathSubjectButton').click();await app.get('mathTasksButton').click();await app.get('mentalArithmeticButton').click();await app.get('mathModeChoices').querySelector('[data-math-mode="integer"]').click();await app.get('mathSettingsForm').dispatch('submit');await app.get('mathDifficultyChoices').querySelector('[data-math-difficulty="easy"]').click();if(!app.get('mathHelpDialog').hidden)await app.get('mathHelpContinue').click();assert.equal(app.run('currentScreen.id'),'mathPracticeScreen');app.get('mathAnswer').value='123';await app.get('mathAnswer').dispatch('input');await app.get('homeButton').click();
 await app.get('germanSubjectButton').click();assert.equal(app.run('currentScreen.id'),'germanScreen','Deutsch is an available subject');assert.ok(!app.get('germanSubjectButton').querySelector('.availability-tag'));
 await app.get('germanSpellingButton').click();await app.get('spellingCommaTheoryButton').click();assert.equal(app.run('currentScreen.id'),'commaTheoryScreen');assert.equal(app.get('commaTheoryBody').querySelectorAll('article').length,5);
 await app.get('commaTheoryTasksButton').click();assert.equal(app.run('currentScreen.id'),'spellingSettingsScreen');assert.ok(app.get('spellingBothOption'),'Both real task kinds can now be selected');assert.equal(app.get('spellingCommaOption').getAttribute('aria-pressed'),'true');await app.get('backButton').click();assert.equal(app.run('currentScreen.id'),'commaTheoryScreen');history.forward();
 await app.get('spellingStartButton').click();const session=()=>app.run('spellingController.session()'),current=()=>session().questions[session().index],buttons=()=>app.get('spellingText').querySelectorAll('button'),button=id=>buttons().find(item=>item.dataset.position===id);
 assert.equal(app.run('currentScreen.id'),'spellingPracticeScreen');const firstText=current(),bad=firstText.positions.find(position=>!firstText.targets.some(target=>target.id===position.id));
 assert.equal(buttons().length,firstText.positions.length);assert.ok(buttons().every(item=>item.dataset.tone==='neutral'));await button(bad.id).click();await button(bad.id).click();assert.equal(session().decisions.wrong.length,0);await button(bad.id).click();assert.equal(session().decisions.wrong.length,1);assert.equal(button(bad.id).dataset.tone,'selected');assert.equal(app.get('spellingDecision').textContent,'');
 await button(firstText.targets[0].id).click();assert.equal(button(firstText.targets[0].id).textContent,',');const before=JSON.stringify(session());await app.get('homeButton').click();assert.ok(app.get('homeResumeDescription').textContent.includes('Deutsch'));await app.get('germanSubjectButton').click();await app.get('germanResumeButton').click();assert.equal(JSON.stringify(session()),before);
 await app.get('homeButton').click();await app.get('mathSubjectButton').click();await app.get('mathResumeButton').click();assert.equal(app.run('currentScreen.id'),'mathPracticeScreen');assert.equal(app.get('mathAnswer').value,'123','A German round does not replace the mathematics draft');await app.get('homeButton').click();await app.get('germanSubjectButton').click();await app.get('germanResumeButton').click();assert.equal(JSON.stringify(session()),before);
 app.run('cloudUser={uid:"foreign-spelling-user"};openLearningScreen(document.getElementById("spellingPracticeScreen"))');assert.equal(session(),null);assert.equal(app.run('currentScreen.id'),'spellingSettingsScreen');assert.equal(app.run('spellingController.statistics().unavailable'),true);app.run('cloudUser=null');assert.equal(JSON.stringify(session()),before);await app.get('homeButton').click();await app.get('germanSubjectButton').click();await app.get('germanResumeButton').click();
 await app.get('spellingFinishButton').click();assert.equal(session().incorrect,1);assert.ok(app.get('spellingFeedback').querySelector('.verdict-symbol'));const count=()=>[...values.keys()].filter(key=>key.startsWith(codec.prefix)).length;assert.equal(count(),1);await app.get('spellingFinishButton').click();assert.equal(count(),1);await app.get('spellingNextButton').click();
 for(let steps=0;!session().done;steps++){assert.ok(steps<6);for(const target of current().targets)await button(target.id).click();await app.get('spellingFinishButton').click();await app.get('spellingNextButton').click();}
 assert.equal(app.run('currentScreen.id'),'spellingResultScreen');assert.equal(session().correct,5);assert.equal(session().incorrect,1);assert.equal(count(),6);await app.get('spellingWrongButton').click();assert.deepEqual(plain(session().questions.map(item=>item.id)),[firstText.id]);
 for(const target of current().targets)await button(target.id).click();await app.get('spellingFinishButton').click();await app.get('spellingNextButton').click();assert.equal(app.run('spellingController.statistics().total'),7);assert.equal(app.run('JSON.stringify(resumableExercise)'),old);
 await app.get('homeButton').click();await app.get('englishSubjectButton').click();await app.get('englishResumeButton').click();assert.equal(app.get('typedAnswer').value,'Englischentwurf');
 const reload=createApp(html,values);assert.equal(reload.run('spellingController.statistics().total'),7);assert.equal(reload.run('spellingController.statistics().correct'),6);reload.run('setThemeMode("dark");applyAccent("blue")');await reload.get('germanSubjectButton').click();assert.equal(reload.run('currentScreen.id'),'germanScreen');
 const blocked=createApp(html,new Map(),'standalone',{configureStorage(raw,ctx){ctx.navigator.onLine=false;raw.getItem=()=>{throw Error('blocked');};raw.setItem=()=>{throw Error('quota');};}});await blocked.get('germanSubjectButton').click();await blocked.get('germanSpellingButton').click();await blocked.get('spellingTasksButton').click();await blocked.get('spellingStartButton').click();assert.equal(blocked.run('currentScreen.id'),'spellingPracticeScreen');
 let storageFull=true;const quota=createApp(html,new Map(),'browser',{configureStorage(raw){const put=raw.setItem.bind(raw);raw.setItem=(key,value)=>{if(storageFull&&key.startsWith(codec.prefix))throw Error('quota');put(key,value);};}});await quota.get('germanSubjectButton').click();await quota.get('germanSpellingButton').click();await quota.get('spellingTasksButton').click();await quota.get('spellingStartButton').click();
 const quotaTask=quota.run('spellingController.session().questions[0]');for(const target of quotaTask.targets)await quota.get('spellingText').querySelectorAll('button').find(button=>button.dataset.position===target.id).click();await quota.get('spellingFinishButton').click();assert.equal(quota.run('spellingController.statistics().pending'),true);assert.ok(quota.get('spellingLiveSaveStatus')?.textContent.includes('gespeichert'),'The active exercise visibly explains an uncommitted result');storageFull=false;quota.run('spellingController.flushProgress()');assert.equal(quota.run('spellingController.statistics().pending'),false);
 console.log('PASS German comma UI: precise selections, rules, explicit grading, saved statistics, independent resume, account refusal, history, dark mode and offline temporary storage. UI APIs simulated.');
 const JSZip=require('./build-dependencies.cjs').loadTool('jszip'),archive=await JSZip.loadAsync(fs.readFileSync('outputs/sicherung-nach-lernerweiterung-gate09-20261102.zip'));
 const oldCatalog=vm.runInNewContext((await archive.file('work/v30/app/spelling-catalog.js').async('string'))+'\ncreateSpellingCatalog()');assert.deepEqual(plain(catalog.texts.filter(item=>item.kind==='comma')),plain(oldCatalog.texts),'Every released comma ID, token, position and solution stays identical');
 app.run('openLearningScreen(subjectScreen)');await app.get('germanSubjectButton').click();await app.get('germanSpellingButton').click();await app.get('spellingCaseTheoryButton').click();assert.equal(app.run('currentScreen.id'),'caseTheoryScreen');assert.equal(app.get('caseTheoryBody').querySelectorAll('article').length,14);
 await app.get('caseTheoryTasksButton').click();assert.equal(app.get('spellingCaseOption').getAttribute('aria-pressed'),'true');assert.equal(app.get('spellingDifficultyGroup').hidden,false);await app.get('backButton').click();assert.equal(app.run('currentScreen.id'),'caseTheoryScreen');history.forward();
 await app.get('spellingDifficultyChoices').querySelector('[data-spelling-level="hard"]').click();await app.get('spellingStartButton').click();assert.ok(session().questions.every(item=>item.kind==='case'&&item.level==='hard'));assert.equal(app.get('spellingPracticeTitle').textContent,'Groß und klein');assert.ok(app.get('spellingTaskInstruction').textContent.includes('Wörter'));
 const caseTask=current(),caseBad=caseTask.positions.find(position=>!caseTask.targets.some(target=>target.id===position.id));assert.ok(buttons().every(item=>item.textContent===item.textContent.toLowerCase()&&item.dataset.tone==='neutral'));await button(caseBad.id).click();await button(caseBad.id).click();assert.equal(session().decisions.wrong.length,0);await button(caseBad.id).click();assert.equal(session().decisions.wrong.length,1);assert.equal(app.get('spellingDecision').textContent,'');assert.equal(button(caseBad.id).dataset.tone,'selected');assert.equal(button(caseBad.id).textContent.includes('×'),false);await button(caseTask.targets[0].id).click();assert.equal(button(caseTask.targets[0].id).textContent,caseTask.targets[0].expected);
 const caseDraft=JSON.stringify(session());await app.get('homeButton').click();await app.get('germanSubjectButton').click();assert.ok(app.get('germanResumeDescription').textContent.includes('Groß'));await app.get('germanResumeButton').click();assert.equal(JSON.stringify(session()),caseDraft);await app.get('spellingFinishButton').click();assert.equal(session().incorrect,1);await app.get('spellingNextButton').click();
 for(let steps=0;!session().done;steps++){assert.ok(steps<6);for(const target of current().targets)await button(target.id).click();await app.get('spellingFinishButton').click();await app.get('spellingNextButton').click();}
 assert.equal(session().correct,5);assert.equal(app.run('spellingController.statistics().byKind.case.total'),6);assert.ok(app.get('spellingResultByKind').textContent.includes('Groß'));await app.get('spellingWrongButton').click();assert.deepEqual(plain(session().questions.map(item=>item.id)),[caseTask.id]);
 await app.get('backButton').click();await app.get('spellingBothOption').click();await app.get('spellingStartButton').click();assert.equal(session().questions.filter(item=>item.kind==='case').length,3);const seen=[];
 for(let steps=0;!session().done;steps++){assert.ok(steps<6);seen.push(current().kind);assert.ok(app.get('spellingTaskInstruction').textContent.includes(current().kind==='case'?'Wörter':'Kommas'));for(const target of current().targets)await button(target.id).click();await app.get('spellingFinishButton').click();await app.get('spellingNextButton').click();}
 assert.ok(seen.every((type,index)=>!index||type!==seen[index-1]));assert.equal(session().correct,6);assert.equal(app.run('JSON.stringify(resumableExercise)'),old);const caseReload=createApp(html,values);assert.equal(caseReload.run('spellingController.statistics().byKind.case.total'),9);assert.equal(caseReload.run('spellingController.statistics().byKind.comma.total'),10);
 console.log('PASS Capitalization UI: theory/context history, hard texts, safe word selection, symbols, separate saved statistics, exact errors, independent resume and alternating mixed rounds.');
 await app.get('homeButton').click();
 await app.get('germanSubjectButton').click();
 await app.get('germanSpellingButton').click();
 await app.get('spellingTasksButton').click();
 await app.get('spellingCaseOption').click();
 assert.ok(app.get('spellingModeChoice'), 'Capitalization offers a choice between random and fixed exercises');
 assert.equal(app.get('spellingRandomMode').checked,true);
 app.get('spellingFixedMode').checked=true;
 await app.get('spellingFixedMode').dispatch('change');
 assert.equal(app.get('spellingFixedPanel').hidden,false);
 const stages=app.get('spellingFixedStages').querySelectorAll('button');
 assert.equal(stages.length,6);
 assert.deepEqual(plain(catalog.fixedStages.map(stage=>stage.textIds.length)),[2,3,3,3,4,5]);
 for(const stage of catalog.fixedStages){
   assert.deepEqual(plain(rules.start(rules.fixedQuestions(stage)).questions.map(task=>task.id)),plain(stage.textIds));
 }
 assert.equal(new Set(catalog.fixedStages.flatMap(stage=>stage.textIds)).size,18);
 await app.get('spellingFixedTheoryButton').click();
 assert.equal(app.run('currentScreen.id'),'caseTheoryScreen');
 await app.get('backButton').click();
 assert.equal(app.run('currentScreen.id'),'spellingSettingsScreen');
 assert.equal(app.get('spellingFixedMode').checked,true);
 history.forward();
 assert.equal(app.run('currentScreen.id'),'caseTheoryScreen');
 history.back();
 assert.equal(app.get('spellingFixedMode').checked,true);
 await stages[0].click();
 assert.equal(app.run('currentScreen.id'),'spellingPracticeScreen');
 const fixedIds=plain(session().questions.map(task=>task.id));
 assert.deepEqual(fixedIds,['case-easy-01-v1','case-easy-06-v1']);
 const segmentTones=id=>app.get(id).querySelectorAll('span').map(node=>node.dataset.tone);
 assert.deepEqual(segmentTones('spellingFixedProgress'),['pending','pending']);
 for(const target of current().targets)await button(target.id).click();
 await app.get('practiceExplanationButton').click();
 assert.equal(app.run('currentScreen.id'),'practiceExplanationScreen');
 await app.get('backButton').click();
 assert.equal(app.run('currentScreen.id'),'spellingPracticeScreen');
 assert.equal(session().decisions.found.length,current().targets.length);
 assert.deepEqual(segmentTones('spellingFixedProgress'),['pending','pending']);
 await app.get('spellingFinishButton').click();
 assert.deepEqual(segmentTones('spellingFixedProgress'),['correct','pending']);
 await app.get('spellingNextButton').click();
 await app.get('spellingFinishButton').click();
 assert.deepEqual(segmentTones('spellingFixedProgress'),['correct','incorrect']);
 await app.get('spellingNextButton').click();
 assert.equal(app.run('currentScreen.id'),'spellingResultScreen');
 assert.deepEqual(segmentTones('spellingFixedResultProgress'),['correct','incorrect']);
 assert.equal(app.get('spellingResultSummary').textContent,'1 von 2 Texten fehlerfrei');
 await app.get('spellingWrongButton').click();
 assert.deepEqual(plain(session().questions.map(task=>task.id)),[fixedIds[1]]);
 await app.get('backButton').click();
 assert.equal(app.get('spellingFixedPanel').hidden,false);
 const stageList=()=>app.get('spellingFixedStages');
 const stageRows=()=>stageList().querySelectorAll('[data-fixed-stage]');
 assert.match(stageRows()[0].textContent,/Bestes Ergebnis · 1 von 2 richtig/);
 assert.match(stageList().querySelector('summary').textContent,/\(1\)/);
 await stageRows()[0].click();
 assert.deepEqual(plain(session().questions.map(task=>task.id)),fixedIds);
 for(let index=0;index<2;index++){
   for(const target of current().targets)await button(target.id).click();
   await app.get('spellingFinishButton').click();
   await app.get('spellingNextButton').click();
 }
 await app.get('backButton').click();
 assert.match(stageRows()[0].textContent,/Bestes Ergebnis · 2 von 2 richtig/);
 assert.match(stageList().querySelector('summary').textContent,/\(2\)/);
 assert.ok(stageList().querySelector('.german-fixed-attempts').textContent.includes('1 von 2 richtig'));
 const loadedHistory=createApp(html,values);
 await loadedHistory.get('germanSubjectButton').click();
 await loadedHistory.get('germanTasksHubButton').click();
 const fixedChoice=loadedHistory.get('germanTasksHubScreen').querySelector('[value="fixed"]');
 fixedChoice.checked=true;await fixedChoice.dispatch('change');
 await loadedHistory.get('germanFixedSpellingButton').click();
 assert.match(loadedHistory.get('spellingFixedStages').querySelector('[data-fixed-stage]').textContent,/2 von 2 richtig/);
 await app.get('homeButton').click();
 await app.get('germanSubjectButton').click();
 await app.get('germanSpellingButton').click();
 await app.get('spellingTasksButton').click();
 assert.equal(app.get('spellingRandomMode').checked,true);
 console.log('PASS Fixed spelling: six stages, explanation return, live grading, best score, separate prior attempts and reload.');
}
cloudIntegration().catch(error=>{console.error(error);process.exitCode=1;});
