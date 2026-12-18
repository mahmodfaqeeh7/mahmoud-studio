"""«العالم بعد ما انكسر كل قفل» — score + paper/light foley + Mahmoud's narration → out/mix.wav. Run with the library's .venv python.
Act 1 cold: music box + glockenspiel + low strings, D minor. The lamp goes off: room tone only. Act 2 warm: harp, upright piano, flute, D major."""
import sys, os, json
import numpy as np, soundfile as sf, soxr
HERE = os.path.dirname(os.path.abspath(__file__))
LIB = os.environ.get('LIB') or os.path.abspath(os.path.join(HERE, '../..'))
sys.path.insert(0, LIB)
from core.audio import sampler as S, pluck as P
from core.audio.sfx import SR, add, bp, lp, hp, noise, brown, norm, t_, env_exp, whoosh, thump, limit
from scipy.ndimage import uniform_filter1d, maximum_filter1d

TL = json.load(open(os.path.join(HERE, 'timeline.json'), encoding='utf-8'))
H, LINES, DUR = TL['HIT'], TL['LINES'], TL['DUR']
N = int(DUR * SR) + SR
tt = np.arange(N) / SR
S.seed(7); rng = np.random.default_rng(3)
def db(x): return 10 ** (x / 20)
def rms(x): return np.sqrt(np.mean(x ** 2) + 1e-12)
def env_lin(pts): xs, ys = zip(*pts); return np.interp(tt, xs, ys)
B = 60 / 72
OFF, ON = H['off'], H['on']

# ———————————————— score ————————————————
ev = []
def n(t, inst, p, d, v, pan=0., **k): ev.append(dict(t=t, inst=inst, pitch=p, dur=d, vel=v, pan=pan, **k))
# act 1: a low string bed in D minor under the cold city
for p, v, pan in [('D3', .2, -.3), ('A3', .17, .1), ('F4', .15, .3)]: n(.2, 'cellos' if p == 'D3' else 'violas', p, OFF - .4, v, pan, attack=1.5, release=.3)
# the locks: falling glockenspiel notes, one per shackle (every second window)
for k, p in enumerate(['A6', 'F6', 'E6', 'D6', 'C6', 'A5']): n(H['locks'] + .12 + k * .14, 'glockenspiel', p, 1.4, .28, -.4 + k * .16)
# the machine: one low bowed note when it arrives, a harmonic swell on «مرة وحدة»
n(H['machine'], 'contrabass', 'D2', 5.0, .3, 0, attack=.8, release=1.0)
for p in ['D5', 'A5']: n(H['once'] - .4, 'violins_trem', p, 3.0, .18, .2, attack=.4, release=.6)
music = S.render(ev, dur=DUR + 1); music = np.pad(music, ((0, max(0, N - len(music))), (0, 0)))[:N]
# the music box: an ostinato that runs from the start and breaks when the lights fail
mb = np.zeros((N, 2)); MB = ['D5', 'F5', 'A5', 'F5', 'E5', 'F5', 'D5', 'A4']
t, k = .3, 0
while t < H['cables']:
    jitter = 0 if t < H['once'] else (rng.random() - .4) * .25           # it starts to stumble after «مرة وحدة»
    if t > H['once'] and rng.random() < seg_k if (seg_k := (t - H['once']) / (H['cables'] - H['once'])) else False: t += B / 2; k += 1; continue
    add(mb, P.pluck('music_box', MB[k % 8], vel=.5), t + jitter, db(-6) * (1 - .6 * max(0, (t - H['once']) / (H['cables'] - H['once']))), .25 if k % 2 else -.25)
    t += B / 2; k += 1
music += mb
# act 2: harp arpeggio on the lamp, upright piano, a flute tune
ev2 = []
def m(t, inst, p, d, v, pan=0., **k): ev2.append(dict(t=t, inst=inst, pitch=p, dur=d, vel=v, pan=pan, **k))
for k2, p in enumerate(['D3', 'A3', 'D4', 'F#4', 'A4', 'D5', 'F#5', 'A5']): m(ON + .35 + k2 * .07, 'harp', p, 2.4, .32, -.3 + k2 * .08)
CH = [['D3', 'A3', 'F#4'], ['B2', 'F#3', 'D4'], ['G2', 'D3', 'B3'], ['A2', 'E3', 'C#4']]
bar = 4 * B; t0 = H['paper']
k2 = 0
while t0 + k2 * bar < H['end'] - 1.5:
    ch = CH[k2 % 4]; tb = t0 + k2 * bar
    for j, p in enumerate(ch): m(tb + j * .03, 'upright', p, bar * .95, .24, -.15)
    for j in range(8): m(tb + j * B / 2, 'harp', ch[[0, 2, 1, 2, 0, 2, 1, 2][j]].replace('3', '4').replace('2', '3'), 1.0, .2, .3)
    k2 += 1
TUNE = [('F#5', 1.5), ('E5', .5), ('D5', 1), ('A4', 1), ('B4', 2), ('A4', 1), ('F#4', 1), ('G4', 1.5), ('A4', .5), ('B4', 1), ('D5', 1), ('E5', 3), ('D5', 1)]
tf = H['letter'] + .3
for p, d in TUNE * 2:
    if tf > H['imagine'] + 4: break
    m(tf, 'flute', p, d * B * .95, .28, .2, attack=.06); tf += d * B
for p, v in [('D3', .2), ('A3', .18), ('F#4', .16), ('D5', .14)]: m(H['q1'] - .3, 'cellos' if p == 'D3' else 'violas' if p == 'A3' else 'violins', p, H['end'] - H['q1'] + .2, v, 0, attack=.6, release=.25)
music2 = S.render(ev2, dur=DUR + 1); music2 = np.pad(music2, ((0, max(0, N - len(music2))), (0, 0)))[:N]
music = music + music2
music = S.room(music, size=.55, mix=.22); music = np.pad(music, ((0, max(0, N - len(music))), (0, 0)))[:N]
# the lamp: everything stops on the switch, nothing until it comes back; the final switch cuts it again
gate = np.clip(1 - (tt - OFF) / .08, 0, 1) * (tt < ON) + (tt >= ON) * np.clip(1 - (tt - H['end']) / .1, 0, 1)
music *= gate[:, None]

# ———————————————— foley ————————————————
fx = np.zeros((N, 2))
def tick(v=1., f=2600):
    d = .03; x = t_(d); return norm(hp(noise(d), 3000) * env_exp(d, .002) + np.sin(2 * np.pi * f * x) * env_exp(d, .004) * .4) * v
def switch(v=1.):
    d = .09; x = t_(d); return norm(hp(noise(d), 1500) * env_exp(d, .004) + np.sin(2 * np.pi * 180 * x) * env_exp(d, .015) * .6 + np.sin(2 * np.pi * 1200 * x) * env_exp(d, .006) * .3) * v
def shimmer(d=1.2, f0=1800):
    x = t_(d); s = sum(np.sin(2 * np.pi * f0 * mm * (1 + .2 * x / d) * x + mm) / mm for mm in (1, 1.5, 2, 3)) * np.sin(np.pi * x / d) ** 2 * np.exp(-x / d); return norm(s)
def slide(d=.45, lo=1200, hi=6000):
    return norm(bp(noise(d), lo, hi) * np.sin(np.pi * t_(d) / d) ** 1.5)
def scratch(d=1.2):
    x = t_(d); return norm(bp(noise(d), 2500, 7000) * (.5 + .5 * np.sign(np.sin(2 * np.pi * 9 * x + 3 * np.sin(2 * np.pi * 2 * x)))) * np.sin(np.pi * x / d))
# beds: the city's electrical hum (act 1), crickets and soft wind (act 2), room tone always
hum = (lp(brown(DUR + 1), 200)[:N] * .6 + np.sin(2 * np.pi * 50 * tt) * .02 + np.sin(2 * np.pi * 100 * tt) * .01)
add(fx, hum * env_lin([(0, .8), (H['once'], .9), (H['cables'] + .5, .35), (OFF, .35), (OFF + .05, 0), (DUR + 1, 0)]) * db(-34), 0, 1, 0)
cr = np.zeros(N)
for c0 in np.arange(ON + .4, H['end'], .23):
    if rng.random() < .55: s = int((c0 + rng.random() * .1) * SR); L = int(.06 * SR); cr[s:s + L] += np.sin(2 * np.pi * 4300 * t_(.06)) * np.sin(np.pi * t_(.06) / .06) * (.5 + .5 * np.sign(np.sin(2 * np.pi * 60 * t_(.06))))
add(fx, cr * db(-40), 0, 1, -.3)
wind = bp(noise(DUR + 1), 300, 1400)[:N] * (.6 + .4 * np.sin(2 * np.pi * tt / 5.3))
add(fx, wind * env_lin([(0, 0), (ON, 0), (ON + 1.5, .6), (H['imagine'], .6), (H['imagine'] + 1, .2), (DUR + 1, .2)]) * db(-40), 0, 1, .2)
room_tone = lp(brown(DUR + 1), 150)[:N]; add(fx, room_tone * db(-44), 0, 1, 0)
# actions
for k in range(12): add(fx, tick(.8, 2200 + 140 * k), H['locks'] + .12 + k * .07, db(-32), -.4 + k * .07)
add(fx, whoosh(1.6), H['machine'] - .3, db(-30), 0)
add(fx, shimmer(1.4, 2400), H['exposed'] - .05, db(-30), 0)
add(fx, slide(.5, 300, 2500), H['shutter'] - .02, db(-24), -.4); add(fx, thump(.8, 80), H['shutter'] + .42, db(-22), -.4)
add(fx, whoosh(.7), H['cables'], db(-30), .2); add(fx, thump(.5, 120), H['cables'] + .8, db(-30), .1)
add(fx, switch(), OFF - .05, db(-18), 0)
add(fx, switch(), ON, db(-16), 0); add(fx, shimmer(1.6, 1600), ON + .1, db(-30), 0)
add(fx, slide(.6), H['paper'] - .1, db(-32), 0)
for j in range(2): add(fx, slide(.4, 900, 4500), H['cash'] - .25 + j * .2, db(-30), -.3)
add(fx, slide(.5, 700, 3500), H['letter'] - .3, db(-30), .2); add(fx, thump(.6, 160), H['letter'] + .5, db(-30), .2)
add(fx, scratch(1.4), H['notebook'], db(-36), .3)
for j in range(3): add(fx, slide(.35), H['numbers'] + .2 + j * .45, db(-36), -.2)
add(fx, slide(.4, 400, 2000), H['face'], db(-36), .2)
tk = H['calm']; g = .5
while tk < H['imagine']: add(fx, tick(.6, 1800), tk, db(-36), 0); g = min(1.2, g * 1.12); tk += g
add(fx, tick(1., 3000), H['newlock'] + .05, db(-28), .3)
add(fx, slide(.5), H['q1'] - .1, db(-32), .2); add(fx, slide(.5), H['q2'] + .15, db(-32), -.2)
add(fx, switch(), H['end'] - .05, db(-16), 0)
fx *= np.where((tt > OFF + .1) & (tt < ON - .02), .0, 1)[:, None] + np.where((tt > OFF + .1) & (tt < ON - .02), 1, 0)[:, None] * 0
add(fx, room_tone * np.where((tt > OFF + .1) & (tt < ON), 1, 0) * db(-40), 0, 1, 0)   # the dark: room tone only

# ———————————————— voice (Mahmoud's recorded lines; none yet → a mix without narration) ————————————————
vo = np.zeros(N); have = 0
for l in LINES:
    if not l.get('audio'): continue
    p = os.path.join(TL['studio'], 'public', l['audio'])
    if not os.path.exists(p): continue
    w, sr = sf.read(p, dtype='float32')
    if w.ndim > 1: w = w.mean(1)
    w = soxr.resample(w, sr, SR); s = int(l['t0'] * SR); vo[s:s + len(w)] += w[:N - s]; have += 1
mix_music = music
if have:
    vo = hp(vo, 80)
    def comp(x, thr_db=-24, ratio=3.):
        e = np.sqrt(uniform_filter1d(x ** 2, int(.02 * SR)) + 1e-12); ed = 20 * np.log10(e)
        gdb = np.where(ed > thr_db, (thr_db - ed) * (1 - 1 / ratio), 0); gdb = uniform_filter1d(gdb, int(.01 * SR)); return x * db(gdb)
    vo = comp(vo); act = np.abs(vo) > 1e-4; vo *= db(-18) / rms(vo[act])
    speak = uniform_filter1d(maximum_filter1d(act.astype(float), int(.25 * SR)), int(.25 * SR))
    music *= db(-26) / rms(music[music.any(1)])
    mid = np.stack([bp(music[:, c], 300, 4000) for c in (0, 1)], 1)
    music = music * db(-6 * speak)[:, None] - mid * (1 - db(-3)) * speak[:, None]
else:
    music *= db(-22) / rms(music[music.any(1)])
mix = music + fx + vo[:, None]
mix = np.stack([limit(mix[:, c], .89) for c in (0, 1)], 1)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix[:int(DUR * SR)].astype(np.float32), SR)
print('mix', DUR, 's · voice lines:', have, '· instruments', sorted({e['inst'] for e in ev + ev2}))
