"""The Christmas tree's trunk: real bark, lit warm by the fairy lights, so it
shows up on the app's dark background. Renders it, then slips it into
tree.webp behind the needles.
Usage: python3 trunk.py -- ../../public/assets/xmas/tree.webp work.png
"""
import math
import sys

import bpy
import numpy as np
from mathutils import Vector, noise
from PIL import Image

TREE, WORK = sys.argv[sys.argv.index("--") + 1 :][:2]
# Where the trunk is in tree.webp (px).
X0, X1, Y0, Y1 = 394, 504, 1090, 1192
MID, HALF = 449, 32

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = "CYCLES"
sc.cycles.samples = 64
sc.cycles.use_denoising = True
sc.render.film_transparent = True
sc.view_settings.view_transform = "Standard"
S = 5
sc.render.resolution_x, sc.render.resolution_y = (X1 - X0) * S, (Y1 - Y0) * S

# One unit = 100 px of the picture. z = 0 is the trunk's foot.
H = (Y1 - Y0) / 100
N, M = 420, 260
verts, faces = [], []
for j in range(M):
    z = j / (M - 1) * (H + 0.3)
    flare = 1 + 0.30 * math.exp(-z / 0.13)
    for i in range(N):
        a = i / N * math.tau
        # Bark: long plates split by deep upright cracks, plus fine grain.
        q = Vector((math.cos(a) * 3.2, math.sin(a) * 3.2, z * 1.7))
        plate = abs(noise.noise(q * 1.5)) ** 0.6
        fine = noise.fractal(q * 5, 1.0, 2.0, 4)
        root = 0.05 * math.exp(-z / 0.16) * math.sin(a * 5 + 1)
        r = HALF / 100 * flare * (0.90 + 0.17 * plate + 0.025 * fine + root)
        verts.append((r * math.cos(a), r * math.sin(a), z))
for j in range(M - 1):
    for i in range(N):
        k = (i + 1) % N
        faces.append((j * N + i, j * N + k, (j + 1) * N + k, (j + 1) * N + i))
me = bpy.data.meshes.new("trunk")
me.from_pydata(verts, [], faces)
me.shade_smooth()
ob = bpy.data.objects.new("trunk", me)
sc.collection.objects.link(ob)
m = bpy.data.materials.new("bark")
m.use_nodes = True
b = m.node_tree.nodes["Principled BSDF"]
b.inputs["Base Color"].default_value = (0.235, 0.125, 0.066, 1)
b.inputs["Roughness"].default_value = 0.8
me.materials.append(m)


def area(loc, energy, color, size):
    d = bpy.data.lights.new("l", "AREA")
    d.energy, d.color, d.size = energy, color, size
    o = bpy.data.objects.new("l", d)
    o.location = loc
    o.rotation_euler = (Vector((0, 0, 0.4)) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    sc.collection.objects.link(o)


area((-1.7, -1.5, 1.5), 40, (1.0, 0.74, 0.46), 0.5)  # fairy lights, warm
area((1.9, -0.7, 0.9), 16, (1.0, 0.66, 0.38), 0.5)
area((0.3, -3.0, 0.5), 9, (0.85, 0.90, 1.0), 1.5)  # soft fill off the snow

cam = bpy.data.cameras.new("c")
cam.type = "ORTHO"
cam.sensor_fit = "HORIZONTAL"
cam.ortho_scale = (X1 - X0) / 100
co = bpy.data.objects.new("c", cam)
co.location = (0, -5, H / 2 - 0.03)
co.rotation_euler = (math.pi / 2, 0, 0)
sc.collection.objects.link(co)
sc.camera = co
sc.render.filepath = WORK
bpy.ops.render.render(write_still=True)

tree = Image.open(TREE).convert("RGBA")
trunk = Image.open(WORK).convert("RGBA").resize((X1 - X0, Y1 - Y0), Image.LANCZOS)
t = np.asarray(trunk, float)
# Darker up where it disappears into the branches.
v = np.clip((np.arange(Y1 - Y0) + Y0 - 1112) / 52, 0, 1)[:, None, None]
t[..., :3] *= 0.22 + 0.78 * v
a = np.asarray(tree, float).copy()
box = a[Y0:Y1, X0:X1]
# The old trunk: whatever isn't clearly a green needle there (soft-edged).
r, g = box[..., 0], box[..., 1]
yy, xx = np.mgrid[Y0:Y1, X0:X1]
there = (xx >= MID - HALF - 2) & (xx <= MID + HALF + 2) & (yy > 1106)
needle = np.clip((g - r - 5) / 9, 0, 1) * np.clip((g - 14) / 12, 0, 1)
keep = box[..., 3] / 255 * np.where(there, needle, 1)
keep = np.where(yy > 1184, 0, keep)[..., None]
ta = t[..., 3:4] / 255 * np.clip((yy - 1106) / 4, 0, 1)[..., None]
out_a = keep + ta * (1 - keep)
rgb = (box[..., :3] * keep + t[..., :3] * ta * (1 - keep)) / np.maximum(out_a, 1e-4)
box[..., :3], box[..., 3:] = rgb, out_a * 255
a[Y1:, :, 3] = 0  # nothing under the foot
Image.fromarray(a.clip(0, 255).astype("uint8")).save(TREE, quality=90, method=6)
