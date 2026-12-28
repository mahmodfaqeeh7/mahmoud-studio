#!/usr/bin/env python3
"""Build an episode's film excerpts + stills from inbox material (film episodes).

Usage:  python tools/film_media.py episode-005-the-hole [--inbox inbox/ep5]

Reads episodes/<id>/film.json and writes public/episodes/<id>/film/<name>.mp4|jpg:
- clips: cut to [in, out] (max 4 s), audio REMOVED, 1920 wide, H.264;
- stills: copied as JPG.
The output folder is git-ignored (film material is never committed).
"""
import argparse, json, shutil, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MAX = 4.0


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('episode')
    ap.add_argument('--inbox', default=None)
    a = ap.parse_args()
    spec = json.loads((ROOT / 'episodes' / a.episode / 'film.json').read_text(encoding='utf-8'))
    inbox = Path(a.inbox or ROOT / spec['sources']['dir'])
    out = ROOT / spec['out']
    out.mkdir(parents=True, exist_ok=True)
    bad = 0
    for name, c in spec['clips'].items():
        src = inbox / c['src']
        dur = min(MAX, c['out'] - c['in'])
        if not src.exists():
            print(f'missing {src}'); bad += 1; continue
        r = subprocess.run(['ffmpeg', '-y', '-v', 'error', '-ss', f"{c['in']:.2f}", '-i', str(src), '-t', f'{dur:.2f}', '-an',
                            '-vf', (f"crop={c['crop']}," if c.get('crop') else '') + (c['vf'] + ',' if c.get('vf') else '') + 'scale=1920:-2,setsar=1', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p',
                            str(out / f'{name}.mp4')], capture_output=True, text=True)
        if r.returncode: print(name, r.stderr[-300:]); bad += 1
    for name, rel in spec['stills'].items():
        src = inbox / rel
        if not src.exists():
            print(f'missing {src}'); bad += 1; continue
        try:   # trim letterbox bars so the still fills our paper frame
            from PIL import Image
            im = Image.open(src).convert('RGB'); g = im.convert('L')
            rows = [y for y in range(im.height) if sum(g.crop((0, y, im.width, y + 1)).getdata()) / im.width > 14]
            if rows and (rows[0] > 8 or rows[-1] < im.height - 9):
                im = im.crop((0, rows[0] + 2, im.width, rows[-1] - 2))
            im.save(out / f'{name}.jpg', quality=92)
        except ImportError:
            shutil.copyfile(src, out / f'{name}.jpg')
    print(f"{len(spec['clips'])} clips + {len(spec['stills'])} stills -> {out}" + (f'  ({bad} problems)' if bad else ''))
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
