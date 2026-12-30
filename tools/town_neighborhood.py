"""Garden Lane: an upscale, tree-lined street of six handsome houses and a small green with a fountain.
From the left: a brick townhouse, a Spanish house, the bungalow she can buy, the green, the grand family house she can buy, a cottage under wisteria, a mid-century house, the food market (town_food.py). x -26…64, z -4…2.4; the houses stand at z = FZ."""
import math, random
from townkit import *

r = random.Random(28)
props, taps, lamps = [], [], []
SP, SU, AU, WI = ["spring"], ["summer"], ["autumn"], ["winter"]
WARM = ["spring", "summer", "autumn"]
FZ = -4.7
WHITE, CREAM, BRONZE, CEDAR, CEDAR2, INK, BRASS = "#fffaf3", "#fbf1e2", "#4b434f", "#cf9563", "#b97f50", "#33423f", "#e0ac4e"
STONE, STONE2 = "#e6dccf", "#d3c6b8"
LIT = ("#ffdf9a", "#ffe9b8", "#ffd3a0", "#ffe2ac")
def put(parts=None, **k): props.append(prop(parts, **k))
def quiet(parts=None, **k): props.append(prop(parts, block=False, shadow=False, **k))
def wall(x, z, w, d): props.append(prop([B(0.1, 0.1, 0.1, 0, -0.4, 0, "soil")], at=(x, z), block=[w, d], shadow=False))


# ---------- building pieces: x to the right, y up, z = 0 is the front wall ----------
def slope(w, t, e, k, x, c, **o):
    """A slab of roof from the eave e = (y, z) up to the ridge k = (y, z)."""
    dy, dz = k[0] - e[0], e[1] - k[1]
    return B(w, t, math.hypot(dy, dz), x, (e[0] + k[0]) / 2 - t / 2, (e[1] + k[1]) / 2, c, e=[math.degrees(math.atan2(dy, dz)), 0, 0], **o)
def pitch(d, t, e, k, z, c, **o):
    """A slab that falls sideways, from the ridge k = (x, y) to the eave e = (x, y)."""
    dy, dx = k[1] - e[1], e[0] - k[0]
    return B(math.hypot(dx, dy), t, d, (e[0] + k[0]) / 2, (e[1] + k[1]) / 2 - t / 2, z, c, e=[0, 0, -math.degrees(math.atan2(dy, dx))], **o)
def gable(w, h, d, x, y, z, c, **o): return F("tri", w, h, d * 1.5, x, y + h / 2, z, c, n=1, e=[0, 0, 180], **o)


def pane(x, y, w, h, z=0.0, fr=WHITE, nx=2, ny=2, sill=None, dress=None, edge=0.09, bar=0.035, tint=None):
    """A window with real depth: frame, glass, bars, and a glimpse of what is inside."""
    t = tint or LIT[r.randrange(4)]
    p = [B(w + edge * 2, h + edge * 2, 0.09, x, y - edge, z + 0.01, fr), B(w, h, 0.05, x, y, z + 0.045, t, g="pane")]
    p += [B(bar, h, 0.04, x - w / 2 + (i + 1) * w / nx, y, z + 0.085, fr) for i in range(nx - 1)] + [B(w, bar, 0.04, x, y + (i + 1) * h / ny - bar / 2, z + 0.085, fr) for i in range(ny - 1)]
    if sill: p.append(B(w + edge * 2 + 0.16, 0.07, 0.2, x, y - edge - 0.06, z + 0.08, sill))
    if dress == "sheer": p += [B(w * 0.2, h * 0.97, 0.012, x + s * w * 0.395, y + 0.01, z + 0.075, "#fff6ea") for s in (-1, 1)]
    if dress == "blind": p += [B(w * 0.97, h * 0.3, 0.012, x, y + h * 0.69, z + 0.075, "#fff3e0")]
    return p
def half(x, y, w, z, fr, c=None, spokes=3):
    """A round top for a door or window; y is where the curve begins."""
    p = [F("half", w + 0.2, w + 0.2, 0.13, x, y, z + 0.03, fr, n=10), F("half", w, w, 0.09, x, y, z + 0.065, c or LIT[0], g=None if c else "pane", n=10)]
    for i in range(spokes):
        a = math.radians((i + 1) * 180 / (spokes + 1) - 90)
        p.append(B(0.03, w / 2, 0.03, x + math.sin(a) * w / 4, y + math.cos(a) * w / 4 - w / 4, z + 0.105, fr, e=[0, 0, -math.degrees(a)]))
    return p
SEG = {"0": [[-1, -1], [-1, 1], [1, 1], [1, -1], [-1, -1]], "2": [[-1, 0.8], [0, 1.1], [1, 0.6], [0.6, 0], [-1, -1], [1.1, -1]], "4": [[0.5, -1.1], [0.5, 1.1], [-1, -0.3], [1.1, -0.3]], "6": [[0.7, 1.1], [-0.7, 0.3], [-1, -0.6], [0, -1.1], [1, -0.5], [0, 0.1], [-0.9, -0.4]], "8": [[0, 0], [-0.9, 0.55], [0, 1.1], [0.9, 0.55], [0, 0], [-1, -0.55], [0, -1.1], [1, -0.55], [0, 0]], "3": [[-0.9, 0.9], [0.4, 1.1], [0.8, 0.5], [0, 0.05], [1, -0.5], [0.2, -1.1], [-1, -0.8]]}
def number(s, x, y, z, k=0.09, c=BRASS, down=False):
    """Brass house numbers."""
    return [T(k * 0.17, [[x + (0 if down else (i - (len(s) - 1) / 2) * k * 2.9) + a * k * 0.62, y - (i * k * 2.9 if down else 0) + b * k, z] for a, b in SEG[q]], c, n=2) for i, q in enumerate(s)]
def carriage(x, y, z=0.0, k=1.0, c=INK):
    """A wall lantern."""
    return [B(0.1 * k, 0.24 * k, 0.03, x, y + 0.06 * k, z + 0.02, c), B(0.03, 0.03, 0.2 * k, x, y + 0.3 * k, z + 0.1 * k, c), B(0.15 * k, 0.26 * k, 0.15 * k, x, y, z + 0.2 * k, "#fff0c4", g="glow", r=0.02), K(0.14 * k, 0.12 * k, x, y + 0.26 * k, z + 0.2 * k, c, n=4, e=[0, 45, 0]), B(0.18 * k, 0.03, 0.18 * k, x, y - 0.02, z + 0.2 * k, c), S(0.02, 0.03, 0.02, x, y + 0.37 * k, z + 0.2 * k, c, n=5), H(0.8 * k, x, y + 0.13 * k, z + 0.32 * k)]
def hall(x, y, w, h, z=0.03, c="#f2c998"):
    """What shows behind a door that opens: a warm hallway with a lamp on a table and a picture."""
    return [B(w, h, 0.03, x, y, z, c), B(w, 0.12, 0.04, x, y, z + 0.005, "#a9744d"), B(w * 0.34, h * 0.24, 0.02, x - w * 0.18, y + h * 0.55, z + 0.02, WHITE), B(w * 0.26, h * 0.18, 0.02, x - w * 0.18, y + h * 0.58, z + 0.03, "#8fb3a4"), B(w * 0.5, 0.05, 0.03, x + w * 0.2, y + h * 0.36, z + 0.02, "#a9744d"), B(0.04, h * 0.34, 0.02, x + w * 0.36, y + 0.04, z + 0.02, "#a9744d"), S(w * 0.13, h * 0.055, 0.02, x + w * 0.2, y + h * 0.45, z + 0.03, "#fff0c4", n=9, g="glow"), H(w * 0.9, x, y + h * 0.5, z + 0.1)]
def leaf_door(id, x, y, w, h, c, at, glass=None, panels=2, knob=BRASS, top=False, planks=0):
    """The moving part of a front door, hinged on the left. Its own object, so it can swing."""
    p = [B(w, h, 0.07, w / 2, 0, 0, c, r=0)]
    if top: p.append(F("half", w, w, 0.105, w / 2, h, 0, c, n=9))
    if planks: p += [B(0.02, h + (w * 0.4 if top else 0), 0.02, (i + 1) * w / planks, 0, 0.035, "#6d4128") for i in range(planks - 1)] + [B(w * 0.8, 0.06, 0.02, w * 0.42, k * h, 0.045, INK) for k in (0.14, 0.82)]
    elif panels: p += [q for i in range(panels) for s in (-1, 1) for q in (B(w * 0.32, h * 0.62 / panels, 0.02, w / 2 + s * w * 0.21, 0.14 + i * h * 0.72 / panels, 0.035, c, r=0.01), B(w * 0.25, h * 0.62 / panels - 0.08, 0.02, w / 2 + s * w * 0.21, 0.18 + i * h * 0.72 / panels, 0.045, c, r=0.01))]
    if glass: p += [B(glass[0] + 0.07, glass[1] + 0.07, 0.03, glass[2], glass[3] - 0.035, 0.03, WHITE if panels else BRONZE), B(glass[0], glass[1], 0.03, glass[2], glass[3], 0.045, LIT[0], g="pane")]
    p += [S(0.04, 0.04, 0.04, w * 0.88, h * 0.44, 0.075, knob, n=8), B(0.035, 0.24, 0.02, w * 0.88, h * 0.4, 0.045, knob)]
    props.append(prop(p, at=(at[0] + x - w / 2, y, at[1]), id=id, block=False, shadow=False))
def pot(x, z, k=1.0, c="#d98a6a", y=0, lip=True): return [C(0.2 * k, 0.36 * k, x, y, z, c, top=0.26 * k, n=12)] + ([C(0.285 * k, 0.07 * k, x, y + 0.31 * k, z, c, n=12)] if lip else [])
def topiary(x, z, k=1.0, c="#f5ece0", y=0, balls=2):
    p = pot(x, z, k, c, y) + [C(0.03 * k, 0.9 * k, x, y + 0.3 * k, z, "woodd", n=5)]
    for i in range(balls): p.append(S((0.3 - i * 0.07) * k, (0.27 - i * 0.06) * k, (0.3 - i * 0.07) * k, x, y + (0.42 + i * 0.52) * k, z, "hedge", n=11, g="sway"))
    return p


# ---------- things that grow ----------
GREENS = ("#57b26f", "#469f64", "#6fc37b", "#3f925d")
def heads(n, w, h, d, cols, s=0.075, seed=1, y0=0.12, g="sway"):
    """Flower heads scattered over the front of a mound."""
    q = random.Random(seed); out = []
    for i in range(n):
        a = q.uniform(-1, 1) * 1.45; e = q.uniform(0.12, 1.0); k = s * q.uniform(0.8, 1.25)
        out.append(S(k * 1.1, k * 0.85, k, math.sin(a) * math.cos(e * 1.2) * w, y0 + math.sin(e * 1.35) * h - k, math.cos(a) * math.cos(e * 1.2) * d, cols[i % len(cols)], n=5, g=g))
    return out
def mound(k=1.0, cols=GREENS): return [S(0.42 * k, 0.33 * k, 0.34 * k, 0, -0.03, 0, cols[0], n=9, g="sway"), S(0.3 * k, 0.26 * k, 0.28 * k, -0.34 * k, -0.02, 0.05, cols[1], n=8, g="sway"), S(0.32 * k, 0.27 * k, 0.28 * k, 0.34 * k, -0.02, 0.04, cols[2], n=8, g="sway"), S(0.24 * k, 0.2 * k, 0.2 * k, 0.05, -0.02, 0.24 * k, cols[1], n=8, g="sway")]
def grow(many, spring, summer, autumn, s=0.085, n=20, seed=1):
    """One row of shrubs through the year: two lots of blossom, autumn colour, and evergreen balls under snow with a few red berries."""
    many = [list(m) for m in many]
    n = round(n * 0.8)
    for sea, cols, g in ((SP, spring, GREENS), (SU, summer, GREENS), (AU, autumn, ("#a5a058", "#8f9150", "#c9a552", "#7f8a4e"))): quiet(mound(1, g) + heads(n, 0.58, 0.52, 0.42, cols, s, seed), many=many, season=sea)
    quiet(mound(0.95, ("#5f9a80", "#4f8a72", "#6ba68b", "#4f8a72")) + heads(7, 0.56, 0.46, 0.4, ("#e8505e", "#ff7a7a"), 0.035, seed), many=many, season=WI)
def box_hedge(w, h=0.75, d=0.5):
    n = max(3, round(w / 0.42)); q = random.Random(round(w * 10))
    return [B(w, h, d, 0, 0, 0, "hedge", r=0.07, g="sway")] + [S(0.19, 0.05, 0.2, -w / 2 + (i + 0.5) * w / n, h - 0.05, q.uniform(-0.04, 0.04), "hedge", n=6, g="sway") for i in range(n)] + [S(0.07, 0.06, 0.02, q.uniform(-w / 2 + 0.1, w / 2 - 0.1), q.uniform(0.08, h - 0.15), d / 2 - 0.005, ("#ffffff22", GREENS[2], GREENS[1])[1 + i % 2], n=5, g="sway") for i in range(int(w * 3))]
def ball_box(k=1.0): return [S(0.34 * k, 0.32 * k, 0.34 * k, 0, -0.03, 0, "hedge", n=13, g="sway")] + [S(0.05 * k, 0.04 * k, 0.02, math.sin(a) * 0.27 * k, y * k, math.cos(a) * 0.29 * k, GREENS[2], n=5, g="sway") for a, y in ((-0.7, 0.2), (0.1, 0.13), (0.6, 0.3), (-0.2, 0.36), (0.95, 0.15))]
def cypress(k=1.0): return [C(0.07 * k, 0.4 * k, 0, 0, 0, "woodd", n=6)] + [S(a * k, h * k, a * k, x * k, y * k, 0, c, n=10, g="sway") for a, h, x, y, c in ((0.36, 0.85, 0, 0.2, "#3f8f66"), (0.33, 0.95, 0.03, 1.0, "#4a9c70"), (0.24, 0.85, -0.02, 2.1, "#3f8f66"))]

SEASON_LEAF = ((SP, ("#ffc3d8", "#ffaecb", "#ffd9e6", "#ff9fc0"), "#fff0f5"), (SU, ("#5cb873", "#4aa666", "#77c983", "#3c955c"), "#9adf97"), (AU, ("#f2a452", "#e5834a", "#f8c564", "#d4683f"), "#ffdc8a"))
def big_tree(seed, wide=2.7, base=2.5, tall=2.6, fwd=0.5, n=24):
    """A broad street tree: strong limbs, a leaf canopy in four tones, and bare branches with small lights in winter."""
    q = random.Random(seed); trunk = [C(0.24, 0.5, 0, 0, 0, "#8a6a58", top=0.17, n=9), C(0.17, base - 0.35, 0, 0.45, 0, "#8a6a58", top=0.13, n=9)]; blobs = []; limbs = []
    for i in range(n):
        a = i * 2.39996; e = (i + 0.5) / n; ring = math.sin(math.acos(1 - 1.65 * e) if 1 - 1.65 * e > -1 else math.pi)
        y = base + 0.35 + (1 - e) * tall; w = ring * wide * 0.82 + 0.15; k = 0.58 + 0.28 * q.random() + 0.12 * ring
        blobs.append((math.cos(a) * w, y - 0.45, math.sin(a) * w * 0.62 + fwd * (0.4 + e), k, e))
    ends = [b for i, b in enumerate(blobs) if i % 3 == 0 or b[4] > 0.75]
    for i, (x, y, z, k, e) in enumerate(ends): limbs.append(T(0.075 if i % 2 else 0.06, [[0, base - 0.35 - 0.1 * (i % 3), 0], [x * 0.35, base + 0.35 + (y - base) * 0.3, z * 0.35], [x * 0.75, y * 0.55 + base * 0.45 + 0.35, z * 0.75], [x, y + 0.3, z]], "#8a6a58", n=2))
    for sea, c, hi in SEASON_LEAF:
        p = []
        for i, (x, y, z, k, e) in enumerate(blobs):
            p.append(S(k, k * 0.74, k * 0.86, x, y, z, c[2] if e < 0.25 else c[3] if e > 0.78 else c[i % 2], n=9, g="sway"))
            if z > -0.4:
                for j in range(2 + i % 2):
                    b = q.uniform(-1.2, 1.2); f = q.uniform(-0.2, 1.1); s = q.uniform(0.11, 0.19)
                    p.append(S(s * 1.25, s * 0.8, s, x + math.sin(b) * math.cos(f) * k * 0.9, y + k * 0.74 + math.sin(f) * k * 0.7 - s, z + math.cos(b) * math.cos(f) * k * 0.82, hi if f > 0.6 else c[(i + j) % 4], n=5, g="sway"))
        quiet(p, at=(0, 0), season=sea); props[-1]["_tree"] = seed
    bare = []
    for i, (x, y, z, k, e) in enumerate(blobs):
        bare.append(T(0.028, [[x * 0.5, base * 0.5 + y * 0.5 + 0.2, z * 0.5], [x * 0.85, y + 0.25, z * 0.85], [x * 1.05, y + 0.75, z]], "#8a6a58", n=2)); bare.append(T(0.018, [[x * 0.8, y + 0.2, z * 0.8], [x * 0.95 + 0.25, y + 0.5, z], [x + 0.35, y + 0.95, z]], "#8a6a58", n=2))
        bare.append(S(k * 0.4, 0.08, k * 0.26, x, y + 0.42, z, "#ffffff", n=7))
        for j in range(3): bare.append(S(0.035, 0.04, 0.035, x + q.uniform(-0.4, 0.4), y + q.uniform(0.0, 0.7), z + 0.15, ("warm", "#ffe2a8")[j % 2], n=5, g="glow"))
        if i % 4 == 0: bare.append(H(0.8, x, y + 0.4, z + 0.3, "#d99a55", n=10))
    for i in range(18): bare.append(S(0.03, 0.035, 0.03, math.sin(i * 1.4) * 0.19, 0.4 + i * 0.12, math.cos(i * 1.4) * 0.19, "warm", n=5, g="glow"))
    quiet(bare, at=(0, 0), season=WI); props[-1]["_tree"] = seed
    return trunk + limbs
def trees(spots, **k):
    """The same few trees, turned and sized, along the street."""
    for i, (seed, many) in enumerate(spots):
        t = big_tree(seed, **k)
        for q in props:
            if q.pop("_tree", None) == seed: q.pop("at", None); q["many"] = [list(m) for m in many]
        props.append(prop(t, many=[list(m) for m in many], block=[0.45, 0.45]))


# ---------- the ground ----------
HX = {"brick": -21.4, "spanish": -11.4, "bungalow": 0.0, "green": 11.4, "family": 22.8, "cottage": 35.4, "mid": 45.0}
ground = [
    {"r": [-80, -40, 90, 2.1], "c": "grass"},
    {"r": [-80, -0.85, 90, 2.05], "c": "walk", "c2": "#cdbfca", "pat": "flags"},
    {"r": [-80, 2.05, 90, 4.3], "c": "grass"}, {"r": [-80, 4.3, 90, 4.52], "c": "kerb"}, {"r": [-80, 4.52, 90, 8.2], "c": "road"}, {"r": [-80, 8.2, 90, 8.42], "c": "kerb"}, {"r": [-80, 8.42, 90, 40], "c": "grass"},
    *[{"r": [-42 + i * 3.0, 6.3, -40.6 + i * 3.0, 6.43], "c": "#f7f0f4"} for i in range(45)],
    *[{"r": [6.9 + i * 0.62, 4.6, 7.25 + i * 0.62, 8.0], "c": "#f7f0f4"} for i in range(4)],
    # Mown stripes on the lawns, and the ways to the doors.
    *[{"r": [x0 + i * 1.3, -4.6, x0 + i * 1.3 + 0.65, -1.5], "c": "grass2"} for x0, n in ((-25.4, 7), (-6.4, 10), (16.8, 9), (HX["mid"] - 5.0, 8)) for i in range(n)],
    {"r": [HX["brick"] + 1.6, -3.9, HX["brick"] + 3.0, -0.85], "c": "#d9a08c", "c2": "#c58a78", "pat": "herringbone"},
    {"r": [HX["spanish"] - 1.5, -4.6, HX["spanish"] + 0.7, -0.85], "c": "#eab391", "c2": "#fbe3cd", "pat": "tile"},
    {"pts": [[HX["cottage"] - 1.7, -4.4], [HX["cottage"] - 1.4, -3.0], [HX["cottage"] - 1.8, -1.8], [HX["cottage"] - 1.5, -0.8]], "w": 1.25, "c": "path"},
    # Gravel and big stepping stones in front of the bungalow and the mid-century house.
    {"r": [-2.3, -3.4, -0.1, -0.85], "c": "#e9ddd0"}, *[{"r": [-2.05, -3.3 + i * 0.64, -0.35, -2.82 + i * 0.64], "c": "#fbf6f0"} for i in range(4)],
    {"r": [6.7, 2.05, 9.5, 4.3], "c": "path"}, {"r": [HX["mid"] - 5.3, -6.0, HX["mid"] - 1.9, 4.3], "c": "#ded3da"}, {"r": [HX["mid"] - 3.64, -6.0, HX["mid"] - 3.56, 4.3], "c": "grass2"},
    {"r": [HX["mid"] - 0.9, -4.6, HX["mid"] + 0.9, -0.85], "c": "#e9ddd0"}, *[{"r": [HX["mid"] - 0.7 + (i % 2) * 0.2, -4.3 + i * 0.7, HX["mid"] + 0.5 + (i % 2) * 0.2, -3.8 + i * 0.7], "c": "#fbf6f0"} for i in range(5)],
    # Brick up to the porch of the family house.
    {"r": [HX["family"] - 0.85, -2.3, HX["family"] + 0.85, -0.85], "c": "#dba793", "c2": "#c48e7c", "pat": "herringbone"},
    # The round green.
    {"pts": [[HX["green"] + math.sin(a) * 3.5, -4.3 + math.cos(a) * 2.9] for a in [i * math.pi / 5 for i in range(10)]], "c": "path"},
    {"r": [HX["green"] - 1.3, -2.2, HX["green"] + 1.3, -0.8], "c": "path"},
    {"pts": [[HX["green"] + math.sin(a) * 2.0, -4.3 + math.cos(a) * 1.65] for a in [i * math.pi / 5 for i in range(10)]], "c": "#fbf1e6"},
]


# ---------- 24: the brick townhouse ----------
X = HX["brick"]
BR, BR2 = "#cf8b78", "#f8ead9"
p = [B(7.6, 6.2, 4.0, 0, 0, -2.0, BR, g="brick"), B(7.7, 0.5, 4.1, 0, 0, -2.0, BR2), B(7.76, 0.16, 0.2, 0, 3.1, 0.02, BR2), B(7.9, 0.14, 0.34, 0, 6.02, 0.1, BR2), B(8.1, 0.16, 0.5, 0, 6.16, 0.15, BR2), B(0.13, 0.17, 0.28, -3.68, 5.86, 0.1, BR2, rep=[19, 0.409, 0, 0])]
p += [B(0.4 if i % 2 else 0.56, 0.3, 0.08, s * (3.8 - (0.2 if i % 2 else 0.28)), 0.55 + i * 0.36, 0.01, BR2) for i in range(15) if abs(i - 7) > 0.2 for s in (-1, 1)]
# Slate roof with three little arched dormers and chimneys.
p += [slope(7.7, 0.12, (6.25, 0.1), (8.1, -0.75), 0, "#7f86a3"), B(7.7, 1.8, 3.0, 0, 6.25, -2.2, "#7f86a3"), B(7.8, 0.1, 0.24, 0, 8.05, -0.72, BR2)] + [B(7.7, 0.02, 0.03, 0, 6.5 + i * 0.3, 0.02 - 0.46 * (0.25 + i * 0.3) + 0.09, "#6f7694") for i in range(5)]
for x in (-2.4, 0, 2.4): p += [B(0.95, 1.1, 0.9, x, 6.4, -0.3, BR2), F("half", 1.1, 1.0, 1.2, x, 7.45, -0.3, "#6f7694", n=8), F("half", 0.86, 0.8, 0.1, x, 7.44, 0.14, BR2, n=8)] + pane(x, 6.55, 0.6, 0.78, 0.14, WHITE, 2, 2) + half(x, 7.36, 0.6, 0.13, WHITE, spokes=1)
for x in (-3.1, 3.1): p += [B(0.7, 2.3, 0.8, x, 7.2, -2.2, BR, g="brick"), B(0.84, 0.14, 0.94, x, 9.45, -2.2, BR2), C(0.12, 0.3, x - 0.15, 9.55, -2.2, "#d98f74", n=8), C(0.12, 0.3, x + 0.17, 9.55, -2.2, "#d98f74", n=8)]
for i, x in enumerate((-2.45, 0, 2.45)):
    # Tall sash windows with stone heads and a keystone; flower boxes and slim iron rails.
    p += pane(x, 3.75, 1.05, 1.7, 0.02, WHITE, 2, 4, None, "sheer") + [B(1.5, 0.24, 0.14, x, 5.55, 0.03, BR2), B(0.24, 0.34, 0.2, x, 5.52, 0.04, BR2), B(1.45, 0.1, 0.24, x, 3.58, 0.1, BR2)] + [B(1.35, 0.03, 0.03, x, 4.12, 0.3, INK), B(0.02, 0.44, 0.02, x - 0.66, 3.68, 0.3, INK, rep=[11, 0.132, 0, 0])]
    p += [B(0.36, 1.84, 0.05, x + s * 0.85, 3.68, 0.03, "#3f5a52") for s in (-1, 1)] + [B(0.26, 0.02, 0.02, x + s * 0.85, 3.8, 0.06, "#567268", rep=[8, 0, 0.21, 0]) for s in (-1, 1)]
# A bay window in deep green, and the front door under a fanlight.
p += [B(3.9, 0.62, 0.75, -1.55, 0, 0.37, BR2), B(3.7, 2.2, 0.62, -1.55, 0.62, 0.31, "#3f5a52"), B(3.96, 0.16, 0.84, -1.55, 2.78, 0.4, BR2), slope(3.8, 0.06, (2.92, 0.74), (3.12, 0.06), -1.55, "#7c9c8e"), B(3.8, 0.1, 0.72, -1.55, 0.6, 0.38, BR2)]
for x in (-2.8, -1.55, -0.3): p += pane(x, 0.95, 0.96, 1.45, 0.62, "#3f5a52", 2, 3, None, "sheer", 0.05) + pane(x, 2.47, 0.96, 0.2, 0.62, "#3f5a52", 3, 1, None, None, 0.03, tint="#ffd9a0")
p += [S(0.17, 0.2, 0.05, -1.75, 0.98, 0.71, "#6fb087", n=8), C(0.09, 0.16, -1.75, 0.95, 0.71, WHITE, n=8), C(0.02, 0.36, -0.45, 0.95, 0.71, BRASS, n=5), K(0.17, 0.2, -0.45, 1.28, 0.71, "#fff0c4", n=9, g="glow"), H(0.9, -0.45, 1.4, 0.85)]
DX = 2.3
p += [B(1.75, 0.16, 1.5, DX, 0, 0.75, BR2), B(1.75, 0.16, 1.15, DX, 0.16, 0.57, BR2), B(1.75, 0.14, 0.8, DX, 0.32, 0.4, BR2)] + [B(0.26, 2.55, 0.2, DX + s * 0.76, 0.44, 0.08, WHITE) for s in (-1, 1)] + [B(1.95, 0.3, 0.36, DX, 2.95, 0.14, WHITE), B(2.1, 0.09, 0.46, DX, 3.22, 0.18, WHITE)] + hall(DX, 0.46, 1.06, 2.05) + half(DX, 2.5, 1.0, 0.0, WHITE, spokes=3)
p += carriage(DX - 1.12, 2.0, 0.02, 1.15) + carriage(DX + 1.12, 2.0, 0.02, 1.15) + number("24", DX + 1.14, 1.72, 0.07, 0.085) + [C(0.05, 0.03, DX + 0.76, 1.35, 0.19, BRASS, n=10, e=[90, 0, 0])]
for s in (-1, 1): p += [T(0.025, [[DX + s * 0.84, 1.28, 0.1], [DX + s * 0.84, 1.24, 0.8], [DX + s * 0.84, 0.86, 1.4], [DX + s * 0.84, 0.92, 1.52]], INK, n=3)] + [B(0.022, h, 0.022, DX + s * 0.84, y, z, INK) for y, h, z in ((0.46, 0.8, 0.25), (0.46, 0.79, 0.5), (0.32, 0.86, 0.85), (0.16, 0.88, 1.1), (0.02, 0.88, 1.38))]
quiet(p, at=(X, FZ)); wall(X, FZ - 0.4, 7.8, 1.6); wall(X - 1.55, FZ + 0.4, 3.9, 0.9)
leaf_door("door-brick", DX, 0.46, 1.0, 2.04, "#2f6a5a", (X, FZ + 0.1), None, 3); wall(X + DX, FZ + 0.7, 1.7, 1.4)
quiet(topiary(-1.05, 1.75, 1.0) + topiary(1.05, 1.75, 1.0), at=(X + DX, FZ))
# Ivy up the left corner.
q = random.Random(4); ivy = [(x, y) for y in [i * 0.27 for i in range(19)] for x in [-3.75 + j * 0.27 for j in range(4 - y.__trunc__() // 2 if y < 4.4 else 1)]]
quiet([S(q.uniform(0.13, 0.2), q.uniform(0.12, 0.17), 0.07, X + x + q.uniform(-0.08, 0.08), y, FZ + 0.09, "hedge" if i % 3 else GREENS[i % 4], n=6, g="sway") for i, (x, y) in enumerate(ivy)], at=(0, 0), season=["spring", "summer"])
quiet([S(q.uniform(0.13, 0.2), q.uniform(0.12, 0.17), 0.07, X + x + q.uniform(-0.08, 0.08), y, FZ + 0.09, ("#c94f45", "#e0713f", "#a83f45")[i % 3], n=6, g="sway") for i, (x, y) in enumerate(ivy)], at=(0, 0), season=AU)

# Iron railings with spear tips, for the townhouse.
def railing(w):
    n = round(w / 0.16); return [B(w, 0.035, 0.035, 0, 0.18, 0, INK), B(w, 0.035, 0.035, 0, 0.78, 0, INK), B(0.022, 0.9, 0.022, -w / 2 + 0.05, 0, 0, INK, rep=[n, (w - 0.1) / (n - 1), 0, 0]), K(0.028, 0.1, -w / 2 + 0.05, 0.88, 0, BRASS, n=4, rep=[n, (w - 0.1) / (n - 1), 0, 0])] + [q for s in (-1, 1) for q in (B(0.09, 1.0, 0.09, s * w / 2, 0, 0, INK), S(0.07, 0.07, 0.07, s * w / 2, 1.0, 0, BRASS, n=8))]
quiet(railing(4.9), at=(X - 0.95, -1.15)); wall(X - 0.95, -1.15, 4.9, 0.2); quiet(railing(0.7), at=(X + 3.45, -1.15)); wall(X + 3.45, -1.15, 0.8, 0.2)
quiet(ball_box(1.0), many=[[X - 3.1 + i * 0.86, -1.62] for i in range(6)])
grow([[X - 3.3 + i * 0.95, FZ + 1.35, i * 40, 1.0] for i in range(4)] + [[X + 3.65, -2.6, 0, 0.95], [X + 3.65, -1.9, 60, 0.9]], ("#ffffff", "#ffd0df", "#ffe9ef"), ("#ffffff", "#f6b7cf", "#e9dcff"), ("#e8804f", "#f6bd5f", "#c9575a"), seed=5)
lamps.append({"at": [X + DX, 2.4, FZ + 1.4], "r": 4.2, "col": "#ffcf8a"})


# ---------- 26: the Spanish house ----------
X = HX["spanish"]
ST, ST2, TILE, TEAL = "#fdf3e3", "#f1dfc8", "#d77f5b", "#3f8d8f"
def tiles(w, e, k, x, rows=3):
    """Barrel tiles in overlapping courses."""
    dy, dz = k[0] - e[0], e[1] - k[1]; L = math.hypot(dy, dz) / rows * 1.12; a = math.degrees(math.atan2(dy, dz)); n = round(w / 0.24); out = [slope(w, 0.1, e, k, x, "#b9623f")]
    for i in range(rows):
        t = (i + 0.5) / rows; out.append(C(0.125, L, x - w / 2 + 0.12, e[0] + dy * t - L / 2 + 0.07, e[1] - dz * t, (TILE, "#e08d68", "#cf7650")[i % 3], top=0.105, n=7, r=0.01, e=[90 + a - 2, 0, 0], rep=[n, (w - 0.24) / (n - 1), 0, 0]))
    return out
p = [B(5.6, 5.3, 4.0, -1.5, 0, -2.0, ST), B(5.7, 0.3, 4.1, -1.5, 0, -2.0, ST2), B(5.7, 0.14, 0.3, -1.5, 5.2, 0.1, CEDAR2), B(0.12, 0.14, 0.5, -4.1, 5.08, 0.2, CEDAR2, rep=[14, 0.4, 0, 0])] + tiles(6.1, (5.22, 0.5), (6.6, -2.0), -1.5) + [C(0.12, 6.1, -1.5, 3.55, -2.0, "#cf7650", n=8, e=[0, 0, 90])]
# The lower wing: two open arches and a small roof.
p += [B(3.0, 3.0, 3.4, 2.7, 0, -2.0, ST)] + tiles(3.2, (3.0, 0.72), (3.95, -1.6), 2.72, 2) + [B(3.0, 0.6, 0.55, 2.7, 2.42, 0.2, ST), B(2.9, 2.5, 0.05, 2.7, 0, -0.27, "#e9c7a6")]
for x in (1.3, 2.72, 4.14): p += [B(0.34, 1.9, 0.5, x, 0, 0.2, ST), B(0.44, 0.12, 0.58, x, 1.78, 0.2, ST2), B(0.44, 0.16, 0.58, x, 0, 0.2, ST2)]
for x in (2.01, 3.43): p += [B(1.08, 0.55, 0.5, x, 1.9, 0.18, ST), F("half", 1.1, 1.12, 0.77, x, 1.88, 0.2, "#d9a880", n=10)]
p += [C(0.012, 0.3, 2.01, 2.1, 0.2, INK, n=4), S(0.1, 0.13, 0.1, 2.01, 1.84, 0.2, "#fff0c4", n=8, g="glow"), H(1.1, 2.01, 1.95, 0.5), B(0.9, 0.42, 0.4, 3.4, 0.05, 0.02, TEAL, r=0.05), B(0.8, 0.3, 0.1, 3.4, 0.42, -0.12, "#f7dfc2", r=0.05), S(0.13, 0.12, 0.06, 3.25, 0.46, 0.0, "#f0a24e", n=8)]
# Door in a tiled arch, the arched window, a balcony full of bougainvillea.
DX = -0.4
p += [B(2.0, 0.14, 1.0, DX, 0, 0.5, "#e2a07f"), B(1.7, 1.75, 0.1, DX, 0.14, 0.02, "#fff7ea"), F("half", 1.7, 1.7, 0.15, DX, 1.88, 0.02, "#fff7ea", n=12)] + [B(0.19, 0.19, 0.03, DX + s * 0.74, 0.16 + i * 0.216, 0.07, (TEAL, "#f0b85a")[i % 2], r=0) for s in (-1, 1) for i in range(8)] + [B(0.19, 0.19, 0.03, DX + math.sin(a) * 0.74, 1.8 + math.cos(a) * 0.74, 0.075, (TEAL, "#f0b85a")[i % 2], r=0, e=[0, 0, -math.degrees(a)]) for i, a in enumerate([(j - 5) * 0.283 for j in range(11)])]
p += hall(DX, 0.14, 1.16, 1.74, 0.06) + [F("half", 1.16, 1.16, 0.045, DX, 1.88, 0.06, "#f2c998", n=10)] + carriage(DX - 1.12, 1.75, 0, 1.2) + number("26", DX + 1.12, 1.72, 0.03, 0.095, TEAL) + [C(0.045, 0.03, DX + 1.12, 1.3, 0.03, BRASS, n=10, e=[90, 0, 0])]
p += pane(-3.0, 0.75, 1.3, 1.35, 0.02, CEDAR2, 2, 2, "#e2a07f", "sheer", 0.07) + half(-3.0, 2.1, 1.3, 0.02, CEDAR2, spokes=3) + [T(0.02, [[-3.72 + 0, 0.7, 0.13], [-3.72, 0.55, 0.32], [-3.0, 0.5, 0.4], [-2.28, 0.55, 0.32], [-2.28, 0.7, 0.13]], INK, n=3)]
for x, w in ((-3.2, 0.9), (0.55, 0.7)): p += pane(x, 3.5, w, 1.15, 0.02, CEDAR2, 2, 2, "#e2a07f", "sheer", 0.06) + [B(w * 0.5, 1.26, 0.06, x + s * w * 0.8, 3.44, 0.03, TEAL) for s in (-1, 1)] + [B(w * 0.38, 0.03, 0.02, x + s * w * 0.8, 3.56, 0.065, "#5aa6a6", rep=[7, 0, 0.17, 0]) for s in (-1, 1)]
BX = -1.45
p += pane(BX, 3.2, 1.0, 1.55, 0.02, CEDAR2, 2, 3, None, "sheer", 0.06) + half(BX, 4.72, 1.0, 0.0, CEDAR2, spokes=1) + [B(1.9, 0.12, 0.8, BX, 2.98, 0.4, ST2), B(0.1, 0.24, 0.5, BX - 0.7, 2.76, 0.25, CEDAR2), B(0.1, 0.24, 0.5, BX + 0.7, 2.76, 0.25, CEDAR2), B(1.9, 0.035, 0.035, BX, 3.78, 0.77, INK), B(1.9, 0.03, 0.03, BX, 3.2, 0.77, INK), B(0.022, 0.68, 0.022, BX - 0.92, 3.1, 0.77, INK, rep=[14, 0.1415, 0, 0])] + [O(0.09, 0.012, BX - 0.6 + i * 0.4, 3.5, 0.78, INK, n=10) for i in range(4)] + [B(0.035, 0.035, 0.74, BX + s * 0.93, 3.78, 0.4, INK) for s in (-1, 1)]
quiet(p, at=(X, FZ)); wall(X, FZ - 0.6, 8.8, 2.0)
leaf_door("door-spanish", DX, 0.14, 1.12, 1.74, "#a8673e", (X, FZ + 0.12), None, 0, INK, True, 5)
def spray(cols, leaf, seed, path, n=7, s=0.11):
    """A flowering vine along a path of points."""
    q = random.Random(seed); out = []
    for x, y, z, w in path:
        for i in range(n): k = s * q.uniform(0.8, 1.35); out.append(S(k * 1.15, k * 0.9, k * 0.7, x + q.uniform(-w, w), y + q.uniform(-w, w) * 0.7, z + q.uniform(0, 0.08), leaf if i % 3 == 0 else cols[(i + round(x * 7)) % len(cols)], n=6, g="sway"))
    return out
BOUG = [(-2.35, 0.5, 0.12, 0.2), (-2.3, 1.1, 0.12, 0.18), (-2.2, 1.7, 0.12, 0.22), (-2.05, 2.3, 0.14, 0.26), (-2.1, 2.9, 0.3, 0.3), (-2.3, 3.3, 0.72, 0.24), (-1.9, 3.2, 0.8, 0.28), (-1.4, 3.1, 0.82, 0.22), (-0.9, 3.0, 0.82, 0.28), (-0.6, 3.3, 0.76, 0.24), (-0.55, 2.7, 0.7, 0.18), (-2.3, 2.6, 0.7, 0.18), (-2.5, 3.8, 0.2, 0.2), (-2.4, 4.4, 0.12, 0.2)]
quiet(spray(("#e8468f", "#f467a6", "#d63384"), "#4fa56b", 3, BOUG, 9), at=(X, FZ), season=["spring", "summer"]); quiet(spray(("#e8764a", "#f3a14f", "#d4557a"), "#a59a52", 3, BOUG, 8), at=(X, FZ), season=AU)
quiet(spray(("#6fa58c", "#5b9379"), "#7fb399", 3, BOUG, 5, 0.1) + [S(0.035, 0.04, 0.035, x + (i % 3 - 1) * 0.12, y + 0.05 * (i % 2), z + 0.12, "warm", n=5, g="glow") for x, y, z, w in BOUG for i in range(3)], at=(X, FZ), season=WI)
quiet(cypress(1.25), many=[[X + 4.85, -4.5, 0, 1.35], [X - 4.1, -3.7, 40, 0.8]])
# A low white garden wall with tiled coping; the cat likes it.
def low_wall(w): return [B(w, 0.62, 0.24, 0, 0, 0, ST), B(w + 0.06, 0.07, 0.34, 0, 0.62, 0, TILE)] + [q for s in (-1, 1) for q in (B(0.36, 0.86, 0.36, s * w / 2, 0, 0, ST), B(0.46, 0.08, 0.46, s * w / 2, 0.86, 0, TILE), S(0.14, 0.14, 0.14, s * w / 2, 0.93, 0, ST2, n=10))] + [B(0.2, 0.2, 0.02, -w / 2 + 0.6 + i * 0.5, 0.2, 0.125, TEAL if i % 2 else "#f0b85a", e=[0, 0, 45]) for i in range(int((w - 0.8) / 0.5))]
quiet(low_wall(2.8), many=[[X - 3.0, -1.2], [X + 2.35, -1.2]]); wall(X - 3.0, -1.2, 3.2, 0.36); wall(X + 2.35, -1.2, 3.2, 0.36)
def agave(k=1.0, c=("#7fbf9f", "#69ad8c")): return [K(0.07 * k, 0.6 * k, math.sin(a) * 0.17 * k, 0.05, math.cos(a) * 0.17 * k, c[i % 2], n=4, e=[38 * math.cos(a), 0, -38 * math.sin(a)]) for i, a in enumerate([j * 0.785 for j in range(8)])] + [K(0.06 * k, 0.6 * k, 0, 0.1, 0, c[0], n=4)]
lemon = pot(0, 0, 1.25, "#d98a6a") + [C(0.05, 0.9, 0, 0.4, 0, "woodd", n=6), S(0.52, 0.46, 0.48, 0, 1.1, 0, "#58ab6d", n=12, g="sway"), S(0.3, 0.28, 0.28, 0.3, 1.05, 0.15, "#6fc07c", n=9, g="sway"), S(0.3, 0.26, 0.28, -0.28, 1.15, 0.18, "#4a9c62", n=9, g="sway")]
put(lemon + [S(0.075, 0.09, 0.075, x, y, z, "#ffd84f", n=8) for x, y, z in ((-0.35, 1.25, 0.4), (0.1, 1.15, 0.47), (0.42, 1.35, 0.33), (-0.08, 1.6, 0.42), (0.25, 1.75, 0.3))], at=(X + 1.05, -3.4), season=WARM, block=[0.6, 0.6]); put(lemon, at=(X + 1.05, -3.4), season=WI, block=[0.6, 0.6])
quiet(pot(0, 0, 1.0, "#5aa0a0") + move(agave(0.85), 0, 0.32, 0), many=[[X - 1.85, -3.55], [X + 4.0, -3.2]]); quiet(agave(1.1), many=[[X - 3.9, -1.9], [X + 2.9, -1.95], [X + 1.7, -2.4, 30, 0.8]])
grow([[X - 3.4 + i * 0.85, FZ + 0.7, i * 50, 0.9] for i in range(2)] + [[X - 2.9, -1.75, 0, 0.85], [X + 3.7, -1.8, 30, 0.95], [X + 2.1, FZ + 1.1, 0, 0.8], [X + 3.3, FZ + 1.1, 40, 0.85]], ("#ffb199", "#fff0dc", "#ff8f7a"), ("#ff9a5c", "#ffd166", "#f2668f"), ("#f0803f", "#ffc65a", "#b8486a"), seed=9)
lamps.append({"at": [X + DX - 0.6, 2.2, FZ + 1.4], "r": 4.2, "col": "#ffc67e"})


# ---------- 28: the bungalow. White walls, cedar, deep eaves, glass from floor to roof ----------
X = 0.0
ROOF = "#6a6678"
def slats(x0, x1, y, h, z, c=CEDAR): n = round((x1 - x0) / 0.115); return [B(x1 - x0, h, 0.03, (x0 + x1) / 2, y, z, CEDAR2), B(0.09, h, 0.035, x0 + 0.057, y, z + 0.03, c, r=0, rep=[n, (x1 - x0 - 0.114) / (n - 1), 0, 0])]
p = [B(12.8, 2.95, 5.0, 0, 0, -2.5, WHITE), B(13.0, 0.2, 5.1, 0, 0, -2.45, STONE), B(12.9, 0.12, 0.05, 0, 2.72, 0.02, CEDAR)]
p += [slope(14.0, 0.13, (2.86, 1.25), (4.5, -2.6), 0, ROOF), slope(13.9, 0.05, (2.76, 1.2), (4.4, -2.65), 0, CEDAR), B(14.04, 0.2, 0.07, 0, 2.75, 1.34, WHITE), B(14.1, 0.1, 0.24, 0, 4.44, -2.6, "#585466")] + [B(0.045, 0.05, 4.18, -6.85, 3.7, -0.68, "#7b778a", r=0, e=[23.1, 0, 0], rep=[24, 0.5957, 0, 0])]
# The front gable: glass right up to the ridge, cedar around the door.
GX, GWD, GZ = -1.2, 4.7, 0.95
p += [B(GWD, 2.9, 2.6, GX, 0, GZ - 1.3, WHITE), gable(GWD, 2.05, 2.6, GX, 2.88, GZ - 1.3, WHITE), gable(GWD - 0.62, 1.62, 0.05, GX, 2.92, GZ + 0.02, BRONZE), gable(GWD - 0.86, 1.44, 0.05, GX, 2.98, GZ + 0.05, LIT[0], g="pane")]
p += [pitch(4.3, 0.15, (GX + s * 2.85, 2.52), (GX, 5.02), GZ - 1.55, ROOF) for s in (-1, 1)] + [pitch(0.09, 0.26, (GX + s * 2.87, 2.46), (GX, 4.98), GZ + 0.8, WHITE) for s in (-1, 1)] + [pitch(0.7, 0.05, (GX + s * 2.8, 2.46), (GX, 4.88), GZ + 0.38, CEDAR) for s in (-1, 1)]
p += [B(0.05, h, 0.05, GX + x, 2.95, GZ + 0.09, BRONZE) for x, h in ((-1.15, 0.6), (-0.58, 1.1), (0, 1.5), (0.58, 1.1), (1.15, 0.6))] + [B(GWD - 0.3, 0.2, 0.16, GX, 2.74, GZ + 0.06, CEDAR), B(GWD - 0.2, 0.06, 0.2, GX, 2.93, GZ + 0.08, BRONZE)]
p += slats(GX - 2.2, GX - 1.32, 0.2, 2.54, GZ + 0.02) + slats(GX + 1.32, GX + 2.2, 0.2, 2.54, GZ + 0.02) + pane(GX - 0.99, 0.24, 0.5, 2.42, GZ + 0.02, BRONZE, 1, 1, None, None, 0.05) + pane(GX + 0.99, 0.24, 0.5, 2.42, GZ + 0.02, BRONZE, 1, 1, None, None, 0.05)
p += [B(1.36, 2.56, 0.07, GX, 0.2, GZ + 0.02, BRONZE)] + hall(GX, 0.24, 1.2, 2.44, GZ + 0.05) + [B(4.9, 0.2, 1.1, GX, 0, GZ + 0.55, STONE), B(2.6, 0.1, 0.5, GX, 0, GZ + 1.3, "#f3ebe2")]
p += [C(0.012, 0.62, GX, 2.2 + 0.5, GZ + 0.62, BRONZE, n=4)][:0] + [q for x in (-1.76, 1.76) for q in (C(0.05, 0.03, GX + x, 1.72, GZ + 0.07, BRASS, n=10, e=[90, 0, 0]), B(0.03, 0.03, 0.16, GX + x, 1.72, GZ + 0.12, BRASS), S(0.14, 0.14, 0.14, GX + x, 1.6, GZ + 0.27, "#fff3d0", n=13, g="glow"), H(1.2, GX + x, 1.74, GZ + 0.42))] + number("28", GX + 1.76, 1.28, GZ + 0.09, 0.115)
# Left wing: a wide picture window over a cedar planter.
p += pane(-5.0, 0.85, 2.3, 1.62, 0.02, BRONZE, 3, 1, None, "sheer", 0.06) + [B(2.6, 0.42, 0.44, -5.0, 0.2, 0.26, CEDAR, r=0.02), B(2.6, 0.02, 0.02, -5.0, 0.33, 0.485, CEDAR2, rep=[2, 0, 0.13, 0])]
p += [C(0.02, 0.5, -4.6, 1.97, 0.09, BRASS, n=4), S(0.22, 0.17, 0.02, -4.6, 1.72, 0.09, "#fff0c4", n=12, g="glow"), H(1.0, -4.6, 1.88, 0.25), B(0.42, 0.55, 0.02, -5.35, 1.5, 0.08, WHITE), F("half", 0.26, 0.3, 0.02, -5.35, 1.65, 0.1, "#e08d68", n=7)]
# Right wing: a wall of sliding glass, with the living room glowing behind it.
RX = 3.95
p += pane(RX, 0.24, 4.7, 2.3, 0.02, BRONZE, 4, 1, None, None, 0.07, 0.06, "#ffe2ac")
inside = [B(1.7, 0.36, 0.02, -0.75, 0.05, 0, "#e9dccb", r=0.01), B(1.78, 0.36, 0.015, -0.75, 0.3, -0.005, "#d9c6b0", r=0.01), B(0.4, 0.26, 0.02, -1.2, 0.38, 0.006, "#c9785c", r=0.01), B(0.4, 0.26, 0.02, -0.35, 0.38, 0.006, "#7fa08c", r=0.01), T(0.014, [[0.42, 0.03, 0], [0.45, 1.3, 0], [0.1, 1.72, 0], [-0.35, 1.5, 0]], BRASS, n=4), S(0.2, 0.12, 0.02, -0.4, 1.28, 0.005, "#fff3d0", n=12, g="glow"), H(1.4, -0.4, 1.4, 0.15), B(0.7, 0.9, 0.015, -1.55, 1.1, -0.005, WHITE), S(0.2, 0.2, 0.01, -1.6, 1.35, 0.005, "#e7a07e", n=12), S(0.13, 0.2, 0.01, -1.42, 1.25, 0.008, "#8fae9d", n=10)]
inside += [C(0.15, 0.3, 1.05, 0.03, 0, "#f7efe6", top=0.18, n=10), T(0.018, [[1.05, 0.3, 0], [1.1, 0.8, 0], [1.02, 1.35, 0]], "woodd", n=3)] + [F("leaf", 0.24, 0.4, 0.015, 1.05 + dx, y, 0.006, c, n=3, e=[0, 0, a]) for dx, y, a, c in ((-0.24, 0.95, 50, "#5aa673"), (0.26, 1.05, -50, "#6fbb80"), (-0.2, 1.35, 35, "#6fbb80"), (0.22, 1.45, -35, "#5aa673"), (0.0, 1.62, 0, "#4c9565"), (-0.05, 1.15, 10, "#4c9565"))] + [B(0.9, 0.05, 0.02, 1.85, 0.62, 0, "woodl"), B(0.04, 0.6, 0.02, 1.55, 0.03, 0, "woodl"), B(0.04, 0.6, 0.02, 2.15, 0.03, 0, "woodl"), C(0.06, 0.2, 1.8, 0.67, 0, "#8fb3a4", n=8)] + [B(0.3, 2.24, 0.012, s * 2.15, 0.03, 0.004, "#fffaf0") for s in (-1, 1)]
p += move([{**q, "sc": [1, 1, 0.35]} if q["s"] in ("cyl", "ball") else q for q in inside], RX, 0.24, 0.085)
p += [B(5.6, 0.2, 1.35, RX + 0.1, 0, 0.7, CEDAR2)] + [B(5.6, 0.03, 0.21, RX + 0.1, 0.19, 0.13 + i * 0.225, CEDAR, r=0) for i in range(6)] + [B(0.15, 2.62, 0.15, x, 0.2, 1.08, CEDAR) for x in (1.55, 6.55)] + [B(0.15, 2.62, 0.15, -6.55, 0.2, 1.08, CEDAR), B(0.3, 0.2, 0.3, -6.55, 0, 1.08, STONE)]
# A broad stone chimney.
p += [B(1.25, 3.4, 1.0, 4.4, 2.6, -2.9, STONE, g="brick"), B(1.4, 0.14, 1.14, 4.4, 5.95, -2.9, WHITE), B(0.5, 0.3, 0.4, 4.4, 6.05, -2.9, BRONZE)]
quiet(p, at=(X, FZ)); wall(X, FZ - 0.6, 13.0, 2.0); wall(GX - 1.65, FZ + 0.6, 1.7, 1.6); wall(GX + 1.65, FZ + 0.6, 1.7, 1.6); wall(RX + 0.1, FZ + 0.75, 5.6, 1.4); wall(-5.0, FZ + 0.5, 2.7, 0.9)
leaf_door("door-bungalow", GX, 0.24, 1.2, 2.44, CEDAR2, (X, FZ + GZ + 0.13), [0.16, 1.9, 0.3, 0.28], 0)
props[-1]["parts"] += [B(0.045, 1.3, 0.05, 1.05, 0.55, 0.08, BRASS), B(0.012, 2.4, 0.01, 0.6, 0.02, 0.036, CEDAR), B(0.012, 2.4, 0.01, 0.82, 0.02, 0.036, CEDAR)]
# Two easy chairs and a table on the deck, big bowls with olive trees, a lantern or two.
chair = [B(0.62, 0.06, 0.6, 0, 0.3, 0, CEDAR), B(0.58, 0.14, 0.56, 0, 0.36, 0.02, "#fff6ea", r=0.05), B(0.58, 0.5, 0.13, 0, 0.42, -0.24, "#fff6ea", r=0.05, e=[-14, 0, 0]), B(0.36, 0.26, 0.1, 0.02, 0.5, -0.12, "#c9785c", r=0.04, e=[-14, 0, 0])] + [B(0.05, 0.54, 0.05, s * 0.32, 0, z, CEDAR) for s in (-1, 1) for z in (-0.26, 0.26)] + [B(0.07, 0.04, 0.62, s * 0.32, 0.53, 0, CEDAR) for s in (-1, 1)]
quiet(move(chair, 3.0, 0.21, FZ + 0.75, 1, 24) + move(chair, 4.9, 0.21, FZ + 0.75, 1, -24) + move([C(0.24, 0.04, 0, 0.38, 0, "#f3ebe2", n=16), C(0.05, 0.38, 0, 0, 0, BRONZE, n=7), C(0.16, 0.03, 0, 0, 0, BRONZE, n=12), C(0.035, 0.08, 0.08, 0.42, 0.05, WHITE, n=8), C(0.05, 0.16, -0.07, 0.42, -0.02, "#8fb3a4", n=8), S(0.09, 0.07, 0.08, -0.07, 0.55, -0.02, "#ffffff", n=7)], 3.95, 0.21, FZ + 0.85), at=(0, 0))
olive = [S(0.42, 0.24, 0.42, 0, 0, 0, "#f3ebe2", n=16), C(0.36, 0.05, 0, 0.42, 0, "#f7f0e8", n=16), T(0.05, [[0, 0.4, 0], [0.06, 0.8, 0.02], [-0.05, 1.25, 0]], "#9a7f6a", n=3), T(0.035, [[0.02, 0.95, 0], [0.22, 1.3, 0.05]], "#9a7f6a", n=3)] + [S(k, k * 0.8, k * 0.9, x, y, z, c, n=10, g="sway") for k, x, y, z, c in ((0.42, -0.08, 1.2, 0, "#93b48f"), (0.3, 0.3, 1.25, 0.08, "#a5c49d"), (0.28, -0.36, 1.25, 0.1, "#83a783"), (0.3, 0.05, 1.65, 0.05, "#a5c49d"), (0.2, 0.02, 1.15, 0.32, "#83a783"))]
put(olive, many=[[1.55, -2.95, 0, 1.05], [-3.95, -2.95, 100, 1.05]], block=[0.8, 0.7]); wall(1.55, -2.95, 0.8, 0.6); wall(-3.95, -2.95, 0.8, 0.6)
# Clean-cut hedge and white hydrangeas; lavender along the walk; ball lights in the grass.
quiet(box_hedge(3.6), many=[[-4.75, -1.25]]); quiet(box_hedge(5.6), many=[[3.5, -1.25]]); wall(-4.75, -1.25, 3.7, 0.55); wall(3.5, -1.25, 5.7, 0.55)
grow([[-6.0 + i * 0.82, -1.95, i * 47, 1.05] for i in range(5)] + [[0.95 + i * 0.84, -1.95, i * 63, 1.05] for i in range(7)] + [[-6.35, FZ + 1.5, 0, 0.9], [-5.5, FZ + 1.15, 60, 0.8], [-4.6, FZ + 1.15, 20, 0.8]], ("#ffffff", "#fff3f6", "#ffdbe7"), ("#ffffff", "#f3f7ff", "#fdf6ff"), ("#e9b48a", "#f6d9b0", "#c98a72"), 0.1, 22, 14)
lav = [q for i in range(11) for x, z, h in ((-0.42 + i * 0.085, 0.1 * math.sin(i * 2.6), 0.36 + 0.07 * math.cos(i * 1.9)),) for q in (C(0.008, h, x, 0, z, "#7fae8a", n=3, g="sway"), S(0.028, 0.09, 0.028, x, h - 0.05, z, ("#a98be8", "#c0a5f2", "#9778d8")[i % 3], n=5, g="sway"))] + [S(0.42, 0.13, 0.17, 0, -0.03, 0, "#8fbf97", n=9, g="sway")]
def tall_grass(c, c2): return [K(0.02, 0.75 + 0.12 * (i % 3), 0.09 * math.sin(i * 2.4), 0, 0.07 * math.cos(i * 2.4), c, n=3, g="sway", e=[7 * math.cos(i * 2.4), 0, -13 * math.sin(i * 2.4)]) for i in range(13)] + [S(0.03, 0.13, 0.03, 0.2 * math.sin(i * 2.4), 0.66 + 0.1 * (i % 3), 0.13 * math.cos(i * 2.4), c2, n=5, g="sway", e=[0, 0, -15 * math.sin(i * 2.4)]) for i in range(8)]
LAVS = [[-2.55, -2.5, 90], [-2.55, -1.75, 90], [0.15, -2.5, 90], [0.15, -1.75, 90]]; quiet(lav, many=LAVS + [[HX["mid"] + 1.3, -1.5, 90], [HX["mid"] + 1.3, -2.4, 90]], season=["spring", "summer"])
GR = [[-6.75, -2.6, 0, 1.2], [-6.9, -1.9, 50, 1.0], [6.75, -2.3, 20, 1.2], [6.95, -1.7, 80, 1.0], [HX["mid"] + 2.0, -3.6, 0, 1.1], [HX["mid"] + 5.1, -3.2, 40, 1.3], [HX["mid"] + 4.6, -2.7, 90, 1.0]]
quiet(tall_grass("#9ccf8e", "#fbe9cf"), many=GR, season=["spring", "summer"]); quiet(tall_grass("#e3c274", "#fff0d0"), many=GR + LAVS, season=AU); quiet(tall_grass("#e8dcc0", "#ffffff"), many=GR + LAVS, season=WI)
glow_ball = [S(0.13, 0.13, 0.13, 0, 0, 0, "#fff3d0", n=12, g="glow"), H(0.9, 0, 0.13, 0.1), H(1.1, 0, 0.02, 0.1, "#ffb866", b=0.8, flat=True)]
quiet(glow_ball, many=[[-2.6, -1.1], [0.2, -1.1], [-2.6, -3.1, 0, 0.9], [0.2, -3.1, 0, 0.9], [HX["mid"] + 1.05, -3.4, 0, 1.3], [HX["mid"] + 1.4, -3.0, 0, 0.9]])
lamps += [{"at": [GX, 2.4, FZ + 2.4], "r": 5.0, "col": "#ffcf8a"}, {"at": [RX, 1.4, FZ + 1.6], "r": 4.6, "col": "#ffcb84"}]
# The mailbox by the path.
quiet([B(0.09, 1.0, 0.09, 0, 0, 0, CEDAR), B(0.3, 0.3, 0.44, 0, 0.98, 0.04, WHITE, r=0.1), B(0.32, 0.04, 0.46, 0, 0.97, 0.04, BRASS), B(0.03, 0.2, 0.08, 0.17, 1.12, 0.08, "#e8705c")] + number("28", 0, 1.15, 0.275, 0.055), at=(0.55, -0.72))


# ---------- the green: a fountain, benches, roses, and the coffee and flower cart ----------
X = HX["green"]
basin = [[0, 0], [1.42, 0], [1.42, 0.1], [1.3, 0.16], [1.3, 0.34], [1.45, 0.42], [1.45, 0.5], [1.26, 0.5], [1.22, 0.36], [0, 0.36]]
f = [L(basin, "#f4ebe2", 28), L([[0, 0.3], [0.34, 0.3], [0.2, 0.5], [0.15, 0.95], [0.24, 1.05], [0.78, 1.22], [0.8, 1.29], [0.7, 1.28], [0.1, 1.18], [0.12, 1.5], [0.2, 1.6], [0.42, 1.68], [0.43, 1.74], [0.36, 1.73], [0, 1.68]], "#f4ebe2", 22), S(0.12, 0.16, 0.12, 0, 1.68, 0, "#f4ebe2", n=12), O(1.44, 0.03, 0, 0.45, 0, "#e3d6c9", n=30, e=[90, 0, 0])]
put(f, at=(X, -4.3), block=[2.9, 2.6]); quiet([C(1.24, 0.02, 0, 0.42, 0, "#8fd6e6", n=26), C(0.7, 0.02, 0, 1.25, 0, "#8fd6e6", n=18)], at=(X, -4.3), season=WARM); quiet([C(1.24, 0.02, 0, 0.42, 0, "#dff1fb", n=26), C(0.7, 0.02, 0, 1.25, 0, "#dff1fb", n=18)], at=(X, -4.3), season=WI)
bench = [B(1.6, 0.045, 0.085, 0, 0.43, -0.16 + i * 0.1, "#5f8f80", r=0.01) for i in range(4)] + [B(1.6, 0.085, 0.04, 0, 0.56 + i * 0.13, -0.25 - i * 0.025, "#5f8f80", r=0.01) for i in range(3)] + [q for s in (-1, 1) for q in (T(0.024, [[s * 0.72, 0, 0.2], [s * 0.72, 0.42, 0.16], [s * 0.72, 0.43, -0.2], [s * 0.72, 0.92, -0.34]], INK, n=3), T(0.024, [[s * 0.72, 0, -0.3], [s * 0.72, 0.42, -0.2]], INK, n=2), T(0.022, [[s * 0.76, 0.42, 0.16], [s * 0.76, 0.66, 0.12], [s * 0.76, 0.68, -0.26]], INK, n=3))]
for i, (x, z, a) in enumerate(((X - 2.75, -3.2, 38), (X + 2.75, -3.2, -38))):
    put(bench, at=(x, z), ry=a, block=[1.7, 0.55])
    taps.append({"id": f"bench{i + 1}", "label": "Sit down", "icon": "seat", "at": [x, 0, z], "box": [1.6, 1.0, 0.7], "ry": a, "stand": [x + math.sin(math.radians(a)) * 0.8, z + math.cos(math.radians(a)) * 0.8], "act": "sit", "seat": {"p": [x + 0.35 * math.cos(math.radians(a)), 0.47, z - 0.35 * math.sin(math.radians(a))], "ry": a}})
# A tall clipped hedge closes it at the back, with rose arches and round trees.
arc = [(X + math.sin(a) * 4.5, -4.6 - math.cos(a) * 2.7, -math.degrees(a)) for a in [(i - 3) * 0.42 for i in range(7)]]
quiet(box_hedge(2.0, 1.5, 0.6), many=[[x, z, a] for x, z, a in arc])
grow([[X + math.sin(a) * 3.75, -4.4 - math.cos(a) * 2.1, i * 50, 1.15] for i, a in enumerate([(j - 4) * 0.4 for j in range(9)])] + [[X - 3.7, -1.75, 0, 1], [X - 2.8, -1.6, 60, 0.95], [X + 2.75, -1.6, 0, 0.95], [X + 3.65, -1.75, 60, 1]], ("#ff9fbd", "#ffffff", "#ffc7a8"), ("#f58aa8", "#fff2e6", "#ffb59c"), ("#d9605a", "#f3b45c", "#a84f68"), 0.095, 20, 21)
wall(X, -7.0, 9.0, 0.6); wall(X - 4.3, -5.4, 0.8, 2.6); wall(X + 4.3, -5.4, 0.8, 2.6)
# Cutting beds in low wooden edges, left of the way in: tulips, then dahlias, then chrysanthemums.
CX2 = X - 4.6
stems = lambda cols, h=0.42, s=0.075: [q for i in range(26) for x, z, k in ((-0.62 + (i % 9) * 0.155 + 0.02 * math.sin(i * 7), -0.24 + (i // 9) * 0.22, h + 0.07 * math.sin(i * 2.9)),) for q in (C(0.011, k, x, 0.1, z, "#5fae72", n=3, g="sway"), S(s, s * 0.95, s, x, k + 0.04, z, cols[i % len(cols)], n=7, g="sway"), S(0.02, 0.12, 0.05, x + 0.05, 0.1, z, "#6fc07c", n=5, g="sway"))]
put([B(1.7, 0.2, 0.06, 0, 0, s * 0.42, CEDAR, r=0.01) for s in (-1, 1)] + [B(0.06, 0.2, 0.84, s * 0.84, 0, 0, CEDAR, r=0.01) for s in (-1, 1)] + [B(1.62, 0.13, 0.78, 0, 0, 0, "#7b5a4c", r=0)], at=(CX2, -2.35), block=[1.8, 0.95])
quiet(stems(("#ff7fa8", "#ffffff", "#ffc34f", "#c48bf0")), at=(CX2, -2.35), season=SP, id="cut"); quiet(stems(("#ff8f6b", "#fff0dc", "#f0588a", "#ffc65a"), 0.5, 0.095), at=(CX2, -2.35), season=SU, id="cut"); quiet(stems(("#e0713f", "#f6bd5f", "#b8486a", "#fff0dc"), 0.4, 0.085), at=(CX2, -2.35), season=AU, id="cut")
quiet(mound(0.8, ("#5f9a80", "#4f8a72", "#6ba68b", "#4f8a72")) + heads(9, 0.46, 0.4, 0.34, ("#e8505e",), 0.04, 3), many=[[CX2 - 0.4, -2.35], [CX2 + 0.4, -2.35, 90]], season=WI)
taps.append({"id": "cut", "label": "Cut flowers", "icon": "cutting", "at": [CX2, 0, -2.35], "box": [1.7, 0.8, 0.9], "stand": [CX2, -1.45], "act": "cut", "season": WARM})
# The cart: espresso machine on the left, buckets of flowers on the right, striped canopy, bulbs.
KX, KZ = X + 5.6 - 0.9, -1.55
CC, CS = "#7fa694", "#fff6ea"
c = [B(2.1, 0.78, 0.84, 0, 0.3, 0, CC, r=0.05), B(1.9, 0.5, 0.02, 0, 0.44, 0.425, "#94b8a7"), B(2.24, 0.06, 1.0, 0, 1.08, 0, CEDAR, r=0.02), B(2.1, 0.03, 0.03, 0, 0.98, 0.43, BRASS), C(0.03, 1.25, 0.96, 1.1, 0.38, BRASS, n=6, mir="xz")]
c += [B(0.234, 0.05, 1.2, -0.936 + i * 0.234, 2.42, 0.06, (CS, "#e58f77")[i % 2], e=[16, 0, 0], r=0.01) for i in range(9)] + [S(0.117, 0.09, 0.02, -0.936 + i * 0.234, 2.17, 0.65, (CS, "#e58f77")[i % 2], n=9) for i in range(9)] + [q for s in (-1, 1) for q in (O(0.3, 0.035, s * 0.62, 0.32, 0.46, INK, n=20), C(0.05, 0.06, s * 0.62, 0.29, 0.46, BRASS, n=8, e=[90, 0, 0]), B(0.6, 0.022, 0.022, s * 0.62, 0.31, 0.46, INK), B(0.022, 0.6, 0.022, s * 0.62, 0.02, 0.46, INK), B(0.44, 0.022, 0.022, s * 0.62, 0.31, 0.46, INK, e=[0, 0, 45]), B(0.44, 0.022, 0.022, s * 0.62, 0.31, 0.46, INK, e=[0, 0, -45]))]
c += [B(0.62, 0.42, 0.42, -0.6, 1.14, 0.0, "#f3ebe2", r=0.05), B(0.64, 0.06, 0.44, -0.6, 1.5, 0.0, BRASS, r=0.02), C(0.035, 0.08, -0.72, 1.24, 0.24, BRASS, n=8), C(0.035, 0.08, -0.48, 1.24, 0.24, BRASS, n=8), B(0.5, 0.04, 0.16, -0.6, 1.14, 0.26, BRONZE), C(0.045, 0.08, -0.72, 1.58, 0, WHITE, n=9), C(0.045, 0.08, -0.6, 1.58, 0, WHITE, n=9), C(0.045, 0.08, -0.48, 1.58, 0, WHITE, n=9), D(0.17, 0.2, 0.17, -0.05, 1.16, 0.1, "#dff2f6", n=14, g="glass"), C(0.19, 0.02, -0.05, 1.14, 0.1, WHITE, n=14), S(0.075, 0.04, 0.06, -0.1, 1.16, 0.12, "#d9964f", n=8), S(0.075, 0.04, 0.06, 0.02, 1.16, 0.08, "#c67d3d", n=8)] + bulbs((-1.0, 2.2, 0.5), (1.0, 2.2, 0.5), 0.12, 8, size=0.04)
def bucket(x, y, z, cols, k=1.0): return [C(0.12 * k, 0.26 * k, x, y, z, "#dfe3e6", top=0.15 * k, n=11)] + [q for i in range(9) for a in (i * 2.4,) for d in (0.035 * k * math.sqrt(i),) for q in (S(0.062 * k, 0.055 * k, 0.062 * k, x + math.sin(a) * d * 1.5, y + (0.42 + 0.05 * (i % 3) - 0.02 * i) * k, z + math.cos(a) * d * 1.3, cols[i % len(cols)], n=6), S(0.05 * k, 0.08 * k, 0.05 * k, x + math.sin(a) * d * 1.7, y + 0.24 * k, z + math.cos(a) * d * 1.5, GREENS[i % 4], n=5))]
def stall(a, b, d, e): return bucket(0.36, 1.14, 0.12, a) + bucket(0.68, 1.14, 0.18, b) + bucket(0.52, 1.14, -0.16, d, 1.15) + bucket(1.45, 0, 0.42, a, 1.25) + bucket(1.85, 0, 0.2, e, 1.4) + bucket(1.5, 0, -0.1, d, 1.5)
quiet(c + [C(0.02, 0.9, 1.33, 1.7, 0.3, BRASS, n=5, e=[0, 0, 90])][:0] + [H(1.8, 0, 1.6, 0.6)], at=(KX, KZ)); wall(KX + 0.35, KZ + 0.05, 3.0, 1.1)
quiet(stall(("#ff8fae", "#ffffff"), ("#ffd15f", "#fff3d0"), ("#c79bf2", "#e9d6ff"), ("#ff7a8f", "#ffc0cb")), at=(KX, KZ), season=SP); quiet(stall(("#ffffff", "#f3f0ff"), ("#ff9a6b", "#ffc48a"), ("#f0588a", "#ff9fc0"), ("#ffc84f", "#ffe39a")), at=(KX, KZ), season=SU); quiet(stall(("#e0713f", "#f6bd5f"), ("#fff0dc", "#f3c9a0"), ("#b8486a", "#d9708a"), ("#f0a040", "#ffd98a")), at=(KX, KZ), season=AU); quiet(stall(("#e8505e", "#ffffff"), ("#ffffff", "#dfeaf2"), ("#c23b4a", "#e8505e"), ("#ffffff", "#e8505e")), at=(KX, KZ), season=WI)
quiet([B(0.05, 0.9, 0.05, s * 0.24, 0, 0, CEDAR, e=[-10, 0, 0]) for s in (-1, 1)] + [B(0.56, 0.66, 0.03, 0, 0.2, 0.03, INK, r=0.01, e=[-10, 0, 0]), C(0.1, 0.16, -0.1, 0.42, 0.06, WHITE, top=0.12, n=12), O(0.05, 0.015, 0.05, 0.5, 0.06, WHITE, n=10), F("flower", 0.17, 0.17, 0.02, 0.12, 0.7, 0.03, "#ff9fbd", n=2)], at=(KX - 1.55, -0.95), ry=18); wall(KX - 1.55, -0.95, 0.5, 0.3)
taps.append({"id": "coffee", "label": "Coffee", "icon": "coffeecart", "at": [KX - 0.55, 0, KZ], "box": [1.1, 2.6, 1.0], "stand": [KX - 0.5, KZ + 1.15], "act": "coffee"}); taps.append({"id": "bunch", "label": "Flowers", "icon": "posy", "at": [KX + 1.1, 0, KZ], "box": [1.8, 1.8, 1.0], "stand": [KX + 1.0, KZ + 1.15], "act": "bunch"})
lamps.append({"at": [KX, 1.9, KZ + 1.1], "r": 4.2, "col": "#ffcf8a"}); lamps.append({"at": [X, 1.6, -2.6], "r": 4.6, "col": "#ffd9a0"})
taps.append({"id": "fountain", "label": "Fountain", "icon": "fountain", "at": [X, 0, -4.3], "box": [2.8, 2.0, 2.4], "stand": [X, -2.55], "act": "fountain"})


# ---------- 30: the family house, the grand one ----------
X = HX["family"]
PL, PL2, RF, WD = "#cbdadd", "#b9cacf", "#59637f", "#5a4a58"
def siding(w, h, x, y, z): return [B(w, 0.018, 0.02, x, y + 0.12, z + 0.004, "#b4c6cb", r=0, rep=[round(h / 0.2), 0, 0.2, 0])]
p = [B(12.0, 5.7, 5.0, 0, 0, -2.5, PL), B(12.1, 0.62, 5.1, 0, 0, -2.5, STONE, g="brick"), *siding(11.9, 5.0, 0, 0.66, 0.0), B(0.22, 5.1, 0.1, -5.92, 0.6, 0.0, WHITE), B(0.22, 5.1, 0.1, 5.92, 0.6, 0.0, WHITE)]
# The long main roof, with fine courses, a white cornice on little blocks, and two chimneys.
p += [slope(12.9, 0.16, (5.62, 0.5), (8.2, -2.5), 0, RF), slope(12.9, 0.16, (5.62, -5.5), (8.2, -2.5), 0, RF), B(12.94, 0.12, 0.26, 0, 8.1, -2.5, "#4a536c"), B(12.9, 0.2, 0.12, 0, 5.46, 0.56, WHITE), B(12.2, 0.18, 0.4, 0, 5.4, 0.18, WHITE), B(0.1, 0.13, 0.22, -5.8, 5.28, 0.16, WHITE, rep=[26, 0.464, 0, 0])] + [slope(12.86, 0.03, (5.68 + i * 0.36, 0.5 - i * 0.419), (5.73 + i * 0.36, 0.442 - i * 0.419), 0, "#6a7593", r=0) for i in range(1, 7)]
for x in (-5.0, 5.0): p += [B(0.95, 3.0, 0.9, x, 6.2, -2.7, "#cf9a86", g="brick"), B(1.1, 0.16, 1.05, x, 9.2, -2.7, WHITE), C(0.13, 0.32, x - 0.2, 9.35, -2.7, "#d98f74", n=8), C(0.13, 0.32, x + 0.2, 9.35, -2.7, "#d98f74", n=8)]
# Two tall front gables with a round window each, and a smaller one over the door.
for gx in (-3.9, 3.9):
    p += [B(3.5, 5.7, 0.9, gx, 0, 0.0, PL), *siding(3.4, 5.0, gx, 0.66, 0.45), gable(3.5, 2.2, 2.6, gx, 5.68, -0.85, PL)] + [pitch(3.3, 0.18, (gx + s * 2.12, 5.24), (gx, 7.92), -1.1, RF) for s in (-1, 1)] + [pitch(0.1, 0.26, (gx + s * 2.13, 5.17), (gx, 7.86), 0.68, WHITE) for s in (-1, 1)] + [B(0.2, 5.1, 0.1, gx + s * 1.68, 0.6, 0.44, WHITE) for s in (-1, 1)] + [B(3.5, 0.14, 0.1, gx, 5.6, 0.47, WHITE)]
    p += [C(0.36, 0.1, gx, 6.4, 0.42, WHITE, n=22, e=[90, 0, 0]), C(0.27, 0.12, gx, 6.39, 0.44, LIT[1], n=20, e=[90, 0, 0], g="pane"), B(0.03, 0.54, 0.03, gx, 6.18, 0.52, WHITE), B(0.54, 0.03, 0.03, gx, 6.435, 0.52, WHITE)]
    p += pane(gx, 3.75, 1.7, 1.35, 0.46, WHITE, 4, 3, WHITE, "sheer", 0.11) + [B(0.42, 1.5, 0.05, gx + s * 1.2, 3.67, 0.47, RF) for s in (-1, 1)] + [B(0.32, 0.02, 0.02, gx + s * 1.2, 3.78, 0.5, "#7a86a6", rep=[8, 0, 0.18, 0]) for s in (-1, 1)] + [B(1.8, 0.2, 0.26, gx, 3.42, 0.6, WHITE, r=0.02)]
# Three windows upstairs in the middle, the center one an arched door to a balcony on the porch roof.
p += pane(-1.35, 3.9, 0.62, 1.2, 0.02, WHITE, 2, 3, WHITE, "sheer", 0.09) + pane(1.35, 3.9, 0.62, 1.2, 0.02, WHITE, 2, 3, WHITE, "sheer", 0.09) + pane(0, 3.3, 1.1, 1.5, 0.02, WHITE, 2, 3, None, "sheer", 0.09) + half(0, 4.78, 1.1, 0.02, WHITE, spokes=3) + [gable(2.2, 1.0, 1.6, 0, 5.72, 0.0, PL)] + [pitch(2.4, 0.14, (s * 1.42, 5.5), (0, 6.86), -0.4, RF) for s in (-1, 1)] + [pitch(0.09, 0.2, (s * 1.43, 5.44), (0, 6.8), 0.92, WHITE) for s in (-1, 1)] + [S(0.16, 0.16, 0.04, 0, 5.95, 0.82, WHITE, n=16), O(0.2, 0.02, 0, 6.11, 0.84, BRASS, n=18)]
# The porch: a deck two steps up, six round columns in pairs, a low roof, a railing above it, lanterns and a ceiling painted sky blue.
PZ, PY = 1.95, 0.34
p += [B(11.0, PY, 1.62, 0, 0, 1.15, STONE), B(11.1, 0.05, 1.7, 0, PY - 0.02, 1.15, "#d9b48c"), B(2.5, 0.23, 0.4, 0, 0, 2.12, STONE2), B(2.7, 0.12, 0.4, 0, 0, 2.42, STONE2), B(11.1, 0.06, 1.7, 0, 2.86, 1.15, "#cfe4ea"), B(11.2, 0.3, 0.22, 0, 2.86, PZ - 0.08, WHITE), slope(11.5, 0.1, (3.14, 2.2), (3.44, 0.45), 0, RF), B(11.5, 0.08, 0.12, 0, 3.1, 2.18, WHITE)]
COLS6 = (-5.2, -4.0 + 0.55, -1.25, 1.25, 3.45, 5.2)
for x in COLS6: p += [C(0.15, 2.3, x, PY + 0.14, PZ - 0.08, WHITE, top=0.12, n=14), B(0.42, 0.14, 0.42, x, PY, PZ - 0.08, WHITE), C(0.18, 0.06, x, PY + 0.14, PZ - 0.08, WHITE, n=14), C(0.18, 0.07, x, 2.7, PZ - 0.08, WHITE, n=14), B(0.4, 0.1, 0.4, x, 2.78, PZ - 0.08, WHITE)]
p += [B(2.9, 0.07, 0.09, 0, 4.12, 1.75, WHITE), B(2.9, 0.06, 0.07, 0, 3.42, 1.75, WHITE), C(0.028, 0.66, -1.32, 3.46, 1.75, WHITE, n=6, rep=[17, 0.165, 0, 0])] + [q for s in (-1, 1) for q in (B(0.15, 0.95, 0.15, s * 1.47, 3.3, 1.75, WHITE), S(0.09, 0.09, 0.09, s * 1.47, 4.24, 1.75, WHITE, n=10))]
p += [F("tri", 3.1, 0.62, 0.2, 0, 3.4, 2.1, WHITE, n=1, e=[0, 0, 180])][:0]
# The way in: double doors under a wide fanlight with glass on both sides.
p += [B(2.9, 2.35, 0.1, 0, PY, 0.1, WHITE), F("half", 1.7, 1.02, 0.16, 0, 2.3, 0.12, WHITE, n=12)] + hall(0, PY + 0.03, 1.44, 1.98, 0.13) + pane(-1.12, PY + 0.5, 0.36, 1.45, 0.12, WHITE, 1, 4, None, None, 0.05) + pane(1.12, PY + 0.5, 0.36, 1.45, 0.12, WHITE, 1, 4, None, None, 0.05) + half(0, 2.36, 1.44, 0.14, WHITE, spokes=5) + carriage(-1.62, 1.75, 0.1, 1.25, BRONZE) + carriage(1.62, 1.75, 0.1, 1.25, BRONZE) + [C(0.012, 0.3, 0, 2.6, 1.2, BRASS, n=4), B(0.24, 0.34, 0.24, 0, 2.28, 1.2, "#fff0c4", g="glow", r=0.02), B(0.28, 0.03, 0.28, 0, 2.6, 1.2, BRASS), B(0.28, 0.03, 0.28, 0, 2.26, 1.2, BRASS), H(1.6, 0, 2.45, 1.4)]
# Tall paned windows on either side, with a glimpse of the rooms: a table set for eight, and a piano lamp.
for gx in (-3.9, 3.9): p += pane(gx, 0.78, 2.3, 1.75, 0.46, WHITE, 6, 4, WHITE, "sheer", 0.12, 0.028)
p += [B(1.3, 0.05, 0.012, -3.9, 1.25, 0.545, "#a9744d", r=0), C(0.012, 0.42, -3.9, 2.1, 0.545, BRASS, n=4)] + [S(0.055, 0.07, 0.015, -3.9 + x, 2.0 + 0.03 * abs(x) * 5, 0.545, "#fff3d0", n=8, g="glow") for x in (-0.3, -0.15, 0, 0.15, 0.3)] + [T(0.01, [[-4.22, 2.06, 0.545], [-3.9, 2.0, 0.545], [-3.58, 2.06, 0.545]], BRASS, n=4), H(1.1, -3.9, 2.05, 0.7), C(0.05, 0.14, -3.9, 1.3, 0.54, "#8fb3a4", n=8, sc=[1, 1, 0.3]), S(0.13, 0.1, 0.02, -3.9, 1.42, 0.545, "#ff9fbd", n=9)] + [B(0.2, 0.42, 0.012, -3.9 + x, 1.0, 0.54, "#d9b48c", r=0.004) for x in (-0.5, -0.17, 0.17, 0.5)]
p += [B(1.0, 0.62, 0.012, 3.75, 0.8, 0.54, "#e9dccb", r=0.005), B(0.32, 0.26, 0.014, 3.5, 1.2, 0.545, "#c9785c", r=0.005), B(0.32, 0.26, 0.014, 4.0, 1.2, 0.545, "#7fa08c", r=0.005), C(0.014, 1.0, 4.7, 0.8, 0.54, BRASS, n=4), K(0.17, 0.22, 4.7, 1.75, 0.54, "#fff0c4", n=10, g="glow", sc=[1, 1, 0.12]), H(1.0, 4.7, 1.9, 0.68)]
p += number("28", 1.62, 1.42, 0.13, 0.1)[:0] + number("30", 0, 3.0, PZ + 0.32, 0.085) + [C(0.045, 0.03, 1.62, 1.18, 0.16, BRASS, n=10, e=[90, 0, 0])]
quiet(p, at=(X, FZ)); wall(X, FZ - 0.5, 12.0, 1.9); wall(X - 3.3, FZ + 1.15, 4.5, 1.7); wall(X + 3.3, FZ + 1.15, 4.5, 1.7)
for id, s in (("door-family", -1), ("door-family2", 1)):
    props.append(prop([B(0.71, 1.98, 0.07, -s * 0.36, 0, 0, RF, r=0), *[q for y, h in ((0.16, 0.5), (0.8, 1.0)) for q in (B(0.5, h, 0.02, -s * 0.36, y, 0.035, "#6f7a99", r=0.01), B(0.4, h - 0.1, 0.02, -s * 0.36, y + 0.05, 0.045, RF, r=0.01))], S(0.04, 0.04, 0.04, -s * 0.66, 0.9, 0.075, BRASS, n=8), B(0.035, 0.3, 0.02, -s * 0.66, 0.8, 0.045, BRASS)], at=(X + s * 0.72, PY + 0.03, FZ + 0.19), id=id, block=False, shadow=False))
# A porch swing with cushions, two rocking chairs, ferns in urns, a doormat.
swing = [B(1.5, 0.05, 0.55, 0, 0.42, 0, WHITE), B(1.42, 0.12, 0.5, 0, 0.46, 0.02, "#cfdbe6", r=0.05), B(1.5, 0.5, 0.05, 0, 0.5, -0.28, WHITE, e=[-8, 0, 0]), B(0.4, 0.34, 0.12, -0.5, 0.56, -0.16, "#f2b8a8", r=0.05, e=[-10, 0, 8]), B(0.4, 0.34, 0.12, 0.52, 0.56, -0.16, "#fff6ea", r=0.05, e=[-10, 0, -8])] + [q for s in (-1, 1) for q in (B(0.05, 0.05, 0.55, s * 0.74, 0.72, 0, WHITE), B(0.05, 0.28, 0.05, s * 0.74, 0.46, 0.24, WHITE), T(0.012, [[s * 0.74, 0.72, 0.2], [s * 0.74, 1.4, 0.0], [s * 0.74, 2.5, 0.0]], BRASS, n=3), T(0.012, [[s * 0.74, 0.72, -0.2], [s * 0.74, 1.4, 0.0]], BRASS, n=2))]
props.append(prop(swing, at=(X + 2.45 + 0.0, PY, FZ + 1.15), id="swing", block=False, shadow=False))
SWX = X + 2.45
taps.append({"id": "swing", "label": "Porch swing", "icon": "seat", "at": [SWX, 0.34, FZ + 1.15], "box": [1.6, 1.3, 0.7], "stand": [SWX, FZ + 2.75], "act": "swing", "seat": {"p": [SWX, 0.34 + 0.56, FZ + 1.2], "ry": 0}})
rocker = [B(0.56, 0.05, 0.52, 0, 0.38, 0, WHITE), B(0.5, 0.09, 0.46, 0, 0.42, 0.01, "#cfdbe6", r=0.03), B(0.06, 0.72, 0.03, -0.2, 0.42, -0.26, WHITE, rep=[5, 0.1, 0, 0], e=[-12, 0, 0]), B(0.6, 0.08, 0.05, 0, 1.06, -0.4, WHITE)] + [q for s in (-1, 1) for q in (T(0.025, [[s * 0.28, 0.08, -0.45], [s * 0.28, 0.02, 0], [s * 0.28, 0.08, 0.42]], WHITE, n=4), B(0.045, 0.6, 0.045, s * 0.28, 0.04, 0.22, WHITE), B(0.045, 0.6, 0.045, s * 0.28, 0.04, -0.22, WHITE), B(0.07, 0.035, 0.56, s * 0.28, 0.62, 0, WHITE))]
urn = [L([[0, 0], [0.16, 0], [0.16, 0.05], [0.07, 0.1], [0.07, 0.2], [0.24, 0.36], [0.27, 0.52], [0.23, 0.52], [0, 0.46]], WHITE, 16)] + [T(0.02, [[0, 0.5, 0], [math.sin(a) * 0.2, 0.82, math.cos(a) * 0.2], [math.sin(a) * 0.42, 0.6 + 0.08 * (i % 2), math.cos(a) * 0.36]], GREENS[i % 4], n=3) for i, a in enumerate([j * 0.57 for j in range(11)])] + [S(0.24, 0.16, 0.22, 0, 0.5, 0, GREENS[0], n=9)]
quiet(move(rocker, -2.45, PY, 1.15, 1, 14) + move(rocker, -4.55, PY, 1.15, 1, -10) + move([C(0.2, 0.04, 0, 0.44, 0, WHITE, n=14), C(0.03, 0.44, 0, 0, 0, WHITE, n=7), C(0.04, 0.12, 0.05, 0.48, 0, "#f0b85a", n=8)], -3.5, PY, 1.15) + move(urn, -1.66, 0, 2.3) + move(urn, 1.66, 0, 2.3) + [B(1.1, 0.02, 0.5, 0, PY + 0.03, 1.0, "#c9a27c")], at=(X, FZ)); wall(X - 1.66, FZ + 2.3, 0.4, 0.4); wall(X + 1.66, FZ + 2.3, 0.4, 0.4)
def picket(w): n = round(w / 0.2); return [B(0.1, 0.62, 0.03, -w / 2 + 0.05, 0.04, 0, WHITE, r=0, rep=[n, (w - 0.1) / (n - 1), 0, 0]), F("tri", 0.1, 0.09, 0.045, -w / 2 + 0.05, 0.705, 0, WHITE, n=1, e=[0, 0, 180], rep=[n, (w - 0.1) / (n - 1), 0, 0]), B(w, 0.06, 0.03, 0, 0.18, -0.03, WHITE), B(w, 0.06, 0.03, 0, 0.48, -0.03, WHITE)] + [B(0.12, 0.85, 0.12, s * w / 2, 0, 0, WHITE) for s in (-1, 1)] + [S(0.075, 0.075, 0.075, s * w / 2, 0.84, 0, WHITE, n=8) for s in (-1, 1)]
# The front garden: box balls beside the path, deep flower beds, a white fence, a gate that stands open.
quiet(ball_box(1.05), many=[[X + s * 1.15, z] for s in (-1, 1) for z in (-1.75,)] + [[X + 4.05, FZ + 2.3], [X - 1.95 - 0.6, FZ + 2.45]])
grow([[X - 4.9 + i * 0.86, FZ + 2.3, i * 47, 1.05] for i in range(3)] + [[X + 4.95, FZ + 2.3, 20, 1.05], [X + 5.75, FZ + 2.2, 70, 1.0]] + [[X + 1.95 + i * 0.86, -1.72, i * 61, 1.05] for i in range(5)] + [[X - 1.95 - i * 0.86, -1.72, i * 61, 1.0] for i in range(4)], ("#ffd3e2", "#ffffff", "#c9b0f5"), ("#a9bdf5", "#c9b7fa", "#ffffff", "#93a9ee"), ("#d9708a", "#e9b48a", "#c9a8d8"), 0.095, 22, 44)
quiet(picket(4.3), many=[[X - 3.5, -1.2], [X + 3.5, -1.2]]); wall(X - 3.5, -1.2, 4.4, 0.2); wall(X + 3.5, -1.2, 4.4, 0.2)
quiet(glow_ball, many=[[X - 0.95, -2.3, 0, 0.7], [X + 0.95, -2.3, 0, 0.7]])
taps.append({"id": "family", "label": "Family house", "icon": "familyhouse", "at": [X, 0, FZ + 0.3], "box": [2.6, 3.0, 0.6], "stand": [X + 0.6, FZ + 2.95], "act": "family"})
lamps += [{"at": [X, 2.0, FZ + 2.8], "r": 4.2, "col": "#ffcf8a"}, {"at": [X - 3.6, 1.8, FZ + 2.8], "r": 2.8, "col": "#ffcb84"}, {"at": [X + 3.6, 1.8, FZ + 2.8], "r": 2.8, "col": "#ffcb84"}]
props.append(prop([B(0.1, 1.0, 0.1, 0, 0, 0, WHITE), B(0.3, 0.3, 0.44, 0, 0.98, 0.04, RF, r=0.1), B(0.32, 0.04, 0.46, 0, 0.97, 0.04, BRASS), B(0.03, 0.2, 0.08, 0.17, 1.12, 0.08, "#e8705c")] + number("30", 0, 1.15, 0.275, 0.055), at=(X + 1.62, -0.72), block=False, shadow=False))


# ---------- 32: the cottage under the wisteria ----------
X = HX["cottage"]
WA, SL, DG = "#fbeade", "#9a93ad", "#6f9d94"
p = [B(7.0, 2.7, 3.8, 0, 0, -1.9, WA), B(7.1, 0.55, 3.9, 0, 0, -1.9, "#d8cabb", g="brick"), slope(7.6, 0.18, (2.58, 0.5), (5.3, -1.9), 0, SL, r=0.05), slope(7.6, 0.18, (2.58, -4.3), (5.3, -1.9), 0, SL), B(7.64, 0.12, 0.3, 0, 5.2, -1.9, "#857e99"), B(7.6, 0.12, 0.08, 0, 2.5, 0.52, WHITE)]
p += [slope(7.62, 0.03, (2.75 + i * 0.44, 0.53 - i * 0.39), (2.8 + i * 0.44, 0.47 - i * 0.39), 0, "#857e99", r=0) for i in range(1, 6)] + [F("tri", 3.8, 2.6, 7.0 * 1.5, 0, 3.95, -1.9, WA, n=1, e=[0, 90, 180])]
# The big front gable on the right, half-timbered softly, with a tall leaded window.
p += [B(3.0, 2.7, 1.6, 1.85, 0, -0.1, WA), B(3.06, 0.55, 1.7, 1.85, 0, -0.1, "#d8cabb", g="brick"), gable(3.0, 2.9, 2.6, 1.85, 2.68, -0.6, WA)] + [pitch(3.4, 0.17, (1.85 + s * 1.85, 2.28), (1.85, 5.86), -0.65, SL) for s in (-1, 1)] + [pitch(0.08, 0.24, (1.85 + s * 1.84, 2.2), (1.85, 5.78), 1.18, WHITE) for s in (-1, 1)]
p += pane(1.85, 0.85, 1.7, 1.4, 0.72, WHITE, 4, 3, WHITE, "sheer", 0.09) + pane(1.85, 3.15, 0.8, 1.0, 0.72, WHITE, 2, 3, WHITE, "sheer", 0.08) + half(1.85, 4.15, 0.8, 0.71, WHITE, spokes=1) + [B(2.0, 0.2, 0.28, 1.85, 0.5, 0.86, DG, r=0.02), B(1.0, 0.18, 0.24, 1.85, 2.84, 0.84, DG, r=0.02)] + [B(0.4, 1.52, 0.05, 1.85 + s * 1.16, 0.79, 0.73, DG) for s in (-1, 1)] + [B(0.3, 0.02, 0.02, 1.85 + s * 1.16, 0.9, 0.76, "#8db5ac", rep=[8, 0, 0.18, 0]) for s in (-1, 1)]
# Arched door under a little porch roof, a round window, a dormer, a stone chimney.
DX = -1.7
p += [B(1.5, 0.14, 0.9, DX, 0, 0.45, "#d8cabb"), B(1.34, 1.55, 0.1, DX, 0.14, 0.02, WHITE), F("half", 1.34, 1.34, 0.15, DX, 1.69, 0.02, WHITE, n=11)] + hall(DX, 0.14, 1.04, 1.55, 0.06) + [F("half", 1.04, 1.04, 0.045, DX, 1.69, 0.06, "#f2c998", n=10)] + carriage(DX + 0.95, 1.6, 0, 1.05) + number("32", DX - 0.92, 1.65, 0.03, 0.085) + [C(0.045, 0.03, DX - 0.92, 1.3, 0.03, BRASS, n=10, e=[90, 0, 0])]
p += [q for q in (C(0.3, 0.1, -3.0, 1.3, 0.0, WHITE, n=20, e=[90, 0, 0]), C(0.22, 0.12, -3.0, 1.29, 0.02, LIT[0], n=18, e=[90, 0, 0], g="pane"), B(0.03, 0.44, 0.03, -3.0, 1.13, 0.09, WHITE), B(0.44, 0.03, 0.03, -3.0, 1.335, 0.09, WHITE))]
p += [B(1.2, 1.1, 1.3, DX, 3.1, -0.35, WA), gable(1.2, 0.85, 1.4, DX, 4.18, -0.35, WA)] + [pitch(1.75, 0.12, (DX + s * 0.86, 3.98), (DX, 5.24), -0.3, SL) for s in (-1, 1)] + [pitch(0.06, 0.16, (DX + s * 0.86, 3.93), (DX, 5.18), 0.58, WHITE) for s in (-1, 1)] + pane(DX, 3.35, 0.66, 0.78, 0.3, WHITE, 2, 2, WHITE, "sheer", 0.07)
p += [B(0.85, 3.2, 0.8, -3.0, 3.6, -2.2, "#d8cabb", g="brick"), B(1.0, 0.14, 0.95, -3.0, 6.75, -2.2, WHITE), C(0.14, 0.32, -3.0, 6.85, -2.2, "#d98f74", n=9)]
quiet(p, at=(X, FZ)); wall(X, FZ - 0.4, 7.2, 1.6); wall(X + 1.85, FZ + 0.45, 3.2, 1.2)
leaf_door("door-cottage", DX, 0.14, 1.0, 1.55, DG, (X, FZ + 0.12), [0.34, 0.44, 0.5, 0.95], 1, BRASS, True)
# Wisteria: a twisting old trunk, a canopy of leaves along the eave, and long flowers hanging from it.
vine = [T(0.075, [[-3.35, 0, 0.35], [-3.2, 0.7, 0.25], [-3.4, 1.4, 0.3], [-3.2, 2.1, 0.4], [-2.6, 2.6, 0.62]], "#9a7d68", n=3), T(0.05, [[-3.3, 0.2, 0.4], [-3.42, 0.9, 0.35], [-3.2, 1.6, 0.42], [-3.3, 2.3, 0.45]], "#8a6d5a", n=3), T(0.045, [[-3.2, 2.2, 0.42], [-2.2, 2.62, 0.66], [-1.0, 2.55, 0.66], [0.2, 2.68, 0.7]], "#9a7d68", n=3), T(0.035, [[-2.6, 2.6, 0.62], [-2.9, 3.4, 0.2], [-2.6, 4.2, -0.3]], "#9a7d68", n=3)]
quiet(vine, at=(X, FZ)); q = random.Random(12); line = [(-3.6 + i * 0.165, 2.5 + 0.14 * math.sin(i * 1.3), 0.62 + 0.09 * math.sin(i * 2.1)) for i in range(25)] + [(-3.0 + 0.14 * math.sin(i * 2.2), 2.8 + i * 0.25, 0.3 - i * 0.2) for i in range(6)] + [(0.35 + i * 0.32, 2.75 + i * 0.0 + 0.1 * math.sin(i), 1.0) for i in range(5)]
def raceme(x, y, z, k, cols, seed): return [S(0.085 * k * (1 - j * 0.2), 0.085 * k, 0.08 * k * (1 - j * 0.2), x + 0.02 * math.sin(seed + j), y - (0.12 + j * 0.125) * k, z + 0.03, cols[min(j, len(cols) - 1)], n=6, g="sway") for j in range(4)]
def wist(cols, leaves, hang): return [S(q.uniform(0.16, 0.24), q.uniform(0.1, 0.15), 0.16, x, y + 0.02, z - 0.04, leaves[i % len(leaves)], n=7, g="sway") for i, (x, y, z) in enumerate(line)] + ([a for i, (x, y, z) in enumerate(line) for a in raceme(x + 0.06 * math.sin(i * 5), y + 0.06, z + 0.08 * (i % 2), q.uniform(0.85, 1.5) * (0.62 if abs(x - DX) < 0.62 and z > 0.4 else 1), cols, i)] if hang else [])
quiet(wist(("#c9b0f5", "#b797ef", "#a27fe4", "#8f6bd8"), ("#7cc487", "#92d293", "#66b377"), True), at=(X, FZ), season=SP); quiet(wist(("#d9c6fa", "#c3a8f3", "#ad8be8", "#9a78dd"), ("#62b073", "#4fa066", "#7cc487"), True), at=(X, FZ), season=SU); quiet(wist((), ("#f0b84f", "#e0893f", "#ffd272", "#c9a24a"), False) + wist((), ("#e59a45", "#f6c763"), False), at=(X, FZ + 0.03), season=AU)
quiet([S(0.035, 0.042, 0.035, x + 0.05 * (j % 2), y - 0.08 - j * 0.11, z + 0.04, ("warm", "#ffe2a8")[j % 2], n=5, g="glow") for i, (x, y, z) in enumerate(line) for j in range(1 + i % 4)] + [H(0.7, x, y - 0.15, z + 0.12, "#d99a55", n=9) for x, y, z in line[::4]] + [S(0.17, 0.07, 0.13, x, y + 0.04, z, "#ffffff", n=7) for x, y, z in line[::2]], at=(X, FZ), season=WI)
# White picket fence with an open gate, roses in front, flowers in the boxes.
quiet(picket(1.4), at=(X - 3.0, -1.2)); quiet(picket(4.4), at=(X + 1.4, -1.2)); wall(X - 3.0, -1.2, 1.5, 0.2); wall(X + 1.4, -1.2, 4.5, 0.2)
quiet(move(picket(1.0), 0, 0, 0, 0.95), at=(X - 0.98, -1.65), ry=78)
grow([[X - 3.2, -1.75, 0, 1], [X - 0.55 + 0, -1.8, 20, 0.95]] + [[X + 0.3 + i * 0.86, -1.75, i * 43, 1.0] for i in range(5)] + [[X + 0.8 + i * 0.8, FZ + 1.4, i * 70, 0.95] for i in range(4)] + [[X - 3.25, FZ + 0.95, 0, 0.85], [X - 0.4, FZ + 0.75, 40, 0.8]], ("#ffd3e2", "#d9c2ff", "#ffffff", "#ffe49a"), ("#ff8fb0", "#ffffff", "#c9a8f5", "#8fb4f2"), ("#e0713f", "#c9a8d8", "#f6bd5f", "#b8486a"), 0.08, 24, 33)
def boxfull(w, cols, seed=2): q = random.Random(seed); return [S(0.12, 0.1, 0.1, -w / 2 + (i + 0.5) * w / 7, 0, 0, GREENS[i % 4], n=7, g="sway") for i in range(7)] + [S(0.06, 0.055, 0.05, -w / 2 + (i + 0.5) * w / 14, 0.1 + q.uniform(-0.05, 0.07), 0.07, cols[i % len(cols)], n=6, g="sway") for i in range(14)]
BOXES = [(X + 1.85, 0.66, FZ + 0.88, 1.9), (X + 1.85, 2.98, FZ + 0.86, 0.95), (-5.0, 0.58, FZ + 0.28, 2.4)] + [(HX["brick"] + x, 3.68, FZ + 0.2, 1.2) for x in (-2.45, 0, 2.45)]
for sea, cols in ((SP, ("#ff9fbd", "#ffffff", "#ffd98a")), (SU, ("#ffffff", "#f0588a", "#ffc0cf")), (AU, ("#f0803f", "#ffc65a", "#c9575a")), (WI, ("#e8505e", "#ffffff"))): quiet([a for i, (x, y, z, w) in enumerate(BOXES) for a in move(boxfull(w, cols, i), x, y, z)], at=(0, 0), season=sea)
lamps.append({"at": [X + DX + 0.5, 2.0, FZ + 1.5], "r": 4.0, "col": "#ffcf8a"})


# ---------- 34: the mid-century house, with a pretty car under its roof ----------
X = HX["mid"]
WAL, WAL2, CORAL = "#b67c56", "#9f6845", "#ef7d62"
p = [B(6.8, 2.6, 4.0, 1.9, 0, -2.0, WAL), B(6.8, 2.6, 0.02, 1.9, 0, 0.01, WAL)] + [B(0.02, 2.6, 0.02, -1.4, 0, 0.02, WAL2, r=0, rep=[27, 0.25, 0, 0])]
# A butterfly roof: two wings that rise outwards; a stone wall runs up through it.
p += [B(6.9, 0.8, 3.6, 1.9, 2.5, -2.0, "#fdf6ec")] + [pitch(5.8, 0.16, (-2.1, 3.75), (1.1, 2.95), -1.66, "#f7efe4"), pitch(5.8, 0.16, (5.9, 4.25), (1.1, 2.95), -1.66, "#f7efe4"), pitch(0.1, 0.22, (-2.14, 3.72), (1.1, 2.9), 1.38, WHITE), pitch(0.1, 0.22, (5.94, 4.22), (1.1, 2.9), 1.38, WHITE), pitch(5.6, 0.05, (5.85, 4.12), (1.1, 2.82), -1.5, CEDAR), pitch(5.6, 0.05, (-2.05, 3.62), (1.1, 2.82), -1.5, CEDAR)]
for i, x in enumerate((2.0, 2.95, 3.9, 4.85)): p += pane(x, 2.68, 0.78, 0.34 + i * 0.22, 0.02, WAL2, 1, 1, None, None, 0.05)
p += [B(0.75, 4.1, 1.1, 1.35, 0, 0.15, STONE, g="brick"), B(0.85, 0.1, 1.2, 1.35, 4.1, 0.15, WHITE)]
# Door in coral with three small lights, breeze blocks, the wide window with a starburst clock.
DX = 0.2
p += [B(1.7, 0.12, 1.2, DX, 0, 0.6, STONE), B(1.4, 2.3, 0.06, DX, 0.12, 0.02, WHITE)] + hall(DX, 0.14, 1.12, 2.14, 0.05) + [B(0.1, 2.3, 0.12, DX + s * 0.64, 0.12, 0.05, WHITE) for s in (-1, 1)] + number("34", 1.35, 2.25, 0.73, 0.14, BRASS, True) + [C(0.045, 0.03, DX - 0.86, 1.3, 0.04, BRASS, n=10, e=[90, 0, 0])]
p += [q for q in (C(0.012, 0.5, DX, 2.62, 0.55, BRASS, n=4),)][:0] + [q for y, z, k in ((2.05, 0.18, 0.12),) for q in (S(k, k, k, DX - 0.86, y - 0.3, z, "#fff3d0", n=12, g="glow"), H(1.0, DX - 0.86, y - 0.15, z + 0.12))]
p += pane(3.4, 0.55, 3.0, 1.75, 0.02, WHITE, 3, 1, None, "sheer", 0.07, 0.05) + [B(0.02, 0.36, 0.012, 3.4, 1.42, 0.085, BRASS, e=[0, 0, a], r=0) for a in range(0, 180, 30)] + [S(0.07, 0.07, 0.03, 3.4, 1.53, 0.08, WHITE, n=10), S(0.24, 0.12, 0.02, 4.1, 1.75, 0.075, "#f0a24e", n=12, g="glow"), H(1.0, 4.1, 1.85, 0.25), C(0.012, 0.4, 4.1, 1.95, 0.08, BRASS, n=4), B(0.8, 0.4, 0.015, 2.75, 0.58, 0.103, "#4f8f92", r=0.005), B(0.86, 0.3, 0.012, 2.75, 0.86, 0.097, "#3f7d80", r=0.005), B(3.2, 0.34, 0.4, 3.4, 0.08, 0.24, STONE)]
# The carport on the left: thin posts, a flat roof, a screen of round blocks at the back.
p += [B(3.9, 0.16, 4.8, -3.55, 2.72, -1.2, "#f7efe4"), B(3.94, 0.2, 0.1, -3.55, 2.68, 1.2, WHITE), B(3.6, 2.7, 0.06, -3.55, 0, -3.5, "#f3dfc6")] + [C(0.045, 2.72, x, 0, z, BRONZE, n=7) for x in (-5.35, -1.75) for z in (1.0, -1.6)] + [q for i in range(6) for j in range(4) for q in (O(0.23, 0.05, -5.05 + i * 0.6, 0.45 + j * 0.6, -3.35, "#fffaf3", n=12),)] + [B(3.7, 0.05, 0.12, -3.55, 0.12 + j * 0.6, -3.38, "#fffaf3") for j in range(5)] + [S(0.13, 0.13, 0.13, -3.55, 2.42, -0.4, "#fff3d0", n=12, g="glow"), H(1.7, -3.55, 2.4, 0.0)]
quiet(p, at=(X, FZ)); wall(X + 1.9, FZ - 0.4, 7.0, 1.6); wall(X + 1.35, FZ + 0.3, 0.9, 0.9); wall(X - 3.6, FZ - 0.2, 3.6, 5.2)
leaf_door("door-mid", DX, 0.14, 1.12, 2.14, CORAL, (X, FZ + 0.12), None, 0); props[-1]["parts"] += [q for i in range(3) for q in (B(0.3, 0.3, 0.02, 0.4, 0.55 + i * 0.5, 0.035, WHITE, e=[0, 0, 45]), B(0.22, 0.22, 0.03, 0.4, 0.59 + i * 0.5, 0.04, LIT[1], e=[0, 0, 45], g="pane"))]
# The car: an open two-seater from no year in particular, powder blue with cream seats.
def motor(a="#a9cfe0", b=WHITE):
    q = [B(1.5, 0.42, 3.3, 0, 0.3, 0, a, r=0.17), S(0.27, 0.2, 1.2, -0.62, 0.42, 0.55, a, n=14), S(0.27, 0.2, 1.2, 0.62, 0.42, 0.55, a, n=14), S(0.27, 0.2, 0.75, -0.62, 0.42, -1.0, a, n=14), S(0.27, 0.2, 0.75, 0.62, 0.42, -1.0, a, n=14), S(0.55, 0.14, 0.95, 0, 0.6, 0.95, a, n=16), B(1.1, 0.26, 1.15, 0, 0.62, -0.45, b, r=0.09), B(0.44, 0.42, 0.18, -0.29, 0.62, -0.72, b, r=0.08, e=[-10, 0, 0]), B(0.44, 0.42, 0.18, 0.29, 0.62, -0.72, b, r=0.08, e=[-10, 0, 0]), B(1.16, 0.2, 0.42, 0, 0.7, -1.2, "#e2c9ae", r=0.09)]
    q += [B(1.14, 0.36, 0.02, 0, 0.78, 0.16, "#dff2f6", g="glass", e=[-24, 0, 0]), T(0.02, [[-0.58, 0.72, 0.24], [-0.56, 1.13, 0.07], [0.56, 1.13, 0.07], [0.58, 0.72, 0.24]], "metal", n=4), O(0.14, 0.018, -0.29, 0.9, -0.06, WAL2, n=14, e=[-24, 0, 0]), B(1.56, 0.1, 0.1, 0, 0.3, 1.66, "metal", r=0.04), B(1.56, 0.1, 0.1, 0, 0.3, -1.66, "metal", r=0.04), S(0.32, 0.13, 0.06, 0, 0.4, 1.63, "metal", n=14), S(0.27, 0.09, 0.07, 0, 0.44, 1.63, BRONZE, n=12), B(0.02, 0.05, 0.7, 0, 0.87, 0.9, "metal", r=0.01)]
    for s in (-1, 1): q += [C(0.15, 0.08, s * 0.6, 0.52, 1.6, "metal", n=14, e=[90, 0, 0]), S(0.12, 0.12, 0.06, s * 0.6, 0.44, 1.65, "#fff6d8", n=12, g="glow"), H(0.7, s * 0.6, 0.56, 1.8, "#ffe9b0")] + [w for z in (1.05, -1.05) for w in (C(0.3, 0.2, s * 0.68, 0.2, z, "#3b3545", n=16, e=[0, 0, 90]), C(0.18, 0.24, s * 0.68, 0.18, z, "#f7f1ea", n=14, e=[0, 0, 90]), C(0.08, 0.26, s * 0.68, 0.17, z, "metal", n=10, e=[0, 0, 90]))]
    return q
put(motor(), at=(X - 3.6, -3.2), ry=20, block=False)
# Plants with character: a big cactus, agaves in gravel, and four plastic flamingos.
quiet([C(0.17, 1.5, 0, 0, 0, "#6fae86", n=10), S(0.17, 0.17, 0.17, 0, 1.33, 0, "#6fae86", n=10), T(0.1, [[0, 0.7, 0], [0.34, 0.75, 0], [0.38, 1.2, 0]], "#7bba92", n=4), T(0.09, [[0, 0.95, 0], [-0.3, 1.0, 0], [-0.33, 1.38, 0]], "#7bba92", n=4), S(0.08, 0.07, 0.08, 0, 1.63, 0, "#ff8fb0", n=7), S(0.06, 0.05, 0.06, 0.38, 1.27, 0, "#ff8fb0", n=7)], many=[[X + 5.0, -3.9, 0, 1.15]]); quiet(agave(1.0, ("#8fc4b4", "#79b1a0")), many=[[X + 1.35, -3.05, 0, 0.9], [X + 2.6, -3.45, 30, 1.1], [X + 4.1, -3.5, 0, 0.9], [X + 3.5, -1.75, 0, 0.8]])
quiet([S(0.2, 0.13, 0.17, 0, -0.03, 0, STONE2, n=8), S(0.13, 0.09, 0.12, 0.24, -0.03, 0.06, "#e9e0d6", n=7)], many=[[X + 1.8, -2.9], [X + 3.3, -3.5, 60, 1.2], [X + 4.6, -2.0, 30, 0.9], [-6.2, -2.7, 0, 1.0], [6.3, -2.7, 90, 1.1]])
quiet(box_hedge(2.9, 0.5, 0.5), many=[[X + 3.4, -1.2]]); wall(X + 3.4, -1.2, 3.0, 0.5)
fl = [C(0.012, 0.52, s * 0.05, 0, 0, "#6b5560", n=4) for s in (-1, 1)] + [S(0.17, 0.12, 0.11, 0, 0.46, 0, "#ff8fae", n=12), S(0.11, 0.07, 0.09, 0.17, 0.52, 0, "#ff7a9e", n=9), T(0.032, [[-0.12, 0.6, 0], [-0.24, 0.78, 0], [-0.13, 0.94, 0], [-0.2, 1.06, 0]], "#ff8fae", n=4), S(0.055, 0.05, 0.045, -0.23, 1.02, 0, "#ff8fae", n=9), K(0.024, 0.11, -0.31, 0.99, 0, "#4b434f", n=6, e=[0, 0, 118]), S(0.01, 0.012, 0.01, -0.245, 1.075, 0.042, "ink", n=5)]
for i, (x, z, a) in enumerate(((2.05, -2.35, 10), (2.75, -2.6, -15), (3.4, -2.3, 170), (4.15, -2.55, 0))): props.append(prop(fl, at=(X + x, z), ry=a, id=f"flamingo{i + 1}", block=False))
taps.append({"id": "flamingos", "label": "Flamingos", "at": [X + 3.1, 0, -2.45], "box": [2.8, 1.3, 0.7], "stand": [X + 2.6, -0.55], "act": "flamingos"})
lamps += [{"at": [X + DX, 2.2, FZ + 1.6], "r": 4.2, "col": "#ffcf8a"}, {"at": [X - 3.55, 2.2, FZ + 0.6], "r": 4.4, "col": "#ffcf8a"}]


# ---------- along the pavement: trees, lamps, bikes, the yard sale, the far side ----------
trees(((3, [[-16.55, -3.2, 0, 1.0], [16.2, -2.3, 22, 1.22], [39.0, -1.45, 0, 0.94]]), (8, [[-26.2, -1.5, 20, 1.02], [7.15, -4.6, 0, 1.05], [50.9, -1.45, -20, 1.0], [30.2, -1.5, -28, 1.0]])), n=21)
back = lambda k: [C(0.16, 1.6, 0, 0, 0, "#8a6a58", n=6)] + [S(a * k, b * k, a * 0.8 * k, x, y, z, c, n=10, g="sway") for a, b, x, y, z, c in ((1.5, 1.3, 0, 1.2, 0, "tree2"), (1.1, 1.0, -1.1, 1.5, 0.2, "tree"), (1.2, 1.0, 1.0, 1.6, 0.1, "tree"), (1.1, 0.95, 0.1, 2.9, 0.2, "tree"), (0.7, 0.6, 0.5, 2.3, 0.9, "tree2"), (0.62, 0.5, -0.9, 2.3, 0.75, "tree2"), (0.55, 0.4, 1.4, 1.55, 0.75, "tree2"))]
quiet(back(1), many=[[-28.6, -8.4, 0, 1.3], [-16.3, -8.6, 40, 1.35], [-6.4, -9.0, 0, 1.15], [-3.6, -10.2, 90, 1.35], [2.6, -10.4, 30, 1.3], [8.2, -9.4, 0, 1.45], [12.2, -11.2, 60, 1.5], [15.6, -9.2, 0, 1.35], [24.8, -9.0, 90, 1.35], [29.4, -10.2, 0, 1.25], [36.0, -9.8, 40, 1.4], [40.2, -8.6, 0, 1.4], [44.6, -10.2, 30, 1.25], [48.6, -9.4, 0, 1.4], [65.4, -7.4, 0, 1.5], [67.6, -4.6, 60, 1.2], [-31.8, -5.4, 0, 1.3], [18.6, -10.4, 0, 1.5], [22.6, -11.0, 50, 1.6]])
# Rooftops and hills beyond, so the street belongs to a town.
def far(x, w, h, c, roof): return [B(w, h, 2.0, x, 0, -16, c), F("tri", w + 0.5, w * 0.55, 3.2, x, h + w * 0.27, -16, roof, n=1, e=[0, 0, 180]), B(0.6, 0.8, 0.05, x - w * 0.2, h * 0.55, -14.98, LIT[0], g="pane"), B(0.6, 0.8, 0.05, x + w * 0.2, h * 0.55, -14.98, LIT[1], g="pane")]
quiet([a for i, x in enumerate(range(-40, 82, 7)) for a in far(x + 1.5 * math.sin(i * 2), 3.6 + (i % 3) * 0.5, 3.6 + (i * 5 % 3) * 0.6, ("#f7e6da", "#e9d9e4", "#dfe6e6", "#f3dfcf")[i % 4], ("#b98a8f", "#9a93ad", "#c99a80")[i % 3])], at=(0, 0))
def hill(x, z, a, h, c): return S(a, h, a * 0.42, x, -h * 0.42, z, c, n=20)
quiet([hill(-34, -33, 18, 7.0, "grass2"), hill(-8, -35, 20, 6.0, "grass"), hill(18, -33, 18, 7.4, "grass2"), hill(44, -34, 19, 6.6, "grass"), hill(68, -32, 16, 6.2, "grass2"), hill(90, -34, 18, 6.8, "grass"), hill(-60, -32, 17, 6.4, "grass")], at=(0, 0))
quiet([a for i, x in enumerate(range(-36, 80, 4)) for k in (1.2 + 0.4 * ((i * 7) % 3) / 2,) for a in (C(0.12, 1.0, x, 0, -12.6 - (i % 2), "woodd", n=5), S(1.5 * k, 1.5 * k, 1.1 * k, x, 0.8, -12.6 - (i % 2), ("tree", "tree2")[i % 2], n=9))], at=(0, 0))
# Lamp posts: a tapered post, a lantern with four panes, and a basket of flowers or a winter wreath.
post = [C(0.13, 0.12, 0, 0, 0, INK, n=10), C(0.09, 0.4, 0, 0.1, 0, INK, top=0.055, n=10), C(0.04, 2.5, 0, 0.45, 0, INK, top=0.032, n=8), S(0.06, 0.05, 0.06, 0, 0.5, 0, BRASS, n=8), S(0.05, 0.045, 0.05, 0, 2.5, 0, BRASS, n=8), C(0.1, 0.05, 0, 2.93, 0, INK, n=6), C(0.1, 0.42, 0, 2.98, 0, "#fff0c4", top=0.15, n=6, g="glow"), K(0.21, 0.2, 0, 3.4, 0, INK, n=6), S(0.03, 0.05, 0.03, 0, 3.58, 0, BRASS, n=6), T(0.02, [[0, 2.6, 0], [0.25, 2.72, 0], [0.5, 2.66, 0], [0.5, 2.55, 0]], INK, n=3), H(1.3, 0, 3.2, 0.15), H(2.2, 0, 0.03, 0, "#ffb866", b=1.4, flat=True)] + [B(0.012, 0.44, 0.012, math.sin(a) * 0.13, 2.97, math.cos(a) * 0.13, INK, r=0) for a in [i * 1.047 for i in range(6)]]
LP = [[-23.6, 2.45], [-14.6, 2.45], [-5.9, 2.45, 180], [3.9, 2.45], [9.7, 2.45, 180], [18.9, 2.45], [27.2, 2.45, 180], [37.4, 2.45], [47.6, 2.45, 180], [53.0, 2.45], [62.2, 2.45, 180]]
put(post, many=LP, block=[0.3, 0.3]); lamps += [{"at": [x[0], 2.9, 2.5], "r": 5.2, "col": "#ffd9a0"} for x in LP]
for m in LP: wall(m[0], m[1], 0.26, 0.26)
def basket(cols, g=GREENS): return [D(0.17, 0.15, 0.17, 0.5, 2.42, 0, "#8a6a58", n=12, e=[180, 0, 0])] + [S(0.13, 0.1, 0.13, 0.5 + math.sin(a) * 0.13, 2.38, math.cos(a) * 0.13, g[i % 4], n=7, g="sway") for i, a in enumerate([j * 1.05 for j in range(6)])] + [S(0.055, 0.05, 0.055, 0.5 + math.sin(a) * (0.12 + 0.08 * (i % 2)), 2.44 + 0.07 * (i % 3) - 0.1 * (i % 2), math.cos(a) * (0.12 + 0.08 * (i % 2)), cols[i % len(cols)], n=6, g="sway") for i, a in enumerate([j * 0.6 for j in range(14)])] + [S(0.045, 0.14, 0.045, 0.5 + s * 0.16, 2.12, 0.08, g[1], n=5, g="sway") for s in (-1, 1)]
quiet(basket(("#ff9fbd", "#ffffff")), many=LP, season=SP); quiet(basket(("#f0588a", "#ffffff", "#c9a8f5")), many=LP, season=SU); quiet(basket(("#f0803f", "#ffc65a"), ("#a5a058", "#c9a552", "#8f9150", "#b98a45")), many=LP, season=AU)
quiet([O(0.2, 0.055, 0.5, 2.36, 0.02, "#4f9272", n=16), F("bow", 0.2, 0.16, 0.04, 0.5, 2.2, 0.07, "#e8505e", n=3)] + [S(0.022, 0.022, 0.022, 0.5 + math.sin(a) * 0.2, 2.34 + math.cos(a) * 0.2, 0.07, "warm", n=5, g="glow") for a in [i * 0.785 for i in range(8)]] + [S(0.03, 0.035, 0.03, math.sin(i * 1.1) * 0.06, 0.6 + i * 0.13, math.cos(i * 1.1) * 0.06, "warm", n=5, g="glow") for i in range(15)], many=LP, season=WI)
# Flowers on the verge between pavement and road, and round the feet of the trees.
VERGE = [x for x in [-25.0 + i * 1.45 for i in range(61)] if not any(abs(x - q[0]) < 0.5 for q in LP) and not HX["mid"] - 5.7 < x < HX["mid"] - 1.5 and not 6.4 < x < 9.6 and not abs(x - 15.3) < 0.8 and abs(x + 17.6) > 1.3]
low = lambda cols, leaf="#6fbf7e": [q for i in range(9) for x, z, h in ((-0.6 + i * 0.15, 0.14 * math.sin(i * 2.4), 0.16 + 0.05 * math.cos(i * 1.7)),) for q in (S(0.085, 0.07, 0.085, x, 0, z, leaf, n=6, g="sway"), S(0.055, 0.05, 0.055, x + 0.02, h, z + 0.02, cols[i % len(cols)], n=5, g="sway"))]
for sea, cols, lf in ((SP, ("#ffd95e", "#ffffff", "#ffb3cb"), "#6fbf7e"), (SU, ("#ffffff", "#c9a8f5", "#ff9fbd"), "#5fae72"), (AU, ("#f0a040", "#c9575a", "#fff0dc"), "#a59a52")): quiet(low(cols, lf), many=[[x, 2.5, 20 * math.sin(x * 3)] for x in VERGE] + [[x + 0.5, 3.75, 90 * math.sin(x), 1.35] for x in VERGE[::3]], season=sea)
quiet(box_hedge(5.0, 0.42, 0.42), many=[[x, 3.15] for x in (-28, -22.4, -11.6, -5.6, 0.4, 13.2, 19.2, 25.2, 36.0, 46.2, 51.9, 61.6)])
quiet([S(0.62, 0.16, 0.3, 0, -0.04, 0, "#ffffff", n=11), S(0.4, 0.13, 0.26, 0.5, -0.04, 0.05, "#eef4ff", n=9)], many=[[x, 2.6, 0, 0.9] for x in VERGE[::2]] + [[x, -1.9, 0, 0.7] for x in (-23.4, -13.9, 26.0)], season=WI)
leafcol = ("#f0954a", "#dd6f4a", "#ffc94d", "#c9553f")
scatter = lambda cols, n=30: [S(q.uniform(0.05, 0.085), 0.012, 0.045, q.uniform(-1.9, 1.9), 0, q.uniform(-1.1, 1.1), cols[i % len(cols)], n=5, e=[0, q.uniform(0, 180), 0]) for i in range(n)]
SC = [[-25, 0.6], [-20.5, 1.0, 40], [-16.4, 0.2], [-12.5, 1.1, 90], [6.6, 0.7, 20], [12, 0.6], [15.4, 1.2, 60], [22, 0.9, 30], [27, 0.2], [31, 1.0, 45], [38.4, 0.5], [44, 1.1, 70], [49.6, 0.4], [55, 0.8, 30], [60.6, 0.5]]
quiet(scatter(leafcol, 26), many=SC, season=AU); quiet(scatter(("#ffc3d8", "#ffaecb", "#fff0f5"), 26), many=SC, season=SP)
quiet([S(0.21, 0.17, 0.21, 0, 0, 0, "#f08a3c", n=14), S(0.13, 0.18, 0.22, 0, 0, 0, "#ffa552", n=10), C(0.03, 0.1, 0, 0.31, 0, "#6f9a4a", n=5)], many=[[HX["brick"] + 1.45, FZ + 1.35, 0, 1.2], [HX["brick"] + 3.2, FZ + 1.7, 40, 0.9], [HX["brick"] + 3.25, FZ + 1.2, 40, 0.7], [HX["cottage"] - 2.6, FZ + 0.85, 0, 1.1], [HX["cottage"] - 2.3, FZ + 1.2, 60, 0.75], [-3.1, FZ + 2.2, 0, 1.0], [HX["mid"] + 1.0, FZ + 0.9, 0, 1.1]], season=AU)
wreath = [O(0.24, 0.065, 0, 0, 0, "#4f9272", n=18), F("bow", 0.22, 0.18, 0.05, 0, -0.22, 0.05, "#e8505e", n=3)] + [S(0.03, 0.03, 0.03, math.sin(a) * 0.24, math.cos(a) * 0.24 - 0.03, 0.06, ("#e8505e", "warm")[i % 2], n=5, g="glow" if i % 2 else None) for i, a in enumerate([j * 0.7 for j in range(9)])]
for hx, x, y, z in ((HX["bungalow"], -1.2 + 1.76, 2.3, FZ + 1.05), (HX["cottage"], 1.85, 2.68, FZ + 1.0), (HX["brick"], -1.55, 3.0, FZ + 0.86), (HX["mid"], 1.35, 3.1, FZ + 0.78), (HX["family"], -3.9, 5.0, FZ + 0.62), (HX["family"], 3.9, 5.0, FZ + 0.62), (HX["family"], 0, 3.86, FZ + 1.85)): quiet(move(wreath, 0, 0, 0), at=(hx + x, y, z), season=WI)
# Strings of lights along the eaves in winter.
def eave(a, b, n): return [S(0.045, 0.055, 0.045, a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n - 0.12 - 0.04 * (i % 2), a[2] + (b[2] - a[2]) * i / n, ("warm", "#ffe2a8", "#fff6d8")[i % 3], n=6, g="glow") for i in range(n + 1)] + [H(0.8, a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n - 0.1, a[2] + 0.1, "#d99a55", n=9) for i in range(1, n, 4)]
quiet(eave((-7.0, 2.8, FZ + 1.32), (-4.1, 2.8, FZ + 1.32), 9) + eave((1.75, 2.8, FZ + 1.32), (7.0, 2.8, FZ + 1.32), 16) + eave((-4.05, 2.5, FZ + 1.75), (-1.2, 5.0, FZ + 1.75), 13) + eave((1.65, 2.5, FZ + 1.75), (-1.2, 5.0, FZ + 1.75), 13), at=(0, 0), season=WI)
quiet(eave((HX["brick"] - 3.9, 6.1, FZ + 0.45), (HX["brick"] + 3.9, 6.1, FZ + 0.45), 24) + eave((HX["spanish"] - 4.5, 5.25, FZ + 0.6), (HX["spanish"] + 1.5, 5.25, FZ + 0.6), 19), at=(0, 0), season=WI)
quiet(eave((HX["mid"] - 2.1, 3.7, FZ + 1.5), (HX["mid"] + 1.1, 2.9, FZ + 1.5), 11) + eave((HX["mid"] + 1.1, 2.9, FZ + 1.5), (HX["mid"] + 5.9, 4.2, FZ + 1.5), 16) + eave((HX["cottage"] + 0.05, 2.3, FZ + 1.28), (HX["cottage"] + 1.85, 5.75, FZ + 1.28), 13) + eave((HX["cottage"] + 3.65, 2.3, FZ + 1.28), (HX["cottage"] + 1.85, 5.75, FZ + 1.28), 13), at=(0, 0), season=WI)

F_ = HX["family"]
quiet(eave((F_ - 5.7, 3.12, FZ + 2.28), (F_ + 5.7, 3.12, FZ + 2.28), 34)[:35] + [q for gx in (-3.9, 3.9) for t in (-1, 1) for q in eave((F_ + gx + t * 2.12, 5.2, FZ + 0.76), (F_ + gx, 7.86, FZ + 0.76), 12)] + [S(0.045, 0.045, 0.045, F_ + x + math.sin(i * 0.9) * 0.16, 0.55 + i * 0.13, FZ + 1.87 + math.cos(i * 0.9) * 0.16, ("warm", "#ffe2a8")[i % 2], n=5, g="glow") for x in COLS6 for i in range(17)] + [S(0.1, 0.09, 0.09, F_ - 1.4 + i * 0.175, 4.12 - 0.12 * math.sin(i * math.pi / 4) ** 2, FZ + 1.8, "#4f9272", n=7) for i in range(17)], at=(0, 0), season=WI)
# The yard sale in front of the cottage's neighbour: a table of finds, a rail of coats, a lamp.
YX, YZ = 25.7 - 1.0, 0
YX = HX["spanish"] - 5.2 + 0.0
yard = [B(1.9, 0.05, 0.75, 0, 0.72, 0, WHITE, r=0.01), B(1.94, 0.3, 0.02, 0, 0.46, 0.385, "#f6cfc4"), B(0.12, 0.3, 0.025, -0.85, 0.46, 0.39, WHITE, rep=[8, 0.243, 0, 0])] + [B(0.05, 0.72, 0.05, s * 0.85, 0, z, CEDAR) for s in (-1, 1) for z in (-0.3, 0.3)]
yard += [C(0.09, 0.03, -0.7, 0.77, 0.05, BRASS, n=10), C(0.015, 0.26, -0.7, 0.78, 0.05, BRASS, n=5), K(0.17, 0.2, -0.7, 1.02, 0.05, "#ffe3b0", n=12), B(0.24, 0.05, 0.3, -0.28, 0.77, 0.08, "#6f9d94", r=0.01), B(0.22, 0.05, 0.28, -0.27, 0.82, 0.08, "#e58f77", r=0.01, e=[0, 10, 0]), C(0.07, 0.2, 0.05, 0.77, -0.05, "#8fb4f2", top=0.05, n=11), S(0.09, 0.07, 0.09, 0.05, 0.8, -0.05, "#8fb4f2", n=11), B(0.36, 0.44, 0.04, 0.44, 0.77, -0.16, BRASS, r=0.01, e=[-10, 0, 0]), B(0.28, 0.36, 0.045, 0.44, 0.81, -0.155, "#fbe3d0", e=[-10, 0, 0]), S(0.08, 0.1, 0.01, 0.44, 0.9, -0.12, "#e8705c", n=10), S(0.09, 0.05, 0.09, 0.42, 0.77, 0.14, "#f0b85a", n=10), C(0.1, 0.12, 0.78, 0.77, 0.08, "#f3ebe2", top=0.12, n=10)] + [S(0.07, 0.09, 0.06, 0.78 + dx, 0.88, 0.08, GREENS[i], n=6) for i, dx in enumerate((-0.07, 0.0, 0.07))]
rail = [T(0.018, [[1.35, 0, 0], [1.35, 1.35, 0], [2.35, 1.35, 0], [2.35, 0, 0]], BRASS, n=5)] + [q for i, c in enumerate(("#e8705c", "#fff0dc", "#7fa694", "#c9a8f5", "#f0b85a")) for q in (B(0.05, 0.62 - 0.07 * (i % 2), 0.36, 1.5 + i * 0.175, 0.66 + 0.07 * (i % 2), 0, c, r=0.02), T(0.007, [[1.5 + i * 0.175, 1.28, 0], [1.5 + i * 0.175, 1.38, 0]], INK, n=2))]
sign = [B(0.04, 1.1, 0.04, -1.35, 0, 0.1, CEDAR), B(0.62, 0.42, 0.03, -1.35, 0.72, 0.13, WHITE, r=0.02), B(0.13, 0.18, 0.02, -1.52, 0.8, 0.155, "#e8705c", e=[0, 0, 20]), S(0.02, 0.02, 0.01, -1.55, 0.94, 0.17, WHITE, n=6), F("heart", 0.15, 0.14, 0.02, -1.2, 0.93, 0.155, "#e8705c", n=5)]
quiet(yard + rail + sign, at=(YX, -1.75), season=WARM); wall(YX + 0.3, -1.75, 3.6, 0.85)
quiet([B(1.9, 0.05, 0.75, 0, 0.72, 0, WHITE, r=0.01), B(1.94, 0.3, 0.02, 0, 0.46, 0.385, "#d9535f"), B(0.12, 0.3, 0.025, -0.85, 0.46, 0.39, WHITE, rep=[8, 0.243, 0, 0]), K(0.2, 0.5, -0.65, 0.77, 0, "#4f9272", n=9), S(0.05, 0.05, 0.05, -0.65, 1.25, 0, BRASS, n=7), C(0.12, 0.3, 0.05, 0.77, 0, "#e9d3b8", n=12), C(0.125, 0.05, 0.05, 1.05, 0, "#e8505e", n=12), B(0.34, 0.24, 0.3, 0.6, 0.77, 0, "#e8505e", r=0.02), B(0.06, 0.25, 0.31, 0.6, 0.77, 0, WHITE)] + [B(0.05, 0.72, 0.05, s * 0.85, 0, z, CEDAR) for s in (-1, 1) for z in (-0.3, 0.3)] + rail + sign, at=(YX, -1.75), season=WI)
taps.append({"id": "yard", "label": "Yard sale", "icon": "yard", "at": [YX, 0, -1.75], "box": [2.0, 1.4, 0.8], "stand": [YX, -0.75], "act": "yard"})

# A leaning city bike by the kerb: code moves it when she rides.
bike = [q for x in (-0.5, 0.5) for q in (O(0.33, 0.022, x, 0.35, 0, BRONZE, n=24), O(0.28, 0.009, x, 0.35, 0, "#e9e0d6", n=18), C(0.03, 0.08, x, 0.31, 0, BRASS, n=8, e=[90, 0, 0]))] + [T(0.022, [[-0.5, 0.35, 0], [-0.22, 0.76, 0], [0.33, 0.7, 0], [0.38, 0.8, 0]], "#e58f77", n=5), T(0.022, [[-0.04, 0.3, 0], [0.12, 0.42, 0], [0.33, 0.66, 0]], "#e58f77", n=5), T(0.022, [[-0.5, 0.35, 0], [-0.04, 0.3, 0], [-0.24, 0.9, 0]], "#e58f77", n=5), T(0.022, [[0.5, 0.35, 0], [0.36, 0.85, 0], [0.32, 1.02, 0]], "#e58f77", n=4), T(0.016, [[0.12, 1.02, 0.25], [0.3, 1.06, 0.12], [0.33, 1.04, 0], [0.3, 1.06, -0.12], [0.12, 1.02, -0.25]], BRONZE, n=4), S(0.14, 0.04, 0.08, -0.26, 0.9, 0, "#a8673e", n=11), C(0.08, 0.02, -0.04, 0.29, 0.05, BRASS, n=12, e=[90, 0, 0]), B(0.32, 0.2, 0.34, 0.62, 0.74, 0, "#e3bd8c", r=0.03), T(0.02, [[-0.84, 0.35, 0], [-0.7, 0.66, 0], [-0.45, 0.72, 0], [-0.2, 0.55, 0]], "#fff6ea", n=5)] + [S(0.07, 0.06, 0.07, 0.62 + math.sin(a) * 0.09, 0.9 + 0.03 * (i % 2), math.cos(a) * 0.1, ("#ffffff", "#ff9fbd", "#7cc487")[i % 3], n=7) for i, a in enumerate([j * 0.9 for j in range(7)])]
props.append(prop(bike, at=(-17.6, 2.72), id="bike", block=False))
# The sign in front of the bungalow; it is taken away once the house is hers.
props.append(prop([B(0.09, 1.7, 0.09, 0, 0, 0, WHITE), B(1.1, 0.08, 0.08, 0.42, 1.5, 0, WHITE), S(0.07, 0.08, 0.07, 0, 1.68, 0, BRASS, n=8), T(0.008, [[0.15, 1.5, 0], [0.15, 1.36, 0]], BRASS, n=2), T(0.008, [[0.75, 1.5, 0], [0.75, 1.36, 0]], BRASS, n=2), B(0.86, 0.6, 0.05, 0.45, 0.77, 0, "#e8705c", r=0.03), F("tri", 0.42, 0.2, 0.03, 0.45, 1.22, 0.035, WHITE, n=1, e=[0, 0, 180]), B(0.3, 0.2, 0.02, 0.45, 0.92, 0.035, WHITE), B(0.08, 0.14, 0.02, 0.45, 0.92, 0.045, "#e8705c"), S(0.09, 0.09, 0.09, -0.1, 1.55, 0.05, "#ff9fbd", n=9), S(0.09, 0.09, 0.09, -0.02, 1.78, 0.05, "#ffe39a", n=9)], at=(-3.25, -0.62), id="sign", block=False)); wall(-3.25, -0.62, 0.3, 0.3)
taps.append({"id": "sign", "label": "Open house", "icon": "forsale", "at": [-2.8, 0, -0.62], "box": [1.1, 1.75, 0.4], "stand": [-2.75, 0.15], "act": "bungalow"})


# ---------- doors and bells ----------
taps.append({"id": "bungalow", "label": "Bungalow", "icon": "bungalow", "at": [-1.2, 0, FZ + 1.1], "box": [1.8, 3.0, 0.5], "stand": [-1.2, FZ + 2.75], "act": "bungalow"})
for k, x, dx, z in (("brick", HX["brick"], 2.3, 1.9), ("spanish", HX["spanish"], -0.4, 1.45), ("cottage", HX["cottage"], -1.7, 1.35), ("mid", HX["mid"], 0.2, 1.65)):
    taps.append({"id": f"bell-{k}", "label": "Ring the bell", "icon": "doorbell", "at": [x + dx, 0, FZ + 0.1], "box": [1.6, 2.6, 0.5], "stand": [x + dx + 0.62, FZ + z], "act": "ring"})
taps.append({"id": "party", "label": "Upstairs", "at": [HX["brick"], 3.6, FZ], "box": [7.0, 2.2, 0.4], "stand": [HX["brick"] - 0.5, 0.2], "act": "party"})
taps.append({"id": "ride", "label": "Ride", "icon": "ride", "at": [-17.6, 0, 2.72], "box": [1.6, 1.2, 0.6], "stand": [-17.6, 1.75], "act": "ride"})

for x in (-28, -22.4, -11.6, -5.6, 0.4, 13.2, 19.2, 25.2, 36.0, 46.2, 51.9, 61.6): wall(x, 3.15, 5.0, 0.42)
PLACE = {"id": "neighborhood", "name": "Garden Lane", "icon": "t-lane", "kind": "street", "road": 8.1, "area": [-26, -3.9, 50.5, 2.4],
         "view": {"tall": 7.8, "wide": 5.4, "pitch": 12, "y": 2.65, "portrait": {"tall": 9.8, "wide": 5.6, "pitch": 11, "y": 3.75}},
         "sky": {"haze": [9, 34, 0.5], "horizon": -36, "sun": [0.24, 0.36]},
         "arrive": {"start": {"at": [-1.2, 0.5]}, "bungalow": {"at": [-1.2, FZ + 3.0]}, "house": {"at": [-1.2, FZ + 3.0]}, "family": {"at": [HX["family"], FZ + 3.1]}, "green": {"at": [HX["green"], -0.4]}},
         "ground": ground, "props": props, "taps": taps, "lamps": lamps}


def write(path):
    import town_food
    town_food.add_lane(PLACE)
    save(path, PLACE)
