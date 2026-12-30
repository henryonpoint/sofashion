"""Downtown: the main street, about 85 m long. Building fronts stand at z = FRONT; the player walks between them and the kerb."""
import math, random
from townkit import *

FRONT = -2.4
TINTS = ("#ffdf9a", "#ffe9b8", "#ffc98a", "#5b4a8f", "#ffd3a8", "#4f3f86", "#ffe2a8")
r = random.Random(11)


# ---------- pictures for signs, about 1 m across, middle at 0,0,0, facing the player ----------
def pic_cup(a="white", b="#8a5240", s="#ffd0e2"):
    return [C(0.3, 0.42, 0, -0.32, 0, a, top=0.38, n=16), C(0.35, 0.03, 0, 0.09, 0, b, n=16), O(0.13, 0.04, 0.42, -0.1, 0, a, n=14), C(0.46, 0.05, 0, -0.38, 0, a, n=18),
            T(0.028, [[-0.12, 0.2, 0], [-0.18, 0.32, 0], [-0.08, 0.42, 0], [-0.14, 0.54, 0]], s), T(0.028, [[0.1, 0.2, 0], [0.04, 0.32, 0], [0.14, 0.42, 0], [0.08, 0.54, 0]], s), F("heart", 0.22, 0.21, 0.05, 0, -0.1, 0.37, "#ff5a92")]
def pic_dress(a="#ff5a92", b="white"):
    return [T(0.022, [[-0.3, 0.3, 0], [0, 0.42, 0], [0.3, 0.3, 0]], "gold"), T(0.02, [[0, 0.42, 0], [0.0, 0.5, 0], [0.08, 0.55, 0], [0.06, 0.62, 0], [-0.03, 0.62, 0]], "gold"),
            part("cone", [0.4, 0.62], [0, -0.48, 0], a, n=16, sc=[1, 1, 0.4]), B(0.24, 0.32, 0.14, 0, 0.02, 0, a, r=0.05), S(0.09, 0.07, 0.07, -0.13, 0.27, 0, a, n=8), S(0.09, 0.07, 0.07, 0.13, 0.27, 0, a, n=8), F("bow", 0.26, 0.2, 0.05, 0, 0.04, 0.12, b)]
def pic_scissors(a="white", b="#ff5a92"):
    return [B(0.07, 0.62, 0.05, 0.13, -0.1, 0, a, r=0.02, e=[0, 0, -24]), B(0.07, 0.62, 0.05, -0.13, -0.1, 0.03, a, r=0.02, e=[0, 0, 24]), O(0.13, 0.04, -0.17, -0.2, 0, b, n=16), O(0.13, 0.04, 0.17, -0.2, 0, b, n=16), S(0.035, 0.035, 0.05, 0, 0.0, 0.0, "gold", n=8)]
def pic_lipstick(a="#ff3f7f", b="#3b2350"):
    return [C(0.13, 0.4, 0, -0.5, 0, b, n=14), C(0.115, 0.12, 0, -0.1, 0, "gold", n=14), C(0.095, 0.24, 0, 0.0, 0, a, n=12), S(0.095, 0.15, 0.095, 0, 0.1, 0, a, n=12)]
def pic_paw(a="white"):
    return [S(0.25, 0.2, 0.07, 0, -0.36, 0, a, n=14), S(0.1, 0.13, 0.06, -0.3, -0.08, 0, a, n=10), S(0.1, 0.14, 0.06, -0.11, 0.08, 0, a, n=10), S(0.1, 0.14, 0.06, 0.11, 0.08, 0, a, n=10), S(0.1, 0.13, 0.06, 0.3, -0.08, 0, a, n=10)]
def pic_flower(a="#ff8fb8", b="yellow"):
    return [F("flower", 0.9, 0.9, 0.08, 0, 0, 0, a, n=2), S(0.15, 0.15, 0.09, 0, -0.15, 0.02, b, n=12)]
def disc(col, rim, k=1.0):
    return [C(0.62 * k, 0.08, 0, -0.04, -0.1, rim, n=18, e=[90, 0, 0]), C(0.55 * k, 0.1, 0, -0.05, -0.08, col, n=18, e=[90, 0, 0])]
def tube_heart(k, c):
    return [T(0.035, loop(lambda t: heart(t, k), 16), c, closed=True, n=2, g="neon")]


# ---------- pieces of buildings (z = 0 is the wall) ----------
def window(x, y, w, h, trim="ledge", box=None, shut=None, arch=False, bars=True, seed=0):
    t = TINTS[r.randrange(len(TINTS))]
    p = [B(w + 0.2, h + 0.18, 0.1, x, y - 0.09, 0.02, trim), B(w, h, 0.06, x, y, 0.06, t, g="pane"), B(w + 0.36, 0.09, 0.24, x, y - 0.14, 0.08, "ledge"), B(w + 0.3, 0.12, 0.16, x, y + h + 0.03, 0.05, trim)]
    if arch:
        p += [F("half", w + 0.24, w + 0.24, 0.1, x, y + h + 0.12, 0.04, trim), F("half", w, w, 0.06, x, y + h + 0.12, 0.08, t, g="pane")]
    if bars:
        p += [B(0.05, h, 0.04, x, y, 0.09, trim), B(w, 0.05, 0.04, x, y + h * 0.55, 0.09, trim)]
    if t in ("#ffdf9a", "#ffc98a"):  # half-drawn curtains
        for s in (-1, 1):
            p.append(B(w * 0.2, h * 0.94, 0.03, x + s * w * 0.38, y + 0.03, 0.08, ("#ffd0e2", "#fff0dc", "#cdb1ff")[seed % 3]))
    if shut:
        for s in (-1, 1):
            p += [B(w * 0.42, h + 0.06, 0.07, x + s * (w * 0.73 + 0.1), y - 0.03, 0.04, shut), B(w * 0.3, 0.03, 0.03, x + s * (w * 0.73 + 0.1), y + 0.12, 0.08, "#fff0dc", rep=[5, 0, h * 0.18, 0])]
    if box:
        p += [B(w + 0.2, 0.2, 0.24, x, y - 0.3, 0.2, box, r=0.02)]
        for i in range(5):
            fx = x - w / 2 + (i + 0.5) * w / 5
            p += [S(0.13, 0.11, 0.12, fx, y - 0.13, 0.2, "hedge", n=8, g="sway"), S(0.075, 0.065, 0.06, fx + 0.03, y - 0.0 + 0.05 * (i % 2), 0.27, ("blossom", "hot", "white")[(i + seed) % 3], n=7, g="sway")]
        p += [S(0.07, 0.16, 0.05, x - w * 0.36, y - 0.42, 0.31, "hedge", n=6, g="sway"), S(0.07, 0.2, 0.05, x + w * 0.22, y - 0.5, 0.31, "hedge", n=6, g="sway")]
    return p


def balcony(x, y, w, c="ink", plants=True):
    n = max(3, int(w / 0.17))
    p = [B(w, 0.12, 0.8, x, y - 0.12, 0.4, "ledge"), B(w, 0.05, 0.05, x, y + 0.72, 0.77, c), B(0.028, 0.72, 0.028, x - w / 2 + 0.05, y, 0.77, c, rep=[n, (w - 0.1) / (n - 1), 0, 0])]
    for s in (-1, 1):
        p += [B(0.05, 0.05, 0.76, x + s * (w / 2 - 0.02), y + 0.72, 0.39, c), B(0.12, 0.3, 0.5, x + s * w * 0.36, y - 0.4, 0.22, "ledge")]
        if plants:
            p += [C(0.12, 0.22, x + s * (w / 2 - 0.25), y, 0.5, ("hot", "gold")[s > 0], top=0.16, n=10), S(0.24, 0.24, 0.22, x + s * (w / 2 - 0.25), y + 0.18, 0.5, "hedge", n=9, g="sway")] + [S(0.07, 0.06, 0.06, x + s * (w / 2 - 0.25) + dx, y + 0.38 + dy, 0.66, "blossom", n=6, g="sway") for dx, dy in ((-0.1, 0.08), (0.08, 0), (0.02, 0.16))]
    return p


def awning(x, y, w, a, b, out=1.0):
    n = max(3, round(w / 0.34) | 1)
    s = w / n
    p = []
    for i in range(n):
        cx = x - w / 2 + (i + 0.5) * s
        c = a if i % 2 == 0 else b
        p += [B(s * 1.01, 0.05, out * 1.08, cx, y - out * 0.2, out * 0.5 + 0.08, c, e=[22, 0, 0]), B(s * 1.01, 0.16, 0.03, cx, y - out * 0.4 - 0.15, out + 0.07, c), S(s * 0.5, 0.075, 0.02, cx, y - out * 0.4 - 0.23, out + 0.07, c, n=8)]
    return p


def lantern(x, y, z=0.2):
    return [B(0.05, 0.05, 0.24, x, y + 0.3, 0.12, "ink"), B(0.15, 0.24, 0.15, x, y, z + 0.05, "#fff0c0", r=0.02, g="glow"), K(0.14, 0.12, x, y + 0.24, z + 0.05, "ink", n=6), H(0.75, x, y + 0.1, z + 0.16), H(1.0, x, 0.02 - y * 0, z + 0.55, "#ffb866", b=0.6, flat=True)]


def door(x, w, h, col, glass=True, wreath=True):
    p = [B(w + 0.28, h + 0.18, 0.16, x, 0, 0.05, "ledge", r=0.02), B(w, h, 0.12, x, 0.04, 0.1, col, r=0.02), B(w + 0.5, 0.07, 0.55, x, 0, 0.35, "ledge", r=0.02), S(0.045, 0.045, 0.045, x + w * 0.36, 1.0, 0.2, "gold", n=8), B(0.04, 0.34, 0.04, x + w * 0.36, 0.9, 0.2, "gold")]
    if glass:
        p += [B(w * 0.62, h * 0.52, 0.04, x, h * 0.4, 0.16, "#ffe2a0", g="pane"), B(0.04, h * 0.52, 0.03, x, h * 0.4, 0.185, col), B(w * 0.6, 0.2, 0.04, x, 0.28, 0.16, col, r=0.02)]
    return p


def shopfront(x, w, h, col, trim, win, display, floor_z=0.5):
    """A window bay that stands out from the wall, with things on show inside it."""
    y = 0.62
    wh = h - 1.0
    p = [B(win, 0.62, floor_z, x, 0, floor_z / 2, col, r=0.02), B(win * 0.9, 0.36, 0.05, x, 0.13, floor_z, trim, r=0.01), B(win * 0.86, 0.28, 0.06, x, 0.17, floor_z, col, r=0.01), B(win + 0.08, 0.07, floor_z + 0.08, x, y - 0.03, floor_z / 2, "ledge"),
         B(win, wh, 0.05, x, y, 0.1, "#ffe0a2", g="pane"), B(win + 0.1, 0.16, floor_z + 0.06, x, y + wh, floor_z / 2, col)]
    for s in (-1, 1):
        p += [B(0.12, wh, 0.12, x + s * (win / 2 - 0.06), y, floor_z - 0.06, col), B(0.1, wh, 0.1, x + s * (win / 2 - 0.05), y, 0.12, col)]
    p += [B(win, 0.05, 0.05, x, y + wh * 0.78, floor_z - 0.05, col), H(win * 0.62, x, 0.03, floor_z + 0.7, "#ffb866", b=1.1, flat=True)]
    p += move(display, x, y + 0.04, 0.3)
    return p


def body(w, h, col, d=3.0, brick=True):
    return [B(w, h, d, 0, 0, -d / 2, col, g="brick" if brick else None)]


def cornice(w, y, col="ledge", n=None, out=0.3):
    n = n or int(w / 0.42)
    return [B(w + 0.12, 0.16, out, 0, y - 0.3, out / 2 - 0.02, col), B(w + 0.3, 0.14, out + 0.18, 0, y - 0.12, out / 2 + 0.03, col), B(0.14, 0.2, out * 0.8, -w / 2 + 0.2, y - 0.5, out * 0.4, col, rep=[n, (w - 0.4) / (n - 1), 0, 0]), B(w + 0.1, 0.35, 3.1, 0, y, -1.5, "roof")]


def quoins(w, h, col, y0=3.3):
    n = int((h - y0 - 0.4) / 0.5)
    return [B(0.36 if i % 2 else 0.52, 0.42, 0.1, s * (w / 2 - (0.18 if i % 2 else 0.26)), y0 + 0.1 + i * 0.5, 0.02, col) for i in range(n) for s in (-1, 1)]


def mannequin(x, dress, z=0.0, hat=None, long=True):
    p = [C(0.1, 0.03, x, 0, z, "gold", n=10), C(0.015, 0.35, x, 0, z, "gold", n=5), part("cone", [0.21 if long else 0.17, 0.62], [x, 0.22, z], dress, n=12), C(0.085, 0.3, x, 0.66, z, dress, top=0.12, n=10), C(0.03, 0.12, x, 0.94, z, "#ffe6d6", n=6), S(0.085, 0.1, 0.085, x, 1.02, z, "#ffe6d6", n=10), B(0.2, 0.05, 0.19, x, 0.7, z, "gold", r=0.02)]
    if hat:
        p += [C(0.17, 0.025, x, 1.16, z, hat, n=14), S(0.09, 0.06, 0.09, x, 1.15, z, hat, n=10)]
    return p


def cake(x, k=1.0, a="#ffd0e2", b="#ff8fb8", z=0.0):
    return [C(0.09 * k, 0.03, x, 0, z, "gold", n=10), C(0.02 * k, 0.2 * k, x, 0, z, "gold", n=6), C(0.24 * k, 0.03, x, 0.2 * k, z, "white", n=16), C(0.2 * k, 0.17 * k, x, 0.22 * k, z, a, n=16), C(0.13 * k, 0.14 * k, x, 0.38 * k, z, b, n=14), S(0.045 * k, 0.045 * k, 0.045 * k, x, 0.51 * k, z, "red", n=7)] + [S(0.03 * k, 0.03 * k, 0.03 * k, x + math.cos(t) * 0.18 * k, 0.37 * k, z + math.sin(t) * 0.18 * k, "white", n=5) for t in (0.4, 1.2, 2.0, 2.8)]


props, taps, lamps = [], [], []
def put(parts, x, w, d=1.1, z=FRONT, **k): props.append(prop(parts, at=(x, z), block=[w, d], shadow=False, **k))


# ---------- 1. mural house at the left end: painted wings to stand in front of ----------
X, W = -26.6, 6.4
wings = []
for s in (-1, 1):
    for i, (c, ln) in enumerate((("#ff8fb8", 0.78), ("#ffb35c", 0.86), ("#ffd95e", 0.88), ("#7fd6b8", 0.82), ("#6fbdf5", 0.7), ("#9a72e8", 0.54))):
        a = 62 - i * 25
        for k in range(3):
            q = 0.3 + k * 0.27 * ln
            wings.append(S(0.1 + 0.035 * k, 0.26, 0.025, s * (0.16 + math.cos(math.radians(a)) * q), 1.45 + math.sin(math.radians(a)) * q - 0.26, 0.06 + 0.008 * i, c if k else "#fff4f8", n=9, e=[0, 0, s * (a - 90)]))
mural = [B(5.6, 3.5, 0.06, 0, 0.35, 0.0, "#4b3a86"), B(5.6, 1.0, 0.07, 0, 0.35, 0.0, "#5d479e"), F("moon", 0.8, 0.8, 0.05, 2.1, 3.2, 0.04, "#ffe9a8")]
mural += [F("star", k, k, 0.04, x, y, 0.05, c) for x, y, k, c in ((-2.2, 3.3, 0.36, "yellow"), (-1.5, 2.9, 0.2, "white"), (1.3, 3.2, 0.24, "pink"), (-2.4, 2.1, 0.22, "mint"), (2.4, 2.2, 0.26, "white"), (0.1, 3.45, 0.2, "yellow"), (1.9, 1.6, 0.18, "sky"))]
mural += [q for x, h, c in ((-2.3, 0.9, "#ff8fb8"), (-1.75, 0.6, "#ffb35c"), (1.8, 0.7, "#7fd6b8"), (2.35, 1.0, "#ff8fb8")) for q in (B(0.05, h, 0.04, x, 0.35, 0.05, "#7fd6b8"), F("flower", 0.5, 0.5, 0.05, x, 0.35 + h, 0.07, c, n=1), S(0.08, 0.08, 0.04, x, 0.27 + h, 0.07, "yellow", n=8), S(0.14, 0.05, 0.03, x + 0.13, 0.5, 0.05, "#7fd6b8", n=6, e=[0, 0, 30]))]
p = body(W, 7.6, "#e5988f") + mural + wings + [B(5.8, 0.12, 0.2, 0, 3.86, 0.06, "ledge"), B(W, 0.3, 0.14, 0, 0, 0.03, "ledge")]
for x in (-2.0, 0, 2.0):
    p += window(x, 4.6, 1.0, 1.5, box="#4b3a86" if x == 0 else None, shut="#4b3a86" if x else None, seed=int(x) + 3)
p += cornice(W, 7.4) + quoins(W, 7.4, "#f7c9b8", 4.0) + [q for x in (-2.7, 2.7) for q in lantern(x, 2.9)]
put(p, X, W, 0.5)
taps.append({"id": "wings", "label": "Strike a pose", "icon": "wings", "at": [X, 0, -2.3], "box": [2.6, 2.6, 0.3], "stand": [X, -1.95], "face": 0, "act": "wings"})

# ---------- 2. home: her apartment building ----------
X, W = -19.2, 8.4
p = body(W, 8.9, "#c98a6e") + quoins(W, 8.9, "#f3eadb") + cornice(W, 8.9)
p += [B(W, 0.5, 0.12, 0, 0, 0.03, "#8f5442"), B(W, 0.16, 0.2, 0, 3.12, 0.08, "ledge"), B(W, 0.1, 0.14, 0, 5.95, 0.05, "ledge")]
p += door(0, 1.15, 2.2, "#4f8f6c") + [F("half", 1.5, 1.5, 0.12, 0, 2.42, 0.07, "ledge", n=8), F("half", 1.2, 1.2, 0.1, 0, 2.42, 0.1, "#ffe2a0", n=8, g="pane")]
p += [B(2.3, 0.12, 1.25, 0, 3.0, 0.68, "#4f8f6c", r=0.05), B(2.34, 0.26, 0.05, 0, 2.86, 1.3, "#fbf3e4", r=0.02)] + [C(0.035, 2.95, s * 1.05, 0, 1.2, "gold", n=6) for s in (-1, 1)]
p += [B(1.5, 0.02, 1.5, 0, 0.0, 0.95, "#c9a162")]
p += [q for s in (-1, 1) for q in lantern(s * 1.05, 1.75)]
for s in (-1, 1):
    p += [C(0.2, 0.42, s * 1.02 * 1.32, 0, 0.55, "#fff4f8", top=0.27, n=12), S(0.3, 0.3, 0.3, s * 1.35, 0.36, 0.55, "hedge", n=11, g="sway"), S(0.22, 0.22, 0.22, s * 1.35, 0.84, 0.55, "hedge", n=10, g="sway")] + [S(0.06, 0.055, 0.05, s * 1.35 + dx, 0.55 + dy, 0.81, "blossom", n=6, g="sway") for dx, dy in ((-0.14, 0.1), (0.1, 0), (0, 0.46), (0.12, 0.34))]
    p += window(s * 2.85, 0.95, 1.5, 1.6, box="#4f8f6c", seed=1 + s)
for s in (-1, 1):
    p += window(s * 2.85, 3.65, 1.25, 1.75, shut="#5d6b5c", box="#fff4f8", seed=s + 1)
    p += window(s * 2.85, 6.4, 1.25, 1.6, arch=False, shut="#5d6b5c", seed=s + 2)
p += window(0, 3.45, 1.5, 2.05, trim="ledge", seed=2) + balcony(0, 3.35, 2.6) + window(0, 6.3, 1.5, 1.7, box="#4f8f6c", seed=2)
# roof: water tower, chimney, garden
p += [C(0.05, 1.1, -2.6 + dx, 9.1, -1.4 + dz, "ink", n=5) for dx in (-0.45, 0.45) for dz in (-0.4, 0.4)] + [C(0.7, 1.15, -2.6, 10.1, -1.4, "#c08a5a", n=16), K(0.82, 0.65, -2.6, 11.2, -1.4, "roof", n=16), C(0.72, 0.06, -2.6, 10.4, -1.4, "#8a5a3e", n=16), C(0.72, 0.06, -2.6, 10.9, -1.4, "#8a5a3e", n=16)]
p += [B(0.7, 1.0, 0.7, 2.9, 9.1, -1.6, "#a8654e", g="brick"), B(0.85, 0.14, 0.85, 2.9, 10.0, -1.6, "ledge"), S(0.45, 0.35, 0.4, 0.3, 9.1, -0.8, "hedge", n=10, g="sway"), S(0.35, 0.3, 0.3, 0.95, 9.1, -0.7, "tree", n=10, g="sway")]
put(p, X, W, 1.5)
taps.append({"id": "home", "label": "Go home", "icon": "home", "at": [X, 0, FRONT + 0.15], "box": [1.4, 2.5, 0.4], "stand": [X, -1.2], "act": "go:home.door"})
lamps.append({"at": [X, 2.4, -1.2], "col": "#ffb8d0", "r": 4})

# ---------- 3. boutique ----------
X, W = -11.6, 6.8
C1, C2 = "#35285c", "#ff8fb8"
p = body(W, 6.3, "#ffc3d3") + [B(W - 0.1, 3.15, 0.2, 0, 0, 0.0, C1, r=0.02), B(W, 0.16, 0.34, 0, 3.12, 0.1, "ledge")]
p += shopfront(-1.35, W, 3.0, C1, "gold", 3.3, move(mannequin(0, "#ff5a92", hat="#fff4f8"), -1.05, 0, 0, 1.3) + move(mannequin(0, "#7fd6c8", long=False), 1.05, 0, 0, 1.3) + [C(0.2, 0.3, -0.38, 0, 0.02, "#fff0dc", n=14), F("bow", 0.24, 0.16, 0.05, -0.38, 0.4, 0.02, "#ff5a92"), B(0.26, 0.2, 0.1, 0.42, 0, 0.04, "#ffc94d", r=0.02), O(0.08, 0.014, 0.42, 0.22, 0.04, "#d99a2a", n=12)])
p += door(1.75, 1.05, 2.15, "#ff5a92") + awning(-1.35, 3.0, 3.5, C2, "white", 1.0) + awning(1.75, 3.0, 1.6, C2, "white", 0.8)
p += move(disc("#fff4f8", "gold", 1.05), 1.75, 3.75, 0.3) + move(pic_dress(), 1.75, 3.72, 0.34, 0.8)
p += window(-2.2, 3.95, 1.0, 1.35, trim="ledge", seed=1, box=C1) + window(-0.4, 3.95, 1.0, 1.35, seed=4, box=C1) + quoins(W, 6.2, "#ffe0e8", 3.3) + cornice(W, 6.2)
# rooftop sign: a glowing high heel
heel = [T(0.05, [[-0.95, 0.75, 0], [-0.98, 0.35, 0], [-0.9, 0, 0]], "#ff4f9a", g="neon"), T(0.05, [[-0.95, 0.75, 0], [-0.6, 0.62, 0], [-0.1, 0.22, 0], [0.45, 0.08, 0], [0.95, 0.06, 0], [1.02, 0.18, 0], [0.75, 0.32, 0], [0.4, 0.34, 0]], "#ff4f9a", g="neon", n=4), T(0.05, [[-0.95, 0.75, 0], [-0.7, 0.98, 0], [-0.42, 0.78, 0], [0.0, 0.48, 0], [0.4, 0.34, 0]], "#ff4f9a", g="neon", n=4), F("bow", 0.42, 0.3, 0.08, 0.42, 0.42, 0.05, "#ffd95e", g="neon")]
p += move(heel, -0.2, 6.95, -0.3, 1.15) + [H(1.7, -0.2, 7.5, -0.2, "#c22a6e")] + [B(0.05, 0.75, 0.05, x, 6.3, -0.4, "ink") for x in (-1.2, 0, 0.9)] + [B(2.6, 0.06, 0.06, -0.15, 6.85, -0.4, "ink")]
put(p, X, W, 1.4)
taps.append({"id": "boutique", "label": "Boutique", "icon": "dress", "at": [X + 1.75, 0, FRONT + 0.15], "box": [1.2, 2.3, 0.35], "stand": [X + 1.75, -1.25], "act": "go:boutique"})
lamps.append({"at": [X, 2.0, -1.2], "col": "#ffb8d0", "r": 3.6})

# ---------- 4. café ----------
X, W = -4.6, 7.2
C1 = "#1f7a6d"
p = body(W, 5.9, "#fff0dc", brick=False) + [B(W - 0.1, 3.15, 0.2, 0, 0, 0.0, C1, r=0.02), B(W, 0.16, 0.34, 0, 3.12, 0.1, "ledge")]
p += shopfront(1.5, W, 3.0, C1, "#ff9d4d", 3.4, cake(-1.15, 1.2) + cake(-0.35, 0.95, "#d6f5b8", "#fff0dc") + cake(0.4, 1.25, "#8a5240", "#ffe08a") + [C(0.13, 0.5, 1.15, 0, 0, "#c9e8ff", n=12, g=None), S(0.14, 0.1, 0.14, 1.15, 0.45, 0, "gold", n=10)] + [S(0.055, 0.05, 0.055, 1.08 + (i % 2) * 0.12, 0.05 + i * 0.07, 0.08, ("pink", "yellow", "mint", "lilac")[i % 4], n=6) for i in range(5)])
p += door(-1.85, 1.05, 2.15, "#ff9d4d") + awning(1.5, 3.05, 3.7, "#ff7f6e", "#fff6ea", 1.15) + awning(-1.85, 3.05, 1.7, "#ff7f6e", "#fff6ea", 0.8)
p += [B(0.7, 0.95, 0.06, -3.05, 0.95, 0.12, "#5a3a4a", r=0.02), F("heart", 0.26, 0.24, 0.03, -3.05, 1.62, 0.16, "#ffd0e2"), C(0.1, 0.18, -3.1, 1.12, 0.15, "white", top=0.13, n=10, sc=[1, 1, 0.3])]
for i, x in enumerate((-2.4, -0.8, 0.8, 2.4)):
    p += window(x, 3.85, 0.95, 1.25, shut="#7fcdb8", box="#ff9d4d" if i in (1, 3) else None, seed=i)
p += cornice(W, 5.8) + move(disc("#ff7f6e", "#fff6ea", 1.15), -1.85, 3.72, 0.32) + move(pic_cup(), -1.88, 3.68, 0.38, 0.95)
# roof terrace: parasol, plants, bulbs, big glowing cup
p += [B(0.03, 0.7, 0.03, -3.4, 6.1, 0.05, "ink", rep=[30, 0.235, 0, 0]), B(6.9, 0.05, 0.05, 0, 6.8, 0.05, "ink")]
p += [q for x in (-2.7, -1.9, 2.6) for q in (B(0.6, 0.3, 0.4, x, 6.1, -0.4, "#ff9d4d", r=0.02), S(0.32, 0.4, 0.3, x, 6.35, -0.4, "tree", n=10, g="sway"), S(0.2, 0.22, 0.2, x + 0.25, 6.3, -0.25, "tree2", n=8, g="sway"))]
p += [C(0.03, 2.0, 0.4, 6.1, -1.0, "white", n=6), part("cone", [1.35, 0.55], [0.4, 7.7, -1.0], "#ff7f6e", n=10), C(1.35, 0.05, 0.4, 7.66, -1.0, "#fff6ea", n=10), C(0.5, 0.05, 0.4, 6.75, -1.0, "white", n=14)]
p += bulbs((-3.5, 8.3, -0.2), (0.4, 8.3, -0.2), 0.5, 10) + bulbs((0.4, 8.3, -0.2), (3.5, 8.3, -0.2), 0.45, 8) + [C(0.03, 2.3, x, 6.0, -0.2, "ink", n=5) for x in (-3.5, 3.5)] + [C(0.03, 0.8, 0.4, 7.7, -0.2, "ink", n=5)]
put(p, X, W, 1.5)
taps.append({"id": "cafe", "label": "Café", "icon": "latte", "at": [X - 1.85, 0, FRONT + 0.15], "box": [1.2, 2.3, 0.35], "stand": [X - 1.85, -1.25], "act": "go:cafe"})
lamps.append({"at": [X, 2.2, -1.0], "col": "#ffc98a", "r": 4})
props += [prop(use="cafe-table", at=(-1.95, -0.75), col=["#fff6ea", "#1f7a6d"]), prop(use="cafe-chair", at=(-2.62, -0.8), ry=70, col=["#ff7f6e", "#1f7a6d"]), prop(use="cafe-chair", at=(-1.28, -0.8), ry=-70, col=["#ff7f6e", "#1f7a6d"]),
          prop([*move(pic_cup("#ffd0e2", "#8a5240", "white"), 0, 0.14, 0, 0.26), *cake(0.0, 0.01)][:-1], at=(-1.8, 0.72, -0.68), block=False, shadow=False),
          prop([C(0.05, 0.13, 0, 0, 0, "#9fd8ff", n=8), S(0.07, 0.07, 0.07, 0, 0.13, 0, "hedge", n=7), S(0.05, 0.05, 0.05, 0.02, 0.22, 0, "hot", n=7), S(0.04, 0.04, 0.04, -0.05, 0.2, 0.02, "yellow", n=7)], at=(-2.05, 0.745, -0.85), block=False, shadow=False)]
props.append(prop(use="parasol", at=(-1.95, -1.25), col=["#ff7f6e", "#fff6ea"], season=["spring", "summer", "autumn"]))
taps.append({"id": "table", "label": "Sit down", "icon": "seat", "at": [-1.95, 0, -0.75], "box": [1.8, 1.0, 0.8], "stand": [-2.6, 0.1], "act": "cafe-seat"})

# ---------- 5. thin townhouse with the florist's: a window full of buckets, and a green door beside it ----------
X, W = 0.9, 3.8
p = body(W, 8.3, "#d8705f") + [B(W - 0.1, 3.0, 0.18, 0, 0, 0.0, "#fff0dc", r=0.02), B(W, 0.16, 0.3, 0, 3.0, 0.08, "ledge")]
def bucket(x, h, c, k=0, z=0.0, y=0.0):
    """A tin bucket with a bunch in it."""
    return [C(0.12, h, x, y, z, ("#9fd8ff", "gold", "#fff4f8")[k % 3], top=0.15, n=10), S(0.2, 0.17, 0.15, x, y + h - 0.04, z, "leaf", n=8)] + [S(0.08, 0.075, 0.075, x + dx, y + h + 0.1 + dy, z + 0.08, c, n=7) for dx, dy in ((-0.13, 0.0), (0, 0.09), (0.12, 0.01))]
fl = [q for i, c in enumerate(("#ff8fb8", "#ffd95e", "#cdb1ff", "#fff4f8")) for q in bucket(-0.72 + i * 0.48, 0.34 + 0.16 * (i % 2), c, i)]
p += shopfront(-0.78, 2.1, 2.85, "#2f5d50", "gold", 2.05, fl) + door(1.05, 1.0, 2.2, "#2f5d50") + awning(0, 2.95, 3.6, "#2f5d50", "#fff0dc", 0.95) + move(pic_flower(), 0, 3.62, 0.22, 0.8)
# outside: two steps of buckets under the window, and a garland of leaves around the door
p += [B(1.9, 0.2, 0.3, -0.85, 0, 0.72, "#c08a5a"), *bucket(-1.5, 0.24, "#ff7f6e", 0, 0.74, 0.2), *bucket(-1.05, 0.24, "#fff4f8", 1, 0.74, 0.2), *bucket(-0.6, 0.24, "#ff5a92", 2, 0.74, 0.2), *bucket(-0.15, 0.24, "#ffd95e", 0, 0.74, 0.2)]
p += [S(0.13, 0.12, 0.09, 1.05 + math.cos(t) * 0.68, 1.75 + math.sin(t) * 0.68, 0.2, ("hedge", "tree2")[i % 2], n=7, g="sway") for i in range(10) for t in (i / 9 * math.pi,)] + [S(0.07, 0.065, 0.05, 1.05 + math.cos(t) * 0.68, 1.8 + math.sin(t) * 0.68, 0.29, ("blossom", "white", "hot")[i % 3], n=6, g="sway") for i in range(8) for t in ((i + 0.6) / 8.2 * math.pi,)]
for y in (4.35, 6.45):
    p += window(-0.85, y, 0.9, 1.35, seed=int(y), shut=None, box="#2f5d50") + window(0.85, y, 0.9, 1.35, seed=int(y) + 1, box="#2f5d50" if y < 5 else None)
p += quoins(W, 8.2, "#efa08c", 3.1) + cornice(W, 8.2) + [F("tri", 2.4, 1.0, 0.3, 0, 8.95, 0.0, "roof", e=[0, 0, 180]), C(0.3, 0.1, 0, 8.7, 0.12, "ledge", n=18, e=[90, 0, 0])]
put(p, X, W, 1.4)
taps.append({"id": "florist", "label": "Flower shop", "icon": "bouquet", "at": [1.95, 0, -2.25], "box": [1.1, 2.3, 0.3], "act": "go:florist"})

# ---------- side street with the skyline at its end ----------
SX = 5.75
side = []
for s, c in ((-1, "#f3b9a2"), (1, "#8fb8ea")):
    for i in range(4):
        z = -8.2 - i * 4.4
        h = 6.5 + ((i * 3 + (s > 0)) % 4) * 1.1
        col = ("#f3b9a2", "#a893e0", "#f6d98f", "#8fcdbb", "#e5988f", "#9fb8ee", "#f7c9d8", "#d8a9e8")[i + (4 if s > 0 else 0)]
        x = s * 5.2
        side += [B(4.2, h, 4.2, x, 0, z, col), B(4.3, 0.25, 4.3, x, h, z, "roof"), B(0.1, 0.9, 0.9, s * 3.08, 0.8, z, "#ffe0a2", g="pane"), B(0.5, 0.05, 1.8, s * 2.95, 2.0, z, ("#ff8fb8", "#ffc94d", "#7fd6b8", "#ff7f6e")[(i + (s > 0)) % 4], e=[0, 0, -s * 24])]
        for y in range(3, int(h) - 1, 2):
            side += [B(0.08, 1.1, 0.8, s * 3.08, y + 0.2, z - 1.0, TINTS[(i + y) % 7], g="pane", rep=[2, 0, 0, 1.9]), B(0.2, 0.08, 1.0, s * 3.05, y + 0.1, z - 1.0, "ledge", rep=[2, 0, 0, 1.9])]
props.append(prop(side, at=(SX, 0), block=False, shadow=False))
# the clock tower everyone can see from the corner
tower = [B(4.4, 8, 3, 0, 0, 0, "#f2b8d4"), B(4.7, 0.3, 3.3, 0, 8, 0, "ledge"), B(2.6, 5, 2.4, 0, 8.2, 0, "#f2b8d4"), B(2.9, 0.3, 2.7, 0, 13.0, 0, "ledge"), part("cone", [2.0, 3.6], [0, 13.2, 0], "roof", n=4, e=[0, 45, 0]), S(0.18, 0.18, 0.18, 0, 16.7, 0, "gold", n=8),
         C(0.95, 0.1, 0, 11.2, 1.24, "ink", n=24, e=[90, 0, 0]), C(0.82, 0.12, 0, 11.2, 1.26, "#fff6d6", n=24, e=[90, 0, 0], g="glow"), B(0.08, 0.55, 0.05, 0, 11.25, 1.36, "ink"), B(0.4, 0.08, 0.05, 0.2, 11.21, 1.36, "ink"),
         F("arch", 1.5, 2.8, 0.1, 0, 1.4, 1.55, "#8a5a8f", n=6)] + [F("arch", 0.7, 1.6, 0.1, x, y, 1.55, "#ffdf9a", g="pane", n=5) for y in (4.4, 6.6) for x in (-1.4, 0, 1.4)]
props.append(prop(tower, at=(SX, -29), block=False, shadow=False))
props.append(prop(use="tree-round", many=[[SX - 2.35, -5.0, 0, 0.8], [SX + 2.35, -7.2, 60, 0.85], [SX - 2.35, -11.5, 120, 0.85], [SX + 2.35, -14.0, 0, 0.9], [SX - 2.35, -19.0, 0, 0.9]], block=False))
props.append(prop(use="lamp-post", many=[[SX + 2.3, -4.2, 90, 0.95], [SX - 2.3, -8.4, 90, 0.95], [SX + 2.3, -11.0, 90, 0.95], [SX - 2.3, -15.5, 90, 0.95]], block=False, col=["#4b3a86"]))
props.append(prop(use="car-round", at=(SX + 1.35, -9.4), ry=90, col=["#ff8f7a", "#fff0dc"], block=False)); props.append(prop(use="car-van", at=(SX - 1.35, -13.6), ry=-90, col=["#7fcdb8", "#fff4f8"], block=False))
props.append(prop([q for z, y, n in ((-3.2, 5.2, 12), (-7.6, 5.4, 12), (-12.2, 5.6, 10)) for q in bulbs((-3.1, y, z), (3.1, y, z), 0.75, n, size=0.065)], at=(SX, 0), block=False, shadow=False))
props.append(prop([F("tri", 0.34, 0.42, 0.02, -2.9 + i * 0.4, 4.42 - 0.6 * (1 - ((i - 7) / 7) ** 2), 0, ("pink", "yellow", "mint", "lilac", "orange")[i % 5], n=1, g="sway") for i in range(15)], at=(SX, 0, -5.4), block=False, shadow=False, season=["spring", "summer"]))

# ---------- 6. salon ----------
X, W = 12.1, 6.6
C1 = "#8f2f6b"
p = body(W, 8.0, "#f9d789") + [B(W - 0.1, 3.15, 0.2, 0, 0, 0.0, C1, r=0.02), B(W, 0.16, 0.34, 0, 3.12, 0.1, "ledge")]
bust = lambda x, c, c2: [C(0.09, 0.06, x, 0, 0, "gold", n=10), C(0.04, 0.16, x, 0.03, 0, "#ffe6d6", n=8), S(0.13, 0.16, 0.13, x, 0.16, 0.02, "#ffe6d6", n=12), S(0.18, 0.2, 0.17, x, 0.18, -0.05, c, n=12), S(0.09, 0.2, 0.08, x - 0.15, -0.0 + 0.04, 0, c, n=9), S(0.09, 0.2, 0.08, x + 0.15, 0.04, 0, c, n=9), F("bow", 0.18, 0.13, 0.04, x + 0.1, 0.5, 0.08, c2)]
show = bust(-1.0, "#ff8fb8", "yellow") + bust(0.0, "#8a4ad0", "white") + bust(1.0, "#ffb35c", "hot") + [q for x in (-0.55, 0.5) for q in (C(0.06, 0.24, x, 0, 0.08, ("#7fd6b8", "#ff5a92")[x > 0], n=10), C(0.03, 0.08, x, 0.24, 0.08, "gold", n=8), C(0.05, 0.18, x + 0.14, 0, 0.1, "white", n=10))]
p += shopfront(1.35, W, 3.0, C1, "gold", 3.2, show) + door(-1.75, 1.05, 2.15, "#ffc94d") + awning(1.35, 3.0, 3.4, "#e0559b", "#ffe9f2", 1.0) + awning(-1.75, 3.0, 1.6, "#e0559b", "#ffe9f2", 0.8)
p += move(disc(C1, "gold", 1.05), -1.75, 3.75, 0.3) + move(pic_scissors(), -1.75, 3.76, 0.36, 0.95)
for i, x in enumerate((-2.0, 0.0, 2.0)):
    p += window(x, 4.35 if i else 4.55, 1.05, 1.35, arch=False, box=C1 if i else None, seed=i)
p += [B(W, 0.12, 0.16, 0, 5.95, 0.06, "ledge")]
for i, x in enumerate((-2.0, 0.0, 2.0)):
    p += window(x, 6.3, 0.95, 0.85, seed=i + 1)
p += quoins(W, 7.9, "#fff0c0", 3.3) + cornice(W, 7.9)
lips = [T(0.05, [[-0.8, 0, 0], [-0.35, 0.36, 0], [-0.12, 0.38, 0], [0, 0.27, 0], [0.12, 0.38, 0], [0.35, 0.36, 0], [0.8, 0, 0], [0.4, -0.34, 0], [0, -0.44, 0], [-0.4, -0.34, 0]], "#ff3f7f", closed=True, n=3, g="neon"), T(0.04, [[-0.7, 0.0, 0], [-0.3, 0.06, 0], [0, 0.0, 0], [0.3, 0.06, 0], [0.7, 0.0, 0]], "#ff8fb8", n=3, g="neon")]
p += move(lips, 0.4, 9.0, -0.3, 1.2) + [H(1.8, 0.4, 9.0, -0.2, "#c22a5e")] + [B(0.05, 0.6, 0.05, 0.4 + x, 8.2, -0.4, "ink") for x in (-0.6, 0.6)]
put(p, X, W, 1.4)
taps.append({"id": "salon", "label": "Salon", "icon": "scissors", "at": [X - 1.75, 0, FRONT + 0.15], "box": [1.2, 2.3, 0.35], "stand": [X - 1.75, -1.25], "act": "go:salon"})
lamps.append({"at": [X, 2.0, -1.2], "col": "#ffb0d8", "r": 3.8})

# ---------- 7. pet shop ----------
X, W = 18.8, 6.8
C1 = "#2d5fa8"
p = body(W, 6.0, "#9ccfe8") + [B(W - 0.1, 3.15, 0.2, 0, 0, 0.0, C1, r=0.02), B(W, 0.16, 0.34, 0, 3.12, 0.1, "ledge")]
toys = [C(0.38, 0.16, -1.0, 0, 0, "#ff9d4d", n=18), C(0.32, 0.14, -1.0, 0.04, 0, "#fff0dc", n=18), S(0.2, 0.1, 0.16, -1.02, 0.13, 0, "#8a5a44", n=12), S(0.11, 0.1, 0.1, -0.86, 0.17, 0.06, "#8a5a44", n=10), S(0.05, 0.08, 0.03, -0.93, 0.24, 0.05, "#5f3b30", n=6), S(0.05, 0.08, 0.03, -0.78, 0.24, 0.05, "#5f3b30", n=6),
        C(0.24, 0.03, 0.05, 0, 0, "#ffd95e", n=14), C(0.05, 0.7, 0.05, 0, 0, "#f0c491", n=8), C(0.22, 0.05, 0.05, 0.7, 0, "#ffd95e", n=14), S(0.15, 0.14, 0.13, 0.05, 0.74, 0, "#f5a65a", n=12), S(0.1, 0.1, 0.09, 0.05, 0.94, 0.05, "#f5a65a", n=10), K(0.04, 0.07, -0.01, 1.1, 0.05, "#f5a65a", n=4), K(0.04, 0.07, 0.11, 1.1, 0.05, "#f5a65a", n=4),
        B(0.7, 0.5, 0.3, 1.0, 0.06, 0, "#8fe0ff", r=0.02), B(0.74, 0.07, 0.34, 1.0, 0, 0, "ink", r=0.02), B(0.74, 0.07, 0.34, 1.0, 0.55, 0, "ink", r=0.02), S(0.08, 0.05, 0.03, 0.88, 0.25, 0.16, "#ff7f3e", n=8), K(0.05, 0.08, 0.77, 0.26, 0.16, "#ff7f3e", n=4, e=[0, 0, -90]), S(0.06, 0.04, 0.03, 1.16, 0.38, 0.16, "#ffd95e", n=8), S(0.05, 0.12, 0.03, 1.25, 0.06, 0.15, "leaf", n=6)]
p += shopfront(-1.35, W, 3.0, C1, "#ffc94d", 3.3, toys) + door(1.8, 1.05, 2.15, "#ff9d4d") + awning(-1.35, 3.0, 3.5, "#ff9d4d", "#fff6ea", 1.0) + awning(1.8, 3.0, 1.6, "#ff9d4d", "#fff6ea", 0.8)
p += [S(0.16, 0.16, 0.03, 1.8 + dx, y, 0.19, "#ffe9a8", n=8) for dx, y in ()] + move(disc("#ff9d4d", "#fff6ea", 1.05), 1.8, 3.75, 0.3) + move(pic_paw(), 1.8, 3.8, 0.34, 0.95)
for i, x in enumerate((-2.5, -0.9, 0.55)):
    p += window(x, 3.95, 0.9, 1.2, seed=i, box="#ff9d4d" if i == 1 else None, shut=None)
p += quoins(W, 5.9, "#c9e8f5", 3.3) + cornice(W, 5.9)
# roof: bird house, pigeon loft, big neon bone
bone = [T(0.045, [[-0.6, 0.14, 0], [-0.78, 0.34, 0], [-1.0, 0.2, 0], [-0.93, 0, 0], [-1.0, -0.2, 0], [-0.78, -0.34, 0], [-0.6, -0.14, 0], [0, -0.13, 0], [0.6, -0.14, 0], [0.78, -0.34, 0], [1.0, -0.2, 0], [0.93, 0, 0], [1.0, 0.2, 0], [0.78, 0.34, 0], [0.6, 0.14, 0], [0, 0.13, 0]], "#ffe27a", closed=True, n=3, g="neon")]
p += move(bone, -0.4, 7.0, -0.3, 1.25) + [H(1.8, -0.4, 7.0, -0.2, "#b87a1e"), B(0.05, 0.6, 0.05, -1.1, 6.2, -0.4, "ink"), B(0.05, 0.6, 0.05, 0.3, 6.2, -0.4, "ink")]
p += [B(0.7, 0.6, 0.6, 2.4, 6.2, -0.8, "#ff7f6e"), F("tri", 1.0, 0.5, 0.7, 2.4, 7.05, -0.8, "roof", e=[0, 0, 180]), C(0.13, 0.05, 2.4, 6.45, -0.5, "ink", n=12, e=[90, 0, 0])]
put(p, X, W, 1.4)
taps.append({"id": "petshop", "label": "Pet shop", "icon": "paw", "at": [X + 1.8, 0, FRONT + 0.15], "box": [1.2, 2.3, 0.35], "stand": [X + 1.8, -1.25], "act": "go:petshop"})
lamps.append({"at": [X, 2.0, -1.2], "col": "#ffd09a", "r": 3.8})

# ---------- 8. the bookshop: slim, tall and dark green, with a toy machine at its left, then the park gate ----------
X, W = 23.72, 3.0
G_, K_ = "#274a3f", "#8c2f3f"
p = body(W, 8.6, "#a8473f") + [B(W - 0.06, 3.1, 0.18, 0, 0, 0.0, G_, r=0.02), B(W, 0.14, 0.32, 0, 3.08, 0.1, "gold")]
def books(x, y, z, n, k=0, w=0.055):
    """A row of standing books, all spines."""
    return [B(w, 0.2 + 0.05 * ((i * 3 + k) % 4), 0.14, x + i * (w + 0.008), y, z, ("#c8433f", "#f0c14d", "#2f7a8c", "#fff0dc", "#7a4fa0", "#e98a5e", "#3f8f6c")[(i * 5 + k) % 7], r=0) for i in range(n)]
show = [B(1.5, 0.05, 0.3, 0, 0.62, -0.08, "#c08a5a"), *books(-0.66, 0.67, -0.1, 8), *books(0.2, 0.67, -0.1, 7, 3), *books(-0.62, 0.0, -0.12, 9, 2), B(0.3, 0.05, 0.22, 0.42, 0.0, 0.05, "#2f7a8c"), B(0.27, 0.05, 0.2, 0.44, 0.05, 0.05, "#f0c14d"), B(0.25, 0.05, 0.19, 0.4, 0.1, 0.05, "#c8433f"),
        # a sleepy gray cat on the stack
        S(0.17, 0.1, 0.12, 0.42, 0.15, 0.06, "#8f8aa0", n=10), S(0.085, 0.08, 0.08, 0.54, 0.23, 0.1, "#8f8aa0", n=9), K(0.03, 0.06, 0.5, 0.37, 0.1, "#6f6a84", n=4), K(0.03, 0.06, 0.58, 0.37, 0.1, "#6f6a84", n=4), T(0.025, [[0.26, 0.2, 0.1], [0.2, 0.1, 0.17], [0.27, 0.02, 0.2]], "#6f6a84")]
p += shopfront(-0.55, 1.75, 2.85, G_, "gold", 1.7, show) + door(0.87, 1.0, 2.2, K_) + [F("half", 1.2, 1.1, 0.1, 0.87, 2.36, 0.09, "gold"), F("half", 1.02, 0.94, 0.1, 0.87, 2.36, 0.12, "#ffe2a0", g="pane")] + awning(-0.55, 2.98, 1.86, G_, "#f4e2c0", 0.8)
# an open book as the sign, pages up, over the whole front
p += move([B(0.95, 0.72, 0.05, -0.48, 0, 0, K_, r=0.02, e=[0, 22, 0]), B(0.95, 0.72, 0.05, 0.48, 0, 0, K_, r=0.02, e=[0, -22, 0]), B(0.86, 0.66, 0.05, -0.45, 0.05, 0.05, "#fff6e4", r=0.02, e=[0, 22, 0]), B(0.86, 0.66, 0.05, 0.45, 0.05, 0.05, "#fff6e4", r=0.02, e=[0, -22, 0]), B(0.5, 0.03, 0.03, -0.45, 0.2, 0.09, "#d8c4a0", rep=[3, 0, 0.14, 0], e=[0, 22, 0]), F("star", 0.4, 0.4, 0.05, 0.45, 0.2, 0.1, "#f0b43e", e=[0, -22, 0])], 0, 3.42, 0.3)
p += window(-0.68, 4.75, 0.8, 1.35, seed=2, box=G_) + window(0.68, 4.75, 0.8, 1.35, seed=5, box=G_) + window(0, 6.65, 1.0, 1.1, arch=True, seed=4)
p += quoins(W, 8.4, "#d98a74", 4.4) + cornice(W, 8.5) + lantern(0.2, 1.95, 0.2) + [B(0.5, 0.1, 0.4, -0.95, 0, 0.75, "#c08a5a"), *books(-1.16, 0.1, 0.75, 7, 1)]
put(p, X, W, 1.2)
taps.append({"id": "bookshop", "label": "Book shop", "icon": "book", "at": [X + 0.87, 0, -2.25], "box": [1.1, 2.3, 0.3], "act": "go:bookshop"})
# These dice also lay the fallen leaves here and on the avenue; 76 throws belonged to an ivy wall that stood here once.
rr = random.Random(5)
for _ in range(76):
    rr.random()
gate = [q for s in (-1, 1) for q in (B(0.6, 2.7, 0.6, s * 1.7, 0, 0, "#cfa3d8", g="brick"), B(0.8, 0.16, 0.8, s * 1.7, 2.7, 0, "ledge"), S(0.26, 0.26, 0.26, s * 1.7, 2.84, 0, "#fff0c0", n=12, g="glow"), H(1.2, s * 1.7, 3.1, 0.2))]
gate += [O(1.72, 0.05, 0, 2.7, 0, "ink", n=22, arc=180), O(1.42, 0.04, 0, 2.7, 0, "ink", n=20, arc=180)] + [S(0.17, 0.16, 0.13, math.cos(t) * 1.57, 2.55 + math.sin(t) * 1.57, 0.02, ("tree", "tree2")[i % 2], n=8, g="sway") for i in range(13) for t in (i / 12 * math.pi,)] + [S(0.085, 0.08, 0.06, math.cos(t) * 1.57, 2.65 + math.sin(t) * 1.57, 0.14, ("blossom", "white", "hot")[i % 3], n=7, g="sway") for i in range(11) for t in ((i + 0.5) / 11 * math.pi,)]
gate += move(disc("#4fa878", "gold", 0.75), 0, 3.05, 0.05) + move([F("leaf", 0.4, 0.55, 0.06, 0, 0, 0, "#fff4f8", e=[0, 0, -20])], 0, 3.05, 0.1)
X = 27.2
props.append(prop(gate, at=(X, FRONT), block=False, shadow=False)); props.append(prop([B(0.1, 0.1, 0.1, 0, 0, 0, "ink")], many=[[X - 1.7, FRONT], [X + 1.7, FRONT]], block=[0.8, 0.8], shadow=False))
props.append(prop(use="hedge-long", many=[[X + 3.0, FRONT], [X + 5, FRONT], [X + 7, FRONT], [X + 9, FRONT]]))
props.append(prop(use="tree-round", many=[[24.2, -6, 0, 1.1], [30.6, -5.2, 70, 1.15], [25.0, -11, 130, 1.25], [31.2, -10.5, 20, 1.2], [35, -7, 0, 1.2], [28.9, -16, 0, 1.3], [23.2, -15.5, 0, 1.3], [34, -15, 90, 1.4]], block=False))
props.append(prop(use="tree-tall", many=[[26.4, -14, 0, 1.0], [32.8, -7.8, 0, 1.1], [22.4, -8, 0, 1.0], [37, -11, 0, 1.2]], block=False)); props.append(prop(use="tulip-bed", many=[[25.9, -4.6, 60], [28.9, -4.4, -60], [26.2, -7.4, 80], [29.2, -7.6, 0]], col=["hot", "#ffd95e", "white"], block=False, season=["spring", "summer"]))
props.append(prop(use="lamp-post", many=[[26.0, -8.8, 0, 0.9], [29.3, -12.0, 0, 0.9]], block=False, col=["#2f5d50"]))
taps.append({"id": "park", "label": "To the park", "icon": "park-tree", "at": [X, 0, FRONT], "box": [2.6, 3.2, 0.5], "stand": [X, -1.9], "act": "go:park.street"})

# ---------- the block beyond the tower and the grocery (town_food.py): only homes, with closed shutters, so nobody looks for a way in ----------
for x, w, h, c, c1 in ((-47.1, 6, 6.4, "#8fcdbb", "#35285c"), (-53.3, 6, 7.6, "#f0b8a8", "#6a4a8c")):
    p = body(w, h, c) + [B(w, 0.5, 0.12, 0, 0, 0.03, c1), B(w, 0.16, 0.2, 0, 3.12, 0.08, "ledge")] + cornice(w, h - 0.1) + quoins(w, h - 0.1, "#fff0dc", 0.6)
    for y in (0.95, 4):
        p += window(-w * 0.27, y, 1, 1.35, shut=c1, box=c1 if y > 1 else None, seed=int(y)) + window(w * 0.27, y, 1, 1.35, shut=c1, seed=int(y) + 1)
    put(p, x, w)

# ---------- skyline: three rows, paler with distance ----------
sky = random.Random(23)
SHADES = ("#f0a9b0", "#a9b8f0", "#f5cf9a", "#b9a3ea", "#8fc7d8", "#e8a0c4", "#9fd0bd", "#f2b896")
def block(w, h, c, kind):
    p = [B(w, h, w * 0.8, 0, 0, 0, c), B(w + 0.2, 0.3, w * 0.8 + 0.2, 0, h - 0.1, 0, "roof")]
    nx = max(2, int(w / 0.95)); ny = int((h - 3) / 1.15)
    for j in range(ny):
        y = 2.6 + j * 1.15
        if kind == 1:
            p.append(B(w * 0.86, 0.5, 0.06, 0, y, w * 0.4, TINTS[(j * 3 + int(w)) % 7], g="pane"))
        else:
            for i in range(nx):
                if sky.random() > 0.12:
                    p.append(B(0.48, 0.66, 0.06, (i + 0.5) / nx * w - w / 2, y, w * 0.4, TINTS[sky.randrange(7)], g="pane"))
    if kind == 0:
        p += [B(w * 0.6, 1.4, w * 0.5, 0, h, 0, c), B(w * 0.62, 0.2, w * 0.52, 0, h + 1.4, 0, "roof"), C(0.05, 1.8, 0, h + 1.5, 0, "ink", n=4), S(0.09, 0.09, 0.09, 0, h + 3.2, 0, "#ff6a7a", n=6, g="glow")]
    if kind == 1:
        p += [D(w * 0.34, w * 0.34, w * 0.34, 0, h + 0.15, 0, "#8fc7d8", n=16), C(0.04, 1.2, 0, h + w * 0.3, 0, "gold", n=4)]
    if kind == 2:
        p += [part("cone", [w * 0.62, 2.4], [0, h + 0.1, 0], "roof", n=4, e=[0, 45, 0]), C(0.04, 1.4, 0, h + 2.4, 0, "gold", n=4)]
    if kind == 3:
        p += [C(0.05, 0.8, x, h, 0, "ink", n=4) for x in (-0.4, 0.4)] + [C(0.55, 0.9, 0, h + 0.7, 0, "#b98a78", n=12), K(0.64, 0.5, 0, h + 1.6, 0, "roof", n=12)]
    return p
n = 0
for z, h0, h1, step in ((-10.5, 7.5, 10.5, 5.4), (-18, 11, 15, 5.8), (-27, 13.5, 20, 6.6)):
    x = -42 + (n % 2) * 2
    while x < 44:
        w = sky.uniform(3.6, 5.2)
        if not (SX - 5.5 - (z < -20) * 0 < x < SX + 5.5) and not (z > -20 and x > 21) and not (z < -20 and abs(x - SX) < 6.5):
            props.append(prop(block(w, sky.uniform(h0, h1), SHADES[n % 8], n % 4), at=(x, z), block=False, shadow=False))
        n += 1
        x += step

# ---------- along the kerb ----------
TREES = [-29.4, -23.0, -15.3, -8.3, 15.5, 22.1]
props.append(prop(use="tree-round", many=[[x, 2.15, (i * 73) % 360, 1.0 + 0.08 * (i % 2)] for i, x in enumerate(TREES)]))
props.append(prop([B(1.0, 0.04, 1.0, 0, 0, 0, "kerb"), B(0.86, 0.05, 0.86, 0, 0, 0, "soil")] + [S(0.12, 0.09, 0.12, x, 0.03, z, "hedge", n=7) for x in (-0.3, 0.3) for z in (-0.3, 0.3)] + [S(0.06, 0.05, 0.05, x, 0.15, z, c, n=6) for x, z, c in ((-0.3, -0.24, "blossom"), (0.32, -0.26, "white"), (-0.28, 0.35, "white"), (0.28, 0.36, "blossom"))], many=[[x, 2.15] for x in TREES], block=False, shadow=False))
props.append(prop(use="lamp-post", many=[[x, 2.3, 0] for x in (-28.7, -16, -11.8, -1.0, 11.8, 18.6, 25)], col=["#35285c"]))
props.append(prop(use="planter-box", many=[[-21.5, 2.25], [-13.4, 2.25], [-5.6, 2.25]], col=["#ff8fb8", "#ffd95e", "#cdb1ff"])); props.append(prop(use="planter-box", many=[[20.4, 2.25]], col=["#7fcdb8", "#ff8fb8", "#ffd95e"]))
props.append(prop(use="park-bench", many=[[-15.35, -1.75, 0]], col=["#f0c491", "#35285c"])); props.append(prop(use="park-bench", many=[[15.45, -1.75, 0]], col=["#ff9ec4", "#35285c"]))
taps += [{"id": "bench", "label": "Sit down", "icon": "seat", "at": [-15.35, 0, -1.75], "box": [1.7, 1.0, 0.6], "act": "sit", "seat": {"p": [-15.35, 0.48, -1.72]}}, {"id": "bench2", "label": "Sit down", "icon": "seat", "at": [15.45, 0, -1.75], "box": [1.7, 1.0, 0.6], "act": "sit", "seat": {"p": [15.45, 0.48, -1.72]}}]
props.append(prop(use="mailbox", at=(-17.0, 2.1), col=["#ff5fa8"], id="mailbox")); props.append(prop(use="bin", at=(-9.6, 2.2), col=["#7fcdb8", "#fff4f8"])); props.append(prop(use="bin", at=(17.0, 2.2), col=["#ff9ec4", "#fff4f8"]))
props.append(prop(use="bike", at=(-7.7, -1.35), ry=0, col=["#ff7f6e", "#8a5240"]))
props.append(prop(use="hydrant", at=(9.9, 2.2), col=["#ff5a5f", "#ffd95e"], id="hydrant"))
taps += [{"id": "mail", "label": "Mailbox", "icon": "letter", "at": [-17.0, 0, 2.1], "box": [0.7, 1.3, 0.6], "stand": [-17.0, 1.3], "act": "mail"}, {"id": "hydrant", "label": "Hydrant", "at": [9.9, 0, 2.2], "box": [0.6, 0.95, 0.6], "stand": [9.9, 1.2], "act": "hydrant"}]
# capsule machine (moving dome of balls is made by code)
props.append(prop([B(0.62, 0.75, 0.5, 0, 0, 0, "#ff5a92", r=0.06), B(0.42, 0.26, 0.04, 0, 0.14, 0.25, "#3b2350", r=0.02), C(0.09, 0.06, 0, 0.5, 0.26, "gold", n=12, e=[90, 0, 0]), B(0.03, 0.14, 0.03, 0, 0.46, 0.3, "white"), S(0.33, 0.31, 0.3, 0, 0.72, 0, "#d8f2ff", n=16, g="glass"), C(0.22, 0.07, 0, 1.3, 0, "#ff5a92", n=14), S(0.06, 0.06, 0.06, 0, 1.36, 0, "gold", n=8)]
    + [S(0.085, 0.085, 0.085, x, y, z, c, n=8) for x, y, z, c in ((-0.15, 0.78, 0.08, "yellow"), (0.02, 0.77, 0.14, "mint"), (0.17, 0.78, 0.06, "lilac"), (-0.08, 0.78, -0.1, "sky"), (0.1, 0.78, -0.1, "orange"), (-0.1, 0.93, 0.06, "hot"), (0.08, 0.93, 0.08, "yellow"), (0.0, 0.94, -0.08, "white"), (0.02, 1.08, 0.03, "mint"))], at=(21.85, -1.75), id="capsule", block=[0.65, 0.55]))
taps.append({"id": "capsule", "label": "Toy machine", "icon": "capsule", "at": [21.85, 0, -1.75], "box": [0.8, 1.5, 0.6], "act": "capsule"})
# taxi stand
props += [prop(use="car-taxi", at=(1.2, 4.0), id="taxi", block=[3, 1.4]), prop([C(0.05, 2.5, 0, 0, 0, "ink", n=8), C(0.36, 0.08, 0, 2.5, 0, "#ffc62e", n=20, e=[90, 0, 0]), C(0.3, 0.1, 0, 2.55, 0, "ink", n=20, e=[90, 0, 0]), B(0.34, 0.12, 0.13, 0, 2.48, 0, "#ffc62e", r=0.02), B(0.18, 0.1, 0.12, -0.01, 2.57, 0, "#ffc62e", r=0.02), C(0.16, 0.05, 0, 0, 0, "ink", n=10)], at=(2.9, 2.35), block=[0.3, 0.3])]
taps.append({"id": "taxi", "label": "Take a taxi", "icon": "taxi", "at": [1.2, 0, 4.0], "box": [3.0, 1.4, 1.4], "stand": [1.2, 2.4], "act": "sheet:map"})
# stairs down to the subway
props.append(prop(use="subway-entry", at=(13.7, 2.05), col=["#7a4fd0", "#fff4f8"]))
taps.append({"id": "subway", "label": "Subway", "icon": "s-train", "at": [13.4, 0, 2.05], "box": [1.2, 2.3, 2.8], "ry": -90, "stand": [12.15, 1.7], "face": 90, "act": "down"})
props.append(prop(use="car-open", at=(-12.6, 4.0), col=["#7fd6c8", "#fff4f8"], block=[3, 1.4], ry=180))
# secrets: a cat on the café wall and a dress that changes
taps += [{"id": "cat", "label": "Cat", "at": [-19.2 - 2.85, 0.6, -2.0], "box": [1.3, 0.8, 0.5], "stand": [-22.05, -1.1], "act": "cat"}, {"id": "dummy", "label": "Dresses", "at": [-12.95, 0.6, -2.0], "box": [3.0, 1.7, 0.5], "stand": [-12.95, -1.0], "act": "dummy"}, {"id": "birds", "label": "Pigeons", "at": [6.0, 0, 0.4], "box": [1.9, 0.5, 1.0], "stand": [6.0, 1.3], "act": "birds"}]

# ---------- the seasons ----------
W_, A_, S_, U_ = ["winter"], ["autumn"], ["spring"], ["summer"]
LIGHTS = ("#ff6a7a", "#ffd95e", "#7dffb8", "#6fc8ff", "#ff9be0")
runs = [(-30, -23.4), (-23.4, -15.1), (-15.1, -8.2), (-8.2, -1.0), (8.8, 15.4), (15.4, 22.1)]
for a, b in runs:
    n = 2
    for i in range(n):
        x0, x1 = a + (b - a) * i / n, a + (b - a) * (i + 1) / n
        g = bulbs((x0 - (a + b) / 2, 3.55, 0), (x1 - (a + b) / 2, 3.55, 0), 0.4, 9, LIGHTS, size=0.075, cord="leafd")
        g += [S(0.13, 0.1, 0.1, q[0], q[1] - 0.08, q[2] - 0.05, "#2f9468", n=6) for q in sag(x0 - (a + b) / 2, 3.55, 0, x1 - (a + b) / 2, 3.55, 0, 0.4, 14)]
        props.append(prop(g, at=((a + b) / 2, 0, -1.25), block=False, shadow=False, season=W_))
wreath = [O(0.26, 0.08, 0, 0, 0, "#2f9468", n=18), F("bow", 0.26, 0.2, 0.06, 0, -0.26, 0.06, "#ff4f5f")] + [S(0.035, 0.035, 0.03, math.cos(t) * 0.26, math.sin(t) * 0.26 - 0.035, 0.08, "#ff4f5f", n=5) for t in (0.5, 1.6, 2.7, 3.6, 5.8)]
for x in (-19.2, -9.85, -6.45, 10.35, 20.6, 1.95, 24.59):
    props.append(prop(wreath, at=(x, 1.62, -2.2), block=False, shadow=False, season=W_))
snow = [S(0.6, 0.2, 0.36, 0, -0.03, 0, "white", n=12), S(0.4, 0.15, 0.3, 0.5, -0.03, 0.06, "#f1f6ff", n=10), S(0.34, 0.13, 0.26, -0.5, -0.03, 0.03, "#f1f6ff", n=10)]
props.append(prop(snow, many=[[x, 2.55, 0, k] for x, k in ((-27.8, 1), (-24.4, 0.8), (-18.4, 1), (-14.4, 1.1), (-7, 0.9), (-3.4, 1), (12.6, 1), (16.2, 0.8), (19.6, 1.1), (23.4, 1))] + [[-23.4, -1.9, 0, 0.7], [-8.4, -2.0, 0, 0.6], [25.45, -1.8, 0, 0.6]], season=W_, block=False, shadow=False))
props.append(prop(use="tree-pine", many=[[-23.4, -1.8, 0, 0.62], [8.95, -1.7, 0, 0.62]], season=W_, block=[0.8, 0.8]))
props.append(prop([S(0.045, 0.05, 0.045, math.sin(i * 2.4) * (0.62 - i * 0.026), 0.5 + i * 0.095, math.cos(i * 2.4) * (0.62 - i * 0.026), LIGHTS[i % 5], n=6, g="glow") for i in range(20)] + [F("star", 0.34, 0.34, 0.08, 0, 2.55, 0, "#ffd95e", g="glow"), H(0.9, 0, 1.4, 0.7, "#c98a4e")], many=[[-23.4, -1.8], [8.95, -1.7]], block=False, shadow=False, season=W_))
leaves = [S(rr.uniform(0.05, 0.09), 0.015, 0.05, rr.uniform(-1.6, 1.6), 0.0, rr.uniform(-0.8, 0.8), ("#f0954a", "#dd6f4a", "#ffc94d", "#c9553f")[i % 4], n=5, e=[0, rr.uniform(0, 180), 0]) for i in range(26)]
props.append(prop(leaves, many=[[-26, 1.6], [-21.5, 0.8, 40], [-15.5, 1.8, 90], [-10, 1.2, 10], [-4.6, 1.7], [3, 1.5, 70], [8.6, 0.9], [14.3, 1.6, 30], [18.5, 0.6, 10], [23, 1.5, 60], [27, 0.4]], season=A_, block=False, shadow=False))
props.append(prop(use="pumpkin", many=[[-20.65, -1.0, 0, 1.0], [-20.3, -0.75, 50, 0.7], [-17.85, -1.0, 20, 1.05], [-8.0, -1.0, 0, 0.9], [-3.55, -1.05, 0, 0.9], [-3.2, -0.95, 0, 0.6], [1.05, -1.0, 0, 1.0], [0.55, -1.0, 40, 0.7], [9.2, -1.2, 0, 0.9], [23.95, -1.25, 0, 0.7], [25.45, -1.35, 0, 1.0]], col=["#f58a3c"], season=A_)); props.append(prop(use="pumpkin", many=[[-18.1, -0.75, 30, 0.7], [0.8, -0.75, 0, 0.6], [25.75, -1.05, 0, 0.6]], col=["#fff0dc"], season=A_))
props.append(prop(use="tulip-bed", many=[[x, 1.55 + 0.6, 0] for x in (-28, -24.6, -7.0, -3.4, 16.2, 23.4)], col=["#ff5a92", "#ffd95e", "#fff4f8"], season=S_, block=False))
petals = [S(rr.uniform(0.04, 0.07), 0.012, 0.04, rr.uniform(-1.7, 1.7), 0, rr.uniform(-0.9, 0.9), ("#ffb7d2", "#ff9cc2", "#ffe3ee")[i % 3], n=5) for i in range(24)]
props.append(prop(petals, many=[[x, 1.5, (i * 50) % 180] for i, x in enumerate(TREES)] + [[SX, 1.0]], season=S_, block=False, shadow=False))
# carts, one for each season, by the corner
CX = 3.6
topping = {
    "spring": [q for i in range(7) for x, c in ((-0.6 + i * 0.2, ("#ff5a92", "#ffd95e", "#fff4f8", "#cdb1ff", "#ff9d4d")[i % 5]),) for q in (C(0.07, 0.2, x, 1.06, 0.18, ("#9fd8ff", "gold")[i % 2], top=0.09, n=8), S(0.12, 0.12, 0.1, x, 1.24, 0.18, "leaf", n=7), S(0.075, 0.08, 0.07, x - 0.04, 1.36, 0.22, c, n=7), S(0.07, 0.07, 0.07, x + 0.05, 1.42, 0.18, c, n=7))] + move(pic_flower("#ff5a92"), 0, 2.72, 0, 0.75),
    "summer": move([K(0.2, 0.6, 0, -0.62, 0, "#f0b46a", n=12, e=[180, 0, 0]), S(0.27, 0.24, 0.25, 0, -0.1, 0, "#ff9ec4", n=14), S(0.22, 0.2, 0.2, 0, 0.24, 0, "#fff4dc", n=12), S(0.05, 0.05, 0.05, 0, 0.62, 0, "red", n=8)], 0, 2.75, 0, 1.0) + [q for i in range(5) for q in (C(0.11, 0.08, -0.52 + i * 0.26, 1.06, 0.18, "white", n=10), S(0.1, 0.07, 0.1, -0.52 + i * 0.26, 1.1, 0.18, ("#ff9ec4", "#9be8cc", "#fff0b8", "#cdb1ff", "#8a5a44")[i], n=9))],
    "autumn": move(pic_cup("#ff9d4d", "#8a4a2a", "#fff4dc"), 0, 2.75, 0, 0.9) + [q for i in range(4) for q in (O(0.09, 0.045, -0.5 + i * 0.3, 1.11, 0.2, ("#d99a62", "#ffb3cf", "#8a5240", "#d99a62")[i], n=12, e=[90, 0, 0]),)],
    "winter": move(pic_cup("#ff5a6a", "#7a4632", "#fff4f8"), 0, 2.75, 0, 0.9) + [q for i in range(4) for q in (C(0.07, 0.15, -0.5 + i * 0.32, 1.06, 0.2, ("#ff5a6a", "white", "#2f9468", "#ffd95e")[i], n=9), S(0.05, 0.035, 0.05, -0.5 + i * 0.32, 1.2, 0.2, "white", n=7))],
}
CART = {"spring": ("#7fcdb8", "#fff4f8", "flowers", "Flower stall"), "summer": ("#ff9ec4", "#fff4f8", "icecream", "Ice cream"), "autumn": ("#e88a5e", "#fff0dc", "donut", "Doughnuts"), "winter": ("#d8475a", "#fff4f8", "cocoa", "Hot cocoa")}
for s, (a, b, icon, name) in CART.items():
    props.append(prop(use="food-cart", at=(CX, -1.45), col=[a, b], season=[s])); props.append(prop(topping[s], at=(CX, 0, -1.45), block=False, shadow=False, season=[s]))
    taps.append({"id": "cart", "label": name, "icon": icon, "at": [CX, 0, -1.45], "box": [1.8, 2.6, 0.9], "stand": [CX, -0.45], "act": "cart", "season": [s]})
taps += [{"id": "snowman", "label": "Dress it up", "icon": "snowman", "at": [-24.3, 0, 0.9], "box": [1.0, 1.7, 0.9], "act": "snowman", "season": W_, "stand": [-23.3, 1.3]}, {"id": "leaves", "label": "Kick the leaves", "icon": "autumn", "at": [-24.2, 0, 0.8], "box": [1.8, 0.7, 1.4], "stand": [-24.2, 0.9], "act": "leaves", "season": A_},
         {"id": "pick", "label": "Pick a flower", "icon": "spring", "at": [-24.6, 0, 2.15], "box": [1.3, 0.6, 0.6], "stand": [-24.6, 1.45], "act": "pick", "season": S_}, {"id": "bubbles", "label": "Bubbles", "icon": "bubbles", "at": [-24.3, 0, 0.9], "box": [0.8, 1.2, 0.8], "stand": [-23.6, 1.3], "act": "bubbles", "season": U_}]

ground = [
    {"r": [-60, -40, 60, 40], "c": "grass"}, {"r": [-60, -34, 22, -2.2], "c": "#cbbfd2"}, {"r": [22, -34, 60, -2.4], "c": "grass"},
    {"pts": [[27.2, -1], [27.0, -5], [28.0, -9], [26.4, -14], [27.8, -22]], "w": 2.4, "c": "path"},
    {"r": [-60, -2.6, 60, 2.75], "c": "walk", "c2": "kerb", "pat": "tile"}, {"r": [SX - 2.95, -34, SX + 2.95, -2.4], "c": "walk", "c2": "kerb", "pat": "tile"},
    {"r": [-60, 2.72, 60, 3.0], "c": "ledge"}, {"r": [-60, 3.0, 60, 9.6], "c": "road"}, {"r": [SX - 2.1, -34, SX + 2.1, 3.1], "c": "road"},
    *[{"r": [x, 6.2, x + 1.5, 6.34], "c": "#fff0dc"} for x in [-39 + 3 * i for i in range(27)] if not SX - 3.5 < x < SX + 2],
    *[{"r": [SX - 1.95 + i * 0.66, 3.3, SX - 1.6 + i * 0.66, 9.3], "c": "#fffaf6"} for i in range(6)],
    *[{"r": [SX - 0.07, -7 - i * 3, SX + 0.07, -5.6 - i * 3], "c": "#fff0dc"} for i in range(7)],
    {"r": [-60, 9.6, 60, 9.9], "c": "ledge"}, {"r": [-60, 9.9, 60, 40], "c": "walk"},
]
PLACE = {"id": "street", "name": "Downtown", "icon": "street", "kind": "street", "road": 9.3, "area": [-29.2, -2.2, 29, 2.75],
         "view": {"tall": 8.2, "wide": 5, "pitch": 12, "y": 2.6, "portrait": {"tall": 10.6, "wide": 4.9, "pitch": 11, "y": 3.15}},
         "sky": {"haze": [6, 34, 0.5], "horizon": -34, "sun": [0.2, 0.36]},
         "arrive": {"start": {"at": [-6.7, 0.4]}, "home": {"at": [-19.2, -1.0]}, "cafe": {"at": [-6.45, -1.0]}, "boutique": {"at": [-9.85, -1.0]}, "salon": {"at": [10.35, -1.0]}, "petshop": {"at": [20.6, -1.0]}, "florist": {"at": [1.95, -1.0]}, "bookshop": {"at": [24.59, -1.0]}, "park": {"at": [27.2, -1.6]}, "subway": {"at": [12.15, 1.3]}},
         "ground": ground, "props": props, "taps": taps, "lamps": lamps + [{"at": [x, 2.6, 1.8], "r": 3.4} for x in (-28.7, -16, -11.8, -1.0, 11.8, 18.6, 25)] + [{"at": [SX, 4.2, -3.4], "r": 5}, {"at": [3.6, 1.7, -0.8], "r": 2.4}]}


def write(path):
    import town_food
    import town_hall
    import town_hospital
    import town_tower
    town_tower.add(PLACE)
    town_food.add_street(PLACE)
    town_hall.add(PLACE)
    town_hospital.add(PLACE)
    import campus
    campus.arch(PLACE)
    save(path, PLACE)
