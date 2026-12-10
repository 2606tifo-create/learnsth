"use strict";
const fs = require("node:fs"), assert = require("node:assert/strict");
const { webcrypto } = require("node:crypto");
const { createApp } = require("./dom-harness.cjs");
const workspace = require("./cloud-workspace.js");
const html = fs.readFileSync("outputs/index.html", "utf8");
const key = "learnsth-single-accent-v1";
function fresh(stored = new Map(), failWrite = false) {
  return createApp(html, stored, "browser", { configureStorage(raw, ctx, win) {
    ctx.crypto = webcrypto; ctx.TextEncoder = TextEncoder; win.sessionStorage = workspace.memory({});
    if (failWrite) { const write = raw.setItem; raw.setItem = (name, value) => { if (name === key) throw Error("full"); write(name, value); }; }
  } });
}
function checkPageMotionRouting() {
  let app, cursor=0;
  const routes=[null], recorded=[];
  const history={
    get state(){return routes[cursor];},
    replaceState(state){routes[cursor]=structuredClone(state);},
    pushState(state){routes.splice(++cursor,Infinity,structuredClone(state));},
    go(delta){
      const next=cursor+delta;
      if(next<0||next>=routes.length)return;
      cursor=next;app.dispatchWindow('popstate',{state:routes[cursor]});
    }
  };
  app=createApp(html,new Map(),'browser',{configureStorage(_raw,_ctx,win){win.history=history;}});
  app.window.matchMedia=()=>({matches:false});
  for(const id of ['subjectScreen','englishScreen','settingsScreen']){
    const screen=app.get(id);
    for (const element of [screen,...screen.children]) element.animate=(keyframes,options)=>{
      const animation={cancelled:false,cancel(){this.cancelled=true;}};
      const offset=keyframes[0].transform?.match(/^translate3d\((-?[0-9]+)px,/);
      recorded.push({id,start:parseFloat(offset?.[1]),animation,keyframes,options});
      return animation;
    };
  }
  const moves=(id,sign)=>{
    assert.equal(recorded.at(-1)?.id,id);
    assert.equal(Math.sign(recorded.at(-1)?.start),sign);
    assert.equal(app.run('currentScreen.id'),id);
  };
  app.run('openLearningScreen(englishScreen)');moves('englishScreen',1);
  const firstMotion=recorded.at(-1).animation;
  app.run('openLearningScreen(settingsScreen)');moves('settingsScreen',1);
  const settingsMotion=recorded.at(-1);
  assert.equal(settingsMotion.keyframes[0].transform,'translate3d(36px,0,0)');
  assert.ok(settingsMotion.options.duration<=190,'Settings respond with a short compositor-friendly slide');
  assert.ok(settingsMotion.keyframes.every(frame=>Object.keys(frame).every(key=>key==='opacity'||key==='transform')),'Settings never animate layout margins');
  assert.equal(firstMotion.cancelled,true,'Leaving an animating page cancels its motion');
  history.go(-1);moves('englishScreen',-1);
  history.go(1);moves('settingsScreen',1);
  app.run('goBackOneLevel()');moves('englishScreen',-1);
  app.run('openLearningScreen(subjectScreen)');moves('subjectScreen',-1);
  app.run('openLearningScreen(englishScreen);openLearningScreen(settingsScreen)');
  app.window.matchMedia=query=>({matches:query==='(pointer: coarse)'});
  history.go(-1);moves('englishScreen',-1);
}
async function run() {
  const app = fresh();
  const visibleColors = app => app.get('accentGrid').children.filter(button=>!button.hidden).map(button=>button.dataset.accent);
  assert.deepEqual(visibleColors(app),['blue','aqua','green','yellow','orange','coral','rose','graphite']);
  assert.equal(app.run('accentOptions.find(option=>option.id==="blue").color'),'#8accf4');
  assert.equal(app.run('accentOptions.find(option=>option.id==="blue").seed'),'#269ee5','Approved default blue remains exact');
  const legacyColor=fresh(new Map([['vokabelkarten-accent','purple']]));
  assert.equal(legacyColor.run('selectedAccent'),'purple');assert.equal(legacyColor.stored.get('vokabelkarten-accent'),'purple');
  assert.ok(visibleColors(legacyColor).includes('purple'),'An existing removed color remains usable');
  await legacyColor.get('accentGrid').children.find(button=>button.dataset.accent==='aqua').click();
  assert.equal(legacyColor.stored.get('vokabelkarten-accent'),'aqua');
  assert.ok(!visibleColors(legacyColor).includes('purple'),'Old color leaves the new picker after an explicit replacement');
  assert.equal(Boolean(app.get("singleAccentToggle")), false, "One accent always applies; redundant switch is removed");
  assert.equal(app.run("themeMode"), "light"); assert.equal(app.run("selectedAccent"), "blue");

  assert.equal(app.run("document.documentElement.dataset.palette"), "mono");
  const cssValue = name => app.run(`document.documentElement.style[${JSON.stringify(name)}]`);
  assert.equal(cssValue("--page"), "#ffffff", "Light background is solid white");
  assert.equal(workspace.allowed(key), false, "Obsolete device key stays outside cloud contract");
  const oldPreference = fresh(new Map([[key,"0"]]));
  assert.equal(oldPreference.stored.get(key), "0", "Never delete previous preferences");
  assert.equal(oldPreference.run("document.documentElement.dataset.palette"), "mono");
  const saved = fresh(new Map([[key,"1"],["vokabelkarten-theme-v1","dark"],["vokabelkarten-accent","green"]]));
  assert.equal(saved.run("themeMode"), "dark"); assert.equal(saved.run("selectedAccent"), "green");
  assert.equal(saved.run("document.documentElement.dataset.palette"), "mono");
  for (const theme of ["light", "dark"]) for (const accent of app.run("accentOptions.map(x=>x.id)")) {
    app.run(`setThemeMode(${JSON.stringify(theme)});applyAccent(${JSON.stringify(accent)});`);
    for (const [fg,bg] of [["--ink","--feature"],["--muted","--secondary"],["--muted","--feature"],["--muted","--icon-surface"],["--on-control","--accent-strong"],["--ink","--focus-surface"],["--on-accent","--accent"],
      ["--accent-strong","--focus-surface"],["--green","--focus-surface"],["--red","--focus-surface"],
      ["--ink","--icon-surface"],["--ink","--nav-surface"],
      ["--accent-outline","--nav-surface"],["--accent-outline","--surface"]])
      assert.ok(app.run(`designContrast(${JSON.stringify(cssValue(fg))},${JSON.stringify(cssValue(bg))})`) >= 4.5, `${theme}/${accent}: ${fg} on ${bg}`);
  }
  const keys = ["--accent","--feature","--focus-surface","--icon-surface","--nav-surface","--selected","--secondary","--progress-track"];
  const palettes = new Map();
  for (const accent of app.run("accentOptions.map(x=>x.id)")) { app.run('applyAccent('+JSON.stringify(accent)+')'); palettes.set(accent, keys.map(cssValue)); }
  for (const name of keys) assert.equal(new Set([...palettes.values()].map(values=>values[keys.indexOf(name)])).size, palettes.size, name+' responds to every accent');
  const main = app.document.querySelector('main');main.scrollTop=80;app.run('resetScreenScroll()');assert.equal(main.scrollTop,0,'Navigation retains its native scroll reset without a covering band');
  const icons = JSON.parse(fs.readFileSync('work/v30/material-icons.json')).icons;
  let count = 0;
  const markup = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
  for (const match of markup.matchAll(/<svg\b[^>]*data-symbol="([^\"]+)"[^>]*>([^]*?)<\/svg>/g)) {
    const source=icons[match[1]];assert.ok(source,'Pinned official icon exists: '+match[1]);
    assert.equal(match[2].trim(),source.svg.replace(/^<svg[^>]*>|<\/svg>\s*$/g,'').trim()); count++;
  }
  assert.ok(count>=35,'Shared rounded icons cover the interface');
  app.run('var iconUndoCount=0;renderFinish({count:3,canUndo:true,sessionMode:"all",learningMode:"cards",missed:[]},{undo:function(){iconUndoCount++},chooseSelection:function(){}})');
  // This lightweight harness stores dynamic innerHTML without parsing it.
  // Compare the trusted icon payload directly; rendered SVGs are checked in browser QA.
  assert.match(app.get('finishIcon').innerHTML, /data-symbol="check_circle"/, 'Completion uses the same rounded icon family');
  const finishUndo = app.get('finishUndoActions').children[0];
  assert.match(finishUndo.innerHTML, /data-symbol="undo"/);
  await finishUndo.dispatch('click'); assert.equal(app.run('iconUndoCount'),1,'Decorative icon keeps the existing Undo callback');
  const motionApp=fresh(), button=motionApp.get('settingsButton'), frames=[];
  button.animate=(keyframes,options)=>{const animation={cancelled:false,cancel(){this.cancelled=true;}};frames.push({keyframes,options,animation});return animation;};
  motionApp.run('window.matchMedia=()=>({matches:false});animateTap(settingsButton)');
  assert.ok(frames[0].keyframes.every(frame => Object.keys(frame).every(name => name === 'filter')), 'Tap feedback must not move or enlarge full-width controls');
  assert.ok(frames[0].options.duration<=400,'Motion does not delay interaction');
  motionApp.run('animateTap(settingsButton)');assert.equal(frames[0].animation.cancelled,true,'Rapid actions cancel the previous motion');
  motionApp.run('window.matchMedia=()=>({matches:true});animateTap(settingsButton)');
  assert.equal(frames.length,2,'Reduced motion skips new animations');assert.equal(frames[1].animation.cancelled,true);
  const draftBefore=JSON.stringify([...motionApp.stored]);
  motionApp.run('beginPressFeedback({target:settingsButton,isPrimary:false,button:0,pointerId:2})');
  assert.equal(button.getAttribute('data-pressed'),null,'Secondary pointers cannot leave a pressed state');
  motionApp.run('beginPressFeedback({target:settingsButton,isPrimary:true,button:0,pointerId:3});endPressFeedback({pointerId:3})');
  assert.equal(button.getAttribute('data-pressed'),null);assert.equal(JSON.stringify([...motionApp.stored]),draftBefore,'Motion never writes learner or settings data');
  const cardFrames=[],card=motionApp.document.querySelector('#quizScreen .study-card');
  card.animate=(keyframes,options)=>{cardFrames.push({keyframes,options});return {cancel(){}};};
  motionApp.run('window.matchMedia=()=>({matches:false});animateCard();animateRating(true)');
  assert.equal(cardFrames.length,2);
  assert.ok(cardFrames.every(frame=>frame.keyframes.every(step=>Object.keys(step).every(key=>key==="opacity"))));
  motionApp.run('window.matchMedia=()=>({matches:true});animateCard()');assert.equal(cardFrames.length,2);
  motionApp.run('var boundedScreen=document.createElement("section");for(var i=0;i<9;i++){var entry=document.createElement("div");entry.className="subject-card";boundedScreen.appendChild(entry);}');
  const entryFrames=[],entryScreen=motionApp.run('boundedScreen');
  [entryScreen,...entryScreen.children].forEach(element=>{element.animate=(keyframes,options)=>{entryFrames.push({element,keyframes,options});return {cancel(){}};};});
  motionApp.run('window.matchMedia=()=>({matches:false});animateScreen(boundedScreen)');
  assert.equal(entryFrames.length,1,'Menu entry moves the page once without animating separate cards');
  assert.equal(entryFrames[0].keyframes[0].transform,'translate3d(52px,0,0)');
  assert.ok(entryFrames[0].keyframes.every(frame=>Object.keys(frame).every(key=>key==='opacity'||key==='transform')),'Page motion does not animate layout dimensions');
  assert.ok(entryFrames.every(frame=>frame.options.duration<=330),'No long entry cascades');
  motionApp.run('window.matchMedia=()=>({matches:true});animateScreen(boundedScreen)');assert.equal(entryFrames.length,1,'Reduced motion also skips every page entry');
  const settingsFrames=[];
  motionApp.get('settingsScreen').animate=(keyframes,options)=>{settingsFrames.push({keyframes,options});return {cancel(){}};};
  motionApp.window.matchMedia=query=>({matches:query.includes('max-width: 599px')});
  motionApp.run('animateScreen(settingsScreen,-1)');
  assert.equal(settingsFrames[0].keyframes[0].transform,'translate3d(-62px,0,0)','Phone Settings Back comes from the left');
  assert.equal(settingsFrames[0].options.duration,200);
  const mobileQuery='(max-width: 599px), (pointer: coarse) and (max-width: 999px) and (max-height: 479px)';
  motionApp.window.innerWidth=390;
  motionApp.window.matchMedia=query=>({matches:query===mobileQuery});
  entryFrames.length=0;cardFrames.length=0;
  motionApp.run('animateScreen(boundedScreen,-1);animateCard()');
  assert.equal(entryFrames.length,1,'Phone page entry uses a single transition without bouncing individual cards');
  assert.equal(entryFrames[0].element,entryScreen);
  assert.ok(entryFrames[0].keyframes[0].opacity>=.7,'Phone entries stay visible throughout the slide');
  assert.ok(entryFrames[0].options.duration>=240&&entryFrames[0].options.duration<=310,'Phone page entry is gradual and stays brief');
  assert.equal(entryFrames[0].keyframes[0].transform,'translate3d(-100px,0,0)','Phone Back comes in from the left with longer travel');
  assert.ok(cardFrames[0].keyframes[0].opacity<=.65&&cardFrames[0].options.duration>=240,'Next vocabulary card fades in gradually on phones');
  motionApp.window.matchMedia=query=>({matches:query===mobileQuery||query.includes('prefers-reduced-motion')});
  motionApp.run('animateScreen(boundedScreen);animateCard()');
  assert.equal(entryFrames.length,1,'Phone page keeps reduced-motion preference');
  assert.equal(cardFrames.length,1,'Phone cards keep reduced-motion preference');
  motionApp.window.matchMedia=query=>({matches:query===mobileQuery});
  for (const zoomClass of ['home-zoomed','math-zoomed']) {
    motionApp.document.body.classList.add(zoomClass);
    motionApp.run('animateScreen(boundedScreen,-1)');
    assert.ok(entryFrames.at(-1).keyframes.every(frame=>Object.keys(frame).every(key=>key==='opacity')),'Zoom keeps the full scroll area without sideways movement');
    motionApp.document.body.classList.remove(zoomClass);
  }
  motionApp.run('var fixedScreen=document.createElement("section");var pinnedBranch=document.createElement("div");var pinnedAction=document.createElement("button");pinnedAction.className="task-next";pinnedBranch.append(pinnedAction);var nearbyContent=document.createElement("h1");var nearbyPanel=document.createElement("div");fixedScreen.append(nearbyContent,pinnedBranch,nearbyPanel)');
  const pinnedScreen=motionApp.run('fixedScreen'), pinnedBranch=motionApp.run('pinnedBranch'), fixedFrames=[];
  for(const element of [pinnedScreen,...pinnedScreen.children,...pinnedBranch.children]){
    element.animate=keyframes=>{
      const animation={cancelled:false,cancel(){this.cancelled=true;}};
      fixedFrames.push({element,keyframes,animation});
      return animation;
    };
  }
  motionApp.run('animateScreen(fixedScreen)');
  assert.deepEqual(fixedFrames.map(frame=>frame.element.tagName),['H1','DIV'],'Only adjacent content moves around a fixed action');
  assert.equal(fixedFrames[1].element,motionApp.run('nearbyPanel'));
  assert.ok(fixedFrames.every(frame=>frame.keyframes[0].transform==='translate3d(100px,0,0)'));
  motionApp.window.matchMedia=query=>({matches:query.includes('prefers-reduced-motion')});
  motionApp.run('animateScreen(fixedScreen)');
  assert.equal(fixedFrames.length,2,'Reduced motion does not start anchored branch animation');
  assert.ok(fixedFrames.every(frame=>frame.animation.cancelled),'Stopping a screen stops every moving branch');
  checkPageMotionRouting();
  const progressFrames=[],fill=motionApp.get('progressFill'),progressStored=JSON.stringify([...motionApp.stored]);
  fill.animate=(keyframes,options)=>{const animation={cancelled:false,cancel(){this.cancelled=true;}};progressFrames.push({keyframes,options,animation});return animation;};
  fill.style.width='25%';motionApp.run('window.matchMedia=()=>({matches:false});animateProgress(progressFill)');
  assert.equal(fill.parentElement.style['--progress-end'],'25%','The straight remainder begins after the wave');
  assert.equal(fill.style.width,'25%','Progress decoration never changes the real value');
  assert.equal(progressFrames.length,1);assert.ok(progressFrames[0].keyframes.every(frame=>!Object.hasOwn(frame,'width')));
  assert.ok(progressFrames[0].options.duration<=600,'Wave motion is finite and quick');
  motionApp.run('animateProgress(progressFill)');assert.equal(progressFrames.length,1,'Identical values never restart progress motion');
  fill.style.width='50%';motionApp.run('animateProgress(progressFill)');assert.equal(progressFrames.length,2);assert.equal(progressFrames[0].animation.cancelled,true);
  fill.style.width='75%';motionApp.run('window.matchMedia=()=>({matches:true});animateProgress(progressFill)');assert.equal(progressFrames.length,2);assert.equal(progressFrames[1].animation.cancelled,true);
  fill.style.width='0%';motionApp.run('window.matchMedia=()=>({matches:false});animateProgress(progressFill)');assert.equal(progressFrames.length,2,'Empty progress stays still');
  assert.equal(fill.parentElement.style['--progress-end'],'0%','Undo to zero restores the whole remaining rail');
  for(const id of ['progressFill','paperTaskProgressFill','dailyGoalFill','theoryProgressFill']) {
    const indicator=motionApp.get(id);assert.ok(indicator,id);
    indicator.style.width='37.125%';motionApp.run('animateProgress(document.getElementById('+JSON.stringify(id)+'))');
    assert.equal(indicator.parentElement.style['--progress-end'],'37.125%','All progress roles keep the exact boundary');
    indicator.style.width='100%';motionApp.run('animateProgress(document.getElementById('+JSON.stringify(id)+'))');
    assert.equal(indicator.parentElement.style['--progress-end'],'100%','No straight remainder at completion');
  }
  assert.equal(JSON.stringify([...motionApp.stored]),progressStored,'Progress motion writes no learning data');
  console.log("PASS Global expressive design: exact blue default, eight current colors, saved legacy choices, all tonal roles/contrast combinations and bounded reduced-motion-safe animation.");
}
run().catch(error => { console.error(error); process.exitCode = 1; });
