'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),ctx=vm.createContext({});
for(const name of ['music-figure','tracing-catalog','tracing-rules'])vm.runInContext(fs.readFileSync('work/v30/app/'+name+'.js','utf8'),ctx);
const file='work/v30/app/tracing-guide-rules.js';assert.ok(fs.existsSync(file),'A fixed-path guide must exist');vm.runInContext(fs.readFileSync(file,'utf8'),ctx);
const guide=vm.runInContext('createTracingGuideRules()',ctx),catalog=vm.runInContext('createTracingCatalog()',ctx),rules=vm.runInContext('createTracingRules(createTracingCatalog())',ctx),plain=v=>JSON.parse(JSON.stringify(v));
let segments=0;
for(const entry of catalog){
 const plan=guide.prepare(entry.strokes),board=[];assert.ok(Object.isFrozen(plan));
 for(let index=0;index<plan.length;index++){
  const track=plan[index],line=[guide.at(track,0)];let progress=0;
  for(let n=4;n<track.length+4;n+=4){const target=Math.min(track.length,n),next=guide.advance(track,progress,guide.at(track,target));assert.ok(next,entry.id);assert.ok(next.distance>=progress&&next.distance-progress<=16.001);progress=next.distance;line.push(next.point);segments++;}
  board.push(line);const restored=guide.resume(plan,board);assert.equal(restored.index,index+1,entry.id+' restores next fixed stroke');
 }
 assert.equal(guide.resume(plan,board).done,true);assert.equal(rules.evaluate(entry.id,board).correct,true);assert.deepEqual(plain(guide.resume(plan,entry.strokes)),plain(guide.resume(plan,board)),'Legacy exact geometry remains usable');
}
const plan=guide.prepare([[[20,20],[220,20]],[[220,40],[20,40]]]),track=plan[0];
assert.equal(guide.advance(track,0,[220,20]),null,'Pointer teleport cannot finish a line');assert.equal(guide.advance(track,0,[25,80]),null,'Outside the channel does not create ink');
const projected=guide.advance(track,0,[28,24]);assert.deepEqual(plain(projected.point),[28,20]);assert.equal(projected.distance,8);
assert.equal(guide.resume(plan,[[[20,20],[28,20]]]).distance,8);assert.deepEqual(plain(guide.resume(plan,[[[1,1],[220,1]]])),plain(guide.resume(plan,[])),'Unrelated legacy ink is preserved without skipping the guide');
for(const bad of [[NaN,20],[20,Infinity],[-1,20],[241,20]])assert.equal(guide.advance(track,0,bad),null);
for(const bad of [null,[],[[[1,1],[1,1]]],[[[1,1],[999,2]]]])assert.throws(()=>guide.prepare(bad));
console.log('PASS '+catalog.length+' fixed templates / '+segments+' bounded advances; exact projected ink, legacy/partial resume, no teleport, no off-path marks, invalid coordinates');
async function ui(){
 const {loadSources,renderApplication}=require('./build-assembly.cjs'),{createApp}=require('./dom-harness.cjs'),path=require('node:path');
 const html=renderApplication(loadSources(process.cwd()),{css:'',motion:'',version:'guide-test',readAsset:f=>fs.readFileSync(path.join('work/v30/assets',f))});
 async function start(id='upper-A'){const app=createApp(html,new Map(),'browser'),get=app.get;await get('abcTraceButton').click();const selected=get('tracingChoiceList').querySelectorAll('input').find(i=>i.value===id);selected.checked=true;await selected.dispatch('change');await get('tracingStartButton').click();return {app,get,svg:()=>get('tracingBoards').querySelector('svg'),session:()=>app.run('tracingController.session()')};}
 const event=(p,id=1)=>({pointerId:id,isPrimary:true,button:0,clientX:p[0]/240*320,clientY:p[1]/240*48}),entry=catalog.find(e=>e.id==='upper-A'),planA=guide.prepare(entry.strokes),first=planA[0];
 const draw=async(f,points,end='pointerup')=>{const svg=f.svg();await svg.dispatch('pointerdown',event(points[0]));for(const p of points.slice(1))await svg.dispatch('pointermove',event(p));await svg.dispatch(end,event(points.at(-1)));};
 let passed=0,failed=0;async function check(name,fn){try{await fn();passed++;console.log('PASS '+name);}catch(e){failed++;console.error('FAIL '+name+': '+e.message);}}
 await check('Off-start and teleport gestures create no freehand marks',async()=>{const f=await start();await draw(f,[[10,10],[20,20]]);assert.equal(f.session().boards[0].length,0);await draw(f,[entry.strokes[0][0],entry.strokes[0].at(-1)]);assert.equal(f.session().boards[0].length,0);});
 await check('A nearby finger projects onto the fixed path and release resumes from that point',async()=>{
  const f=await start(),target=guide.at(first,8);await draw(f,[entry.strokes[0][0],[target[0]+3,target[1]+2]]);const line=f.session().boards[0][0];assert.ok(line?.length>=2);
  for(const [x,y]of line)assert.ok(Math.abs((x-45)*-145-(y-190)*75)<.01,'Stored points lie on the model, not the raw finger');
  const restored=guide.resume(planA,f.session().boards[0]),dot=f.svg().querySelector('.trace-cursor');assert.ok(restored.distance>0);assert.ok(Math.abs(Number(dot.getAttribute('cx'))-restored.point[0])<.01);assert.ok(Number(dot.getAttribute('r'))>=6);
  const original=JSON.stringify(f.session().boards);await f.get('homeButton').click();await f.get('homeResumeButton').click();assert.equal(JSON.stringify(f.session().boards),original);
  await f.svg().dispatch('pointerdown',event(restored.point));await f.svg().dispatch('pointermove',event(guide.at(first,restored.distance+6)));await f.svg().dispatch('pointercancel',event(restored.point));assert.equal(JSON.stringify(f.session().boards),original);
 });
 await check('Keyboard follows the same curve; Escape/blur leave no pending stroke',async()=>{
  const f=await start(),svg=f.svg();await svg.dispatch('keydown',{key:' '});await svg.dispatch('keydown',{key:'ArrowRight'});await svg.dispatch('keydown',{key:'ArrowDown'});await svg.dispatch('keydown',{key:' '});assert.equal(f.session().boards[0].length,1);
  const cursor=guide.resume(planA,f.session().boards[0]);assert.ok(cursor.distance>=7.99&&cursor.distance<=8.01);const before=JSON.stringify(f.session());await f.svg().dispatch('keydown',{key:' '});await f.svg().dispatch('keydown',{key:'ArrowRight'});await f.app.dispatchWindow('blur');await f.svg().dispatch('keydown',{key:' '});await f.svg().dispatch('keydown',{key:'Escape'});assert.equal(JSON.stringify(f.session()),before);
  await f.svg().dispatch('keydown',{key:' '});await f.svg().dispatch('keydown',{key:'ArrowRight'});await f.svg().dispatch('blur');await f.svg().dispatch('keydown',{key:' '});await f.svg().dispatch('keydown',{key:'Escape'});assert.equal(JSON.stringify(f.session()),before,'Tabbing away cancels the uncommitted grip');
 });
 await check('Complete guided paths retain Undo, evaluation and three-board completion',async()=>{
  const f=await start();for(let board=0;board<3;board++)for(const track of planA){const svg=f.get('tracingBoards').querySelectorAll('svg')[board],points=[guide.at(track,0)];for(let d=4;d<track.length+4;d+=4)points.push(guide.at(track,Math.min(track.length,d)));await svg.dispatch('pointerdown',event(points[0]));for(const p of points.slice(1))await svg.dispatch('pointermove',event(p));await svg.dispatch('pointerup',event(points.at(-1)));}
  assert.equal(f.session().finished,true,'Completing the last fixed path advances without Check or Next');assert.equal(f.session().complete,1);assert.equal(f.app.run('currentScreen.id'),'tracingResultScreen');
  const before=JSON.stringify(f.session());await f.get('tracingCheckButton').click();await f.get('tracingNextButton').click();assert.equal(JSON.stringify(f.session()),before,'Old hidden actions cannot count the completed template twice');
 });
 await check('Foreign owner cannot save pending guided movement',async()=>{
  const f=await start(),svg=f.svg(),before=JSON.stringify(f.session());await svg.dispatch('pointerdown',event(entry.strokes[0][0]));await svg.dispatch('pointermove',event(guide.at(first,8)));f.app.run('cloudUser={uid:"foreign-guide"};guardLocalTopicOwner()');await svg.dispatch('pointerup',event(guide.at(first,12)));f.app.run('cloudUser=null');assert.equal(JSON.stringify(f.session()),before);
 });
 await check('Coverage alone cannot skip an unfinished fixed guide through a legacy Check action',async()=>{
  const f=await start();for(let board=0;board<3;board++)for(let index=0;index<planA.length;index++){const track=planA[index],end=board===2&&index===planA.length-1?track.length-1:track.length,points=[guide.at(track,0)];for(let d=4;d<end;d+=4)points.push(guide.at(track,d));points.push(guide.at(track,end));const svg=f.get('tracingBoards').querySelectorAll('svg')[board];await svg.dispatch('pointerdown',event(points[0]));for(const p of points.slice(1))await svg.dispatch('pointermove',event(p));await svg.dispatch('pointerup',event(points.at(-1)));}
  assert.equal(rules.evaluate('upper-A',f.session().boards[2]).correct,true);assert.equal(guide.resume(planA,f.session().boards[2]).done,false);await f.get('tracingCheckButton').click();await f.get('tracingNextButton').click();assert.equal(f.session().checked,false);assert.equal(f.session().finished,false);assert.equal(f.session().complete,0);
 });
 for(const id of ['upper-A','upper-H'])for(const scenario of ['same-grip','resumed-pointer','resumed-keyboard'])await check(id+' finishes a 0.05-unit tail via '+scenario,async()=>{
  const f=await start(id),entry=catalog.find(e=>e.id===id),plan=guide.prepare(entry.strokes),track=plan[0],tail=guide.at(track,track.length-.05),end=guide.at(track,track.length),points=[guide.at(track,0)];
  for(let d=4;d<track.length-.05;d+=4)points.push(guide.at(track,d));points.push(tail);
  if(scenario==='same-grip')await draw(f,[...points,end]);
  else{
   await draw(f,points);assert.equal(guide.resume(plan,f.session().boards[0]).index,0);const before=JSON.stringify(f.session().boards);await f.get('homeButton').click();await f.get('homeResumeButton').click();assert.equal(JSON.stringify(f.session().boards),before);
   if(scenario==='resumed-pointer')await draw(f,[tail,end]);else{await f.svg().dispatch('keydown',{key:' '});await f.svg().dispatch('keydown',{key:'ArrowRight'});await f.svg().dispatch('keydown',{key:' '});}
  }
  const progress=guide.resume(plan,f.session().boards[0]);assert.equal(progress.index,1,'The next fixed stroke must be reachable');assert.ok(Math.abs(Number(f.svg().querySelector('.trace-cursor').getAttribute('cx'))-plan[1].segments[0].a[0])<.01);
 });
 assert.equal(failed,0,failed+' fixed-guide UI scenarios failed');console.log('PASS '+passed+' fixed-guide UI scenarios; no real touch device');
}
ui().catch(e=>{console.error(e);process.exitCode=1;});
