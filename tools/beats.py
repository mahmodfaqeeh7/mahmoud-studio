"""Beat map for a music file (librosa, free).
Usage:  python tools/beats.py public/music/tension.mp3 [--fps 30] [--out public/music/tension.beats.json]
Writes {bpm, beats:[sec], downbeats:[sec], onsets:[sec], beatFrames:[frame], downbeatFrames:[frame]}.
Use beatFrames as `at` values so board pops / reveals land on the beat (Shorts, intros, montages)."""
import argparse, json, pathlib
import librosa, numpy as np

ap = argparse.ArgumentParser()
ap.add_argument('src'); ap.add_argument('--fps', type=int, default=30); ap.add_argument('--out')
a = ap.parse_args()
y, sr = librosa.load(a.src, sr=22050, mono=True)
tempo, beats = librosa.beat.beat_track(y=y, sr=sr, units='time')
onsets = librosa.onset.onset_detect(y=y, sr=sr, units='time', backtrack=True)
# downbeats ≈ every 4th beat, starting at the strongest of the first four
strength = librosa.onset.onset_strength(y=y, sr=sr)
bf = librosa.time_to_frames(beats, sr=sr)
first = int(np.argmax([strength[f] if f < len(strength) else 0 for f in bf[:4]])) if len(bf) else 0
down = beats[first::4]
r = lambda xs: [round(float(x), 3) for x in xs]
out = {'src': a.src, 'bpm': round(float(np.atleast_1d(tempo)[0]), 1), 'beats': r(beats), 'downbeats': r(down), 'onsets': r(onsets),
       'beatFrames': [int(round(t * a.fps)) for t in beats], 'downbeatFrames': [int(round(t * a.fps)) for t in down]}
dst = pathlib.Path(a.out or pathlib.Path(a.src).with_suffix('.beats.json'))
dst.write_text(json.dumps(out, indent=1))
print(f"{dst}: {out['bpm']} bpm, {len(beats)} beats, {len(down)} downbeats")
