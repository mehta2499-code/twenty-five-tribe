"""The gold star on top of the Christmas tree. Run: OUT=/tmp/x python3 xmasstar.py"""
import math
import os

import bpy
from mathutils import Vector

OUT = os.environ.get("OUT", "/tmp/25-assets")
SAMPLES = int(os.environ.get("SAMPLES", "128"))

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = "CYCLES"
sc.cycles.device = "CPU"
sc.cycles.samples = SAMPLES
sc.cycles.use_denoising = True
sc.render.film_transparent = True
sc.render.resolution_x = sc.render.resolution_y = 320
sc.view_settings.view_transform = "Standard"
world = bpy.data.worlds.new("w")
sc.world = world
world.use_nodes = True
bg = world.node_tree.nodes["Background"]
bg.inputs[0].default_value = (0.5, 0.36, 0.2, 1)
bg.inputs[1].default_value = 0.6

# A five-point star with bevelled, faceted arms (raised ridge down each arm).
R, r, D = 1.0, 0.42, 0.28
verts = [(0, -D, 0), (0, D * 0.6, 0)]
for k in range(10):
    a = math.pi / 2 + k * math.pi / 5
    rr = R if k % 2 == 0 else r
    verts.append((math.cos(a) * rr, 0, math.sin(a) * rr))
faces = []
for k in range(10):
    a, b = 2 + k, 2 + (k + 1) % 10
    faces.append((0, a, b))
    faces.append((1, b, a))
me = bpy.data.meshes.new("star")
me.from_pydata(verts, [], faces)
star = bpy.data.objects.new("star", me)
sc.collection.objects.link(star)
bev = star.modifiers.new("b", "BEVEL")
bev.width = 0.025
bev.segments = 3

m = bpy.data.materials.new("gold")
m.use_nodes = True
p = m.node_tree.nodes["Principled BSDF"]
p.inputs["Base Color"].default_value = (1.0, 0.6, 0.14, 1)
p.inputs["Metallic"].default_value = 1.0
p.inputs["Roughness"].default_value = 0.14
p.inputs["Emission Color"].default_value = (1.0, 0.75, 0.35, 1)
p.inputs["Emission Strength"].default_value = 0.4
star.data.materials.append(m)


def area(name, loc, energy, color, size):
    d = bpy.data.lights.new(name, "AREA")
    d.energy, d.color, d.size = energy, color, size
    o = bpy.data.objects.new(name, d)
    o.location = loc
    sc.collection.objects.link(o)
    o.rotation_euler = (Vector((0, 0, 0)) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()


area("key", (-3, -4, 4), 500, (1, 0.95, 0.85), 2)
area("fill", (4, -3, -1), 200, (1, 0.85, 0.7), 3)
area("rim", (0, 4, 2), 300, (1, 1, 1), 2)

cam = bpy.data.cameras.new("cam")
cam.type = "ORTHO"
cam.ortho_scale = 2.3
co = bpy.data.objects.new("cam", cam)
sc.collection.objects.link(co)
co.location = (0.9, -8, 0.6)
co.rotation_euler = (Vector((0, 0, 0.02)) - co.location).to_track_quat("-Z", "Y").to_euler()
sc.camera = co
os.makedirs(OUT, exist_ok=True)
sc.render.filepath = os.path.join(OUT, "star.png")
bpy.ops.render.render(write_still=True)
