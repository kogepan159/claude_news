"""docs/shorts/*.json から動画を作り、一覧 docs/shorts/index.json を書き出す（GitHub Actions で実行）。
- docs/videos/<日付>.mp4      無音版
- docs/videos/<日付>_bgm.mp4  BGM付き版（SNS に予約するのはこちら）
すでに同じ内容で作った動画（.sha が一致）は作り直さない。
"""
import glob, hashlib, json, os, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHORTS = os.path.join(ROOT, "docs", "shorts")
VIDEOS = os.path.join(ROOT, "docs", "videos")
SCRIPTS = os.path.join(ROOT, "scripts")
os.makedirs(VIDEOS, exist_ok=True)
os.makedirs(SHORTS, exist_ok=True)


def digest(path):
    h = hashlib.sha256()
    for p in [path, os.path.join(SCRIPTS, "make_video.py"), os.path.join(SCRIPTS, "make_bgm.py")]:
        h.update(open(p, "rb").read())
    return h.hexdigest()


bgm = os.path.join(VIDEOS, "_bgm.wav")
items = []
for path in sorted(glob.glob(os.path.join(SHORTS, "????-??-??.json"))):
    day = os.path.basename(path)[:-5]
    cfg = json.load(open(path, encoding="utf-8"))
    mp4 = os.path.join(VIDEOS, f"{day}.mp4")
    mp4b = os.path.join(VIDEOS, f"{day}_bgm.mp4")
    sha = os.path.join(VIDEOS, f"{day}.sha")
    dg = digest(path)
    if not (os.path.exists(mp4b) and os.path.exists(sha) and open(sha).read() == dg):
        print("render", day, flush=True)
        subprocess.run([sys.executable, os.path.join(SCRIPTS, "make_video.py"), path, mp4], check=True)
        if not os.path.exists(bgm):
            subprocess.run([sys.executable, os.path.join(SCRIPTS, "make_bgm.py"), bgm], check=True)
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", mp4, "-i", bgm, "-map", "0:v", "-map", "1:a",
                        "-c:v", "copy", "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-c:a", "aac", "-b:a", "192k",
                        "-ar", "44100", "-shortest", mp4b], check=True)
        open(sha, "w").write(dg)
    else:
        print("skip", day, flush=True)
    items.append({
        "date": day,
        "feature": cfg.get("feature", " ".join(cfg.get("title", []))),
        "summary": cfg.get("summary", ""),
        "source_url": cfg.get("source_url", ""),
        "video": f"videos/{day}_bgm.mp4",
        "video_silent": f"videos/{day}.mp4",
    })

items.sort(key=lambda x: x["date"], reverse=True)
json.dump(items, open(os.path.join(SHORTS, "index.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=2)
print("items:", len(items))
