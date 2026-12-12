import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { syncBuiltinESMExports } from 'node:module';
import { createHash } from 'node:crypto';
import { EventEmitter } from 'node:events';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import vm from 'node:vm';
import { startSettings } from '../../src/settings/server.mjs';
import { prepareActionLibrary, CORE_ANIMATIONS, AMBIENT_ANIMATIONS } from '../../windows/outline-contract.mjs';
import library from '../../vendor/dsh-pet/runtime/electron-helper/shuangling-action-library.cjs';
import panel from '../../vendor/dsh-pet/runtime/electron-helper/panel-main.cjs';
import ui from '../../vendor/dsh-pet/runtime/electron-helper/panel-ui.js';

const { LIBRARY_ANIMATIONS: names, libraryProfile } = library;
const base = 'dsh-pet-bridge://dsh-pet/dsh-pet-7340/thumb/main/';
const helper = new URL('../../vendor/dsh-pet/runtime/electron-helper/', import.meta.url);
const spriteSource = fs.readFileSync(new URL('sprite.js', helper), 'utf8');
const handoffSource = fs.readFileSync(new URL('shuangling-handoff.js', helper), 'utf8');
const bytes = Buffer.alloc(2048, 28);
const digest = createHash('sha256').update(bytes).digest('hex');
const row = name => ({ name, webmSha256: digest, frames: 192, fps: 24, durationMs: 8000, alphaBounds: [47, 182, 816, 660] });
const profile = name => libraryProfile(name, row(name));

test('only verified optional media reach the menu, never the old inventory or destinations', t => {
  assert.deepEqual(names, ui.LIBRARY_ANIMATIONS);
  assert.equal(new Set(names).size, 10);
  for (const name of names) assert.ok(![...CORE_ANIMATIONS, ...AMBIENT_ANIMATIONS].includes(name));
  const files = new Map(names.map(name => [join('source', name + '.webm'), bytes]));
  const old = join('runtime', 'idle.webm');
  files.set(old, Buffer.from('unchanged'));
  const copied = [];
  // No on-disk test copies, settings or project media are needed.
  t.mock.method(fs, 'readFileSync', file => files.get(file));
  t.mock.method(fs, 'existsSync', file => files.has(file));
  t.mock.method(fs, 'lstatSync', file => ({ isFile: () => files.has(file), size: files.get(file)?.length }));
  t.mock.method(fs, 'copyFileSync', (from, to) => { files.set(to, files.get(from)); copied.push(to); });
  syncBuiltinESMExports();
  try {
    const load = animations => prepareActionLibrary({ registry: { animations }, assetDirectory: 'source', targetDirectory: 'runtime' });
    assert.deepEqual(load([...names].reverse().map(row)).map(p => p.name), names);
    assert.equal(copied.length, 10);
    assert.equal(load(names.map(row)).length, 10);
    assert.equal(copied.length, 10, 'second launch does not rewrite verified media');
    files.set(join('source', names[0] + '.webm'), Buffer.alloc(2048, 121));
    const rejected = [row(names[0]), row(names[1]), row(names[1]), row('idle'), row('../evil'),
      { ...row(names[2]), fps: 30 }, { ...row(names[3]), durationMs: 6900 },
      { ...row(names[4]), alphaBounds: [-1, 0, 1279, 719] }, row(names[5])];
    assert.deepEqual(load(rejected).map(p => p.name), [names[5]]);
    assert.equal(files.get(old).toString(), 'unchanged');
    assert.equal(copied.length, 10);
    assert.deepEqual(load([]), []);
  } finally {
    t.mock.restoreAll();
    syncBuiltinESMExports();
  }
});

class TestWindow extends EventEmitter {
  constructor() {
    super();
    this.webContents = new EventEmitter();
    this.webContents.mainFrame = {};
    this.webContents.setWindowOpenHandler = this.webContents.setZoomFactor = () => {};
    this.sent = [];
    this.webContents.send = (channel, payload) => this.sent.push({ channel, payload });
  }
  isDestroyed() { return Boolean(this.dead); }
  getBounds() { return { x: 800, y: 500, width: 220, height: 250 }; }
  destroy() { this.dead = true; this.emit('closed'); }
  show() {}
  focus() {}
  async loadFile(file) { this.webContents.mainFrame.url = pathToFileURL(file).href; this.webContents.emit('did-finish-load'); }
}

function spriteFixture() {
  let serial = 0;
  const frames = new Map();
  const window = { __dshPetDebug: {}, performance: { now: () => 0 },
    requestAnimationFrame(fn) { frames.set(++serial, fn); return serial; },
    cancelAnimationFrame(id) { frames.delete(id); } };
  const scope = vm.createContext({ window, SHUANGLING_PROFILE: true, S: { isNoMirrorAnimation: () => false } });
  vm.runInContext(handoffSource, scope);
  scope.ShuanglingHandoff = window.ShuanglingHandoff;
  vm.runInContext(spriteSource + ';this.spritePrototype = PetSprite.prototype', scope);
  const runs = [];
  const sprite = Object.assign(Object.create(scope.spritePrototype), {
    assetBase: base, assetRoot: 'main', pet: { id: 'shuangling' }, videoOutlineAssetBase: base,
    animations: { idle: ['idle'], moves: { actions: [] }, categories: [] }, dragState: {},
    stopMove() {}, stopThrow() {}, stopVideoPaint() {}, yieldUserControl() {}, reportPose() {},
    switchTo(...args) { runs.push(args); },
    playIdle() { assert.fail('a library ending must not roll a move'); },
  });
  scope.ShuanglingMotion = { outlineMaskRoi: { assetRoot: 'shuangling', canvas: [1280, 720], paddingNativePx: 16, webmSha256ByAnimation: {} } };
  return { sprite, runs, handoff: window.ShuanglingHandoff, tick(time) {
    const next = [...frames.values()]; frames.clear(); for (const fn of next) fn(time);
  } };
}

test('all 22 menu IDs survive authenticated /api/state, one-shot command and neutral return', async t => {
  const menu = [...CORE_ANIMATIONS, ...AMBIENT_ANIMATIONS, ...names];
  const state = { availableAnimations: menu, actionLibrary: names.map(profile), control: {}, status: { state: 'idle' } };
  const server = await startSettings({ getState: () => state, getAppearance: () => ({}) });
  t.after(() => server.close());
  const client = { async request(route) {
    const response = await fetch(new URL(route, server.settingsUrl), { headers: { 'x-shuangling-token': server.token } });
    assert.ok(response.ok);
    return response.json();
  } };
  const handlers = new Map();
  const ipcMain = Object.assign(new EventEmitter(), {
    handle: (channel, fn) => handlers.set(channel, fn), removeHandler: channel => handlers.delete(channel),
  });
  const owner = new TestWindow();
  const controller = panel.createPanelController({ BrowserWindow: TestWindow, ipcMain, client, isPetWindow: win => win === owner,
    screen: { getDisplayMatching: () => ({ workArea: { x: 0, y: 0, width: 1920, height: 1080 } }) } });
  t.after(() => controller.destroy());
  const snapshot = await controller.snapshot(false);
  assert.deepEqual(snapshot.availableAnimations, menu);
  assert.equal(snapshot.actionLibrary, undefined, 'the card is not given manager metadata');
  for (const name of names) {
    assert.deepEqual(await controller.open(owner), { ok: true });
    const sender = controller.window.webContents;
    const submit = value => handlers.get('shuangling-panel:command')({ sender, senderFrame: sender.mainFrame }, value);
    const command = { type: 'animation', name };
    assert.equal((await submit({ ...command, libraryProfile: profile(name) })).error, 'invalid-command');
    assert.equal((await submit({ ...command, variantPreference: 'classic' })).error, 'invalid-command');
    state.availableAnimations = menu.filter(id => id !== name);
    assert.equal((await submit(command)).error, 'animation-unavailable');
    state.availableAnimations = menu;
    assert.deepEqual(await submit(command), { ok: true });
    assert.equal(controller.window, null);
    const { channel, payload } = owner.sent.at(-2);
    assert.equal(channel, 'pet:panel-event');
    assert.deepEqual(payload.command, command);
    const { sprite, runs } = spriteFixture();
    sprite.nativePanelSession = payload.session;
    sprite.onNativePanelEvent(payload);
    assert.deepEqual(runs, [[name, true, null, undefined, true]]);
    const video = { petOutlineAssetName: name, petAnimationSource: base + name + '.webm', videoWidth: 1280, videoHeight: 720 };
    assert.deepEqual(sprite.outlineMaskSourceRect(video, 3.6), [31, 166, 802, 511]);
    assert.equal(sprite.outlineMaskSourceRect({ ...video, petAnimationSource: 'file:///wrong.webm' }, 3.6), null);
    sprite.front = 0;
    sprite.videoA = video;
    sprite.handleEnded();
    assert.deepEqual(runs.at(-1), ['idle', true, undefined, undefined, false]);
    assert.equal(sprite.interaction.resumable, false);
  }
});

test('wide props retain their outer contours within the original handoff cache budget', () => {
  const { sprite, handoff } = spriteFixture();
  const name = names[0], canvases = [];
  const sourceRect = [0, 0, 1280, 720];
  const incoming = handoff.libraryPolicy({ ...row(name), sourceRect });
  const doc = { createElement() {
    const canvas = { width: 0, height: 0, getContext: () => ({ drawImage(_source, ...args) { canvas.source = args; } }) };
    canvases.push(canvas);
    return canvas;
  } };
  sprite.videoSurface = { width: 1280, height: 720, ownerDocument: doc };
  sprite.libraryProfiles = new Map([[name, incoming]]);
  sprite.front = 0;
  const video = sprite.videoA = { videoWidth: 1280, videoHeight: 720, petOutlineAssetName: name, petAnimationSource: base + name + '.webm',
    petPaintedMediaTime: 0, petPlaybackGeneration: 3 };
  const gate = handoff.create(sprite);
  gate.onCommit(video, 3);
  for (let frame = 1; frame < 192; frame++) gate.capture(video, frame / 24);
  assert.ok(canvases.length > 1);
  assert.deepEqual(canvases[0].source, [...sourceRect, 0, 0, 1280, 720]);
  assert.ok(canvases.reduce((bytes, c) => bytes + c.width * c.height * 4, 0) <= handoff.MAX_BYTES);
  gate.dispose();
  assert.ok(canvases.every(c => c.width === 0 && c.height === 0));
});

test('deep deliberate overrides never queue a long swing tail, normal playback still reaches the real final pose', async () => {
  const name = 'frost-swing';
  for (const input of ['menu', 'drag', 'click', 'automatic', 'near-exit']) {
    const { sprite, handoff, tick } = spriteFixture();
    sprite.videoSurface = { width: 1280, height: 720 };
    sprite.libraryProfiles = new Map([[name, handoff.libraryPolicy({ ...profile(name), frames: 572 })]]);
    sprite.front = 0;
    const video = sprite.videoA = { videoWidth: 1280, videoHeight: 720, petOutlineAssetName: name,
      petAnimationSource: base + name + '.webm', petPaintedMediaTime: input === 'near-exit' ? 23 : 8,
      petPlaybackGeneration: 3, paused: false, loop: false, playbackRate: 1 };
    const gate = handoff.create(sprite), commits = [];
    gate.onCommit(video, 3);
    const anim = input === 'drag' ? 'drag-lift' : 'idle';
    if (input === 'click') { sprite.interaction = { kind: 'click' }; sprite.squashRef = 4; }
    gate.request({ anim, outlineAssetName: anim, source: base + anim + '.webm',
      manualAction: input === 'menu' || input === 'near-exit', nativeDragReturn: input === 'drag',
      playbackId: input === 'automatic' ? 'external' : null }, () => commits.push(video.petPaintedMediaTime));
    await Promise.resolve();
    if (input === 'click') {
      assert.deepEqual(commits, [], 'the press recoil retains its surface');
      sprite.squashRef = null; tick(220); await Promise.resolve();
    }
    if (input === 'automatic' || input === 'near-exit') {
      assert.deepEqual(commits, []);
      video.petPaintedMediaTime = 571 / 24;
      gate.capture(video, video.petPaintedMediaTime); await Promise.resolve();
      assert.deepEqual(commits, [571 / 24]);
    } else assert.deepEqual(commits, [8]);
    assert.equal(video.playbackRate, 1);
    gate.dispose();
  }
});
