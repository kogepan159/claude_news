# Claude新機能ショート（毎日）

毎朝1回動き、Claude の新機能を1つ選んで10秒の縦長動画を作り、SNS に予約投稿する。
期間は 2026-12-07 〜 2026-12-20 の14本。返答・報告は日本語で書く。

## 前提
- リポジトリ: `kogepan159/claude_news`（ローカル: `/Users/junyakengo/Documents/GitHub/claude_news`）
- 公開サイト: https://kogepan159.github.io/claude_news/
- 動画は GitHub Actions（`pages` ワークフロー）が `docs/shorts/<日付>.json` から作り、Pages で公開する。
  - BGM付き版: `https://kogepan159.github.io/claude_news/videos/<日付>_bgm.mp4`（SNS にはこちらを使う）
  - 無音版: `https://kogepan159.github.io/claude_news/videos/<日付>.mp4`
- このタスクがコミットしてよいのは `docs/shorts/<日付>.json` だけ。`out/`、`node_modules/`、`docs/videos/` はコミットしない。
- 使うコネクタ: Buffer（TikTok・Instagram・X）、Metricool（YouTube ショート）。

## 1. 対象日を決める
1. `cd /Users/junyakengo/Documents/GitHub/claude_news && git pull --ff-only`
2. 今日の日付（Asia/Tokyo）を `TZ=Asia/Tokyo date +%F` で出す。
3. 2026-12-07〜2026-12-20 のうち、**今日以降で `docs/shorts/<日付>.json` がまだない最も早い日** を対象日にする。
   - 対象日が「今日の翌日」より先になる場合（すでに先まで作ってある）、または 12/20 を過ぎた場合は、何もせず「今日の作業はありません」と報告して終わる。
   - 1回の実行で作るのは1本だけ。

## 2. 新機能を選ぶ
- 次の公式情報だけを使う（推測・未発表情報・噂は使わない）:
  - https://www.anthropic.com/news
  - https://docs.claude.com/en/release-notes/overview（API・アプリのリリースノート）
  - https://github.com/anthropics/claude-code/blob/main/CHANGELOG.md（Claude Code の変更履歴）
- `docs/shorts/*.json` の `feature` と `source_url` を見て、**まだ取り上げていない機能** を選ぶ。直近に発表されたものを優先する。
- 一般の利用者に伝わる、目に見える新機能を選ぶ（細かいバグ修正は避ける）。
- 事実（機能名・発表日・できること）は出典に書かれている範囲から変えない。誇大な表現（「最強」「革命」など）は使わない。

## 3. `docs/shorts/<対象日>.json` を書く
```json
{
  "feature": "機能名（正式名）",
  "summary": "サイト用の1〜2文の説明",
  "source_url": "出典ページの URL",
  "hook": ["Claude、", "◯◯できるって？"],
  "date": "12/5 発表",
  "title": ["機能名を", "1〜3行に分ける"],
  "points": ["できることを", "1〜3行で", "短く"],
  "tags": "#Claude  #AI",
  "caption": "SNS 用の投稿文（下の形式）",
  "youtube_title": "YouTube のタイトル（60文字以内、#Shorts を末尾に付ける）"
}
```
- `hook` は1行目〜8文字、2行目は問いかけ。断定しすぎない。
- `title` / `points` は1行を全角12文字程度までにして自分で改行する。
- `date` は出典の発表日（分からなければ「新機能」とだけ書く）。
- `caption` の形式（URL は入れない。各 SNS で説明欄のリンクが押せないため）:
  ```text
  🆕 Claude の新機能：<機能名>

  <何ができるようになったかを2〜3行で>

  📅 <発表日> 発表（Anthropic 公式）
  詳しくは Anthropic の公式発表をご覧ください。

  #Claude #AI #生成AI #<内容に合うタグ1〜2個>
  ```
- JSON として正しいか `python3 -m json.tool docs/shorts/<対象日>.json` で確認する。

## 4. コミットして動画ができるのを待つ
1. `git add docs/shorts/<対象日>.json && git commit -m "short: <対象日> <機能名>" && git push`
2. `gh run list -R kogepan159/claude_news -w pages -L 1` で今の実行を見つけ、`gh run watch <ID> -R kogepan159/claude_news --exit-status` で終わるまで待つ（10分ほどかかることがある）。失敗したら `gh run view <ID> --log-failed` を読み、原因を報告して終わる（SNS には予約しない）。
3. `curl -sI https://kogepan159.github.io/claude_news/videos/<対象日>_bgm.mp4` が 200 を返すまで、30秒おきに最大10回確認する。返らなければ報告して終わる。

## 5. SNS に予約する（公開は対象日の 19:00 JST）
予約時刻: `<対象日>T19:00:00+09:00`。動画 URL: `https://kogepan159.github.io/claude_news/videos/<対象日>_bgm.mp4`

先に重複を確認する: Buffer の `list_posts`（organizationId `6af617897caf608653632bc0`）と Metricool の `getScheduledPosts`（blogId `8094465`）で、同じ日時・同じ動画の予約がすでにあればその SNS は飛ばす。

**Buffer**（organization「My organization」、`schedulingType: automatic`、`mode: customScheduled`、`dueAt` は上の予約時刻）
- TikTok（channelId `6af618f962b70b94b00d9985`）: text=caption、assets=[{video:{url}}]、metadata.tiktok.title=youtube_title から `#Shorts` を除いたもの、isAiGenerated=false
- Instagram（channelId `6af6189162b70b94b00d9631`）: text=caption、assets=[{video:{url}}]、metadata.instagram={type:"reel", shouldShareToFeed:true}
- X（channelId `6af618d962b70b94b00d9878`）: text=caption（280文字を超える場合はタグを減らして収める。内容は変えない）、assets=[{video:{url}}]

**Metricool**（brand「kogepan_shougi」、blogId `8094465`）
- YouTube ショートだけを予約する（Instagram・TikTok は Buffer で予約するので Metricool では予約しない）。
- providers=[{"network":"youtube"}]、media=[動画URL]、text=caption、publicationDate={dateTime:"<対象日>T19:00:00", timezone:"Asia/Tokyo"}、youtubeData={title: youtube_title, type:"short", privacy:"public", madeForKids:false, category:"SCIENCE_TECHNOLOGY", tags:["Claude","AI","生成AI"]}、autoPublish=true

どれかの予約に失敗しても、ほかの SNS は続ける。

## 6. 報告する
次を短くまとめる:
- 対象日と選んだ機能（出典 URL）
- 動画 URL
- 各 SNS の予約結果（成功／失敗とその理由）
