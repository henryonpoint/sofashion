"""Four more rooms Downtown: the flower shop, the book shop, the sewing loft over the boutique and the show rooms over the furniture shop.
Run: python3 tools/more_city.py  (writes src/data/places/<id>.json)"""
import json, math, os, random, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from townkit import *

GOLD = "gold"
FOLDER = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "src", "data", "places")
NIGHT = "#2f3a78"  # seen through a window from inside: a deep evening sky (panes take this color at night)
ALL = ["spring", "summer", "autumn", "winter"]


def room():
    props, taps = [], []
    def add(parts, at=(0, 0), **k):
        k.setdefault("shadow", "block" in k and k["block"] is not False)
        k.setdefault("block", False)
        props.append(prop(parts, at=at, **k))
    return props, taps, add


def way(x, z, act, label, icon, c, trim, face=0, w=1.1, pic=()):
    """A door with a lit window, a mat and a frame. x is the middle, z the wall."""
    return ([B(w + 0.26, 2.36, 0.1, x, 0, z, trim), B(w, 2.2, 0.12, x, 0, z + 0.03, c), B(w * 0.68, 1.15, 0.04, x, 0.84, z + 0.09, "#ffe2a0", g="pane"), B(0.045, 1.15, 0.05, x, 0.84, z + 0.1, c), B(w * 0.8, 0.06, 0.05, x, 0.8, z + 0.1, GOLD), B(w * 0.64, 0.42, 0.03, x, 0.22, z + 0.1, trim), S(0.045, 0.045, 0.045, x - w * 0.4, 1.0, z + 0.14, GOLD, n=8), B(w, 0.014, 0.66, x, 0, z + 0.55, c), B(w - 0.14, 0.018, 0.52, x, 0, z + 0.55, trim)] + move(list(pic), x, 2.62, z + 0.08),
            {"id": "out", "label": label, "icon": icon, "at": [x, 0, z + 0.1], "box": [w + 0.1, 2.3, 0.4], "stand": [x, z + 0.75], "act": act})


# ---------------------------------------------------------------- florist
def bunch(x, y, z, c, k=1.0, kind=0, n=5, leaf="leaf"):
    """A bucketful: leaves, then blooms of one color."""
    p = [S(0.17 * k, 0.15 * k, 0.15 * k, x, y - 0.02 * k, z, leaf, n=8, g="sway")]
    for i in range(n):
        a = i * 2.4; q = 0.055 * math.sqrt(i + 0.3) * k * 1.35
        X, Z_, Y = x + math.cos(a) * q, z + math.sin(a) * q * 0.9 + 0.02, y + (0.27 - 0.035 * i * 0.6) * k
        if kind == 0: p.append(S(0.066 * k, 0.06 * k, 0.066 * k, X, Y - 0.05 * k, Z_, c, n=7, g="sway"))
        elif kind == 1: p += [F("flower", 0.17 * k, 0.17 * k, 0.03, X, Y, Z_ + 0.03, c, n=1, e=[-38, 0, i * 40], g="sway"), S(0.03 * k, 0.03 * k, 0.03 * k, X, Y - 0.005, Z_ + 0.045, "#ffc62e" if c != "#ffc62e" else "#7a4a2a", n=6, g="sway")]
        elif kind == 2: p += [S(0.03 * k, 0.036 * k, 0.03 * k, X * 0.9 + x * 0.1, Y - 0.12 * k + j * 0.055 * k, Z_, c, n=5, g="sway") for j in range(4)]
        else: p += [K(0.05 * k, 0.12 * k, X, Y - 0.06 * k, Z_, c, n=6, g="sway"), S(0.05 * k, 0.05 * k, 0.05 * k, X, Y - 0.09 * k, Z_, c, n=7, g="sway")]
    return p


def pail(x, y, z, c, k=1.0): return [C(0.11 * k, 0.26 * k, x, y, z, c, top=0.145 * k, n=12), O(0.143 * k, 0.012 * k, x, y + 0.26 * k, z, "#dfe6ea", n=12, e=[90, 0, 0])]


def pot(x, y, z, k=1.0, c="#cf7f58"): return [C(0.1 * k, 0.17 * k, x, y, z, c, top=0.13 * k, n=11), C(0.145 * k, 0.05 * k, x, y + 0.15 * k, z, c, n=11), C(0.12 * k, 0.012, x, y + 0.195 * k, z, "soil", n=9)]


def florist():
    props, taps, add = room()
    W, D_, Z = 9.0, 6.4, -3.2
    SAGE, MINT, CR, BL, TE, WD = "#8fb59a", "#cfe6d2", "#fff6ea", "#f7b9c4", "#cf7f58", "#b98456"
    # the great arched window of an old glasshouse, with a garden behind it
    wx = -0.55; ww = 4.3
    win = [B(ww + 0.3, 2.15, 0.1, wx, 0.35, Z + 0.03, "#2f5d50"), F("half", ww + 0.3, 2.9, 0.1, wx, 2.5, Z + 0.03, "#2f5d50", n=14), B(ww, 1.95, 0.05, wx, 0.55, Z + 0.09, NIGHT, g="pane"), F("half", ww, 2.6, 0.05, wx, 2.5, Z + 0.09, NIGHT, g="pane", n=14)]
    for i, (x, h, c) in enumerate(((-1.75, 0.62, "tree"), (-1.0, 0.45, "hedge"), (-0.2, 0.55, "tree2"), (0.7, 0.42, "hedge"), (1.5, 0.66, "tree"))): win += [S(0.55, h, 0.06, wx + x, 0.5, Z + 0.13, c, n=10)]
    win += [B(0.045, 1.95, 0.05, wx + x, 0.55, Z + 0.17, "#2f5d50") for x in (-1.43, -0.72, 0.72, 1.43)] + [B(0.06, 3.2, 0.06, wx, 0.55, Z + 0.17, "#2f5d50"), B(ww, 0.06, 0.06, wx, 1.5, Z + 0.17, "#2f5d50"), B(ww, 0.08, 0.07, wx, 2.46, Z + 0.17, "#2f5d50"), B(ww + 0.5, 0.09, 0.3, wx, 0.36, Z + 0.16, CR)]
    win += [T(0.024, [[wx + math.cos(a) * 0.9, 2.5 + math.sin(a) * 0.54, Z + 0.17] for a in [math.pi * i / 10 for i in range(11)]], "#2f5d50", n=2)] + [T(0.022, [[wx + math.cos(a) * 0.9, 2.5 + math.sin(a) * 0.54, Z + 0.17], [wx + math.cos(a) * 2.12, 2.5 + math.sin(a) * 1.28, Z + 0.17]], "#2f5d50", n=1) for a in (0.62, 1.1, 2.04, 2.52)]
    add(win)
    # boards along the wall, and leaves climbing around the window
    add([B(W, 0.95, 0.04, 0, 0, Z + 0.02, MINT), B(W, 0.07, 0.09, 0, 0.95, Z + 0.04, CR), B(0.03, 0.95, 0.05, -4.4, 0, Z + 0.03, "#b7d6bf", rep=[30, 0.303, 0, 0])])
    vine = []
    for i in range(34):
        a = math.pi * i / 33; x = wx + math.cos(a) * (2.32 + 0.08 * math.sin(i * 3)); y = 2.5 + math.sin(a) * 1.46
        vine.append(S(0.15, 0.12, 0.08, x, y - 0.08, Z + 0.14, ("hedge", "tree2", "leafl")[i % 3], n=6, g="sway"))
    for s in (-1, 1): vine += [S(0.13, 0.12, 0.08, wx + s * (2.3 + 0.07 * math.sin(i * 2)), 2.35 - i * 0.2, Z + 0.14, ("hedge", "tree2")[i % 2], n=6, g="sway") for i in range(8 if s < 0 else 6)]
    add(vine)
    # three steps of buckets under the window
    step = [B(3.9, 0.3, 0.42, wx, 0, -1.72, WD), B(3.9, 0.62, 0.42, wx, 0, -2.14, "#a9754a"), B(3.9, 0.94, 0.42, wx, 0, -2.56, WD)] + [B(3.98, 0.045, 0.46, wx, y, z, "#d8a878") for y, z in ((0.29, -1.72), (0.61, -2.14), (0.93, -2.56))]
    row = lambda n, j: [wx - 1.68 + (i + 0.5 * (j % 2)) * 3.36 / (n - 0.5) for i in range(n)]
    for j, (y, z) in enumerate(((0.335, -1.72), (0.655, -2.14), (0.975, -2.56))):
        for i, x in enumerate(row(6, j)): step += pail(x, y, z, ("#e9f0f2", "#8fd0c0", "#f7b9c4", "#ffd98a")[(i * 3 + j) % 4])
    add(step)
    add([B(0.1, 0.05, 0.1, 0, 0, 0, WD)], at=(wx, -2.14), block=[4.0, 1.34], shadow=False)
    taps.append({"id": "buckets", "label": "Pick a flower", "icon": "flowers", "at": [wx, 0.2, -2.1], "box": [3.7, 1.35, 1.2], "stand": [wx + 0.5, -1.05], "face": 180, "act": "buckets"})
    # the cooler: glass doors and a cool light, set in a tiled niche on the left
    cx = -3.72
    cool = [B(1.62, 2.75, 0.12, cx, 0, Z + 0.04, "#4f8f86"), F("half", 1.62, 1.3, 0.12, cx, 2.75, Z + 0.04, "#4f8f86", n=9), B(1.4, 2.3, 0.62, cx, 0, Z + 0.4, "#2f5d50", r=0.03), B(1.24, 1.86, 0.05, cx, 0.3, Z + 0.7, "#e9fbff", g="glow"), B(1.44, 0.12, 0.7, cx, 2.26, Z + 0.4, GOLD), B(1.24, 0.03, 0.12, cx, 0.92, Z + 0.76, "#cfe3e6"), B(1.24, 0.03, 0.12, cx, 1.52, Z + 0.76, "#cfe3e6"), H(1.5, cx, 1.2, Z + 0.95, "#a9e6f0", b=0.5)]
    for y, cs in ((0.33, ("#ffffff", "#ffc0cf", "#e0344f")), (0.95, ("#ffc0cf", "#ffffff", "#ffd98a")), (1.55, ("#e0344f", "#d9b8ff", "#ffffff"))):
        for i, c in enumerate(cs): cool += [C(0.06, 0.16, cx - 0.4 + i * 0.4, y, Z + 0.79, ("#8fd0c0", "#ffffff", "#f7b9c4")[i], top=0.08, n=9), S(0.12, 0.06, 0.05, cx - 0.4 + i * 0.4, y + 0.14, Z + 0.79, "leafd", n=7)] + [S(0.058, 0.055, 0.045, cx - 0.4 + i * 0.4 + dx, y + 0.2 + dy, Z + 0.81, c, n=7) for dx, dy in ((-0.075, 0), (0.075, 0.01), (0, 0.07))]
    add(cool); add([B(0.05, 1.9, 0.05, 0, 0.28, 0, "#2f5d50"), *[B(0.05, 1.9, 0.05, s * 0.62, 0.28, 0, "#2f5d50") for s in (-1, 1)], *[B(1.26, 0.05, 0.05, 0, y, 0, "#2f5d50") for y in (0.26, 2.15)], *[C(0.018, 0.4, s * 0.09, 1.0, 0.05, GOLD, n=6) for s in (-1, 1)]], at=(cx, 0, Z + 0.9)); add([B(0.1, 0.05, 0.1, 0, 0, 0, WD)], at=(cx, Z + 0.45), block=[1.5, 0.85], shadow=False)
    taps.append({"id": "cooler", "label": "Cool roses", "icon": "winter", "at": [cx, 0, Z + 0.55], "box": [1.4, 2.3, 0.7], "stand": [cx + 0.1, -1.75], "face": 180, "act": "cooler"})
    d, t = way(3.45, Z, "go:street.florist", "Go outside", "street", "#4f8f86", CR, pic=[F("flower", 0.5, 0.5, 0.06, 0, 0, 0, BL, n=2), S(0.08, 0.08, 0.05, 0, -0.08, 0.02, "yellow", n=9)]); add(d); taps.append(t)
    # counter with a till, the order board and a bell
    X = 2.3; zc = 0.1
    top = [B(2.1, 0.92, 0.66, 0, 0, 0, "#3f7a6d", r=0.02), B(2.2, 0.06, 0.78, 0, 0.92, 0, "#f3e7d8", f="marble"), B(1.94, 0.05, 0.03, 0, 0.12, 0.33, GOLD)] + [B(0.44, 0.6, 0.03, -0.78 + i * 0.52, 0.2, 0.33, "#4f8f86") for i in range(4)] + [F("leaf", 0.2, 0.34, 0.02, -0.78 + i * 0.52, 0.5, 0.35, "#cfe6d2", e=[0, 0, 30 - 60 * (i % 2)]) for i in range(4)]
    top += move([B(0.42, 0.14, 0.32, 0, 0, 0, BL, r=0.03), B(0.36, 0.22, 0.08, 0, 0.13, -0.08, BL, r=0.03, e=[-14, 0, 0]), B(0.26, 0.1, 0.03, 0, 0.2, -0.02, "#3b2350", e=[-14, 0, 0])] + [B(0.04, 0.02, 0.04, -0.1 + i * 0.07, 0.135, 0.04 + j * 0.06, CR) for i in range(4) for j in range(2)], 0.86, 0.98, 0.02)
    top += move([C(0.09, 0.02, 0, 0, 0, WD, n=14), D(0.075, 0.075, 0.075, 0, 0.02, 0, GOLD, n=14), S(0.016, 0.016, 0.016, 0, 0.095, 0, GOLD, n=6)], 0.5, 0.98, 0.2)
    add(top, at=(X, zc), block=[2.2, 0.8]); taps.append({"id": "bell", "label": "Ring", "at": [X + 0.5, 0.9, zc + 0.2], "box": [0.34, 0.36, 0.34], "stand": [X + 0.5, 0.95], "face": 180, "act": "bell"})
    # the board with the picture of today's order (code hangs the flowers on it)
    add([B(0.86, 0.66, 0.05, 0, 0, 0, WD, r=0.01), B(0.76, 0.56, 0.06, 0, 0.05, 0.005, "#3b4a44"), B(0.05, 0.2, 0.3, -0.3, -0.02, -0.12, WD, e=[30, 0, 0]), B(0.05, 0.2, 0.3, 0.3, -0.02, -0.12, WD, e=[30, 0, 0])], at=(X - 0.6, 0.99, zc - 0.06), id="board")
    taps.append({"id": "order", "label": "Flower order", "icon": "note", "at": [X - 0.6, 0.3, zc + 0.1], "box": [0.95, 1.35, 0.75], "stand": [X - 0.6, 0.95], "face": 180, "act": "order"})
    # behind her on the wall right of the window: ribbon spools on pegs
    rib = [B(1.02, 0.78, 0.05, 2.28, 1.35, Z + 0.05, CR, r=0.01)] + [q for i in range(8) for x, y, c in ((1.95 + (i % 4) * 0.22, 1.9 - (i // 4) * 0.36, ("#ff5a92", "#ffd95e", "#8fd0c0", "#b48cf0", "#ffffff", "#e0344f", "#8fb0ff", "#ff9d6a")[i]),) for q in (C(0.09, 0.12, x, y, Z + 0.08, c, n=12, e=[90, 0, 0]), C(0.035, 0.14, x, y, Z + 0.08, WD, n=8, e=[90, 0, 0]), B(0.028, 0.16 + 0.04 * (i % 3), 0.01, x + 0.075, y - 0.2 - 0.04 * (i % 3), Z + 0.15, c))]
    add(rib)
    # the work table: her bouquet stands in a ring of brass; paper on rolls, tools, cut leaves
    tx, tz = -1.25, 1.35
    tb = [B(2.2, 0.07, 0.9, 0, 0.72, 0, "#e9cfae", r=0.02), B(2.06, 0.1, 0.78, 0, 0.62, 0, "#8fb59a"), B(1.9, 0.05, 0.64, 0, 0.2, 0, "#e9cfae")] + [B(0.08, 0.66, 0.08, sx * 0.98, 0, sz * 0.36, "#8fb59a") for sx in (-1, 1) for sz in (-1, 1)]
    tb += [C(0.17, 0.02, 0.42, 0.79, 0.02, GOLD, n=20), C(0.05, 0.05, 0.42, 0.81, 0.02, GOLD, n=12)]
    # (solids turn around their middle, so a lying roll of half a meter is given from 0.25 below its axis)
    tb += [q for i, c in enumerate(("#f7b9c4", "#c9a57c", "#8fd0c0")) for y, z in ((0.85 + (0.095 if i == 2 else 0), 0.16 - i * 0.115 + (0.06 if i == 2 else 0)),) for q in (C(0.055, 0.5, -0.76, y - 0.25, z, c, n=10, e=[0, 0, 90]), C(0.02, 0.56, -0.76, y - 0.28, z, WD, n=6, e=[0, 0, 90]))]
    tb += move([B(0.02, 0.16, 0.012, 0.03, 0, 0, "#dfe6ea", e=[0, 0, -16]), B(0.02, 0.16, 0.012, -0.03, 0, 0.01, "#dfe6ea", e=[0, 0, 16]), O(0.035, 0.012, -0.05, -0.04, 0, "#e0344f", n=10), O(0.035, 0.012, 0.05, -0.04, 0, "#e0344f", n=10)], 0.86, 0.8, 0.24, 1, 0)
    tb += [F("leaf", 0.07, 0.16, 0.006, x, 0.796, z, ("leaf", "leafl")[i % 2], e=[90, 0, a]) for i, (x, z, a) in enumerate(((0.05, 0.3, 20), (0.7, 0.32, -50), (0.18, -0.3, 80), (0.0, 0.1, 130)))]
    tb += pail(-0.7, 0.25, 0.05, "#f7b9c4", 0.9) + bunch(-0.7, 0.42, 0.05, "#ffffff", 0.7, 1, 4) + pail(-0.2, 0.25, 0.05, "#e9f0f2", 0.9) + pail(0.6, 0.25, 0.05, "#8fd0c0", 0.9)
    add(tb, at=(tx, tz), block=[2.25, 0.95])
    taps.append({"id": "bouquet", "label": "Make a bouquet", "icon": "bouquet", "at": [tx, 0, tz], "box": [2.2, 1.3, 0.9], "stand": [tx - 0.15, tz - 0.8], "face": 0, "act": "bouquet"})
    # the potting corner on a step: seedlings that grow when they get water
    add([B(1.25, 0.16, 3.1, -3.87, 0, 0.75, "#d9b48a"), B(1.29, 0.04, 3.14, -3.86, 0.15, 0.75, TE), B(0.5, 0.05, 2.5, -4.2, 0.72, 0.75, WD), *[B(0.44, 0.55, 0.05, -4.2, 0.18, z, WD) for z in (-0.4, 0.75, 1.9)], B(0.36, 0.05, 2.3, -4.28, 1.5, 0.75, WD), B(0.36, 0.05, 2.3, -4.28, 2.1, 0.75, WD)]
        + [q for i in range(5) for q in pot(-4.28, 1.55 + 0.6 * (i % 2), -0.15 + i * 0.45, 0.85, (TE, "#8fd0c0", BL, "#ffffff", "#ffd98a")[i]) + [S(0.13, 0.13, 0.12, -4.26, 1.72 + 0.6 * (i % 2), -0.15 + i * 0.45, ("tree", "leafl", "hedge")[i % 3], n=7, g="sway"), S(0.06, 0.16, 0.05, -4.12, 1.52 + 0.6 * (i % 2), -0.1 + i * 0.45, "leaf", n=6, g="sway")]])
    add([B(0.1, 0.05, 0.1, 0, 0, 0, WD)], at=(-4.2, 0.75), block=[0.56, 2.6], shadow=False)
    add([q for z in (-0.2, 0.45, 1.1, 1.75) for q in pot(-4.18, 0.77, z, 1.0, (TE, BL, "#ffffff", "#8fd0c0")[int(z * 1.6 + 0.5) % 4])])
    add([C(0.09, 0.2, 0, 0, 0, "#6fb7d8", top=0.075, n=12), T(0.018, [[0.07, 0.06, 0], [0.17, 0.12, 0], [0.24, 0.22, 0]], "#6fb7d8", n=3), C(0.045, 0.02, 0.24, 0.21, 0, GOLD, n=9, e=[0, 0, -40]), T(0.014, [[-0.07, 0.17, 0], [-0.16, 0.2, 0], [-0.15, 0.08, 0], [-0.08, 0.04, 0]], GOLD, n=3)], at=(-3.75, 0.19, 1.75), id="can")
    taps.append({"id": "water", "label": "Water the plants", "icon": "drops", "at": [-4.1, 0.2, 0.75], "box": [0.7, 1.25, 2.4], "stand": [-3.5, 0.75], "face": -90, "act": "water"})
    # hanging baskets, high over everything
    def basket(x, y, z, k=1.0): return [T(0.008, [[x + dx * 0.24 * k, y + 0.12, z + dz * 0.24 * k], [x, y + 0.72, z]], WD, n=1) for dx, dz in ((-1, 0), (0.6, 0.8), (0.6, -0.8))] + [C(0.007, 3.9 - y - 0.72, x, y + 0.72, z, WD, n=4), D(0.25 * k, 0.2 * k, 0.25 * k, x, y + 0.14, z, "#b98456", n=12, e=[180, 0, 0])]
    def spill(x, y, z, k=1.0): return [S(0.27 * k, 0.15 * k, 0.26 * k, x, y + 0.04, z, "hedge", n=9, g="sway")] + [S(0.055, 0.17 + 0.05 * (i % 3), 0.05, x + math.cos(a) * 0.24 * k, y - 0.24 - 0.06 * (i % 3), z + math.sin(a) * 0.24 * k, ("tree2", "leaf")[i % 2], n=5, g="sway") for i in range(8) for a in (i * 0.785,)]
    HB = ((-2.95, 2.6, -1.1), (-1.6, 2.95, -0.5), (0.35, 2.85, -0.7), (1.35, 2.5, -1.35), (-3.2, 2.55, 1.4), (3.9, 2.55, 0.4))
    add([q for x, y, z in HB for q in basket(x, y, z) + spill(x, y, z)])  # the blossoms in them, and all bunches in the buckets, follow the season: see florist.ts
    taps.append({"id": "basket", "label": "Petals", "at": [0.35, 2.2, -0.7], "box": [0.8, 1.1, 0.8], "stand": [0.35, -0.4], "face": 180, "act": "basket"})
    # a small table to sit at, with a paper to wrap
    add([C(0.36, 0.04, 0, 0.7, 0, "#e9f0f2", n=22), O(0.36, 0.014, 0, 0.72, 0, "#2f5d50", n=22, e=[90, 0, 0]), C(0.03, 0.7, 0, 0, 0, "#2f5d50", n=8), C(0.2, 0.03, 0, 0, 0, "#2f5d50", n=16)] + pot(0.02, 0.74, 0, 0.55, BL) + bunch(0.02, 0.84, 0, "#ffd447", 0.55, 1, 4), at=(3.75, 1.75), block=[0.7, 0.7])
    props.append(prop(use="cafe-chair", at=(3.0, 1.85), ry=80, col=["#f7b9c4", "#2f5d50"]))
    taps.append({"id": "chair", "label": "Sit down", "icon": "seat", "at": [3.0, 0, 1.85], "box": [0.6, 1.0, 0.6], "stand": [2.6, 2.35], "act": "sit", "seat": {"p": [3.02, 0.46, 1.85], "ry": 55}})
    # buckets on the floor in front of the counter, and strings of little lights
    add([*pail(-0.3, 0, 0, "#ffd98a", 1.3), *pail(0.12, 0, 0.12, "#e9f0f2", 1.15)], at=(X + 1.28 + 0.4, 0.35), block=[0.7, 0.5])
    add(bulbs((-4.4, 3.5, -1.2), (0, 3.6, 0.2), 0.35, 12) + bulbs((0, 3.6, 0.2), (4.4, 3.5, -1.2), 0.35, 12))
    return {"id": "florist", "name": "Flower shop", "icon": "bouquet", "kind": "room", "area": [-4.35, -2.75, 4.35, 2.95], "room": {"w": W, "d": D_, "h": 3.95, "wall": "#fbeee6", "wall2": "#f6dfd8", "wallPat": "pinstripe", "floor": "#f7e6d2", "floor2": "#d99a7c", "floorPat": "check", "trim": CR},
            "view": {"tall": 4.4, "wide": 3.7, "pitch": 15, "y": 1.4}, "arrive": {"start": {"at": [3.4, -1.9]}}, "props": props, "taps": taps,
            "lamps": [{"at": [-1.2, 2.8, 1.0], "r": 4.0}, {"at": [2.3, 2.7, 0.4], "r": 3.6}, {"at": [-3.7, 1.4, -2.0], "r": 2.6, "col": "#8fdcec", "always": True}, {"at": [-0.5, 2.6, -1.6], "r": 3.4, "col": "#ffd3b0"}]}

# ---------------------------------------------------------------- bookshop
def bookshop():
    """Two floors. The tall wall of books with its ladder is on the left, steps made of shelves lead up to the gallery on the right, and the door is under the gallery."""
    props, taps, add = room()
    W, D_, H, Z = 10.0, 7.0, 4.75, -3.5
    INK, DEEP, WD, PALE, CR, BR = "#3d5f86", "#26405f", "#b27a4c", "#d9a874", "#fff3df", GOLD
    G = 2.5; F0, F1 = 1.2, 5.0; ZF = -1.75  # the gallery: how high, from where to where, and its front
    def case(x, y, w, h, z, d=0.4, pitch=0.48, top=True):
        """An empty bookcase; bookshop.ts fills the shelves."""
        n = max(1, int(h / pitch + 0.02)); p = [B(w, h, 0.05, x, y, z - d + 0.03, DEEP)] + [B(0.06, h, d, x + s * (w / 2 - 0.03), y, z - d / 2, INK) for s in (-1, 1)] + [B(w, 0.045, d, x, y + i * pitch, z - d / 2, INK) for i in range(n + 1) if i * pitch <= h - 0.04]
        return p + ([B(w + 0.1, 0.1, d + 0.08, x, y + h, z - d / 2 + 0.02, INK, r=0.01), B(w + 0.02, 0.03, 0.03, x, y + h - 0.035, z + 0.015, BR)] if top else [])
    # the tall wall of books, in two bays with a brass rail for the ladder
    add(case(-4.3, 0, 1.4, 3.5, -3.05) + case(-2.9, 0, 1.4, 3.5, -3.05) + [F("half", 2.9, 0.62, 0.12, -3.6, 3.6, -3.2, INK, n=12), F("half", 2.5, 0.44, 0.04, -3.6, 3.62, -3.12, DEEP, n=12), F("moon", 0.24, 0.24, 0.04, -3.6, 3.72, -3.08, BR, n=6), F("star", 0.13, 0.13, 0.04, -3.86, 3.74, -3.08, BR, n=1), F("star", 0.1, 0.1, 0.04, -3.34, 3.74, -3.08, BR, n=1),
             part("cyl", [0.022, 2.86], [-3.6, 3.02 - 1.43, -2.95], BR, n=8, e=[0, 0, 90])] + [B(0.04, 0.04, 0.12, x, 3.0, -3.0, BR) for x in (-4.95, -3.6, -2.25)], at=(0, 0), block=False)
    add([B(0.1, 0.02, 0.1, 0, 0, 0, INK)], at=(-3.6, -3.3), block=[2.9, 0.55], shadow=False)
    # the ladder: it hangs on the rail and rolls (its foot is half a meter out)
    lean = math.degrees(math.atan2(0.5, 3.02)); L_ = 3.06
    add([part("box", [0.05, L_, 0.06], [s * 0.21, 0.02, 0.25], PALE, e=[-lean, 0, 0]) for s in (-1, 1)] + [B(0.4, 0.03, 0.07, 0, 0.32 + i * 0.3, 0.5 - (0.32 + i * 0.3) * 0.5 / 3.02 + 0.01, WD) for i in range(9)] + [q for s in (-1, 1) for q in (part("cyl", [0.055, 0.03], [s * 0.25, 0.04, 0.5], "#3b2350", n=12, e=[0, 0, 90]), T(0.014, [[s * 0.21, 2.98, 0.0], [s * 0.21, 3.12, 0.0], [s * 0.21, 3.1, -0.05]], BR, n=2))], at=(-4.35, -2.93), id="ladder", anim="ladder", shadow=True)
    taps.append({"id": "ladder", "label": "Ride the ladder", "icon": "k-up", "at": [-3.6, 0, -2.85], "box": [2.6, 3.2, 0.6], "stand": [-3.6, -2.05], "face": 180, "act": "ladder"})
    # steps made of bookshelves
    st = []
    for i in range(10):
        x = -1.9 + 0.31 * (i + 0.5); h = 0.25 * (i + 1); st += [B(0.33, 0.05, 1.12, x, h - 0.05, ZF - 0.56, PALE), B(0.03, 0.25, 1.1, x - 0.15, h - 0.27, ZF - 0.56, CR)]
    for j in range(5):
        x = -1.9 + 0.62 * (j + 0.5); h = 0.5 * j + 0.2  # up to the lower of its two steps; the upper one stands on a block
        st += [B(0.62, h, 0.04, x, 0, ZF - 0.36, DEEP), B(0.05, h, 0.4, x + 0.285, 0, ZF - 0.19, INK)] + [B(0.62, 0.045, 0.4, x, k * 0.48, ZF - 0.19, INK) for k in range(j + 1)] + [B(0.62, h - j * 0.48, 0.38, x, j * 0.48, ZF - 0.19, INK), B(0.31, 0.25, 0.38, x + 0.155, h, ZF - 0.19, INK), B(0.62, 0.02, 0.02, x, j * 0.48 + 0.02, ZF + 0.005, BR)]
    st += [B(0.05, 0.25, 0.4, -1.89, 0, ZF - 0.18, INK)]
    # railings of brass and wood
    def post(x, y, z, h=0.86): return [C(0.018, h, x, y, z, INK, n=6), S(0.034, 0.034, 0.034, x, y + h - 0.01, z, BR, n=8)]
    st += [q for i in range(0, 10, 2) for q in post(-1.75 + 0.31 * i, 0.25 * (i + 1), ZF - 0.06)] + [T(0.03, [[-1.75, 1.1, ZF - 0.06], [1.05, 3.36, ZF - 0.06]], WD, n=1)]
    st += [q for i in range(11) for q in post(F0 + 0.06 + i * 0.372, G, ZF - 0.04)] + [B(F1 - F0, 0.05, 0.08, (F0 + F1) / 2, G + 0.86, ZF - 0.04, WD, r=0.01), B(F1 - F0, 0.03, 0.03, (F0 + F1) / 2, G + 0.12, ZF - 0.04, INK)]
    st += [B(F1 - F0, 0.14, 1.75, (F0 + F1) / 2, G - 0.14, (Z + ZF) / 2, PALE), B(F1 - F0 + 0.04, 0.24, 0.07, (F0 + F1) / 2 - 0.02, G - 0.2, ZF, INK), B(F1 - F0, 0.03, 0.02, (F0 + F1) / 2, G - 0.1, ZF + 0.045, BR)]
    add(st); add([B(0.1, 0.02, 0.1, 0, 0, 0, INK)], at=(1.55, ZF + 0.1), block=[6.94, 0.5], shadow=False)
    # under the gallery: a wall with shelves and the street door
    add([B(F1 - F0, G - 0.2, 0.06, (F0 + F1) / 2, 0, ZF - 0.32, "#e9c9a0")] + case(2.25, 0, 2.1, 2.16, ZF - 0.0, 0.34, top=False) + [B(0.5, 2.2, 0.1, 4.86, 0, ZF - 0.2, INK), B(0.1, 2.3, 0.4, 3.34, 0, ZF - 0.14, INK)])
    d, t = way(4.05, ZF - 0.1, "go:street.bookshop", "Go outside", "street", "#c8553f", CR, pic=[B(0.5, 0.34, 0.05, 0, -0.16, 0, INK, r=0.02), B(0.22, 0.28, 0.02, -0.115, -0.13, 0.03, "#fffaf0", e=[0, 0, 4]), B(0.22, 0.28, 0.02, 0.115, -0.13, 0.03, "#fffaf0", e=[0, 0, -4])]); add(d[:-3]); t["stand"] = [4.05, -0.98]; taps.append(t)
    # upstairs: more shelves, a round window with the sky in it, a seat under an arch of little lights
    add(case(2.05, G, 1.5, 1.56, -3.06, 0.38, 0.5))
    add([B(0.1, 0.02, 0.1, 0, 0, 0, INK)], at=(2.05, -3.3), block=[1.6, 0.5], shadow=False)
    rx, ry_ = -0.35, 3.35
    add([C(0.86, 0.1, rx, ry_ - 0.05, Z + 0.04, WD, n=30, e=[90, 0, 0]), C(0.76, 0.06, rx, ry_ - 0.03, Z + 0.09, NIGHT, n=30, e=[90, 0, 0], g="pane"), B(0.05, 1.5, 0.05, rx, ry_ - 0.75, Z + 0.14, WD), B(1.5, 0.05, 0.05, rx, ry_ - 0.025, Z + 0.14, WD), O(0.36, 0.022, rx, ry_, Z + 0.14, WD, n=24)] + [F("star", s, s, 0.02, rx + x, ry_ + y, Z + 0.13, "#ffe9a8", n=1, g="glow") for x, y, s in ((-0.45, 0.3, 0.12), (0.5, 0.42, 0.09), (0.2, -0.5, 0.1), (-0.3, -0.36, 0.07))])
    sx = 3.95
    add([F("arch", 1.85, 1.9, 0.08, sx, G + 0.92, Z + 0.05, INK, n=12), F("arch", 1.62, 1.72, 0.05, sx, G + 0.86, Z + 0.09, "#f3d2a6", n=12), B(1.62, 0.42, 0.7, sx, G, Z + 0.42, INK, r=0.02), B(1.56, 0.12, 0.66, sx, G + 0.42, Z + 0.42, "#e8b04a", r=0.05, f="velvet"), B(0.42, 0.34, 0.13, sx - 0.5, G + 0.54, Z + 0.22, "#c8553f", r=0.06, e=[-14, 12, 6], f="plush"), B(0.36, 0.3, 0.13, sx + 0.52, G + 0.54, Z + 0.22, "#fff3df", r=0.06, e=[-14, -10, -6], f="plush"), B(0.38, 0.05, 0.27, sx + 0.4, G + 0.54, Z + 0.55, "#3f8f86", r=0.01, e=[0, 24, 0])]
        + [S(0.028, 0.028, 0.028, sx + math.cos(a) * 0.86, G + 0.95 + math.sin(a) * 0.86, Z + 0.16, "#ffe9a8", n=6, g="glow") for a in [math.pi * i / 12 for i in range(13)]] + [T(0.008, [[sx + math.cos(a) * 0.88, G + 0.95 + math.sin(a) * 0.88, Z + 0.15] for a in [math.pi * i / 12 for i in range(13)]], "#3b2350", n=1)])
    add([B(0.1, 0.02, 0.1, 0, 0, 0, INK)], at=(sx, -3.15), block=[1.7, 0.72], shadow=False)
    taps.append({"id": "seat", "label": "Go upstairs", "icon": "s-up", "at": [sx, G, -3.05], "box": [1.7, 1.7, 0.8], "stand": [sx - 0.5, -2.45], "face": 0, "act": "sit", "seat": {"p": [sx - 0.05, G + 0.52, -2.98], "ry": 0}})
    # a globe on a stand at the top of the steps
    add([C(0.17, 0.03, 0, 0, 0, WD, n=14), C(0.025, 0.42, 0, 0.02, 0, WD, n=8), T(0.012, [[math.sin(a) * 0.235, 0.66 - math.cos(a) * 0.235, 0] for a in [math.pi * i / 10 + 0.2 for i in range(11)]], BR, n=2)], at=(2.9, G, -2.75), block=[0.3, 0.3])
    # reading corner: rug, fire, two chairs, a low table with tea, the cat's basket
    add([C(1.55, 0.014, 0, 0, 0, "#c8553f", n=40), C(1.42, 0.018, 0, 0, 0, CR, n=40), C(1.34, 0.022, 0, 0, 0, "#c8553f", n=40), C(0.62, 0.026, 0, 0, 0, "#e8b04a", n=30), C(0.5, 0.03, 0, 0, 0, INK, n=30)] + [F("leaf", 0.16, 0.34, 0.008, math.sin(a) * 0.98, 0.028, math.cos(a) * 0.98, "#ffd9a0", e=[90, 0, -math.degrees(a)]) for a in [i * math.tau / 12 for i in range(12)]], at=(-2.75, 0.95), shadow=False)
    props.append(prop(use="farm-fireplace", at=(-4.7, 0.75), ry=90))
    props.append(prop(use="farm-wing-chair", at=(-3.2, -0.35), ry=20, col=["#3f8f86", "#b27a4c", "#2f7268", "#fff3df"]))
    props.append(prop(use="farm-wing-chair", at=(-1.62, 0.75), ry=-70, col=["#e8b04a", "#b27a4c", "#c98f2c", "#fff3df"]))
    taps.append({"id": "chair", "label": "Read here", "icon": "seat", "at": [-3.2, 0, -0.35], "box": [0.75, 1.15, 0.75], "stand": [-2.65, 0.35], "act": "sit", "seat": {"p": [-3.17, 0.5, -0.27], "ry": 20}})
    add([C(0.3, 0.035, 0, 0.44, 0, WD, n=20), C(0.03, 0.44, 0, 0, 0, WD, n=8), C(0.17, 0.025, 0, 0, 0, WD, n=14), C(0.21, 0.012, 0, 0.475, 0, "#fff3df", n=18), *[q for x, z, c in ((0.13, 0.08, "#c8553f"), (-0.1, 0.13, "#3f8f86")) for q in (C(0.034, 0.055, x, 0.487, z, c, top=0.044, n=10), C(0.036, 0.004, x, 0.54, z, "#b5703c", n=10))]], at=(-2.35, -0.32), block=[0.5, 0.5])
    add([L([[0, 0], [0.07, 0], [0.1, 0.05], [0.09, 0.11], [0.045, 0.14], [0, 0.145]], "#fff3df", seg=14, f="gloss"), S(0.018, 0.018, 0.018, 0, 0.14, 0, BR, n=7), T(0.014, [[0.08, 0.05, 0], [0.14, 0.08, 0], [0.16, 0.13, 0]], "#fff3df", n=2), O(0.045, 0.011, -0.1, 0.075, 0, "#fff3df", n=10), F("heart", 0.06, 0.06, 0.01, 0, 0.065, 0.095, "#c8553f", n=3)], at=(-2.37, 0.487, -0.38), id="pot", anim="pot", shadow=False)
    taps.append({"id": "tea", "label": "Hot tea", "icon": "tea", "at": [-2.35, 0.3, -0.32], "box": [0.6, 0.5, 0.6], "stand": [-2.05, 0.2], "face": 200, "act": "tea"})
    props.append(prop([B(0.5, 0.6, 0.4, 0, 0, 0, WD, r=0.02), B(0.42, 0.22, 0.02, 0, 0.32, 0.2, PALE), B(0.42, 0.22, 0.02, 0, 0.06, 0.2, PALE), C(0.08, 0.02, 0, 0.6, 0, BR, n=14), C(0.014, 0.34, 0, 0.6, 0, BR, n=6), part("cone", [0.19, 0.2], [0, 0.88, 0], "#ffe2a0", top=0.11, n=16, g="glow")], at=(-4.55, -1.2), block=[0.5, 0.4], shadow=True))
    # the round table of picture books: four big ones stand in the middle (bookshop.ts draws their covers)
    tx, tz = 0.75, 0.75
    add([C(0.78, 0.05, 0, 0.6, 0, WD, n=30), C(0.79, 0.02, 0, 0.6, 0, BR, n=30), C(0.09, 0.6, 0, 0, 0, INK, n=12), C(0.42, 0.05, 0, 0, 0, INK, n=20), C(0.4, 0.2, 0, 0.65, 0, INK, n=24), C(0.42, 0.03, 0, 0.85, 0, PALE, n=24)] + [q for i, (a, c) in enumerate(((0.3, "#e8b04a"), (1.4, "#c8553f"), (2.6, "#3f8f86"), (3.7, "#d98aa0"), (4.8, "#8f7ab8"), (5.6, "#fff3df"))) for q in move([B(0.24, 0.035, 0.17, 0, 0, 0, c, r=0.006), B(0.23, 0.03, 0.165, 0.01, 0.037, 0, ("#fff3df", "#e8b04a", "#c8553f", "#3d5f86", "#e8b04a", "#c8553f")[i], r=0.006, e=[0, 14, 0])], math.sin(a) * 0.59, 0.65, math.cos(a) * 0.59, 1, math.degrees(a))], at=(tx, tz), block=[1.4, 1.4])
    taps.append({"id": "stories", "label": "Picture books", "icon": "book", "at": [tx, 0.1, tz], "box": [1.5, 1.5, 1.4], "stand": [tx, tz + 1.1], "face": 180, "act": "stories"})
    # the desk with the journal and the till
    cx, cz = 2.95, 0.15
    add([B(1.9, 0.9, 0.6, 0, 0, 0, INK, r=0.02), B(2.0, 0.06, 0.72, 0, 0.9, 0, WD, r=0.01)] + [B(0.54, 0.62, 0.03, -0.62 + i * 0.62, 0.16, 0.3, "#4c74a0", r=0.01) for i in range(3)] + [F(("moon", "star", "heart")[i], 0.24, 0.24, 0.02, -0.62 + i * 0.62, 0.47, 0.325, BR, n=5 if i != 1 else 1) for i in range(3)]
        + move([B(0.38, 0.13, 0.3, 0, 0, 0, "#c8553f", r=0.03), B(0.32, 0.2, 0.07, 0, 0.12, -0.07, "#c8553f", r=0.03, e=[-14, 0, 0]), B(0.23, 0.09, 0.03, 0, 0.18, -0.02, "#3b2350", e=[-14, 0, 0])] + [B(0.036, 0.02, 0.036, -0.09 + i * 0.06, 0.125, 0.04 + j * 0.055, CR) for i in range(4) for j in range(2)], 0.68, 0.96, -0.02)
        + [B(0.5, 0.025, 0.36, -0.42, 0.96, 0.1, "#e58aa6", r=0.01), B(0.23, 0.03, 0.33, -0.535, 0.975, 0.1, "#fffaf0", e=[0, 0, 3]), B(0.23, 0.03, 0.33, -0.305, 0.975, 0.1, "#fffaf0", e=[0, 0, -3])] + [F(s, 0.08, 0.08, 0.008, x, 1.012, z, c, n=3, e=[-90, 0, r]) for s, x, z, c, r in (("heart", -0.58, 0.04, "#ff5a92", 10), ("star", -0.48, 0.16, "#ffc62e", 0), ("flower", -0.33, 0.06, "#8fb0ff", 0), ("leaf", -0.25, 0.18, "#5fae7a", 40))]
        + [C(0.045, 0.1, 0.02, 0.96, -0.12, "#e8b04a", n=10)] + [part("cyl", [0.006, 0.17], [0.02 + (i - 1.5) * 0.02, 1.0, -0.12], c, n=5, e=[0, 0, (1.5 - i) * 9]) for i, c in enumerate(("#ff5a92", "#3f8f86", "#8f7ab8", "#e8743b"))], at=(cx, cz), block=[2.0, 0.75])
    taps.append({"id": "journal", "label": "Sticker journal", "icon": "journal", "at": [cx - 0.42, 0.85, cz + 0.1], "box": [0.62, 0.42, 0.55], "stand": [cx - 0.45, cz + 0.85], "face": 180, "act": "journal"})
    # a rack of cards that spins
    add([C(0.2, 0.03, 0, 0, 0, "#3b2350", n=14), C(0.018, 1.5, 0, 0, 0, BR, n=8), S(0.04, 0.04, 0.04, 0, 1.48, 0, BR, n=8)] + [q for j in range(4) for i in range(4) for a in (i * 90 + 45,) for q in move([B(0.24, 0.17, 0.012, 0, 0, 0.15, ("#fffaf0", "#ffe0ea", "#dff0fb", "#fff1c9")[(i + j) % 4], e=[-10, 0, 0]), F(("heart", "star", "flower", "moon", "leaf")[(i * 3 + j) % 5], 0.1, 0.1, 0.012, 0, 0.085, 0.165, ("#ff5a92", "#ffc62e", "#8f7ab8", "#3d5f86", "#3f8f86")[(i * 3 + j) % 5], n=2, e=[-10, 0, 0])], 0, 0.42 + j * 0.28, 0, 1, a)], at=(4.4, 1.35), id="cards", anim="cards", shadow=True)
    add([B(0.1, 0.02, 0.1, 0, 0, 0, INK)], at=(4.4, 1.35), block=[0.5, 0.5], shadow=False)
    taps.append({"id": "cards", "label": "Post cards", "icon": "letter", "at": [4.4, 0.3, 1.35], "box": [0.6, 1.3, 0.6], "stand": [3.75, 1.75], "face": 120, "act": "cards"})
    taps.append({"id": "globe", "label": "Spin the world", "at": [2.86, G, -2.75], "box": [0.6, 1.0, 0.6], "stand": [2.45, -2.4], "face": 130, "act": "globe"})
    taps.append({"id": "flock", "label": "Flying books", "at": [-0.6, 2.55, 0.6], "box": [2.4, 1.3, 1.4], "stand": [-0.4, 0.4], "face": 0, "act": "flock"})
    # a red book on the steps that is not quite like the others
    taps.append({"id": "red", "label": "Red book", "at": [0.89, 0.02, ZF + 0.1], "box": [0.55, 0.5, 0.3], "stand": [0.6, -0.75], "face": 180, "act": "red"})
    # wall lamps, and the wall above the fire
    add([q for z in (-0.35, 1.85) for q in (B(0.03, 0.2, 0.1, -4.97, 1.95, z, BR), T(0.012, [[-4.95, 2.05, z], [-4.8, 2.0, z], [-4.8, 2.12, z]], BR, n=3), S(0.1, 0.1, 0.1, -4.8, 2.12, z, "#ffe9b8", n=12, g="glow"))] + [q for z, y, w, h, c, s, k in ((0.75, 2.4, 0.8, 0.62, "#26405f", "moon", "#ffe9a8"), (1.75, 2.75, 0.42, 0.5, "#c8553f", "leaf", "#ffd9a0"), (-0.3, 2.75, 0.42, 0.5, "#3f8f86", "flower", "#ffd0de")) for q in (B(0.04, h + 0.08, w + 0.08, -4.97, y, z, BR), B(0.05, h, w, -4.965, y + 0.04, z, c), F(s, h * 0.55, h * 0.55, 0.02, -4.93, y + 0.04 + h / 2, z, k, n=5, e=[0, 90, 0]))])
    return {"id": "bookshop", "name": "Books", "icon": "book", "kind": "room", "area": [-4.6, -3.05, 4.6, 3.2], "room": {"w": W, "d": D_, "h": H, "wall": "#fbe6c6", "wall2": "#f5d9b2", "wallPat": "damask", "floor": "#c98f5c", "floor2": "#b57b4b", "floorPat": "herringbone", "trim": "#3d5f86"},
            "view": {"tall": 5.1, "wide": 3.9, "pitch": 14, "y": 1.85}, "arrive": {"start": {"at": [4.05, -0.9]}}, "props": props, "taps": taps,
            "lamps": [{"at": [-3.6, 1.4, 1.0], "r": 3.6, "col": "#ff9d4d", "always": True}, {"at": [0.7, 3.0, 1.4], "r": 4.4}, {"at": [3.2, 1.9, 0.2], "r": 3.4}, {"at": [3.6, 4.0, -2.4], "r": 3.4, "always": True}, {"at": [-3.4, 3.2, -1.9], "r": 3.6}]}


# ---------------------------------------------------------------- a thing for home: her bouquet in a vase
# ---------------------------------------------------------------- atelier
def frock(x, y, z, c, c2, kind=0, ry=0, k=1.0):
    """Something on a hanger: 0 dress, 1 shirt, 2 coat, 3 trousers. y is the rail."""
    h = [T(0.007, [[0, 0.0, 0], [0.02, 0.03, 0], [0.0, 0.05, 0], [-0.015, 0.03, 0]], GOLD, n=1), B(0.3, 0.018, 0.018, 0, -0.03, 0, "#c9935c")]
    if kind == 0: q = [B(0.24, 0.3, 0.07, 0, -0.34, 0, c, r=0.03), C(0.2, 0.52, 0, -0.84, 0, c, top=0.1, n=9), B(0.23, 0.035, 0.085, 0, -0.36, 0, c2)]
    elif kind == 1: q = [B(0.29, 0.42, 0.07, 0, -0.46, 0, c, r=0.03), B(0.09, 0.3, 0.07, -0.17, -0.38, 0, c, e=[0, 0, -16]), B(0.09, 0.3, 0.07, 0.17, -0.38, 0, c, e=[0, 0, 16]), B(0.03, 0.4, 0.08, 0, -0.45, 0, c2)]
    elif kind == 2: q = [B(0.31, 0.78, 0.1, 0, -0.82, 0, c, r=0.03), B(0.1, 0.5, 0.08, -0.19, -0.58, 0, c, e=[0, 0, -10]), B(0.1, 0.5, 0.08, 0.19, -0.58, 0, c, e=[0, 0, 10]), B(0.33, 0.05, 0.12, 0, -0.42, 0, c2)]
    else: q = [B(0.12, 0.72, 0.07, s * 0.065, -0.76, 0, c, r=0.02) for s in (-1, 1)] + [B(0.26, 0.05, 0.08, 0, -0.08, 0, c2)]
    return move(h + q, x, y, z, k, ry)


def atelier():
    """A sewing loft under a slanted glass roof. The runway comes from the middle of the back wall straight to the front; sewing on the left, models and rails on the right."""
    props, taps, add = room()
    W, D_, H, Z = 11.0, 7.4, 4.3, -3.7
    CR, OAK, TC, SG, INK, BL = "#fffaf0", "#c9935c", "#d9775a", "#8fb8a0", "#4a3b52", "#f6b9ae"
    # white painted bricks, and the glass roof that leans in over the room
    add([B(W, 0.012, 0.012, 0, 0.3, Z + 0.03, "#e6d8c8", rep=[8, 0, 0.3, 0])] + [B(0.012, 0.29, 0.012, -5.3 + (0.3 if j % 2 else 0), 0.3 * j + 0.01, Z + 0.03, "#e6d8c8", rep=[18, 0.61, 0, 0]) for j in range(1, 8)] + [B(W, 0.3, 0.05, 0, 0, Z + 0.03, OAK)])
    lean = 34; y0, z0 = 2.55, Z + 0.06; ln = 2.0; cy, cz = y0 + math.cos(math.radians(lean)) * ln / 2, z0 + math.sin(math.radians(lean)) * ln / 2
    roof = [part("box", [W, ln, 0.05], [0, cy - ln / 2, cz], NIGHT, e=[lean, 0, 0], g="pane"), B(W, 0.12, 0.2, 0, y0 - 0.08, z0 + 0.05, OAK)]
    roof += [part("box", [0.1 if i % 2 == 0 else 0.045, ln + 0.1, 0.14 if i % 2 == 0 else 0.08], [-5.44 + i * 0.68, cy - ln / 2 - 0.05, cz + 0.06], OAK if i % 2 == 0 else CR, e=[lean, 0, 0]) for i in range(17)] + [part("box", [W, 0.05, 0.08], [0, cy + 0.02, cz + 0.05], CR, e=[lean, 0, 0])]
    add(roof)
    # leaves and lamps hang from the beams
    add(bulbs((-5.3, 3.75, -2.4), (-1.75, 3.6, -2.2), 0.42, 9) + bulbs((1.75, 3.6, -2.2), (5.3, 3.75, -2.4), 0.42, 9))
    # the stage: a deep arch with two wings; the picture at the back is set up by atelier.ts
    add([B(4.0, 3.02, 0.08, 0, 0.16, Z + 0.1, "#fff0e4"), B(4.3, 0.16, 1.3, 0, 0, -3.1, CR, r=0.02), B(4.34, 0.05, 1.34, 0, 0.03, -3.1, GOLD), B(4.36, 0.34, 0.3, 0, 3.0, -2.62, TC, r=0.03), B(4.4, 0.05, 0.34, 0, 2.97, -2.62, GOLD)] + [F("half", 1.5, 0.72, 0.16, 0, 3.32, -2.62, TC, n=14), F("star", 0.44, 0.44, 0.06, 0, 3.58, -2.5, GOLD, n=2)]
        + [q for s in (-1, 1) for q in [B(0.82, 2.84, 0.1, s * 1.77, 0.16, -2.6, "#f3c9bd"), B(0.9, 0.05, 0.14, s * 1.77, 0.16, -2.6, GOLD)] + [C(0.075, 2.8, s * (1.44 + i * 0.13), 0.18, -2.55, TC if i % 2 else "#e58a6e", n=8) for i in range(6)] + [O(0.1, 0.03, s * 1.77, 1.35, -2.52, GOLD, n=12)]]
        + [S(0.045, 0.045, 0.045, -1.95 + i * 0.355, 3.14, -2.46, "#fff1b8", n=7, g="glow") for i in range(12)])
    # the runway
    add([B(1.62, 0.16, 4.7, 0, 0, -0.12, CR, r=0.02), B(1.7, 0.05, 4.76, 0, 0.02, -0.12, GOLD), B(1.36, 0.012, 4.5, 0, 0.158, -0.1, "#ffe3da"), B(0.03, 0.014, 4.5, -0.6, 0.162, -0.1, GOLD), B(0.03, 0.014, 4.5, 0.6, 0.162, -0.1, GOLD), F("star", 0.8, 0.8, 0.012, 0, 0.172, 1.65, GOLD, n=1, e=[-90, 0, 0])]
        + [part("ball", [0.036, 0.036, 0.036], [s * 0.76, 0.16, -2.2 + i * 0.41], "#fff1b8", n=6, g="glow") for s in (-1, 1) for i in range(11)])
    for s in (-1, 1): add([B(0.1, 0.02, 0.1, 0, 0, 0, OAK)], at=(s * 1.77, -2.6), block=[0.9, 0.2], shadow=False)
    # two rows of little gold chairs
    for s in (-1, 1):
        add([q for i in range(4) for q in move([C(0.2, 0.05, 0, 0.42, 0, TC if (i + (s > 0)) % 2 else SG, n=14), C(0.205, 0.02, 0, 0.405, 0, GOLD, n=14)] + [C(0.012, 0.41, a * 0.14, 0, b * 0.14, GOLD, n=5) for a in (-1, 1) for b in (-1, 1)] + [T(0.013, [[-0.17, 0.42, -0.14], [-0.17, 0.78, -0.19], [0, 0.9, -0.2], [0.17, 0.78, -0.19], [0.17, 0.42, -0.14]], GOLD, n=3), F("heart", 0.13, 0.13, 0.015, 0, 0.7, -0.19, GOLD, n=2)], 0, 0, -1.35 + i * 0.8, 1, -90 * s)], at=(s * 1.42, 0), block=[0.42, 2.9])
    taps.append({"id": "show", "label": "Fashion show", "icon": "runway", "at": [0, 0.2, -2.9], "box": [2.6, 2.9, 0.9], "stand": [-2.35, 2.0], "face": 160, "act": "show"})
    taps.append({"id": "chair", "label": "Sit down", "icon": "seat", "at": [-1.42, 0, 1.05], "box": [0.5, 0.95, 0.5], "stand": [-2.0, 1.1], "act": "sit", "seat": {"p": [-1.42, 0.47, 1.05], "ry": 90}})
    # sewing table, with the machine she makes her own clothes on
    sx, sz = -4.05, -2.75
    add([B(1.7, 0.06, 0.74, 0, 0.72, 0, OAK, r=0.02), B(0.44, 0.6, 0.62, 0.58, 0.1, 0, SG, r=0.02)] + [B(0.36, 0.15, 0.02, 0.58, 0.14 + i * 0.19, 0.32, "#a9cdb8") for i in range(3)] + [S(0.018, 0.018, 0.018, 0.58, 0.2 + i * 0.19, 0.34, GOLD, n=6) for i in range(3)] + [B(0.06, 0.72, 0.06, -0.78, 0, s * 0.3, OAK) for s in (-1, 1)]
        + [B(0.62, 0.012, 0.42, -0.42, 0.78, 0.06, "#ffd45e", e=[0, 8, 0]), B(0.3, 0.1, 0.3, -0.42, 0.74, 0.3, "#ffd45e", r=0.03, e=[18, 8, 0])] + [C(0.05, 0.1, -0.76 + i * 0.12, 0.78, -0.24, c, n=9) for i, c in enumerate((TC, SG, "#7f8fd0"))]
        + [C(0.07, 0.13, 0.72, 0.78, -0.2, "#d9ecf4", n=10, f="gloss"), B(0.16, 0.01, 0.03, 0.4, 0.78, 0.26, INK, e=[0, 30, 0]), C(0.16, 0.05, -0.1, 0.42, 0.55, TC, n=14), C(0.025, 0.42, -0.1, 0, 0.55, GOLD, n=6), C(0.15, 0.03, -0.1, 0, 0.55, GOLD, n=12)], at=(sx, sz), block=[1.75, 0.8])
    add([B(0.42, 0.06, 0.2, 0, 0, 0, "#fff3e6", r=0.02), B(0.1, 0.26, 0.16, 0.15, 0.05, 0, TC, r=0.03), B(0.4, 0.11, 0.14, 0, 0.24, 0, TC, r=0.04), B(0.09, 0.14, 0.12, -0.15, 0.14, 0, TC, r=0.03), C(0.008, 0.1, -0.15, 0.06, 0, "#e8eef2", n=5), part("cyl", [0.075, 0.03], [0.225, 0.26, 0], GOLD, n=14, e=[0, 0, 90]), F("flower", 0.09, 0.09, 0.012, 0.02, 0.295, 0.075, "#fff3e6", n=1), C(0.026, 0.07, 0.05, 0.35, 0, "#ffd45e", n=8)], at=(sx + 0.02, 0.78, sz + 0.02), id="machine")
    taps.append({"id": "sew", "label": "Make clothes", "icon": "scissors", "at": [sx, 0.55, sz], "box": [1.6, 0.8, 0.8], "stand": [sx - 0.1, sz + 0.95], "face": 180, "act": "sew"})
    # above it: spools of thread on pegs, all the colors in a row
    COL = ("#e5484d", "#f2793b", "#ffc62e", "#9ccb5a", "#3f9f86", "#4fa3dc", "#6a6fd0", "#b06ad0", "#f078a8")
    add([B(2.1, 0.84, 0.05, 0, 0, 0, "#f0d9bd", r=0.02), B(2.16, 0.05, 0.08, 0, 0.82, 0.01, OAK), B(2.16, 0.05, 0.08, 0, -0.03, 0.01, OAK)] + [part("cyl", [0.05, 0.12], [-0.92 + i * 0.23, 0.63 - j * 0.24 - 0.06, 0.12], COL[(i + j) % 9], n=8, e=[90, 0, 0]) for j in range(3) for i in range(9)] + [part("cyl", [0.028, 0.02], [-0.92 + i * 0.23, 0.63 - j * 0.24 - 0.01, 0.185], CR, n=6, e=[90, 0, 0]) for j in range(3) for i in range(9)], at=(sx, 1.42, Z + 0.08), id="spools")
    taps.append({"id": "spools", "label": "Thread", "at": [sx, 1.4, Z + 0.15], "box": [2.1, 0.85, 0.35], "stand": [sx - 0.3, -1.8], "face": 180, "act": "spools"})
    # rolls of cloth on the left wall, a dress form by the table (its dress is made by atelier.ts)
    add([B(1.9, 0.06, 0.5, 0, y, 0, OAK) for y in (0.1, 0.62, 1.14, 1.66)] + [B(0.06, 1.8, 0.5, s * 0.95, 0, 0, OAK) for s in (-1, 1)] + [part("cyl", [0.1, 0.62], [-0.78 + i * 0.222, 0.28 + j * 0.52 - 0.31, 0.02], c, n=10, e=[90, 0, 0]) for j in range(3) for i, c in enumerate([("#f6b9ae", "#8fb8a0", "#ffd45e", "#7f8fd0", TC, "#fffaf0", "#f078a8", "#4fa3dc"), ("#e5484d", "#fff0c9", "#3f9f86", "#b9a4e0", "#f2a05a", "#4a3b52", "#cfe6d2", "#ff9dc0"), ("#4a6fa8", "#ffc9d8", "#c9935c", "#9ccb5a", "#e8dcc8", "#d06a9a", "#ffe08a", "#6fc2b4")][j])]
        + [part("cyl", [0.03, 0.63], [-0.78 + i * 0.222, 0.28 + j * 0.52 - 0.315, 0.02], "#e8cfa8", n=6, e=[90, 0, 0]) for j in range(3) for i in range(8)], at=(-5.2, 0, -0.7), ry=90, block=[1.95, 0.55], id="rolls")
    taps.append({"id": "rolls", "label": "Fabrics", "icon": "k-fabric", "at": [-5.15, 0, -0.7], "box": [0.6, 1.9, 1.9], "stand": [-4.4, -0.6], "face": -90, "act": "rolls"})
    fx, fz = -2.72, -1.95
    add([C(0.2, 0.035, 0, 0, 0, OAK, n=16), C(0.022, 0.92, 0, 0.03, 0, OAK, n=8)] + move([L([[0.0, 0], [0.15, 0], [0.115, 0.14], [0.155, 0.32], [0.13, 0.44], [0.05, 0.5], [0.045, 0.56], [0, 0.57]], "#f3dcc4", seg=16), S(0.04, 0.04, 0.04, 0, 0.56, 0, OAK, n=8)], 0, 0.92, 0), at=(fx, fz), block=[0.5, 0.5])
    taps.append({"id": "form", "label": "Dress form", "at": [fx, 0, fz], "box": [0.75, 1.6, 0.6], "stand": [fx - 0.75, fz + 0.45], "face": 120, "act": "form"})
    # the rails for the show, a tall mirror, shoes in a row
    rx, rz = 2.98, -3.05
    add([C(0.02, 1.62, s * 0.7, 0, 0, GOLD, n=7) for s in (-1, 1)] + [part("cyl", [0.018, 1.46], [0, 1.62 - 0.73, 0], GOLD, n=7, e=[0, 0, 90]), B(1.5, 0.05, 0.42, 0, 0.1, 0, OAK, r=0.01)] + [q for i, (c, c2, k) in enumerate(((TC, CR, 0), ("#7f8fd0", GOLD, 2), ("#ffd45e", TC, 1), (SG, CR, 0), ("#4a6fa8", OAK, 3), (BL, "#e5484d", 0), ("#fffaf0", SG, 1), ("#b06ad0", GOLD, 2)))
        for q in frock(-0.6 + i * 0.17, 1.57, 0, c, c2, k, 58)] + [B(0.09, 0.07, 0.2, -0.55 + i * 0.13 + (i // 2) * 0.05, 0.15, 0.02, (TC, TC, "#ffd45e", "#ffd45e", "#7f8fd0", "#7f8fd0", CR, CR)[i], r=0.02) for i in range(8)], at=(rx, rz), block=[1.6, 0.6], id="rail")
    taps.append({"id": "rail", "label": "Clothes", "at": [rx, 0, rz], "box": [1.5, 1.75, 0.6], "stand": [rx + 0.75, -2.25], "face": 200, "act": "rail"})
    add([B(0.95, 2.0, 0.06, 0, 0.05, 0, GOLD, r=0.03), B(0.84, 1.88, 0.03, 0, 0.11, 0.03, "#d5ebf2", g="glass"), B(0.84, 1.88, 0.02, 0, 0.11, 0.015, "#bfdcE8".lower()), B(0.05, 0.9, 0.01, -0.14, 0.8, 0.05, "#ffffff", e=[0, 0, -20])] + [S(0.035, 0.035, 0.035, s * 0.47, 0.35 + i * 0.3, 0.05, "#fff1b8", n=7, g="glow") for s in (-1, 1) for i in range(6)], at=(5.3, -0.55), ry=-90, block=[1.0, 0.3])
    taps.append({"id": "mirror", "label": "Mirror", "icon": "mirror", "at": [5.25, 0, -0.55], "box": [0.4, 2.05, 1.0], "stand": [4.55, -0.55], "face": 90, "act": "twirl"})
    # the stairs down to the boutique
    d, t = way(4.72, Z, "go:boutique.atelier", "Go downstairs", "s-down", TC, CR, w=1.0); add(d); taps.append({**t, "stand": [4.72, -2.85]})
    # window seat side: a radio on a stool, a big fig tree, a jar of buttons, a work lamp
    add([C(0.24, 0.05, 0, 0.48, 0, OAK, n=16)] + [part("cyl", [0.016, 0.5], [math.sin(a) * 0.15, 0, math.cos(a) * 0.15], OAK, n=5) for a in (0, 2.1, 4.2)], at=(4.95, 1.0), block=[0.45, 0.45])
    add([B(0.4, 0.24, 0.16, 0, 0, 0, SG, r=0.04), C(0.075, 0.02, -0.1, 0.12 - 0.01, 0.08, CR, n=14, e=[90, 0, 0]), B(0.12, 0.05, 0.02, 0.09, 0.14, 0.08, "#ffe9a8", g="glow"), S(0.018, 0.018, 0.018, 0.05, 0.07, 0.09, GOLD, n=6), S(0.018, 0.018, 0.018, 0.13, 0.07, 0.09, GOLD, n=6), T(0.01, [[-0.15, 0.23, 0], [-0.12, 0.32, 0], [0.12, 0.32, 0], [0.15, 0.23, 0]], GOLD, n=2), C(0.005, 0.3, 0.16, 0.22, -0.05, GOLD, n=4, e=[0, 0, -20])], at=(4.95, 0.53, 1.0), ry=-55, id="radio")
    taps.append({"id": "radio", "label": "Radio", "icon": "music", "at": [4.95, 0.35, 1.0], "box": [0.6, 0.75, 0.6], "stand": [4.3, 1.2], "face": 100, "act": "radio"})
    add([C(0.24, 0.42, 0, 0, 0, TC, top=0.29, n=14), C(0.25, 0.02, 0, 0.41, 0, "soil", n=12), C(0.035, 0.9, 0, 0.4, 0, "#8a5b46", n=7)] + [F("leaf", 0.3, 0.5, 0.012, math.sin(a) * 0.24, 1.0 + i * 0.09, math.cos(a) * 0.2, ("#4f8f6a", "#6aa97c")[i % 2], n=2, e=[0, math.degrees(a), 0] if i % 3 == 0 else [-24, math.degrees(a), 18 * (-1) ** i], g="sway") for i, a in enumerate([j * 2.4 for j in range(11)])], at=(-5.0, 1.05), block=[0.55, 0.55])
    add([C(0.12, 0.26, 0, 0, 0, "#dff0f4", n=12, f="gloss"), C(0.125, 0.04, 0, 0.26, 0, GOLD, n=12)] + [C(0.03, 0.014, math.cos(i * 2.4) * 0.085, 0.03 + i * 0.019, math.sin(i * 2.4) * 0.085, COL[i % 9], n=7, e=[70, i * 137, 0]) for i in range(12)], at=(-3.4, 0.48, 1.55), id="jar")
    add([C(0.3, 0.05, 0, 0.43, 0, OAK, n=18), C(0.03, 0.43, 0, 0, 0, OAK, n=7), C(0.2, 0.03, 0, 0, 0, OAK, n=14), S(0.1, 0.07, 0.1, 0.15, 0.47, -0.08, TC, n=10)] + [C(0.004, 0.09, 0.15 + math.cos(a) * 0.05, 0.57, -0.08 + math.sin(a) * 0.05, "#e8eef2", n=4) for a in (0, 1.6, 3.1, 4.7)] + [S(0.013, 0.013, 0.013, 0.15 + math.cos(a) * 0.05, 0.655, -0.08 + math.sin(a) * 0.05, c, n=5) for a, c in ((0, "#ffd45e"), (1.6, "#4fa3dc"), (3.1, CR), (4.7, "#f078a8"))], at=(-3.4, 1.55), block=[0.6, 0.6])
    taps.append({"id": "jar", "label": "Buttons", "at": [-3.4, 0.4, 1.55], "box": [0.7, 0.6, 0.7], "stand": [-3.4, 0.75], "face": 0, "act": "jar"})
    # a rug under the models, and a loose red thread at the end of the beam
    add([B(2.7, 0.014, 1.3, 0, 0, 0, SG, r=0.005), B(2.5, 0.018, 1.1, 0, 0, 0, "#dcebdf", r=0.005), B(2.3, 0.021, 0.9, 0, 0, 0, SG, r=0.005)], at=(3.25, -1.5))
    add([T(0.012, [[0, 1.0, 0], [0.03, 0.7, 0.01], [-0.03, 0.4, 0], [0.04, 0.12, 0.01], [0, 0, 0]], "#e5484d", n=3), O(0.035, 0.01, 0, -0.03, 0, "#e5484d", n=9)], at=(-2.55, 1.45, -2.45), id="thread")
    taps.append({"id": "thread", "label": "Red thread", "at": [-2.55, 1.3, -2.45], "box": [0.4, 1.2, 0.4], "stand": [-3.2, -1.65], "face": 150, "act": "thread"})
    return {"id": "atelier", "name": "Sewing loft", "icon": "scissors", "kind": "room", "area": [-5.0, -3.0, 5.0, 3.3], "room": {"w": W, "d": D_, "h": H, "wall": "#fbf1e4", "wall2": "#fbf1e4", "wallPat": "plain", "floor": "#dcb183", "floor2": "#cf9f6e", "floorPat": "planks", "trim": "white"},
        "view": {"tall": 4.7, "wide": 3.8, "pitch": 14, "y": 1.6}, "arrive": {"start": {"at": [4.7, -2.7]}, "boutique": {"at": [4.7, -2.7]}}, "props": props, "taps": taps,
        "lamps": [{"at": [0, 2.6, -2.0], "col": "#ffdcb0", "r": 3.4, "always": True}, {"at": [-4.0, 2.4, -2.2], "col": "#ffd9a0", "r": 3.2}, {"at": [3.4, 2.4, -2.0], "col": "#ffd9a0", "r": 3.2}, {"at": [0, 2.6, 1.0], "col": "#ffe0c0", "r": 3.4}, {"at": [-4.2, 2.2, 1.0], "col": "#ffcf9a", "r": 2.8}]}


# ---------------------------------------------------------------- showhome
# Four rooms in four styles. A piece is [item, x, height, z from the back wall, turn, its color in each of the three looks]; showhome.ts builds and recolors them.
SETS = [
    {"id": "cloud", "x": -7.9, "wall": ["chalkwash", [["#f1e8da", "#dccbb4"], ["#c3cab0", "#a3ad8c"], ["#ecc9bd", "#d6a496"]]], "floor": ["softpile", [["#ece1d0", "#cfbea6"], ["#d5c4b2", "#b39d88"], ["#e6c3b8", "#cb9e92"]]], "dots": [["#f2e8d8", "#f1dc9f"], ["#b4bf9f", "#f5ecdd"], ["#d2a084", "#6a4637"]],
     "l": [["sm-checker-rug-large", 0.05, 0, 1.75, 0, 0, 1, 4], ["sm-puff-sofa", -0.05, 0, 0.72, 0, 0, 3, 5], ["sm-tub-chair", 1.42, 0, 1.75, -62, 2, 0, 4], ["sm-pebble-table", -0.1, 0, 1.78, 0, 0, 1, 3], ["sm-ceramic-trio", -0.12, 0.35, 1.78, 0, 2, 0, 5], ["sm-arch-shelf", -1.58, 0, 0.24, 0, 0, 1, 2], ["sm-hourglass-stool", 1.45, 0, 0.5, 0, 1, 2, 3], ["sm-glass-mushroom", 1.45, 0.48, 0.5, 0, 1, 3, 2], ["sm-paper-lantern", -0.1, 3.22, 1.5, 0, 0, 3, 2]], "lamp": [1.45, 0.85, 0.5]},
    {"id": "disco", "x": -3.5, "wall": ["supergraphic", [["#f1dfbd", "#a8482a"], ["#f0e2c2", "#7c7a3c"], ["#f3dfd0", "#5b3446"]]], "floor": ["softpile", [["#c57a45", "#9a5529"], ["#8a8750", "#66643a"], ["#8a5a3c", "#643d27"]]], "dots": [["#c8662c", "#f0dfbd"], ["#7c7a3c", "#e3cda2"], ["#5b3446", "#d79a3c"]],
     "l": [["sc-sunburst-rug-large", -0.1, 0, 2.0, 0, 0, 2, 3], ["sc-slouch-sofa", -0.66, 0, 1.0, 0, 1, 2, 6], ["sc-burl-table", -0.35, 0, 2.05, 0, 0, 5, 3], ["sc-globe-lamp", -0.6, 0.38, 2.0, 0, 1, 4, 0], ["sc-record-console", 1.27, 0, 0.32, 0, 0, 0, 3], ["sc-record-wall", 1.27, 1.95, 0.03, 0, 0, 1, 3], ["sc-bubble-chair", 1.6, 0, 1.75, -48, 4, 4, 5], ["sc-leopard-pouf", 0.35, 0, 2.8, 0, 0, 1, 3], ["sc-saucer-pendant", -0.3, 3.22, 1.6, 0, 1, 4, 3]], "lamp": [-0.6, 0.7, 2.0]},
    {"id": "palazzo", "x": 0.9, "wall": ["awning", [["#fbf3e2", "#58b5b6"], ["#fbf3e2", "#f0b2b0"], ["#fbf3e2", "#ecc75f"]]], "floor": ["checker", [["#f6ead2", "#d9603f"], ["#efe6d6", "#3f5f55"], ["#e9eee9", "#3f6f9c"]]], "dots": [["#4fb3b5", "#e0472f"], ["#f0a9b0", "#2f8a63"], ["#2f59ad", "#f2cb52"]],
     "l": [["pp-cabana-rug-large", 0, 0, 1.85, 0, 1, 3, 2], ["pp-checker-table", 0, 0, 1.8, 0, 0, 4, 3], ["pp-shell-chair", -0.86, 0, 1.8, 90, 0, 3, 5], ["pp-shell-chair", 0.86, 0, 1.8, -90, 0, 3, 5], ["pp-tomato-bowl", 0, 0.75, 1.8, 0, 0, 1, 3], ["pp-wave-sideboard", -0.15, 0, 0.35, 0, 1, 2, 3], ["pp-stack-lamp", 0.35, 0.8, 0.35, 0, 0, 3, 2], ["pp-petal-mirror", 1.35, 2.0, 0.03, 0, 0, 1, 3], ["pp-lemon-tree", -1.68, 0, 0.55, 0, 1, 3, 2], ["pp-cabana-chair", 1.52, 0, 0.72, -32, 0, 3, 2], ["pp-glass-chandelier", 0, 3.22, 1.6, 0, 0, 1, 3]], "lamp": [0, 2.4, 1.6]},
    {"id": "cherry", "x": 5.3, "wall": ["ticking", [["#fbf1e4", "#a23a48"], ["#fbeee6", "#d08d86"], ["#f3e4da", "#5b3446"]]], "floor": ["softpile", [["#7d2a36", "#5c1a26"], ["#e6c3b8", "#cb9e92"], ["#d5c4b2", "#b39d88"]]], "dots": [["#8e1d30", "#e6bcb2"], ["#e6bcb2", "#f6ecdc"], ["#5c3a4d", "#f0dfb0"]],
     "l": [["cc-gingham-rug-large", -0.2, 0, 1.75, 0, 0, 2, 1], ["cc-scallop-bed", -0.4, 0, 1.12, 0, 0, 2, 5], ["cc-lacquer-nightstand", -1.52, 0, 0.3, 0, 0, 3, 4], ["cc-pleat-table-lamp", -1.52, 0.54, 0.3, 0, 0, 2, 1], ["cc-lacquer-nightstand", 0.76, 0, 0.3, 0, 0, 3, 4], ["cc-peony-vase", 0.76, 0.54, 0.3, 0, 0, 3, 4], ["cc-print-set", 1.0, 1.95, 0.06, 0, 0, 3, 1], ["cc-star-vanity", 1.84, 0, 1.45, -90, 0, 3, 4], ["cc-ribbon-stool", 1.3, 0, 1.45, 90, 1, 2, 5], ["cc-skirt-pendant", -0.4, 3.22, 1.5, 0, 0, 2, 1]], "lamp": [-1.52, 0.95, 0.3]}]


def showhome():
    """A long bright gallery with four rooms to walk into, each with its own front: a cloud, round steps, a striped awning, a bow."""
    props, taps, add = room()
    W, D_, H, Z = 20.4, 7.2, 3.9, -3.6
    IV, SAND, OAK, BR, SG = "#fbf5ea", "#e8d9c3", "#c99a66", GOLD, "#9fb8a6"
    R = 4.4; low = lambda x, z, w, d: add([B(0.1, 0.02, 0.1, 0, 0, 0, OAK)], at=(x, z), block=[w, d], shadow=False)
    FR = ("#fffaf2", "#d9682f", "#4fb3b5", "#e6bcb2")
    for i, s in enumerate(SETS):
        x = s["x"]; c = FR[i]
        # side walls, the front beam, a beam that carries the lamp and a brass edge on the floor
        add([B(0.16, 3.3, 1.5, x + e * R / 2, 0, Z + 0.75, IV) for e in ((-1, 1) if i == 3 else (-1,))] + [B(R + 0.16, 0.5, 0.18, x, 3.15, Z + 1.5, IV), B(R - 0.2, 0.05, 0.05, x, 3.22, Z + 1.55 if i else Z + 1.45, OAK), B(R - 0.16, 0.022, 0.05, x, 0, Z + 3.32, BR)])
        if i == 0: f = [S(0.36 + 0.1 * (k % 2), 0.26 + 0.08 * (k % 2), 0.12, x - 1.8 + k * 0.6, 3.3, Z + 1.58, c, n=12) for k in range(7)] + [S(0.045, 0.045, 0.045, x - 1.8 + k * 0.6, 3.26, Z + 1.73, "#fff1b8", n=7, g="glow") for k in range(7)]
        elif i == 1: f = [B(R - 0.2, 0.42, 0.06, x, 3.19, Z + 1.6, c)] + [q for k in range(9) for q in (C(0.19, 0.03, x - 1.84 + k * 0.46, 3.38, Z + 1.64, ("#f0dfbd", "#7c7a3c", "#e6a24a")[k % 3], n=18, e=[90, 0, 0]), C(0.1, 0.045, x - 1.84 + k * 0.46, 3.38, Z + 1.645, ("#7d4a2b", "#f0dfbd", "#a8432a")[k % 3], n=14, e=[90, 0, 0]))]
        elif i == 2: f = [q for k in range(12) for q in (part("box", [0.35, 0.72, 0.03], [x - 1.93 + k * 0.351, 2.98, Z + 1.75], c if k % 2 else "#fbf3e2", e=[32, 0, 0]), F("half", 0.35, 0.24, 0.03, x - 1.93 + k * 0.351, 3.03, Z + 1.96, c if k % 2 else "#fbf3e2", n=5, e=[180, 0, 0]))]
        else: f = [B(R - 0.2, 0.42, 0.06, x, 3.19, Z + 1.6, "#8e1d30"), F("bow", 1.1, 0.72, 0.14, x, 3.42, Z + 1.7, c, n=5)] + [T(0.035, [[x + e * 0.5, 3.42, Z + 1.68], [x + e * 1.2, 3.12, Z + 1.7], [x + e * 2.05, 3.4, Z + 1.68]], c, n=5) for e in (-1, 1)] + [S(0.05, 0.05, 0.05, x + e * (0.95 + k * 0.5), 3.52, Z + 1.66, "#fff1b8", n=7, g="glow") for e in (-1, 1) for k in range(3)]
        add(f)
        for e in ((-1, 1) if i == 3 else (-1,)): low(x + e * R / 2, Z + 0.75, 0.3, 1.5)
        # a little stand with three pots of paint, and a price tag on a pole
        dots = s["dots"]
        add([C(0.025, 0.84, 0, 0, 0, BR, n=7), C(0.17, 0.03, 0, 0, 0, BR, n=16), B(0.52, 0.03, 0.2, 0, 0.84, 0, OAK, r=0.01)] + [q for k in range(3) for q in (C(0.066, 0.11, -0.16 + k * 0.16, 0.87, 0, "#e9edf0", n=12), C(0.055, 0.012, -0.16 + k * 0.16, 0.975, 0, dots[k][0], n=12), B(0.05, 0.05, 0.02, -0.16 + k * 0.16, 0.895, 0.062, dots[k][1]), T(0.005, [[-0.225 + k * 0.16, 0.95, 0], [-0.16 + k * 0.16, 1.05, 0], [-0.095 + k * 0.16, 0.95, 0]], "#b7bec4", n=2))], at=(x - 1.85, Z + 3.5), block=[0.4, 0.3], id=f"paint{i}")
        taps.append({"id": f"paint{i}", "label": "New colors", "icon": "paint", "at": [x - 1.85, 0.5, Z + 3.5], "box": [0.6, 0.65, 0.4], "stand": [x - 1.3, Z + 3.95], "face": 200, "act": f"paint{i}"})
        add([C(0.02, 1.2, 0, 0, 0, BR, n=7), C(0.14, 0.025, 0, 0, 0, BR, n=14), B(0.3, 0.36, 0.025, 0.02, 0.98, 0.02, "#ffd76a", r=0.02, e=[0, 0, -8]), C(0.022, 0.03, 0.0, 1.27, 0.022, IV, n=8, e=[90, 0, 0]), F("heart", 0.15, 0.14, 0.012, 0.03, 1.13, 0.045, "#ffffff", n=3)], at=(x + 1.8, Z + 3.5), block=[0.3, 0.3], id=f"tag{i}")
        taps.append({"id": f"tag{i}", "label": "Buy a piece", "icon": "s-tag", "at": [x + 1.8, 0.5, Z + 3.5], "box": [0.45, 0.9, 0.35], "stand": [x + 1.2, Z + 4.0], "face": 180, "act": f"tag{i}"})
        # what stands on the floor blocks the way
        SIZE = {"sm-puff-sofa": (2.2, 0.95), "sm-tub-chair": (0.85, 0.85), "sm-pebble-table": (1.05, 0.65), "sm-arch-shelf": (1.0, 0.4), "sm-hourglass-stool": (0.4, 0.4), "sc-burl-table": (1.25, 0.7), "sc-record-console": (1.6, 0.5), "sc-bubble-chair": (1.0, 0.95), "sc-leopard-pouf": (0.45, 0.45), "pp-checker-table": (1.0, 1.0), "pp-shell-chair": (0.45, 0.45), "pp-wave-sideboard": (1.6, 0.5), "pp-lemon-tree": (0.6, 0.6), "pp-cabana-chair": (0.75, 0.75), "cc-scallop-bed": (1.68, 2.1), "cc-lacquer-nightstand": (0.48, 0.45), "cc-star-vanity": (0.5, 1.2), "cc-ribbon-stool": (0.42, 0.42)}
        for q in s["l"]:
            if q[0] in SIZE: low(x + q[1], Z + q[3], *SIZE[q[0]])
            if q[0] == "sc-slouch-sofa": low(x + q[1], Z + 0.62, 2.7, 0.9); low(x + q[1] - 0.9, Z + 1.4, 0.9, 0.9)
    def seat(i, name, p, ry, at, bx, stand, pose="sit"):
        x = SETS[i]["x"]; taps.append({"id": f"seat{i}{'b' if any(t['id'] == f'seat{i}' for t in taps) else ''}", "label": name, **({} if any(t["id"] == f"seat{i}" for t in taps) else {"icon": "s-bed" if pose == "lie" else "seat"}), "at": [x + at[0], 0, Z + at[1]], "box": bx, "stand": [x + stand[0], Z + stand[1]], "act": "sit", "seat": {"p": [round(x + p[0], 3), p[1], round(Z + p[2], 3)], "ry": ry, "pose": pose}})
    seat(0, "Try the sofa", [0.37, 0.45, 0.86], 0, [-0.05, 0.72], [2.1, 0.85, 0.9], [0.75, 1.55]); seat(0, "Try the chair", [1.30, 0.45, 1.82], -62, [1.42, 1.75], [0.8, 0.8, 0.8], [1.2, 2.55])
    seat(1, "Try the sofa", [-0.66, 0.42, 0.72], 0, [-0.66, 0.9], [2.6, 0.8, 1.2], [0.72, 1.6]); seat(1, "Swing", [1.56, 0.86, 1.79], -48, [1.6, 1.75], [1.0, 1.9, 0.9], [1.1, 2.75])
    seat(2, "Try a chair", [-0.8, 0.51, 1.8], 90, [-0.86, 1.8], [0.5, 0.9, 0.5], [-1.25, 2.5]); seat(2, "Try the chair", [1.47, 0.45, 0.8], -32, [1.52, 0.72], [0.8, 0.8, 0.8], [1.5, 1.6])
    seat(3, "Try the bed", [-0.4, 0.52, 1.27], 0, [-0.4, 1.12], [1.7, 1.1, 2.1], [0.75, 1.6], "lie"); seat(3, "Sit at the mirror", [1.34, 0.46, 1.45], 90, [1.5, 1.45], [0.9, 1.5, 0.9], [1.2, 2.2])
    for i, s in enumerate(SETS): lx, ly, lz = s["lamp"]; taps.append({"id": f"lamp{i}", "label": "Lamp", "at": [s["x"] + lx, max(0, ly - 0.4), Z + lz + 0.05], "box": [0.42, 0.6, 0.4], "stand": [s["x"] + (0.75, 0.6, 0.6, -1.5)[i], Z + (1.3, 2.9, 2.7, 2.6)[i]], "face": 180, "act": f"lamp{i}"})
    taps.append({"id": "record", "label": "Play a record", "icon": "music", "at": [SETS[1]["x"] + 1.27, 0.1, Z + 0.35], "box": [1.5, 1.0, 0.45], "stand": [SETS[1]["x"] + 0.98, Z + 1.05], "face": 180, "act": "record"})
    taps.append({"id": "lemons", "label": "Lemon tree", "at": [SETS[2]["x"] - 1.68, 0.4, Z + 0.55], "box": [0.7, 1.2, 0.7], "stand": [SETS[2]["x"] - 1.35, Z + 1.3], "face": 200, "act": "lemons"})
    # the stairs end: a tall window with the roofs of the town, a door, the desk of the woman who arranges all this
    dx = 8.85
    d, t = way(9.35, Z, "go:furniture.showhome", "Go downstairs", "s-down", SG, IV, w=1.0); add(d); taps.append(t)
    add([F("arch", 1.0, 2.5, 0.08, 8.15, 1.95, Z + 0.05, OAK, n=12), F("arch", 0.86, 2.34, 0.05, 8.15, 1.93, Z + 0.09, NIGHT, n=12, g="pane"), B(0.04, 2.3, 0.05, 8.15, 0.78, Z + 0.13, IV), B(0.84, 0.04, 0.05, 8.15, 1.7, Z + 0.13, IV), B(1.1, 0.06, 0.2, 8.15, 0.68, Z + 0.12, OAK)] + [B(w, h, 0.02, 8.15 + a, 0.78, Z + 0.115, c) for a, w, h, c in ((-0.28, 0.24, 0.5, "#c98a72"), (-0.02, 0.22, 0.72, "#8fa0b8"), (0.25, 0.26, 0.42, "#d9b38a"))])
    add([B(1.5, 0.84, 0.55, 0, 0, 0, SG, r=0.03), B(1.6, 0.06, 0.65, 0, 0.84, 0, OAK, r=0.01)] + [B(0.03, 0.7, 0.02, -0.65 + i * 0.145, 0.07, 0.285, "#b7ccbc") for i in range(10)] + [B(0.36, 0.02, 0.26, -0.4, 0.9, 0.08, IV, e=[0, 12, 0]), C(0.05, 0.1, 0.6, 0.9, -0.1, "#fffaf2", n=10)] + [part("cyl", [0.006, 0.16], [0.6 + (i - 1) * 0.02, 0.95, -0.1], c, n=4, e=[0, 0, (1 - i) * 9]) for i, c in enumerate(("#e0472f", "#4fb3b5", "#8e1d30"))], at=(7.95, 0.5), ry=0, block=[1.6, 0.7])
    # a model of a house, open at the front, with four tiny rooms that light up
    add([B(0.62, 0.02, 0.36, 0, 0, 0, OAK), B(0.62, 0.5, 0.02, 0, 0.02, -0.17, "#f7e6d4"), B(0.02, 0.5, 0.36, -0.3, 0.02, 0, IV), B(0.02, 0.5, 0.36, 0.3, 0.02, 0, IV), B(0.02, 0.5, 0.34, 0, 0.02, 0, IV), B(0.6, 0.02, 0.34, 0, 0.26, 0, IV)] + [part("box", [0.42, 0.025, 0.42], [e * 0.165, 0.615, 0], "#c8553f", e=[0, 0, -e * 36]) for e in (-1, 1)]
        + [B(0.27, 0.22, 0.012, a, b, -0.155, c) for a, b, c in ((-0.15, 0.03, "#58b5b6"), (0.15, 0.03, "#d9682f"), (-0.15, 0.28, "#e6bcb2"), (0.15, 0.28, "#c3cab0"))] + [B(0.13, 0.06, 0.09, a, b, -0.05, c, r=0.01) for a, b, c in ((-0.16, 0.04, "#e0472f"), (0.16, 0.04, "#7c7a3c"), (-0.15, 0.28, "#8e1d30"), (0.15, 0.28, "#fffaf2"))], at=(8.2, 0.9, 0.45), ry=-14, id="house")
    taps.append({"id": "house", "label": "Tiny house", "at": [8.2, 0.88, 0.5], "box": [0.75, 0.75, 0.45], "stand": [8.1, 1.35], "face": 180, "act": "house"})
    # in the aisle: a round bench with flowers in the middle, a tower of cloth samples that spins
    add([C(0.85, 0.4, 0, 0, 0, "#e9c9b0", n=30), C(0.9, 0.08, 0, 0.38, 0, "#fff3e2", n=30, r=0.02), C(0.36, 0.42, 0, 0.44, 0, OAK, n=18), C(0.32, 0.02, 0, 0.85, 0, "soil", n=14)] + [S(a, a * 0.8, a, x, 0.84 + y, z, c, n=8, g="sway") for a, x, y, z, c in ((0.17, -0.12, 0, 0.1, "#7f9f74"), (0.18, 0.14, 0, 0.02, "#94b487"), (0.16, 0, 0.03, -0.14, "#7f9f74"))] + [F("flower", 0.15, 0.15, 0.02, x, y, z, c, n=1, e=[-30, x * 60, 0], g="sway") for x, y, z, c in ((-0.18, 1.12, 0.2, "#fffaf2"), (0.05, 1.16, 0.18, "#f2cb52"), (0.22, 1.13, 0.12, "#e6bcb2"), (-0.05, 1.2, 0.0, "#e0472f"), (0.12, 1.2, -0.08, "#fffaf2"), (-0.2, 1.17, -0.02, "#f2cb52"))], at=(-1.3, 1.95), block=[1.85, 1.85])
    taps.append({"id": "bench", "label": "Sit down", "at": [-0.6, 0, 1.95], "box": [0.6, 0.55, 1.2], "stand": [-0.1, 1.95], "act": "sit", "seat": {"p": [-0.68, 0.46, 2.0], "ry": 90}})
    add([C(0.2, 0.03, 0, 0, 0, BR, n=16), C(0.018, 1.45, 0, 0, 0, BR, n=7), S(0.05, 0.05, 0.05, 0, 1.44, 0, BR, n=8)] + [q for j in range(4) for i in range(5) for q in move([B(0.2, 0.26, 0.012, 0, 0, 0.17, ("#d9682f", "#58b5b6", "#e6bcb2", "#c3cab0", "#7c7a3c", "#8e1d30", "#f1dc9f", "#2f59ad", "#5b3446", "#f0a9b0")[(j * 3 + i) % 10])], 0, 0.22 + j * 0.3, 0, 1, i * 72 + j * 36)], at=(3.1, 1.5), block=[0.5, 0.5], id="cloths")
    taps.append({"id": "cloths", "label": "Cloth samples", "at": [3.1, 0, 1.5], "box": [0.5, 1.5, 0.5], "stand": [2.55, 1.85], "face": 120, "act": "cloths"})
    return {"id": "showhome", "name": "Show rooms", "icon": "s-sofa", "kind": "room", "area": [-9.7, -3.1, 9.7, 3.1], "room": {"w": W, "d": D_, "h": H, "wall": "#f6ecdf", "wall2": "#f6ecdf", "wallPat": "plain", "floor": "#ead9c0", "floor2": "#ddc7a8", "floorPat": "herringbone", "trim": "white"},
        "view": {"tall": 4.6, "wide": 4.1, "pitch": 14, "y": 1.55}, "arrive": {"start": {"at": [9.25, -2.35]}, "furniture": {"at": [9.25, -2.35]}}, "props": props, "taps": taps,
        "lamps": [{"at": [s["x"], 2.5, -1.7], "col": c, "r": 3.0} for s, c in zip(SETS, ("#ffe6c8", "#ffcf9a", "#ffe2b8", "#ffd8c0"))] + [{"at": [8.7, 2.5, -1.0], "col": "#ffe0b8", "r": 3.2}, {"at": [0.6, 2.8, 1.8], "col": "#ffe6cc", "r": 3.6}]}


def items():
    """Her own bouquet, in a vase. It comes home in her flowers' colors (slots a, b, c) and a vase like the paper (d)."""
    p = [L([[0, 0], [0.055, 0], [0.085, 0.04], [0.09, 0.1], [0.06, 0.17], [0.052, 0.19], [0.066, 0.215], [0.05, 0.21], [0.03, 0.17]], "d", seg=16, f="gloss"), O(0.056, 0.01, 0, 0.18, 0, "#fff0dc", n=14, e=[90, 0, 0]), F("bow", 0.12, 0.09, 0.016, 0, 0.175, 0.068, "#fff0dc", n=4)]
    for i in range(11):
        a = i * 2.39996 + 0.6; t = math.radians(min(64, 19 * math.sqrt(i))); R = 0.23 - (i % 3) * 0.01
        x, y, z = math.sin(a) * math.sin(t) * R, 0.2 + math.cos(t) * R, math.cos(a) * math.sin(t) * R; c = "aabacbabcba"[i]
        p.append(T(0.004, [[0, 0.19, 0], [x, y - 0.02, z]], "#5f8f62", n=2))
        if c == "a": p += [S(0.05, 0.044, 0.05, x, y - 0.04, z, "a", n=9, f="plush", g="sway"), S(0.03, 0.026, 0.03, x, y + 0.005, z, "a", n=7, g="sway")]
        elif c == "b": p += [S(0.046, 0.026, 0.046, x, y - 0.02, z, "b", n=9, g="sway"), S(0.02, 0.016, 0.02, x, y + 0.016, z, "#fff0b8", n=7, g="sway")]
        else: p += [S(0.021, 0.021, 0.021, x + dx, y - 0.02 + dy, z + dz, "c", n=6, g="sway") for dx, dy, dz in ((0, 0.03, 0), (0.028, 0, 0.01), (-0.024, 0.005, 0.016), (0.004, -0.012, -0.026))]
    p += [part("ball", [0.03, 0.008, 0.07], [math.sin(a) * 0.13, 0.225 + 0.03 * (i % 2), math.cos(a) * 0.13], ("#5f8f62", "#7fae83")[i % 2], n=6, e=[18, math.degrees(a), 0], g="sway") for i in range(8) for a in (i * 0.785 + 0.3,)]
    data = os.path.join(FOLDER, "..")
    # a picture book from the book shop, one color for each story; it can be read at home
    q = [B(0.27, 0.3, 0.05, 0, 0, 0, "a", r=0.01, e=[-9, 0, 0]), B(0.25, 0.28, 0.046, 0.012, 0.01, 0.001, "#fffaf0", e=[-9, 0, 0]), B(0.2, 0.21, 0.054, 0.008, 0.045, 0, "b", r=0.01, e=[-9, 0, 0]), F("star", 0.12, 0.12, 0.012, 0.008, 0.15, 0.029, "c", n=3, e=[-9, 0, 0]), B(0.03, 0.12, 0.09, 0, 0, -0.05, "a", e=[24, 0, 0])]
    json.dump(rnd([{"id": "city-bouquet", "name": "My bouquet", "cat": "green", "styles": ["cottage", "classic", "pastel", "paris"], "place": "small", "size": [0.5, 0.5, 0.5], "cols": "city-bouquet", "tap": "bloom", "parts": p},
        {"id": "city-storybook", "name": "Picture book", "cat": "small", "styles": ["cottage", "classic", "kids"], "place": "small", "size": [0.28, 0.31, 0.14], "cols": "city-storybook", "tap": "read", "parts": q}]), open(os.path.join(data, "items-city.json"), "w"), separators=(",", ":"))
    json.dump({"city-bouquet": [["#ffb3c6", "#d92b48", "#ffffff", "#8fd0c0"], ["#ffb81f", "#ffffff", "#a070e0", "#7fa8f5"], ["#fff0d2", "#ffb3c6", "#ffffff", "#d2a878"], ["#c79bff", "#7fa8f5", "#ffffff", "#fffaf2"], ["#e2662e", "#ffc62e", "#d92b48", "#3a3348"], ["#d92b48", "#ffffff", "#d92b48", "#2f7d5b"]],
        "city-storybook": [["#3b4a8c", "#5a6cb8", "#ffe9a8"], ["#e0344f", "#fff4e6", "#e0344f"], ["#3f8f86", "#ffd98a", "#c98a52"], ["#7f95b3", "#c9d6e2", "#ffc62e"]]}, open(os.path.join(data, "colors-city.json"), "w"), separators=(",", ":"))


PLACES = [florist, bookshop, atelier, showhome]
if __name__ == "__main__":
    json.dump([{k: v for k, v in s.items() if k != "dots"} for s in SETS], open(os.path.join(FOLDER, "..", "showhome.json"), "w"), separators=(",", ":"))
    items()
    for f in PLACES:
        q = f(); q["icon"] = "t-" + q["icon"] if not q["icon"].startswith(("k-", "s-", "h-")) else q["icon"]
        save(os.path.join(FOLDER, f"{q['id']}.json"), q)
