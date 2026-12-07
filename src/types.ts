export type SceneKey = 'hook' | 'what' | 'stat' | 'steps' | 'forWho' | 'news' | 'end';

export type IconName = 'watch' | 'phone' | 'chat' | 'code' | 'doc' | 'globe' | 'mail' | 'desktop' | 'spark' | 'shield';

export type News = {
  title: string;              // 見出し（全角16文字程度まで）
  note: string;               // 一言（全角20文字程度まで）
  source: string;             // 出どころの表示名 例 "Anthropic" / "ITmedia"
  url?: string;               // 記事の URL（画面には出さない）
};

export type Feature = {
  dateLabel: string;          // 投稿日 例 "12/7（月）"
  released: string;           // 公開日 例 "2026/12/1"
  status: string;             // "提供中" / "ベータ" など
  plans: string;              // 対象 例 "全プラン" / "Team・Enterprise"
  hook: string[];             // 冒頭の大きな2行（問いかけの形）
  what: string[];             // 何ができる？ 2〜3行
  steps: string[];            // 使い方・ポイント 3つ
  forWho: string[];           // こんな人に 2行
  caution?: string;           // 注意（地域・ベータなど）
  source: string;             // 出典の表示用 例 "claude.com/changelog"
  icon?: IconName;            // 冒頭に出すアイコン
  stat?: {value: string; label: string; source: string}; // 公式・記事にある数字を1つ大きく見せる
  news?: News[];              // 今日のClaudeニュース（0〜2本）
  narration?: Partial<Record<SceneKey, string>>; // 場面ごとの読み上げ文（字幕にもなる）
  readings?: Record<string, string>;             // 読み上げだけ置き換える語 例 {"Opus": "オーパス"}
  book?: {title: string; note: string}; // 関連本（あれば #PR を出す）
  // 以下は scripts/render.mjs が読み上げの長さから入れる
  sceneFrames?: Partial<Record<SceneKey, number>>;
  narrFrames?: Partial<Record<SceneKey, number>>;
};

export const sample: Feature = {
  dateLabel: '12/7（月）',
  released: '2026/12/1',
  status: '提供中',
  plans: '全プラン',
  hook: ['Apple Watchで', 'Claudeが使える'],
  what: ['手首のApple Watchから', 'Claudeを使えるように'],
  steps: ['iPhoneのClaudeアプリを最新にする', 'Apple WatchでClaudeを開く', '話しかけて質問する'],
  forWho: ['スマホを出さずに', 'さっと聞きたい人に'],
  caution: '詳しい使い方は公式の案内で確認してください',
  source: 'claude.com/changelog',
  icon: 'watch',
};
