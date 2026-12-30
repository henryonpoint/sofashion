"""Game day at Maple Hill: src/data/places/field.json. The sports field behind the lawn, with the bleachers, both goals and everything around them.
Run: python3 tools/field.py   (what moves is in src/world/field/)"""
import math, random, sys, os
sys.path.insert(0, os.path.dirname(__file__))
from campus import *

SEA, SEA2, FOAM, FUR, FUR2 = "#2f8f8a", "#7fd6c2", "#e9f7f3", "#e8924a", "#c9702e"
NOTICE = 3.0


# ---------- the field ----------
def goal(s):
    """Stands at the end of the field and opens towards the middle; s is the side."""
    w, h, d = 1.6, 2.05, 1.1; q = [C(0.055, h, 0, 0, z, "white", n=8) for z in (-w, w)] + [B(0.1, 0.1, w * 2 + 0.1, 0, h - 0.05, 0, "white", r=0)]
    q += [T(0.03, [[0, h, z], [s * d * 0.5, h - 0.1, z], [s * d, 0, z]], "white", n=1) for z in (-w, w)] + [B(0.05, 0.05, w * 2, s * d, 0, 0, "white", r=0)]
    q += [row(B(0.014, h * 1.0, 0.014, s * d * 0.78, 0, -w + 0.2, "#e6edf2", r=0, e=[0, 0, s * 16]), 15, 0, 0, (w * 2 - 0.4) / 14), row(B(0.014, 0.014, w * 2, s * d, 0.25, 0, "#e6edf2", r=0), 7, -s * d * 0.075, 0.27, 0)]
    return q


def stands(w=15.0):
    """Five rows of benches with stairs in the middle and a wall in the colors of both teams."""
    q = []
    for i in range(5): q += [B(w, 0.09, 0.42, 0, 0.44 + i * 0.42, -i * 0.75, ("#e9d2ae", "#dfc49c")[i % 2], r=0), B(w, 0.07, 0.4, 0, 0.0 + i * 0.42, -i * 0.75 + 0.34, "#aeb4c6", r=0), B(w, 0.35 + i * 0.42, 0.06, 0, 0, -i * 0.75 - 0.2, "#8d94a8", r=0)]
    q += [B(w * 0.62, 0.5, 0.05, -w * 0.19, 2.55, -3.6, BERRY, r=0), B(w * 0.38, 0.5, 0.05, w * 0.31, 2.55, -3.6, SEA, r=0), B(w + 0.1, 0.07, 0.08, 0, 3.05, -3.6, GOLD, r=0), B(w, 2.6, 0.06, 0, 0, -3.62, "#7d849a", r=0)]
    for s in (-1, 1): q += [T(0.035, [[s * (w / 2 + 0.05), 0.9, 0.35], [s * (w / 2 + 0.05), 1.0, 0.2], [s * (w / 2 + 0.05), 3.0, -3.5]], IRON, n=1), B(0.05, 1.0, 0.05, s * (w / 2 + 0.05), 0, 0.32, IRON, r=0)]
    for i in range(9): q += [F("tri", 0.6, 0.55, 0.03, -w / 2 + 0.6 + i * (w - 1.2) / 8, 3.38, -3.6, (BERRY, GOLD, CREAM, SEA2)[i % 4], n=1, e=[0, 0, 90]), B(0.04, 0.65, 0.04, -w / 2 + 0.3 + i * (w - 1.2) / 8, 3.05, -3.6, IRON, r=0)]
    return q


def score():
    """The big board above the seats; the numbers are painted by the code."""
    q = [B(0.2, 5.0, 0.2, s * 2.6, 0, 0, IRON, r=0) for s in (-1, 1)] + [B(7.0, 2.3, 0.3, 0, 4.2, 0, "#3a2440", r=0.04), B(7.2, 0.14, 0.4, 0, 4.12, 0, GOLD, r=0), B(7.2, 0.14, 0.4, 0, 6.46, 0, GOLD, r=0)] + [S(0.1, 0.1, 0.1, -3.3 + i * 0.6, 6.62, 0.1, "#ffe6ae", n=6, g="glow") for i in range(12)]
    return q + move(crest(0.95), 0, 6.55, 0.05)


def flood():
    """A tall mast with nine lamps. They shine quietly."""
    q = [C(0.16, 8.6, 0, 0, 0, "#8d94a8", top=0.09, n=7), B(2.1, 1.5, 0.16, 0, 8.3, 0, "#5b6178", r=0.03), B(0.4, 0.5, 0.4, 0, 0, 0, STONE2, r=0)]
    return q + [S(0.23, 0.23, 0.12, -0.65 + i * 0.65, 8.42 + j * 0.45, 0.12, "#fff3cf", n=8, g="glow") for i in range(3) for j in range(3)] + [H(1.6, 0, 9.0, 0.3, "#fff0c4")]


def tower():
    """The old hall far away, so that one knows where the lawn is."""
    q = [B(12, 4.6, 3, 0, 0, -1.5, BRICK, g="brick", r=0), B(12.2, 1.7, 0.12, 0, 4.6, -0.5, SLATE, r=0, e=[-34, 0, 0]), B(12, 1.4, 2.2, 0, 4.6, -2.1, SLATE, r=0), B(12.2, 0.2, 0.3, 0, 4.5, 0.05, STONE, r=0), B(3.0, 9.0, 2.6, 0, 0, -0.9, BRICK2, g="brick", r=0), B(3.3, 0.3, 2.8, 0, 9.0, -0.9, STONE, r=0), {"s": "cone", "d": [2.0, 3.6], "p": [0, 9.3, -0.9], "c": COPPER, "n": 4, "e": [0, 45, 0]}, C(0.95, 0.1, 0, 7.6, 0.42, GOLD, n=18, e=[90, 0, 0]), C(0.8, 0.1, 0, 7.6, 0.46, "#fffdf4", n=18, e=[90, 0, 0], g="pane"), B(0.07, 0.6, 0.04, 0, 7.6, 0.6, IRON, r=0), B(0.07, 0.45, 0.04, 0.16, 7.5, 0.6, IRON, r=0, e=[0, 0, -60])]
    return q + [B(0.7, 1.5, 0.06, x, y, 0.03, LIT if (i + j) % 3 else SKY, g="pane", r=0) for i, x in enumerate((-5.2, -4.0, -2.8, 2.8, 4.0, 5.2)) for j, y in enumerate((0.8, 2.8))]


# ---------- around it ----------
def catface(k=1.0, open_=True):
    """Dean's head, as big as a pumpkin; the same colors as the cat himself."""
    q = [S(0.3 * k, 0.28 * k, 0.28 * k, 0, 0, 0, FUR, n=14), S(0.17 * k, 0.11 * k, 0.09 * k, 0, 0.06 * k, 0.23 * k, "#fff3e0", n=10), S(0.035 * k, 0.025 * k, 0.03 * k, 0, 0.2 * k, 0.31 * k, "#e8807f", n=6)]
    for s in (-1, 1): q += [K(0.1 * k, 0.19 * k, s * 0.18 * k, 0.44 * k, 0, FUR, n=5, e=[0, 0, -s * 18]), K(0.055 * k, 0.12 * k, s * 0.18 * k, 0.45 * k, 0.05 * k, "#ffc9b8", n=4, e=[0, 0, -s * 18]), S(0.05 * k, 0.07 * k, 0.025 * k, s * 0.12 * k, 0.27 * k, 0.24 * k, "#4b3a2a", n=7), S(0.016 * k, 0.02 * k, 0.01 * k, s * 0.12 * k + 0.012, 0.35 * k, 0.262 * k, "#ffffff", n=5)]
    return q + [B(0.03 * k, 0.12 * k, 0.05 * k, x * k, 0.44 * k, 0.17 * k, FUR2, r=0, e=[-28, 0, 0]) for x in (-0.07, 0, 0.07)]


def rail():
    """The costume rail: the cat suit hangs there and its head waits on a crate."""
    q = [B(0.05, 1.75, 0.05, s * 0.8, 0, 0, IRON, r=0) for s in (-1, 1)] + [B(1.7, 0.05, 0.05, 0, 1.72, 0, IRON, r=0)] + [B(0.5, 0.04, 0.5, s * 0.8, 0, 0, IRON, r=0) for s in (-1, 1)]
    q += [B(0.44, 0.62, 0.16, -0.32, 0.86, 0, FUR, r=0.06), B(0.2, 0.5, 0.15, -0.43, 0.4, 0, FUR, r=0.05), B(0.2, 0.5, 0.15, -0.21, 0.4, 0, FUR, r=0.05), S(0.15, 0.22, 0.06, -0.32, 0.92, 0.07, "#fff3e0", n=9), T(0.05, [[-0.1, 0.7, -0.05], [0.08, 0.6, -0.05], [0.12, 0.95, -0.05]], FUR, n=2), B(0.13, 0.5, 0.13, -0.62, 0.9, 0, FUR, r=0.05, e=[0, 0, -14]), B(0.13, 0.5, 0.13, -0.02, 0.9, 0, FUR, r=0.05, e=[0, 0, 14]), O(0.1, 0.025, -0.32, 1.5, 0, "#f08fb0", n=12, e=[90, 0, 0])]
    q += [B(0.62, 0.56, 0.5, 0.42, 0, 0.3, "#c98f5a", r=0.02), B(0.64, 0.05, 0.52, 0.42, 0.16, 0.3, "#a5714d", r=0), B(0.64, 0.05, 0.52, 0.42, 0.38, 0.3, "#a5714d", r=0)] + move(catface(0.95), 0.42, 0.55, 0.3)
    return q


def snacks():
    """Popcorn, pretzels and lemonade under a striped roof."""
    q = stand("", BERRY, CREAM); y = 0.83
    q += [O(0.13, 0.04, -0.09, 2.6, 0.68, "#c9803a", n=12), O(0.13, 0.04, 0.09, 2.6, 0.69, "#c9803a", n=12)]
    q += [B(0.5, 0.62, 0.42, -0.62, y, 0.22, "#c9384f", r=0.02), B(0.42, 0.36, 0.44, -0.62, y + 0.14, 0.23, "#fff6dc", g="pane", r=0), B(0.56, 0.07, 0.48, -0.62, y + 0.6, 0.22, GOLD, r=0)] + [S(0.045, 0.04, 0.045, -0.79 + (i % 5) * 0.085, y + 0.15 + (i // 5) * 0.06, 0.45, "#fffaf0" if i % 3 else "#ffe08a", n=5) for i in range(10)]
    q += [B(0.04, 0.5, 0.04, 0.05, y, 0.3, OAK, r=0), B(0.36, 0.04, 0.04, 0.05, y + 0.48, 0.3, OAK, r=0)] + [O(0.075, 0.022, 0.05 + s * 0.12, y + 0.34 - i * 0.17, 0.33, "#c9803a", n=9) for s in (-1, 1) for i in range(2)]
    q += [C(0.13, 0.34, 0.62, y, 0.3, "#fff0a0", n=10, g="pane"), C(0.14, 0.05, 0.62, y + 0.34, 0.3, GOLD, n=10), S(0.05, 0.05, 0.05, 0.62, y + 0.39, 0.3, "#ffd52e", n=6), C(0.045, 0.12, 0.4, y, 0.42, "#ffffff", n=7), C(0.045, 0.12, 0.82, y, 0.42, "#ffffff", n=7)]
    return q


def paints():
    """Brushes, little pots and a round mirror."""
    q = stand("", SEA, FOAM); y = 0.83
    q += [F("star", 0.4, 0.4, 0.03, 0, 2.645, 0.68, BERRY, n=1)] + [C(0.055, 0.09, -0.75 + i * 0.16, y, 0.42, c, n=7) for i, c in enumerate((BERRY, GOLD, SEA, "#ffffff", FUR))] + [C(0.07, 0.15, -0.72, y, 0.2, CREAM, n=8)] + [B(0.018, 0.26, 0.018, -0.75 + i * 0.03, y + 0.08, 0.2, "#c98f5a", r=0, e=[0, 0, 10 - i * 10]) for i in range(3)]
    return q + [C(0.19, 0.03, 0.55, y + 0.32, 0.26, GOLD, n=16, e=[90, 0, 0]), C(0.16, 0.03, 0.55, y + 0.32, 0.275, "#dff1f7", n=16, e=[90, 0, 0]), C(0.02, 0.18, 0.55, y, 0.26, GOLD, n=6), C(0.1, 0.02, 0.55, y, 0.26, GOLD, n=10)]


def podium():
    """Low and round, for the half-time show."""
    return [C(1.55, 0.1, 0, 0, 0, GOLD, n=32), C(1.5, 0.14, 0, 0, 0, BERRY, n=32), C(1.18, 0.15, 0, 0, 0, CREAM, n=32), C(1.12, 0.155, 0, 0, 0, "#a83d60", n=32)] + [F("star", 0.26, 0.26, 0.02, math.sin(a) * 1.34, 0.146, math.cos(a) * 1.34, GOLD, n=1, e=[-90, 0, 0]) for a in [i * math.pi / 4 for i in range(8)]]


def tent():
    """The players' bench with a little roof."""
    return [B(2.4, 0.08, 0.36, 0, 0.44, 0, "#e9d2ae", r=0.02), B(0.07, 0.44, 0.3, -1.0, 0, 0, IRON, r=0), B(0.07, 0.44, 0.3, 1.0, 0, 0, IRON, r=0)]


def drum(): return [C(0.3, 0.3, 0, 0, 0, BERRY, n=16), C(0.31, 0.04, 0, 0, 0, GOLD, n=16), C(0.31, 0.04, 0, 0.27, 0, GOLD, n=16), C(0.28, 0.02, 0, 0.3, 0, "#fffaf0", n=16)]


def build():
    P, taps = [], []; ground = [{"r": [-70, -60, 70, 40], "c": "grass"}]
    # Mown in stripes, with a red running track behind.
    for i in range(7): ground.append({"r": [-13.5 + i * 4, -5.4, -11.5 + i * 4, 4.4], "c": "grass2"})
    ground += [{"r": [-19, -8.7, 19, -5.75], "c": "#d08a6c"}]
    for z in (-8.3, -7.45, -6.6): ground.append({"r": [-19, z - 0.025, 19, z + 0.025], "c": "#f6ddc9"})
    ground += [{"r": [-19, -5.85, 19, -5.68], "c": "#f7ecd8"}, {"pts": [[-15.6, -5.6], [-15.6, 4.6]], "w": 1.7, "c": "path"}, {"pts": [[-15.6, -7.6], [-15.6, -16]], "w": 2.2, "c": "path"}]
    def lines(c, **k):
        def bar(x0, z0, x1, z1): ground.append({"r": [min(x0, x1) - 0.045, min(z0, z1) - 0.045, max(x0, x1) + 0.045, max(z0, z1) + 0.045], "c": c, **k})
        X0, X1, Z0, Z1, M = -13.2, 13.2, -5.0, 3.8, -0.8
        for a in ((X0, Z0, X1, Z0), (X0, Z1, X1, Z1), (X0, Z0, X0, Z1), (X1, Z0, X1, Z1), (0, Z0, 0, Z1)): bar(*a)
        for s in (-1, 1): bar(s * 13.2, M - 2.6, s * 10.2, M - 2.6); bar(s * 13.2, M + 2.6, s * 10.2, M + 2.6); bar(s * 10.2, M - 2.6, s * 10.2, M + 2.6)
        n = 28; ring = [[math.cos(2 * math.pi * i / n) * 2.0, M + math.sin(2 * math.pi * i / n) * 2.0] for i in range(n + 1)]; ground.append({"pts": ring, "w": 0.09, "c": c, **k}); ground.append({"pts": [[math.cos(t) * 0.13, M + math.sin(t) * 0.13] for t in [2 * math.pi * i / 10 for i in range(10)]], "c": c, **k})
    lines("#fffdf6", season=WARM); lines("#c98aa0", season=COLD)
    for s in (-1, 1): put(P, goal(s), at=(s * 13.2, -0.8), block=[1.0, 3.4], shadow=False)
    # Seats, the board and the lights.
    put(P, stands(), at=(1.0, -9.1), block=False, shadow=False); wall(P, 1.0, -10.9, 15.2, 4.1); quiet(P, score(), at=(1.0, -13.4))
    for x in (-8.6, 10.6): quiet(P, flood(), at=(x, -14.4))
    put(P, snacks(), at=(-12.4, -7.9), block=[2.1, 0.9]); put(P, paints(), at=(-8.9, -7.9), block=[2.1, 0.9]); put(P, [C(0.17, 0.05, 0, 0.42, 0, BERRY, n=12), C(0.03, 0.42, 0, 0, 0, IRON, n=6), C(0.15, 0.03, 0, 0, 0, IRON, n=10)], at=(-8.9, -6.75), block=False)
    put(P, rail(), at=(11.4, -7.7), block=[1.9, 0.7]); put(P, podium(), at=(6.6, 2.0), id="podium", block=False, shadow=False)
    put(P, tent(), at=(14.9, -6.9), block=[2.4, 0.4])
    put(P, gate(), at=(-15.6, -8.9), block=False, shadow=False)
    for s in (-1, 1): wall(P, -15.6 + s * 1.35, -8.9, 0.9, 0.9)
    put(P, [B(0.36, 0.3, 0.26, 0, 0, 0, "#6fb0e0", r=0.03), B(0.38, 0.07, 0.28, 0, 0.29, 0, "#ffffff", r=0.02)] + [C(0.045, 0.2, -0.5 + i * 0.11, 0, 0.02, c, n=7) for i, c in enumerate((BERRY, SEA, GOLD))], at=(-2.6, -7.9), block=False)
    # A row of little flags along the seats.
    n = 12
    flags = []
    for i in range(3):
        a, b = -6.5 + i * 5.0, -1.5 + i * 5.0; flags += [T(0.012, sag(a, 1.42, 0, b, 1.42, 0, 0.16, 8), "#fffaf0", n=2)] + [F("tri", 0.24, 0.28, 0.02, q[0], q[1] - 0.15, 0, (BERRY, GOLD, SEA2, CREAM)[(j + i) % 4], n=1) for j, q in enumerate(sag(a, 1.42, 0, b, 1.42, 0, 0.16, 8))] + [B(0.05, 1.45, 0.05, a, 0, 0, IRON, r=0)]
    quiet(P, flags + [B(0.05, 1.45, 0.05, 8.5, 0, 0, IRON, r=0)], at=(0, -8.62), id="bunting")  # taken away while she sits behind it
    # What one sees behind: the old hall, more halls, trees and roofs.
    quiet(P, tower(), at=(-13.5, -27)); quiet(P, far_hall(9, 5.0, "#a85c49"), at=(13.5, -25)); quiet(P, far_hall(8, 4.6, BRICK2), at=(-26, -23))
    for x, w, h, c in ((22.5, 3.4, 5.6, "#f3c4cf"), (26.0, 3.0, 7.0, "#f7e2b4"), (29.4, 3.2, 5.2, "#bfd9ee"), (-1.5, 3.2, 6.4, "#e8b9a4"), (2.0, 3.4, 7.4, "#cdb8ee"), (5.4, 3.0, 6.0, "#f7e2b4")): quiet(P, town(w, h, c), at=(x, -27))
    far = [(-10.6, -15.4, 1.15), (-19.2, -10.4, 1.1), (-20.6, -5.0, 1.0), (12.9, -14.2, 1.1), (17.8, -10.0, 1.2), (19.6, -4.6, 1.05), (-6.6, -18.5, 1.3), (9.0, -18.6, 1.3), (-18.6, -16.5, 1.4), (18.8, -17.2, 1.4), (-24.6, -14, 1.4), (24.6, -13.0, 1.4), (-22.4, 1.2, 0.95), (21.4, 1.4, 1.0)]
    for i in range(3): put(P, tree(4.6 + i * 0.4, 1.4 + i * 0.1, i + 1, n=10, tufts=5), many=[[x, z, (j * 73) % 360, k] for j, (x, z, k) in enumerate(far) if j % 3 == i], block=False, season=WARM + COLD)
    put(P, hedge(3.0, 0.9), many=[[-19.4, -8.6, 0, 1], [17.4, -9.0, 0, 1], [20.6, -9.2, 0, 1], [11.4, -10.0, 0, 1], [-8.8, -10.2, 0, 1], [-12.2, -10.2, 0, 1]], block=False, shadow=False); put(P, hedge(3.0, 0.7), many=[[x, 6.0, 0, 1] for x in (-12.6, -8.6, -4.6, -0.6, 3.4, 7.4, 11.4, 15.4)], block=False, shadow=False)
    for x, z in ((-13.7, -9.4), (14.4, -9.0)): put(P, lamp(True), at=(x, z), block=False)
    r = random.Random(5)
    for c in ("#f0954a", "#c9503f", "#f3c04f"): quiet(P, [F("leaf", 0.3, 0.3, 0.012, 0, 0.05, 0, c, n=2, e=[-66, 0, 30])], many=[[round(r.uniform(-18, 18), 2), round(r.choice((-8.6 + r.random() * 3, 3.9 + r.random() * 1.6)), 2), r.randrange(-60, 60), round(r.uniform(0.6, 1.0), 2)] for _ in range(34)], season=FALL)
    put(P, snowheap(0.8), many=[[-17.4, -5.0, 0, 1], [16.6, -3.6, 40, 1.1], [-10.6, 5.2, 0, 0.8], [9.8, 5.2, 0, 0.9]], block=False, shadow=False, season=COLD)
    lamps = [{"at": [x, 2.4, z], "r": 7.0, "col": "#fff0cc"} for x, z in ((-11, -4.5), (-4, -4.5), (3, -4.5), (10, -4.5), (-6, 1.5), (6, 1.5))] + [{"at": [-15.6, 2.3, -8.0], "r": 3.6}]
    def do(i, label, icon, at, box, stand_, act=None, **k): taps.append({"id": i, "label": label, "icon": icon, "at": at, "box": box, "stand": stand_, "act": act or i, **k})
    do("campus", "Campus", "cu-campus", [-15.6, 0, -9.0], [1.7, 2.8, 0.5], [-15.6, -8.0], "go:campus.field", far=14)
    do("snack", "Snacks", "fd-pretzel", [-12.4, 0, -7.8], [1.9, 2.3, 0.8], [-12.4, -6.85]); do("paint", "Face paint", "fd-paint", [-8.9, 0, -7.8], [1.9, 2.3, 0.8], [-8.2, -6.4])
    do("cheer", "Cheer squad", "fd-pom", [-4.2, 0, -6.5], [2.6, 1.6, 0.9], [-4.2, -5.3]); do("stands", "The stands", "fd-paw", [1.0, 0.5, -9.0], [2.6, 1.3, 0.8], [1.0, -8.0])
    do("play", "Play", "fd-soccer", [1.2, 0, -1.6], [1.4, 0.9, 1.2], [0.2, -0.9]); do("band", "The band", "fd-drum", [5.6, 0, -6.6], [2.8, 1.7, 0.9], [5.6, -5.4]); do("mascot", "Be Dean", "cu-dean", [11.4, 0, -7.6], [1.8, 1.9, 0.8], [11.0, -6.6]); do("show", "Half-time show", "fd-show", [6.6, 0, 2.0], [2.6, 1.3, 1.6], [6.6, 3.5])
    taps.append({"id": "bench", "label": "Sit down", "at": [14.9, 0, -6.9], "box": [2.3, 0.8, 0.5], "stand": [14.9, -6.1], "act": "sit", "seat": {"p": [14.5, 0.5, -6.86], "ry": 0}})
    return {"id": "field", "name": "Game day", "icon": "fd-soccer", "kind": "street", "area": [-17.0, -8.3, 16.4, 4.9], "view": {"tall": 10.6, "wide": 5.6, "pitch": 9, "y": 3.6, "portrait": {"tall": 12.0, "wide": 5.2, "pitch": 10.5, "y": 3.9}}, "sky": {"haze": [16, 36, 0.4], "horizon": -44, "sun": [0.2, 0.34], "far": 80},
            "arrive": {"start": {"at": [-2.6, -3.4]}, "campus": {"at": [-15.6, -6.6]}}, "ground": ground, "props": P, "taps": taps, "lamps": lamps}


if __name__ == "__main__":
    finish("field.json", build())
