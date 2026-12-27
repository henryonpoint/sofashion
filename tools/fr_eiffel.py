"""The Eiffel Tower across the river: what stands still. Run by itself: python3 tools/fr_eiffel.py
Near bank z -4.9…4.6 (she walks here), the river z -5…-16.5, the far bank with the tower at 0,-27. A bridge at x 9 leads over. From x 26 on there is only the far bank, seen from the boat: palace of glass, station with clocks, cathedral. The tower itself, the water and the boats are in src/world/france."""
from fr_riverkit import *

r = random.Random(11); u = r.uniform
props, taps, lamps = [], [], []
def tap(id, label, icon, x, z, box, act, stand=None, y=0, **k): taps.append({"id": id, "label": label, **({"icon": icon} if icon else {}), "at": [x, y, z], "box": box, **({"stand": stand} if stand else {}), "act": act, **k})
NEAR, FAR, W0 = -4.95, -16.6, -0.72
BR = 9.0

# ---------- ground ----------
oval = lambda x, z, a, b, n=18: [[round(x + math.sin(i * 2 * math.pi / n) * a, 2), round(z + math.cos(i * 2 * math.pi / n) * b, 2)] for i in range(n)]
ground = [
    {"r": [-70, NEAR, 34, 40], "c": "#efdfc4"},
    {"r": [-70, NEAR, 34, -3.5], "c": "#e2cfae"}, {"r": [-70, 4.4, 34, 40], "c": "grass"}, {"r": [-70, 4.25, 34, 4.42], "c": "#fff4e0"},
    {"r": [-70, -70, 170, FAR], "c": "grass"}, {"r": [-70, -18.3, 170, FAR], "c": "#efdfc4"},
    {"pts": [[-3.3, -40], [-2.4, -18], [2.4, -18], [3.3, -40]], "c": "#f1e2c8"}, {"r": [-8.4, -21.9, 11.4, -18.2], "c": "#f1e2c8"},
    {"pts": oval(3.6, 0.2, 3.7, 2.3), "c": "#d9e6a8"}, {"pts": oval(3.6, 0.2, 3.5, 2.12), "c": "grass"}, {"pts": oval(-12.2, 0.4, 3.3, 1.8), "c": "#d9e6a8"}, {"pts": oval(-12.2, 0.4, 3.1, 1.62), "c": "grass"}, {"pts": oval(18.4, 0.2, 3.4, 1.7), "c": "#d9e6a8"}, {"pts": oval(18.4, 0.2, 3.2, 1.52), "c": "grass"},
]

# ---------- far bank: quay wall, trees, lamps ----------
for x in range(-60, 168, 9):
    q = [B(9.02, -W0 + 0.02, 0.4, 0, W0, 0, STONE2), B(9.02, 0.12, 0.5, 0, 0, 0.02, CREAM), row(B(1.4, 0.03, 0.02, -3.7, W0 + 0.36, 0.205, "#cfb68c"), 5, 1.86)]
    quiet(props, q, at=(x + 4.5, FAR + 0.1))
for x in (-12.4, -6.2, 6.2, 12.6, 19, 26, 33, 41, 51, 61, 73, 83, 93, 103, 113, 123): quiet(props, lamp(2.7, True), at=(x, FAR - 0.5))
for i, x in enumerate((-24.5, -20.5, -16.6, -12.9, -9.3, 9.6 + 3.2, 16.4, 20.2)):
    quiet(props, tree(4.7 + (i % 3) * 0.35, 1.7, i, 9), at=(x, -19.4 - (i % 2) * 0.7))
for i, x in enumerate((-15.4, -11.2, -7.4, 7.6, 11.6, 15.6)): quiet(props, tree(5.2 + (i % 2) * 0.5, 1.9, i + 20, 8), at=(x, -27.5 - (i % 3)))
# Low hedges and flowers along the lawn in front of the tower.
for s in (-1, 1):
    quiet(props, [B(4.4, 0.42, 0.5, 0, 0, 0, "hedge"), row(S(0.16, 0.13, 0.16, -2.0, 0.34, 0.16, "#f0627f", n=6), 7, 0.66), row(S(0.14, 0.12, 0.14, -1.67, 0.36, 0.2, "#fff0d6", n=6), 6, 0.66)], at=(s * 5.4, -20.4) if s < 0 else (10.4, -21.6))
# ---------- houses at both sides, and the hill with its white domes far away ----------
quiet(props, house(8.4, 4, STONE, RED), at=(-21.6, -23)); quiet(props, house(7.0, 5, "#f8ead0", NAVY), at=(-29.6, -23.4)); quiet(props, house(9, 4, "#f1dcb8", "#5f9a7d"), at=(-38, -23))
quiet(props, house(7.4, 5, "#f8ead0", NAVY), at=(22.6, -23.2)); quiet(props, house(8.6, 4, STONE, RED), at=(31, -22.8)); quiet(props, house(7.2, 5, "#f1dcb8", "#5f9a7d"), at=(39.4, -23.2))
city = []
for i in range(60):
    x = round(-62 + i * 3.5 + u(-0.5, 0.5), 1); h = round(u(3.4, 5.4), 1); w = round(u(3.0, 3.8), 1); c = r.choice(("#fbecd6", "#f7e2cc", "#f6e8c8", "#f5dcd0")); city.append((x, [B(w, h, 1, 0, 0, 0, c), B(w * 0.96, 0.9, 0.8, 0, h, 0, r.choice(("#93a6c6", "#a3b3d0", "#8c9cc0"))), row(B(0.34, 0.44, 0.3, -w * 0.3, h + 0.12, 0.4, c), 3, w * 0.3), B(0.3, 1.0, 0.3, w * 0.36, h + 0.5, 0, "#e6a583"), row(B(0.3, 0.42, 0.05, -w * 0.32, h * 0.45, 0.5, "#ffdf9c", g="pane"), 4, w * 0.21), row(B(0.3, 0.42, 0.05, -w * 0.32, h * 0.72, 0.5, "#ffdf9c", g="pane"), 4, w * 0.21)]))
for x, q in city: quiet(props, q, at=(x, -46))
quiet(props, [D(11, 5.5, 3, 0, 0, 0, "#b9cfb4", n=14), D(7, 4, 3, 8, 0, 0.4, "#c5d6bb", n=12)] + move([B(3, 1.6, 1, 0, 0, 0, CREAM), C(0.85, 1.3, 0, 1.6, 0, CREAM, n=12), D(0.95, 1.7, 0.95, 0, 2.9, 0, CREAM, n=12), C(0.12, 0.5, 0, 4.5, 0, CREAM, n=6)] + [m for s in (-1, 1) for m in (C(0.38, 1.0, s * 1.25, 1.5, 0.1, CREAM, n=9), D(0.42, 0.85, 0.42, s * 1.25, 2.5, 0.1, CREAM, n=9))], 0, 5.0, 0.5, 1.0), at=(25, -52))

# ---------- the bridge ----------
L_ = NEAR - FAR; N = 14; hump = lambda t: 1.5 * math.sin(math.pi * t) ** 0.85 if 0 < t < 1 else 0
br = []
for i in range(N):
    a, b = i / N, (i + 1) / N; ya, yb = hump(a), hump(b); z = NEAR - L_ * (a + b) / 2; ln = math.hypot(L_ / N, yb - ya); e = math.degrees(math.atan2(yb - ya, L_ / N)); m = (ya + yb) / 2
    br += [B(2.7, 0.24, ln + 0.05, 0, m - 0.25, z, "#efdcb8", e=[e, 0, 0]), B(0.1, 0.12, ln + 0.05, -1.25, m + 0.62, z, CREAM, e=[e, 0, 0]), B(0.1, 0.12, ln + 0.05, 1.25, m + 0.62, z, CREAM, e=[e, 0, 0]), B(0.1, 0.62, 0.07, -1.25, m, z, STONE, e=[0, 0, 0]), B(0.1, 0.62, 0.07, 1.25, m, z, STONE), B(0.1, 0.62, 0.07, -1.25, m, z + L_ / N / 2, STONE), B(0.1, 0.62, 0.07, 1.25, m, z + L_ / N / 2, STONE)]
for t in (0.13, 0.87): br += [B(3.0, hump(t) + 0.5, 0.9, 0, W0, NEAR - L_ * t, STONE2)]
quiet(props, br, at=(BR, 0))
for s in (-1, 1):
    quiet(props, pillar(1.4, False) + [L([[0.05, 1.49], [0.16, 1.52], [0.07, 1.62], [0.24, 1.86], [0.27, 2.0], [0.2, 2.02]], GOLD, 10), S(0.17, 0.2, 0.17, 0, 1.98, 0, GOLD, n=9), K(0.09, 0.26, 0, 2.3, 0, GOLD, n=7)], at=(BR + s * 1.62, NEAR + 0.25))
    quiet(props, pillar(1.2, False) + move(lamp(1.7, True), 0, 1.2, 0), at=(BR + s * 1.62, FAR - 0.1)); wall(props, BR + s * 1.62, NEAR + 0.25, 0.5, 0.5)
# Water, and where she cannot go: left and right of the bridge, and the rest of the far bank.
wall(props, (-26 + BR - 1.05) / 2, (NEAR + FAR) / 2 + 0.1, BR - 1.05 + 26, L_ + 0.35); wall(props, (26 + BR + 1.05) / 2, (NEAR + FAR) / 2 + 0.1, 26 - BR - 1.05, L_ + 0.35)
wall(props, -16.5, -18.7, 19, 4.2); wall(props, 19, -18.7, 14, 4.2)

# ---------- near bank ----------
gap = [(-26.6, -6.3), (-4.5, BR - 1.9), (BR + 1.9, 26.6)]
for a, b in gap:
    n = max(1, round((b - a) / 5.2)); w = (b - a) / n
    for i in range(n):
        x = a + w * (i + 0.5); quiet(props, balustrade(w - 0.4), at=(x, NEAR + 0.2)); quiet(props, pillar(0.86, i % 2 == 0), at=(a + w * i, NEAR + 0.2))
    quiet(props, pillar(0.86), at=(b, NEAR + 0.2))
for x in (-19.6, -9.2, 6.1, 13.9, 24.2):
    put(props, lamp(3.2), at=(x, -3.9), block=[0.35, 0.35]); lamps.append({"at": [x, 3.2, -3.3], "r": 4.4})
for i, x in enumerate((-22.6, -16.0, 16.3, 21.4)): put(props, tree(4.6, 1.5, i + 40, 9), at=(x, -3.4), block=[0.35, 0.35])
for i, x in enumerate((-12.4, 18.6)):
    quiet(props, urn(), at=(x, 0.4)); wall(props, x, 0.4, 0.6, 0.6)
    quiet(props, [m for k in range(10) for m in (S(0.2, 0.15, 0.2, math.sin(k * 0.628) * 1.15, 0, math.cos(k * 0.628) * 0.75, "leaf", n=6), S(0.12, 0.1, 0.12, math.sin(k * 0.628 + 0.2) * 1.12, 0.16, math.cos(k * 0.628 + 0.2) * 0.73, ("#f0627f", "#ffd35e", "#fff0f4")[k % 3], n=6))], at=(x, 0.4))
for i, x in enumerate((-20.4, 19.4)): put(props, bench(), at=(x, -3.7), block=[1.7, 0.6]); tap(f"bench{i}", "Sit down", "seat", x, -3.7, [1.7, 0.9, 0.6], "sit", seat={"p": [x, 0.47, -3.62]})

# Book boxes on the wall: green lids open, old prints clipped on strings.
def stall(x, k):
    c = ("#d9c7a2", "#c98f7a", "#8fb0c4", "#e4b867", "#9fb48c", "#b98fb0"); q = [B(1.7, 0.5, 0.5, 0, 0.78, 0, GREEN, r=0.02), B(1.76, 0.05, 0.62, 0, 1.52, -0.34, GREEN, e=[68, 0, 0]), B(1.5, 0.03, 0.4, 0, 1.27, 0, "#4a8a6e")]
    for i in range(13): q.append(B(0.085, 0.26 + (i * 7 % 4) * 0.02, 0.26, -0.7 + i * 0.115, 1.2, -0.02, c[(i + k) % 6]))
    q += [B(0.05, 0.78, 0.05, s * 0.75, 0, 0.18, GREEN) for s in (-1, 1)] + [T(0.008, [[-0.8, 1.86, -0.1], [0.8, 1.86, -0.1]], "#6b4632", n=1)]
    for i in range(4): x_ = -0.6 + i * 0.4; q += [B(0.3, 0.4, 0.012, x_, 1.45, -0.09, CREAM), B(0.24, 0.3, 0.012, x_, 1.5, -0.08, ("#9fc7de", "#f2c5a0", "#c6d8a8", "#f0a9b8")[(i + k) % 4]), F(("tri", "heart", "flower", "star")[(i + k) % 4], 0.13, 0.17, 0.01, x_, 1.64, -0.068, ("#6d5a52", RED, "#fff4e0", GOLD)[(i + k) % 4], n=2, e=[0, 0, 180 if (i + k) % 4 == 0 else 0])]
    return q
for k, x in enumerate((-13.6, -11.6)): put(props, stall(x, k), at=(x, -4.05), block=[1.8, 0.6])
tap("books", "Old prints", "fe-prints", -12.6, -4.05, [3.8, 2.0, 0.7], "books", [-12.6, -3.1])

# The advertising column, with a map all around it.
col = [C(0.62, 0.35, 0, 0, 0, GREEN, top=0.58, n=16), C(0.52, 2.0, 0, 0.35, 0, "#f6ecd4", n=18), C(0.6, 0.14, 0, 2.35, 0, GREEN, n=16), D(0.6, 0.55, 0.6, 0, 2.49, 0, GREEN, n=16), S(0.1, 0.12, 0.1, 0, 3.02, 0, GOLD, n=7), K(0.05, 0.3, 0, 3.2, 0, GOLD, n=6), B(0.66, 1.5, 0.05, 0, 0.6, 0.5, "#cfe6d4", r=0.02), T(0.045, [[-0.3, 1.5, 0.54], [-0.1, 1.42, 0.54], [0.05, 1.2, 0.54], [0.3, 1.12, 0.54]], "#7fc0dc", n=3), S(0.055, 0.055, 0.02, 0.12, 1.42, 0.54, "#ff4f7d", n=8), F("tri", 0.13, 0.26, 0.02, -0.12, 1.02, 0.53, "#8d6e5a", n=1, e=[0, 0, 180]), F("star", 0.12, 0.12, 0.02, 0.18, 0.86, 0.53, GOLD, n=2)] + [B(0.3, 0.8, 0.04, s * 0.42, 0.9, 0.34, c, e=[0, s * 52, 0]) for s, c in ((-1, "#f0a07c"), (1, "#8fa8d9"))] + [S(0.035, 0.035, 0.035, math.sin(i * 0.52) * 0.6, 2.33, math.cos(i * 0.52) * 0.6, "#ffe2a0", n=5, g="glow") for i in range(12)]
put(props, col, at=(12.2, -2.7), block=[1.2, 1.2]); tap("map", "Map", "map", 12.2, -2.7, [1.2, 3.2, 1.1], "sheet:map", [12.2, -1.7])

# Landing stage: steps down in the gap of the railing, a sign with a boat, ropes.
dock = [B(1.8, 0.1, 2.2, 0, -0.32, -1.0, "#c99a6a"), row(B(1.8, 0.02, 0.03, 0, -0.22, -1.9, "#a87c50"), 7, 0, 0, 0.3), B(1.8, 0.14, 0.4, 0, -0.16, 0.0, STONE2)] + [m for s in (-1, 1) for m in (C(0.07, 1.5, s * 0.84, -0.8, -1.9, "#8a6242", n=7), S(0.085, 0.07, 0.085, s * 0.84, 0.68, -1.9, CREAM, n=7), T(0.022, sag(s * 0.9, 0.62, 0.1, s * 0.84, 0.55, -1.9, 0.22, 5), "#f3e4c6", n=2))]
quiet(props, dock, at=(-5.4, NEAR + 0.1))
sign = [C(0.05, 2.5, s * 0.92, 0, 0, NAVY, n=7) for s in (-1, 1)] + [B(2.1, 0.62, 0.1, 0, 2.2, 0, NAVY, r=0.05), B(1.96, 0.5, 0.03, 0, 2.26, 0.05, CREAM, r=0.02), S(0.4, 0.09, 0.03, 0, 2.38, 0.07, NAVY, n=10), B(0.42, 0.1, 0.03, -0.02, 2.5, 0.07, RED), row(B(0.07, 0.05, 0.02, -0.15, 2.53, 0.09, CREAM), 3, 0.12), T(0.012, [[-0.62, 2.34, 0.075], [-0.52, 2.38, 0.075], [-0.42, 2.34, 0.075]], "#7fc0dc", n=2), T(0.012, [[0.42, 2.34, 0.075], [0.52, 2.38, 0.075], [0.62, 2.34, 0.075]], "#7fc0dc", n=2)] + [row(S(0.045, 0.05, 0.045, -0.96, 2.84, 0.05, "#ffe2a0", n=5, g="glow"), 9, 0.24), H(1.0, 0, 2.7, 0.1, "#ffb95e", n=10)]
quiet(props, sign, at=(-5.4, NEAR + 0.35)); wall(props, -6.32, NEAR + 0.35, 0.3, 0.3); wall(props, -4.48, NEAR + 0.35, 0.3, 0.3)
tap("boat", "Boat ride", "fe-boat", -5.4, NEAR - 0.6, [3.4, 2.7, 1.4], "boat", [-5.4, -3.9])

# Picnic on the grass.
BX, BZ = 3.7, 0.1
cloth = [B(2.3, 0.025, 1.7, 0, 0.01, 0, "#e8585f")] + [row(B(0.12, 0.004, 1.7, -0.98, 0.035, 0, CREAM), 9, 0.245), row(B(2.3, 0.004, 0.1, 0, 0.0375, -0.7, "#fff4e0"), 7, 0, 0, 0.235)]
basket = [B(0.56, 0.26, 0.36, 0, 0, 0, "#c8935a", r=0.05), row(B(0.58, 0.02, 0.38, 0, 0.05, 0, "#a8743e"), 4, 0, 0.055), B(0.28, 0.04, 0.38, -0.15, 0.25, 0, "#d9a76c", e=[0, 0, 28]), T(0.02, [[0, 0.22, -0.18], [0, 0.5, -0.12], [0, 0.5, 0.12], [0, 0.22, 0.18]], "#a8743e", n=4), S(0.14, 0.06, 0.12, 0.1, 0.24, 0, "#fff4e0", n=7), C(0.045, 0.34, 0.12, 0.2, 0.05, "#e2ad66", n=7, e=[0, 0, -28])]
cush = [S(0.26, 0.09, 0.22, 0, 0, 0, "#f7c04e", n=9)]
quiet(props, cloth + move(basket, 0.75, 0.03, -0.45) + move(cush, -0.6, 0.03, -0.1) + move(cush, 0.35, 0.03, -0.35, c="#7fa8d9"), at=(BX, BZ)); wall(props, BX + 0.75, BZ - 0.5, 0.6, 0.4)
tap("picnic", "Picnic", "fe-picnic", BX, BZ - 0.1, [2.3, 0.75, 1.6], "picnic", [BX - 0.4, BZ + 1.15])

# A brass footprint plate: the best place for a photo with the tower.
spot = [C(0.62, 0.03, 0, 0, 0, GOLD, n=22), C(0.54, 0.012, 0, 0.03, 0, "#fff0cf", n=22), F("star", 0.5, 0.5, 0.012, 0, 0.046, 0, "#f0627f", n=2, e=[-90, 0, 0])]
quiet(props, spot, at=(-1.9, 0.2)); tap("photo", "Photo spot", "camera", -1.9, 0.2, [1.1, 0.4, 1.1], "photo", [-1.9, 0.2], face=0)

# A crate of bread for the ducks at the wall.
crate = [B(0.5, 0.5, 0.36, 0, 0, 0, "#c8935a"), row(B(0.52, 0.04, 0.38, 0, 0.1, 0, "#a8743e"), 3, 0, 0.15)] + [S(0.1, 0.06, 0.08, -0.14 + i * 0.14, 0.48, 0.02 * (i % 2), "#e2ad66", n=7) for i in range(3)] + [C(0.035, 0.44, 0.1 - i * 0.1, 0.36, -0.06, "#d99a4e", n=6, e=[0, 0, -16 + i * 14]) for i in range(3)]
put(props, crate, at=(2.0, -4.1), block=[0.6, 0.5]); tap("ducks", "Feed the ducks", "t-duck", 2.0, -4.1, [1.0, 0.9, 0.5], "ducks", [2.0, -3.2])

# ---------- foot of the tower ----------
gate = [B(0.16, 2.5, 0.16, s * 0.95, 0, 0, "#8d6a54") for s in (-1, 1)] + [O(0.95, 0.07, 0, 2.5, 0, "#8d6a54", n=14, arc=180), B(2.2, 0.12, 0.3, 0, 2.44, 0, GOLD), B(0.82, 2.2, 0.04, -0.42, 0.06, -0.05, "#ffe9b8", g="pane"), B(0.82, 2.2, 0.04, 0.42, 0.06, -0.05, "#ffe9b8", g="pane"), B(0.05, 2.3, 0.08, 0, 0.05, 0, "#8d6a54"), row(B(1.7, 0.03, 0.05, 0, 0.5, 0, "#8d6a54"), 4, 0, 0.5), B(2.2, 2.6, 1.2, 0, 0, -0.72, "#b98f74"), F("half", 1.7, 1.5, 0.05, 0, 2.52, -0.02, "#ffe9b8", n=6, g="glow"), F("star", 0.5, 0.5, 0.07, 0, 2.95, 0.06, GOLD, n=2), H(1.6, 0, 2.6, 0.2, "#ffb95e", n=12), C(0.03, 0.9, -1.35, 0, 0.6, GOLD, n=6), C(0.03, 0.9, 1.35, 0, 0.6, GOLD, n=6), T(0.025, sag(-1.35, 0.85, 0.6, -0.9, 0.85, 0.1, 0.12, 4), RED, n=2), T(0.025, sag(1.35, 0.85, 0.6, 0.9, 0.85, 0.1, 0.12, 4), RED, n=2)]
TX = 5.6
quiet(props, gate, at=(TX, -21.0)); wall(props, TX, -21.5, 2.3, 1.2); lamps.append({"at": [TX, 2.6, -20], "r": 4.5}); lamps.append({"at": [0, 5, -20], "r": 9, "col": "#ffb35e"})
tap("fr-tower", "Go to the top of the tower", "f-eiffel", TX, -21.0, [1.8, 3.2, 0.4], "go:fr-tower", [TX, -20.0])
for x in (3.6, 7.6): put(props, box_tree(1.7), at=(x, -20.6), block=[0.6, 0.6])
tap("iron", "Eiffel Tower", None, 0, -27, [6.0, 14.6, 6.0], "iron", [0, -4.0])

# ---------- seen from the boat only ----------
# A palace of glass and iron.
gx = 56; W = 17
pal = [B(W, 3.0, 3, 0, 0, -1.5, STONE), B(W + 0.4, 0.35, 3.3, 0, 3.0, -1.5, CREAM), B(W + 0.4, 0.4, 0.9, 0, 0, 0.3, STONE2)] + [row(C(0.2, 2.5, -W / 2 + 0.6, 0.4, 0.45, CREAM, n=8), 17, (W - 1.2) / 16), row(F("arch", 0.62, 1.9, 0.05, -W / 2 + 1.1, 1.4, 0.06, "#ffe0a0", n=4, g="pane"), 16, (W - 1.2) / 16)]
for s in (-1, 1): pal += [part("cyl", [1.9, 6.4], [s * 5.1, 1.4, -1.5], "#a9cfd6", n=20, e=[0, 0, 90], g="pane")] + [O(1.92, 0.05, s * (2.2 + k * 1.16), 3.3, -1.5, "#5f8f86", n=16, arc=180, e=[0, 90, 0]) for k in range(6)]
pal += [C(2.5, 1.2, 0, 3.2, -1.5, CREAM, n=20), D(2.6, 2.7, 2.6, 0, 4.4, -1.5, "#a9cfd6", n=18, g="pane")] + [T(0.045, [[math.sin(a) * 2.62 * math.cos(b), 4.4 + 2.72 * math.sin(b), -1.5 + math.cos(a) * 2.62 * math.cos(b)] for b in (0, 0.5, 1.0, 1.5)], "#5f8f86", n=2) for a in (-1.4, -0.85, -0.3, 0.3, 0.85, 1.4)] + [C(0.03, 1.5, 0, 7.05, -1.5, IRON, n=5), B(0.3, 0.42, 0.02, 0.17, 8.0, -1.5, "#3f63b0"), B(0.3, 0.42, 0.02, 0.47, 8.0, -1.5, CREAM), B(0.3, 0.42, 0.02, 0.77, 8.0, -1.5, RED), F("arch", 2.2, 2.7, 0.2, 0, 1.75, 0.5, CREAM, n=8), F("arch", 1.6, 2.3, 0.22, 0, 1.55, 0.56, "#ffe0a0", n=8, g="pane")] + [m for s in (-1, 1) for m in (B(0.8, 0.9, 0.8, s * 2.0, 0, 1.1, STONE2), S(0.28, 0.42, 0.5, s * 2.0, 0.9, 1.1, "#6fae9d", n=9), S(0.2, 0.24, 0.2, s * 2.0, 1.55, 1.42, "#6fae9d", n=8))]
quiet(props, move(pal, 0, 0, 0), at=(gx, -21.5))
# The bridge with golden wings.
ax = 71.5
arch = [T(0.2, [[0, 1.6, 1.0], [0, 1.7, -5.5], [0, 1.45, -9.4], [0, 0.5, -11.6], [0, W0 + 0.2, -12.3]], "#b7c3b0", n=5), B(3.2, 0.26, 13.4, 0, 1.95, -5.8, "#e9ddc0"), B(0.12, 0.5, 13.4, -1.5, 2.2, -5.8, "#c9d2bd"), B(0.12, 0.5, 13.4, 1.5, 2.2, -5.8, "#c9d2bd")] + [B(0.16, 0.45, 0.2, sx, 1.6, -z, GOLD) for z in (3.4, 5.9, 8.4) for sx in (-1.6, 1.6)] + [m for z in (4.5, 7.3) for m in move(lamp(1.1, True), -1.5, 2.6, -z)]
# A golden horse with wings, up on its hind legs, seen from the side.
horse = [S(0.62, 0.3, 0.27, 0, 6.15, 0, GOLD, n=11, e=[0, 0, 24]), T(0.17, [[0.4, 6.6, 0], [0.66, 7.0, 0], [0.74, 7.3, 0]], GOLD, n=3), S(0.27, 0.13, 0.12, 0.9, 7.2, 0, GOLD, n=8, e=[0, 0, -22]), K(0.05, 0.16, 0.72, 7.42, 0, GOLD, n=5), T(0.07, [[-0.42, 6.2, 0.1], [-0.28, 5.9, 0.1], [-0.45, 5.5, 0.1]], GOLD, n=3), T(0.07, [[-0.5, 6.2, -0.1], [-0.58, 5.85, -0.1], [-0.72, 5.5, -0.1]], GOLD, n=3), T(0.06, [[0.45, 6.4, 0.1], [0.82, 6.5, 0.1], [0.9, 6.2, 0.1]], GOLD, n=3), T(0.06, [[0.45, 6.35, -0.1], [0.78, 6.25, -0.1], [0.76, 5.95, -0.1]], GOLD, n=3), T(0.07, [[-0.6, 6.25, 0], [-0.95, 6.35, 0], [-1.1, 5.95, 0]], GOLD, n=4)]
horse += [F("leaf", 0.5 - i * 0.07, 1.6 - i * 0.26, 0.07, -0.28 - i * 0.2, 7.05 - i * 0.2, 0.2 - i * 0.02, GOLD, n=4, e=[0, 0, 24 + i * 20]) for i in range(3)] + [S(0.05, 0.14, 0.05, 0.6 - i * 0.1, 7.2 - i * 0.2, 0, "#c98a2c", n=5) for i in range(3)]
for s in (-1, 1): arch += move([B(1.1, 5.2, 1.1, 0, 0, 0, STONE), B(1.35, 0.3, 1.35, 0, 5.2, 0, CREAM), B(1.3, 0.5, 1.3, 0, 0, 0, STONE2), *horse], s * 2.3, 0, -12.9)
quiet(props, arch, at=(ax, -4.6))
# A station that became a museum, with two great clocks.
W = 18; sx_ = 86
sta = [B(W, 5.0, 3, 0, 0, -1.5, STONE), B(W + 0.3, 0.3, 3.3, 0, 5.0, -1.5, CREAM), B(W - 0.2, 1.7, 0.1, 0, 5.3, -0.5, ZINC, e=[-20, 0, 0]), B(W - 0.6, 1.6, 2, 0, 5.2, -1.8, ZINC2)] + [row(F("arch", 1.24, 3.6, 0.06, -5.4, 2.3, 0.05, "#ffe0a0", n=6, g="pane"), 7, 1.8), row(B(0.05, 3.4, 0.06, -5.4, 0.5, 0.1, "#7f93a0"), 7, 1.8), row(B(1.24, 0.05, 0.06, -5.4, 1.6, 0.1, "#7f93a0"), 7, 1.8), row(C(0.13, 4.6, -6.3, 0.2, 0.18, CREAM, n=7), 8, 1.8)] + [row(B(0.7, 0.7, 0.5, -5.4, 5.6, -0.25, CREAM), 7, 1.8), row(B(0.46, 0.5, 0.05, -5.4, 5.7, 0.02, "#ffd98f", g="pane"), 7, 1.8)]
for s in (-1, 1):
    x = s * (W / 2 - 1.3); sta += [B(2.9, 6.6, 3.3, x, 0, -1.45, STONE), B(3.1, 0.3, 3.5, x, 6.6, -1.45, CREAM), F("half", 2.5, 2.2, 0.5, x, 6.8, 0.0, CREAM, n=9), C(0.98, 0.16, x, 4.75, 0.27, GOLD, n=26, e=[90, 0, 0]), C(0.85, 0.18, x, 4.74, 0.3, "#fffbe8", n=26, e=[90, 0, 0], g="glow"), F("arch", 1.2, 2.7, 0.1, x, 1.7, 0.2, "#ffe0a0", n=6, g="pane")] + [B(0.05, 0.14, 0.03, x + math.sin(a) * 0.68, 4.76 + math.cos(a) * 0.68, 0.4, IRON, e=[0, 0, -math.degrees(a)]) for a in [k * math.pi / 6 for k in range(12)]] + [B(0.06, 0.55, 0.03, x + 0.125, 4.77, 0.41, IRON, e=[0, 0, -30]), B(0.08, 0.38, 0.03, x - 0.126, 4.74, 0.42, IRON, e=[0, 0, 52])]
quiet(props, sta, at=(sx_, -21.3))
# A thin iron footbridge with lovers' ribbons.
fx = 98.5
foot = [T(0.09, [[sx, 1.6, 1.0], [sx, 1.65, -5.9], [sx, 1.4, -9.4], [sx, 0.4, -11.6], [sx, W0 + 0.2, -12.3]], "#5f7f78", n=5) for sx in (-0.9, 0.9)] + [B(2.1, 0.12, 13.4, 0, 1.78, -5.8, "#c99a6a")] + [m for sx in (-1.0, 1.0) for m in (B(0.05, 0.05, 13.4, sx, 2.5, -5.8, "#5f7f78"), row(B(0.04, 0.7, 0.04, sx, 1.85, -12, "#5f7f78"), 24, 0, 0, 0.54))] + [F("bow", 0.24, 0.2, 0.03, -1.05, 2.2, -2 - i * 0.62, ("#f0627f", GOLD, "#7fb4e0", CREAM, "#b79ae0")[i % 5], n=2, e=[0, 90, 0]) for i in range(16)]
quiet(props, foot, at=(fx, -4.6))
# The cathedral on its island, at the end of the trip.
cx = 116
cat = [B(7.0, 5.6, 4, 0, 0, -2, STONE), B(9, 4.2, 3.4, 7.6, 0, -2.4, STONE), part("cyl", [1.9, 9.2], [7.4, 0.2, -2.4], ZINC, n=4, e=[0, 0, 90], sc=[1, 1, 1])] + [m for s in (-1, 1) for m in (B(2.2, 9.6, 2.6, s * 2.4, 0, -1.0, STONE), B(2.4, 0.22, 2.8, s * 2.4, 5.5, -1.0, CREAM), B(2.4, 0.26, 2.8, s * 2.4, 9.6, -1.0, CREAM), row(F("arch", 0.5, 2.7, 0.06, s * 2.4 - 0.42, 7.5, 0.33, "#6c6f92", n=4), 2, 0.84), row(B(0.12, 0.45, 0.12, s * 2.4 - 1.05, 9.86, 0.26, CREAM), 6, 0.42), B(0.3, 9.4, 0.3, s * 3.5, 0, 0.3, CREAM), B(0.3, 9.4, 0.3, s * 1.32, 0, 0.3, CREAM))]
cat += [C(1.12, 0.14, 0, 2.95, 0.1, CREAM, n=24, e=[90, 0, 0]), C(0.94, 0.16, 0, 2.94, 0.14, "#7f9fe0", n=24, e=[90, 0, 0], g="pane")] + [B(0.05, 0.9, 0.04, math.sin(a) * 0.45, 2.57 + math.cos(a) * 0.45, 0.31, CREAM, e=[0, 0, -math.degrees(a)]) for a in [k * math.pi / 6 for k in range(12)]] + [C(0.24, 0.1, 0, 2.97, 0.3, "#f0a0b4", n=10, e=[90, 0, 0])]
cat += [m for x, w in ((-2.4, 1.3), (0, 1.5), (2.4, 1.3)) for m in (F("arch", w, 2.2, 0.16, x, 1.1, 0.34, CREAM, n=6), F("arch", w * 0.7, 1.9, 0.2, x, 0.95, 0.36, "#8a5a44", n=6), T(0.05, [[x, 0, 0.5], [x, 1.7, 0.5]], CREAM, n=1))] + [row(F("arch", 0.3, 0.7, 0.05, -1.05, 4.8, 0.04, "#6c6f92", n=3), 6, 0.42)]
cat += [C(0.3, 1.6, 7.0, 6.0, -2.4, ZINC2, n=6), K(0.32, 5.0, 7.0, 7.4, -2.4, ZINC, n=6), S(0.12, 0.14, 0.12, 7.0, 12.3, -2.4, GOLD, n=6)] + [m for i in range(4) for m in (B(0.3, 3.8, 0.5, 4.9 + i * 2.0, 0, 0.5, STONE2), K(0.2, 0.8, 4.9 + i * 2.0, 3.8, 0.5, CREAM, n=4), T(0.12, [[4.9 + i * 2.0, 3.3, 0.5], [4.9 + i * 2.0, 4.6, -0.2], [4.9 + i * 2.0, 5.1, -0.9]], STONE2, n=2), F("arch", 0.7, 2.5, 0.06, 5.9 + i * 2.0, 2.4, -0.68, "#8fb0e8", n=5, g="pane"))]
quiet(props, cat, at=(cx, -22.2))
for i, x in enumerate((45.4, 65.6, 74.2, 76.1, 96.4, 101, 104.2, 107.4, 129, 133)): quiet(props, tree(4.4 + (i % 3) * 0.4, 1.6, i + 60, 9), at=(x, -19.3 - (i % 2) * 0.6))
quiet(props, house(8, 4, "#f8ead0", NAVY), at=(104.5, -24.5)); quiet(props, house(9, 5, STONE, RED), at=(134, -24)); quiet(props, house(8, 4, "#f1dcb8", "#5f9a7d"), at=(143, -24)); quiet(props, house(6.4, 4, STONE, RED), at=(69, -24.5))
for x in range(44, 146, 9): quiet(props, [B(6.6, 0.4, 0.5, 0, 0, 0, "hedge"), row(S(0.17, 0.14, 0.17, -3.0, 0.33, 0.15, ("#f0627f", "#ffd35e", "#fff0f4")[x % 3], n=6), 9, 0.75)], at=(x + 4, -18.5))
# A house boat with washing and flowers.
for x, c in ((46.5, NAVY), (107.5, "#b8564e")):
    quiet(props, [S(2.6, 0.5, 0.8, 0, -0.62, 0, c, n=14), B(4.4, 0.1, 1.3, 0, 0.1, 0, "#d9a76c"), B(2.6, 0.8, 1.0, -0.3, 0.2, 0, CREAM, r=0.04), B(2.8, 0.08, 1.2, -0.3, 1.0, 0, c), row(C(0.15, 0.05, -1.2, 0.5, 0.5, "#ffd98f", n=10, e=[90, 0, 0], g="pane"), 4, 0.6), C(0.03, 1.2, 1.5, 0.2, 0, IRON, n=5), C(0.03, 1.5, -2.1, 0.2, 0, IRON, n=5), T(0.012, sag(-2.1, 1.6, 0, 1.5, 1.35, 0, 0.14, 6), CREAM, n=1), B(0.3, 0.32, 0.02, 0.5, 1.12, 0.02, ROSE), B(0.3, 0.32, 0.02, 0.95, 1.1, 0.02, "#7fb4e0"), row(S(0.13, 0.12, 0.13, -1.3, 1.06, 0.4, "#f0627f", n=6), 5, 0.4), row(S(0.12, 0.1, 0.12, -1.1, 1.06, 0.45, "leaf", n=6), 5, 0.4)], at=(x, W0 + 0.35, -15.2))

# Low flowers in front, never in the way.
for cx_ in range(-27, 34, 6):
    q = []
    for i in range(5):
        x = u(-2.8, 2.8); z = u(5.2, 6.6); h = u(0.16, 0.34); c = r.choice(("#f0627f", "#ffd35e", "#fff0f4", "#b79ae0")); q += [C(0.014, h, x, 0, z, "leafd", n=3), S(0.075, 0.06, 0.06, x, h, z, c, n=5), S(0.12, 0.08, 0.09, x + 0.12, 0.0, z, "leaf", n=5)]
    quiet(props, q, at=(cx_, 0))

place = {"id": "fr-eiffel", "name": "Eiffel Tower", "icon": "f-eiffel", "kind": "street", "area": [-26, -20.4, 26, 4.3], "view": {"tall": 10.2, "wide": 5.2, "pitch": 3, "y": 3.95, "portrait": {"tall": 12.2, "wide": 4.8, "pitch": 3, "y": 4.75}}, "sky": {"haze": [22, 50, 0.26], "horizon": -60, "sun": [0.1, 0.36]},
         "ground": ground, "props": props, "taps": taps, "lamps": lamps, "arrive": {"start": {"at": [0, 2.6]}, "fr-tower": {"at": [TX, -18.6]}}}
finish("fr-eiffel.json", place)
