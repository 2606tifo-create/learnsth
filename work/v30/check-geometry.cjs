"use strict";
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const {createApp}=require("./dom-harness.cjs");
const files=["geometry-catalog","geometry-rules"];
const source=files.map(name=>fs.readFileSync("work/v30/app/"+name+".js","utf8")).join("\n");
const context=vm.createContext({});vm.runInContext(source,context);
const data=vm.runInContext("createGeometryCatalog()",context), rules=vm.runInContext("createGeometryRules(createGeometryCatalog(),()=>0)",context);
const plain=value=>JSON.parse(JSON.stringify(value));
async function run(){
  assert.equal(data.shapes.length,11);assert.equal(new Set(data.shapes.map(x=>x.id)).size,11);
  const formulas={square:["U = 4a","A = a²"],rectangle:["U = 2(a + b)","A = a · b"],trapezoid:["U = a + b + c + d","A = (a + c) · h / 2"],parallelogram:["U = 2(a + b)","A = a · hₐ"],rhombus:["U = 4a","A = e · f / 2"],kite:["U = 2(a + b)","A = e · f / 2"],triangle:["U = a + b + c","A = a · hₐ / 2"],isosceles:["U = a + 2b","A = a · hₐ / 2"],equilateral:["U = 3a","A = √3 · a² / 4"],right:["U = a + b + c","A = a · b / 2"],circle:["U = 2πr = πd","A = πr²"]};
  for(const shape of data.shapes){assert.deepEqual(plain(shape.formulas),formulas[shape.id]);assert.ok(shape.letters.length&&shape.example&&shape.description);}
  assert.deepEqual(plain(data.prism.formulas),["V = G · h","M = Uɢ · h","O = 2G + M"]);assert.match(data.prism.note,/gerade/);
  assert.deepEqual(plain(data.categories.map(x=>x.id)),['planes','solids']);
  assert.deepEqual(plain(data.solids.map(x=>x.id)),['prism','pyramid']);
  assert.deepEqual(plain(data.pyramid.formulas),['V = G · h / 3','O = G + M','M = Summe der Flächen der Seitendreiecke']);
  assert.match(data.pyramid.note,/regelmäßig/);assert.match(data.pyramid.note,/hₛ/);
  // A nonsquare tangential base also allows equal side-face heights when the
  // apex is above its incenter. Regularity is sufficient, not necessary.
  assert.doesNotMatch(data.pyramid.note,/Nur bei einer regelmäßigen Pyramide haben die Seitendreiecke dieselbe Seitenhöhe/i,
    "Equal side-face heights must not be restricted exclusively to regular pyramids");
  assert.match(data.pyramid.example,new RegExp('V = '+(6*6*4/3)+' cm³'));assert.match(data.pyramid.example,new RegExp('M = '+(4*6*5/2)+' cm²'));assert.match(data.pyramid.example,new RegExp('O = '+(6*6+4*6*5/2)+' cm²'));
  for(const mode of ['names','parts','formulas']){
    const planes=rules.questions(mode,'planes'),solids=rules.questions(mode,'solids');
    assert.ok(planes.every(q=>data.shapes.some(s=>s.id===q.shape)));
    assert.ok(solids.some(q=>q.shape==='pyramid'));assert.ok(solids.every(q=>data.solids.some(s=>s.id===q.shape)));
    assert.ok(solids.every(q=>q.choices.length>=2&&new Set(q.choices).size===q.choices.length&&q.choices.includes(q.answer)));
  }
  const exampleAreas={square:4*4,rectangle:4*3,trapezoid:(8+4)*3/2,parallelogram:6*3,rhombus:6*8/2,kite:6*4/2,triangle:6*4/2,isosceles:6*4/2,right:3*4/2};
  for(const [id,area] of Object.entries(exampleAreas))assert.equal(Number(data.shapes.find(s=>s.id===id).example.match(/A = ([0-9]+) cm²/)[1]),area,"Independent numeric example: "+id);
  assert.match(data.shapes.find(s=>s.id==="equilateral").example,/A = 4√3 cm² ≈ 6,93/);assert.match(data.shapes.find(s=>s.id==="circle").example,/A = 9π cm² ≈ 28,27/);assert.match(data.prism.example,new RegExp("V = "+12*5+" cm³, M = "+14*5+" cm², O = "+(2*12+14*5)+" cm²"));
  assert.ok(!/\b(?:document|window|navigator|localStorage|fetch|appStorage)\b/.test(source));
  for(const mode of ["names","parts","formulas"]){
    const questions=rules.questions(mode);assert.equal(questions.length,mode==="parts"?14:13);assert.equal(new Set(questions.map(q=>q.id)).size,questions.length);
    for(const q of questions){assert.equal(q.choices.length,4);assert.equal(new Set(q.choices).size,4);assert.equal(q.choices.filter(x=>x===q.answer).length,1);if(mode==="names"){const members=[...data.shapes,...data.solids],shape=members.find(s=>s.id===q.shape);for(const choice of q.choices.filter(x=>x!==q.answer)){const other=members.find(s=>s.name===choice);assert.ok(!(shape.belongsTo||[]).includes(other.id)&&!(other.belongsTo||[]).includes(shape.id),"No valid superclass/subclass distractor");}}}
    const session=rules.start(questions);assert.equal(rules.answer(session,"invalid"),false);assert.equal(session.index,0);
    assert.equal(rules.answer(session,session.questions[0].answer),true);assert.equal(rules.answer(session,session.questions[0].answer),false);assert.equal(session.correct,1);
    assert.equal(rules.next(session),true);assert.equal(rules.next(session),false);
    while(session.index<session.questions.length){const q=session.questions[session.index];rules.answer(session,q.choices.find(c=>c!==q.answer));rules.next(session);}
    assert.equal(session.correct,1);assert.equal(session.wrong.length,questions.length-1);assert.deepEqual(plain(rules.start(session.wrong).questions.map(q=>q.id)),plain(session.wrong.map(q=>q.id)));
  }
  const html=fs.readFileSync("outputs/index.html","utf8"),app=createApp(html);
  assert.equal(app.get("theoryExplainButton").querySelector("strong").textContent,"Erklärung");
  assert.equal(app.get("theoryLearnButton").querySelector("strong").textContent,"Aufgaben");
  assert.equal(app.get("theoryModesTitle").textContent,"Aufgaben");
  for(const id of ["theoryNamesButton","theoryPartsButton","theoryFormulasButton"])
    assert.equal(app.get(id).children.length,1,"The mode choice contains only its heading");
  assert.doesNotMatch(app.get("theoryModesScreen").textContent,/Eine Runde fragt/);
  for(const shape of data.shapes){const svg=app.run('createGeometryFigure(createGeometryCatalog())('+JSON.stringify(shape.id)+',{labels:false})');assert.equal(svg.querySelectorAll(".geometry-mark").length,0,"No unintended highlight on a naming figure");if(["square","rhombus","equilateral"].includes(shape.id)){const points=svg.querySelector("polygon").getAttribute("points").split(" ").map(p=>p.split(",").map(Number));const lengths=points.map((p,i)=>Math.hypot(p[0]-points[(i+1)%points.length][0],p[1]-points[(i+1)%points.length][1]));assert.ok(Math.max(...lengths)-Math.min(...lengths)<.001,"Equal side geometry: "+shape.id);}}
  for(const q of data.parts){const svg=app.run('createGeometryFigure(createGeometryCatalog())('+JSON.stringify(q.shape)+',{mark:'+JSON.stringify(q.mark)+'})');assert.ok(svg.querySelectorAll(q.mark==="vertex"?".geometry-vertex-mark":".geometry-mark").length>0,"The requested part is actually marked: "+q.id);}
  app.run('chooseLearningMode(groups[0].entries.slice(0,3));startModeSession("write");typedAnswer.value="Mein Entwurf";saveProgress();openLearningScreen(subjectScreen);');
  const savedLearning=()=>{const snapshot=plain(app.run("progressSnapshot()"));delete snapshot.screen;return snapshot;};
  const lesson=savedLearning();await app.get("mathSubjectButton").click();await app.get("mathTheoryButton").click();assert.equal(app.run("currentScreen.id"),"theoryScreen");
  await app.get("theoryPlanesButton").click();assert.equal(app.run("currentScreen.id"),"theoryTopicScreen");assert.equal(app.get("theoryTopicTitle").textContent,"Flächen");
  await app.get("theoryExplainButton").click();assert.equal(app.get("theoryCatalog").children.length,12);
  await app.get("theoryCatalog").children.find(button=>button.dataset.geometry==="right").click();assert.equal(app.get("theoryDetailTitle").textContent,"Rechtwinkliges Dreieck");assert.ok(app.get("theoryDetailBody").querySelector("svg"));assert.match(app.get("theoryDetailBody").textContent,/Hypotenuse/);
  await app.get("settingsButton").click();await app.get("backButton").click();assert.equal(app.run("currentScreen.id"),"theoryDetailScreen");
  await app.get("backButton").click();await app.get("backButton").click();await app.get("theoryLearnButton").click();await app.get("theoryNamesButton").click();assert.equal(app.run("currentScreen.id"),"theoryQuizScreen");assert.equal(app.get("settingsButton").hidden,true);
  const session=()=>app.run("geometryController.session()");let safety=0;
  while(app.run("currentScreen.id")==="theoryQuizScreen"){
    assert.ok(safety++<20);const q=session().questions[session().index],correct=safety>1;const label=correct?q.answer:q.choices.find(c=>c!==q.answer);const button=app.get("theoryChoices").children.find(b=>b.textContent===label);await button.click();await button.click();assert.equal(session().correct,Math.max(0,safety-1));assert.match(app.get("theoryFeedback").textContent,correct?/Richtig/:/Richtige Antwort/);await app.get("theoryNextButton").click();
  }
  assert.equal(app.run("currentScreen.id"),"theoryResultScreen");assert.equal(app.get("theoryWrongButton").hidden,false);await app.get("theoryWrongButton").click();assert.equal(session().questions.length,1);assert.equal(session().correct,0);
  assert.deepEqual(savedLearning(),lesson,"Only navigation changes; all vocabulary draft/session/error/Undo data stays identical");
  await app.get("backButton").click();await app.get("homeButton").click();app.get("homeSearchInput").value="Raute";await app.get("homeSearchInput").dispatch("input");await app.get("homeSearchForm").dispatch("submit");assert.equal(app.get("theoryDetailTitle").textContent,"Raute");await app.get("backButton").click();assert.equal(app.run("currentScreen.id"),"theoryExplainScreen");
  for(const blocked of [false,true]){const isolated=createApp(html,new Map(),"standalone",{configureStorage(raw,ctx){ctx.navigator.onLine=false;if(blocked){raw.getItem=()=>{throw Error("blocked")};raw.setItem=()=>{throw Error("blocked")};}}});await isolated.get("mathSubjectButton").click();await isolated.get("mathTheoryButton").click();await isolated.get("theoryPlanesButton").click();await isolated.get("theoryLearnButton").click();await isolated.get("theoryPartsButton").click();assert.equal(isolated.get("theoryChoices").children.length,4);}
  let historic;historic=createApp(html,new Map(),"browser",{configureStorage(raw,ctx,win){const stack=[null];let index=0;win.history={get state(){return stack[index];},replaceState(s){stack[index]=structuredClone(s);},pushState(s){stack.splice(index+1);stack.push(structuredClone(s));index++;},go(n){const next=index+n;if(next<0||next>=stack.length)return;index=next;historic.dispatchWindow("popstate",{state:stack[index]});},back(){this.go(-1);},forward(){this.go(1);}};}});
  await historic.get("mathSubjectButton").click();await historic.get("mathTheoryButton").click();await historic.get("theoryPlanesButton").click();await historic.get("theoryExplainButton").click();await historic.get("theoryCatalog").children.find(b=>b.dataset.geometry==="circle").click();historic.window.history.back();assert.equal(historic.run("currentScreen.id"),"theoryExplainScreen");historic.window.history.forward();assert.equal(historic.get("theoryDetailTitle").textContent,"Kreis");await historic.get("backButton").click();await historic.get("backButton").click();await historic.get("theoryLearnButton").click();await historic.get("theoryFormulasButton").click();await historic.get("theoryChoices").children[0].click();const checked=historic.run("geometryController.session().checked");historic.window.history.back();historic.window.history.forward();assert.equal(historic.run("currentScreen.id"),"theoryQuizScreen");assert.equal(historic.run("geometryController.session().checked"),checked,"Back/Forward cannot erase a checked answer");
  await historic.get("backButton").click();await historic.get("homeButton").click();await historic.get("mathSubjectButton").click();await historic.get("mathTheoryButton").click();await historic.get("theoryPlanesButton").click();await historic.get("theoryExplainButton").click();await historic.get("theoryCatalog").children.find(b=>b.dataset.geometry==="square").click();await historic.get("backButton").click();await historic.get("theoryCatalog").children.find(b=>b.dataset.geometry==="rectangle").click();historic.window.history.back();assert.equal(historic.run("currentScreen.id"),"theoryExplainScreen","Switching a shape after Back must not overwrite the explanation overview in browser history");
  app.run('openMath()');await app.get('mathTheoryButton').click();await app.get('theorySolidsButton').click();
  assert.equal(app.get('theoryTopicTitle').textContent,'Körper');assert.equal(app.run('getBackTarget().id'),'theoryScreen');
  await app.get('theoryExplainButton').click();assert.deepEqual(app.get('theoryCatalog').children.map(b=>b.dataset.geometry),['prism','pyramid','labels']);
  await app.get('theoryCatalog').children.find(b=>b.dataset.geometry==='pyramid').click();assert.equal(app.get('theoryDetailTitle').textContent,'Pyramide');assert.match(app.get('theoryDetailBody').textContent,/hₛ/);assert.ok(app.get('theoryDetailBody').querySelector('svg'));
  await app.get('backButton').click();await app.get('backButton').click();await app.get('theoryLearnButton').click();
  for(const id of ['theoryNamesButton','theoryPartsButton','theoryFormulasButton']){
    await app.get(id).click();const selectedState=session();assert.equal(selectedState.category,'solids');assert.ok(selectedState.questions.every(q=>['prism','pyramid'].includes(q.shape)));
    const missed=selectedState.questions[0].id;let firstQuestion=true;
    while(app.run('currentScreen.id')==='theoryQuizScreen'){
      const q=session().questions[session().index],choice=firstQuestion?q.choices.find(c=>c!==q.answer):q.answer;firstQuestion=false;
      await app.get('theoryChoices').children.find(b=>b.textContent===choice).click();await app.get('theoryNextButton').click();
    }
    await app.get('theoryWrongButton').click();assert.deepEqual(plain(session().questions.map(q=>q.id)),[missed],'Body error repeat never adds plane questions');
    await app.get('backButton').click();
  }
  await app.get('theoryPartsButton').click();const savedBodyRound=app.run('JSON.stringify(geometryController.session())');
  app.run('openMath()');await app.get('mathTheoryButton').click();await app.get('theoryPlanesButton').click();await app.get('theoryExplainButton').click();
  app.run('openMath()');await app.get('mathResumeButton').click();assert.equal(app.get('theoryTopicTitle').textContent,'Körper');assert.equal(app.run('JSON.stringify(geometryController.session())'),savedBodyRound,'Exploring a different category cannot change the unfinished round');
  await app.get('backButton').click();await app.get('homeButton').click();app.get('homeSearchInput').value='Pyramide';await app.get('homeSearchInput').dispatch('input');await app.get('homeSearchForm').dispatch('submit');
  assert.equal(app.get('theoryDetailTitle').textContent,'Pyramide');assert.equal(app.get('theoryTopicTitle').textContent,'Körper');await app.get('backButton').click();assert.equal(app.run('currentScreen.id'),'theoryExplainScreen');await app.get('backButton').click();assert.equal(app.run('currentScreen.id'),'theoryTopicScreen');
  assert.deepEqual(savedLearning(),lesson,'New body lessons keep all vocabulary data unchanged');
  console.log("PASS Geometry: eleven plane forms plus prisms/pyramids, verified formulas and SVGs, separate categories/three modes, finite exact repeats, history/search/resume, unchanged vocabulary and offline/blocked storage.");
}
run().catch(error=>{console.error(error);process.exitCode=1;});
