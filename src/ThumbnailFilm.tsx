import {AbsoluteFill, Img, staticFile} from 'remotion';
import {C} from './brand';
import {loadBrandFonts} from './lib/fonts';

loadBrandFonts();

/** "Film layers" thumbnail (Mahmoud, Dec 2026, first used for Ep7): the main character huge on the RIGHT, a real place
 *  from the film as a deep textured background, 2–4 heavy words on the LEFT.
 *  Layers, back to front: place → colour wash → haze behind the subject → subject → words → grain + vignette. */
export type ThumbnailFilmProps = {
  place: string;               // background plate (staticFile path), already without any burned text
  subject: string;             // transparent PNG
  lines: {text: string; size: number; color?: string; shadow?: string; x: number; y: number; rotate?: number}[]; // placed by centre, px
  mood?: 'night' | 'ember' | 'paper';
  subjectBox: {right: number; top: number; height: number};
  mono?: boolean;              // subject in high-contrast black and white
};

const MOOD = {
  night: {wash: 'linear-gradient(100deg, #12307c 0%, #2a5fc0 55%, #5b9be8 100%)', haze: 'rgba(110,170,255,.55)', shadow: '#02040d', edge: '2,5,18', word: C.paper, plate: 'grayscale(1) contrast(1.7) brightness(1.08)'},
  ember: {wash: 'linear-gradient(100deg, #a8380e 0%, #e0681c 55%, #ffab4a 100%)', haze: 'rgba(255,150,60,.35)', shadow: '#1a0602', edge: '18,4,1', word: C.paper, plate: 'grayscale(1) contrast(1.6) brightness(1.15)'},
  paper: {wash: 'linear-gradient(100deg, #efe4cf 0%, #f6efe2 60%, #fff 100%)', haze: 'rgba(255,255,255,.95)', shadow: '#2a0d05', edge: '70,40,15', word: '#D8431B', plate: 'grayscale(1) contrast(1.1) brightness(1.25)'},
};

export const ThumbnailFilm: React.FC<ThumbnailFilmProps> = ({place, subject, lines, mood = 'night', subjectBox, mono = true}) => {
  const m = MOOD[mood];
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <AbsoluteFill style={{isolation: 'isolate'}}>
        <Img src={staticFile(place)} style={{width: '100%', height: '100%', objectFit: 'cover', filter: m.plate}} />
        <AbsoluteFill style={{background: m.wash, mixBlendMode: mood === 'paper' ? 'screen' : 'multiply', opacity: mood === 'paper' ? 0.55 : 0.9}} />
        <AbsoluteFill style={{background: m.wash, mixBlendMode: mood === 'paper' ? 'multiply' : 'color'}} />
      </AbsoluteFill>
      {/* the far part of the city sinks into haze: that is the depth */}
      <AbsoluteFill style={{background: `linear-gradient(180deg, ${m.haze} 0%, transparent 46%)`, opacity: 0.55}} />
      <AbsoluteFill style={{background: `radial-gradient(ellipse 520px 560px at 69% 40%, ${m.haze}, transparent 75%)`}} />
      {mood !== 'paper' && <AbsoluteFill style={{background: `radial-gradient(ellipse 620px 330px at 24% 52%, rgba(${m.edge},.5), transparent 78%)`}} />}
      <Img src={staticFile(subject)} style={{position: 'absolute', right: subjectBox.right, top: subjectBox.top, height: subjectBox.height,
        filter: `${mono ? 'grayscale(1) contrast(1.3) brightness(1.18) ' : 'contrast(1.12) saturate(1.15) brightness(1.12) '}drop-shadow(-10px 6px 26px rgba(${m.edge},.75))`}} />
      <AbsoluteFill style={{background: `linear-gradient(0deg, rgba(${m.edge},${mood === 'paper' ? 0.3 : 0.8}) 0%, transparent 26%), radial-gradient(ellipse at 55% 45%, transparent 58%, rgba(${m.edge},${mood === 'paper' ? 0.35 : 0.75}) 108%)`}} />
      {lines.map((l) => (
        <div key={l.text} style={{position: 'absolute', left: l.x, top: l.y, transform: `translate(-50%,-50%) rotate(${l.rotate ?? 0}deg)`, direction: 'rtl', fontFamily: 'Lalezar',
          fontSize: l.size, lineHeight: 1.1, whiteSpace: 'nowrap', color: l.color ?? m.word,
          textShadow: `${Math.round(l.size / 22)}px ${Math.round(l.size / 22)}px 0 ${l.shadow ?? m.shadow}`, filter: `drop-shadow(0 8px 22px rgba(${m.edge},.55))`}}>{l.text}</div>
      ))}
      <AbsoluteFill style={{mixBlendMode: 'overlay', opacity: 0.38}}>
        <svg width="1280" height="720"><filter id="g"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="7" /><feColorMatrix type="saturate" values="0" /></filter><rect width="1280" height="720" filter="url(#g)" /></svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
