import { createHash } from 'node:crypto';

export const DESK_BACKUP_SCHEMA = 'shuangling-desk-backup-v1';
export const MAX_DESK_BACKUP_BYTES = 9 * 1024 * 1024;
const plain = value => !!value && typeof value === 'object' && !Array.isArray(value);
const fail = reason => Object.assign(new Error(reason), { reason, status: 400 });
const epoch = value => Number.isSafeInteger(value) && value >= 0;

function noUnexpectedKeys(input, canonical) {
  if (Array.isArray(input)) return Array.isArray(canonical) && input.length === canonical.length && input.every((value, index) => noUnexpectedKeys(value, canonical[index]));
  if (!plain(input)) return true;
  return plain(canonical) && Object.keys(input).every(key => Object.hasOwn(canonical, key) && noUnexpectedKeys(input[key], canonical[key]));
}

/** Parse before use; unknown capabilities or hidden metadata are never retained. */
export function parseDeskBackup(input, { at, restore }) {
  let bytes;
  try { bytes = typeof input === 'string' ? Buffer.byteLength(input) : Buffer.byteLength(JSON.stringify(input)); }
  catch { throw fail('invalid-desk-backup'); }
  if (bytes > MAX_DESK_BACKUP_BYTES) throw fail('desk-backup-too-large');
  let value;
  try { value = typeof input === 'string' ? JSON.parse(input.replace(/^\uFEFF/, '')) : structuredClone(input); }
  catch { throw fail('invalid-desk-backup'); }
  if (!plain(value) || Object.keys(value).length !== 3 || value.schema !== DESK_BACKUP_SCHEMA || !epoch(value.createdAt) ||
      !Number.isFinite(new Date(value.createdAt).getTime()) || !plain(value.desk)) throw fail('invalid-desk-backup');
  let desk;
  try { desk = restore(value.desk, at); }
  catch { throw fail('invalid-desk-backup'); }
  if (!noUnexpectedKeys(value.desk, desk)) throw fail('invalid-desk-backup');
  return { schema: DESK_BACKUP_SCHEMA, createdAt: value.createdAt, desk };
}

export const deskBackupDigest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');

export function deskBackupPreview(backup, revision) {
  const { desk } = backup, entries = desk.memories.entries, dates = entries.map(entry => entry.date).sort();
  return { ok: true, revision, digest: deskBackupDigest(backup), createdAt: backup.createdAt,
    counts: { diaries: entries.length, bookmarks: desk.notes.length, archivedBookmarks: desk.notes.filter(note => note.archived).length,
      editedLanguages: entries.reduce((sum, entry) => sum + Object.keys(entry.edited).length, 0), favoriteStories: desk.journal.favoriteIds.length },
    dateRange: { first: dates[0] ?? null, last: dates.at(-1) ?? null },
    focus: { status: desk.focus.status === 'running' ? 'paused' : desk.focus.status, remainingMs: desk.focus.remainingMs },
    warnings: [...(desk.focus.status === 'running' ? ['focus-paused-on-restore'] : []), ...(desk.notices.length ? ['expired-notices-not-restored'] : [])] };
}
