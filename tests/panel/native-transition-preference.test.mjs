import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../../vendor/dsh-pet/runtime/electron-helper/sprite.js', import.meta.url), 'utf8');
function fixture() {
  const context = vm.createContext({
    SHUANGLING_PROFILE: true, Math,
    window: { __dshPetDebug: {} },
    S: { isNoMirrorAnimation: () => false },
    ShuanglingManualVariants: { logicalName: name => name.replace(/-classic$/, '') },
  });
  vm.runInContext(source + '\nthis.prototype = PetSprite.prototype;', context);
  const played = [], selected = [], control = [], p = Object.create(context.prototype);
  Object.assign(p, {
    animations: { categories: [], moves: { actions: [] } }, pending: null,
    nativePanelSession: 12, nativePanelInteraction: null,
    isShuanglingProfile: () => true, closeMenu() {}, stopMove() {}, stopThrow() {},
    canContinueRunMove: () => false,
    beginInteraction(...args) { control.push(args); }, yieldUserControl() {},
    playOnce(...args) { played.push(args); },
    manualVariantSelector: {
      select(leaf, random, preference) {
        selected.push({ preference, random });
        return { ...leaf, anim: preference === 'classic' ? 'review-classic' : 'review' };
      },
    },
  });
  return { p, played, selected, control };
}

test('native panel carries its already chosen preference into the immediate manual action', () => {
  for (const preference of ['auto', 'current', 'classic']) {
    const f = fixture();
    f.p.onNativePanelEvent({ session: 12, kind: 'command', command: { type: 'animation', name: 'review', variantPreference: preference } });
    assert.equal(f.selected.length, 1);
    assert.equal(f.selected[0].preference, preference);
    assert.equal(f.selected[0].random, Math.random);
    assert.equal(f.played[0][0], preference === 'classic' ? 'review-classic' : 'review');
    assert.equal(f.played[0][3], true, 'retains manual playback and existing handoff route');
    assert.deepEqual(f.control, [['menu', 'blocked', false]]);
  }
});

test('stale panel events and authenticated task actions cannot acquire a manual variant preference', () => {
  const f = fixture();
  f.p.onNativePanelEvent({ session: 11, kind: 'command', command: { type: 'animation', name: 'review', variantPreference: 'classic' } });
  assert.equal(f.played.length, 0);
  f.p.onMenuAction({ anim: 'review', playbackId: 'verified-task', variantPreference: 'classic' });
  assert.equal(f.selected.length, 0);
  assert.equal(f.played[0][0], 'review');
  assert.equal(f.played[0][1], 'verified-task');
  assert.equal(f.played[0][3], false);
});
