import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { startSettings } from '../../src/settings/server.mjs';

test('backup and journal export keep authentication, fixed commands and separate size limits', async t => {
  const calls=[];
  const ui=await startSettings({getState:()=>({}),getUsage:()=>({}),getThreads:()=>[],update:()=>({}),getAppearance:()=>({}),setAppearance:()=>({}),shutdown:()=>{},
    getBackup:()=>({schema:'test-safe-backup'}),previewBackup:v=>{calls.push(['preview',v]);return {ok:true,previewId:'fixture'}},
    restoreBackup:v=>{calls.push(['restore',v]);return {ok:true}},exportDeskMarkdown:v=>{calls.push(['markdown',v]);return {ok:true,markdown:'# Notes'}}});
  t.after(()=>ui.close());
  const base=`http://127.0.0.1:${ui.port}`,headers={'x-shuangling-token':ui.token,'content-type':'application/json'};
  const post=(path,body,extra={})=>fetch(base+path,{method:'POST',headers:{...headers,...extra},body:JSON.stringify(body)});
  for(const path of ['/api/backup','/api/backup/preview','/api/backup/restore','/api/desk/export-markdown'])assert.equal((await fetch(base+path)).status,403);
  assert.deepEqual(await(await fetch(base+'/api/backup',{headers})).json(),{schema:'test-safe-backup'});
  assert.equal((await post('/api/backup/preview',{backup:{safe:true}}, {origin:'https://other.invalid'})).status,403);
  for(const body of [null,[],{}, {backup:{},path:'anything'}])assert.equal((await post('/api/backup/preview',body)).status,400);
  for(const body of [{previewId:'fixture'}, {previewId:'fixture',confirmed:false}, {previewId:'fixture',confirmed:true,path:'anything'}])assert.equal((await post('/api/backup/restore',body)).status,400);
  assert.equal((await post('/api/backup/preview',{backup:{text:'a'.repeat(6000)}})).status,200);
  assert.equal((await post('/api/desk/export-markdown',{query:'a'.repeat(6000)})).status,400);
  assert.equal((await post('/api/backup/preview',{backup:{text:'a'.repeat(10*1024*1024)}})).status,400);
  assert.equal((await post('/api/backup/restore',{previewId:'fixture',confirmed:true})).status,200);
  assert.equal((await post('/api/desk/export-markdown',{language:'en',query:'bread'})).status,200);
  assert.deepEqual(calls.filter(x=>x[0]==='restore'),[['restore',{previewId:'fixture',confirmed:true}]]);
  assert.equal((await fetch(base+'/api/backup/arbitrary-path',{headers})).status,404);
});

test('a multibyte character split across upload chunks is preserved', async t=>{
  let captured;
  const ui=await startSettings({getState:()=>({}),getUsage:()=>({}),getThreads:()=>[],update:()=>({}),getAppearance:()=>({}),setAppearance:()=>({}),shutdown:()=>{},previewBackup:input=>{captured=input;return {ok:true}}});
  t.after(()=>ui.close());
  const bytes=Buffer.from(JSON.stringify({backup:{text:'昨天的麵包🥐'}}));
  const split=bytes.indexOf(Buffer.from('昨'))+1;
  const status=await new Promise((resolve,reject)=>{const request=http.request({host:'127.0.0.1',port:ui.port,path:'/api/backup/preview',method:'POST',headers:{'x-shuangling-token':ui.token,'content-type':'application/json'}},res=>{res.resume();res.on('end',()=>resolve(res.statusCode))});request.on('error',reject);request.write(bytes.subarray(0,split));setTimeout(()=>request.end(bytes.subarray(split)),20)});
  assert.equal(status,200);assert.deepEqual(captured,{backup:{text:'昨天的麵包🥐'}});
});
