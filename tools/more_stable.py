"""The stable of the countryside: a light wooden barn. Three stalls under a hay loft on the left, the place to brush a horse in front of the tack wall in the middle, riding clothes and the big door to the trail on the right.
Run: python3 tools/more_stable.py"""
import math, os, random
from townkit import *

r = random.Random(4)
CREAM, SHIP, SAGE, SAGED, OAK, OAKD, IRON, BRASS, HAY, HAYL, HAYD, LEA, LEAL = "#fff6ea", "#f4e8d6", "#8fb09a", "#7d9f89", "#a97450", "#8a5a3e", "#4a4150", "#e4bd6c", "#ecc570", "#f6d995", "#d3a552", "#8a4f30", "#b9794a"
W, D_, H_ = 14.6, 7.6, 4.7
BACK = -D_ / 2
STALLS = (-5.75, -3.35, -0.95)
FRONT = -1.4  # where the stall doors are
props, taps, lamps = [], [], []
def put(parts, **k): props.append(prop(parts, **k))
def quiet(parts, **k): props.append(prop(parts, block=False, shadow=False, **k))


def lantern(x, y, z, k=1.0):
    return move([C(0.085, 0.03, 0, 0, 0, IRON, n=10), C(0.066, 0.17, 0, 0.03, 0, "#fff0c0", n=10, g="glow"), C(0.10, 0.05, 0, 0.2, 0, IRON, top=0.03, n=10), *[B(0.012, 0.18, 0.012, s * 0.07, 0.02, 0.0, IRON) for s in (-1, 1)], O(0.05, 0.009, 0, 0.29, 0, IRON, n=10), H(0.62, 0, 0.11, 0.08)], x, y, z, k)


def bale(x, y, z, ry=0, k=1.0):
    p = [B(0.92, 0.42, 0.5, 0, 0, 0, HAY, r=0.06), B(0.03, 0.434, 0.514, -0.22, -0.007, 0, "#c98a58"), B(0.03, 0.434, 0.514, 0.22, -0.007, 0, "#c98a58")]
    p += [B(0.12, 0.012, 0.016, r.uniform(-0.4, 0.4), r.uniform(0.05, 0.36), 0.253, (HAYL, HAYD)[i % 2], e=[0, 0, r.uniform(-50, 50)]) for i in range(9)]
    p += [B(0.14, 0.012, 0.014, r.uniform(-0.4, 0.4), 0.42, r.uniform(-0.2, 0.2), (HAYL, HAYD)[i % 2], e=[0, r.uniform(0, 180), 0]) for i in range(6)]
    return move(p, x, y, z, k, ry)


# ---------- the stalls ----------
def stall(x):
    w = 2.4
    p = [B(w - 0.1, 0.05, FRONT - BACK, x, 0, (BACK + FRONT) / 2, HAY, r=0)]
    p += [B(r.uniform(0.2, 0.34), 0.02, 0.022, x + r.uniform(-1, 1), 0.05, r.uniform(BACK + 0.3, FRONT - 0.15), (HAYL, HAYD, "#fbe6b0")[i % 3], e=[0, r.uniform(0, 180), 0]) for i in range(34)]
    # the half door: boards in a pale frame, a cross, and a brass plate
    y = 0.06
    p += [B(w - 0.24, 0.72, 0.06, x, y, FRONT, SAGE), *[B(0.014, 0.70, 0.066, x - w / 2 + 0.12 + (i + 1) * (w - 0.24) / 9, y, FRONT, SAGED) for i in range(8)]]
    p += [B(w - 0.2, 0.12, 0.10, x, y + 0.68, FRONT, CREAM, r=0.03), B(w - 0.2, 0.10, 0.09, x, y, FRONT, CREAM, r=0.02), *[B(0.10, 0.78, 0.09, x + s * (w / 2 - 0.16), y, FRONT, CREAM, r=0.02) for s in (-1, 1)]]
    p += [T(0.035, [[x + s * (w / 2 - 0.2), y + 0.12, FRONT + 0.045], [x - s * (w / 2 - 0.2), y + 0.66, FRONT + 0.045]], CREAM, n=4) for s in (-1, 1)]
    p += [B(0.46, 0.17, 0.03, x, y + 0.30, FRONT + 0.075, BRASS, r=0.03, f="metal"), B(0.38, 0.03, 0.03, x, y + 0.37, FRONT + 0.082, OAKD), B(0.05, 0.16, 0.05, x + w / 2 - 0.3, y + 0.48, FRONT + 0.07, IRON, r=0.015)]
    # the arch above
    a = [[x - (w / 2 - 0.1) + (w - 0.2) * i / 12, 2.42 + 0.34 * math.sin(math.pi * i / 12) ** 0.8, FRONT] for i in range(13)]
    p += [T(0.045, a, CREAM, n=5)]
    return p


for i, x in enumerate(STALLS):
    quiet(stall(x), id=f"stall{i}")
fence = []
for x in (STALLS[0] - 1.2, STALLS[0] + 1.2, STALLS[1] + 1.2, STALLS[2] + 1.2):
    fence += [B(0.17, 3.05, 0.17, x, 0, FRONT, OAK, r=0.02, f="woodx"), B(0.24, 0.1, 0.24, x, 0, FRONT, OAKD, r=0.02), B(0.24, 0.08, 0.24, x, 2.96, FRONT, OAKD, r=0.02)]
    fence += [B(0.10, 1.42, FRONT - BACK, x, 0, (BACK + FRONT) / 2, "#c9976c", f="woodx"), B(0.13, 0.08, FRONT - BACK, x, 1.42, (BACK + FRONT) / 2, OAKD, r=0.02)] + [C(0.014, 0.5, x, 1.5, FRONT - 0.3 - j * 0.3, IRON, n=6) for j in range(7)] + [B(0.05, 0.04, 2.1, x, 2.0, (BACK + FRONT) / 2, IRON)]
    fence += lantern(x, 2.36, FRONT + 0.17)
quiet(fence)
props.append(prop([B(0.1, 0.1, 0.1, 0, -0.4, 0, "soil")], at=(-3.35, (BACK + FRONT) / 2), block=[7.4, FRONT - BACK + 0.35], shadow=False))
# ---------- the hay loft over them ----------
loft = [B(7.5, 0.14, 2.6, -3.35, 3.04, BACK + 1.3, "#c9976c", f="woodx"), B(7.5, 0.2, 0.14, -3.35, 3.0, FRONT + 0.02, OAKD, r=0.02, f="woodx")]
loft += [B(0.07, 0.62, 0.07, -7.0 + j * 0.9, 3.2, FRONT, OAK) for j in range(9)] + [B(7.4, 0.08, 0.09, -3.35, 3.78, FRONT, OAK, r=0.02), B(7.4, 0.05, 0.05, -3.35, 3.48, FRONT, OAK)]
loft += bale(-6.4, 3.18, -2.3, 4) + bale(-5.4, 3.18, -2.5, -8) + bale(-5.9, 3.6, -2.4, 12) + bale(-3.7, 3.18, -2.4, 0) + bale(-1.6, 3.18, -2.4, 6) + bale(-0.7, 3.18, -2.6, -10) + bale(-1.1, 3.6, -2.5, -4)
for x, n in ((-6.9, 3), (-2.7, 5), (-4.6, 4)):
    loft += [B(0.34, 0.016, 0.02, x + r.uniform(-0.5, 0.5), 3.06 - r.uniform(0, 0.16), FRONT + 0.1, (HAYL, HAY)[j % 2], e=[0, 0, r.uniform(-70, 70)]) for j in range(n)]
quiet(loft)
# ---------- hay to sit on, a ladder and the cat's cushion ----------
put(bale(0, 0, 0, 3) + bale(0.06, 0.42, -0.02, -6) + bale(0.02, 0, 0.56, 8), at=(0.95, -3.1), id="hay")
ladder = [B(0.07, 3.5, 0.06, s * 0.24, 0, 0, OAK, f="woodx") for s in (-1, 1)] + [B(0.5, 0.05, 0.05, 0, 0.32 + j * 0.34, 0, OAKD) for j in range(9)]
quiet([{**q, "e": [-9, 0, 0]} if False else q for q in ladder], at=(0.42, -1.62))

# ---------- the tack wall ----------
def saddle(x, y, z, c, pad, western=False):
    k = [B(0.09, 0.07, 0.42, x, y - 0.2, z - 0.2, OAKD), S(0.27, 0.17, 0.20, x, y - 0.21, z + 0.02, pad, n=14), S(0.235, 0.15, 0.185, x, y - 0.15, z + 0.03, c, n=14, f="gloss"), S(0.20, 0.07, 0.10, x, y + 0.03, z - 0.08, c, n=12, f="gloss")]
    k += [B(0.17, 0.36, 0.05, x + s * 0.17, y - 0.44, z + 0.10, c, r=0.05, e=[0, 0, s * 10]) for s in (-1, 1)] + [O(0.05, 0.010, x + s * 0.21, y - 0.56, z + 0.14, "#d8dae4", n=12) for s in (-1, 1)] + [B(0.035, 0.26, 0.014, x + s * 0.205, y - 0.53, z + 0.15, c, r=0.004, e=[0, 0, s * 5]) for s in (-1, 1)]
    if western:
        k += [C(0.022, 0.09, x, y + 0.03, z + 0.17, "#f0d8b4", n=8), S(0.035, 0.02, 0.035, x, y + 0.11, z + 0.17, "#f0d8b4", n=8)]
    return k


def bridle(x, y, z, c, brow):
    return [C(0.05, 0.06, x, y, z, OAKD, n=10, e=[90, 0, 0]), T(0.014, loop(lambda a: [x + 0.13 * math.sin(a), y - 0.28 + 0.29 * math.cos(a), z + 0.04], 16), c, closed=True, n=4), T(0.012, [[x - 0.115, y - 0.14, z + 0.05], [x, y - 0.17, z + 0.07], [x + 0.115, y - 0.14, z + 0.05]], brow, n=4), T(0.012, [[x - 0.12, y - 0.42, z + 0.05], [x, y - 0.45, z + 0.07], [x + 0.12, y - 0.42, z + 0.05]], c, n=4), *[O(0.032, 0.008, x + s * 0.11, y - 0.5, z + 0.05, "#d8dae4", n=10) for s in (-1, 1)], T(0.010, [[x + 0.10, y - 0.52, z + 0.04], [x + 0.16, y - 0.8, z + 0.05], [x, y - 0.96, z + 0.05], [x - 0.16, y - 0.8, z + 0.05], [x - 0.10, y - 0.52, z + 0.04]], c, n=4)]


def rosette(x, y, z, c, k=1.0):
    return move([C(0.12, 0.02, 0, 0, 0, c, n=14, e=[90, 0, 0]), C(0.085, 0.03, 0, 0, 0.004, CREAM, n=14, e=[90, 0, 0]), C(0.05, 0.04, 0, 0, 0.006, BRASS, n=12, e=[90, 0, 0]), B(0.05, 0.22, 0.012, -0.035, -0.28, 0, c, e=[0, 0, -10]), B(0.05, 0.22, 0.012, 0.035, -0.28, 0, c, e=[0, 0, 10])], x, y, z, k)


Z = BACK + 0.06
tack = [B(4.0, 1.62, 0.05, 3.5, 1.16, Z, SAGE, r=0.02), *[B(0.014, 1.58, 0.054, 1.5 + (i + 1) * 4.0 / 13, 1.18, Z, SAGED) for i in range(12)], B(4.1, 0.09, 0.09, 3.5, 2.76, Z, CREAM, r=0.02), B(4.1, 0.09, 0.09, 3.5, 1.1, Z, CREAM, r=0.02), *[B(0.09, 1.7, 0.09, 3.5 + s * 2.0, 1.1, Z, CREAM, r=0.02) for s in (-1, 1)]]
tack += saddle(1.95, 2.35, Z + 0.24, LEA, "#fff6ec") + saddle(2.65, 2.35, Z + 0.24, LEAL, "#dfe8d2", True) + saddle(1.95, 1.6, Z + 0.24, "#3a3038", "#5a6f9e") + saddle(2.65, 1.6, Z + 0.24, LEA, "#b9657c")
tack += bridle(3.35, 2.58, Z + 0.05, LEA, CREAM) + bridle(3.75, 2.58, Z + 0.05, "#3a3038", BRASS) + bridle(4.15, 2.58, Z + 0.05, LEAL, "#7fa58c")
tack += rosette(4.62, 2.52, Z + 0.06, "#d9566f") + rosette(4.98, 2.58, Z + 0.06, "#5a7fb8", 0.9) + rosette(5.28, 2.48, Z + 0.06, BRASS)
tack += [B(1.0, 0.05, 0.24, 4.95, 1.72, Z + 0.12, OAK, r=0.01), *[B(0.05, 0.12, 0.18, 4.95 + s * 0.4, 1.6, Z + 0.1, OAKD) for s in (-1, 1)]]
for i, (c, h) in enumerate((("#e9a6b4", 0.10), (BRASS, 0.13), ("#7fa58c", 0.10), ("#5a7fb8", 0.12))):
    x = 4.6 + i * 0.22
    tack += [C(0.06, h, x, 1.77, Z + 0.13, c, n=12), C(0.062, 0.03, x, 1.77 + h, Z + 0.13, CREAM, n=12)]
tack += [B(0.2, 0.05, 0.09, 4.62, 1.27, Z + 0.12, LEAL, r=0.02), B(0.19, 0.05, 0.08, 4.62, 1.22, Z + 0.12, HAYL), B(0.2, 0.05, 0.09, 4.92, 1.27, Z + 0.12, "#d98a94", r=0.02), B(0.19, 0.05, 0.08, 4.92, 1.22, Z + 0.12, CREAM), B(0.2, 0.05, 0.09, 5.22, 1.27, Z + 0.12, "#7fa58c", r=0.02), B(0.19, 0.05, 0.08, 5.22, 1.22, Z + 0.12, "#6b4a3a"), B(1.0, 0.05, 0.22, 4.92, 1.17, Z + 0.1, OAK)]
quiet(tack, id="tack")
# the horseshoe over it
shoe = [T(0.05, [[0.19 * math.sin(a), 0.21 * math.cos(a), 0] for a in [math.radians(-140 + j * 280 / 14) + math.pi for j in range(15)]], "#c9ccd8", n=5, f="metal"), *[S(0.012, 0.012, 0.01, 0.19 * math.sin(a), 0.21 * math.cos(a), 0.045, IRON, n=5) for a in [math.radians(180 - 100 + j * 40) for j in range(6)]]]
quiet(shoe, at=(3.5, Z + 0.05), y=3.22, id="shoe")
# a chest for the things under the wall
chest = [B(1.1, 0.42, 0.46, 0, 0, 0, OAK, r=0.03, f="woodx"), B(1.14, 0.1, 0.5, 0, 0.42, 0, OAKD, r=0.03), *[B(0.07, 0.44, 0.48, s * 0.42, 0, 0, OAKD) for s in (-1, 1)], B(0.12, 0.12, 0.03, 0, 0.32, 0.25, BRASS, r=0.02, f="metal"), *[C(0.085, 0.16, -0.32 + j * 0.24, 0.52, -0.05, ("#e9a6b4", "#8fb8d6")[j % 2], n=12) for j in range(2)], B(0.36, 0.09, 0.26, 0.32, 0.52, 0, "#fff6ec", r=0.04), B(0.34, 0.07, 0.25, 0.32, 0.61, 0, "#e9a6b4", r=0.03)]
put(chest, at=(2.0, -3.35))
bucket = [C(0.17, 0.3, 0, 0, 0, "#7fb0c8", top=0.2, n=14, f="metal"), O(0.2, 0.014, 0, 0.3, 0, "#d8dae4", n=16, e=[90, 0, 0]), C(0.18, 0.02, 0, 0.26, 0, "#bfe6f5", n=14), S(0.06, 0.05, 0.06, 0.05, 0.27, 0.03, "#ffffff", n=8), S(0.045, 0.04, 0.045, -0.06, 0.27, 0.04, "#ffffff", n=8), T(0.012, [[-0.2, 0.3, 0], [-0.14, 0.42, 0], [0, 0.47, 0], [0.14, 0.42, 0], [0.2, 0.3, 0]], "#d8dae4", n=4)]
put(bucket, at=(4.75, -1.65)); put(move(bucket, 0, 0, 0, 0.9), at=(1.45, -1.8))
crate = [B(0.62, 0.3, 0.42, 0, 0, 0, LEAL, r=0.01, f="woodx"), *[B(0.66, 0.07, 0.46, 0, 0.03 + j * 0.13, 0, OAK, r=0.01) for j in range(2)], *[S(0.075, 0.07, 0.075, -0.2 + 0.13 * (j % 4), 0.27, -0.1 + 0.12 * (j // 4), ("#e05a50", "#e88a4a", "#c9d36a")[j % 3], n=9) for j in range(8)], *[K(0.035, 0.26, 0.16 + 0.05 * (j % 3), 0.3, -0.1 + 0.07 * j, "#f0914a", n=7, e=[70, 40 * j, 0]) for j in range(3)]]
put(crate, at=(3.35, -3.35), id="snacks")

# ---------- riding clothes ----------
wear = [C(0.022, 1.75, -0.62, 0, 0, BRASS, n=8), C(0.022, 1.75, 0.62, 0, 0, BRASS, n=8), T(0.022, [[-0.62, 1.75, 0], [0.62, 1.75, 0]], BRASS, n=5), *[B(0.05, 0.05, 0.5, s * 0.62, 0, 0, BRASS, r=0.02) for s in (-1, 1)], B(1.3, 0.05, 0.44, 0, 0.16, 0, OAK, r=0.02, f="woodx")]
for i, (c, h, col) in enumerate((("#2f3f63", 0.72, "#fff6ec"), ("#a8693c", 0.62, "#d9a06a"), ("#f3e6d2", 0.66, "#d9566f"), ("#7d2f45", 0.7, BRASS), ("#7fa58c", 0.6, CREAM))):
    x = -0.44 + i * 0.22
    wear += [T(0.008, [[x, 1.75, 0], [x, 1.68, 0]], IRON, n=3), B(0.11, h, 0.38, x, 1.66 - h, 0, c, r=0.045), B(0.09, h * 0.8, 0.10, x, 1.64 - h * 0.8, 0.2, c, r=0.04), B(0.115, 0.05, 0.22, x, 1.60, 0.06, col, r=0.02)]
for i, c in enumerate(("#5a3524", "#2e2630")):
    for s in (-1, 1):
        wear += [C(0.062, 0.40, -0.36 + i * 0.42 + s * 0.075, 0.21, 0, c, top=0.07, n=10, f="gloss"), S(0.058, 0.045, 0.12, -0.36 + i * 0.42 + s * 0.075, 0.20, 0.07, c, n=10)]
wear += [S(0.13, 0.12, 0.15, 0.42, 0.2, 0.02, "#2c2a3a", n=14), O(0.12, 0.012, 0.42, 0.25, 0.03, BRASS, n=14, e=[90, 0, 0])]
put(wear, at=(6.35, -3.1), id="wear")
mirror = [B(0.72, 1.7, 0.05, 0, 0.72, 0, OAK, r=0.05, f="woodx"), B(0.58, 1.54, 0.03, 0, 0.8, 0.025, "#d4ecf2", g="pane", r=0.03), B(0.06, 1.3, 0.006, -0.12, 0.92, 0.045, "#f4fcff", e=[0, 0, -8])]
quiet(move(mirror, 0, 0, 0, 1, -90), at=(7.22, -2.0))
quiet([C(0.86, 0.012, 0, 0, 0, "#c8707f", n=28), C(0.76, 0.016, 0, 0, 0, "#f2ddc4", n=28), C(0.58, 0.02, 0, 0, 0, "#d98a94", n=28), C(0.4, 0.024, 0, 0, 0, "#f2ddc4", n=28)], at=(6.1, -1.9))

# ---------- where a horse is brushed ----------
mat = [B(3.5, 0.02, 1.9, 0, 0, 0, "#8d7f86", r=0), B(3.36, 0.026, 1.76, 0, 0, 0, "#a3949a")] + [B(3.3, 0.03, 0.018, 0, 0, -0.78 + j * 0.26, "#93858c") for j in range(7)]
quiet(mat, at=(3.45, -0.55))
for x in (1.62, 5.3):
    put([B(0.15, 2.5, 0.15, 0, 0, 0, OAK, r=0.02, f="woodx"), B(0.22, 0.12, 0.22, 0, 0, 0, OAKD, r=0.02), B(0.2, 0.08, 0.2, 0, 2.5, 0, OAKD, r=0.02), O(0.045, 0.012, 0, 1.4, 0.09, BRASS, n=10), *lantern(0, 2.12, 0.16, 0.9)], at=(x, -1.62))
quiet([B(3.7, 0.12, 0.12, 0, 0, 0, OAK, r=0.02, f="woodx"), *bulbs((-1.75, -0.02, 0.08), (1.75, -0.02, 0.08), 0.26, 11)], at=(3.46, -1.62), y=2.56)

# ---------- beams, windows and the doors ----------
beams = [B(W, 0.24, 0.2, 0, H_ - 0.36, BACK + 0.12, OAK, f="woodx")] + [B(0.2, 0.26, 1.5, x, H_ - 0.62, BACK + 0.8, OAK, f="woodx") for x in (-7.1, -2.2, 0.55, 3.5, 6.6)] + [B(0.13, 1.0, 0.13, x, H_ - 1.42, BACK + 0.42, OAKD, e=[42, 0, 0]) for x in (0.55, 3.5, 6.6)]
quiet(beams)
def window(x, y, w=0.95, h=0.95):
    return [B(w + 0.2, h + 0.2, 0.08, x, y - 0.1, Z, CREAM, r=0.02), B(w, h, 0.05, x, y, Z + 0.03, "#cdeaf5", g="pane"), S(0.36, 0.16, 0.02, x - 0.1, y - 0.02, Z + 0.05, "#a9cf8e", n=10), S(0.4, 0.13, 0.02, x + 0.22, y - 0.05, Z + 0.055, "#8fbf7f", n=10), B(0.05, h, 0.06, x, y, Z + 0.05, CREAM), B(w, 0.05, 0.06, x, y + h / 2, Z + 0.05, CREAM), B(w + 0.3, 0.06, 0.2, x, y - 0.15, Z + 0.06, OAK, r=0.01), *[S(0.10, 0.10, 0.09, x - w / 2 + 0.06 + j * 0.17, y - 0.08, Z + 0.13, "#7fae7a", n=8) for j in range(6)], *[S(0.05, 0.05, 0.045, x - w / 2 + 0.05 + j * 0.13, y + 0.03 + 0.05 * (j % 2), Z + 0.18, ("#ff9ab8", "#fff4f0", "#ffd36b")[j % 3], n=7) for j in range(8)]]
quiet(window(6.35, 2.35, 1.05, 1.15) + window(1.0, 1.9, 0.75, 0.95))
# back to the countryside, on the left
door = [B(1.5, 2.5, 0.12, 0, 0, 0.05, CREAM), B(1.24, 2.32, 0.1, 0, 0, 0.09, SAGE), *[B(0.02, 2.3, 0.105, -0.62 + (i + 1) * 0.207, 0, 0.09, SAGED) for i in range(5)], B(1.24, 0.09, 0.05, 0, 1.12, 0.15, CREAM), T(0.04, [[-0.58, 0.1, 0.15], [0.58, 1.1, 0.15]], CREAM, n=4), T(0.04, [[0.58, 0.1, 0.15], [-0.58, 1.1, 0.15]], CREAM, n=4), B(0.86, 0.74, 0.05, 0, 1.38, 0.13, "#ffe9b8", g="pane"), B(0.05, 0.74, 0.06, 0, 1.38, 0.15, CREAM), B(0.05, 0.3, 0.05, 0.5, 0.95, 0.18, IRON, r=0.02)]
quiet(move(door, 0, 0, 0, 1, 90), at=(-7.27, 1.7))
board = [B(1.5, 1.16, 0.05, 0, 0, 0, OAKD, r=0.02), B(1.38, 1.04, 0.05, 0, 0.06, 0.01, "#d9b48a")] + [q for i, (c, m) in enumerate((("#a3592f", "#2a1a1a"), ("#e4b063", "#fdf3dd"), ("#aeb0bd", "#eceaf0"), ("#38323a", "#1f1b22"))) for x, y in ((-0.45 + (i % 2) * 0.66, 0.6 - (i // 2) * 0.48),) for q in (B(0.42, 0.42, 0.02, x, y, 0.035, CREAM, e=[0, 0, (-4, 3, 5, -3)[i]]), B(0.34, 0.27, 0.02, x, y + 0.12, 0.045, ("#bfe0ea", "#d6e8c0", "#f3d3c0", "#cfe3d6")[i]), S(0.055, 0.10, 0.02, x + 0.03, y + 0.13, 0.055, c, n=9, e=[0, 0, 24]), S(0.075, 0.045, 0.024, x - 0.045, y + 0.25, 0.058, c, n=9, e=[0, 0, 26]), S(0.03, 0.09, 0.02, x + 0.07, y + 0.16, 0.052, m, n=7, e=[0, 0, 22]))] + rosette(0.58, 0.88, 0.05, "#d9566f", 0.8)
quiet(move(board, 0, 0, 0, 1, 90), at=(-7.26, 0.05), y=1.05)
# the big door to the trail, wide open: meadows, a path and hills behind it
gate = [B(2.7, 2.95, 0.10, 0, 0, 0.02, CREAM), B(2.4, 2.75, 0.06, 0, 0, 0.06, "#bfe4f2", g="pane"), S(1.0, 0.42, 0.02, -0.5, 0.62, 0.10, "#a9cf9a", n=16, g="pane"), S(0.9, 0.34, 0.02, 0.55, 0.68, 0.105, "#8fc08a", n=16, g="pane"), B(2.4, 0.86, 0.04, 0, 0, 0.10, "#a5d07a", g="pane"), F("tri", 0.95, 0.84, 0.02, 0.05, 0.42, 0.13, "#efd6a4", n=1, e=[0, 0, 180], g="pane"), S(0.3, 0.14, 0.02, 0.6, 2.2, 0.1, "#ffffff", n=10, g="pane"), S(0.22, 0.10, 0.02, 0.35, 2.17, 0.1, "#ffffff", n=10, g="pane"), *[q for x, y in ((-0.82, 0.62), (0.9, 0.7), (-0.5, 0.66)) for q in (B(0.035, 0.3, 0.02, x, y, 0.12, "#a98668", g="pane"), S(0.15, 0.2, 0.02, x, y + 0.22, 0.125, "#6fa868", n=9, g="pane"))], *[S(0.025, 0.025, 0.01, -1.05 + j * 0.14, 0.12 + 0.12 * (j * 7 % 5), 0.15, ("#ff8fb0", "#ffffff", "#ffd95e")[j % 3], n=5, g="pane") for j in range(16)]]
for s in (-1, 1):
    leaf = [B(1.2, 2.7, 0.08, 0, 0, 0, SAGE), B(1.2, 0.1, 0.05, 0, 0, 0.05, CREAM), B(1.2, 0.1, 0.05, 0, 2.6, 0.05, CREAM), B(1.2, 0.1, 0.05, 0, 1.3, 0.05, CREAM), *[B(0.1, 2.7, 0.05, t * 0.55, 0, 0.05, CREAM) for t in (-1, 1)], T(0.04, [[-0.5, 0.1, 0.06], [0.5, 1.3, 0.06]], CREAM, n=4), T(0.04, [[0.5, 0.1, 0.06], [-0.5, 1.3, 0.06]], CREAM, n=4), T(0.04, [[-0.5, 1.4, 0.06], [0.5, 2.6, 0.06]], CREAM, n=4), T(0.04, [[0.5, 1.4, 0.06], [-0.5, 2.6, 0.06]], CREAM, n=4)]
    gate += move(leaf, s * 1.42, 0, 0.34, 1, s * -58)
gate += [B(3.1, 0.12, 0.12, 0, 2.98, 0.1, IRON, r=0.02), *lantern(0, 2.72, 0.24)]
quiet(move(gate, 0, 0, 0, 1, -90), at=(7.27, 0.55))
quiet([B(0.14, 0.012, 0.018, r.uniform(-0.8, 0.8), 0.003, r.uniform(-0.5, 0.5), (HAYL, HAYD, HAY)[i % 3], e=[0, r.uniform(0, 180), 0]) for i in range(22)], many=[[-5.4, -0.7], [-2.4, -0.8, 40], [0.7, -1.7, 90], [1.0, 0.9, 20], [4.2, 0.9, 120]])
# front corners: milk cans with meadow flowers, a wheelbarrow
can = [C(0.17, 0.4, 0, 0, 0, "#e9e4ea", n=14, f="metal"), C(0.17, 0.12, 0, 0.4, 0, "#dcd6e0", top=0.10, n=14, f="metal"), C(0.12, 0.05, 0, 0.52, 0, "#e9e4ea", n=14)] + [q for i in range(9) for a in (i * 2.4,) for h in (0.24 + 0.06 * (i % 3),) for q in (C(0.008, h, 0.05 * math.sin(a), 0.56, 0.05 * math.cos(a), "leaf", n=3, g="sway", e=[14 * math.cos(a), 0, -14 * math.sin(a)]), S(0.06, 0.055, 0.06, 0.12 * math.sin(a), 0.54 + h, 0.12 * math.cos(a), ("#ff9ab8", "#fff4f0", "#ffd36b", "#c9b2ea")[i % 4], n=8, g="sway"))]
put(can, at=(5.75, -0.9)); put(move(can, 0, 0, 0, 0.9), at=(-6.8, 2.95))

taps += [
    {"id": "horse", "label": "Horse", "icon": "h-horse", "at": [3.45, 0, -0.5], "box": [2.5, 1.95, 0.9], "stand": [3.0, 0.95], "face": 200, "act": "horse"},
    {"id": "new", "label": "New horse", "icon": "h-board", "at": [-7.15, 0.9, 0.05], "box": [1.5, 1.4, 0.4], "ry": 90, "stand": [-6.2, 0.05], "face": 270, "act": "new"},
    {"id": "wear", "label": "Riding clothes", "icon": "h-helmet", "at": [6.35, 0, -3.1], "box": [1.4, 1.9, 0.6], "stand": [6.2, -2.0], "act": "wear"},
    {"id": "out", "label": "Countryside", "icon": "barn", "at": [-7.2, 0, 1.7], "box": [1.4, 2.4, 0.4], "ry": 90, "stand": [-6.3, 1.7], "face": 270, "act": "go:country.stable"},
    {"id": "trail", "label": "Trail", "icon": "h-trail", "at": [7.2, 0, 0.55], "box": [2.3, 2.7, 0.4], "ry": -90, "stand": [6.2, 0.55], "face": 90, "act": "trail"},
    {"id": "hay", "label": "Hay", "at": [0.95, 0, -2.9], "box": [1.0, 0.9, 0.9], "stand": [0.95, -1.85], "act": "hay"},
    {"id": "shoe", "label": "Horseshoe", "at": [3.5, 2.95, -3.7], "box": [0.6, 0.6, 0.3], "stand": [5.0, -1.2], "act": "shoe"},
    {"id": "snacks", "label": "Snacks", "at": [3.35, 0, -3.3], "box": [0.8, 0.6, 0.6], "stand": [5.0, -1.4], "act": "snacks"},
]
lamps += [{"at": [3.4, 2.7, 0.2], "col": "#ffdcae", "r": 4.6, "always": True}, {"at": [-5.7, 2.4, -0.7], "col": "#ffcf98", "r": 3.4}, {"at": [-2.2, 2.4, -0.7], "col": "#ffcf98", "r": 3.4}, {"at": [6.2, 2.4, -1.4], "col": "#ffe4c4", "r": 3.4}, {"at": [0.6, 2.6, 1.6], "col": "#ffdcae", "r": 3.6}]

PLACE = {"id": "stable", "name": "Stable", "icon": "h-horse", "kind": "room", "area": [-6.9, -3.4, 6.95, 3.3],
         "room": {"w": W, "d": D_, "h": H_, "wall": SHIP, "wall2": "#dcc8a8", "wallPat": "shiplap", "floor": "#dcb58a", "floor2": "#c1946a", "floorPat": "herringbone", "trim": OAK},
         "view": {"tall": 5.0, "wide": 4.8, "y": 1.5}, "arrive": {"start": {"at": [-5.9, 1.7], "face": 90}, "trail": {"at": [5.6, 0.7], "face": -90}, "horse": {"at": [2.9, 1.1]}},
         "props": props, "taps": taps, "lamps": lamps}

if __name__ == "__main__":
    save(os.path.join(os.path.dirname(__file__), "..", "src", "data", "places", "stable.json"), PLACE)
