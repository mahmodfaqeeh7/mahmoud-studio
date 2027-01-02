import {Still, Composition, Folder} from 'remotion';
import {BeatPreview, Episode, EpisodeProps} from './Episode';
import {Intro} from './components/Intro';
import {LowerThird, LowerThirdProps} from './components/LowerThird';
import {Outro} from './components/Outro';
import {compIds, EPISODES} from './episodes';
import {episodeFrames, INTRO_FRAMES, Manifest, OUTRO_FRAMES, sceneFrames, sliceManifest} from './lib/manifest';
import {loadBrandFonts} from './lib/fonts';
import {SceneGallery} from './SceneGallery';
import {Thumbnail, ThumbnailProps} from './Thumbnail';
import {ThumbnailAI, ThumbnailAIProps} from './ThumbnailAI';
import {ThumbnailFilm, ThumbnailFilmProps} from './ThumbnailFilm';
import {ThumbnailTrio, TrioProps} from './ThumbnailTrio';
import {ThumbnailWord, ThumbnailWordProps} from './ThumbnailWord';
import {shortFrames, ShortVideo} from './shorts/ShortVideo';
import {BoardTest, BoardTestProps, boardPlan} from './BoardTest';
import {BoardDemo, BOARD_DEMO_FRAMES} from './board/BoardDemo';
import {PriceChart} from './scenes/PriceChart';
import {VoxDemo, VOX_DEMO_FRAMES} from './board/VoxDemo';
import {BubbleDemo, BUBBLE_DEMO_FRAMES} from './board/BubbleDemo';
import {RevealsDemo, REVEALS_DEMO_FRAMES} from './board/RevealsDemo';
import {BeatDemo, BEAT_DEMO_FRAMES} from './board/BeatDemo';
import {PixelDemo, PIXEL_DEMO_FRAMES} from './board/PixelDemo';
import {GsapDemo} from './board/GsapDemo';
import {ThreeICU, ThreeTower, ThreeEvidence} from './three/ThreeDemos';
import {ThreeICU2} from './three/ICU2';
import {ThreeStreet, ThreeStreetBreakdown} from './three/StreetLight';
import {StreetHero} from './three/StreetHero';
import {HookMorph} from './motion/HookMorph';
import {TextMorphDemo} from './motion/TextMorphDemo';
import btcDec2026 from '../episodes/episode-004-quantum-lock/data/btc-dec-2026.json';
import {Solo001, SOLO001, soloTimeline} from './board/Solo001';
import {Solo002, SOLO002} from './board/Solo002';
import {Solo004, SOLO004} from './board/Solo004';
import {SongCover} from './SongCover';
import {Solo005, SOLO005} from './board/Solo005';
import {Solo006, SOLO006} from './board/Solo006';
import {Solo003, SOLO003} from './board/Solo003';

loadBrandFonts();

const meta = (m: Manifest, to?: string, outro = true) => ({
  durationInFrames: Math.max(1, episodeFrames(sliceManifest(m, to), outro)),
  fps: m.fps,
  width: m.width,
  height: m.height,
});

export const Root: React.FC = () => (
  <>
    <Folder name="Brand">
      <Composition id="Intro" component={Intro} durationInFrames={INTRO_FRAMES} fps={30} width={1920} height={1080} />
      <Composition id="Outro" component={Outro} durationInFrames={OUTRO_FRAMES} fps={30} width={1920} height={1080} />
      <Composition id="LowerThird" component={LowerThird} durationInFrames={150} fps={30} width={1920} height={1080}
        defaultProps={{title: 'كيف تم بيع الوهم؟ قصة ثيرانوس', badge: 'الحلقة ١'} satisfies LowerThirdProps} />
      <Folder name="Solo">
        <Composition id="Solo006" component={Solo006} fps={30} width={1080} height={1920} durationInFrames={300} defaultProps={{manifest: SOLO006}}
          calculateMetadata={({props}) => ({durationInFrames: soloTimeline(props.manifest).totalFrames})} />
        <Composition id="Solo005" component={Solo005} fps={30} width={1080} height={1920} durationInFrames={300} defaultProps={{manifest: SOLO005}}
          calculateMetadata={({props}) => ({durationInFrames: soloTimeline(props.manifest).totalFrames})} />
        <Composition id="Solo004" component={Solo004} fps={30} width={1080} height={1920} durationInFrames={300} defaultProps={{manifest: SOLO004}}
          calculateMetadata={({props}) => ({durationInFrames: soloTimeline(props.manifest).totalFrames})} />
        <Composition id="Solo001" component={Solo001} fps={30} width={1080} height={1920} durationInFrames={300} defaultProps={{manifest: SOLO001}}
          calculateMetadata={({props}) => ({durationInFrames: soloTimeline(props.manifest).totalFrames})} />
        <Composition id="Solo003" component={Solo003} fps={30} width={1080} height={1920} durationInFrames={300} defaultProps={{manifest: SOLO003}}
          calculateMetadata={({props}) => ({durationInFrames: soloTimeline(props.manifest).totalFrames})} />
        <Composition id="Solo002" component={Solo002} fps={30} width={1080} height={1920} durationInFrames={300} defaultProps={{manifest: SOLO002}}
          calculateMetadata={({props}) => ({durationInFrames: soloTimeline(props.manifest).totalFrames})} />
      </Folder>
      <Composition id="PriceChartPreview" component={PriceChart} durationInFrames={240} fps={30} width={1920} height={1080} defaultProps={btcDec2026} />
      <Composition id="PixelDemo" component={PixelDemo} durationInFrames={PIXEL_DEMO_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="GsapDemo" component={GsapDemo} durationInFrames={210} fps={30} width={1920} height={1080} />
      <Composition id="ThreeICU" component={ThreeICU} durationInFrames={180} fps={30} width={1920} height={1080} />
      <Composition id="ThreeICU2" component={ThreeICU2} durationInFrames={180} fps={30} width={1920} height={1080} />
      <Composition id="ThreeStreet" component={ThreeStreet} durationInFrames={180} fps={30} width={1920} height={1080} />
      <Composition id="StreetHero" component={StreetHero} durationInFrames={390} fps={30} width={1920} height={1080} />
      <Composition id="Ep7Street" component={StreetHero} defaultProps={{map: [[164, 70], [414, 160], [589, 336]]}} durationInFrames={871} fps={30} width={1920} height={1080} />
      <Composition id="HookMorph" component={HookMorph} durationInFrames={320} fps={30} width={1920} height={1080} />
      <Composition id="TextMorphDemo" component={TextMorphDemo} durationInFrames={290} fps={30} width={1920} height={1080} />
      <Composition id="ThreeStreetBreakdown" component={ThreeStreetBreakdown} durationInFrames={330} fps={30} width={1920} height={1080} />
      <Composition id="ThreeTower" component={ThreeTower} durationInFrames={210} fps={30} width={1920} height={1080} />
      <Composition id="ThreeEvidence" component={ThreeEvidence} durationInFrames={150} fps={30} width={1920} height={1080} />
      <Composition id="BeatDemo" component={BeatDemo} durationInFrames={BEAT_DEMO_FRAMES} fps={30} width={1920} height={1080} />
      <Composition id="RevealsDemo" component={RevealsDemo} durationInFrames={REVEALS_DEMO_FRAMES} fps={30} width={1920} height={1080} />
      <Composition id="BubbleDemo" component={BubbleDemo} durationInFrames={BUBBLE_DEMO_FRAMES} fps={30} width={1920} height={1080} />
      <Composition id="VoxDemo" component={VoxDemo} durationInFrames={VOX_DEMO_FRAMES} fps={30} width={1920} height={1080} />
      <Composition id="BoardDemo" component={BoardDemo} durationInFrames={BOARD_DEMO_FRAMES} fps={30} width={1920} height={1080} />
      <Composition id="SceneGallery" component={SceneGallery} durationInFrames={720} fps={30} width={1920} height={1080} />
      <Composition id="Thumbnail" component={Thumbnail} durationInFrames={1} fps={30} width={1280} height={720}
        defaultProps={{variant: 'A'} satisfies ThumbnailProps} />
      <Composition id="ThumbnailAI" component={ThumbnailAI} durationInFrames={1} fps={30} width={1376} height={768}
        defaultProps={{variant: 'A'} satisfies ThumbnailAIProps} />
      <Still id="SongCover" component={SongCover} width={1080} height={1920} defaultProps={{variant: 'A' as 'A' | 'B'}} />
      <Still id="ThumbnailFilm" component={ThumbnailFilm} width={1280} height={720}
        defaultProps={{place: 'thumbs/ep7/city.png', subject: 'thumbs/ep7/zain_court.png', subjectBox: {right: -330, top: -6, height: 740}, lines: [{text: 'ليش', size: 190, x: 330, y: 230}, {text: 'خلّفتوني؟', size: 230, x: 330, y: 430, color: '#FF7A00'}]} satisfies ThumbnailFilmProps} />
      <Still id="ThumbnailTrio" component={ThumbnailTrio} width={1280} height={720} defaultProps={{men: [], lines: [], clock: {x: 640, y: 360, r: 340}} satisfies TrioProps} />
      <Composition id="ThumbnailWord" component={ThumbnailWord} durationInFrames={1} fps={30} width={1280} height={720}
        defaultProps={{lines: ['الهـــــويّة'], subject: 'brand/poses/thoughtful-anime-avatar-in-black-hoodie.png'} satisfies ThumbnailWordProps} />
    </Folder>
    {EPISODES.map((ep) => {
      const ids = compIds(ep.comp);
      return (
        <Folder key={ep.id} name={ep.comp === 'Episode' ? 'Episodes' : ep.comp}>
          <Composition id={ids.main} component={Episode} fps={30} width={1920} height={1080} durationInFrames={300}
            defaultProps={{manifest: ep.manifest, subtitles: true, music: ep.music} satisfies EpisodeProps}
            calculateMetadata={({props}) => meta(props.manifest, props.to, props.outro ?? true)} />
          <Composition id={ids.cold} component={Episode} fps={30} width={1920} height={1080} durationInFrames={300}
            defaultProps={{manifest: ep.manifest, subtitles: true, to: ep.manifest.introAfter, outro: false, music: ep.music} satisfies EpisodeProps}
            calculateMetadata={({props}) => meta(props.manifest, props.to, false)} />
          <Composition id={ids.beat} component={BeatPreview} fps={30} width={1920} height={1080} durationInFrames={180}
            defaultProps={{manifest: ep.manifest, beat: ep.manifest.scenes[0]?.id ?? ''}}
            calculateMetadata={({props}) => {
              const s = props.manifest.scenes.find((x) => x.id === props.beat) ?? props.manifest.scenes[0];
              return {durationInFrames: s ? sceneFrames(s, props.manifest.fps) : 30};
            }} />
          {(['grid-beat', 'cork-beat', 'cork-chapter', 'canvas-beat'] as const).map((v) => (
            <Composition key={v} id={`${ids.main}-Board-${v}`} component={BoardTest} fps={30} width={1920} height={1080} durationInFrames={300}
              defaultProps={{manifest: ep.manifest, beats: ep.manifest.scenes.slice(5, 13).map((x) => x.id), look: v.startsWith('grid') ? 'grid' : v.startsWith('canvas') ? 'canvas' : 'cork', dash: v.endsWith('chapter') ? 'chapter' : 'beat', capSec: 5} satisfies BoardTestProps}
              calculateMetadata={({props}) => ({durationInFrames: boardPlan(props, props.manifest.fps).total})} />
          ))}
          {ep.shorts?.shorts.map((sd) => (
            <Composition key={sd.n} id={ids.short(sd.n)} component={ShortVideo} fps={30} width={1080} height={1920} durationInFrames={300}
              defaultProps={{manifest: ep.manifest, shorts: ep.shorts!, n: sd.n}}
              calculateMetadata={({props}) => ({durationInFrames: shortFrames(props.manifest, props.shorts.shorts.find((x) => x.n === props.n)!)})} />
          ))}
        </Folder>
      );
    })}
  </>
);
