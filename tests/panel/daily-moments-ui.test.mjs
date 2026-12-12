import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
const require = createRequire(import.meta.url);
const helper = new URL('../../vendor/dsh-pet/runtime/electron-helper/', import.meta.url);
const i18n = require('../../vendor/dsh-pet/runtime/electron-helper/panel-i18n.js');
const { validateDeskCommand, sanitizeDeskSnapshot, STORY_IDS } = require('../../vendor/dsh-pet/runtime/electron-helper/desk-main.cjs');
const { continuationText, factLabel } = require('../../vendor/dsh-pet/runtime/electron-helper/desk.js');
const source = file => readFileSync(new URL(file, helper), 'utf8');
const uuid = '0d42c769-f65b-4819-9d53-d4ecc9aaa306';
const second = '18b58a0c-1fe4-4714-8e6d-f5023a72f227';
const date = '2026-11-03';
const tr = text => ({ 'zh-CN': text, 'zh-TW': text, en: text });
const clone = value => JSON.parse(JSON.stringify(value));
const moment = (id = uuid, text = '今天买到了喜欢的面包。🥐') => ({ id, text, createdAt: 1000, updatedAt: 1000 });
afterEach(() => { i18n.setLanguage('zh-CN'); i18n.setCompanionName(''); });

// Exercise the actual renderer with isolated snapshots and receipt-driven commands.
function fixture({ moments = [], entries = [], enabled = true, canAdd = true } = {}) {
  const elements = new Map(), events = new Map(), intervals = [], commands = [];
  let onClose, closeCount = 0, offline = false, reject = '';
  const state = { ok: true, language: 'zh-CN', activeTab: 'journal',
    focus: { phase: 'focus', status: 'idle', focusMinutes: 25, breakMinutes: 5, remainingMs: 1500000 }, notes: [],
    journal: { selectedId: STORY_IDS[0], entries: STORY_IDS.map(id => ({ id, title: tr('A library story'), body: tr('A story.'), read: false, favorite: false })), positionById: {} },
    memories: { enabled, reminders: true, entries: clone(entries), selectedDate: entries[0]?.date || null, prompt: null, today: { date, moments: clone(moments), canAdd: enabled && canAdd } } };
  const descendants = list => list.flatMap(el => [el, ...descendants(el.children)]);
  const all = () => descendants([...elements.values()]);
  const document = { hidden: false, activeElement: null, documentElement: { lang: 'zh-CN' },
    getElementById: key => elements.get(key), addEventListener: (name, fn) => events.set(name, fn),
    querySelectorAll(selector) { return all().filter(el => selector === '[data-tab]' ? el.dataset.tab : selector === '[data-i18n]' ? el.dataset.i18n : false); }, createElement: tag => element(tag) };
  function element(tag = 'div') { return { tagName: tag, dataset: {}, attributes: {}, children: [], listeners: new Map(), value: '', hidden: false, disabled: false, checked: false, textContent: '', scrollHeight: 1000, clientHeight: 200, scrollTop: 0,
    setAttribute(key, value) { this.attributes[key] = value; }, getAttribute(key) { return this.attributes[key]; },
    append(...children) { this.children.push(...children); }, replaceChildren(...children) { this.children = children; }, focus() { document.activeElement = this; },
    addEventListener(name, fn) { this.listeners.set(name, fn); }, scrollIntoView() {}, reportValidity() { return true; },
    querySelector(selector) { const match = selector.match(/^\[data-([\w-]+)="([^"]+)"\]$/); if (!match) return null; const key = match[1].replace(/-([a-z])/g, (_, letter) => letter.toUpperCase()); return descendants(this.children).find(el => el.dataset[key] === match[2]); } }; }
  for (const match of source('desk.html').matchAll(/<([\w-]+)[^>]*\bid="([^"]+)"[^>]*>/g)) {
    const el = element(match[1]); el.id = match[2]; el.hidden = /\shidden\b/.test(match[0]);
    for (const name of ['tab', 'i18n']) { const value = match[0].match(new RegExp(`data-${name}="([^"]+)"`))?.[1]; if (value) el.dataset[name] = value; }
    elements.set(el.id, el);
  }
  const api = { async snapshot() { if (offline) return { ok: false, language: state.language }; return clone(state); }, async command(value) {
    commands.push(clone(value)); if (reject) return { ok: false, error: reject };
    if (offline) throw new Error('offline');
    const today = state.memories.today;
    const entry = state.memories.entries.find(item => item.date === value.date);
    switch (value.type) {
      case 'memory.moment.create': today.moments.push(moment(today.moments.length ? second : uuid, value.text)); today.canAdd = today.moments.length < 5 && state.memories.enabled; break;
      case 'memory.moment.update': {
        const current = today.date === value.date ? today.moments.find(item => item.id === value.id) : entry?.facts.find(item => item.momentId === value.id);
        if (current) current.text = value.text; break;
      }
      case 'memory.moment.delete': if (today.date === value.date) today.moments = today.moments.filter(item => item.id !== value.id); else if (entry) entry.facts = entry.facts.filter(item => item.momentId !== value.id); break;
      case 'memory.reply': if (entry) entry.reply = value.text; break;
      case 'memory.edit': if (entry) entry.body[value.language] = value.text; break;
      case 'memory.select': state.memories.selectedDate = value.date; break;
      case 'note.create': state.notes.push({ id: second, text: value.text, intent: value.intent, pinned: false, archived: false }); break;
    }
    return clone(state);
  }, onTab() {}, onCloseRequest(fn) { onClose = fn; }, close() { closeCount++; } };
  vm.runInNewContext(source('desk.js'), { document, shuanglingDesk: api, shuanglingI18n: i18n, requestAnimationFrame: fn => fn(),
    setInterval(fn) { intervals.push(fn); return intervals.length; }, clearInterval() {}, setTimeout() {}, clearTimeout() {}, addEventListener() {}, console });
  const f = { state, elements, commands, events, api, get closeCount() { return closeCount; }, set offline(value) { offline = value; }, set reject(value) { reject = value; },
    async settle() { for (let i = 0; i < 10; i++) await new Promise(resolve => setImmediate(resolve)); },
    async event(key, name = 'click') { const el = typeof key === 'string' ? elements.get(key) : key; assert.ok(el, `element ${key}`); await el.listeners.get(name)?.({ preventDefault() {} }); await f.settle(); },
    control(key, value) { return all().find(el => el.dataset[key] === value); },
    async click(key, value) { const el = f.control(key, value); assert.ok(el, `control ${value}`); assert.equal(el.disabled, false, `control ${value} enabled`); await f.event(el); },
    async poll() { intervals.forEach(fn => fn()); await f.settle(); }, close() { onClose?.(); } };
  return f;
}

test('moment IPC accepts only bounded text, real dates and UUIDs with no extra capabilities', () => {
  const valid = [{ type: 'memory.moment.create', text: '🥐'.repeat(120) }, { type: 'memory.moment.update', date, id: uuid, text: '繁體／English' }, { type: 'memory.moment.delete', date: '2024-02-29', id: uuid }];
  for (const command of valid) {
    assert.deepEqual(validateDeskCommand(command), command);
    for (const extra of [{ path: '../private' }, { url: 'https://example.test' }, { source: 'screen' }, { at: 1000 }]) assert.equal(validateDeskCommand({ ...command, ...extra }), null);
  }
  for (const command of [{ type: 'memory.moment.create', text: '🥐'.repeat(121) }, { type: 'memory.moment.create', text: ' ' }, { type: 'memory.moment.create', text: 'a\u0000b' }, { type: 'memory.moment.update', date: '2026-02-29', id: uuid, text: 'x' }, { type: 'memory.moment.delete', date, id: '-'.repeat(36) }, { type: 'memory.recordInteraction', action: 'click' }]) assert.equal(validateDeskCommand(command), null);
});

test('snapshot exposes five moments and twelve verified facts without narrative recipes or private fields', () => {
  const facts = [
    { ...moment(), id: `moment:${uuid}`, momentId: uuid, kind: 'moment', recipe: 'PRIVATE-RECIPE' },
    { id: 'story:opened:x', kind: 'story', storyId: STORY_IDS[0], action: 'opened', path: 'PRIVATE-PATH' },
    { id: 'interaction:drag', kind: 'interaction', action: 'drag', coordinates: 'PRIVATE-TRACK' },
    ...Array.from({ length: 10 }, (_, i) => ({ id: `round:${i}`, kind: 'round', count: 1 })),
    { id: 'interaction:click', kind: 'interaction', action: 'guessed' },
  ];
  const input = { memories: { enabled: true, today: { date, canAdd: true, moments: [{ ...moment(), secret: 'PRIVATE-SECRET' }] }, entries: [{ date, title: tr('Title'), body: tr('Body'), facts, recipe: 'PRIVATE-RECIPE' }] } };
  let snapshot = sanitizeDeskSnapshot(input);
  assert.deepEqual(snapshot.memories.today.moments, [moment()]); assert.equal(snapshot.memories.entries[0].facts.length, 12);
  assert.equal(snapshot.memories.entries[0].facts[1].action, 'opened'); assert.equal(snapshot.memories.entries[0].facts[2].action, 'drag');
  assert.doesNotMatch(JSON.stringify(snapshot), /PRIVATE-|recipe|coordinates/);
  input.memories.today.moments = Array.from({ length: 6 }, () => moment());
  snapshot = sanitizeDeskSnapshot(input); assert.equal(snapshot.memories.today.moments.length, 5); assert.equal(snapshot.memories.today.canAdd, false);
  input.memories.enabled = false; input.memories.today.moments = [moment()]; assert.equal(sanitizeDeskSnapshot(input).memories.today.canAdd, false);
  input.memories.today.date = '2026-02-29'; assert.equal(sanitizeDeskSnapshot(input).memories.today, null);
});

test('a first click can create a moment before any diary page exists, with no automatic bookmark', async () => {
  const f = fixture(); await f.settle(); await f.event('shelf-memories');
  assert.equal(f.elements.get('memory-entry').hidden, true); assert.equal(f.elements.get('moment-add').disabled, false);
  await f.event('moment-add'); assert.equal(f.elements.get('moment-editor-card').hidden, false);
  f.elements.get('moment-text').value = '<img onerror=bad> 今天的小事。'; await f.event('moment-text', 'input'); await f.event('moment-save');
  assert.deepEqual(f.commands.find(item => item.type === 'memory.moment.create'), { type: 'memory.moment.create', text: '<img onerror=bad> 今天的小事。' });
  assert.equal(f.elements.get('moment-list').children[0].children[0].textContent, '<img onerror=bad> 今天的小事。');
  assert.equal(f.state.notes.length, 0); assert.equal(f.elements.get('moment-editor-card').hidden, true);
});

test('restoring the initial journal page does not manufacture a story-opening receipt', async () => {
  const f = fixture(); await f.settle(); assert.equal(f.commands.some(item => item.type === 'story.select'), false);
  await f.event('shelf-stories'); assert.equal(f.commands.filter(item => item.type === 'story.select').length, 1);
});

test('moment draft survives polling, three languages, disconnection, tabs and close guard', async () => {
  const f = fixture(); await f.settle(); await f.event('shelf-memories'); await f.event('moment-add');
  f.elements.get('moment-text').value = '還沒寫完的一句🙂'; await f.event('moment-text', 'input');
  for (const language of ['en', 'zh-TW', 'zh-CN']) { f.state.language = language; await f.poll(); assert.equal(f.elements.get('moment-text').value, '還沒寫完的一句🙂'); }
  await f.event('tab-notes'); assert.equal(f.elements.get('note-text').disabled, true);
  f.offline = true; await f.poll(); assert.equal(f.elements.get('moment-text').value, '還沒寫完的一句🙂');
  f.close(); assert.equal(f.closeCount, 0); assert.equal(f.elements.get('close-guard').hidden, false); await f.event('continue-edit');
  assert.equal(f.elements.get('memories-shelf').hidden, false); assert.equal(f.elements.get('moment-text').value, '還沒寫完的一句🙂');
  f.offline = false; await f.poll(); await f.event('moment-save'); assert.equal(f.state.memories.today.moments[0].text, '還沒寫完的一句🙂');
});

test('disabled collection and five-per-day limit still allow editing and explicit deletion', async () => {
  for (const options of [{ enabled: false, moments: [moment()] }, { canAdd: false, moments: [moment()] }]) {
    const f = fixture(options); await f.settle(); await f.event('shelf-memories'); assert.equal(f.elements.get('moment-add').disabled, true);
    await f.click('momentControl', `${uuid}-edit`); f.elements.get('moment-text').value = '改过的小事'; await f.event('moment-save');
    assert.deepEqual(f.commands.find(item => item.type === 'memory.moment.update'), { type: 'memory.moment.update', date, id: uuid, text: '改过的小事' });
    await f.click('momentControl', `${uuid}-delete`); assert.equal(f.state.memories.today.moments.length, 1);
    await f.click('momentControl', `${uuid}-delete`); assert.equal(f.state.memories.today.moments.length, 0);
  }
});

test('saved moments prefill a continuation bookmark only after an explicit click and save', async () => {
  const f = fixture({ moments: [moment()] }); await f.settle(); await f.event('shelf-memories');
  await f.click('momentControl', `${uuid}-carry`); assert.equal(f.elements.get('note-text').value, moment().text); assert.equal(f.elements.get('note-intent').value, 'continue');
  assert.equal(f.state.notes.length, 0); await f.event('note-form', 'submit'); assert.equal(f.state.notes[0].text, moment().text); assert.equal(f.state.notes[0].intent, 'continue');
});

test('unchanged polling keeps saved moment buttons attached so a first click is not swallowed', async () => {
  const f = fixture({ moments: [moment()] }); await f.settle(); await f.event('shelf-memories');
  const first = f.control('momentControl', `${uuid}-edit`); await f.poll();
  assert.equal(f.control('momentControl', `${uuid}-edit`), first);
  await f.event(first); assert.equal(f.elements.get('moment-editor-card').hidden, false);
});

test('older moment facts remain editable and carry actual source words rather than generated prose', async () => {
  const old = '2026-11-02'; const fact = { ...moment(), id: `moment:${uuid}`, kind: 'moment', momentId: uuid };
  const f = fixture({ entries: [{ date: old, title: tr('A page'), body: tr('Generated prose'), reply: '', facts: [fact] }] }); await f.settle(); await f.event('shelf-memories');
  await f.click('memoryControl', `moment:${uuid}-edit`); assert.equal(f.elements.get('moment-text').value, moment().text);
  f.elements.get('moment-text').value = '昨天的小事改好了'; await f.event('moment-save');
  assert.deepEqual(f.commands.find(item => item.type === 'memory.moment.update'), { type: 'memory.moment.update', date: old, id: uuid, text: '昨天的小事改好了' });
  await f.click('memoryControl', `moment:${uuid}-carry`); assert.equal(f.elements.get('note-text').value, '昨天的小事改好了');
  assert.equal(continuationText({ body: tr('Generated prose') }), ''); assert.equal(continuationText({ facts: [fact], body: tr('Generated prose') }), moment().text);
});

test('existing bookmark and diary drafts are not overwritten by another moment editor', async () => {
  const f = fixture({ moments: [moment()], entries: [{ date: '2026-11-02', title: tr('A page'), body: tr('A page'), reply: '', facts: [] }] }); await f.settle();
  await f.event('tab-notes'); f.elements.get('note-text').value = 'Existing draft'; await f.event('note-text', 'input');
  await f.event('shelf-memories'); await f.event('moment-add'); assert.equal(f.elements.get('moment-editor-card').hidden, true); assert.equal(f.elements.get('note-text').value, 'Existing draft');
  await f.event('note-cancel'); await f.event('memory-add-reply'); f.elements.get('memory-editor').value = 'Existing reply';
  await f.event('moment-add'); assert.equal(f.elements.get('moment-editor-card').hidden, true); assert.equal(f.elements.get('memory-editor').value, 'Existing reply');
});

test('business and disk-space rejections leave an editable draft and show a translated reason', async () => {
  const f = fixture(); await f.settle(); await f.event('shelf-memories'); await f.event('moment-add'); f.elements.get('moment-text').value = 'Keep this';
  f.reject = 'memory-moments-limit'; await f.event('moment-save'); assert.equal(f.elements.get('moment-text').value, 'Keep this'); assert.equal(f.elements.get('moment-text').disabled, false);
  f.state.language = 'en'; await f.poll(); assert.equal(f.elements.get('notice').textContent, 'You can save up to five moments a day.');
  f.reject = 'desk-storage-low-space'; await f.event('moment-save'); assert.equal(f.elements.get('moment-text').disabled, false); assert.equal(f.elements.get('moment-text').value, 'Keep this'); assert.equal(f.elements.get('notice').textContent, 'Not enough disk space. Your changes have not been saved.');
});

test('low-space refusal preserves the unsaved moment and connected state in all three languages', async () => {
  const expected = { 'zh-CN': '磁盘空间不足，暂未保存。', 'zh-TW': '磁碟空間不足，暫未儲存。', en: 'Not enough disk space. Your changes have not been saved.' };
  const f = fixture(); await f.settle(); await f.event('shelf-memories'); await f.event('moment-add');
  f.elements.get('moment-text').value = '保留這段草稿 🙂 Keep this draft';
  for (const language of ['zh-CN', 'zh-TW', 'en']) {
    f.state.language = language; await f.poll(); f.reject = 'desk-storage-low-space'; await f.event('moment-save');
    assert.equal(f.elements.get('notice').textContent, expected[language]); assert.equal(f.elements.get('moment-text').value, '保留這段草稿 🙂 Keep this draft');
    assert.equal(f.elements.get('moment-text').disabled, false); assert.equal(f.elements.get('moment-editor-card').hidden, false); assert.equal(f.state.memories.today.moments.length, 0);
    assert.notEqual(f.elements.get('connection').dataset.disconnected, 'true');
  }
});

test('new fact labels and controls have complete Simplified, Traditional and English translations', () => {
  for (const language of ['zh-CN', 'zh-TW', 'en']) {
    i18n.setLanguage(language);
    for (const fact of [{ kind: 'moment' }, { kind: 'story', action: 'opened' }, { kind: 'story', action: 'favorite' }, { kind: 'interaction', action: 'click' }, { kind: 'interaction', action: 'drag' }]) {
      const label = factLabel(fact); assert.ok(label); if (language === 'en') assert.doesNotMatch(label, /\p{Script=Han}/u);
    }
    for (const key of ['今天的小事', '记一件小事', '写下这件小事', '编辑小事', '保存小事', '删除小事', '确认删除小事', '每天最多记五件小事。', '开启日常记录后，就能记下新的小事。', '这件小事已不存在，草稿仍保留。', '这一天已经成页，暂时不能新增小事。', '请填写 240 字以内的小事。']) assert.equal(typeof i18n.dictionaries[language][key], 'string', key);
  }
  assert.doesNotMatch(i18n.dictionaries.en['翻到了一篇霜境往事'], /finished|completed|read through/i);
});
