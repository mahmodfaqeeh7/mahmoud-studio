import React from 'react';
import {AbsoluteFill, Audio, Easing, Freeze, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {SceneVisual} from './Episode';
import {Subtitles} from './components/Subtitles';
import {lineOffsets, Manifest, Scene, sceneFrames, TRANSITION_FRAMES} from './lib/manifest';
import {C} from './brand';
import {BackdropOff} from './components/Backdrop';

/**
 * "Huge board" test: every beat lives on one giant board. The camera dashes
 * (zoom out → fly → zoom in) to the next spot, and each scene builds itself
 * when the camera arrives. Visited scenes stay on the board, finished.
 */
export type BoardTestProps = {
  manifest: Manifest;
  beats: string[];
  look: 'grid' | 'cork' | 'canvas';  // canvas = one endless surface, no frames: the camera slides to empty space
  dash: 'beat' | 'chapter';   // dash between every beat, or only between chapters
  capSec?: number;            // shorten beats for a quick test
  audio?: boolean;            // voice (needs the audio files locally); subtitles always on
};

const TW = 1920, TH = 1080;
export const DASH = 24, OVERVIEW = 70, HOLD = 40;

const rng = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

export const boardPlan = (p: BoardTestProps, fps: number) => {
  const scenes = p.beats.map((id) => p.manifest.scenes.find((s) => s.id === id)).filter(Boolean) as Scene[];
  const tileOf: number[] = [];
  scenes.forEach((s, i) => {
    if (i === 0) return tileOf.push(0);
    const same = p.dash === 'chapter' && s.chapter === scenes[i - 1].chapter;
    tileOf.push(same ? tileOf[i - 1] : tileOf[i - 1] + 1);
  });
  const nTiles = tileOf[tileOf.length - 1] + 1;
  const start: number[] = [], dur: number[] = [];
  let t = 0;
  scenes.forEach((s, i) => {
    if (i > 0 && tileOf[i] !== tileOf[i - 1]) t += DASH;
    const d = Math.min(sceneFrames(s, fps), p.capSec ? Math.round(p.capSec * fps) : Infinity);
    start.push(t); dur.push(d); t += d;
  });
  // Random-looking spots on a loose grid of cells (no two tiles share a cell).
  const r = rng(7 + nTiles * 13);
  const cols = Math.max(3, Math.ceil(Math.sqrt(nTiles * 1.6)));
  const rows = Math.ceil((nTiles * 1.6) / cols);
  const cells = Array.from({length: cols * rows}, (_, k) => k).sort(() => r() - 0.5);
  const GX = 2500, GY = 1650;
  const pos = Array.from({length: nTiles}, (_, k) => {
    const c = cells[k];
    return {
      x: 600 + (c % cols) * GX + (r() - 0.5) * 420,
      y: 600 + Math.floor(c / cols) * GY + (r() - 0.5) * 300,
      rot: p.look === 'cork' ? (r() - 0.5) * 6 : 0,
    };
  });
  let boardW = 1200 + cols * GX, boardH = 1200 + rows * GY;
  if (p.look === 'canvas') {
    // random walk: each new scene goes to an empty neighbouring screen
    const seen = new Set(['0,0']);
    const cells2: [number, number][] = [[0, 0]];
    const dirs: [number, number][] = [[1, 0], [0, 1], [-1, 0], [0, -1]];
    for (let k = 1; k < nTiles; k++) {
      const [cx, cy] = cells2[k - 1];
      const free = dirs.map(([dx, dy]) => [cx + dx, cy + dy] as [number, number]).filter(([x, y]) => !seen.has(`${x},${y}`));
      const pick = free.length ? free[Math.floor(r() * free.length)] : [cx + 1, cy] as [number, number];
      seen.add(`${pick[0]},${pick[1]}`); cells2.push(pick);
    }
    const minX = Math.min(...cells2.map((c) => c[0])), minY = Math.min(...cells2.map((c) => c[1]));
    const maxX = Math.max(...cells2.map((c) => c[0])), maxY = Math.max(...cells2.map((c) => c[1]));
    const M = 1400;
    cells2.forEach(([x, y], k) => { pos[k] = {x: M + (x - minX) * TW, y: M + (y - minY) * TH, rot: 0}; });
    boardW = 2 * M + (maxX - minX + 1) * TW; boardH = 2 * M + (maxY - minY + 1) * TH;
  }
  const end = t;
  return {scenes, tileOf, nTiles, start, dur, pos, boardW, boardH, end, total: end + OVERVIEW + HOLD};
};

const ease = Easing.bezier(0.65, 0, 0.35, 1);

const Board: React.FC<{look: 'grid' | 'cork' | 'canvas'; w: number; h: number}> = ({look, w, h}) =>
  look === 'canvas' ? (
    <div style={{position: 'absolute', width: w, height: h, background: C.night,
      backgroundImage: 'radial-gradient(rgba(11,75,212,.30) 2px, transparent 2.4px)', backgroundSize: '22px 22px'}} />
  ) : look !== 'cork' ? (
    <div style={{position: 'absolute', width: w, height: h, background: `radial-gradient(circle at 50% 50%, ${C.navy}, ${C.night} 70%)`}}>
      <div style={{position: 'absolute', inset: 0, opacity: 0.35,
        backgroundImage: `linear-gradient(${C.cobalt}55 2px, transparent 2px), linear-gradient(90deg, ${C.cobalt}55 2px, transparent 2px),
          linear-gradient(${C.cobalt}22 1px, transparent 1px), linear-gradient(90deg, ${C.cobalt}22 1px, transparent 1px)`,
        backgroundSize: '400px 400px, 400px 400px, 80px 80px, 80px 80px'}} />
    </div>
  ) : (
    <div style={{position: 'absolute', width: w, height: h, background: '#a87a4f',
      backgroundImage: `radial-gradient(#7d5533 2.5px, transparent 3px), radial-gradient(#c79a6c 2px, transparent 2.5px), radial-gradient(#8f6440 3px, transparent 3.5px)`,
      backgroundSize: '37px 41px, 53px 47px, 71px 67px', backgroundPosition: '0 0, 19px 23px, 40px 11px'}}>
      <div style={{position: 'absolute', inset: 0, boxShadow: 'inset 0 0 600px rgba(0,0,0,.55)'}} />
    </div>
  );

const Pin: React.FC = () => (
  <div style={{position: 'absolute', left: TW / 2 - 34, top: -40, width: 68, height: 68, borderRadius: 34, zIndex: 3,
    background: 'radial-gradient(circle at 35% 30%, #ff9a7a, #d8431b 55%, #7a1c06)', boxShadow: '6px 10px 14px rgba(0,0,0,.5)'}} />
);

export const BoardTest: React.FC<BoardTestProps> = (props) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const P = boardPlan(props, fps);
  const {look} = props;
  const center = (k: number) => ({x: P.pos[k].x + TW / 2, y: P.pos[k].y + TH / 2});
  const fit = look === 'cork' ? 0.86 : look === 'canvas' ? 1 : 0.92;        // how much of the frame the scene fills when we arrive
  const base = (width / TW) * fit;

  // ---- camera ----
  let cx = center(0).x, cy = center(0).y, s = base, blur = 0;
  const last = P.scenes.length - 1;
  for (let i = 0; i <= last; i++) {
    const a = P.start[i], b = a + P.dur[i];
    if (frame >= a && frame < b) {
      ({x: cx, y: cy} = center(P.tileOf[i]));
      s = base * (look === 'canvas' ? 1 : interpolate(frame - P.start[P.tileOf.indexOf(P.tileOf[i])], [0, 400], [1, 1.06], {extrapolateRight: 'clamp'}));
      break;
    }
    const next = P.start[i + 1];
    if (i < last && frame >= b && frame < next) {
      const p = ease((frame - b) / (next - b));
      const A = center(P.tileOf[i]), B = center(P.tileOf[i + 1]);
      cx = A.x + (B.x - A.x) * p; cy = A.y + (B.y - A.y) * p;
      const dip = Math.sin(Math.PI * p);
      s = base * (1 - (look === 'canvas' ? 0.12 : 0.62) * dip);
      blur = dip * (look === 'canvas' ? 3 : 5);
      break;
    }
    if (i === last && frame >= b) {
      const p = ease(Math.min(1, (frame - b) / OVERVIEW));
      const sAll = Math.min(width / P.boardW, height / P.boardH) * 0.98;
      const A = center(P.tileOf[last]);
      cx = A.x + (P.boardW / 2 - A.x) * p; cy = A.y + (P.boardH / 2 - A.y) * p;
      s = base * (sAll / base) ** p;
    }
  }

  // ---- tiles ----
  const tiles = Array.from({length: P.nTiles}, (_, k) => {
    const mine = P.scenes.map((_, i) => i).filter((i) => P.tileOf[i] === k);
    const cur = [...mine].reverse().find((i) => frame >= P.start[i]);
    let content: React.ReactNode = null;
    if (cur !== undefined) {
      const sc = P.scenes[cur];
      const live = frame < P.start[cur] + P.dur[cur];
      const visual = <SceneVisual scene={sc} episodeId={props.manifest.id} />;
      content = live ? (
        <Sequence from={P.start[cur]} durationInFrames={P.dur[cur]}>{visual}</Sequence>
      ) : (
        <Freeze frame={P.dur[cur] - 1}>{visual}</Freeze>
      );
      // inside one tile (chapter mode): quick crossfade from the previous beat
      const prev = mine[mine.indexOf(cur) - 1];
      if (live && prev !== undefined && frame - P.start[cur] < 8) {
        content = (
          <>
            {content}
            <AbsoluteFill style={{opacity: 1 - (frame - P.start[cur]) / 8}}>
              <Freeze frame={P.dur[prev] - 1}><SceneVisual scene={P.scenes[prev]} episodeId={props.manifest.id} /></Freeze>
            </AbsoluteFill>
          </>
        );
      }
    }
    const {x, y, rot} = P.pos[k];
    if (look === 'canvas') {
      const feather = 'linear-gradient(to right, transparent, #000 9%, #000 91%, transparent), linear-gradient(to bottom, transparent, #000 12%, #000 88%, transparent)';
      return (
        <div key={k} style={{position: 'absolute', left: x, top: y, width: TW, height: TH, overflow: 'hidden',
          maskImage: feather, WebkitMaskImage: feather, maskComposite: 'intersect', WebkitMaskComposite: 'source-in'}}>
          <BackdropOff.Provider value>{content}</BackdropOff.Provider>
        </div>
      );
    }
    const frameStyle: React.CSSProperties = look === 'cork'
      ? {background: '#f4efe6', padding: 22, boxShadow: '18px 26px 40px rgba(0,0,0,.55)'}
      : {borderRadius: 22, outline: `3px solid ${C.cobalt}`, boxShadow: `0 0 60px ${C.cobalt}66`};
    return (
      <div key={k} style={{position: 'absolute', left: x - (look === 'cork' ? 22 : 0), top: y - (look === 'cork' ? 22 : 0), transform: `rotate(${rot}deg)`, ...frameStyle}}>
        {look === 'cork' && <Pin />}
        <div style={{position: 'relative', width: TW, height: TH, overflow: 'hidden', borderRadius: look === 'cork' ? 0 : 22,
          background: content ? C.night : look === 'cork' ? '#e9e2d4' : `${C.night}aa`,
          border: content || look === 'cork' ? 'none' : `4px dashed ${C.mist}66`}}>
          {content}
        </div>
      </div>
    );
  });

  // ---- red string between visited tiles (cork) ----
  const string = look === 'cork' && (
    <svg width={P.boardW} height={P.boardH} style={{position: 'absolute', left: 0, top: 0, zIndex: 5, pointerEvents: 'none'}}>
      {P.scenes.map((_, i) => {
        if (i === 0 || P.tileOf[i] === P.tileOf[i - 1]) return null;
        const a = P.pos[P.tileOf[i - 1]], b = P.pos[P.tileOf[i]];
        const x1 = a.x + TW / 2, y1 = a.y - 6, x2 = b.x + TW / 2, y2 = b.y - 6;
        const len = Math.hypot(x2 - x1, y2 - y1);
        const t0 = P.start[i - 1] + P.dur[i - 1];
        const p = interpolate(frame, [t0, t0 + DASH], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
        if (p <= 0) return null;
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#c1121f" strokeWidth={9} strokeLinecap="round"
          strokeDasharray={len} strokeDashoffset={len * (1 - p)} style={{filter: 'drop-shadow(4px 6px 4px rgba(0,0,0,.45))'}} />;
      })}
    </svg>
  );

  return (
    <AbsoluteFill style={{background: look === 'cork' ? '#3b2716' : C.night, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: P.boardW, height: P.boardH, transformOrigin: '0 0',
        transform: `translate(${width / 2}px, ${height / 2}px) scale(${s}) translate(${-cx}px, ${-cy}px)`,
        filter: blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : undefined}}>
        <Board look={look} w={P.boardW} h={P.boardH} />
        {tiles}
        {string}
      </div>
      {look === 'canvas' && (
        <AbsoluteFill style={{pointerEvents: 'none', background: `radial-gradient(ellipse 50% 45% at ${50 + Math.sin(frame / 90) * 6}% ${50 + Math.cos(frame / 110) * 5}%, rgba(11,75,212,.35), transparent 70%)`, mixBlendMode: 'screen',
          opacity: interpolate(frame, [P.end, P.end + OVERVIEW / 2], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}} />
      )}
      {/* voice + subtitles stay on the screen, not on the board */}
      {P.scenes.map((sc, i) => {
        const offs = lineOffsets(sc);
        return sc.lines.map((l, j) => l.audio ? (
          <Sequence key={l.id} from={P.start[i] + TRANSITION_FRAMES + Math.round((offs[j] / 1000) * fps)}
            durationInFrames={Math.min(Math.ceil((l.audio.durationMs / 1000) * fps) + 6, Math.max(1, P.start[i] + P.dur[i] - (P.start[i] + TRANSITION_FRAMES + Math.round((offs[j] / 1000) * fps))))} layout="none">
            {props.audio !== false && <Audio src={staticFile(l.audio.file)} />}
            {l.words && <Subtitles words={l.words} />}
          </Sequence>
        ) : null);
      })}
    </AbsoluteFill>
  );
};
