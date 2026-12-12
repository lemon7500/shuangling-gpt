import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, writeFile } from 'node:fs/promises';
import promises from 'node:fs/promises';
import { syncBuiltinESMExports } from 'node:module';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { randomUUID } from 'node:crypto';
import { createDeskService } from '../../src/desk/service.mjs';
import { composeDailyNarrative as composeV2 } from '../../src/desk/daily-narrative-v2.mjs';
import { validNarrativeRecipe } from '../../src/desk/daily-narrative.mjs';
import { localMemoryDate } from '../../src/desk/memories.mjs';

const languages = ['zh-CN', 'zh-TW', 'en'];
const local = (year, month, day) => new Date(year, month - 1, day, 12).getTime();
const translate = values => Object.fromEntries(languages.map((language, index) => [language, values[index]]));

async function fixture(t, beginning = local(2027, 1, 3)) {
  const dataDir = await mkdtemp(join(tmpdir(), 'shuangling-editorial-v3-'));
  let at = beginning, service;
  const boot = async () => { service = await createDeskService({ dataDir, now: () => at, autoTick: false, detectSleep: false }); };
  await boot();
  t.after(() => service.close());
  return {
    dataDir, get service() { return service; }, now: () => at, set(value) { at = value; },
    store: async () => JSON.parse(await readFile(join(dataDir, 'desk.json'), 'utf8')),
    async restart() { await service.close(); await boot(); },
  };
}

async function makePage(f, text = '今天买到了喜欢的面包') {
  const created = await f.service.command({ type: 'memory.moment.create', text });
  const { date, moments } = created.memories.today, id = moments.at(-1).id;
  const current = new Date(f.now()); current.setDate(current.getDate() + 1); f.set(current.getTime());
  const page = (await f.service.snapshot()).memories.entries.find(entry => entry.date === date);
  return { date, id, page };
}

test('existing legacy and v2 pages retain all text, edits and metadata; only the next page adopts v3', async t => {
  const f = await fixture(t);
  await f.service.command({ type: 'note.create', text: 'Independent saved bookmark', intent: 'none' });
  const oldState = await f.store(); await f.service.close();
  const firstId = randomUUID(), secondId = randomUUID();
  const legacy = {
    date: '2026-12-30',
    title: translate(['舊頁的原題目', '舊頁的原題目', 'The original older title']),
    body: translate(['旧页原文，已经手动调整。', '舊頁原文，已經手動調整。', 'An older page, already edited by hand.']),
    reply: 'Old reply stays exactly as typed.', read: true,
    facts: [{ id: `note:${firstId}`, kind: 'bookmark', noteId: firstId, text: 'Legacy source', action: 'saved' }],
    updatedAt: local(2026, 12, 30), edited: { 'zh-CN': true, 'zh-TW': true, en: true },
  };
  const v2Fact = { id: `note:${secondId}`, kind: 'bookmark', noteId: secondId, text: 'The old v2 source', action: 'saved' };
  const generatedV2 = composeV2({ date: '2026-12-31', facts: [v2Fact] });
  const olderV2 = {
    date: '2026-12-31', ...generatedV2, facts: [v2Fact],
    reply: '仍然保留的补一句。', read: false, updatedAt: local(2026, 12, 31), edited: { en: true },
  };
  olderV2.body.en = 'A hand-written English ending, with no source quotation.';
  oldState.memories.entries = [legacy, olderV2];
  oldState.memories.generatedDates = [legacy.date, olderV2.date];
  oldState.memories.selectedDate = legacy.date;
  await writeFile(join(f.dataDir, 'desk.json'), JSON.stringify(oldState));
  const independentSettings = '{"language":"zh-TW","usageChat":"keep-the-current-selection"}\n';
  await writeFile(join(f.dataDir, 'plugin-config.json'), independentSettings);
  await f.restart();
  assert.deepEqual((await f.store()).memories.entries, [legacy, olderV2]);
  const before = await f.store();
  const { date } = await makePage(f, '新日记采用新的写法，旧页保持原样。');
  const after = await f.store(), added = after.memories.entries.find(entry => entry.date === date);
  assert.equal(after.memories.version, 2, 'recipe revision does not require a storage migration');
  assert.equal(added.narrative.version, 3);
  assert.equal(validNarrativeRecipe(added.narrative), true);
  assert.deepEqual(after.memories.entries.slice(0, 2), [legacy, olderV2]);
  for (const language of languages) assert.ok(added.body[language].length > 0 && added.body[language].length <= 1000);
  for (const key of ['notes', 'journal', 'focus']) assert.deepEqual(after[key], before[key]);
  assert.equal(await readFile(join(f.dataDir, 'plugin-config.json'), 'utf8'), independentSettings);
  const stable = structuredClone(after.memories.entries);
  await f.restart();
  for (const language of languages) {
    assert.deepEqual((await f.service.snapshot()).memories.entries.map(entry => entry.body[language]), stable.map(entry => entry.body[language]));
  }
  assert.deepEqual((await f.store()).memories.entries, stable);
});

test('a v3 moment correction preserves every handwritten language and redacts only its literal quotation', async t => {
  const f = await fixture(t);
  const original = '主动留下的原话🙂', corrected = '这才是正确的小事🌷';
  const { date, id } = await makePage(f, original);
  const recipe = structuredClone((await f.store()).memories.entries[0].narrative);
  assert.equal(recipe.version, 3);
  const handwritten = translate([
    `这是我自己写的开头。${original}。保留结尾。`,
    `這是我自己寫的開頭。${original}。保留結尾。`,
    `My own beginning. ${original}. Keep this ending.`,
  ]);
  for (const language of languages) await f.service.command({ type: 'memory.edit', date, language, text: handwritten[language] });
  let view = await f.service.command({ type: 'memory.moment.update', date, id, text: corrected });
  let page = view.memories.entries.find(entry => entry.date === date);
  for (const language of languages) assert.equal(page.body[language], handwritten[language].replaceAll(original, '…'));
  assert.deepEqual((await f.store()).memories.entries[0].narrative, recipe);
  assert.ok(!JSON.stringify(await f.store()).includes(original), 'source text is not copied into metadata');
  const preserved = structuredClone(page.body);
  view = await f.service.command({ type: 'memory.moment.delete', date, id });
  page = view.memories.entries.find(entry => entry.date === date);
  assert.deepEqual(page.body, preserved);
  assert.deepEqual(page.facts, []);
  assert.ok(!JSON.stringify(await f.store()).includes(corrected));
  await f.restart();
  assert.deepEqual((await f.service.snapshot()).memories.entries.find(entry => entry.date === date).body, preserved);
});

test('automatic v3 paragraphs follow changed sources while unselected moments leave prose and title stable', async t => {
  const f = await fixture(t), texts = Array.from({ length: 5 }, (_, index) => `这是主动保存的第${index + 1}件小事。`);
  for (const text of texts) await f.service.command({ type: 'memory.moment.create', text });
  const date = localMemoryDate(f.now());
  f.set(local(2027, 1, 4));
  await f.service.snapshot();
  const stored = (await f.store()).memories.entries[0];
  assert.equal(stored.narrative.version, 3);
  const selectedIds = new Set(stored.narrative.paragraphs.flatMap(paragraph => paragraph.sourceIds));
  const unselected = stored.facts.find(fact => fact.kind === 'moment' && !selectedIds.has(fact.id));
  assert.ok(unselected, 'one or two selected facts do not consume all five saved moments');
  let page = (await f.service.command({ type: 'memory.moment.update', date, id: unselected.momentId, text: '只修改片段区里没有入选正文的一件事。' })).memories.entries[0];
  assert.deepEqual(page.body, stored.body);
  assert.deepEqual(page.title, stored.title);
  const primary = stored.facts.find(fact => fact.kind === 'moment' && selectedIds.has(fact.id));
  assert.ok(primary);
  const before = structuredClone(page);
  page = (await f.service.command({ type: 'memory.moment.update', date, id: primary.momentId, text: '更新后的主动小事，仍然不涉及其他来源。' })).memories.entries[0];
  for (const language of languages) {
    assert.ok(!page.body[language].includes(primary.text));
    assert.ok(page.body[language].includes('更新后的主动小事，仍然不涉及其他来源。'));
    const oldParagraphs = before.body[language].split('\n\n'), newParagraphs = page.body[language].split('\n\n');
    stored.narrative.paragraphs.forEach((paragraph, index) => {
      if (!paragraph.sourceIds.includes(primary.id)) assert.equal(newParagraphs[index], oldParagraphs[index]);
    });
  }
  assert.deepEqual((await f.store()).memories.entries[0].narrative, stored.narrative);
  page = (await f.service.command({ type: 'memory.moment.delete', date, id: unselected.momentId })).memories.entries[0];
  const snapshot = structuredClone(page);
  await f.restart();
  assert.deepEqual((await f.service.snapshot()).memories.entries[0], snapshot);
});

test('v3 bookmarks and responses stay linked through correction, deletion and a restart', async t => {
  const f = await fixture(t), firstDate = localMemoryDate(f.now());
  const created = await f.service.command({ type: 'note.create', text: '给旧照片整理一个文件夹', intent: 'continue' });
  const noteId = created.notes[0].id;
  f.set(local(2027, 1, 4));
  let view = await f.service.snapshot();
  assert.equal((await f.store()).memories.entries[0].narrative.version, 3);
  const firstRecipe = structuredClone((await f.store()).memories.entries[0].narrative);
  await f.service.command({ type: 'memory.edit', date: firstDate, language: 'en', text: 'My own beginning. 给旧照片整理一个文件夹. My own ending.' });
  await f.service.command({ type: 'memory.reply', date: firstDate, text: '先整理了十张，剩下的周末再看' });
  f.set(local(2027, 1, 5));
  view = await f.service.snapshot();
  const responseDate = '2027-01-04';
  let response = view.memories.entries.find(entry => entry.date === responseDate);
  assert.ok(response.facts.some(fact => fact.kind === 'reply' && fact.sourceDate === firstDate));
  for (const language of languages) assert.ok(response.body[language].includes('先整理了十张，剩下的周末再看'));
  await f.service.command({ type: 'memory.edit', date: responseDate, language: 'zh-TW', text: '自己的開頭。先整理了十张，剩下的周末再看。自己的結尾。' });
  view = await f.service.command({ type: 'memory.reply', date: firstDate, text: '又整理了两张，周末的安排先保留' });
  response = view.memories.entries.find(entry => entry.date === responseDate);
  assert.equal(response.body['zh-TW'], '自己的開頭。…。自己的結尾。');
  assert.ok(response.body['zh-CN'].includes('又整理了两张，周末的安排先保留'));
  assert.ok(response.body.en.includes('又整理了两张，周末的安排先保留'));
  const responseRecipe = structuredClone((await f.store()).memories.entries.find(entry => entry.date === responseDate).narrative);
  view = await f.service.command({ type: 'note.update', id: noteId, text: '把旧照片整理到一个文件夹' });
  const first = view.memories.entries.find(entry => entry.date === firstDate);
  assert.equal(first.body.en, 'My own beginning. …. My own ending.');
  for (const language of ['zh-CN', 'zh-TW']) assert.ok(first.body[language].includes('把旧照片整理到一个文件夹'));
  assert.deepEqual((await f.store()).memories.entries.find(entry => entry.date === firstDate).narrative, firstRecipe);
  view = await f.service.command({ type: 'memory.reply', date: firstDate, text: '' });
  response = view.memories.entries.find(entry => entry.date === responseDate);
  assert.equal(response.facts.some(fact => fact.kind === 'reply'), false);
  assert.equal(response.body['zh-TW'], '自己的開頭。…。自己的結尾。');
  assert.deepEqual((await f.store()).memories.entries.find(entry => entry.date === responseDate).narrative, responseRecipe);
  view = await f.service.command({ type: 'note.delete', id: noteId });
  assert.equal(view.notes.length, 0);
  for (const entry of view.memories.entries) assert.equal(entry.facts.some(fact => fact.noteId === noteId), false);
  assert.ok(!JSON.stringify(await f.store()).includes('把旧照片整理到一个文件夹'));
  const stable = structuredClone(view.memories.entries);
  await f.restart();
  assert.deepEqual((await f.service.snapshot()).memories.entries, stable);
});

test('disabled recording does not generate a pending v3 page or collect new interactions across restart', async t => {
  const f = await fixture(t);
  await f.service.command({ type: 'memory.moment.create', text: 'A deliberately saved event before pausing.' });
  const before = (await f.service.snapshot()).memories.today.moments;
  await f.service.command({ type: 'memory.configure', enabled: false, reminders: false });
  f.set(local(2027, 1, 4));
  let view = await f.service.snapshot();
  assert.deepEqual(view.memories.entries, []);
  assert.equal(view.memories.prompt, null);
  assert.equal(await f.service.recordInteraction({ id: 'confirmed-but-paused', kind: 'drag', at: f.now() }), false);
  await assert.rejects(f.service.command({ type: 'memory.moment.create', text: 'not collected while off' }), { reason: 'memory-recording-disabled' });
  await f.restart();
  view = await f.service.snapshot();
  assert.deepEqual(view.memories.entries, []);
  assert.deepEqual((await f.store()).memories.days[0].moments, before);
  assert.equal(view.memories.enabled, false);
  assert.equal(view.memories.reminders, false);
});

test('failed v3 materialisation does not publish an optimistic page and retries exactly once after storage recovers', async t => {
  const f = await fixture(t);
  await f.service.command({ type: 'memory.moment.create', text: 'A real saved event must survive a failed write.' });
  const file = join(f.dataDir, 'desk.json'), beforeBytes = await readFile(file);
  f.set(local(2027, 1, 4));
  const originalRename = promises.rename;
  try {
    promises.rename = async (...args) => {
      if (resolve(args[1]) === resolve(file)) throw Object.assign(new Error('isolated acceptance save failure'), { code: 'EACCES' });
      return originalRename(...args);
    };
    syncBuiltinESMExports();
    await assert.rejects(f.service.snapshot(), { reason: 'desk-storage-unavailable' });
    assert.deepEqual(await readFile(file), beforeBytes);
  } finally {
    promises.rename = originalRename;
    syncBuiltinESMExports();
  }
  let view = await f.service.snapshot(), stored = await f.store();
  assert.equal(view.memories.entries.length, 1);
  assert.equal(stored.memories.entries.length, 1);
  assert.equal(stored.memories.entries[0].narrative.version, 3);
  assert.deepEqual(stored.memories.days[0].moments, []);
  const stable = structuredClone(stored.memories.entries);
  await f.service.snapshot(); await f.restart();
  view = await f.service.snapshot(); stored = await f.store();
  assert.deepEqual(stored.memories.entries, stable);
  assert.deepEqual(view.memories.entries[0].body, stable[0].body);
});

test('v3 recipes contain only bounded selectors and source references, with no hidden copy of source or generated prose', async t => {
  const f = await fixture(t), literal = '只保存在来源里的唯一原话👩‍👩‍👧‍👧';
  const { page } = await makePage(f, literal), entry = (await f.store()).memories.entries[0];
  assert.equal(entry.narrative.version, 3);
  assert.equal(validNarrativeRecipe(entry.narrative), true);
  const metadata = JSON.stringify(entry.narrative);
  assert.equal(metadata.includes(literal), false);
  for (const language of languages) {
    assert.equal(metadata.includes(page.body[language]), false);
    assert.equal(metadata.includes(page.title[language]), false);
    assert.ok(page.body[language].includes(literal));
    assert.ok(!page.body[language].includes('\uFFFD'));
    assert.ok(page.body[language].isWellFormed());
  }
  const invalid = structuredClone(entry.narrative); invalid.hiddenBody = page.body;
  assert.equal(validNarrativeRecipe(invalid), false);
});

test('fourteen cross-year days follow different deliberate moments with identical counters and retain all languages through restarts', async t => {
  const f = await fixture(t, local(2026, 12, 25));
  const moments = [
    '今天买到了喜欢的面包。',
    '把一直想看的书借回来了。',
    '找到了以前留在书里的明信片。',
    '今天尝试了新的折纸方法。',
    '换了一张自己画的壁纸。',
    '给旧照片里的文件夹重新取了名字。',
    '听到一首很想留着下次再听的歌。',
    '给朋友回了一封拖了很久的信。',
    '试着给自己的小画添了一片叶子。',
    '今天想把字慢慢写清楚一些。',
    '把走到一半的拼图重新摆好了。',
    '给收藏的车票找到了一个信封。',
    '今天留下一句 English 和一句繁體字。',
    '想把这个小发现留给明天的自己🌷。',
  ];
  let firstStoryId;
  const completePages = [];
  for (let index = 0; index < moments.length; index++) {
    f.set(new Date(2026, 11, 25 + index, 12).getTime());
    const date = localMemoryDate(f.now());
    await f.service.command({ type: 'memory.moment.create', text: moments[index] });
    for (let turn = 0; turn < 4; turn++) assert.equal(await f.service.recordTask({ id: `qa-root-${date}-${turn}`, at: f.now() }), true);
    if (index % 3 === 0) {
      const stories = (await f.service.snapshot()).journal.entries;
      firstStoryId = stories[index % stories.length].id;
      await f.service.command({ type: 'story.select', id: firstStoryId });
    }
    if (index % 4 === 0) await f.service.command({ type: 'note.create', text: `第${index + 1}天主动保存的续做书签`, intent: 'remember' });
    await f.service.command({ type: 'focus.start' });
    f.set(f.now() + 25 * 60_000);
    assert.equal((await f.service.snapshot()).focus.status, 'completed');
    f.set(new Date(2026, 11, 26 + index, 12).getTime());
    let view = await f.service.snapshot();
    const entry = (await f.store()).memories.entries.find(entry => entry.date === date);
    assert.equal(entry.narrative.version, 3);
    assert.equal(validNarrativeRecipe(entry.narrative), true);
    assert.equal(entry.facts.find(fact => fact.kind === 'round').count, 4);
    assert.deepEqual(entry.facts.find(fact => fact.kind === 'focus'), { id: `focus:${date}`, kind: 'focus', count: 1, minutes: 25 });
    for (const language of languages) {
      assert.ok(entry.body[language].includes(moments[index]));
      assert.ok(entry.body[language].length > 0 && entry.body[language].length <= 1000);
      assert.ok(entry.body[language].isWellFormed());
    }
    completePages.push(structuredClone(entry));
    assert.deepEqual((await f.store()).memories.entries, completePages);
    await f.restart();
    for (const language of languages) {
      view = await f.service.snapshot();
      assert.deepEqual(view.memories.entries.map(page => page.body[language]), completePages.map(page => page.body[language]));
    }
    assert.deepEqual((await f.store()).memories.entries, completePages, 'reading languages and restarting never select a new recipe');
  }
  assert.equal(completePages.length, 14);
  assert.equal(completePages[0].date, '2026-12-25');
  assert.equal(completePages.at(-1).date, '2027-01-07');
  assert.equal(new Set(completePages.map(page => page.body['zh-CN'])).size, 14);
  assert.equal(new Set(completePages.map(page => page.title['zh-CN'])).size, 14);
});
