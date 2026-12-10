const fs = require('fs');
const vm = require('vm');
const assert = require('assert/strict');
const { MessageChannel } = require('worker_threads');
const { webcrypto } = require('node:crypto');
const swCode=fs.readFileSync('outputs/sw.js','utf8');
const uiCode=fs.readFileSync('outputs/offline-app.js','utf8');
const currentBuild=swCode.match(/const VERSION = '([^']+)'/)[1];
assert.equal(uiCode.match(/const BUILD = '([^']+)'/)[1],currentBuild,'Client and worker use the same build');
let checks=0;
function pass(name){console.log('PASS',name);checks++;}
function harness(prefix='/'){
  const state={offline:false,missing:null,badMime:null,badHtml:false,quota:false,hang:false,fetches:0};
  const stores=new Map();
  const handlers={};
  const scope='https://example.test'+prefix;
  const storage={
    open:async name=>{
      if(!stores.has(name))stores.set(name,new Map());
      const map=stores.get(name);
      return {
        match:async key=>{const r=map.get(new URL(typeof key==='string'?key:key.url,scope).href);return r?r.clone():undefined;},
        keys:async()=>[...map.keys()].map(url=>({url})),
        put:async(key,response)=>{if(state.quota)throw new Error('Quota exceeded');map.set(new URL(key,scope).href,new Response(await response.arrayBuffer(),{status:response.status,headers:response.headers}));}
      };
    },
    keys:async()=>[...stores.keys()],
    delete:async key=>stores.delete(key)
  };
  async function fetchMock(url,options){
    state.fetches++;
    const pathname=new URL(url).pathname;
    const file=pathname.slice(prefix.length)||'index.html';
    if(state.hang)return new Promise((_,reject)=>options.signal.addEventListener('abort',()=>reject(Object.assign(new Error('Aborted'),{name:'AbortError'})),{once:true}));
    if(state.offline)throw new Error('Offline');
    if(state.missing===file)return new Response('missing',{status:404});
    const mime=file.endsWith('.js')?'application/javascript':file.endsWith('.wasm')?'application/wasm':file.endsWith('.traineddata')?'application/octet-stream':file.endsWith('.webmanifest')?'application/manifest+json':file.endsWith('.png')?'image/png':'text/html';
    if(state.badMime===file)return new Response('<html>fallback</html>',{headers:{'Content-Type':'text/html'}});
    if(state.badHtml&&file.endsWith('.html'))return new Response('<html>hosting error</html>',{headers:{'Content-Type':mime}});
    return new Response(fs.readFileSync('outputs/'+file),{headers:{'Content-Type':mime}});
  }
  const context=vm.createContext({URL,Response,Uint8Array,Map,crypto:webcrypto,AbortController,setTimeout,clearTimeout,caches:storage,fetch:fetchMock,self:{location:new URL(scope+'sw.js?build=test'),addEventListener:(t,h)=>handlers[t]=h,skipWaiting:async()=>{},clients:{claim:async()=>{}}}});
  vm.runInContext(swCode,context);
  async function dispatch(type,extra={}){
    const pending=[];let response;let callbackActive=true;
    handlers[type]({...extra,waitUntil:p=>{assert.ok(callbackActive,'waitUntil must first be called during callback');pending.push(p);},respondWith:p=>{assert.ok(callbackActive);response=p;}});
    callbackActive=false;
    await Promise.all(pending);
    return response?await response:undefined;
  }
  async function message(type,appInstalled=true){
    const messages=[];
    await dispatch('message',{data:{type,appInstalled},ports:[{postMessage:m=>messages.push(m)}]});
    return {result:messages.at(-1),messages};
  }
  const worker={state:'activated',scriptURL:scope+'sw.js?build='+currentBuild,postMessage:(data,ports)=>{dispatch('message',{data,ports}).catch(e=>console.error(e));}};
  async function installApp(){await dispatch('install');const prepared=await message('PREPARE_OFFLINE');if(!prepared.result.ok)throw Object.assign(new Error(prepared.result.code),{code:prepared.result.code});}
  return {state,stores,dispatch,message,installApp,worker,scope,context,run:expression=>vm.runInContext(expression,context)};
}
function uiHarness(h,{localFile=false,download=false,standalone=true,fullscreen=false,existing=true}={}){
  const elements={};
  for(const id of ['offlineStatus','saveOfflineButton','installAppButton','installAppHelp','installStatus','prepareOCROfflineButton']){
    const classes=new Set();
    elements[id]={textContent:'',hidden:false,disabled:false,classes,handlers:{},classList:{toggle:(name,yes)=>yes?classes.add(name):classes.delete(name)},addEventListener(type,handler){this.handlers[type]=handler;}};
  }
  const listeners={};let registered=0,persisted=0;
  const navigator={onLine:!h.state.offline,storage:{persist:async()=>{persisted++;return true;}},serviceWorker:{getRegistration:async()=>existing?{active:h.worker,scope:h.scope}:undefined,register:async()=>{registered++;return {active:h.worker};}}};
  const win={isSecureContext:true,VOKABELN_OFFLINE_DATEI:download,matchMedia:query=>({matches:query==='(display-mode: standalone)'?standalone:query==='(display-mode: fullscreen)'?fullscreen:false}),addEventListener:(type,fn)=>listeners[type]=fn};
  vm.runInNewContext(uiCode,{window:win,document:{getElementById:id=>elements[id]},navigator,location:{protocol:localFile?'file:':'https:',href:h.scope},URL,MessageChannel,setTimeout,clearTimeout});
  return {elements,listeners,navigator,window:win,registered:()=>registered,persisted:()=>persisted};
}
async function settled(ui){
  for(let i=0;i<250;i++){
    await new Promise(resolve=>setTimeout(resolve,5));
    if(!ui.elements.saveOfflineButton.disabled)return;
  }
  throw new Error('UI operation did not finish: '+ui.elements.offlineStatus.textContent);
}
(async()=>{
  const freshBrowser=harness(), browser=uiHarness(freshBrowser,{standalone:false,existing:false});await settled(browser);
  assert.equal(browser.registered(),0);assert.equal(browser.persisted(),0);assert.equal(freshBrowser.stores.size,0);assert.equal(freshBrowser.state.fetches,0);
  assert.ok(browser.elements.saveOfflineButton.hidden);assert.equal(browser.window.LearnnovasOffline.isApp(),false);
  assert.ok(browser.elements.prepareOCROfflineButton.hidden);
  await assert.rejects(browser.window.LearnnovasOffline.prepareOCR(),error=>error.code==='APP_REQUIRED');
  browser.listeners.online();await settled(browser);assert.equal(browser.registered(),0);assert.equal(freshBrowser.stores.size,0);
  const fullBrowser=uiHarness(harness(),{standalone:false,fullscreen:true,existing:false});await settled(fullBrowser);assert.equal(fullBrowser.window.LearnnovasOffline.isApp(),false);assert.equal(fullBrowser.registered(),0);
  pass('Fresh browser visits, online events, fullscreen and OCR calls cannot register or prepare offline files');
  const previousBrowser=harness();await previousBrowser.installApp();const previousKeys=[...previousBrowser.stores.keys()];
  const browserUpdate=uiHarness(previousBrowser,{standalone:false});await settled(browserUpdate);assert.equal(browserUpdate.registered(),1);assert.deepEqual([...previousBrowser.stores.keys()],previousKeys);assert.equal(browserUpdate.persisted(),0);
  pass('A prior worker is updated read-only without unregistering an app or deleting its offline data');
  const h=harness();
  assert.equal((await h.message('VERIFY_OFFLINE')).result.ready,false);
  pass('An empty cache never reports readiness');
  await h.installApp();
  assert.equal((await h.message('VERIFY_OFFLINE')).result.ready,true);
  h.stores.set('learnnovas-vokabeln-icon-20261007-v1',new Map([[h.scope+'index.html',new Response('<section id="quizScreen">Previous version</section>',{headers:{'Content-Type':'text/html'}})]]));h.stores.set('unrelated-cache',new Map());
  await h.message('PREPARE_OFFLINE');await h.dispatch('activate');assert.ok(h.stores.has('unrelated-cache'));assert.ok(!h.stores.has('learnnovas-vokabeln-icon-20261007-v1'));
  pass('Explicit installed-app preparation and activation retain unrelated caches');
  h.state.offline=true;
  for(const route of ['?opened=app','index.html?test=1','offline-app.js?v='+currentBuild,'icons/vokabeln-512.png']){
    const response=await h.dispatch('fetch',{request:{method:'GET',url:h.scope+route}});assert.equal(response.status,200);assert.ok((await response.arrayBuffer()).byteLength>0);
  }
  pass('Offline root, HTML, scripts and icons return saved content without optional OCR or HTML downloads');
  assert.equal((await h.message('VERIFY_OCR_OFFLINE')).result.ready,false);
  assert.equal((await h.dispatch('fetch',{request:{method:'GET',url:h.scope+'learnsth-offline.html'}})).status,503);
  const key=[...h.stores.keys()].find(k=>k.includes(currentBuild));
  assert.equal(h.stores.get(key).has(h.scope+'learnsth-offline.html'),false,'Large HTML is never automatically precached');
  h.state.offline=false;
  assert.equal((await h.dispatch('fetch',{request:{method:'GET',url:h.scope+'learnsth-offline.html?download=1'}})).status,200);
  h.state.offline=true;
  assert.equal((await h.dispatch('fetch',{request:{method:'GET',url:h.scope+'learnsth-offline.html'}})).status,503);
  pass('A portable HTML request creates no extra durable worker copy; the actual downloaded file stays self-contained');
  h.stores.get(key).delete(h.scope+'icons/vokabeln-192.png');
  assert.equal((await h.message('VERIFY_OFFLINE')).result.ready,false);
  h.state.offline=false;
  const repaired=await h.message('PREPARE_OFFLINE');assert.equal(repaired.result.ready,true);assert.equal(repaired.messages.filter(m=>m.type==='PROGRESS').length,9);
  pass('An evicted file is detected and saved again on request');
  h.state.missing='icons/vokabeln-512.png';
  const failedUpdate=await h.message('PREPARE_OFFLINE');assert.equal(failedUpdate.result.ok,false);assert.equal(failedUpdate.result.ready,true);assert.equal(failedUpdate.result.code,'MISSING_FILE');
  pass('A failed update preserves the previous complete offline copy');
  const broken=harness();broken.state.badMime='offline-app.js';
  await assert.rejects(broken.installApp(),e=>e.code==='MISSING_FILE');assert.equal((await broken.message('VERIFY_OFFLINE')).result.ready,false);
  pass('HTML substituted for a missing script cannot produce a ready state');
  const wrongPage=harness();wrongPage.state.badHtml=true;await assert.rejects(wrongPage.installApp(),e=>e.code==='MISSING_FILE');
  const noSpace=harness();noSpace.state.quota=true;await assert.rejects(noSpace.installApp(),e=>e.code==='STORAGE');
  pass('Hosting error pages and storage failures reject installation');
  h.state.missing=null;
  const ui=uiHarness(h);await settled(ui);assert.ok(ui.elements.offlineStatus.classes.has('is-ready'));assert.equal(ui.persisted(),0);
  h.stores.get(key).delete(h.scope+'manifest.webmanifest');
  await ui.elements.saveOfflineButton.handlers.click();assert.ok(ui.elements.offlineStatus.classes.has('is-ready'));assert.ok((await h.message('VERIFY_OFFLINE')).result.ready);assert.equal(ui.persisted(),1);
  pass('The save button really restores missing files and checks the result');
  assert.ok(ui.window.LearnnovasOffline&&Object.isFrozen(ui.window.LearnnovasOffline));
  const noOCR=await ui.window.LearnnovasOffline.verifyOCR();assert.equal(noOCR.kind,'ocr');assert.equal(noOCR.ready,false);assert.equal(noOCR.total,10);assert.equal(noOCR.version,currentBuild);
  const coreStatus=ui.elements.offlineStatus.textContent;const progress=[];
  const ocr=await ui.window.LearnnovasOffline.prepareOCR(data=>progress.push(data));
  assert.equal(ocr.ok,true);assert.equal(ocr.ready,true);assert.equal(ocr.kind,'ocr');assert.equal(ocr.total,10);assert.equal(ocr.version,currentBuild);
  assert.equal(progress.length,10);assert.deepEqual(progress.map(data=>data.done),[1,2,3,4,5,6,7,8,9,10]);
  assert.ok(progress.every(data=>data.kind==='ocr'&&data.version===currentBuild&&data.total===10));
  assert.equal(ui.elements.offlineStatus.textContent,coreStatus,'Explicit OCR progress stays separate from core offline status');
  assert.equal((await ui.window.LearnnovasOffline.verifyOCR()).ready,true);
  assert.equal((await h.message('VERIFY_OFFLINE')).result.ready,true);
  pass('The exposed OCR API verifies separately and saves all ten real packaged OCR assets with progress');
  h.state.offline=true;
  for(const asset of ['ocr/tesseract.min.js','ocr/worker.min.js','ocr/core/tesseract-core-lstm.wasm.js','ocr/core/tesseract-core-lstm.wasm','ocr/core/tesseract-core-simd-lstm.wasm.js','ocr/core/tesseract-core-simd-lstm.wasm','ocr/core/tesseract-core-relaxedsimd-lstm.wasm.js','ocr/core/tesseract-core-relaxedsimd-lstm.wasm','ocr/lang/eng.traineddata','ocr/lang/deu.traineddata'])assert.equal((await h.dispatch('fetch',{request:{method:'GET',url:h.scope+asset+'?cache=1'}})).status,200);
  h.state.offline=false;
  h.stores.get(h.run('OCR_CACHE')).delete(h.run('ocrCacheKey('+JSON.stringify(h.scope+'ocr/lang/deu.traineddata')+')'));h.state.missing='ocr/lang/deu.traineddata';
  const missingOCR=await ui.window.LearnnovasOffline.prepareOCR(()=>{});assert.equal(missingOCR.ok,false);assert.equal(missingOCR.ready,false);assert.equal(missingOCR.code,'MISSING_FILE');
  assert.equal((await h.message('VERIFY_OFFLINE')).result.ready,true);
  h.state.missing=null;await ui.window.LearnnovasOffline.prepareOCR(()=>{});
  pass('All packaged OCR assets work offline; a missing language blocks OCR readiness while core remains ready');
  const previousPost=h.worker.postMessage;
  h.worker.postMessage=(data,ports)=>ports[0].postMessage({type:'RESULT',ok:true,ready:true,version:'wrong-build'});
  await assert.rejects(ui.window.LearnnovasOffline.verifyOCR(),error=>error.message==='OLD_WORKER');
  h.worker.postMessage=previousPost;
  assert.equal((await ui.window.LearnnovasOffline.verifyOCR()).ready,true);
  pass('OCR bridge rejects an old worker build and accepts the current matching version');
  let prompted=0;
  browser.listeners.beforeinstallprompt({preventDefault(){},prompt:async()=>prompted++,userChoice:Promise.resolve({outcome:'accepted'})});
  assert.equal(browser.elements.installAppButton.textContent,'App installieren');await browser.elements.installAppButton.handlers.click();assert.equal(prompted,1);
  assert.equal(browser.window.LearnnovasOffline.isApp(),false);assert.equal(freshBrowser.stores.size,0);
  browser.listeners.appinstalled();await settled(browser);assert.equal(browser.elements.installAppButton.hidden,true);assert.equal(browser.window.LearnnovasOffline.isApp(),true);
  assert.equal(browser.elements.prepareOCROfflineButton.hidden,false);
  assert.equal((await freshBrowser.message('VERIFY_OFFLINE')).result.ready,true);
  pass('Only completed Chrome app installation authorizes app storage; accepting the prompt alone does not');
  h.state.offline=true;
  const offlineUi=uiHarness(h);await settled(offlineUi);assert.ok(offlineUi.elements.offlineStatus.classes.has('is-ready'));assert.equal(offlineUi.registered(),0);
  pass('An offline restart verifies an existing worker without trying to reinstall');
  const fileUi=uiHarness(h,{localFile:true,download:true});assert.ok(fileUi.elements.offlineStatus.classes.has('is-ready'));assert.ok(fileUi.elements.saveOfflineButton.hidden);assert.equal(fileUi.registered(),0);
  const plainFile=uiHarness(h,{localFile:true});assert.ok(plainFile.elements.offlineStatus.classes.has('is-error'));
  pass('The self-contained download works independently of a service worker');
  const nested=harness('/trainer/');await nested.installApp();nested.state.offline=true;assert.equal((await nested.dispatch('fetch',{request:{method:'GET',url:nested.scope+'?test=1'}})).status,200);
  pass('Offline navigation also works from a subfolder');
  h.state.hang=true;
  // Drive the worker timeout without a wall-clock deadline on a busy test host.
  const timers=new Map();
  let timerId=0;
  h.context.setTimeout=(callback,delay)=>{timers.set(++timerId,{callback,delay});return timerId;};
  h.context.clearTimeout=id=>timers.delete(id);
  let responded=false;
  const stalled=h.dispatch('fetch',{request:{method:'GET',url:h.scope}}).then(response=>{responded=true;return response;});
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(responded,false,'A pending fetch must not immediately fall back');
  assert.equal(timers.size,1,'Navigation sets one abort timer');
  const [{callback,delay}]=timers.values();
  assert.equal(delay,3500,'Navigation keeps its 3.5 second deadline');
  callback();
  const fallback=await stalled;
  assert.equal(fallback.status,200);
  assert.equal(await fallback.text(),fs.readFileSync('outputs/index.html','utf8'));
  assert.equal(timers.size,0,'The abort timer is cleaned up');
  pass('A stalled connection falls back to the saved page after 3.5 seconds');
  const offline=fs.readFileSync('outputs/learnsth-offline.html','utf8');
  const offlineRuntime=offline.replace('<link rel="canonical" href="https://learnsth.netlify.app/">', ''); // Metadata does not load a file.
  assert.ok(!/<script[^>]+src=/.test(offlineRuntime));assert.ok(!/<link[^>]+href="(?!data:)/.test(offlineRuntime));assert.ok(offline.includes('window.VOKABELN_OFFLINE_DATEI = true'));
  pass('The downloadable HTML has no external scripts, manifest, or icons');
  const headers=fs.readFileSync('outputs/_headers','utf8');
  for(const name of ['lstm','simd-lstm','relaxedsimd-lstm'])assert.ok(headers.includes('/ocr/core/tesseract-core-'+name+'.wasm\n  Content-Type: application/wasm'));
  for(const name of ['eng','deu'])assert.ok(headers.includes('/ocr/lang/'+name+'.traineddata\n  Content-Type: application/octet-stream'));
  pass('Netlify headers explicitly serve the WASM core and both language files with the validated MIME types');
  console.log(checks+' offline/app checks passed (simulated browser APIs; no device installation claimed).');
})().catch(e=>{console.error(e);process.exitCode=1;});
