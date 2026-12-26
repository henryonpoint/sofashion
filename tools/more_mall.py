"""The mall: `mall` (the atrium, five shopfronts, the runway) and `mallup` (food court, photo booth, the front of the movie theater).
Run: python3 tools/more_mall.py   Do not edit the two JSON files by hand. The code is src/places/mall.ts and mallup.ts, the moving stairs and the sky src/world/atrium.ts."""
import math, os, random
from townkit import *
import townkit

IV, BL, LI, BR, WH, INK = "#fff6ea", "#ffd9e4", "#dccbf6", "#f0c06a", "#fffaf6", "#4a3566"
HOT, MINT, SKYB, SUN = "#ff5a92", "#8fe0c8", "#8fd3ff", "#ffd95e"
LEAFS = ("#4fb879", "#3da36c", "#6fce86")
ALL = ("spring", "summer", "autumn", "winter")
RND = random.Random(21)
P = part
townkit.BASIC += ("x-candy", "x-plush", "x-record", "x-jeans", "x-palette", "x-stairs", "x-runway", "x-piano", "x-balloons", "k-bow", "x-tray", "x-burger", "x-booth", "x-marquee", "x-look", "x-noodles", "x-sundae", "x-apron", "t-popcorn", "x-mall", "x-poster")


def arc(cx, cy, r, a0, a1, n, z=0):
    return [[cx + math.cos(math.radians(a0 + (a1 - a0) * i / n)) * r, cy + math.sin(math.radians(a0 + (a1 - a0) * i / n)) * r, z] for i in range(n + 1)]


def spread(parts, step=5):
    """Cuts one big thing into pieces side by side, so what is off the screen is not drawn."""
    out = {}
    for q in parts:
        x = q["p"][0] if q.get("p") else sum(a[0] for a in q["pts"]) / len(q["pts"]) if q.get("pts") else 0
        out.setdefault(round(x / step) * step, []).append(q)
    return [(k, move(v, -k)) for k, v in sorted(out.items())]


def column(h=4.0, c=IV, r=0.24):
    """A fluted column with a brass foot and head."""
    return [B(r * 2.6, 0.16, r * 2.6, 0, 0, 0, c, r=0), C(r * 1.18, 0.1, 0, 0.16, 0, BR, n=14, f="metal"), C(r, h - 0.62, 0, 0.26, 0, c, n=12, f="fluted"), C(r * 1.02, 0.18, 0, h - 0.38, 0, BR, top=r * 1.35, n=14, f="metal"), B(r * 3.0, 0.2, r * 3.0, 0, h - 0.2, 0, c, r=0)]


def palm(h=4.4, seed=0):
    """A slim indoor palm in a round planter."""
    out = [C(0.42, 0.55, 0, 0, 0, WH, top=0.5, n=20, f="gloss"), O(0.5, 0.025, 0, 0.54, 0, BR, n=16, e=[90, 0, 0], f="metal"), C(0.45, 0.02, 0, 0.53, 0, "#7b5244", n=16)]
    out += [S(0.13, 0.12, 0.13, math.cos(a) * 0.32, 0.5, math.sin(a) * 0.32, LEAFS[i % 3], n=6) for i, a in enumerate([j * 0.9 for j in range(7)])]
    lean = 0.12 if seed % 2 else -0.12
    out.append(T(0.07, [[0, 0.5, 0], [lean * 0.3, h * 0.45, 0], [lean, h * 0.8, 0]], "#c9986a", n=3))
    out += [O(0.075, 0.014, lean * (i / 5) ** 2, 0.8 + i * (h * 0.8 - 0.9) / 5, 0, "#a87a4e", n=8, e=[90, 0, 0]) for i in range(6)]
    for i in range(9):
        a = i / 9 * 6.283 + seed; e = (i % 3) * 0.16; c = LEAFS[i % 3]; y = h * 0.8
        q = [[lean + math.sin(a) * r, y + dy + e, math.cos(a) * r * 0.8] for r, dy in ((0.0, 0), (0.42, 0.34), (0.85, 0.32), (1.2, -0.12))]
        out.append(P("swag", [0.24, 0.42, 0.085], None, c, pts=q, n=16, shape="leaf"))
    return out


def seatring(c="#ffc4d9", r=1.0):
    """A round bench with a palm in the middle."""
    return [C(r * 0.86, 0.36, 0, 0, 0, IV, n=26, f="fluted"), P("torus", [r * 0.8, 0.17], [0, 0.4, 0], c, n=30, e=[90, 0, 0], sc=[1, 1, 0.62]), C(r * 0.66, 0.4, 0, 0.1, 0, IV, n=24)]


def posy():
    """A round bed of flowers for the middle of a bench."""
    out = [C(0.6, 0.06, 0, 0.48, 0, "#7b5244", n=20)]
    for i in range(26):
        a = i * 2.4; r = 0.1 + 0.5 * math.sqrt(i / 26); h = 0.36 - r * 0.25 + 0.05 * (i % 3); x, z = math.cos(a) * r, math.sin(a) * r
        if i % 2: out.append(S(0.13, 0.12, 0.13, x, 0.5, z, LEAFS[i % 3], n=7, g="sway"))
        out += [C(0.012, h, x, 0.52, z, "#4fa878", n=4), F("flower", 0.17, 0.17, 0.05, x, 0.52 + h, z, ("#ff6f9e", "#ffd95e", "#c79bff", "#ffffff", "#ff9d7a")[i % 5], n=1, e=[-58, 0, 0], g="sway")]
    return out


def sign_disc(r, c, rim, z=0): return [C(r + 0.07, 0.1, 0, -0.05, z - 0.03, rim, n=30, e=[90, 0, 0], f="metal"), C(r, 0.12, 0, -0.06, z, c, n=30, e=[90, 0, 0])]


Z0 = -5.9   # the line of the shopfronts
DEEP = 1.7  # how far one looks into a shop


def front(x0, x1, door, c):
    """The bones of a shopfront: c = wall, trim, inside wall, floor, base. The door is an open doorway, the rest is glass to look through."""
    W = x1 - x0; m = (x0 + x1) / 2; DW = 1.5; HT = 2.75; out = []; glass = []
    # the room behind the glass
    out += [B(W, 3.0, 0.08, m, 0, Z0 - DEEP, c["in"], r=0), B(W, 0.05, DEEP, m, 0.0, Z0 - DEEP / 2, c["floor"], r=0), B(W, 0.08, DEEP, m, 2.96, Z0 - DEEP / 2, c["in"], r=0)]
    out += [B(0.12, 3.0, DEEP, x, 0, Z0 - DEEP / 2, c["in"], r=0) for x in (x0 + 0.06, x1 - 0.06)]
    out += [B(W - 0.5, 0.05, 0.12, m, 2.88, Z0 - 0.35, "#fff3cf", r=0, g="glow")]
    # fascia over everything, with a lip and a light line
    out += [B(W, 0.95, 0.3, m, 3.0, Z0, c["wall"], r=0), B(W + 0.04, 0.09, 0.42, m, 2.94, Z0 + 0.02, c["trim"], r=0), B(W + 0.04, 0.08, 0.42, m, 3.9, Z0 + 0.02, c["trim"], r=0)]
    for a, b in ((x0 + 0.12, door - DW / 2), (door + DW / 2, x1 - 0.12)):
        w = b - a; x = (a + b) / 2
        if w < 0.3: continue
        out += [B(w, 0.46, 0.26, x, 0, Z0, c["base"], r=0), B(w + 0.02, 0.06, 0.36, x, 0.44, Z0 + 0.02, c["trim"], r=0), B(w - 0.1, 0.44, DEEP * 0.55, x, 0.02, Z0 - DEEP * 0.3, c["base"], r=0), B(0.07, HT - 0.3, 0.12, a + 0.03, 0.5, Z0, c["trim"], r=0), B(0.07, HT - 0.3, 0.12, b - 0.03, 0.5, Z0, c["trim"], r=0)]
        glass.append(B(w - 0.12, HT - 0.32, 0.02, x, 0.5, Z0 + 0.02, "#e4f6ff", r=0, g="glass"))
    # the doorway: a frame, a mat and lamplight on the floor
    for s in (-1, 1): out.append(B(0.12, 2.9, 0.34, door + s * (DW / 2 + 0.02), 0, Z0, c["trim"], r=0))
    out += [B(DW, 0.02, 0.9, door, 0, Z0 + 0.62, c["wall"], r=0.005), B(DW - 0.16, 0.026, 0.74, door, 0, Z0 + 0.62, c["base"], r=0.005), H(0.9, door, 1.5, Z0 - 0.9, "#7d6038", b=1.3)]
    return out, glass


def shopdoor(tid, label, icon, x, to): return {"id": tid, "label": label, "icon": icon, "at": [x, 0, Z0 + 0.1], "box": [1.5, 2.6, 0.5], "stand": [x, -5.05], "act": f"go:{to}"}


def plush(k, c):
    """Soft shapes for the toy window, without faces."""
    if k == 0: return [S(0.17, 0.16, 0.14, 0, 0, 0, c, n=14, f="plush"), S(0.13, 0.12, 0.12, 0, 0.25, 0, c, n=12, f="plush"), S(0.05, 0.05, 0.03, -0.1, 0.42, 0, c, n=8), S(0.05, 0.05, 0.03, 0.1, 0.42, 0, c, n=8), S(0.06, 0.05, 0.09, -0.11, 0.02, 0.12, c, n=8), S(0.06, 0.05, 0.09, 0.11, 0.02, 0.12, c, n=8), F("bow", 0.17, 0.12, 0.04, 0, 0.28, 0.12, HOT, n=3)]
    if k == 1: return [S(0.15, 0.16, 0.13, 0, 0, 0, c, n=13, f="plush"), S(0.12, 0.11, 0.11, 0, 0.26, 0, c, n=12, f="plush"), S(0.04, 0.15, 0.03, -0.055, 0.42, 0, c, n=8, e=[0, 0, 8]), S(0.04, 0.15, 0.03, 0.055, 0.42, 0, c, n=8, e=[0, 0, -8]), S(0.055, 0.045, 0.09, -0.09, 0.01, 0.12, c, n=8), S(0.055, 0.045, 0.09, 0.09, 0.01, 0.12, c, n=8)]
    if k == 2: return [F("star", 0.46, 0.46, 0.17, 0, 0.21, 0, c, n=4)]
    return [F("heart", 0.42, 0.4, 0.17, 0, 0.2, 0, c, n=6)]


def dressform(top, low, kind=0):
    """A stand wearing something: a jacket with jeans, a skirt, dungarees."""
    st = [C(0.17, 0.03, 0, 0, 0, BR, n=16, f="metal"), C(0.015, 0.5, 0, 0.03, 0, BR, n=6)]
    if kind == 1: legs = [P("cone", [0.28, 0.55], [0, 0.42, 0], low, n=14, sc=[1, 1, 0.7])]
    else: legs = [C(0.085, 0.78, s * 0.085, 0.16, 0, low, top=0.1, n=10) for s in (-1, 1)] + [C(0.09, 0.07, s * 0.085, 0.14, 0, "#c9dcff", n=10) for s in (-1, 1)]
    body = [S(0.19, 0.27, 0.125, 0, 0.86, 0, top, n=14), S(0.095, 0.075, 0.09, -0.17, 1.24, 0, top, n=9), S(0.095, 0.075, 0.09, 0.17, 1.24, 0, top, n=9)] + [P("cap", [0.06, 0.52], [s * 0.245, 0.8, 0.02], top, n=9, e=[0, 0, s * 9]) for s in (-1, 1)]
    return st + legs + body + [C(0.045, 0.1, 0, 1.36, 0, IV, n=10), S(0.05, 0.03, 0.05, 0, 1.45, 0, BR, n=8), B(0.012, 0.42, 0.02, 0, 0.92, 0.125, "#ffb35c", r=0)] + [B(0.09, 0.07, 0.015, s * 0.085, 1.13, 0.112, "#ffb35c", r=0.01) for s in (-1, 1)]


def candy_shop(x0, x1, door):
    c = {"wall": "#ff9ec4", "trim": WH, "in": "#ffe3ee", "floor": "#fff6fa", "base": "#ff7fae"}; o, gl = front(x0, x1, door, c); m = (x0 + x1) / 2; W = x1 - x0
    # a striped scalloped canopy and candy cane posts
    n = 11; w = W / n
    for i in range(n):
        q = (WH, "#ff5a92")[i % 2]; x = x0 + (i + 0.5) * w
        o += [B(w, 0.05, 0.62, x, 3.0, Z0 + 0.42, q, r=0, e=[24, 0, 0]), F("half", w, w * 0.95, 0.04, x, 2.9, Z0 + 0.71, q, n=5, e=[180, 0, 0])]
    for x in (door - 0.88, door + 0.88): o += [C(0.075, 2.75, x, 0, Z0 + 0.22, WH, n=12)] + [O(0.078, 0.022, x, 0.15 + i * 0.27, Z0 + 0.22, "#ff3f5f", n=12, e=[72, 0, 0]) for i in range(10)]
    o += move([S(0.36, 0.3, 0.2, 0, -0.3, 0, "#ff5a92", n=18, f="gloss")] + [P("tube", [0.035], None, WH, pts=arc(0, 0, r, 20, 200, 5, 0.19), n=2) for r in (0.1, 0.2)] + [K(0.24, 0.32, s * 0.52, -0.16, 0, "#ffd0e2", n=8, e=[0, 0, s * 90]) for s in (-1, 1)], m, 3.52, Z0 + 0.42, 1.25)
    # inside: shelves of jars, a tower of gumballs, giant lollipops
    for y in (1.3, 1.95): o.append(B(W - 0.4, 0.05, 0.3, m, y, Z0 - 1.45, WH, r=0))
    cols = ("#ff5a92", "#ffd95e", "#8fe0c8", "#8fb8ff", "#c79bff", "#ff9d4d")
    for i in range(12):
        x = x0 + 0.42 + i * (W - 0.84) / 11
        for j, y in enumerate((1.35, 2.0)): o += [C(0.12, 0.26, x, y, Z0 - 1.42, cols[(i + j * 2) % 6], n=9), S(0.12, 0.05, 0.12, x, y + 0.22, Z0 - 1.42, cols[(i + j * 2 + 1) % 6], n=8), C(0.07, 0.05, x, y + 0.3, Z0 - 1.42, WH, n=8)]
    def lolly(x, h, c1, c2, r=0.2): return [C(0.018, h, x, 0.46, Z0 - 0.45, WH, n=6), C(r, 0.07, x, 0.46 + h + r - 0.035, Z0 - 0.45, c1, n=18, e=[90, 0, 0], f="gloss"), P("tube", [0.028], None, c2, pts=[[x + math.cos(a * 0.8) * r * 0.82 * a / 13, 0.46 + h + r + math.sin(a * 0.8) * r * 0.82 * a / 13, Z0 - 0.4] for a in range(14)], n=2)]
    rx = (door + 0.8 + x1) / 2
    lx = (x0 + door - 0.8) / 2
    o += lolly(rx - 0.35, 0.5, "#ff9ec4", WH) + lolly(rx + 0.05, 0.85, "#8fe0c8", WH, 0.25) + lolly(rx + 0.45, 0.42, "#ffd95e", "#ff5a92")
    gum = [C(0.3, 0.32, 0, 0, 0, "#ff3f5f", top=0.24, n=16, f="gloss"), O(0.25, 0.03, 0, 0.34, 0, BR, n=16, e=[90, 0, 0]), C(0.12, 0.05, 0, 0.98, 0, "#ff3f5f", n=14), S(0.05, 0.05, 0.05, 0, 1.02, 0, BR, n=8), B(0.12, 0.12, 0.05, 0, 0.1, 0.27, BR, r=0.02)]
    gum += [S(0.055, 0.055, 0.055, math.cos(a) * r, y, math.sin(a) * r, cols[k % 6], n=7) for k, (a, r, y) in enumerate((i * 2.4, 0.2 if i % 3 else 0.09, 0.38 + (i // 6) * 0.1) for i in range(34))]
    glb = [S(0.31, 0.32, 0.31, lx, 0.8, Z0 - 0.5, "#eaf8ff", n=16, g="glass")]
    return o, gl + glb, [("gum", gum, (lx, 0.46, Z0 - 0.5), None)], lx


def toy_shop(x0, x1, door):
    c = {"wall": "#7fc4f5", "trim": WH, "in": "#fff2c9", "floor": "#ffe3b0", "base": "#5fb0ec"}; o, gl = front(x0, x1, door, c); m = (x0 + x1) / 2; W = x1 - x0
    # clouds along the top, building blocks beside the door
    for i, x in enumerate((x0 + 0.7, x0 + 1.75, x1 - 1.75, x1 - 0.7)): o.append(F("cloud", 1.15, 0.8, 0.1, x, 3.86 + 0.08 * (i % 2), Z0 + 0.22, WH, n=5))
    bc = ("#ff6f8f", "#ffd95e", "#6fd3a8", "#b494f0", "#ff9d4d", "#5fb0ec")
    for s in (-1, 1): o += [B(0.36, 0.36, 0.36, door + s * 0.95, i * 0.37, Z0 + 0.3, bc[(i + (s > 0) * 2) % 6], r=0.04, e=[0, (i * 37) % 24 - 12, 0]) for i in range(5)] + [C(0.09, 0.02, door + s * 0.95, i * 0.37 + 0.17, Z0 + 0.49, WH, n=10, e=[90, 0, 0]) for i in range(5)]
    # the sign: a soft bear with a heart patch
    b = "#f0b987"; o += move([S(0.42, 0.36, 0.2, 0, -0.42, 0, b, n=18, f="plush"), S(0.15, 0.14, 0.1, -0.33, 0.12, -0.02, b, n=12, f="plush"), S(0.15, 0.14, 0.1, 0.33, 0.12, -0.02, b, n=12, f="plush"), S(0.08, 0.075, 0.05, -0.33, 0.18, 0.07, "#ffd9b8", n=9), S(0.08, 0.075, 0.05, 0.33, 0.18, 0.07, "#ffd9b8", n=9), F("heart", 0.34, 0.32, 0.06, 0, -0.08, 0.2, HOT, n=6)], m, 3.62, Z0 + 0.36, 1.12)
    # shelves of soft toys, a round table with a little railway
    for y in (1.15, 1.9): o.append(B(W - 0.4, 0.05, 0.36, m, y, Z0 - 1.42, "#e9a860", r=0))
    pc = ("#ffb3cd", "#c79bff", "#8fe0c8", "#ffd95e", "#9ec9ff", "#f0b987", "#ff9d7a")
    for i in range(8):
        x = x0 + 0.5 + i * (W - 1.0) / 7
        for j, y in enumerate((1.2, 1.95)): o += move(plush((i + j * 3) % 4, pc[(i * 2 + j) % 7]), x, y, Z0 - 1.4, 0.95)
    lx = (x0 + door - 0.8) / 2; rx = (door + 0.8 + x1) / 2
    o += [C(0.62, 0.06, rx, 0.46, Z0 - 0.62, "#8fd18a", n=26, sc=[1, 1, 0.8]), P("torus", [0.5, 0.02], [rx, 0.54, Z0 - 0.62], "#8a5a3a", n=28, e=[90, 0, 0], sc=[1, 0.76, 1]), K(0.14, 0.3, rx - 0.08, 0.5, Z0 - 0.62, "#4fb879", n=8), B(0.16, 0.14, 0.14, rx + 0.16, 0.52, Z0 - 0.6, "#ffb3cd", r=0), K(0.14, 0.12, rx + 0.16, 0.66, Z0 - 0.6, "#ff5a92", n=4, e=[0, 45, 0])]
    # a sewing table with half a bear, so one knows they are made here
    o += move(plush(1, "#ffb3cd"), lx - 0.3, 0.46, Z0 - 0.5, 1.5) + [C(0.07, 0.11, lx + 0.3 + i * 0.17, 0.46, Z0 - 0.4, q, n=10) for i, q in enumerate((HOT, "#5fb0ec", SUN))] + [P("puff", [0.34, 0.22, 0.3, 0.02], [lx + 0.4, 0.46, Z0 - 0.75], WH, r=3, n=6)]
    train = [q for i, k in enumerate(("#ff5a5f", "#ffd95e", "#5fb0ec")) for q in move([B(0.17, 0.1, 0.1, 0, 0.03, 0, k, r=0.02), C(0.03, 0.02, -0.05, 0, 0.05, INK, n=8, e=[90, 0, 0]), C(0.03, 0.02, 0.05, 0, 0.05, INK, n=8, e=[90, 0, 0])] + ([C(0.025, 0.09, 0.04, 0.12, 0, INK, top=0.035, n=8), B(0.07, 0.08, 0.09, -0.05, 0.12, 0, "#ff5a5f", r=0.01)] if i == 0 else [S(0.05, 0.05, 0.04, 0, 0.11, 0, pc[i], n=7)]), -i * 0.2, 0, 0)]
    return o, gl, [("train", train, (rx, 0.56, Z0 - 0.62), None)], rx


def record_shop(x0, x1, door):
    c = {"wall": "#3d2a63", "trim": "#ff8f6b", "in": "#5b3f8f", "floor": "#c98d5e", "base": "#2c1f4a"}; o, gl = front(x0, x1, door, c); m = (x0 + x1) / 2; W = x1 - x0
    # neon waves on the fascia and half a record for a sign
    for k, q in enumerate(("#ff6fb0", "#5fe0ff", "#ffe14d")): o.append(T(0.022, [[x0 + 0.25 + i * (W - 0.5) / 14, 3.42 + math.sin(i * 1.35 + k * 1.1) * 0.24, Z0 + 0.19 + k * 0.02] for i in range(15)], q, n=2, g="glow"))
    o += move([C(0.74, 0.07, 0, -0.035, 0, "#1f1638", n=34, e=[90, 0, 0], f="gloss")] + [O(r, 0.008, 0, 0, 0.05, "#5b4a8f", n=30) for r in (0.38, 0.48, 0.58, 0.67)] + [C(0.25, 0.08, 0, -0.04, 0.02, "#ff8f6b", n=22, e=[90, 0, 0]), C(0.05, 0.09, 0, -0.045, 0.03, WH, n=10, e=[90, 0, 0]), O(0.78, 0.028, 0, 0, 0.0, "#ff6fb0", n=36, g="glow")], m, 3.75, Z0 + 0.32)
    # a wall of sleeves, a listening corner, a turntable that turns
    sc = ("#ff8f6b", "#5fe0ff", "#ffe14d", "#ff6fb0", "#8fe0c8", "#c79bff", "#fff0dc")
    for i in range(9):
        for j in range(3):
            x = x0 + 0.45 + i * (W - 0.9) / 8; y = 0.95 + j * 0.6; q = sc[(i * 3 + j * 2) % 7]; q2 = sc[(i + j * 3 + 2) % 7]
            o += [B(0.42, 0.42, 0.03, x, y, Z0 - 1.6, q, r=0), (C(0.12, 0.02, x, y + 0.2, Z0 - 1.575, q2, n=12, e=[90, 0, 0]), B(0.3, 0.1, 0.02, x, y + 0.08, Z0 - 1.575, q2, r=0), F("tri", 0.26, 0.24, 0.02, x, y + 0.22, Z0 - 1.575, q2, n=1, e=[180, 0, 0]))[(i + j) % 3]]
    lx = (x0 + door - 0.8) / 2; rx = (door + 0.8 + x1) / 2
    o += [B(0.95, 0.12, 0.6, lx, 0.46, Z0 - 0.55, "#e9a860", r=0.03, f="woodx"), C(0.27, 0.02, lx - 0.1, 0.58, Z0 - 0.55, "#c9c3d6", n=24), T(0.012, [[lx + 0.34, 0.66, Z0 - 0.75], [lx + 0.32, 0.67, Z0 - 0.5], [lx + 0.12, 0.64, Z0 - 0.42]], WH, n=2), C(0.035, 0.09, lx + 0.34, 0.58, Z0 - 0.75, BR, n=8)]
    o += [q for x in (rx - 0.3, rx + 0.3) for q in (B(0.42, 0.75, 0.36, x, 0.46, Z0 - 0.6, "#e9a860", r=0.02, f="woody"), C(0.14, 0.03, x, 0.66, Z0 - 0.41, "#2c1f4a", n=18, e=[90, 0, 0]), C(0.06, 0.04, x, 0.66, Z0 - 0.405, "#ff8f6b", n=12, e=[90, 0, 0]), C(0.07, 0.03, x, 1.0, Z0 - 0.41, "#2c1f4a", n=14, e=[90, 0, 0]))]
    disc = [C(0.25, 0.012, 0, 0, 0, "#1f1638", n=26, f="gloss"), C(0.085, 0.016, 0, 0, 0, "#ff6fb0", n=16), B(0.06, 0.018, 0.02, 0.04, 0.001, 0, WH, r=0), C(0.012, 0.03, 0, 0, 0, BR, n=6)]
    return o, gl, [("disc", disc, (lx - 0.1, 0.6, Z0 - 0.55), None)], lx


def denim_shop(x0, x1, door):
    c = {"wall": "#3f5f9e", "trim": "#e9b565", "in": "#e8cdb4", "floor": "#c08a5e", "base": "#2f4a80"}; o, gl = front(x0, x1, door, c); m = (x0 + x1) / 2; W = x1 - x0
    # the fascia is a pair of jeans: gold stitches, rivets, a big back pocket for a sign
    for y in (3.12, 3.8): o.append(B(0.13, 0.025, 0.02, x0 + 0.15, y, Z0 + 0.155, "#ffb35c", r=0, rep=[int((W - 0.2) / 0.2), 0.2, 0, 0]))
    o += [B(0.16, 0.95, 0.06, x, 3.0, Z0 + 0.16, "#35528c", r=0) for x in (x0 + 0.7, m - 1.9, m + 1.9, x1 - 0.7)] + [S(0.035, 0.035, 0.02, x + s * 0.05, y, Z0 + 0.19, "#ffb35c", n=8) for x in (x0 + 0.7, m - 1.9, m + 1.9, x1 - 0.7) for s in (-1, 1) for y in (3.2, 3.7)]
    o += move([B(1.2, 0.85, 0.12, 0, -0.05, 0, "#5b82cc", r=0.05), F("tri", 1.2, 0.42, 0.12, 0, -0.24, 0, "#5b82cc", n=1), T(0.02, [[-0.52, 0.68, 0.075], [-0.52, 0.0, 0.075], [0, -0.32, 0.075], [0.52, 0.0, 0.075], [0.52, 0.68, 0.075]], "#ffb35c", n=5), T(0.018, [[-0.5, 0.42, 0.075], [-0.2, 0.28, 0.075], [0, 0.44, 0.075], [0.2, 0.28, 0.075], [0.5, 0.42, 0.075]], "#ffb35c", n=4), F("star", 0.34, 0.34, 0.05, 0, 0.06, 0.08, "#ff5a92", n=2)] + [S(0.045, 0.045, 0.03, s * 0.52, 0.68, 0.06, BR, n=8) for s in (-1, 1)], m, 3.45, Z0 + 0.26)
    # brick inside, rails of jackets, shelves of folded jeans, three stands
    o += [B(W - 0.3, 2.9, 0.03, m, 0.03, Z0 - 1.63, "#e0a58a", r=0, g="brick")]
    blues = ("#3f5f9e", "#6f97d8", "#a9c6f0", "#2b3f70", "#8fb0e8", "#f3ead8")
    lx = (x0 + door - 0.8) / 2; rx = (door + 0.8 + x1) / 2
    for x, w in ((lx, 1.7), (rx, 1.7)):
        o += [C(0.016, w, x, 2.1 - w / 2 + 0.02, Z0 - 1.35, BR, n=7, e=[0, 0, 90])] + [B(0.075, 0.6, 0.34, x - w / 2 + 0.12 + i * 0.13, 1.44, Z0 - 1.35, blues[(i * 5) % 6], r=0.02) for i in range(int((w - 0.1) / 0.13))]
        o += [B(w, 0.04, 0.34, x, y, Z0 - 1.42, "#8a5a3a", r=0) for y in (0.75, 1.08)] + [B(0.3, 0.055, 0.28, x - w / 2 + 0.2 + i * 0.35, y + 0.05 + k * 0.06, Z0 - 1.4, blues[(i + k * 2 + (y > 1)) % 6], r=0.015) for i in range(5) for y in (0.75,) for k in range(3)]
    o += move(dressform("#f3ead8", "#6f97d8"), rx - 0.42, 0.46, Z0 - 0.5, 1.12) + move(dressform("#8fb0e8", "#2b3f70", 1), rx + 0.42, 0.46, Z0 - 0.55, 1.12) + move(dressform("#2b3f70", "#a9c6f0"), lx + 0.55, 0.46, Z0 - 0.6, 1.12)
    o += [C(0.3, 0.05, lx - 0.38, 0.46, Z0 - 0.5, BR, n=20, f="metal")]
    form = move(dressform("#6f97d8", "#3f5f9e"), 0, 0, 0, 1.12) + [F("star", 0.13, 0.13, 0.03, 0.1, 1.12, 0.14, HOT, n=1)]
    return o, gl, [("form", form, (lx - 0.38, 0.51, Z0 - 0.5), None)], lx


def art_shop(x0, x1, door):
    c = {"wall": "#fffaf2", "trim": "#ff9d4d", "in": "#eaf6f2", "floor": "#e9c79a", "base": "#7fd0bb"}; o, gl = front(x0, x1, door, c); m = (x0 + x1) / 2; W = x1 - x0
    # paint running down the fascia, pencils beside the door, a palette
    rb = ("#ff5a6f", "#ff9d4d", "#ffd95e", "#6fd3a8", "#5fb0ec", "#b494f0")
    n = 30
    for i in range(n):
        x = x0 + 0.14 + i * (W - 0.28) / (n - 1); h = 0.16 + 0.42 * abs(math.sin(i * 1.7 + 0.4)); q = rb[int(i / n * 6)]
        o += [B((W - 0.28) / n + 0.02, h, 0.05, x, 3.9 - h, Z0 + 0.16, q, r=0), S((W - 0.28) / n / 2 + 0.012, 0.07, 0.03, x, 3.9 - h - 0.07, Z0 + 0.16, q, n=8)]
    for s, q in ((-1, "#ff5a6f"), (1, "#5fb0ec")): o += [C(0.14, 2.3, door + s * 0.96, 0, Z0 + 0.3, q, n=6), C(0.142, 0.1, door + s * 0.96, 0.18, Z0 + 0.3, BR, n=6), K(0.14, 0.32, door + s * 0.96, 2.3, Z0 + 0.3, "#f0d0a0", n=6), K(0.05, 0.12, door + s * 0.96, 2.52, Z0 + 0.3, q, n=6)]
    o += move([S(0.66, 0.46, 0.06, 0, -0.46, 0, "#e9b579", n=24), S(0.13, 0.1, 0.07, 0.3, -0.24, 0.02, "#fffaf2", n=12)] + [S(0.11, 0.1, 0.06, math.cos(a) * 0.42, math.sin(a) * 0.27 - 0.08, 0.05, q, n=10) for a, q in zip((0.5, 1.25, 1.95, 2.7, 3.5, 4.3), rb)] + [T(0.03, [[0.2, -0.62, 0.12], [0.62, 0.35, 0.12]], "#8a5a3a", n=3), C(0.045, 0.12, 0.62, 0.32, 0.12, BR, n=8, e=[0, 0, -23]), S(0.05, 0.12, 0.05, 0.69, 0.42, 0.12, HOT, n=8, e=[0, 0, -23])], m, 3.5, Z0 + 0.36, 1.05)
    # rows of paint pots, brushes, small pictures
    for y in (1.2, 1.85): o.append(B(W - 0.4, 0.05, 0.3, m, y, Z0 - 1.45, "#e9b579", r=0))
    for i in range(16):
        x = x0 + 0.4 + i * (W - 0.8) / 15; q = rb[int(i / 16 * 6)]
        o += [C(0.1, 0.17, x, 1.25, Z0 - 1.42, WH, n=9), C(0.085, 0.03, x, 1.41, Z0 - 1.42, q, n=9), B(0.1, 0.08, 0.02, x, 1.29, Z0 - 1.32, q, r=0)]
        if i % 2: o += [C(0.1, 0.2, x, 1.9, Z0 - 1.42, rb[(i + 2) % 6], n=9)] + [C(0.012, 0.3 + 0.05 * k, x + (k - 1) * 0.05, 2.02, Z0 - 1.42, "#8a5a3a", n=5, e=[0, 0, (1 - k) * 9]) for k in range(3)] + [S(0.022, 0.05, 0.022, x + (k - 1) * 0.075, 2.3 + 0.05 * k, Z0 - 1.42, rb[(i + k) % 6], n=6) for k in range(3)]
    lx = (x0 + door - 0.8) / 2; rx = (door + 0.8 + x1) / 2
    def easel(x, w, h): return [B(0.05, 1.7, 0.04, x - 0.28, 0.46, Z0 - 0.62, "#c98d5e", r=0, e=[0, 0, -8]), B(0.05, 1.7, 0.04, x + 0.28, 0.46, Z0 - 0.62, "#c98d5e", r=0, e=[0, 0, 8]), B(0.8, 0.05, 0.1, x, 0.92, Z0 - 0.52, "#c98d5e", r=0), B(w, h, 0.05, x, 0.97, Z0 - 0.52, WH, r=0)]
    o += easel(lx, 1.05, 1.15) + easel(rx, 0.95, 1.15)
    o += [B(0.87, 0.5, 0.02, rx, 1.56, Z0 - 0.485, "#bfe6ff", r=0), S(0.12, 0.12, 0.012, rx + 0.2, 1.74, Z0 - 0.478, SUN, n=14), B(0.87, 0.55, 0.02, rx, 1.01, Z0 - 0.485, "#8fd6b8", r=0), S(0.35, 0.2, 0.012, rx - 0.12, 1.36, Z0 - 0.478, "#6fc49e", n=14), F("flower", 0.17, 0.17, 0.02, rx - 0.22, 1.2, Z0 - 0.46, HOT, n=2), F("flower", 0.14, 0.14, 0.02, rx + 0.18, 1.14, Z0 - 0.46, "#b494f0", n=2)]
    return o, gl, [], lx


SHOPS = (("candy", "Candy shop", "x-candy", -19.5, -14.7, -17.1, candy_shop), ("toys", "Toy shop", "x-plush", -14.7, -9.7, -12.2, toy_shop), ("records", "Record shop", "x-record", -9.7, -5.1, -7.4, record_shop), ("denim", "Denim shop", "x-jeans", 5.1, 12.3, 8.7, denim_shop), ("artshop", "Art shop", "x-palette", 12.3, 19.5, 15.9, art_shop))
EX = 3.6; RUN = 7.8; RISE = 4.2


def stairs_case(x, z0, rise, over=True):
    """The still parts of an escalator that goes from (z0, 0) away from us to (z0 - RUN, rise). The steps and the ride are in src/world/atrium.ts."""
    e0, e1 = 0.6, RUN - 0.6; ang = math.degrees(math.atan2(rise, e1 - e0)); ln = math.hypot(rise, e1 - e0); out = []; gl = []
    ym = rise / 2; zm = z0 - RUN / 2
    for s in (-1, 1):
        X = x + s * 0.62
        out += [B(0.12, 0.34, ln + 0.1, X, ym - 0.3, zm, WH, r=0, e=[ang, 0, 0]), B(0.13, 0.05, ln + 0.1, X, ym + 0.03, zm, BR, r=0, e=[ang, 0, 0]), T(0.05, [[X, 0.02, z0 + 0.12], [X, 0.75, z0 + 0.22], [X, 0.95, z0 - 0.1], [X, 0.98, z0 - 0.6], [X, rise + 0.98, z0 - RUN + 0.6], [X, rise + 0.95, z0 - RUN + 0.05], [X, rise + 0.7, z0 - RUN - 0.2]], "#ff8fb8", n=4)]
        for z, y in ((z0 - 0.25, 0), (z0 - RUN + 0.25, rise)): out.append(B(0.12, 0.12, 0.8, X, y - 0.02, z, WH, r=0))
        gl.append(B(0.02, 0.8, ln, X, ym + 0.05, zm, "#e4f6ff", r=0, g="glass", e=[ang, 0, 0]))
    out.append(B(1.24, 0.12, ln, x, ym - 0.5, zm, "#d9c8ee", r=0, e=[ang, 0, 0]))
    for z, y in ((z0 + 0.2, 0.0), (z0 - RUN - 0.25, rise)): out.append(B(1.1, 0.014, 0.5, x, y, z, BR, r=0))
    return out, gl


def hangers(kind, k=1.0):
    """What hangs from the roof, for every season."""
    if kind == "spring": return [S(0.05, 0.05, 0.05, 0, 0, 0, SUN, n=8), P("bloom", [0.34, 0.2], [0, 0.02, 0], "#ffb3cd", n=7, el=[10, 35], flare=1.1, e=[180, 0, 0]), P("bloom", [0.24, 0.2], [0, -0.02, 0], WH, n=6, el=[30, 50], e=[180, 0, 0])]
    if kind == "autumn": return [P("gourd", [0.24, 0.42, 0.25], [0, -0.2, 0], "#ff9d4d", n=12, flare=0.3, g="glow"), C(0.1, 0.03, 0, 0.21, 0, BR, n=10), C(0.09, 0.03, 0, -0.22, 0, BR, n=10)]
    if kind == "winter": return [F("star", 0.5, 0.5, 0.07, 0, 0, 0, "#fff3cf", n=1, g="glow"), F("star", 0.34, 0.34, 0.07, 0, 0, 0, "#fffaf0", n=1, e=[0, 90, 36], g="glow")]
    return []


def mall():
    props, taps = [], []
    def add(parts, **k):
        if k.get("at") == (0, 0) and "id" not in k and not k.get("block", True):
            for x, q in spread(parts): props.append(prop(q, **{**k, "at": (x, 0)}))
        else: props.append(prop(parts, **k))
    still = dict(block=False, shadow=False)
    # ---- the five shops
    for sid, label, icon, x0, x1, door, make in SHOPS:
        o, gl, moving, look = make(x0, x1, door); add(o, at=(0, 0), **still); add(gl, at=(0, 0), **still)
        for mid, q, at, _ in moving: add(q, at=at, id=mid, **still)
        taps.append(shopdoor(sid, label, icon, door, sid)); w = 1.9 if x1 - x0 > 6 else 1.3
        taps.append({"id": f"look-{sid}", "label": "Look inside", "at": [look, 0.45, Z0 - 0.3], "box": [w, 2.3, 0.7], "stand": [look, -5.0], "face": 180, "act": f"look-{sid}"})
    ends = [x for s in SHOPS for x in (s[3], s[4])]
    add(column(3.95), many=[[x, Z0 + 0.24] for x in sorted(set(ends))], block=[0.6, 0.5], shadow=False)
    # ---- the gallery above the shops, with lit windows, plants and brass rails
    g, gg = [], []
    for s in (-1, 1):
        m = s * 12.3; W = 14.6
        g += [B(W, 0.3, 4.3, m, 3.95, -7.95, IV, r=0), B(W, 0.1, 0.06, m, 4.05, Z0 + 0.14, BR, r=0), B(W, 0.05, 0.05, m, 5.2, Z0 + 0.05, BR, r=0), B(W, 3.6, 0.1, m, 4.2, -10.0, LI, r=0), B(W, 0.26, 0.3, m, 7.7, -9.9, IV, r=0), B(W, 0.12, 0.2, m, 4.25, -9.9, IV, r=0)]
        g += [B(0.05, 0.98, 0.05, s * (5.1 + i * 1.82), 4.25, Z0 + 0.05, BR, r=0) for i in range(9)]
        gg.append(B(W, 0.82, 0.02, m, 4.32, Z0 + 0.05, "#e4f6ff", r=0, g="glass"))
        for i in range(5):
            x = s * (6.7 + i * 2.8); q = ("#ffd9a0", "#ffc2d6", "#ffe9b0", "#c9e6ff", "#ffd3b0")[i]
            g += [P("arch", [1.7, 2.7, 0.12], [x, 4.25, -9.95], IV, n=9), P("arch", [1.45, 2.55, 0.12], [x, 4.25, -9.9], q, n=9, g="pane"), B(0.05, 2.5, 0.05, x, 4.3, -9.82, IV, r=0), B(1.45, 0.05, 0.05, x, 5.9, -9.82, IV, r=0)]
            g += [C(0.05, 0.12, x + s * 1.4, 5.7, -9.85, BR, n=8), S(0.13, 0.15, 0.1, x + s * 1.4, 5.8, -9.8, "#fff0c0", n=9, g="glow")]
        for i in range(4):  # plants spilling over the edge
            x = s * (6.4 + i * 3.7); L_ = 1.5
            g += [B(L_, 0.26, 0.3, x, 4.2, Z0 - 0.2, WH, r=0), P("swag", [0.2, 0.26, 0.1], None, "#4fb879", pts=[[x - L_ / 2, 4.5, Z0 - 0.15], [x, 4.58, Z0 - 0.12], [x + L_ / 2, 4.5, Z0 - 0.15]], n=34, shape="leaf")]
            for k in range(3): g.append(P("swag", [0.09, 0.15, 0.07], None, ("#5fc487", "#3da36c", "#7ed694")[k], pts=[[x + (k - 1) * 0.5, 4.5, Z0 + 0.16], [x + (k - 1) * 0.5 + 0.05, 4.0 - k * 0.15, Z0 + 0.22], [x + (k - 1) * 0.5, 3.45 + 0.25 * (k % 2), Z0 + 0.22]], n=13, shape="leaf"))
    # end walls: an arch with a mirror of plants
    for s in (-1, 1): g += [B(0.3, 7.9, 12, s * 19.8, 0, -4.0, BL if s < 0 else "#fff1f4", r=0), B(0.34, 0.14, 12, s * 19.78, 4.0, -4.0, IV, r=0), B(0.36, 0.3, 12, s * 19.78, 0, -4.0, IV, r=0)]
    # ---- the middle: the way out below the clock, the great window behind
    z = -12.6
    g += [B(10.8, 0.3, 2.2, 0, 3.95, -11.9, IV, r=0), B(0.5, 7.0, 0.4, -5.1, 4.2, z, IV, r=0), B(0.5, 7.0, 0.4, 5.1, 4.2, z, IV, r=0)]
    g += [T(0.09, arc(0, 5.4, 4.75, 0, 180, 14, z), WH, n=2), T(0.05, arc(0, 5.4, 2.6, 0, 180, 10, z), WH, n=2)] + [B(0.08, 1.3, 0.08, x, 4.2, z, WH, r=0) for x in (-4.7, -2.6, 0, 2.6, 4.7)] + [T(0.045, [[math.cos(a) * 2.6, 5.4 + math.sin(a) * 2.6, z], [math.cos(a) * 4.7, 5.4 + math.sin(a) * 4.7, z]], WH, n=1) for a in [math.pi * i / 6 for i in range(1, 6)]] + [B(9.4, 0.08, 0.1, 0, 5.36, z, WH, r=0)]
    for s in (-1, 1): g += [F("half", 5.1, 1.0, 0.1, s * 5.4, 20, z, IV, n=2)] if False else []
    # walls beside the moving stairs and beneath the landing
    for s in (-1, 1): g += [B(0.24, 4.1, 5.0, s * 4.98, 0, -8.4, BL, r=0), B(0.24, 4.1, 5.0, s * 2.3, 0, -8.4, BL, r=0), B(2.5, 4.0, 0.1, s * 3.64, 0, -10.9, "#e7d3f2", r=0)]
    # the portal
    g += [B(5.0, 3.2, 0.1, 0, 0.0, Z0 - 1.0, "#ffe9c9", r=0, g="pane"), B(4.7, 1.06, 0.5, 0, 3.15, Z0 - 0.1, IV, r=0), B(4.9, 0.1, 0.66, 0, 3.1, Z0 - 0.08, BR, r=0), B(4.9, 0.1, 0.66, 0, 4.2, Z0 - 0.08, BR, r=0)] + [B(0.86, 3.15, 0.4, s * 1.92, 0, Z0 - 0.1, IV, r=0) for s in (-1, 1)]
    g += [P("arch", [3.1, 3.15, 0.44, 0.16], [0, 0, Z0 - 0.06], BR)] + [B(0.07, 2.6, 0.08, x, 0, Z0 - 0.4, WH, r=0) for x in (-1.45, -0.72, 0.72, 1.45)] + [B(3.0, 0.08, 0.08, 0, 2.3, Z0 - 0.4, WH, r=0)] + [C(0.022, 0.6, s * 0.8, 0.85, Z0 - 0.3, BR, n=8) for s in (-1, 1)] + [B(2.3, 0.02, 1.0, 0, 0, Z0 + 0.62, "#c58bd6", r=0.005), B(2.1, 0.026, 0.84, 0, 0, Z0 + 0.62, "#e6c6f0", r=0.005)]
    # planters and wreath of leaves over the portal
    g += [P("swag", [0.2, 0.26, 0.1], None, "#4fb879", pts=[[-2.3, 4.32, Z0 + 0.1], [-1.5, 4.42, Z0 + 0.14], [-0.8, 4.36, Z0 + 0.14]], n=34, shape="leaf"), P("swag", [0.2, 0.26, 0.1], None, "#4fb879", pts=[[0.8, 4.36, Z0 + 0.14], [1.5, 4.42, Z0 + 0.14], [2.3, 4.32, Z0 + 0.1]], n=34, shape="leaf")]
    # the clock, twin of the one outside
    ck = [C(0.98, 0.2, 0, -0.1, -0.05, BR, n=40, e=[90, 0, 0], f="metal"), C(0.86, 0.22, 0, -0.11, 0, "#fff8ea", n=40, e=[90, 0, 0]), O(0.86, 0.03, 0, 0, 0.12, "#ff8fb8", n=40)] + [B(0.05, 0.14 if i % 3 == 0 else 0.08, 0.02, math.sin(a) * 0.72, math.cos(a) * 0.72 - 0.05, 0.12, INK if i % 3 == 0 else BR, r=0, e=[0, 0, -math.degrees(a)]) for i in range(12) for a in [i / 12 * 6.283]] + [F("star", 0.34, 0.34, 0.1, 0, 1.12, 0, SUN, n=2)] + [S(0.12, 0.12, 0.08, s * 0.98, -0.5, 0, BR, n=10) for s in (-1, 1)]
    g += move(ck, 0, 5.1, Z0 + 0.02)
    add(g, at=(0, 0), **still); add(gg, at=(0, 0), **still)
    add([B(0.05, 0.44, 0.03, 0, -0.04, 0, INK, r=0.01)], at=(0, 5.1, Z0 + 0.17), id="hour", **still); add([B(0.035, 0.66, 0.03, 0, -0.05, 0, HOT, r=0.01), C(0.05, 0.04, 0, -0.02, 0, HOT, n=10, e=[90, 0, 0])], at=(0, 5.1, Z0 + 0.19), id="minute", **still)
    taps.append({"id": "out", "label": "Go outside", "icon": "street", "at": [0, 0, Z0 + 0.1], "box": [2.6, 2.5, 0.5], "stand": [0, -5.05], "act": "go:avenue.mall"})
    taps.append({"id": "clock", "label": "Clock", "at": [0, 4.2, Z0], "box": [2.0, 2.2, 0.5], "stand": [0, -3.6], "face": 180, "act": "clock"})
    # ---- moving stairs
    for x in (-EX, EX):
        o, gl = stairs_case(x, -3.3, RISE); add(o, at=(0, 0), **still); add(gl, at=(0, 0), **still)
    add([B(0.1, 0.1, 0.1, 0, -0.2, 0, IV, r=0)], many=[[s * EX, -4.75] for s in (-1, 1)], block=[1.4, 2.4], shadow=False)
    taps.append({"id": "up", "label": "Go upstairs", "icon": "x-stairs", "at": [EX, 0, -3.7], "box": [1.3, 2.0, 0.8], "stand": [EX, -2.85], "act": "enter"})
    # ---- glass roof: ribs and strings of light
    roof = [T(0.07, [[x, 7.8, -9.9], [x, 9.0, -8.6], [x, 9.8, -6.4], [x, 10.1, -3.6]], WH, n=2) for x in range(-19, 20, 2) if abs(x) > 5] + [B(14.6, 0.07, 0.07, s * 12.3, y, zz, WH, r=0) for s in (-1, 1) for y, zz in ((9.0, -8.6), (9.8, -6.4))]
    add(roof, at=(0, 0), **still)
    st = []
    for i, x in enumerate(range(-18, 18, 6)): st += bulbs((x, 6.6, -4.6), (x + 6, 6.6, -4.6), 0.75, 10, ("#ffe6a8",), 0.05, "#c9b3d9", halo=i % 2 == 0) + bulbs((x, 6.9, -7.6), (x + 6, 6.9, -7.6), 0.5, 8, ("#fff0c8",), 0.045, "#c9b3d9", halo=False)
    add(st, at=(0, 0), **still)
    # ---- hanging things of the season
    spots = [(-15, 5.7), (-12.6, 6.4), (-10.2, 5.6), (-7.6, 6.3), (-5.2, 5.6), (5.2, 5.6), (7.6, 6.3), (10.2, 5.6), (12.6, 6.4), (15, 5.7)]
    pc = ("#ffb3cd", "#ffd95e", "#8fe0c8", "#9ec9ff", "#c79bff", "#ff9d7a")
    for se in ALL:
        o = []
        for i, (x, y) in enumerate(spots):
            zz = -3.8 + (i % 2) * 0.8; o.append(C(0.006, 9 - y, x, y, zz, "#d8c8e4", n=3))
            if se == "summer":
                q = pc[i % 6]; o += [D(0.62, 0.3, 0.62, x, y, zz, q, n=14, cut=90), D(0.63, 0.31, 0.63, x, y, zz, WH, n=14, cut=26), C(0.014, 0.5, x, y - 0.24, zz, BR, n=5)]
            else: o += move(hangers(se), x, y, zz, 1.25)
        add(o, at=(0, 0), season=[se], **still)
    # garlands on the rail
    for se, c1, c2, shape in (("spring", "#ff9dc0", WH, "leaf"), ("autumn", "#ff9d4d", "#e0634a", "leaf"), ("winter", "#3f9a70", "#ff5a6f", "needle")):
        o = []
        for s in (-1, 1):
            for i in range(4):
                a = s * (5.4 + i * 3.6); b = a + s * 3.6; pts = sag(a, 5.2, Z0 + 0.14, b, 5.2, Z0 + 0.14, 0.34, 4)
                o.append(P("swag", [0.1, 0.17, 0.075] if shape != "needle" else [0.13, 0.12, 0.02], None, c1, pts=pts, n=60 if shape != "needle" else 84, shape=shape)); o.append(P("swag", [0.13, 0, 0], None, c2, pts=pts, n=12, shape="balls", r=0.055))
                if se == "winter": o.append(F("bow", 0.42, 0.34, 0.08, a, 5.22, Z0 + 0.2, "#ff5a6f", n=3))
        add(o, at=(0, 0), season=[se], **still)
    # ---- the runway: a long low stage with lights along the edge and a gate of light
    R0, R1, HW = -1.0, 3.3, 1.05; n = int((R1 - R0) / 0.34)
    rw = [B(HW * 2, 0.24, R1 - R0, 0, 0, (R0 + R1) / 2, "#ff9ec4", r=0), B(HW * 2 - 0.16, 0.262, R1 - R0, 0, 0, (R0 + R1) / 2, WH, r=0, f="gloss"), C(1.55, 0.24, 0, 0, R1, "#ff9ec4", n=36, r=0.01), C(1.46, 0.262, 0, 0, R1, WH, n=36, r=0.01, f="gloss"), F("star", 1.5, 1.5, 0.02, 0, 0.268, R1, "#ffd0e2", n=1, e=[-90, 0, 0])]
    rw += [S(0.045, 0.045, 0.045, s * (HW + 0.0), 0.16, R0 + 0.2 + i * 0.34, "#fff0c0", n=6, g="glow") for s in (-1, 1) for i in range(n - 2)] + [S(0.045, 0.045, 0.045, math.sin(a) * 1.55, 0.16, R1 + math.cos(a) * 1.55, "#fff0c0", n=6, g="glow") for a in [math.radians(i * 14 - 126) for i in range(19)]]
    gate = [q for s in (-1, 1) for q in (C(0.16, 0.1, s * 1.35, 0, R0, BR, n=16), C(0.045, 1.0, s * 1.35, 0.1, R0, WH, n=10), F("star", 0.46, 0.46, 0.12, s * 1.35, 1.32, R0, "#fff0c0", n=2, g="glow"), H(0.6, s * 1.35, 1.32, R0 + 0.1, "#8f6a3c"))]
    add(rw + gate, at=(0, 0), **still)
    add([B(0.05, 0.05, 0.05, 0, -0.2, 0, IV, r=0)], many=[[s * 1.35, R0] for s in (-1, 1)], block=[0.3, 0.3], shadow=False)
    taps.append({"id": "show", "label": "Fashion show", "icon": "x-runway", "at": [0, 0.2, 1.7], "box": [2.0, 1.2, 2.4], "stand": [0, -1.5], "face": 0, "act": "show"})
    # ---- the floor piano
    PX, PZ, KW = 7.6, 2.75, 0.42; keys = 10
    pn = [B(keys * KW + 0.24, 0.05, 1.5, PX, 0, PZ, INK, r=0.02)] + [B(KW - 0.03, 0.065, 1.36, PX + (i - (keys - 1) / 2) * KW, 0, PZ, WH, r=0.01) for i in range(keys)] + [B(0.2, 0.09, 0.72, PX + (i - (keys - 1) / 2 + 0.5) * KW, 0, PZ - 0.32, INK, r=0.01) for i in range(keys - 1) if i % 7 not in (2, 6)]
    add(pn, at=(0, 0), **still)
    taps.append({"id": "piano", "label": "Floor piano", "icon": "x-piano", "at": [PX, 0, PZ], "box": [keys * KW, 0.1, 1.4], "stand": [PX, PZ + 0.2], "face": 0, "act": "piano"})
    # ---- round benches with palms, more palms by the columns
    for i, (x, zz, q) in enumerate(((-11.0, 1.3, "#ffb3cd"), (12.6, 1.3, "#a9e2d0"))):
        add(seatring(q), at=(x, zz), block=[2.0, 2.0])
        add(posy(), at=(x + 0.001, zz), **still)
        for k, a in enumerate((-55, 0, 55)): taps.append({"id": f"seat{i}{k}", "label": "Sit down", **({"icon": "seat"} if k == 1 else {}), "at": [x + math.sin(math.radians(a)) * 0.85, 0.2, zz + math.cos(math.radians(a)) * 0.85], "box": [0.75, 0.6, 0.6], "stand": [x + math.sin(math.radians(a)) * 1.45, zz + math.cos(math.radians(a)) * 1.45], "act": "sit", "seat": {"p": [x + math.sin(math.radians(a)) * 0.86, 0.5, zz + math.cos(math.radians(a)) * 0.86], "ry": a}})
    for i, x in enumerate((-19.55, 19.55)): add(palm(4.4, 1 + i * 2), at=(x, -3.9), block=[0.9, 0.9])
    # by the runway: palms, in winter two trees with lights
    three = ["spring", "summer", "autumn"]; spots = [[-5.1, -4.6, 0], [5.6, -4.6, 120]]
    spots = [[-2.3, -4.45, 0, 0.74], [2.3, -4.45, 160, 0.74]]
    add(palm(4.6, 2), many=spots, block=[0.8, 0.8], season=three)
    tree = [C(0.36, 0.42, 0, 0, 0, WH, top=0.42, n=18, f="gloss"), P("fir", [0.85, 2.7, 9, 1], [0, 0.36, 0], "#4f9f7c", n=105, f="plush", c2="white"), P("fir", [0.85, 2.7, 9, 1], [0, 0.36, 0], "#fff0b8", shape="bulbs", n=46, r=0.024, g="glow"), P("fir", [0.85, 2.7, 9, 1], [0, 0.36, 0], "#ff8fb8", shape="balls", n=26, r=0.065, el=[0.02, 0.9]), P("fir", [0.85, 2.7, 9, 1], [0, 0.36, 0], "#ffd95e", shape="balls", n=12, r=0.05, tip=3, el=[0.05, 0.95]), F("star", 0.4, 0.4, 0.1, 0, 3.15, 0, "#ffe9a0", n=1, g="glow")]
    add(tree, many=spots, block=[0.9, 0.9], season=["winter"])
    # ---- kiosk one: balloons
    cart = [B(1.5, 0.75, 0.8, 0, 0.22, 0, "#8fd9f5", r=0.05), B(1.62, 0.07, 0.94, 0, 0.96, 0, WH, r=0.02), B(1.4, 0.05, 0.02, 0, 0.6, 0.41, WH, r=0), B(1.4, 0.05, 0.02, 0, 0.4, 0.41, WH, r=0)] + [C(0.03, 1.5, s * 0.72, 1.0, zz, BR, n=8) for s in (-1, 1) for zz in (-0.36,)] + [O(0.22, 0.03, s * 0.5, 0.22, 0.42, BR, n=18) for s in (-1, 1)] + [B(0.02, 0.4, 0.02, s * 0.5, 0.02, 0.42, BR, r=0) for s in (-1, 1)]
    cart += [B(0.24, 0.05, 1.05, -0.72 + i * 0.24, 2.5, 0, (WH, "#ff8fb8")[i % 2], r=0) for i in range(7)] + [F("half", 0.24, 0.24, 0.03, -0.72 + i * 0.24, 2.52, 0.53, (WH, "#ff8fb8")[i % 2], n=5, e=[180, 0, 0]) for i in range(7)]
    cart += [C(0.09, 0.2, -0.45 + i * 0.3, 1.02, 0.1, q, n=12) for i, q in enumerate((HOT, SUN, "#c79bff"))] + [T(0.02, [[-0.45 + i * 0.3 + dx, 1.2, 0.1], [-0.45 + i * 0.3 + dx * 2.2, 1.42, 0.1]], WH, n=2) for i in range(3) for dx in (-0.03, 0.03)] + [F(("star", "heart", "flower")[i], 0.17, 0.17, 0.04, -0.45 + i * 0.3 + 0.06, 1.48, 0.1, (SUN, HOT, "#9ec9ff")[i], n=2) for i in range(3)]
    add(cart, at=(-6.7, 0.9), block=[1.7, 1.0])
    bl = []
    for i, (x, y, k, q) in enumerate(((-0.62, 2.15, 0, "#ff6f9e"), (0.62, 2.2, 1, "#ffd95e"), (-0.9, 2.75, 1, "#9ec9ff"), (0.95, 2.8, 0, "#c79bff"), (0.0, 3.05, 0, "#ff9d7a"), (-0.45, 3.2, 2, "#8fe0c8"), (0.5, 3.3, 2, "#ff8fb8"))):
        bl += move([S(0.24, 0.28, 0.24, 0, -0.28, 0, q, n=14, f="gloss")] if k == 0 else [F("heart" if k == 1 else "star", 0.56, 0.54, 0.24, 0, 0, 0, q, n=6)], x, y, -0.1) + [T(0.006, [[x, y - 0.27, -0.1], [x * 0.5, 1.5, -0.3], [0.0, 1.1, -0.3]], WH, n=2)]
    add(bl, at=(-6.7, 0.9), anim="sway", id="balloons", **still)
    taps.append({"id": "balloon", "label": "Balloon", "icon": "x-balloons", "at": [-6.7, 0.3, 0.9], "box": [1.8, 1.9, 1.0], "stand": [-6.7, 1.85], "face": 180, "act": "balloon"})
    # ---- kiosk two: things for the hair
    kc = [B(1.7, 0.82, 0.8, 0, 0.06, 0, "#ffc4d9", r=0.05), B(1.8, 0.07, 0.92, 0, 0.88, 0, WH, r=0.02), B(1.7, 0.06, 0.8, 0, 0, 0, BR, r=0)] + [B(0.05, 0.7, 0.05, -0.8 + i * 0.32, 0.1, 0.4, WH, r=0) for i in range(6)]
    kc += [O(0.34, 0.035, -0.5, 1.42, -0.1, BR, n=26, f="metal"), C(0.32, 0.03, -0.5, 1.405, -0.1, "#dff2ff", n=26, e=[90, 0, 0], f="gloss"), C(0.03, 0.2, -0.5, 0.94, -0.1, BR, n=8), C(0.13, 0.03, -0.5, 0.94, -0.1, BR, n=14)]
    rack = [C(0.16, 0.04, 0, 0, 0, BR, n=16), C(0.02, 1.15, 0, 0, 0, BR, n=8), F("bow", 0.3, 0.24, 0.07, 0, 1.24, 0, HOT, n=3)] + [q for j in range(3) for q in ([O(0.24, 0.012, 0, 0.3 + j * 0.32, 0, BR, n=20, e=[90, 0, 0])] + [F(("bow", "flower", "heart", "bow", "star", "flower")[(i + j) % 6], 0.15, 0.13, 0.04, math.sin(a) * 0.25, 0.24 + j * 0.32, math.cos(a) * 0.25, ("#ff5a92", "#9ec9ff", "#ffd95e", "#c79bff", "#8fe0c8", "#ff9d7a")[(i * 2 + j) % 6], n=2, e=[0, math.degrees(a), 0]) for i in range(7) for a in [i / 7 * 6.283]])]
    add(kc, at=(16.6, 1.0), block=[1.9, 1.0]); add(rack, at=(17.05, 0.95, 1.0), id="rack", **still)
    taps.append({"id": "clips", "label": "Hair things", "icon": "k-bow", "at": [16.6, 0.2, 1.0], "box": [1.9, 2.0, 1.0], "stand": [16.6, 1.95], "face": 180, "act": "clips"})
    # ---- small life on the floor
    add([C(0.2, 0.7, 0, 0, 0, "#a9e2d0", top=0.23, n=16), C(0.235, 0.05, 0, 0.7, 0, BR, n=16, f="metal"), C(0.13, 0.02, 0, 0.745, 0, INK, n=14)], many=[[-14.7, -4.9], [12.3, -4.9]], block=[0.5, 0.5])
    # a ring for wishes in the floor pattern, hidden among the plants: a lost pair of sunglasses waiting
    ground = [{"r": [-20, -11.6, 20, 7.0], "c": "#fff7ee", "c2": "#f1dfe6", "pat": "marbletile"}, {"r": [-19.6, -4.55, 19.6, -4.43], "c": BR}, {"r": [-19.6, -4.35, 19.6, -4.27], "c": "#ffc4d9"}, {"r": [-19.6, 4.3, 19.6, 4.42], "c": BR}, {"r": [-19.6, 4.5, 19.6, 4.58], "c": "#ffc4d9"}]
    for x, zz, rx, rz, c in ((0, 1.2, 4.2, 3.0, "#ffe3ec"), (-11, 1.3, 2.4, 1.9, "#ffe9d2"), (12.6, 1.3, 2.4, 1.9, "#dff5ec")):
        ground += [{"pts": [[x + math.cos(a) * rx, zz + math.sin(a) * rz] for a in [i / 14 * 6.283 for i in range(14)]], "c": BR}, {"pts": [[x + math.cos(a) * (rx - 0.09), zz + math.sin(a) * (rz - 0.09)] for a in [i / 14 * 6.283 for i in range(14)]], "c": c}]
    arrive = {"start": {"at": [0, -4.6]}, "avenue": {"at": [0, -4.6]}, "mallup": {"at": [-EX, -2.6]}}
    for sid, *_r in SHOPS: arrive[sid] = {"at": [_r[4], -4.9]}
    return {"id": "mall", "name": "Mall", "icon": "x-mall", "kind": "room", "area": [-19.4, -5.35, 19.4, 5.0], "view": {"tall": 6.6, "wide": 5, "pitch": 11, "y": 2.4, "portrait": {"tall": 8, "wide": 4.0, "pitch": 12, "y": 2.55}},
            "arrive": arrive, "ground": ground, "props": props, "taps": taps,
            "lamps": [{"at": [x, 2.4, Z0 + 0.2], "r": 3.8, "col": q, "always": True} for x, q in ((-17.1, "#ffb3cd"), (-12.2, "#ffe0a0"), (-7.4, "#c79bff"), (0, "#ffdca8"), (7, "#ffd9a0"), (10.6, "#ffd9a0"), (15.9, "#ffe9c0"))] + [{"at": [0, 2.6, 1.5], "r": 4.6, "col": "#ffb8d6"}, {"at": [7.6, 2.4, 2.2], "r": 4, "col": "#ffdca8"}, {"at": [-7, 2.6, 1.7], "r": 4, "col": "#ffdca8"}, {"at": [-12, 3, 1.5], "r": 4, "col": "#ffdca8"}, {"at": [14, 3, 1.5], "r": 4.4, "col": "#ffdca8"}]}


def food_sign(k):
    """The big sign over each counter."""
    if k == "burger": return [P("dome", [0.62, 0.42, 0.34], [0, 0.12, 0], "#eeb267", n=22), B(1.24, 0.12, 0.6, 0, 0.0, 0, "#8a4f35", r=0.05), B(1.32, 0.05, 0.66, 0, 0.1, 0, "#ffd95e", r=0.01), P("torus", [0.52, 0.07], [0, -0.03, 0], "#6fce86", n=26, e=[90, 0, 0], sc=[1.08, 0.6, 1]), B(1.18, 0.16, 0.6, 0, -0.24, 0, "#eeb267", r=0.07)] + [S(0.035, 0.02, 0.02, math.cos(i * 1.1) * 0.34, 0.42 + 0.05 * math.sin(i * 2.3), 0.2, "#fff3d6", n=6) for i in range(6)]
    if k == "noodle": return [L([[0.0, -0.3], [0.28, -0.3], [0.36, -0.2], [0.62, 0.12], [0.66, 0.2], [0.58, 0.2]], "#ff6f7f", n=26), C(0.57, 0.03, 0, 0.13, 0, "#ffd9a0", n=26)] + [T(0.028, [[-0.4 + i * 0.12, 0.16, 0.2], [-0.42 + i * 0.13, 0.3, 0.32], [-0.36 + i * 0.12, 0.17, 0.42]], "#fff0c4", n=3) for i in range(7)] + [T(0.022, [[0.12 + s * 0.05, 0.1, 0.1], [0.5 + s * 0.08, 0.85, 0.05]], "#a86b44", n=2) for s in (-1, 1)] + [S(0.13, 0.03, 0.13, -0.2, 0.2, 0.3, WH, n=12), S(0.06, 0.035, 0.06, -0.2, 0.22, 0.31, "#ffb52e", n=9)] + [T(0.02, [[x, 0.5, 0.1], [x + 0.07, 0.62, 0.1], [x - 0.03, 0.74, 0.1], [x + 0.05, 0.88, 0.1]], WH, n=3, g="glow") for x in (-0.28, 0.0)]
    return [L([[0.0, -0.42], [0.2, -0.42], [0.07, -0.34], [0.07, -0.24], [0.3, -0.08], [0.44, 0.14], [0.38, 0.14]], "#bfe9ff", n=24, f="gloss"), S(0.2, 0.18, 0.18, -0.17, 0.1, 0.02, "#ffb3cd", n=14), S(0.2, 0.18, 0.18, 0.17, 0.1, 0.02, "#fff0c4", n=14), S(0.2, 0.18, 0.18, 0, 0.32, 0.02, "#b98a6a", n=14), S(0.075, 0.075, 0.075, 0.0, 0.64, 0.02, "#ff3f5f", n=10), T(0.01, [[0, 0.76, 0.02], [0.05, 0.9, 0.02]], "#4fa878", n=2), B(0.07, 0.5, 0.07, 0.32, 0.18, -0.03, "#e9b579", r=0.01, e=[0, 0, -26])]


COUNTERS = (("burger", -14.9, "#ffd95e", "#ff7a5c", "#fff3d0", "x-burger"), ("noodle", -11.0, "#ff8f8f", "#ff6f7f", "#ffe9dc", "x-noodles"), ("sweet", -7.1, "#a9e2f5", "#ff8fc0", "#fff0f7", "x-sundae"))


def counter(k, x, c, c2, inn):
    W = 3.7; z = -4.5; o = []
    o += [B(W, 3.3, 0.1, x, 0, -6.5, inn, r=0), B(0.14, 3.3, 2.0, x - W / 2 + 0.07, 0, -5.55, c, r=0), B(0.14, 3.3, 2.0, x + W / 2 - 0.07, 0, -5.55, c, r=0), B(W, 0.9, 0.24, x, 2.75, z - 0.1, c, r=0), B(W, 0.08, 0.36, x, 2.7, z - 0.06, WH, r=0), B(W, 0.08, 0.36, x, 3.6, z - 0.06, WH, r=0), B(W - 0.4, 0.05, 0.1, x, 2.66, z - 0.4, "#fff3cf", r=0, g="glow")]
    o += [B(W - 0.1, 0.9, 0.7, x, 0, z, c, r=0.03), B(W, 0.08, 0.82, x, 0.9, z, WH, r=0.02, f="marble"), B(W - 0.1, 0.12, 0.72, x, 0, z, c2, r=0)] + [B(0.2, 0.62, 0.03, x - W / 2 + 0.32 + i * 0.34, 0.2, z + 0.35, c2 if i % 2 else WH, r=0.01) for i in range(10)]
    o += move(food_sign(k), x, 3.35, z + 0.2, 1.15) + [S(0.045, 0.045, 0.045, x - W / 2 + 0.2 + i * 0.3, 3.68, z + 0.08, "#fff0c0", n=6, g="glow") for i in range(12)]
    # lit boards with pictures of the food, a shelf, jars and cups at the back
    fc = {"burger": ("#eeb267", "#ffd95e", "#ff8fb0"), "noodle": ("#ff6f7f", "#fff0c4", "#8fd18a"), "sweet": ("#ffb3cd", "#e9b579", "#b494f0")}[k]
    for i in range(3):
        bx = x - 1.1 + i * 1.1; o += [B(0.98, 0.62, 0.05, bx, 1.9, -6.38, WH, r=0.01), B(0.9, 0.54, 0.02, bx, 1.94, -6.345, fc[i], r=0), C(0.19, 0.02, bx, 2.21, -6.33, WH, n=18, e=[90, 0, 0]), S(0.13, 0.09, 0.03, bx, 2.13, -6.31, fc[(i + 1) % 3], n=12)]
    o += [B(W - 0.4, 0.9, 0.45, x, 0, -6.2, WH, r=0)] + [C(0.09, 0.26, x - 1.4 + i * 0.24, 0.9, -6.2, fc[i % 3], n=9) for i in range(5)]
    if k == "burger": o += [B(1.0, 0.06, 0.4, x + 0.8, 0.9, -6.15, "#8d84a8", r=0)] + [C(0.11, 0.05, x + 0.5 + i * 0.3, 0.96, -6.15, "#8a4f35", n=12) for i in range(3)] + [B(0.5, 0.35, 0.3, x + 1.45, 1.45, -6.2, "#c9c3d6", r=0.03)]
    elif k == "noodle": o += [C(0.24, 0.34, x + 0.5 + i * 0.62, 0.9, -6.15, "#c9c3d6", n=16) for i in range(2)] + [C(0.22, 0.02, x + 0.5 + i * 0.62, 1.23, -6.15, "#ffe3b0", n=16) for i in range(2)] + [q for i in range(5) for q in (P("gourd", [0.15, 0.26, 0.15], [x - 1.5 + i * 0.75, 2.36, z + 0.3], "#ff6f5f", n=10, flare=0.3, g="glow"), C(0.06, 0.02, x - 1.5 + i * 0.75, 2.62, z + 0.3, BR, n=8))]
    else: o += [B(1.5, 0.5, 0.42, x + 0.75, 0.98, z - 0.02, "#e4f6ff", r=0, g="glass"), B(1.5, 0.04, 0.42, x + 0.75, 1.48, z - 0.02, WH, r=0)] + [S(0.12, 0.09, 0.12, x + 0.17 + i * 0.29, 1.0, z, ("#ffb3cd", "#fff0c4", "#b98a6a", "#a9e2d0", "#c79bff")[i], n=10) for i in range(5)]
    return o


def table(c):
    return [C(0.62, 0.05, 0, 0.72, 0, WH, n=28, f="gloss"), O(0.62, 0.025, 0, 0.745, 0, c, n=28, e=[90, 0, 0]), C(0.05, 0.7, 0, 0.04, 0, BR, n=10), C(0.32, 0.04, 0, 0, 0, BR, n=20)]


def chair(c):
    return [P("puff", [0.5, 0.12, 0.48, 0.0], [0, 0.4, 0], c, r=3, n=6), O(0.24, 0.045, 0, 0.72, -0.2, c, n=20, sc=[1, 1.0, 1]), F("heart", 0.26, 0.24, 0.04, 0, 0.72, -0.2, WH, n=3)] + [C(0.018, 0.42, sx * 0.18, 0, sz * 0.17, BR, n=6) for sx in (-1, 1) for sz in (-1, 1)] + [C(0.018, 0.2, sx * 0.12, 0.46, -0.2, BR, n=6) for sx in (-1, 1)]


def mallup():
    props, taps = [], []
    def add(parts, **k):
        if k.get("at") == (0, 0) and "id" not in k and not k.get("block", True):
            for x, q in spread(parts): props.append(prop(q, **{**k, "at": (x, 0)}))
        else: props.append(prop(parts, **k))
    still = dict(block=False, shadow=False); g = []
    # ---- food court
    for k, x, c, c2, inn, icon in COUNTERS:
        add(counter(k, x, c, c2, inn), at=(0, 0), **still)
        taps.append({"id": k, "label": {"burger": "Burgers", "noodle": "Noodles", "sweet": "Sweets"}[k], "icon": icon, "at": [x, 0.6, -4.5], "box": [2.6 if k == "burger" else 3.3, 1.6, 0.9], "stand": [x, -3.65], "face": 180, "act": "order-" + k})
    add([B(0.1, 0.1, 0.1, 0, -0.3, 0, IV, r=0)], many=[[x, -4.75] for _, x, *_r in COUNTERS], block=[3.85, 1.4], shadow=False)
    taps[0]["at"][0] -= 0.55; taps[0]["stand"][0] -= 0.4
    add([B(0.9, 0.05, 0.42, 0, 0, 0, "#c98d5e", r=0.03, f="woodx"), C(0.12, 0.16, -0.34, 0.05, -0.08, WH, n=12), F("star", 0.26, 0.26, 0.06, 0.34, 0.2, -0.1, SUN, n=2), C(0.012, 0.1, 0.34, 0.03, -0.1, BR, n=6)], at=(-13.75, 0.98, -4.45), **still)
    taps.append({"id": "job", "label": "Help out", "icon": "x-apron", "at": [-13.65, 0.7, -4.45], "box": [0.9, 1.3, 0.8], "stand": [-13.75, -3.65], "face": 180, "act": "job"})
    seats = 0
    for i, (x, z, c) in enumerate(((-15.0, -0.9, "#ff9dbd"), (-11.0, -0.9, "#8fd9c4"), (-13.0, 1.6, "#ffcf6b"), (-9.0, 1.6, "#b9a2f0"))):
        add(table(c), at=(x, z), block=[1.0, 1.0])
        for s in (-1, 1):
            add(chair(c), at=(x + s * 0.95, z), ry=-s * 90 + (s * 25), block=[0.4, 0.4]); seats += 1
            taps.append({"id": f"chair{seats}", "label": "Sit down", **({"icon": "seat"} if s > 0 else {}), "at": [x + s * 0.95, 0.1, z], "box": [0.62, 0.95, 0.62], "stand": [x + s * 0.95, z + 0.72], "act": "table"})
    # ---- behind and around: walls, windows in the roof line, the open middle
    for a, b in ((-17.2, -5.2), (5.2, 19.6)): g += [B(b - a, 0.3, 0.4, (a + b) / 2, 3.68, -4.7, IV, r=0), B(b - a, 4.4, 0.1, (a + b) / 2, 3.9, -6.6, LI, r=0), B(b - a, 0.24, 0.3, (a + b) / 2, 7.6, -6.5, IV, r=0)]
    for x in (-15.6, -13.3, -11.0, -8.7, -6.4, 6.6, 8.9, 11.2, 13.5, 15.8, 18.1): g += [P("arch", [1.7, 2.5, 0.12], [x, 4.5, -6.54], IV, n=9), P("arch", [1.46, 2.36, 0.12], [x, 4.5, -6.5], "#ffe0b8", n=9, g="pane"), B(0.05, 2.3, 0.05, x, 4.5, -6.42, IV, r=0), B(1.45, 0.05, 0.05, x, 5.8, -6.42, IV, r=0)]
    for s, x in ((-1, -17.1), (1, 19.6)): g += [B(0.3, 7.9, 9, x, 0, -2.2, BL if s < 0 else "#fff1f4", r=0), B(0.36, 0.3, 9, x, 0, -2.2, IV, r=0)]
    for x in (-5.35, 5.35): g += move(column(7.6, IV, 0.26), x, 0, -4.45)
    # the open middle: the floor below, the great window, shops down there
    z = -13.4; Y = -4.2
    g += [B(13.5, 0.1, 13.4, 0, Y - 0.1, -8.5, "#fff3ea", r=0), B(10.6, 4.3, 0.12, 0, Y, -2.44, LI, r=0), B(0.12, 4.3, 11, -5.3, Y, -8.0, BL, r=0), B(0.12, 4.3, 11, 5.3, Y, -8.0, BL, r=0), B(10.6, 0.36, 0.26, 0, -0.34, -2.44, IV, r=0), B(10.6, 0.05, 0.3, 0, -0.06, -2.42, BR, r=0)]
    g += [B(1.9, 0.2, 4.2, 0, Y, -7.6, "#ff9ec4", r=0), B(1.74, 0.22, 4.2, 0, Y, -7.6, WH, r=0), C(1.35, 0.21, 0, Y, -5.4, "#ff9ec4", n=26), C(1.25, 0.23, 0, Y, -5.4, WH, n=26), F("star", 1.3, 1.3, 0.02, 0, Y + 0.24, -5.4, "#ffc4da", n=1, e=[-90, 0, 0])] + [S(0.05, 0.05, 0.05, s * 0.95, Y + 0.16, -9.5 + i * 0.6, "#fff0c0", n=6, g="glow") for s in (-1, 1) for i in range(7)]
    for s, q in ((-1, "#7fc4f5"), (1, "#ff9ec4")): g += [B(3.6, 2.5, 0.2, s * 3.4, Y, -13.2, q, r=0), B(3.0, 1.5, 0.06, s * 3.4, Y + 0.45, -13.08, "#fff0cf", r=0, g="glow"), B(3.7, 0.5, 0.5, s * 3.4, Y + 2.4, -13.1, WH, r=0)] + [B(0.4, 0.3 + 0.2 * (i % 3), 0.05, s * 3.4 - 1.1 + i * 0.55, Y + 0.45, -13.0, ("#ff6f9e", "#ffd95e", "#6fce86", "#b494f0", "#ff9d4d")[i], r=0) for i in range(5)]
    g += [B(11, 4.2, 0.1, 0, Y, z, BL, r=0), P("arch", [2.6, 3.3, 0.1], [0, Y, z + 0.1], BR), P("arch", [2.36, 3.18, 0.1], [0, Y, z + 0.14], "#ffe0b8", g="pane")]
    g += [B(11, 0.4, 0.8, 0, -0.4, z + 0.2, IV, r=0), B(11, 0.06, 0.06, 0, 0.95, z + 0.5, BR, r=0)] + [B(0.05, 1.0, 0.05, -5.2 + i * 1.3, 0, z + 0.5, BR, r=0) for i in range(9)] + [T(0.1, arc(0, 3.0, 5.0, 0, 180, 14, z), WH, n=2), T(0.05, arc(0, 3.0, 2.6, 0, 180, 10, z), WH, n=2)] + [B(0.09, 3.0, 0.09, x, 0, z, WH, r=0) for x in (-5.0, -2.6, 0, 2.6, 5.0)] + [T(0.045, [[math.cos(a) * 2.6, 3.0 + math.sin(a) * 2.6, z], [math.cos(a) * 4.95, 3.0 + math.sin(a) * 4.95, z]], WH, n=1) for a in [math.pi * i / 6 for i in range(1, 6)]] + [B(10, 0.08, 0.1, 0, 3.0, z, WH, r=0)]
    # the rail in front, with flower boxes
    for a, b in ((-2.85, 2.85), (-5.1, -4.35), (4.35, 5.1)):
        w = b - a; m = (a + b) / 2; g += [B(w, 0.06, 0.08, m, 1.0, -2.3, BR, r=0), B(w, 0.06, 0.1, m, 0.0, -2.3, WH, r=0)] + [B(0.05, 1.0, 0.05, x, 0, -2.3, BR, r=0) for x in (a, b)] + ([B(0.05, 1.0, 0.05, x, 0, -2.3, BR, r=0) for x in (-0.95, 0.95)] if w > 3 else [])
    add([B(5.6, 0.86, 0.02, 0, 0.1, -2.3, "#e4f6ff", r=0, g="glass")], at=(0, 0), **still)
    g += [P("swag", [0.17, 0.24, 0.09], None, LEAFS[i % 2], pts=[[a, 1.0, -2.36], [(a + b) / 2, 1.08, -2.34], [b, 1.0, -2.36]], n=30, shape="leaf") for i, (a, b) in enumerate(((-2.8, -1.1), (1.1, 2.8)))]
    add([B(0.1, 0.1, 0.1, 0, -0.3, 0, IV, r=0)], at=(0, -2.5), block=[5.7, 0.6], shadow=False); add([B(0.1, 0.1, 0.1, 0, -0.3, 0, IV, r=0)], many=[[-4.75, -2.5], [4.75, -2.5]], block=[0.8, 0.6], shadow=False)
    add([B(0.1, 0.1, 0.1, 0, -0.3, 0, IV, r=0)], at=(0, -4.3), block=[11, 3.0], shadow=False)
    taps.append({"id": "down-look", "label": "Look down", "icon": "x-look", "at": [0, 0.3, -2.35], "box": [2.4, 1.1, 0.5], "stand": [0, -1.75], "face": 180, "act": "balcony"})
    taps.append({"id": "down", "label": "Go downstairs", "icon": "x-stairs", "at": [EX, 0, -2.5], "box": [1.3, 1.6, 0.8], "stand": [EX, -1.75], "act": "enter"})
    add(g, at=(0, 0), **still)
    for x in (-EX, EX):
        o, gl = stairs_case(x, -2.5, -RISE); add(o, at=(0, 0), **still); add(gl, at=(0, 0), **still)
    # ---- the movie theater
    CX = 10.7; W = 9.4; zc = -4.7; q = [B(W, 3.5, 0.2, CX, 0, -6.4, "#5b2a6b", r=0), B(W, 0.03, 2.2, CX, 0.0, -5.4, "#c23a6b", r=0)]
    q += [B(1.0, 3.5, 1.8, CX + s * (W / 2 - 0.5), 0, -5.5, "#7a3a8f", r=0) for s in (-1, 1)] + [B(0.08, 3.4, 0.06, CX + s * (W / 2 - 0.5) + d, 0, -4.57, BR, r=0) for s in (-1, 1) for d in (-0.42, 0.42)]
    # sunburst over the doors, the doors open into rosy light
    q += [B(2.9, 2.7, 0.06, CX, 0, -6.26, "#ff9db0", r=0, g="glow"), B(0.16, 2.9, 0.3, CX - 1.5, 0, -6.2, BR, r=0), B(0.16, 2.9, 0.3, CX + 1.5, 0, -6.2, BR, r=0), B(3.2, 0.16, 0.3, CX, 2.8, -6.2, BR, r=0)]
    q += [z_ for s in (-1, 1) for z_ in (B(0.08, 2.6, 1.0, CX + s * 1.38, 0.02, -5.72, "#a8325f", r=0, e=[0, s * 12, 0]), P("cloth", [0.02], None, "#e0457a", n=8, pts=[[CX + s * (1.36 - (j / 6) * w), y, -6.05 + 0.05 * math.sin(j * 2.2)] for y, w in ((2.75, 1.2), (1.8, 0.75), (1.1, 0.35), (0.1, 0.5)) for j in range(7)]))]
    # the marquee: a big bright board with a rounded front and a tower of light
    q += [B(8.0, 0.95, 1.2, CX, 3.0, zc, "#fff6e4", r=0), B(8.2, 0.16, 1.34, CX, 2.88, zc, "#ff4f86", r=0), B(8.2, 0.16, 1.34, CX, 3.92, zc, "#ff4f86", r=0), B(7.7, 0.7, 0.04, CX, 3.12, zc + 0.61, "#fff3cf", r=0, g="glow")]
    q += [F(sh, 0.5, 0.5, 0.06, CX - 3.2 + i * 1.07, 3.47, zc + 0.66, c, n=4) for i, (sh, c) in enumerate((("moon", "#6b5bd0"), ("star", "#ff9d4d"), ("heart", "#ff4f86"), ("flower", "#3fbf9a"), ("bolt", "#ffb52e"), ("cloud", "#5fb0ec"), ("star", "#b45fd0")))]
    q += [B(1.1, 3.0, 0.5, CX, 4.0, zc + 0.1, "#7a3a8f", r=0), B(0.86, 2.7, 0.06, CX, 4.1, zc + 0.36, "#ff9ec4", r=0, g="glow"), P("arch", [1.1, 0.7, 0.5], [CX, 6.95, zc + 0.1], "#7a3a8f"), F("star", 1.1, 1.1, 0.16, CX, 7.6, zc + 0.3, "#fff0c0", n=2, g="glow")]
    for i, (sh, c) in enumerate((("star", "#7a3a8f"), ("moon", "#7a3a8f"), ("heart", "#7a3a8f"))): q.append(F(sh, 0.56, 0.56, 0.05, CX, 6.2 - i * 0.82, zc + 0.42, c, n=4))
    for s in (-1, 1): q += [T(0.035, [[CX + s * (0.75 + k * 0.42), 4.05, zc + 0.1], [CX + s * (0.75 + k * 0.42), 6.6 - k * 0.62, zc + 0.1], [CX + s * (0.6 + k * 0.2), 6.9 - k * 0.6, zc + 0.1]], ("#ff6fb0", "#ffd95e", "#5fe0ff")[k], n=3, g="glow") for k in range(3)]
    # poster cases, all invented pictures
    posters = (("#2b2a6e", "moon", "#ffe9a0", "#7fd6ff"), ("#ff8f6b", "heart", "#fff0e0", "#ffd95e"), ("#2f8f7f", "leaf", "#ffd95e", "#bff0d0"), ("#6b3fa0", "bolt", "#ffe14d", "#ff8fc0"))
    for i, (bg, sh, c1, c3) in enumerate(posters):
        x = CX + (-3.2, -2.1, 2.1, 3.2)[i]; zz = -6.2; o = [B(1.02, 1.5, 0.1, x, 0.75, zz, BR, r=0), B(0.9, 1.38, 0.04, x, 0.81, zz + 0.05, bg, r=0), F(sh, 0.6, 0.6, 0.05, x, 1.66, zz + 0.09, c1, n=4), B(0.9, 0.34, 0.02, x, 0.81, zz + 0.075, c3, r=0), F("cloud" if i != 2 else "flower", 0.5, 0.32, 0.03, x - 0.12, 1.16, zz + 0.1, c3, n=4), B(0.6, 0.05, 0.02, x, 0.93, zz + 0.09, WH, r=0)]
        q += o + [B(0.9, 0.04, 0.08, x, 2.28, zz + 0.05, "#fff3cf", r=0, g="glow")]
    # velvet ropes and carpet
    for s in (-1, 1): q += [z_ for zz in (-3.9, -2.9) for z_ in (C(0.03, 0.85, CX + s * 1.35, 0, zz, BR, n=8), C(0.15, 0.03, CX + s * 1.35, 0, zz, BR, n=14), S(0.055, 0.055, 0.055, CX + s * 1.35, 0.86, zz, BR, n=8))] + [T(0.032, sag(CX + s * 1.35, 0.8, -3.9, CX + s * 1.35, 0.8, -2.9, 0.26, 4), "#e0457a", n=2)]
    add(q, at=(0, 0), **still)
    add([B(0.1, 0.1, 0.1, 0, -0.3, 0, IV, r=0)], many=[[CX + s * 3.0, -5.6] for s in (-1, 1)], block=[3.4, 1.5], shadow=False); add([B(0.1, 0.1, 0.1, 0, -0.3, 0, IV, r=0)], many=[[CX + s * 1.35, -3.4] for s in (-1, 1)], block=[0.24, 1.2], shadow=False)
    taps.append({"id": "cinema", "label": "Go to the movies", "icon": "x-marquee", "at": [CX, 0, -5.9], "box": [2.6, 2.7, 0.6], "stand": [CX, -4.9], "act": "go:cinema"})
    taps.append({"id": "posters", "label": "Posters", "at": [CX + 2.95, 0.7, -6.1], "box": [2.3, 1.7, 0.3], "stand": [CX + 2.95, -4.4], "face": 180, "act": "posters"})
    # a popcorn cart by the carpet
    pc = [B(0.9, 0.7, 0.6, 0, 0.2, 0, "#ff5a6f", r=0.03), B(0.96, 0.05, 0.66, 0, 0.9, 0, WH, r=0), B(1.0, 0.1, 0.7, 0, 1.75, 0, "#ff5a6f", r=0.02), P("dome", [0.5, 0.2, 0.34], [0, 1.85, 0], WH, n=16)] + [C(0.022, 0.82, a * 0.44, 0.94, b * 0.29, BR, n=6) for a in (-1, 1) for b in (-1, 1)] + [O(0.24, 0.025, -0.25, 0.24, 0.32, BR, n=18), C(0.14, 0.2, 0.12, 1.42, 0, "#c9c3d6", top=0.17, n=14)] + [S(0.07, 0.06, 0.07, -0.36 + (i % 8) * 0.1, 0.96 + (i // 8) * 0.08, -0.12 + (i % 3) * 0.13, ("#fff3cf", "#ffe08a", "#fffaf0")[i % 3], n=6) for i in range(24)] + [B(0.13, 0.66, 0.02, -0.36 + i * 0.24, 0.22, 0.305, WH, r=0) for i in range(4)]
    add(pc, at=(6.9, -3.2), id="popcorn", block=[1.0, 0.7]); add([B(0.88, 0.8, 0.58, 0, 0.94, 0, "#e4f6ff", r=0, g="glass")], at=(6.9, -3.2), **still)
    taps.append({"id": "popcorn", "label": "Popcorn", "icon": "t-popcorn", "at": [6.9, 0.2, -3.2], "box": [1.0, 1.9, 0.7], "stand": [6.9, -2.35], "face": 180, "act": "popcorn"})
    # ---- the photo booth
    BX = 17.6; bz = -5.0
    bt = [B(2.6, 2.5, 0.12, 0, 0, -0.7, "#8fd9f5", r=0), B(0.14, 2.5, 1.5, -1.3, 0, 0, "#ff8fc0", r=0), B(0.14, 2.5, 1.5, 1.3, 0, 0, "#ff8fc0", r=0), B(2.9, 0.62, 1.7, 0, 2.5, 0, "#ff8fc0", r=0.04), B(2.6, 0.42, 0.05, 0, 2.6, 0.86, "#fff3cf", r=0, g="glow"), B(2.4, 0.05, 1.4, 0, 0, 0, WH, r=0)] + [F(("heart", "star", "heart", "star")[i], 0.32, 0.32, 0.05, -0.84 + i * 0.56, 2.81, 0.9, ("#ff4f86", "#ffb52e", "#8f6fe0", "#3fbf9a")[i], n=4) for i in range(4)] + [S(0.055, 0.055, 0.055, s * 1.3, 0.3 + i * 0.32, 0.78, "#fff0c0", n=6, g="glow") for s in (-1, 1) for i in range(7)]
    bt += [z_ for s in (-1, 1) for z_ in (P("cloth", [0.02], None, "#b494f0", n=7, pts=[[s * (1.22 - (j / 6) * w), y, 0.62 + 0.05 * math.sin(j * 2.3)] for y, w in ((2.5, 0.75), (1.5, 0.42), (0.95, 0.2), (0.1, 0.32)) for j in range(7)]),)]
    add(bt, at=(BX, bz), **still); add([B(0.1, 0.1, 0.1, 0, -0.3, 0, IV, r=0)], many=[[BX - 1.3, bz], [BX + 1.3, bz]], block=[0.16, 1.5], shadow=False); add([B(0.1, 0.1, 0.1, 0, -0.3, 0, IV, r=0)], at=(BX, bz - 0.8), block=[2.6, 0.3], shadow=False)
    taps.append({"id": "booth", "label": "Photo booth", "icon": "x-booth", "at": [BX, 0.1, bz + 0.3], "box": [2.3, 2.2, 0.8], "stand": [BX, bz + 1.4], "act": "booth"})
    # ---- things on the floor
    add([C(0.42, 0.62, 0, 0, 0, WH, top=0.5, n=20, f="gloss"), O(0.5, 0.025, 0, 0.61, 0, BR, n=20, e=[90, 0, 0])] + [S(0.2, 0.26, 0.2, math.cos(a) * 0.26, 0.55, math.sin(a) * 0.26, LEAFS[i % 3], n=8, g="sway") for i, a in enumerate((0, 1.26, 2.5, 3.77, 5.0))] + [F("flower", 0.2, 0.2, 0.05, math.cos(a) * 0.36, 0.95, math.sin(a) * 0.36, ("#ff8fb8", WH, "#ffd95e")[i % 3], n=2, e=[-50, 0, 0], g="sway") for i, a in enumerate((0.5, 1.6, 2.7, 3.8, 5.2, 6.0))], many=[[-5.3, -3.45], [5.3, -3.45], [15.9, -3.9]], block=[0.95, 0.95])
    for x in (2.2, 7.6): pass
    # ---- lights and seasonal things under the glass
    st = []
    for x in range(-16, 19, 7): st += bulbs((x, 6.2, -3.4), (x + 7, 6.2, -3.4), 0.7, 11, ("#ffe6a8",), 0.05, "#c9b3d9", halo=False)
    add(st, at=(0, 0), **still)
    spots = [(-14.6, 5.5), (-11, 6.0), (-7.4, 5.5), (-2.4, 5.4), (0, 6.0), (2.4, 5.4), (17.4, 5.7)]; pcs = ("#ffb3cd", "#ffd95e", "#8fe0c8", "#9ec9ff", "#c79bff")
    for se in ALL:
        o = []
        for i, (x, y) in enumerate(spots):
            zz = -4.0 if abs(x) > 4 else -7.5; o.append(C(0.006, 9 - y, x, y, zz, "#d8c8e4", n=3))
            if se == "summer": o += [D(0.6, 0.3, 0.6, x, y, zz, pcs[i % 5], n=14, cut=90), D(0.61, 0.31, 0.61, x, y, zz, WH, n=14, cut=26)]
            else: o += move(hangers(se), x, y, zz, 1.3)
        add(o, at=(0, 0), season=[se], **still)
    for se, c1, c2, shape in (("spring", "#ff9dc0", WH, "leaf"), ("autumn", "#ff9d4d", "#e0634a", "leaf"), ("winter", "#3f9a70", "#ff5a6f", "needle")):
        o = []
        for a, b in ((-2.8, 0), (0, 2.8)):
            pts = sag(a, 1.0, -2.2, b, 1.0, -2.2, 0.26, 4); o += [P("swag", [0.13, 0.12, 0.02] if shape == "needle" else [0.1, 0.17, 0.075], None, c1, pts=pts, n=110 if shape == "needle" else 50, shape=shape), P("swag", [0.13, 0, 0], None, c2, pts=pts, n=9, shape="balls", r=0.05)]
        add(o, at=(0, 0), season=[se], **still)
    ground = [{"r": [-17.2, -6.6, -5.2, 6.5], "c": "#fff7ee", "c2": "#f1dfe6", "pat": "marbletile"}, {"r": [5.2, -6.6, 19.8, 6.5], "c": "#fff7ee", "c2": "#f1dfe6", "pat": "marbletile"}, {"r": [-5.2, -2.45, 5.2, 6.5], "c": "#fff7ee", "c2": "#f1dfe6", "pat": "marbletile"}, {"r": [-16.6, -2.3, -7.2, 3.2], "c": BR}, {"r": [-16.5, -2.2, -7.3, 3.1], "c": "#ffe9f0", "c2": "#ffd3e2", "pat": "checker"}, {"r": [CX - 1.2, -6.2, CX + 1.2, -1.6], "c": BR}, {"r": [CX - 1.1, -6.2, CX + 1.1, -1.7], "c": "#e0457a"}, {"r": [-7.0, 3.6, 19.5, 3.7], "c": BR}]
    return {"id": "mallup", "name": "Mall upstairs", "icon": "x-tray", "kind": "room", "area": [-16.6, -5.4, 19.3, 4.2], "view": {"tall": 6.6, "wide": 5, "pitch": 11, "y": 2.4, "portrait": {"tall": 8, "wide": 4.0, "pitch": 12, "y": 2.55}},
            "arrive": {"start": {"at": [-EX, -1.75]}, "cinema": {"at": [CX, -4.6]}}, "ground": ground, "props": props, "taps": taps,
            "lamps": [{"at": [x, 2.3, -4.2], "r": 3.6, "col": q_, "always": True} for x, q_ in ((-14.9, "#ffd9a0"), (-11, "#ffb8a0"), (-7.1, "#ffc4dc"), (CX, "#ff9dc0"), (CX - 3, "#ffc48a"), (CX + 3, "#ffc48a"), (BX, "#ffd0e6"))] + [{"at": [x, 3, 0.8], "r": 4.2, "col": "#ffdca8"} for x in (-13, -9, -2, 3, 9, 15)]}


def tidy(place):
    """Whole centimeters sideways and up are fine enough, and make a smaller file."""
    for q in place["props"]:
        for a in q.get("parts", ()):
            if "p" in a and "id" not in q: a["p"] = [round(a["p"][0], 2), round(a["p"][1], 2), a["p"][2]] if abs(a["p"][1]) > 0.35 else a["p"]
            if "pts" in a and a["s"] in ("swag", "tube", "cloth"): a["pts"] = [[round(v, 2) for v in t] for t in a["pts"]]
    return place


FOLDER = os.path.join(os.path.dirname(__file__), "..", "src", "data", "places")
if __name__ == "__main__":
    save(os.path.join(FOLDER, "mall.json"), tidy(mall()))
    save(os.path.join(FOLDER, "mallup.json"), tidy(mallup()))
