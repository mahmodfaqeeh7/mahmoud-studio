import React from 'react';
import {AbsoluteFill, Freeze, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F} from '../brand';
import {BoardSurface, Write} from '../board/kit';

/**
 * A short film excerpt used for commentary (film episodes, copyright-safe rules from Ep5):
 * - the file is pre-trimmed by tools/film_media.py (≤ 4 s, no audio track) and lives in a git-ignored folder;
 * - always muted here as well; shown inside our own paper frame on the board, tilted, graded, never full-screen;
 * - `zoom` crops edges (Netflix bug / burned subtitles); `cropBottom` hides subtitle band (0–0.3);
 * - if the beat is longer than the clip, it slows (≥ 0.7×) and then holds its last frame.
 * Optional `title`/`sub` write a label beside the frame (character name / original name).
 * `audio` (rare, Mahmoud's call): plays the clip's own sound at 1× — for a short real archive quote (e.g. Ep6 lawyer interview).
 *   The beat must have no narration over it. Never with film/series audio, never in Shorts.
 */
export type FilmClipProps = {
  src: string; clipMs?: number; w?: number; rot?: number; from?: 'drop' | 'slide-left' | 'slide-right';
  zoom?: number; cropBottom?: number; aspect?: number; bw?: boolean; audio?: boolean; title?: string; sub?: string; credit?: string;
};

const grain = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)' opacity='.55'/></svg>")`;

export const FilmClip: React.FC<FilmClipProps> = ({src, clipMs = 4000, w, rot = -1.5, from = 'drop', zoom = 1.08, cropBottom = 0, aspect = 2.39, bw, audio, title, sub, credit = 'The Platform (2019)'}) => {
  const f = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const side = Boolean(title);
  const W = w ?? (side ? 1200 : 1560);
  const VH = (W * 9) / 16;                       // video box (16:9 source incl. letterbox)
  const top = -(VH - W / aspect) / 2;            // hide the source's letterbox bars
  const H = Math.round((W / aspect) * (1 - cropBottom));
  const at = 6;
  const sp = spring({frame: Math.max(0, f - at), fps, config: {damping: 15, stiffness: 120}});
  const dx = from === 'slide-left' ? (1 - sp) * -1100 : from === 'slide-right' ? (1 - sp) * 1100 : 0;
  const s = from === 'drop' ? interpolate(sp, [0, 1], [1.3, 1]) : 1;
  const r = rot + (from === 'drop' ? (1 - sp) * 5 : 0);
  const clipFrames = Math.floor((clipMs / 1000) * fps) - 1;
  const avail = Math.max(1, durationInFrames - at);
  const rate = audio ? 1 : avail > clipFrames ? Math.max(0.7, clipFrames / avail) : 1;
  const playFrames = Math.floor(clipFrames / rate);
  const push = zoom + Math.min(f, 400) * 0.00025;
  const vid = (
    <OffthreadVideo src={staticFile(src)} muted={!audio} playbackRate={rate}
      style={{width: W, height: VH, objectFit: 'cover', display: 'block', position: 'absolute', left: 0, top, transform: `scale(${push})`, transformOrigin: '50% 45%',
        filter: bw ? 'grayscale(1) contrast(1.15)' : 'contrast(1.06) saturate(.85) brightness(.97)'}} />
  );
  return (
    <AbsoluteFill style={{background: C.night, overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0}}><BoardSurface /></div>
      <div style={{position: 'absolute', left: side ? 720 : 960, top: 540, opacity: Math.min(1, Math.max(0, f - at) / 6),
        transform: `translate(-50%, -50%) translateX(${dx}px) rotate(${r}deg) scale(${s})`}}>
        <div style={{background: '#fbf8f2', padding: 16, boxShadow: `16px 20px 0 ${C.night}cc, 0 30px 60px rgba(0,0,0,.45)`, position: 'relative'}}>
          <div style={{width: W, height: H, overflow: 'hidden', position: 'relative', background: '#000'}}>
            <Sequence from={at} durationInFrames={playFrames} layout="none">{vid}</Sequence>
            {durationInFrames - at > playFrames && (
              <Sequence from={at + playFrames} layout="none"><Freeze frame={playFrames - 1}>{vid}</Freeze></Sequence>
            )}
            <div style={{position: 'absolute', inset: 0, backgroundImage: grain, mixBlendMode: 'overlay', opacity: 0.45}} />
            <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, transparent 55%, rgba(7,15,38,.5))'}} />
          </div>
          <div style={{position: 'absolute', right: 20, bottom: -36, fontFamily: F.en, fontWeight: 800, fontSize: 18, color: C.mist, direction: 'ltr'}}>{credit}</div>
        </div>
      </div>
      {title && <Write at={20} x={1600} y={sub ? 480 : 540} text={title} size={76} />}
      {sub && (/[\u0600-\u06FF]/.test(sub)
        ? <Write at={30} x={1600} y={585} text={sub} size={40} weight={700} color={C.mist} />
        : <Write at={30} x={1600} y={585} text={sub} size={44} font={F.en} weight={800} color={C.mist} ltr />)}
    </AbsoluteFill>
  );
};
