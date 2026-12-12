import { localMemoryDate, validMemoryDate } from './memories.mjs';

const LANGUAGES = ['zh-CN', 'zh-TW', 'en'];
const plain = value => !!value && typeof value === 'object' && !Array.isArray(value);
const noteId = value => typeof value === 'string' && /^[a-f0-9-]{36}$/.test(value);
const fail = () => Object.assign(new Error('invalid-desk-recall'), { reason: 'invalid-desk-recall', status: 400 });
const normalize = value => String(value ?? '').normalize('NFKC').toLocaleLowerCase('en');

/** A bounded query, never a path, regular expression or source of new memories. */
export function validRecallOptions(options = {}) {
  return plain(options) && Object.keys(options).every(key => ['language', 'query', 'date', 'bookmarkId'].includes(key)) &&
    (!Object.hasOwn(options, 'language') || LANGUAGES.includes(options.language)) &&
    (!Object.hasOwn(options, 'query') || typeof options.query === 'string' && options.query.length <= 240 && !/[\u0000-\u001f]/.test(options.query)) &&
    (!Object.hasOwn(options, 'date') || options.date === null || validMemoryDate(options.date)) &&
    (!Object.hasOwn(options, 'bookmarkId') || options.bookmarkId === null || noteId(options.bookmarkId));
}

/** Search copies only: reading/searching never advances a date or rewrites prose. */
export function recallDesk(snapshot, options = {}) {
  if (!validRecallOptions(options)) throw fail();
  const language = options.language ?? 'zh-CN', query = (options.query ?? '').trim(), needle = normalize(query);
  const allEntries = snapshot.memories?.entries ?? [], allNotes = snapshot.notes ?? [];
  const links = new Map(allNotes.map(note => [note.id, []]));
  for (const entry of allEntries) for (const fact of entry.facts ?? []) {
    if (fact.kind !== 'bookmark' || !links.has(fact.noteId)) continue;
    const dates = links.get(fact.noteId); if (!dates.includes(entry.date)) dates.push(entry.date);
  }
  const includes = text => !needle || normalize(text).includes(needle);
  const date = options.date ?? null, bookmarkId = options.bookmarkId ?? null;
  const entries = allEntries.filter(entry => (!date || entry.date === date) &&
    (!bookmarkId || entry.facts.some(fact => fact.kind === 'bookmark' && fact.noteId === bookmarkId)) &&
    includes([entry.date, entry.title[language], entry.body[language], entry.reply, ...entry.facts.map(fact => fact.text ?? '')].join('\n')))
    .map(entry => ({ ...structuredClone(entry), relatedNoteIds: [...new Set(entry.facts
      .filter(fact => fact.kind === 'bookmark' && links.has(fact.noteId)).map(fact => fact.noteId))] }))
    .sort((a, b) => b.date.localeCompare(a.date));
  const notes = allNotes.filter(note => (!bookmarkId || note.id === bookmarkId) &&
    (!date || localMemoryDate(note.createdAt) === date || links.get(note.id)?.includes(date)) && includes(note.text))
    .map(note => ({ ...structuredClone(note), relatedDates: [...(links.get(note.id) ?? [])].sort().reverse() }));
  return { ok: true, revision: snapshot.revision ?? 0, language, query, date, bookmarkId,
    dates: [...new Set(allEntries.map(entry => entry.date))].sort().reverse(), entries, notes,
    totals: { entries: entries.length, notes: notes.length } };
}

const COPY = {
  'zh-CN': { heading: '我们的日常', notes: '我的书签', reply: '补一句', fragments: '片段', related: '相关日记', empty: '没有符合条件的记录。' },
  'zh-TW': { heading: '我們的日常', notes: '我的書籤', reply: '補一句', fragments: '片段', related: '相關日記', empty: '沒有符合條件的記錄。' },
  en: { heading: 'Our days together', notes: 'My bookmarks', reply: 'One more line', fragments: 'Fragments', related: 'Related days', empty: 'No matching records.' },
};
const headingText = text => String(text).replace(/[\r\n]+/g, ' ').replace(/([\\`*_{}\[\]<>#])/g, '\\$1');
const quoteText = text => String(text).replace(/\r\n?/g, '\n').split('\n').map(line => '> ' + line).join('\n');

/** The caller saves the text; no destination or file API is exposed here. */
export function deskMarkdown(snapshot, options = {}) {
  const result = recallDesk(snapshot, options), { language } = result, copy = COPY[language];
  const lines = ['# ' + copy.heading, ''];
  for (const entry of result.entries) {
    lines.push('## ' + entry.date + ' · ' + headingText(entry.title[language]), '', entry.body[language], '');
    if (entry.reply.trim()) lines.push('### ' + copy.reply, '', quoteText(entry.reply), '');
    const texts = entry.facts.filter(fact => typeof fact.text === 'string');
    if (texts.length) {
      lines.push('### ' + copy.fragments, '');
      for (const fact of texts) lines.push(quoteText(fact.text), '');
    }
  }
  if (result.notes.length) {
    lines.push('## ' + copy.notes, '');
    for (const note of result.notes) {
      lines.push(quoteText(note.text), '');
      if (note.relatedDates.length) lines.push(copy.related + ': ' + note.relatedDates.join(', '), '');
    }
  }
  if (!result.entries.length && !result.notes.length) lines.push(copy.empty, '');
  return { ok: true, language, filename: 'shuangling-journal-' + (result.date ?? 'all') + '-' + language + '.md',
    markdown: lines.join('\n'), totals: result.totals };
}
