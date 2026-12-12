'use strict';

// This list is a ceiling, not an inventory. Only the launcher may offer
// individual names after verifying both the reviewed file and runtime copy.
const LIBRARY_ANIMATIONS = Object.freeze([
  'frost-swing', 'gentle-curtsy', 'frost-butterfly', 'cushion-rest', 'eaves-bell',
  'flower-care', 'journal-seal', 'snowfinch-passing', 'autumn-leaf-sweep', 'desk-side-step',
]);

function libraryProfile(name, row) {
  if (!LIBRARY_ANIMATIONS.includes(name) || row?.name !== name ||
      typeof row.webmSha256 !== 'string' || !/^[a-f0-9]{64}$/.test(row.webmSha256) ||
      !Number.isSafeInteger(row.frames) || row.frames < 2 || row.frames > 24 * 60 ||
      row.fps !== 24 || !Number.isFinite(row.durationMs) ||
      Math.abs(row.durationMs - row.frames * 1000 / row.fps) > 1) return null;
  const bounds = row.alphaBounds ?? [0, 0, 1279, 719];
  if (!Array.isArray(bounds) || bounds.length !== 4 || !bounds.every(Number.isSafeInteger)) return null;
  const [left, top, right, bottom] = bounds;
  if (left < 0 || top < 0 || right >= 1280 || bottom >= 720 || right <= left || bottom <= top) return null;
  // Inclusive extrema measured across the entire clip, including flying
  // props. Never crop the drawing to the standing pose's smaller apron.
  const x = Math.max(0, left - 16), y = Math.max(0, top - 16);
  return {
    name, frames: row.frames, fps: row.fps, durationMs: row.durationMs, webmSha256: row.webmSha256,
    alphaBounds: [...bounds],
    sourceRect: [x, y, Math.min(right + 17, 1280) - x, Math.min(bottom + 17, 720) - y],
  };
}

module.exports = { LIBRARY_ANIMATIONS, libraryProfile };
