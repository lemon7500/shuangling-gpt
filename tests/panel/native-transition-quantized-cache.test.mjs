import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const api = createRequire(import.meta.url)('../../vendor/dsh-pet/runtime/electron-helper/shuangling-handoff.js');
const base = 'file:///qa/immutable-media/';

function readingFixture() {
  let now = 0, next = 0;
  const callbacks = new Map(), canvases = [], displayed = [];
  const host = {
    performance: { now: () => now },
    requestAnimationFrame(callback) { const id = ++next; callbacks.set(id, callback); return id; },
    cancelAnimationFrame(id) { callbacks.delete(id); },
  };
  const document = { defaultView: host, createElement(type) {
    assert.equal(type, 'canvas');
    const canvas = { width: 0, height: 0, frame: null };
    canvas.getContext = () => ({ drawImage(input) { canvas.frame = input.frame; } });
    canvases.push(canvas); return canvas;
  } };
  const surface = { ownerDocument: document, width: 1280, height: 720, frame: 0 };
  surface.getContext = () => ({ save() {}, restore() {}, drawImage(input) {
    surface.frame = input.frame; displayed.push({ frame: input.frame, at: now });
  } });
  const video = { petAnimationSource: base + 'reading.webm', petOutlineAssetName: 'reading',
    petPlaybackGeneration: 7, videoWidth: 1280, videoHeight: 720, readyState: 4,
    petPaintedMediaTime: 0, currentTime: 0, playbackRate: 1, paused: false, seeking: false,
    loop: false, ended: false, pause() { this.paused = true; }, play() { this.paused = false; return Promise.resolve(); },
  };
  const sprite = { front: 0, videoA: video, videoB: {}, videoSurface: surface, assetBase: base,
    isShuanglingProfile: () => true, stopVideoPaint() {}, stopMove() {}, squashRef: null,
  };
  const handoff = api.create(sprite); handoff.onCommit(video, 7);
  return { canvases, displayed, handoff, video,
    paint(frame) {
      // WebM's real millisecond PTS alternates .042/.083/.125 at 24 fps.
      const time = Math.round(frame * 1000 / 24) / 1000;
      surface.frame = frame; video.currentTime = video.petPaintedMediaTime = time;
      handoff.capture(video, time);
    },
    async tick(delta) {
      now += delta; const pending = [...callbacks.values()]; callbacks.clear();
      for (const callback of pending) callback(now);
      await Promise.resolve(); await Promise.resolve();
    },
  };
}

test('millisecond reading PTS retains the intended two-native-frame anchors within the existing byte budget', () => {
  const f = readingFixture();
  for (let frame = 1; frame <= 119; frame++) f.paint(frame);
  assert.deepEqual(f.canvases.map(canvas => canvas.frame), [...Array.from({ length: 60 }, (_, index) => index * 2), 119]);
  assert.ok(f.canvases.length <= 66);
  assert.ok(f.canvases.reduce((total, canvas) => total + canvas.width * canvas.height * 4, 0) <= api.MAX_BYTES);
  f.handoff.dispose();
});

test('an early reading interruption returns over the intended genuine frames instead of accidentally skipping each third frame', async () => {
  const f = readingFixture();
  for (let frame = 1; frame <= 48; frame++) f.paint(frame);
  let completed = false;
  f.handoff.request({ anim: 'running' }, () => { completed = true; });
  for (let elapsed = 0; elapsed < 1700; elapsed += 5) await f.tick(5);
  assert.equal(completed, true);
  assert.deepEqual(f.displayed.map(row => row.frame), Array.from({ length: 24 }, (_, index) => 46 - index * 2));
  const intervals = f.displayed.slice(1).map((row, index) => row.at - f.displayed[index].at);
  assert.ok(Math.max(...intervals) <= 70, '24 fps / stride 2 at 1.25x returns at about 66.7ms per real frame');
  f.handoff.dispose();
});
