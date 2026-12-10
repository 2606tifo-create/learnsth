"use strict";
const fs=require("node:fs"),path=require("node:path");
const {projectRoot}=require("./build-dependencies.cjs");
const {childPath,assertNoSymlinks}=require("./build-paths.cjs");
// Future diagnostics are grouped by run. Nothing is deleted or moved.
function createTestWorkspace(prefix,{root=projectRoot,runId=process.env.LEARNSTH_TEST_RUN||"standalone"}={}){
  if(typeof prefix!=="string"||!/^[a-z][a-z0-9-]{0,59}$/.test(prefix))throw Error("Invalid fixture prefix");
  if(typeof runId!=="string"||!/^[A-Za-z0-9][A-Za-z0-9_-]{0,79}$/.test(runId))throw Error("Invalid test run id");
  const parent=childPath(root,"work/build-tests/runs/"+runId);
  assertNoSymlinks(parent);fs.mkdirSync(parent,{recursive:true});assertNoSymlinks(parent);
  return fs.mkdtempSync(path.join(parent,prefix+"-"));
}
module.exports={createTestWorkspace};
