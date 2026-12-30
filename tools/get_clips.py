#!/usr/bin/env python3
"""Download an episode's film clips and trailers into its inbox (run on the PC).

Usage:  python tools/get_clips.py episode-009-empty-page [--only=up_book,gd_piano] [--again]

Reads episodes/<id>/media/downloads.json. Each item has a direct "url", or a "search" (first short match wins).
Files already there are skipped. --again replaces them with the NEXT search match (for a wrong video).
"""
import json, re, shutil, subprocess, sys, time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SKIP = r"reaction|recap|review|parody|lego|tutorial|karaoke|cover|full movie|explained|analysis|sheet music|slowed|lyrics"
PAUSE = 40   # seconds between downloads: asking fast is what triggers YouTube's bot check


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
        print(f"\n> {n}: {it['need']}", flush=True)
        if 'url' in it: url = it['url']
        else:   # search only reads the result list; then ONE video is opened, not eight
            old = set(seen.read_text(encoding='utf-8').split()) if seen.exists() else set()
            q = subprocess.run([*yt, '--flat-playlist', '--no-warnings', '--print', '%(id)s\t%(duration)s\t%(title)s', f"ytsearch12:{it['search']}"], capture_output=True, text=True, encoding='utf-8', errors='replace')
            url = None
            for row in q.stdout.splitlines():
                vid, dur, title = (row.split('\t', 2) + ['', ''])[:3]
                try: d = float(dur)
                except ValueError: continue
                if vid in old or not 12 < d < it.get('max', 480) or re.search(SKIP, title, re.I): continue
                url = f'https://www.youtube.com/watch?v={vid}'; break
            if not url: bad.append(n); print('  no match found'); continue
        p = subprocess.run([*yt, '--no-playlist', '--no-warnings', '-f', 'bv*[height<=1080]+ba/b[height<=1080]/b', '--merge-output-format', 'mp4', '--remux-video', 'mp4',
                            '--no-simulate', '--print', 'before_dl:   %(title)s [%(duration_string)s] %(webpage_url)s', '-o', str(out / f'{n}.new.%(ext)s'), url],
                           stderr=subprocess.PIPE, text=True, encoding='utf-8', errors='replace')
        if tmp.exists():
            tmp.replace(f); got.append(n)
            if 'search' in it: seen.open('a', encoding='utf-8').write(url.split('=')[-1] + '\n')
            print('  saved'); time.sleep(PAUSE); continue
        bad.append(n)
        if 'not a bot' in p.stderr:   # YouTube asked us to stop, so we stop. No retry loop, no account cookies.
            print('  YouTube is asking for a pause. Stopping here.')
            print('  Wait a few hours, then run the same command: it continues from here.')
            break
        print('  ' + (p.stderr.strip().splitlines() or ['failed'])[-1][:200])
    print(f'\nDone: {len(got)} ok' + (f" · MISSING: {', '.join(bad)}" if bad else ''))
    left = [i['name'] for i in spec['items'] if not (out / (i['name'] + '.mp4')).exists()]
    print('Still needed: ' + (', '.join(left) or 'nothing, all here'))


main()
