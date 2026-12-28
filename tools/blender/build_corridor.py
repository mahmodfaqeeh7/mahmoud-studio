"""Ep8 «الأب», c6-1..3: a cupboard in the flat opens on a hospital corridor. Path traced (Cycles).
python3 tools/blender/build_corridor.py <out dir> <frames> [width] [samples] [only frame]  -> 0000.png ...   No person is shown."""
import bpy, sys, math
from mathutils import Vector
OUT, NF = sys.argv[1], int(sys.argv[2]); W = int(sys.argv[3]) if len(sys.argv) > 3 else 1280; N = int(sys.argv[4]) if len(sys.argv) > 4 else 20; ONLY = int(sys.argv[5]) if len(sys.argv) > 5 else None
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
def mat(n, c, r=0.6, m=0.0, e=0.0, amt=0.0, s=4):
    q = bpy.data.materials.new(n); q.use_nodes = True; nt = q.node_tree; b = nt.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Roughness'].default_value = r; b.inputs['Metallic'].default_value = m
    if e: b.inputs['Emission Color'].default_value = (*c, 1); b.inputs['Emission Strength'].default_value = e
    if amt:
        x = nt.nodes.new('ShaderNodeTexNoise'); x.inputs['Scale'].default_value = s; x.inputs['Detail'].default_value = 7; tc = nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(tc.outputs['Object'], x.inputs['Vector']); mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs[6].default_value = (*[v * (1 - amt) for v in c], 1); mx.inputs[7].default_value = (*[min(1, v * (1 + amt)) for v in c], 1); nt.links.new(x.outputs['Fac'], mx.inputs[0]); nt.links.new(mx.outputs[2], b.inputs['Base Color'])
    return q
def box(p, s, m, bev=0.0, parent=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=p); o = bpy.context.object; o.scale = s; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); o.data.materials.append(m)
    if bev: k = o.modifiers.new('b', 'BEVEL'); k.width = bev; k.segments = 3
    if parent: o.parent = parent; o.location = Vector(p) - parent.location
    return o
wood = mat('wood', (0.20, 0.095, 0.042), 0.4, amt=0.35, s=7); green = mat('wall', (0.13, 0.235, 0.21), 0.85, amt=0.1, s=1.4); brass = mat('brass', (0.6, 0.42, 0.16), 0.25, 1)
# the flat: wall with a built-in cupboard, opening 1.7 x 2.25
box((-2.85, 0, 1.5), (4, 0.12, 3.2), green); box((2.85, 0, 1.5), (4, 0.12, 3.2), green); box((0, 0, 2.72), (1.7, 0.12, 0.9), green); box((0, -3, -0.03), (9, 6.2, 0.06), mat('floor', (0.13, 0.06, 0.025), 0.35, amt=0.3, s=3))
for x in (-0.9, 0.9): box((x, -0.07, 1.15), (0.12, 0.08, 2.34), wood, 0.01)
box((0, -0.07, 2.32), (1.96, 0.1, 0.13), wood, 0.012)
hinge = []
for sx in (-1, 1):
    e = bpy.data.objects.new('h', None); sc.collection.objects.link(e); e.location = (sx * 0.84, -0.06, 0); hinge.append(e); c = sx * 0.42
    box((c, -0.06, 1.13), (0.835, 0.04, 2.24), wood, 0.006, e)
    for z0, h in ((0.55, 0.85), (1.62, 1.05)): box((c, -0.085, z0), (0.60, 0.015, h), wood, 0.014, e); box((c, -0.094, z0), (0.50, 0.012, h - 0.1), wood, 0.012, e)
    box((sx * 0.06, -0.115, 1.12), (0.02, 0.05, 0.16), brass, 0.008, e)
# the corridor
L = 17; pale = mat('pale', (0.55, 0.66, 0.64), 0.6, amt=0.05, s=2); low = mat('low', (0.22, 0.40, 0.40), 0.5, amt=0.06, s=2); fl = mat('vinyl', (0.38, 0.43, 0.43), 0.13, amt=0.12, s=5); metal = mat('metal', (0.6, 0.62, 0.64), 0.3, 1); door = mat('door', (0.30, 0.36, 0.38), 0.45)
box((0, L / 2, -0.03), (2.6, L, 0.06), fl); box((0, L / 2, 2.72), (2.6, L, 0.06), mat('ceil', (0.62, 0.64, 0.62), 0.9))
for s in (-1, 1):
    box((s * 1.32, L / 2, 1.9), (0.06, L, 1.7), pale); box((s * 1.31, L / 2, 0.52), (0.06, L, 1.06), low); box((s * 1.24, L / 2, 1.03), (0.05, L, 0.10), metal, 0.02); box((s * 1.28, L / 2, 0.06), (0.03, L, 0.12), mat('sk', (0.10, 0.14, 0.15), 0.5))
    for k in range(4):
        y = 2.6 + k * 3.7 + (0.9 if s > 0 else 0); box((s * 1.265, y, 1.06), (0.05, 1.02, 2.12), door, 0.006); box((s * 1.235, y, 1.5), (0.01, 0.2, 0.6), mat('gl', (0.03, 0.05, 0.06), 0.1)); box((s * 1.22, y - 0.38, 1.02), (0.05, 0.12, 0.03), metal, 0.005)
tubes = []
for k in range(6):
    y = 1.4 + k * 2.8; box((0, y, 2.685), (0.66, 1.26, 0.02), metal); o = box((0, y, 2.672), (0.58, 1.18, 0.012), mat(f'tube{k}', (0.80, 0.95, 0.92), 0.5, e=5)); tubes.append(o)
# a trolley and an empty wheelchair-like chair for scale
box((-0.95, 6.6, 0.82), (0.44, 0.8, 0.03), metal, 0.006); box((-0.95, 6.6, 0.30), (0.44, 0.8, 0.03), metal, 0.006)
for dx in (-0.2, 0.2):
    for dy in (-0.37, 0.37): box((-0.95 + dx, 6.6 + dy, 0.42), (0.022, 0.022, 0.82), metal)
box((-0.95, 6.5, 0.89), (0.3, 0.34, 0.11), mat('cloth', (0.7, 0.74, 0.74), 0.95, amt=0.06, s=9), 0.03)
# the room at the end: warm light, a bed, a curtain. Nobody's face.
box((-1.02, L, 1.36), (0.62, 0.1, 2.8), pale); box((1.02, L, 1.36), (0.62, 0.1, 2.8), pale); box((0, L, 2.48), (1.42, 0.1, 0.56), pale); box((0, L + 4.2, 1.4), (5, 0.1, 3), mat('back', (0.72, 0.60, 0.42), 0.9)); box((0, L + 2.2, -0.031), (5, 4.4, 0.06), fl); box((0, L + 2, 2.75), (5, 4.4, 0.06), pale)
sheet = mat('sheet', (0.82, 0.80, 0.74), 0.95, amt=0.08, s=8); box((0, L + 1.9, 0.62), (0.98, 2.0, 0.22), sheet, 0.08); box((0, L + 2.75, 0.80), (0.7, 0.4, 0.15), sheet, 0.07); box((0, L + 0.86, 0.50), (1.02, 0.04, 0.34), metal, 0.01)
bpy.ops.mesh.primitive_uv_sphere_add(radius=1, location=(0, L + 1.8, 0.74)); o = bpy.context.object; o.scale = (0.30, 0.86, 0.17); o.data.materials.append(sheet); [setattr(p, 'use_smooth', True) for p in o.data.polygons]
def lamp(t, p, e, c, size, rot=(0, 0, 0)):
    l = bpy.data.lights.new('l', t); l.energy = e; l.color = c
    if t == 'AREA': l.size = size
    else: l.shadow_soft_size = size
    o = bpy.data.objects.new('l', l); o.location = p; o.rotation_euler = rot; sc.collection.objects.link(o); return l
lamp('AREA', (0, L + 2.6, 2.6), 62, (1, 0.70, 0.38), 0.9); lamp('POINT', (-1.9, -2.6, 1.7), 60, (1, 0.62, 0.32), 0.15); lamp('AREA', (0, -4.5, 2.9), 9, (0.55, 0.7, 1), 2.5, (math.radians(30), 0, 0))
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[1].default_value = 0.02
cd = bpy.data.cameras.new('c'); cd.lens = 24; cam = bpy.data.objects.new('c', cd); sc.collection.objects.link(cam); sc.camera = cam
sc.render.engine = 'CYCLES'; sc.cycles.samples = N; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 6; sc.cycles.sample_clamp_indirect = 4; sc.cycles.caustics_reflective = sc.cycles.caustics_refractive = False; sc.render.use_persistent_data = True
sc.render.resolution_x = W; sc.render.resolution_y = W * 9 // 16; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = 0.4; sc.render.image_settings.file_format = 'PNG'
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(min(1, max(0, (x - a) / (b - a))))
for i in range(NF) if ONLY is None else [ONLY]:
    t = i / (NF - 1); o = sm(0.02, 0.34, t); d = sm(0.16, 1.0, t)
    hinge[0].rotation_euler = (0, 0, -math.radians(112) * o); hinge[1].rotation_euler = (0, 0, math.radians(104) * sm(0.05, 0.38, t))
    cam.location = (0.03 * math.sin(t * 9), -2.75 + d * 13.2, 1.52 + 0.012 * math.sin(t * 26)); cam.rotation_euler = (math.radians(88.6), 0, math.radians(0.5 * math.sin(t * 5)))
    on = 0.25 + 0.75 * (math.sin(i * 1.7) * math.sin(i * 0.9 + 1) > -0.25); tubes[2].active_material.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 5 * on
    sc.render.filepath = f'{OUT}/{i:04d}.png'; bpy.ops.render.render(write_still=True)
