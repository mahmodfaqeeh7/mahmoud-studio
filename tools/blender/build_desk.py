"""Ep9: the guy's desk. ONE camera, only the desk changes (running gag). Path-traced plates (Cycles).
python3 tools/blender/build_desk.py <state> <out.png> [width] [samples]
States: s0658 s0704 (messy, dusk) · s0800 (tidy, cleaning things) · s0900 (laptop, headphones) · s1000 (laptop: a video) · s1200 (night, notebook open)
        ready (12:00, book open, phone gone) · next0 / next / next5 (7:00, 7:04, 7:05 next day, book and notebook ready). Everything is modelled here, no assets."""
import bpy, sys, math, random
import numpy as np
from mathutils import Vector
S = sys.argv[1]; OUT = sys.argv[2]; W = int(sys.argv[3]) if len(sys.argv) > 3 else 640; N = int(sys.argv[4]) if len(sys.argv) > 4 else 24
CLOCK = {'s0658': '6:58', 's0704': '7:04', 's0800': '8:00', 's0900': '9:00', 's1000': '10:00', 's1200': '12:00', 'ready': '12:00', 'next': '7:04', 'next0': '7:00', 'next5': '7:05'}[S]
DUSK = S in ('s0658', 's0704', 'next', 'next0', 'next5'); MESS = S in ('s0658', 's0704'); LAP = S in ('s0900', 's1000')
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; random.seed(7)

def mat(name, col, rough=0.6, metal=0.0, noise=0.0, scale=6, emit=0.0, coat=0.0, stretch=None):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal; b.inputs['Coat Weight'].default_value = coat
    if emit: b.inputs['Emission Color'].default_value = (*col, 1); b.inputs['Emission Strength'].default_value = emit
    if noise:
        tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); n = nt.nodes.new('ShaderNodeTexNoise'); mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'
        if stretch: mp.inputs['Scale'].default_value = stretch
        n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = 9
        mx.inputs[6].default_value = (*[c * (1 - noise) for c in col], 1); mx.inputs[7].default_value = (*[min(1, c * (1 + noise)) for c in col], 1)
        L = nt.links.new; L(tc.outputs['Object'], mp.inputs[0]); L(mp.outputs[0], n.inputs['Vector']); L(n.outputs['Fac'], mx.inputs[0]); L(mx.outputs[2], b.inputs['Base Color'])
        bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.12; bp.inputs['Distance'].default_value = 0.004; L(n.outputs['Fac'], bp.inputs['Height']); L(bp.outputs[0], b.inputs['Normal'])
    return m
def tex(name, px, rough=0.8, emit=0.0):
    h, w = px.shape[:2]; a = np.ones((h, w, 4), np.float32); a[..., :3] = px[::-1].clip(0, 1); im = bpy.data.images.new(name, w, h); im.pixels = a.ravel().tolist()
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; t = nt.nodes.new('ShaderNodeTexImage'); t.image = im; b.inputs['Roughness'].default_value = rough
    nt.links.new(t.outputs[0], b.inputs['Base Color'])
    if emit: nt.links.new(t.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = emit
    return m
def box(p, s, m, bev=0.0, rot=(0, 0, 0), seg=3):
    bpy.ops.mesh.primitive_cube_add(size=1, location=p, rotation=rot); o = bpy.context.object; o.scale = s; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); o.data.materials.append(m)
    if bev: q = o.modifiers.new('b', 'BEVEL'); q.width = bev; q.segments = seg; bpy.ops.object.shade_smooth()
    return o
def plane(p, s, m, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_plane_add(size=1, location=p, rotation=rot); o = bpy.context.object; o.scale = (*s, 1); o.data.materials.append(m); return o
def lathe(p, prof, m, seg=56, rot=(0, 0, 0)):
    v = [(r * math.cos(2 * math.pi * k / seg), r * math.sin(2 * math.pi * k / seg), z) for r, z in prof for k in range(seg)]
    f = [(i * seg + k, i * seg + (k + 1) % seg, (i + 1) * seg + (k + 1) % seg, (i + 1) * seg + k) for i in range(len(prof) - 1) for k in range(seg)]
    me = bpy.data.meshes.new('l'); me.from_pydata(v, [], f); me.update(); o = bpy.data.objects.new('l', me); sc.collection.objects.link(o); o.location = p; o.rotation_euler = rot; me.materials.append(m)
    for q in me.polygons: q.use_smooth = True
    return o
def rod(a, b, r, m):
    a, b = Vector(a), Vector(b); d = b - a; bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=d.length, location=(a + b) / 2, rotation=d.to_track_quat('Z', 'Y').to_euler()); o = bpy.context.object; o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
def torus(p, R, r, m, rot=(0, 0, 0)): bpy.ops.mesh.primitive_torus_add(location=p, rotation=rot, major_radius=R, minor_radius=r, major_segments=48); o = bpy.context.object; o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
def light(kind, p, e, col, size=0.1, look=None):
    l = bpy.data.lights.new('l', kind); l.energy = e; l.color = col
    if kind == 'AREA': l.size = size
    elif kind == 'POINT': l.shadow_soft_size = size
    o = bpy.data.objects.new('l', l); o.location = p; sc.collection.objects.link(o)
    if look: o.rotation_euler = (Vector(look) - Vector(p)).to_track_quat('-Z', 'Y').to_euler()

Z = 0.75   # desk top
wall = mat('wall', (0.10, 0.16, 0.27), 0.9, noise=0.10, scale=3); wood = mat('wood', (0.30, 0.145, 0.06), 0.38, noise=0.38, scale=5, stretch=(1.2, 14, 1), coat=0.15)
white = mat('white', (0.74, 0.71, 0.64), 0.5); black = mat('black', (0.013, 0.013, 0.016), 0.35); orange = mat('orange', (0.86, 0.22, 0.02), 0.45); steel = mat('steel', (0.55, 0.56, 0.58), 0.28, 1.0); navy = mat('navy', (0.035, 0.07, 0.17), 0.85, noise=0.3, scale=60)
box((0, 0, Z - 0.025), (2.7, 0.95, 0.05), wood, 0.008); box((0, 0.6, 1.6), (6, 0.1, 0.0), wall)
# back wall with a window (x -1.18..-0.38, z 1.12..2.0)
x0, x1, z0, z1 = -1.24, -0.42, 1.10, 1.98
for p, s in [((-2.6, 0.55, 1.5), (2.72, 0.12, 3.2)), ((1.6, 0.55, 1.5), (4.04, 0.12, 3.2)), (((x0 + x1) / 2, 0.55, 0.5), (x1 - x0, 0.12, 1.2)), (((x0 + x1) / 2, 0.55, 2.6), (x1 - x0, 0.12, 1.24))]: box(p, s, wall)
for x in (x0 + 0.02, (x0 + x1) / 2, x1 - 0.02): box((x, 0.5, (z0 + z1) / 2), (0.035, 0.05, z1 - z0), white, 0.005)
for z in (z0 + 0.02, (z0 + z1) / 2 + 0.08, z1 - 0.02): box(((x0 + x1) / 2, 0.5, z), (x1 - x0, 0.05, 0.035), white, 0.005)
box(((x0 + x1) / 2, 0.46, z0 - 0.02), (x1 - x0 + 0.1, 0.14, 0.03), white, 0.006)
# sky and a row of Amman-like stone houses
H, WW = 300, 360; yy = np.linspace(0, 1, H)[:, None, None]; sky = (np.array([.10, .16, .38]) * (1 - yy) + np.array([1.0, .42, .13]) * yy) if DUSK else (np.array([.006, .010, .035]) * (1 - yy) + np.array([.018, .030, .085]) * yy)
sky = np.repeat(sky, WW, 1).copy(); rng = np.random.default_rng(5); x = 0
while x < WW:
    w, h = rng.integers(28, 62), rng.integers(50, 150); sky[H - h:, x:x + w] = np.array([.09, .06, .07]) if DUSK else np.array([.008, .009, .018])
    for wy in range(H - h + 12, H - 6, 22):
        for wx in range(x + 7, min(x + w - 8, WW - 8), 15):
            if rng.random() < (0.45 if DUSK else 0.28): sky[wy:wy + 9, wx:wx + 6] = np.array([1, .62, .22]) * (0.9 if DUSK else 0.75)
    x += w
if not DUSK:
    for _ in range(26): a, b = rng.integers(0, 130), rng.integers(0, WW - 1); sky[a, b] = .7
plane(((x0 + x1) / 2, 1.5, (z0 + z1) / 2 + 0.05), (1.9, 1.6), tex('sky', sky, 1, 2.6 if DUSK else 2.0), (math.pi / 2, 0, 0))
# flip clock: the star of the gag
CX = 0.80; box((CX, 0.2, Z + 0.12), (0.54, 0.16, 0.24), black, 0.03); box((CX, 0.118, Z + 0.122), (0.48, 0.006, 0.18), mat('panel', (0.028, 0.028, 0.032), 0.5), 0.012)
cu = bpy.data.curves.new('t', 'FONT'); cu.body = CLOCK; cu.size = 0.178; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'; cu.extrude = 0.001; cu.offset = 0.0035; o = bpy.data.objects.new('t', cu); o.location = (CX, 0.112, Z + 0.122); o.rotation_euler = (math.pi / 2, 0, 0); sc.collection.objects.link(o)
cu.materials.append(mat('digits', (1, 0.36, 0.07), 0.5, emit=1.7)); box((CX, 0.110, Z + 0.124), (0.48, 0.004, 0.003), black)
# lamp
LX = -0.24; lathe((LX, 0.24, Z), [(0, 0), (0.1, 0), (0.1, 0.016), (0.02, 0.026), (0, 0.026)], orange); rod((LX, 0.24, Z + 0.02), (LX - 0.12, 0.27, Z + 0.42), 0.009, steel); rod((LX - 0.12, 0.27, Z + 0.42), (LX + 0.13, 0.16, Z + 0.66), 0.009, steel)
lathe((LX + 0.17, 0.13, Z + 0.62), [(0.115, -0.06), (0.10, -0.03), (0.045, 0.05), (0.03, 0.08), (0, 0.082)], orange, rot=(math.radians(18), math.radians(-28), 0)); lathe((LX + 0.18, 0.125, Z + 0.59), [(0, 0), (0.03, 0.01), (0.034, 0.035), (0, 0.06)], mat('bulb', (1, .72, .4), .5, emit=14))
light('POINT', (LX + 0.21, 0.09, Z + 0.53), 8 if not DUSK else 5.5, (1, 0.68, 0.38), 0.04)
# books and a small plant stay in every state
for i, (w, c) in enumerate([(0.27, (0.02, 0.10, 0.13)), (0.25, (0.42, 0.07, 0.03)), (0.23, (0.50, 0.34, 0.12))]): box((0.34, 0.26, Z + 0.02 + i * 0.038), (w, 0.18, 0.034), mat(f'bk{i}', c, 0.6), 0.004, (0, 0, 0.06 * (i - 1)))
lathe((0.36, 0.26, Z + 0.115), [(0, 0), (0.045, 0), (0.06, 0.085), (0.052, 0.085), (0.045, 0.07), (0, 0.07)], white); leaf = mat('leaf', (0.05, 0.17, 0.05), 0.6)
for i in range(16): a = i * 2.4; r = 0.10 + 0.05 * (i % 3); rod((0.36, 0.26, Z + 0.18), (0.36 + math.cos(a) * r * 0.7, 0.26 + math.sin(a) * r * 0.5, Z + 0.27 + 0.03 * (i % 4)), 0.007, leaf)
# notebook: the empty page
def pages(book):
    h, w = 340, 480; p = np.ones((h, w, 3)) * np.array([.86, .82, .72]); p[30::18] = np.array([.45, .58, .74]); p[:, 52:54] = p[:, w - 54:w - 52] = np.array([.85, .25, .12]); g = 1 - 0.38 * np.exp(-((np.arange(w) - w / 2) / 14.0) ** 2); p *= g[None, :, None]
    if book:
        p[30::18] = np.array([.86, .82, .72]) * g[:, None]; r = np.random.default_rng(2)
        for y in range(34, h - 24, 11):
            for a in (62, w // 2 + 22):
                x = a
                while x < a + 142: k = r.integers(6, 26); p[y:y + 4, x:min(x + k, a + 146)] = .16; x += k + 5
        p[70:150, w // 2 + 40:w // 2 + 150] = np.array([.80, .34, .12])
    return p
def openbook(x, y, rz, book=False, s=1.0):
    n = 40; vs = []; fs = []
    for i in range(n + 1): u = i / n * 2 - 1; z = 0.012 + 0.020 * abs(math.sin(abs(u) * math.pi)) ** 0.7 * (1 - abs(u) * 0.5); vs += [(u * 0.27 * s, -0.185 * s, z), (u * 0.27 * s, 0.185 * s, z)]
    fs = [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(n)]; me = bpy.data.meshes.new('nb'); me.from_pydata(vs, [], fs); uv = me.uv_layers.new()
    for l in me.loops: v = l.vertex_index; uv.data[l.index].uv = ((v // 2) / n, v % 2)
    me.update(); o = bpy.data.objects.new('nb', me); sc.collection.objects.link(o); o.location = (x, y, Z); o.rotation_euler = (0, 0, rz); me.materials.append(tex('pg' + str(book), pages(book), 0.9))
    for q in me.polygons: q.use_smooth = True
    box((x, y, Z + 0.006), (0.56 * s, 0.385 * s, 0.012), mat('cover' + str(book), (0.42, 0.07, 0.03) if book else (0.02, 0.05, 0.13), 0.6), 0.004, (0, 0, rz))
def pen(x, y, rz): d = Vector((math.cos(rz), math.sin(rz), 0)); p = Vector((x, y, Z + 0.042)); rod(p - d * 0.08, p + d * 0.06, 0.0065, orange); rod(p + d * 0.06, p + d * 0.08, 0.004, steel)
def mug(x, y, c, a=0.5):
    m = mat(f'mug{x}', c, 0.25, coat=0.4); lathe((x, y, Z), [(0, 0.004), (0.036, 0.004), (0.041, 0.012), (0.042, 0.1), (0.037, 0.1), (0.036, 0.02), (0, 0.018)], m); torus((x + math.cos(a) * 0.05, y + math.sin(a) * 0.05, Z + 0.054), 0.026, 0.006, m, (math.pi / 2, 0, a)); lathe((x, y, Z + 0.075), [(0, 0), (0.0365, 0)], mat('coffee', (0.03, 0.012, 0.005), 0.1))
def phone(x, y, rz, on=True):
    box((x, y, Z + 0.006), (0.085, 0.175, 0.011), black, 0.005, (0, 0, rz)); p = np.zeros((176, 84, 3)) + np.array([.05, .10, .26])
    for i, c in enumerate([(1, .42, .05), (.9, .9, .95), (.3, .75, .95)]): p[24 + i * 48:62 + i * 48, 8:76] = c; p[40 + i * 48:46 + i * 48, 14:60] = .05
    plane((x, y, Z + 0.0125), (0.077, 0.165), tex('scr', p, 0.2, 3.2 if on else 0), (0, 0, rz))
    if on: light('POINT', (x, y, Z + 0.12), 0.35, (0.55, 0.75, 1), 0.05)
if MESS:
    openbook(-0.02, -0.17, 0.05); phone(0.40, -0.16, -0.22)
    for q in [(-0.44, 0.06, (0.6, 0.55, 0.45), 2.4), (0.60, -0.02, (0.05, 0.18, 0.26), 0.3), (0.72, -0.17, (0.55, 0.10, 0.04), 5.2), (0.10, 0.12, (0.62, 0.42, 0.10), 1.0)]: mug(*q)
    # backpack: the book is still inside
    box((-0.84, 0.02, Z + 0.21), (0.40, 0.24, 0.42), navy, 0.09, (0.05, 0, 0.12), 6); box((-0.83, -0.11, Z + 0.13), (0.29, 0.09, 0.20), navy, 0.04, (0.05, 0, 0.12), 5); rod((-0.93, -0.155, Z + 0.19), (-0.73, -0.13, Z + 0.19), 0.004, steel); torus((-0.84, 0.03, Z + 0.43), 0.04, 0.009, navy, (math.pi / 2, 0, 0.1)); box((-0.80, 0.06, Z + 0.43), (0.21, 0.035, 0.13), mat('inbag', (0.42, 0.07, 0.03), 0.6), 0.004, (0.1, 0.05, 0.12))
    for i in range(5): bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=0.026, location=(-0.62 + i * 0.05 + random.random() * .03, -0.27 + random.random() * 0.1, Z + 0.022)); q = bpy.context.object; q.data.materials.append(white); [setattr(v, 'co', v.co * (0.75 + random.random() * 0.4)) for v in q.data.vertices]
elif S == 's0800':
    openbook(0.0, -0.05, 0, s=0.82); cl = mat('cloth', (0.80, 0.50, 0.08), 0.95, noise=0.2, scale=40); box((0.42, -0.19, Z + 0.012), (0.22, 0.17, 0.022), cl, 0.01, (0, 0, 0.4)); box((0.44, -0.18, Z + 0.032), (0.13, 0.10, 0.02), cl, 0.009, (0, 0, 0.7))
    lathe((-0.52, -0.02, Z), [(0, 0), (0.055, 0), (0.058, 0.02), (0.058, 0.15), (0.02, 0.19), (0.02, 0.215), (0, 0.215)], mat('spray', (0.08, 0.42, 0.62), 0.12, coat=0.6)); box((-0.50, -0.02, Z + 0.235), (0.09, 0.03, 0.036), white, 0.01); box((-0.545, -0.02, Z + 0.20), (0.012, 0.02, 0.05), orange, 0.004, (0, 0.3, 0)); mug(0.66, -0.05, (0.6, 0.55, 0.45), 5.2)
elif LAP:
    alu = mat('alu', (0.42, 0.43, 0.46), 0.35, 1.0); box((0.0, -0.10, Z + 0.009), (0.50, 0.34, 0.016), alu, 0.006); plane((0.0, -0.06, Z + 0.0182), (0.44, 0.15), black); h, w = 200, 320; p = np.zeros((h, w, 3)) + (np.array([.035, .035, .05]) if S == 's0900' else np.array([.10, .20, .42]))
    if S == 's0900':   # a wall of playlists: he is still choosing
        r = np.random.default_rng(4)
        for i in range(4):
            for j in range(6): c = r.random(3) * .8 + .1; p[14 + i * 46:50 + i * 46, 10 + j * 51:52 + j * 51] = c
    else:              # a video: a clock and a flame, play bar almost over
        gy, gx = np.mgrid[0:h, 0:w]; p[((gx - 160) ** 2 + (gy - 88) ** 2) < 52 ** 2] = .92; p[((gx - 160) ** 2 + (gy - 88) ** 2) < 44 ** 2] = np.array([1, .45, .08]); p[52:90, 157:163] = 1; p[85:91, 157:192] = 1; p[172:178, 16:304] = .4; p[172:178, 16:286] = np.array([1, .08, .05])
    box((0.0, 0.085, Z + 0.17), (0.50, 0.012, 0.33), alu, 0.006, (-0.20, 0, 0)); plane((0.0, 0.0775, Z + 0.170), (0.47, 0.295), tex('lap', p, 0.3, 2.6), (math.pi / 2 - 0.20, 0, 0)); light('AREA', (0, -0.02, Z + 0.2), 1.6, (0.7, 0.8, 1), 0.3, (0, -0.6, Z + 0.1))
    hx = 0.47; torus((hx, -0.16, Z + 0.03), 0.085, 0.009, black); [lathe((hx + q, -0.16 - 0.04, Z + 0.004), [(0, 0), (0.04, 0), (0.045, 0.02), (0.035, 0.045), (0, 0.045)], orange) for q in (-0.075, 0.075)]; openbook(-0.47, -0.17, 0.12, s=0.62); mug(0.66, -0.02, (0.6, 0.55, 0.45), 5.2)
elif S == 's1200': openbook(0.0, -0.14, 0.02); pen(0.36, -0.16, 1.1); mug(0.60, -0.02, (0.6, 0.55, 0.45), 5.2); mug(0.72, -0.14, (0.05, 0.18, 0.26), 0.4); phone(-0.44, -0.16, 0.2)
else: openbook(-0.31, -0.13, 0.04, True); openbook(0.29, -0.14, -0.03, s=0.92); pen(0.60, -0.17, 1.2)
# light
if DUSK: light('AREA', (-1.0, 1.1, 1.75), 42, (1, 0.52, 0.25), 0.8, (0.1, -0.3, Z)); light('AREA', (0.6, -2.2, 2.4), 20, (0.55, 0.68, 1), 2.2, (0, 0, 1))
else: light('AREA', (-1.0, 1.1, 1.75), 5, (0.35, 0.5, 1), 0.8, (0.1, -0.3, Z)); light('AREA', (0.6, -2.2, 2.4), 7, (0.45, 0.58, 1), 2.2, (0, 0, 1))
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (0.12, 0.17, 0.32, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 0.35 if DUSK else 0.16
cd = bpy.data.cameras.new('c'); cd.lens = 34; cam = bpy.data.objects.new('c', cd); cam.location = (0.0, -1.92, 1.50); cam.rotation_euler = (Vector((0.0, 0.1, 0.99)) - Vector(cam.location)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(cam); sc.camera = cam; cd.dof.use_dof = True; cd.dof.focus_distance = 1.95; cd.dof.aperture_fstop = 5
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = N; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 6; sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = 0.03; sc.cycles.sample_clamp_indirect = 4
sc.render.resolution_x = W; sc.render.resolution_y = W * 9 // 16; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = 0.7
sc.render.image_settings.file_format = 'PNG'; sc.render.filepath = OUT; bpy.ops.render.render(write_still=True)
