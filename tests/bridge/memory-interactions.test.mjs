import test from 'node:test';
import assert from 'node:assert/strict';
import {createMemoryInteractionRecorder} from '../../src/desk/interactions.mjs';
const START=Date.UTC(2026,10,3,1);
const receipt=(overrides={})=>({id:'gesture-1',kind:'click',phase:'settled',revision:1,startedAt:START+10,updatedAt:START+30,endedAt:START+20,resumable:false,...overrides});
function fixture(record){let now=START;const calls=[];const recorder=createMemoryInteractionRecorder({now:()=>now,record:record||((event)=>{calls.push(event);return true;})});return{recorder,calls,advance:()=>{now=START+100;}};}
test('fresh settled receipts are metadata-only and repeated frame/state callbacks do not duplicate collection',async t=>{
 const f=fixture();t.after(()=>f.recorder.close());f.advance();
 const r=receipt({x:123,y:234,privateText:'not forwarded'});
 assert.equal(await f.recorder.observe(r),true);assert.equal(await f.recorder.observe(r),false);
 assert.deepEqual(f.calls,[{id:'gesture-1',kind:'click',at:START+20}]);
 assert.doesNotMatch(JSON.stringify(f.calls),/privateText|forwarded|"x"|"y"/);
});
test('startup pose, retained old receipts, future receipts, menus, info and malformed times cannot become diary interactions',async t=>{
 const f=fixture();t.after(()=>f.recorder.close());f.advance();
 for(const r of [receipt({revision:0,endedAt:START+10}),receipt({startedAt:START-1}),receipt({startedAt:START+100000,updatedAt:START+100001,endedAt:START+100001}),receipt({kind:'menu'}),receipt({kind:'info'}),receipt({id:'../../private'}),receipt({endedAt:START+9}),receipt({endedAt:START+31}),receipt({updatedAt:NaN}),receipt({revision:-1})])assert.equal(await f.recorder.observe(r),false);
 assert.deepEqual(f.calls,[]);
});
test('only a drag settling, including after flight, qualifies and out-of-order observations are ignored',async t=>{
 const f=fixture();t.after(()=>f.recorder.close());f.advance();
 assert.equal(await f.recorder.observe(receipt({kind:'drag',phase:'dragging',endedAt:null,revision:2})),false);
 assert.equal(await f.recorder.observe(receipt({kind:'drag',phase:'throwing',endedAt:null,revision:3})),false);
 assert.equal(await f.recorder.observe(receipt({kind:'drag',phase:'settled',revision:1})),false);
 assert.equal(await f.recorder.observe(receipt({kind:'drag',phase:'settled',revision:4,updatedAt:START+40,endedAt:START+40})),true);
 assert.equal(f.calls.length,1);assert.equal(f.calls[0].kind,'drag');
});
test('a storage rejection is isolated from the input/control caller and later events continue',async t=>{
 let calls=0;const f=fixture(()=>{if(++calls===1)throw Error('private-store-error');return true;});t.after(()=>f.recorder.close());f.advance();
 let pending;assert.doesNotThrow(()=>{pending=f.recorder.observe(receipt());});
 assert.equal(await pending,false);assert.equal(await f.recorder.observe(receipt({id:'gesture-2'})),true);assert.equal(calls,2);
});
test('closed observers never schedule storage writes',async()=>{
 const f=fixture();f.advance();await f.recorder.close();assert.equal(await f.recorder.observe(receipt()),false);assert.deepEqual(f.calls,[]);
});
