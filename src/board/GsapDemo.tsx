// GSAP test inside Remotion (skills: gsap-core, gsap-timeline, gsap-react).
// Pattern: build ONE paused timeline, then seek it to the current frame (tl.time(frame / fps)).
// GSAP never runs on its own clock here, so every frame renders deterministically.
import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import gsap from 'gsap';
import {C, F} from '../brand';
import {BoardSurface} from './kit';

const FLOORS = ['0', '1', '2', '3', '4', '5', '6', '…', '48', '…', '171', '…', '333'];

export const GsapDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const root = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const count = useRef({n: 0});

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const t = gsap.timeline({paused: true, defaults: {ease: 'power3.out'}});
      t.from('.word', {y: 140, opacity: 0, rotate: -6, duration: 0.7, stagger: 0.12, ease: 'back.out(1.8)'})
        .from('.floor', {scaleX: 0, transformOrigin: '100% 50%', duration: 0.45, stagger: 0.07}, '-=0.2')
        .from('.num', {opacity: 0, x: 30, duration: 0.3, stagger: 0.07}, '<0.1')
        .from('.platform', {opacity: 0, y: -60, duration: 0.4}, '-=0.1')
        .addLabel('drop')
        .fromTo('.platform', {y: 0}, {y: 12 * 62, duration: 3.2, ease: 'power2.inOut'}, 'drop')
        .to('.food', {scaleX: 0.04, duration: 3.2, ease: 'power1.in'}, 'drop')
        .to(count.current, {n: 333, duration: 3.2, ease: 'power2.inOut', snap: {n: 1},
          onUpdate: () => {
            const el = root.current?.querySelector('.counter');
            if (el) el.textContent = String(count.current.n);
          }}, 'drop')
        .from('.stamp', {scale: 2.4, opacity: 0, rotate: 12, duration: 0.35, ease: 'power4.in'}, '-=0.15')
        .to('.stamp', {x: '+=6', yoyo: true, repeat: 3, duration: 0.05, ease: 'none'});
      tl.current = t;
    }, root);
    return () => ctx.revert();
  }, []);

  useLayoutEffect(() => {
    tl.current?.time(frame / fps, false);
  }, [frame, fps]);

  return (
    <AbsoluteFill ref={root} style={{background: C.night, overflow: 'hidden'}}>
      <BoardSurface />
      <div style={{position: 'absolute', right: 120, top: 120, display: 'flex', gap: 28, direction: 'rtl'}}>
        {['طابق', 'ورا', 'طابق'].map((w, i) => (
          <div key={i} className="word" style={{fontFamily: F.ar, fontWeight: 900, fontSize: 120, color: i === 2 ? C.orange : C.paper}}>{w}</div>
        ))}
      </div>
      <div style={{position: 'absolute', left: 180, top: 140}}>
        {FLOORS.map((n, i) => (
          <div key={i} style={{position: 'relative', height: 62, display: 'flex', alignItems: 'center', gap: 24}}>
            <div className="num" style={{width: 110, textAlign: 'right', fontFamily: F.en, fontWeight: 800, fontSize: 34, color: n === '333' ? C.orange : C.mist}}>{n}</div>
            <div className="floor" style={{width: 560, height: 8, borderRadius: 4, background: n === '…' ? 'transparent' : C.cobalt}} />
          </div>
        ))}
        <div className="platform" style={{position: 'absolute', left: 190, top: -10, width: 440, height: 44, borderRadius: 8, background: C.paper,
          boxShadow: `0 0 50px ${C.cobalt}`}}>
          <div className="food" style={{position: 'absolute', left: 16, right: 16, top: -26, height: 28, borderRadius: '14px 14px 0 0', background: C.orange, transformOrigin: '0% 100%'}} />
        </div>
      </div>
      <div style={{position: 'absolute', right: 160, top: 480, textAlign: 'center'}}>
        <div className="counter" style={{fontFamily: F.en, fontWeight: 800, fontSize: 220, color: C.paper, lineHeight: 1}}>0</div>
        <div style={{fontFamily: F.ar, fontWeight: 700, fontSize: 48, color: C.mist, direction: 'rtl'}}>رقم الطابق</div>
      </div>
      <div className="stamp" style={{position: 'absolute', right: 230, top: 840, fontFamily: F.ar, fontWeight: 900, fontSize: 90, color: C.orange,
        border: `8px solid ${C.orange}`, borderRadius: 14, padding: '0 34px', transform: 'rotate(-8deg)', direction: 'rtl'}}>ولا لقمة</div>
    </AbsoluteFill>
  );
};
