"""Synthesised street sound for StreetHero (rain, idling cars that pull away, signal relay). python3 tools/street_ambience.py out.wav"""
import sys, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
SR, D = 48000, 13.0; n = int(SR * D); t = np.arange(n) / SR; r = np.random.default_rng(4)
bp = lambda x, a, b: sosfilt(butter(2, [a, b], 'band', fs=SR, output='sos'), x)
L, R = (bp(r.standard_normal(n), 500, 9000) * .035 + bp(r.standard_normal(n), 120, 500) * .05 for _ in 'LR')
for k in range(900):  # single drops
    i = r.integers(0, n - 2000); f = r.uniform(1500, 6000); m = 1200; d = np.sin(2 * np.pi * f * np.arange(m) / SR) * np.exp(-np.arange(m) / r.uniform(60, 250)) * r.uniform(.004, .03); p = r.random(); L[i:i + m] += d * (1 - p); R[i:i + m] += d * p
def car(go, z0, x, base):
    s = np.maximum(0, t - go); d = np.where(s < 2.4, 1.6 * s * s, 9.216 + 7.68 * (s - 2.4)); v = np.where(s < 2.4, 3.2 * s, 7.68)
    dist = np.hypot(x, 4.1 - (z0 + d)); g = 1 / (1 + (dist / 2.6) ** 1.6); fr = base * (1 + .30 * v * (1 - .55 * np.clip((s - 1.2) / .8, 0, 1)))
    ph = 2 * np.pi * np.cumsum(fr) / SR; e = sum(np.sin(ph * h + h) / h ** .8 for h in (1, 2, 3, 4, 6, 8)) * .07 * (1 + .25 * np.sin(ph / 2))
    tyre = bp(r.standard_normal(n), 700, 5000) * np.clip(v / 7.7, 0, 1) ** 1.5 * .55
    y = (np.tanh(e * (1 + v * .12)) * .9 + tyre) * g; pan = .5 + .38 * np.sign(x); return y * (1 - pan), y * pan
for a in ((6.0, -1.7, -2.4, 27), (6.3, -3., 1.8, 30), (6.73, -8, -2.4, 25), (6.9, -9, 1.8, 29)):
    l, q = car(*a); L += l; R += q
for c in (160 / 30, 336 / 30):
    i = int(c * SR); m = 2400; k = r.standard_normal(m) * np.exp(-np.arange(m) / 90) * .12 + np.sin(2 * np.pi * 900 * np.arange(m) / SR) * np.exp(-np.arange(m) / 160) * .06; L[i:i + m] += k * .5; R[i:i + m] += k
ir = r.standard_normal(SR) * np.exp(-np.arange(SR) / (SR * .16)); ir /= np.sqrt((ir ** 2).sum())
S = np.stack([L + .16 * fftconvolve(L, ir)[:n], R + .16 * fftconvolve(R, ir)[:n]], 1); S *= np.minimum(1, np.minimum(t / .4, (D - t) / .7))[:, None]
wavfile.write(sys.argv[1], SR, (S / np.abs(S).max() * .7 * 32767).astype(np.int16))
