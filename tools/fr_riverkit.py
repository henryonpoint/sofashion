"""Shapes shared by the places along the river in Paris (fr_eiffel.py, fr_tower.py, fr_parc.py): houses, trees, lamps, statues. Only for those files."""
import math, os, random, sys
sys.path.insert(0, os.path.dirname(__file__))
from townkit import *
import townkit

STONE, STONE2, CREAM, ZINC, ZINC2, IRON, GREEN, GOLD, TERRA = "#f4e3c4", "#e3cda6", "#fff4e0", "#8494ab", "#6f7f98", "#3d4660", "#2f6b52", "#e9b64c", "#d9805c"
RED, ROSE, NAVY = "#d94a4f", "#f3a0b0", "#34517f"


def row(q, n, dx, dy=0, dz=0):
    """The same part n times in a line."""
    q = dict(q)
    if n > 1: q["rep"] = [n, round(dx, 3), round(dy, 3), round(dz, 3)]
    return q


def put(l, parts=None, **k): l.append(prop(parts, **k))
def quiet(l, parts=None, **k): l.append(prop(parts, block=False, shadow=False, **k))
def wall(l, x, z, w, d): l.append(prop([B(0.1, 0.1, 0.1, 0, -0.9, 0, "sand")], at=(x, z), block=[w, d], shadow=False))


def house(w, floors=4, col=STONE, awn=RED, bays=None, shop=True, fh=1.25, fine=True):
    """A cream town house: shops below, tall windows, iron balconies with geraniums, a zinc roof with dormers and clay chimneys."""
    n = bays or max(3, round(w / 1.15)); s = w / n; x0 = -w / 2 + s / 2; g = 1.7; top = g + floors * fh; q = [B(w, top, 2.4, 0, 0, -1.2, col), B(w + 0.06, 0.12, 0.2, 0, g - 0.06, 0, CREAM), B(w + 0.3, 0.2, 0.34, 0, top, 0, CREAM), B(w + 0.1, 0.09, 0.16, 0, top - 0.24, 0, STONE2)]
    q += [B(w, g - 0.1, 0.06, 0, 0, 0.01, STONE2)]
    if shop:
        q += [row(B(s * 0.72, 1.12, 0.05, x0, 0.14, 0.04, "#ffe3a8", g="pane"), n, s), row(B(s * 0.9, 0.05, 0.5, x0, 1.22, 0.26, awn, e=[24, 0, 0]), n, s), row(B(s * 0.18, 0.055, 0.5, x0, 1.224, 0.262, CREAM, e=[24, 0, 0]), n, s), row(B(s * 0.9, 0.12, 0.02, x0, 1.02, 0.49, awn), n, s)]
    else:
        q += [row(F("arch", s * 0.62, 1.2, 0.05, x0, 0.75, 0.04, "#ffe3a8", n=4, g="pane"), n, s)]
    for f in range(floors):
        y = g + 0.14 + f * fh; h = fh * 0.68
        q += [row(B(s * 0.52, h + 0.08, 0.05, x0, y - 0.02, 0.01, CREAM), n, s), row(B(s * 0.4, h, 0.05, x0, y, 0.03, "#ffd98f", g="pane"), n, s)]
        if fine: q += [row(B(s * 0.13, h, 0.04, x0 - s * 0.27, y, 0.05, "#dfe6ea"), n, s), row(B(s * 0.13, h, 0.04, x0 + s * 0.27, y, 0.05, "#dfe6ea"), n, s)]
        if f in (0, floors - 1): q += [B(w * 0.98, 0.05, 0.36, 0, y - 0.09, 0.16, STONE2), B(w * 0.98, 0.03, 0.03, 0, y + 0.26, 0.33, IRON), row(B(0.022, 0.3, 0.02, -w * 0.49, y - 0.04, 0.33, IRON, r=0), max(4, round(w / 0.27)), w * 0.98 / max(3, round(w / 0.27) - 1))]
        elif fine: q += [row(B(s * 0.5, 0.2, 0.05, x0, y - 0.02, 0.1, IRON), n, s)]
        if f == 1 and fine: q += [row(S(s * 0.24, 0.09, 0.09, x0, y + 0.14, 0.14, "#f0627f", n=6), (n + 1) // 2, s * 2)]
    r = 1.45
    q += [B(w - 0.05, r + 0.1, 0.1, 0, top + 0.16, -0.28, ZINC, e=[-20, 0, 0]), B(w - 0.05, r, 1.9, 0, top + 0.1, -1.5, ZINC2), B(w - 0.2, 0.14, 1.7, 0, top + r + 0.1, -1.4, "#a3b1c4")]
    q += [row(B(s * 0.5, 0.86, 0.5, x0, top + 0.26, -0.18, CREAM), n, s), row(B(s * 0.34, 0.6, 0.04, x0, top + 0.36, 0.08, "#ffd98f", g="pane"), n, s), row(F("half", s * 0.62, 0.44, 0.56, x0, top + 1.1, -0.16, ZINC2, n=3), n, s)]
    for c in ((-w * 0.36, w * 0.36) if w > 4 else (w * 0.3,)): q += [B(0.7, 0.95, 0.45, c, top + r + 0.1, -1.3, "#e9c9a4"), row(C(0.07, 0.24, c - 0.21, top + r + 1.05, -1.3, TERRA, n=6), 3, 0.21)]
    return q


def tree(h=4.2, r=1.3, seed=0, n=7, g="sway", pit=True):
    """A plane tree: a pale trunk and a loose round crown."""
    a = random.Random(seed); u = a.uniform; q = [C(0.15, h * 0.52, 0, 0, 0, "#b79a7e", top=0.1, n=6), T(0.055, [[0, h * 0.4, 0], [r * 0.4, h * 0.62, 0.1]], "#b79a7e", n=1), T(0.055, [[0, h * 0.42, 0], [-r * 0.4, h * 0.6, -0.1]], "#b79a7e", n=1)]
    if pit: q += [C(0.45, 0.03, 0, 0, 0, "#8a7a6a", n=12)]
    for i, (x, y, z, k) in enumerate(((0, 0.62, 0, 0.82), (-0.62, 0.5, 0.1, 0.6), (0.62, 0.53, 0.05, 0.62), (0.1, 0.46, 0.45, 0.55), (-0.25, 0.8, 0.15, 0.55), (0.36, 0.78, -0.1, 0.5))):
        q.append(S(r * k * u(0.94, 1.06), r * k * 0.82, r * k * 0.8, x * r, h * y - r * k * 0.3, z * r, "tree2" if i in (2, 3, 4) else "tree", n=n, g=g))
    return q


def lamp(h=3.1, halo=True):
    """A Paris street lamp: fluted dark green, one lantern with a crown."""
    q = [C(0.17, 0.34, 0, 0, 0, GREEN, top=0.1, n=8), C(0.055, h, 0, 0.2, 0, GREEN, top=0.038, n=7), S(0.085, 0.05, 0.085, 0, 0.62, 0, GOLD, n=7), S(0.07, 0.05, 0.07, 0, h * 0.72, 0, GOLD, n=7), B(0.5, 0.03, 0.03, 0, h * 0.8, 0, GREEN), C(0.09, 0.3, 0, h + 0.16, 0, "#ffeab4", top=0.16, n=6, g="glow"), C(0.19, 0.05, 0, h + 0.45, 0, GREEN, n=6), K(0.16, 0.16, 0, h + 0.5, 0, GREEN, n=6), S(0.035, 0.05, 0.035, 0, h + 0.63, 0, GOLD, n=6)]
    return q + ([H(0.85, 0, h + 0.3, 0.12, "#ffb95e", n=12)] if halo else [])


def bench(c=GREEN):
    return [row(B(1.6, 0.035, 0.1, 0, 0.44, -0.12 + 0, c), 3, 0, 0, 0.13), row(B(1.6, 0.1, 0.035, 0, 0.6, -0.24, c, e=[-12, 0, 0]), 2, 0, 0.16, -0.03)] + [m for s in (-1, 1) for m in (B(0.06, 0.46, 0.4, s * 0.68, 0, 0, IRON), B(0.05, 0.48, 0.05, s * 0.68, 0.42, -0.25, IRON, e=[-12, 0, 0]))]


def box_tree(h=1.5, c="leaf"):
    """An orange tree in a white wooden box."""
    return [B(0.5, 0.46, 0.5, 0, 0.05, 0, CREAM), B(0.54, 0.05, 0.54, 0, 0.5, 0, GREEN), row(B(0.05, 0.46, 0.02, -0.22, 0.05, 0.25, GREEN), 2, 0.44), row(S(0.04, 0.04, 0.04, -0.22, 0.54, 0.25, GOLD, n=6), 2, 0.44), C(0.05, h * 0.5, 0, 0.5, 0, "#a5795a", n=6), S(0.44, 0.42, 0.44, 0, 0.42 + h * 0.42, 0, c, n=10)] + [S(0.05, 0.05, 0.05, math.sin(a) * 0.38, 0.62 + h * 0.42 + b, math.cos(a) * 0.38, "#ffa63d", n=6) for a, b in ((0.4, 0.05), (-0.7, 0.22), (1.3, 0.3), (-0.1, 0.38), (-1.4, 0.02))]


def urn(c=CREAM, f=("#f0627f", "#ffb3c6")):
    """A stone vase on a foot, full of flowers."""
    return [B(0.5, 0.5, 0.5, 0, 0, 0, c), B(0.6, 0.08, 0.6, 0, 0.5, 0, STONE2), L([[0.1, 0.58], [0.1, 0.66], [0.26, 0.86], [0.3, 1.08], [0.35, 1.12]], c, 10)] + [S(0.15, 0.12, 0.14, math.sin(a) * 0.2, 1.06, math.cos(a) * 0.2, f[i % 2], n=6) for i, a in enumerate((0, 1.25, 2.5, 3.8, 5.0))] + [S(0.2, 0.16, 0.2, 0, 1.16, 0, "leaf", n=7)]


def balustrade(w, step=0.3):
    """A stone railing with round posts."""
    n = max(2, round(w / step)); return [B(w, 0.14, 0.3, 0, 0, 0, STONE2), B(w, 0.11, 0.34, 0, 0.66, 0, CREAM), row(L([[0.05, 0.14], [0.085, 0.28], [0.045, 0.48], [0.07, 0.66]], STONE, 5, p=(-w / 2 + w / n / 2, 0, 0)), n, w / n)]


def pillar(h=0.95, ball=True): return [B(0.46, h, 0.46, 0, 0, 0, STONE), B(0.54, 0.09, 0.54, 0, h, 0, CREAM)] + ([S(0.2, 0.2, 0.2, 0, h + 0.09, 0, CREAM, n=10)] if ball else [])


def finish(path, place, icons=()):
    townkit.BASIC = townkit.BASIC + tuple({t["icon"] for t in place["taps"] if "icon" in t})
    f = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../src/data/places", path); save(f, place)
    import gzip; print(path, len(gzip.compress(open(f, "rb").read())), "bytes packed", sum(len(q.get("parts", [])) for q in place["props"]), "parts", len(place["taps"]), "taps")
