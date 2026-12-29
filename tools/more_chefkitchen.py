"""The kitchen of the restaurant on the lake, where she is the head chef: a long marble pass with copper lamps and a view into the dining room, an emerald range under a copper hood, a wall of herbs over spice drawers, a glowing pantry, a pink pastry corner, a trainee's bench and a small office with her menu on the wall.
Run: python3 tools/more_chefkitchen.py"""
import math, random
import townkit
from townkit import *

townkit.BASIC += ("x-ch-ticket", "x-ch-plate", "x-ch-menu", "x-ch-hat", "x-ch-comet", "x-ch-spoon", "x-ch-teach")  # in src/ui/art/x-chef.ts
r = random.Random(5)
EM, EMD, EML, TILE, WAL, WALL2, WALD, BRASS, BRASSD, COP, COPD, MAR, MARP, CREAM, IVORY, STEEL, INK, LEAF, LEAFD, LEAFL, GLOW = "#1f5148", "#153c36", "#2f6a5e", "#235a50", "#7a4d36", "#8f5f43", "#573424", "#e0b45c", "#b98a3c", "#d9855a", "#a95a38", "#f6f1ea", "#f6d6d4", "#fffaf0", "#f1e6d4", "#dfe4e6", "#2a2a33", "#6fae62", "#46824a", "#a5cf7c", "#ffdf9e"
W, D_, H_ = 12.4, 6.4, 4.7
BK = -D_ / 2
props, taps, lamps = [], [], []
def put(parts, **k): props.append(prop(parts, **k))
def R_(a, l, x, y, z, c="#e0b45c", n=8): return C(a, l, x, y - l / 2, z, c, n=n, e=[0, 0, 90], f="metal")   # a rod from left to right
def quiet(parts, **k): props.append(prop(parts, block=False, shadow=False, **k))


# ---------- the walls: emerald tiles with brass lines, and two openings: the pass and the pantry ----------
PX0, PX1, PY0, PY1 = -1.35, 1.75, 1.0, 2.2       # the pass
QX0, QX1, QY1 = 4.78, 5.98, 2.3                  # the pantry
def wall(x0, x1, y0, y1, c=TILE, f="tile"): return B(x1 - x0, y1 - y0, 0.16, (x0 + x1) / 2, y0, BK - 0.08, c, f=f)
w = [wall(-W / 2, PX0, 0, 2.62), wall(PX0, PX1, 0, PY0), wall(PX0, PX1, PY1, 2.62), wall(PX1, QX0, 0, 2.62), wall(QX0, QX1, QY1, 2.62), wall(QX1, W / 2, 0, 2.62)]
w += [wall(-W / 2, W / 2, 2.62, H_, IVORY, None), B(W, 0.05, 0.05, 0, 2.60, BK + 0.02, BRASS, f="metal"), B(W, 0.16, 0.10, 0, H_ - 0.16, BK + 0.05, CREAM, r=0.03), B(W, 0.04, 0.04, 0, 3.34, BK + 0.02, BRASS, f="metal"), B(W, 0.10, 0.06, 0, 3.38, BK + 0.03, CREAM)] + [B(0.10, H_ - 3.5, 0.05, x, 3.45, BK + 0.03, CREAM) for x in (-5.2, -3.1, -1.3, 0.2, 1.7, 3.5, 5.3)]
for s in (-1, 1):       # the side walls
    X = s * W / 2
    w += [B(0.16, 2.62, D_, X + s * 0.08, 0, 0, TILE, f="tile"), B(0.16, H_ - 2.62, D_, X + s * 0.08, 2.62, 0, IVORY), B(0.05, 0.05, D_, X - s * 0.02, 2.60, 0, BRASS, f="metal"), B(0.10, 0.16, D_, X - s * 0.05, H_ - 0.16, 0, CREAM), B(0.06, 0.14, D_, X - s * 0.03, 0, 0, EMD)]
w += [B(W + 0.32, 0.14, 0.16, 0, H_, BK - 0.08, CREAM), B(W + 0.32, 0.20, 0.1, 0, -0.24, D_ / 2 + 3.2, EMD)]
w += [B(x1 - x0, 0.14, 0.06, (x0 + x1) / 2, 0, BK + 0.03, EMD) for x0, x1 in ((-W / 2, QX0), (QX1, W / 2))]
# copper frame of the pass
w += [B(PX1 - PX0 + 0.20, 0.10, 0.26, (PX0 + PX1) / 2, PY1, BK - 0.02, COP, r=0.03, f="metal")] + [B(0.10, PY1 - PY0 + 0.02, 0.26, x, PY0, BK - 0.02, COP, r=0.03, f="metal") for x in (PX0 - 0.05, PX1 + 0.05)]
quiet(w, at=(0, 0))

# ---------- the pass: a long marble shelf, plates below, copper lamps above ----------
PC = (PX0 + PX1) / 2; PW = PX1 - PX0 + 0.5
p = [B(PW, 0.07, 0.92, 0, 0.95, -0.02, MAR, r=0.02, f="marble"), B(PW, 0.025, 0.03, 0, 0.925, 0.43, BRASS, f="metal"), B(PW - 0.1, 0.10, 0.60, 0, 0, -0.06, EMD), B(PW - 0.06, 0.04, 0.70, 0, 0.10, -0.03, WAL, f="woodx"), B(PW - 0.06, 0.03, 0.68, 0, 0.50, -0.03, WAL, f="woodx"), B(PW - 0.06, 0.05, 0.70, 0, 0.90, -0.03, EM), B(PW - 0.06, 0.86, 0.04, 0, 0.10, -0.36, EMD)]
p += [B(0.05, 0.84, 0.70, x, 0.10, -0.03, EM) for x in (-PW / 2 + 0.05, -0.60, 0.60, PW / 2 - 0.05)]
for i, x in enumerate((-1.36, -0.98, -0.30, 0.10, 0.44, 0.92, 1.32)):    # stacks of plates and bowls
    for y0, n in ((0.14, 9 - i % 4), (0.53, 6 + i % 3)):
        c = ("#ffffff", "#f9e3dd", "#24345c", "#ffffff", "#cfe3da")[(i + int(y0 * 10)) % 5]
        pr = [[0, 0], [0.09, 0]]
        for k in range(0, n, 2): pr += [[0.150, 0.018 * k + 0.010], [0.162, 0.018 * k + 0.026], [0.146, 0.018 * k + 0.032]]
        p += [L(pr + [[0.10, 0.018 * n + 0.004], [0, 0.018 * n + 0.004]], c, seg=14, p=(x, y0, 0.02))]
put(p, at=(PC, -2.78), block=[PW, 0.9])
la = [R_(0.016, 3.0, PC, 2.46, -2.66)] + [C(0.012, H_ - 2.46, PC + x, 2.46, -2.66, BRASS, n=6) for x in (-1.3, 1.3)]
for i in range(5):
    x = PC - 1.2 + i * 0.6
    la += [C(0.007, 0.42, x, 2.04, -2.66, BRASSD, n=6), L([[0.022, 0.13], [0.05, 0.115], [0.115, 0.03], [0.135, 0], [0.128, 0], [0.105, 0.028]], COP, seg=18, p=(x, 1.94, -2.66), f="metal"), C(0.024, 0.035, x, 2.06, -2.66, BRASS, n=10), S(0.05, 0.04, 0.05, x, 1.925, -2.66, GLOW, n=10, g="glow"), H(0.42, x, 1.94, -2.62, "#ffb765", n=14)]
quiet(la, at=(0, 0))
# tickets on a brass rail
tk = [B(1.1, 0.03, 0.03, PC - 0.85, 2.135, -3.05, BRASS, f="metal")] + [B(0.13, 0.19, 0.004, PC - 1.28 + i * 0.17, 1.95, -3.03, ("#fffdf6", "#fff3cf", "#fdeae4")[i % 3], e=[0, 0, (3, -4, 2, -2, 5)[i % 5]]) for i in range(6)]
tk += [S(0.022, 0.022, 0.003, PC - 1.28 + i * 0.17, 2.04, -3.026, ("#e58fa6", "#7fb893", "#e6b54d")[i % 3], n=8) for i in range(6)]
quiet(tk, at=(0, 0))
# on the pass: silver domes and small lamps
def dome(x, z, k=1.0): return move([D(0.16, 0.15, 0.16, 0, 0.012, 0, STEEL, n=22, f="metal"), C(0.175, 0.014, 0, 0, 0, "#ffffff", n=22), S(0.020, 0.024, 0.020, 0, 0.172, 0, BRASS, n=10, f="metal"), C(0.008, 0.02, 0, 0.155, 0, BRASS, n=6)], x=x, z=z, k=k)
quiet(move(dome(0, 0) + dome(0.40, -0.03), x=PC + 0.95, y=1.02, z=-2.82), at=(0, 0))
props.append(prop([C(0.055, 0.014, 0, 0, 0, WALD, n=16), D(0.046, 0.044, 0.046, 0, 0.014, 0, BRASS, n=18, f="metal"), S(0.011, 0.013, 0.011, 0, 0.054, 0, BRASSD, n=8, f="metal")], at=(PC - 0.38, 1.02, -2.52), id="bell", block=False, shadow=False))

# ---------- the emerald range under its copper hood ----------
RX = -2.85
def knob(x, y, z): return [C(0.024, 0.03, x, y, z, BRASS, n=10, e=[90, 0, 0], f="metal")]
s = [B(2.16, 0.10, 0.72, 0, 0, 0, INK), B(2.20, 0.80, 0.78, 0, 0.10, 0, EM, r=0.03, f="gloss"), B(2.26, 0.05, 0.84, 0, 0.90, 0, INK, r=0.015, f="metal"), R_(0.016, 2.16, 0, 0.83, 0.45)]
for x, ww in ((-0.70, 0.66), (0.08, 0.78), (0.80, 0.52)):
    s += [B(ww, 0.50, 0.03, x, 0.17, 0.395, EML, r=0.02, f="gloss"), B(ww - 0.20, 0.22, 0.012, x, 0.27, 0.412, "#ffb35a", r=0.02, g="glow"), O(0.03, 0.006, x, 0.38, 0.424, BRASSD, n=10), R_(0.013, ww - 0.12, x, 0.60, 0.445)]
    s += [B(ww - 0.18, 0.02, 0.016, x, y, 0.413, BRASS, f="metal") for y in (0.255, 0.49)] + [B(0.02, 0.25, 0.016, x + q * (ww - 0.2) / 2, 0.255, 0.413, BRASS, f="metal") for q in (-1, 1)]
for i in range(9): s += knob(-0.92 + i * 0.23, 0.745, 0.40)
for x in (-0.80, -0.27, 0.27, 0.80):
    for z in (-0.19, 0.19): s += [O(0.085, 0.010, x, 0.958, z, "#4b4b57", n=10, e=[90, 0, 0]), O(0.045, 0.008, x, 0.956, z, "#7fb8ff", n=8, e=[90, 0, 0], g="glow")]
def pot(x, y, z, a, h, c=COP, lid=False, inside="#f0b04a"):
    q = [L([[0, 0], [a * 0.92, 0], [a, h * 0.12], [a, h], [a * 1.05, h + 0.006], [a * 0.95, h], [a * 0.93, h * 0.75], [0, h * 0.75]], c, seg=20, p=(x, y, z), f="metal")]
    q += [T(0.007, [[x + sg * a, y + h * 0.75, z - 0.03], [x + sg * (a + 0.035), y + h * 0.80, z - 0.02], [x + sg * (a + 0.035), y + h * 0.80, z + 0.02], [x + sg * a, y + h * 0.75, z + 0.03]], BRASS, n=2) for sg in (-1, 1)]
    if lid: q += [D(a, a * 0.28, a, x, y + h, z, c, n=20, f="metal"), S(0.016, 0.02, 0.016, x, y + h + a * 0.26, z, BRASS, n=8)]
    else: q += [C(a * 0.93, 0.004, x, y + h * 0.78, z, inside, n=20)]
    return q
s += pot(-0.80, 0.97, -0.19, 0.13, 0.20, lid=True) + pot(-0.27, 0.97, -0.19, 0.115, 0.14, lid=True) + pot(0.80, 0.97, -0.19, 0.14, 0.24, lid=True) + pot(-0.27, 0.97, 0.19, 0.11, 0.11, inside="#e25f4a") + pot(0.80, 0.97, 0.19, 0.105, 0.09, inside="#7fae4f")
put(s, at=(RX, -2.76), block=[2.3, 0.86], id="range")
# a skillet of its own: it sizzles
h = [B(2.30, 0.10, 0.90, 0, 1.92, 0, COP, r=0.02, f="metal"), B(2.34, 0.03, 0.94, 0, 1.90, 0, BRASS, f="metal"), B(2.34, 0.03, 0.94, 0, 2.02, 0, BRASS, f="metal")]
n = 26
for i in range(n):      # a hood that sweeps up, as thin steps
    k = i / (n - 1); q = 1 - (1 - k) ** 2.1
    h.append(B(2.26 - 1.12 * q, 0.032, 0.88 - 0.42 * q, 0, 2.05 + i * 0.027, -0.15 * q, COP, f="metal"))
h += [B(1.12, H_ - 2.74, 0.45, 0, 2.74, -0.15, COP, r=0.03, f="metal"), B(1.20, 0.04, 0.52, 0, 2.78, -0.14, BRASS, f="metal"), F("star", 0.20, 0.20, 0.02, 0, 2.86, 0.115, BRASS, f="metal"), B(1.7, 0.012, 0.5, 0, 1.895, 0.05, GLOW, g="glow"), H(1.2, 0, 1.6, 0.2, "#ffb765", n=16)]
quiet(h, at=(RX, -2.76))
sp = [B(2.2, 0.03, 0.14, 0, 1.55, 0, WAL, f="woodx"), B(2.2, 0.012, 0.012, 0, 1.63, 0.075, BRASS)]
for i in range(11):     # bottles of oil and small jars over the range
    x = -0.98 + i * 0.195
    sp += [C(0.030, 0.085, x, 1.58, 0, ("#d9b04a", "#c65a3a", "#7da05a", "#efe2c4", "#8d5a86")[i % 5], n=10, f="gloss"), C(0.024, 0.02, x, 1.665, 0, WALD, n=8)] if i % 3 else [C(0.026, 0.13, x, 1.58, 0, ("#e7c65a", "#a8bf5a")[i % 2], n=10, f="gloss"), C(0.010, 0.05, x, 1.71, 0, "#c99a6c", n=8)]
quiet(sp, at=(RX, -3.10))

# ---------- five copper pans in a row over the pass: they ring ----------
for i in range(5):
    a = 0.185 - i * 0.022; x = PC - 0.92 + i * 0.46
    props.append(prop([C(a, 0.045, 0, -a, 0, COP, n=24, top=a * 1.06, e=[90, 0, 0], f="metal"), C(a * 0.86, 0.006, 0, -a, 0.047, "#f0b48f", n=24, e=[90, 0, 0]), B(0.026, a * 0.9 + 0.05, 0.012, 0, -0.02, 0.012, BRASSD, r=0.004), O(0.02, 0.005, 0, a * 0.9 + 0.03, 0.012, BRASS, n=10)], at=(x, 3.02 - a * 0.9, BK + 0.10), id="pan%d" % i, block=False, shadow=False))
quiet([B(2.5, 0.035, 0.03, PC, 3.045, BK + 0.09, BRASS, f="metal")], at=(0, 0))

# ---------- the swing doors to the dining room ----------
DX = 2.75
d = [B(1.46, 2.34, 0.10, 0, 0, 0, WALD, r=0.02, f="woody"), F("star", 0.17, 0.17, 0.03, 0, 2.17, 0.06, BRASS, f="metal")]
quiet(d, at=(DX, BK + 0.03))
for i, sg in enumerate((-1, 1)):
    q = [B(0.60, 2.04, 0.05, -sg * 0.30, 0.02, 0, WAL, r=0.02, f="woody"), O(0.155, 0.020, -sg * 0.30, 1.50, 0.028, BRASS, n=24, f="metal"), C(0.150, 0.012, -sg * 0.30, 1.35, 0.026, "#ffd58c", n=24, e=[90, 0, 0], g="glow"), B(0.40, 0.44, 0.012, -sg * 0.30, 0.12, 0.028, BRASS, r=0.01, f="metal"), B(0.05, 0.30, 0.03, -sg * 0.52, 0.95, 0.035, BRASS, r=0.012, f="metal")]
    q[2]["p"] = [-sg * 0.30, 1.50, 0.022]
    props.append(prop(q, at=(DX + sg * 0.61, BK + 0.13), id="door%d" % i, block=False, shadow=False))

# ---------- herbs from floor to ceiling, spice drawers below ----------
HX = 4.08
def leafy(parts, kind, x, y, z, k=1.0):
    n = 6
    for i in range(n):
        a = i * 2.4 + r.random(); q = (i + 0.5) / n; rr = 0.075 * k * q ** 0.5
        if kind == 0: parts.append(S(0.036 * k, 0.056 * k, 0.020 * k, x + rr * math.cos(a), y + 0.09 * k * (1.1 - q), z + rr * math.sin(a), (LEAF, LEAFL, LEAFD)[i % 3], n=6, e=[30 * math.sin(a), 0, -40 * math.cos(a)]))
        elif kind == 1: parts.append(K(0.011 * k, 0.16 * k, x + rr * 0.7 * math.cos(a), y, z + rr * 0.7 * math.sin(a), (LEAFL, LEAF)[i % 2], n=5, e=[24 * math.sin(a), 0, -26 * math.cos(a)]))
        elif kind == 2: parts.append(S(0.040 * k, 0.040 * k, 0.040 * k, x + rr * math.cos(a), y + 0.055 * k * (1.4 - q), z + rr * math.sin(a), ("#8fb79a", "#a8c9a4", "#7aa58a")[i % 3], n=6))
        else: parts += [C(0.004, 0.13 * k, x + rr * 0.6 * math.cos(a), y, z + rr * 0.6 * math.sin(a), LEAFD, n=4), S(0.016 * k, 0.024 * k, 0.016 * k, x + rr * 0.6 * math.cos(a), y + 0.12 * k, z + rr * 0.6 * math.sin(a), ("#b79be0", "#f3a6bd", "#fff3d8")[i % 3], n=6)]
    return parts
g = [B(1.20, 0.05, 0.40, 0, 1.02, 0, MAR, r=0.01, f="marble"), B(1.16, 1.02, 0.36, 0, 0, 0, WALD, f="woody")]
for j in range(4):
    for i in range(5): g += [B(0.205, 0.205, 0.025, -0.45 + i * 0.225, 0.09 + j * 0.23, 0.185, (WAL, WALL2)[(i + j) % 2], f="woodx"), S(0.016, 0.016, 0.012, -0.45 + i * 0.225, 0.16 + j * 0.23, 0.203, BRASS, n=8, f="metal"), B(0.09, 0.035, 0.004, -0.45 + i * 0.225, 0.225 + j * 0.23, 0.199, ("#f0c15a", "#e2714a", "#c9d98a", "#f3e3c6", "#d78fb0")[(i * 2 + j) % 5])]
put(g, at=(HX, -2.96), block=[1.2, 0.5])
g = [B(0.035, 1.56, 0.30, sg * 0.59, 1.07, 0, BRASS, f="metal") for sg in (-1, 1)] + [B(1.20, 0.035, 0.30, 0, y, 0, BRASS, f="metal") for y in (1.43, 1.82, 2.21, 2.60)] + [B(1.16, 1.52, 0.02, 0, 1.08, -0.13, EMD)]
k = 0
for y in (1.07, 1.465, 1.855, 2.245):
    for i in range(4):
        x = -0.42 + i * 0.28; c = ("#d98a62", "#f3e6d2", "#c9744f", "#e7b79a")[(k * 3) % 4]; g += [C(0.052, 0.10, x, y, 0.02, c, top=0.066, n=12)]; leafy(g, (k * 7 + k // 4) % 4, x, y + 0.10, 0.02, 1.15 + 0.2 * r.random()); k += 1
    g.append(B(1.1, 0.010, 0.02, 0, y + 0.345, 0.08, "#fff0c4", g="glow"))
quiet(g, at=(HX, -3.03), id="herbs")
props.append(prop([S(0.030, 0.026, 0.022, 0, 0.012, 0, "#c98d5c", n=10), O(0.014, 0.006, 0.004, 0.016, 0.02, "#8c5a38", n=10), S(0.030, 0.010, 0.012, -0.012, 0, 0.004, "#e9cfa6", n=8), S(0.010, 0.016, 0.010, -0.036, 0.004, 0.004, "#e9cfa6", n=8), C(0.002, 0.018, -0.038, 0.018, 0.000, "#e9cfa6", n=4, e=[0, 0, 14]), C(0.002, 0.018, -0.038, 0.018, 0.008, "#e9cfa6", n=4, e=[0, 0, 14]), K(0.012, 0.022, 0.004, 0.036, 0.004, "#ffffff", n=8, e=[0, 0, -8])], at=(HX + 0.02, 1.87, -2.90), id="snail", block=False, shadow=False))

# ---------- the walk-in pantry, all aglow ----------
QC = (QX0 + QX1) / 2; QW = QX1 - QX0
n_ = [B(QW + 0.2, QY1, 0.06, 0, 0, -0.95, "#3a2140"), B(QW, 0.02, 0.95, 0, 0, -0.48, "#5a3a4c")] + [B(0.06, QY1, 0.95, sg * (QW / 2 + 0.03), 0, -0.48, "#4a2a4e") for sg in (-1, 1)] + [B(QW + 0.2, 0.06, 0.95, 0, QY1, -0.48, "#4a2a4e")]
COL = ("#ff8f6b", "#ffc95e", "#8fd08a", "#7fb8f0", "#c79bf0")
for j, y in enumerate((0.12, 0.55, 0.98, 1.41, 1.84)):
    n_ += [B(QW, 0.03, 0.34, 0, y, -0.76, WALD), B(QW - 0.06, 0.012, 0.012, 0, y - 0.012, -0.60, COL[(j + 2) % 5], g="glow")]
    for i in range(6):
        x = -0.48 + i * 0.192; c = COL[(i * 2 + j) % 5]; t = (i + j * 2) % 4
        if t == 0: n_ += [C(0.065, 0.20, x, y + 0.03, -0.74, c, n=9, f="gloss"), C(0.05, 0.03, x, y + 0.23, -0.74, BRASS, n=8)]
        elif t == 1: n_ += [S(0.085, 0.085, 0.085, x, y + 0.03, -0.74, ("#f3c95a", "#e98a4a", "#f5efe0")[i % 3], n=9), C(0.012, 0.03, x, y + 0.19, -0.74, LEAFD, n=6)]
        elif t == 2: n_ += [C(0.075, 0.09, x, y + 0.03, -0.74, "#fff3dc", n=8), C(0.076, 0.02, x, y + 0.07, -0.74, c, n=8), C(0.055, 0.12, x, y + 0.12, -0.74, c, n=9, f="gloss"), C(0.045, 0.02, x, y + 0.24, -0.74, "#fffaf0", n=8)]
        else: n_ += [B(0.15, 0.11, 0.14, x, y + 0.03, -0.74, "#c99a6c", r=0.012, f="woodx")] + [S(0.032, 0.032, 0.032, x - 0.045 + q * 0.045, y + 0.125, -0.72 - 0.03 * (q % 2), ("#e2473f", "#7fbf58", "#f0a13a")[i % 3], n=8) for q in range(3)]
quiet(n_, at=(QC, BK - 0.02), id="pantry")
f = [B(QW + 0.24, 0.12, 0.10, 0, QY1, 0.03, BRASS, r=0.02, f="metal")] + [B(0.12, QY1 + 0.02, 0.10, sg * (QW / 2 + 0.06), 0, 0.03, BRASS, r=0.02, f="metal") for sg in (-1, 1)] + [H(1.5, 0, 1.1, 0.12, "#ff9ec4", b=1.7, n=18)]
quiet(f, at=(QC, BK))
# a wheel of cheese as tall as a chair, and a crate of lemons
put([C(0.27, 0.15, 0, 0.0, 0, "#f2c04e", n=24), C(0.272, 0.10, 0, 0.025, 0, "#e9a93c", n=24), C(0.235, 0.13, 0.02, 0.15, 0, "#f7dd92", n=24), C(0.20, 0.12, -0.02, 0.28, 0, "#fff0c8", n=22), *[S(0.03, 0.02, 0.012, 0.20 * math.sin(a), 0.19 + 0.03 * (i % 2), 0.205 * math.cos(a), "#e2b64e", n=8) for i, a in enumerate((-0.6, 0.1, 0.7))]], at=(5.78, -2.52), block=[0.5, 0.5])

# ---------- the big island: marble, brass rail, her plating lamp ----------
IX, IZ = 0.10, 0.22
q = [B(3.05, 0.06, 1.10, 0, 0.88, 0, MAR, r=0.02, f="marble"), B(2.86, 0.09, 0.90, 0, 0, 0, EMD), B(2.90, 0.74, 0.94, 0, 0.09, 0, EM, r=0.02, f="gloss"), B(2.98, 0.05, 1.02, 0, 0.83, 0, EML), R_(0.014, 2.80, 0, 0.76, 0.535)]
q += [C(0.010, 0.07, x, 0.76, 0.465, BRASS, n=6, e=[90, 0, 0]) for x in (-1.36, -0.45, 0.45, 1.36)]
for i in range(4):
    x = -1.05 + i * 0.70
    q += [B(0.60, 0.17, 0.02, x, 0.53, 0.475, EML, r=0.015, f="gloss"), B(0.60, 0.38, 0.02, x, 0.12, 0.475, EML, r=0.015, f="gloss"), B(0.16, 0.022, 0.02, x, 0.61, 0.495, BRASS, r=0.006, f="metal"), B(0.16, 0.022, 0.02, x, 0.44, 0.495, BRASS, r=0.006, f="metal")]
for i, (c, x) in enumerate((("#fff6e6", -0.62), ("#f0b8b0", 0.10), ("#fff6e6", 0.80))): q += [B(0.28, 0.24, 0.012, x, 0.50, 0.545, c, r=0.004, f="linen"), B(0.28, 0.02, 0.014, x, 0.53, 0.546, (EM, BRASS, "#c96a5a")[i])]
put(q, at=(IX, IZ), block=[3.1, 1.12])
# things for plating at its left end, away from her place in the middle
o = [C(0.085, 0.13, -1.28, 0.94, -0.30, CREAM, n=16, f="gloss")] + [C(0.008, 0.20 + 0.03 * (i % 3), -1.28 + 0.045 * math.cos(i * 1.3), 1.0, -0.30 + 0.045 * math.sin(i * 1.3), (WALL2, STEEL, BRASS)[i % 3], n=6, e=[14 * math.sin(i * 1.3), 0, -14 * math.cos(i * 1.3)]) for i in range(7)]
for i, c in enumerate(("#f2b93b", "#8fbf4f", "#d0406b", "#fff0d8", "#7a4cc0", "#e8803a")): o += [L([[0, 0], [0.045, 0], [0.058, 0.03], [0.053, 0.03], [0, 0.012]], "#ffffff", seg=14, p=(-1.18 + (i % 3) * 0.135, 0.94, 0.06 + (i // 3) * 0.14)), D(0.046, 0.024, 0.046, -1.18 + (i % 3) * 0.135, 0.955, 0.06 + (i // 3) * 0.14, c, n=12)]
o += [B(0.46, 0.022, 0.30, -0.98, 0.94, -0.30, WALL2, r=0.01, f="woodx")]
quiet(o, at=(IX, IZ))
for x in (-0.72, 0.72): quiet([C(0.007, H_ - 2.7, x, 2.7, 0, BRASSD, n=6), L([[0.02, 0.16], [0.06, 0.145], [0.16, 0.05], [0.185, 0], [0.175, 0], [0.15, 0.045]], COP, seg=20, p=(x, 2.52, 0), f="metal"), C(0.03, 0.04, x, 2.67, 0, BRASS, n=10), S(0.06, 0.05, 0.06, x, 2.50, 0, GLOW, n=10, g="glow"), H(0.5, x, 2.52, 0.05, "#ffb765", n=14)], at=(IX, IZ))

# ---------- the pastry corner: pink marble ----------
TX, TZ = 4.15, 0.30
q = [B(2.30, 0.06, 0.96, 0, 0.88, 0, MARP, r=0.02, f="marble"), B(2.14, 0.09, 0.80, 0, 0, 0, "#c98d86"), B(2.18, 0.76, 0.84, 0, 0.09, 0, "#fbe9e4", r=0.02, f="gloss"), B(2.24, 0.03, 0.90, 0, 0.85, 0, BRASS, f="metal")]
q += [B(0.02, 0.62, 0.012, -1.0 + i * 0.1, 0.16, 0.424, "#f3d3cc") for i in range(21)]
# a mixer, a tower of macarons, a cake under glass, a tray of tartlets, piping bags
q += move([B(0.22, 0.05, 0.34, 0, 0, 0, "#9fd0c0", r=0.025, f="gloss"), B(0.12, 0.26, 0.12, 0, 0.04, -0.10, "#9fd0c0", r=0.04, f="gloss"), B(0.15, 0.14, 0.34, 0, 0.27, 0.02, "#9fd0c0", r=0.06, f="gloss"), B(0.154, 0.02, 0.30, 0, 0.33, 0.02, BRASS, f="metal"), C(0.02, 0.06, 0, 0.21, 0.11, STEEL, n=8), L([[0, 0], [0.05, 0], [0.095, 0.05], [0.105, 0.13], [0.098, 0.13], [0.08, 0.05], [0, 0.03]], STEEL, seg=18, p=(0, 0.05, 0.09), f="metal")], x=-0.82, y=0.94, z=-0.14, ry=-24, k=1.05)
PAL = ("#f7b3c2", "#cdb8ec", "#b9dcb4", "#fbe08f", "#f6c6a0")
for j in range(6):
    n = 8 - j; a0 = j * 0.4
    for i in range(n if n > 2 else 1):
        a = a0 + i * 2 * math.pi / n; rr = 0.105 * (1 - j / 6.4); c = PAL[(i + j) % 5]; x, z, y = 0.80 + rr * math.cos(a), -0.12 + rr * math.sin(a), 0.975 + j * 0.052
        q += [S(0.030, 0.019, 0.030, x, y, z, c, n=7), C(0.027, 0.008, x, y + 0.014, z, "#fffaf0", n=7)]
q += [C(0.03, 0.30, 0.80, 0.96, -0.12, "#fffaf0", n=10, top=0.012), C(0.15, 0.014, 0.80, 0.94, -0.12, BRASS, n=22, f="metal")]
q += [C(0.05, 0.10, 0.34, 0.94, -0.18, "#ffffff", n=14, top=0.03), C(0.16, 0.014, 0.34, 1.04, -0.18, "#ffffff", n=24), C(0.115, 0.10, 0.34, 1.054, -0.18, "#f6b7c4", n=24), C(0.118, 0.02, 0.34, 1.145, -0.18, "#fff6ec", n=24)] + [S(0.018, 0.016, 0.018, 0.34 + 0.09 * math.cos(a), 1.16, -0.18 + 0.09 * math.sin(a), "#e2435a", n=8) for a in [i * math.pi / 4 for i in range(8)]]
q += [B(0.52, 0.014, 0.28, 0.42, 0.94, 0.26, STEEL, r=0.006, f="metal")]
for i in range(10): x, z = 0.22 + (i % 5) * 0.10, 0.20 + (i // 5) * 0.12; q += [C(0.034, 0.022, x, 0.954, z, "#dca45e", n=9, top=0.040), S(0.031, 0.013, 0.031, x, 0.966, z, ("#fff3d8", "#f7c6cf")[i % 2], n=10), S(0.012, 0.012, 0.012, x, 0.985, z, ("#e2435a", "#5a62b8", "#7fbf58")[i % 3], n=7)]
put(q, at=(TX, TZ), block=[2.32, 0.98], id="pastry")

# ---------- the trainee's bench ----------
BX, BZ = -3.62, 0.42
q = [B(1.40, 0.10, 0.80, 0, 0.80, 0, WALL2, r=0.02, f="woodx"), B(1.24, 0.03, 0.66, 0, 0.26, 0, WALL2, f="woodx")] + [B(0.08, 0.80, 0.08, x, 0, z, WAL, r=0.015, f="woody") for x in (-0.6, 0.6) for z in (-0.3, 0.3)]
q += [B(0.36, 0.20, 0.30, -0.34, 0.29, 0.02, "#d9b184", r=0.015, f="woodx"), B(0.36, 0.20, 0.30, 0.30, 0.29, 0.02, "#d9b184", r=0.015, f="woodx")] + [S(0.055, 0.055, 0.055, -0.46 + (i % 4) * 0.08, 0.43 + 0.03 * (i % 2), -0.06 + (i // 4) * 0.12, ("#e9a34e", "#f6eee0")[i % 2], n=9) for i in range(8)] + [S(0.05, 0.075, 0.05, 0.18 + (i % 4) * 0.08, 0.42, -0.06 + (i // 4) * 0.12, ("#7fbf58", "#8d4fa0", "#e2473f")[i % 3], n=8) for i in range(8)]
q += [B(0.42, 0.025, 0.28, 0.34, 0.90, 0.02, "#f6eee0", r=0.01), B(0.34, 0.03, 0.26, -0.40, 0.90, -0.02, "#a03a4e", r=0.01, e=[0, 12, 0]), B(0.32, 0.034, 0.24, -0.40, 0.898, -0.02, "#fffaf0", r=0.005, e=[0, 12, 0])]
q += [K(0.022, 0.15, 0.24 + i * 0.05, 0.945, 0.06, "#f08a3c", n=8, e=[90, 0, 0]) for i in range(3)] + [S(0.018, 0.018, 0.03, 0.24 + i * 0.05, 0.927, -0.02, LEAF, n=6) for i in range(3)]
put(q, at=(BX, BZ), block=[1.42, 0.82], id="bench")

# ---------- her office: walnut, a small desk, the menu in a golden frame ----------
OX = -5.28
q = [B(1.72, 2.60, 0.05, 0, 0, 0, WAL, f="woody"), B(1.78, 0.06, 0.12, 0, 2.58, 0.03, BRASS, f="metal"), *[B(0.05, 2.60, 0.10, sg * 0.86, 0, 0.02, WALD, f="woody") for sg in (-1, 1)]]
q += [B(1.46, 0.06, 0.03, 0, y, 0.045, BRASS, r=0.01, f="metal") for y in (1.24, 2.40)] + [B(0.06, 1.22, 0.03, sg * 0.70, 1.24, 0.045, BRASS, r=0.01, f="metal") for sg in (-1, 1)] + [R_(0.012, 0.9, 0, 2.52, 0.16), B(0.86, 0.02, 0.03, 0, 2.495, 0.16, GLOW, g="glow"), H(0.9, 0, 2.2, 0.1, "#ffcf8a", b=0.7, n=16)]
quiet(q, at=(OX, BK + 0.03))
q = [B(1.40, 0.05, 0.56, 0, 0.72, 0, WALL2, r=0.02, f="woodx"), B(0.40, 0.60, 0.48, 0.46, 0.12, 0, WAL, r=0.015, f="woody"), B(0.06, 0.72, 0.48, -0.62, 0, 0, WAL, f="woody"), B(0.42, 0.12, 0.46, 0.46, 0, 0, WALD)] + [B(0.34, 0.15, 0.02, 0.46, 0.15 + j * 0.18, 0.245, WALL2, r=0.01, f="woodx") for j in range(3)] + [S(0.018, 0.018, 0.014, 0.46, 0.21 + j * 0.18, 0.262, BRASS, n=8) for j in range(3)]
q += [C(0.075, 0.015, 0.50, 0.77, -0.10, BRASS, n=16, f="metal"), C(0.010, 0.26, 0.50, 0.78, -0.10, BRASS, n=6), L([[0.03, 0.12], [0.12, 0], [0.115, 0], [0.025, 0.115]], "#2f7a68", seg=18, p=(0.50, 1.02, -0.10), f="gloss"), S(0.04, 0.04, 0.04, 0.50, 1.02, -0.10, GLOW, n=8, g="glow"), H(0.4, 0.50, 1.04, -0.05, "#ffcf8a", n=12)]
q += [B(0.20, 0.035, 0.27, -0.44, 0.77, 0.02, "#e0b45c", r=0.008, e=[0, 14, 0], f="metal"), B(0.19, 0.028, 0.255, -0.436, 0.773, 0.024, "#fffaf0", e=[0, 14, 0]), F("star", 0.09, 0.09, 0.006, -0.44, 0.807, 0.02, "#fffaf0", e=[-90, 14, 0]), C(0.04, 0.09, -0.16, 0.77, -0.12, "#f3c6cb", n=12, f="gloss")] + [S(0.024, 0.024, 0.024, -0.16 + 0.03 * math.cos(i * 2.1), 0.90 + 0.02 * (i % 2), -0.12 + 0.03 * math.sin(i * 2.1), ("#fff3f0", "#f5a3b5", "#ffd98a")[i % 3], n=8) for i in range(5)]
put(q, at=(OX, -2.80), block=[1.42, 0.6])
# the hook with her jacket and hat: made of the same emerald and gold
q = [B(0.44, 1.30, 0.03, 0, 1.0, 0, WALL2, r=0.015, f="woody"), B(0.52, 0.04, 0.20, 0, 1.92, 0.08, WAL, f="woodx"), S(0.016, 0.016, 0.03, 0, 1.76, 0.05, BRASS, n=8)]
q += [C(0.085, 0.05, 0, 1.96, 0.09, "#fffdf8", n=18), C(0.082, 0.10, 0, 2.00, 0.09, "#fffdf8", n=18, top=0.10)] + [S(0.052, 0.056, 0.052, 0.062 * math.cos(a), 2.07 + 0.012 * (i % 2), 0.09 + 0.062 * math.sin(a), "#fffdf8", n=9) for i, a in enumerate([k * math.pi / 3.5 for k in range(7)])] + [S(0.07, 0.05, 0.07, 0, 2.12, 0.09, "#fffdf8", n=10), O(0.086, 0.006, 0, 1.966, 0.09, BRASS, n=20, e=[90, 0, 0])]
q += [B(0.24, 0.52, 0.09, 0, 1.20, 0.07, "#fffdf8", r=0.04, f="linen"), B(0.10, 0.40, 0.08, -0.165, 1.28, 0.07, "#fffdf8", r=0.035, e=[0, 0, -9], f="linen"), B(0.10, 0.40, 0.08, 0.165, 1.28, 0.07, "#fffdf8", r=0.035, e=[0, 0, 9], f="linen"), O(0.05, 0.014, 0, 1.72, 0.07, "#fffdf8", n=14, e=[72, 0, 0])] + [S(0.011, 0.011, 0.008, x, 1.34 + j * 0.10, 0.117, BRASS, n=7) for x in (-0.04, 0.04) for j in range(4)]
quiet(q, at=(-4.18, BK + 0.03))

# ---------- the dining room behind the pass: a table by the water under glass stars (its people come with the code) ----------
v = [B(9.6, 0.02, 4.6, PC, -0.02, -5.65, "#4a3040"), C(0.62, 0.02, 0, 0.74, 0, "#fff6ea", n=30), C(0.62, 0.40, 0, 0.345, 0, "#f7e6da", top=0.62, n=30), C(0.10, 0.36, 0, 0, 0, BRASSD, n=10), C(0.24, 0.02, 0, 0, 0, BRASSD, n=18)]
v = v[:1] + move(v[1:], x=PC, z=-5.0)
# a small round lantern and a low posy: nothing on the table is higher than a chin
v += move([C(0.044, 0.012, 0, 0.76, 0, BRASS, n=14), S(0.040, 0.040, 0.040, 0, 0.805, 0, "#ffd58c", n=12, g="glow"), C(0.026, 0.010, 0, 0.840, 0, BRASS, n=12), O(0.016, 0.003, 0, 0.862, 0, BRASS, n=10), H(0.17, 0, 0.81, 0.03, "#ffb765", n=12)], x=PC - 0.07, z=-5.33)
v += move([C(0.022, 0.045, 0, 0.76, 0, "#fffdf8", n=12, top=0.030)] + [S(0.020, 0.016, 0.020, 0.026 * math.cos(a), 0.822 + 0.010 * (k % 2), 0.026 * math.sin(a), c, n=8) for k, (a, c) in enumerate(zip([j * math.pi / 2.5 for j in range(5)], ["#f7a8bd", "#fff3e2", "#c9b2ee", "#f7a8bd", "#f6cf7a"]))] + [S(0.018, 0.018, 0.018, 0, 0.845, 0, "#fff3e2", n=8)], x=PC + 0.07, z=-5.33)
quiet(v, at=(0, 0))
for cx, cz in ((-0.60, -5.42), (0.60, -5.42), (0, -5.82)): quiet([C(0.20, 0.07, 0, 0.42, 0, "#a03a56", n=18, f="velvet"), B(0.42, 0.52, 0.07, 0, 0.46, -0.19, "#a03a56", r=0.06, f="velvet"), *[C(0.014, 0.42, x, 0, z, BRASS, n=6) for x in (-0.14, 0.14) for z in (-0.13, 0.13)]], at=(PC + cx, cz))

# ---------- things to touch ----------
taps += [
    {"id": "service", "label": "Dinner service", "icon": "x-ch-ticket", "at": [PC - 0.65, 1.0, -2.62], "box": [1.7, 0.75, 0.5], "stand": [PC - 0.65, -1.75], "face": 180, "act": "service"},
    {"id": "create", "label": "New dish", "icon": "x-ch-plate", "at": [IX + 0.25, 0.9, IZ], "box": [1.7, 0.35, 0.9], "stand": [IX + 0.35, -0.72], "face": 0, "act": "create"},
    {"id": "menu", "label": "Your menu", "icon": "x-ch-menu", "at": [OX, 0.75, BK + 0.1], "box": [1.6, 0.8, 0.3], "stand": [OX, -2.05], "face": 180, "act": "menu"},
    {"id": "dress", "label": "Chef's jacket", "icon": "x-ch-hat", "at": [-4.18, 0.95, BK + 0.12], "box": [0.5, 0.6, 0.3], "stand": [-4.25, -2.2], "face": 180, "act": "dress"},
    {"id": "out", "label": "Dining room", "icon": "x-ch-comet", "at": [DX, 0, BK + 0.12], "box": [1.3, 1.25, 0.3], "stand": [DX, -2.35], "face": 180, "act": "out"},
    {"id": "taste", "label": "Taste", "icon": "x-ch-spoon", "at": [RX + 0.3, 0.9, -2.7], "box": [1.9, 0.6, 0.7], "stand": [RX + 0.75, -1.85], "face": 200, "act": "taste"},
    {"id": "teach", "label": "Trainee", "icon": "x-ch-teach", "at": [BX, 0.8, BZ], "box": [1.4, 0.4, 0.8], "stand": [BX + 0.48, -0.42], "face": -15, "act": "teach"},
    {"id": "pans", "label": "Copper pans", "at": [PC, 2.62, BK + 0.12], "box": [2.5, 0.55, 0.2], "stand": [PC + 0.4, -1.8], "face": 180, "act": "pans"},
    {"id": "pantry", "label": "Pantry", "at": [QC, 0, BK - 0.2], "box": [1.2, 2.2, 0.6], "stand": [QC - 0.1, -2.35], "face": 180, "act": "pantry"},
    {"id": "herbs", "label": "Herbs", "at": [HX, 1.05, -3.0], "box": [1.2, 1.55, 0.35], "stand": [HX, -2.25], "face": 180, "act": "herbs"},
    {"id": "spices", "label": "Spices", "at": [HX, 0.05, -2.9], "box": [1.2, 0.95, 0.45], "stand": [HX - 0.3, -2.25], "face": 170, "act": "spices"},
    {"id": "pastry", "label": "Pastry", "at": [TX, 0.9, TZ], "box": [2.2, 0.5, 0.9], "stand": [TX - 0.6, 1.15], "face": 180, "act": "pastry"},
]
lamps += [{"at": [PC, 1.95, -2.2], "col": "#ffb765", "r": 3.6, "always": True}, {"at": [RX, 1.75, -1.9], "col": "#ffa858", "r": 3.0, "always": True}, {"at": [IX, 2.3, 0.9], "col": "#ffd9a4", "r": 4.0, "always": True}, {"at": [QC, 1.3, -2.6], "col": "#ff8fc0", "r": 2.6, "always": True}, {"at": [OX, 1.9, -2.2], "col": "#ffcf8a", "r": 2.6}, {"at": [TX, 2.2, 1.2], "col": "#ffd2c8", "r": 3.4}]
save("src/data/places/chefkitchen.json", {
    "id": "chefkitchen", "name": "Your kitchen", "icon": "x-ch-hat", "kind": "room", "area": [-5.95, -2.35, 5.95, 2.7],
    "room": {"w": W, "d": D_, "h": H_, "wall": TILE, "floor": "#efe6d8", "bare": True},
    "ground": [{"r": [-W / 2, -3.2, W / 2, 6.4], "pat": "checker", "c": "#efe5d5", "c2": "#cfc7b4"}],
    "view": {"tall": 4.6, "wide": 4.0, "y": 1.55, "portrait": {"y": 1.95}},
    "arrive": {"start": {"at": [2.55, -2.0], "face": -10}, "comet": {"at": [2.55, -2.0], "face": -10}},
    "props": props, "taps": taps, "lamps": lamps})
print(len(props), "props")
