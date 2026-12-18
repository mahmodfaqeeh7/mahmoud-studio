// Beat-sync demo: music from public/music/pulse.mp3, reveals land on beatFrames from tools/beats.py (librosa).
import React from 'react';
import {AbsoluteFill, Audio, staticFile} from 'remotion';
import {C} from '../brand';
import {BoardSurface, Write} from './kit';
import {Bubble} from './bubble';
import {LogoTile} from './vox';
import {PaperTear, TapeSlap} from './reveals';
import beats from '../../public/music/pulse.beats.json';

const START = 119; // first beat in the track; we start the music there
export const BEAT_DEMO_FRAMES = 300;
const b = (i: number) => beats.beatFrames[i] - START; // i-th beat → frame in this comp
const logos = ['amazon', 'apple', 'google', 'microsoft', 'openai', 'anthropic', 'cloudflare', 'oracle'];

export const BeatDemo: React.FC = () => (
  <AbsoluteFill style={{background: C.night, overflow: 'hidden'}}>
    <Audio src={staticFile('music/pulse.mp3')} startFrom={START} volume={0.8} />
    <div style={{position: 'absolute', transform: 'translate(-300px,-260px)'}}><BoardSurface /></div>
    <Write at={b(0)} x={960} y={150} text="كل حركة… على الإيقاع" size={66} hi="الإيقاع" />
    {logos.map((l, i) => (
      <Bubble key={l} at={b(2 + i)} x={300 + (i % 4) * 440} y={i < 4 ? 320 : 530} w={170} sfx={null} rot={(i % 3 - 1) * 4}>
        <LogoTile at={-9999} x={85} y={85} src={`thumbs/logo_${l}.png`} size={170} />
      </Bubble>
    ))}
    <PaperTear at={b(11)} x={640} y={880} w={400} src="thumbs/photo_nsa_hq.jpg" sfx={false} rot={-3} />
    <TapeSlap at={b(13)} x={1300} y={880} w={290} src="thumbs/photo_peter_shor.jpg" sfx={false} bw rot={4} tape="tl" />
  </AbsoluteFill>
);
