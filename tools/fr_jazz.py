"""The jazz club: a small cellar with stone arches, a low stage and a band that always has room for one more. Run by itself: python3 tools/fr_jazz.py
Stage on the left, door in the right arch, counter at the right wall. Playing along is in src/places/fr-jazz.ts and src/world/france/jam.ts."""
import math, os
from townkit import *
import townkit

props, taps = [], []
def put(parts=None, **k): props.append(prop(parts, **k))
def quiet(parts=None, **k): props.append(prop(parts, block=False, shadow=False, **k))
def wall(x, z, w, d): props.append(prop([B(0.1, 0.1, 0.1, 0, -0.5, 0, "wood")], at=(x, z), block=[w, d], shadow=False))
def tap(id, label, icon, x, z, box, act, stand=None, y=0, **k): taps.append({"id": id, "label": label, **({"icon": icon} if icon else {}), "at": [x, y, z], "box": box, **({"stand": stand} if stand else {}), "act": act, **k})
W, DP, HH = 7.4, 5.4, 3.3; Z = -DP / 2; SX0, SX1, SZ0, SZ1, SY = -3.7, 0.95, Z, -0.55, 0.2
ROCK, ROCK2, ROCK3, WINE, PLUM, GOLD, OAK, OAK2, INK = "#c9a98a", "#b8957a", "#dcc2a4", "#8e2440", "#4a2140", "#e6b450", "#a86a42", "#7c4a30", "#231a2c"

# ---------- stone arches: each stone by itself, a dark hollow behind, warm light from below ----------
def arch(x, inner, light="#ffb35e"):
    p = [B(2.0, 1.75, 0.03, x, 0, Z + 0.02, inner), F("half", 2.0, 2.0, 0.03, x, 1.75, Z + 0.02, inner, n=16)]
    for i in range(11):
        a = math.radians(-90 + 180 * (i + 0.5) / 11); p.append(B(0.31, 0.36, 0.26, x + math.sin(a) * 1.17, 1.75 + math.cos(a) * 1.17 - 0.18, Z + 0.13, (ROCK, ROCK3, ROCK2)[i % 3], r=0.02, e=[0, 0, -math.degrees(a)]))
    return p + [H(1.3, x, 1.25, Z + 0.07, light, b=1.5, n=16)]
stones = [B(W, 0.3, 0.12, 0, 0, Z + 0.06, ROCK2), B(W, 0.18, 0.2, 0, HH - 0.18, Z + 0.1, ROCK3)]
for x in (-3.6, -1.235, 1.235, 3.6):
    for j in range(6): stones.append(B(0.44 if j % 2 else 0.36, 0.28, 0.3 if j % 2 else 0.26, x, 0.02 + j * 0.29, Z + 0.14, (ROCK3, ROCK, ROCK2)[(j + int(x * 3)) % 3], r=0.02 if abs(x) < 2 else 0))
    stones.append(B(0.54, 0.12, 0.36, x, 1.74, Z + 0.17, ROCK3, r=0.015))
for s in (-1, 1): stones += [B(0.1, 0.3, DP, s * (W / 2 - 0.05), 0, 0, ROCK2, r=0), B(0.12, 0.18, DP, s * (W / 2 - 0.06), HH - 0.18, 0, ROCK3, r=0)] + [B(0.24, 0.29, 0.4 if j % 2 else 0.32, s * (W / 2 - 0.1), 0.02 + j * 0.29, z, (ROCK3, ROCK, ROCK2)[(j + (z > 0)) % 3], r=0) for z in (-0.9, 1.9) for j in range(10)]
quiet(stones + arch(-2.42, "#6b2038", "#ff9f5e") + arch(0, "#5d2342", "#ff8f6e") + arch(2.42, "#4a3a4c", "#ffc27a"), at=(0, 0))

# velvet behind the band, drawn aside
def velvet(x0, x1, y0, y1, z, c, folds, amp=0.05):
    n = folds * 4 + 1; pts = [[x0 + (x1 - x0) * i / (n - 1), y, z + math.sin(i / (n - 1) * folds * 2 * math.pi) * amp] for y in (y1, (y0 + y1) / 2, y0) for i in range(n)]
    return {"s": "cloth", "d": [0.012], "c": c, "n": n, "pts": pts, "f": "velvet"}
quiet([velvet(-3.35, -1.5, SY, 2.3, Z + 0.12, "#a3273f", 7), velvet(-0.9, 0.9, SY, 2.3, Z + 0.12, "#a3273f", 7), B(1.96, 0.05, 0.05, -2.42, 2.3, Z + 0.12, GOLD), B(1.96, 0.05, 0.05, 0, 2.3, Z + 0.12, GOLD)], at=(0, 0))
quiet([F("moon", 0.8, 0.8, 0.05, 0, 0, 0, "#ffd98a", g="glow", n=10), H(1.0, 0, 0, 0.05, "#ffc46a"), *[F("star", 0.13, 0.13, 0.03, a, b, 0, "#ffe9b8", g="glow", n=2) for a, b in ((-0.5, 0.3), (0.48, 0.2), (0.3, -0.4), (-0.42, -0.25))]], at=(-0.02, 1.98, Z + 0.24), id="moon")

# ---------- stage ----------
sw, sd = SX1 - SX0, SZ1 - SZ0; sx, sz = (SX0 + SX1) / 2, (SZ0 + SZ1) / 2
quiet([B(sw, SY, sd, 0, 0, 0, OAK2), B(sw + 0.02, 0.03, sd + 0.05, 0, SY - 0.03, 0.02, "#c98f5e", f="woody"), B(sw, 0.025, 0.02, 0, 0.09, sd / 2 + 0.005, GOLD)] + [S(0.035, 0.035, 0.035, -sw / 2 + 0.25 + i * 0.32, 0.03, sd / 2 + 0.03, "#ffe2a8", n=6, g="glow") for i in range(14)] + [H(0.5, -sw / 2 + 0.6 + i * 0.95, 0.05, sd / 2 + 0.16, "#ffb35e", b=0.24, n=10, flat=True) for i in range(5)], at=(sx, sz))
quiet([C(1.25, 0.012, 0, SY + 0.003, 0, "#7a2440", n=28, sc=[1, 1, 0.55]), C(1.1, 0.012, 0, SY + 0.008, 0, "#c98a5a", n=28, sc=[1, 1, 0.55]), C(1.02, 0.012, 0, SY + 0.012, 0, "#8e2f48", n=28, sc=[1, 1, 0.55])], at=(-1.2, -1.55))
# upright piano, side on, with candles
PX, PZ = -2.98, -1.45
piano = [B(1.42, 1.16, 0.3, 0, 0, -0.2, "#5a2c2a", r=0.02, f="gloss"), B(1.48, 0.05, 0.38, 0, 1.16, -0.18, "#6e3834", r=0.015, f="gloss"), B(1.42, 0.13, 0.32, 0, 0.6, 0.1, "#5a2c2a", r=0.02, f="gloss"), B(1.26, 0.025, 0.17, 0, 0.73, 0.15, "#fff8ec"), B(0.014, 0.03, 0.105, -0.55, 0.745, 0.11, INK, rep=[16, 0.073, 0, 0]), B(1.3, 0.12, 0.03, 0, 0.76, 0.03, "#a3273f"), B(0.5, 0.3, 0.02, 0, 0.88, 0.0, "#fff6e2", e=[-14, 0, 0]), *[B(0.4, 0.008, 0.01, 0, 0.95 + i * 0.055, 0.012 - i * 0.012, "#6b5a60") for i in range(4)], *[B(0.08, 0.6, 0.08, s * 0.66, 0, 0.2, "#6e3834", r=0.02) for s in (-1, 1)], *[q for s in (-1, 1) for q in (T(0.012, [[s * 0.52, 1.0, -0.05], [s * 0.52, 0.97, 0.08], [s * 0.52, 1.03, 0.1]], GOLD, n=3), C(0.03, 0.012, s * 0.52, 1.03, 0.1, GOLD, n=8), C(0.013, 0.08, s * 0.52, 1.04, 0.1, "#fff6e2", n=6), S(0.012, 0.024, 0.012, s * 0.52, 1.12, 0.1, "#ffe2a0", n=6, g="glow"), H(0.22, s * 0.52, 1.14, 0.12, "#ffb95e", n=10))]]
quiet(move(piano, PX, SY, PZ, 1, 68)); wall(PX, PZ, 0.6, 1.4)
ST = (PX + 0.72, PZ + 0.29); quiet([C(0.17, 0.05, 0, 0.42, 0, "#a3273f", n=14, f="velvet"), C(0.03, 0.4, 0, 0.02, 0, INK, n=8), C(0.17, 0.03, 0, 0, 0, INK, n=12)], at=(ST[0], SY, ST[1]))
# drums: brushes lie on the snare
DX, DZ = -1.42, -1.5
def drum(rad, h, x, y, z, c, tilt=0): return [C(rad, h, x, y, z, c, n=18, f="gloss", e=[tilt, 0, 0]), C(rad * 1.02, 0.02, x, y + h - 0.01, z, "#e4dccb", n=18, e=[tilt, 0, 0]), C(rad * 0.97, 0.012, x, y + h + 0.006, z, "#fbf4e6", n=18, e=[tilt, 0, 0])]
quiet([C(0.29, 0.34, 0, 0.12, 0.12, "#2f5f73", n=24, e=[90, 0, 0], f="gloss"), C(0.275, 0.35, 0, 0.12, 0.12, "#fbf4e6", n=24, e=[90, 0, 0]), O(0.285, 0.018, 0, 0.29, 0.3, GOLD, n=24), F("moon", 0.24, 0.24, 0.012, 0, 0.29, 0.31, "#2f5f73"), *drum(0.17, 0.12, 0.36, 0.52, -0.1, "#2f5f73"), C(0.014, 0.52, 0.36, 0, -0.1, "#c9c3d6", n=6), *drum(0.2, 0.3, -0.42, 0.16, -0.16, "#2f5f73"), *[C(0.01, 0.2, -0.42 + math.sin(a) * 0.18, 0, -0.16 + math.cos(a) * 0.18, "#c9c3d6", n=5) for a in (0, 2.1, 4.2)], *drum(0.13, 0.14, 0.02, 0.62, 0.05, "#2f5f73", 12), C(0.012, 1.02, -0.52, 0, 0.18, "#c9c3d6", n=6), C(0.25, 0.012, -0.52, 1.0, 0.18, GOLD, n=22, e=[14, 0, -8], f="metal"), S(0.045, 0.02, 0.045, -0.52, 1.0, 0.18, GOLD, n=10), C(0.012, 0.86, 0.66, 0, 0.1, "#c9c3d6", n=6), C(0.17, 0.01, 0.66, 0.84, 0.1, GOLD, n=20, f="metal"), C(0.17, 0.01, 0.66, 0.87, 0.1, "#ffd98a", n=20, f="metal"), *[T(0.007, [[0.28, 0.66, -0.12 + i * 0.06], [0.5, 0.67, -0.02 + i * 0.05]], "#fff6e2", n=2) for i in range(2)]], at=(DX, SY, DZ)); wall(DX, DZ, 1.5, 0.7)
quiet([C(0.15, 0.05, 0, 0.42, 0, "#a3273f", n=12), C(0.03, 0.4, 0, 0.02, 0, INK, n=6), C(0.16, 0.03, 0, 0, 0, INK, n=10)], at=(DX + 0.05, SY, DZ - 0.5))
# double bass
BX_, BZ = 0.0, -1.25
bass = [S(0.27, 0.27, 0.1, 0, 0.12, 0, "#b5642f", n=18), S(0.2, 0.22, 0.095, 0, 0.6, 0, "#b5642f", n=16), S(0.17, 0.26, 0.09, 0, 0.38, 0, "#b5642f", n=14), S(0.235, 0.235, 0.075, 0, 0.155, 0.034, "#cf7f42", n=18), S(0.17, 0.19, 0.075, 0, 0.63, 0.03, "#cf7f42", n=16), S(0.14, 0.24, 0.075, 0, 0.4, 0.028, "#cf7f42", n=14), C(0.012, 0.14, 0, 0, 0, INK, n=6), B(0.055, 0.78, 0.045, 0, 0.92, 0.03, "#7c3f22", r=0.012), B(0.05, 0.98, 0.02, 0, 0.74, 0.1, INK, r=0.005), S(0.04, 0.05, 0.05, 0, 1.68, 0.02, "#7c3f22", n=10), O(0.03, 0.014, 0, 1.76, 0.03, "#7c3f22", n=10, e=[0, 90, 0]), *[C(0.008, 0.07, s * 0.05, 1.6 + i * 0.05, 0.03, GOLD, n=5, e=[0, 0, 90]) for s in (-1, 1) for i in range(2)], B(0.12, 0.13, 0.015, 0, 0.42, 0.115, "#f0c491"), B(0.05, 0.22, 0.02, 0, 0.17, 0.115, INK), *[B(0.0035, 1.36, 0.0035, (i - 1.5) * 0.011, 0.33, 0.128, "#fff6e2") for i in range(4)], *[T(0.006, [[s * 0.1, 0.5, 0.105], [s * 0.085, 0.45, 0.108], [s * 0.11, 0.38, 0.11], [s * 0.095, 0.33, 0.11]], "#4a2418", n=4) for s in (-1, 1)]]
quiet(bass, at=(BX_, SY, BZ), id="bass"); wall(BX_, BZ, 0.5, 0.4)
# microphone in front, tall and round, as they were
quiet([C(0.14, 0.02, 0, 0, 0, INK, n=14), C(0.011, 1.16, 0, 0.02, 0, "#d8d6e6", n=7), S(0.055, 0.075, 0.05, 0, 1.16, 0, "#d8d6e6", n=12, f="metal"), B(0.11, 0.012, 0.09, 0, 1.2, 0, INK, rep=[3, 0, 0.03, 0]), B(0.016, 0.13, 0.1, 0, 1.17, 0, "#fff", r=0.004)], at=(-0.95, SY, SZ1 - 0.22), id="mic")

# ---------- lamps over the stage, and light that can change color ----------
for i, x in enumerate((-2.5, -1.0, 0.45)): quiet([C(0.01, 0.62, 0, 0.18, 0, INK, n=5), L([[0.03, 0.2], [0.07, 0.17], [0.17, 0.03], [0.18, 0]], "#2f5f73", seg=16), S(0.055, 0.05, 0.055, 0, -0.01, 0, "#fff0c0", n=10, g="glow"), H(0.62, 0, 0, 0.1, "#ffc27a", n=14)], at=(x, 2.5, -0.95))

# ---------- the door in the right arch: steps go up behind it ----------
OX = 2.42
quiet([*[B(1.3, 0.17 * (i + 1), 0.05, 0, 0, 0.16 - i * 0.025, ("#d8bfa0", "#c9ad8c")[i % 2]) for i in range(6)], B(1.3, 0.9, 0.02, 0, 1.0, 0.03, "#3f4f86"), F("half", 1.3, 1.3, 0.02, 0, 1.9, 0.03, "#3f4f86", n=14), F("moon", 0.2, 0.2, 0.02, 0.28, 1.95, 0.05, "#fff0c0", g="glow"), *[S(0.012, 0.012, 0.01, a, b, 0.05, "#fff6e2", n=5, g="glow") for a, b in ((-0.3, 1.8), (-0.1, 2.15), (-0.42, 1.45), (0.1, 1.6))], T(0.022, [[-0.6, 0.55, 0.2], [0.6, 1.5, 0.06]], INK, n=2), *[B(0.018, 0.62, 0.018, -0.5 + i * 0.25, 0.06 + i * 0.19, 0.19 - i * 0.03, INK) for i in range(5)],
       C(0.013, 0.2, -0.86, 1.5, 0.28, GOLD, n=6, e=[60, 0, 0]), C(0.07, 0.15, -0.86, 1.5, 0.4, "#fff0c0", top=0.1, n=6, g="glow"), K(0.12, 0.09, -0.86, 1.65, 0.4, INK, n=6), H(0.6, -0.86, 1.58, 0.45, "#ffc27a", n=12)], at=(OX, 0, Z)); quiet([B(1.3, 0.012, 0.62, 0, 0, 0, "#8e2f48"), B(1.36, 0.008, 0.68, 0, 0, 0, GOLD)], at=(OX, Z + 0.62))

# ---------- the counter: lemonade, cordials, a gramophone ----------
KX, KZ = 3.32, -0.35
counter = [B(1.9, 0.96, 0.5, 0, 0, 0, PLUM, r=0.02, f="gloss"), B(2.0, 0.05, 0.62, 0, 0.96, 0.02, "#d9a566", r=0.015, f="woody"), B(1.96, 0.05, 0.05, 0, 0.18, 0.3, GOLD), *[B(0.5, 0.56, 0.02, -0.62 + i * 0.62, 0.26, 0.255, "#6b3358", r=0.02) for i in range(3)]]
for i, (c, c2) in enumerate((("#c94f7a", "#ffb3c8"), ("#f0a63c", "#ffe08a"), ("#6f9f5a", "#c9e8a4"))): counter += [L([[0.04, 0], [0.048, 0.02], [0.048, 0.17], [0.018, 0.23], [0.018, 0.29], [0.024, 0.3]], c, seg=10, p=(-0.75 + i * 0.14, 1.01, -0.1)), B(0.06, 0.07, 0.01, -0.75 + i * 0.14, 1.06, -0.05, "#fff6e2"), C(0.02, 0.03, -0.75 + i * 0.14, 1.31, -0.1, GOLD, n=8)]
counter += [L([[0.07, 0], [0.1, 0.05], [0.1, 0.17], [0.07, 0.25], [0.085, 0.28]], "#ffe58a", seg=14, p=(-0.22, 1.01, 0)), T(0.012, [[-0.13, 1.24, 0], [-0.06, 1.2, 0], [-0.06, 1.1, 0], [-0.12, 1.07, 0]], "#fff6e2", n=4), *[q for i in range(2) for q in (C(0.032, 0.11, -0.02 + i * 0.1, 1.01, 0.12, "#ffd98a", top=0.038, n=10), C(0.004, 0.16, -0.01 + i * 0.1, 1.05, 0.12, "#ff6f8f", n=4, e=[0, 0, -10]), S(0.018, 0.018, 0.006, 0.015 + i * 0.1, 1.11, 0.12, "#ffe03c", n=8))]]
counter += [B(0.34, 0.12, 0.32, 0.6, 1.01, -0.02, OAK, r=0.015, f="woody"), C(0.14, 0.015, 0.6, 1.13, -0.02, INK, n=20), C(0.05, 0.02, 0.6, 1.135, -0.02, "#c94f7a", n=12), T(0.016, [[0.6, 1.14, -0.16], [0.6, 1.34, -0.18], [0.62, 1.4, -0.08]], GOLD, n=4)]
quiet(move(counter, KX, 0, KZ, 1, -90)); wall(KX, KZ, 0.7, 2.1)
quiet([L([[0.02, 0], [0.03, 0.08], [0.07, 0.2], [0.17, 0.33], [0.24, 0.37]], GOLD, seg=16, f="metal"), L([[0.025, 0.09], [0.06, 0.2], [0.15, 0.32]], "#a86a1f", seg=16)], at=(KX + 0.03, 1.36, KZ + 0.62), id="horn")
quiet(move([B(1.5, 0.05, 0.22, 0, 1.75, 0, OAK, f="woody"), B(1.5, 0.05, 0.22, 0, 2.2, 0, OAK, f="woody"), *[L([[0.035, 0], [0.042, 0.02], [0.042, 0.14], [0.016, 0.2], [0.016, 0.25]], ("#c94f7a", "#f0a63c", "#6f9f5a", "#5a9bf0", "#b48ae0")[i % 5], seg=8, p=(-0.62 + i * 0.155, 1.8 + 0.45 * (i % 2), 0)) for i in range(9)]], W / 2 - 0.2, 0, KZ, 1, -90), at=(0, 0))

# ---------- tables with little lamps ----------
def tab(x, z, i):
    put([C(0.3, 0.03, 0, 0.72, 0, "#fbf4ea", n=20, f="marble"), O(0.3, 0.014, 0, 0.735, 0, GOLD, n=20, e=[90, 0, 0]), C(0.03, 0.7, 0, 0.02, 0, INK, n=7), C(0.17, 0.025, 0, 0, 0, INK, n=12), C(0.05, 0.02, 0, 0.75, 0, GOLD, n=10), C(0.012, 0.12, 0, 0.77, 0, GOLD, n=6), L([[0.05, 0.12], [0.1, 0]], "#ffb35e", seg=12, p=(0, 0.87, 0), g="glow"), H(0.5, 0, 0.92, 0.06, "#ff9f5e", n=12)], at=(x, z), block=[0.5, 0.5], id=f"lamp{i}")
def seat(x, z, ry): quiet(move([C(0.18, 0.05, 0, 0.42, 0, "#a3273f", n=14, f="velvet"), T(0.016, [[-0.17, 0.44, -0.08], [-0.16, 0.78, -0.17], [0, 0.88, -0.2], [0.16, 0.78, -0.17], [0.17, 0.44, -0.08]], OAK2, n=4), T(0.012, [[-0.1, 0.46, -0.15], [0, 0.72, -0.19], [0.1, 0.46, -0.15]], OAK2, n=4), *[C(0.016, 0.44, a * 0.12, 0, b * 0.12, OAK2, n=5) for a in (-1, 1) for b in (-1, 1)]], 0, 0, 0, 1, ry), at=(x, z))
tab(-2.35, 1.0, 0); seat(-2.98, 1.02, 150); tab(2.75, 1.75, 1); seat(2.12, 1.78, 160); wall(-2.98, 1.02, 0.4, 0.4)
# pictures between the arches: a horn, keys, a night street
for i, (x, c) in enumerate(((-1.235, "#2f5f73"), (1.235, "#c94f3a"))): quiet([B(0.4, 0.52, 0.03, 0, 0, 0, GOLD), B(0.34, 0.46, 0.02, 0, 0.03, 0.012, c), *([K(0.09, 0.16, 0, 0.1, 0.025, "#ffd98a", n=12, e=[180, 0, 0]), T(0.012, [[0, 0.24, 0.03], [0.02, 0.4, 0.03], [-0.06, 0.42, 0.03]], "#ffd98a", n=4)] if i == 0 else [B(0.045, 0.3, 0.01, -0.12 + j * 0.06, 0.1, 0.026, "#fff6e2" if j % 2 == 0 else INK) for j in range(5)])], at=(x, 2.35, Z + 0.32), id=f"pic{i}")

# ---------- taps ----------
tap("piano", "Play the piano", "fq-piano", PX + 0.3, PZ + 0.1, [1.1, 1.4, 1.2], "piano", [ST[0] + 0.25, -0.35], y=SY, face=250)
tap("brushes", "Play the brushes", "fq-brushes", DX, DZ, [1.3, 1.25, 0.8], "brushes", [DX + 0.1, -0.35], y=SY)
tap("bass", "Play the bass", "fq-bass", BX_, BZ, [0.7, 1.8, 0.6], "bass", [BX_, -0.35], y=SY)
tap("sax", "Play the saxophone", "f-sax", 0.55, -1.1, [0.6, 1.5, 0.6], "sax", [0.6, -0.35], y=SY)
tap("out", "Go outside", "go-out", OX, Z + 0.3, [1.4, 2.4, 0.4], "go:fr-quarter.fr-jazz", [OX, Z + 0.95])
tap("sip", "Have a lemonade", "fq-lemonade", KX - 0.1, KZ - 0.35, [0.7, 1.5, 0.8], "sip", [KX - 0.85, KZ - 0.2], face=90)
tap("horn", "Wind the gramophone", None, KX - 0.05, KZ + 0.62, [0.7, 1.8, 0.6], "horn", [KX - 0.85, KZ + 0.6], face=90)
tap("mic", "Sing a line", None, -0.95, SZ1 - 0.22, [0.4, 1.7, 0.4], "mic", [-0.95, -0.2], face=0)
tap("moon", "Change the light", None, 0, Z + 0.2, [1.1, 0.9, 0.3], "moon", [0.7, -0.3], y=1.75)
tap("lamp0", "Sit and listen", "seat", -2.98, 1.02, [0.5, 1.0, 0.5], "sit", [-2.7, 1.55], seat={"p": [-2.96, 0.48, 1.05], "ry": 150})
tap("lamp1", "Turn the little lamp", None, 2.75, 1.75, [0.6, 1.1, 0.6], "lamp", [2.3, 1.2])
tap("dance", "Dance to the band", "dance", 0.55, 1.3, [1.2, 0.3, 0.8], "dance", [0.55, 1.2])
for i, x in enumerate((-1.235, 1.235)): tap(f"pic{i}", "Look at the picture", None, x, Z + 0.32, [0.5, 0.6, 0.2], "pic", [x, -0.3], y=2.35)
lamps = [{"at": [-2.5, 2.3, -0.9], "r": 3.2, "col": "#ffb066", "always": True}, {"at": [-0.9, 2.3, -0.8], "r": 3.4, "col": "#ff9f7a", "always": True}, {"at": [0.6, 2.2, -0.9], "r": 3.0, "col": "#ffb066", "always": True}, {"at": [2.4, 1.9, -1.9], "r": 2.8, "col": "#ffc98a", "always": True}, {"at": [2.9, 1.8, -0.2], "r": 2.8, "col": "#ffb98a", "always": True}, {"at": [0.2, 2.3, 1.4], "r": 3.6, "col": "#e8a0b0", "always": True}]
place = {"id": "fr-jazz", "name": "Jazz club", "icon": "f-sax", "kind": "room", "area": [-3.4, -2.4, 3.4, 2.4], "room": {"w": W, "d": DP, "h": HH, "wall": "#a5836a", "wall2": "#957259", "wallPat": "fieldstone", "floor": "#7a5140", "floor2": "#8a5f4a", "floorPat": "herringbone", "trim": "#6b4434"}, "view": {"tall": 4.4, "wide": 4.6, "pitch": 12, "y": 1.35, "portrait": {"tall": 5.4, "wide": 3.5, "pitch": 12, "y": 1.45}},
         "arrive": {"start": {"at": [0.75, 0.55]}}, "lamps": lamps, "taps": taps, "props": props}
townkit.BASIC = townkit.BASIC + tuple({t["icon"] for t in taps if "icon" in t})
if __name__ == "__main__": save(os.path.join(os.path.dirname(__file__), "../src/data/places/fr-jazz.json"), place)
