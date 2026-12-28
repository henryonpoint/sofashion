"""The French countryside: a stone village with a bakery window, a church bell and a market table, between lavender and sunflowers. The fields grow in src/world/france/fields.ts, what moves is in src/places/fr-country.ts."""
from fr_riverkit import *
r = random.Random(8); u = r.uniform
props, taps, lamps = [], [], []
def tap(id, label, icon, x, z, box, act, stand=None, y=0, **k): taps.append({"id": id, "label": label, **({"icon": icon} if icon else {}), "at": [x, y, z], "box": box, **({"stand": stand} if stand else {}), "act": act, **k})
HONEY, HONEY2, OCH, ROOF, ROOF2, BLUE, LILA, SAGE = "#f3dfba", "#e6cb9c", "#dcb983", "#d98a62", "#c4734e", "#7f9fd0", "#a99ae0", "#8fb59a"
ROAD, ROAD2, SOIL = "#efdcb8", "#e2caa0", "#cfb489"

# ---------- the lane: a loop for the bicycle, the same points as LOOP in src/places/fr-country.ts ----------
LOOP = [(-4, 2.3), (-10, 2.4), (-16.5, 1.9), (-21, -1), (-20.4, -6), (-15.6, -9.2), (-11, -7), (-8.6, -3), (-6.4, 0.9), (-2, 2.8), (4, 2.9), (9, 1.9), (11.8, -2.6), (14.8, -7.4), (20, -7), (21.6, -1.6), (17.6, 2), (10.5, 3.3), (3, 3.5)]
def at(t):
    n = len(LOOP); i = int(t) % n; f = t - int(t); a, b, c, d = (LOOP[(i + k) % n] for k in (-1, 0, 1, 2)); return [0.5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f ** 3) for j in (0, 1)]
def strip(t0, t1, w):
    L_, R_ = [], []
    for k in range(int((t1 - t0) * 5) + 1):
        t = t0 + k / 5; p, q = at(t), at(t + 0.02); dx, dz = q[0] - p[0], q[1] - p[1]; l = math.hypot(dx, dz); L_.append([round(p[0] - dz / l * w, 2), round(p[1] + dx / l * w, 2)]); R_.append([round(p[0] + dz / l * w, 2), round(p[1] - dx / l * w, 2)])
    return L_ + R_[::-1]
ground = [{"r": [-70, -60, 70, 40], "c": "grass"}, {"r": [-26, -26, -5.6, 1.3], "c": SOIL}, {"r": [9.4, -26, 26, 1.3], "c": SOIL}]
for a in range(2, 9, 2): ground.append({"pts": strip(a, a + 2, 1.25), "c": ROAD})
for a, b in ((10, 12), (12, 14), (14, 15.8)): ground.append({"pts": strip(a, b, 1.25), "c": ROAD})
ground += [{"r": [-70, 1.25, 70, 4.5], "c": ROAD}, {"pts": [[-5.4, 1.4], [-4.6, -2.8], [8.6, -2.8], [9.2, 1.4]], "c": ROAD}, {"r": [-70, 4.5, 70, 4.6], "c": ROAD2}]
for i in range(46): x, z = u(-24, 24), u(1.6, 4.2); ground.append({"pts": [[round(x + math.cos(k) * w, 2), round(z + math.sin(k) * w * 0.6, 2)] for w in [u(0.08, 0.2)] for k in range(6)], "c": ROAD2})

# ---------- stone houses ----------
def stones(w, h, n, seed, z=0.02):
    a = random.Random(seed); return [B(a.uniform(0.18, 0.38), a.uniform(0.09, 0.15), 0.03, round(a.uniform(-w / 2 + 0.25, w / 2 - 0.25), 2), round(a.uniform(0.1, h - 0.25), 2), z, a.choice((HONEY2, OCH, "#f9ead0"))) for _ in range(n)]
def tiles(w, y, d=2.6, rise=1.15):
    """A low roof of clay tiles, seen from the front."""
    l = math.hypot(d / 2, rise) + 0.25; ang = math.degrees(math.atan2(rise, d / 2)); n = round(w / 0.36)
    return [B(w + 0.4, 0.12, l, 0, y + rise / 2 - 0.02, d / 4 - d / 2 + 0.06, ROOF, e=[ang, 0, 0]), row(C(0.085, l, -w / 2 - 0.1, y + rise / 2 + 0.02 - l / 2 + 0.06, d / 4 - d / 2 + 0.1, ROOF2, n=5, e=[ang - 90, 0, 0]), n + 1, (w + 0.2) / n), row(S(0.12, 0.07, 0.12, -w / 2 - 0.08, y - 0.16, 0.16, "#f0b08a", n=5), n + 1, (w + 0.2) / n), B(w + 0.4, 0.1, 0.3, 0, y + rise, -d / 2, ROOF2)]
def window(x, y, w, h, c, z=0.03, box=True, shut=True):
    q = [B(w + 0.16, h + 0.16, 0.05, x, y - 0.08, z - 0.01, "#fff6e4"), B(w, h, 0.04, x, y, z + 0.02, "#ffd98f", g="pane"), B(0.03, h, 0.03, x, y, z + 0.04, "#fff6e4"), B(w, 0.03, 0.03, x, y + h * 0.55, z + 0.04, "#fff6e4")]
    if shut: q += [B(w * 0.52, h + 0.06, 0.05, x + s * (w * 0.8), y - 0.03, z + 0.03, c, r=0.01) for s in (-1, 1)] + [B(w * 0.4, 0.03, 0.02, x + s * (w * 0.8), y + h * k, z + 0.06, "#ffffff40"[:7]) for s in (-1, 1) for k in (0.2, 0.75)]
    if box: q += [B(w + 0.1, 0.14, 0.18, x, y - 0.24, z + 0.1, ROOF, r=0.02), *[S(0.1, 0.09, 0.09, x + (i - 1.5) * w / 3.6, y - 0.14, z + 0.13, ("#f0627f", "#ffb3c6", "#ffffff", "#f0627f")[i], n=6) for i in range(4)]]
    return q
def cottage(w, h, seed, n=16): return [B(w, h, 2.6, 0, 0, -1.3, HONEY), B(w + 0.06, 0.3, 0.08, 0, 0, 0.02, HONEY2), *stones(w, h, n, seed), *tiles(w, h)]
def door(x, c, w=0.86, h=1.85): return [F("arch", w + 0.3, h + 0.2, 0.06, x, (h + 0.2) / 2, 0.02, "#fff6e4", n=6), F("arch", w, h, 0.05, x, h / 2, 0.05, c, n=6), S(0.035, 0.035, 0.035, x + w * 0.32, h * 0.45, 0.09, GOLD, n=6), B(w + 0.5, 0.1, 0.36, x, 0, 0.16, HONEY2)]
def vine(x, y0, y1, c, seed): a = random.Random(seed); return [S(a.uniform(0.14, 0.24), a.uniform(0.12, 0.2), 0.12, x + a.uniform(-0.2, 0.2) + math.sin(k) * 0.12, y0 + (y1 - y0) * k / 9, 0.08, c if k % 3 else "tree", n=6, g="sway") for k in range(10)]
HZ = -3.0
# the blue house, whose upper shutters open
q = cottage(3.8, 3.5, 3) + door(-1.05, BLUE) + window(0.75, 0.85, 0.72, 0.85, BLUE) + window(-1.05, 2.42, 0.5, 0.6, BLUE, box=False) + [B(0.96, 1.0, 0.05, 0.8, 2.22, 0.02, "#fff6e4"), B(0.8, 0.84, 0.05, 0.8, 2.3, 0.03, "#6b5a78")] + vine(-1.75, 0.3, 3.3, "#b79ae8", 2)
put(props, q, at=(-3.5, HZ), block=[3.8, 0.4])
for s in (-1, 1): props.append(prop([B(0.4, 0.84, 0.05, -s * 0.2, 0, 0, BLUE, r=0.01), B(0.3, 0.03, 0.02, -s * 0.2, 0.2, 0.03, "#a9c0e6"), B(0.3, 0.03, 0.02, -s * 0.2, 0.6, 0.03, "#a9c0e6")], at=(-2.7 + s * 0.4, 2.3, HZ + 0.1), id="shutL" if s < 0 else "shutR", block=False, shadow=False))
quiet(props, [B(0.95, 0.14, 0.2, 0, 0, 0, ROOF, r=0.02), *[S(0.11, 0.1, 0.1, (i - 2) * 0.19, 0.12, 0.02, ("#ffb3c6", "#f0627f", "#ffffff", "#f0627f", "#ffb3c6")[i], n=6) for i in range(5)]], at=(-2.7, 2.08, HZ + 0.16))
tap("shutters", "Blue shutters", None, -2.7, HZ + 0.1, [1.3, 1.1, 0.4], "shutters", [-2.6, -2.0], y=2.1)
# the church, a little behind
quiet(props, [B(2.2, 6.4, 2.2, 0, 0, -1.1, HONEY), *stones(2.2, 6.2, 18, 9), B(2.4, 0.16, 2.4, 0, 4.3, -1.1, HONEY2), B(2.4, 0.18, 2.4, 0, 6.3, -1.1, HONEY2), K(1.75, 2.1, 0, 6.48, -1.1, ROOF, n=4, e=[0, 45, 0]), S(0.13, 0.13, 0.13, 0, 8.5, -1.1, GOLD, n=8), F("arch", 1.1, 1.45, 0.05, 0, 5.3, 0.03, "#6b5a78", n=6), C(0.52, 0.06, 0, 3.4, 0.0, "#fffbe8", n=22, e=[90, 0, 0], g="glow"), O(0.53, 0.05, 0, 3.4, 0.04, OCH, n=22), B(0.05, 0.36, 0.03, 0, 3.4, 0.08, NAVY), B(0.05, 0.26, 0.03, 0.1, 3.38, 0.08, NAVY, e=[0, 0, -70]), F("arch", 0.7, 1.4, 0.04, 0, 1.7, 0.03, "#8fd0ea", n=6, g="pane")], at=(-0.15, -6.4))
props.append(prop([L([[0.34, 0], [0.31, 0.06], [0.22, 0.3], [0.18, 0.46], [0.05, 0.54]], GOLD, 14, p=(0, -0.62, 0)), S(0.07, 0.07, 0.07, 0, -0.66, 0, "#a8733a", n=7), B(0.8, 0.06, 0.08, 0, -0.06, 0, "#8a6a4c")], at=(-0.15, 5.95, -6.25), id="bell", block=False, shadow=False))
tap("bell", "Ring the bell", "fl-bell", -0.15, -6.2, [1.6, 1.6, 0.6], "bell", [-0.15, -1.95], y=4.7)
# the bakery: a wide window with bread, a striped awning, a sign that is written in code
BX = 3.4; bread = []
for i in range(5): bread.append(S(0.05, 0.05, 0.3, -1.35 + i * 0.13, 1.2 + (i % 2) * 0.05, 0.26, "#e2a45c" if i % 2 else "#d99348", n=7, e=[-62, 0, 0]))
for i in range(6): bread += [O(0.075, 0.034, -0.5 + (i % 3) * 0.24, 1.12, 0.2 + (i // 3) * 0.16, "#e8aa58", n=9, arc=200, e=[-90, 0, 0])]
for i in range(4): bread += [C(0.095, 0.05, 0.32 + (i % 2) * 0.25, 1.08, 0.2 + (i // 2) * 0.18, "#e2a45c", n=12, top=0.105), S(0.085, 0.035, 0.085, 0.32 + (i % 2) * 0.25, 1.11, 0.2 + (i // 2) * 0.18, ("#f0627f", "#ffd35e", "#ffd35e", "#f0627f")[i], n=9)]
q = cottage(4.4, 3.3, 5, 14) + [B(2.9, 1.5, 0.05, -0.3, 0.98, 0.02, "#fff6e4"), B(2.66, 1.28, 0.04, -0.3, 1.08, 0.05, "#ffdf9a", g="pane"), B(2.5, 0.04, 0.02, -0.3, 1.72, 0.09, "#c98a5c"), B(2.96, 0.98, 0.42, -0.3, 0, 0.2, LILA, r=0.02), B(2.6, 0.62, 0.03, -0.3, 0.16, 0.42, "#c0b4ee"), B(3.06, 0.07, 0.56, -0.3, 0.98, 0.24, "#fff6e4", r=0.01)] + [{**p, "p": [p["p"][0] - 0.05, p["p"][1], p["p"][2]]} for p in bread] + [S(0.13, 0.1, 0.13, -1.3 + i * 0.36, 1.76, 0.12, "#d99348" if i % 2 else "#e8b06a", n=8) for i in range(6)]
q += [B(0.4, 0.05, 0.9, -1.62 + i * 0.4, 2.62, 0.5, LILA if i % 2 else "#fffaf0", e=[24, 0, 0]) for i in range(7)] + [F("half", 0.4, 0.2, 0.03, -1.62 + i * 0.4, 2.36, 0.91, LILA if i % 2 else "#fffaf0", n=5, e=[0, 0, 180]) for i in range(7)] + door(1.68, "#8f7fd0", 0.7, 1.8)
put(props, q, at=(BX, HZ), block=[4.4, 0.9]); tap("bakery", "Fresh bread", "fe-bread", BX - 0.3, HZ + 0.4, [2.9, 1.5, 0.6], "bakery", [BX - 0.9, -1.75], y=1.0); lamps.append({"at": [BX, 1.9, HZ + 1.2], "r": 3.6})
# the sage house with its stairs and roses
q = cottage(3.0, 3.9, 7) + door(-0.6, SAGE) + window(0.75, 0.9, 0.62, 0.8, SAGE) + window(-0.6, 2.62, 0.6, 0.7, SAGE) + window(0.8, 2.62, 0.6, 0.7, SAGE) + vine(1.35, 0.2, 3.6, "#ff9fb8", 4) + vine(-1.35, 0.2, 2.6, "#ff9fb8", 6)
put(props, q, at=(7.5, HZ - 0.2), block=[3.0, 0.4]); lamps.append({"at": [7.0, 1.9, HZ + 1.0], "r": 3.0}); lamps.append({"at": [-3.4, 1.9, HZ + 1.1], "r": 3.2})
# more roofs behind, far enough to be only shapes
for x, z, w, h in ((-6.6, -8.5, 3.4, 2.7), (3.6, -8.6, 3.6, 4.4), (7.0, -9.6, 3.0, 5.0), (-3.4, -10, 3.2, 4.4)): quiet(props, [B(w, h, 2.4, 0, 0, -1.2, HONEY2), *tiles(w, h, 2.4, 1.0)[:1], B(0.4, 0.55, 0.04, -w * 0.2, h - 1.1, 0.03, "#ffd98f", g="pane"), B(0.4, 0.55, 0.04, w * 0.2, h - 1.1, 0.03, "#ffd98f", g="pane")], at=(x, z))

# ---------- on the square: a well, the market table, the map, a bench ----------
put(props, [L([[0.62, 0], [0.62, 0.62], [0.68, 0.66], [0.68, 0.76], [0.46, 0.76], [0.46, 0.3], [0.02, 0.3]], HONEY2, 18), C(0.46, 0.02, 0, 0.34, 0, "#7fc4d8", n=18), *[B(0.09, 1.3, 0.09, s * 0.56, 0.7, 0, "#a8794e") for s in (-1, 1)], B(1.3, 0.08, 0.08, 0, 1.68, 0, "#8a6a4c"), *[B(1.4, 0.06, 0.62, 0, 2.12, s * 0.24, ROOF if s > 0 else ROOF2, e=[s * 34, 0, 0]) for s in (-1, 1)]], at=(-0.35, -1.0), block=[1.3, 1.3])
props.append(prop([C(0.012, 0.62, 0, 0, 0, "#c9a77a", n=5), C(0.13, 0.22, 0, -0.24, 0, "#b98552", n=12, top=0.16), O(0.145, 0.014, 0, -0.1, 0, "#8d93a6", n=14, e=[90, 0, 0])], at=(-0.35, 1.12, -1.0), id="bucket", block=False, shadow=False)); tap("well", "Old well", None, -0.35, -1.0, [1.4, 2.0, 1.3], "well", [-0.35, 0.15])
MX, MZ = 7.2, 0.35; t_ = [B(2.2, 0.07, 0.86, 0, 0.8, 0, "#c99a6a", r=0.01), B(2.24, 0.4, 0.03, 0, 0.45, 0.43, "#fffaf0"), row(B(0.14, 0.4, 0.034, -1.0, 0.45, 0.432, LILA), 8, 0.286), *[B(0.08, 0.8, 0.08, sx * 1.0, 0, sz * 0.34, "#a8794e") for sx in (-1, 1) for sz in (-1, 1)], C(0.035, 2.6, 0, 0, -0.36, "#a8794e", n=8), K(1.5, 0.55, 0, 2.42, -0.2, "#fffaf0", n=12), *[C(0.02, 0.02, 0, 2.4, -0.2, LILA, n=3)]]
t_ += [p for i in range(3) for p in (B(0.42, 0.14, 0.32, -0.78 + i * 0.0 + (i * 0.46), 0.87, -0.12, "#d6a86e", r=0.02),)] + [S(0.075, 0.075, 0.075, -0.92 + (k % 3) * 0.13, 1.02, -0.2 + (k // 3) * 0.13, "#e8503f", n=7) for k in range(6)] + [S(0.075, 0.07, 0.075, -0.45 + (k % 3) * 0.13, 1.02, -0.2 + (k // 3) * 0.13, "#ffb04a", n=7) for k in range(6)] + [S(0.045, 0.13, 0.045, 0.02 + (k % 4) * 0.09, 1.0, -0.14, "#8f62d6", n=6) for k in range(4)]
t_ += [p for i in range(3) for p in (C(0.07, 0.13, 0.45 + i * 0.18, 0.87, 0.12, "#f5b53a", n=10), C(0.074, 0.04, 0.45 + i * 0.18, 1.0, 0.12, "#fffaf0", n=10))] + [C(0.12, 0.24, 0.85, 0.87, -0.18, "#7fb4e0", n=12, top=0.09), *[p for k in range(5) for a in [k * 1.257] for p in (C(0.09, 0.025, 0.85 + math.sin(a) * 0.12, 1.24 + (k % 2) * 0.08, -0.18 + math.cos(a) * 0.12, "#ffc13a", n=9, e=[62, math.degrees(a), 0]), C(0.045, 0.03, 0.85 + math.sin(a) * 0.125, 1.245 + (k % 2) * 0.08, -0.18 + math.cos(a) * 0.125, "#7a4a2a", n=8, e=[62, math.degrees(a), 0]))]]
put(props, t_, at=(MX, MZ), block=[2.2, 0.86]); tap("market", "Market table", "fl-basket", MX, MZ, [2.2, 1.3, 0.9], "market", [MX, 1.35], y=0.5); lamps.append({"at": [MX, 2.1, MZ + 0.6], "r": 3.0})
put(props, [B(0.09, 1.9, 0.09, s * 0.55, 0, 0, GREEN) for s in (-1, 1)] + [B(1.24, 0.95, 0.07, 0, 0.9, 0.0, GREEN, r=0.02), B(1.06, 0.78, 0.03, 0, 0.98, 0.04, "#f6ecd6"), T(0.016, [[-0.4, 1.12, 0.06], [-0.1, 1.4, 0.06], [0.1, 1.2, 0.06], [0.4, 1.55, 0.06]], "#e8a0b0", n=6), S(0.05, 0.05, 0.02, 0.4, 1.55, 0.07, "#f0436f", n=8), B(0.26, 0.2, 0.02, -0.3, 1.45, 0.055, "#b79ae8"), B(0.26, 0.2, 0.02, 0.26, 1.04, 0.055, "#ffd35e"), B(1.36, 0.1, 0.24, 0, 1.88, 0, GREEN, r=0.03)], at=(1.7, 0.75), block=[1.2, 0.2]); tap("map", "Map", "map", 1.7, 0.75, [1.3, 2.0, 0.4], "sheet:map", [1.6, 1.75])
put(props, bench("#a8794e"), at=(-3.6, -1.7), block=[1.7, 0.6]); tap("bench", "Sit down", "seat", -3.6, -1.7, [1.7, 0.9, 0.6], "sit", seat={"p": [-3.6, 0.47, -1.62]})
for x, z in ((-5.35, -2.4), (1.0, -2.55), (5.75, -2.4), (9.0, -1.9)): quiet(props, [C(0.2, 0.32, 0, 0, 0, ROOF, n=12, top=0.26), *[S(0.05, 0.14, 0.05, math.sin(k) * 0.13, 0.34 + (k % 2) * 0.05, math.cos(k) * 0.13, "#8f62d6" if k % 3 else "#a97ce6", n=6, g="sway") for k in range(8)]], at=(x, z))
wall(props, -5.35, -2.4, 0.5, 0.5); wall(props, 9.0, -1.9, 0.5, 0.5)
# where the bicycle leans, and the flowers she picks
tap("ride", "Ride a bike", "fl-bike", -5.0, 0.55, [1.7, 1.2, 0.6], "ride", [-4.6, 1.5]); wall(props, -5.0, 0.45, 1.7, 0.35)
tap("pick", "Pick lavender", "f-lavender", -8.6, 0.55, [2.4, 0.9, 0.7], "pick", [-8.6, 1.5])
# ---------- by the sunflowers: an oak with a swing, geese, beehives ----------
SX, SZ = 10.6, -0.6
put(props, [C(0.24, 3.6, -1.35, 0, -0.2, "#a5835e", top=0.17, n=9), T(0.1, [[-1.35, 3.0, -0.2], [-0.6, 3.42, -0.1], [0.75, 3.5, 0]], "#a5835e", n=6), *[S(rx, ry_, rx * 0.8, x, y, z, c, n=8, g="sway") for x, y, z, rx, ry_, c in ((-1.3, 3.2, -0.3, 1.35, 1.0, "tree"), (-0.2, 3.55, -0.35, 1.15, 0.9, "tree2"), (0.9, 3.35, -0.3, 0.85, 0.66, "tree"), (-2.4, 3.1, -0.3, 0.8, 0.7, "tree2"), (-0.8, 4.4, -0.4, 0.95, 0.75, "tree"))]], at=(SX, SZ), block=None)
wall(props, SX - 1.35, SZ - 0.2, 0.5, 0.5); tap("swing", "Swing", "fl-swing", SX, SZ, [1.2, 2.2, 0.6], "swing", [SX, 0.75])
for i, x in enumerate((17.0, 17.9)): put(props, [B(0.62, 0.12, 0.5, 0, 0, 0, "#a8794e"), *[B(0.56, 0.2, 0.44, 0, 0.12 + k * 0.21, 0, ("#ffe08a", "#fff6e4", "#a9d0ee")[(k + i) % 3], r=0.015) for k in range(3)], B(0.68, 0.07, 0.56, 0, 0.76, 0, "#d9c0a0"), B(0.2, 0.035, 0.02, 0, 0.18, 0.225, "#5a4632")], at=(x, 0.2), block=[0.6, 0.5])
tap("hive", "Beehives", None, 17.45, 0.2, [1.6, 1.0, 0.6], "hive", [17.4, 1.3]); tap("geese", "Geese", None, 13.6, 0.5, [2.6, 0.9, 0.9], "geese", [13.6, 1.75])
# ---------- a rail where a horse waits for a ride through the fields; the horse itself is made by code ----------
QX, QZ = 20.9, -0.55
put(props, [q for s in (-1, 1) for q in (B(0.13, 1.05, 0.13, s * 0.85, 0, 0, "#a8794e"), S(0.1, 0.07, 0.1, s * 0.85, 1.05, 0, HONEY2, n=8))] + [B(1.7, 0.1, 0.09, 0, 0.82, 0, "#b98d5e"), C(0.17, 0.26, 0.62, 0, -0.42, "#8f7fd0", n=12, top=0.2), C(0.17, 0.02, 0.62, 0.23, -0.42, "#c9e6f5", n=12)], at=(QX + 0.2, QZ + 1.5), block=[1.9, 0.5])
props.append(prop([B(0.1, 0.1, 0.1, 0, -0.4, 0, SOIL)], at=(QX, QZ), block=[0.9, 2.3], shadow=False))
tap("horse", "Lavender ride", "h-horse", QX, QZ, [1.1, 1.9, 2.5], "horse", [QX - 1.15, QZ + 0.7])
# ---------- hills, cypresses, a far village ----------
for x, z, a, b, c in ((-44, -44, 20, 9, "#a9cf8a"), (-20, -48, 19, 11.5, "#b7a4e2"), (6, -50, 20, 9.5, "#9cc884"), (30, -46, 18, 11, "#f0cf6a"), (50, -44, 16, 8, "#a9cf8a"), (-6, -38, 13, 5.5, "#b4d796"), (18, -36, 12, 5, "#a4d08c"), (-32, -36, 13, 5.4, "#9cc884")): quiet(props, [D(a, b, 6, 0, -0.3, 0, c, n=22)], at=(x, z))
def cypress(h): return [C(0.08, 0.5, 0, 0, 0, "#8a6a4c", n=5), S(0.34, h / 2, 0.34, 0, 0.3, 0, "#3f8f68", n=7, g="sway")]
for x, z, h in ((-5.7, -6.0, 5.2), (-4.7, -7.4, 6.2), (9.4, -5.2, 5.6), (10.0, -9.0, 6.4), (1.9, -7.2, 5.2), (-24.5, -4, 5.4), (-25.5, -9, 6.2), (24.6, -4, 5.6), (25.4, -9.4, 6.4), (-13, -21, 6), (-15, -22, 5), (15, -22, 6), (17, -23, 5.2)): quiet(props, cypress(h), at=(x, z))
for i in range(12): quiet(props, [D(u(1.6, 2.6), u(1.8, 2.8), 1.4, 0, 0, 0, "tree2" if i % 2 else "tree", n=9)], at=(-52 + i * 9.4 + u(-2, 2), -29 + u(-2, 2)))
quiet(props, [m for i in range(7) for m in (B(1.3, 1.2 + (i * 7 % 4) * 0.35, 1, -4 + i * 1.3, (3 - abs(i - 3)) * 0.45, 0, HONEY2), K(1.0, 0.7, -4 + i * 1.3, 1.2 + (i * 7 % 4) * 0.35 + (3 - abs(i - 3)) * 0.45, 0, ROOF, n=4, e=[0, 45, 0]))] + [B(0.8, 4, 0.8, 0.4, 1, 0, HONEY), K(0.75, 1.3, 0.4, 5, 0, ROOF2, n=4, e=[0, 45, 0])], at=(-20, 9.4, -46))
for x in (-23.4, 23.4): put(props, [m for k in range(5) for m in (S(0.24, 0.17, 0.2, (k - 2) * 0.36, 0.0, 0, HONEY2 if k % 2 else OCH, n=6), S(0.2, 0.15, 0.18, (k - 2) * 0.34 + 0.1, 0.24, 0, HONEY, n=6))], at=(x, 0.95), block=[1.8, 0.4])

place = {"id": "fr-country", "name": "French countryside", "icon": "f-lavender", "kind": "street", "area": [-24, -2.3, 24, 4.2], "view": {"tall": 7.6, "wide": 5.2, "pitch": 12, "y": 2.3, "portrait": {"tall": 10.2, "wide": 4.9, "pitch": 12, "y": 3.1}},
         "sky": {"haze": [16, 40, 0.42], "horizon": -36, "sun": [0.14, 0.33]}, "ground": ground, "props": props, "lamps": lamps, "arrive": {"start": {"at": [0, 2.6]}, "horse": {"at": [QX - 1.5, 1.7]}}, "taps": taps}
finish("fr-country.json", place)
