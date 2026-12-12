import test from 'node:test';
import assert from 'node:assert/strict';
import { PetController } from '../../src/bridge/controller.mjs';
import { naturalAnimation } from '../../src/bridge/natural-schedule.mjs';

const maps = { idle: 'idle', working: 'running', waiting: 'waiting' };
const ambient = ['reading', 'looking-around', 'stretching-wings'];
test('autonomous preferences reweight eligible gestures without bypassing cooldown, nonrepeat or task meaning', () => {
  const preferences = { reading: 'prefer', 'looking-around': 'rare', 'stretching-wings': 'normal' };
  assert.equal(naturalAnimation('idle', maps, null, () => .70, { preferences }), 'reading');
  assert.equal(naturalAnimation('idle', maps, null, () => .75, { preferences }), 'looking-around');
  assert.equal(naturalAnimation('idle', maps, null, () => .90, { preferences }), 'stretching-wings');
  assert.notEqual(naturalAnimation('idle', maps, 'reading', () => 0, { preferences }), 'reading');
  assert.notEqual(naturalAnimation('idle', maps, null, () => 0, { preferences, lastEnded: { reading: 100 }, now: 1000 }), 'reading');
  assert.equal(naturalAnimation('idle', maps, null, () => 0, { preferences, lastEnded: { reading: 100 }, now: 180100 }), 'reading');
  const off = Object.fromEntries(ambient.map(name => [name, 'off']));
  assert.equal(naturalAnimation('idle', maps, null, () => { throw Error('no optional gesture needs randomness'); }, { preferences: off }), 'idle');
  assert.equal(naturalAnimation('working', maps, null, () => 0, { preferences: off }), 'running');
  assert.equal(naturalAnimation('waiting', maps, null, () => 0, { preferences: off }), 'waiting');
});

function fixture(preferences, { available = ['running-classic', 'review-classic', 'waiting-classic'], accepted = 1 } = {}) {
  let now = 1000, serial = 0; const plays = [], receipts = new Map();
  const client = {
    lock: async lockId => ({ lockId: lockId || 'local-lease' }), release: async () => {},
    play: async name => { const playbackId = 'p'+(++serial); plays.push(name); receipts.set(playbackId, 0); return { playbackId }; },
    playback: async id => { const call = receipts.get(id); receipts.set(id, call+1); return { status: call < accepted ? 'accepted' : call === accepted ? 'playing' : 'ended' }; },
  };
  const controller = new PetController({ client, availableAnimations: ambient, availableVariantAnimations: available,
    ambientPreferences: { actionPreferences: preferences }, now: () => now, sleepImpl: async ms => { now += ms; } });
  return { controller, plays, receipts };
}

test('task auto preserves exact playback; explicit preferences favor a take but never exceed two committed repetitions', async () => {
  const run = fixture({ variants: { running: 'auto' } });
  for (let i=0;i<4;i++) assert.equal(await run.controller.one('running', 0), true);
  assert.deepEqual(run.plays, ['running','running','running','running']);
  run.controller.setAmbientPreferences({ actionPreferences: { variants: { running: 'classic' } } });
  const begin=run.plays.length;
  for(let i=0;i<7;i++) await run.controller.one('running',0);
  assert.deepEqual(run.plays.slice(begin), ['running-classic','running-classic','running','running-classic','running-classic','running','running-classic']);
  await run.controller.close();
});

test('accepted polling, explicit animation names and missing classic assets cannot consume or redirect a preference', async () => {
  const run = fixture({ variants: { review: 'current' } }, { accepted: 5 });
  for(let i=0;i<3;i++) await run.controller.one('review',0);
  assert.deepEqual(run.plays,['review','review','review-classic'],'five accepted replies still count as one committed play');
  await run.controller.one('review-classic',0); await run.controller.one('custom-review',0);
  assert.deepEqual(run.plays.slice(-2),['review-classic','custom-review']);
  const missing = fixture({ variants: { waiting: 'classic' } }, { available: [] });
  await missing.controller.one('waiting',0); assert.deepEqual(missing.plays,['waiting']);
  missing.controller.setPaused(true); const count=missing.plays.length;
  assert.equal(await missing.controller.one('waiting',missing.controller.generation),false); assert.equal(missing.plays.length,count);
  await run.controller.close();await missing.controller.close();
});

test('changing preference during pause or handover never resumes control or clears ambient cooldown', async () => {
  const run=fixture({ambient:{reading:'rare'}}); run.controller.setPaused(true);run.controller.preempted=true;
  run.controller.previousAmbient='reading';run.controller.lastAmbientEnded.reading=987;
  const generation=run.controller.generation;
  run.controller.setAmbientPreferences({ambientEnabled:false,ambientFrequency:'quiet',actionPreferences:{ambient:{reading:'off'},variants:{waiting:'classic'}}});
  assert.equal(run.controller.paused,true);assert.equal(run.controller.preempted,true);assert.equal(run.controller.generation,generation);
  assert.equal(run.controller.lastAmbientEnded.reading,987);assert.equal(run.controller.previousAmbient,'reading');assert.deepEqual(run.plays,[]);
  await run.controller.close();
});

test('a failed accepted variant does not use a repetition, and classic targets retain their proven reading boundary', async () => {
  const run=fixture({variants:{running:'classic'}});
  const playback=run.controller.client.playback;
  run.controller.client.playback=async id=>id==='p1'?{status:'failed'}:playback(id);
  await assert.rejects(run.controller.one('running',0),e=>e.reason==='playback-failed');
  await run.controller.release();
  for(let i=0;i<3;i++)await run.controller.one('running',0);
  assert.deepEqual(run.plays,['running-classic','running-classic','running-classic','running']);
  await run.controller.close();

  const reading=fixture({variants:{waiting:'classic'}});
  reading.controller.activePlayback={name:'reading',generation:-1,playbackId:'old-reading',requestedAt:900};
  reading.controller.status={state:'waiting'};let ended=false;
  const normal=reading.controller.client.playback;
  reading.controller.client.playback=async id=>{
    if(id!=='old-reading')return normal(id);
    await new Promise(resolve=>setTimeout(resolve,2));return {status:ended?'ended':'playing'};
  };
  const operation=reading.controller.one('waiting',0);
  await new Promise(resolve=>setTimeout(resolve,12));assert.deepEqual(reading.plays,[],'unproven classic return waits for the actual old ended receipt');
  ended=true;assert.equal(await operation,true);assert.deepEqual(reading.plays,['waiting-classic']);
  await reading.controller.close();
});
