const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const {loadSources,readVersion,renderApplication}=require('./build-assembly.cjs');
const {compileDesign}=require('./build-design.cjs');
compileDesign().then(compiled=>{
const html=fs.readFileSync('outputs/index.html','utf8');
const baseline=renderApplication(loadSources(process.cwd()),{version:readVersion(process.cwd()),css:fs.readFileSync('work/v30/design.compiled.css','utf8'),motion:fs.readFileSync('work/v30/motion.bundle.js','utf8'),firebase:compiled.firebase});
const fn=(s,name)=>s.match(new RegExp('^    (?:async )?function '+name+'\\([^]*?\\n    \\}', 'm'))?.[0];
const allFunctions=s=>new Map([...s.matchAll(/^    (?:async )?function (\w+)\([^]*?\n    \}/gm)].map(m=>[m[1],m[0]]));
let unchanged=0;for(const [name,code]of allFunctions(baseline)){assert.equal(allFunctions(html).get(name),code,'Functional change: '+name);unchanged++;}
assert.equal(html,baseline,'Complete built HTML matches the authoritative source assembly');
const prefix=s=>s.match(/<script>\s*([\s\S]*?)    const selectionScreen/)[1];assert.equal(prefix(html),prefix(baseline));
const keys=s=>[...s.matchAll(/(?:StorageKey\s*=\s*|(?:localStorage|appStorage)\.(?:getItem|setItem|removeItem)\()"([^"]+)"/g)].map(m=>m[1]);assert.deepEqual(keys(html),keys(baseline));
const ids=s=>[...s.slice(0,s.indexOf('<script>')).matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]).filter(id=>!['motionRuntime','designV3'].includes(id));
const previousIds=ids(baseline),currentIds=ids(html);assert.equal(currentIds.length,new Set(currentIds).size);assert.deepEqual(currentIds.filter(id=>previousIds.includes(id)),previousIds);
for(const match of html.matchAll(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/g))if(match[2].trim()){
 if(/type="application\/json"/.test(match[1]||''))JSON.parse(match[2]);else new Function(match[2]);
}
assert.ok(html.includes('/*! tailwindcss v4.3.3'));
assert.ok(html.includes('id="motionRuntime"'));
const runtimeMarkup=html.replace('<link rel="canonical" href="https://learnsth.netlify.app/">', ''); // Canonical is metadata, not a fetched resource.
assert.ok(!/<(?:script|link)[^>]+(?:src|href)="https?:/.test(runtimeMarkup));
assert.ok(!/@font-face|fonts\.googleapis|fonts\.gstatic/.test(html));
const ctx={themeMode:'light',selectedAccent:'orange',accentStored:true,accentGrid:{querySelectorAll:()=>[]},accentStatus:{},updateAnimatedText:()=>{},localStorage:{setItem:()=>{throw Error('Test must not store');}}};
ctx.appStorage = ctx.localStorage;
const properties=new Map();ctx.document={documentElement:{dataset:{},style:{setProperty:(name,value)=>properties.set(name,value)}},querySelector:()=>({}),getElementById:()=>null};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync('work/v30/app/accent-color-rules.js','utf8'),ctx);
const options=html.match(/const accentOptions = (\[[\s\S]*?\n    \]);/)[0];
vm.runInContext(options+'\n'+['colorChannels','blendColor','designLuminance','designContrast','designReadableAccent','applyAccent'].map(n=>fn(html,n)).join('\n'),ctx);
const colors=vm.runInContext('accentOptions',ctx);const failures=[];
for(const mode of ['light','dark'])for(const option of colors){
 ctx.themeMode=mode;vm.runInContext('applyAccent('+JSON.stringify(option.id)+',false)',ctx);
 for(const [foreground,background,min]of [['--ink','--surface',4.5],['--muted','--surface',4.5],['--muted','--page',4.5],['--muted','--secondary',4.5],['--accent-strong','--surface',4.5],['--accent-strong','--selected',4.5],['--accent-strong','--page',4.5],['--on-accent','--accent',4.5],['--accent-outline','--surface',3]]){
   const ratio=vm.runInContext('designContrast('+JSON.stringify(properties.get(foreground))+','+JSON.stringify(properties.get(background))+')',ctx);
   if(ratio<min)failures.push(`${mode}/${option.id} ${foreground} on ${background}: ${ratio.toFixed(2)}`);
 }
}
assert.deepEqual(failures,[],'Contrast failures');
const css=fs.readFileSync('work/v30/design.compiled.css','utf8');
const stickyNav=css.match(/body:not\(\.home-compact,\.quiz-active\.compact-quiz\) \.topbar\{([^}]*)\}/)?.[1];
assert.match(stickyNav, /background:(?:transparent|0 0|#0000)(?:;|$)/, 'Floating navigation leaves the scrolling content visible');
assert.match(stickyNav, /pointer-events:none/, 'The space around the buttons passes input to the content');
assert.match(css, /\.topbar button\{[^}]*pointer-events:auto/, 'The floating navigation buttons remain interactive');
assert.match(css, /#homeResumeCard\{[^}]*position:fixed/, 'Home Resume floats over the scrolling subjects');
assert.doesNotMatch(css, /--phone-dock-space|--phone-search-space/, 'Phone fullscreen uses the shared upper navigation and search');
assert.match(css, /#appContent :is\(#homeResumeCard,[^}]*bottom:var\(--fullscreen-action-bottom\)/, 'Fixed actions still clear the keyboard in phone fullscreen');
assert.ok(!css.includes('@import'), 'Every design stylesheet must be embedded for offline use');
assert.ok(css.includes('prefers-reduced-motion'));
assert.ok(css.includes('body.quiz-active.compact-quiz'));
assert.ok(css.includes('justify-content:safe center'));
assert.match(css,/html,body,main\{[^}]*overscroll-behavior-y:none/,'The actual page scrollers keep the vertical edge boundary');
assert.doesNotMatch(css,/\*\{[^}]*overscroll-behavior(?:-y)?:(?:none|contain)/,'Clipped cards must pass wheel/touch scroll to main');
assert.match(css,/(?:^|[{}])main\{[^}]*overflow-y:auto/,'Ordinary pages retain native vertical scrolling');
assert.match(css,/\.study-card\{[^}]*overflow-y:auto/,'Long learning cards remain scrollable');
assert.ok(css.includes('touch-action:manipulation'),'Touch and zoom gestures are not intercepted');
assert.ok(css.includes('.grade-name')&&css.includes('.grade-detail')&&css.includes('.daily-use-card'));
console.log('PASS:',unchanged,'top-level functions match their source assembly; vocabulary, storage keys and DOM IDs match sources.');
console.log('PASS:',colors.length,'current/legacy accent colors in light/dark modes meet tested text and focus contrast thresholds.');
console.log('PASS: Tailwind compiled, Motion bundled, scripts parse, no external fonts or runtime CDN, reduced motion and keyboard layout rules present.');
console.log('PASS: Compiled vertical edge boundaries preserve native page/card scrolling and touch declarations. Real device overscroll remains unverified.');
}).catch(error=>{console.error(error);process.exitCode=1;});
