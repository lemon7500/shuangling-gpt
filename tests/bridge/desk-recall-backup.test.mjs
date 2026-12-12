import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, writeFile, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import fsPromises from 'node:fs/promises';
import fs from 'node:fs';
import { syncBuiltinESMExports } from 'node:module';
import { createDeskService, validateDeskBackup } from '../../src/desk/service.mjs';
import { DESK_BACKUP_SCHEMA, MAX_DESK_BACKUP_BYTES } from '../../src/desk/backup.mjs';
import { validRecallOptions } from '../../src/desk/recall.mjs';

async function fixture(t) {
  const dataDir = await mkdtemp(join(tmpdir(), 'shuangling-recall-'));
  let at = new Date(2026, 0, 1, 12).getTime(), service = await createDeskService({ dataDir, now: () => at, autoTick: false });
  t.after(() => service.close());
  return { dataDir, get service() { return service; }, now: () => at, advance: ms => { at += ms; },
    async reopen() { await service.close(); service = await createDeskService({ dataDir, now: () => at, autoTick: false }); return service; } };
}
const bytes = f => readFile(join(f.dataDir, 'desk.json'));
const clone = v => structuredClone(v);
async function diary(f) {
  const note = (await f.service.command({ type: 'note.create', text: 'Bought Bread 🍞', intent: 'continue' })).notes[0];
  await f.service.command({ type: 'memory.moment.create', text: '窗边的书签 / A quiet bookmark.' });
  f.advance(86400000); const view = await f.service.snapshot(); const date = view.memories.entries[0].date;
  for (const [language, text] of [['zh-CN', '我把今天的面包夹进了记忆里。🍞'], ['zh-TW', '我把今天的麵包夾進了記憶裡。🍞'], ['en', 'I kept a little memory of the bread. 🍞']]) {
    await f.service.command({ type: 'memory.edit', date, language, text });
  }
  await f.service.command({ type: 'memory.reply', date, text: '下次一起继续 / We can continue next time.' });
  return { note, date };
}

test('recall uses explicit bookmark links, language-aware text search and dates without guessing by shared text', async t => {
  const f = await fixture(t), { note, date } = await diary(f);
  const other = (await f.service.command({ type: 'note.create', text: note.text })).notes.find(n => n.id !== note.id);
  const result = await f.service.recall({ query: 'ＢＲＥＡＤ', language: 'en', date });
  assert.equal(result.entries.length, 1); assert.equal(result.notes.length, 1);
  assert.deepEqual(result.entries[0].relatedNoteIds, [note.id]); assert.deepEqual(result.notes[0].relatedDates, [date]);
  const related = await f.service.recall({ bookmarkId: note.id }); assert.equal(related.entries.length, 1); assert.equal(related.notes[0].id, note.id);
  const unlinked = await f.service.recall({ bookmarkId: other.id }); assert.deepEqual(unlinked.entries, []); assert.equal(unlinked.notes[0].id, other.id);
  assert.deepEqual(result.dates, [date]);
  const all = await f.service.recall({}); all.entries[0].body.en = 'mutated'; all.notes[0].text = 'mutated';
  assert.notEqual((await f.service.recall({})).entries[0].body.en, 'mutated');
  assert.notEqual((await f.service.recall({})).notes[0].text, 'mutated');
});

test('search, previews, exports and date navigation do not advance old pages or write across midnight', async t => {
  const f = await fixture(t); await f.service.command({ type: 'memory.moment.create', text: 'A small real moment.' });
  const before = await bytes(f), backup = await f.service.exportData(); f.advance(86400000);
  for (const language of ['zh-CN', 'zh-TW', 'en']) {
    assert.deepEqual((await f.service.recall({ language })).entries, []);
    await f.service.exportMarkdown({ language }); await f.service.previewRestore(backup);
  }
  await f.service.exportData(); assert.deepEqual(await bytes(f), before);
  assert.equal((await f.service.snapshot()).memories.entries.length, 1, 'normal daily advancement still works explicitly');
});

test('Markdown preserves user language, hand edits and complete quotations in each selected language', async t => {
  const f = await fixture(t), { date } = await diary(f);
  const expected = { 'zh-CN': '我把今天的面包夹进了记忆里。🍞', 'zh-TW': '我把今天的麵包夾進了記憶裡。🍞', en: 'I kept a little memory of the bread. 🍞' };
  for (const language of Object.keys(expected)) {
    const out = await f.service.exportMarkdown({ language, date });
    assert.equal(out.filename, `shuangling-journal-${date}-${language}.md`); assert.ok(out.markdown.includes(expected[language]));
    assert.ok(out.markdown.includes('Bought Bread 🍞')); assert.ok(out.markdown.includes('下次一起继续 / We can continue next time.'));
    assert.ok(!out.markdown.includes('\uFFFD'));
  }
  for (const invalid of [{ query: 'x'.repeat(241) }, { query: 'bad\nquery' }, { language: 'ja' }, { date: '2026-02-30' }, { bookmarkId: '../../secret' }, { path: 'C:/secret' }, { regex: '.*' }]) {
    assert.equal(validRecallOptions(invalid), false); await assert.rejects(f.service.recall(invalid), { reason: 'invalid-desk-recall' });
  }
});

test('backup validation preserves edited translations and recipes but rejects unknown metadata, malformed and oversized files', async t => {
  const f = await fixture(t); await diary(f); const backup = await f.service.exportData(), before = await bytes(f);
  assert.equal(backup.schema, DESK_BACKUP_SCHEMA); assert.deepEqual(Object.keys(backup).sort(), ['createdAt', 'desk', 'schema']);
  assert.deepEqual(Object.keys(backup.desk).sort(), ['focus', 'journal', 'memories', 'notes', 'notices', 'revision', 'schemaVersion']);
  assert.deepEqual(validateDeskBackup(JSON.stringify(backup), { at: f.now() }), backup);
  assert.equal(backup.desk.memories.entries[0].narrative.version, 3); assert.equal(Object.keys(backup.desk.memories.entries[0].edited).length, 3);
  for (const mutate of [b => { b.token = 'secret'; }, b => { b.desk.auth = 'secret'; }, b => { b.desk.notes[0].path = 'C:/secret'; }, b => { b.desk.memories.entries[0].facts[0].token = 'secret'; }, b => { b.desk.focus.remainingMs = -1; }]) {
    const bad = clone(backup); mutate(bad); assert.throws(() => validateDeskBackup(bad), { reason: 'invalid-desk-backup' });
  }
  assert.throws(() => validateDeskBackup('{bad'), { reason: 'invalid-desk-backup' });
  assert.throws(() => validateDeskBackup('x'.repeat(MAX_DESK_BACKUP_BYTES + 1)), { reason: 'desk-backup-too-large' });
  const old = await f.service.exportData(); old.desk.memories = { ...old.desk.memories, version: 1, entries: [], days: [], generatedDates: [], selectedDate: null };
  assert.equal(validateDeskBackup(old).desk.memories.version, 2, 'old v1 memory stores validate through existing migration');
  assert.deepEqual(await bytes(f), before);
});

test('restore requires confirmation, exact revision and unchanged preview before any backup or replacement', async t => {
  const f = await fixture(t), backup = await f.service.exportData(), preview = await f.service.previewRestore(backup);
  const before = await bytes(f);
  await assert.rejects(f.service.restoreData({ backup, expectedRevision: preview.revision, confirmed: false }), { reason: 'invalid-desk-restore' });
  await assert.rejects(f.service.restoreData({ backup, expectedRevision: preview.revision, confirmed: true, expectedDigest: '0'.repeat(64) }), { reason: 'desk-restore-preview-changed' });
  assert.deepEqual(await bytes(f), before); assert.equal((await readdir(f.dataDir)).some(n => n.startsWith('desk-before-restore-')), false);
  await f.service.command({ type: 'note.create', text: 'A new edit after the preview.' }); const edited = await bytes(f);
  await assert.rejects(f.service.restoreData({ backup, expectedRevision: preview.revision, confirmed: true }), { reason: 'desk-restore-conflict' });
  assert.deepEqual(await bytes(f), edited);
});

test('restore makes an original-byte backup and preserves diary hand edits, narrative choices and bookmarks through restart', async t => {
  const f = await fixture(t); await diary(f); const backup = await f.service.exportData();
  await f.service.command({ type: 'note.create', text: 'Current data to retain privately before replacement.' });
  const before = await bytes(f), preview = await f.service.previewRestore(backup);
  const result = await f.service.restoreData({ backup, expectedRevision: preview.revision, expectedDigest: preview.digest, confirmed: true });
  assert.equal(result.revision, preview.revision + 1); assert.equal(result.backupCreated, true);
  const names = (await readdir(f.dataDir)).filter(n => n.startsWith('desk-before-restore-')); assert.equal(names.length, 1);
  assert.deepEqual(await readFile(join(f.dataDir, names[0])), before);
  const restored = await f.service.exportData(); assert.deepEqual(restored.desk.notes, backup.desk.notes); assert.deepEqual(restored.desk.memories, backup.desk.memories);
  await f.reopen(); const reopened = await f.service.exportData();
  assert.deepEqual(reopened.desk.memories.entries, backup.desk.memories.entries); assert.deepEqual(reopened.desk.notes, backup.desk.notes);
});

test('running focus restores paused without replaying expired completion notices or generating historical pages', async t => {
  const f = await fixture(t); await f.service.command({ type: 'focus.start' }); f.advance(4000);
  const backup = await f.service.exportData(); assert.equal(backup.desk.focus.remainingMs, 25 * 60000 - 4000);
  const preview = await f.service.previewRestore(backup); assert.equal(preview.focus.status, 'paused');
  assert.ok(preview.warnings.includes('focus-paused-on-restore')); f.advance(3 * 86400000);
  const result = await f.service.restoreData({ backup, expectedRevision: preview.revision, confirmed: true });
  assert.equal(result.snapshot.focus.status, 'paused'); assert.equal(result.snapshot.focus.remainingMs, backup.desk.focus.remainingMs); assert.equal(result.snapshot.focus.endsAt, null);
  assert.deepEqual((await f.service.exportData()).desk.notices, []); assert.deepEqual((await f.service.exportData()).desk.memories.entries, []);
});

test('external file edits and a failed atomic replacement leave the original file and in-memory data intact', async t => {
  const f = await fixture(t), backup = await f.service.exportData(), preview = await f.service.previewRestore(backup);
  const raw = await bytes(f), outside = Buffer.concat([raw, Buffer.from(' ')]); await writeFile(join(f.dataDir, 'desk.json'), outside);
  await assert.rejects(f.service.restoreData({ backup, expectedRevision: preview.revision, confirmed: true }), { reason: 'desk-restore-source-changed' });
  assert.deepEqual(await bytes(f), outside); await writeFile(join(f.dataDir, 'desk.json'), raw);
  const current = await f.service.command({ type: 'note.create', text: 'Keep the current version if saving fails.' });
  const currentBytes = await bytes(f), nextPreview = await f.service.previewRestore(backup), originalRename = fsPromises.rename;
  let failedWrites = 0;
  fsPromises.rename = async (from, to) => {
    if (to === join(f.dataDir, 'desk.json')) { failedWrites++; throw Object.assign(new Error('simulated denied replacement'), { code: 'EACCES' }); }
    return originalRename(from, to);
  };
  syncBuiltinESMExports();
  try {
    await assert.rejects(f.service.restoreData({ backup, expectedRevision: nextPreview.revision, confirmed: true }), { reason: 'desk-storage-unavailable' });
  } finally { fsPromises.rename = originalRename; syncBuiltinESMExports(); }
  assert.equal(failedWrites, 1, 'the atomic replace, rather than the backup, failed');
  assert.deepEqual(await bytes(f), currentBytes); assert.deepEqual((await f.service.exportData()).desk.notes, current.notes);
  assert.equal((await f.service.exportData()).desk.revision, nextPreview.revision);
  const safetyFiles = (await readdir(f.dataDir)).filter(n => n.startsWith('desk-before-restore-')); assert.equal(safetyFiles.length, 1);
  assert.deepEqual(await readFile(join(f.dataDir, safetyFiles[0])), currentBytes);
});

test('the three-GiB safety stop rejects restore before creating a backup or altering any current file', async t => {
  const f = await fixture(t), backup = await f.service.exportData(), preview = await f.service.previewRestore(backup), before = await bytes(f);
  const original = fs.statfsSync;
  fs.statfsSync = () => ({ bavail: 3n * 1024n ** 3n, bsize: 1n }); syncBuiltinESMExports();
  try {
    await assert.rejects(f.service.restoreData({ backup, expectedRevision: preview.revision, confirmed: true }), { reason: 'desk-storage-low-space' });
  } finally { fs.statfsSync = original; syncBuiltinESMExports(); }
  assert.deepEqual(await bytes(f), before); assert.equal((await readdir(f.dataDir)).some(name => name.startsWith('desk-before-restore-')), false);
});
