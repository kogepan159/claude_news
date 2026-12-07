GitHub リポジトリ kogepan159/claude_news で、Claude の最新機能を1つ選んで紹介する縦長動画（Remotion）と画像を作り、ホームページ（GitHub Pages）に置いて、Buffer で Instagram（リール 12:00）・TikTok（動画 14:00）・X（画像＋投稿文 14:00）、Metricool で YouTube ショート（18:00）に、実行日（JST）の公開で予約する毎朝のタスクです。動画・画像・説明欄には「今日のClaudeニュース」を2本入れ、X だけはニュースを別の投稿（20:00）にします。動画はナレーション（この Mac の読み上げ音声）と字幕で進み、左上に章の名前を出します。日本語で行ってください。

## 期間
- 2026-12-07 から 2026-12-20 まで毎日1本（14本）。実行日が 2026-12-21 以降なら何も作らず、「2週間の試行が終わりました。アプリの『スケジュール済み』からこのタスクを止めてください」と報告と PushNotification で知らせて終わる。
- `data/YYYYMMDD.json`（YYYYMMDD は実行日）がすでにあれば、その日の分は作成済み。1〜5 は飛ばし、6 の予約がそろっているか（4つ。台本に news があれば X のニュース投稿を足して5つ）だけ確かめて（足りないものだけ予約する）、7 に進む。

## 準備
1. この Mac の clone `/Users/junyakengo/Documents/GitHub/claude_news` で作業する。`git checkout main && git pull --ff-only origin main` で最新にする。できなければ何も作らず、報告と PushNotification で知らせて終わる。
2. `npm ci` を実行する。ffmpeg・ffprobe（Homebrew）、Noto Sans CJK JP フォント、Python の numpy・scipy はこの Mac に入っている。

## 1. 今日の機能を選ぶ
1. WebFetch で https://claude.com/changelog（1ページ目。必要なら `?page=2`）を読む。
2. `data/covered.json`（取り上げ済みの一覧）にない機能から、次の順で1つ選ぶ。
   - 新しく公開されたもの（直近7日）を優先する。
   - そのなかでも、一般の人やエンジニアが自分で試せるもの（全プランや Pro で使える、アプリ・Claude Code の機能）を優先する。管理者向け設定や API の課金だけの変更は後回しにする。
   - 新しいものに良い題材がなければ `data/backlog.json` の上から、covered.json にないものを選ぶ。
3. 選んだ機能の詳しい公式ページ（changelog の項目からリンクされた claude.com・support.claude.com・anthropic.com・docs の記事）を WebFetch で読む。**台本に書く事実（何ができるか、使い方、対象プラン、ベータかどうか、地域の制限、公開日）はすべてこの公式ページに書いてあることだけにする。** 書いていない操作手順を想像で作らない。手順が書いていなければ、steps は「ポイント3つ」（公式に書いてある事実）にする。
4. 公式ページが読めない、または内容がはっきりしないときは、その機能を飛ばして次の候補にする。

## 1b. 今日のClaudeニュースを2本選ぶ
1. WebSearch（standard）と WebFetch で、直近3日（なければ7日）の Claude・Anthropic に関するニュースを探す。出どころは次のどちらでもよい。
   - 公式：https://www.anthropic.com/news 、https://claude.com/blog
   - ニュースサイト：署名や編集部のある報道機関・IT メディアの記事（例：ITmedia、日経クロステック、Impress Watch、TechCrunch、The Verge、Reuters、Bloomberg など）
2. 次は選ばない：今日の機能（1 で選んだもの）と同じ話題、`data/news_covered.json` にある話題、噂・リーク・匿名情報だけの記事、まとめサイト・個人ブログ・SNS の投稿、他社製品が主で Claude が脇役の記事。
3. 選んだ記事を WebFetch で読み、**見出しと一言は記事に書いてある事実だけで書く**（数字・日付・社名は記事のとおり）。「〜と報じた」など、報道であることが分かる書き方にしてよい。記事が読めないときは別の記事にする。
4. 良いニュースが1本しかなければ1本、なければ news は入れない（無理に作らない）。

## 2. 台本 feature.json を書く
`data/YYYYMMDD.json`（YYYYMMDD は実行日）に、`src/types.ts` の Feature 型どおりに書く。
- `dateLabel`: 実行日 `M/D（曜）`
- `released`: 公式の公開日 `YYYY/M/D`
- `status`: 「提供中」「ベータ」など公式の表記に合わせる
- `plans`: 対象（「全プラン」「Pro以上」「Team・Enterprise」など）。分からなければ「公式で確認」
- `hook`: 冒頭の大きな2行（1行は全角11文字程度まで）。機能の名前と「何が変わるか」を、**問いかけの形**で具体的に（例：「Apple Watchで」「Claude、使える？」）。誇大表現（最強・神機能など）は使わない
- `what`: 何ができるか 2行（1行は全角12文字程度まで）
- `steps`: 使い方またはポイント 3つ（1つは全角16文字程度まで）
- `forWho`: こんな人に 2行
- `caution`: ベータ・地域・プランの制限など、誤解を防ぐ一言（なければ「詳しくは公式の案内で確認してください」）
- `source`: 表示用の出典（例 `claude.com/changelog`）
- `icon`: 冒頭に出すアイコン。`watch`・`phone`・`chat`・`code`・`doc`・`globe`・`mail`・`desktop`・`spark`・`shield` から内容に近いものを1つ
- `stat`（任意）: 公式ページや記事に**書いてある数字**が1つあれば `{"value": 大きく見せる値（全角8文字程度まで、例「約20点」「全プラン」「3倍」）, "label": 何の数字か（全角14文字程度まで）, "source": 表示用の出典}`。数字を作ったり計算したりしない。なければ入れない（場面ごと出ない）
- `narration`: 場面ごとの読み上げ文。字幕にもそのまま出る。話し言葉で、1場面1〜2文。事実は台本のほかの欄と同じ範囲だけ。
  - `hook`: 問いかけ1文（例「Apple WatchでClaudeが使えるって、本当？」）
  - `what`: いつから何ができるようになったか1〜2文
  - `stat`（stat があるときだけ）: その数字を1文で
  - `steps`: 「使い方は3つ。」に続けて steps を1〜2文で
  - `forWho`: 1文
  - `news`（news があるときだけ）: 「今日のClaudeニュース。」に続けて、各ニュースを1文ずつ（「〜と、◯◯が報じています。」など出どころが分かる形）
  - `end`: 短い1文（例「フォローして、明日もチェックしてください。」）
  - 1文は全角36文字程度まで。動画全体で30〜40秒に収まるようにする（長いと読み上げに合わせて場面が伸びる）
- `readings`（任意）: 読み上げで読み違えそうな語の読み。`{"Artifacts": "アーティファクツ"}` のように。Claude・Anthropic・Apple Watch・API・MCP・Opus・Sonnet などのよく出る語は `scripts/render.mjs` で置き換え済み
- `news`（任意、0〜2本）: `[{"title": 見出し（全角16文字程度まで）, "note": 一言（全角20文字程度まで）, "source": 出どころの表示名（例「Anthropic」「ITmedia」）, "url": 記事の URL}]`
- `book`（任意）: kogepan159/book_search の `[X投稿]` issue のうち、書名に Claude を含む本があれば `{"title": 短い書名, "note": 💡の一行を短く}`。なければ入れない。book_search にアクセスできなければ入れない。

## 3. Remotion で書き出す
```bash
node scripts/render.mjs data/YYYYMMDD.json out/YYYYMMDD
```
- 場面ごとに narration を読み上げ（macOS の say、声は高音質版の Kyoko (Enhanced)。なければ Kyoko）、その長さに合わせて場面の長さを決めてから書き出す。BGM の合成とナレーションとの重ね合わせもこのスクリプトが行う。
- `out/YYYYMMDD/short.mp4`（映像だけ）、`short_bgm.mp4`（ナレーション＋小さめの BGM。SNS にはこちら）、`card_01.png`〜`card_03.png`（1080×1350）、news があれば `card_04.png` ができる。`timing.json` に全体の秒数と場面ごとの長さが出る。
- 全体が 45 秒を超えたら、narration を短くして書き出し直す。
- `timing.json` の sceneFrames から各場面のまんなかの時刻を出し、そのフレームと画像を書き出して横に並べ、Read で目視する。文字・字幕のはみ出し・欠け・重なりがあれば、台本の文言を短くして書き出し直す。
- 音は聴いて確かめられないので、読み上げで読み違えそうな英語・略語があれば readings に足しておく。文字のはみ出し・欠け・重なりがあれば、台本の文言を短くして書き出し直す。
- ブラウザは Remotion が自動で用意する Chrome Headless Shell を使う（初回はダウンロードが入る）。

## 4. 投稿文を作る
- **caption.txt**（Instagram・TikTok・YouTube の説明欄）:
  ```text
  Claude新機能｜{機能名}（{released}公開・{status}）

  {what を1文に}

  ✅ {steps1}
  ✅ {steps2}
  ✅ {steps3}

  対象：{plans}
  ※{caution}
  出典：{source}

  📰 今日のClaudeニュース
  ・{news1.title}（{news1.source}）
  ・{news2.title}（{news2.source}）

  毎日1つ、Claudeの新機能を解説しています。フォローで見逃さない！
  #Claude #ClaudeAI #生成AI #AI活用 #{機能に合うタグ}
  ```
  - ハッシュタグは合計5個まで。URL は入れない。news がなければ「📰 今日のClaudeニュース」のまとまりごと消す（1本なら1行だけ）。
  - `book` があるときは、1行目の先頭に `#PR ` を付け、「📚 もっと学ぶなら：{書名}（購入はプロフィールのWebサイトから）」と「※Amazonアソシエイトのリンクを含みます」を出典の下に足す（ハッシュタグは `#PR` を含めて5個まで）。
- **x_post.txt**（X、280 以内）:
  ```text
  Claude新機能｜{機能名}（{status}）

  {what を1文に}
  ① {steps1}
  ② {steps2}
  ③ {steps3}
  対象：{plans}

  公式：{公式ページのURL}
  #Claude #生成AI
  ```
  - `book` があり、その本の Amazon URL（book_search の issue の投稿文にあるもの、そのまま）を入れるときは、先頭に `#PR `、末尾に「※Amazonアソシエイトのリンクを含みます」と `#PR` を入れる。入らなければ本は X に入れない。
  - 文字数は book-sns-daily-video スキルと同じ数え方（全角2・半角1・URL 23）でスクリプトで数え、280 を超えたら steps を短くする。
- **x_news.txt**（X のニュース投稿、news があるときだけ。280 以内）:
  ```text
  📰 今日のClaudeニュース（{M/D}）

  ① {news1.title}
  {news1.note}（{news1.source}）
  {news1.url}

  ② {news2.title}
  {news2.note}（{news2.source}）
  {news2.url}

  #Claude #生成AI
  ```
  - 数え方は x_post.txt と同じ。280 を超えたら note を短くし、それでも超えるなら note を消す。
- **YouTube タイトル**: `【Claude新機能】{hook を1行の問いかけに} #Shorts`（例「【Claude新機能】Apple WatchでClaude、使える？ #Shorts」。全体50文字程度まで。誇大表現なし）

## 5. ホームページに置く
1. `out/YYYYMMDD/short_bgm.mp4` と `card_01.png`〜`card_03.png`（あれば `card_04.png`）を `docs/media/YYYYMMDD/` にコピーし、`data/YYYYMMDD.json` と、`data/covered.json` に `{"date": 実行日, "feature": 機能名, "source": 公式URL}` を、`data/news_covered.json` に各ニュースの `{"date": 実行日, "title": 見出し, "source": 出どころ, "url": 記事URL}` を追加したものと一緒に main に commit して push する（例 `media: Claude新機能 YYYY-MM-DD`）。`out/` と `node_modules/` はコミットしない。push が rejected になったら `git pull --rebase origin main` してから1回だけ再 push する。
2. `gh api 'repos/kogepan159/claude_news/actions/runs?per_page=5'` で pages ワークフローがこのコミットで success になるのを待つ（最大5分）。公開URL: `https://kogepan159.github.io/claude_news/media/YYYYMMDD/short_bgm.mp4`、画像は `.../media/YYYYMMDD/card_01.png`。success にならなければ SNS には送らず、報告と PushNotification で知らせる。

## 6. 予約（実行日の公開。すべて自動で予約する）
Buffer（organizationId `6af617897caf608653632bc0`、Instagram `6af6189162b70b94b00d9631`、TikTok `6af618f962b70b94b00d9985`、X `6af618d962b70b94b00d9878`）と Metricool（blogId `8094465`、Asia/Tokyo）のツールは ToolSearch で読み込む。ID が違えば get_account / list_channels / getBrandSettings で確認し、推測で作らない。
- 公開日時（JST、実行日）: Instagram 12:00、TikTok 14:00、X 14:00、YouTube 18:00、X のニュース投稿 20:00。すでに過ぎていたら、その SNS は実行時刻から1時間後に切り上げた時刻にする。
- 重なりの確認: 各チャンネルで同じ日の同じ時刻（±30分）にすでに予約があれば、今回の時刻を1時間後ろにずらす。
- 二重送信の防止: 同じ動画・画像URLの投稿がすでにあれば送らない。
1. Instagram: create_post（schedulingType "automatic"、mode "customScheduled"、dueAt、text=caption.txt、assets=[{"video":{"url":short_bgm.mp4 の公開URL}}]、metadata={"instagram":{"type":"reel","shouldShareToFeed":true}}）
2. TikTok: create_post（同上、assets は動画、metadata={"tiktok":{"title":YouTube タイトルから「 #Shorts」を除いたもの}}）
3. X: create_post（text=x_post.txt、assets=[{"image":{"url":card_01.png の公開URL,"metadata":{"altText":"Claude新機能 {機能名} の説明画像"}}}]）
3b. X のニュース投稿（news があるときだけ）: create_post（text=x_news.txt、assets=[{"image":{"url":card_04.png の公開URL,"metadata":{"altText":"今日のClaudeニュース {M/D} の見出し2本"}}}]、dueAt は実行日 20:00）
4. YouTube: Metricool の getScheduledPosts で同じタイトルの予約がないか確認してから createScheduledPost（blogId 8094465、date=`YYYY-MM-DDT18:00:00+09:00`、info は book_search の「book_search X下書き推敲・承認」タスクと同じ形の JSON。media=[short_bgm.mp4 の公開URL]、text=caption.txt、youtubeData.title=YouTube タイトル、type "short"、tags は「Claude, 生成AI, AI, 新機能」と機能名など4〜6個、category "SCIENCE_TECHNOLOGY"、madeForKids false）。
5. エラーになったら、それ以上は試さず報告と PushNotification で知らせる。

## 7. 投稿済みの動画・画像の削除（毎回、最後に）
`docs/media/` の日付フォルダ（`YYYYMMDD` の形のもの。`weekly-` で始まる週まとめのフォルダは週まとめのタスクが消すので触らない）のうち、実行日より3日以上前のもので、その動画・画像を使った Buffer の投稿がすべて status "sent" になっているものを `git rm -r` して main に commit・push する（Metricool は予約時に動画をコピーするので判断に含めない）。

## 報告
- 選んだ機能（公開日・対象・公式URL）、hook、動画の長さ
- 選んだニュース（見出し・出どころ・URL）。入れなかったときはその理由
- 作ったファイル（short_bgm.mp4、card_01.png、card_04.png、caption.txt、x_post.txt、x_news.txt）を SendUserFile で添える
- 各 SNS の予約結果（公開日時。ずらしたらそのこと）、または送らなかった理由
PushNotification で「Claude新機能『{機能名}』とニュース{本数}本を予約しました（IG12時・TikTok/X14時・YT18時・Xニュース20時）」または失敗の内容を1〜2行で知らせる。
