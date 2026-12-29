"""The park: gate and playground on the left, fountain in the middle, pond with a stream and bridge, bandstand on the right. x -17…17, z -8.6…5."""
import math, random
from townkit import *
from town_street import disc, block, pic_cup, wreath

r = random.Random(4)
props, taps, lamps = [], [], []
W_, A_, S_, U_ = ["winter"], ["autumn"], ["spring"], ["summer"]
WARM = ["spring", "summer", "autumn"]
def put(parts=None, **k): props.append(prop(parts, **k))
def quiet(parts=None, **k): props.append(prop(parts, block=False, shadow=False, **k))

POND = [[1.6, -4.6], [2.6, -6.2], [5.4, -6.7], [8.4, -6.3], [10.4, -4.8], [10.0, -3.0], [7.6, -1.9], [4.6, -1.7], [2.2, -2.5]]
def grow(pts, k):
    cx = sum(p[0] for p in pts) / len(pts); cz = sum(p[1] for p in pts) / len(pts)
    return [[cx + (x - cx) * k, cz + (z - cz) * (k + 0.05)] for x, z in pts]
STREAM = [[-2.6, -16], [-1.0, -12], [-1.7, -9], [-1.0, -6.9], [0.8, -5.3], [2.6, -4.4]]
PLAZA = [[-3 + math.sin(a) * 3.1, 0.3 + math.cos(a) * 2.35] for a in [i * math.pi / 6 for i in range(12)]]
PLAY = [[-15.2, -4.4], [-13.4, -6.8], [-9.6, -7.1], [-6.6, -5.9], [-6.3, -3.4], [-8.8, -1.9], [-12.6, -1.8], [-15, -2.6]]
ground = [
    {"r": [-60, -26, 60, 40], "c": "grass"},
    *[{"pts": [[x + math.sin(a) * w * (1 + 0.15 * math.sin(a * 3)), z + math.cos(a) * w * 0.45] for a in [i * math.pi / 4 for i in range(8)]], "c": "grass2"} for x, z, w in ((-10, 4.2, 5), (6.5, 3.6, 4.5), (14.5, -1.8, 2.6), (-4.6, -5.2, 1.7), (12, -11, 5), (-14, -11, 5), (3, -11, 4))],
    {"pts": [[-14, -14], [-14, -9], [-15.6, -5], [-15.2, -0.6], [-11, 0.9], [-6, 0.6], [-3, 0.6], [2, 0.7], [6, 0.35], [10, 0.4], [12.6, -1.6], [12.4, -4.6]], "w": 1.7, "c": "path"},
    {"pts": [[-3, 0], [-3.4, -4], [-4.6, -7.0], [-3.2, -7.7], [1, -7.6], [4.5, -8.2], [9, -8.1], [12.2, -6.4]], "w": 1.35, "c": "path"},
    {"pts": [[-3, 0], [-2.6, 3], [-1, 8]], "w": 1.8, "c": "path"},
    {"pts": PLAZA, "c": "#e6d3ea"}, {"pts": [[-3 + (x + 3) * 0.86, 0.3 + (z - 0.3) * 0.86] for x, z in PLAZA], "c": "#f8eaf3"}, {"pts": [[-3 + (x + 3) * 0.6, 0.3 + (z - 0.3) * 0.6] for x, z in PLAZA], "c": "#efdcec"},
    {"pts": grow(PLAY, 1.04), "c": "#e9a97e"}, {"pts": PLAY, "c": "#ffcf9e"}, {"pts": [[-12.6 + math.sin(a) * 1.7, -4.3 + math.cos(a) * 1.2] for a in [i * math.pi / 4 for i in range(8)]], "c": "#ffb3a0"}, {"pts": [[-8.4 + math.sin(a) * 1.5, -3.5 + math.cos(a) * 1.0] for a in [i * math.pi / 4 for i in range(8)]], "c": "#8fdcc4"},
    {"pts": STREAM, "w": 2.3, "c": "sand", "season": WARM}, {"pts": grow(POND, 1.1), "c": "sand", "season": WARM}, {"pts": STREAM, "w": 2.3, "c": "#ffffff", "season": W_}, {"pts": grow(POND, 1.12), "c": "#ffffff", "season": W_},
    {"pts": STREAM[:-1] + [[2.2, -4.6]], "w": 1.5, "c": "#7fd4ea", "season": WARM}, {"pts": POND, "c": "#6cc9e6", "water": True, "season": WARM},
    {"pts": STREAM, "w": 1.5, "c": "#cfe8fb", "season": W_}, {"pts": POND, "c": "#bfe2fa", "season": W_}, {"pts": [[5.9 + (x - 5.9) * 0.8, -4.2 + (z + 4.2) * 0.8] for x, z in POND], "c": "#d3ecfd", "season": W_},
    *[{"pts": [[x - 0.9, z], [x, z - 0.12 * s], [x + 1.0, z + 0.1]], "w": 0.05, "c": "#ffffff", "season": W_} for x, z, s in ((4, -3.2, 1), (6.8, -4.9, 2), (7.6, -3.1, -2), (4.4, -5.2, 2), (8.6, -4.4, 1))],
]

# ---------- the gate back to the street ----------
gate = [q for s in (-1, 1) for q in (B(0.6, 2.7, 0.6, s * 1.7, 0, 0, "#cfa3d8", g="brick"), B(0.8, 0.16, 0.8, s * 1.7, 2.7, 0, "ledge"), S(0.26, 0.26, 0.26, s * 1.7, 2.84, 0, "#fff0c0", n=12, g="glow"), H(1.2, s * 1.7, 3.1, 0.2))]
gate += [O(1.72, 0.05, 0, 2.7, 0, "ink", n=22, arc=180), O(1.42, 0.04, 0, 2.7, 0, "ink", n=20, arc=180)] + [S(0.17, 0.16, 0.13, math.cos(t) * 1.57, 2.55 + math.sin(t) * 1.57, 0.02, ("tree", "tree2")[i % 2], n=8, g="sway") for i in range(13) for t in (i / 12 * math.pi,)] + [S(0.085, 0.08, 0.06, math.cos(t) * 1.57, 2.65 + math.sin(t) * 1.57, 0.14, ("blossom", "white", "hot")[i % 3], n=7, g="sway") for i in range(11) for t in ((i + 0.5) / 11 * math.pi,)]
gate += move(disc("#5b459c", "gold", 0.75), 0, 3.05, 0.05) + [B(0.2, 0.46, 0.06, -0.14, 2.82, 0.1, "#ff8fb8"), B(0.2, 0.34, 0.06, 0.12, 2.82, 0.1, "#8fd3ff")]
quiet(gate, at=(-14, -8.3)); props.append(prop([B(0.1, 0.1, 0.1, 0, -0.4, 0, "ink")], many=[[-15.7, -8.3], [-12.3, -8.3]], block=[0.7, 0.7], shadow=False))
taps.append({"id": "street", "label": "To the street", "icon": "street", "at": [-14, 0, -8.3], "box": [2.6, 3.2, 0.5], "stand": [-14, -7.6], "act": "go:street.park"})
put(use="hedge-long", many=[[-17.1, -8.3], [-10.9, -8.4], [-8.9, -8.4], [-6.9, -8.4]])

# ---------- fountain ----------
basin = [part("lathe", [28], None, "#f4e3f0", pts=[[0.001, 0], [1.5, 0], [1.55, 0.1], [1.42, 0.14], [1.42, 0.42], [1.56, 0.46], [1.56, 0.55], [1.3, 0.55], [1.28, 0.3], [0.001, 0.3]]), C(1.29, 0.12, 0, 0.32, 0, "#7fd4ea", n=26, g="water"), part("lathe", [18], None, "#fff4f8", pts=[[0.3, 0.3], [0.16, 0.5], [0.13, 1.0], [0.2, 1.12], [0.72, 1.24], [0.78, 1.34], [0.6, 1.34], [0.001, 1.28]]), C(0.62, 0.05, 0, 1.28, 0, "#8fdcf0", n=18, g="water"),
         part("lathe", [14], None, "#fff4f8", pts=[[0.12, 1.3], [0.07, 1.6], [0.1, 1.7], [0.32, 1.78], [0.35, 1.84], [0.001, 1.84]]), F("heart", 0.4, 0.38, 0.14, 0, 2.08, 0, "#ff8fb8"), H(1.6, 0, 0.9, 1.2, "#8fd8ff"), H(2.6, 0, 0.03, 0, "#8fc8ff", b=2.0, flat=True)]
basin += [T(0.025, [[math.sin(a) * 0.6, 1.36, math.cos(a) * 0.6], [math.sin(a) * 0.86, 1.4, math.cos(a) * 0.86], [math.sin(a) * 1.04, 0.95, math.cos(a) * 1.04], [math.sin(a) * 1.1, 0.44, math.cos(a) * 1.1]], "#dff6ff", n=3, season=None) for a in [i * math.pi / 4 for i in range(8)]]
put(basin, at=(-3, 0.3), block=[2.7, 2.7], id="fountain")
taps.append({"id": "fountain", "label": "Make a wish", "icon": "fountain", "at": [-3, 0, 0.3], "box": [3, 2.2, 3], "stand": [-3, 2.2], "act": "wish"})
lamps.append({"at": [-3, 1.6, 0.3], "col": "#a8dcff", "r": 4})
put(use="park-bench", at=(-6.0, -1.35), ry=38, col=["#f0c491", "#5b459c"]); put(use="park-bench", at=(0.35, -0.8), ry=-30, col=["#f0c491", "#5b459c"])
taps.append({"id": "bench", "label": "Sit down", "icon": "seat", "at": [0.35, 0, -0.8], "ry": -30, "box": [1.7, 1.0, 0.6], "act": "sit", "seat": {"p": [0.34, 0.48, -0.78], "ry": -30}})
for x, z in ((-5.7, 1.9), (-0.3, 1.9)):
    quiet([C(0.42, 0.45, 0, 0, 0, "#cfa3d8", top=0.55, n=18), C(0.58, 0.07, 0, 0.42, 0, "ledge", n=18)] + [S(0.24, 0.2, 0.22, math.sin(a) * 0.26, 0.42, math.cos(a) * 0.26, "hedge", n=8, g="sway") for a in (0, 1.6, 3.1, 4.7)] + [S(0.09, 0.08, 0.08, math.sin(i * 2.4) * 0.12 * (i % 4), 0.72 - 0.03 * (i % 4), math.cos(i * 2.4) * 0.12 * (i % 4) + 0.05, ("blossom", "white", "hot", "yellow")[i % 4], n=7, g="sway") for i in range(11)], at=(x, z))
props.append(prop([B(0.1, 0.1, 0.1, 0, -0.4, 0, "soil")], many=[[-5.7, 1.9], [-0.3, 1.9]], block=[0.95, 0.95]))

# ---------- playground ----------
SW = (-12.6, -4.6)
put([q for s in (-1, 1) for q in (T(0.06, [[s * 1.75, 0, 0.75], [s * 1.6, 2.5, 0]], "#9a72e8"), T(0.06, [[s * 1.75, 0, -0.75], [s * 1.6, 2.5, 0]], "#9a72e8"), S(0.1, 0.1, 0.1, s * 1.6, 2.4, 0, "gold", n=10))] + [C(0.055, 3.2, 0, 0.9, 0, "#ff8fb8", n=8, e=[0, 0, 90])], at=SW, block=[3.7, 0.3])
for n, x, c in (("swing1", -0.72, "#ff5a92"), ("swing2", 0.72, "#ffc94d")):
    props.append(prop([B(0.62, 0.05, 0.3, 0, -1.98, 0, c, r=0.02), T(0.014, [[-0.27, 0, 0], [-0.27, -1.95, 0]], "ink", n=2), T(0.014, [[0.27, 0, 0], [0.27, -1.95, 0]], "ink", n=2)], at=(SW[0] + x, 2.5, SW[1]), id=n, block=False, shadow=False))
    taps.append({"id": n, "label": "Swing", "icon": "swing" if n == "swing2" else None, "at": [SW[0] + x, 0.3, SW[1]], "box": [0.75, 2.0, 0.7], "stand": [SW[0] + x, SW[1] + 0.75], "act": "swing"})
taps[-2].pop("icon")
SL = (-8.6, -4.7)
slide = [B(1.1, 0.1, 1.0, -0.9, 1.45, 0, "#ffd95e", r=0.03)] + [C(0.055, 2.9, x, 0, z, "#9a72e8", n=8) for x in (-1.38, -0.42) for z in (-0.44, 0.44)] + [part("cone", [0.95, 0.75], [-0.9, 2.75, 0], "#ff5a92", n=4, e=[0, 45, 0]), S(0.09, 0.09, 0.09, -0.9, 3.45, 0, "gold", n=8), F("tri", 0.4, 0.26, 0.02, -0.68, 3.72, 0, "#7fd6b8", n=1, e=[0, 0, 90], g="sway"), C(0.015, 0.4, -0.9, 3.5, 0, "gold", n=5)]
slide += [B(1.02, 0.5, 0.05, -0.9, 1.52, -0.46, "#8fdcc4", r=0.02), F("star", 0.34, 0.34, 0.05, -0.9, 1.78, -0.41, "#ffd95e")] + [C(0.03, 0.62, -1.62, 0.18 + i * 0.27, -0.3, "#ff9d4d", n=6, e=[90, 0, 0]) for i in range(0)]
slide += [B(0.05, 1.65, 0.05, -1.62, 0, z, "#ff9d4d", e=[0, 0, -8]) for z in (-0.28, 0.28)] + [B(0.05, 0.05, 0.56, -1.7 + i * 0.045, 0.2 + i * 0.26, 0, "#ff9d4d") for i in range(5)]
sl = [[-0.42, 1.52, 0], [-0.1, 1.5, 0], [0.5, 1.05, 0], [1.1, 0.5, 0], [1.6, 0.26, 0], [2.0, 0.24, 0]]
slide += [T(0.05, [[x, y + 0.2, s * 0.36] for x, y, _ in sl], "#ff5a92", n=4) for s in (-1, 1)]
for (x0, y0, _), (x1, y1, _) in zip(sl, sl[1:]):
    ln = math.hypot(x1 - x0, y1 - y0)
    slide.append(B(ln * 1.06, 0.06, 0.72, (x0 + x1) / 2, (y0 + y1) / 2 - 0.03, 0, "#ff8fb8", e=[0, 0, math.degrees(math.atan2(y1 - y0, x1 - x0))]))
slide += [C(0.04, 0.24, 1.7, 0, 0.3, "#9a72e8", n=6), C(0.04, 0.24, 1.7, 0, -0.3, "#9a72e8", n=6)]
put(slide, at=SL, block=[3.5, 1.0]); taps.append({"id": "slide", "label": "Slide", "icon": "slide", "at": [SL[0], 0, SL[1]], "box": [3.6, 2.8, 1.1], "stand": [SL[0] - 2.1, SL[1] + 0.2], "act": "slide"})
# a springy duck to ride
put([C(0.26, 0.05, 0, 0, 0, "#5b459c", n=16)] + [O(0.13, 0.025, 0, 0.09 + i * 0.07, 0, "#8f82ad", n=14, e=[90 + (i % 2) * 8, 0, 0]) for i in range(4)] + [S(0.34, 0.2, 0.24, 0, 0.34, 0, "#ffd95e", n=16), S(0.2, 0.19, 0.18, 0.3, 0.58, 0, "#ffd95e", n=14), S(0.1, 0.035, 0.09, 0.5, 0.7, 0, "#ff9d4d", n=10), S(0.024, 0.03, 0.02, 0.4, 0.78, 0.14, "ink", n=6), S(0.024, 0.03, 0.02, 0.4, 0.78, -0.14, "ink", n=6), S(0.16, 0.1, 0.06, -0.05, 0.42, 0.21, "#ffb52e", n=10), S(0.12, 0.1, 0.08, -0.34, 0.54, 0, "#ffd95e", n=8), C(0.022, 0.5, 0.2, 0.72, 0, "#ff5a92", n=6, e=[90, 0, 0])], at=(-7.4, -2.9), id="rocker", block=[0.8, 0.5])
taps.append({"id": "rocker", "label": "Bouncy duck", "icon": "duck", "at": [-7.4, 0, -2.9], "box": [1.0, 1.0, 0.6], "act": "rock"})

# ---------- bridge over the stream ----------
BX, BZ, BL = -1.35, -7.45, 2.0
arch = lambda x: 0.62 * math.cos(max(-1, min(1, x / BL)) * math.pi / 2)
bridge = []
for i in range(17):
    x = -BL + (i + 0.5) * 2 * BL / 17
    sl_ = math.degrees(math.atan2(arch(x + 0.1) - arch(x - 0.1), 0.2))
    bridge.append(B(0.25, 0.07, 1.5, x, arch(x) - 0.07, 0, ("#e2675f", "#d95a58")[i % 2], e=[0, 0, sl_]))
for s in (-1, 1):
    bridge += [T(0.05, [[x, arch(x) + 0.72, s * 0.72] for x in (-1.9, -1.2, -0.6, 0, 0.6, 1.2, 1.9)], "#e2675f", n=3), T(0.03, [[x, arch(x) + 0.36, s * 0.72] for x in (-1.9, -1.2, -0.6, 0, 0.6, 1.2, 1.9)], "#fff4f8", n=3), T(0.09, [[x, arch(x) - 0.12, s * 0.7] for x in (-1.9, -1.2, -0.6, 0, 0.6, 1.2, 1.9)], "#b9474c", n=3)]
    bridge += [B(0.07, 0.74, 0.07, x, arch(x) - 0.02, s * 0.72, "#e2675f") for x in (-1.2, -0.4, 0.4, 1.2)] + [q for x in (-1.92, 1.92) for q in (B(0.18, 1.0, 0.18, x, 0, s * 0.72, "#b9474c", r=0.03), S(0.1, 0.11, 0.1, x, 1.0, s * 0.72, "#fff0c0", n=8, g="glow"), H(0.6, x, 1.1, s * 0.72 + 0.12))]
quiet(bridge, at=(BX, BZ)); props.append(prop([B(0.1, 0.1, 0.1, 0, -0.4, 0, "soil")], many=[[BX, BZ - 0.74], [BX, BZ + 0.74]], block=[4.0, 0.1], shadow=False))

# ---------- on and around the pond ----------
quiet([C(0.34, 0.02, 0, 0, 0, "#5cc07f", n=14), C(0.3, 0.02, 0, 0.004, 0, "#74d08f", n=14), S(0.09, 0.05, 0.09, 0.05, 0.02, 0.02, "#ffd0e2", n=8)] + [S(0.045, 0.06, 0.08, 0.05 + math.sin(a) * 0.09, 0.02, 0.02 + math.cos(a) * 0.09, "#ff9ec4", n=6) for a in (0, 1.26, 2.5, 3.77, 5.0)], many=[[3.4, -3.1, 20, 1.1], [8.7, -5.3, 140, 1.2], [9.2, -4.0, 80, 0.9]], season=WARM)
quiet([C(0.34, 0.02, 0, 0, 0, "#5cc07f", n=14), C(0.3, 0.02, 0, 0.004, 0, "#74d08f", n=14)], many=[[3.9, -2.75, 0, 0.8], [2.9, -3.5, 0, 0.7], [8.2, -5.7, 0, 0.8], [4.3, -6.0, 0, 1.2], [9.5, -4.5, 0, 0.6], [7.9, -2.6, 0, 1.0]], season=WARM)
reeds = [q for i in range(8) for a, h in ((i * 0.8, 0.75 + (i * 37 % 40) / 100),) for q in (C(0.014, h, math.sin(a) * 0.2, 0, math.cos(a) * 0.13, "leaf", n=4, g="sway"), *([C(0.035, 0.2, math.sin(a) * 0.2, h - 0.08, math.cos(a) * 0.13, "#9a5f3f", n=6, g="sway")] if i % 2 else [S(0.03, h * 0.45, 0.02, math.sin(a) * 0.2 + 0.05, 0, math.cos(a) * 0.13, "leafl", n=5, g="sway")]))]
quiet(reeds, many=[[1.6, -3.3], [10.6, -3.6, 40, 1.1], [6.4, -7.0, 90], [2.4, -6.5, 20, 1.1], [0.3, -4.7, 10, 0.8]])
rock = [S(0.3, 0.2, 0.24, 0, -0.03, 0, "#cbbfe0", n=9), S(0.19, 0.13, 0.17, 0.32, -0.03, 0.08, "#b7a9d2", n=8), S(0.13, 0.09, 0.12, -0.28, -0.03, 0.12, "#ddd3ea", n=7)]
quiet(rock, many=[[1.3, -2.8, 0, 0.9], [7.2, -1.55, 40, 1.0], [10.9, -5.2, 80, 1.2], [3.8, -7.1, 20, 1.1], [9.2, -6.6, 200, 1.0], [-2.7, -6.3, 0, 0.9], [0.6, -8.3, 60, 1.0]])
taps.append({"id": "ducks", "label": "Feed the ducks", "icon": "duck", "at": [5.6, 0, -2.7], "box": [2.6, 0.6, 1.6], "stand": [5.6, -0.95], "act": "ducks", "season": WARM})
taps.append({"id": "skate", "label": "Skate", "icon": "skate", "at": [6, 0, -4.2], "box": [3, 0.4, 2], "stand": [6, -4.2], "act": "skate", "season": W_})
taps.append({"id": "frog", "label": "Frog", "at": [4.3, 0, -6.0], "box": [0.9, 0.6, 0.8], "stand": [4.4, -7.6], "act": "frog", "season": WARM})
rink = [[5.9 + (x - 5.9) * 1.17, -4.2 + (z + 4.2) * 1.22] for x, z in POND]
rl = []
for (x0, z0), (x1, z1) in zip(rink, rink[1:] + rink[:1]):
    rl.append(C(0.03, 1.5, x0, 0, z0, "#5b459c", n=6)); rl.append(S(0.07, 0.07, 0.07, x0, 1.48, z0, "gold", n=8))
    if z0 > -3.2 and z1 > -3.2:
        continue
    rl += bulbs((x0, 1.45, z0), (x1, 1.45, z1), 0.3, 6, ("#ff6a7a", "#ffd95e", "#7dffb8", "#6fc8ff", "#ff9be0"), size=0.05)
quiet(rl, at=(0, 0), season=W_)

# ---------- picture spot, picnic, cart, bandstand ----------
PX = 3.0
ph = [T(0.09, [[q[0] * 2.5, q[1] * 2.5 + 1.35, 0] for q in loop(lambda t: heart(t), 20)], "#fff4f8", closed=True, n=2)]
for i in range(34):
    q = heart(i / 34 * 2 * math.pi)
    ph += [S(0.15, 0.13, 0.13, q[0] * 2.5, q[1] * 2.5 + 1.22, 0.0, ("hedge", "tree2")[i % 2], n=7, g="sway"), S(0.085, 0.08, 0.06, q[0] * 2.5 * 1.03, q[1] * 2.5 + 1.3, 0.13, ("#ff5a92", "#ffd95e", "#fff4f8", "#ff9ec4", "#cdb1ff")[i % 5], n=7, g="sway")]
ph += [S(0.045, 0.05, 0.045, q[0] * 2.12, q[1] * 2.12 + 1.35, 0.1, "warm", n=6, g="glow") for q in loop(lambda t: heart(t), 16)] + [H(1.7, 0, 1.4, 0.1, "#ff9ec0"), B(0.9, 0.16, 0.5, 0, 0, 0, "#fff4f8", r=0.04)]
put(ph, at=(PX, -0.95), block=[1.2, 0.4]); taps.append({"id": "photo", "label": "Take a picture", "icon": "camera", "at": [PX, 0, -0.95], "box": [2.5, 2.6, 0.4], "stand": [PX, -0.35], "face": 0, "act": "photo"})
sq = [B(2.4, 0.02, 1.7, 0, 0, 0, "#ff6a7a")] + [B(0.3, 0.012, 1.7, -0.9 + i * 0.6, 0.014, 0, "#fff4f8") for i in range(4)] + [B(2.4, 0.012, 0.28, 0, 0.018, -0.56 + i * 0.56, "#ffc0c8") for i in range(3)]
sq += [B(0.55, 0.32, 0.4, 0.75, 0.02, -0.4, "wood", r=0.06), O(0.24, 0.025, 0.75, 0.33, -0.4, "woodd", n=14, arc=180), B(0.5, 0.05, 0.42, 0.75, 0.33, -0.4, "#ff6a7a", r=0.02), C(0.2, 0.02, 0.1, 0.03, 0.3, "white", n=16), *move([C(0.12, 0.05, 0, 0, 0, "#f0b46a", n=12), S(0.1, 0.05, 0.1, 0, 0.04, 0, "#ff8fb8", n=10), S(0.03, 0.03, 0.03, 0, 0.13, 0, "red", n=6)], 0.1, 0.05, 0.3), F("half", 0.4, 0.4, 0.1, -0.1, 0.05, -0.42, "#ff5a6a", n=8), F("half", 0.46, 0.46, 0.08, -0.1, 0.04, -0.42, "#4fb879", n=8, e=[0, 0, 0]), C(0.05, 0.2, 0.6, 0.03, 0.35, "#ffd95e", n=10), C(0.05, 0.2, 0.75, 0.03, 0.42, "#ff9ec4", n=10), B(0.55, 0.14, 0.34, -0.85, 0.03, -0.5, "#cdb1ff", r=0.06, e=[0, 20, 0])]
quiet(sq, at=(9.3, 2.4), ry=-8, season=WARM); taps.append({"id": "picnic", "label": "Picnic", "icon": "picnic", "at": [9.3, 0, 2.4], "box": [2.4, 0.6, 1.7], "stand": [9.0, 3.6], "act": "picnic", "season": WARM})
quiet([C(0.03, 2.2, 0, 0, 0, "white", n=6), part("cone", [1.25, 0.5], [0, 1.85, 0], "#ffd95e", n=12), C(1.25, 0.03, 0, 1.83, 0, "#fff4f8", n=12)], at=(10.7, 1.5), season=U_)
put(use="food-cart", at=(-5.3, -3.7), col=["#9a72e8", "#fff4f8"], ry=0)
quiet([q for i in range(5) for q in (C(0.08, 0.2, -0.55 + i * 0.27, 1.06, 0.15, ("#f4525f", "#fff4f8")[i % 2], top=0.11, n=9), S(0.1, 0.07, 0.1, -0.55 + i * 0.27, 1.23, 0.15, "#fff0b8", n=8))] + [C(0.3, 0.55, 0, 2.42, 0, "#f4525f", top=0.42, n=16)] + [B(0.1, 0.53, 0.04, math.sin(a) * 0.365, 2.43, math.cos(a) * 0.365, "#fff4f8", e=[12, math.degrees(a), 0]) for a in [i * math.pi / 5 for i in range(10)]] + [S(0.15, 0.13, 0.15, math.sin(i * 2.4) * 0.08 * (i % 4), 2.93 + 0.05 * (i % 3), math.cos(i * 2.4) * 0.08 * (i % 4) + 0.04, ("#fff0b8", "#fff8e0")[i % 2], n=8) for i in range(9)], at=(-5.3, -3.7))
taps.append({"id": "cart", "label": "Popcorn", "icon": "popcorn", "at": [-5.3, 0, -3.7], "box": [1.8, 2.6, 0.9], "stand": [-5.3, -2.7], "act": "snack"})
GX, GZ = 13.4, -5.2
gz = [C(2.1, 0.3, 0, 0, 0, "#fff4f8", n=8), C(1.95, 0.03, 0, 0.3, 0, "#e9b98a", n=8), C(2.25, 0.12, 0, 0, 0, "#cdb1ff", n=8), B(1.4, 0.15, 0.5, 0, 0, 2.1, "#fff4f8")]
for i in range(8):
    a = (i + 0.5) * math.pi / 4
    x, z = math.sin(a) * 1.85, math.cos(a) * 1.85
    gz += [C(0.07, 2.3, x, 0.3, z, "#fff4f8", n=8), S(0.1, 0.06, 0.1, x, 2.5, z, "gold", n=8)]
    if i != 7:
        b = (i + 1.5) * math.pi / 4
        x2, z2 = math.sin(b) * 1.85, math.cos(b) * 1.85
        if i != 7 - 0:
            gz += [B(1.42, 0.06, 0.06, (x + x2) / 2, 1.0, (z + z2) / 2, "#cdb1ff", e=[0, math.degrees((a + b) / 2), 0]), B(1.42, 0.45, 0.02, (x + x2) / 2, 0.42, (z + z2) / 2, "#ffe3ee", e=[0, math.degrees((a + b) / 2), 0])]
gz += [part("cone", [2.5, 1.35], [0, 2.6, 0], "#ff8fb8", n=8, e=[0, 22.5, 0]), part("cone", [2.52, 0.2], [0, 2.52, 0], "#fff4f8", n=8, e=[0, 22.5, 0]), C(0.3, 0.4, 0, 3.75, 0, "#fff4f8", n=8), part("cone", [0.45, 0.5], [0, 4.1, 0], "#ff8fb8", n=8), S(0.09, 0.1, 0.09, 0, 4.55, 0, "gold", n=8)]
for i in range(8):
    a, b = (i + 0.5) * math.pi / 4, (i + 1.5) * math.pi / 4
    gz += bulbs((math.sin(a) * 2.2, 2.55, math.cos(a) * 2.2), (math.sin(b) * 2.2, 2.55, math.cos(b) * 2.2), 0.18, 5, size=0.05)
gz += [H(2.4, 0, 0.36, 0, "#ffb866", flat=True), C(0.1, 0.03, -0.75, 0.33, 0.4, "ink", n=10), C(0.015, 1.1, -0.75, 0.33, 0.4, "ink", n=5), S(0.05, 0.07, 0.05, -0.75, 1.4, 0.42, "#8f82ad", n=8)]
quiet(gz, at=(GX, GZ))
taps.append({"id": "stage", "label": "Dance", "icon": "music", "at": [GX, 0, GZ], "box": [3.6, 3.4, 3.6], "stand": [GX, GZ + 0.7], "face": 0, "act": "band"})
lamps += [{"at": [GX, 2.2, GZ + 0.6], "r": 4.5, "col": "#ffcf9a"}, {"at": [PX, 1.6, -0.2], "r": 3, "col": "#ffb0c8"}, {"at": [-5.3, 1.7, -3.0], "r": 2.6}]
LAMPS = [(-10.8, -0.6), (1.4, 2.0), (7.8, 1.4), (12.0, 1.6), (-15.9, -6.9)]
put(use="lamp-post", many=[[x, z, 0, 0.95] for x, z in LAMPS], col=["#3b2a6b"]); lamps += [{"at": [x, 2.5, z + 0.2], "r": 3.4} for x, z in LAMPS]
put(use="park-bench", at=(7.9, -0.75), ry=0, col=["#ff9ec4", "#5b459c"]); taps.append({"id": "bench2", "label": "Sit down", "icon": "seat", "at": [7.9, 0, -0.75], "box": [1.7, 1.0, 0.6], "act": "sit", "seat": {"p": [7.9, 0.48, -0.73]}}); put(use="bin", at=(-7.9, 2.3), col=["#7fcdb8", "#fff4f8"])

# ---------- the bus to the countryside ----------
from town_country import bus_stop
put(bus_stop(), at=(14.4, 1.15), block=[2.3, 0.7], sc=0.94)
taps.append({"id": "bus", "label": "Bus to the countryside", "icon": "bus", "at": [15.7, 0, 1.5], "box": [0.9, 2.9, 0.3], "stand": [15.7, 2.3], "act": "go:country.bus"})

# ---------- trees, bushes, flowers ----------
put(use="tree-round", many=[[-5.9, -7.0, 30, 1.0], [11.9, -1.2 + 0.0, 200, 0.0001]][:1] + [[15.9, -2.0, 90, 1.1], [-16.4, 0.6, 30, 1.1], [17.2, 3.6, 0, 1.0]])
quiet(use="tree-round", many=[[-17.6, -10.5, 0, 1.3], [-11.2, -11, 60, 1.25], [-8.0, -10.6, 120, 1.15], [-4.6, -11.4, 0, 1.3], [1.4, -10.6, 200, 1.2], [4.8, -11.2, 90, 1.3], [8.4, -10.4, 10, 1.15], [11.2, -11.6, 0, 1.35], [15.8, -10.2, 40, 1.25], [19.6, -8, 0, 1.3], [-20.5, -6, 0, 1.3], [19.4, -2, 100, 1.2], [-20.2, 0.5, 0, 1.2]])
quiet(use="tree-tall", many=[[-19.6, -14, 0, 1.3], [-9.5, -14.4, 0, 1.4], [-6.5, -14.8, 0, 1.25], [3, -14.6, 0, 1.35], [7, -14.2, 0, 1.45], [14, -14.6, 0, 1.4], [18.4, -13, 0, 1.3], [22.4, -10, 0, 1.4], [-23.6, -10, 0, 1.4]])
quiet(use="tree-pine", many=[[-15.8, -13, 0, 1.3], [-2.6, -13.6, 0, 1.4], [10, -14.8, 0, 1.4], [17.2, -11.4, 0, 1.2], [-22, -12, 0, 1.4], [24, -6, 0, 1.3]])
put(use="bush", many=[[-10.0, -8.0 + 0.3, 0], [-16.6, -3.4, 40, 1.1], [11.3, -7.4, 0, 1.0], [15.9, -7.6, 60, 1.2], [6.8, -8.9 + 0.0, 0, 0.9], [-0.2, -9.2, 0, 1.0], [-14.8, 3.3, 30, 1.0]])
quiet(use="tulip-bed", many=[[-6.7, 3.6, 10], [-5.4, 4.0, -10], [1.7, 3.4, 0], [3.0, 3.9, 20], [12.4, 3.6, 0], [1.9, -0.7 - 0.0, 0, 0.8], [4.4, -0.9, 0, 0.8]], col=["hot", "#ffd95e", "white"], season=["spring", "summer"])
big = [q for i in range(16) for a, d in ((i * 2.4, 0.05 + 0.15 * math.sqrt(i)),) for q in (S(0.13, 0.12, 0.12, math.sin(a) * d * 1.5, 0, math.cos(a) * d * 0.7, "hedge", n=9, g="sway"), S(0.085, 0.07, 0.08, math.sin(a) * d * 1.5, 0.17 + 0.06 * (i % 3), math.cos(a) * d * 0.7, ("blossom", "white", "#cdb1ff", "yellow")[i % 4], n=7, g="sway"))]
quiet(big, many=[[-8.2, 4.4, 0, 1.1], [4.4, 4.9, 20, 1.2], [-14.6, 5.2, 0, 1.2], [6.6, 1.7, 0, 0.9], [-4.9, 5.4, 0, 1.0], [0.9, 5.3, 0, 1.0], [15.2, 5.6, 0, 1.2], [-12.4, 0.0, 0, 0.8], [11.0, 5.4, 0, 1.0], [-10.6, 6.4, 0, 1.3], [7.4, 7.0, 0, 1.4]])
quiet(use="bush", many=[[-18, -9, 0, 1.2], [-6.2, -12.4, 0, 1.4], [-0.6, -12.6, 40, 1.3], [6.4, -12.6, 0, 1.4], [13, -12.8, 0, 1.4], [2.9, -9.4, 0, 1.1], [9.9, -9.4, 30, 1.1], [18, -6.5, 0, 1.3], [-12.8, -12.8, 0, 1.4]])
quiet(use="tulip-bed", many=[[-12.5, -1.0, 0, 0.9], [11.0, -2.6, 70, 0.9], [14.7, -0.6, 0], [-4.9, -4.4, 80], [-16.0, -1.6, 0]], col=["#cdb1ff", "white", "#ff9ec4"], season=["spring", "summer"])
tuft = [K(0.035, 0.2 + 0.05 * (i % 2), (i - 1) * 0.07, 0, 0.02 * (i % 2), "grass2" if i != 1 else "hedge", n=4, g="sway", e=[0, 0, (1 - i) * 16]) for i in range(3)]
spots = [(r.uniform(-17, 17), r.uniform(1.6, 6.5)) for _ in range(44)] + [(r.uniform(-17, 17), r.uniform(-10, -8.6)) for _ in range(12)]
quiet(tuft, many=[[x, z, r.uniform(0, 90), r.uniform(0.9, 1.6)] for x, z in spots if not (-4.5 < x < 0.5) and not 8 < x < 10.7 and not (-13.6 < x < -9.8 and 1.9 < z < 3.9)], season=WARM)
daisy = [C(0.008, 0.12, 0, 0, 0, "leaf", n=3), S(0.055, 0.018, 0.055, 0, 0.115, 0, "white", n=7), S(0.022, 0.02, 0.022, 0, 0.13, 0, "yellow", n=5)]
quiet(daisy, many=[[x + r.uniform(-0.8, 0.8), z + r.uniform(-0.5, 0.5), 0, r.uniform(0.9, 1.4)] for x, z in spots[:44] for _ in range(2) if not (-5 < x < 1) and not 7.5 < x < 11 and not (-14.2 < x < -9.4 and 1.4 < z < 4.4)], season=["spring", "summer"])
mush = [q for i in range(7) for a, k in ((i / 7 * 6.283, 1 + 0.25 * (i % 2)),) for q in (C(0.035 * k, 0.12 * k, math.sin(a) * 0.5, 0, math.cos(a) * 0.36, "cream", n=8), D(0.095 * k, 0.08 * k, 0.095 * k, math.sin(a) * 0.5, 0.1 * k, math.cos(a) * 0.36, "#ff6a7a", n=10), S(0.018, 0.012, 0.018, math.sin(a) * 0.5 + 0.03, 0.16 * k, math.cos(a) * 0.36 + 0.04, "white", n=5))]
quiet(mush, at=(14.3, 3.9)); taps.append({"id": "fairy", "label": "Mushrooms", "at": [14.3, 0, 3.9], "box": [1.3, 0.4, 1.0], "stand": [13.2, 3.9], "act": "fairy"})
taps.append({"id": "squirrel", "label": "Squirrel", "at": [-5.9, 1.2, -6.8], "box": [0.9, 1.2, 0.6], "stand": [-5.5, -5.6], "act": "squirrel"})
# the city beyond the trees
import town_street
town_street.sky.seed(5)
for i, x in enumerate(range(-46, 47, 6)):
    if i in (7, 8):
        continue
    quiet(block(town_street.sky.uniform(3.6, 5), town_street.sky.uniform(9, 14) + abs(x) * 0.02, town_street.SHADES[(i * 3) % 8], i % 4), at=(x + 1.5, -24))
for i, x in enumerate((-31, -21, -9, -1, 9, 22, 33)):
    quiet(block(4.6, town_street.sky.uniform(15, 21), town_street.SHADES[(i * 5 + 2) % 8], (i + 2) % 4), at=(x, -31))
balloon = [S(0.95, 1.05, 0.95, 0, 1.0, 0, "#ff8fb8", n=18), K(0.8, 0.9, 0, 0.45, 0, "#ff8fb8", n=16, e=[180, 0, 0]), B(0.5, 0.36, 0.5, 0, 0, 0, "wood", r=0.05)] + [S(0.2, 1.06, 0.98, 0, 1.0, 0, "#ffd95e", n=16), S(0.98, 1.06, 0.2, 0, 1.0, 0, "#fff4f8", n=16)] + [C(0.012, 0.9, x, 0.3, z, "ink", n=3) for x in (-0.2, 0.2) for z in (-0.2, 0.2)]
props.append(prop(balloon, at=(7.4, 9.0, -20), id="balloon", block=False, shadow=False, sc=1.2))

# ---------- the seasons ----------
leafcol = ("#f0954a", "#dd6f4a", "#ffc94d", "#c9553f")
leaves = [S(r.uniform(0.05, 0.09), 0.015, 0.05, r.uniform(-1.8, 1.8), 0.0, r.uniform(-1, 1), leafcol[i % 4], n=5, e=[0, r.uniform(0, 180), 0]) for i in range(26)]
quiet(leaves, many=[[-14, 2.4], [-10, 3.6, 30], [-6, 2.9, 90], [-1.2, 3.4, 10], [3, 2.2, 60], [6.5, 3.4], [12, 2.6, 40], [14.8, -0.8, 80], [-4.6, -5.6, 20], [12, -8], [-10, -7.7, 0]], season=A_)
put(use="pumpkin", many=[[12.0, -2.9, 0, 1.0], [12.4, -2.6, 40, 0.7], [14.8, -2.8, 0, 1.1], [-12.0, -7.5, 0, 1.2], [-15.6, -7.4, 0, 0.9], [-8.4, 1.5, 0, 0.9]], col=["#f58a3c"], season=A_)
petals = [S(r.uniform(0.04, 0.07), 0.012, 0.04, r.uniform(-1.8, 1.8), 0, r.uniform(-1, 1), ("#ffb7d2", "#ff9cc2", "#ffe3ee")[i % 3], n=5) for i in range(24)]
quiet(petals, many=[[-6, -5.8], [-15.6, 1.4, 40], [15, 2.6, 0], [15.2, -1.2, 90], [-1.4, -8.2], [4, -7.7, 30]], season=S_)
drift = [S(0.7, 0.2, 0.4, 0, -0.04, 0, "white", n=12), S(0.45, 0.16, 0.32, 0.6, -0.04, 0.08, "#f1f6ff", n=10)]
quiet(drift, many=[[-15.2, 2.6], [-6.8, 3.4, 20], [2, 3.2, 0], [5.6, 2.4, 160], [9.6, 3.0, 0, 1.2], [13.8, 1.0, 30], [-5, -5.2], [-16.2, -2.4], [11.6, -7.9]], season=W_)
quiet(wreath, many=None or [[-15.7, -7.95], [-12.3, -7.95]], at=None, season=W_) if False else None
for x in (-15.7, -12.3):
    quiet(wreath, at=(x, 2.0, -7.95), season=W_)
put(use="tree-pine", at=(9.4, 2.4), sc=0.95, season=W_, block=[0.9, 0.9])
quiet([S(0.05, 0.055, 0.05, math.sin(i * 2.4) * (1.0 - i * 0.03), 0.65 + i * 0.105, math.cos(i * 2.4) * (1.0 - i * 0.03), ("#ff6a7a", "#ffd95e", "#7dffb8", "#6fc8ff", "#ff9be0")[i % 5], n=6, g="glow") for i in range(30)] + [F("star", 0.5, 0.5, 0.1, 0, 3.95, 0, "#ffd95e", g="glow"), H(1.5, 0, 2.0, 1.0, "#c98a4e")] + [B(0.4, 0.3, 0.34, 0.7, 0, 0.7, "#ff5a92", r=0.03), B(0.42, 0.06, 0.08, 0.7, 0.13, 0.7, "#ffd95e"), B(0.3, 0.24, 0.3, -0.6, 0, 0.8, "#7fd6b8", r=0.03), B(0.06, 0.25, 0.31, -0.6, 0, 0.8, "white")], at=(9.4, 2.4), season=W_)
taps.append({"id": "tree", "label": "Light the tree", "icon": "gift", "at": [9.4, 0, 2.4], "box": [1.9, 4, 1.9], "stand": [9.4, 3.9], "act": "tree", "season": W_})

# stairs down to the subway
props.append(prop(use="subway-entry", at=(-11.6, 2.9), col=["#7a4fd0", "#fff4f8"]))
taps.append({"id": "subway", "label": "Subway", "icon": "s-train", "at": [-11.90, 0, 2.9], "box": [1.2, 2.3, 2.8], "ry": -90, "stand": [-13.15, 2.9], "face": 90, "act": "down"})

# ---------- the jetty of the restaurant on the lake: lanterns, an arch with a golden comet, and the boat that src/places/park.ts puts beside it ----------
JX, JZ = 8.35, -6.35
jetty = [B(0.27, 0.07, 1.7, (i - 1.5) * 0.28, 0.06, 0.05, ("#d9ab84", "#cf9f79")[i % 2], f="woodz") for i in range(4)] + [B(1.2, 0.04, 0.06, 0, 0.09, 0.92, "gold", f="metal")]
for s in (-1, 1): jetty += [C(0.035, 2.15, s * 0.68, 0, -0.75, "gold", n=7, f="metal"), C(0.03, 0.75, s * 0.62, 0, 0.84, "gold", n=6, f="metal"), B(0.15, 0.2, 0.15, s * 0.62, 0.77, 0.84, "#ffe3a4", g="glow"), K(0.15, 0.11, s * 0.62, 0.97, 0.84, "gold", n=4, e=[0, 45, 0]), H(0.7, s * 0.62, 0.87, 0.9, "#ffb45e")]
jetty += [O(0.68, 0.035, 0, 2.12, -0.75, "gold", n=18, arc=180, f="metal")] + [S(0.045, 0.05, 0.045, math.cos(t) * 0.68, 2.05 + math.sin(t) * 0.68, -0.68, "#fff0c0", n=6, g="glow") for t in [math.pi * i / 8 for i in range(1, 8)]]
jetty += [F("star", 0.46, 0.46, 0.09, 0.1, 2.3, -0.7, "#ffe08a", n=2, e=[0, 0, -14], g="glow")] + [T(0.017, [[-0.1, 2.32 + d, -0.7], [-0.32, 2.38 + d * 1.6, -0.7], [-0.52, 2.34 + d * 2.2, -0.7]], "gold", f="metal") for d in (0, 0.07, -0.07)] + [H(0.9, 0.1, 2.3, -0.6, "#ffc060")]
quiet(jetty, at=(JX, JZ)); lamps.append({"at": [JX, 1.4, JZ + 0.6], "col": "#ffc98a", "r": 3.4})
taps.append({"id": "comet", "label": "Star dinner", "icon": "cm-comet", "at": [JX, 0, JZ - 0.3], "box": [1.5, 2.8, 1.2], "stand": [JX, -7.45], "face": 0, "act": "go:comet.boat"})

PLACE = {"id": "park", "name": "Park", "icon": "t-park-tree", "kind": "street", "area": [-17, -8.3, 17, 5],
         "view": {"tall": 8.4, "wide": 5.2, "pitch": 14.5, "y": 2.5, "portrait": {"tall": 10.4, "wide": 4.9, "pitch": 15.5, "y": 3.0}},
         "sky": {"haze": [8, 26, 0.5], "horizon": -26, "sun": [-0.16, 0.36]},
         "arrive": {"start": {"at": [-3, 3.0]}, "street": {"at": [-14, -7.2]}, "bus": {"at": [15.4, 2.6]}, "subway": {"at": [-13.15, 2.85]}, "comet": {"at": [8.35, -7.45]}},
         "ground": ground, "props": props, "taps": taps, "lamps": lamps}


def write(path): save(path, PLACE)
