"""Ep9: an empty gym (treadmills, dumbbells, night city), same warm lamp against blue night as the desk. python3 tools/blender/build_gym.py out.jpg [width] [samples]"""
import math, random, sys
import bpy
from mathutils import Vector
out, W, S = sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 1920, int(sys.argv[3]) if len(sys.argv) > 3 else 40
bpy.ops.wm.read_factory_settings(use_empty=True); random.seed(4); sc = bpy.context.scene
def mat(n, c, r=.5, m=0, e=0):
    x = bpy.data.materials.new(n); x.use_nodes = True; b = x.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Roughness'].default_value = r; b.inputs['Metallic'].default_value = m
    if e: b.inputs['Emission Color'].default_value = (*c, 1); b.inputs['Emission Strength'].default_value = e
    return x
NAVY, WALL, FLOOR, BLK, OR, MET, GLOW, SCR, NIGHT, BELT = mat('n', (.025, .05, .16), .4), mat('w', (.10, .15, .32), .8), mat('f', (.06, .07, .12), .32), mat('b', (.018, .02, .03), .45), mat('o', (1, .2, .01), .4), mat('m', (.55, .58, .65), .28, 1), mat('g', (1, .55, .2), .5, 0, 9), mat('s', (.25, .55, 1), .5, 0, 3.2), mat('sky', (.02, .04, .13), .9, 0, .8), mat('belt', (.03, .03, .035), .75)
def box(x, y, z, sx, sy, sz, m, rx=0, rz=0, bev=.02):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z), rotation=(rx, 0, rz)); o = bpy.context.object; o.scale = (sx, sy, sz); bpy.ops.object.transform_apply(location=False, rotation=False); o.data.materials.append(m)
    if bev: k = o.modifiers.new('b', 'BEVEL'); k.width = min(bev, min(sx, sy, sz) * .45); k.segments = 3
    return o
def rod(a, b, r, m):
    a, b = Vector(a), Vector(b); d = b - a; bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=d.length, location=(a + b) / 2, vertices=24); o = bpy.context.object; o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
box(0, 0, -.05, 16, 14, .1, FLOOR, bev=0); box(0, 4.5, 2.2, 16, .1, 4.4, WALL, bev=0); box(-7, 0, 2.2, .1, 14, 4.4, WALL, bev=0)
# big window with a night city
box(1.2, 4.42, 2.25, 8.4, .04, 2.5, NIGHT, bev=0)
for i in range(26):
    h = random.uniform(.4, 1.7); x = -2.8 + i * .32; box(x, 4.38, 1.02 + h / 2, .3, .03, h, NAVY, bev=0)
    for k in range(int(h / .17)):
        if random.random() < .38: box(x + random.choice([-.07, .07]), 4.355, 1.1 + k * .17, .055, .01, .07, GLOW, bev=0)
for i in range(6): box(-3 + i * 1.68, 4.34, 2.25, .07, .08, 2.6, BLK)
for z in (.98, 3.52): box(1.2, 4.34, z, 8.5, .1, .08, BLK)
def mill(x, on):
    box(x, 1.7, .14, .86, 2.1, .2, BLK, bev=.05); box(x, 1.62, .25, .58, 1.86, .03, BELT, bev=.01); box(x - .36, 1.62, .27, .09, 1.9, .05, OR); box(x + .36, 1.62, .27, .09, 1.9, .05, OR); box(x, 2.68, .3, .8, .34, .34, NAVY, bev=.08)
    for s in (-1, 1): rod((x + s * .38, 2.6, .3), (x + s * .38, 2.84, 1.42), .035, MET); rod((x + s * .38, 2.78, 1.2), (x + s * .38, 1.95, 1.12), .03, BLK)
    box(x, 2.82, 1.5, .84, .09, .48, BLK, rx=-.32, bev=.05); box(x, 2.765, 1.52, .62, .015, .3, SCR if on else NAVY, rx=-.32, bev=.01)
for i in range(4): mill(-1.7 + i * 1.72, i == 1)
# dumbbell rack on the left wall
for z in (.42, .92):
    box(-5.1, 2.9, z, 2.7, .55, .06, MET); 
    for i in range(6):
        x = -6.2 + i * .44; r = .1 + i * .008; rod((x, 2.72, z + .16), (x, 3.08, z + .16), .025, MET)
        for y in (2.72, 3.08): rod((x, y - .07, z + .16), (x, y + .07, z + .16), r, OR if (i + int(z > .5)) % 3 == 0 else BLK)
for x in (-6.45, -3.75): box(x, 2.9, .55, .07, .6, 1.1, BLK)
# kettlebell and a forgotten towel + bottle in front
bpy.ops.mesh.primitive_uv_sphere_add(radius=.2, location=(-3.2, .5, .2)); bpy.context.object.data.materials.append(OR); bpy.ops.object.shade_smooth()
bpy.ops.mesh.primitive_torus_add(major_radius=.12, minor_radius=.032, location=(-3.2, .5, .44), rotation=(math.pi / 2, 0, .3)); bpy.context.object.data.materials.append(OR); bpy.ops.object.shade_smooth()
for i in range(3): box(-1.6 + i * 3.1, 2.4, 3.95, 1.9, .09, .05, GLOW, bev=0)
def area(x, y, z, sx, e, c, t):
    l = bpy.data.lights.new('l', 'AREA'); l.size = sx; l.energy = e; l.color = c; o = bpy.data.objects.new('l', l); o.location = (x, y, z); o.rotation_euler = (Vector(t) - o.location).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o)
area(-1.5, .6, 3.8, 2.2, 190, (1, .62, .32), (-1, 2, 0)); area(4.5, -3, 3.6, 3, 230, (.35, .5, 1), (0, 2, .6)); area(-5.6, 0, 3.4, 1.4, 110, (1, .6, .3), (-5, 3, .6)); area(1.5, 4.1, 2.6, 5, 70, (.3, .45, 1), (0, 0, .4))
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.05, .08, .2, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .5
c = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', c); co.location = (-2.9, -5.1, 1.75); co.rotation_euler = (Vector((-.55, 2.6, 1.32)) - co.location).to_track_quat('-Z', 'Y').to_euler(); c.lens = 30; sc.collection.objects.link(co); sc.camera = co
sc.render.engine = 'CYCLES'; sc.cycles.samples = S; sc.cycles.use_denoising = True; sc.render.resolution_x = W; sc.render.resolution_y = W * 9 // 16; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = .35
sc.render.image_settings.file_format = 'JPEG'; sc.render.image_settings.quality = 92; sc.render.filepath = out; bpy.ops.render.render(write_still=True)
