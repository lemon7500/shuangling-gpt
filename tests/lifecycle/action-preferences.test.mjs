import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { getLifecyclePreferences, setLifecyclePreferences } from '../../src/lifecycle/index.mjs';
import { validPreferences } from '../../src/lifecycle/preferences.mjs';
import { DEFAULT_ACTION_PREFERENCES, normalizeActionPreferences, validActionPreferences } from '../../src/lifecycle/action-preferences.mjs';

test('legacy preferences gain read-only action defaults; nested edits persist without resetting names, language or other groups', async () => {
  const dataDir = await mkdtemp(join(tmpdir(), 'shuangling-action-prefs-'));
  const file = join(dataDir, 'plugin-config.json'), tasks = [];
  const options = { projectRoot: dataDir, dataDir, pluginEnabledImpl: async () => true, taskController: async command => tasks.push(command) };
  const legacy = { language: 'en', companionName: '霜鈴 🐉', autoLaunch: false, ambientFrequency: 'quiet', ambientEnabled: false, untouched: { position: 42 } };
  await writeFile(file, JSON.stringify(legacy));
  assert.deepEqual((await getLifecyclePreferences(options)).actionPreferences, DEFAULT_ACTION_PREFERENCES);
  assert.deepEqual(JSON.parse(await readFile(file, 'utf8')), legacy, 'reading defaults never migrates or rewrites settings');
  await setLifecyclePreferences(options, { actionPreferences: { ambient: { reading: 'prefer' }, variants: { running: 'classic' } } });
  await setLifecyclePreferences(options, { actionPreferences: { ambient: { 'looking-around': 'off' } } });
  const reopened = await getLifecyclePreferences({ ...options });
  assert.deepEqual(reopened.actionPreferences, {
    ambient: { reading: 'prefer', 'looking-around': 'off', 'stretching-wings': 'normal' },
    variants: { running: 'classic', review: 'auto', waiting: 'auto' },
  });
  for (const [key, value] of Object.entries(legacy)) assert.deepEqual(reopened[key] ?? JSON.parse(await readFile(file, 'utf8'))[key], value, key);
  await setLifecyclePreferences(options, { language: 'zh-TW' });
  assert.deepEqual((await getLifecyclePreferences(options)).actionPreferences, reopened.actionPreferences);
  assert.deepEqual(tasks, [], 'action/language edits never install a task or alter lifecycle');
});

test('serialized partial saves merge inside the lifecycle lock and reject unsafe nested fields before writing', async () => {
  const dataDir = await mkdtemp(join(tmpdir(), 'shuangling-action-merge-'));
  const options = { projectRoot: dataDir, dataDir, pluginEnabledImpl: async () => true };
  await Promise.all([
    setLifecyclePreferences(options, { actionPreferences: { ambient: { reading: 'rare' } } }),
    setLifecyclePreferences(options, { actionPreferences: { ambient: { 'stretching-wings': 'off' }, variants: { review: 'current' } } }),
  ]);
  const preferences = await getLifecyclePreferences(options);
  assert.equal(preferences.actionPreferences.ambient.reading, 'rare');
  assert.equal(preferences.actionPreferences.ambient['stretching-wings'], 'off');
  assert.equal(preferences.actionPreferences.variants.review, 'current');
  const file = join(dataDir, 'plugin-config.json'), before = await readFile(file, 'utf8');
  for (const actionPreferences of [null, [], {}, { ambient: {} }, { variants: {} }, { ambient: { idle: 'off' } },
    { ambient: { reading: 'always' } }, { variants: { running: 'off' } }, { variants: { 'running-classic': 'classic' } },
    { url: 'file:///private' }, { ambient: { reading: 'normal', path: '../private' } }, JSON.parse('{"ambient":{"__proto__":"off"}}')]) {
    assert.equal(validActionPreferences(actionPreferences), false);
    assert.equal(validPreferences({ actionPreferences }), false);
    await assert.rejects(setLifecyclePreferences(options, { actionPreferences }), /invalid-preferences/);
    assert.equal(await readFile(file, 'utf8'), before);
  }
});

test('stored malformed preferences normalize only fixed keys and never share mutable default objects', () => {
  const value = normalizeActionPreferences({ ambient: { reading: 'off', idle: 'off', 'looking-around': null }, variants: { review: 'classic', waiting: 'invalid' } });
  assert.equal(value.ambient.reading, 'off'); assert.equal(value.ambient['looking-around'], 'normal');
  assert.equal(value.variants.review, 'classic'); assert.equal(value.variants.waiting, 'auto'); assert.equal(value.ambient.idle, undefined);
  value.ambient.reading = 'prefer';
  assert.equal(normalizeActionPreferences(null).ambient.reading, 'normal');
});
