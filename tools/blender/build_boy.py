"""Builds the street boy (Ep7) as a GLB for Three.js: our own ~9 year old, not a likeness of anyone.
Body: MakeHuman base mesh + targets (CC0). Clothes, hair, shoes, skin: MakeHuman system assets.
  python3 tools/blender/build_boy.py <makehuman repo> <makehuman-data npm package dir> <out.glb>
Needs: pip install bpy numpy pillow
"""
import sys, os, json, math
import numpy as np
import bpy
from PIL import Image
MH, NP, OUT = sys.argv[1:4]
D = f'{MH}/makehuman/data'; P = f'{NP}/public/data'
TMP = '/tmp/boy'; os.makedirs(TMP, exist_ok=True)

# ---------- body mesh ----------
V, VT, F, FT, G, cur = [], [], [], [], [], ''
for l in open(f'{D}/3dobjs/base.obj'):
    s = l.split()
    if not s: continue
    if s[0] == 'v': V.append([float(a) for a in s[1:4]])
    elif s[0] == 'vt': VT.append([float(a) for a in s[1:3]])
    elif s[0] == 'g': cur = s[1]
    elif s[0] == 'f' and cur == 'body':
        q = [a.split('/') for a in s[1:]]; F.append([int(a[0]) - 1 for a in q]); FT.append([int(a[1]) - 1 for a in q])
BASE = np.array(V); V = BASE.copy()
def target(name, w):
    for l in open(f'{D}/targets/{name}.target'):
        if l[0] == '#' or not l.strip(): continue
        a = l.split(); V[int(a[0])] += np.array([float(x) for x in a[1:4]]) * w
M = 'macrodetails'
AGE = .74  # 1 = child target (~11), towards 0 = baby target: about 7 years old
target(f'{M}/caucasian-male-child', .7 * AGE); target(f'{M}/african-male-child', .3 * AGE); target(f'{M}/caucasian-male-baby', 1 - AGE)
target(f'{M}/universal-male-child-averagemuscle-minweight', .8 * AGE); target(f'{M}/universal-male-child-averagemuscle-averageweight', .2 * AGE); target(f'{M}/universal-male-baby-averagemuscle-minweight', 1 - AGE)
target(f'{M}/height/male-child-averagemuscle-minweight-minheight', .25)

# ---------- pose (FK in world space, linear blend skinning) ----------
sk = json.load(open(f'{D}/rigs/default.mhskel')); B = sk['bones']
J = {k: V[v].mean(0) for k, v in sk['joints'].items()}
W = json.load(open(f'{D}/rigs/default_weights.mhw'))['weights']
names = list(B); idx = {b: i for i, b in enumerate(names)}
WM = np.zeros((len(V), len(names)))
for b, vs in W.items():
    if b in idx:
        for v, w in vs: WM[int(v), idx[b]] += w
s = WM.sum(1); WM[s == 0, idx['root']] = 1; WM /= WM.sum(1, keepdims=True)
def Rax(ax, a):
    ax = np.array(ax, float); ax /= np.linalg.norm(ax); K = np.array([[0, -ax[2], ax[1]], [ax[2], 0, -ax[0]], [-ax[1], ax[0], 0]])
    return np.eye(3) + math.sin(a) * K + (1 - math.cos(a)) * K @ K
def between(a, b):
    a = a / np.linalg.norm(a); b = np.array(b, float); b /= np.linalg.norm(b); c = np.cross(a, b)
    return np.eye(3) if np.linalg.norm(c) < 1e-6 else Rax(c, math.acos(np.clip(a @ b, -1, 1)))
d2r = math.pi / 180
head = lambda b: J[B[b]['head']]
def pose(turn=0., nod=8., breathe=0., shift=0.):
    """world-space rotation per bone (inherited), +z is where he faces"""
    aim = {}
    for S, sx in (('L', 1), ('R', -1)):
        aim[f'upperarm01.{S}'] = (head(f'lowerarm01.{S}') - head(f'upperarm01.{S}'), [sx * .30, -1, .10 + .02 * breathe])
        aim[f'lowerarm01.{S}'] = (head(f'wrist.{S}') - head(f'lowerarm01.{S}'), [sx * -.12, .02, 1])
    loc = {'spine03': Rax([1, 0, 0], (5 - breathe) * d2r), 'spine01': Rax([1, 0, 0], (5 - 1.2 * breathe) * d2r),
           'neck01': Rax([0, 1, 0], turn * .3 * d2r) @ Rax([1, 0, 0], nod * .4 * d2r), 'neck03': Rax([0, 1, 0], turn * .3 * d2r),
           'head': Rax([0, 1, 0], turn * .4 * d2r) @ Rax([1, 0, 0], nod * .6 * d2r),
           'clavicle.L': Rax([0, 0, 1], (-3 + 2 * breathe) * d2r), 'clavicle.R': Rax([0, 0, 1], (3 - 2 * breathe) * d2r),
           'upperleg01.L': Rax([0, 0, 1], -4 * d2r), 'upperleg01.R': Rax([0, 0, 1], 4 * d2r),
           'lowerleg01.R': Rax([1, 0, 0], 7 * d2r), 'root': Rax([0, 0, 1], shift * d2r)}
    R, T = {}, {}
    def go(b):
        if b in R: return
        p = B[b]['parent']; h = head(b)
        if p: go(p); Rp, Tp = R[p], T[p]
        else: Rp, Tp = np.eye(3), np.zeros(3)
        if b in aim: v, tgt = aim[b]; r = between(Rp @ v, tgt) @ Rp
        else: r = Rp @ loc.get(b, np.eye(3))
        R[b] = r; T[b] = Rp @ h + Tp - r @ h
    for b in names: go(b)
    out = np.zeros_like(V)
    for b, i in idx.items():
        w = WM[:, i]; m = w > 0
        if m.any(): out[m] += w[m, None] * (V[m] @ R[b].T + T[b])
    return out
POSES = {'Basis': pose(), 'turn': pose(turn=38, nod=2), 'breathe': pose(breathe=1), 'shift': pose(shift=2.2)}

# ---------- proxies (clothes/hair): barycentric on the posed body, offsets scaled to the child ----------
def proxy(path):
    d = json.load(open(path)); ref = np.array(d['ref_vIdxs']); w = np.array(d['weights']); off = np.array(d['offsets'])
    f, ft, a, i = [], [], d['faces'], 0
    while i < len(a):
        t = a[i]; n = 4 if t & 1 else 3; f.append(a[i + 1:i + 1 + n]); i += 1 + n
        if t & 2: i += 1
        if t & 8: ft.append(a[i:i + n]); i += n
        if t & 32: i += n
        if t & 128: i += n
    uv = np.array(d['uvs'][0]).reshape(-1, 2)
    r = np.unique(ref); k = np.ptp(V[r], axis=0) / np.ptp(BASE[r], axis=0)
    # rotate each offset with the body: use the frame change of its reference triangle
    def fr(X):
        A, Bb, C = X[ref[:, 0]], X[ref[:, 1]], X[ref[:, 2]]; e = Bb - A; n = np.cross(e, C - A)
        en = np.linalg.norm(e, axis=1); nn = np.linalg.norm(n, axis=1); ok = (en > 1e-5) & (nn > 1e-7)
        e = np.where(ok[:, None], e / np.maximum(en, 1e-9)[:, None], [1, 0, 0]); n = np.where(ok[:, None], n / np.maximum(nn, 1e-9)[:, None], [0, 0, 1])
        return np.stack([e, np.cross(n, e), n], 2), ok
    F0, ok0 = fr(V)
    def fit(X):
        F1, ok1 = fr(X); R = np.einsum('nij,nkj->nik', F1, F0); o = off * k
        o = np.where((ok0 & ok1)[:, None], np.einsum('nij,nj->ni', R, o), o)
        return (X[ref] * w[:, :, None]).sum(1) + o
    dele = d['metadata'].get('deleteVerts', [])
    return f, ft, uv, fit, np.array(dele, bool) if len(dele) else np.zeros(0, bool)

bpy.ops.wm.read_factory_settings(use_empty=True)
SC = .1  # decimetres -> metres
floor = min(v[np.unique(np.array(F))].min(0)[1] for v in [POSES['Basis']])
def conv(X): return np.stack([X[:, 0], -X[:, 2], X[:, 1] - floor], 1) * SC  # y-up -> blender z-up
def mat(name, img, rough, alpha=False, normal=None):
    m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree; b = n.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = rough
    t = n.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(img); n.links.new(t.outputs['Color'], b.inputs['Base Color'])
    if alpha: n.links.new(t.outputs['Alpha'], b.inputs['Alpha'])
    if normal:
        q = n.nodes.new('ShaderNodeTexImage'); q.image = bpy.data.images.load(normal); q.image.colorspace_settings.name = 'Non-Color'
        nm = n.nodes.new('ShaderNodeNormalMap'); n.links.new(q.outputs['Color'], nm.inputs['Color']); n.links.new(nm.outputs['Normal'], b.inputs['Normal'])
    return m
def add(name, faces, fuv, uv, fit, material, sub=1, relax=None):
    me0 = None; keys = {}
    for k, X in POSES.items():
        me = bpy.data.meshes.new(name); me.from_pydata(conv(fit(X)).tolist(), [], [list(q) for q in faces])
        ul = me.uv_layers.new(name='UVMap'); flat = np.array([uv[j] for q in fuv for j in q], np.float32).ravel(); ul.data.foreach_set('uv', flat)
        ob = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(ob)
        if sub: md = ob.modifiers.new('s', 'SUBSURF'); md.levels = md.render_levels = sub
        if relax: relax(ob)
        ev = bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get()))
        co = np.empty(len(ev.vertices) * 3, np.float32); ev.vertices.foreach_get('co', co); keys[k] = co
        bpy.data.objects.remove(ob)
        if me0 is None: me0 = ev
    ob = bpy.data.objects.new(name, me0); bpy.context.collection.objects.link(ob)
    me0.polygons.foreach_set('use_smooth', [True] * len(me0.polygons)); me0.materials.clear(); me0.materials.append(material)
    for k, co in keys.items(): ob.shape_key_add(name=k, from_mix=False).data.foreach_set('co', co)
    print(name, len(me0.vertices), 'verts')
    return ob

def folds(ob):
    for sc, st in ((.075, .011), (.028, .004)):
        x = bpy.data.textures.new('f', 'CLOUDS'); x.noise_scale = sc; x.noise_depth = 2; d = ob.modifiers.new('d', 'DISPLACE'); d.texture = x; d.strength = st; d.mid_level = .5; d.texture_coords = 'LOCAL'
# ---------- textures ----------
def save(im, n, size=1024, q=90):
    p = f'{TMP}/{n}'; im = im.resize((size, size), Image.LANCZOS); im.save(p, **({'quality': q} if n.endswith('jpg') else {})); return p
cl = f'{P}/proxies/clothes/male_casualsuit05/textures/male_casualsuit05'
a = np.asarray(Image.open(cl + '_diffuse.png').convert('RGB')).astype(float) / 255
ao = np.asarray(Image.open(cl + '_ao.png').convert('L').resize((a.shape[1], a.shape[0]))).astype(float)[..., None] / 255
r, g, b = a[..., 0], a[..., 1], a[..., 2]
yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]
jk = ((r < g * 1.08) & (b < g * 1.08) & (a.mean(2) < .42) & ~((yy > a.shape[0] * .55) & (xx < a.shape[1] * .56) & (b > r)))[..., None]   # the green-grey jacket
lum = a.mean(2, keepdims=True)
rs = np.random.default_rng(3); H, WW = a.shape[:2]
dirt = np.asarray(Image.fromarray((rs.random((24, 24)) * 255).astype(np.uint8)).resize((WW, H), Image.BICUBIC)).astype(float)[..., None] / 255
fade = np.asarray(Image.fromarray((rs.random((120, 120)) * 255).astype(np.uint8)).resize((WW, H), Image.BICUBIC)).astype(float)[..., None] / 255
orange = np.array([.80, .30, .055])
jc = orange * np.clip(lum / .25, .25, 1.5) * (.62 + .30 * dirt + .16 * fade)
c = np.where(jk, jc, (a * .55 + lum * .3) * (.72 + .25 * dirt)) * (.55 + .45 * ao)
cloth = save(Image.fromarray((np.clip(c, 0, 1) * 255).astype(np.uint8)), 'cloth.jpg')
skin = Image.open(f'{P}/skins/young_caucasian_male/textures/young_lightskinned_male_diffuse.png').convert('RGB')
skin = save(Image.fromarray((np.clip(np.asarray(skin) / 255. * [.78, .68, .60], 0, 1) * 255).astype(np.uint8)), 'skin.jpg')
h = np.asarray(Image.open(f'{P}/proxies/hair/short01/textures/short01_diffuse.png').convert('RGBA')).astype(float)
h[..., :3] = h[..., :3] * [.62, .5, .42]; hair = save(Image.fromarray(h.astype(np.uint8)), 'hair.png')
sh = np.asarray(Image.open(f'{P}/proxies/clothes/shoes02/textures/shoes02_diffuse.png').convert('RGB')).astype(float) * .7
shoe = save(Image.fromarray(sh.astype(np.uint8)), 'shoe.jpg', 512)
nrm = save(Image.open(cl + '_normal.png').convert('RGB'), 'clothn.jpg')

# ---------- meshes ----------
suit = proxy(f'{P}/proxies/clothes/male_casualsuit05/male_casualsuit05.json'); shoes = proxy(f'{P}/proxies/clothes/shoes02/shoes02.json'); hr = proxy(f'{P}/proxies/hair/short01/short01.json')
hide = np.zeros(len(V), bool)
for p in (suit, shoes): hide[:len(p[4])] |= p[4][:len(hide)]
keep = [i for i, q in enumerate(F) if not all(hide[v] for v in q)]
used = np.unique(np.array([F[i] for i in keep])); re = {v: i for i, v in enumerate(used)}
add('Skin', [[re[v] for v in F[i]] for i in keep], [FT[i] for i in keep], np.array(VT), lambda X: X[used], mat('Skin', skin, .55), 1)
add('Clothes', *suit[:4], mat('Clothes', cloth, .9, normal=nrm), 1, folds)
add('Shoes', *shoes[:4], mat('Shoes', shoe, .75), 0)
add('Hair', *hr[:4], mat('Hair', hair, .95, alpha=True), 0)
ey = proxy(f'{P}/proxies/eyes/Low-Poly/Low-Poly.json'); eye = save(Image.open(f'{D}/eyes/materials/brown_eye.png').convert('RGB'), 'eye.jpg', 256)
add('Eyes', *ey[:4], mat('Eyes', eye, .15), 1)
hands = {S: conv(np.array([(POSES['Basis'][[int(v) for v, w in W[f'wrist.{S}'] if w > .5]]).mean(0)]))[0].tolist() for S in 'LR'}
print('hands', hands, 'height', max(conv(POSES['Basis'][used])[:, 2]))
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_morph=True, export_morph_normal=True, export_image_format='AUTO', export_yup=True, export_draco_mesh_compression_enable=False)
print(OUT, os.path.getsize(OUT) // 1024, 'KB')
