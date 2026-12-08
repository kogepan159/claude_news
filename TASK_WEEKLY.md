GitHub リポジトリ kogepan159/claude_news で、その週（月〜日）に Claude に追加された新機能（新着ショートで取り上げたものと、上限で回したもの）と、その週の Claude のニュースを、字幕・章立て付き（声なし、小さめの BGM）の横長の解説動画（3〜5分、Remotion）にまとめ、ホームページ（GitHub Pages）に置いて、Metricool で YouTube に実行日（日曜、JST）20:00 の公開で予約する週1回のタスクです。日本語で行ってください。

## 期間
- 2026-12-13（日）・2026-12-20（日）・2026-12-27（日）の3回。実行日がそれ以外の日なら何もせず「今日は週まとめの日ではありません」と報告して終わる。2026-12-28 以降なら「週まとめの試行が終わりました。このスケジュールを止めてください」と報告で知らせて終わる。
- `data/weekly-YYYYMMDD.json`（YYYYMMDD は実行日）がすでにあれば作成済み。1〜4 は飛ばし、5 の予約があるかだけ確かめて（なければ予約する）終わる。

## 準備
1. このリポジトリの作業コピーで作業する（クラウドでは最初から clone されている作業ディレクトリ）。`git checkout main && git pull --ff-only origin main` で main の最新にする。できなければ何も作らず、報告して終わる。**変更は main に直接 commit・push する**（ホームページは main から公開される。別ブランチや PR は作らない）。
2. `bash scripts/setup_cloud.sh` を実行する（Node の依存と Python の numpy・scipy）。日本語フォントは `public/fonts` に、ffmpeg は Remotion に同梱されている。
3. 新着ショートのタスク（Claude新機能 速報）が動いている途中でも待たない。その時点でできている台本だけを使う。

## 1. 素材を集める
### 機能
- その週の月曜〜実行日に作った新着ショートの台本 `data/YYYYMMDD-HHMM.json`（と、古い形の `data/YYYYMMDD.json`）を全部読む。各ファイルの hook・what・steps・plans・released・status・source・stat・icon が素材。
- `data/seen.json` で、その週に `"action": "queued"`（1日の上限で回したもの）になっているものは、その公式ページを WebFetch で読んで素材に足す。
- **事実は台本と公式ページに書いてあることだけを使う。** 足りないところを想像で補わない。

### ニュース（3〜4本）
1. WebSearch（standard）と WebFetch で、その週の Claude・Anthropic に関するニュースを探す。出どころは次のどちらでもよい。
   - 公式：https://www.anthropic.com/news 、https://claude.com/blog
   - ニュースサイト：署名や編集部のある報道機関・IT メディアの記事（例：ITmedia、日経クロステック、Impress Watch、TechCrunch、The Verge、Reuters、Bloomberg など）
2. 次は選ばない：今週の機能と同じ話題、`data/news_covered.json` にある話題、噂・リーク・匿名情報だけの記事、まとめサイト・個人ブログ・SNS の投稿、他社製品が主で Claude が脇役の記事。
3. 選んだ記事を WebFetch で読み、**見出しと一言は記事に書いてある事実だけで書く**（数字・日付・社名は記事のとおり）。「〜と報じた」など、報道であることが分かる書き方にしてよい。
4. 使ったニュースは `data/news_covered.json` に `{"date": 実行日, "title": 見出し, "source": 出どころ, "url": 記事URL}` で足し、4 のコミットに含める。

- 機能が1つもなければ、ニュースだけの回にする（ニュースも1本もなければ何も作らず、報告して終わる）。

## 2. 台本 weekly.json を書く
`data/weekly-YYYYMMDD.json` に、`src/Weekly.tsx` の Weekly 型どおりに書く。
- `weekLabel`: `M/D〜M/D`（その週の月曜〜実行日）
- `title`: 表紙とサムネイルの大きな2行（1行は全角9文字程度まで）。例 `["今週のClaude", "新機能まとめ"]`、目玉の機能があれば `["Apple Watch対応ほか", "今週のClaude"]` など。誇大表現は使わない
- `scenes`（順番どおりに再生される。`id` は英数字で重ならないように）:
  1. `{"id": "title", "kind": "title", "narration": 今週の内容を1〜2文で予告}`
  2. 機能ごとに1つ（日付の古い順）: `{"id": "f1", "kind": "feature", "chapter": 機能名（全角18文字程度まで）, "title": 見出し（全角22文字程度まで）, "date": "M/D 公開・{status}", "plans": 対象, "points": 使い方かポイント2〜3つ（各全角24文字程度まで）, "icon": 台本の icon, "stat": 台本の stat（あれば）, "source": 出典, "narration": 3〜5文}`
  3. ニュース: その週の news から、話題が重ならない3〜4本を選んで1つの場面に。`{"id": "news", "kind": "news", "chapter": "今週のClaudeニュース", "news": [...], "narration": 「最後に今週のニュースです。」に続けて各ニュースを1文ずつ（出どころが分かる形）}`。ニュースが5本以上あるときは2つの場面（"news1"・"news2"）に分けてよい
  4. `{"id": "outro", "kind": "outro", "narration": 新機能が出たらショートですぐ解説していることと、チャンネル登録の案内を1〜2文}`
- narration は字幕の文（声は付けない。1秒あたり約7文字で読める長さが場面に取られる）。話し言葉で、1文は全角40文字程度まで。機能の narration は「何ができるようになったか → 使い方 → 対象・注意」の順に。全体で3〜5分に収まるようにする（機能1つ25〜40秒が目安）。

## 3. Remotion で書き出す
```bash
NO_VOICE=1 node scripts/render_weekly.mjs data/weekly-YYYYMMDD.json out/weekly-YYYYMMDD
```
- `weekly.mp4`（映像だけ）、`weekly_bgm.mp4`（小さめの BGM 付き。YouTube にはこちら）、`thumb.png`（1280×720）、`chapters.txt`（概要欄用のチャプター）、`timing.json` ができる。10分ほどかかることがある。
- 全体が 6 分を超えたら narration を短くして書き出し直す。2 分未満なら、機能の narration を公式に書いてある範囲で少し足す。
- `timing.json` の sceneFrames から各場面のまんなかの時刻を出し、そのフレームと thumb.png を書き出して並べ、Read で目視する。はみ出し・欠け・重なりがあれば文言を短くして書き出し直す。

## 4. ホームページに置く
1. `docs/media/weekly-YYYYMMDD/` に `weekly_bgm.mp4` と `thumb.png` をコピーし、`data/weekly-YYYYMMDD.json`・`data/news_covered.json` と一緒に main に commit して push する（例 `media: 週まとめ YYYY-MM-DD`）。`out/` と `node_modules/` はコミットしない。push が rejected になったら `git pull --rebase origin main` してから1回だけ再 push する。
2. push から少し待ってから、次のコマンドで公開URL（thumb.png）が 200 になるまで待つ（最大10分。単独の `sleep` はクラウドで止められるので、この形で書く）:
   ```bash
   timeout 600 bash -c 'until curl -sfI "{URL}" >/dev/null; do sleep 20; done' && echo published || echo not-published
   ```
   not-published のときは、`curl -s "https://api.github.com/repos/kogepan159/claude_news/actions/runs?per_page=3"` で pages ワークフローの結果も見て報告に書く。curl が「403」や名前解決のエラーで github.io につながらないときは、「クラウド環境のネットワーク設定で kogepan159.github.io を許可してください」と報告に書く。公開URL: `https://kogepan159.github.io/claude_news/media/weekly-YYYYMMDD/weekly_bgm.mp4`。だめなら予約せず、報告で知らせる。
3. 前の週の `docs/media/weekly-*/` が残っていれば `git rm -r` して commit・push する（Metricool は予約時に動画をコピーするので、予約が済んだ週の動画は消してよい）。

## 5. YouTube に予約する（Metricool）
- Metricool のツールは ToolSearch で読み込む。blogId `8094465`、タイムゾーン Asia/Tokyo。
- getScheduledPosts で、実行日の 19:00〜21:00 に同じタイトルの予約がないか確かめる。あれば送らない。
- createScheduledPost: date=`YYYY-MM-DDT20:00:00+09:00`、info は次の形の JSON:
  - providers=[{"network":"youtube"}]、media=[weekly_bgm.mp4 の公開URL]、autoPublish=true、draft=false
  - publicationDate={"dateTime":"YYYY-MM-DDT20:00:00","timezone":"Asia/Tokyo"}
  - text=概要欄（下の形式）
  - youtubeData={"title": タイトル, "type": "video", "privacy": "public", "tags": ["Claude","生成AI","AI","新機能","Anthropic" と内容に合う語を合わせて6〜10個], "category": "SCIENCE_TECHNOLOGY", "madeForKids": false}
  - サムネイル（videoThumbnailUrl）は、チャンネルが認証済みでないと予約ごと拒否されるので入れない。thumb.png は報告に添えて、必要なら手で設定してもらう。
- **タイトル**: `【今週のClaude】{目玉の機能}ほか{機能の数}つの新機能とニュース｜{weekLabel}`（全体70文字程度まで。誇大表現なし）
- **概要欄**:
  ```text
  {weekLabel} に Claude に追加された新機能と、Claude に関するニュースをまとめて解説します（個人の解説で、Anthropic の公式ではありません）。

  ▼ チャプター
  {chapters.txt の中身}

  ▼ 今週の新機能
  ・{機能名}（{M/D}公開・{status}）
  …

  ▼ 出典
  ・{各機能の公式ページの URL}
  ・{各ニュースの記事の URL}

  Claude の新機能が出たら、ショートでもすぐ紹介しています。
  #Claude #生成AI #AI
  ```
- エラーになったら、それ以上は試さず報告で知らせる。

## 報告
- 取り上げた機能とニュースの一覧、動画の長さ、タイトル
- 作ったファイルの公開URL（weekly_bgm.mp4、thumb.png）と chapters.txt の中身
- 予約の結果（公開日時）、または送らなかった理由
報告の最後に「Claude 週まとめ（{weekLabel}）を YouTube に予約しました（日曜20時）」または失敗の内容を1〜2行でまとめる。
