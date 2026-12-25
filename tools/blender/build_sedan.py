"""Old boxy 80s sedan (our own generic design, no brand) as a GLB for Three.js. +z = nose after export, wheels on y=0.
  python3 tools/blender/build_sedan.py <out.glb>
Materials: Paint Glass Chrome Black Rubber Lens Amber Plate Inside (recoloured per car in Three)."""
import sys, math, bpy, bmesh, mathutils
OUT = sys.argv[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
def M(n, c, r, m=0., a=1.):
    x = bpy.data.materials.new(n); x.use_nodes = True; b = x.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Roughness'].default_value = r; b.inputs['Metallic'].default_value = m; b.inputs['Alpha'].default_value = a; return x
MT = {'Paint': M('Paint', (.35, .05, .05), .3, .3), 'Glass': M('Glass', (.02, .03, .04), .05, 0, .45), 'Chrome': M('Chrome', (.75, .76, .78), .16, 1), 'Black': M('Black', (.015, .015, .017), .55),
      'Rubber': M('Rubber', (.012, .012, .012), .9), 'Lens': M('Lens', (1, .95, .85), .1), 'Amber': M('Amber', (.9, .3, .02), .25), 'Plate': M('Plate', (.85, .85, .82), .6), 'Inside': M('Inside', (.03, .028, .026), .95)}
def obj(name, vs, fs, mat, bevel=0, seg=3, smooth=True, sub=0):
    # author space: x right, y up, z nose  ->  blender (x, -z, y)
    me = bpy.data.meshes.new(name); me.from_pydata([(x, -z, y) for x, y, z in vs], [], fs); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    me.materials.append(MT[mat])
    if sub: s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = sub
    if bevel: b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = seg; b.limit_method = 'ANGLE'; b.angle_limit = .5; b.harden_normals = False
    if smooth: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    return o
def box(name, c, s, mat, bevel=.01, rot=None):
    vs = [(c[0] + dx * s[0] / 2, c[1] + dy * s[1] / 2, c[2] + dz * s[2] / 2) for dx in (-1, 1) for dy in (-1, 1) for dz in (-1, 1)]
    if rot:
        a, b = rot; ca, sa, cb, sb = math.cos(a), math.sin(a), math.cos(b), math.sin(b); q = []
        for x, y, z in vs:
            x, y, z = x - c[0], y - c[1], z - c[2]; y, z = y * ca - z * sa, y * sa + z * ca; x, y = x * cb - y * sb, x * sb + y * cb; q.append((x + c[0], y + c[1], z + c[2]))
        vs = q
    return obj(name, vs, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], mat, bevel)
def cyl(name, c, r, d, mat, axis='x', n=40, r2=None, bevel=.0):
    vs, r2 = [], r if r2 is None else r2
    for s, rr in ((-1, r), (1, r2)):
        for i in range(n):
            a = 2 * math.pi * i / n; u, v = rr * math.cos(a), rr * math.sin(a); vs.append((c[0] + s * d / 2, c[1] + u, c[2] + v) if axis == 'x' else (c[0] + u, c[1] + v, c[2] + s * d / 2))
    return obj(name, vs, [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], mat, bevel)
def loft(name, secs, mat, bevel, close=True):
    n = len(secs[0]); vs = [p for s in secs for p in s]; fs = []
    for i in range(len(secs) - 1):
        for j in range(n): fs.append((i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j))
    if close: fs += [tuple(range(n)), tuple(range((len(secs) - 1) * n, len(secs) * n))]
    return obj(name, vs, fs, mat, bevel, 4)
# ---------- lower body ----------
def sec(z, w, h, crown=.02, sill=.27):
    half = [(0, h + crown), (.45 * w, h + crown * .85), (.8 * w, h + crown * .3), (.93 * w, h - .012), (.985 * w, h - .05), (w, h - .15), (1.0 * w, .56), (.985 * w, .42), (.95 * w, sill)]
    return [(x, y, z) for x, y in half] + [(-x, y, z) for x, y in reversed(half[1:])]
body = loft('Body', [sec(*a) for a in [(2.2, .80, .80, .012, .34), (2.12, .845, .845, .018, .30), (1.7, .868, .885, .022), (1.2, .875, .91, .022), (.78, .88, .93, .015), (.2, .885, .94, 0), (-.6, .885, .94, 0), (-1.45, .88, .93, .01), (-1.9, .872, .915, .018), (-2.2, .85, .89, .012, .30), (-2.28, .81, .85, .01, .34)]], 'Paint', .022)
for z in (1.36, -1.36):
    c = cyl('cut', (0, .335, z), .375, 2.4, 'Black', n=56); b = body.modifiers.new('w', 'BOOLEAN'); b.object = c; b.operation = 'DIFFERENCE'; b.solver = 'EXACT'; c.hide_render = True
    box('well', (0, .48, z), (1.55, .42, .8), 'Inside', 0)
    for s in (-1, 1):
        cyl('tire', (s * .745, .315, z), .315, .2, 'Rubber', bevel=.03); cyl('rim', (s * .85, .315, z), .2, .02, 'Chrome', bevel=.006); cyl('hub', (s * .862, .315, z), .075, .03, 'Black', bevel=.008)
        for k in range(8): a = k * math.pi / 4; box('slot', (s * .861, .315 + .135 * math.cos(a), z + .135 * math.sin(a)), (.012, .05, .035), 'Black', .004)
box('floor', (0, .3, 0), (1.5, .1, 4.1), 'Inside', 0)
# ---------- greenhouse: roof skin, pillars, glass ----------
A, Bp, Cc, Dd = (.72, .935), (.02, 1.385), (-1.0, 1.385), (-1.62, .93)   # (z, y): windshield base/top, rear window top/base
wb, wt = .80, .615
loft('Roof', [[(-w * k, y + c, z) for k, c in ((1, 0), (.9, .022), (.5, .038), (0, .043))] + [(w * k, y + c, z) for k, c in ((.5, .038), (.9, .022), (1, 0))] + [(w * .97, y - .035, z), (-w * .97, y - .035, z)] for z, y, w in [(.05, 1.37, .62), (-.12, 1.392, .625), (-.5, 1.40, .628), (-.9, 1.392, .625), (-1.04, 1.37, .615)]], 'Paint', .012)
def bar(p, q, w, d, mat='Paint', n='pillar'):
    (x0, y0, z0), (x1, y1, z1) = p, q
    vs = [(x + a * w / 2, y, z + b * d / 2) for x, y, z in (p, q) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    return obj(n, vs, [(0, 1, 2, 3), (4, 7, 6, 5)] + [(i, (i + 1) % 4, 4 + (i + 1) % 4, 4 + i) for i in range(4)], mat, .008)
for s in (-1, 1):
    bar((s * wb, A[1] - .02, A[0]), (s * wt, Bp[1], Bp[0]), .05, .085); bar((s * (wb + .005), .93, -.42), (s * (wt + .005), 1.38, -.46), .035, .07, 'Black'); bar((s * wb, .92, Dd[0] + .1), (s * wt, 1.38, Cc[0]), .05, .2)
    bar((s * .815, .945, .74), (s * .815, .945, -1.55), .02, .02, 'Chrome', 'belt')
    obj('sideglass', [(s * (wb - .005), .93, .66), (s * (wt - .005), 1.375, 0), (s * (wt - .005), 1.375, -1.0), (s * (wb - .005), .93, -1.5)], [(0, 1, 2, 3)], 'Glass')
    for z in (.62, -.42, -1.32): bar((s * .8865, .36 if z > -1 else .74, z), (s * .8865, .9, z), .004, .007, 'Black', 'seam')
    bar((s * .888, .60, 1.0), (s * .888, .60, -1.0), .014, .045, 'Black', 'rub'); bar((s * .8885, .60, 1.95), (s * .8885, .60, 1.76), .012, .045, 'Black', 'rub2')
    for z in (-.3, -1.18): box('handle', (s * .895, .80, z), (.02, .022, .13), 'Chrome', .006)
    box('mirror', (s * .95, .985, .55), (.17, .105, .06), 'Black', .02); box('mirrorarm', (s * .86, .955, .57), (.08, .025, .03), 'Black', .005)
def pane(n, z0, y0, w0, z1, y1, w1, bow):
    vs, fs, N = [], [], 12
    for zz, yy, ww in ((z0, y0, w0), (z1, y1, w1)):
        for i in range(N + 1): u = i / N * 2 - 1; vs.append((u * ww, yy, zz + bow * (1 - u * u)))
    for i in range(N): fs.append((i, i + 1, N + 2 + i, N + 1 + i))
    return obj(n, vs, fs, 'Glass')
pane('windshield', A[0] + .01, A[1], wb - .03, Bp[0] + .02, Bp[1], wt - .02, .05); pane('rearglass', Dd[0], Dd[1], wb - .04, Cc[0], Cc[1], wt - .02, -.04)
bar((-.78, .94, .79), (.78, .94, .79), .03, .05, 'Black', 'cowl')
for x, a in ((-.5, .34), (.12, .34)):   # wipers, parked low on the glass
    bar((x, .965, .755), (x + .5, 1.02, .70), .014, .014, 'Black', 'wiper')
# ---------- interior + driver ----------
box('dash', (0, .88, .55), (1.4, .16, .3), 'Inside', .04); 
for s in (-1, 1): box('seat', (s * .36, .85, -.35), (.5, .62, .16), 'Inside', .06); box('rest', (s * .36, 1.22, -.36), (.24, .16, .09), 'Inside', .04)
box('bench', (0, .85, -1.2), (1.3, .5, .16), 'Inside', .06)
bpy.ops.mesh.primitive_torus_add(major_radius=.18, minor_radius=.013, location=(.36, -.36, 1.02), rotation=(math.radians(68), 0, 0)); bpy.context.object.data.materials.append(MT['Black']); bpy.context.object.name = 'wheel'
def blob(n, c, r, mat='Inside'):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1, segments=28, ring_count=18, location=(c[0], -c[2], c[1])); o = bpy.context.object; o.scale = (r[0], r[2], r[1]); o.data.materials.append(MT[mat]); o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); o.name = n
blob('head', (.36, 1.2, -.12), (.082, .115, .1)); blob('neck', (.36, 1.08, -.15), (.055, .09, .06)); blob('torso', (.36, .86, -.17), (.23, .24, .14))
# ---------- face: panel, grille, lamps, bumper, plate ----------
box('facepanel', (0, .665, 2.185), (1.56, .235, .07), 'Black', .012)
box('grillframe', (0, .675, 2.215), (.62, .235, .05), 'Chrome', .012); box('grillhole', (0, .672, 2.232), (.565, .185, .03), 'Black', .004)
for i in range(6): box('slat', (0, .598 + i * .03, 2.243), (.56, .006, .02), 'Chrome', .002)
box('bar', (0, .672, 2.25), (.022, .2, .02), 'Chrome', .004)
for s in (-1, 1):
    box('bezel', (s * .52, .672, 2.21), (.37, .21, .05), 'Chrome', .014); box('bowl', (s * .52, .672, 2.226), (.335, .176, .03), 'Black', .008)
    for k, dx in enumerate((-.082, .082)):
        cyl('ring', (s * .52 + dx, .672, 2.232), .079, .035, 'Chrome', 'z', bevel=.005); cyl('LensOut' if k == (s > 0) else 'LensIn', (s * .52 + dx, .672, 2.248), .068, .02, 'Lens', 'z', bevel=.006)
    box('amber', (s * .765, .672, 2.175), (.09, .18, .1), 'Amber', .016)
    cyl('fog', (s * .5, .345, 2.215), .05, .05, 'Black', 'z', bevel=.005)
box('bumper', (0, .475, 2.255), (1.74, .125, .13), 'Chrome', .03); box('bumperrub', (0, .48, 2.322), (1.7, .04, .02), 'Black', .008)
for s in (-1, 1): box('bumperside', (s * .875, .475, 2.05), (.05, .125, .42), 'Chrome', .02); box('over', (s * .33, .47, 2.325), (.055, .15, .05), 'Black', .015)
box('Plate', (0, .355, 2.27), (.5, .115, .015), 'Plate', .004); box('valance', (0, .33, 2.15), (1.5, .14, .1), 'Black', .02)
# back
box('rbumper', (0, .475, -2.31), (1.74, .125, .12), 'Chrome', .03)
for s in (-1, 1): box('Tail', (s * .62, .70, -2.262), (.36, .17, .04), 'Amber', .012)
# apply + join by material
dg = bpy.context.evaluated_depsgraph_get(); groups = {}
for o in list(bpy.data.objects):
    if o.name.startswith('cut'): continue
    me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); me.transform(o.matrix_world); m = me.materials[0].name if me.materials else 'Black'
    w = o.name.split('.')[0] in ('tire', 'rim', 'hub', 'slot')   # wheels stay separate, one object per axle, origin on the axle
    ax = (1.36 if sum(v.co.y for v in me.vertices) < 0 else -1.36) if w else 0
    if w: me.transform(mathutils.Matrix.Translation((0, ax, -.315)))
    groups.setdefault((m, ax), []).append(me)
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
for (m, ax), ms in groups.items():
    bm = bmesh.new()
    for me in ms: bm.from_mesh(me)
    for f in bm.faces: f.material_index = 0; f.smooth = True
    me = bpy.data.meshes.new(m); bm.to_mesh(me); bm.free(); me.materials.append(MT[m]); o = bpy.data.objects.new((f'Wheel{"F" if ax > 0 else "R"}_' if ax else '') + m, me); o.location = (0, -ax, .315) if ax else (0, 0, 0); bpy.context.collection.objects.link(o)
    bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.shade_smooth_by_angle(angle=math.radians(32)); o.select_set(False)
    for md in list(o.modifiers): bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_apply(modifier=md.name)
    print(m, len(o.data.vertices))
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_yup=True, export_draco_mesh_compression_enable=False)
