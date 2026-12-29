"""The star restaurant on the lake: the dining room of glass and gold, with its terrace over the water and a look into the kitchen.
The glass front is part of a circle around (0, 2) with radius 8.6; the furniture that is round and soft is made in src/world/comet/furnish.ts.
Run it alone: python3 tools/more_comet.py"""
import math, os
import townkit
from townkit import *
from more_rooms import Room

NIGHT, NIGHT2, GOLD, GOLD2, CREAM, ROSE, WINE, TILE, TILE2, MARBLE, WOOD = "#262a5e", "#30356f", "#f0c26a", "#d99f4a", "#fff4e6", "#d9687f", "#8e3557", "#1f5f58", "#2a7268", "#f4e7e2", "#b98562"
W, HH, Z = 26.8, 5.5, -3.6
CX, CZ, R, N, HALF = 0, 2, 8.6, 11, 49.4
M = dict(f="metal")


def on(deg, r=R, y=0.0):
    a = math.radians(deg); return [CX + math.sin(a) * r, y, CZ - math.cos(a) * r]


def bar(a, b, w, c, **k):
    """A straight square bar between two points."""
    x, y, z = (b[i] - a[i] for i in range(3)); l = math.sqrt(x * x + y * y + z * z)
    return B(w, l, w, (a[0] + b[0]) / 2, (a[1] + b[1] - l) / 2, (a[2] + b[2]) / 2, c, e=[math.degrees(math.acos(y / l)), math.degrees(math.atan2(x, z)), 0], **k)


def panels(x0, x1, y0=0.0, y1=HH, n=None):
    """A wall in midnight blue: fluted below, tall framed panels above, thin gold lines."""
    w = x1 - x0; m = (x0 + x1) / 2; n = n or max(1, round(w / 1.3)); s = w / n; p = [B(w, y1 - y0, 0.2, m, y0, -0.1, NIGHT)]
    if y1 - y0 < 2: return p
    p += [B(w, 0.13, 0.05, m, y0, 0.02, GOLD2, **M), B(w, 0.045, 0.05, m, y0 + 1.02, 0.015, GOLD, **M), B(w, 0.86, 0.03, m, y0 + 0.14, 0.01, NIGHT2, f="fluted")]
    for i in range(n):
        c = x0 + (i + 0.5) * s; a, b, lo, hi = c - s / 2 + 0.14, c + s / 2 - 0.14, y0 + 1.28, y1 - 0.62
        p += [B(b - a, hi - lo, 0.012, c, lo, 0.006, NIGHT2), *[B(b - a, 0.018, 0.02, c, y, 0.012, GOLD, **M) for y in (lo, hi)], *[B(0.018, hi - lo, 0.02, x, lo, 0.012, GOLD, **M) for x in (a, b)]]
    return p


def side(parts, s):
    """The same wall seen from the end: turned to stand along the depth of the room."""
    return [{**q, "p": [(q.get("p", [0, 0, 0])[2]) * -s, q.get("p", [0, 0, 0])[1], q.get("p", [0, 0, 0])[0]], "d": [q["d"][2], q["d"][1], q["d"][0]]} for q in parts]


def glasshouse():
    """Ribs from the floor up into the crown, a round-topped arch in every bay and a little star at the top of each."""
    p = []; step = 2 * HALF / N; H1 = 3.35
    for i in range(N + 1):
        a = -HALF + i * step; w = 0.085 if 0 < i < N else 0.16
        p.append(B(w, 4.7, 0.11, *on(a), GOLD, e=[0, -a, 0], **M)); p.append(B(w + 0.07, 0.3, 0.17, *on(a), GOLD2, e=[0, -a, 0], **M))
        p.append(T(0.04, [on(a, R, 4.66), on(a, R - 0.3, 5.75), on(a, R - 1.5, 6.95), on(a, R - 3.4, 7.75), on(a, R - 5.6, 8.1)], GOLD, n=3, **M))
    for i in range(N):
        a = -HALF + (i + 0.5) * step; wide = 2 * R * math.sin(math.radians(step / 2)); r = R * math.cos(math.radians(step / 2)); q = [on(a, r)[0], 0, on(a, r)[2]]
        for y, h in ((4.62, 0.1),) + (((0, 0.2),) if i != N // 2 else ()): p.append(B(wide, h, 0.13, q[0], y, q[2], GOLD if y else GOLD2, e=[0, -a, 0], **M))
        # A round arch and a thin cross bar.
        pts = [[math.cos(t) * wide / 2 * 0.97, H1 + math.sin(t) * wide / 2 * 0.97, 0] for t in [math.pi * k / 8 for k in range(9)]]; ca, sa = math.cos(math.radians(a)), math.sin(math.radians(a))
        p.append(T(0.026, [[q[0] + x * ca, y, q[2] + x * sa] for x, y, _ in pts], GOLD, n=2, **M)); p.append(B(wide, 0.045, 0.06, q[0], H1 - 0.02, q[2], GOLD, e=[0, -a, 0], **M))
        p.append(F("star", 0.24, 0.24, 0.05, q[0], H1 + wide / 2 + 0.2, q[2] + 0.02, "#ffe7ae", n=1, e=[0, -a, 0], g="glow"))
    p.append(T(0.05, [on(-HALF + k * 2 * HALF / 12, R - 5.6, 8.1) for k in range(13)], GOLD, n=2, **M))
    return p


def sconce():
    """A golden fan on the wall with a warm light in it."""
    return [L([[0.001, 0], [0.03, 0.02], [0.05, 0.06], [0.001, 0.07]], GOLD, 10, **M), S(0.055, 0.075, 0.05, 0, 0.13, 0.05, "#ffe9b4", n=8, g="glow")] + [B(0.032, 0.3 - abs(i) * 0.03, 0.016, math.sin(i * 0.36) * 0.09, 0.03, 0.03, (GOLD, "#ffdf9c")[i % 2], e=[0, 0, -i * 20], **M) for i in range(-3, 4)]


def tree(seed):
    """A slender blossom tree in a golden pot, with small lights in its crown."""
    r = random.Random(seed); p = [L([[0.001, 0], [0.3, 0], [0.36, 0.1], [0.4, 0.5], [0.44, 0.52], [0.44, 0.58], [0.38, 0.58], [0.001, 0.54]], GOLD, 18, **M)]
    p += [T(0.045, [[0, 0.5, 0], [0.06, 1.2, 0.02], [-0.03, 1.9, 0], [0.02, 2.5, 0.02]], "#7d5a4c", n=3)]
    tips = []
    for i in range(7):
        a = i * 2.4; l = 0.5 + r.random() * 0.4; y = 1.6 + i * 0.17; t = [math.sin(a) * l, y + 0.75 + r.random() * 0.3, math.cos(a) * l * 0.7]; tips.append(t)
        p.append(T(0.018, [[0, y, 0], [math.sin(a) * l * 0.5, y + 0.45, math.cos(a) * l * 0.35], t], "#7d5a4c", n=2))
    for i, t in enumerate(tips):
        for k in range(17): u = r.random(); v = (0.05 + r.random() * 0.06); p.append(S(v, v * 0.8, v, t[0] + (r.random() - 0.5) * 0.8, t[1] - 0.2 + (u - 0.5) * 0.75, t[2] + (r.random() - 0.5) * 0.6, ("#ffe3ea", "#ffc4d6", "#fff6f4", "#f59ab9")[int(u * 3.9)], n=5, g="sway"))
        for k in range(3): p.append(S(0.022, 0.022, 0.022, t[0] + (r.random() - 0.5) * 0.6, t[1] - 0.1 + (r.random() - 0.5) * 0.4, t[2] + 0.26, "#fff0c0", n=4, g="glow"))
    return p


def flowers():
    """A tall cloud of flowers in a glass bowl, on a round marble table."""
    r = random.Random(4); p = [L([[0.001, 0], [0.34, 0], [0.3, 0.04], [0.07, 0.1], [0.06, 0.62], [0.3, 0.7], [0.001, 0.7]], GOLD, 22, **M), C(0.62, 0.05, 0, 0.7, 0, MARBLE, n=30, f="marble"), O(0.62, 0.014, 0, 0.725, 0, GOLD, n=30, e=[90, 0, 0], **M), L([[0.001, 0.75], [0.12, 0.75], [0.1, 0.8], [0.17, 0.98], [0.13, 1.14], [0.15, 1.18]], "#e6f3f8", 16, g="glass")]
    for i in range(34):
        u = i / 33; a = i * 2.4; l = 0.14 + 0.44 * math.sin(u * 2.7 + 0.25); y = 1.22 + u * 0.95; c = ("#ffd9e2", "#e8788f", "#fff3e6", "#f7a8b8", "#c9486a")[i % 5]; k = 0.085 + r.random() * 0.05
        p.append(S(k, k * 0.8, k, math.sin(a) * l, y, math.cos(a) * l, c, n=7))
        if i % 3 == 0: p.append(S(0.05, 0.02, 0.16, math.sin(a + 1) * (l + 0.12), y, math.cos(a + 1) * (l + 0.12), ("#7fb08a", "#5f9474")[i % 2], n=5, e=[-30, math.degrees(a + 1), 0]))
    return p


def emblem(k=1.0):
    """The golden comet: a star with a tail of three ribbons."""
    p = [F("star", 0.62 * k, 0.62 * k, 0.09, 0, 0, 0.03, "#ffe3a0", n=2, e=[0, 0, -14], g="glow")]
    for i, (d, l, c) in enumerate(((0.0, 1.0, GOLD), (0.13, 0.82, "#ffdf9c"), (-0.13, 0.82, GOLD2))): p.append(T(0.022 * k, [[-0.3 * k, (0.06 + d) * k, 0], [-0.75 * l * k, (0.2 + d * 1.6) * k, 0], [-1.35 * l * k, (0.2 + d * 2.1) * k, 0], [-1.9 * l * k, (0.05 + d * 2.4) * k, 0]], c, n=4, **M))
    return p


def kitchen():
    """What she sees of the kitchen: tile, copper, a shelf of plates and warm lamps over the pass."""
    x0, x1, z = 7.4, 11.4, -5.3; p = [B(4.6, 3.0, 0.1, 9.4, 0.6, z, TILE, f="tile"), B(0.1, 2.2, 1.45, x0 - 0.1, 0.6, z + 0.75, TILE2, f="tile"), B(0.1, 2.2, 1.45, x1 + 0.1, 0.6, z + 0.75, TILE2, f="tile"), B(3.9, 0.03, 0.05, 9.4, 1.925, z + 0.3, "#ffe2b0", g="glow"), B(4.2, 0.95, 0.6, 9.4, 0.1, z + 0.35, "#e9e4e8", f="metal"), B(4.2, 0.05, 0.62, 9.4, 1.03, z + 0.35, "#f7f2f4", f="metal")]
    p += [B(4.0, 0.05, 0.3, 9.4, 1.95, z + 0.18, GOLD, **M), B(4.0, 0.035, 0.035, 9.4, 2.62, z + 0.2, "#d98a55", **M)]
    for i, (x, r) in enumerate(((7.75, 0.15), (8.18, 0.18), (8.68, 0.13), (10.2, 0.17), (10.66, 0.14), (11.05, 0.18))): p += [C(r, 0.09, x, 2.3 - r, z + 0.24, ("#e08a58", "#d47a48")[i % 2], n=14, e=[90, 0, 0], **M), B(0.03, 0.26, 0.03, x, 2.34, z + 0.22, "#b8683c")]
    for i in range(6): p.append(C(0.12, 0.09 + (i % 3) * 0.05, 7.8 + i * 0.32, 2.0, z + 0.18, ("#fff4e6", "#ffe0c8", "#f3c9b8")[i % 3], n=12))
    for i in range(5): p += [C(0.085, 0.13, 9.95 + i * 0.28, 2.0, z + 0.18, "#fff4e6", top=0.1, n=9), S(0.12, 0.13, 0.11, 9.95 + i * 0.28, 2.12, z + 0.18, ("#7fc08a", "#5fa274", "#93cc8c")[i % 3], n=6)]
    p += [L([[0.001, 0], [0.24, 0], [0.26, 0.3], [0.001, 0.3]], "#e08a58", 16, (8.3, 1.08, z + 0.38), **M), O(0.26, 0.016, 8.3, 1.38, z + 0.38, "#b8683c", n=16, e=[90, 0, 0])]
    # The pass: a marble ledge with plates under silver domes and three warm lamps above it.
    p += [B(4.3, 0.09, 0.62, 9.4, 1.06, Z + 0.02, MARBLE, f="marble"), B(4.3, 0.025, 0.64, 9.4, 1.045, Z + 0.02, GOLD, **M)]
    for x in (8.0, 8.85, 10.0, 10.85): p += [L([[0.001, 0], [0.03, 0], [0.05, 0.1], [0.17, 0.22], [0.165, 0.225], [0.001, 0.2]], "#e39a62", 14, (x, 1.86, Z - 0.05), **M), S(0.06, 0.05, 0.06, x, 1.83, Z - 0.05, "#ffe9b8", n=6, g="glow"), B(0.014, 0.75, 0.014, x, 2.07, Z - 0.05, GOLD2)]
    for x in (8.35, 10.5): p += dome(x, 1.15, Z + 0.02)
    return p


def dome(x, y, z, k=1.0):
    return [C(0.2 * k, 0.014, x, y, z, CREAM, n=18), D(0.165 * k, 0.15 * k, 0.165 * k, x, y + 0.014, z, "#eef0f6", n=16, f="metal"), O(0.166 * k, 0.008 * k, x, y + 0.02, z, GOLD, n=18, e=[90, 0, 0]), S(0.022 * k, 0.022 * k, 0.022 * k, x, y + 0.16 * k, z, GOLD, n=7, **M)]


def swing(s):
    """One of the two doors to the kitchen, hung at its outer edge: green leather, gold nails and a round window."""
    m = -s * 0.29; return [B(0.57, 2.3, 0.07, m, 0.02, 0, TILE, f="leather", r=0.012), O(0.19, 0.03, m, 1.6, 0.03, GOLD, n=20, **M), C(0.18, 0.09, m, 1.555, -0.0, "#ffe2a4", n=18, e=[90, 0, 0], g="glow"), B(0.42, 0.16, 0.02, m, 0.12, 0.04, GOLD, r=0.006, **M), B(0.1, 0.5, 0.03, m - s * 0.18, 0.85, 0.04, GOLD, r=0.01, **M)] + [S(0.014, 0.014, 0.01, m + a * 0.23, 0.5 + i * 0.45, 0.038, GOLD, n=4) for a in (-1, 1) for i in range(4)]


def lantern(h=0.0):
    p = [B(0.2, 0.03, 0.2, 0, h, 0, GOLD, **M), B(0.15, 0.24, 0.15, 0, h + 0.03, 0, "#ffe3a4", g="glow"), *[B(0.018, 0.26, 0.018, a * 0.085, h + 0.02, b * 0.085, GOLD2, **M) for a in (-1, 1) for b in (-1, 1)], K(0.15, 0.12, 0, h + 0.27, 0, GOLD, n=4, e=[0, 45, 0], **M), O(0.035, 0.008, 0, h + 0.42, 0, GOLD, n=8)]
    return p + ([C(0.03, h, 0, 0, 0, GOLD2, n=6, **M), C(0.12, 0.03, 0, 0, 0, GOLD2, n=10, **M)] if h else [])


def terrace():
    """A round deck of pale wood over the water, with a railing of rope and gold, lanterns, and lights on a string."""
    p = []; r0 = 2.55; cz = -8.25
    for i in range(17):
        x = -2.4 + i * 0.3; d = math.sqrt(max(0.05, r0 * r0 - x * x)); z0, z1 = cz - d, min(-6.45, cz + d); p.append(B(0.285, 0.1, z1 - z0, x, -0.1, (z0 + z1) / 2, ("#d9ab84", "#cf9f79", "#e0b48e")[i % 3], f="woodz"))
    p.append(O(r0 + 0.02, 0.05, 0, -0.06, cz, GOLD, n=40, e=[90, 0, 0], **M))
    posts = [(math.sin(a) * r0 * 0.97, cz - math.cos(a) * r0 * 0.97) for a in [math.radians(-112 + i * 28) for i in range(9)]]
    for i, (x, z) in enumerate(posts):
        p += [C(0.03, 0.86, x, 0, z, GOLD, n=7, **M), S(0.05, 0.05, 0.05, x, 0.84, z, GOLD, n=7, **M)]
        if i < 8:
            x2, z2 = posts[i + 1]
            for y, d in ((0.8, 0.09), (0.46, 0.07)): p.append(T(0.014, [[x, y, z], [(x + x2) / 2 * 1.02, y - d, cz + ((z + z2) / 2 - cz) * 1.02], [x2, y, z2]], CREAM, n=3))
    for i in (1, 7): x, z = posts[i]; p += move(lantern(), x, 0.88, z)
    tall = [(-2.2, cz + 0.85), (2.2, cz + 0.85), (-1.45, cz - 1.95), (1.45, cz - 1.95)]
    for x, z in tall: p.append(C(0.028, 2.9, x, 0, z, GOLD, n=6, **M))
    for a, b in ((0, 2), (2, 3), (3, 1), (0, 3), (1, 2)):
        A, Bb = tall[a], tall[b]; pts = sag(A[0], 2.88, A[1], Bb[0], 2.88, Bb[1], 0.35, 7); p.append(T(0.008, pts, "#4a3a56", n=1)); p += [S(0.04, 0.045, 0.04, q[0], q[1] - 0.09, q[2], "#ffeab4", n=5, g="glow") for q in pts[1:-1]]
    return p


def landing():
    """Outside the front door: a short jetty, two lanterns and the boat that waits."""
    p = [B(2.6, 0.1, 2.6, -11.9, -0.1, Z - 1.5, "#cf9f79", f="woodz"), B(2.7, 0.06, 0.08, -11.9, -0.03, Z - 2.8, GOLD, **M)]
    for x in (-13.05, -10.75): p += move(lantern(0.8), x, 0, Z - 2.5)
    return p


def comet():
    q = Room()
    # The back walls left and right of the glass, with a door to the jetty and a window into the kitchen.
    q.quiet(panels(-W / 2, -12.7, n=1) + panels(-11.1, -6.53, n=3) + panels(-12.7, -11.1, 2.75, HH, n=1)[:1] + panels(6.53, 7.4, n=1) + panels(7.4, 11.4, 0, 1.06) + panels(7.4, 11.4, 2.72, HH, n=3)[:1] + panels(11.4, 11.72, n=1)[:1] + panels(12.98, W / 2, n=1)[:1] + panels(11.72, 12.98, 2.36, HH, n=1)[:1], at=(0, 0, Z))
    q.quiet([B(W / 2 - 6.53, 0.14, 0.3, s * (W / 2 + 6.53) / 2, HH, 0, GOLD, **M) for s in (-1, 1)] + [B(W / 2 - 6.53, 0.05, 0.36, s * (W / 2 + 6.53) / 2, HH + 0.14, 0, GOLD2, **M) for s in (-1, 1)], at=(0, 0, Z))
    for s in (-1, 1): q.quiet(side(panels(Z, 3.6, n=5), s), at=(s * W / 2, 0, 0))
    q.quiet(glasshouse())
    q.quiet(kitchen()); q.quiet([B(4.2, 0.07, 0.24, 9.4, 2.7, 0, GOLD, **M), B(0.07, 1.62, 0.24, 7.38, 1.12, 0, GOLD, **M), B(0.07, 1.62, 0.24, 11.42, 1.12, 0, GOLD, **M)] + [B(3.9, 0.02, 0.02, 9.4, 3.02 + i * 0.09, 0.02, GOLD, **M) for i in range(2)], at=(0, 0, Z))
    q.quiet(emblem(0.95), at=(9.9, 3.75, Z + 0.06))
    # The doors to the kitchen. They swing, so each is a thing of its own.
    q.quiet([B(1.42, 0.1, 0.26, 12.35, 2.34, 0, GOLD, **M), B(0.1, 2.36, 0.26, 11.7, 0, 0, GOLD, **M), B(0.1, 2.36, 0.26, 13.0, 0, 0, GOLD, **M), B(1.3, 2.36, 0.05, 12.35, 0, -0.5, "#ffd79a", g="glow")], at=(0, 0, Z))
    for s, n in ((-1, "swingl"), (1, "swingr")): q.quiet(swing(s), at=(12.35 + s * 0.6, 0, Z + 0.03), id=n)
    # The front door: an arch of gold and glass to the jetty.
    q.quiet([B(0.1, 2.75, 0.2, -12.7, 0, 0, GOLD, **M), B(0.1, 2.75, 0.2, -11.1, 0, 0, GOLD, **M), B(1.7, 0.1, 0.2, -11.9, 2.7, 0, GOLD, **M), B(0.72, 2.7, 0.03, -12.3, 0, -0.08, "#dff0fa", g="glass"), B(0.72, 2.7, 0.03, -11.5, 0, -0.08, "#dff0fa", g="glass"), B(0.045, 2.7, 0.06, -11.9, 0, -0.06, GOLD, **M), B(0.03, 0.5, 0.05, -12.02, 0.95, 0.0, GOLD, **M), B(0.03, 0.5, 0.05, -11.78, 0.95, 0.0, GOLD, **M)] + [T(0.022, [[-11.9 + s * 0.05, 0.9, -0.05], [-11.9 + s * 0.6, 1.5, -0.05], [-11.9 + s * 0.35, 2.3, -0.05], [-11.9 + s * 0.05, 2.6, -0.05]], GOLD, n=4, **M) for s in (-1, 1)], at=(0, 0, Z)); q.quiet(landing())
    # The wall where her stars light up: three frames of gold around dark velvet, and the comet above.
    q.quiet([B(3.1, 2.5, 0.05, 0, 1.3, 0.01, "#1b1d49", f="velvet"), *[B(3.2, 0.05, 0.09, 0, y, 0.02, GOLD, **M) for y in (1.28, 3.8)], *[B(0.05, 2.5, 0.09, x, 1.3, 0.02, GOLD, **M) for x in (-1.58, 1.58)]] + [O(0.4, 0.016, x, y, 0.06, GOLD, n=26, **M) for x, y in ((-0.98, 2.1), (0, 2.42), (0.98, 2.1))] + [S(0.012 + (i % 3) * 0.006, 0.012 + (i % 3) * 0.006, 0.01, math.sin(i * 7.3) * 1.42, 2.52 + math.sin(i * 3.1) * 1.1, 0.045, "#ffe7b8", n=4, g="glow") for i in range(26)], at=(-8.75, 0, Z)); q.quiet(emblem(0.62), at=(-8.45, 3.3, Z + 0.1))
    for i, (x, y) in enumerate(((-0.98, 2.1), (0, 2.42), (0.98, 2.1))): q.quiet([F("star", 0.6, 0.6, 0.1, 0, 0, 0, "#4a4c86", n=2)], at=(-8.75 + x, y, Z + 0.09), id=f"dim{i}"); q.quiet([F("star", 0.6, 0.6, 0.12, 0, 0, 0, "#ffd97a", n=2, g="glow")], at=(-8.75 + x, y, Z + 0.1), id=f"star{i}")
    for x in (-6.86, -10.75, 6.95): q.quiet(sconce(), at=(x, 2.15, Z + 0.03))
    for z in (-1.8, 0.9): q.quiet(sconce(), at=(W / 2 - 0.03, 2.15, z), ry=-90); q.quiet(sconce(), at=(-W / 2 + 0.03, 2.15, z), ry=90)
    # The host's stand, the golden guide on its pedestal, flowers.
    q.put([L([[0.001, 0], [0.24, 0], [0.24, 0.05], [0.1, 0.12], [0.08, 0.8], [0.2, 0.92], [0.001, 0.92]], GOLD, 18, **M), B(0.62, 0.05, 0.44, 0, 0.93, 0, MARBLE, e=[14, 0, 0], r=0.012, f="marble"), B(0.4, 0.02, 0.28, 0, 0.985, 0.01, WINE, e=[14, 0, 0], r=0.006), B(0.36, 0.014, 0.25, 0, 1.0, 0.012, CREAM, e=[14, 0, 0]), S(0.045, 0.04, 0.045, 0.24, 0.98, -0.12, "#ffe7ae", n=8, g="glow")], at=(-6.9, -1.75), block=[0.6, 0.4])
    q.put([C(0.2, 0.06, 0, 0, 0, GOLD, n=18, **M), C(0.13, 0.9, 0, 0.05, 0, MARBLE, n=16, f="marble"), C(0.22, 0.05, 0, 0.95, 0, GOLD, n=18, **M), B(0.36, 0.045, 0.28, 0, 1.03, 0.0, "#f3c45f", e=[24, 0, 0], r=0.01, **M), F("star", 0.15, 0.15, 0.02, 0, 1.115, 0.035, "#fff6da", n=2, e=[-66, 0, 0], g="glow"), B(0.34, 0.03, 0.26, 0, 1.018, 0.004, CREAM, e=[24, 0, 0])], at=(-10.45, -2.75), block=[0.4, 0.4])
    q.put(flowers(), at=(-10.3, -0.35), block=[1.0, 1.0]); q.put(tree(3), at=(-6.1, -2.75), block=[0.6, 0.6]); q.put(tree(8), at=(6.1, -2.75), block=[0.6, 0.6])
    # Where her coat goes: a rail with cloaks.
    q.put([*[C(0.022, 1.65, x, 0, 0, GOLD, n=7, **M) for x in (-0.5, 0.5)], *[B(0.05, 0.03, 0.44, x, 0, 0, GOLD, **M) for x in (-0.5, 0.5)], B(1.06, 0.03, 0.03, 0, 1.63, 0, GOLD, **M)] + [w for i, c in enumerate(("#c9567a", "#3f8f8a", "#f1d9c4", "#6a63b4")) for w in (L([[0.001, 0.62], [0.2 - i % 2 * 0.03, 0.6], [0.15, 1.1], [0.13, 1.4], [0.03, 1.54], [0.001, 1.54]], c, 10, (-0.34 + i * 0.225, 0, 0), sc=[0.5, 1, 1], f="velvet"), T(0.007, [[-0.34 + i * 0.225, 1.54, 0], [-0.34 + i * 0.225, 1.66, 0.02]], GOLD, n=1))], at=(-12.65, -1.5), ry=76, block=[0.5, 1.1])
    # The pool: a low rim of marble; the water and lilies are made in code.
    q.quiet([O(1.42, 0.075, 0, 0.05, 0, MARBLE, n=44, e=[90, 0, 0], f="marble"), O(1.33, 0.03, 0, 0.08, 0, GOLD, n=44, e=[90, 0, 0], **M)], at=(0, 0, -1.6)); q.props[-1]["shadow"] = False
    q.quiet(terrace())
    # The sideboard with silver domes from large to small, near the kitchen; one of them has a secret.
    q.put([B(0.55, 0.82, 1.5, 0, 0.06, 0, WINE, r=0.02, f="gloss"), B(0.6, 0.05, 1.56, 0, 0.88, 0, MARBLE, r=0.01, f="marble"), B(0.62, 0.02, 1.58, 0, 0.87, 0, GOLD, **M), *[B(0.02, 0.5, 0.42, -0.285, 0.22, (i - 1) * 0.48, GOLD, **M) for i in range(3)]] + dome(0.02, 0.93, 0.08, 0.7), at=(12.95, -0.9), block=[0.7, 1.6])
    # Things to tap
    q.tap("out", "Boat", (-11.9, 0, Z + 0.05), (1.5, 2.6, 0.4), icon="door", stand=[-11.9, Z + 0.8], face=180)
    q.tap("kitchen", "Kitchen", (12.35, 0, Z + 0.05), (1.3, 2.3, 0.4), icon="cm-chef", stand=[12.35, Z + 0.85], face=180)
    q.tap("stars", "My stars", (-8.75, 1.2, Z + 0.06), (3.1, 2.6, 0.2), icon="star", stand=[-8.75, -2.4], face=180)
    q.tap("guide", "Star Guide", (-10.45, 0, -2.75), (0.5, 1.25, 0.5), icon="cm-guide", stand=[-10.2, -2.1], face=200)
    q.tap("piano", "Piano", (-4.4, 0, -3.5), (1.9, 1.7, 1.6), icon="cm-piano", stand=[-2.75, -2.75], face=235)
    q.tap("pea", "Silver dome", (12.95, 0.9, -0.42), (0.5, 0.5, 0.5), stand=[12.3, -0.4], face=90)
    q.tap("wish", "Night sky", (3.2, 3.4, -5.9), (2.6, 1.6, 0.3), stand=[2.6, -3.7], face=170)
    q.tap("pond", "Pool", (0, 0, -1.6), (2.4, 0.3, 2.4), stand=[0, 0.25], face=180)
    for k, lab, at, st in (("window", "Window table", (2.1, 0, -4.75), [2.1, -3.45]), ("booth", "Booth", (-4.4, 0, -0.35), [-4.4, 0.95]), ("terrace", "Terrace", (0, 0, -8.75), [0, -7.5]), ("chef", "Chef's table", (9.4, 0, -2.55), [9.4, -1.55])):
        q.tap(k, lab, at, (1.5, 1.1, 1.2), icon={"chef": "cm-pass"}.get(k, "cm-" + k), stand=st, face=180)
    lamps = [{"at": a, "col": c, "always": True, "r": r} for a, c, r in (([1.4, 3.6, -1.4], "#ffc98a", 5.2), ([-4.4, 1.9, 0.1], "#b0794c", 3.1), ([4.5, 1.9, 0.1], "#b0794c", 3.1), ([-1.9, 1.9, -4.2], "#a87448", 2.8), ([2.1, 1.9, -4.0], "#a87448", 2.8), ([9.4, 2.2, -2.2], "#b88c5c", 3.8), ([-8.75, 2.6, -2.4], "#ffc98a", 3.4), ([0, 2.0, -8.0], "#b0794c", 3.2), ([-11.4, 2.4, -1.8], "#ffcf9a", 3.0), ([12.4, 2.2, -2.4], "#ffcf9a", 2.4))]
    return {"id": "comet", "name": "Comet", "icon": "cm-comet", "kind": "room", "area": [-13.2, -10.6, 13.2, 3.5], "room": {"w": W, "d": 7.2, "h": HH, "wall": NIGHT, "floor": NIGHT, "bare": True}, "view": {"tall": 6.2, "wide": 4.7, "y": 2.2, "pitch": 9.5, "portrait": {"tall": 9.0, "wide": 4.6, "y": 2.95, "pitch": 9.5}},
            "arrive": {"start": {"at": [-9.6, -1.4], "face": 60}, "kitchen": {"at": [12.35, -2.6], "face": -20}, "boat": {"at": [-11.9, -2.75], "face": 40}, "table": {"at": [0, 0.8], "face": 180}}, "props": q.props, "taps": q.taps, "lamps": lamps}


if __name__ == "__main__":
    townkit.BASIC += ("cm-chef", "cm-guide", "cm-piano", "cm-window", "cm-booth", "cm-terrace", "cm-pass", "cm-comet")
    save(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../src/data/places/comet.json"), comet())
