"use strict";
const assert = require("node:assert/strict"), fs = require("node:fs"), crypto = require("node:crypto").webcrypto;
const workspace = require("./cloud-workspace.js"), merge = require("./cloud-merge.js"), sync = require("./cloud-sync.js");
const progress = require("./progress-store.js"), custom = require("../custom/custom-store.js");
const { createApp } = require("./dom-harness.cjs");
const mem = (data = {}) => workspace.memory({ ...data });
const clone = data => data === undefined ? null : JSON.parse(JSON.stringify(data));
let count = 0, sequence = 0;
const scenarioFilter = process.env.LEARNSTH_CLOUD_CHECK;
async function check(name, fn) { if(scenarioFilter&&!name.includes(scenarioFilter))return; await fn(); count++; console.log("PASS " + name); }
const data = { "vokabelkarten-theme-v1": "dark", "vokabelkarten-accent": "orange" };
function cloud() {
  let head = null, fail = null; const chunks = new Map(), revisions = new Map(), writes = [];
  const transport = {
    head: async uid => clone(head), revision: async (uid, id) => clone(revisions.get(id)), chunk: async (uid, id) => clone(chunks.get(id)),
    putChunk: async (uid, id, value) => { if (fail) throw fail; chunks.set(id, clone(value)); writes.push([uid, id]); },
    putRevision: async (uid, id, value) => { if (fail) throw fail; revisions.set(id, clone(value)); },
    publish: async (uid, expected, revision) => {
      if (fail) throw fail;
      if (!sync.sameHead(expected, head)) throw Error("cloud/conflict");
      head = { version: 1, revision, previousRevision: head ? head.revision : null, sequence: head ? head.sequence + 1 : 1 };
      return clone(head);
    }
  };
  return { transport, chunks, revisions, writes, get head() { return clone(head); }, fail: value => { fail = value; } };
}
function engine(server, uid = "userA", active = () => {}) {
  return sync.create({ transport: server.transport, uid, validate: workspace.validate, canonical: workspace.canonical,
    crypto, randomUUID: () => "revision-" + ++sequence, assertActive: active });
}
function welcomeApp(stored = new Map(), options = {}) {
  return createApp(fs.readFileSync("outputs/index.html", "utf8"), stored, "browser", { keepWelcome: true, configureStorage(raw, ctx, win) {
    win.sessionStorage = mem(); ctx.crypto = crypto; ctx.TextEncoder = TextEncoder;
    if (options.nativeDialog) {
      const dialog = ctx.document.getElementById("cloudWelcome");
      dialog.showModal = () => { dialog.open = true; dialog.hidden = false; };
      dialog.close = () => { dialog.open = false; dialog.hidden = true; };
    }
    if (options.configureStorage) options.configureStorage(raw, ctx, win);
  } });
}
function controllerApp(stored, session, sdk, configure = () => {}) {
  let reloads = 0,clock=Date.now(),timerID=0; const intervals=[],timeouts=new Map();
  const app = createApp(fs.readFileSync("outputs/index.html", "utf8"), stored, "browser", { configureStorage(raw, ctx, win) {
    win.sessionStorage = session; win.location = { reload: () => { reloads++; } };
    ctx.crypto = crypto; ctx.TextEncoder = TextEncoder; ctx.mockSDK = sdk;
    ctx.Date=class extends Date{constructor(...args){super(...(args.length?args:[clock]));}static now(){return clock;}};
    ctx.setTimeout=(fn,ms)=>{timeouts.set(++timerID,{fn,ms});return timerID;};ctx.clearTimeout=id=>timeouts.delete(id);
    ctx.setInterval=(fn,ms)=>{intervals.push({fn,ms});return intervals.length;};
    win.LearnFirebaseSdk = { create: () => ({ ...sdk, observe: () => {} }) };
    const dialog = ctx.document.getElementById("cloudDecision");
    dialog.showModal = () => { dialog.open = true; dialog.hidden = false; };
    dialog.close = () => { dialog.open = false; dialog.hidden = true; };
    configure(raw, ctx, win);
  } });
  // The DOM harness omits inert SDK/config script nodes. Replace that skipped
  // bootstrap with the synthetic transport, including its clean retry state.
  app.run("cloudSDK = mockSDK; cloudRetryAt = 0;if(typeof cloudScheduler!=='undefined')cloudScheduler.reset()");
  return { app, intervals, timeouts,advanceTime:ms=>{clock+=ms;app.tick(ms);},reloads: () => reloads };
}
async function automaticMinute(current) {
  const timer=current.intervals.find(timer=>timer.ms===60000);
  assert.ok(timer,"Automatic Cloud synchronization is registered every minute");current.advanceTime(60000);timer.fn();
  for(let i=0;i<200 && current.app.run("cloudBusy");i++)await new Promise(resolve=>setTimeout(resolve,5));
  assert.equal(current.app.run("cloudBusy"),false,"The automatic synchronization settles");
}
async function pairedOfflineAccount(server, sdkTransform = sdk => sdk) {
  const seed = controllerApp(new Map(), mem(), server.transport);
  seed.app.run("saveProgress()");
  const base = JSON.parse(seed.app.run("JSON.stringify(cloudWorkspace.guestData())"));
  base["vokabelkarten-usage-v1"] = JSON.stringify({ version: 1, days: [["2026-10-25", 1000]] });
  base["vokabelkarten-learning-time-v1"] = JSON.stringify({ version: 1, days: [["2026-10-25", 500]] });
  const reference = await engine(server).push(base, null), raw = mem(), session = mem(), account = workspace.create(raw, session);
  account.adopt("userA", base, null);
  raw.setItem(account.metaKey("userA"), JSON.stringify({ version: 1, head: reference, base }));
  const stored = new Map(Array.from({ length: raw.length }, (_, i) => [raw.key(i), raw.getItem(raw.key(i))]));
  const sdk = sdkTransform({ ...server.transport, watch: () => () => {}, logout: async () => {} });
  const offline = (_raw, ctx) => { ctx.navigator.onLine = false; ctx.Math = Object.create(Math); ctx.Math.random = () => .99; };
  const local = controllerApp(stored, session, sdk, offline);
  const remoteSession = mem({ [workspace.activeKey]: "userA" });
  const other = controllerApp(new Map(stored), remoteSession, sdk, offline);
  await local.app.run('cloudAuthChanged({uid:"userA",name:"Test A"})');
  await other.app.run('cloudAuthChanged({uid:"userA",name:"Test A"})');
  return { local, other, base, reference, stored, session, sdk };
}
async function run() {
  await check('Irregular editor defers a changed remote Cloud head without losing its draft',async()=>{
    const server=cloud(),state=await pairedOfflineAccount(server),a=state.local.app;
    a.run('irregularController.openTasks()');await a.get('irregularNewListButton').click();a.get('irregularListName').value='Unconfirmed irregular draft';
    state.other.app.run('appStorage.setItem("vokabelkarten-accent","blue")');await engine(server).push(JSON.parse(state.other.app.run('JSON.stringify(cloudWorkspace.collect())')),state.reference);
    a.run('navigator.onLine=true');await a.run('cloudSynchronize(true)');assert.equal(state.local.reloads(),0,'No Cloud reload during irregular editing');assert.equal(a.get('irregularListName').value,'Unconfirmed irregular draft');assert.match(a.get('cloudStatus').textContent,/wartet|Bearbeitung/);
  });

  await check("Clean-account remote adoption refuses changed or omitted immutable grammar/word history but accepts active-list deletion with archives",async()=>{
    for(const kind of ['grammar-change','grammar-omit','word-change','word-omit','list-delete']){
      const server=cloud(),state=await pairedOfflineAccount(server),event={version:1,id:'history-1',time:1000,tense:'present-simple',mode:'recognize',correct:true};
      const key='learnsth-grammar-attempt-v1:history-1',listKey='learnnovas-custom-vocabulary-v1',word={id:'custom-word-history-1',english:'apple',german:'Apfel'},list={id:'custom-list-history-1',name:'History',grade:null,entries:[word]},lists={version:1,lists:[list],archive:[{...word,group:'History'}]};
      const base={...state.base,[key]:JSON.stringify(event),[listKey]:JSON.stringify(lists)},reference=await engine(server).push(base,server.head);
      const raw=mem(),session=mem(),ws=workspace.create(raw,session);ws.adopt('userA',base,null);raw.setItem(ws.metaKey('userA'),JSON.stringify({version:1,head:reference,base}));
      const stored=new Map(Array.from({length:raw.length},(_,i)=>[raw.key(i),raw.getItem(raw.key(i))])),current=controllerApp(stored,session,state.sdk);await current.app.run('cloudAuthChanged({uid:"userA",name:"Test A"})');
      const remote={...base};if(kind==='grammar-change')remote[key]=JSON.stringify({...event,correct:false});if(kind==='grammar-omit')delete remote[key];
      if(kind==='word-change'){lists.lists[0].entries[0].english='pear';lists.archive[0].english='pear';remote[listKey]=JSON.stringify(lists);}
      if(kind==='word-omit')remote[listKey]=JSON.stringify({version:1,lists:[],archive:[]});if(kind==='list-delete')remote[listKey]=JSON.stringify({...lists,lists:[]});
      await engine(server).push(remote,server.head);const generation=stored.get(workspace.prefix+'account:userA:generation');
      await current.app.run('cloudSynchronize(true)');
      if(kind==='list-delete')assert.ok(current.reloads()>0,'Valid remote deletion can activate with retained history');
      else{assert.equal(stored.get(workspace.prefix+'account:userA:generation'),generation,kind+' must not change active generation');assert.match(current.app.get('cloudStatus').textContent,/Konflikt|pausiert/,kind);assert.ok([...stored.keys()].some(k=>k.startsWith(workspace.prefix+'backup:')));}
    }
  });
  await check("Deferred remote updates during a lesson keep automatic reads bounded and load after leaving",async()=>{
    const server=cloud(),state=await pairedOfflineAccount(server),current=state.local;let reads=0;const head=state.sdk.head;state.sdk.head=async(...args)=>{reads++;return head(...args);};
    state.other.app.run('chooseLearningMode(groups[0].entries.slice(0,2));startModeSession("cards");showScreen(subjectScreen);saveProgress();appStorage.setItem("vokabelkarten-theme-v1","dark");');
    const remote=JSON.parse(state.other.app.run('JSON.stringify(cloudWorkspace.collect())'));await engine(server).push(remote,server.head);
    current.app.run('navigator.onLine=true;chooseLearningMode(groups[0].entries.slice(0,2));startModeSession("write");cloudScheduler.reset();');current.advanceTime(61000);
    current.app.run('cloudScheduler.wake()');const wake=[...current.timeouts].find(([,t])=>t.ms===0);assert.ok(wake);current.timeouts.delete(wake[0]);await wake[1].fn();const prior=reads;
    const active=[...current.timeouts.values()];assert.ok(active.length);assert.ok(active.every(t=>t.ms>=60000),'A healthy but deferred read cannot arm a five-second loop');
    for(let i=0;i<3;i++)await automaticMinute(current);assert.ok(reads-prior<=3,'At most one deferred head/download per minute');
    current.app.run('showScreen(subjectScreen)');await automaticMinute(current);assert.ok(current.reloads()>0,'Leaving permits pending adoption: '+current.app.get('cloudStatus').textContent);
  });
  await check("Actual browser-storage failed grammar writes recover through automatic and manual sync without visiting Grammar",async()=>{
    for(const action of ['automatic','manual']){
      const server=cloud(),state=await pairedOfflineAccount(server),current=state.local;let failed=false;
      current.app.run('navigator.onLine=true;var priorNativeWrite=window.localStorage.setItem;var failGrammar=true;window.localStorage.setItem=function(key,value){if(failGrammar&&key.includes(":data:")&&key.endsWith("learnsth-grammar-selection-v1"))throw Error("temporary quota");return priorNativeWrite(key,value);};');
      try{current.app.run('appStorage.setItem("learnsth-grammar-selection-v1",JSON.stringify({version:1,selected:[]}));');}catch(_){failed=true;}assert.equal(failed,true);
      current.app.run('rawAppStorage.setItem("learnsth-grammar-cloud-v1:selection-pending:userA",JSON.stringify({version:1,key:"learnsth-grammar-v1:account-userA:prefs:recovery",raw:JSON.stringify({version:1,time:1000,selected:["past-simple"]})}));failGrammar=false;');
      assert.equal(current.app.run('browserStorage.hasWriteFailures()'),true);
      if(action==='automatic')await automaticMinute(current);else await current.app.get('cloudSyncNow').click();
      assert.equal(current.app.run('browserStorage.hasWriteFailures()'),false,action+' repairs the actual failed key');
      assert.equal(JSON.parse((await engine(server).pull(server.head))['learnsth-grammar-selection-v1']).selected.join(','),'past-simple');
      const published=server.head;await automaticMinute(current);assert.deepEqual(server.head,published,'No duplicate publication after recovery');
    }
  });
  await check("Legacy grammar migrates without opening its UI, roundtrips once and never uploads foreign or guest attempts",async()=>{
    const server=cloud(),state=await pairedOfflineAccount(server),attempt={version:1,id:'legacy-1',time:1000,tense:'present-simple',mode:'recognize',correct:true};
    const key='learnsth-grammar-attempt-v1:legacy-1',raw='learnsth-grammar-v1:account-userA:attempt:legacy-1';
    for(const scope of ['account-userA','account-userB','guest'])state.local.app.run('rawAppStorage.setItem('+JSON.stringify('learnsth-grammar-v1:'+scope+':attempt:legacy-1')+','+JSON.stringify(JSON.stringify(attempt))+')');
    state.local.app.run('navigator.onLine=true');await state.local.app.run('cloudSynchronize(true)');
    const received=await engine(server).pull(server.head);assert.equal(received[key],JSON.stringify(attempt));assert.equal(Object.keys(received).filter(k=>k.startsWith('learnsth-grammar-attempt')).length,1);
    assert.equal(state.stored.get(raw),JSON.stringify(attempt),'Original account record remains unchanged');assert.ok(!Object.keys(received).some(k=>k.includes('account-user')||k.includes(':guest:')));
    const stored=new Map(),session=mem(),fresh=controllerApp(stored,session,state.sdk);await fresh.app.run('cloudAuthChanged({uid:"userA",name:"Test A"})');
    const reopened=controllerApp(stored,session,state.sdk);
    assert.equal(reopened.app.run("cloudAccountUnconfirmed"),true,"Reload keeps the previous account locked before SDK confirmation");
    await reopened.app.run('cloudAuthChanged({uid:"userA",name:"Test A"})');
    for(const id of ['englishSubjectButton','grammarButton','grammarTensesButton'])await reopened.app.get(id).click();
    assert.match(reopened.app.get('grammarSummary').textContent,/1 Aufgabe/);assert.equal(stored.has(raw),false,'Remote events use a projection, not duplicate raw history');
    assert.throws(()=>reopened.app.run('cloudValidate({'+JSON.stringify(key)+':'+JSON.stringify(JSON.stringify({...attempt,correct:'yes'}))+'})'));
  });
  await check("Guest grammar joins only an explicitly confirmed empty account and does not seed an existing account",async()=>{
    const server=cloud(),stored=new Map(),session=mem(),sdk={...server.transport,watch:()=>()=>{},logout:async()=>{}},current=controllerApp(stored,session,sdk);
    const attempt={version:1,id:'guest-1',time:1000,tense:'present-simple',mode:'recognize',correct:false};
    stored.set('learnsth-grammar-v1:guest:attempt:guest-1',JSON.stringify(attempt));
    await current.app.run('cloudAuthChanged({uid:"userA",name:"Test A"})');assert.equal(server.head,null,'No upload before consent');
    await current.app.get('cloudUseLocal').click();assert.equal((await engine(server).pull(server.head))['learnsth-grammar-attempt-v1:guest-1'],JSON.stringify(attempt));
    const otherStored=new Map([['learnsth-grammar-v1:guest:attempt:other-1',JSON.stringify({...attempt,id:'other-1'})]]),other=controllerApp(otherStored,mem(),sdk);
    await other.app.run('cloudAuthChanged({uid:"userA",name:"Test A"})');assert.equal((await engine(server).pull(server.head))['learnsth-grammar-attempt-v1:other-1'],undefined);assert.ok(otherStored.has('learnsth-grammar-v1:guest:attempt:other-1'));
  });
  await check("Returning to a cached account probes in the background without opening a synchronization popup",async()=>{
    const server=cloud(),state=await pairedOfflineAccount(server),current=state.local;let reads=0;
    const head=state.sdk.head;state.sdk.head=async(...args)=>{reads++;return head(...args);};
    current.app.run('navigator.onLine=true;var priorCloudWaiting=cloudWaiting;var cachedWaits=0;cloudWaiting=function(...args){cachedWaits++;return priorCloudWaiting(...args);};');
    current.advanceTime(61000);const before=new Set(current.timeouts.keys());await current.app.dispatchWindow('focus');
    const tasks=[...current.timeouts].filter(([id,t])=>!before.has(id)&&t.ms===0);
    assert.equal(tasks.length,1);const[id,task]=tasks[0];current.timeouts.delete(id);await task.fn();
    assert.ok(reads>0,'Foreground activation checks the real service');assert.equal(current.app.run('cachedWaits'),0,'A verified local account must not flash a blocking sync dialog');
  });
  await check("A reachable Cloud service can synchronize despite a stale offline navigator hint",async()=>{
    const server=cloud(),state=await pairedOfflineAccount(server);
    state.local.app.run('navigator.onLine=false;appStorage.setItem("vokabelkarten-accent","blue")');
    await automaticMinute(state.local);
    assert.equal((await engine(server).pull(server.head))["vokabelkarten-accent"],'blue');
  });
  await check("A saved local setting schedules a batched background upload without the manual button or minute timer",async()=>{
    const server=cloud(),state=await pairedOfflineAccount(server),current=state.local;
    current.app.run('navigator.onLine=true');const before=new Set(current.timeouts.keys());
    current.app.run('appStorage.setItem("vokabelkarten-accent","blue")');
    const scheduled=[...current.timeouts].filter(([id,t])=>!before.has(id)&&t.ms>0&&t.ms<=60000);
    assert.equal(scheduled.length,1,'A local write itself must arm exactly one Cloud task');
    const [id,task]=scheduled[0];current.timeouts.delete(id);current.advanceTime(task.ms);await task.fn();
    assert.equal((await engine(server).pull(server.head))["vokabelkarten-accent"],'blue');
  });
  await check("Damaged cache confirmation stays blocked without deleting account data or switching to guest",async()=>{
    const server=cloud(),state=await pairedOfflineAccount(server),key=workspace.prefix+'account:userA:sync';
    state.stored.set(key,'{damaged confirmation');
    const current=controllerApp(state.stored,state.session,state.sdk);
    assert.equal(current.app.get('cloudDecision').hidden,false,'An unverified cache needs a blocking, recoverable account state');
    assert.equal(current.app.run('cloudCanUseLocalData()'),false);
    assert.equal(state.session.getItem(workspace.activeKey),'userA');assert.equal(state.stored.get(key),'{damaged confirmation');
    await current.app.run('cloudAuthChanged({uid:"userA",name:"Test A"})');
    assert.equal(current.app.run('cloudEngine'),null,'Damaged account confirmation cannot leave a transport available for an unsafe later retry');
    await current.app.run('cloudSynchronize(true)');
    assert.deepEqual(server.head,state.reference);
  });
  await check("A cached vocabulary exercise offers exact Continue after matching account confirmation",async()=>{
    const server=cloud(),state=await pairedOfflineAccount(server);
    state.local.app.run('chooseLearningMode(groups[0].entries.slice(0,2));startModeSession("write");typedAnswer.value="saved offline draft";saveProgress();navigator.onLine=true');
    await state.local.app.run('cloudSynchronize(true)');
    const current=controllerApp(state.stored,state.session,state.sdk);
    await current.app.run('cloudAuthChanged({uid:"userA",name:"A"})');
    assert.equal(current.app.get('homeResumeButton').hidden,false,'The confirmed account can resume its local lesson');
    await current.app.get('homeResumeButton').click();
    assert.equal(current.app.run('currentScreen.id'),'quizScreen');assert.equal(current.app.get('typedAnswer').value,'saved offline draft');
  });
  await check("Reload without writable history keeps the previous account hidden", async () => {
    const server = cloud(), state = await pairedOfflineAccount(server);
    const configure = (_raw, ctx, win) => {
      ctx.navigator.onLine = false;
      win.history = { state: null, replaceState() { throw Error("History unavailable"); } };
    };
    const previous = controllerApp(state.stored, state.session, state.sdk, configure);
    await previous.app.run('cloudAuthChanged({uid:"userA",name:"A"})');
    previous.app.run('cloudFlush = () => { throw Error("Synthetic save failure"); };');
    await previous.app.run('cloudAuthChanged({uid:"userB",name:"B"})');
    assert.equal(previous.reloads(), 0);
    assert.equal(state.session.getItem(workspace.activeKey), "userA");
    const before = Object.fromEntries([...state.stored].filter(([key]) => key.includes("userA")));
    const reopened = controllerApp(state.stored, state.session, state.sdk, configure);
    assert.equal(reopened.app.run("cloudCanUseLocalData()"), false, "Startup cannot reveal the previous account");
    assert.equal(reopened.app.get("cloudDecision").hidden, false);
    assert.ok(reopened.app.run('document.body.classList.contains("cloud-account-unconfirmed")'));
    await reopened.app.run('cloudAuthChanged(null)');
    assert.equal(reopened.app.run("cloudCanUseLocalData()"), false, "No SDK identity must fail closed");
    assert.equal(reopened.app.get("cloudDecision").hidden, false);
    assert.equal(reopened.app.get("cloudRetry").textContent, "Mit Google anmelden");
    await reopened.app.run('cloudAuthChanged({uid:"userB",name:"B"})');
    assert.equal(reopened.app.run("cloudCanUseLocalData()"), false);
    assert.equal(reopened.reloads(), 1);
    assert.equal(state.session.getItem(workspace.activeKey), null);
    for (const [key, value] of Object.entries(before)) assert.equal(state.stored.get(key), value, key);
    assert.deepEqual(server.head, state.reference);
  });
  await check("Only a matching SDK account opens the cache without waiting for the server",async()=>{
    const server=cloud(),state=await pairedOfflineAccount(server);
    let finishRead;
    const response = new Promise(resolve => { finishRead = resolve; });
    const sdk = {...state.sdk, head: () => response };
    const current=controllerApp(state.stored,state.session,sdk,(_raw,ctx)=>{ctx.navigator.onLine=false;});
    assert.equal(current.app.get('cloudDecision').hidden,false);
    assert.equal(current.app.run('launchReady'),false);assert.equal(current.app.run('cloudUser'),null);
    assert.equal(current.app.run('cloudCanUseLocalData()'),false);
    const confirming = current.app.run('cloudAuthChanged({uid:"userA",name:"A"})');
    assert.equal(current.app.run('cloudCanUseLocalData()'),true);
    finishRead(state.reference);
    await confirming;
    current.app.run('appStorage.setItem("vokabelkarten-accent","blue")');
    assert.equal(current.app.run('cloudWorkspace.collect()["vokabelkarten-accent"]'),'blue');
    await current.app.run('cloudAuthChanged(null)');
    assert.equal(current.app.run('cloudWorkspace.uid'),'userA');assert.equal(state.session.getItem(workspace.activeKey),'userA');
    assert.equal(current.app.run('cloudCanUseLocalData()'),false,'No authenticated UID must keep local account data hidden');
    assert.equal(current.app.run('cloudEngine'),null);assert.deepEqual(server.head,state.reference);
  });
  await check("Elapsed foreground time during a slow Cloud request cannot block an otherwise valid upload",async()=>{
    const server=cloud(),state=await pairedOfflineAccount(server);
    const head=state.sdk.head;
    state.sdk.head=async(...args)=>{state.local.app.tick(250);return head(...args);};
    state.local.app.run('navigator.onLine=true;usageStartedAt=performance.now();appStorage.setItem("vokabelkarten-accent","green")');
    await state.local.app.run('cloudSynchronize(true)');
    assert.equal((await engine(server).pull(server.head))["vokabelkarten-accent"],"green",state.local.app.get("cloudStatus").textContent);
    assert.ok(!/nicht sicher|inzwischen geändert/.test(state.local.app.get("cloudStatus").textContent));
  });
  await check("Automatic minute ticks send saved settings, preserve edits during upload and skip unchanged data",async()=>{
    const server=cloud(),state=await pairedOfflineAccount(server);
    const publish=state.sdk.publish;let changeDuringUpload=true;
    state.sdk.publish=async(...args)=>{
      if(changeDuringUpload){changeDuringUpload=false;state.local.app.run('appStorage.setItem("vokabelkarten-accent","green")');}
      return publish(...args);
    };
    state.local.app.run('navigator.onLine=true;appStorage.setItem("vokabelkarten-accent","orange")');
    assert.equal(state.local.app.run("cloudDirty"),true,"Saving a setting marks the account for automatic synchronization");
    assert.ok(state.local.app.run("cloudRetryAt<=Date.now()"),"No failure backoff blocks a healthy account");
    await automaticMinute(state.local);
    assert.equal((await engine(server).pull(server.head))["vokabelkarten-accent"],"orange",state.local.app.get("cloudStatus").textContent);
    assert.equal(state.local.app.run('appStorage.getItem("vokabelkarten-accent")'),"green");
    assert.equal(state.local.app.run("cloudDirty"),true,"The new setting remains queued locally");
    await automaticMinute(state.local);
    assert.equal((await engine(server).pull(server.head))["vokabelkarten-accent"],"green");
    const sequence=server.head.sequence,writes=server.writes.length;
    await automaticMinute(state.local);
    assert.equal(server.head.sequence,sequence);assert.equal(server.writes.length,writes);
  });
  await check("Moving foreground time during a three-way replay remains counted exactly once",async()=>{
    const server=cloud(),state=await pairedOfflineAccount(server);
    state.local.app.run('appStorage.setItem(usageStorageKey,JSON.stringify({version:1,days:[["2026-10-25",1300]]}));');
    state.other.app.run('appStorage.setItem(usageStorageKey,JSON.stringify({version:1,days:[["2026-10-25",1500]]}));');
    await engine(server).push(JSON.parse(state.other.app.run("JSON.stringify(cloudWorkspace.collect())")),state.reference);
    const head=state.sdk.head;state.sdk.head=async(...args)=>{state.local.app.tick(250);return head(...args);};
    state.local.app.run('navigator.onLine=true;usageStartedAt=performance.now()');
    await state.local.app.run('cloudSynchronize(true)');
    assert.equal(state.local.reloads(),1,state.local.app.get("cloudStatus").textContent);
    const remote=await engine(server).pull(server.head);
    assert.equal(JSON.parse(remote["vokabelkarten-usage-v1"]).days[0][1],1800);
    const local=JSON.parse(state.local.app.run('JSON.stringify(cloudWorkspace.accountData("userA"))'));
    const day=state.local.app.run('localUsageDay(Date.now())');
    assert.equal(new Map(JSON.parse(local["vokabelkarten-usage-v1"]).days).get(day),250,"Request time remains a separate durable addition");
  });
  await check("A successful manual retry clears an old failure delay so the next minute sends new settings",async()=>{
    const server=cloud(),state=await pairedOfflineAccount(server);
    state.local.app.run('navigator.onLine=true;appStorage.setItem("vokabelkarten-accent","green")');
    server.fail(Object.assign(Error("temporary network loss"),{code:"unavailable"}));
    await state.local.app.run('cloudSynchronize(true)');
    assert.ok(state.local.app.run('cloudRetryAt>Date.now()'));
    server.fail(null);await state.local.app.run('cloudSynchronize(true)');
    assert.equal((await engine(server).pull(server.head))["vokabelkarten-accent"],"green");
    state.local.app.run('appStorage.setItem("vokabelkarten-accent","orange")');
    await automaticMinute(state.local);
    assert.equal((await engine(server).pull(server.head))["vokabelkarten-accent"],"orange","Successful recovery must not leave a five-minute pause behind");
  });
  await check("A real edit during a remote read prevents stale adoption and retries automatically next minute",async()=>{
    const server=cloud(),state=await pairedOfflineAccount(server);let edit=true;
    const head=state.sdk.head;
    state.sdk.head=async(...args)=>{
      if(edit){edit=false;state.local.app.run('appStorage.setItem("vokabelkarten-accent","green")');}
      return head(...args);
    };
    state.local.app.run('navigator.onLine=true');await state.local.app.run('cloudSynchronize(true)');
    assert.equal(state.local.reloads(),0,"A stale remote snapshot cannot replace the newer local input");
    assert.equal(state.local.app.run('appStorage.getItem("vokabelkarten-accent")'),"green");
    assert.equal(server.head.sequence,state.reference.sequence);
    await automaticMinute(state.local);
    assert.equal((await engine(server).pull(server.head))["vokabelkarten-accent"],"green");
  });
  await check("A clean snapshot cannot clear the dirty flag of a setting saved during its server check",async()=>{
    const server=cloud(),state=await pairedOfflineAccount(server);
    state.local.app.run('navigator.onLine=true');await state.local.app.run('cloudSynchronize(true)');
    state.local.app.run('cloudFlush()');
    assert.equal(state.local.app.run('LearnnovasCloudWorkspace.canonical(cloudWorkspace.collect())===LearnnovasCloudWorkspace.canonical(cloudMeta.base)'),true);
    const head=state.sdk.head;let edit=true;
    state.sdk.head=async(...args)=>{
      if(edit){edit=false;state.local.app.run('appStorage.setItem("vokabelkarten-accent","green")');}
      return head(...args);
    };
    state.local.app.run('appStorage.setItem(usageStorageKey,appStorage.getItem(usageStorageKey))');
    await automaticMinute(state.local);
    assert.equal(state.local.app.run("cloudDirty"),true,"A setting saved during a clean check must remain queued");
    assert.equal(state.local.app.run('appStorage.getItem("vokabelkarten-accent")'),"green");
    await automaticMinute(state.local);
    assert.equal((await engine(server).pull(server.head))["vokabelkarten-accent"],"green");
  });
  await check("Completed self-controlled and legacy paper results validate through the Cloud controller and transport",async()=>{
    const app=welcomeApp();app.run('cloudWelcomeClose();chooseLearningMode(groups[0].entries.slice(0,2));startModeSession("paper");paperState.stage="review";paperState.answers.forEach((a,i)=>{a.selfCorrect=i===0;a.confirmed=true;});evaluatePaperTest();saveProgress()');
    const snapshot=JSON.parse(app.run('JSON.stringify(cloudWorkspace.collect())'));
    app.ctx.cloudPaperSnapshot=snapshot;app.run('cloudValidate(cloudPaperSnapshot)');
    const server=cloud(),client=engine(server),head=await client.push(snapshot,null),remote=await client.pull(head);
    app.ctx.cloudPaperSnapshot=remote;app.run('cloudValidate(cloudPaperSnapshot)');
    assert.equal(app.run('paperState.result.correct'),1);assert.equal(app.run('paperState.result.incorrect'),1);
    assert.deepEqual(JSON.parse(app.run('JSON.stringify(cloudWorkspace.collect())')),snapshot,'Validation never rewrites local results');
    app.run('var legacy=JSON.parse(JSON.stringify(paperState));delete legacy.reviewMethod;delete legacy.reviewIndex;legacy.answers.forEach((a,i)=>{delete a.selfCorrect;a.text=legacy.tasks[i].english;a.confirmed=true;});paperState=paperCodec.read(legacy);saveProgress()');
    app.run('cloudValidate(cloudWorkspace.collect())');assert.equal(app.run('paperState.result.correct'),2,'Historical automatic results retain their original grading contract');
  });
  await check("A regular paper-help flag survives cloud roundtrip, backup and account generations byte for byte", async () => {
    const app=welcomeApp(); app.run("cloudWelcomeClose(); chooseLearningMode(groups[0].entries.slice(0,2)); startModeSession('paper'); beginPaperTest()");
    const snapshot=JSON.parse(app.run("JSON.stringify(cloudWorkspace.collect())"));
    assert.equal(snapshot['learnnovas-paper-help-seen-v1'],'yes');
    const server=cloud(),client=engine(server),head=await client.push(snapshot,null),pulled=await client.pull(head);
    assert.deepEqual({...pulled},snapshot); assert.ok(head);
    const raw=mem(snapshot),session=mem(),guest=workspace.create(raw,session,{uuid:()=>"paper-backup"});
    const key=guest.backup('before account',snapshot);assert.deepEqual(JSON.parse(raw.getItem(key)).data,snapshot);
    guest.adopt('userA',snapshot,null);assert.deepEqual({...workspace.create(raw,session).collect()},snapshot);
    assert.equal(raw.getItem('learnnovas-paper-help-seen-v1'),'yes');
    assert.throws(()=>workspace.validate({'learnnovas-paper-help-seen-v1':'yesterday'}),/Unzulässig|Ungültig/);
    assert.throws(()=>workspace.validate({'vokabelkarten-progress-v1':'yes'}),SyntaxError);
  });
  await check("Guest storage keys/data stay unchanged; secrets and photos are not included", () => {
    const raw = mem({ ...data, "firebase:authUser:key": "private-token", "photo": "private-photo" }), session = mem();
    const guest = workspace.create(raw, session, { uuid: () => "first" });
    assert.deepEqual({ ...guest.collect() }, data); assert.equal(guest.uid, null);
    guest.storage.setItem("vokabelkarten-theme-v1", "light"); assert.equal(raw.getItem("vokabelkarten-theme-v1"), "light");
    assert.equal(session.length, 0); assert.equal(raw.length, 4);
  });
  await check("Account imports preserve guest data, isolate UIDs and reload the full workspace", () => {
    const raw = mem(data), session = mem(), guest = workspace.create(raw, session, { uuid: () => "generation-a" });
    guest.adopt("userA", { ...data, "vokabelkarten-theme-v1": "light" }, null);
    const first = workspace.create(raw, session);
    assert.equal(first.uid, "userA"); assert.equal(first.storage.getItem("vokabelkarten-theme-v1"), "light");
    first.storage.setItem("vokabelkarten-accent", "blue");
    assert.equal(raw.getItem("vokabelkarten-accent"), "orange");
    const otherSession = mem(); const guestB = workspace.create(raw, otherSession, { uuid: () => "generation-b" });
    guestB.adopt("userB", { "vokabelkarten-theme-v1": "dark" }, null);
    const second = workspace.create(raw, otherSession); assert.equal(second.storage.getItem("vokabelkarten-accent"), null);
    assert.equal(first.storage.getItem("vokabelkarten-accent"), "blue");
    first.leave(); assert.equal(workspace.create(raw, session).uid, null);
  });
  await check("A stale tab cannot write or synchronize a replaced generation", () => {
    let id = 0; const raw = mem(data), session = mem(); const guest = workspace.create(raw, session, { uuid: () => "g-" + ++id });
    guest.adopt("userA", data, null); const old = workspace.create(raw, session);
    guest.adopt("userA", { ...data, "vokabelkarten-accent": "blue" }, data);
    assert.throws(() => old.storage.setItem("vokabelkarten-accent", "red"), /ander|neu laden/);
    assert.throws(() => old.collect(), /ander|neu laden/);
    assert.equal(workspace.create(raw, session).storage.getItem("vokabelkarten-accent"), "blue");
  });
  await check("Quota failures in staging/backup never replace the active workspace or guest data", () => {
    const raw = mem(data), session = mem(); let id = 0; const guest = workspace.create(raw, session, { uuid: () => "g-" + ++id });
    guest.adopt("userA", data, null); const before = raw.getItem(workspace.prefix + "account:userA:generation");
    const write = raw.setItem; raw.setItem = (key, value) => { if (key.includes("data:g-2")) throw Error("QuotaExceeded"); write(key, value); };
    assert.throws(() => guest.adopt("userA", { ...data, "vokabelkarten-accent": "blue" }, data), /Quota/);
    assert.equal(raw.getItem(workspace.prefix + "account:userA:generation"), before);
    assert.equal(raw.getItem("vokabelkarten-accent"), "orange");
    raw.setItem = () => { throw Error("QuotaExceeded"); };
    assert.throws(() => guest.backup("test", data), /Quota/);
  });
  await check("Missing storage and invalid imports fail safely without accepting arbitrary keys", () => {
    assert.throws(() => workspace.validate({ password: "secret" }), /Unzulässig/);
    assert.throws(() => workspace.validate({ "vokabelkarten-usage-v1": "bad JSON" }), SyntaxError);
    assert.throws(() => workspace.validate({ "vokabelkarten-theme-v1": 4 }), /Unzulässig/);
    const raw = mem(data), session = mem(); session.setItem(workspace.activeKey, "invalid/uid");
    assert.equal(workspace.create(raw, session).uid, null);
  });
  await check("Three-way merge preserves one-sided edits and refuses simultaneous list/statistic edits", () => {
    const base = { ...data, "vokabelkarten-usage-v1": '{"version":1,"days":[]}' };
    const a = { ...base, "vokabelkarten-accent": "blue" }, b = { ...base, "vokabelkarten-theme-v1": "light" };
    const result = merge.merge(a, b, base); assert.equal(result.conflicts.length, 0);
    assert.equal(result.data["vokabelkarten-accent"], "blue"); assert.equal(result.data["vokabelkarten-theme-v1"], "light");
    assert.ok(merge.merge({ ...base, "vokabelkarten-usage-v1": "1" }, { ...base, "vokabelkarten-usage-v1": "2" }, base).conflicts.length);
    assert.ok(merge.merge({ "learnnovas-custom-vocabulary-v1": "A" }, { "learnnovas-custom-vocabulary-v1": "B" }).conflicts.length);
  });
  await check("Existing journals merge by IDs without double counting; historical bases are not guessed", () => {
    const raw = mem(), first = progress.create(raw, { randomUUID: () => "first", now: () => 10 });
    const card = { id: "school-1", english: "apple", german: "Apfel" };
    first.rate(card, false, true, true, 10);
    first.save({ version: 1, words: [], session: null }, null);
    const a = workspace.collect(raw), copied = mem(a), second = progress.create(copied, { randomUUID: () => "second", now: () => 20 });
    second.rate(card, true, true, false, 20); second.save({ version: 1, words: [], session: null }, null);
    const joined = merge.merge(a, workspace.collect(copied)); assert.equal(joined.conflicts.length, 0);
    const restored = progress.create(mem(joined.data));
    const record = new Map(restored.words()).get(card.id); assert.equal(record.correct, 1); assert.equal(record.incorrect, 1);
    const different = { ...a, [progress.baseKey]: JSON.stringify({ version: 1, progress: { version: 1, words: [] }, resumeRaw: null }) };
    assert.ok(merge.merge(a, different).conflicts.includes(progress.baseKey));
  });
  await check("Unicode block edges retain BOM, supplementary characters and lone surrogates", async () => {
    const key = "vokabelkarten-release-seen-v1";
    const prefix = JSON.stringify({ version: 1, data: { [key]: "" } }).indexOf('""') + 1;
    for (const edge of [99994, 99995, 99996, 99997, 99998, 99999, 100000, 100001, 200000]) {
      const server = cloud(), worker = engine(server);
      const original = { [key]: "a".repeat(edge - prefix) + "\uFEFF😀𐐷é漢\ud800x\udfff" + "🧪\uFEFFäe\u0301漢".repeat(17000) };
      const ref = await worker.push(original, null);
      assert.ok(server.chunks.size > 1);
      for (const { payload } of server.chunks.values()) assert.ok(new TextEncoder().encode(payload).byteLength <= 100000);
      assert.deepEqual({ ...await engine(server).pull(ref) }, original, "Round-trip at byte " + edge);
    }
  });
  await check("Workspace switch and logout failures keep prior account hidden until reload", async () => {
    for (const failure of ["flush", "leave", "logout"]) {
      const raw = mem(data), session = mem();
      workspace.create(raw, session).adopt("userA", data, null);
      let failLeave = failure === "leave";
      const remove = session.removeItem;
      session.removeItem = key => {
        if (failLeave && key === workspace.activeKey) throw Error("synthetic session write failure");
        return remove(key);
      };
      const stored = new Map(Array.from({ length: raw.length }, (_, i) => [raw.key(i), raw.getItem(raw.key(i))]));
      const server = cloud();
      let allowLogout = false;
      const sdk = { ...server.transport, watch: () => () => {}, logout: async () => {
        if (!allowLogout) throw Error("synthetic storage failure");
      } };
      const history = { state: { preserved: true }, replaceState(state) { this.state = state; } };
      const current = controllerApp(stored, session, sdk, (_raw, _ctx, win) => { win.history = history; });
      const before = [...stored];
      const { app } = current;
      app.run('const originalFlushForTest = cloudFlush;');
      if (failure === "flush") app.run('cloudFlush = () => { throw Error("synthetic"); };');
      if (failure === "logout") await app.run("cloudLogout()");
      else await app.run('cloudAuthChanged({ uid: "userB" }).catch(cloudError)');
      assert.ok(app.run('document.body.classList.contains("cloud-account-locked")'), failure);
      assert.equal(app.run('document.getElementById("appContent").getAttribute("inert")'), "");
      assert.equal(app.run('document.getElementById("cloudDecision").hidden'), false);
      assert.match(app.run('document.getElementById("cloudDecisionInfo").textContent'), /Seite geöffnet/);
      assert.equal(current.reloads(), 0);
      assert.deepEqual([...stored], before);
      assert.equal(history.state.learnsthAccountTransition, failure === "logout" ? "logout" : "switch");
      assert.equal(history.state.preserved, true);
      const restarted = controllerApp(stored, session, sdk, (_raw, _ctx, win) => { win.history = history; });
      assert.ok(restarted.app.run('document.body.classList.contains("cloud-account-locked")'));
      assert.equal(restarted.app.run('document.getElementById("appContent").getAttribute("inert")'), "");
      await app.run("cloudAuthChanged(null);");
      assert.ok(app.run('document.body.classList.contains("cloud-account-locked")'));
      app.run('cloudFlush = originalFlushForTest;');
      failLeave = false;
      allowLogout = true;
      await app.run("cloudRetrySync()");
      assert.equal(current.reloads(), 1);
      assert.deepEqual({ ...history.state }, { preserved: true });
      assert.equal(session.getItem(workspace.activeKey), null);
      assert.deepEqual([...stored].filter(([key]) => key.includes("userA")), before.filter(([key]) => key.includes("userA")));
      assert.equal(server.writes.length, 0);
    }
  });
  await check("Snapshots round-trip through verified immutable blocks and preserve Unicode at boundaries", async () => {
    const server = cloud(), worker = engine(server);
    const large = { "vokabelkarten-release-seen-v1": "😀é漢".repeat(40000) };
    const reference = await worker.push(large, null), restored = await worker.pull(reference);
    assert.deepEqual({ ...restored }, large); assert.ok(server.chunks.size > 1);
    for (const item of server.chunks.values()) assert.ok(new TextEncoder().encode(item.payload).length <= 100000);
    const before = server.writes.length; await worker.push(large, reference); assert.equal(server.writes.length, before);
  });
  await check("Concurrent remote heads refuse overwrite and keep both immutable revisions", async () => {
    const server = cloud(), a = engine(server), b = engine(server);
    const first = await a.push(data, null);
    await a.push({ ...data, "vokabelkarten-accent": "blue" }, first);
    const current = server.head;
    await assert.rejects(b.push({ ...data, "vokabelkarten-accent": "pink" }, first), /conflict/);
    assert.deepEqual(server.head, current); assert.equal(server.revisions.size, 3);
  });
  await check("Offline/quota failures retain the local durable queue and allow later retry", async () => {
    const server = cloud(), worker = engine(server), raw = mem(data); server.fail(Object.assign(Error("offline"), { code: "unavailable" }));
    await assert.rejects(worker.push(workspace.collect(raw), null), /offline/);
    assert.deepEqual({ ...workspace.collect(raw) }, data); assert.equal(server.head, null);
    server.fail(null); const reference = await worker.push(workspace.collect(raw), null); assert.deepEqual({ ...await worker.pull(reference) }, data);
  });
  await check("Corrupt/incomplete downloads are rejected before workspace adoption", async () => {
    const server = cloud(), worker = engine(server), reference = await worker.push(data, null);
    const id = [...server.chunks.keys()][0]; server.chunks.get(id).payload += "tampered";
    await assert.rejects(worker.pull(reference), /Beschädigt/);
    server.chunks.delete(id); await assert.rejects(worker.pull(reference), /Beschädigt/);
  });
  await check("Interrupted multi-block upload preserves the published snapshot and retries without rewriting accepted blocks", async () => {
    const server = cloud(), worker = engine(server), key = "vokabelkarten-release-seen-v1";
    const original = { ...data, [key]: "alt" };
    const oldHead = await worker.push(original, null);
    const next = { ...data, [key]: "ä🧪\uFEFF𐐷".repeat(24000) };
    const put = server.transport.putChunk;
    let calls = 0, accepted;
    server.transport.putChunk = async (uid, id, value) => {
      if (++calls === 2) throw Object.assign(Error("synthetic network interruption"), { code: "unavailable" });
      await put(uid, id, value); accepted ??= id;
    };
    await assert.rejects(worker.push(next, oldHead), /network interruption/);
    assert.equal(calls, 2);
    assert.ok(server.chunks.has(accepted));
    assert.deepEqual(server.head, oldHead);
    assert.equal(server.revisions.size, 1, "A partial write must not create a revision");
    assert.deepEqual({ ...await engine(server).pull(oldHead) }, original);
    const nextHead = await worker.push(next, oldHead);
    assert.equal(nextHead.sequence, oldHead.sequence + 1);
    assert.equal(nextHead.previousRevision, oldHead.revision);
    assert.equal(server.writes.filter(([, id]) => id === accepted).length, 1);
    assert.deepEqual({ ...await engine(server).pull(nextHead) }, next);
  });
  await check("Account generation guards reject stale asynchronous uploads", async () => {
    const server = cloud(); let active = true;
    const worker = engine(server, "userA", () => { if (!active) throw Error("stale session"); });
    const original = server.transport.putChunk;
    server.transport.putChunk = async (...args) => { await original(...args); active = false; };
    await assert.rejects(worker.push(data, null), /stale/); assert.equal(server.head, null);
    assert.ok(server.writes.every(([uid]) => uid === "userA"));
  });
  await check("A revision with valid blocks in the wrong order is rejected without adopting its data", async () => {
    const server = cloud(), worker = engine(server), key = "vokabelkarten-release-seen-v1";
    const original = { ...data, [key]: "a".repeat(110000) + "b".repeat(110000) };
    const reference = await worker.push(original, null);
    const revision = server.revisions.get(reference.revision);
    assert.ok(revision.chunks.length >= 3);
    const ordered = revision.chunks.slice();
    [revision.chunks[0], revision.chunks[1]] = [revision.chunks[1], revision.chunks[0]];
    await assert.rejects(engine(server).pull(reference), /Cloud-Prüfsumme stimmt nicht/);
    revision.chunks = ordered;
    assert.deepEqual({ ...await engine(server).pull(reference) }, original);
  });
  await check("All previous guest modes keep functioning with the new storage port; Google is optional", () => {
    const html = fs.readFileSync("outputs/index.html", "utf8"), app = createApp(html);
    app.run('chooseLearningMode(groups[0].entries.slice(0,2)); startModeSession("write");');
    assert.equal(app.run("learningMode"), "write"); assert.equal(app.get("quizScreen").hidden, false);
    assert.equal(app.run("cloudSDK"), null); assert.equal(app.run("cloudWorkspace.uid"), null);
    assert.equal(app.get("cloudSignIn").hidden, false);
    app.run('cloudValidate(cloudWorkspace.collect())');
    const serialized = app.run('JSON.stringify(cloudWorkspace.collect())');
    const source = mem(JSON.parse(serialized)); assert.ok(progress.create(source).read());
  });
  await check("Cloud validation reuses list/progress validators and rejects damaged source data", () => {
    const app = createApp(fs.readFileSync("outputs/index.html", "utf8"));
    assert.throws(() => app.run('cloudValidate({"learnnovas-custom-vocabulary-v1":"{\\"version\\":1,\\"lists\\":false,\\"archive\\":[]}"})'), /beschädigt/);
    assert.throws(() => app.run('cloudValidate({"vokabelkarten-usage-v1":"{\\"version\\":1,\\"days\\":[[\\"bad\\",-1]]}"})'), /Ungültig/);
  });
  await check("First visit offers optional Google login without initializing Firebase or changing guest learning data", () => {
    const stored = new Map(Object.entries(data)), app = welcomeApp(stored);
    assert.equal(app.run("cloudWelcomeOpen"), true); assert.equal(app.get("cloudWelcome").hidden, false);
    assert.equal(stored.get(workspace.prefix + "welcome-seen"), "1");
    assert.equal(app.run("cloudSDK"), null); assert.equal(app.run("cloudUser"), null); assert.equal(app.run("cloudChoice"), null);
    assert.equal(app.run("cloudWorkspace.uid"), null);
    for (const [key, value] of Object.entries(data)) assert.equal(stored.get(key), value);
    assert.equal(workspace.allowed(workspace.prefix + "welcome-seen"), false);
  });
  await check("Later, close, Escape and backdrop dismiss the welcome and leave all local modes available", async () => {
    for (const path of ["later", "close", "escape", "backdrop"]) {
      const app = welcomeApp(new Map(Object.entries(data)), { nativeDialog: path === "escape" });
      const before = app.run("JSON.stringify(cloudWorkspace.collect())");
      if (path === "later") await app.get("cloudWelcomeLater").click();
      else if (path === "close") await app.get("cloudWelcomeClose").click();
      else if (path === "escape") await app.get("cloudWelcome").dispatch("cancel");
      else await app.get("cloudWelcome").dispatch("click", { clientX: -1, clientY: -1 });
      assert.equal(app.run("cloudWelcomeOpen"), false, path); assert.equal(app.get("cloudWelcome").hidden, true, path);
      assert.notEqual(app.document.activeElement?.closest("#cloudWelcome"), app.get("cloudWelcome"), "Focus leaves the hidden dialog: " + path);
      assert.equal(app.run("cloudSDK"), null, path); assert.equal(app.run("JSON.stringify(cloudWorkspace.collect())"), before, path);
      app.run('chooseLearningMode(groups[0].entries.slice(0,2)); startModeSession("write");');
      assert.equal(app.run("learningMode"), "write", path); assert.equal(app.get("quizScreen").hidden, false, path);
      app.run("cloudWelcomeStart()"); assert.equal(app.run("cloudWelcomeOpen"), false, path);
    }
  });
  await check("Welcome is not repeated on navigation or reopening, and existing account sessions are skipped", async () => {
    const stored = new Map(), first = welcomeApp(stored);
    await first.get("cloudWelcomeLater").click();
    first.run("showScreen(settingsScreen); cloudWelcomeStart();"); assert.equal(first.run("cloudWelcomeOpen"), false);
    assert.equal(first.get("cloudSignIn").hidden, false);
    const reopened = welcomeApp(stored); assert.equal(reopened.run("cloudWelcomeOpen"), false);
    assert.equal(reopened.run("cloudSDK"), null);
    const enabled = welcomeApp(new Map([[workspace.prefix + "enabled", "1"]]));
    assert.equal(enabled.run("cloudWelcomeOpen"), false);
    const raw = mem(), session = mem(); workspace.create(raw, session, { uuid: () => "welcome-account" }).adopt("userA", data, null);
    const account = welcomeApp(new Map(Array.from({ length: raw.length }, (_, index) => [raw.key(index), raw.getItem(raw.key(index))])), {
      configureStorage(_raw, _ctx, win) { win.sessionStorage = session; }
    });
    assert.equal(account.run("cloudWorkspace.uid"), "userA"); assert.equal(account.run("cloudWelcomeOpen"), false);
  });
  await check("Blocked or full storage never prevents dismissing the welcome or continuing locally", async () => {
    for (const failure of ["blocked", "full"]) {
      const app = welcomeApp(new Map(), { configureStorage(raw) {
        if (failure === "blocked") raw.getItem = () => { throw Error("SecurityError"); };
        else {
          const original = raw.setItem;
          raw.setItem = (key, value) => { if (key === workspace.prefix + "welcome-seen") throw Error("QuotaExceeded"); original(key, value); };
        }
      } });
      assert.equal(app.run("cloudWelcomeOpen"), true, failure);
      await app.get("cloudWelcomeLater").click(); assert.equal(app.run("cloudWelcomeOpen"), false, failure);
      app.run("cloudWelcomeStart()"); assert.equal(app.run("cloudWelcomeOpen"), false, failure);
      assert.equal(app.run("cloudSDK"), null, failure);
      assert.equal(app.run("cloudWorkspace.uid"), null, failure);
    }
  });
  await check("Login begins only on an explicit click; errors remain visible and the pending dialog can be closed", async () => {
    let logins = 0, settle;
    const app = welcomeApp(new Map(), { configureStorage(_raw, ctx) {
      ctx.mockSDK = { login: () => { logins++; return new Promise((_resolve, reject) => { settle = reject; }); } };
    } });
    app.run("cloudSDK = mockSDK"); assert.equal(logins, 0);
    await app.get("cloudWelcome").dispatch("click", { target: app.get("cloudWelcomeStatus") });
    assert.equal(app.run("cloudWelcomeOpen"), true); assert.equal(logins, 0);
    const pending = app.get("cloudWelcomeSignIn").click();
    assert.equal(logins, 1); assert.equal(app.get("cloudWelcomeSignIn").disabled, true);
    assert.equal(app.get("cloudWelcomeLater").disabled, false); assert.equal(app.get("cloudWelcomeClose").disabled, false);
    settle(Object.assign(Error("blocked"), { code: "auth/popup-blocked" })); await pending;
    assert.equal(app.run("cloudWelcomeOpen"), true); assert.equal(app.get("cloudWelcomeSignIn").disabled, false);
    assert.match(app.get("cloudWelcomeStatus").textContent, /blockiert|Pop-ups/);
    const next = app.get("cloudWelcomeSignIn").click(); await app.get("cloudWelcomeClose").click();
    assert.equal(app.run("cloudWelcomeOpen"), false); settle(Object.assign(Error("cancelled"), { code: "auth/popup-closed-by-user" })); await next;
    assert.equal(app.run("cloudWelcomeOpen"), false); assert.equal(app.run("cloudChoice"), null);
  });
  await check("Local HTML login limitations are displayed inside the welcome without blocking local use", async () => {
    const app = welcomeApp(new Map(), { configureStorage(_raw, ctx) { ctx.location.protocol = "file:"; } });
    await app.get("cloudWelcomeSignIn").click();
    assert.equal(app.run("cloudWelcomeOpen"), true); assert.equal(app.run("cloudSDK"), null);
    assert.match(app.get("cloudWelcomeStatus").textContent, /HTTPS/);
    await app.get("cloudWelcomeLater").click(); assert.equal(app.run("cloudWelcomeOpen"), false);
  });
  await check("An empty Google account asks for its first import after closing the welcome", async () => {
    const server = cloud(), app = welcomeApp(new Map(), { nativeDialog: true, configureStorage(_raw, ctx) {
      ctx.mockSDK = { ...server.transport, watch: () => () => {} };
    } });
    app.run("cloudSDK = mockSDK"); await app.run('cloudAuthChanged({uid:"userA",name:"Test"})');
    assert.equal(app.run("cloudWelcomeOpen"), false); assert.equal(app.get("cloudWelcome").hidden, true);
    assert.ok(app.run("cloudChoice")); assert.equal(server.head, null); assert.equal(app.run("cloudWorkspace.uid"), null);
  });
  await check("First import remains explicit; cancelling logs out instead of using guest data while signed in", async () => {
    const server = cloud(), session = mem(); let reloads = 0, logouts = 0;
    const sdk = { ...server.transport, watch: () => () => {}, logout: async () => { logouts++; } };
    const app = createApp(fs.readFileSync("outputs/index.html", "utf8"), new Map(), "browser", { configureStorage(raw, ctx, win) {
      win.sessionStorage = session; win.location = { reload: () => { reloads++; } };
      ctx.crypto = crypto; ctx.TextEncoder = TextEncoder; ctx.mockSDK = sdk;
    } });
    app.run("cloudSDK = mockSDK");
    await app.run('cloudAuthChanged({uid:"userA",name:"Test"})');
    assert.ok(app.run("cloudChoice")); assert.equal(server.head, null);
    await app.run("cloudCloseChoice()"); assert.equal(session.length, 0); assert.equal(reloads, 1);
    assert.equal(logouts, 1); assert.equal(app.run("cloudUser"), null); assert.equal(server.head, null);
    await app.run('cloudAuthChanged({uid:"userA",name:"Test"})');
    const guest = app.run("JSON.stringify(cloudWorkspace.guestData())");
    await app.run('cloudChoose("local")');
    assert.equal(reloads, 2); assert.ok(server.head); assert.equal(session.getItem(workspace.activeKey), "userA");
    assert.equal(app.run("JSON.stringify(cloudWorkspace.guestData())"), guest);
    await app.run("cloudLogout()");
    assert.equal(logouts, 2); assert.equal(reloads, 3); assert.equal(session.getItem(workspace.activeKey), null);
    assert.equal(app.run("JSON.stringify(cloudWorkspace.guestData())"), guest);
  });
  await check("Existing remote data is adopted automatically with backups; guest data never uploads", async () => {
    const server = cloud(), stored = new Map(Object.entries(data)), session = mem();
    const sdk = { ...server.transport, watch: () => () => {}, logout: async () => {} };
    const first = controllerApp(stored, session, sdk), app = first.app;
    const guest = app.run("JSON.stringify(cloudWorkspace.guestData())");
    const remote = { ...JSON.parse(guest), "vokabelkarten-accent": "blue" };
    const reference = await engine(server).push(remote, null), writes = server.writes.length;
    await app.run('cloudAuthChanged({uid:"userA",name:"Test"})');
    assert.equal(first.reloads(), 1); assert.equal(app.run("cloudChoice"), null);
    assert.deepEqual(JSON.parse(app.run('JSON.stringify(cloudWorkspace.accountData("userA"))')), remote);
    assert.equal(app.run("JSON.stringify(cloudWorkspace.guestData())"), guest);
    assert.deepEqual(server.head, reference); assert.equal(server.writes.length, writes);
    const backups = [...stored].filter(([key]) => key.startsWith(workspace.prefix + "backup:")).map(([, value]) => JSON.parse(value).data);
    assert.ok(backups.some(value => workspace.canonical(value) === workspace.canonical(JSON.parse(guest))));
    const reopened = controllerApp(stored, session, sdk);
    await reopened.app.run('cloudAuthChanged({uid:"userA",name:"Test"})');
    assert.equal(reopened.reloads(), 0, "No reload loop after adopting a verified remote generation");
    assert.equal(reopened.app.get("cloudDecision").hidden, true);
    assert.equal(reopened.app.get("cloudUseLocal").hidden, true);
  });
  await check("A pending local setting survives a newer remote head while unrelated remote settings are preserved", async () => {
    const server = cloud(), stored = new Map(), session = mem();
    const sdk = { ...server.transport, watch: () => () => {}, logout: async () => {} };
    const setup = controllerApp(stored, session, sdk);
    const base = JSON.parse(setup.app.run("JSON.stringify(cloudWorkspace.guestData())"));
    const worker = engine(server), reference = await worker.push(base, null);
    const raw = { get length() { return stored.size; }, key: i => [...stored.keys()][i] ?? null,
      getItem: key => stored.get(key) ?? null, setItem: (key, value) => stored.set(key, String(value)), removeItem: key => stored.delete(key) };
    const guest = workspace.create(raw, session);
    guest.adopt("userA", { ...base, "vokabelkarten-accent": "pink" }, null);
    stored.set(guest.metaKey("userA"), JSON.stringify({ version: 1, head: reference, base }));
    const remote = { ...base, "vokabelkarten-accent": "green", "vokabelkarten-theme-v1":"dark" }, newest = await worker.push(remote, reference);
    const current = controllerApp(stored, session, sdk);
    await current.app.run('cloudAuthChanged({uid:"userA",name:"Test"})');
    assert.equal(current.reloads(), 1); assert.equal(current.app.run("cloudChoice"), null);
    assert.equal(server.head.sequence,newest.sequence+1);
    assert.equal(current.app.run('cloudWorkspace.accountData("userA")["vokabelkarten-accent"]'), "pink");
    assert.equal(current.app.run('cloudWorkspace.accountData("userA")["vokabelkarten-theme-v1"]'), "dark");
    assert.ok([...stored].some(([key, value]) => key.startsWith(workspace.prefix + "backup:") && JSON.parse(value).data["vokabelkarten-accent"] === "pink"));
  });
  await check("A verified account stays available offline and its durable changes upload on reconnect", async () => {
    const server = cloud(), stored = new Map(), session = mem(), sdk = { ...server.transport, watch: () => () => {}, logout: async () => {} };
    const setup = controllerApp(stored, session, sdk), base = JSON.parse(setup.app.run("JSON.stringify(cloudWorkspace.guestData())"));
    const reference = await engine(server).push(base, null);
    const raw = mem(Object.fromEntries(stored)), guest = workspace.create(raw, session);
    guest.adopt("userA", base, null); raw.setItem(guest.metaKey("userA"), JSON.stringify({ version: 1, head: reference, base }));
    const saved = new Map(Array.from({ length: raw.length }, (_, i) => [raw.key(i), raw.getItem(raw.key(i))]));
    const current = controllerApp(saved, session, sdk, (_raw, ctx) => { ctx.navigator.onLine = false; });
    await current.app.run('cloudAuthChanged({uid:"userA",name:"Test"})');
    assert.equal(current.app.get("cloudDecision").hidden, true); assert.equal(current.reloads(), 0);
    current.app.run('appStorage.setItem("vokabelkarten-accent","violet")');
    assert.deepEqual(server.head, reference);
    current.app.run("navigator.onLine = true"); await current.app.dispatchWindow("online");
    assert.equal(current.app.run("cloudChoice"), null); assert.equal(current.reloads(), 0);
    assert.equal((await engine(server).pull(server.head))["vokabelkarten-accent"], "violet");
    const nextSession = mem(), generation = saved.get(workspace.prefix + "account:userA:generation");
    const offlineSDK = { ...sdk, head: async () => { throw Error("An offline reopen must not call the server"); } };
    const freshTab = controllerApp(saved, nextSession, offlineSDK, (_raw, ctx) => { ctx.navigator.onLine = false; });
    await freshTab.app.run('cloudAuthChanged({uid:"userA",name:"Test"})');
    assert.equal(freshTab.reloads(), 1); assert.equal(nextSession.getItem(workspace.activeKey), "userA");
    assert.equal(saved.get(workspace.prefix + "account:userA:generation"), generation, "Reopening must not copy the generation");
    const reopened = controllerApp(saved, nextSession, offlineSDK, (_raw, ctx) => { ctx.navigator.onLine = false; });
    await reopened.app.run('cloudAuthChanged({uid:"userA",name:"Test"})');
    assert.equal(reopened.reloads(), 0); assert.equal(reopened.app.get("cloudDecision").hidden, true);
    assert.equal(reopened.app.run('appStorage.getItem("vokabelkarten-accent")'), "violet");
  });
  await check("Reopening a cached account refuses changed data and failed session writes without changing its generation", () => {
    const raw = mem(data), session = mem(), guest = workspace.create(raw, session);
    guest.adopt("userA", data, null);
    const generation = raw.getItem(workspace.prefix + "account:userA:generation");
    const freshSession = mem(), fresh = workspace.create(raw, freshSession);
    assert.throws(() => fresh.enter("userA", { ...data, "vokabelkarten-accent": "blue" }), /geändert/);
    assert.equal(freshSession.getItem(workspace.activeKey), null);
    freshSession.setItem = () => { throw Error("QuotaExceeded"); };
    assert.throws(() => fresh.enter("userA", data), /Quota/);
    assert.equal(raw.getItem(workspace.prefix + "account:userA:generation"), generation);
    assert.deepEqual({ ...fresh.accountData("userA") }, data); assert.deepEqual({ ...fresh.guestData() }, data);
  });
  await check("An uncached account cannot silently fall back to guest data when offline or denied", async () => {
    for (const mode of ["offline", "denied"]) {
      const server = cloud(), stored = new Map(Object.entries(data)), session = mem();
      const sdk = { ...server.transport, watch: () => () => {}, logout: async () => {},
        // Real transport failure, not only a browser connectivity hint.
        head: async () => { throw Object.assign(Error(mode), { code: mode === "denied" ? "permission-denied" : "unavailable" }); } };
      const current = controllerApp(stored, session, sdk, (_raw, ctx) => { ctx.navigator.onLine = mode !== "offline"; });
      await current.app.run('cloudAuthChanged({uid:"userA",name:"Test"})');
      assert.equal(current.reloads(), 0); assert.equal(current.app.run("cloudChoice"), null);
      assert.equal(current.app.get("cloudDecision").hidden, false); assert.equal(current.app.get("cloudUseLocal").hidden, true);
      current.app.run("updateUsageTracking()"); assert.equal(current.app.run("usageStartedAt"), null);
      assert.equal(session.getItem(workspace.activeKey), null); assert.equal(server.head, null);
    }
  });
  await check("Remote adoption stops on backup quota failures or a changed remote head", async () => {
    for (const mode of ["quota", "changed-head"]) {
      const server = cloud(), stored = new Map(Object.entries(data)), session = mem(); let reads = 0;
      const sdk = { ...server.transport, watch: () => () => {}, logout: async () => {}, head: async () => {
        reads++; const value = await server.transport.head();
        return mode === "changed-head" && reads > 1 ? { ...value, revision: "different", sequence: value.sequence + 1 } : value;
      } };
      const current = controllerApp(stored, session, sdk, (raw) => {
        if (mode === "quota") { const write = raw.setItem; raw.setItem = (key, value) => { if (key.startsWith(workspace.prefix + "backup:")) throw Error("QuotaExceeded"); write(key, value); }; }
      });
      const guest = current.app.run("JSON.stringify(cloudWorkspace.guestData())");
      await engine(server).push({ ...JSON.parse(guest), "vokabelkarten-accent": "blue" }, null);
      await current.app.run('cloudAuthChanged({uid:"userA",name:"Test"})');
      assert.equal(current.reloads(), 0); assert.equal(session.getItem(workspace.activeKey), null);
      assert.equal(current.app.run("JSON.stringify(cloudWorkspace.guestData())"), guest);
      assert.equal(current.app.get("cloudDecision").hidden, false);
    }
  });
  await check("A cloud head appearing during first-import consent is loaded instead of overwritten", async () => {
    const server = cloud(), stored = new Map(Object.entries(data)), session = mem();
    const sdk = { ...server.transport, watch: () => () => {}, logout: async () => {} };
    const current = controllerApp(stored, session, sdk);
    await current.app.run('cloudAuthChanged({uid:"userA",name:"Test"})');
    assert.ok(current.app.run("cloudChoice")); assert.equal(server.head, null);
    const remote = { ...JSON.parse(current.app.run("JSON.stringify(cloudWorkspace.guestData())")), "vokabelkarten-accent": "green" };
    const reference = await engine(server).push(remote, null), writes = server.writes.length;
    await current.app.get("cloudUseLocal").click();
    assert.deepEqual(server.head, reference); assert.equal(server.writes.length, writes);
    assert.equal(current.reloads(), 1); assert.equal(current.app.run("cloudChoice"), null);
    assert.equal(current.app.run('cloudWorkspace.accountData("userA")["vokabelkarten-accent"]'), "green");
  });
  await check("Failed generation, session or metadata commits never classify old account data as new offline edits", async () => {
    for (const mode of ["generation", "session", "metadata"]) {
      const server = cloud(), stored = new Map(Object.entries(data)), session = mem();
      const sdk = { ...server.transport, watch: () => () => {}, logout: async () => {} };
      const setup = controllerApp(stored, session, sdk), base = JSON.parse(setup.app.run("JSON.stringify(cloudWorkspace.guestData())"));
      const worker = engine(server), reference = await worker.push(base, null);
      const raw = { get length() { return stored.size; }, key: i => [...stored.keys()][i] ?? null,
        getItem: key => stored.get(key) ?? null, setItem: (key, value) => stored.set(key, String(value)), removeItem: key => stored.delete(key) };
      const guest = workspace.create(raw, session);
      guest.adopt("userA", { ...base, "vokabelkarten-accent": "pink" }, null);
      const metaKey = guest.metaKey("userA"), oldMeta = JSON.stringify({ version: 1, head: reference, base });
      stored.set(metaKey, oldMeta);
      const remote = { ...base, "vokabelkarten-accent": "green" }, newest = await worker.push(remote, reference);
      const setSession = session.setItem;
      if (mode === "session") session.setItem = () => { throw Error("QuotaExceeded"); };
      const current = controllerApp(stored, session, sdk, storage => {
        const write = storage.setItem;
        storage.setItem = (key, value) => {
          if ((mode === "generation" && key === workspace.prefix + "account:userA:generation") || (mode === "metadata" && key === metaKey)) throw Error("QuotaExceeded");
          write(key, value);
        };
      });
      await current.app.run('cloudAuthChanged({uid:"userA",name:"Test"})');
      assert.equal(stored.get(metaKey), oldMeta, "Failed adoption must not advance the confirmed baseline: " + mode);
      const afterPublication=server.head;
      assert.equal(afterPublication.sequence,newest.sequence+1,"The proven local delta may publish before the local adoption fails");
      session.setItem = setSession;
      const reopened = controllerApp(stored, session, sdk);
      await reopened.app.run('cloudAuthChanged({uid:"userA",name:"Test"})');
      assert.deepEqual(server.head, afterPublication, "A durable receipt prevents replaying the same proven local delta: " + mode);
      assert.equal(reopened.app.run('cloudWorkspace.accountData("userA")["vokabelkarten-accent"]'), "pink");
      assert.ok([...stored].some(([key, value]) => key.startsWith(workspace.prefix + "backup:") && JSON.parse(value).data["vokabelkarten-accent"] === "pink"));
    }
  });
  await check("Corrupt server payload never activates an uncached account or falls back to guest data", async () => {
    const server = cloud(), session = mem(), sdk = { ...server.transport, watch: () => () => {}, logout: async () => {} };
    const current = controllerApp(new Map(Object.entries(data)), session, sdk);
    const guest = current.app.run("JSON.stringify(cloudWorkspace.guestData())");
    await engine(server).push(JSON.parse(guest), null);
    [...server.chunks.values()][0].payload += "tampered";
    await current.app.run('cloudAuthChanged({uid:"userA",name:"Test"})');
    assert.equal(current.reloads(), 0); assert.equal(session.getItem(workspace.activeKey), null);
    assert.equal(current.app.get("cloudDecision").hidden, false);
    assert.match(current.app.get("cloudDecisionInfo").textContent, /Beschädigt/i);
    assert.equal(current.app.run("JSON.stringify(cloudWorkspace.guestData())"), guest);
  });
  await check("An account change during a delayed read cannot activate the previous account", async () => {
    const a = cloud(), b = cloud(), session = mem(); let releaseA, delayed = false;
    const transport = {};
    for (const method of ["head", "revision", "chunk", "putChunk", "putRevision", "publish"]) transport[method] = (uid, ...args) => (uid === "userA" ? a : b).transport[method](uid, ...args);
    const sdk = { ...transport, watch: () => () => {}, logout: async () => {}, head: async uid => {
      if (uid === "userA" && !delayed) { delayed = true; return new Promise(resolve => { releaseA = resolve; }); }
      return transport.head(uid);
    } };
    const stored = new Map(Object.entries(data)), current = controllerApp(stored, session, sdk);
    const base = JSON.parse(current.app.run("JSON.stringify(cloudWorkspace.guestData())"));
    await engine(a, "userA").push({ ...base, "vokabelkarten-accent": "blue" }, null);
    await engine(b, "userB").push({ ...base, "vokabelkarten-accent": "green" }, null);
    const pending = current.app.run('cloudAuthChanged({uid:"userA",name:"A"})');
    await current.app.run('cloudAuthChanged({uid:"userB",name:"B"})');
    releaseA(a.head); await pending;
    assert.equal(session.getItem(workspace.activeKey), "userB"); assert.equal(current.reloads(), 1);
    assert.equal(current.app.run('cloudWorkspace.accountData("userA")'), null);
    assert.equal(current.app.run('cloudWorkspace.accountData("userB")["vokabelkarten-accent"]'), "green");
  });
  await check("Rapid account events after a stalled read expose only the final confirmed account after reload", async () => {
    const servers = new Map(["userA", "userB", "userC"].map(uid => [uid, cloud()]));
    const session = mem(), stored = new Map(Object.entries(data)), contacted = [];
    let release;
    const blocked = new Promise(resolve => { release = resolve; });
    const sdk = { watch: () => () => {}, logout: async () => {} };
    for (const method of ["head", "revision", "chunk", "putChunk", "putRevision", "publish"]) {
      sdk[method] = (uid, ...args) => {
        assert.ok(servers.has(uid), uid);
        contacted.push([method, uid]);
        if (method === "head" && uid === "userA") return blocked;
        return servers.get(uid).transport[method](uid, ...args);
      };
    }
    const current = controllerApp(stored, session, sdk);
    const base = JSON.parse(current.app.run("JSON.stringify(cloudWorkspace.guestData())"));
    for (const [uid, accent] of [["userA", "blue"], ["userB", "green"], ["userC", "violet"]]) {
      await engine(servers.get(uid), uid).push({ ...base, "vokabelkarten-accent": accent }, null);
    }
    const heads = [...servers.values()].map(server => server.head);
    const fromA = current.app.run('cloudAuthChanged({uid:"userA",name:"A"})');
    try {
      await current.app.run('cloudAuthChanged({uid:"userB",name:"B"})');
      await current.app.run('cloudAuthChanged(null)');
      await current.app.run('cloudAuthChanged({uid:"userC",name:"C"})');
      assert.equal(session.getItem(workspace.activeKey), null);
      assert.equal(current.reloads(), 0);
      assert.equal(current.app.run("cloudCanUseLocalData()"), false);
    } finally { release(heads[0]); }
    await fromA;
    assert.equal(session.getItem(workspace.activeKey), "userC");
    assert.equal(current.reloads(), 1);
    assert.ok(contacted.some(([method, uid]) => method === "chunk" && uid === "userC"));
    assert.ok(contacted.every(([method, uid]) => uid === "userC" || uid === "userA" && method === "head"));
    assert.deepEqual([...servers.values()].map(server => server.head), heads);
    assert.equal(current.app.run('cloudWorkspace.accountData("userA")'), null);
    assert.equal(current.app.run('cloudWorkspace.accountData("userB")'), null);
    const offlineSDK = { ...sdk, head: async () => { throw Error("synthetic offline"); } };
    const reopened = controllerApp(stored, session, offlineSDK, (_raw, ctx) => { ctx.navigator.onLine = false; });
    assert.equal(reopened.app.run("cloudCanUseLocalData()"), false);
    await reopened.app.run('cloudAuthChanged({uid:"userC",name:"C"})');
    assert.equal(reopened.app.run("cloudCanUseLocalData()"), true);
    assert.equal(reopened.app.run('appStorage.getItem("vokabelkarten-accent")'), "violet");
  });
  await check("Verified three-way replay adds only new time and preserves IDs; ambiguous bases/statistic decreases refuse", () => {
    const key = "vokabelkarten-usage-v1", days = value => JSON.stringify({ version: 1, days: [["2026-10-25", value]] });
    const base = { [key]: days(100) }, first = { [key]: days(130) }, second = { [key]: days(150) };
    const joined = merge.reconcile(first, second, base);
    assert.equal(joined.conflicts.length, 0); assert.equal(JSON.parse(joined.data[key]).days[0][1], 180);
    assert.ok(merge.reconcile({ [key]: days(90) }, second, base).conflicts.includes(key));
    assert.ok(merge.reconcile(first, second, null).conflicts.length);
    assert.ok(merge.reconcile({ [progress.baseKey]: "a" }, { [progress.baseKey]: "b" }, {}).conflicts.length);
  });
  await check("Offline progress survives a failed reconnect and repeated reconnects do not duplicate the rating", async () => {
    const server = cloud();
    let reads = 0, failedWrites = 0;
    const state = await pairedOfflineAccount(server, sdk => ({
      ...sdk,
      head: (...args) => { reads++; return sdk.head(...args); },
      putChunk: async (...args) => {
        try { await sdk.putChunk(...args); }
        catch (error) { failedWrites++; throw error; }
      }
    })), { local } = state;
    const guestBefore = local.app.run("JSON.stringify(cloudWorkspace.guestData())");
    // Advancing the scheduler clock must not generate unrelated usage edits.
    local.app.run('document.hasFocus = () => false; updateUsageTracking(); chooseLearningMode(groups[0].entries.slice(0,2)); startModeSession("cards");');
    const id = local.app.run("queue[0].id");
    local.app.run("rateCard(true); showScreen(subjectScreen); saveProgress()");
    const localResult = () => {
      const current = JSON.parse(local.app.run("JSON.stringify(cloudWorkspace.collect())"));
      return new Map(progress.create(mem(current)).words()).get(id);
    };
    const saved = localResult();
    assert.equal(saved.correct, 1);
    assert.deepEqual(server.head, state.reference);
    server.fail(Object.assign(Error("synthetic write interrupted"), { code: "unavailable" }));
    local.app.run("navigator.onLine = true");
    await local.app.dispatchWindow("online");
    assert.equal(failedWrites, 1);
    assert.deepEqual(server.head, state.reference);
    assert.deepEqual(localResult(), saved);
    local.app.run("navigator.onLine = false"); await local.app.dispatchWindow("offline");
    server.fail(null);
    local.advanceTime(1000); // Minimum spacing between scheduler attempts.
    local.app.run("navigator.onLine = true"); await local.app.dispatchWindow("online");
    const uploaded = server.head;
    assert.equal(uploaded.sequence, state.reference.sequence + 1);
    const restored = progress.create(mem(await engine(server).pull(uploaded)));
    assert.deepEqual(new Map(restored.words()).get(id), saved);
    local.app.run("navigator.onLine = false"); await local.app.dispatchWindow("offline");
    const readsBefore = reads;
    local.advanceTime(1000);
    local.app.run("navigator.onLine = true"); await local.app.dispatchWindow("online");
    assert.ok(reads > readsBefore, "Final reconnect really checks the transport");
    assert.deepEqual(server.head, uploaded, "An unchanged reconnect must not publish again");
    assert.deepEqual(localResult(), saved);
    assert.equal(local.app.run("JSON.stringify(cloudWorkspace.guestData())"), guestBefore);
  });
  await check("Two offline devices reconcile word results, mode errors and time once without touching guest data", async () => {
    const server = cloud(), state = await pairedOfflineAccount(server), { local, other } = state;
    const guestBefore = local.app.run("JSON.stringify(cloudWorkspace.guestData())");
    local.app.run('chooseLearningMode(groups[0].entries.slice(0,2)); studyOrder="original"; startModeSession("write"); typedAnswer.value="wrong"; submitTypedAnswer({preventDefault(){}}); submitTypedAnswer({preventDefault(){}}); showScreen(subjectScreen); saveProgress(); appStorage.setItem(usageStorageKey,JSON.stringify({version:1,days:[["2026-10-25",1300]]}));');
    other.app.run('chooseLearningMode(groups[0].entries.slice(0,2)); studyOrder="original"; startModeSession("cards"); rateCard(true); showScreen(subjectScreen); saveProgress(); appStorage.setItem(usageStorageKey,JSON.stringify({version:1,days:[["2026-10-25",1500]]}));');
    await engine(server).push(JSON.parse(other.app.run("JSON.stringify(cloudWorkspace.collect())")), state.reference);
    assert.deepEqual(merge.reconcile(JSON.parse(local.app.run("JSON.stringify(cloudWorkspace.collect())")),
      await engine(server).pull(server.head), state.base).conflicts, [], "Ordinary independent ratings must be reconcilable");
    local.app.run("navigator.onLine=true"); await local.app.run("cloudSynchronize(true)");
    assert.equal(local.reloads(), 1, local.app.get("cloudStatus").textContent);
    const remote = await engine(server).pull(server.head), restored = progress.create(mem(remote));
    const id = local.app.run("groups[0].entries[0].id"), record = new Map(restored.words()).get(id);
    assert.equal(record.incorrect, 1); assert.equal(record.correct, 1);
    assert.equal(JSON.parse(remote["vokabelkarten-usage-v1"]).days[0][1], 1800);
    assert.equal(restored.readErrors().filter(item => item.mode === "write" && item.open).length, 1);
    assert.equal(local.app.run("JSON.stringify(cloudWorkspace.guestData())"), guestBefore);
    assert.equal(state.stored.get(workspace.prefix + "account:userA:sync:transfer"), undefined);
    const next = controllerApp(state.stored, state.session, state.sdk);
    await next.app.run('cloudAuthChanged({uid:"userA",name:"Test A"})');
    assert.equal(next.app.run("currentScreen.id"), "subjectScreen", "Verified account opens subjects without changing its saved lesson");
    const sequenceBefore = server.head.sequence; await next.app.run("cloudSynchronize(true)");
    assert.equal(server.head.sequence, sequenceBefore, "Reopening/retry without interaction must not publish changes");
    await next.app.get("homeResumeButton").click();
    assert.equal(next.app.run("currentScreen.id"), "quizScreen");
    await next.app.run("cloudSynchronize(true)");
    const afterContinue = progress.create(mem(await engine(server).pull(server.head)));
    assert.deepEqual(afterContinue.words(),restored.words(),"Explicit Continue may update navigation, never duplicate ratings");
    assert.deepEqual(afterContinue.readErrors(),restored.readErrors());
    const afterSequence=server.head.sequence;await next.app.run("cloudSynchronize(true)");
    assert.equal(server.head.sequence,afterSequence,"Retry after Continue remains idempotent");
  });
  await check("Lost publication acknowledgment recovers by digest, including edits made before retry", async () => {
    const server = cloud(); let loseAck = false;
    const state = await pairedOfflineAccount(server, sdk => ({ ...sdk, publish: async (...args) => {
      const result = await sdk.publish(...args);
      if (loseAck) { loseAck = false; throw Object.assign(Error("ack lost"), { code: "unavailable" }); }
      return result;
    } }));
    state.local.app.run('appStorage.setItem(usageStorageKey,JSON.stringify({version:1,days:[["2026-10-25",1300]]}));');
    state.other.app.run('appStorage.setItem(usageStorageKey,JSON.stringify({version:1,days:[["2026-10-25",1500]]}));');
    await engine(server).push(JSON.parse(state.other.app.run("JSON.stringify(cloudWorkspace.collect())")), state.reference);
    loseAck = true; state.local.app.run("navigator.onLine=true"); await state.local.app.run("cloudSynchronize(true)");
    assert.equal(state.local.reloads(), 0); assert.ok(state.stored.get(workspace.prefix + "account:userA:sync:transfer"));
    state.local.app.run('appStorage.setItem(usageStorageKey,JSON.stringify({version:1,days:[["2026-10-25",1350]]}));');
    const reopened = controllerApp(state.stored, state.session, state.sdk);
    await reopened.app.run('cloudAuthChanged({uid:"userA",name:"Test A"})');
    assert.equal(reopened.reloads(), 1);
    const remote = await engine(server).pull(server.head);
    assert.equal(JSON.parse(remote["vokabelkarten-usage-v1"]).days[0][1], 1850, "300+500+50 additions occur exactly once");
  });
  await check("Edits arriving during publication remain queued against exactly the published baseline", async () => {
    const server = cloud(), state = await pairedOfflineAccount(server); let editDuringPublish = true;
    state.local.app.run('appStorage.setItem(usageStorageKey,JSON.stringify({version:1,days:[["2026-10-25",1300]]}));');
    state.other.app.run('appStorage.setItem(usageStorageKey,JSON.stringify({version:1,days:[["2026-10-25",1500]]}));');
    await engine(server).push(JSON.parse(state.other.app.run("JSON.stringify(cloudWorkspace.collect())")), state.reference);
    const publish = state.sdk.publish;
    state.sdk.publish = async (...args) => {
      if (editDuringPublish) {
        editDuringPublish = false;
        state.local.app.run('appStorage.setItem(usageStorageKey,JSON.stringify({version:1,days:[["2026-10-25",1350]]}));');
      }
      return publish(...args);
    };
    state.local.app.run("navigator.onLine=true"); await state.local.app.run("cloudSynchronize(true)");
    assert.equal(state.local.reloads(), 1);
    const current = JSON.parse(state.stored.get(workspace.prefix + "account:userA:sync"));
    assert.equal(JSON.parse(current.base["vokabelkarten-usage-v1"]).days[0][1], 1800);
    const cache = workspace.create(mem(Object.fromEntries(state.stored)), state.session).collect();
    assert.equal(JSON.parse(cache["vokabelkarten-usage-v1"]).days[0][1], 1850);
    const reopened = controllerApp(state.stored, state.session, state.sdk);
    await reopened.app.run('cloudAuthChanged({uid:"userA",name:"Test A"})');
    assert.equal(JSON.parse((await engine(server).pull(server.head))["vokabelkarten-usage-v1"]).days[0][1], 1850);
  });
  await check("An uncertain lost acknowledgment followed by another remote edit pauses without double addition", async () => {
    const server = cloud(), state = await pairedOfflineAccount(server); let loseAck = true;
    state.local.app.run('appStorage.setItem(usageStorageKey,JSON.stringify({version:1,days:[["2026-10-25",1300]]}));');
    const publish = state.sdk.publish;
    state.sdk.publish = async (...args) => { const result = await publish(...args); if (loseAck) { loseAck = false; throw Error("ack lost"); } return result; };
    state.local.app.run("navigator.onLine=true"); await state.local.app.run("cloudSynchronize(true)");
    const published = await engine(server).pull(server.head);
    published["vokabelkarten-usage-v1"] = JSON.stringify({ version: 1, days: [["2026-10-25", 1500]] });
    await engine(server).push(published, server.head); const latest = server.head;
    const before = state.local.app.run("JSON.stringify(cloudWorkspace.collect())");
    await state.local.app.run("cloudSynchronize(true)");
    assert.deepEqual(server.head, latest); assert.equal(state.local.reloads(), 0);
    assert.equal(state.local.app.run("JSON.stringify(cloudWorkspace.collect())"), before);
    assert.match(state.local.app.get("cloudStatus").textContent, /unbestätigten|pausiert/);
  });
  await check("Independently created lists retain both IDs, both originals and a verified merged publication", async () => {
    const server = cloud(), state = await pairedOfflineAccount(server);
    for (const [app, name] of [[state.local.app, "Local"], [state.other.app, "Remote"]])
      app.run('customStore.saveList({name:' + JSON.stringify(name) + ',grade:null,entries:[{english:"word",german:"Wort"}]}); registerCustomVocabulary();');
    const localBefore = state.local.app.run("JSON.stringify(cloudWorkspace.collect())");
    await engine(server).push(JSON.parse(state.other.app.run("JSON.stringify(cloudWorkspace.collect())")), state.reference);
    const previous = server.head; state.local.app.run("navigator.onLine=true"); await state.local.app.run("cloudSynchronize(true)");
    assert.equal(server.head.sequence,previous.sequence+1); assert.equal(state.local.reloads(), 1);
    const merged=JSON.parse((await engine(server).pull(server.head))['learnnovas-custom-vocabulary-v1']);
    assert.deepEqual(merged.lists.map(list=>list.name),['Local','Remote']);assert.equal(new Set(merged.lists.map(list=>list.id)).size,2);
    assert.ok([...state.stored].some(([key,raw])=>key.startsWith(workspace.prefix+'backup:')&&workspace.canonical(JSON.parse(raw).data)===workspace.canonical(JSON.parse(localBefore))));
    assert.ok([...state.stored.keys()].filter(key => key.startsWith(workspace.prefix + "backup:")).length >= 2);
  });
  await check("A transfer-receipt write failure stops before publication and retains the local queue", async () => {
    const server = cloud(), state = await pairedOfflineAccount(server);
    state.local.app.run('appStorage.setItem("vokabelkarten-accent","violet")');
    const previous = server.head;
    const raw = state.local.app.window.localStorage, setItem = raw.setItem;
    raw.setItem = (key, value) => { if (key.endsWith(":transfer")) throw Error("QuotaExceeded"); setItem(key, value); };
    state.local.app.run("navigator.onLine=true"); await state.local.app.run("cloudSynchronize(true)");
    assert.deepEqual(server.head, previous); assert.equal(state.local.app.run('appStorage.getItem("vokabelkarten-accent")'), "violet");
  });
  await check("Browser bundle excludes Node transports, Analytics, Storage and Admin SDKs; official license is intact", () => {
    const { loadTool } = require("./build-dependencies.cjs");
    const esbuild = loadTool("esbuild");
    const result = esbuild.buildSync({ entryPoints: ["work/v30/firebase-entry.js"], bundle: true,
      platform: "browser", format: "iife", write: false, metafile: true });
    const inputs = Object.keys(result.metafile.inputs).join("\n");
    assert.ok(!/@grpc|firebase-admin|@firebase\/(analytics|storage|functions)/.test(inputs));
    const digest = require("node:crypto").createHash("sha256").update(fs.readFileSync("work/v30/firebase-LICENSE.txt")).digest("hex");
    assert.equal(digest, "065e45b5674f9bf76670496e5472611b3fbd87fbeaf99336725430a9909cb687");
  });
  await check("Security-rule source allows explicit UID-scoped Google paths and denies all other access", () => {
    const rules = fs.readFileSync("work/v30/firestore.rules", "utf8");
    assert.ok(rules.includes("request.auth.uid == uid")); assert.ok(rules.includes("sign_in_provider == 'google.com'"));
    assert.ok(rules.includes("keys().hasOnly")); assert.ok(rules.includes("previousRevision == resource.data.revision"));
    assert.ok(rules.includes("allow read, write: if false")); assert.ok(!rules.includes("allow list")); assert.ok(!rules.includes("allow delete"));
    // This is a source-contract check, not a Firestore emulator or live authorization test.
  });
  if (count === 0) throw new Error("Kein Cloud-Szenario ausgeführt. LEARNSTH_CLOUD_CHECK und Testnamen prüfen.");
  console.log("PASS " + count + " cloud checks. Auth/transport/browser APIs simulated; live Firebase/rules/device tests remain required.");
}
run().catch(error => { console.error(error); process.exitCode = 1; });
