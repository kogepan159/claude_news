#!/usr/bin/env bash
# クラウド（Linux）で書き出しの準備をする。Mac では不要。
# - Node の依存（Remotion。ffmpeg も同梱されている）
# - BGM を作る Python の numpy / scipy
# - 日本語フォントはリポジトリに同梱（public/fonts）なので入れなくてよい
# - ブラウザは /opt/pw-browsers の headless shell を使い、なければ Remotion が自分で取ってくる
set -euo pipefail
cd "$(dirname "$0")/.."
npm ci --no-audit --no-fund
python3 -c 'import numpy, scipy' 2>/dev/null || python3 -m pip install --user --quiet numpy scipy || python3 -m pip install --user --quiet --break-system-packages numpy scipy
python3 -c 'import numpy, scipy; print("python ok")'
node -e "import('./scripts/narrate.mjs').then(m => console.log('browser:', m.browserExecutable ?? 'Remotion が用意する', '/ voice:', m.useVoice ? 'say' : 'なし'))"
