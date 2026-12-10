import {AbsoluteFill, Series} from 'remotion';
import {Character} from './scenes/Character';
import {StatCounter} from './scenes/StatCounter';
import {Timeline} from './scenes/Timeline';
import {TitleCard} from './scenes/TitleCard';
import {Subtitles} from './components/Subtitles';
import {LowerThird} from './components/LowerThird';
import {ImageScene} from './scenes/ImageScene';

const demoWords = 'السؤال الحقيقي مش كيف كذبت… السؤال ليش إحنا صدّقنا؟'.split(' ').map((t, i) => ({
  text: t, startMs: 300 + i * 380, endMs: 300 + i * 380 + 340,
}));

/** Every scene type back to back, for reviewing the look. */
export const SceneGallery: React.FC = () => (
  <Series>
    <Series.Sequence durationInFrames={120}><TitleCard kicker="الحلقة ١" line="كيف تم بيع" highlight="الوهم؟" /></Series.Sequence>
    <Series.Sequence durationInFrames={120}><StatCounter prefix="$" value={9} suffix="B" label="قيمة الشركة في ذروتها" /></Series.Sequence>
    <Series.Sequence durationInFrames={180}><Timeline items={[{year: '2003', label: 'التأسيس'}, {year: '2013', label: 'الإطلاق'}, {year: '2015', label: 'التحقيق'}, {year: '2018', label: 'الإغلاق'}, {year: '2022', label: 'الإدانة'}]} /></Series.Sequence>
    <Series.Sequence durationInFrames={150}>
      <AbsoluteFill><Character pose="skeptical-mascot-points-with-notebook" caption="ليش إحنا صدّقنا؟" /><Subtitles words={demoWords} /></AbsoluteFill>
    </Series.Sequence>
    <Series.Sequence durationInFrames={150}>
      <AbsoluteFill><ImageScene src="brand/demo-lab.png" /><LowerThird title="كيف تم بيع الوهم؟ قصة ثيرانوس" badge="الحلقة ١" /></AbsoluteFill>
    </Series.Sequence>
  </Series>
);
