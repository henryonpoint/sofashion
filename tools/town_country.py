"""The countryside: bus stop and pasture with a red barn on the left, the vegetable patch and farm stand in the middle, a pond and the cottage on the right. Fields to the horizon. x -17…17, z -7…5."""
import math, random
from townkit import *

r = random.Random(11)
props, taps, lamps = [], [], []
W_, A_, S_, U_ = ["winter"], ["autumn"], ["spring"], ["summer"]
WARM = ["spring", "summer", "autumn"]
WHITE, RED, REDD = "#fffaf4", "#e2574f", "#c94743"
def put(parts=None, **k): props.append(prop(parts, **k))
def quiet(parts=None, **k): props.append(prop(parts, block=False, shadow=False, **k))
def wall(x, z, w, d): props.append(prop([B(0.1, 0.1, 0.1, 0, -0.4, 0, "soil")], at=(x, z), block=[w, d], shadow=False))


def bus_stop():
    """A round bus sign and a little bench under a striped roof. Also used in the park."""
    p = [C(0.05, 2.5, 1.35, 0, 0.35, "#5b459c", n=8), C(0.4, 0.07, 1.35, 2.62, 0.39, "#ffd95e", n=24, e=[90, 0, 0]), C(0.33, 0.08, 1.35, 2.62, 0.4, "#5a9bf0", n=22, e=[90, 0, 0]), C(0.16, 0.08, 1.35, 0, 0.35, "#5b459c", n=12)]
    p += [B(0.4, 0.26, 0.04, 1.35, 2.5, 0.47, WHITE, r=0.05), B(0.09, 0.09, 0.05, 1.23, 2.62, 0.48, "#5a9bf0"), B(0.09, 0.09, 0.05, 1.35, 2.62, 0.48, "#5a9bf0"), B(0.09, 0.09, 0.05, 1.47, 2.62, 0.48, "#5a9bf0"), S(0.045, 0.045, 0.03, 1.24, 2.47, 0.49, "ink", n=8), S(0.045, 0.045, 0.03, 1.46, 2.47, 0.49, "ink", n=8)]
    p += [B(0.09, 2.1, 0.09, s * 0.95, 0, -0.35, WHITE) for s in (-1, 1)] + [B(0.09, 1.95, 0.09, s * 0.95, 0, 0.35, WHITE) for s in (-1, 1)] + [B(0.27, 0.07, 1.15, -0.95 + i * 0.27, 2.02, 0, ("#ff8fb8", WHITE)[i % 2], e=[8, 0, 0]) for i in range(8)]
    p += [B(1.7, 0.07, 0.42, 0, 0.44, -0.12, "woodl", r=0.02), B(1.7, 0.4, 0.06, 0, 0.68, -0.32, "woodl", r=0.02), B(0.08, 0.44, 0.36, -0.7, 0, -0.12, "woodd"), B(0.08, 0.44, 0.36, 0.7, 0, -0.12, "woodd"), B(1.9, 0.9, 0.03, 0, 1.1, -0.38, "#bfe6ff", g="glass")]
    return p


# ---------- ground ----------
POND = [[3.3, -4.4], [4.2, -5.9], [6.3, -6.5], [8.4, -6.0], [9.4, -4.6], [8.6, -3.1], [6.4, -2.5], [4.3, -3.0]]
def grow(pts, k):
    cx = sum(p[0] for p in pts) / len(pts); cz = sum(p[1] for p in pts) / len(pts)
    return [[cx + (x - cx) * k, cz + (z - cz) * (k + 0.05)] for x, z in pts]
def blob(x, z, w, c, k=0.45): return {"pts": [[x + math.sin(a) * w * (1 + 0.15 * math.sin(a * 3)), z + math.cos(a) * w * k] for a in [i * math.pi / 4 for i in range(8)]], "c": c}
ground = [
    {"r": [-70, -34, 70, 40], "c": "grass"},
    *[blob(x, z, w, "grass2") for x, z, w in ((-11, 4.2, 5), (4.5, 4.0, 5), (15, 1.0, 2.8), (-12, -4.4, 3.4), (1.5, -6.8, 2.2), (-5, -7.6, 3.0))],
    {"pts": [[-26, 1.6], [-19, 1.0], [-14, 0.5], [-9, 0.7], [-4, 0.2], [0, 0.1], [4, 0.5], [8, 0.3], [11, -0.8], [12.5, -2.6], [12.7, -5.2]], "w": 1.6, "c": "path"},
    {"pts": [[0, 0], [0.3, 3], [1.4, 9]], "w": 1.5, "c": "path"},
    {"pts": [[-9.6, 0.6], [-9.6, -2.4], [-10.4, -4.6], [-12.6, -7.4]], "w": 1.5, "c": "path"},
    {"pts": [[0, 0.4], [-0.1, -1.8]], "w": 2.6, "c": "path"},
    {"r": [-6.8, -3.9, -2.9, -1.5], "c": "#96705a", "season": WARM}, {"r": [-6.8, -3.9, -2.9, -1.5], "c": "#e4e3f0", "season": W_},
    {"pts": grow(POND, 1.12), "c": "sand", "season": WARM}, {"pts": POND, "c": "#6cc9e6", "water": True, "season": WARM},
    {"pts": grow(POND, 1.14), "c": "#ffffff", "season": W_}, {"pts": POND, "c": "#bfe2fa", "season": W_}, {"pts": grow(POND, 0.78), "c": "#d3ecfd", "season": W_},
    *[{"pts": [[x - 0.9, z], [x, z - 0.12 * s], [x + 1.0, z + 0.1]], "w": 0.05, "c": "#ffffff", "season": W_} for x, z, s in ((5.2, -3.6, 1), (7.4, -5.1, 2), (5.4, -5.3, -2), (7.8, -3.7, 1))],
]

# ---------- the fields, running away to the hills ----------
def rows(cols, x0, x1, step, make, z0=-9.6, z1=-20.5):
    """Long rows that lead the eye to the horizon, a little wider apart the further they are."""
    out = []
    n = round((x1 - x0) / step)
    for i in range(n + 1):
        out += make(x0 + i * step, z0, z1, cols[i % len(cols)], i)
    return out
def hedge(h, bump=True):
    def make(x, z0, z1, c, i):
        w = 0.42
        p = [B(w * 1.5, h * 0.62, z0 - z1, x, 0, (z0 + z1) / 2, "hedge" if c != "soil" else "#8a6250")]
        for j in range(9):
            z = z0 - j * 1.28
            p.append(S(w, h * 0.62, 0.72, x + 0.06 * math.sin(i * 5 + j * 3), h * 0.12, z, c, n=7 if j < 3 else 5))
        return p
    return make
def sun_row(x, z0, z1, c, i):
    p = []
    for j in range(8):
        z = z0 - j * 1.35 - (i % 2) * 0.5
        k = 0.95 + 0.12 * ((i * 7 + j * 5) % 3)
        p += [C(0.05, 1.0 * k, x, 0, z, "leaf", n=4), S(0.26, 0.22, 0.1, x, 0.25, z, "leafl", n=6), C(0.36 * k, 0.06, x, 1.04 * k, z + 0.06, "#ffc832", n=11 if j < 3 else 8, e=[78, 0, 0]), C(0.17 * k, 0.07, x, 1.04 * k, z + 0.1, "#8a4f2c", n=9 if j < 3 else 6, e=[78, 0, 0])]
    return p
def furrow(x, z0, z1, c, i): return [B(0.62, 0.2, z0 - z1, x, 0, (z0 + z1) / 2, c, r=0.0)]
def wheat(x, z0, z1, c, i): return [B(0.8, 0.62, z0 - z1, x, 0, (z0 + z1) / 2, c)] + [K(0.12, 0.4, x + 0.25 * math.sin(j * 3.3), 0.5, z0 - j * 0.42 + 0.05, ("#ffdf8a", "#f0b94f")[j % 2], n=4) for j in range(9)]
quiet(rows(("#ff7fae", "#ffd95e", "#fff4f8", "#c89cff", "#ff6a7a"), -21, -2.4, 1.05, hedge(0.62)), at=(0, 0), season=S_)
quiet(rows(("#fff4f8", "#ff9ec4", "#ffd95e"), 1.2, 21, 1.05, hedge(0.62)), at=(0, 0), season=S_)
quiet(rows(("x",), -21, -2.4, 1.15, sun_row), at=(0, 0), season=U_)
quiet(rows(("#b28af0", "#a57be8", "#c3a0f5"), 1.2, 21, 1.05, hedge(0.7)), at=(0, 0), season=U_)
quiet(rows(("#f3c65f", "#f7d27a"), -21, -2.4, 0.86, wheat), at=(0, 0), season=A_)
quiet(rows(("#9a7a4a", "#8a6f45"), 1.2, 21, 1.35, furrow) + [q for i in range(15) for j in range(5) for x, z, k in ((1.2 + i * 1.35 + 0.15 * math.sin(i * 3 + j), -10 - j * 2.0 - (i % 2), 0.36 + 0.1 * ((i + j) % 3)),) for q in (S(k, k * 0.76, k, x, 0.1, z, ("#f58a3c", "#ffa552")[(i + j) % 2], n=9), C(0.05, 0.16, x, k * 1.5 + 0.06, z, "#6f9a4a", n=4))], at=(0, 0), season=A_)
quiet(rows(("#eaf0fc", "#ffffff"), -21, -2.4, 1.05, furrow) + rows(("#ffffff", "#e6edfb"), 1.2, 21, 1.05, furrow), at=(0, 0), season=W_)
# Soft hills with patches of fields, small woods, and a windmill that turns.
def hill(x, z, a, h, c): return S(a, h, a * 0.42, x, -h * 0.42, z, c, n=22)
quiet([hill(-25, -31, 15, 3.3, "grass2"), hill(-4, -33, 17, 2.5, "grass"), hill(21, -31, 15, 3.6, "grass2"), hill(42, -30, 14, 3.4, "grass"), hill(-46, -30, 15, 3.4, "grass"), hill(8, -26, 11, 1.7, "grass"), hill(-13, -26, 10, 1.5, "grass2")], at=(0, 0))
def wood(l): return [q for x, z, k in l for q in (C(0.12, 0.7 * k, x, 0, z, "woodd", n=5), S(0.75 * k, 0.8 * k, 0.6 * k, x, 0.45 * k, z, ("tree", "tree2")[round(x * 3) % 2], n=9))]
quiet([{**q, "p": [q["p"][0], q["p"][1] + y, q["p"][2]]} for x0, z0, y, n in ((-27, -26.6, 0.5, 5), (-9.5, -24.4, -0.1, 4), (17.5, -26.4, 0.6, 6), (31, -26, 0.4, 5), (1.8, -24.6, -0.1, 3)) for q in wood([(x0 + i * 1.15, z0 - (i % 2) * 0.5, 1.1 + 0.25 * (i * 5 % 3)) for i in range(n)])], at=(0, 0))
MX, MZ = 7.6, -21.6
quiet([C(1.35, 4.6, 0, 0, 0, WHITE, top=0.95, n=10), C(1.5, 0.3, 0, 1.6, 0, "#ff8fb8", n=10), part("cone", [1.15, 1.1], [0, 4.6, 0], "#ff8fb8", n=10), B(0.6, 1.1, 0.1, 0, 0, 1.3, "#5a9bf0", r=0.04), B(0.42, 0.5, 0.1, 0, 2.5, 1.06, "#ffdf9a", g="pane"), S(0.13, 0.13, 0.13, 0, 5.7, 0, "gold", n=8)], at=(MX, 0.3, MZ))
sails = [C(0.2, 0.3, 0, -0.15, 0, "gold", n=10, e=[90, 0, 0])]
for i in range(4):
    a = i * 90
    s, c = round(math.sin(math.radians(a))), round(math.cos(math.radians(a)))
    # Each sail is a bar and a light frame, straight up, right, down and left.
    sails += [B(0.1 if c else 2.9, 2.9 if c else 0.1, 0.06, s * 1.45, c * 1.45 - (1.45 if c else 0.05), 0, "woodd"), B(0.62 if c else 2.2, 2.2 if c else 0.62, 0.03, s * 1.75 + c * 0.32, c * 1.75 - s * 0.32 - (1.1 if c else 0.31), 0.02, ("#fff4f8", "#ffd6e6")[i % 2])]
props.append(prop(sails, at=(MX, 4.7, MZ + 1.35), id="sails", block=False, shadow=False))

# ---------- the red barn and the pasture ----------
BX, BZ = -13.0, -7.6
GW, GH = 5.2, 2.1
ang = math.degrees(math.atan2(GH, GW / 2)); ln = math.hypot(GH, GW / 2) + 0.42
barn = [B(GW, 2.9, 3.6, 0, 0, -1.8, RED), F("tri", GW, GH, 3.6, 0, 2.9 + GH / 2, -1.8, RED, n=1, e=[0, 0, 180])] + [B(0.035, 2.9, 0.04, -GW / 2 + 0.4 + i * 0.44, 0, 0.0, REDD) for i in range(11)]
barn += [B(ln, 0.2, 4.2, s * (GW / 4 + 0.13), 2.9 + GH / 2 - 0.05, -1.7, "#8d7f9c", e=[0, 0, -s * ang], r=0.03) for s in (-1, 1)] + [B(ln, 0.24, 0.12, s * (GW / 4 + 0.13), 2.9 + GH / 2 - 0.09, 0.44, WHITE, e=[0, 0, -s * ang]) for s in (-1, 1)]
barn += [B(0.16, 2.9, 0.08, s * (GW / 2 - 0.05), 0, 0.02, WHITE) for s in (-1, 1)] + [B(2.3, 2.3, 0.08, 0, 0, 0.02, WHITE), B(1.02, 2.1, 0.08, -0.54, 0.05, 0.05, RED), B(1.02, 2.1, 0.08, 0.54, 0.05, 0.05, RED)]
barn += [B(0.1, 2.25, 0.04, s * 0.54, -0.02 + 0.02, 0.09, WHITE, e=[0, 0, t]) for s in (-1, 1) for t in ()] + [T(0.045, [[s * 0.54 + a * 0.46, 0.12, 0.11], [s * 0.54 - a * 0.46, 2.08, 0.11]], WHITE, n=4) for s in (-1, 1) for a in (-1, 1)] + [B(1.02, 0.09, 0.05, s * 0.54, 1.05, 0.09, WHITE) for s in (-1, 1)]
barn += [B(1.1, 0.95, 0.1, 0, 3.0, 0.03, WHITE), B(0.88, 0.75, 0.12, 0, 3.1, 0.04, "#6b3f4a"), S(0.4, 0.24, 0.16, 0, 3.06, 0.08, "#f3c65f", n=10), S(0.24, 0.16, 0.14, 0.18, 3.24, 0.08, "#ffdf8a", n=8), F("heart", 0.42, 0.4, 0.06, 0, 4.42, 0.03, WHITE)]
barn += [q for s in (-1, 1) for q in (B(0.86, 0.9, 0.06, s * 1.85, 1.15, 0.02, WHITE), B(0.7, 0.74, 0.06, s * 1.85, 1.23, 0.05, "#ffdf9a", g="pane"), B(0.05, 0.74, 0.05, s * 1.85, 1.23, 0.08, WHITE), B(0.7, 0.05, 0.05, s * 1.85, 1.57, 0.08, WHITE), H(1.0, s * 1.85, 1.6, 0.2))]
barn += [S(0.09, 0.12, 0.09, 0, 2.5, 0.2, "#fff0c0", n=8, g="glow"), H(1.3, 0, 2.5, 0.25)]
quiet(barn, at=(BX, BZ)); wall(BX, BZ - 0.2, GW, 1.2); lamps.append({"at": [BX, 2.3, BZ + 1.1], "r": 4})
quiet([C(1.05, 5.0, 0, 0, 0, "#e9ddea", n=16), O(1.06, 0.04, 0, 1.4, 0, "#b9a8cc", e=[90, 0, 0]), O(1.06, 0.04, 0, 2.9, 0, "#b9a8cc", e=[90, 0, 0]), O(1.06, 0.04, 0, 4.4, 0, "#b9a8cc", e=[90, 0, 0]), D(1.08, 0.95, 1.08, 0, 4.98, 0, "#8d7f9c", n=16)], at=(-17.0, -9.6))
FENCE = [B(0.13, 1.0, 0.13, x, 0, 0, WHITE, r=0.03) for x in (-1.0, 0.0)] + [B(2.0, 0.11, 0.05, 0, 0.35, 0.03, WHITE), B(2.0, 0.11, 0.05, 0, 0.72, 0.03, WHITE)]
quiet(FENCE, many=[[-15.6 + i * 2, -2.5] for i in range(3)] + [[-8.6, -3.5, 90], [-8.6, -5.5, 90], [-16.6, -3.5, 90], [-16.6, -5.5, 90]])
wall(-12.6, -4.9, 8.0, 5.0)
# The way to the horses: a wooden arch with a horseshoe, and roses up its posts.
gate = [q for s in (-1, 1) for q in (B(0.2, 2.5, 0.2, s * 0.92, 0, 0, "woodl"), B(0.28, 0.12, 0.28, s * 0.92, 2.46, 0, "wood"), *[S(0.15 - 0.01 * (i % 3), 0.19, 0.13, s * (0.92 + 0.05 * math.sin(i * 2)), i * 0.36, 0.1, "hedge", n=5) for i in range(6)], *[S(0.06, 0.055, 0.05, s * (0.92 + 0.11 * math.sin(i * 2.3)), 0.16 + i * 0.32, 0.21, ("#ff7fae", "#fff4f8", "#ff9ec4")[i % 3], n=4) for i in range(6)])]
gate += [B(2.5, 0.16, 0.2, 0, 2.5, 0, "woodl"), B(1.5, 0.5, 0.09, 0, 2.72, 0.02, "wood"), B(1.38, 0.38, 0.1, 0, 2.78, 0.03, WHITE)]
gate += [T(0.03, [[0.13 * math.sin(a), 2.97 + 0.14 * math.cos(a), 0.1] for a in [math.radians(40 + j * 280 / 12) for j in range(13)]], "#a99a6c", n=4)] + [F("heart", 0.16, 0.15, 0.03, s * 0.42, 2.96, 0.1, "#ff7fae") for s in (-1, 1)]
gate += [B(0.8, 0.1, 0.05, s * 0.86, y, -0.32, WHITE, e=[0, s * 62, 0]) for s in (-1, 1) for y in (0.3, 0.62, 0.92)]
quiet(gate, at=(-9.6, -2.5))
taps.append({"id": "stable", "label": "Stable", "icon": "h-horse", "at": [-9.6, 0, -2.5], "box": [1.6, 3.1, 0.4], "stand": [-9.6, -1.6], "act": "go:stable"})
trough = [B(1.3, 0.34, 0.5, 0, 0.12, 0, "woodd", r=0.03), B(1.14, 0.06, 0.36, 0, 0.42, 0, "#7fd4ea"), B(0.12, 0.14, 0.44, -0.5, 0, 0, "wood"), B(0.12, 0.14, 0.44, 0.5, 0, 0, "wood")]
quiet(trough, at=(-9.9, -6.2))
taps.append({"id": "cow", "label": "Pet the cow", "icon": "cow", "at": [-10.6, 0, -3.6], "box": [1.9, 1.5, 1.5], "stand": [-10.4, -1.9], "act": "cow"})
taps.append({"id": "sheep", "label": "Sheep", "at": [-14.0, 0, -4.3], "box": [2.8, 1.1, 2.4], "stand": [-13.6, -1.9], "act": "sheep"})
taps.append({"id": "goat", "label": "Goat", "at": [BX, 4.95, BZ - 0.4], "box": [1.3, 1.2, 1.0], "stand": [-13.0, -1.9], "act": "goat"})

# ---------- bus stop ----------
put(bus_stop(), at=(-14.8, -1.05), block=[2.3, 0.7])
taps.append({"id": "bus", "label": "Bus to the park", "icon": "bus", "at": [-13.45, 0, -0.7], "box": [0.9, 3.0, 0.3], "stand": [-13.3, 0.1], "act": "go:park.bus"})
taps.append({"id": "bench", "label": "Sit down", "at": [-14.8, 0, -1.1], "box": [1.8, 1.0, 0.7], "stand": [-14.8, 0.0], "act": "sit", "seat": {"p": [-14.8, 0.5, -1.06]}})

# ---------- hay, orchard, patch ----------
hay = [q for i, (a, y, h, c) in enumerate(((1.05, 0, 0.62, "#eab54c"), (0.95, 0.24, 0.62, "#f3c65f"), (0.74, 0.5, 0.56, "#f7d27a"), (0.46, 0.8, 0.42, "#ffdf8a"))) for q in [C(a, h * 0.62, 0, y, 0, c, top=a * 0.82, n=15)] + [K(0.07, 0.42, math.sin(j * 6.283 / (15 - i * 2)) * a * 0.93, y + 0.02, math.cos(j * 6.283 / (15 - i * 2)) * a * 0.93, ("#ffe29a", "#dba23e", "#f3c65f")[(i + j) % 3], n=4, e=[-26 * math.cos(j * 6.283 / (15 - i * 2)), 0, 26 * math.sin(j * 6.283 / (15 - i * 2))]) for j in range(15 - i * 2)]] + [T(0.03, [[0.8, 0.0, 0.75], [0.95, 0.8, 0.62], [1.08, 1.55, 0.5]], "woodd", n=2), T(0.018, [[0.9, 1.75, 0.5], [0.98, 1.5, 0.5], [1.07, 1.45, 0.5], [1.18, 1.5, 0.5], [1.28, 1.75, 0.5]], "metal", n=3), T(0.018, [[1.07, 1.45, 0.5], [1.1, 1.78, 0.48]], "metal", n=2)]
quiet(hay, at=(-7.3, -5.0), id="hay"); wall(-7.3, -5.3, 1.6, 0.8)
taps.append({"id": "hay", "label": "Jump in the hay", "icon": "hay", "at": [-7.3, 0, -5.0], "box": [2.0, 1.2, 1.4], "stand": [-6.2, -4.3], "act": "hay"})
put(use="tree-round", many=[[-5.0, -6.5, 20, 0.92], [-2.6, -7.0, 140, 0.95], [1.6, -7.2, 260, 0.92]], block=[0.5, 0.5])
apples = [S(0.1, 0.1, 0.1, math.sin(a) * d, y, 0.45 + 0.4 * math.cos(a * 1.7), "red" if i % 4 else "#ffd95e", n=8) for i, (a, d, y) in enumerate([(j * 1.9, 0.35 + 0.4 * ((j * 37 % 10) / 10), 2.45 + 1.1 * ((j * 53 % 17) / 17)) for j in range(13)])]
quiet(apples, many=[[-5.0, -6.5, 0, 0.92], [-2.6, -7.0, 0, 0.95], [1.6, -7.2, 0, 0.92]], season=["summer", "autumn"])
quiet([q for x in (-0.55, 0.0, 0.5) for q in (S(0.09, 0.09, 0.09, x, 0, 0.6 + 0.3 * x * x, "red", n=8),)], many=[[-5.0, -6.4], [1.6, -7.0]], season=A_)
# The patch has a low wooden edge. What grows there is placed by the job itself.
quiet([B(4.0, 0.16, 0.1, 0, 0, s * 1.25, "wood", r=0.02) for s in (-1, 1)] + [B(0.1, 0.16, 2.5, s * 1.98, 0, 0, "wood", r=0.02) for s in (-1, 1)], at=(-4.85, -2.7))
scare = [B(0.1, 2.0, 0.1, 0, 0, 0, "woodd"), B(1.5, 0.09, 0.09, 0, 1.3, 0, "woodd"), B(0.5, 0.72, 0.3, 0, 0.8, 0, "#5a9bf0", r=0.09), B(0.52, 0.09, 0.32, 0, 0.8, 0, "#ff8fb8"), B(0.44, 0.2, 0.22, -0.42, 1.26, 0, "#5a9bf0", r=0.07), B(0.44, 0.2, 0.22, 0.42, 1.26, 0, "#5a9bf0", r=0.07), S(0.25, 0.24, 0.23, 0, 1.6, 0, "#f6dfb0", n=14), C(0.42, 0.04, 0, 2.0, 0, "#e0a850", n=16), C(0.23, 0.26, 0, 2.02, 0, "#e0a850", top=0.17, n=14), O(0.225, 0.03, 0, 2.08, 0, "#ff5a92", n=14, e=[90, 0, 0])]
scare += [S(0.03, 0.04, 0.02, s * 0.09, 1.85, 0.215, "ink", n=7) for s in (-1, 1)] + [K(0.035, 0.13, 0, 1.8, 0.22, "#ff9d4d", n=6, e=[90, 0, 0]), T(0.012, [[-0.1, 1.73, 0.21], [0, 1.69, 0.235], [0.1, 1.73, 0.21]], "ink"), S(0.05, 0.035, 0.01, 0.15, 1.75, 0.205, "#ff9ec4", n=7), S(0.05, 0.035, 0.01, -0.15, 1.75, 0.205, "#ff9ec4", n=7)] + [C(0.01, 0.2, s * 0.66 + (i - 1) * 0.02, 1.24, (i - 1) * 0.05, "#ffd97a", n=3, e=[0, 0, -s * 90 + (i - 1) * 22]) for s in (-1, 1) for i in range(3)] + [B(0.13, 0.13, 0.02, 0.1, 1.0, 0.155, "#ffd95e")]
quiet(scare, at=(-2.35, -4.5), id="scarecrow"); wall(-2.35, -4.5, 0.4, 0.3)
taps.append({"id": "scarecrow", "label": "Scarecrow", "at": [-2.35, 0, -4.5], "box": [1.3, 2.3, 0.5], "stand": [-1.75, -4.0], "act": "scarecrow"})

# ---------- the farm stand ----------
SX, SZ = 0.0, -3.0
st = [B(3.3, 0.9, 0.8, 0, 0, 0, "woodl", r=0.03), B(3.5, 0.08, 1.0, 0, 0.88, 0.02, WHITE, r=0.02)] + [B(0.035, 0.86, 0.03, -1.5 + i * 0.375, 0.02, 0.4, "#d9a56c") for i in range(9)] + [B(0.1, 2.5, 0.1, s * 1.6, 0, z, WHITE) for s in (-1, 1) for z in (-0.4, 0.4)]
st += [B(0.44, 0.09, 1.5, -1.54 + i * 0.44, 2.5, 0.12, ("#ff6a7a", WHITE)[i % 2], e=[14, 0, 0], r=0.02) for i in range(8)] + [q for i in range(8) for q in (S(0.22, 0.17, 0.035, -1.54 + i * 0.44, 2.13, 0.86, ("#ff6a7a", WHITE)[i % 2], n=10),)]
st += [B(1.7, 0.5, 0.07, 0, 2.86, 0.3, "#5fae7a", r=0.05)] + move([S(0.15, 0.14, 0.1, 0, 0, 0, "red", n=12), C(0.012, 0.09, 0, 0.24, 0, "woodd", n=4), F("leaf", 0.09, 0.15, 0.02, 0.07, 0.31, 0, "leafl", e=[0, 0, -60])], -0.5, 2.92, 0.36) + move([S(0.17, 0.13, 0.1, 0, 0, 0, "#f58a3c", n=12), C(0.02, 0.08, 0, 0.23, 0, "leaf", n=4)], 0, 2.94, 0.36) + [q for a in range(8) for q in (S(0.055, 0.055, 0.03, 0.5 + 0.11 * math.cos(a * 0.785), 3.05 + 0.11 * math.sin(a * 0.785), 0.35, "yellow", n=6),)] + [S(0.075, 0.075, 0.04, 0.5, 3.03, 0.36, "#8a4f2c", n=9)]
st += [q for s in (-1, 1) for q in (S(0.07, 0.09, 0.07, s * 1.45, 1.86, 0.7, "#fff0c0", n=8, g="glow"), H(0.9, s * 1.45, 1.95, 0.75))] + bulbs((-1.6, 2.45, 0.5), (1.6, 2.45, 0.5), 0.14, 9, size=0.04)
# Crates that lean towards the customers.
for i, x in enumerate((-1.2, -0.42)):
    st += [B(0.68, 0.18, 0.5, x, 0.96, 0.18, "wood", r=0.02), B(0.6, 0.05, 0.42, x, 1.11, 0.18, "#8a6250")]
quiet(st, at=(SX, SZ)); wall(SX, SZ, 3.5, 1.0)
quiet([q for x, c in ((-0.18, "red"), (0.02, "red"), (0.2, "#ffd95e"), (-0.1, "red"), (0.12, "#a8d860")) for q in (S(0.085, 0.085, 0.085, x, 0, 0.08 if c != "red" else -0.05, c, n=8),)], at=(-1.2, 1.12, -2.82))
quiet([S(0.09, 0.075, 0.09, x, 0, z, "#fff0dc" if i % 2 else "#f0cba0", n=9) for i, (x, z) in enumerate(((-0.18, -0.05), (0.0, -0.05), (0.18, -0.05), (-0.1, 0.1), (0.1, 0.1)))], at=(-0.42, 1.12, -2.82))
quiet([S(0.3, 0.24, 0.3, 0, 0, 0, "#f58a3c", n=14), S(0.2, 0.25, 0.32, 0, 0, 0, "#ffa552", n=12), C(0.035, 0.14, 0, 0.44, 0, "#6f9a4a", n=5)], many=[[-2.05, -2.6, 0, 1.0], [3.0, -3.3, 40, 1.15], [3.45, -2.9, 100, 0.75]], season=A_)
quiet([C(0.17, 0.34, 0, 0, 0, "#cfe0ee", top=0.21, n=12)] + [q for i in range(7) for a in (i * 0.9,) for q in (C(0.012, 0.35, math.sin(a) * 0.1, 0.3, math.cos(a) * 0.1, "leaf", n=3), S(0.09, 0.08, 0.08, math.sin(a) * 0.14, 0.58 + 0.07 * (i % 3), math.cos(a) * 0.12, ("blossom", "yellow", "white")[i % 3], n=7))], many=[[-2.0, -2.5], [2.95, -3.2], [3.32, -2.95, 60, 0.85]], season=["spring", "summer"])
quiet([K(0.42, 0.6, 0, 0.1, 0, "leafd", n=9), K(0.32, 0.5, 0, 0.45, 0, "leaf", n=9), K(0.2, 0.42, 0, 0.78, 0, "leafd", n=8), C(0.16, 0.16, 0, 0, 0, "#ff6a7a", n=10)] + [S(0.045, 0.045, 0.045, 0.3 * (1 - y) * math.sin(y * 21), 0.2 + y * 0.85, 0.34 * (1 - y) * abs(math.cos(y * 21)) + 0.05, ("#ffd95e", "#ff6a7a", "#6fc8ff")[i % 3], n=6, g="glow") for i, y in enumerate([j / 11 for j in range(11)])], many=[[-2.05, -2.5], [2.95, -3.2]], season=W_)
taps.append({"id": "stand", "label": "Farm stand", "icon": "basket", "at": [SX, 0, SZ], "box": [3.4, 2.6, 0.9], "stand": [0, -1.7], "act": "farm"})
lamps.append({"at": [SX, 1.9, SZ + 0.9], "r": 4.4, "col": "#ffcf8a"})

# ---------- pond with a little dock ----------
quiet([B(0.95, 0.06, 0.2, 0, 0.14, -0.1 - i * 0.22, ("#e3b586", "#d9a56c")[i % 2], r=0.01) for i in range(8)] + [C(0.06, 0.6, s * 0.46, -0.2, z, "woodd", n=7) for s in (-1, 1) for z in (-0.1, -1.6)], at=(6.0, -2.15))
taps.append({"id": "dock", "label": "Sit down", "icon": "seat", "at": [6.0, 0, -3.0], "box": [1.0, 0.5, 1.8], "stand": [6.0, -1.8], "act": "sit", "seat": {"p": [6.0, 0.24, -3.62], "ry": 180}, "season": WARM})
taps.append({"id": "ducks", "label": "Feed the ducks", "icon": "duck", "at": [7.9, 0, -3.3], "box": [1.8, 0.5, 1.4], "stand": [8.4, -1.9], "act": "ducks", "season": WARM})
taps.append({"id": "skate", "label": "Skate", "icon": "skate", "at": [6.3, 0, -4.6], "box": [3, 0.4, 2], "stand": [6.3, -4.4], "act": "skate", "season": W_})
pad = [C(0.34, 0.02, 0, 0, 0, "#5cc07f", n=14), C(0.3, 0.02, 0, 0.004, 0, "#74d08f", n=14)]
quiet(pad + [S(0.09, 0.05, 0.09, 0.05, 0.02, 0.02, "#ffd0e2", n=8)] + [S(0.045, 0.06, 0.08, 0.05 + math.sin(a) * 0.09, 0.02, 0.02 + math.cos(a) * 0.09, "#ff9ec4", n=6) for a in (0, 1.26, 2.5, 3.77, 5.0)], many=[[4.4, -4.5, 20, 1.1], [8.4, -5.3, 140, 1.1]], season=WARM)
quiet(pad, many=[[4.9, -5.1, 0, 0.9], [8.8, -4.6, 0, 0.7], [4.1, -3.9, 0, 0.7], [7.7, -5.8, 0, 0.9]], season=WARM)
reeds = [q for i in range(8) for a, h in ((i * 0.8, 0.75 + (i * 37 % 40) / 100),) for q in (C(0.014, h, math.sin(a) * 0.2, 0, math.cos(a) * 0.13, "leaf", n=4, g="sway"), *([C(0.035, 0.2, math.sin(a) * 0.2, h - 0.08, math.cos(a) * 0.13, "#9a5f3f", n=6, g="sway")] if i % 2 else [S(0.03, h * 0.45, 0.02, math.sin(a) * 0.2 + 0.05, 0, math.cos(a) * 0.13, "leafl", n=5, g="sway")]))]
quiet(reeds, many=[[3.2, -5.4], [9.5, -3.7, 40, 1.1], [5.4, -6.8, 90], [9.3, -5.7, 20, 1.1], [3.3, -3.4, 10, 0.8]])
rock = [S(0.3, 0.2, 0.24, 0, -0.03, 0, "#cbbfe0", n=9), S(0.19, 0.13, 0.17, 0.32, -0.03, 0.08, "#b7a9d2", n=8), S(0.13, 0.09, 0.12, -0.28, -0.03, 0.12, "#ddd3ea", n=7)]
quiet(rock, many=[[4.1, -2.6, 0, 0.8], [9.6, -5.0, 80, 1.1], [7.6, -6.7, 20, 1.0], [10.2, 0.9, 40, 0.8]])

# ---------- the cottage ----------
CX, CZ = 12.7, -6.2
THATCH, TH2, CREAM, BLUE = "#d9a866", "#c48f50", "#fff3df", "#7fa6e8"
def window(x, y, z, w, h):
    return [B(w + 0.2, h + 0.2, 0.08, x, y - 0.1, z, WHITE), B(w, h, 0.08, x, y, z + 0.03, "#ffdf9a", g="pane"), B(0.05, h, 0.05, x, y, z + 0.06, WHITE), B(w, 0.05, 0.05, x, y + h * 0.5, z + 0.06, WHITE), H(w * 1.1, x, y + h / 2, z + 0.2)] + [q for s in (-1, 1) for q in (B(0.26, h + 0.12, 0.06, x + s * (w / 2 + 0.25), y - 0.06, z, BLUE), F("heart", 0.13, 0.12, 0.02, x + s * (w / 2 + 0.25), y + h * 0.62, z + 0.04, WHITE))] + [B(w + 0.3, 0.2, 0.26, x, y - 0.32, z + 0.14, "wood", r=0.03)] + [S(0.12, 0.11, 0.11, x - w / 2 + i * w / 5, y - 0.18, z + 0.18, ("hedge", "blossom", "hedge", "yellow", "hedge", "blossom")[i], n=8) for i in range(6)]
house = [B(6.0, 2.5, 3.4, 0, 0, -1.7, CREAM), B(6.1, 0.42, 3.5, 0, 0, -1.7, "#cdbfd6", g="brick")]
house += [F("tri", 3.6, 2.3, 5.9, 0, 2.5 + 1.15, -1.7, CREAM, n=1, e=[0, 90, 180])]
for s, z in ((1, -0.62), (-1, -2.78)):
    house += [B(6.9, 0.34, 3.35, 0, 3.42, z, THATCH, e=[s * 46, 0, 0], r=0.12)]
house += [S(3.42, 0.2, 0.3, 0, 4.62, -1.7, TH2, n=14)] + [B(6.94, 0.1, 0.3, 0, 2.62 + i * 0.66, 0.5 - i * 0.64, TH2, e=[46, 0, 0], r=0.04) for i in range(3)]
# A small window under its own rounded roof, the chimney, the round blue door with roses.
house += [B(1.15, 1.1, 1.4, -1.5, 2.75, -0.55, CREAM), F("tri", 1.15, 0.62, 1.4, -1.5, 4.14, -0.55, CREAM, n=1, e=[0, 0, 180]), B(1.1, 0.17, 1.75, -1.5 + 0.4, 4.07, -0.62, THATCH, e=[0, 0, -46], r=0.06), B(1.1, 0.17, 1.75, -1.5 - 0.4, 4.07, -0.62, THATCH, e=[0, 0, 46], r=0.06), F("heart", 0.2, 0.19, 0.04, -1.5, 4.1, 0.16, "#ff8fb8")] + [B(0.7, 0.66, 0.08, -1.5, 3.05, 0.14, WHITE), B(0.54, 0.5, 0.08, -1.5, 3.13, 0.17, "#ffdf9a", g="pane"), B(0.045, 0.5, 0.05, -1.5, 3.13, 0.2, WHITE), H(0.8, -1.5, 3.4, 0.35)]
house += [B(0.75, 2.2, 0.75, 2.1, 3.3, -2.0, "#d98a78", g="brick"), B(0.9, 0.15, 0.9, 2.1, 5.45, -2.0, "ledge"), C(0.16, 0.25, 2.1, 5.55, -2.0, "#e9a97e", n=9)]
house += [B(1.35, 1.65, 0.12, 0, 0, 0.0, WHITE), C(0.675, 0.12, 0, 1.65, -0.07, WHITE, n=24, e=[90, 0, 0]), B(1.1, 1.6, 0.12, 0, 0, 0.04, BLUE), C(0.55, 0.12, 0, 1.6, -0.02, BLUE, n=24, e=[90, 0, 0]), F("heart", 0.36, 0.34, 0.04, 0, 1.62, 0.11, "#ffdf9a", g="pane"), S(0.05, 0.05, 0.05, 0.38, 0.95, 0.13, "gold", n=8), B(1.6, 0.14, 0.7, 0, 0, 0.35, "#d8cce0", r=0.04), S(0.09, 0.13, 0.09, 0.98, 1.75, 0.16, "#ffe9a8", n=9, g="glow"), H(1.3, 0.98, 1.88, 0.3)]
house += window(-2.0, 1.05, 0.02, 0.95, 0.95) + window(2.05, 1.05, 0.02, 0.95, 0.95)
for i in range(17):
    t = math.pi * i / 16
    x, y = math.cos(t) * 0.86, 1.6 + math.sin(t) * 0.9
    if i in (0, 16): y = 1.4
    house += [S(0.17, 0.15, 0.12, x, y - 0.1, 0.12, ("hedge", "tree2")[i % 2], n=8), S(0.08, 0.075, 0.06, x * 1.04, y + 0.02 * (i % 3), 0.23, ("#ff7fae", "#ffd0e2", "#ff5a92")[i % 3], n=7)]
house += [q for s in (-1, 1) for i in range(5) for q in (S(0.15, 0.17, 0.1, s * 0.86, i * 0.29, 0.1, "hedge", n=7), S(0.07, 0.065, 0.05, s * (0.8 + 0.12 * (i % 2)), 0.14 + i * 0.29, 0.2, ("#ff7fae", "#ffd0e2")[i % 2], n=6))]
quiet(house, at=(CX, CZ), id="cottage"); wall(CX, CZ - 0.7, 6.4, 1.6)
taps.append({"id": "house", "label": "Cottage", "icon": "cottage", "at": [CX, 0, CZ + 0.1], "box": [2.0, 2.7, 0.6], "stand": [CX, CZ + 1.1], "act": "house"})
lamps.append({"at": [CX + 0.7, 2.0, CZ + 1.3], "r": 4.2, "col": "#ffcf8a"})
# Its picket fence and front garden.
PICK = [q for i in range(8) for q in (B(0.1, 0.62, 0.04, -0.88 + i * 0.25, 0, 0, WHITE, r=0.02),)] + [B(2.0, 0.07, 0.04, 0, 0.2, -0.03, WHITE), B(2.0, 0.07, 0.04, 0, 0.44, -0.03, WHITE)]
quiet(PICK, many=[[10.7, -3.6], [14.7, -3.6], [16.7, -3.6]]); wall(10.7, -3.6, 2.0, 0.12); wall(15.7, -3.6, 4.0, 0.12)
lush = [q for i in range(14) for a, d in ((i * 2.4, 0.05 + 0.15 * math.sqrt(i)),) for q in (S(0.13, 0.13, 0.12, math.sin(a) * d * 1.6, 0, math.cos(a) * d * 0.6, "hedge", n=8, g="sway"), S(0.085, 0.075, 0.08, math.sin(a) * d * 1.6, 0.19 + 0.09 * (i % 3), math.cos(a) * d * 0.6, ("blossom", "white", "#cdb1ff", "yellow")[i % 4], n=7, g="sway"))]
quiet(lush, many=[[10.5, -5.3, 0, 1.1], [14.9, -5.3, 40, 1.1], [16.2, -4.4, 10, 1.0], [10.4, -4.1, 80, 0.9], [14.6, -4.1, 0, 0.9]])
mail = [B(0.1, 0.95, 0.1, 0, 0, 0, "woodd"), B(0.32, 0.26, 0.46, 0, 0.93, 0.05, "#ff8fb8", r=0.1), F("heart", 0.15, 0.14, 0.02, 0, 1.06, 0.29, WHITE), B(0.03, 0.2, 0.09, 0.18, 1.08, 0.1, "#ffd95e")]
quiet(mail, at=(14.0, -3.2))

# ---------- trees, bushes and flowers ----------
put(use="tree-round", many=[[16.6, -1.2, 30, 1.05], [10.0, -7.6, 80, 0.95], [-17.0, 2.6, 0, 1.0]])
quiet(use="tree-round", many=[[17.6, -8.6, 0, 1.25], [-8.7, -8.6, 100, 1.05], [21, -5, 0, 1.3], [-20.4, -3, 0, 1.25], [-21.5, -8.4, 60, 1.3]])
quiet(use="tree-tall", many=[[19.8, -10.6, 0, 1.3], [-19.6, -11.5, 0, 1.35], [-10.2, -12.0, 0, 1.2], [9.4, -11.2, 0, 1.1]])
quiet(use="tree-pine", many=[[15.4, -11.4, 0, 1.25], [22.6, -9, 0, 1.3], [-24, -11, 0, 1.35]])
put(use="bush", many=[[-8.2, -7.0, 0, 1.0], [3.4, -7.4, 30, 0.9], [16.6, 2.6, 0, 1.0], [-16.4, -7.2, 40, 0.9]])
quiet(lush, many=[[-9.4, 3.6, 0, 1.2], [-12.8, 4.6, 30, 1.2], [-6.6, 4.8, 0, 1.0], [-3.6, 3.4, 20, 1.0], [3.6, 3.2, 60, 1.2], [6.8, 4.4, 0, 1.2], [9.8, 3.2, 30, 1.0], [12.8, 4.4, 0, 1.2], [-1.9, 5.6, 0, 1.1], [15.0, 5.2, 0, 1.2], [4.9, 6.4, 0, 1.3], [-10.6, 6.6, 0, 1.3], [2.6, -0.9, 0, 0.75], [-7.7, -1.6, 0, 0.8]])
wild = [q for i in range(9) for x, z, h in ((0.5 * math.sin(i * 2.4) * (0.4 + i / 14), 0.34 * math.cos(i * 2.4) * (0.4 + i / 14), 0.3 + 0.05 * (i % 4)),) for q in (C(0.009, h, x, 0, z, "leaf", n=3, g="sway"), S(0.06, 0.055, 0.06, x, h - 0.03, z, ("#ff5a5a", "#6f9cf0", "white", "#ffd95e")[i % 4], n=7, g="sway"))]
r2 = random.Random(5)
spots = [(r2.uniform(-17, 17), r2.uniform(1.7, 6.6)) for _ in range(46)]
quiet(wild, many=[[x, z, r2.uniform(0, 90), r2.uniform(0.8, 1.25)] for x, z in spots if not -1.2 < x < 2.4], season=["spring", "summer"])
tuft = [K(0.035, 0.2 + 0.05 * (i % 2), (i - 1) * 0.07, 0, 0.02 * (i % 2), "grass2" if i != 1 else "hedge", n=4, g="sway", e=[0, 0, (1 - i) * 16]) for i in range(3)]
quiet(tuft, many=[[x + 0.7, z + 0.2, r2.uniform(0, 90), r2.uniform(0.9, 1.6)] for x, z in spots if not -2 < x < 1.6] + [[r2.uniform(-16, -9), r2.uniform(-6.4, -3), 0, 1.2] for _ in range(12)] + [[r2.uniform(-17, 9), r2.uniform(-9, -7.6), 0, 1.3] for _ in range(14)], season=WARM)
quiet([B(0.07, 0.75, 0.07, 0, 0, 0, "wood"), B(0.07, 0.75, 0.07, 0.9, 0, 0, "wood"), B(1.0, 0.06, 0.04, 0.45, 0.5, 0, "wood")], many=[[-7.6 + i * 1.8, -8.9] for i in range(9)])
taps.append({"id": "flowers", "label": "Pick flowers", "icon": "bouquet", "at": [3.6, 0, 3.2], "box": [1.6, 0.7, 1.0], "stand": [3.6, 2.3], "act": "bouquet", "season": WARM})

# ---------- the seasons ----------
leafcol = ("#f0954a", "#dd6f4a", "#ffc94d", "#c9553f")
leaves = [S(r.uniform(0.05, 0.09), 0.015, 0.05, r.uniform(-1.8, 1.8), 0.0, r.uniform(-1, 1), leafcol[i % 4], n=5, e=[0, r.uniform(0, 180), 0]) for i in range(26)]
quiet(leaves, many=[[-14, 2.6], [-10, 1.9, 30], [-5, 1.8, 90], [2.8, 1.9, 60], [7, 2.0], [12, 1.8, 40], [15.4, -1.0, 80], [-4.6, -5.8, 20], [1.4, -6.2]], season=A_)
petals = [S(r.uniform(0.04, 0.07), 0.012, 0.04, r.uniform(-1.8, 1.8), 0, r.uniform(-1, 1), ("#ffb7d2", "#ff9cc2", "#ffe3ee")[i % 3], n=5) for i in range(24)]
quiet(petals, many=[[-5, -5.6], [-2.4, -6.0, 40], [1.6, -6.2, 0], [15.6, -0.6, 90], [-15.6, 2.6]], season=S_)
drift = [S(0.7, 0.2, 0.4, 0, -0.04, 0, "white", n=12), S(0.45, 0.16, 0.32, 0.6, -0.04, 0.08, "#f1f6ff", n=10)]
quiet(drift, many=[[-13, 3.0], [-7.0, 2.6, 20], [3.4, 2.4, 0], [7.4, 2.0, 160], [10, 2.4, 0, 1.2], [15.2, 1.0, 30], [-5.6, -4.9], [2.4, -5.4], [9.9, -2.6], [-9.6, -5.2]], season=W_)
snowman = [S(0.42, 0.38, 0.42, 0, 0, 0, "white", n=16), S(0.3, 0.28, 0.3, 0, 0.62, 0, "white", n=14), S(0.21, 0.2, 0.2, 0, 1.08, 0, "white", n=14), K(0.03, 0.16, 0, 1.27, 0.19, "#ff9d4d", n=6, e=[90, 0, 0]), S(0.024, 0.03, 0.02, 0.075, 1.32, 0.18, "ink", n=6, mir="x"), O(0.2, 0.05, 0, 1.12, 0, "#ff5a92", n=14, e=[90, 0, 0]), C(0.28, 0.03, 0, 1.42, 0, "#5b459c", n=14), C(0.18, 0.24, 0, 1.43, 0, "#5b459c", n=14)]
quiet(snowman, at=(8.6, 1.9), season=W_); props.append(prop([B(0.1, 0.1, 0.1, 0, -0.4, 0, "soil")], at=(8.6, 1.9), block=[0.7, 0.6], shadow=False, season=W_))

PLACE = {"id": "country", "name": "Countryside", "icon": "t-barn", "kind": "street", "area": [-17, -7.2, 17, 5],
         "view": {"tall": 8.0, "wide": 5.0, "pitch": 14, "y": 2.35, "portrait": {"tall": 9.8, "wide": 4.8, "pitch": 15, "y": 2.8}},
         "sky": {"haze": [10, 34, 0.45], "horizon": -34, "sun": [-0.2, 0.34]},
         "arrive": {"start": {"at": [-3.4, 0.9]}, "bus": {"at": [-13.2, 0.4]}, "stable": {"at": [-9.6, -1.3]}, "house": {"at": [CX, -4.7]}},
         "ground": ground, "props": props, "taps": taps, "lamps": lamps}


def write(path): save(path, PLACE)
