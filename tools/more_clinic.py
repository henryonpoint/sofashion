"""Her own exam room at the hospital: a couch in front of a wide window over the city, a light box over her desk, an eye chart made of pictures and the cabinet with everything she treats people with.
Run: python3 tools/more_clinic.py"""
import math, os, random
import townkit
from townkit import *

townkit.BASIC += ("x-cl-next", "x-cl-heart", "x-cl-steth")  # in src/ui/art/x-clinic.ts
r = random.Random(11)
CREAM, WALL, SAGE, SAGED, SAGEL, OAK, OAKD, OAKL, BLUSH, BLUSHD, BRASS, INK, LEAF, LEAFD, STEEL = "#fffaf2", "#f6efe4", "#a9c2ac", "#86a48c", "#d3e2d2", "#c99a6c", "#a97c52", "#e2bd92", "#f0c3bb", "#dd9f98", "#dcb268", "#4a4356", "#7fa877", "#5d8a62", "#e8ebec"
W, D_, H_ = 7.6, 5.6, 3.3
BACK = -D_ / 2
props, taps, lamps = [], [], []
def put(parts, **k): props.append(prop(parts, **k))
def quiet(parts, **k): props.append(prop(parts, block=False, shadow=False, **k))
def item(use, x, z, ry=0, **k): props.append(prop(None, use=use, at=(x, z), ry=ry, **k))


def curl(parts, n, x, y, z, spread, high, leaf=LEAF, size=0.12):
    """A soft bush of long leaves."""
    for i in range(n):
        a = i * 2.4; k = (i + 0.5) / n; rr = spread * (0.35 + 0.65 * k)
        parts.append(S(size * 0.42, size * 1.5, size * 0.2, x + rr * math.cos(a), y + high * (1 - k * 0.6), z + rr * math.sin(a) * 0.7, (leaf, LEAFD, "#96ba8a")[i % 3], n=6, e=[30 * math.sin(a), 0, -46 * math.cos(a)]))
    return parts


# ---------- the back wall: sage panels up to the rail, the window, its view is painted by the code ----------
CX, CZ = -0.55, -1.45  # the couch
WX, WY, WW, WH = CX, 1.98, 3.3, 1.78
p = [B(W - 0.02, 0.92, 0.03, 0, 0, BACK + 0.015, SAGE), B(W - 0.02, 0.05, 0.07, 0, 0.92, BACK + 0.03, CREAM, r=0.015), B(W - 0.02, 0.12, 0.05, 0, 0, BACK + 0.03, CREAM)]
p += [B(0.05, 0.8, 0.045, x, 0.12, BACK + 0.02, SAGED) for x in [i * 0.62 - 3.4 for i in range(12)]]
quiet(p, at=(0, 0))
f = [B(WW + 0.2, 0.1, 0.13, WX, WY + WH / 2, BACK + 0.06, CREAM, r=0.02), B(WW + 0.3, 0.07, 0.26, WX, WY - WH / 2 - 0.07, BACK + 0.12, OAKL, r=0.02)]
f += [B(0.1, WH, 0.13, WX + s * (WW / 2 + 0.05), WY - WH / 2, BACK + 0.06, CREAM, r=0.02) for s in (-1, 1)]
f += [B(0.045, WH, 0.09, WX + s * WW / 6, WY - WH / 2, BACK + 0.05, CREAM) for s in (-1, 1)]
# linen curtains, held back
for s in (-1, 1):
    for i in range(6):
        f.append(C(0.052, 2.55, WX + s * (WW / 2 + 0.10 + i * 0.062), 0.34, BACK + 0.15 + 0.03 * (i % 2), ("#fbe6df", "#f6d8cf")[i % 2], n=8))
f += [C(0.018, WW + 1.1, WX + (WW + 1.1) / 2, 2.93, BACK + 0.17, BRASS, n=8, e=[0, 0, 90])]
f += [S(0.035, 0.035, 0.035, WX + s * (WW / 2 + 0.57), 2.89, BACK + 0.17, BRASS, n=8) for s in (-1, 1)]
quiet(f, at=(0, 0))
# on the sill: small pots, and the paper crane family
sill = []
for i, (x, c) in enumerate(((-1.45, BLUSH), (-1.18, CREAM), (1.36, SAGEL))):
    sill += [C(0.06, 0.10, WX + x, WY - WH / 2, BACK + 0.15, c, top=0.07, n=12)]
    curl(sill, 9, WX + x, WY - WH / 2 + 0.10, BACK + 0.15, 0.07, 0.10, size=0.07)
quiet(sill, at=(0, 0))

# ---------- the exam couch: warm wood, a blush cushion, a roll of paper ----------
c = [B(1.96, 0.10, 0.70, 0, 0.44, 0, OAK, r=0.03), B(1.90, 0.14, 0.74, 0, 0.53, 0, BLUSH, r=0.06), B(0.52, 0.20, 0.72, -0.72, 0.56, 0, BLUSH, r=0.08, e=[0, 0, -9])]
c += [B(1.28, 0.008, 0.56, 0.26, 0.668, 0, "#ffffff", r=0), B(1.28, 0.10, 0.008, 0.26, 0.565, 0.374, "#ffffff", r=0)]
c += [B(0.07, 0.44, 0.07, x, 0, z, OAKD, r=0.02) for x in (-0.86, 0.86) for z in (-0.26, 0.26)]
c += [B(1.7, 0.30, 0.54, 0, 0.13, -0.03, SAGEL, r=0.02), *[B(0.80, 0.24, 0.02, s * 0.42, 0.16, 0.25, SAGE, r=0.02) for s in (-1, 1)], *[S(0.02, 0.02, 0.02, s * 0.42, 0.27, 0.27, BRASS, n=8) for s in (-1, 1)]]
c += [B(0.40, 0.09, 0.30, -0.74, 0.76, -0.04, "#ffffff", r=0.045, e=[0, 0, -9])]
put(c, at=(CX, CZ), block=[1.96, 0.74])
# a step to climb up
put([B(0.62, 0.05, 0.34, 0, 0.17, 0, OAKL, r=0.015), B(0.05, 0.17, 0.32, -0.26, 0, 0, OAK), B(0.05, 0.17, 0.32, 0.26, 0, 0, OAK)], at=(CX + 0.62, CZ + 0.62), block=False)

# ---------- the eye chart: pictures instead of letters, in a slim frame ----------
EX = -3.05
q = [B(0.74, 1.14, 0.05, 0, 0, 0, OAKL, r=0.02), B(0.66, 1.06, 0.02, 0, 0.04, 0.025, "#fffefb", g="pane")]
rows = [(0.84, 0.20, ["heart"]), (0.59, 0.135, ["star", "moon"]), (0.38, 0.105, ["cloud", "leaf", "heart"]), (0.21, 0.08, ["moon", "star", "cloud", "leaf"]), (0.09, 0.055, ["star", "heart", "leaf", "moon", "cloud"])]
for y, k, l in rows:
    for i, n in enumerate(l):
        q.append(F(n, k, k, 0.008, (i - (len(l) - 1) / 2) * k * 1.42, y, 0.042, INK, n=3))
quiet(q, at=(EX, 1.3, BACK + 0.06))

# ---------- the cabinet on the left: jars, plasters, casts, a row of glasses ----------
k = [B(1.5, 0.86, 0.46, 0, 0.06, 0, SAGE, r=0.02), B(1.56, 0.05, 0.52, 0, 0.92, 0.01, OAKL, r=0.015), B(1.4, 0.06, 0.40, 0, 0, 0, OAKD)]
k += [B(0.70, 0.36, 0.02, s * 0.365, y, 0.235, SAGEL, r=0.015) for s in (-1, 1) for y in (0.10, 0.50)] + [B(0.16, 0.02, 0.03, s * 0.365, y, 0.255, BRASS, r=0.01) for s in (-1, 1) for y in (0.38, 0.78)]
k += [B(1.5, 1.02, 0.05, 0, 1.14, -0.20, "#eef4ec"), B(1.56, 0.04, 0.30, 0, 2.16, -0.09, OAKL, r=0.01), *[B(0.04, 1.02, 0.28, s * 0.75, 1.14, -0.09, OAKL) for s in (-1, 1)], *[B(1.46, 0.03, 0.27, 0, y, -0.08, OAKL) for y in (1.14, 1.48, 1.82)]]
cols = ["#ffb7c5", "#ffd98a", "#a9d8c4", "#b9c8f0", "#d9bdf0", "#ffc6a0"]
for i in range(6):  # rolls of cast tape
    k += [C(0.055, 0.075, -0.60 + i * 0.13, 1.17, -0.04 - 0.05 * (i % 2), cols[i], n=14), C(0.022, 0.078, -0.60 + i * 0.13, 1.17, -0.04 - 0.05 * (i % 2), CREAM, n=8)]
for i in range(3):  # cotton, sticks, candy
    x = 0.30 + i * 0.17
    k += [C(0.062, 0.12, x, 1.17, -0.06, ("#fffdf8", "#fbe0dc", "#e6f2ea")[i], n=14), C(0.066, 0.025, x, 1.29, -0.06, OAK, n=14), S(0.018, 0.018, 0.018, x, 1.315, -0.06, BRASS, n=7)]
for i in range(4):  # glasses
    x = -0.54 + i * 0.21; co = (INK, "#c96a5a", "#d9a441", "#7a9fd0")[i]
    k += [O(0.036, 0.007, x + s * 0.042, 1.57, -0.02, co, n=14) for s in (-1, 1)] + [B(0.02, 0.008, 0.008, x, 1.575, -0.02, co, r=0), B(0.17, 0.03, 0.10, x, 1.51, -0.04, CREAM, r=0.01)]
k += [B(0.15, 0.20 + 0.03 * (i % 2), 0.18, 0.36 + i * 0.12, 1.51, -0.08, ("#e8a99f", "#f4d9a8", "#9cbca2")[i], r=0.01) for i in range(3)]
k += [B(0.26, 0.13, 0.2, -0.52, 1.85, -0.07, BLUSH, r=0.02), F("heart", 0.08, 0.08, 0.01, -0.52, 1.915, 0.035, "#ffffff"), B(0.26, 0.13, 0.2, -0.20, 1.85, -0.07, SAGE, r=0.02), F("leaf", 0.08, 0.09, 0.01, -0.20, 1.915, 0.035, "#ffffff")]
k += curl([C(0.07, 0.10, 0.45, 1.85, -0.06, CREAM, top=0.085, n=12)], 12, 0.45, 1.95, -0.05, 0.13, 0.10, size=0.09)
k += [B(0.44, 0.02, 0.30, 0.34, 0.97, 0.02, STEEL, r=0.01, f="metal"), C(0.03, 0.09, 0.22, 0.99, 0.0, "#ffd36b", n=10), C(0.03, 0.11, 0.31, 0.99, 0.04, "#8fd3e8", n=10), C(0.03, 0.09, 0.40, 0.99, 0.0, "#ff9fb4", n=10)]
props.append(prop(move(k, 0, 0, 0, 1, 90), at=(-3.54, -0.55), block=[0.52, 1.56]))

# ---------- her desk, the light box above it, a small friendly skeleton ----------
DX = 2.35
d = [B(1.62, 0.05, 0.66, 0, 0.72, 0, OAKL, r=0.02), B(0.42, 0.62, 0.56, 0.56, 0.08, 0, CREAM, r=0.02), *[B(0.36, 0.16, 0.02, 0.56, y, 0.285, SAGEL, r=0.01) for y in (0.12, 0.31, 0.50)], *[S(0.014, 0.014, 0.014, 0.56, y + 0.07, 0.30, BRASS, n=7) for y in (0.12, 0.31, 0.50)], *[C(0.022, 0.72, -0.74, 0, z, BRASS, n=8) for z in (-0.26, 0.26)]]
d += [B(0.46, 0.30, 0.025, -0.26, 0.86, -0.14, CREAM, r=0.012), B(0.42, 0.26, 0.01, -0.26, 0.88, -0.128, "#cfe6dc", g="glow"), F("heart", 0.12, 0.12, 0.006, -0.26, 1.01, -0.12, "#ffffff", g="glow"), C(0.02, 0.10, -0.26, 0.77, -0.15, STEEL, n=8), C(0.09, 0.012, -0.26, 0.77, -0.13, STEEL, n=16)]
d += [B(0.36, 0.014, 0.12, -0.28, 0.77, 0.10, "#ffffff", r=0.005), C(0.036, 0.075, 0.08, 0.77, 0.14, BLUSH, n=14), C(0.03, 0.004, 0.08, 0.842, 0.14, "#7a4a33", n=12), O(0.022, 0.006, 0.118, 0.81, 0.14, BLUSH, n=10)]
d += [B(0.24, 0.03, 0.18, 0.48, 0.77, 0.08, "#9cbca2", r=0.008), B(0.22, 0.03, 0.17, 0.485, 0.80, 0.085, BLUSHD, r=0.008)]
# the skeleton waves from the corner of the desk
sk = [C(0.055, 0.02, 0, 0, 0, OAK, n=14), C(0.006, 0.10, 0, 0.02, 0, BRASS, n=6), S(0.034, 0.016, 0.022, 0, 0.12, 0, "#fff8ea", n=9), C(0.007, 0.11, 0, 0.13, 0, "#fff8ea", n=6), *[O(0.030 - 0.004 * i, 0.005, 0, 0.165 + i * 0.022, 0.0, "#fff8ea", n=12, e=[82, 0, 0]) for i in range(3)], S(0.040, 0.042, 0.038, 0, 0.245, 0, "#fff8ea", n=12), S(0.010, 0.012, 0.006, -0.014, 0.286, 0.034, INK, n=7), S(0.010, 0.012, 0.006, 0.014, 0.286, 0.034, INK, n=7), T(0.003, [[-0.014, 0.264, 0.036], [0, 0.258, 0.039], [0.014, 0.264, 0.036]], INK, n=3), T(0.006, [[0.03, 0.215, 0], [0.065, 0.20, 0.01], [0.075, 0.26, 0.02]], "#fff8ea", n=4), T(0.006, [[-0.03, 0.215, 0], [-0.055, 0.17, 0.01], [-0.05, 0.13, 0.02]], "#fff8ea", n=4), S(0.012, 0.012, 0.012, 0.075, 0.262, 0.02, "#fff8ea", n=7), T(0.006, [[0.014, 0.125, 0], [0.018, 0.07, 0.016], [0.016, 0.022, 0.012]], "#fff8ea", n=3), T(0.006, [[-0.014, 0.125, 0], [-0.018, 0.07, 0.016], [-0.016, 0.022, 0.012]], "#fff8ea", n=3), F("bow", 0.05, 0.03, 0.008, 0, 0.222, 0.036, "#e58aa4", n=3)]
put(d, at=(DX, BACK + 0.40), block=[1.62, 0.66])
quiet(move(sk, 0, 0.77, 0, 1.25), id="bones", at=(DX + 0.68, BACK + 0.28))
lb = [B(1.24, 0.80, 0.06, 0, 0, 0, CREAM, r=0.03), B(1.12, 0.68, 0.02, 0, 0.06, 0.03, "#eafaf6", g="glow"), B(0.012, 0.68, 0.01, 0, 0.06, 0.036, CREAM), B(1.18, 0.03, 0.05, 0, 0.76, 0.04, OAKL, r=0.01)]
quiet(lb, at=(DX, 1.44, BACK + 0.04))
quiet([H(1.5, 0, 0, 0, "#dff6ee", 1.0)], at=(DX, 1.86, BACK + 0.10))
# her stool
put([C(0.17, 0.07, 0, 0.44, 0, BLUSHD, n=20, r=0.02), C(0.025, 0.40, 0, 0.06, 0, STEEL, n=8, f="metal"), *[B(0.22, 0.03, 0.035, 0.10 * math.cos(a), 0.03, 0.10 * math.sin(a), STEEL, r=0.01, e=[0, -math.degrees(a), 0]) for a in [i * 1.2566 for i in range(5)]]], at=(1.75, -1.55), block=[0.34, 0.34])

# ---------- the exam lamp over the couch, a chair for whoever comes along, a plush basket, plants and art ----------
quiet([C(0.10, 0.03, 0, 3.27, 0, BRASS, n=16), T(0.014, [[0, 3.27, 0], [0, 2.92, 0], [0.05, 2.8, 0.12]], BRASS, n=5), D(0.21, 0.13, 0.21, 0.05, 2.68, 0.14, CREAM, n=22), S(0.12, 0.04, 0.12, 0.05, 2.66, 0.14, "#fff3d0", n=12, g="glow"), H(0.9, 0.05, 2.62, 0.2, "#ffe6b8")], at=(CX + 0.9, CZ + 0.3))
ch = [B(0.50, 0.10, 0.48, 0, 0.36, 0, SAGE, r=0.045), B(0.50, 0.46, 0.09, 0, 0.44, -0.22, SAGE, r=0.045), *[T(0.018, [[s * 0.22, 0.37, z], [s * 0.25, 0, z * 1.12]], OAK, n=2) for s in (-1, 1) for z in (-0.19, 0.19)], B(0.30, 0.18, 0.09, 0, 0.47, -0.12, "#f7dcd4", r=0.045, e=[-14, 0, 0])]
put(move(ch, 0, 0, 0, 1, -38), at=(3.05, -0.75), block=[0.56, 0.56])
bask = [C(0.20, 0.24, 0, 0, 0, "#dcb98c", top=0.24, n=18), O(0.235, 0.018, 0, 0.245, 0, "#c99a6c", n=22, e=[90, 0, 0])]
bask += [S(0.10, 0.10, 0.10, -0.06, 0.20, 0.03, "#c79a6e", n=12), S(0.035, 0.035, 0.025, -0.13, 0.35, 0.03, "#c79a6e", n=8), S(0.035, 0.035, 0.025, 0.01, 0.35, 0.03, "#c79a6e", n=8), S(0.04, 0.03, 0.03, -0.06, 0.25, 0.12, "#f2dcbc", n=8), S(0.012, 0.012, 0.01, -0.095, 0.31, 0.12, INK, n=6), S(0.012, 0.012, 0.01, -0.025, 0.31, 0.12, INK, n=6), S(0.08, 0.08, 0.08, 0.11, 0.19, -0.05, "#fbe4ea", n=10), S(0.022, 0.09, 0.018, 0.08, 0.31, -0.05, "#fbe4ea", n=7), S(0.022, 0.09, 0.018, 0.14, 0.31, -0.05, "#fbe4ea", n=7)]
put(bask, id="basket", at=(-1.95, -2.35), block=[0.44, 0.44])
item("loft-fig-tree", 1.28, -2.36)
item("dune-olive-tree", -3.3, 1.55)
quiet([C(1.7, 0.012, 0, 0, 0, "#f3ddd4", n=48), C(1.52, 0.014, 0, 0, 0, "#fbf1ea", n=48), C(1.44, 0.016, 0, 0, 0, "#eccabf", n=48), C(1.36, 0.018, 0, 0, 0, "#fbf1ea", n=48)], at=(CX + 0.35, 0.55))
# art on the side walls: soft hills, and a heart with a small leaf, the sign of the house
art_ = [B(0.86, 1.06, 0.04, 0, 0, 0, OAKL, r=0.015), B(0.78, 0.98, 0.01, 0, 0.04, 0.02, "#fdf3ea"), F("half", 0.62, 0.34, 0.01, -0.03, 0.30, 0.03, "#e9b3a4", n=2), F("half", 0.50, 0.26, 0.01, 0.10, 0.22, 0.04, "#a9c2ac", n=2), C(0.12, 0.01, 0.12, 0.74, 0.03, "#f3c987", n=28, e=[90, 0, 0])]
quiet(move(art_, 0, 0, 0, 1, -90), at=(W / 2 - 0.04, 1.35, -1.2))
sign = [F("heart", 0.46, 0.44, 0.05, 0, 0, 0, BLUSHD, n=6), F("leaf", 0.15, 0.24, 0.03, 0.13, 0.16, 0.05, "#7fa877", n=4, e=[0, 0, -38])]
quiet(move(sign, 0, 0, 0, 1, 90), at=(-W / 2 + 0.05, 2.75, -0.55))
# the door on the right
DZ = 1.05
dr = [B(1.24, 2.34, 0.08, 0, 0, 0, CREAM, r=0.02), B(1.04, 2.2, 0.06, 0, 0, 0.03, OAKL, r=0.02), B(0.30, 1.5, 0.02, 0.22, 0.45, 0.06, "#dcefe8", r=0.1, g="pane"), T(0.018, [[-0.36, 0.86, 0.07], [-0.36, 0.86, 0.12], [-0.36, 1.26, 0.12], [-0.36, 1.26, 0.07]], BRASS, n=5)]
quiet(move(dr, 0, 0, 0, 1, -90), at=(W / 2 - 0.05, DZ))
quiet([B(0.6, 0.014, 1.0, 0, 0, 0, SAGED, r=0.005), B(0.5, 0.018, 0.9, 0, 0, 0, SAGE, r=0.005)], at=(W / 2 - 0.42, DZ))

taps += [
    {"id": "next", "label": "Next patient", "icon": "x-cl-next", "at": [CX + 0.1, 0.2, CZ], "box": [1.9, 0.75, 0.74], "stand": [CX - 1.05, CZ + 0.95], "face": 60, "act": "next"},
    {"id": "out", "label": "Hospital", "icon": "x-cl-heart", "at": [W / 2 - 0.1, 0, DZ], "box": [1.1, 2.3, 0.4], "ry": -90, "stand": [W / 2 - 0.85, DZ], "face": 90, "act": "out"},
    {"id": "bones", "label": "Skeleton", "at": [DX + 0.68, 0.77, BACK + 0.28], "box": [0.24, 0.42, 0.2], "stand": [2.5, -1.75], "face": 180, "act": "bones"},
    {"id": "lightbox", "label": "Light box", "at": [DX, 1.44, BACK + 0.06], "box": [1.24, 0.8, 0.14], "stand": [2.35, -1.75], "face": 180, "act": "lightbox"},
    {"id": "coffee", "label": "Coffee", "at": [DX + 0.08, 0.77, BACK + 0.54], "box": [0.16, 0.16, 0.16], "stand": [2.35, -1.7], "face": 180, "act": "coffee"},
    {"id": "chart", "label": "Eye chart", "at": [EX, 1.3, BACK + 0.06], "box": [0.74, 1.14, 0.12], "stand": [-2.75, -1.95], "face": 180, "act": "chart"},
    {"id": "cabinet", "label": "Cabinet", "at": [-3.5, 0.1, -0.55], "box": [0.5, 2.0, 1.5], "stand": [-2.85, -0.55], "face": 270, "act": "cabinet"},
    {"id": "plush", "label": "Plush basket", "at": [-1.95, 0, -2.35], "box": [0.46, 0.5, 0.46], "stand": [-1.95, -1.75], "face": 180, "act": "plush"},
]
lamps += [{"at": [CX + 0.9, 2.5, CZ + 0.5], "col": "#8f836f", "r": 4.4, "always": True}, {"at": [DX, 1.9, BACK + 0.7], "col": "#e4f6ee", "r": 2.8, "always": True}, {"at": [-2.9, 2.3, -0.4], "col": "#ffdcb8", "r": 3.0}, {"at": [2.7, 2.4, 1.0], "col": "#ffdcb8", "r": 3.2}]


PLACE = {"id": "clinic", "name": "Exam room", "icon": "x-cl-steth", "kind": "room", "area": [-3.5, -2.5, 3.5, 2.45],
         "room": {"w": W, "d": D_, "h": H_, "wall": WALL, "wall2": "#efe5d6", "wallPat": "plain", "floor": "#e4c19a", "floor2": "#cfa67c", "floorPat": "herringbone", "trim": CREAM},
         "view": {"tall": 4.3, "wide": 3.9, "y": 1.45}, "arrive": {"start": {"at": [2.6, 1.05], "face": -90}, "couch": {"at": [-1.6, -0.3], "face": 40}},
         "props": props, "taps": taps, "lamps": lamps}

if __name__ == "__main__":
    save(os.path.join(os.path.dirname(__file__), "..", "src", "data", "places", "clinic.json"), PLACE)
