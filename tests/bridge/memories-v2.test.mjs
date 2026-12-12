import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, writeFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { createHash, randomUUID } from 'node:crypto';
import fs from 'node:fs';
import promises from 'node:fs/promises';
import { syncBuiltinESMExports } from 'node:module';
import { createDeskService, validDeskCommand } from '../../src/desk/service.mjs';
import { createMemories, restoreMemories, applyMemoryCommand, advanceMemories, memoriesView,
  recordMemoryFocus, recordMemoryBookmark, recordMemoryTask, localMemoryDate } from '../../src/desk/memories.mjs';

const languages = ['zh-CN', 'zh-TW', 'en'];
const local = (y, m, d, hour = 12) => new Date(y, m - 1, d, hour).getTime();
async function fixture(t, start = local(2026, 12, 31)) {
  const dataDir = await mkdtemp(join(tmpdir(), 'shuangling-daily-v2-'));
  let at = start, service;
  const boot = async () => { service = await createDeskService({ dataDir, now: () => at, autoTick: false, detectSleep: false }); };
  await boot(); t.after(() => service.close());
  return { dataDir, get service() { return service; }, now: () => at, set(value) { at = value; },
    store: async () => JSON.parse(await readFile(join(dataDir, 'desk.json'), 'utf8')),
    async restart() { await service.close(); await boot(); } };
}

test('moments use the server date, stay separate from bookmarks and preserve all five across the new year', async t => {
  const f = await fixture(t), date = localMemoryDate(f.now()), saved = [];
  for (const value of ['买到了喜欢的面包', '找回旧书签', '🙂'.repeat(120), '一行繁體字', 'One small discovery']) {
    const view = await f.service.command({ type: 'memory.moment.create', text: ` ${value}`.slice(1) });
    saved.push(view.memories.today.moments.at(-1));
    assert.equal(view.memories.today.date, date);
    assert.equal(view.notes.length, 0, 'saving a moment must not create a bookmark');
  }
  const full = (await f.service.snapshot()).memories.today;
  assert.equal(full.canAdd, false); assert.equal(full.moments.length, 5);
  await assert.rejects(f.service.command({ type: 'memory.moment.create', text: 'sixth' }), { reason: 'memory-moments-limit' });
  assert.equal(validDeskCommand({ type: 'memory.moment.create', text: 'x', date }), false);
  for (const text of ['', ' ', 'x'.repeat(241), '\0', '🙂'.repeat(121)]) {
    assert.equal(validDeskCommand({ type: 'memory.moment.create', text }), false);
  }
  assert.equal(validDeskCommand({ type: 'memory.moment.delete', date, id: '-'.repeat(36) }), false);
  await f.restart(); assert.deepEqual((await f.service.snapshot()).memories.today.moments, saved);
  f.set(local(2027, 1, 1)); const view = await f.service.snapshot(), page = view.memories.entries[0];
  assert.equal(page.date, '2026-12-31'); assert.equal(page.facts.filter(fact => fact.kind === 'moment').length, 5);
  assert.deepEqual(page.facts.map(fact => fact.text), saved.map(moment => moment.text));
  assert.equal(view.memories.today.canAdd, true); assert.deepEqual(view.memories.today.moments, []);
  const stored = await f.store(); assert.equal(stored.memories.version, 2);
  assert.ok(stored.memories.entries[0].narrative);
  assert.deepEqual(stored.memories.days[0].moments, [], 'materialized user text is not duplicated in a hidden ledger');
  assert.deepEqual(stored.memories.days[0].activities, []);
});

test('pending moments remain editable with recording disabled, while collection and addition stop', async t => {
  const f = await fixture(t);
  const created = await f.service.command({ type: 'memory.moment.create', text: 'original' });
  const { date, moments: [{ id }] } = created.memories.today;
  await f.service.command({ type: 'memory.configure', enabled: false, reminders: false });
  let view = await f.service.command({ type: 'memory.moment.update', date, id, text: 'corrected' });
  assert.equal(view.memories.today.moments[0].text, 'corrected'); assert.equal(view.memories.today.canAdd, false);
  await assert.rejects(f.service.command({ type: 'memory.moment.create', text: 'not collected' }), { reason: 'memory-recording-disabled' });
  assert.equal(await f.service.recordInteraction({ id: 'while-off', kind: 'click', at: f.now() }), false);
  view = await f.service.command({ type: 'memory.moment.delete', date, id });
  assert.deepEqual(view.memories.today.moments, []);
  await assert.rejects(f.service.command({ type: 'memory.moment.update', date, id, text: 'gone' }), { reason: 'memory-moment-not-found' });
  await f.restart(); assert.deepEqual((await f.service.snapshot()).memories.today.moments, []);
});

test('generated moment edits and deletion reuse the recipe and redact quotes without overwriting a handwritten language', async t => {
  const f = await fixture(t);
  const created = await f.service.command({ type: 'memory.moment.create', text: 'A small real event' });
  const { date, moments: [{ id }] } = created.memories.today;
  f.set(local(2027, 1, 1)); let page = (await f.service.snapshot()).memories.entries[0];
  const recipe = (await f.store()).memories.entries[0].narrative;
  assert.ok(page.body['zh-CN'].includes('A small real event'));
  await f.service.command({ type: 'memory.edit', date, language: 'en', text: 'My own sentence. A small real event. Keep my ending.' });
  let view = await f.service.command({ type: 'memory.moment.update', date, id, text: 'The corrected event' });
  page = view.memories.entries[0];
  assert.equal(page.body.en, 'My own sentence. …. Keep my ending.');
  assert.ok(page.body['zh-CN'].includes('The corrected event'));
  assert.ok(page.body['zh-TW'].includes('The corrected event'));
  assert.equal(JSON.stringify(await f.store()).includes('A small real event'), false);
  assert.deepEqual((await f.store()).memories.entries[0].narrative, recipe);
  const stable = JSON.stringify(page); await f.restart();
  assert.equal(JSON.stringify((await f.service.snapshot()).memories.entries[0]), stable);
  view = await f.service.command({ type: 'memory.moment.delete', date, id });
  assert.deepEqual(view.memories.entries[0].facts, []);
  assert.equal(view.memories.entries[0].body.en, 'My own sentence. …. Keep my ending.');
  assert.equal(JSON.stringify(await f.store()).includes('The corrected event'), false);
  assert.equal(view.notes.length, 0);
});

test('story activity comes only from successful manual commands and click/drag receipts are merged without receipt data', async t => {
  const f = await fixture(t), initial = await f.service.snapshot(), story = initial.journal.entries[0].id;
  await f.service.snapshot(); await f.service.snapshot();
  assert.deepEqual((await f.store()).memories.days, [], 'rendering snapshots must not manufacture a reading event');
  await f.service.command({ type: 'story.position', id: story, position: 0.3 });
  assert.deepEqual((await f.store()).memories.days, []);
  await f.service.command({ type: 'story.select', id: story });
  await f.service.command({ type: 'story.select', id: story });
  await f.service.command({ type: 'story.favorite', id: story, favorite: true });
  await f.service.command({ type: 'story.favorite', id: story, favorite: true });
  assert.equal(await f.service.recordInteraction({ id: 'private-receipt-1', kind: 'click', at: f.now() }), true);
  assert.equal(await f.service.recordInteraction({ id: 'private-receipt-2', kind: 'click', at: f.now() }), false);
  assert.equal(await f.service.recordInteraction({ id: 'private-drag-1', kind: 'drag', at: f.now() }), true);
  assert.equal(await f.service.recordInteraction({ id: 'private-drag-1', kind: 'drag', at: f.now() }), false);
  for (const bad of [null, { id: 1, kind: 'click', at: f.now() }, { id: 'x', kind: 'hover', at: f.now() },
    { id: 'x', kind: 'click', at: f.now(), x: 50 }, { id: 'x', kind: 'drag', at: -1 }]) {
    await assert.rejects(f.service.recordInteraction(bad), { reason: 'invalid-memory-event' });
  }
  assert.equal(validDeskCommand({ type: 'memory.interaction', id: 'x', kind: 'click', at: f.now() }), false);
  let stored = await f.store(); assert.equal(stored.memories.days[0].activities.length, 4);
  assert.equal(JSON.stringify(stored).includes('private-receipt'), false);
  assert.equal(JSON.stringify(stored).includes('private-drag'), false);
  f.set(local(2027, 1, 1)); const page = (await f.service.snapshot()).memories.entries[0];
  assert.equal(page.facts.length, 4);
  assert.deepEqual(page.facts.filter(f => f.kind === 'interaction').map(f => f.action), ['click', 'drag']);
  await f.service.command({ type: 'story.favorite', id: story, favorite: true });
  assert.equal((await f.store()).memories.days.some(day => day.date === '2027-01-01'), false,
    'an already-favorited story must not create a new daily favorite');
  await f.service.command({ type: 'story.select', id: story });
  await f.service.command({ type: 'story.favorite', id: story, favorite: false });
  await f.service.command({ type: 'story.favorite', id: story, favorite: true });
  stored = await f.store();
  assert.equal(stored.memories.days.find(day => day.date === '2027-01-01').activities.length, 2);
});

test('interaction collection rejects pre-enable and future timestamps without backfilling disabled time', async t => {
  const f = await fixture(t), beginning = f.now();
  assert.equal(await f.service.recordInteraction({ id: 'old', kind: 'drag', at: beginning - 1 }), false);
  assert.equal(await f.service.recordInteraction({ id: 'future', kind: 'drag', at: beginning + 60001 }), false);
  await f.service.command({ type: 'memory.configure', enabled: false, reminders: true });
  f.set(beginning + 1000);
  await f.service.command({ type: 'story.select', id: (await f.service.snapshot()).journal.entries[0].id });
  await f.service.command({ type: 'memory.configure', enabled: true, reminders: true });
  assert.equal(await f.service.recordInteraction({ id: 'off-time', kind: 'drag', at: beginning }), false);
  assert.equal(await f.service.recordInteraction({ id: 'new', kind: 'drag', at: f.now() }), true);
  assert.equal((await f.store()).memories.days[0].activities.length, 1);
});

test('source capacity is twelve and never evicts one of the five deliberate moments', () => {
  const at = local(2026, 11, 1), memories = createMemories(at);
  for (let i = 0; i < 5; i++) applyMemoryCommand(memories, [], { type: 'memory.moment.create', text: `moment ${i}` }, at);
  for (let i = 0; i < 12; i++) recordMemoryBookmark(memories,
    { id: randomUUID(), text: `bookmark ${i}`, intent: 'remember', archived: false }, at);
  recordMemoryFocus(memories, 25, at); recordMemoryTask(memories, { id: 'task', at }, at);
  advanceMemories(memories, local(2026, 11, 2));
  assert.equal(memories.entries[0].facts.length, 12);
  assert.equal(memories.entries[0].facts.filter(fact => fact.kind === 'moment').length, 5);
  assert.equal(restoreMemories(memories, at).entries[0].facts.length, 12);
});

test('migration keeps exact legacy bytes once and does not rewrite any old page or independent data', async t => {
  const f = await fixture(t);
  await f.service.command({ type: 'note.create', text: 'legacy quoted bookmark', intent: 'remember' });
  await f.service.recordTask({ id: 'legacy-root', at: f.now() });
  f.set(local(2027, 1, 1)); await f.service.snapshot();
  await f.service.command({ type: 'memory.edit', date: '2026-12-31', language: 'en', text: 'An old handwritten page.' });
  await f.service.close(); const legacy = await f.store();
  legacy.memories.version = 1;
  for (const entry of legacy.memories.entries) delete entry.narrative;
  for (const day of legacy.memories.days) { delete day.moments; delete day.activities; }
  const original = Buffer.from(JSON.stringify(legacy, null, 2) + '\r\n');
  await writeFile(join(f.dataDir, 'desk.json'), original);
  await writeFile(join(f.dataDir, 'plugin-config.json'), '{"language":"zh-TW","position":"kept"}\n');
  await f.restart(); const migrated = await f.store();
  const backupName = `desk-before-memories-v2-${createHash('sha256').update(original).digest('hex').slice(0, 16)}.json`;
  assert.deepEqual(await readFile(join(f.dataDir, backupName)), original);
  assert.deepEqual(migrated.memories.entries, legacy.memories.entries);
  for (const key of ['selectedDate', 'since', 'enabledSince', 'enabled', 'reminders', 'generatedDates', 'claimedDates', 'dismissed']) {
    assert.deepEqual(migrated.memories[key], legacy.memories[key]);
  }
  assert.deepEqual(migrated.notes, legacy.notes); assert.deepEqual(migrated.focus, legacy.focus); assert.deepEqual(migrated.journal, legacy.journal);
  assert.equal(await readFile(join(f.dataDir, 'plugin-config.json'), 'utf8'), '{"language":"zh-TW","position":"kept"}\n');
  assert.equal(migrated.memories.version, 2);
  await f.restart(); assert.deepEqual((await readdir(f.dataDir)).filter(name => name.startsWith('desk-before-memories-v2-')), [backupName]);
});

test('v2 bookmark corrections update linked automatic sources while legacy pages and unrelated hand edits stay historical', async t => {
  const f = await fixture(t);
  const created = await f.service.command({ type: 'note.create', text: 'old source phrase', intent: 'remember' });
  const id = created.notes[0].id;
  f.set(local(2027, 1, 1)); await f.service.snapshot();
  await f.service.command({ type: 'memory.edit', date: '2026-12-31', language: 'en', text: 'Independent line. old source phrase. End.' });
  const oldRecipe = (await f.store()).memories.entries[0].narrative;
  let view = await f.service.command({ type: 'note.update', id, text: 'corrected source phrase' });
  assert.equal(view.memories.entries[0].facts[0].text, 'corrected source phrase');
  assert.ok(view.memories.entries[0].body['zh-CN'].includes('corrected source phrase'));
  assert.equal(view.memories.entries[0].body.en, 'Independent line. …. End.');
  assert.deepEqual((await f.store()).memories.entries[0].narrative, oldRecipe);
  await f.service.close(); const state = await f.store();
  delete state.memories.entries[0].narrative;
  await writeFile(join(f.dataDir, 'desk.json'), JSON.stringify(state));
  await f.restart(); const legacyPage = (await f.service.snapshot()).memories.entries[0];
  view = await f.service.command({ type: 'note.update', id, text: 'another edit' });
  assert.deepEqual(view.memories.entries[0], legacyPage, 'old pages preserve their historical bookmark snapshot');
});

test('malformed moments, hidden receipt fields and unknown recipes fail closed without resetting the store', async t => {
  const f = await fixture(t);
  await f.service.command({ type: 'memory.moment.create', text: 'preserved' });
  const valid = await f.store();
  for (const change of [
    memories => { memories.version = 99; },
    memories => { memories.days[0].moments[0].id = '-'.repeat(36); },
    memories => { memories.days[0].moments[0].conversation = 'must not be copied'; },
    memories => { memories.days[0].moments.push(...Array(5).fill(memories.days[0].moments[0])); },
    memories => { memories.days[0].activities = [{ id: 'interaction:click', kind: 'interaction', action: 'click', x: 1 }]; },
  ]) {
    const broken = structuredClone(valid.memories); change(broken);
    assert.throws(() => restoreMemories(broken, f.now()), { reason: 'desk-storage-invalid' });
  }
  f.set(local(2027, 1, 1)); await f.service.snapshot(); await f.service.close();
  const broken = await f.store(); broken.memories.entries[0].narrative.privateText = 'forbidden';
  const original = JSON.stringify(broken); await writeFile(join(f.dataDir, 'desk.json'), original);
  await assert.rejects(createDeskService({ dataDir: f.dataDir, now: f.now, autoTick: false }), { reason: 'desk-storage-invalid' });
  assert.equal(await readFile(join(f.dataDir, 'desk.json'), 'utf8'), original);
  assert.deepEqual((await readdir(f.dataDir)).filter(name => name.startsWith('desk-before-memories-v2-')), []);
});

test('a failed save does not publish an optimistic moment or change existing bookmarks', async t => {
  const f = await fixture(t), file = join(f.dataDir, 'desk.json');
  const { rename, mkdir } = await import('node:fs/promises');
  const view = await f.service.command({ type: 'note.create', text: 'existing private bookmark' });
  const before = view.notes;
  await rename(file, `${file}.saved`); await mkdir(file);
  await assert.rejects(f.service.command({ type: 'memory.moment.create', text: 'must roll back' }), { reason: 'desk-storage-unavailable' });
  const after = await f.service.snapshot();
  assert.deepEqual(after.memories.today.moments, []); assert.deepEqual(after.notes, before);
});

test('full history blocks new moments but allows correcting and deleting a stored moment', () => {
  const at = local(2026, 1, 1), memories = createMemories(at);
  applyMemoryCommand(memories, [], { type: 'memory.moment.create', text: 'first event' }, at);
  const moment = memories.days[0].moments[0];
  for (let i = 0; i < 365; i++) {
    const current = new Date(2026, 0, 1 + i, 12).getTime();
    recordMemoryTask(memories, { id: `round:${i}`, at: current }, current);
    advanceMemories(memories, new Date(2026, 0, 2 + i, 12).getTime());
  }
  assert.equal(memories.entries.length, 365);
  assert.equal(memoriesView(memories, [], at).today.canAdd, false);
  assert.throws(() => applyMemoryCommand(memories, [], { type: 'memory.moment.create', text: 'overflow' }, at), { reason: 'memory-limit-reached' });
  applyMemoryCommand(memories, [], { type: 'memory.moment.update', date: '2026-01-01', id: moment.id, text: 'corrected first event' }, at);
  assert.equal(memories.entries[0].facts.find(fact => fact.kind === 'moment').text, 'corrected first event');
  applyMemoryCommand(memories, [], { type: 'memory.moment.delete', date: '2026-01-01', id: moment.id }, at);
  assert.equal(memories.entries[0].facts.some(fact => fact.kind === 'moment'), false);
});

test('migration stops at the three-GiB line and a failed backup never overwrites the old source', async t => {
  const f = await fixture(t); await f.service.close();
  const saved = await f.store(); delete saved.memories;
  const original = Buffer.from(JSON.stringify(saved, null, 2) + '\n');
  await writeFile(join(f.dataDir, 'desk.json'), original);
  const actualStatfs = fs.statfsSync;
  try {
    fs.statfsSync = () => ({ bavail: 3n * 1024n ** 3n, bsize: 1n }); syncBuiltinESMExports();
    await assert.rejects(createDeskService({ dataDir: f.dataDir, now: f.now, autoTick: false }), { reason: 'desk-storage-low-space' });
    assert.deepEqual(await readFile(join(f.dataDir, 'desk.json')), original);
    assert.deepEqual((await readdir(f.dataDir)).filter(name => name.startsWith('desk-before-memories-v2-')), []);
  } finally { fs.statfsSync = actualStatfs; syncBuiltinESMExports(); }
  const hash = createHash('sha256').update(original).digest('hex').slice(0, 16);
  const backup = join(f.dataDir, `desk-before-memories-v2-${hash}.json`);
  await writeFile(backup, 'an incomplete or unrelated earlier backup');
  await assert.rejects(createDeskService({ dataDir: f.dataDir, now: f.now, autoTick: false }), { reason: 'desk-migration-backup-invalid' });
  assert.deepEqual(await readFile(join(f.dataDir, 'desk.json')), original);
  assert.equal(await readFile(backup, 'utf8'), 'an incomplete or unrelated earlier backup');
});

test('a pre-memory store is backed up before first v2 persist while old note and journal fields remain unchanged', async t => {
  const f = await fixture(t);
  await f.service.command({ type: 'note.create', text: 'older bookmark, still private' });
  await f.service.close(); const old = await f.store(); delete old.memories;
  const original = Buffer.from(JSON.stringify(old)); await writeFile(join(f.dataDir, 'desk.json'), original);
  await f.restart(); const current = await f.store();
  assert.equal(current.memories.version, 2); assert.deepEqual(current.notes, old.notes); assert.deepEqual(current.journal, old.journal);
  const backups = (await readdir(f.dataDir)).filter(name => name.startsWith('desk-before-memories-v2-'));
  assert.equal(backups.length, 1); assert.deepEqual(await readFile(join(f.dataDir, backups[0])), original);
});

for (const failure of ['open', 'readFile']) test(`backup ${failure} ENOENT never resets an already-restored old store`, async t => {
  const f = await fixture(t);
  await f.service.command({ type: 'note.create', text: 'This bookmark must survive a backup failure.' });
  await f.service.close(); const saved = await f.store(); saved.memories.version = 1;
  const original = Buffer.from(JSON.stringify(saved)); await writeFile(join(f.dataDir, 'desk.json'), original);
  const hash = createHash('sha256').update(original).digest('hex').slice(0, 16);
  const backup = join(f.dataDir, `desk-before-memories-v2-${hash}.json`);
  if (failure === 'readFile') await writeFile(backup, original);
  const actual = promises[failure];
  try {
    promises[failure] = async function(file, ...args) {
      if (file === backup) throw Object.assign(new Error('simulated missing migration backup'), { code: 'ENOENT' });
      return actual.call(this, file, ...args);
    };
    syncBuiltinESMExports();
    await assert.rejects(createDeskService({ dataDir: f.dataDir, now: f.now, autoTick: false }),
      cause => cause.reason === 'desk-storage-unavailable' && cause.cause.code === 'ENOENT');
    assert.deepEqual(await readFile(join(f.dataDir, 'desk.json')), original);
  } finally { promises[failure] = actual; syncBuiltinESMExports(); }
  await f.restart(); assert.deepEqual((await f.service.snapshot()).notes.map(note => note.text), ['This bookmark must survive a backup failure.']);
});

test('fourteen simulated days keep event-based pages distinct, three-language sources aligned and restart selections stable', async t => {
  const f = await fixture(t, local(2026, 12, 25)), contents = [];
  for (let offset = 0; offset < 14; offset++) {
    const at = new Date(2026, 11, 25 + offset, 12).getTime(); f.set(at);
    const source = `生活片段 ${offset} / shared event ${offset} 🙂`;
    await f.service.command({ type: 'memory.moment.create', text: source });
    await f.service.recordTask({ id: `root:${offset}`, at });
    f.set(new Date(2026, 11, 26 + offset, 12).getTime());
    const view = await f.service.snapshot(), page = view.memories.entries.at(-1);
    assert.equal(page.date, localMemoryDate(at));
    assert.equal(page.facts.filter(fact => fact.kind === 'round')[0].count, 1);
    for (const language of languages) {
      assert.ok(page.body[language].includes(source), `${language} must use the same deliberate source`);
      assert.ok(page.body[language].length <= 1000); assert.equal(page.body[language].includes('\ufffd'), false);
    }
    contents.push(page.body['zh-CN']);
    await f.service.command({ type: 'memory.select', date: page.date });
    const before = (await f.service.snapshot()).memories;
    await f.restart(); const after = (await f.service.snapshot()).memories;
    assert.deepEqual(after.entries, before.entries); assert.equal(after.selectedDate, before.selectedDate);
  }
  assert.equal(new Set(contents).size, 14);
  assert.equal((await f.service.snapshot()).memories.entries.length, 14);
});
