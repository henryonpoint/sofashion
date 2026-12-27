"""Montmartre: the steps up to the white church, a windmill, and the square where the painters stand. What stands still. Run by itself: python3 tools/fr_quarter.py
x -24…24. From the left: windmill garden, jazz club, cinema, the steps (middle), bistro, vintage shop, home, the terrace over the city. What moves is in src/places/fr-quarter.ts."""
import math, random, os
from townkit import *
import townkit

r = random.Random(9)
props, taps, lamps = [], [], []
def put(parts=None, **k): props.append(prop(parts, **k))
def quiet(parts=None, **k): props.append(prop(parts, block=False, shadow=False, **k))
def wall(x, z, w, d): props.append(prop([B(0.1, 0.1, 0.1, 0, -0.5, 0, "sand")], at=(x, z), block=[w, d], shadow=False))
def tap(id, label, icon, x, z, box, act, stand=None, y=0, **k): taps.append({"id": id, "label": label, **({"icon": icon} if icon else {}), "at": [x, y, z], "box": box, **({"stand": stand} if stand else {}), "act": act, **k})
F0 = -3.2
STONE, STONE2, TRIM, ZINC, ZINC2, IRON, POT, LEAF, LEAF2, GOLD = "#f3e6cc", "#e0cfae", "#fff7e6", "#8f9db0", "#76849a", "#2f3a44", "#d0764f", "#5d9a62", "#478052", "#e2b34e"
PANES = ("#ffdf9a", "#ffc98a", "#ffe9b8", "#8fa6c9", "#ffdf9a")

def tri(w, h, t, x, y, z, c): return F("tri", w, h, t, x, y, z, c, n=2, e=[180, 0, 0])
# ---------- pieces of a Paris street ----------
def geraniums(x, y, z, w, n, cols=("#e8433f", "#ff6f8f")):
    p = [B(w, 0.13, 0.16, x, y, z, POT)]
    for i in range(n):
        a = x - w / 2 + (i + 0.5) * w / n
        p += [S(w / n * 0.62, 0.11, 0.12, a, y + 0.08, z, LEAF if i % 2 else LEAF2, n=5, g="sway"), S(0.07, 0.06, 0.06, a + 0.03, y + 0.21, z + 0.06, cols[i % len(cols)], n=4, g="sway"), S(0.055, 0.05, 0.05, a - 0.06, y + 0.12, z + 0.11, cols[(i + 1) % len(cols)], n=4, g="sway")]
    return p

def window(x, y, w=0.82, h=1.5, shut=None, rail=None, box=False, arch=False, i=0):
    """A tall French window: two leaves, a stone surround, shutters, and a low iron rail."""
    c = PANES[i % len(PANES)]
    p = [B(w + 0.24, h + 0.12, 0.08, x, y, 0.02, TRIM), B(w, h, 0.05, x, y + 0.02, 0.05, c, g="pane"), B(0.05, h, 0.04, x, y, 0.09, TRIM), B(w, 0.04, 0.03, x, y + h * 0.3, 0.085, TRIM), B(w, 0.04, 0.03, x, y + h * 0.68, 0.085, TRIM), B(w + 0.4, 0.1, 0.2, x, y + h + 0.1, 0.08, TRIM), B(w + 0.34, 0.08, 0.18, x, y - 0.08, 0.08, TRIM)]
    if arch: p += [F("half", w + 0.24, w + 0.1, 0.08, x, y + h + 0.1, 0.03, TRIM, n=8), F("half", w, w * 0.86, 0.05, x, y + h + 0.1, 0.07, c, g="pane", n=8)]
    if shut:
        for s in (-1, 1): p += [B(w * 0.5, h + 0.02, 0.05, x + s * (w * 0.75 + 0.13), y, 0.04, shut), B(w * 0.36, 0.025, 0.02, x + s * (w * 0.75 + 0.13), y + 0.12, 0.075, TRIM, rep=[6, 0, (h - 0.2) / 6, 0])]
    if rail: p += [B(w + 0.1, 0.035, 0.03, x, y + 0.5, 0.2, rail), B(w + 0.1, 0.03, 0.03, x, y + 0.08, 0.2, rail), B(0.02, 0.44, 0.02, x - w / 2, y + 0.08, 0.2, rail, rep=[7, w / 6, 0, 0]), *[O(0.07, 0.01, x + d * w * 0.25, y + 0.3, 0.2, rail, n=8) for d in (-1, 0, 1)]]
    if box: p += geraniums(x, y + (0.02 if not rail else 0.03), 0.17 if not rail else 0.3, w + 0.05, 4)
    return p

def balcony(x, y, w, plants=True):
    """A long balcony on scrolled brackets."""
    n = int(w / 0.16)
    p = [B(w, 0.12, 0.62, x, y - 0.12, 0.3, TRIM), B(w, 0.05, 0.05, x, y + 0.74, 0.58, IRON), B(w, 0.03, 0.03, x, y + 0.1, 0.58, IRON), B(0.022, 0.66, 0.022, x - w / 2 + 0.03, y + 0.08, 0.58, IRON, rep=[n, (w - 0.06) / (n - 1), 0, 0])]
    k = int(w / 0.5)
    for i in range(k): p.append(O(0.13, 0.013, x - w / 2 + (i + 0.5) * w / k, y + 0.42, 0.585, IRON, n=8))
    for s in (-1, 1): p += [B(0.05, 0.05, 0.58, x + s * w / 2, y + 0.74, 0.3, IRON), B(0.14, 0.3, 0.4, x + s * w * 0.4, y - 0.42, 0.18, TRIM)]
    if plants:
        for i in range(int(w / 1.1)): p += move(geraniums(0, 0, 0, 0.8, 4), x - w / 2 + (i + 0.5) * w / int(w / 1.1), y + 0.52, 0.72)
    return p

def roof(w, y, dorm, h=1.7, chim=True, seed=0):
    """Zinc, steep in front, with dormers and a row of clay chimney pots."""
    p = [B(w + 0.1, 0.16, 0.34, 0, y - 0.3, 0.12, TRIM), B(w + 0.24, 0.12, 0.5, 0, y - 0.14, 0.16, TRIM), B(0.1, 0.15, 0.26, -w / 2 + 0.14, y - 0.46, 0.12, TRIM, rep=[int(w / 0.36), (w - 0.28) / (int(w / 0.36) - 1), 0, 0]),
         B(w, h * 1.05, 0.12, 0, y - 0.02, -0.3, ZINC, e=[-18, 0, 0]), B(w, h * 0.97, 2.4, 0, y, -1.85, ZINC), B(w + 0.08, 0.1, 2.9, 0, y + h, -1.75, ZINC2), B(0.035, h * 1.04, 0.04, -w / 2 + 0.2, y, -0.24, ZINC2, e=[-18, 0, 0], rep=[int(w / 0.5), (w - 0.4) / (int(w / 0.5) - 1), 0, 0])]
    for i, x in enumerate(dorm):
        c = PANES[(i + seed) % 5]
        p += [B(0.8, 1.02, 0.7, x, y + 0.1, -0.24, TRIM), F("half", 0.94, 0.8, 0.8, x, y + 1.1, -0.22, ZINC2, n=8), B(0.52, 0.8, 0.05, x, y + 0.22, 0.12, c, g="pane"), F("half", 0.52, 0.44, 0.05, x, y + 1.03, 0.19, c, g="pane", n=7), B(0.04, 0.95, 0.03, x, y + 0.22, 0.16, TRIM), B(0.9, 0.08, 0.26, x, y + 0.1, 0.12, TRIM)]
    if chim:
        for s in (-1, 1): p += [B(0.4, 1.0, 1.1, s * (w / 2 - 0.22), y + h - 0.1, -1.2, STONE2), B(0.48, 0.08, 1.18, s * (w / 2 - 0.22), y + h + 0.88, -1.2, TRIM), C(0.075, 0.3, s * (w / 2 - 0.22), y + h + 0.96, -1.6, POT, top=0.06, n=7, rep=[4, 0, 0, 0.27])]
    return p

def body(w, h, c, d=3.6): return [B(w, h, d, 0, 0, -d / 2, c), B(w + 0.04, 0.42, 0.1, 0, 0, 0.02, STONE2)]
def lines(w, y0, y1, c=STONE2): n = int((y1 - y0) / 0.32); return [B(w, 0.02, 0.02, 0, y0, 0.005, c, rep=[n, 0, (y1 - y0) / n, 0])]

def awning(x, y, w, cols, out=0.95, drop=0.42):
    n = max(5, round(w / 0.26) | 1); s = w / n; ln = math.hypot(out, drop); a = math.degrees(math.atan2(drop, out)); p = []
    for j, c in enumerate(cols):
        k = len(range(j, n, 2)); x0 = x - w / 2 + (j + 0.5) * s
        p += [B(s * 1.01, 0.04, ln, x0, y - drop / 2, out / 2 + 0.05, c, e=[a, 0, 0], rep=[k, 2 * s, 0, 0]), F("half", s, 0.3, 0.02, x0, y - drop + 0.01, out + 0.05, c, n=4, e=[180, 0, 0], rep=[k, 2 * s, 0, 0])]
    return p

def lantern(x, y, z=0.28): return [T(0.018, [[x, y + 0.5, 0.05], [x, y + 0.56, z * 0.6], [x, y + 0.42, z]], IRON, n=4), C(0.09, 0.24, x, y + 0.08, z, "#fff0c0", top=0.12, n=6, g="glow"), K(0.15, 0.12, x, y + 0.32, z, IRON, n=6), H(0.75, x, y + 0.2, z + 0.12, "#ffcf8a", n=10)]

def door(x, w, h, c, glass=True, knob=GOLD, lite="#ffe2a0"):
    p = [B(w + 0.26, h + 0.16, 0.14, x, 0, 0.04, TRIM), B(w, h, 0.08, x, 0.02, 0.1, c), B(0.03, h, 0.02, x, 0.02, 0.15, IRON)]
    for s in (-1, 1):
        q = x + s * w / 4
        p += [B(w * 0.36, h * 0.24, 0.03, q, h * 0.08, 0.145, c, r=0.01), S(0.035, 0.035, 0.03, x + s * 0.06, h * 0.45, 0.17, knob, n=6)] + ([B(w * 0.34, h * 0.5, 0.03, q, h * 0.4, 0.14, lite, g="pane")] if glass else [B(w * 0.36, h * 0.5, 0.03, q, h * 0.4, 0.145, c, r=0.01)])
    return p

def shop(w, h, c, trim, doorx, dw=1.1, lite="#ffdca0"):
    """A painted wooden shop front, as they all have: a board on top, thin columns, panels below the glass."""
    p = [B(w, h, 0.16, 0, 0, 0.06, c), B(w + 0.1, 0.12, 0.34, 0, h, 0.14, trim), B(w + 0.02, 0.05, 0.24, 0, h - 0.62, 0.12, trim)] + move(door(0, dw, 2.15, c, lite=lite), doorx, 0, 0.06)
    p += [B(dw * 0.96, 0.36, 0.04, doorx, 2.24, 0.16, lite, g="pane")]
    for a, b in ((-w / 2 + 0.16, doorx - dw / 2 - 0.2), (doorx + dw / 2 + 0.2, w / 2 - 0.16)):
        if b - a < 0.5: continue
        m = (a + b) / 2; q = b - a
        p += [B(q, h - 1.42, 0.05, m, 0.72, 0.14, lite, g="pane"), B(q, 0.08, 0.16, m, 0.66, 0.18, trim), B(q * 0.86, 0.34, 0.04, m, 0.2, 0.15, trim), B(q * 0.8, 0.28, 0.05, m, 0.23, 0.155, c)] + [B(0.05, h - 1.42, 0.05, a + q * i / 3, 0.72, 0.18, c) for i in range(4 if q > 1.6 else 1)]
        p += [H(q * 0.55, m, 0.03, 0.9, "#ffb866", b=0.7, flat=True, n=10)]
    for s in (-1, 1): p += [B(0.16, h - 0.1, 0.1, s * (w / 2 - 0.08), 0, 0.17, trim), B(0.24, 0.2, 0.2, s * (w / 2 - 0.08), h - 0.62, 0.17, trim)]
    return p

def lamp(x, z, k=1.0, y=0): return move([C(0.16, 0.3, 0, 0, 0, IRON, top=0.1, n=8), C(0.055, 2.5, 0, 0.2, 0, IRON, top=0.04, n=7), S(0.08, 0.05, 0.08, 0, 0.9, 0, IRON, n=7), B(0.5, 0.035, 0.035, 0, 2.45, 0, IRON), C(0.1, 0.34, 0, 2.7, 0, "#fff0c0", top=0.17, n=6, g="glow"), K(0.22, 0.2, 0, 3.04, 0, IRON, n=6), S(0.04, 0.05, 0.04, 0, 3.22, 0, GOLD, n=6), H(1.05, 0, 2.86, 0.12, "#ffcf8a", n=12)], x, y, z, k)

def plane(x, z, h=4.4, k=1.0, y=0, seed=0):
    """A plane tree: a tall patched trunk and an airy round crown."""
    q = random.Random(seed); p = [C(0.15, h * 0.62, 0, 0, 0, "#b7a58c", top=0.09, n=8), S(0.1, 0.14, 0.05, 0.05, 0.7, 0.11, "#e2d8bf", n=6), S(0.09, 0.18, 0.05, -0.05, 1.5, 0.09, "#8f8468", n=6), S(0.07, 0.12, 0.04, 0.04, 2.1, 0.08, "#e2d8bf", n=6), T(0.05, [[0, h * 0.5, 0], [0.4, h * 0.68, 0], [0.75, h * 0.78, 0.05]], "#a3927a", n=3), T(0.05, [[0, h * 0.52, 0], [-0.4, h * 0.7, 0], [-0.7, h * 0.8, -0.05]], "#a3927a", n=3)]
    for i, (a, b, s) in enumerate(((0, 0.82, 0.95), (-0.72, 0.74, 0.66), (0.74, 0.73, 0.68), (0.32, 0.98, 0.66), (-0.36, 0.97, 0.62), (0.05, 0.68, 0.6))): p.append(S(s, s * 0.76, s * 0.85, a + q.uniform(-0.08, 0.08), h * b - s * 0.7, 0.12 if i == 5 else q.uniform(-0.15, 0.1), ("#7fae5a", "#6c9f52", "#93bd66")[i % 3], n=11, g="sway"))
    return move(p, x, y, z, k)

def ivy(x0, y0, x1, y1, n, z=0.1):
    p = []
    for i in range(n):
        t = i / (n - 1); a = x0 + (x1 - x0) * t + r.uniform(-0.12, 0.12); b = y0 + (y1 - y0) * t + r.uniform(-0.1, 0.1); s = r.uniform(0.16, 0.28)
        p.append(S(s, s * 0.9, 0.1, a, b, z, (LEAF, LEAF2, "#79ad62")[i % 3], n=6, g="sway"))
    return p

# ---------- ground ----------
ground = [{"r": [-80, -34, 80, 40], "c": "#dcd0ba"}, {"r": [-80, F0, 80, 4.6], "c": "#d9cdbb", "c2": "#c4b6a2", "pat": "fans"}, {"r": [-80, 4.6, 80, 5.0], "c": "#efe6d6"}, {"r": [-80, 5.0, 80, 40], "c": "#cbbfae", "c2": "#b9ac9a", "pat": "fans"}, {"r": [-24.5, F0 - 6, -16.4, F0 + 0.9], "c": "#9cc47a", "c2": "#8cb76c", "pat": "lawn"}, {"r": [18.6, F0 - 0.4, 60, F0 + 2.4], "c": "#ead9b8"}, {"r": [-4.4, F0, 4.2, -0.9], "c": "#e6dac4", "c2": "#d4c6ac", "pat": "flags"}]

# ---------- the hill, the steps and the white church ----------
SW = 4.4  # width of the steps
for i in range(8): quiet([B(SW + 0.5, 0.16 * (i + 1), 0.34, 0, 0, 0, "#efe5d2"), B(SW + 0.5, 0.03, 0.04, 0, 0.16 * (i + 1) - 0.03, 0.17, "#cfc0a4")], at=(0, F0 - 0.17 - i * 0.33))
quiet([B(SW + 0.5, 1.28, 1.1, 0, 0, 0, "#e9dec8"), *[B(SW - 0.2, 0.15 * i, 0.42, 0, 1.28, -0.55 - 0.42 * i, "#efe5d2" if i % 2 else "#e6dac2") for i in range(1, 17)]], at=(0, F0 - 3.2))
STAGE = [(-7.2, 1.5), (-10.2, 2.7), (-13.4, 3.7)]
for j, (z, y) in enumerate(STAGE):
    for s in (-1, 1):
        w = 11; x = s * (SW / 2 + 0.2 + w / 2)
        quiet([B(w, y, 3.4, 0, 0, -1.7, "#e3d3b4"), B(w, 0.12, 0.3, 0, y, -0.1, TRIM), B(w, 0.02, 0.02, 0, 0.3, 0.01, "#cfbd9a", rep=[int(y / 0.34), 0, 0.34, 0]), B(w, 0.1, 3.2, 0, y - 0.02, -1.75, "#93bf74")] + [S(0.42, 0.34, 0.34, -w / 2 + 0.4 + i * 0.72, y + 0.02, -0.5, (LEAF, "#6fa85f", LEAF2)[i % 3], n=7, g="sway") for i in range(int(w / 0.72))] + ivy(-w / 2 * s, y, -w / 2 * s + 1.8 * s, y * 0.4, 6, 0.06), at=(x, z))
for s in (-1, 1):  # side walls of the steps, with the hand rail and lamps
    quiet([B(0.3, 0.5, 2.9, s * (SW / 2 + 0.3), 0.32, F0 - 1.35, "#e3d3b4", e=[25.5, 0, 0]), B(0.36, 0.08, 2.9, s * (SW / 2 + 0.3), 0.82, F0 - 1.35, TRIM, e=[25.5, 0, 0]), B(0.4, 0.95, 0.4, s * (SW / 2 + 0.3), 0, F0 + 0.02, TRIM), S(0.17, 0.17, 0.17, s * (SW / 2 + 0.3), 0.95, F0 + 0.02, "#f7ecd6", n=10)])
    quiet(lamp(s * (SW / 2 + 0.3), F0 - 3.1, 1.0, 1.28) + lamp(s * (SW / 2 + 0.1), F0 - 6.6, 0.9, 2.6))
RX = -0.8
for z0, y0, z1, y1 in ((F0 - 0.1, 0.05, F0 - 2.6, 1.28), (F0 - 3.8, 1.35, F0 - 9.6, 3.7)): quiet([T(0.025, [[RX, y0 + 0.85, z0], [RX, y1 + 0.85, z1]], IRON, n=4), *[B(0.03, 0.85, 0.03, RX, y0 + (y1 - y0) * i / 5, z0 + (z1 - z0) * i / 5, IRON) for i in range(6)]])
wall(-SW / 2 - 0.35, F0 - 1.4, 0.36, 3.2); wall(SW / 2 + 0.35, F0 - 1.4, 0.36, 3.2); wall(RX, F0 - 1.3, 0.12, 2.3)

W1, W2, W3 = "#fffaf0", "#f2e8d8", "#ded0bc"
def egg(rad, h, n=16): return L([[rad, 0], [rad * 1.02, h * 0.12], [rad * 0.97, h * 0.34], [rad * 0.8, h * 0.58], [rad * 0.52, h * 0.8], [rad * 0.22, h * 0.94], [0.001, h]], W1, seg=n)
def cupola(x, y, z, rad, h, drum, n=8):
    """A tall white egg of a dome on a ring of windows, with a little lantern on top."""
    w = 2 * rad * 0.42
    ribs = [move([T(0.03 * rad + 0.008, [[0, 0, rad * 1.02], [0, h * 0.34, rad * 0.99], [0, h * 0.58, rad * 0.82], [0, h * 0.8, rad * 0.54], [0, h * 0.94, rad * 0.23]], W3, n=4)], 0, drum, 0, 1, 360 / n * i)[0] for i in range(0, n, 1 if rad > 0.8 else 2) if abs(((360 / n * i + 180) % 360) - 180) < 95]
    wins = []
    for i in range(n):
        a = 360 / n * (i + 0.5)
        if abs(((a + 180) % 360) - 180) < 80: wins += move([B(w, drum * 0.5, 0.04, 0, drum * 0.16, rad * 0.99, "#7f8aa6"), F("half", w, w, 0.04, 0, drum * 0.65, rad * 0.99, "#7f8aa6", n=4)], 0, 0, 0, 1, a)
    return move([C(rad * 1.02, drum, 0, 0, 0, W2, n=16), C(rad * 1.14, 0.08, 0, drum - 0.06, 0, W1, n=16), C(rad * 1.1, 0.08, 0, 0, 0, W1, n=16), *move([egg(rad * 1.02, h)], 0, drum, 0), *ribs, *wins, C(rad * 0.17, rad * 0.4, 0, drum + h * 0.95, 0, W2, n=8), K(rad * 0.22, rad * 0.42, 0, drum + h * 0.95 + rad * 0.38, 0, W1, n=8), S(rad * 0.05, rad * 0.05, rad * 0.05, 0, drum + h * 0.95 + rad * 0.78, 0, GOLD, n=6)], x, y, z)
CZ, CY = -15.4, 3.55
church = [B(6.4, 0.3, 4, 0, -0.1, -1.2, W3), B(5.4, 2.0, 3.0, 0, 0.2, -1.5, W2), B(5.6, 0.14, 3.2, 0, 2.2, -1.5, W1), B(5.6, 0.1, 3.2, 0, 1.5, -1.46, W1), B(3.0, 2.55, 0.9, 0, 0.2, 0.3, W1), tri(3.3, 0.85, 0.9, 0, 3.12, 0.3, W1), tri(2.3, 0.5, 0.06, 0, 3.08, 0.78, W3), B(3.24, 0.12, 1.0, 0, 2.68, 0.32, W3)]
for x in (-0.92, 0, 0.92): church += [B(0.62, 1.2, 0.05, x, 0.2, 0.76, "#6f7690"), F("half", 0.62, 0.62, 0.05, x, 1.38, 0.76, "#6f7690", n=8), O(0.35, 0.045, x, 1.4, 0.78, W3, n=8, arc=180), B(0.12, 1.2, 0.1, x - 0.46, 0.2, 0.78, W2), B(0.12, 1.2, 0.1, x + 0.46, 0.2, 0.78, W2)]
for s in (-1, 1):
    for x in (1.85, 2.35): church += [B(0.26, 0.7, 0.04, s * x, 0.5, 0.02, "#7f8aa6"), F("half", 0.26, 0.26, 0.04, s * x, 1.18, 0.02, "#7f8aa6", n=6)]
    church += cupola(s * 1.95, 2.3, -0.75, 0.5, 1.0, 0.55, 8) + cupola(s * 1.85, 2.3, -2.7, 0.44, 0.9, 0.5, 6)
church += [B(2.7, 0.7, 2.6, 0, 2.3, -1.6, W2)] + cupola(0, 3.0, -1.6, 1.12, 2.35, 1.1, 12) + [B(1.0, 5.6, 1.0, 0, 2.4, -4.2, W2), B(1.14, 0.1, 1.14, 0, 6.7, -4.2, W1)] + cupola(0, 8.0, -4.2, 0.5, 0.9, 0.3, 6)
church = move(church, 0, 0, 0, 0.86)
quiet(church, at=(0, CY, CZ)); quiet([H(4.6, 0, 3.4, 1.4, "#fff0cf", b=3.6, n=18)], at=(0, CY, CZ))

# houses of the hill behind: small, pale, a few lit windows
def hut(x, y, z, w, h, c, n, dorm=1, seed=0):
    p = body(w, h, c, 2.4) + [B(w + 0.16, 0.12, 0.3, 0, h - 0.06, 0.06, TRIM), B(w, 1.05, 0.12, 0, h, -0.22, ZINC, e=[-20, 0, 0]), B(w, 0.96, 2.0, 0, h, -1.42, ZINC), B(w + 0.06, 0.08, 2.2, 0, h + 0.96, -1.3, ZINC2), B(0.3, 0.7, 0.6, w / 2 - 0.2, h + 0.8, -0.9, STONE2), C(0.06, 0.22, w / 2 - 0.2, h + 1.5, -1.1, POT, n=6, rep=[2, 0, 0, 0.3])]
    k = max(1, int(w / 0.95))
    for a in range(int(h / 1.35)):
        for i in range(k): p += [B(0.42, 0.82, 0.05, -w / 2 + (i + 0.5) * w / k, 0.45 + a * 1.35, 0.01, PANES[(i * 2 + a + seed) % 5], g="pane"), B(0.54, 0.06, 0.1, -w / 2 + (i + 0.5) * w / k, 1.29 + a * 1.35, 0.04, TRIM)]
    for i in range(dorm): p += [B(0.46, 0.6, 0.4, (i - (dorm - 1) / 2) * 1.0, h + 0.08, -0.16, TRIM), B(0.28, 0.4, 0.04, (i - (dorm - 1) / 2) * 1.0, h + 0.16, 0.05, PANES[(i + seed) % 3], g="pane"), tri(0.56, 0.24, 0.42, (i - (dorm - 1) / 2) * 1.0, h + 0.8, -0.16, ZINC2)]
    quiet(p, at=(x, y, z))
hut(-4.6, 1.5, -8.6, 2.4, 3.2, "#f6dcc0", 0, 2, 1); hut(4.7, 1.5, -8.7, 2.6, 2.9, "#f3e6cc", 0, 2, 3); hut(-5.6, 2.7, -11.8, 3.0, 3.2, "#efd9d0", 0, 2, 2); hut(6.0, 2.7, -11.9, 3.0, 3.6, "#f4e2b8", 0, 2, 0)
for x, z, y, k in ((-3.1, -9.4, 1.5, 0.62), (3.2, -9.2, 1.5, 0.66), (-3.9, -12.4, 2.7, 0.7), (4.0, -12.2, 2.7, 0.66), (-5.4, -15.2, 3.7, 0.8), (5.6, -15.2, 3.7, 0.8)): quiet(plane(x, z, 3.6, k, y, int(x * 7)))
quiet(bulbs((-SW / 2 - 0.3, 4.05, F0 - 3.1), (SW / 2 + 0.3, 4.05, F0 - 3.1), 0.5, 11, halo=True))

# ---------- jazz club: deep blue, a small door, steps down behind it ----------
JX = -13.2; NIGHT, NIGHT2 = "#27406b", "#3c5b8e"
p = body(5.0, 7.3, "#f0dfc2") + lines(5.0, 3.5, 7.0) + shop(5.0, 3.2, NIGHT, GOLD, 0.0, 1.2, "#ffbf73")
for i, x in enumerate((-1.6, 0, 1.6)): p += window(x, 3.75, 0.8, 1.15, shut="#5f7ea8", box=True, i=i) + window(x, 5.6, 0.8, 1.05, shut="#5f7ea8", rail=IRON, i=i + 2)
p += roof(5.0, 7.3, (-1.5, 0, 1.5), seed=1) + lantern(-0.95, 2.0) + lantern(0.95, 2.0)
# a big gold saxophone over the door, with lights around it
def sax(k=1.0, c="#f2b93f", d="#c98a1f"): return [T(0.075 * k, [[-0.34 * k, 0.72 * k, 0], [-0.2 * k, 0.86 * k, 0], [-0.06 * k, 0.74 * k, 0], [0.0, 0.3 * k, 0], [0.06 * k, -0.2 * k, 0], [0.26 * k, -0.42 * k, 0], [0.48 * k, -0.24 * k, 0], [0.52 * k, 0.06 * k, 0]], c, n=5), K(0.24 * k, 0.4 * k, 0.55 * k, 0.02 * k, 0, c, n=12, e=[180, 0, -8]), S(0.24 * k, 0.05 * k, 0.24 * k, 0.58 * k, 0.36 * k, 0, d, n=12), B(0.13 * k, 0.05 * k, 0.05 * k, -0.4 * k, 0.65 * k, 0, "#2b2433", e=[0, 0, 40])] + [S(0.045 * k, 0.045 * k, 0.03 * k, (0.0 + 0.02 * i) * k, (0.42 - 0.17 * i) * k, 0.08 * k, "#fff0c0", n=7) for i in range(4)]
quiet(sax(0.95), at=(JX, 3.25, F0 + 0.55), id="sign")
quiet([O(0.82, 0.03, 0.06, 0.12, -0.1, GOLD, n=20), *[S(0.045, 0.05, 0.045, 0.06 + math.sin(a) * 0.82, 0.09 + math.cos(a) * 0.82, -0.05, "warm", n=6, g="glow") for a in [i * math.pi / 7 for i in range(14)]], C(0.8, 0.04, 0.06, 0.12, -0.14, NIGHT, n=20, e=[90, 0, 0]), H(1.5, 0.06, 0.15, 0.1, "#ffb95e")], at=(JX, 3.25, F0 + 0.3))
put([S(0.3, 0.3, 0.3, 0, 0.42, 0, LEAF, n=9, g="sway"), C(0.2, 0.42, 0, 0, 0, NIGHT2, top=0.26, n=10), S(0.24, 0.24, 0.24, 0, 0.84, 0, "#6fa85f", n=9, g="sway")], at=(JX - 1.05, F0 + 0.55), block=[0.5, 0.5]); put([S(0.3, 0.3, 0.3, 0, 0.42, 0, LEAF, n=9, g="sway"), C(0.2, 0.42, 0, 0, 0, NIGHT2, top=0.26, n=10), S(0.24, 0.24, 0.24, 0, 0.84, 0, "#6fa85f", n=9, g="sway")], at=(JX + 1.05, F0 + 0.55), block=[0.5, 0.5])
props.append(prop(p, at=(JX, F0), block=[5.0, 0.5], shadow=False)); wall(JX, F0 - 1.6, 5.0, 3)

# ---------- cinema: rose, a rounded marquee full of bulbs ----------
CX = -8.3; ROSE, WINE = "#c9566d", "#8e2f48"
p = body(4.6, 6.6, "#f3cfc4") + [B(4.6, 3.1, 0.14, 0, 0, 0.05, WINE), B(4.7, 0.1, 0.3, 0, 3.1, 0.12, GOLD)] + door(0, 1.5, 2.2, ROSE, lite="#ffd98c")
for s in (-1, 1):  # picture frames with scenes from the films
    p += [B(0.98, 1.4, 0.06, s * 1.55, 0.72, 0.14, GOLD), B(0.86, 1.28, 0.05, s * 1.55, 0.78, 0.16, "#f4efe6"), *([F("moon", 0.4, 0.4, 0.02, s * 1.55 + 0.12, 1.72, 0.2, "#8b8894"), B(0.86, 0.3, 0.02, s * 1.55, 0.78, 0.195, "#4a4754"), F("half", 0.5, 0.5, 0.02, s * 1.55 - 0.1, 1.2, 0.2, "#2f2c38", n=7)] if s < 0 else [F("half", 0.62, 0.8, 0.02, s * 1.55, 1.2, 0.2, "#4a4754", n=8), B(0.03, 0.4, 0.02, s * 1.55, 0.9, 0.2, "#2f2c38"), F("cloud", 0.36, 0.2, 0.02, s * 1.55 - 0.16, 1.86, 0.2, "#a9a6b2")]), B(1.1, 0.12, 0.2, s * 1.55, 2.24, 0.16, GOLD), H(0.7, s * 1.55, 1.6, 0.3, "#ffd9a0", n=10)]
for i, x in enumerate((-1.4, 0, 1.4)): p += window(x, 4.4, 0.8, 1.35, rail=IRON, box=i != 1, arch=True, i=i + 3)
p += [B(4.7, 0.12, 0.3, 0, 6.5, 0.12, TRIM), B(4.6, 0.5, 0.2, 0, 6.6, 0.05, "#f3cfc4"), F("half", 2.2, 1.6, 0.24, 0, 7.4, 0.05, "#f3cfc4", n=12), O(0.95, 0.05, 0, 7.12, 0.18, GOLD, n=14, arc=180), F("star", 0.6, 0.6, 0.08, 0, 7.4, 0.2, "#ffe9a8", n=2, g="glow"), B(4.7, 0.1, 0.34, 0, 7.08, 0.06, TRIM)]
props.append(prop(p, at=(CX, F0), block=[4.6, 0.5], shadow=False)); wall(CX, F0 - 1.6, 4.6, 3)
q = [C(1.75, 0.6, 0, 0, 0, "#fff4dc", n=22, sc=[1, 1, 0.62]), C(1.82, 0.08, 0, -0.06, 0, WINE, n=22, sc=[1, 1, 0.62]), C(1.82, 0.08, 0, 0.6, 0, WINE, n=22, sc=[1, 1, 0.62])]
for i in range(15):
    a = math.radians(-84 + 12 * i)
    for y in (-0.02, 0.64): q.append(S(0.05, 0.05, 0.05, math.sin(a) * 1.85, y - 0.03, math.cos(a) * 1.85 * 0.62, "warm", n=5, g="glow"))
for x in (-0.75, 0.75): q += [F("star", 0.34, 0.34, 0.05, x, 0.3, math.sqrt(1 - (x / 1.75) ** 2) * 1.75 * 0.62 + 0.02, "#e8b23c", n=2)]
q += [O(0.17, 0.035, 0, 0.42, 1.1, WINE, n=12), S(0.05, 0.05, 0.03, 0, 0.39, 1.1, WINE, n=6), *[S(0.03, 0.03, 0.02, math.cos(a) * 0.1, 0.4 + math.sin(a) * 0.1, 1.1, WINE, n=5) for a in (0.5, 2.1, 3.7, 5.3)], H(1.9, 0, 0.3, 1.3, "#ffcf8a", b=1.0), H(1.6, 0, -2.78, 0.8, "#ffb866", b=0.9, flat=True)]
quiet(q, at=(CX, 2.82, F0 + 0.1))

# ---------- bistro on the corner: ivy, a red awning, tables outside ----------
BX = 6.3; RED = "#c23b3a"
p = body(5.4, 7.0, "#f7ead0") + lines(5.4, 3.5, 6.7) + shop(5.4, 3.1, "#8f2b30", GOLD, 0, 1.2) + awning(0, 2.95, 5.2, (RED, "#fff4e2"), 1.05, 0.45)
for i, x in enumerate((-1.8, 0, 1.8)): p += window(x, 3.85, 0.8, 1.3, shut="#7fa08a", box=True, i=i + 1) + window(x, 5.6, 0.78, 0.95, shut="#7fa08a", i=i + 3)
p += roof(5.4, 7.0, (-1.7, 0, 1.7), seed=2) + ivy(-2.5, 0.4, -2.6, 6.4, 22) + ivy(-2.3, 6.3, 0.6, 5.35, 11) + ivy(-2.35, 3.4, -1.1, 3.55, 6) + ivy(-2.2, 5.2, -2.2, 6.6, 7)
props.append(prop(p, at=(BX, F0), block=[5.4, 0.5], shadow=False)); wall(BX, F0 - 1.6, 5.4, 3)
def rattan(a="#c23b3a", b="#fff4e2"):
    """A woven café chair with a round back."""
    p = [B(0.4, 0.04, 0.4, 0, 0.44, 0, a, r=0.015), *[B(0.055, 0.012, 0.4, -0.15 + 0.1 * i, 0.48, 0, b) for i in range(4)], T(0.018, [[-0.19, 0.44, -0.17], [-0.2, 0.8, -0.21], [-0.12, 0.93, -0.23], [0.12, 0.93, -0.23], [0.2, 0.8, -0.21], [0.19, 0.44, -0.17]], "#d9a566", n=3), B(0.34, 0.3, 0.02, 0, 0.58, -0.2, a, r=0.01), *[B(0.34, 0.03, 0.025, 0, 0.62 + 0.085 * i, -0.198, b) for i in range(3)]]
    for sx in (-1, 1):
        for sz in (-1, 1): p.append(C(0.017, 0.45, sx * 0.17, 0, sz * 0.17, "#d9a566", n=5))
    return p
def table(top="#fbf7f0"): return [C(0.32, 0.03, 0, 0.72, 0, top, n=18), O(0.32, 0.014, 0, 0.735, 0, GOLD, n=18, e=[90, 0, 0]), C(0.035, 0.7, 0, 0.03, 0, IRON, n=7), S(0.2, 0.05, 0.2, 0, 0, 0, IRON, n=10), C(0.045, 0.055, 0.1, 0.75, 0.06, "#ffffff", top=0.055, n=9), C(0.075, 0.01, 0.1, 0.75, 0.06, "#ffffff", n=10), C(0.04, 0.006, 0.1, 0.8, 0.06, "#6b4326", n=8), C(0.03, 0.12, -0.13, 0.75, -0.05, "#bfe8f7", n=7), S(0.05, 0.05, 0.05, -0.13, 0.87, -0.05, "#ff6f8f", n=6), S(0.04, 0.04, 0.04, -0.09, 0.85, -0.02, "#e8433f", n=6)]
for i, x in enumerate((4.45, 8.15)):
    put(table() + move(rattan(*(((RED, "#fff4e2"), ("#3f7d5c", "#fff4e2"))[i])), -0.58, 0, 0, 1, 90) + move(rattan(*(((RED, "#fff4e2"), ("#3f7d5c", "#fff4e2"))[i])), 0.58, 0, 0, 1, -90), at=(x, -1.85), block=[1.5, 0.6])

# ---------- vintage shop: sage green, hats and a long dress in the window ----------
VX = 11.6; SAGE, SAGE2 = "#6f9a86", "#a9c9b8"
p = body(4.6, 6.7, "#f6e3cf") + shop(4.6, 3.1, SAGE, "#f6e7c4", 0.75, 1.1)
def dress(c, d, x, z): return move([C(0.02, 0.5, 0, 0, 0, IRON, n=5), C(0.15, 0.03, 0, 0, 0, IRON, n=8), L([[0.24, 0.42], [0.2, 0.62], [0.1, 0.92], [0.085, 1.0], [0.13, 1.18], [0.12, 1.28], [0.03, 1.33]], c, seg=12), O(0.092, 0.022, 0, 0.96, 0, d, n=12, e=[90, 0, 0]), S(0.03, 0.05, 0.03, 0, 1.33, 0, "#d9a566", n=6)], x, 0.72, z, 0.86)
p += dress("#d8344c", "#fff4dc", -1.55, 0.3) + [B(0.5, 0.36, 0.3, -0.75, 0.72, 0.3, "#b0774a", r=0.02), B(0.52, 0.05, 0.32, -0.75, 0.86, 0.3, "#e8c48a"), C(0.17, 0.02, -0.75, 1.08, 0.3, "#3f5f8f", n=12), S(0.14, 0.1, 0.14, -0.75, 1.09, 0.3, "#3f5f8f", n=10), C(0.19, 0.02, -0.25, 1.62, 0.24, "#e8c48a", n=12), C(0.1, 0.1, -0.25, 1.63, 0.24, "#e8c48a", top=0.085, n=10), O(0.1, 0.016, -0.25, 1.65, 0.24, "#d8344c", n=10, e=[90, 0, 0]), B(0.02, 0.5, 0.02, -0.25, 2.0, 0.2, IRON)]
for i, x in enumerate((-1.45, 0, 1.45)): p += window(x, 3.75, 0.78, 1.2, shut="#a8747f", box=i != 1, i=i + 2) + window(x, 5.35, 0.78, 0.92, shut="#a8747f", i=i)
p += roof(4.6, 6.7, (-1.2, 1.2), seed=3) + awning(-1.0, 2.85, 2.3, (SAGE2, "#fff7e6"), 0.8, 0.36) + lantern(1.8, 2.0)
props.append(prop(p, at=(VX, F0), block=[4.6, 0.5], shadow=False)); wall(VX, F0 - 1.6, 4.6, 3)
# clothes rail outside
CO = ("#2f4f86", "#f0c14b", "#e9849c", "#fbf3e2", "#7a4f8f", "#d8344c")
put([T(0.02, [[-0.5, 0, 0], [-0.5, 1.4, 0], [0.5, 1.4, 0], [0.5, 0, 0]], GOLD, n=4), B(0.05, 0.03, 0.42, -0.5, 0, 0, GOLD), B(0.05, 0.03, 0.42, 0.5, 0, 0, GOLD), *[k for i, c in enumerate(CO) for k in (B(0.09, 0.62 if i % 2 else 0.86, 0.34, -0.38 + i * 0.15, 0.68 if i % 2 else 0.44, 0, c, r=0.02), T(0.008, [[-0.38 + i * 0.15, 1.3, 0], [-0.38 + i * 0.15, 1.42, 0]], IRON, n=2))]], at=(VX - 1.35, -2.0), block=[1.1, 0.45], id="rail")

# ---------- home: the cream stone house with the long balcony ----------
HX = 16.4
p = body(4.8, 8.6, STONE) + lines(4.8, 0.4, 3.3) + [B(4.9, 0.14, 0.24, 0, 3.3, 0.1, TRIM)] + door(0, 1.4, 2.35, "#2f5f58", glass=False) + [F("half", 1.66, 1.2, 0.14, 0, 2.5, 0.04, TRIM, n=10), F("half", 1.36, 0.94, 0.06, 0, 2.5, 0.12, "#ffe2a0", g="pane", n=10), *[B(0.03, 0.42, 0.03, 0, 2.5, 0.17, IRON, e=[0, 0, a]) for a in (-50, 0, 50)], F("leaf", 0.3, 0.3, 0.1, 0, 3.12, 0.16, TRIM), *lantern(-1.02, 1.95), *lantern(1.02, 1.95)]
for s in (-1, 1): p += window(s * 1.65, 1.0, 0.8, 1.5, rail=IRON, i=2 + s)
for i, x in enumerate((-1.6, 0, 1.6)): p += window(x, 3.7, 0.84, 1.65, i=i) + window(x, 6.0, 0.8, 1.45, rail=IRON, box=True, i=i + 1)
p += balcony(0, 3.62, 4.7) + roof(4.8, 8.35, (-1.5, 0, 1.5), seed=0)
props.append(prop(p, at=(HX, F0), block=[4.8, 0.5], shadow=False)); wall(HX, F0 - 1.6, 4.8, 3)
for s in (-1, 1): put([B(0.44, 0.42, 0.44, 0, 0, 0, "#e8dcc0"), B(0.5, 0.06, 0.5, 0, 0.38, 0, TRIM), C(0.03, 0.5, 0, 0.42, 0, "#8a6a4a", n=5), S(0.28, 0.27, 0.28, 0, 0.82, 0, LEAF, n=10, g="sway")], at=(HX + s * 1.15, F0 + 0.62), block=[0.5, 0.5])

# ---------- the terrace over the city, far roofs and the tower ----------
quiet([B(5.6, 0.12, 0.36, 0, 0, 0, TRIM), B(5.6, 0.12, 0.34, 0, 0.82, 0, TRIM), L([[0.04, 0], [0.09, 0.1], [0.1, 0.24], [0.045, 0.45], [0.05, 0.6], [0.08, 0.7]], "#f7ecd6", seg=8, p=(-2.45, 0.12, 0), rep=[19, 0.272, 0, 0]), *[B(0.42, 1.0, 0.42, s * 2.7, 0, 0, TRIM) for s in (-1, 1)], *[q for s in (-1, 1) for q in (C(0.14, 0.2, s * 2.7, 1.0, 0, POT, top=0.19, n=10), S(0.26, 0.2, 0.24, s * 2.7, 1.14, 0, LEAF, n=8, g="sway"), S(0.08, 0.07, 0.07, s * 2.7 - 0.1, 1.36, 0.14, "#e8433f", n=5, g="sway"), S(0.08, 0.07, 0.07, s * 2.7 + 0.1, 1.3, 0.16, "#ff6f8f", n=5, g="sway"))]], at=(21.5, F0 + 0.1)); wall(21.5, F0, 5.8, 0.5)
far = []
for row_, (z, y, c) in enumerate(((-9, 0.7, "#c9c0c4"), (-14, 1.0, "#c3bfcb"), (-20, 1.4, "#bdbfd2"))):
    x = 17.5 if row_ else 19.0
    while x < 45 + row_ * 6:
        w = r.uniform(1.3, 2.4); h = y + r.uniform(-0.3, 0.45)
        far += [B(w, h, 1.6, x + w / 2, 0, z, c), B(w * 0.92, 0.4, 1.3, x + w / 2, h, z, ("#8f9ab4", "#99a1bb", "#a3acc6")[row_]), B(0.16, 0.36, 0.3, x + w * 0.8, h + 0.3, z, "#d9b8a8")]
        for i in range(int(w / 0.5)):
            if r.random() < 0.6: far.append(B(0.14, 0.24, 0.03, x + 0.3 + i * 0.48, h - 0.42, z + 0.81, ("#ffe2a0", "#ffd28a", "#aab4d0")[r.randrange(3)], g="pane"))
        x += w + r.uniform(0.02, 0.2)
quiet(far)
quiet([B(16, 5, 0.5, 0, 0, 0, "#c5d3ae")], at=(30, -5.2, F0 - 1.0))
def tower(c="#9a7a64", d="#7f6353"):
    """The iron tower, 1 high: four curved legs, two floors, arches between the feet."""
    prof = [(0.0, 0.19), (0.09, 0.145), (0.19, 0.105), (0.33, 0.065), (0.5, 0.038), (0.72, 0.02), (0.9, 0.011)]
    p = []
    for sx in (-1, 1):
        for sz in (-1, 1): p.append(T(0.013, [[sx * a, y, sz * a] for y, a in prof], c, n=8))
    for y, a, h in ((0.19, 0.128, 0.022), (0.33, 0.083, 0.018), (0.88, 0.022, 0.014)): p += [B(a * 2, h, a * 2, 0, y, 0, d), B(a * 2.2, h * 0.3, a * 2.2, 0, y + h, 0, c)]
    p += [O(0.105, 0.007, 0, 0.075, 0.15, d, n=12, arc=180), C(0.006, 0.12, 0, 0.9, 0, d, n=5), S(0.012, 0.012, 0.012, 0, 1.0, 0, "#fff0c0", n=6, g="glow")]
    for i in range(len(prof) - 1):  # crossed iron between the legs, front side
        (y0, a0), (y1, a1) = prof[i], prof[i + 1]
        if i >= 1: p += [T(0.0045, [[-a0, y0, a0], [a1, y1, a1]], d, n=2), T(0.0045, [[a0, y0, a0], [-a1, y1, a1]], d, n=2)]
        else:
            for s in (-1, 1): p += [T(0.0045, [[s * (a0 + 0.012), y0, a0], [s * (a1 - 0.03), y1, a1]], d, n=2), T(0.0045, [[s * (a0 - 0.05), y0, a0], [s * (a1 + 0.0), y1, a1]], d, n=2)]
    return p
quiet(move(tower(), 0, 0, 0, 9.0), at=(22.9, 0, -20)); quiet([H(5, 0, 4.4, 0, "#ffca80", b=5.4, n=16)], at=(22.9, 0, -20.4))
for x, z, k in ((25.2, F0 + 0.2, 1.1),): put(plane(0, 0, 4.6, k, 0, int(x)), at=(x, z), block=[0.5, 0.5])
put([L([[0.13, 0], [0.13, 0.05], [0.05, 0.12], [0.045, 1.0], [0.08, 1.08]], "#2f5f58", seg=10), *move([C(0.09, 0.42, 0, -0.21, 0, "#2f5f58", top=0.12, n=12, e=[90, 0, 0]), C(0.125, 0.03, 0, -0.24, 0, GOLD, n=12, e=[90, 0, 0])], 0, 1.22, -0.05)], at=(23.4, F0 + 0.75), block=[0.4, 0.4], id="scope")

# ---------- the painters ----------
def easel(k=1.0): return [T(0.022, [[-0.32, 0, 0.14], [-0.05, 1.75, -0.06]], "#b98552", n=2), T(0.022, [[0.32, 0, 0.14], [0.05, 1.75, -0.06]], "#b98552", n=2), T(0.02, [[0, 0, -0.5], [0, 1.6, -0.09]], "#a57242", n=2), B(0.7, 0.045, 0.1, 0, 0.74, 0.09, "#b98552", r=0.01), B(0.42, 0.04, 0.03, 0, 1.2, 0.0, "#b98552")]
put(easel(), at=(-1.95, -1.55), ry=12, block=[0.8, 0.6]); put(easel(), at=(21.75, -1.75), ry=-8, block=[0.8, 0.6])
put([C(0.17, 0.035, 0, 0.44, 0, "#8a5a3a", n=12), *[C(0.018, 0.45, math.sin(a) * 0.12, 0, math.cos(a) * 0.12, "#8a5a3a", n=5) for a in (0.5, 2.6, 4.7)], B(0.3, 0.1, 0.22, 0, 0.475, 0, "#c99a62", r=0.01), *[C(0.018, 0.1, -0.1 + i * 0.05, 0.56, 0.03, c, n=6) for i, c in enumerate(("#e23b3b", "#ffcf33", "#3f8fe0", "#7cc04f", "#fffdf6"))]], at=(-3.1, -1.75), block=[0.4, 0.4])
def picture(x, y, z, w, h, k, ry=0, tilt=-8):
    """A small oil painting in a gold frame: mill, tower, flowers, roofs, boats, moon."""
    sky = ("#bfe3f5", "#ffd9b0", "#fbeedd", "#d8c8f0", "#a8d8ee", "#2f3f78")[k]; q = [B(w + 0.08, h + 0.08, 0.04, 0, 0, 0, GOLD), B(w, h, 0.02, 0, 0.04, 0.02, sky)]
    u = w / 0.4
    if k == 0: q += [B(w, h * 0.3, 0.01, 0, 0.04, 0.035, "#8fbf6a"), K(0.07 * u, 0.2 * u, 0, 0.1, 0.035, "#c9503f", n=6), B(0.26 * u, 0.02, 0.01, 0, 0.28 * u, 0.05, "#fff6e6", e=[0, 0, 40]), B(0.26 * u, 0.02, 0.01, 0, 0.28 * u, 0.05, "#fff6e6", e=[0, 0, -50])]
    if k == 1: q += [B(w, h * 0.22, 0.01, 0, 0.04, 0.035, "#d98a78"), K(0.06 * u, 0.32 * u, 0, 0.08, 0.035, "#8a5a5a", n=4), S(0.04 * u, 0.04 * u, 0.01, 0.1 * u, 0.32 * u, 0.035, "#fff2b8", n=8)]
    if k == 2: q += [C(0.05 * u, 0.12 * u, 0, 0.08, 0.035, "#5a9bf0", n=8), *[S(0.05 * u, 0.045 * u, 0.02, a * u, b * u, 0.04, c, n=6) for a, b, c in ((-0.07, 0.24, "#ffb93f"), (0.06, 0.25, "#ff7f3f"), (0, 0.31, "#ffd95e"), (0.1, 0.2, "#ffcf33"))]]
    if k == 3: q += [B(0.12 * u, 0.2 * u, 0.012, (i - 1) * 0.12 * u, 0.04, 0.034 + i * 0.001, c) for i, c in enumerate(("#8f9db0", "#e2b7a0", "#6f7f9a"))] + [S(0.05 * u, 0.05 * u, 0.01, 0.06 * u, 0.33 * u, 0.035, "#fff2b8", n=8)]
    if k == 4: q += [B(w, h * 0.45, 0.01, 0, 0.04, 0.035, "#4f9fc4"), tri(0.14 * u, 0.18 * u, 0.012, -0.05 * u, 0.28 * u, 0.04, "#ffffff"), tri(0.1 * u, 0.13 * u, 0.012, 0.1 * u, 0.24 * u, 0.04, "#f0523c")]
    if k == 5: q += [S(0.05 * u, 0.05 * u, 0.01, 0.08 * u, 0.32 * u, 0.035, "#ffe27a", n=8), F("half", w * 0.8, h * 0.4, 0.012, 0, 0.1 * u, 0.035, "#54629c", n=6), *[S(0.012, 0.012, 0.008, a * u, b * u, 0.035, "#fff2b8", n=5) for a, b in ((-0.12, 0.36), (-0.04, 0.3), (0.0, 0.4))]]
    for i in q:
        a, b, c = i.get("p") or [0, 0, 0]; i["p"] = [a, b, c - b * math.sin(math.radians(-tilt))]
    return move(q, x, y, z, 1, ry)
RACK = [T(0.02, [[-0.8, 0, 0.12], [-0.8, 1.5, -0.1]], "#a57242", n=2), T(0.02, [[0.8, 0, 0.12], [0.8, 1.5, -0.1]], "#a57242", n=2), B(1.7, 0.03, 0.05, 0, 0.28, 0.1, "#b98552"), B(1.7, 0.03, 0.05, 0, 0.86, 0.02, "#b98552")]
put(RACK + picture(-0.52, 0.31, 0.1, 0.4, 0.42, 0) + picture(0, 0.31, 0.1, 0.4, 0.46, 2) + picture(0.52, 0.31, 0.1, 0.4, 0.42, 4) + picture(-0.45, 0.89, 0.03, 0.46, 0.4, 1) + picture(0.1, 0.89, 0.03, 0.36, 0.44, 5) + picture(0.58, 0.89, 0.03, 0.36, 0.42, 3), at=(-4.7, -2.1), block=[1.8, 0.5], id="rack")

# ---------- small things to touch ----------
# the round poster pillar, with the map of Paris on it
G1, G2 = "#2f5f4a", "#3f7a60"
put([C(0.5, 0.24, 0, 0, 0, G1, n=16), C(0.42, 2.0, 0, 0.24, 0, "#f4ead2", n=18), C(0.5, 0.14, 0, 2.2, 0, G1, n=18), C(0.56, 0.06, 0, 2.34, 0, G2, n=18), D(0.48, 0.42, 0.48, 0, 2.4, 0, G1, n=14), C(0.07, 0.12, 0, 2.8, 0, G2, n=8), K(0.1, 0.24, 0, 2.9, 0, GOLD, n=8), *[B(0.05, 0.12, 0.06, math.sin(a) * 0.5, 2.06, math.cos(a) * 0.5, GOLD) for a in (-1.2, -0.6, 0, 0.6, 1.2)],
     B(0.52, 0.72, 0.03, 0, 0.95, 0.41, "#8fc4dc"), F("leaf", 0.44, 0.44, 0.02, 0, 1.31, 0.43, "#d9e8b8", e=[0, 0, 30]), T(0.022, [[-0.24, 1.42, 0.445], [-0.08, 1.24, 0.445], [0.06, 1.38, 0.445], [0.24, 1.22, 0.445]], "#4f9fc4", n=6), F("heart", 0.12, 0.12, 0.03, 0.04, 1.48, 0.45, "#e8433f"), B(0.56, 0.05, 0.05, 0, 0.92, 0.42, GOLD), B(0.56, 0.05, 0.05, 0, 1.64, 0.42, GOLD), *move([B(0.4, 0.62, 0.02, 0, 1.0, 0.42, "#e8b23c"), F("star", 0.24, 0.24, 0.02, 0, 1.36, 0.44, "#fff6e2", n=2)], 0, 0, 0, 1, -72), *move([B(0.4, 0.62, 0.02, 0, 1.0, 0.42, "#c9566d"), F("moon", 0.24, 0.24, 0.02, 0, 1.34, 0.44, "#fff6e2")], 0, 0, 0, 1, 72)], at=(2.75, -2.15), block=[1.0, 0.9])
# green iron drinking fountain with a little domed roof on four columns
put([C(0.4, 0.12, 0, 0, 0, G1, n=8), C(0.24, 0.7, 0, 0.12, 0, G1, top=0.3, n=8), C(0.42, 0.1, 0, 0.8, 0, G2, top=0.46, n=14), C(0.36, 0.02, 0, 0.89, 0, "#9fdcf0", n=14, g="water"), *[C(0.035, 0.85, sx * 0.24, 0.88, sz * 0.24, G1, n=6) for sx in (-1, 1) for sz in (-1, 1)], C(0.4, 0.08, 0, 1.72, 0, G2, n=12), D(0.36, 0.34, 0.36, 0, 1.8, 0, G1, n=12), S(0.05, 0.09, 0.05, 0, 2.12, 0, GOLD, n=7), *[O(0.1, 0.014, sx * 0.24, 1.6, 0.26, G2, n=8) for sx in (-1, 1)]], at=(-10.8, -1.95), block=[0.9, 0.8])
# flower cart
FL = ("#ff6f8f", "#ffd95e", "#b48ae0", "#fff6ea", "#e8433f", "#ff9d4d")
q = [B(1.2, 0.36, 0.55, 0, 0.42, 0, "#5f8f9f", r=0.02), B(1.26, 0.05, 0.6, 0, 0.76, 0, TRIM), O(0.24, 0.03, -0.62, 0.26, 0.22, IRON, n=14, e=[0, 90, 0]), O(0.24, 0.03, 0.62, 0.26, 0.22, IRON, n=14, e=[0, 90, 0]), *[B(0.04, 1.3, 0.04, s * 0.56, 0.78, -0.22, "#b98552") for s in (-1, 1)]]
for i in range(6): q += [C(0.085, 0.2, -0.48 + i * 0.19, 0.78, 0.1 - 0.2 * (i % 2), "#c9d3d8", top=0.1, n=8), *[S(0.075, 0.07, 0.07, -0.48 + i * 0.19 + a, 1.0 + b, 0.1 - 0.2 * (i % 2) + c, FL[i], n=6) for a, b, c in ((0, 0.08, 0), (-0.07, 0, 0.03), (0.07, 0.01, 0.03), (0.0, 0.0, 0.07))], S(0.11, 0.08, 0.1, -0.48 + i * 0.19, 0.94, 0.1 - 0.2 * (i % 2), LEAF, n=6)]
put(q + move(awning(0, 2.12, 1.4, ("#ff9fb4", "#fff7e6"), 0.75, 0.24), 0, 0, -0.35), at=(14.0, -2.35), block=[1.3, 0.7])
# a wall with a black cat, a bench in the garden, vines on poles
put([B(6.0, 0.7, 0.28, 0, 0, 0, "#e0cfae"), B(6.1, 0.08, 0.36, 0, 0.7, 0, TRIM), B(0.02, 0.2, 0.02, -2.8, 0.1, 0.145, "#c7b48e", rep=[12, 0.5, 0, 0]), B(6.0, 0.02, 0.02, 0, 0.34, 0.145, "#c7b48e")] + ivy(-2.9, 0.66, -1.5, 0.3, 6, 0.17) + ivy(2.9, 0.7, 1.9, 0.35, 5, 0.17), at=(-19.6, F0 + 0.15), block=[6.0, 0.4])
wall(-19.6, F0 - 1.6, 6.6, 2.8)
for j in range(4):
    for i in range(7): props.append(prop([C(0.02, 0.8, 0, 0, 0, "#a57242", n=4), S(0.24, 0.26, 0.18, 0, 0.42, 0, (LEAF, "#7fae5a")[(i + j) % 2], n=6, g="sway"), S(0.06, 0.09, 0.05, 0.08, 0.34, 0.15, "#7a4fa0", n=5)], at=(-22.8 + i * 0.75, F0 - 0.7 - j * 0.75), block=False, shadow=False))
MX, MZ = -18.6, -8.6
quiet([B(3.4, 1.0, 3.2, 0, 0, 0, "#cdbd98"), B(3.5, 0.1, 3.3, 0, 1.0, 0, TRIM), C(1.35, 3.0, 0, 1.05, 0, "#b5654a", top=0.95, n=12), *[C(1.36 - 0.0 - i * 0.1, 0.05, 0, 1.4 + i * 0.75, 0, "#8f4a38", n=12) for i in range(4)], C(1.06, 0.12, 0, 4.0, 0, TRIM, n=12), L([[1.05, 0], [1.0, 0.35], [0.75, 0.78], [0.35, 1.08], [0.001, 1.2]], "#6b4a44", seg=12, p=(0, 4.1, 0)), B(0.8, 1.3, 0.1, 0, 1.05, 1.27, TRIM), B(0.62, 1.2, 0.08, 0, 1.05, 1.32, "#3f7a60"), *[q for x, y, z in ((0, 3.0, 1.06), (-0.62, 2.1, 1.06), (0.62, 2.1, 1.06)) for q in (B(0.42, 0.56, 0.12, x, y, z, TRIM), B(0.3, 0.44, 0.1, x, y + 0.06, z + 0.03, "#ffdf9a", g="pane"))], C(0.1, 0.7, 0, 4.42, 0.95, "#4a3630", n=8, e=[90, 0, 0])], at=(MX, 0, MZ))
arm = [B(0.1, 2.7, 0.08, 0, 0.1, 0, "#7a5238"), B(0.52, 2.1, 0.03, 0.22, 0.62, 0.02, "#fff4e0"), B(0.56, 0.03, 0.05, 0.2, 0.62, 0.05, "#7a5238", rep=[8, 0, 0.3, 0]), B(0.03, 2.1, 0.05, 0.47, 0.62, 0.05, "#7a5238")]
def turn(parts, a):
    out = []; k = math.radians(a)
    for q in parts:
        q = dict(q); x, y, z = q.get("p") or [0, 0, 0]; hh = q["d"][1]; cy = y + hh / 2
        n, dx, dy, dz = q.pop("rep", [1, 0, 0, 0])
        for i in range(n):
            X, Y = x + dx * i, cy + dy * i; e = dict(q); nx, ny = X * math.cos(k) + Y * math.sin(k), -X * math.sin(k) + Y * math.cos(k)
            e["p"] = [nx, ny - hh / 2, z]; e["e"] = [0, 0, -a]; out.append(e)
    return out
quiet([q for a in (0, 90, 180, 270) for q in turn(arm, a + 18)] + [C(0.2, 0.2, 0, -0.1, 0.05, GOLD, n=10, e=[90, 0, 0])], at=(MX, 4.3, MZ + 1.8), id="sails")
quiet(plane(-22.6, -9.5, 5, 1.1, 0, 3) + plane(-15.2, -8.4, 4.6, 1.0, 0, 5) + plane(-23.8, -6.4, 4.2, 0.9, 0, 8))
for x in (-15.95, 9.35): put(lamp(0, 0), at=(x, F0 + 0.75), block=[0.35, 0.35])
put(plane(0, 0, 4.5, 0.95, 0, 4), at=(-5.75, F0 + 0.5), block=[0.5, 0.5])
quiet(bulbs((-15.95, 3.0, F0 + 0.75), (-10.8, 4.0, F0 + 0.3), 0.5, 12) + bulbs((9.35, 3.0, F0 + 0.75), (14.0, 4.1, F0 + 0.3), 0.5, 12))

# ---------- who can be touched ----------
D3 = [1.4, 2.5, 0.4]
def way(id, label, icon, x, act): tap(id, label, icon, x, F0 + 0.2, D3, act, [x, -2.0])
way("fr-jazz", "Go to the jazz club", "f-sax", JX, "go:fr-jazz"); way("fr-cinema", "Go to the little cinema", "f-cinema", CX, "go:fr-cinema"); way("fr-bistro", "Go to the bistro", "f-bistro", BX, "go:fr-bistro"); way("fr-vintage", "Go to the vintage shop", "f-beret", VX + 0.75, "go:fr-vintage"); way("home", "Go home", "h-paris", HX, "go:paris.door")
tap("map", "Map", "map", 2.75, -2.15, [1.1, 2.9, 1.0], "sheet:map", [2.6, -1.1])
tap("portrait", "Have a portrait made", "fq-portrait", -1.95, -1.55, [0.9, 1.9, 0.6], "portrait", [-0.75, -1.3], face=0)
tap("paint", "Paint the view", "f-canvas", 21.75, -1.75, [0.9, 1.9, 0.6], "paint", [20.85, -1.3], face=30)
tap("rack", "Look at paintings", None, -4.7, -2.1, [1.8, 1.5, 0.5], "rack")
tap("mill", "Spin the windmill", "f-mill", MX, F0 - 0.4, [2.6, 6.4, 0.6], "mill", [MX, -2.0])
tap("cat", "Stroke the cat", None, -21.6, F0 + 0.15, [0.8, 1.3, 0.5], "cat", [-21.05, -2.15], face=215)
tap("tune", "Ask for a waltz", "fq-accordion", -6.5, -1.6, [0.9, 1.9, 0.6], "tune", [-7.35, -1.1], face=20)
tap("sip", "Drink some water", "fq-fountain", -10.8, -1.95, [0.9, 2.1, 0.8], "sip", [-10.8, -1.0])
tap("flowers", "Take a flower", "fq-flowers", 14.0, -2.35, [1.3, 2.2, 0.7], "flowers")
tap("hats", "Try the rail", None, VX - 1.35, -2.0, [1.1, 1.5, 0.5], "hats")
tap("birds", "Feed the birds", "fq-bird", 1.3, 0.7, [1.4, 0.4, 0.9], "birds", [0.1, 1.0])
tap("bells", "Ring the bells", "bell", 0, CZ + 0.6, [3.4, 5.6, 1], "bells", [0.6, -5.8], y=CY + 2, face=180)
tap("scope", "Look at the city", "fq-scope", 23.4, F0 + 0.75, [0.6, 1.6, 0.6], "scope", [23.4, -1.6])
for i, x in enumerate((4.45, 8.15)):
    s = -1 if i else 1
    tap(f"seat{i}", "Sit down", "seat", x - s * 0.58, -1.85, [0.5, 1.0, 0.5], "sit", [x - s * 0.58, -1.2], seat={"p": [x - s * 0.55, 0.5, -1.85], "ry": s * 60})
tap("bench", "Sit down", "seat", -19.4, -1.7, [1.7, 0.7, 0.6], "sit", seat={"p": [-19.4, 0.48, -1.68]})
lamps = [{"at": [x, 2.8, z], "r": q} for x, z, q in ((-15.95, -2.2, 4.4), (JX, -1.8, 3.6), (CX, -1.9, 4.4), (-2.5, -2.6, 4.6), (2.5, -2.6, 4.6), (BX, -1.9, 4.4), (9.35, -2.2, 4.0), (VX, -2.0, 3.8), (HX, -2.0, 4.2), (21.6, -2.0, 4.6))]

place = {"id": "fr-quarter", "name": "Montmartre", "icon": "f-mill", "kind": "street", "area": [-24, -6.2, 24, 4], "view": {"tall": 8.4, "wide": 5.2, "pitch": 6, "y": 3.1, "portrait": {"tall": 10.8, "wide": 4.9, "pitch": 6, "y": 3.75}}, "sky": {"haze": [14, 34, 0.4], "horizon": -34, "sun": [0.22, 0.3]}, "ground": ground,
         "arrive": {"start": {"at": [0, 2.6]}, "fr-jazz": {"at": [JX, -1.5]}, "fr-cinema": {"at": [CX, -1.5]}, "fr-bistro": {"at": [BX, -1.5]}, "fr-vintage": {"at": [VX + 0.75, -1.5]}, "home": {"at": [HX, -1.5]}}, "lamps": lamps, "taps": taps, "props": [q for q in props if q]}
townkit.BASIC = townkit.BASIC + tuple({t["icon"] for t in taps if "icon" in t})
if __name__ == "__main__": save(os.path.join(os.path.dirname(__file__), "../src/data/places/fr-quarter.json"), place)
