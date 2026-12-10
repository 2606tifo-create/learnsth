"use strict";
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const {projectRoot,loadTool}=require("./build-dependencies.cjs"),{relativeFile}=require("./build-paths.cjs"),{sha256}=require("./build-assets.cjs");
const {readSeo,seoFiles,seoHeaders,applySeoToHtml,verifySeoPackage}=require("./build-seo.cjs"),{publishFiles}=require("./build-outputs.cjs");
const JSZip=loadTool("jszip");
async function prepareLiveSeo(bytes,config){
 const input=await JSZip.loadAsync(bytes,{checkCRC32:true}),original=new Map();
 for(const entry of Object.values(input.files)){
  if(entry.unsafeOriginalName&&entry.unsafeOriginalName!==entry.name)throw Error("Unsafe ZIP path: "+entry.unsafeOriginalName);
  relativeFile(entry.dir&&entry.name.endsWith("/")?entry.name.slice(0,-1):entry.name);
  if(!entry.dir)original.set(entry.name,await entry.async("nodebuffer"));
 }
 if(!original.has("index.html")||!original.has("_headers"))throw Error("Live index.html or _headers missing");
 if(original.has("robots.txt")||original.has("sitemap.xml"))throw Error("Existing SEO files require review");
 const html=original.get("index.html").toString("utf8");assert.ok(Buffer.from(html).equals(original.get("index.html")),"Live HTML must be UTF-8");
 const next=applySeoToHtml(html,config),body=value=>value.slice(value.search(/<body\b/i)),code=value=>[...value.matchAll(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi)].map(m=>m[0]);
 assert.ok(/<body\b/i.test(html));assert.equal(body(next),body(html));assert.deepEqual(code(next),code(html));
 const files=new Map(original);files.set("index.html",Buffer.from(next));
 const oldHeaders=original.get("_headers");files.set("_headers",Buffer.concat([oldHeaders,Buffer.from((oldHeaders.at(-1)===10?"":"\n")+seoHeaders())]));
 for(const [name,text]of Object.entries(seoFiles(config)))files.set(name,Buffer.from(text));
 for(const [name,data]of original)if(!["index.html","_headers"].includes(name))assert.ok(data.equals(files.get(name)),"Original file changed: "+name);
 verifySeoPackage(files);
 const zip=new JSZip();for(const [name,data]of [...files].sort(([a],[b])=>a.localeCompare(b,"en")))zip.file(name,data,{date:new Date("2000-01-01T00:00:00Z"),createFolders:false});
 const result=await zip.generateAsync({type:"nodebuffer",compression:"DEFLATE"}),checked=await JSZip.loadAsync(result,{checkCRC32:true});
 assert.deepEqual(Object.keys(checked.files).sort(),[...files.keys()].sort());for(const [name,data]of files)assert.ok((await checked.file(name).async("nodebuffer")).equals(data),"ZIP bytes: "+name);
 return {files,bytes:result,report:{originalFiles:original.size,files:files.size,unchangedFiles:original.size-2,bodyScriptsStylesUnchanged:true,originalZipSha256:sha256(bytes),zipSha256:sha256(result),original:Object.fromEntries([...original].map(([n,b])=>[n,sha256(b)])),output:Object.fromEntries([...files].map(([n,b])=>[n,sha256(b)]))}};
}
async function main(){
 const [input,output]=process.argv.slice(2);if(!input||!output)throw Error("Usage: node build-live-seo.cjs verified-live.zip output.zip");
 const result=await prepareLiveSeo(fs.readFileSync(path.resolve(input)),readSeo(projectRoot));
 const destination=path.resolve(output);publishFiles([{directory:path.dirname(destination),file:path.basename(destination),data:result.bytes},{directory:path.dirname(destination),file:path.basename(destination)+".manifest.json",data:JSON.stringify(result.report,null,2)+"\n"}],{root:projectRoot});
 console.log(JSON.stringify({...result.report,original:undefined,output:undefined},null,2));
}
module.exports={prepareLiveSeo};if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1;});
