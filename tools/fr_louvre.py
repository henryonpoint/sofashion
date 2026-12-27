"""The court of the Louvre: the glass pyramid with its door, the fountain she plays like a harp, triangle basins, the palace on three sides. Writes src/data/places/fr-louvre.json. What moves is in src/places/fr-louvre.ts."""
from fr_riverkit import *
r = random.Random(3); u = r.uniform
props, taps, lamps = [], [], []
def tap(id, label, icon, x, z, box, act, stand=None, y=0, **k): taps.append({"id": id, "label": label, **({"icon": icon} if icon else {}), "at": [x, y, z], "box": box, **({"stand": stand} if stand else {}), "act": act, **k})
PAVE, PAVE2, PAVE3, EDGE, STEEL = "#ecdcbf", "#e0cca8", "#f6ead2", "#c9b48f", "#7d8ea6"
PW, PH, PC = 7.4, 5.0, -13.1  # the pyramid: width, height, middle; the same numbers are in fr-louvre.ts
F0 = PC + PW / 2
WZ0, WZ1, WX = -6.75, -4.75, 3.3  # the harp basin
ground = [{"r": [-70, -60, 70, 40], "c": PAVE}] + [{"r": [x, -26, x + 0.16, 40], "c": PAVE2} for x in range(-42, 43, 3)] + [{"r": [-45, z, 45, z + 0.12], "c": PAVE2} for z in (-24, -21, -18, -15, -12, -9.2, -3.2, -0.6, 1.4, 4.4)] + [
    {"pts": [[-5.4, -8.7], [5.4, -8.7], [5.4, -18], [-5.4, -18]], "c": PAVE3}, {"r": [-70, 4.6, 70, 4.75], "c": CREAM}, {"r": [-70, 4.75, 70, 40], "c": "grass"},
    {"pts": [[0, 0.9 - 1.9], [2.6, 0.75], [0, 2.5], [-2.6, 0.75]], "c": PAVE3}, {"pts": [[0, -0.45], [1.7, 0.75], [0, 1.95], [-1.7, 0.75]], "c": PAVE2}, {"pts": [[0, 0], [0.95, 0.75], [0, 1.5], [-0.95, 0.75]], "c": "#f3c9a6"}]
def basin(pts, inner):
    """A pool with a low, wide rim people sit on."""
    ground.append({"pts": pts, "c": EDGE}); ground.append({"pts": inner, "c": "#7fc4d8"}); n = len(pts)
    for i in range(n):
        (x0, z0), (x1, z1) = pts[i], pts[(i + 1) % n]; l = math.hypot(x1 - x0, z1 - z0); a = math.degrees(math.atan2(-(z1 - z0), x1 - x0)); cx, cz = (x0 + x1) / 2, (z0 + z1) / 2
        quiet(props, [B(l + 0.1, 0.3, 0.42, 0, 0, 0, STONE2), B(l + 0.16, 0.08, 0.5, 0, 0.3, 0, CREAM)], at=(round(cx, 3), round(cz, 3)), ry=round(a, 2)); k = max(1, round(l / 0.9))
        for j in range(k): t = (j + 0.5) / k; wall(props, round(x0 + (x1 - x0) * t, 2), round(z0 + (z1 - z0) * t, 2), 0.7, 0.55)
basin([[-WX, WZ1], [WX, WZ1], [WX, WZ0], [-WX, WZ0]], [[-WX + 0.2, WZ1 - 0.2], [WX - 0.2, WZ1 - 0.2], [WX - 0.2, WZ0 + 0.2], [-WX + 0.2, WZ0 + 0.2]]); wall(props, 0, (WZ0 + WZ1) / 2, WX * 2, 1.6)
for s in (-1, 1):
    a = [[s * 6.0, -4.4], [s * 14.6, -4.4], [s * 6.0, -9.6]]; m = [sum(p[k] for p in a) / 3 for k in (0, 1)]; k = 0.86; b = [[round(m[0] + (p[0] - m[0]) * k, 2), round(m[1] + (p[1] - m[1]) * k, 2)] for p in a]
    if s < 0: a.reverse(); b.reverse()
    basin(a, b)
    for x, z, w in ((7.6, -6.6, 3.0), (9.6, -5.7, 3.4), (7.0, -8.0, 1.8), (12, -5.0, 2.2)): wall(props, s * x, z, w, 1.3)
    for x, z in ((7.5, -5.4), (9.2, -5.3), (7.3, -6.9)): quiet(props, [C(0.13, 0.12, 0, 0, 0, STEEL, n=8)], at=(s * x, z))
# ---------- the pyramid ----------
h2 = PW / 2; q = [K(h2 * math.sqrt(2), PH, 0, 0, 0, "#bfe4f2", n=4, e=[0, 45, 0], g="pane"), B(PW + 0.5, 0.16, PW + 0.5, 0, 0, 0, STONE2)]
N = 9; bar = lambda a, b, t=0.028, c="#eef6fb": T(t, [a, b], c, n=1)
def face(x, y, side): # x -1..1 along the foot, y 0..1 up
    k = 1 - y; o = 0.02; X = x * h2; Z = h2 * k + o
    return [X, y * PH + 0.02, Z] if side == 0 else [side * Z, y * PH + 0.02, -X]
for side in (0, -1, 1):
    for i in range(1, N): f = -1 + 2 * i / N; q += [bar(face(f, 0, side), face((f + 1) / 2, (1 - f) / 2, side)), bar(face(f, 0, side), face((f - 1) / 2, (1 + f) / 2, side))]
for sx in (-1, 1):
    for sz in (1, -1): q.append(bar([sx * h2, 0, sz * h2], [0, PH, 0], 0.05, STEEL))
q += [bar([-h2, 0.1, h2], [h2, 0.1, h2], 0.05, STEEL), S(0.09, 0.09, 0.09, 0, PH - 0.05, 0, "#eef6fb", n=8), H(5.4, 0, 2.2, h2 + 0.3, "#ffc877", n=24)]
quiet(props, q, at=(0, PC))
# The door: a glass porch that sticks out of the front.
DZ = F0 + 0.7
q = [B(2.3, 0.16, 2.0, 0, 2.5, -0.9, STEEL), B(2.42, 0.07, 2.1, 0, 2.64, -0.9, "#eef6fb"), B(0.1, 2.5, 0.1, -1.08, 0, 0, STEEL), B(0.1, 2.5, 0.1, 1.08, 0, 0, STEEL), B(0.05, 2.5, 1.7, -1.08, 0, -0.9, "#cfeaf5", g="pane"), B(0.05, 2.5, 1.7, 1.08, 0, -0.9, "#cfeaf5", g="pane"), B(2.1, 2.5, 0.05, 0, 0, -0.55, "#ffe9bc", g="glow"),
     B(0.44, 2.3, 0.05, -0.8, 0.05, -0.02, "#cfeaf5", g="pane"), B(0.44, 2.3, 0.05, 0.8, 0.05, -0.02, "#cfeaf5", g="pane"), C(0.022, 0.8, -0.62, 0.75, 0.04, GOLD, n=6), C(0.022, 0.8, 0.62, 0.75, 0.04, GOLD, n=6), B(1.0, 0.02, 1.5, 0, 0.01, 0.55, "#c4404f"), B(0.07, 0.024, 1.5, -0.46, 0.01, 0.55, GOLD), B(0.07, 0.024, 1.5, 0.46, 0.01, 0.55, GOLD)]
# What shines through the open door: a stair rail, a picture in gold, a plant.
q += [B(0.66, 0.8, 0.04, 0, 1.15, -0.5, GOLD), B(0.52, 0.66, 0.05, 0, 1.22, -0.49, "#86b9d8"), S(0.13, 0.12, 0.02, 0.06, 1.5, -0.46, "#ffe08a", n=8), S(0.24, 0.1, 0.02, -0.04, 1.23, -0.46, "#5f9a62", n=8)]
quiet(props, q, at=(0, DZ)); wall(props, -1.3, DZ - 0.6, 0.6, 1.4); wall(props, 1.3, DZ - 0.6, 0.6, 1.4)
tap("fr-gallery", "Go to the museum", "f-canvas", 0, DZ, [1.2, 2.4, 0.4], "go:fr-gallery", [0, DZ + 0.75])
wall(props, 0, DZ - 1.0, 9, 0.7)
# Two small pyramids, as in the real court.
for s in (-1, 1):
    k = 0.95; q = [K(k * 1.414, 1.3, 0, 0, 0, "#bfe4f2", n=4, e=[0, 45, 0], g="pane"), B(2.2, 0.12, 2.2, 0, 0, 0, STONE2)]
    for i in (-1 / 3, 1 / 3): q += [bar([i * k, 0.05, k + 0.02], [(i + 1) / 2 * k, (1 - i) / 2 * 1.3, k * (1 + i) / 2 + 0.02]), bar([i * k, 0.05, k + 0.02], [(i - 1) / 2 * k, (1 + i) / 2 * 1.3, k * (1 - i) / 2 + 0.02])]
    q += [bar([sx * k, 0, k], [0, 1.3, 0], 0.035, STEEL) for sx in (-1, 1)]; quiet(props, q, at=(s * 7.6, -13.4))
# ---------- the palace ----------
PANE = "#ffe2a4"
def figure(k=0): return [L([[0.17, 0], [0.19, 0.1], [0.12, 0.5], [0.15, 0.72], [0.05, 0.86]], "#fbf4e4", 6), S(0.085, 0.1, 0.085, 0, 0.84, 0, "#fbf4e4", n=6)]
def arcade(w, n, up=5.7, roof=True):
    """One long side: arches below, tall windows with pointed hats above, statues, round roof windows."""
    s = w / n; x0 = -w / 2 + s / 2; g = up * 0.46; q = [B(w, up, 3, 0, 0, -1.5, STONE), B(w, 0.34, 0.16, 0, 0, 0.06, STONE2), B(w + 0.1, 0.2, 0.3, 0, g, 0.04, CREAM), B(w + 0.16, 0.26, 0.46, 0, up, 0.02, CREAM), B(w, 0.1, 0.2, 0, up - 0.42, 0.04, STONE2)]
    q += [row(F("arch", s * 0.62, g * 0.76, 0.06, x0, 0.34 + g * 0.38, 0.03, CREAM, n=5), n, s), row(F("arch", s * 0.48, g * 0.68, 0.06, x0, 0.34 + g * 0.34, 0.06, PANE, n=5, g="pane"), n, s)]
    q += [row(B(s * 0.5, up * 0.31, 0.06, x0, g + 0.42, 0.03, CREAM), n, s), row(B(s * 0.36, up * 0.28, 0.06, x0, g + 0.46, 0.055, PANE, g="pane"), n, s), row(F("half", s * 0.66, 0.42, 0.14, x0, g + 0.42 + up * 0.31, 0.06, CREAM, n=3), n, s), row(B(s * 0.62, 0.09, 0.2, x0, g + 0.32, 0.06, CREAM), n, s)]
    q += [row(C(0.085, g - 0.36, -w / 2, 0.34, 0.12, "#fdf0d8", n=6), n + 1, s), row(B(0.17, up - g - 0.5, 0.12, -w / 2, g + 0.2, 0.05, "#fdf0d8"), n + 1, s)]
    if roof: q += [B(w, 0.3, 0.12, 0, up + 0.26, 0.1, STONE2), B(w - 0.05, 1.75, 0.1, 0, up + 0.3, -0.5, ZINC, e=[-24, 0, 0]), B(w - 0.1, 1.6, 2.2, 0, up + 0.3, -2.0, ZINC2), B(w - 0.2, 0.14, 2.0, 0, up + 1.9, -1.9, "#a3b1c4"), row(C(0.24, 0.2, x0, up + 0.92, -0.2, CREAM, n=10, e=[90, 0, 0]), n, s), row(C(0.16, 0.22, x0, up + 0.92, -0.17, PANE, n=10, e=[90, 0, 0], g="pane"), n, s)]
    return q
def tower(w, up=6.7, k=3):
    """A corner pavilion: taller, with a square dome."""
    q = arcade(w, k, up, False); q += [B(w * 0.72, 0.16, 0.3, 0, up + 0.26, 0.05, CREAM), F("half", w * 0.7, 1.5, 0.3, 0, up + 0.4, 0.05, CREAM, n=4), S(0.3, 0.3, 0.08, 0, up + 0.46, 0.2, GOLD, n=9)]
    pr = [(0.5, 0.0), (0.47, 0.9), (0.38, 1.8), (0.26, 2.3)]
    for (a, y0), (b, y1) in zip(pr, pr[1:]): q.append(C(w * a * 1.38, y1 - y0, 0, up + 0.26 + y0, -1.6, ZINC if y0 else ZINC2, top=w * b * 1.38, n=4, e=[0, 45, 0], sc=[1, 1, 1]))
    return q + [B(w * 0.56, 0.14, w * 0.56, 0, up + 2.54, -1.6, GOLD), row(C(0.05, 0.4, -w * 0.24, up + 2.6, -1.4, GOLD, n=5), 3, w * 0.24), B(0.55, 1.5, 0.5, -w * 0.42, up + 0.9, -1.9, "#e9c9a4"), B(0.55, 1.5, 0.5, w * 0.42, up + 0.9, -1.9, "#e9c9a4")]
for s in (-1, 1):
    quiet(props, arcade(9.6, 7), at=(s * 8.4, -27)); quiet(props, tower(4.6), at=(s * 15.3, -26.6))
    # The two arms of the palace that come forward.
    quiet(props, arcade(13.2, 8), at=(s * 21.4, -19.2), ry=-s * 72); quiet(props, tower(4.8), at=(s * 24.4, -11.6), ry=-s * 66)
    for i in range(5): quiet(props, figure(), at=(s * (4.7 + i * 1.85), 5.96, -26.95), k=1.05)
mid = tower(6.8, 7.0) + [B(3.4, 1.7, 0.3, 0, 7.1, 0.12, CREAM), F("half", 3.8, 1.5, 0.34, 0, 8.8, 0.12, CREAM, n=6), C(0.66, 0.12, 0, 7.96, 0.34, GOLD, n=22, e=[90, 0, 0]), C(0.55, 0.14, 0, 7.97, 0.36, "#fffbe8", n=22, e=[90, 0, 0], g="glow"), B(0.055, 0.42, 0.03, 0, 7.98, 0.46, NAVY), B(0.055, 0.3, 0.03, 0.1, 7.92, 0.46, NAVY, e=[0, 0, -60]), C(0.045, 1.9, 0, 9.6, -1.6, GOLD, n=6), B(0.32, 0.44, 0.03, 0.18, 10.95, -1.6, "#3f63b0"), B(0.32, 0.44, 0.03, 0.5, 10.95, -1.6, "#ffffff"), B(0.32, 0.44, 0.03, 0.82, 10.95, -1.6, "#e8585f")] + [m for s in (-1, 1) for m in move(figure(), s * 2.3, 7.26, 0.1, 1.35)]
quiet(props, mid, at=(0, -26.2))
for x in (-34, -30, 30, 34): quiet(props, [D(3.4, 4.6, 2, 0, 0, 0, "tree2" if x > 0 else "tree", n=9)], at=(x, -30))
# Floodlight on the walls at night, warm pools on the stones.
quiet(props, [H(5.5, x, 1.2, 0, "#ffb557", b=4.2, n=16) for x in (-15, -8, 8, 15)] + [H(4.6, 0, 2.4, 0.6, "#ffb557", b=5.6, n=16)], at=(0, -24.8))
# ---------- the advertising column ----------
CX, CZ = -7.4, -0.9
col = [C(0.62, 0.34, 0, 0, 0, GREEN, top=0.56, n=14), C(0.66, 0.1, 0, 2.3, 0, GREEN, n=14), C(0.76, 0.1, 0, 2.4, 0, GREEN, top=0.7, n=14), C(0.6, 0.3, 0, 2.5, 0, "#3f7f63", top=0.56, n=14), D(0.66, 0.52, 0.66, 0, 2.78, 0, GREEN, n=14), S(0.09, 0.14, 0.09, 0, 3.26, 0, GOLD, n=7), row(S(0.05, 0.05, 0.05, 0, 2.62, 0.56, GOLD, n=6), 1, 0)] + [S(0.045, 0.045, 0.045, math.sin(a) * 0.72, 2.36, math.cos(a) * 0.72, GOLD, n=6) for a in [i * math.pi / 5 for i in range(-3, 4)]]
put(props, col, at=(CX, CZ), block=[1.1, 1.1]); tap("column", "Posters", "fl-column", CX, CZ, [1.3, 3.0, 1.3], "column", [CX + 0.3, 0.35])
# ---------- the cellist's corner ----------
MX, MZ = 5.5, -0.7
put(props, [B(0.4, 0.04, 0.4, 0, 0.44, 0, "#3f3340"), row(B(0.04, 0.44, 0.04, -0.17, 0, 0.17, "#3f3340"), 2, 0.34), row(B(0.04, 0.92, 0.04, -0.17, 0, -0.18, "#3f3340"), 2, 0.34), B(0.36, 0.2, 0.03, 0, 0.7, -0.19, "#a8324a")], at=(MX, MZ), block=[0.5, 0.5])
put(props, [B(0.95, 0.12, 0.42, 0, 0, 0, "#3a3040", r=0.04), B(0.85, 0.03, 0.34, 0, 0.11, 0, "#d94a5f"), B(0.95, 0.42, 0.05, 0, 0.1, -0.22, "#3a3040", e=[-16, 0, 0]), B(0.85, 0.34, 0.03, 0, 0.14, -0.185, "#d94a5f", e=[-16, 0, 0])] + [C(0.03, 0.012, u(-0.3, 0.3), 0.14, u(-0.1, 0.12), "#ffcf5c", n=8) for _ in range(9)], at=(MX + 1.15, MZ + 0.75), ry=-12, block=[0.9, 0.4])
put(props, [C(0.2, 0.03, 0, 0, 0, "#3f3340", n=8), C(0.018, 1.0, 0, 0.02, 0, "#3f3340", n=5), B(0.44, 0.32, 0.02, 0, 0.98, 0, "#3f3340", e=[24, 0, 0]), B(0.36, 0.27, 0.02, 0, 1.0, 0.0, "#fff8ea", e=[24, 0, 0])], at=(MX - 0.75, MZ + 0.75), ry=150, block=[0.3, 0.3])
tap("cello", "Listen", "note", MX, MZ + 0.2, [1.0, 1.5, 0.9], "cello", [MX + 0.4, 1.15])
# ---------- the block for a clever photo, and the living statue's ----------
BX, BZ = -2.3, 0.9
put(props, [B(0.7, 0.44, 0.7, 0, 0, 0, STONE, r=0.02), B(0.8, 0.08, 0.8, 0, 0.42, 0, CREAM, r=0.01), F("star", 0.4, 0.4, 0.01, 0, 0.506, 0, "#f0627f", n=1, e=[-90, 0, 0])], at=(BX, BZ), block=[0.8, 0.8]); tap("trick", "Trick photo", "camera", BX, BZ, [1.1, 1.2, 1.1], "trick", [BX - 0.95, BZ + 0.5])
VX, VZ = 9.6, -0.7
put(props, [B(1.0, 0.5, 1.0, 0, 0, 0, "#f4ead6", r=0.02), B(1.12, 0.09, 1.12, 0, 0, 0, STONE2), B(1.1, 0.09, 1.1, 0, 0.5, 0, CREAM), F("half", 0.5, 0.3, 0.03, 0, 0.18, 0.51, GOLD, n=6)] + [S(0.07, 0.06, 0.06, -0.3 + i * 0.12, 0.15, 0.52, "#f3a0b0" if i % 2 else CREAM, n=6) for i in range(6)], at=(VX, VZ), block=[1.1, 1.1])
put(props, [C(0.2, 0.16, 0, 0, 0, "#34517f", top=0.24, n=12), C(0.28, 0.03, 0, 0, 0, "#34517f", n=12), C(0.19, 0.02, 0, 0.12, 0, "#ffcf5c", n=12)], at=(VX + 0.9, VZ + 0.75), block=[0.4, 0.4]); tap("statue", "Living statue", "coin", VX, VZ, [1.1, 2.2, 1.1], "statue", [VX - 0.1, 1.1], y=0.2)
# ---------- wishes, benches, lamps, orange trees, the map ----------
tap("wish", "Make a wish", "fl-wish", -8.3, -4.7, [2.6, 0.8, 0.8], "wish", [-8.3, -3.6]); tap("splash", "Splash", None, 8.6, -4.7, [3.0, 0.8, 0.8], "splash", [8.6, -3.6])
tap("play", "Play the fountain", "fl-harp", 0, WZ1 - 0.4, [5.4, 1.4, 1.0], "play", [-0.0, WZ1 + 0.75])
for i, (x, z) in enumerate(((-3.9, -3.0), (3.9, -3.0), (-15.9, -2.2), (15.9, -2.2), (-12.2, 0.3), (12.2, 0.3))): put(props, lamp(3.0), at=(x, z), block=[0.3, 0.3]); lamps.append({"at": [x, 3.1, z + 0.3], "r": 4.2})
for x, c in ((-13.6, 1), (13.7, 2)): put(props, bench(), at=(x, -0.9), block=[1.7, 0.6]); tap(f"bench{c}", "Sit down", "seat", x, -0.9, [1.7, 0.9, 0.6], "sit", seat={"p": [x, 0.47, -0.82]})
for x, z in ((-16.9, -3.6), (16.9, -3.6), (-18.6, -0.4), (18.6, -0.4), (-5.3, -10.6), (5.3, -10.6)): put(props, box_tree(1.7), at=(x, z), block=[0.6, 0.6])
board = [B(0.09, 1.9, 0.09, -0.62, 0, 0, GREEN), B(0.09, 1.9, 0.09, 0.62, 0, 0, GREEN), B(1.4, 1.0, 0.07, 0, 0.8, 0, GREEN), B(1.24, 0.84, 0.03, 0, 0.88, 0.04, "#f1e2c4"), F("tri", 0.3, 0.26, 0.02, 0, 1.3, 0.055, "#7fc4dc", n=1, e=[0, 0, 180]), B(0.9, 0.1, 0.02, 0, 1.54, 0.055, "#d9c08f"), B(0.1, 0.44, 0.02, -0.5, 1.12, 0.055, "#d9c08f"), B(0.1, 0.44, 0.02, 0.5, 1.12, 0.055, "#d9c08f"), T(0.03, [[-0.55, 1.0, 0.055], [0.1, 0.96, 0.055], [0.55, 1.03, 0.055]], "#7fc4dc", n=3), S(0.045, 0.045, 0.02, 0.2, 1.06, 0.06, "#ff4f7d", n=8), F("half", 1.5, 0.4, 0.1, 0, 1.96, 0, GREEN, n=8), B(1.5, 0.08, 0.14, 0, 1.8, 0, GREEN)]
put(props, board, at=(2.7, -1.3), ry=-14, block=[1.3, 0.3]); tap("map", "Map", "map", 2.7, -1.3, [1.4, 2.0, 0.4], "sheet:map", [2.5, -0.3])
for i in range(30): x = round(-23 + i * 1.6 + u(-0.4, 0.4), 2); quiet(props, [C(0.012, 0.24, 0, 0, 0, "leaf", n=4), S(0.06, 0.05, 0.06, 0, 0.22, 0, ("#f0627f", "#ffd35e", "#ffffff", "#b79ae0")[i % 4], n=6), S(0.07, 0.03, 0.04, 0.06, 0.02, 0, "leaf", n=5)], at=(x, 5.0 + (i * 7 % 5) * 0.32))
place = {"id": "fr-louvre", "name": "Louvre", "icon": "f-pyramid", "kind": "street", "area": [-24, -8.6, 24, 4.3], "view": {"tall": 8.4, "wide": 5.2, "pitch": 9, "y": 2.75, "portrait": {"tall": 11.6, "wide": 4.9, "pitch": 8, "y": 3.75}}, "sky": {"haze": [16, 40, 0.3], "horizon": -36, "sun": [0.22, 0.42]}, "ground": ground, "props": props, "taps": taps, "lamps": lamps, "arrive": {"start": {"at": [0, 2.6]}, "fr-gallery": {"at": [0, -7.55]}}}
finish("fr-louvre.json", place)
