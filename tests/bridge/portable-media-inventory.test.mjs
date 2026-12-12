import test from 'node:test';
import assert from 'node:assert/strict';
import { copyFile, mkdir, mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import * as contract from '../../windows/outline-contract.mjs';
import library from '../../vendor/dsh-pet/runtime/electron-helper/shuangling-action-library.cjs';
import { inspectPackagedActionLibrary, validatePackagedAnimationInventory } from '../../tools/portable-media-inventory.mjs';

const { CORE_ANIMATIONS, AMBIENT_ANIMATIONS, MANUAL_VARIANTS, DRAG_ANIMATIONS } = contract;
const metadata = names => ({ animations: names.map(name => ({ name })) });
const oldContract = { verifyOutlineAssetContract() {} };
const newContract = { ...oldContract, CORE_ANIMATIONS, AMBIENT_ANIMATIONS };
const variantContract = { ...newContract, MANUAL_VARIANTS };
const dragContract = { ...variantContract, DRAG_ANIMATIONS };
const run = promisify(execFile);

test('source checkout contains the ten reviewed manual clips with their exact registered hashes', async () => {
  const inventory = await inspectPackagedActionLibrary(fileURLToPath(new URL('../../', import.meta.url)), contract);
  assert.equal(inventory.profiles.length, 10);
  assert.deepEqual(inventory.profiles.map(row => row.name), library.LIBRARY_ANIMATIONS);
});

test('portable plan includes both inventories and rejects incomplete or altered media without building a package', async t => {
  const root = await mkdtemp(join(tmpdir(), 'shuangling-package-plan-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const helper = 'vendor/dsh-pet/runtime/electron-helper';
  for (const dir of ['tools/licenses', 'windows/assets/shuangling', 'reports', helper]) await mkdir(join(root, dir), { recursive: true });
  for (const file of ['tools/package-windows.mjs', 'tools/portable-media-inventory.mjs', 'windows/outline-contract.mjs', helper + '/shuangling-action-library.cjs']) {
    await copyFile(new URL('../../' + file, import.meta.url), join(root, file));
  }
  await writeFile(join(root, 'package.json'), JSON.stringify({ version: '1.9.0', type: 'module' }));
  await writeFile(join(root, 'vendor/dsh-pet/package.json'), JSON.stringify({ name: 'isolated-fixture', version: '1.0.0', dependencies: {} }));
  await writeFile(join(root, 'tools/licenses/sources.json'), JSON.stringify({ schema: 'shuangling-license-supplements-v1', sources: [] }));
  const assets = JSON.parse(await readFile(new URL('../../reports/windows-assets.json', import.meta.url), 'utf8'));
  const manifest = join(root, 'reports/windows-assets.json');
  await writeFile(manifest, JSON.stringify(assets));
  // A package predating the library needs neither a registry nor additional files.
  assert.deepEqual((await inspectPackagedActionLibrary(root, dragContract)).files, []);
  await assert.rejects(inspectPackagedActionLibrary(root, contract), /Missing action library/);
  const registry = join(root, 'windows/action-library.json');
  const bytes = Buffer.alloc(2048, 7);
  const webmSha256 = createHash('sha256').update(bytes).digest('hex');
  const rows = library.LIBRARY_ANIMATIONS.map(name => ({ name, webmSha256, frames: 192, fps: 24, durationMs: 8000 }));
  const asset = name => join(root, 'windows/assets/shuangling', name + '.webm');
  for (const row of rows) await writeFile(asset(row.name), bytes);
  for (const invalid of [rows.slice(1), [rows[1], ...rows.slice(1)], [...rows, { ...rows[0], name: '../unknown' }]]) {
    await writeFile(registry, JSON.stringify({ animations: invalid }));
    await assert.rejects(inspectPackagedActionLibrary(root, contract), /action library inventory/);
  }
  await writeFile(registry, JSON.stringify({ animations: rows }));
  await assert.rejects(inspectPackagedActionLibrary(root, dragContract), /launcher contract/);
  const plan = () => run(process.execPath, [join(root, 'tools/package-windows.mjs'), '--plan'], { windowsHide: true });
  const result = JSON.parse((await plan()).stdout);
  const baseline = [...CORE_ANIMATIONS, ...AMBIENT_ANIMATIONS, ...MANUAL_VARIANTS, ...DRAG_ANIMATIONS];
  assert.equal(assets.animations.length, baseline.length);
  const expected = [...baseline, ...library.LIBRARY_ANIMATIONS];
  assert.ok(result.sourceFiles.includes('windows/action-library.json'));
  assert.deepEqual(result.sourceFiles.filter(file => file.endsWith('.webm')).sort(), expected.map(name => `windows/assets/shuangling/${name}.webm`).sort());
  await assert.rejects(stat(join(root, 'release')), { code: 'ENOENT' });
  await writeFile(asset(rows[0].name), Buffer.alloc(bytes.length, 8));
  await assert.rejects(plan(), error => /media identity mismatch: frost-swing/.test(error.stderr));
  await writeFile(asset(rows[0].name), bytes);
  assets.animations = assets.animations.filter(row => row.name !== 'drag-lower');
  await writeFile(manifest, JSON.stringify(assets));
  await assert.rejects(plan(), error => /inventory/.test(error.stderr));
  await assert.rejects(stat(join(root, 'release')), { code: 'ENOENT' });
});

test('legacy nine-clip packages remain supported without new exported constants', () => {
  const result = validatePackagedAnimationInventory(metadata(CORE_ANIMATIONS), oldContract);
  assert.equal(result.names.length, 9);
  assert.equal(result.legacyContract, true);
  assert.throws(() => validatePackagedAnimationInventory(metadata([...CORE_ANIMATIONS, 'looking-around']), oldContract), /inventory/);
});

test('new packages validate their own accepted subset rather than the source current count', () => {
  for (const names of [CORE_ANIMATIONS, [...CORE_ANIMATIONS, 'looking-around', 'stretching-wings'], [...CORE_ANIMATIONS, ...AMBIENT_ANIMATIONS]]) {
    const result = validatePackagedAnimationInventory(metadata(names), newContract);
    assert.deepEqual(result.names, names);
    assert.equal(result.legacyContract, false);
  }
});

test('duplicate, unknown or missing required clips cannot pass by matching a count', () => {
  for (const names of [
    CORE_ANIMATIONS.slice(1),
    [...CORE_ANIMATIONS, 'idle'],
    [...CORE_ANIMATIONS, 'unreviewed'],
    [...CORE_ANIMATIONS.slice(1), 'looking-around'],
  ]) assert.throws(() => validatePackagedAnimationInventory(metadata(names), newContract), /inventory/);
});

test('classic manual alternatives are supported only by packages that declare them', () => {
  const names = [...CORE_ANIMATIONS, 'looking-around', 'stretching-wings', ...MANUAL_VARIANTS];
  assert.deepEqual(validatePackagedAnimationInventory(metadata(names), variantContract).names, names);
  assert.throws(() => validatePackagedAnimationInventory(metadata(names), newContract), /inventory/);
  assert.throws(() => validatePackagedAnimationInventory(metadata([...names, 'running-classic']), variantContract), /inventory/);
  for (const manual of [['../running-classic'], ['unreviewed'], ['review-classic', 'review-classic'], null]) {
    assert.throws(() => validatePackagedAnimationInventory(metadata(CORE_ANIMATIONS), { ...newContract, MANUAL_VARIANTS: manual }), /manual/);
  }
});

test('internal drag clips require a declared complete triplet while older inventories remain valid', () => {
  const baseline = [...CORE_ANIMATIONS, ...AMBIENT_ANIMATIONS, ...MANUAL_VARIANTS];
  const full = [...baseline, ...DRAG_ANIMATIONS];
  assert.deepEqual(validatePackagedAnimationInventory(metadata(full), dragContract).names, full);
  assert.deepEqual(validatePackagedAnimationInventory(metadata(baseline), dragContract).names, baseline);
  assert.deepEqual(validatePackagedAnimationInventory(metadata(CORE_ANIMATIONS), { ...newContract, DRAG_ANIMATIONS: [] }).names, CORE_ANIMATIONS);
  assert.throws(() => validatePackagedAnimationInventory(metadata(full), variantContract), /inventory/);
  for (const extras of [DRAG_ANIMATIONS.slice(0, 1), DRAG_ANIMATIONS.slice(1), [...DRAG_ANIMATIONS, 'drag-drop'], [...DRAG_ANIMATIONS, 'drag-hover']]) {
    assert.throws(() => validatePackagedAnimationInventory(metadata([...baseline, ...extras]), dragContract), /inventory/);
  }
  for (const drag of [DRAG_ANIMATIONS.slice(0, 2), [...DRAG_ANIMATIONS, 'drag-drop'], ['drag-lift', 'drag-hover', 'drag-hover'], ['../drag-lift', 'drag-hover', 'drag-lower'], null]) {
    assert.throws(() => validatePackagedAnimationInventory(metadata(baseline), { ...variantContract, DRAG_ANIMATIONS: drag }), /drag animation contract/);
  }
});

test('malformed package capability exports fail instead of expanding the whitelist', () => {
  for (const contract of [
    {}, { ...oldContract, CORE_ANIMATIONS },
    { ...newContract, CORE_ANIMATIONS: [...CORE_ANIMATIONS, 'other'] },
    { ...newContract, AMBIENT_ANIMATIONS: ['unreviewed'] },
    { ...newContract, AMBIENT_ANIMATIONS: ['reading', 'reading'] },
  ]) assert.throws(() => validatePackagedAnimationInventory(metadata(CORE_ANIMATIONS), contract));
});
