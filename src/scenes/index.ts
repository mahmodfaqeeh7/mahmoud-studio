import {AIChat} from './AIChat';
import {MythStamp} from './MythStamp';
import {PhoneFeed} from './PhoneFeed';
import {Stopwatch} from './Stopwatch';
import {PriceChart} from './PriceChart';
import {VoxScene, LogoScene} from './VoxScene';
import {BoardRun} from '../board/Ep4Runs';
import {WarningLabel} from './WarningLabel';
import {BrainBars} from './BrainBars';
import {Character} from './Character';
import {DiversityCollapse} from './DiversityCollapse';
import {FeedSameness} from './FeedSameness';
import {IdentityPrint} from './IdentityPrint';
import {Checklist} from './Checklist';
import {CycleDiagram} from './CycleDiagram';
import {DocumentCard} from './DocumentCard';
import {FactCard} from './FactCard';
import {Headline} from './Headline';
import {ImageScene} from './ImageScene';
import {MoodScene} from './MoodScene';
import {NameMorph} from './NameMorph';
import {NameWall} from './NameWall';
import {SplitVerdict} from './SplitVerdict';
import {StatCounter} from './StatCounter';
import {Timeline} from './Timeline';
import {TitleCard} from './TitleCard';
import {VerdictBoard} from './VerdictBoard';
import {Viewfinder} from './Viewfinder';
import {Intro} from '../components/Intro';
import {FilmClip} from './FilmClip';
import {VerseCard} from './VerseCard';
import {FilmReel} from './FilmReel';
import {FullVideo} from './FullVideo';
import * as Ep7 from '../motion/Ep7';
import * as Ep8 from '../motion/Ep8';
import * as Ep9 from '../motion/Ep9';
import * as Ep9b from '../motion/Ep9b';
import * as Ep9c from '../motion/Ep9c';
import * as Ep9film from '../motion/Ep9film';
import {HookMorph} from '../motion/HookMorph';
import {StreetHero} from '../three/StreetHero';

// Components the manifest can name in `visual.component`.
export const SCENES: Record<string, React.FC<any>> = {
  Intro, PriceChart, VoxScene, LogoScene, BoardRun, TitleCard, StatCounter, Timeline, Character, ImageScene, Viewfinder, Checklist, CycleDiagram, SplitVerdict,
  NameMorph, FactCard, NameWall, DocumentCard, Headline, VerdictBoard, MoodScene,
  AIChat, IdentityPrint, DiversityCollapse, FeedSameness, BrainBars,
  MythStamp, PhoneFeed, WarningLabel, Stopwatch, FilmClip, VerseCard, HookMorph, StreetHero, FilmReel, FullVideo, ...Ep7, ...Ep8, ...Ep9, ...Ep9b, ...Ep9film, ...Ep9c,
};
