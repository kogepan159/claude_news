// Usage: node scripts/render.mjs feature.json OUTDIR
// OUTDIR に次を書き出す:
//   short.mp4      映像だけ（無音）
//   short_bgm.mp4  ナレーション＋小さめの BGM 付き（SNS にはこちら。narration がなければ BGM だけ）
//   card_01.png〜card_03.png（ニュースがあれば card_04.png も）
//   timing.json    全体の秒数と場面ごとの長さ
// narration の読み上げには macOS の say（既定は Kyoko (Enhanced)、なければ Kyoko）を使う。環境変数 VOICE / RATE で変えられる。
import {bundle} from '@remotion/bundler';
import {renderMedia, renderStill, selectComposition} from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';
import {narrate, mixAudio, browserExecutable} from './narrate.mjs';

const [, , propsPath, outDir] = process.argv;
if (!propsPath || !outDir) { console.error('Usage: node scripts/render.mjs feature.json OUTDIR'); process.exit(1); }
const props = JSON.parse(fs.readFileSync(propsPath, 'utf8'));
fs.mkdirSync(outDir, {recursive: true});

// src/theme.ts と同じ値
const DEFAULT_FRAMES = {hook: 75, what: 135, stat: 105, steps: 180, forWho: 90, news: 150, end: 90};
const scenes = ['hook', 'what', ...(props.stat ? ['stat'] : []), 'steps', 'forWho', ...(props.news?.length ? ['news'] : []), 'end'];

const {sceneFrames, narrFrames, clips, total} = narrate(
  scenes.map((k) => ({id: k, text: props.narration?.[k], minFrames: DEFAULT_FRAMES[k]})), outDir, props.readings);
props.sceneFrames = sceneFrames;
props.narrFrames = narrFrames;

const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const short = await selectComposition({serveUrl, id: 'Short', inputProps: props, browserExecutable});
const silent = path.join(outDir, 'short.mp4');
await renderMedia({serveUrl, composition: short, codec: 'h264', outputLocation: silent, inputProps: props, browserExecutable, crf: 18, imageFormat: 'jpeg', jpegQuality: 92, muted: true});
mixAudio({silent, clips, total, outDir, out: path.join(outDir, 'short_bgm.mp4')});

const pages = ['cover', 'steps', 'end', ...(props.news?.length ? ['news'] : [])];
for (const [i, page] of pages.entries()) {
  const p = {...props, page};
  const card = await selectComposition({serveUrl, id: 'Card', inputProps: p, browserExecutable});
  await renderStill({serveUrl, composition: card, output: path.join(outDir, `card_0${i + 1}.png`), inputProps: p, browserExecutable});
}
fs.writeFileSync(path.join(outDir, 'timing.json'), JSON.stringify({total, sceneFrames, narrFrames}, null, 2));
console.log('done', outDir, `${total.toFixed(1)}s`);
