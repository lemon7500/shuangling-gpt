import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
const { managerClient } = createRequire(import.meta.url)('../../vendor/dsh-pet/runtime/electron-helper/panel-main.cjs');

test('desk limit and disabled rejections survive the local client without diagnostic leakage', async t => {
  const dir = await mkdtemp(path.join(tmpdir(), 'shuangling-daily-client-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const file = path.join(dir, 'manager.json');
  await writeFile(file, JSON.stringify({ settingsUrl: 'http://127.0.0.1:18888/#private-test-capability' }));
  for (const reason of ['memory-moments-limit', 'memory-recording-disabled', 'memory-moment-not-found', 'memory-moment-invalid', 'memory-moment-unavailable', 'memory-limit-reached', 'desk-storage-low-space']) {
    const client = managerClient(file, async () => ({ ok: false, status: 400, json: async () => ({ error: reason, private: 'must not leak' }) }));
    await assert.rejects(client.request('/api/desk', { type: 'memory.moment.create', text: 'A moment' }), { message: reason });
    await assert.rejects(client.request('/api/settings', {}), { message: 'request-unavailable' });
  }
  for (const [status, error] of [[400, 'arbitrary private detail'], [403, 'memory-moments-limit'], [500, 'memory-moments-limit']]) {
    const client = managerClient(file, async () => ({ ok: false, status, json: async () => ({ error }) }));
    await assert.rejects(client.request('/api/desk', {}), { message: 'request-unavailable' });
  }
  const client = managerClient(file, async () => ({ ok: false, status: 400, json: async () => { throw new Error('bad json'); } }));
  await assert.rejects(client.request('/api/desk', {}), { message: 'request-unavailable' });
});
