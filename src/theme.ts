import type {Feature, SceneKey} from './types';

// 黒背景の配色
//   paper 背景 / grid 方眼 / ink 本文・枠線 / mute 補足 / card カード / accent・accent2 強調
//   onFill は ink・accent で塗った部分（バッジ・番号の丸・ボタン）の上の文字色
export const C = {
  paper: '#0E1116', grid: '#1A2029', ink: '#F2F4F7', mute: '#9AA5B1',
  accent: '#2CC4A9', accent2: '#F0B24A', card: '#171C24', onFill: '#0E1116',
};
export const SANS = '"Noto Sans JP App", "Noto Sans CJK JP", "Noto Sans JP", sans-serif';
export const FPS = 30;

// 読み上げがないときの場面の長さ（フレーム）
export const DEFAULT_FRAMES: Record<SceneKey, number> = {
  hook: 75, what: 135, stat: 105, steps: 180, forWho: 90, news: 150, end: 90,
};
// 読み上げは場面の頭から NARR_DELAY 後に始まり、終わってから NARR_TAIL 置いて次の場面へ
export const NARR_DELAY = 6;
export const NARR_TAIL = 12;

// 左上に出す章の名前（hook と end には出さない）
export const CHAPTER: Partial<Record<SceneKey, string>> = {
  what: '何ができる？', stat: '数字で見る', steps: '使い方・ポイント', forWho: 'こんな人に', news: '今日のClaudeニュース',
};

export const scenesOf = (d: Feature): SceneKey[] => [
  'hook', 'what', ...(d.stat ? ['stat' as const] : []), 'steps', 'forWho',
  ...(d.news && d.news.length ? ['news' as const] : []), 'end',
];
export const framesOf = (d: Feature, k: SceneKey) => d.sceneFrames?.[k] ?? DEFAULT_FRAMES[k];
export const durationOf = (d: Feature) => scenesOf(d).reduce((s, k) => s + framesOf(d, k), 0);
