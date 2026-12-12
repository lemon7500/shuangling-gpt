/** Best-effort journal collection from the existing host receipts only.
 * This observer never polls, acquires control or delays an input response.
 */
export function createMemoryInteractionRecorder({ record, now = Date.now } = {}) {
  const since = now(), seen = new Map(), pending = new Set();
  let closed = false;
  function observe(value) {
    const at = now();
    if (closed || typeof record !== 'function' || !value || typeof value !== 'object' ||
        !/^[A-Za-z0-9_.:-]{1,160}$/.test(value.id ?? '') || !['click', 'drag'].includes(value.kind) ||
        !['pointer', 'dragging', 'throwing', 'settled', 'blocked'].includes(value.phase) ||
        !Number.isSafeInteger(value.revision) || value.revision < 1 ||
        !Number.isSafeInteger(value.startedAt) || value.startedAt < since || value.startedAt > at + 60000 ||
        !Number.isSafeInteger(value.updatedAt) || value.updatedAt < value.startedAt || value.updatedAt > at + 60000) return Promise.resolve(false);
    const previous = seen.get(value.id);
    if (previous?.done || previous && (value.revision < previous.revision || value.updatedAt < previous.updatedAt)) return Promise.resolve(false);
    const item = { revision: value.revision, updatedAt: value.updatedAt, done: false };
    seen.set(value.id, item);
    while (seen.size > 256) seen.delete(seen.keys().next().value);
    if (value.phase !== 'settled' || !Number.isSafeInteger(value.endedAt) || value.endedAt < value.startedAt || value.endedAt > value.updatedAt) return Promise.resolve(false);
    item.done = true;
    const event = { id: value.id, kind: value.kind, at: value.endedAt };
    const work = Promise.resolve().then(() => closed ? false : record(event)).then(Boolean, () => false);
    pending.add(work);
    void work.finally(() => pending.delete(work));
    return work;
  }
  return { observe, async close() { closed = true; await Promise.allSettled([...pending]); } };
}
