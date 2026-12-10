"use strict";
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const create=vm.runInNewContext(fs.readFileSync('work/v30/app/cloud-scheduler.js','utf8')+';createCloudScheduler');
// Drain promise continuations across the VM boundary before moving fake time.
const settle=()=>new Promise(resolve=>setImmediate(resolve));
function clock(){let now=0,id=0;const timers=new Map();return{now:()=>now,defer:(fn,ms)=>{timers.set(++id,{fn,at:now+ms});return id;},cancel:key=>timers.delete(key),async advance(ms){await settle();const target=now+ms;for(let i=0;i<1000;i++){const next=[...timers].sort((a,b)=>a[1].at-b[1].at)[0];if(!next||next[1].at>target)break;now=next[1].at;timers.delete(next[0]);next[1].fn();await settle();}now=target;await settle();},timers};}
function setup(run){const time=clock(),calls=[];let pending=true,ready=true,scheduler;
 scheduler=create({...time,pending:()=>pending,ready:()=>ready,run:async force=>{calls.push({at:time.now(),force});if(run)return run({scheduler,time,calls,setPending:value=>pending=value});pending=false;scheduler.succeeded();}});
 return{scheduler,time,calls,pending:value=>pending=value,ready:value=>ready=value};}
let count=0;async function check(name,fn){await fn();count++;console.log('PASS '+name);}
async function main(){
 await check('Many local writes are batched into one attempt and successful automatic uploads stay at least a minute apart',async()=>{
  const s=setup();for(let i=0;i<30;i++){s.scheduler.changed();await s.time.advance(100);}assert.equal(s.calls.length,0);
  await s.time.advance(2000);assert.equal(s.calls.length,1);s.pending(true);s.scheduler.changed();await s.time.advance(59999);assert.equal(s.calls.length,1);await s.time.advance(1);assert.equal(s.calls.length,2);
 });
 await check('Foreground wake probes the actual service even when there are no pending writes, without repeated foreground spam',async()=>{
  const s=setup();s.pending(false);s.scheduler.wake();await s.time.advance(0);assert.equal(s.calls.length,1);assert.equal(s.calls[0].force,true);
  for(let i=0;i<20;i++)s.scheduler.wake();await s.time.advance(59000);assert.equal(s.calls.length,1);await s.time.advance(1000);assert.equal(s.calls.length,2);
 });
 await check('Transient failure retries grow and a successful service reply clears the retry delay',async()=>{
  const s=setup(({scheduler,calls,setPending})=>{if(calls.length<4)scheduler.failed('unavailable');else{setPending(false);scheduler.succeeded();}});
  s.scheduler.changed();await s.time.advance(5000);await s.time.advance(5000);await s.time.advance(10000);await s.time.advance(20000);
  assert.deepEqual(s.calls.map(c=>c.at),[5000,10000,20000,40000]);await s.time.advance(600000);assert.equal(s.calls.length,4);
 });
 await check('Quota and authorization failures are not bypassed by an online event',async()=>{
  const q=setup(({scheduler})=>scheduler.failed('resource-exhausted'));q.scheduler.changed();await q.time.advance(5000);q.scheduler.online();await q.time.advance(3599999);assert.equal(q.calls.length,1);await q.time.advance(1);assert.equal(q.calls.length,2);
  const a=setup(({scheduler})=>scheduler.failed('unauthenticated'));a.scheduler.changed();await a.time.advance(5000);a.scheduler.online();await a.time.advance(7200000);assert.equal(a.calls.length,1);a.scheduler.reset();a.scheduler.wake();await a.time.advance(0);assert.equal(a.calls.length,2);
 });
 await check('A returned connection can retry a transient failure without trusting navigator.onLine',async()=>{
  const s=setup(({scheduler,calls,setPending})=>{if(calls.length===1)scheduler.failed('unavailable');else{setPending(false);scheduler.succeeded();}});
  s.scheduler.changed();await s.time.advance(5000);await s.time.advance(1000);s.scheduler.online();await s.time.advance(0);assert.equal(s.calls.length,2);
 });
 await check('A slow attempt never overlaps another and newer durable changes remain scheduled',async()=>{
  let release,revision=0;const s=setup(async({scheduler,calls,setPending})=>{const captured=revision;if(calls.length===1)await new Promise(resolve=>release=resolve);setPending(captured!==revision);scheduler.succeeded();});
  s.scheduler.changed();await s.time.advance(5000);revision++;s.scheduler.changed();s.scheduler.poll();await s.time.advance(10000);assert.equal(s.calls.length,1);release();await Promise.resolve();await Promise.resolve();await Promise.resolve();await s.time.advance(60000);assert.equal(s.calls.length,2);
 });
 await check('Account availability and cancellation stop timers without discarding the external durable queue',async()=>{
  const s=setup();s.ready(false);s.scheduler.changed();s.scheduler.wake();await s.time.advance(60000);assert.equal(s.calls.length,0);s.scheduler.cancel();assert.equal(s.time.timers.size,0);s.ready(true);s.scheduler.reset();s.scheduler.wake();await s.time.advance(0);assert.equal(s.calls.length,1);
 });
 await check('Repeated failures are bounded to five-minute spacing and unsafe conflicts wait for explicit recovery',async()=>{
  const s=setup();for(let i=0;i<20;i++)assert.ok(s.scheduler.failed('unavailable')<=s.time.now()+300000);
  s.scheduler.failed('cloud/manual-conflict');s.scheduler.changed();s.scheduler.online();await s.time.advance(7200000);assert.equal(s.calls.length,0);s.scheduler.reset();s.scheduler.wake();await s.time.advance(0);assert.equal(s.calls.length,1);
 });
 console.log('PASS '+count+' deterministic Cloud scheduler checks, no network or browser.');
}
main().catch(error=>{console.error(error);process.exitCode=1;});
