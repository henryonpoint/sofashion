"""The neon crossing, the landing of Lantern Bay: a long shopping street, and in its middle a great crossing that opens towards the towers. Writes as-neon. Run: python3 tools/as_neon.py
The towers, living screens, glowing signs, sky train, cars and the crowd are made in src/places/as-neon.ts and src/world/asia/neon/. The street runs along x with its fronts at z = F0; the crossing lies between x = -MOUTH and MOUTH, behind them."""
import math, os
import townkit
from townkit import *

townkit.BASIC += ("as-lantern", "as-mask", "as-claw", "as-robe", "an-walk", "an-screen", "an-can", "an-dance", "an-cat", "an-tree", "an-tea", "an-photo", "an-plush")
F0, MOUTH = -2.6, 3.0
WHITE, CREAM, STONE, DARK, STEEL, STEEL2, WOOD, WOOD2 = "#fffaf4", "#fff1dc", "#e9dfe6", "#2e2a4a", "#8d93b4", "#b9bfd8", "#a86f4a", "#7c4c38"
PINK, HOT, CYAN, VIO, YEL, MINT, CORAL = "#ff9ec6", "#ff5fa8", "#6fe6ff", "#b58cff", "#ffe07a", "#7ff0c8", "#ff8a6a"
WARM = ("#ffdf9c", "#ffd08c", "#ffe9b8", "#5d5490", "#ffd9a8", "#cfeeff", "#514a85", "#ffc9d6")
props, taps, lamps = [], [], []


def put(parts, x, z=F0, **k): props.append(prop(parts, at=(x, z), shadow=False, block=k.pop("block", False), **k))
def solid(x, z, w, d): props.append(prop([B(0.05, 0.05, 0.05, 0, -0.2, 0, STONE)], at=(x, z), block=[w, d], shadow=False))
def tap(id, label, icon, at, box, stand, act, **k): taps.append({"id": id, "label": label, "icon": icon, "at": list(at), "box": list(box), "stand": list(stand), "act": act, **k})
def tint(i): return WARM[int(i * 5 + i * i) % 8]
def neon(pts, c, a=0.026, closed=False, n=3): return T(a, pts, c, closed, n=n, g="neon")
def frame(x, y, w, h, z, c, t=0.05, g=None): return [B(w + t * 2, t, 0.06, x, y - t, z, c, g=g), B(w + t * 2, t, 0.06, x, y + h, z, c, g=g), B(t, h, 0.06, x - w / 2 - t / 2, y, z, c, g=g), B(t, h, 0.06, x + w / 2 + t / 2, y, z, c, g=g)]


# ---------- pieces, z = 0 is the wall ----------
def window(x, y, w, h, i, fr=WHITE, bars=1, cross=True):
    p = [B(w, h, 0.05, x, y, 0.02, tint(i), g="pane")] + frame(x, y, w, h, 0.05, fr)
    p += [B(0.035, h, 0.04, x - w / 2 + w * (k + 1) / (bars + 1), y, 0.06, fr) for k in range(bars)]
    if cross: p.append(B(w, 0.035, 0.04, x, y + h * 0.66, 0.06, fr))
    if i % 3 == 0: p.append(B(w * 0.3, h * 0.96, 0.02, x - w * 0.33, y, 0.05, "#fff1e6"))
    return p


def ac(x, y): return [B(0.62, 0.42, 0.3, x, y, 0.18, "#eef0f6", r=0.03), C(0.155, 0.02, x - 0.08, y + 0.21, 0.335, "#aab0c8", n=10, e=[90, 0, 0]), B(0.66, 0.04, 0.34, x, y - 0.05, 0.18, STEEL)]
def rail(x, y, w, z, h=0.5, c=DARK, gap=0.16):
    n = max(3, round(w / gap)); return [B(w, 0.04, 0.05, x, y + h, z, c), B(w, 0.03, 0.04, x, y + 0.04, z, c), B(0.022, h, 0.022, x - w / 2 + 0.01, y, z, c, rep=[n + 1, (w - 0.02) / n, 0, 0])]
def plants(x, y, w, z, cols=("#ff9ec6", "#fff4f0", "#ffd45e"), n=None):
    n = n or max(3, round(w / 0.24)); out = [B(w, 0.14, 0.18, x, y, z, "#c98a6a")]
    for i in range(n):
        q = x - w / 2 + (i + 0.5) * w / n; out += [S(0.13, 0.12, 0.11, q, y + 0.1, z, "hedge", n=6, g="sway"), S(0.055, 0.05, 0.05, q + 0.03, y + 0.26, z + 0.06, cols[i % len(cols)], n=5, g="sway")]
        if i % 2: out.append(S(0.05, 0.17, 0.04, q, y - 0.16, z + 0.1, "hedge", n=5, g="sway"))
    return out
def awning(x, y, w, a, b, out=0.9, drop=0.34):
    n = max(5, round(w / 0.34) | 1); s = w / n; ang = math.degrees(math.atan2(drop, out)); l = math.hypot(out, drop); p = []
    for i in range(n):
        q = x - w / 2 + (i + 0.5) * s; c = (a, b)[i % 2]; p += [B(s * 1.01, 0.04, l, q, y - drop / 2, out / 2 + 0.05, c, e=[ang, 0, 0]), F("half", s, s * 0.6, 0.03, q, y - drop, out + 0.05, c, n=4, e=[0, 0, 180]), B(s * 1.01, 0.06, 0.03, q, y - drop - 0.02, out + 0.05, c)]
    return p
def lantern(x, y, z, r=0.17, c="#ff6a4d", halo=True):
    p = [S(r, r * 1.12, r, x, y - r * 1.12, z, c, n=9, g="glow"), C(r * 0.45, 0.05, x, y + r * 1.0, z, "#e8b45a", n=8), C(r * 0.45, 0.05, x, y - r * 1.2, z, "#e8b45a", n=8), B(0.012, 0.18, 0.012, x, y + r * 1.1, z, DARK), B(0.05, 0.16, 0.02, x, y - r * 1.2 - 0.17, z, "#ffd27a")]
    return p + ([H(r * 4.6, x, y, z + 0.12, "#ff9a5e", n=12)] if halo else [])
def block(w, h, c, trim, d=2.2): return [B(w, h, d, 0, 0, -d / 2, c), B(w + 0.08, 0.16, 0.24, 0, 2.95, 0.08, trim), B(w + 0.1, 0.22, 0.34, 0, h - 0.1, 0.1, trim)]
def tiles(w, y0, y1, c, step=0.5): return [B(w, 0.018, 0.02, 0, y0, 0.004, c, rep=[int((y1 - y0) / step) + 1, 0, step, 0])]
def glass(x, w, h, y=0.42, c="#ffe6b4", fr=DARK, bars=1):
    """A shop window: a lit room behind it, a sill and thin bars."""
    p = [B(w, h, 0.05, x, y, 0.0, c, g="pane"), B(w + 0.16, y, 0.14, x, 0, 0.05, fr)] + frame(x, y, w, h, 0.07, fr, 0.07)
    return p + [B(0.04, h, 0.05, x - w / 2 + w * (k + 1) / (bars + 1), y, 0.07, fr) for k in range(bars)]
def doorway(x, c, fr, light="#ffe9c0", w=1.36, h=2.3, arch=False):
    """The way in: open, with light inside and a mat."""
    p = [B(w, h, 0.05, x, 0, 0.0, light, g="glow"), B(w * 0.92, 0.5, 0.04, x, 0, 0.03, "#f2c79c", g="glow")] + [B(0.13, h, 0.2, x + s * (w / 2 + 0.06), 0, 0.08, fr) for s in (-1, 1)]
    p += [B(w + 0.26, 0.14, 0.24, x, h, 0.08, fr), B(w * 0.36, h * 0.97, 0.05, x - w * 0.4, 0.02, 0.16, c, e=[0, 58, 0]), B(w + 0.3, 0.03, 0.62, x, 0, 0.42, c), H(1.5, x, 1.2, 0.3, "#ffd9a0", n=14), H(1.5, x, 0.03, 1.1, "#ffcf9a", 1.1, n=14, flat=True)]
    return p




# ---------- left of the crossing, from the corner to the garden gate ----------
# The tea corner: green tiles, a window where tea is sold, homes above.
w = 4.2; p = block(w, 11.2, "#9fd8c6", "#e9fff4") + tiles(w, 0.4, 10.6, "#86c4b2", 0.42)
p += [B(w, 0.5, 0.1, 0, 0, 0.03, "#2f7d6b"), B(2.7, 1.5, 0.06, -0.5, 1.0, 0.0, "#ffe2a4", g="pane"), B(2.9, 0.12, 0.62, -0.5, 0.95, 0.24, WOOD), B(2.8, 0.9, 0.42, -0.5, 0.05, 0.16, "#2f7d6b")] + frame(-0.5, 1.07, 2.7, 1.42, 0.06, "#1f5a4e", 0.08)
p += [C(0.13, 0.3, -1.5 + i * 0.3, 1.62, 0.06, ("#c0533f", "#e8b45a", "#2f7d6b", "#5a78b8")[i % 4], n=8) for i in range(7)] + [B(2.6, 0.04, 0.24, -0.5, 1.58, 0.1, WOOD2)]
p += [L([[0, 0], [0.13, 0.01], [0.19, 0.12], [0.15, 0.24], [0.05, 0.28], [0, 0.3]], "#c0533f", seg=12, p=(-1.4, 1.07, 0.3)), T(0.025, [[-1.22, 1.17, 0.3], [-1.1, 1.2, 0.3], [-1.06, 1.32, 0.3]], "#c0533f", n=3)] + [C(0.06, 0.13, -0.8 + i * 0.22, 1.07, 0.34, c, top=0.075, n=9) for i, c in enumerate(("#ffe1c2", "#c5e8a8", "#ffc7da", "#ffe1c2"))]
p += awning(-0.5, 2.86, 3.1, "#2f9d84", CREAM) + lantern(1.35, 2.3, 0.5, 0.17, "#ffd27a") + lantern(-2.0, 2.3, 1.0, 0.14, "#ff7a5c", False)
p += [B(0.8, 1.9, 0.05, 1.45, 0.1, 0.02, "#2f7d6b"), B(0.56, 1.0, 0.04, 1.45, 0.75, 0.05, "#dff5e4")] + [S(0.18, 0.2, 0.05, 1.45, 0.98 + i * 0.16, 0.07, "#6fbf9a", n=6) for i in range(3)]
for f in range(3):
    y = 3.4 + f * 2.55
    for i, x in enumerate((-1.35, 0.05, 1.4)): p += window(x, y, 0.95, 1.45, f * 3 + i + 1, WHITE, 1)
    p += rail(-1.35, y - 0.1, 1.15, 0.34) + [B(1.2, 0.06, 0.36, -1.35, y - 0.14, 0.18, "#e9fff4")] + ac(0.75, y - 0.32 if f % 2 else y + 1.5)
    if f != 1: p += plants(1.4, y - 0.22, 0.95, 0.16)
put(p, -MOUTH - w / 2)
solid(-MOUTH - w / 2, F0 - 1.1, w, 2.2)

# The beauty lab: pale pink and round, bottles as tall as she is in the window.
w = 4.6; X = -MOUTH - 4.2 - w / 2; BEAUTY = X
p = block(w, 11.6, "#ffe3ec", WHITE) + [B(0.16, 8.2, 0.22, -w / 2 + 0.2 + i * 0.6, 3.15, 0.1, WHITE) for i in (0, 7)]
p += [B(1.55, 2.3, 0.1, 0, 0, 0.0, WHITE)] + doorway(0, "#ff8fba", WHITE, "#fff0f4", 1.36, 2.3) + glass(-1.55, 1.15, 2.0, 0.42, "#ffe9f1", WHITE, 0) + glass(1.55, 1.15, 2.0, 0.42, "#ffe9f1", WHITE, 0)
def bottle(x, y, z, k, c, cap, kind=0):
    if kind == 0: return [C(0.16 * k, 0.5 * k, x, y, z, c, n=12), C(0.07 * k, 0.12 * k, x, y + 0.5 * k, z, cap, n=9), B(0.18 * k, 0.05 * k, 0.09 * k, x + 0.04 * k, y + 0.6 * k, z, cap)]
    if kind == 1: return [S(0.2 * k, 0.2 * k, 0.16 * k, x, y, z, c, n=12), C(0.06 * k, 0.16 * k, x, y + 0.38 * k, z, cap, n=9), S(0.07 * k, 0.09 * k, 0.07 * k, x, y + 0.52 * k, z, cap, n=8)]
    return [B(0.28 * k, 0.42 * k, 0.16 * k, x, y, z, c, r=0.04), C(0.055 * k, 0.22 * k, x, y + 0.42 * k, z, cap, n=8)]
p += bottle(-1.85, 0.5, 0.16, 1.5, "#ffb3cd", "#e8b45a") + bottle(-1.42, 0.5, 0.2, 1.1, "#bfeadd", WHITE, 1) + bottle(-1.2, 0.5, 0.14, 1.9, "#fff6ea", "#e8b45a", 2) + bottle(1.3, 0.5, 0.18, 1.3, "#d7c6ff", WHITE, 1) + bottle(1.7, 0.5, 0.15, 2.0, "#ffd9e4", "#e8b45a") + bottle(1.98, 0.5, 0.24, 0.9, "#ffe7a8", WHITE, 2)
p += [neon([[-1.0, 2.5, 0.16], [-1.0, 2.62, 0.16], [1.0, 2.62, 0.16], [1.0, 2.5, 0.16]], HOT, 0.03)]
for f in range(3):
    y = 3.5 + f * 2.6
    for i, x in enumerate((-1.35, 0, 1.35)):
        if (i + f) % 2: p += [C(0.62, 0.06, x, y + 0.75, 0.0, WHITE, n=22, e=[90, 0, 0]), C(0.53, 0.05, x, y + 0.75, 0.05, tint(f * 3 + i), n=22, e=[90, 0, 0], g="pane"), B(1.06, 0.035, 0.03, x, y + 0.73, 0.1, WHITE), B(0.035, 1.06, 0.03, x, y + 0.22, 0.1, WHITE)]
        else: p += window(x, y, 0.95, 1.6, f * 3 + i + 2, WHITE, 0)
    p.append(B(w, 0.1, 0.26, 0, y + 2.12, 0.12, "#ffc6da"))
p += [neon([[-w / 2 + 0.14, 3.2, 0.24], [-w / 2 + 0.14, 11.2, 0.24]], PINK, 0.03), neon([[w / 2 - 0.14, 3.2, 0.24], [w / 2 - 0.14, 11.2, 0.24]], PINK, 0.03)]
put(p, X); solid(X, F0 - 1.1, w, 2.2)
tap("as-beauty", "Beauty lab", "as-mask", (X, 0, F0), (1.5, 2.4, 0.3), (X, F0 + 0.75), "go:as-beauty.start")

# Flowers: brick, a green roof over buckets full of them. Nothing to go into: the shop is the front itself.
w = 3.8; X -= 4.6 / 2 + w / 2; FLOWERS = X
p = [B(w, 10.6, 2.2, 0, 0, -1.1, "#c98b72", g="brick"), B(w + 0.08, 0.16, 0.24, 0, 2.95, 0.08, CREAM), B(w + 0.1, 0.24, 0.34, 0, 10.5, 0.1, CREAM), B(3.3, 2.1, 0.05, 0, 0.6, 0.0, "#ffe9bd", g="pane"), B(3.5, 0.6, 0.1, 0, 0, 0.03, "#4f7d5e")] + frame(0, 0.6, 3.3, 2.1, 0.05, "#3f6b50", 0.09)
FL = ("#ff7fa6", "#ffd45e", "#fff6f0", "#c49af0", "#ff9a6b", "#ff5a80", "#8fb8f7")
for r, (y, z, n) in enumerate(((0.62, 0.3, 6), (0.28, 0.62, 6), (0.0, 0.98, 5))):
    p += [B(3.2, 0.05, 0.36, 0, y - 0.05, z, WOOD)] if y else []
    for i in range(n):
        x = -1.35 + i * 2.7 / (n - 1); c = FL[(i * 3 + r * 2) % 7]; p += [C(0.12, 0.26, x, y, z, ("#b9c4d8", "#8fa3c4", "#dfe6f2")[i % 3], top=0.15, n=9), S(0.19, 0.12, 0.15, x, y + 0.3, z, "hedge", n=6, g="sway")] + [S(0.07, 0.065, 0.065, x + math.cos(q * 2.1 + i) * 0.11, y + 0.4 + 0.05 * (q % 2), z + math.sin(q * 2.1 + i) * 0.08, c, n=5, g="sway") for q in range(5)]
p += awning(0, 2.92, 3.6, "#5aa67e", CREAM, 1.15, 0.4) + [S(0.2, 0.24, 0.16, -1.3 + i * 0.65, 1.75 - 0.12 * (i % 2), 0.42, "hedge", n=7, g="sway") for i in range(5)]
for f in range(3):
    y = 3.4 + f * 2.35
    for i, x in enumerate((-0.92, 0.92)): p += window(x, y, 1.1, 1.4, f * 2 + i, CREAM, 1) + (plants(x, y - 0.24, 1.1, 0.16, FL) if (i + f) % 2 else rail(x, y - 0.08, 1.2, 0.2, 0.4))
put(p, X); solid(X, F0 - 0.7, w, 3.4)
FLOWER = X

# The café: light wood slats, a long window with people's cups, no door on this side.
w = 4.4; X -= 3.8 / 2 + w / 2; CAFE = X
p = block(w, 10.9, "#efe2cf", WOOD2) + [B(0.05, 7.2, 0.07, -w / 2 + 0.14 + i * 0.151, 3.2, 0.05, "#c4946a") for i in range(28) if i % 9 < 4]
p += glass(0, 3.9, 1.72, 0.7, "#ffdf9e", WOOD2, 3) + [B(4.1, 0.08, 0.42, 0, 0.68, 0.26, WOOD), B(4.2, 0.62, 0.08, 0, 0, 0.05, "#5a3a34")] + [C(0.05, 0.09, x, 0.76, 0.3, c, top=0.065, n=9) for x, c in ((-1.5, WHITE), (-1.1, "#ffc7da"), (0.4, WHITE), (1.4, "#bfeadd"))]
p += [B(4.3, 0.34, 0.5, 0, 2.55, 0.22, WOOD2), B(4.3, 0.05, 0.03, 0, 2.6, 0.48, "#ffd98a", g="neon")] + [q for i in range(3) for q in lantern(-1.4 + i * 1.4, 2.34, 0.42, 0.13, "#ffe6b0", i == 1)]
p += [q for i in range(4) for q in (C(0.13, 0.05, -1.5 + i, 0.62, 0.72, "#d9546a" if i % 2 else "#2f7d6b", n=12), C(0.03, 0.6, -1.5 + i, 0, 0.72, DARK, n=6), C(0.12, 0.03, -1.5 + i, 0, 0.72, DARK, n=10))]
for f in range(3):
    y = 3.45 + f * 2.45
    p += window(-0.62, y, 1.05, 1.5, f + 3, WOOD2, 1, False) + window(1.3, y, 1.3, 1.5, f * 3 + 1, WOOD2, 2, False) + ([*rail(1.3, y - 0.1, 1.5, 0.36, 0.5, WOOD2, 0.12), B(1.5, 0.06, 0.4, 1.3, y - 0.14, 0.2, WOOD)] if f != 1 else plants(1.3, y - 0.22, 1.3, 0.16, ("#fff6f0", "#ffb3cf")))
put(p, X); solid(X, F0 - 0.8, w, 3.0)
tap("tea", "Milk tea", "an-tea", (-MOUTH - 2.6, 0, F0 + 0.1), (2.7, 2.4, 0.7), (-MOUTH - 2.6, F0 + 0.95), "tea")

# Two old shophouses in blue and apricot, as they stand in Singapore and Phuket: shutters, arches, a covered walk below.
def shophouse(c, c2, sh, seed, w=2.55):
    p = [B(w, 6.7, 2.2, 0, 0, -1.1, c), B(w + 0.02, 0.2, 0.3, 0, 2.95, 0.1, c2), B(w + 0.06, 0.2, 0.36, 0, 6.6, 0.12, c2), F("half", w * 0.62, 0.62, 0.2, 0, 6.8, 0.0, c2, n=8), S(0.14, 0.14, 0.06, 0, 6.92, 0.12, c, n=8), B(w, 4.6, 2.0, 0, 6.6, -1.5, "#cfd3ea")]
    p += [B(w - 0.5, 2.3, 0.05, 0, 0.0, 0.0, "#5a4a78"), B(w - 0.62, 1.55, 0.05, 0, 0.72, 0.03, tint(seed), g="pane"), B(w - 0.56, 0.7, 0.06, 0, 0.0, 0.04, sh)] + [B(0.05, 1.55, 0.05, x, 0.72, 0.06, c2) for x in (-0.48, 0, 0.48)] + [B(0.26, 2.95, 0.3, s * (w / 2 - 0.13), 0, 0.12, c2) for s in (-1, 1)] + [F("half", w - 0.56, 0.5, 0.06, 0, 2.3, 0.03, tint(seed + 2), n=8, g="pane")]
    for i in (-1, 0, 1):
        x = i * 0.74; p += [B(0.5, 1.7, 0.04, x, 3.65, 0.03, tint(seed + i + 3), g="pane"), F("half", 0.56, 0.32, 0.06, x, 5.36, 0.04, c2, n=8), F("half", 0.44, 0.24, 0.04, x, 5.36, 0.08, tint(seed + i), n=8, g="pane")] + [B(0.24, 1.68, 0.05, x + s * 0.33, 3.65, 0.1, sh, e=[0, s * 28, 0]) for s in (-1, 1)] + [B(0.62, 0.06, 0.1, x, 3.58, 0.08, c2), S(0.07, 0.07, 0.03, x, 5.95, 0.05, c2, n=7)]
    for i in range(3): p += window(-0.75 + i * 0.75, 7.6, 0.5, 1.2, seed + i * 2, "#eef0fa", 0)
    return p + rail(0, 3.5, w - 0.4, 0.2, 0.36, c2, 0.13)
X -= 4.4 / 2 + 2.55 / 2; put(shophouse("#9cc4ea", WHITE, "#3f6fa8", 1), X); solid(X, F0 - 1.0, 2.55, 2.4)
X -= 2.55; put(shophouse("#ffcf9e", WHITE, "#4f9a86", 4), X); solid(X, F0 - 1.0, 2.55, 2.4)
CAT = X + 1.1

# ---------- right of the crossing, from the corner to the night market ----------
# The bright corner: a shop for everything, glass from end to end, and two drink machines in front.
w = 4.2; p = block(w, 11.4, "#c9cdf0", WHITE)
p += glass(0.0, 3.9, 1.95, 0.42, "#fff2cf", "#5a60a8", 3) + [B(4.1, 0.3, 0.3, 0, 2.5, 0.12, "#5a7de0", g="glow"), B(4.1, 0.07, 0.31, 0, 2.6, 0.13, WHITE, g="glow"), B(4.1, 0.07, 0.31, 0, 2.5, 0.13, "#ff8fba", g="glow")]
p += [q for r in range(3) for i in range(11) for q in (B(0.17, 0.26, 0.05, 0.05 + (i - 5) * 0.32, 0.62 + r * 0.56, 0.06, ("#ff8fb0", "#ffd45e", "#7fd0c0", "#8fb8f7", "#ff9a6b", WHITE)[(i * 5 + r) % 6]),)] + [B(3.8, 0.03, 0.08, 0, 0.58 + r * 0.56, 0.05, "#b9a98f") for r in range(3)]
for f in range(3):
    y = 3.4 + f * 2.6; p += [B(3.9, 1.75, 0.05, 0, y, 0.02, tint(f + 5), g="pane")] + [B(0.05, 1.75, 0.06, -1.95 + i * 0.78, y, 0.05, WHITE) for i in range(6)] + [B(4.0, 0.06, 0.08, 0, y + 1.75, 0.05, WHITE), B(0.72, 1.75, 0.055, -1.56 + ((f * 2 + 1) % 5) * 0.78, y, 0.022, tint(f), g="pane"), B(0.72, 1.75, 0.055, -1.56 + ((f * 3 + 3) % 5) * 0.78, y, 0.022, tint(f + 2), g="pane")]
    p.append(B(w, 0.05, 0.06, 0, y - 0.24, 0.12, (CYAN, HOT, VIO)[f], g="neon"))
put(p, MOUTH + w / 2); solid(MOUTH + w / 2, F0 - 1.1, w, 2.2)
def machine(c, c2, k=0):
    p = [B(0.98, 1.95, 0.7, 0, 0.06, 0, c, r=0.05), B(0.9, 0.06, 0.6, 0, 0, 0, DARK), B(0.8, 1.02, 0.03, 0, 0.82, 0.345, "#f4fbff", g="glow"), B(0.86, 0.12, 0.05, 0, 1.86, 0.34, c2, g="glow"), B(0.5, 0.2, 0.05, -0.12, 0.24, 0.34, DARK), B(0.42, 0.14, 0.04, -0.12, 0.27, 0.36, "#5a5478"), B(0.12, 0.2, 0.04, 0.3, 0.42, 0.355, "#e8ecf6")]
    can = ("#ff8fb0", "#7fd0a0", "#ffd45e", "#8fb8f7", "#fff1dc", "#ff9a6b", "#c9a4f0", "#6fd3d8")
    for r in range(3): p += [q for i in range(6) for q in (C(0.047, 0.17, -0.32 + i * 0.128, 0.93 + r * 0.31, 0.39, can[(i * 3 + r * 2 + k) % 8], n=8),)] + [B(0.78, 0.025, 0.1, 0, 0.9 + r * 0.31, 0.39, "#c9d2ea"), B(0.03, 0.022, 0.02, -0.32, 0.865 + r * 0.31, 0.445, "#ff5f7a", rep=[6, 0.128, 0, 0], g="glow")]
    return p + [H(1.25, 0, 1.3, 0.5, "#cfe4ff", n=14), H(1.1, 0, 0.03, 0.95, "#cfe4ff", 0.8, n=14, flat=True)]
VX = 4.55
props.append(prop(machine("#f2f5ff", "#ff7fae"), at=(VX, F0 + 0.5), block=[1.0, 0.8], id="drinks")); props.append(prop(machine("#ff7f9c", "#ffe07a", 3), at=(VX + 1.06, F0 + 0.5), block=[1.0, 0.8]))
tap("drinks", "Surprise drink", "an-can", (VX + 0.5, 0, F0 + 0.5), (2.1, 2.05, 0.8), (VX, F0 + 1.5), "drinks")

# The claw arcade: deep violet, tubes of light, a mouth you walk into.
w = 5.0; X = MOUTH + 4.2 + w / 2; ARCADE = X
p = block(w, 11.0, "#5b46a8", "#ff9ec6") + [B(w - 0.3, 2.62, 0.08, 0, 0, 0.02, "#3a2b7c")]
p += doorway(0, "#7a5be0", "#ffd45e", "#ffd7f0", 1.5, 2.3) + [q for s in (-1, 1) for q in (B(1.3, 1.9, 0.05, s * 1.62, 0.3, 0.05, "#ffc2e6", g="pane"), *frame(s * 1.62, 0.3, 1.3, 1.9, 0.09, "#8ff0ff", 0.05, "neon"), B(1.3, 0.3, 0.1, s * 1.62, 0, 0.08, "#ff7fb4"))]
PL = ("#ffd45e", "#ff9ec6", "#8fd8f7", "#c9a4f0", "#a5e6c0", "#fff1dc")
p += [q for s in (-1, 1) for i in range(9) for q in (S(0.17, 0.16, 0.13, s * 1.62 - 0.44 + (i % 4) * 0.29 + (0.14 if i > 3 else 0), 0.3 + (i // 4) * 0.24, 0.14, PL[(i * 5 + s) % 6], n=8), S(0.055, 0.055, 0.04, s * 1.62 - 0.5 + (i % 4) * 0.29 + (0.14 if i > 3 else 0), 0.55 + (i // 4) * 0.24, 0.17, PL[(i * 5 + s) % 6], n=5), S(0.055, 0.055, 0.04, s * 1.62 - 0.38 + (i % 4) * 0.29 + (0.14 if i > 3 else 0), 0.55 + (i // 4) * 0.24, 0.17, PL[(i * 5 + s) % 6], n=5), S(0.016, 0.02, 0.01, s * 1.62 - 0.49 + (i % 4) * 0.29 + (0.14 if i > 3 else 0), 0.45 + (i // 4) * 0.24, 0.265, DARK, n=4), S(0.016, 0.02, 0.01, s * 1.62 - 0.39 + (i % 4) * 0.29 + (0.14 if i > 3 else 0), 0.45 + (i // 4) * 0.24, 0.265, DARK, n=4))]
p += [neon([[-2.3 + k * 0.12, 0.1, 0.13 + k * 0.02], [-2.3 + k * 0.12, 2.72 - k * 0.1, 0.13], [2.3 - k * 0.12, 2.72 - k * 0.1, 0.13], [2.3 - k * 0.12, 0.1, 0.13 + k * 0.02]], c, 0.024) for k, c in ((0, HOT), (1, CYAN))]
for f in range(3):
    y = 3.35 + f * 2.5; c = (CYAN, HOT, YEL)[f]
    for i, x in enumerate((-1.62, 0, 1.62)): p += [B(1.2, 1.55, 0.05, x, y, 0.02, ("#ffc2e6", "#c9b4ff", "#9fe6ff", "#5d5490")[(i + f * 2) % 4], g="pane")] + frame(x, y, 1.2, 1.55, 0.05, "#8a74dc") + [B(0.05, 1.55, 0.05, x, y, 0.05, "#8a74dc")]
    p += [neon([[-2.35, y - 0.22, 0.1], [-1.2, y - 0.12, 0.12], [0, y - 0.22, 0.1], [1.2, y - 0.12, 0.12], [2.35, y - 0.22, 0.1]], c, 0.028, n=3)]
put(p, X); solid(X, F0 - 1.1, w, 2.2)
tap("as-arcade", "Claw arcade", "as-claw", (X, 0, F0), (1.6, 2.4, 0.3), (X, F0 + 0.75), "go:as-arcade.start")

# The dance corner: a small stage set back between the houses, under a roof of lights.
w = 5.6; X += 5.0 / 2 + w / 2; STAGE = X
p = [B(w, 9.6, 0.5, 0, 0, -2.1, "#3f3a78"), B(w, 0.22, 2.2, 0, 2.95 + 2.2, -1.0, "#6a5fc0"), B(5.0, 0.36, 2.3, 0, 0, -0.9, "#7a6ad0"), B(5.0, 0.05, 2.32, 0, 0.36, -0.9, "#efe6ff"), B(5.02, 0.1, 0.04, 0, 0.17, 0.26, HOT, g="neon"), B(5.02, 0.04, 0.05, 0, 0.32, 0.26, CYAN, g="neon")]
for i, (r, c) in enumerate(((2.05, HOT), (1.72, CYAN), (1.39, YEL))): p.append(T(0.045, [[math.cos(a) * r, 0.42 + math.sin(a) * r * 1.12, -1.8] for a in [math.pi * k / 14 for k in range(15)]], c, n=3, g="neon"))
p += [B(w - 0.2, 4.7, 0.05, 0, 0.4, -1.86, "#544a9c")] + [S(0.5 + 0.12 * (i % 3), 0.32, 0.04, -2.2 + i * 0.9, 0.42 + (i % 2) * 0.3, -1.82, ("#7f6fd6", "#9a7fe0", "#6a8fe0")[i % 3], n=10) for i in range(6)]
p += [q for s in (-1, 1) for q in (B(0.5, 1.3, 0.5, s * 2.3, 0.4, -0.5, "#2c2850", r=0.04), C(0.18, 0.04, s * 2.3, 0.72, -0.24, "#6f68a8", n=14, e=[90, 0, 0]), C(0.12, 0.04, s * 2.3, 1.12, -0.24, "#6f68a8", n=12, e=[90, 0, 0]), C(0.07, 0.05, s * 2.3, 0.7, -0.22, HOT, n=10, e=[90, 0, 0], g="neon"))]
p += [q for i in range(7) for q in (C(0.09, 0.2, -2.1 + i * 0.7, 4.92, -0.15, "#2c2850", top=0.12, n=8), S(0.085, 0.05, 0.085, -2.1 + i * 0.7, 4.86, -0.15, (HOT, CYAN, YEL, VIO)[i % 4], n=8, g="glow"))]
for f in range(2): p += [q for i in range(4) for q in window(-1.95 + i * 1.3, 5.75 + f * 1.95, 0.85, 1.25, f * 4 + i, "#8a80cc", 0)]
p[0] = B(w, 9.6, 0.5, 0, 0, -2.1, "#3f3a78"); p.append(B(w, 4.6, 1.9, 0, 5.3, -1.1, "#5d55a4"))
for q in p:
    if q.get("g") == "pane" and q.get("p", [0, 0, 0])[1] > 5: q["p"][2] = -0.12
p = [q for q in p] + frame(0, 5.5, 5.4, 4.2, -0.13, "#8a80cc", 0.08)
put(p, X); solid(X, F0 - 1.0, w, 2.7)
tap("crew", "Dance crew", "an-dance", (X, 0, F0 + 0.2), (4.4, 2.6, 0.6), (X, F0 + 1.35), "crew")

# The dress house: dark wood, a lattice, a round moon window.
w = 4.8; X += 5.6 / 2 + w / 2; DRESS = X
p = block(w, 10.8, "#8f4a55", "#e8b45a") + [B(w - 0.2, 2.75, 0.08, 0, 0, 0.02, "#5e2f3c")] + doorway(0, "#c9546a", "#e8b45a", "#ffe6c4", 1.4, 2.3)
for s in (-1, 1):
    x = s * 1.6; p += [C(0.68, 0.06, x, 1.42, 0.05, "#ffdda4", n=24, e=[90, 0, 0], g="pane"), O(0.7, 0.06, x, 1.42, 0.12, "#e8b45a", n=24), C(0.02, 1.3, x, 0.78, 0.13, "#7c4c38", n=5), B(0.5, 0.04, 0.04, x, 1.72, 0.14, "#7c4c38"), B(1.2, 0.5, 0.1, x, 0.05, 0.08, "#7c3f4c")]
    # A dress on a stand in each window: a gown of our own time in blossom pink, one in jade.
    c, c2 = (("#ff9ec6", "#ffd7e6"), ("#7fcdb4", "#d7f5ea"))[s > 0]; p += [K(0.34, 0.62, x, 0.82, 0.16, c, n=12), C(0.12, 0.34, x, 1.36, 0.16, c, top=0.15, n=10), B(0.27, 0.05, 0.27, x, 1.36, 0.16, c2)]
p += [B(0.09, 0.14, 0.62, -2.2 + i * 0.4, 2.76, 0.34, "#5e2f3c") for i in range(12)] + [B(w + 0.4, 0.12, 0.95, 0, 2.9, 0.4, "#4a5a78", e=[12, 0, 0]), C(0.05, 0.9, -2.45 + i * 0.35, 2.64, 0.42, "#5f7090", n=6, e=[102, 0, 0])] if False else [B(w + 0.3, 0.1, 0.95, 0, 2.84, 0.42, "#4a5a78", e=[14, 0, 0])] + [B(0.07, 0.07, 0.95, -2.4 + i * 0.4, 2.92, 0.42, "#6a7c9e", e=[14, 0, 0]) for i in range(13)]
p += lantern(-1.02, 2.5, 0.55, 0.15, "#ff7a5c") + lantern(1.02, 2.5, 0.55, 0.15, "#ff7a5c")
for f in range(3):
    y = 3.45 + f * 2.4
    for i, x in enumerate((-1.45, 0, 1.45)): p += [B(1.15, 1.5, 0.05, x, y, 0.02, tint(f * 2 + i + 1), g="pane")] + frame(x, y, 1.15, 1.5, 0.06, "#4a2530") + [B(0.03, 1.5, 0.04, x - 0.4 + k * 0.2, y, 0.07, "#4a2530") for k in range(5)] + [B(1.15, 0.03, 0.04, x, y + 0.3 + k * 0.45, 0.07, "#4a2530") for k in range(3)]
    p += rail(0, y - 0.1, w - 0.3, 0.3, 0.42, "#e8b45a", 0.2) + [B(w - 0.2, 0.07, 0.34, 0, y - 0.15, 0.17, "#6a3442")]
put(p, X); solid(X, F0 - 1.1, w, 2.2)
tap("as-dress", "Dress house", "as-robe", (X, 0, F0), (1.5, 2.4, 0.3), (X, F0 + 0.75), "go:as-dress.start")

# Dumplings: steam and baskets behind a counter, red shutters, rows of lanterns: the night market begins.
w = 26.4 - (X + 2.4); X = X + 2.4 + w / 2; DUMP = X
p = block(w, 10.4, "#f2b98a", "#c9434a") + [B(w - 0.5, 1.55, 0.05, 0, 1.0, 0.0, "#ffdc9a", g="pane"), B(w - 0.3, 0.12, 0.6, 0, 0.95, 0.24, WOOD), B(w - 0.4, 0.95, 0.4, 0, 0, 0.16, "#c9434a")] + frame(0, 1.07, w - 0.5, 1.5, 0.06, "#8a2f3c", 0.08)
for i in range(3):
    x = -0.75 + i * 0.62; p += [C(0.24, 0.13, x, 1.07 + k * 0.15, 0.24, "#e0b073", n=14) for k in range(2 + (i == 1))] + [O(0.24, 0.018, x, 1.2 + k * 0.15, 0.24, WOOD2, n=14, e=[90, 0, 0]) for k in range(2 + (i == 1))]
p += awning(0, 2.9, w - 0.1, "#e8505a", CREAM, 1.0, 0.36)
for f in range(3):
    y = 3.4 + f * 2.35
    for i, x in enumerate((-w / 4 - 0.05, w / 4 + 0.05)): p += window(x, y, 0.85, 1.4, f * 2 + i + 4, CREAM, 1) + [B(0.24, 1.4, 0.05, x + s * 0.6, y, 0.05, "#4f9a86") for s in (-1, 1)]
    p += ac(0, y + 0.3)
put(p, X); solid(X, F0 - 0.9, w, 2.8)

# Beyond both ends the street goes on.
for s, c in ((-1, "#b9c8e6"), (1, "#e6b9c4")):
    for i in range(4):
        x = s * (28.9 + i * 5.0); q = block(4.9, 9.5 + i, (c, "#d9cbe8", "#c4dcd4", "#e8d4b9")[i], WHITE) + glass(0, 4.2, 1.9, 0.45, WARM[i], DARK, 2) + [r for f in range(3) for k in range(3) for r in window(-1.5 + k * 1.5, 3.5 + f * 2.2, 1.0, 1.3, f * 3 + k + i, WHITE, 1, False)]
        put(q, x)

# ---------- the crossing ----------
for s in (-1, 1): solid(s * 4.3, -8.0, 2.0, 7.0)
# A lamp for those who walk at each corner, with a button by the near one. The little figures light up in code.
def signal(btn=False):
    p = [C(0.045, 2.75, 0, 0, 0, STEEL, n=8), C(0.11, 0.1, 0, 0, 0, STEEL, n=10), B(0.34, 0.66, 0.2, 0, 2.05, 0.08, "#3a3a5c", r=0.04)]
    return p + ([B(0.17, 0.3, 0.12, 0, 0.92, 0.07, "#ffd45e", r=0.03), C(0.05, 0.03, 0, 1.05, 0.13, "#ff5f7a", n=12, e=[90, 0, 0], g="glow")] if btn else [])
props.append(prop(signal(True), at=(-2.45, -3.55), block=[0.3, 0.3])); props.append(prop(signal(), at=(2.45, -4.45), block=[0.3, 0.3]))
tap("cross", "Cross together", "an-walk", (-2.45, 0, -3.55), (0.8, 2.7, 0.6), (-1.7, -3.3), "cross")
tap("screen", "Big screen", "an-screen", (0, 4.8, -13.6), (3.6, 4.4, 0.6), (0, -2.0), "screen")

# The far side: a bright glass front under the great screen, between two streets that lead away.
p = [B(4.4, 3.3, 1.6, 0, 0, -1.0, "#e6def4"), B(4.1, 2.2, 0.05, 0, 0.42, -0.18, "#ffe6bd", g="pane"), B(4.3, 0.42, 0.2, 0, 0, -0.14, "#5a508c")] + frame(0, 0.42, 4.1, 2.2, -0.14, "#5a508c", 0.08) + [B(0.06, 2.2, 0.06, -1.36 + i * 0.68, 0.42, -0.14, "#5a508c") for i in range(5)]
# Six stands with real clothes: gowns, short flared dresses and a coat, each with a neck, straps or sleeves and a belt.
def stand(kind, c, c2, x):
    y, z, sk = 0.62, 0.04, "#f3e2d6"; q = [C(0.022, 0.34, x, 0.44, z, "#5a508c", n=6), C(0.13, 0.03, x, 0.43, z, "#5a508c", n=9), C(0.035, 0.13, x, y + 1.0, z, sk, n=7), S(0.045, 0.025, 0.045, x, y + 1.14, z, "#c99a5a", n=7), S(0.125, 0.045, 0.075, x, y + 0.98, z, sk, n=9)]
    q += [L([[0.085, 0.6], [0.095, 0.7], [0.128, 0.84], [0.118, 0.93], [0.0, 0.94]], c, seg=10, p=(x, y, z)), C(0.093, 0.045, x, y + 0.585, z, c2, n=10)]
    if kind == 0: q += [L([[0.31, 0.0], [0.29, 0.03], [0.2, 0.28], [0.115, 0.52], [0.088, 0.61]], c, seg=11, p=(x, y - 0.12, z))] + [T(0.013, [[x + s * 0.08, y + 0.9, z + 0.07], [x + s * 0.075, y + 1.02, z]], c2, n=2) for s in (-1, 1)] + [S(0.05, 0.04, 0.03, x + 0.05, y + 0.62, z + 0.09, c2, n=6)]
    elif kind == 1: q += [L([[0.27, 0.0], [0.25, 0.03], [0.17, 0.2], [0.088, 0.36]], c, seg=11, p=(x, y + 0.25, z)), O(0.262, 0.016, x, y + 0.265, z, c2, n=12, e=[90, 0, 0])] + [S(0.07, 0.07, 0.065, x + s * 0.145, y + 0.9, z, c, n=7) for s in (-1, 1)]
    else: q += [C(0.19, 0.5, x, y + 0.1, z, c, top=0.1, n=10), B(0.012, 0.8, 0.01, x, y + 0.12, z + 0.17, c2, e=[-8, 0, 0])] + [T(0.045, [[x + s * 0.12, y + 0.92, z], [x + s * 0.2, y + 0.72, z + 0.02], [x + s * 0.2, y + 0.5, z + 0.05]], c, n=3) for s in (-1, 1)] + [S(0.075, 0.03, 0.06, x + s * 0.05, y + 0.96, z + 0.05, c2, n=6, e=[0, 0, s * -35]) for s in (-1, 1)]
    return q
p += [q for i, (k, c, c2) in enumerate(((0, "#ff7fb0", "#ffe3ee"), (1, "#4fa8e0", "#fff6ea"), (2, "#e8a93f", "#8a5a34"), (0, "#8f6fe0", "#ffd98a"), (1, "#2f9c84", "#ffd98a"), (0, "#e85a4f", "#fff1dc"))) for q in stand(k, c, c2, -1.7 + i * 0.68)]
p += [B(4.7, 0.2, 0.5, 0, 2.95, 0.0, WHITE), B(4.7, 0.07, 0.52, 0, 3.0, 0.02, "#ffd98a", g="neon"), H(3.4, 0, 1.4, 0.5, "#ffcf9a", 2.0, n=16)]
put(p, 0, -13.4)

# ---------- along the street ----------
# The map of Lantern Bay on a lit stand, in sight of where she arrives.
e = [38, 0, 0]
def on(x, v, w, h, c, g="glow", up=0.03, ball=False):
    """A piece on the tilted board: v runs up along it."""
    y, z = 0.86 + v * math.sin(math.radians(52 - 14)) , -v * math.cos(math.radians(38)); return S(w, 0.012, h, x, y + up, z, c, n=10, e=e, g=g) if ball else B(w, 0.012, h, x, y + up, z, c, e=e, g=g)
props.append(prop([C(0.07, 0.8, -0.3, 0, 0, "#5a508c", n=8), C(0.07, 0.8, 0.3, 0, 0, "#5a508c", n=8), B(0.9, 0.06, 0.3, 0, 0, 0, "#5a508c", r=0.02), B(1.06, 0.06, 0.8, 0, 0.83, 0, "#6f64b8", e=e, r=0.02), on(0, 0, 0.94, 0.68, "#cfeaff"), on(-0.18, 0.08, 0.2, 0.15, "#7fcf98", up=0.045, ball=True), on(0.2, -0.1, 0.18, 0.12, "#7fcf98", up=0.045, ball=True), on(0.24, 0.2, 0.11, 0.07, "#a8dcae", up=0.045, ball=True), on(-0.26, -0.2, 0.09, 0.06, "#a8dcae", up=0.045, ball=True), on(-0.18, 0.1, 0.05, 0.05, HOT, up=0.06, ball=True), on(0.2, -0.1, 0.04, 0.04, "#ffb03a", up=0.06, ball=True), on(0.02, 0.0, 0.3, 0.018, HOT, up=0.055), H(0.9, 0, 0.9, 0.1, "#bfe0ff", n=14)], at=(1.95, 1.0), block=[1.1, 0.6]))
tap("map", "Map", "map", (1.95, 0, 1.0), (1.1, 1.3, 0.7), (1.95, 1.75), "sheet:map")

# Ginkgo trees along the kerb: green, golden in autumn, blossoms (cherry) in spring, lights in winter.
def tree(leaf, k=0):
    p = [C(0.1, 1.9, 0, 0, 0, "#9a7a68", top=0.075, n=7), T(0.05, [[0, 1.7, 0], [0.25, 2.2, 0.05], [0.5, 2.5, 0.1]], "#9a7a68", n=3), T(0.045, [[0, 1.8, 0], [-0.2, 2.3, -0.05], [-0.42, 2.6, 0]], "#9a7a68", n=3), B(0.95, 0.03, 0.95, 0, 0.0, 0, "#8d84a8")]
    for x, y, z, r, c in ((0, 2.35, 0, 0.62, 0), (0.45, 2.3, 0.12, 0.44, 1), (-0.46, 2.35, 0.05, 0.46, 1), (0.12, 2.95, -0.05, 0.48, 2), (-0.2, 2.75, 0.25, 0.36, 0), (0.25, 2.6, 0.3, 0.32, 2)): p.append(S(r, r * 0.82, r * 0.9, x, y, z, leaf[c], n=9, g="sway"))
    return p
T_AT = [[x, 2.95] for x in (-24.2, -16.4, -12.0, -8.3, 6.9, 10.6, 18.5, 23.0)]
for se, leaf in (("spring", ("#ffc4d8", "#ffdbe6", "#ffb0cc")), ("summer", ("#7fc08a", "#93cf96", "#6bb07c")), ("autumn", ("#f5c542", "#ffd968", "#eab038"))): props.append(prop(tree(leaf), many=T_AT, block=[0.4, 0.4], shadow=None, season=[se]))
bare = [C(0.1, 1.9, 0, 0, 0, "#9a7a68", top=0.075, n=7), B(0.95, 0.03, 0.95, 0, 0.0, 0, "#8d84a8")] + [T(0.04, [[0, 1.6 + i * 0.08, 0], [math.cos(i * 2.4) * 0.3, 2.2 + i * 0.09, math.sin(i * 2.4) * 0.2], [math.cos(i * 2.4) * 0.6, 2.6 + i * 0.12, math.sin(i * 2.4) * 0.35]], "#9a7a68", n=3) for i in range(6)] + [S(0.045, 0.045, 0.045, math.cos(i * 2.4) * (0.15 + 0.5 * ((i * 0.618) % 1)), 1.9 + ((i * 0.37) % 1) * 1.4, math.sin(i * 2.4) * 0.35 + 0.05, ("#ffe9a8", "#fff6df", "#ffc6e0")[i % 3], n=5, g="glow") for i in range(34)]
props.append(prop(bare, many=T_AT, block=[0.4, 0.4], season=["winter"]))
# Tall street lamps with a round light, and strings of paper lanterns across the way in.
lamp = [C(0.05, 3.6, 0, 0, 0, "#5a508c", n=8), C(0.13, 0.16, 0, 0, 0, "#5a508c", n=10), T(0.03, [[0, 3.5, 0], [0, 3.85, 0], [0.28, 3.95, 0]], "#5a508c", n=4), S(0.17, 0.17, 0.17, 0.34, 3.62, 0, "#fff0c8", n=11, g="glow"), H(1.5, 0.34, 3.8, 0.1, "#ffd9a0", n=14)]
props.append(prop(lamp, many=[[x, 2.7] for x in (-19.2, -13.6, -7.1, 8.0, 12.2, 20.8)], block=[0.25, 0.25]))
# Benches and planters.
bench = [B(1.4, 0.07, 0.42, 0, 0.4, 0, WOOD, r=0.02), B(1.4, 0.07, 0.08, 0, 0.72, -0.2, WOOD, r=0.02), B(0.07, 0.4, 0.4, -0.55, 0, 0, "#5a508c"), B(0.07, 0.4, 0.4, 0.55, 0, 0, "#5a508c"), B(0.05, 0.4, 0.05, -0.55, 0.38, -0.2, "#5a508c"), B(0.05, 0.4, 0.05, 0.55, 0.38, -0.2, "#5a508c")]
props.append(prop(bench, many=[[-15.0, 2.75], [-3.95, 2.75]], block=[1.5, 0.5]))
taps.append({"id": "sit", "label": "Sit down", "icon": "seat", "at": [-3.95, 0, 2.75], "box": [1.5, 1.0, 0.5], "stand": [-3.95, 3.3], "act": "sit", "seat": {"p": [-3.95, 0.46, 2.72], "ry": 0}})
# The cat with headphones: bronze, everybody meets there.
cat = [C(0.42, 0.62, 0, 0, 0, "#d9cfe6", top=0.38, n=14), B(0.34, 0.12, 0.03, 0, 0.24, 0.4, "#e8b45a", r=0.02), S(0.24, 0.25, 0.22, 0, 0.6, -0.02, "#c98f5a", n=12), S(0.21, 0.19, 0.19, 0, 0.98, 0.04, "#d49a62", n=13), K(0.075, 0.15, -0.12, 1.3, 0.03, "#c98f5a", n=6), K(0.075, 0.15, 0.12, 1.3, 0.03, "#c98f5a", n=6), T(0.035, [[0.2, 0.68, -0.1], [0.38, 0.72, 0.0], [0.36, 0.9, 0.08]], "#c98f5a", n=5), S(0.022, 0.03, 0.012, -0.075, 1.16, 0.215, DARK, n=6), S(0.022, 0.03, 0.012, 0.075, 1.16, 0.215, DARK, n=6), S(0.016, 0.012, 0.012, 0, 1.115, 0.235, "#8a4a44", n=5), S(0.055, 0.09, 0.06, -0.09, 0.62, 0.16, "#d49a62", n=7), S(0.055, 0.09, 0.06, 0.09, 0.62, 0.16, "#d49a62", n=7), T(0.022, [[-0.215, 1.18, 0.03], [-0.2, 1.36, 0.03], [0, 1.45, 0.03], [0.2, 1.36, 0.03], [0.215, 1.18, 0.03]], HOT, n=5), C(0.075, 0.05, -0.235, 1.17, 0.03, HOT, n=10, e=[0, 0, 90]), C(0.075, 0.05, 0.235, 1.17, 0.03, HOT, n=10, e=[0, 0, 90])]
props.append(prop(cat, at=(CAT, F0 + 1.0), id="cat", block=[0.8, 0.8])); tap("cat", "Say hi", "an-cat", (CAT, 0, F0 + 1.0), (0.9, 1.6, 0.8), (CAT + 0.85, F0 + 1.6), "cat")

snow = [S(0.6, 0.12, 0.3, 0, -0.04, 0, "white", n=8), S(0.34, 0.16, 0.22, 0.3, -0.04, 0.06, "white", n=7)]
props.append(prop(snow, many=[[x, z, 0, k] for x, z, k in ((-20.0, 3.4, 1), (-12.2, 3.5, 0.8), (-6.6, -2.2, 0.8), (3.4, 3.5, 0.9), (12.2, 3.5, 1), (19.8, 3.4, 0.8), (7.3, -2.2, 0.7))], season=["winter"], block=False, shadow=False))
fall = [F("fan" if False else "leaf", 0.12, 0.13, 0.01, math.sin(i * 2.4) * (0.2 + i * 0.05), 0.02, math.cos(i * 2.4) * (0.1 + i * 0.03), ("#f5c542", "#ffd968", "#eab038")[i % 3], n=2, e=[-90, i * 50, 0]) for i in range(16)]
props.append(prop(fall, many=[[-10.6, 2.4], [-5.2, 2.3, 60], [5.6, 2.4, 30], [10.4, 2.3, 80], [16.4, 2.4, 20], [-16.6, 2.4, 10], [0.4, 3.1, 40]], season=["autumn"], block=False, shadow=False))
petals = [F("petal" if False else "leaf", 0.07, 0.08, 0.01, math.sin(i * 2.4) * (0.2 + i * 0.05), 0.02, math.cos(i * 2.4) * (0.1 + i * 0.03), ("#ffc4d8", "#ffe4ee", "#ffb0cc")[i % 3], n=2, e=[-90, i * 50, 0]) for i in range(18)]
props.append(prop(petals, many=[[-10.6, 2.4], [-5.2, 2.3, 60], [5.6, 2.4, 30], [10.4, 2.3, 80], [16.4, 2.4, 20], [-16.6, 2.4, 10], [0.4, 3.1, 40]], season=["spring"], block=False, shadow=False))

# At night the wet-looking stones give the colors of the signs back: long pools of light on the ground.
pools = [H(1.0, x, 0.02, z, c, d, n=12, flat=True) for x, z, c, d in ((-2.3, -3.6, "#4be3b0", 1.7), (2.35, -3.7, "#ff5fb4", 1.8), (0, -11.0, "#ff9ac4", 1.4), (-1.2, -7.4, "#ff7fc4", 2.4), (1.3, -8.0, "#6fd6ff", 2.4), (0.1, -5.6, "#ffb37a", 1.6))]
pools += [H(1.5, x, 0.02, F0 + 1.3, c, 1.1, n=12, flat=True) for x, c in ((-5.4, "#ffd27a"), (FLOWERS, "#ffe0a0"), (CAFE, "#ffcf8a"), (-20.2, "#a8c9ff"), (ARCADE - 1.9, "#ff7fd0"), (ARCADE + 1.9, "#6fd6ff"), (STAGE - 1.3, "#ff7fc4"), (STAGE + 1.3, "#8fa8ff"), (DUMP, "#ffb37a"))]
put(pools, 0, 0)

# ---------- ground ----------
PAVE, PAVE2, KERB, ROAD, ROAD2, LINE, TACT = "#e4dbe6", "#d3c8da", "#f6f0f6", "#77718f", "#827b9b", "#f4eef4", "#f2c65a"
ground = [{"r": [-70, -60, 70, 40], "c": "#8f88a6"}, {"r": [-70, -4.9, 70, 3.7], "c": PAVE, "c2": PAVE2, "pat": "avenue"}, {"r": [-70, -11.4, 70, -4.9], "c": ROAD}, {"r": [-70, -14.5, 70, -11.4], "c": PAVE}, {"r": [-6.5, -60, -2.4, -13], "c": ROAD}, {"r": [2.4, -60, 6.5, -13], "c": ROAD}, {"r": [-2.4, -14, 2.4, -11.4], "c": PAVE},
          {"r": [-70, -5.05, 70, -4.9], "c": KERB}, {"r": [-70, -11.4, 70, -11.25], "c": KERB}]
# Yellow raised stones show the way to people who cannot see it.
ground += [{"r": [-2.9, -4.75, 2.9, -4.5], "c": TACT}, {"r": [-26, 2.05, 26, 2.25], "c": TACT}, {"r": [-2.9, -11.75, 2.9, -11.5], "c": TACT}, {"r": [-1.8, -4.5, -1.6, 2.05], "c": TACT}]
# The stripes and the wet asphalt are made in src/world/asia/neon/wet.ts.
ground += [{"r": [-70, 3.7, 70, 3.92], "c": KERB}, {"r": [-70, 3.92, 70, 22], "c": ROAD}]

lamps += [{"at": [0, 3.0, 2.3], "col": "#ffc0a4", "r": 5.0}, {"at": [BEAUTY, 2.2, F0 + 1.2], "col": "#ffc0d6", "r": 4.6}, {"at": [ARCADE, 2.2, F0 + 1.2], "col": "#d9a8ff", "r": 4.8}, {"at": [0, 3.2, -8.0], "col": "#ff9fd0", "r": 6.0}, {"at": [-5.4, 2.2, F0 + 1.4], "col": "#ffd9a0", "r": 4.0}, {"at": [VX + 0.5, 1.6, F0 + 1.8], "col": "#dfe8ff", "r": 3.8},
          {"at": [STAGE, 3.0, F0 + 1.0], "col": "#ffa8dc", "r": 5.0}, {"at": [DRESS, 2.2, F0 + 1.3], "col": "#ffcf9a", "r": 4.6}, {"at": [FLOWERS, 2.2, F0 + 1.6], "col": "#ffe2ac", "r": 4.4}, {"at": [CAFE, 2.2, F0 + 1.4], "col": "#ffcf8a", "r": 4.6}, {"at": [-21.5, 2.4, F0 + 1.6], "col": "#ffd9b0", "r": 5.0}, {"at": [DUMP, 2.2, F0 + 1.6], "col": "#ffb98a", "r": 4.6}]
PLACE = {"id": "as-neon", "name": "Neon crossing", "icon": "as-lantern", "kind": "street", "area": [-26, -11.2, 26, 3.5],
         "view": {"tall": 8.6, "wide": 5.2, "pitch": 11, "y": 2.8, "portrait": {"tall": 12.4, "wide": 4.9, "pitch": 15, "y": 4.25}},
         "sky": {"haze": [14, 70, 0.72], "horizon": -60, "sun": [0.3, 0.44], "far": 110},
         "arrive": {"start": {"at": [0, 0.8], "face": 0}, "as-beauty": {"at": [BEAUTY, F0 + 1.35], "face": 0}, "as-arcade": {"at": [ARCADE, F0 + 1.35], "face": 0}, "as-dress": {"at": [DRESS, F0 + 1.35], "face": 0}},
         "ground": ground, "props": props, "taps": taps, "lamps": lamps}


def trim(parts):
    for q in parts:
        d = q.get("d", [1])[0]; cap = {"torus": 12 if d < 0.3 else 24, "ball": 5 if d < 0.08 else 7 if d < 0.18 else 12, "cyl": 6 if d < 0.09 else 9 if d < 0.25 else 22, "halo": 14}.get(q["s"])
        if cap and q.get("n", 99) > cap: q["n"] = cap


if __name__ == "__main__":
    for q in props: trim(q.get("parts") or [])
    print("beauty %.2f arcade %.2f stage %.2f dress %.2f flowers %.2f cafe %.2f dumplings %.2f cat %.2f" % (BEAUTY, ARCADE, STAGE, DRESS, FLOWERS, CAFE, DUMP, CAT))
    save(os.path.join(os.path.dirname(__file__), "../src/data/places/as-neon.json"), PLACE)
