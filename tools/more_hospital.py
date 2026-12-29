"""The hospital: the bright lobby, the ward upstairs and the doctor's own office. The front on the street is in town_hospital.py.
Run it alone: python3 tools/more_hospital.py"""
import math, os, random
import townkit
from townkit import *
from more_rooms import Room

GOLD, CREAM, WHITE, SAGE, SAGED, BLUSH, ROSE, WOOD, WOODD = "#d3ab6e", "#fbf4ea", "#fffaf4", "#a9c4a7", "#5f8c70", "#f4cfc5", "#e58f8d", "#c99a6c", "#a3754c"
LEAF = ("#5f9a63", "#7fb77a", "#4c8558", "#9ccc8e")


def wall_(q, parts, x, z, y=0, **k): q.quiet(parts, at=(x, y, z), **k)
def flat(q, parts, x, z, y=0): q.quiet(parts, at=(x, y, z))


def emblem(k=1.0, g=None):
    """The sign of the hospital: a heart with a small leaf. Never a cross."""
    e = {"g": g} if g else {}
    return [F("heart", 1.0 * k, 0.92 * k, 0.1 * k, 0, 0, 0, ROSE, n=6, **e), F("heart", 0.8 * k, 0.72 * k, 0.04 * k, 0, 0.1 * k, 0.05 * k, "#f3aaa4", n=6), F("leaf", 0.2 * k, 0.4 * k, 0.04 * k, -0.1 * k, 0.24 * k, 0.09 * k, SAGED, n=6, e=[0, 0, -38], **e)]


def pane(x, w, y, h, frame=WHITE, bars=1):
    """A tall window with a garden and soft hills outside."""
    k = min(1, h / 3.6); p = [B(w, h, 0.02, x, y, 0.02, "#2b3468", g="pane"), S(w * 0.3, 0.6 * k, 0.02, x - w * 0.2, y - 0.1, 0.03, "#9ccf98", n=16), S(w * 0.32, 0.45 * k, 0.02, x + w * 0.18, y - 0.1, 0.034, "#86bf8d", n=16), B(0.05, 0.9 * k, 0.02, x + w * 0.2, y, 0.033, "#a3754c"), S(w * 0.2 * k, 0.5 * k, 0.02, x + w * 0.2, y + 0.65 * k, 0.036, "#7fb77a", n=16)]
    p += [B(0.09, h, 0.16, x + s * w / 2, y, 0.07, frame) for s in (-1, 1)] + [B(w + 0.18, 0.1, 0.2, x, y + h, 0.08, frame), B(w + 0.3, 0.07, 0.34, x, y - 0.07, 0.14, frame, r=0.01)]
    p += [B(0.045, h, 0.05, x - w / 2 + (i + 1) * w / (bars + 1), y, 0.06, frame) for i in range(bars)] + [B(w, 0.045, 0.05, x, y + h * 0.7, 0.06, frame)]
    return p


def door(x, col, pic, w=1.3, glass=True):
    """A wide door with a round window and a picture over it."""
    p = [B(w + 0.26, 2.44, 0.14, x, 0, 0.05, WHITE, r=0.02), B(w, 2.3, 0.1, x, 0, 0.09, col), B(w - 0.12, 0.34, 0.03, x, 0.05, 0.14, GOLD), B(0.04, 0.55, 0.06, x - w / 2 + 0.13, 0.9, 0.18, GOLD), B(0.02, 2.3, 0.02, x, 0, 0.14, "#7d6a55")]
    if glass: p += [C(0.27, 0.03, x + s * w * 0.25, 1.62, 0.13, WHITE, n=20, e=[90, 0, 0]) for s in (-1, 1)] + [C(0.22, 0.035, x + s * w * 0.25, 1.62, 0.14, "#d8f0ee", n=20, e=[90, 0, 0], g="pane") for s in (-1, 1)]
    return p + [C(0.34, 0.06, x, 2.92, 0.06, col, n=24, e=[90, 0, 0]), C(0.29, 0.05, x, 2.92, 0.09, WHITE, n=24, e=[90, 0, 0])] + move(pic, x, 2.92, 0.13)


def kids_door():
    """Round at the top, butter yellow, in a frame of clouds and leaves. A painted fox looks out beside a window at the height of a child."""
    Y, Y2, SK, FOX = "#f3c665", "#fbe6ae", "#cfe6f2", "#e88a55"
    p = [B(1.56, 1.6, 0.1, 0, 0, 0.05, SK, r=0.02), C(0.78, 0.1, 0, 1.6, 0.0, SK, n=22, e=[90, 0, 0]), B(1.2, 1.55, 0.1, 0, 0, 0.1, Y), C(0.6, 0.1, 0, 1.55, 0.05, Y, n=22, e=[90, 0, 0]), O(0.62, 0.035, 0, 1.56, 0.16, WHITE, n=20, arc=180)] + [B(0.07, 1.56, 0.07, s * 0.62, 0, 0.15, WHITE, r=0.02) for s in (-1, 1)]
    # two windows: one for grown-ups, shaped like a sun, one for small people
    p += [C(0.24, 0.04, 0, 1.66, 0.14, WHITE, n=10, e=[90, 0, 0]), C(0.19, 0.045, 0, 1.66, 0.15, "#d8f0ee", n=10, e=[90, 0, 0], g="pane")] + [B(0.035, 0.1, 0.02, math.sin(a) * 0.31, 1.66 + math.cos(a) * 0.31 - 0.05, 0.165, WHITE, r=0.01, e=[0, 0, -math.degrees(a)]) for a in [i * math.pi / 5 for i in range(10)]]
    p += [C(0.2, 0.04, -0.27, 0.9, 0.14, WHITE, n=10, e=[90, 0, 0]), C(0.155, 0.045, -0.27, 0.9, 0.15, "#d8f0ee", n=10, e=[90, 0, 0], g="pane"), S(0.05, 0.05, 0.05, 0.48, 0.92, 0.2, ROSE, n=6)]
    # the fox, painted in flat shapes, with a tail that curls up
    p += [S(0.17, 0.2, 0.012, 0.16, 0.12, 0.155, FOX, n=11), S(0.09, 0.13, 0.012, 0.16, 0.13, 0.163, WHITE, n=10), S(0.17, 0.125, 0.014, 0.16, 0.45, 0.162, FOX, n=11), S(0.075, 0.06, 0.012, 0.09, 0.45, 0.172, WHITE, n=6), S(0.075, 0.06, 0.012, 0.23, 0.45, 0.172, WHITE, n=6), S(0.022, 0.018, 0.012, 0.16, 0.5, 0.182, "#4a3540", n=6), S(0.014, 0.018, 0.01, 0.1, 0.56, 0.18, "#4a3540", n=7), S(0.014, 0.018, 0.01, 0.22, 0.56, 0.18, "#4a3540", n=7), T(0.05, [[0.02, 0.18, 0.158], [-0.2, 0.17, 0.158], [-0.3, 0.32, 0.158], [-0.22, 0.44, 0.158]], FOX, n=9), S(0.055, 0.065, 0.02, -0.21, 0.4, 0.165, WHITE, n=10)] + [F("tri", 0.11, 0.13, 0.014, 0.16 + s * 0.1, 0.66, 0.16, FOX, n=1, e=[0, 0, 180]) for s in (-1, 1)]
    # clouds and leaves over the frame, and a balloon with a heart
    for x, y, k in ((-0.72, 1.95, 1.0), (0.7, 2.16, 0.8)): p += [S(0.2 * k, 0.12 * k, 0.05, x + d * k, y + e * k, 0.12, WHITE, n=10) for d, e in ((-0.16, 0), (0.16, 0), (0, 0.07))]
    p += [S(0.16, 0.13, 0.05, s * (0.72 + (i % 2) * 0.09), 0.02 + i * 0.17, 0.12, LEAF[(i + (s > 0)) % 4], n=7, g="sway") for i in range(4) for s in (-1, 1)] + [S(0.05, 0.05, 0.03, s * 0.76, 0.3 + i * 0.22, 0.18, (ROSE, WHITE)[i], n=6) for i in range(2) for s in (-1, 1)]
    return p + [S(0.2, 0.24, 0.07, 0, 2.5, 0.12, ROSE, n=14, f="gloss"), F("heart", 0.16, 0.15, 0.02, 0, 2.66, 0.2, WHITE, n=6), T(0.007, [[0, 2.5, 0.12], [0.05, 2.36, 0.13], [-0.03, 2.24, 0.13]], GOLD, n=6)]


def steth(k=1.0):
    return [T(0.016 * k, [[-0.1 * k, 0.17 * k, 0], [-0.1 * k, 0.03 * k, 0.01], [0, -0.05 * k, 0.01], [0.1 * k, 0.03 * k, 0.01], [0.1 * k, 0.17 * k, 0]], SAGED, n=5), T(0.016 * k, [[0, -0.05 * k, 0.01], [0.01 * k, -0.15 * k, 0.01], [0.09 * k, -0.17 * k, 0.01], [0.13 * k, -0.08 * k, 0.01]], SAGED, n=4), C(0.05 * k, 0.03, 0.13 * k, -0.05 * k, 0, ROSE, n=12, e=[90, 0, 0])]


def lift_front(c=SAGE, c2="#bcd3b9"):
    """Elevator doors in sage and brass. Groups l and r slide."""
    p = [B(2.06, 2.9, 0.3, 0, 0, 0.0, WHITE, r=0.03), B(1.5, 2.3, 0.05, 0, 0, 0.14, "#ffe9c4"), B(1.2, 1.1, 0.03, 0, 0.75, 0.165, "#e2f3ee", r=0.02), B(1.3, 0.05, 0.08, 0, 0.62, 0.18, GOLD)]
    p += [B(0.1, 2.42, 0.2, s * 0.84, 0, 0.2, GOLD, r=0.02) for s in (-1, 1)] + [B(1.78, 0.12, 0.22, 0, 2.36, 0.2, GOLD, r=0.02), B(1.7, 0.02, 0.7, 0, 0, 0.5, BLUSH, f="plush")] + move(emblem(0.32), 0, 2.52, 0.18)
    for s, g in ((-1, "l"), (1, "r")):
        p += [B(0.77, 2.34, 0.05, s * 0.387, 0.02, 0.24, c, r=0.01, g=g), B(0.6, 2.1, 0.02, s * 0.387, 0.13, 0.262, c2, r=0, g=g), B(0.035, 0.5, 0.05, s * 0.07, 0.95, 0.28, GOLD, r=0, g=g), F("leaf", 0.24, 0.62, 0.02, s * 0.387, 1.1, 0.275, c, n=6, e=[0, 0, -s * 16], g=g), F("leaf", 0.18, 0.44, 0.02, s * 0.387 - 0.1, 0.62, 0.275, c, n=6, e=[0, 0, s * 26], g=g)]
    return p + [B(0.15, 0.32, 0.06, 1.2, 1.0, 0.02, GOLD, r=0.02), S(0.045, 0.045, 0.03, 1.2, 1.15, 0.06, "#9ff0c0", n=8, g="glow")]


def pot(c=CREAM, r=0.3, h=0.5): return [C(r * 0.8, h, 0, 0, 0, c, top=r, n=18, f="fluted"), C(r * 0.9, 0.02, 0, h - 0.015, 0, "#7a5a44", n=16)]


def tree(rn, h=2.6, c=CREAM):
    """A slender indoor tree in a big pot."""
    p = pot(c, 0.42, 0.62) + [T(0.05, [[0, 0.5, 0], [0.06, h * 0.45, 0.02], [-0.03, h * 0.75, 0], [0.02, h, 0]], WOODD, n=6), T(0.03, [[0.05, h * 0.5, 0], [0.4, h * 0.78, 0.1]], WOODD, n=3), T(0.03, [[0, h * 0.62, 0], [-0.4, h * 0.88, 0.08]], WOODD, n=3)]
    for i in range(20):
        a = i * 2.4; r = 0.12 + 0.5 * math.sqrt(i / 20); y = h * (0.78 + 0.3 * (1 - i / 20)) + rn.uniform(-0.1, 0.12)
        p.append(S(rn.uniform(0.2, 0.3), rn.uniform(0.16, 0.24), 0.22, math.sin(a) * r, y, math.cos(a) * r * 0.8, LEAF[i % 4], n=8, g="sway"))
    return p


def person_plant(rn, n=8, c="#e3a493"):
    p = pot(c, 0.2, 0.3)
    for i in range(n):
        a = i * 2.4; p.append(S(0.05, 0.3 + rn.uniform(0, 0.14), 0.12, math.sin(a) * 0.12, 0.3, math.cos(a) * 0.12, LEAF[i % 4], n=7, e=[math.degrees(math.cos(a)) * 0.5, 0, -math.degrees(math.sin(a)) * 0.5], g="sway"))
    return p


def art(x, y, w, h, kind, frame=WOOD):
    """A framed picture in soft shapes."""
    p = [B(w, h, 0.05, x, y, 0.04, frame, f="woodx", r=0.01), B(w - 0.1, h - 0.1, 0.03, x, y + 0.05, 0.06, WHITE)]
    z = 0.085
    if kind == "sun": p += [C(w * 0.2, 0.012, x - w * 0.05, y + h * 0.6, z, ROSE, n=24, e=[90, 0, 0]), S(w * 0.38, h * 0.16, 0.01, x - w * 0.05, y + h * 0.1, z + 0.004, SAGE, n=14), S(w * 0.24, h * 0.12, 0.01, x + w * 0.16, y + h * 0.09, z + 0.01, SAGED, n=14)]
    if kind == "leaf": p += [T(0.012, [[x, y + h * 0.14, z], [x + 0.02, y + h * 0.5, z], [x - 0.02, y + h * 0.86, z]], SAGED, n=4)] + [F("leaf", w * 0.2, h * 0.24, 0.012, x + s * w * 0.13, y + h * (0.24 + i * 0.17), z, LEAF[(i + (s > 0)) % 4], n=6, e=[0, 0, -s * 48]) for i in range(4) for s in (-1, 1)]
    if kind == "face": p += [T(0.013, [[x - w * 0.2, y + h * 0.3, z], [x - w * 0.24, y + h * 0.62, z], [x, y + h * 0.82, z], [x + w * 0.22, y + h * 0.62, z], [x + w * 0.16, y + h * 0.3, z], [x, y + h * 0.18, z]], "#7d5a4c", n=12), T(0.012, [[x - w * 0.09, y + h * 0.34, z], [x, y + h * 0.29, z], [x + w * 0.09, y + h * 0.34, z]], ROSE, n=6), T(0.01, [[x - w * 0.13, y + h * 0.52, z], [x - w * 0.07, y + h * 0.54, z]], "#7d5a4c", n=2), T(0.01, [[x + w * 0.07, y + h * 0.54, z], [x + w * 0.13, y + h * 0.52, z]], "#7d5a4c", n=2), C(w * 0.09, 0.01, x + w * 0.24, y + h * 0.76, z, "#f6cf85", n=16, e=[90, 0, 0])]
    if kind == "blocks": p += [B(w * 0.34, h * 0.3, 0.012, x - w * 0.17, y + h * 0.14, z - 0.006, SAGE), B(w * 0.28, h * 0.46, 0.012, x + w * 0.17, y + h * 0.14, z - 0.006, BLUSH), C(w * 0.17, 0.012, x - w * 0.16, y + h * 0.64, z, "#f0b48c", n=20, e=[90, 0, 0]), C(w * 0.1, 0.012, x + w * 0.17, y + h * 0.74, z, SAGED, n=18, e=[90, 0, 0])]
    return p


def flowers(c, k=1.0, n=7, pot_="#d8ece6"):
    """A bunch in a small bucket."""
    p = [C(0.1 * k, 0.24 * k, 0, 0, 0, pot_, top=0.13 * k, n=14)]
    for i in range(n):
        a = i * 2.4; r = 0.13 * k * math.sqrt(i / n); p += [S(0.062 * k, 0.05 * k, 0.062 * k, math.sin(a) * r * 1.2, (0.4 - 0.08 * i / n) * k, math.cos(a) * r * 1.2, c[i % len(c)], n=7)]
    return p + [S(0.15 * k, 0.09 * k, 0.15 * k, 0, 0.25 * k, 0, LEAF[1], n=8)]


# ---------------------------------------------------------------- the lobby
def hospital():
    q = Room(); r = random.Random(4); W, DD, HH = 26.0, 8.0, 6.6; Z = -DD / 2
    w = lambda parts, x=0, y=0, **k: wall_(q, parts, x, Z, y, **k)
    # A warm wooden plinth and slim posts; above, a gallery with a glass rail for the middle and the right.
    w([B(W, 0.16, 0.06, 0, 0, 0.03, WHITE), B(W, 0.12, 0.3, 0, HH - 0.3, 0.12, WHITE)])
    GX0, GX1 = -2.3, 13.0; gm, gw = (GX0 + GX1) / 2, GX1 - GX0
    w([B(gw, 0.24, 1.0, gm, 3.3, 0.5, WHITE, r=0.01), B(gw, 0.05, 1.04, gm, 3.26, 0.5, WOOD, f="woodx"), B(gw, 0.05, 0.07, gm, 4.5, 0.96, WOOD, f="woodx", r=0.01), B(gw, 0.86, 0.02, gm, 3.6, 0.96, "#dcefe9", g="glass")] + [B(0.05, 0.98, 0.05, GX0 + 0.06 + i * gw / 8, 3.54, 0.96, GOLD) for i in range(9)])
    # Upstairs one sees a picture gallery, round lamps and plants that hang over the edge.
    up = []
    for i, (x, k) in enumerate(((-1.2, "leaf"), (0.4, "sun"), (2.2, "face"), (3.9, "blocks"), (8.8, "leaf"), (10.4, "face"), (12.0, "sun"))): up += art(x, 3.95, 0.86, 1.08, k, (WOOD, GOLD)[i % 2])
    w(up)
    for x in (-0.75, 2.9, 4.88, 9.5):
        vine = [B(0.9, 0.2, 0.24, 0, 0, 0, SAGE, r=0.04)] + [S(0.15, 0.13, 0.13, -0.36 + i * 0.12, 0.16, 0, LEAF[i % 4], n=8, g="sway") for i in range(7)]
        for i in range(6):
            n = 2 + (i * 5) % 4; vine += [S(0.075, 0.09, 0.06, -0.38 + i * 0.15 + (j % 2) * 0.03, 0.04 - j * 0.16, 0.14, LEAF[(i + j) % 4], n=6, g="sway") for j in range(n)]
        q.quiet(vine, at=(x, 3.5, Z + 1.05))
    # ---- far left: the way out, a wide sliding glass door with daylight
    q.quiet([B(2.7, 2.75, 0.14, 0, 0, 0.05, WHITE, r=0.02), B(2.46, 2.6, 0.06, 0, 0, 0.1, "#cfeaf4", g="pane"), S(0.6, 0.75, 0.02, -0.75, 0.05, 0.135, "#9ccf98", n=12), S(0.5, 0.6, 0.02, 0.85, 0.05, 0.135, "#86bf8d", n=12), B(2.46, 0.42, 0.02, 0, 0, 0.14, "#e8dccd")] + [B(0.07, 2.6, 0.08, x, 0, 0.16, GOLD) for x in (-1.22, -0.03, 0.03, 1.22)] + [B(2.5, 0.09, 0.1, 0, 2.55, 0.16, GOLD)] + [F("leaf", 0.2, 0.36, 0.01, s * 0.62, 1.2, 0.16, WHITE, n=6, e=[0, 0, -s * 20]) for s in (-1, 1)], at=(-11.1, Z))
    w(move(emblem(0.7), -11.1, 3.0, 0.08))
    flat(q, [B(2.5, 0.02, 1.0, 0, 0, 0, SAGED, f="plush"), B(2.34, 0.026, 0.84, 0, 0, 0, SAGE, f="plush")], -11.1, Z + 0.75)
    q.tap("out", "Go outside", (-11.1, 0, Z + 0.1), (2.5, 2.2, 0.5), "go:street.hospital", icon="street", stand=[-11.0, -2.75])
    # ---- gifts and flowers: a stand with a striped roof, buckets in steps, cards and plush
    fx = -8.0
    st = [B(2.5, 0.9, 0.7, 0, 0, 0, WOOD, f="woodx", r=0.02), B(2.6, 0.05, 0.8, 0, 0.9, 0, WHITE, f="marble", r=0.01), B(2.5, 1.7, 0.08, 0, 0.9, -0.42, "#f8e3da"), B(2.3, 0.05, 0.3, 0, 1.38, -0.26, WOOD, f="woodx"), B(2.3, 0.05, 0.26, 0, 1.86, -0.28, WOOD, f="woodx")] + [B(0.07, 2.62, 0.07, s * 1.27, 0, 0.36 if k else -0.38, WOOD, f="woodx") for s in (-1, 1) for k in (0, 1)]
    st += [B(0.26, 0.05, 1.04, -1.17 + i * 0.26, 2.62, 0.12, (ROSE, WHITE)[i % 2], e=[18, 0, 0]) for i in range(10)] + [C(0.13, 0.05, -1.17 + i * 0.26, 2.42, 0.62, (ROSE, WHITE)[i % 2], n=12, e=[90, 0, 0]) for i in range(10)]
    bun = ((ROSE, "#f7b8b4", WHITE), ("#f6cf6e", WHITE, "#f0a86c"), ("#b9a4e2", "#e3d4f7", WHITE), (WHITE, "#f9d9d2", "#f3b1c4"), ("#ef8f6e", "#f6cf6e", ROSE), ("#8fb8e6", WHITE, "#cfe0f6"))
    for i in range(6): st += move(flowers(bun[i], 1.12, 9, (CREAM, "#cfe3d2", "#f3d2c8")[i % 3]), -0.98 + i * 0.39, 0.95, 0.16 if i % 2 else 0.06)
    st += [q_ for i, c in enumerate(("#c99a6c", "#f0e4d4", "#f3b9b6", "#a9b8c9")) for q_ in move([S(0.09, 0.1, 0.08, 0, 0, 0, c, n=10), S(0.08, 0.078, 0.075, 0, 0.16, 0.01, c, n=10), S(0.03, 0.03, 0.02, -0.055, 0.27, 0, c, n=7), S(0.03, 0.03, 0.02, 0.055, 0.27, 0, c, n=7), S(0.03, 0.024, 0.02, 0, 0.19, 0.075, WHITE, n=7), S(0.01, 0.01, 0.01, -0.028, 0.245, 0.075, "ink", n=5), S(0.01, 0.01, 0.01, 0.028, 0.245, 0.075, "ink", n=5)], -0.9 + i * 0.28, 1.43, -0.24)]
    st += [B(0.15, 0.2, 0.015, 0.32 + i * 0.19, 1.43, -0.22, c, e=[-12, 0, 0]) for i, c in enumerate((BLUSH, SAGE, "#f6dfa6", "#cfe0f6"))] + [F("heart", 0.08, 0.075, 0.01, 0.32 + i * 0.19, 1.5, -0.205, WHITE, n=3, e=[-12, 0, 0]) for i in range(4)]
    st += [q_ for i, c in enumerate((ROSE, "#f6cf6e", SAGE, "#b9a4e2", "#f0a86c")) for q_ in (B(0.26, 0.17 + (i % 2) * 0.06, 0.18, -0.9 + i * 0.44, 1.91, -0.26, c, r=0.01), B(0.045, 0.18 + (i % 2) * 0.06, 0.19, -0.9 + i * 0.44, 1.91, -0.26, WHITE), S(0.05, 0.03, 0.03, -0.94 + i * 0.44, 2.08 + (i % 2) * 0.06, -0.26, WHITE, n=7), S(0.05, 0.03, 0.03, -0.86 + i * 0.44, 2.08 + (i % 2) * 0.06, -0.26, WHITE, n=7))]
    q.put(st, at=(fx, Z + 1.2), block=[2.6, 0.9])
    # Balloons on a string.
    q.quiet([q_ for x, y, c in ((-0.2, 2.5, ROSE), (0.14, 2.72, "#f6dfa6"), (0.02, 2.24, SAGE)) for q_ in (S(0.17, 0.21, 0.17, x, y, 0, c, n=14, f="gloss"), T(0.006, [[0, 1.0, 0.1], [x * 0.5, 1.7, 0.03], [x, y, 0]], GOLD, n=4))], at=(fx + 1.55, Z + 1.35), anim="bob")
    q.tap("gifts", "Flowers", (fx, 0.3, Z + 1.3), (2.5, 2.2, 0.9), stand=[fx, -1.75], face=180, icon="hp-flowers")
    # ---- waiting: tall windows, an aquarium, soft seats, a table with things to read, a corner for small ones
    wx = -4.35
    w(pane(wx - 1.0, 1.7, 0.75, 4.3) + pane(wx + 0.95, 1.7, 0.75, 4.3))
    w([q_ for x in (wx - 2.0, wx + 1.93) for q_ in (B(0.34, 4.6, 0.12, x, 0.35, 0.12, "#f8ddd4", f="linen"), B(0.1, 4.6, 0.14, x - 0.08, 0.35, 0.14, "#f3cfc5", f="linen"))] + [B(4.4, 0.05, 0.05, wx, 5.0, 0.18, GOLD)])
    tk = [B(2.1, 0.62, 0.62, 0, 0, 0, WOOD, f="fluted", r=0.02), B(2.16, 0.05, 0.68, 0, 0.62, 0, WHITE, f="marble"), B(2.0, 0.86, 0.02, 0, 0.67, -0.25, "#7fd0d8"), B(2.0, 0.07, 0.5, 0, 0.67, 0, "#f3e0bd"), B(2.04, 0.06, 0.58, 0, 1.52, 0, WHITE, r=0.01), B(1.9, 0.03, 0.4, 0, 1.5, 0, "#fff6d8", g="glow"), H(1.7, 0, 1.1, 0.34, "#9ff0ea", b=1.0)]
    tk += [T(0.03, [[x, 0.72, -0.06], [x + 0.05, 0.92, -0.04], [x - 0.04, 1.08 + (i % 3) * 0.1, -0.06]], ("#5fae7c", "#8fd08f", "#e58f8d")[i % 3], n=5, g="sway") for i, x in enumerate((-0.88, -0.78, -0.5, 0.3, 0.42, 0.8, 0.9))] + [S(0.17, 0.12, 0.12, -0.2, 0.7, 0.04, "#b9a4b8", n=9), S(0.1, 0.09, 0.1, 0.02, 0.7, 0.08, "#d7c4cc", n=8), S(0.12, 0.14, 0.08, 0.62, 0.7, -0.02, "#f0a86c", n=8), C(0.05, 0.1, 0.66, 0.84, 0, "#f6cf6e", top=0.02, n=8), B(2.0, 0.84, 0.02, 0, 0.67, 0.27, "#e2f7f6", g="glass")] + [B(0.03, 0.86, 0.56, s * 1.0, 0.67, 0, "#e2f7f6", g="glass") for s in (-1, 1)]
    q.put(tk, at=(wx, Z + 0.62), block=[2.2, 0.75], id="tank")
    q.tap("fish", "Say hi", (wx, 0.5, Z + 0.7), (2.1, 1.2, 0.7), stand=[wx, -2.1], face=180, icon="hp-fish")
    q.quiet([C(1.75, 0.018, 0, 0, 0, "#f1ddcf", n=44, f="plush"), C(1.58, 0.022, 0, 0, 0, "#dfe9d8", n=44, f="plush")], at=(wx, -0.35))
    q.put(use="quiet-curved-sofa", at=(wx - 1.95, -0.5), ry=70, col=1)
    q.put(use="quiet-lounge", at=(wx + 1.9, -0.9), ry=-62, col=1)
    q.put([C(0.46, 0.05, 0, 0.36, 0, WHITE, n=28, f="marble"), C(0.2, 0.36, 0, 0, 0, WOOD, n=16, f="fluted"), B(0.28, 0.02, 0.2, -0.14, 0.41, 0.08, SAGE, e=[0, 20, 0]), B(0.26, 0.02, 0.19, -0.13, 0.43, 0.08, "#f6cf6e", e=[0, 4, 0]), B(0.26, 0.02, 0.19, 0.18, 0.41, -0.1, ROSE, e=[0, -30, 0])] + move(flowers((WHITE, "#f7b8b4", "#f6dfa6"), 0.85), 0.05, 0.41, -0.18), at=(wx, -0.55), block=[0.8, 0.8])
    q.sit("sofa", [wx - 1.8, 0.43, -0.75], 70, label="Sit down", stand=[wx - 1.1, 0.25]); q.sit("chair", [wx + 1.82, 0.43, -0.88], -62, stand=[wx + 1.1, 0.1])
    q.put(tree(r, 3.0, CREAM), at=(wx + 2.5, Z + 0.75), block=[0.7, 0.7])
    # small ones: a low table with blocks and a bead track
    q.quiet([C(0.95, 0.02, 0, 0, 0, "#f8d9cf", n=32, f="plush")] + [S(0.25, 0.012, 0.25, math.sin(a) * 0.82, 0, math.cos(a) * 0.82, "#f8d9cf", n=14) for a in [i * math.pi / 5 for i in range(10)]], at=(wx - 0.1, 2.15))
    q.put([C(0.4, 0.05, 0, 0.36, 0, WHITE, n=26)] + [C(0.035, 0.36, math.sin(a) * 0.28, 0, math.cos(a) * 0.28, WOOD, n=8) for a in (0.6, 2.7, 4.8)] + [T(0.012, [[-0.28, 0.41, 0], [-0.2, 0.7, 0.04], [0, 0.55, 0], [0.16, 0.76, -0.04], [0.28, 0.41, 0]], ROSE, n=14), T(0.012, [[-0.24, 0.41, 0.12], [-0.05, 0.62, 0.1], [0.24, 0.41, 0.12]], SAGED, n=10)] + [S(0.035, 0.035, 0.035, x, y, z, c, n=8) for x, y, z, c in ((-0.21, 0.62, 0.03, "#f6cf6e"), (0.02, 0.53, 0, "#8fb8e6"), (0.15, 0.7, -0.03, SAGE), (-0.04, 0.58, 0.1, "#f0a86c"), (0.08, 0.57, 0.105, "#b9a4e2"))], at=(wx - 0.1, 2.05), block=[0.7, 0.7])
    # ---- the middle: reception, curved, warm slats, the sign of the house glowing behind it
    rx = 0.75
    slats = [B(4.3, 3.1, 0.05, 0, 0.16, 0.03, "#dbb48a")] + [B(0.07, 3.1, 0.06, -2.1 + i * 0.14, 0.16, 0.07, WOOD, f="woodx") for i in range(31)]
    w(slats, rx)
    w([C(0.86, 0.06, rx, 2.12, 0.12, WHITE, n=40, e=[90, 0, 0]), O(0.86, 0.03, rx, 2.12, 0.16, "#fff0cf", g="neon", n=40), H(3.0, rx, 2.12, 0.1, "#ffdcae", b=1.1)] + move(emblem(0.95), rx, 2.06, 0.18))
    half = []
    for i in range(12):
        a = math.radians(-90 + (i + 0.5) * 15); nx, nz = math.sin(a) * 1.85, math.cos(a) * 0.95; t = math.degrees(math.atan2(math.sin(a) / 1.85, math.cos(a) / 0.95)); ln = 0.02 + math.hypot(math.cos(a) * 1.85, math.sin(a) * 0.95) * math.radians(15) * 1.06
        half += [B(ln, 0.94, 0.1, nx, 0, nz, SAGE, f="fluted", e=[0, t, 0]), B(ln * 1.02, 0.07, 0.13, nx, 0, nz, GOLD, e=[0, t, 0]), B(ln * 1.07, 0.07, 0.42, nx * 0.96, 0.94, nz * 0.96, WHITE, f="marble", e=[0, t, 0]), B(ln * 1.02, 0.025, 0.12, nx, 0.86, nz, GOLD, e=[0, t, 0])]
    half += move(emblem(0.46), 0, 0.26, 1.02) + [B(0.44, 0.3, 0.025, -0.62, 1.04, 0.62, WHITE, r=0.01, e=[-12, 160, 0]), B(0.2, 0.02, 0.16, -0.62, 1.01, 0.68, GOLD), C(0.05, 0.02, 0.35, 1.01, 0.82, GOLD, n=14, f="metal"), S(0.05, 0.04, 0.05, 0.35, 1.03, 0.82, GOLD, n=12, f="metal"), S(0.012, 0.014, 0.012, 0.35, 1.07, 0.82, GOLD, n=6)] + move(flowers((WHITE, ROSE, "#f7b8b4", WHITE, "#f6dfa6"), 1.5, 11, "#e6f0ea"), 1.18, 1.01, 0.6) + [C(0.07, 0.08, 0.72, 1.01, 0.76, "#f3d2c8", n=14)] + [C(0.022, 0.12, 0.72 + a * 0.03, 1.07, 0.76 + b * 0.03, c, n=8, e=[b * 9, 0, -a * 9]) for a, b, c in ((-1, 0, ROSE), (1, 0, "#f6cf6e"), (0, 1, SAGE), (0, -1, "#b9a4e2"))] + [S(0.035, 0.035, 0.012, 0.72 + a * 0.05, 1.17, 0.76 + b * 0.05, c, n=9) for a, b, c in ((-1, 0, ROSE), (1, 0, "#f6cf6e"), (0, 1, SAGE), (0, -1, "#b9a4e2"))]
    q.put(half, at=(rx, -2.25), block=False)
    q.put([B(0.02, 0.02, 0.02, 0, -0.03, 0, GOLD)], at=(rx, -1.9), block=[3.7, 1.7], shadow=False)
    q.tap("hello", "Say hi", (rx - 1.25, 0.3, -1.9), (1.4, 1.05, 1.0), stand=[rx, -0.4], face=180, icon="people")
    # A lamp of glass drops over the desk, from the high ceiling.
    drops = [B(2.4, 0.05, 0.2, 0, 0.0, 0, WOOD, f="woodx", r=0.02)]
    for i, (x, y) in enumerate(((-1.0, 0.7), (-0.6, 1.1), (-0.2, 0.82), (0.2, 1.25), (0.6, 0.9), (1.0, 0.62))): drops += [T(0.008, [[x, 0, 0], [x, -y, 0]], GOLD, n=1), S(0.12, 0.15, 0.12, x, -y - 0.28, 0, ("#fff1cf", "#ffe3cf", "#eaf6e6")[i % 3], n=14, g="glow"), C(0.045, 0.05, x, -y - 0.02, 0, GOLD, n=10, f="metal")]
    q.quiet(drops + [H(2.6, 0, -1.2, 0.2, "#ffdcae", b=2.0)], at=(rx, HH - 0.5, -1.6))
    # ---- the door to the exam room, with a bench and a height chart like a giraffe beside it
    cx = 3.95
    w(door(cx, SAGED, steth(1.15), 1.5)); flat(q, [B(1.6, 0.02, 0.8, 0, 0, 0, SAGED, f="plush"), B(1.46, 0.026, 0.66, 0, 0, 0, SAGE, f="plush")], cx, Z + 0.62)
    q.tap("clinic", "Exam room", (cx, 0, Z + 0.1), (1.6, 2.0, 0.4), icon="hp-steth", stand=[cx, -2.85], face=180)
    # ---- the kids' doctor: a round little door like one in a storybook, with a fox, a low window and a balloon
    kx = 5.8; w(kids_door(), kx); flat(q, [B(1.3, 0.02, 0.7, 0, 0, 0, "#f0bf62", f="plush"), B(1.18, 0.026, 0.58, 0, 0, 0, "#f9e2a4", f="plush")], kx, Z + 0.58)
    q.tap("kids", "Kids' doctor", (kx, 0, Z + 0.1), (1.4, 2.2, 0.4), icon="hp-teddy", stand=[kx, -2.85], face=180)
    # ---- the elevator
    ex = 7.98
    q.quiet(lift_front(), at=(ex, Z + 0.02), id="lift")
    q.tap("lift", "Elevator", (ex, 0, Z + 0.15), (1.9, 2.0, 0.5), icon="hp-lift", stand=[ex, -2.75], face=180)
    r.random()
    # ---- far right: the coffee bar
    bx = 11.05
    w([B(3.3, 2.0, 0.05, bx, 1.05, 0.03, "#eef3ea", f="gloss")] + [B(0.012, 2.0, 0.055, bx - 1.65 + i * 0.22, 1.05, 0.034, "#d6e2d3") for i in range(1, 15)] + [B(3.3, 0.012, 0.055, bx, 1.05 + i * 0.22, 0.034, "#d6e2d3") for i in range(1, 10)] + [B(2.7, 0.05, 0.26, bx, 1.75, 0.16, WOOD, f="woodx"), B(2.7, 0.05, 0.26, bx, 2.35, 0.16, WOOD, f="woodx")])
    w([C(0.05, 0.09, bx - 1.2 + i * 0.16, 1.8, 0.16, (WHITE, BLUSH, SAGE)[i % 3], top=0.06, n=12) for i in range(8)] + [C(0.07, 0.2, bx + 0.35 + i * 0.22, 1.8, 0.16, ("#8a5a3c", "#c99a6c", "#f0e0c4", "#6d8f70")[i], n=12, f="gloss") for i in range(4)] + [C(0.072, 0.03, bx + 0.35 + i * 0.22, 2.0, 0.16, GOLD, n=12) for i in range(4)] + [B(0.2, 0.26, 0.05, bx - 1.1 + i * 0.27, 2.4, 0.16, c, e=[-8, 0, 0]) for i, c in enumerate((ROSE, SAGED, "#f6cf6e"))])
    w(move(person_plant(r, 9, CREAM), bx + 0.9, 2.4, 0.16, 0.8) + move(person_plant(r, 9, SAGE), bx + 0.1, 2.4, 0.16, 0.7))
    # the menu in pictures
    w([B(1.1, 0.5, 0.05, bx, 2.75 - 0.05, 0.05, SAGED, r=0.04)] + [C(0.075, 0.12, bx - 0.3, 2.84, 0.09, WHITE, top=0.09, n=12), F("heart", 0.18, 0.17, 0.02, bx, 2.85, 0.09, ROSE, n=4), O(0.075, 0.04, bx + 0.3, 2.95, 0.1, "#f3b1c4", n=14)])
    bar = [B(3.1, 0.98, 0.6, 0, 0, 0, WOOD, f="fluted", r=0.02), B(3.12, 0.07, 0.62, 0, 0, 0, GOLD), B(3.24, 0.07, 0.74, 0, 0.98, 0, WHITE, f="marble", r=0.015)]
    bar += [B(0.72, 0.42, 0.42, -0.95, 1.05, -0.05, "#e9efe6", r=0.06, f="gloss"), B(0.74, 0.05, 0.44, -0.95, 1.47, -0.05, GOLD), B(0.6, 0.03, 0.26, -0.95, 1.06, 0.2, "#6d5a52"), S(0.035, 0.035, 0.02, -1.2, 1.38, 0.17, "#ffe9b8", n=8, g="glow")] + [C(0.03, 0.12, -1.1 + i * 0.3, 1.2, 0.2, GOLD, n=8, f="metal") for i in range(2)] + [C(0.045, 0.07, -1.1 + i * 0.3, 1.09, 0.2, (BLUSH, WHITE)[i], top=0.055, n=12) for i in range(2)]
    bar += [B(1.2, 0.03, 0.4, 0.75, 1.05, 0, GOLD), B(1.2, 0.42, 0.02, 0.75, 1.07, 0.2, "#eaf6f2", g="glass"), B(1.2, 0.02, 0.42, 0.75, 1.49, 0, "#eaf6f2", g="glass"), B(1.16, 0.02, 0.3, 0.75, 1.28, -0.04, WHITE)]
    for i in range(5): bar += [O(0.06, 0.035, 0.3 + i * 0.22, 1.12, 0.05, ("#f3b1c4", "#a8683f", "#f6dfa6")[i % 3], n=14, e=[90, 0, 0]), C(0.05, 0.05, 0.3 + i * 0.22, 1.3, -0.02, "#c98a57", top=0.062, n=10), S(0.06, 0.05, 0.06, 0.3 + i * 0.22, 1.34, -0.02, (WHITE, ROSE, "#cfe3d2")[i % 3], n=9)]
    q.put(bar, at=(bx, -2.35), block=[3.3, 0.8]); q.put([B(0.02, 0.02, 0.02, 0, -0.03, 0, GOLD)], at=(bx, -3.3), block=[3.6, 1.0], shadow=False)
    q.tap("coffee", "Get a coffee", (bx - 0.1, 0.4, -2.2), (3.0, 1.6, 0.9), stand=[bx - 0.3, -1.3], face=180, icon="coffee")
    q.put([C(0.36, 0.04, 0, 0.72, 0, WHITE, n=26, f="marble"), C(0.03, 0.72, 0, 0, 0, GOLD, n=10, f="metal"), C(0.22, 0.03, 0, 0, 0, GOLD, n=20, f="metal")] + move(flowers((WHITE, ROSE), 0.55, 5), 0.05, 0.76, -0.08), at=(10.4, 0.75), block=[0.6, 0.6])
    for x, ry in ((9.6, 90), (11.2, -90)): q.put(use="quiet-dining-chair", at=(x, 0.75), ry=ry, col=1)
    q.sit("cafe1", [9.62, 0.45, 0.75], 90, stand=[9.7, 1.45]); q.put(tree(r, 2.2, "#e8efe4"), at=(12.2, 1.7), block=[0.7, 0.7])
    # one big picture on the wall at the end
    flat_ = art(0, 0, 1.9, 2.3, "sun"); q.quiet(flat_, at=(W / 2 - 0.02, 1.35, -1.3), ry=-90)
    q.lamps += [{"at": [rx, 3.0, -1.4], "col": "#ffdcae", "r": 5.2, "always": True}, {"at": [wx, 2.4, -1.8], "col": "#d8f4ea", "r": 4.2}, {"at": [fx, 2.5, -1.6], "col": "#ffe0d0", "r": 3.8}, {"at": [7.0, 2.8, -1.8], "col": "#ffe6c0", "r": 4.4}, {"at": [bx, 2.4, -1.6], "col": "#ffd6a8", "r": 4.0}]
    return {"id": "hospital", "name": "Hospital", "icon": "hp-heart", "kind": "room", "area": [-12.6, -3.35, 12.6, 3.0], "room": {"w": W, "d": DD, "h": HH, "wall": "#fbf3e9", "wall2": "#f4e7da", "wallPat": "limewash", "floor": "#f8f2ea", "floor2": "#e6dccf", "floorPat": "marble", "trim": WHITE},
            "view": {"tall": 5.4, "wide": 5.2, "y": 1.75, "pitch": 11, "portrait": {"wide": 3.9, "pitch": 14, "y": 2.35}}, "arrive": {"start": {"at": [-10.6, -2.2]}, "clinic": {"at": [cx, -2.5]}, "kids": {"at": [kx, -2.5]}, "lift": {"at": [ex, -2.45]}}, "props": q.props, "taps": q.taps, "lamps": q.lamps}


# ---------------------------------------------------------------- the ward
BEDS = (-6.4, -3.2, 0.0, 3.2, 6.4)
def bed(c, c2, wood=WOOD):
    """A real bed, not a machine: warm wood, a soft headboard, a blanket with somebody's legs under it. The head is at the wall."""
    p = [B(1.3, 0.34, 2.05, 0, 0.12, 1.05, wood, f="woodx", r=0.03), B(1.2, 0.2, 1.98, 0, 0.42, 1.05, WHITE, r=0.07), B(1.36, 1.12, 0.12, 0, 0.12, 0.06, c, f="linen", r=0.06), S(0.68, 0.22, 0.06, 0, 1.02, 0.06, c, n=18, f="linen")]
    p += [B(1.3, 0.18, 1.22, 0, 0.52, 1.5, c, f="linen", r=0.08), B(1.31, 0.19, 0.3, 0, 0.52, 1.8, c2, f="linen", r=0.07), B(0.56, 0.22, 1.0, 0, 0.61, 1.38, c, f="linen", r=0.1), B(1.3, 0.2, 0.22, 0, 0.53, 0.92, WHITE, f="linen", r=0.08), B(0.6, 0.24, 0.24, 0, 0.61, 0.93, WHITE, f="linen", r=0.1)]
    p += [B(0.92, 0.42, 0.18, 0, 0.6, 0.24, WHITE, f="linen", r=0.09, e=[-14, 0, 0])] + [C(0.05, 0.13, x, 0, z, GOLD, n=10) for x in (-0.56, 0.56) for z in (0.12, 1.96)]
    return p


def nightstand(c, lampc):
    return [B(0.46, 0.52, 0.42, 0, 0.06, 0, WOOD, f="woodx", r=0.03), B(0.4, 0.19, 0.02, 0, 0.32, 0.215, c), S(0.02, 0.02, 0.02, 0, 0.41, 0.23, GOLD, n=7), B(0.5, 0.03, 0.46, 0, 0.58, 0, WHITE, r=0.01), C(0.012, 0.2, -0.12, 0.6, -0.08, GOLD, n=8), C(0.12, 0.13, -0.12, 0.78, -0.08, lampc, top=0.08, n=16, g="glow")]


def ward():
    q = Room(); r = random.Random(9); W, DD, HH = 22.0, 8.0, 4.6; Z = -DD / 2
    w = lambda parts, x=0, y=0, **k: wall_(q, parts, x, Z, y, **k)
    # sage panels up to the hip, a wooden rail, and a slim line of light under the ceiling
    w([B(W, 1.18, 0.05, 0, 0.12, 0.02, "#cfdec9"), B(W, 0.07, 0.1, 0, 1.3, 0.05, WOOD, f="woodx", r=0.02), B(W, 0.14, 0.07, 0, 0, 0.04, WHITE), B(W, 0.1, 0.2, 0, HH - 0.3, 0.1, "#fff4d6", g="neon")] + [B(0.025, 1.1, 0.03, -10.8 + i * 0.6, 0.16, 0.045, "#bcd0b5") for i in range(37)])
    cols = ((BLUSH, ROSE), ("#cfe0ee", "#9dbcd8"), ("#f6e2ae", "#eabf6a"), (SAGE, SAGED), ("#ddd0ee", "#b9a4e2"))
    for i, x in enumerate(BEDS):
        w(pane(x, 1.75, 1.55, 2.2, bars=1))
        # soft curtains; at the middle bed they are props of their own, so they can be drawn
        for s, n in ((-1, "l"), (1, "r")):
            if i == 2: q.quiet([B(0.19, 2.42, 0.1, -0.36 + j * 0.18, 1.42, 0.2, ("#fbe6b6", "#f4d798")[j % 2], f="linen", r=0.04) for j in range(5)], at=(x + s * 0.48, Z), id="curtain-" + n)
            else: w([B(0.17, 2.42, 0.1, x + s * (0.98 + j * 0.15), 1.42, 0.16, (WHITE, "#f4ece0")[j % 2], f="linen", r=0.04) for j in range(2)])
        w([B(2.7, 0.04, 0.05, x, 3.86, 0.2, GOLD)])
        q.put(bed(*cols[i]), at=(x, Z + 0.05), block=False); q.quiet([B(0.02, 0.02, 0.02, 0, -0.03, 0, GOLD)], at=(x, Z + 1.1), block=[1.4, 2.2])
        q.put(nightstand(cols[i][0], ("#ffe9c4", "#ffe3d6")[i % 2]), at=(x - 1.02, Z + 0.4), block=[0.5, 0.6])
        flat(q, [C(0.62, 0.016, 0, 0, 0, cols[i][0], n=30, f="plush", sc=[1, 1, 1.5]), C(0.52, 0.02, 0, 0, 0, WHITE, n=30, f="plush", sc=[1, 1, 1.5])], x + 1.15, Z + 1.55)
        q.tap(f"bed{i + 1}", "Visit", (x, 0.2, Z + 0.9), (1.3, 1.45, 1.7), stand=[x + 1.1, Z + 1.55], face=-100, icon="hp-heart")
        if i % 2 == 0 and i < 4: q.put(use="quiet-dining-chair", at=(x + 1.62, Z + 0.55), ry=-20, col=1)
    # pictures on the piers between the windows
    for i, x in enumerate((-4.8, -1.6, 1.6, 4.8)): w(art(x, 1.85, 0.72, 0.95, ("sun", "leaf", "blocks", "face")[i], (WOOD, GOLD)[i % 2]))
    # the elevator on the left
    ex = -9.55; q.quiet(lift_front(), at=(ex, Z + 0.02), id="lift"); q.tap("lift", "Elevator", (ex, 0, Z + 0.15), (1.9, 2.0, 0.5), icon="hp-lift", stand=[ex, -2.75], face=180); q.put(locker(), at=(-7.85, Z + 0.32), block=[1.05, 0.5], id="locker"); q.tap("locker", "Work clothes", (-7.85, 0, Z + 0.35), (1.1, 2.0, 0.5), icon="hp-scrubs", stand=[-7.8, -2.75], face=180)
    # on the right: a reading corner with a round window seat, books, and the basket of the ward dog
    bx = 9.35
    w([B(2.7, 3.0, 0.3, bx, 0, 0.1, WOOD, f="woodx", r=0.02)] + [B(2.5, 0.52, 0.06, bx, 0.62 + i * 0.6, 0.24, "#f8ede0") for i in range(4)] + [B(2.56, 0.04, 0.3, bx, 0.6 + i * 0.6, 0.18, WOODD, f="woodx") for i in range(5)])
    books = []
    for k in range(4):
        x = bx - 1.18
        while x < bx + 1.1:
            if r.random() < 0.2: x += r.uniform(0.12, 0.3); continue
            t, h = r.uniform(0.05, 0.09), r.uniform(0.28, 0.42); books.append(B(t, h, 0.2, x + t / 2, 0.65 + k * 0.6, 0.3, r.choice((ROSE, SAGE, SAGED, "#f6cf6e", "#8fb8e6", "#b9a4e2", CREAM, "#f0a86c")), r=0)); x += t + 0.012
    w(books)
    q.put(use="quiet-lounge", at=(bx - 0.55, -2.3), ry=20, col=1); q.sit("chair", [bx - 0.53, 0.43, -2.25], 20, stand=[bx - 0.5, -1.5])
    q.put([C(0.44, 0.2, 0, 0, 0, "#d9b184", top=0.5, n=26, f="fluted"), C(0.4, 0.05, 0, 0.12, 0, BLUSH, n=26, f="plush"), O(0.46, 0.09, 0, 0.17, 0, "#e3c096", n=26, e=[90, 0, 0])], at=(bx + 0.85, -1.9), block=[0.9, 0.8])
    # the hall in front: a runner of warm floor with two lanes, a finish line in brass and ribbon
    q.quiet([B(16.4, 0.02, 2.1, 0, 0, 0, "#dbe8d6", f="plush"), B(16.2, 0.023, 0.06, 0, 0, 0, WHITE, f="plush"), B(16.4, 0.022, 0.08, 0, 0, 1.03, SAGED, f="plush"), B(16.4, 0.022, 0.08, 0, 0, -1.03, SAGED, f="plush")] + [B(0.21, 0.025, 0.21, 7.0 + i * 0.21, 0, -0.94 + j * 0.21, (SAGED, WHITE)[(i + j) % 2], r=0) for i in range(2) for j in range(10)], at=(0, 1.6))
    q.tap("race", "Race", (-7.3, 0, 1.6), (1.3, 1.2, 1.6), stand=[-7.3, 0.3], face=0, icon="hp-chair")
    q.lamps += [{"at": [x, 2.6, -1.8], "col": "#ffe2bd", "r": 4.2} for x in (-6.4, -1.6, 3.2, 8.6)]
    return {"id": "ward", "name": "Ward", "icon": "hp-bed", "kind": "room", "area": [-10.6, -3.35, 10.6, 3.0], "room": {"w": W, "d": DD, "h": HH, "wall": "#fdf6ea", "wall2": "#f6eadb", "wallPat": "limewash", "floor": "#e8cda8", "floor2": "#d9b98f", "floorPat": "planks", "trim": WHITE},
            "view": {"tall": 5.0, "wide": 5.2, "y": 1.6, "pitch": 12, "portrait": {"wide": 3.9, "pitch": 15, "y": 1.9}}, "arrive": {"start": {"at": [ex, -2.45]}, "lift": {"at": [ex, -2.45]}}, "props": q.props, "taps": q.taps, "lamps": q.lamps}


def locker():
    """Her locker: one door stands open, with the white coat, a cap and soft shoes inside."""
    p = [B(1.02, 2.06, 0.05, 0, 0.06, -0.2, SAGED), B(0.05, 2.06, 0.44, -0.49, 0.06, 0, SAGE, r=0.01), B(0.05, 2.06, 0.44, 0.49, 0.06, 0, SAGE, r=0.01), B(0.04, 2.06, 0.42, 0, 0.06, 0, SAGE), B(1.06, 0.07, 0.5, 0, 2.1, 0, WOOD, f="woodx", r=0.02), B(1.02, 0.07, 0.46, 0, 0, 0, WOOD, f="woodx", r=0.01), B(0.46, 0.03, 0.4, 0.25, 1.66, 0, WHITE)]
    p += [B(0.47, 1.98, 0.04, -0.25, 0.1, 0.22, SAGE, r=0.01), B(0.03, 0.3, 0.04, -0.07, 1.0, 0.26, GOLD)] + [B(0.26, 0.025, 0.02, -0.25, 1.72 + i * 0.07, 0.245, SAGED, r=0) for i in range(3)] + move(emblem(0.2), -0.25, 1.3, 0.24)
    p += [T(0.012, [[0.05, 1.54, 0], [0.45, 1.54, 0]], GOLD, n=2)]
    for x, c, l in ((0.16, WHITE, 0.98), (0.26, SAGE, 0.62), (0.35, "#f3b9b0", 0.62)): p += [B(0.07, l, 0.32, x, 1.46 - l, 0, c, f="linen", r=0.03), T(0.008, [[x, 1.45, 0], [x, 1.53, 0]], GOLD, n=2)]
    p += [S(0.13, 0.1, 0.13, 0.25, 1.69, 0, "#f7e3dc", n=12), O(0.13, 0.02, 0.25, 1.71, 0, ROSE, n=16, e=[90, 0, 0])] + [B(0.1, 0.08, 0.24, 0.19 + i * 0.13, 0.08, 0.03, WHITE, r=0.04) for i in range(2)]
    return p


# ---------------------------------------------------------------- her own office
def docoffice():
    """Only what never moves: the locker and a slim shelf for what comes with each title. The room itself is hers to decorate."""
    q = Room(); W, DD = 7.0, 5.0; Z = -DD / 2
    q.put(locker(), at=(-2.85, Z + 0.32), block=[1.05, 0.5], id="locker")
    q.tap("locker", "Work clothes", (-2.85, 0, Z + 0.35), (1.1, 2.0, 0.5), icon="hp-scrubs", stand=[-2.75, -1.35], face=180)
    q.tap("lift", "Elevator", (2.75, 0, Z + 0.1), (1.0, 2.1, 0.3), icon="hp-lift", stand=[2.7, -1.7], face=180)
    q.tap("curtain", "Curtains", (-0.35, 1.0, Z + 0.1), (2.2, 1.5, 0.2), stand=[0.8, -1.2], face=180)
    q.tap("cards", "Thank-you cards", (2.0, 2.4, Z + 0.1), (0.7, 0.3, 0.2), icon="hp-card", stand=[0.9, -0.9], face=180)
    from homes import it, onto, hung
    room = {"id": "docoffice", "w": W, "d": DD, "h": 3.2, "window": {"x": -0.35, "y": 1.62, "w": 2.1, "h": 1.3}, "door": {"x": 2.75, "w": 1, "h": 2.1}, "spawn": [2.4, -1.4], "at": [0, 0], "sees": "garden", "arch": {},
            "clear": [{"x": -2.85, "z": -2.0, "w": 1.15, "d": 1.1}, {"x": 2.75, "z": -2.0, "w": 1.1, "d": 1.0}, {"x": 3.0, "z": 0.95, "w": 1.0, "d": 0.7}, {"x": -3.05, "z": 2.15, "w": 0.8, "d": 0.6}],
            "start": {"wall": {"id": "boiserie", "col": 2}, "floor": {"id": "herringbone", "col": 0}, "window": {"id": "slim", "col": 0}, "curtain": {"id": "sheer", "col": 0}, "door": {"id": "smooth", "col": 0}, "mood": {"id": "clear", "col": 0},
                      "items": [it("sm-curve-desk", -0.35, -1.05, 2, 0, id="desk"), it("sm-hug-chair", -0.35, -1.68, 0, 3), it("quiet-bookcase", 1.35, -2.3, 0, 0, id="books"), onto("books", "quiet-books", 0, 0, 0, y=2.2), it("sc-rubber-plant", -1.85, -2.05, 0, 0), it("quiet-curved-sofa", -2.3, 0.2, 1, 4), it("sm-pebble-rug", -0.9, 0.75, 0, 4), it("sm-pebble-table", -0.75, 0.75, 0, 0, id="table"), onto("table", "succulents", 0, 0, 0, y=0.36), it("quiet-lounge", 1.0, 0.95, 3, 1), hung("quiet-art", "left", 0.5, 1.75, 0), hung("sm-line-prints", "right", -0.4, 1.75, 0), it("quiet-pendant", -0.35, 0.2, 0, 0, lit=1)]}, "boxes": []}
    for i, o in enumerate(room["start"]["items"]): o["id"] = o["id"] or f"s{i}"
    import json
    from townkit import rnd
    with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../src/data/rooms/docoffice.json"), "w") as f: json.dump(rnd(room), f, indent=1)
    return {"id": "docoffice", "name": "My office", "icon": "hp-office", "kind": "room", "area": [-W / 2, Z, W / 2, 2.5], "room": {"w": W, "d": DD, "h": 3.2, "wall": "#fbf3e9", "floor": "#d9b98f", "bare": True}, "view": {"tall": 4.4, "wide": 4.3}, "arrive": {"start": {"at": [2.4, -1.4]}, "lift": {"at": [2.7, -1.75]}}, "props": q.props, "taps": q.taps, "lamps": []}


PLACES = {"hospital": hospital, "ward": ward, "docoffice": docoffice}
def main():
    keep = townkit.BASIC; townkit.BASIC = keep + ("hp-heart", "hp-flowers", "hp-fish", "hp-steth", "hp-lift", "hp-bed", "hp-office", "coffee", "hp-coat", "hp-card", "hp-chair", "hp-scrubs")
    for i, f in PLACES.items(): save(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../src/data/places", i + ".json"), f())
    townkit.BASIC = keep


if __name__ == "__main__": main()
