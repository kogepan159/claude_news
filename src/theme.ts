export const C = {
  paper: '#F3F5F2', grid: '#DDE3DE', ink: '#16213A', mute: '#5E6A75',
  accent: '#0E8C7A', accent2: '#E8A33D', card: '#FFFFFF', white: '#FFFFFF',
};
export const SANS = '"Noto Sans CJK JP", "Noto Sans JP", sans-serif';
export const FPS = 30;
export const T = {hook: [0, 75], what: [75, 210], steps: [210, 390], note: [390, 480], end: [480, 570]} as const;
export const DURATION = 570;
// ニュースがあるときは「こんな人に」と締めのあいだに NEWS_LEN フレーム（5秒）を足す
export const NEWS_LEN = 150;
export const durationOf = (news?: unknown[]) => DURATION + (news && news.length ? NEWS_LEN : 0);
