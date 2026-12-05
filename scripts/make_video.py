"""Claude 新機能ショート：10秒・1080x1920 の縦長動画（無音トラック付き）を作る。
使い方: python3 make_video.py config.json out.mp4
config のキー:
  hook:    list[str] 1〜2行。0秒目から表示するひと言（1行目〜8文字、2行目は問いかけ）
  date:    str  例 "12/5 発表"
  title:   list[str] 1〜3行。機能名（1行は全角12文字程度まで）
  points:  list[str] 1〜3行。何ができるようになったか
  tags:    str  任意。既定 "#Claude  #AI"
"""
import json, math, os, random, subprocess, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter

CFG = json.load(open(sys.argv[1], encoding="utf-8"))
OUT = sys.argv[2] if len(sys.argv) > 2 else "out.mp4"
W, H, FPS, DUR = 1080, 1920, 30, 10.0
FD = "/usr/share/fonts/opentype/noto/"


def F(w, s):
    p = FD + f"NotoSansCJK-{w}.ttc"
    if not os.path.exists(p):
        p = subprocess.run(["fc-match", "-f", "%{file}", f"Noto Sans CJK JP:{w}"],
                           capture_output=True, text=True).stdout
    return ImageFont.truetype(p, s, index=0)


BG1, BG2 = (24, 20, 18), (52, 36, 30)
ACC = (232, 150, 112)     # くすんだコーラル
TEAL = (214, 196, 170)    # ベージュ
WHITE = (248, 245, 240)
SUB = (196, 184, 172)

# --- 背景：グラデーション＋ゆっくり動く点と線 ---
random.seed(11)
base = Image.new("RGB", (W, H))
bd = ImageDraw.Draw(base)
for y in range(H):
    t = y / H
    bd.line([(0, y), (W, y)], fill=tuple(int(BG1[i] + (BG2[i] - BG1[i]) * t) for i in range(3)))
grid = Image.new("RGBA", (W, H), (0, 0, 0, 0))
gd = ImageDraw.Draw(grid)
for x in range(0, W + 1, 72):
    gd.line([(x, 0), (x, H)], fill=(255, 255, 255, 10))
for y in range(0, H + 1, 72):
    gd.line([(0, y), (W, y)], fill=(255, 255, 255, 10))
base = Image.alpha_composite(base.convert("RGBA"), grid)
nodes = [(random.randint(40, W - 40), random.randint(40, H - 40), random.random() * 6.28) for _ in range(34)]
edges = []
for i, a in enumerate(nodes):
    d = sorted(range(len(nodes)), key=lambda j: (nodes[j][0] - a[0]) ** 2 + (nodes[j][1] - a[1]) ** 2)
    for j in d[1:3]:
        if (j, i) not in edges:
            edges.append((i, j))


def background(t):
    img = base.copy()
    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    od = ImageDraw.Draw(ov)
    pts = [(x + 8 * math.sin(t * 0.25 + p), y + 8 * math.cos(t * 0.2 + p)) for x, y, p in nodes]
    for i, j in edges:
        od.line([pts[i], pts[j]], fill=TEAL + (22,), width=2)
    for k, (x, y) in enumerate(pts):
        r = 4 + 1 * math.sin(t * 0.8 + k)
        od.ellipse([x - r, y - r, x + r, y + r], fill=TEAL + (50,))
    for n, (i, j) in enumerate(edges[::3]):
        f = (t * 0.2 + n * 0.37) % 1
        x = pts[i][0] + (pts[j][0] - pts[i][0]) * f
        y = pts[i][1] + (pts[j][1] - pts[i][1]) * f
        od.ellipse([x - 4, y - 4, x + 4, y + 4], fill=ACC + (80,))
    img = Image.alpha_composite(img, ov)
    shade = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(shade).rounded_rectangle([60, 380, W - 60, 1460], 48, fill=(14, 10, 8, 175))
    shade = shade.filter(ImageFilter.GaussianBlur(4))
    return Image.alpha_composite(img, shade)


def ease(x):
    x = max(0, min(1, x))
    return 1 - (1 - x) ** 3


def text_c(d, y, s, font, fill, alpha):
    w = d.textlength(s, font=font)
    d.text(((W - w) / 2, y), s, font=font, fill=fill + (int(255 * alpha),))


_m = ImageDraw.Draw(Image.new("RGB", (1, 1)))
MAXW = 900


def stack(spec, center=900, gap=28):
    rows = []
    for txt, wt, size, col, anim in spec:
        while size > 30 and _m.textlength(txt, font=F(wt, size)) > MAXW:
            size -= 4
        rows.append((txt, F(wt, size), col, anim, int(size * 1.25)))
    total = sum(r[4] for r in rows) + gap * (len(rows) - 1)
    y = center - total / 2 - 20
    out = []
    for i, (txt, f, col, anim, h) in enumerate(rows):
        out.append((0.2 * i if anim == "up" else 0.5 * i, y, txt, f, col, anim))
        y += h + gap
    return out


hook = [(t, "Bold", 150 if i == 0 else 112, WHITE if i == 0 else ACC, "pop") for i, t in enumerate(CFG["hook"][:2])]
s2 = [(CFG["date"], "Bold", 64, ACC, "up")]
for i, t in enumerate(CFG["title"][:3]):
    s2.append((t, "Bold", 150 if (i == len(CFG["title"]) - 1 and len(t) <= 6) else 100, WHITE, "up"))
s3 = [("できるようになったこと", "Bold", 56, ACC, "up")] + [(t, "Bold", 80, WHITE, "up") for t in CFG["points"][:3]]
s4 = [("くわしくは", "Medium", 60, SUB, "up"), ("Anthropic の公式発表で", "Bold", 70, WHITE, "up"),
      (CFG.get("tags", "#Claude  #AI"), "Bold", 64, ACC, "up")]
SC = [(0.0, 2.6, stack(hook)), (2.6, 5.6, stack(s2)), (5.6, 8.2, stack(s3)), (8.2, 10.0, stack(s4))]
FADE = 0.3

badge = F("Bold", 36)
cmd = ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
       "-r", str(FPS), "-i", "-", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=stereo",
       "-shortest", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-preset", "medium", "-crf", "18",
       "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", OUT]
p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
N = int(DUR * FPS)
for fi in range(N):
    t = fi / FPS
    img = background(t)
    lay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    for s0, s1, items in SC:
        if not (s0 <= t < s1):
            continue
        out = 1.0 if s1 >= DUR else min(1, (s1 - t) / FADE)
        first = s0 == 0  # 1枚目の場面は0秒目から文字を出したまま表示（真っ黒スタートにしない）
        for delay, y, s, font, col, anim in items:
            if first:
                text_c(d, y + 10, s, font, col, out)
                continue
            a = ease((t - s0 - delay) / 0.6) * out
            if a <= 0:
                continue
            text_c(d, y + 24 * (1 - a), s, font, col, a)
        prog = (t - s0) / (s1 - s0)
        d.rounded_rectangle([140, 1382, 140 + (W - 280) * prog, 1385], 2, fill=WHITE + (70,))
    # 左上のバッジ（アプリの UI に隠れにくい位置）
    d.rounded_rectangle([70, 200, 330, 262], 14, fill=(0, 0, 0, 140), outline=ACC + (220,), width=2)
    d.text((90, 203), "Claude 新機能", font=badge, fill=WHITE + (255,))
    frame = Image.alpha_composite(img, lay).convert("RGB")
    p.stdin.write(frame.tobytes())
p.stdin.close()
p.wait()
if p.returncode:
    sys.exit(p.returncode)
print("done", OUT)
