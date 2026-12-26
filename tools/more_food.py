"""The two food stores: the grocery Downtown and the food market on Garden Lane.
Run: python3 tools/more_food.py  (writes src/data/places/grocery.json and market.json)
What stands on the shelves is put there by src/world/shopping.ts, from src/game/market.ts: only the shelves are drawn here. Their heights must agree (LEVELS there, `levels` here)."""
import math, os, random, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from townkit import *
import townkit
townkit.BASIC += ("m-grocery", "m-market", "gs-greens", "gs-bread", "gs-milk", "gs-fish", "gs-choc", "gs-pasta", "gs-world", "gs-carrot", "gs-fruit", "gs-spice", "gs-till", "gs-scale", "gs-taste", "gs-orange", "gs-pop", "gs-stock", "gs-cart", "gs-cheese", "gs-noodles", "gs-lantern", "gs-pan", "gs-basket", "k-sparkle", "t-lane", "music", "t-bouquet")

FOLDER = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "src", "data", "places")
NIGHT, GOLD, WHITE, CREAM = "#2f3a78", "gold", "#fffaf3", "#fff3dd"
WOOD, WOODD, WOODL = "#c98f5c", "#a06a40", "#e6bd88"


def room():
    props, taps = [], []
    def add(parts, at=(0, 0), **k):
        k.setdefault("shadow", "block" in k and k["block"] is not False); k.setdefault("block", False)
        props.append(prop(parts, at=at, **k))
    return props, taps, add


def way(x, z, act, label, c, trim, w=1.1, icon="street"):
    return ([B(w + 0.26, 2.36, 0.1, x, 0, z, trim), B(w, 2.2, 0.12, x, 0, z + 0.03, c), B(w * 0.68, 1.15, 0.04, x, 0.84, z + 0.09, "#ffe2a0", g="pane"), B(0.045, 1.15, 0.05, x, 0.84, z + 0.1, c), B(w * 0.8, 0.06, 0.05, x, 0.8, z + 0.1, GOLD), B(w * 0.64, 0.42, 0.03, x, 0.22, z + 0.1, trim), S(0.045, 0.045, 0.045, x - w * 0.4, 1.0, z + 0.14, GOLD, n=8), B(w, 0.014, 0.66, x, 0, z + 0.55, c), B(w - 0.14, 0.018, 0.52, x, 0, z + 0.55, trim)],
            {"id": "out", "label": label, "icon": icon, "at": [x, 0, z + 0.1], "box": [w + 0.1, 2.3, 0.4], "stand": [x, z + 0.75], "act": act})


def disc(x, y, z, r, c, c2=CREAM): return [L([[r, 0], [r, 0.05], [0, 0.05]], c, 22, [x, y, z], e=[90, 0, 0]), L([[r * 0.86, 0.045], [r * 0.86, 0.056], [0, 0.056]], c2, 20, [x, y, z], e=[90, 0, 0])]
def levels(n): return [0.62 + k * 1.74 / n for k in range(n)]


def wall(x, z, w, n, c, c2, frame, board=WHITE, top="flat"):
    """Shelves against the wall: a cupboard below, n boards, a colored head. z is the wall."""
    f = z + 0.62
    p = [B(w, 0.58, 0.6, x, 0, z + 0.3, c, r=0.02), B(w - 0.1, 0.08, 0.05, x, 0, f - 0.01, "#5b4a52")] + [B(w / 3 - 0.09, 0.36, 0.03, x + (i - 1) * w / 3, 0.14, f - 0.015, c2, r=0.012) for i in range(3)] + [C(0.018, 0.02, x + (i - 1) * w / 3, 0.42, f + 0.01, GOLD, n=7, e=[90, 0, 0]) for i in range(3)]
    p += [B(w - 0.06, 1.86, 0.05, x, 0.58, z + 0.04, c2)] + [B(0.07, 1.86, 0.56, x + s * (w / 2 - 0.035), 0.58, z + 0.3, frame) for s in (-1, 1)]
    for y in levels(n): p += [B(w - 0.12, 0.035, 0.54, x, y - 0.035, z + 0.31, board), B(w - 0.12, 0.075, 0.02, x, y - 0.055, f - 0.03, c)]
    p += [B(w + 0.04, 0.3, 0.66, x, 2.42, z + 0.32, c, r=0.02), B(w + 0.1, 0.05, 0.72, x, 2.7, z + 0.34, frame, r=0.01), B(w - 0.2, 0.03, 0.04, x, 2.4, f - 0.06, "warm", g="glow")]
    if top == "awning":
        m = max(5, round(w / 0.26) | 1); s = w * 1.03 / m
        for i in range(m):
            cx = x - w * 0.515 + (i + 0.5) * s; q = c if i % 2 == 0 else CREAM
            p += [B(s * 1.01, 0.04, 0.5, cx, 2.55, f + 0.16, q, r=0, e=[24, 0, 0]), S(s * 0.5, 0.07, 0.015, cx, 2.36, f + 0.4, q, n=8)]
    return p


def stand(w, c, c2, line, n=3, k=1.0):
    """Three steps of crates seen from the front, middle at 0,0. The goods lie on them."""
    p = [B(w, 0.3, 1.12, 0, 0.1, 0, c, r=0.02)] + [C(0.1, 0.06, sx * (w / 2 - 0.25), 0.02 + 0.05, 0.5, "#5b4a52", n=12, e=[90, 0, 0]) for sx in (-1, 1)]
    for j, (y, z) in enumerate(((0.56, 0.36), (0.82, 0), (1.08, -0.36))):
        p += [B(w - 0.02, y - 0.13, 0.36, 0, 0.12, z, c2 if j else c), B(w - 0.06, 0.02, 0.33, 0, y - 0.02, z, line), B(w, 0.13, 0.03, 0, y - 0.09, z + 0.18, WOODL, r=0.008), B(w, 0.012, 0.034, 0, y - 0.03, z + 0.18, WOOD)]
        p += [B(0.03, 0.11, 0.36, -w / 2 + 0.015 + i * (w - 0.03) / n, y - 0.05, z, WOODL) for i in range(n + 1)]
    p += [B(w + 0.02, 0.2, 0.03, 0, 1.04, -0.55, WOODL)]
    return p


def lamp(x, z, h, y, c, k=1.0):
    return [C(0.008, h - y - 0.2 * k, x, y + 0.2 * k, z, "#5b4a52", n=4), D(0.24 * k, 0.2 * k, 0.24 * k, x, y, z, c, n=16), C(0.05 * k, 0.05, x, y + 0.17 * k, z, GOLD, n=9), S(0.09 * k, 0.085 * k, 0.09 * k, x, y - 0.1 * k, z, "warm", n=9, g="glow"), H(0.62 * k, x, y - 0.05, z + 0.12, "#ffcf8a", n=12)]


# ---------------------------------------------------------------- the grocery
def grocery():
    props, taps, add = room()
    W, D_, H_ = 20.0, 8.8, 4.15; Z = -D_ / 2; IZ = 0.0
    def shelf(id, label, x, z, w, h, d, st, icon):
        taps.append({"id": id, "label": label, "icon": icon, "at": [x, 0, z], "box": [w, h, d], "stand": st, "face": 180, "act": "shelf"})
    # the wall above: a row of high windows, a painted band, boards below
    add([B(W, 0.07, 0.07, 0, 2.86, Z + 0.03, "#3f7f5f"), B(W, 0.05, 0.12, 0, 4.0, Z + 0.05, "#3f7f5f"), B(W, 0.2, 0.05, 0, 2.93, Z + 0.02, "#a9cfae")])
    add([q for i in range(9) for x in (-8.9 + i * 2.225,) for q in (B(1.7, 0.72, 0.06, x, 3.24, Z + 0.03, "#3f7f5f", r=0.01), B(1.58, 0.6, 0.05, x, 3.3, Z + 0.06, NIGHT, g="pane"), B(0.035, 0.6, 0.04, x, 3.3, Z + 0.09, "#3f7f5f", rep=[2, 0.52, 0, 0], ) , B(1.6, 0.05, 0.14, x, 3.22, Z + 0.09, WHITE))])
    # way out, with a striped roof of its own
    d, t = way(-9.05, Z, "go:street.grocery", "Go outside", "#e2604a", WHITE); add(d); taps.append(t)
    add([B(0.24, 0.04, 0.42, -9.72 + (i + 0.5) * 0.19, 2.56, Z + 0.24, ("#e2604a", CREAM)[i % 2], r=0, e=[22, 0, 0]) for i in range(7)])
    # flowers on three steps
    fx = -7.42; BL = ("#ff8fae", "#ffffff", "#ffd15f", "#c79bf2", "#ff7f5c", "#ff5a7f")
    fl = [B(1.5, h, 0.3, fx, 0, Z + 0.22 + i * 0.3, WOOD) for i, h in enumerate((0.9, 0.6, 0.3))] + [B(1.54, 0.04, 0.33, fx, h, Z + 0.22 + i * 0.3, WOODL) for i, h in enumerate((0.9, 0.6, 0.3))]
    for j, (y, z) in enumerate(((0.94, Z + 0.22), (0.64, Z + 0.52), (0.34, Z + 0.82))):
        for i in range(4):
            x = fx - 0.54 + i * 0.36; c = BL[(i + j * 2) % 6]
            fl += [C(0.09, 0.2, x, y, z, ("#cfe6ee", "#9fd3c0", "#ffd98a")[(i + j) % 3], top=0.12, n=9), S(0.17, 0.1, 0.13, x, y + 0.14, z, "leaf", n=7)] + [S(0.062, 0.058, 0.06, x + dx, y + 0.24 + dy, z + dz, c, n=7) for dx, dy, dz in ((-0.1, 0, 0.04), (0.09, 0.01, 0.05), (0, 0.06, 0.05), (0.02, 0.02, 0.1))] + [S(0.022, 0.022, 0.022, x, y + 0.345, z + 0.1, "#ffd15f", n=5)]
    add(fl); add([B(0.1, 0.02, 0.1, 0, 0, 0, WOOD)], at=(fx, Z + 0.5), block=[1.5, 0.95], shadow=False)
    taps.append({"id": "flowers", "label": "Pick flowers", "icon": "t-bouquet", "at": [fx, 0, Z + 0.5], "box": [1.5, 1.5, 0.95], "stand": [fx, Z + 1.55], "face": 180, "act": "flowers"})
    def against(x, w, d=0.62): add([B(0.1, 0.02, 0.1, 0, 0, 0, WOOD)], at=(x, Z + d / 2), block=[w, d], shadow=False)
    zs = Z + 1.45; zc = Z + 0.31
    # greens under a pipe that mists
    x, w = -5.4, 2.2
    add(wall(x, Z, w, 3, "#3f9d63", "#2f7d4f", "#24583b", "#dff0d8", "awning") + [part("cyl", [0.02, w - 0.2], [x, 2.27 - (w - 0.2) / 2, Z + 0.5], "metal", n=7, e=[0, 0, 90])] + [C(0.016, 0.05, x - 0.8 + i * 0.4, 2.22, Z + 0.5, GOLD, n=6) for i in range(5)] + [B(w - 0.14, 0.05, 0.02, x, y, Z + 0.075, "#58b57c", rep=[1, 0, 0, 0]) for y in (0.9, 1.45, 2.05)]); against(x, w)
    shelf("greens", "Greens and herbs", x, zc, w, 2.4, 0.6, [x, zs], "gs-greens")
    # the bakery: baskets on wood, a brick arch with a fire, a drawer of warm rolls
    x, w = -3.05, 2.1
    bk = wall(x, Z, w, 2, "#c67f3c", "#8a5230", "#6e3f24", WOODL)
    bk += [q for y in levels(2) for s in (-1, 1) for q in (B(0.84, 0.1, 0.44, x + s * 0.47, y, Z + 0.33, "#d9a563", r=0.03, f="cane"), B(0.76, 0.02, 0.36, x + s * 0.47, y + 0.09, Z + 0.33, CREAM))]
    bk += [F("half", 1.5, 1.1, 0.4, x, 2.75, Z + 0.2, "#d98a6a", n=10), F("half", 1.0, 0.72, 0.42, x, 2.75, Z + 0.21, "#5b2f22", n=9), F("half", 0.8, 0.5, 0.42, x, 2.75, Z + 0.24, "#ff9d3c", n=8, g="glow"), H(0.7, x, 2.9, Z + 0.5, "#ff8f3c")]
    add([q for q in bk if not (q["s"] == "box" and q.get("p", [0, 0, 0])[1] == 0.14)]); against(x, w)
    add([B(1.7, 0.4, 0.05, 0, 0.12, 0.0, "#b56f30", r=0.015), B(1.5, 0.05, 0.05, 0, 0.36, 0.03, GOLD, r=0.012), B(1.6, 0.3, 0.4, 0, 0.12, -0.21, "#8a5230")] + [S(0.095, 0.06, 0.08, -0.6 + i * 0.24, 0.4, -0.12 - 0.16 * (i % 2), "#d9964e", n=9) for i in range(6)], at=(x, 0, Z + 0.63), id="drawer")
    shelf("bakery", "Bakery", x, zc, w, 2.4, 0.6, [x, zs], "gs-bread")
    taps.append({"id": "drawer", "label": "Warm rolls", "at": [x, 0.05, Z + 0.72], "box": [1.8, 0.5, 0.2], "stand": [x + 0.75, zs], "face": 180, "act": "drawer"})
    # dairy: a lit fridge with three glass doors
    x, w = -0.62, 2.4
    add(wall(x, Z, w, 3, "#4f9fe0", "#e9f7ff", "#2f6fae", "#f4fbff") + [B(w - 0.2, 1.8, 0.02, x, 0.6, Z + 0.075, "#e3f6ff", g="glow"), B(w - 0.2, 0.03, 0.05, x, 2.37, Z + 0.5, "#ffffff", g="glow"), B(0.5, 0.18, 0.03, x + 0.75, 2.48, Z + 0.66, "#e9f7ff")] + [F("star", 0.14, 0.14, 0.02, x + 0.62 + i * 0.13, 2.57, Z + 0.68, "#4f9fe0", n=1) for i in range(3)] + [H(1.3, x, 1.5, Z + 0.95, "#a9dcff", b=1.0)]); against(x, w)
    for i, q in enumerate((1, -1)):
        add([B(0.045, 1.8, 0.04, q * 0.02, 0, 0, "#2f6fae"), B(0.045, 1.8, 0.04, q * 1.11, 0, 0, "#2f6fae"), B(1.13, 0.05, 0.04, q * 0.565, 0, 0, "#2f6fae"), B(1.13, 0.05, 0.04, q * 0.565, 1.76, 0, "#2f6fae"), C(0.016, 0.5, q * 1.03, 0.65, 0.05, "metal", n=7), B(1.06, 1.7, 0.012, q * 0.565, 0.05, 0, "#dff4ff", r=0, g="glass")], at=(x - q * 1.14, 0.6, Z + 0.67), id=f"door{i}")
    shelf("dairy", "Milk and cheese", x, zc, w, 2.4, 0.6, [x, zs], "gs-milk")
    # fish and meat: a counter of ice, a wall of tiles, someone behind it
    x, w = 2.25, 2.6; cz = Z + 1.38
    add([B(w, 2.75, 0.06, x, 0, Z + 0.04, "#bfe6e2", f="tile"), B(w + 0.06, 0.08, 0.1, x, 2.75, Z + 0.05, "#1f7f80"), B(w, 0.05, 0.3, x, 1.5, Z + 0.2, WHITE, f="marble"), part("cyl", [0.018, w - 0.2], [x, 2.45 - (w - 0.2) / 2, Z + 0.2], GOLD, n=7, e=[0, 0, 90])]
        + [q for i, sx in enumerate((-1.0, -0.86, -0.72)) for q in (T(0.045, [[x + sx, 2.42, Z + 0.22], [x + sx - 0.05, 2.2, Z + 0.22], [x + sx, 1.96 - 0.08 * (i % 2), Z + 0.22], [x + sx + 0.05, 2.2, Z + 0.22]], ("#b5523f", "#a8432f", "#c46a4c")[i], closed=True, n=4),)]
        + move([S(0.42, 0.17, 0.03, 0, 0, 0, "#ff9a7f", n=14), F("half", 0.3, 0.3, 0.03, -0.05, 0.28, 0.0, "#ff7f66", n=5), F("tri", 0.34, 0.34, 0.03, -0.5, 0.17, 0, "#ff7f66", n=1, e=[0, 0, -90]), S(0.045, 0.045, 0.02, 0.24, 0.17, 0.03, WHITE, n=9), S(0.022, 0.022, 0.02, 0.25, 0.19, 0.045, "#3b2350", n=7), S(0.1, 0.012, 0.02, 0.36, 0.115, 0.03, "#c94f45", n=6)], x + 0.35, 1.84, Z + 0.12) + [C(0.07, 0.16, x + 0.7 + i * 0.17, 1.55, Z + 0.2, c, n=10) for i, c in enumerate(("#ffd15f", "#9fd3c0", "#ff9a7f"))]
        + [B(0.05, 0.26, 0.012, x - 0.35 + i * 0.16, 1.9, Z + 0.09, "#dfe6ea", r=0.004) for i in range(3)] + [B(0.04, 0.14, 0.03, x - 0.35 + i * 0.16, 2.13, Z + 0.09, WOODD) for i in range(3)])
    ct = [B(w, 0.76, 0.86, 0, 0, 0, "#1f9c9c", r=0.02), B(w - 0.1, 0.1, 0.03, 0, 0, 0.43, "#14595c")] + [S(0.15, 0.08, 0.02, -w / 2 + 0.2 + i * (w - 0.4) / 7, 0.3 + 0.16 * (i % 2), 0.435, "#8fdcd2", n=9) for i in range(8)]
    ct += [B(w + 0.06, 0.06, 0.94, 0, 0.75, 0, WHITE, r=0.015, f="marble"), B(w - 0.1, 0.1, 0.36, 0, 0.8, 0.2, "#e4f7fd", r=0.03), B(w - 0.1, 0.24, 0.36, 0, 0.8, -0.16, "#d3f0fa", r=0.03)]
    rr = random.Random(4)
    ct += [B(0.07, 0.05, 0.06, rr.uniform(-w / 2 + 0.12, w / 2 - 0.12), y, z, ("#ffffff", "#c9ecf8")[i % 2], r=0, e=[rr.uniform(-20, 20), rr.uniform(0, 80), 0]) for i in range(34) for y, z in ((0.88, 0.05 + rr.uniform(0, 0.3)) if i % 2 else (1.02, -0.3 + rr.uniform(0, 0.28)),)]
    ct += [B(w, 0.2, 0.015, 0, 0.8, 0.44, "#dff4ff", r=0, g="glass"), B(w, 0.02, 0.03, 0, 1.0, 0.44, "metal")] + [S(0.07, 0.05, 0.03, -w / 2 + 0.16 + i * (w - 0.32) / 6, 0.85, 0.36, ("#4fae5f", "#ffd93f")[i % 2], n=6) for i in range(7)]
    add(ct, at=(x, cz), block=[w, 0.95])
    shelf("fish", "Fish and meat", x, cz, w, 1.3, 0.9, [x, cz + 1.0], "gs-fish")
    # baking and sweet things, pasta and rice, and the shelf from around the world
    x, w = 4.72, 2.0
    add(wall(x, Z, w, 3, "#e8649a", "#fbd3e2", "#b83f72", "#fff4f8") + [F("half", w * 0.8, 0.7, 0.1, x, 2.75, Z + 0.3, "#e8649a", n=12), F("half", w * 0.68, 0.56, 0.1, x, 2.75, Z + 0.32, "#fbd3e2", n=12)]); against(x, w)
    shelf("sweet", "Baking", x, zc, w, 2.4, 0.6, [x, zs], "gs-choc")
    x, w = 6.84, 2.1
    add(wall(x, Z, w, 4, "#e8a62a", "#fbe7b8", "#a86a1c", WOODL) + [q for i in range(5) for X in (x - 0.8 + i * 0.4,) for q in (C(0.13, 0.36, X, 2.75, Z + 0.32, "#fff6e0", n=12), C(0.115, 0.22, X, 2.77, Z + 0.34, ("#c8743c", "#f0d9a4", "#7a4a2a", "#e8c06a", "#b5523f")[i], n=12), C(0.14, 0.05, X, 3.1, Z + 0.32, "#a86a1c", n=12))]); against(x, w)
    shelf("dry", "Pasta and rice", x, zc, w, 2.4, 0.6, [x, zs], "gs-pasta")
    x, w = 8.93, 2.0
    add(wall(x, Z, w, 4, "#d9503f", "#ffe0c4", "#8f2f2a", "#fff0dc", "awning") + [q for i, c in enumerate(("#ffd15f", "#ff7f5c", "#7fc9b8")) for X in (x - 0.62 + i * 0.62,) for q in (S(0.15, 0.13, 0.15, X, 2.8 + 0.06 * (i % 2), Z + 0.75, c, n=11, g="glow"), C(0.06, 0.03, X, 3.05 + 0.06 * (i % 2), Z + 0.75, "#8f2f2a", n=8), C(0.05, 0.03, X, 2.78 + 0.06 * (i % 2), Z + 0.75, "#8f2f2a", n=8), C(0.006, 1.05, X, 3.08, Z + 0.75, "#8f2f2a", n=4))]); against(x, w)
    shelf("world", "Around the world", x, zc, w, 2.4, 0.6, [x, zs], "gs-world")
    # signs: a round board over each; the picture on it is the real thing, four times as big (shopping.ts)
    add([q for x, c in ((-5.4, "#3f9d63"), (-3.05, "#c67f3c"), (-0.62, "#4f9fe0"), (2.25, "#1f9c9c"), (4.72, "#e8649a"), (6.84, "#e8a62a"), (8.93, "#d9503f")) for q in disc(x - 0.66, 2.96, Z + 0.98, 0.35, c) + [C(0.007, 0.9, x - 0.66 + s * 0.2, 3.3, Z + 0.98, "#5b4a52", n=4) for s in (-1, 1)]])
    # in the middle: vegetables, fruit, spices. Low, so the wall behind stays in sight.
    for id, label, x, w, c, c2, line, n, icon in (("veg", "Vegetables", -3.3, 2.1, "#6f9f38", "#8fbf52", "#d9efb4", 4, "gs-carrot"), ("fruit", "Fruit", -0.7, 2.1, "#e8694a", "#ff9a7a", "#ffe3cf", 4, "gs-fruit"), ("spice", "Spices", 7.35, 1.7, "#6f45ac", "#9a72d0", "#efe4ff", 3, "gs-spice")):
        q = stand(w, c, c2, line, n) + [C(0.018, 1.1, s * (w / 2 - 0.08), 1.1, -0.55, WOODD, n=7) for s in (-1, 1)]
        q += [T(0.012, sag(-w / 2 + 0.08, 2.18, -0.55, w / 2 - 0.08, 2.18, -0.55, 0.14, 8), WOODD, n=2)] + [F("tri", 0.17, 0.2, 0.012, u[0], u[1] - 0.1, -0.54, (c, CREAM, c2)[i % 3], n=1) for i, u in enumerate(sag(-w / 2 + 0.08, 2.18, -0.55, w / 2 - 0.08, 2.18, -0.55, 0.14, 8)[1:-1])]
        add(q, at=(x, IZ), block=[w, 1.14]); shelf(id, label, x, IZ, w, 1.35, 1.1, [x, IZ + 1.05], icon)
    # the till: a belt, a scanner, a purse of coins, bags
    x = -6.35; w = 2.7
    q = [B(w, 0.84, 0.72, 0, 0, 0, "#3f8f6a", r=0.02), B(w - 0.12, 0.1, 0.03, 0, 0, 0.36, "#24583b"), B(w + 0.06, 0.05, 0.8, 0, 0.84, 0, WOODL, r=0.012)] + [B(0.36, 0.42, 0.03, -w / 2 + 0.26 + i * 0.436, 0.24, 0.36, CREAM, r=0.012) for i in range(6)]
    q += [y for i in range(6) for y in (S(0.075, 0.075, 0.02, -w / 2 + 0.26 + i * 0.436, 0.37, 0.38, ("#ff7f5c", "#ffd15f", "#e2604a")[i % 3], n=10), F("leaf", 0.07, 0.11, 0.015, -w / 2 + 0.3 + i * 0.436, 0.56, 0.39, "#4fae5f", n=3, e=[0, 0, -30]))]
    q += [B(1.56, 0.02, 0.44, 0.52, 0.89, 0.06, "#4a4356"), B(0.3, 0.03, 0.44, -0.46, 0.89, 0.06, "#dfe6ea"), B(0.2, 0.01, 0.3, -0.46, 0.92, 0.06, "#ff6a5a", g="glow"), B(1.56, 0.05, 0.03, 0.52, 0.89, 0.3, "metal")]
    q += move([B(0.34, 0.12, 0.28, 0, 0, 0, "#ffd15f", r=0.02), B(0.34, 0.24, 0.06, 0, 0.12, -0.06, "#ffd15f", r=0.02, e=[-12, 0, 0]), B(0.26, 0.14, 0.02, 0, 0.17, -0.02, "#24583b", e=[-12, 0, 0])] + [B(0.035, 0.018, 0.035, -0.09 + i * 0.06, 0.12, 0.05 + j * 0.05, WHITE) for i in range(4) for j in range(2)], -0.46, 0.89, -0.25)
    q += [C(0.02, 1.5, -w / 2 + 0.05, 0.84, -0.3, "#24583b", n=7)] + move(disc(0, 0, 0, 0.24, "#3f8f6a"), -w / 2 + 0.05, 2.42, -0.28)
    q += [C(0.1, 0.02, -w / 2 + 0.05, 2.41, -0.215, GOLD, n=16, e=[90, 0, 0]), C(0.075, 0.03, -w / 2 + 0.05, 2.405, -0.21, "#ffe08a", n=16, e=[90, 0, 0])]
    add(q, at=(x, IZ - 0.1), block=[w + 0.1, 0.84])
    taps.append({"id": "till", "label": "Pay", "icon": "gs-till", "at": [x, 0, IZ - 0.1], "box": [w, 1.3, 0.75], "stand": [x - 1.0, IZ + 0.85], "face": 180, "act": "till"})
    # a scale, tastings, oranges, a chest of ices
    add([C(0.2, 0.05, 0, 0, 0, "#c0503c", n=16), C(0.05, 0.86, 0, 0.04, 0, "#e2604a", n=10), C(0.22, 0.05, 0, 1.22, -0.03, "#e2604a", n=20, e=[90, 0, 0]), C(0.19, 0.06, 0, 1.215, -0.02, WHITE, n=20, e=[90, 0, 0]), B(0.34, 0.03, 0.05, 0, 0.9, 0, "#c0503c")] + [B(0.012, 0.04, 0.01, math.sin(a) * 0.155, 1.225 + math.cos(a) * 0.155, 0.035, "#5b4a52", e=[0, 0, -math.degrees(a)]) for i in range(8) for a in (i * math.pi / 4,)], at=(0.86, IZ), block=[0.42, 0.42])
    add([C(0.2, 0.025, 0, 0, 0, GOLD, top=0.23, n=20)], at=(0.86, 0.93, IZ + 0.1), id="pan"); add([B(0.014, 0.15, 0.012, 0, -0.02, 0, "#e2604a", r=0.004), S(0.02, 0.02, 0.012, 0, -0.02, 0.004, "#5b4a52", n=8)], at=(0.86, 1.24, IZ + 0.03), id="hand")
    taps.append({"id": "scale", "label": "Weigh something", "icon": "gs-scale", "at": [0.86, 0, IZ], "box": [0.5, 1.45, 0.5], "stand": [1.3, IZ + 0.75], "face": 180, "act": "scale"})
    add([C(0.44, 0.7, 0, 0, 0, "#fff3dd", top=0.4, n=20), C(0.47, 0.1, 0, 0.66, 0, "#ff9a7a", n=20), C(0.44, 0.03, 0, 0.75, 0, WHITE, n=20)] + [S(0.055, 0.05, 0.02, math.sin(a) * 0.46, 0.63, math.cos(a) * 0.46, "#ff9a7a", n=7) for i in range(16) for a in (i * math.pi / 8,)]
        + [C(0.19, 0.02, 0.0, 0.78, 0.03, WOOD, n=18)] + [q for i in range(7) for a in (i * 0.9,) for q in (B(0.05, 0.04, 0.05, math.sin(a) * 0.12, 0.8, 0.03 + math.cos(a) * 0.12, ("#ffd15f", "#fff0b8", "#e8a05a")[i % 3], r=0.01), C(0.004, 0.09, math.sin(a) * 0.12, 0.83, 0.03 + math.cos(a) * 0.12, WOODD, n=4), S(0.012, 0.012, 0.012, math.sin(a) * 0.12, 0.915, 0.03 + math.cos(a) * 0.12, ("#e2604a", "#4fae5f")[i % 2], n=5))], at=(1.95, IZ), block=[0.9, 0.9])
    taps.append({"id": "taste", "label": "Taste", "icon": "gs-taste", "at": [1.95, 0, IZ], "box": [0.95, 1.05, 0.95], "stand": [1.35, IZ + 0.9], "face": 180, "act": "taste"})
    add([C(0.6, 0.34, 0, 0, 0, WOOD, top=0.64, n=20), C(0.66, 0.05, 0, 0.32, 0, WOODD, n=20), C(0.6, 0.03, 0, 0.36, 0, "#d9efb4", n=18), C(0.62, 0.04, 0, 0.1, 0, WOODD, n=20)], at=(3.4, IZ), block=[1.3, 1.3])
    taps.append({"id": "oranges", "label": "Orange tower", "icon": "gs-orange", "at": [3.4, 0, IZ], "box": [1.2, 1.35, 1.2], "stand": [2.62, IZ + 1.05], "face": 180, "act": "oranges"})
    add([B(1.5, 0.76, 0.8, 0, 0.05, 0, "#8fd6e8", r=0.05), B(1.52, 0.1, 0.82, 0, 0, 0, "#4f9fb8"), B(1.52, 0.12, 0.82, 0, 0.72, 0, WHITE, r=0.03), B(1.36, 0.02, 0.64, 0, 0.84, 0, "#3f7f98")] + move([K(0.12, 0.3, 0, 0.0, 0, "#e8b46a", n=10, e=[180, 0, 0]), S(0.13, 0.12, 0.05, 0, 0.26, 0, "#ff9ec4", n=11), S(0.1, 0.09, 0.05, 0.01, 0.42, 0, CREAM, n=10)], -0.4, 0.12, 0.41) + [F("star", 0.13, 0.13, 0.02, 0.1 + i * 0.26, 0.42 - 0.12 * (i % 2), 0.41, WHITE, n=1) for i in range(3)]
        + [B(0.1, 0.05, 0.05, -0.55 + (i % 6) * 0.22, 0.85, -0.2 + 0.2 * (i // 6), ("#ff9ec4", "#ffd15f", "#9fe0c0", "#c79bf2")[i % 4], r=0.02) for i in range(18)], at=(5.15, IZ), block=[1.55, 0.86])
    add([B(1.4, 0.03, 0.7, 0, 0, 0.35, "#4f9fb8", r=0.01), B(1.28, 0.034, 0.58, 0, -0.002, 0.35, "#dff4ff", r=0, g="glass"), C(0.018, 0.3, 0, -0.12, 0.72, "metal", n=6, e=[0, 0, 90])], at=(5.15, 0.88, IZ - 0.35), id="lid")
    taps.append({"id": "ices", "label": "Ice pop", "icon": "gs-pop", "at": [5.15, 0, IZ], "box": [1.5, 1.0, 0.85], "stand": [4.5, IZ + 0.95], "face": 180, "act": "ices"})
    # the stock job: a trolley and four boxes
    add([B(0.95, 0.05, 0.6, 0, 0.16, 0, "#5a7fb8", r=0.01), T(0.02, [[0.46, 0.18, -0.26], [0.5, 0.95, -0.26], [0.5, 0.95, 0.26], [0.46, 0.18, 0.26]], "metal", n=3)] + [C(0.07, 0.05, sx * 0.38, 0.045, sz * 0.24, "#4a4356", n=10, e=[90, 0, 0]) for sx in (-1, 1) for sz in (-1, 1)] + [B(0.42, 0.28, 0.5, -0.22, 0.21, 0, "#d9b07a", r=0.01), B(0.4, 0.26, 0.46, 0.22, 0.21, 0, "#c99a62", r=0.01), B(0.4, 0.24, 0.44, -0.02, 0.48, 0, "#e0bb88", r=0.01, e=[0, 8, 0]), B(0.07, 0.285, 0.505, -0.22, 0.21, 0, "#f3e2c0"), B(0.07, 0.245, 0.445, -0.02, 0.48, 0, "#f3e2c0", e=[0, 8, 0]), F("leaf", 0.12, 0.16, 0.012, -0.12, 0.62, 0.23, "#4fae5f", n=3, e=[0, 8, 20])], at=(9.15, IZ + 0.3), block=[1.1, 0.7], ry=0)
    taps.append({"id": "job", "label": "Help stock", "icon": "gs-stock", "at": [9.15, 0, IZ + 0.3], "box": [1.1, 1.05, 0.7], "stand": [8.95, IZ + 1.2], "face": 180, "act": "job"})
    # where the carts wait
    taps.append({"id": "carts", "label": "Take a cart", "icon": "gs-cart", "at": [-9.3, 0, 1.35], "box": [1.0, 1.1, 1.9], "stand": [-8.35, 1.7], "face": -90, "act": "cart"})
    add([B(0.1, 0.02, 0.1, 0, 0, 0, WOOD)], at=(-9.4, 1.35), block=[0.8, 1.9], shadow=False)
    add([B(0.03, 0.03, 1.9, -8.72, 0.02, 1.35, "#ffd15f"), B(1.2, 0.012, 1.95, -9.33, 0, 1.35, "#ffe9b0")])
    # mats in the color of each aisle, and lamps over the walk
    add([B(ww - 0.3, 0.012, 0.6, x, 0, z, c, r=0.0) for x, z, ww, c in ((-5.4, Z + 1.1, 2.2, "#a9d8b4"), (-3.05, Z + 1.1, 2.1, "#f0cf9f"), (-0.62, Z + 1.1, 2.4, "#bfe0fa"), (2.25, cz + 0.85, 2.6, "#a9e0dc"), (4.72, Z + 1.1, 2.0, "#fbc3d8"), (6.84, Z + 1.1, 2.1, "#fbdc98"), (8.93, Z + 1.1, 2.0, "#ffb8a4"), (-3.3, IZ + 0.95, 2.1, "#cfe6a4"), (-0.7, IZ + 0.95, 2.1, "#ffcfb8"), (7.35, IZ + 0.95, 1.7, "#d9c4f5"))])
    LX = (-8.3, -6.6, -4.2, -1.8, 0.8, 3.5, 5.8, 7.9)
    add([q for i, x in enumerate(LX) for q in lamp(x, 0.3, H_, 3.3, ("#e2604a", "#3f8f6a", "#ffd15f")[i % 3], 1.15)])
    return {"id": "grocery", "name": "Grocery store", "icon": "m-grocery", "kind": "room", "ground": [{"r": [-W / 2, D_ / 2 - 0.02, W / 2, D_ / 2 + 2.4], "c": "#fff7ea", "c2": "#f3d9bd", "pat": "check"}], "area": [-9.85, Z + 0.35, 9.85, 3.35], "room": {"w": W, "d": D_, "h": H_, "wall": "#fff6e6", "wall2": "#fdebd0", "wallPat": "pinstripe", "floor": "#fff7ea", "floor2": "#f3d9bd", "floorPat": "check", "trim": WHITE},
            "view": {"tall": 4.5, "wide": 3.9, "pitch": 15, "y": 1.4}, "arrive": {"start": {"at": [-9.05, Z + 1.35]}}, "props": props, "taps": taps,
            "lamps": [{"at": [x, 2.7, 0.7], "r": 4.7, "col": "#ffe2b8"} for x in (-7.5, -3.6, 0.2, 3.7, 7.1)] + [{"at": [-0.62, 1.5, Z + 1.0], "r": 2.2, "col": "#a9dcff", "always": True}]}


# ---------------------------------------------------------------- the food market
def stall(x, z, w, c, c2, line, n=4, tiers=True, wood=WOOD):
    """A wooden stall with steps of crates (or an ice table) and a striped cloth on four posts. Someone stands behind it."""
    p = move(stand(w, wood, c2, line, n), x, 0, z) if tiers else []
    p += [B(0.07, 2.62 if sz < 0 else 2.3, 0.07, x + sx * (w / 2 + 0.05), 0, z + dz, WOODD) for sx in (-1, 1) for sz, dz in ((-1, -1.0), (1, 0.62))]
    m = max(5, round(w / 0.27) | 1); s = (w + 0.3) / m
    for i in range(m):
        cx = x - (w + 0.3) / 2 + (i + 0.5) * s; q = c if i % 2 == 0 else CREAM
        p += [B(s * 1.01, 0.035, 1.86, cx, 2.44, z - 0.16, q, r=0, e=[11, 0, 0]), S(s * 0.5, 0.09, 0.015, cx, 2.25, z + 0.76, q, n=8)]
    return p


def lantern(x, y, z, c, k=1.0): return [S(0.15 * k, 0.125 * k, 0.15 * k, x, y - 0.125 * k, z, c, n=10, g="glow"), C(0.06 * k, 0.03 * k, x, y + 0.11 * k, z, "#6b3a2a", n=7), C(0.05 * k, 0.03 * k, x, y - 0.135 * k, z, "#6b3a2a", n=7), B(0.02 * k, 0.09 * k, 0.005, x, y - 0.22 * k, z, "#e8a62a")]


def market():
    props, taps, add = room()
    W, D_, H_ = 21.0, 8.8, 4.7; Z = -D_ / 2; IZ = 0.15; SZ = Z + 1.75; BR = "#8a4a34"
    def shelf(id, label, x, z, w, h, d, st, icon): taps.append({"id": id, "label": label, "icon": icon, "at": [x, 0, z], "box": [w, h, d], "stand": st, "face": 180, "act": "shelf"})
    # the hall: brick, timber, round windows with the evening behind them
    add([B(0.24, H_, 0.2, x, 0, Z + 0.08, WOODD) for x in (-10.4, -8.35, -3.85, 1.42, 6.55, 10.4)] + [B(W, 0.22, 0.26, 0, 3.92, Z + 0.1, WOODD), B(W, 0.07, 0.3, 0, 4.14, Z + 0.1, WOOD), B(W, 0.5, 0.05, 0, 0, Z + 0.02, "#6e3a2a"), B(W, 0.06, 0.09, 0, 0.5, Z + 0.03, "#a86650")])
    add([q for x in (-6.1, -1.2, 4.0, 8.5) for q in (F("half", 2.9, 1.0, 0.08, x, 2.86, Z + 0.03, BR, n=14), F("half", 2.64, 0.84, 0.09, x, 2.92, Z + 0.035, NIGHT, g="pane", n=14), B(2.9, 0.08, 0.2, x, 2.82, Z + 0.1, "#e8d2b0"), B(0.045, 0.8, 0.05, x, 2.92, Z + 0.09, BR), B(0.045, 0.7, 0.05, x - 0.62, 2.92, Z + 0.09, BR), B(0.045, 0.7, 0.05, x + 0.62, 2.92, Z + 0.09, BR))])
    add([q for x in (-8.35, -3.85, 1.42, 6.55) for sx in (-1, 1) for q in (B(0.12, 1.0, 0.12, x + sx * 0.36, 3.12, Z + 0.12, WOODD, e=[0, 0, -sx * 40]),)])
    d, t = way(-9.4, Z, "go:neighborhood.market", "Go outside", "#2f8f6a", WOODL, icon="t-lane"); add(d); taps.append(t)
    add([F("half", 1.5, 0.55, 0.08, -9.4, 2.38, Z + 0.06, "#2f8f6a", n=12), F("half", 1.26, 0.42, 0.09, -9.4, 2.42, Z + 0.07, "warm", g="glow", n=12)])
    # stalls along the wall, each in its own color
    zs = SZ + 1.15
    back = (("farm", "Farm vegetables", -6.75, 2.3, "#6fa53a", "#8fbf52", "#d9efb4", 4, "gs-carrot"), ("orchard", "Fruit", -4.1, 2.2, "#f07a52", "#ff9a7a", "#ffe3cf", 4, "gs-fruit"), ("cheese", "Cheese and olives", -1.45, 2.3, "#e0a83a", "#f3cf7a", "#fff3cf", 4, "gs-cheese"),
            ("oven", "Bread and flour", 3.95, 2.2, "#b8733a", "#d9a563", "#fff0d8", 3, "gs-bread"), ("noodle", "Noodles and rice", 6.6, 2.3, "#d9503f", "#f0a08a", "#ffe9d8", 5, "gs-noodles"), ("sweets", "Sweets and coffee", 9.2, 2.1, "#b8568f", "#e8a0c8", "#fff0f8", 3, "gs-choc"))
    for id, label, x, w, c, c2, line, n, icon in back:
        add(stall(x, SZ, w, c, c2, line, n)); add([B(0.1, 0.02, 0.1, 0, 0, 0, WOOD)], at=(x, SZ), block=[w + 0.1, 1.2], shadow=False); shelf(id, label, x, SZ, w, 1.35, 1.1, [x, zs], icon)
        add(lantern(x - w * 0.3, 2.02, SZ + 0.74, c) + lantern(x + w * 0.3, 2.02, SZ + 0.74, "#ffd15f"))
    # little things that belong to each: a churn, loaves on end, bamboo steamers, a coffee mill, garlic plaits
    add([C(0.15, 0.4, -2.88, 0, SZ + 0.35, "#cfd8de", top=0.12, n=12), C(0.07, 0.1, -2.88, 0.4, SZ + 0.35, "#cfd8de", top=0.1, n=11), C(0.11, 0.035, -2.88, 0.5, SZ + 0.35, "#aeb9c2", n=11)]
        + [q for i in range(3) for q in (C(0.2, 0.12, 5.27, 0.3 + i * 0.13, SZ + 0.3, "#e0b878", n=14), C(0.205, 0.02, 5.27, 0.3 + i * 0.13, SZ + 0.3, "#b98a4a", n=14))] + [C(0.19, 0.3, 5.27, 0, SZ + 0.3, WOODD, n=12), S(0.19, 0.05, 0.19, 5.27, 0.7, SZ + 0.3, "#e0b878", n=11)]
        + [q for sx in (-1.09, 1.09) for i in range(4) for q in (S(0.055, 0.05, 0.055, -6.75 + sx, 2.0 - i * 0.1, SZ + 0.68, "#fff3e6", n=7),)] + [T(0.012, [[-6.75 + sx, 2.24, SZ + 0.68], [-6.75 + sx, 1.68, SZ + 0.68]], "#b98a4a", n=2) for sx in (-1.09, 1.09)]
        + [q for i, x in enumerate((-4.9, -4.55, -3.65, -3.3)) for q in (S(0.2, 0.09, 0.09, x, 2.3, SZ + 0.55, "leaf", n=6),)])
    # fish on ice, with a blue and white cloth over it
    x, w = 1.25, 2.4; rr = random.Random(9)
    add(stall(x, SZ, w, "#2c87b8", "", "", 0, tiers=False) + [B(w, 0.76, 0.9, x, 0, SZ, WOOD, r=0.02)] + [B(w - 0.1, 0.03, 0.02, x, 0.14 + i * 0.15, SZ + 0.455, WOODD) for i in range(4)] + [B(w + 0.04, 0.06, 0.96, x, 0.75, SZ, "#2c87b8", r=0.01), B(w - 0.1, 0.1, 0.36, x, 0.8, SZ + 0.2, "#e4f7fd"), B(w - 0.1, 0.24, 0.36, x, 0.8, SZ - 0.16, "#d3f0fa")]
        + [B(0.07, 0.05, 0.06, x + rr.uniform(-w / 2 + 0.12, w / 2 - 0.12), y, SZ + z, ("#ffffff", "#c9ecf8")[i % 2], r=0, e=[rr.uniform(-20, 20), rr.uniform(0, 80), 0]) for i in range(28) for y, z in ((0.88, 0.05 + rr.uniform(0, 0.3)) if i % 2 else (1.02, -0.3 + rr.uniform(0, 0.28)),)]
        + [T(0.006, [[x - 1.1 + i * 0.3, 2.3, SZ + 0.7], [x - 1.0 + i * 0.3, 1.98 - 0.05 * (i % 2), SZ + 0.72], [x - 0.8 + i * 0.3, 2.3, SZ + 0.7]], "#e8d2b0", n=1) for i in range(7)] + [S(0.045, 0.045, 0.045, x - 1.0 + i * 0.3, 1.97 - 0.05 * (i % 2), SZ + 0.72, ("#e2604a", "#fff3dd")[i % 2], n=8) for i in range(7)])
    add([B(0.1, 0.02, 0.1, 0, 0, 0, WOOD)], at=(x, SZ), block=[w + 0.1, 1.0], shadow=False)
    shelf("icefish", "Fish and meat", x, SZ, w, 1.3, 0.9, [x, zs], "gs-fish")
    # in the middle of the hall: herbs, the hot stall, spices. No cloth over them, so the stalls behind stay in sight.
    def low(x, w, c, c2, line, n): add(stand(w, c, c2, line, n), at=(x, IZ), block=[w, 1.14])
    x, w = -3.55, 2.1; low(x, w, "#2f8f6a", "#58b088", "#dff0d8", 4); shelf("herbs", "Greens and herbs", x, IZ, w, 1.35, 1.1, [x, IZ + 1.05], "gs-greens")
    x, w = 3.65, 2.4; low(x, w, "#9c3a2a", "#c85a40", "#ffe9d0", 5); shelf("spices", "Spices", x, IZ, w, 1.4, 1.1, [x, IZ + 1.05], "gs-spice")
    CO = ("#e8a01e", "#c23a22", "#d9742a", "#8a3a1e", "#e8c84a", "#7a8a3a", "#b8562a")
    add([B(w, 0.05, 0.36, x, 1.12, IZ - 0.72, WOODL), B(w - 0.1, 1.1, 0.3, x, 0, IZ - 0.72, "#9c3a2a")] + [q for i, c in enumerate(CO) for X in (x - 0.99 + i * 0.33,) for q in (C(0.13, 0.05, X, 1.17, IZ - 0.72, GOLD, top=0.15, n=12), K(0.128, 0.3, X, 1.21, IZ - 0.72, c, n=14), S(0.014, 0.014, 0.014, X, 1.51, IZ - 0.72, c, n=5))])
    # the hot stall: a round pan over a flame, a counter, bowls, a chimney with a copper hood
    x, w = 0.05, 2.5
    q = [B(w, 0.82, 0.86, 0, 0, 0, "#c0503c", r=0.02), B(w + 0.1, 0.06, 0.96, 0, 0.82, 0, WOODL, r=0.012), B(w - 0.1, 0.1, 0.03, 0, 0, 0.43, "#6b2a20")] + [B(0.36, 0.46, 0.02, -w / 2 + 0.29 + i * 0.48, 0.2, 0.43, CREAM, r=0.01) for i in range(5)] + [y for i in range(5) for y in (S(0.085, 0.04, 0.014, -w / 2 + 0.29 + i * 0.48, 0.39, 0.446, ("#e8a62a", "#2f8f6a")[i % 2], n=10), T(0.008, [[-w / 2 + 0.25 + i * 0.48, 0.48, 0.45], [-w / 2 + 0.28 + i * 0.48, 0.53, 0.45], [-w / 2 + 0.25 + i * 0.48, 0.58, 0.45]], "#c0503c", n=2), T(0.008, [[-w / 2 + 0.33 + i * 0.48, 0.48, 0.45], [-w / 2 + 0.36 + i * 0.48, 0.53, 0.45], [-w / 2 + 0.33 + i * 0.48, 0.58, 0.45]], "#c0503c", n=2))]
    q += [C(0.26, 0.09, -0.5, 0.88, -0.05, "#4a4356", n=18), O(0.19, 0.02, -0.5, 0.98, -0.05, "#ff9d3c", n=16, e=[90, 0, 0], g="glow")] + [C(0.09, 0.05, 0.42 + i * 0.22, 0.88, -0.24, CREAM, top=0.12, n=12) for i in range(3)] + [C(0.09, 0.05, 0.42 + i * 0.22, 0.925, -0.24, ("#ffd9c0", "#cfe6ee", CREAM)[i], top=0.12, n=12) for i in range(3)]
    q += [C(0.05, 0.17, -0.98, 0.88, -0.22, "#d99a55", n=9)] + [C(0.007, 0.26, -0.98 + dx, 0.95, -0.22, WOODD, n=4, e=[0, 0, -dx * 300]) for dx in (-0.03, 0.0, 0.03)]
    add(q, at=(x, IZ), block=[w, 0.96])
    taps.append({"id": "hot", "label": "Taste a dish", "icon": "gs-pan", "at": [x, 0, IZ], "box": [w, 1.35, 0.9], "stand": [x + 0.55, IZ + 0.95], "face": 180, "act": "hot"})
    # paying: a table with a scale, a cloth and a cash box
    x, w = -7.0, 2.3
    q = [B(w, 0.84, 0.72, 0, 0, 0, WOOD, r=0.02), B(w + 0.06, 0.05, 0.8, 0, 0.84, 0, "#2f8f6a", r=0.01)] + [S(0.115, 0.08, 0.015, -w / 2 + 0.115 + i * 0.23, 0.82, 0.4, ("#2f8f6a", CREAM)[i % 2], n=8) for i in range(10)] + [B(w - 0.1, 0.03, 0.02, 0, 0.16 + i * 0.16, 0.36, WOODD) for i in range(4)]
    q += [B(1.3, 0.016, 0.42, 0.42, 0.89, 0.06, "#e8c890", f="cane"), B(0.32, 0.12, 0.24, -0.45, 0.89, -0.2, "#b8562a", r=0.015), B(0.33, 0.04, 0.25, -0.45, 1.01, -0.2, "#8a3a1e", r=0.012), C(0.03, 0.02, -0.45, 0.94, -0.075, GOLD, n=9, e=[90, 0, 0])]
    q += [C(0.02, 1.3, -w / 2 + 0.06, 0.84, -0.3, WOODD, n=7)] + move(disc(0, 0, 0, 0.23, "#2f8f6a"), -w / 2 + 0.06, 2.2, -0.28) + [C(0.1, 0.02, -w / 2 + 0.06, 2.19, -0.215, GOLD, n=16, e=[90, 0, 0]), C(0.075, 0.03, -w / 2 + 0.06, 2.185, -0.21, "#ffe08a", n=16, e=[90, 0, 0])]
    add(q, at=(x, IZ), block=[w + 0.1, 0.84])
    taps.append({"id": "till", "label": "Pay", "icon": "gs-till", "at": [x, 0, IZ], "box": [w, 1.2, 0.75], "stand": [x - 0.75, IZ + 0.95], "face": 180, "act": "till"})
    # a barrel organ on wheels: she turns the crank and it plays
    q = [B(0.95, 0.62, 0.6, 0, 0.42, 0, "#2f6f8f", r=0.02), B(1.05, 0.06, 0.7, 0, 1.04, 0, GOLD), B(0.8, 0.44, 0.02, 0, 0.51, 0.3, "#8f2f3a", r=0.01), B(1.05, 0.05, 0.7, 0, 0.38, 0, GOLD)] + [C(0.032, 0.16 + 0.16 * math.sin((i + 0.5) / 9 * math.pi), -0.32 + i * 0.08, 0.55, 0.31, GOLD, n=8) for i in range(9)] + [F("half", 0.9, 0.34, 0.06, 0, 1.1, 0.16, "#8f2f3a", n=12), S(0.09, 0.09, 0.03, 0, 1.23, 0.2, GOLD, n=12)]
    q += [z for sx in (-1, 1) for z in (O(0.2, 0.025, sx * 0.34, 0.22, 0.34, "#e8a62a", n=16), C(0.05, 0.04, sx * 0.34, 0.2, 0.35, "#8f2f3a", n=9, e=[90, 0, 0]), B(0.36, 0.022, 0.022, sx * 0.34, 0.21, 0.34, "#e8a62a", e=[0, 0, 45]), B(0.36, 0.022, 0.022, sx * 0.34, 0.21, 0.34, "#e8a62a", e=[0, 0, -45]))]
    add(q, at=(6.5, IZ), block=[1.1, 0.75]); add([C(0.022, 0.06, 0, -0.03, 0, GOLD, n=8, e=[0, 0, 90]), B(0.03, 0.2, 0.03, 0.04, 0, 0, GOLD), C(0.022, 0.12, 0.09, 0.14, 0, WOODD, n=8, e=[0, 0, 90])], at=(6.98, 0.72, IZ), id="crank")
    taps.append({"id": "organ", "label": "Play music", "icon": "music", "at": [6.5, 0, IZ], "box": [1.15, 1.4, 0.75], "stand": [7.25, IZ + 0.75], "face": 200, "act": "organ"})
    # two stools and a barrel to eat at
    add([C(0.3, 0.72, 0, 0, 0, WOOD, top=0.3, n=16), O(0.31, 0.015, 0, 0.16, 0, "#5b4a52", n=18, e=[90, 0, 0]), O(0.31, 0.015, 0, 0.56, 0, "#5b4a52", n=18, e=[90, 0, 0]), C(0.36, 0.04, 0, 0.72, 0, WOODD, n=18), C(0.05, 0.1, 0.05, 0.76, -0.05, "#ff9d3c", n=9, g="glow"), C(0.055, 0.02, 0.05, 0.86, -0.05, GOLD, n=9)], at=(8.75, IZ), block=[0.7, 0.7])
    for i, sx in enumerate((-0.72, 0.72)):
        add([C(0.19, 0.05, 0, 0.42, 0, ("#c0503c", "#2f8f6a")[i], n=14), C(0.16, 0.42, 0, 0, 0, WOOD, top=0.13, n=10)], at=(8.75 + sx, IZ + 0.1), block=[0.36, 0.36]); taps.append({"id": f"stool{i}", "label": "Sit down", "at": [8.75 + sx, 0, IZ + 0.1], "box": [0.42, 0.5, 0.42], "stand": [8.75 + sx, IZ + 0.6], "act": "sit", "seat": [8.75 + sx, 0.47, IZ + 0.1], "ry": 25 if sx < 0 else -25})
    # wicker trolleys wait by the wall; a barrel with what is ripe right now
    taps.append({"id": "carts", "label": "Take a basket", "icon": "gs-basket", "at": [-9.75, 0, 1.35], "box": [1.0, 1.0, 1.9], "stand": [-8.85, 1.7], "face": -90, "act": "cart"})
    add([B(0.1, 0.02, 0.1, 0, 0, 0, WOOD)], at=(-9.85, 1.35), block=[0.8, 1.9], shadow=False)
    add([C(0.36, 0.56, 0, 0, 0, WOOD, top=0.4, n=18), O(0.385, 0.016, 0, 0.14, 0, "#5b4a52", n=20, e=[90, 0, 0]), O(0.4, 0.016, 0, 0.46, 0, "#5b4a52", n=20, e=[90, 0, 0]), C(0.37, 0.02, 0, 0.55, 0, "#d9efb4", n=18)], at=(-5.35, IZ + 0.05), block=[0.8, 0.8])
    taps.append({"id": "season", "label": "Ripe right now", "icon": "k-sparkle", "at": [-5.35, 0, IZ + 0.05], "box": [0.85, 1.0, 0.85], "stand": [-5.35, IZ + 0.95], "face": 180, "act": "season"})
    # strings of lanterns across the hall
    LC = ("#ff7a4a", "#ffd15f", "#e8568a", "#58c0a0", "#ff9a5a")
    for k in range(4):
        a, b = -10.3 + k * 5.15, -5.15 + k * 5.15; pts = sag(a, 3.95, 0.25, b, 3.95, 0.25, 0.42, 8); add([T(0.01, pts, "#5b3a2a", n=2)] + [z for i, u in enumerate(pts[1:-1]) for z in lantern(u[0], u[1] - 0.18, u[2], LC[(i + k) % 5], 1.25)], id=f"string{k}")
    taps.append({"id": "lights", "label": "Lanterns", "icon": "gs-lantern", "at": [5.15, 0, IZ + 0.1], "box": [0.3, 2.2, 0.3], "stand": [5.15, IZ + 0.75], "face": 180, "act": "lights"})
    add([C(0.05, 3.9, 0, 0, 0, WOODD, n=8), C(0.12, 0.1, 0, 0, 0, "#5b4a52", n=10), B(0.12, 0.2, 0.08, 0, 1.15, 0.05, "#e8a62a", r=0.015), B(0.03, 0.08, 0.05, 0, 1.22, 0.1, "#8f2f3a")], at=(5.15, IZ + 0.1), block=[0.24, 0.24])
    return {"id": "market", "name": "Food market", "icon": "m-market", "kind": "room", "ground": [{"r": [-W / 2, D_ / 2 - 0.02, W / 2, D_ / 2 + 2.4], "c": "#d9cbb8", "c2": "#b8a48e", "pat": "flags"}], "area": [-10.35, Z + 0.35, 10.35, 3.35], "room": {"w": W, "d": D_, "h": H_, "wall": "#e2b394", "wall2": "#cf9576", "wallPat": "brick", "floor": "#d9cbb8", "floor2": "#b8a48e", "floorPat": "flags", "trim": "#8a5a3c"},
            "view": {"tall": 4.5, "wide": 3.9, "pitch": 15, "y": 1.4}, "arrive": {"start": {"at": [-9.4, Z + 1.35]}}, "props": props, "taps": taps,
            "lamps": [{"at": [x, 2.6, 0.9], "r": 4.2, "col": c} for x, c in ((-7.6, "#ffc890"), (-3.6, "#ffd8a0"), (0.05, "#ffb070"), (3.8, "#ffc890"), (7.8, "#ffb8a0"))]}


PLACES = [grocery, market]
if __name__ == "__main__":
    for f in PLACES:
        q = f(); save(os.path.join(FOLDER, f"{q['id']}.json"), q)
