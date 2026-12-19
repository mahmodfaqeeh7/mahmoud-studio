# Ep5 «الحفرة»: film material shot list

Film material = short supporting shots inside our frames (paper/tape), **no film audio, never in the Shorts**.
Raw files go in `inbox/ep5/` (git-ignored). Run `python tools/film_frames.py inbox/ep5/*.mp4` → frames + contact sheets in `inbox/ep5/frames/`. Then I tag them into `inbox/ep5/picks.json` (character / line).

Sources (best → fallback):
1. **Official trailers** (Netflix / Latido Films on YouTube): Spanish + English versions, plus the teaser. Download on your PC: `pip install yt-dlp` then `yt-dlp -f "bv*[height<=1080]+ba/b" -o "inbox/ep5/%(title)s.%(ext)s" <url>`.
2. **Official stills / backdrops** (TMDB "Backdrops" tab, Netflix media centre, the press kit). Save into `inbox/ep5/stills/`.
3. **Your own film screenshots**: Netflix blocks screenshots (black frame); use them only if you have another legal copy.

## Characters: one hero portrait each (a still, clean face, used for «character card» intros)

| id | Character | Actor | First line it appears | Shot wanted |
|---|---|---|---|---|
| goreng | غورينغ | Ivan Massagué | c1-2 | waking in cell 48 / looking down the hole |
| trimagasi | تريماغاسي | Zorion Eguileor | c1-10 | holding the knife, «Obviously» smile |
| miharu | ميهارو | Alexandra Masangkay | c1-13 | riding the platform down |
| imoguiri | إيموغيري | Antonia San Juan | c3-1 | with the dog (Ramses II) |
| baharat | بهارات | Emilio Buale | c4-1 | holding the rope / ready to descend |
| girl | البنت | (child, uncredited) | c5-3 | in the corner of level 333. **Child: a still only, no close-up; or draw her** |
| admin | الإدارة / الطابق صفر | — | c1-4, c4-8 | the kitchen, chefs plating, the panna cotta |

## Key moments by line (video 2–4 s or still)

| Line | Moment | Type | Likely in trailer? |
|---|---|---|---|
| c1-2 | Goreng wakes, «48» on the wall | still | yes |
| c1-3 | looking down the hole: floors below | video | yes |
| c1-4 | the platform with the feast descends | video | yes |
| c1-9 | the book (Don Quixote) | still | maybe |
| c1-10 | Trimagasi's knife (Samurai Plus) | still | yes |
| c1-13 | Miharu on the platform | video | yes |
| c2-1 | Goreng tied up on 171 | still | yes |
| c2-6 | Trimagasi hallucination | still | maybe |
| c3-1 | Imoguiri + dog on level 33 | still | maybe |
| c3-6 | Imoguiri lowering the ration, «take only this» | video | maybe |
| c4-1 | Baharat on level 6 | still | yes |
| c4-3 | descending on the platform, armed | video | yes |
| c4-8 | the panna cotta | still | yes (kitchen) |
| c4-9 | fights on the way down (wide, not gore) | video | yes |
| c5-2 | platform keeps descending (dark floors) | video | maybe |
| c5-12 | the platform rising (girl alone) | still | no → draw it |

**Never use**: gore / cannibalism close-ups, the suicide scene (c3-9), the child in close-up. We hint, we draw.

## Our board covers the rest
Rules/levels diagram (c1-4…c1-7), the descent plan (c4-3…c4-6), Stanford hook (c0-*) = our drawings + archive (Stanford stays our own art).

## Collected (Dec 19)
On Mahmoud's PC under `inbox/ep5/` (never committed):
- `stills/tmdb_*.jpg`: 17 TMDB stills/posters.
- `imdb/imdb_NN_<tag>.jpg`: 50 IMDb stills, renamed by what's in the frame (ids in `media/imdb_stills.txt`).
- `Ez0rXJfjnsc.mp4` (Latido trailer, clean, small burned subs in some shots) · `RlfooqeZcdY.mp4` (Netflix main trailer: Netflix bug top-right + subs → zoom 1.15 inside our frame).
- `picks.json`: 45 picks (21 stills, 24 clips ≤4 s, muted) mapped to script lines c1-1…c6-8.
- `character_board.jpg`: cards for Goreng, Trimagasi, Miharu, Imoguiri, Baharat, the Administration.
Still missing: the girl (only a wide still, by design), Imoguiri's dog close shot, the platform rising (draw it).
