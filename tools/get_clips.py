#!/usr/bin/env python3
"""Download an episode's film clips and trailers into its inbox (run on the PC).

Usage:  python tools/get_clips.py episode-009-empty-page [--only=up_book,gd_piano] [--again]

Reads episodes/<id>/media/downloads.json. Each item has a direct "url", or a "search" (first short match wins).
Files already there are skipped. --again replaces them with the NEXT search match (for a wrong video).
"""
import json, shutil, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SKIP = r"reaction|recap|review|parody|lego|tutorial|karaoke|cover|full movie|explained|analysis|sheet music|slowed|lyrics"


def ytdlp():
    try:
        import yt_dlp  # noqa: F401
        return [sys.executable, '-m', 'yt_dlp']
    except ImportError:
        if shutil.which('yt-dlp'): return ['yt-dlp']
        sys.exit('yt-dlp is missing. Run:  python -m pip install -U yt-dlp')


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    if not args: sys.exit(__doc__)
    only = next((a.split('=', 1)[1].split(',') for a in sys.argv if a.startswith('--only=')), None)
    again = '--again' in sys.argv
    if again and not only: sys.exit('--again needs --only=<name>')
    spec = json.loads((ROOT / 'episodes' / args[0] / 'media' / 'downloads.json').read_text(encoding='utf-8'))
    out = ROOT / spec['dir']; out.mkdir(parents=True, exist_ok=True)
    yt = ytdlp(); got, bad = [], []
    for it in spec['items']:
        n = it['name']
        if only and n not in only: continue
        f, seen = out / f'{n}.mp4', out / f'{n}.seen.txt'
        if f.exists() and not again: got.append(n); print(f'= {n} (already there)'); continue
        tmp = out / f'{n}.new.mp4'
        tmp.unlink(missing_ok=True)
        cmd = [*yt, '--no-playlist', '--no-warnings', '-f', 'bv*[height<=1080]+ba/b[height<=1080]/b', '--merge-output-format', 'mp4', '--remux-video', 'mp4',
               '--no-simulate', '--print', 'before_dl:   %(title)s [%(duration_string)s] %(webpage_url)s', '-o', str(out / f'{n}.new.%(ext)s')]
        if 'url' in it: cmd += [it['url']]
        else:
            cmd += ['--max-downloads', '1', '--download-archive', str(seen),
                    '--match-filters', f"duration>?12 & duration<?{it.get('max', 480)} & title!~='(?i){SKIP}'", f"ytsearch8:{it['search']}"]
        print(f"\n> {n}: {it['need']}")
        subprocess.run(cmd)
        if tmp.exists(): tmp.replace(f); got.append(n)
        else: bad.append(n)
    print(f'\nDone: {len(got)} ok' + (f" · MISSING: {', '.join(bad)}" if bad else ''))
    if bad: print('Send me this list. Try once more with:  python -m pip install -U yt-dlp')


main()
