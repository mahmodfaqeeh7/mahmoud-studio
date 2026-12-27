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
def film(n, want, title, sub=None):
    WANT[n] = want
    d = ROOT / 'public' / FD
    if (d / f'{n}.mp4').exists(): v = R('FilmClip', src=f'{FD}/{n}.mp4', aspect=16 / 9, title=title, sub=sub, credit=CREDIT)
    elif (d / f'{n}.jpg').exists(): v = R('VoxScene', src=f'{FD}/{n}.jpg', w=980, title=title, sub=sub, credit=CREDIT)
    else: v = R('MoodScene', text=title, sub=sub)
    return {**v, 'film': n}
def plan(v, note): return {**v, 'plan': note}
T = lambda line, hi=None, kicker=None: R('TitleCard', line=line, highlight=hi, kicker=kicker)
M = lambda text, sub=None: R('MoodScene', text=text, sub=sub)
CH = lambda pose, cap: R('Character', pose=pose, caption=cap)
DOC = lambda header, lines, stamp=None: R('DocumentCard', header=header, lines=lines, stamp=stamp)
SIDE = lambda who, verdict, ok=None: {'who': who, 'verdict': verdict, 'ok': ok}
SPLIT = lambda a, b, q=None: R('SplitVerdict', left=a, right=b, question=q)
CHECK = lambda title, items: R('Checklist', title=title, items=items)
VERSE = 'وَلَا تَقْتُلُوا أَوْلَادَكُمْ خَشْيَةَ إِمْلَاقٍ ۖ نَّحْنُ نَرْزُقُهُمْ وَإِيَّاكُمْ ۚ إِنَّ قَتْلَهُمْ كَانَ خِطْئًا كَبِيرًا'

B = [
 # c0 hook: one morph run, no cuts
 (['c0-1', 'c0-2', 'c0-3', 'c0-4', 'c0-5'], plan(R('HookMorph'), 'retime every morph to the spoken word (dot, Zain + judge, empty certificate, gavel, answer, his name)')),
 (['c0-6'], film('zain_face', 'زين، وجهه قريب، نظرة قوية', 'القصة مش حقيقية', 'بس الولاد حقيقيين')),
 (['c0-7'], T('شو كان السؤال؟', 'السؤال')),
 (['c0-8'], M('رح نحكي النهاية', 'انتبه إذا لسا ما حضرته')),
 (['c0-9'], R('Intro')),
 # c1 a boy without a paper
 (['c1-1'], plan(M('بيروت', 'حارة فقيرة'), '3D: flight over the alleys at dusk, down to his window')),
 (['c1-2'], film('family_room', 'الإخوة نايمين بغرفة وحدة', 'غرفة وحدة', 'للكل')),
 (['c1-3'], DOC('شهادة ميلاد', ['الاسم: زين', 'تاريخ الميلاد: ؟', 'رقم القيد: ؟'], 'مش موجود')),
 (['c1-4'], T('الولاد هم اللي بيصرفوا على البيت', 'الولاد')),
 (['c1-5'], film('gas_canister', 'زين حامل جرة الغاز أو بيوصّل طلبات', 'بيشتغل', 'من الصبح')),
 (['c1-6'], CHECK('بكل صيدلية كذبة جديدة', ['أبوي مشلول', 'إمي مريضة'])),
 (['c1-7'], M('للمساجين', 'مقابل مصاري')),
 (['c1-8'], T('أول درس تعلّمه: كيف يكذب عشان ياكلوا', 'يكذب')),
 (['c1-9'], film('school_kids', 'العيلة على العشا، أو باص المدرسة', 'بدّه يتعلّم', 'ويضل يشتغل')),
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
 (['c2-12'], M('البيت اللي ما بيحمي أخته… مش بيت')),
 # c3 the neighbours' window
 (['c3-1'], plan(film('luna_park', 'مدينة الملاهي أو الدولاب', 'مدينة ملاهي', 'ونام جوّا لعبة'), '3D: ferris wheel at night, tiny Zain under it')),
 (['c3-2', 'c3-3'], SPLIT(SIDE('عند الغريب', 'أصغر من إنه يشتغل', False), SIDE('عند أهله', 'هو اللي بيصرف', True), 'المفارقة')),
 (['c3-4'], M('هم بيلعبوا… وهو جوعان')),
 (['c3-5'], film('rahil', 'رحيل', 'رحيل', 'كمان بدون أوراق')),
 (['c3-6'], film('yonas', 'يوناس', 'يوناس', 'مخبّى عن الكل')),
 (['c3-7', 'c3-8'], T('عملت بليلة اللي أهله ما عملوه بسنين', 'بليلة')),
 (['c3-9'], film('birthday', 'عيد ميلاد يوناس، أو التلاتة بالبيت', 'عيد ميلاد', 'ببقايا كيكة')),
 (['c3-10', 'c3-11'], plan(M('طفولته… بمراية', 'من بيت غيره'), 'morph: mirror on the sill, cartoon light on two small silhouettes (our own drawing, no real cartoon)')),
 (['c3-12'], CH('friendly-waving-anime-avatar', 'اشترك بالقناة')),
 # c4 a father, twelve years old
 (['c4-1', 'c4-2'], film('rahil_arrest', 'رحيل بالسجن أو الاعتقال', 'ما رجعت')),
 (['c4-3'], film('zain_yonas', 'زين حامل يوناس', 'لحاله', 'مع طفل جوعان')),
 # morph + board run
 (['c4-4'], plan(T('تلج… وعليه سكر', 'سكر'), 'BOARD+MORPH 1/4: ice cube')),
 (['c4-5'], plan(T('طنجرة على لوح تزلّج', 'طنجرة'), 'BOARD+MORPH 2/4: cube turns into the pot on wheels')),
 (['c4-6', 'c4-7'], plan(T('لبناني… ولازم يعمل حاله من بلد تانية', 'من بلد تانية'), 'BOARD+MORPH 3/4: pot turns into the aid box, two speech bubbles')),
 (['c4-8'], plan(M('كأنهم حيطة'), 'BOARD+MORPH 4/4: box turns into passers-by, they turn into a wall, then pull back to the whole path')),
 (['c4-9'], T('الإشي الوحيد اللي علّموه ياه أهله', 'أهله')),
 (['c4-10'], film('zain_street', 'زين لحاله بالشارع', 'ليرة فوق ليرة')),
 (['c4-11'], film('locked_shack', 'الباب المسكّر والأغراض بالشارع', 'مسكّر بجنزير', 'والمصاري جوّا')),
 (['c4-12', 'c4-13'], film('leaving_yonas', 'زين بيترك يوناس أو يوناس لاحقه', 'ما قدر')),
 (['c4-14'], SPLIT(SIDE('أهله الكبار', 'تخلّوا عن بنتهم', False), SIDE('زين · 12 سنة', 'مش قادر يتخلّى', True))),
 (['c4-15'], film('aspro', 'أسبرو بالسوق', 'أسبرو', 'مهرّب')),
 (['c4-16'], film('goodbye', 'زين بيبكي', 'مين وصّله لهون؟')),
 # c5 the paper
 (['c5-1', 'c5-2'], plan(DOC('إثبات شخصية', ['الاسم: ؟', 'الصورة: ؟']), 'morph: the empty certificate from the hook comes back')),
 (['c5-3'], CHECK('الأوراق اللي بالبيت', ['ورق إيجار', 'ورق مستشفى'])),
 (['c5-4'], M('مستشفى؟')),
 (['c5-5'], M('سحر ماتت')),
 (['c5-6'], DOC('باب المستشفى', ['طفلة حامل · نزيف', 'الأوراق: ما في'], 'ممنوع الدخول')),
 (['c5-7'], SPLIT(SIDE('زين', 'ما بيقدر يسافر', False), SIDE('سحر', 'ما قدرت تعيش', False), 'نفس الورقة')),
 (['c5-8'], film('zain_court', 'زين بالمحكمة أو بالكلبشات', 'خمس سنين')),
 # c6 the case
 (['c6-1'], film('mother_visit', 'الأم بزيارة السجن', 'خبر', 'رح تسمّيها سحر')),
 (['c6-2'], T('كأنه الولد غرض بالبيت', 'غرض')),
 (['c6-3'], M('ما بدّه يشوفها مرة تانية')),
 (['c6-4'], film('prison_call', 'زين على التلفون بالسجن', 'على الهوا', 'من جوّا السجن')),
 (['c6-5'], T('نفس الدنيا… ونفس الضرب', 'نفس الضرب')),
 (['c6-6'], M('اللي مش قادر يربّي ولد… لا يجيبه')),
 (['c6-7'], film('courtroom', 'قاعة المحكمة، زين والقاضي', 'المحكمة')),
 (['c6-8', 'c6-9'], CHECK('شو بدّك من أهلك؟', ['مش مصاري', 'مش اعتذار', 'ما يجيبوا ولاد تانيين'])),
 (['c6-10', 'c6-11'], T('إذا مش قادر تأمّن حياة كريمة… صح تجيبهم؟', 'صح تجيبهم؟', 'سؤال الفيلم')),
 (['c6-12'], M('الخوف من الرزق', 'شو جواب القرآن؟')),
 (['c6-13'], R('VerseCard', text=VERSE, surah='سورة الإسراء · الآية ٣١')),
 (['c6-14'], T('التوكّل مش معناه نتركه للشارع', 'مش معناه')),
 (['c6-15'], T('كل واحد مسؤول عن أهل بيته', 'مسؤول', 'من حديث متفق عليه')),
 (['c6-16'], SPLIT(SIDE('فقراء؟', 'مش هاي التهمة'), SIDE('ما حدا دار باله عليه', 'هاي التهمة', False))),
 (['c6-17'], film('mother_court', 'الأم بالمحكمة', 'دفاع الأم')),
 (['c6-18'], T('الفقر بيفسّر… بس مستحيل يبرّر', 'مستحيل يبرّر')),
 # c7 the boy at the traffic light
 (['c7-1'], M('هسا… السؤال', 'سجون أحداث ومحاكم')),
 (['c7-2'], T('إنت مبسوط إنك عايش؟', 'مبسوط')),
 (['c7-3'], M('لأ')),
 (['c7-4'], SPLIT(SIDE('القضية', 'مخترعة'), SIDE('الجملة', 'من ولاد حقيقيين', True))),
 (['c7-5', 'c7-6'], R('StatCounter', value=150, label='مليون طفل تحت 5 سنين… مش مسجّلين · اليونيسف 2024', suffix='', prefix='')),
 (['c7-7', 'c7-8', 'c7-9', 'c7-10', 'c7-11', 'c7-12'], plan(R('StreetHero'), 'stretch the beats to the voice: knock, look, green on c7-10, red on c7-11, slow push on c7-12')),
 # c8 the first smile
 (['c8-1'], film('yonas_reunion', 'رحيل ويوناس', 'رجع لحضن إمه')),
 (['c8-2', 'c8-3'], film('id_photo', 'زين قدّام الكاميرا قبل ما يبتسم', 'صورة هوية')),
 (['c8-4'], film('zain_smile', 'الابتسامة الأخيرة (أهم لقطة)', 'ابتسم', 'لأول مرة')),
 (['c8-5'], plan(DOC('بطاقة هوية', ['الاسم: زين', 'الجنسية: لبناني'], 'مواطن'), 'morph: the empty certificate from the hook fills in and becomes his ID')),
 (['c8-6'], CHECK('الورقة اللي بتفتح الأبواب', ['المدرسة', 'المستشفى', 'جواز السفر'])),
 (['c8-7', 'c8-8'], M('بكرا… يمكن أحسن من مبارح')),
 (['c8-9'], M('لسا بيستنى هالابتسامة', 'بشارع قريب منك')),
 (['c8-10'], CH('expressive-cartoon-avatar-explaining-with-open-hands', 'لو كنت القاضي؟')),
 (['c8-11', 'c8-12'], CH('friendly-waving-anime-avatar', 'اشترك بالقناة')),
]

m = json.loads(MAN.read_text(encoding='utf-8'))
old = {l['id']: l for s in m['scenes'] for l in s['lines']}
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
have = [n for n in WANT if any((ROOT / 'public' / FD / f'{n}.{e}').exists() for e in ('mp4', 'jpg'))]
(MAN.parent / 'storyboard' / 'film_list.md').write_text('# لقطات الفيلم المطلوبة (الاسم: شو لازم يبيّن)\n' + ''.join(f'- [{"x" if n in have else " "}] `{n}`: {w}\n' for n, w in WANT.items()), encoding='utf-8')
print(len(scenes), 'beats', dict(collections.Counter(s['visual']['component'] for s in scenes)), '| film:', len(have), '/', len(WANT),
      '| to build:', sum('plan' in s['visual'] for s in scenes), '| est', round(sum(s['estSeconds'] for s in scenes) / 60, 1), 'min', '| silence', mu['silence'])
