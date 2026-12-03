'use strict';
const assert=require('node:assert/strict');
const vm=require('node:vm');
const {assemble,fixture,Element}=require('./later-chapter-test-utils.cjs');
const ROOT='uppdrag1700.integrated.20261023.v1.',original=ROOT+'lesson.1.play.',practice=ROOT+'self-practice.lesson.1.play.';
function verifyInnerGate(assembled,ch){
 const gate=assembled.scripts.find(code=>code.includes('if(!complete&&!preview'));
 assert(gate,'the generated inner gate is present');
 for(const authorized of [false,true]){
  const nodes=new Map(),node=id=>{if(!nodes.has(id)){const e=new Element();e.hidden=true;nodes.set(id,e);}return nodes.get(id);};
  const c={URLSearchParams,location:{search:''},localStorage:{getItem:()=>null,setItem(){throw Error('Access must never fabricate a prior completion');}},
   document:{getElementById:node,querySelector:node,body:new Element()},
   UPPDRAG_CHAPTER_PROGRESS_ALLOWED:authorized?()=>true:undefined};c.window=c;
  vm.runInNewContext(gate,c);
  assert.equal(node('chapter'+ch+'Gate').hidden,authorized);
  assert.equal(node('#stage').inert===true,!authorized);
  assert.equal(c.document.body.dataset['chapter'+ch+'Locked']==='true',!authorized);
 }
}
(async()=>{
 for(const version of ['2.7.1','2.9.0']){
  const saved=new Map([[original+'lastChapter','7'],[original+'uppdrag1700.ch7-real-world.20261026.v1','{"v":2,"step":5,"record":[{"answer":["Bevarat elevsvar"]}],"draft":"Mitt utkast","daler":7,"apples":2}'],[original+'uppdrag1700.ch5-marstrand-letter.20261020.v1','{"phase":"carrying"}']]);
  const before=[...saved],h=await assemble(7,'?only=1&chapter=1&v='+version,saved);
  assert.equal(h.api.lessonLimit,10);assert.equal(h.api.prefix(),practice);assert(h.api.selfPractice);assert.equal(h.api.initialChapter(),7);
  for(let ch=1;ch<=10;ch++){assert(h.api.available(ch));assert(h.api.progressAllowed(ch));}
  assert.equal(h.api.teacher,false);assert.equal(h.api.chapterTest,0);
  for(const [k,v]of before){assert.equal(saved.get(k),v);assert.equal(saved.get(practice+k.slice(original.length)),v);}
  h.api.write('lastChapter','10');const unchanged=[...saved];
  const canonical=await assemble(10,'?only=10&chapter=10&v='+version,saved);
  assert.equal(canonical.api.prefix(),practice);assert.equal(canonical.api.initialChapter(),10);assert.deepEqual([...saved],unchanged);
  // Opening the actual controller may update its practice copy, never the
  // retained assessed save or its answer/draft/resource bytes.
  const opened=fixture(h,7,saved,true,practice);
  for(const [k,v]of before)assert.equal(opened.memory.get(k),v);
  assert.equal(opened.p.state.record[0].answer[0],'Bevarat elevsvar');
  assert.equal(opened.p.state.daler,7);assert.equal(opened.p.state.apples,2);
  assert.equal(opened.memory.get(practice+'uppdrag1700.ch7-real-world.20261026.v1.before-recall-2'),before[1][1],'the existing pre-recall backup retains legacy drafts verbatim');
 }
 const counts={6:36,7:36,8:18,9:24,10:24};
 for(const ch of [6,7,8,9,10]){
  const assembled=await assemble(ch);
  verifyInnerGate(assembled,ch);
  const sentinel=new Map([['uppdrag1700.ch5-marstrand-letter.20261020.v1','{"phase":"carrying"}'],['uppdrag1700.wagon.v1','{"pending":true}']]);
  let h=fixture(assembled,ch,sentinel,ch===7),questions=0,comparisons=0,scenes=0;
  h.room('cafe');h.p.acceptMajaMission();assert.equal(h.p.state.step,1);assert.equal(h.p.state.record.length,0);
  const content=h.c['UPPDRAG_CH'+ch+'_CONTENT'];
  if(ch===7){
   const tasks=h.c.UPPDRAG_RECALL_BANK.filter(t=>t.chapter===7);
   assert.equal(tasks.length,36);assert.equal(tasks.reduce((n,t)=>n+t.fields.length,0),47);
   for(const topic of ['trade','taxes','crafts','colony','company','triangle','oppression','resistance','abolition','warMotive','warStart','warOutcome'])
    for(let rank=0;rank<3;rank++)assert(tasks.some(t=>t.id==='rc7-'+topic+'-'+rank),'every manuscript question ID is retained');
  }
  for(let step=1;step<content.runs.length;step++){
   assert.equal(h.p.state.step,step);h.room(h.p.current().p);
   if(ch===7&&h.c.UPPDRAG_CH7_STORY.needsScene()){
    const records=JSON.stringify(h.p.state.record);h.p.enterMemory();
    const dialog=h.c.document.body.children.find(e=>e.id==='ch7Journal');
    // querySelectorAll returns the actual choices bound by openScene.
    const right=dialog.boundChoices.find(e=>e.dataset.caseAnswer==='right');right.onclick();
    assert.equal(JSON.stringify(h.p.state.record),records,'a story choice cannot answer any question');
    dialog.querySelector('#ch7Continue').onclick();scenes++;
   }else h.p.enterMemory();
   if(step===1){
    const id=h.p.recall.current.id,resources=[h.p.state.daler,h.p.state.apples];
    h.p.recall.input({target:{dataset:{rcField:'0'},value:'Mitt ofärdiga svar'}});h.p.persist();
    h=fixture(assembled,ch,h.memory,ch===7);h.room(h.p.current().p);h.p.enterMemory();
    assert.equal(h.p.recall.current.id,id);assert.equal(h.p.recall.ui.drafts[0],'Mitt ofärdiga svar');
    assert.deepEqual([h.p.state.daler,h.p.state.apples],resources);assert.equal(h.p.state.record.length,0);
    h.p.recall.action('rc-practice-next');assert.equal(h.p.state.record.length,0,'comparison cannot answer a question before a review');
    h.p.recall.current.fields.forEach((f,i)=>h.p.recall.input({target:{dataset:{rcField:String(i)},value:''}}));
    h.p.recall.action('rc-submit');h.p.recall.action('rc-practice-next');assert.equal(h.p.state.record.length,0,'empty answers cannot be self-compared');
    assert.equal(h.p.advance(),false,'an unfinished visit cannot be skipped');
   }
   let visit=0;
   while(h.p.state.mode!=='end'){
    assert(++visit<=h.p.current().f.length,'every question must allow forward practice progress');
    const task=h.p.recall.current;assert.equal(task.chapter,ch);
    const compare=task.rank>0&&visit===1;
    task.fields.forEach((f,i)=>h.p.recall.input({target:{dataset:{rcField:String(i)},value:compare?'Jag förklarar med andra ord.':f.sample}}));
    const apples=h.p.state.apples;h.p.recall.action('rc-submit');
    if(h.p.recall.ui.phase==='review'){
     if(comparisons===0){
      const drafts=JSON.stringify(h.p.recall.ui.drafts),records=JSON.stringify(h.p.state.record);h.p.persist();
      h=fixture(assembled,ch,h.memory,ch===7);h.room(h.p.current().p);h.p.enterMemory();
      assert.equal(h.p.recall.ui.phase,'review');assert.equal(JSON.stringify(h.p.recall.ui.drafts),drafts);assert.equal(JSON.stringify(h.p.state.record),records);
     }
     h.p.recall.action('rc-practice-revise');assert.equal(h.p.recall.ui.phase,'question');assert.equal(h.p.state.apples,apples);h.p.recall.action('rc-submit');
     h.p.recall.action('rc-practice-next');
     const last=h.p.state.record.at(-1),length=h.p.state.record.length;
     assert.equal(last.assessment,'self-checked-practice');assert.equal(last.ok,false);assert.equal(last.independent,false);assert.equal(last.support,true);
     h.p.recall.action('rc-practice-next');assert.equal(h.p.state.record.length,length,'double click cannot invent another result');comparisons++;
    }
    assert.equal(h.p.recall.ui.phase,'feedback');questions++;h.p.recall.action('rc-next');
   }
   if(h.p.state.record.some(r=>r.step===step&&r.assessment==='self-checked-practice')){
    const records=JSON.stringify(h.p.state.record);h.p.persist();h=fixture(assembled,ch,h.memory,ch===7);h.room(h.p.current().p);
    assert.equal(h.p.state.mode,'end','completed comparison visit survives reloading');assert.equal(JSON.stringify(h.p.state.record),records);
   }
   h.p.finishMemory();
  }
  assert.equal(questions,counts[ch]);assert.equal(new Set(h.p.state.record.map(r=>r.id)).size,counts[ch]);assert(comparisons>0);
  if(ch===7)assert.equal(scenes,4);
  assert.equal(h.p.state.complete,false);assert.equal(h.p.state.deliveryReady,true);
  h.room('print');assert.equal(h.p.advance(),false,'the prototype still requires its physical final delivery');
  h.room('cafe');assert.equal(h.p.advance(),true);assert(h.p.state.complete);h.p.persist();
  h=fixture(assembled,ch,h.memory,ch===7);assert(h.p.state.complete);assert.equal(h.p.state.record.length,counts[ch]);
  for(const [k,v]of sentinel)assert.equal(h.memory.get(k),v,'earlier side-state is retained');
  assert(!h.p.state.record.some(r=>r.assessment==='teacher-approved'));
  // Practice-only actions must be inert in the separately retained assessed mode.
  const assessed=fixture(await assemble(ch,'?only=10&chapter='+ch+'&practice=0'),ch);
  assessed.room('cafe');assessed.p.acceptMajaMission();assessed.room(assessed.p.current().p);assessed.p.enterMemory();
  const length=assessed.p.state.record.length;assessed.p.recall.action('rc-practice-next');assert.equal(assessed.p.state.record.length,length);
  console.log('PASS chapter '+ch+': actual assembled sources, '+questions+' questions, '+comparisons+' comparisons, '+scenes+' story choices; reload, final delivery, assessed separation');
 }
 console.log('PASS both original classroom bookmarks: all ten chapters, canonical only=10, exact old saves, isolated practice copy and no invented teacher results');
})().catch(e=>{console.error(e);process.exitCode=1;});
