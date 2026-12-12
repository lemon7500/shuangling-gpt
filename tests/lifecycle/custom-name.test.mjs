import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import vm from 'node:vm';
import namePolicy from '../../vendor/dsh-pet/runtime/electron-helper/shuangling-name.js';
import { getLifecyclePreferences, setLifecyclePreferences, markManualStop, lifecyclePaths } from '../../src/lifecycle/index.mjs';
import { validPreferences } from '../../src/lifecycle/preferences.mjs';
import { startSettings } from '../../src/settings/server.mjs';

const execute = promisify(execFile);
const { normalizeName, displayName } = namePolicy;
const policyUrl = new URL('../../vendor/dsh-pet/runtime/electron-helper/shuangling-name.js', import.meta.url);
const lifecycleUrl = new URL('../../src/lifecycle/index.mjs', import.meta.url).href;
async function fixture() {
  const dataDir = await mkdtemp(join(tmpdir(), 'shuangling-name-'));
  const calls = { task: [], observer: 0 };
  const options = { projectRoot: dataDir, dataDir, pluginEnabledImpl: () => true,
    taskController: async action => calls.task.push(action), ensureObserverImpl: async () => calls.observer++ };
  return { dataDir, options, calls, paths: lifecyclePaths(options) };
}

test('the shared browser and backend name policy preserve Unicode and reject invisible/malformed names', async () => {
  const browser = vm.createContext({});
  vm.runInContext(await readFile(policyUrl, 'utf8'), browser);
  const valid = ['霜铃', '霜鈴', 'Luna Rose', '雪 ❄️ 龍 🐉', '<b>小铃</b>', '👩‍💻', '', '   ', 'e\u0301'];
  for (const value of valid) {
    const expected = value.normalize('NFC').trim();
    assert.equal(normalizeName(value), expected);
    assert.equal(browser.shuanglingName.normalizeName(value), expected);
    assert.equal(validPreferences({ companionName: value }), true);
  }
  assert.equal(namePolicy.MAX_NAME_LENGTH, 24);
  assert.equal(normalizeName('🐉'.repeat(24)), '🐉'.repeat(24));
  assert.equal(normalizeName('霜'.repeat(24)), '霜'.repeat(24));
  const invalid = [null, undefined, 42, [], {}, '雪'.repeat(25), '🐉'.repeat(25), 'a\n', 'a\r', '\tb', 'a\0b',
    'a\u0085b', 'a\u007fb', 'a\u2028b', 'a\u2029b', 'a\u202eb', 'a\u2066b', 'a\u200fb', 'a\u061cb', '\ud800', '\udfff'];
  for (const value of invalid) {
    assert.equal(normalizeName(value), null);
    assert.equal(browser.shuanglingName.normalizeName(value), null);
    assert.equal(validPreferences({ companionName: value }), false);
  }
  assert.equal(validPreferences({ companionName: 'Luna', url: 'http://arbitrary.invalid' }), false);
  for (const [language, expected] of Object.entries({ 'zh-CN': '霜铃 GPT', 'zh-TW': '霜鈴 GPT', en: 'Shuangling GPT' })) {
    assert.equal(displayName('', language), expected);
    assert.equal(displayName(null, language), expected);
    assert.equal(displayName('小鈴 Luna 🐉', language), '小鈴 Luna 🐉');
    assert.equal(browser.shuanglingName.displayName('小鈴 Luna 🐉', language), '小鈴 Luna 🐉');
  }
});

test('legacy and invalid saved names use defaults without rewriting existing preferences', async () => {
  const f = await fixture();
  assert.equal((await getLifecyclePreferences(f.options)).companionName, '');
  for (const companionName of [undefined, null, 'bad\nname', 'x'.repeat(25)]) {
    const saved = { language: 'zh-TW', retained: { setting: 42 }, ...(companionName === undefined ? {} : { companionName }) };
    await writeFile(f.paths.preferences, JSON.stringify(saved));
    const before = await readFile(f.paths.preferences);
    const preferences = await getLifecyclePreferences(f.options);
    assert.equal(preferences.companionName, '');
    assert.equal(preferences.language, 'zh-TW');
    assert.deepEqual(await readFile(f.paths.preferences), before);
  }
  assert.deepEqual(f.calls, { task: [], observer: 0 });
});

test('renaming persists across a new process while retaining all other settings and lifecycle state', async () => {
  const f = await fixture();
  const initial = { language: 'en', autoLaunch: true, ambientEnabled: false, ambientFrequency: 'quiet', retained: { selectedChat: 'fixture-chat', position: [12, 34] } };
  await writeFile(f.paths.preferences, JSON.stringify(initial));
  await markManualStop(f.options);
  const session = await readFile(f.paths.session);
  const desk = join(f.dataDir, 'desk.json'), bridge = join(f.dataDir, 'bridge-config.json');
  await writeFile(desk, '{"notes":[{"text":"saved bookmark"}],"focus":{"status":"idle"}}');
  await writeFile(bridge, '{"paused":true,"threadId":"fixture-chat"}');
  const preserved = { desk: await readFile(desk), bridge: await readFile(bridge) };
  const input = Object.freeze({ companionName: '  小鈴 e\u0301 🐉  ' });
  const named = await setLifecyclePreferences(f.options, input);
  assert.equal(named.companionName, '小鈴 é 🐉');
  assert.equal(input.companionName, '  小鈴 e\u0301 🐉  ');
  assert.deepEqual(JSON.parse(await readFile(f.paths.preferences)), { ...initial, companionName: '小鈴 é 🐉' });
  const program = `import {getLifecyclePreferences} from ${JSON.stringify(lifecycleUrl)}; console.log(JSON.stringify(await getLifecyclePreferences({projectRoot:${JSON.stringify(f.dataDir)},dataDir:${JSON.stringify(f.dataDir)},pluginEnabledImpl:()=>true})));`;
  const reloaded = JSON.parse((await execute(process.execPath, ['--input-type=module', '-e', program], { windowsHide: true, timeout: 10000 })).stdout);
  assert.equal(reloaded.companionName, '小鈴 é 🐉');
  await setLifecyclePreferences(f.options, { language: 'zh-TW' });
  assert.equal((await getLifecyclePreferences(f.options)).companionName, '小鈴 é 🐉');
  assert.equal((await setLifecyclePreferences(f.options, { companionName: '' })).companionName, '');
  assert.deepEqual(JSON.parse(await readFile(f.paths.preferences)), { ...initial, language: 'zh-TW', companionName: '' });
  assert.deepEqual(await readFile(f.paths.session), session);
  assert.deepEqual(await readFile(desk), preserved.desk);
  assert.deepEqual(await readFile(bridge), preserved.bridge);
  assert.deepEqual(f.calls, { task: [], observer: 0 });
  const final = await readFile(f.paths.preferences);
  for (const companionName of ['x'.repeat(25), 'bad\nname', {}, null]) await assert.rejects(setLifecyclePreferences(f.options, { companionName }), /invalid-preferences/);
  assert.deepEqual(await readFile(f.paths.preferences), final);
});

test('the authenticated settings endpoint accepts only the fixed valid name preference', async () => {
  const f = await fixture();
  const ui = await startSettings({ getState: () => ({}), getUsage: () => ({}), getThreads: () => [], update: () => ({}),
    getAppearance: () => ({}), setAppearance: () => ({}), shutdown: () => {},
    getPreferences: () => getLifecyclePreferences(f.options), setPreferences: input => setLifecyclePreferences(f.options, input) });
  const request = (input, auth = true) => fetch(`http://127.0.0.1:${ui.port}/api/preferences`, { method: 'POST', headers: { 'content-type': 'application/json', ...(auth ? { 'x-shuangling-token': ui.token } : {}) }, body: JSON.stringify(input) });
  try {
    assert.equal((await request({ companionName: '未经授权' }, false)).status, 403);
    const saved = await request({ companionName: '  Luna 🐉  ' });
    assert.equal(saved.status, 200);
    assert.equal((await saved.json()).companionName, 'Luna 🐉');
    const before = await readFile(f.paths.preferences);
    for (const input of [{ companionName: 'x'.repeat(25) }, { companionName: 'bad\nname' }, { companionName: 'valid', path: 'arbitrary' }]) assert.equal((await request(input)).status, 400);
    assert.deepEqual(await readFile(f.paths.preferences), before);
    assert.deepEqual(f.calls, { task: [], observer: 0 });
  } finally { await ui.close(); }
});
