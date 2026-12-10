"use strict";
const fs = require("node:fs"), vm = require("node:vm"), assert = require("node:assert/strict");
const modules = ["math-rational", "math-algebra", "math-expressions", "math-generator"];
const source = modules.map(name => fs.readFileSync("work/v30/app/" + name + ".js", "utf8")).join("\n");
const context = vm.createContext({});
vm.runInContext(source + "\nconst numbers=createMathRationals(),algebra=createMathAlgebra(numbers),expressions=createMathExpressions(numbers,algebra);", context);
const domain = vm.runInContext("({numbers,algebra,expressions,createMathGenerator})", context);
const { numbers, algebra, expressions } = domain;
const evaluate = input => expressions.evaluate(expressions.parse(input));
let count = 0;
function check(name, action) { action(); count++; console.log("PASS " + name); }
function accepts(expression, correct, wrong = []) {
  const expected = evaluate(expression);
  for (const input of correct) assert.equal(expressions.check(input, expected).status, "correct", expression + " = " + input);
  for (const input of wrong) assert.equal(expressions.check(input, expected).status, "incorrect", expression + " != " + input);
}
function random(seed = 30429) {
  return () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
}
check("Pure domain modules use no DOM, browser, persistence, network or executable-input APIs", () => {
  assert.ok(!/\b(?:window|document|navigator|localStorage|fetch|eval|Function)\s*(?:\(|\.)/.test(source));
  assert.equal(algebra.format(evaluate("15-8")), "7");
});
check("All arithmetic operators, nested brackets and left-to-right equal precedence are exact", () => {
  for (const [input, expected] of [["12+8","20"],["25-13","12"],["6*4","24"],["48/6","8"],
    ["8+4*3","20"],["15-6/2","12"],["(5+3)*2","16"],["(12+8)*3-15","45"],
    ["120/(4+2)+15*3","65"],["(24-8)*(15+5)/4-17","63"],["(125-45)/(3+5)*(12-7)","50"],
    ["24/6/2","2"],["24/(6/2)","8"],["10-4-2","4"],["10-(4-2)","8"]]) {
    assert.equal(algebra.format(evaluate(input)), expected, input);
  }
});
check("Equivalent fractions, unreduced fractions, whole and decimal answers are accepted", () => {
  accepts("1/2+1/4", ["3/4","6/8","9/12","0.75","0,75"], ["2/3","0.750000000001"]);
  accepts("3/4-1/2", ["1/4","2/8","0.25"], ["1/2"]);
  accepts("2/3*3/5", ["2/5","6/15"], ["1/5"]);
  accepts("3/4/(1/2)", ["3/2","6/4","1.5"], ["3/8"]);
  accepts("3/2+1/2", ["2","4/2","2.0"], ["1"]);
});
check("Negative signs, decimal comma, Unicode operators and parentheses work consistently", () => {
  accepts("-48/(-6)", ["8","−48 ÷ (−6)"], ["-8"]);
  accepts("-15+28", ["13"], ["-13"]);
  accepts("-3/4+1/2", ["-1/4","1/(-4)","−0,25"], ["1/4"]);
  accepts("2*3", ["2×3","2·3"], ["5"]);
  assert.equal(algebra.format(evaluate("-2^2")), "-4");
  assert.equal(algebra.format(evaluate("(-2)^2")), "4");
});
check("Big integers and rational comparison do not use floating-point tolerances", () => {
  accepts("9007199254740992+1", ["9007199254740993"], ["9007199254740992"]);
  accepts("0.1+0.2", ["3/10","0.3"], ["0.300000000001"]);
  accepts("1/999999999999999999", ["2/1999999999999999998"], ["1/1000000000000000000"]);
});
check("Implicit multiplication, reordered terms and whole-number coefficients are equivalent", () => {
  accepts("3x+5x", ["8x","8*x","(4+4)x"], ["7x","8y"]);
  accepts("3x+5-2x+7", ["x+12","12+x","12+1*x"], ["x+11","2x+12"]);
  accepts("12x+8y-5x+3y", ["7x+11y","11y+7x"], ["7x+3y"]);
  accepts("15a-8b+12a+4b-6a", ["21a-4b","-4b+21a"], ["21a+4b"]);
});
check("Distributive law and fractional variable coefficients share one canonical representation", () => {
  accepts("3(2x+4)", ["6x+12","12+6x","3*(4+2*x)"], ["6x+4"]);
  accepts("4(2x+3)-5x", ["3x+12","12+3x"], ["3x+3"]);
  accepts("3(2x+5)-2(4x-3)", ["21-2x","-2x+21"], ["9-2x"]);
  accepts("3x/4+5x/8", ["11x/8","(11/8)*x","22*x/16"], ["8x/12"]);
  accepts("3x/4-2x/5+x/10", ["9x/20","18*x/40"], ["7x/20"]);
  accepts("(3x+6)/2-(x-4)/3", ["7x/6+13/3","(7x+26)/6"], ["7x/6+5"]);
});
check("Supported polynomial products and powers are compared algebraically, never by sample guessing", () => {
  accepts("(x+1)(x-1)", ["x^2-1","x*x-1"], ["x^2+1"]);
  accepts("(x+y)^2", ["x^2+2xy+y^2","y^2+x*x+2*x*y"], ["x^2+y^2"]);
  accepts("x-x+3", ["3","6/2"], ["x+3"]);
  accepts("(x-x+2)^0", ["1"], ["0"]);
});
check("Division by constant expressions is supported; variable denominators and zero are explicitly rejected", () => {
  accepts("x/(1/2)", ["2x"], ["x/2"]);
  accepts("x/(x-x+2)", ["x/2"], ["2x"]);
  for (const text of ["1/0","0/0","0/(x-x)","x/(1-1)","2/x","x/x","1/(x+1)","0^0"])
    assert.equal(expressions.check(text, evaluate("1")).status, "invalid", text);
});
check("Malformed or unsupported inputs are never executed or counted as wrong vocabulary-style answers", () => {
  for (const text of ["", " ", "alert(1)","globalThis.process.exit()","1;2","<img src=x>","constructor(1)",
    "Math.sqrt(4)","x=2","2**3","2^(-1)","x^5","2e3","Infinity","NaN","1//2","2 3","((2)","2)","z+1"]) {
    const result = expressions.check(text, evaluate("2")); assert.equal(result.status,"invalid",text); assert.ok(result.message.length > 0);
  }
  assert.equal(expressions.check("x-x+2",evaluate("2"),false).status,"invalid");
});
check("Length, token, nesting, degree and term bounds protect local responsiveness", () => {
  for (const text of ["1".repeat(241),"1+".repeat(61)+"1","(".repeat(17)+"1"+")".repeat(17),"x^4*x^4",
    "1".repeat(31),"0."+"1".repeat(13)]) assert.equal(expressions.check(text,evaluate("1")).status,"invalid",text);
});

// Independent exact numerical oracle for generated ASTs, evaluated at several variable assignments.
function q(n,d=1n) { n=BigInt(n);d=BigInt(d);assert.notEqual(d,0n);if(d<0n){n=-n;d=-d;}let a=n<0n?-n:n,b=d;while(b){const r=a%b;a=b;b=r;}return [n/(a||1n),d/(a||1n)]; }
function combine(a,b,op) {
  if(op==="+")return q(a[0]*b[1]+b[0]*a[1],a[1]*b[1]);
  if(op==="-")return q(a[0]*b[1]-b[0]*a[1],a[1]*b[1]);
  if(op==="*")return q(a[0]*b[0],a[1]*b[1]);
  return q(a[0]*b[1],a[1]*b[0]);
}
function oracle(ast,values) {
  if(ast.kind==="number")return q(ast.text);
  if(ast.kind==="fraction")return q(ast.n,ast.d);
  if(ast.kind==="variable")return q(values[ast.name]);
  if(ast.kind==="group")return oracle(ast.value,values);
  if(ast.kind==="unary"){const value=oracle(ast.value,values);return ast.op==="-"?[-value[0],value[1]]:value;}
  return combine(oracle(ast.left,values),oracle(ast.right,values),ast.op);
}
function walk(ast,action) { action(ast); if(ast.value)walk(ast.value,action);if(ast.left)walk(ast.left,action);if(ast.right)walk(ast.right,action); }
const configs = [];
for(const mode of ["integer","fraction","klapustri"])for(const difficulty of ["easy","hard","expert"])
  for(const negative of [false,true])for(const letters of [false,true])for(const numeric of mode==="klapustri"?["integer","fraction","mixed"]:["integer"])
    configs.push({mode,difficulty,negative,letters,numeric});
const generator = domain.createMathGenerator(numbers,algebra,expressions,random());
let generated = 0;
check("12,000 generated tasks across all 60 setting combinations agree with an independent exact oracle", () => {
  for(const config of configs) {
    const recent=[];
    for(let index=0;index<200;index++) {
      const task=generator.create(config,recent); generated++;
      assert.equal(expressions.check(task.answer,task.solution).status,"correct",JSON.stringify(config)+" "+task.answer);
      assert.ok(!recent.includes(task.key),"Recent duplicate "+task.key);recent.push(task.key);if(recent.length>30)recent.shift();
      for(const values of [{x:2,y:3,a:5,b:7},{x:-3,y:4,a:-2,b:6}])assert.deepEqual(oracle(task.ast,values),oracle(task.answerAST,values),task.key);
      if(!config.negative){
        assert.ok(Array.from(task.solution.values()).every(value=>value.n>=0n));
        walk(task.ast,node=>{assert.notEqual(node.kind,"unary");if(node.kind==="number")assert.ok(BigInt(node.text)>=0n);if(node.kind==="fraction")assert.ok(BigInt(node.n)>=0n);
          if(node.kind==="binary")assert.ok(Array.from(expressions.evaluate(node).values()).every(value=>value.n>=0n),"No negative intermediate coefficients");});
      }
      if(config.mode==="integer"||config.mode==="klapustri"&&config.numeric==="integer")assert.ok(Array.from(task.solution.values()).every(value=>value.d===1n));
      const letters=new Set();walk(task.ast,node=>{if(node.kind==="variable")letters.add(node.name);});
      if(!config.letters)assert.equal(letters.size,0);
      else {assert.ok(letters.size>=1);if(config.difficulty==="easy")assert.equal(letters.size,1);if(config.difficulty==="expert")assert.ok(letters.size>=2);}
      if(config.mode==="klapustri"&&config.numeric==="mixed") {
        const kinds=new Set();walk(task.ast,node=>kinds.add(node.kind));assert.ok(kinds.has("number")&&kinds.has("fraction"));
      }
    }
  }
});
check("All four base operators are generated, including exact integer division and negative results", () => {
  for(const mode of ["integer","fraction"]) {
    const seen=new Set();let negative=false;
    for(let i=0;i<500;i++){const task=generator.create({mode,negative:true});seen.add(task.ast.op);if(Array.from(task.solution.values()).some(value=>value.n<0n))negative=true;}
    assert.deepEqual([...seen].sort(),["*","+","-","/"].sort());assert.ok(negative);
  }
});
const negativeOnly = configs.filter(config=>config.negative).map(config=>({...config,positive:false}));
check("6,000 negative-only tasks keep every numeric operand negative and agree with the independent exact oracle", () => {
  for(const config of negativeOnly)for(let i=0;i<200;i++) {
    const task=generator.create(config);generated++;
    function operands(node,parent) {
      if(node.kind==="number"||node.kind==="fraction") {
        assert.equal(parent?.kind,"unary");assert.equal(parent.op,"-");
        assert.ok(BigInt(node.kind==="number"?node.text:node.n)>0n);
        if(node.kind==="fraction")assert.ok(BigInt(node.d)>0n);
      }
      if(node.value)operands(node.value,node);if(node.left)operands(node.left,node);if(node.right)operands(node.right,node);
    }
    operands(task.ast);
    assert.equal(expressions.check(task.answer,task.solution).status,"correct");
    for(const values of [{x:2,y:3,a:5,b:7},{x:-3,y:4,a:-2,b:6}])assert.deepEqual(oracle(task.ast,values),oracle(task.answerAST,values),task.key);
    if(config.mode==="integer"||config.mode==="klapustri"&&config.numeric==="integer")assert.ok(Array.from(task.solution.values()).every(value=>value.d===1n));
  }
  assert.equal(generator.settings({negative:true}).positive,true,"Legacy negative-enabled settings still permit both signs");
  assert.equal(generator.settings({positive:false,negative:false}).positive,true,"Invalid raw settings recover a usable positive default");
});
check("Difficulty changes denominator relationships, term counts, nesting and numerical workload", () => {
  for (const difficulty of ["hard", "expert"]) {
    const seen = new Set();
    for (let i = 0; i < 300; i++) {
      const task = generator.create({ mode: "integer", difficulty });
      if (!["+", "-"].includes(task.ast.op)) continue;
      seen.add(task.ast.op);
      const pair = difficulty === "expert" ? task.ast.left : task.ast;
      const a = Number(pair.left.text), b = Number(pair.right.text);
      if (pair.op === "+") assert.ok(a % 10 + b % 10 >= 10, "Hard addition requires a carry");
      else assert.ok(a > b && a % 10 < b % 10, "Hard subtraction requires borrowing");
      if (difficulty === "expert") assert.equal(task.ast.left.kind, "binary", "Expert addition/subtraction has an extra step");
    }
    assert.deepEqual([...seen].sort(), ["+", "-"]);
  }
  const metrics={};
  for(const mode of ["integer","fraction","klapustri"])for(const letters of [false,true])for(const difficulty of ["easy","hard","expert"]) {
    let operations=0, magnitude=0, groups=0;
    for(let i=0;i<100;i++)walk(generator.create({mode,letters,difficulty,numeric:"integer"}).ast,node=>{
      if(node.kind==="binary")operations++;if(node.kind==="group")groups++;if(node.kind==="number")magnitude+=Number(node.text);
    });
    metrics[mode+letters+difficulty]={operations,magnitude,groups};
  }
  for(const mode of ["integer","fraction","klapustri"]) {
    if(mode==="integer"){
      assert.ok(metrics.integerfalseexpert.magnitude>metrics.integerfalsehard.magnitude*2);
      assert.ok(metrics.integerfalseexpert.operations>metrics.integerfalsehard.operations);
    }
    else assert.ok(metrics[mode+"falseexpert"].operations>metrics[mode+"falseeasy"].operations);
    assert.ok(metrics[mode+"trueexpert"].operations>metrics[mode+"trueeasy"].operations);
  }
  assert.ok(metrics.klapustrifalseexpert.groups>metrics.klapustrifalseeasy.groups);
});
check("Low-entropy generators stay bounded and still return valid tasks without hanging", () => {
  for(const value of [0,.999999])for(const config of [...configs,...negativeOnly]){const fixed=domain.createMathGenerator(numbers,algebra,expressions,()=>value);const first=fixed.create(config);const second=fixed.create(config,[first.key]);assert.equal(expressions.check(second.answer,second.solution).status,"correct");}
});
console.log("Completed "+count+" exact mathematics checks; "+generated+" generated tasks verified without network or browser data.");
