import {createHash} from 'node:crypto';
import {STORY_IDS} from './stories.mjs';
import {renderEditorialScene,EDITORIAL_OPENING_COUNT,EDITORIAL_REACTION_COUNT} from './daily-editorial-scenes.mjs';

const LANGUAGES=['zh-CN','zh-TW','en'];
const plain=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
const exact=(v,keys)=>plain(v)&&Object.keys(v).length===keys.length&&keys.every(key=>Object.hasOwn(v,key));
const validId=v=>typeof v==='string'&&/^[A-Za-z0-9:_-]{1,120}$/.test(v);
const validUuid=v=>typeof v==='string'&&/^[a-f0-9-]{36}$/.test(v);
const integer=(v,max)=>Number.isInteger(v)&&v>=0&&v<max;
const validDate=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v+'T12:00:00Z'))&&new Date(v+'T12:00:00Z').toISOString().slice(0,10)===v;
const daysBetween=(a,b)=>(Date.parse(a+'T12:00:00Z')-Date.parse(b+'T12:00:00Z'))/86400000;
const usableText=v=>typeof v==='string'&&v.trim().length>0&&v.length<=240&&!/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(v);
const translate=values=>Object.fromEntries(LANGUAGES.map((language,i)=>[language,values[i]]));
const EMPTY={title:translate(['桌边的一点空白','桌邊的一點空白','A Little Space Beside Me']),body:translate([
  '我把笔放下，伸了伸有些蜷着的手指。\n\n小册子还摊着。先这样放一会儿吧。',
  '我把筆放下，伸了伸有些蜷著的手指。\n\n小冊子還攤著。先這樣放一會兒吧。',
  'I put down my pen and stretched my fingers.\n\nThe little book stayed open. I could leave it like that for a while.',
])};

function validFact(fact){
  if(!plain(fact)||!validId(fact.id))return false;
  if(['moment','reply','bookmark'].includes(fact.kind)&&!usableText(fact.text))return false;
  if(fact.kind==='moment')return validUuid(fact.momentId);
  if(fact.kind==='reply')return validDate(fact.sourceDate);
  if(fact.kind==='bookmark')return validUuid(fact.noteId)&&(fact.action===undefined||['saved','revisited','resolved'].includes(fact.action));
  if(fact.kind==='story')return STORY_IDS.includes(fact.storyId)&&['opened','favorite'].includes(fact.action);
  if(fact.kind==='interaction')return ['click','drag'].includes(fact.action);
  return ['focus','round'].includes(fact.kind)&&Number.isInteger(fact.count)&&fact.count>0&&(fact.kind!=='focus'||Number.isInteger(fact.minutes)&&fact.minutes>0);
}

/** Only fixed selectors and source IDs: no hidden quote, prose or request. */
export function validEditorialRecipe(value){
  if(!exact(value,['version','structure','opening','closing','motif','titleSourceId','quietInteraction','continuation','paragraphs'])||value.version!==3||
    !integer(value.structure,6)||!integer(value.opening,EDITORIAL_OPENING_COUNT)||!integer(value.closing,EDITORIAL_REACTION_COUNT)||
    value.motif!==value.closing%8||!validId(value.titleSourceId)||typeof value.quietInteraction!=='boolean'||
    !Array.isArray(value.paragraphs)||value.paragraphs.length<1||value.paragraphs.length>3)return false;
  if(value.continuation!==null&&(!exact(value.continuation,['sourceId','date'])||!validId(value.continuation.sourceId)||!validDate(value.continuation.date)))return false;
  const seen=new Set();
  for(const paragraph of value.paragraphs){
    if(!exact(paragraph,['key','sourceIds','parts'])||typeof paragraph.key!=='string'||!/^p[0-2]$/.test(paragraph.key)||seen.has(paragraph.key)||
      !Array.isArray(paragraph.sourceIds)||paragraph.sourceIds.length<1||paragraph.sourceIds.length>2||new Set(paragraph.sourceIds).size!==paragraph.sourceIds.length||!paragraph.sourceIds.every(validId)||
      !Array.isArray(paragraph.parts)||paragraph.parts.length<1||paragraph.parts.length>3)return false;
    seen.add(paragraph.key);
    for(const part of paragraph.parts)if(!exact(part,['kind','sourceId'])||!['lead','reaction','aside','continuation'].includes(part.kind)||!paragraph.sourceIds.includes(part.sourceId))return false;
    if(paragraph.sourceIds.some(id=>!paragraph.parts.some(part=>part.sourceId===id)))return false;
  }
  const parts=value.paragraphs.flatMap(p=>p.parts);
  const lead=parts.filter(p=>p.kind==='lead'),reaction=parts.filter(p=>p.kind==='reaction');
  return lead.length===1&&reaction.length===1&&lead[0].sourceId===value.titleSourceId&&reaction[0].sourceId===value.titleSourceId&&
    parts.filter(p=>p.kind==='aside').length<=1&&parts.filter(p=>p.kind==='continuation').length===(value.continuation?1:0)&&
    (!value.continuation||parts.some(p=>p.kind==='continuation'&&p.sourceId===value.continuation.sourceId));
}
export function copyEditorialRecipe(value){
  if(!validEditorialRecipe(value))throw new TypeError('invalid-daily-narrative-recipe');
  return {version:3,structure:value.structure,opening:value.opening,closing:value.closing,motif:value.motif,titleSourceId:value.titleSourceId,
    quietInteraction:value.quietInteraction,continuation:value.continuation&&{...value.continuation},
    paragraphs:value.paragraphs.map(p=>({key:p.key,sourceIds:[...p.sourceIds],parts:p.parts.map(part=>({...part}))}))};
}
function choose(length,unavailable,seed){for(let i=0;i<length;i++){const n=(seed%length+i)%length;if(!unavailable.has(n))return n;}return seed%length;}
function rank(fact){return fact.kind==='moment'?0:fact.kind==='reply'?1:fact.kind==='bookmark'?(['revisited','resolved'].includes(fact.action)?1:2):fact.kind==='story'?3:fact.kind==='focus'?4:fact.kind==='interaction'?5:6;}
function historyFor(date,entries){return entries.filter(entry=>validDate(entry?.date)&&daysBetween(date,entry.date)>0).sort((a,b)=>b.date.localeCompare(a.date));}
function continuationFor(date,fact,history){
  const recent=history.filter(entry=>daysBetween(date,entry.date)<=7);
  if(fact.kind==='bookmark'&&['revisited','resolved'].includes(fact.action)){
    const prior=recent.find(entry=>entry.facts?.some(old=>old.kind==='bookmark'&&old.noteId===fact.noteId));
    const old=prior?.facts.find(old=>old.kind==='bookmark'&&old.noteId===fact.noteId);
    if(old&&(old.action!==fact.action||old.text!==fact.text))return {sourceId:fact.id,date:prior.date};
  }
  if(fact.kind==='reply'&&daysBetween(date,fact.sourceDate)>0&&daysBetween(date,fact.sourceDate)<=7&&recent.some(entry=>entry.date===fact.sourceDate)&&
    !recent.some(entry=>entry.facts?.some(old=>old.kind==='reply'&&old.sourceDate===fact.sourceDate&&old.text===fact.text)))return {sourceId:fact.id,date:fact.sourceDate};
  return null;
}
function makeRecipe(date,facts,previousEntries){
  const history=historyFor(date,previousEntries);
  // Count all neighboring pages, including legacy pages, for cooldowns.
  const recentSeven=history.slice(0,7),recentThree=history.slice(0,3);
  const usedTouches=new Set(recentThree.flatMap(entry=>{
    if(!entry.narrative||entry.narrative.quietInteraction)return [];
    const ids=new Set(entry.narrative.paragraphs?.flatMap(p=>p.parts.filter(part=>['fact','lead','aside'].includes(part.kind)).map(part=>part.sourceId))??[]);
    return (entry.facts??[]).filter(f=>f.kind==='interaction'&&ids.has(f.id)).map(f=>f.action);
  }));
  let candidates=facts.filter(f=>f.kind!=='interaction'||!usedTouches.has(f.action));
  const quietInteraction=candidates.length===0;
  if(!candidates.length)candidates=facts;
  candidates=candidates.map((fact,index)=>({fact,index})).sort((a,b)=>rank(a.fact)-rank(b.fact)||
    (a.fact.kind==='story'&&b.fact.kind==='story'?Number(b.fact.action==='favorite')-Number(a.fact.action==='favorite'):0)||a.index-b.index).map(v=>v.fact);
  const seed=createHash('sha256').update(JSON.stringify([date,facts.map(f=>[f.id,f.kind,f.text??'',f.action??''])])).digest().readUInt32LE(0);
  const best=candidates.filter(f=>rank(f)===rank(candidates[0]));
  // A favorite wins over an open receipt for the same story, not by chance.
  const primary=best[0]?.kind==='story'?best[0]:best[seed%best.length];
  const opening=choose(EDITORIAL_OPENING_COUNT,new Set(recentSeven.map(e=>e.narrative?.opening)),seed>>>2);
  const unavailableClosing=new Set(recentSeven.map(e=>e.narrative?.closing));
  const recentMotifs=new Set(recentThree.map(e=>e.narrative?.motif));
  for(let i=0;i<EDITORIAL_REACTION_COUNT;i++)if(recentMotifs.has(i%8))unavailableClosing.add(i);
  const closing=choose(EDITORIAL_REACTION_COUNT,unavailableClosing,seed>>>6),motif=closing%8;
  const structure=choose(6,new Set(history.slice(0,5).map(e=>e.narrative?.structure)),seed>>>10);
  // Prefer a coherent little scene over appending unrelated counters. All
  // collected facts still remain in the page's separately editable fragments.
  const secondary=primary.kind==='moment'&&!candidates.some(f=>['reply','bookmark','story','focus'].includes(f.kind))?
    candidates.find(f=>f.kind==='interaction'):null;
  const lead={kind:'lead',sourceId:primary.id},reaction={kind:'reaction',sourceId:primary.id};
  const aside=secondary?{kind:'aside',sourceId:secondary.id}:null;
  const patterns=aside?[
    [[lead],[reaction],[aside]],[[lead],[aside,reaction]],[[lead,aside],[reaction]],
    [[lead],[reaction,aside]],[[aside,lead],[reaction]],[[lead],[reaction],[aside]],
  ]:[[[lead],[reaction]]];
  const groups=patterns[aside?structure:0];
  const continuation=continuationFor(date,primary,history);
  if(continuation)groups[0].push({kind:'continuation',sourceId:primary.id});
  const narrative={version:3,structure,opening,closing,motif,titleSourceId:primary.id,quietInteraction,continuation,
    paragraphs:groups.map((parts,index)=>({key:'p'+index,sourceIds:[...new Set(parts.map(p=>p.sourceId))],parts}))};
  return copyEditorialRecipe(narrative);
}
function render(narrative,facts){
  const scenes=new Map();
  const scene=(id,language)=>{
    const fact=facts.get(id);if(!fact)return null;
    const key=id+'|'+language;
    if(!scenes.has(key))scenes.set(key,renderEditorialScene(fact,language,narrative));
    return scenes.get(key);
  };
  const title={},body={};
  for(const language of LANGUAGES){
    title[language]=scene(narrative.titleSourceId,language)?.title??EMPTY.title[language];
    const paragraphs=narrative.paragraphs.map(p=>p.parts.map(part=>{
      const value=scene(part.sourceId,language);if(!value)return '';
      // Continuation is proven in metadata; the event's own lead carries it.
      // Do not append a fixed "we connected this page" explanation.
      return part.kind==='lead'||part.kind==='aside'?value.lead:part.kind==='reaction'?value.reaction:'';
    }).filter(Boolean).join(language==='en'?' ':'')).filter(Boolean);
    body[language]=paragraphs.join('\n\n')||EMPTY.body[language];
    if(body[language].length>1000)throw new RangeError('daily-narrative-body-too-long');
  }
  return {title,body,narrative};
}
export function composeEditorialNarrative({date,facts,previousEntries=[],recipe=null}){
  if(!validDate(date)||!Array.isArray(facts)||!Array.isArray(previousEntries))throw new TypeError('invalid-daily-narrative-input');
  const unique=new Map();for(const fact of facts)if(validFact(fact)&&!unique.has(fact.id))unique.set(fact.id,fact);
  if(recipe!==null&&!validEditorialRecipe(recipe))throw new TypeError('invalid-daily-narrative-recipe');
  if(!unique.size)return {title:{...EMPTY.title},body:{...EMPTY.body},narrative:recipe===null?null:copyEditorialRecipe(recipe)};
  const narrative=recipe===null?makeRecipe(date,[...unique.values()],previousEntries):copyEditorialRecipe(recipe);
  return render(narrative,unique);
}
