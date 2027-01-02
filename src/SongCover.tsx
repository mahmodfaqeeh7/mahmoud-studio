// Short 004 covers: A = the cassette with the scratched-out name, B = the head with a cassette for a memory.
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {HEAD} from './board/ShortKit';
import {F} from './brand';

const Reel: React.FC<{x: number; r: number}> = ({x, r}) => <g transform={`translate(${x} 0)`}><circle r={r} fill="#3A1D12" /><circle r={r - 14} fill="none" stroke="#5A3020" strokeWidth={3} /><circle r={r - 30} fill="none" stroke="#5A3020" strokeWidth={2} /><circle r={50} fill="#F4EAD6" /><circle r={32} fill="#16100E" />{[0, 60, 120, 180, 240, 300].map((a) => <rect key={a} x={-6} y={-38} width={12} height={17} rx={3} fill="#F4EAD6" transform={`rotate(${a + 12})`} />)}</g>;
/** 860 x 550, centred */
const Cassette: React.FC<{label: React.ReactNode; id: string}> = ({label, id}) => <g>
  <defs><linearGradient id={`b${id}`} x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stopColor="#4A4A55" /><stop offset="0.5" stopColor="#25252E" /><stop offset="1" stopColor="#121218" /></linearGradient>
    <linearGradient id={`p${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFF6E2" /><stop offset="1" stopColor="#EAD7B0" /></linearGradient></defs>
  <rect x={-430} y={-275} width={860} height={550} rx={34} fill={`url(#b${id})`} stroke="#6B6B78" strokeWidth={5} />
  <rect x={-372} y={-236} width={744} height={372} rx={20} fill={`url(#p${id})`} />
  <rect x={-372} y={-42} width={744} height={178} fill="#FF7A00" /><rect x={-372} y={-62} width={744} height={12} fill="#FF7A00" /><rect x={-372} y={-80} width={744} height={8} fill="#D93A1E" />
  <g transform="translate(0 46)"><rect x={-250} y={-72} width={500} height={144} rx={72} fill="#16100E" /><clipPath id={`c${id}`}><rect x={-250} y={-72} width={500} height={144} rx={72} /></clipPath><g clipPath={`url(#c${id})`}><Reel x={-165} r={130} /><Reel x={165} r={92} /><path d="M -250,-72 L -60,-72 L -150,72 L -250,72 Z" fill="#fff" opacity={0.07} /></g></g>
  <path d="M -270,275 L -236,168 L 236,168 L 270,275 Z" fill="#1B1B23" stroke="#5A5A66" strokeWidth={4} />{[-170, 170].map((x) => <circle key={x} cx={x} cy={228} r={20} fill="#08080C" />)}{[-70, 70].map((x) => <rect key={x} x={x - 14} y={214} width={28} height={28} fill="#08080C" />)}
  {[[-400, -246], [400, -246], [-400, 246], [400, 246]].map(([x, y]) => <g key={`${x}${y}`}><circle cx={x} cy={y} r={14} fill="#8B8B97" /><path d={`M ${x - 8},${y - 5} L ${x + 8},${y + 5}`} stroke="#33333C" strokeWidth={4} /></g>)}
  {label}</g>;
const Big: React.FC<{y: number; s: number; c?: string; children: React.ReactNode; r?: number}> = ({y, s, c = '#fff', children, r = 0}) => <div dir="rtl" style={{position: 'absolute', left: 0, width: 1080, top: y, transform: `translateY(-50%) rotate(${r}deg)`, textAlign: 'center', whiteSpace: 'nowrap', fontFamily: F.ar, fontWeight: 900, fontSize: s, lineHeight: 1.3, color: c, textShadow: '0 10px 30px rgba(0,0,0,.65), 0 3px 0 rgba(0,0,0,.5)'}}>{children}</div>;
const Note: React.FC<{x: number; y: number; s: number; r: number; o?: number}> = ({x, y, s, r, o = 1}) => <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} opacity={o} fill="#FF7A00"><ellipse cx={-34} cy={40} rx={24} ry={17} transform="rotate(-20 -34 40)" /><ellipse cx={40} cy={26} rx={24} ry={17} transform="rotate(-20 40 26)" /><path d="M -14,38 L -14,-58 L 62,-74 L 62,24 L 51,24 L 51,-44 L -3,-32 L -3,38 Z" /></g>;

export const SongCover: React.FC<{variant: 'A' | 'B'}> = ({variant}) => {
  const A = variant === 'A';
  return <AbsoluteFill style={{background: A ? 'radial-gradient(circle at 50% 56%, #B3541E 0%, #5A2413 42%, #160A0A 85%)' : 'radial-gradient(circle at 50% 58%, #2F7F88 0%, #124049 45%, #061318 88%)'}}>
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <defs><filter id="sh" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="34" stdDeviation="32" floodColor="#000" floodOpacity="0.65" /></filter><filter id="gl" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="60" /></filter></defs>
      {A ? <>
        <g filter="url(#sh)" transform="translate(540 1040) rotate(-8) scale(1.08)">
          <path d="M -120,262 C -240,420 60,420 -60,540 C -160,640 200,620 120,760 C 80,830 -200,800 -260,900" fill="none" stroke="#1D0E09" strokeWidth={20} /><path d="M -120,262 C -240,420 60,420 -60,540 C -160,640 200,620 120,760 C 80,830 -200,800 -260,900" fill="none" stroke="#7A4128" strokeWidth={6} />
          <Cassette id="a" label={<><text x={0} y={-120} textAnchor="middle" direction="rtl" fontFamily="Cairo" fontWeight={900} fontSize={104} fill="#1B2A5C">ابني أحمد</text><path d="M -250,-150 C -120,-190 60,-110 245,-168 M -240,-122 C -90,-160 110,-90 250,-138" fill="none" stroke="#D9261A" strokeWidth={11} strokeLinecap="round" /></>} /></g>
        <Note x={130} y={720} s={1.1} r={-14} /><Note x={925} y={1440} s={1.5} r={12} />
      </> : <>
        <g filter="url(#sh)" transform="translate(545 1150) scale(2.15 2.25)"><path d={HEAD} fill="#F1E3C6" /></g>
        <ellipse cx={505} cy={1055} rx={330} ry={230} fill="#FF7A00" opacity={0.75} filter="url(#gl)" />
        <g filter="url(#sh)" transform="translate(510 1055) rotate(-7) scale(0.74)"><Cassette id="b" label={<text x={0} y={-122} textAnchor="middle" direction="rtl" fontFamily="Cairo" fontWeight={900} fontSize={94} fill="#1B2A5C">أغاني زمان</text>} /></g>
        <Note x={965} y={690} s={1.3} r={12} /><Note x={110} y={740} s={1} r={-16} />
      </>}
    </svg>
    <Img src={staticFile('textures/grain.png')} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', mixBlendMode: 'overlay', opacity: 0.35}} />
    {A ? <><Big y={290} s={174}>نسي اسمي</Big><Big y={530} s={158} c="#FFB13D">مش الأغنية!</Big></> : <><Big y={265} s={250}>مين أنا؟</Big><Big y={495} s={120} c="#FF9A2E">بس حافظ الأغنية</Big></>}
  </AbsoluteFill>;
};
