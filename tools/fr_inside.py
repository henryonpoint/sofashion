"""Three rooms in Paris: the grand café, the crêpe kitchen and the vintage shop. Writes src/data/places/fr-{cafe,bistro,vintage}.json.
Change this, not the JSON: python3 tools/fr_inside.py [cafe bistro vintage]"""
import math, os, random, sys
import townkit
from townkit import *

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../src/data/places")
GOLD, CR = "#dba545", "#fff3e0"


class Room:
    """Collects the things of one place."""
    def __init__(s): s.props, s.taps, s.lamps = [], [], []
    def put(s, parts=None, **k): s.props.append(prop(parts, **k))
    def quiet(s, parts=None, **k): s.put(parts, **{"block": False, "shadow": False, **k})
    def tap(s, id, label, at, box, act=None, **k): s.taps.append({"id": id, "label": label, "at": list(at), "box": list(box), "act": act or id, **k})
    def lamp(s, x, y, z, r=3.2, col="#ffd9a0", always=True): s.lamps.append({"at": [x, y, z], "r": r, "col": col, **({"always": True} if always else {})})
    def sit(s, id, p, ry=0, stand=None, icon=None, label="Sit down"):
        a = math.radians(ry); st = stand or [round(p[0] + math.sin(a) * 0.62, 2), round(p[2] + math.cos(a) * 0.62, 2)]
        s.tap(id, label, (p[0], 0, p[2]), (0.6, 0.95, 0.6), "sit", stand=st, seat={"p": list(p), "ry": ry}, **({"icon": icon} if icon else {}))


def half(w, t, x, y, z, c, n=10, **k): return F("half", w, w, t, x, y, z, c, n=n, **k)
def round_table(top="#fdf8f0", edge=GOLD, foot="#2c3a3a", r=0.36):
    """Marble on an iron foot."""
    return [C(r, 0.035, 0, 0.71, 0, top, n=20, f="marble"), C(r + 0.012, 0.022, 0, 0.7, 0, edge, n=20, f="metal"), C(0.028, 0.66, 0, 0.05, 0, foot, n=8), C(0.05, 0.05, 0, 0.36, 0, foot, n=8)] + [T(0.022, [[0, 0.16, 0], [math.sin(a) * 0.14, 0.1, math.cos(a) * 0.14], [math.sin(a) * 0.27, 0.012, math.cos(a) * 0.27]], foot, n=3) for a in (0.5, 2.6, 4.7)]
def rattan(c="#c9414e", c2="#fff3e0", cane="#c98f4e"):
    """A woven terrace chair with a round back. Seat at 0.46."""
    p = [B(0.42, 0.05, 0.4, 0, 0.42, 0, c2, r=0.02), O(0.2, 0.02, 0, 0.45, 0, cane, n=16, e=[90, 0, 0])]
    p += [T(0.017, [[s * 0.19, 0, 0.18], [s * 0.18, 0.44, 0.16]], cane, n=1) for s in (-1, 1)]
    p += [T(0.017, [[-0.2, 0, -0.2], [-0.2, 0.46, -0.18], [-0.2, 0.74, -0.22], [-0.1, 0.92, -0.25], [0.1, 0.92, -0.25], [0.2, 0.74, -0.22], [0.2, 0.46, -0.18], [0.2, 0, -0.2]], cane, n=6)]
    # the weave: a checked back and seat
    for j in range(6):
        for i in range(5):
            if j == 5 and i in (0, 4): continue
            p.append(B(0.07, 0.066, 0.012, (i - 2) * 0.072, 0.5 + j * 0.068, -0.2 - j * 0.009, c if (i + j) % 2 else c2, r=0))
    p += [B(0.075, 0.012, 0.075, (i - 2) * 0.078, 0.464, (j - 2) * 0.074, c if (i + j) % 2 else c2, r=0) for i in range(5) for j in range(5) if (i + j) % 2]
    return p
def bent(c="#7a4030", seat="#c79a62"):
    """A bentwood café chair."""
    p = [C(0.2, 0.035, 0, 0.44, 0, c, n=13), C(0.165, 0.01, 0, 0.472, 0, seat, n=12), O(0.15, 0.011, 0, 0.24, 0, c, n=14, e=[90, 0, 0])]
    p += [T(0.015, [[s * 0.13, 0.44, 0.13], [s * 0.17, 0, 0.18]], c, n=1) for s in (-1, 1)]
    p += [T(0.016, [[-0.18, 0, -0.2], [-0.16, 0.45, -0.16], [-0.17, 0.75, -0.2], [0, 0.92, -0.23], [0.17, 0.75, -0.2], [0.16, 0.45, -0.16], [0.18, 0, -0.2]], c, n=6), T(0.012, [[-0.1, 0.46, -0.16], [-0.1, 0.7, -0.195], [0, 0.8, -0.21], [0.1, 0.7, -0.195], [0.1, 0.46, -0.16]], c, n=5)]
    return p
def globes(n, r, c=GOLD, size=0.1, drop=0.7):
    """A ring of milk-glass globes on a brass stem."""
    p = [C(0.014, drop, 0, 0, 0, c, n=5), C(0.07, 0.04, 0, drop - 0.03, 0, c, n=10), O(r, 0.016, 0, 0, 0, c, n=18, e=[90, 0, 0]), S(0.06, 0.06, 0.06, 0, -0.06, 0, c, n=9)]
    for i in range(n):
        a = i * 2 * math.pi / n + 0.3; x, z = math.sin(a) * r, math.cos(a) * r
        p += [T(0.012, [[0, 0, 0], [x * 0.55, 0.1, z * 0.55], [x, 0.02, z]], c, n=3), C(0.035, 0.03, x, -0.02, z, c, n=6), S(size, size, size, x, -0.02 - size * 1.95, z, "#fff4d6", n=9, g="glow")]
    return p + [H(r * 1.5, 0, -0.15, 0.2, "#ffdf9e", n=12)]
def syrup(x, y, z, c, k=1.0, cap="#dba545"): return move([C(0.042, 0.17, 0, 0, 0, c, top=0.036, n=6, g="glow"), K(0.036, 0.07, 0, 0.17, 0, c, n=6, g="glow"), B(0.03, 0.045, 0.03, 0, 0.215, 0, cap, r=0), B(0.052, 0.062, 0.01, 0, 0.05, 0.036, "#fff6e4", r=0)], x, y, z, k)
def leafy(x, y, z, w, n, cols, seed=1, leaf=("#4f9e62", "#74bb6d")):
    """A low bank of leaves with flowers in it, for window boxes."""
    r = random.Random(seed); p = []
    for i in range(n): p.append(S(0.085, 0.075, 0.08, x - w / 2 + (i + 0.5) * w / n, y + r.random() * 0.03, z + (r.random() - 0.5) * 0.06, leaf[i % 2], n=7, g="sway"))
    for i in range(n * 2): p.append(S(0.03, 0.028, 0.026, x - w / 2 + r.random() * w, y + 0.09 + r.random() * 0.07, z + 0.05 + r.random() * 0.03, cols[i % len(cols)], n=6, g="sway"))
    return p


# ---------------------------------------------------------------- the grand café
def cafe():
    q = Room(); Z = -3.0; GR, GR2, GR3 = "#1f5548", "#2d6f5e", "#174236"; OX, OX2 = "#a8323f", "#c24a55"; ZN = "#cfd6dc"
    # The front: a green wooden shop window over most of the left half, with the avenue behind it.
    fr = [B(0.16, 3.2, 0.2, x, 0, 0.1, GR) for x in (-4.42, -3.92, -2.76, -0.98)] + [B(3.6, 0.3, 0.26, -2.7, 3.16, 0.12, GR), B(3.7, 0.07, 0.34, -2.7, 3.44, 0.12, GOLD), B(3.6, 0.05, 0.3, -2.7, 3.14, 0.12, GOLD), B(3.4, 0.09, 0.14, -2.7, 2.42, 0.1, GR)]
    fr += [B(0.05, 0.72, 0.08, x, 2.48, 0.08, GR2) for x in (-3.34, -2.17, -1.57)] + [B(0.36, 0.86, 0.12, -4.17, 0, 0.08, GR), B(1.64, 0.5, 0.36, -1.87, 0, 0.18, GR), B(1.72, 0.05, 0.42, -1.87, 0.5, 0.18, "#fdf8f0", f="marble"), B(0.05, 1.9, 0.07, -1.87, 0.52, 0.06, GR2)] + [B(0.46, 0.3, 0.03, -1.87 + i * 0.52, 0.1, 0.365, GR2) for i in (-1, 0, 1)] + [O(0.09, 0.012, -1.87 + i * 0.52, 0.25, 0.385, GOLD, n=14) for i in (-1, 0, 1)]
    # Door: glass from knee to top, brass bar.
    fr += [B(0.1, 2.36, 0.07, x, 0.02, 0.1, GR2) for x in (-3.8, -2.88)] + [B(0.86, 0.12, 0.07, -3.34, 2.28, 0.1, GR2), B(0.86, 0.62, 0.07, -3.34, 0.02, 0.1, GR2), B(0.62, 0.38, 0.03, -3.34, 0.13, 0.14, GR), B(0.98, 0.05, 0.06, -3.34, 0.64, 0.12, GOLD), C(0.02, 0.62, -3.0, 0.86, 0.19, GOLD, n=7), B(0.03, 0.03, 0.08, -3.0, 0.92, 0.16, GOLD), B(0.03, 0.03, 0.08, -3.0, 1.38, 0.16, GOLD)]
    # The edge of the awning outside, seen through the top lights.
    fr += [B(0.17, 0.2, 0.02, -4.35 + i * 0.172, 2.84, 0.05, ("#c9414e", CR)[i % 2], r=0) for i in range(20)] + [half(0.172, 0.02, -4.35 + i * 0.172, 2.84, 0.05, ("#c9414e", CR)[i % 2], n=5, e=[0, 0, 180]) for i in range(20)]
    q.quiet(fr, at=(0, 0, Z)); q.quiet([B(1.2, 0.02, 0.62, 0, 0, 0, GR3), B(1.08, 0.028, 0.5, 0, 0, 0, "#c79a62")], at=(-3.34, -2.42))
    q.tap("out", "Go outside", (-3.34, 0, -2.9), (1.1, 2.35, 0.4), "go:fr-champs.fr-cafe", icon="go-out", stand=[-3.34, -2.2])
    # Flowers on the sill, and an accordion somebody left there.
    q.quiet([B(0.5, 0.13, 0.16, -2.32, 0.55, 0.2, "#c96f4e")] + leafy(-2.32, 0.66, 0.2, 0.46, 5, ("#e8485e", "#ff8fa8", "#fff3e0")), at=(0, 0, Z))
    acc = [B(0.13, 0.3, 0.17, -0.17, 0, 0, OX, r=0.03), B(0.13, 0.3, 0.17, 0.17, 0, 0, OX, r=0.03), B(0.02, 0.26, 0.14, -0.1, 0.02, 0, GOLD), B(0.02, 0.26, 0.14, 0.1, 0.02, 0, GOLD)] + [B(0.034, 0.24 + 0.025 * (i % 2), 0.13 + 0.02 * (i % 2), -0.075 + i * 0.0375, 0.02, 0, (CR, "#e2b8a4")[i % 2], r=0) for i in range(5)] + [B(0.012, 0.024, 0.05, 0.2, 0.05 + i * 0.03, 0.082, ("#fffaf0", "#2b2530")[i % 2], r=0) for i in range(7)] + [B(0.016, 0.016, 0.008, -0.2 + (i % 3) * 0.028, 0.07 + (i // 3) * 0.045, 0.084, "#fffaf0", r=0) for i in range(12)]
    q.quiet(acc, at=(-1.45, 0.55, Z + 0.2), id="accordion"); q.tap("accordion", "Accordion", (-1.45, 0.5, Z + 0.2), (0.5, 0.45, 0.4), icon="music", stand=[-1.45, -2.2], face=180)
    # A slim iron column with a gilded head.
    q.put([C(0.13, 0.32, 0, 0, 0, GR3, n=14), C(0.14, 0.03, 0, 0.32, 0, GOLD, n=14), C(0.062, 3.1, 0, 0.33, 0, GR2, n=12), O(0.066, 0.014, 0, 1.2, 0, GOLD, n=12, e=[90, 0, 0]), C(0.07, 0.24, 0, 3.32, 0, GOLD, top=0.16, n=12), B(0.36, 0.1, 0.36, 0, 3.56, 0, GR2), *[F("leaf", 0.1, 0.22, 0.02, math.sin(a) * 0.12, 3.44, math.cos(a) * 0.12, "#f0c56a", n=3, e=[-18, math.degrees(a), 0]) for a in [i * math.pi / 3 for i in range(6)]]], at=(-0.72, -1.15), block=[0.26, 0.26])
    # Behind the bar: green cupboards, three mirrors in gold arches, shelves of colored syrups, a clock.
    bk = [B(5.2, 0.92, 0.46, 1.86, 0, 0.23, GR), B(5.26, 0.05, 0.52, 1.86, 0.92, 0.24, "#fdf8f0", f="marble"), B(5.2, 0.3, 0.26, 1.86, 3.5, 0.12, GR), B(5.3, 0.07, 0.32, 1.86, 3.78, 0.12, GOLD), B(5.2, 0.05, 0.3, 1.86, 3.48, 0.12, GOLD), B(5.2, 2.56, 0.06, 1.86, 0.95, 0.02, GR3)]
    bk += [B(0.56, 0.62, 0.02, -0.42 + i * 0.65, 0.14, 0.465, GR2) for i in range(8)] + [S(0.02, 0.02, 0.02, -0.42 + i * 0.65, 0.46, 0.485, GOLD, n=6) for i in range(8)]
    for x, w, h in ((0.02, 1.3, 2.3), (1.86, 1.9, 2.42), (3.7, 1.3, 2.3)):
        r = w / 2; s = h - r; bk += [B(w, s, 0.02, x, 0.97, 0.06, "#cfe2e2", g="glow"), half(w, 0.02, x, 0.97 + s, 0.06, "#cfe2e2", n=12, g="glow")] + [B(0.075, s, 0.12, x + k * (r + 0.02), 0.97, 0.1, GOLD) for k in (-1, 1)] + [part("torus", [r + 0.02, 0.04, 180], [x, 0.97 + s, 0.1], GOLD, n=20)]
        bk += [B(0.09, w * 0.8, 0.012, x + a * w * 0.24, 1.15, 0.07, "#e6f1ef", g="glow", e=[0, 0, -28], r=0) for a in (-0.6, 0.5)]
        bk += [F("leaf", 0.13, 0.3, 0.04, x + k * 0.1, 0.97 + h + 0.05, 0.13, "#f0c56a", n=3, e=[0, 0, -k * 48]) for k in (-1, 1)] + [S(0.055, 0.055, 0.04, x, 0.95 + h, 0.14, "#f0c56a", n=8)]
    SY = ("#e8455c", "#f29a3a", "#f6cf4a", "#7fc561", "#38b39a", "#5a9ad8", "#a56fd0", "#f08ab0")
    for x, n, k in ((0.02, 6, 0), (3.7, 6, 3)):
        for j, y in enumerate((1.5, 1.98)):
            bk += [B(1.22, 0.025, 0.2, x, y, 0.18, "#eaf6f4"), B(1.22, 0.012, 0.012, x, y + 0.006, 0.28, GOLD)] + [z for i in range(n) for z in syrup(x - 0.48 + i * 0.192, y + 0.025, 0.18, SY[(i + j * 3 + k) % 8], 1.05 if (i + j) % 2 else 0.92)]
    for y in (2.46,): bk += [B(1.0, 0.025, 0.2, x, y, 0.18, "#eaf6f4") for x in (0.02, 3.7)] + [z for x in (0.02, 3.7) for i in range(4) for z in (B(0.05, 0.01, 0.05, x - 0.33 + i * 0.22, y + 0.025, 0.18, "#ffffff", r=0), B(0.012, 0.07, 0.012, x - 0.33 + i * 0.22, y + 0.03, 0.18, "#ffffff", r=0), K(0.055, 0.075, x - 0.33 + i * 0.22, y + 0.1, 0.18, "#ffffff", n=6, e=[180, 0, 0]))]
    # Cups in rows on the marble.
    bk += [z for i in range(7) for j in range(2) for z in (C(0.045, 0.05, 2.66 + i * 0.12, 0.97 + j * 0.05, 0.2, (CR, "#fff")[j], top=0.055, n=6),)]
    q.quiet(bk, at=(0, 0, Z)); q.lamp(1.8, 2.6, -2.2, 3.4, "#ffe0b0")
    clock = [C(0.36, 0.09, 0, 0, 0, GOLD, n=28, e=[90, 0, 0]), C(0.31, 0.02, 0, 0, 0.085, "#fffaf0", n=28, e=[90, 0, 0], g="glow")] + [B(0.02, 0.06 if i % 3 else 0.09, 0.01, math.sin(i * math.pi / 6) * 0.255, math.cos(i * math.pi / 6) * 0.255 - 0.03, 0.11, "#2b2530", r=0, e=[0, 0, -i * 30]) for i in range(12)]
    q.quiet(clock, at=(1.86, 2.75, Z + 0.12), id="clock"); q.quiet([B(0.026, 0.2, 0.014, 0, 0, 0, "#2b2530"), S(0.03, 0.03, 0.014, 0, -0.03, 0, OX, n=8)], at=(1.86, 2.75, Z + 0.25), id="hand1"); q.quiet([B(0.032, 0.14, 0.014, 0, 0, 0, "#2b2530")], at=(1.86, 2.75, Z + 0.24), id="hand2")
    q.tap("clock", "Turn the clock", (1.86, 2.4, Z + 0.2), (0.75, 0.75, 0.3), stand=[0.2, -0.75], face=150)
    # The coffee machine: a copper dome with an eagle's worth of brass.
    m = [B(0.62, 0.1, 0.34, 0, 0, 0, GOLD, r=0.02, f="metal"), C(0.2, 0.52, 0, 0.1, 0, "#d9794e", n=16, f="metal"), C(0.21, 0.035, 0, 0.16, 0, GOLD, n=16), C(0.21, 0.035, 0, 0.55, 0, GOLD, n=16), D(0.2, 0.17, 0.2, 0, 0.6, 0, "#d9794e", n=16, f="metal"), C(0.03, 0.06, 0, 0.76, 0, GOLD, n=8), S(0.045, 0.045, 0.045, 0, 0.81, 0, GOLD, n=10), C(0.07, 0.02, 0, 0.36, 0.2, GOLD, n=16, e=[90, 0, 0]), C(0.055, 0.01, 0, 0.36, 0.222, "#fffaf0", n=16, e=[90, 0, 0]), B(0.008, 0.045, 0.006, 0.006, 0.36, 0.235, "#a8323f", r=0, e=[0, 0, -35])]
    for s in (-1, 1): m += [T(0.018, [[s * 0.16, 0.3, 0.12], [s * 0.25, 0.32, 0.16], [s * 0.26, 0.2, 0.17]], GOLD, n=3), C(0.05, 0.05, s * 0.26, 0.16, 0.17, "#b9c1c8", n=10), C(0.013, 0.15, s * 0.26, 0.18, 0.18, "#4a2c2c", n=6, e=[90, 0, 0]), C(0.036, 0.045, s * 0.26, 0.1, 0.17, "#ffffff", top=0.044, n=10)]
    q.quiet(m, at=(1.12, 0.97, Z + 0.26), id="machine"); q.tap("coffee", "A coffee", (1.12, 0.95, Z + 0.3), (0.8, 0.9, 0.5), icon="s-latteheart", stand=[0.55, -0.72], face=160)
    q.tap("syrup", "A cordial", (0.02, 1.45, Z + 0.2), (1.2, 0.85, 0.4), icon="fi-syrup", stand=[-0.15, -2.2], face=180)
    # The bar itself: green panels, a brass rail for her foot, a thick zinc top with a round end.
    X0, X1, BZ = 0.35, 3.75, -1.5; L = X1 - X0; M = (X0 + X1) / 2
    br = [B(L, 0.9, 0.56, M, 0.06, BZ, GR), B(L - 0.05, 0.08, 0.5, M, 0, BZ, GR3), C(0.28, 0.9, X0, 0.06, BZ, GR, n=24), C(0.25, 0.08, X0, 0, BZ, GR3, n=20), B(L, 0.075, 0.76, M, 0.97, BZ, ZN, r=0.03, f="metal"), C(0.38, 0.075, X0, 0.97, BZ, ZN, n=30, r=0.03, f="metal"), B(L, 0.03, 0.66, M, 0.945, BZ, GOLD, f="metal"), C(0.33, 0.03, X0, 0.945, BZ, GOLD, n=26, f="metal")]
    n = 6; w = L / n
    for i in range(n):
        x = X0 + (i + 0.5) * w; br += [B(w - 0.1, 0.62, 0.02, x, 0.2, BZ + 0.285, GR2), B(w - 0.2, 0.5, 0.02, x, 0.26, BZ + 0.297, GR), *[B(0.13, 0.05, 0.02, x, 0.485, BZ + 0.315, GOLD, r=0, e=[0, 0, a]) for a in (0, 60, 120)], B(0.05, 0.05, 0.02, x, 0.485, BZ + 0.325, "#f7dd97", r=0, e=[0, 0, 45]), B(0.045, 0.78, 0.04, x - w / 2 + 0.0, 0.14, BZ + 0.29, GOLD)]
    br += [T(0.022, [[X0, 0.17, BZ + 0.44], [X1, 0.17, BZ + 0.44]], GOLD, n=1)] + [T(0.014, [[x, 0.17, BZ + 0.44], [x, 0.17, BZ + 0.28]], GOLD, n=1) for x in (X0 + 0.1, M, X1 - 0.1)]
    q.put(br, at=(0, 0), block=False); q.quiet([B(0.02, 0.01, 0.02, 0, 0, 0, GR3, r=0)], at=(M - 0.1, BZ), block=[L + 0.45, 0.74])
    q.tap("tray", "Make breakfast", (1.55, 0.9, BZ), (1.5, 0.75, 0.7), icon="fi-tray", stand=[1.55, -0.72], face=180)
    # A glass bell with cream puffs at the end of the bar.
    bell = [L_ for L_ in (C(0.12, 0.02, 0, 0, 0, "#ffffff", n=16), C(0.03, 0.1, 0, 0.02, 0, "#ffffff", n=8), C(0.21, 0.025, 0, 0.12, 0, "#ffffff", n=24))]
    for i in range(7):
        a = i * 1.047; r = 0 if i == 6 else 0.115; y = 0.21 if i == 6 else 0.145; bell += [S(0.056, 0.044, 0.056, math.sin(a) * r, y, math.cos(a) * r, "#e0a35a", n=9), D(0.05, 0.03, 0.05, math.sin(a) * r, y + 0.062, math.cos(a) * r, ("#ff9db8", "#7a4230", "#fff3e0")[i % 3], n=9), S(0.012, 0.01, 0.012, math.sin(a) * r, y + 0.088, math.cos(a) * r, "#fffaf0", n=5)]
    q.quiet(bell, at=(3.28, 1.045, BZ), id="puffs"); q.quiet([D(0.2, 0.3, 0.2, 0, 0.145, 0, "#eaf8ff", n=18, g="glass"), S(0.025, 0.025, 0.025, 0, 0.44, 0, GOLD, n=8)], at=(3.28, 1.045, BZ))
    q.tap("puffs", "A cream puff", (3.28, 1.0, BZ), (0.5, 0.55, 0.5), icon="fi-puff", stand=[3.05, -0.72], face=165)
    # Red leather along the right wall under a brass rail, two tables, bentwood chairs.
    BZ0, BZ1 = -0.55, 2.55; bl = BZ1 - BZ0; bm = (BZ0 + BZ1) / 2; n = 5
    bq = [B(0.56, 0.3, bl, 4.16, 0.06, bm, GR), B(0.6, 0.06, bl + 0.02, 4.15, 0, bm, GR3), B(0.12, 1.12, bl, 4.42, 0.06, bm, GR), B(0.18, 0.05, bl + 0.04, 4.4, 1.18, bm, GOLD), T(0.016, [[4.36, 1.42, BZ0 + 0.05], [4.36, 1.42, BZ1 - 0.05]], GOLD, n=1)] + [C(0.012, 0.22, 4.36, 1.2, z, GOLD, n=5) for z in (BZ0 + 0.1, bm, BZ1 - 0.1)]
    bq += [B(0.54, 0.13, bl - 0.02, 4.12, 0.34, bm, OX, r=0.045, f="leather"), B(0.12, 0.56, bl - 0.02, 4.33, 0.52, bm, OX, r=0.045, f="leather")]
    for i in range(1, n): z = BZ0 + i * bl / n; bq += [B(0.5, 0.004, 0.014, 4.12, 0.468, z, "#7d2230", r=0), B(0.004, 0.5, 0.014, 4.269, 0.55, z, "#7d2230", r=0)]
    bq += [B(0.012, 0.028, 0.028, 4.27, y, BZ0 + (i + 0.5) * bl / n + k * 0.14, GOLD, r=0, e=[45, 0, 0]) for i in range(n) for y in (0.7, 0.88) for k in (-1, 1)]
    q.put(bq, at=(0, 0), block=False); q.quiet([B(0.02, 0.01, 0.02, 0, 0, 0, GR3, r=0)], at=(4.17, bm), block=[0.6, bl])
    # Big mirror over the bench.
    q.quiet([B(0.05, 1.3, 2.7, 4.46, 1.6, bm, GOLD), B(0.06, 1.16, 2.56, 4.445, 1.67, bm, "#d7e8e6", g="glow"), B(0.065, 1.0, 0.12, 4.44, 1.75, bm - 0.7, "#eaf4f2", g="glow", e=[24, 0, 0], r=0), B(0.065, 1.0, 0.05, 4.44, 1.75, bm - 0.45, "#eaf4f2", g="glow", e=[24, 0, 0], r=0)])
    for i, z in enumerate((0.35, 1.75)):
        q.put(round_table(), at=(3.42, z), block=[0.62, 0.62]); q.put(bent(), at=(2.72, z), ry=90, block=[0.4, 0.4])
        q.sit(f"b{i}", (4.05, 0.47, z + 0.02), -90, stand=[3.42, z + (0.72 if i == 0 else -0.68)], icon="seat" if i == 0 else None); q.sit(f"c{i}", (2.74, 0.47, z), 90, stand=[2.3, z + 0.3])
    # On the first table: a small lamp and a sugar bowl.
    q.quiet([C(0.05, 0.02, 0, 0, 0, GOLD, n=12), C(0.01, 0.2, 0, 0.02, 0, GOLD, n=5), C(0.1, 0.1, 0, 0.2, 0, "#c9414e", top=0.055, n=14), H(0.4, 0, 0.22, 0.05, "#ffc890", n=10)], at=(3.56, 0.745, 1.56)); q.lamp(3.5, 1.3, 1.4, 2.2, "#ffc890")
    q.lamp(-2.2, 2.4, 0.3, 3.4); q.lamp(1.2, 2.4, 0.6, 3.4)
    # By the window: marble table and woven chairs, like outside.
    q.put(round_table(r=0.4), at=(-2.55, 0.3), block=[0.7, 0.7]); q.put(rattan(), at=(-3.35, 0.42), ry=75, block=[0.42, 0.42]); q.put(rattan(), at=(-1.8, 0.05), ry=-72, block=[0.42, 0.42])
    q.sit("t0", (-3.33, 0.47, 0.42), 75, stand=[-3.1, 1.0], icon="seat"); q.sit("t1", (-1.82, 0.47, 0.05), -72, stand=[-1.75, 0.62])
    # Newspapers on sticks and a small palm at the left wall.
    ns = [B(0.05, 1.25, 0.05, 0, 0, -0.34, "#7a4030"), B(0.05, 1.25, 0.05, 0, 0, 0.34, "#7a4030"), B(0.06, 0.05, 0.74, 0, 1.2, 0, "#7a4030"), B(0.3, 0.04, 0.05, 0.02, 0, -0.34, "#7a4030"), B(0.3, 0.04, 0.05, 0.02, 0, 0.34, "#7a4030")]
    for i in range(3):
        z = -0.2 + i * 0.2; ns += [T(0.011, [[0.07, 1.26, z], [0.07, 0.42, z]], "#c98f4e", n=1), B(0.03, 0.62, 0.15, 0.08, 0.52, z, ("#fff6e4", "#f7dcd0", "#fff6e4")[i], r=0)] + [B(0.034, 0.05, 0.11, 0.082, 1.04, z, "#2b2530", r=0), B(0.034, 0.15, 0.11, 0.082, 0.84, z, ("#8fb4cc", "#e09a7c", "#9fc08a")[i], r=0)] + [B(0.034, 0.012, 0.11, 0.082, 0.6 + k * 0.05, z, "#a89a98", r=0) for k in range(4)]
    q.put(ns, at=(-4.2, 1.35), block=[0.4, 0.8], id="news"); q.tap("news", "The paper", (-4.15, 0.3, 1.35), (0.45, 1.0, 0.8), icon="fi-paper", stand=[-3.55, 1.5], face=-90)
    pm = [C(0.17, 0.3, 0, 0, 0, GOLD, top=0.21, n=16), C(0.19, 0.02, 0, 0.28, 0, "#6d4a3c", n=14)] + [T(0.012, [[0, 0.28, 0], [math.sin(a) * 0.05, 0.9 + 0.1 * (i % 3), math.cos(a) * 0.05]], "#5a8f52", n=2) for i, a in enumerate([j * 1.05 for j in range(6)])]
    for i in range(9):
        a = i * 0.72; h = 1.0 + 0.16 * (i % 3); rr = 0.42 + 0.08 * (i % 2); pm += [F("leaf", 0.24, 0.62, 0.012, math.sin(a) * rr * 0.55, h, math.cos(a) * rr * 0.55, ("#4f9e62", "#74bb6d", "#3f8a58")[i % 3], n=3, e=[62, math.degrees(a), 0], g="sway")]
    q.put(pm, at=(-4.0, -1.2), block=[0.42, 0.42])
    # Lamps of milk glass.
    q.quiet(globes(6, 0.5, drop=0.75), at=(-2.35, 3.15, 0.1), id="globe0", anim="sway"); q.quiet(globes(6, 0.5, drop=0.75), at=(2.85, 3.15, 0.35), id="globe1", anim="sway")
    q.tap("lights", "Globe lamps", (2.85, 2.7, 0.35), (1.2, 0.6, 1.2), stand=[1.6, 0.6])
    # Rug-like mosaic round the middle.
    q.quiet([C(1.06, 0.006, 0, 0, 0, GR2, n=28), C(1.0, 0.009, 0, 0, 0, "#f7ead2", n=28), C(0.72, 0.012, 0, 0, 0, "#d98a5c", n=22), C(0.66, 0.015, 0, 0, 0, "#f7ead2", n=22)] + [F("leaf", 0.17, 0.42, 0.006, math.sin(a) * 0.4, 0.018, math.cos(a) * 0.4, (GR2, "#d9a23c")[i % 2], n=3, e=[-90, 0, 180 + math.degrees(a)]) for i, a in enumerate([j * math.pi / 5 for j in range(10)])] + [B(0.045, 0.006, 0.045, math.sin(a) * 0.86, 0.007, math.cos(a) * 0.86, OX, r=0, e=[0, math.degrees(a) + 45, 0]) for a in [j * math.pi / 9 for j in range(18)]], at=(0.75, 0.95))
    return {"id": "fr-cafe", "name": "Grand café", "icon": "coffee", "kind": "room", "area": [-4.35, -2.6, 4.35, 2.7], "room": {"w": 9.0, "d": 6.0, "h": 3.9, "wall": "#f3dcae", "wall2": "#f8e6c2", "wallPat": "panel", "floor": "#f7ead2", "floor2": "#d9b48c", "floorPat": "scales", "trim": GR}, "view": {"tall": 4.7, "wide": 3.7, "y": 1.35}, "arrive": {"start": {"at": [-3.0, -1.5]}}, "props": q.props, "taps": q.taps, "lamps": q.lamps}


def main():
    all_ = {"cafe": cafe}
    all_.update({k: v for k, v in globals().items() if k in ("bistro", "vintage")})
    townkit.BASIC += ("go-out", "coffee", "music", "seat", "f-beret", "f-bistro", "hanger", "w-hat", "dog", "cat", "mirror")
    for k in sys.argv[1:] or all_:
        d = all_[k](); keep = {t["id"]: t.get("icon") for t in d["taps"]}; save(f"{OUT}/fr-{k}.json", d)
        # save() puts t- before pictures it does not know: names with fi- are ours.
        s = open(f"{OUT}/fr-{k}.json").read().replace('"icon":"t-fi-', '"icon":"fi-'); open(f"{OUT}/fr-{k}.json", "w").write(s); print(k, len(s), len(d["props"]), "things")


if __name__ == "__main__": main()
