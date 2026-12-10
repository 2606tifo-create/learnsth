"use strict";
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
assert.ok(fs.existsSync("work/v30/test-workspace.cjs"),"Future fixtures need a shared, run-scoped workspace boundary");
const {createTestWorkspace}=require("./test-workspace.cjs");
const parent=path.resolve("work/build-tests");fs.mkdirSync(parent,{recursive:true});
const root=fs.mkdtempSync(path.join(parent,"workspace-contract-"));
const a=createTestWorkspace("template",{root,runId:"synthetic60538"}),b=createTestWorkspace("template",{root,runId:"synthetic60538"});
const group=path.join(root,"work/build-tests/runs/synthetic60538");
assert.equal(path.dirname(a),group);assert.equal(path.dirname(b),group);assert.notEqual(a,b);
fs.writeFileSync(path.join(a,"keep.txt"),"recovery");
const c=createTestWorkspace("source-export",{root,runId:"synthetic60538-next"});
assert.notEqual(path.dirname(c),group);assert.equal(fs.readFileSync(path.join(a,"keep.txt"),"utf8"),"recovery");
for(const runId of ["../escape","a/b","a\\b","",42,"x".repeat(81)])
  assert.throws(()=>createTestWorkspace("valid",{root,runId}),/Invalid test run/);
for(const prefix of ["../escape","a/b","",42])
  assert.throws(()=>createTestWorkspace(prefix,{root,runId:"safe"}),/Invalid fixture/);
assert.equal(fs.existsSync(path.join(root,"work/build-tests/escape")),false);
const d=createTestWorkspace("isolated",{root,runId:"standalone"});
assert.equal(path.basename(path.dirname(d)),"standalone");
console.log("PASS Run grouping, unique fixtures, separate runs, explicit standalone mode, unsafe-name rejection and existing recovery preservation.");
