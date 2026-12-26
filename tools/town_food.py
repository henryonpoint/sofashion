"""The fronts of the two food stores: the grocery at the left end of Downtown, and the market hall at the right end of Garden Lane.
Called by town_street.py and town_neighborhood.py when they are written. Inside: more_food.py."""
import math
from townkit import *
from town_street import body, cornice, door, lantern, quoins, window

NIGHTP, GOLD, CREAM, WHITE = "#ffe0a2", "gold", "#fff3dd", "#fffaf3"
VEG = (("#e2402f", 0.075), ("#ff9a2e", 0.085), ("#7ac14a", 0.09), ("#ffd23e", 0.07), ("#8a4a9c", 0.08), ("#ff6f61", 0.075))


def crate(x, y, z, w, k, wood="#d9a764", tilt=18):
    """A tilted crate, heaped with something round."""
    c, r = VEG[k % len(VEG)]; n = max(3, int(w / (r * 1.9))); p = [B(w, 0.13, 0.42, x, y, z, wood, e=[tilt, 0, 0])]
    for j in range(2):
        for i in range(n - j): p.append(S(r, r * 0.92, r, x + (i - (n - j - 1) / 2) * r * 1.9, y + 0.15 - j * 0.02 + (0.045 if j == 0 else 0), z - 0.09 + j * 0.17, c, n=7))
    return p


def cloth(x, y, w, a, b, out=1.0, n=None):
    """A striped awning: one slope and a scalloped edge."""
    n = n or max(5, round(w / 0.36) | 1); s = w / n; p = []
    for i in range(n):
        cx = x - w / 2 + (i + 0.5) * s; c = a if i % 2 == 0 else b
        p += [B(s * 1.01, 0.04, out * 1.08, cx, y - out * 0.2, out * 0.5 + 0.08, c, e=[22, 0, 0]), B(s * 1.01, 0.14, 0.03, cx, y - out * 0.4 - 0.13, out + 0.07, c), S(s * 0.5, 0.075, 0.02, cx, y - out * 0.4 - 0.205, out + 0.07, c, n=7)]
    return p


def apple(k=1.0):
    return [S(0.34 * k, 0.33 * k, 0.12 * k, -0.13 * k, -0.36 * k, 0, "#ff4f4a", n=14), S(0.34 * k, 0.33 * k, 0.12 * k, 0.13 * k, -0.36 * k, 0, "#ff5f55", n=14), T(0.035 * k, [[0, 0.22 * k, 0.02], [0.03 * k, 0.36 * k, 0.02], [0.1 * k, 0.46 * k, 0.02]], "#7a4a2a", n=3), F("leaf", 0.2 * k, 0.32 * k, 0.05 * k, 0.2 * k, 0.38 * k, 0.04, "#4fae5f", n=4, e=[0, 0, -60]), S(0.06 * k, 0.1 * k, 0.02, -0.26 * k, -0.02 * k, 0.12 * k, "#ffd0c8", n=8)]


# ---------------------------------------------------------------- the grocery Downtown: green shopfront, red door, a greenhouse on the roof
def add_street(place):
    props, taps, lamps = place["props"], place["taps"], place["lamps"]
    X, Z, W, HH = -40.15, -2.4, 7.4, 6.3; G, GD, DX = "#3f8f6a", "#24583b", 0.35
    p = body(W, HH, "#fbe6c6") + cornice(W, HH - 0.1, "#fff6e6") + quoins(W, HH - 0.1, "#fff6e6", 3.4)
    p += [B(W, 3.05, 0.16, 0, 0, 0.06, G), B(W + 0.1, 0.42, 0.26, 0, 2.95, 0.1, GD), B(W + 0.16, 0.08, 0.36, 0, 3.36, 0.12, "#fff6e6"), B(W + 0.06, 0.34, 0.22, 0, 0, 0.09, GD)]
    # two windows full of food on steps, warm at night
    for x, w in ((-2.15, 2.5), (2.35, 2.2)):
        p += [B(w + 0.2, 1.78, 0.14, x, 0.72, 0.13, GD), B(w, 1.6, 0.1, x, 0.8, 0.17, NIGHTP, g="pane"), B(w + 0.26, 0.09, 0.4, x, 0.66, 0.24, "#fff6e6"), B(0.05, 1.6, 0.05, x - w / 4, 0.8, 0.22, GD), B(0.05, 1.6, 0.05, x + w / 4, 0.8, 0.22, GD), B(w, 0.04, 0.05, x, 1.95, 0.22, GD), H(w * 0.6, x, 0.03, 1.2, "#ffb866", b=1.0, flat=True)]
        p += [q for i in range(4) for bx in (x - w / 2 + (i + 0.5) * w / 4,) for q in (C(0.15, 0.13, bx, 0.8, 0.27, "#d9a764", top=0.18, n=9), S(0.16, 0.12, 0.12, bx, 0.86, 0.28, VEG[(i + int(x > 0) * 2) % 6][0], n=8), S(0.07, 0.07, 0.06, bx + 0.05, 1.02, 0.3, VEG[(i + 3) % 6][0], n=7))]
        p += [q for i in range(3) for bx in (x - w / 3 + i * w / 3,) for q in (C(0.006, 0.34, bx, 2.02, 0.24, GD, n=3), S(0.09, 0.1, 0.07, bx, 1.84, 0.24, ("#ffd23e", "#e2402f", "#c98a52")[i], n=7))]
    p += door(DX, 1.15, 2.35, "#e2604a") + lantern(DX - 0.92, 1.95) + lantern(DX + 0.92, 1.95)
    p += cloth(0, 2.98, W - 0.1, "#3f9d63", CREAM, 1.05)
    # upstairs: three windows with herbs, and a big round sign that glows
    for i, x in enumerate((-2.5, 2.5)): p += window(x, 4.05, 1.05, 1.3, trim="#fff6e6", shut=GD, box="#d9a764", seed=i)
    p += [C(0.98, 0.2, 0, 4.6 - 0.1, 0.1, GD, n=26, e=[90, 0, 0]), C(0.88, 0.22, 0, 4.6 - 0.11, 0.12, "#ffe9b8", n=26, e=[90, 0, 0], g="glow"), H(1.6, 0, 4.6, 0.3, "#ffcf8a")] + move(apple(1.15), 0, 4.62, 0.3)
    props.append(prop(p, at=(X, Z), block=[W, 1.0], shadow=False))
    # a small greenhouse on the roof
    q = [B(3.4, 0.4, 1.8, 0, 0, 0, "#fff6e6"), B(3.3, 1.0, 1.7, 0, 0.4, 0, "#cdeee6", g="pane"), F("tri", 3.3, 0.8, 1.7, 0, 1.8, 0, "#cdeee6", n=1, e=[0, 0, 180])] + [B(0.06, 1.0, 0.06, -1.62 + i * 0.81, 0.4, 0.87, GD) for i in range(5)] + [B(3.4, 0.07, 0.08, 0, 1.38, 0.88, GD)] + [B(1.86, 0.06, 0.08, s * 0.84, 1.77, 0.88, GD, e=[0, 0, -s * 26]) for s in (-1, 1)] + [S(0.2, 0.22, 0.05, -1.2 + i * 0.8, 0.44, 0.88, ("#4fae5f", "#7ac14a")[i % 2], n=7) for i in range(4)] + [S(0.06, 0.06, 0.03, -1.12 + i * 0.8, 0.66, 0.93, "#e2402f", n=6) for i in range(4)]
    props.append(prop(q, at=(X, HH + 0.15, Z - 1.3), block=False, shadow=False))
    # crates outside, on both sides of the door; a stand of flowers; a cart left by someone
    for x, w, k in ((-2.15, 2.4, 0), (2.4, 2.1, 3)):
        c = [B(w, 0.34, 0.5, 0, 0, 0.1, "#b97a44"), B(w, 0.62, 0.4, 0, 0, -0.22, "#b97a44")] + [a for j, (y, z) in enumerate(((0.36, 0.12), (0.64, -0.2))) for i in range(3) for a in crate(-w / 3 + i * w / 3, y, z, w / 3 - 0.06, k + i + j * 2)]
        props.append(prop(c, at=(X + x, Z + 1.0), block=[w, 0.8]))
    taps.append({"id": "grocery", "label": "Grocery store", "icon": "m-grocery", "at": [X + DX, 0, Z + 0.15], "box": [1.4, 2.6, 0.35], "stand": [X + DX, -1.1], "act": "go:grocery"})
    props.append(prop(use="tree-round", many=[[-47.2, 2.15, 110, 1.0]])); props.append(prop(use="lamp-post", many=[[-37.6, 2.3, 0]], col=["#35285c"])); props.append(prop(use="planter-box", many=[[-41.9, 2.25]], col=["#ff8fb8", "#fff4f8", "#ffd95e"]))
    lamps += [{"at": [X + DX, 2.3, -0.9], "col": "#ffd09a", "r": 4.4}, {"at": [-37.6, 2.6, 1.8], "r": 3.4}]
    # two quiet towers behind, so the sky is not empty there
    for x, w, h, c in ((-48.5, 4.8, 9.2, "#b9a3ea"), (-55, 5.0, 10.4, "#f5cf9a")):
        props.append(prop([B(w, h, 3.6, 0, 0, 0, c), B(w + 0.2, 0.3, 3.8, 0, h - 0.1, 0, "roof")] + [B(w * 0.84, 0.5, 0.06, 0, 2.6 + j * 1.15, 1.82, ("#ffdf9a", "#5b4a8f", "#ffc98a")[j % 3], g="pane") for j in range(int((h - 3) / 1.15))], at=(x, -10.5), block=False, shadow=False))
    place["arrive"]["grocery"] = {"at": [X + DX, -0.95]}
    place["area"][0] = -45.6


# ---------------------------------------------------------------- the market hall on Garden Lane: brick, a great arched window, stalls outside
def add_lane(place):
    props, taps, lamps = place["props"], place["taps"], place["lamps"]
    X, Z, W, HH = 57.3, -4.7, 10.6, 4.3; BR, ST, GN = "#c9785c", "#fbe9d0", "#2f7f62"
    p = [B(W, HH, 3.0, 0, 0, -1.5, BR, g="brick"), B(W + 0.12, 0.45, 0.16, 0, 0, 0.04, "#8a4a3a")] + [B(0.62, HH + 0.1, 0.3, s * x, 0, 0.06, "#b5654c", g="brick") for s in (-1, 1) for x in (W / 2 - 0.25, 2.35)] + [B(0.74, 0.16, 0.44, s * x, HH + 0.05, 0.08, ST) for s in (-1, 1) for x in (W / 2 - 0.25, 2.35)]
    # low roofs left and right, a high gable in the middle with a fan of glass
    p += [B(2.75, 0.2, 0.5, s * 3.72, HH - 0.08, 0.12, ST) for s in (-1, 1)] + [B(2.9, 0.2, 3.4, s * 3.8, HH + 0.55, -1.35, "#7a6a80", e=[24, 0, 0]) for s in (-1, 1)]
    p += [B(5.0, 1.0, 3.0, 0, HH, -1.5, BR, g="brick"), F("tri", 5.0, 1.9, 3.0, 0, HH + 1.95, -1.48, BR, n=1, e=[0, 0, 180])] + [B(3.35, 0.2, 3.5, s * 1.35, HH + 1.86, -1.4, "#7a6a80", e=[0, 0, -s * 37.2]) for s in (-1, 1)] + [B(3.3, 0.16, 0.14, s * 1.33, HH + 1.74, 0.36, ST, e=[0, 0, -s * 37.2]) for s in (-1, 1)]
    p += [F("half", 4.0, 4.0, 0.14, 0, 3.0, 0.06, ST, n=16), F("half", 3.6, 3.6, 0.14, 0, 3.02, 0.1, NIGHTP, g="pane", n=16)] + [B(0.07, 1.15, 0.05, math.sin(a) * 1.2, 3.02 + math.cos(a) * 1.2 - 0.575, 0.2, GN, e=[0, 0, -math.degrees(a)]) for a in (-1.05, -0.52, 0, 0.52, 1.05)] + [F("half", 1.3, 1.3, 0.06, 0, 3.02, 0.2, GN, n=12), F("half", 1.1, 1.1, 0.07, 0, 3.02, 0.21, NIGHTP, g="pane", n=12), B(4.1, 0.16, 0.34, 0, 2.9, 0.14, ST)]
    # the way in: green double doors standing open to a warm hall
    p += [B(3.1, 2.86, 0.12, 0, 0.04, 0.06, GN), B(2.2, 2.6, 0.08, 0, 0.06, 0.1, "#ffd59a", g="glow"), B(2.9, 0.08, 0.6, 0, 0, 0.36, ST), H(1.7, 0, 0.03, 1.4, "#ffb866", b=1.1, flat=True)]
    for s in (-1, 1): p += [B(0.09, 2.5, 0.8, s * 1.2, 0.08, 0.52, GN), B(0.1, 1.2, 0.56, s * 1.2, 1.1, 0.52, NIGHTP, g="pane"), B(0.12, 0.05, 0.6, s * 1.2, 1.7, 0.52, GN), C(0.02, 0.34, s * 1.13, 1.0, 0.82, GOLD, n=6), B(0.3, 2.6, 0.06, s * 0.93, 0.06, 0.16, GN), B(0.2, 1.1, 0.05, s * 0.93, 1.2, 0.19, NIGHTP, g="pane")]
    p += [S(0.17, 0.17, 0.05, -0.48 + i * 0.32, 1.05, 0.15, VEG[i][0], n=9) for i in range(4)] + [B(1.4, 0.07, 0.06, 0, 1.0, 0.16, "#b97a44"), B(1.4, 0.07, 0.06, 0, 0.55, 0.16, "#b97a44")] + [S(0.15, 0.15, 0.05, -0.48 + i * 0.32, 0.6, 0.15, VEG[(i + 3) % 6][0], n=9) for i in range(4)]
    # a clock in the gable, side windows
    p += [C(0.46, 0.14, 0, 5.72, 0.1, GN, n=22, e=[90, 0, 0]), C(0.39, 0.16, 0, 5.71, 0.12, "#fff4d8", n=22, e=[90, 0, 0], g="glow"), B(0.04, 0.26, 0.02, 0, 5.8, 0.29, "#5b4a52"), B(0.04, 0.2, 0.02, 0.07, 5.76, 0.29, "#5b4a52", e=[0, 0, -65])]
    for s in (-1, 1):
        x = s * 3.72; a, b = (("#d9503f", CREAM), ("#e0a83a", CREAM))[s > 0]
        p += [B(2.3, 1.55, 0.1, x, 1.15, 0.05, GN), B(2.1, 1.38, 0.1, x, 1.22, 0.08, NIGHTP, g="pane"), B(0.06, 1.38, 0.05, x - 0.35, 1.22, 0.14, GN), B(0.06, 1.38, 0.05, x + 0.35, 1.22, 0.14, GN)] + cloth(x, 3.05, 2.7, a, b, 1.35)
        p += [B(0.06, 2.4, 0.06, x + t * 1.28, 0, 1.38, "#8a5a3c") for t in (-1, 1)]
    props.append(prop(p, at=(X, Z), block=[W, 1.0], shadow=False))
    # a stall under each cloth: crates of vegetables on the left, flowers and bread on the right
    c = [B(2.3, 0.4, 0.52, 0, 0, 0.12, "#b97a44"), B(2.3, 0.7, 0.42, 0, 0, -0.24, "#b97a44")] + [a for j, (y, z) in enumerate(((0.42, 0.14), (0.72, -0.22))) for i in range(3) for a in crate(-0.77 + i * 0.77, y, z, 0.7, i + j * 3)]
    props.append(prop(c, at=(X - 3.72, Z + 1.05), block=[2.4, 0.9]))
    c = [B(2.3, 0.72, 0.6, 0, 0, 0, "#b97a44"), B(2.36, 0.05, 0.68, 0, 0.72, 0, "#e6bd88")] + [q for i in range(3) for q in (C(0.13, 0.05, -0.85 + i * 0.32, 0.77, 0.05, "#e6bd88", n=9), S(0.14, 0.09, 0.12, -0.85 + i * 0.32, 0.8, 0.05, ("#d9964e", "#c67f3c", "#e8b46a")[i], n=8))] + [q for i in range(3) for x in (0.2 + i * 0.36,) for q in (C(0.11, 0.24, x, 0.77, 0, ("#cfe6ee", "#9fd3c0", "#ffd98a")[i], top=0.14, n=9), S(0.19, 0.1, 0.15, x, 0.98, 0, "leaf", n=7), S(0.08, 0.07, 0.07, x - 0.09, 1.08, 0.06, ("#ff8fae", "#ffd15f", "#c79bf2")[i], n=6), S(0.08, 0.07, 0.07, x + 0.08, 1.1, 0.04, ("#ffffff", "#ff7f5c", "#ff8fae")[i], n=6), S(0.08, 0.07, 0.07, x, 1.16, 0, ("#ff8fae", "#ffd15f", "#c79bf2")[i], n=6))]
    props.append(prop(c, at=(X + 3.72, Z + 1.05), block=[2.4, 0.8]))
    # lanterns on a line across the front, and a round sign on a post by the path
    pts = sag(-W / 2 + 0.2, 3.5, 1.6, W / 2 - 0.2, 3.5, 1.6, 0.5, 10); LC = ("#ff7a4a", "#ffd15f", "#e8568a", "#58c0a0")
    props.append(prop([T(0.012, pts, "#5b3a2a", n=2)] + [q for i, u in enumerate(pts[1:-1]) for q in (S(0.17, 0.14, 0.17, u[0], u[1] - 0.32, u[2], LC[i % 4], n=9, g="glow"), C(0.06, 0.03, u[0], u[1] - 0.06, u[2], "#6b3a2a", n=6))] + [C(0.05, 3.55, s * (W / 2 - 0.2), 0, 1.6, "#8a5a3c", n=7) for s in (-1, 1)] + [C(0.14, 0.12, s * (W / 2 - 0.2), 0, 1.6, "#5b4a52", n=9) for s in (-1, 1)], at=(X, Z), block=False, shadow=False))
    props.append(prop([C(0.045, 1.7, 0, 0, 0, "#8a5a3c", n=7), C(0.13, 0.1, 0, 0, 0, "#5b4a52", n=9), C(0.46, 0.08, 0, 2.06, 0, GN, n=22, e=[90, 0, 0]), C(0.4, 0.1, 0, 2.05, 0.005, "#ffe9b8", n=22, e=[90, 0, 0], g="glow")] + move(apple(0.56), 0, 2.12, 0.08), at=(X - 2.35, -1.15), block=[0.3, 0.3]))
    taps.append({"id": "market", "label": "Food market", "icon": "m-market", "at": [X, 0, Z + 0.35], "box": [2.6, 2.9, 0.7], "stand": [X, Z + 1.75], "act": "go:market"})
    place["ground"] += [{"r": [X - 1.5, Z, X + 1.5, -0.8], "c": "#d9a08c", "c2": "#c58a78", "pat": "herringbone"}, {"r": [X - 5.4, Z, X - 1.5, -2.5], "c": "#e0c9b4"}, {"r": [X + 1.5, Z, X + 5.4, -2.5], "c": "#e0c9b4"}]
    lamps += [{"at": [X, 2.6, Z + 1.7], "col": "#ffc890", "r": 5.0}, {"at": [X - 4, 2.4, Z + 1.8], "col": "#ffb8a0", "r": 3.6}, {"at": [X + 4, 2.4, Z + 1.8], "col": "#ffd9a0", "r": 3.6}]
    place["arrive"]["market"] = {"at": [X, Z + 2.0]}
    place["area"][2] = 64.0
