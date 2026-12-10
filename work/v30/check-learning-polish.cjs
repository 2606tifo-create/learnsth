"use strict";
const fs=require("node:fs"), path=require("node:path"), vm=require("node:vm"), assert=require("node:assert/strict");
const {loadSources,renderApplication}=require("./build-assembly.cjs");
const {createApp}=require("./dom-harness.cjs");
const root=process.cwd();
const html=renderApplication(loadSources(root),{css:"",motion:"",version:"polish-test",readAsset:file=>fs.readFileSync(path.join(root,"work/v30/assets",file))});
async function main(){
  const app=createApp(html,new Map(),"browser",{keepWelcome:true});
  assert.ok(app.get("appLoading"),"Opening the app paints the branded loading view");
  assert.equal(app.get("appLoading").hidden,true,"Local startup ends loading even while first-use account choice remains open");
  assert.equal(app.run("cloudWelcomeOpen"),true);
  assert.equal(app.get("appContent").getAttribute("inert"),null,"Application becomes keyboard-accessible immediately after local startup");
  assert.match(html,/<noscript>[\s\S]*?JavaScript/);
  const bootstrap=html.match(/<script id="learnsthBootGuard">([\s\S]*?)<\/script>/)?.[1];
  assert.ok(bootstrap,"An incomplete or failed startup has an explicit fallback");
  const events={},loading={hidden:false,dataset:{}},message={textContent:""},retry={hidden:true};
  const document={getElementById:id=>({appLoading:loading,appLoadingMessage:message,appLoadingRetry:retry})[id],addEventListener:(name,fn)=>{events[name]=fn;}};
  const window={addEventListener:(name,fn)=>{events[name]=fn;}};
  vm.runInNewContext(bootstrap,{document,window});
  events.DOMContentLoaded();
  assert.equal(loading.dataset.state,"error"); assert.match(message.textContent,/nicht.*gestartet/); assert.equal(retry.hidden,false);
  loading.hidden=true; message.textContent="untouched"; events.error();
  assert.equal(message.textContent,"untouched","Later unrelated errors never cover a running app with the loader");
  console.log("PASS branded immediate local startup, first-use dialog, failed-start fallback and no-JS guidance");

}
main().catch(error=>{console.error(error);process.exitCode=1;});
