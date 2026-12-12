import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
const require=createRequire(import.meta.url);
const root=new URL('../../vendor/dsh-pet/runtime/electron-helper/',import.meta.url);
const source=file=>readFileSync(new URL(file,root),'utf8');
const i18n=require('../../vendor/dsh-pet/runtime/electron-helper/panel-i18n.js');
const {createDeskController,sanitizeDeskSnapshot}=require('../../vendor/dsh-pet/runtime/electron-helper/desk-main.cjs');
const plain=value=>JSON.parse(JSON.stringify(value));
afterEach(()=>{i18n.setLanguage('zh-CN');i18n.setCompanionName('')});

test('chosen names remain literal in three-language labels, and do not rewrite stories, custom upstream pets or unknown text',()=>{
  const name='<🐉$&{count}小霜>';
  for(const language of i18n.languages){
    i18n.setLanguage(language);i18n.setCompanionName(name);
    assert.equal(i18n.petName('霜铃 GPT'),name);
    assert.equal(i18n.petName('Other pet'), 'Other pet');
    assert.equal(i18n.petName(' 霜铃 GPT '), ' 霜铃 GPT ');
    assert.equal(i18n.t('霜铃 GPT'),name);
    assert.ok(i18n.t('霜铃 GPT · 桌面伙伴').startsWith(name+' · '));
    assert.equal(i18n.t('手记'), { 'zh-CN': '手记', 'zh-TW': '手記', en: 'Journal' }[language]);
    assert.ok(i18n.t('隐藏霜铃').includes(name));
    assert.equal(i18n.t('一篇霜铃的故事。'),'一篇霜铃的故事。');
    i18n.setCompanionName('bad\nname');assert.equal(i18n.getCompanionName(),name);
    i18n.setCompanionName('');assert.equal(i18n.t('霜铃 GPT'),i18n.dictionaries[language]['霜铃 GPT']);
  }
});

function mainFixture({profile=true}={}){
  const config=path.resolve('fixture-data','desktop-runtime.json'), preference=path.join(path.dirname(config),'plugin-config.json');
  let contents=JSON.stringify({language:'zh-TW',companionName:' 小霜🐉 ',token:'PRIVATE-TOKEN'});
  const sent=[],reads=[],watches=[],tray=[];
  const context=vm.createContext({process:{env:{SHUANGLING_PROFILE:profile?'1':'0',SHUANGLING_MANAGER_STATE:config}},path,nativeI18n:i18n,
    readFileSync(file){assert.equal(file,preference);reads.push(file);if(contents instanceof Error)throw contents;return contents},
    watchFile(file,options,cb){watches.push({file,options,cb})},unwatchFile(){},refreshNativeTray:()=>tray.push(i18n.t('霜铃 GPT')),
    windows:new Map([['pet',{isDestroyed:()=>false,webContents:{send:(...args)=>sent.push(args)}}]])});
  const main=source('main.js'),start=main.indexOf('const nativeLanguageProfile ='),end=main.indexOf('/** win.id ->',start);
  assert.ok(start>0&&end>start);
  vm.runInContext(main.slice(start,end)+'\nthis.api={watchNativeLanguage,refreshNativeLanguage,unwatchNativeLanguage,current:()=>({language:nativeLanguage,name:nativeCompanionName})};',context);
  return{api:context.api,sent,reads,watches,tray,set:v=>{contents=v}};
}

test('native read-only preference watcher updates a name without reload, language changes, media or credential exposure',()=>{
  const f=mainFixture();f.api.watchNativeLanguage();
  assert.deepEqual(plain(f.api.current()),{language:'zh-TW',name:'小霜🐉'});
  assert.deepEqual(plain(f.watches[0].options),{persistent:false,interval:1000});
  assert.deepEqual(f.sent,[]);
  f.set(JSON.stringify({language:'zh-TW',companionName:'Snowbell',token:'PRIVATE-TOKEN',path:'PRIVATE-PATH'}));f.watches[0].cb();
  assert.deepEqual(plain(f.sent),[['pet:companion-name','Snowbell']]);assert.deepEqual(f.tray,['Snowbell']);
  f.set(new Error('temporary read failure'));f.api.refreshNativeLanguage();
  f.set('{"language":');f.api.refreshNativeLanguage();
  assert.deepEqual(plain(f.api.current()),{language:'zh-TW',name:'Snowbell'});assert.equal(f.sent.length,1);
  f.set(JSON.stringify({language:'en',companionName:'Snowbell'}));f.api.refreshNativeLanguage();
  assert.deepEqual(plain(f.sent.at(-1)),['pet:language','en']);assert.equal(f.sent.length,2);
  f.set(JSON.stringify({language:'en',companionName:''}));f.api.refreshNativeLanguage();
  assert.deepEqual(plain(f.sent.at(-1)),['pet:companion-name','']);assert.equal(f.tray.at(-1),'Shuangling GPT');
  assert.doesNotMatch(JSON.stringify(f.sent),/PRIVATE-|plugin-config|http/);
});

test('upstream mode never reads Shuangling name preferences',()=>{
  const f=mainFixture({profile:false});f.api.watchNativeLanguage();f.api.refreshNativeLanguage();
  assert.deepEqual(f.reads,[]);assert.deepEqual(f.watches,[]);assert.deepEqual(f.sent,[]);
});

test('one-way name subscription is bounded, removable and carries no request or setting-write capability',()=>{
  const listeners=new Map();let bridge;
  vm.runInNewContext(source('preload.js'),{require(name){assert.equal(name,'electron');return{contextBridge:{exposeInMainWorld(_name,api){bridge=api}},ipcRenderer:{on:(key,cb)=>listeners.set(key,cb),removeListener:(key,cb)=>{assert.equal(listeners.get(key),cb);listeners.delete(key)}}}}});
  const values=[],stop=bridge.onCompanionName(v=>values.push(v));const listener=listeners.get('pet:companion-name');
  for(const value of [null,{},['Snow'],1,'x'.repeat(97)])listener({},value);
  for(const value of ['', '霜霜', 'Snowbell'])listener({},value);
  assert.deepEqual(values,['','霜霜','Snowbell']);stop();assert.equal(listeners.size,0);
  assert.equal(typeof bridge.onCompanionName(null),'function');assert.equal(bridge.namePath,undefined);assert.equal(bridge.setCompanionName,undefined);
});

test('native page name update refreshes only plain-text title, accessible name and visible tooltip',()=>{
  const pet=Object.freeze({name:'霜铃 GPT',size:367,display:'desktop'}),before=JSON.stringify(pet),aria=[];let tips=0;
  const context=vm.createContext({window:{shuanglingI18n:i18n},SHUANGLING_PROFILE:true,document:{title:''},sprites:[{pet,hit:{setAttribute:(...v)=>aria.push(v)},tipOn:true,renderTip:()=>tips++}],nativePetName:v=>i18n.petName(v)});
  const block=source('constants.js').match(/function applyNativeCompanionName\(value\) \{[\s\S]*?\n\}/)?.[0];assert.ok(block);vm.runInContext(block,context);
  i18n.setLanguage('en');context.applyNativeCompanionName('<小霜$&>');
  assert.equal(context.document.title,'<小霜$&> · Desktop companion');assert.deepEqual(aria.at(-1),['aria-label','<小霜$&>']);assert.equal(tips,1);
  context.applyNativeCompanionName('bad\nname');assert.equal(tips,1);assert.equal(JSON.stringify(pet),before);
  context.applyNativeCompanionName('');assert.equal(context.document.title,'Shuangling GPT · Desktop companion');assert.equal(tips,2);
  assert.ok(source('index.html').indexOf('shuangling-name.js')<source('index.html').indexOf('panel-i18n.js'));
  assert.match(source('main.js'),/companionName: nativeCompanionName/);
  assert.match(source('main.js'),/did-finish-load'[\s\S]*?send\('pet:companion-name', nativeCompanionName\)/);
});

const deskData=()=>({focus:{phase:'focus',status:'idle',focusMinutes:25,breakMinutes:5,remainingMs:1500000},journal:{entries:[],positionById:{}},notes:[]});
test('desk snapshots sanitize name metadata and keep it with a failed store read without exposing arbitrary preferences',()=>{
  const snapshot=sanitizeDeskSnapshot(deskData(),{language:'en',companionName:' <Snow🐉> ',token:'PRIVATE'});
  assert.equal(snapshot.companionName,'<Snow🐉>');assert.equal(snapshot.language,'en');assert.doesNotMatch(JSON.stringify(snapshot),/PRIVATE/);
  assert.equal(sanitizeDeskSnapshot(deskData(),{companionName:'bad\nname'}).companionName,'');
  assert.deepEqual(sanitizeDeskSnapshot({ok:false,notes:['PRIVATE']},{language:'zh-TW',companionName:'霜霜'}),{ok:false,error:'desk-unavailable',language:'zh-TW',companionName:'霜霜'});
});

test('desk keeps last trusted name and language across independent preference/storage disconnections',async()=>{
  let prefFailed=false,deskFailed=false;
  const controller=createDeskController({BrowserWindow:class{},ipcMain:{handle(){},on(){},removeHandler(){},removeListener(){}},screen:{},client:{async request(route){if(route==='/api/preferences'){if(prefFailed)throw Error('PRIVATE');return{language:'en',companionName:'Snowbell',token:'PRIVATE'}}if(deskFailed)throw Error('PRIVATE');return deskData()}}});
  assert.equal((await controller.snapshot()).companionName,'Snowbell');prefFailed=true;
  assert.equal((await controller.snapshot()).companionName,'Snowbell');deskFailed=true;
  assert.deepEqual(await controller.snapshot(),{ok:false,error:'connection-unavailable',language:'en',companionName:'Snowbell'});controller.destroy();
});
