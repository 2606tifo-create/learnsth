"use strict";
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const {publishFiles}=require("./build-outputs.cjs");
const root=require("./test-workspace.cjs").createTestWorkspace("publication-io"),directory=path.join(root,"outputs");
fs.mkdirSync(directory);
const entries=Array.from({length:3},(_,i)=>({directory,file:"synthetic60538-"+i+".bin",data:Buffer.alloc(1024*1024,i+1)}));
publishFiles(entries,{root});
function measured(values,rename){
  const original=fs.writeFileSync;let bytes=0,calls=0;
  try{
    fs.writeFileSync=function(file,data,...args){
      if(typeof file==="string"&&/next-\d+$/.test(file))bytes+=Buffer.byteLength(data);
      return original.call(fs,file,data,...args);
    };
    const result=publishFiles(values,{root,renameFile(from,to){calls++;if(rename)return rename(from,to,calls);fs.renameSync(from,to);}});
    return {bytes,calls,files:result.files};
  }finally{fs.writeFileSync=original;}
}
const unchanged=measured(entries);
assert.deepEqual(unchanged,{bytes:0,calls:0,files:3},"Unchanged publication must skip staged payloads and renames");
console.log("PASS Unchanged 3MiB publication: 0 staged payload bytes, 0 renames; logical file count preserved.");
const changed=entries.map((entry,i)=>i===1?{...entry,data:Buffer.from("changed synthetic60538")}:entry);
assert.deepEqual(measured(changed),{bytes:changed[1].data.length,calls:2,files:3});
for(const entry of changed)assert.ok(fs.readFileSync(path.join(directory,entry.file)).equals(entry.data));
console.log("PASS Mixed publication stages/replaces only the changed file.");
const lock=path.join(root,"work/build-stage/publish.lock");fs.writeFileSync(lock,"synthetic60538-lock",{flag:"wx"});
try{assert.throws(()=>publishFiles(changed,{root}),/Another build/);assert.equal(fs.readFileSync(lock,"utf8"),"synthetic60538-lock");}
finally{fs.unlinkSync(lock);}
for(const bad of [
  [{directory,file:"../escape",data:"bad"}],
  [{directory,file:changed[0].file,data:changed[0].data},{directory,file:changed[0].file.toUpperCase(),data:"bad"}],
  [{directory,file:".",data:"bad"}]
])assert.throws(()=>publishFiles(bad,{root}),/Unsafe|Duplicate|regular file|must be a file/);
console.log("PASS Unchanged files still enforce publisher lock, unsafe/duplicate path and regular-file checks.");
const originalRead=fs.readFileSync;
try{
  fs.readFileSync=function(file,...args){if(file===path.join(directory,changed[0].file))throw Error("synthetic60538 read blocked");return originalRead.call(fs,file,...args);};
  assert.throws(()=>publishFiles(changed,{root}),/read blocked/);
}finally{fs.readFileSync=originalRead;}
assert.equal(fs.existsSync(lock),false,"Comparison error must release the publisher lock");
const next=changed.map((entry,i)=>i===0?entry:{...entry,data:Buffer.from("replacement-"+i)});
assert.throws(()=>measured(next,(from,to,calls)=>{if(calls===4)throw Error("synthetic60538 replace failure");fs.renameSync(from,to);}),/replace failure/);
for(const entry of changed)assert.ok(fs.readFileSync(path.join(directory,entry.file)).equals(entry.data));
assert.equal(fs.existsSync(lock),false);
console.log("PASS Comparison failure and mixed unchanged/changed rollback preserve all prior files and release the lock.");
console.log("Completed 5 publication-I/O regression groups; synthetic files retained at "+root);
