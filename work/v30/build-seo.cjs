"use strict";
const fs=require("node:fs"),path=require("node:path");
const ORIGIN="https://learnsth.netlify.app/";
function validate(config){
 if(!config||config.origin!==ORIGIN)throw Error("SEO origin must be the verified production root");
 for(const [key,min,max]of [["title",10,100],["description",50,240]])
  if(typeof config[key]!=="string"||config[key]!==config[key].trim()||config[key].length<min||config[key].length>max||/[\u0000-\u001f]/.test(config[key]))throw Error("SEO invalid "+key);
 if(!config.title.startsWith("learnsth"))throw Error("SEO title must identify learnsth");
 if(typeof config.verification!=="string"||!/^[A-Za-z0-9_-]{20,200}$/.test(config.verification))throw Error("SEO invalid verification");
 return config;
}
function readSeo(root){return Object.freeze(validate(JSON.parse(fs.readFileSync(path.join(root,"work/v30/seo.json"),"utf8"))));}
const escape=value=>value.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function renderSeo(config,{portable=false}={}){
 validate(config);
 return '<title>'+escape(config.title)+'</title>\n  <meta name="description" content="'+escape(config.description)+'">\n'
  +'  <link rel="canonical" href="'+config.origin+'">\n  <meta name="robots" content="'+(portable?"noindex,nofollow":"index,follow")+'">'
  +(portable?"":'\n  <meta name="google-site-verification" content="'+config.verification+'">');
}
function publicFiles(){return {
 "robots.txt":"User-agent: *\nAllow: /\n\nSitemap: "+ORIGIN+"sitemap.xml\n",
 "sitemap.xml":'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>'+ORIGIN+'</loc></url>\n</urlset>\n'
};}
function seoFiles(config){validate(config);return publicFiles();}
function seoHeaders(){return '/robots.txt\n  Content-Type: text/plain; charset=utf-8\n  Cache-Control: no-cache\n/sitemap.xml\n  Content-Type: application/xml; charset=utf-8\n  Cache-Control: no-cache\n/learnsth-offline.html\n  X-Robots-Tag: noindex\n';}
function oneHead(html){const heads=[...html.matchAll(/<head\b[^>]*>([\s\S]*?)<\/head>/gi)];if(heads.length!==1)throw Error("SEO requires exactly one head");return heads[0];}
function verifySeoPackage(files){
 const read=name=>{if(!files.has(name))throw Error("SEO missing "+name);return files.get(name).toString("utf8");};
 const head=oneHead(read("index.html"))[1];
 if((head.match(/<title\b/gi)||[]).length!==1||!/<title>learnsth[^<]*<\/title>/.test(head))throw Error("SEO title missing");
 const metas=name=>[...head.matchAll(new RegExp('<meta\\s+name="'+name+'"\\s+content="([^"]*)"\\s*>','gi'))];
 const canonical=[...head.matchAll(/<link\s+rel="canonical"\s+href="([^"]*)"\s*>/gi)];
 if(canonical.length!==1||canonical[0][1]!==ORIGIN)throw Error("SEO canonical origin differs");
 if(metas("description").length!==1||!metas("description")[0][1])throw Error("SEO description missing");
 if(metas("robots").length!==1||metas("robots")[0][1]!=="index,follow")throw Error("SEO root indexing blocked");
 if(metas("google-site-verification").length!==1||!/^[A-Za-z0-9_-]{20,200}$/.test(metas("google-site-verification")[0][1]))throw Error("SEO verification missing");
 for(const [name,expected]of Object.entries(publicFiles()))if(read(name)!==expected)throw Error("SEO robots/sitemap inventory differs: "+name);
 const headers=read("_headers").replace(/\r\n/g,"\n");let route="";
 for(const line of headers.split("\n")){if(line.startsWith("/"))route=line.trim();else if(/^\s+X-Robots-Tag:.*\bnoindex\b/i.test(line)&&["/","/index.html","/*"].includes(route))throw Error("SEO root header blocks indexing");}
 if(!headers.includes('/learnsth-offline.html\n  X-Robots-Tag: noindex'))throw Error("SEO offline header missing");
 if(files.has("learnsth-offline.html")){
  // Legacy releases are left byte-identical and protected by the HTTP header.
  // Current portable builds additionally carry the explicit metadata guard.
  const portableHead=oneHead(read("learnsth-offline.html"))[1];
  const robots=portableHead.match(/<meta\s+name="robots"\s+content="([^"]*)"\s*>/i);
  if(robots&&robots[1]!=="noindex,nofollow")throw Error("SEO portable indexing guard differs");
 }
 return true;
}
function applySeoToHtml(html,config){
 validate(config);const head=oneHead(html),titles=[...head[1].matchAll(/<title\b[^>]*>[\s\S]*?<\/title>/gi)];
 if(titles.length!==1)throw Error("SEO requires exactly one title");
 if(/<meta\b[^>]*name\s*=\s*["'](?:description|robots|google-site-verification)["']|<link\b[^>]*rel\s*=\s*["']canonical["']/i.test(head[1]))throw Error("SEO existing metadata already present; review before replacing");
 const changedHead=head[0].replace(titles[0][0],renderSeo(config));
 return html.slice(0,head.index)+changedHead+html.slice(head.index+head[0].length);
}
module.exports={readSeo,renderSeo,seoFiles,seoHeaders,verifySeoPackage,applySeoToHtml};
