GitHub リポジトリ kogepan159/claude_news で、Anthropic 公式に Claude の新機能・新モデルの発表が出たのを1時間おきに確かめ、新しいものがあったときだけ、それを紹介する縦長動画（Remotion）と画像を作ってホームページ（GitHub Pages）に置き、Buffer で X（画像＋投稿文）・Instagram（リール）・TikTok（動画）、Metricool で YouTube ショートに予約するタスクです。新しいものがなければ何も作らずに終わります。動画は声なしで、字幕なし・小さめの BGM で進み、左上に章の名前を出します。日本語で行ってください。

## 期間
- 2026-12-08 から 2026-12-30 まで。実行日（JST）が 2026-12-31 以降なら何も作らず、「試行期間が終わりました。このスケジュールを止めてください」と報告で知らせて終わる（その日に一度だけ。`data/seen.json` の `"ended": true` で二度目以降は黙って終わる）。

## 用語
- **ID**: 今回の実行で作る1本の名前。検知した時刻（JST）で `YYYYMMDD-HHMM`（例 `20261208-0900`）。台本は `data/{ID}.json`、作業フォルダは `out/{ID}`、公開フォルダは `docs/media/{ID}/`。
- **既知の一覧** `data/seen.json`: `{"items": [{"url": 公式ページのURL, "title": 題名, "date": 公式の公開日 YYYY-MM-DD, "found": 見つけた日時, "action": "made" | "posted" | "skipped" | "queued", "id": 作ったときの ID}]}`。ないときは `{"items": []}` として作る。

## 準備
1. このリポジトリの作業コピーで作業する（クラウドでは最初から clone されている作業ディレクトリ）。`git checkout main && git pull --ff-only origin main` で main の最新にする。できなければ何も作らず、報告して終わる。**変更は main に直接 commit・push する**（ホームページは main から公開される。別ブランチや PR は作らない）。
2. `bash scripts/setup_cloud.sh`（Node の依存と Python の numpy・scipy を入れる）は、新着があって動画を作るときだけ実行する。日本語フォントは `public/fonts` に、ffmpeg は Remotion に同梱されている。

## 0. 予約が済んでいないものを先に片づける（毎回）
`data/seen.json` に `"action": "made"`（動画と画像は作って push したが、予約がまだ）のものがあれば、新着を確かめる前に、その ID について 6-2 の公開確認と 7 の予約をやり直す。投稿文（caption.txt・x_post.txt・YouTube タイトル）は `data/{ID}.json` から 5 の形で作り直す。予約の時刻の決め方は 7 と同じ（今の時刻が基準）。予約がそろったら `"action": "posted"` に変えて seen.json を commit・push する。公開確認ができなければ made のままにして報告し、1 に進む（その回は新しく作らない）。

## 1. 新着を確かめる（毎回）
1. WebFetch で次を読む。
   - https://claude.com/changelog （1ページ目）
   - https://www.anthropic.com/news （1ページ目。製品・モデル・機能の発表だけを見る。研究・方針・資金調達・提携・採用・イベントの記事は対象外）
2. 次のすべてに当てはまるものを「新着」とする。
   - 公式の公開日が 2026-12-08 以降、かつ実行日から 3 日以内
   - URL が `data/seen.json` にも `data/covered.json` の source にもない
   - 一般の人やエンジニアが使う機能・モデルの追加や変更（アプリ・Claude Code・API の新機能、新モデル、対応端末や対象プランの拡大など）。管理画面の細かい設定、不具合修正だけ、料金の請求方法だけの変更は対象外にして、seen.json に `"action": "skipped"` で記録する
3. 新着がなければ、2 で skipped にしたものがあれば seen.json だけ commit・push して（例 `data: 対象外の公式更新を記録`）、「新着なし」と1行だけ報告して終わる。8 の削除も、実行時刻が 9 時台のときだけ行う。
4. 新着が2つ以上あれば、一般の人への影響が大きいもの（新モデル、全プランや Pro 向けの新機能）を1つだけ今回作る。残りは何も記録しない（次の回で新着として拾う）。
5. 同じ日（JST）に作ったもの（seen.json の made か posted で found がその日）がすでに 3 つあれば、今回は作らず、新着をすべて `"action": "queued"` で記録して（週まとめで取り上げる）、報告で「本日の上限3本に達したので週まとめに回しました：{題名}」と知らせて終わる。

## 2. 公式ページを読む
1. 選んだ新着の詳しい公式ページ（changelog の項目からリンクされた claude.com・support.claude.com・anthropic.com・docs の記事）を WebFetch で読む。**台本に書く事実（何ができるか、使い方、対象プラン、ベータかどうか、地域の制限、公開日、数字）はすべてこの公式ページに書いてあることだけにする。** 書いていない操作手順を想像で作らない。手順が書いていなければ、steps は「ポイント3つ」（公式に書いてある事実）にする。
2. 公式ページが読めない、または内容がはっきりしないときは作らない。seen.json には記録せず（次の回にもう一度試す）、報告して終わる。ただし同じ URL で3回続けて読めなかったら `"action": "skipped"` で記録する（回数は報告に書くだけで、数え方は seen.json に `"fail": N` を足してよい）。

## 3. 台本を書く
`data/{ID}.json` に、`src/types.ts` の Feature 型どおりに書く。**news は入れない**（ニュースは週まとめで扱う）。
- `dateLabel`: 検知日 `M/D（曜）`
- `released`: 公式の公開日 `YYYY/M/D`
- `status`: 「提供中」「ベータ」など公式の表記に合わせる
- `plans`: 対象（「全プラン」「Pro以上」「Team・Enterprise」「API」など）。分からなければ「公式で確認」
- `hook`: 冒頭の大きな2行（1行は全角11文字程度まで）。機能の名前と「何が変わるか」を、**問いかけの形**で具体的に（例：「Apple Watchで」「Claude、使える？」）。誇大表現（最強・神機能など）は使わない
- `what`: 何ができるか 2行（1行は全角12文字程度まで）
- `steps`: 使い方またはポイント 3つ（1つは全角16文字程度まで）
- `forWho`: こんな人に 2行
- `caution`: ベータ・地域・プランの制限など、誤解を防ぐ一言（なければ「詳しくは公式の案内で確認してください」）
- `source`: 表示用の出典（例 `claude.com/changelog`）
- `icon`: `watch`・`phone`・`chat`・`code`・`doc`・`globe`・`mail`・`desktop`・`spark`・`shield` から内容に近いものを1つ
- `stat`（任意）: 公式ページに**書いてある数字**が1つあれば `{"value": 大きく見せる値（全角8文字程度まで）, "label": 何の数字か（全角14文字程度まで）, "source": 表示用の出典}`。数字を作ったり計算したりしない。なければ入れない
- `narration`: 場面ごとの文（声も字幕も付けない。画面には出ないが、文字数から場面の長さが決まる）。話し言葉で、1場面1〜2文。事実は台本のほかの欄と同じ範囲だけ。
  - `hook`: 問いかけ1文（新着なので「〜が公開されました。」の速報らしさを出してよい）
  - `what`: いつから何ができるようになったか1〜2文
  - `stat`（stat があるときだけ）: その数字を1文で
  - `steps`: 「使い方は3つ。」（またはポイント）に続けて steps を1〜2文で
  - `forWho`: 1文
  - `end`: 短い1文（例「新機能が出たらすぐ解説します。フォローしてください。」）
  - 1文は全角36文字程度まで。動画全体で30〜40秒に収まるようにする
- `book`（任意）: kogepan159/book_search の `[X投稿]` issue のうち、書名に Claude を含む本があれば `{"title": 短い書名, "note": 💡の一行を短く}`。なければ、またはアクセスできなければ入れない。

## 4. Remotion で書き出す
```bash
bash scripts/setup_cloud.sh
NO_VOICE=1 node scripts/render.mjs data/{ID}.json out/{ID}
```
- `out/{ID}/short_bgm.mp4`（小さめの BGM 付き。SNS にはこちら）、`card_01.png`〜`card_03.png`（1080×1350）、`timing.json` ができる。
- 全体が 50 秒を超えたら、narration を短くして書き出し直す（字幕は1秒あたり約7文字で読める長さが取られる）。
- `timing.json` の sceneFrames から各場面のまんなかの時刻を出し、そのフレームと画像を書き出して横に並べ、Read で目視する。文字・字幕のはみ出し・欠け・重なりがあれば、台本の文言を短くして書き出し直す。

## 5. 投稿文を作る
- **caption.txt**（Instagram・TikTok・YouTube の説明欄）:
  ```text
  【新機能】Claude｜{機能名}（{released}公開・{status}）

  {what を1文に}

  ✅ {steps1}
  ✅ {steps2}
  ✅ {steps3}

  対象：{plans}
  ※{caution}
  出典：{source}

  Claudeの新機能が出たら、すぐ解説しています。フォローで見逃さない！
  #Claude #ClaudeAI #生成AI #AI活用 #{機能に合うタグ}
  ```
  - ハッシュタグは合計5個まで。URL は入れない。
  - `book` があるときは、1行目の先頭に `#PR ` を付け、「📚 もっと学ぶなら：{書名}（購入はプロフィールのWebサイトから）」と「※Amazonアソシエイトのリンクを含みます」を出典の下に足す（ハッシュタグは `#PR` を含めて5個まで）。
- **x_post.txt**（X、280 以内）:
  ```text
  【新機能】Claude｜{機能名}（{status}）

  {what を1文に}
  ① {steps1}
  ② {steps2}
  ③ {steps3}
  対象：{plans}

  公式：{公式ページのURL}
  #Claude #生成AI
  ```
  - `book` があり、その本の Amazon URL（book_search の issue の投稿文にあるもの、そのまま）を入れるときは、先頭に `#PR `、末尾に「※Amazonアソシエイトのリンクを含みます」と `#PR` を入れる。入らなければ本は X に入れない。
  - 文字数は全角2・半角1・URL 23 でスクリプトで数え、280 を超えたら steps を短くする。
- **YouTube タイトル**: `【Claude新機能】{hook を1行の問いかけに} #Shorts`（全体50文字程度まで。誇大表現なし）

## 6. ホームページに置く
1. `out/{ID}/short_bgm.mp4` と `card_01.png`〜`card_03.png` を `docs/media/{ID}/` にコピーする。`data/{ID}.json`、`data/covered.json` に `{"date": 検知日 YYYY-MM-DD, "id": ID, "feature": 機能名, "source": 公式URL}` を追加したもの、`data/seen.json` に `"action": "made"` で追加したもの（1-2 で skipped にしたものも）と一緒に main に commit して push する（例 `media: Claude新機能 {ID}`）。`out/` と `node_modules/` はコミットしない。push が rejected になったら `git pull --rebase origin main` してから1回だけ再 push する。
2. `bash scripts/wait_pages.sh {card_01.png の公開URL}` で公開を待つ（最大10分。最後の行が published なら公開済み）。公開URL に直接つながればそれで、クラウドのネットワークで github.io につながらないときは GitHub API（api.github.com）で pages ワークフローの成功を見て確かめる（book_search のタスクと同じ考え方）。not-published なら、途中に出た状態（pages ワークフローの失敗など）を報告に書く。公開URL: `https://kogepan159.github.io/claude_news/media/{ID}/short_bgm.mp4`、画像は `.../media/{ID}/card_01.png`。だめなら SNS には送らず、報告で知らせる。

## 7. 予約（すべて自動で予約する）
Buffer（organizationId `6af617897caf608653632bc0`、Instagram `6af6189162b70b94b00d9631`、TikTok `6af618f962b70b94b00d9985`、X `6af618d962b70b94b00d9878`）と Metricool（blogId `8094465`、Asia/Tokyo）のツールは ToolSearch で読み込む。ID が違えば get_account / list_channels / getBrandSettings で確認し、推測で作らない。
- 公開日時（JST）: 基準 T = 今の時刻から 30 分後を、次の :00 か :30 に切り上げた時刻。
  - X: T、Instagram: T+30分、TikTok: T+60分、YouTube: T+60分
  - その時刻が 23:00〜翌 7:59 にかかるものは、翌朝（または当日朝）8:00 を基準 T にして同じ間隔で置き直す。
- 重なりの確認: 各チャンネルで、決めた時刻の前後 90 分以内にすでに予約があれば、その予約の 2 時間後にずらす（ずらした先が 23:00 以降なら翌朝 8:00 以降の空いた時刻にする）。
- 二重送信の防止: 同じ動画・画像URLの投稿がすでにあれば送らない。
- **動画・画像は create_post の assets に公開URLをそのまま渡す。`upload_asset` は使わない**（コネクタの権限がなく失敗する。Buffer が公開URLから自分で取りにいく）。
- Buffer の予約上限は **チャンネルごとに10件**（組織全体ではない）。list_posts でそのチャンネルの scheduled が 10 件あるときだけ、そのチャンネルは送らず報告する。
1. X: create_post（schedulingType "automatic"、mode "customScheduled"、dueAt、text=x_post.txt、assets=[{"image":{"url":card_01.png の公開URL,"metadata":{"altText":"Claude新機能 {機能名} の説明画像"}}}]）
2. Instagram: create_post（同上の指定、text=caption.txt、assets=[{"video":{"url":short_bgm.mp4 の公開URL}}]、metadata={"instagram":{"type":"reel","shouldShareToFeed":true}}）
3. TikTok: create_post（assets は動画、text=caption.txt、metadata={"tiktok":{"title":YouTube タイトルから「 #Shorts」を除いたもの}}）
4. YouTube: Metricool の getScheduledPosts で同じタイトルの予約がないか確認してから createScheduledPost（blogId 8094465、date=`YYYY-MM-DDTHH:MM:00+09:00`、info は providers=[{"network":"youtube"}]、media=[short_bgm.mp4 の公開URL]、autoPublish=true、draft=false、publicationDate={"dateTime":"YYYY-MM-DDTHH:MM:00","timezone":"Asia/Tokyo"}、text=caption.txt、youtubeData={"title": YouTube タイトル, "type": "short", "privacy": "public", "tags": 「Claude, 生成AI, AI, 新機能」と機能名など4〜6個, "category": "SCIENCE_TECHNOLOGY", "madeForKids": false}）。
5. すべての予約がそろったら、seen.json のその項目を `"action": "posted"` に変えて commit・push する（例 `data: {ID} を予約済みにする`）。
6. エラーになったら、それ以上は試さず報告で知らせる（seen.json は made のままにして、次の回の 0 でやり直す）。

## 8. 投稿済みの動画・画像の削除（新着を作った回と、9 時台の回だけ）
`docs/media/` の毎回の作成フォルダ（`YYYYMMDD` か `YYYYMMDD-HHMM` の形のもの。`weekly-` で始まる週まとめのフォルダは週まとめのタスクが消すので触らない）のうち、作成日が実行日より3日以上前で、その動画・画像を使った Buffer の投稿がすべて status "sent" になっているものを `git rm -r` して main に commit・push する（Metricool は予約時に動画をコピーするので判断に含めない）。

## 報告（新着を作ったときだけ。新着なしは「新着なし」の1行だけ）
- 取り上げた新着（題名・公開日・対象・公式URL）、hook、動画の長さ。ほかに見つけて次回に回したもの・対象外にしたもの
- 作ったファイルの公開URL（short_bgm.mp4、card_01.png）と、caption.txt・x_post.txt の本文
- 各 SNS の予約結果（公開日時。ずらしたらそのこと）、または送らなかった理由
報告の最後に「Claude新機能『{機能名}』を予約しました（X {時刻}・IG {時刻}・TikTok/YT {時刻}）」または失敗の内容を1〜2行でまとめる。
