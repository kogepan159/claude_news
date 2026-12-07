// Usage: node scripts/render_weekly.mjs weekly.json OUTDIR
// 週まとめの横長動画（1920x1080）を書き出す:
//   weekly.mp4      映像だけ（無音）
//   weekly_bgm.mp4  ナレーション＋小さめの BGM 付き（YouTube にはこちら）
//   thumb.png       サムネイル（1280x720）
//   chapters.txt    YouTube の概要欄に貼るチャプター（0:00 形式）
//   timing.json     全体の秒数と場面ごとの長さ
import {bundle} from '@remotion/bundler';
import {renderMedia, renderStill, selectComposition} from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';
import {narrate, mixAudio, browserExecutable, FPS} from './narrate.mjs';

const [, , propsPath, outDir] = process.argv;
if (!propsPath || !outDir) { console.error('Usage: node scripts/render_weekly.mjs weekly.json OUTDIR'); process.exit(1); }
const props = JSON.parse(fs.readFileSync(propsPath, 'utf8'));
fs.mkdirSync(outDir, {recursive: true});

// src/Weekly.tsx の WEEKLY_MIN と同じ値
const MIN = {title: 150, feature: 300, news: 300, outro: 150};
const {sceneFrames, narrFrames, clips, total} = narrate(
  props.scenes.map((s) => ({id: s.id, text: s.narration, minFrames: MIN[s.kind]})), outDir, props.readings);
props.sceneFrames = sceneFrames;
props.narrFrames = narrFrames;

const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const comp = await selectComposition({serveUrl, id: 'Weekly', inputProps: props, browserExecutable});
const silent = path.join(outDir, 'weekly.mp4');
await renderMedia({serveUrl, composition: comp, codec: 'h264', outputLocation: silent, inputProps: props, browserExecutable, crf: 20, imageFormat: 'jpeg', jpegQuality: 90, muted: true});
mixAudio({silent, clips, total, outDir, out: path.join(outDir, 'weekly_bgm.mp4'), bgmVolume: 0.12});

const thumb = await selectComposition({serveUrl, id: 'WeeklyThumb', inputProps: props, browserExecutable});
await renderStill({serveUrl, composition: thumb, output: path.join(outDir, 'thumb.png'), inputProps: props, browserExecutable});

// チャプター（YouTube は 0:00 から始まり、各10秒以上が必要）
const fmt = (sec) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
let at = 0, ch = 0;
const lines = [];
for (const s of props.scenes) {
  const label = s.kind === 'title' ? 'はじめに' : s.kind === 'outro' ? 'おわりに' : `第${++ch}章 ${s.chapter ?? s.title ?? ''}`;
  lines.push(`${fmt(at)} ${label}`);
  at += sceneFrames[s.id] / FPS;
}
fs.writeFileSync(path.join(outDir, 'chapters.txt'), lines.join('\n') + '\n');
fs.writeFileSync(path.join(outDir, 'timing.json'), JSON.stringify({total, sceneFrames, narrFrames}, null, 2));
console.log('done', outDir, `${total.toFixed(1)}s`);
