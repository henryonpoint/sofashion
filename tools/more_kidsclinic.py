"""The kids' doctor: a room like the inside of a picture book. A couch in a treehouse, a wooden giraffe that measures, a window seat under an arch to read in,
a table where children build, a tube of bubbles and paper birds on strings. The forest on the wall is painted by src/places/kidsclinic.ts.
Run: python3 tools/more_kidsclinic.py"""
import math, os, random
import townkit
from townkit import *

townkit.BASIC += ("x-cl-next", "x-cl-heart", "x-cl-kid", "x-cl-giraffe")  # in src/ui/art/x-clinic.ts
r = random.Random(5)
CREAM, OAK, OAKD, OAKL, SAGE, SAGED, SAGEL, BUTTER, BUTTERD, SKY, BLUSH, BLUSHD, BRASS, INK = "#fffaf0", "#cfa274", "#a97c52", "#e8c79c", "#a9c2ac", "#86a48c", "#d3e2d2", "#f7dfa0", "#eebf62", "#cfe4ee", "#f3c8bd", "#e2a196", "#dcb268", "#4a4356"
LEAF = ("#8fb77e", "#7aa56e", "#a5c78f", "#6b9767")
W, D_, H_ = 8.4, 5.8, 3.4
BACK = -D_ / 2
props, taps, lamps = [], [], []
def put(parts, **k): props.append(prop(parts, **k))
def quiet(parts, at=(0, 0), y=None, **k): props.append(prop(parts, block=False, shadow=False, at=at if y is None else (at[0], y, at[1]), **k))


# ---------- low panels round the painted wall ----------
quiet([B(W - 0.02, 0.52, 0.03, 0, 0, BACK + 0.02, CREAM), B(W - 0.02, 0.05, 0.07, 0, 0.52, BACK + 0.035, OAKL, r=0.015), B(W - 0.02, 0.10, 0.05, 0, 0, BACK + 0.035, OAKL)] + [B(0.035, 0.42, 0.045, i * 0.7 - 3.85, 0.1, BACK + 0.025, "#efe3d0") for i in range(12)], at=(0, 0))

# ---------- the treehouse couch ----------
CX, CZ = -0.55, -1.45
c = [B(1.96, 0.09, 0.74, 0, 0.44, 0, OAKL, r=0.03), B(1.90, 0.14, 0.72, 0, 0.53, 0, SAGE, r=0.06), B(0.46, 0.17, 0.70, -0.74, 0.575, 0, BUTTER, r=0.075, e=[0, 0, -8])]
c += [B(1.96, 0.36, 0.05, 0, 0.08, 0.31, OAK, r=0.02), B(1.90, 0.36, 0.5, 0, 0.08, 0.02, OAKD, r=0.02), *[B(0.012, 0.36, 0.056, x, 0.08, 0.312, OAKD) for x in [i * 0.28 - 0.84 for i in range(7)]]]
c += [C(0.05, 0.60, x, 0, z, OAKD, n=9) for x in (-0.95, 0.95) for z in (-0.34, 0.34)] + [S(0.062, 0.045, 0.062, x, 0.58, z, OAKL, n=9) for x in (-0.95, 0.95) for z in (-0.34, 0.34)]
# a round door for somebody very small, with a lamp
c += [C(0.12, 0.02, -0.56, 0.24, 0.33, OAKD, n=18, e=[90, 0, 0]), C(0.10, 0.024, -0.56, 0.24, 0.335, BLUSHD, n=18, e=[90, 0, 0]), S(0.011, 0.011, 0.011, -0.51, 0.23, 0.365, BRASS, n=7), F("heart", 0.05, 0.05, 0.006, -0.57, 0.26, 0.362, CREAM, n=3), S(0.018, 0.022, 0.018, -0.39, 0.31, 0.36, "#ffe39a", n=8, g="glow")]
c += [F("leaf", 0.09, 0.13, 0.012, 0.18 + i * 0.24, 0.15 + 0.05 * (i % 2), 0.345, LEAF[i % 4], n=3, e=[0, 0, -30 + 25 * i]) for i in range(3)]
put(c, at=(CX, CZ), block=[2.0, 0.78])
put([B(0.58, 0.05, 0.34, 0, 0.17, 0, OAKL, r=0.02), C(0.05, 0.17, -0.2, 0, 0, OAKD, n=9), C(0.05, 0.17, 0.2, 0, 0, OAKD, n=9)], at=(CX + 0.62, CZ + 0.62), block=False)
# the tree: a trunk on the left, one branch over the couch, a crown of soft leaves, a swing for an owl, small lamps
TX, TZ = CX - 1.12, BACK + 0.42
t = [T(0.17, [[0, 0, 0], [0.03, 0.7, 0.0], [-0.03, 1.5, -0.03], [0.06, 2.3, -0.02], [0.16, 2.75, 0]], OAKD, n=12), T(0.085, [[0.0, 1.85, 0], [0.45, 2.33, 0.05], [1.15, 2.60, 0.10], [1.85, 2.64, 0.12]], OAKD, n=9), T(0.06, [[0, 1.6, 0], [-0.3, 2.05, 0.05], [-0.52, 2.4, 0.06]], OAKD, n=6)]
t += [T(0.07, [[0.05 * s, 0.22, 0.05], [0.22 * s, 0.06, 0.10], [0.36 * s, 0.0, 0.14]], OAKD, n=4) for s in (-1, 1)]
t += [C(0.11, 0.02, 0.0, 1.12, 0.145, "#7f5a3a", n=16, e=[90, 0, 0]), C(0.085, 0.022, 0.0, 1.12, 0.15, "#5d3f29", n=16, e=[90, 0, 0])]
crown = [(-0.55, 2.5, 0.42, 0.30), (-0.15, 2.85, 0.52, 0.34), (0.45, 2.88, 0.56, 0.32), (1.05, 2.92, 0.56, 0.30), (1.65, 2.86, 0.50, 0.29), (2.05, 2.72, 0.32, 0.22), (0.15, 2.62, 0.36, 0.22), (0.85, 2.70, 0.36, 0.20)]
for i, (x, y, a, b) in enumerate(crown):
    t.append(S(a, b, a * 0.62, x, y - b, 0.06 + 0.06 * (i % 2), LEAF[i % 4], n=14, g="sway"))
for i in range(30):  # single leaves along the edge
    x = -0.8 + i * 0.105
    t.append(F("leaf", 0.13, 0.20, 0.014, x, 2.32 + 0.10 * math.sin(i * 1.9) + (0.1 if x > 1.7 else 0), 0.30 + 0.06 * (i % 3), LEAF[(i * 3) % 4], n=3, e=[10, 0, 150 + 50 * math.sin(i * 2.3)]))
for i in range(7):  # lamps like berries
    x = 0.1 + i * 0.29; y = 2.32 - 0.05 * (i % 2)
    t += [T(0.003, [[x, y + 0.22, 0.36], [x, y, 0.36]], OAKD, n=2), S(0.032, 0.036, 0.032, x, y - 0.05, 0.36, "#ffe39a", n=9, g="glow")]
quiet(t, at=(TX, TZ))
put([C(0.17, 0.3, 0, 0, 0, OAKD, n=6)], at=(TX, TZ), block=[0.4, 0.3])
owl = [S(0.075, 0.095, 0.065, 0, 0, 0, "#c8a07a", n=14), S(0.052, 0.062, 0.03, 0, 0.012, 0.042, "#f6e6cd", n=12), S(0.068, 0.058, 0.058, 0, 0.13, 0, "#c8a07a", n=14)] + [q for s in (-1, 1) for q in (S(0.028, 0.028, 0.012, 0.027 * s, 0.158, 0.05, CREAM, n=12), S(0.013, 0.014, 0.008, 0.026 * s, 0.171, 0.060, INK, n=8), K(0.017, 0.04, 0.043 * s, 0.225, 0, "#a97c52", n=7), S(0.018, 0.06, 0.04, 0.074 * s, 0.03, 0, "#a97c52", n=9))] + [K(0.010, 0.022, 0, 0.158, 0.062, "#f2a24a", n=6, e=[90, 0, 0])]
quiet(owl, id="owl", at=(TX + 0.40, TZ + 0.06), y=2.36)

# ---------- the giraffe that measures ----------
GX = -2.95
Y1, Y2, SP = "#f3cd83", "#fff0cf", "#c98a52"
g = [B(0.94, 0.05, 0.42, 0, 0, 0.12, OAKL, r=0.02), B(0.40, 0.012, 0.28, 0.0, 0.05, 0.16, BLUSH, r=0.005)]
g += [B(0.24, 1.70, 0.05, 0.0, 0.05, -0.02, Y1, r=0.02)]  # the neck is the ruler
g += [S(0.40, 0.26, 0.045, -0.03, 0.18, -0.025, Y1, n=20), *[B(0.085, 0.36, 0.045, x, 0.03, -0.02, Y1, r=0.02) for x in (-0.36, 0.33)], *[B(0.088, 0.055, 0.05, x, 0.03, -0.02, OAKD, r=0.01) for x in (-0.36, 0.33)], T(0.013, [[-0.40, 0.55, -0.02], [-0.50, 0.46, -0.01], [-0.49, 0.32, 0]], Y1, n=5), S(0.026, 0.04, 0.024, -0.49, 0.25, 0, OAKD, n=8)]
g += [S(0.20, 0.135, 0.06, 0.09, 1.76, -0.01, Y1, n=18), S(0.115, 0.085, 0.062, 0.235, 1.745, 0.0, Y2, n=16), S(0.010, 0.013, 0.008, 0.285, 1.835, 0.055, OAKD, n=6), S(0.010, 0.013, 0.008, 0.225, 1.835, 0.062, OAKD, n=6), T(0.006, [[0.17, 1.795, 0.052], [0.235, 1.775, 0.064], [0.30, 1.80, 0.05]], OAKD, n=5), S(0.021, 0.026, 0.010, 0.095, 1.90, 0.05, INK, n=10), S(0.007, 0.007, 0.005, 0.102, 1.93, 0.058, CREAM, n=6), T(0.005, [[0.055, 1.955, 0.048], [0.085, 1.972, 0.052], [0.125, 1.962, 0.05]], OAKD, n=4), S(0.03, 0.02, 0.008, 0.03, 1.835, 0.048, BLUSHD, n=8)]
g += [q for x in (0.015, 0.115) for q in (C(0.014, 0.12, x, 2.0, -0.01, Y1, n=7), S(0.026, 0.026, 0.026, x, 2.10, -0.01, OAKD, n=8))] + [S(0.075, 0.036, 0.022, -0.115, 1.92, -0.01, Y1, n=9, e=[0, 0, -24]), T(0.024, [[-0.10, 1.93, -0.03], [-0.13, 1.6, -0.03], [-0.13, 1.1, -0.03], [-0.13, 0.75, -0.03]], OAKD, n=6)]
for i in range(23):  # small and longer strokes, and a picture instead of a number now and then
    y = 0.55 + i * 0.05
    g.append(B(0.09 if i % 4 else 0.15, 0.007, 0.006, 0.115 - (0.045 if i % 4 else 0.075), y, 0.007, OAKD))
for i, (n, co) in enumerate((("leaf", SAGED), ("heart", BLUSHD), ("star", BRASS), ("cloud", "#7fb6d8"), ("flower", "#f2a24a"), ("moon", "#8c86c0"))):
    g.append(F(n, 0.065, 0.065, 0.008, -0.075, 0.62 + i * 0.2, 0.008, co, n=3))
for x, y, a in ((-0.24, 0.46, 0.05), (-0.13, 0.36, 0.035), (0.2, 0.42, 0.05), (0.26, 0.30, 0.03), (-0.3, 0.32, 0.03), (0.02, 0.27, 0.035)):
    g.append(S(a, a * 0.86, 0.012, x, y - a * 0.86, 0.018, SP, n=8))
put(g, id="giraffe", at=(GX, BACK + 0.12), block=[0.9, 0.2])

# ---------- the window seat under an arch, cushions, books ----------
NX, NW, NZ = 2.35, 2.05, BACK + 0.36
n = [B(NW + 0.30, 0.40, 0.72, 0, 0, 0, CREAM, r=0.02), B(NW + 0.34, 0.05, 0.76, 0, 0.40, 0.0, OAKL, r=0.02), B(NW + 0.1, 0.11, 0.66, 0, 0.44, 0.0, BUTTER, r=0.05)]
for x in (-0.72, 0.0, 0.72):  # open boxes with books and a basket
    n += [B(0.60, 0.29, 0.02, x, 0.055, 0.355, "#e6d5bb", r=0.01)]
for i in range(9): n.append(B(0.035, 0.19 + 0.03 * (i % 3), 0.03, -0.94 + i * 0.05, 0.075, 0.365, ("#e08d87", "#8fb596", "#f0c15c", "#7fb0cc", "#b79ad0")[i % 5], r=0.004))
for i in range(5): n.append(B(0.30 - 0.03 * (i % 2), 0.034, 0.03, 0.70 + 0.02 * (i % 2), 0.075 + i * 0.036, 0.365, ("#7fb0cc", "#f0c15c", "#e08d87", "#8fb596", "#b79ad0")[i % 5], r=0.004))
n += [S(0.11, 0.09, 0.02, 0.0, 0.08, 0.36, "#c8a07a", n=12), S(0.045, 0.04, 0.02, -0.075, 0.22, 0.36, "#c8a07a", n=8), S(0.045, 0.04, 0.02, 0.075, 0.22, 0.36, "#c8a07a", n=8)]
n += [B(0.40, 0.34, 0.13, -0.80, 0.54, -0.18, SAGE, r=0.06, e=[-14, 14, 0]), B(0.36, 0.30, 0.12, -0.50, 0.54, -0.15, BLUSH, r=0.055, e=[-16, -6, 6]), B(0.40, 0.34, 0.13, 0.80, 0.54, -0.18, SKY, r=0.06, e=[-14, -16, 0]), S(0.14, 0.13, 0.13, 0.55, 0.54, -0.08, BUTTERD, n=14), *[F("star", 0.09, 0.09, 0.01, 0.55, 0.63, 0.055, CREAM, n=3)]]
AY, AR = 1.55, NW / 2  # the arch: straight sides, a half circle above
arch = [B(0.13, AY - 0.42, 0.72, s * (AR + 0.065), 0.42, 0, CREAM, r=0.02) for s in (-1, 1)] + [O(AR + 0.065, 0.075, 0, AY, 0.30, CREAM, n=28, arc=180), O(AR + 0.055, 0.075, 0, AY, 0.12, CREAM, n=28, arc=180), O(AR + 0.055, 0.075, 0, AY, -0.06, CREAM, n=28, arc=180), O(AR + 0.055, 0.075, 0, AY, -0.24, CREAM, n=28, arc=180), O(AR + 0.075, 0.028, 0, AY, 0.37, OAKL, n=28, arc=180), *[B(0.055, AY - 0.42, 0.05, s * (AR + 0.075), 0.42, 0.355, OAKL, r=0.015) for s in (-1, 1)]]
arch += [B(NW, 0.05, 0.10, 0, 0.98, -0.31, OAKL, r=0.015), B(0.035, 1.55, 0.05, 0, 1.0, -0.31, CREAM), B(NW, 0.035, 0.05, 0, 1.54, -0.31, CREAM)]
for i in range(11):  # flags along the arch
    a = math.pi * (0.10 + 0.08 * i); arch.append(F("heart" if i % 3 == 1 else "leaf", 0.11, 0.12, 0.012, math.cos(a) * (AR - 0.03), AY + math.sin(a) * (AR - 0.03) - 0.06, 0.34, (BLUSHD, SAGE, BUTTERD, "#8fbdd6")[i % 4], n=3, e=[0, 0, math.degrees(a) - 90]))
put(n + arch, at=(NX, NZ), block=[NW + 0.34, 0.74])
quiet([H(1.4, 0, 0, 0, "#fff0c9", 1.2)], at=(NX, NZ + 0.42), y=1.45)

# ---------- a table where children build ----------
PX, PZ = -2.95, 0.95
quiet([C(1.12, 0.012, 0, 0, 0, SAGEL, n=44), C(1.02, 0.015, 0, 0, 0, "#eef4e8", n=44), C(0.94, 0.017, 0, 0, 0, SAGEL, n=44)], at=(PX, PZ))
put([C(0.40, 0.035, 0, 0.40, 0, OAKL, n=32), C(0.385, 0.012, 0, 0.432, 0, CREAM, n=32), *[C(0.028, 0.40, 0.26 * math.cos(a), 0, 0.26 * math.sin(a), OAK, n=8) for a in (0.6, 2.2, 3.8, 5.4)]], at=(PX, PZ), block=[0.74, 0.74])
for x, co in ((-0.62, BLUSH), (0.62, SKY)):
    put([C(0.15, 0.05, 0, 0.22, 0, co, n=20, r=0.02), *[C(0.018, 0.22, 0.09 * math.cos(a), 0, 0.09 * math.sin(a), OAK, n=6) for a in (0.5, 2.6, 4.7)]], at=(PX + x, PZ), block=[0.28, 0.28])
# a shelf on the left wall: wooden animals, a small train, a rainbow
sh = [B(1.7, 0.75, 0.36, 0, 0.05, 0, OAKL, r=0.03), *[B(0.50, 0.29, 0.02, x, y, 0.175, co, r=0.02) for x, y, co in ((-0.55, 0.10, SAGE), (0, 0.10, BUTTER), (0.55, 0.10, BLUSH), (-0.55, 0.45, BUTTER), (0, 0.45, BLUSH), (0.55, 0.45, SAGE))], *[S(0.018, 0.018, 0.018, x, y + 0.13, 0.195, OAKD, n=7) for x in (-0.55, 0, 0.55) for y in (0.10, 0.45)]]
for i, co in enumerate(("#e08d87", "#f0b45c", "#f4d77e", "#8fb596", "#7fb0cc")): sh.append(O(0.20 - i * 0.034, 0.017, -0.52, 0.80, 0.0, co, n=20, arc=180))
sh += [B(0.14, 0.09, 0.09, -0.02, 0.835, 0, BLUSHD, r=0.012), B(0.06, 0.07, 0.085, -0.055, 0.925, 0, OAK, r=0.01), C(0.018, 0.07, 0.03, 0.925, 0, OAKD, n=8), B(0.11, 0.06, 0.085, 0.13, 0.835, 0, SAGE, r=0.01), B(0.11, 0.06, 0.085, 0.27, 0.835, 0, BUTTERD, r=0.01), *[C(0.026, 0.012, x, 0.826, 0.05, OAKD, n=12, e=[90, 0, 0]) for x in (-0.06, 0.03, 0.10, 0.17, 0.24, 0.31)], S(0.03, 0.03, 0.03, 0.13, 0.89, 0, "#7fb0cc", n=9), S(0.03, 0.03, 0.03, 0.27, 0.89, 0, "#e08d87", n=9)]
sh += [S(0.07, 0.055, 0.045, 0.60, 0.86, 0, "#b8c4cf", n=12), S(0.04, 0.045, 0.04, 0.68, 0.90, 0, "#b8c4cf", n=10), T(0.012, [[0.71, 0.93, 0], [0.76, 0.88, 0], [0.77, 0.82, 0]], "#b8c4cf", n=4), *[C(0.014, 0.06, x, 0.80, z, "#b8c4cf", n=6) for x in (0.56, 0.64) for z in (-0.02, 0.02)]]
props.append(prop(move(sh, 0, 0, 0, 1, 90), id="toys", at=(-W / 2 + 0.24, -0.85), block=[0.4, 1.74]))
# pictures by children over it
pic = []
for i, (z, co) in enumerate(((-0.62, "#e8b7ac"), (0.0, "#a9c2ac"), (0.62, "#9cc0d6"))):
    pic += [B(0.46, 0.56, 0.03, z, 0, 0, OAKL, r=0.015), B(0.40, 0.50, 0.01, z, 0.03, 0.016, CREAM)]
    pic += ([F("flower", 0.2, 0.2, 0.008, z, 0.24, 0.024, "#f2b33f", n=3), F("half", 0.3, 0.13, 0.008, z, 0.08, 0.024, "#8fb77e", n=3)], [F("heart", 0.26, 0.25, 0.008, z, 0.17, 0.024, "#e2766c", n=3)], [F("cloud", 0.24, 0.15, 0.008, z, 0.30, 0.024, "#8fbdd6", n=3), F("star", 0.13, 0.13, 0.008, z - 0.05, 0.10, 0.024, "#f2b33f", n=3)])[i]
quiet(move(pic, 0, 0, 0, 1, 90), at=(-W / 2 + 0.04, -0.85), y=1.35)

# ---------- the bubble tube, the door, paper birds, plants, rugs ----------
BX, BZ = 3.72, -0.72
put([C(0.26, 0.24, 0, 0, 0, OAKL, n=28, r=0.02), C(0.27, 0.03, 0, 0.24, 0, CREAM, n=28), C(0.16, 0.10, 0, 1.86, 0, OAKL, n=24, r=0.02), C(0.135, 0.02, 0, 0.265, 0, "#cdeef5", n=20, g="glow")], at=(BX, BZ), block=[0.5, 0.5])
DZ = 1.05
SKYD, FOX = "#cfe6f2", "#e88a55"
d = [B(1.36, 1.62, 0.07, 0, 0, 0, SKYD, r=0.02), C(0.68, 0.07, 0, 1.62, -0.035, SKYD, n=26, e=[90, 0, 0]), B(1.06, 1.60, 0.06, 0, 0, 0.03, "#f3c665"), C(0.53, 0.06, 0, 1.60, 0.0, "#f3c665", n=26, e=[90, 0, 0]), O(0.555, 0.03, 0, 1.60, 0.055, CREAM, n=26, arc=180), *[B(0.06, 1.60, 0.06, s * 0.555, 0, 0.05, CREAM, r=0.02) for s in (-1, 1)], C(0.17, 0.03, 0, 1.66, 0.05, CREAM, n=22, e=[90, 0, 0]), C(0.135, 0.034, 0, 1.66, 0.052, "#d8f0ee", n=22, e=[90, 0, 0], g="pane"), S(0.045, 0.045, 0.045, -0.42, 0.88, 0.11, BLUSHD, n=10)]
d += [S(0.15, 0.13, 0.014, 0.06, 0.62, 0.066, FOX, n=16), *[F("leaf", 0.10, 0.13, 0.012, 0.06 + s * 0.10, 0.82, 0.062, FOX, n=3) for s in (-1, 1)], S(0.075, 0.055, 0.014, 0.005, 0.635, 0.074, CREAM, n=10), S(0.075, 0.055, 0.014, 0.115, 0.635, 0.074, CREAM, n=10), S(0.020, 0.016, 0.010, 0.06, 0.68, 0.088, INK, n=8), S(0.012, 0.015, 0.008, 0.005, 0.76, 0.082, INK, n=8), S(0.012, 0.015, 0.008, 0.115, 0.76, 0.082, INK, n=8), S(0.13, 0.18, 0.012, 0.06, 0.28, 0.062, FOX, n=14), S(0.07, 0.11, 0.012, 0.06, 0.30, 0.070, CREAM, n=12)]
quiet(move(d, 0, 0, 0, 1, -90), at=(W / 2 - 0.05, DZ))
quiet([B(0.62, 0.014, 1.0, 0, 0, 0, "#f0bf62", r=0.005), B(0.50, 0.018, 0.88, 0, 0, 0, "#f9e2a4", r=0.005)], at=(W / 2 - 0.46, DZ))
mob = [O(0.36, 0.012, 0, -0.02, 0, OAKL, n=28, e=[90, 0, 0]), *[T(0.0035, [[0, 0.40, 0], [0.36 * math.cos(a), -0.02, 0.36 * math.sin(a)]], OAKD, n=2) for a in (0.3, 2.4, 4.5)]]
for i in range(6):
    a = i * math.pi / 3; x, z = 0.36 * math.cos(a), 0.36 * math.sin(a); y = -0.34 - 0.12 * (i % 2); co = (CREAM, BLUSH, "#bcd9e8", BUTTER, SAGEL, "#d9c8ec")[i]
    mob += [T(0.0025, [[x, -0.02, z], [x, y + 0.07, z]], OAKD, n=2)]
    mob += move([K(0.035, 0.20, -0.02, 0.0, 0, co, n=6, e=[0, 0, -78]), F("leaf", 0.09, 0.22, 0.010, -0.03, 0.03, 0.05, co, n=3, e=[64, 0, 0]), F("leaf", 0.09, 0.22, 0.010, -0.03, 0.03, -0.05, co, n=3, e=[-64, 0, 0])], x, y, z, 1, -math.degrees(a) - 90) if i % 2 == 0 else [S(0.085, 0.05, 0.05, x, y, z, co, n=10), S(0.055, 0.05, 0.045, x - 0.06, y - 0.01, z, co, n=9), S(0.055, 0.045, 0.045, x + 0.06, y - 0.01, z, co, n=9)]
quiet(mob, id="mobile", at=(1.15, -0.15), y=2.88)
quiet([C(0.004, 0.14, 0, 3.26, 0, OAKD, n=5), C(0.05, 0.02, 0, 3.38, 0, CREAM, n=12)], at=(1.15, -0.15))
quiet([C(1.62, 0.012, 0, 0, 0, "#cfe0c4", n=48), C(1.46, 0.014, 0, 0, 0, "#f4f6e6", n=48), *[C(0.10, 0.016, 1.14 * math.cos(i * 0.785), 0, 1.14 * math.sin(i * 0.785), (BLUSH, BUTTER)[i % 2], n=14) for i in range(8)]], at=(CX + 0.5, 0.5))
def pot(x, z, k, co):
    q = [C(0.13 * k, 0.24 * k, 0, 0, 0, co, top=0.17 * k, n=18)]
    for i in range(16):
        a = i * 2.4; j = (i + 0.5) / 16; q.append(S(0.05 * k, 0.20 * k, 0.025 * k, 0.16 * k * j * math.cos(a), (0.26 + 0.30 * (1 - j)) * k, 0.16 * k * j * math.sin(a), LEAF[i % 4], n=7, e=[40 * math.sin(a) * j, 0, -58 * math.cos(a) * j]))
    put(q, at=(x, z), block=[0.36 * k, 0.36 * k])
pot(0.92, BACK + 0.34, 1.25, BLUSH); pot(3.86, BACK + 0.36, 1.35, SAGE)

taps += [
    {"id": "next", "label": "Next patient", "icon": "x-cl-next", "at": [CX + 0.1, 0.2, CZ], "box": [1.9, 0.75, 0.74], "stand": [CX - 1.05, CZ + 0.95], "face": 60, "act": "next"},
    {"id": "out", "label": "Hospital", "icon": "x-cl-heart", "at": [W / 2 - 0.1, 0, DZ], "box": [1.1, 2.2, 0.4], "ry": -90, "stand": [W / 2 - 0.85, DZ], "face": 90, "act": "out"},
    {"id": "tall", "label": "Giraffe", "at": [GX, 0, BACK + 0.14], "box": [0.8, 2.1, 0.3], "stand": [GX, BACK + 0.85], "face": 180, "act": "tall"},
    {"id": "nook", "label": "Read", "at": [NX, 0.05, NZ], "box": [NW, 0.8, 0.74], "stand": [NX - 0.6, NZ + 0.72], "face": 180, "act": "nook"},
    {"id": "tube", "label": "Bubbles", "at": [BX, 0, BZ], "box": [0.5, 1.95, 0.5], "stand": [BX - 0.62, BZ + 0.1], "face": 90, "act": "tube"},
    {"id": "build", "label": "Build", "at": [PX, 0.05, PZ], "box": [0.8, 0.9, 0.8], "stand": [PX + 0.25, PZ - 0.85], "face": 0, "act": "build"},
    {"id": "toys", "label": "Train", "at": [-W / 2 + 0.24, 0, -0.85], "box": [0.42, 1.0, 1.7], "stand": [-3.45, -0.85], "face": 270, "act": "toys"},
    {"id": "owl", "label": "Owl", "at": [TX + 0.40, 2.30, TZ + 0.06], "box": [0.3, 0.34, 0.3], "stand": [CX - 1.6, CZ + 0.3], "face": 180, "act": "owl"},
    {"id": "mobile", "label": "Birds", "at": [1.15, 2.35, -0.15], "box": [0.9, 0.6, 0.9], "stand": [1.15, 0.2], "face": 0, "act": "mobile"},
]
lamps += [{"at": [CX + 0.3, 2.2, CZ + 0.7], "col": "#8f836f", "r": 4.0, "always": True}, {"at": [NX, 1.9, NZ + 0.7], "col": "#fff0cf", "r": 2.8, "always": True}, {"at": [BX - 0.2, 1.1, BZ + 0.2], "col": "#bfe6ee", "r": 1.9, "always": True}, {"at": [-3.0, 2.3, 0.4], "col": "#ffdcb8", "r": 3.2}]

PLACE = {"id": "kidsclinic", "name": "Kids' doctor", "icon": "x-cl-kid", "kind": "room", "area": [-W / 2 + 0.1, BACK + 0.3, W / 2 - 0.1, D_ / 2 - 0.35],
         "room": {"w": W, "d": D_, "h": H_, "wall": "#eef3ea", "wall2": "#e3ead9", "wallPat": "plain", "floor": "#ecd0a8", "floor2": "#dcb98c", "floorPat": "planks", "trim": CREAM},
         "view": {"tall": 4.3, "wide": 3.9, "y": 1.45}, "arrive": {"start": {"at": [2.9, 1.05], "face": -90}, "couch": {"at": [-1.6, -0.3], "face": 40}},
         "props": props, "taps": taps, "lamps": lamps}

if __name__ == "__main__":
    save(os.path.join(os.path.dirname(__file__), "..", "src", "data", "places", "kidsclinic.json"), PLACE)
