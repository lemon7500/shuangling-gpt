(function(root){
  'use strict';
  const groups=Object.freeze({ambient:['reading','looking-around','stretching-wings'],variants:['running','review','waiting']});
  const choices=Object.freeze({ambient:['prefer','normal','rare','off'],variants:['auto','current','classic']});
  function valid(value){return !!value&&typeof value==='object'&&!Array.isArray(value)&&Object.keys(value).length>0&&Object.keys(value).every(g=>Object.hasOwn(groups,g)&&value[g]&&typeof value[g]==='object'&&!Array.isArray(value[g])&&Object.keys(value[g]).length>0&&Object.keys(value[g]).every(n=>groups[g].includes(n)&&choices[g].includes(value[g][n])));}
  function normalize(value){return Object.fromEntries(Object.keys(groups).map(g=>[g,Object.fromEntries(groups[g].map(n=>[n,choices[g].includes(value?.[g]?.[n])?value[g][n]:g==='ambient'?'normal':'auto']))]));}
  const api=Object.freeze({groups,choices,valid,normalize});if(typeof module==='object'&&module.exports)module.exports=api;else root.shuanglingActionPreferences=api;
})(globalThis);
