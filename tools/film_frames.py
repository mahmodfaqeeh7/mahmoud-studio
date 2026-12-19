#!/usr/bin/env python3
"""Pull scene frames from film material (trailer, clips) and build contact sheets.

Usage:
  python tools/film_frames.py inbox/ep5/trailer.mp4 [more.mp4 ...] --out inbox/ep5/frames
  python tools/film_frames.py inbox/ep5/*.mp4 --scene 0.25 --every 4

For each video it saves one JPG per detected cut (plus one every N seconds inside
long shots), named <video>_<mm-ss.s>.jpg so the timestamp is in the name, then
writes sheet_<video>_NN.jpg contact sheets (6x5 tiles, timestamp on each tile)
for quick review. Files stay in inbox/ (never committed).
"""
import argparse, glob, json, os, re, subprocess, sys
from pathlib import Path


def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True)


def duration(p):
    r = run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "json", str(p)])
    return float(json.loads(r.stdout)["format"]["duration"])


def cuts(p, thr):
    r = run(["ffmpeg", "-hide_banner", "-i", str(p), "-vf",
             f"select='gt(scene,{thr})',showinfo", "-an", "-f", "null", "-"])
    return [float(m) for m in re.findall(r"pts_time:([\d.]+)", r.stderr)]


def stamp(t):
    return f"{int(t // 60):02d}-{t % 60:04.1f}"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("videos", nargs="+")
    ap.add_argument("--out", default=None)
    ap.add_argument("--scene", type=float, default=0.3, help="cut threshold 0..1")
    ap.add_argument("--every", type=float, default=5.0, help="extra frame every N s inside long shots")
    ap.add_argument("--skip", type=float, default=0.4, help="seconds after a cut (avoid blur/fades)")
    a = ap.parse_args()
    vids = [Path(f) for pat in a.videos for f in (sorted(glob.glob(pat)) or [pat])]  # PowerShell doesn't expand *
    for v in vids:
        out = Path(a.out or v.parent / "frames")
        out.mkdir(parents=True, exist_ok=True)
        D = duration(v)
        ts = [0.0] + cuts(v, a.scene) + [D]
        picks = []
        for s, e in zip(ts, ts[1:]):
            if e - s < 0.5:
                continue
            t = s + min(a.skip, (e - s) / 2)
            while t < e - 0.2:
                picks.append(t)
                t += a.every
        names = []
        for t in picks:
            f = out / f"{v.stem}_{stamp(t)}.jpg"
            run(["ffmpeg", "-y", "-v", "error", "-ss", f"{t:.2f}", "-i", str(v),
                 "-frames:v", "1", "-q:v", "2", str(f)])
            if f.exists():
                names.append(f)
        # contact sheets: 6 cols x 5 rows, 320x180 tiles, timestamp on each tile
        from PIL import Image, ImageDraw
        per, W, H = 30, 320, 180
        for i in range(0, len(names), per):
            chunk = names[i:i + per]
            rows = (len(chunk) + 5) // 6
            sheet = Image.new("RGB", (6 * (W + 4) + 4, rows * (H + 4) + 4), "white")
            for k, n in enumerate(chunk):
                im = Image.open(n).convert("RGB")
                im.thumbnail((W, H))
                x, y = 4 + (k % 6) * (W + 4), 4 + (k // 6) * (H + 4)
                sheet.paste(im, (x + (W - im.width) // 2, y + (H - im.height) // 2))
                d = ImageDraw.Draw(sheet)
                d.rectangle([x, y, x + 92, y + 20], fill="black")
                d.text((x + 5, y + 4), n.stem.split("_")[-1], fill="yellow")
            sheet.save(out / f"sheet_{v.stem}_{i // per + 1:02d}.jpg", quality=85)
        print(f"{v.name}: {len(names)} frames, {(len(names) + per - 1) // per} sheets -> {out}")


if __name__ == "__main__":
    main()
