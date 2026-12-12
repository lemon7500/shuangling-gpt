import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { EventEmitter } from 'node:events';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import vm from 'node:vm';
import { normalizeActionPreferences, validActionPreferences } from '../../src/lifecycle/action-preferences.mjs';

const require = createRequire(import.meta.url);
const helper = new URL('../../vendor/dsh-pet/runtime/electron-helper/', import.meta.url);
const source = file => readFileSync(new URL(file, helper), 'utf8');
const policy = require('../../vendor/dsh-pet/runtime/electron-helper/shuangling-action-preferences.js');
const variants = require('../../vendor/dsh-pet/runtime/electron-helper/shuangling-manual-variants.js');
const recall = require('../../vendor/dsh-pet/runtime/electron-helper/shuangling-recall.js');
const i18n = require('../../vendor/dsh-pet/runtime/electron-helper/panel-i18n.js');
const { validateCommand, sanitizeSnapshot, createPanelController } = require('../../vendor/dsh-pet/runtime/electron-helper/panel-main.cjs');
const languages = ['zh-CN', 'zh-TW', 'en'];
const plain = value => JSON.parse(JSON.stringify(value));
const settle = async () => { for (let i = 0; i < 8; i++) await new Promise(resolve => setImmediate(resolve)); };
const freeze = value => { if (value && typeof value === 'object') { Object.values(value).forEach(freeze); Object.freeze(value); } return value; };
afterEach(() => i18n.setLanguage('zh-CN'));

function nativeFixture() {
  const windows = [], calls = [], sent = [], ipcMain = new EventEmitter();
  ipcMain.handlers = new Map(); ipcMain.handle = (key, fn) => ipcMain.handlers.set(key, fn); ipcMain.removeHandler = key => ipcMain.handlers.delete(key);
  class Window extends EventEmitter {
    constructor(options = {}) {
      super(); this.options = options; this.dead = false; this.webContents = new EventEmitter(); this.webContents.mainFrame = { url: 'file:///pet.html' };
      this.webContents.send = (channel, value) => sent.push({ window: this, channel, value }); this.webContents.setWindowOpenHandler = () => {}; this.webContents.setZoomFactor = () => {}; windows.push(this);
    }
    static fromWebContents(contents) { return windows.find(win => win.webContents === contents); }
    getBounds() { return { x: 200, y: 200, width: 200, height: 300 }; } isDestroyed() { return this.dead; }
    destroy() { this.dead = true; this.emit('closed'); } show() {} focus() {}
    async loadFile(file) { this.webContents.mainFrame.url = pathToFileURL(file).href; this.webContents.emit('did-finish-load'); }
  }
  const owner = new Window();
  const controller = createPanelController({ BrowserWindow: Window, ipcMain, screen: { getDisplayMatching: () => ({ workArea: { x: 0, y: 0, width: 1920, height: 1080 } }) },
    isPetWindow: win => win === owner, shell: { openExternal: () => assert.fail('preferences cannot open arbitrary destinations') },
    client: { async request(route, body) { calls.push({ route, body }); return route === '/api/preferences' ? { language: 'zh-TW' } : {}; } } });
  return { controller, calls, sent, owner, ipcMain, async open() { await controller.open(owner); calls.length = 0; sent.length = 0; const win = controller.window; return { sender: win.webContents, senderFrame: win.webContents.mainFrame }; } };
}

// The fixtures execute the production renderer scripts with DOM-shaped controls;
// all persistence/network methods below are synthetic and recorded, never real.
function domFixture(file) {
  const elements = new Map(), staticElements = [], events = new Map(), timers = new Map();
  const descendants = values => values.flatMap(value => [value, ...descendants(value.children || [])]);
  const everyElement = () => [...staticElements, ...descendants(staticElements.flatMap(value => value.children))];
  const document = { hidden: false, activeElement: null, documentElement: {}, title: '',
    getElementById: id => elements.get(id), addEventListener: (name, fn) => events.set(name, fn),
    querySelector: selector => selector === '.scroll-area' ? { scrollTop: 0 } : null,
    querySelectorAll(selector) {
      if (selector.includes(',')) return [...new Set(selector.split(',').flatMap(value => this.querySelectorAll(value)))];
      if (selector.startsWith('#')) return elements.has(selector.slice(1)) ? [elements.get(selector.slice(1))] : [];
      const attribute = selector.match(/^\[([^\]]+)\]$/)?.[1];
      return attribute ? everyElement().filter(value => Object.hasOwn(value.attributes || {}, attribute)) : [];
    }, createElement: tag => element(tag), createTextNode: text => ({ textContent: text }),
  };
  function element(tag = 'div') {
    const attributes = {}, listeners = new Map();
    return { tagName: tag, attributes, dataset: {}, listeners, children: [], textContent: '', value: '', title: '', placeholder: '', hidden: false, checked: false, disabled: false,
      scrollHeight: 1000, clientHeight: 200, scrollTop: 0, style: { setProperty() {} }, classList: { toggle() {} },
      addEventListener: (name, fn) => listeners.set(name, fn), setAttribute(key, value) { attributes[key] = value; }, getAttribute: key => attributes[key], removeAttribute: key => delete attributes[key],
      replaceChildren(...children) { this.children = children; }, append(...children) { this.children.push(...children); }, prepend(...children) { this.children.unshift(...children); },
      focus() { document.activeElement = this; }, contains() { return false; }, scrollIntoView() {}, reportValidity() { return true; },
      querySelector(selector) { const match = selector.match(/^\[data-([\w-]+)="([^"]+)"\]$/); if (!match) return null; const key = match[1].replace(/-([a-z])/g, (_, c) => c.toUpperCase()); return descendants(this.children).find(value => value.dataset[key] === match[2]) || null; },
      set innerHTML(_) { assert.fail('records and user text must remain plain text'); },
    };
  }
  for (const match of source(file).matchAll(/<([\w-]+)([^>]*)>/g)) {
    const el = element(match[1]);
    for (const attr of match[2].matchAll(/([\w-]+)="([^"]*)"/g)) { el.attributes[attr[1]] = attr[2]; if (attr[1].startsWith('data-')) el.dataset[attr[1].slice(5).replace(/-([a-z])/g, (_, c) => c.toUpperCase())] = attr[2]; }
    for (const attr of match[2].matchAll(/\s(data-[\w-]+)(?=\s|$)/g)) if (!Object.hasOwn(el.attributes, attr[1])) { el.attributes[attr[1]] = ''; el.dataset[attr[1].slice(5).replace(/-([a-z])/g, (_, c) => c.toUpperCase())] = ''; }
    el.id = el.attributes.id; el.min = el.attributes.min || ''; el.max = el.attributes.max || ''; el.value = el.attributes.value || ''; el.hidden = /\shidden\b/.test(match[2]);
    if (el.id) elements.set(el.id, el); staticElements.push(el);
  }
  const context = vm.createContext({ document, console, Date, requestAnimationFrame: fn => fn(), addEventListener() {},
    setTimeout(fn, delay) { const id = Symbol(); timers.set(id, { fn, delay }); return id; }, clearTimeout: id => timers.delete(id),
    setInterval() { return 1; }, clearInterval() {},
  });
  return { elements, staticElements, context, document, events, timers, everyElement, async event(value, name = 'click') { const el = typeof value === 'string' ? elements.get(value) : value; assert.ok(el, 'control exists'); await el.listeners.get(name)?.({ preventDefault() {} }); await settle(); } };
}

function panelFixture(preferences = {}) {
  const f = domFixture('panel.html'), commands = [], reads = [];
  const state = { status: { state: 'working' }, control: {}, availableAnimations: ['reading', 'looking-around', 'stretching-wings'], appearance: {}, usage: {},
    preferences: { language: 'zh-CN', autoLaunch: true, ambientEnabled: true, ambientFrequency: 'normal', ...preferences } };
  Object.assign(f.context, { shuanglingPanel: { async snapshot() { reads.push(1); return plain(state); }, async command(value) { commands.push(plain(value)); if (value.type === 'actionPreference') state.preferences.actionPreferences = { ...state.preferences.actionPreferences, [value.group]: { ...state.preferences.actionPreferences?.[value.group], [value.name]: value.value } }; return { ok: true }; }, close() {} } });
  for (const file of ['shuangling-name.js', 'panel-i18n.js', 'panel-ui.js']) vm.runInContext(source(file), f.context, { filename: file });
  return { ...f, commands, reads, state };
}

test('fixed action-preference IPC rejects illegal groups, prototype names and extra capabilities', async () => {
  const valid = { type: 'actionPreference', group: 'ambient', name: 'reading', value: 'off' };
  const bad = [null, [], { ...valid, group: '__proto__' }, { ...valid, group: 'constructor' }, { ...valid, group: 'variants' }, { ...valid, name: '__proto__' }, { ...valid, name: 'idle' }, { ...valid, name: 'running' }, { ...valid, value: 'disabled' },
    { ...valid, url: 'https://arbitrary.invalid' }, { ...valid, route: '/api/shutdown' }, { ...valid, token: 'secret' }, { ...valid, actionPreferences: {} },
    JSON.parse('{"type":"actionPreference","group":"ambient","name":"reading","value":"off","__proto__":{"polluted":true}}')];
  const f = nativeFixture();
  try {
    const event = await f.open(), command = f.ipcMain.handlers.get('shuangling-panel:command');
    for (const input of bad) { assert.equal(validateCommand(input), null); assert.deepEqual(await command(event, input), { ok: false, error: 'invalid-command' }); }
    assert.equal(f.calls.length, 0); assert.equal(f.sent.length, 0); assert.equal({}.polluted, undefined);
    for (const [group, names] of Object.entries(policy.groups)) for (const name of names) for (const value of policy.choices[group]) {
      const input = { type: 'actionPreference', group, name, value };
      assert.deepEqual(await command(event, input), { ok: true });
      assert.deepEqual(f.calls.at(-1), { route: '/api/preferences', body: { actionPreferences: { [group]: { [name]: value } } } });
    }
    assert.equal(f.controller.window.isDestroyed(), false, 'settings controls keep the card open');
    const before = f.calls.length;
    assert.deepEqual(await command({ ...event, senderFrame: { url: event.senderFrame.url } }, valid), { ok: false, error: 'unauthorized' });
    assert.equal(f.calls.length, before);
  } finally { f.controller.destroy(); }
});

test('frontend policy and native snapshots preserve old defaults and match the backend fixed schema', () => {
  const expected = normalizeActionPreferences();
  for (const value of [undefined, null, {}, [], { ambient: { reading: 'prefer' }, variants: { review: 'classic' } }, { ambient: { reading: 'off', idle: 'off' }, variants: { waiting: 'invalid' }, token: 'secret' }]) {
    assert.deepEqual(policy.normalize(value), normalizeActionPreferences(value));
    const input = freeze({ preferences: { language: 'en', companionName: 'My dragon', actionPreferences: value, paused: true } });
    assert.deepEqual(sanitizeSnapshot(input).preferences.actionPreferences, normalizeActionPreferences(value));
    assert.equal(sanitizeSnapshot(input).preferences.language, 'en');
  }
  assert.deepEqual(sanitizeSnapshot({}).preferences.actionPreferences, expected);
  for (const group of Object.keys(policy.groups)) for (const name of policy.groups[group]) for (const value of policy.choices[group]) assert.equal(policy.valid({ [group]: { [name]: value } }), validActionPreferences({ [group]: { [name]: value } }));
  for (const invalid of [{}, [], null, { ambient: {} }, { variants: { running: 'off' } }, JSON.parse('{"__proto__":{"reading":"off"}}')]) assert.equal(policy.valid(invalid), false);
});

test('panel renders six compatible controls and sends cached take preferences without an extra read', async () => {
  for (const language of languages) {
    const f = panelFixture({ language }); await settle();
    const controls = f.staticElements.filter(el => Object.hasOwn(el.attributes, 'data-action-pref'));
    assert.equal(controls.length, 6);
    for (const el of controls) { assert.equal(el.disabled, false); assert.equal(el.value, el.dataset.prefGroup === 'ambient' ? 'normal' : 'auto'); }
    const reading = f.elements.get('action-pref-reading'); reading.value = 'off'; await f.event(reading, 'change');
    assert.deepEqual(f.commands.at(-1), { type: 'actionPreference', group: 'ambient', name: 'reading', value: 'off' });
    assert.equal(f.elements.get('action-pref-looking-around').value, 'normal');
    const running = f.elements.get('action-pref-running'); running.value = 'classic'; await f.event(running, 'change');
    assert.equal(reading.value, 'off');
    const reads = f.reads.length, button = f.staticElements.find(el => el.dataset.animation === 'running');
    await f.event(button);
    assert.deepEqual(f.commands.at(-1), { type: 'animation', name: 'running', variantPreference: 'classic' });
    assert.equal(f.reads.length, reads, 'manual click consumes the already cached preference');
    const translated = controls.map(el => f.staticElements.find(value => value.attributes.for === el.id)?.textContent);
    assert.ok(translated.every(Boolean));
    if (language === 'en') assert.ok(translated.every(value => !/\p{Script=Han}/u.test(value)));
  }
});

test('preferred manual takes still enforce two committed plays while receipts and explicit takes remain exact', () => {
  for (const [logical, choices] of Object.entries(variants.groups)) for (const preference of ['auto', 'current', 'classic']) {
    const selector = variants.createSelector(), played = [], first = preference === 'classic' ? choices[1] : choices[0];
    for (let generation = 1; generation <= 10; generation++) {
      // Preparations/cancelled actions cannot count toward the committed streak.
      for (let i = 0; i < 3; i++) selector.select({ anim: logical }, () => .1, preference);
      const leaf = selector.select({ anim: logical }, () => .1, preference);
      played.push(leaf.anim); assert.equal(selector.record(leaf.anim, generation), true); assert.equal(selector.record(leaf.anim, generation), false);
      assert.equal(selector.select(leaf, () => assert.fail('queued intent must keep its choice'), preference), leaf);
    }
    assert.deepEqual(played.slice(0, 3), [first, first, choices.find(value => value !== first)]);
    for (let i = 2; i < played.length; i++) assert.ok(!(played[i] === played[i - 1] && played[i] === played[i - 2]));
    for (const anim of [...choices, '../review', 'running-right']) {
      const receipt = freeze({ anim, playbackId: 'exact-http-id', variantPreference: preference, loop: false });
      assert.equal(selector.select(receipt, () => assert.fail('HTTP cannot randomize'), preference), receipt);
    }
    const explicit = freeze({ anim: choices[1] });
    assert.equal(selector.select(explicit, () => assert.fail('specific take cannot remap'), preference), explicit);
  }
});

test('native animation preference is an enum-only optional field and reaches the pet unchanged', async () => {
  for (const bad of [{ type: 'animation', name: 'idle', variantPreference: 'classic' }, { type: 'animation', name: 'review', variantPreference: 'off' }, { type: 'animation', name: 'running', variantPreference: 'classic', route: '/api/shutdown' }]) assert.equal(validateCommand(bad), null);
  for (const preference of ['auto', 'current', 'classic']) {
    const f = nativeFixture();
    try {
      const event = await f.open(), input = { type: 'animation', name: 'review', variantPreference: preference };
      assert.deepEqual(await f.ipcMain.handlers.get('shuangling-panel:command')(event, input), { ok: true });
      assert.equal(f.calls.length, 0, 'base manual action performs no preference fetch');
      assert.deepEqual(f.sent.find(row => row.value.kind === 'command').value.command, input);
      assert.equal(f.controller.window, null);
    } finally { f.controller.destroy(); }
  }
});

function recallData() {
  return { entries: [
    { date: '2026-11-05', title: { 'zh-CN': '面包一页', 'zh-TW': '麵包一頁', en: 'Bread by the window' }, body: { 'zh-CN': '今天留下了一件小事。', 'zh-TW': '今天留下一件小事。', en: 'A small detail stayed on this page.' }, reply: '用户原文 🥐', read: true, facts: [{ id: 'bookmark:a', kind: 'bookmark', noteId: 'a', text: 'Continue panel' }] },
    { date: '2026-11-04', title: { 'zh-CN': '书页', 'zh-TW': '書頁', en: 'A folded page' }, body: { 'zh-CN': '同名内容', 'zh-TW': '同名內容', en: 'Continue panel' }, reply: '', read: false, facts: [{ id: 'bookmark:b', kind: 'bookmark', noteId: 'b', text: 'Continue panel' }] },
  ], notes: [{ id: 'a', text: 'Continue panel', archived: false, pinned: false }, { id: 'b', text: 'Continue panel', archived: false, pinned: false }] };
}

test('recall filters selected-language content, user originals and exact source IDs without mutation', () => {
  const data = freeze(recallData()), before = JSON.stringify(data);
  assert.deepEqual(recall.filterEntries(data.entries, { language: 'en', query: 'ＢＲＥＡＤ' }).map(e => e.date), ['2026-11-05']);
  assert.deepEqual(recall.filterEntries(data.entries, { language: 'zh-TW', query: '麵包' }).map(e => e.date), ['2026-11-05']);
  assert.equal(recall.filterEntries(data.entries, { language: 'en', query: '面包' }).length, 0);
  assert.equal(recall.filterEntries(data.entries, { query: '🥐' }).length, 1);
  assert.deepEqual(recall.filterEntries(data.entries, { bookmarkId: 'a' }).map(e => e.date), ['2026-11-05']);
  assert.equal(recall.filterEntries(data.entries, { bookmarkId: 'a', date: '2026-11-04' }).length, 0);
  assert.deepEqual(recall.relatedDates(data.entries, 'b'), ['2026-11-04']);
  assert.deepEqual(recall.relatedDates(data.entries, 'missing'), []);
  assert.equal(recall.filterNotes(data.notes, 'ＣＯＮＴＩＮＵＥ').length, 2);
  assert.equal(JSON.stringify(data), before);
});

test('actual desk search, date, clear and linked-bookmark controls are read-only in every language', async () => {
  for (const language of languages) {
    const f = domFixture('desk.html'), data = recallData(), commands = [];
    const state = freeze({ ok: true, language, activeTab: 'journal', focus: {}, journal: { entries: [] }, notes: data.notes,
      memories: { enabled: true, reminders: true, selectedDate: data.entries[0].date, entries: data.entries, today: { date: '2026-11-06', canAdd: true, moments: [] } } });
    const before = JSON.stringify(state);
    Object.assign(f.context, { shuanglingRecall: recall, shuanglingI18n: i18n, shuanglingDesk: { async snapshot() { return state; }, async command(value) { commands.push(plain(value)); return state; }, onTab() {}, onCloseRequest() {}, close() {} } });
    vm.runInContext(source('desk.js'), f.context, { filename: 'desk.js' }); await settle();
    await f.event('shelf-memories'); commands.length = 0;
    f.elements.get('memory-search').value = language === 'en' ? 'ＢＲＥＡＤ' : language === 'zh-TW' ? '麵包' : '面包'; await f.event('memory-search', 'input');
    assert.equal(f.elements.get('memory-list').children.length, 1); assert.equal(f.elements.get('memory-title').textContent, data.entries[0].title[language]);
    f.elements.get('memory-filter-date').value = '2026-11-04'; await f.event('memory-filter-date', 'input');
    assert.equal(f.elements.get('memory-list').children.length, 0); assert.equal(f.elements.get('memory-entry').hidden, true);
    await f.event('memory-filter-clear'); assert.equal(f.elements.get('memory-list').children.length, 2);
    const linked = f.everyElement().find(el => el.dataset.noteControl === 'a-history'); assert.ok(linked); await f.event(linked);
    assert.equal(f.elements.get('memory-linked-filter').hidden, false); assert.equal(f.elements.get('memory-list').children.length, 1);
    assert.equal(f.elements.get('memory-title').textContent, data.entries[0].title[language]);
    await f.event('memory-filter-clear'); f.elements.get('note-search').value = 'not-present'; await f.event('note-search', 'input');
    assert.equal(f.elements.get('note-list').children.length, 0);
    assert.deepEqual(commands, [], 'filter and source-link navigation cannot mark read, change a bookmark or save state');
    assert.equal(JSON.stringify(state), before);
  }
});

test('new preference, recall and backup copy is complete and safe in simplified, traditional and English', () => {
  const keys = ['动作偏好', '喜欢', '正常', '少播', '不播', '自动选择', '优先新版', '优先经典', '动作偏好已保存。', '搜索日常', '筛选日期', '清除筛选', '搜索书签', '相关日记', '没有匹配的记录。', '关联书签', '导出 Markdown', '导出当前筛选', '备份与恢复', '手记、书签与陪伴偏好', '导出备份', '选择备份', '确认恢复', '取消恢复', '恢复前会保留当前数据副本。', '不包含认证、对话、动画或窗口位置。', '备份已导出。', '数据已恢复。', '备份格式无效或文件过大。', '内容已有变化，请重新预览备份。', '备份操作暂未完成，请重试。', '日记 {entries} 篇 · 书签 {notes} 条', '导出已取消。'];
  for (const language of languages) for (const key of keys) {
    const text = i18n.dictionaries[language][key];
    assert.equal(typeof text, 'string', `${language}: ${key}`); assert.ok(text.trim()); assert.doesNotMatch(text, /\uFFFD|[\uD800-\uDFFF]/u);
    assert.deepEqual([...text.matchAll(/\{(\w+)\}/g)].map(row => row[1]).sort(), [...key.matchAll(/\{(\w+)\}/g)].map(row => row[1]).sort());
    if (language === 'en') assert.doesNotMatch(text, /\p{Script=Han}/u);
  }
  for (const file of ['panel.html', 'desk.html']) for (const match of source(file).matchAll(/data-i18n(?:-title|-aria-label)?="([^"]+)"/g)) for (const language of languages) assert.ok(i18n.dictionaries[language][match[1]], `${file}: ${language}: ${match[1]}`);
});
