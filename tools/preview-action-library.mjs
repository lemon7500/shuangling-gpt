// Export short, silent documentation previews from the shipped VP9 alpha tracks.
// Requires FFmpeg with libvpx-vp9. No desktop process or user profile is opened.
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const { animations } = JSON.parse(await readFile(join(root, 'windows/action-library.json'), 'utf8'));
const previews = [
  ['frost-swing', 350, 76, 'EDE8F5'],
  ['frost-butterfly', 304, 76, '373249'],
  ['flower-care', 294, 76, 'EDE8F5'],
];
for (const [name, x, y, color] of previews) {
  const input = join(root, 'windows/assets/shuangling', name + '.webm');
  const output = join(root, 'docs/media', name + '.gif');
  const row = animations.find(a => a.name === name);
  if (!row || row.fps !== 24 || createHash('sha256').update(await readFile(input)).digest('hex') !== row.webmSha256) {
    throw new Error('Unexpected source: ' + name);
  }
  const [left, top, right, bottom] = row.alphaBounds;
  if (left < x || top < y || right >= x + 640 || bottom >= y + 640) throw new Error('Unsafe crop: ' + name);
  const filters = [
    '[0:v]crop=640:640:' + x + ':' + y + ',setpts=PTS-STARTPTS,fps=12,format=rgba[pet]',
    'color=c=0x' + color + ':s=640x640:r=12[bg]',
    '[bg][pet]overlay=shortest=1:format=auto,scale=240:240:flags=lanczos,setsar=1,format=rgb24,split[a][b]',
    '[a]palettegen=max_colors=160[pal]',
    '[b][pal]paletteuse=dither=bayer:bayer_scale=4[out]',
  ].join(';');
  const proc = spawnSync(process.env.FFMPEG || 'ffmpeg', [
    '-hide_banner', '-loglevel', 'error', '-y', '-c:v', 'libvpx-vp9', '-i', input,
    '-filter_complex', filters, '-map', '[out]', '-an', '-loop', '0', output,
  ], { windowsHide: true, stdio: 'inherit', timeout: 180000 });
  if (proc.error || proc.status !== 0) throw proc.error || new Error('Export failed: ' + name);
  console.log(name, (await stat(output)).size);
}
