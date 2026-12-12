import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { EventEmitter } from 'node:events';
import { pathToFileURL } from 'node:url';
import vm from 'node:vm';
const require = createRequire(import.meta.url);
const helper = new URL('../../vendor/dsh-pet/runtime/electron-helper/', import.meta.url);
const source = name => readFileSync(new URL(name, helper), 'utf8');
const { validateCommand, sanitizeSnapshot, createPanelController } = require('../../vendor/dsh-pet/runtime/electron-helper/panel-main.cjs');
const clone = value => JSON.parse(JSON.stringify(value));

test('name IPC normalizes only a bounded name and does not accept request capabilities', () => {
  for (const name of ['', '霜鈴', ' Snow Bell ', '雪'.repeat(24), '🐉'.repeat(24), '<b>名字</b>', 'e\u0301']) {
    assert.deepEqual(validateCommand({ type: 'companionName', name }), { type: 'companionName', name: name.normalize('NFC').trim() });
    for (const extra of [{ url: 'https://arbitrary.test' }, { route: '/api/shutdown' }, { autoLaunch: false }, { token: 'secret' }]) assert.equal(validateCommand({ type: 'companionName', name, ...extra }), null);
  }
  for (const name of [null, 4, {}, '雪'.repeat(25), '🐉'.repeat(25), '\nname', 'n\u0000', 'a\u202eb', '\ud800']) assert.equal(validateCommand({ type: 'companionName', name }), null);
  assert.equal(validateCommand({ type: 'companionName' }), null);
  const safe = sanitizeSnapshot({ preferences: { companionName: '  雪鈴  ', secret: 'private' } });
  assert.equal(safe.preferences.companionName, '雪鈴');
  assert.equal(safe.preferences.secret, undefined);
  assert.equal(sanitizeSnapshot({ preferences: { companionName: 'x'.repeat(25) } }).preferences.companionName, '');
});

test('a trusted name command changes only the name preference and leaves the card open', async () => {
  const windows = [], calls = [], ipcMain = new EventEmitter();
  ipcMain.handlers = new Map(); ipcMain.handle = (name, fn) => ipcMain.handlers.set(name, fn); ipcMain.removeHandler = name => ipcMain.handlers.delete(name);
  class Window extends EventEmitter {
    constructor(options = {}) { super(); this.options = options; this.dead = false; this.webContents = new EventEmitter(); this.webContents.mainFrame = { url: 'file:///pet.html' }; this.webContents.send = () => {}; this.webContents.setWindowOpenHandler = () => {}; this.webContents.setZoomFactor = () => {}; windows.push(this); }
    static fromWebContents(contents) { return windows.find(win => win.webContents === contents); }
    getBounds() { return { x: 200, y: 200, width: 200, height: 300 }; } isDestroyed() { return this.dead; }
    destroy() { this.dead = true; this.emit('closed'); } show() { this.visible = true; } focus() { this.focused = true; }
    isVisible() { return this.visible === true; } isFocused() { return this.focused === true; }
    async loadFile(file) { this.webContents.mainFrame.url = pathToFileURL(file).href; this.webContents.emit('did-finish-load'); }
  }
  const owner = new Window();
  const controller = createPanelController({ BrowserWindow: Window, ipcMain, screen: { getDisplayMatching: () => ({ workArea: { x: 0, y: 0, width: 1920, height: 1080 } }) }, isPetWindow: w => w === owner, shell: { openExternal: () => assert.fail('name may not open a URL') }, client: { async request(route, body) { calls.push({ route, body }); return route === '/api/preferences' ? { companionName: '' } : {}; } } });
  await controller.open(owner); calls.length = 0;
  const card = controller.window, event = { sender: card.webContents, senderFrame: card.webContents.mainFrame };
  assert.deepEqual(await ipcMain.handlers.get('shuangling-panel:command')(event, { type: 'companionName', name: ' 雪鈴 ' }), { ok: true });
  assert.deepEqual(calls, [{ route: '/api/preferences', body: { companionName: '雪鈴' } }]);
  assert.equal(controller.window, card); assert.equal(card.isDestroyed(), false);
  assert.deepEqual(await ipcMain.handlers.get('shuangling-panel:command')({ ...event, senderFrame: { url: event.senderFrame.url } }, { type: 'companionName', name: 'wrong frame' }), { ok: false, error: 'unauthorized' });
  assert.equal(calls.length, 1); controller.destroy();
});

function fixture({ language = 'zh-CN', companionName = '', delayed = false } = {}) {
  const elements = new Map(), all = [], timers = new Map(), commands = [];
  const state = { ok: true, status: { state: 'working', scope: 'codex', workingCount: 1, waitingCount: 0 }, control: {}, availableAnimations: ['idle'], preferences: { language, companionName, autoLaunch: true, ambientEnabled: true, ambientFrequency: 'normal', lifecycle: {} }, appearance: { size: 367, position: { corner: 'bottom-right', marginX: 20, marginY: 12 }, metrics: { minWidth: 160, maxWidth: 1200, visibleHeightRatio: .35390625 } }, usage: {} };
  const document = { hidden: false, title: '', activeElement: null, documentElement: { lang: language },
    getElementById: id => elements.get(id), addEventListener() {},
    querySelector: selector => selector === '.scroll-area' ? { scrollTop: 0 } : null,
    querySelectorAll(selector) {
      if (selector.includes(',')) return [...new Set(selector.split(',').flatMap(s => this.querySelectorAll(s)))];
      if (selector.startsWith('#')) return elements.has(selector.slice(1)) ? [elements.get(selector.slice(1))] : [];
      const attribute = selector.match(/^\[([^\]]+)\]$/)?.[1];
      return attribute ? all.filter(el => Object.hasOwn(el.attributes, attribute)) : [];
    }, createElement: tag => element(tag), createTextNode: text => ({ textContent: text }),
  };
  function element(tag) {
    const attributes = {}, listeners = new Map();
    return { tagName: tag, attributes, dataset: {}, listeners, children: [], textContent: '', value: '', title: '', placeholder: '', hidden: false, disabled: false,
      style: { setProperty() {} }, classList: { toggle() {} },
      addEventListener: (event, fn) => listeners.set(event, fn), setAttribute(key, value) { attributes[key] = value; }, getAttribute: key => attributes[key], removeAttribute: key => delete attributes[key],
      replaceChildren(...children) { this.children = children; }, append(...children) { this.children.push(...children); }, focus() { document.activeElement = this; }, contains() { return false; }, scrollIntoView() {},
      set innerHTML(_) { assert.fail('User names must never be inserted as HTML'); },
    };
  }
  for (const match of source('panel.html').matchAll(/<([\w-]+)([^>]*)>/g)) {
    const el = element(match[1]);
    for (const attr of match[2].matchAll(/([\w-]+)="([^"]*)"/g)) { el.attributes[attr[1]] = attr[2]; if (attr[1].startsWith('data-')) el.dataset[attr[1].slice(5).replace(/-([a-z])/g, (_, c) => c.toUpperCase())] = attr[2]; }
    el.id = el.attributes.id; el.min = el.attributes.min || ''; el.max = el.attributes.max || ''; el.hidden = /\shidden\b/.test(match[2]); el.value = el.attributes.value || '';
    if (el.id) elements.set(el.id, el); all.push(el);
  }
  let resolveCommand, holdSnapshot = false, resolveSnapshot;
  const api = { async snapshot() { const value = clone(state); if (holdSnapshot) { holdSnapshot = false; await new Promise(resolve => { resolveSnapshot = resolve; }); } return value; }, async command(value) { commands.push(clone(value)); if (delayed) await new Promise(resolve => { resolveCommand = resolve; }); if (value.type === 'companionName') state.preferences.companionName = value.name; return { ok: true }; }, close() {} };
  const context = vm.createContext({ document, shuanglingPanel: api, console, Date, setTimeout(fn, delay) { const id = Math.random(); timers.set(id, { fn, delay }); return id; }, clearTimeout: id => timers.delete(id), addEventListener() {} });
  for (const name of ['shuangling-name.js', 'panel-i18n.js', 'panel-ui.js']) vm.runInContext(source(name), context, { filename: name });
  const settle = async () => { for (let n = 0; n < 10; n++) await new Promise(resolve => setImmediate(resolve)); };
  return { elements, all, state, commands, document, context, settle, resolve: () => resolveCommand?.(), holdNextSnapshot: () => { holdSnapshot = true; }, releaseSnapshot: () => resolveSnapshot?.(),
    async event(id, event = 'click', options = {}) { const e = elements.get(id); assert.ok(e); const result = e.listeners.get(event)?.({ preventDefault() {}, ...options }); if (result && !delayed) await result; await settle(); },
    async poll() { const [id, timer] = [...timers][0] || []; if (timer) { timers.delete(id); timer.fn(); } await settle(); },
  };
}

test('settings save, Enter and reset keep literal names and update all three language headers', async () => {
  for (const language of ['zh-CN', 'zh-TW', 'en']) {
    const f = fixture({ language }); await f.settle();
    const input = f.elements.get('companion-name-input'), header = f.elements.get('companion-name');
    assert.equal(input.value, ''); assert.equal(input.disabled, false);
    input.value = '  <b>雪鈴</b>  '; await f.event(input.id, 'input'); await f.event('companion-name-save');
    assert.deepEqual(f.commands, [{ type: 'companionName', name: '<b>雪鈴</b>' }]);
    assert.equal(header.textContent, '<b>雪鈴</b>'); assert.equal(header.title, '<b>雪鈴</b>'); assert.equal(input.value, '<b>雪鈴</b>');
    input.value = 'Snow Bell 🐉'; await f.event(input.id, 'input'); await f.event(input.id, 'keydown', { key: 'Enter', isComposing: false });
    assert.equal(f.commands.at(-1).name, 'Snow Bell 🐉'); assert.equal(header.textContent, 'Snow Bell 🐉');
    input.value = 'IME typing'; await f.event(input.id, 'input'); await f.event(input.id, 'keydown', { key: 'Enter', isComposing: true }); assert.equal(f.commands.length, 2);
    await f.event('companion-name-reset'); assert.equal(f.commands.at(-1).name, '');
    assert.equal(header.textContent, { 'zh-CN': '霜铃 GPT', 'zh-TW': '霜鈴 GPT', en: 'Shuangling GPT' }[language]);
    const labels = f.all.filter(el => ['角色名字', '保存名字', '恢复默认', '最多 24 个字'].includes(el.dataset.i18n)).map(el => el.textContent);
    if (language === 'en') assert.ok(labels.length === 4 && labels.every(label => !/\p{Script=Han}/u.test(label)));
  }
});

test('polling and another preference change never replace a typed name draft', async () => {
  const f = fixture({ companionName: '已保存' }); await f.settle();
  const input = f.elements.get('companion-name-input');
  await f.event(input.id, 'focus'); input.value = '尚未保存🐉'; await f.event(input.id, 'input');
  f.state.preferences.companionName = '另一处保存'; f.state.preferences.language = 'en'; await f.poll();
  assert.equal(input.value, '尚未保存🐉'); assert.equal(f.elements.get('companion-name').textContent, '另一处保存');
  await f.event(input.id, 'blur'); await f.poll(); assert.equal(input.value, '尚未保存🐉');
  await f.event('companion-name-save'); assert.equal(f.commands.at(-1).name, '尚未保存🐉');
});

test('invalid or oversized names do not send a command, and pending names cannot double-submit', async () => {
  const f = fixture(); await f.settle(); const input = f.elements.get('companion-name-input');
  for (const value of ['🐉'.repeat(25), 'bad\nname']) { input.value = value; await f.event(input.id, 'input'); await f.event('companion-name-save'); assert.equal(f.commands.length, 0); assert.equal(input.attributes['aria-invalid'], 'true'); assert.equal(f.elements.get('notice').hidden, false); }
  const pending = fixture({ delayed: true }); await pending.settle(); pending.elements.get(input.id).value = 'Snow Bell'; await pending.event(input.id, 'input'); await pending.event('companion-name-save');
  assert.equal(pending.elements.get(input.id).disabled, true); await pending.event('companion-name-save'); assert.equal(pending.commands.length, 1);
  pending.resolve(); await pending.settle(); assert.equal(pending.elements.get('companion-name').textContent, 'Snow Bell');
});

test('a snapshot started during a slow name save cannot undo the completed save', async () => {
  const f = fixture({ companionName: 'Old name', delayed: true }); await f.settle();
  f.elements.get('companion-name-input').value = 'New name'; await f.event('companion-name-input', 'input');
  await f.event('companion-name-save'); assert.equal(f.commands.length, 1);
  f.holdNextSnapshot(); await f.poll();
  f.resolve(); await f.settle();
  assert.equal(f.elements.get('companion-name').textContent, 'New name');
  f.releaseSnapshot(); await f.settle();
  assert.equal(f.elements.get('companion-name').textContent, 'New name');
  assert.equal(f.elements.get('companion-name-input').value, 'New name');
});
