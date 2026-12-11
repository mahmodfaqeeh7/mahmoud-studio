import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {displayWords} from '../lib/displayWords';
import {C, F} from '../brand';

export type Word = {text: string; startMs: number; endMs: number};

/** Group words into short subtitle "pages" (max words / max duration / break on punctuation). */
export const paginate = (words: Word[], maxWords = 6, maxMs = 2600): Word[][] => {
  const pages: Word[][] = [];
  let cur: Word[] = [];
  for (const w of words) {
    if (cur.length && (cur.length >= maxWords || w.endMs - cur[0].startMs > maxMs)) {
      pages.push(cur);
      cur = [];
    }
    cur.push(w);
    if (/[.!?؟…،]$/.test(w.text)) {
      pages.push(cur);
      cur = [];
    }
  }
  if (cur.length) pages.push(cur);
  // never flash a lonely 1-word page: glue it to the previous one
  for (let i = pages.length - 1; i > 0; i--) {
    if (pages[i].length === 1 && pages[i - 1].length + 1 <= maxWords + 2) { pages[i - 1].push(...pages[i]); pages.splice(i, 1); }
  }
  return pages;
};

/** Arabic RTL captions. The spoken word is bright; the rest of the line is softer. */
export const Subtitles: React.FC<{words: Word[]; vertical?: boolean}> = ({words: spokenWords, vertical = false}) => {
  const words = displayWords(spokenWords);
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const ms = (frame / fps) * 1000;
  const page = paginate(words, vertical ? 4 : 6).find((p) => ms >= p[0].startMs && ms <= p[p.length - 1].endMs + 150);
  if (!page) return null;
  return (
    <AbsoluteFill style={{justifyContent: vertical ? 'center' : 'flex-end', alignItems: 'center', paddingBottom: vertical ? 0 : 70}}>
      <div style={{
        direction: 'rtl', fontFamily: F.ar, fontWeight: vertical ? 900 : 700, fontSize: vertical ? 84 : 52,
        lineHeight: 1.35, textAlign: 'center', maxWidth: vertical ? 900 : 1500,
        background: vertical ? 'transparent' : 'rgba(7,15,38,.72)', padding: '6px 28px 14px', borderRadius: 14,
        textShadow: vertical ? '0 6px 0 rgba(0,0,0,.55)' : 'none',
      }}>
        {page.map((w, i) => {
          const active = ms >= w.startMs && ms <= w.endMs + 80;
          return (
            <span key={i} style={{color: C.paper, opacity: active ? 1 : 0.62}}>
              {w.text}{i < page.length - 1 ? ' ' : ''}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
