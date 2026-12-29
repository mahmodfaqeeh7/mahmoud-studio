// Kinetic text (Mahmoud, Dec 27 2026): a sentence never appears all at once. Each word flies in when the voice says it.
// Switched on per episode with "kinetic": true in the manifest (Ep7 onwards); without it the scenes behave exactly as before.
// Follows the five motion rules: fast launch + soft brake, blur in flight, overlapping words, stretch then squash, nothing pops off.
import React, {createContext, useContext} from 'react';
import {Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C} from '../brand';
import {lineOffsets, Scene, TRANSITION_FRAMES} from '../lib/manifest';

type Spoken = {w: string; f: number};
const Ctx = createContext<Spoken[] | null>(null);
/** letters only, spelling variants unified, so «القانون…» matches «القانون» */
const norm = (s: string) => s.replace(/[\u064B-\u0652\u0670\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[^\p{L}\p{N}]/gu, '');

export const KineticProvider: React.FC<{scene: Scene; on?: boolean; children: React.ReactNode}> = ({scene, on, children}) => {
  const {fps} = useVideoConfig();
  if (!on) return <>{children}</>;
  const off = lineOffsets(scene);
  const v = scene.lines.flatMap((l, i) => (l.words ?? []).map((w) => ({w: norm(w.text), f: TRANSITION_FRAMES + Math.round(((off[i] + w.startMs) / 1000) * fps)}))).filter((x) => x.w);
  return <Ctx.Provider value={v}>{children}</Ctx.Provider>;
};

/** cue('ورقة') = the frame where the voice says that word in this beat (n = which occurrence, 0-based). For timing morphs to words. */
export const useCue = () => {
  const sp = useContext(Ctx);
  return (w: string, n = 0) => { const k = norm(w), hits = (sp ?? []).filter((x) => x.w === k); if (!hits[n]) throw new Error(`cue «${w}» #${n} not in this beat: ${(sp ?? []).map((x) => x.w).join(' ')}`); return hits[n].f; };
};

const same = (a: string, b: string) => a === b || (Math.min(a.length, b.length) >= 3 && Math.abs(a.length - b.length) <= 2 && (a.endsWith(b) || b.endsWith(a) || a.startsWith(b) || b.startsWith(a)));

/** Frame of every word of every text, in reading order; null when the episode is not kinetic.
 *  Words found in the narration land on it; the others fill the gaps. The screen never waits more than `wait` frames for the next word. */
export const useKinetic = (texts: string[], from = 8, wait = 32): number[][] | null => {
  const sp = useContext(Ctx);
  const {durationInFrames: D} = useVideoConfig();
  if (!sp) return null;
  const flat = texts.flatMap((t, ti) => t.split(' ').filter(Boolean).map((w) => ({ti, w: norm(w)})));
  let p = 0;
  const hit = flat.map(({w}) => { if (!w) return -1; const k = sp.findIndex((x, i) => i >= p && same(x.w, w)); if (k < 0) return -1; p = k + 1; return sp[k].f - 3; });
  const last = Math.max(from + flat.length * 3, D - 34);
  let prev = from - 5, prevTi = 0;
  const fr = flat.map(({ti}, i) => {
    const next = hit.findIndex((h, k) => k > i && h >= 0);
    const guess = hit[i] >= 0 ? hit[i] : next >= 0 ? prev + Math.max(3, Math.min(9, (hit[next] - prev) / (next - i + 1))) : prev + 6;
    const cap = prev + (i === 0 ? 18 : ti !== prevTi ? wait * 2 : wait);
    prevTi = ti;
    prev = Math.round(Math.min(Math.max(guess, prev + 3), cap, last - (flat.length - 1 - i) * 2));
    return prev;
  });
  const out: number[][] = texts.map(() => []);
  flat.forEach(({ti}, i) => out[ti].push(fr[i]));
  return out;
};

/** worn-ink texture inside the letters + a small cut-paper shadow (same material as the morphing shapes) */
const inkText = (): React.CSSProperties => ({backgroundImage: `url(${staticFile('textures/ink.png')}), linear-gradient(currentColor, currentColor)`, backgroundSize: '768px 768px, auto',
  WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent', textShadow: 'none', padding: '0.25em 0.08em', margin: '-0.25em -0.08em'});

const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const brake = Easing.bezier(0.16, 1, 0.3, 1);
const Word: React.FC<{at: number; children: React.ReactNode}> = ({at, children}) => {
  const t = useCurrentFrame() - at;
  const e = interpolate(t, [0, 11], [0, 1], {...cl, easing: brake});
  const land = t > 5 ? Math.exp(-(t - 5) / 3.2) * Math.sin((t - 5) / 1.7) * 0.09 : 0;   // small squash as it lands
  return <span style={{...inkText(), display: 'inline-block', opacity: interpolate(t, [0, 4], [0, 1], cl), filter: `${e < 0.98 ? `blur(${(1 - e) * 9}px) ` : ''}drop-shadow(0.03em 0.05em 0 rgba(3,7,20,.45))`, transformOrigin: '50% 90%',
    transform: `translateY(${(1 - e) * 0.62}em) scale(${1 + land * 0.7}, ${1 + (1 - e) * 0.35 - land})`}}>{children}</span>;
};

/** Drop-in for a text node. `at` = this text's frames from useKinetic; `hi` = key words that get the orange box, `box` its style. */
export const Kinetic: React.FC<{text: string; at?: number[]; hi?: string; box?: React.CSSProperties}> = ({text, at, hi, box}) => {
  const f = useCurrentFrame();
  if (!at) return <>{text}</>;
  const ws = text.split(' ').filter(Boolean);
  const hw = hi ? hi.split(' ').filter(Boolean) : [];
  const h0 = hw.length ? ws.findIndex((_, i) => hw.every((h, k) => norm(ws[i + k] ?? '') === norm(h) || norm(ws[i + k] ?? '') === 'و' + norm(h))) : -1;
  const out: React.ReactNode[] = [];
  for (let i = 0; i < ws.length; i++) {
    if (i === h0) {
      const e = interpolate(f, [at[i] - 4, at[i] + 8], [0, 1], {...cl, easing: brake});
      const tail = ws[i + hw.length - 1].match(/[؟…،.!»]+$/)?.[0] ?? ''; const keep = hi!.endsWith(tail);
      out.push(<span key={i} style={{display: 'inline-block', position: 'relative', whiteSpace: 'nowrap', color: C.night, ...box, background: 'none', boxShadow: 'none'}}>
        <span style={{position: 'absolute', inset: 0, borderRadius: box?.borderRadius, background: `url(${staticFile('textures/ink.png')}), ${C.orange}`, boxShadow: e > 0.02 ? (box?.boxShadow as string) : undefined, transform: `scaleX(${e})`, transformOrigin: '100% 50%'}} />
        <span style={{position: 'relative'}}>{hw.map((_, k) => <React.Fragment key={k}><Word at={at[i + k]}>{k === hw.length - 1 && !keep ? ws[i + k].slice(0, -tail.length) : ws[i + k]}</Word>{k < hw.length - 1 ? ' ' : ''}</React.Fragment>)}</span>
      </span>);
      if (tail && !keep) out.push(<Word key={`t${i}`} at={at[i + hw.length - 1] + 3}>{tail}</Word>);
      i += hw.length - 1;
    } else out.push(<Word key={i} at={at[i]}>{ws[i]}</Word>);
    out.push(' ');
  }
  return /[\u0600-\u06FF]/.test(text) ? <>{out}</> : <span dir="ltr" style={{display: 'inline-block'}}>{out}</span>;   // «The Father» must not flip inside RTL
};
