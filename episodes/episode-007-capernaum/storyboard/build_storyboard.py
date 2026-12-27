"""Ep7 storyboard «كفرناحوم»: groups script lines into beats and assigns visuals; writes manifest scenes.
Run: python episodes/episode-007-capernaum/storyboard/build_storyboard.py  (keeps audio/words already in the manifest).
Film media (git-ignored): public/episodes/episode-007-capernaum/film/<name>.mp4 (clip, max 4 s, muted) or <name>.jpg (still).
film(name, ...) uses the media when the file exists, otherwise a text fallback, so the episode always renders.
`plan` on a visual = what still has to be built after the voice gives the timing."""
import json, pathlib, collections, sys
EP = 'episode-007-capernaum'
ROOT = pathlib.Path(__file__).resolve().parents[3]
MAN = ROOT / 'episodes' / EP / 'manifest.json'
FD = f'episodes/{EP}/film'
CREDIT = 'Capernaum · Nadine Labaki (2018)'
R = lambda c, **p: {'type': 'remotion', 'component': c, 'props': {k: v for k, v in p.items() if v is not None}}
WANT = {}
REELS = json.loads((ROOT / 'episodes' / EP / 'film.json').read_text(encoding='utf-8'))['reels']
def film(n, want, title, sub=None, **kw):
    """clips from film.json reels (run tools/film_media.py first); text fallback when the media isn't on this machine"""
    WANT[n] = want; d = ROOT / 'public'
    ok = n in REELS and all((d / c['src']).exists() for c in REELS[n])
    if ok: return {**R('FilmReel', clips=REELS[n], title=title, sub=sub, credit=CREDIT, **kw), 'film': n}
    return {**R('MoodScene', text=title, sub=sub), 'film': n}
def plan(v, note): return {**v, 'plan': note}
T = lambda line, hi=None, kicker=None: R('TitleCard', line=line, highlight=hi, kicker=kicker)
M = lambda text, sub=None: R('MoodScene', text=text, sub=sub)
CH = lambda pose, cap: R('Character', pose=pose, caption=cap)
DOC = lambda header, lines, stamp=None: R('DocumentCard', header=header, lines=lines, stamp=stamp)
SIDE = lambda who, verdict, ok=None: {'who': who, 'verdict': verdict, 'ok': ok}
SPLIT = lambda a, b, q=None: R('SplitVerdict', left=a, right=b, question=q)
CHECK = lambda title, items: R('Checklist', title=title, items=items)
STREET = f'episodes/{EP}/visuals/street.mp4'  # pre-rendered from the Ep7Street composition, timed to the voice
VERSE = 'وَلَا تَقْتُلُوا أَوْلَادَكُمْ خَشْيَةَ إِمْلَاقٍ ۖ نَّحْنُ نَرْزُقُهُمْ وَإِيَّاكُمْ ۚ إِنَّ قَتْلَهُمْ كَانَ خِطْئًا كَبِيرًا'

B = [
 # c0 hook: one morph run, no cuts
 (['c0-1', 'c0-2', 'c0-3', 'c0-4', 'c0-5'], R('Ep7Hook')),
 (['c0-6'], film('zain_face', 'زين، وجهه قريب، نظرة قوية', 'القصة مش حقيقية', 'بس الولاد حقيقيين')),
 (['c0-7'], T('شو كان السؤال؟', 'السؤال')),
 (['c0-8'], M('رح نحكي النهاية', 'انتبه إذا لسا ما حضرته')),
 (['c0-9'], R('Intro')),
 # c1 a boy without a paper
 (['c1-1'], film('beirut', 'بيروت من فوق', 'بيروت', 'حارة فقيرة')),
 (['c1-2'], film('family_room', 'الإخوة نايمين بغرفة وحدة', 'غرفة وحدة', 'للكل')),
 (['c1-3'], DOC('شهادة ميلاد', ['الاسم: زين', 'تاريخ الميلاد: ؟', 'رقم القيد: ؟'], 'مش موجود')),
 (['c1-4'], T('الولاد هم اللي بيصرفوا على البيت', 'الولاد')),
 (['c1-5'], film('gas_canister', 'زين حامل جرة الغاز أو بيوصّل طلبات', 'بيشتغل', 'من الصبح')),
 (['c1-6'], CHECK('بكل صيدلية كذبة جديدة', ['أبوي مشلول', 'إمي مريضة'])),
 (['c1-7'], M('للمساجين', 'مقابل مصاري')),
 (['c1-8'], T('أول درس تعلّمه: كيف يكذب عشان ياكلوا', 'يكذب')),
 (['c1-9'], T('يروح على المدرسة… ويضل يشتغل', 'المدرسة', 'طلب صغير')),
 (['c1-10'], SPLIT(SIDE('المدرسة', 'ما بتفيده', False), SIDE('الشغل عند أسعد', 'أحسن', True), 'رأي أبوه')),
 (['c1-11'], T('الفقر مش بس جيبة فاضية', 'مش بس')),
 (['c1-12'], film('zain_sahar', 'زين وسحر سوا', 'سحر', 'أخته')),
 # c2 Sahar
 (['c2-1'], film('sahar_face', 'سحر، وجهها قريب', 'سحر', '11 سنة')),
 (['c2-2', 'c2-3'], M('سر بينه وبين أخته', 'عشان ما يجوّزوها')),
 (['c2-4', 'c2-5'], SPLIT(SIDE('سحر', 'أندومي وحلو'), SIDE('الكبار', 'عرس'), 'مين بيفكّر بشو؟')),
 (['c2-6'], film('assad_shop', 'دكان أسعد', 'دكان أسعد', 'بيسرق عشانها')),
 (['c2-7'], T('جاجات بالبيت… وفهم فورًا', 'وفهم فورًا')),
 (['c2-8'], film('sahar_makeup', 'سحر ومكياجها', 'مسحه بإيده')),
 (['c2-9'], CHECK('خطة الهرب', ['كيس ملابس', 'شوية أكل', 'تذكرة وحدة لاتنين'])),
 (['c2-10', 'c2-11'], film('sahar_taken', 'أبوه بياخد سحر على الموتور وزين بيركض', 'أخدوها')),
 (['c2-12'], R('Ep7Home')),
 # c3 the neighbours' window
 (['c3-1'], film('luna_park', 'مدينة الملاهي', 'مدينة ملاهي', 'ونام جوّا لعبة')),
 (['c3-2', 'c3-3'], SPLIT(SIDE('عند الغريب', 'أصغر من إنه يشتغل', False), SIDE('عند أهله', 'هو اللي بيصرف', True), 'المفارقة')),
 (['c3-4'], film('watching', 'زين بيتفرّج على الملاهي', 'هم بيلعبوا', 'وهو جوعان')),
 (['c3-5'], film('rahil', 'رحيل', 'رحيل', 'كمان بدون أوراق')),
 (['c3-6'], film('yonas', 'يوناس', 'يوناس', 'مخبّى عن الكل')),
 (['c3-7', 'c3-8'], T('عملت بليلة اللي أهله ما عملوه بسنين', 'بليلة')),
 (['c3-9'], film('birthday', 'عيد ميلاد يوناس، أو التلاتة بالبيت', 'عيد ميلاد', 'ببقايا كيكة')),
 (['c3-10', 'c3-11'], R('Ep7Mirror')),
 (['c3-12'], CH('friendly-waving-anime-avatar', 'اشترك بالقناة')),
 # c4 a father, twelve years old
 (['c4-1', 'c4-2'], film('rahil_arrest', 'رحيل بالسجن أو الاعتقال', 'ما رجعت')),
 (['c4-3'], film('zain_yonas', 'زين حامل يوناس', 'لحاله', 'مع طفل جوعان')),
 # morph + board run
 (['c4-4', 'c4-5', 'c4-6', 'c4-7', 'c4-8', 'c4-9'], R('Ep7Board')),
 (['c4-10'], film('zain_street', 'زين لحاله بالشارع', 'ليرة فوق ليرة')),
 (['c4-11'], film('locked_shack', 'الباب المسكّر والأغراض بالشارع', 'مسكّر بجنزير', 'والمصاري جوّا')),
 (['c4-12', 'c4-13'], film('leaving_yonas', 'زين بيترك يوناس أو يوناس لاحقه', 'ما قدر')),
 (['c4-14'], SPLIT(SIDE('أهله الكبار', 'تخلّوا عن بنتهم', False), SIDE('زين · 12 سنة', 'مش قادر يتخلّى', True))),
 (['c4-15'], film('aspro', 'أسبرو بالسوق', 'أسبرو', 'مهرّب')),
 (['c4-16'], film('goodbye', 'زين بيبكي', 'مين وصّله لهون؟')),
 # c5 the paper
 (['c5-1', 'c5-2'], DOC('إثبات شخصية', ['الاسم: ؟', 'الصورة: ؟'])),
 (['c5-3'], film('father', 'أبوه بيفرجيه الأوراق', 'ورق إيجار', 'وورق مستشفى')),
 (['c5-4'], M('مستشفى؟')),
 (['c5-5'], M('سحر ماتت')),
 (['c5-6', 'c5-7'], R('Ep7Door')),
 (['c5-8'], film('zain_court', 'زين بالمحكمة أو بالكلبشات', 'خمس سنين')),
 # c6 the case
 (['c6-1'], film('mother', 'الأم', 'خبر', 'رح تسمّيها سحر')),
 (['c6-2'], T('كأنه الولد غرض بالبيت', 'غرض')),
 (['c6-3'], M('ما بدّه يشوفها مرة تانية')),
 (['c6-4'], film('prison_call', 'زين على التلفون بالسجن', 'على الهوا', 'من جوّا السجن')),
 (['c6-5'], T('نفس الدنيا… ونفس الضرب', 'نفس الضرب')),
 (['c6-6'], T('اللي مش قادر يربّي ولد… لا يجيبه', 'لا يجيبه')),
 (['c6-7'], film('plea', 'زين بالمحكمة', 'المحكمة')),
 (['c6-8', 'c6-9'], CHECK('شو بدّك من أهلك؟', ['مش مصاري', 'مش اعتذار', 'ما يجيبوا ولاد تانيين'])),
 (['c6-10', 'c6-11'], R('Ep7Question')),
 (['c6-12'], M('الخوف من الرزق', 'شو جواب القرآن؟')),
 (['c6-13'], R('VerseCard', text=VERSE, surah='سورة الإسراء · الآية ٣١')),
 (['c6-14'], T('التوكّل مش معناه نتركه للشارع', 'مش معناه')),
 (['c6-15'], T('كل واحد مسؤول عن أهل بيته', 'مسؤول', 'من حديث متفق عليه')),
 (['c6-16'], SPLIT(SIDE('فقراء؟', 'مش هاي التهمة'), SIDE('ما حدا دار باله عليه', 'هاي التهمة', False))),
 (['c6-17'], film('courtroom', 'الأهل بالمحكمة', 'دفاع الأم')),
 (['c6-18'], T('الفقر بيفسّر… بس مستحيل يبرّر', 'مستحيل يبرّر')),
 # c7 the boy at the traffic light
 (['c7-1'], M('هسا… السؤال', 'سجون أحداث ومحاكم')),
 (['c7-2', 'c7-3'], R('Ep7No')),
 (['c7-4'], SPLIT(SIDE('القضية', 'مخترعة'), SIDE('الجملة', 'من ولاد حقيقيين', True))),
 (['c7-5', 'c7-6'], R('Ep7Million')),
 (['c7-7', 'c7-8', 'c7-9', 'c7-10', 'c7-11', 'c7-12'], R('FullVideo', src=STREET) if (ROOT / 'public' / STREET).exists() else R('StreetHero', map=[[164, 70], [414, 160], [589, 336]])),
 # c8 the first smile
 (['c8-1'], film('yonas_reunion', 'رحيل ويوناس', 'رجع لحضن إمه')),
 (['c8-2', 'c8-3', 'c8-4', 'c8-5'], R('Ep7Id')),
 (['c8-6'], CHECK('الورقة اللي بتفتح الأبواب', ['المدرسة', 'المستشفى', 'جواز السفر'])),
 (['c8-7', 'c8-8'], M('بكرا… يمكن أحسن من مبارح')),
 (['c8-9'], M('لسا بيستنى هالابتسامة', 'بشارع قريب منك')),
 (['c8-10'], CH('expressive-cartoon-avatar-explaining-with-open-hands', 'لو كنت القاضي؟')),
 (['c8-11', 'c8-12'], CH('friendly-waving-anime-avatar', 'اشترك بالقناة')),
]

m = json.loads(MAN.read_text(encoding='utf-8'))
old = {l['id']: l for s in m['scenes'] for l in s['lines']}
# the voice step stores pronunciation spellings («كَفَرناحوم») in the word timings: put the script spelling back for the subtitles
for l in old.values():
    tok = l['text'].split()
    if l.get('words') and len(tok) == len(l['words']):
        for w, x in zip(l['words'], tok): w['text'] = x
    elif l.get('words'): print('check words', l['id'])
chap = {l['id']: s['chapter'] for s in m['scenes'] for l in s['lines']}
used = [x for b in B for x in b[0]]
assert used == list(old), [(a, b) for a, b in zip(used, old) if a != b][:3]
prev = {tuple(l['id'] for l in s['lines']): s for s in m['scenes']}
scenes = [{'id': f'B{i:02d}', 'version': 1, 'status': 'storyboard', 'chapter': chap[ls[0]], 'lines': [old[x] for x in ls],
           'estSeconds': round(sum(len(old[x]['text'].split()) for x in ls) / 2.3, 1), 'visual': v, 'transition': 'fade', 'history': []}
          for i, (ls, v) in enumerate(B, 1)]
m['scenes'] = scenes
beat = {l['id']: s['id'] for s in scenes for l in s['lines']}
m['introAfter'] = beat['c0-8']; m['status'] = 'storyboard'; m['kinetic'] = True
MAN.write_text(json.dumps(m, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
mp = MAN.with_name('music.json'); mu = json.loads(mp.read_text(encoding='utf-8'))
mu['chapters'] = {'c0': 'mystery', 'c1': 'tension', 'c2': 'tension', 'c3': 'reflective', 'c4': 'pulse', 'c5': 'tension', 'c6': 'reflective', 'c7': 'reflective', 'c8': 'reflective'}
mu['silence'] = [beat['c5-5'], beat['c6-13'], beat['c8-4'], beat['c8-11']]
mp.write_text(json.dumps(mu, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
have = [s['visual']['film'] for s in scenes if s['visual']['component'] == 'FilmReel']
print(len(scenes), 'beats', dict(collections.Counter(s['visual']['component'] for s in scenes)), '| film', len(have), '/', len(WANT), 'missing', [n for n in WANT if n not in have], '| silence', mu['silence'])
