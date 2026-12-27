"""The palace gardens: a round basin with toy sailboats, green chairs, a puppet theater and an ice cream cart. Writes src/data/places/fr-parc.json. What moves is in src/places/fr-parc.ts."""
from fr_riverkit import *
r = random.Random(5); u = r.uniform
props, taps, lamps = [], [], []
def tap(id, label, icon, x, z, box, act, stand=None, y=0, **k): taps.append({"id": id, "label": label, **({"icon": icon} if icon else {}), "at": [x, y, z], "box": box, **({"stand": stand} if stand else {}), "act": act, **k})
oval = lambda x, z, a, b, n=26: [[round(x + math.sin(i * 2 * math.pi / n) * a, 2), round(z + math.cos(i * 2 * math.pi / n) * b, 2)] for i in range(n)]
PX, PZ, PR = 0, -4.3, 3.3  # the basin
SAND, SAND2 = "#f1e2c4", "#e6d2ac"
ground = [{"r": [-70, -60, 70, 40], "c": "grass"}, {"r": [-70, 0.6, 70, 4.6], "c": SAND}, {"r": [-70, 4.6, 70, 4.75], "c": CREAM}, {"pts": oval(PX, PZ, 6.4, 5.6), "c": SAND}, {"r": [-1.7, -25, 1.7, -8], "c": SAND}, {"r": [-26, -10.6, 26, -9.0], "c": SAND}, {"r": [-17.4, -9.5, -10.6, 1], "c": SAND}, {"r": [6.2, -5.4, 10.4, 1], "c": SAND}, {"r": [-70, -27, 70, -23], "c": SAND2}, {"r": [-26, -9.5, -23.6, 1], "c": SAND}, {"r": [22.8, -9.5, 26, 1], "c": SAND}]
# ---------- the palace ----------
def wing(w, h, n, roof=1.7): s = w / n; return [B(w, h, 3, 0, 0, -1.5, STONE), B(w + 0.1, 0.22, 3.2, 0, h, -1.5, CREAM), B(w, 0.14, 0.12, 0, h * 0.5, 0.04, CREAM), B(w, 0.5, 0.14, 0, 0, 0.05, STONE2), row(F("arch", s * 0.5, h * 0.36, 0.05, -w / 2 + s / 2, h * 0.27, 0.05, "#ffe0a0", n=5, g="pane"), n, s), row(B(s * 0.42, h * 0.26, 0.05, -w / 2 + s / 2, h * 0.6, 0.05, "#ffe0a0", g="pane"), n, s), row(B(s * 0.54, 0.09, 0.14, -w / 2 + s / 2, h * 0.9, 0.06, CREAM), n, s), row(B(s * 0.16, h, 0.12, -w / 2, 0, 0.05, "#fbeed4"), n + 1, s), B(w - 0.1, roof, 0.1, 0, h + 0.16, -0.36, ZINC, e=[-22, 0, 0]), B(w - 0.3, roof - 0.1, 2.2, 0, h + 0.2, -1.8, ZINC2)]
def pav(w, h): return wing(w, h, 3, 2.6) + [B(w * 0.62, 0.12, 1.2, 0, h + 2.7, -1.5, GOLD), row(C(0.09, 1.0, -w * 0.3, h + 2.7, -1.5, "#e6a583", n=6), 2, w * 0.6)]
quiet(props, wing(8.4, 5.2, 6), at=(-7.7, -27)); quiet(props, wing(8.4, 5.2, 6), at=(7.7, -27)); quiet(props, wing(7.2, 5.2, 5), at=(-19, -27)); quiet(props, wing(7.2, 5.2, 5), at=(19, -27))
for x in (-13.7, 13.7): quiet(props, pav(4.4, 6.4), at=(x, -26.4))
mid = pav(6.6, 6.2) + [B(4.4, 0.4, 0.3, 0, 6.2, 0.1, CREAM), F("half", 4.2, 1.5, 0.3, 0, 6.6, 0.1, CREAM, n=10), C(0.62, 0.1, 0, 7.16, 0.28, GOLD, n=22, e=[90, 0, 0]), C(0.52, 0.12, 0, 7.17, 0.3, "#fffbe8", n=22, e=[90, 0, 0], g="glow"), B(0.05, 0.4, 0.03, 0, 7.17, 0.42, NAVY), B(0.05, 0.28, 0.03, 0.09, 7.12, 0.42, NAVY, e=[0, 0, -60]), D(1.3, 1.5, 1.2, 0, 8.7, -1.4, ZINC, n=14), C(0.04, 1.9, 0, 10.1, -1.4, GOLD, n=6), B(0.3, 0.42, 0.03, 0.17, 11.45, -1.4, "#3f63b0"), B(0.3, 0.42, 0.03, 0.47, 11.45, -1.4, "#ffffff"), B(0.3, 0.42, 0.03, 0.77, 11.45, -1.4, "#e8585f")]
quiet(props, mid, at=(0, -26.0))
# ---------- the terrace, with statues and vases ----------
for x in (-19.5, -11, 11, 19.5): quiet(props, balustrade(7.4 if abs(x) > 15 else 8.2, 0.42), at=(x, -14.6))
def statue(k): return [B(0.7, 1.0, 0.7, 0, 0, 0, STONE), B(0.82, 0.1, 0.82, 0, 1.0, 0, CREAM), L([[0.3, 1.1], [0.34, 1.2], [0.24, 1.7], [0.17, 2.1], [0.23, 2.42], [0.1, 2.62], [0.06, 2.7]], "#fbf4e4", 10), S(0.13, 0.17, 0.14, 0, 2.66, 0, "#fbf4e4", n=9), S(0.12, 0.1, 0.1, 0, 2.88, -0.08, "#f0e6d0", n=7), T(0.05, [[-0.2, 2.4, 0], [-0.36, 2.1, 0.12], [-0.12, 1.98, 0.24]], "#fbf4e4", n=4), T(0.05, [[0.2, 2.4, 0], [0.38, 2.3 + k * 0.25, 0.05], [0.42, 2.2 + k * 0.7, 0.1]], "#fbf4e4", n=4)]
for i, x in enumerate((-15.8, -6.4, 6.4, 15.8)): quiet(props, statue(i % 2), at=(x, -14.5))
for x in (-3.2, 3.2): quiet(props, urn(), at=(x, -14.5))
# Flower beds with little clipped hedges, in front of the terrace.
for s in (-1, 1):
    for x, w in ((6.2, 6.6), (14.4, 7.2), (21.6, 4.4)):
        q = [B(w, 0.3, 0.26, 0, 0, z, "hedge") for z in (-1.1, 1.1)] + [B(0.26, 0.3, 2.3, dx, 0, 0, "hedge") for dx in (-w / 2, w / 2)]
        for j, c in enumerate(("#f0627f", "#ffd35e", "#ffb3c6", "#fff4e0")): n = int((w - 0.8) / 0.46); q += [row(S(0.17, 0.15, 0.17, -w / 2 + 0.45 + (j % 2) * 0.2, 0.06, -0.72 + j * 0.46, c, n=6, season=["spring", "summer", "autumn"]), n, 0.46)]
        q += [K(0.3, 1.1, dx, 0, 0, "tree2", n=8) for dx in (-w * 0.25, w * 0.25)]
        for part_ in q: part_.pop("season", None)
        quiet(props, q, at=(s * x, -12.4))
quiet(props, [C(1.62, 0.12, 0, 0, 0, STONE2, n=24), C(1.5, 0.16, 0, 0, 0, "hedge", n=24)] + [S(0.17, 0.15, 0.17, math.sin(i * 0.449 + k) * rr, 0.12, math.cos(i * 0.449 + k) * rr, c, n=6) for k, (rr, c, n_) in enumerate(((1.25, "#f0627f", 14), (0.85, "#ffd35e", 14), (0.45, "#ffffff", 14))) for i in range(n_) if k < 2 or i % 2 == 0] + [K(0.22, 0.9, 0, 0.1, 0, "tree2", n=9)], at=(0, -12.0))
# Rows of trees, cut square at the top as they do it here.
def square(k): return [C(0.13, 2.1, 0, 0, 0, "#a58a70", top=0.1, n=6), B(2.0, 1.5, 1.6, 0, 1.95, 0, "tree2", r=0.22), B(1.7, 1.2, 1.2, 0, 2.6 + k * 0.1, 0.1, "tree", r=0.22)]
for i, x in enumerate((-29, -26.6, -21.4, -19, 19, 21.4, 26.6, 29)): quiet(props, square(i % 3), at=(x, -8.2 if abs(x) < 25 else -6.5))
for i, x in enumerate((-22.4, -8.8, 11.6, 22.2)): put(props, tree(4.8 + (i % 2) * 0.4, 1.6, i + 3, 9), at=(x, -5.6 if abs(x) > 10 else -7.6), block=[0.4, 0.4])
for i in range(16): x = -60 + i * 8 + u(-1, 1); quiet(props, [D(u(3.4, 4.6), u(4, 5.6), 2, 0, 0, 0, "tree2" if i % 2 else "tree", n=9)], at=(x, -36))
# Far away over the roofs: she knows that one.
f = "#c9a68c"; ty = lambda y: 1.5 * math.exp(-3.4 * y) + 0.05
q = [m for s in (-1, 1) for m in (T(0.13, [[s * ty(y), y * 9, 0] for y in (0, 0.1, 0.2, 0.35, 0.55, 0.9)], f, n=9),)] + [B(ty(y) * 2.3, 0.16, 0.2, 0, y * 9, 0, f) for y in (0.17, 0.35, 0.88)] + [T(0.05, [[-ty(a), a * 9, 0], [ty(b), b * 9, 0]], f, n=1) for a, b in ((0.35, 0.44), (0.44, 0.54), (0.54, 0.66), (0.66, 0.78))] + [T(0.05, [[ty(a), a * 9, 0], [-ty(b), b * 9, 0]], f, n=1) for a, b in ((0.35, 0.44), (0.44, 0.54), (0.54, 0.66), (0.66, 0.78))] + [T(0.08, [[-1.1, 0.4, 0], [-0.7, 1.15, 0], [0, 1.4, 0], [0.7, 1.15, 0], [1.1, 0.4, 0]], f, n=8), C(0.03, 1.2, 0, 8, 0, f, n=5)]
quiet(props, [dict(m) for m in q], at=(-9.4, 4.5, -44), k=1.75)
# ---------- the basin ----------
rim = [{"s": "lathe", "d": [40], "pts": [[PR + 0.42, 0], [PR + 0.42, 0.3], [PR + 0.46, 0.34], [PR + 0.46, 0.42], [PR, 0.42], [PR, 0.1]], "c": STONE}, {"s": "torus", "d": [PR + 0.23, 0.05], "p": [0, 0.42, 0], "e": [90, 0, 0], "c": CREAM, "n": 40}, C(PR + 0.02, 0.02, 0, 0.0, 0, "#7fc4d8", n=36)]
quiet(props, rim[:2], at=(PX, PZ))
for i in range(12): a = i * math.pi / 6; wall(props, PX + math.sin(a) * PR * 0.86, PZ + math.cos(a) * PR * 0.86, 1.75, 1.75)
wall(props, PX, PZ, 4.6, 4.6)
quiet(props, [L([[0.3, 0], [0.24, 0.2], [0.1, 0.32], [0.12, 0.5], [0.5, 0.66], [0.56, 0.72], [0.1, 0.7]], CREAM, 14), S(0.1, 0.12, 0.1, 0, 0.68, 0, GOLD, n=8)], at=(PX, 0.1, PZ))
tap("sail", "Sail a boat", "fe-sail", PX, PZ + PR + 0.2, [3.0, 0.8, 0.8], "sail", [0, 0.25])
# The rack with toy boats to borrow.
rack = [B(1.5, 0.08, 0.5, 0, 0.62, 0, "#c98a5c"), B(1.5, 0.08, 0.5, 0, 0.2, 0, "#c98a5c")] + [B(0.07, 1.0, 0.07, sx, 0, z, GREEN) for sx in (-0.72, 0.72) for z in (-0.2, 0.2)] + [T(0.03, [[-0.72, 1.0, -0.2], [0, 1.26, -0.2], [0.72, 1.0, -0.2]], GREEN, n=6)]
for i, c in enumerate((RED, "#5fae8a", "#4f86c6", "#f3a0b0")):
    x, y = -0.5 + (i % 3) * 0.5, 0.7 if i < 3 else 0.28; rack += [S(0.17, 0.07, 0.06, x, y, 0, c, n=9), C(0.007, 0.42, x + 0.02, y + 0.08, 0, "#8d6a54", n=5), F("tri", 0.17, 0.3, 0.01, x - 0.07, y + 0.3, 0, CREAM, n=1), F("tri", 0.11, 0.24, 0.01, x + 0.09, y + 0.27, 0, c, n=1)]
put(props, rack, at=(4.75, -1.0), ry=-24, block=[1.5, 0.6])
# ---------- green chairs ----------
def chair(c=GREEN): return [row(B(0.46, 0.025, 0.07, 0, 0.42, -0.17, c), 5, 0, 0, 0.085), row(B(0.4, 0.06, 0.02, 0, 0.6, -0.24, c, e=[-12, 0, 0]), 3, 0, 0.12, -0.026)] + [T(0.018, [[s * 0.23, 0, 0.22], [s * 0.24, 0.42, 0.2], [s * 0.26, 0.64, 0.14], [s * 0.25, 0.64, -0.2]], c, n=7) for s in (-1, 1)] + [T(0.018, [[s * 0.23, 0, -0.26], [s * 0.21, 0.42, -0.18], [s * 0.2, 0.94, -0.32]], c, n=5) for s in (-1, 1)]
for i, (x, z, ry) in enumerate(((-6.9, -2.6, 38), (-5.9, -1.2, 24), (-7.9, -1.2, 14), (5.7, -7.6, -36), (19.3, -1.6, -20), (18.2, -2.6, 10))):
    put(props, chair("#4f9a78" if i % 2 else "#3f8f6a"), at=(x, z), ry=ry, block=[0.5, 0.5])
    if i in (0, 1, 2, 4): a = math.radians(ry); tap(f"chair{i}", "Sit down", "fe-chair" if i in (1, 4) else None, x, z, [0.7, 1.0, 0.7], "sit", [round(x + math.sin(a) * 0.62, 2), round(z + math.cos(a) * 0.62, 2)], seat={"p": [x + math.sin(a) * 0.03, 0.43, z + math.cos(a) * 0.03], "ry": ry})
put(props, [C(0.28, 0.02, 0, 0.5, 0, "#4f9a78", n=16), C(0.03, 0.5, 0, 0, 0, GREEN, n=6), C(0.2, 0.02, 0, 0, 0, GREEN, n=12), B(0.2, 0.03, 0.14, 0.02, 0.52, 0, "#f0627f", e=[0, 20, 0]), B(0.18, 0.02, 0.13, 0.02, 0.55, 0, CREAM, e=[0, 20, 0])], at=(-6.95, -1.3), block=[0.5, 0.5])
# ---------- the puppet theater ----------
TX, TZ = -14, -6.4
th = [B(3.0, 1.05, 1.1, 0, 0, 0, "#3f8f6a", r=0.02), B(2.7, 0.75, 0.04, 0, 0.15, 0.56, "#58ad84"), F("star", 0.5, 0.5, 0.04, 0, 0.5, 0.6, GOLD, n=2), B(3.2, 0.1, 1.3, 0, 1.05, 0.02, GOLD, r=0.02), B(0.42, 1.7, 1.0, -1.29, 1.1, 0, "#3f8f6a"), B(0.42, 1.7, 1.0, 1.29, 1.1, 0, "#3f8f6a"), B(2.3, 1.7, 0.08, 0, 1.1, -0.46, "#6aa9d8"), B(3.1, 0.42, 1.1, 0, 2.7, 0, "#3f8f6a"), F("cloud", 0.7, 0.34, 0.02, -0.5, 2.3, -0.4, "#ffffff", n=4), F("cloud", 0.5, 0.26, 0.02, 0.55, 2.05, -0.4, "#ffffff", n=4)] + [B(0.3, 0.5, 0.02, -0.75 + i * 0.36, 1.15, -0.4, c) for i, c in enumerate(("#f7e2cc", "#fbecd6", "#f5dcd0", "#f7e2cc", "#fbecd6"))] + [F("tri", 0.38, 0.22, 0.02, -0.75 + i * 0.36, 1.76, -0.4, "#8d9dbd", n=1) for i in range(5)]
th += [row(B(0.215, 0.08, 1.5, -1.5, 3.12, 0.14, RED, e=[12, 0, 0]), 8, 0.43), row(B(0.215, 0.08, 1.5, -1.285, 3.12, 0.14, CREAM, e=[12, 0, 0]), 7, 0.43), row(F("half", 0.21, 0.14, 0.03, -1.5, 2.95, 0.87, RED, n=4, e=[0, 0, 180]), 8, 0.43), row(F("half", 0.21, 0.14, 0.03, -1.285, 2.95, 0.87, CREAM, n=4, e=[0, 0, 180]), 7, 0.43), row(S(0.05, 0.06, 0.05, -1.1, 2.6, 0.5, "#ffe2a0", n=7, g="glow"), 6, 0.44), S(0.16, 0.16, 0.16, 0, 3.42, 0, GOLD, n=9)]
put(props, th, at=(TX, TZ), block=[3.1, 1.3]); lamps.append({"at": [TX, 2.4, TZ + 1.2], "r": 4})
for z in (-3.4, -2.2): put(props, [B(3.0, 0.07, 0.36, 0, 0.36, 0, "#d9a76c", r=0.01), B(0.08, 0.36, 0.3, -1.2, 0, 0, GREEN), B(0.08, 0.36, 0.3, 1.2, 0, 0, GREEN)], at=(TX, z), block=[3.0, 0.4])
tap("puppets", "Puppet show", "fe-puppet", TX, TZ, [3.0, 3.4, 1.2], "puppets", [TX + 0.2, -4.6])
# ---------- the ice cream cart ----------
GX, GZ = 8.3, -4.0
cart = [B(1.7, 0.75, 0.8, 0, 0.3, 0, "#ffd1dc", r=0.04), B(1.8, 0.07, 0.9, 0, 1.05, 0, CREAM, r=0.02), B(1.5, 0.45, 0.03, 0, 0.45, 0.41, CREAM), F("heart", 0.3, 0.28, 0.03, 0, 0.67, 0.43, "#f0627f", n=4), {"s": "torus", "d": [0.3, 0.035], "p": [-0.55, 0.3, 0.46], "c": GOLD, "n": 18}, {"s": "torus", "d": [0.3, 0.035], "p": [0.55, 0.3, 0.46], "c": GOLD, "n": 18}, row(C(0.02, 1.2, -0.78, 1.1, -0.3, GOLD, n=6), 2, 1.56)] + [B(0.03, 0.56, 0.03, sx, 0.02, 0.46, GOLD) for sx in (-0.55, 0.55)] + [B(0.56, 0.03, 0.03, sx, 0.285, 0.46, GOLD) for sx in (-0.55, 0.55)]
cart += [m for i, c in enumerate(("#ffa8c0", "#ffe680", "#b9dd9a")) for m in (C(0.15, 0.05, -0.2 + i * 0.36, 1.12, 0.12, "#dfe6ee", n=12), D(0.13, 0.09, 0.13, -0.2 + i * 0.36, 1.15, 0.12, c, n=10))] + [row(B(0.25, 0.06, 1.1, -0.875, 2.3, 0.05, "#f0627f", e=[10, 0, 0]), 4, 0.5), row(B(0.25, 0.06, 1.1, -0.625, 2.3, 0.05, CREAM, e=[10, 0, 0]), 4, 0.5), row(F("half", 0.25, 0.14, 0.03, -0.875, 2.17, 0.6, "#f0627f", n=4, e=[0, 0, 180]), 4, 0.5), row(F("half", 0.25, 0.14, 0.03, -0.625, 2.17, 0.6, CREAM, n=4, e=[0, 0, 180]), 4, 0.5), K(0.17, 0.5, 0.95, 2.04, 0.3, "#e2ad66", n=10, e=[180, 0, 0]), S(0.2, 0.18, 0.2, 0.95, 2.5, 0.3, "#ffa8c0", n=9)] + [K(0.05, 0.16, 0.72, 1.12 + i * 0.03, -0.24, "#e2ad66", n=7) for i in range(3)]
put(props, cart, at=(GX, GZ), block=[1.9, 0.9]); lamps.append({"at": [GX, 2.2, GZ + 0.9], "r": 3.4}); tap("glace", "Ice cream", "fe-glace", GX, GZ, [1.8, 2.4, 0.8], "glace", [GX - 0.1, -2.7])
# ---------- petals to jump in, and pigeons ----------
tap("petals", "Big jump", "fe-petal", 14.2, -2.4, [1.9, 0.6, 1.3], "petals", [14.2, -1.0])
for when, (p1, p2, p3) in {("spring", "summer"): ("#ffb3cc", "#ff9ec0", "#ffd0de"), ("autumn",): ("#f3a04e", "#e27a3c", "#ffd06a"), ("winter",): ("#f4f8ff", "#e6effb", "#ffffff")}.items():
    quiet(props, [S(0.95, 0.24, 0.62, 0, -0.06, 0, p1, n=12), S(0.6, 0.3, 0.42, 0.2, 0, -0.08, p2, n=10), S(0.4, 0.2, 0.3, -0.45, 0.02, 0.1, p3, n=9)], at=(14.2, -2.4), season=list(when))
    quiet(props, [C(0.13, 2.4, 0, 0, 0, "#a58a70", top=0.1, n=6)] + [S(1.15, 0.9, 0.9, -0.5, 2.0, 0, p1, n=9), S(1.1, 0.95, 0.9, 0.55, 2.2, 0.05, p3, n=9), S(0.9, 0.8, 0.8, 0, 2.9, 0, p2, n=9)], at=(13.4, -4.6), season=list(when))
wall(props, 14.2, -2.5, 1.5, 0.8)
put(props, [B(0.05, 1.5, 0.05, 0, 0, 0, "#c98a5c", e=[0, 0, 14]), B(0.5, 0.05, 0.05, -0.2, 0.02, 0, GREEN)] + [B(0.02, 0.18, 0.02, -0.4 + i * 0.07, -0.02, 0.02, GREEN) for i in range(7)], at=(15.6, -3.0), block=[0.5, 0.3])
wall(props, 13.4, -4.6, 0.4, 0.4)
tap("pigeons", "Pigeons", None, -19.4, 0.8, [2.0, 0.5, 1.2], "pigeons", [-19.4, 2.0])
# ---------- lamps, the map, benches, things at the front ----------
for i, x in enumerate((-10.0, -4.6, 5.9, 11.4, 21.6)): put(props, lamp(3.1), at=(x, 0.1 if x not in (5.9,) else 0.2), block=[0.3, 0.3]); lamps.append({"at": [x, 3.2, 0.4], "r": 4.2}) if abs(x) < 11 else None
board = [B(0.09, 1.9, 0.09, -0.62, 0, 0, GREEN), B(0.09, 1.9, 0.09, 0.62, 0, 0, GREEN), B(1.4, 1.0, 0.07, 0, 0.8, 0, GREEN), B(1.24, 0.84, 0.03, 0, 0.88, 0.04, "#dcebc8"), S(0.16, 0.12, 0.02, 0.0, 1.2, 0.055, "#7fc4dc", n=10), B(0.3, 0.1, 0.02, 0, 1.52, 0.055, "#e6cfa0"), T(0.03, [[-0.55, 1.0, 0.055], [0.1, 0.98, 0.055], [0.55, 1.1, 0.055]], "#fff4e0", n=3), S(0.045, 0.045, 0.02, 0.2, 1.04, 0.06, "#ff4f7d", n=8), F("half", 1.5, 0.4, 0.1, 0, 1.96, 0, GREEN, n=8), B(1.5, 0.08, 0.14, 0, 1.8, 0, GREEN)]
put(props, board, at=(3.0, 0.75), ry=-16, block=[1.3, 0.3])
tap("map", "Map", "map", 3.0, 0.75, [1.4, 2.0, 0.4], "sheet:map", [2.9, 1.7])
put(props, bench(), at=(11.0, -0.4), block=[1.7, 0.6]); tap("bench", "Sit down", "seat", 11.0, -0.4, [1.7, 0.9, 0.6], "sit", seat={"p": [11.0, 0.47, -0.32]})
for i, x in enumerate((-17.2, -9.2, 12.9, 17)): put(props, box_tree(1.7), at=(x, 0.15), block=[0.6, 0.6])
for i in range(34):
    x = round(-25 + i * 1.5 + u(-0.4, 0.4), 2); quiet(props, [C(0.012, 0.24, 0, 0, 0, "leaf", n=4), S(0.06, 0.05, 0.06, 0, 0.22, 0, ("#f0627f", "#ffd35e", "#ffffff", "#b79ae0")[i % 4], n=6), S(0.07, 0.03, 0.04, 0.06, 0.02, 0, "leaf", n=5)], at=(x, 5.0 + (i * 7 % 5) * 0.32))
place = {"id": "fr-parc", "name": "Palace gardens", "icon": "f-fountain", "kind": "street", "area": [-24, -8.6, 24, 4.3], "view": {"tall": 7.4, "wide": 5.2, "pitch": 12, "y": 2.2, "portrait": {"tall": 10.0, "wide": 4.9, "pitch": 12, "y": 2.95}}, "sky": {"haze": [16, 34, 0.42], "horizon": -36, "sun": [0.16, 0.3]}, "ground": ground, "props": props, "taps": taps, "lamps": lamps[:5], "arrive": {"start": {"at": [0, 2.6]}}}
finish("fr-parc.json", place)
