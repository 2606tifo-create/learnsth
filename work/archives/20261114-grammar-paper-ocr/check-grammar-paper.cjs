"use strict";
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict"),{compileDesign}=require("./build-design.cjs"),{createApp}=require("./dom-harness.cjs");
const files=["grammar-catalog","grammar-sentences","grammar-rules","paper-rules","grammar-paper-rules"].map(name=>fs.readFileSync("work/v30/app/"+name+".js","utf8")).join("\n");
const env=vm.runInNewContext(files+`;const c=createGrammarCatalog(),r=createGrammarRules(c,createGrammarSentences(c));({r,p:createGrammarPaperRules(createPaperRules({isAnswerCorrect:()=>false}))})`);
const tasks=env.r.tasks("paper",["past-simple"],3),model=env.p.create(tasks);
env.p.merge(model,["1. First answer\n3. Third answer","3. Another answer\n99. Unknown\nUnnumbered"]);
assert.equal(model.answers[0].text,"First answer");assert.equal(model.answers[1].text,"");assert.equal(model.answers[2].text,"");assert.ok(model.issues.some(i=>i.kind==="duplicate"));assert.equal(env.p.validate(model).valid,false);
env.p.edit(model,1,"My manual answer");env.p.confirm(model,1,true);env.p.merge(model,["1. Replacement\n2. Second"]);assert.equal(model.answers[0].text,"My manual answer");assert.equal(model.answers[0].confirmed,true);
env.p.confirm(model,2,true);env.p.confirm(model,3,true);assert.equal(env.p.validate(model).valid,false,"A blank row needs an explicit blank decision");env.p.blank(model,3,true);env.p.confirm(model,3,true);assert.equal(env.p.validate(model).valid,true);
env.p.edit(model,2,"Changed");assert.equal(model.answers[1].confirmed,false);
async function run(){
 const {html}=await compileDesign(),app=createApp(html);const saved=app.run("JSON.stringify([wordProgress,ratingHistory,queue,queueIndex])");
 for(const id of ["englishSubjectButton","grammarButton","grammarTensesButton","grammarPracticeButton","grammarSelectAllButton","grammarStartButton","grammarPaperButton"])await app.get(id).click();
 assert.equal(app.run("currentScreen.id"),"grammarPaperScreen");assert.equal(app.run("grammarController.session().results.length"),0);
 const count=app.run("grammarController.session().tasks.length");for(let i=0;i<count;i++)await app.get("grammarPaperNextButton").click();
 assert.equal(app.get("grammarPaperReview").hidden,false);assert.equal(app.get("grammarPaperGradeButton").disabled,true);await app.get("grammarPaperGradeButton").click();assert.equal(app.run("grammarController.session().results.length"),0);
 const round=app.run("grammarController.session()");
 for(let i=0;i<count;i++){const input=app.get("grammarPaperAnswers").querySelectorAll("textarea")[i];input.value=i?round.tasks[i].mode==="recognize"?round.tasks[i].tense:round.tasks[i].target:"wrong";await input.dispatch("input");const confirm=app.get("grammarPaperAnswers").querySelectorAll('input[type="checkbox"]')[i*2];confirm.checked=true;await confirm.dispatch("change");}
 assert.equal(app.get("grammarPaperGradeButton").disabled,false);await app.get("grammarPaperGradeButton").click();assert.equal(app.run("currentScreen.id"),"grammarResultScreen");assert.equal(app.run("grammarController.session().wrong.length"),1);
 await app.get("grammarWrongButton").click();assert.equal(app.run("currentScreen.id"),"grammarPaperScreen");assert.equal(app.run("grammarController.session().tasks.length"),1);
 assert.equal(app.run("JSON.stringify([wordProgress,ratingHistory,queue,queueIndex])"),saved);console.log("PASS Grammar paper: exact numbering, duplicate/missing safety, manual edits, explicit blanks/confirmation, no premature grading, exact error repeat, unchanged vocabulary.");
  await app.get("grammarPaperNextButton").click();
  const file=new Blob(["synthetic photo"],{type:"image/png"});app.get("grammarPaperUpload").files=[file];await app.get("grammarPaperUpload").dispatch("change");assert.equal(app.get("grammarPaperOCRButton").disabled,false);
  let release;app.ctx.window.LearnnovasOCR={recognize:()=>new Promise(resolve=>{release=resolve;})};const pending=app.get("grammarPaperOCRButton").click();await app.get("backButton").click();release({rawText:"1. Must never arrive"});await pending;
  assert.equal(app.run("currentScreen.id"),"grammarModesScreen");assert.equal(app.get("grammarPaperAnswers").querySelector("textarea").value,"");assert.equal(app.run("grammarController.session().results.length"),0);
  app.run("openLearningScreen(englishScreen)");await app.get("englishResumeButton").click();
  app.ctx.window.LearnnovasOCR={recognize:async()=>({rawText:"1. Suggested"})};await app.get("grammarPaperOCRButton").click();assert.equal(app.get("grammarPaperAnswers").querySelector("textarea").value,"Suggested");assert.equal(app.get("grammarPaperGradeButton").disabled,true);
  let printed=false;app.ctx.window.print=()=>{printed=true;assert.ok(app.document.body.classList.contains("grammar-printing"));assert.ok(!app.get("grammarPrintSheet").querySelector("textarea"));};await app.get("grammarPrintButton").click();assert.equal(printed,true);assert.equal(app.document.body.classList.contains("grammar-printing"),false);
  const manual=app.get("grammarPaperAnswers").querySelector("textarea");manual.value="Manual answer";await manual.dispatch("input");await app.get("grammarPaperOCRButton").click();assert.equal(app.get("grammarPaperAnswers").querySelector("textarea").value,"Manual answer");
  app.ctx.window.LearnnovasOCR={recognize:()=>new Promise(resolve=>{release=resolve;})};const foreign=app.get("grammarPaperOCRButton").click();app.run('cloudUser={uid:"foreign"}');release({rawText:"1. Foreign must not apply"});await foreign;assert.equal(app.get("grammarPaperAnswers").querySelector("textarea").value,"Manual answer");
  assert.ok(!app.get("grammarPrintSheet").textContent.includes("Manual answer"));assert.equal(app.run("grammarController.session().results.length"),0);
}
run().catch(error=>{console.error(error);process.exitCode=1;});
