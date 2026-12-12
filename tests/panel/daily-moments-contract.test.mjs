import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { validDeskCommand } from '../../src/desk/service.mjs';
import { startSettings } from '../../src/settings/server.mjs';
const require = createRequire(import.meta.url);
const { validateDeskCommand } = require('../../vendor/dsh-pet/runtime/electron-helper/desk-main.cjs');
const id = '0d42c769-f65b-4819-9d53-d4ecc9aaa306';
const date = '2026-11-03';
const valid = [
  { type: 'memory.moment.create', text: '🥐'.repeat(120) },
  { type: 'memory.moment.update', date, id, text: '今天的小事／今天的小事／Today’s moment' },
  { type: 'memory.moment.delete', date: '2024-02-29', id },
];
const invalid = [
  { type: 'memory.moment.create', date, text: 'server assigns today' },
  { type: 'memory.moment.create', text: '🥐'.repeat(121) },
  { type: 'memory.moment.create', text: '  ' },
  { type: 'memory.moment.create', text: 'a\u0000b' },
  { type: 'memory.moment.update', date: '2026-02-29', id, text: 'invalid leap day' },
  { type: 'memory.moment.delete', date, id: '-'.repeat(36) },
  { type: 'memory.recordInteraction', action: 'click', id },
  { type: 'memory.recordStory', storyId: 'window-light', action: 'opened' },
  ...valid.flatMap(command => [{ ...command, path: '../private' }, { ...command, recipe: 'arbitrary narrative' }, { ...command, at: 123 }]),
];

test('daily moment native and service allowlists agree on text, UUIDs, dates and internal-only collectors', () => {
  for (const command of valid) { assert.equal(validDeskCommand(command), true, JSON.stringify(command)); assert.deepEqual(validateDeskCommand(command), command); }
  for (const command of invalid) { assert.equal(validDeskCommand(command), false, JSON.stringify(command)); assert.equal(validateDeskCommand(command), null, JSON.stringify(command)); }
});

test('authenticated daily moment commands use the existing fixed HTTP route without exposing event collectors', async t => {
  const commands = [];
  const server = await startSettings({ getState: () => ({}), getUsage: () => ({}), getThreads: () => [], update: () => ({}), getAppearance: () => ({}), setAppearance: () => ({}), shutdown() {}, deskCommand: command => { commands.push(command); return { ok: true }; } });
  t.after(() => server.close());
  const url = `http://127.0.0.1:${server.port}/api/desk`;
  const headers = { 'x-shuangling-token': server.token, 'content-type': 'application/json' };
  for (const command of valid) assert.equal((await fetch(url, { method: 'POST', headers, body: JSON.stringify(command) })).status, 200);
  for (const command of invalid) assert.equal((await fetch(url, { method: 'POST', headers, body: JSON.stringify(command) })).status, 400);
  assert.equal((await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(valid[0]) })).status, 403);
  assert.deepEqual(commands, valid);
});
