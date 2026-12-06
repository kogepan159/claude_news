// Usage: node scripts/render.mjs feature.json OUTDIR
// OUTDIR に short.mp4（無音）と card_01.png〜card_03.png（ニュースがあれば card_04.png も）を書き出す
import {bundle} from '@remotion/bundler';
import {renderMedia, renderStill, selectComposition} from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';

const [, , propsPath, outDir] = process.argv;
if (!propsPath || !outDir) { console.error('Usage: node scripts/render.mjs feature.json OUTDIR'); process.exit(1); }
const props = JSON.parse(fs.readFileSync(propsPath, 'utf8'));
fs.mkdirSync(outDir, {recursive: true});
const candidates = [process.env.REMOTION_BROWSER,
  '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell'].filter(Boolean);
const browserExecutable = candidates.find((p) => fs.existsSync(p)) ?? null;

const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const short = await selectComposition({serveUrl, id: 'Short', inputProps: props, browserExecutable});
await renderMedia({serveUrl, composition: short, codec: 'h264', outputLocation: path.join(outDir, 'short.mp4'), inputProps: props, browserExecutable, crf: 18, imageFormat: 'jpeg', jpegQuality: 92});
const pages = ['cover', 'steps', 'end', ...(props.news && props.news.length ? ['news'] : [])];
for (const [i, page] of pages.entries()) {
  const p = {...props, page};
  const card = await selectComposition({serveUrl, id: 'Card', inputProps: p, browserExecutable});
  await renderStill({serveUrl, composition: card, output: path.join(outDir, `card_0${i + 1}.png`), inputProps: p, browserExecutable});
}
console.log('done', outDir);
