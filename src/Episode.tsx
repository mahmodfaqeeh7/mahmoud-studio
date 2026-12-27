import {linearTiming, TransitionSeries} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {slide} from '@remotion/transitions/slide';
import {AbsoluteFill, Audio, Sequence, staticFile, useVideoConfig} from 'remotion';
import {Intro} from './components/Intro';
import {Outro} from './components/Outro';
import {Subtitles} from './components/Subtitles';
import {INTRO_FRAMES, lineOffsets, Manifest, sliceManifest, OUTRO_FRAMES, Scene, sceneFrames, TRANSITION_FRAMES} from './lib/manifest';
import {ChapterTag} from './components/ChapterTag';
import {MusicBed, MusicPlan} from './components/MusicBed';
import {SCENES} from './scenes';
import {MoodScene} from './scenes/MoodScene';
import {FALLBACKS} from './fallbacks';
import {ImageScene} from './scenes/ImageScene';
import {VideoScene} from './scenes/VideoScene';
import {C, F} from './brand';
import {KineticProvider} from './motion/Kinetic';
import {Grain} from './motion/Material';

const Missing: React.FC<{scene: Scene; why: string}> = ({scene, why}) => (
  <AbsoluteFill style={{background: C.night, alignItems: 'center', justifyContent: 'center', direction: 'rtl', gap: 20}}>
    <div style={{fontFamily: F.en, fontWeight: 800, fontSize: 60, color: C.orange}}>{scene.id} · v{scene.version}</div>
    <div style={{fontFamily: F.ar, fontWeight: 700, fontSize: 36, color: C.mist}}>{why}</div>
    <div style={{fontFamily: F.ar, fontWeight: 700, fontSize: 40, color: C.paper, maxWidth: 1500, textAlign: 'center', lineHeight: 1.5}}>
      {scene.lines.map((l) => l.text).join(' ')}
    </div>
  </AbsoluteFill>
);

export const SceneVisual: React.FC<{scene: Scene; episodeId: string}> = ({scene, episodeId}) => {
  const v = scene.visual;
  const {fps} = useVideoConfig();
  if (v.type === 'remotion') {
    const Comp = SCENES[v.component];
    return Comp ? <Comp {...(v.props ?? {})} /> : <Missing scene={scene} why={`مكوّن غير معروف: ${v.component}`} />;
  }
  const fb = v.fallback ?? FALLBACKS[episodeId]?.[scene.id];
  if (v.type === 'image') {
    if (v.asset) return <ImageScene src={v.asset} {...(v.props ?? {})} />;
    return fb ? <MoodScene {...fb} /> : <Missing scene={scene} why="بانتظار صورة Nano Banana" />;
  }
  if (v.type === 'veo') {
    if (v.asset) return <VideoScene src={v.asset} assetMs={v.assetMs} beatFrames={sceneFrames(scene, fps)} />;
    return fb ? <MoodScene {...fb} /> : <Missing scene={scene} why="بانتظار لقطة Veo" />;
  }
  return null;
};

const SceneBlock: React.FC<{scene: Scene; showSubs: boolean; newChapter: boolean; episodeId: string; kinetic?: boolean}> = ({scene, showSubs, newChapter, episodeId, kinetic}) => {
  const {fps} = useVideoConfig();
  const offsets = lineOffsets(scene);
  // Lines start after the incoming transition has finished.
  const lead = TRANSITION_FRAMES;
  return (
    <AbsoluteFill>
      <KineticProvider scene={scene} on={kinetic}><SceneVisual scene={scene} episodeId={episodeId} /></KineticProvider>
      {kinetic && scene.visual.type === 'remotion' && scene.visual.component !== 'VerseCard' && <Grain />}
      {scene.lines.map((l, i) =>
        l.audio ? (
          <Sequence key={l.id} from={lead + Math.round((offsets[i] / 1000) * fps)} durationInFrames={Math.ceil((l.audio.durationMs / 1000) * fps) + 6} layout="none">
            <Audio src={staticFile(l.audio.file)} />
            {showSubs && l.words && <Subtitles words={l.words} />}
          </Sequence>
        ) : null,
      )}
      {newChapter && scene.chapter && <ChapterTag text={scene.chapter} />}
    </AbsoluteFill>
  );
};

/** Preview one beat on its own (for the studio and QC stills). */
export const BeatPreview: React.FC<{manifest: Manifest; beat: string}> = ({manifest, beat}) => {
  const scene = manifest.scenes.find((s) => s.id === beat) ?? manifest.scenes[0];
  return <SceneBlock scene={scene} showSubs newChapter episodeId={manifest.id} kinetic={manifest.kinetic} />;
};

export type EpisodeProps = {manifest: Manifest; subtitles?: boolean; to?: string; outro?: boolean; music?: MusicPlan};

/** Builds the whole episode from the manifest: intro → scenes → outro, with transitions. */
export const Episode: React.FC<EpisodeProps> = ({manifest: full, subtitles = true, to, outro = true, music}) => {
  const manifest = sliceManifest(full, to);
  const timing = linearTiming({durationInFrames: TRANSITION_FRAMES});
  const pres = (t?: string) => (t === 'slide' ? slide({direction: 'from-left'}) : fade());
  const transition = (key: string, t?: string) => (
    <TransitionSeries.Transition key={key} presentation={pres(t)} timing={timing} />
  );
  const introSeq = (key: string) => (
    <TransitionSeries.Sequence key={key} durationInFrames={INTRO_FRAMES}>
      <Intro />
    </TransitionSeries.Sequence>
  );
  // A scene whose visual is the channel Intro carries the "who am I" line → no separate silent intro.
  const introScene = manifest.scenes.some((s) => s.visual?.type === 'remotion' && s.visual.component === 'Intro');
  return (
    <AbsoluteFill style={{background: C.night}}>
      <TransitionSeries>
        {manifest.scenes.flatMap((s, i) => {
          const prev = manifest.scenes[i - 1];
          const items = [];
          if (i === 0 && !manifest.introAfter && !introScene) items.push(introSeq('intro-first'), transition(`${s.id}-t`, s.transition));
          else if (i > 0) items.push(transition(`${s.id}-t`, s.transition));
          items.push(
            <TransitionSeries.Sequence key={s.id} durationInFrames={sceneFrames(s, manifest.fps)}>
              <SceneBlock scene={s} showSubs={subtitles} newChapter={!prev || prev.chapter !== s.chapter} episodeId={manifest.id} kinetic={manifest.kinetic} />
            </TransitionSeries.Sequence>,
          );
          if (manifest.introAfter === s.id && !introScene) items.push(transition('intro-t', 'fade'), introSeq('intro-after'));
          return items;
        })}
        {outro && transition('outro-t', 'fade')}
        {outro && (
          <TransitionSeries.Sequence durationInFrames={OUTRO_FRAMES}>
            <Outro />
          </TransitionSeries.Sequence>
        )}
      </TransitionSeries>
      {music && <MusicBed manifest={manifest} plan={music} outro={outro} />}
    </AbsoluteFill>
  );
};
