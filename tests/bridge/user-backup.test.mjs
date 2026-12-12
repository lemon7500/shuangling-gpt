import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import fs from 'node:fs';
import fsPromises from 'node:fs/promises';
import { syncBuiltinESMExports } from 'node:module';
import { createDeskService } from '../../src/desk/service.mjs';
import { createUserBackupService, validateUserBackup, USER_BACKUP_SCHEMA, MAX_USER_BACKUP_BYTES } from '../../src/desk/user-backup.mjs';
import { normalizeActionPreferences } from '../../src/lifecycle/action-preferences.mjs';

async function fixture(t, options = {}) {
  const dataDir = await mkdtemp(join(tmpdir(), 'shuangling-user-backup-'));
  let at = new Date(2026, 0, 1, 12).getTime(), usage = Object.hasOwn(options, 'usage') ? options.usage : 'current-chat';
  let preferences = { language: 'zh-CN', companionName: '霜铃', ambientEnabled: true, ambientFrequency: 'normal', actionPreferences: normalizeActionPreferences(),
    autoLaunch: true, token: 'private-auth-value', lifecycle: { private: true }, appearance: { size: 367 } };
  const calls = { preferences: 0, usage: 0 }, faults = { preferences: null, usage: null, available: null };
  const desk = await createDeskService({ dataDir, now: () => at, autoTick: false }); t.after(() => desk.close());
  const service = createUserBackupService({ desk, dataDir, now: () => at,
    getPreferences: async () => structuredClone(preferences), getUsageThreadId: async () => usage,
    setPreferences: async input => { calls.preferences++; if (faults.preferences) await faults.preferences(input); preferences = { ...preferences, ...structuredClone(input) }; },
    setUsageThreadId: async input => { calls.usage++; if (faults.usage) await faults.usage(input); usage = input; },
    canRestoreUsage: async id => { if (faults.available) return faults.available(id); return id === 'available-chat' || id === 'current-chat'; } });
  return { dataDir, desk, service, calls, faults, advance: ms => { at += ms; },
    preferences: () => structuredClone(preferences), usage: () => usage,
    changePreferences: patch => { preferences = { ...preferences, ...patch }; }, changeUsage: value => { usage = value; } };
}
const deskBytes = f => readFile(join(f.dataDir, 'desk.json'));
const backups = async f => { try { return await readdir(join(f.dataDir, 'backups')); } catch (e) { if (e.code === 'ENOENT') return []; throw e; } };
async function candidate(f) {
  const value = await f.service.exportBackup(); value.preferences.language = 'en'; value.preferences.companionName = 'Frost Bell';
  value.preferences.actionPreferences.ambient.reading = 'prefer'; value.usageThreadId = 'available-chat'; return value;
}

async function diary(f) {
  await f.desk.command({ type: 'note.create', text: '留下的书签 / A bookmark to keep.', intent: 'continue' });
  await f.desk.command({ type: 'memory.moment.create', text: '今天买到了喜欢的面包。🍞' });
  f.advance(86400000);
  const date = (await f.desk.snapshot()).memories.entries[0].date;
  for (const [language, text] of [['zh-CN', '亲手写下的简体日记。🍞'], ['zh-TW', '親手寫下的繁體日記。🍞'], ['en', 'My own diary wording, kept exactly. 🍞']]) {
    await f.desk.command({ type: 'memory.edit', date, language, text });
  }
  await f.desk.command({ type: 'memory.reply', date, text: '下次继续 / Continue next time.' });
  return date;
}

test('export and preview whitelist safe data, omit credentials and do not write, migrate, or alter source objects', async t => {
  const f = await fixture(t); await f.desk.command({ type: 'note.create', text: 'A deliberate bookmark.', intent: 'continue' });
  const bytes = await deskBytes(f), prefs = f.preferences(), exported = await f.service.exportBackup();
  assert.equal(exported.schema, USER_BACKUP_SCHEMA); assert.deepEqual(Object.keys(exported).sort(), ['createdAt', 'desk', 'preferences', 'schema', 'usageThreadId']);
  assert.deepEqual(Object.keys(exported.preferences).sort(), ['actionPreferences', 'ambientEnabled', 'ambientFrequency', 'companionName', 'language']);
  assert.ok(!JSON.stringify(exported).includes('private-auth-value')); assert.equal(exported.preferences.autoLaunch, undefined); assert.equal(exported.preferences.appearance, undefined);
  const preview = await f.service.previewBackup({ backup: exported }); assert.equal(preview.counts.bookmarks, 1); assert.equal(preview.usageWillRestore, false);
  assert.deepEqual(await deskBytes(f), bytes); assert.deepEqual(f.preferences(), prefs); assert.deepEqual(await backups(f), []); assert.deepEqual(f.calls, { preferences: 0, usage: 0 });
});

test('strict validation rejects hidden fields, arbitrary paths, partial preference resets, oversized files and malformed JSON', async t => {
  const f = await fixture(t), exported = await f.service.exportBackup();
  for (const mutate of [b => { b.path = 'C:/secret'; }, b => { b.preferences.autoLaunch = false; }, b => { b.preferences.token = 'secret'; },
    b => { b.preferences.actionPreferences.ambient.malicious = 'off'; }, b => { delete b.preferences.actionPreferences.ambient.reading; },
    b => { b.usageThreadId = '../../secret'; }, b => { b.desk.desk.logs = ['private']; }]) {
    const invalid = structuredClone(exported); mutate(invalid); assert.throws(() => validateUserBackup(invalid));
  }
  assert.throws(() => validateUserBackup('x'.repeat(MAX_USER_BACKUP_BYTES + 1)), { reason: 'user-backup-too-large' });
  assert.throws(() => validateUserBackup('{bad'), { reason: 'invalid-user-backup' });
  await assert.rejects(f.service.previewBackup({ backup: exported, url: 'file:///secret' }), { reason: 'invalid-user-backup' });
  assert.deepEqual(await backups(f), []);
});

test('confirmation uses its immutable server-side preview and first retains a complete safe backup', async t => {
  const f = await fixture(t); await f.desk.command({ type: 'note.create', text: 'Keep this source data.' });
  const imported = await candidate(f), before = await f.service.exportBackup();
  imported.desk.desk.notes[0].text = 'Imported bookmark.';
  const preview = await f.service.previewBackup({ backup: imported }); imported.preferences.language = 'zh-TW'; imported.desk.desk.notes[0].text = 'Tampered after preview';
  await assert.rejects(f.service.restoreBackup({ previewId: preview.previewId, confirmed: false }), { reason: 'invalid-backup-restore' });
  const result = await f.service.restoreBackup({ previewId: preview.previewId, confirmed: true });
  assert.equal(result.ok, true); assert.equal(f.preferences().language, 'en'); assert.equal(f.preferences().companionName, 'Frost Bell');
  assert.equal(f.preferences().autoLaunch, true); assert.deepEqual(f.preferences().appearance, { size: 367 }); assert.equal(f.usage(), 'available-chat');
  assert.equal((await f.desk.recall({})).notes[0].text, 'Imported bookmark.');
  const files = await backups(f); assert.equal(files.length, 1); const safety = JSON.parse(await readFile(join(f.dataDir, 'backups', files[0]), 'utf8'));
  assert.deepEqual(safety, before); await assert.rejects(f.service.restoreBackup({ previewId: preview.previewId, confirmed: true }), { reason: 'backup-preview-expired' });
});

test('expired, evicted and concurrent-change previews fail before any write', async t => {
  const f = await fixture(t), data = await candidate(f), preview = await f.service.previewBackup({ backup: data });
  f.advance(5 * 60 * 1000); await assert.rejects(f.service.restoreBackup({ previewId: preview.previewId, confirmed: true }), { reason: 'backup-preview-expired' });
  const first = await f.service.previewBackup({ backup: data }); for (let i = 0; i < 5; i++) await f.service.previewBackup({ backup: data });
  await assert.rejects(f.service.restoreBackup({ previewId: first.previewId, confirmed: true }), { reason: 'backup-preview-expired' });
  for (const change of [() => f.changePreferences({ companionName: 'A new local name' }), () => f.changeUsage('another-chat'), () => f.desk.command({ type: 'note.create', text: 'A newer bookmark.' })]) {
    const fresh = await f.service.previewBackup({ backup: data }); await change();
    await assert.rejects(f.service.restoreBackup({ previewId: fresh.previewId, confirmed: true }), { reason: 'backup-restore-conflict' });
  }
  assert.deepEqual(await backups(f), []); assert.deepEqual(f.calls, { preferences: 0, usage: 0 });
});

test('missing or null usage targets preserve the existing selection and explicitly report it', async t => {
  const f = await fixture(t), data = await candidate(f);
  for (const [id, warning] of [['unavailable-chat', 'backup-usage-chat-unavailable'], [null, 'backup-usage-selection-kept']]) {
    data.usageThreadId = id; const preview = await f.service.previewBackup({ backup: data }); assert.equal(preview.usageWillRestore, false); assert.ok(preview.warnings.includes(warning));
    const result = await f.service.restoreBackup({ previewId: preview.previewId, confirmed: true }); assert.equal(result.restored.usage, false); assert.ok(result.warnings.includes(warning)); assert.equal(f.usage(), 'current-chat');
  }
  assert.equal(f.calls.usage, 0);
});

test('preference, usage and desk failures restore every earlier change, retaining the old complete backup', async t => {
  for (const step of ['preferences', 'usage', 'desk']) {
    const f = await fixture(t), data = await candidate(f), before = f.preferences(), oldBytes = await deskBytes(f), preview = await f.service.previewBackup({ backup: data });
    if (step === 'preferences') f.faults.preferences = async input => { if (input.language === 'en') throw Error('write failed'); };
    if (step === 'usage') f.faults.usage = async input => { if (input === 'available-chat') throw Error('write failed'); };
    const original = f.desk.restoreData;
    if (step === 'desk') f.desk.restoreData = async () => { throw Object.assign(Error('desk changed'), { reason: 'desk-restore-conflict' }); };
    await assert.rejects(f.service.restoreBackup({ previewId: preview.previewId, confirmed: true }), { reason: step === 'desk' ? 'backup-restore-conflict' : 'backup-restore-failed' });
    f.desk.restoreData = original;
    assert.deepEqual(f.preferences(), before); assert.equal(f.usage(), 'current-chat'); assert.deepEqual(await deskBytes(f), oldBytes); assert.equal((await backups(f)).length, 1);
  }
});

test('rollback failure is explicitly partial and never reported as a completed restore', async t => {
  const f = await fixture(t), data = await candidate(f), preview = await f.service.previewBackup({ backup: data });
  f.faults.usage = async input => { if (input === 'available-chat') throw Error('failed usage'); };
  f.faults.preferences = async input => { if (input.language === 'zh-CN') throw Error('failed rollback'); };
  await assert.rejects(f.service.restoreBackup({ previewId: preview.previewId, confirmed: true }), { reason: 'backup-restore-partial', status: 409 });
  assert.equal(f.preferences().language, 'en'); assert.equal((await backups(f)).length, 1);
});

test('three-GiB line stops a full restore before even its safety backup, without mutating preferences or usage', async t => {
  const f = await fixture(t), data = await candidate(f), before = f.preferences(), raw = await deskBytes(f), preview = await f.service.previewBackup({ backup: data });
  const original = fs.statfsSync; fs.statfsSync = () => ({ bavail: 3n * 1024n ** 3n, bsize: 1n }); syncBuiltinESMExports();
  try { await assert.rejects(f.service.restoreBackup({ previewId: preview.previewId, confirmed: true }), { reason: 'desk-storage-low-space' }); }
  finally { fs.statfsSync = original; syncBuiltinESMExports(); }
  assert.deepEqual(f.preferences(), before); assert.equal(f.usage(), 'current-chat'); assert.deepEqual(await deskBytes(f), raw); assert.deepEqual(await backups(f), []); assert.deepEqual(f.calls, { preferences: 0, usage: 0 });
});

test('an originally empty usage selection rolls back to null after a later desk failure', async t => {
  const f = await fixture(t, { usage: null }), data = await candidate(f), preview = await f.service.previewBackup({ backup: data });
  const original = f.desk.restoreData;
  f.desk.restoreData = async () => { throw Object.assign(Error('desk changed'), { reason: 'desk-restore-conflict' }); };
  try { await assert.rejects(f.service.restoreBackup({ previewId: preview.previewId, confirmed: true }), { reason: 'backup-restore-conflict' }); }
  finally { f.desk.restoreData = original; }
  assert.equal(f.usage(), null); assert.equal(f.preferences().language, 'zh-CN');
});

test('safety-backup write failure stops before any user data mutation', async t => {
  const f = await fixture(t), data = await candidate(f), preview = await f.service.previewBackup({ backup: data }), raw = await deskBytes(f);
  const original = fsPromises.open;
  fsPromises.open = async (path, ...args) => {
    if (String(path).includes('shuangling-before-restore-')) throw Object.assign(Error('backup denied'), { code: 'EACCES' });
    return original(path, ...args);
  };
  syncBuiltinESMExports();
  try { await assert.rejects(f.service.restoreBackup({ previewId: preview.previewId, confirmed: true }), { reason: 'backup-storage-unavailable' }); }
  finally { fsPromises.open = original; syncBuiltinESMExports(); }
  assert.deepEqual(f.calls, { preferences: 0, usage: 0 }); assert.deepEqual(await deskBytes(f), raw); assert.deepEqual(await backups(f), []);
});

test('two concurrent confirmations serialize, so the second cannot overwrite the first restore', async t => {
  const f = await fixture(t), data = await candidate(f), first = await f.service.previewBackup({ backup: data }), second = await f.service.previewBackup({ backup: data });
  const results = await Promise.allSettled([f.service.restoreBackup({ previewId: first.previewId, confirmed: true }), f.service.restoreBackup({ previewId: second.previewId, confirmed: true })]);
  assert.equal(results[0].status, 'fulfilled'); assert.equal(results[1].status, 'rejected'); assert.equal(results[1].reason.reason, 'backup-restore-conflict');
  assert.equal((await backups(f)).length, 1); assert.equal(f.calls.preferences, 1); assert.equal(f.calls.usage, 1);
});

test('failed desk publication rolls back settings and leaves old diaries readable, editable and usable after restart', async t => {
  const f = await fixture(t), date = await diary(f), imported = await candidate(f);
  imported.desk.desk.notes[0].text = 'This imported text must not be published.';
  const old = await f.desk.exportData(), before = f.preferences(), raw = await deskBytes(f);
  const preview = await f.service.previewBackup({ backup: imported }), original = fsPromises.rename;
  fsPromises.rename = async (from, to) => {
    if (to === join(f.dataDir, 'desk.json')) throw Object.assign(Error('atomic publication failed'), { code: 'EACCES' });
    return original(from, to);
  };
  syncBuiltinESMExports();
  try { await assert.rejects(f.service.restoreBackup({ previewId: preview.previewId, confirmed: true }), { reason: 'backup-restore-failed' }); }
  finally { fsPromises.rename = original; syncBuiltinESMExports(); }
  assert.deepEqual(f.preferences(), before); assert.equal(f.usage(), 'current-chat'); assert.deepEqual(await deskBytes(f), raw);
  assert.deepEqual((await f.desk.exportData()).desk.memories, old.desk.memories);
  assert.equal((await f.desk.recall({ date, language: 'zh-TW' })).entries[0].body['zh-TW'], '親手寫下的繁體日記。🍞');
  await f.desk.command({ type: 'note.create', text: 'A new edit after the failed restore.' });
  await f.desk.close();
  const reopened = await createDeskService({ dataDir: f.dataDir, now: () => imported.createdAt, autoTick: false });
  t.after(() => reopened.close());
  const data = await reopened.exportData();
  assert.deepEqual(data.desk.memories.entries, old.desk.memories.entries);
  assert.ok(data.desk.notes.some(note => note.text === 'A new edit after the failed restore.'));
  assert.ok(data.desk.notes.some(note => note.text === old.desk.notes[0].text));
  assert.ok(!data.desk.notes.some(note => note.text === imported.desk.desk.notes[0].text));
  const files = await backups(f); assert.equal(files.length, 1);
  assert.deepEqual(JSON.parse(await readFile(join(f.dataDir, 'backups', files[0]), 'utf8')).desk.desk.memories, old.desk.memories);
});

test('full restore and restart preserve legacy pages, all three hand edits and stable narrative recipe choices', async t => {
  const f = await fixture(t); await diary(f); const imported = await candidate(f), memories = imported.desk.desk.memories;
  const legacy = structuredClone(memories.entries[0]); legacy.date = '2025-12-31'; delete legacy.narrative;
  legacy.facts = legacy.facts.filter(fact => !['moment', 'story', 'interaction'].includes(fact.kind));
  legacy.body = { 'zh-CN': '旧版页面，原来的简体正文。', 'zh-TW': '舊版頁面，原來的繁體正文。', en: 'An older page, with its original English wording.' };
  memories.entries.push(legacy); memories.generatedDates.push(legacy.date);
  const expected = structuredClone(memories.entries), preview = await f.service.previewBackup({ backup: imported });
  assert.equal(preview.counts.diaries, 2); assert.equal(preview.counts.editedLanguages, 6);
  assert.equal(memories.entries[0].narrative.version, 3);
  await f.service.restoreBackup({ previewId: preview.previewId, confirmed: true });
  assert.deepEqual((await f.desk.exportData()).desk.memories.entries, expected);
  await f.desk.close();
  const reopened = await createDeskService({ dataDir: f.dataDir, now: () => imported.createdAt, autoTick: false });
  t.after(() => reopened.close());
  assert.deepEqual((await reopened.exportData()).desk.memories.entries, expected);
  for (const language of ['zh-CN', 'zh-TW', 'en']) {
    const recall = await reopened.recall({ language }), markdown = await reopened.exportMarkdown({ language });
    for (const entry of expected) {
      assert.equal(recall.entries.find(item => item.date === entry.date).body[language], entry.body[language]);
      assert.ok(markdown.markdown.includes(entry.body[language]));
    }
  }
  assert.deepEqual((await reopened.exportData()).desk.memories.entries, expected, 'language/search/export must not redraw a recipe');
});

test('space reservation covers every restore output before any write, not only the outer safety file', async t => {
  const f = await fixture(t), data = await candidate(f), preview = await f.service.previewBackup({ backup: data });
  const outerBytes = Buffer.byteLength(JSON.stringify(await f.service.exportBackup()) + '\n');
  const original = fs.statfsSync;
  fs.statfsSync = () => ({ bavail: BigInt(3 * 1024 ** 3 + outerBytes + 1), bsize: 1n }); syncBuiltinESMExports();
  try { await assert.rejects(f.service.restoreBackup({ previewId: preview.previewId, confirmed: true }), { reason: 'desk-storage-low-space' }); }
  finally { fs.statfsSync = original; syncBuiltinESMExports(); }
  assert.deepEqual(f.calls, { preferences: 0, usage: 0 }); assert.deepEqual(await backups(f), []);
});

test('export and preview wait for an in-progress restore rather than capture a mix of new preferences and old diaries', async t => {
  const f = await fixture(t); await f.desk.command({ type: 'note.create', text: 'Old bookmark.' });
  const data = await candidate(f); data.desk.desk.notes[0].text = 'Restored bookmark.';
  const preview = await f.service.previewBackup({ backup: data });
  let enter, release; const entered = new Promise(resolve => { enter = resolve; }), gate = new Promise(resolve => { release = resolve; });
  f.faults.usage = async id => { if (id === 'available-chat') { enter(); await gate; } };
  const restoring = f.service.restoreBackup({ previewId: preview.previewId, confirmed: true });
  await entered;
  let exported = false; const exporting = f.service.exportBackup().then(value => { exported = true; return value; });
  let previewed = false; const previewing = f.service.previewBackup({ backup: data }).then(value => { previewed = true; return value; });
  await new Promise(resolve => setImmediate(resolve)); assert.equal(exported, false); assert.equal(previewed, false);
  release(); await restoring;
  const result = await exporting; assert.equal(result.preferences.language, 'en'); assert.equal(result.usageThreadId, 'available-chat');
  assert.equal(result.desk.desk.notes[0].text, 'Restored bookmark.');
  const fresh = await previewing; assert.equal(fresh.usageWillRestore, false);
});
