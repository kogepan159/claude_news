#!/usr/bin/env bash
# GitHub Pages に公開されたかを確かめる（最大10分待つ）。
# Usage: bash scripts/wait_pages.sh <公開URL>
# 1) 公開URLに直接つながれば、200 になるかで確かめる
# 2) クラウドのネットワークで github.io につながらない（403 など）ときは、GitHub API で
#    docs/ を最後に変えたコミット（かその後のコミット）の pages ワークフローが success になったかで確かめる
# 出力の最後の行が published / not-published
set -uo pipefail
URL="$1"
DOCS_SHA=$(git log -1 --format=%H -- docs .github/workflows/pages.yml)
API="https://api.github.com/repos/kogepan159/claude_news/actions/runs?branch=main&per_page=10"
for i in $(seq 1 30); do
  code=$(curl -s -o /dev/null -w '%{http_code}' -I "$URL" 2>/dev/null); code=${code:-000}
  if [ "$code" = "200" ]; then echo "direct: 200"; echo published; exit 0; fi
  # docs を変えたコミット以降の、いちばん新しい pages の実行
  state=$(curl -s "$API" | python3 scripts/pages_state.py "$DOCS_SHA" 2>/dev/null)
  echo "try $i: direct=$code pages=$state"
  case "$state" in
    completed:success)
      # 直接つながって 404 なら、デプロイは済んだのにファイルがない
      if [ "$code" = "404" ]; then sleep 30; c2=$(curl -s -o /dev/null -w '%{http_code}' -I "$URL" 2>/dev/null); [ "$c2" = "200" ] && { echo published; exit 0; }; echo "デプロイは成功したが $URL が 404"; echo not-published; exit 1; fi
      sleep 30; echo published; exit 0 ;;
    completed:*) echo "pages ワークフローが失敗しました"; echo not-published; exit 1 ;;
  esac
  sleep 20
done
echo not-published; exit 1
