// 読み上げ（macOS の say。NO_VOICE=1 か say のない環境では声なし）と音声の合成。render.mjs（毎日のショート）と render_weekly.mjs（週まとめ）で共通に使う。
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

export const FPS = 30;
export const NARR_DELAY = 6; // 場面の頭から読み上げ開始まで（フレーム）。src/theme.ts と同じ値
export const NARR_TAIL = 12; // 読み上げが終わってから次の場面まで（フレーム）

// ブラウザ：環境変数 REMOTION_BROWSER か、クラウド環境にある Playwright の headless shell。なければ Remotion が自分で用意する
const pwShells = () => {
  const root = '/opt/pw-browsers';
  if (!fs.existsSync(root)) return [];
  return fs.readdirSync(root).filter((d) => d.startsWith('chromium_headless_shell')).sort().reverse()
    .map((d) => path.join(root, d, 'chrome-headless-shell-linux64', 'chrome-headless-shell'));
};
const candidates = [process.env.REMOTION_BROWSER, ...pwShells()].filter(Boolean);
export const browserExecutable = candidates.find((p) => fs.existsSync(p)) ?? null;

// ffmpeg / ffprobe：入っていればそれを、なければ Remotion に同梱のものを使う
const which = (cmd) => { try { execFileSync('which', [cmd], {stdio: 'ignore'}); return cmd; } catch { return null; } };
const bundled = (name) => {
  const dir = path.resolve('node_modules/@remotion');
  if (!fs.existsSync(dir)) return null;
  for (const d of fs.readdirSync(dir).filter((x) => x.startsWith('compositor-'))) {
    const f = path.join(dir, d, name);
    if (fs.existsSync(f)) return f;
  }
  return null;
};
const FFMPEG = which('ffmpeg') ?? bundled('ffmpeg') ?? 'ffmpeg';
const FFPROBE = which('ffprobe') ?? bundled('ffprobe') ?? 'ffprobe';
const ffEnv = () => ({...process.env, LD_LIBRARY_PATH: [path.dirname(FFMPEG), process.env.LD_LIBRARY_PATH].filter(Boolean).join(':'), DYLD_LIBRARY_PATH: [path.dirname(FFMPEG), process.env.DYLD_LIBRARY_PATH].filter(Boolean).join(':')});
const ff = (args) => execFileSync(FFMPEG, args, {env: ffEnv()});

// 声を使うか：NO_VOICE=1 なら使わない。macOS の say がなければ自動で使わない
export const useVoice = !process.env.NO_VOICE && process.platform === 'darwin' && !!which('say');
// 声なしのとき、字幕を読むのにかける時間（1秒あたりの文字数）
const READ_CPS = Number(process.env.READ_CPS || 7);

// 読み上げで読み違えやすい語（字幕はそのまま、音声だけ置き換える）
const READINGS = {
  'Claude Code': 'クロード コード', 'Claude': 'クロード', 'Anthropic': 'アンソロピック', 'Apple Watch': 'アップルウォッチ',
  'iPhone': 'アイフォーン', 'Android': 'アンドロイド', 'Opus': 'オーパス', 'Sonnet': 'ソネット', 'Haiku': 'ハイク',
  'Fable': 'フェイブル', 'MCP': 'エムシーピー', 'API': 'エーピーアイ', 'AI': 'エーアイ', 'Gmail': 'ジーメール',
  'Google': 'グーグル', 'Slack': 'スラック', 'Chrome': 'クローム', 'GitHub': 'ギットハブ', 'Pro': 'プロ',
  'Max': 'マックス', 'Team': 'チーム', 'Enterprise': 'エンタープライズ', 'Free': 'フリー',
};
const esc = (k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// 英字の語は前後が英字でないときだけ置き換える（OpenAI の AI などを壊さない）
export const toReading = (t, extra = {}) => {
  const dict = {...READINGS, ...extra};
  return Object.keys(dict).sort((a, b) => b.length - a.length)
    .reduce((s, k) => s.replace(new RegExp(`(?<![A-Za-z])${esc(k)}(?![A-Za-z])`, 'g'), dict[k]), t);
};

export const probe = (f) => parseFloat(execFileSync(FFPROBE, ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString());

// scenes: [{id, text?, minFrames}] を順に読み上げ、各場面の長さを決める
// 声：高音質版の Kyoko (Enhanced) があればそれを、なければ Kyoko を使う。環境変数 VOICE で変えられる
const pickVoice = () => {
  if (process.env.VOICE) return process.env.VOICE;
  const list = execFileSync('say', ['-v', '?']).toString();
  return list.includes('Kyoko (Enhanced)') ? 'Kyoko (Enhanced)' : 'Kyoko';
};

export function narrate(scenes, outDir, readings = {}) {
  const voice = useVoice ? pickVoice() : null;
  console.log('voice:', voice ?? 'なし（字幕と BGM だけ）');
  const rate = process.env.RATE || '200';
  const sceneFrames = {}, narrFrames = {}, clips = [];
  let start = 0;
  for (const {id, text, minFrames} of scenes) {
    let len = minFrames;
    if (text && !voice) {
      // 声なし：字幕を読み切れる長さを場面に取る（字幕の切り替えもこの長さで割り振られる）
      narrFrames[id] = Math.ceil((text.length / READ_CPS + 0.6) * FPS);
      len = Math.max(len, NARR_DELAY + narrFrames[id] + NARR_TAIL);
    } else if (text) {
      const f = path.join(outDir, `n_${id}.aiff`);
      execFileSync('say', ['-v', voice, '-r', rate, '-o', f, toReading(text, readings)]);
      narrFrames[id] = Math.ceil(probe(f) * FPS);
      len = Math.max(len, NARR_DELAY + narrFrames[id] + NARR_TAIL);
      clips.push({f, at: (start + NARR_DELAY) / FPS});
    }
    sceneFrames[id] = len;
    start += len;
  }
  return {sceneFrames, narrFrames, clips, total: start / FPS};
}

// 映像（無音）にナレーションと小さめの BGM を重ねて out に書き出す
export function mixAudio({silent, clips, total, outDir, out, bgmVolume = 0.16}) {
  const bgm = path.join(outDir, 'bgm.wav');
  execFileSync('python3', ['scripts/make_bgm.py', bgm, String(total)]);
  let narr = null;
  if (clips.length) {
    // ナレーションを1本の WAV にまとめる（入力が多くなりすぎないよう、先に並べてから重ねる）
    narr = path.join(outDir, 'narration.wav');
    const a = ['-loglevel', 'error', '-y'];
    clips.forEach((c) => a.push('-i', c.f));
    const delayed = clips.map((c, i) => `[${i}:a]aresample=44100,aformat=channel_layouts=stereo,adelay=${Math.round(c.at * 1000)}:all=1[n${i}]`).join(';');
    a.push('-filter_complex', `${delayed};${clips.map((_, i) => `[n${i}]`).join('')}amix=inputs=${clips.length}:normalize=0,apad,atrim=0:${total}[a]`, '-map', '[a]', narr);
    ff(a);
  }
  const args = ['-loglevel', 'error', '-y', '-i', silent, '-i', bgm];
  let filter;
  if (narr) {
    args.push('-i', narr);
    filter = `[1:a]volume=${bgmVolume}[b];[2:a][b]amix=inputs=2:normalize=0:duration=longest,atrim=0:${total},loudnorm=I=-16:TP=-1.5:LRA=11[a]`;
  } else {
    filter = `[1:a]atrim=0:${total},loudnorm=I=-16:TP=-1.5:LRA=11[a]`;
  }
  args.push('-filter_complex', filter, '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '44100', '-t', String(total), out);
  ff(args);
}
