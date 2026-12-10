"use strict";
const {startMusicThroughSetup}=require('./music-setup-test-helpers.cjs');
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict"),{loadSources,renderApplication}=require("./build-assembly.cjs"),{createApp}=require("./dom-harness.cjs");
async function main(){
 if(process.argv[2]==="compact-trace"){compactTracing();return;}
 compactTracing();
 const sources=loadSources(process.cwd()),html=renderApplication(sources,{css:"",motion:"",version:"layout-test",readAsset:file=>fs.readFileSync(path.join("work/v30/assets",file))}),app=createApp(html,new Map(),"browser");
 if(process.argv[2]==="owners"){await owners(html);return;}
 const actions=app.document.querySelector(".selection-actions");assert.ok(actions,"Start keeps its transparent floating overlay without a white page band");
 assert.equal(actions.querySelector("#resumeExerciseButton"),null,"Continue no longer occupies the floating Start dock");assert.equal(app.get("resumeExerciseCard").parentElement,app.get("selectionScreen"),"The same Continue card stays in normal document flow");assert.equal(actions.children.length,1,"Only the original Start row floats");assert.equal(actions.querySelector("#startButton"),app.get("startButton"));assert.equal(app.get("navigationControls").querySelector("#homeButton"),app.get("homeButton"));assert.equal(app.get("navigationControls").querySelector("#backButton"),app.get("backButton"));
 await app.get("germanSubjectButton").click();await app.get("germanSpellingButton").click();await app.get("spellingCommaTheoryButton").click();assert.ok(app.get("commaTheoryBody").querySelectorAll("article").length>=5);assert.equal(app.get("commaTheoryBody").querySelectorAll("a").length,0,"No source links interrupt learner explanations");
 await app.get("backButton").click();await app.get("spellingCaseTheoryButton").click();assert.ok(app.get("caseTheoryBody").querySelectorAll("article").length>=14);assert.equal(app.get("caseTheoryBody").querySelectorAll("a").length,0);
 const css=fs.readFileSync("work/v30/interface.css","utf8");assert.match(css,/--selection-page-width:\s*calc\(100% - 2 \* var\(--space-page\)\)/);assert.match(css,/\.topbar \.navigation-controls\s*\{[^}]*position:\s*fixed/);assert.match(css,/\.selection-actions\s*\{[^}]*background:\s*transparent/);assert.doesNotMatch(css,/body:has\(#selectionScreen:not\(\[hidden\]\)\) main\s*\{[^}]*margin-bottom:\s*calc\(72px/);
 const compact=css.match(/body\.quiz-active\.compact-quiz \.topbar \.navigation-controls\s*\{([^}]+)\}/)[1];
 const header=css.match(/body:not\(\.home-compact,\.quiz-active\.compact-quiz\) \.topbar\s*\{([^}]+)\}/)?.[1];
 assert.ok(header,"Scrolling pages have a dedicated navigation header");
 assert.match(header,/position:\s*sticky\s*;/);
 assert.match(header,/(?:^|;)\s*top:\s*0\s*;/);
 assert.match(header,/background:\s*transparent\s*;/,"Scrolling content remains visible behind the floating buttons");
 assert.match(header,/pointer-events:\s*none\s*;/,"The transparent header leaves underlying controls clickable");
 assert.match(css,/\.topbar button\s*\{[^}]*pointer-events:\s*auto\b/,"The navigation buttons themselves remain clickable");
 assert.match(css,/@media\(max-height:520px\) and \(orientation:landscape\)/,'Short landscape music layout also applies below 520px width');
 const shortMusic=css.slice(css.indexOf('@media(max-height:280px)'),css.indexOf('/* Shared local tracing.'));
 assert.match(shortMusic,/#musicAnswers:not\(\[hidden\]\)[^{]*\{[^}]*display:flex/,'Contextual twelve-key names remain available in very short views');
 assert.match(shortMusic,/#musicFinishButton\s*\{[^}]*position:fixed[^}]*top:var\(--nav-top\)/,'Finish stays reachable beside navigation in very short views');
 assert.doesNotMatch(compact,/height:\s*0(?:px)?[;\s}]/,"Compact fixed group must have a real height; 0 centers 44px children at y=-16");
 assert.match(css,/compact-quiz #quizScreen \.quiz-meta\s*\{[^}]*padding-left:\s*calc\(2 \* var\(--nav-size\) \+ 16px\)/,"Quiz header reserves both navigation buttons and gaps");
 assert.equal(app.get("musicSubjectButton").querySelectorAll("svg.music-symbol").length,1);assert.equal(app.get("musicNotesButton").querySelectorAll("svg.music-symbol").length,1);
 app.run("openLearningScreen(settingsScreen)");assert.equal(app.get("backButton").hidden,false);assert.equal(app.get("homeButton").hidden,false,"Home accompanies Back in Settings too");
 app.run('chooseLearningMode(groups[0].entries.slice(0,2));startModeSession("cards")');assert.equal(app.get("backButton").hidden,false);assert.equal(app.get("homeButton").hidden,false,"Both floating navigation buttons remain available during a lesson");const held=app.run("JSON.stringify(progressSnapshot())");await app.get("homeButton").click();assert.equal(app.run("currentScreen.id"),"subjectScreen");await app.get("homeResumeButton").click();assert.equal(app.run("JSON.stringify(progressSnapshot())"),held,"Home does not discard the open lesson");
 console.log("PASS structural layout contracts, shared floating actions/navigation, source-free intact explanations and matching own music symbols; CSS checks are not real viewport checks");
 await owners(html);
}
function compactTracing(){
 const css=fs.readFileSync("work/v30/interface.css","utf8"),block=css.match(/@media\(max-height:500px\)\s*\{([^]*?)\n\}/)?.[1];assert.ok(block,"Compact tracing layout exists");
 const rules=text=>Array.from(text.matchAll(/([^{}]+)\{([^{}]*)\}/g),m=>({selectors:m[1].trim().split(",").map(s=>s.trim()),declarations:Object.fromEntries(m[2].split(";").filter(s=>s.includes(":")).map(s=>{const i=s.indexOf(":");return [s.slice(0,i).trim(),s.slice(i+1).trim()];}))}));
 const last=(rows,selector,property)=>rows.filter(r=>r.selectors.includes(selector)&&r.declarations[property]!==undefined).at(-1)?.declarations[property];
 const base=rules(css),compact=rules(block),flex=last(compact,"#tracingPracticeScreen .trace-board-actions button","flex")||last(base,".trace-board-actions button","flex"),basis=flex?.split(/\s+/).at(-1),buttonHeight=basis?.endsWith("px")?parseFloat(basis):parseFloat(last(base,"#tracingPracticeScreen .trace-board-actions button","min-height")||"44"),required=buttonHeight*2+8+48;
 const hiddenText=compact.flatMap(r=>r.declarations.display==="none"?r.selectors:[]).filter(s=>s.startsWith("#tracingPracticeScreen>p")),errors=[];
 assert.ok(hiddenText.length,"Exercise compact prose rule is covered");if(required>250-36)errors.push("Two tracing actions need "+required+"px in a 250px view with navigation");if(hiddenText.some(s=>!s.includes(":not(#tracingStatus)")))errors.push("Nonempty tracing status would be hidden with instructional prose");
 assert.deepEqual(errors,[],"Compact tracing must keep actions reachable and error status visible");console.log("PASS compact tracing cascade: two intrinsic actions fit a 250px view and nonempty errors remain visible; not a browser pixel check");
}
async function owners(html){
 const workspace=require("./cloud-workspace.js");
 for(const topic of ["music","wordClass","style","abc","style-result"]){
  const name=topic.split("-")[0],raw=new Map(),session=workspace.memory({}),uid="synthetic-guard-"+topic;
  const storage={get length(){return raw.size;},key:i=>[...raw.keys()][i]??null,getItem:k=>raw.get(k)??null,setItem:(k,v)=>raw.set(k,String(v))};
  const seed=workspace.create(storage,session,{uuid:()=>"generation-one"});seed.adopt(uid,{},{});
  const account=createApp(html,raw,"browser",{configureStorage(_r,_c,w){w.sessionStorage=session;}});
  account.run('cloudAwaiting=false;cloudUser={uid:'+JSON.stringify(uid)+'};'+name+'Controller.start()');
  if(name==="music"){account.run('musicController.openTasks()');await account.get("musicClefChoices").querySelector('[data-music-clef="treble"]').click();await account.get("musicLevelChoices").querySelector('[data-music-level="easy"]').click();await startMusicThroughSetup(account);}
  assert.ok(account.run(name+"Controller.session()"),"Active owner round before event");
  if(name==="style"){account.run('styleController.openTasks()');await account.get("styleMode-rewrite").click();await account.get("styleStartButton").click();account.get("styleInput").value="Privater unveränderter Entwurf";await account.get("styleInput").dispatch("input");}
  if(topic==="style-result")while(account.run("currentScreen.id")==="stylePracticeScreen"){if(!account.run("styleController.session().checked")){account.get("styleInput").value="Private Rohantwort";await account.get("styleInput").dispatch("input");await account.get("styleSubmitButton").click();}await account.get("styleNextButton").click();}
  const held=account.run(name+"Controller.session()"),before=JSON.stringify(held),key=seed.metaKey(uid).replace(/sync$/,"generation");raw.set(key,"generation-two");
  await account.dispatchWindow("storage",{key,newValue:"generation-two",oldValue:"generation-one"});
  assert.equal(account.run("currentScreen.id"),name+"SettingsScreen","Actual storage event immediately hides "+topic+" without a click");
  assert.equal(account.get(name+"PracticeScreen").hidden,true);assert.equal(account.get(name+"ResultScreen").hidden,true);assert.equal(JSON.stringify(held),before,"Private round/raw responses retained in the old tab");
 }
 console.log("PASS immediate real synthetic storage-event owner guard for four topics and raw style results, without navigation or data deletion");
}
main().catch(error=>{console.error(error);process.exitCode=1;});
