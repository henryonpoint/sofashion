"""The grounds of Maple Hill: src/data/places/campus.json. The old hall with its clock tower stands in the middle, like in the painted view from the dorm window (src/view/campus.ts).
Run: python3 tools/campus.py   (what moves is in src/world/campus/)"""
import math, random, sys, os
sys.path.insert(0, os.path.dirname(__file__))
from fr_riverkit import row, put, quiet, wall, finish
from townkit import *
import town_hall

BRICK, BRICK2, STONE, STONE2, SLATE, COPPER, COPPER2 = "#b4644f", "#9c5343", "#f0e2c8", "#d9c8a8", "#66708c", "#7dbfa8", "#5d9f8b"
BERRY, CREAM, GOLD, OAK, IRON = "#8e2f4f", "#f7ecd8", "#e8b04a", "#6a3f35", "#3b3558"
LIT, SKY, MARBLE, LILAC, LILAC2 = "#ffdf9a", "#cfe3ea", "#fffaf0", "#cdb8ee", "#9d86cf"
BRONZE, BRONZE2 = "#b98a4e", "#8f6637"
FALL, WARM, COLD = ["autumn"], ["spring", "summer", "autumn"], ["winter"]


# ---------- the crest: a maple leaf over an open book ----------
LEAF = ((0, 1.0, 0, 0.62), (-0.46, 0.7, 48, 0.55), (0.46, 0.7, -48, 0.55), (-0.5, 0.3, 100, 0.42), (0.5, 0.3, -100, 0.42))
def maple(k, x, y, z, c=GOLD, t=0.05, g=None):
    """A maple leaf of five points, `k` high, standing on y."""
    q = [S(0.2 * k, 0.2 * k, t, x, y + 0.26 * k, z, c, n=7, g=g), B(0.05 * k, 0.32 * k, t, x, y - 0.06 * k, z, c, r=0, g=g)]
    for dx, dy, a, h in LEAF:
        r = math.radians(a); q.append(F("tri", 0.36 * k, h * k, t, x - math.sin(r) * 0.3 * k * (1 if a else 0), y + 0.42 * k + math.cos(r) * h * k * 0.42, z, c, n=1, e=[0, 0, 180 + a], g=g))
    return q


def crest(k=1.0, z=0.0, back=BERRY):
    """The shield, 1 wide and 1.25 high at k = 1, its foot at y 0."""
    a = [F("half", 1.0 * k, 1.5 * k, 0.1 * k, 0, 0.62 * k, z, GOLD, n=6, e=[0, 0, 180]), B(1.0 * k, 0.6 * k, 0.1 * k, 0, 0.62 * k, z, GOLD, r=0), F("half", 0.88 * k, 1.36 * k, 0.1 * k, 0, 0.62 * k, z + 0.03 * k, back, n=6, e=[0, 0, 180]), B(0.88 * k, 0.54 * k, 0.1 * k, 0, 0.62 * k, z + 0.03 * k, back, r=0)]
    a += maple(0.52 * k, 0, 0.58 * k, z + 0.1 * k, GOLD, 0.04 * k)
    for s in (-1, 1): a += [B(0.27 * k, 0.21 * k, 0.05 * k, s * 0.135 * k, 0.26 * k, z + 0.1 * k, CREAM, r=0, e=[0, 0, s * 9]), B(0.17 * k, 0.02 * k, 0.02 * k, s * 0.14 * k, 0.37 * k, z + 0.13 * k, "#c9a889", r=0, e=[0, 0, s * 9]), B(0.17 * k, 0.02 * k, 0.02 * k, s * 0.14 * k, 0.31 * k, z + 0.13 * k, "#c9a889", r=0, e=[0, 0, s * 9])]
    return a


def awin(x, y, w, h, c, z=0.0, bar=STONE):
    """A tall window with a round top, a stone edge and bars; y is its foot."""
    return [F("arch", w * 1.32, h * 1.12, 0.08, x, y + h * 0.5, z + 0.02, STONE, n=4), F("arch", w, h, 0.06, x, y + h * 0.5, z + 0.05, c, n=4, g="pane"), B(w * 0.09, h * 0.98, 0.04, x, y, z + 0.09, bar, r=0), B(w, w * 0.09, 0.04, x, y + h * 0.42, z + 0.09, bar, r=0), B(w * 1.5, 0.1, 0.22, x, y - 0.12, z + 0.06, STONE, r=0)]


def sash(x, y, w, h, c, z=0.0, frame="white", shut=None):
    q = [B(w + 0.18, h + 0.18, 0.06, x, y - 0.09, z + 0.02, frame, r=0), B(w, h, 0.05, x, y, z + 0.04, c, g="pane", r=0), B(0.05, h, 0.03, x, y, z + 0.075, frame, r=0), B(w, 0.05, 0.03, x, y + h * 0.5, z + 0.075, frame, r=0), B(w + 0.3, 0.08, 0.18, x, y - 0.14, z + 0.07, frame, r=0)]
    if shut: q += [B(w * 0.42, h + 0.1, 0.05, x + s * (w * 0.76 + 0.02), y - 0.05, z + 0.03, shut, r=0) for s in (-1, 1)]
    return q


def ivy(x0, x1, top, n, seed, side=1):
    """Climbs up a wall between x0 and x1, thin at the top. In autumn it turns red."""
    q = random.Random(seed); out = []
    for i in range(n):
        y = 0.1 + top * (i / n) ** 1.15; w = (x1 - x0) * (1 - 0.6 * y / top) * (1.9 if y < 0.9 else 1); x = (x0 + q.uniform(0, w)) if side > 0 else (x1 - q.uniform(0, w))
        out.append(S(q.uniform(0.15, 0.26), q.uniform(0.14, 0.22), 0.1, x, y, 0.06, ("hedge", "tree2", "#5f8f5c")[i % 3], n=6, g="sway"))
    return out


# ---------- the old hall ----------
def hall():
    w, h, tw = 10.4, 5.3, 1.95; q = []
    # Two wings with slate roofs.
    q += [B(w * 2, h, 4, 0, 0, -2, BRICK, g="brick", r=0), B(w * 2 + 0.1, 0.7, 0.2, 0, 0, 0.02, STONE, r=0), B(w * 2 + 0.1, 0.16, 0.16, 0, h * 0.5 - 0.04, 0.04, STONE, r=0), B(w * 2 + 0.5, 0.26, 0.5, 0, h - 0.08, 0.1, STONE, r=0)]
    q += [B(w * 2 + 0.2, 2.75, 0.14, 0, h - 0.05, -0.62, SLATE, r=0, e=[-36, 0, 0]), B(w * 2 + 0.2, 0.2, 2.6, 0, h + 2.18, -2.7, SLATE, r=0), B(w * 2, 2.2, 2.4, 0, h, -2.8, SLATE, r=0)] + [B(w * 2 + 0.22, 0.03, 0.05, 0, h + 0.35 + i * 0.42, -0.14 - i * 0.305, "#545d79", r=0) for i in range(5)]
    for s in (-1, 1):
        for i in range(4):
            x = s * (3.35 + i * 1.42); q += awin(x, 0.95, 0.72, 1.4, SKY if (i + s) % 3 else LIT) + awin(x, 3.05, 0.72, 1.55, LIT if (i + s) % 2 else SKY)
            if i in (0, 2):
                u = x + s * 0.71; q += [B(1.0, 1.0, 1.4, u, h + 0.2, -0.9, BRICK, g="brick", r=0), F("tri", 1.5, 0.75, 1.6, u, h + 1.55, -0.9, SLATE, n=1, e=[0, 0, 180]), F("tri", 1.12, 0.54, 0.08, u, h + 1.46, -0.07, STONE, n=1, e=[0, 0, 180]), B(0.5, 0.74, 0.06, u, h + 0.36, -0.17, LIT if i else SKY, g="pane", r=0), B(0.04, 0.74, 0.03, u, h + 0.36, -0.13, "white", r=0)]
        # The gable at the end of each wing.
        e = s * (w - 1.05); q += [B(3.0, h + 0.3, 1.2, e, 0, 0.1, BRICK, g="brick", r=0), B(3.1, 0.7, 1.3, e, 0, 0.12, STONE, r=0), F("tri", 3.5, 2.9, 1.2, e, h + 1.6, 0.1, STONE, n=1, e=[0, 0, 180]), F("tri", 2.96, 2.44, 0.2, e, h + 1.5, 0.66, BRICK, n=1, e=[0, 0, 180]), B(3.2, 0.18, 0.2, e, h + 0.16, 0.72, STONE, r=0), S(0.14, 0.18, 0.14, e, h + 3.0, 0.1, STONE2, n=7)]
        q += awin(e, 1.0, 1.25, 3.3, LIT, 0.7) + [B(1.2, 0.1, 0.05, e, 3.5, 0.79, STONE, r=0), O(0.33, 0.07, e, h + 1.15, 0.78, STONE, n=14), C(0.32, 0.05, e, h + 1.15, 0.76, LIT, n=12, e=[90, 0, 0], g="pane")]
        q += [B(0.32, h - 0.6, 0.1, e + d * 1.38, 0.6, 0.7, STONE, r=0) for d in (-1, 1)]
        q += [B(0.8, 2.4, 0.8, s * 6.1, h + 1.6, -2.9, BRICK, g="brick", r=0), B(0.95, 0.16, 0.95, s * 6.1, h + 4.0, -2.9, STONE, r=0)] + [C(0.13, 0.4, s * 6.1 + d, h + 4.1, -2.9, "#c9694a", n=6) for d in (-0.2, 0.2)]
    # The tower.
    T0, top, z = 1.95, 10.1, 0.75
    q += [B(T0 * 2, top, 3.4, 0, 0, z - 1.7, BRICK, g="brick", r=0), B(T0 * 2 + 0.2, 0.75, 3.6, 0, 0, z - 1.7, STONE, r=0)] + [B(0.42, top - 0.7, 0.2, s * (T0 - 0.12), 0.7, z, STONE, r=0) for s in (-1, 1)] + [B(T0 * 2 + 0.36, 0.26, 3.7, 0, y, z - 1.7, STONE, r=0) for y in (3.95, 6.7)] + [B(T0 * 2 + 0.5, 0.4, 3.9, 0, top - 0.1, z - 1.7, STONE, r=0)]
    for x in (-0.82, 0.82): q += awin(x, 4.5, 0.74, 1.75, LIT, z)
    for sx in (-1, 1):
        for sz in (0.1, -3.4): q += [B(0.55, 0.9, 0.55, sx * T0, top + 0.2, z + sz - 0.05, STONE, r=0), {"s": "cone", "d": [0.36, 1.3], "p": [sx * T0, top + 1.1, z + sz - 0.05], "c": SLATE, "n": 6}]
    # The roof of the bell room and the copper spire.
    q += [B(3.3, 0.3, 3.0, 0, top + 0.3, z - 1.7, COPPER2, r=0), {"s": "cone", "d": [2.32, 4.3], "p": [0, top + 0.55, z - 1.7], "c": COPPER, "n": 4, "e": [0, 45, 0]}, C(0.03, 1.4, 0, top + 4.6, z - 1.7, GOLD, n=5), S(0.13, 0.13, 0.13, 0, top + 4.75, z - 1.7, GOLD, n=8)]
    # The clock face; its hands are turned by the code.
    cy = 8.45; q += [C(1.3, 0.16, 0, cy - 0.08, z + 0.06, GOLD, n=28, e=[90, 0, 0]), C(1.14, 0.16, 0, cy - 0.08, z + 0.1, "#fffdf4", n=28, e=[90, 0, 0], g="pane")] + [B(0.06 if i % 3 else 0.1, 0.17 if i % 3 else 0.26, 0.03, math.sin(i * math.pi / 6) * 0.92, cy + math.cos(i * math.pi / 6) * 0.92 - (0.085 if i % 3 else 0.13), z + 0.19, IRON, r=0, e=[0, 0, -i * 30]) for i in range(12)]
    # The big oak door under a stone arch, with lanterns, the crest and two banners.
    q += [F("arch", 2.7, 3.75, 0.36, 0, 1.87, z + 0.14, STONE, n=8), F("arch", 2.05, 3.3, 0.1, 0, 1.65, z + 0.32, OAK, n=8), F("half", 1.7, 1.7, 0.05, 0, 2.3, z + 0.39, LIT, n=8, g="pane"), B(2.0, 0.12, 0.1, 0, 2.2, z + 0.38, STONE2, r=0), B(0.05, 2.2, 0.06, 0, 0, z + 0.39, "#4d2c26", r=0)] + [B(0.06, 0.8, 0.05, x, 2.3, z + 0.42, OAK, r=0, e=[0, 0, -x * 40]) for x in (-0.38, 0, 0.38)]
    for s in (-1, 1):
        q += [B(0.72, 0.8, 0.04, s * 0.48, 0.25, z + 0.39, "#7d4c3f", r=0), B(0.72, 0.85, 0.04, s * 0.48, 1.2, z + 0.39, "#7d4c3f", r=0), C(0.03, 0.5, s * 0.14, 0.9, z + 0.44, GOLD, n=5), B(0.1, 0.3, 0.2, s * 1.62, 2.4, z + 0.2, IRON, r=0), S(0.17, 0.23, 0.17, s * 1.62, 2.1, z + 0.36, "#ffe6ae", n=8, g="glow"), H(1.0, s * 1.62, 2.2, z + 0.5)]
        x = s * 2.62; q += [B(0.85, 0.06, 0.08, x, 4.15, 0.3, GOLD, r=0), B(0.7, 1.85, 0.04, x, 2.3, 0.3, BERRY, r=0), F("tri", 0.7, 0.4, 0.04, x, 2.1, 0.3, BERRY, n=1), B(0.72, 0.09, 0.05, x, 3.85, 0.305, GOLD, r=0)] + maple(0.62, x, 2.75, 0.34, GOLD, 0.03)
    q += move(crest(0.95), 0, 3.0 + 0.72, z + 0.3)
    q += [B(3.6, 0.14, 1.1, 0, 0, z + 0.55, STONE2, r=0), B(4.2, 0.07, 1.6, 0, 0, z + 0.8, STONE, r=0)]
    return q


# ---------- the library ----------
def library():
    w, b, ch = 6.9, 0.75, 4.7; e = b + ch; q = []
    q += [B(w * 2 + 0.7 - i * 0.2, 0.15, 0.36, 0, i * 0.15, 2.0 - i * 0.36, STONE if i % 2 else MARBLE, r=0) for i in range(5)] + [B(w * 2 - 0.1, b, 2.4, 0, 0, -0.75, MARBLE, r=0)]
    # Stone blocks beside the steps carry urns.
    for s in (-1, 1): q += [B(0.9, 1.0, 2.2, s * (w + 0.32), 0, 1.1, STONE, r=0), B(1.05, 0.12, 2.35, s * (w + 0.32), 1.0, 1.1, MARBLE, r=0)] + move([L([[0.12, 0], [0.12, 0.1], [0.34, 0.34], [0.4, 0.62], [0.46, 0.67]], MARBLE, 9), S(0.4, 0.3, 0.4, 0, 0.78, 0, "hedge", n=7, g="sway")] + [S(0.13, 0.11, 0.13, math.sin(a) * 0.27, 0.92, math.cos(a) * 0.27, c, n=5) for a, c in ((0.2, "blossom"), (1.6, CREAM), (-1.2, "blossom"), (3.1, CREAM), (-0.4, CREAM))], s * (w + 0.32), 1.12, 1.5)
    # The wall behind the columns glows; doors in the middle, tall windows beside them.
    q += [B(w * 2 - 0.5, ch, 5.0, 0, b, -4.2, "#f3ead8", r=0)]
    for i in range(7):
        x = -w * 0.857 + i * w * 0.857 / 3
        if i == 3: continue
        q += awin(x, b + 0.55, 1.05, 3.3, LIT, -1.7, MARBLE) + [B(1.05, 0.09, 0.04, x, b + 0.55 + 2.3, -1.61, MARBLE, r=0)]
    q += [F("arch", 2.3, 3.9, 0.2, 0, b + 1.95, -1.64, STONE2, n=8), F("arch", 1.8, 3.5, 0.1, 0, b + 1.75, -1.53, "#3f6b58", n=8), F("half", 1.5, 1.5, 0.05, 0, b + 2.58, -1.46, LIT, n=8, g="pane"), B(1.8, 0.1, 0.1, 0, b + 2.48, -1.46, GOLD, r=0), B(0.05, 2.45, 0.05, 0, b, -1.46, "#2f5243", r=0)]
    for s in (-1, 1): q += [B(0.56, 1.5, 0.05, s * 0.44, b + 0.75, -1.46, LIT, g="pane", r=0), B(0.05, 1.5, 0.03, s * 0.44, b + 0.75, -1.43, GOLD, r=0), C(0.03, 0.5, s * 0.1, b + 0.9, -1.4, GOLD, n=5), S(0.16, 0.2, 0.16, s * 1.42, b + 2.2, -1.35, "#ffe6ae", n=8, g="glow"), H(1.0, s * 1.42, b + 2.3, -1.2)]
    # Eight columns.
    for i in range(8):
        x = -w + 0.62 + i * (w * 2 - 1.24) / 7
        q += [B(0.72, 0.16, 0.72, x, b, 0.02, STONE, r=0), C(0.33, 0.14, x, b + 0.15, 0.02, MARBLE, n=10), C(0.27, ch - 0.5, x, b + 0.28, 0.02, MARBLE, top=0.225, n=10), C(0.24, 0.12, x, e - 0.24, 0.02, STONE, top=0.36, n=10), B(0.74, 0.14, 0.74, x, e - 0.13, 0.02, MARBLE, r=0)]
    q += [B(w * 2, 0.4, 1.0, 0, e, -0.05, MARBLE, r=0), B(w * 2 - 0.1, 0.42, 0.94, 0, e + 0.4, -0.05, STONE, r=0), row(B(0.2, 0.2, 0.08, -w + 0.32, e + 0.5, 0.44, MARBLE, r=0), 20, (w * 2 - 0.64) / 19), B(w * 2 + 0.4, 0.2, 1.4, 0, e + 0.8, 0, MARBLE, r=0), B(w * 2 - 0.3, 1.1, 4.6, 0, e, -2.9, "#f3ead8", r=0)]
    # The triangle over them: an open book with a leaf, and stars around.
    q += [F("tri", w * 2 + 0.4, 2.15, 1.2, 0, e + 2.07, -0.1, MARBLE, n=1, e=[0, 0, 180]), F("tri", w * 2 - 1.3, 1.65, 0.1, 0, e + 1.94, 0.5, "#e2d3b8", n=1, e=[0, 0, 180])]
    for s in (-1, 1): q += [B(1.15, 0.62, 0.1, s * 0.58, e + 1.24, 0.6, MARBLE, r=0, e=[0, 0, s * 8]), B(1.2, 0.1, 0.09, s * 0.58, e + 1.16, 0.58, BERRY, r=0, e=[0, 0, s * 8])] + [B(0.8, 0.05, 0.03, s * 0.58, e + 1.42 + i * 0.16, 0.66, "#cbb693", r=0, e=[0, 0, s * 8]) for i in range(2)] + [F("star", 0.34 - 0.07 * i, 0.34 - 0.07 * i, 0.05, s * (1.75 + i * 0.85), e + 1.42 - i * 0.12, 0.58, GOLD, n=1) for i in range(3)]
    q += maple(0.62, 0, e + 1.88, 0.6, GOLD, 0.05)
    # The drum with its windows and the green dome.
    dz, dy = -4.1, e + 1.0
    q += [C(3.35, 0.4, 0, dy, dz, MARBLE, n=28), C(3.05, 2.35, 0, dy + 0.3, dz, "#f3ead8", n=28), C(3.4, 0.24, 0, dy + 2.6, dz, MARBLE, n=28), D(3.15, 2.75, 3.15, 0, dy + 2.8, dz, COPPER, n=28)]
    for i in range(9):
        a = math.radians(-80 + i * 20); q += [F("arch", 0.62, 1.4, 0.08, math.sin(a) * 3.05, dy + 1.6, dz + math.cos(a) * 3.05, LIT, n=4, g="pane", e=[0, math.degrees(a), 0])] + ([C(0.1, 2.3, math.sin(a + 0.175) * 3.14, dy + 0.35, dz + math.cos(a + 0.175) * 3.14, MARBLE, n=6)] if i < 8 else [])
    q += [T(0.06, [[math.sin(a) * 3.17 * math.cos(t), dy + 2.8 + 2.77 * math.sin(t), dz + math.cos(a) * 3.17 * math.cos(t)] for t in (0, 0.35, 0.7, 1.05, 1.35)], COPPER2, n=3) for a in [math.radians(-75 + i * 30) for i in range(6)]]
    q += [C(0.62, 0.2, 0, dy + 5.45, dz, MARBLE, n=10), C(0.42, 0.75, 0, dy + 5.6, dz, LIT, n=8, g="pane")] + [C(0.06, 0.8, math.sin(a) * 0.5, dy + 5.6, dz + math.cos(a) * 0.5, MARBLE, n=5) for a in (-1.0, -0.33, 0.33, 1.0)] + [D(0.62, 0.55, 0.62, 0, dy + 6.35, dz, COPPER, n=10), C(0.035, 0.6, 0, dy + 6.8, dz, GOLD, n=5), S(0.13, 0.13, 0.13, 0, dy + 7.2, dz, GOLD, n=8)]
    return q


# ---------- Starlight House ----------
def signs(k, c=GOLD, z=0.0, gap=1.0, g=None):
    """Star, heart, moon."""
    return [F("star", 0.62 * k, 0.62 * k, 0.09 * k, -gap * k, 0, z, c, n=1, g=g), F("heart", 0.6 * k, 0.6 * k, 0.09 * k, 0, 0, z, c, n=4, g=g), F("moon", 0.62 * k, 0.62 * k, 0.09 * k, gap * k, 0, z, c, n=6, g=g)]


def rose(x, z, h, n, seed, cols=("#f4a3c0", "#fffaf0", "#cdb1ff")):
    q = random.Random(seed); o = [S(0.5, h * 0.52, 0.42, x, 0, z, "hedge", n=7, g="sway"), S(0.36, h * 0.4, 0.34, x + 0.28, 0.05, z + 0.1, "hedge", n=6, g="sway")]
    for i in range(n): a = q.uniform(-1.3, 1.3); y = q.uniform(0.35, 1.0); o.append(S(0.085, 0.08, 0.085, x + 0.05 + math.sin(a) * 0.46, h * y * 0.92, z + math.cos(a) * 0.36 * (1.15 - y * 0.5), cols[i % len(cols)], n=5, season=None))
    return o


def starlight():
    w, W, R0 = 5.0, "#fffaf4", "#8f89ab"; q = []
    q += [B(w * 2, 6.0, 4.4, 0, 0, -2.2, W, r=0)] + [B(w * 2 + 0.02, 0.03, 0.04, 0, 0.55 + i * 0.36, 0.005, "#e9e0ea", r=0) for i in range(15)] + [B(0.28, 6.0, 0.1, s * (w - 0.1), 0, 0.03, "white", r=0) for s in (-1, 1)]
    # The hipped roof with two dormers and chimneys.
    q += [B(w * 2 + 0.7, 0.22, 0.6, 0, 5.95, 0.1, "white", r=0), B(w * 2 + 0.5, 2.5, 0.12, 0, 6.05, -0.72, R0, r=0, e=[-42, 0, 0]), B(w * 2 + 0.3, 0.16, 2.6, 0, 7.92, -2.9, R0, r=0), B(w * 2, 1.9, 2.6, 0, 6.05, -2.9, R0, r=0)]
    for s in (-1, 1):
        q += [B(0.7, 2.1, 0.7, s * 4.3, 7.1, -2.4, "#c98a7c", g="brick", r=0), B(0.85, 0.14, 0.85, s * 4.3, 9.2, -2.4, "white", r=0)]
        for x in (3.62,): q += [B(1.0, 1.0, 1.2, s * x, 6.25, -0.75, W, r=0), F("tri", 1.4, 0.62, 1.4, s * x, 7.5, -0.75, R0, n=1, e=[0, 0, 180])] + sash(s * x, 6.42, 0.55, 0.7, LIT, -0.13)
        q += sash(s * 3.75, 0.95, 1.15, 1.75, LIT, 0, "white", LILAC2) + sash(s * 3.75, 3.75, 0.95, 1.5, SKY if s < 0 else LIT, 0, "white", LILAC2)
        q += sash(s * 1.55, 3.85, 0.8, 1.4, LIT, 0, "white", None) + sash(s * 1.68, 0.85, 0.7, 1.7, LIT, 0, "white", None)
        # Window boxes.
        for x, y in ((3.75, 0.68), (3.75, 3.5)): q += [B(1.35, 0.2, 0.26, s * x, y - 0.1, 0.18, "white", r=0)] + [S(0.13, 0.12, 0.12, s * x - 0.56 + i * 0.225, y + 0.06, 0.2, ("blossom", "hedge", "#cdb1ff")[i % 3], n=5) for i in range(6)]
    # The porch over both floors: four tall columns and a gable with the three signs.
    q += [B(6.6, 0.3, 2.3, 0, 0, 1.15, "#efe6ea", r=0), B(3.2, 0.15, 0.4, 0, 0, 2.5, "white", r=0), B(6.5, 0.05, 2.2, 0, 0.29, 1.15, "#d9c7e6", r=0)]
    for x in (-2.95, -1.35, 1.35, 2.95): q += [B(0.5, 0.18, 0.5, x, 0.3, 2.0, "white", r=0), C(0.2, 5.1, x, 0.45, 2.0, "white", top=0.165, n=10), B(0.5, 0.16, 0.5, x, 5.5, 2.0, "white", r=0)]
    q += [B(6.8, 0.42, 2.5, 0, 5.62, 1.1, "white", r=0), B(7.1, 0.16, 2.7, 0, 6.0, 1.1, "white", r=0), F("tri", 7.2, 1.95, 2.5, 0, 7.12, 1.05, R0, n=1, e=[0, 0, 180]), F("tri", 6.7, 1.75, 0.1, 0, 7.06, 2.32, "white", n=1, e=[0, 0, 180]), F("tri", 5.9, 1.45, 0.06, 0, 6.99, 2.38, LILAC, n=1, e=[0, 0, 180])] + move(signs(0.92, GOLD, 0, 1.02), 0, 6.76, 2.45)
    q += [B(2.8, 0.1, 1.4, 0, 3.35, 0.7, "white", r=0), B(2.8, 0.05, 0.05, 0, 3.95, 1.38, "white", r=0), row(B(0.045, 0.55, 0.045, -1.32, 3.42, 1.38, "white", r=0), 12, 0.24)]
    # The lilac front door under a fanlight, with a wreath.
    q += [B(1.85, 2.75, 0.12, 0, 0.3, 0.02, "white", r=0), F("half", 1.7, 1.3, 0.08, 0, 2.62, 0.06, LIT, n=8, g="pane"), B(1.05, 2.2, 0.08, 0, 0.32, 0.08, LILAC2, r=0), B(0.38, 0.75, 0.03, -0.24, 0.5, 0.13, "#b19be0", r=0), B(0.38, 0.75, 0.03, 0.24, 0.5, 0.13, "#b19be0", r=0), B(0.38, 0.7, 0.03, -0.24, 1.6, 0.13, "#b19be0", r=0), B(0.38, 0.7, 0.03, 0.24, 1.6, 0.13, "#b19be0", r=0), S(0.05, 0.05, 0.05, 0.42, 1.3, 0.16, GOLD, n=6)]
    q += [O(0.23, 0.07, 0, 1.92, 0.19, "hedge", n=12)] + [S(0.06, 0.06, 0.05, math.sin(a) * 0.23, 1.88 + math.cos(a) * 0.23, 0.25, c, n=5) for a, c in ((0.5, "blossom"), (1.8, GOLD), (3.0, "blossom"), (4.2, GOLD), (5.4, "blossom"))]
    q += [B(0.28, 1.5, 0.05, s * 0.75, 0.75, 0.08, LIT, g="pane", r=0) for s in (-1, 1)] + [B(0.03, 0.3, 0.03, 0, 3.05, 1.0, GOLD, r=0), S(0.17, 0.22, 0.17, 0, 2.68, 1.0, "#ffe6ae", n=8, g="glow"), H(1.2, 0, 2.9, 1.2)]
    # Two rocking chairs' worth of cosy on the right: a table with lemonade and a fern.
    q += [C(0.26, 0.05, 2.3, 0.82, 1.0, "white", n=12), C(0.04, 0.5, 2.3, 0.32, 1.0, "white", n=6), C(0.09, 0.26, 2.25, 0.87, 1.0, "#fff0a8", n=8), C(0.045, 0.12, 2.43, 0.87, 1.08, "#fff0a8", n=6), C(0.2, 0.34, 1.0, 0.32, 0.55, LILAC, top=0.26, n=9), S(0.36, 0.34, 0.36, 1.0, 0.72, 0.55, "hedge", n=7, g="sway"), C(0.2, 0.34, -1.0, 0.32, 0.55, LILAC, top=0.26, n=9), S(0.36, 0.34, 0.36, -1.0, 0.72, 0.55, "hedge", n=7, g="sway")]
    return q


def swing():
    """The seat of the porch swing, hung from (0, 0, 0)."""
    return [B(1.5, 0.05, 0.5, 0, -2.05, 0, "white", r=0), row(B(0.05, 0.5, 0.04, -0.68, -2.0, -0.24, "white", r=0), 9, 0.17), B(1.5, 0.06, 0.05, 0, -1.5, -0.24, "white", r=0), B(1.42, 0.09, 0.46, 0, -2.0, 0.01, LILAC, r=0.03), B(0.42, 0.36, 0.12, -0.45, -1.92, -0.14, "#f6d1e0", r=0.04, e=[-14, 0, 0]), F("star", 0.24, 0.24, 0.04, -0.45, -1.74, -0.07, GOLD, n=1)] + [B(0.05, 0.3, 0.45, s * 0.73, -1.98, 0, "white", r=0) for s in (-1, 1)] + [B(0.025, 1.9, 0.025, s * 0.73, -1.85, d, "#cfc4d8", r=0) for s in (-1, 1) for d in (-0.2, 0.2)]


# ---------- the green ----------
def cat(c=BRONZE, d=BRONZE2):
    """Dean in bronze: round, pleased and sitting on books. Faces the camera."""
    return [S(0.42, 0.42, 0.4, 0, 0, 0, c, n=14), S(0.33, 0.32, 0.28, 0, 0.42, 0.08, c, n=12), S(0.31, 0.28, 0.27, 0, 0.86, 0.14, c, n=14), S(0.13, 0.09, 0.1, 0, 0.92, 0.37, "#d3a869", n=8)] + [K(0.11, 0.2, s * 0.18, 1.32, 0.12, c, n=5, e=[0, 0, -s * 12]) for s in (-1, 1)] + [S(0.13, 0.09, 0.2, s * 0.19, 0, 0.36, c, n=8) for s in (-1, 1)] + [B(0.09, 0.02, 0.02, s * 0.12, 1.15, 0.385, "#4a3420", r=0, e=[0, 0, s * 14]) for s in (-1, 1)] + [S(0.035, 0.028, 0.03, 0, 1.03, 0.46, "#4a3420", n=6), T(0.07, [[0.35, 0.1, -0.1], [0.62, 0.1, 0.15], [0.45, 0.09, 0.45], [0.1, 0.08, 0.5]], c, n=3), O(0.27, 0.035, 0, 0.84, 0.13, d, n=14, e=[90, 0, 0]), S(0.07, 0.07, 0.04, 0, 0.7, 0.42, GOLD, n=7)]


def fountain():
    q = [C(2.15, 0.34, 0, 0, 0, STONE, n=30), O(2.08, 0.13, 0, 0.36, 0, MARBLE, n=30, e=[90, 0, 0]), C(1.9, 0.04, 0, 0.33, 0, "#8fdcf2", n=30, g="water"), C(0.78, 0.55, 0, 0.3, 0, STONE, n=16), C(0.88, 0.1, 0, 0.82, 0, MARBLE, n=16)]
    y = 0.92
    for i, (w, h, d, c, a) in enumerate(((1.15, 0.2, 0.86, BERRY, 8), (1.0, 0.17, 0.8, "#4d7a68", -10), (0.92, 0.18, 0.74, "#d9a24a", 5))): q += [B(w, h, d, 0, y, 0, c, r=0, e=[0, a, 0]), B(w * 0.96, h * 0.62, d * 0.98, 0.03, y + h * 0.19, 0.03, CREAM, r=0, e=[0, a, 0])]; y += h
    return q + move(cat(), 0, y, 0, 0.95)


def crown(balls, seed, n, tufts, k=0.3, leaves=0):
    """Round clumps of leaves with smaller ones of the same color along their edges and single leaves over them, so that nothing looks cut."""
    q = random.Random(seed); o = [S(a, b, c, x, y - b, z, col, n=n, g="sway") for x, y, z, a, b, c, col in balls]
    for i in range(tufts):
        x, y, z, a, b, c, col = balls[i % len(balls)]; t = i * 2.4 + seed; u = math.cos(t); r = math.sin(t); s = q.uniform(0.75, 1.25) * k; f = 1.0 - 0.45 * s / a
        if u < -0.75: continue
        o.append(S(s, s * 0.86, s * 0.8, x + r * a * f, y + u * b * f - s * 0.86, z + q.uniform(-0.1, 0.25) * c, col, n=9, g="sway"))
    for i in range(leaves):
        x, y, z, a, b, c, col = balls[i % len(balls)]; t = i * 2.4; u = q.uniform(-0.5, 0.95); r = math.sqrt(1 - u * u); px, pz = math.sin(t) * r, abs(math.cos(t)) * r
        X, Y, Z = x + px * a * 1.01, y + u * b * 1.01, z + pz * c * 1.01
        if any(((X - x2) / a2) ** 2 + ((Y - y2) / b2) ** 2 + ((Z - z2) / c2) ** 2 < 0.98 for x2, y2, z2, a2, b2, c2, _ in balls): continue
        o.append(F("leaf", 0.26, 0.17, 0.01, X, Y, Z, "tree2" if col == "tree" else "tree", n=2, g="sway", e=[-math.degrees(math.asin(u)) * 0.8, math.degrees(math.atan2(px, pz)), q.randrange(360)]))
    return o


def tree(h=4.6, r=1.35, seed=0, n=16, bark="#7d6252", tufts=16):
    a = random.Random(seed); u = a.uniform; q = [C(0.17, h * 0.5, 0, 0, 0, bark, top=0.11, n=7), T(0.06, [[0, h * 0.38, 0], [r * 0.45, h * 0.6, 0.1]], bark, n=1), T(0.06, [[0, h * 0.4, 0], [-r * 0.45, h * 0.58, 0]], bark, n=1)]
    balls = [(x * r, h * y - r * k * 0.3 + r * k * 0.86, z * r, r * k * u(0.94, 1.08), r * k * 0.86, r * k * 0.82, "tree2" if i in (1, 3, 5) else "tree") for i, (x, y, z, k) in enumerate(((0, 0.64, 0, 0.84), (-0.64, 0.52, 0.1, 0.6), (0.64, 0.55, 0.05, 0.62), (0.1, 0.46, 0.46, 0.55), (-0.25, 0.84, 0.15, 0.55), (0.36, 0.8, -0.1, 0.5)))]
    return q + crown(balls, seed, n, tufts, r * 0.26, tufts * 2)


def big_maple():
    """The oldest tree on the hill. One low branch carries the swing."""
    k = "#74594a"; q = [L([[0.95, 0], [0.62, 0.35], [0.5, 1.0], [0.44, 2.2], [0.36, 3.6], [0.2, 4.6]], k, 9), T(0.2, [[0, 2.5, 0], [1.1, 3.35, 0.25], [2.4, 3.5, 0.5], [3.3, 3.62, 0.5]], k, n=5), T(0.19, [[0, 2.7, 0], [-1.2, 3.6, 0.1], [-2.2, 4.3, 0]], k, n=3), T(0.16, [[0, 3.4, 0], [0.8, 4.6, -0.2], [1.4, 5.3, -0.2]], k, n=3)] + [S(0.24, 0.16, 0.5, math.sin(a) * 0.72, 0, math.cos(a) * 0.72, k, n=6, e=[0, math.degrees(a), 0]) for a in (0.3, 1.5, 2.8, 4.3, 5.5)]
    q += crown([(x, y + r * 0.3, z, r, r * 0.8, r * 0.85, "tree2" if c else "tree") for x, y, z, r, c in ((0, 5.0, 0, 1.7, 0), (-1.7, 4.4, 0.2, 1.35, 1), (1.7, 4.5, 0.2, 1.4, 1), (-2.7, 3.85, 0.1, 0.95, 0), (2.9, 4.0, 0.2, 1.0, 0), (0.7, 5.9, 0, 1.3, 0), (-0.9, 5.8, -0.1, 1.25, 1), (0, 4.1, 0.9, 1.1, 1), (-1.1, 4.0, 0.9, 0.85, 0), (1.2, 4.2, 0.9, 0.85, 0), (0, 6.7, -0.1, 0.9, 1))], 5, 20, 52, 0.42, 120)
    q += [F("heart", 0.2, 0.2, 0.04, 0.05, 1.45, 0.46, "#c9a27a", n=3), B(0.5, 0.05, 0.04, -0.02, 1.12, 0.48, "#c9a27a", r=0)]
    return q


def tyre():
    """The swing: a broad plank on two ropes with little flags, hung from (0, 0, 0)."""
    return [B(0.85, 0.06, 0.32, 0, -2.95, 0, "#c98f5a", r=0.02)] + [C(0.022, 2.95, s * 0.36, -2.92, 0, "#e9d6b0", n=5) for s in (-1, 1)] + [S(0.045, 0.05, 0.045, s * 0.36, -2.99, 0, "#e9d6b0", n=6) for s in (-1, 1)]


def bench(c=OAK): return [row(B(1.7, 0.05, 0.13, 0, 0.44, -0.16, "#a5714d", r=0), 3, 0, 0, 0.16), row(B(1.7, 0.12, 0.05, 0, 0.6, -0.27, "#a5714d", r=0, e=[-12, 0, 0]), 2, 0, 0.17, -0.035)] + [m for s in (-1, 1) for m in (B(0.06, 0.46, 0.44, s * 0.72, 0, 0, IRON, r=0), B(0.05, 0.5, 0.05, s * 0.72, 0.42, -0.28, IRON, r=0, e=[-12, 0, 0]), B(0.05, 0.05, 0.4, s * 0.78, 0.66, -0.02, IRON, r=0))]
def lamp(flag=True):
    h = 3.0; q = [C(0.16, 0.4, 0, 0, 0, IRON, top=0.09, n=7), C(0.05, h, 0, 0.3, 0, IRON, n=6), S(0.08, 0.05, 0.08, 0, 0.9, 0, GOLD, n=6), S(0.23, 0.24, 0.23, 0, h + 0.3, 0, "#fff0c4", n=9, g="glow"), C(0.13, 0.08, 0, h + 0.26, 0, IRON, n=7), C(0.12, 0.07, 0, h + 0.74, 0, IRON, top=0.04, n=7), H(1.0, 0, h + 0.5, 0.2)]
    if flag: q += [B(0.7, 0.035, 0.035, 0.35, 2.75, 0, IRON, r=0), B(0.5, 0.95, 0.03, 0.4, 1.8, 0, BERRY, r=0), F("tri", 0.5, 0.26, 0.03, 0.4, 1.67, 0, BERRY, n=1), B(0.51, 0.06, 0.035, 0.4, 2.6, 0, GOLD, r=0)] + maple(0.4, 0.4, 2.0, 0.03, GOLD, 0.02)
    return q
def bed(w, d, seed, cols=("blossom", CREAM, "#c9a6f0", GOLD)):
    q = random.Random(seed); o = [B(w, 0.14, d, 0, 0, 0, "soil", r=0.05)]
    n = int(w * d * 9)
    for i in range(n): x = q.uniform(-w / 2 + 0.12, w / 2 - 0.12); z = q.uniform(-d / 2 + 0.1, d / 2 - 0.1); h = q.uniform(0.2, 0.36); o += [S(0.13, 0.12, 0.13, x, 0.06, z, "hedge", n=5), S(0.085, 0.08, 0.085, x, h, z, cols[i % len(cols)], n=5)]
    return o
def hedge(w, h=0.7, d=0.5): return [B(w, h, d, 0, 0, 0, "hedge", r=0.12, g=None), row(S(0.3, 0.12, d * 0.5, -w / 2 + 0.3, h - 0.1, 0, "hedge", n=6), max(1, int(w / 0.55)), (w - 0.6) / max(1, int(w / 0.55) - 1))]
def rack(n=6): return [T(0.025, [[x, 0, 0], [x, 0.62, 0], [x + 0.1, 0.74, 0], [x + 0.3, 0.74, 0], [x + 0.4, 0.62, 0], [x + 0.4, 0, 0]], "#5d6675", n=1) for x in [-0.2 + (i - n / 2 + 0.5) * 0.62 for i in range(n)]]


def down(parts, by):
    for q in parts:
        for m in q if isinstance(q, list) else [q]: m["p"] = [m["p"][0], round(m["p"][1] - by, 3), m["p"][2]]
    return parts


def coffee():
    """The coffee cart: a berry and cream awning on a wooden cart with big wheels."""
    q = [B(2.0, 0.54, 0.85, 0, 0.42, 0, BERRY, r=0.03), B(2.14, 0.09, 1.0, 0, 0.96, 0, "#c98f5a", r=0.02), row(B(0.05, 0.34, 0.02, -0.8, 0.52, 0.43, CREAM, r=0), 9, 0.2)] + [m for s in (-1, 1) for m in (O(0.4, 0.05, s * 0.72, 0.42, 0.47, OAK, n=16), B(0.74, 0.04, 0.03, s * 0.72, 0.4, 0.47, OAK, r=0), B(0.04, 0.74, 0.03, s * 0.72, 0.05, 0.47, OAK, r=0), S(0.08, 0.08, 0.05, s * 0.72, 0.34, 0.49, GOLD, n=7), B(0.05, 1.66, 0.05, s * 1.0, 1.0, -0.4, OAK, r=0), B(0.05, 1.5, 0.05, s * 1.0, 1.0, 0.4, OAK, r=0))]
    q += [B(2.4, 0.06, 1.35, 0, 2.62, 0.08, CREAM, r=0, e=[10, 0, 0])] + [B(0.27, 0.07, 1.36, -1.06 + i * 0.53, 2.62, 0.08, BERRY, r=0, e=[10, 0, 0]) for i in range(5)] + [F("half", 0.27, 0.3, 0.03, -1.06 + i * 0.265, 2.51, 0.75, BERRY if i % 2 == 0 else CREAM, n=3, e=[0, 0, 180]) for i in range(9)]
    # The machine, cups, buns under glass and a chalk board with pictures.
    G = [B(0.72, 0.5, 0.5, -0.63, 1.36, -0.12, "#e8e2da", r=0.05), B(0.72, 0.08, 0.52, -0.63, 1.84, -0.12, GOLD, r=0.02), S(0.07, 0.07, 0.04, -0.83, 1.64, 0.13, GOLD, n=7), S(0.07, 0.07, 0.04, -0.63, 1.64, 0.13, BERRY, n=7), C(0.04, 0.12, -0.45, 1.5, 0.16, IRON, n=6), row(C(0.055, 0.11, -0.88, 1.92, -0.1, "white", top=0.07, n=7), 4, 0.17), row(C(0.055, 0.11, -0.79, 2.03, -0.1, CREAM, top=0.07, n=7), 3, 0.17)]
    G += [B(0.7, 0.04, 0.5, 0.45, 1.36, 0.05, "#c98f5a", r=0.01), S(0.12, 0.08, 0.1, 0.25, 1.4, 0.05, "#d98a4a", n=7), S(0.12, 0.08, 0.1, 0.48, 1.4, 0.1, "#e0a060", n=7), S(0.12, 0.1, 0.1, 0.68, 1.4, 0.02, "#a8603c", n=7), S(0.07, 0.05, 0.06, 0.68, 1.55, 0.02, "blossom", n=6), B(0.74, 0.34, 0.54, 0.46, 1.38, 0.05, "#ffffff", r=0.02, g="glass")]
    return q + down(G, 0.31)


def board():
    """The noticeboard under a little roof, full of pictures and ribbons."""
    q = [B(0.12, 2.2, 0.12, s * 1.25, 0, 0, OAK, r=0) for s in (-1, 1)] + [B(2.6, 1.45, 0.1, 0, 0.72, 0, "#c99a6a", r=0.02), B(2.7, 0.09, 0.14, 0, 0.66, 0.01, OAK, r=0), B(2.7, 0.09, 0.14, 0, 2.12, 0.01, OAK, r=0), F("tri", 3.2, 0.62, 0.55, 0, 2.52, 0, "roof", n=1, e=[0, 0, 180])] + maple(0.34, 0, 2.3, 0.3, GOLD, 0.03)
    notes = ((-0.95, 1.55, 0.44, 0.52, "#ffffff", "moon", GOLD), (-0.42, 1.62, 0.4, 0.4, LILAC, "heart", "#fffaf0"), (0.12, 1.5, 0.5, 0.6, "#ffe2a8", "leaf", BERRY), (0.7, 1.62, 0.44, 0.44, "#bfe6d4", "star", "#ffffff"), (1.02, 1.05, 0.34, 0.46, "#ffffff", "flower", "#e8807f"), (0.55, 0.92, 0.42, 0.36, "#f6b9c8", "cloud", "#ffffff"), (-0.05, 0.86, 0.36, 0.42, "#ffffff", "bolt", "#5a9bf0"), (-0.55, 0.92, 0.46, 0.5, BERRY, "star", GOLD), (-1.03, 0.9, 0.32, 0.42, "#ffd277", "heart", BERRY))
    for i, (x, y, w, h, c, s, d) in enumerate(notes): q += [B(w, h, 0.02, x, y - h / 2 + 0.12, 0.06, c, r=0, e=[0, 0, (i * 37) % 13 - 6]), F(s, min(w, h) * 0.6, min(w, h) * 0.6, 0.015, x, y + 0.12, 0.08, d, n=2), S(0.028, 0.028, 0.02, x, y + h / 2 + 0.06, 0.08, "#e2574c", n=5)]
    return q


def truck():
    """The waffle truck: rounded, mint and cream, with a hatch in the side."""
    M, M2 = "#a9dcc8", "#6fb59c"; q = [B(4.2, 1.9, 1.8, 0, 0.5, 0, M, r=0.28), B(4.24, 0.8, 1.84, 0, 0.45, 0, CREAM, r=0.2), B(4.26, 0.08, 1.86, 0, 1.22, 0, BERRY, r=0), B(2.3, 0.9, 0.06, -0.3, 1.32, 0.9, "#5a4048", r=0), B(2.2, 0.8, 0.04, -0.3, 1.37, 0.93, LIT, g="pane", r=0), B(2.5, 0.07, 0.42, -0.3, 1.26, 1.08, "#c98f5a", r=0.01), B(0.62, 0.62, 0.06, 1.5, 1.45, 0.9, "white", r=0.05), B(0.5, 0.5, 0.04, 1.5, 1.51, 0.94, SKY, g="pane", r=0)]
    q += [B(2.6, 0.06, 0.85, -0.3, 2.3, 1.2, CREAM, r=0, e=[18, 0, 0])] + [B(0.29, 0.07, 0.86, -1.45 + i * 0.575, 2.3, 1.2, BERRY, r=0, e=[18, 0, 0]) for i in range(5)]
    for s in (-1, 1): q += [C(0.36, 0.16, s * 1.25, 0.2, 0.88, "#4a4358", n=16, e=[90, 0, 0]), C(0.2, 0.18, s * 1.25, 0.2, 0.89, "#f0ead8", n=12, e=[90, 0, 0])]
    # A giant waffle on the roof.
    q += [C(0.62, 0.18, -0.3, 2.98, 0.3, "#e0a352", n=18, e=[90, 0, 0]), O(0.6, 0.09, -0.3, 3.07, 0.3, "#c9853a", n=18)] + [B(1.1, 0.05, 0.05, -0.3, 2.86 + i * 0.2, 0.42, "#c9853a", r=0) for i in range(3)] + [B(0.05, 1.05, 0.05, -0.52 + i * 0.22, 2.54, 0.42, "#c9853a", r=0) for i in range(3)] + [S(0.2, 0.16, 0.1, -0.3, 3.3, 0.4, "#fffaf0", n=8), S(0.09, 0.09, 0.09, -0.3, 3.56, 0.44, "#e2574c", n=7), S(0.12, 0.08, 0.1, -0.8, 1.33, 1.05, "#d9a24a", n=7), C(0.07, 0.2, 0.3, 1.33, 1.05, "#e2574c", n=7), C(0.07, 0.2, 0.5, 1.33, 1.05, GOLD, n=7)]
    return q


CLUBS = (("sing", "#8e2f4f", "#f7ecd8"), ("moon", "#4b4f94", "#ffe9a8"), ("garden", "#5f9c6d", "#fff4e0"), ("paint", "#e08a4a", "#fff6e6"), ("juggle", "#c9508a", "#ffe6f0"), ("knit", "#6b9fc4", "#fffaf0"))
FAIR = [-44.0 + i * 2.75 for i in range(6)]; FZ = -5.6
def stand(kind, a, b):
    """A stall of the club fair: a striped roof on four poles, a table with a cloth, and what the club does."""
    q = [B(0.05, 2.35, 0.05, sx * 1.08, 0, z, "white", r=0) for sx in (-1, 1) for z in (-0.75, 0.55)] + [B(0.44, 0.06, 1.75, -0.88 + i * 0.44, 2.36, -0.1, a if i % 2 == 0 else b, r=0, e=[13, 0, 0]) for i in range(5)] + [F("half", 0.44, 0.36, 0.03, -0.88 + i * 0.44, 2.2, 0.77, a if i % 2 == 0 else b, n=3, e=[0, 0, 180]) for i in range(5)]
    q += [B(1.9, 0.78, 0.62, 0, 0, 0.3, a, r=0.02), B(1.98, 0.05, 0.7, 0, 0.78, 0.3, b, r=0.01), B(1.98, 0.14, 0.02, 0, 0.66, 0.655, b, r=0), C(0.3, 0.05, 0, 2.62, 0.62, b, n=16, e=[90, 0, 0]), O(0.3, 0.035, 0, 2.645, 0.65, a, n=16)]
    y = 0.83
    if kind == "sing": q += [B(0.05, 0.3, 0.03, 0.08, 2.52, 0.68, a, r=0), S(0.08, 0.06, 0.03, 0.02, 2.48, 0.68, a, n=6), B(0.14, 0.05, 0.03, 0.13, 2.77, 0.68, a, r=0), B(0.34, 0.03, 0.26, -0.55, y, 0.3, CREAM, r=0, e=[0, 12, 0]), B(0.34, 0.03, 0.26, -0.5, y + 0.03, 0.32, "#ffd277", r=0, e=[0, -9, 0]), C(0.11, 0.16, 0.6, y, 0.3, GOLD, top=0.03, n=8), S(0.045, 0.05, 0.045, 0.6, y + 0.16, 0.3, GOLD, n=6)]
    if kind == "moon": q += [F("moon", 0.34, 0.34, 0.03, 0, 2.645, 0.68, a, n=5), S(0.17, 0.17, 0.17, -0.6, y + 0.04, 0.3, "#f0d9a0", n=10), O(0.25, 0.025, -0.6, y + 0.21, 0.3, "#c9a6f0", n=16, e=[72, 0, 0]), S(0.1, 0.1, 0.1, 0.62, y, 0.35, "#e2805c", n=8), S(0.12, 0.12, 0.12, 0.32, y, 0.22, "#6fb0e0", n=8)]
    if kind == "garden": q += [F("flower", 0.36, 0.36, 0.03, 0, 2.645, 0.68, "#e8807f", n=1), S(0.05, 0.05, 0.03, 0, 2.6, 0.7, GOLD, n=6)] + [m for i, c in enumerate(("#e8807f", GOLD, "#cdb1ff")) for m in (C(0.1, 0.16, -0.7 + i * 0.32, y, 0.24, "#d9805c", top=0.13, n=8), S(0.13, 0.12, 0.13, -0.7 + i * 0.32, y + 0.16, 0.24, "leaf", n=6), S(0.07, 0.07, 0.07, -0.7 + i * 0.32, y + 0.32, 0.26, c, n=6))] + [C(0.12, 0.2, 0.62, y, 0.3, "#8fb8c9", n=9), T(0.025, [[0.72, y + 0.05, 0.3], [0.88, y + 0.2, 0.3]], "#8fb8c9", n=1)]
    if kind == "paint": q += [S(0.18, 0.14, 0.03, 0, 2.5, 0.68, "#fffaf0", n=8)] + [S(0.035, 0.035, 0.02, x, yy, 0.71, c, n=5) for x, yy, c in ((-0.09, 2.6, "#e2574c"), (0, 2.68, GOLD), (0.09, 2.6, "#5a9bf0"))] + [C(0.07, 0.16, -0.7 + i * 0.2, y, 0.25, c, n=7) for i, c in enumerate(("#e2574c", GOLD, "#5a9bf0", "#5fb48e"))] + [C(0.08, 0.18, 0.62, y, 0.3, CREAM, n=8)] + [B(0.02, 0.32, 0.02, 0.6 + i * 0.03, y + 0.1, 0.3, "#c98f5a", r=0, e=[0, 0, 9 - i * 9]) for i in range(3)]
    if kind == "juggle": q += [S(0.075, 0.075, 0.04, x, yy, 0.67, c, n=7) for x, yy, c in ((-0.12, 2.5, "#e2574c"), (0.12, 2.5, "#5a9bf0"), (0, 2.7, GOLD))] + [S(0.09, 0.09, 0.09, -0.6 + i * 0.2, y, 0.3, c, n=8) for i, c in enumerate(("#e2574c", GOLD, "#5a9bf0"))] + [C(0.05, 0.4, 0.45 + i * 0.17, y, 0.3, ("#ffffff", "#ff9ec4", "#ffffff")[i], top=0.09, n=7) for i in range(3)]
    if kind == "knit": q += [S(0.15, 0.15, 0.04, 0, 2.5, 0.67, a, n=9), B(0.36, 0.03, 0.03, 0.03, 2.62, 0.72, GOLD, r=0, e=[0, 0, 35]), B(0.36, 0.03, 0.03, -0.03, 2.62, 0.73, GOLD, r=0, e=[0, 0, -35])] + [S(0.12, 0.12, 0.12, x, y + dy, z, c, n=8) for x, dy, z, c in ((-0.65, 0, 0.3, BERRY), (-0.42, 0, 0.34, GOLD), (-0.54, 0.17, 0.3, "#6b9fc4"), (-0.2, 0, 0.26, LILAC))] + [B(0.5, 0.1, 0.34, 0.55, y, 0.3, BERRY, r=0.03), B(0.1, 0.11, 0.35, 0.42, y, 0.3, GOLD, r=0), B(0.1, 0.11, 0.35, 0.68, y, 0.3, GOLD, r=0)]
    return q


def sign():
    """The low wall with the big crest at the way in: everybody takes a picture here."""
    return [B(4.0, 1.15, 0.5, 0, 0, 0, BRICK, g="brick", r=0), B(4.2, 0.14, 0.64, 0, 1.15, 0, STONE, r=0)] + [m for s in (-1, 1) for m in (B(0.62, 1.5, 0.68, s * 2.1, 0, 0, STONE, r=0), B(0.76, 0.12, 0.82, s * 2.1, 1.5, 0, MARBLE, r=0), S(0.24, 0.24, 0.24, s * 2.1, 1.6, 0, MARBLE, n=10))] + [F("half", 2.2, 1.7, 0.42, 0, 1.28, 0, STONE, n=9)] + move(crest(1.35), 0, 0.42, 0.3) + maple(0.5, -1.35, 0.35, 0.28, GOLD, 0.04) + maple(0.5, 1.35, 0.35, 0.28, GOLD, 0.04)


def gate(front=True):
    """The brick arch with the iron gate; both sides look alike."""
    q = []
    for s in (-1, 1): q += [B(0.82, 2.9, 0.8, s * 1.35, 0, 0, BRICK, g="brick", r=0), B(0.94, 0.45, 0.92, s * 1.35, 0, 0, STONE, r=0), B(0.98, 0.18, 0.96, s * 1.35, 2.85, 0, STONE, r=0), S(0.12, 0.17, 0.12, s * 1.35, 1.95, 0.5, "#ffe6ae", n=8, g="glow"), B(0.05, 0.12, 0.16, s * 1.35, 2.25, 0.44, IRON, r=0), H(0.75, s * 1.35, 2.1, 0.66)]
    # The arch itself: wedges of brick and stone.
    for i in range(9):
        a = math.radians(-80 + i * 20); q.append(B(0.54, 0.6, 0.62, math.sin(a) * 1.28, 2.95 + math.cos(a) * 1.05 - 0.3, 0, STONE if i % 2 == 0 else BRICK, g=None if i % 2 == 0 else "brick", r=0, e=[0, 0, -math.degrees(a)]))
    q += move(crest(0.8), 0, 3.45, 0.36) + [S(0.16, 0.2, 0.16, 0, 4.42, 0, GOLD, n=8)]
    for s in (-1, 1):
        # Two iron wings standing open.
        q += [B(0.05, 2.3, 0.05, s * 0.9, 0.05, -0.05, IRON, r=0)] + [B(0.035, 1.9 + 0.12 * i, 0.035, s * (0.88 - i * 0.05), 0.1, -0.15 - i * 0.17, IRON, r=0) for i in range(5)] + [S(0.05, 0.07, 0.05, s * (0.88 - i * 0.05), 1.98 + 0.12 * i, -0.15 - i * 0.17, GOLD, n=5) for i in range(5)] + [B(0.04, 0.05, 0.8, s * 0.78, y, -0.48, IRON, r=0, e=[0, s * 16, 0]) for y in (0.35, 1.5)]
    return q


def banner():
    """Two posts with a banner in the colors of the university: this way to the game."""
    q = []
    for s in (-1, 1): q += [B(0.26, 2.9, 0.26, s * 1.35, 0, 0, "white", r=0), row(B(0.27, 0.3, 0.27, s * 1.35, 0.3, 0, BERRY, r=0), 4, 0, 0.62), S(0.17, 0.17, 0.17, s * 1.35, 2.88, 0, GOLD, n=9), B(0.06, 0.9, 0.06, s * 1.35, 3.1, 0, "white", r=0), F("tri", 0.7, 0.62, 0.03, s * 1.35 + 0.32, 3.72, 0, BERRY if s < 0 else GOLD, n=1, e=[0, 0, 90])]
    q += [B(2.7, 0.72, 0.08, 0, 2.2, 0, BERRY, r=0), B(2.72, 0.07, 0.1, 0, 2.88, 0, GOLD, r=0), B(2.72, 0.07, 0.1, 0, 2.17, 0, GOLD, r=0), S(0.25, 0.25, 0.06, 0, 2.31, 0.05, "#fffdf6", n=14), S(0.09, 0.09, 0.02, 0, 2.47, 0.105, BERRY, n=6)] + [F("star", 0.34, 0.34, 0.03, s * 0.75, 2.56, 0.06, GOLD, n=1) for s in (-1, 1)]
    return q


def far_hall(w=9, h=4.8, c=BRICK2):
    q = [B(w, h, 3, 0, 0, -1.5, c, r=0), B(w + 0.1, 0.5, 0.16, 0, 0, 0.02, STONE, r=0), B(w + 0.3, 0.22, 0.4, 0, h - 0.05, 0.05, STONE, r=0), B(w + 0.2, 1.8, 0.12, 0, h, -0.5, SLATE, r=0, e=[-34, 0, 0]), B(w, 1.5, 2.2, 0, h, -2.1, SLATE, r=0)]
    n = int(w / 1.5)
    for i in range(n):
        for y in (0.9, 2.95): q += [B(0.85, 1.35, 0.06, -w / 2 + 0.75 + i * (w - 1.5) / (n - 1), y - 0.06, 0.02, STONE, r=0), B(0.65, 1.2, 0.05, -w / 2 + 0.75 + i * (w - 1.5) / (n - 1), y, 0.05, LIT if (i * 3 + int(y)) % 4 else SKY, g="pane", r=0)]
    return q


def town(w, h, c, r="#8f7fae"):
    q = [B(w, h, 2, 0, 0, -1, c, r=0), B(w + 0.2, 0.2, 0.3, 0, h, 0, "white", r=0), B(w + 0.1, 0.9, 1.8, 0, h + 0.1, -1, r, r=0)]
    n = max(2, int(w / 1.1))
    return q + [B(0.5, 0.8, 0.05, -w / 2 + w / n * (i + 0.5), 0.9 + f * 1.35, 0.02, LIT if (i + f * 2) % 3 else SKY, g="pane", r=0) for i in range(n) for f in range(int(h / 1.4))]


def bleachers():
    """The playing field behind the lawn: goal posts, rows of benches, a scoreboard with the leaf."""
    q = [B(9, 0.2, 0.7, 0, 0.35 + i * 0.42, -i * 0.75, ("#cfd3de", "#b9bfce")[i % 2], r=0) for i in range(5)] + [B(9, 0.35 + i * 0.42, 0.08, 0, 0, -i * 0.75 + 0.3, "#8d94a8", r=0) for i in range(5)] + [B(9, 0.7, 0.05, 0, 2.3, -3.4, BERRY, r=0), B(9, 0.08, 0.06, 0, 3.0, -3.4, GOLD, r=0)]
    return q + [F("tri", 0.7, 0.6, 0.03, -4 + i, 3.35, -3.4, (BERRY, GOLD, CREAM)[i % 3], n=1, e=[0, 0, 90]) for i in (0, 2, 4, 6, 8)]


def heap(k=1.0, n=96, seed=3):
    """A pile of leaves: a soft mound, every bit of it covered with them."""
    q = random.Random(seed); o = [S(1.0 * k, 0.42 * k, 0.72 * k, 0, -0.14 * k, 0, "#cf6d3e", n=16), S(0.5 * k, 0.26 * k, 0.4 * k, 0.45 * k, -0.06 * k, 0.2 * k, "#d97f45", n=12)]
    for i in range(n):
        u = (i + 0.5) / n; a = i * 2.4; y = u ** 0.8 * 0.97; c = math.sqrt(1 - y * y); x, z = math.sin(a) * c, math.cos(a) * c
        if z < -0.4: continue
        o.append(F("leaf", 0.3 * k * q.uniform(0.8, 1.2), 0.24 * k, 0.012, x * 1.04 * k, (0.28 + y * 0.44) * k, z * 0.77 * k, ("#f3b04f", "#c9503f", "#f0954a", "#e2703c", "#a83a4a", "#f7cf6a")[i % 6], n=2, e=[-math.degrees(math.asin(min(0.98, y))) * 0.85 + q.uniform(-16, 16), math.degrees(a), q.randrange(360)]))
    for i in range(int(n / 4)):
        a = i * 2.4; r = q.uniform(1.0, 1.35) * k; o.append(F("leaf", 0.24 * k, 0.2 * k, 0.012, math.sin(a) * r, 0.03, math.cos(a) * r * 0.75, ("#f3b04f", "#c9503f", "#f0954a")[i % 3], n=2, e=[-80, 0, q.randrange(360)]))
    return o


def snowheap(k=1.0): return [S(1.0 * k, 0.42 * k, 0.72 * k, 0, -0.14 * k, 0, "#ffffff", n=20), S(0.55 * k, 0.3 * k, 0.45 * k, -0.5 * k, -0.08 * k, 0.15 * k, "#f4f9ff", n=16), S(0.5 * k, 0.24 * k, 0.42 * k, 0.55 * k, -0.06 * k, 0.2 * k, "#eef6ff", n=16), S(0.4 * k, 0.24 * k, 0.36 * k, 0.1 * k, 0.24 * k, 0.05 * k, "#ffffff", n=14)]


def blanket():
    """A checked blanket with a basket, books and good things to eat."""
    q = [B(2.7, 0.03, 1.9, 0, 0, 0, "#f7ecd8", r=0.01), row(B(0.27, 0.034, 1.9, -1.08, 0, 0, BERRY, r=0), 5, 0.54), row(B(2.7, 0.036, 0.2, 0, 0, -0.76, "#c9738c", r=0), 4, 0, 0, 0.5)]
    q += [B(0.5, 0.26, 0.34, 0.95, 0.03, 0.42, "#c98f5a", r=0.05), B(0.53, 0.05, 0.37, 0.95, 0.24, 0.42, "#a5714d", r=0.02), T(0.02, [[0.72, 0.27, 0.42], [0.95, 0.52, 0.42], [1.18, 0.27, 0.42]], "#a5714d", n=5), B(0.3, 0.05, 0.4, 0.05, 0.03, -0.12, "#4b6f9e", r=0.01, e=[0, 14, 0]), B(0.28, 0.05, 0.38, 0.06, 0.08, -0.12, GOLD, r=0.01, e=[0, -8, 0])]
    q += [B(0.26, 0.02, 0.34, -0.33 + s * 0.135, 0.05, 0.2, "#fffdf6", r=0.005, e=[0, 0, -s * 9]) for s in (-1, 1)] + [C(0.17, 0.02, 0.42, 0.03, 0.32, "white", n=16)] + [C(0.05, 0.02, 0.42 + math.cos(i * 1.26) * 0.09, 0.05, 0.32 + math.sin(i * 1.26) * 0.09, "#d9a25c", n=9) for i in range(5)] + [C(0.05, 0.18, 0.9, 0.03, -0.45, "#6fb59c", n=10), C(0.04, 0.09, 0.72, 0.03, -0.3, "white", n=9), C(0.04, 0.09, 0.6, 0.03, 0.02, "white", n=9), S(0.05, 0.05, 0.05, -0.95, 0.03, 0.45, "#d8433f", n=8), S(0.05, 0.05, 0.05, -0.84, 0.03, 0.52, "#e8a33f", n=8)]
    return q


def snowwall(w=1.5): return [B(w, 0.5, 0.36, 0, 0, 0, "#f6faff", r=0.1), row(S(0.2, 0.16, 0.2, -w / 2 + 0.2, 0.42, 0, "#ffffff", n=9), 4, (w - 0.4) / 3)] + [S(0.1, 0.1, 0.1, w / 2 + 0.15 + (i % 2) * 0.17, (i // 2) * 0.15, 0.05, "#ffffff", n=8) for i in range(4)]
def snowguy():
    return [S(0.42, 0.42, 0.42, 0, 0, 0, "#ffffff", n=16), S(0.31, 0.31, 0.31, 0, 0.7, 0, "#ffffff", n=16), S(0.23, 0.23, 0.23, 0, 1.2, 0, "#ffffff", n=14), S(0.025, 0.025, 0.02, -0.075, 1.45, 0.205, IRON, n=6), S(0.025, 0.025, 0.02, 0.075, 1.45, 0.205, IRON, n=6), L([[0.035, 0], [0.0, 0.2]], "#f0883e", 8, p=[0, 1.4, 0.2], e=[90, 0, 0]), O(0.2, 0.06, 0, 1.2, 0, "#3f7f6b", n=16, e=[90, 0, 0]), B(0.12, 0.32, 0.05, -0.1, 0.88, 0.27, "#3f7f6b", r=0.02), T(0.018, [[0.27, 0.98, 0], [0.6, 1.3, 0.04]], "#7a5a44", n=1), T(0.018, [[-0.27, 0.98, 0], [-0.62, 1.15, 0.04]], "#7a5a44", n=1)]
def tuft(c): return [S(0.05, 0.05, 0.05, 0.1 * i - 0.1, 0.12 + 0.03 * (i % 2), 0.05 * (i % 2), c, n=6) for i in range(3)] + [B(0.012, 0.14, 0.012, 0.1 * i - 0.1, 0, 0.05 * (i % 2), "#6fae58", r=0) for i in range(3)]


def build():
    P, taps = [], []; X = {"lib": -21.4, "star": 18.6, "dorm": 30.2, "gate": 38.2}; Y = {"lib": -11.4, "star": -10.6, "dorm": -9.8, "gate": -8.6}
    ground = [{"r": [-90, -60, 90, 40], "c": "grass"}]
    def oval(x, z, a, b, c="grass2"): ground.append({"pts": [[x + math.cos(t) * a, z + math.sin(t) * b] for t in [2 * math.pi * i / 14 for i in range(14)]], "c": c})
    for x, z, a, b in ((-6, -1.4, 3.6, 1.6), (6.4, -8.4, 3.6, 1.6), (6.2, -0.8, 3.2, 1.4), (-6.2, -8.6, 3, 1.5), (-28.5, -4, 1.6, 1.3), (-37, 0, 5, 1.2), (24.4, -4.4, 2, 1.4), (12, -4.6, 1.5, 2.6), (-38, -10, 6, 1.6), (4, 6.4, 8, 1.2), (-14, 6.6, 6, 1.0), (24, 6.6, 7, 1.1)): oval(x, z, a, b)
    way, edge = "path", "#e0c79f"
    def path(pts, w): ground.append({"pts": pts, "w": w + 0.22, "c": edge}); return {"pts": pts, "w": w, "c": way}
    l = [path([[-60, 3.2], [60, 3.2]], 2.5), path([[0, 9], [0, -14.4]], 2.6), path([[0, -12.7], [-13.4, 3]], 1.5), path([[0, -12.7], [13.4, 3]], 1.5), path([[-48.4, -14], [-48.4, -4.4], [-46.4, -2.6], [-26, -2.6], [-21.4, -2.4]], 2.0), path([[X["lib"], 3], [X["lib"], -9.6]], 2.6), path([[-14, -9.4], [-11.5, -12.6], [0, -13.0], [11.5, -12.6], [13.6, -8.2]], 1.5), path([[-28.5, -8.6], [-14, -8.6]], 1.7), path([[X["star"], 3], [X["star"], -7.8]], 1.9), path([[13.6, -7.6], [38.6, -7.4]], 1.6), path([[X["dorm"], 3], [X["dorm"], -9]], 1.8), path([[X["gate"], 3], [X["gate"], -14]], 2.4)]
    ground += l
    ground.append({"pts": [[math.cos(t) * 3.7, -5 + math.sin(t) * 3.4] for t in [2 * math.pi * i / 26 for i in range(26)]], "c": edge}); ground.append({"pts": [[math.cos(t) * 3.58, -5 + math.sin(t) * 3.28] for t in [2 * math.pi * i / 26 for i in range(26)]], "c": way})
    ground.append({"r": [-60, -24, -29.5, -15.4], "c": "#8cc97a", "season": ["spring", "summer"]}); ground.append({"r": [-60, -24, -29.5, -15.4], "c": "#b9c472", "season": FALL})
    for i in range(6): ground.append({"r": [-58 + i * 4.6, -23.6, -57.86 + i * 4.6, -15.8], "c": "#fffdf6"})
    # ---- the buildings ----
    put(P, hall(), at=(0, -15), block=False, shadow=False); quiet(P, ivy(-10.75, -10.1, 6.4, 84, 3), at=(0, -14.22)); quiet(P, ivy(10.1, 10.75, 6.8, 84, 5, -1), at=(0, -14.22))
    for x, w in ((-6.55, 9.0), (6.55, 9.0)): wall(P, x, -14.6, w, 1.4)
    put(P, library(), at=(X["lib"], Y["lib"]), block=False, shadow=False)
    put(P, starlight(), at=(X["star"], Y["star"]), block=False, shadow=False)
    put(P, swing(), at=(X["star"] - 2.15, 2.62, Y["star"] + 1.0), id="porchswing", block=False, shadow=False)
    put(P, town_hall.building(), at=(X["dorm"], Y["dorm"]), block=[9, 1.1], shadow=False); quiet(P, town_hall.ivy(), at=(X["dorm"], Y["dorm"]))
    wall(P, X["dorm"], -12, 9, 3); put(P, gate(), at=(X["gate"], Y["gate"]), block=False, shadow=False)
    # Walls round what is solid. The steps of the library and the porch can be walked on.
    L0 = X["lib"]; wall(P, L0, -13.6, 13.6, 0.9)
    for s in (-1, 1): wall(P, L0 + s * 7.22, -11.0, 1.0, 4.2)
    wall(P, X["star"], -11.6, 10, 2.0)
    for s in (-1, 1): wall(P, X["star"] + s * 4.2, -9.9, 1.7, 1.8); wall(P, X["star"] + s * 3.35, -9.5, 0.12, 2.0); wall(P, X["gate"] + s * 1.35, -8.6, 0.9, 0.9)
    # ---- behind and between ----
    for x, z, w, h, c in ((-37, -30, 12, 4.8, BRICK2), (-9.5, -34, 9, 5.4, BRICK2), (12.5, -31, 9, 5.2, "#a85c49"), (47, -20, 8, 4.6, BRICK2)): quiet(P, far_hall(w, h, c), at=(x, z))
    for x, w, h, c in ((31.6, 3.4, 5.6, "#f3c4cf"), (35.0, 3.0, 7.2, "#f7e2b4"), (38.4, 3.2, 5.2, "#bfd9ee"), (41.8, 3.4, 8.0, "#e8b9a4"), (45.4, 3.4, 6.0, "#cdb8ee")): quiet(P, town(w, h, c), at=(x, -24))
    quiet(P, bleachers(), at=(-39.5, -21.5)); quiet(P, [B(3.4, 1.6, 0.2, 0, 2.2, 0, BERRY, r=0), B(0.16, 2.3, 0.16, -1.2, 0, 0, IRON, r=0), B(0.16, 2.3, 0.16, 1.2, 0, 0, IRON, r=0), B(3.5, 0.12, 0.24, 0, 3.8, 0, GOLD, r=0)] + maple(1.1, 0, 2.45, 0.14, GOLD), at=(-50.5, -22))
    TR = [[tree(4.6, 1.4, 1), []], [tree(5.2, 1.6, 2), []], [tree(4.0, 1.2, 3), []]]
    for i, (x, z, k) in enumerate(((10.3, -7.9, 0.8), (-12.8, -14.6, 1.0), (12.0, -14.8, 1.05), (24.9, -12.4, 1.0), (-29.6, -12.6, 1.1), (35.4, -13.8, 0.95), (41.4, -9.4, 1.1), (43.6, -4.4, 1.0), (-31.8, -13.4, 1.0), (-51.6, -9.6, 1.2), (-52.0, -3.6, 1.1), (-15.2, -18.8, 1.3), (15.2, -19.2, 1.4), (-26, -21, 1.4), (-3.5, -24, 1.4), (4.5, -25, 1.5), (24, -18.5, 1.5), (33.5, -18, 1.2), (-34, -26.5, 1.3), (-45, -26.5, 1.4), (-18, -27, 1.4), (20, -26, 1.4), (49, -12, 1.3), (-55, -13, 1.5), (9.5, -26, 1.2), (-8.6, -25.5, 1.2))): TR[i % 3][1].append([x, z, (i * 73) % 360, k])
    # Trees far behind are simpler: nobody comes close to them.
    for q, m in TR: put(P, q, many=[t for t in m if t[1] > -12], block=[0.5, 0.5], season=WARM + COLD)
    for i, (_, m) in enumerate(TR):
        put(P, tree(4.6 + i * 0.4, 1.4 + i * 0.1, i + 1, n=13, tufts=7), many=[t for t in m if -16 < t[1] <= -12], block=[0.5, 0.5], season=WARM + COLD)
        put(P, tree(4.6 + i * 0.4, 1.4 + i * 0.1, i + 1, n=10, tufts=0), many=[t for t in m if t[1] <= -16], block=[0.5, 0.5], season=WARM + COLD)
    # ---- the green ----
    put(P, fountain(), at=(0, -5), block=[3.9, 3.9]); put(P, big_maple(), at=(-12.6, -5.4), block=[1.3, 1.1]); put(P, tyre(), at=(-10.35, 3.42, -4.92), id="treeswing", block=False)
    for i, (x, z, f) in enumerate(((-1.75, -0.6, 1), (1.75, -0.6, 0), (-19.3, 1.2, 1), (15.0, 1.2, 1), (26.6, 1.2, 1), (-31.0, 1.2, 1), (40.1, 0.8, 1), (-4.2, -10.6, 0), (4.2, -10.6, 0), (-44.8, 1.2, 1), (34.2, -5.9, 0), (-25.8, -7.2, 0))): put(P, lamp(bool(f)), at=(x, z), block=[0.3, 0.3])
    for x, z, s, w in ((-5.2, -10.9, 1, 2.2), (5.2 + 0.4, -10.9, 2, 2.2), (-2.9, -13.0, 3, 1.4), (2.9, -13.0, 4, 1.4), (-15.5, -7.0, 5, 1.9), (-27.4, -7.0, 6, 1.9)): put(P, bed(w, 0.8, s), at=(x, z), block=[w, 0.8], shadow=False, season=WARM)
    for x, z, w in ((-5.2, -10.9, 2.2), (5.6, -10.9, 2.2), (-2.9, -13.0, 1.4), (2.9, -13.0, 1.4)): put(P, [B(w, 0.2, 0.8, 0, 0, 0, "#ffffff", r=0.1)] + [S(0.2, 0.16, 0.2, -w / 2 + 0.3 + i * 0.45, 0.12, 0, "#4f8a72", n=6) for i in range(int(w / 0.45))] + [S(0.05, 0.05, 0.05, -w / 2 + 0.35 + i * 0.45, 0.3, 0.12, "#d8403f", n=5) for i in range(int(w / 0.45))], at=(x, z), block=[w, 0.8], shadow=False, season=COLD)
    # Roses and hedges in front of the white house, and lights along its porch.
    st = X["star"]
    for s in (-1, 1): put(P, hedge(3.3, 0.55), at=(st + s * 3.35, -7.2), block=[3.3, 0.5], shadow=False); put(P, [m for i in range(3) for m in rose(-0.8 + i * 0.82, 0, 0.8 + 0.12 * (i % 2), 9, i + 4 * s)], at=(st + s * 4.2, -8.55), block=False, shadow=False)
    quiet(P, sum((bulbs((-3.0 + i * 2.0, 5.42, 2.24), (-1.0 + i * 2.0, 5.42, 2.24), 0.28, 6, halo=i == 1) for i in range(3)), []), at=(st, Y["star"]))
    put(P, [B(0.1, 1.0, 0.1, -0.6, 0, 0, "white", r=0), B(0.1, 1.0, 0.1, 0.6, 0, 0, "white", r=0), B(1.6, 0.62, 0.08, 0, 0.42, 0, "white", r=0.03), B(1.48, 0.5, 0.06, 0, 0.48, 0.03, LILAC, r=0.02)] + move(signs(0.52, GOLD, 0, 0.88), 0, 0.73, 0.09), at=(st + 1.95, -5.9), block=[1.6, 0.3])
    # Beside the residence hall: bikes; across the lawn benches.
    d = X["dorm"]; put(P, rack(6), at=(d - 2.7, -7.7), block=[3.6, 0.7], shadow=False)
    for i, (x, c) in enumerate(((-3.6, [BERRY, CREAM]), (-2.8, ["#4d7a68", "#e9dcc0"]), (-1.9, [GOLD, "#fffaf0"]))): put(P, use="bike", at=(d + x - 0.2, -7.6 + 0.12 * (i % 2)), col=c, block=False)
    put(P, rack(4), at=(-26.6, -4.7), block=[2.5, 0.7], shadow=False); put(P, use="bike", at=(-27.0, -4.65), col=["#5a7fb8", "#f3e3da"], block=False); put(P, use="bike", at=(-26.0, -4.6), col=[LILAC2, "#fffaf0"], block=False)
    seats = ((-8.7, -11.2, 0), (8.7, -11.2, 0), (d + 2.8, -7.9, 0), (-12.7, 1.35, 0), (22.4, 1.35, 0), (-33.4, 1.35, 0))
    for i, (x, z, r) in enumerate(seats):
        put(P, bench(), at=(x, z), block=[1.75, 0.6]); taps.append({"id": f"bench{i}", "label": "Sit down", **({"icon": "seat"} if i in (0, 3) else {}), "at": [x, 0, z], "box": [1.7, 1.0, 0.6], "stand": [x, z + 0.75], "act": "sit", "seat": {"p": [x, 0.5, z + 0.04], "ry": 0}})
    # ---- carts, board, sign ----
    put(P, coffee(), at=(10.6, 0.9), block=[2.3, 1.0]); put(P, board(), at=(-8.6, 1.25), block=[2.7, 0.3]); put(P, truck(), at=(24.6, -2.3), block=[4.2, 1.9]); put(P, sign(), at=(34.3, 0.1), block=[4.7, 0.8])
    put(P, [m for i in range(2) for m in (C(0.45, 0.05, i * 1.9, 0.72, 0, "white", n=14), C(0.045, 0.7, i * 1.9, 0.02, 0, "white", n=6), C(0.24, 0.03, i * 1.9, 0, 0, "white", n=10), C(0.16, 0.3, i * 1.9 - 0.68, 0.12, 0, "#a9dcc8", n=10), C(0.21, 0.07, i * 1.9 - 0.68, 0.42, 0, CREAM, n=10), C(0.16, 0.3, i * 1.9 + 0.68, 0.12, 0, "#a9dcc8", n=10), C(0.21, 0.07, i * 1.9 + 0.68, 0.42, 0, CREAM, n=10), S(0.09, 0.08, 0.09, i * 1.9, 0.77, 0, "blossom", n=6))], at=(23.4, -5.9), block=[3.6, 0.6])
    # The way to the sports field: two posts with a banner, and a ball on top.
    put(P, banner(), at=(-48.4, -7.4), block=False, shadow=False); wall(P, -49.75, -7.4, 0.4, 0.4); wall(P, -47.05, -7.4, 0.4, 0.4); wall(P, -48.4, -9.2, 4.4, 0.4)
    # ---- the club fair on the west lawn ----
    for (kind, a, b), x in zip(CLUBS, FAIR):
        put(P, stand(kind, a, b), at=(x, FZ), block=[2.1, 0.9], shadow=True)
    for i in range(5): quiet(P, [T(0.012, sag(-1.375, 2.95, 0, 1.375, 2.95, 0, 0.3, 6), "#fffaf0", n=2)] + [F("tri", 0.26, 0.3, 0.02, q[0], q[1] - 0.17, 0, (BERRY, GOLD, CREAM)[(j + i) % 3], n=1) for j, q in enumerate(sag(-1.375, 2.95, 0, 1.375, 2.95, 0, 0.3, 6))], at=(FAIR[i] + 1.375, FZ + 0.55))
    put(P, hedge(3.0, 0.9), many=[[-52.6, -7.2, 0, 1], [-44, -11.6, 0, 1], [-40.8, -11.6, 0, 1], [-37.6, -11.6, 0, 1], [-34.4, -11.6, 0, 1]], block=[3.0, 0.6]); put(P, hedge(3.0, 0.8), many=[[-46.8, 6.0, 0, 1], [-28, 6.2, 0, 1], [-10.5, 6.2, 0, 1], [9.5, 6.2, 0, 1], [27.5, 6.2, 0, 1], [40.6, 5.8, 0, 1]], block=False, shadow=False)
    wall(P, 41.5, -4, 2, 16)
    # ---- the seasons ----
    put(P, heap(), many=[[3.4, -9.2, 10, 0.55], [16.6, -5.4, 20, 0.5], [-29.0, -9.8, -10, 0.75], [37.0, -3.6, 0, 0.6], [-8.4, -8.9, 5, 0.45]], block=False, shadow=False, season=FALL)
    put(P, heap(1.0, 130, 8), at=(-16.2, -3.1), id="pile", sc=0.95, block=[1.4, 0.8], shadow=False, season=FALL); put(P, snowheap(), at=(-16.2, -3.1), id="pile", sc=0.95, block=[1.4, 0.8], shadow=False, season=COLD)
    put(P, blanket(), at=(-4.9, -1.6), block=[2.5, 1.7], shadow=False, season=WARM)
    put(P, snowwall(), at=(6.75, -2.7, ), ry=-62, block=[0.5, 1.5], season=COLD); put(P, snowwall(), at=(7.75, -0.75), ry=-80, block=[0.5, 1.5], season=COLD); put(P, snowguy(), at=(8.9, -3.7), block=[0.8, 0.8], season=COLD)
    put(P, [C(0.23, 0.03, 0, 0, 0, "#3b3356", n=18), C(0.15, 0.22, 0, 0.02, 0, "#3b3356", top=0.16, n=16), C(0.158, 0.05, 0, 0.04, 0, BERRY, n=16)], at=(8.9, 1.6, -3.7), id="snowhat", block=False, shadow=False, season=COLD)
    put(P, tuft("#ffffff"), many=[[x, z, i * 40, 1] for i, (x, z) in enumerate(((-2.7, -0.6), (-7.2, -3.0), (2.7, 0.7), (9.6, -2.8), (-9.6, -6.6), (15.4, -3.4), (13.9, -1.4), (-18.4, 0.6), (-25.0, 0.4), (21.2, -0.2), (29.4, 0.6), (-36, 0.4)))], block=False, shadow=False, season=WARM)
    put(P, tuft(GOLD), many=[[x, z, i * 50, 1] for i, (x, z) in enumerate(((-3.0, -3.2), (3.3, -1.9), (5.6, 0.7), (-12.4, 0.2), (12.6, -2.4), (16.0, -1.0), (-19.0, -4.6), (-24.2, -1.0), (22.0, 0.4), (31.0, -1.6), (-39.4, 0.2)))], block=False, shadow=False, season=WARM)
    put(P, tuft("#c9a6f0"), many=[[x, z, i * 60, 1] for i, (x, z) in enumerate(((-6.8, 0.4), (4.4, -3.4), (9.0, 1.7), (-17.9, -1.2), (14.8, 0.6), (-26.8, 0.6), (30.4, -3.4)))], block=False, shadow=False, season=WARM)
    r = random.Random(12)
    for c in ("#f0954a", "#c9503f", "#f3c04f"): quiet(P, [F("leaf", 0.3, 0.3, 0.012, 0, 0.05, 0, c, n=2, e=[-66, 0, 30])], many=[[round(r.uniform(-46, 40), 2), round(-13 + 17.6 * r.random(), 2), r.randrange(-60, 60), round(r.uniform(0.6, 1.1), 2)] for _ in range(120)], season=FALL)
    for c in ("#ffc4dc", "#fff4f8"): quiet(P, [S(0.06, 0.012, 0.045, 0, 0.012, 0, c, n=5)], many=[[round(r.uniform(-46, 40), 2), round(-13 + 17.6 * r.random(), 2), r.randrange(360), round(r.uniform(0.8, 1.5), 2)] for _ in range(80)], season=["spring"])
    lamps = [{"at": [0, 2.6, -13.2], "r": 5.0, "col": "#ffcf8a"}, {"at": [X["lib"], 3.2, -10.6], "r": 6.0, "col": "#ffcf8a"}, {"at": [st, 3.0, -8.8], "r": 5.0, "col": "#ffc6e0"}, {"at": [d, 2.2, -8.5], "r": 4.2, "col": "#ffcf8a"}, {"at": [X["gate"], 2.3, -7.8], "r": 3.6}, {"at": [10.6, 2.0, 1.6], "r": 3.2, "col": "#ffbf8a"}, {"at": [24.4, 1.8, -0.8], "r": 3.4, "col": "#ffcf9a"}] + [{"at": [x, 3.0, z + 0.4], "r": 3.6} for x, z in ((-1.75, -0.6), (1.75, -0.6), (-19.3, 1.2), (15.0, 1.2), (26.6, 1.2), (-31, 1.2), (40.1, 0.8), (-44.8, 1.2))] + [{"at": [x, 2.0, FZ + 0.8], "r": 3.0, "col": "#ffd09a"} for x in (FAIR[0], FAIR[2], FAIR[4])]
    # ---- taps: doors first ----
    doors = [("college", "Old Hall", "cu-hall", [0, 0, -14.0], [1.9, 2.8, 0.4], [0, -13.0], "go:college.start"), ("library", "Library", "cu-library", [L0, 0.75, -12.9], [1.8, 3.0, 0.4], [L0, -12.1], "go:library.start"), ("sorority", "Starlight House", "cu-starlight", [st, 0.3, -10.4], [1.2, 2.4, 0.4], [st, -9.7], "go:sorority.start"), ("dorm", "Dorm room", "h-dorm", [d, 0, Y["dorm"] + 0.4], [1.8, 2.6, 0.4], [d, -8.6], "go:dorm.door"), ("field", "Game day", "fd-soccer", [-48.4, 0, -7.5], [2.3, 2.8, 0.4], [-48.4, -6.2], "go:field.campus"), ("street", "To Downtown", "street", [X["gate"], 0, -8.8], [1.7, 2.8, 0.5], [X["gate"], -7.7], "go:street.campus")]
    for i, l_, ic, at, box, stand_, act in doors: taps.append({"id": i, "label": l_, "icon": ic, "at": at, "box": box, "stand": stand_, "act": act, "far": 19})
    taps += [{"id": "treeswing", "label": "Swing", "icon": "cu-swing", "at": [-10.35, 0.2, -4.92], "box": [1.1, 2.2, 0.7], "stand": [-10.35, -4.0], "act": "treeswing"}, {"id": "porchswing", "label": "Porch swing", "at": [st - 2.15, 0.4, Y["star"] + 1.0], "box": [1.5, 1.2, 0.7], "stand": [st - 1.0, -8.95], "act": "porchswing"}]
    def do(i, label, icon, at, box, stand_, **k): taps.append({"id": i, "label": label, "icon": icon, "at": at, "box": box, "stand": stand_, "act": i, **k})
    do("pile", "Jump in", "cu-leaf", [-16.2, 0, -3.1], [1.9, 0.8, 1.2], [-16.2, -2.2], season=FALL); do("pile", "Jump in", "cu-flake", [-16.2, 0, -3.1], [1.9, 0.8, 1.2], [-16.2, -2.2], season=COLD)
    do("frisbee", "Frisbee", "cu-frisbee", [6.6, 0, -1.6], [1.8, 1.5, 1.4], [4.7, -1.3], season=WARM); do("snowballs", "Snowballs", "cu-ball", [6.6, 0, -1.6], [1.6, 1.4, 1.4], [4.7, -1.3], season=COLD)
    do("picnic", "Picnic", "t-picnic", [-4.9, 0, -1.8], [2.4, 1.3, 1.5], [-4.9, -0.35], season=WARM); do("snowman", "Snowman", "t-snowman", [-4.9, 0, -1.7], [1.2, 1.3, 1.0], [-5.6, -0.8], season=COLD)
    do("squirrels", "Squirrels", "cu-squirrel", [12.9, 0, -5.2], [2.6, 0.8, 1.6], [11.3, -4.5]); do("coffee", "Coffee cart", "t-coffeecart", [10.6, 0, 1.0], [2.1, 2.3, 0.9], [10.2, 1.95]); do("waffle", "Waffles", "cu-waffle", [24.3, 0, -1.5], [2.8, 2.2, 0.8], [23.9, -0.6]); do("photo", "Photo", "camera", [34.3, 0, 0.2], [4.2, 1.8, 0.7], [34.3, 1.05])
    for (k_, l_, ic), x in zip((("sing", "Sing along", "s-mic"), ("moon", "Telescope", "k-scope"), ("garden", "Plant", "cu-sun"), ("paint", "Paint", "t-paint"), ("juggle", "Juggle", "cu-juggle"), ("knit", "Knit", "cu-yarn")), FAIR): do(k_, l_, ic, [x, 0, FZ + 0.1], [1.9, 2.3, 0.8], [x, FZ + 1.05])
    do("notice", "What is on today", "cu-crest", [-8.6, 0.5, 1.3], [2.6, 1.8, 0.4], [-8.6, 2.3])
    taps.append({"id": "bells", "label": "Ring the bells", "at": [0, 7.4, -13.9], "box": [2.2, 2.2, 0.4], "stand": [0, -12.4], "act": "bells"})
    place = {"id": "campus", "name": "Campus", "icon": "cu-campus", "kind": "street", "area": [-50.6, -13.4, 40.4, 5.1], "view": {"tall": 10.6, "wide": 5.6, "pitch": 9, "y": 4.0, "portrait": {"tall": 12.0, "wide": 5.2, "pitch": 10.5, "y": 4.2}}, "sky": {"haze": [16, 34, 0.42], "horizon": -46, "sun": [0.2, 0.34], "far": 90},
             "arrive": {"start": {"at": [0, 2.6]}, "street": {"at": [X["gate"], -6.6]}, "dorm": {"at": [d, -7.4]}, "library": {"at": [L0, -8.2]}, "sorority": {"at": [st, -6.6]}, "college": {"at": [0, -11.8]}, "field": {"at": [-48.4, -5.4]}}, "ground": ground, "props": P, "taps": taps, "lamps": lamps}
    return place


def arch(place):
    """The same gate downtown, right beside her dorm, with the clock tower looking over it. Called by town_street.write()."""
    x, z = 41.35, -2.5
    for q in place["props"]:
        if "many" in q and q.get("use") in ("hedge-long", "tree-tall", "tree-round"):
            q["many"] = [[44.6, *m[1:]] if m[1] > 0 and abs(m[0] - 42.5) < 0.6 else m for m in q["many"] if not (39.4 < m[0] < 44 and m[1] < 0)]
    place["props"] += [prop(move(gate(), k=0.86), at=(x, z), block=[2.9, 0.7], shadow=False), prop(move(hall(), k=0.5), at=(x + 0.1, -15), block=False, shadow=False), prop(tree(4.2, 1.2, 4), many=[[39.7, -8.6, 0, 0.8], [43.6, -8.6, 90, 0.8]], block=False)]
    place["ground"].append({"pts": [[x, -2.2], [x, -20]], "w": 2.0, "c": "path"})
    place["taps"].append({"id": "campus", "label": "Campus", "icon": "cu-campus", "at": [x, 0, z + 0.1], "box": [1.5, 2.5, 0.5], "stand": [x, -1.5], "act": "go:campus.street"})
    place["lamps"].append({"at": [x, 2.1, -1.4], "r": 3.4, "col": "#ffcf8a"}); place["arrive"]["campus"] = {"at": [x, -1.1]}


if __name__ == "__main__":
    finish("campus.json", build())
