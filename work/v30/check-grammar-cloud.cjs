"use strict";
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const catalog=vm.runInNewContext(fs.readFileSync('work/v30/app/grammar-catalog.js','utf8')+';createGrammarCatalog()');
const rules=vm.runInNewContext(fs.readFileSync('work/v30/app/grammar-cloud-rules.js','utf8')+';createGrammarCloudRules')(catalog);
const prefix='learnsth-grammar-attempt-v1:',selection='learnsth-grammar-selection-v1';
const attempt={version:1,id:'writer-1',time:1000,tense:'present-simple',mode:'recognize',correct:true};
let count=0;function check(name,fn){fn();count++;console.log('PASS '+name);}
check('Immutable grammar events retain their real ID and valid tense/mode/correct fields',()=>{
 const raw=JSON.stringify(attempt),value=rules.read(prefix+attempt.id,raw);assert.equal(value.id,attempt.id);assert.equal(value.correct,true);assert.equal(value.tense,'present-simple');assert.equal(raw,JSON.stringify(attempt));
});
check('Malformed, oversized, extra-token, wrong-ID and unknown lesson data are rejected',()=>{
 for(const changed of [{id:'other'},{time:-1},{time:1.5},{mode:'execute'},{tense:'invented-lesson'},{correct:'true'},{accessToken:'synthetic-forbidden-field'}])assert.throws(()=>rules.read(prefix+attempt.id,JSON.stringify({...attempt,...changed})));
 assert.throws(()=>rules.read(prefix+attempt.id,'{broken'));assert.throws(()=>rules.read(prefix+attempt.id,' '.repeat(3000)));
});
check('A canonical selection has only known unique lessons and no timestamp-based conflict decision',()=>{
 const value=rules.read(selection,JSON.stringify({version:1,selected:['present-simple','past-simple']}));assert.equal(value.selected.length,2);
 for(const selected of [['invented-lesson'],['present-simple','present-simple']])assert.throws(()=>rules.read(selection,JSON.stringify({version:1,selected})));
 assert.throws(()=>rules.read(selection,JSON.stringify({version:1,selected:[],time:999999999})));assert.throws(()=>rules.read('foreign-key','{}'));
});
check('Only the matching legacy account event maps to a UID-free Cloud key; guest and foreign account stay local',()=>{
 assert.equal(rules.fromLegacyKey('learnsth-grammar-v1:account-userA:attempt:writer-1','userA'),prefix+'writer-1');
 assert.equal(rules.fromLegacyKey('learnsth-grammar-v1:account-userB:attempt:writer-1','userA'),null);
 assert.equal(rules.fromLegacyKey('learnsth-grammar-v1:guest:attempt:writer-1','userA'),null);
 assert.equal(rules.fromLegacyKey('learnsth-grammar-v1:account-userA:prefs:writer','userA'),null);
});
console.log('PASS '+count+' grammar Cloud record checks; migration/adapter integration remains separate.');
const createBridge=vm.runInNewContext(fs.readFileSync('work/v30/app/grammar-cloud.js','utf8')+';createGrammarCloudBridge');
const workspace=require('./cloud-workspace.js');
const rawPrefix=uid=>'learnsth-grammar-v1:'+(uid?'account-'+uid:'guest')+':';
const rawEvent=(uid,id)=>rawPrefix(uid)+'attempt:'+id;
function setup(raw=workspace.memory({}),storage=workspace.memory({})){
 let uid='userA',stale=false;const backups=[];
 const bridge=createBridge({raw,storage,rules,uid:()=>uid,guard:()=>{if(stale)throw Error('stale generation');},backup:(label,data)=>backups.push({label,data})});
 return{raw,storage,bridge,backups,account:value=>uid=value,stale:value=>stale=value};
}
check('Legacy account events migrate additively once; guest and foreign records are untouched',()=>{
 const s=setup();for(const uid of ['userA','userB',null])s.raw.setItem(rawEvent(uid,attempt.id),JSON.stringify(attempt));const before=JSON.stringify(Array.from({length:s.raw.length},(_,i)=>[s.raw.key(i),s.raw.getItem(s.raw.key(i))]));
 s.bridge.flush();assert.equal(s.storage.getItem(prefix+attempt.id),JSON.stringify(attempt));assert.equal(s.storage.length,1);s.bridge.flush();assert.equal(s.storage.length,1);
 assert.equal(JSON.stringify(Array.from({length:s.raw.length},(_,i)=>[s.raw.key(i),s.raw.getItem(s.raw.key(i))])),before);
 s.account('userB');assert.equal(s.bridge.storage.getItem(rawEvent('userA',attempt.id)),null);s.stale(true);assert.throws(()=>s.bridge.flush());
});
check('Cloud-only attempts project into the current legacy reader without duplicating IDs or raw history',()=>{
 const s=setup();s.storage.setItem(prefix+attempt.id,JSON.stringify(attempt));s.bridge.flush();assert.equal(s.bridge.storage.length,1);assert.equal(s.bridge.storage.key(0),rawEvent('userA',attempt.id));assert.equal(s.bridge.storage.getItem(rawEvent('userA',attempt.id)),JSON.stringify(attempt));assert.equal(s.raw.length,0);
 s.raw.setItem(rawEvent('userA',attempt.id),JSON.stringify(attempt));s.bridge.flush();assert.equal(s.bridge.storage.length,1);
});
check('A failed second local write retains the original event for idempotent retry after reload',()=>{
 const s=setup(),write=s.storage.setItem;s.storage.setItem=()=>{throw Error('Quota');};
 assert.throws(()=>s.bridge.storage.setItem(rawEvent('userA',attempt.id),JSON.stringify(attempt)));assert.equal(s.raw.getItem(rawEvent('userA',attempt.id)),JSON.stringify(attempt));
 s.storage.setItem=write;const reopened=setup(s.raw,s.storage);reopened.bridge.flush();assert.equal(s.storage.getItem(prefix+attempt.id),JSON.stringify(attempt));
});
check('Immutable ID conflicts preserve both originals, create a recovery backup and block upload',()=>{
 const s=setup(),other=JSON.stringify({...attempt,correct:false});s.raw.setItem(rawEvent('userA',attempt.id),JSON.stringify(attempt));s.storage.setItem(prefix+attempt.id,other);
 assert.throws(()=>s.bridge.flush());assert.equal(s.storage.getItem(prefix+attempt.id),other);assert.equal(s.raw.getItem(rawEvent('userA',attempt.id)),JSON.stringify(attempt));assert.ok(s.backups.length>0);
});
check('Explicit selection has a durable local transfer marker and survives a failed Cloud-workspace write',()=>{
 const s=setup(),key=rawPrefix('userA')+'prefs:writer',write=s.storage.setItem;
 s.storage.setItem=()=>{throw Error('Quota');};assert.throws(()=>s.bridge.storage.setItem(key,JSON.stringify({version:1,time:2000,selected:['past-simple']})));
 assert.equal(s.bridge.selection().join(','),'past-simple');assert.equal(s.raw.getItem(key),JSON.stringify({version:1,time:2000,selected:['past-simple']}));
 s.storage.setItem=write;const reopened=setup(s.raw,s.storage);reopened.bridge.flush();assert.equal(reopened.bridge.selection().join(','),'past-simple');assert.equal(s.raw.getItem(key),JSON.stringify({version:1,time:2000,selected:['past-simple']}));
});
check('A stale preference retry cannot replace a later explicit selection from another tab',()=>{
 const raw=workspace.memory({}),storage=workspace.memory({}),a=setup(raw,storage),b=setup(raw,storage),write=storage.setItem;
 storage.setItem=()=>{throw Error('temporary write');};const first=JSON.stringify({version:1,time:999999,selected:['present-simple']});
 assert.throws(()=>a.bridge.storage.setItem(rawPrefix('userA')+'prefs:a',first));storage.setItem=write;
 b.bridge.storage.setItem(rawPrefix('userA')+'prefs:b',JSON.stringify({version:1,time:1,selected:['past-simple']}));
 a.bridge.storage.setItem(rawPrefix('userA')+'prefs:a',first);assert.equal(a.bridge.selection().join(','),'past-simple');
 assert.equal(raw.getItem(rawPrefix('userA')+'prefs:a'),first,'Superseded history is preserved');
});
check('Malformed legacy data stays present and is never copied to Cloud',()=>{
 const s=setup(),key=rawEvent('userA','broken');s.raw.setItem(key,'bad JSON');s.bridge.flush();assert.equal(s.raw.getItem(key),'bad JSON');assert.equal(s.storage.length,0);assert.equal(s.bridge.status().damaged,true);
});
check('Guest export is read-only and only available in the guest workspace for explicit first-account adoption',()=>{
 const s=setup();s.raw.setItem(rawEvent(null,attempt.id),JSON.stringify(attempt));assert.equal(Object.keys(s.bridge.guestData()).length,0);
 s.account(null);const exported=s.bridge.guestData();assert.equal(exported[prefix+attempt.id],JSON.stringify(attempt));assert.equal(s.storage.length,0);assert.equal(s.raw.length,1);
});
check('Workspace permits only normalized grammar records, never raw guest or foreign-account keys',()=>{
 assert.equal(workspace.allowed(prefix+attempt.id),true);assert.equal(workspace.allowed(selection),true);
 assert.equal(workspace.allowed(rawEvent('userA',attempt.id)),false);assert.equal(workspace.allowed(rawEvent(null,attempt.id)),false);
 assert.throws(()=>workspace.validate({[prefix+attempt.id]:'broken JSON'}));
});
const merge=require('./cloud-merge.js');
check('Two devices union immutable attempts once and local pending selection wins regardless of clocks',()=>{
 const base={[selection]:JSON.stringify({version:1,selected:[]})},first={[prefix+attempt.id]:JSON.stringify(attempt),[selection]:JSON.stringify({version:1,selected:['past-simple']})},second={[prefix+'writer-2']:JSON.stringify({...attempt,id:'writer-2'}),[selection]:JSON.stringify({version:1,selected:['present-simple']})};
 const result=merge.reconcile(first,second,base);assert.deepEqual(result.conflicts,[]);assert.equal(result.data[selection],first[selection]);assert.equal(Object.keys(result.data).length,3);
 const conflict=merge.reconcile(first,{...first,[prefix+attempt.id]:JSON.stringify({...attempt,correct:false})},first);
 assert.ok(conflict.conflicts.includes(prefix+attempt.id),'Even a remote-only identity change must refuse overwrite');
});
check('The existing progress reader includes remote attempts once and canonical selection beats obsolete legacy clocks',()=>{
 const s=setup();s.raw.setItem(rawPrefix('userA')+'prefs:old',JSON.stringify({version:1,time:9999999,selected:['present-simple']}));
 s.storage.setItem(prefix+attempt.id,JSON.stringify(attempt));s.storage.setItem(selection,JSON.stringify({version:1,selected:['past-simple']}));
 const factory=vm.runInNewContext(fs.readFileSync('work/v30/app/grammar-progress.js','utf8')+';createGrammarProgress');
 const p=factory(catalog,{storage:s.bridge.storage,account:()=> 'account-userA',guard:()=>{},uuid:()=> 'new-writer',now:()=>1,temporary:()=>false,beforeRead:()=>s.bridge.flush(),selection:()=>s.bridge.selection(),status:()=>s.bridge.status()});
 assert.equal(p.read().total,1);assert.equal(p.read().selected.join(','),'past-simple');p.select(['future-simple']);assert.equal(p.read().selected.join(','),'future-simple');
 s.storage.setItem(prefix+'remote-2',JSON.stringify({...attempt,id:'remote-2'}));assert.equal(p.read().total,2,'Reads refresh after another device/tab adds data');
});
console.log('PASS '+count+' grammar Cloud rule/bridge checks; no real accounts or browser data.');
