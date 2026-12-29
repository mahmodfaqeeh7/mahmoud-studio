"""Ep8 storyboard «الأب». Run: python episodes/episode-008-the-father/storyboard/build_storyboard.py  (keeps audio and word timings).
The room states are a game: 1,1 | 2,2,2 | 3,3 | 4 must stay in this order, c4-2 names the changes. c5-5 and c5-7 share one visual on purpose."""
import json, pathlib, collections, sys
EP = 'episode-008-the-father'
ROOT = pathlib.Path(__file__).resolve().parents[3]
MAN = ROOT / 'episodes' / EP / 'manifest.json'
FD = f'episodes/{EP}/film'
CREDIT = 'The Father · Florian Zeller (2020)'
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
VERSE = 'وَقَضَىٰ رَبُّكَ أَلَّا تَعْبُدُوا إِلَّا إِيَّاهُ وَبِالْوَالِدَيْنِ إِحْسَانًا ۚ إِمَّا يَبْلُغَنَّ عِندَكَ الْكِبَرَ أَحَدُهُمَا أَوْ كِلَاهُمَا فَلَا تَقُل لَّهُمَا أُفٍّ وَلَا تَنْهَرْهُمَا وَقُل لَّهُمَا قَوْلًا كَرِيمًا'

ROOM = lambda state, line, hi=None, sub=None: R('RoomCard', state=state, line=line, highlight=hi, sub=sub)
have_clip = lambda n: (ROOT / 'public' / REELS[n][0]['src']).exists()
def pair(a, ta, b, tb, mark, fallback):
    """two shots side by side; text fallback when the clips aren't on this machine"""
    return R('ClipPair', a={'src': REELS[a][0]['src'], 't': ta}, b={'src': REELS[b][0]['src'], 't': tb}, mark=mark, credit=CREDIT) if have_clip(a) and have_clip(b) else fallback
def full(n, fallback): return R('FilmFull', src=REELS[n][0]['src'], ms=REELS[n][0]['ms'], credit=CREDIT) if have_clip(n) else fallback
def F(n, title=None, sub=None):
    v = film(n, n, title, sub)
    if v['component'] == 'FilmReel': v['props']['big'] = True
    return v
STAT = lambda n, label, sub=None: {**R('StatCounter', value=n, label=label), 'source': sub}

def FF(n):
    v = F(n)
    if v['component'] == 'FilmReel': v['props']['full'] = True
    return v
B = [
 # c0 hook: a stranger in his living room (first 10 s = the film itself)
 (['c0-1'], FF('hook_man')), (['c0-2'], FF('hook_mine')), (['c0-3'], FF('hook_anne')),   # full frame: the film from frame 1, no paper
 (['c0-4'], T('في إشي أخطر بكتير', 'أخطر')),
 (['c0-5'], F('anthony', 'الأب', 'The Father')),
 (['c0-6'], R('Ep8Focus')), (['c0-7'], R('Intro')),
 # c1 the watch · room 1
 (['c1-1'], F('anne_in', 'آن', 'بنته')), (['c1-2'], F('trap', 'مصيدة', 'للممرضة')),
 (['c1-3'], F('cupboard', 'خزانة الحمّام', 'المخبأ السري')), (['c1-4'], F('watch_back', 'ولا كأنه', 'صار إشي')),
 (['c1-5'], R('Ep8Watch')), (['c1-6'], F('paris', 'باريس', 'خبر من آن')), (['c1-7'], F('and_me', 'وأنا؟')),
 (['c1-8'], ROOM(1, 'احفظ هالكلمة: باريس', 'باريس')),
 # c2 another face · room 1 -> 2
 (['c2-1'], ROOM(1, 'مين فينا الضيف؟', 'الضيف')), (['c2-2'], F('who', 'بابا؟', 'مين هاي؟')),
 (['c2-3'], pair('p_anne', 'آن', 'p_other', 'كمان آن؟', '≠', T('ممثلة تانية بالكامل', 'تانية'))),
 (['c2-4'], F('husband', 'أي جوز؟', 'مطلّقة')), (['c2-5'], F('empty', 'فاضي')),
 (['c2-6'], ROOM(2, 'أي جاجة؟', 'جاجة؟')), (['c2-7'], ROOM(2, 'الكل بيطلّع فيك', None, 'كأنه المشكلة عندك إنت')),
 (['c2-8'], F('suspicious', 'عم يلعبوا عليّي', 'وبدهم الشقة')), (['c2-9'], ROOM(2, 'صار يشك بالكل', 'بالكل')),
 # c3 the engineer who danced · room 3 -> 4
 (['c3-1'], F('laura', 'لورا', 'الممرضة الجديدة')), (['c3-2'], F('dance', 'رقّاص؟')),
 (['c3-3'], ROOM(3, 'بابا، إنت كنت مهندس', 'مهندس')), (['c3-4'], F('like_lucy', 'لوسي', 'بنته التانية')),
 (['c3-5'], ROOM(3, 'لوسي رسمت اللوحة', 'لوسي', 'وما حدا بيحكيله وينها')),
 (['c3-6'], F('turn', 'وجهه قلب')), (['c3-7'], F('anne_tears')), (['c3-8'], ROOM(4, 'زلمة قاسي؟ ولا زلمة خايف؟', 'خايف؟')),
 # c4 did you notice the room?
 (['c4-1', 'c4-2', 'c4-3'], R('Ep8Reveal')),
 (['c4-4'], F('same_flat', 'شقة وحدة', 'بتتغيّر كل يوم')), (['c4-5'], ROOM(4, 'في إشي غلط… بس شو هو؟', 'شو هو؟')),
 (['c4-6'], T('ما في حدا عم يلعب عليه', 'ما في حدا')), (['c4-7'], R('Ep8Dementia')),
 (['c4-8'], F('inside', 'جوّا راسه')), (['c4-9'], SPLIT(SIDE('اللي بيفكّره', 'هاي شقتي'), SIDE('الحقيقة', 'بيت بنته'))),
 (['c4-10'], ROOM(4, 'ما كان في لوحة هون', 'لوحة')), (['c4-11'], R('Ep8Thirds')),
 (['c4-12'], M('ستّه اللي ربّته', 'فلوريان زيلر، كان عمره 15')), (['c4-13'], CH('friendly-waving-anime-avatar', 'اشترك بالقناة')),
 # c5 Anne · the same dinner twice, on purpose
 (['c5-1'], F('anne_day', 'آن', 'كل يوم')), (['c5-2'], T('أختك أحسن منك', 'أحسن منك')),
 (['c5-3'], DOC('سفرة إيطاليا', ['المسافرين: آن وجوزها'], 'ملغية')), (['c5-4'], F('sweater', 'هي بتلبّسه')),
 (['c5-5'], F('dinner', 'دار رعاية؟')), (['c5-6'], F('dinner2', 'سكتوا')), (['c5-7'], F('dinner', 'دار رعاية؟')),
 (['c5-8'], R('Ep8Loop')), (['c5-9'], F('slap')),
 (['c5-10'], pair('p_slap1', 'هاد اللي ضربه؟', 'p_slap2', 'ولا هاد؟', '?', T('صار فعلًا؟ ولا خوفه اخترعه؟', 'خوفه'))),
 (['c5-11'], F('cup', 'انكسرت', 'كاسة بالمطبخ')), (['c5-12'], M('مش على الكاسة')),
 (['c5-13'], STAT(5, 'ساعات كل يوم', 'منظمة الصحة العالمية: متوسط رعاية مريض الخرف')), (['c5-14'], F('ask_you', 'إنت مين؟')),
 # c6 Lucy
 (['c6-1', 'c6-2', 'c6-3'], R('Ep8Door')), (['c6-4'], T('مش زعلانة… ولا مشغولة. صار حادث… وماتت', 'وماتت')), (['c6-5'], T('محى الخبر… وخلّى الشوق', 'الشوق')),
 (['c6-6'], F('anne_ask', 'شو بتحكيله؟')), (['c6-7'], SPLIT(SIDE('الحقيقة', 'كل مرة كأنها أول مرة'), SIDE('السكوت', 'وتحمل لحالها'))),
 (['c6-8'], F('cheek')),
 # c7 is love enough? · room 5
 (['c7-1'], F('care', 'هون أحسن', 'لحالتك')), (['c7-2'], ROOM(5, 'باريس كانت حقيقة', 'حقيقة')), (['c7-3'], F('leaving', 'طلعت', 'وبكت')),
 (['c7-4'], SPLIT(SIDE('تخلّت عنه؟', 'تركته وسافرت'), SIDE('عطت اللي عندها؟', 'شالته لحالها'), 'آن')),
 (['c7-5'], SPLIT(SIDE('ناس', 'هاد أبوها، مستحيل تتركه'), SIDE('وناس', 'من حقها تعيش'))),
 (['c7-6'], F('love', 'الحب لحاله', 'ما بيكفي')),
 (['c7-7'], STAT(57, 'مليون إنسان مع الخرف', 'منظمة الصحة العالمية')), (['c7-8'], STAT(31, 'ألف بالأردن', 'تقديرات 2023')),
 (['c7-9'], ROOM(5, '«دار مسنين»… كلمة بتخوّف', 'بتخوّف')), (['c7-10'], M('لما يكبروا… وهم عندك')),
 (['c7-11'], R('VerseCard', text=VERSE, surah='سورة الإسراء · الآية ٢٣')), (['c7-12'], M('ندعيلهم بالرحمة', 'زي ما ربّونا وإحنا صغار')),
 (['c7-13'], F('carried', 'وهم اللي شالوك')),
 # c8 leaves
 (['c8-1'], F('catherine', 'كاثرين', 'ممرضة')),
 (['c8-2'], pair('p_other', 'المرَة الغريبة', 'p_nurse', 'كاثرين', '=', T('نفس الوجه', 'نفس'))),
 (['c8-3'], pair('p_man', 'الزلمة الغريب', 'p_bill', 'بيل', '=', T('ما كان في غريب بالقصة', 'غريب'))),
 (['c8-4'], F('postcard', 'من باريس')), (['c8-5'], F('who_am_i', 'أنا مين؟')), (['c8-6'], F('anthony_name', 'إنت أنتوني')), (['c8-7'], F('mother')),
 (['c8-8', 'c8-9'], R('Ep8Tree')), (['c8-10'], full('f_wrist', M('وإيده كانت فاضية'))), (['c8-11'], full('f_hug', M('حضنته'))), (['c8-12'], full('f_trees', M('شجر أخضر'))),
 (['c8-13'], CH('expressive-cartoon-avatar-explaining-with-open-hands', 'لو كنت مكان آن؟')), (['c8-14'], CH('friendly-waving-anime-avatar', 'اشترك بالقناة')),
 (['c8-15', 'c8-16'], ROOM(0, 'اتصل فيهم اليوم', 'اليوم')),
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
m['introAfter'] = beat['c0-6']; m['status'] = 'storyboard'; m['kinetic'] = True
MAN.write_text(json.dumps(m, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
mp = MAN.with_name('music.json'); mu = json.loads(mp.read_text(encoding='utf-8'))
mu['chapters'] = {'c0': 'mystery', 'c1': 'mystery', 'c2': 'tension', 'c3': 'pulse', 'c4': 'mystery', 'c5': 'tension', 'c6': 'reflective', 'c7': 'reflective', 'c8': 'reflective'}
mu['silence'] = [beat['c6-4'], beat['c7-11'], beat['c8-10'], beat['c8-15']]
mp.write_text(json.dumps(mu, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
have = [s['visual']['film'] for s in scenes if s['visual']['component'] == 'FilmReel']
print(len(scenes), 'beats', dict(collections.Counter(s['visual']['component'] for s in scenes)), '| film', len(have), '/', len(WANT), 'missing', [n for n in WANT if n not in have], '| silence', mu['silence'])
