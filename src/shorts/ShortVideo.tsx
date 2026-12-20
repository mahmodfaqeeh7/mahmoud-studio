import {linearTiming, TransitionSeries} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {AbsoluteFill, Audio, Img, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F} from '../brand';
import {Backdrop} from '../components/Backdrop';
import {MusicBed} from '../components/MusicBed';
import {Subtitles} from '../components/Subtitles';
import {SceneVisual} from '../Episode';
import {lineOffsets, Manifest, Scene, sceneFrames, TRANSITION_FRAMES} from '../lib/manifest';
import type {ShortDef, ShortsFile} from './types';

export const CTA_FRAMES = 75;

/** Build a mini-manifest for a Short: each line becomes its own beat with its original visual. */
export const shortManifest = (m: Manifest, def: ShortDef): Manifest => {
  const lineIndex = new Map(m.scenes.flatMap((s) => s.lines.map((l) => [l.id, s] as const)));
  const scenes: Scene[] = def.lines.map((sl, i) => {
    if ('hook' in sl) {
      const words = sl.words ?? null;
      return {
        id: `S${def.n}-${i}`, version: 1, status: 'short', chapter: def.title,
        lines: [{id: sl.hook, text: sl.text, audio: sl.audio ?? null, words}],
        estSeconds: Math.max(3, sl.text.split(' ').length / 2.3),
        visual: {type: 'remotion', component: sl.visual?.component ?? 'MoodScene', props: sl.visual?.props ?? {text: def.hookTitle}},
        transition: 'fade', history: [],
      };
    }
    const src = lineIndex.get(sl.id);
    if (!src) throw new Error(`Short ${def.n}: unknown line ${sl.id}`);
    const line = src.lines.find((l) => l.id === sl.id)!;
    let audio = line.audio, words = line.words, trimStartMs = 0;
    if (sl.fromWord && words?.[sl.fromWord] && audio) {
      trimStartMs = Math.max(0, words[sl.fromWord].startMs - 60);
      words = words.slice(sl.fromWord).map((w) => ({...w, startMs: w.startMs - trimStartMs, endMs: w.endMs - trimStartMs}));
      audio = {...audio, durationMs: audio.durationMs - trimStartMs};
    }
    const visual = sl.visual ? {type: 'remotion' as const, component: sl.visual.component, props: sl.visual.props ?? {}} : src.visual;
    if (!sl.visual && (src.visual as {component?: string}).component === 'FilmClip') throw new Error(`Short ${def.n}: line ${sl.id} uses a film clip — give it a visual override (no film clips in Shorts)`);
    return {...src, visual, id: `S${def.n}-${i}`, lines: [{...line, audio, words, trimStartMs}], estSeconds: src.estSeconds / src.lines.length, transition: 'fade'};
  });
  return {...m, scenes, introAfter: undefined, noIntro: true, chapterLess: true} as Manifest;
};

export const shortFrames = (m: Manifest, def: ShortDef) => {
  const sm = shortManifest(m, def);
  const body = sm.scenes.reduce((a, s) => a + sceneFrames(s, sm.fps), 0) - TRANSITION_FRAMES * (sm.scenes.length - 1);
  return body + CTA_FRAMES;
};

const W = 1080, H = 1920;
const VIS_W = 1080, VIS_TOP = 380, ZOOM = 1.22;
const VIS_H = Math.round((VIS_W * 1080) / 1920 * ZOOM);
const TEXTY = new Set(['TitleCard', 'MoodScene', 'SplitVerdict', 'DocumentCard', 'Headline', 'FactCard', 'Timeline', 'BoardRun']);

const Header: React.FC<{def: ShortDef}> = ({def}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const a = spring({frame: f - 2, fps, config: {damping: 14}});
  const b = spring({frame: f - 10, fps, config: {damping: 10}});
  return (
    <div style={{position: 'absolute', top: 70, width: W, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, direction: 'rtl'}}>
      <div style={{fontFamily: F.ar, fontWeight: 900, fontSize: 78, lineHeight: 1.2, color: C.paper, opacity: a, transform: `translateY(${(1 - a) * -30}px)`,
        textShadow: '0 6px 0 rgba(0,0,0,.45)'}}>{def.hookTitle}</div>
      {def.hookHighlight && (
        <div style={{fontFamily: F.ar, fontWeight: 900, fontSize: 80, lineHeight: 1.25, color: C.night, background: C.orange, padding: '0 34px 12px',
          borderRadius: 16, boxShadow: '0 10px 0 #b35500', transform: `scale(${b}) rotate(${(1 - b) * -5}deg)`}}>{def.hookHighlight}</div>
      )}
    </div>
  );
};

const VerticalBeat: React.FC<{scene: Scene; episodeId: string}> = ({scene, episodeId}) => {
  const {fps} = useVideoConfig();
  const offs = lineOffsets(scene);
  // text-heavy visuals show the full 16:9 width (no side crop), others zoom in
  const v = scene.visual as {component?: string; props?: Record<string, unknown>};
  const texty = TEXTY.has(v.component ?? '') || Boolean(v.props?.title);
  const vh = texty ? Math.round((VIS_W * 1080) / 1920) : VIS_H;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: VIS_TOP + (VIS_H - vh) / 2, left: 0, width: VIS_W, height: vh, overflow: 'hidden', borderTop: `6px solid ${C.cobalt}`, borderBottom: `6px solid ${C.cobalt}`}}>
        <div style={{position: 'absolute', width: 1920, height: 1080, left: (VIS_W - 1920 * (vh / 1080)) / 2, top: 0,
          transform: `scale(${vh / 1080})`, transformOrigin: 'top left'}}>
          <SceneVisual scene={scene} episodeId={episodeId} />
        </div>
      </div>
      {scene.lines.map((l, i) =>
        l.audio ? (
          <Sequence key={l.id} from={TRANSITION_FRAMES + Math.round((offs[i] / 1000) * fps)} durationInFrames={Math.ceil((l.audio.durationMs / 1000) * fps) + 6} layout="none">
            <Audio src={staticFile(l.audio.file)} trimBefore={Math.round(((l.trimStartMs ?? 0) / 1000) * fps)} />
            {l.words && (
              <div style={{position: 'absolute', top: VIS_TOP + VIS_H + 40, left: 0, width: W, height: 520}}>
                <Subtitles words={l.words} vertical />
              </div>
            )}
          </Sequence>
        ) : null,
      )}
    </AbsoluteFill>
  );
};

const EndCard: React.FC<{cta: string}> = ({cta}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const a = spring({frame: f, fps, config: {damping: 12}});
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', gap: 40, direction: 'rtl'}}>
      <Img src={staticFile('brand/avatar.png')} style={{width: 340, height: 340, borderRadius: '50%', transform: `scale(${a})`,
        boxShadow: `0 0 0 10px ${C.night}, 0 0 0 16px ${C.orange}`}} />
      <div style={{fontFamily: F.ar, fontWeight: 900, fontSize: 76, color: C.paper, opacity: a, textAlign: 'center'}}>{cta}</div>
      <div style={{fontFamily: F.en, fontWeight: 800, fontSize: 64, color: C.paper, direction: 'ltr', opacity: a}}>
        Mahmoud<span style={{color: C.orange}}>.exe</span>
      </div>
    </AbsoluteFill>
  );
};

export type ShortProps = {manifest: Manifest; shorts: ShortsFile; n: number};

export const ShortVideo: React.FC<ShortProps> = ({manifest, shorts, n}) => {
  const def = shorts.shorts.find((s) => s.n === n) ?? shorts.shorts[0];
  const sm = shortManifest(manifest, def);
  const timing = linearTiming({durationInFrames: TRANSITION_FRAMES});
  const chapters = Object.fromEntries(sm.scenes.map((s) => [s.lines[0].id.split('-')[0], def.music]));
  return (
    <AbsoluteFill style={{background: C.night}}>
      <Backdrop glow={0.35} />
      <TransitionSeries>
        {sm.scenes.flatMap((s, i) => [
          ...(i > 0 ? [<TransitionSeries.Transition key={`${s.id}-t`} presentation={fade()} timing={timing} />] : []),
          <TransitionSeries.Sequence key={s.id} durationInFrames={sceneFrames(s, sm.fps)}>
            <VerticalBeat scene={s} episodeId={manifest.id} />
          </TransitionSeries.Sequence>,
        ])}
        <TransitionSeries.Transition presentation={fade()} timing={timing} />
        <TransitionSeries.Sequence durationInFrames={CTA_FRAMES + TRANSITION_FRAMES}>
          <EndCard cta={shorts.cta} />
        </TransitionSeries.Sequence>
      </TransitionSeries>
      <Sequence durationInFrames={shortFrames(manifest, def) - CTA_FRAMES} layout="none">
        <Header def={def} />
      </Sequence>
      <MusicBed manifest={sm} plan={{chapters: {...chapters, s2: def.music, s3: def.music}, volume: {underVoice: 0.2, inPauses: 0.45}}} outro={false} />
    </AbsoluteFill>
  );
};
