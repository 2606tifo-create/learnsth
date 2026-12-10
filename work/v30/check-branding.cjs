"use strict";
const fs=require("node:fs"),assert=require("node:assert/strict"),zlib=require("node:zlib");
const {createApp}=require("./dom-harness.cjs");
const {loadTool}=require("./build-dependencies.cjs");
const {loadAssets}=require("./build-assets.cjs");
function png(bytes) {
  assert.equal(bytes.subarray(0,8).toString("hex"),"89504e470d0a1a0a");
  const width=bytes.readUInt32BE(16),height=bytes.readUInt32BE(20),chunks=[];
  assert.equal(bytes[24],8);assert.equal(bytes[25],6,"Icons export RGBA");assert.equal(bytes[28],0);
  for(let offset=8;offset<bytes.length;) {const length=bytes.readUInt32BE(offset),type=bytes.toString("ascii",offset+4,offset+8);if(type==="IDAT")chunks.push(bytes.subarray(offset+8,offset+8+length));offset+=length+12;}
  const raw=zlib.inflateSync(Buffer.concat(chunks)),stride=width*4,pixels=Buffer.alloc(stride*height);
  assert.equal(raw.length,(stride+1)*height);
  function paeth(a,b,c){const p=a+b-c,da=Math.abs(p-a),db=Math.abs(p-b),dc=Math.abs(p-c);return da<=db&&da<=dc?a:db<=dc?b:c;}
  for(let y=0;y<height;y++) {const filter=raw[y*(stride+1)];assert.ok(filter<=4);
    for(let x=0;x<stride;x++) {const at=y*stride+x,a=x>=4?pixels[at-4]:0,b=y?pixels[at-stride]:0,c=y&&x>=4?pixels[at-stride-4]:0;
      const predictor=[0,a,b,Math.floor((a+b)/2),paeth(a,b,c)][filter];pixels[at]=(raw[y*(stride+1)+x+1]+predictor)&255;}
  }
  return {width,height,pixels,pixel:(x,y)=>Array.from(pixels.subarray((y*width+x)*4,(y*width+x)*4+4))};
}
async function run() {
  const html=fs.readFileSync("outputs/index.html","utf8"),app=createApp(html);
  assert.ok(html.includes('<title>'+require("./build-seo.cjs").readSeo(process.cwd()).title+'</title>'));assert.match(html,/apple-mobile-web-app-title" content="learnsth"/);
  assert.equal(app.get("offlineFileDownload"),null);assert.ok(!html.includes("Offline-HTML herunterladen"));
  assert.ok(app.get("copyrightFooter").textContent.includes("learnsth"));
  assert.ok(!/LearnNovas/i.test(app.get("copyrightNotice").textContent));
  assert.ok(app.get("cloudWelcome").textContent.includes("Willkommen bei learnsth"));
  for(const file of ["package.json","package-lock.json"])assert.equal(JSON.parse(fs.readFileSync(file)).name,"learnsth");
  const manifest=JSON.parse(fs.readFileSync("outputs/manifest.webmanifest"));
  assert.equal(manifest.name,"learnsth");assert.equal(manifest.short_name,"learnsth");assert.equal(manifest.id,"./");assert.equal(manifest.scope,"./");
  for(const icon of manifest.icons)assert.match(icon.src,/\?v=[a-f0-9]{12}$/,"Changed icon URLs let Chrome detect the logo update");
  assert.ok(fs.readFileSync("outputs/OPEN-SOURCE-LICENSES.txt","utf8").includes("nicht für eigenen learnsth-Code"));
  assert.ok(!fs.readFileSync("work/v30/offline-app.js","utf8").includes("Alternativ lade die Offline-HTML-Datei"));
  const assets=loadAssets(),sizes={"favicon-32.png":32,"favicon-48.png":48,"apple-touch-icon.png":180,"vokabeln-192.png":192,"vokabeln-512.png":512,"vokabeln-maskable-512.png":512};
  for(const [file,size] of Object.entries(sizes)) {
    const decoded=png(assets.get("icons/"+file));assert.equal(decoded.width,size);assert.equal(decoded.height,size);
    const opaque=file==="apple-touch-icon.png"||file.includes("maskable");
    assert.equal(decoded.pixel(0,0)[3],opaque?255:0);
    const top=decoded.pixel(size>>1,Math.max(2,Math.floor(size*.03)));assert.ok(top[2]>top[0]+25&&top[1]>top[0]+15,"Supplied blue artwork replaces the orange symbol");
    let foreground=0;
    if(file.includes("maskable"))for(let y=0;y<size;y++)for(let x=0;x<size;x++) {
      const [r,g,b,a]=decoded.pixel(x,y);assert.equal(a,255);
      if(r<145&&g<210&&b>r+40&&g>r+20){foreground++;assert.ok(Math.hypot(x-size/2,y-size/2)<=size*.4+2,"The blue book stays in the maskable safe circle");}
    }
    if(file.includes("maskable"))assert.ok(foreground>size*size*.04,"Safe-circle check actually covers the book artwork");
  }
  const zip=await loadTool("jszip").loadAsync(fs.readFileSync("outputs/learnsth-v3.0.zip"),{checkCRC32:true});
  assert.ok(zip.file("index.html"));assert.ok(!Object.keys(zip.files).some(name=>/learnnovas|vokabeltrainer/i.test(name)));
  console.log("PASS learnsth names, copyright/license scope, unchanged PWA identity and removed HTML-download control.");
  console.log("PASS Six valid blue PNG variants, transparent corners, opaque platform variants, safe-circle book content and current asset hashes.");
  console.log("Real Chrome install/update, device launch icon, camera/OCR and offline touch checks remain open.");
}
run().catch(error=>{console.error(error);process.exitCode=1;});
