// Usage: node scripts/render.mjs feature.json OUTDIR
// OUTDIR に次を書き出す:
//   short.mp4      映像だけ（無音）
//   short_bgm.mp4  ナレーション＋小さめの BGM 付き（SNS にはこちら。narration がなければ BGM だけ）
//   card_01.png〜card_03.png（ニュースがあれば card_04.png も）
// narration の読み上げには macOS の say（既定 Kyoko）を使う。環境変数 VOICE / RATE で変えられる。
import {bundle} from '@remotion/bundler';
import {renderMedia, renderStill, selectComposition} from '@remotion/renderer';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const [, , propsPath, outDir] = process.argv;
if (!propsPath || !outDir) { console.error('Usage: node scripts/render.mjs feature.json OUTDIR'); process.exit(1); }
const props = JSON.parse(fs.readFileSync(propsPath, 'utf8'));
fs.mkdirSync(outDir, {recursive: true});
const candidates = [process.env.REMOTION_BROWSER,
  '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell'].filter(Boolean);
const browserExecutable = candidates.find((p) => fs.existsSync(p)) ?? null;

// src/theme.ts と同じ値
const FPS = 30, NARR_DELAY = 6, NARR_TAIL = 12;
const DEFAULT_FRAMES = {hook: 75, what: 135, stat: 105, steps: 180, forWho: 90, news: 150, end: 90};
const scenes = ['hook', 'what', ...(props.stat ? ['stat'] : []), 'steps', 'forWho', ...(props.news?.length ? ['news'] : []), 'end'];

// 読み上げで読み違えやすい語（字幕はそのまま、音声だけ置き換える）
const READINGS = {
  'Claude Code': 'クロード コード', 'Claude': 'クロード', 'Anthropic': 'アンソロピック', 'Apple Watch': 'アップルウォッチ',
  'iPhone': 'アイフォーン', 'Android': 'アンドロイド', 'Opus': 'オーパス', 'Sonnet': 'ソネット', 'Haiku': 'ハイク',
  'Fable': 'フェイブル', 'MCP': 'エムシーピー', 'API': 'エーピーアイ', 'AI': 'エーアイ', 'Gmail': 'ジーメール',
  'Google': 'グーグル', 'Slack': 'スラック', 'Chrome': 'クローム', 'GitHub': 'ギットハブ', 'Pro': 'プロ',
  'Max': 'マックス', 'Team': 'チーム', 'Enterprise': 'エンタープライズ', 'Free': 'フリー',
  ...(props.readings ?? {}),
};
const esc = (k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// 英字の語は前後が英字でないときだけ置き換える（OpenAI の AI などを壊さない）
const toReading = (t) => Object.keys(READINGS).sort((a, b) => b.length - a.length)
  .reduce((s, k) => s.replace(new RegExp(`(?<![A-Za-z])${esc(k)}(?![A-Za-z])`, 'g'), READINGS[k]), t);

const probe = (f) => parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString());
const voice = process.env.VOICE || 'Kyoko';
const rate = process.env.RATE || '200';

const sceneFrames = {}, narrFrames = {}, clips = [];
let start = 0;
for (const k of scenes) {
  const text = props.narration?.[k];
  let len = DEFAULT_FRAMES[k];
  if (text) {
    const f = path.join(outDir, `n_${k}.aiff`);
    execFileSync('say', ['-v', voice, '-r', rate, '-o', f, toReading(text)]);
    const sec = probe(f);
    narrFrames[k] = Math.ceil(sec * FPS);
    len = Math.max(len, NARR_DELAY + narrFrames[k] + NARR_TAIL);
    clips.push({f, at: (start + NARR_DELAY) / FPS});
  }
  sceneFrames[k] = len;
  start += len;
}
const total = start / FPS;
props.sceneFrames = sceneFrames;
props.narrFrames = narrFrames;

const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const short = await selectComposition({serveUrl, id: 'Short', inputProps: props, browserExecutable});
const silent = path.join(outDir, 'short.mp4');
await renderMedia({serveUrl, composition: short, codec: 'h264', outputLocation: silent, inputProps: props, browserExecutable, crf: 18, imageFormat: 'jpeg', jpegQuality: 92, muted: true});

// 音声：ナレーションを場面の頭に合わせて並べ、BGM を小さく重ねる
const bgm = path.join(outDir, 'bgm.wav');
execFileSync('python3', ['scripts/make_bgm.py', bgm, String(total)]);
const out = path.join(outDir, 'short_bgm.mp4');
const ff = ['-loglevel', 'error', '-y', '-i', silent, '-i', bgm];
let filter;
if (clips.length) {
  clips.forEach((c) => ff.push('-i', c.f));
  const delayed = clips.map((c, i) => `[${i + 2}:a]aresample=44100,aformat=channel_layouts=stereo,adelay=${Math.round(c.at * 1000)}:all=1[n${i}]`).join(';');
  const mixN = clips.map((_, i) => `[n${i}]`).join('');
  filter = `${delayed};${mixN}amix=inputs=${clips.length}:normalize=0,apad[narr];[1:a]volume=0.16[b];[narr][b]amix=inputs=2:normalize=0:duration=longest,atrim=0:${total},loudnorm=I=-16:TP=-1.5:LRA=11[a]`;
} else {
  filter = `[1:a]atrim=0:${total},loudnorm=I=-16:TP=-1.5:LRA=11[a]`;
}
ff.push('-filter_complex', filter, '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '44100', '-t', String(total), out);
execFileSync('ffmpeg', ff);

const pages = ['cover', 'steps', 'end', ...(props.news?.length ? ['news'] : [])];
for (const [i, page] of pages.entries()) {
  const p = {...props, page};
  const card = await selectComposition({serveUrl, id: 'Card', inputProps: p, browserExecutable});
  await renderStill({serveUrl, composition: card, output: path.join(outDir, `card_0${i + 1}.png`), inputProps: p, browserExecutable});
}
fs.writeFileSync(path.join(outDir, 'timing.json'), JSON.stringify({total, sceneFrames, narrFrames}, null, 2));
console.log('done', outDir, `${total.toFixed(1)}s`);
