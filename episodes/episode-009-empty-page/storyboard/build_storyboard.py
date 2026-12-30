"""Ep9 storyboard. Run: python episodes/episode-009-empty-page/storyboard/build_storyboard.py  (keeps audio and word timings).
Done: hook + chapter 1 + every desk beat. The rest is a plain page card until the film clips are in inbox/ep9."""
import json, pathlib, collections
EP = 'episode-009-empty-page'
MAN = pathlib.Path(__file__).resolve().parents[3] / 'episodes' / EP / 'manifest.json'
R = lambda c, **p: {'type': 'remotion', 'component': c, 'props': {k: v for k, v in p.items() if v is not None}}
P = lambda line, hi=None, sub=None: R('PageCard', line=line, highlight=hi, sub=sub)
D = lambda states, line=None, hi=None, frm=None, **k: R('Ep9Desk', states=[s if isinstance(s, list) else [s] for s in ([states] if isinstance(states, str) else states)], line=line, highlight=hi, **{'from': frm}, **k)
import film_cuts as FC
AR = lambda n: round(1920 / 798, 3) if n[0] == 'w' else None
def FM(*shots, title=None, when=None, full=None):
    """film shots dropped in the notebook. shot = name, or (name, spoken word that brings it[, nth])"""
    out = []
    for s in shots:
        n, at, k = (s, None, None) if isinstance(s, str) else (*s, None)[:3]
        if n in FC.STILLS: out.append(dict(src=f'{FC.OUT}/{n}.jpg', ms=4000, ar=0.75, at=at)); continue
        a, b = FC.CUTS[n][1:]
        out.append({x: y for x, y in dict(src=f'{FC.OUT}/{n}.mp4', ms=round((min(b, a + 4) - a) * 1000), ar=AR(n), at=at, n=k).items() if y is not None})
    c = {'w': 'The Secret Life of Walter Mitty (2013)', 'g': 'Groundhog Day (1993)'}.get((shots[0] if isinstance(shots[0], str) else shots[0][0])[0], 'Up (2009)')
    return R('Ep9Film', shots=out, title=title, when=when, full=full, credit=c)
SUB = R('Character', pose='friendly-waving-anime-avatar', caption='اشترك بالقناة')
B = {
 ('c0-1', 'c0-2', 'c0-3', 'c0-4', 'c0-5'): R('Ep9Hook'),
 ('c0-6',): P('ليش ما رح تحقق أحلامك بالسنة الجديدة؟', 'ليش'),
 ('c0-7',): FM('w_wait', ('u_old', 'أجل'), ('g_big', 'علق'), ('g_window', 'الوحيد')),
 ('c0-8',): R('Intro'),
 ('c1-1', 'c1-2'): R('Ep9Gym'), ('c1-3', 'c1-4'): R('Ep9Visits'), ('c1-5', 'c1-6', 'c1-7'): R('Ep9Swipe'), ('c1-8', 'c1-9'): R('Ep9Fork'),
 ('c1-10',): D('s0658', 'اليوم، عالسبعة بالزبط', 'بالزبط', 'اليوم'),
 ('c1-11',): D(['s0658', ['s0704', 'سبعة']], focus=[['تلفونه', 1330, 780, 1.75], ['رفع', 1560, 610, 1.6]]),
 ('c1-12',): D('s0704', 'خلص، راحت. ببلّش عالتمانية', 'عالتمانية', 'خلص'),
 ('c1-13',): D('s0704', focus=[['الكتاب', 220, 560, 1.75], ['الطاولة', 1420, 740, 1.55], ['والتلفون', 1330, 800, 2.3]]),
 ('c1-14',): D('s0704', 'جهّز الموعد… وما جهّز حاله', 'حاله'),
 ('c1-15',): R('Ep9Excuses'), ('c1-16',): R('Ep9Notes'),
 ('c1-17',): R('Ep9First'),
 ('c1-18', 'c1-19'): R('Ep9Axe'), ('c1-20',): P('واحد واحد؟ ناس اختاروه', 'اختاروه'), ('c1-21',): P('البداية الجديدة بتعطيك دفشة', 'دفشة'),
 ('c1-22', 'c1-23'): R('Ep9Stay'), ('c1-24',): P('الدفشة إشي… والمشي إشي تاني', 'والمشي'),
 ('c1-25',): D('s0800', 'أول إشي… يرتّب الغرفة. كلها', 'كلها', 'لازم'), ('c1-26',): P('بطل بكل معنى الكلمة', 'بطل', 'بس براسه'),
 ('c2-1',): FM('w_office', ('w_covers', 'الحياة'), title='والتر', when='والتر'), ('c2-2',): FM('w_desk', ('w_neg', 'شغله'), ('w_sean', 'مغامراتهم')),
 ('c2-3',): FM('w_look', ('w_peek', 'قادر'), ('w_site', 'فتح'), ('w_type', 'وفي')), ('c2-4',): R('Ep9Form'),
 ('c2-5',): FM('w_wait', ('w_jump', 'نط'), ('w_boom', 'تنفجر'), ('w_dog', 'كلب')), ('c2-6',): FM('w_dazed', ('w_train', 'القطار'), ('w_alone', 'واقف')),
 ('c2-7', 'c2-8', 'c2-9'): R('Ep9Boy'), ('c2-10',): P('إذا الحلم حلو… ليش ما بيحرّكنا؟', 'بيحرّكنا'),
 ('c2-18',): FM('w_think', ('w_heli', 'هليكوبتر'), ('w_see', 'وعقله')), ('c2-19',): FM('w_cheryl', ('w_run', 'هالمرة'), ('w_run2', 'ركض'), ('w_in', 'ونط')),
 ('c2-20',): FM('w_jump', ('w_run2', 'الفرق'), title='رجليه تحرّكت', when='رجليه'), ('c2-21',): FM('w_fall', ('w_sk1', 'شارع'), ('w_sk2', 'زي')),
 ('c2-11', 'c2-12'): R('Ep9Fantasy'), ('c2-14', 'c2-15'): R('Ep9Battery'), ('c2-16',): R('Ep9Project'), ('c2-17',): R('Ep9Obstacle'),
 ('c3-3', 'c3-4', 'c3-5'): R('Ep9Stranger'), ('c3-6',): R('Ep9Tomorrow'), ('c4-1',): FM('u_carl', ('u_house', 'فوق'), title='كارل', when='كارل'), ('c4-2',): FM('u_pair', ('u_book', 'اخدك'), ('u_mural', 'الشلال')),
 ('c4-3',): FM('u_mail', ('u_jar', 'يحطوا'), ('u_coins', 'زيادة')), ('c4-4',): FM('u_tyre', ('u_sad', 'كسروا')), ('c4-5',): FM('u_coins2', ('u_leg', 'انكسرت'), ('u_tree', 'شجرة')),
 ('c4-6',): FM('u_smash', ('u_ok', 'كل'), title='إشي مستعجل أكتر', when='مستعجل'), ('c4-7',): P('مش كل واحد ما حقق حلمه… قصّر', 'قصّر'), ('c4-8',): R('Ep9Jars'), ('c4-9',): FM('u_smash', ('u_sad', 'احكيله')),
 ('c4-10', 'c4-11'): R('Ep9Queue'), ('c4-12',): FM('u_old', ('u_travel', 'اشترى'), ('u_basket', 'وخباها')), ('c4-13',): FM('u_hill', ('u_hill2', 'ايلي'), full=True), ('c4-14',): FM('u_bed', full=True),
 ('c4-15',): P('«بعدين» ما إلها تاريخ', '«بعدين»'), ('c4-16',): FM('b_chair', full=True), ('c4-17',): FM('u_adv', ('b_stuff', 'صفحة'), ('b_think', 'يفتحها')), ('c4-18',): P('وشو بيصير لإنسان ما عنده «بعدين»؟', '«بعدين»؟'),
 ('c5-2',): FM('g_report', title='فِل', when='فل'), ('c5-4',): FM('g_big', ('g_wake', 'الأغنية')), ('c5-7',): FM('g_bed', ('g_smash', 'ويئس'), ('g_wake', 'صبح')), ('c5-21',): FM('g_window'),
 ('c8-6',): FM('f_house', ('f_falls', 'الشلال'), ('b_carl', 'وقعد')), ('c8-7',): FM('b_chair2', full=True), ('c8-8',): FM('b_open', ('b_think', 'مفكرها'), ('b_stuff', 'مكتوب')),
 ('c8-9',): FM('b_turn', ('b_p1', 'صورهم'), ('b_p2', 'يوم'), ('b_p3', 'كبروا'), ('b_p4', 'قاعدين')), ('c8-10',): FM('b_note', ('b_smile', 'هسا'), full=True),
 ('c5-1',): R('Ep9NoDate'), ('c5-5',): R('Ep9Feb'),
 ('c6-6', 'c6-7'): R('Ep9HalfHour'), ('c6-10', 'c6-11', 'c6-12'): R('Ep9Huang'), ('c6-13', 'c6-14'): R('Ep9Chang'), ('c6-15', 'c6-16'): R('Ep9Sanders'), ('c6-17',): R('Ep9Average'),
 ('c6-22',): R('Ep9Hadith'), ('c6-23',): R('Ep9Few'),
 ('c7-2', 'c7-3', 'c7-4', 'c7-5'): R('Ep9Plan'), ('c7-7', 'c7-8', 'c7-9'): R('Ep9Days'), ('c7-13', 'c7-14'): R('Ep9Sentence'),
 ('c2-13',): P('الدراسة صغيرة: علاقة، مش سبب أكيد', 'علاقة'), ('c2-23',): P('مين هاد اللي مستنيه بكرا؟', 'مين'), ('c3-1',): P('مين بالزبط اللي رح يشتغل بكرا؟', 'مين'), ('c3-2',): P('دماغك عنده رأي تاني', 'دماغك'),
 ('c3-7',): R('Ep9Buy'), ('c3-8',): P('إحنا مش بنكذب… إحنا مصدّقين', 'مصدّقين'), ('c3-10',): SUB, ('c8-13',): SUB,
 ('c5-3',): FM('g_report2', ('g_559', 'ونام')), ('c5-6',): R('Ep9Free'), ('c5-8', 'c5-9'): R('Ep9Bar'), ('c5-10', 'c5-11'): R('Ep9Replay'), ('c5-12', 'c5-13'): R('Ep9Clocks'),
 ('c5-14',): FM('g_559', ('g_play', 'فراح')), ('c5-15',): FM('g_hands'), ('c5-16',): FM('g_teacher', ('g_phil', 'متأكد')), ('c5-17',): FM('g_pan', full=True), ('c5-18',): R('Ep9Skills'), ('c5-19', 'c5-20'): R('Ep9Hands'),
 ('c5-22',): P('التاريخ ما تغيّر… هو اللي تغيّر', 'هو'), ('c5-24',): D(['s1200', ['s0658', 'بيعيد']], 'نفس اليوم… بدون بيانو', 'بيانو', 'يوم'),
 ('c6-1',): P('طيب خذ واحد من عنا', 'عنا'), ('c6-2', 'c6-3'): R('Ep9Mahfouz'), ('c6-4', 'c6-5'): R('Ep9Hand'), ('c6-8',): D('s0704', 'شهر كامل… عشان أربع دقايق', 'أربع', 'شهر'), ('c6-9',): P('يا محمود، راحت عليّ', 'راحت'),
 ('c6-18', 'c6-19'): R('Ep9Honest'), ('c6-20',): R('Ep9Today'), ('c6-21',): FM('u_ok', ('u_hill2', 'وفي'), full=True),
 ('c7-6',): D('s0704', 'وإذا ضاع يوم؟', 'ضاع', 'وإذا'), ('c7-10',): R('Ep9Word'), ('c7-11',): D('s1200', 'فرصة تانية', 'تانية', 'فرصة'), ('c7-15',): D('ready', 'مكان. كتاب مفتوح. أول خطوة', 'أول', 'مكان'), ('c7-16',): P('جهّز أول دقيقتين', 'دقيقتين'),
 ('c8-1',): P('نسكّر الصفحات اللي فتحناها', 'نسكّر'), ('c8-2',): FM('w_valley', ('w_two', 'يدور'), ('w_photog', 'يستنى'), ('w_after', 'حيوان')), ('c8-3',): FM('w_cat', ('w_smile', 'والمصور'), ('w_cat2', 'أحيانا')),
 ('c8-4',): FM('w_kiosk', ('w_life', 'غلاف'), ('w_covers3', 'ناطط'), ('w_life_cover', 'قاعد')), ('c8-5',): R('Ep9Feb3'),
 ('c8-11',): P('وفي أحلام إحنا عايشينها، وما انتبهنا', 'عايشينها،'), ('c8-12',): P('شو الإشي اللي بتحكي عنه «بعدين»؟', '«بعدين»؟', 'اكتبلي ياه بالتعليقات'),
 ('c2-22',): D('s0900', 'أحسن موسيقى للتركيز', 'للتركيز', 'أحسن'), ('c3-9',): D('s1000', 'حضره كله. وتعب', 'وتعب', 'حضره'),
 ('c5-23',): D('s1200', 'بكرا، عالسبعة', 'بكرا', 'بكرا', write='بكرا', focus=[['فتح', 1080, 700, 1.25]]), ('c7-1',): D('s0704', 'شو كان ناقصه؟', 'ناقصه'),
 ('c7-12',): D('ready', focus=[['الكتاب', 660, 800, 1.6], ['والتلفون', 960, 540, 1.06]]), ('c8-14', 'c8-15', 'c8-16'): D(['next0', ['next', 'وأربع']], 'سبعة وأربع دقايق', 'دقايق', 'وأربع'), ('c8-17', 'c8-18'): D(['next', ['next5', 'قعد']], write='وكتب', focus=[['وكتب', 1230, 800, 1.7]]),
}
m = json.loads(MAN.read_text(encoding='utf-8')); old = {l['id']: l for s in m['scenes'] for l in s['lines']}; chap = {l['id']: s['chapter'] for s in m['scenes'] for l in s['lines']}
for l in old.values():   # voice spellings -> script spelling
    tok = l['text'].split()
    if l.get('words') and len(tok) == len(l['words']):
        for w, x in zip(l['words'], tok): w['text'] = x
first = {k[0]: k for k in B}; ids = list(old); beats = []; i = 0
while i < len(ids):
    k = first.get(ids[i])
    if k: assert tuple(ids[i:i + len(k)]) == k, k; beats.append((k, B[k])); i += len(k)
    else: t = old[ids[i]]['text']; beats.append(((ids[i],), {**P(t.split('.')[0][:60]), 'plan': 'film clip or graphic, still to build'})); i += 1
m['scenes'] = [{'id': f'B{n:02d}', 'version': 1, 'status': 'storyboard', 'chapter': chap[ls[0]], 'lines': [old[x] for x in ls], 'estSeconds': round(sum(len(old[x]['text'].split()) for x in ls) / 2.3, 1), 'visual': v, 'transition': 'fade', 'history': []} for n, (ls, v) in enumerate(beats, 1)]
beat = {l['id']: s['id'] for s in m['scenes'] for l in s['lines']}; m['introAfter'] = beat['c0-7']; m['status'] = 'storyboard'; m['kinetic'] = True
MAN.write_text(json.dumps(m, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(len(m['scenes']), 'beats', dict(collections.Counter(s['visual']['component'] for s in m['scenes'])), '| to build:', sum('plan' in s['visual'] for s in m['scenes']))
