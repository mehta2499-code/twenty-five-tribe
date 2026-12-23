"""The Christmas Day tree: a photoreal fir, rendered once.

Run: OUT=/tmp/x python3 tree.py   (needs the `bpy` module, or blender -b -P tree.py)

Writes tree.png (900x1200, transparent) and bulbs.json (where each fairy
light lands in the picture, so the app can add a soft glow on top).
Camera framing is fixed so the app knows the tree's outline:
  tip at 6% from the top, foliage base at about 91%, widest half-width 44%.
"""
import json
import math
import os
import random

import bpy

OUT = os.environ.get("OUT", "/tmp/25-assets")
SAMPLES = int(os.environ.get("SAMPLES", "128"))
W_PX, H_PX = 900, 1200
SCALE = 4.8  # world units across the picture's height
TOP_Z = 4.688  # world height at the top edge of the picture
PX = H_PX / SCALE

TIP_Z, BASE_Z, MAX_R = 4.4, 0.42, 1.6
random.seed(25)


def radius_at(z):
    return MAX_R * max(0.0, (TIP_Z - z) / (TIP_Z - BASE_Z))


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    sc.cycles.device = "CPU"
    sc.cycles.samples = SAMPLES
    sc.cycles.use_adaptive_sampling = True
    try:
        sc.cycles.use_denoising = True
        sc.cycles.denoiser = "OPENIMAGEDENOISE"
    except Exception:
        pass
    sc.render.film_transparent = True
    sc.render.resolution_x = W_PX
    sc.render.resolution_y = H_PX
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGBA"
    sc.view_settings.view_transform = "AgX"
    world = bpy.data.worlds.new("w")
    sc.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes["Background"]
    bg.inputs[0].default_value = (0.02, 0.02, 0.035, 1)
    bg.inputs[1].default_value = 0.4


def needle_material():
    m = bpy.data.materials.new("needles")
    m.use_nodes = True
    nt = m.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    attr = nt.nodes.new("ShaderNodeAttribute")
    attr.attribute_name = "col"
    p = nt.nodes.new("ShaderNodeBsdfPrincipled")
    p.inputs["Roughness"].default_value = 0.5
    tr = nt.nodes.new("ShaderNodeBsdfTranslucent")
    mix = nt.nodes.new("ShaderNodeMixShader")
    mix.inputs[0].default_value = 0.22
    nt.links.new(attr.outputs["Color"], p.inputs["Base Color"])
    nt.links.new(attr.outputs["Color"], tr.inputs["Color"])
    nt.links.new(p.outputs[0], mix.inputs[1])
    nt.links.new(tr.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], out.inputs[0])
    return m


def simple(name, color, rough=0.6, emit=None, strength=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    p = m.node_tree.nodes["Principled BSDF"]
    p.inputs["Base Color"].default_value = (*color, 1)
    p.inputs["Roughness"].default_value = rough
    if emit:
        p.inputs["Emission Color"].default_value = (*emit, 1)
        p.inputs["Emission Strength"].default_value = strength
    return m


def build():
    verts, faces, cols = [], [], []

    def needle(p, d, side, length, width, col):
        # A thin blade from p along d, flat across `side`.
        i = len(verts)
        verts.append((p[0] - side[0] * width, p[1] - side[1] * width, p[2] - side[2] * width))
        verts.append((p[0] + side[0] * width, p[1] + side[1] * width, p[2] + side[2] * width))
        verts.append((p[0] + d[0] * length, p[1] + d[1] * length, p[2] + d[2] * length))
        faces.append((i, i + 1, i + 2))
        cols.append(col)

    def norm(v):
        l = math.sqrt(sum(c * c for c in v)) or 1
        return tuple(c / l for c in v)

    def cross(a, b):
        return (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])

    def shade(tip):
        g = random.random()
        base = (0.018 + 0.03 * g, 0.075 + 0.07 * g, 0.03 + 0.03 * g)
        if tip:
            base = (base[0] * 1.6 + 0.02, base[1] * 1.5 + 0.03, base[2] * 1.3)
        return base

    def twig(start, d, length, density=0.0085):
        # Needles all along a twig, pointing forward and out on both sides, a few up.
        d = norm(d)
        up = (0, 0, 1)
        side = norm(cross(d, up))
        upn = norm(cross(side, d))
        n = max(2, int(length / density))
        for k in range(n):
            s = k / n
            p = (start[0] + d[0] * length * s, start[1] + d[1] * length * s, start[2] + d[2] * length * s)
            nl = 0.115 * (1 - 0.3 * s) * (0.8 + 0.4 * random.random())
            tip = s > 0.78
            for sgn in (-1, 1):
                a = random.uniform(0.7, 1.1)
                dirv = norm(tuple(d[j] * math.cos(a) + side[j] * sgn * math.sin(a) + upn[j] * random.uniform(-0.25, 0.35) for j in range(3)))
                needle(p, dirv, upn, nl, 0.0045, shade(tip))
            if random.random() < 0.6:
                dirv = norm(tuple(d[j] * 0.6 + upn[j] * 0.8 + side[j] * random.uniform(-0.4, 0.4) for j in range(3)))
                needle(p, dirv, side, nl * 0.85, 0.0045, shade(tip))

    bulbs = []
    levels = 62
    for li in range(levels):
        t = li / (levels - 1)
        z = BASE_Z + t * (TIP_Z - 0.12 - BASE_Z) + random.uniform(-0.03, 0.03)
        R = radius_at(z)
        nb = int(7 + 11 * (1 - t))
        off = random.random() * 2 * math.pi
        for b in range(nb):
            a = off + b / nb * 2 * math.pi + random.uniform(-0.2, 0.2)
            L = R * random.uniform(0.88, 1.05) + 0.08
            dx, dy = math.cos(a), math.sin(a)
            # The branch: out from the trunk, rising then drooping under its weight.
            steps = max(3, int(L / 0.09))
            pts = []
            for k in range(steps + 1):
                s = k / steps
                pts.append((dx * L * s, dy * L * s, z + 0.12 * L * s - 0.32 * L * s * s))
            for k in range(steps):
                p0, p1 = pts[k], pts[k + 1]
                seg = math.dist(p0, p1)
                d = tuple(p1[j] - p0[j] for j in range(3))
                twig(p0, d, seg)
                s = k / steps
                # Side twigs, shorter towards the branch tip.
                if k % 2 == 0 and s > 0.15:
                    for sgn in (-1, 1):
                        ta = a + sgn * random.uniform(0.6, 1.0)
                        tl = L * 0.3 * (1 - s) + 0.06
                        twig(p0, (math.cos(ta), math.sin(ta), random.uniform(-0.35, 0.05)), tl)
            # Some branches carry a fairy light out near their tip.
            if random.random() < 0.26 and t < 0.95:
                s = random.uniform(0.55, 0.9)
                bp = (dx * L * s, dy * L * s, z + 0.12 * L * s - 0.32 * L * s * s + 0.02)
                bulbs.append(bp)

    me = bpy.data.meshes.new("needles")
    me.from_pydata(verts, [], faces)
    attr = me.color_attributes.new("col", "FLOAT_COLOR", "CORNER")
    for fi, c in enumerate(cols):
        for li in range(3):
            attr.data[fi * 3 + li].color = (*c, 1)
    ob = bpy.data.objects.new("needles", me)
    bpy.context.collection.objects.link(ob)
    ob.data.materials.append(needle_material())
    print("needles", len(faces), "bulbs", len(bulbs))

    # A dark core so you can't see through the tree.
    bpy.ops.mesh.primitive_cone_add(radius1=MAX_R * 0.7, radius2=0.02, depth=TIP_Z - BASE_Z, location=(0, 0, (TIP_Z + BASE_Z) / 2))
    core = bpy.context.active_object
    core.data.materials.append(simple("core", (0.002, 0.008, 0.004), rough=1.0))
    # Trunk.
    bpy.ops.mesh.primitive_cylinder_add(radius=0.13, depth=0.7, location=(0, 0, 0.25))
    tr = bpy.context.active_object
    tr.data.materials.append(simple("bark", (0.09, 0.05, 0.028), rough=0.85))
    # Fairy lights: warm little bulbs that light the needles around them.
    bulb_m = simple("bulb", (1, 0.8, 0.5), rough=0.2, emit=(1.0, 0.62, 0.28), strength=40)
    for bp in bulbs:
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.022, location=bp, segments=12, ring_count=8)
        o = bpy.context.active_object
        o.data.materials.append(bulb_m)
    return bulbs


def lights():
    def area(name, loc, energy, color, size):
        d = bpy.data.lights.new(name, "AREA")
        d.energy = energy
        d.color = color
        d.size = size
        o = bpy.data.objects.new(name, d)
        o.location = loc
        bpy.context.collection.objects.link(o)
        # Point it at the middle of the tree.
        from mathutils import Vector

        o.rotation_euler = (Vector((0, 0, 2.2)) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()

    area("key", (-4.5, -6, 6.5), 1900, (1.0, 0.9, 0.78), 4)
    area("fill", (6, -5, 2.5), 350, (0.75, 0.85, 1.0), 5)
    area("rim", (1.5, 6, 6), 900, (0.85, 0.95, 1.0), 3)


def camera():
    cam = bpy.data.cameras.new("cam")
    cam.type = "ORTHO"
    cam.ortho_scale = SCALE
    o = bpy.data.objects.new("cam", cam)
    bpy.context.collection.objects.link(o)
    o.location = (0, -20, TOP_Z - SCALE / 2)
    o.rotation_euler = (math.radians(90), 0, 0)
    bpy.context.scene.camera = o


if __name__ == "__main__":
    reset()
    bulbs = build()
    lights()
    camera()
    os.makedirs(OUT, exist_ok=True)
    sc = bpy.context.scene
    sc.render.filepath = os.path.join(OUT, "tree.png")
    bpy.ops.render.render(write_still=True)
    # Where each bulb on the front of the tree lands in the picture (percent).
    front = []
    for x, y, z in bulbs:
        if y < -0.25 * radius_at(z):
            front.append([round(50 + x * PX / W_PX * 100, 2), round((TOP_Z - z) * PX / H_PX * 100, 2)])
    with open(os.path.join(OUT, "bulbs.json"), "w") as f:
        json.dump(front, f)
    print("front bulbs", len(front))
