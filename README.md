# claude_news

Claude の新機能が公式に出たら紹介する縦長ショート動画と画像を、Remotion で作るプロジェクトです（個人の解説で、Anthropic の公式ではありません）。

## 使い方

```bash
npm ci
node scripts/render.mjs data/sample.json out/sample
```

- `out/sample/short_bgm.mp4`（1080×1920。台本に narration があればナレーションと字幕付き、BGM は小さめ）、映像だけの `short.mp4`、`card_01.png`〜`card_03.png`（1080×1350）ができます。
- ナレーションは macOS の `say`（高音質版の Kyoko (Enhanced)、なければ Kyoko）で作ります。ffmpeg と Python の numpy・scipy が必要です。
- 見た目の調整は `npm run studio` で Remotion Studio を開きます。

## ファイル

| パス | 内容 |
|---|---|
| `src/Short.tsx` | 縦長動画（冒頭→何ができる→使い方→こんな人に→今日のニュース→締め） |
| `src/Card.tsx` | X・Instagram 用の静止画（表紙・使い方・こんな人に・ニュース） |
| `src/types.ts` | 台本（feature.json）の型 |
| `src/icons.tsx` | 冒頭に出す線画のアイコン |
| `src/subtitle.tsx` | ナレーションに合わせて出す字幕 |
| `src/Weekly.tsx` | 週まとめの横長動画（1920×1080）とサムネイル |
| `scripts/render.mjs` | 新着ショート（動画と画像）の書き出し |
| `scripts/render_weekly.mjs` | 週まとめ（横長動画・サムネイル・チャプター）の書き出し |
| `scripts/narrate.mjs` | 読み上げ（say）と、ナレーション・BGM の合成 |
| `scripts/make_bgm.py` | オリジナル BGM の合成 |
| `data/covered.json` | 取り上げ済みの機能 |
| `data/news_covered.json` | 取り上げ済みのニュース |
| `data/backlog.json` | 題材の候補（2026-12-06 時点） |
| `docs/` | GitHub Pages（SNS 予約用の動画・画像の公開場所） |
| `TASK_RELEASE.md` | 新着を1時間おきに確かめるタスクの指示文 |
| `TASK_WEEKLY.md` | 週1回（日曜）の週まとめタスクの指示文 |
