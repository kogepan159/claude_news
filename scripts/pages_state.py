# GitHub API の actions/runs の JSON（標準入力）から、docs を最後に変えたコミット（引数）か
# その後のコミットで動いた、いちばん新しい pages ワークフローの状態を「status:conclusion」で出す。
import json, subprocess, sys
docs = sys.argv[1]
try:
    runs = [r for r in json.load(sys.stdin).get("workflow_runs", []) if r.get("name") == "pages"]
except Exception:
    print("api-error"); sys.exit()
for r in runs:  # 新しい順
    ok = subprocess.run(["git", "merge-base", "--is-ancestor", docs, r["head_sha"]], capture_output=True).returncode == 0
    if ok:
        print("%s:%s" % (r["status"], r["conclusion"])); break
else:
    print("none")
