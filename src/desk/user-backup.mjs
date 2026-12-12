import { mkdir, open, lstat } from 'node:fs/promises';
import { statfsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { randomUUID, createHash } from 'node:crypto';
import { validPreferences, normalizeCompanionName } from '../lifecycle/preferences.mjs';
import { normalizeActionPreferences, validActionPreferences } from '../lifecycle/action-preferences.mjs';
import { validateDeskBackup } from './service.mjs';

export const USER_BACKUP_SCHEMA = 'shuangling-user-backup-v1';
export const MAX_USER_BACKUP_BYTES = 10 * 1024 * 1024;
const MIN_STORAGE_BYTES = 3 * 1024 ** 3;
const PREVIEW_LIFETIME_MS = 5 * 60 * 1000;
const MAX_PREVIEWS = 5;
const PREF_KEYS = ['language', 'companionName', 'ambientEnabled', 'ambientFrequency', 'actionPreferences'];
const plain = value => !!value && typeof value === 'object' && !Array.isArray(value);
const exact = (value, keys) => plain(value) && Object.keys(value).length === keys.length && keys.every(key => Object.hasOwn(value, key));
const usageId = value => value === null || typeof value === 'string' && /^[A-Za-z0-9_-]{1,120}$/.test(value);
const fail = (reason, status = 400) => Object.assign(new Error(reason), { reason, status });
const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');

function safePreferences(value, strict = false) {
  if (!plain(value) || strict && !exact(value, PREF_KEYS)) throw fail('invalid-user-backup');
  const selected = Object.fromEntries(PREF_KEYS.map(key => [key, value[key]]));
  // Old local configs have no playback preferences yet; importing a backup
  // always requires complete fixed groups, so a missing key cannot reset others.
  if (!strict && selected.actionPreferences === undefined) selected.actionPreferences = normalizeActionPreferences();
  if (!validPreferences(selected) || !validActionPreferences(selected.actionPreferences) ||
      strict && (!exact(selected.actionPreferences, ['ambient', 'variants']) ||
        !exact(selected.actionPreferences.ambient, ['reading', 'looking-around', 'stretching-wings']) ||
        !exact(selected.actionPreferences.variants, ['running', 'review', 'waiting']))) throw fail('invalid-user-backup');
  selected.companionName = normalizeCompanionName(selected.companionName);
  selected.actionPreferences = normalizeActionPreferences(selected.actionPreferences);
  return selected;
}

export function validateUserBackup(input, { at = Date.now() } = {}) {
  let size, value;
  try { size = Buffer.byteLength(typeof input === 'string' ? input : JSON.stringify(input)); }
  catch { throw fail('invalid-user-backup'); }
  if (size > MAX_USER_BACKUP_BYTES) throw fail('user-backup-too-large');
  try { value = typeof input === 'string' ? JSON.parse(input.replace(/^\uFEFF/, '')) : structuredClone(input); }
  catch { throw fail('invalid-user-backup'); }
  if (!exact(value, ['schema', 'createdAt', 'desk', 'preferences', 'usageThreadId']) || value.schema !== USER_BACKUP_SCHEMA ||
      !Number.isSafeInteger(value.createdAt) || value.createdAt < 0 || !Number.isFinite(new Date(value.createdAt).getTime()) || !usageId(value.usageThreadId)) throw fail('invalid-user-backup');
  return { schema: USER_BACKUP_SCHEMA, createdAt: value.createdAt, desk: validateDeskBackup(value.desk, { at }),
    preferences: safePreferences(value.preferences, true), usageThreadId: value.usageThreadId };
}

/** Fixed data types only. Callers provide raw setters, not the outer mutation lane. */
export function createUserBackupService({ desk, dataDir, getPreferences, setPreferences, getUsageThreadId, setUsageThreadId,
  canRestoreUsage = async () => false, now = Date.now } = {}) {
  if (!desk || typeof dataDir !== 'string' || !dataDir ||
      [getPreferences, setPreferences, getUsageThreadId, setUsageThreadId, canRestoreUsage, now].some(fn => typeof fn !== 'function')) throw fail('backup-unavailable');
  const directory = resolve(dataDir), previews = new Map();
  let tail = Promise.resolve();
  function enqueue(operation) {
    const result = tail.then(operation); tail = result.catch(() => {}); return result;
  }
  const stamp = () => { const at = now(); if (!Number.isSafeInteger(at) || at < 0 || !Number.isFinite(new Date(at).getTime())) throw fail('backup-clock-unavailable'); return at; };
  function prune(at) {
    for (const [id, value] of previews) if (at >= value.expiresAt || at < value.createdAt) previews.delete(id);
    while (previews.size >= MAX_PREVIEWS) previews.delete(previews.keys().next().value);
  }
  async function current() {
    const preferences = safePreferences(await getPreferences());
    const selected = await getUsageThreadId();
    if (!usageId(selected)) throw fail('backup-unavailable');
    return { preferences, usageThreadId: selected };
  }
  async function usagePlan(backup, before) {
    if (backup.usageThreadId === null) return { apply: false, warnings: before.usageThreadId === null ? [] : ['backup-usage-selection-kept'] };
    let available = false;
    try { available = await canRestoreUsage(backup.usageThreadId) === true; } catch { /* Unavailable local inventory must not block restoring journals. */ }
    if (!available) return { apply: false, warnings: ['backup-usage-chat-unavailable'] };
    return { apply: backup.usageThreadId !== before.usageThreadId, warnings: [] };
  }
  function storage(bytes) {
    let location = directory;
    for (;;) {
      try { const info = statfsSync(location, { bigint: true });
        if (info.bavail * info.bsize <= BigInt(MIN_STORAGE_BYTES + bytes)) throw fail('desk-storage-low-space');
        return;
      } catch (cause) { const parent = dirname(location); if (cause.code !== 'ENOENT' || parent === location) throw cause; location = parent; }
    }
  }
  async function saveSafetyBackup(backup, replacement) {
    const text = JSON.stringify(backup) + '\n';
    // Reserve the complete old envelope, the desk's original-byte safety copy,
    // its atomic replacement, and room for preference writes/rollback together.
    // Starting a restore must not consume the three-GiB floor halfway through.
    storage(Buffer.byteLength(text) + Buffer.byteLength(JSON.stringify(backup.desk.desk)) +
      Buffer.byteLength(JSON.stringify(replacement.desk.desk)) + 64 * 1024);
    try {
      const backups = join(directory, 'backups'); await mkdir(backups, { recursive: true });
      const info = await lstat(backups); if (!info.isDirectory() || info.isSymbolicLink()) throw fail('backup-storage-unavailable');
      const file = join(backups, `shuangling-before-restore-${stamp()}-${randomUUID()}.json`);
      const handle = await open(file, 'wx', 0o600);
      try { await handle.writeFile(text); await handle.sync(); }
      finally { await handle.close(); }
    } catch (cause) { throw Object.assign(fail('backup-storage-unavailable'), { cause }); }
  }
  async function captureBackup() {
    const at = stamp(), before = await current();
    return validateUserBackup({ schema: USER_BACKUP_SCHEMA, createdAt: at, desk: await desk.exportData(), ...before }, { at });
  }
  const service = {
    async exportBackup() {
      return enqueue(captureBackup);
    },
    async previewBackup(input) {
      if (!exact(input, ['backup'])) throw fail('invalid-user-backup');
      const at = stamp(), backup = validateUserBackup(input.backup, { at });
      return enqueue(async () => {
        const createdAt = stamp(), before = await current(), preview = await desk.previewRestore(backup.desk), plan = await usagePlan(backup, before);
        prune(createdAt); const previewId = randomUUID(), expiresAt = createdAt + PREVIEW_LIFETIME_MS;
        previews.set(previewId, { backup, beforeDigest: digest(before), deskRevision: preview.revision, deskDigest: preview.digest, createdAt, expiresAt });
        return { ok: true, previewId, expiresAt, counts: structuredClone(preview.counts), dateRange: structuredClone(preview.dateRange),
          focus: structuredClone(preview.focus), preferences: structuredClone(backup.preferences),
          warnings: [...preview.warnings, ...plan.warnings], usageWillRestore: plan.apply };
      });
    },
    async restoreBackup(input) {
      if (!exact(input, ['previewId', 'confirmed']) || input.confirmed !== true || typeof input.previewId !== 'string' ||
          !/^[a-f0-9-]{36}$/.test(input.previewId)) throw fail('invalid-backup-restore');
      const operation = async () => {
        const at = stamp(), saved = previews.get(input.previewId);
        if (!saved || at >= saved.expiresAt || at < saved.createdAt) { previews.delete(input.previewId); throw fail('backup-preview-expired', 409); }
        // A confirmation is single-use even if a subsequent write fails.
        previews.delete(input.previewId);
        const before = await current(), preview = await desk.previewRestore(saved.backup.desk);
        if (digest(before) !== saved.beforeDigest || preview.revision !== saved.deskRevision || preview.digest !== saved.deskDigest) throw fail('backup-restore-conflict', 409);
        const old = await captureBackup(), plan = await usagePlan(saved.backup, before);
        await saveSafetyBackup(old, saved.backup);
        let preferencesAttempted = false, usageAttempted = false;
        try {
          preferencesAttempted = true; await setPreferences(structuredClone(saved.backup.preferences));
          if (plan.apply) { usageAttempted = true; await setUsageThreadId(saved.backup.usageThreadId); }
          const after = await current();
          if (digest(after.preferences) !== digest(saved.backup.preferences) || after.usageThreadId !== (plan.apply ? saved.backup.usageThreadId : before.usageThreadId)) throw fail('backup-restore-failed');
          await desk.restoreData({ backup: saved.backup.desk, expectedRevision: saved.deskRevision, expectedDigest: saved.deskDigest, confirmed: true });
          return { ok: true, counts: structuredClone(preview.counts), warnings: [...preview.warnings, ...plan.warnings],
            restored: { preferences: true, usage: plan.apply, desk: true } };
        } catch (cause) {
          const rollback = [];
          if (usageAttempted) { try { await setUsageThreadId(before.usageThreadId); } catch (failure) { rollback.push(failure); } }
          if (preferencesAttempted) { try { await setPreferences(structuredClone(before.preferences)); } catch (failure) { rollback.push(failure); } }
          if (!rollback.length) { try { if (digest(await current()) !== digest(before)) rollback.push(new Error('restore rollback mismatch')); } catch (failure) { rollback.push(failure); } }
          if (rollback.length) throw Object.assign(fail('backup-restore-partial', 409), { cause });
          const reason = ['desk-restore-conflict', 'desk-restore-preview-changed', 'desk-restore-source-changed'].includes(cause.reason) ? 'backup-restore-conflict' :
            cause.reason === 'desk-storage-low-space' ? cause.reason : 'backup-restore-failed';
          throw Object.assign(fail(reason, reason === 'backup-restore-conflict' ? 409 : 400), { cause });
        }
      };
      return enqueue(operation);
    },
  };
  return service;
}
