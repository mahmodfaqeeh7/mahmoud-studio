import type {MoodSceneProps} from './scenes/MoodScene';

/**
 * Used when a beat's Veo clip or image hasn't been generated (free Flow credits only).
 * Once the asset exists in the manifest, the real footage replaces this automatically.
 * New episodes: put `fallback: {text, sub}` on the beat's visual in the manifest instead.
 */
export const FALLBACKS: Record<string, Record<string, MoodSceneProps>> = {
  'episode-001-theranos': {
  B01: {text: 'قبل السجن بـ٣٤ يوم', sub: 'باب البيت انفتح للكاميرا'},
  B03: {text: 'من غلاف المجلات… لقاعة المحكمة'},
  B05: {text: 'جهاز رح ينقذ البشرية', sub: 'وإنت الوحيد اللي بتعرف السر'},
  B10: {text: 'ستانفورد · 2002', sub: 'هندسة كيميائية'},
  B11: {text: 'لزقة بتكشف الالتهاب… وبتعالجه'},
  B13: {text: 'سنغافورة · 2003', sub: 'إبر… أنابيب… وفكرة'},
  B15: {text: 'تركت الجامعة', sub: '2004'},
  B17: {text: 'نقطة دم وحدة', sub: 'مئات الفحوصات'},
  B18: {text: 'إديسون'},
  B22: {text: 'قدام الناس شي… وجوّا شي ثاني'},
  B25: {text: 'Walgreens · 2013', sub: 'مكان حقيقي تسحب فيه عينة'},
  B30: {text: 'الأجهزة كانت تفشل'},
  B33: {text: 'يمكن أنا الغلطان؟'},
  B35: {text: 'جون كاريرو', sub: 'وول ستريت جورنال'},
  B39: {text: '٤٠ مركز… سكّروا', sub: 'أريزونا · 2016'},
  B43: {text: 'المحاكمة', sub: '2021'},
  B46: {text: 'المحلّفين'},
  B48: {text: 'برايان · تكساس', sub: '30 أيار 2023'},
  B53: {text: 'أم… قبل السجن'},
  B59: {text: 'أصغر من الكل… بس حكوا'},
  },
};
