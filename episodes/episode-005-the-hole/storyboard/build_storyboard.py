"""Ep5 storyboard: groups script lines into beats and assigns visuals; writes manifest scenes + film.json.
Run: python episodes/episode-005-the-hole/storyboard/build_storyboard.py  (keeps audio/words already in the manifest)."""
import json, pathlib
EP = 'episode-005-the-hole'
ROOT = pathlib.Path(__file__).resolve().parents[3]
MAN = ROOT / 'episodes' / EP / 'manifest.json'
FILMDIR = f'episodes/{EP}/film'

# ---- film material (sources live in inbox/ep5 on Mahmoud's PC; tools/film_media.py builds them) ----
L, N = 'Ez0rXJfjnsc.mp4', 'RlfooqeZcdY.mp4'          # Latido trailer (clean) / Netflix trailer (bug top-right)
CLIPS = {  # name: (source, in, out, zoom, cropBottom)
 'wake':        (L, 5.8, 6.7, 1.08, 0),
 'lookdown':    (L, 9.5, 13.3, 1.08, .12),
 'shaft':       (L, 15.5, 16.3, 1.08, .12),
 'platform':    (L, 25.9, 26.8, 1.08, 0),
 'levelnum':    (N, 88.9, 89.8, 1.18, 0),
 'oldman_talk': (L, 19.1, 20.7, 1.08, .14),
 'oldman_eat':  (N, 39.9, 40.2, 1.18, 0),
 'miharu_ride': (L, 55.9, 56.8, 1.08, .14),
 'goreng_ask':  (N, 46.3, 47.2, 1.18, .2),
 'tied_top':    (N, 92.8, 94.0, 1.18, .12),
 'tied_gag':    (N, 90.4, 92.6, 1.18, .12),
 'giri_cell':   (L, 45.7, 46.7, 1.08, .22),
 'giri_ration': (N, 69.4, 70.35, 1.18, .2),
 'giri_face':   (N, 70.65, 71.05, 1.18, .25),
 'baharat_arms':(L, 52.4, 53.3, 1.08, .14),
 'sword':       (N, 81.6, 81.9, 1.18, 0),
 'fight':       (N, 82.7, 83.0, 1.18, 0),
 'baharat_yell':(N, 82.2, 82.4, 1.18, 0),
 'goreng_hard': (L, 92.8, 94.4, 1.08, 0),
 'deeper':      (L, 90.7, 91.7, 1.08, .14),
 'last_shaft':  (L, 110.9, 112.3, 1.08, .2),
 'cell_top':    (L, 37.8, 40.0, 1.08, 0),
 'cell48_top':  (L, 23.5, 25.6, 1.08, 0),
}
STILLS = {  # name: path under inbox/ep5
 'poster_cake': 'stills/tmdb_poster_cake.jpg', 'goreng': 'imdb/imdb_25_goreng_portrait.jpg', 'feast': 'imdb/imdb_44_feast_wide.jpg',
 'leftovers': 'imdb/imdb_38_leftovers_dark.jpg', 'book': 'imdb/imdb_39_don_quixote_book.jpg', 'oldman_knife': 'imdb/imdb_26_trimagasi_knife_book.jpg',
 'oldman_grin': 'imdb/imdb_35_trimagasi_knife_grin.jpg', 'miharu_top': 'imdb/imdb_23_miharu_platform_topdown.jpg', 'miharu': 'imdb/imdb_18_miharu_attack.jpg',
 'miharu_ride': 'imdb/imdb_17_miharu_on_platform.jpg', 'platform_clean': 'stills/tmdb_platform_clean.jpg', 'hallucination': 'imdb/imdb_14_goreng_hallucination.jpg',
 'giri_desk': 'imdb/imdb_24_imoguiri_admin_interview.jpg', 'level202': 'imdb/imdb_43_level_202.jpg', 'goreng_baharat': 'imdb/imdb_12_goreng_baharat.jpg',
 'baharat_rope': 'imdb/imdb_13_baharat_rope.jpg', 'armed': 'imdb/imdb_10_baharat_sword_descent.jpg', 'wiseman': 'imdb/imdb_29_wiseman_goreng.jpg',
 'chef_pc': 'imdb/imdb_27_chef_pannacotta.jpg', 'kitchen': 'stills/tmdb_admin_kitchen.jpg', 'staff': 'imdb/imdb_16_admin_staff_lineup.jpg',
 'goreng_armed': 'imdb/imdb_48_goreng_armed.jpg', 'girl_wide': 'imdb/imdb_09_girl_hiding.jpg', 'pc_blood': 'imdb/imdb_47_pannacotta_blood.jpg',
 'shaft_down': 'imdb/imdb_40_hole_shaft_down.jpg', 'level0': 'imdb/imdb_42_level_0.jpg', 'goreng_face': 'imdb/imdb_33_goreng_face.jpg',
}

def clip(n, **k):
    c = CLIPS[n]; ms = int((c[2] - c[1]) * 1000)
    return {'type': 'remotion', 'component': 'FilmClip', 'film': n, 'props': {'src': f'{FILMDIR}/{n}.mp4', 'clipMs': ms, 'zoom': c[3], 'cropBottom': c[4], **k}}
def still(n, **k):
    return {'type': 'remotion', 'component': 'VoxScene', 'film': n, 'props': {'src': f'{FILMDIR}/{n}.jpg', 'w': 1150 if 'title' in k else 1350, 'credit': 'The Platform (2019)', **k}}
def card(n, ar, orig):  # character card
    return still(n, title=ar, sub=orig, subLatin=True, w=1100, rot=2)
T = lambda line, hi=None, kicker=None: {'type': 'remotion', 'component': 'TitleCard', 'props': {k: v for k, v in {'line': line, 'highlight': hi, 'kicker': kicker}.items() if v}}
M = lambda text, sub=None: {'type': 'remotion', 'component': 'MoodScene', 'props': {k: v for k, v in {'text': text, 'sub': sub}.items() if v}}
CH = lambda pose, cap: {'type': 'remotion', 'component': 'Character', 'props': {'pose': pose, 'caption': cap}}
def _side(d):
    who, _, ver = d['label'].partition(' · ')
    return {'who': who, 'verdict': ver, 'ok': d['ok']}
SPLIT = lambda a, b, q: {'type': 'remotion', 'component': 'SplitVerdict', 'props': {'left': _side(a), 'right': _side(b), 'question': q}}
RUN = lambda run, step: {'type': 'remotion', 'component': 'BoardRun', 'props': {'run': run, 'step': step}, 'todo': 'ep5 board run to build'}
LESSON = lambda n, text: T(text, kicker=f'العبرة {n}')

B = [  # (lines, visual)
 (['c0-1'], {'type': 'remotion', 'component': 'Headline', 'props': {'date': '1971', 'kicker': 'جامعة ستانفورد', 'headline': 'سجن… بقبو قسم علم النفس'}}),
 (['c0-2'], {'type': 'remotion', 'component': 'FactCard', 'props': {'name': 'فيليب زيمباردو', 'facts': ['عالم نفس', 'بنى سجن مزيّف', '1971'], 'portrait': None}}),
 (['c0-3'], SPLIT({'label': 'سجّانين · القوّة بإيدهم', 'ok': None}, {'label': 'مساجين · صاروا أرقام', 'ok': None}, 'بالقرعة')),
 (['c0-4', 'c0-5'], M('صاروا أرقام', 'لبس رسمي · نظارات سودا')),
 (['c0-6'], T('خلال أيام… صار إشي ما حدا توقّعه', 'ما حدا توقّعه')),
 (['c0-7'], {'type': 'remotion', 'component': 'Timeline', 'props': {'items': [{'year': 'يوم 1', 'label': 'بدأت'}, {'year': 'يوم 6', 'label': 'وقفوها'}, {'year': 'يوم 14', 'label': 'كان المفروض'}], 'activeIndex': 1}}),
 (['c0-8'], T('حطّ إنسان طيب بمكان سيء… بيصير سيء', 'سيء')),
 (['c0-9', 'c0-10'], {'type': 'remotion', 'component': 'DocumentCard', 'props': {'header': 'التسجيلات الأصلية · 2018', 'lines': ['مدير السجن المزيّف', 'بيقنع سجّان هادي', 'لازم تكون «قاسي»'], 'stamp': 'مسرّب'}}),
 (['c0-11', 'c0-12'], T('كان في حدا فوق… عم يقلهم شو يعملوا', 'فوق')),
 (['c0-13'], SPLIT({'label': 'السجّان · هو اللي قسي', 'ok': None}, {'label': 'النظام · هو اللي حطّه هون', 'ok': None}, 'مين الغلطان؟')),
 (['c0-14'], T('الإنسان شرير بطبعه؟ ولا النظام بيصنعه؟', 'النظام')),
 (['c0-15'], still('poster_cake', title='فيلم إسباني', sub='El Hoyo · 2019', subLatin=True, w=520)),
 (['c0-16'], {'type': 'remotion', 'component': 'Intro', 'props': {}}),
 # ch1
 (['c1-1'], still('poster_cake', title='الحفرة', sub='The Platform', subLatin=True, w=520)),
 (['c1-2'], clip('wake')),
 (['c1-3'], clip('lookdown')),
 (['c1-4', 'c1-5'], clip('platform')),
 (['c1-6'], RUN('ep5_rules', 0)),
 (['c1-7'], clip('levelnum')),
 (['c1-8'], card('goreng', 'غورينغ', 'Goreng')),
 (['c1-9'], still('book', title='كتاب', sub='Don Quixote', subLatin=True)),
 (['c1-10'], card('oldman_knife', 'الختيار', 'Trimagasi')),
 (['c1-11'], LESSON('١', 'كل واحد اختار حسب نظرته للعالم')),
 (['c1-12', 'c1-13'], SPLIT({'label': 'كتاب · العالم طبيعي', 'ok': True}, {'label': 'سكين · العالم شر', 'ok': False}, 'شو جبت معك؟')),
 (['c1-14'], T('الكتاب = الطيبة… السكين = الحياة القاسية', 'الكتاب')),
 (['c1-15'], clip('oldman_talk')),
 (['c1-16'], still('oldman_grin', title='الطابق ١٣٢', w=1000)),
 (['c1-17', 'c1-18'], clip('goreng_ask')),
 (['c1-19'], T('ما بعرف الشهر الجاي وين رح أكون', 'الشهر الجاي')),
 (['c1-20'], still('leftovers')),
 (['c1-21'], clip('oldman_eat')),
 (['c1-22', 'c1-23'], LESSON('٢', 'المجتمع لما يجوع… بيبطّل يهتم ببعضه')),
 (['c1-24', 'c1-25'], card('miharu_top', 'ميهارو', 'Miharu')),
 # ch2
 (['c2-1', 'c2-2'], clip('tied_top')),
 (['c2-3'], clip('tied_gag')),
 (['c2-4'], still('oldman_knife', title='نفّذ شرّه', w=1000)),
 (['c2-5'], still('miharu')),
 (['c2-6'], M('الليلة هاي…', 'الطابق ١٧١')),
 (['c2-7'], still('hallucination')),
 (['c2-8', 'c2-9'], SPLIT({'label': 'غورينغ أول شهر · دخل ومعه كتاب', 'ok': True}, {'label': 'غورينغ بعد ١٧١ · صار صاحب السكين', 'ok': False}, 'نفس الشخص؟')),
 (['c2-10'], T('طيب بطبعه؟ ولا عمره ما انحط بموقف صعب؟', 'بطبعه')),
 # ch3
 (['c3-1'], clip('giri_cell', title='غيري', sub='Imoguiri')),
 (['c3-2'], still('giri_desk', title='كانت بالإدارة', w=1050)),
 (['c3-3', 'c3-4'], M('رح تموت بكل الأحوال', 'فقرّرت تعمل إشي طيب')),
 (['c3-5', 'c3-6'], clip('giri_face')),
 (['c3-7'], clip('giri_ration')),
 (['c3-8'], T('بيضحكوا… وبيشتموها', 'بيشتموها')),
 (['c3-9'], still('miharu_ride', title='ما في ولاد؟', w=1050)),
 (['c3-10', 'c3-11'], still('level202')),
 (['c3-12', 'c3-13'], {'type': 'remotion', 'component': 'VoxScene', 'film': 'staff', 'props': {'src': f'{FILMDIR}/staff.jpg', 'w': 1150, 'title': 'العبرة ٣', 'sub': 'الطبقية', 'credit': 'The Platform (2019)'}}),
 (['c3-14'], CH('friendly-waving-anime-avatar', 'اشترك بالقناة')),
 # ch4
 (['c4-1'], clip('baharat_arms', title='بهارات', sub='Baharat')),
 (['c4-2', 'c4-3'], still('baharat_rope', title='بدّه يطلع لفوق', w=1050)),
 (['c4-4', 'c4-5'], LESSON('٤', 'الطبقة اللي فوق… ممكن ما تستقبلك', )),
 (['c4-6'], still('goreng_baharat')),
 (['c4-7', 'c4-8'], RUN('ep5_plan', 0)),
 (['c4-9', 'c4-10'], RUN('ep5_plan', 1)),
 (['c4-11'], still('wiseman')),
 (['c4-12', 'c4-13'], still('chef_pc', title='الرسالة', sub='Panna cotta', subLatin=True, w=1000)),
 (['c4-14'], clip('fight')),
 (['c4-15'], still('miharu_ride')),
 (['c4-16', 'c4-17'], card('miharu', 'الأمل', 'Miharu')),
 (['c4-18'], clip('sword')),
 (['c4-19'], still('goreng_armed', title='صار السجّان', w=1050)),
 (['c4-20'], SPLIT({'label': 'طلاب ستانفورد · صاروا قساة', 'ok': None}, {'label': 'غورينغ · صار السجّان', 'ok': None}, 'نفس القصة')),
 (['c4-21', 'c4-22'], T('الإنسان شرير بطبعه… ولا النظام بيصنعه؟', 'النظام')),
 # ch5
 (['c5-1', 'c5-2'], clip('deeper')),
 (['c5-3'], still('girl_wide')),
 (['c5-4'], T('اللي قالوا إنها مش موجودة… موجودة', 'موجودة')),
 (['c5-5', 'c5-6'], still('pc_blood', title='الرسالة؟', sub='ولا البنت؟', w=900)),
 (['c5-7'], M('بيطعموها ياه')),
 (['c5-8', 'c5-9'], M('البنت هي الرسالة', 'حلم')),
 (['c5-10'], still('shaft_down')),
 (['c5-11', 'c5-12'], still('oldman_grin', title='الرسالة', sub='ما بتحتاج حدا يحملها', w=950)),
 (['c5-13', 'c5-14'], clip('last_shaft')),
 # ch6
 (['c6-1', 'c6-2'], T('وصلت البنت؟ تغيّر إشي؟', 'تغيّر')),
 (['c6-3', 'c6-4'], {'type': 'remotion', 'component': 'DocumentCard', 'props': {'header': 'المخرج', 'lines': ['ما غيّر رأي حدا', 'نقد لأكتر من فكرة ونظام'], 'stamp': None}}),
 (['c6-5'], SPLIT({'label': 'الكلام · فشل', 'ok': False}, {'label': 'القوّة · صار سجّان', 'ok': False}, 'جرّب الاتنين')),
 (['c6-6', 'c6-7'], clip('cell_top')),
 (['c6-8'], clip('cell48_top', title='الطابق ٤٨')),
 (['c6-9'], CH('expressive-cartoon-avatar-explaining-with-open-hands', 'احكيلي بالتعليقات')),
 (['c6-10', 'c6-11'], CH('friendly-waving-anime-avatar', 'اشترك بالقناة')),
]

m = json.loads(MAN.read_text())
old = {l['id']: l for s in m['scenes'] for l in s['lines']}
chap = {l['id']: s['chapter'] for s in m['scenes'] for l in s['lines']}
used = [x for b in B for x in b[0]]
assert sorted(used) == sorted(old), (set(old) - set(used), set(used) - set(old))
assert len(used) == len(set(used))
scenes = []
for i, (lines, vis) in enumerate(B, 1):
    vis = {k: v for k, v in vis.items()}
    if vis.get('props', {}).get('stamp', 1) is None: vis['props'].pop('stamp')
    scenes.append({'id': f'B{i:02d}', 'version': 1, 'status': 'storyboard', 'chapter': chap[lines[0]],
                   'lines': [old[x] for x in lines], 'estSeconds': round(sum(len(old[x]['text'].split()) for x in lines) / 2.3, 1),
                   'visual': vis, 'transition': 'fade', 'history': []})
m['scenes'] = scenes
m['introAfter'] = next(s['id'] for s in scenes if s['lines'][0]['id'] == 'c0-15')
m['status'] = 'storyboard'
MAN.write_text(json.dumps(m, ensure_ascii=False, indent=2))
film = {'sources': {'L': L, 'N': N, 'dir': 'inbox/ep5'}, 'out': f'public/{FILMDIR}',
        'clips': {k: {'src': v[0], 'in': v[1], 'out': v[2]} for k, v in CLIPS.items()}, 'stills': STILLS}
(ROOT / 'episodes' / EP / 'film.json').write_text(json.dumps(film, ensure_ascii=False, indent=1))
import collections
c = collections.Counter(s['visual']['component'] for s in scenes)
print(len(scenes), 'beats', dict(c), 'film beats:', sum(1 for s in scenes if 'film' in s['visual']))
