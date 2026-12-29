"""The avenue: the grand shopping street. Pale stone, gold, slate roofs, a fountain court in the middle and a tram on a strip of grass."""
import math, random
import townkit
from townkit import *
import town_street as T_
from town_street import window, balcony, awning, lantern, body, mannequin, cake, disc, pic_dress, put as _put

townkit.BASIC += ("c-mini", "c-key")
T_.r = random.Random(31)
F0 = -2.4
SLATE, SLATE2, GOLD = "#7384bd", "#8b9bd0", "gold"
props, taps, lamps = [], [], []
def way(id, name, icon, x): taps.append({"id": id, "label": name, "icon": icon, "at": [x, 0, F0 + 0.15], "box": [1.6, 2.15, 0.4], "stand": [x, -1.2], "act": f"go:{id}"}); lamps.append({"at": [x, 2.4, -1.1], "col": "#ffc98a", "r": 3.6})
def put(parts, x, w, d=1.1, z=F0, **k): props.append(prop(parts, at=(x, z), block=[w, d], shadow=False, **k))


# ---------- pictures for signs, about 1 m across, middle at 0,0,0 ----------
def pic_cupcake(a="#ff8fb8", b="#c9743f"):
    return [C(0.24, 0.36, 0, -0.5, 0, b, top=0.34, n=14)] + [B(0.035, 0.34, 0.02, x, -0.49, 0.3 - abs(x) * 0.35, "#e39a5e", e=[-14, 0, -x * 40]) for x in (-0.2, -0.07, 0.07, 0.2)] + [S(0.41, 0.17, 0.38, 0, -0.2, 0, a, n=16), S(0.31, 0.15, 0.29, 0, 0.0, 0, a, n=14), S(0.19, 0.14, 0.18, 0, 0.18, 0, a, n=12), S(0.09, 0.09, 0.09, 0, 0.42, 0, "red", n=10)] + [B(0.09, 0.03, 0.03, x, y, z, c, r=0.01, e=[0, 0, e]) for x, y, z, c, e in ((-0.22, 0.0, 0.33, "yellow", 30), (0.05, -0.06, 0.39, "white", -20), (0.24, 0.02, 0.3, "mint", 60), (-0.08, 0.14, 0.28, "sky", 10), (0.13, 0.2, 0.22, "yellow", -40))]
def pic_armchair(a="#ffb938", b="#fff4e0"):
    return [B(0.8, 0.62, 0.24, 0, -0.14, -0.18, a, r=0.14), B(0.56, 0.2, 0.5, 0, -0.16, 0.08, b, r=0.07), B(0.8, 0.16, 0.5, 0, -0.3, 0.04, a, r=0.05), C(0.12, 0.5, -0.38, -0.2, 0.06, a, n=14, e=[90, 0, 0]), C(0.12, 0.5, 0.38, -0.2, 0.06, a, n=14, e=[90, 0, 0]), B(0.16, 0.24, 0.48, -0.38, -0.28, 0.05, a, r=0.04), B(0.16, 0.24, 0.48, 0.38, -0.28, 0.05, a, r=0.04), S(0.05, 0.05, 0.03, 0.0, 0.2, -0.05, b, n=8), S(0.05, 0.05, 0.03, 0.2, 0.2, -0.05, b, n=8), S(0.05, 0.05, 0.03, -0.2, 0.2, -0.05, b, n=8)] + [C(0.03, 0.15, x, -0.45, 0.2, "#a86a45", top=0.045, n=8) for x in (-0.32, 0.32)]
def pic_stick(a="#ff4f9a", b="#5fd0ff"):
    return [B(0.86, 0.24, 0.5, 0, -0.5, 0, b, r=0.09), C(0.055, 0.5, -0.12, -0.3, 0, "#fff4f8", n=10), S(0.19, 0.19, 0.19, -0.12, 0.12, 0, a, n=16), S(0.05, 0.04, 0.03, -0.18, 0.33, 0.15, "#ffd0e2", n=8), C(0.1, 0.09, 0.24, -0.3, 0.06, "yellow", n=14), C(0.14, 0.05, -0.12, -0.29, 0, "#3b2350", n=14)]
def bottle(x, a, k=1.0, z=0.0, kind=0):
    if kind == 0:
        return move([B(0.42, 0.46, 0.2, 0, 0, 0, a, r=0.08), B(0.3, 0.26, 0.02, 0, 0.09, 0.1, "#fff4f8", r=0.01), C(0.07, 0.1, 0, 0.46, 0, GOLD, n=10), S(0.13, 0.13, 0.1, 0, 0.54, 0, "#fff4f8", n=10)], x, 0, z, k)
    if kind == 1:
        return move([S(0.26, 0.24, 0.16, 0, 0, 0, a, n=14), C(0.05, 0.12, 0, 0.45, 0, GOLD, n=8), S(0.09, 0.09, 0.09, 0.17, 0.5, 0, "hot", n=9), T(0.018, [[0.02, 0.53, 0], [0.09, 0.56, 0], [0.13, 0.56, 0]], GOLD)], x, 0, z, k)
    return move([K(0.28, 0.62, 0, 0, 0, a, n=6), S(0.1, 0.1, 0.1, 0, 0.55, 0, GOLD, n=8)], x, 0, z, k)
def hat(x, c, b, y=0.5, k=1.0, wide=True):
    return move([C(0.02, y, 0, 0, 0, GOLD, n=6), C(0.1, 0.03, 0, 0, 0, GOLD, n=10), C(0.3 if wide else 0.2, 0.03, 0, y, 0, c, n=18), C(0.17, 0.17, 0, y + 0.02, 0, c, top=0.14, n=16), C(0.175, 0.05, 0, y + 0.03, 0, b, n=16), F("flower", 0.16, 0.16, 0.04, 0.11, y + 0.09, 0.14, "white", n=2)], x, 0, 0, k)
def heel(x, c, y=0.0, k=1.0):
    return move([K(0.03, 0.2, -0.17, 0, 0, c, n=6, e=[180, 0, 0]), T(0.045, [[-0.18, 0.22, 0], [-0.05, 0.12, 0], [0.1, 0.04, 0], [0.22, 0.035, 0]], c, n=4), S(0.09, 0.05, 0.065, 0.17, 0.0, 0, c, n=10), S(0.06, 0.07, 0.055, -0.17, 0.19, 0, c, n=8), F("bow", 0.12, 0.09, 0.03, 0.16, 0.12, 0.04, "white", n=3)], x, y, 0, k)
def gem(x, y, c, k=1.0): return move([K(0.14, 0.18, 0, 0, 0, c, n=6, e=[180, 0, 0]), C(0.14, 0.06, 0, 0.18, 0, c, top=0.09, n=6)], x, y, 0, k)


# ---------- building pieces ----------
def arch(x, w, h, trim, tint, show, y=0.62, base=None, keep=True):
    """A tall round-topped shop window with something on display. y is the sill."""
    p = [B(w + 0.26, h, 0.12, x, y, 0.02, trim), F("half", w + 0.26, w + 0.26, 0.12, x, y + h, 0.02, trim, n=9), B(w, h, 0.06, x, y, 0.08, tint, g="pane"), F("half", w, w, 0.06, x, y + h, 0.08, tint, g="pane", n=9)]
    p += [B(0.045, w * 0.44, 0.05, x, y + h, 0.12, trim), B(w, 0.055, 0.06, x, y + h - 0.03, 0.12, trim), T(0.022, [[x - w * 0.26, y + h, 0.13], [x, y + h + w * 0.27, 0.13], [x + w * 0.26, y + h, 0.13]], trim, n=4), S(0.1, 0.12, 0.07, x, y + h + w / 2 + 0.02, 0.08, GOLD, n=8)]
    if keep:
        b = base or trim
        p += [B(w + 0.3, y, 0.42, x, 0, 0.2, b, r=0.02), B(w * 0.74, y * 0.5, 0.03, x, y * 0.2, 0.42, GOLD), B(w * 0.74 - 0.06, y * 0.5 - 0.06, 0.04, x, y * 0.2 + 0.03, 0.42, b), B(w + 0.4, 0.07, 0.52, x, y - 0.04, 0.22, "ledge"), H(w * 0.7, x, 0.03, 1.1, "#ffb866", b=0.8, flat=True)] + move(show, x, y + 0.03, 0.27)
    return p


def mansard(w, y, dorm, col=SLATE, h=1.75, seed=0):
    """Steep slate roof with little round-topped windows and a gold crest."""
    p = [B(w + 0.24, 0.16, 0.5, 0, y - 0.28, 0.16, "ledge"), B(w + 0.4, 0.13, 0.62, 0, y - 0.12, 0.2, "ledge"), B(0.12, 0.17, 0.34, -w / 2 + 0.16, y - 0.45, 0.14, "ledge", rep=[int(w / 0.4), (w - 0.32) / (int(w / 0.4) - 1), 0, 0]),
         B(w, h * 1.05, 0.14, 0, y, -0.32, col, e=[-19, 0, 0]), B(w, h * 0.96, 2.0, 0, y, -1.7, col), B(w + 0.06, 0.12, 2.6, 0, y + h, -1.5, SLATE2)]
    p += [B(w, 0.022, 0.03, 0, y + 0.3 + i * 0.3, -0.13 - (0.3 + i * 0.3) * 0.325, SLATE2) for i in range(int((h - 0.3) / 0.3))]
    n = int(w / 0.3)
    p += [B(w - 0.1, 0.03, 0.03, 0, y + h + 0.24, -0.42, GOLD), S(0.035, 0.07, 0.035, -w / 2 + 0.1, y + h + 0.24, -0.42, GOLD, n=6, rep=[n, (w - 0.2) / (n - 1), 0, 0]), B(0.02, 0.14, 0.02, -w / 2 + 0.1, y + h + 0.11, -0.42, GOLD, rep=[n, (w - 0.2) / (n - 1), 0, 0])]
    for i, x in enumerate(dorm):
        t = ("#ffdf9a", "#ffc98a", "#ffe9b8", "#5b4a8f")[(i + seed) % 4]
        p += [B(0.86, 0.95, 0.7, x, y + 0.12, -0.2, "ledge"), F("half", 0.98, 0.98, 0.76, x, y + 1.05, -0.2, SLATE2, n=8), F("half", 0.74, 0.74, 0.1, x, y + 1.03, 0.16, "ledge", n=8), B(0.52, 0.72, 0.06, x, y + 0.3, 0.14, t, g="pane"), F("half", 0.52, 0.52, 0.06, x, y + 1.02, 0.2, t, g="pane", n=7), B(0.04, 0.95, 0.04, x, y + 0.3, 0.19, "ledge"), B(0.96, 0.08, 0.3, x, y + 0.14, 0.14, "ledge")]
    return p


def pillar(x, h, c, k=0.3, cap=GOLD): return [B(k, h, 0.16, x, 0, 0.06, c), B(k * 1.35, 0.26, 0.26, x, 0, 0.08, c), B(k * 1.3, 0.1, 0.26, x, h - 0.1, 0.08, cap), B(k * 0.4, h * 0.7, 0.03, x, h * 0.16, 0.14, "ledge")]
def swag(x0, x1, y, z=0.16, c=GOLD): return [T(0.03, sag(x0, y, z, x1, y, z, 0.2, 5), c, n=2), S(0.07, 0.07, 0.05, x0, y - 0.07, z, c, n=7)]
def tall(x, y, w, h, trim="ledge", box=None, seed=0, rail=True):
    """An elegant tall window with a round top and an iron rail."""
    t = ("#ffdf9a", "#ffe9b8", "#ffc98a", "#5b4a8f", "#ffd3a8", "#4f3f86")[(seed * 5 + int(x * 3)) % 6]
    p = [B(w + 0.2, h, 0.1, x, y, 0.02, trim), F("half", w + 0.2, w + 0.2, 0.1, x, y + h, 0.02, trim, n=8), B(w, h, 0.06, x, y, 0.06, t, g="pane"), F("half", w, w, 0.06, x, y + h, 0.06, t, g="pane", n=8), B(0.05, h + w * 0.45, 0.04, x, y, 0.1, trim), B(w, 0.05, 0.04, x, y + h, 0.1, trim), B(w + 0.36, 0.1, 0.26, x, y - 0.1, 0.1, "ledge"), B(0.16, 0.2, 0.1, x, y + h + w / 2 - 0.02, 0.06, GOLD)]
    if rail:
        n = max(4, int(w / 0.14))
        p += [B(w + 0.24, 0.035, 0.035, x, y + 0.5, 0.24, "ink"), B(0.02, 0.5, 0.02, x - w / 2 - 0.08, y, 0.24, "ink", rep=[n, (w + 0.16) / (n - 1), 0, 0])]
    if box:
        for i in range(4):
            fx = x - w / 2 + (i + 0.5) * w / 4
            p += [S(0.14, 0.12, 0.1, fx, y + 0.0, 0.27, "hedge", n=7, g="sway"), S(0.075, 0.065, 0.05, fx + 0.03, y + 0.15 + 0.05 * (i % 2), 0.32, (box, "white", "blossom")[(i + seed) % 3], n=6, g="sway")]
    return p


def doors(x, w, h, col, glass="#ffe2a0", trim=GOLD):
    """Double doors with a round light above: the only kind that opens here."""
    p = [B(w + 0.36, h, 0.2, x, 0, 0.06, trim), F("half", w + 0.36, w + 0.36, 0.2, x, h, 0.06, trim, n=9), F("half", w + 0.12, w + 0.12, 0.08, x, h, 0.16, glass, g="pane", n=9), B(w + 0.7, 0.08, 0.7, x, 0, 0.42, "ledge", r=0.02), B(w + 0.2, 0.07, 0.1, x, h - 0.03, 0.18, trim)]
    for s in (-1, 1):
        q = x + s * w / 4
        p += [B(w / 2 - 0.02, h - 0.06, 0.1, q, 0.05, 0.14, col, r=0.02), B(w / 2 - 0.2, h * 0.56, 0.04, q, h * 0.34, 0.19, glass, g="pane"), B(w / 2 - 0.2, h * 0.17, 0.03, q, h * 0.09, 0.19, trim), B(w / 2 - 0.25, h * 0.17 - 0.05, 0.03, q, h * 0.09 + 0.025, 0.2, col), B(0.035, 0.4, 0.05, x + s * 0.07, h * 0.4, 0.23, trim, r=0.01)]
    for i, a in enumerate((-50, 0, 50)):
        p.append(B(0.04, w * 0.5, 0.03, x + math.sin(math.radians(a)) * w * 0.26, h + math.cos(math.radians(a)) * w * 0.26 - w * 0.25, 0.21, trim, e=[0, 0, -a]))
    return p + [H(1.5, x, 0.03, 1.0, "#ffb866", b=1.0, flat=True)]


def shell(col, rim, k=1.0, n=9):
    """A fan-shaped sign with a bulb at the end of every rib."""
    p = [F("half", 1.7 * k, 1.7 * k, 0.12, 0, -0.42 * k, -0.12, rim, n=12), F("half", 1.52 * k, 1.52 * k, 0.14, 0, -0.4 * k, -0.1, col, n=12), B(1.8 * k, 0.14 * k, 0.2, 0, -0.52 * k, -0.08, rim, r=0.02)]
    for i in range(n):
        a = math.radians(8 + i * 164 / (n - 1))
        p.append(S(0.055 * k, 0.055 * k, 0.055 * k, math.cos(a) * 0.86 * k, math.sin(a) * 0.86 * k - 0.45 * k, 0.0, "warm", n=7, g="glow"))
    return p + [H(1.3 * k, 0, 0, 0.1, "#ffb95e")]


# ---------- 1. perfume house ----------
X, W = -25.0, 7.0
C1 = "#b8476f"
p = body(W, 7.2, "#ffd3dc", brick=False) + [B(W, 3.3, 0.12, 0, 0, 0, C1), B(W + 0.1, 0.2, 0.36, 0, 3.3, 0.12, "ledge")]
p += arch(-2.16, 1.85, 1.4, C1, "#ffe0a2", bottle(-0.5, "#ff8fb8", 1.5) + bottle(0.52, "#ffd98a", 1.2, kind=1) + bottle(0.05, "#cdb1ff", 0.8, 0.06, 2), base=C1) + arch(2.16, 1.85, 1.4, C1, "#ffe0a2", bottle(-0.5, "#a5ecd4", 1.35, kind=1) + bottle(0.5, "#ffb35c", 1.4) + bottle(0.0, "#ff5a92", 0.75, 0.06, 2), base=C1)
p += pillar(-3.36, 3.3, "#d8688e", 0.22) + pillar(3.36, 3.3, "#d8688e", 0.22) + doors(0, 1.3, 2.15, "#ff8fb8")
p += move(disc("#fff4f8", GOLD, 1.0), 0, 3.62, 0.32) + move(bottle(0, "#ff5a92", 1.15), 0, 3.3, 0.36)
for i, x in enumerate((-2.3, 0, 2.3)):
    p += tall(x, 4.45 if i != 1 else 4.6, 1.05, 1.4 if i != 1 else 1.25, box="hot", seed=i)
p += mansard(W, 7.2, (-2.1, 0, 2.1))
put(p, X, W, 1.1)
way("perfume", "Perfume house", "s-avperfume", X)

# ---------- 2. bakery ----------
X, W = -17.4, 8.2
C1 = "#b5623a"
p = body(W, 6.2, "#ffe6bd", brick=False) + [B(W, 3.3, 0.12, 0, 0, 0, C1), B(W + 0.1, 0.2, 0.36, 0, 3.3, 0.12, "ledge")]
bread = lambda x, y, k=1.0: [S(0.2 * k, 0.09 * k, 0.12 * k, x, y, 0.05, "#e0a05a", n=10)] + [B(0.02 * k, 0.03, 0.16 * k, x + d * k, y + 0.15 * k, 0.06, "#ffe3b0", e=[0, 30, 0]) for d in (-0.08, 0, 0.08)]
tower = [C(0.05, 0.02, 0, 0, 0, GOLD, n=8)] + [q for i, (r, c) in enumerate(((0.5, "#fff4f8"), (0.38, "#ffc4d9"), (0.26, "#fff4f8"), (0.15, "#ff8fb8"))) for q in (C(r, 0.27, 0, 0.03 + i * 0.27, 0, c, n=18), *[S(0.04, 0.04, 0.04, math.cos(a) * r, 0.0 + i * 0.27, math.sin(a) * r, ("#ff8fb8", "white")[i % 2], n=6) for a in [j * 0.52 for j in range(-1, 8)]])] + [F("heart", 0.22, 0.2, 0.06, 0, 1.24, 0, "red")]
p += arch(-2.45, 2.4, 1.25, C1, "#ffe0a2", tower, base=C1)
p += arch(0.55, 2.4, 1.25, C1, "#ffe0a2", cake(-0.72, 1.3, "#d6f5b8", "#fff0dc") + cake(0.0, 1.5, "#8a5240", "#ffd0e2") + cake(0.75, 1.25, "#ffd0e2", "#fff0dc") + [q for i in range(4) for q in bread(-0.9 + i * 0.6, 0.0, 0.8)], base=C1)
p += doors(3.0, 1.35, 2.15, "#ff8fb8") + awning(-0.95, 3.32, 5.6, "#ff9dbb", "#fff6ea", 0.95)
p += move(shell("#fff0dc", GOLD, 1.05), 3.0, 3.98, 0.3) + move(pic_cupcake(), 3.0, 4.0, 0.42, 0.95)
for i, x in enumerate((-3.1, -1.3, 0.5)):
    p += tall(x, 3.95, 0.95, 1.05, box="yellow", seed=i + 2, rail=False)
p += mansard(W, 6.2, (-2.9, -0.7, 1.5), col="#c4748c", seed=1)
# the chimney smells of fresh bread: puffs are made by code
p += [B(0.7, 1.5, 0.6, 3.1, 7.3, -1.2, "#e5988f", g="brick"), B(0.86, 0.14, 0.76, 3.1, 8.8, -1.2, "ledge"), C(0.13, 0.3, 2.95, 8.9, -1.2, "#d8705f", n=8), C(0.13, 0.3, 3.25, 8.9, -1.2, "#d8705f", n=8)]
put(p, X, W, 1.1)
taps.append({"id": "bakery", "label": "Bakery", "icon": "s-cupcake", "at": [X + 3.0, 0, F0 + 0.15], "box": [1.6, 2.7, 0.4], "stand": [X + 3.0, -1.2], "act": "go:bakery"})
lamps += [{"at": [X + 3.0, 2.4, -1.1], "col": "#ffc98a", "r": 3.6}, {"at": [X - 1.0, 1.8, -1.0], "col": "#ffb8b0", "r": 3.4}]

# ---------- 3. hats and jewels: an arcade of three windows ----------
X, W = -9.7, 7.2
C1 = "#34457f"
p = body(W, 7.9, "#c4dcf4", brick=False, d=7.6) + [B(W, 3.3, 0.12, 0, 0, 0, C1), B(W + 0.1, 0.2, 0.36, 0, 3.3, 0.12, "ledge")]
p += arch(-2.3, 1.75, 1.4, C1, "#ffe0a2", hat(-0.42, "#ff8fb8", "#fff4f8", 0.62, 1.15) + hat(0.4, "#ffe08a", "#ff5a92", 0.3, 1.15), base=C1)
p += arch(2.3, 1.75, 1.4, C1, "#e8d4ff", [C(0.34, 0.5, 0, 0, 0, "#35285c", n=16), C(0.38, 0.05, 0, 0.5, 0, GOLD, n=16), S(0.3, 0.13, 0.26, 0, 0.5, 0, "#ffc4d9", n=14), *gem(0, 0.72, "#8fe9ff", 1.7), *[S(0.04, 0.04, 0.04, x, 0.78, 0.2, "#fff4f8", n=6) for x in (-0.26, 0.26)]], base=C1)
p += [q for x in (-3.4, 3.4) for q in pillar(x, 3.3, "#4f63a5", 0.26)] + doors(0, 1.3, 2.15, "#5f78c8")
p += move(disc("#fff4f8", GOLD, 1.0), 0, 3.66, 0.32) + move(gem(0, 0, "#6fd3f5", 2.2), 0, 3.42, 0.42)
for i, x in enumerate((-2.4, 0, 2.4)):
    p += tall(x, 4.55, 1.05, 1.35, box="white" if i != 1 else "hot", seed=i + 4) + (balcony(0, 4.5, 2.0, plants=False) if i == 1 else [])
p += mansard(W, 7.9, (-2.2, 0, 2.2), seed=2)
# the side that looks onto the court
p += [B(0.12, 3.3, 7.4, W / 2 + 0.01, 0, -3.7, C1), B(0.36, 0.2, 7.6, W / 2 + 0.05, 3.3, -3.7, "ledge"), B(0.4, 0.2, 7.6, W / 2 + 0.05, 7.7, -3.7, "ledge")] + [q for z in (-1.7, -4.0, -6.2) for q in (B(0.12, 1.9, 1.3, W / 2 + 0.05, 0.7, z, "#ffe0a2", g="pane"), B(0.1, 1.5, 0.9, W / 2 + 0.05, 4.6, z, "#ffdf9a", g="pane"), B(0.3, 0.1, 1.2, W / 2 + 0.1, 4.45, z, "ledge"))]
put(p, X, W, 1.1)
props.append(prop([B(0.1, 0.1, 0.1, 0, 0, 0, C1)], at=(X, -6.2), block=[W, 7.4], shadow=False))
way("jewels", "Jewels and hats", "s-avgem", X)

# ---------- 4. the court: the mall at the back, wide open ----------
GZ = -10.2
W = 12.4
C1 = "#1f7a6d"
OW, OH = 4.5, 2.95  # the way in
WALL = "#fff1dd"
p = [B(W, 8.4 - 3.9, 3.0, 0, 3.9, -1.5, WALL)] + [q for s in (-1, 1) for x, w in ((s * (OW / 2 + (W - OW) / 4), (W - OW) / 2),) for q in (B(w, 3.9, 3.0, x, 0, -1.5, WALL), B(w, 0.5, 0.5, x, 0, 0.2, "ledge"))]
p += [B(W, 0.2, 0.4, 0, 3.9, 0.12, "ledge"), B(W, 0.12, 0.3, 0, 4.1, 0.1, GOLD), B(OW, 3.9 - OH, 0.5, 0, OH, -0.25, WALL)]
shows = [mannequin(-0.4, "#ff5a92", hat="#fff4f8") + mannequin(0.0, "#7fd6c8", z=0.14, long=False) + mannequin(0.42, "#9a72e8", hat="#ffd95e"), mannequin(-0.42, "#5a9bf0") + mannequin(0.0, "#ffd95e", z=0.14, long=False) + mannequin(0.42, "#e8485e", hat="#fff4f8")]
for i, x in enumerate((-4.25, 4.25)):
    p += arch(x, 2.2, 1.55, C1, "#ffe0a2", move(shows[i], 0, 0, 0, 1.25), y=0.75, base=C1)
p += [q for x in (-6.0, -2.75, 2.75, 6.0) for q in pillar(x, 3.9, "#ffe2b8", 0.36)]
# the way in: a frame of gold and little lamps, a fan of glass above it, glass doors pushed wide open
p += [B(OW + 0.4, 0.2, 0.3, 0, OH - 0.02, 0.12, GOLD)] + [B(0.2, OH, 0.3, s * (OW / 2 + 0.1), 0, 0.12, GOLD) for s in (-1, 1)] + [S(0.055, 0.055, 0.055, -OW / 2 - 0.1 + i * (OW + 0.2) / 14, OH + 0.03, 0.3, "warm", n=4, g="glow") for i in range(15)] + [S(0.055, 0.055, 0.055, s * (OW / 2 + 0.1), 0.35 + i * 0.32, 0.3, "warm", n=4, g="glow") for s in (-1, 1) for i in range(8)]
p += [q for s in (-1, 1) for q in (B(0.06, OH - 0.1, 0.95, s * (OW / 2 - 0.06), 0.02, -0.55, C1), B(0.05, OH - 0.5, 0.75, s * (OW / 2 - 0.08), 0.25, -0.55, "#c9f2ff", g="pane"), B(0.05, 0.5, 0.05, s * (OW / 2 - 0.13), 0.95, -0.2, GOLD))]
# what she sees inside: a shining hall, two floors of little shops, an escalator and a star of lights
BK = -4.6
p += [B(OW + 2.4, 0.02, -BK, 0, 0.0, BK / 2, "#fbe3ea"), B(1.5, 0.025, -BK, 0, 0.005, BK / 2, "#ff7fa6"), B(OW + 2.4, 4.6, 0.1, 0, 0, BK, "#ffe9cf"), B(OW + 2.4, 0.12, 0.9, 0, 1.72, BK + 0.45, "#fffaf2"), B(OW + 2.4, 0.05, 0.05, 0, 2.32, BK + 0.9, GOLD), B(OW + 2.4, 0.46, 0.03, 0, 1.84, BK + 0.9, "#c9f2ff", g="pane")] + [B(0.1, 4.0, -BK, s * (OW / 2 + 1.1), 0, BK / 2, "#ffd9c9") for s in (-1, 1)]
for i, (x, c, c2) in enumerate(((-2.35, "#ff8fb8", "#fff4f8"), (-1.05, "#7fd6c8", "#fff4d6"), (0.25, "#ffd95e", "#fff4f8"), (1.55, "#cdb1ff", "#fff4d6"), (2.75, "#8fd3ff", "#fff4f8"))):
    for y in (0, 1.84):
        q = (c, ("#cdb1ff", "#ffb35c", "#ff8fb8", "#7fd6c8", "#ffd95e")[i])[y > 0]
        p += [B(1.16, 1.5, 0.08, x, y, BK + 0.08, q), B(0.94, 0.98, 0.05, x, y + 0.08, BK + 0.12, "#fff0c0", g="glow"), B(1.2, 0.09, 0.34, x, y + 1.2, BK + 0.24, q, e=[16, 0, 0]), S(0.1, 0.1, 0.03, x, y + 1.32, BK + 0.14, c2, n=8), C(0.07, 0.42, x - 0.22, y + 0.12, BK + 0.18, ("#ff5a92", "#5a9bf0", "#9a72e8")[(i + (y > 0)) % 3], top=0.045, n=7), B(0.26, 0.22, 0.06, x + 0.18, y + 0.12, BK + 0.18, ("#ffb35c", "#ff5a92", "#7fd6c8")[(i + (y > 0)) % 3])]
es = [B(0.5, 0.13, 0.17, 1.72 - i * 0.02, 0.03 + i * 0.155, -1.5 - i * 0.19, ("#8f82ad", "#b9aed4")[i % 2]) for i in range(12)] + [T(0.045, [[x, 0.62, -1.15], [x, 0.66, -1.5], [x - 0.2, 2.42, -3.7]], c, n=3) for x, c in ((1.4, "#ff5a92"), (2.02, "#ff5a92"))]
p += es + [F("star", 0.7, 0.7, 0.1, 0, 2.5, -2.2, "#fff0b0", n=1, g="glow"), B(0.012, 1.0, 0.012, 0, 2.8, -2.2, GOLD), H(1.5, 0, 2.4, -2.0, "#ffd98a")] + [S(0.05, 0.05, 0.05, x, 2.72 - abs(x) * 0.12, -1.7, "warm", n=6, g="glow") for x in (-1.6, -1.2, -0.8, 0.8, 1.2, 1.6)]
p += [q for x in (-1.75,) for q in (C(0.22, 0.4, x, 0, -1.7, "#fffaf2", top=0.28, n=10), S(0.34, 0.32, 0.3, x, 0.42, -1.7, "hedge", n=9), S(0.22, 0.22, 0.2, x + 0.05, 0.9, -1.7, "leafl", n=8))]
for i, x in enumerate((-4.9, -3.2, 3.2, 4.9)):
    p += tall(x, 4.9, 1.0, 1.7, box="hot" if i in (0, 3) else None, seed=i)
p += [B(4.4, 4.9, 0.4, 0, 4.2, 0.2, "#fff6e8"), B(4.7, 0.2, 0.7, 0, 9.0, 0.2, "ledge")]
# the sign: a big rounded board, the word in lit letters and a shopping bag on each side
MALL = {"M": ((-0.2, 0, 0.1, 0.72, 0), (0.2, 0, 0.1, 0.72, 0), (-0.1, 0.28, 0.1, 0.46, 24), (0.1, 0.28, 0.1, 0.46, -24)), "A": ((-0.13, 0, 0.1, 0.74, -18), (0.13, 0, 0.1, 0.74, 18), (0, 0.17, 0.26, 0.09, 0)), "L": ((-0.14, 0, 0.1, 0.72, 0), (0.04, 0, 0.36, 0.1, 0))}
sign = [B(4.5, 1.12, 0.2, 0, -0.56, -0.06, "#ff4f8b", r=0.2), B(4.32, 0.94, 0.22, 0, -0.47, -0.04, "#d92f6e", r=0.16), H(2.7, 0, 0, 0.3, "#ff7fb0", b=1.1)]
for ch, x in zip("MALL", (-0.93, -0.27, 0.36, 0.88)):
    sign += [B(w, h, 0.09, x + a, -0.36 + y, 0.13, "#fff6d6", e=[0, 0, r], g="glow") for a, y, w, h, r in MALL[ch]]
def bag(x, c, c2): return [B(0.42, 0.46, 0.14, x, -0.36, 0.14, c, r=0.02), B(0.42, 0.09, 0.15, x, -0.02, 0.14, c2), T(0.025, [[x - 0.12, 0.08, 0.16], [x - 0.09, 0.26, 0.16], [x + 0.09, 0.26, 0.16], [x + 0.12, 0.08, 0.16]], c2, n=3), F("heart", 0.2, 0.18, 0.04, x, -0.17, 0.23, c2, n=3)]
sign += bag(-1.68, "#ffd95e", "#fff6ea") + bag(1.68, "#7fd6c8", "#fff6ea")
p += move(sign, 0, 4.88, 0.56)
# clock with a gold wreath
p += [C(1.15, 0.12, 0, 6.6, 0.42, GOLD, n=26, e=[90, 0, 0]), C(1.0, 0.14, 0, 6.6, 0.44, "#fff6d6", n=26, e=[90, 0, 0], g="glow"), B(0.09, 0.66, 0.05, 0, 6.66, 0.56, "ink"), B(0.44, 0.09, 0.05, 0.2, 6.62, 0.56, "ink"), S(0.09, 0.09, 0.06, 0, 6.57, 0.56, GOLD, n=8), H(2.2, 0, 6.65, 0.7, "#ffcf7a")]
p += [S(0.05, 0.05, 0.04, math.sin(i * math.pi / 6) * 0.82, 6.61 + math.cos(i * math.pi / 6) * 0.82, 0.53, "ink" if i % 3 else "hot", n=6) for i in range(12)]
p += [q for s in (-1, 1) for i in range(5) for q in (S(0.2, 0.11, 0.06, s * (1.3 + 0.12 * math.sin(i)), 5.7 + i * 0.35, 0.42, ("tree", "hedge")[i % 2], n=7, g="sway", e=[0, 0, s * 60]),)]
p += mansard(W, 8.4, (-4.9, -3.2, 3.2, 4.9), h=1.6, seed=3)
# copper dome with a gold star
p += [C(1.75, 0.9, 0, 9.2, -1.2, "#fff1dd", n=20), C(1.9, 0.14, 0, 10.05, -1.2, GOLD, n=20), D(1.7, 1.9, 1.7, 0, 10.15, -1.2, "#7cc7b6", n=20), C(0.3, 0.5, 0, 12.0, -1.2, "#fff1dd", n=10), D(0.32, 0.36, 0.32, 0, 12.5, -1.2, "#7cc7b6", n=10), F("star", 0.7, 0.7, 0.14, 0, 13.25, -1.2, "yellow", g="glow"), H(1.4, 0, 13.25, -1.0)] + [B(0.4, 0.6, 0.08, math.sin(a) * 1.75, 9.35, -1.2 + math.cos(a) * 1.75, "#ffe0a2", g="pane", e=[0, math.degrees(a), 0]) for a in (-1.0, -0.5, 0, 0.5, 1.0)]
for s in (-1, 1):
    p += [C(0.03, 1.6, s * 5.9, 10.1, -0.6, "ink", n=5), B(0.9, 0.5, 0.03, s * 5.9 + 0.46, 11.15, -0.6, ("#ff5a92", "#1f7a6d")[s > 0], g="sway")]
props.append(prop(p, at=(0, GZ), block=[W, 1.4], shadow=False))
taps.append({"id": "mall", "label": "Go to the mall", "icon": "s-avmall", "at": [0, 0, GZ + 0.2], "box": [4.5, 2.9, 0.5], "stand": [0, -8.85], "act": "go:mall"})
# a red carpet from the star in the pavement right up to the doors
props.append(prop([B(1.9, 0.014, 8.6, 0, 0, 0, GOLD), B(1.76, 0.02, 8.6, 0, 0, 0, "#ff5a92"), B(1.3, 0.024, 8.6, 0, 0, 0, "#ff7fa6")], at=(0, -5.95), block=False, shadow=False))
lamps += [{"at": [0, 2.3, -11.4], "col": "#ffd9a0", "r": 7.5}, {"at": [-3.6, 1.4, -4.6], "col": "#8fdcff", "r": 4.2}]

# fountain: three basins; jets and sparkle come from code
FX, FZ, FK = -3.75, -5.1, 0.84
basin = lambda r, y, h, c: L([[0, y], [r * 0.7, y], [r, y + h * 0.6], [r + 0.08, y + h], [r - 0.02, y + h + 0.03], [r - 0.1, y + h - 0.05]], c, seg=28)
fount = [C(2.1, 0.12, 0, 0, 0, "#f3dfe9", n=30), basin(1.8, 0.1, 0.5, "#fff1dd"), O(1.86, 0.05, 0, 0.62, 0, GOLD, n=30, e=[90, 0, 0]), C(1.74, 0.02, 0, 0.5, 0, "#6fcbe8", n=28, g="water"),
         C(0.3, 0.95, 0, 0.3, 0, "#fff1dd", top=0.2, n=14), basin(0.95, 1.2, 0.26, "#fff1dd"), O(0.98, 0.035, 0, 1.47, 0, GOLD, n=24, e=[90, 0, 0]), C(0.9, 0.02, 0, 1.4, 0, "#6fcbe8", n=20, g="water"), C(0.16, 0.65, 0, 1.4, 0, "#fff1dd", top=0.12, n=12), basin(0.5, 2.0, 0.16, "#fff1dd"), C(0.45, 0.02, 0, 2.12, 0, "#6fcbe8", n=16, g="water")]
fount += [q for i in range(8) for a in (i * math.pi / 4,) for q in (S(0.12, 0.13, 0.12, math.sin(a) * 1.86, 0.62, math.cos(a) * 1.86, "#fff1dd", n=9),)] + [F("flower", 0.36, 0.36, 0.06, math.sin(a) * 1.72, 0.33, math.cos(a) * 1.72, "blossom", n=2, e=[0, math.degrees(a), 0]) for a in (-0.8, -0.4, 0, 0.4, 0.8)]
props.append(prop(move(fount, k=FK), at=(FX, FZ), block=[3.5, 3.5], shadow=False))
statue = [S(0.09, 0.09, 0.09, 0, 0, 0, GOLD, n=8), K(0.17, 0.5, 0, 0.1, 0, GOLD, n=10), S(0.1, 0.12, 0.08, 0, 0.5, 0, GOLD, n=10), S(0.09, 0.09, 0.09, 0, 0.72, 0, GOLD, n=10), S(0.1, 0.07, 0.09, 0, 0.82, -0.02, GOLD, n=10), T(0.028, [[0.08, 0.66, 0], [0.22, 0.86, 0.02], [0.2, 1.08, 0.02]], GOLD), T(0.028, [[-0.08, 0.66, 0], [-0.24, 0.62, 0.05], [-0.3, 0.76, 0.06]], GOLD), S(0.13, 0.13, 0.13, 0.2, 1.06, 0.02, "#fff6d6", n=12, g="glow"), H(0.9, 0.2, 1.2, 0.15)]
props.append(prop(statue, at=(FX, 2.16 * FK, FZ), block=False, shadow=False, sc=FK))
taps.append({"id": "wish", "label": "Make a wish", "icon": "s-wish", "at": [FX, 0, FZ + 0.5], "box": [3.0, 2.3, 2.2], "stand": [FX, -2.75], "face": 180, "act": "wish"})
W_, WARM = ["winter"], ["spring", "summer", "autumn"]
for s, sea in ((-1, None), (1, WARM)):
    props.append(prop(use="park-bench", at=(s * 4.3, -8.95), ry=0, col=["#ffb3cf" if s < 0 else "#a5ecd4", "#35285c"], season=sea))
    taps.append({"id": f"court{s}", "label": "Sit down", "icon": "seat", "at": [s * 4.3, 0, -8.95], "box": [1.6, 1.0, 0.6], "act": "sit", "seat": {"p": [s * 4.3, 0.48, -8.92]}, **({"season": sea} if sea else {})})
# the golden horse on its own little carousel, across from the fountain
HX, HZ = 3.75, -4.7
props.append(prop([C(1.25, 0.2, 0, 0, 0, "#fff1dd", n=20), C(1.12, 0.3, 0, 0.02, 0, "#ff8fb8", n=20), C(1.16, 0.06, 0, 0.3, 0, GOLD, n=20), C(1.04, 0.02, 0, 0.36, 0, "#ffd3e2", n=24), C(0.04, 2.7, 0, 0.36, 0, GOLD, n=8), part("cone", [1.35, 0.7], [0, 2.95, 0], "#ff8fb8", n=12), C(1.36, 0.12, 0, 2.87, 0, GOLD, n=12), S(0.1, 0.13, 0.1, 0, 3.6, 0, GOLD, n=8)] + [S(0.055, 0.055, 0.055, math.cos(a) * 1.36, 2.8, math.sin(a) * 1.36, "warm", n=5, g="glow") for a in [math.pi * i / 6 for i in range(12)]] + [S(0.17, 0.13, 0.05, math.sin(a) * 1.3, 2.68, math.cos(a) * 1.3, ("#fff4f8", "#ff5a92")[i % 2], n=7, e=[0, math.degrees(a), 0]) for i, a in enumerate([math.pi * k / 6 for k in range(-4, 5)])] + [H(1.5, 0, 1.6, 0.5, "#ffcf7a")], at=(HX, HZ), block=[2.4, 2.4]))
topi = [B(0.62, 0.55, 0.62, 0, 0, 0, "#fff1dd", r=0.05), B(0.5, 0.36, 0.02, 0, 0.09, 0.31, GOLD), B(0.44, 0.3, 0.03, 0, 0.12, 0.31, "#fff1dd"), C(0.045, 0.5, 0, 0.5, 0, "woodd", n=6), S(0.42, 0.4, 0.42, 0, 0.72, 0, "hedge", n=12, g="sway"), S(0.27, 0.26, 0.27, 0, 1.4, 0, "hedge", n=11, g="sway"), S(0.14, 0.14, 0.14, 0, 1.86, 0, "hedge", n=9, g="sway")] + [S(0.06, 0.05, 0.05, x, y, z, "blossom", n=6, g="sway") for x, y, z in ((-0.2, 1.2, 0.36), (0.15, 0.95, 0.4), (0.25, 1.3, 0.3), (-0.1, 1.65, 0.25), (0.1, 1.55, 0.26))]
props.append(prop(topi, many=[[-2.75, -9.05, 0, 0.92], [2.75, -9.05, 0, 0.92]], block=[0.7, 0.7], shadow=True))
props.append(prop(use="tulip-bed", many=[[-5.6, -7.2, 90, 1.0], [5.6, -7.2, 90, 1.0], [3.75, -6.6, 0, 1.0]], col=["#ff5a92", "#ffd95e", "#fff4f8"], season=["spring", "summer"], block=False))
# strings of light from roof to roof across the court
props.append(prop([q for z, y, d, n in ((-3.2, 7.2, 0.8, 16), (-5.6, 7.6, 0.8, 16), (-8.0, 7.9, 0.8, 14)) for q in bulbs((-5.9, y, z), (5.9, y, z), d, n, size=0.075)], at=(0, 0), block=False, shadow=False))

# ---------- 5. furniture showroom ----------
X, W = 10.6, 8.8
C1 = "#2a6f77"
p = body(W, 6.6, "#d2ecd9", brick=False, d=7.6) + [B(W, 3.5, 0.12, 0, 0, 0, C1), B(W + 0.1, 0.2, 0.36, 0, 3.5, 0.12, "ledge")]
sofa = [B(1.5, 0.2, 0.42, 0, 0.12, 0, "#ff8a73", r=0.06), B(1.5, 0.42, 0.14, 0, 0.26, -0.12, "#ff8a73", r=0.06), B(0.18, 0.34, 0.42, -0.72, 0.1, 0, "#ff8a73", r=0.06), B(0.18, 0.34, 0.42, 0.72, 0.1, 0, "#ff8a73", r=0.06), B(0.3, 0.24, 0.1, -0.42, 0.32, 0.02, "yellow", r=0.05, e=[0, 0, 12]), B(0.3, 0.24, 0.1, 0.4, 0.32, 0.02, "#a5ecd4", r=0.05, e=[0, 0, -10])] + [C(0.025, 0.12, x, 0, 0.12, "#a86a45", n=6) for x in (-0.6, 0.6)]
flo = [C(0.14, 0.03, 0, 0, 0, GOLD, n=12), C(0.016, 0.95, 0, 0, 0, GOLD, n=6), C(0.22, 0.24, 0, 0.92, 0, "#fff0c0", top=0.13, n=14, g="glow")]
# one wide window with rounded shoulders
p += [B(2.5, 2.3, 0.14, -0.1, 0.45, 0.04, GOLD), B(2.3, 2.1, 0.06, -0.1, 0.55, 0.1, "#ffe0a2", g="pane"), B(2.6, 0.45, 0.62, -0.1, 0, 0.3, C1, r=0.02), B(2.7, 0.07, 0.7, -0.1, 0.44, 0.32, "ledge"), B(2.6, 0.24, 0.62, -0.1, 2.7, 0.3, C1, r=0.02), H(2.0, -0.1, 0.03, 1.3, "#ffb866", b=1.0, flat=True), B(2.6, 0.05, 0.04, -0.1, 2.72, 0.62, GOLD)] + [B(0.1, 2.2, 0.1, x, 0.5, 0.55, C1) for x in (-1.35, 1.15)]
p += move(sofa, -0.25, 0.5, 0.34, 1.2) + move(flo, 0.88, 0.5, 0.26, 1.2)
p += [S(0.13, 0.13, 0.13, x, y, 0.36, "#fff0c0", n=10, g="glow") for x, y in ((-0.85, 2.18), (-0.3, 2.0), (0.2, 2.2))] + [B(0.012, 0.6, 0.012, x, y + 0.2, 0.36, "ink") for x, y in ((-0.85, 2.1), (-0.3, 1.95), (0.2, 2.15))]
# the design studio on the corner: pale plaster, a door like the one inside, and a tall round window. Her newest design stands in it (src/places/avenue.ts)
WS, STEEL = -3.72, "#4a3430"
p += [B(3.06, 3.5, 0.2, -2.9, 0, 0.02, "#f6e6d2"), B(3.16, 0.16, 0.44, -2.9, 3.36, 0.14, "#b98a5e"), B(3.1, 0.3, 0.26, -2.9, 0, 0.04, "#d9b893")]
p += [B(1.16, 2.3, 0.1, WS, 0, 0.1, STEEL), B(0.98, 2.2, 0.08, WS, 0.02, 0.14, "#8fa57c", r=0.01), B(0.68, 1.3, 0.04, WS, 0.78, 0.18, "#ffe2a0", g="pane"), B(0.68, 0.03, 0.03, WS, 1.42, 0.21, "#8fa57c"), B(0.035, 0.36, 0.05, WS + 0.41, 0.85, 0.21, GOLD, r=0.01), B(1.5, 0.08, 0.7, WS, 0, 0.42, "ledge", r=0.02), B(1.5, 0.09, 0.8, WS, 2.44, 0.46, "#e0683e", r=0.03), H(1.2, WS, 0.03, 1.0, "#ffb866", b=1.0, flat=True)]
p += [B(1.62, 1.62, 0.1, -2.22, 0.5, 0.08, STEEL), F("half", 1.62, 1.62, 0.1, -2.22, 2.12, 0.08, STEEL, n=12), B(1.48, 1.6, 0.05, -2.22, 0.54, 0.12, "#ffe9c4", g="pane"), F("half", 1.48, 1.48, 0.05, -2.22, 2.12, 0.12, "#ffe9c4", g="pane", n=12), B(1.8, 0.46, 0.66, -2.22, 0, 0.32, "#e0683e", r=0.02), B(1.88, 0.07, 0.72, -2.22, 0.45, 0.33, "ledge")] + [B(0.035, 2.2, 0.03, -2.22 + k * 0.72, 0.5, 0.6, STEEL) for k in (-1, 1)]
p += [B(0.94, 0.13, 0.13, WS - 0.06, 2.86, 0.3, "#ffb938", r=0.02), K(0.075, 0.2, WS + 0.41, 2.925, 0.3, "#f6d9b0", n=6, e=[0, 0, -90]), S(0.03, 0.03, 0.03, WS + 0.6, 2.925, 0.3, "ink", n=5), B(0.12, 0.13, 0.135, WS - 0.56, 2.86, 0.3, "#ff8fb8", r=0.03)]
p += doors(2.85, 1.45, 2.2, "#ffb938") + [B(2.6, 0.12, 1.1, 2.85, 3.42, 0.55, "#ffb938", r=0.05), B(2.62, 0.06, 0.05, 2.85, 3.44, 1.1, "warm", g="glow")]
p += move(shell("#fff0dc", GOLD, 1.2), 2.85, 4.12, 0.5) + move(pic_armchair("#ff6b6b"), 2.85, 4.12, 0.72, 1.1)
for i, x in enumerate((-3.4, -1.7, 0.0)):
    p += tall(x, 4.2, 1.05, 1.15, box="yellow" if i == 1 else None, seed=i + 1)
p += mansard(W, 6.6, (-3.2, -1.0, 1.2, 3.3), col="#5f9a9c", seed=1)
p += [B(0.12, 3.5, 7.4, -W / 2 - 0.01, 0, -3.7, C1), B(0.36, 0.2, 7.6, -W / 2 - 0.05, 3.5, -3.7, "ledge"), B(0.4, 0.2, 7.6, -W / 2 - 0.05, 6.4, -3.7, "ledge")] + [q for z in (-1.7, -4.0, -6.2) for q in (B(0.12, 1.9, 1.3, -W / 2 - 0.05, 0.7, z, "#ffe0a2", g="pane"), B(0.1, 1.2, 0.9, -W / 2 - 0.05, 4.4, z, "#ffdf9a", g="pane"), B(0.3, 0.1, 1.2, -W / 2 - 0.1, 4.25, z, "ledge"))]
put(p, X, W, 1.1)
props.append(prop([B(0.1, 0.1, 0.1, 0, 0, 0, C1)], at=(X, -6.2), block=[W, 7.4], shadow=False))
taps.append({"id": "furniture", "label": "Furniture", "icon": "s-sofa", "at": [X + 2.85, 0, F0 + 0.15], "box": [1.7, 2.8, 0.4], "stand": [X + 2.85, -1.2], "act": "go:furniture"})
taps.append({"id": "workshop", "label": "Design studio", "icon": "m-studio", "at": [X + WS, 0, F0 + 0.15], "box": [1.2, 2.5, 0.4], "stand": [X + WS, -1.2], "act": "go:workshop"})
lamps += [{"at": [X + 2.85, 2.4, -1.1], "col": "#ffcf8a", "r": 3.4}, {"at": [X - 2.4, 1.8, -1.0], "col": "#ffd9a0", "r": 3.8}]

# ---------- 6. games arcade ----------
X, W = 19.2, 8.4
C1 = "#2c1d5e"
NEON = ("#ff4f9a", "#5fd0ff", "#ffe14d", "#7dffb8", "#c58bff")
p = body(W, 8.8, "#5b3fae", brick=False) + [B(W, 3.5, 0.12, 0, 0, 0, C1)]
# stepped front in glowing tubes
for i, (ww, hh, c) in enumerate(((8.0, 8.3, NEON[0]), (6.2, 8.9, NEON[1]), (4.4, 9.5, NEON[2]))):
    if i:
        p.append(B(ww + 0.3, hh - 3.75, 0.3 + i * 0.12, 0, 4.0, 0, ("#6a49c4", "#7a56d8")[i - 1]))
    p.append(T(0.05, [[-ww / 2, 3.7, 0.24 + i * 0.12], [-ww / 2, hh, 0.24 + i * 0.12], [-ww / 2 + 0.01, hh + 0.01, 0.24 + i * 0.12], [ww / 2 - 0.01, hh + 0.01, 0.24 + i * 0.12], [ww / 2, hh, 0.24 + i * 0.12], [ww / 2, 3.7, 0.24 + i * 0.12]], c, g="neon", n=2))
game = lambda x, c, s: [B(0.62, 1.35, 0.3, x, 0, 0, c, r=0.05), B(0.46, 0.36, 0.05, x, 0.78, 0.16, s, r=0.02, g="glow"), B(0.62, 0.1, 0.22, x, 0.6, 0.2, "#fff4f8", r=0.03), S(0.045, 0.045, 0.045, x - 0.12, 0.7, 0.24, "red", n=8), B(0.5, 0.16, 0.06, x, 1.17, 0.15, s, r=0.02, g="glow")]
for s in (-1, 1):
    xx = s * 2.75
    show = game(-0.75, "#ff8fb8", "#8fe9ff") + game(0.0, "#8fd3ff", "#ffe14d") + game(0.75, "#a5ecd4", "#ff9be0") if s < 0 else [B(1.9, 0.2, 0.36, 0, 0, 0, "#ff5a92", r=0.04)] + [q for x, c in ((-0.6, "#ffd95e"), (0.0, "#ff9ec4"), (0.6, "#9be8cc")) for q in (S(0.24, 0.24, 0.2, x, 0.2, 0.05, c, n=14), S(0.19, 0.18, 0.17, x, 0.6, 0.05, c, n=14), S(0.07, 0.08, 0.05, x - 0.13, 0.86, 0.05, c, n=8), S(0.07, 0.08, 0.05, x + 0.13, 0.86, 0.05, c, n=8), S(0.022, 0.026, 0.02, x - 0.07, 0.74, 0.21, "ink", n=6), S(0.022, 0.026, 0.02, x + 0.07, 0.74, 0.21, "ink", n=6), S(0.08, 0.055, 0.05, x, 0.65, 0.2, "white", n=8))]
    p += [B(2.6, 2.1, 0.12, xx, 0.55, 0.08, "#c58bff"), B(2.44, 1.94, 0.06, xx, 0.63, 0.13, ("#ff9be0", "#8fe9ff")[s > 0], g="pane"), B(2.6, 0.55, 0.5, xx, 0, 0.25, C1, r=0.02), B(2.66, 0.06, 0.56, xx, 0.53, 0.27, "#fff4f8"), T(0.035, [[xx - 1.2, 0.27, 0.52], [xx + 1.2, 0.27, 0.52]], NEON[(s > 0) + 1], g="neon"), H(1.6, xx, 0.03, 1.2, ("#ff5fb8", "#4fb8ff")[s > 0], b=1.0, flat=True)] + move(show, xx, 0.59, 0.28)
p += doors(0, 1.7, 2.25, "#ff4f9a", glass="#c9f2ff", trim="#ffe14d")
# canopy with chasing lights (the lights are made by code) and a giant joystick
p += [B(7.6, 0.62, 1.2, 0, 3.55, 0.6, "#ff4f9a", r=0.1), B(7.3, 0.4, 0.05, 0, 3.66, 1.2, "#3b2350", r=0.02), B(7.64, 0.07, 1.24, 0, 3.52, 0.6, "#ffe14d", r=0.02), B(7.64, 0.07, 1.24, 0, 4.12, 0.6, "#ffe14d", r=0.02), H(4.0, 0, 3.8, 1.3, "#c2307e", b=1.6)]
px = {"heart": ("0110110", "1111111", "1111111", "0111110", "0011100", "0001000"), "star": ("0001000", "0011100", "1111111", "0111110", "0110110", "0100010"), "bolt": ("0001110", "0011100", "0111111", "0001110", "0011100", "0011000")}
for x, k, c in ((-2.9, "heart", "#ff7ab5"), (-1.75, "star", "#ffe14d"), (1.75, "bolt", "#7dffb8"), (2.9, "heart", "#5fd0ff")):
    p += [B(0.055, 0.055, 0.04, x + (i - 3) * 0.058, 3.98 - j * 0.058, 1.225, c, g="glow") for j, row in enumerate(px[k]) for i, q in enumerate(row) if q == "1"]
p += move(pic_stick(), 0, 5.35, 0.75, 2.1) + [H(2.4, 0, 5.6, 1.2, "#8a2f9e")]
for x in (-3.1, 3.1):
    p += [B(1.0, 2.4, 0.1, x, 4.7, 0.05, "#c58bff"), B(0.84, 2.24, 0.06, x, 4.78, 0.1, ("#ffb0e0", "#a8e6ff")[x > 0], g="pane")] + [B(0.84, 0.05, 0.05, x, 5.3 + i * 0.56, 0.14, "#c58bff") for i in range(3)]
p += [F("star", 1.5, 1.5, 0.2, 0, 8.55, 0.5, "#ffe14d", g="neon"), F("star", 0.9, 0.9, 0.24, 0, 8.55, 0.52, "#ff4f9a", g="neon"), H(1.9, 0, 8.55, 0.7, "#b8871e")]
p += [F("bolt", 0.7, 0.9, 0.12, s * 2.55, 7.7, 0.3, c, g="neon", e=[0, 0, -s * 12]) for s, c in ((-1, NEON[1]), (1, NEON[3]))] + [B(W + 0.1, 0.2, 3.1, 0, 8.8, -1.5, "roof")]
put(p, X, W, 1.1)
taps.append({"id": "arcade", "label": "Arcade", "icon": "s-stick", "at": [X, 0, F0 + 0.15], "box": [2.0, 2.9, 0.4], "stand": [X, -1.2], "act": "go:arcade"})
lamps += [{"at": [X - 2.2, 2.2, -0.9], "col": "#ff7fd0", "r": 4.4}, {"at": [X + 2.2, 2.2, -0.9], "col": "#6fc8ff", "r": 4.4}]

# ---------- 7. shoes ----------
X, W = 26.4, 5.8
C1 = "#8a2f4f"
p = body(W, 7.5, "#ffc9ae", brick=False) + [B(W, 3.3, 0.12, 0, 0, 0, C1), B(W + 0.1, 0.2, 0.36, 0, 3.3, 0.12, "ledge")]
for sx, l in ((-1.92, ((-0.24, 0.72, "#ff5a92"), (0.24, 0.36, "#7fd6c8"), (-0.22, 0.0, "#ffd95e"))), (1.92, ((0.24, 0.72, "#9a72e8"), (-0.24, 0.36, "#ff7f6e"), (0.22, 0.0, "#5a9bf0")))):
    p += arch(sx, 1.36, 1.6, C1, "#ffe0a2", [q for x, y, c in l for q in (B(0.6, 0.05, 0.34, x, y, 0, GOLD), B(0.38, y + 0.01, 0.28, x, 0, 0, "#fff4f8"), *heel(x, c, y + 0.05, 1.1))], base=C1)
p += [q for x in (-2.78, 2.78) for q in pillar(x, 3.3, "#a94a6a", 0.2)] + doors(0, 1.25, 2.15, "#ff7f9f") + move(disc("#fff4f8", GOLD, 1.0), 0, 3.66, 0.32) + move(heel(0, "#ff4f8b", 0, 2.2), 0, 3.42, 0.42)
for i, x in enumerate((-1.7, 0.0, 1.7)):
    p += tall(x, 4.5, 0.95, 1.5, box="white" if i != 1 else None, seed=i + 3)
p += mansard(W, 7.5, (-1.7, 0, 1.7), seed=2)
put(p, X, W, 1.1)
way("shoes", "Shoe shop", "s-avshoe", X)

# ---------- 8. the car showroom: one wide window you look right into ----------
def little_car(a, b, k=1.0, open_=False):
    """A small round car seen from the side, nose to the right, about 3 m long. Only for windows and signs; the real ones are in src/view/cars."""
    q = [B(3.0, 0.52, 1.3, 0, 0.26, 0, a, r=0.24), B(0.9, 0.16, 1.1, 0.95, 0.7, 0, a, r=0.08), B(3.06, 0.07, 1.32, 0, 0.36, 0, b, r=0.02), B(0.1, 0.12, 1.2, 1.5, 0.24, 0, "#f2f4f8", r=0.03), B(0.1, 0.12, 1.2, -1.5, 0.24, 0, "#f2f4f8", r=0.03), S(0.09, 0.13, 0.13, 1.44, 0.46, 0.46, "#fff6cf", n=10, g="glow"), S(0.06, 0.1, 0.09, -1.46, 0.5, 0.5, "#ff6a6a", n=8, g="glow"), B(0.2, 0.035, 0.03, 0.05, 0.62, 0.66, "#f2f4f8")]
    q += [q_ for x in (-0.92, 0.92) for q_ in (C(0.34, 0.2, x, 0.24, 0.54, "#3c3550", n=16, e=[90, 0, 0]), C(0.2, 0.22, x, 0.23, 0.55, "#fff4f8", n=14, e=[90, 0, 0]), S(0.07, 0.07, 0.04, x, 0.27, 0.66, b, n=8))]
    if open_: q += [B(0.05, 0.42, 1.1, 0.5, 0.74, 0, "#c9f2ff", e=[0, 0, 24], g="glass"), B(0.5, 0.3, 1.0, -0.35, 0.72, 0, b, r=0.1), B(0.7, 0.14, 1.2, -1.0, 0.74, 0, b, r=0.06)]
    else: q += [B(1.6, 0.56, 1.14, -0.3, 0.74, 0, b, r=0.22), B(0.62, 0.32, 1.16, -0.68, 0.84, 0, "#bfeaff", r=0.08), B(0.62, 0.32, 1.16, 0.06, 0.84, 0, "#bfeaff", r=0.08)]
    return move(q, 0, 0, 0, k)
def lit(word, x, y, z, k, c, g="glow"):
    """A word in lit strokes. Letters are drawn on a square of 1 by 1."""
    G = {"C": [[(0.9, 0.8), (0.6, 1), (0.2, 0.9), (0, 0.5), (0.2, 0.1), (0.6, 0), (0.9, 0.2)]], "A": [[(0, 0), (0.45, 1), (0.9, 0)], [(0.2, 0.38), (0.7, 0.38)]], "R": [[(0, 0), (0, 1), (0.55, 1), (0.8, 0.75), (0.55, 0.5), (0, 0.5)], [(0.4, 0.5), (0.85, 0)]], "S": [[(0.8, 0.85), (0.45, 1), (0.1, 0.8), (0.2, 0.55), (0.65, 0.45), (0.8, 0.2), (0.45, 0), (0.05, 0.15)]]}
    n = len(word)
    return [T(0.07 * k, [[x + (i * 1.2 - n * 0.6 + 0.15 + a) * k, y + b * k, z] for a, b in st], c, n=max(2, len(st)), g=g) for i, ch in enumerate(word) for st in G[ch]]
X, W = 33.9, 9.2
C1, CREAM_ = "#d63a62", "#fff6e4"
HW, HX_, HH = 5.7, 1.35, 2.75  # the window: width, middle, height
L_, R_ = HX_ - HW / 2, HX_ + HW / 2
p = [B(W, 6.6 - HH - 0.4, 3.0, 0, HH + 0.4, -1.5, "#ffefbd"), B(L_ + W / 2, HH + 0.4, 3.0, (-W / 2 + L_) / 2, 0, -1.5, C1), B(W / 2 - R_, HH + 0.4, 3.0, (R_ + W / 2) / 2, 0, -1.5, C1), B(HW, 0.4, 3.0, HX_, 0, -1.5, C1)]
# inside: a shining floor, a pale wall with sun rays, a round step (src/places/avenue.ts puts a real car of the showroom on it), three round lamps
p += [B(HW, 0.03, 2.9, HX_, 0.4, -1.45, "#fff4f8", f="gloss"), B(HW, HH, 0.1, HX_, 0.4, -2.75, "#ffd9e4"), B(HW, 0.1, 3.0, HX_, HH + 0.36, -1.5, "#fff6e4"), F("half", 2.6, 2.6, 0.05, HX_ - 0.1, 0.45, -2.68, "#ffb9cc", n=16), F("half", 1.9, 1.9, 0.06, HX_ - 0.1, 0.45, -2.66, "#ffe08a", n=16), C(1.75, 0.1, HX_ - 0.1, 0.41, -1.2, GOLD, n=26), C(1.66, 0.13, HX_ - 0.1, 0.41, -1.2, "#fff4f8", n=26)]
p += [q for x, y in ((-1.7, 2.45), (0, 2.6), (1.7, 2.45)) for q in (S(0.17, 0.17, 0.17, HX_ + x, y, -0.8, "#fff0c0", n=10, g="glow"), B(0.014, 0.5, 0.014, HX_ + x, y + 0.3, -0.8, GOLD))] + [H(2.4, HX_, 0.03, 0.9, "#ffb866", b=0.9, flat=True)]
p += [q for s in (-1, 1) for q in (C(0.17, 0.3, HX_ + s * 2.4, 0.42, -1.7, "#fff4f8", top=0.21, n=10), S(0.3, 0.4, 0.28, HX_ + s * 2.4, 0.68, -1.7, "hedge", n=9), S(0.19, 0.28, 0.2, HX_ + s * 2.36, 1.2, -1.7, "leafl", n=8))]
# the frame: gold, soft corners, slim bars
p += [B(HW + 0.3, 0.14, 0.24, HX_, HH + 0.32, 0.06, GOLD), B(HW + 0.4, 0.1, 0.44, HX_, 0.36, 0.14, "ledge")] + [B(0.15, HH, 0.24, x, 0.42, 0.06, GOLD) for x in (L_ - 0.05, R_ + 0.05)] + [B(0.04, HH, 0.06, HX_ + k * HW / 6, 0.42, 0.04, GOLD) for k in (-1, 1)] + [B(0.5, HH * 0.86, 0.01, HX_ + x, 0.62, 0.02, "#ffffff", e=[0, 0, -14], g="glass") for x in (-1.9, 1.15)]
DX = -3.1
p += doors(DX, 1.4, 2.2, "#ff7f9f", glass="#ffe9b8") + [B(W + 0.1, 0.2, 0.36, 0, HH + 0.72, 0.12, "ledge")]
# a round-nosed canopy with a row of lamps, the word above it and a car on the roof edge
p += [B(6.2, 0.26, 1.1, HX_, HH + 0.62, 0.5, C1, r=0.12), B(6.24, 0.06, 1.14, HX_, HH + 0.72, 0.5, GOLD, r=0.02)] + [S(0.055, 0.055, 0.055, HX_ - 2.9 + i * 0.4833, HH + 0.62, 0.98, "warm", n=5, g="glow") for i in range(13)]
p += [B(4.3, 1.16, 0.18, 0.85, 3.86, 0.12, "#d63a62", r=0.24), B(4.1, 0.98, 0.2, 0.85, 3.95, 0.13, "#a8234a", r=0.2), H(2.6, 0.85, 4.45, 0.5, "#ff7fb0", b=1.0)] + lit("CARS", 0.85, 4.12, 0.27, 0.62, "#fff6d6")
p += move(shell("#fff0dc", GOLD, 1.0), DX, 3.96, 0.3) + move(little_car("#4fbfb0", "#fff4e4", 0.4), DX - 0.02, 3.6, 0.34)
for i, x in enumerate((-3.1, -1.05, 1.35, 3.78)):
    if i in (0, 3): p += tall(x, 5.0 if i == 0 else 4.1, 0.95 if i == 0 else 0.85, 0.75 if i == 0 else 1.3, box="hot", seed=i, rail=i == 3)
p += mansard(W, 6.6, (-3.2, -1.05, 1.1, 3.25), col="#5fa9a4", seed=2)
put(p, X, W, 1.1)
taps.append({"id": "motors", "label": "Car showroom", "icon": "c-mini", "at": [X + DX, 0, F0 + 0.15], "box": [1.7, 2.7, 0.4], "stand": [X + DX, -1.2], "act": "go:motors"})
lamps += [{"at": [X + DX, 2.4, -1.1], "col": "#ffcf8a", "r": 3.4}, {"at": [X + HX_, 2.2, -1.2], "col": "#ffd0dc", "r": 5.0}]

# ---------- 9. her garage: the door is rolled up ----------
X, W = 42.3, 7.6
C1 = "#26667a"
GW, GX, GH = 3.9, 1.35, 2.7
L_, R_ = GX - GW / 2, GX + GW / 2
p = [B(W, 5.5 - GH, 3.0, 0, GH, -1.5, "#e3c8f2", g="brick"), B(L_ + W / 2, GH, 3.0, (-W / 2 + L_) / 2, 0, -1.5, "#e3c8f2", g="brick"), B(W / 2 - R_, GH, 3.0, (R_ + W / 2) / 2, 0, -1.5, "#e3c8f2", g="brick")]
p += [B(GW, 0.02, 2.9, GX, 0.0, -1.45, "#fff4f8")] + [B(0.485, 0.025, 0.485, GX - GW / 2 + 0.2437 + i * 0.4875, 0.0, -0.3 - j * 0.4875, "#ff8fb8") for i in range(8) for j in range(6) if (i + j) % 2] + [B(GW, GH, 0.1, GX, 0, -2.85, "#ffe6d2"), B(GW, 0.9, 0.12, GX, 0, -2.84, "#7fcabb"), B(GW, 0.05, 0.16, GX, 0.9, -2.83, "#fff4f8")]
p += [B(1.2, 0.8, 0.05, GX - 1.15, 1.2, -2.77, "#c98f5a")] + [B(0.06, 0.5, 0.04, GX - 1.55 + i * 0.27, 1.35, -2.72, c, e=[0, 0, (i % 3) * 6 - 6]) for i, c in enumerate(("#ff5a92", "#ffd95e", "#5fd0ff", "#fff4f8"))] + [F("heart", 0.8, 0.72, 0.06, GX + 1.1, 1.75, -2.74, "#ff5a92", g="neon", n=3), F("heart", 0.55, 0.5, 0.08, GX + 1.1, 1.75, -2.74, "#ffe6d2", n=3), H(1.5, GX + 1.1, 1.75, -2.5, "#ff7fb0")]
p += [q for x in (-1, 1) for q in (B(0.13, 1.0, 0.13, GX + x * 0.98, 0, -1.9, "#ffd95e", r=0.03), B(0.6, 0.06, 0.2, GX + x * 0.7, 0.44, -1.55, "#ffd95e"))] + move(little_car("#ffd36b", "#fff4e4", 0.88), GX, 0.42, -1.55) + [H(2.2, GX, 0.03, 0.8, "#ffb866", b=0.9, flat=True)]
# the rolled-up door, its rails and a striped awning
p += [C(0.24, GW + 0.2, GX, GH - 0.02 - GW / 2, -0.05, "#fff4f8", n=12, e=[0, 0, -90]), B(GW, 0.42, 0.06, GX, GH - 0.5, -0.1, "#eadcf2")] + [B(GW, 0.025, 0.08, GX, GH - 0.42 + i * 0.12, -0.09, "#cbb8dc") for i in range(3)] + [B(0.2, GH + 0.1, 0.24, x, 0, 0.06, C1) for x in (L_ - 0.1, R_ + 0.1)] + [B(GW + 0.4, 0.2, 0.26, GX, GH + 0.18, 0.07, C1)]
p += awning(GX, 3.2, 4.3, "#2f8a9c", "#fff6ea", 0.85)
# her own little door and a round window at the left, a tyre with flowers
DX = -2.55
p += [B(1.3, 2.3, 0.1, DX, 0, 0.05, C1), F("half", 1.3, 1.3, 0.1, DX, 2.3, 0.05, C1, n=12), B(1.08, 2.26, 0.08, DX, 0.02, 0.1, "#ffb938", r=0.02), B(0.74, 1.1, 0.04, DX, 0.98, 0.15, "#ffe9b8", g="pane"), F("half", 1.06, 1.06, 0.05, DX, 2.32, 0.12, "#ffe9b8", g="pane", n=12), B(0.035, 0.34, 0.05, DX + 0.44, 0.86, 0.18, GOLD, r=0.01), B(1.5, 0.08, 0.6, DX, 0, 0.36, "ledge", r=0.02)]
p += [q for s in (-1, 1) for q in (O(0.24, 0.11, DX + s * 0.98, 0.12, 0.42, "#4b3f66", n=14, e=[90, 0, 0]), S(0.24, 0.2, 0.24, DX + s * 0.98, 0.16, 0.42, "hedge", n=8, g="sway"), *[S(0.075, 0.07, 0.07, DX + s * 0.98 + a, 0.42 + b, 0.55, c, n=6, g="sway") for a, b, c in ((-0.12, 0, "#ff5a92"), (0.05, 0.06, "#ffd95e"), (0.15, -0.04, "#fff4f8"))])]
# a key as big as she is, in neon
kx, ky = GX - 0.2, 4.6
p += [B(3.5, 1.1, 0.16, GX, ky - 0.52, 0.06, C1, r=0.3), B(3.32, 0.94, 0.18, GX, ky - 0.44, 0.07, "#1b4c5e", r=0.26), H(2.2, GX, ky, 0.4, "#ffd36b", b=0.9), O(0.27, 0.055, kx - 0.75, ky, 0.22, "#ffe14d", g="neon", n=18), T(0.055, [[kx - 0.48, ky, 0.22], [kx + 1.2, ky, 0.22]], "#ffe14d", g="neon", n=2), T(0.05, [[kx + 1.16, ky, 0.22], [kx + 1.16, ky - 0.26, 0.22]], "#ffe14d", g="neon", n=2), T(0.05, [[kx + 0.86, ky, 0.22], [kx + 0.86, ky - 0.2, 0.22]], "#ffe14d", g="neon", n=2), F("heart", 0.22, 0.2, 0.05, kx - 0.75, ky - 0.1, 0.22, "#ff5a92", g="neon", n=3)]
p += tall(DX, 3.7, 0.95, 0.9, box="yellow", seed=3) + [B(W + 0.1, 0.2, 0.36, 0, 5.42, 0.12, "ledge")]
p += mansard(W, 5.5, (-2.3, 0, 2.3), col="#8b7fd0", seed=1)
put(p, X, W, 1.1)
taps.append({"id": "garage", "label": "My garage", "icon": "c-key", "at": [X + GX, 0, F0 + 0.15], "box": [3.6, 2.5, 0.4], "stand": [X + GX, -1.2], "act": "go:garage"})
lamps += [{"at": [X + GX, 2.0, -1.2], "col": "#ffcf8a", "r": 4.4}, {"at": [X + GX, 4.4, -1.2], "col": "#ffe08a", "r": 2.8}]
# ---------- her company: the foot of a glass tower. What stands on top grows with her deals, so src/world/tower.ts builds it. ----------
X, W = 52.4, 11.4; BRASS = "#d8b26a"; put([B(W, 7.6, 2.4, 0, 0, -1.2, "#efe6da", r=0.04), B(W + 0.1, 0.4, 0.2, 0, 0, 0.04, "#4a3f45"), B(W - 0.8, 4.4, 0.06, 0, 0.4, 0.04, "#ffe9c0", g="pane"), B(W + 0.3, 0.26, 0.5, 0, 4.85, 0.12, BRASS, f="metal", r=0.03), B(W + 0.02, 2.2, 0.1, 0, 5.1, 0.06, "#3a2f33", f="marble"), B(W + 0.3, 0.3, 0.6, 0, 7.3, 0.12, "#fffaf4", r=0.04), B(W + 0.34, 0.08, 0.64, 0, 7.24, 0.12, BRASS, f="metal")]
  + [B(0.16, 4.6, 0.26, s * x, 0.2, 0.14, BRASS, f="metal") for s in (-1, 1) for x in (1.75, 3.15, 4.4, 5.55)] + [B(W - 0.8, 0.08, 0.1, 0, 3.0, 0.1, BRASS, f="metal")]
  # seen through the glass: lamps, a tree and the front desk
  + [S(0.22, 0.22, 0.04, s * 2.5, 3.9, 0.07, "#fff6dc", n=12, g="glow") for s in (-1, 1)] + [q for s in (-1, 1) for q in (C(0.2, 0.5, s * 3.8, 0.4, 0.06, "#2f564b", n=12, top=0.26), S(0.5, 0.6, 0.05, s * 3.8, 1.35, 0.08, "#5f9a6c", n=12), S(0.34, 0.36, 0.05, s * 3.6, 1.95, 0.09, "#7fb77a", n=12))]
  # the turning door stands in a round frame of brass under a glass roof
  + [C(1.36, 0.06, 0, 0, 0.5, "#4a3f45", n=28), C(1.4, 0.36, 0, 2.62, 0.5, BRASS, n=28, f="metal"), B(5.4, 0.12, 1.7, 0, 3.1, 0.9, BRASS, r=0.03, f="metal"), B(5.1, 0.04, 1.5, 0, 3.07, 0.9, "#fff0cf", g="glow")] + [B(0.08, 2.6, 0.08, s * 1.3, 0.05, z, BRASS, f="metal") for s in (-1, 1) for z in (0.2, 0.85)]
  + [B(2.6, 0.03, 1.2, 0, 0, 1.9, "#8f1f3d", f="plush"), B(2.4, 0.035, 1.05, 0, 0, 1.9, "#a3324f", f="plush")]
  + [q for s in (-1, 1) for q in (C(0.34, 0.7, s * 2.45, 0, 1.0, "#2f564b", top=0.44, n=18), C(0.46, 0.06, s * 2.45, 0.68, 1.0, BRASS, n=18, f="metal"), S(0.55, 0.55, 0.5, s * 2.45, 0.85, 1.0, "hedge", n=12, g="sway"), S(0.38, 0.38, 0.36, s * 2.45, 1.55, 1.0, "hedge", n=10, g="sway"))], X, W, 1.5)
taps.append({"id": "hqlobby", "label": "My company", "icon": "hq-tower", "at": [X, 0, F0 + 0.6], "box": [2.8, 2.8, 1.4], "stand": [X, -0.6], "face": 180, "act": "go:hqlobby"})
taps.append({"id": "tower", "label": "Look up", "icon": "hq-up", "at": [X - 3.9, 1.6, F0 + 0.2], "box": [2.8, 3.2, 0.4], "stand": [X - 2.9, -0.2], "face": 180, "act": "tower"})
lamps += [{"at": [X, 2.7, -0.9], "col": "#ffd9a0", "r": 5.2}, {"at": [X, 6.2, -1.2], "col": "#ffe3b0", "r": 4.4}]
# beyond both ends
for x, w, h, c, c1 in ((-31.8, 6.4, 6.4, "#cfe8d8", "#1f7a6d"), (-38.4, 6.4, 7.6, "#ffe6bd", "#34457f"), (61.6, 6.4, 6.6, "#ffd3dc", "#34457f"), (68.2, 6.4, 7.6, "#ffe6bd", "#1f7a6d")):
    p = body(w, h, c, brick=False) + [B(w, 3.3, 0.12, 0, 0, 0, c1), B(w + 0.1, 0.2, 0.36, 0, 3.3, 0.12, "ledge")] + arch(-1.5, 2.1, 1.3, c1, "#ffe0a2", bottle(-0.5, "#ff8fb8", 1.2) + bottle(0.5, "#ffd98a", 1.2, kind=1), base=c1) + arch(1.5, 2.1, 1.3, c1, "#ffe0a2", hat(-0.5, "#ff8fb8", "white", 0.5) + hat(0.5, "#a5ecd4", "hot", 0.3), base=c1)
    for i, q in enumerate((-1.8, 0, 1.8)):
        p += tall(q, 4.2, 0.95, h - 5.5, seed=i, rail=False)
    put(p + mansard(w, h, (-1.7, 1.7)), x, w)

# ---------- soft skyline behind ----------
sky = T_.sky = random.Random(41)
SHADES = ("#f3bcc4", "#b9c6f2", "#f6d9ad", "#c9b6ef", "#a5d3dd", "#edb3cf", "#b3dacb")
n = 0
for z, h0, h1, step in ((-14.5, 9.0, 12.0, 5.8), (-23, 13, 18, 6.6)):
    x = -42 + (n % 2) * 2.6
    while x < 86:
        w = sky.uniform(3.8, 5.2)
        if not (abs(x) < 9 and z > -20):
            props.append(prop(T_.block(w, sky.uniform(h0, h1), SHADES[n % 7], n % 4), at=(x, z), block=False, shadow=False))
        n += 1
        x += step

# ---------- along the kerb ----------
GRAND = (-23.2, -8.3, -2.75, 2.75, 8.6, 17.2, 32.9, 46.6, 58.6)
TREES = [-27.6, -21.6, -11.4, -5.6, 5.6, 14.9, 23.9, 29.7, 38.6, 62.4]
props.append(prop(use="tree-lights", many=[[x, 2.15, (i * 47) % 60 - 30, 1.0 + 0.06 * (i % 2)] for i, x in enumerate(TREES)]))
ring = [C(0.62, 0.05, 0, 0, 0, "ledge", n=18), C(0.54, 0.06, 0, 0, 0, "soil", n=16)] + [S(0.13, 0.1, 0.13, math.cos(i * 0.785) * 0.42, 0.03, math.sin(i * 0.785) * 0.42, "hedge", n=7) for i in range(8)] + [S(0.06, 0.05, 0.05, math.cos(i * 0.785 + 0.3) * 0.44, 0.17, math.sin(i * 0.785 + 0.3) * 0.44, ("blossom", "white")[i % 2], n=6) for i in range(8)]
props.append(prop(ring, many=[[x, 2.15] for x in TREES], block=False, shadow=False))
props.append(prop(use="lamp-grand", many=[[x, 2.3, 0] for x in GRAND], col=["#34457f"]))
BENCH = (-22.84, -12.0, 24.48)
props.append(prop(use="park-bench", at=(BENCH[1], -1.65), col=["#fff1dd", "#35285c"])); props.append(prop(use="park-bench", many=[[BENCH[0], -1.65, 0], [BENCH[2], -1.65, 0]], col=["#ffb3cf", "#35285c"]))
for k, x in enumerate(BENCH):
    taps.append({"id": f"bench{k + 1}", "label": "Sit down", "icon": "seat", "at": [x, 0, -1.65], "box": [1.7, 1.0, 0.6], "act": "sit", "seat": {"p": [x, 0.48, -1.62]}})
props.append(prop(use="bin", many=[[-13.2, 2.25], [11.6, 2.25]], col=["#a5ecd4", "#fff4f8"]))
props.append(prop(use="planter-box", many=[[-15.8, 2.25], [9.9, 2.25], [20.8, 2.25], [36.2, 2.25]], col=["#fff1dd", "#ffd95e", "#ff8fb8"]))
props.append(prop(use="subway-entry", at=(-18.6, 2.05), col=["#7a4fd0", "#fff4f8"]))
taps.append({"id": "subway", "label": "Subway", "icon": "s-train", "at": [-18.9, 0, 2.05], "box": [1.2, 2.3, 2.8], "ry": -90, "stand": [-20.15, 1.7], "face": 90, "act": "down"})
# crystal lanterns on cables between the lamps: the avenue's own light
lantern_ = [T(0.012, [[0, 0, 0], [0, -0.5, 0]], GOLD), C(0.05, 0.08, 0, -0.55, 0, GOLD, n=8), C(0.24, 0.025, 0, -0.72, 0, GOLD, n=16), C(0.34, 0.025, 0, -0.98, 0, GOLD, n=18)] + [S(0.045, 0.075, 0.045, math.cos(a) * r, y, math.sin(a) * r, "#fff6d6", n=6, g="glow") for r, y, m in ((0.34, -0.95, 9), (0.24, -0.7, 7)) for a in [i * 2 * math.pi / m for i in range(m)]] + [S(0.035, 0.07, 0.035, math.cos(a) * r, y, math.sin(a) * r, "#c9f2ff", n=5) for r, y, m in ((0.3, -1.16, 9), (0.18, -1.24, 6)) for a in [i * 2 * math.pi / m for i in range(m)]] + [S(0.07, 0.11, 0.07, 0, -1.4, 0, "#c9f2ff", n=7), H(1.3, 0, -0.85, 0.35)]
SWINGS = [(-27.6, -21.6), (-21.6, -15.6), (-15.6, -9.6), (9.6, 15.6), (15.6, 21.6), (21.6, 27.6), (27.6, 33.6), (33.6, 39.6), (39.6, 45.6)]
for a, b in SWINGS:
    m = (a + b) / 2
    props.append(prop([T(0.014, sag(a - m, 6.5, 0, b - m, 6.5, 0, 0.55, 8), "ink", n=2)] + move(lantern_, 0, 5.95, 0) + [S(0.045, 0.05, 0.045, q[0], q[1] - 0.09, q[2], "warm", n=6, g="glow") for i, q in enumerate(sag(a - m, 6.5, 0, b - m, 6.5, 0, 0.55, 12)) if i not in (0, 6, 12)], at=(m, 0, 0.6), block=False, shadow=False))
# stars set into the pavement, the last one hers to stand on
star = [C(0.46, 0.012, 0, 0, 0, "#cdb1ff", n=22), C(0.42, 0.016, 0, 0, 0, "#7a4fd0", n=22), F("star", 0.68, 0.68, 0.02, 0, 0.018, 0, GOLD, n=1, e=[-90, 0, 0])]
props.append(prop(star, many=[[-13.0, 0.4], [-7.6, 0.4], [7.6, 0.4], [16.9, 0.4], [23.2, 0.4], [38.5, 0.4]], block=False, shadow=False))
props.append(prop([C(0.95, 0.014, 0, 0, 0, "#ffd95e", n=28), C(0.88, 0.018, 0, 0, 0, "#ff5a92", n=28), F("star", 1.4, 1.4, 0.024, 0, 0.024, 0, "#ffd95e", n=1, e=[-90, 0, 0], g="glow")], at=(0, 0.6), block=False, shadow=False))
taps.append({"id": "star", "label": "Strike a pose", "icon": "star", "at": [0, 0, 0.6], "box": [1.7, 0.12, 1.5], "stand": [0, 0.6], "face": 0, "act": "star"})
# balloon cart
props.append(prop(use="food-cart", at=(5.0, -1.3), col=["#cdb1ff", "#fff4f8"]))
taps.append({"id": "balloon", "label": "Balloons", "icon": "s-balloon", "at": [5.0, 0, -1.3], "box": [1.8, 2.9, 0.9], "stand": [5.0, -0.35], "act": "balloon"})
# things only the curious find
taps += [{"id": "horse", "label": "Gold horse", "at": [HX, 0.3, HZ], "box": [2.2, 2.4, 2.2], "stand": [HX - 0.6, -3.0], "face": 170, "act": "horse"}, {"id": "gem", "label": "Big gem", "at": [-7.4, 0.6, -2.05], "box": [1.6, 1.9, 0.4], "stand": [-7.4, -1.05], "face": 180, "act": "gem"}]

# ---------- the seasons ----------
W_, A_, S_, U_ = ["winter"], ["autumn"], ["spring"], ["summer"]
LIGHTS = T_.LIGHTS
rr = random.Random(9)
# winter: a tall tree lights up the court, garlands on every front
tree = [K(r, h, 0, y, 0, c, n=14) for r, h, y, c in ((1.5, 2.6, 0.0, "#3c9a7c"), (1.22, 2.3, 0.95, "#46a886"), (0.93, 1.95, 1.85, "#3c9a7c"), (0.6, 1.5, 2.6, "#46a886"))]
for i in range(32):
    t = i / 31
    a = t * 9 * math.pi
    q = 1.5 * (1 - t) ** 0.92 + 0.06
    tree.append(S(0.055, 0.06, 0.055, math.sin(a) * q, 0.1 + t * 3.75, math.cos(a) * q, LIGHTS[i % 5], n=5, g="glow"))
tree += [S(0.11, 0.11, 0.11, math.sin(a) * q, y, math.cos(a) * q, c, n=9) for a, y, q, c in ((0.3, 0.45, 1.3, "#ff5a92"), (-0.7, 0.5, 1.28, GOLD), (1.2, 0.6, 1.2, "#8fd3ff"), (-0.2, 1.2, 1.0, "#cdb1ff"), (0.8, 1.35, 0.92, GOLD), (-1.1, 1.3, 0.95, "#ff5a92"), (0.35, 2.1, 0.7, "#ff5a92"), (-0.6, 2.2, 0.66, "#8fd3ff"), (0.0, 2.95, 0.42, GOLD))]
props.append(prop([*move(tree, 0, 1.1, 1.9 * 0, 1.0)], at=(4.35, 0, -7.6), block=False, shadow=False, season=W_)); props.append(prop([C(0.5, 1.15, 0, 0, 0, "#a86a45", n=12), B(1.5, 0.5, 1.5, 0, 0, 0, "#d8475a", r=0.05), F("star", 0.75, 0.75, 0.14, 0, 5.35, 0, "yellow", g="glow")] + [q for x, z, k, c, c2 in ((-1.1, 1.0, 0.5, "#ff8fb8", "white"), (-0.45, 1.3, 0.4, "#8fd3ff", "yellow"), (0.35, 1.2, 0.55, "#cdb1ff", "hot"), (1.05, 0.9, 0.42, "#ffd95e", "hot")) for q in (B(k, k * 0.8, k, x, 0, z, c, r=0.03), B(k * 0.18, k * 0.82, k * 1.02, x, 0, z, c2), F("bow", k * 0.7, k * 0.5, 0.06, x, k * 0.95, z, c2))], at=(4.35, 0, -7.6), block=[2.4, 2.6], season=W_))
for a, b in ((-28.4, -21.5), (-21.5, -13.3), (-13.3, -6.1), (6.2, 15.0), (23.5, 29.3), (38.6, 46.0)):
    m = (a + b) / 2
    pts = [sag(a - m + (b - a) * i / 3, 3.2, 0, a - m + (b - a) * (i + 1) / 3, 3.2, 0, 0.42, 9) for i in range(3)]
    props.append(prop([q for ps in pts for q in ([T(0.075, ps[::2], "#2f9468", n=2)] + [S(0.05, 0.05, 0.05, v[0], v[1] - 0.05, v[2] + 0.08, LIGHTS[i % 5], n=5, g="glow") for i, v in enumerate(ps[1:-1])] + [F("bow", 0.34, 0.26, 0.06, ps[0][0] + 0.02, 3.18, 0.1, "#ff4f5f")])], at=(m, 0, -1.95), block=False, shadow=False, season=W_))
props.append(prop(T_.snow, many=[[x, 2.55, 0, k] for x, k in ((-26.2, 1), (-22.8, 0.8), (-14.4, 1.1), (-10, 0.9), (-4.2, 1), (4.2, 1), (7.2, 0.8), (13.2, 1.1), (19, 1), (22.4, 0.8), (26, 1), (34.4, 1), (41, 0.9))], season=W_, block=False, shadow=False))
# autumn: drifts of leaves and pumpkins by the doors
props.append(prop(T_.leaves, many=[[-27, 1.4], [-22.6, 1.5, 40], [-11.6, 1.6, 90], [-5.4, 1.4, 10], [-2.6, -1.4, 50], [2.2, -7.4, 20], [5.8, 1.5, 70], [14.6, 1.4], [23.6, 1.6, 30], [27, 0.6, 10], [30.6, 1.5, 60], [38, 1.5, 20]], season=A_, block=False, shadow=False))
props.append(prop(use="pumpkin", many=[[-16.0, -1.35, 0, 1.0], [-15.65, -1.1, 40, 0.7], [-13.3, -1.35, 0, 1.0], [11.9, -1.3, 0, 1.0], [15.0, -1.3, 30, 0.8], [3.4, -7.6, 0, 1.3], [2.9, -7.3, 40, 0.8], [-3.4, -7.6, 0, 1.1], [17.6, -1.3, 0, 0.9]], col=["#f58a3c"], season=A_)); props.append(prop(use="pumpkin", many=[[3.8, -7.2, 0, 0.8], [-3.0, -7.3, 0, 0.8], [15.3, -1.05, 0, 0.6]], col=["#fff0dc"], season=A_))
# spring: petals and tulips
props.append(prop(T_.petals, many=[[x, 1.4, (i * 50) % 180] for i, x in enumerate(TREES)] + [[-2.4, -1.5], [2.2, -7.0]], season=S_, block=False, shadow=False))
props.append(prop(use="tulip-bed", many=[[x, 2.2, 0] for x in (-26.2, -10, -4.2, 4.2, 7.2, 13.2, 19, 26, 34.6, 42)], col=["#ff5a92", "#fff4f8", "#cdb1ff"], season=S_, block=False))

# ---------- ground ----------
circle = lambda r, cx=0, cz=0, k=1.0, m=14: [[cx + math.cos(i * 2 * math.pi / m) * r, cz + math.sin(i * 2 * math.pi / m) * r * k] for i in range(m)]
ground = [
    {"r": [-60, -40, 104, 40], "c": "#d3c6de"},
    {"r": [-60, -2.6, 104, 2.75], "c": "#f5e6e4", "c2": "#e6cdd6", "pat": "avenue"}, {"r": [-6.1, -10.4, 6.2, -2.4], "c": "#f7e6d6", "c2": "#e6cdd6", "pat": "avenue"},
    *[{"pts": circle(r, x, z), "c": c} for x, z in ((FX, FZ), (HX, HZ)) for r, c in ((2.35, "#e8b9cf"), (2.22, "#fbeee6"), (1.98, "#cdb1e6"), (1.88, "#f7e0e6"))],
    {"r": [-60, 2.72, 104, 3.0], "c": "ledge"}, {"r": [-60, 3.0, 104, 4.1], "c": "road"}, {"r": [-60, 4.1, 104, 4.25], "c": "ledge"}, {"r": [-60, 4.25, 104, 6.95], "c": "grass"}, {"r": [-60, 4.75, 104, 4.87], "c": "#7d7596"}, {"r": [-60, 6.2, 104, 6.32], "c": "#7d7596"}, {"r": [-60, 6.95, 104, 7.1], "c": "ledge"}, {"r": [-60, 7.1, 104, 12], "c": "road"},
]
PLACE = {"id": "avenue", "name": "Avenue", "icon": "s-avenue", "kind": "street", "road": 7.2, "area": [-28, -9.4, 57.2, 2.75],
         "view": {"tall": 8.2, "wide": 5, "pitch": 12, "y": 2.6, "portrait": {"tall": 10.6, "wide": 4.9, "pitch": 11, "y": 3.15}},
         "sky": {"haze": [9, 26, 0.55], "horizon": -34, "sun": [-0.2, 0.36]},
         "arrive": {"start": {"at": [-1.6, 0.8]}, "hqlobby": {"at": [52.4, -0.4]}, "subway": {"at": [-20.15, 1.3]}, "bakery": {"at": [-14.4, -0.95]}, "furniture": {"at": [13.45, -0.95]}, "arcade": {"at": [19.2, -0.95]}, "workshop": {"at": [6.88, -0.95]}, "mall": {"at": [0, -7.9]}, "perfume": {"at": [-25.0, -0.95]}, "jewels": {"at": [-9.7, -0.95]}, "shoes": {"at": [26.4, -0.95]}, "motors": {"at": [30.8, -0.95]}, "garage": {"at": [43.65, -0.95]}},
         "ground": ground, "props": props, "taps": taps, "lamps": lamps + [{"at": [x, 3.1, 1.8], "r": 3.6} for x in GRAND] + [{"at": [-18.9, 1.6, 1.4], "r": 2.8, "col": "#c9a8ff"}]}


def trim(parts):
    """Small round things need few sides: keeps the whole court under the limit."""
    for q in parts:
        d = q.get("d", [1])[0]
        cap = {"ball": 6 if d < 0.1 else 8 if d < 0.2 else 11, "cyl": 7 if d < 0.1 else 10 if d < 0.3 else 14 if d < 0.6 else 26, "halo": 12}.get(q["s"])
        if cap and q.get("n", 99) > cap: q["n"] = cap
        if q["s"] == "box" and 0 < q.get("r", 0) <= 0.021: q["r"] = 0


def write(path):
    for p in PLACE["props"]: trim(p.get("parts") or [])
    save(path, PLACE)
