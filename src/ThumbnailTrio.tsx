import {AbsoluteFill, Img, staticFile} from 'remotion';
import {loadBrandFonts} from './lib/fonts';

loadBrandFonts();

/** Ep9 special thumbnail: the three film characters together in front of a giant New Year clock. */
type Man = {src: string; x: number; top: number; h: number; dim?: number; color?: boolean; flip?: boolean};
export type TrioProps = {men: Man[]; lines: {text: string; size: number; x: number; y: number; color?: string; rotate?: number}[]; years?: {x: number; y: number; size: number; list: string[]}; todo?: {x: number; y: number; items: string[]}; clock: {x: number; y: number; r: number}; mood?: 'night' | 'ember' | 'paper'};
const M = {night: ['#0a1c4d', '#2f6fdd', '#02040d', '#F6EFE2'], ember: ['#7a2406', '#ff8a2a', '#1a0602', '#F6EFE2'], paper: ['#d9c6a2', '#fff8e8', '#2a0d05', '#D8431B']};
export const ThumbnailTrio: React.FC<TrioProps> = ({men, lines, years, todo, clock, mood = 'night'}) => {
  const [a, b, sh, w] = M[mood], paper = mood === 'paper', ink = paper ? '#5b3c1c' : '#fff';
  const X = (d: string, k: string) => <path key={k} d={d} fill="none" stroke="#E5261F" strokeWidth={13} strokeLinecap="round" />;
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at ${clock.x}px ${clock.y}px, ${b} 0%, ${a} 78%)`, overflow: 'hidden'}}>
      <Img src={staticFile('textures/ink.png')} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.35, mixBlendMode: 'multiply'}} />
      <svg width={1280} height={720} style={{position: 'absolute'}}><g transform={`translate(${clock.x} ${clock.y})`} opacity={paper ? 0.42 : 0.5}>
        <circle r={clock.r} fill={paper ? 'rgba(255,255,255,.35)' : 'rgba(0,0,0,.16)'} stroke={ink} strokeWidth={16} /><circle r={clock.r - 26} fill="none" stroke={ink} strokeWidth={3} />
        {Array.from({length: 60}, (_, i) => <rect key={i} x={i % 5 ? -2 : -6} y={-clock.r + 34} width={i % 5 ? 4 : 12} height={i % 5 ? 14 : 30} fill={ink} transform={`rotate(${i * 6})`} />)}
        {['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].map((n, i) => <text key={n} transform={`rotate(${i * 30}) translate(0 ${-clock.r + 122})`} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={62} fill={ink}>{n}</text>)}
        <path d={`M -11,30 L -5,${-clock.r * 0.52} L 5,${-clock.r * 0.52} L 11,30 Z`} fill={ink} transform="rotate(-2)" /><path d={`M -8,40 L -3,${-clock.r * 0.8} L 3,${-clock.r * 0.8} L 8,40 Z`} fill={ink} transform="rotate(-14)" /><circle r={20} fill={ink} />
      </g></svg>
      {men.flatMap((m) => [m, m]).map((m, i) => <Img key={i} src={staticFile(m.src)} style={{position: 'absolute', left: m.x, top: m.top, height: m.h, transform: `translateX(-50%) ${m.flip ? 'scaleX(-1)' : ''}`, filter: `${m.color ? 'contrast(1.32) saturate(1.3)' : 'grayscale(1) contrast(1.25)'} brightness(${m.dim ?? 1.15}) drop-shadow(0 0 5px rgba(255,255,255,.55)) drop-shadow(0 8px 26px ${sh})`}} />)}
      <AbsoluteFill style={{background: `linear-gradient(0deg, ${sh}${paper ? '55' : 'cc'} 0%, transparent 24%), radial-gradient(ellipse at 50% 45%, transparent 60%, ${sh}${paper ? '66' : 'bb'} 112%)`}} />
      {years && <svg width={1280} height={720} style={{position: 'absolute'}}>{years.list.map((y, i) => { const last = i === years.list.length - 1, x = years.x + (i - (years.list.length - 1) / 2) * years.size * 3.05, s = years.size; return <g key={y} transform={`translate(${x} ${years.y}) rotate(${[-4, 3, -3][i % 3]})`}><rect x={-s * 1.4} y={-s * 0.82} width={s * 2.8} height={s * 1.64} rx={12} fill={sh} transform="translate(6 7)" /><rect x={-s * 1.4} y={-s * 0.82} width={s * 2.8} height={s * 1.64} rx={12} fill={last ? '#FF7A00' : '#FBF6EA'} /><text y={s * 0.36} textAnchor="middle" fontFamily="Inter, Arial" fontWeight={900} fontSize={s} fill="#101a38">{y}</text>{!last && X(`M ${-s * 1.25},${-s * 0.6} L ${s * 1.25},${s * 0.6} M ${s * 1.25},${-s * 0.6} L ${-s * 1.25},${s * 0.6}`, 'x')}</g>; })}</svg>}
      {todo && <div dir="rtl" style={{position: 'absolute', left: todo.x, top: todo.y, transform: 'translate(-50%,-50%) rotate(-2deg)', background: '#FBF6EA', padding: '16px 28px 22px', borderRadius: 12, boxShadow: `8px 10px 0 ${sh}`, fontFamily: 'Lalezar', fontSize: 52, lineHeight: 1.25, color: '#101a38'}}>{todo.items.map((t) => <div key={t} style={{display: 'flex', gap: 18, alignItems: 'center'}}><svg width={44} height={44}><rect x={4} y={4} width={36} height={36} rx={6} fill="none" stroke="#101a38" strokeWidth={5} />{X('M 10,10 L 34,34 M 34,10 L 10,34', 'c')}</svg>{t}</div>)}</div>}
      {lines.map((l) => <div key={l.text} style={{position: 'absolute', left: l.x, top: l.y, transform: `translate(-50%,-50%) rotate(${l.rotate ?? 0}deg)`, direction: 'rtl', fontFamily: 'Lalezar', fontSize: l.size, lineHeight: 1.1, whiteSpace: 'nowrap', color: l.color ?? w, textShadow: `${Math.round(l.size / 20)}px ${Math.round(l.size / 20)}px 0 ${sh}`, filter: `drop-shadow(0 6px 20px ${sh}aa)`}}>{l.text}</div>)}
      <AbsoluteFill style={{mixBlendMode: 'overlay', opacity: 0.34}}><svg width="1280" height="720"><filter id="g"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="7" /><feColorMatrix type="saturate" values="0" /></filter><rect width="1280" height="720" filter="url(#g)" /></svg></AbsoluteFill>
    </AbsoluteFill>
  );
};
