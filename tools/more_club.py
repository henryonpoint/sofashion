"""Prism, the big dance club at the end of the pier: what stands in the hall. The hall itself, its lights and its crowd are made in src/world/club/.
The hall is round: its middle is at (0, -1.5). 0 degrees is the back, 90 the right side.
Run it alone: python3 tools/more_club.py"""
import math, os
from townkit import *
from more_rooms import Room

MID = -1.5
PLUM, DEEP, GOLD, INK = "#3f2168", "#2a1452", "#f2c57a", "#1b0d38"
M = dict(f="metal")


def spot(deg, r): a = math.radians(deg); return [round(math.sin(a) * r, 3), round(MID - math.cos(a) * r, 3)]


def near(at, ry, x, z):
    """A spot in the room from one measured on a thing that stands at `at`, turned by ry."""
    a = math.radians(ry); return [round(at[0] + x * math.cos(a) + z * math.sin(a), 3), round(at[1] - x * math.sin(a) + z * math.cos(a), 3)]


def dispenser(x, c, fruit, k):
    """A big glass ball of glowing juice with fruit in it, on a golden foot."""
    p = [L([[0.001, 0], [0.13, 0], [0.13, 0.03], [0.05, 0.07], [0.05, 0.13], [0.11, 0.17], [0.001, 0.17]], GOLD, 14, (x, 1.1, 0), **M), S(0.19, 0.2, 0.19, x, 1.26, 0, c, n=14, g="glow"), S(0.075, 0.03, 0.075, x, 1.65, 0, GOLD, n=10, **M), S(0.03, 0.03, 0.03, x, 1.69, 0, GOLD, n=7), C(0.02, 0.07, x, 1.27, 0.2, GOLD, n=7, e=[70, 0, 0], **M)]
    return p + [S(0.045, 0.045, 0.02, x + math.cos(i * 1.9 + k) * 0.10, 1.36 + 0.055 * (i % 4), 0.165 - 0.02 * (i % 2), fruit, n=7) for i in range(5)]


def bar():
    w = 3.7; p = [B(w, 0.98, 0.5, 0, 0, 0, PLUM, r=0.06), B(w + 0.16, 0.07, 0.68, 0, 0.98, 0.02, "#fff1fb", r=0.03), B(w + 0.1, 0.05, 0.05, 0, 0.90, 0.30, "#ff7ac8", g="glow"), B(w + 0.02, 0.05, 0.04, 0, 0.05, 0.26, "#6fe6ff", g="glow")]
    # the front: cut like a gem, with light in the joints
    n = 9; s = w / n
    for i in range(n):
        x = -w / 2 + (i + 0.5) * s; p += [part("cone", [s * 0.62, 0.16], [x, 0.5, 0.25], ("#ff8fd0", "#8a6bff", "#5fd6f5")[i % 3], n=4, e=[90, 0, 45])]
    for x, c, f, k in ((-1.45, "#ff5a86", "#ffd0dc", 0), (-0.98, "#ffb02e", "#fff0b8", 1), (0.98, "#5fe08a", "#e6ffd0", 2), (1.45, "#6a8bff", "#d8d0ff", 3)): p += dispenser(x, c, f, k)
    # straws and little umbrellas for the glasses, a bowl of fruit
    p += [C(0.06, 0.14, 0.58, 1.05, 0.12, "#ffe08a", n=10)] + [C(0.008, 0.2, 0.58 + 0.03 * math.sin(i * 1.3), 1.12, 0.12 + 0.03 * math.cos(i * 1.3), c, n=5, e=[8 * math.cos(i), 0, 8 * math.sin(i)]) for i, c in enumerate(("#ff5a86", "#6fe6ff", "#fff", "#b48cff", "#5fe08a"))]
    p += [L([[0.001, 0], [0.08, 0], [0.17, 0.08], [0.16, 0.08], [0.07, 0.02], [0.001, 0.02]], GOLD, 16, (-0.58, 1.05, 0.1), **M), S(0.065, 0.065, 0.065, -0.64, 1.09, 0.13, "#ff5a4d", n=9), S(0.06, 0.06, 0.06, -0.52, 1.09, 0.14, "#ffb02e", n=9), S(0.06, 0.07, 0.06, -0.58, 1.10, 0.03, "#8fd04a", n=9), S(0.035, 0.035, 0.035, -0.56, 1.17, 0.10, "#7a5cf0", n=7), S(0.035, 0.035, 0.035, -0.61, 1.18, 0.07, "#7a5cf0", n=7)]
    return p


def shelf():
    """Behind the bar: a shell of light with jars of fruit."""
    p = [B(3.7, 0.92, 0.36, 0, 0, 0, DEEP, r=0.04), B(3.74, 0.05, 0.4, 0, 0.92, 0, "#fff1fb", r=0.02)]
    for j, y in enumerate((1.28, 1.72)):
        w = 3.5 - j * 0.5; p += [B(w, 0.04, 0.26, 0, y, 0, "#fff1fb", r=0.01), B(w, 0.03, 0.03, 0, y - 0.03, 0.12, ("#ff7ac8", "#6fe6ff")[j], g="glow")]
        cols = ("#ff5a86", "#ffb02e", "#8fd04a", "#b48cff", "#5fd6f5", "#ffe27a", "#ff8a4d"); n = 11 - j * 2
        for i in range(n):
            x = (i - (n - 1) / 2) * w / n; c = cols[(i * 3 + j) % 7]; p += [C(0.085, 0.2, x, y + 0.04, 0, c, n=10, g="glow" if (i + j) % 3 == 0 else None), C(0.07, 0.035, x, y + 0.24, 0, GOLD, n=10, **M)]
    # a slice of orange as big as a wheel, made of light
    y = 2.32; p += [O(0.36, 0.035, 0, y, 0.02, "#ffb347", n=26, g="glow"), O(0.29, 0.016, 0, y, 0.02, "#fff0c8", n=22, g="glow")] + [T(0.014, [[0, y, 0.02], [math.cos(a) * 0.28, y + math.sin(a) * 0.28, 0.02]], "#ffcf6a", n=1, g="glow") for a in [k * math.pi / 4 for k in range(8)]]
    p += [T(0.03, [[0.16, y + 0.30, 0.03], [0.34, y + 0.62, 0.03], [0.5, y + 0.66, 0.03]], "#ff7ac8", n=4, g="glow")]
    return p


def stool(c): return [C(0.17, 0.03, 0, 0, 0, GOLD, n=14, **M), C(0.03, 0.55, 0, 0.03, 0, GOLD, n=8, **M), C(0.18, 0.09, 0, 0.56, 0, c, top=0.17, n=16), O(0.18, 0.016, 0, 0.57, 0, "#fff1fb", n=16, e=[90, 0, 0], g="glow")]


def sofa():
    """Half a ring of soft velvet around a low table of light. It opens to the front."""
    p = []; n = 7; r = 1.35
    for i in range(n):
        a = math.radians(-105 + 210 * i / (n - 1)); s, c = math.sin(a), -math.cos(a); e = [0, -math.degrees(a), 0]; col = ("#e0559a", "#c9478c")[i % 2]
        p += [B(0.80, 0.34, 0.66, s * r, 0.05, c * r, col, r=0.12, e=e), B(0.86, 0.56, 0.24, s * (r + 0.36), 0.22, c * (r + 0.36), col, r=0.11, e=e), B(0.82, 0.04, 0.5, s * r, 0.02, c * r, "#ffb6e2", e=e, g="glow")]
        if i % 2: p += [B(0.34, 0.32, 0.12, s * (r + 0.18), 0.40, c * (r + 0.18), ("#ffd45e", "#6fd3f0", "#fff1e2")[i // 2], r=0.09, e=[-14, -math.degrees(a), 8])]
    p += [L([[0.001, 0], [0.26, 0], [0.12, 0.08], [0.09, 0.3], [0.001, 0.3]], GOLD, 16, **M), C(0.5, 0.05, 0, 0.30, 0, "#fff1fb", n=26), O(0.5, 0.022, 0, 0.325, 0, "#7fe0ff", n=26, e=[90, 0, 0], g="glow"), S(0.12, 0.12, 0.12, 0.05, 0.35, -0.05, "#ffd0ec", n=12, g="glow")]
    for x, z, c in ((-0.26, 0.12, "#ff5a86"), (0.27, 0.16, "#5fe08a"), (-0.1, 0.3, "#ffb02e")): p += [C(0.05, 0.14, x, 0.35, z, c, top=0.04, n=10, g="glow"), C(0.006, 0.2, x + 0.02, 0.38, z, "#fff", n=4, e=[0, 0, -12])]
    return p


def wing(s):
    """One wing of neon feathers, from the shoulder outward. s: 1 right, -1 left."""
    p = []; cols = ("#ff7ac8", "#ff9fd8", "#c79bff", "#9b8bff", "#7ab8ff", "#6fe6ff", "#8ff0dc", "#d8fff4")
    for i in range(8):
        a = math.radians(70 - i * 17); l = 1.42 - i * 0.115; x0, y0 = 0.10 + 0.012 * i, 0.12 - i * 0.055; wide = 0.115 - i * 0.004
        def at(t, off): b = a - 0.6 * t * t; r = l * t; return [s * (x0 + math.cos(b) * r - math.sin(b) * off), y0 + math.sin(b) * r + math.cos(b) * off, 0.0]
        side = lambda k: [at(0.12 + 0.88 * t, k * wide * math.sin(math.pi * t ** 0.8)) for t in (0, 0.14, 0.3, 0.5, 0.7, 0.86, 0.95, 1)]
        p += [T(0.021, side(1), cols[i], n=3, g="glow"), T(0.021, side(-1), cols[i], n=3, g="glow"), T(0.012, [at(0.12, 0), at(0.45, 0), at(0.8, 0)], "#fff4fb", n=3, g="glow")]
    return p


def cat():
    """Asleep on the sofa, with headphones of its own."""
    f, l = "#f2a65a", "#fff1e2"
    return [S(0.17, 0.10, 0.12, 0, 0, 0, f, n=14), S(0.10, 0.085, 0.09, 0.15, 0.03, 0.04, f, n=12), S(0.04, 0.03, 0.03, 0.21, 0.05, 0.10, l, n=8), S(0.011, 0.009, 0.009, 0.222, 0.078, 0.127, "#ff8fa8", n=6), K(0.03, 0.05, 0.12, 0.18, 0.02, f, n=5), K(0.03, 0.05, 0.19, 0.18, 0.02, f, n=5),
            T(0.028, [[-0.14, 0.05, 0.02], [-0.18, 0.045, 0.12], [-0.05, 0.04, 0.16], [0.06, 0.04, 0.14]], f, n=4), T(0.012, [[0.055, 0.10, 0.04], [0.08, 0.20, 0.04], [0.15, 0.235, 0.04], [0.22, 0.20, 0.04], [0.245, 0.10, 0.04]], "#ff5fa8", n=4), S(0.022, 0.04, 0.04, 0.05, 0.065, 0.04, "#7a5cff", n=9), S(0.022, 0.04, 0.04, 0.25, 0.065, 0.04, "#7a5cff", n=9)]


def club():
    q = Room()
    # The round wall, with ways through at the back (to the two stairs) and on the right (the mirror corridor).
    for a in range(0, 360, 6):
        x, z = spot(a, 11.75)
        if 17 < a < 343 and not 108 < a < 126: q.quiet([B(0.02, 0.02, 0.02, 0, -0.5, 0, INK)], at=(x, z), ry=-a, block=[1.35, 0.34])
        x, z = spot(a, 14.05); q.quiet([B(0.02, 0.02, 0.02, 0, -0.5, 0, INK)], at=(x, z), ry=-a, block=[1.6, 0.3]) if not 104 < a < 124 else None
    for a in (102, 130):
        for r in (12.2, 13.2): x, z = spot(a, r); q.quiet([B(0.02, 0.02, 0.02, 0, -0.5, 0, INK)], at=(x, z), ry=-a, block=[0.4, 1.2])
    for z in (2.85, 5.65): q.quiet([B(0.02, 0.02, 0.02, 0, -0.5, 0, INK)], at=(14.3, z), block=[7.6, 0.3])
    q.quiet([B(0.02, 0.02, 0.02, 0, -0.5, 0, INK)], at=(18.1, 4.25), block=[0.3, 3])
    # The edge of the stage, open at the steps on the left; the desk.
    for a in range(0, 360, 12):
        x, z = spot(a, 3.35)
        if not 255 < a < 285: q.quiet([B(0.02, 0.02, 0.02, 0, -0.5, 0, INK)], at=(x, z), ry=-a, block=[0.72, 0.26])
    for z in (-2.45, -0.55): q.quiet([B(0.02, 0.02, 0.02, 0, -0.5, 0, INK)], at=(-4.0, z), block=[1.5, 0.12])
    q.quiet([B(0.02, 0.02, 0.02, 0, -0.5, 0, INK)], at=(0, -1.6), block=[2.9, 1.5])
    # The juice bar, looking to the middle.
    at = spot(60, 9.7); back = spot(60, 11.15); q.put(bar(), at=at, ry=-60, block=[3.9, 0.7], id="bar", shadow=False); q.put(shelf(), at=back, ry=-60, block=[3.8, 0.4], shadow=False)
    for i, c in enumerate(("#ff7ac8", "#ffd45e", "#6fd3f0")): x, z = near(at, -60, (i - 1) * 1.15, 0.78); q.put(stool(c), at=(x, z), block=[0.3, 0.3], shadow=False)
    st = near(at, -60, -0.95, 0.85); q.tap("bar", "Juice bar", (at[0], 0, at[1]), (2.6, 1.5, 2.6), icon="cb-juice", stand=st, face=100)
    # The lounge, opposite.
    at = spot(-60, 9.75); q.put(sofa(), at=at, ry=60, block=False, shadow=False)
    for a in (-90, -45, 0, 45, 90): x, z = near(at, 60, math.sin(math.radians(a)) * 1.62, -math.cos(math.radians(a)) * 1.62); q.quiet([B(0.02, 0.02, 0.02, 0, -0.5, 0, INK)], at=(x, z), ry=60 - a, block=[1.2, 0.5])
    q.quiet([B(0.02, 0.02, 0.02, 0, -0.5, 0, INK)], at=at, block=[0.9, 0.9])
    for i, a in enumerate((-52, 0, 52)):
        x, z = near(at, 60, math.sin(math.radians(a)) * 1.3, -math.cos(math.radians(a)) * 1.3); sx, sz = near(at, 60, math.sin(math.radians(a)) * 0.85 + (0.75 if a > 0 else -0.75 if a < 0 else 0.3) * 0.2, 0.95 if a else 0.95); q.sit(f"sofa{i}", (x, 0.40, z), 60 - a, stand=[round(sx, 2), round(sz, 2)], icon="seat" if i == 1 else None)
    x, z = near(at, 60, 1.33, 0.12); q.quiet(cat(), at=(x, 0.40, z), ry=-20, id="cat"); q.tap("cat", "Cat", (x, 0.38, z), (0.5, 0.4, 0.5), stand=[round(x + 1.0, 2), round(z + 0.55, 2)])
    q.tap("prism", "Prism", (0, 4.0, -1.5), (2.2, 2.6, 2.2), stand=None)
    # Wings of light between the two stairs.
    q.quiet(wing(1), at=(0, 1.0, -15.32), id="wing1"); q.quiet(wing(-1), at=(0, 1.0, -15.32), id="wing-1")
    q.quiet([C(0.62, 0.02, 0, 0.004, 0, "#4a2a86", n=28), O(0.6, 0.018, 0, 0.02, 0, "#ff9fd8", n=28, e=[90, 0, 0], g="glow")], at=(0, -14.75))
    q.tap("wings", "Light wings", (0, 0.2, -15.3), (2.8, 2.4, 0.4), icon="cb-wings", stand=[0, -14.7], face=0)
    q.tap("out", "Go outside", (17.9, 0, 4.25), (0.4, 2.4, 1.6), icon="door", stand=[17.2, 4.25], face=90)
    q.tap("dj", "Be the DJ", (0, 1.1, -1.5), (2.5, 1.2, 1.0), icon="cb-dj", stand=[0, -2.75], face=0)
    return {"id": "club", "name": "Dance club", "icon": "cb-club", "kind": "room", "area": [-14.4, -15.9, 18.6, 10.4], "view": {"tall": 7.9, "wide": 4.7, "y": 2.75, "pitch": 11, "portrait": {"tall": 10.4, "wide": 4.6, "y": 3.35, "pitch": 11}},
            "arrive": {"start": {"at": [15.6, 4.25], "face": -90}}, "props": q.props, "taps": q.taps, "lamps": []}


if __name__ == "__main__":
    save(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../src/data/places/club.json"), club())
