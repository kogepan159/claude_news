import type {Feature, SceneKey} from './types';

export const C = {
  paper: '#F3F5F2', grid: '#DDE3DE', ink: '#16213A', mute: '#5E6A75',
  accent: '#0E8C7A', accent2: '#E8A33D', card: '#FFFFFF', white: '#FFFFFF',
};
export const SANS = '"Noto Sans CJK JP", "Noto Sans JP", sans-serif';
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
