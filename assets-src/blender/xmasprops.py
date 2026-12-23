"""Christmas Day props, same glossy-toy style as assets.py.

Run: OUT=/tmp/x python3 xmasprops.py -- [names...]
Makes: santahat, gift_red, gift_green, gift_gold, bauble, sleigh (snowflake is spare).
"""
import math
import os
import sys

import bpy

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from assets import clear_meshes, cone, cube, cyl, group, sphere, tube  # noqa: E402
from rig import assign, camera, frame_to, hexc, mat, render, reset, smooth  # noqa: E402

RED = hexc("#D7263D")
GREEN = hexc("#1F7A4A")
GOLD = hexc("#E9B949")
FUR = hexc("#F7F4EE")
INK = hexc("#17151F")


def torus(name, R, r, loc, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, location=loc, rotation=rot)
    o = bpy.context.active_object
    o.name = name
    smooth(o)
    return o


def meshes():
    return [o for o in bpy.context.scene.objects if o.type in ("MESH", "CURVE")]


def santahat():
    """A floppy Santa hat that sits on an avatar's head, tipped to the right."""
    reset()
    red = mat("hat", RED, rough=0.55, sss=0.1)
    fur = mat("fur", FUR, rough=0.9, sss=0.25)
    cam = camera(elev=78, azim=0)
    clear_meshes()
    # The hat: stacked rings that narrow and bend over to one side.
    n = 14
    for k in range(n):
        t = k / n
        r1 = 0.62 * (1 - t) + 0.05
        r2 = 0.62 * (1 - (k + 1) / n) + 0.05
        bend = 0.9 * t**2
        c = cone("seg", r1, r2, 1.7 / n, loc=(bend, 0, 0.1 + t * 1.15 - 0.35 * t**3))
        c.rotation_euler = (0, math.radians(70 * t**1.5), 0)
        smooth(c)
        assign(c, red)
    assign(torus("band", 0.64, 0.17, (0, 0, 0.05)), fur)
    assign(sphere("pom", 0.2, loc=(1.02, 0, 0.92)), fur)
    frame_to(cam, meshes(), margin=1.12)
    render("santahat", 0)


def gift(name, box, ribbon):
    """A wrapped present with a ribbon cross and a bow."""
    reset()
    b = mat("box", box, rough=0.35, coat=0.6)
    r = mat("rib", ribbon, rough=0.25, metal=0.6, coat=0.4)
    cam = camera(elev=62, azim=30)
    clear_meshes()
    body = cube("box", (1.4, 1.4, 1.1), loc=(0, 0, 0.55))
    smooth(body, bevel=0.05)
    assign(body, b)
    for sx, sy in ((1.44, 0.22), (0.22, 1.44)):
        s = cube("rib", (sx, sy, 1.14), loc=(0, 0, 0.55))
        assign(s, r)
    for sgn in (-1, 1):
        loop = torus("bow", 0.24, 0.07, (sgn * 0.22, 0, 1.22), rot=(math.radians(90), math.radians(sgn * 30), 0))
        loop.scale = (1.2, 1, 0.8)
        assign(loop, r)
    assign(sphere("knot", 0.11, loc=(0, 0, 1.15)), r)
    frame_to(cam, meshes(), margin=1.15)
    render(name, 0)


def bauble():
    """A shiny red glass bauble with a gold cap: what gems look like on the day."""
    reset()
    glass = mat("glass", RED, rough=0.08, metal=0.35, coat=1.0)
    gold = mat("gold", GOLD, rough=0.2, metal=1.0)
    cam = camera(elev=80, azim=10)
    clear_meshes()
    assign(sphere("ball", 0.8, loc=(0, 0, 0)), glass)
    cap = cyl("cap", 0.2, 0.22, loc=(0, 0, 0.83))
    smooth(cap, bevel=0.03)
    assign(cap, gold)
    assign(torus("loop", 0.1, 0.03, (0, 0, 1.02), rot=(math.radians(90), 0, 0)), gold)
    # A thin gold band around the middle.
    band = torus("band", 0.8, 0.035, (0, 0, 0))
    assign(band, gold)
    frame_to(cam, meshes(), margin=1.1)
    render("bauble", 0)


def snowflake():
    """An icy six-armed snowflake, for the loading spinner."""
    reset()
    ice = mat("ice", hexc("#EAF4FF"), rough=0.12, coat=0.8, trans=0.25, sss=0.2)
    cam = camera(elev=8, azim=0)
    clear_meshes()
    for k in range(6):
        a = k * math.pi / 3
        dx, dy = math.cos(a), math.sin(a)
        tube("arm", [(0, 0, 0), (dx * 1.0, dy * 1.0, 0)], 0.07, ice, straight=True)
        for s, L in ((0.45, 0.32), (0.72, 0.22)):
            for sgn in (-1, 1):
                b = a + sgn * math.radians(55)
                p = (dx * s, dy * s, 0)
                tube("br", [p, (p[0] + math.cos(b) * L, p[1] + math.sin(b) * L, 0)], 0.05, ice, straight=True)
        assign(sphere("tip", 0.09, loc=(dx * 1.02, dy * 1.02, 0)), ice)
    assign(sphere("mid", 0.16, loc=(0, 0, 0)), ice)
    frame_to(cam, meshes(), margin=1.08)
    render("snowflake", 0)


def reindeer(x, m, antler, nose_m, leg_phase):
    parts = []
    body = sphere("rb", 0.42, loc=(x, 0, 0.75))
    body.scale = (1.5, 0.8, 0.8)
    assign(body, m)
    neck = cyl("rn", 0.13, 0.5, loc=(x + 0.55, 0, 1.05))
    neck.rotation_euler = (0, math.radians(35), 0)
    assign(neck, m)
    head = sphere("rh", 0.22, loc=(x + 0.78, 0, 1.32))
    head.scale = (1.3, 0.9, 0.9)
    assign(head, m)
    assign(sphere("nose", 0.08, loc=(x + 1.06, 0, 1.28)), nose_m)
    for sgn in (-1, 1):
        tube("ant", [(x + 0.72, sgn * 0.1, 1.48), (x + 0.65, sgn * 0.2, 1.75), (x + 0.5, sgn * 0.28, 1.9)], 0.03, antler)
        tube("ant2", [(x + 0.67, sgn * 0.16, 1.68), (x + 0.82, sgn * 0.22, 1.85)], 0.025, antler)
    # Legs mid-gallop.
    for i, (lx, ly) in enumerate(((0.4, 0.15), (0.4, -0.15), (-0.4, 0.15), (-0.4, -0.15))):
        swing = math.radians((35 if i < 2 else -35) * leg_phase)
        leg = cyl("leg", 0.06, 0.6, loc=(x + lx + math.sin(swing) * 0.3, ly, 0.45))
        leg.rotation_euler = (0, swing, 0)
        assign(leg, m)
        parts.append(leg)
    parts += [body, neck, head]
    return parts


def sleigh():
    """Santa in his sleigh, pulled by two reindeer, flying left to right."""
    reset()
    red = mat("sl", RED, rough=0.3, coat=0.7)
    gold = mat("gold", GOLD, rough=0.2, metal=1.0)
    fur = mat("fur", FUR, rough=0.9, sss=0.2)
    skin = mat("skin", hexc("#F4C7A6"), rough=0.45, sss=0.2)
    brown = mat("deer", hexc("#8A5A3B"), rough=0.6, sss=0.1)
    antler = mat("antler", hexc("#D9C2A0"), rough=0.6)
    nose = mat("nose", hexc("#E5484D"), rough=0.3, emit=hexc("#FF4040"), emit_strength=1.5)
    sack = mat("sack", hexc("#7A5233"), rough=0.8)
    sc = bpy.context.scene
    sc.render.resolution_x, sc.render.resolution_y = 640, 240
    cam = camera(elev=80, azim=-12)
    clear_meshes()
    # Sleigh body with a curled front, on gold runners.
    body = cube("sb", (1.5, 0.9, 0.6), loc=(0, 0, 0.55))
    smooth(body, bevel=0.15)
    assign(body, red)
    back = cube("sback", (0.3, 0.9, 0.6), loc=(-0.7, 0, 0.95))
    smooth(back, bevel=0.12)
    assign(back, red)
    curl = tube("curl", [(0.75, 0, 0.3), (1.05, 0, 0.6), (0.95, 0, 0.95), (0.75, 0, 0.85)], 0.14, red)
    trim = tube("trim", [(-0.75, -0.46, 0.86), (0.7, -0.46, 0.86)], 0.04, gold, straight=True)
    for sy in (-0.35, 0.35):
        tube("run", [(-0.9, sy, 0.05), (0.8, sy, 0.05), (1.15, sy, 0.25), (1.05, sy, 0.45)], 0.04, gold)
        for sx in (-0.5, 0.4):
            tube("strut", [(sx, sy, 0.05), (sx, sy, 0.3)], 0.03, gold, straight=True)
    # Sack of presents behind Santa.
    sk = sphere("sack", 0.42, loc=(-0.55, 0, 1.2))
    sk.scale = (0.9, 0.9, 1.05)
    assign(sk, sack)
    # Santa.
    sb = sphere("santa", 0.42, loc=(0.1, 0, 1.15))
    assign(sb, red)
    assign(sphere("head", 0.24, loc=(0.18, 0, 1.6)), skin)
    beard = sphere("beard", 0.24, loc=(0.3, 0, 1.48))
    beard.scale = (0.8, 1, 1)
    assign(beard, fur)
    h = cone("hat", 0.24, 0.04, 0.45, loc=(0.1, 0, 1.9))
    h.rotation_euler = (0, math.radians(-35), 0)
    assign(h, red)
    assign(torus("hb", 0.23, 0.07, (0.16, 0, 1.76)), fur)
    assign(sphere("pom", 0.08, loc=(-0.08, 0, 2.08)), fur)
    # Reindeer and reins.
    d1 = reindeer(2.2, brown, antler, brown, 1)
    d2 = reindeer(3.9, brown, antler, nose, -1)
    tube("rein", [(0.35, 0, 1.25), (1.4, 0, 1.0), (2.9, 0, 1.15), (4.4, 0, 1.2)], 0.02, gold)
    frame_to(cam, meshes(), margin=1.06)
    render("sleigh", 0)


BUILDERS = {
    "santahat": santahat,
    "gift_red": lambda: gift("gift_red", RED, GOLD),
    "gift_green": lambda: gift("gift_green", GREEN, GOLD),
    "gift_gold": lambda: gift("gift_gold", GOLD, RED),
    "bauble": bauble,
    "snowflake": snowflake,
    "sleigh": sleigh,
}

if __name__ == "__main__":
    args = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else list(BUILDERS)
    for name in args:
        BUILDERS[name]()
