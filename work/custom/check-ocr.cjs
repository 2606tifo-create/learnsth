'use strict';
const assert = require('assert/strict'), fs = require('fs'), path = require('path'), vm = require('vm'), zlib = require('zlib'), crypto = require('crypto');
const parser = require('./ocr-parser.js');
const imageRules = require('./ocr-image.js');
const root = path.resolve(__dirname, '../..');
const assetRoot = path.join(root, 'outputs/ocr');
function argument(name) {
  const index = process.argv.indexOf(name);
  if (index < 0) return null;
  const value = process.argv[index + 1];
  if (!value || value.startsWith('--')) throw Error('Missing path after ' + name);
  return path.resolve(value);
}
function imageTool() {
  const modulePath = argument('--sharp-module') || path.join(root, 'node_modules/sharp');
  try { return require(modulePath); }
  catch (error) { throw Error('Optional raster diagnostics require a local Sharp installation. Supply --sharp-module <path>; npm test does not require Sharp.', { cause: error }); }
}
const word = (text, x, y, width = text.length * 13, confidence = 95) => ({ text, confidence, bbox: { x0: x, y0: y, x1: x + width, y1: y + 26 } });
const table = { text: 'apple Apfel\nto notice sth. etwas bemerken\nto throw away wegwerfen', words: [
  word('wegwerfen', 430, 160), word('away', 174, 160), word('apple', 20, 40), word('Apfel', 430, 40),
  word('to', 20, 100), word('notice', 60, 100), word('sth.', 157, 100), word('etwas', 430, 100), word('bemerken', 510, 100),
  word('to', 20, 160), word('throw', 60, 160)
] };
let checks = 0;
function check(name, run) { run(); checks++; console.log('PASS', name); }
check('Geometry pairs independently detected columns in original vertical order', () => {
  const result = parser.parse(table);
  assert.equal(result.strategy, 'columns');
  assert.deepEqual(result.pairs.map(item => [item.english, item.german]), [['apple', 'Apfel'], ['to notice sth.', 'etwas bemerken'], ['to throw away', 'wegwerfen']]);
});
check('Reverse-language columns retain all rows', () => {
  const result = parser.parse(table, { languageLeft: 'german' });
  assert.deepEqual(result.pairs.map(item => [item.english, item.german]), [['Apfel', 'apple'], ['etwas bemerken', 'to notice sth.'], ['wegwerfen', 'to throw away']]);
});
check('Nested Tesseract blocks and independent left/right lines join by position', () => {
  const result = parser.parse({ blocks: [{ paragraphs: [{ lines: [{ words: table.words.filter(item => item.bbox.x0 < 400) }, { words: table.words.filter(item => item.bbox.x0 >= 400) }] }] }] });
  assert.equal(result.pairs.length, 3); assert.equal(result.pairs[1].german, 'etwas bemerken');
});
check('Ambiguous or missing translations are visible, not discarded', () => {
  const result = parser.parse({ text: 'Heading\napple Apfel\nunknown', words: [word('Heading', 20, 0), word('apple', 20, 50), word('Apfel', 430, 50), word('unknown', 20, 100)] });
  assert.equal(result.pairs.length, 3);
  assert.equal(result.pairs[0].english, 'Heading'); assert.equal(result.pairs[0].german, ''); assert.equal(result.pairs[0].review, true);
  assert.equal(result.pairs[2].english, 'unknown'); assert.ok(result.warnings.length >= 2);
});
check('Low-confidence recognized words are flagged without losing the pair', () => {
  const result = parser.parse({ words: [word('applc', 20, 0, 70, 50), word('Apfel', 430, 0)] });
  assert.equal(result.pairs[0].english, 'applc'); assert.equal(result.pairs[0].german, 'Apfel'); assert.equal(result.pairs[0].review, true);
  const low = parser.parse({ words: [word('applc', 20, 0, 70, 50), word('Apfel', 430, 0, 70, 50)] });
  assert.equal(low.pairs[0].review, true); assert.ok(low.warnings.length);
});
check('Fallback parses tabs, wide spaces and spaced delimiters without splitting hyphenated words', () => {
  const result = parser.parseText('English\tDeutsch\nwell-known - bekannt\nto ask\tfragen\nthrow away  wegwerfen\napple = Apfel\nbanana: Banane\nlonely line');
  assert.deepEqual(result.pairs.map(item => [item.english, item.german]), [['well-known', 'bekannt'], ['to ask', 'fragen'], ['throw away', 'wegwerfen'], ['apple', 'Apfel'], ['banana', 'Banane'], ['lonely line', '']]);
  assert.equal(result.pairs.at(-1).review, true); assert.ok(result.warnings.some(message => message.includes('lonely line')));
});
check('Extra columns are retained as an explicitly uncertain text pair', () => {
  const result = parser.parseText('apple | Apfel | note');
  assert.equal(result.pairs[0].german, 'Apfel · note'); assert.equal(result.pairs[0].review, true);
  const columns = parser.parse({ words: [word('apple', 20, 0), word('Apfel', 350, 0), word('banana', 700, 0), word('Banane', 1050, 0)] });
  assert.equal(columns.pairs[0].review, true); assert.ok(columns.warnings.length);
  assert.ok(columns.pairs[0].sourceText.includes('banana') && columns.pairs[0].sourceText.includes('Banane'));
});
check('TSV boxes produce the same safe pairing', () => {
  const tsv = 'level\tleft\ttop\twidth\theight\tconf\ttext\n5\t20\t10\t80\t26\t90\tapple\n5\t430\t10\t80\t26\t90\tApfel';
  const result = parser.parse({ tsv }); assert.equal(result.pairs[0].english, 'apple'); assert.equal(result.pairs[0].german, 'Apfel');
});
check('Blank recognition gives an empty review and no invented translations', () => {
  assert.deepEqual(parser.parse({ text: '' }).pairs, []);
  assert.equal(parser.parseText('untranslated').pairs[0].german, '');
});
check('Explicit wrapped translations join without moving the following vocabulary row', () => {
  const result = parser.parse({ words: [word('environment',20,0),word('Umwelt /',430,0),word('Umgebung',430,30),word('forest',20,90),word('Wald',430,90)] });
  assert.deepEqual(result.pairs.map(p=>[p.english,p.german]),[['environment','Umwelt / Umgebung'],['forest','Wald']]);
  assert.equal(result.pairs[0].review,true); assert.ok(result.pairs[0].sourceText.includes('Umgebung'));
  assert.ok(result.warnings.some(text=>text.includes('Zeilenumbrüche')));
});
check('Missing source words remain incomplete rather than attaching to another translation', () => {
  const result=parser.parse({words:[word('environment',20,0),word('Umwelt',430,0),word('orphan',430,30),word('forest',20,90),word('Wald',430,90)]});
  assert.equal(result.pairs.length,3);assert.equal(result.pairs[1].english,'');assert.equal(result.pairs[1].german,'orphan');
  assert.equal(result.pairs[1].review,true);assert.equal(result.pairs[2].english,'forest');
});
check('Wrapped vocabulary also preserves the explicitly selected reversed languages', () => {
  const result=parser.parse({words:[word('Umwelt /',20,0),word('environment',430,0),word('Umgebung',20,30),word('Wald',20,90),word('forest',430,90)]},{languageLeft:'german'});
  assert.deepEqual(result.pairs.map(p=>[p.english,p.german]),[['environment','Umwelt / Umgebung'],['forest','Wald']]);
});
check('Image preparation enlarges small text within the existing pixel and edge limits', () => {
  assert.deepEqual(imageRules.dimensions(400,200),{width:800,height:400});
  for(const [width,height]of [[4000,3000],[8000,1000],[1,20000]]){
    const size=imageRules.dimensions(width,height);assert.ok(size.width<=2600&&size.height<=2600);assert.ok(size.width*size.height<=5500000);
  }
  assert.throws(()=>imageRules.dimensions(0,100));assert.throws(()=>imageRules.dimensions(Infinity,100));
});
check('Local contrast keeps readable black ink, neutral backgrounds and transparent pixels', () => {
  const data=new Uint8ClampedArray(96*48*4);
  for(let y=0;y<48;y++)for(let x=0;x<96;x++){
    const p=(y*96+x)*4,bg=Math.round(100+150*x/95),ink=y>=16&&y<28&&x%24<8,value=ink?Math.round(bg*.1):bg;
    data[p]=data[p+1]=data[p+2]=value;data[p+3]=255;
  }
  const left=(5*96+5)*4,right=(5*96+90)*4,oldDifference=Math.abs(data[left]-data[right]),oldShadow=data[left];
  imageRules.normalizeRGBA(data,96,48);
  assert.ok(data[left]>oldShadow,'The shadowed paper becomes brighter');
  assert.ok(Math.abs(data[left]-data[right])<oldDifference,'Lighting becomes more uniform across the page');
  assert.ok(data[(20*96+3)*4]<100,'Dark text remains distinct');
  const transparent=new Uint8ClampedArray(4);imageRules.normalizeRGBA(transparent,1,1);assert.deepEqual([...transparent],[255,255,255,255]);
  assert.throws(()=>imageRules.normalizeRGBA(new Uint8Array(3),1,1));assert.throws(()=>imageRules.normalizeRGBA(new Uint8Array(4),5500001,1));
});
check('Runtime is valid JavaScript and contains no payment, upload or remote-endpoint calls', () => {
  const source = fs.readFileSync(path.join(__dirname, 'ocr.js'), 'utf8');
  new vm.Script(source);
  assert.equal(source.includes('https://'), false); assert.equal(source.includes('fetch('), false);
  assert.equal(source.includes('createWorker(languages, 1, config)'), true);
});
function packageEntry(archive, wanted) {
  const tar = zlib.gunzipSync(fs.readFileSync(archive));
  for (let offset = 0; offset + 512 <= tar.length;) {
    const header = tar.subarray(offset, offset + 512);
    const name = header.subarray(0, 100).toString().split('\0')[0].replace(/^package\//, '');
    if (!name) break;
    const size = parseInt(header.subarray(124, 136).toString().split('\0')[0].trim(), 8) || 0;
    if (name === wanted) return tar.subarray(offset + 512, offset + 512 + size).toString();
    offset += 512 + Math.ceil(size / 512) * 512;
  }
  throw Error('Package file missing: ' + wanted);
}
async function realRecognition() {
  if (!fs.existsSync(path.join(assetRoot, 'lang/eng.traineddata'))) throw Error('Language assets not prepared yet');
  const factory = require(path.join(assetRoot, 'core/tesseract-core-lstm.wasm.js'));
  let unexpectedFetch = false;
  const fetchBefore = global.fetch;
  global.fetch = () => { unexpectedFetch = true; throw Error('Core attempted a network request'); };
  let module;
  try { module = await factory({ TesseractProgress() {} }); } finally { global.fetch = fetchBefore; }
  assert.equal(unexpectedFetch, false, 'The self-contained core JS must not fetch WASM');
  console.log('PASS Core initializes from embedded WASM without network'); checks++;
  for (const language of ['eng', 'deu']) module.FS.writeFile('/' + language + '.traineddata', fs.readFileSync(path.join(assetRoot, 'lang/' + language + '.traineddata')));
  const api = new module.TessBaseAPI();
  assert.equal(api.Init(null, 'eng+deu', 1), 0);
  api.SetVariable('preserve_interword_spaces', '1'); api.SetPageSegMode(6);
  const sharp = imageTool();
  const expected = [['apple', 'Apfel'], ['to notice sth.', 'etwas bemerken'], ['to throw away', 'wegwerfen'], ['environment', 'Umwelt']];
  for (const reverse of [false, true]) {
    const texts = expected.map(([en, de], i) => '<text x="80" y="' + (110 + i * 105) + '">' + (reverse ? de : en) + '</text><text x="900" y="' + (110 + i * 105) + '">' + (reverse ? en : de) + '</text>').join('');
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="560"><rect width="100%" height="100%" fill="white"/><g font-family="Arial" font-size="44" fill="black">' + texts + '</g></svg>';
    const png = await sharp(Buffer.from(svg)).png().toBuffer();
    fs.writeFileSync(path.join(__dirname, 'vendor-cache/table-' + (reverse ? 'german-left' : 'english-left') + '.png'), png);
    module.FS.writeFile('/input', png); assert.notEqual(api.SetImageFile(1, 0), 1); api.Recognize(null);
    const data = { text: api.GetUTF8Text(), blocks: JSON.parse(api.GetJSONText()).blocks, confidence: api.MeanTextConf() };
    const result = parser.parse(data, { languageLeft: reverse ? 'german' : 'english' });
    assert.deepEqual(result.pairs.map(item => [item.english, item.german]), expected);
    console.log('PASS Real raster OCR', reverse ? 'German-left' : 'English-left', 'confidence', data.confidence); checks++;
  }
  api.End();
  const createWorker = packageEntry(path.join(__dirname, 'vendor-cache/tesseract.js-7.0.0.tgz'), 'src/createWorker.js');
  assert.ok(createWorker.includes('loadLanguageInternal(langs)') && createWorker.includes('initializeInternal(langs, oem, config)'), 'Pinned API forwards language codes consistently');
  console.log('PASS createWorker forwards string language codes consistently for embedded and hosted imports'); checks++;
  const sources = JSON.parse(fs.readFileSync(path.join(assetRoot, 'SOURCES.json'), 'utf8'));
  for (const entry of sources.files) {
    const bytes = fs.readFileSync(path.join(assetRoot, entry.file));
    assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'), entry.sha256);
    assert.equal(bytes.length, entry.bytes);
  }
  console.log('PASS', sources.files.length, 'pinned vendored assets retain verified hashes'); checks++;
}
async function bridgeFixture(results, options = {}) {
  let calls=0,terminations=0,creations=0,closed=0,configuration;
  const worker={setParameters:async()=>{},recognize:async()=>({data:results[Math.min(calls++,results.length-1)]}),terminate:async()=>{terminations++;}};
  const png=new Blob([new Uint8Array([137,80,78,71,13,10,26,10,0,0,0,0])],{type:'image/png'});
  const fixture=vm.createContext({Blob,Uint8Array,Uint8ClampedArray,URL,AbortController,WebAssembly,setTimeout,clearTimeout,Worker:class {terminate(){}},
    location:{protocol:'https:'},document:{baseURI:'https://local-test.invalid/',getElementById(){return null;},createElement(tag){
      assert.equal(tag,'canvas');return {getContext(){return {fillRect(){},drawImage(){},getImageData(){return {data:new Uint8ClampedArray(200*100*4).fill(255)};},putImageData(){}};},toBlob(callback){callback(png);}};
    }},createImageBitmap:async()=>({width:100,height:50,close(){closed++;}}),LearnnovasOCRImage:imageRules,LearnnovasOCRParser:parser,
    Tesseract:{createWorker:async(_languages,_mode,config)=>{creations++;configuration=config;return worker;}}});
  fixture.window=fixture;
  vm.runInContext(fs.readFileSync(path.join(__dirname,'ocr.js'),'utf8'),fixture);
  try { const result=await fixture.LearnnovasOCR.recognize(png,options);return {result,calls,terminations,creations,closed,configuration}; }
  catch(error){error.fixture={calls,terminations,creations,closed};throw error;}
}
async function portableWorkerRecognition() {
  // Execute the shipped browser bundles and our blob-worker bootstrap in browser-shaped VMs.
  // This is a worker/API test, not a claim of device UI or camera testing.
  const urls = new Map(); let nextUrl = 1, context;
  let rejectBitmap = false, failWorker = false, imageFallbacks = 0;
  let workerCreations = 0, workerTerminations = 0, forbiddenRequests = 0;
  class MemoryBlob extends Blob {
    constructor(parts = [], options = {}) {
      super(parts, options);
      this.localBytes = Buffer.concat(parts.map(part => typeof part === 'string' ? Buffer.from(part) : part instanceof MemoryBlob ? part.localBytes : Buffer.from(part)));
    }
  }
  class MemoryURL extends URL {
    static createObjectURL(blob) { const url = 'blob:learnnovas-test/' + nextUrl++; urls.set(url, blob); return url; }
    static revokeObjectURL(url) { urls.delete(url); }
  }
  class LocalBrowserWorker {
    constructor(url) {
      if (failWorker) throw Object.assign(new Error('Worker blocked for this document'), { name: 'SecurityError' });
      workerCreations++; this.active = true; this.listeners = {};
      const owner = this;
      const worker = vm.createContext({ console, WebAssembly, Blob: MemoryBlob, URL: MemoryURL, Response,
        TextDecoder, TextEncoder, setTimeout, clearTimeout, performance, crypto: crypto.webcrypto,
        WorkerGlobalScope: function WorkerGlobalScope() {},
        atob: value => Buffer.from(value, 'base64').toString('binary'),
        btoa: value => Buffer.from(value, 'binary').toString('base64'),
        location: { href: String(url) },
        addEventListener(type, callback) { owner.listeners[type] = callback; },
        postMessage(packet) { setImmediate(() => { if (owner.active && owner.onmessage) owner.onmessage({ data: structuredClone(packet) }); }); }
      });
      worker.self = worker;
      worker.importScripts = (...names) => {
        for (const name of names) {
          const blob = urls.get(String(name));
          if (!blob) { forbiddenRequests++; throw Error('Unexpected script request: ' + name); }
          vm.runInContext(blob.localBytes.toString('utf8'), worker, { filename: String(name) });
        }
      };
      worker.fetch = () => { forbiddenRequests++; throw Error('Unexpected worker request'); };
      this.workerContext = worker;
      const script = urls.get(String(url));
      if (!script) throw Error('Only embedded workers are allowed in the portable test');
      vm.runInContext(script.localBytes.toString('utf8'), worker, { filename: 'embedded-ocr-worker.js' });
    }
    postMessage(packet) {
      setImmediate(() => { if (this.active && this.listeners.message) this.listeners.message({ data: structuredClone(packet) }); });
    }
    terminate() { if (this.active) workerTerminations++; this.active = false; }
  }
  const portableHtml = fs.readFileSync(path.join(root, 'outputs/learnsth-offline.html'), 'utf8');
  const assetMarkup = portableHtml.match(/<script id="learnnovas-ocr-assets" type="application\/json">([\s\S]*?)<\/script>/);
  assert.ok(assetMarkup, 'Actual offline deliverable must contain inert OCR JSON');
  const assetElement = { textContent: assetMarkup[1] };
  const builtAssets = JSON.parse(assetElement.textContent);
  const assetFiles = ['tesseract.min.js', 'worker.min.js', 'core/tesseract-core-lstm.wasm.js', 'core/tesseract-core-simd-lstm.wasm.js', 'core/tesseract-core-relaxedsimd-lstm.wasm.js', 'lang/eng.traineddata', 'lang/deu.traineddata'];
  assert.deepEqual(Object.keys(builtAssets).sort(), assetFiles.slice().sort());
  for (const relative of assetFiles) assert.ok(Buffer.from(builtAssets[relative], 'base64').equals(fs.readFileSync(path.join(assetRoot, relative))), 'Actual embedded asset must match vendored bytes: ' + relative);
  const runtimeScript = id => {
    const match = portableHtml.match(new RegExp('<script id="' + id + '">([\\s\\S]*?)<\\/script>'));
    assert.ok(match, 'Actual offline deliverable script missing: ' + id);
    return match[1];
  };
  const imageRuntime = runtimeScript('ocrImageRuntime'), parserRuntime = runtimeScript('ocrParserRuntime'), bridgeRuntime = runtimeScript('ocrBridgeRuntime');
  const normalHtml = fs.readFileSync(path.join(root, 'outputs/index.html'), 'utf8');
  assert.equal(/<script[^>]+id="learnnovas-ocr-assets"/.test(normalHtml), false, 'Normal entry must not eagerly carry the OCR payload');
  const image = new MemoryBlob([fs.readFileSync(path.join(__dirname, 'vendor-cache/table-english-left.png'))], { type: 'image/png' });
  const sharp = imageTool();
  let preparedImage = image;
  async function decodeImage(blob) {
    const buffer = Buffer.from(await blob.arrayBuffer());
    const output = await sharp(buffer).rotate().png().toBuffer({ resolveWithObject: true });
    preparedImage = new MemoryBlob([output.data], { type: 'image/png' });
    return { width: output.info.width, height: output.info.height, close() {} };
  }
  class ImageDecoder {
    set src(value) {
      if (!value) return;
      imageFallbacks++;
      decodeImage(urls.get(value)).then(decoded => { this.width=decoded.width;this.height=decoded.height;if(this.onload)this.onload(); }, () => { if(this.onerror)this.onerror(); });
    }
  }
  class Reader {
    readAsArrayBuffer(blob) {
      setImmediate(() => { this.result = blob.localBytes.buffer.slice(blob.localBytes.byteOffset, blob.localBytes.byteOffset + blob.localBytes.byteLength); this.onload(); });
    }
  }
  const location = { href: 'file:///C:/learnnovas/learnsth-offline.html', protocol: 'file:' };
  const document = {
    baseURI: location.href,
    getElementById(id) { return id === 'learnnovas-ocr-assets' ? assetElement : null; },
    head: { append(script) {
      setImmediate(() => {
        try { vm.runInContext(urls.get(script.src).localBytes.toString('utf8'), context, { filename: 'tesseract.min.js' }); script.onload(); }
        catch (error) { console.error('Browser bundle diagnostic:', error.name + ': ' + error.message); if (script.onerror) script.onerror(error); else throw error; }
      });
    } },
    createElement(tag) {
      if (tag === 'script') return { remove() {} };
      if (tag === 'canvas') {
        const canvas={ raster:null, getContext:()=>({
          fillRect(){}, drawImage(){canvas.raster=null;},
          getImageData(){assert.ok(canvas.raster);return {data:new Uint8ClampedArray(canvas.raster)};},
          putImageData(pixels){canvas.raster=Buffer.from(pixels.data);}
        }), toBlob(callback){
          (async()=>{
            if(!canvas.raster)canvas.raster=await sharp(preparedImage.localBytes).resize(canvas.width,canvas.height).ensureAlpha().raw().toBuffer();
            const png=await sharp(canvas.raster,{raw:{width:canvas.width,height:canvas.height,channels:4}}).png().toBuffer();
            callback(new MemoryBlob([png],{type:'image/png'}));
          })().catch(()=>callback(null));
        }};
        return canvas;
      }
      throw Error('Unexpected DOM creation: ' + tag);
    }
  };
  context = vm.createContext({ console, Worker: LocalBrowserWorker, WebAssembly, Blob: MemoryBlob, File: MemoryBlob,
    FileReader: Reader, URL: MemoryURL, location, document, AbortController, setTimeout, clearTimeout,
    Image: ImageDecoder,
    createImageBitmap: async blob => { if (rejectBitmap) throw Object.assign(new Error('The source image could not be decoded.'), { name: 'InvalidStateError' });return decodeImage(blob); },
    atob: value => Buffer.from(value, 'base64').toString('binary') });
  context.window = context;
  context.self = context;
  vm.runInContext(imageRuntime, context, { filename: 'offline.html#ocrImageRuntime' });
  vm.runInContext(parserRuntime, context, { filename: 'offline.html#ocrParserRuntime' });
  vm.runInContext(bridgeRuntime, context, { filename: 'offline.html#ocrBridgeRuntime' });
  assert.equal(context.LEARNNOVAS_OCR_ASSETS, undefined, 'Inert asset JSON must stay unparsed before importing a photo');
  assert.equal(context.Tesseract, undefined, 'OCR engine must remain lazy before importing a photo');
  const nativeBefore = context.Worker, progress = [];
  const result = await context.LearnnovasOCR.recognize(image, { onProgress: value => progress.push(value) });
  assert.deepEqual(JSON.parse(JSON.stringify(result.pairs.map(pair => [pair.english, pair.german]))), [['apple', 'Apfel'], ['to notice sth.', 'etwas bemerken'], ['to throw away', 'wegwerfen'], ['environment', 'Umwelt']]);
  assert.equal(context.Worker, nativeBefore); assert.equal(workerCreations, 1); assert.equal(workerTerminations, 1);
  assert.equal(forbiddenRequests, 0); assert.equal(urls.size, 0); assert.ok(progress.some(value => value.progress === 1));
  assert.ok(context.LEARNNOVAS_OCR_ASSETS, 'Photo import must initialize assets via the actual inert JSON DOM path');
  console.log('PASS Actual portable HTML inert JSON + inline runtimes pair real PNG offline through full worker pipeline with zero remote requests'); checks++;
  const expected = [['apple', 'Apfel'], ['to notice sth.', 'etwas bemerken'], ['to throw away', 'wegwerfen'], ['environment', 'Umwelt']];
  const jpegBytes = await sharp(image.localBytes).jpeg({ quality: 92 }).toBuffer();
  const previousFile=path.join(__dirname,'pre-jpg-fix.html');
  if(fs.existsSync(previousFile)){
    const oldBridge=fs.readFileSync(previousFile,'utf8').match(/<script id="ocrBridgeRuntime">([\s\S]*?)<\/script>/)[1];
    vm.runInContext(oldBridge,context);rejectBitmap=true;
    await assert.rejects(context.LearnnovasOCR.recognize(new MemoryBlob([jpegBytes],{type:'image/jpeg'})),error=>error.message.includes('dieses Foto nicht verarbeiten'));
    vm.runInContext(bridgeRuntime,context);rejectBitmap=false;
    console.log('PASS The original generic JPG failure is reproduced when its bitmap decoder rejects a valid JPEG');checks++;
  }
  const progressiveBytes = await sharp(image.localBytes).jpeg({ quality: 92, progressive: true }).toBuffer();
  // Rotated camera pixels + EXIF 6 should return the same top-to-bottom vocabulary after image normalization.
  const orientedBytes = await sharp(image.localBytes).rotate(-90).jpeg({ quality: 95 }).withMetadata({ orientation: 6 }).toBuffer();
  for (const [label, source, mime, fallback] of [
    ['ordinary JPG', jpegBytes, 'image/jpeg', false],
    ['progressive JPG with a camera MIME alias', progressiveBytes, 'image/pjpeg', false],
    ['camera JPG with EXIF orientation', orientedBytes, '', false],
    ['valid JPG when createImageBitmap fails', jpegBytes, 'application/octet-stream', true]
  ]) {
    rejectBitmap = fallback;
    const input = new MemoryBlob([source], { type: mime });
    const actual = await context.LearnnovasOCR.recognize(input);
    assert.deepEqual(JSON.parse(JSON.stringify(actual.pairs.map(pair => [pair.english,pair.german]))), expected);
    assert.equal(workerCreations,workerTerminations);assert.equal(urls.size,0);assert.equal(forbiddenRequests,0);
    console.log('PASS Actual JPEG raster through normalization and complete embedded OCR: '+label);checks++;
  }
  assert.equal(imageFallbacks,1,'The rejected bitmap decoder must use the local image-element decoder');
  rejectBitmap = false;
  const bookPhoto = argument('--photo');
  if(bookPhoto){
    const imported=await context.LearnnovasOCR.recognize(new MemoryBlob([fs.readFileSync(bookPhoto)],{type:'image/jpeg'}),{layout:'examples-right'});
    assert.equal(imported.strategy,'book-columns');
    assert.ok(imported.pairs.some(pair=>pair.english==='cast'&&pair.german.includes('Schauspieler')&&pair.german.includes('Film')));
    assert.ok(imported.pairs.some(pair=>pair.english==='meaningful'&&pair.german.includes('bedeutend')&&pair.german.includes('relevant')));
    assert.ok(imported.pairs.some(pair=>pair.english==='aim'&&pair.german.includes('Ziel')));
    assert.ok(!imported.pairs.some(pair=>/Audiences loved|Jurassic Park|The film|protagonists/i.test(pair.english+' '+pair.german)));
    assert.ok(imported.rawText.includes('Jurassic'));
    assert.equal(workerCreations,workerTerminations);assert.equal(urls.size,0);assert.equal(forbiddenRequests,0);
    console.log('PASS Exact schoolbook JPG through shipped portable HTML, bounded image sizing, worker and three-column pairing with zero remote requests');checks++;
  }
  const beforeInvalid=workerCreations;
  await assert.rejects(context.LearnnovasOCR.recognize(new MemoryBlob(['not actually a photo'],{type:'image/jpeg'})),error=>error.message.includes('kein lesbares JPG')&&error.details.startsWith('Bild lesen:'));
  assert.equal(workerCreations,beforeInvalid);assert.equal(urls.size,0);
  console.log('PASS A mislabeled/corrupt JPG is rejected by content with useful image-reading details');checks++;
  failWorker=true;
  await assert.rejects(context.LearnnovasOCR.recognize(image),error=>error.message.includes('blockiert')&&error.message.includes('Chrome')&&error.details.includes('Erkennung starten: SecurityError'));
  assert.equal(urls.size,0);failWorker=false;
  console.log('PASS A worker-start failure no longer falsely claims that the JPG format is invalid');checks++;
  const beforeCancel=workerCreations;
  const controller = new AbortController(); controller.abort();
  await assert.rejects(context.LearnnovasOCR.recognize(image, { signal: controller.signal }), error => error.name === 'AbortError');
  assert.equal(workerCreations, beforeCancel);
  console.log('PASS Already-cancelled photo import creates no worker'); checks++;
  const second = new AbortController();
  const importPromise = context.LearnnovasOCR.recognize(image, { signal: second.signal, onProgress(value) { if (value.status === 'Fotoerkennung vorbereiten') second.abort(); } });
  await assert.rejects(importPromise, error => error.name === 'AbortError');
  assert.equal(context.Worker, nativeBefore); assert.equal(workerCreations, beforeCancel+1); assert.equal(workerCreations,workerTerminations); assert.equal(urls.size, 0);
  console.log('PASS Cancel during engine initialization terminates the worker and releases all blob URLs'); checks++;
}
(async () => {
  let yields=0;
  const pixels=new Uint8ClampedArray(96*96*4).fill(255);
  await imageRules.normalizeRGBAAsync(pixels,96,96,async()=>{yields++;});
  assert.ok(yields>2,'Photo preparation yields to the browser for progress and Cancel');
  await assert.rejects(imageRules.normalizeRGBAAsync(pixels,96,96,async()=>{throw new Error('cancelled');}),/cancelled/);
  console.log('PASS Cooperative image preparation supports cancellation between bounded work chunks');checks++;
  const retried=await bridgeFixture([
    {confidence:40,words:[word('apple',20,0),word('Apfel',430,0)]},
    {confidence:95,words:[word('forest',20,0),word('Wald',430,0),word('bicycle',20,70),word('Fahrrad',430,70)]}
  ]);
  assert.equal(retried.calls,2);assert.equal(retried.creations,1);assert.equal(retried.terminations,1);assert.equal(retried.closed,1);
  assert.equal(retried.configuration.cacheMethod,'none');
  assert.deepEqual(JSON.parse(JSON.stringify(retried.result.pairs.map(p=>[p.english,p.german]))),[['forest','Wald'],['bicycle','Fahrrad']]);
  console.log('PASS Weak recognition retries the original in one worker and selects a coherent result without mixing words');checks++;
  const preparing=new AbortController();
  await assert.rejects(bridgeFixture([{confidence:95,words:table.words}],{signal:preparing.signal,onProgress(value){if(value.status==='Schatten und Kontrast ausgleichen')preparing.abort();}}),error=>{
    assert.equal(error.name,'AbortError');assert.equal(error.fixture.creations,0);assert.equal(error.fixture.closed,1);return true;
  });
  console.log('PASS Cancel during image enhancement closes the bitmap before starting any OCR worker');checks++;
  if (process.argv.includes('--real')) await realRecognition();
  if (process.argv.includes('--portable')) await portableWorkerRecognition();
  if (process.argv.includes('--quality')) await require('./ocr-quality.cjs').run({ sharp: imageTool(), root });
  console.log('OCR checks passed:', checks);
})().catch(error => { console.error(error); process.exitCode = 1; });
