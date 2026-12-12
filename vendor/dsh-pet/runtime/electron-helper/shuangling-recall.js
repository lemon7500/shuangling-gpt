/* Pure local filters. No storage writes or inferred associations. */
(function(root){
  'use strict';
  const localized=(value,language)=>typeof value==='string'?value:(value?.[language]??value?.['zh-CN']??'');
  const normalize=value=>String(value??'').normalize('NFKC').toLocaleLowerCase('en');
  function relatedDates(entries,id){return (entries||[]).filter(e=>(e.facts||[]).some(f=>f.kind==='bookmark'&&f.noteId===id)).map(e=>e.date).sort().reverse();}
  function filterEntries(entries,{language='zh-CN',query='',date='',bookmarkId=''}={}){
    const q=normalize(query.trim());return (entries||[]).filter(e=>(!date||e.date===date)&&(!bookmarkId||(e.facts||[]).some(f=>f.kind==='bookmark'&&f.noteId===bookmarkId))&&(!q||normalize([e.date,localized(e.title,language),localized(e.body,language),e.reply,...(e.facts||[]).map(f=>f.text||'')].join('\n')).includes(q)));
  }
  function filterNotes(notes,query=''){const q=normalize(query.trim());return q?(notes||[]).filter(n=>normalize(n.text).includes(q)):(notes||[]);}
  const api=Object.freeze({localized,filterEntries,filterNotes,relatedDates});
  if(typeof module==='object'&&module.exports)module.exports=api;else root.shuanglingRecall=api;
})(globalThis);
