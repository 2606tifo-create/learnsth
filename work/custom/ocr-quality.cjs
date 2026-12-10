"use strict";
// Optional real-engine benchmark. npm test uses the dependency-free image/parser
// scenarios; this diagnostic accepts an already installed Sharp module.
const fs = require("node:fs"), path = require("node:path"), assert = require("node:assert/strict");
const imageRules = require("./ocr-image.js"), parser = require("./ocr-parser.js");
async function run({ sharp, root }) {
  const expected = [["apple","Apfel"],["forest","Wald"],["to improve","verbessern"],
    ["environment","Umwelt"],["waterfall","Wasserfall"],["bicycle","Fahrrad"]];
  const folder = path.join(root, "work/build-tests/ocr-quality-20261025"); fs.mkdirSync(folder, { recursive: true });
  function svg(ink, paper) {
    return Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="800" height="430"><rect width="100%" height="100%" fill="'+paper+'"/><g font-family="Arial" font-size="22" fill="'+ink+'">'+expected.map(([en,de],i)=>'<text x="30" y="'+(50+i*62)+'">'+en+'</text><text x="440" y="'+(50+i*62)+'">'+de+'</text>').join('')+'</g></svg>');
  }
  const clean = await sharp(svg("#151515", "#ffffff")).png().toBuffer();
  const fixtures = [["clean",clean], ["small",await sharp(clean).resize({width:400}).png().toBuffer()],
    ["low-contrast",await sharp(svg("#bcbcbc", "#dedede")).png().toBuffer()]];
  const shade = await sharp(clean).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  for (let y=0;y<shade.info.height;y++) for(let x=0;x<shade.info.width;x++) {
    const p=(y*shade.info.width+x)*4, factor=.28+.72*x/(shade.info.width-1);
    for(let c=0;c<3;c++) shade.data[p+c]=Math.round(shade.data[p+c]*factor);
  }
  const shadow=await sharp(shade.data,{raw:{width:shade.info.width,height:shade.info.height,channels:4}}).png().toBuffer();
  fixtures.push(["shadow",shadow], ["small-shadow",await sharp(shadow).resize({width:400}).png().toBuffer()],
    ["soft",await sharp(clean).blur(.7).png().toBuffer()]);
  const core = await require(path.join(root, "outputs/ocr/core/tesseract-core-lstm.wasm.js"))({TesseractProgress(){}});
  for(const lang of ["eng","deu"]) core.FS.writeFile('/'+lang+'.traineddata',fs.readFileSync(path.join(root,'outputs/ocr/lang/'+lang+'.traineddata')));
  const api = new core.TessBaseAPI(); assert.equal(api.Init(null,"eng+deu",1),0);
  api.SetPageSegMode(6); api.SetVariable("preserve_interword_spaces","1");
  function recognize(png) {
    core.FS.writeFile('/input',png); assert.notEqual(api.SetImageFile(1,0),1); api.Recognize(null);
    const data={text:api.GetUTF8Text(),blocks:JSON.parse(api.GetJSONText()).blocks,confidence:api.MeanTextConf()};
    const parsed=parser.parse(data);
    return {correct:expected.filter(([en,de])=>parsed.pairs.some(p=>p.english===en&&p.german===de)).length,
      confidence:data.confidence,pairs:parsed.pairs.map(p=>[p.english,p.german]),rawText:data.text};
  }
  const measurements=[];
  try {
    for(const [name,source] of fixtures) {
      const before=recognize(source), meta=await sharp(source).metadata(), size=imageRules.dimensions(meta.width,meta.height);
      const rgba=await sharp(source).resize(size.width,size.height).ensureAlpha().raw().toBuffer();
      const began=performance.now(); imageRules.normalizeRGBA(rgba,size.width,size.height);
      const processingMs=Math.round(performance.now()-began);
      const enhanced=await sharp(rgba,{raw:{width:size.width,height:size.height,channels:4}}).png().toBuffer();
      const after=recognize(enhanced);
      fs.writeFileSync(path.join(folder,name+'.png'),source); fs.writeFileSync(path.join(folder,name+'-enhanced.png'),enhanced);
      measurements.push({name,total:expected.length,before,after,processingMs});
      console.log('PASS OCR quality '+name+': '+before.correct+' -> '+after.correct+'/'+expected.length+' exact pairs');
      assert.ok(after.correct>=before.correct,name+' must not regress');
    }
  } finally { api.End(); }
  const before=measurements.reduce((n,item)=>n+item.before.correct,0), after=measurements.reduce((n,item)=>n+item.after.correct,0);
  fs.writeFileSync(path.join(folder,'quality-report.json'),JSON.stringify({expected,before,after,total:expected.length*fixtures.length,measurements},null,2));
  assert.ok(after>before,'The challenging fixtures must measurably improve');
  console.log('PASS Real local engine: '+before+' -> '+after+'/'+(expected.length*fixtures.length)+' exact pairs across six synthetic photos. No device-camera claim.');
}
module.exports = { run };
