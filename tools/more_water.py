"""The water park: a small tropical resort. Slide tower in the middle at the back, lazy river with an island on the left, wave pool and splash pad on the right.
Pools, slides and paths are in src/game/slides.ts; this writes src/data/places/waterpark.json and the things sold there. x -24…24, z -14…5."""
import math, os, random
os.chdir(os.path.dirname(os.path.abspath(__file__)) + "/..")
from townkit import *
import townkit
def slim(o, k=""):
    """Whole degrees and whole centimeters for places are enough, and make the file smaller."""
    if isinstance(o, float) and k in ("e", "p", "pts"): return round(o, 0 if k == "e" else 2)
    return [slim(i, k) for i in o] if isinstance(o, (list, tuple)) else {n: slim(i, n) for n, i in o.items()} if isinstance(o, dict) else o

r = random.Random(5)
props, taps, lamps = [], [], []
W_ = ["winter"]; NOW = ["spring", "summer", "autumn"]
CLAY, CLAYD, CREAM, WOOD, WOODD, TEAL, TEALD, SUN = "#dd8a63", "#bf6a48", "#fff3e2", "#d3a06c", "#a8744a", "#25a9ab", "#157f86", "#ffc75f"
STRAW, STRAWD = "#e8c581", "#cfa35c"
def T(a, pts, c, closed=False, n=3, **k): return townkit.T(a, pts, c, closed, n=1 if len(pts) < 3 else max(1, min(n, round(14 / len(pts)))), **k)
def put(parts=None, **k): props.append(prop(parts, **k))
def quiet(parts=None, **k): props.append(prop(parts, block=False, shadow=False, **k))
def tap(id, label, icon, at, box, stand, act=None, **k): taps.append({"id": id, "label": label, **({"icon": icon} if icon else {}), "at": list(at), "box": list(box), **({"stand": list(stand)} if stand else {}), "act": act or id, **k})
def glow(x, y, z, a=0.7, c="#ffb95e"): return H(a, x, y, z, c, n=12)
def lantern(x, y, z, k=1.0, c="#ffe2ab"):
    """A paper lantern with a wooden rim."""
    return [S(0.13 * k, 0.16 * k, 0.13 * k, x, y - 0.16 * k, z, c, n=10, g="glow"), C(0.06 * k, 0.025 * k, x, y + 0.14 * k, z, WOODD, n=8), glow(x, y, z + 0.05, 0.62 * k)]
def thatch(w, d, h, y, z=0, x=0):
    """A straw roof on a square plan: two soft layers and a knot on top."""
    return [part("cone", [w * 0.71, h], [x, y, z], STRAW, n=4, e=[0, 45, 0], sc=[1, 1, d / w]), part("cone", [w * 0.55, h * 0.74], [x, y + h * 0.33, z], STRAWD, n=4, e=[0, 45, 0], sc=[1, 1, d / w]), S(0.13, 0.12, 0.13, x, y + h * 1.02, z, STRAWD, n=8)]
def smooth(a, b, x): t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t)

ground = [
    {"r": [-70, -60, 70, 40], "c": "grass"},
    *[{"pts": [[x + math.sin(a) * w, z + math.cos(a) * w * 0.34] for a in [i * math.pi / 4 for i in range(8)]], "c": "grass2"} for x, z, w in ((-30, -20, 7), (-12, -19, 6), (8, -21, 8), (27, -18, 7), (34, -8, 6), (-35, -9, 6))],
    {"r": [-26, -16, 26, 9], "c": "#f6dfbd", "c2": "#efd0a4", "pat": "tile"},
    {"r": [-70, 1.75, 70, 5.4], "c": "#e7a37d", "c2": "#dc9069", "pat": "herringbone"},
    {"r": [-70, 1.66, 70, 1.8], "c": CREAM}, {"r": [-70, 5.36, 70, 5.5], "c": CREAM},
    # the island, and little beds of green
    {"pts": [[-10.4, -5.9], [-6, -6.35], [-0.6, -5.9], [-0.1, -4], [-0.6, -2.1], [-5.6, -1.65], [-10.4, -2.1], [-10.9, -4]], "c": "#efd0a4"},
    *[{"pts": [[x + math.sin(a) * w, z + math.cos(a) * d] for a in [i * math.pi / 4 for i in range(8)]], "c": "#7cc47c"} for x, z, w, d in ((-8.6, -9.5, 4.4, 0.62), (0.6, -9.5, 1.8, 0.6), (-23.2, -9.4, 0.9, 1.3), (12.6, -9.2, 3.3, 0.6), (3.2, -5.1, 0.6, 0.9), (16.1, -3.6, 0.42, 0.9), (-13.9, -8.6, 0.5, 0.7))],
]

# ---------- palms and flowers ----------
PALMS = [[-25.4, -3.5, 40, 1.0], [-26.2, 1.2, 0, 0.9], [25.6, -1.2, 60, 1.0], [-23.3, -9.3, 20, 1.15], [-13.9, -8.7, 60, 1.0], [-10.9, -8.2, 180, 0.72], [-5.6, -9.6, 80, 1.1], [-3.2, -9.7, 180, 1.2], [24.9, -9.0, 70, 1.15], [23.5, -5.6, 10, 1.1], [3.4, -3.9, 0, 0.8], [-0.75, -5.6, 100, 0.86], [-10.2, -5.9, 15, 0.9]]
def palm(bend=0.7, tall=3.9):
    """A light palm: a leaning trunk in pieces, and fronds of two leaves each, so they arch and hang."""
    out = []; n = 5; at = lambda t: (bend * t ** 1.7, tall * t)
    for i in range(n):
        (x0, y0), (x1, y1) = at(i / n), at((i + 1) / n); a = math.degrees(math.atan2(x1 - x0, y1 - y0)); out.append(C(0.125 - i * 0.008, math.hypot(x1 - x0, y1 - y0) + 0.03, x0, y0, 0, ("#c4915f", "#b37f50")[i % 2], top=0.145 - i * 0.008, n=5, e=[0, 0, -a]))
    for i in range(10):
        a = i * 36 + 9; lift = (22, 40, 8)[i % 3]; c = ("#4fb879", "#3da36c", "#74cf86")[i % 3]; ar = math.radians(a); l1, l2 = 1.05, 1.15; u, d = math.radians(lift), math.radians((-34, -22, -48)[i % 3])
        # each frond is a leaf lying flat, pointing outwards, first up and then down
        for k, (l, w, ang, r0, y0) in enumerate(((l1, 0.46, u, 0, 0), (l2, 0.42, d, math.cos(u) * l1 * 0.86, math.sin(u) * l1 * 0.86))):
            rr, y = r0 + math.cos(ang) * l / 2, y0 + math.sin(ang) * l / 2; out.append(F("leaf", w, l, 0.03, bend + math.sin(ar) * rr, tall + y, math.cos(ar) * rr, c, n=2, e=[90 - math.degrees(ang), a, 0], g="sway", o="YXZ"))
    return out + [S(0.1, 0.1, 0.1, bend + x, tall - 0.18, z, "#8a5a3a", n=6) for x, z in ((0.13, 0.08), (-0.1, 0.12), (0.02, -0.12))]
put(palm(), many=PALMS, block=[0.35, 0.35])
FL = ("#ff7f6b", "#ffd166", "#ff9ec0", "#fff3e2")
def bush(x, z, k=1.0, c=0):
    """A broad-leaved tropical plant with a few blossoms."""
    out = [F("leaf", 0.22 * k, 0.72 * k, 0.03, x + math.sin(a) * 0.2 * k, 0.32 * k, z + math.cos(a) * 0.12 * k, ("#3f9f6d", "#57b77c", "#2f8660")[i % 3], n=2, e=[math.cos(a) * 38, 0, -math.sin(a) * 44], g="sway") for i, a in enumerate([j * 2 * math.pi / 7 for j in range(7)])]
    return out + [F("star", 0.2 * k, 0.2 * k, 0.03, x + (i - 1) * 0.17 * k, (0.5 + 0.13 * (i % 2)) * k, z + 0.16 * k, FL[(i + c) % 4], n=1, e=[-20, 0, i * 20]) for i in range(3)]
beds = []
for i, (x, z, k) in enumerate(((-10.0, -9.3, 1.1), (-7.4, -9.5, 0.9), (-4.4, -9.3, 1.1), (0.0, -9.4, 1.0), (2.4, -9.2, 0.8), (11.6, -9.3, 1.1), (13.6, -9.2, 0.9), (3.3, -4.5, 0.9), (16.1, -4.1, 0.8), (16.1, -3.2, 0.7), (-13.8, -8.1, 0.8), (-23.1, -8.4, 1.0), (-0.6, -2.35, 0.7), (-10.5, -2.55, 0.7), (23.6, -4.6, 0.9))): beds += bush(x, z, k, i)
quiet(beds)

# ---------- the slide tower ----------
TX, TZ = 6.0, -10.75
tower = []
for x in (4.2, 7.95):
    for z in (-12.75, -8.62):
        tower += [C(0.13, 10.1, x, 0, z, CREAM, n=10), C(0.2, 0.3, x, 0, z, CLAY, n=10)]
        for y in (2.45, 5.05): tower.append(C(0.155, 0.12, x, y, z, TEAL, n=10))
tower += [B(4.1, 0.16, 4.45, 6.07, 7.46, -10.7, WOOD, r=0.02), B(4.2, 0.1, 0.1, 6.07, 7.44, -8.46, CLAY), B(4.1, 0.14, 2.7, 6.07, 5.06, -11.2, WOOD, r=0.02), B(4.2, 0.1, 0.1, 6.07, 5.02, -9.86, CLAY)]
# three flights of steps
for (x0, y0, x1, y1, z) in ((4.05, 0, 7.75, 2.6, -8.95), (8.0, 2.6, 4.2, 5.2, -9.65), (4.0, 5.2, 7.75, 7.6, -8.95)):
    n = 12; dx, dy = (x1 - x0) / n, (y1 - y0) / n
    tower += [B(abs(dx) + 0.05, 0.06, 0.62, x0 + dx / 2, y0 + dy - 0.06, z, WOOD, rep=[n, dx, dy, 0]), T(0.05, [[x0, y0 + 0.02, z + 0.34], [x1, y1 - 0.02, z + 0.34]], CREAM, n=2), T(0.03, [[x0, y0 + 0.95, z + 0.34], [x1, y1 + 0.93, z + 0.34]], CLAY, n=2), B(0.034, 0.92, 0.034, x0 + dx, y0 + dy, z + 0.34, CREAM, rep=[6, dx * 2, dy * 2, 0])]
tower += [B(0.8, 0.12, 1.4, 8.2, 2.5, -9.3, WOOD, r=0.02), B(0.8, 0.12, 1.4, 3.85, 5.1, -9.3, WOOD, r=0.02), C(0.06, 2.5, 8.45, 0, -8.75, CREAM, n=6), C(0.06, 5.1, 3.6, 0, -8.75, CREAM, n=6)]
# railings around the top, open where the slides start
def rail(x0, z0, x1, z1, y):
    n = max(2, round(math.hypot(x1 - x0, z1 - z0) / 0.32)); dx, dz = (x1 - x0) / n, (z1 - z0) / n
    return [T(0.035, [[x0, y + 0.92, z0], [x1, y + 0.92, z1]], CLAY, n=1), B(0.028, 0.92, 0.028, x0, y, z0, CREAM, rep=[n + 1, dx, 0, dz])]
tower += rail(4.2, -8.62, 7.95, -8.62, 7.6) + rail(4.2, -12.75, 7.95, -12.75, 7.6) + rail(4.2, -8.62, 4.2, -10.8, 7.6) + rail(7.95, -8.62, 7.95, -11.4, 7.6) + rail(4.2, -12.75, 7.95, -12.75, 5.2) + rail(7.95, -10.0, 7.95, -12.7, 5.2)
# striped pointed canopy with a golden drop on top
canopy = [part("cone", [3.35, 2.1], [6.07, 10.02, -10.7], CLAY, n=16), part("cone", [2.42, 1.52], [6.07, 10.62, -10.7], CREAM, n=16), part("cone", [1.5, 0.95], [6.07, 11.2, -10.7], CLAY, n=16), C(3.36, 0.2, 6.07, 9.86, -10.7, CREAM, n=16), S(0.17, 0.26, 0.17, 6.07, 12.0, -10.7, "gold", n=10)]
canopy += [S(0.2, 0.16, 0.05, 6.07 + math.sin(a) * 3.34, 9.7, -10.7 + math.cos(a) * 3.34, (CLAY, SUN)[i % 2], n=6, e=[0, math.degrees(a), 0]) for i, a in enumerate([j * math.pi / 12 for j in range(24)])]
tower += canopy
tower += lantern(4.9, 9.5, -8.7, 1.5) + lantern(7.3, 9.5, -8.7, 1.5) + lantern(6.1, 4.75, -9.85, 1.2) + [H(3.2, 6.07, 8.9, -8.5, "#ffa64e", b=1.6)]
# a round sign: a sun over waves
tower += [C(0.98, 0.1, 6.07, 6.4, -8.42, CREAM, n=26, e=[90, 0, 0]), O(0.98, 0.07, 6.07, 6.4, -8.36, CLAY, n=26), F("half", 1.0, 1.0, 0.04, 6.07, 6.42, -8.33, SUN, n=8)] + [T(0.05, [[6.07 - w, y, -8.31], [6.07 - w / 2, y + 0.09, -8.31], [6.07, y, -8.31], [6.07 + w / 2, y + 0.09, -8.31], [6.07 + w, y, -8.31]], c, n=8) for y, w, c in ((6.32, 0.74, TEAL), (6.12, 0.68, "#6fd6d2"), (5.92, 0.52, TEAL))] + [T(0.035, [[6.07 + math.sin(a) * 0.58, 6.44 + math.cos(a) * 0.58, -8.33], [6.07 + math.sin(a) * 0.74, 6.44 + math.cos(a) * 0.74, -8.33]], SUN, n=1) for a in [j * math.pi / 6 for j in range(-2, 3)]]
quiet(tower)
props.append(prop([B(0.1, 0.1, 0.1, 0, -0.5, 0, CREAM)], at=(6.05, -10.7), block=[4.9, 4.3], shadow=False))
# three boards, one for each slide
for i, (id, label, x, c) in enumerate((("raft", "Raft ride", 4.7, TEAL), ("coral", "Tube slide", 6.1, "#e8674c"), ("comet", "Speed slide", 7.5, "#f4b63f"))):
    art_ = [T(0.05, [[-0.2, 0.18, 0], [0.0, 0.12, 0], [0.12, -0.02, 0], [0.24, -0.18, 0]], CREAM, n=6)] if id == "comet" else [T(0.05, [[-0.2, 0.2, 0], [0.18, 0.12, 0], [-0.16, -0.04, 0], [0.22, -0.18, 0]], CREAM, n=10)] if id == "coral" else [O(0.17, 0.055, 0, 0, 0, CREAM, n=14, e=[-30, 0, 0])]
    put([C(0.045, 1.25, 0, 0, 0, WOODD, n=6), F("arch", 0.66, 0.74, 0.07, 0, 1.3, 0.02, c, n=8, r=0.02)] + move(art_, 0, 1.24, 0.09), at=(x, -8.32), block=[0.3, 0.2])
    tap(id, label, "wp-" + id, [x, 0, -8.3], [1.1, 1.8, 0.5], [x, -7.75], face=180)

# ---------- cabins, shop, towels, gate ----------
CZ = -7.5
for i, (x, c) in enumerate(((-22.2, TEAL), (-20.6, CLAY), (-19.0, SUN))):
    put([B(1.4, 2.15, 1.2, 0, 0, 0, CREAM, r=0.03), B(0.18, 2.13, 0.03, -0.54, 0.01, 0.6, c, rep=[4, 0.36, 0, 0]), B(0.86, 1.72, 0.05, 0, 0.12, 0.63, WOOD, r=0.02), B(0.74, 0.03, 0.02, 0, 0.5, 0.665, WOODD, rep=[6, 0, 0.22, 0]), S(0.04, 0.04, 0.04, 0.3, 0.95, 0.68, "gold", n=7), part("cone", [1.18, 0.62], [0, 2.14, 0], c, n=4, e=[0, 45, 0], sc=[1, 1, 0.92]), S(0.08, 0.08, 0.08, 0, 2.72, 0, "gold", n=8)] + lantern(0, 2.05, 0.72, 0.7), at=(x, CZ), block=[1.42, 1.3])
tap("cabin", "Changing cabins", "wp-suit", [-20.6, 0, CZ + 0.3], [4.6, 2.3, 1.0], [-20.6, -6.4], face=180)
SX, SZ = -16.1, -7.0
shop = [B(2.5, 0.92, 0.7, 0, 0, 0.1, CREAM, r=0.03), B(2.6, 0.07, 0.86, 0, 0.92, 0.12, WOOD, r=0.02), B(2.5, 2.2, 0.08, 0, 0, -0.62, TEAL), B(2.3, 0.05, 0.3, 0, 1.38, -0.42, WOOD), B(2.3, 0.05, 0.3, 0, 1.86, -0.42, WOOD)] + [C(0.06, 2.4, x, 0, z, WOODD, n=7) for x in (-1.24, 1.24) for z in (-0.55, 0.52)] + thatch(3.1, 2.2, 0.95, 2.32)
shop += [B(0.24, 0.86, 0.03, -1.08 + i * 0.24, 0.03, 0.46, (TEAL, CREAM)[i % 2]) for i in range(10)]
shop += move([O(0.2, 0.075, 0, 0, 0, c, n=14) for c in ("#ff9ec0",)], -0.75, 1.68, -0.4) + move([O(0.2, 0.075, 0, 0, 0, "#ffe05c", n=14)], -0.15, 1.68, -0.4) + move([O(0.2, 0.075, 0, 0, 0, "#7fd8c4", n=14)], 0.45, 1.68, -0.4)
shop += [C(0.075, 0.3, -0.95 + i * 0.17, 0.99, -0.02 + 0.02, ("#ff7f6b", "#fff3e2", "#6fd0d6", "#ffd166")[i % 4], n=9, e=[90, 0, 0]) for i in range(4)] + [B(0.5, 0.34, 0.03, 0.62, 1.0, 0.14, CREAM, e=[-14, 0, 0])] + [part("ball", [0.07, 0.05, 0.012], [0.44 + i * 0.12 + (j * 0.0), 1.1 + j * 0.12, 0.17 - j * 0.03], ("#3b2350", "#e8674c", TEALD)[(i + j) % 3], n=8) for i in range(4) for j in range(2)]
put(shop + lantern(-0.95, 2.1, 0.68, 0.9) + lantern(0.95, 2.1, 0.68, 0.9), at=(SX, SZ), block=[2.6, 1.6])
tap("shop", "Pool shop", "wp-shop", [SX, 0, SZ + 0.1], [2.6, 2.3, 1.2], [SX, -5.75], face=180)
put([B(0.9, 0.08, 0.42, 0, y, 0, WOOD, r=0.02) for y in (0.08, 0.5, 0.92)] + [C(0.03, 1.15, x, 0, z, WOODD, n=6) for x in (-0.44, 0.44) for z in (-0.18, 0.18)] + [C(0.085, 0.36, -0.29 + (i % 4) * 0.19, 0.25 + (i // 4) * 0.42, -0.18, (("#ff8f78", CREAM, "#7fd8d8", SUN), (CREAM, TEAL, "#ffb3cb", CREAM))[i // 4][i % 4], n=10, e=[90, 0, 0]) for i in range(8)] + [B(0.36, 0.06, 0.3, -0.2, 1.0, 0, "#ff8f78", r=0.02), B(0.36, 0.06, 0.3, -0.2, 1.06, 0, CREAM, r=0.02), B(0.36, 0.06, 0.3, 0.22, 1.0, 0, "#7fd8d8", r=0.02)], at=(-15.2, -1.6), block=[0.95, 0.45])
tap("towel", "Towels", "wp-towel", [-15.2, 0, -1.6], [1.0, 1.3, 0.6], [-15.2, -0.95])
gate = []
for s in (-1, 1):
    gate += [B(0.5, 2.7, 0.5, s * 1.75, 0, 0, CLAY, r=0.05), B(0.62, 0.14, 0.62, s * 1.75, 2.66, 0, CREAM, r=0.03), B(0.62, 0.2, 0.62, s * 1.75, 0, 0, CREAM, r=0.03), C(0.22, 0.3, s * 1.75, 2.8, 0, TEAL, top=0.27, n=12)] + move(bush(0, 0, 0.95, s), s * 1.75, 2.95, 0) + lantern(s * 1.75, 2.1, 0.42, 1.1)
gate += [T(0.1, [[-1.75, 2.75, 0], [-0.95, 3.45, 0], [0, 3.72, 0], [0.95, 3.45, 0], [1.75, 2.75, 0]], CREAM, n=14), T(0.045, [[-1.6, 2.65, 0.08], [-0.85, 3.22, 0.08], [0, 3.45, 0.08], [0.85, 3.22, 0.08], [1.6, 2.65, 0.08]], TEAL, n=14)] + move([S(0.32, 0.32, 0.1, 0, -0.32, 0, SUN, n=16)] + [K(0.07, 0.2, math.sin(a) * 0.42, math.cos(a) * 0.42 - 0.1, 0, SUN, n=4, e=[0, 0, -math.degrees(a)]) for a in [j * math.pi / 5 for j in range(10)]] + [T(0.045, [[-0.42, -0.36, 0.1], [-0.2, -0.27, 0.1], [0, -0.36, 0.1], [0.2, -0.27, 0.1], [0.42, -0.36, 0.1]], TEAL, n=10)], 0, 4.0, 0.05) + [H(1.4, 0, 3.8, 0.1, "#ffb95e")]
put(gate, at=(-20.4, -1.0), block=False, shadow=False)
for s in (-1, 1): props.append(prop([B(0.1, 0.1, 0.1, 0, -0.5, 0, CLAY)], at=(-20.4 + s * 1.75, -1.0), block=[0.52, 0.52], shadow=False))
put([C(0.05, 1.9, 0, 0, 0, WOODD, n=7)] + [B(0.8, 0.22, 0.05, s * 0.16, y, 0.04, c, r=0.03, e=[0, 0, a]) for s, y, c, a in ((1, 1.6, TEAL, 3), (-1, 1.3, CLAY, -3), (1, 1.0, SUN, 2))] + [S(0.09, 0.09, 0.09, 0, 1.88, 0, "gold", n=8)], at=(-22.9, 0.9), block=[0.3, 0.3])
tap("map", "Map", "map", [-22.9, 0, 0.9], [0.9, 2.0, 0.4], [-22.9, 1.6], "sheet:map")

# ---------- lazy river: ring rack, bridges, grotto, little scenes ----------
rack = [T(0.05, [[-1.15, 0, 0], [-1.15, 1.75, 0]], WOODD), T(0.05, [[1.15, 0, 0], [1.15, 1.75, 0]], WOODD), T(0.045, [[-1.25, 1.7, 0], [1.25, 1.7, 0]], WOOD), S(0.09, 0.09, 0.09, -1.15, 1.72, 0, CLAY, n=8), S(0.09, 0.09, 0.09, 1.15, 1.72, 0, CLAY, n=8)]
for i, (c, c2) in enumerate((("#ff9ec0", "#fff3e2"), ("#ffe05c", "#fffbe6"), ("#7fd8c4", "#fff3e2"))):
    x = -0.72 + i * 0.72
    rack += [O(0.24, 0.09, x, 1.12, 0.06, c, n=16), T(0.012, [[x, 1.4, 0.06], [x, 1.68, 0]], CREAM, n=1)] + [S(0.022, 0.022, 0.05, x + math.sin(a) * 0.24, 1.1 + math.cos(a) * 0.24, 0.14, c2, n=5) for a in [j * math.pi / 4 for j in range(8)]]
put(rack, at=(-11.3, 1.2), block=[2.5, 0.25])
tap("river", "Lazy river", "wp-river", [-11.3, 0, 1.2], [2.4, 1.8, 0.5], [-11.3, 1.9], face=180)
def bridge(along_z):
    """A low arched bridge of planks; the same curve as in slides.ts."""
    top, length = 1.12, 2.15 if along_z else 2.1
    f = lambda u: top * smooth(length, length * 0.38, abs(u)); out = []; n = 18
    for i in range(n):
        u = -length + (i + 0.5) * 2 * length / n; s = (f(u + 0.05) - f(u - 0.05)) / 0.1
        out.append(B(1.5, 0.07, 2 * length / n * 1.1 * math.hypot(1, s), 0, f(u) - 0.075, u, (WOOD, "#c79159")[i % 2], e=[-math.degrees(math.atan(s)), 0, 0]))
    us = [-length + i * 2 * length / 12 for i in range(13)]
    for s in (-1, 1):
        out += [T(0.07, [[s * 0.74, f(u) - 0.05, u] for u in us], CLAY, n=16), T(0.035, [[s * 0.74, f(u) + 0.62, u] for u in us], CREAM, n=16)] + [C(0.025, 0.66, s * 0.74, f(u), u, CREAM, n=5) for u in us[::2]] + [S(0.08, 0.08, 0.08, s * 0.74, f(u) + 0.6, u, CLAY, n=7) for u in (us[0], us[-1])]
    return out if along_z else move(out, ry=90)
quiet(bridge(True), at=(-8.7, -0.55)); quiet(bridge(False), at=(1.25, -3.7))
# rocks over the river on the left, with a curtain of water
rock = []
def stone(x, y, z, a, b, c, col=0): return S(a, b, c, x, y, z, ("#c9a183", "#b88d70", "#d8b596", "#a87d63")[col], n=9, e=[r.uniform(-12, 12), r.uniform(0, 90), r.uniform(-10, 10)])
GX, GZ = -12.25, -4.0
for s in (-1, 1):
    x = GX + s * 1.42
    rock += [stone(x + s * 0.12, -0.1, GZ - 0.2, 0.52, 0.72, 0.85, 0), stone(x + s * 0.05, 0.75, GZ - 0.25, 0.46, 0.62, 0.75, 1), stone(x - s * 0.02, 1.35, GZ - 0.2, 0.5, 0.5, 0.75, 2), stone(x + s * 0.4, -0.1, GZ + 0.45, 0.34, 0.36, 0.36, 3)]
rock += [stone(GX - 0.75, 1.75, GZ - 0.25, 0.8, 0.36, 0.85, 0), stone(GX + 0.7, 1.75, GZ - 0.3, 0.85, 0.36, 0.8, 1), stone(GX, 1.86, GZ - 0.25, 0.8, 0.4, 0.82, 2), stone(GX - 0.35, 2.2, GZ - 0.55, 0.6, 0.34, 0.5, 1), stone(GX + 0.6, 2.15, GZ - 0.5, 0.5, 0.3, 0.45, 0)]
rock += move(bush(0, 0, 1.0, 1), GX - 1.3, 1.9, GZ - 0.2) + move(bush(0, 0, 0.85, 2), GX + 1.25, 1.95, GZ - 0.1) + move(bush(0, 0, 0.8, 0), GX - 1.95, 0.1, GZ + 0.7) + lantern(GX - 1.25, 1.5, GZ + 0.72, 1.0) + lantern(GX + 1.2, 1.5, GZ + 0.7, 1.0)
quiet(rock)
for s in (-1, 1): props.append(prop([B(0.1, 0.1, 0.1, 0, -0.5, 0, CLAY)], at=(GX + s * 1.6, -4.0), block=[0.8, 1.7], shadow=False))
# what she floats past at the back: a shell with a pearl, giant lotus lamps, an old boat full of flowers
def shell(k=1.0):
    fan = [T(0.075 * k, [[0, 0.1 * k, -0.18 * k], [math.sin(a) * 0.42 * k, (0.1 + math.cos(a) * 0.46) * k, -0.3 * k], [math.sin(a) * 0.62 * k, (0.12 + math.cos(a) * 0.74) * k, -0.24 * k]], ("#ffd9cc", "#ffc3b4")[i % 2], n=5) for i, a in enumerate([-1.25 + j * 0.3125 for j in range(9)])]
    return fan + [S(0.62 * k, 0.16 * k, 0.4 * k, 0, 0.0, 0, "#ffc3b4", n=14), S(0.5 * k, 0.1 * k, 0.32 * k, 0, 0.12 * k, 0.02, "#fff0ea", n=14), S(0.15 * k, 0.15 * k, 0.15 * k, 0, 0.17 * k, 0.05, "#fffaf2", n=12, g="glow"), H(0.6 * k, 0, 0.35 * k, 0.12, "#ffd9e6")]
quiet(shell(1.25), at=(-8.6, -9.15), id="shell")
taps.append({"id": "pearl", "label": "Pearl shell", "at": [-8.6, 0, -9.15], "box": [1.5, 1.3, 0.8], "stand": [-8.6, -8.85], "act": "pearl"})
lotus = []
for x, z, k, c in ((-3.2, -9.0, 1.1, "#ff9ec0"), (-2.1, -9.35, 0.8, "#ffd3a6"), (-3.9, -9.55, 0.75, "#c9b3f5")):
    lotus += [F("leaf", 0.26 * k, 0.55 * k, 0.05, x + math.sin(a) * rr * k, 0.3 * k, z + math.cos(a) * rr * k, c, n=3, e=[math.cos(a) * t, 0, -math.sin(a) * t]) for q, (rr, t) in enumerate(((0.26, 52), (0.13, 24))) for a in [j * 2 * math.pi / 7 + q * 0.45 for j in range(7)]] + [S(0.1 * k, 0.1 * k, 0.1 * k, x, 0.24 * k, z, "#ffe9a8", n=8, g="glow"), H(0.75 * k, x, 0.45 * k, z + 0.2, c)]
quiet(lotus)
quiet([S(1.0, 0.36, 0.38, 0, 0.06, 0, TEAL, n=14), S(0.9, 0.2, 0.3, 0, 0.3, 0.02, CREAM, n=14), T(0.04, [[-1.0, 0.5, 0], [-0.5, 0.36, 0.33], [0.5, 0.36, 0.33], [1.0, 0.5, 0]], CLAY, n=10), T(0.03, [[0.3, 0.3, 0], [0.42, 1.5, -0.1]], WOODD)] + move(bush(0, 0, 0.7, 0), -0.45, 0.32, 0) + move(bush(0, 0, 0.6, 1), 0.1, 0.32, 0.05) + lantern(0.44, 1.35, -0.02, 0.9), at=(0.2, -9.05))

# ---------- the island: juice bar in the water, warm pool ----------
bar = [B(3.6, 0.86, 0.42, 0, 0, 0, CLAY, r=0.03), B(3.8, 0.08, 0.62, 0, 0.86, 0.02, WOOD, r=0.02), B(0.2, 0.8, 0.02, -1.62 + 0.0, 0.03, 0.215, CREAM, rep=[9, 0.405, 0, 0])] + [C(0.07, 2.35, x, 0, z, WOODD, n=7) for x in (-1.95, 1.95) for z in (-1.35, 0.1)] + [B(3.4, 0.05, 0.28, 0, 1.55, -1.3, WOOD), B(3.4, 0.05, 0.28, 0, 1.95, -1.3, WOOD), B(3.5, 0.9, 0.4, 0, 0, -1.3, CREAM, r=0.02)]
bar += thatch(4.6, 2.7, 1.05, 2.28, z=-0.6)
bar += [C(0.055, 0.2 + (i % 3) * 0.04, -1.5 + i * 0.27, 1.6 + 0.4 * (i % 2), -1.28, ("#ffb02e", "#ff5470", "#a9dc4f", "#7a63c9", "#ff9ec0", "#6fd0d6")[i % 6], top=0.04, n=8) for i in range(12)]
bar += [S(0.09, 0.08, 0.09, -1.2 + (i % 3) * 0.14, 0.96 + (i // 3) * 0.1, 0.0 + (i % 2) * 0.05, ("#ff9d3c", "#ffd23e", "#ff9d3c", "#8cc63f")[i % 4], n=8) for i in range(5)] + [S(0.12, 0.17, 0.12, 1.3, 0.94, 0, "#e9b23c", n=9)] + [F("leaf", 0.06, 0.24, 0.02, 1.3 + math.sin(a) * 0.05, 1.32, 0, "#3f9f6d", n=2, e=[0, 0, -math.degrees(a) * 0.5]) for a in (-1.2, -0.5, 0.5, 1.2, 0)]
bar += lantern(-1.3, 2.08, 0.42, 1.0) + lantern(0, 2.02, 0.5, 1.2) + lantern(1.3, 2.08, 0.42, 1.0) + bulbs((-1.95, 2.3, 0.2), (1.95, 2.3, 0.2), 0.12, 9, size=0.035, halo=False)
BZ = -4.95
quiet(bar, at=(-3.8, BZ))
props.append(prop([B(0.1, 0.1, 0.1, 0, -0.5, 0, CLAY)], at=(-3.8, BZ - 0.55), block=[4.0, 1.9], shadow=False))
quiet([q for x in (-1.35, -0.45, 0.45, 1.35) for q in (C(0.17, 0.09, x, 0.12, 0, CREAM, n=12), C(0.18, 0.03, x, 0.2, 0, TEAL, n=12), C(0.04, 0.5, x, -0.35, 0, WOODD, n=6))], at=(-3.8, -4.28))
tap("bar", "Juice bar", "wp-juice", [-3.8, 0.2, BZ], [3.8, 1.9, 0.9], [-3.8, -3.75], face=180)
tap("hot", "Warm pool", "wp-hot", [-9.7, 0, -4.35], [2.2, 0.5, 2.0], [-9.7, -2.9], face=180)
quiet([S(0.2, 0.14, 0.17, -9.7 + math.sin(a) * 1.42, -0.02, -4.35 + math.cos(a) * 1.3, ("#c9a183", "#d8b596", "#b88d70")[i % 3], n=7) for i, a in enumerate([j * math.pi / 9 for j in range(5, 14)])] + lantern(-10.95, 0.55, -5.15, 1.1) + [C(0.03, 0.45, -10.95, 0, -5.15, WOODD, n=5)] + lantern(-8.4, 0.55, -5.2, 1.1) + [C(0.03, 0.45, -8.4, 0, -5.2, WOODD, n=5)])

# ---------- wave pool ----------
wall = [B(11.6, 1.15, 0.45, 10, 0, -5.75, CREAM, r=0.05), B(11.7, 0.1, 0.6, 10, 1.12, -5.75, CLAY, r=0.03)] + [F("arch", 1.1, 0.72, 0.04, 5.6 + i * 1.76, 0.44, -5.52, TEALD, n=8) for i in range(6)] + [T(0.04, [[4.6 + j * 0.6, 0.95 + 0.07 * (-1) ** j, -5.5] for j in range(19)], "#6fd6d2", n=40)]
wall += [q for x in (4.35, 15.65) for q in (B(0.5, 1.5, 0.6, x, 0, -5.75, CLAY, r=0.04), S(0.26, 0.26, 0.26, x, 1.5, -5.75, CREAM, n=10, g="glow"), glow(x, 1.76, -5.6, 0.9))]
quiet(wall); props.append(prop([B(0.1, 0.1, 0.1, 0, -0.5, 0, CLAY)], at=(10, -5.75), block=[11.8, 0.6], shadow=False))
horn = [C(0.05, 1.45, 0, 0, 0, WOODD, n=7), C(0.14, 0.05, 0, 0, 0, CLAY, n=12), C(0.05, 0.42, 0, 1.5, -0.1, SUN, top=0.2, n=14, e=[68, 0, 0]), S(0.08, 0.08, 0.1, 0, 1.44, -0.14, CLAY, n=9), B(0.34, 0.3, 0.04, 0, 0.98, 0.06, CREAM, r=0.03)] + [T(0.02, [[-0.12, 1.08 + d, 0.09], [-0.05, 1.13 + d, 0.09], [0.02, 1.08 + d, 0.09], [0.09, 1.13 + d, 0.09], [0.13, 1.1 + d, 0.09]], TEAL, n=8) for d in (0, 0.08)]
put(horn, at=(4.0, 1.15), block=[0.3, 0.3], id="horn")
tap("waves", "Wave pool", "wp-wave", [4.0, 0, 1.15], [0.8, 1.9, 0.6], [4.0, 1.85], face=180)

# ---------- splash pad: bucket, note fountains, cannon and flowers, snacks ----------
pad = [C(0.09, 3.3, x, 0, -3.95, CREAM, n=8) for x in (18.75, 20.85)] + [T(0.08, [[18.75, 3.25, -3.95], [19.3, 3.62, -3.95], [20.3, 3.62, -3.95], [20.85, 3.25, -3.95]], CLAY, n=10), S(0.13, 0.13, 0.13, 18.75, 3.2, -3.95, SUN, n=8), S(0.13, 0.13, 0.13, 20.85, 3.2, -3.95, SUN, n=8)] + lantern(18.75, 2.7, -3.75, 0.9) + lantern(20.85, 2.7, -3.75, 0.9)
quiet(pad)
for x in (18.75, 20.85): props.append(prop([B(0.1, 0.1, 0.1, 0, -0.5, 0, CLAY)], at=(x, -3.95), block=[0.2, 0.2], shadow=False))
put([C(0.44, 0.72, 0, -0.4, 0, SUN, top=0.55, n=18), O(0.55, 0.045, 0, 0.32, 0, CLAY, n=20, e=[90, 0, 0]), C(0.5, 0.04, 0, 0.24, 0, "#8fe6ea", n=18), O(0.49, 0.03, 0, -0.1, 0, CREAM, n=20, e=[90, 0, 0])], at=(19.8, 2.95, -3.95), id="bucket", block=False, shadow=False)
tap("bucket", "Tip it", "wp-bucket", [19.8, 0, -3.9], [1.5, 3.7, 0.7], [19.8, -3.1])
tap("cannon", "Water cannon", "wp-cannon", [17.35, 0, 0.35], [0.9, 1.3, 0.8], [17.35, 1.25], face=180)
SNX = 21.3
snack = [B(2.6, 0.92, 0.7, 0, 0, 0, CREAM, r=0.03), B(2.72, 0.07, 0.86, 0, 0.92, 0.03, WOOD, r=0.02)] + [B(0.26, 0.86, 0.03, -1.17 + i * 0.26, 0.03, 0.36, (CLAY, CREAM)[i % 2]) for i in range(10)] + [C(0.05, 2.3, x, 0, z, CREAM, n=7) for x in (-1.3, 1.3) for z in (-0.35, 0.4)] + [B(0.29, 0.05, 1.25, -1.3 + i * 0.29, 2.32, 0.1, (CLAY, CREAM)[i % 2], e=[14, 0, 0]) for i in range(10)] + [S(0.145, 0.1, 0.03, -1.3 + i * 0.29, 2.07, 0.71, (CLAY, CREAM)[i % 2], n=7) for i in range(10)]
snack += [F("tri", 0.26, 0.3, 0.08, -0.9, 1.18, 0.1, "#ff6e74", n=2, r=0.01), B(0.28, 0.05, 0.09, -0.9, 1.32, 0.1, "#6fbf5f", r=0.02), C(0.09, 0.2, -0.4, 0.99, 0.1, "#ffd23e", top=0.11, n=12), C(0.07, 0.17, 0.15, 0.99, 0.1, "#ff9ec0", top=0.09, n=12), S(0.09, 0.08, 0.09, 0.15, 1.14, 0.1, CREAM, n=8), C(0.16, 0.03, 0.75, 0.99, 0.08, CREAM, n=14), S(0.06, 0.05, 0.06, 0.7, 1.01, 0.1, "#e0a15a", n=7), S(0.06, 0.05, 0.06, 0.82, 1.01, 0.06, "#e0a15a", n=7)]
put(snack + lantern(-0.8, 2.0, 0.5, 0.9) + lantern(0.8, 2.0, 0.5, 0.9), at=(SNX, -5.9), block=[2.7, 0.9])
tap("snack", "Snack stand", "wp-ice", [SNX, 0, -5.9], [2.7, 2.3, 0.9], [SNX, -5.1], face=180)

# ---------- loungers in the front, lamps ----------
SETS = ((-14.6, 3.3, CLAY), (2.9, 3.4, TEAL), (15.9, 3.3, SUN))
for i, (x, z, c) in enumerate(SETS):
    put([C(0.24, 0.12, 0, 0, 0, CREAM, n=14), C(0.03, 2.2, 0, 0.1, 0, WOODD, n=6)] + [q for q in [part("cone", [1.35, 0.5], [0, 2.02, 0], c, n=12), part("cone", [0.98, 0.37], [0, 2.17, 0], CREAM, n=12), part("cone", [0.6, 0.23], [0, 2.32, 0], c, n=12)]] + [S(0.06, 0.06, 0.06, 0, 2.55, 0, "gold", n=6)] + [S(0.17, 0.09, 0.03, math.sin(a) * 1.32, 1.95, math.cos(a) * 1.32, (c, CREAM)[j % 2], n=5, e=[0, math.degrees(a), 0]) for j, a in enumerate([q * math.pi / 8 for q in range(16)])], at=(x, z - 0.5), block=[0.45, 0.45])
    for s in (-1, 1):
        lx = x + s * 1.0
        put([B(0.66, 0.07, 1.8, 0, 0.3, 0.02, WOOD, r=0.03), B(0.06, 0.3, 0.06, -0.27, 0, 0.75, WOODD, mir="x"), B(0.06, 0.3, 0.06, -0.27, 0, -0.7, WOODD, mir="x"), B(0.6, 0.08, 1.74, 0, 0.36, 0.02, CREAM, r=0.03)] + [B(0.61, 0.012, 0.13, 0, 0.434, -0.68 + j * 0.27, c) for j in range(6)] + [part("ball", [0.24, 0.07, 0.12], [0, 0.46, -0.72], c, n=10)], at=(lx, z), ry=s * -5, block=[0.7, 1.8])
        tap(f"rest{i}{'ab'[s > 0]}", "Sunbathe", "wp-rest", [lx, 0, z], [0.75, 0.8, 1.9], [lx + s * 0.75, z + 0.2], "sit", ry=s * -5, seat={"p": [lx, 0.46, z + 0.2], "ry": s * -5, "pose": "lie"})
    lamps.append({"at": [x, 1.9, z], "r": 3.4})
torch = [C(0.045, 1.55, 0, 0, 0, WOODD, n=6), C(0.09, 0.2, 0, 1.5, 0, CLAY, top=0.13, n=8), S(0.085, 0.13, 0.085, 0, 1.68, 0, "#ffd9a0", n=8, g="glow"), glow(0, 1.8, 0.05, 1.0, "#ff9d4a")]
put(torch, many=[[x, 1.45] for x in (-17.6, -7.0, -2.4, 6.2, 13.6, 22.4)] + [[-13.7, -6.2], [2.7, -7.6], [10.4, -9.4], [16.2, -1.6], [-6.4, -6.0]], block=[0.15, 0.15])
quiet([q for a, b in (((-22, 3.0, 1.55), (-14.9, 3.0, 1.55)), ((-10.6, 3.0, -7.95), (-6.4, 3.0, -7.95)), ((-6.4, 3.0, -7.95), (-1.8, 3.0, -7.95))) for q in bulbs(a, b, 0.5, 12, size=0.05, halo=False)] + [C(0.045, 3.05, x, 0, z, CREAM, n=6) for x, z in ((-22, 1.55), (-14.9, 1.55), (-10.6, -7.95), (-6.4, -7.95), (-1.8, -7.95))])
lamps += [{"at": [-20.6, 2.0, -6.0], "r": 3.6}, {"at": [-16.1, 2.0, -5.8], "r": 3.4}, {"at": [-3.8, 1.9, -4.3], "r": 4.2, "col": "#ffcf8a"}, {"at": [-12.2, 1.4, -2.8], "r": 3.2}, {"at": [6, 2.4, -7.6], "r": 4.5}, {"at": [19.8, 2.4, -3], "r": 4.2}, {"at": [21.3, 1.9, -5], "r": 3.2}, {"at": [-9.7, 0.9, -4.2], "r": 2.8, "col": "#ffb98a"}, {"at": [-20.4, 2.6, -0.4], "r": 4}, {"at": [10, 1.8, -5], "r": 4.4, "col": "#9fe6ea"}]

# ---------- winter: everything is under glass, with snow outside ----------
glass = []
for i in range(13):
    x = -26 + i * 52 / 12
    glass += [B(0.14, 9.6, 0.14, x, 0, -14.6, CREAM), *[B(0.1, l, 0.1, x, y, z, CREAM, e=[a, 0, 0]) for l, y, z, a in ((5.1, 9.6, -14.6, 53.8), (5.75, 12.6, -10.5, 73.8))]]
for y in (0.0, 3.2, 6.4, 9.5): glass.append(B(52.2, 0.12, 0.12, 0, y, -14.58, CREAM))
glass += [B(52.2, 0.7, 0.3, 0, 0, -14.6, CLAY), B(52, 8.9, 0.03, 0, 0.7, -14.66, "#e4f4fb", g="glass"), B(52.2, 0.12, 0.12, 0, 12.6, -10.5, CREAM), B(52.2, 0.12, 0.12, 0, 14.2, -5, CREAM)]
for i in range(7): glass += lantern(-23.4 + i * 8, 8.6 - (i % 2) * 0.5, -14.2, 1.9)
glass += [q for i in range(6) for q in bulbs((-26 + i * 52 / 6, 9.4, -14.2), (-26 + (i + 1) * 52 / 6, 9.4, -14.2), 1.1, 7, size=0.09, halo=False)]
quiet(glass, season=W_)
# firs in the snow behind the glass; round treetops and hills in the other seasons
fir = lambda k: [K(1.3 * k, 2.4 * k, 0, 0.6 * k, 0, "tree", n=9), K(1.0 * k, 2.0 * k, 0, 1.8 * k, 0, "tree2", n=9), K(0.7 * k, 1.6 * k, 0, 2.9 * k, 0, "tree", n=9)]
quiet(fir(1.5), many=[[x, z, 0, s] for x, z, s in ((-27, -19, 1.1), (-20, -21, 1.3), (-14, -18.5, 0.9), (-7, -21, 1.2), (0.5, -19, 1.0), (13, -20, 1.25), (19, -18.6, 0.95), (26, -20.5, 1.2))], season=W_)
quiet([S(2.2, 1.5, 1.2, 0, 0, 0, "tree", n=10), S(1.5, 1.7, 1.1, 1.6, 0.1, 0.3, "tree2", n=10), S(1.4, 1.2, 1.0, -1.8, 0, 0.3, "tree2", n=10), S(0.9, 0.8, 0.7, 0.5, 0.1, 0.9, "#6fcf8c", n=8), S(0.7, 0.6, 0.6, -1.0, 0.1, 0.9, "#6fcf8c", n=8)], many=[[x, z, 0, s] for x, z, s in ((-29, -18, 0.9), (-22.5, -19, 0.8), (-14, -18, 0.85), (-4.6, -19, 0.8), (4, -18.4, 0.9), (13, -19, 0.8), (21.5, -18.2, 0.9), (29, -18.5, 0.95))], season=NOW)
put(palm(0.5, 4.2), many=[[-25.6, -16.2, 30, 1.5], [-17.5, -16.5, 0, 1.35], [-8.4, -16.6, 60, 1.55], [10.6, -16.4, 10, 1.5], [17.8, -16.6, 90, 1.4], [25.4, -15.6, 40, 1.45]], season=NOW, block=False)
hedge = [S(0.9, 0.7, 0.6, 0, -0.1, 0, "hedge", n=6), S(0.7, 0.55, 0.5, 0.8, -0.1, 0.1, "#57b77c", n=6), F("star", 0.28, 0.28, 0.05, 0.1, 0.45, 0.45, "#ff9ec0", n=1, e=[-20, 0, 0])]
quiet(hedge, many=[[-25.2 + i * 1.72, -14.75 + 0.2 * (i % 2)] for i in range(30)], season=NOW)

def trim(q):
    """Rounded edges and fine curves only where they show: thin boards get plain edges, small balls and poles fewer sides."""
    s, d = q["s"], q["d"]
    if s == "box" and q.get("r"): q["r"] = 0 if min(d) <= 0.12 else min(q["r"], 0.02)
    if s == "cyl" and max(d[0], d[2] if len(d) > 2 else 0) < 0.17: q["n"] = min(q["n"], 6 if d[1] > 0.4 else 7)
    if s == "ball": q["n"] = min(q["n"], 5 if max(d) < 0.075 else 6 if max(d) < 0.12 else 8)
    if s == "halo": q["n"] = min(q["n"], 7)
    if s == "torus": q["n"] = min(q["n"], 11 if d[0] < 0.3 else 18)
    return q
for q in props:
    if q.get("id") not in ("bucket", "horn", "shell"): q["parts"] = [trim(x) for x in q["parts"]]
place = {"id": "waterpark", "name": "Water park", "icon": "m-slide", "kind": "street", "area": [-24, -14, 24, 5],
         "view": {"tall": 8.8, "wide": 5.6, "pitch": 18, "y": 2.75, "portrait": {"tall": 12.4, "wide": 5.4, "pitch": 20, "y": 3.9}},
         "sky": {"haze": [13, 24, 0.45], "horizon": -36, "sun": [0.12, 0.36]}, "ground": ground,
         "arrive": {"start": {"at": [-18.4, 3], "face": 10}}, "props": props, "taps": taps, "lamps": lamps, "people": []}
townkit.BASIC = townkit.BASIC + tuple({t["icon"] for t in taps if "icon" in t} | {"m-slide"})
save("src/data/places/waterpark.json", slim(place))

# ---------- things she can take home ----------
def ring(n, a, b, y, c): return part("torus", [a, b], [0, y, 0], c, e=[90, 0, 0], n=n)
sprinkle = [part("cap", [0.012, 0.06], [math.sin(a) * 0.43 * k, 0.29 - abs(k - 1) * 0.3, math.cos(a) * 0.43 * k], ("c", "white", "d")[i % 3], e=[90, math.degrees(a) + i * 50, 0]) for i, a in enumerate([j * math.pi / 12 for j in range(24)]) for k in [1 + ((i * 7) % 5 - 2) * 0.075]]
seat = [{"p": [0, 0.17, -0.02], "pose": "sit"}]
items = [
    {"id": "water-ring-donut", "name": "Donut ring", "cat": "out", "styles": ["beachy", "pastel", "retro"], "place": "floor", "size": [1.2, 0.32, 1.2], "cols": "water-donut", "tap": "seat", "seats": seat, "price": 18, "parts": [ring(30, 0.43, 0.158, 0.16, "a"), ring(30, 0.43, 0.15, 0.178, "b"), *sprinkle]},
    {"id": "water-ring-lemon", "name": "Lemon slice ring", "cat": "out", "styles": ["beachy", "retro", "boho"], "place": "floor", "size": [1.26, 0.3, 1.26], "cols": "water-lemon", "tap": "seat", "seats": seat, "price": 18, "parts": [ring(30, 0.5, 0.12, 0.13, "a"), ring(28, 0.38, 0.1, 0.13, "b"), *[F("leaf", 0.15, 0.2, 0.035, math.sin(a) * 0.42, 0.225, math.cos(a) * 0.42, "c", n=3, e=[-90, 0, math.degrees(a)]) for a in [j * 2 * math.pi / 9 for j in range(9)]]]},
    {"id": "water-towel", "name": "Resort towel", "cat": "rug", "styles": ["beachy", "coastal", "retro", "boho"], "place": "rug", "size": [0.95, 0.03, 1.8], "cols": "water-towel", "tap": "wobble", "parts": [B(0.92, 0.016, 1.66, 0, 0.002, 0, "a", r=0.006, f="linen"), *[B(0.925, 0.018, 0.1, 0, 0.002, z, "b", r=0.006, f="linen") for z in (-0.66, -0.46, 0.46, 0.66)], B(0.012, 0.01, 0.07, -0.44, 0.002, 0.86, "b", rep=[23, 0.04, 0, 0]), B(0.012, 0.01, 0.07, -0.44, 0.002, -0.86, "b", rep=[23, 0.04, 0, 0])]},
]
open("src/data/items-water.json", "w").write("[\n" + ",\n".join("  " + json.dumps(rnd(i)) for i in items) + "\n]\n")
json.dump({"water-donut": [["#e9b277", "#ff8fb8", "#ffd95e", "#7fd8d8"], ["#e9b277", "#fff3e2", "#ff8fb8", "#7fd8d8"], ["#c98f5c", "#7a4632", "#ffd95e", "#ff8fb8"], ["#e9b277", "#a9e4cf", "#ff8f78", "#ffd95e"]],
           "water-lemon": [["#ffd42e", "#fffbe6", "#ffe873"], ["#ff9d3c", "#fff3e2", "#ffbe73"], ["#a7cf3f", "#fbffe6", "#cbe67a"], ["#ff8f86", "#fff3ee", "#ffb3aa"]],
           "water-towel": [["#fff3e2", "#ff8f78"], ["#fff3e2", "#25a9ab"], ["#ffc75f", "#fff3e2"], ["#ffb9cf", "#fff3e2"], ["#3f6fa8", "#fff3e2"]]}, open("src/data/colors-water.json", "w"), indent=1)
