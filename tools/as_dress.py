"""The dress house in Lantern Bay: a street style studio on the left, a moon gate around the door, and the old silk hall on the right. Run it alone: python3 tools/as_dress.py
What she does here is in src/places/as-dress.ts and src/world/asia/dress/."""
import math, os
import townkit
from townkit import *

props, taps, lamps = [], [], []
def put(parts=None, **k): props.append(prop(parts, **k))
def quiet(parts=None, at=(0, 0), **k): props.append(prop(parts, at=at, block=False, shadow=False, **k))
def tap(id, label, icon, x, z, box, act, stand=None, y=0, **k): taps.append({"id": id, "label": label, **({"icon": icon} if icon else {}), "at": [x, y, z], "box": box, **({"stand": stand} if stand else {}), "act": act, **k})
def lamp(x, y, z, r, col): lamps.append({"at": [x, y, z], "r": r, "col": col, "always": True})
W, DP, HH = 11.8, 5.8, 3.5; Z = -DP / 2
WOOD, WOOD2, DARK, GOLD, PAPER, RED = "#a5643c", "#8a4e30", "#4c2f2c", "#e9b850", "#ffe9c4", "#c2303c"
PLUM, PLUM2, PINK, CYAN = "#3b2858", "#2c1e46", "#ff6fae", "#5fd8f0"
SILK = ["#c2303c", "#e9b03c", "#2f6f66", "#33456b", "#d98a9c", "#f3ead8", "#6a4a86", "#e07a4a", "#7fb0c8", "#8fa56a"]

# ---------- walls ----------
wall = [B(3.98, HH, 0.03, -3.91, 0, Z + 0.015, PLUM), B(3.98, 0.9, 0.05, -3.91, 0, Z + 0.025, PLUM2), B(3.98, 0.03, 0.06, -3.91, 0.9, Z + 0.03, PINK, g="glow")]
# timber and paper in the silk hall
for x in (0.86, 2.3, 3.72, 5.14, 5.84): wall.append(B(0.13, HH, 0.13, x, 0, Z + 0.07, WOOD2, f="woody"))
wall += [B(5.1, 0.15, 0.15, 3.35, 2.62, Z + 0.09, WOOD, f="woodx"), B(5.1, 0.12, 0.14, 3.35, HH - 0.12, Z + 0.08, WOOD2, f="woodx"), B(5.1, 0.5, 0.06, 3.35, 0, Z + 0.03, WOOD, f="woodx"), B(5.1, 0.06, 0.1, 3.35, 0.5, Z + 0.05, WOOD2, f="woodx")]
def lattice(x, w, y=0.56, h=2.06):
    p = [B(w, h, 0.02, x, y, Z + 0.02, PAPER, g="glow")]; n = max(3, round(w / 0.24))
    p += [B(0.022, h, 0.03, x - w / 2 + w * i / n, y, Z + 0.045, WOOD2) for i in range(1, n)]
    p += [B(w, 0.022, 0.03, x, y + h * i / 7, Z + 0.048, WOOD2) for i in (1, 2, 5, 6)]
    return p
wall += lattice(1.58, 1.3) + lattice(3.01, 1.3) + lattice(5.49, 0.56)
quiet(wall)
# carved band over the beam: clouds in gold
quiet([q for i in range(9) for q in (O(0.13, 0.018, 1.15 + i * 0.56, 2.98, Z + 0.09, GOLD, n=14, arc=250, e=[0, 0, 20 if i % 2 else 160]), O(0.06, 0.016, 1.15 + i * 0.56, 2.98, Z + 0.09, GOLD, n=10, arc=250, e=[0, 0, 200 if i % 2 else -20]))])

# ---------- the moon gate around the door ----------
DX = -0.6
gate = [O(1.42, 0.12, DX, 1.32, Z + 0.1, WOOD, n=44, f="gloss"), O(1.3, 0.03, DX, 1.32, Z + 0.17, GOLD, n=40), C(1.4, 0.04, DX, 1.32, Z + 0.03, "#f6e3c6", n=44, e=[90, 0, 0])]
gate += [B(1.16, 2.2, 0.07, DX, 0, Z + 0.09, WOOD2, f="woody")]
for s in (-1, 1): gate += [B(0.5, 2.06, 0.05, DX + s * 0.265, 0.02, Z + 0.13, "#7a2c2c", f="gloss"), B(0.36, 1.0, 0.03, DX + s * 0.265, 0.92, Z + 0.15, PAPER, g="glow"), *[B(0.02, 1.0, 0.03, DX + s * 0.265 + i * 0.12, 0.92, Z + 0.165, WOOD2) for i in (-1, 0, 1)], *[B(0.36, 0.02, 0.03, DX + s * 0.265, 1.1 + i * 0.2, Z + 0.167, WOOD2) for i in range(4)], O(0.05, 0.012, DX + s * 0.07, 0.78, Z + 0.18, GOLD, n=14), B(0.36, 0.5, 0.02, DX + s * 0.265, 0.18, Z + 0.15, "#8e3a34")]
# plum blossom branch over the ring
gate += [T(0.028, [[-1.75, 2.1, Z + 0.22], [-1.2, 2.62, Z + 0.26], [-0.5, 2.78, Z + 0.28], [0.2, 2.62, Z + 0.24]], DARK, n=6), T(0.016, [[-0.9, 2.74, Z + 0.27], [-0.6, 3.05, Z + 0.27], [-0.2, 3.16, Z + 0.26]], DARK, n=4), T(0.014, [[-1.35, 2.5, Z + 0.26], [-1.6, 2.85, Z + 0.27]], DARK, n=3)]
for i, (x, y) in enumerate(((-1.6, 2.86), (-1.42, 2.6), (-1.15, 2.7), (-0.85, 2.84), (-0.62, 3.06), (-0.4, 3.02), (-0.18, 3.17), (-0.3, 2.82), (0.02, 2.74), (0.2, 2.62), (-1.7, 2.2), (-1.05, 2.5))):
    c = ("#ff9fc0", "#ffd3e0", "#ff7fa8")[i % 3]; gate += [S(0.045, 0.045, 0.02, x + math.sin(a) * 0.045, y - 0.045 + math.cos(a) * 0.045, Z + 0.31, c, n=6) for a in (0, 1.2566, 2.5133, 3.7699, 5.0265)] + [S(0.022, 0.022, 0.02, x, y - 0.02, Z + 0.33, GOLD, n=5)]
quiet(gate)
put([B(1.3, 0.05, 0.3, 0, 0, 0, WOOD2, f="woodx")], at=(DX, Z + 0.2), block=False)

# ---------- street style studio ----------
TX, TZ = -3.5, -1.15
sky = []
for i, (x, w, h) in enumerate(((-5.55, 0.5, 1.5), (-5.05, 0.42, 2.0), (-4.6, 0.5, 1.35), (-4.12, 0.36, 2.35), (-3.7, 0.5, 1.75), (-3.2, 0.44, 2.15), (-2.75, 0.4, 1.5), (-2.35, 0.36, 1.9), (-2.05, 0.22, 1.2))):
    c = ("#5a3f8c", "#4a3478", "#6a4a9c")[i % 3]; sky.append(B(w, h, 0.03, x, 0.93, Z + 0.05, c))
    n = int(w / 0.12); sky += [B(0.05, 0.07, 0.02, x + (j - (n - 1) / 2) * 0.11, 1.08 + k * 0.17, Z + 0.07, ("#ffd98a", "#8fe6ff", "#ff9fd0")[(i + j * 2 + k) % 3], g="glow") for k in range(int((h - 0.25) / 0.17)) for j in range(n) if (i * 7 + j * 5 + k * 3) % 4 < 2]
sky += [H(1.7, TX, 1.7, Z + 0.09, "#ff7fc0"), C(0.3, 0.02, -5.2, 3.12, Z + 0.05, "#ffe9b8", g="glow", n=20, e=[90, 0, 0])]
quiet(sky)
quiet([O(1.12, 0.045, 0, 0, 0, "#ffd3ea", n=48, g="glow"), O(1.27, 0.018, 0, 0, 0, "#9fefff", n=48, g="glow")], at=(TX, 1.62, Z + 0.24), id="ring")
quiet([C(0.92, 0.1, 0, 0, 0, "#251a3a", n=36), O(0.93, 0.02, 0, 0.055, 0, PINK, n=40, e=[90, 0, 0], g="glow"), H(1.5, 0, 0.012, 0, "#ff7fc0", n=24, flat=True)], at=(TX, TZ))
quiet([C(0.8, 0.045, 0, 0, 0, "#f6eefc", n=36, f="gloss"), O(0.62, 0.008, 0, 0.046, 0, "#c9b8e0", n=36, e=[90, 0, 0]), *[B(0.03, 0.004, 0.1, math.sin(i * 0.7854) * 0.71, 0.045, math.cos(i * 0.7854) * 0.71, "#ff9fd0", e=[0, i * 45, 0]) for i in range(8)]], at=(TX, 0.1, TZ), id="table")
# photo lamps on stands, turned to the table
for s in (-1, 1): put([C(0.018, 1.75, 0, 0, 0, "#1f1830", n=6), *[B(0.3, 0.02, 0.03, 0.1 * math.sin(a), 0.01, 0.1 * math.cos(a), "#1f1830", e=[0, math.degrees(a) + 90, 0]) for a in (0.5, 2.6, 4.7)], B(0.44, 0.58, 0.1, 0, 1.62, 0, "#1f1830", e=[8, -s * 30, 0]), B(0.38, 0.52, 0.02, -s * 0.03, 1.63, 0.06, "#fff3e0", e=[8, -s * 30, 0], g="glow")], at=(TX + s * 1.38, TZ - 0.75), block=[0.3, 0.3])
# clothes rail along the left wall
def hung(c, c2, kind, z):
    p = [T(0.008, [[0, 1.42, z], [0.02, 1.36, z], [0, 1.33, z]], "#d8d2e6", n=2), B(0.36, 0.015, 0.02, 0, 1.32, z, "#d8b48a", r=0)]
    if kind == 0: return p + [B(0.42, 0.52, 0.07, 0, 0.8, z, c, r=0.02), B(0.11, 0.46, 0.08, 0.24, 0.86, z, c2, e=[0, 0, 9], r=0.02), B(0.11, 0.46, 0.08, -0.24, 0.86, z, c2, e=[0, 0, -9], r=0.02), B(0.42, 0.05, 0.08, 0, 0.77, z, c2)]
    if kind == 1: return p + [B(0.38, 0.5, 0.06, 0, 0.82, z, c, r=0.02), B(0.38, 0.05, 0.07, 0, 0.8, z, c2)]
    return p + [part("skirt", [0.13, 0.26, 0.62, 13, 0.02], [0, 1.32, z], c, sc=[1, 1, 0.3]), B(0.27, 0.04, 0.09, 0, 1.3, z, c2)]
rail = [C(0.02, 1.5, 0, 1.4, -0.75, "#e9c46a", n=8, e=[90, 0, 0])] + [C(0.02, 1.42, 0, 0, s * 0.73, "#e9c46a", n=8) for s in (-1, 1)] + [B(0.5, 0.025, 0.05, 0, 0, s * 0.73, "#e9c46a") for s in (-1, 1)] + [B(0.4, 0.03, 1.44, 0, 0.16, 0, "#f6eefc")]
for i, (c, c2, k) in enumerate((("#1f3a4d", "#e9b03c", 0), ("#8fa58a", "#f3ece0", 1), ("#5a5f6e", "#23232e", 2), ("#e9b8c0", "#c2405a", 0), ("#e9dfcb", "#8a6a52", 1), ("#23232e", "#b5bcc8", 0), ("#6f8fb8", "#33456b", 2), ("#c9b8e0", "#6a4a86", 0), ("#b8553d", "#f3ece0", 1))): rail += hung(c, c2, k, -0.6 + i * 0.15)
for i, c in enumerate(("#23232e", "#8a2f3c", "#f3ece0")): rail += [B(0.1, 0.05, 0.24, s * 0.07, 0.19, -0.42 + i * 0.42, c, r=0.02) for s in (-1, 1)] + [B(0.09, 0.09, 0.12, s * 0.07, 0.21, -0.47 + i * 0.42, c, r=0.03) for s in (-1, 1)]
put(rail, at=(-5.42, 0.5), block=[0.6, 1.6])
# speaker with a plant on it, by the gate
put([B(0.4, 0.75, 0.36, 0, 0, 0, "#251a3a", r=0.03), C(0.14, 0.03, 0, 0.24, 0.17, PINK, n=20, e=[90, 0, 0]), C(0.1, 0.035, 0, 0.24, 0.175, "#1a1228", n=18, e=[90, 0, 0]), C(0.075, 0.03, 0, 0.56, 0.17, CYAN, n=16, e=[90, 0, 0]), C(0.05, 0.035, 0, 0.56, 0.175, "#1a1228", n=14, e=[90, 0, 0]), C(0.09, 0.13, 0, 0.75, 0, "#f3ece0", top=0.11, n=14), *[F("leaf", 0.12, 0.34, 0.01, math.sin(a) * 0.08, 0.98, math.cos(a) * 0.05, ("#4f9e72", "#6fbb80")[i % 2], n=3, e=[18 * math.cos(a), 0, -34 * math.sin(a)]) for i, a in enumerate((0, 1.2, 2.4, 3.6, 4.8))]], at=(-5.45, -1.7), block=[0.45, 0.42], id="speaker")

# ---------- the silk hall ----------
SX = 2.4
# folding screen: four gold leaves, one pine and cranes across them
def leafpanel(i):
    q = [B(0.56, 1.96, 0.035, 0, 0.04, 0, DARK, f="gloss"), B(0.5, 1.9, 0.045, 0, 0.07, 0, "#f0cd7c"), *[B(0.5, 0.005, 0.047, 0, 0.45 + k * 0.38, 0, "#e2b85e") for k in range(4)]]
    f = 0.03
    if i == 0: q += [T(0.03, [[-0.2, 0.1, f], [-0.05, 0.6, f], [0.05, 1.1, f], [0.25, 1.35, f]], "#6b4030", n=6)] + [D(0.2, 0.1, 0.02, x, y, f, c, n=12) for x, y, c in ((-0.04, 1.42, "#2f7a5c"), (0.06, 1.2, "#3f8f68"), (-0.05, 0.86, "#2f7a5c"))]
    if i == 1: q += [T(0.022, [[-0.25, 1.35, f], [0.0, 1.5, f], [0.12, 1.45, f]], "#6b4030", n=4)] + [D(0.2, 0.1, 0.02, x, y, f, c, n=12) for x, y, c in ((-0.04, 1.58, "#3f8f68"), (0.03, 1.4, "#2f7a5c"))] + [q2 for q2 in crane(0.02, 0.8, f)]
    if i == 2: q += [C(0.17, 0.012, 0.02, 1.6, f, "#d9483c", n=22, e=[90, 0, 0])] + crane(-0.03, 1.02, f)
    if i == 3: q += [T(0.012, [[0.1, 0.1, f], [0.05, 0.6, f], [-0.05, 0.95, f]], "#4f7a4a", n=4)] + [S(0.075, 0.075, 0.02, x + math.sin(a) * 0.06, y - 0.07 + math.cos(a) * 0.06, f, c, n=8) for x, y, c in ((-0.05, 1.02, "#ef8fae"), (0.1, 0.66, "#ffd3e0"), (0.04, 0.34, "#ef8fae")) for a in (0, 1.2566, 2.5133, 3.7699, 5.0265)] + [S(0.03, 0.03, 0.02, x, y - 0.03, f + 0.012, GOLD, n=6) for x, y in ((-0.05, 1.02), (0.1, 0.66), (0.04, 0.34))]
    q += [T(0.01, [[-0.25, 0.22 + k * 0.05, f], [-0.12, 0.26 + k * 0.05, f], [0, 0.22 + k * 0.05, f], [0.12, 0.26 + k * 0.05, f], [0.25, 0.22 + k * 0.05, f]], "#5f9fb8", n=5) for k in range(2)]
    return q
def crane(x, y, f): return [S(0.08, 0.04, 0.015, x, y, f, "#fffaf0", n=10), F("leaf", 0.1, 0.24, 0.012, x - 0.05, y + 0.12, f + 0.004, "#fffaf0", n=3, e=[0, 0, 40]), F("leaf", 0.1, 0.22, 0.012, x + 0.06, y + 0.11, f + 0.004, "#fffaf0", n=3, e=[0, 0, -35]), F("leaf", 0.05, 0.09, 0.013, x - 0.12, y + 0.19, f + 0.006, "#2b2a33", n=3, e=[0, 0, 40]), F("leaf", 0.05, 0.09, 0.013, x + 0.12, y + 0.18, f + 0.006, "#2b2a33", n=3, e=[0, 0, -35]), T(0.011, [[x + 0.07, y + 0.05, f], [x + 0.14, y + 0.07, f], [x + 0.18, y + 0.13, f]], "#fffaf0", n=4), S(0.018, 0.014, 0.014, x + 0.185, y + 0.125, f, "#d9483c", n=6), T(0.006, [[x - 0.06, y + 0.03, f], [x - 0.18, y - 0.04, f]], "#2b2a33", n=1)]
screen = []
for i in range(4): screen += move(leafpanel(i), (i - 1.5) * 0.53, 0, 0.06 if i % 2 else -0.06, 1, -18 if i % 2 else 18)
props.append(prop(screen, at=(SX, -1.45), block=[2.2, 0.35], id="screen"))
# a round rug where the dressing happens
quiet([C(1.12, 0.012, 0, 0.002, 0, RED, n=40), C(1.02, 0.014, 0, 0.002, 0, GOLD, n=40), C(0.99, 0.016, 0, 0.002, 0, "#8e2436", n=40), C(0.36, 0.018, 0, 0.002, 0, GOLD, n=30), C(0.33, 0.02, 0, 0.002, 0, RED, n=30), *[S(0.09, 0.012, 0.09, math.sin(i * 0.7854) * 0.68, 0.008, math.cos(i * 0.7854) * 0.68, ("#ef8fae", "#f3ead8")[i % 2], n=8) for i in range(8)]], at=(SX, -0.3), id="rug")
# rolls of silk on shelves
shelf = [B(0.06, 2.3, 0.4, s * 0.62, 0, 0, WOOD2, f="woody") for s in (-1, 1)] + [B(1.24, 0.04, 0.42, 0, y, 0, WOOD, f="woodx") for y in (0.06, 0.62, 1.18, 1.74, 2.28)] + [B(1.2, 2.2, 0.02, 0, 0.06, -0.19, DARK)]
for r in range(4):
    for j in range(7): c = SILK[(r * 3 + j) % 10]; shelf += [C(0.075, 0.36, -0.5 + j * 0.166, 0.18 + r * 0.56, -0.17, c, n=12, e=[90, 0, 0], f="gloss"), C(0.03, 0.37, -0.5 + j * 0.166, 0.18 + r * 0.56, -0.17, "#f3e2c0", n=8, e=[90, 0, 0])]
    for j in range(6 if r % 2 else 5): c = SILK[(r * 3 + j + 4) % 10]; shelf += [C(0.072, 0.35, -0.42 + j * 0.166, 0.315 + r * 0.56, -0.17, c, n=12, e=[90, 0, 0], f="gloss"), C(0.028, 0.36, -0.42 + j * 0.166, 0.315 + r * 0.56, -0.17, "#f3e2c0", n=8, e=[90, 0, 0])]
put(shelf, at=(4.42, Z + 0.24), block=[1.3, 0.45], id="silks")
quiet([{"s": "cloth", "d": [0.012], "c": c, "n": 5, "f": "gloss", "pts": [[x - 0.09, y, 0.23], [x - 0.045, y, 0.25], [x, y, 0.23], [x + 0.045, y, 0.25], [x + 0.09, y, 0.23], [x - 0.09, y - h / 2, 0.26], [x - 0.045, y - h / 2, 0.24], [x, y - h / 2, 0.26], [x + 0.045, y - h / 2, 0.24], [x + 0.09, y - h / 2, 0.26], [x - 0.09, y - h, 0.24], [x - 0.045, y - h, 0.26], [x, y - h, 0.24], [x + 0.045, y - h, 0.26], [x + 0.09, y - h, 0.24]]} for x, y, h, c in ((-0.3, 1.84, 0.95, "#e9b03c"), (0.02, 1.84, 0.7, "#d98a9c"), (0.34, 1.84, 1.1, "#2f6f66"))], at=(4.42, 0, Z + 0.24), id="falls")
# a kimono spread on its stand by the right wall
def spread():
    base, flower = "#2f4f7a", ("#ffd3e0", "#ff9fc0", "#fff6ea"); q = [B(1.5, 0.05, 0.05, 0, 1.72, 0, DARK, f="gloss"), *[B(0.05, 1.74, 0.05, s * 0.66, 0, 0, DARK, f="gloss") for s in (-1, 1)], *[B(0.07, 0.05, 0.4, s * 0.66, 0, 0, DARK, f="gloss") for s in (-1, 1)]]
    q += [B(0.62, 1.42, 0.05, 0, 0.3, 0.03, base), B(1.34, 0.36, 0.05, 0, 1.36, 0.032, base), *[B(0.36, 0.72, 0.05, s * 0.5, 1.0, 0.034, base) for s in (-1, 1)], B(0.62, 0.1, 0.055, 0, 0.3, 0.032, "#f3ead8"), *[B(0.36, 0.05, 0.055, s * 0.5, 1.0, 0.036, "#f3ead8") for s in (-1, 1)], *[B(0.07, 0.5, 0.06, s * 0.07, 1.26, 0.036, "#f3ead8", e=[0, 0, s * 12]) for s in (-1, 1)]]
    for i, (x, y, k) in enumerate(((-0.2, 0.55, 1), (0.05, 0.68, 0.8), (0.2, 0.52, 1), (-0.1, 0.92, 0.7), (-0.56, 1.16, 1), (-0.42, 1.34, 0.7), (0.54, 1.2, 1), (0.4, 1.42, 0.7), (0.2, 0.84, 0.6), (-0.24, 1.2, 0.6))): q += [S(0.045 * k, 0.045 * k, 0.014, x + math.sin(a) * 0.045 * k, y + math.cos(a) * 0.045 * k - 0.045 * k, 0.06, flower[i % 3], n=6) for a in (0, 1.2566, 2.5133, 3.7699, 5.0265)] + [S(0.02 * k, 0.02 * k, 0.014, x, y - 0.02 * k, 0.07, GOLD, n=5)]
    return q
put(spread(), at=(5.45, -1.05), ry=-62, block=[1.2, 0.3], id="kimono")
# low case: pins, ribbons, a fan, small shoes
case = [B(1.1, 0.62, 0.5, 0, 0, 0, WOOD2, r=0.02, f="woodx"), B(1.16, 0.04, 0.56, 0, 0.62, 0, WOOD, f="woodx"), *[B(0.5, 0.2, 0.02, s * 0.27, 0.34, 0.25, WOOD) for s in (-1, 1)], *[B(0.5, 0.2, 0.02, s * 0.27, 0.08, 0.25, WOOD) for s in (-1, 1)], *[S(0.02, 0.02, 0.015, s * 0.27, y, 0.265, GOLD, n=7) for s in (-1, 1) for y in (0.42, 0.16)], B(0.5, 0.03, 0.34, -0.24, 0.66, 0, "#8e2436", f="velvet")]
for i, c in enumerate(("#d9536b", "#f3ead8", "#6b4a8a", "#e9803c")): x = -0.42 + i * 0.12; case += [S(0.026, 0.014, 0.026, x + math.sin(a) * 0.026, 0.69, -0.05 + math.cos(a) * 0.026, c, n=6) for a in (0, 1.57, 3.14, 4.71)] + [B(0.008, 0.008, 0.16, x, 0.695, 0.06, GOLD)]
case += [C(0.012, 0.26, 0.28, 0.66, -0.06, WOOD2, n=6), C(0.15, 0.012, 0.28, 1.04, -0.066, "#fbf3e4", n=24, e=[90, 0, 0]), O(0.15, 0.01, 0.28, 1.04, -0.06, "#c2303c", n=24), S(0.035, 0.035, 0.01, 0.26, 1.02, -0.05, "#ff9fc0", n=7), S(0.028, 0.028, 0.01, 0.31, 1.06, -0.05, "#ff7fa8", n=7), *[S(0.04, 0.028, 0.09, 0.12 + s * 0.05, 0.66, 0.1, "#e9809a", n=8) for s in (-1, 1)]]
put(case, at=(5.2, 0.85), ry=-90, block=[1.1, 0.55])
# tall mirror between hall and door
put([B(0.72, 1.86, 0.05, 0, 0.06, 0, WOOD2, r=0.03, f="woody", e=[-5, 0, 0]), B(0.6, 1.72, 0.03, 0, 0.13, 0.028, "#cfe8f3", g="pane", e=[-5, 0, 0]), B(0.7, 0.06, 0.36, 0, 0, -0.04, WOOD2)], at=(1.02, -2.2), ry=14, block=[0.7, 0.35], id="mirror")

# boards above, where the roof begins
quiet([B(W, 0.34, 0.06, 0, HH + 0.06 + i * 0.35, Z + 0.02 + i * 0.12, ("#6b3f2a", "#5c3525")[i % 2], f="woodx") for i in range(4)] + [B(0.16, 1.5, 0.14, -5.6 + i * 1.6, HH + 0.05, Z + 0.3, WOOD2) for i in range(8)])
# the floor goes on towards her, down one broad step
quiet([B(W, 0.05, 0.16, 0, -0.045, 2.96, WOOD2, f="woodx"), *[B(W, 0.05, 0.42, 0, -0.16, 3.26 + i * 0.44, ("#7a4630", "#6e3e2b")[i % 2], f="woodx") for i in range(7)]])

# ---------- overhead: long silks and paper lanterns ----------
for i, (x, c) in enumerate(((1.35, "#e9b03c"), (2.05, "#c2303c"), (2.75, "#d98a9c"), (3.45, "#2f6f66"))): quiet([{"s": "cloth", "d": [0.012], "c": c, "n": 7, "f": "gloss", "pts": [[x + (j - 3) * 0.085, HH - 0.03 - dip, -2.55 + z] for z, dip in ((0, 0), (0.45, 0.24), (0.95, 0.3), (1.45, 0.2), (1.9, 0)) for j in range(7)]}])
def lantern(r, c): return [C(0.006, 0.5, 0, r * 1.7, 0, DARK, n=4), S(r, r * 0.86, r, 0, 0, 0, c, n=16, g="glow"), C(r * 0.42, 0.05, 0, r * 1.68, 0, DARK, n=12), C(r * 0.42, 0.05, 0, 0, 0, DARK, n=12), *[O(r * k, 0.005, 0, r * 0.86 + y * r, 0, "#c96a4a", n=20, e=[90, 0, 0]) for k, y in ((1.0, 0), (0.86, 0.43), (0.86, -0.43))], C(0.018, 0.16, 0, -0.17, 0, RED, top=0.008, n=6)]
for i, (x, y, z, r, c) in enumerate(((0.55, 2.45, -1.3, 0.2, "#ffb878"), (4.1, 2.5, -0.9, 0.24, "#ff9a78"), (4.95, 2.35, 0.1, 0.18, "#ffd08a"), (-1.75, 2.5, -1.2, 0.18, "#ff9ac0"))): quiet(lantern(r, c), at=(x, y, z), id=f"lan{i}")
lamp(0.55, 2.5, -1.3, 3.2, "#ffbf80"); lamp(2.4, 2.4, -1.0, 3.6, "#ffd09a"); lamp(4.4, 2.4, -0.6, 3.4, "#ffb070"); lamp(TX, 1.8, -1.6, 3.4, "#ff8fc8"); lamp(-5.0, 2.0, -0.6, 3, "#8fc8ff"); lamp(0, 2.4, 1.6, 3.6, "#ffcaa0")

tap("door", "Go outside", "door", DX, Z + 0.05, [1.1, 2.15, 0.3], "go:as-neon.as-dress", [DX, -2.15])
tap("silk", "Dress up", "ay-kimono", SX, -1.4, [2.1, 2, 0.4], "silk", [SX, -0.3])
tap("mix", "Street looks", "ay-turn", TX, TZ, [1.7, 1.9, 1.6], "mix", [TX + 0.25, 0.35])
tap("rail", "Street clothes", "hanger", -5.42, 0.5, [0.6, 1.5, 1.6], "rail", [-4.75, 0.6])
tap("silks", "Silk rolls", "ay-silk", 4.42, Z + 0.3, [1.3, 2.3, 0.5], "silks", [4.3, -1.95])
tap("kimono", "Clothes of the bay", "hanger", 5.4, -1.05, [0.8, 1.7, 1.2], "robes", [4.6, -0.85])
tap("case", "Pins and shoes", None, 5.2, 0.85, [0.6, 1.1, 1.1], "case", [4.6, 0.95])
tap("mirror", "Mirror", "mirror", 1.02, -2.2, [0.8, 1.9, 0.4], "mirror", [1.05, -1.55])
tap("speaker", "Music", "music", -5.45, -1.7, [0.5, 1.1, 0.45], "music", [-4.95, -1.05])
tap("ring", "Light color", None, TX, Z + 0.24, [2.5, 1.2, 0.2], "light", [TX + 1.2, 0.2], y=1.6)
for i, (x, z) in enumerate(((0.55, -1.3), (4.1, -0.9))): tap(f"lan{i}", "Lantern", None, x, z, [0.45, 0.6, 0.45], "lantern", [x, 0.2], y=2.4)
place = {"id": "as-dress", "name": "Dress house", "icon": "as-robe", "kind": "room", "area": [-5.6, -2.6, 5.6, 2.7],
         "room": {"w": W, "d": DP, "h": HH, "wall": "#f1d6b0", "wall2": "#e6c598", "floor": "#a8683f", "floor2": "#96593a", "floorPat": "planks", "trim": WOOD2},
         "view": {"tall": 4.5, "wide": 4.6, "pitch": 11, "y": 1.45, "portrait": {"tall": 5.5, "wide": 3.4, "pitch": 12, "y": 1.5}},
         "arrive": {"start": {"at": [DX, -1.4], "face": 0}}, "lamps": lamps, "taps": taps, "props": props}
townkit.BASIC = townkit.BASIC + tuple({t["icon"] for t in taps if "icon" in t})
if __name__ == "__main__": save(os.path.join(os.path.dirname(__file__), "../src/data/places/as-dress.json"), place)
