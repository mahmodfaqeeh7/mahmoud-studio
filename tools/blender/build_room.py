"""Ep8 «الأب»: one living room, six states, the SAME camera. Path-traced plates (Cycles) for the "did you notice the room?" game.
python3 tools/blender/build_room.py <state 0-7> <out.png> [width] [samples] [models dir]
0 = home · 1 = lamp shade and clock time · 2 = + chair · 3 = + wall colour · 4 = + painting gone · 5 = care home · 6 = 0 without the painting · 7 = 6 with the new wall
Furniture: Khronos glTF sample assets (see public/models3d/CREDITS.md). The painting is our own."""
import bpy, sys, math, random
from mathutils import Vector
import numpy as np
S = int(sys.argv[1]); V = S   # 6 and 7: the first room minus the painting, then the new wall (for the reveal)
S = {6: 0, 7: 0}.get(S, S); OUT = sys.argv[2]; W = int(sys.argv[3]) if len(sys.argv) > 3 else 960; N = int(sys.argv[4]) if len(sys.argv) > 4 else 48; MD = sys.argv[5] if len(sys.argv) > 5 else '/tmp/mdl'
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
random.seed(4)

def mat(name, col, rough=0.6, metal=0.0, noise=None, bump=0.0, sheen=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if sheen: b.inputs['Sheen Weight'].default_value = sheen
    if noise:
        sc_, amt = noise; tc = nt.nodes.new('ShaderNodeTexCoord'); n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = sc_; n.inputs['Detail'].default_value = 8
        nt.links.new(tc.outputs['Object'], n.inputs['Vector']); mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs[6].default_value = (*[c * (1 - amt) for c in col], 1); mx.inputs[7].default_value = (*[min(1, c * (1 + amt)) for c in col], 1)
        nt.links.new(n.outputs['Fac'], mx.inputs[0]); nt.links.new(mx.outputs[2], b.inputs['Base Color'])
        if bump: bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = 0.01; n2 = nt.nodes.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = sc_ * 14; nt.links.new(tc.outputs['Object'], n2.inputs['Vector']); nt.links.new(n2.outputs['Fac'], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    return m

def box(p, s, m, bev=0.0, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=p, rotation=rot); o = bpy.context.object; o.scale = s; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); o.data.materials.append(m)
    if bev: q = o.modifiers.new('b', 'BEVEL'); q.width = bev; q.segments = 3
    return o
def lathe(p, prof, m, seg=64):
    v = []; f = []
    for i, (r, z) in enumerate(prof):
        for k in range(seg): a = 2 * math.pi * k / seg; v.append((r * math.cos(a), r * math.sin(a), z))
    for i in range(len(prof) - 1):
        for k in range(seg): a, b = i * seg + k, i * seg + (k + 1) % seg; f.append((a, b, b + seg, a + seg))
    me = bpy.data.meshes.new('l'); me.from_pydata(v, [], f); me.update(); o = bpy.data.objects.new('l', me); sc.collection.objects.link(o); o.location = p; me.materials.append(m)
    for q in me.polygons: q.use_smooth = True
    return o
def frame(x0, x1, z0, z1, y, t, d, m, bev=0.008):
    for p, s in [(((x0 + x1) / 2, y, z0 + t / 2), (x1 - x0, d, t)), (((x0 + x1) / 2, y, z1 - t / 2), (x1 - x0, d, t)), ((x0 + t / 2, y, (z0 + z1) / 2), (t, d, z1 - z0)), ((x1 - t / 2, y, (z0 + z1) / 2), (t, d, z1 - z0))]: box(p, s, m, bev)

WALL = {0: (0.50, 0.31, 0.11), 1: (0.50, 0.31, 0.11), 2: (0.44, 0.31, 0.12), 3: (0.30, 0.30, 0.16), 4: (0.17, 0.30, 0.265), 5: (0.40, 0.55, 0.66)}[4 if V == 7 else S]
care = S == 5
wall = mat('wall', WALL, 0.85, noise=(1.3, 0.10), bump=0.16); trim = mat('trim', (0.62, 0.55, 0.44) if not care else (0.75, 0.78, 0.8), 0.45, noise=(3, 0.05)); white = mat('white', (0.7, 0.66, 0.58), 0.5, noise=(4, 0.08))
dark = mat('dark', (0.012, 0.011, 0.010), 0.8); wood = mat('wood', (0.13, 0.055, 0.022), 0.35, noise=(9, 0.35)); gold = mat('gold', (0.55, 0.36, 0.12), 0.32, 1.0, noise=(20, 0.2)); brass = mat('brass', (0.6, 0.42, 0.16), 0.25, 1.0)

# floor: herringbone-ish boards
fl = bpy.data.materials.new('floor'); fl.use_nodes = True; nt = fl.node_tree; b = nt.nodes['Principled BSDF']; tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value = (0, 0, math.pi / 2)
br = nt.nodes.new('ShaderNodeTexBrick'); br.inputs['Scale'].default_value = 1; br.inputs['Brick Width'].default_value = 1.1; br.inputs['Row Height'].default_value = 0.12; br.inputs['Mortar Size'].default_value = 0.002
a, c = ((0.20, 0.095, 0.04), (0.115, 0.05, 0.02)) if not care else ((0.32, 0.33, 0.34), (0.30, 0.31, 0.32))
br.inputs['Color1'].default_value = (*a, 1); br.inputs['Color2'].default_value = (*c, 1); br.inputs['Mortar'].default_value = (0.02, 0.01, 0.005, 1)
ns = nt.nodes.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = 3; ns.inputs['Detail'].default_value = 9; mp2 = nt.nodes.new('ShaderNodeMapping'); mp2.inputs['Scale'].default_value = (14, 0.9, 1); mm = nt.nodes.new('ShaderNodeMix'); mm.data_type = 'RGBA'; mm.blend_type = 'OVERLAY'; mm.inputs[0].default_value = 0.0 if care else 0.75
L = nt.links.new; L(tc.outputs['Object'], mp.inputs[0]); L(mp.outputs[0], br.inputs['Vector']); L(tc.outputs['Object'], mp2.inputs[0]); L(mp2.outputs[0], ns.inputs['Vector']); L(br.outputs['Color'], mm.inputs[6]); L(ns.outputs['Fac'], mm.inputs[7]); L(mm.outputs[2], b.inputs['Base Color'])
rr = nt.nodes.new('ShaderNodeMapRange'); rr.inputs[3].default_value = 0.22; rr.inputs[4].default_value = 0.5; L(ns.outputs['Fac'], rr.inputs[0]); L(rr.outputs[0], b.inputs['Roughness'])
bpy.ops.mesh.primitive_plane_add(size=12, location=(0, -3, 0)); bpy.context.object.data.materials.append(fl)
# shell
box((0, 0.1, 1.6), (9.6, 0.2, 3.4), wall); box((0, -3, 3.35), (9.8, 6.4, 0.1), mat('ceil', (0.7, 0.66, 0.58), 0.9)); box((4.75, -3, 1.6), (0.2, 6.4, 3.4), wall); box((0, -7.4, 1.6), (9.6, 0.1, 3.4), wall)
# left wall with a tall window (y -2.6 .. -0.9)
for p, s in [((-4.75, -0.35, 1.6), (0.2, 0.9, 3.4)), ((-4.75, -5.0, 1.6), (0.2, 4.4, 3.4)), ((-4.75, -1.8, 0.25), (0.2, 2.0, 0.5)), ((-4.75, -1.8, 3.1), (0.2, 2.0, 0.4))]: box(p, s, wall)
for y in (-0.8, -1.8, -2.8): box((-4.72, y, 1.7), (0.08, 0.07, 2.4), white)
for z in (0.5, 1.7, 2.9): box((-4.72, -1.8, z), (0.08, 2.0, 0.06), white)
# mouldings
box((0, -0.02, 0.09), (9.6, 0.05, 0.18), trim, 0.012); box((0, -0.03, 3.2), (9.6, 0.09, 0.14), trim, 0.03); box((0, -0.02, 0.98), (9.6, 0.05, 0.05), trim, 0.012)
if not care:
    for x0, x1 in [(-4.5, -3.2), (0.0, 1.35), (1.55, 2.9), (3.1, 4.45)]: frame(x0, x1, 0.28, 0.86, -0.012, 0.03, 0.03, trim)
    for x0, x1 in [(-4.5, -3.2), (0.0, 4.45)]: frame(x0, x1, 1.12, 3.0, -0.012, 0.03, 0.03, trim)

FX = -1.6
if not care:   # fireplace
    marble = mat('marble', (0.55, 0.50, 0.42), 0.28, noise=(2.5, 0.22))
    for sx in (-0.68, 0.68): box((FX + sx, -0.14, 0.52), (0.26, 0.28, 1.04), marble, 0.02); box((FX + sx, -0.29, 0.55), (0.14, 0.03, 0.78), marble, 0.012)
    box((FX, -0.14, 0.95), (1.62, 0.28, 0.24), marble, 0.02); box((FX, -0.19, 1.115), (1.86, 0.40, 0.07), marble, 0.02); box((FX, -0.03, 0.42), (1.1, 0.02, 0.84), dark); box((FX, -0.3, 0.02), (1.9, 0.6, 0.05), marble, 0.01)
    for i in range(7): box((FX - 0.36 + i * 0.12, -0.17, 0.2), (0.012, 0.16, 0.22), dark)
    # mantel clock: its time is different in every state
    CX = FX - 0.55; box((CX, -0.2, 1.30), (0.22, 0.12, 0.30), wood, 0.02); box((CX, -0.2, 1.165), (0.28, 0.16, 0.03), wood, 0.008)
    face = lathe((CX, -0.262, 1.33), [(0.0, 0), (0.078, 0)], mat('face', (0.8, 0.76, 0.66), 0.4)); face.rotation_euler = (math.pi / 2, 0, 0); ring = lathe((CX, -0.264, 1.33), [(0.078, 0), (0.09, 0.006), (0.078, 0.01)], brass); ring.rotation_euler = (math.pi / 2, 0, 0)
    h, mi = [(10, 10), (4, 35), (7, 50), (1, 20), (11, 5)][S]
    for ang, ln, th in [((h % 12 + mi / 60) * 30, 0.042, 0.009), (mi * 6, 0.063, 0.006)]:
        r = math.radians(ang); box((CX + math.sin(r) * ln / 2, -0.268, 1.33 + math.cos(r) * ln / 2), (th, 0.004, ln), dark, rot=(0, r, 0))
    # books and vase
    x = FX + 0.36
    for i, c in enumerate([(0.25, 0.03, 0.02), (0.02, 0.07, 0.12), (0.3, 0.2, 0.06), (0.05, 0.10, 0.05)]): w = 0.035 + 0.01 * (i % 2); box((x, -0.17, 1.15 + 0.10 + 0.012 * (i % 3)), (w, 0.15, 0.2 + 0.024 * (i % 3)), mat(f'bk{i}', c, 0.6), 0.003); x += w + 0.003
    lathe((FX + 0.72, -0.19, 1.15), [(0, 0), (0.05, 0), (0.085, 0.09), (0.07, 0.17), (0.03, 0.22), (0.042, 0.27)], mat('vase', (0.03, 0.09, 0.16), 0.12))
# painting (ours): a red boat on a grey-green sea
if S < 4 and V < 6:
    H, WW = 420, 640; yy, xx = np.mgrid[0:H, 0:WW]; rng = np.random.default_rng(3)
    def fbm(sx, sy, o=5):
        a = np.zeros((H, WW))
        for k in range(o):
            gx, gy = int(sx * 2 ** k) + 2, int(sy * 2 ** k) + 2; g = rng.random((gy, gx)); u = xx / WW * (gx - 1.001); v = yy / H * (gy - 1.001); i, j = v.astype(int), u.astype(int); fv, fu = v - i, u - j; fu = fu * fu * (3 - 2 * fu); fv = fv * fv * (3 - 2 * fv)
            a += (g[i, j] * (1 - fu) * (1 - fv) + g[i, j + 1] * fu * (1 - fv) + g[i + 1, j] * (1 - fu) * fv + g[i + 1, j + 1] * fu * fv) / 2 ** k
        return a / 1.9
    n1, n2 = fbm(5, 3), fbm(4, 26); hz = 170 + (n1 - .5) * 8; img = np.zeros((H, WW, 3))
    sky = np.array([.62, .60, .50]) * (0.62 + 0.6 * n1[..., None]) + np.array([.22, .13, .02]) * (yy / 170).clip(0, 1)[..., None]; sea = np.array([.10, .24, .23]) * (0.45 + 1.15 * n2[..., None]) * (1.25 - (yy / H)[..., None] * 0.5)
    img = np.where((yy < hz)[..., None], sky, sea)
    bx, by = 395, 236; hull = (abs(xx - bx) < 62 - (yy - by) * 0.9) & (yy > by) & (yy < by + 24); sail = (xx < bx + 4) & (yy < by - 6) & (yy > by - 118) & (xx > bx - (yy - (by - 118)) * 0.46); mast = (abs(xx - bx - 7) < 2) & (yy < by) & (yy > by - 126)
    img[hull] = [.10, .05, .035]; img[sail] = [.62, .075, .035]; img[mast] = [.07, .04, .03]; refl = (abs(xx - bx + 12 + (n2 - .5) * 60) < 26) & (yy > by + 26) & (yy < by + 100); img[refl] = img[refl] * 0.5 + np.array([.30, .05, .03]) * 0.5
    img *= 0.86 + 0.28 * fbm(60, 60, 2)[..., None]; px = np.ones((H, WW, 4), np.float32); px[..., :3] = img[::-1].clip(0, 1)
    im = bpy.data.images.new('pic', WW, H); im.pixels = px.ravel().tolist(); pm = bpy.data.materials.new('pic'); pm.use_nodes = True; t = pm.node_tree.nodes.new('ShaderNodeTexImage'); t.image = im; pm.node_tree.links.new(t.outputs[0], pm.node_tree.nodes['Principled BSDF'].inputs['Base Color']); pm.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = 0.4
    bpy.ops.mesh.primitive_plane_add(size=1, location=(FX, -0.05, 2.08), rotation=(math.pi / 2, 0, 0)); o = bpy.context.object; o.scale = (1.5, 0.98, 1); o.data.materials.append(pm)
    frame(FX - 0.83, FX + 0.83, 2.08 - 0.57, 2.08 + 0.57, -0.05, 0.085, 0.08, gold, 0.02); frame(FX - 0.765, FX + 0.765, 2.08 - 0.505, 2.08 + 0.505, -0.075, 0.02, 0.05, gold, 0.006)
elif S == 4 or V > 5:   # only the pale mark and the nail stay
    q = mat('ghost', tuple(min(1, c * 1.35 + 0.03) for c in WALL), 0.85, noise=(1.3, 0.05)); box((FX, -0.001, 2.08), (1.66, 0.004, 1.14), q); box((FX, -0.02, 2.62), (0.012, 0.05, 0.012), brass)

def calm(o):
    for sl in o.material_slots:   # plain dark teal velvet: close to the first chair, so the swap is easy to miss
        nt = sl.material.node_tree; b = next((n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'), None)
        for k in list(b.inputs['Base Color'].links): nt.links.remove(k)
        b.inputs['Base Color'].default_value = (0.006, 0.115, 0.10, 1); b.inputs['Roughness'].default_value = 0.8; b.inputs['Sheen Weight'].default_value = 0.6
def imp(f, h, p, rz):
    before = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'{MD}/{f}.glb'); new = [o for o in bpy.data.objects if o not in before]
    for o in [o for o in new if o.type not in ('MESH', 'EMPTY')]: bpy.data.objects.remove(o); 
    new = [o for o in bpy.data.objects if o not in before]; root = bpy.data.objects.new('r', None); sc.collection.objects.link(root)
    for o in new:
        if o.parent is None: o.parent = root
    bpy.context.view_layer.update(); pts = [o.matrix_world @ Vector(c) for o in new if o.type == 'MESH' for c in o.bound_box]; lo = [min(q[i] for q in pts) for i in range(3)]; hi = [max(q[i] for q in pts) for i in range(3)]
    k = h / (hi[2] - lo[2]); root.scale = (k, k, k); root.rotation_euler = (0, 0, rz); c = Vector(((lo[0] + hi[0]) / 2 * k, (lo[1] + hi[1]) / 2 * k, lo[2] * k)); c.rotate(root.rotation_euler); root.location = Vector(p) - c; return root
if care: imp('SheenChair', 0.86, (-1.9, -1.35, 0), 0.5)
else: imp('SheenChair' if S < 2 else 'ChairDamaskPurplegold', 0.95 if S < 2 else 1.12, (-3.05, -1.35, 0), 0.75)
for o in list(bpy.data.objects):
    if o.type != 'MESH': continue
    for sl in o.material_slots:
        if 'Mango' in sl.material.name: sl.material = bpy.data.materials['fabric Mystere Peacock Velvet']
    if any(s.material and s.material.name.startswith('fabric') and 'Myst' not in s.material.name for s in o.material_slots) and S in (2, 3, 4): calm(o)
if not care:
    imp('GlamVelvetSofa', 0.78, (3.0, -0.85, 0), -0.12)
    bpy.ops.mesh.primitive_plane_add(size=1, location=(-0.6, -2.5, 0.012)); o = bpy.context.object; o.scale = (4.6, 2.5, 1); o.data.materials.append(mat('rug', (0.17, 0.03, 0.022), 0.95, noise=(26, 0.55), bump=0.5, sheen=0.4))
    # side table and lamp
    TX = 1.25; lathe((TX, -0.55, 0), [(0, 0), (0.17, 0), (0.17, 0.02), (0.03, 0.05), (0.022, 0.3), (0.03, 0.6), (0.27, 0.63), (0.27, 0.66), (0, 0.66)], wood)
    lathe((TX, -0.55, 0.66), [(0, 0), (0.07, 0), (0.07, 0.015), (0.03, 0.04), (0.055, 0.12), (0.06, 0.18), (0.02, 0.28), (0.012, 0.36)], brass)
    col = (0.85, 0.55, 0.16) if S == 0 else (0.80, 0.30, 0.10); sh = bpy.data.materials.new('shade'); sh.use_nodes = True; q = sh.node_tree.nodes['Principled BSDF']; q.inputs['Base Color'].default_value = (*col, 1); q.inputs['Roughness'].default_value = 0.9; q.inputs['Emission Color'].default_value = (*col, 1); q.inputs['Emission Strength'].default_value = 1.1
    lathe((TX, -0.55, 1.0), [(0.2, 0), (0.125, 0.25)], sh)
    pl = bpy.data.lights.new('lamp', 'POINT'); pl.energy = 16; pl.color = (1, 0.62, 0.3); pl.shadow_soft_size = 0.06; o = bpy.data.objects.new('lamp', pl); o.location = (TX, -0.55, 1.12); sc.collection.objects.link(o)
else:   # care home: a bed, a plain cupboard
    metal = mat('metal', (0.6, 0.62, 0.65), 0.3, 1.0); sheet = mat('sheet', (0.72, 0.75, 0.78), 0.9, noise=(6, 0.06), bump=0.6); blue = mat('blanket', (0.06, 0.15, 0.36), 0.95, noise=(8, 0.25), bump=0.7)
    box((2.3, -0.75, 0.52), (2.1, 0.95, 0.22), sheet, 0.06); box((1.9, -0.75, 0.62), (1.35, 1.0, 0.10), blue, 0.04); box((3.05, -0.75, 0.70), (0.42, 0.7, 0.16), sheet, 0.07); box((3.42, -0.75, 0.65), (0.05, 1.0, 1.0), wood, 0.02); box((1.2, -0.75, 0.5), (0.05, 1.0, 0.7), wood, 0.02); box((FX, -0.25, 0.95), (0.9, 0.5, 1.9), mat('cup', (0.42, 0.29, 0.17), 0.5, noise=(5, 0.2)), 0.012); box((FX, -0.505, 0.95), (0.008, 0.01, 1.8), dark)
    for s in (-0.06, 0.06): box((FX + s, -0.52, 1.0), (0.015, 0.03, 0.14), metal, 0.004)

# foliage outside the window: its shadow moves over the wall in every state (the leaves of the last scene)
leaf = mat('leaf', (0.03, 0.09, 0.02), 0.7); me = bpy.data.meshes.new('leaf'); me.from_pydata([(0, 0, 0), (0.035, 0.05, 0.01), (0, 0.13, 0), (-0.035, 0.05, 0.01)], [], [(0, 1, 2, 3)]); me.materials.append(leaf)
for i in range(520):
    o = bpy.data.objects.new('lf', me); cx, cy, cz = random.choice([(-6.6, -2.3, 2.9), (-6.9, -1.4, 3.5), (-6.4, -3.0, 3.6), (-6.7, -1.0, 2.5)]); o.location = (cx + random.gauss(0, 0.3), cy + random.gauss(0, 0.42), cz + random.gauss(0, 0.36)); o.rotation_euler = [random.uniform(0, 6.28) for _ in range(3)]; o.scale = [random.uniform(0.8, 1.6)] * 3; sc.collection.objects.link(o)
sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = 13 if not care else 8; sun.angle = 0.012; sun.color = (1, 0.80, 0.52) if not care else (1, 0.95, 0.86); o = bpy.data.objects.new('sun', sun); d = Vector((0.80, 0.36, -0.40)); o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o)
ar = bpy.data.lights.new('win', 'AREA'); ar.energy = 70 if not care else 130; ar.size = 1.9; ar.size_y = 2.3; ar.shape = 'RECTANGLE'; ar.color = (0.72, 0.84, 1); o = bpy.data.objects.new('win', ar); o.location = (-4.6, -1.8, 1.7); o.rotation_euler = (0, -math.pi / 2, 0); sc.collection.objects.link(o); o.visible_camera = False
fi = bpy.data.lights.new('fill', 'AREA'); fi.energy = 26 if not care else 60; fi.size = 3; fi.color = (1, 0.85, 0.68) if not care else (0.9, 0.95, 1); o = bpy.data.objects.new('fill', fi); o.location = (1.5, -5.6, 3.1); o.rotation_euler = (math.radians(38), 0, 0); sc.collection.objects.link(o)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (0.5, 0.65, 0.9, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 0.5

cd = bpy.data.cameras.new('c'); cd.lens = 26.5; cam = bpy.data.objects.new('c', cd); cam.location = (-0.32, -6.25, 1.42); cam.rotation_euler = (math.radians(89.4), 0, math.radians(0.0)); sc.collection.objects.link(cam); sc.camera = cam; cd.dof.use_dof = True; cd.dof.focus_distance = 5.4; cd.dof.aperture_fstop = 5.6
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = N; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 7; sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = 0.03; sc.cycles.sample_clamp_indirect = 6; sc.cycles.caustics_reflective = sc.cycles.caustics_refractive = False
sc.render.resolution_x = W; sc.render.resolution_y = W * 9 // 16; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = 0.35
sc.render.image_settings.file_format = 'PNG'; sc.render.filepath = OUT; bpy.ops.render.render(write_still=True)
