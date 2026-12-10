"use strict";
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const {readSeo,renderSeo,seoFiles,seoHeaders,verifySeoPackage,applySeoToHtml}=require("./build-seo.cjs");
const {prepareLiveSeo}=require("./build-live-seo.cjs");
const {loadTool,projectRoot}=require("./build-dependencies.cjs");
const {loadSources,renderApplication,offlineClient}=require("./build-assembly.cjs");
const JSZip=loadTool("jszip"),origin="https://learnsth.netlify.app/";
async function run(){
 const config=readSeo(projectRoot),normal=renderSeo(config),portable=renderSeo(config,{portable:true});
 assert.equal(config.origin,origin);assert.equal(config.verification,"V6T0lQeVK02d5kuJskqacGI7_HvId0Bmt8amTkssf3U");
 assert.match(normal,/<title>learnsth – Deine Lernplattform<\/title>/);
 assert.match(normal,/<meta name="description" content="[^"]+"/);assert.match(normal,/rel="canonical" href="https:\/\/learnsth.netlify.app\/"/);
 assert.equal((normal.match(/google-site-verification/g)||[]).length,1);assert.ok(normal.includes(config.verification));
 assert.match(normal,/name="robots" content="index,follow"/);assert.match(portable,/name="robots" content="noindex,nofollow"/);
 assert.ok(!portable.includes("google-site-verification"));
 for(const bad of ["http://learnsth.netlify.app/","https://example.com/","https://learnsth.netlify.app/private","https://learnsth.netlify.app/?account=x","https://learnsth.netlify.app/#draft"])
  assert.throws(()=>renderSeo({...config,origin:bad}),/origin/i);
 assert.throws(()=>renderSeo({...config,verification:'bad"tag'}),/verification/i);
 const escaped=renderSeo({...config,title:'learnsth <b>& "lernen"',description:'Lerne <sicher> mit learnsth & eigenen "Wörtern". '.repeat(2).trim()});
 assert.ok(!escaped.includes("<b>"));assert.ok(escaped.includes("&lt;b&gt;&amp; &quot;lernen&quot;"));assert.ok(escaped.includes("&lt;sicher&gt;"));
 const generated=seoFiles(config);assert.deepEqual(Object.keys(generated).sort(),["robots.txt","sitemap.xml"]);
 assert.match(generated["robots.txt"],/^User-agent: \*\nAllow: \/\n/);assert.ok(generated["robots.txt"].includes("Sitemap: "+origin+"sitemap.xml"));
 assert.equal((generated["sitemap.xml"].match(/<loc>/g)||[]).length,1);assert.ok(generated["sitemap.xml"].includes("<loc>"+origin+"</loc>"));
 assert.ok(!/private|account|session|profile|\?|#draft/i.test(generated["sitemap.xml"].replace(/<\?xml[^>]*>/,"")));
 assert.match(seoHeaders(),/\/learnsth-offline\.html\n  X-Robots-Tag: noindex/);
 console.log("PASS validated production-only metadata, exact public verification, safe HTML/XML and root-only sitemap; portable noindex");

 const sources=loadSources(projectRoot),options={css:"",motion:"",version:"seo-integration"};
 const html=renderApplication(sources,options),single=renderApplication(sources,{...options,portable:true,readAsset:file=>fs.readFileSync(path.join(projectRoot,"work/v30/assets",file)),client:offlineClient(projectRoot,options.version)});
 assert.ok(html.includes(normal));assert.ok(single.includes(portable));assert.equal((html.match(/<title>/g)||[]).length,1);
 const packageFiles=new Map([["index.html",Buffer.from(html)],["learnsth-offline.html",Buffer.from(single)],["_headers",Buffer.from(seoHeaders())],...Object.entries(generated).map(([n,t])=>[n,Buffer.from(t)])]);
 verifySeoPackage(packageFiles);
 for(const [name,change]of [["index.html",t=>t.replace('content="index,follow"','content="noindex"')],["sitemap.xml",t=>t.replace(origin,"https://example.com/")],["robots.txt",t=>t.replace("Allow: /","Disallow: /")],["_headers",t=>t+'\n/*\n  X-Robots-Tag: noindex\n']]){
  const bad=new Map(packageFiles);bad.set(name,Buffer.from(change(bad.get(name).toString())));assert.throws(()=>verifySeoPackage(bad),/SEO|index|sitemap|robots/i);
 }
 assert.ok(require("./build-package.cjs").generatedNames.includes("robots.txt"));assert.ok(require("./build-package.cjs").generatedNames.includes("sitemap.xml"));
 const inventory=require("./package-source.cjs").sourceFiles();for(const n of ["seo.json","build-seo.cjs","build-live-seo.cjs","check-seo.cjs"])assert.ok(inventory.has("work/v30/"+n),n);
 console.log("PASS actual normal/portable head slots, strict packaged SEO guards and explicit source inventories");
 // A future manual release must carry the same SEO identity automatically.
 // Build real archives in memory; no Netlify/GitHub/API/paid service is involved.
 for(const version of ['future-manual-release-one','future-manual-release-two']){
  const compiled={sources,version,css:'.manual-export-regression{display:block}',motion:'',firebase:''};
  compiled.html=renderApplication(sources,compiled);
  const prepared=await require('./build-package.cjs').preparePackage({root:projectRoot,compiled});
  const archive=await JSZip.loadAsync(prepared.bytes,{checkCRC32:true});
  assert.ok(archive.file('index.html'));assert.equal(Object.values(archive.files).filter(e=>e.dir).length,0);
  const index=await archive.file('index.html').async('string');assert.ok(index.includes(normal));assert.equal((index.match(/google-site-verification/g)||[]).length,1);
  for(const name of ['robots.txt','sitemap.xml'])assert.equal(await archive.file(name).async('string'),generated[name]);
  assert.ok((await archive.file('_headers').async('string')).includes(seoHeaders()));
  assert.ok((await archive.file('learnsth-offline.html').async('string')).includes(portable));
  assert.equal(Object.keys(archive.files).length,require('./build-package.cjs').generatedNames.length+require('./build-assets.cjs').loadAssets().size);
 }
 console.log('PASS two future manual ZIP exports retain exact Google identity, root index/title/meta/canonical, robots/sitemap, headers/assets and portable noindex without any deployment');

 const before='<!doctype html><html lang="de"><head><meta charset="utf-8"><title>learnsth</title><style>.x{color:red}</style></head><body><h1>Fächer</h1><script>const privateDraft="never-in-sitemap";</script></body></html>';
 const changed=applySeoToHtml(before,config);assert.equal(changed.replace(normal,"<title>learnsth</title>"),before);
 assert.equal(changed.slice(changed.indexOf("<body>")),before.slice(before.indexOf("<body>")));
 assert.throws(()=>applySeoToHtml(before.replace("</head>","<title>Second</title></head>"),config),/title|head/i);
 assert.throws(()=>applySeoToHtml(changed,config),/already|existing/i);
 const zip=new JSZip(),original=new Map([["index.html",Buffer.from(before)],["_headers",Buffer.from('/\n  Cache-Control: no-cache\n')],["sw.js",Buffer.from("const CACHE='keep';")],["learnsth-offline.html",Buffer.from("<html><head><title>learnsth</title></head><body>same offline</body></html>")],["icons/test.png",Buffer.from([0,1,2,3])]]);
 for(const [name,bytes]of original)zip.file(name,bytes,{createFolders:true});
 const result=await prepareLiveSeo(await zip.generateAsync({type:"nodebuffer"}),config),restored=await JSZip.loadAsync(result.bytes,{checkCRC32:true});
 assert.equal(result.files.size,original.size+2);assert.ok(result.files.get("_headers").toString().startsWith(original.get("_headers").toString()));
 for(const [name,bytes]of original)if(!["index.html","_headers"].includes(name))assert.ok(bytes.equals(await restored.file(name).async("nodebuffer")),name);
 assert.ok(result.files.get("index.html").toString().includes(normal));assert.equal(result.report.unchangedFiles,3);assert.equal(result.report.bodyScriptsStylesUnchanged,true);
 const unsafe=new JSZip();unsafe.file("index.html",before);unsafe.file("../escape.txt","bad");await assert.rejects(prepareLiveSeo(await unsafe.generateAsync({type:"nodebuffer"}),config),/unsafe|path/i);
 const missing=new JSZip();missing.file("other.txt","no root");await assert.rejects(prepareLiveSeo(await missing.generateAsync({type:"nodebuffer"}),config),/index/i);
 console.log("PASS additive legacy ZIP preserves every original file, body/scripts/styles and headers; unsafe or ambiguous inputs rejected");
}
if(require.main===module)run().catch(e=>{console.error(e);process.exitCode=1;});
module.exports={run};
