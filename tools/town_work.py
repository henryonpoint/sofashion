"""Inside the fashion tower: lobby (with the glass elevator and the floors above it), studio, and her three workplaces. Written by tools/town.py."""
import math, random
from townkit import *
from town_tower import sparkle

_prop = prop

INK, HOT, CREAM = "#3b2350", "#ff5a92", "#fff4ea"
rr = random.Random(3)


# ---------- pieces used on several floors ----------
def lift_front(num):
    """Elevator doors on a back wall. Groups l and r slide; num is how many dots of the dial are lit."""
    p = [B(2.1, 2.95, 0.4, 0, 0, 0.0, INK, r=0.04), B(1.5, 2.3, 0.05, 0, 0, 0.19, "#ffe9c4"), B(1.2, 1.1, 0.03, 0, 0.75, 0.215, "#dff3ff", r=0.02), B(1.3, 0.05, 0.08, 0, 0.62, 0.23, "gold")]
    p += [B(0.14, 2.45, 0.22, s * 0.86, 0, 0.24, "gold", r=0.02) for s in (-1, 1)] + [B(1.86, 0.16, 0.24, 0, 2.36, 0.24, "gold", r=0.02), B(1.7, 0.02, 0.7, 0, 0, 0.5, HOT)]
    p += [S(0.065, 0.065, 0.03, -0.5 + i * 0.25, 2.62, 0.21, HOT if i == num else "#ffe9c4", n=10, **({"g": "glow"} if i == num else {})) for i in range(5)]
    for s, g in ((-1, "l"), (1, "r")):
        p += [B(0.77, 2.34, 0.05, s * 0.387, 0.02, 0.29, "#ffb3cd", r=0.01, g=g), B(0.6, 2.1, 0.02, s * 0.387, 0.13, 0.315, "#ff9dbd", r=0, g=g), B(0.04, 0.5, 0.05, s * 0.08, 0.95, 0.33, "gold", r=0, g=g)]
        p += [F("tri", 0.11, 0.24, 0.04, s * 0.387 + dx * 0.12, 1.55 + dy * 0.12, 0.33, "#fff4f8", n=1, e=[0, 0, a], g=g) for a, dx, dy in ((0, 0, -1), (90, 1, 0), (180, 0, 1), (-90, -1, 0))]
    p += [B(0.16, 0.34, 0.06, 1.22, 1.0, 0.02, "gold", r=0.02), S(0.045, 0.045, 0.03, 1.22, 1.13, 0.06, "#7dffb8", n=8, g="glow")]
    return p


def chair(a=HOT, b="#ffb3cd", k=1.0):
    legs = [part("box", [0.05, 0.05, 0.3], [math.sin(t) * 0.14, 0.06, math.cos(t) * 0.14], INK, r=0, e=[0, math.degrees(t), 0]) for t in (i * math.tau / 5 for i in range(5))]
    return [C(0.035, 0.36, 0, 0.08, 0, "metal", n=8), B(0.5, 0.11, 0.48, 0, 0.37, 0, a, r=0.05), B(0.46, 0.58 * k, 0.1, 0, 0.56, -0.24, a, r=0.05, e=[-8, 0, 0]), B(0.34, 0.4 * k, 0.05, 0, 0.64, -0.185, b, r=0.02, e=[-8, 0, 0]), B(0.07, 0.24, 0.07, 0, 0.36, -0.25, INK)] + [q for s in (-1, 1) for q in (B(0.06, 0.05, 0.3, s * 0.27, 0.62, 0, INK, r=0.02), B(0.04, 0.22, 0.04, s * 0.27, 0.42, 0.02, INK))] + legs


def computer(c="#fff4f8", s="#8fd3ff"):
    return [C(0.12, 0.02, 0, 0, 0, c, n=14), B(0.05, 0.16, 0.05, 0, 0, -0.02, c), B(0.62, 0.4, 0.05, 0, 0.12, 0, c, r=0.02), B(0.56, 0.33, 0.02, 0, 0.16, 0.022, s, g="glow"), B(0.2, 0.24, 0.01, -0.12, 0.2, 0.036, HOT, g="glow"), B(0.18, 0.05, 0.01, 0.12, 0.37, 0.036, "#fff4f8", g="glow"), B(0.18, 0.03, 0.01, 0.12, 0.3, 0.036, "#fff4f8", g="glow"), B(0.18, 0.03, 0.01, 0.12, 0.24, 0.036, "#ffd95e", g="glow"),
            B(0.4, 0.02, 0.14, 0, 0, 0.24, c, r=0.005), B(0.36, 0.012, 0.1, 0, 0.016, 0.24, "#ffb3cd", r=0), S(0.035, 0.02, 0.05, 0.28, 0, 0.24, HOT, n=8)]


def mug(x, z, c, y=0.0): return [C(0.045, 0.1, x, y, z, c, n=10), O(0.03, 0.01, x + 0.05, y + 0.05, z, c, n=8), C(0.038, 0.005, x, y + 0.098, z, "#8a5240", n=10)]


def pencils(x, z, c="gold", y=0.0): return [C(0.05, 0.12, x, y, z, c, n=10)] + [C(0.01, 0.2, x + dx, y + 0.03, z + dz, q, n=4, e=[0, 0, -dx * 300]) for dx, dz, q in ((-0.02, 0, HOT), (0.02, 0.01, "#5a9bf0"), (0, -0.02, "#4fb879"))]


def paper(x, z, n=5, y=0.0, w=0.3, d=0.22):
    return [B(w, 0.018, d, x, y + i * 0.018, z, ("white", "#ffe3ee", "white", "#dff3ff", "#fff6d8")[i % 5], e=[0, rr.uniform(-9, 9), 0]) for i in range(n)]


def books(x, y, z, cols, h=0.26, d=0.18, w=0.05):
    out = []
    for i, c in enumerate(cols):
        out.append(B(w, h - 0.03 * ((i * 7) % 3), d, x + i * (w + 0.004), y, z, c))
    return out


def plant(k, pot, pot2):
    """The plant that lives on applause: `up` is how it stands when it is proud, `down` when nobody claps."""
    n = 5 + k
    p = [C(0.2 + 0.03 * k, 0.34 + 0.04 * k, 0, 0, 0, pot, top=0.26 + 0.03 * k, n=14), C(0.27 + 0.03 * k, 0.07, 0, 0.3 + 0.04 * k, 0, pot2, n=14), C(0.22, 0.03, 0, 0.35 + 0.04 * k, 0, "soil", n=10)]
    top = 0.36 + 0.04 * k
    # a little face on the pot
    p += [S(0.024, 0.032, 0.012, s * 0.075, 0.17, 0.225 + 0.03 * k, INK, n=8) for s in (-1, 1)] + [T(0.01, [[-0.035, 0.145, 0.232 + 0.03 * k], [0, 0.125, 0.236 + 0.03 * k], [0.035, 0.145, 0.232 + 0.03 * k]], INK, n=3), S(0.028, 0.016, 0.01, 0.12, 0.13, 0.214 + 0.03 * k, "blush", n=6, mir="x")]
    for i in range(n):
        a = i / n * math.tau + 0.4
        h = (0.55 + 0.17 * (i % 3)) * (0.75 + 0.33 * k)
        r = (0.2 + 0.09 * (i % 2)) * (0.8 + 0.3 * k)
        x, z = math.sin(a), math.cos(a) * 0.7
        c = ("leaf", "leafd", "#6fce86")[i % 3]
        p += [T(0.016, [[x * 0.04, top, z * 0.04], [x * r * 0.6, top + h * 0.6, z * r * 0.6], [x * r, top + h, z * r]], "leafd", n=2, g="up"), F("leaf", 0.24 + 0.05 * k, 0.42 + 0.07 * k, 0.03, x * r * 1.15, top + h + 0.1, z * r * 1.15, c, n=4, e=[z * 30, 0, -x * 34], g="up")]
        p += [T(0.016, [[x * 0.04, top, z * 0.04], [x * r * 0.9, top + h * 0.42, z * r * 0.9], [x * r * 1.7, top + h * 0.2, z * r * 1.7]], "#8a9a52", n=2, g="down"), F("leaf", 0.2 + 0.05 * k, 0.4 + 0.07 * k, 0.03, x * r * 1.95, top + h * 0.02, z * r * 1.95, ("#a9b05a", "#8fa050")[i % 2], n=4, e=[0, 0, 180 - x * 24], g="down")]
    p += [q for s, dx, dy in ((1, 0.0, 0.0), (0.8, -0.17, -0.12), (0.8, 0.19, -0.18)) for q in (F("flower", 0.22 * s, 0.22 * s, 0.03, dx * (1 + 0.3 * k), top + 0.75 * (0.75 + 0.33 * k) + dy, 0.16 + 0.06 * k, HOT if s == 1 else "#ffd95e", n=2, g="bloom"), S(0.04 * s, 0.04 * s, 0.03, dx * (1 + 0.3 * k), top + 0.75 * (0.75 + 0.33 * k) + dy - 0.04 * s, 0.18 + 0.06 * k, "#ffd95e" if s == 1 else HOT, n=7, g="bloom"))]
    return p


def frame(c="gold"):
    """An empty gold frame for one of her covers, 1 m high inside, middle at 0,0,0. The picture is added by src/world/covers.ts."""
    return [B(0.86, 1.1, 0.05, 0, -0.55, 0, c, r=0.02), B(0.76, 1.0, 0.02, 0, -0.5, 0.025, INK)]


def snack():
    p = [B(1.0, 1.95, 0.7, 0, 0, 0, "#ff5a6a", r=0.06), B(0.66, 1.3, 0.04, -0.1, 0.5, 0.34, "#4a2d4f", r=0.02), B(0.94, 0.2, 0.02, 0, 1.74, 0.345, "#ffd95e"), B(0.6, 0.26, 0.04, -0.1, 0.14, 0.34, INK, r=0.02), B(0.54, 0.05, 0.05, -0.1, 0.36, 0.345, "metal")]
    cols = (HOT, "#ffd95e", "#7fd6c8", "#cdb1ff", "#ff9d4d", "#8fd3ff")
    for j in range(4):
        y = 0.56 + j * 0.31
        p.append(B(0.6, 0.02, 0.05, -0.1, y - 0.01, 0.355, "metal"))
        for i in range(4):
            x = -0.31 + i * 0.14
            c = cols[(i + j * 2) % 6]
            p += [C(0.045, 0.18, x, y, 0.365, c, n=8)] if j == 0 else [B(0.1, 0.17, 0.05, x, y, 0.365, c, r=0.015), S(0.028, 0.028, 0.01, x, y + 0.05, 0.392, "#fff4f8", n=6)] if j < 3 else [O(0.04, 0.02, x, y + 0.07, 0.37, c, n=10)]
    p += [F("heart", 0.13, 0.12, 0.03, 0.0, 1.84, 0.36, HOT), B(0.16, 0.3, 0.03, 0.36, 1.0, 0.35, INK, r=0.01)] + [S(0.022, 0.022, 0.02, 0.32 + i % 2 * 0.08, 1.05 + i // 2 * 0.08, 0.36, cols[i], n=6, g="glow") for i in range(6)] + [B(0.08, 0.1, 0.04, 0.36, 0.8, 0.35, "gold")]
    return p


def copier():
    p = [B(0.95, 0.9, 0.62, 0, 0, 0, "#f4eefb", r=0.04), B(0.99, 0.1, 0.66, 0, 0.86, 0, "#b9a3ea", r=0.03), B(0.8, 0.02, 0.5, 0, 0.95, 0, "#8fd3ff"), B(0.76, 0.012, 0.05, 0, 0.965, 0, "#d8ffe9", g="glow"), B(0.7, 0.13, 0.03, 0, 0.55, 0.31, "#d9ccf2", r=0.01), B(0.7, 0.13, 0.03, 0, 0.36, 0.31, "#d9ccf2", r=0.01), B(0.16, 0.03, 0.02, 0, 0.62, 0.33, "#9a72e8", rep=[2, 0, -0.19, 0]),
         B(0.3, 0.1, 0.16, 0.3, 0.95, 0.24, "#9a72e8", r=0.02), S(0.025, 0.02, 0.02, 0.25, 1.05, 0.28, "#7dffb8", n=7, g="glow"), S(0.025, 0.02, 0.02, 0.35, 1.05, 0.28, HOT, n=7, g="glow"), B(0.34, 0.03, 0.42, -0.62, 0.62, 0, "#b9a3ea", r=0.01, e=[0, 0, -8]), B(0.95, 0.06, 0.6, 0, 0.98, -0.3, "#cdb1ff", r=0.02, e=[-62, 0, 0], g="lid")]
    p += [B(0.28, 0.01, 0.36, -0.62, 0.66 + i * 0.012, 0, "white" if i % 2 else "#e9e6f2", e=[0, i * 5 - 8, -8]) for i in range(5)]
    # the sandwich on the glass
    p += move([B(0.24, 0.035, 0.2, 0, 0, 0, "#e8a860", r=0.015), B(0.27, 0.015, 0.23, 0, 0.034, 0, "#4fb879"), B(0.24, 0.025, 0.2, 0, 0.045, 0, "#ff7f6e"), B(0.25, 0.012, 0.21, 0, 0.068, 0, "#ffd95e"), B(0.24, 0.045, 0.2, 0, 0.078, 0, "#e8a860", r=0.02), C(0.006, 0.1, 0, 0.11, 0, "wood", n=4), S(0.02, 0.02, 0.02, 0, 0.2, 0, "#4fb879", n=6)], -0.12, 0.97, 0.03, ry=20)
    return p


def city(w, h, seed=5, y=0.0, z=0.0, far=True):
    """A flat little skyline to see through a window, w wide."""
    q = random.Random(seed)
    p = []
    for row, cols, k in ((0, ("#b9a3ea", "#a9b8f0", "#d8a9e8"), 0.95), (1, ("#f0a9b0", "#8fc7d8", "#f5cf9a", "#a893e0"), 0.68)):
        x = -w / 2
        while x < w / 2 - 0.05:
            bw = min(q.uniform(0.22, 0.42), w / 2 - x)
            bh = h * k * q.uniform(0.5, 1.0)
            c = cols[q.randrange(len(cols))]
            p.append(B(bw, bh, 0.02, x + bw / 2, y, z + row * 0.025, c))
            n = max(1, int(bw / 0.11))
            for j in range(int((bh - 0.1) / 0.16)):
                for i in range(n):
                    if q.random() > 0.35:
                        p.append(B(0.05, 0.08, 0.012, x + (i + 0.5) * bw / n, y + 0.07 + j * 0.16, z + row * 0.025 + 0.012, "#ffe2a0", g="pane"))
            if q.random() > 0.6:
                p += [part("cone", [bw * 0.5, 0.2], [x + bw / 2, y + bh, z + row * 0.025], c, n=4, sc=[1, 1, 0.1])]
            x += bw + 0.01
    return p


def window(w, h, trim="white", seed=5, bars=3):
    """A big window with the city behind it, bottom middle at 0,0,0 on the wall."""
    p = [B(w + 0.24, h + 0.24, 0.05, 0, -0.12, 0, trim, r=0.01), B(w, h, 0.02, 0, 0, 0.03, "#cfe4ff", g="pane")] + city(w - 0.02, h * 0.78, seed, 0, 0.05) + [B(0.06, h, 0.05, -w / 2 + w * i / bars, 0, 0.1, trim) for i in range(1, bars)] + [B(w, 0.05, 0.05, 0, h * 0.72, 0.1, trim)]
    for s in (-1, 1):
        p.append(B(0.12, h + 0.24, 0.12, s * (w / 2 + 0.06), -0.12, 0.06, trim))
    return p + [B(w + 0.24, 0.12, 0.14, 0, h, 0.06, trim), B(w + 0.4, 0.08, 0.26, 0, -0.16, 0.1, trim, r=0.02)]


def below(w, d, c="#fff1e4", c2="gold"):
    """The outside of the tower under this floor, so the room is never floating."""
    p = [B(w + 0.32, 7, 0.2, 0, -7.2, d / 2 - 0.02, c), B(w + 0.5, 0.16, 0.4, 0, -0.42, d / 2, c2)]
    n = int(w / 1.05)
    for j in range(4):
        for i in range(n):
            p.append(B(0.78, 1.0, 0.04, (i + 0.5) / n * w - w / 2, -1.75 - j * 1.5, d / 2 + 0.09, ("#ffdf9a", "#ffe9b8", "#ffc98a", "#ffd3a8")[(i * 3 + j * 5) % 4], g="pane"))
    return prop(p + [B(0.12, 6.6, 0.12, -w / 2 + w * i / n, -7.1, d / 2 + 0.12, c2) for i in range(n + 1)], at=(0, 0), block=False, shadow=False)


def pendant(x, z, y, h, c, r=0.24):
    return [C(0.012, h - y, x, y + 0.2, z, INK, n=4), D(r, 0.24, r, x, y, z, c, n=14), S(0.09, 0.09, 0.09, x, y - 0.12, z, "warm", n=10, g="glow"), H(0.75, x, y - 0.05, z + 0.1)]


def fig(place, out, props, taps, lamps, ground=None):
    """Put it together. `out` is where the elevator doors are."""
    if out:
        x, z, n = out
        props.append(prop(lift_front(n), at=(x, z), id="lift", block=[2.1, 0.5], shadow=False))
        taps.append({"id": "lift", "label": "Elevator", "icon": "k-lift", "at": [x, 0, z + 0.2], "box": [1.8, 2.5, 0.3], "stand": [x, z + 0.75], "act": "lift"})
        place["arrive"] = {"start": {"at": [x, z + 0.9]}, "lift": {"at": [x, z + 0.75]}}
    if ground:
        place["ground"] = ground
    place.update({"props": props, "taps": taps, "lamps": lamps})
    return place


# ---------- lobby, with the floors above it ----------
FLOOR_Y = [0, 4.5, 7.7, 10.9, 14.1, 17.3]


def lobby():
    W, DP, HT = 8.4, 5.4, 4.2
    props, taps = [], []
    P = lambda parts, at=(0, 0), **k: props.append(prop(parts, at=at, **{"block": False, "shadow": False, **k}))
    # walls of the lobby: tall panels, gold trims, a window each side of the shaft
    wall = [B(0.07, 3.9, 0.06, x, 0.1, -2.66, "gold") for x in (-3.9, -1.25, 1.25, 3.9)] + [B(W, 0.14, 0.1, 0, 3.9, -2.64, "gold"), B(W, 0.5, 0.06, 0, 0.0, -2.66, "#e8a0bd")]
    for s in (-1, 1):
        wall += [B(2.2, 3.0, 0.03, s * 2.58, 0.68, -2.67, "#ffd9e4", r=0)] + [B(2.3, 0.04, 0.05, s * 2.58, y, -2.66, "gold") for y in (0.66, 3.68)]
    wall += move(sparkle(1.7, HOT, "neon"), -2.58, 2.75, -2.55) + [H(1.5, -2.58, 2.75, -2.5, "#ff7fa8")]
    # a mobile of paper dresses and planes on the right wall side
    P(wall)
    # shaft: rails and glass all the way up
    top = FLOOR_Y[-1] + 3.6
    P([C(0.05, top, sx * 0.93, 0, z, "gold", n=6) for sx in (-1, 1) for z in (-2.62, -1.08)] + [B(1.95, 0.08, 0.06, 0, y - 0.04, -1.07, "gold") for y in FLOOR_Y[1:] + [top]] + [B(0.06, 0.08, 1.5, sx * 0.93, y - 0.04, -1.85, "gold") for sx in (-1, 1) for y in FLOOR_Y[1:]] + [B(1.8, top, 0.03, 0, 0, -2.68, "#c9a4e6")] + [B(1.7, 0.03, 0.03, 0, 0.6 + i * 0.6, -2.65, "#e3ccf7") for i in range(int(top / 0.6) - 1)] + [B(0.02, top - 2.4, 1.5, sx * 0.93, 2.4, -1.85, "#dff3ff", g="glass") for sx in (-1, 1)] + [B(1.9, 0.02, 1.6, 0, 0.0, -1.8, INK)])
    props.append(prop([B(0.1, 0.1, 1.5, 0, 0, 0, "gold")], many=[[-0.95, -1.85], [0.95, -1.85]], block=[0.12, 1.6], shadow=False))
    # the car
    car = [B(1.72, 0.1, 1.42, 0, -0.04, 0, "gold", r=0.02), B(1.6, 0.02, 1.3, 0, 0.055, 0, HOT), B(1.72, 0.14, 1.42, 0, 2.42, 0, "gold", r=0.03), B(1.3, 0.06, 1.0, 0, 2.37, 0, "warm", g="glow"), B(1.6, 0.9, 0.04, 0, 0.06, -0.68, "#ff8fb8"), B(1.6, 1.46, 0.03, 0, 0.96, -0.68, "#dff3ff", g="glass"), B(1.6, 0.05, 0.08, 0, 0.94, -0.64, "gold")]
    car += [C(0.045, 2.4, sx * 0.82, 0.04, z, "gold", n=8) for sx in (-1, 1) for z in (-0.67, 0.67)] + [B(0.03, 2.3, 1.26, sx * 0.83, 0.08, 0, "#dff3ff", g="glass") for sx in (-1, 1)] + [B(0.05, 0.05, 1.3, sx * 0.8, 0.94, 0, "gold") for sx in (-1, 1)]
    car += [C(0.16, 0.12, 0, 2.55, 0, INK, n=14), C(0.02, 0.5, 0, 2.6, 0, INK, n=5)] + move(sparkle(0.6, HOT), 0, 2.47, 0.74) + [H(1.3, 0, 2.2, 0.3, "#ffcf8a")]
    for s, g in ((-1, "l"), (1, "r")):
        car += [B(0.8, 0.07, 0.04, s * 0.4, y, 0.7, "gold", g=g) for y in (0.06, 2.3)] + [B(0.05, 2.3, 0.04, s * x, 0.06, 0.7, "gold", g=g) for x in (0.03, 0.77)] + [B(0.72, 0.16, 0.02, s * 0.4, 0.12, 0.7, "#ffb3cd", g=g), B(0.03, 0.34, 0.04, s * 0.08, 0.5, 0.73, HOT, g=g)]
    P(car, (0, 0, -1.85), id="car")
    taps.append({"id": "lift", "label": "Elevator", "icon": "k-lift", "at": [0, 0, -1.85], "box": [1.8, 2.5, 1.5], "stand": [0, -1.75], "face": 0, "act": "lift"})
    # front desk
    desk = [part("lathe", [20], [0, 0, 0], "#fff4ea", pts=[[0.0, 0], [0.98, 0], [1.02, 0.06], [1.0, 0.95], [0, 0.95]], sc=[1.15, 1, 0.52]), part("lathe", [20], [0, 0.95, 0], INK, pts=[[0, 0], [1.08, 0], [1.08, 0.07], [0, 0.07]], sc=[1.15, 1, 0.56]), part("lathe", [20], [0, 0.0, 0], "gold", pts=[[0, 0], [1.03, 0], [1.03, 0.1], [0, 0.1]], sc=[1.15, 1, 0.53])] + move(sparkle(0.75, HOT), 0, 0.52, 0.54)
    desk += move(computer("#fff4f8", "#cdb1ff"), 0.45, 1.02, -0.05, 0.8, ry=150) + [C(0.06, 0.05, -0.55, 1.02, 0.22, "gold", n=12), D(0.08, 0.07, 0.08, -0.55, 1.07, 0.22, "gold", n=12), S(0.018, 0.018, 0.018, -0.55, 1.14, 0.22, HOT, n=6), C(0.07, 0.2, -0.88, 1.02, -0.02, "#8fd3ff", top=0.09, n=10)] + [S(0.075, 0.07, 0.07, -0.88 + dx, 1.26 + dy, -0.02, c, n=8) for dx, dy, c in ((-0.09, 0, HOT), (0.08, 0.02, "#ffd95e"), (0, 0.1, "#ff9ec4"), (0.02, -0.03, "leaf"))]
    P(desk, (-2.85, -1.35), block=[2.3, 1.0], shadow=True)
    taps.append({"id": "bell", "label": "Front desk", "icon": "k-lobby", "at": [-2.85, 0, -1.35], "box": [2.3, 1.7, 1.0], "stand": [-2.6, -0.4], "act": "bell"})
    # a shoe big enough to sit in
    heel = [C(1.0, 0.16, 0, 0, 0, "#fff4ea", n=24, sc=[1, 1, 0.62]), C(1.04, 0.05, 0, 0.16, 0, "gold", n=24, sc=[1, 1, 0.62])]
    heel += [part("tube", [0.17], None, HOT, pts=[[0.86, 0.36, 0], [0.5, 0.34, 0], [0.1, 0.5, 0], [-0.3, 0.9, 0], [-0.62, 1.12, 0]], n=4, sc=[1, 1, 1.5]), S(0.32, 0.2, 0.3, 0.66, 0.22, 0, HOT, n=16), part("tube", [0.2], None, HOT, pts=[[-0.5, 1.0, 0], [-0.68, 1.15, 0], [-0.78, 1.36, 0]], n=4, sc=[1, 1, 1.3]), part("cyl", [0.05, 1.05, 0.13], [-0.72, 0.2, 0], "gold", n=10), B(0.5, 0.05, 0.4, 0.6, 0.2, 0, "gold", r=0.02), F("bow", 0.5, 0.36, 0.12, 0.62, 0.66, 0.14, "#ffd95e", e=[-25, 0, 0])]
    P(heel, (2.75, -1.25), ry=0, block=[2.0, 1.2], shadow=True)
    taps.append({"id": "shoe", "label": "Sit in the shoe", "icon": "k-heel", "at": [2.75, 0, -1.25], "box": [2.0, 1.6, 1.1], "stand": [2.6, -0.2], "act": "shoe"})
    # magazines on a low table, ferns, rug, street door
    P([C(0.42, 0.06, 0, 0.34, 0, "gold", n=18), C(0.05, 0.34, 0, 0, 0, "gold", n=8), C(0.26, 0.04, 0, 0, 0, "gold", n=16)] + [B(0.24, 0.02, 0.32, x, 0.4 + i * 0.02, z, c, e=[0, a, 0]) for i, (x, z, a, c) in enumerate(((-0.12, 0, 20, HOT), (0.12, 0.05, -14, "#7fd6c8"), (0.02, -0.04, 4, "#ffd95e")))], (3.35, 0.9), block=[0.8, 0.8], shadow=True)
    P([part("lathe", [30], [0, 0.006, 0], c, pts=[[0, 0], [q, 0], [q, y], [0, y]], sc=[1, 1, 0.66]) for q, y, c in ((1.75, 0.012, "gold"), (1.66, 0.016, "#ffc4d9"), (1.1, 0.02, "#fff4f8"))] + [F("tri", 0.3, 0.9, 0.01, dx * 0.42, 0.03, dz * 0.42 * 0.8, HOT, n=1, e=[90, 0, a]) for a, dx, dz in ((0, 0, -1), (180, 0, 1), (90, 1, 0), (-90, -1, 0))], (0, 0.9))
    props += [prop(use="pampas", many=[[-3.85, -2.3]]), prop(use="monstera", many=[[3.85, -2.2, 0, 1.25]], col=1)]
    door = [B(1.25, 2.45, 0.12, 0, 0, 0, "gold", r=0.02), B(1.06, 2.25, 0.06, 0, 0.05, 0.05, "#dff3ff", g="pane"), B(0.05, 2.25, 0.05, 0, 0.05, 0.09, "gold"), B(0.04, 0.5, 0.06, 0.09, 0.95, 0.12, HOT), B(0.04, 0.5, 0.06, -0.09, 0.95, 0.12, HOT), B(1.5, 0.02, 0.8, 0, 0.0, 0.5, INK)] + move(sparkle(0.5, HOT), 0, 2.7, 0.06)
    P(door, (-4.15, 1.0), ry=90)
    taps.append({"id": "out", "label": "Go outside", "icon": "street", "at": [-4.1, 0, 1.0], "box": [1.3, 2.4, 0.3], "ry": 90, "stand": [-3.4, 1.0], "act": "go:street.tower"})
    # her newest cover hangs over the shoe, older ones on the side wall
    props.append(prop(frame(), at=(2.62, 2.72, -2.6), id="cover0", sc=1.75, block=False, shadow=False))
    P(pendant(-2.7, 0.6, 3.0, 4.2, HOT, 0.3) + pendant(2.7, 0.6, 3.0, 4.2, HOT, 0.3))
    # floors above: shallow, so they never hide the lobby
    def storey(y, wall, trim, floor, things, h=2.9):
        p = [B(W, h, 0.08, 0, y, -2.72, wall), B(W + 0.32, 0.3, 1.45, 0, y - 0.3, -0.35, "white"), B(3.3, 0.3, 1.7, -2.6, y - 0.3, -1.85, "white"), B(3.3, 0.3, 1.7, 2.6, y - 0.3, -1.85, "white"), B(W, 0.02, 1.35, 0, y, -0.35, floor), B(3.2, 0.02, 1.7, -2.6, y, -1.85, floor), B(3.2, 0.02, 1.7, 2.6, y, -1.85, floor), B(W, 0.12, 0.03, 0, y, -2.67, trim), B(W + 0.36, 0.08, 0.06, 0, y - 0.08, 0.4, "gold")]
        p += [B(0.16, h + 0.02, 3.1, s * (W / 2 + 0.08), y, -1.15, trim) for s in (-1, 1)]
        P(p + [q for t, x, dy, z, k, ry in things for q in move(t, x, y + dy, z, k, ry=ry)])
    y1, y2, y3, y4, y5 = FLOOR_Y[1:]
    sheets = [B(0.2, 0.27, 0.01, rr.uniform(-1, 1), rr.uniform(0, 1.3), 0.01, "white", e=[0, 0, rr.uniform(-14, 14)]) for _ in range(9)]
    sheets += [q for s in list(sheets) for q in (S(0.06, 0.035, 0.006, s["p"][0], s["p"][1] + 0.13, 0.02, "#a7a5b8", n=7), B(0.12, 0.02, 0.006, s["p"][0], s["p"][1] + 0.1, 0.02, "#c9c7d6"))]
    storey(y1, "#c4ecdf", "#7fcdb8", "#fff0dc", [(copier(), -2.3, 0, -1.7, 1, 0), (sheets, -2.9, 1.0, -2.67, 1, 0), (snack(), 3.5, 0, -2.2, 1, 0), ([q for i in range(14) for q in (B(0.4, 0.03, 0.3, rr.uniform(-0.05, 0.05), i * 0.03, 0, ("white", "#e9e6f2")[i % 2], r=0, e=[0, rr.uniform(-12, 12), 0]),)], -3.7, 0, -1.0, 1, 0), (plant(0, "#ff9d4d", "#ffb978")[:8], 1.6, 0, -2.2, 1, 0)] + [([F("leaf", 0.26, 0.5, 0.03, math.sin(a) * 0.2, 0.62, 0.02, "leaf", n=4, e=[0, 0, -math.sin(a) * 50]) for a in (-1.3, -0.5, 0.5, 1.3)], 1.6, 0, -2.2, 1.2, 0)])
    forms = lambda c: [C(0.16, 0.03, 0, 0, 0, "gold", n=10), C(0.015, 0.6, 0, 0, 0, "gold", n=5), part("cone", [0.3, 0.8], [0, 0.45, 0], c, n=12), C(0.1, 0.34, 0, 1.05, 0, c, top=0.14, n=10), S(0.05, 0.05, 0.05, 0, 1.38, 0, "gold", n=7)]
    storey(y2, "#e4d4ff", "#b9a3ea", "#f0c491", [(forms("#ff8fb8"), -3.4, 0, -1.8, 1.1, 0), (forms("#7fd6c8"), -2.5, 0, -2.1, 1.1, 0), (forms("#ffd95e"), -1.6, 0, -1.7, 1.1, 0), ([B(1.5, 0.04, 0.04, 0, 1.5, 0, "gold"), C(0.03, 1.5, -0.72, 0, 0, "gold", n=6), C(0.03, 1.5, 0.72, 0, 0, "gold", n=6)] + [B(0.07, 0.75 - 0.1 * (i % 3), 0.34, -0.55 + i * 0.16, 0.7 + 0.1 * (i % 3), 0, c, r=0.02) for i, c in enumerate((HOT, "#fff4f8", "#ffd95e", "#7fd6c8", "#9a72e8", "#ff9d4d", "#8fd3ff", "#ffb3cd"))], 2.6, 0, -1.9, 1.1, 0)])
    storey(y3, "#ffe7ad", "#ffc94d", "#d99a62", [(window(1.7, 1.5, "white", 8, 2), -2.6, 0.9, -2.68, 1, 0), ([B(1.5, 0.06, 0.6, 0, 0.7, 0, "#fff4f8", r=0.02), B(0.06, 0.7, 0.55, -0.7, 0, 0, "#7fd6c8"), B(0.06, 0.7, 0.55, 0.7, 0, 0, "#7fd6c8")] + move(computer(), 0, 0.76, -0.05), 2.6, 0, -1.7, 1, 0), (chair(), 1.4, 0, -1.4, 1, -40)])
    storey(y4, "#ffcabd", "#ff8f7a", "#a86a45", [(window(2.2, 1.7, "white", 15, 3), 2.6, 0.75, -2.68, 1, 0), ([B(1.9, 0.32, 0.8, 0, 0.1, 0, "#7fd6c8", r=0.08), B(1.9, 0.6, 0.25, 0, 0.3, -0.32, "#7fd6c8", r=0.08), B(0.25, 0.5, 0.8, -0.9, 0.1, 0, "#5fc3b4", r=0.08), B(0.25, 0.5, 0.8, 0.9, 0.1, 0, "#5fc3b4", r=0.08), B(0.35, 0.3, 0.14, 0.4, 0.42, -0.1, "#ffd95e", r=0.05, e=[-14, 0, 12])], -2.6, 0, -1.8, 1, 0)] + [(frame(), x, 1.85, -2.66, 0.75, 0) for x in (-3.2, -2.4)])
    storey(y5, "#6d5bb8", "#3f2f7a", "#fff0dc", [(window(2.9, 2.1, "gold", 21, 3), -2.6, 0.4, -2.68, 1, 0), (window(2.9, 2.1, "gold", 33, 3), 2.6, 0.4, -2.68, 1, 0), (plant(2, HOT, "#ffb3cd")[:7], -3.6, 0, -1.6, 1, 0)], h=3.3)
    P([B(W + 0.6, 0.25, 3.6, 0, y5 + 3.35, -1.15, "gold")])
    return fig({"id": "lobby", "name": "Work", "icon": "k-tower", "kind": "room", "area": [-4.0, -2.6, 4.0, 2.5], "room": {"w": W, "d": DP, "h": HT, "wall": "#ffe6ee", "wall2": "#ffd9e4", "wallPat": "plain", "floor": "#fff4f0", "floor2": "#f3d3de", "floorPat": "check", "trim": "white"},
                "view": {"tall": 5.4, "y": 1.75, "pitch": 12, "portrait": {"wide": 3.7, "pitch": 15, "y": 2.5}}, "arrive": {"start": {"at": [-0.9, 1.1]}, "door": {"at": [-3.3, 1.0]}, "lift": {"at": [0, -1.7]}}},
               None, props, taps, [{"at": [-2.7, 2.6, 0.6], "r": 4, "col": "#ffb8c8"}, {"at": [2.7, 2.6, 0.6], "r": 4, "col": "#ffcf9a"}, {"at": [0, 2.0, -1.0], "r": 3, "always": True}],
               [{"r": [-16, 2.75, 16, 7], "c": "walk", "c2": "kerb", "pat": "tile"}, {"r": [-16, 7, 16, 12], "c": "road"}])


# ---------- the studio, where most work happens ----------
def lean(s, d, p, c, **k):
    """Like part, but it tilts around its lower end instead of its middle."""
    if "e" in k:
        x, y, z = (math.radians(i) for i in k["e"])
        h = d[1] / 2
        v = [-math.sin(z) * h, math.cos(z) * h, 0]
        v = [v[0], v[1] * math.cos(x), v[1] * math.sin(x)]
        v = [v[0] * math.cos(y) + v[2] * math.sin(y), v[1], -v[0] * math.sin(y) + v[2] * math.cos(y)]
        p = [(p or [0, 0, 0])[i] + v[i] - (h if i == 1 else 0) for i in range(3)]
    return part(s, d, p, c, **k)


def prop(parts=None, use=None, at=(0, 0), y=None, **k):
    """townkit's prop, plus a height and `at` with the turn as a third number."""
    if len(at) == 3 and y is not None:
        k["ry"], at = at[2], at[:2]
    return _prop(parts, use, (at[0], y, at[1]) if y is not None else at, **k)


def room(w, d, h, wall, wall2, pat, floor, floor2, fpat, trim="white"):
    return {"w": w, "d": d, "h": h, "wall": wall, "wall2": wall2, "wallPat": pat, "floor": floor, "floor2": floor2, "floorPat": fpat, "trim": trim}


PLAIN = {"block": False, "shadow": False}
BACKS = ("#ff9dc0", "#7fd6c8", "#ffd45e", "#cdb1ff", "#8fc9f7")


def table(w, d, h, top, leg):
    return [B(w, 0.06, d, 0, h - 0.06, 0, top, r=0.02)] + [B(0.06, h - 0.06, 0.06, sx * (w / 2 - 0.08), 0, sz * (d / 2 - 0.08), leg) for sx in (-1, 1) for sz in (-1, 1)]


def spot(c, turn):
    """A studio light on three legs, looking to one side."""
    p = [C(0.02, 1.75, 0, 0.1, 0, INK, n=6)] + [lean("cyl", [0.014, 0.5], [math.sin(a) * 0.14, 0.0, math.cos(a) * 0.14], INK, n=4, e=[-math.degrees(math.cos(a)) * 0.45, 0, math.degrees(math.sin(a)) * 0.45]) for a in (0.5, 2.6, 4.7)]
    return p + [B(0.5, 0.5, 0.14, 0, 1.68, 0.02, INK, r=0.04, e=[8, turn, 0]), B(0.44, 0.44, 0.03, math.sin(math.radians(turn)) * 0.09, 1.71, math.cos(math.radians(turn)) * 0.09 + 0.02, c, r=0.03, e=[8, turn, 0], g="glow")]


def studio():
    W, DP, HT = 10.6, 5.4, 3.7
    props, taps = [], []
    P = lambda parts, at=(0, 0), **k: props.append(prop(parts, at=at, **{**PLAIN, **k}))
    # sewing corner: dress form, table with machine, fabric rolls on the wall
    roll = [q for i, c in enumerate((HOT, "#ffd95e", "#7fd6c8", "#cdb1ff", "#ff9d4d", "#8fc9f7")) for q in (lean("cyl", [0.085, 1.1], [-0.55, 0.2 + i * 0.23, 0.12], c, n=12, e=[0, 0, -90]), lean("cyl", [0.03, 1.24], [-0.62, 0.255 + i * 0.23, 0.12], "wood", n=8, e=[0, 0, -90]))]
    P(roll + [B(0.06, 1.6, 0.2, s * 0.64, 0.12, 0.1, "white") for s in (-1, 1)], (-4.45, -2.66), y=1.45)
    sew = table(1.4, 0.62, 0.78, "#fff4ea", "gold") + [B(0.44, 0.05, 0.2, 0.1, 0.78, 0, "#ffb3cd", r=0.02), B(0.1, 0.3, 0.14, 0.27, 0.82, 0, "#ff5a92", r=0.03), B(0.42, 0.1, 0.13, 0.1, 1.05, 0, "#ff5a92", r=0.03), B(0.07, 0.13, 0.08, -0.08, 0.95, 0, "#ff5a92", r=0.01), C(0.008, 0.1, -0.08, 0.84, 0, "metal", n=4), lean("cyl", [0.075, 0.03], [0.33, 0.99, 0], "gold", n=14, e=[0, 0, -90]), C(0.025, 0.07, 0.16, 1.15, 0, "#ffd95e", n=8), B(0.5, 0.012, 0.36, -0.3, 0.78, 0.08, "#8fc9f7", e=[0, 12, 0]), S(0.07, 0.05, 0.07, -0.55, 0.8, -0.16, "#ff4f6a", n=10)] + [C(0.004, 0.06, -0.55 + dx, 0.84, -0.16 + dz, c, n=3) for dx, dz, c in ((0.02, 0, "white"), (-0.03, 0.02, "yellow"), (0, -0.03, HOT))]
    P(sew, (-4.4, -2.1), block=[1.5, 0.7], shadow=True)
    P([C(0.3, 0.05, 0, 0, 0, "gold", n=20), C(0.022, 0.75, 0, 0.05, 0, "gold", n=8), S(0.05, 0.05, 0.05, 0, 1.68, 0, "gold", n=8), C(0.045, 0.05, 0, 1.62, 0, "gold", n=8)], (-3.0, -1.35), id="form", block=[0.8, 0.8], shadow=True)
    taps.append({"id": "fabric", "label": "Design a fabric", "icon": "k-fabric", "at": [-3.0, 0, -1.35], "box": [1.1, 1.75, 0.9], "stand": [-3.55, -0.35], "act": "fabric"})
    # photo corner: a paper roll in five colours, two lights, camera
    x0 = 1.65
    for i, c in enumerate(BACKS):
        curve = [[1.3, 0.0], [-0.55, 0.0], [-0.8, 0.06], [-0.95, 0.24], [-1.0, 0.5], [-1.0, 2.75]]
        slab = []
        for (z0, y0), (z1, y1) in zip(curve, curve[1:]):
            n = math.hypot(z1 - z0, y1 - y0)
            slab.append(lean("box", [2.5, n + 0.01, 0.012], [0, y0 + 0.012, z0], c, r=0, e=[math.degrees(math.atan2(z1 - z0, y1 - y0)), 0, 0], g=f"b{i}"))
        props.append(prop(slab, at=(x0, -1.45), id=f"back{i}", **PLAIN))
    P([lean("cyl", [0.09, 2.7], [-1.35, 2.85, -1.0], "#fff4ea", n=12, e=[0, 0, -90]), C(0.03, 2.9, -1.4, 0, -1.0, INK, n=6), C(0.03, 2.9, 1.4, 0, -1.0, INK, n=6)], (x0, -1.45))
    props += [prop(spot("#fff3c9", 35), at=(x0 - 1.65, -0.75), id="lamp0", block=[0.4, 0.4]), prop(spot("#fff3c9", -35), at=(x0 + 1.65, -0.75), id="lamp1", block=[0.4, 0.4])]
    cam = [C(0.02, 1.0, 0, 0.1, 0, INK, n=6)] + [lean("cyl", [0.016, 1.0], [math.sin(a) * 0.32, 0.0, math.cos(a) * 0.32], INK, n=5, e=[-math.cos(a) * 18, 0, math.sin(a) * 18]) for a in (0.0, 2.1, 4.2)] + [B(0.3, 0.21, 0.16, 0, 1.08, 0, HOT, r=0.04), B(0.12, 0.06, 0.1, 0, 1.28, 0, INK, r=0.01), lean("cyl", [0.075, 0.13], [0, 1.18, -0.07], INK, n=14, e=[-90, 0, 0]), B(0.2, 0.13, 0.01, 0, 1.12, 0.082, "#bfe8ff", g="glow")]
    P(cam, (x0 + 1.0, 0.75), id="camera", block=[0.5, 0.5], shadow=True)
    taps.append({"id": "shoot", "label": "Photo shoot", "icon": "k-camera", "at": [x0, 0, -1.2], "box": [2.5, 2.2, 1.6], "stand": [x0 + 0.45, 0.85], "face": 180, "act": "shoot"})
    # closet: two rails so full they lean
    cols = (HOT, "#ffd95e", "#7fd6c8", "#cdb1ff", "#ff9d4d", "#8fc9f7", "#fff4f8", "#e2475e")
    rail = [C(0.025, 1.55, s * 0.8, 0.05, 0, "gold", n=6) for s in (-1, 1)] + [lean("cyl", [0.022, 1.66], [-0.83, 1.6, 0], "gold", n=6, e=[0, 0, -90])] + [B(0.05, 0.05, 0.5, s * 0.8, 0.03, 0, "gold") for s in (-1, 1)]
    for i in range(13):
        c = cols[(i * 3) % 8]
        h = 0.62 + 0.13 * ((i * 5) % 4)
        x = -0.7 + i * 0.117
        a = rr.uniform(-9, 9)
        rail += [T(0.006, [[x, 1.6, 0], [x, 1.53, 0]], "metal", n=2), B(0.075, h, 0.4, x, 1.52 - h, 0, c, r=0.03, e=[0, a, 0]), B(0.08, 0.05, 0.42, x, 1.52 - h * 0.75, 0, cols[(i * 3 + 2) % 8], e=[0, a, 0])]
    P(rail, (4.25, -1.9), block=[1.8, 0.7], shadow=True, id="rail")
    heap = [S(0.3, 0.15, 0.24, dx, 0.0, dz, c, n=12, e=[0, a, 0]) for dx, dz, c, a in ((-0.3, 0, "#ff9dc0", 10), (0.25, 0.06, "#7fd6c8", -20), (0, 0.2, "#ffd95e", 40))] + [S(0.24, 0.13, 0.2, dx, 0.17, dz, c, n=12) for dx, dz, c in ((-0.1, 0.02, "#cdb1ff"), (0.2, 0.0, HOT))] + [S(0.17, 0.12, 0.16, 0.02, 0.33, 0.02, "#8fc9f7", n=12), T(0.05, [[-0.35, 0.2, 0.2], [-0.5, 0.1, 0.32], [-0.62, 0.04, 0.3]], "#e2475e")]
    P(heap, (4.35, -0.75), block=[1.2, 0.6], shadow=True, id="heap")
    P([q for i, (c, y) in enumerate(((HOT, 0), ("#7fd6c8", 0.24), ("#ffd95e", 0.48))) for q in (B(0.6 - i * 0.07, 0.22, 0.4, 0, y, 0, c, r=0.02), B(0.62 - i * 0.07, 0.05, 0.42, 0, y + 0.18, 0, "white", r=0.01))], (4.3, -2.42), y=2.05)
    P([B(1.6, 0.05, 0.42, 0, 0, 0, "wood", r=0.01)], (4.3, -2.45), y=2.0)
    taps.append({"id": "closet", "label": "Tidy the closet", "icon": "k-hanger", "at": [4.3, 0, -1.4], "box": [1.8, 1.7, 1.6], "stand": [3.9, 0.0], "act": "closet"})
    # high city windows, rug, lamps
    P(window(1.5, 1.35, "white", 18, 2), (-2.95, -2.68), y=1.35)
    P(move(sparkle(1.0, HOT, "neon"), 0, 0, 0) + [H(0.9, 0, 0, 0.05, "#ff7fa8")], (4.3, -2.6), y=3.1)
    P(pendant(-3.7, -0.4, 2.75, 3.7, "#ffd95e", 0.28) + pendant(3.9, 0.0, 2.85, 3.7, "#7fd6c8", 0.28))
    P([part("lathe", [28], [0, 0.006, 0], c, pts=[[0, 0], [q, 0], [q, y], [0, y]], sc=[1, 1, 0.6]) for q, y, c in ((1.3, 0.012, HOT), (1.2, 0.016, "#ffe3ee"))], (-3.5, 0.5))
    props.append(below(W, DP))
    return fig({"id": "studio", "name": "Studio", "icon": "k-studio", "kind": "room", "area": [-5.1, -2.6, 5.1, 2.4], "room": room(W, DP, HT, "#efe4ff", "#e2d3fb", "stripe", "#f3cfa3", "#e9bd8c", "plank"),
                "view": {"tall": 5.0, "y": 1.5, "pitch": 13, "portrait": {"wide": 3.5, "pitch": 15, "y": 1.9}}}, (-1.15, -2.55, 1), props, taps,
               [{"at": [-3.7, 2.4, -0.2], "r": 4, "always": True}, {"at": [1.65, 2.2, 0.3], "r": 4, "col": "#fff0c8", "always": True}, {"at": [3.9, 2.4, 0.2], "r": 3.5}])


def desk(k, c, c2):
    """Her desk: it grows with her. The wall is behind it."""
    w = 1.55 + 0.25 * k
    p = [B(w, 0.07, 0.68, 0, 0.7, 0, "#fff4f8", r=0.02), B(0.07, 0.7, 0.6, -w / 2 + 0.05, 0, 0, c), B(0.42, 0.68, 0.58, w / 2 - 0.24, 0.02, 0, c, r=0.02)] + [B(0.36, 0.18, 0.02, w / 2 - 0.24, 0.07 + i * 0.21, 0.295, c2, r=0.01) for i in range(3)] + [B(0.1, 0.025, 0.02, w / 2 - 0.24, 0.17 + i * 0.21, 0.31, "gold") for i in range(3)]
    p += move(computer("#fff4f8", "#cdb1ff"), -0.12, 0.77, -0.12) + pencils(w / 2 - 0.16, -0.1, HOT, 0.77) + mug(-w / 2 + 0.2, 0.12, "#ffd95e", 0.77) + paper(w / 2 - 0.34, 0.16, 4, 0.77, 0.24, 0.3)
    return p


COPIES = [q for i, (x, y, a) in enumerate(((-0.35, 0, 8), (0.05, 0.12, -6), (0.42, -0.03, 11), (-0.15, -0.4, -9), (0.3, -0.42, 5))) for q in (B(0.32, 0.42, 0.01, x, y, i * 0.004, "white", e=[0, 0, a]), S(0.1, 0.05, 0.006, x, y + 0.24, 0.012 + i * 0.004, "#8f8ca3", n=9), B(0.21, 0.025, 0.006, x, y + 0.17, 0.012 + i * 0.004, "#b7b4c6", e=[0, 0, a]), B(0.19, 0.035, 0.006, x, y + 0.12, 0.012 + i * 0.004, "#8f8ca3", e=[0, 0, a]))]


def cubicle():
    W, DP, HT = 9.0, 5.0, 3.5
    props, taps = [], []
    P = lambda parts, at=(0, 0), **k: props.append(prop(parts, at=at, **{**PLAIN, **k}))
    x0 = -0.15
    P(desk(0, "#7fd6c8", "#a5e5da"), (x0, -1.85), block=[1.6, 0.8], shadow=True)
    # low padded walls with notes pinned on them
    P([B(0.09, 1.3, 1.5, s * 1.02, 0, 0, "#ffb978", r=0.03) for s in (-1, 1)] + [B(0.12, 0.05, 1.54, s * 1.02, 1.28, 0, "gold", r=0.01) for s in (-1, 1)], (x0, -1.75))
    props += [prop([B(0.09, 0.5, 1.5, 0, 0, 0, "#ffb978")], many=[[x0 - 1.02, -1.75], [x0 + 1.02, -1.75]], block=[0.1, 1.5], shadow=False)]
    P([B(2.0, 0.62, 0.04, 0, 0, 0, "#f2b77f", r=0.01)] + [q for i, (x, y, c, a) in enumerate(((-0.75, 0.3, "#ffd95e", 6), (-0.48, 0.12, "#ff9dc0", -8), (0.75, 0.28, "#8fc9f7", 7), (0.5, 0.1, "#b8ecd0", -5))) for q in (B(0.2, 0.2, 0.01, x, y, 0.025, c, e=[0, 0, a]), S(0.02, 0.02, 0.015, x, y + 0.18, 0.035, HOT, n=6))], (x0, -2.46), y=0.85)
    props.append(prop(frame(), at=(x0, -2.44), y=2.22, id="cover0", sc=1.05, **PLAIN))
    taps.append({"id": "cover", "label": "Design a cover", "icon": "k-cover", "at": [x0 + 0.1, 0, -1.9], "box": [1.6, 1.4, 0.8], "stand": [x0 + 0.45, -0.65], "act": "cover"})
    P(chair(HOT, "#ffb3cd"), (x0 - 0.45, -0.95), ry=200, id="chair", block=[0.5, 0.5], shadow=True)
    taps.append({"id": "chair", "label": "Spin", "icon": "k-chair", "at": [x0 - 0.45, 0, -0.95], "box": [0.6, 1.1, 0.6], "stand": [x0 - 0.45, -0.3], "act": "chair"})
    P(plant(0, "#ff9d4d", "#ffb978"), (-1.6, -2.0), id="plant", block=[0.5, 0.5], shadow=True)
    taps.append({"id": "plant", "label": "Clap for the plant", "icon": "k-plant", "at": [-1.6, 0, -2.0], "box": [0.6, 1.3, 0.6], "stand": [-1.55, -1.15], "act": "plant"})
    P(copier(), (2.1, -2.0), id="copier", block=[1.3, 0.8], shadow=True)
    P(COPIES, (2.1, -2.47), y=1.75)
    taps.append({"id": "copier", "label": "Copier", "icon": "k-sandwich", "at": [2.1, 0, -2.0], "box": [1.1, 1.3, 0.8], "stand": [2.5, -1.05], "act": "copier"})
    P(snack(), (3.65, -2.05), id="snack", block=[1.1, 0.8], shadow=True)
    taps.append({"id": "snack", "label": "Snack machine", "icon": "k-snack", "at": [3.65, 0, -2.05], "box": [1.0, 1.95, 0.8], "stand": [3.6, -1.1], "act": "snack"})
    # the boss's rehearsal curtain on the right wall
    cur = [B(1.5, 0.1, 0.16, 0, 2.4, 0, "gold", r=0.02), B(1.3, 2.4, 0.02, 0, 0, -0.04, "#5a3f8f")]
    for s, g in ((-1, "l"), (1, "r")):
        cur += [C(0.075, 2.36, s * (0.06 + i * 0.125), 0.02, 0.02, ("#e2475e", "#d0344e")[i % 2], n=8, g=g) for i in range(6)]
    cur += move(sparkle(0.42, "gold"), 0, 2.68, 0.05)
    P(cur, (4.4, 0.55), ry=-90, id="curtain")
    P([B(0.85, 0.012, 2.3, 0, 0, 0, "#e2475e")] + [B(0.05, 0.016, 2.3, s * 0.4, 0, 0, "gold") for s in (-1, 1)], (3.2, 0.55), ry=90)
    taps.append({"id": "boss", "label": "The boss", "icon": "k-boss", "at": [4.4, 0, 0.55], "box": [1.4, 2.4, 0.4], "ry": -90, "stand": [2.0, 1.5], "act": "boss"})
    P(pendant(1.15, -0.6, 2.85, 3.5, "#7fd6c8", 0.24) + pendant(-1.45, -0.6, 2.85, 3.5, HOT, 0.24))
    props.append(below(W, DP))
    return fig({"id": "cubicle", "name": "My desk", "icon": "k-cubicle", "kind": "room", "area": [-4.3, -2.4, 4.3, 2.2], "room": room(W, DP, HT, "#ffe9b0", "#ffdf96", "dots", "#cfe9e2", "#bfe0d8", "check"),
                "view": {"tall": 4.5, "y": 1.4, "pitch": 13, "portrait": {"wide": 3.3, "pitch": 15, "y": 1.75}}}, (-3.15, -2.35, 2), props, taps,
               [{"at": [x0, 2.4, -0.4], "r": 3.6, "always": True}, {"at": [2.8, 2.4, -0.4], "r": 3.6, "always": True}])


def sofa(w, a, b):
    return [B(w, 0.3, 0.8, 0, 0.1, 0, a, r=0.08), B(w, 0.62, 0.24, 0, 0.28, -0.3, a, r=0.09), B(0.22, 0.5, 0.8, -w / 2 + 0.1, 0.1, 0, b, r=0.09), B(0.22, 0.5, 0.8, w / 2 - 0.1, 0.1, 0, b, r=0.09)] + [C(0.03, 0.1, sx * (w / 2 - 0.15), 0, sz * 0.3, "gold", n=6) for sx in (-1, 1) for sz in (-1, 1)] + [B(0.36, 0.3, 0.12, -w / 2 + 0.42, 0.42, -0.12, "#ffd95e", r=0.05, e=[-14, 0, 12]), B(0.36, 0.3, 0.12, w / 2 - 0.42, 0.42, -0.12, HOT, r=0.05, e=[-14, 0, -12])]


def office():
    W, DP, HT = 9.6, 5.2, 3.6
    props, taps = [], []
    P = lambda parts, at=(0, 0), **k: props.append(prop(parts, at=at, **{**PLAIN, **k}))
    P(window(2.6, 2.0, "white", 41, 3), (0.1, -2.58), y=0.95)
    P([C(0.03, 0.03, 0, 3.12, 0.1, "gold", n=6), lean("cyl", [0.025, 3.3], [-1.65, 3.13, 0.12], "gold", n=6, e=[0, 0, -90])] + [C(0.08, 2.6, s * (1.42 + i * 0.12), 0.5, 0.12, ("#ff9dc0", "#ffb3cd")[i % 2], n=8, top=0.06) for s in (-1, 1) for i in range(3)], (0.1, -2.55))
    P(desk(1, HOT, "#ff8fb8"), (0.1, -1.7), block=[1.85, 0.8], shadow=True)
    taps.append({"id": "cover", "label": "Design a cover", "icon": "k-cover", "at": [0.2, 0, -1.75], "box": [1.8, 1.4, 0.8], "stand": [0.55, -0.6], "act": "cover"})
    P(chair("#9a72e8", "#cdb1ff", 1.15), (-0.45, -0.8), ry=200, id="chair", block=[0.5, 0.5], shadow=True)
    taps.append({"id": "chair", "label": "Spin", "icon": "k-chair", "at": [-0.45, 0, -0.8], "box": [0.6, 1.1, 0.6], "stand": [-0.45, -0.1], "act": "chair"})
    P(plant(1, "#7fd6c8", "#a5e5da"), (-1.75, -1.95), id="plant", block=[0.6, 0.6], shadow=True)
    taps.append({"id": "plant", "label": "Clap for the plant", "icon": "k-plant", "at": [-1.75, 0, -1.95], "box": [0.7, 1.8, 0.7], "stand": [-1.6, -1.05], "act": "plant"})
    P(sofa(2.0, "#7fd6c8", "#5fc3b4"), (3.2, -1.95), block=[2.1, 0.9], shadow=True)
    taps.append({"id": "sofa", "label": "Sofa", "icon": "heart", "at": [3.2, 0, -1.95], "box": [2.0, 0.9, 0.9], "stand": [3.2, -1.1], "act": "sit", "seat": {"p": [3.2, 0.42, -1.78], "ry": 0}})
    for i, (x, y, k) in enumerate(((3.2, 2.15, 1.2), (2.2, 2.0, 0.85), (4.2, 2.0, 0.85))):
        props.append(prop(frame(), at=(x, -2.54), y=y, id=f"cover{i}", sc=k, **PLAIN))
    P([lean("cyl", [0.2, 0.42, 0.25], None, "#ffd95e", n=14), C(0.23, 0.02, 0, 0.41, 0, "gold", n=14)] + [S(0.07, 0.06, 0.07, dx, 0.38, dz, c, n=6) for dx, dz, c in ((0.05, 0.04, "white"), (-0.08, 0, "#ffe3ee"), (0.02, -0.08, "#dff3ff"))], (2.3, 0.75), id="bin", block=[0.4, 0.4], shadow=True)
    P([part("lathe", [28], [0, 0.006, 0], c, pts=[[0, 0], [q, 0], [q, y], [0, y]], sc=[1, 1, 0.55]) for q, y, c in ((1.7, 0.012, "gold"), (1.6, 0.016, "#ff9d8a"), (1.1, 0.02, "#ffe0d3"))], (0.2, 0.5))
    taps.append({"id": "plane", "label": "Paper planes", "icon": "k-plane", "at": [2.3, 0, 0.75], "box": [0.6, 0.6, 0.6], "stand": [0.6, 1.2], "act": "plane"})
    P(pendant(-1.7, -0.5, 2.85, 3.6, "gold", 0.24) + pendant(1.75, -0.6, 2.85, 3.6, "#7fd6c8", 0.24))
    P([B(0.9, 0.05, 0.28, 0, y, 0, "wood") for y in (1.1, 1.65, 2.2)] + books(-0.35, 1.15, 0, (HOT, "#ffd95e", "#7fd6c8", "#cdb1ff", "#ff9d4d")) + books(-0.05, 1.7, 0, ("#8fc9f7", HOT, "#fff4f8", "#ffd95e", "#e2475e")) + [C(0.07, 0.16, -0.25, 1.7, 0, "gold", n=10), S(0.1, 0.1, 0.1, 0.25, 1.15, 0, "#8fc9f7", n=12), F("star", 0.26, 0.26, 0.05, -0.2, 2.36, 0, "gold"), B(0.16, 0.05, 0.1, -0.2, 2.24, 0, INK)], (4.62, 0.2), ry=-90)
    props.append(below(W, DP))
    return fig({"id": "office", "name": "My office", "icon": "k-office", "kind": "room", "area": [-4.6, -2.5, 4.6, 2.3], "room": room(W, DP, HT, "#ffd9cc", "#ffcdbc", "stripe", "#d79a68", "#c98a58", "plank"),
                "view": {"tall": 4.6, "y": 1.45, "pitch": 13, "portrait": {"wide": 3.4, "pitch": 15, "y": 1.8}}}, (-3.5, -2.45, 3), props, taps,
               [{"at": [0.1, 2.5, -0.3], "r": 4, "always": True}, {"at": [3.2, 2.5, -0.4], "r": 3.6, "always": True}])


def corner():
    """The top floor: two walls of glass and the whole city behind them."""
    props, taps = [], []
    P = lambda parts, at=(0, 0), **k: props.append(prop(parts, at=at, **{**PLAIN, **k}))
    X0, X1, Z0, Z1, HT = -5.0, 5.0, -2.7, 2.6, 3.9
    q = random.Random(12)
    # the city, far below and all around: three rows, paler with distance
    for row, (z, cols, lo, hi) in enumerate(((-34, ("#b7b6ec", "#c3b0ec", "#a9bff0"), 0, 9.5), (-24, ("#a99ae0", "#d3a4dc", "#93b4ea", "#e6b0c4"), -3, 5.5), (-15.5, ("#f0a4a8", "#8fcfcb", "#f3c98c", "#a68de0", "#f4b6cd"), -7, 1.2))):
        x = -30 + row * 5
        block = []
        while x < 31 - row * 5:
            w = q.uniform(1.9, 3.3) * (1.25 - row * 0.12)
            top = q.uniform(lo, hi)
            c = cols[q.randrange(len(cols))]
            block.append(B(w, top + 16, 2.0, x + w / 2, -16, z, c))
            for j in range(int((top + 9) / 0.95)):
                y = top - 0.8 - j * 0.95
                if y < -7:
                    break
                n = max(2, int(w / 0.72))
                for i in range(n):
                    if q.random() > 0.25:
                        block.append(B(0.34, 0.52, 0.04, x + (i + 0.5) * w / n, y, z + 1.02, "#ffe6b0" if q.random() > 0.3 else "#dff0ff", g="pane"))
            t = q.random()
            if t > 0.72:
                block.append(part("cone", [w * 0.6, 2.0], [x + w / 2, top, z], c, n=4, e=[0, 45, 0]))
            elif t > 0.45:
                block += [B(w * 0.6, 0.8, 1.4, x + w / 2, top, z, c), C(0.05, 1.6, x + w / 2, top + 0.8, z, "white", n=4)]
            elif t > 0.25:
                block += [C(0.5, 0.8, x + w / 2, top + 0.4, z, "wood", n=10), part("cone", [0.6, 0.4], [x + w / 2, top + 1.2, z], "#e2708a", n=10)]
            x += w + q.uniform(0.05, 0.5)
        P(block)
    # floor, ceiling edge, solid wall with the elevator, window frames
    P([B(10.4, 0.2, 5.6, 0, -0.21, -0.05, "#fff4ea"), B(3.0, HT, 0.12, -3.5, 0, Z0 - 0.06, "#6d5bb8"), B(0.12, HT, 5.3, X0 - 0.06, 0, -0.05, "#7a68c6"), B(10.5, 0.2, 0.5, 0, HT, Z0 + 0.1, "gold", r=0.02), B(10.4, 0.1, 0.2, 0, -0.08, Z1 + 0.08, "gold")] + [B(10.0, 0.008, 0.62, 0, -0.008, Z0 + 0.32 + i * 0.66, ("#e9b98a", "#e0ab78")[i % 2]) for i in range(8)])
    P([B(0.1, HT, 0.12, x, 0, Z0, "gold") for x in (-2.0, 0.3, 2.65, 4.96)] + [B(7.0, 0.1, 0.12, 1.5, y, Z0, "gold") for y in (0.0, 2.95)] + [B(0.12, HT, 0.1, X1, 0, z, "gold") for z in (-0.95, 0.8, 2.5)] + [B(0.12, 0.1, 5.2, X1, y, -0.1, "gold") for y in (0.0, 2.95)] + [B(6.9, HT, 0.01, 1.5, 0, Z0, "#dff3ff", g="glass")])
    P([B(0.02, 3.9, 0.02, 0, 0, 0, "gold")], (X0 + 0.01, Z1 - 0.03))
    # a big desk in the light
    P(desk(2, "#6d5bb8", "#9a86dc"), (0.75, -1.7), block=[2.1, 0.8], shadow=True)
    P([B(0.52, 0.13, 0.08, 0, 0, 0, "gold", r=0.01), F("star", 0.1, 0.1, 0.02, 0, 0.065, 0.045, HOT)], (0.35, -1.42), y=0.77)
    taps.append({"id": "cover", "label": "Design a cover", "icon": "k-cover", "at": [0.8, 0, -1.75], "box": [2.0, 1.4, 0.8], "stand": [1.2, -0.6], "act": "cover"})
    P(chair("#ff5a92", "gold", 1.4), (0.1, -0.8), ry=200, id="chair", block=[0.5, 0.5], shadow=True)
    taps.append({"id": "chair", "label": "Spin", "icon": "k-chair", "at": [0.1, 0, -0.8], "box": [0.6, 1.3, 0.6], "stand": [0.1, -0.1], "act": "chair"})
    P(plant(2, HOT, "#ffb3cd"), (-1.4, -2.0), id="plant", block=[0.7, 0.7], shadow=True)
    taps.append({"id": "plant", "label": "Clap for the plant", "icon": "k-plant", "at": [-1.4, 0, -2.0], "box": [0.8, 2.3, 0.8], "stand": [-1.2, -1.0], "act": "plant"})
    # telescope
    tele = [lean("cyl", [0.02, 1.15], [math.sin(a) * 0.3, 0, math.cos(a) * 0.3], "wood", n=5, e=[-math.cos(a) * 15, 0, math.sin(a) * 15]) for a in (0.5, 2.6, 4.7)] + [S(0.06, 0.06, 0.06, 0, 1.08, 0, "gold", n=8), lean("cyl", [0.075, 0.5, 0.09], [0, 1.18, -0.1], HOT, n=14, e=[-70, 0, 0]), lean("cyl", [0.055, 0.4], [0, 1.18, -0.08], "gold", n=12, e=[110, 0, 0]), lean("cyl", [0.1, 0.07], [0, 1.35, -0.55], "gold", n=14, e=[-70, 0, 0])]
    P(tele, (2.75, -1.75), id="scope", block=[0.7, 0.7], shadow=True)
    taps.append({"id": "scope", "label": "Telescope", "icon": "k-scope", "at": [2.75, 0, -1.85], "box": [0.8, 1.6, 0.9], "stand": [2.75, -1.0], "act": "scope"})
    # the party button
    P([C(0.24, 0.05, 0, 0, 0, INK, n=18), C(0.07, 0.75, 0, 0.05, 0, "gold", n=10), C(0.2, 0.08, 0, 0.8, 0, INK, n=18), D(0.13, 0.1, 0.13, 0, 0.88, 0, HOT, n=16, g="glow")], (3.2, 0.75), id="party", block=[0.5, 0.5], shadow=True)
    taps.append({"id": "party", "label": "Party button", "icon": "k-party", "at": [3.2, 0, 0.75], "box": [0.6, 1.05, 0.6], "stand": [2.6, 1.0], "act": "party"})
    ball = [S(0.34, 0.34, 0.34, 0, -0.34, 0, "#cfe0ff", n=18)] + [B(0.085, 0.085, 0.02, math.sin(a) * math.cos(b) * 0.345, math.sin(b) * 0.345 - 0.04, math.cos(a) * math.cos(b) * 0.345, ("#ffffff", "#ffc4dc", "#cdb1ff", "#fff0b8", "#bfe8ff")[(i + j * 2) % 5], e=[-math.degrees(b), math.degrees(a), 0], g="glow") for j, b in enumerate((-0.9, -0.45, 0, 0.45, 0.9)) for i in range(max(6, int(14 * math.cos(b)))) for a in (i / max(6, int(14 * math.cos(b))) * math.tau,)] + [C(0.01, 3, 0, 0.32, 0, "metal", n=4), C(0.07, 0.07, 0, 0.3, 0, "gold", n=10)]
    P(ball, (0.7, 0.2), y=7, id="ball")
    # covers on an easel and on the solid wall
    P([lean("cyl", [0.025, 1.9], [s * 0.34, 0, 0.05], "wood", n=6, e=[-4, 0, s * 5]) for s in (-1, 1)] + [lean("cyl", [0.025, 1.8], [0, 0, -0.5], "wood", n=6, e=[12, 0, 0]), B(0.9, 0.05, 0.12, 0, 0.62, 0.05, "wood")], (4.15, -0.9), ry=-22, block=[0.8, 0.8], shadow=True)
    props.append(prop(frame(), at=(4.17, -0.82, -22), y=1.24, id="cover0", sc=1.05, **PLAIN))
    for i, (z, y, k) in enumerate(((-1.75, 1.95, 1.0), (-0.6, 2.1, 1.25), (0.6, 1.95, 1.0), (1.7, 2.1, 1.1))):
        props.append(prop(frame(), at=(X0 + 0.04, z, 90), y=y, id=f"cover{i + 1}", sc=k, **PLAIN))
    P([part("lathe", [30], [0, 0.0, 0], c, pts=[[0, 0], [r, 0], [r, y], [0, y]], sc=[1, 1, 0.5]) for r, y, c in ((2.3, 0.012, "gold"), (2.2, 0.016, "#6d5bb8"), (1.6, 0.02, "#cdb1ff"))] , (0.7, 0.75))
    return fig({"id": "corner", "name": "Corner office", "icon": "k-corner", "kind": "room", "area": [-4.8, -2.5, 4.8, 2.3],
                "view": {"tall": 4.9, "y": 1.6, "pitch": 8, "portrait": {"wide": 3.6, "pitch": 10, "y": 2.1}}}, (-3.55, -2.45, 4), props, taps,
               [{"at": [0.7, 3.0, -0.2], "r": 5, "always": True}, {"at": [-3.4, 2.6, 0.2], "r": 3.6}, {"at": [3.6, 2.6, 0.2], "r": 3.6}])


ROOMS = {"lobby": lobby, "studio": studio, "cubicle": cubicle, "office": office, "corner": corner}


def write(path_of):
    for name, f in ROOMS.items():
        save(path_of(name), f())
