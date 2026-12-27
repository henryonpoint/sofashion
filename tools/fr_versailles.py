"""The gardens of the palace: what stands still. Run by itself: python3 tools/fr_versailles.py
From the left: hedge maze with a rose arbor in the middle, flower beds with a golden sundial, the great fountain with its water organ, orange trees with a harpsichord, her own wing, the swan pool. What moves is in src/world/france/versailles.ts."""
import math, os, random, sys
sys.path.insert(0, os.path.dirname(__file__))
from townkit import *
from homes import LIT
import townkit

r = random.Random(7)
props, taps, lamps = [], [], []
def put(parts=None, **k): props.append(prop(parts, **k))
def quiet(parts=None, **k): props.append(prop(parts, block=False, shadow=False, **k))
def wall(x, z, w, d): props.append(prop([B(0.1, 0.1, 0.1, 0, -0.5, 0, "sand")], at=(x, z), block=[w, d], shadow=False))
def tap(id, label, icon, x, z, box, act, stand=None, y=0, **k): taps.append({"id": id, "label": label, "icon": icon, "at": [x, y, z], "box": box, **({"stand": stand} if stand else {}), "act": act, **k})
STONE, PALE, WARM, SLATE, GILT, MARBLE = "#f6e8cb", "#fffaf0", "#e9d6b0", "#8298ad", "gold", "#f7f1ea"
PINK, ROSE, LIL, BUT = "#f3a3b6", "#e4708f", "#c3b0e2", "#ffe39a"
def oval(x, z, a, b, n=28): return [[round(x + math.cos(i / n * 2 * math.pi) * a, 3), round(z + math.sin(i / n * 2 * math.pi) * b, 3)] for i in range(n)]
def rep(part, n, dx): return {**part, "rep": [n, dx, 0, 0]} if n > 1 else part

# ---------- the palace, far behind ----------
Z = -42.0
panes = 0
def bay(x, y, w, h, z, top=True):
    """One tall window: a pale frame, sky in the glass, thin bars."""
    global panes; panes += 1; glass = LIT[panes % 2] if panes % 5 < 3 else "#bcdcf0"
    if top: q = [{"s": "arch", "d": [w + 0.3, h + 0.2, 0.1], "p": [x, y - 0.05, z], "c": PALE, "n": 6, "r": 0}, {"s": "arch", "d": [w, h, 0.1], "p": [x, y, z + 0.03], "c": glass, "n": 6, "r": 0, "g": "pane"}]
    else: q = [B(w + 0.3, h + 0.2, 0.1, x, y - 0.05, z, PALE), B(w, h, 0.1, x, y, z + 0.03, glass, g="pane")]
    return q + [B(0.06, h - 0.15, 0.05, x, y, z + 0.09, PALE), B(w, 0.06, 0.05, x, y + h * 0.35, z + 0.09, PALE), B(w, 0.06, 0.05, x, y + h * 0.66, z + 0.09, PALE)]
def rail(x, y, w, z):
    n = round(w / 0.55)
    return [B(w, 0.12, 0.3, x, y, z, PALE), B(w, 0.12, 0.3, x, y + 0.7, z, PALE), rep(B(0.16, 0.6, 0.16, x - w / 2 + w / n / 2, y + 0.12, z, PALE), n, w / n)]
house = []
for s in (-1, 1):
    for x0, w, z, h in ((9.0, 16.0, Z, 7.4), (25.0, 24.0, Z - 1.0, 7.0)):
        x = s * (x0 + w / 2 - 0.5); f = z + 0.02
        house += [B(w, h, 3.0, x, 0, z - 1.5, STONE), B(w, 0.22, 0.4, x, 3.75, z, PALE), B(w + 0.1, 0.34, 0.5, x, h, z, PALE), B(w, 0.1, 0.54, x, h + 0.12, z, GILT)] + rail(x, h + 0.34, w, z - 0.1)
        n = int(w // 2.6)
        for i in range(n):
            u = x - w / 2 + (i + 0.5) * w / n
            house += bay(u, 0.5, 1.15, 2.9, f) + bay(u, 4.35, 1.05, 2.1, f, False)
        house += [rep(B(0.3, 3.3, 0.14, x - w / 2 + w / n, 0.3, f + 0.02, PALE), n - 1, w / n), rep(S(0.24, 0.3, 0.2, x - w / 2 + w / n, h + 1.16, z - 0.1, GILT, n=7), n - 1, w / n)]
mid = [B(18.0, 9.0, 4.0, 0, 0, Z - 1.4, STONE), B(18.2, 0.24, 0.6, 0, 4.15, Z + 0.6, PALE), B(18.4, 0.42, 0.7, 0, 8.7, Z + 0.6, PALE), B(18.3, 0.12, 0.74, 0, 8.84, Z + 0.6, GILT)]
for i in range(7):
    u = (i - 3) * 2.45; mid += bay(u, 0.4, 1.4, 3.5, Z + 0.63) + bay(u, 4.75, 1.35, 3.4, Z + 0.63)
mid += [rep(C(0.2, 3.9, -8.57, 4.4, Z + 0.8, PALE, n=8), 8, 2.45), rep(B(0.5, 0.2, 0.5, -8.57, 8.25, Z + 0.8, GILT), 8, 2.45), rep(B(0.42, 3.8, 0.2, -8.57, 0.3, Z + 0.62, PALE), 8, 2.45)]
mid += [B(9.4, 0.3, 0.6, 0, 9.1, Z + 0.5, PALE)] + [B(9.4 - i * 1.5, 0.36, 0.5, 0, 9.4 + i * 0.34, Z + 0.4, PALE) for i in range(6)] + [O(0.62, 0.1, 0, 9.7, Z + 0.72, GILT, n=16), S(0.4, 0.4, 0.12, 0, 9.92, Z + 0.7, GILT, n=12)] + [B(0.07, 0.42, 0.05, math.sin(a) * 0.95, 10.3 + math.cos(a) * 0.95 - 0.21, Z + 0.7, GILT, e=[0, 0, -math.degrees(a)]) for a in (i * math.pi / 4 for i in range(8)) if math.cos(a) > -0.8]
for s in (-1, 1): mid += rail(s * 6.9, 9.12, 4.1, Z + 0.5) + [B(3.6, 1.7, 2.4, s * 6.9, 9.1, Z - 1.6, SLATE), B(3.8, 0.12, 2.6, s * 6.9, 10.8, Z - 1.6, GILT)]
quiet(house); quiet(mid)
# steps down from the palace, and dark clipped trees that close the view to the sides
quiet([B(14 + i * 1.2, 0.5 - i * 0.12, 0.7, 0, 0, Z + 1.6 + i * 0.7, MARBLE if i % 2 else PALE) for i in range(4)])
# ---------- hedges and flowers ----------
def cone(x, z, h=2.3, a=0.52): return [B(0.62, 0.36, 0.62, x, 0, z, PALE, r=0.02), B(0.68, 0.07, 0.68, x, 0.33, z, GILT), K(a, h, x, 0.38, z, "hedge", n=12)]
def urn(x, z, c=PINK):
    q = [B(0.44, 0.62, 0.44, x, 0, z, PALE, r=0.02), L([[0.08, 0], [0.16, 0.04], [0.07, 0.12], [0.2, 0.3], [0.26, 0.46], [0.3, 0.5]], MARBLE, seg=12, p=(x, 0.62, z))]
    return q + [S(0.3, 0.2, 0.3, x, 0.98, z, "leaf", n=9)] + [S(0.1, 0.1, 0.1, x + math.sin(i * 2.4) * 0.22, 1.12 + (i % 3) * 0.07, z + math.cos(i * 2.4) * 0.2, c if i % 3 else "white", n=6) for i in range(8)]
def blooms(pts, cols, size=0.09, y=0.1):
    """Small round flowers, in turning colors."""
    return [S(size, size, size, x, y, z, cols[i % len(cols)], n=5) for i, (x, z) in enumerate(pts)]
def scroll(x, z, k, s):
    """A curl of clipped box, the way the gardeners draw with it."""
    return T(0.1, [[x + s * k * (0.15 + a * 0.16) * math.cos(a * 1.25), 0.1, z + k * 0.62 * (0.15 + a * 0.16) * math.sin(a * 1.25)] for a in [i * 0.5 for i in range(12)]], "hedge", n=3)
def bed(x, z, w, d, c1, c2, s=1):
    """A flower bed: low hedge all around, curls inside, flowers between them."""
    q = [B(w, 0.24, 0.2, x, 0, z + d / 2, "hedge"), B(w, 0.24, 0.2, x, 0, z - d / 2, "hedge"), B(0.2, 0.24, d, x - w / 2, 0, z, "hedge"), B(0.2, 0.24, d, x + w / 2, 0, z, "hedge")]
    q += [scroll(x - w * 0.24, z, w * 0.2, s), scroll(x + w * 0.24, z, w * 0.2, -s)]
    n = int(w / 0.3)
    q += blooms([(x - w / 2 + 0.26 + i * (w - 0.52) / (n - 1), z + e * (d / 2 - 0.27)) for e in (1, -1) for i in range(n)], (c1, c1, "white"), 0.095, 0.08) + blooms([(x + math.sin(i * 2.4) * 0.14 * i ** 0.5, z + math.cos(i * 2.4) * 0.12 * i ** 0.5) for i in range(12)], (c2,), 0.1, 0.08)
    return q + [S(0.09, 0.09, 0.09, x + e * (w / 2), 0.24, z + g * d / 2, "hedge", n=8) for e in (1, -1) for g in (1, -1)]

# The long view to the palace: clipped trees in two rows, flower ribbons on the lawns, urns by the path.
for s in (-1, 1):
    far = []
    for i in range(5):
        z = -11.5 - i * 4.2
        for x in (3.2, 12.4): far += [K(0.62, 2.7, s * x, 0.2, z, "hedge", n=9)]
        if i < 3: far += [B(9.0, 3.4 + i * 0.5, 0.9, s * (20.5 + i * 7.5), 0, z - 3.5, ("hedge", "tree2")[i % 2], r=0), B(0.9, 3.4 + i * 0.5, 5.0, s * (16.4 + i * 7.5), 0, z - 5.6, "hedge", r=0)]
    quiet(far)
    for z, c in ((-12.4, PINK), (-17.4, LIL), (-22.6, "white")): quiet([{**S(0.13, 0.11, 0.13, s * 7.8 - 3.0, 0.04, z + e, c if e else ROSE, n=5), "rep": [16, 0.4, 0, 0]} for e in (-0.42, 0, 0.42)] + [B(6.8, 0.16, 0.16, s * 7.8, 0, z + e, "hedge") for e in (-0.75, 0.75)])

# ---------- the maze: cells of 1.2 m, always the same, one way to the arbor and a few loops ----------
NX, NZ, S0, MX, MZ = 9, 6, 1.2, -25.2, -8.5
walls = {(i, j, k) for i in range(NX + 1) for j in range(NZ + 1) for k in "hv"}
walls = {(i, j, k) for i, j, k in walls if (k == "h" and i < NX) or (k == "v" and j < NZ)}
def between(a, b):
    (i, j), (u, v) = a, b
    return (max(i, u), j, "v") if j == v else (i, max(j, v), "h")
room = {(4, 2), (4, 3)}; seen = {(4, 5)}; stack = [(4, 5)]; mr = random.Random(12)
while stack:
    i, j = stack[-1]; near = [(i + a, j + b) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)) if 0 <= i + a < NX and 0 <= j + b < NZ and (i + a, j + b) not in seen and (i + a, j + b) not in room]
    if not near: stack.pop(); continue
    q = mr.choice(near); seen.add(q); walls.discard(between((i, j), q)); stack.append(q)
walls.discard(between((4, 2), (4, 3))); walls.discard(between((4, 2), (4, 1))); walls.discard((4, NZ, "h"))
for a, b in (((1, 2), (2, 2)), ((7, 1), (7, 2)), ((6, 4), (7, 4))): walls.discard(between(a, b))
# Runs of hedge in one piece.
H_ = 0.62; mz = []; runs = []
for j in range(NZ + 1):
    i = 0
    while i < NX:
        n = 0
        while (i + n, j, "h") in walls: n += 1
        if n: runs.append((MX + (i + n / 2) * S0, MZ + j * S0, n * S0 + 0.24, 0.24))
        i += n + 1
for i in range(NX + 1):
    j = 0
    while j < NZ:
        n = 0
        while (i, j + n, "v") in walls: n += 1
        if n: runs.append((MX + i * S0, MZ + (j + n / 2) * S0, 0.24, n * S0 + 0.24))
        j += n + 1
for x, z, w, d in runs: mz += [B(w, H_, d, x, 0, z, "hedge"), B(w - 0.06, 0.05, d - 0.06, x, H_ - 0.02, z, "leaf")]; wall(x, z, w, d)
for i in range(NX + 1):
    for j in (0, NZ): mz.append(S(0.17, 0.17, 0.17, MX + i * S0, H_, MZ + j * S0, "hedge", n=8))
quiet(mz)
GX, GZ = MX + 4.5 * S0, MZ + 2.55 * S0
# The arbor: gold hoops with roses, open to all sides.
arb = [C(0.035, 1.9, s * 0.5, 0, dz, GILT, n=6) for s in (-1, 1) for dz in (-0.42, 0.42)] + [{"s": "torus", "d": [0.5, 0.035, 180], "p": [0, 1.9, dz], "c": GILT, "n": 14} for dz in (-0.42, 0.42)]
arb += [S(0.16, 0.13, 0.16, math.cos(a) * 0.53, 1.8 + math.sin(a) * 0.55, dz, ("leaf", "tree2")[i % 2], n=7) for dz in (-0.42, 0.42) for i, a in enumerate([k * math.pi / 8 for k in range(9)])] + [S(0.085, 0.08, 0.085, math.cos(a) * 0.58, 1.9 + math.sin(a) * 0.6, dz + 0.1, (ROSE, PINK, "white")[i % 3], n=6) for dz in (-0.42, 0.42) for i, a in enumerate([k * math.pi / 11 for k in range(12)])]
arb += [S(0.09, 0.09, 0.09, s * 0.52, 0.35 + i * 0.36, 0.46, (PINK, "white", ROSE)[i % 3], n=6) for s in (-1, 1) for i in range(4)] + [S(0.1, 0.1, 0.1, s * 0.52, 0.2 + i * 0.36, 0.43, "leaf", n=6) for s in (-1, 1) for i in range(4)]
quiet(arb, at=(GX, GZ)); [wall(GX + s * 0.5, GZ, 0.05, 0.9) for s in (-1, 1)]; lamps.append({"at": [GX, 1.9, GZ], "r": 3.4, "col": "#ffd9b0"})
tap("maze", "Hedge maze", "fh-maze", GX, GZ, [1.0, 2.5, 0.8], "maze", [GX, GZ])
for s in (-1, 1): put(cone(0, 0), at=(MX + 4.5 * S0 + s * 1.05, -0.95), block=[0.6, 0.5])

# ---------- flower beds and the sundial ----------
for x, c1, c2 in ((-12.2, PINK, BUT), (-6.6, LIL, PINK)):
    for z in (-3.3, -6.6): put(bed(0, 0, 3.4, 2.1, c1, c2, 1 if z > -5 else -1), at=(x, z), block=[3.5, 2.2])
dial = [C(0.62, 0.12, 0, 0, 0, PALE, n=20), C(0.48, 0.1, 0, 0.12, 0, MARBLE, n=20), L([[0.24, 0], [0.13, 0.12], [0.1, 0.4], [0.17, 0.62], [0.3, 0.7]], MARBLE, seg=14, p=(0, 0.22, 0)), C(0.42, 0.05, 0, 0.92, 0, GILT, n=24)]
put(dial, at=(-9.4, -4.6), block=[1.1, 1.1]); tap("dial", "Sundial", "fh-dial", -9.4, -4.6, [1.0, 1.7, 0.9], "dial", [-9.4, -3.6])
for x in (-14.1, -9.4 - 0.9, -9.4 + 0.9, -4.7): put(cone(0, 0, 1.9 if abs(x + 9.4) < 2 else 2.3), at=(x, -8.3), block=[0.6, 0.6])
cart = [B(0.95, 0.4, 0.55, 0, 0.42, 0, "#9fc7b4", r=0.04), B(1.02, 0.05, 0.62, 0, 0.8, 0, PALE, r=0.02), O(0.26, 0.035, -0.3, 0.27, 0.32, GILT, n=16), O(0.26, 0.035, -0.3, 0.27, -0.32, GILT, n=16), C(0.03, 0.42, 0.38, 0, 0, "#9fc7b4", n=6), B(0.5, 0.05, 0.05, 0.7, 0.72, 0.2, "wood", r=0.02, mir="z")] + [S(0.12, 0.11, 0.12, -0.36 + i % 5 * 0.18, 0.84 + (i % 2) * 0.06, -0.16 + i // 5 * 0.16, (ROSE, PINK, "white", BUT, PINK, LIL)[i % 6], n=7) for i in range(15)] + [S(0.5, 0.13, 0.3, 0, 0.76, 0, "leaf", n=9)]
put(cart, at=(-12.0, -1.1), block=[1.2, 0.6]); tap("rose", "Rose cart", "fh-rose", -12.0, -1.1, [1.2, 1.2, 0.6], "rose", [-12.0, -0.35])
bench = [B(1.5, 0.08, 0.46, 0, 0.42, 0, PALE, r=0.03), B(0.14, 0.42, 0.4, -0.58, 0, 0, MARBLE, r=0.02), B(0.14, 0.42, 0.4, 0.58, 0, 0, MARBLE, r=0.02), B(1.5, 0.1, 0.06, 0, 0.92, -0.22, PALE, r=0.03)] + [rep(C(0.028, 0.44, -0.6, 0.5, -0.22, GILT, n=6), 7, 0.2)]
put(bench, at=(-6.6, -1.35), block=[1.5, 0.5]); tap("bench", "Bench", "seat", -6.6, -1.35, [1.5, 1.0, 0.5], "sit", [-6.6, -0.6], seat={"p": [-6.6, 0.5, -1.3]})

# ---------- the great fountain and the organ that plays it ----------
FX, FZ, FA, FB = 0.0, -5.6, 3.7, 2.2
basin = [T(0.17, [[FX + math.cos(a) * FA, 0.3, FZ + math.sin(a) * FB] for a in [i / 28 * 2 * math.pi for i in range(28)]], MARBLE, closed=True, n=2)]
basin += [T(0.1, [[FX + math.cos(a) * FA * 1.03, 0.1, FZ + math.sin(a) * FB * 1.04] for a in [i / 24 * 2 * math.pi for i in range(24)]], PALE, closed=True, n=2)]
basin += [L([[1.0, 0], [0.95, 0.3], [0.62, 0.5], [0.3, 0.6], [0.24, 1.0], [0.5, 1.12], [0.95, 1.3], [0.98, 1.36], [0.3, 1.26], [0.17, 1.4], [0.14, 1.75], [0.32, 1.86], [0.5, 1.98], [0.5, 2.03], [0.1, 1.98]], MARBLE, seg=20, p=(FX, 0, FZ)), C(0.9, 0.03, FX, 1.3, FZ, "#bfeaf2", n=18), C(0.46, 0.03, FX, 1.98, FZ, "#bfeaf2", n=14), O(0.98, 0.035, FX, 1.36, FZ, GILT, n=22, e=[90, 0, 0]), O(0.5, 0.028, FX, 2.03, FZ, GILT, n=16, e=[90, 0, 0])]
# gilded leaves round the foot, and golden spouts for the jets
for i in range(9):
    a = i * 2 * math.pi / 9; basin.append(F("leaf", 0.34, 0.62, 0.05, FX + math.sin(a) * 0.62, 0.3, FZ + math.cos(a) * 0.62, GILT, n=3, e=[24, math.degrees(a), 0]))
JETS = [(FX + math.cos(a) * 2.65, FZ + math.sin(a) * 1.5) for a in (math.radians(172 - i * 164 / 7) for i in range(8))]
basin += [C(0.1, 0.12, x, 0.2, z, GILT, top=0.05, n=8) for x, z in JETS]
quiet(basin); wall(FX, FZ, 5.4, 4.3); wall(FX, FZ, 7.5, 2.6)
# The organ: a white and gold stand with eight golden pipes and a small keyboard.
org = [B(1.15, 0.66, 0.42, 0, 0, 0, PALE, r=0.03), B(1.24, 0.07, 0.52, 0, 0.66, 0, GILT, r=0.02), B(0.96, 0.4, 0.02, 0, 0.12, 0.21, "#cfe3ea", r=0.02), B(1.0, 0.05, 0.24, 0, 0.73, 0.1, MARBLE, r=0.02)] + [B(0.105, 0.03, 0.2, -0.42 + i * 0.12, 0.775, 0.1, c, r=0.01) for i, c in enumerate(("#f58ea6", "#f9b28b", "#ffe08a", "#a9dba2", "#8fd8d2", "#93c4f0", "#b7a6ea", "#eda6dc"))] + [C(0.045, 0.5 + 0.34 * math.sin((i + 0.5) / 8 * math.pi), -0.42 + i * 0.12, 0.73, -0.14, GILT, n=8) for i in range(8)]
put(org, at=(2.5, -2.45), block=[1.2, 0.5]); tap("organ", "Water organ", "fh-organ", 2.5, -2.45, [1.3, 1.6, 0.6], "organ", [2.5, -1.65])
mb = [C(0.05, 1.7, s * 0.6, 0, 0, "#7fa79a", n=7) for s in (-1, 1)] + [B(1.36, 1.0, 0.08, 0, 0.72, 0, GILT, r=0.03), B(1.22, 0.86, 0.05, 0, 0.79, 0.03, "#cfe8c4"), B(1.22, 0.2, 0.02, 0, 0.9, 0.055, "#a9dcec"), B(0.5, 0.2, 0.02, 0, 1.28, 0.06, STONE), S(0.07, 0.07, 0.02, 0.4, 1.2, 0.06, ROSE, n=8), S(0.07, 0.09, 0.07, -0.6, 1.7, 0, GILT, n=7), S(0.07, 0.09, 0.07, 0.6, 1.7, 0, GILT, n=7)]
put(mb, at=(-2.5, -2.45), block=[1.4, 0.3]); tap("map", "Map", "map", -2.5, -2.45, [1.4, 1.9, 0.3], "sheet:map", [-2.5, -1.55])
for s in (-1, 1): put(urn(0, 0), at=(s * 3.95, -2.7), block=[0.5, 0.5])

# ---------- orange trees and the harpsichord ----------
for i, (x, z) in enumerate(((5.3, -4.3), (6.4, -6.4), (8.6, -6.4), (9.9, -4.3))): props.append(prop(use="chateau-orange-tree", at=(x, z), col=i % 2, id="orange" if i == 0 else None, sc=1.0))
tap("orange", "Orange tree", "fh-orange", 5.3, -4.3, [0.9, 1.7, 0.8], "orange", [5.3, -3.4])
quiet([C(1.75, 0.1, 0, 0, 0, MARBLE, n=26), C(1.62, 0.02, 0, 0.1, 0, "#e9d9f0", n=26)], at=(7.6, -3.7))
props.append(prop(use="chateau-harpsichord", at=(7.6, 0.1, -4.0), col=1, block=[1.6, 0.7]))
quiet([C(0.2, 0.08, 0, 0.4, 0, PINK, n=14), C(0.03, 0.4, 0, 0, 0, GILT, n=6), C(0.16, 0.03, 0, 0, 0, GILT, n=12)], at=(7.6, 0.1, -3.2)); wall(7.6, -3.25, 0.5, 0.5)
tap("music", "Garden music", "fh-harpsi", 7.6, -3.4, [1.5, 1.7, 0.9], "music", [6.2, -2.0])

# ---------- her wing ----------
WX, WZ, WW, WH = 14.0, -5.2, 7.6, 6.4; f = WZ + 0.02
wing = [B(WW, WH, 5.0, WX, 0, WZ - 2.5, STONE), B(WW + 0.12, 0.3, 0.2, WX, 0, WZ, WARM), B(WW + 0.1, 0.2, 0.3, WX, 3.45, WZ, PALE), B(WW + 0.2, 0.34, 0.5, WX, WH, WZ, PALE), B(WW + 0.16, 0.1, 0.54, WX, WH + 0.12, WZ, GILT)] + rail(WX, WH + 0.34, WW, WZ - 0.05)
for u in (-2.6, 2.6): wing += bay(WX + u, 0.45, 1.3, 2.7, f) + bay(WX + u, 4.05, 1.25, 1.95, f) + [S(0.11, 0.13, 0.08, WX + u, 6.05, f + 0.06, GILT, n=7)]
wing += bay(WX, 4.05, 1.5, 1.95, f) + [B(0.32, 5.9, 0.14, WX + u, 0.3, f + 0.02, PALE) for u in (-3.62, -1.45, 1.45, 3.62)] + [B(0.46, 0.18, 0.24, WX + u, 6.12, f + 0.04, GILT) for u in (-3.62, -1.45, 1.45, 3.62)] + [S(0.24, 0.3, 0.22, WX + u, WH + 1.16, WZ - 0.05, GILT, n=8) for u in (-3.6, -1.2, 1.2, 3.6)]
# the door, blue and gold, with a balcony over it
wing += [{"s": "arch", "d": [2.0, 3.05, 0.16], "p": [WX, 0, f], "c": PALE, "n": 9, "r": 0}, {"s": "arch", "d": [1.6, 2.8, 0.1], "p": [WX, 0.02, f + 0.07], "c": "#8fb6cf", "n": 9, "r": 0}, B(0.04, 2.75, 0.04, WX, 0.02, f + 0.13, GILT)] + [B(0.52, h, 0.04, WX + s * 0.38, y, f + 0.12, "#a9cbdf", r=0.02) for s in (-1, 1) for y, h in ((0.25, 0.75), (1.15, 0.85))] + [S(0.045, 0.045, 0.05, WX + s * 0.09, 1.05, f + 0.17, GILT, n=8) for s in (-1, 1)]
wing += [B(3.0, 0.14, 0.75, WX, 3.5, f + 0.35, PALE, r=0.02), B(3.0, 0.06, 0.08, WX, 4.32, f + 0.68, GILT, r=0.02), rep(C(0.025, 0.72, WX - 1.44, 3.62, f + 0.68, GILT, n=5), 17, 0.18)] + [S(0.2, 0.15, 0.14, WX - 1.2 + i * 0.3, 3.62, f + 0.6, "leaf", n=7) for i in range(9)] + [S(0.09, 0.09, 0.09, WX - 1.3 + i * 0.2, 3.78 + (i % 2) * 0.08, f + 0.72, (PINK, "white", ROSE)[i % 3], n=6) for i in range(14)]
put(wing, block=False, shadow=False); wall(WX, WZ - 2.1, WW + 0.2, 4.3)
put([B(2.6, 0.08, 0.9, 0, 0, 0, MARBLE, r=0.02)], at=(WX, WZ + 0.55), block=False)
tap("home", "Palace wing", "h-versailles", WX, WZ, [1.8, 3.0, 0.4], "go:versailles.door", [WX, WZ + 0.95])
for s in (-1, 1): put(urn(0, 0, ROSE), at=(WX + s * 1.65, WZ + 0.6), block=[0.5, 0.5]); put([B(1.4, 0.5, 0.5, 0, 0, 0, "hedge", r=0.05)] + blooms([(-0.6 + i * 0.2, 0.22) for i in range(7)], (PINK, "white"), 0.08, 0.42), at=(WX + s * 2.95, WZ + 0.45), block=[1.4, 0.5])
lamps += [{"at": [WX, 2.3, WZ + 2.0], "r": 4.2}, {"at": [2.5, 1.6, -1.6], "r": 3.4}, {"at": [7.6, 2.4, -3.0], "r": 4.6}]

# ---------- the swan pool, with the golden gate behind it ----------
PX, PZ, PA, PB = 21.8, -4.6, 3.0, 1.75
quiet([T(0.14, [[PX + math.cos(a) * PA, 0.14, PZ + math.sin(a) * PB] for a in [i / 24 * 2 * math.pi for i in range(24)]], MARBLE, closed=True, n=2)]); wall(PX, PZ, 4.4, 3.4); wall(PX, PZ, 6.1, 2.0)
tap("swans", "Swans", "fh-swan", PX, PZ, [3.6, 1.7, 1.6], "swans", [PX - 1.7, -2.2])
gate = []
for s in (-1, 1): gate += [B(0.7, 3.2, 0.7, s * 2.3, 0, 0, PALE, r=0.03), B(0.86, 0.16, 0.86, s * 2.3, 3.2, 0, MARBLE, r=0.02), S(0.3, 0.34, 0.3, s * 2.3, 3.34, 0, GILT, n=12), rep(C(0.03, 2.5, s * 1.0 - 0.8, 0.1, 0, GILT, n=5), 9, 0.2), B(1.86, 0.06, 0.06, s * 1.0, 0.5, 0, GILT), B(1.86, 0.06, 0.06, s * 1.0, 2.2, 0, GILT)] + [O(0.24, 0.028, s * (0.45 + i * 0.55), 1.0, 0, GILT, n=12) for i in range(3)] + [T(0.035, [[s * 1.93, 2.6, 0], [s * 1.2, 2.75, 0], [s * 0.6, 3.2, 0], [0, 3.5, 0]], GILT, n=5)] + [K(0.05, 0.2, s * (0.2 + i * 0.2), 2.58, 0, GILT, n=5) for i in range(9)]
gate += [O(0.34, 0.05, 0, 3.3, 0, GILT, n=18), S(0.2, 0.2, 0.06, 0, 3.44, 0, GILT, n=12), S(0.12, 0.16, 0.12, 0, 4.02, 0, GILT, n=8)]
quiet(gate, at=(PX, -8.6)); wall(PX, -8.6, 5.4, 0.5)
for x in (18.6, 25.0): put(cone(0, 0), at=(x, -7.9), block=[0.6, 0.6])
put([B(1.8, 0.62, 0.5, 0, 0, 0, "hedge", r=0.05)], at=(18.6, -8.7), block=[1.8, 0.5])

quiet(blooms([(x + r.random() * 0.5, 4.5 + r.random() * 0.8) for x in [-25.5 + i * 0.75 for i in range(68)] if abs(x) > 1.7], (PINK, "white", LIL, BUT), 0.07, 0.03))

# ---------- ground ----------
GRAVEL, LAWN = "#efe2c8", "grass"
EDGE = "#fbf5e8"
def lawn(x0, z0, x1, z1): return [{"r": [x0 - 0.16, z0 - 0.16, x1 + 0.16, z1 + 0.16], "c": EDGE}, {"r": [x0, z0, x1, z1], "c": LAWN}]
ground = [{"r": [-90, -90, 90, 40], "c": GRAVEL}, *[q for s in (-1, 1) for x0, x1 in ((3.0, 12.6), (14.6, 70)) for z1, z0 in ((-10.0, -15.0), (-16.2, -20.4), (-21.6, -27.6)) for q in lawn(min(s * x0, s * x1), z0, max(s * x0, s * x1), z1)],
          *lawn(-70, 4.0, -1.5, 16), *lawn(1.5, 4.0, 70, 16), {"r": [-70, 3.2, 70, 3.34], "c": EDGE}, {"pts": oval(0, 1.0, 2.5, 1.35), "c": EDGE}, {"pts": oval(0, 1.0, 2.3, 1.2), "c": "#f4d3c9"}, {"pts": oval(0, 1.0, 1.75, 0.9), "c": EDGE}, {"pts": oval(0, 1.0, 1.6, 0.8), "c": GRAVEL},
          {"r": [MX - 0.4, MZ - 0.4, MX + NX * S0 + 0.4, MZ + NZ * S0 + 0.3], "c": "grass2"}, {"r": [MX, MZ, MX + NX * S0, MZ + NZ * S0], "c": "#f3e8d2"},
          *[{"r": [x - 1.7, z - 1.05, x + 1.7, z + 1.05], "c": LAWN} for x in (-12.2, -6.6) for z in (-3.3, -6.6)],
          {"pts": oval(FX, FZ, FA + 0.5, FB + 0.45), "c": "#fbf4e6"}, {"pts": oval(FX, FZ, FA, FB), "c": "#9bdcec", "water": True}, {"pts": oval(PX, PZ, PA + 0.5, PB + 0.45), "c": LAWN}, {"pts": oval(PX, PZ, PA, PB), "c": "#9bdcec", "water": True}]
place = {"kind": "street", "view": {"tall": 7.8, "wide": 5.2, "pitch": 8, "y": 2.7, "portrait": {"tall": 10.4, "wide": 4.9, "pitch": 8, "y": 3.5}}, "sky": {"haze": [16, 60, 0.3], "horizon": -80, "sun": [0.24, 0.36]},
         "id": "fr-versailles", "name": "Versailles", "icon": "f-palace", "area": [-26, -9, 26, 5], "ground": ground, "props": props, "taps": taps, "lamps": lamps, "arrive": {"start": {"at": [0, 1.3]}, "home": {"at": [WX, WZ + 1.3]}}}
townkit.BASIC = townkit.BASIC + tuple({t["icon"] for t in taps})
save(os.path.join(os.path.dirname(__file__), "../src/data/places/fr-versailles.json"), place)
print(sum(len(q.get("parts", [])) for q in props), "parts", len(taps), "taps", "jets", [[round(x, 2), round(z, 2)] for x, z in JETS])
