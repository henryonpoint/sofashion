"""The night market of Lantern Bay: old shophouses under neon, two rows of lanterns, food stalls, folding tables. By day the same stalls sell flowers and fruit. Writes as-night. Run it alone: python3 tools/as_night.py
House fronts at z = F0, stalls at z = ST, customers in front of them, tables at z = TB. What belongs to one time of day is in props called day-… and eve-…; src/places/as-night.ts shows the right ones."""
import math, os, random
import townkit
from townkit import *

townkit.BASIC += ("as-bowl", "as-steam", "as-lantern") + tuple("ab-" + i for i in ("boba", "wok", "satay", "mango", "stall", "cat", "flowers", "fruit", "buns", "lychee", "lantern", "seat", "tea"))
R = random.Random(11)
F0, ST, TB = -4.15, -3.1, -0.45
props, taps, lamps = [], [], []
WOOD, WOOD2, WOOD3, IRON, CREAM = "#8a5a3c", "#a9724a", "#6b4330", "#4a4266", "#fff3dd"
PINK, CYAN, AMBER, LIME, RED, VIOLET = "#ff6fae", "#5fe0ee", "#ffc04d", "#9be86b", "#ff5a5f", "#b98bff"


def put(parts, x, z=F0, **k): props.append(prop(parts, at=(x, z), shadow=k.pop("shadow", False), block=k.pop("block", False), **k))
def solid(x, z, w, d): props.append(prop([B(0.05, 0.05, 0.05, 0, -0.2, 0, WOOD)], at=(x, z), block=[w, d], shadow=False))
def tap(id, label, icon, at, box, stand, act, **k): taps.append({"id": id, "label": label, "icon": icon, "at": list(at), "box": list(box), "stand": list(stand), "act": act, **k})


# ---------- signs: every word is a real one, drawn stroke by stroke on a field of ten ----------
GRASS = [[(1, 8.7), (9, 8.7)], [(3.3, 9.9), (3.3, 7.6)], [(6.7, 9.9), (6.7, 7.6)]]
WORDS = {
    "tea": GRASS + [[(5, 7.5), (3.4, 5.8), (0.7, 4.3)], [(5, 7.5), (6.6, 5.8), (9.3, 4.3)], [(2.7, 4), (7.3, 4)], [(5, 5.4), (5, 0.2)], [(3.3, 2.9), (1.7, 1.1)], [(6.7, 2.9), (8.3, 1.1)]],
    "flower": GRASS + [[(3.4, 7.2), (2.4, 5.2), (0.8, 3.5)], [(2.5, 5.2), (2.5, 0.2)], [(8.6, 5.7), (7, 4.4), (5.2, 3.5)], [(5.2, 7.2), (5.2, 1.4), (5.9, 0.6), (8.5, 0.6), (9.2, 2)]],
    "night": [[(5, 10), (5, 8.7)], [(0.8, 8.5), (9.2, 8.5)], [(3.2, 8), (2.2, 5.8), (0.7, 4.1)], [(2.3, 5.8), (2.3, 0.2)], [(5.8, 8), (5, 6.1), (3.7, 4.4)], [(5.3, 6.7), (8.3, 6.7), (7.1, 3.8), (5.3, 1.7), (3.4, 0.3)], [(5.6, 5.2), (6.6, 4.2)], [(4.8, 4.5), (6.6, 2.1), (9.4, 0.3)]],
    "market": [[(5, 10), (5, 8.6)], [(0.8, 8.4), (9.2, 8.4)], [(2, 6.2), (2, 1.5)], [(2, 6.2), (8, 6.2), (8, 1.8), (7, 1.6)], [(5, 8.4), (5, 0.1)]],
    "noodle": [[(2.6, 10), (2.6, 6.5)], [(0.9, 9), (4.3, 9)], [(1.1, 7.8), (4.1, 7.8)], [(0.5, 6.5), (4.6, 6.5)], [(2.3, 6.2), (1.7, 4.7), (0.4, 3.3)], [(1.9, 5.1), (3.9, 5.1), (2.7, 2.6), (0.4, 0.7)], [(1.4, 4), (2.8, 1.7), (4.4, 0.6), (9.7, 0.5)], [(4.9, 9.3), (9.7, 9.3)], [(7.3, 9.3), (6.9, 7.8)], [(5.2, 7.8), (5.2, 1.9)], [(5.2, 7.8), (9.4, 7.8), (9.4, 1.9)], [(6.6, 7.8), (6.6, 2.1)], [(8, 7.8), (8, 2.1)], [(6.6, 5.9), (8, 5.9)], [(6.6, 4), (8, 4)], [(5.2, 2.1), (9.4, 2.1)]],
    "man": [[(1, 9.2), (1, 5), (4.8, 5), (4.8, 9.2), (1, 9.2)], [(7.2, 9.9), (7.2, 3.4)], [(7.2, 6.8), (9.3, 6.8)], [(1.8, 3.6), (1.8, 0.8), (8.2, 0.8)]],
    "du": [[(8, 9.2), (2, 9.2), (2, 5.6), (8, 5.6)], [(0.6, 3.8), (9.4, 3.8)], [(5, 3.8), (5, 0.1)]],
}
def word(w, size, x, y, z, c, t=0.032):
    """Middle of the bottom at x, y."""
    k = size / 10; q = lambda a: [x + (a[0] - 5) * k, y + a[1] * k, z]
    return [T(t, [q(a), q(b)], c, n=1, g="neon") for s in WORDS[w] for a, b in zip(s, s[1:])]  # corner by corner: a rounded square would be another letter
def line(pts, size, x, y, z, c, t=0.03, closed=False):
    k = size / 10; return T(t, [[x + (a - 5) * k, y + b * k, z] for a, b in pts], c, n=2, g="neon", closed=closed)
def ringp(cx, cy, r, m=10, a0=0, a1=360): return [(cx + math.cos(math.radians(a0 + (a1 - a0) * i / m)) * r, cy + math.sin(math.radians(a0 + (a1 - a0) * i / m)) * r) for i in range(m + 1)]
def picture(kind, size, x, y, z):
    l = lambda p, c, t=0.03: line(p, size, x, y, z, c, t)
    if kind == "bowl": return [l([(1, 5), (9, 5), (8, 2.4), (6.6, 1), (3.4, 1), (2, 2.4), (1, 5)], RED), l([(3, 5.4), (4, 6.4), (5, 5.4), (6, 6.4), (7, 5.4)], AMBER)] + [l([(q, 7), (q + 0.5, 7.8), (q, 8.6), (q + 0.5, 9.5)], CREAM, 0.022) for q in (3, 4.8, 6.6)] + [l([(6.2, 5.8), (9.6, 9.4)], CYAN, 0.022)]
    if kind == "cup": return [l([(2.4, 8), (3.2, 0.6), (6.8, 0.6), (7.6, 8), (2.4, 8)], CYAN), l([(2, 8.5), (8, 8.5)], PINK), l([(5.4, 8.5), (6.4, 10.4)], AMBER)] + [l(ringp(a, b, 0.42, 5), PINK, 0.024) for a, b in ((4.1, 1.7), (5.2, 1.6), (6, 2.6), (4.6, 2.8))]
    if kind == "fish": return [l(ringp(4.2, 5, 3, 12, 25, 335) + [(9.2, 7.4), (8.6, 5), (9.2, 2.6), (6.9, 3.8)], CYAN), l(ringp(2.7, 5.6, 0.3, 5), AMBER, 0.022), l(ringp(3.2, 5, 1.8, 5, -50, 50), CYAN, 0.02)]
    if kind == "bloom": return [l([(5 + math.sin(i * math.pi / 15) * r, 5 + math.cos(i * math.pi / 15) * r) for i in range(31) for r in [3 + 1.5 * abs(math.sin(i * math.pi / 6))]], PINK), l(ringp(5, 5, 1.1, 8), AMBER)]
    if kind == "moon": return [l(ringp(5, 5, 4, 12, 60, 300) + ringp(7, 5, 3.4, 10, 270, 90)[1:], AMBER)]
    if kind == "bun": return [l([(1.2, 3), (1.5, 5.8), (3.5, 8), (5, 8.8), (6.5, 8), (8.5, 5.8), (8.8, 3), (7.6, 1.8), (2.4, 1.8), (1.2, 3)], CREAM), l([(5, 8.6), (5, 6.6)], PINK, 0.022), l([(4.6, 8.5), (3.4, 6.7)], PINK, 0.022), l([(5.4, 8.5), (6.6, 6.7)], PINK, 0.022)]
def frame(w, h, x, y, z, c, back="#3b3560", t=0.028):
    q = t * 1.7; return [B(w, h, 0.1, x, y, z - 0.08, back), B(w - 0.06, q, q, x, y + 0.03, z, c, g="neon", rep=[2, 0, h - 0.06 - q, 0]), B(q, h - 0.06, q, x - w / 2 + 0.05, y + 0.03, z, c, g="neon", rep=[2, w - 0.1, 0, 0])]
def glow(r, x, y, z, c, ry=None): return H(r, x, y, z, c, ry, n=14)


# ---------- houses, z = 0 is the wall ----------
TINT = ("#ffdf9c", "#ffd08c", "#5d5490", "#ffe9b8", "#8fd6e6", "#4b447f", "#ffc7a0")
def pot(x, y, z, k=1.0, c="#c9694a", leaf="#4f9d69"):
    return [C(0.11 * k, 0.17 * k, x, y, z, c, top=0.14 * k, n=7)] + [S(0.12 * k, 0.15 * k, 0.12 * k, x + dx * k, y + (0.13 + dy) * k, z + dz * k, l, n=6, g="sway") for dx, dy, dz, l in ((-0.09, 0, 0, leaf), (0.1, 0.03, 0.02, "#6db87c"), (0, 0.13, 0, leaf))]
def aircon(x, y, z=0.2): return [B(0.62, 0.42, 0.3, x, y, z, "#e9e6f0"), C(0.15, 0.02, x - 0.1, y + 0.21, z + 0.15, "#b8b4c9", n=9, e=[90, 0, 0]), B(0.05, 0.3, 0.02, x + 0.22, y + 0.06, z + 0.15, "#c9c5d6")]
def laundry(x, y, z, w, cols):
    p = [C(0.016, w, x - w / 2, y, z, "#d9c08c", n=4, e=[0, 0, -90])]
    for i, c in enumerate(cols):
        q = x - w / 2 + (i + 0.5) * w / len(cols)
        p += [B(0.26, 0.36, 0.02, q, y - 0.37, z, c, g="sway"), B(0.44, 0.14, 0.02, q, y - 0.16, z, c, g="sway")] if i % 2 == 0 else [B(0.13, 0.5, 0.02, q - 0.07, y - 0.5, z, c, g="sway"), B(0.13, 0.5, 0.02, q + 0.07, y - 0.5, z, c, g="sway")]
    return p
def window(x, y, w, h, t, fr, bars=2):
    return [B(w + 0.14, h + 0.14, 0.08, x, y - 0.07, 0.02, fr), B(w, h, 0.05, x, y, 0.06, t, g="pane"), B(0.04, h, 0.03, x - w / 2 + w / bars, y, 0.09, fr, rep=[bars - 1, w / bars, 0, 0] if bars > 2 else None), B(w, 0.04, 0.03, x, y + h * 0.66, 0.09, fr), B(w + 0.24, 0.07, 0.2, x, y - 0.12, 0.08, fr)]
def tong(w, n, c, c2, seed=0, base=3.1, fl=2.25):
    """A tenement: deep floors with window guards full of plants, cooling boxes and washing."""
    h = base + n * fl; p = [B(w, h, 3.2, 0, 0, -1.6, c), B(w + 0.12, 0.2, 3.3, 0, h, -1.6, c2)]
    for f in range(n):
        y = base + f * fl; p += [B(w + 0.06, 0.12, 0.34, 0, y - 0.06, 0.1, c2)]
        for i in range(2):
            x = (i - 0.5) * w * 0.48; s = seed + f * 3 + i * 5; p += window(x, y + 0.62, w * 0.33, 1.15, TINT[s % 7], CREAM, 3)
            if s % 3 == 0:  # a cage of thin bars with pots in it
                gw = w * 0.36; p += [B(gw, 0.05, 0.5, x, y + 0.34, 0.3, c2), B(gw, 0.04, 0.04, x, y + 1.0, 0.54, c2), B(0.025, 0.66, 0.025, x - gw / 2, y + 0.36, 0.54, c2, rep=[7, gw / 6, 0, 0])] + pot(x - gw * 0.28, y + 0.38, 0.36, 0.9) + pot(x + 0.05, y + 0.38, 0.34, 1.1, "#4c86b8", "#5fae5c") + pot(x + gw * 0.32, y + 0.38, 0.36, 0.8, "#e8b04a")
            elif s % 3 == 1: p += aircon(x + w * 0.07, y + 0.1) + ([B(w * 0.36, 0.06, 0.5, x, y + 1.9, 0.26, ("#ff8fa8", "#5fbfae", "#ffc860")[s % 2 + f % 2], e=[14, 0, 0])])
            else: p += laundry(x, y + 0.5, 0.5, w * 0.4, (["#ff9ebd", "#fffaf2", "#7fb8e8"], ["#ffd36a", "#8fd0b0", "#fffaf2"])[f % 2])
    return p, h
def shophouse(w, n, c, c2, seed=0, base=3.1, fl=2.5, shut="#3f8f86"):
    """A pastel shophouse: tall arched windows with louvred shutters, tiles and white plaster."""
    h = base + n * fl; p = [B(w, h, 3.2, 0, 0, -1.6, c)]
    for f in range(n):
        y = base + f * fl; p += [B(w + 0.08, 0.16, 0.3, 0, y - 0.1, 0.1, CREAM), B(w - 0.5, 0.3, 0.05, 0, y + 0.12, 0.02, c2), B(0.13, 0.13, 0.03, -w / 2 + 0.55, y + 0.18, 0.06, CREAM, e=[0, 0, 45], rep=[max(2, int(w / 0.55)), (w - 1.1) / (max(2, int(w / 0.55)) - 1), 0, 0])]
        for i in range(3):
            x = (i - 1) * w * 0.3; ww = w * 0.15; t = TINT[(seed + f * 2 + i * 3) % 7]
            p += [B(ww + 0.1, 1.35, 0.06, x, y + 0.6, 0.01, CREAM), F("half", ww + 0.14, ww * 0.62, 0.08, x, y + 1.93, 0.02, CREAM, n=6), B(ww, 1.3, 0.05, x, y + 0.62, 0.04, t, g="pane"), F("half", ww - 0.02, ww * 0.46, 0.05, x, y + 1.94, 0.06, t, n=6, g="pane")]
            for s in (-1, 1): p += [B(ww * 0.5, 1.3, 0.05, x + s * (ww * 0.78), y + 0.62, 0.09, shut), B(ww * 0.4, 0.035, 0.02, x + s * (ww * 0.78), y + 0.74, 0.12, CREAM, rep=[5, 0, 0.24, 0])]
        for s in (-1, 1): p.append(B(0.2, fl, 0.14, s * (w / 2 - 0.12), y, 0.06, CREAM))
    p += [B(w + 0.16, 0.3, 0.44, 0, h, 0, CREAM), F("half", w * 0.44, 0.7, 0.16, 0, h + 0.3, 0.02, CREAM, n=8), S(0.16, 0.16, 0.06, 0, h + 0.42, 0.12, c2, n=8), B(w, 0.7, 2.6, 0, h, -1.9, "#c96a4e", e=[-14, 0, 0])]
    return p, h
def slim(w, n, c, c2, seed=0, base=3.1, fl=2.0):
    """A narrow new building: bands of glass, one color of light on each floor."""
    h = base + n * fl; p = [B(w, h, 3.0, 0, 0, -1.5, c), B(w * 0.8, 0.6, 1.4, 0, h, -1.4, c2), C(0.03, 1.4, w * 0.2, h + 0.6, -1.2, IRON, n=4)]
    for f in range(n):
        y = base + f * fl; p += [B(w * 0.84, 1.3, 0.06, -w * 0.02, y + 0.3, 0.03, TINT[(seed + f * 4) % 7], g="pane"), B(0.045, 1.3, 0.05, -w * 0.42, y + 0.3, 0.06, c2, rep=[6, w * 0.16, 0, 0]), B(w, 0.1, 0.24, 0, y + 0.12, 0.08, c2)]
        if (seed + f) % 2: p += [B(w * 0.84, 0.05, 0.05, 0, y + 0.72, 0.42, c2), B(0.03, 0.5, 0.03, -w * 0.42, y + 0.22, 0.42, c2, rep=[9, w * 0.105, 0, 0])] + pot(w * 0.24, y + 0.22, 0.26, 1.1)
    return p, h
def shutter(w, x, c, c2):
    """A shop that is closed for the night: a rolled down front."""
    return [B(w, 2.35, 0.06, x, 0, 0.03, c), B(w, 0.03, 0.03, x, 0.25, 0.06, c2, rep=[9, 0, 0.24, 0]), B(w + 0.2, 0.3, 0.24, x, 2.35, 0.08, c2), B(0.4, 0.05, 0.04, x, 0.1, 0.08, "#ffd98a")]


houses = [
    # x, width, maker
    (-26.6, 5.6, lambda: tong(5.6, 3, "#e8b7a0", "#c98d78", 2)), (-21.2, 5.0, lambda: shophouse(5.0, 2, "#9fd3c7", "#ffb7a0", 1, shut="#c76a6a")), (-16.2, 4.8, lambda: tong(4.8, 4, "#f0d08e", "#c9995a", 1)), (-12.1, 3.2, lambda: slim(3.2, 4, "#6f66a8", "#a79fd8", 1)),
    (-4.0, 4.0, lambda: shophouse(4.0, 2, "#f7a9b8", "#8fd0c0", 4)),
    (4.2, 4.6, lambda: tong(4.6, 3, "#a5c9e8", "#6d9cc4", 4)), (8.1, 3.0, lambda: slim(3.0, 4, "#c97a9e", "#f3b7cf", 2)), (12.2, 5.0, lambda: shophouse(5.0, 2, "#ffd9a0", "#7fc0c9", 2, shut="#4c7fb0")), (17.2, 4.8, lambda: tong(4.8, 4, "#d9b3dc", "#a57fb0", 0)), (22.4, 5.4, lambda: shophouse(5.4, 2, "#b7dc9e", "#ff9f8f", 5, shut="#e08a4a")), (27.6, 4.8, lambda: slim(4.8, 4, "#5f7fb8", "#9fc0ea", 3)),
]
for x, w, make in houses:
    p, h = make(); put(p + (shutter(w * 0.7, 0, ("#7fa6c4", "#d98f8f", "#8fb59a")[int(abs(x)) % 3], "#fff3dd") if -30 < x else []), x)

# ---------- the noodle bar: old dark wood, a deep tiled roof, a short curtain over the door ----------
NB = -8.0
nb = [B(4.9, 5.6, 3.2, 0, 0, -1.6, WOOD3), B(4.9, 0.5, 0.06, 0, 0, 0.03, "#5a3728")]
for y, d in ((2.72, 1.0), (5.5, 1.15)):  # two roofs of round tiles
    nb += [B(5.3, 0.1, d + 0.1, 0, y, d / 2 - 0.2, "#4d5478", e=[17, 0, 0]), C(0.05, d + 0.08, -2.55, y - 0.02, d / 2 - 0.2, "#6d76a0", n=5, e=[107, 0, 0], rep=[18, 0.3, 0, 0]), B(5.3, 0.1, 0.1, 0, y - 0.2, d - 0.18, "#39406a"), C(0.062, 0.05, -2.55, y - 0.15, d - 0.14, "#8088b4", n=6, e=[90, 0, 0], rep=[18, 0.3, 0, 0])]
nb += [B(5.2, 0.8, 2.2, 0, 5.7, -1.4, "#4d5478", e=[-12, 0, 0])]
# upstairs: paper windows behind thin wooden bars
nb += [B(4.3, 1.5, 0.05, 0, 3.55, 0.03, "#ffe2a6", g="pane"), B(0.045, 1.5, 0.04, -2.1, 3.55, 0.08, WOOD, rep=[22, 0.2, 0, 0]), B(4.4, 0.09, 0.1, 0, 3.48, 0.08, WOOD2), B(4.4, 0.09, 0.1, 0, 5.05, 0.08, WOOD2), B(4.4, 0.05, 0.06, 0, 4.3, 0.1, WOOD2)]
# the door in the middle, warm windows beside it
nb += [B(1.6, 2.2, 0.06, 0, 0, 0.02, "#ffdc96", g="pane"), B(0.06, 2.2, 0.05, 0, 0, 0.07, WOOD2), B(1.7, 0.09, 0.14, 0, 2.2, 0.06, WOOD2), B(0.045, 2.2, 0.03, -0.7, 0, 0.06, WOOD2, rep=[8, 0.2, 0, 0]), B(1.6, 0.04, 0.03, 0, 0.8, 0.07, WOOD2), B(0.05, 0.3, 0.05, 0.14, 0.95, 0.1, "gold")]
for s in (-1, 1): nb += [B(0.12, 2.5, 0.16, s * 0.88, 0, 0.06, WOOD2), B(1.2, 1.1, 0.05, s * 1.62, 0.95, 0.05, "#ffd488", g="pane"), B(1.3, 0.09, 0.2, s * 1.62, 0.86, 0.08, WOOD2), B(1.3, 0.09, 0.1, s * 1.62, 2.05, 0.08, WOOD2), B(0.04, 1.1, 0.03, s * 1.62 - 0.4, 0.95, 0.09, WOOD2, rep=[3, 0.4, 0, 0])]
for i in range(4): nb += [B(0.385, 0.56, 0.03, -0.6 + i * 0.4, 1.68, 0.2, "#2f5f9e", g="sway")]
nb += [C(0.02, 1.8, -0.9, 2.24, 0.2, "#d9c08c", n=4, e=[0, 0, -90]), O(0.13, 0.02, 0, 1.96, 0.225, CREAM, n=10), B(0.17, 0.03, 0.01, 0, 1.92, 0.225, CREAM), T(0.012, [[-0.07, 1.98, 0.225], [-0.03, 2.05, 0.225]], CREAM, n=2), T(0.012, [[0.03, 1.98, 0.225], [0.07, 2.05, 0.225]], CREAM, n=2)]
nb += pot(-1.05, 0, 0.5, 1.5, "#4c86b8") + pot(1.1, 0, 0.5, 1.7, "#c9694a", "#5fae5c")
nb += frame(1.0, 1.0, 1.95, 3.0, 0.98, AMBER) + word("noodle", 0.74, 1.95, 3.13, 1.0, CREAM, 0.018) + picture("bowl", 1.0, -1.7, 3.0, 1.0) + [glow(1.0, 1.95, 3.5, 1.04, "#ffb84d"), glow(0.8, -1.7, 3.4, 1.04, "#ff7a6a"), glow(1.4, 0, 1.3, 0.3, "#ffcf7a", 1.5)]
put(nb, NB, F0 + 0.014)


# ---------- lanterns ----------
def lantern(x, y, z, k=1.0, c="#ff4f4a", kind="round"):
    if kind == "round": return [S(0.24 * k, 0.21 * k, 0.24 * k, x, y - 0.44 * k, z, c, n=10, g="glow"), C(0.1 * k, 0.05 * k, x, y - 0.05 * k, z, "gold", n=7), C(0.1 * k, 0.05 * k, x, y - 0.49 * k, z, "gold", n=7), B(0.03 * k, 0.2 * k, 0.03 * k, x, y - 0.68 * k, z, "gold")]
    return [C(0.15 * k, 0.42 * k, x, y - 0.5 * k, z, c, n=9, g="glow"), C(0.1 * k, 0.05 * k, x, y - 0.09 * k, z, "#3b3148", n=7), C(0.1 * k, 0.05 * k, x, y - 0.54 * k, z, "#3b3148", n=7), O(0.152 * k, 0.009, x, y - 0.4 * k, z, "#c98d5a", n=9, e=[90, 0, 0], rep=[4, 0, 0.09 * k, 0])]
LC = ("#ff5548", "#ff8a3d", "#ffd257", "#ff6f9e")
def garland(x0, x1, y, z, drop=0.42, n=6, seed=0, kind="round", k=1.0):
    pts = sag(x0, y, z, x1, y, z, drop, n * 2); p = [T(0.012, pts, "#4a4266", n=2)]
    for i in range(n): q = pts[i * 2 + 1]; c = LC[(i + seed) % 4]; p += lantern(q[0], q[1], q[2], k * (1.12 if i % 2 else 0.92), c, kind); p.append(H(0.5 * k, q[0], q[1] - 0.24 * k, q[2] + 0.05, c, n=10))
    return p
for i, (a, b) in enumerate(((-24, -17.6), (-17.6, -10.8), (-10.8, -5.0), (-5.0, -2.3), (2.3, 5.4), (5.4, 11.0), (11.0, 17.4), (17.4, 24))):
    m = (a + b) / 2; put(garland(a - m, b - m, 4.75, 0, 0.5 if b - a > 4 else 0.25, 5 if b - a > 4 else 3, i), m, -2.2)
    put(bulbs((a - m, 5.3, 0), (b - m, 5.3, 0), 0.4, 13, ("#ffe3a0", "#fff3d0"), 0.05), m, -0.9)
# poles that hold them, thin and at the edge of the walk
for x in (-24, -10.8, -5.0, 5.4, 11.0, 24): put([C(0.05, 5.4, 0, 0, 0, IRON, n=6), S(0.09, 0.09, 0.09, 0, 5.38, 0, "gold", n=7), C(0.13, 0.2, 0, 0, 0, IRON, n=7)], x, -2.05 if abs(x) != 24 else -3.0, block=[0.2, 0.2])


# ---------- the lane in the middle: steps up the hill under lanterns, and the city beyond ----------
lane = []
for i in range(9): lane.append(B(3.9, 0.26 * (i + 1), 1.15, 0, 0, -2.2 - i * 1.1, ("#cfc3c9", "#bfb2bd")[i % 2]))
for s in (-1, 1):
    for i, (c, c2, h, tz) in enumerate((("#e39b86", "#c87e6a", 7.4, 1), ("#7fb7b0", "#5f9890", 9.0, 4), ("#e8c27c", "#c79c56", 8.2, 5))):
        z = -5.2 - i * 3.6; x = s * (3.1 - i * 0.28); lane += [B(2.6, h, 3.5, x, 0, z, c), B(2.8, 0.16, 3.6, x, h, z, c2)]
        for f in range(2): lane += [B(0.05, 1.0, 1.0, x - s * 1.32, 3.0 + i * 0.6 + f * 2.2, z + 0.4, TINT[(tz + f) % 7], g="pane"), B(0.3, 0.08, 1.3, x - s * 1.4, 2.8 + i * 0.6 + f * 2.2, z + 0.4, c2)] + pot(x - s * 1.42, 2.88 + i * 0.6 + f * 2.2, z + 0.2, 1.0)
    for i in range(4): lane += pot(s * 1.6, 0.26 * (i * 2 + 1), -2.1 - i * 2.2, 1.7 - i * 0.12, ("#c9694a", "#4c86b8", "#e8b04a", "#8f6fb8")[i], ("#4f9d69", "#6fae4f")[i % 2])
for i in range(5):
    z = -2.6 - i * 2.2; y = 3.7 + i * 0.62; lane += garland(-1.75, 1.75, y, z, 0.24, 3, i, k=0.95)
lane += [glow(2.6, 0, 3.6, -8.5, "#ffa85a", 2.2)]
put(lane, 0, F0 + 1.4)
# over the lane an arch of steel lattice with a neon sign, the way in to the market: "night market" in two words
STEEL, STEEL2 = "#3f6f86", "#6fa3b5"
arch = lambda r, q: [[math.sin(math.radians(t)) * r, 3.35 + math.cos(math.radians(t)) * q, 0] for t in range(-90, 91, 15)]
def bar(a, b, t, c):
    """A straight bar in the picture plane."""
    l = math.hypot(b[0] - a[0], b[1] - a[1]); m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; an = math.atan2(-(b[0] - a[0]), b[1] - a[1]); return B(t, l, t, m[0] + math.sin(an) * l / 2, m[1] - math.cos(an) * l / 2, a[2], c, e=[0, 0, math.degrees(an)])
gate = []
for s_ in (-1, 1):
    gate += [B(0.09, 3.4, 0.09, s_ * x, 0, 0, STEEL) for x in (1.72, 2.02)] + [B(0.36, 0.05, 0.06, s_ * 1.87, 0.3, 0, STEEL2, e=[0, 0, 38 * s_], rep=[8, 0, 0.4, 0]), B(0.6, 0.22, 0.42, s_ * 1.87, 0, 0, "#8f86a6"), B(0.44, 0.07, 0.16, s_ * 1.87, 3.32, 0, STEEL2)]
O1, O2 = arch(2.02, 2.05), arch(1.72, 1.72)
for i in range(12):
    for q in (O1, O2): gate.append(bar(q[i], q[i + 1], 0.07, STEEL))
    gate.append(bar(O1[i], O2[i + 1], 0.04, STEEL2) if i % 2 else bar(O2[i], O1[i + 1], 0.04, STEEL2))
for i in range(13): gate.append(S(0.05, 0.05, 0.05, O1[i][0] * 1.03, O1[i][1] + 0.03, 0.05, ("#ffe3a0", "#ff9ec4")[i % 2], n=6, g="glow"))
gate += [B(0.05, 1.0, 0.05, x, 4.7, 0, STEEL2) for x in (-1.0, 1.0)] + frame(3.3, 1.3, 0, 3.46, 0.18, AMBER, "#3a2c56", 0.034) + word("night", 1.0, -0.72, 3.6, 0.2, PINK, 0.04) + word("market", 1.0, 0.72, 3.6, 0.2, CYAN, 0.04) + [glow(1.1, -0.7, 4.1, 0.24, PINK), glow(1.1, 0.7, 4.1, 0.24, CYAN), glow(0.9, 0, 5.3, 0.1, "#ffc87a", 0.5)]
for i, x in enumerate((-1.2, -0.4, 0.4, 1.2)): gate += lantern(x, 3.44, 0.06, 0.8, LC[(i * 2 + 1) % 4]) + [H(0.42, x, 3.24, 0.14, LC[(i * 2 + 1) % 4], n=10)]
gate += picture("bowl", 0.62, 0, 4.62, 0.1)
put(gate, 0, -3.75); solid(-1.78, -3.75, 0.4, 0.4); solid(1.78, -3.75, 0.4, 0.4)
put([B(3.2, 0.1, 0.4, 0, -0.06, 0, "#bfb2bd")], 0, -3.95)


# ---------- signs that stick out over the street and stand on the fronts ----------
def blade(w, h, c, back="#3b3560"): return [B(0.5, 0.05, 0.05, -w / 2 - 0.2, h * 0.8, 0, IRON), B(0.5, 0.05, 0.05, -w / 2 - 0.2, h * 0.2, 0, IRON)] + frame(w, h, 0, 0, 0.06, c, back)
put(blade(1.0, 2.0, PINK) + word("tea", 0.78, 0, 1.06, 0.08, CREAM, 0.028) + picture("cup", 0.8, 0, 0.14, 0.08) + [glow(1.0, 0, 1.0, 0.12, PINK, 1.3)], 6.6, -3.3, y=None); props[-1]["at"] = [6.6, 4.6, -3.3]
put(blade(0.95, 1.95, LIME) + word("flower", 0.72, 0, 1.04, 0.08, CREAM, 0.026) + picture("bloom", 0.76, 0, 0.14, 0.08) + [glow(0.95, 0, 1.0, 0.12, LIME, 1.3)], -18.6, -3.3); props[-1]["at"] = [-18.6, 4.9, -3.3]
put(blade(0.95, 2.6, CYAN) + picture("bun", 0.72, 0, 1.78, 0.08) + word("man", 0.64, 0, 0.98, 0.08, AMBER, 0.026) + word("du", 0.64, 0, 0.2, 0.08, AMBER, 0.026) + [glow(1.0, 0, 1.3, 0.12, CYAN, 1.6)], 14.7, -3.3); props[-1]["at"] = [14.7, 4.5, -3.3]
put(picture("fish", 1.7, 0, 0, 0) + [glow(1.0, 0, 0.8, 0.04, CYAN)], -12.1, F0 + 0.3); props[-1]["at"] = [-12.1, 6.0, F0 + 0.3]
put(picture("moon", 1.3, 0, 0, 0) + picture("bowl", 1.1, 1.3, -0.2, 0) + [glow(1.2, 0.5, 0.5, 0.04, AMBER)], 8.0, F0 + 0.34); props[-1]["at"] = [7.6, 8.1, F0 + 0.34]
put(picture("bloom", 1.5, 0, 0, 0) + [glow(1.0, 0, 0.75, 0.04, PINK)], 22.3, F0 + 0.3); props[-1]["at"] = [22.3, 3.5, F0 + 0.62]


# ---------- the city behind: towers full of windows, green hills between them ----------
far = []
def tower(x, z, w, h, c, c2, seed):
    p = [B(w, h, w * 0.8, x, 0, z, c), B(w * 0.7, h * 0.06, w * 0.6, x, h, z, c2), C(0.08, h * 0.12, x, h * 1.06, z, c2, n=4)]
    cols = max(3, int(w / 0.85)); rows = int(h / 1.5)
    for r in range(rows):
        if r * 1.5 < (6 if abs(x) < 6 else 13): continue
        k = R.randint(1, 3); p.append(B(w / cols * 0.62, 0.62, 0.05, x - w / 2 + w / cols * (R.randint(0, 1) + 0.5), r * 1.5 + 0.6, z + w * 0.4 + 0.02, TINT[(seed + r * k) % 7] if (seed + r) % 4 else "#8fd6e6", g="pane", rep=[max(2, cols - R.randint(1, 2)), w / cols, 0, 0]))
    if seed % 3 == 0: p += [B(0.12, h * 0.8, 0.1, x + s * w * 0.48, h * 0.18, z + w * 0.4 + 0.04, (PINK, CYAN, VIOLET)[seed % 5 % 3], g="neon") for s in (-1, 1)]
    if seed % 3 == 1: p += [B(w * 1.02, 0.14, w * 0.82, x, h * q, z, (CYAN, VIOLET, AMBER)[seed % 3], g="neon") for q in (0.7, 0.85, 0.995)]
    return p
TC = (("#5d5a9c", "#7f7cc0"), ("#4f76a8", "#79a4d4"), ("#7a5b9a", "#a585c6"), ("#4b8a9a", "#74b6c2"), ("#8f6a94", "#bb93be"))
for i in range(19):
    x = -45 + i * 5.0 + R.uniform(-1, 1); far += tower(x, -19 - (i % 3) * 5, 3.4 + (i % 4) * 0.5, 16 + ((i * 7) % 5) * 2.6 + (i % 3) * 3, *TC[i % 5], i)
for x, k in ((-30, 1.2), (-9, 0.95), (13, 1.15), (34, 1.25)): far += [S(15 * k, 9 * k, 4, x, -9 * k * 0.9, -36, "#5f9e86", n=14), S(9 * k, 13 * k, 4, x + 6, -13 * k * 0.8, -38, "#4f8a7c", n=12)]
for q in range(4): props.append(prop([p for p in far if -50 + q * 25 <= p["p"][0] < -25 + q * 25], at=(0, 0), shadow=False, block=False))


# ---------- the stalls ----------
def stall(w, a, b, sign=None):
    """Posts, a striped roof with a wavy edge, a counter with boards. z = 0 is the middle, the front is at +0.55."""
    d = 1.15; n = round(w / 0.36); p = [C(0.035, 2.75, s * (w / 2 - 0.06), 0, z, "#e9e2f2", n=6) for s in (-1, 1) for z in (-0.5,)] + [C(0.035, 2.4, s * (w / 2 - 0.06), 0, 0.56, "#e9e2f2", n=6) for s in (-1, 1)]
    for i in range(n):
        x = -w / 2 - 0.08 + (i + 0.5) * (w + 0.16) / n; c = (a, b)[i % 2]; ww = (w + 0.16) / n; p += [B(ww, 0.04, d + 0.5, x, 2.52, 0.06, c, e=[14, 0, 0]), F("half", ww, 0.16, 0.03, x, 2.32, 0.85, c, n=4, e=[180, 0, 0])]
    p += [B(w - 0.1, 0.82, 0.62, 0, 0, 0.24, WOOD2), B(w - 0.14, 0.025, 0.02, 0, 0.2, 0.555, WOOD, rep=[4, 0, 0.17, 0]), B(w + 0.06, 0.07, 0.78, 0, 0.82, 0.26, "#e8c08a"), B(w * 0.5, 0.4, 0.03, 0, 0.26, 0.57, a), B(w * 0.5 - 0.08, 0.32, 0.03, 0, 0.3, 0.575, b)]
    return p
def hanging(w, kinds=("long",), cols=LC):
    p = []
    for i, x in enumerate((-w / 2 + 0.15, w / 2 - 0.15)): p += lantern(x, 2.28, 0.62, 0.85, cols[i % len(cols)], "long"); p.append(H(0.45, x, 2.02, 0.68, cols[i % len(cols)], n=10))
    return p + [H(1.3, 0, 1.5, 0.05, "#ffc676", 0.9, n=14)]
def shelf(w, a, seed):
    """On the back wall: jars, bowls and a plant, so that the wall behind her is never empty."""
    p = [B(w - 0.2, 0.05, 0.26, 0, 1.72, -0.86, "#e8c08a"), B(w - 0.2, 0.05, 0.26, 0, 2.1, -0.86, "#e8c08a")]
    for r, y in enumerate((1.77, 2.15)):
        for i in range(int((w - 0.3) / 0.27)):
            x = -w / 2 + 0.28 + i * 0.27; q = (i * 5 + r * 3 + seed) % 7; c = (a, "#fff3dd", "#7fc7c0", "#ffc860", "#ff9fb8", "#8fb0e8")[(i + r * 2 + seed) % 6]
            if q in (0, 3): p += [C(0.075, 0.2, x, y, -0.86, c, n=8), C(0.05, 0.05, x, y + 0.2, -0.86, "#8a5a3c", n=7)]
            elif q in (1, 5): p += [C(0.06, 0.05, x, y + j * 0.045, -0.86, c if j % 2 else "#fffaf2", top=0.1, n=9) for j in range(3)]
            elif q == 2: p += pot(x, y, -0.86, 0.62, c)
            else: p += [B(0.17, 0.15 + 0.04 * (q == 4), 0.13, x, y, -0.86, c), B(0.18, 0.04, 0.14, x, y + 0.06, -0.86, "#fffaf2")]
    return p
STALLS = {  # x, width, stripes, tap
    "flowers": (-20.0, 3.0, "#ff8fb0", CREAM), "satay": (-15.4, 3.0, "#ff6b57", "#ffe2b0"), "lantern": (-11.9, 2.1, "#8f7fe0", "#efe6ff"),
    "wok": (-3.7, 2.7, "#ffb13d", "#fff3dd"), "boba": (4.6, 2.9, "#5fc9c0", "#fff6ea"), "mine": (8.9, 2.9, "#ff7fae", "#fff3f7"), "mango": (13.6, 3.0, "#ffc83d", "#7cc48a"), "juice": (18.4, 2.9, "#7fb2f0", "#fff6ea"),
}
def board(k):
    """A painted picture on the board in front: what is sold here."""
    z, y = 0.595, 0.46; f = lambda sh, w, h, x, yy, c, **q: F(sh, w, h, 0.012, x, yy, z, c, n=6, **q); b = lambda w, h, x, yy, c, zz=0.0, **q: B(w, h, 0.012, x, yy, z + zz, c, **q); r = lambda a, x, yy, c, zz=0.0: S(a, a, 0.01, x, yy - a, z + zz, c, n=12)
    if k == "satay": return [q for i in (-1, 0, 1) for q in [b(0.4, 0.014, i * 0.0, y + i * 0.09, "#b98550")] + [r(0.034, -0.12 + j * 0.075, y + i * 0.09 + 0.007, ("#c8743a", "#a9562c")[j % 2], 0.008) for j in range(4)]]
    if k == "flowers": return [q for i in (-1, 0, 1) for q in [r(0.075, i * 0.24, y + 0.0, "#ffd9b0" if i else "#ffb7cf"), r(0.03, i * 0.24, y + 0.05, "#fff6ea", 0.008)]]
    if k == "lantern": return [q for i in (-1, 0, 1) for q in [r(0.08, i * 0.24, y, ("#ff5548", "#ffc93d", "#ff7fb0")[i + 1]), b(0.07, 0.02, i * 0.24, y + 0.075, "#b98550"), b(0.07, 0.02, i * 0.24, y - 0.095, "#b98550")]]
    if k == "wok": return [f("half", 0.32, 0.15, 0, y + 0.03, "#5b5678", e=[0, 0, 180]), b(0.2, 0.025, 0.24, y + 0.04, WOOD2, e=[0, 0, 18])] + [r(0.03, -0.1 + i * 0.066, y + 0.05 + 0.025 * (i % 2), ("#ffb13d", "#6db87c", "#ff7a6a", "#ffd36a")[i], 0.004) for i in range(4)]
    if k == "boba": return [q for i in (-1, 1) for q in [b(0.12, 0.17, i * 0.17, y - 0.1, ("#d9a271", "", "#c79be0")[i + 1]), b(0.15, 0.025, i * 0.17, y + 0.07, "#ff8fb8"), b(0.015, 0.1, i * 0.17 + 0.02, y + 0.09, "#5fc9c0")] + [r(0.014, i * 0.17 + d, y - 0.07, "#4a2f35", 0.008) for d in (-0.035, 0, 0.035)]]
    if k == "mine": return [f("heart", 0.2, 0.19, 0, y - 0.01, "#ff7fae"), f("star", 0.13, 0.13, -0.26, y, "#ffc93d"), f("star", 0.13, 0.13, 0.26, y, "#ffc93d")]
    if k == "mango": return [q for i in (-1, 0, 1) for q in [S(0.085, 0.065, 0.01, i * 0.24, y - 0.07, z, "#ffb01f", n=12), S(0.035, 0.014, 0.01, i * 0.24 + 0.05, y + 0.05, z + 0.004, "#5fae5c", n=6)]]
    return [q for i in (-1, 0, 1) for q in [b(0.1, 0.15, i * 0.22, y - 0.09, ("#ff8a3d", "#ff5f7a", "#8fc75f")[i + 1]), b(0.012, 0.09, i * 0.22 + 0.02, y + 0.06, "#5a9bf0"), r(0.035, i * 0.22 - 0.05, y + 0.07, ("#ffb352", "#ff8fa3", "#b6e08a")[i + 1], 0.004)]]
for k, (x, w, a, b) in STALLS.items():
    put(stall(w, a, b) + hanging(w) + (shelf(w, a, int(abs(x))) if k != 'lantern' else []) + board(k), x, ST); solid(x, ST + 0.24, w + 0.1, 0.8)
    lamps.append([x, 2.0, ST + 0.9]) if False else None
    pass

T0 = 0.89  # top of a counter
def plate(x, y, z, r=0.17, c="#fffaf2"): return [C(r * 0.7, 0.025, x, y, z, c, top=r, n=12)]
def bucket(x, z, cols, k=1.0, y=0.0, pot_c="#9fb4c8", tall=0.34):
    p = [C(0.13 * k, 0.28 * k, x, y, z, pot_c, top=0.17 * k, n=9)]
    for i in range(9):
        a = i * 2.4; r = 0.055 * math.sqrt(i) * k; c = cols[i % len(cols)]; h = y + (0.28 + tall - r * 0.7) * k
        p += [S(0.07 * k, 0.055 * k, 0.07 * k, x + math.sin(a) * r * 1.35, h, z + math.cos(a) * r * 1.35, c, n=6, g="sway")]
        if i % 3 == 0: p.append(S(0.028 * k, 0.02 * k, 0.028 * k, x + math.sin(a) * r * 1.35, h + 0.09 * k, z + math.cos(a) * r * 1.35, "#ffd95e", n=5, g="sway"))
    return p + [K(0.17 * k, (tall + 0.02) * k, x, y + 0.24 * k, z, "#4f9d69", n=7, e=[180, 0, 0], g="sway") if False else C(0.09 * k, (tall - 0.02) * k, x, y + 0.27 * k, z, "#4f9d69", top=0.16 * k, n=8, g="sway")]
def pyramid(x, y, z, r, c, c2=None, n=3, leaf=None):
    p = [B(r * 2 * (n + 0.5), 0.09, r * 2 * (n + 0.2), x, y, z, "#d9a868")]
    for l in range(n):
        m = n - l
        for i in range(m):
            for j in range(m):
                if l == 0 and 0 < i < m - 1 and 0 < j < m - 1: continue
                q = (x + (i - (m - 1) / 2) * r * 2, y + 0.06 + l * r * 1.5, z + (j - (m - 1) / 2) * r * 2); p.append(S(r, r, r, *q, (c, c2 or c)[(i + j + l) % 2], n=7))
                if leaf and (i + j + l) % 2: p.append(B(r * 0.5, 0.012, r * 0.9, q[0], q[1] + r * 1.95, q[2], leaf, e=[0, 40 * i, 10]))
    return p
day, eve = {-1: [], 1: []}, {-1: [], 1: []}
def goods(to, x, parts, z=ST): to[-1 if x < 0 else 1] += move(parts, x=x, z=z)

# by day: flowers in the west, fruit in the east
FL = (("#ff6f91", "#ff9fb8"), ("#ffd257", "#ffb13d"), ("#ffffff", "#ffe9f0"), ("#b98bf0", "#8f6fd8"), ("#ff8a5a", "#ffc08a"), ("#7fb2f0", "#b8d4fa"))
def flowers(w, s=0, floor=True):
    p = []
    for i in range(5): p += bucket(-w / 2 + 0.32 + i * (w - 0.64) / 4, 0.28, FL[(i + s) % 6], 0.95, T0, ("#9fb4c8", "#e8d8c0")[i % 2], 0.3)
    if floor:
        for i in range(4): p += bucket(-w / 2 + 0.34 + i * (w - 0.68) / 3, 0.92, FL[(i * 2 + s + 1) % 6], 1.15, 0, ("#e8d8c0", "#9fb4c8")[i % 2], 0.3)
    return p
goods(day, -20.0, flowers(3.0, 0)); goods(day, -15.4, flowers(3.0, 2)); 
def fruit(s=0):
    a = (("#ff9a3d", "#ffb052", "#4f9d69"), ("#e8424f", "#ff6b6b", None), ("#ffd23d", "#ffc02e", "#6db87c"), ("#b6d94c", "#9cc93c", None), ("#d94f8f", "#e86fa6", "#8fc75f"), ("#ffb08a", "#ff8f7a", "#6db87c"))
    p = []
    for i in range(3): c = a[(i + s) % 6]; p += pyramid(-0.95 + i * 0.95, T0, 0.28, 0.1 if i % 2 else 0.115, c[0], c[1], 3, c[2])
    for i in range(3): c = a[(i + s + 3) % 6]; p += [B(0.84, 0.3, 0.6, -0.95 + i * 0.95, 0, 0.98, "#c98d5a"), B(0.86, 0.058, 0.62, -0.95 + i * 0.95, 0.25, 0.98, "#e0a870")] + [S(0.11, 0.11, 0.11, -0.95 + i * 0.95 + (q % 4 - 1.5) * 0.2, 0.24, 0.98 + (q // 4 - 1) * 0.19 + 0.0, c[q % 2], n=7) for q in range(12)]
    return p
goods(day, 13.6, fruit(0)); goods(day, 18.4, fruit(2))
def melon(x, y, z, r=0.2): return [S(r, r, r, x, y, z, "#3f8f4f", n=9), F("half", r * 1.8, r * 0.9, r * 0.9, x + r * 2.1, y, z, "#ff5f6a", n=8), F("half", r * 2.0, r * 1.02, r * 0.86, x + r * 2.1, y - 0.01, z - 0.01, "#7cc46a", n=8)]
goods(day, 8.9, pyramid(-0.95, T0, 0.28, 0.1, "#ff9a3d", "#ffb052", 3) + pyramid(0.9, T0, 0.28, 0.1, "#ffd23d", "#ffc02e", 3) + melon(-0.52, T0, 0.16, 0.12))

# in the evening: something hot on every counter
def basket(x, y, z, n=3, r=0.21, lid=True):
    p = []
    for i in range(n): p += [C(r, 0.12, x, y + i * 0.13, z, "#e6bd80", n=14), O(r, 0.014, x, y + i * 0.13 + 0.12, z, "#b98550", n=14, e=[90, 0, 0])]
    return p + ([D(r, 0.07, r, x, y + n * 0.13, z, "#d9ab6a", n=12), S(0.03, 0.03, 0.03, x, y + n * 0.13 + 0.06, z, "#b98550", n=6)] if lid else [])
def skewer(x, y, z, c="#c9763a", ry=0): return [C(0.009, 0.42, x, y, z + 0.21, "#e8cf98", n=3, e=[-90, 0, 0])] + [S(0.032, 0.028, 0.04, x, y - 0.012, z - 0.12 + i * 0.075, (c, "#a9562c")[i % 2], n=6) for i in range(4)]
goods(eve, -20.0, [q for i in range(3) for q in basket(-1.05 + i * 0.5, T0, 0.24, 3 - i % 2, 0.21)] + [q for i in range(2) for q in plate(0.55 + i * 0.5, T0, 0.36, 0.2) + [S(0.055, 0.05, 0.055, 0.55 + i * 0.5 + math.sin(a) * 0.09, T0 + 0.02, 0.36 + math.cos(a) * 0.09, "#fff3e2", n=8) for a in (0, 1.26, 2.5, 3.8, 5.0)]])
grill = [B(1.7, 0.2, 0.46, 0, T0, 0.24, "#4a4560"), B(1.6, 0.03, 0.36, 0, T0 + 0.18, 0.24, "#ff7a3d", g="glow"), C(0.008, 0.46, -0.78, T0 + 0.225, 0.47, "#8f8aa5", n=3, e=[-90, 0, 0], rep=[14, 0.12, 0, 0])]
goods(eve, -15.4, grill + plate(1.2, T0, 0.34, 0.2) + [q for i in range(3) for q in skewer(1.1 + i * 0.08, T0 + 0.05, 0.34)] + [C(0.09, 0.08, -1.2, T0, 0.36, "#5f8fc0", top=0.12, n=10), C(0.1, 0.012, -1.2, T0 + 0.07, 0.36, "#b5682f", n=10)])
goods(eve, -3.7, plate(-1.0, T0, 0.36, 0.2) + [S(0.13, 0.08, 0.13, -1.0, T0, 0.36, "#ffd98a", n=9)] + [S(0.022, 0.018, 0.022, -1.0 + math.sin(i * 2.4) * 0.08, T0 + 0.12, 0.36 + math.cos(i * 2.4) * 0.07, ("#ff7a4d", "#6db87c", "#ff9fb0")[i % 3], n=5) for i in range(7)] + [C(0.07, 0.16, 1.05, T0, 0.36, "#e8455a", n=9), C(0.07, 0.16, 0.86, T0, 0.36, "#5f9c5f", n=9)])
mango = plate(-0.95, T0, 0.36, 0.22, "#8fd0b0") + [S(0.1, 0.07, 0.09, -1.03, T0 + 0.01, 0.36, "#fffdf4", n=9)] + [S(0.035, 0.022, 0.1, -0.89 + i * 0.045, T0 + 0.02 + i * 0.004, 0.36, "#ffb92e", n=7, e=[0, 14, 0]) for i in range(4)] + pyramid(0.95, T0, 0.28, 0.1, "#ffb92e", "#ffd04d", 3, "#5f9c5f") + [C(0.12, 0.2, 0.1, T0, 0.24, "#e6bd80", top=0.16, n=12), S(0.15, 0.07, 0.15, 0.1, T0 + 0.16, 0.24, "#fffdf4", n=10)]
goods(eve, 13.6, mango)
juice = []
for i, c in enumerate(("#ff8a3d", "#ff5f7a", "#ffd23d", "#a6d85f", "#b98bf0")): juice += [C(0.12, 0.34, -1.1 + i * 0.4, T0, 0.26, c, n=10), C(0.13, 0.03, -1.1 + i * 0.4, T0 + 0.34, 0.26, "#fffaf2", n=10), B(0.05, 0.05, 0.08, -1.1 + i * 0.4, T0 + 0.06, 0.4, "#fffaf2")]
goods(eve, 18.4, juice + [S(0.12, 0.12, 0.12, 1.02, T0, 0.3, "#7cc46a", n=9), C(0.05, 0.02, 1.02, T0 + 0.22, 0.3, "#fffdf4", n=8), C(0.01, 0.16, 1.05, T0 + 0.22, 0.3, PINK, n=3, e=[0, 0, -14])])
goods(eve, 8.9, basket(-1.05, T0, 0.24, 2) + basket(1.05, T0, 0.24, 3))
for s, nm in ((-1, "a"), (1, "b")):
    props.append(prop(day[s], at=(0, 0), id="day-" + nm, shadow=False, block=False)); props.append(prop(eve[s], at=(0, 0), id="eve-" + nm, shadow=False, block=False))

# the wok on its burner, always there; its food and flame are in the code
wok = [C(0.21, 0.1, 0, T0, 0, "#4a4560", n=12), C(0.18, 0.02, 0, T0 + 0.09, 0, "#ff9a3d", n=10, g="glow"), L([[0.02, 0.0], [0.15, 0.025], [0.25, 0.09], [0.31, 0.17], [0.295, 0.17], [0.23, 0.1], [0.14, 0.045], [0.0, 0.03]], "#5b5678", 18, (0, T0 + 0.12, 0))]
wok += [C(0.022, 0.34, 0.3, T0 + 0.27, 0, WOOD2, n=6, e=[0, 0, -76])]
props.append(prop(wok, at=(-3.7, ST + 0.24), id="wok", shadow=False, block=False))
# the tea counter: jars of tea, pearls, straws
tea = []
for i, c in enumerate(("#b5682f", "#8fb85f", "#d98fc0")): tea += [C(0.13, 0.36, -1.12 + i * 0.32, T0, 0.16, c, n=11), C(0.14, 0.05, -1.12 + i * 0.32, T0 + 0.36, 0.16, "#fffaf2", n=11), B(0.04, 0.05, 0.08, -1.12 + i * 0.32, T0 + 0.05, 0.31, "#8f8aa5")]
tea += [C(0.13, 0.12, 0.98, T0, 0.2, "#fffaf2", top=0.16, n=11), S(0.14, 0.05, 0.14, 0.98, T0 + 0.08, 0.2, "#4a2f35", n=10), C(0.06, 0.13, 1.28, T0, 0.2, "#fffaf2", n=8)] + [C(0.012, 0.28, 1.25 + (i % 3) * 0.03, T0 + 0.04, 0.17 + (i // 3) * 0.04, (PINK, CYAN, AMBER)[i % 3], n=4, e=[0, 0, 8 - (i % 3) * 8]) for i in range(6)]
put(tea, 4.6, ST)
# lanterns to choose from
lt = [q for i in range(4) for q in lantern(-0.72 + i * 0.48, 2.2 - 0.08 * (i % 2), 0.2, 0.8, ("#ffd257", "#ff6f9e", "#7fd0f0", "#a6d85f")[i], ("round", "long")[i % 2])] + [q for i in range(2) for q in lantern(-0.82 + i * 1.64, T0 + 0.5, 0.26, 0.85, ("#ff5548", "#ff8a3d")[i], "long")]
put(lt, -11.9, ST)
# her own stall says so: a star and a heart
put(frame(1.7, 0.62, 0, 2.72, 0.86, PINK, "#5b3aa8") + [F("star", 0.3, 0.3, 0.05, -0.5, 3.03, 0.88, "#ffd95e", n=2, g="glow"), F("heart", 0.32, 0.3, 0.05, 0, 3.03, 0.88, "#ff9ec4", n=4, g="glow"), F("star", 0.3, 0.3, 0.05, 0.5, 3.03, 0.88, "#ffd95e", n=2, g="glow"), glow(1.0, 0, 3.03, 0.92, PINK, 0.6)], 8.9, ST)


# ---------- tables ----------
def stool(x, z, c): return [C(0.17, 0.05, x, 0.43, z, c, n=10), C(0.022, 0.44, x - 0.12, 0, z - 0.12, c, n=4, e=[4, 0, -4]), C(0.022, 0.44, x + 0.12, 0, z - 0.12, c, n=4, e=[4, 0, 4]), C(0.022, 0.44, x - 0.12, 0, z + 0.12, c, n=4, e=[-4, 0, -4]), C(0.022, 0.44, x + 0.12, 0, z + 0.12, c, n=4, e=[-4, 0, 4])]
TABLES = ((-13.5, "#ff7a6a", "satay"), (-5.7, "#5fc0b4", "wok"), (11.35, "#ffc33d", "mango"), (18.6, "#7fb2f0", None), (6.9, "#b98bf0", None))
for x, c, _ in TABLES:
    tb = [C(0.5, 0.04, 0, 0.7, 0, "#fff6ea", n=20), O(0.5, 0.018, 0, 0.72, 0, "#b8b4c9", n=20, e=[90, 0, 0])] + [B(0.035, 0.98, 0.035, s * 0.02, -0.08, 0, "#b8b4c9", e=[0, a, s * 40]) for s in (-1, 1) for a in (45, -45)]
    tb += [C(0.05, 0.14, 0.02, 0.74, -0.04, "#e8455a", n=8), C(0.014, 0.04, 0.02, 0.88, -0.04, "#fffaf2", n=5), C(0.05, 0.1, 0.14, 0.74, 0.03, "#fffaf2", n=8)] + [C(0.007, 0.2, 0.12 + i * 0.012, 0.78, 0.02 + (i % 2) * 0.02, "#c98d5a", n=3, e=[0, 0, 6 - i * 4]) for i in range(4)]
    tb += stool(0, -0.68, c) + stool(-0.82, -0.12, c) + stool(0.82, -0.12, c); put(tb, x, TB, shadow=True); solid(x, TB, 0.9, 0.8); solid(x, TB - 0.68, 0.3, 0.3); solid(x - 0.82, TB - 0.12, 0.3, 0.3); solid(x + 0.82, TB - 0.12, 0.3, 0.3)

# ---------- small things of the street ----------
crate = [B(0.7, 0.36, 0.5, 0, 0, 0, "#c98d5a"), B(0.72, 0.05, 0.52, 0, 0.08, 0, "#e0a870"), B(0.72, 0.05, 0.52, 0, 0.27, 0, "#e0a870"), B(0.6, 0.3, 0.46, 0.05, 0.36, 0, "#b97d4a"), B(0.62, 0.05, 0.48, 0.05, 0.58, 0, "#d9a066"), B(0.5, 0.06, 0.4, 0.05, 0.66, 0, "#ff9ebd", r=0.02)]
CAT = (2.75, -3.2); put(crate, *CAT, block=[0.7, 0.5], shadow=True)
c1, c2 = "#fffaf2", "#e8a05a"
cat = [S(0.15, 0.17, 0.12, 0, 0, 0, c1, n=9), S(0.115, 0.1, 0.1, 0, 0.26, 0.035, c1, n=9), S(0.063, 0.058, 0.036, 0.055, 0.33, 0.112, c2, n=6), S(0.09, 0.1, 0.05, -0.05, 0.08, -0.08, "#5b4a50", n=6), K(0.04, 0.08, -0.063, 0.425, 0.023, "#5b4a50", n=4), K(0.04, 0.08, 0.063, 0.425, 0.023, c2, n=4), T(0.026, [[0.115, 0.035, 0], [0.25, 0.023, 0.07], [0.275, 0.14, 0.115], [0.22, 0.2, 0.14]], "#5b4a50", n=4)]
cat += [S(0.016, 0.02, 0.012, s * 0.042, 0.345, 0.128, "ink", n=6) for s in (-1, 1)] + [S(0.013, 0.01, 0.012, 0, 0.318, 0.138, "#ff8fa8", n=5), S(0.04, 0.034, 0.058, -0.058, 0, 0.1, c1, n=6), S(0.04, 0.034, 0.058, 0.058, 0, 0.1, c1, n=6), O(0.085, 0.015, 0, 0.24, 0.022, "#e8485e", n=10, e=[90, 0, 0]), S(0.022, 0.022, 0.022, 0, 0.215, 0.11, "gold", n=6)]
props.append({"id": "cat", "at": [CAT[0] + 0.05, 0.72, CAT[1] + 0.02], "block": False, "shadow": False, "parts": cat})
# a little cart with plants, and a scooter with a crate on its back
sc = "#5fb8b0"; scooter = [C(0.2, 0.09, x, 0, 0.045, "#3a3552", n=12, e=[90, 0, 0]) for x in ()] + [q for x in (-0.55, 0.55) for q in ([C(0.2, 0.1, x, 0.2, -0.05, "#3a3552", n=12, e=[90, 0, 0]), C(0.1, 0.11, x, 0.2, -0.055, "#d9d4e2", n=8, e=[90, 0, 0])])] + [B(0.62, 0.1, 0.3, 0.05, 0.24, 0, sc), B(0.5, 0.34, 0.3, -0.42, 0.34, 0, sc, r=0.08), B(0.5, 0.1, 0.26, -0.4, 0.68, 0, "#7a4a3a", r=0.04), B(0.09, 0.75, 0.32, 0.45, 0.28, 0, sc, e=[0, 0, 14], r=0.03), C(0.02, 0.5, 0.3, 1.02, 0, "#8f8aa5", n=5), B(0.05, 0.05, 0.6, 0.3, 1.04, 0, "#3a3552"), S(0.09, 0.09, 0.09, 0.37, 0.86, 0, "#fff3c4", n=8), B(0.42, 0.34, 0.36, -0.66, 0.8, 0, "#ffb13d"), B(0.44, 0.05, 0.38, -0.66, 1.1, 0, "#fff3dd")]
def dyed(parts, a, b): return [dict(q, c=b if q["c"] == a else q["c"]) for q in parts]
for x, c, ry in ((-22.9, sc, 0), (-17.7, "#ff8f7a", 62), (16.0, "#f2c14e", -62)): put(dyed(scooter, sc, c), x, -3.3 if not ry else -3.0, ry=ry or None, block=[1.5, 0.4] if not ry else [0.8, 1.2], shadow=True)
def box_of(x, y, z, c, w=0.62): return [B(w, 0.3, 0.42, x, y, z, c), B(w + 0.03, 0.05, 0.45, x, y + 0.03, z, "#e8c08a"), B(w + 0.03, 0.05, 0.45, x, y + 0.22, z, "#e8c08a")]
put(box_of(0, 0, 0, "#c98d5a") + box_of(0.04, 0.3, 0, "#5fa7a0") + box_of(-0.03, 0.6, 0.02, "#c98d5a", 0.5) + [S(0.09, 0.08, 0.09, -0.15 + i * 0.13, 0.86, 0.02 + 0.06 * (i % 2), ("#8fcf6a", "#6db87c", "#a6d85f")[i], n=7) for i in range(3)], 6.72, -3.35, block=[0.7, 0.5], shadow=True)
put(box_of(0, 0, 0, "#5fa7a0") + box_of(0.66, 0, 0.05, "#c98d5a") + box_of(0.3, 0.3, 0, "#d98f6a"), -1.0 - 1.6, -2.9, block=False, shadow=True) if False else None
def mural(kind):
    p = shutter(1.35, 0, ("#8fc7d8", "#f0b8a8", "#b7d8a8", "#e8cf98")[("sun", "cat", "flower", "fish").index(kind)], "#ffffff"); z = 0.09; r = lambda a, b_, x, y, c, zz=0.0: S(a, b_, 0.012, x, y - b_, z + zz, c, n=14)
    if kind == "sun": return p + [r(0.34, 0.34, 0.1, 1.55, "#ff9d5c"), r(0.26, 0.26, 0.1, 1.55, "#ffc46a", 0.008)] + [r(0.3, 0.09, -0.36 + i * 0.36, 0.98 - j * 0.17, ("#5f9fd0", "#ffffff", "#3f7fb8")[j], 0.01 * (j + 1)) for j in range(3) for i in range(3)]
    if kind == "cat": return p + [r(0.36, 0.3, 0, 1.15, "#fff6ea"), F("leaf", 0.26, 0.34, 0.012, -0.24, 1.44, z - 0.004, "#fff6ea", n=3, e=[0, 0, 22]), F("leaf", 0.26, 0.34, 0.012, 0.24, 1.44, z - 0.004, "#e8a05a", n=3, e=[0, 0, -22]), r(0.035, 0.05, -0.13, 1.18, "#4a3552", 0.01), r(0.035, 0.05, 0.13, 1.18, "#4a3552", 0.01), r(0.03, 0.02, 0, 1.07, "#ff8fa8", 0.012), r(0.06, 0.04, -0.23, 1.06, "#ffc0cc", 0.008), r(0.06, 0.04, 0.23, 1.06, "#ffc0cc", 0.008), B(0.5, 0.05, 0.012, 0, 0.8, z + 0.006, "#e8485e")]
    if kind == "flower": return p + [r(0.17, 0.17, math.sin(i * 1.257) * 0.23, 1.3 + math.cos(i * 1.257) * 0.23, "#ff8fb0") for i in range(5)] + [r(0.14, 0.14, 0, 1.3, "#ffd95e", 0.01), B(0.05, 0.6, 0.012, 0, 0.42, z - 0.005, "#4f9d69"), r(0.16, 0.06, 0.15, 0.7, "#6db87c")]
    return p + [r(0.36, 0.2, -0.05, 1.25, "#ff9a5c"), F("heart", 0.3, 0.3, 0.012, 0.38, 1.25, z - 0.004, "#ff9a5c", n=4, e=[0, 0, -90]), r(0.035, 0.035, -0.24, 1.3, "#ffffff", 0.01), r(0.018, 0.018, -0.24, 1.3, "#4a3552", 0.014)] + [r(0.05, 0.05, -0.45 + i * 0.08, 1.55 + i * 0.13, "#ffffff") for i in range(2)]
for x, kind in ((-22.9, "sun"), (-17.7, "flower"), (6.72, "cat"), (11.35, "fish"), (16.0, "sun"), (22.2, "cat")): put(mural(kind), x, F0 + 0.06)
put([q for i, x in enumerate((-0.5, 0, 0.5)) for q in pot(x, 0, (i % 2) * 0.12, 1.9 - 0.3 * (i % 2), ("#c9694a", "#4c86b8", "#e8b04a")[i], ("#4f9d69", "#6fae4f")[i % 2])], 22.0, -3.5, block=[1.4, 0.5], shadow=True)
put([q for i, x in enumerate((-0.35, 0.15)) for q in pot(x, 0, 0, 2.0 - 0.5 * i, ("#4c86b8", "#c9694a")[i])], 11.3, -3.55, block=[0.9, 0.4], shadow=True)
# the edge by the camera: crates of greens and folded signs, low
edge = [B(1.5, 0.18, 0.4, 0, 0, 0, "#c98d5a"), B(1.52, 0.048, 0.42, 0, 0.14, 0, "#e0a870")] + [S(0.12, 0.09, 0.11, -0.62 + i * 0.248, 0.13, 0.04 * (i % 2), ("#6db87c", "#4f9d69", "#a6d85f")[i % 3], n=6, g="sway") for i in range(6)] + [S(0.05, 0.05, 0.05, -0.6 + i * 0.4, 0.26, 0.08, ("#ff6f91", "#ffd257")[i % 2], n=5, g="sway") for i in range(4)]
props.append(prop(edge, many=[[x, 4.6] for x in (-21, -16.2, -10.4, -5.6, 5.2, 10.0, 15.4, 20.6)], block=False, shadow=False))

# ---------- seasons ----------
snow = [S(0.6, 0.1, 0.3, 0, -0.04, 0, "white", n=8), S(0.34, 0.14, 0.22, 0.3, -0.04, 0.06, "white", n=7)]
props.append(prop(snow, many=[[x, z, 0, k] for x, z, k in ((-23, -2.6, 1), (-17.7, -2.4, 0.8), (-9.9, -3.4, 0.7), (-1.5, 4.0, 0.9), (6.8, -2.5, 0.8), (11.6, 4.0, 1), (16, -2.6, 0.8), (21, -2.7, 1), (-12.4, 4.0, 1))], season=["winter"], block=False, shadow=False))
for x, k in [(v[0], v[1]) for v in STALLS.values()]: put([B(k + 0.1, 0.09, 1.5, 0, 2.62, 0.02, "#fbfdff", e=[14, 0, 0], r=0.03)], x, ST, season=["winter"])
petals = [F("leaf", 0.1, 0.12, 0.01, math.sin(i * 2.4) * (0.2 + i * 0.06), 0.02, math.cos(i * 2.4) * (0.1 + i * 0.03), "#fff", n=2, e=[-90, i * 50, 0]) for i in range(12)]
for se, cs in (("spring", ("#ffb7cf", "#ffd3e0")), ("autumn", ("#e8904a", "#f2b84f"))):
    q = [dict(a, c=cs[i % 2]) for i, a in enumerate(petals)]; props.append(prop(q, many=[[-9.8, 2.9, 30], [5.0, 2.8, 80], [18.6, 3.0, 20], [-18.8, 2.8, 10], [1.5, 3.4, 40]], season=[se], block=False, shadow=False))

# ---------- what she can do ----------
at = lambda k, y=0.9: (STALLS[k][0], y, ST + 0.35)
tap("map", "Map", "map", (2, 0, -1.4), (0.8, 2, 0.4), (2, -0.4), "sheet:map")
put([C(0.05, 1.5, 0, 0, 0, IRON, n=6), B(0.86, 0.62, 0.07, 0, 1.2, 0, "#c8443f"), B(0.76, 0.52, 0.03, 0, 1.25, 0.04, "#fff3dd"), B(0.18, 0.5, 0.02, 0.12, 1.26, 0.055, "#8fd0ea"), B(0.3, 0.2, 0.02, -0.18, 1.5, 0.055, "#9fd89a"), F("heart", 0.13, 0.13, 0.03, -0.1, 1.46, 0.07, "#ff5a92", n=4)], 2, -1.45, block=[0.5, 0.2], shadow=True)
tap("as-noodle", "Noodle bar", "as-steam", (NB, 0, -4), (1.5, 2.4, 0.3), (NB, -3), "go:as-noodle.start")
SZ = ST + 1.35
tap("boba", "Bubble tea", "ab-boba", at("boba", 0), (2.8, 2.3, 0.6), (4.6, SZ), "boba")
tap("wok", "Wok", "ab-wok", at("wok", 0), (2.6, 2.3, 0.6), (-3.7, SZ), "wok")
tap("mine", "My stall", "ab-stall", at("mine", 0), (2.8, 2.3, 0.6), (8.9, SZ), "stall")
tap("lantern", "Lanterns", "ab-lantern", at("lantern", 0), (2.0, 2.3, 0.6), (-11.9, SZ), "lantern")
tap("satay", "Satay", "ab-satay", at("satay", 0), (2.9, 2.3, 0.6), (-15.4, SZ), "satay")
tap("mango", "Mango rice", "ab-mango", at("mango", 0), (2.9, 2.3, 0.6), (13.6, SZ), "mango")
tap("buns", "Steamed buns", "ab-buns", at("flowers", 0), (2.9, 2.3, 0.6), (-20.0, SZ), "buns")
tap("juice", "Juice", "ab-lychee", at("juice", 0), (2.9, 2.3, 0.6), (18.4, SZ), "juice")
# by day the same four stalls sell flowers and fruit
for x in (-20.0, -15.4): tap("day-flowers" + ("" if x < -18 else "2"), "Flowers", "ab-flowers", (x, 0, ST + 0.35), (2.9, 2.0, 0.6), (x, SZ + 0.3), "flowers")
for x in (13.6, 18.4): tap("day-fruit" + ("" if x < 15 else "2"), "Fruit", "ab-fruit", (x, 0, ST + 0.35), (2.9, 2.0, 0.6), (x, SZ + 0.3), "fruit")
for x, c, k in TABLES:
    if k: tap("seat-" + k, "Sit down", "ab-seat", (x, 0.3, TB - 0.3), (1.5, 0.8, 0.6), (x, TB - 1.15), "seat")
tap("cat", "Cat", "ab-cat", (CAT[0] + 0.05, 0.7, CAT[1]), (0.6, 0.6, 0.5), (CAT[0], CAT[1] + 0.9), "cat")

# ---------- ground ----------
ground = [{"r": [-70, -50, 70, 40], "c": "#8f86a8"}, {"r": [-70, F0 - 0.3, 70, -2.0], "c": "#a79bb0", "c2": "#8d819c", "pat": "brick"}, {"r": [-70, -2.0, 70, 2.5], "c": "#b9b0c6", "c2": "#a49ab6", "pat": "tile"}, {"r": [-70, 2.8, 70, 4.9], "c": "#a79bb0", "c2": "#8d819c", "pat": "brick"},
          {"r": [-70, -2.06, 70, -1.94], "c": "#d9cdd8"}, {"r": [-70, 2.5, 70, 2.8], "c": "#756b8a"}, {"r": [-70, 4.9, 70, 5.1], "c": "#d9cdd8"}, {"r": [-70, 5.1, 70, 14], "c": "#7f7698"}]
# a drain runs along the street; its bars are thin boxes
props.append(prop([B(0.09, 0.012, 0.22, -5.85, 0.004, 0, "#4a4266", rep=[40, 0.3, 0, 0])], many=[[x, 2.65] for x in (-24, -12, 0, 12, 24)], block=False, shadow=False))
for x, z in ((-1.7, 1.7), (12.4, 1.4), (-17.2, 1.2)): put([C(0.36, 0.012, 0, 0.004, 0, "#6f6688", n=16), C(0.3, 0.014, 0, 0.004, 0, "#8a80a2", n=16), B(0.44, 0.004, 0.04, 0, 0.018, -0.12, "#6f6688", rep=[3, 0, 0, 0.12])], x, z)
# after the rain: puddles that hold the light, and long soft streaks below every lantern and stall
def puddle(x, z, k): put([S(0.62 * k, 0.006, 0.26 * k, 0, 0.004, 0, "#9fb0dc", n=14), S(0.4 * k, 0.006, 0.2 * k, 0.45 * k, 0.004, 0.08 * k, "#9fb0dc", n=12), S(0.3 * k, 0.004, 0.09 * k, -0.08 * k, 0.012, -0.05 * k, "#d3dcf6", n=10), H(0.6 * k, 0, 0.026, 0, "#ff9fc8" if k > 0.95 else "#8fdcf0", 0.22 * k, n=12, flat=True)], x, z)
for x, z, k in ((-1.35, 2.05, 0.8), (1.5, 1.9, 1.0), (-6.6, 1.8, 1.1), (6.3, 2.0, 0.9), (-10.4, 1.2, 0.9), (-19.4, 1.7, 1.1), (10.6, 1.9, 1.0), (15.6, 1.6, 1.1), (20.8, 1.9, 0.9)): puddle(x, z, k)
for i in range(46):
    x = -23.4 + i * 1.04 + R.uniform(-0.25, 0.25); z = R.uniform(-0.9, 1.7); c = ("#ff7f66", "#ffb45f", "#ffd97a", "#ff8fbe", "#7fdcf0")[(i * 3 + i // 4) % 5]
    q = prop([H(0.17 + 0.09 * (i % 3), 0, 0.02 + 0.0006 * (i % 7), 0, c, 1.15 + 0.35 * (i % 2), n=10, flat=True)], at=(x, z), block=False, shadow=False); props.append(q)
for x, z, a, c in ((-15.4, -1.7, 1.7, "#ffa056"), (-8, -2.4, 1.8, "#ffc86a"), (-3.7, -1.6, 1.6, "#ffb060"), (0, -2.6, 2.0, "#ff9fae"), (4.6, -1.7, 1.7, "#7fdcd8"), (8.9, -1.7, 1.7, "#ff8fc0"), (13.6, -1.7, 1.7, "#ffc860"), (18.4, -1.7, 1.7, "#8fb8ff"), (-20, -1.7, 1.7, "#ff9fc0")): put([H(a, 0, 0.018, 0, c, a * 0.5, n=16, flat=True)], x, z)
for k in ("satay", "wok", "boba", "mine", "mango", "juice", "flowers"): lamps.append({"at": [STALLS[k][0], 2.2, ST + 1.2], "col": "#ffb866", "r": 4.2})
lamps.append({"at": [NB, 2.4, -3.0], "col": "#ffb866", "r": 4}); lamps.append({"at": [0, 3.0, -3.0], "col": "#ff9f7a", "r": 4.5})
PLACE = {"id": "as-night", "name": "Night market", "icon": "as-bowl", "kind": "street", "area": [-24, -4, 24, 4],
         "view": {"tall": 7.6, "wide": 5.2, "pitch": 7, "y": 2.75, "portrait": {"tall": 9.6, "wide": 4.9, "pitch": 7.5, "y": 3.45}},
         "sky": {"haze": [22, 60, 0.5], "horizon": -45},
         "arrive": {"start": {"at": [0, 0.8], "face": 0}, "as-noodle": {"at": [NB, -2.4], "face": 0}},
         "ground": ground, "props": props, "taps": taps, "lamps": lamps}


def trim(parts):
    """Small round things need few sides."""
    for q in parts:
        d = q.get("d", [1])[0]; cap = {"torus": 8 if d < 0.3 else 18, "ball": 4 if d < 0.05 else 5 if d < 0.13 else 6 if d < 0.17 else 8 if d < 0.2 else 14, "cyl": 4 if d < 0.05 else 6 if d < 0.16 else 9 if d < 0.3 else 16, "halo": 6 if d < 0.4 else 8 if d < 1.2 else 12}.get(q["s"])
        if cap and q.get("n", 99) > cap: q["n"] = cap
        d = q["d"]; n = q.get("n", 8)
        # without the soft edge nobody sees at this size, a third of the faces are enough
        if q["s"] == "cyl" and d[0] < 0.3: top = d[2] if len(d) > 2 else d[0]; q.update(s="lathe", d=[n], pts=[[d[0], 0], [top, d[1]], [0, d[1]]]); q.pop("n", None)
        elif q["s"] == "torus" and d[0] < 0.3 and len(d) == 2 and q.get("e") == [90, 0, 0]: q.update(s="lathe", d=[n], pts=[[d[0] + d[1], -d[1]], [d[0] + d[1], d[1]]]); q.pop("e"); q.pop("n", None)

if __name__ == "__main__":
    for q in props: trim(q.get("parts") or [])
    out = os.path.join(os.path.dirname(__file__), "../src/data/places/as-night.json"); save(out, PLACE)
    import gzip; s = open(out, "rb").read(); print(len(props), "props", len(taps), "taps", len(s) // 1024, "KB", len(gzip.compress(s)) // 1024, "KB zipped")
