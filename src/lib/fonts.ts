import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';

const faces: {family: string; file: string; weight: string; range?: string}[] = [
  {family: 'Cairo', file: 'cairo-arabic-900-normal.woff2', weight: '900', range: 'U+0600-06FF, U+0750-077F, U+FB50-FDFF, U+FE70-FEFF, U+200C-200F'},
  {family: 'Cairo', file: 'cairo-arabic-700-normal.woff2', weight: '700', range: 'U+0600-06FF, U+0750-077F, U+FB50-FDFF, U+FE70-FEFF, U+200C-200F'},
  {family: 'Cairo', file: 'cairo-latin-900-normal.woff2', weight: '900', range: 'U+0000-00FF'},
  {family: 'Cairo', file: 'cairo-latin-700-normal.woff2', weight: '700', range: 'U+0000-00FF'},
  {family: 'Lalezar', file: 'lalezar-arabic-400-normal.woff2', weight: '400'},  // thumbnails only (OFL)
  {family: 'Amiri Quran', file: 'amiri-quran-arabic-400-normal.woff2', weight: '400'},  // Quran verses only (OFL)
  {family: 'Inter', file: 'inter-latin-800-normal.woff2', weight: '800'},
  {family: 'Inter', file: 'inter-latin-500-normal.woff2', weight: '500'},
];

let loaded = false;
export const loadBrandFonts = () => {
  if (loaded) return;
  loaded = true;
  for (const f of faces) {
    loadFont({
      family: f.family,
      url: staticFile(`fonts/${f.file}`),
      weight: f.weight,
      ...(f.range ? {unicodeRange: f.range} : {}),
    });
  }
};
