"""The tea room in France, all pistachio, rose and gold, and the tower of macarons that is built there. Writes fr-macarons, items-fr-macarons and colors-fr-macarons. Run it alone: python3 tools/fr_macarons.py"""
import json, math, os
import townkit
from townkit import *

townkit.BASIC += ("go-out", "f-macaron", "coffee", "seat", "gift", "music")
HERE = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.join(HERE, "..", "src"); GOLD = "gold"
PIS, PIS2, CREAM, ROSE, ROSE2, IVORY = "#cfe8d6", "#9ccfb4", "#fff6e8", "#ffc4d3", "#ff9ebd", "#fffaf2"
FLAV = [("#ff8fb0", "#fff0f4"), ("#a8d59a", "#fff6df"), ("#ffd86a", "#fffbe8"), ("#c5a8f0", "#fff4fb"), ("#8a5a48", "#f0cfa8"), ("#fff3dc", "#ff9ebd"), ("#ff9a66", "#fff0d8"), ("#8fc8f0", "#fffaf0"), ("#e8485e", "#ffd9e0"), ("#8fdcc4", "#8a5a48")]
W, DP, H = 8.2, 6.2, 4.3; Z = -DP / 2; props, taps = [], []
def add(parts, at=(0, 0), **k): props.append(prop(parts, at=at, **k))
def flat(parts, at=(0, 0), **k): add(parts, at, **{"block": False, "shadow": False, **k})
def use(item, x, z, y=0, **k): props.append(prop(use=item, at=(x, y, z) if y else (x, z), **{**({"block": False, "shadow": False} if y else {}), **k}))
def tap(id, label, icon, at, box, stand, act, **k): taps.append({"id": id, "label": label, **({"icon": icon} if icon else {}), "at": list(at), "box": list(box), "stand": list(stand), "act": act, **k})
def frame(x, y, w, h, t, z, c, d=0.03): return [B(w, t, d, x, y, z, c), B(w, t, d, x, y + h - t, z, c), B(t, h, d, x - w / 2 + t / 2, y, z, c), B(t, h, d, x + w / 2 - t / 2, y, z, c)]
def mac(x, y, z, f, r=0.05, n=9): return [C(r, r * 0.46, x, y, z, FLAV[f][0], top=r * 0.94, n=n), C(r * 0.9, r * 0.3, x, y + r * 0.42, z, FLAV[f][1], n=n), C(r * 0.96, r * 0.5, x, y + r * 0.68, z, FLAV[f][0], top=r * 0.74, n=n)]
def many(n, dx, x, y, z, f, r=0.05): return [{**q, "rep": [n, dx, 0, 0]} for q in mac(x, y, z, f, r, 8)]

# ---------- walls: panels of pistachio with gold lines, and a big mirror behind the counter ----------
wall = [B(W, 1.0, 0.03, 0, 0, 0, PIS2), B(W, 0.18, 0.08, 0, 0, 0.02, CREAM), B(W, 0.06, 0.07, 0, 0.98, 0.01, GOLD), B(W, 0.14, 0.14, 0, H - 0.34, 0.03, CREAM), B(W, 0.05, 0.2, 0, H - 0.22, 0.05, GOLD), B(W, 0.16, 0.26, 0, H - 0.17, 0.06, CREAM)]
for x, w in ((-1.95, 0.9), (3.35, 1.1)): wall += frame(x, 1.15, w, 2.5, 0.03, 0.012, GOLD) + frame(x, 0.28, w, 0.6, 0.022, 0.03, CREAM)
wall += [F("half", 0.34, 0.24, 0.05, -W / 2 + 0.2 + i * 0.355, H - 0.34, 0.08, (ROSE, CREAM)[i % 2], n=5, e=[0, 0, 180]) for i in range(23)]
flat(wall, (0, Z))
# shelves with jars, boxes and cake stands, under three arches
SX = 0.75; sh = [B(4.0, 0.1, 0.36, 0, 0.9, 0.18, CREAM)]
for i, x in enumerate((-1.32, 0, 1.32)):
    sh += [part("arch", [1.26, 2.66, 0.05], [x, 0.98, 0.0], GOLD, n=12), part("arch", [1.16, 2.58, 0.05], [x, 1.0, 0.02], ("#ffe3ea", "#d8ecf6", "#ffe3ea")[i], n=12)]
    if i != 1: sh += [q for y in (1.58, 2.18, 2.76) for q in (B(1.12, 0.035, 0.24, x, y, 0.14, IVORY), B(1.12, 0.014, 0.012, x, y - 0.004, 0.265, GOLD))]
def jar(x, y, z, f, k=1.0): return move([C(0.075, 0.17, 0, 0, 0, FLAV[f][0], n=12, f="gloss"), C(0.06, 0.03, 0, 0.17, 0, GOLD, n=12), S(0.022, 0.022, 0.022, 0, 0.2, 0, GOLD, n=7), B(0.08, 0.06, 0.01, 0, 0.055, 0.073, IVORY)], x, y, z, k)
def gift(x, y, z, c, c2, w=0.2, h=0.1): return [B(w, h, 0.16, x, y, z, c), B(w + 0.012, 0.03, 0.172, x, y + h - 0.02, z, c), B(0.025, h + 0.01, 0.176, x, y, z, c2), F("bow", 0.11, 0.08, 0.02, x, y + h + 0.035, z + 0.02, c2, n=3)]
for s, x in ((0, -1.32), (1, 1.32)):
    sh += [q for i in range(4) for q in jar(x - 0.4 + i * 0.265, 1.615, 0.14, (i * 3 + s * 2) % 10)] + [q for i in range(3) for q in gift(x - 0.34 + i * 0.34, 2.215, 0.14, (ROSE, PIS2, CREAM)[(i + s) % 3], (GOLD, CREAM, ROSE2)[(i + s) % 3], 0.24, 0.13)] + gift(x - 0.2, 2.795, 0.14, PIS2, GOLD, 0.34, 0.12) + jar(x + 0.24, 2.795, 0.14, 8 - s * 5, 1.1)
sh += [B(0.06, 1.7, 0.008, -0.2, 1.4, 0.05, "#f2faff", e=[0, 0, -12]), B(0.025, 1.4, 0.008, -0.02, 1.45, 0.05, "#eaf5fb", e=[0, 0, -12])]
flat(sh, (SX, Z + 0.02))
# a ladder of macarons in the middle: a gilded tree that turns
tree = [C(0.17, 0.04, 0, 0, 0, GOLD, n=18), C(0.014, 1.02, 0, 0.02, 0, GOLD, n=7), S(0.04, 0.05, 0.04, 0, 1.03, 0, GOLD, n=9)]
for j, (y, r, m) in enumerate(((0.12, 0.33, 12), (0.4, 0.26, 9), (0.66, 0.19, 7), (0.88, 0.12, 4))): tree += [C(r + 0.03, 0.014, 0, y, 0, IVORY, n=22), O(r + 0.03, 0.007, 0, y + 0.012, 0, GOLD, n=22, e=[90, 0, 0])] + [q for i in range(m) for a in (i / m * 6.283,) for q in mac(math.sin(a) * r * 0.86, y + 0.015, math.cos(a) * r * 0.86, (i + j * 2) % 10, 0.05, 7)[::2]]
flat(tree, (SX, 1.04, Z + 0.95), id="tree", sc=0.92)
# the counter: a rounded case with a lit window full of rows
CZ = Z + 1.0; CW = 3.9
case = [B(CW, 0.5, 0.62, 0, 0, 0, CREAM, r=0.02), *[q for i in range(6) for q in frame(-CW / 2 + 0.33 + i * 0.65, 0.08, 0.56, 0.34, 0.018, 0.315, GOLD, 0.012)], B(CW, 0.42, 0.24, 0, 0.5, -0.18, "#ffeccf"), B(CW, 0.06, 0.66, 0, 0.94, 0, IVORY, f="marble"), B(CW + 0.02, 0.02, 0.68, 0, 0.925, 0, GOLD), B(CW, 0.16, 0.18, 0, 0.5, 0.03, IVORY), B(CW, 0.012, 0.012, 0, 0.655, 0.125, GOLD), B(CW, 0.025, 0.3, 0, 0.5, 0.2, GOLD), B(CW, 0.02, 0.03, 0, 0.9, 0.3, "#fff0c4", g="glow"), *[B(0.03, 0.44, 0.03, -CW / 2 + 0.02 + i * (CW - 0.04) / 3, 0.5, 0.3, GOLD) for i in range(4)]]
for i in range(10): case += many(3, 0.115, -CW / 2 + 0.17 + i * 0.375, 0.525, 0.215, i, 0.056) + many(3, 0.115, -CW / 2 + 0.17 + i * 0.375, 0.665, 0.05, (i + 5) % 10, 0.056)
add(case, (SX, CZ), block=[CW, 0.66])
tap("box", "Fill a box", "gift", (SX - 0.95, 0.35, CZ), (1.7, 0.85, 0.7), (SX - 0.95, CZ + 0.72), "box", face=180); tap("tree", "Try a macaron", None, (SX, 1.0, CZ), (0.75, 1.05, 0.6), (SX, CZ + 0.72), "tree", face=180)
till = [B(0.34, 0.14, 0.3, 0, 0, 0, GOLD, r=0.02), B(0.3, 0.16, 0.2, 0, 0.12, -0.04, ROSE2, e=[-14, 0, 0]), *[S(0.018, 0.018, 0.012, -0.1 + (i % 5) * 0.05, 0.15 + (i // 5) * 0.05, 0.085 - (i // 5) * 0.015, IVORY, n=6) for i in range(10)], B(0.22, 0.12, 0.06, 0, 0.27, -0.06, GOLD), B(0.17, 0.07, 0.02, 0, 0.295, -0.025, IVORY)]
flat(till, (SX + 1.15, 0.99, CZ + 0.02))
flat([C(0.075, 0.02, 0, 0, 0, GOLD, n=16), D(0.065, 0.055, 0.065, 0, 0.02, 0, GOLD, n=14), S(0.013, 0.013, 0.013, 0, 0.073, 0, IVORY, n=7)], (SX + 0.7, 0.99, CZ + 0.14), id="bell"); tap("bell", "Bell", None, (SX + 0.7, 0.95, CZ + 0.14), (0.32, 0.35, 0.35), (SX + 0.85, CZ + 0.72), "bell", face=180)
# a small mouse lives behind the counter
flat([S(0.05, 0.05, 0.045, 0, 0, 0, "#c9b8c4", n=10), S(0.035, 0.035, 0.012, -0.045, 0.07, 0, "#e8b8c4", n=9), S(0.035, 0.035, 0.012, 0.045, 0.07, 0, "#e8b8c4", n=9), S(0.012, 0.01, 0.012, 0, 0.035, 0.048, "#ff8fa8", n=6), *[S(0.009, 0.011, 0.006, s * 0.02, 0.055, 0.04, "ink", n=6) for s in (-1, 1)], C(0.036, 0.03, 0, 0.095, 0, IVORY, top=0.04, n=9), S(0.045, 0.025, 0.045, 0, 0.12, 0, IVORY, n=9)], (SX + 1.5, 0.86, CZ - 0.12), id="mouse", sc=1.25)
# the way out
OX = -3.35
flat([B(1.36, 2.62, 0.08, 0, 0, 0, CREAM), B(1.14, 2.42, 0.1, 0, 0, 0.02, PIS2), *[q for s in (-1, 1) for q in (B(0.42, 1.95, 0.03, s * 0.27, 0.32, 0.07, "#d9ecf6", g="pane"), *frame(s * 0.27, 0.32, 0.44, 1.97, 0.022, 0.085, GOLD, 0.02), B(0.025, 0.5, 0.04, s * 0.045, 0.95, 0.11, GOLD))], F("half", 1.3, 0.8, 0.06, 0, 2.66, 0.03, GOLD, n=12), F("half", 1.16, 0.7, 0.05, 0, 2.67, 0.05, "#d9ecf6", n=12, g="pane"), B(1.2, 0.014, 0.8, 0, 0, 0.55, ROSE2, f="velvet")], (OX, Z + 0.04))
tap("out", "Go outside", "go-out", (OX, 0, Z + 0.1), (1.2, 2.5, 0.3), (OX, Z + 0.85), "go:fr-champs.fr-macarons")
# ---------- the table in the middle, where the tower is built ----------
TX, TZ = -0.75, 0.05
def table(r, h=0.72, big=False): return [C(r * 0.55, 0.03, 0, 0, 0, GOLD, n=18), C(0.035 if big else 0.025, h - 0.04, 0, 0.02, 0, GOLD, n=9), *([O(0.09, 0.02, 0, 0.36, 0, GOLD, n=12, e=[90, 0, 0])] if big else []), C(r, 0.035, 0, h - 0.035, 0, IVORY, n=30, f="marble"), O(r, 0.012, 0, h - 0.018, 0, GOLD, n=30, e=[90, 0, 0])]
add(table(0.5, 0.78, True), (TX, TZ), block=[0.95, 0.9])
tap("tower", "Build a tower", "f-macaron", (TX, 0.3, TZ), (1.1, 1.5, 1.0), (TX - 0.85, TZ + 0.35), "tower", face=110)
def chair(c=ROSE2): return [C(0.2, 0.05, 0, 0.42, 0, c, n=16, f="velvet"), O(0.195, 0.013, 0, 0.425, 0, GOLD, n=18, e=[90, 0, 0]), *[C(0.013, 0.43, x, 0, z, GOLD, n=6) for x in (-0.14, 0.14) for z in (-0.13, 0.13)], T(0.013, [[-0.17, 0.44, -0.12], [-0.18, 0.8, -0.17], [0, 0.96, -0.19], [0.18, 0.8, -0.17], [0.17, 0.44, -0.12]], GOLD, n=6), C(0.115, 0.03, 0, 0.7, -0.165, c, n=16, e=[84, 0, 0], f="velvet"), O(0.115, 0.01, 0, 0.7, -0.155, GOLD, n=16)]
# two tables for guests: a teapot, cups, and little plates
def setting(x, z, f): return [C(0.085, 0.01, x, 0, z, IVORY, n=16), C(0.03, 0.05, x - 0.01, 0.01, z, ROSE, top=0.045, n=12), C(0.036, 0.005, x - 0.01, 0.056, z, "#c98a4a", n=11), O(0.016, 0.005, x + 0.042, 0.035, z, ROSE, n=8)]
POT = [S(0.085, 0.08, 0.085, 0, 0, 0, PIS2, n=14, f="gloss"), C(0.045, 0.015, 0, 0.145, 0, GOLD, n=12), S(0.017, 0.017, 0.017, 0, 0.16, 0, GOLD, n=7), T(0.014, [[0.07, 0.06, 0], [0.12, 0.09, 0], [0.145, 0.15, 0]], PIS2, n=5), O(0.045, 0.01, -0.095, 0.085, 0, GOLD, n=12)]
G1, G2 = (2.55, 0.55), (-3.0, 1.35)
for i, (x, z) in enumerate((G1, G2)):
    add(table(0.36), (x, z), block=[0.6, 0.6])
    flat(setting(-0.18, 0.1, i) + setting(0.2, 0.06, i + 3) + [C(0.09, 0.01, 0.02, 0, 0.21, IVORY, n=16)] + mac(-0.01, 0.01, 0.21, i * 3 + 1, 0.036) + mac(0.055, 0.01, 0.2, i + 6, 0.036), (x, 0.73, z))
flat(POT, (G1[0] + 0.02, 0.73, G1[1] - 0.1), id="pot"); tap("tea", "Have some tea", "s-tea", (G1[0] + 0.62, 0, G1[1] + 0.15), (0.55, 1.35, 0.55), (G1[0] + 0.5, G1[1] + 0.78), "tea")
for x, z, a in ((G1[0] - 0.62, G1[1] - 0.05, 90), (G1[0] + 0.62, G1[1] + 0.1, -80), (G2[0] - 0.6, G2[1], 90), (G2[0] + 0.62, G2[1] + 0.05, -85)): add(chair(), (x, z), ry=a, block=[0.4, 0.4])
taps.append({"id": "chair", "label": "Sit down", "at": [G2[0] + 0.62, 0, G2[1] + 0.05], "box": [0.5, 1.0, 0.5], "stand": [G2[0] + 0.7, G2[1] + 0.7], "act": "sit", "seat": {"p": [G2[0] + 0.62, 0.47, G2[1] + 0.05], "ry": -40, "pose": "sit"}})
# music, a lamp, green things
use("gramophone", 3.6, -1.15, ry=-35); tap("music", "Music", "music", (3.6, 0, -1.15), (0.7, 1.4, 0.7), (3.1, -0.45), "music", face=130)
use("paris-chandelier", TX, 0.35, 3.15, id="lamp", sc=1.1, col=0)
flat([C(1.0, 0.012, 0, 0, 0, c, n=36, sc=[k, 1 + i * 0.12, k * 0.66]) for i, (c, k) in enumerate(((GOLD, 1.5), (CREAM, 1.46), (PIS2, 1.3), (CREAM, 0.95)))], (TX, TZ + 0.35))
use("deco-palm", -2.0, Z + 0.45, sc=0.9)
PLACE = {"id": "fr-macarons", "name": "Tea room", "icon": "f-macaron", "kind": "room", "area": [-3.75, -2.5, 3.75, 2.6],
         "room": {"w": W, "d": DP, "h": H, "wall": "#eef7ee", "wall2": "#dcefe2", "wallPat": "stripe", "floor": "#fff3e6", "floor2": "#f3cdd6", "floorPat": "checker", "trim": CREAM},
         "view": {"tall": 4.3, "wide": 3.1, "pitch": 11, "y": 1.6}, "arrive": {"start": {"at": [-2.2, -0.95]}}, "props": props, "taps": taps,
         "lamps": [{"at": [0.4, 2.6, 0.5], "r": 4.2, "col": "#ffdcae", "always": True}, {"at": [SX, 1.6, CZ + 0.5], "r": 2.8, "col": "#ffe0b8", "always": True}, {"at": [-3.0, 2.3, 0.6], "r": 3, "col": "#ffd9b0"}, {"at": [3.0, 2.3, 0.4], "r": 3, "col": "#ffd9b0"}]}

# ---------- the tower: where every macaron sits (code builds hers from the same list), and the one that goes home ----------
ROWS = [(12, 0.232, 0.045), (10, 0.186, 0.135), (8, 0.139, 0.225), (6, 0.092, 0.315)]; R = 0.056
def ring(j): n, r, y = ROWS[j]; return [[round(math.sin(a) * r, 4), y, round(math.cos(a) * r, 4), round(math.degrees(a), 2)] for i in range(n) for a in ((i + 0.5 * (j % 2)) / n * 2 * math.pi,)]
STAND = [C(0.31, 0.02, 0, 0, 0, GOLD, n=28), O(0.31, 0.01, 0, 0.02, 0, GOLD, n=28, e=[90, 0, 0]), C(0.205, 0.44, 0, 0.02, 0, "#fff6e8", top=0.035, n=18)]
def leaning(x, y, z, a, c, cream): return [C(R, 0.022, x, y, z, c, top=R * 0.96, n=10, e=[70, a, 0]), C(R * 0.92, 0.056, x, y, z, cream, n=9, e=[70, a, 0]), C(R * 0.98, 0.075, x, y - 0.0, z, c, top=R * 0.72, n=10, e=[70, a, 0])]
def out(x, y, z, a, d): t = math.radians(20); s = math.radians(a); return [round(x + math.sin(s) * math.cos(t) * d, 4), round(y + math.sin(t) * d, 4), round(z + math.cos(s) * math.cos(t) * d, 4)]
def one(x, y, z, a, c, cream):
    o = []
    for d, h, r, t, col in ((-0.03, 0.022, R, R, c), (-0.01, 0.02, R * 0.9, R * 0.9, cream), (0.008, 0.026, R * 0.98, R * 0.72, c)):
        px = out(x, y, z, a, d); o.append({"s": "cyl", "d": [round(r, 4), h, round(t, 4)], "p": px, "e": [70, a, 0], "c": col, "n": 10, "r": 0.008})
    return o
TOPS = {"berry": [S(0.05, 0.055, 0.05, 0, 0.46, 0, "#e8384f", n=12), S(0.034, 0.03, 0.034, 0, 0.445, 0, "#e8384f", n=10), *[F("leaf", 0.03, 0.055, 0.008, math.sin(a) * 0.026, 0.565, math.cos(a) * 0.026, "#6fa37a", n=2, e=[62, math.degrees(a), 0]) for a in (0, 1.257, 2.513, 3.77, 5.027)]],
        "heart": [C(0.007, 0.1, 0, 0.44, 0, GOLD, n=6), F("heart", 0.13, 0.12, 0.04, 0, 0.59, 0, "#ff5a92", n=8)], "bow": [F("bow", 0.17, 0.13, 0.045, 0, 0.52, 0.01, "#ff9ebd", n=6), S(0.024, 0.026, 0.024, 0, 0.495, 0.02, "#ff7fa8", n=8), S(0.045, 0.03, 0.045, 0, 0.44, 0, IVORY, n=10)]}
def items():
    base = STAND + [q for j, s in enumerate("abcd") for x, y, z, a in ring(j) for q in one(x, y + 0.02, z, a, s, "#fff4e2")]
    return [{"id": f"own-macarons-{t}", "name": "Macaron tower", "cat": "small", "styles": [], "place": "small", "size": [0.64, 0.66, 0.64], "cols": "fr-macaron", "tap": "wobble", "parts": base + top} for t, top in TOPS.items()]


def write(path, d): open(os.path.join(SRC, path), "w").write(d if isinstance(d, str) else json.dumps(d, separators=(",", ":")) + "\n")
if __name__ == "__main__":
    write("data/items-fr-macarons.json", "[\n" + ",\n".join(json.dumps(q, separators=(",", ":")) for q in items()) + "\n]\n"); write("data/colors-fr-macarons.json", {"fr-macaron": [["#ff8fb0", "#a8d59a", "#ffd86a", "#c5a8f0"], ["#fff3dc", "#ff9ebd", "#fff3dc", "#ff9ebd"], ["#8a5a48", "#f0cfa8", "#8a5a48", "#fff3dc"]]})
    write("world/france/macarons.json", {"rows": [ring(j) for j in range(4)], "stand": STAND, "tops": TOPS, "flavors": FLAV}); save(os.path.join(SRC, "data/places/fr-macarons.json"), PLACE)
