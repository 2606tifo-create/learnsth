"use strict";
const assert=require('node:assert/strict'),merge=require('./cloud-merge.js'),workspace=require('./cloud-workspace.js'),custom=require('../custom/custom-store.js');
const listKey='learnnovas-custom-vocabulary-v1',accent='vokabelkarten-accent',theme='vokabelkarten-theme-v1';
let count=0;
function check(name,fn){fn();count++;console.log('PASS '+name);}
const word=(id,english=id,german='Wort')=>({id:'custom-word-'+id,english,german});
const list=(id,name,entries)=>({id:'custom-list-'+id,name,grade:null,entries});
function encoded(lists,archive=lists.flatMap(l=>l.entries.map(w=>({...w,group:l.name})))){return JSON.stringify({version:1,lists,archive});}
function joined(a,b,old){const result=merge.reconcile(a,b,old);assert.deepEqual(result.conflicts,[]);return result.data;}
function lists(a,b,old){const result=joined({[listKey]:a},{[listKey]:b},{[listKey]:old});const store=custom.create(workspace.memory(result)),state=store.load();assert.equal(state.warning,'');return state;}
check('Unsynchronized local preference wins a simultaneous remote change; unrelated new remote fields survive',()=>{
 const old={[accent]:'orange',[theme]:'light'},local={[accent]:'blue',[theme]:'light'},remote={[accent]:'green',[theme]:'dark'};
 const result=joined(local,remote,old);assert.equal(result[accent],'blue');assert.equal(result[theme],'dark');assert.equal(local[accent],'blue');assert.equal(remote[accent],'green');
});
check('Unchanged local preferences accept remote changes; local removal is retained',()=>{
 assert.equal(joined({[accent]:'orange'},{[accent]:'green'},{[accent]:'orange'})[accent],'green');
 assert.equal(joined({},{[accent]:'green'},{[accent]:'orange'})[accent],undefined);
});
check('Lists created independently on two devices retain stable IDs and both word collections',()=>{
 const old=encoded([]),a=encoded([list('a','A',[word('apple','apple','Apfel')])]),b=encoded([list('b','B',[word('pear','pear','Birne')])]);
 const result=lists(a,b,old);assert.deepEqual(result.lists.map(l=>l.id),['custom-list-a','custom-list-b']);assert.equal(result.archive.length,2);
});
check('Changes to different lists and separate additions inside the same list are merged',()=>{
 const x=word('apple','apple','Apfel'),y=word('pear','pear','Birne'),z=word('house','house','Haus');
 const old=encoded([list('a','Original',[x]),list('b','Zweite',[])]);
 const a=encoded([list('a','Lokal',[x,y]),list('b','Zweite',[])]),b=encoded([list('a','Original',[x,z]),list('b','Remote',[])]);
 const result=lists(a,b,old);assert.equal(result.lists[0].name,'Lokal');assert.equal(result.lists[1].name,'Remote');assert.deepEqual(result.lists[0].entries.map(w=>w.id),[x.id,y.id,z.id]);
});
check('Local list deletion wins an old or concurrently edited Cloud copy without losing its archive',()=>{
 const x=word('apple','apple','Apfel'),original=list('a','Original',[x]),old=encoded([original]);
 const a=encoded([],JSON.parse(old).archive),b=encoded([{...original,name:'Remote'}]);
 const result=lists(a,b,old);assert.equal(result.lists.length,0);assert.equal(result.archive[0].id,x.id);
 const again=lists(encoded(result.lists,result.archive),b,old);assert.equal(again.lists.length,0);
});
check('A removed word stays inactive while new remote words survive and all historical IDs remain available',()=>{
 const x=word('apple','apple','Apfel'),y=word('pear','pear','Birne'),z=word('house','house','Haus'),old=encoded([list('a','A',[x,y])]);
 const a=encoded([list('a','A',[y])],JSON.parse(old).archive),b=encoded([list('a','A',[x,y,z])]);
 const result=lists(a,b,old);assert.deepEqual(result.lists[0].entries.map(w=>w.id),[y.id,z.id]);assert.equal(result.archive.length,3);
});
check('Same-list metadata conflict favors local values while conflicting immutable word text refuses safely',()=>{
 const x=word('apple','apple','Apfel'),old=encoded([list('a','A',[x])]);
 assert.equal(lists(encoded([list('a','Lokal',[x])]),encoded([list('a','Remote',[x])]),old).lists[0].name,'Lokal');
 const broken=encoded([list('a','A',[{...x,english:'changed identity'}])]);
 assert.ok(merge.reconcile({[listKey]:old},{[listKey]:broken},{[listKey]:encoded([])}).conflicts.includes(listKey));
});
check('Malformed list records and missing proven progress ancestry remain conflicts',()=>{
 const old=encoded([]);assert.ok(merge.reconcile({[listKey]:'{"version":1,"lists":[null],"archive":[]}'},{[listKey]:encoded([list('a','A',[])])},{[listKey]:old}).conflicts.includes(listKey));
 assert.ok(merge.reconcile({[accent]:'blue'},{[accent]:'green'},null).conflicts.length);
 assert.ok(merge.reconcile({'learnnovas-progress-tabs-v1:base':'different'},{},{}).conflicts.length);
});
check('A remote-only edit cannot silently reuse an old immutable word ID for a different text',()=>{
 const x=word('apple','apple','Apfel'),old=encoded([list('a','A',[x])]),changed=encoded([list('a','A',[{...x,english:'changed identity'}])]);
 assert.ok(merge.reconcile({[listKey]:old},{[listKey]:changed},{[listKey]:old}).conflicts.includes(listKey));
});
console.log('PASS '+count+' Local First rule scenarios; no browser or Cloud data touched.');
