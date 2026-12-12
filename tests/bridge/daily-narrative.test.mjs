import test from 'node:test';
import assert from 'node:assert/strict';
// Freeze the existing exhaustive suite against the original recipe renderer.
// New-page editorial recipes have their own suite; old saved pages must not drift.
import {composeDailyNarrative,validNarrativeRecipe,copyNarrativeRecipe} from '../../src/desk/daily-narrative-v2.mjs';

const LANGUAGES=['zh-CN','zh-TW','en'];
const uuid=n=>`00000000-0000-4000-8000-${String(n).padStart(12,'0')}`;
const moment=(n,text)=>({id:'moment:'+uuid(n),kind:'moment',momentId:uuid(n),text,createdAt:1,updatedAt:1});
const bookmark=(n,text,action='saved')=>({id:'note:'+uuid(n),kind:'bookmark',noteId:uuid(n),text,action});
const day=n=>new Date(Date.UTC(2026,11,24+n)).toISOString().slice(0,10);
const append=(history,date,facts)=>{const page=composeDailyNarrative({date,facts,previousEntries:history});history.push({date,facts,...page});return page;};

test('fourteen days pick new real moments, seven-page openings/endings and three-page gestures across a year boundary',()=>{
 const history=[],structures=new Set();
 for(let i=0;i<14;i++){
  const facts=[moment(i+1,`今天主动留的小事是第${i+1}件。`),{id:'focus:'+day(i),kind:'focus',count:2,minutes:50},{id:'round:'+day(i),kind:'round',count:4}];
  const page=append(history,day(i),facts);assert.equal(validNarrativeRecipe(page.narrative),true);structures.add(page.narrative.structure);
  for(const old of history.slice(Math.max(0,history.length-8),-1)){
   assert.notEqual(page.narrative.opening,old.narrative.opening);assert.notEqual(page.narrative.closing,old.narrative.closing);
  }
  for(const old of history.slice(Math.max(0,history.length-4),-1))assert.notEqual(page.narrative.motif,old.narrative.motif);
  for(const language of LANGUAGES){assert.ok(page.body[language].includes(facts[0].text));assert.ok(page.body[language].length<=1000);assert.ok(page.body[language].split('\n\n').length>=2);}
  assert.ok(!page.body['zh-CN'].includes('50分钟'));assert.ok(!page.body.en.includes('50 minutes'));
 }
 assert.equal(structures.size,6);assert.equal(new Set(history.map(page=>page.body['zh-CN'])).size,14);
});

test('same counters with different deliberate words keep different themes and quotes',()=>{
 const first=composeDailyNarrative({date:day(0),facts:[moment(1,'买到了喜欢的面包'),{id:'round:a',kind:'round',count:2}]});
 const second=composeDailyNarrative({date:day(0),facts:[moment(1,'在路边看到了新的小花'),{id:'round:a',kind:'round',count:2}]});
 assert.notEqual(first.title['zh-CN'],second.title['zh-CN']);assert.ok(first.body['zh-CN'].includes('买到了喜欢的面包'));assert.ok(second.body['zh-CN'].includes('在路边看到了新的小花'));
});

test('style cooldown counts neighboring pages across sparse dates, while continuation still expires after seven days',()=>{
 const history=[];
 for(let i=0;i<10;i++){
  const date=day(i*8),facts=[moment(i+1,'隔了一阵子，又留下一件小事。'),bookmark(1,'同一张书签',i?'revisited':'saved')];
  const page=append(history,date,facts);
  for(const old of history.slice(Math.max(0,history.length-8),-1)){
   assert.notEqual(page.narrative.opening,old.narrative.opening);assert.notEqual(page.narrative.closing,old.narrative.closing);
  }
  for(const old of history.slice(Math.max(0,history.length-4),-1))assert.notEqual(page.narrative.motif,old.narrative.motif);
  assert.equal(page.narrative.continuation,null);
 }
});

test('a stored recipe is stable across reloads, history changes and language reads without mutating its inputs',()=>{
 const facts=[moment(1,'给今天留一点小发现'),bookmark(2,'下次再去看那一本书')],before=structuredClone(facts);
 const page=composeDailyNarrative({date:day(3),facts});const original=structuredClone(page.narrative);
 const history=Array.from({length:3},(_,i)=>({date:day(i),facts:[],narrative:{version:99},body:{en:'untrusted old body'}}));
 const rebuilt=composeDailyNarrative({date:day(3),facts,previousEntries:history,recipe:page.narrative});
 assert.deepEqual(rebuilt,page);assert.deepEqual(facts,before);assert.deepEqual(page.narrative,original);
 const copied=copyNarrativeRecipe(page.narrative);copied.paragraphs[0].parts[0].sourceId='changed';assert.deepEqual(page.narrative,original);
 assert.ok(!JSON.stringify(page.narrative).includes(facts[0].text),'no private quote stored twice in the recipe');
});

test('editing or removing one source leaves unrelated paragraph text unchanged and removes the old literal words',()=>{
 const facts=[moment(1,'今天的小事甲'),bookmark(2,'书签里的小事乙')];const initial=composeDailyNarrative({date:day(1),facts});
 const changed=composeDailyNarrative({date:day(1),facts:[{...facts[0],text:'改写后的小事丙'},facts[1]],recipe:initial.narrative});
 for(const language of LANGUAGES){
  assert.ok(!changed.body[language].includes('今天的小事甲'));assert.ok(changed.body[language].includes('改写后的小事丙'));
  const oldParagraphs=initial.body[language].split('\n\n'),newParagraphs=changed.body[language].split('\n\n');
  for(let i=0;i<initial.narrative.paragraphs.length;i++)if(!initial.narrative.paragraphs[i].sourceIds.includes(facts[0].id))assert.equal(newParagraphs[i],oldParagraphs[i]);
 }
 const removed=composeDailyNarrative({date:day(1),facts:[facts[1]],recipe:initial.narrative});
 for(const language of LANGUAGES){assert.ok(!removed.body[language].includes(facts[0].text));assert.ok(removed.body[language].includes(facts[1].text));}
 assert.deepEqual(removed.narrative,initial.narrative);
 const empty=composeDailyNarrative({date:day(1),facts:[],recipe:initial.narrative});
 for(const language of LANGUAGES){assert.ok(!empty.body[language].includes(facts[0].text));assert.ok(!empty.body[language].includes(facts[1].text));}
});

test('continuation uses only new progress on the most recent same source within seven days',()=>{
 const saved=bookmark(1,'那一处还没写完','saved'),done=bookmark(1,'那一处还没写完','resolved');
 const old={date:day(0),facts:[saved]},fresh=composeDailyNarrative({date:day(2),facts:[done],previousEntries:[old]});
 assert.deepEqual(fresh.narrative.continuation,{sourceId:done.id,date:day(0)});assert.ok(fresh.body['zh-CN'].includes('告一段落'));assert.ok(fresh.body.en.includes('settled for now'));
 const unchanged=composeDailyNarrative({date:day(3),facts:[done],previousEntries:[old,{date:day(2),facts:[done],...fresh}]});assert.equal(unchanged.narrative.continuation,null);
 const stale=composeDailyNarrative({date:day(8),facts:[done],previousEntries:[old]});assert.equal(stale.narrative.continuation,null);
 const reply={id:'reply:'+day(0),kind:'reply',sourceDate:day(0),text:'我给前一页补上的一句'};
 const response=composeDailyNarrative({date:day(1),facts:[reply],previousEntries:[old]});assert.equal(response.narrative.continuation.sourceId,reply.id);
 const repeated=composeDailyNarrative({date:day(2),facts:[reply],previousEntries:[old,{date:day(1),facts:[reply],...response}]});assert.equal(repeated.narrative.continuation,null);
});

test('light interactions are occasional, with no repeated same interaction description inside three recent pages',()=>{
 const history=[];
 for(let i=0;i<5;i++){
  const facts=[{id:'interaction:click',kind:'interaction',action:'click'}],page=append(history,day(i),facts);
  if(i>0&&i<4){assert.equal(page.narrative.quietInteraction,true);assert.ok(!page.body['zh-CN'].includes('你轻轻点了点我'));}
 }
 const diary=composeDailyNarrative({date:day(1),facts:[moment(1,'随手留的小事'),{id:'interaction:drag',kind:'interaction',action:'drag'},{id:'focus:a',kind:'focus',minutes:25,count:1}]});
 assert.ok(!diary.body['zh-CN'].includes('你替我换了个位置'),'higher-priority facts should win over a tap or drag');
});

test('opening a story is written as turning to it, and favorite, focus and sparse task facts do not infer work content',()=>{
 const reading=composeDailyNarrative({date:day(0),facts:[{id:'story:rose:opened',kind:'story',storyId:'the-rose-keepsake',action:'opened'}]});
 assert.ok(reading.body['zh-CN'].includes('翻到了'));assert.ok(!reading.body['zh-CN'].includes('读完'));assert.ok(reading.body.en.includes('turned to'));
 const favorite=composeDailyNarrative({date:day(0),facts:[{id:'story:rose:favorite',kind:'story',storyId:'the-rose-keepsake',action:'favorite'}]});assert.ok(favorite.body['zh-TW'].includes('收藏'));
 const sparse=composeDailyNarrative({date:day(0),facts:[{id:'round:a',kind:'round',count:1}]});
 assert.ok(!/项目完成|專案完成|雨|喝茶|累了|熬夜/.test(sparse.body['zh-CN']));assert.ok(!sparse.body.en.includes('project complete'));assert.ok(sparse.body['zh-CN'].length<250);
});

test('full 240-character words remain literal and every recipe combination fits the body budget',()=>{
 const first='甲'.repeat(240),second='乙'.repeat(240),facts=[{id:'reply:'+day(0),kind:'reply',sourceDate:day(0),text:first},bookmark(2,second,'resolved')];
 for(let structureSeed=0;structureSeed<6;structureSeed++){
  let initial;
  for(let i=0;i<100;i++){const result=composeDailyNarrative({date:day(i),facts,previousEntries:[{date:day(i-1),facts:[bookmark(2,'old','saved')]}]});if(result.narrative.structure===structureSeed){initial=result;break;}}
  assert.ok(initial);
  for(let opening=0;opening<16;opening++)for(let closing=0;closing<16;closing++)for(let motif=0;motif<8;motif++){
   const recipe={...initial.narrative,opening,closing,motif};const page=composeDailyNarrative({date:day(1),facts,recipe});
   for(const language of LANGUAGES){assert.ok(page.body[language].length<=1000);assert.ok(page.body[language].includes(first));assert.ok(page.body[language].includes(second));}
  }
 }
});

test('emoji and markup-like words stay plain and titles end at whole grapheme clusters',()=>{
 const literal='👩‍👩‍👧‍👧'.repeat(19)+'<b>面包</b>',facts=[moment(1,literal)];
 const page=composeDailyNarrative({date:day(0),facts});for(const language of LANGUAGES){assert.ok(page.body[language].includes(literal));assert.ok(!page.body[language].includes('\uFFFD'));assert.ok(page.title[language].includes('👩‍👩‍👧‍👧'.repeat(18)+'…'));}
});

test('recipe validation rejects hidden text, invalid selectors and arbitrary extra metadata',()=>{
 const {narrative}=composeDailyNarrative({date:day(0),facts:[moment(1,'小事')]});
 assert.equal(validNarrativeRecipe({...narrative,hiddenQuote:'must not persist'}),false);assert.equal(validNarrativeRecipe({...narrative,opening:16}),false);assert.equal(validNarrativeRecipe({...narrative,continuation:{sourceId:'valid',date:'2026-02-31'}}),false);
 const bad=structuredClone(narrative);bad.paragraphs[0].parts[0].route='/arbitrary';assert.equal(validNarrativeRecipe(bad),false);
 assert.equal(validNarrativeRecipe({...narrative,titleSourceId:123}),false);
 assert.equal(validNarrativeRecipe({...narrative,titleSourceId:{toString:()=>narrative.titleSourceId}}),false);
 const badKey=structuredClone(narrative);badKey.paragraphs[0].key={toString:()=> 'p0'};assert.equal(validNarrativeRecipe(badKey),false);
 assert.throws(()=>composeDailyNarrative({date:day(0),facts:[moment(1,'小事')],recipe:bad}),/invalid-daily-narrative-recipe/);
 assert.throws(()=>composeDailyNarrative({date:'2026-02-31',facts:[]}),/invalid-daily-narrative-input/);
});
