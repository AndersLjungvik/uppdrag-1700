'use strict';
// Run the actual integration assembler and checksummed loaders against local
// repository files. DOM doubles below do not verify rendering or navigation.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {webcrypto}=require('node:crypto');
const root=path.resolve(__dirname,'..'),read=n=>fs.readFileSync(path.join(root,n),'utf8');
class Element{
 constructor(tag='div'){this.tagName=tag.toUpperCase();this.children=[];this.dataset={};this.hidden=false;this.innerHTML='';this.style={};this.events={};this.nodes=new Map();this.classList={add(){},remove(){},toggle(){}};}
 append(...nodes){this.children.push(...nodes);}remove(){}setAttribute(){}focus(){}showModal(){this.open=true;}close(){this.open=false;}
 querySelector(selector){if(!this.nodes.has(selector))this.nodes.set(selector,new Element());return this.nodes.get(selector);}
 querySelectorAll(selector){
  if(selector!=='[data-case-answer]')return [];
  return this.boundChoices=[...this.innerHTML.matchAll(/data-case-answer="([^"]+)"/g)].map(m=>{const e=new Element('button');e.dataset.caseAnswer=m[1];return e;});
 }
 addEventListener(name,fn){this.events[name]=fn;}
}
function storage(memory){return {get length(){return memory.size;},key:i=>[...memory.keys()][i],getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,String(v)),removeItem:k=>memory.delete(k)};}
async function assemble(ch,query='?only=1&chapter=1&v=2.7.1',memory=new Map()){
 const nodes=new Map(),head=new Element('head');
 const c={URL,URLSearchParams,TextEncoder,AbortSignal,Blob,Response,DecompressionStream,crypto:webcrypto,console,
  location:{search:query},UPPDRAG_AMBIENT_UI:{install(){}},localStorage:storage(memory),
  document:{baseURI:'https://andersljungvik.github.io/uppdrag-1700/spel-test/',head,getElementById(id){if(!nodes.has(id))nodes.set(id,new Element());return nodes.get(id);},createElement:tag=>new Element(tag)},
  async fetch(name){const file=path.resolve(root,name.split('?')[0]);if(!file.startsWith(root+path.sep))throw Error('Unexpected resource '+name);return new Response(fs.readFileSync(file));}};
 c.window=c;vm.createContext(c);
 const run=(name,code=read(name))=>vm.runInContext(code,c,{filename:name});
 head.append=(...items)=>{for(const node of items)if(node.tagName==='SCRIPT')run('loaded-source-pack.js',node.textContent);};
 for(const name of ['gameplay-tuning.js','world-restoration.js','chapter6-build.js','self-practice.js','chapter7-runtime.js','chapter8-runtime.js','finale-runtime.js','chapter9-letter-runtime.js'])run(name);
 const integration=read('integration.js');
 run('integration-assembler.js',integration.slice(integration.indexOf("'use strict';"),integration.indexOf('window.openIntegratedChapter='))+
  '\nwindow.test={available,progressAllowed,prefix,initialChapter,read,write,selfPractice,lessonLimit,teacher,chapterTest,async assemble(ch){chapter=ch;payload={extra:{},patches:{},questions:{},fixes:"",alignment:"",powerLanguage:""};const [d,q]=await Promise.all([unzip("deltas.json.gz"),unzip("questions/snapshot.json.gz")]);payload.extra=d.extra;payload.patches=d.patches;payload.questions=q.scripts;payload.fixes=await get("questions/fixes.js");payload.alignment=await get("questions/alignment.js");payload.powerLanguage=await get("questions/power-language.js");return makePage(ch,1);}};');
 const html=await c.test.assemble(ch),scripts=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(m=>m[1]);
 for(const code of scripts)new Function(code);
 return {html,scripts,api:c.test,memory};
}
function fixture(assembled,ch,prior=new Map(),withStory=false,scope=''){
 const memory=new Map(prior),stage=new Element(),body=new Element('body'),head=new Element('head');
 const c={document:{head,body,createElement:tag=>new Element(tag),getElementById:()=>null},stage,roomView:new Element(),roomFooter:new Element(),
  __INTEGRATED_CHAPTER:ch,__UPPDRAG_LESSON_ONLY:10,console,interior:null,region:{id:'main',buildings:[]},
  addEventListener(){},setMessage(){},leaveInterior(){c.interior=null;},requestInterior(){},requestHarbour(){},
  UPPDRAG_MEETINGS:{memoryThanks(){},close(){}},localStorage:{getItem:k=>memory.get(scope+k)??null,setItem:(k,v)=>memory.set(scope+k,String(v))}};
 c.window=c;vm.createContext(c);
 const run=code=>vm.runInContext(code,c);
 head.append=(...items)=>{for(const e of items){head.children.push(e);if(e.tagName==='SCRIPT')run(e.textContent);}};
 run(read('self-practice.js'));
 // Execute precisely the assembled question/assessment scripts, recall wrapper
 // and selected controller, retaining the integration's corrections and order.
 for(const code of assembled.scripts){
  if(code.includes('window.UPPDRAG_RECALL_BANK=')||code.includes('window.UPPDRAG_RECALL_BANK =')||
     code.includes('window.UPPDRAG_RECALL_ASSESS=')||code.includes('window.UPPDRAG_RECALL_ASSESS =')||
     /window\.UPPDRAG_CH\d+_CONTENT\s*=/.test(code)||
     code.startsWith('window.UPPDRAG_FINALE_DEF=')||
     code.startsWith('{const s=document.createElement(\'script\');s.textContent=')||
     code.includes("const storage='uppdrag1700.ch"+ch+'-real-world.'))run(code);
 }
 if(withStory){const story=assembled.scripts.find(code=>code.includes('window.UPPDRAG_CH'+ch+'_STORY='));if(!story)throw Error('Missing story '+ch);run(story);}
 const p=c['UPPDRAG_CH'+ch+'_PILOT'];if(!p)throw Error('Missing assembled controller '+ch);
 return {c,p,memory,modal:stage.children.find(e=>e.id==='ch1Modal'),room(kind){
  const island=kind==='marstrandQuay'?'marstrand':kind==='colonyQuay'?'colony':'main';
  c.region.id=island;c.interior={kind,name:({cafe:'Kaffehuset',riksdag:'Riksdagshuset',palace:'Slottet',print:'Tryckeriet',church:'Kyrkan',archive:'Arkivet',opera:'Operan',gustavia:'Gustavia'})[kind]||kind,outdoor:['quay','marstrandQuay','colonyQuay'].includes(kind),regionId:island};
 }};
}
module.exports={assemble,fixture,Element,read,root};
