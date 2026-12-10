// In-memory DOM for behavior checks. No user browser or real saved data is accessed.
const vm=require('vm');
function createApp(html,stored=new Map(),display='browser',options={}) {
 const all=[];
 const handlers={};let focused=null,now=0;
 class Element {
  constructor(tag='div',attributes={}) {
   this.tagName=tag.toUpperCase();this.attributes={...attributes};this.children=[];this.parentElement=null;
   this.listeners={};this.text='';this.value=attributes.value||'';this.hidden='hidden'in attributes;this.disabled='disabled'in attributes;
   this.checked='checked'in attributes;this.readOnly=false;this.open=false;this.scrollTop=0;this.dataset={};
   for(const [key,value]of Object.entries(attributes))if(key.startsWith('data-'))this.dataset[key.slice(5).replace(/-([a-z])/g,(_,c)=>c.toUpperCase())]=value;
   this.style={setProperty:(k,v)=>{this.style[k]=v;},removeProperty:k=>{delete this.style[k];}};
   this.classList={contains:k=>this.className.split(/\s+/).includes(k),add:(...keys)=>{this.className=[...new Set([...this.className.split(/\s+/).filter(Boolean),...keys])].join(' ');},remove:(...keys)=>{this.className=this.className.split(/\s+/).filter(k=>!keys.includes(k)).join(' ');},toggle:(k,force)=>{const yes=force===undefined?!this.classList.contains(k):force;if(yes)this.classList.add(k);else this.classList.remove(k);return yes;}};
   all.push(this);
  }
  get id(){return this.attributes.id||'';}set id(v){this.attributes.id=v;}
  get className(){return this.attributes.class||'';}set className(v){this.attributes.class=v;}
  get textContent(){return this.text+this.children.map(c=>c.textContent).join('');}set textContent(v){this.text=String(v);this.children=[];}
  get valueAsNumber(){return Number(this.value);}get min(){return this.attributes.min||'';}set min(v){this.attributes.min=String(v);}get max(){return this.attributes.max||'';}set max(v){this.attributes.max=String(v);}
  get isConnected(){return true;}get type(){return this.attributes.type||'text';}set type(v){this.attributes.type=v;}
  setAttribute(k,v){this.attributes[k]=String(v);if(k==='hidden')this.hidden=true;if(k==='disabled')this.disabled=true;}
  getAttribute(k){return this.attributes[k]??null;}removeAttribute(k){delete this.attributes[k];if(k==='hidden')this.hidden=false;if(k==='disabled')this.disabled=false;}
  appendChild(c){c.parentElement=this;this.children.push(c);return c;}append(...items){items.forEach(c=>this.appendChild(c));}
  insertBefore(child, reference){
   if(reference===null)return this.appendChild(child);
   const index=this.children.indexOf(reference);
   if(index<0)throw Error('Missing reference node');
   child.parentElement=this;this.children.splice(index,0,child);return child;
  }
  cloneNode(deep=false){const copy=new Element(this.tagName,{...this.attributes});copy.text=this.text;copy.hidden=this.hidden;copy.value=this.value;if(deep)this.children.forEach(child=>copy.appendChild(child.cloneNode(true)));return copy;}
  remove(){if(this.parentElement)this.parentElement.children=this.parentElement.children.filter(c=>c!==this);this.parentElement=null;}
  replaceChildren(...items){this.text='';this.children=[];this.append(...items);}
  addEventListener(type,listener){(this.listeners[type]??=[]).push(listener);}removeEventListener(type,listener){this.listeners[type]=(this.listeners[type]||[]).filter(fn=>fn!==listener);}
  dispatch(type,extra={}){const event={target:this,preventDefault(){},isComposing:false,repeat:false,...extra};return Promise.all((this.listeners[type]||[]).map(fn=>fn(event)));}
  async click(){
   if(this.disabled)return;
   await this.dispatch('click');
   if(this.tagName==='BUTTON'&&(this.type==='submit'||!this.attributes.type)){
    const form=this.closest('form');if(form)await form.dispatch('submit');
   }
  }
  focus(){focused=this;}blur(){if(focused===this)focused=null;}
  querySelectorAll(selector){const out=[];function walk(e){for(const c of e.children){if(matches(c,selector))out.push(c);walk(c);}}walk(this);return out;}
  querySelector(selector){return this.querySelectorAll(selector)[0]||null;}
  closest(selector){let e=this;while(e){if(matches(e,selector))return e;e=e.parentElement;}return null;}
  getClientRects(){return this.hidden?[]:[{}];}getBoundingClientRect(){return {top:0,left:0,width:320,height:48};}
  scrollIntoView(){}scrollTo(options){this.scrollTop=options.top||0;}setCustomValidity(text){this.validationMessage=text;}checkValidity(){return true;}reportValidity(){return true;}
 }
 function matches(element,selector){return selector.split(',').some(part=>{
  part=part.trim();
  if(part.includes(' ')){const parts=part.split(/\s+/);if(!matches(element,parts.pop()))return false;let ancestor=element.parentElement;while(parts.length){const last=parts.pop();while(ancestor&&!matches(ancestor,last))ancestor=ancestor.parentElement;if(!ancestor)return false;ancestor=ancestor.parentElement;}return true;}
  const attrs=[...part.matchAll(/\[([^=\]]+)(?:=["']?([^"'\]]+)["']?)?\]/g)];
  if(!attrs.every(([,name,value])=>name in element.attributes&&(value===undefined||element.attributes[name]===value)))return false;
  part=part.replace(/\[[^\]]+\]/g,'');const id=part.match(/#([\w-]+)/)?.[1];if(id&&element.id!==id)return false;
  const classes=[...part.matchAll(/\.([\w-]+)/g)].map(m=>m[1]);if(!classes.every(c=>element.classList.contains(c)))return false;
  const tag=part.match(/^[a-z][\w-]*/i)?.[0];return !tag||element.tagName===tag.toUpperCase();
 });}
 const root=new Element('html');const stack=[root];
 const markup=html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,'').replace(/<!--[\s\S]*?-->/g,'');
 const voidTags=new Set(['meta','link','input','br','img','hr']);
 for(const token of markup.match(/<[^>]+>|[^<]+/g)||[]){
  if(token.startsWith('</')){const tag=token.match(/^<\/([\w-]+)/)?.[1]?.toUpperCase();for(let i=stack.length-1;i>0;i--)if(stack[i].tagName===tag){stack.length=i;break;}}
  else if(/^<!/.test(token))continue;
  else if(token.startsWith('<')){
   const tag=token.match(/^<([\w-]+)/)?.[1];if(!tag)continue;if(tag==='html')continue;
   const attrs={};for(const match of token.slice(tag.length+1).matchAll(/([\w:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g))attrs[match[1]]=match[2]??match[3]??match[4]??'';
   const element=new Element(tag,attrs);stack.at(-1).appendChild(element);if(!voidTags.has(tag)&&!token.endsWith('/>'))stack.push(element);
  }else stack.at(-1).text+=token.replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'");
 }
 const document={baseURI:'https://example.test/index.html',head:root.querySelector('head'),documentElement:root,body:root.querySelector('body'),visibilityState:'visible',hasFocus:()=>true,get activeElement(){return focused;},getElementById:id=>all.find(e=>e.id===id)||null,querySelector:s=>root.querySelector(s),querySelectorAll:s=>root.querySelectorAll(s),createElement:tag=>new Element(tag),createElementNS:(_,tag)=>new Element(tag),addEventListener:(type,fn)=>{(handlers[type]??=[]).push(fn);},fullscreenElement:null,fullscreenEnabled:true};
 let fullscreenRequests=0;
 root.requestFullscreen=async()=>{fullscreenRequests++;document.fullscreenElement=root;for(const fn of handlers.fullscreenchange||[])fn();};document.exitFullscreen=async()=>{document.fullscreenElement=null;for(const fn of handlers.fullscreenchange||[])fn();};
 const window={innerHeight:800,confirm:()=>true,atob,btoa,scrollTo(){},matchMedia:query=>({get matches(){if(query.includes('prefers-reduced-motion'))return true;const mode=query.match(/display-mode: ([\w-]+)/)?.[1];return mode===(document.fullscreenElement?'fullscreen':display);},addEventListener(){}}),addEventListener:(type,fn)=>{(handlers['window:'+type]??=[]).push(fn);}};
 const localStorage={get length(){return stored.size;},key:index=>Array.from(stored.keys())[index]??null,getItem:key=>stored.get(key)??null,setItem:(key,value)=>stored.set(key,String(value)),removeItem:key=>stored.delete(key)};
 const ctx={document,window,navigator:{standalone:display==='ios'},localStorage,location:{protocol:'https:',href:document.baseURI},performance:{now:()=>now},requestAnimationFrame:fn=>{fn(now);return 1;},setTimeout:()=>1,clearTimeout(){},setInterval:()=>1,clearInterval(){},URL,Blob,AbortController,TextDecoder,Uint8Array,WebAssembly,console,Intl,Date,Map,Set};
 Object.defineProperty(window,'localStorage',{configurable:true,get:()=>ctx.localStorage});
 if(typeof options.configureStorage==='function')options.configureStorage(localStorage,ctx,window);
 vm.createContext(ctx);
 for(const id of ['privacyConsentRuntime','privacyCatalogRuntime','browserStorageRuntime','cloudWorkspaceRuntime','cloudMergeRuntime','cloudSyncRuntime','modeErrorRulesRuntime','progressStoreRuntime','customStoreRuntime','ocrImageRuntime','ocrParserRuntime','ocrBridgeRuntime']){
  const source=html.match(new RegExp('<script id="'+id+'">([\\s\\S]*?)<\\/script>'))?.[1];
  if(source)vm.runInContext(source,ctx);
  for(const name of ['LearnnovasCustomStore','LearnnovasOCRParser'])if(ctx[name])window[name]=ctx[name];
 }
 const main=html.match(/<script>\s*"use strict";([\s\S]*?)<\/script>/)[1];vm.runInContext('"use strict";'+main,ctx);
 // Learning tests start after the optional first-use choice. Dedicated cloud/
 // onboarding checks retain the dialog and exercise every explicit choice.
 if(!options.keepWelcome)vm.runInContext('if(typeof cloudWelcomeOpen!=="undefined" && cloudWelcomeOpen) cloudWelcomeClose();',ctx);
 return {ctx,stored,document,window,get:id=>document.getElementById(id),run:code=>vm.runInContext(code,ctx),dispatchDocument:(type,event={})=>Promise.all((handlers[type]||[]).map(fn=>fn(event))),dispatchWindow:(type,event={})=>Promise.all((handlers['window:'+type]||[]).map(fn=>fn(event))),tick:ms=>{now+=ms;},fullscreenRequests:()=>fullscreenRequests};
}
module.exports={createApp};
