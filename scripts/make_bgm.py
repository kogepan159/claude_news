"""10秒の爽やかなオリジナルBGM（120BPM・Dメジャー）を合成して WAV に書き出す。"""
import sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

SR = 44100
DUR = 10.0
BPM = 120
BEAT = 60 / BPM          # 0.5s
BAR = BEAT * 4           # 2.0s
N = int(SR * DUR)
rng = np.random.default_rng(7)


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def env(n, a, d_tau):
    t = np.arange(n) / SR
    e = np.exp(-t / d_tau)
    na = max(1, int(a * SR))
    e[:na] *= np.linspace(0, 1, na)
    return e


def add(buf, start, sig, gain):
    i = int(start * SR)
    if i >= len(buf):
        return
    j = min(len(buf), i + len(sig))
    buf[i:j] += sig[: j - i] * gain


def pluck(f, length=0.45):
    n = int(length * SR)
    t = np.arange(n) / SR
    s = (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 2 * f * t)
         + 0.12 * np.sin(2 * np.pi * 3 * f * t))
    return s * env(n, 0.004, 0.16)


def pad(freqs, length):
    n = int(length * SR)
    t = np.arange(n) / SR
    s = np.zeros(n)
    for f in freqs:
        for det in (-0.25, 0.25):
            s += np.sin(2 * np.pi * (f + det) * t)
            s += 0.25 * np.sin(2 * np.pi * 2 * (f + det) * t)
    a = int(0.35 * SR)
    r = int(0.4 * SR)
    e = np.ones(n)
    e[:a] = np.linspace(0, 1, a)
    e[-r:] = np.linspace(1, 0, r)
    return s * e / len(freqs)


def bass(f, length):
    n = int(length * SR)
    t = np.arange(n) / SR
    s = np.sin(2 * np.pi * f * t) + 0.2 * np.sin(2 * np.pi * 2 * f * t)
    return s * env(n, 0.006, 0.35)


def kick():
    n = int(0.25 * SR)
    t = np.arange(n) / SR
    f = 50 + 70 * np.exp(-t / 0.03)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * env(n, 0.002, 0.08)


HP = butter(4, 7000, btype="high", fs=SR, output="sos")


def hat(length=0.06):
    n = int(length * SR)
    return sosfilt(HP, rng.standard_normal(n)) * env(n, 0.001, 0.018)


def shaker(length=0.1):
    n = int(length * SR)
    return sosfilt(HP, rng.standard_normal(n)) * env(n, 0.02, 0.03)


# D - A - Bm - G - D（最後の小節で解決）
chords = [
    [62, 66, 69],  # D
    [61, 64, 69],  # A
    [62, 66, 71],  # Bm
    [62, 67, 71],  # G
    [62, 66, 69],  # D
]
roots = [38, 45, 47, 43, 38]
arp_pat = [0, 1, 2, 3, 2, 1, 2, 3]  # 8分音符のアルペジオ（3=オクターブ上の根音）

pad_buf = np.zeros(N)
arp_buf = np.zeros(N)
bass_buf = np.zeros(N)
drum_buf = np.zeros(N)
mel_buf = np.zeros(N)

for b, (ch, rt) in enumerate(zip(chords, roots)):
    t0 = b * BAR
    last = b == len(chords) - 1
    add(pad_buf, t0, pad([hz(m) for m in ch], BAR + 0.3), 1.0)
    notes = ch + [ch[0] + 12]
    for k, idx in enumerate(arp_pat):
        if last and k >= 4:
            break
        add(arp_buf, t0 + k * BEAT / 2, pluck(hz(notes[idx] + 12)), 1.0)
    for k in range(4 if not last else 1):
        add(bass_buf, t0 + k * BEAT, bass(hz(rt), BEAT * 0.95), 1.0)
    if b >= 1:  # 2小節目からビートを入れて少しずつ盛り上げる
        for k in range(4 if not last else 1):
            add(drum_buf, t0 + k * BEAT, kick(), 0.9)
            if not last:
                add(drum_buf, t0 + k * BEAT + BEAT / 2, hat(), 0.35)
                add(drum_buf, t0 + k * BEAT + BEAT * 0.25, shaker(), 0.12)
                add(drum_buf, t0 + k * BEAT + BEAT * 0.75, shaker(), 0.12)

# 3〜4小節目に軽いメロディ（ベル風）
mel = [(4.0, 78, 0.5), (4.5, 76, 0.5), (5.0, 74, 1.0), (6.0, 74, 0.5),
       (6.5, 76, 0.5), (7.0, 79, 0.5), (7.5, 78, 0.5), (8.0, 81, 1.5)]
for st, m, ln in mel:
    n = int((ln + 0.6) * SR)
    t = np.arange(n) / SR
    f = hz(m)
    s = (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t / 0.05))
    add(mel_buf, st, s * env(n, 0.005, 0.45), 1.0)

mix = (0.16 * pad_buf + 0.22 * arp_buf + 0.30 * bass_buf
       + 0.55 * drum_buf + 0.20 * mel_buf)

# 簡易ステレオ（アルペジオとメロディを少し左右に）
L = mix + 0.06 * arp_buf - 0.04 * mel_buf
R = mix - 0.06 * arp_buf + 0.04 * mel_buf
st = np.stack([L, R], axis=1)

# 頭と終わりのフェード
fi = int(0.15 * SR)
fo = int(1.2 * SR)
st[:fi] *= np.linspace(0, 1, fi)[:, None]
st[-fo:] *= np.linspace(1, 0, fo)[:, None]

st /= np.max(np.abs(st)) / 0.89
wavfile.write(sys.argv[1] if len(sys.argv) > 1 else "bgm.wav", SR,
              (st * 32767).astype(np.int16))
print("ok")
