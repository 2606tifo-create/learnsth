'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),Adapter=require('./browser-storage.js'),workspace=require('./cloud-workspace.js'),{createApp}=require('./dom-harness.cjs'),assembly=require('./build-assembly.cjs');
const html=assembly.renderApplication(assembly.loadSources(process.cwd()),{css:fs.readFileSync('work/v30/design.compiled.css','utf8'),motion:fs.readFileSync('work/v30/motion.bundle.js','utf8'),version:assembly.readVersion(process.cwd())});
let count=0;async function check(name,fn){await fn();console.log('PASS '+name);count++;}
function fixture({stored=new Map(),session=workspace.memory({}),name='QuotaExceededError',key=null}={}){
 let blocked=false,auth=0,heads=0,readFailure=false;const app=createApp(html,stored,'browser',{configureStorage(raw,ctx,win){
  win.sessionStorage=session;const write=raw.setItem.bind(raw);raw.setItem=(k,v)=>{if(blocked&&(!key||key===k))throw Object.assign(Error('synthetic storage failure'),{name});write(k,v);};
  ctx.mockLogin={login:async()=>{auth++;}};
  const read=raw.getItem.bind(raw);raw.getItem=k=>{if(readFailure&&k.endsWith(':generation'))throw Object.assign(Error('synthetic read denied'),{name:'SecurityError'});return read(k);};ctx.armStorageReadFailure=()=>{readFailure=true;};ctx.mockEngine={readHead:async()=>{heads++;return null;},pull:async()=>null};
  ctx.armSessionReadFailure=()=>{session.getItem=()=>{throw Object.assign(Error('synthetic session denied'),{name:'SecurityError'});};};
 }});app.run('cloudSDK=mockLogin');return {app,stored,block:yes=>{blocked=yes;},auth:()=>auth,heads:()=>heads};
}
async function run(){
 await check('Storage problems stay in Settings without displacing lessons or bypassing failed saves',async()=>{
  const f=fixture({stored:new Map([['vokabelkarten-theme-v1','light']]),key:'vokabelkarten-theme-v1'}),notice=f.app.get('browserStorageNotice');
  f.block(true);f.app.run('setThemeMode("dark",true)');
  assert.equal(notice.closest('#settingsScreen')?.id,'settingsScreen','The storage notice belongs inside Settings, never above the lesson');
  const visible=node=>{for(let n=node;n;n=n.parentElement)if(n.hidden)return false;return true;};
  f.app.run('showScreen(settingsScreen)');assert.equal(visible(notice),true);assert.ok(notice.textContent.length<150,'Settings status stays compact');
  f.app.run('chooseLearningMode(groups[0].entries.slice(0,2));startModeSession("cards")');assert.equal(visible(notice),false);assert.equal(f.app.run('browserStorage.hasWriteFailures()'),true);
  f.app.run('showScreen(settingsScreen)');assert.equal(visible(notice),true);await f.app.run('cloudLogin()');assert.equal(f.auth(),0);assert.equal(f.stored.get('vokabelkarten-theme-v1'),'light');
  f.block(false);await f.app.run('cloudLogin()');assert.equal(f.auth(),1);assert.equal(notice.hidden,true);
 });
 for(const [name,kind,text]of [['QuotaExceededError','quota',/Speicher.*voll/],['SecurityError','blocked',/Speichern.*blockiert/],['OtherError','unknown',/noch nicht gespeichert/]])await check(name+' before Google preserves saved data and can retry after storage recovers',async()=>{
  const f=fixture({name});f.block(true);const old=[...f.stored];f.app.run("pendingUsage.set('2026-11-11',1000)");await f.app.run('cloudLogin()');assert.equal(f.auth(),0);assert.deepEqual([...f.stored],old);assert.match(f.app.get('cloudStatus').textContent,/Lokales Speichern/);assert.match(f.app.get('browserStorageNotice').textContent,text);assert.ok(f.app.run('browserStorage.state().failureKinds').includes(kind));
  f.block(false);await f.app.run('cloudLogin()');assert.equal(f.auth(),1,'Google starts only after real pending writes succeed');assert.equal(f.app.run('browserStorage.hasWriteFailures()'),false);
 });
 await check('A failed appearance setting is retried before Google without reopening its settings',async()=>{
  const f=fixture({stored:new Map([['vokabelkarten-theme-v1','light']]),key:'vokabelkarten-theme-v1'});f.block(true);f.app.run('setThemeMode("dark",true)');assert.equal(f.stored.get('vokabelkarten-theme-v1'),'light');assert.equal(f.app.run('browserStorage.hasWriteFailures()'),true);
  f.block(false);await f.app.run('cloudLogin()');assert.equal(f.stored.get('vokabelkarten-theme-v1'),'dark','Accepted in-page choice must actually be saved');assert.equal(f.auth(),1);assert.equal(f.app.get('themeStatus').textContent,'','Successful retry must also repair the stale temporary-setting message');
 });
 await check('A newer preference from another tab is never overwritten by an automatic retry',async()=>{
  const f=fixture({stored:new Map([['vokabelkarten-accent','blue']]),key:'vokabelkarten-accent'});f.block(true);f.app.run('applyAccent("orange",true)');f.block(false);f.stored.set('vokabelkarten-accent','white');await f.app.run('cloudLogin()');assert.equal(f.auth(),0);assert.equal(f.stored.get('vokabelkarten-accent'),'white');assert.equal(f.app.run('browserStorage.hasWriteFailures()'),true);
 });
 await check('An identical already-saved preference from another tab is accepted without changing its bytes',async()=>{
  const f=fixture({stored:new Map([['vokabelkarten-theme-v1','light']]),key:'vokabelkarten-theme-v1'});f.block(true);f.app.run('setThemeMode("dark",true)');f.block(false);f.stored.set('vokabelkarten-theme-v1','dark');await f.app.run('cloudLogin()');assert.equal(f.stored.get('vokabelkarten-theme-v1'),'dark');assert.equal(f.auth(),1);assert.equal(f.app.run('browserStorage.hasWriteFailures()'),false);
 });
 await check('A failed dismissed-welcome marker cannot permanently block Google after storage recovers',async()=>{
  const key=workspace.prefix+'welcome-seen',f=fixture({key});f.app.run('rawAppStorage.getItem('+JSON.stringify(key)+')');f.block(true);assert.throws(()=>f.app.run('rawAppStorage.setItem('+JSON.stringify(key)+',"1")'));f.block(false);await f.app.run('cloudLogin()');assert.equal(f.stored.get(key),'1');assert.equal(f.auth(),1);
 });
 await check('Unrelated failed records cannot be replayed or hidden to start Google',async()=>{
  const f=fixture({key:'foreign-record'});f.block(true);assert.throws(()=>f.app.run('rawAppStorage.setItem("foreign-record","draft")'));f.block(false);await f.app.run('cloudLogin()');assert.equal(f.auth(),0);assert.equal(f.stored.has('foreign-record'),false);
 });
 await check('Changing account generation prevents retries and authentication while old originals stay intact',async()=>{
  const raw=workspace.memory({}),session=workspace.memory({}),seed=workspace.create(raw,session);seed.adopt('synthetic-A',{'vokabelkarten-theme-v1':'light'},null);const stored=new Map(Array.from({length:raw.length},(_,i)=>[raw.key(i),raw.getItem(raw.key(i))]));const prefix=workspace.prefix+'account:synthetic-A:',f=fixture({stored,session,key:prefix+'data:'+raw.getItem(prefix+'generation')+':vokabelkarten-theme-v1'});
  f.block(true);f.app.run('setThemeMode("dark",true)');f.block(false);stored.set(prefix+'generation','new-generation');const before=[...stored];await f.app.run('cloudLogin()');assert.equal(f.auth(),0);assert.deepEqual([...stored],before);
 });
 await check('Safe failure categories contain no keys or exception messages and clear on an explicit same-key retry',()=>{
  for(const [name,kind]of [['QuotaExceededError','quota'],['SecurityError','blocked'],['OtherError','unknown']]){const data=new Map([['private-key','original']]);let blocked=true;const native={get length(){return data.size;},key:i=>[...data.keys()][i]??null,getItem:k=>data.get(k)??null,setItem(k,v){if(blocked)throw Object.assign(Error('private exception text'),{name});data.set(k,v);},removeItem:k=>data.delete(k)},a=Adapter.create(()=>native);a.storage.getItem('private-key');assert.throws(()=>a.storage.setItem('private-key','draft'));assert.deepEqual(a.state().failureKinds,[kind]);blocked=false;a.storage.setItem('private-key','draft');assert.deepEqual(a.state().failureKinds,[]);}
 });
 for(const action of process.env.STORAGE_REVIEW_ACTION?[process.env.STORAGE_REVIEW_ACTION]:['login','sync','session'])await check('Read access lost during retry cannot start '+action+' with only temporary-memory changes',async()=>{
  const raw=workspace.memory({}),session=workspace.memory({}),seed=workspace.create(raw,session);seed.adopt('synthetic-A',{'vokabelkarten-theme-v1':'light'},null);const prefix=workspace.prefix+'account:synthetic-A:',theme=prefix+'data:'+raw.getItem(prefix+'generation')+':vokabelkarten-theme-v1',stored=new Map(Array.from({length:raw.length},(_,i)=>[raw.key(i),raw.getItem(raw.key(i))])),f=fixture({stored,session,key:theme});
  f.block(true);f.app.run('setThemeMode("dark",true)');f.block(false);
  f.app.run('var originalStorageRetry=browserStorage.retryFailedWrites;browserStorage.retryFailedWrites=(accept,commit)=>originalStorageRetry(accept,(...args)=>{'+(action==='session'?'armSessionReadFailure();cloudSessionStorage.storage.getItem("synthetic-read");':'armStorageReadFailure();')+'return commit(...args);});');
  if(action==='sync')f.app.run('cloudUser={uid:"synthetic-A",name:"Synthetic"};cloudEngine=mockEngine;cloudDirty=true;navigator.onLine=true;');
  await f.app.run(action==='sync'?'cloudSynchronize(true)':'cloudLogin()');assert.equal(f.app.run(action==='session'?'cloudSessionStorage.isTemporary()':'browserStorage.isTemporary()'),true);assert.equal(stored.get(theme),action==='session'?'dark':'light');assert.equal(f.auth(),0,'No Google call may follow a temporary-only save');assert.equal(f.heads(),0,'No Cloud read/publish may follow a temporary-only save');assert.equal(f.app.run('browserStorage.hasWriteFailures()'),action!=='session','Original failed durable write stays unresolved unless the actual native write succeeded');
 });
 console.log('PASS '+count+' local-storage/login recovery scenarios. All data, Google and storage failures are synthetic; no real account used.');
}run().catch(e=>{console.error(e);process.exitCode=1;});
