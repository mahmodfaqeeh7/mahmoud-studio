"""Arabic words -> vector outlines (shaped by HarfBuzz, Cairo 900) for the text<->shape morphs in src/motion.
  python3 tools/word_outlines.py "ورقة" "نفس الورقة"      adds them to src/motion/words.json
Each word: {w: advance width, c: [[closed SVG path, isHole], ...]} at font size 1000, baseline y=0, x centred.
Needs: pip install uharfbuzz fonttools brotli skia-pathops"""
import json, pathlib, sys
import pathops, uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.areaPen import AreaPen
ROOT = pathlib.Path(__file__).resolve().parents[1]
OUT = ROOT / 'src/motion/words.json'
f = TTFont(ROOT / 'public/fonts/cairo-arabic-900-normal.woff2'); f.flavor = None; f.save('/tmp/cairo900.ttf')
face = hb.Face(hb.Blob.from_file_path('/tmp/cairo900.ttf')); font = hb.Font(face); gs = f.getGlyphSet(); order = f.getGlyphOrder(); S = 1000 / face.upem
db = json.loads(OUT.read_text()) if OUT.exists() else {}
for word in sys.argv[1:]:
    b = hb.Buffer(); b.add_str(word); b.guess_segment_properties(); hb.shape(font, b)
    W = sum(p.x_advance for p in b.glyph_positions); x = -W / 2; cs = []
    for i, p in zip(b.glyph_infos, b.glyph_positions):
        assert i.codepoint, f'missing glyph in {word}'
        raw = DecomposingRecordingPen(gs); gs[order[i.codepoint]].draw(raw)
        path = pathops.Path(); raw.replay(path.getPen()); path.simplify(fix_winding=True, keep_starting_points=False)   # the font's letters are overlapping parts: merge them
        rec = DecomposingRecordingPen(gs); path.draw(rec); cur = []
        for op in rec.value:
            cur.append(op)
            if op[0] in ('closePath', 'endPath'):
                sp = SVGPathPen(gs, ntos=lambda v: f'{v:.1f}'); ap = AreaPen(gs)
                for pen in (TransformPen(sp, (S, 0, 0, -S, (x + p.x_offset) * S, -p.y_offset * S)), ap):
                    for o, a in cur: getattr(pen, o)(*a)
                cs.append([sp.getCommands(), ap.value]); cur = []
        x += p.x_advance
    big = max(cs, key=lambda c: abs(c[1]))[1]
    db[word] = {'w': round(W * S, 1), 'c': [[d, (a > 0) != (big > 0)] for d, a in cs]}
    print(word, len(cs), 'contours', sum((a > 0) != (big > 0) for _, a in cs), 'holes')
OUT.write_text(json.dumps(db, ensure_ascii=False, indent=0) + '\n')
