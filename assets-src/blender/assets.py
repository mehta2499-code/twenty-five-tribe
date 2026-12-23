"""25's 3D table props. Run: blender -b -P assets.py -- [names...]

Each builder makes the model, then renders N frames into $OUT/<name>/<i>.png.
Styled like soft, glossy toys: rounded edges, clear coat, brand lime/pink.
"""
import math
import random
import sys

import bpy
from mathutils import Vector

sys.path.insert(0, __import__("os").path.dirname(__file__))
from rig import (assign, camera, frame_to, hexc, lathe, link, mat, mesh_obj, render, reset, smooth)

LIME = hexc("#C1EF62")
PINK = hexc("#F27DA6")
SKY = hexc("#7EB8F0")
SUN = hexc("#F5C451")
CREAM = hexc("#F5F1FA")
INK = hexc("#17151F")


def cube(name, size=(1, 1, 1), loc=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.active_object
    o.name = name
    o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    return o


def cyl(name, r, depth, loc=(0, 0, 0), verts=64):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=depth, location=loc, vertices=verts)
    o = bpy.context.active_object
    o.name = name
    return o


def sphere(name, r, loc=(0, 0, 0), seg=48):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=seg, ring_count=seg // 2)
    o = bpy.context.active_object
    o.name = name
    smooth(o)
    return o


def group(objs, name="g"):
    root = bpy.data.objects.new(name, None)
    link(root)
    for o in objs:
        o.parent = root
    return root


# ---------------------------------------------------------------- paddle
def paddle():
    reset()
    red = mat("rubber", hexc("#E5484D"), rough=0.55, coat=0.1)
    black = mat("rubberb", INK, rough=0.6)
    wood = mat("wood", hexc("#C98B4F"), rough=0.45, coat=0.35)
    blade = cyl("blade", 1.0, 0.12)
    smooth(blade, bevel=0.05)
    assign(blade, red)
    back = cyl("back", 1.0, 0.06, loc=(0, 0, -0.09))
    smooth(back, bevel=0.03)
    assign(back, black)
    handle = cube("handle", (0.42, 1.15, 0.3), loc=(0, -1.38, -0.04))
    smooth(handle, bevel=0.1, subsurf=1)
    assign(handle, wood)
    collar = cube("collar", (0.5, 0.26, 0.2), loc=(0, -0.82, -0.04))
    smooth(collar, bevel=0.08)
    assign(collar, wood)
    g = group([blade, back, handle, collar])
    g.rotation_euler = (math.radians(70), 0, math.radians(-20))
    cam = camera(elev=62, azim=20)
    # Swing: three wrist angles.
    poses = [(-28, -10), (0, 0), (26, 12)]
    g.rotation_euler = (math.radians(70), math.radians(poses[0][1]), math.radians(-20 + poses[0][0]))
    frame_to(cam, [blade, handle], margin=1.55)
    for i, (rz, ry) in enumerate(poses):
        g.rotation_euler = (math.radians(70), math.radians(ry), math.radians(-20 + rz))
        render("paddle", i)


# ---------------------------------------------------------------- ball
def ball():
    reset()
    m = mat("ball", hexc("#FFFFFF"), rough=0.2, coat=0.7)
    b = sphere("ball", 1.0)
    assign(b, m)
    cam = camera()
    frame_to(cam, [b], margin=1.12)
    render("ball", 0)


# ---------------------------------------------------------------- dice
def dice():
    reset()
    body = mat("die", LIME, rough=0.3, coat=0.5)
    pip = mat("pip", INK, rough=0.4)
    d = cube("die", (2, 2, 2))
    smooth(d, bevel=0.32, seg=6)
    assign(d, body)
    pips = []
    faces = {
        (0, 0, 1): [(0, 0)],
        (0, 0, -1): [(-0.5, -0.5), (-0.5, 0), (-0.5, 0.5), (0.5, -0.5), (0.5, 0), (0.5, 0.5)],
        (1, 0, 0): [(-0.5, -0.5), (0.5, 0.5)],
        (-1, 0, 0): [(-0.5, -0.5), (0.5, -0.5), (-0.5, 0.5), (0.5, 0.5), (0, 0)],
        (0, 1, 0): [(-0.5, -0.5), (0, 0), (0.5, 0.5)],
        (0, -1, 0): [(-0.5, -0.5), (0.5, -0.5), (-0.5, 0.5), (0.5, 0.5)],
    }
    for n, spots in faces.items():
        n = Vector(n)
        a = Vector((1, 0, 0)) if abs(n.x) < 0.9 else Vector((0, 1, 0))
        u = n.cross(a).normalized()
        v = n.cross(u).normalized()
        for su, sv in spots:
            loc = n * 1.0 + u * su + v * sv
            p = cyl("pip", 0.17, 0.05, loc=tuple(loc), verts=32)
            p.rotation_euler = n.to_track_quat("Z", "Y").to_euler()
            smooth(p, bevel=0.02, seg=3)
            assign(p, pip)
            pips.append(p)
    g = group([d, *pips])
    cam = camera(elev=55, azim=35)
    frame_to(cam, [d], margin=1.5)
    rots = [(0, 0, 0), (35, 20, 15), (90, 0, 30), (140, 40, 60), (180, 90, 20), (250, 120, 80)]
    for i, r in enumerate(rots):
        g.rotation_euler = tuple(math.radians(x) for x in r)
        render("dice", i)


# ---------------------------------------------------------------- flame
def flame():
    reset()
    outer = mat("flame_o", hexc("#FF5A1F"), rough=0.4, emit=hexc("#FF4A10"), emit_strength=1.6)
    inner = mat("flame_i", hexc("#FFC23A"), rough=0.4, emit=hexc("#FFB020"), emit_strength=2.2)
    frames = 4
    cam = camera(elev=78, azim=10)
    objs = []
    for i in range(frames):
        for o in list(bpy.context.scene.objects):
            if o.type == "MESH":
                bpy.data.objects.remove(o, do_unlink=True)
        random.seed(i * 7 + 3)
        def teardrop(name, h, w, m, wob):
            prof = []
            for k in range(25):
                t = k / 24
                r = w * math.sin(math.pi * t) ** 0.9 * (1 - t) ** 0.35
                prof.append((max(r, 0.0001), t * h))
            o = lathe(name, prof, steps=40)
            for v in o.data.vertices:
                z = v.co.z / h
                v.co.x += math.sin(z * 5 + i * 1.7) * wob * z
                v.co.y += math.cos(z * 4 + i) * wob * 0.6 * z
            assign(o, m)
            smooth(o, subsurf=1)
            return o
        o = teardrop("outer", 2.6 + 0.15 * math.sin(i * 1.6), 1.0, outer, 0.32)
        n = teardrop("inner", 1.5 + 0.12 * math.cos(i * 1.3), 0.55, inner, 0.18)
        n.location = (0.05, -0.32, 0.05)
        objs = [o, n]
        if i == 0:
            frame_to(cam, [o], margin=1.25)
        render("flame", i)


BUILDERS = {"paddle": paddle, "ball": ball, "dice": dice, "flame": flame}

def clear_meshes():
    for o in list(bpy.context.scene.objects):
        if o.type in ("MESH", "CURVE", "EMPTY"):
            bpy.data.objects.remove(o, do_unlink=True)


def cone(name, r1, r2, depth, loc=(0, 0, 0), verts=64):
    bpy.ops.mesh.primitive_cone_add(radius1=r1, radius2=r2, depth=depth, location=loc, vertices=verts)
    o = bpy.context.active_object
    o.name = name
    return o


def tube(name, pts, radius, m, straight=False):
    """A soft round tube along points (steam, eyes, streamers). straight=True: exact corners."""
    cu = bpy.data.curves.new(name, "CURVE")
    cu.dimensions = "3D"
    cu.bevel_depth = radius
    cu.bevel_resolution = 6
    cu.use_fill_caps = True
    sp = cu.splines.new("POLY" if straight else "NURBS")
    sp.points.add(len(pts) - 1)
    for p, c in zip(sp.points, pts):
        p.co = (*c, 1)
    if not straight:
        sp.order_u = min(4, len(pts))
        sp.use_endpoint_u = True
    o = bpy.data.objects.new(name, cu)
    link(o)
    o.data.materials.append(m)
    return o


# ---------------------------------------------------------------- glasses (cheers)
def glasses():
    reset()
    glass = mat("glass", (1, 1, 1), rough=0.04, trans=1.0, coat=0.0)
    glass.node_tree.nodes["Principled BSDF"].inputs["IOR"].default_value = 1.45
    fizz = mat("fizz", hexc("#F3CF62"), rough=0.15, trans=0.55, coat=0.3)
    drop = mat("drop", hexc("#F7DA7A"), rough=0.1, trans=0.5)
    cam = camera(elev=72, azim=0)
    poses = [1.35, 0.95, 0.62, 0.62]
    for i, gap in enumerate(poses):
        clear_meshes()
        objs = []
        for side in (-1, 1):
            prof = [(0.0, 0.0), (0.55, 0.0), (0.55, 0.05), (0.07, 0.1), (0.06, 1.1), (0.12, 1.3), (0.3, 1.8), (0.4, 2.3), (0.42, 2.7)]
            g = lathe("flute", prof, 48)
            mod = g.modifiers.new("thick", "SOLIDIFY")
            mod.thickness = 0.03
            assign(g, glass)
            liq = lathe("liq", [(0.0, 1.35), (0.13, 1.35), (0.29, 1.8), (0.37, 2.15), (0.0, 2.15)], 40)
            assign(liq, fizz)
            root = group([g, liq], "glass")
            root.location = (side * gap, 0, 0)
            root.rotation_euler = (0, math.radians(-side * (18 if i < 2 else 26)), 0)
            objs += [g, liq]
        if i == 3:
            random.seed(5)
            for k in range(9):
                a = random.uniform(-2.4, -0.7)
                rr = random.uniform(0.15, 0.55)
                d = sphere("drop", random.uniform(0.04, 0.08), loc=(math.cos(a) * rr * 2.2, 0, 2.95 + math.sin(-a) * rr))
                assign(d, drop)
        if i == 0:
            frame_to(cam, objs, margin=1.25)
        render("cheers", i)


# ---------------------------------------------------------------- hands
SKIN = hexc("#F2BC94")


def hand(name, m, mirror=1):
    palm = cube(name + "_palm", (0.95, 0.32, 1.0), loc=(0, 0, 0))
    smooth(palm, bevel=0.14, subsurf=2)
    parts = [palm]
    for k, (x, h) in enumerate([(-0.33, 0.62), (-0.11, 0.72), (0.11, 0.7), (0.32, 0.58)]):
        f = cube(name + f"_f{k}", (0.2, 0.26, h), loc=(x, 0, 0.5 + h / 2))
        smooth(f, bevel=0.09, subsurf=2)
        parts.append(f)
    th = cube(name + "_thumb", (0.22, 0.26, 0.55), loc=(0.55 * mirror, 0, 0.0))
    th.rotation_euler = (0, math.radians(-38 * mirror), 0)
    smooth(th, bevel=0.09, subsurf=2)
    parts.append(th)
    for o in parts:
        assign(o, m)
    return group(parts, name)


def highfive():
    reset()
    skin = mat("skin", SKIN, rough=0.45, coat=0.1, sss=0.15)
    spark = mat("spark", SUN, rough=0.3, emit=SUN, emit_strength=1.5)
    cam = camera(elev=80, azim=0)
    gaps = [1.6, 1.15, 0.72, 0.72]
    for i, gap in enumerate(gaps):
        clear_meshes()
        hl = hand("L", skin, mirror=1)
        hr = hand("R", skin, mirror=-1)
        hl.location = (-gap, 0, 0)
        hl.rotation_euler = (0, math.radians(18 if i < 2 else 8), 0)
        hr.location = (gap, 0, 0)
        hr.rotation_euler = (0, math.radians(-18 if i < 2 else -8), 0)
        if i == 3:
            for k in range(6):
                a = k / 6 * 2 * math.pi
                s = star("sp", 0.22, loc=(math.cos(a) * 0.95, -0.4, 1.4 + math.sin(a) * 0.75))
                assign(s, spark)
        if i == 0:
            frame_to(cam, [o for o in bpy.context.scene.objects if o.type == "MESH"], margin=1.15)
        render("highfive", i)


def wave():
    reset()
    skin = mat("skin", SKIN, rough=0.45, coat=0.1, sss=0.15)
    cam = camera(elev=82, azim=8)
    angles = [-22, 4, 24, 4]
    for i, a in enumerate(angles):
        clear_meshes()
        h = hand("H", skin, mirror=1)
        h.rotation_euler = (0, math.radians(a), 0)
        h.location = (0, 0, 0)
        if i == 0:
            frame_to(cam, [o for o in bpy.context.scene.objects if o.type == "MESH"], margin=1.5)
        render("wave", i)


# ---------------------------------------------------------------- star / sparkle
def star(name, r, loc=(0, 0, 0), inner=0.28, depth=0.35):
    verts = [(0, 0, depth * r), (0, 0, -depth * r)]
    ring = []
    for k in range(8):
        a = k / 8 * 2 * math.pi + math.pi / 2
        rr = r if k % 2 == 0 else r * inner
        ring.append((math.cos(a) * rr, 0, math.sin(a) * rr))
    # lay it in the XZ plane facing -Y: swap so the front/back points are on Y
    verts = [(0, -depth * r, 0), (0, depth * r, 0)] + ring
    faces = []
    for k in range(8):
        a, b = 2 + k, 2 + (k + 1) % 8
        faces.append((0, a, b))
        faces.append((1, b, a))
    o = mesh_obj(name, verts, faces)
    o.location = loc
    return o


def sparkle():
    reset()
    gold = mat("gold", SUN, rough=0.18, metal=0.6, coat=0.6, emit=SUN, emit_strength=0.6)
    cam = camera(elev=88, azim=0)
    for i, (sc, rot) in enumerate([(0.6, 0), (1.0, 12), (0.8, 24)]):
        clear_meshes()
        s = star("star", 1.0 * sc)
        s.rotation_euler = (0, math.radians(rot), 0)
        assign(s, gold)
        s2 = star("star2", 0.38 * sc, loc=(0.95, -0.1, 0.8))
        assign(s2, gold)
        if i == 0:
            big = star("tmp", 1.0)
            frame_to(cam, [big], margin=1.5)
            bpy.data.objects.remove(big, do_unlink=True)
        render("sparkle", i)


# ---------------------------------------------------------------- paper plane
def plane():
    reset()
    paper = mat("paper", CREAM, rough=0.55, coat=0.0, sss=0.05)
    fold = mat("fold", hexc("#E4DDEE"), rough=0.6)
    cam = camera(elev=62, azim=25)
    v = [(0, 1.7, 0.05), (-1.15, -1.0, 0.18), (0, -1.0, 0.05), (1.15, -1.0, 0.18), (0, -0.85, -0.42)]
    for i, bank in enumerate([-12, 0, 12]):
        clear_meshes()
        wings = mesh_obj("wings", v, [(0, 1, 2), (0, 2, 3)])
        keel = mesh_obj("keel", v, [(0, 2, 4), (0, 4, 2)])
        for o, m in ((wings, paper), (keel, fold)):
            sol = o.modifiers.new("t", "SOLIDIFY")
            sol.thickness = 0.03
            assign(o, m)
        g = group([wings, keel])
        g.rotation_euler = (math.radians(14), math.radians(bank), math.radians(-35))
        if i == 0:
            frame_to(cam, [wings, keel], margin=1.35)
        render("plane", i)


# ---------------------------------------------------------------- kulhad chai
def chai():
    reset()
    clay = mat("clay", hexc("#C0623B"), rough=0.7, coat=0.05)
    tea = mat("tea", hexc("#B9773F"), rough=0.25, coat=0.4)
    foam = mat("foam", hexc("#E8C9A0"), rough=0.6)
    steam = mat("steam", (1, 1, 1), rough=0.8, alpha=0.32, emit=(1, 1, 1), emit_strength=0.4)
    cam = camera(elev=60, azim=20)
    for i in range(4):
        clear_meshes()
        cup = lathe("cup", [(0.0, 0.0), (0.46, 0.0), (0.52, 0.12), (0.66, 1.25), (0.7, 1.32)], 56)
        sol = cup.modifiers.new("t", "SOLIDIFY")
        sol.thickness = 0.07
        smooth(cup, subsurf=1)
        assign(cup, clay)
        top = cyl("tea", 0.63, 0.04, loc=(0, 0, 1.14))
        assign(top, tea)
        rim = lathe("foam", [(0.4, 1.165), (0.6, 1.165), (0.62, 1.18)], 48)
        assign(rim, foam)
        for k, x in enumerate((-0.22, 0.2)):
            ph = i * 0.9 + k * 2.1
            pts = [(x + 0.18 * math.sin(ph + t * 2.4), 0, 1.35 + t * 1.3) for t in [n / 6 for n in range(7)]]
            tube("steam", pts, 0.07 - k * 0.015, steam)
        if i == 0:
            frame_to(cam, [cup, *[o for o in bpy.context.scene.objects if o.name.startswith("steam")]], margin=1.2)
        render("chai", i)


# ---------------------------------------------------------------- speech bubble
def bubble():
    reset()
    shell = mat("bubble", CREAM, rough=0.28, coat=0.6)
    dot = mat("dot", LIME, rough=0.3, coat=0.4)
    cam = camera(elev=86, azim=0)
    for i in range(3):
        clear_meshes()
        b = sphere("b", 1.0)
        b.scale = (1.45, 0.55, 1.0)
        assign(b, shell)
        t = cone("tail", 0.32, 0.0, 0.7, loc=(-0.85, 0, -0.85))
        t.rotation_euler = (0, math.radians(-145), 0)
        smooth(t, subsurf=1)
        assign(t, shell)
        for k in range(3):
            d = sphere("d", 0.17, loc=(-0.5 + k * 0.5, -0.5, 0.0 + (0.12 if k == i else 0)))
            assign(d, dot if k <= i else mat("dim", hexc("#C9C2D4"), rough=0.4))
        if i == 0:
            frame_to(cam, [b, t], margin=1.2)
        render("whisper", i)


# ---------------------------------------------------------------- laughing face
def laugh():
    reset()
    face = mat("face", SUN, rough=0.32, coat=0.5)
    dark = mat("dark", hexc("#3A2418"), rough=0.4)
    tongue = mat("tongue", hexc("#F27D8A"), rough=0.4)
    tear = mat("tear", hexc("#8FD0FF"), rough=0.08, trans=0.6, coat=0.6)
    cam = camera(elev=88, azim=0)
    for i, sq in enumerate([1.0, 0.92]):
        clear_meshes()
        f = sphere("face", 1.0)
        f.scale = (1.0 / sq ** 0.5, 1.0, sq)
        assign(f, face)
        for side in (-1, 1):
            tube("eye", [(side * 0.55, -0.9, 0.22), (side * 0.38, -0.97, 0.38), (side * 0.2, -0.9, 0.22)], 0.07, dark)
            t = sphere("tear", 0.13, loc=(side * 0.72, -0.72, 0.05 - i * 0.1))
            t.scale = (0.8, 0.6, 1.3)
            assign(t, tear)
        m = sphere("mouth", 0.5, loc=(0, -0.82, -0.3 * sq))
        m.scale = (1.05, 0.45, 0.62)
        assign(m, dark)
        tg = sphere("tongue", 0.26, loc=(0, -0.97, -0.5 * sq))
        tg.scale = (1.2, 0.5, 0.6)
        assign(tg, tongue)
        if i == 0:
            frame_to(cam, [f], margin=1.45)
        render("laugh", i)


# ---------------------------------------------------------------- party popper
def popper():
    reset()
    a = mat("pa", PINK, rough=0.35, coat=0.5)
    b = mat("pb", LIME, rough=0.35, coat=0.5)
    gold = mat("pg", SUN, rough=0.25, metal=0.4, coat=0.5)
    cols = [mat("c1", PINK, 0.4), mat("c2", LIME, 0.4), mat("c3", SKY, 0.4), mat("c4", SUN, 0.4), mat("c5", CREAM, 0.4)]
    cam = camera(elev=70, azim=20)
    random.seed(11)
    bits = [(random.uniform(-0.7, 0.7), random.uniform(0.5, 1.0), random.uniform(-0.3, 0.3), random.random() * 6.28, random.choice(cols)) for _ in range(22)]
    # The confetti burst itself is drawn in code (crisper, easy to time).
    for i in range(2):
        clear_meshes()
        parts = []
        n = 6
        for k in range(n):
            r1 = 0.08 + 0.5 * k / n
            r2 = 0.08 + 0.5 * (k + 1) / n
            c = cone("seg", r1, r2, 1.6 / n, loc=(0, 0, 0.8 / n + k * 1.6 / n))
            assign(c, a if k % 2 == 0 else b)
            parts.append(c)
        rim = lathe("rim", [(0.56, 1.58), (0.62, 1.62), (0.56, 1.66)], 48)
        assign(rim, gold)
        parts.append(rim)
        g = group(parts, "popper")
        g.rotation_euler = (0, math.radians(28 + i * 8), 0)
        g.scale = (1, 1, 1 - i * 0.06)
        if i == 0:
            frame_to(cam, parts, margin=1.3)
        render("popper", i)


# ---------------------------------------------------------------- party hat
def partyhat():
    reset()
    a = mat("ha", PINK, rough=0.35, coat=0.5)
    b = mat("hb", LIME, rough=0.35, coat=0.5)
    pom = mat("pom", SUN, rough=0.7)
    cam = camera(elev=70, azim=20)
    for i, tilt in enumerate([-8, 8]):
        clear_meshes()
        parts = []
        n = 6
        for k in range(n):
            r1 = 0.75 * (1 - k / n)
            r2 = 0.75 * (1 - (k + 1) / n)
            c = cone("seg", r1, r2, 1.9 / n, loc=(0, 0, 0.95 / n + k * 1.9 / n))
            smooth(c)
            assign(c, a if k % 2 == 0 else b)
            parts.append(c)
        p = sphere("pom", 0.2, loc=(0, 0, 1.95))
        assign(p, pom)
        parts.append(p)
        g = group(parts, "hat")
        g.rotation_euler = (0, math.radians(tilt), 0)
        if i == 0:
            frame_to(cam, parts, margin=1.25)
        render("partyhat", i)


# ---------------------------------------------------------------- cake
def cake():
    reset()
    sponge = mat("sponge", hexc("#F3D9B1"), rough=0.6)
    icing = mat("icing", PINK, rough=0.3, coat=0.6)
    candle = mat("candle", LIME, rough=0.3, coat=0.5)
    fl = mat("fl", hexc("#FFB020"), rough=0.4, emit=hexc("#FF9A10"), emit_strength=2.0)
    cam = camera(elev=60, azim=25)
    for i in range(2):
        clear_meshes()
        base = cyl("base", 1.0, 0.75, loc=(0, 0, 0.375))
        smooth(base, bevel=0.06)
        assign(base, sponge)
        top = cyl("icing", 1.04, 0.22, loc=(0, 0, 0.82))
        smooth(top, bevel=0.1)
        assign(top, icing)
        for k in range(10):
            a = k / 10 * 2 * math.pi
            d = sphere("drip", 0.12, loc=(math.cos(a) * 1.02, math.sin(a) * 1.02, 0.66))
            d.scale = (1, 1, 1.6)
            assign(d, icing)
        c = cyl("candle", 0.09, 0.6, loc=(0, 0, 1.22))
        assign(c, candle)
        f = sphere("flame", 0.12, loc=(0.02 * (1 if i else -1), 0, 1.66))
        f.scale = (0.8, 0.8, 1.7 + 0.25 * i)
        assign(f, fl)
        if i == 0:
            frame_to(cam, [base, top, f], margin=1.2)
        render("cake", i)


# ---------------------------------------------------------------- camera (Drop)
def camera_prop():
    reset()
    body = mat("body", LIME, rough=0.3, coat=0.6)
    dark = mat("dark", INK, rough=0.25, coat=0.4)
    lens = mat("lens", hexc("#2A3550"), rough=0.05, coat=1.0, metal=0.2)
    cam = camera(elev=62, azim=28)
    b = cube("body", (2.2, 1.0, 1.5), loc=(0, 0, 0.75))
    smooth(b, bevel=0.28, seg=6)
    assign(b, body)
    t = cube("top", (0.7, 0.6, 0.35), loc=(-0.45, 0, 1.55))
    smooth(t, bevel=0.12, seg=4)
    assign(t, body)
    r = cyl("ring", 0.55, 0.3, loc=(0, -0.62, 0.72))
    r.rotation_euler = (math.radians(90), 0, 0)
    smooth(r, bevel=0.06)
    assign(r, dark)
    g = cyl("glass", 0.38, 0.1, loc=(0, -0.78, 0.72))
    g.rotation_euler = (math.radians(90), 0, 0)
    smooth(g, bevel=0.04)
    assign(g, lens)
    s = cyl("shutter", 0.14, 0.12, loc=(0.6, 0, 1.55))
    smooth(s, bevel=0.03)
    assign(s, dark)
    frame_to(cam, [b, t, r], margin=1.2)
    render("camera", 0)


# ---------------------------------------------------------------- ballot box (Polls)
def ballot():
    reset()
    box = mat("box", PINK, rough=0.32, coat=0.6)
    dark = mat("slot", INK, rough=0.4)
    paper = mat("paper", CREAM, rough=0.55)
    tick = mat("tick", LIME, rough=0.3)
    cam = camera(elev=60, azim=28)
    b = cube("box", (1.8, 1.4, 1.4), loc=(0, 0, 0.7))
    smooth(b, bevel=0.18, seg=5)
    assign(b, box)
    s = cube("slot", (1.0, 0.16, 0.05), loc=(0, 0, 1.41))
    smooth(s, bevel=0.04)
    assign(s, dark)
    p = cube("paper", (0.8, 0.03, 0.75), loc=(0, 0, 1.75))
    p.rotation_euler = (0, 0, math.radians(8))
    smooth(p, bevel=0.02)
    assign(p, paper)
    tube("tick", [(-0.22, -0.05, 1.78), (-0.06, -0.05, 1.62), (0.24, -0.05, 1.98)], 0.045, tick)
    frame_to(cam, [b, p], margin=1.2)
    render("ballot", 0)


BUILDERS.update({
    "cheers": glasses, "highfive": highfive, "wave": wave, "sparkle": sparkle, "plane": plane,
    "chai": chai, "whisper": bubble, "laugh": laugh, "popper": popper, "partyhat": partyhat,
    "cake": cake, "camera": camera_prop, "ballot": ballot,
})



# ---------------------------------------------------------------- headphones
def headphones():
    reset()
    band = mat("band", LIME, rough=0.3, coat=0.6)
    cup = mat("cup", INK, rough=0.35, coat=0.5)
    pad = mat("pad", hexc("#3A3446"), rough=0.75)
    cam = camera(elev=84, azim=0)
    for i, bob in enumerate([0.0, 0.06]):
        clear_meshes()
        # Headband: a thick arc over the top.
        pts = []
        for k in range(13):
            a = math.pi * k / 12
            pts.append((math.cos(a) * 1.25, 0, 0.35 + math.sin(a) * 1.25 + bob))
        tube("band", pts, 0.16, band)
        parts = []
        for side in (-1, 1):
            c = cyl("cup", 0.48, 0.42, loc=(side * 1.32, 0, 0.12 + bob))
            c.rotation_euler = (0, math.radians(90), 0)
            smooth(c, bevel=0.14, seg=5)
            assign(c, cup)
            pd = cyl("pad", 0.42, 0.14, loc=(side * 1.08, 0, 0.12 + bob))
            pd.rotation_euler = (0, math.radians(90), 0)
            smooth(pd, bevel=0.06, seg=4)
            assign(pd, pad)
            dot = cyl("dot", 0.16, 0.06, loc=(side * 1.55, 0, 0.12 + bob))
            dot.rotation_euler = (0, math.radians(90), 0)
            smooth(dot, bevel=0.02)
            assign(dot, band)
            parts += [c, pd]
        if i == 0:
            frame_to(cam, [o for o in bpy.context.scene.objects if o.type in ("MESH", "CURVE")], margin=1.15)
        render("headphones", i)


# ---------------------------------------------------------------- music notes
def notes():
    reset()
    body = mat("note", CREAM, rough=0.25, coat=0.7)
    gloss = mat("gloss", LIME, rough=0.25, coat=0.7)
    cam = camera(elev=88, azim=0)
    for i, rot in enumerate([-10, 0, 10]):
        clear_meshes()
        objs = []
        # A single eighth note: head + one continuous stem-and-flag stroke.
        h1 = sphere("head", 0.4, loc=(-0.95, 0, -0.62))
        h1.scale = (1.3, 0.7, 0.95)
        h1.rotation_euler = (0, math.radians(-22), 0)
        assign(h1, body)
        tube("stem1", [(-0.5, 0, -0.55), (-0.5, 0, 1.05)], 0.065, body, straight=True)
        tube("flag", [(-0.5, 0, 1.05), (-0.2, 0, 0.85), (-0.05, 0, 0.55), (-0.1, 0, 0.3)], 0.075, gloss)
        # A beamed pair: both stems and the beam are one stroke, so they always meet.
        h2 = sphere("head", 0.36, loc=(0.55, 0, -0.78))
        h3 = sphere("head", 0.36, loc=(1.35, 0, -0.58))
        for h in (h2, h3):
            h.scale = (1.3, 0.7, 0.95)
            h.rotation_euler = (0, math.radians(-22), 0)
            assign(h, body)
        tube("stem2", [(0.95, 0, -0.72), (0.95, 0, 0.66)], 0.06, body, straight=True)
        tube("stem3", [(1.75, 0, -0.52), (1.75, 0, 0.86)], 0.06, body, straight=True)
        tube("beam", [(0.92, 0, 0.66), (1.78, 0, 0.86)], 0.11, gloss, straight=True)
        root = group([o for o in bpy.context.scene.objects if o.type in ("MESH", "CURVE")], "notes")
        root.rotation_euler = (0, math.radians(rot), 0)
        if i == 0:
            frame_to(cam, [o for o in bpy.context.scene.objects if o.type in ("MESH", "CURVE")], margin=1.2)
        render("notes", i)


BUILDERS.update({"headphones": headphones, "notes": notes})



# ---------------------------------------------------------------- table spread
# Pizza (one slice missing), red wine glasses (standing and knocked over), beer.
def wedge(name, r, a0, a1, z0, z1, steps=16):
    """A pie slice from angle a0 to a1 (radians), between heights z0 and z1."""
    verts = [(0, 0, z0), (0, 0, z1)]
    for k in range(steps + 1):
        a = a0 + (a1 - a0) * k / steps
        verts += [(r * math.cos(a), r * math.sin(a), z0), (r * math.cos(a), r * math.sin(a), z1)]
    faces = []
    for k in range(steps):
        b, t, b2, t2 = 2 + 2 * k, 3 + 2 * k, 4 + 2 * k, 5 + 2 * k
        faces += [(0, b2, b), (1, t, t2), (b, b2, t2, t)]
    faces += [(0, 2, 3, 1), (0, 1, 3 + 2 * steps, 2 + 2 * steps)]
    o = mesh_obj(name, verts, faces)
    return o


def pizza():
    reset()
    crust = mat("crust", hexc("#D99A4E"), rough=0.7, coat=0.05)
    sauce = mat("sauce", hexc("#C8412F"), rough=0.5)
    cheese = mat("cheese", hexc("#F6CF62"), rough=0.4, coat=0.35, sss=0.2)
    pep = mat("pep", hexc("#E0563F"), rough=0.45, coat=0.3)
    basil = mat("basil", hexc("#4E9A3A"), rough=0.5, coat=0.2)
    cam = camera(elev=58, azim=20)
    n, gap = 8, 0.035
    objs = []
    random.seed(7)
    for k in range(n):
        if k == 1:  # the missing slice
            continue
        a0, a1 = k * 2 * math.pi / n + gap, (k + 1) * 2 * math.pi / n - gap
        mid = (a0 + a1) / 2
        off = (math.cos(mid) * 0.03, math.sin(mid) * 0.03, 0)
        base = wedge("base", 1.0, a0, a1, 0.0, 0.1)
        assign(base, crust)
        sc = wedge("sauce", 0.9, a0 + 0.01, a1 - 0.01, 0.1, 0.13)
        assign(sc, sauce)
        ch = wedge("cheese", 0.86, a0 + 0.02, a1 - 0.02, 0.13, 0.17)
        smooth(ch, bevel=0.015)
        assign(ch, cheese)
        rim = tube("rim", [(0.95 * math.cos(a0 + (a1 - a0) * t / 6), 0.95 * math.sin(a0 + (a1 - a0) * t / 6), 0.13) for t in range(7)], 0.085, crust)
        for o in (base, sc, ch, rim):
            o.location = off
        objs += [base, ch, rim]
        for _ in range(2):
            a = random.uniform(a0 + 0.12, a1 - 0.12)
            rr = random.uniform(0.3, 0.72)
            p = cyl("pep", 0.11, 0.03, loc=(off[0] + rr * math.cos(a), off[1] + rr * math.sin(a), 0.185))
            assign(p, pep)
        if k % 2 == 0:
            a = random.uniform(a0 + 0.15, a1 - 0.15)
            rr = random.uniform(0.35, 0.65)
            b = sphere("basil", 0.07, loc=(off[0] + rr * math.cos(a), off[1] + rr * math.sin(a), 0.19))
            b.scale = (1.4, 0.8, 0.25)
            assign(b, basil)
    frame_to(cam, objs, margin=1.12)
    render("pizza", 0)


def _wine_glass(glass, wine, fill=True):
    prof = [(0.0, 0.0), (0.5, 0.0), (0.5, 0.04), (0.06, 0.09), (0.05, 0.9), (0.1, 1.0), (0.36, 1.25), (0.46, 1.6), (0.43, 1.95), (0.38, 2.15)]
    g = lathe("wine_glass", prof, 48)
    mod = g.modifiers.new("thick", "SOLIDIFY")
    mod.thickness = 0.025
    assign(g, glass)
    parts = [g]
    if fill:
        liq = lathe("wine", [(0.0, 1.06), (0.09, 1.06), (0.34, 1.28), (0.43, 1.52), (0.0, 1.52)], 40)
        assign(liq, wine)
        parts.append(liq)
    return parts


def _wine_mats():
    glass = mat("glass", (1, 1, 1), rough=0.04, trans=1.0, coat=0.0)
    glass.node_tree.nodes["Principled BSDF"].inputs["IOR"].default_value = 1.45
    wine = mat("wine", hexc("#B0213A"), rough=0.12, coat=0.5)
    return glass, wine


def wine():
    reset()
    glass, red = _wine_mats()
    cam = camera(elev=40, azim=20)
    parts = _wine_glass(glass, red)
    frame_to(cam, parts, margin=1.15)
    render("wine", 0)


def winefallen():
    reset()
    glass, red = _wine_mats()
    cam = camera(elev=58, azim=20)
    parts = _wine_glass(glass, red, fill=False)
    root = group(parts, "glass")
    root.rotation_euler = (0, math.radians(90), math.radians(-25))
    root.location = (-0.9, 0.35, 0.46)
    # The spill: a few flat, glossy puddles running out of the glass.
    random.seed(3)
    spill = []
    for k, (x, y, s) in enumerate([(1.35, -0.25, 0.55), (1.8, -0.5, 0.38), (1.1, 0.12, 0.3), (2.15, -0.75, 0.18)]):
        p = sphere("spill", s, loc=(x, y, 0.01))
        p.scale = (1.25, 0.95, 0.06)
        assign(p, red)
        spill.append(p)
    bpy.context.view_layer.update()
    frame_to(cam, parts + spill, margin=1.12)
    render("winefallen", 0)


def beer():
    reset()
    amber = mat("amber", hexc("#8A4A12"), rough=0.15, trans=0.25, coat=0.6)
    amber.node_tree.nodes["Principled BSDF"].inputs["IOR"].default_value = 1.5
    label = mat("label", CREAM, rough=0.45, coat=0.2)
    band = mat("band", LIME, rough=0.35, coat=0.4)
    capm = mat("cap", hexc("#C9A227"), rough=0.25, metal=0.8)
    cam = camera(elev=35, azim=20)
    prof = [(0.0, 0.0), (0.42, 0.0), (0.45, 0.06), (0.45, 1.5), (0.4, 1.75), (0.2, 2.15), (0.15, 2.5), (0.15, 2.85), (0.17, 2.9), (0.0, 2.9)]
    b = lathe("bottle", prof, 48)
    assign(b, amber)
    lab = cyl("label", 0.462, 0.75, loc=(0, 0, 0.85))
    assign(lab, label)
    stripe = cyl("stripe", 0.465, 0.12, loc=(0, 0, 0.85))
    assign(stripe, band)
    neck = cyl("necklabel", 0.165, 0.22, loc=(0, 0, 2.55))
    assign(neck, band)
    cap = cyl("cap", 0.19, 0.12, loc=(0, 0, 2.96), verts=24)
    smooth(cap, bevel=0.02)
    assign(cap, capm)
    frame_to(cam, [b, cap], margin=1.15)
    render("beer", 0)


BUILDERS.update({"pizza": pizza, "wine": wine, "winefallen": winefallen, "beer": beer})



def redcup():
    """A single red party cup with beer in it."""
    reset()
    red = mat("cupred", hexc("#E0322B"), rough=0.3, coat=0.6)
    white = mat("cupwhite", hexc("#F7F3EC"), rough=0.4, coat=0.3)
    beerm = mat("beer", hexc("#E8A630"), rough=0.15, coat=0.5)
    cam = camera(elev=50, azim=20)
    cup = lathe("cup", [(0.0, 0.0), (0.42, 0.0), (0.44, 0.04), (0.6, 1.25), (0.63, 1.3)], 48)
    mod = cup.modifiers.new("thick", "SOLIDIFY")
    mod.thickness = 0.03
    assign(cup, red)
    inner = lathe("inner", [(0.0, 0.08), (0.43, 0.08), (0.585, 1.22)], 40)
    assign(inner, white)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.62, minor_radius=0.035, location=(0, 0, 1.3))
    rim = bpy.context.active_object
    smooth(rim)
    assign(rim, white)
    liquid = cyl("liq", 0.575, 0.02, loc=(0, 0, 1.12))
    assign(liquid, beerm)
    frame_to(cam, [cup, rim], margin=1.15)
    render("redcup", 0)


BUILDERS.update({"redcup": redcup})


def pizzaslice():
    """One slice of pizza."""
    reset()
    crust = mat("crust", hexc("#D99A4E"), rough=0.7, coat=0.05)
    sauce = mat("sauce", hexc("#C8412F"), rough=0.5)
    cheese = mat("cheese", hexc("#F6CF62"), rough=0.4, coat=0.35, sss=0.2)
    pep = mat("pep", hexc("#C23426"), rough=0.6, coat=0.0)
    basil = mat("basil", hexc("#4E9A3A"), rough=0.5, coat=0.2)
    cam = camera(elev=58, azim=20)
    a0, a1 = math.radians(-22), math.radians(22)
    base = wedge("base", 1.0, a0, a1, 0.0, 0.1)
    assign(base, crust)
    sc = wedge("sauce", 0.9, a0 + 0.01, a1 - 0.01, 0.1, 0.13)
    assign(sc, sauce)
    ch = wedge("cheese", 0.86, a0 + 0.02, a1 - 0.02, 0.13, 0.17)
    smooth(ch, bevel=0.015)
    assign(ch, cheese)
    rim = tube("rim", [(0.95 * math.cos(a0 + (a1 - a0) * t / 6), 0.95 * math.sin(a0 + (a1 - a0) * t / 6), 0.13) for t in range(7)], 0.085, crust)
    for x, y in ((0.55, 0.08), (0.75, -0.12), (0.35, -0.03)):
        p = cyl("pep", 0.1, 0.03, loc=(x, y, 0.185))
        assign(p, pep)
    b = sphere("basil", 0.07, loc=(0.6, -0.16, 0.19))
    b.scale = (1.4, 0.8, 0.25)
    assign(b, basil)
    frame_to(cam, [base, ch, rim], margin=1.15)
    render("pizzaslice", 0)


BUILDERS.update({"pizzaslice": pizzaslice})

# ---------------------------------------------------------------- santa (Christmas Day)
def torus(name, R, r, loc):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, location=loc)
    o = bpy.context.active_object
    o.name = name
    smooth(o)
    return o


def santa():
    """Santa waving hello: round red suit, white beard and fur trim, floppy hat."""
    reset()
    red = mat("suit", hexc("#D7263D"), rough=0.5, coat=0.15, sss=0.05)
    fur = mat("fur", hexc("#F7F4EE"), rough=0.85, sss=0.2)
    skin = mat("sskin", hexc("#F4C7A6"), rough=0.45, coat=0.1, sss=0.2)
    cheek = mat("cheek", hexc("#F08A8A"), rough=0.5, sss=0.2)
    black = mat("boot", INK, rough=0.35, coat=0.5)
    gold = mat("buckle", SUN, rough=0.25, metal=0.9)
    cam = camera(elev=80, azim=14)
    for i, lift in enumerate([20, 45, 70, 45]):
        clear_meshes()
        body = sphere("body", 1.0, loc=(0, 0, 1.0))
        body.scale = (1.0, 0.9, 1.05)
        assign(body, red)
        belt = cyl("belt", 0.95, 0.22, loc=(0, 0, 0.92))
        belt.scale = (1.0, 0.9, 1.0)
        smooth(belt, bevel=0.05)
        assign(belt, black)
        buckle = cube("buckle", (0.36, 0.14, 0.28), loc=(0, -0.86, 0.92))
        smooth(buckle, bevel=0.04)
        assign(buckle, gold)
        hem = sphere("hem", 0.99, loc=(0, 0, 0.42))
        hem.scale = (1.0, 0.92, 0.3)
        assign(hem, fur)
        for z in (1.32, 1.58):
            b = sphere("btn", 0.07, loc=(0, -0.92 + (z - 1.32) * 0.3, z))
            assign(b, black)
        for x in (-0.42, 0.42):
            bt = sphere("bootl", 0.3, loc=(x, -0.2, 0.12))
            bt.scale = (1.0, 1.4, 0.6)
            assign(bt, black)
        head = sphere("head", 0.55, loc=(0, 0, 2.3))
        assign(head, skin)
        beard = sphere("beard", 0.6, loc=(0, -0.2, 1.95))
        beard.scale = (1.0, 0.75, 0.95)
        assign(beard, fur)
        for x in (-1, 1):
            m = sphere("tash", 0.19, loc=(x * 0.2, -0.5, 2.2))
            m.scale = (1.3, 0.8, 0.6)
            assign(m, fur)
            c = sphere("cheek", 0.12, loc=(x * 0.3, -0.42, 2.34))
            assign(c, cheek)
            e = sphere("eye", 0.06, loc=(x * 0.17, -0.5, 2.5))
            e.scale = (1, 0.6, 1.3)
            assign(e, black)
        nose = sphere("nose", 0.12, loc=(0, -0.58, 2.32))
        assign(nose, cheek)
        assign(torus("band", 0.52, 0.14, (0, 0, 2.64)), fur)
        h = cone("hat", 0.52, 0.06, 1.05, loc=(0.24, 0.05, 3.04))
        smooth(h)
        h.rotation_euler = (0, math.radians(28), 0)
        assign(h, red)
        assign(sphere("pomp", 0.18, loc=(0.52, 0.05, 3.5)), fur)
        la = cyl("larm", 0.2, 0.8, loc=(-0.95, -0.15, 1.18))
        la.rotation_euler = (math.radians(15), math.radians(-30), 0)
        smooth(la, bevel=0.1)
        assign(la, red)
        assign(sphere("lmitt", 0.22, loc=(-1.12, -0.3, 0.82)), black)
        # The waving arm, from the shoulder out and up by `lift` degrees.
        a = math.radians(lift)
        sx, sz, L = 0.8, 1.55, 0.95
        d = (math.cos(a), math.sin(a))
        ra = cyl("rarm", 0.2, L, loc=(sx + d[0] * L / 2, -0.1, sz + d[1] * L / 2))
        ra.rotation_euler = (0, math.radians(90) - a, 0)
        smooth(ra, bevel=0.1)
        assign(ra, red)
        cuff = torus("cuff", 0.2, 0.08, (sx + d[0] * L, -0.1, sz + d[1] * L))
        cuff.rotation_euler = (0, math.radians(90) - a, 0)
        assign(cuff, fur)
        assign(sphere("rmitt", 0.24, loc=(sx + d[0] * (L + 0.2), -0.1, sz + d[1] * (L + 0.2))), black)
        if i == 0:
            frame_to(cam, [o for o in bpy.context.scene.objects if o.type == "MESH"], margin=1.12)
        render("santa", i)


BUILDERS["santa"] = santa


if __name__ == "__main__":
    args = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else list(BUILDERS)
    for name in args:
        BUILDERS[name]()
