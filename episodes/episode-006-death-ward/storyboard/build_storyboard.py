"""Ep6 storyboard «عنبر الموت»: groups script lines into beats and assigns visuals; writes manifest scenes.
Run: python episodes/episode-006-death-ward/storyboard/build_storyboard.py  (keeps audio/words already in the manifest).
Film media (git-ignored) lives in public/episodes/episode-006-death-ward/film/: series/*.jpg (TMDB promo stills),
real_*.jpg (stills from the real 2018 interview), real_interview_lawyer.mp4 + real_interview_system.mp4 (archive quotes, own audio)."""
import json, pathlib, collections
EP = 'episode-006-death-ward'
ROOT = pathlib.Path(__file__).resolve().parents[3]
MAN = ROOT / 'episodes' / EP / 'manifest.json'
FD = f'episodes/{EP}/film'
SER, REAL = 'Death Ward · Shahid (2026)', 'Dream TV (2018)'

def ser(n, **k):   # still from the series, always labelled
    return {'type': 'remotion', 'component': 'VoxScene', 'film': n,
            'props': {'src': f'{FD}/series/{n}.jpg', 'w': 980 if 'title' in k else 1350, 'credit': SER, **k}}
def real(n, **k):  # real person, from the 2018 interview
    return {'type': 'remotion', 'component': 'VoxScene', 'film': n,
            'props': {'src': f'{FD}/{n}.jpg', 'w': 980 if 'title' in k else 1300, 'credit': REAL, **k}}
def archive(n, ms, title, sub):  # archive quote with its own sound: no narration over it
    return {'type': 'remotion', 'component': 'FilmClip', 'film': n,
            'props': {'src': f'{FD}/{n}.mp4', 'clipMs': ms, 'audio': True, 'aspect': 16 / 9, 'zoom': 1.0, 'w': 1150,
                      'credit': REAL, 'title': title, 'sub': sub}}
T = lambda line, hi=None, kicker=None: {'type': 'remotion', 'component': 'TitleCard', 'props': {k: v for k, v in {'line': line, 'highlight': hi, 'kicker': kicker}.items() if v}}
M = lambda text, sub=None: {'type': 'remotion', 'component': 'MoodScene', 'props': {k: v for k, v in {'text': text, 'sub': sub}.items() if v}}
CH = lambda pose, cap: {'type': 'remotion', 'component': 'Character', 'props': {'pose': pose, 'caption': cap}}
DOC = lambda header, lines, stamp=None: {'type': 'remotion', 'component': 'DocumentCard', 'props': {k: v for k, v in {'header': header, 'lines': lines, 'stamp': stamp}.items() if v}}
HEAD = lambda date, headline, kicker=None: {'type': 'remotion', 'component': 'Headline', 'props': {k: v for k, v in {'date': date, 'headline': headline, 'kicker': kicker}.items() if v}}
SIDE = lambda who, verdict, ok=None: {'who': who, 'verdict': verdict, 'ok': ok}
SPLIT = lambda a, b, q=None: {'type': 'remotion', 'component': 'SplitVerdict', 'props': {k: v for k, v in {'left': a, 'right': b, 'question': q}.items() if v}}
TL = lambda items, active=None: {'type': 'remotion', 'component': 'Timeline', 'props': {'items': [{'year': y, 'label': l} for y, l in items], **({'activeIndex': active} if active is not None else {})}}
STAT = lambda value, label, suffix='', prefix='': {'type': 'remotion', 'component': 'StatCounter', 'props': {'value': value, 'label': label, 'suffix': suffix, 'prefix': prefix}}
FACT = lambda name, facts: {'type': 'remotion', 'component': 'FactCard', 'props': {'name': name, 'facts': facts, 'portrait': None}}
CHECK = lambda title, items: {'type': 'remotion', 'component': 'Checklist', 'props': {'title': title, 'items': items}}

TIMELINE = [('آذار 98', 'إعدام'), ('تموز 98', 'النقض'), ('تشرين 98', '10 سنين'), ('أول الألفين', 'طلعت')]
ARCH = {'A1': ('real_interview_lawyer', 16546, 'آمر أبو هيف', 'المحامي الحقيقي · 2018'),
        'A2': ('real_interview_system', 22000, 'آمر أبو هيف', '«الإهمال الطبي الجسيم»')}

B = [  # (lines, visual) — a string instead of a list = archive beat (no narration)
 # c0 cold open
 (['c0-1'], HEAD('11 آذار 1998', 'محكمة جنايات الإسكندرية', 'الإسكندرية')),
 (['c0-2'], real('real_aida_closeup', title='عايدة نور الدين', sub='25 سنة وقتها', w=700)),
 (['c0-3'], DOC('قرار الاتهام', ['قتل مريض بالعناية المركزة', 'محاولة قتل 29 مريض'], 'متّهمة')),
 (['c0-4'], T('أقوى من أي شاهد… اعترافها هي', 'اعترافها')),
 (['c0-5'], ser('nadia_red_closeup_tears', title='الإعدام', sub='من المسلسل', w=1000)),
 (['c0-6', 'c0-7'], TL(TIMELINE, 3)),
 (['c0-8'], SPLIT(SIDE('بريئة؟', 'ما حدا أثبت', False), SIDE('مدانة', 'محكمتين دانوها', True))),
 (['c0-9'], real('real_lawyer_aida_18', title='محامي شاطر', sub='لقى ثغرة', w=1000)),
 (['c0-10'], ser('poster_title', w=560)),
 (['c0-11'], SPLIT(SIDE('المسلسل', 'دراما'), SIDE('الحقيقة', 'المحاكم والأوراق'), 'اليوم: الحقيقة')),
 (['c0-12'], T('القانون مش عادل. القانون… هو القانون', 'هو القانون')),
 (['c0-13'], {'type': 'remotion', 'component': 'Intro', 'props': {}}),
 # c1 the ideal nurse
 (['c1-1'], HEAD('1996', 'مستشفى الإسكندرية الجامعي', 'جراحة المخ والأعصاب')),
 (['c1-2'], ser('nadia_icu_window', title='العناية المركزة', sub='من المسلسل', w=980)),
 (['c1-3'], ser('nadia_ideal_nurse_award', title='الممرضة المثالية', sub='من المسلسل', w=980)),
 (['c1-4'], T('اللقب كان بالدور… كل سنة ممرضتين', 'بالدور', 'د. عادل عيسى')),
 (['c1-5', 'c1-6'], M('فجأة… بيوقف نفَسهم', 'النص التاني من 1996')),
 (['c1-7', 'c1-8'], CHECK('مريض صاحي بعد العملية', ['بياكل وبيشرب وبيحكي', 'جسمه كله بيرتخي', 'نفَسه بيوقف'])),
 (['c1-9'], FACT('بنت عمرها 12 سنة', ['نجت', 'حكت كل إشي'])),
 (['c1-10'], CHECK('شو حسّت', ['ضهرها بيسيب', 'ما بتقدر تفتح عيونها', 'ولا تتنفس ولا تنادي'])),
 (['c1-11'], M('كانت سامعة كل إشي', '«الحقوني بالدكتور»')),
 (['c1-12'], T('وبنفس الليلة… نفس الإبرة مرة تانية', 'مرة تانية')),
 (['c1-13'], FACT('د. عادل عيسى', ['رئيس وحدة · جراحة المخ والأعصاب', 'قدّم البلاغ', 'الشاهد الأول'])),
 (['c1-14'], DOC('ملف المريض', ['الدوا اللي مات فيه: مش موصوفله', 'المستشفى: ما صرفه'], 'مين جابه؟')),
 (['c1-15'], ser('nurse_drug_boxes', title='الشك', sub='من المسلسل', w=980)),
 (['c1-16', 'c1-17'], DOC('عبد القادر', ['جاي من حادث سيارة · صاحي ومنيح', 'الجثة الوحيدة اللي ما اندفنت', 'التحليل: الدوا بدمّه'], 'دليل')),
 (['c1-18'], T('دوا بيرخّي العضلات… وبيوقف التنفس', 'بيوقف التنفس', 'التحقيق')),
 (['c1-19'], ser('nurse_drug_boxes', w=1300, rot=-2)),
 (['c1-20'], ser('newspaper_ideal_nurse_accused', title='1997', sub='الإسكندرية', w=980)),
 (['c1-21'], M('شو ممكن يخلّي ممرضة… تأذي مرضاها؟')),
 (['c1-22'], TL([('2000', 'أوبرا عايدة'), ('2026', 'عنبر الموت')], 1)),
 (['c1-23'], ser('poster_clean', title='عنبر الموت', sub='شاهد · 12 حلقة', w=560)),
 (['c1-24'], SPLIT(SIDE('المسلسل', 'دراما'), SIDE('المحاكم', 'اللي صار فعلًا'))),
 # c2 the confession
 (['c2-1'], ser('interrogation_table', title='اعترفت', sub='من المسلسل', w=980)),
 (['c2-2'], DOC('أقوال التحقيق', ['مرخّي العضلات', 'جوّا أمبولات العلاج'], 'اعتراف')),
 (['c2-3'], M('«حسّيت إشي جوّاتي بيقلّي روحي عليه»', 'عن عبد القادر')),
 (['c2-4'], SPLIT(SIDE('26 حالة', 'بأدق التفاصيل'), SIDE('5 حالات', '«مش متذكّراهم»'))),
 (['c2-5'], ser('nurses_reading_paper', title='الرأي العام', sub='من المسلسل', w=980)),
 (['c2-6'], ser('nadia_and_doctor_she_loved', title='الدافع؟', sub='من المسلسل', w=980)),
 (['c2-7'], M('«حبيبي إجا»', 'شهادة زميلاتها')),
 (['c2-8'], real('real_aida_closeup', title='بتنكر', w=700)),
 (['c2-9'], HEAD('11 آذار 1998', 'الإعدام للممرضة', 'محكمة جنايات الإسكندرية')),
 (['c2-10'], ser('nadia_red_behind_bars', title='البدلة الحمرا', sub='من المسلسل', w=980)),
 (['c2-11', 'c2-12'], DOC('منظمة العفو الدولية · نداء عاجل', ['عايدة نور الدين · ممرضة · 25 سنة', '3 نسوان بس انحكموا بالإعدام من أول السنة'], 'عاجل')),
 (['c2-13'], CHECK('القصة خلصت؟', ['متّهمة', 'اعترفت', 'أخذت حكمها'])),
 (['c2-14'], ser('lawyer_papers_archive', title='بس…', sub='من المسلسل', w=980)),
 # c3 the lawyer
 (['c3-1'], real('real_lawyer_aida_14', title='آمر أبو هيف', sub='عضو مجلس شعب سابق', w=980)),
 (['c3-2'], ser('lawyer_papers_archive_2', title='الاعتراف نفسه', w=980)),
 (['c3-3', 'c3-4'], SPLIT(SIDE('محكمة الجنايات', 'مين قتل؟'), SIDE('محكمة النقض', 'المحاكمة مشيت صح؟'))),
 (['c3-5'], T('ما بدّه يثبت إنها بريئة… بدّه يثبت غلط بالطريق', 'غلط بالطريق')),
 (['c3-6'], M('بأي حالة كانت لما اعترفت؟')),
 (['c3-7', 'c3-8'], CHECK('الدوا اللي كانت ماخدته', ['بيهدّي الأعصاب', 'بس مخدّر', 'بيأثر على الوعي'])),
 (['c3-9', 'c3-10'], SPLIT(SIDE('تسوق سيارة؟', 'ممنوع', False), SIDE('تعترف بجريمة قتل؟', '…؟'), 'نفس الدوا')),
 'A1',
 (['c3-11'], real('real_lawyer_aida_22', title='«مش واعية»', w=980)),
 (['c3-12'], ser('lawyer_visits_prison', title='شهادات اتغيّرت', sub='من المسلسل', w=980)),
 (['c3-13'], DOC('رد الأطباء', ['الدوا مكتوب بملفها', 'الطبيبة النفسية: ما بيأثر على الوعي'])),
 (['c3-14'], SPLIT(SIDE('26 حالة', 'بتتذكّرهم'), SIDE('5 حالات', 'بتنساهم'), 'مش واعية؟')),
 (['c3-15', 'c3-16'], DOC('محكمة النقض · 9 تموز 1998', ['الاعتراف: تحت تأثير الأدوية', 'أخطاء بإجراءات المحاكمة', 'الحكم: إلغاء الإعدام'], 'نقض')),
 (['c3-17'], M('أقوى دليل… ورقة ما بتسوى إشي')),
 (['c3-18'], CH('friendly-waving-anime-avatar', 'اشترك بالقناة')),
 # c4 the new verdict
 (['c4-1', 'c4-2'], ser('court_nadia_officer_lawyer', title='محاكمة جديدة', sub='من المسلسل', w=980)),
 (['c4-3'], SPLIT(SIDE('المحاكمة الأولى', 'شهر جلسات'), SIDE('التانية', '5 دقايق'), 'حسب د. عادل')),
 (['c4-4'], DOC('الحكم الجديد', ['مش قتل', '«إعطاء مادة ضارة أفضت إلى الموت»', 'بدون نية قتل'])),
 (['c4-5', 'c4-6'], TL(TIMELINE, 2)),
 (['c4-7'], real('real_lawyer_aida_14', title='أول مقابلة', sub='وائل الإبراشي · 2018', w=1000)),
 (['c4-8'], M('حاسّة بالندم؟', '«لا طبعًا»')),
 (['c4-9', 'c4-10'], real('real_aida_closeup', title='«أنا بريئة»', w=700)),
 (['c4-11'], T('«لولا ربنا والأستاذ آمر… كان زمان اتعدمت»', 'الأستاذ آمر', 'عايدة · 2018')),
 (['c4-12'], FACT('د. حسام الدين يسري', ['إمه ماتت بالمستشفى', 'عملية بسيطة', 'غيبوبة… وماتت'])),
 (['c4-13'], T('«هاي مجرمة… باعترافها وبشهادة الشهود»', 'مجرمة', 'د. حسام · 2018')),
 (['c4-14'], SPLIT(SIDE('المحكمة الأولى', 'مدانة · إعدام', True), SIDE('المحكمة التانية', 'مدانة · 10 سنين', True), 'ولا محكمة قالت بريئة')),
 (['c4-15'], M('عايشة بالإسكندرية… بعيد عن الأضواء', 'اليوم · حوالي 50 سنة')),
 (['c4-16'], SPLIT(SIDE('المسلسل', 'أبوها تبرّى منها'), SIDE('المحامي', 'أهلها وقفوا معها'))),
 # c5 the law isn't fair
 (['c5-1'], T('القانون مش عادل… القانون هو القانون', 'هو القانون')),
 (['c5-2'], ser('dr_husam_and_hospital_manager', title='أهل الضحايا', sub='من المسلسل', w=980)),
 (['c5-3'], ser('lawyer_court_finger', title='شطارة محامي', sub='من المسلسل', w=980)),
 (['c5-4'], M('«سيدة المظلومات»', 'يافطات برا المحكمة')),
 (['c5-5'], SPLIT(SIDE('السؤال اللي ما انسأل', 'قتلت ولا لأ؟'), SIDE('السؤال اللي انسأل', 'الدليل سليم؟'))),
 (['c5-6', 'c5-7'], T('القانون ما بيحكم بالحقيقة… بيحكم بالدليل', 'بالدليل')),
 (['c5-8', 'c5-9'], CH('skeptical-mascot-points-with-notebook', 'رأيي')),
 (['c5-10'], ser('lawyer_court_desk', title='شغله يدافع', sub='من المسلسل', w=620)),
 (['c5-11'], M('وين كانت الرقابة؟', 'وين المنظومة كلها؟')),
 'A2',
 (['c5-12'], T('مش ممرضة وحدة… مستشفى كامل ما انتبه', 'مستشفى كامل')),
 (['c5-13', 'c5-14'], M('أي محكمة ممكن تغلط بطريقتين')),
 (['c5-15', 'c5-16'], SPLIT(SIDE('مذنب بيطلع', 'بتوجع… والحياة بتكمّل', None), SIDE('بريء بيتعدم', 'ما في إشي بيرجّعها', False))),
 (['c5-17', 'c5-18'], DOC('ويليام بلاكستون · ستينات القرن 18', ['أحسن يفلت عشرة مذنبين', 'ولا يتظلم بريء واحد'])),
 (['c5-19'], STAT(100, 'مذنب مقابل بريء واحد · فرانكلين')),
 (['c5-20', 'c5-21'], T('اعتراف من إنسانة مخدّرة؟ القانون لازم يرفضه', 'يرفضه')),
 (['c5-22', 'c5-23'], SPLIT(SIDE('أهل الضحايا', 'انظلموا', True), SIDE('المحكمة', 'رفضت تعدم على اعتراف مش سليم', True), 'مين كان صح؟')),
 # c6 what's in it for us
 (['c6-1'], CH('thoughtful-anime-avatar-in-black-hoodie', 'شو بنتعلّم؟')),
 (['c6-2'], T('الاعتراف مش دايمًا حقيقة', 'مش دايمًا')),
 (['c6-3'], STAT(25, 'من اللي طلعوا براءة بالـ DNA… كانوا معترفين', suffix='%')),
 (['c6-4'], CHECK('مين بيعترف غلط أكتر؟', ['الصغار بالعمر', 'اللي عندهم مشاكل نفسية', 'اللي بيتعرضوا لتحقيق قاسي'])),
 (['c6-5'], STAT(70, 'من الاعترافات الكاذبة: تحقيق فوق 6 ساعات', suffix='%')),
 (['c6-6'], T('المحكمة حكمت على الدليل… مش على كل الحقيقة', 'الدليل')),
 (['c6-7', 'c6-8'], T('لا تحكم على إنسان من ترند', 'ترند')),
 (['c6-9'], real('real_aida_closeup', title='آذار 1998', w=700)),
 (['c6-10', 'c6-11'], T('القانون ما وعدنا بالعدالة… وعدنا بالقانون', 'بالقانون')),
 (['c6-12'], CH('expressive-cartoon-avatar-explaining-with-open-hands', 'لو كنت القاضي؟')),
 (['c6-13', 'c6-14'], CH('friendly-waving-anime-avatar', 'اشترك بالقناة')),
]

m = json.loads(MAN.read_text())
old = {l['id']: l for s in m['scenes'] for l in s['lines']}
chap = {l['id']: s['chapter'] for s in m['scenes'] for l in s['lines']}
used = [x for b in B if not isinstance(b, str) for x in b[0]]
assert sorted(used) == sorted(old), (set(old) - set(used), set(used) - set(old))
assert len(used) == len(set(used))
prev_v = {s['id']: s for s in m['scenes']}
scenes = []
last_chap = None
for i, b in enumerate(B, 1):
    sid = f'B{i:02d}'
    if isinstance(b, str):
        n, ms, title, sub = ARCH[b]
        scenes.append({'id': sid, 'version': 1, 'status': 'storyboard', 'chapter': last_chap, 'lines': [],
                       'estSeconds': round(ms / 1000 + 0.6, 1), 'visual': archive(n, ms, title, sub), 'transition': 'fade', 'history': [], 'archive': b})
        continue
    lines, vis = b
    last_chap = chap[lines[0]]
    scenes.append({'id': sid, 'version': 1, 'status': 'storyboard', 'chapter': last_chap,
                   'lines': [old[x] for x in lines], 'estSeconds': round(sum(len(old[x]['text'].split()) for x in lines) / 2.3, 1),
                   'visual': vis, 'transition': 'fade', 'history': []})
m['scenes'] = scenes
m['introAfter'] = next(s['id'] for s in scenes if s['lines'] and s['lines'][0]['id'] == 'c0-12')
m['status'] = 'storyboard'
MAN.write_text(json.dumps(m, ensure_ascii=False, indent=2) + '\n')
c = collections.Counter(s['visual']['component'] for s in scenes)
print(len(scenes), 'beats', dict(c), 'film beats:', sum(1 for s in scenes if 'film' in s['visual']),
      'est', round(sum(s['estSeconds'] for s in scenes) / 60, 1), 'min')
