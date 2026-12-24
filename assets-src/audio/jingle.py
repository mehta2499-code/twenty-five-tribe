"""The Christmas tune: the chorus of "Jingle Bells" (J. Pierpont, 1857, public
domain), played on a music box with sleigh bells, soft strings and bass.
Usage: python3 jingle.py out.wav   (then: ffmpeg -i out.wav -b:a 112k jingle.mp3)
"""
import sys
import wave

import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt

SR = 44100
BEAT = 60 / 212
LEN = 32 * BEAT + 1.9
rng = np.random.default_rng(25)
N = int(LEN * SR)
dry = np.zeros((N, 2))
wet = np.zeros((N, 2))


def hz(m):
    return 440 * 2 ** ((m - 69) / 12)


def put(sig, t, gain, pan=0.0, send=0.3):
    i = int(t * SR)
    sig = sig[: N - i]
    lr = np.stack([sig * np.sqrt((1 - pan) / 2), sig * np.sqrt((1 + pan) / 2)], 1) * gain
    dry[i : i + len(sig)] += lr
    wet[i : i + len(sig)] += lr * send


def box(m, dur=1.6):
    """A music box tooth: a clear note with quick, glassy overtones."""
    t = np.arange(int(dur * SR)) / SR
    f = hz(m)
    s = np.zeros_like(t)
    for k, a, d in ((1, 1, 0.55), (2.0, 0.28, 0.35), (3.01, 0.16, 0.2), (5.43, 0.10, 0.09), (8.9, 0.04, 0.04)):
        if f * k < 16000:
            s += a * np.sin(2 * np.pi * f * k * t) * np.exp(-t / d)
    s[:60] *= np.linspace(0, 1, 60)
    return s * np.minimum(1, (dur - t) / 0.05)


def bells(strong):
    """A shake of sleigh bells: lots of tiny metal jingles."""
    n = int(0.22 * SR)
    t = np.arange(n) / SR
    s = np.zeros(n)
    for _ in range(26):
        at = int(abs(rng.normal(0, 0.018)) * SR)
        f = rng.uniform(4200, 9800)
        s[at:] += rng.uniform(0.3, 1) * np.sin(2 * np.pi * f * t[: n - at] + rng.uniform(0, 6)) * np.exp(-t[: n - at] / rng.uniform(0.02, 0.06))
    return s / 9 * (1 if strong else 0.55)


def strings(notes, beats):
    n = int((beats * BEAT + 0.35) * SR)
    t = np.arange(n) / SR
    s = np.zeros(n)
    for m in notes:
        for det in (-0.06, 0.0, 0.07):
            ph = 2 * np.pi * hz(m + det) * t + rng.uniform(0, 6)
            s += sum(np.sin(k * ph) / k**1.5 for k in range(1, 7))
    s = sosfilt(butter(2, 1900, fs=SR, output="sos"), s)
    env = np.minimum(1, t / 0.12) * np.minimum(1, np.maximum(0, (t[-1] - t) / 0.35))
    return s * env / (len(notes) * 3)


def pluck(m):
    t = np.arange(int(0.5 * SR)) / SR
    f = hz(m)
    s = (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t)) * np.exp(-t / 0.17)
    s[:120] *= np.linspace(0, 1, 120)
    return s


C, D, E, F, G = 84, 86, 88, 89, 91
# (note, beats). Chorus: first line, then the last line.
tune = [(E, 1), (E, 1), (E, 2), (E, 1), (E, 1), (E, 2), (E, 1), (G, 1), (C, 1.5), (D, 0.5), (E, 4)]
tune += [(F, 1), (F, 1), (F, 1.5), (F, 0.5), (F, 1), (E, 1), (E, 1), (E, 1), (G, 1), (G, 1), (F, 1), (D, 1), (C, 4)]
b = 0.0
for i, (m, d) in enumerate(tune):
    human = rng.normal(0, 0.004) if i else 0
    v = 0.30 * (1.12 if b % 4 == 0 else 1) * rng.uniform(0.93, 1.05)
    t = max(0, b * BEAT + human)
    put(box(m), t, v, 0.08, 0.45)
    put(box(m - 12), t, v * 0.42, -0.1, 0.4)
    b += d
# Chords: one per bar.
chords = ["C", "C", "C", "C", "F", "C", "G", "C"]
V = {"C": (60, 64, 67), "F": (60, 65, 69), "G": (59, 62, 67)}
R = {"C": (48, 43), "F": (41, 48), "G": (43, 47)}
for k, c in enumerate(chords):
    t = k * 4 * BEAT
    put(strings(V[c], 4), t, 0.17, 0, 0.5)
    put(pluck(R[c][0]), t, 0.34, 0, 0.1)
    if k < 7:
        put(pluck(R[c][1]), t + 2 * BEAT, 0.27, 0, 0.1)
for q in range(29):
    put(bells(q % 2 == 0), q * BEAT, 0.30, 0.25 if q % 2 else -0.25, 0.35)
# A little sparkle to finish.
for j, m in enumerate((84, 88, 91, 96)):
    put(box(m, 1.8), (28.9 + j * 0.42) * BEAT, 0.12, -0.3 + j * 0.2, 0.7)

# A small, warm hall.
n = int(1.5 * SR)
ir = rng.normal(size=(n, 2)) * np.exp(-np.arange(n) / SR / 0.33)[:, None]
ir = sosfilt(butter(1, [250, 5200], "band", fs=SR, output="sos"), ir, axis=0)
ir /= np.sqrt((ir**2).sum(0))
out = dry + 0.55 * np.stack([fftconvolve(wet[:, c], ir[:, c])[:N] for c in (0, 1)], 1)
out = np.tanh(out / np.abs(out).max() * 1.25)
out *= 0.72 / np.abs(out).max()
f = int(0.7 * SR)
out[-f:] *= (np.linspace(1, 0, f) ** 1.5)[:, None]
with wave.open(sys.argv[1], "wb") as w:
    w.setnchannels(2), w.setsampwidth(2), w.setframerate(SR)
    w.writeframes((out * 32767).astype("<i2").tobytes())
print("seconds", round(LEN, 2))
