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
FL = {"spring": ("#ff8fb8", "#ffd447", "#b48cf0", "#ffffff", "#ff7f9f", "#fff1b0", "#d9a6ff"), "summer": ("#ff9d8a", "#ffc62e", "#8fb0ff", "#ffffff", "#e0344f", "#b48cf0", "#ffc0cf"),
      "autumn": ("#e8743b", "#f5b832", "#a35fc0", "#fff1d6", "#c8433f", "#f0954a", "#d98aa8"), "winter": ("#d8283f", "#ffffff", "#8fb7e8", "#f4e9ff", "#b5202f", "#ffffff", "#ffc0cf")}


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
    for s in ALL: add([S(0.055, 0.05, 0.05, wx + math.cos(a) * 2.34, 2.5 + math.sin(a) * 1.5, Z + 0.24, FL[s][i % 3], n=6, g="sway") for i in range(15) for a in ((i + 0.5) / 15 * math.pi,)], season=[s])
    # three steps of buckets under the window
    step = [B(3.9, 0.3, 0.42, wx, 0, -1.72, WD), B(3.9, 0.62, 0.42, wx, 0, -2.14, "#a9754a"), B(3.9, 0.94, 0.42, wx, 0, -2.56, WD)] + [B(3.98, 0.045, 0.46, wx, y, z, "#d8a878") for y, z in ((0.29, -1.72), (0.61, -2.14), (0.93, -2.56))]
    row = lambda n, j: [wx - 1.68 + (i + 0.5 * (j % 2)) * 3.36 / (n - 0.5) for i in range(n)]
    for j, (y, z) in enumerate(((0.335, -1.72), (0.655, -2.14), (0.975, -2.56))):
        for i, x in enumerate(row(6, j)): step += pail(x, y, z, ("#e9f0f2", "#8fd0c0", "#f7b9c4", "#ffd98a")[(i * 3 + j) % 4])
    add(step)
    add([B(0.1, 0.05, 0.1, 0, 0, 0, WD)], at=(wx, -2.14), block=[4.0, 1.34], shadow=False)
    for s in ALL:
        q = []
        for j, (y, z) in enumerate(((0.335, -1.72), (0.655, -2.14), (0.975, -2.56))):
            for i, x in enumerate(row(6, j)): q += bunch(x, y + 0.27, z, FL[s][(i * 2 + j * 3) % 7], 1.0, (i + j * 2) % 4, 5, ("leaf", "leafd", "tree")[(i + j) % 3])
        add(q, season=[s])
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
    def basket(x, y, z, c, k=1.0): return [T(0.008, [[x + dx * 0.24 * k, y + 0.12, z + dz * 0.24 * k], [x, y + 0.72, z]], WD, n=1) for dx, dz in ((-1, 0), (0.6, 0.8), (0.6, -0.8))] + [C(0.007, 3.9 - y - 0.72, x, y + 0.72, z, WD, n=4), D(0.25 * k, 0.2 * k, 0.25 * k, x, y + 0.14, z, "#b98456", n=12, e=[180, 0, 0])]
    def spill(x, y, z, c, k=1.0): return [S(0.27 * k, 0.15 * k, 0.26 * k, x, y + 0.04, z, "hedge", n=9, g="sway")] + [S(0.055, 0.17 + 0.05 * (i % 3), 0.05, x + math.cos(a) * 0.24 * k, y - 0.24 - 0.06 * (i % 3), z + math.sin(a) * 0.24 * k, ("tree2", "leaf")[i % 2], n=5, g="sway") for i in range(8) for a in (i * 0.785,)] + [S(0.055, 0.05, 0.055, x + math.cos(a) * 0.24 * k, y + 0.03 + 0.1 * (i % 2), z + math.sin(a) * 0.24 * k, c, n=6, g="sway") for i in range(9) for a in (i * 0.7 + 0.2,)]
    HB = ((-2.95, 2.6, -1.1), (-1.6, 2.95, -0.5), (0.35, 2.85, -0.7), (1.35, 2.5, -1.35), (-3.2, 2.55, 1.4), (3.9, 2.55, 0.4))
    add([q for x, y, z in HB for q in basket(x, y, z, 0)])
    for s in ALL: add([q for i, (x, y, z) in enumerate(HB) for q in spill(x, y, z, FL[s][(i * 2) % 7])], season=[s])
    taps.append({"id": "basket", "label": "Petals", "at": [0.35, 2.2, -0.7], "box": [0.8, 1.1, 0.8], "stand": [0.35, -0.4], "face": 180, "act": "basket"})
    # a small table to sit at, with a paper to wrap
    add([C(0.36, 0.04, 0, 0.7, 0, "#e9f0f2", n=22), O(0.36, 0.014, 0, 0.72, 0, "#2f5d50", n=22, e=[90, 0, 0]), C(0.03, 0.7, 0, 0, 0, "#2f5d50", n=8), C(0.2, 0.03, 0, 0, 0, "#2f5d50", n=16)] + pot(0.02, 0.74, 0, 0.55, BL) + bunch(0.02, 0.84, 0, "#ffd447", 0.55, 1, 4), at=(3.75, 1.75), block=[0.7, 0.7])
    props.append(prop(use="cafe-chair", at=(3.0, 1.85), ry=80, col=["#f7b9c4", "#2f5d50"]))
    taps.append({"id": "chair", "label": "Sit down", "icon": "seat", "at": [3.0, 0, 1.85], "box": [0.6, 1.0, 0.6], "stand": [2.6, 2.35], "act": "sit", "seat": {"p": [3.02, 0.46, 1.85], "ry": 55}})
    # buckets on the floor in front of the counter, and strings of little lights
    add([*pail(-0.3, 0, 0, "#ffd98a", 1.3), *pail(0.12, 0, 0.12, "#e9f0f2", 1.15)], at=(X + 1.28 + 0.4, 0.35), block=[0.7, 0.5])
    for s in ALL: add(bunch(X + 1.38, 0.35, 0.35, FL[s][0], 1.25, 1, 5) + bunch(X + 1.8, 0.31, 0.47, FL[s][2], 1.1, 0, 5), season=[s])
    add(bulbs((-4.4, 3.5, -1.2), (0, 3.6, 0.2), 0.35, 12) + bulbs((0, 3.6, 0.2), (4.4, 3.5, -1.2), 0.35, 12))
    return {"id": "florist", "name": "Flower shop", "icon": "bouquet", "kind": "room", "area": [-4.35, -2.75, 4.35, 2.95], "room": {"w": W, "d": D_, "h": 3.95, "wall": "#fbeee6", "wall2": "#f6dfd8", "wallPat": "pinstripe", "floor": "#f7e6d2", "floor2": "#d99a7c", "floorPat": "check", "trim": CR},
            "view": {"tall": 4.4, "wide": 3.7, "pitch": 15, "y": 1.4}, "arrive": {"start": {"at": [3.4, -1.9]}}, "props": props, "taps": taps,
            "lamps": [{"at": [-1.2, 2.8, 1.0], "r": 4.0}, {"at": [2.3, 2.7, 0.4], "r": 3.6}, {"at": [-3.7, 1.4, -2.0], "r": 2.6, "col": "#8fdcec", "always": True}, {"at": [-0.5, 2.6, -1.6], "r": 3.4, "col": "#ffd3b0"}]}

# ---------------------------------------------------------------- a thing for home: her bouquet in a vase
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
    json.dump(rnd([{"id": "city-bouquet", "name": "My bouquet", "cat": "green", "styles": ["cottage", "classic", "pastel", "paris"], "place": "small", "size": [0.5, 0.5, 0.5], "cols": "city-bouquet", "tap": "bloom", "parts": p}]), open(os.path.join(data, "items-city.json"), "w"), separators=(",", ":"))
    json.dump({"city-bouquet": [["#ffb3c6", "#d92b48", "#ffffff", "#8fd0c0"], ["#ffb81f", "#ffffff", "#a070e0", "#7fa8f5"], ["#fff0d2", "#ffb3c6", "#ffffff", "#d2a878"], ["#c79bff", "#7fa8f5", "#ffffff", "#fffaf2"], ["#e2662e", "#ffc62e", "#d92b48", "#3a3348"], ["#d92b48", "#ffffff", "#d92b48", "#2f7d5b"]]}, open(os.path.join(data, "colors-city.json"), "w"), separators=(",", ":"))


PLACES = [florist]
if __name__ == "__main__":
    items()
    for f in PLACES:
        q = f(); q["icon"] = "t-" + q["icon"] if not q["icon"].startswith(("k-", "s-", "h-")) else q["icon"]
        save(os.path.join(FOLDER, f"{q['id']}.json"), q)
