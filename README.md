# claude_news

Claude の新機能を毎日10秒の縦長動画で紹介する「Claude新機能ショート」。

- サイト: https://kogepan159.github.io/claude_news/
- 毎日のタスクの手順: [TASK_PROMPT.md](TASK_PROMPT.md)

## しくみ
1. 毎朝のタスクが新機能を1つ選び、`docs/shorts/<日付>.json` を書いてプッシュする。
2. `pages` ワークフローが `scripts/build.py` で動画（無音版・BGM付き版）を作り、`docs/` を GitHub Pages に公開する。
3. タスクが公開された動画の URL を使って、Buffer（TikTok・Instagram・X）と Metricool（YouTube ショート）に予約する。

## 動画をローカルで作る
```bash
pip install pillow numpy scipy   # ffmpeg と Noto Sans CJK JP フォントも必要
python3 scripts/build.py
```
