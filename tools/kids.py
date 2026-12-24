"""Children's rooms with grown-up taste: furniture, toys and pictures. Writes items-kids.json and colors-kids.json, then kids-looks.json.
In every color set: a the frame or wood, b linen, c the main fabric, d a small accent. The ways have the same order in all of them, so a room can be matched by number."""
import json, math, os
from festkit import *

S = Shop("kids", "kid-")
WAYS = ["natural", "blush", "coast", "walnut", "sage", "navy", "butter", "lilac"]
def ways(name, *rows): colors(name, **dict(zip(WAYS, rows)))
ways("kid", ["#dcbd92", "#faf4ea", "#a9bda0", "#d9997a"], ["#f7f0e8", "#fffaf4", "#e9bdb2", "#c98f7d"], ["#e6d8c0", "#fbfaf5", "#a5c3cf", "#e3c08f"], ["#95694a", "#f5ebdb", "#cb8058", "#4d7068"], ["#a3b598", "#faf5ea", "#e6c58a", "#d08a72"], ["#48658a", "#f6f3ea", "#b9cdda", "#d8a05a"], ["#f6efdf", "#fffaf0", "#f0d48a", "#8fb0a0"], ["#f4eeea", "#fffbf7", "#c9b9d9", "#e0a9a4"])
ways("kid-toy", ["#e0c39b", "#faf4ea", "#a9bda0", "#d9997a"], ["#e6cba8", "#fffaf4", "#e9bdb2", "#c98f7d"], ["#e6d8c0", "#fbfaf5", "#94b8c8", "#e3c08f"], ["#a87a56", "#f5ebdb", "#cb8058", "#4d7068"], ["#dcbd92", "#faf5ea", "#a3b598", "#e0b565"], ["#d2ac7d", "#f6f3ea", "#5f7fa3", "#d8a05a"], ["#e6cba8", "#fffaf0", "#f0cf7c", "#8fb0a0"], ["#e6cba8", "#fffbf7", "#bba9d0", "#e0a9a4"])
ways("kid-soft", ["#c9a27c", "#f3e6d3", "#a9bda0", "#5f4636"], ["#ecccc0", "#fff3ea", "#d59d8d", "#6b4a42"], ["#cfd9dc", "#fbfaf5", "#94b8c8", "#46545c"], ["#8f6145", "#ecd6b8", "#cb8058", "#3a2a22"], ["#e8dcc4", "#fffaf0", "#a3b598", "#54503f"], ["#b9b3ab", "#f6f3ea", "#5f7fa3", "#3a3f4a"], ["#f3ead6", "#fffaf0", "#f0cf7c", "#6b563c"], ["#d9cfe2", "#fffbf7", "#e0a9a4", "#5a4a63"])
ways("kid-glow", ["#dcbd92", "#fff3d6", "#a9bda0", "#d9997a"], ["#e6cba8", "#ffe8dc", "#e9bdb2", "#c98f7d"], ["#e6d8c0", "#fff8e8", "#a5c3cf", "#e3c08f"], ["#95694a", "#ffeccb", "#cb8058", "#4d7068"], ["#a3b598", "#fff3d6", "#e6c58a", "#d08a72"], ["#48658a", "#fff0cc", "#b9cdda", "#d8a05a"], ["#f6efdf", "#ffefc0", "#f0d48a", "#8fb0a0"], ["#f4eeea", "#fff0ea", "#c9b9d9", "#e0a9a4"])

W, L = "woodz", "linen"
STY = ["modern", "pastel", "boho", "cottage", "beachy", "classic", "bleached", "coastal", "soft", "farmhouse"]


def bar(x1, y1, x2, y2, z, t, c, dp=None, **k):
    """A straight piece of wood between two points of an upright plane."""
    n = math.hypot(x2 - x1, y2 - y1)
    return box(t, n, dp or t, (x1 + x2) / 2, (y1 + y2) / 2 - n / 2, z, c, r=0.008, e=[0, 0, -math.degrees(math.atan2(x2 - x1, y2 - y1))], **k)


def leg(x1, y1, z1, x2, y2, z2, a, c, **k): return tube(a, [[x1, y1, z1], [x2, y2, z2]], c, n=2, **k)


def cushion(w, h, th, x, y, z, c, lean=-18, ry=0, f=L, n=7): return P("pillow", [w, h, th], [x, y, z], c, e=[lean, ry, 0], n=n, f=f)


def bedding(w, l, y, z=0, f="linen", quilt="c", fold=True):
    """Mattress, pillows, and a cover turned back at the top. The head is at -z."""
    out = box(w, 0.2, l, 0, y, z, "b", r=0.05, f=L) + box(w + 0.03, 0.17, l * 0.7, 0, y + 0.05, z + l * 0.155, quilt, r=0.05, f=f)
    if fold: out += box(w + 0.036, 0.06, 0.2, 0, y + 0.172, z - l * 0.175, "b", r=0.028, f=L)
    return out + cushion(w * 0.62, 0.36, 0.17, 0, y + 0.12, z - l / 2 + 0.17, "b", -52)


def books(x, y, z, w, h=0.2, seed=0, d=0.13, flatten=False):
    out, u, i = [], x - w / 2, seed
    while u < x + w / 2 - 0.02:
        t = [0.024, 0.032, 0.02, 0.028, 0.036][i % 5]
        out += box(t - 0.002, h * [1, 0.86, 0.94, 0.78, 0.9][(i * 3) % 5], d, u + t / 2, y, z, "cbdcdb"[i % 6], r=0)
        u += t; i += 1
    return out


def bear(k=1.0, x=0, y=0, z=0, body="a", light="b", scarf="c", eye="d", f="boucle"):
    o = ball(0.13, 0, 0, 0, body, b=0.145, d=0.12, n=14, f=f) + ball(0.112, 0, 0.225, 0.012, body, b=0.1, d=0.1, n=14, f=f)
    o += ball(0.05, 0, 0.243, 0.095, light, b=0.038, d=0.038, n=10, f=f) + ball(0.017, 0, 0.283, 0.128, eye, b=0.012, n=6)
    for s in (1, -1):
        o += ball(0.042, s * 0.085, 0.375, 0, body, b=0.04, d=0.026, n=9, f=f) + ball(0.026, s * 0.085, 0.39, 0.02, light, b=0.024, d=0.012, n=8, f=f)
        o += ball(0.0105, s * 0.043, 0.316, 0.104, eye, n=6)
        o += ball(0.05, s * 0.135, 0.1, 0.045, body, b=0.085, d=0.05, e=[-30, 0, s * 32], n=9, f=f)
        o += ball(0.058, s * 0.085, 0.0, 0.13, body, b=0.055, d=0.09, n=10, f=f) + ball(0.034, s * 0.085, 0.02, 0.207, light, b=0.034, d=0.014, n=8, f=f)
    o += ringt(0.082, 0.02, 0, 0.232, 0.01, scarf, n=14, e=[90, 0, 0], f="velvet")
    return move(o, x, y, z, 0, k)


# --- beds
def house_bed():
    w, l, t = 1.12, 2.0, 0.06; X, Z = w / 2, l / 2; o = []
    for z in (-Z, Z):
        for s in (1, -1):
            o += box(t, 1.42, t, s * X, 0, z, "a", r=0.008, f=W) + bar(s * (X + 0.05), 1.36, 0, 1.92, z, t, "a", f=W)
        o += box(w, 0.05, t, 0, 1.36, z, "a", r=0.008, f=W)
    for y, x in ((1.86, 0), (1.36, X), (1.36, -X)): o += box(t, t, 2 * Z, x, y, 0, "a", r=0.008, f=W)
    for s in (1, -1): o += box(0.035, 0.2, 2 * Z, s * X, 0.14, 0, "a", r=0, f=W)
    o += box(w, 0.2, 0.035, 0, 0.14, Z, "a", r=0.008, f=W) + box(w, 0.52, 0.035, 0, 0.14, -Z, "a", r=0.008, f=W)
    o += bedding(w - 0.08, l - 0.08, 0.16) + cushion(0.36, 0.3, 0.13, 0.1, 0.38, -Z + 0.33, "d", -40)
    # A garland of flags along the ridge.
    pts = drape(2 * Z - 0.1, 0.1, 2); o += tube(0.005, [[X - 0.02, 1.36 + p[1], p[0]] for p in pts], "b", n=14)
    for i in range(8):
        u = -Z + 0.14 + i * 0.246; v = ((u + Z - 0.05) / (Z - 0.05)) % 1; o += flat("tri", 0.13, 0.15, 0.006, X - 0.02, 1.28 - 0.1 * (1 - (2 * v - 1) ** 2), u, "cdb"[i % 3], e=[0, 90, 0], f=L)
    return o
S.add("house-bed", "Little house bed", "rest", "floor", [1.24, 1.98, 2.08], "kid", house_bed(), "seat", STY, back=True, seats=[{"p": [0, 0.42, 0.1], "pose": "lie"}])

def bunk():
    w, l, t = 1.12, 2.0, 0.07; X, Z = w / 2, l / 2; o = []
    for x in (X, -X):
        for z in (Z, -Z): o += box(t, 1.86, t, x, 0, z, "a", r=0.014, f=W)
    for y in (0.16, 1.16):
        for s in (1, -1): o += box(0.035, 0.18, l, s * X, y, 0, "a", r=0, f=W)
        for z in (Z, -Z): o += box(w, 0.18, 0.035, 0, y, z, "a", r=0, f=W)
        o += move(bedding(w - 0.09, l - 0.09, y + 0.02), 0)
    for y in (1.5, 1.68):
        o += box(0.03, 0.06, l, -X, y, 0, "a", r=0, f=W) + box(0.03, 0.06, l * 0.62, X, y, -l * 0.19, "a", r=0, f=W)
        for z in (Z, -Z): o += box(w, 0.06, 0.03, 0, y, z, "a", r=0, f=W)
    o += box(w, 0.4, 0.03, 0, 0.36, -Z, "a", r=0, f=W) + box(0.03, 0.3, 0.05, X, 1.44, Z - 0.76, "a", r=0.006, f=W)
    for z in (Z - 0.12, Z - 0.6): o += box(0.045, 1.72, 0.05, X + 0.06, 0, z, "a", r=0.01, f=W)
    o += box(0.04, 0.035, 0.44, X + 0.06, 0.3, Z - 0.36, "a", r=0.01, f=W, rep=[5, 0, 0.29, 0])
    return o + cushion(0.36, 0.3, 0.13, 0.1, 0.4, -Z + 0.34, "d", -40) + cushion(0.32, 0.28, 0.12, -0.12, 1.4, -Z + 0.34, "d", -40)
S.add("bunk-bed", "Bunk bed", "rest", "floor", [1.32, 1.88, 2.08], "kid", bunk(), "seat", STY, back=True, seats=[{"p": [0, 0.42, 0.1], "pose": "lie"}])

def crib():
    w, l = 0.72, 1.3; X, Z = l / 2, w / 2; o = []
    for x in (X, -X):
        for z in (Z, -Z): o += lathe([[0, 0], [0.018, 0], [0.026, 0.12], [0.02, 0.2], [0.028, 0.26], [0.028, 0.9], [0.018, 0.94], [0.034, 0.985], [0.026, 1.02], [0, 1.03]], "a", seg=10, p=(x, 0, z))
    for z in (Z, -Z):
        for y in (0.28, 0.84): o += box(l, 0.045, 0.034, 0, y, z, "a", r=0.012, f=W)
        o += cyl(0.0095, 0.54, -X + 0.1, 0.31, z, "a", n=5, r=0.001, rep=[12, (l - 0.2) / 11, 0, 0])
    for x in (X, -X):
        for y in (0.28, 0.84): o += box(0.034, 0.045, w, x, y, 0, "a", r=0.012, f=W)
        o += cyl(0.0095, 0.54, x, 0.31, -Z + 0.1, "a", n=5, r=0.001, rep=[6, 0, 0, (w - 0.2) / 5])
    o += box(l - 0.05, 0.14, w - 0.05, 0, 0.32, 0, "b", r=0.04, f=L) + box(0.46, 0.05, w - 0.03, 0.34, 0.43, 0, "c", r=0.022, f="gingham")
    o += box(0.5, 0.5, 0.022, 0.32, 0.4, Z + 0.024, "c", r=0.01, f="gingham") + box(0.5, 0.022, 0.05, 0.32, 0.89, Z + 0.005, "c", r=0.01, f="gingham")
    return o + bear(0.72, -0.36, 0.46, -0.08, "d", "b", "c", "a")
S.add("crib", "Spindle crib", "rest", "floor", [1.38, 1.04, 0.82], "kid", crib(), "wobble", STY, back=True)

def canopy():
    o = ringt(0.27, 0.014, 0, 0, 0, "a", n=24, e=[90, 0, 0]) + lathe([[0.012, 0.4], [0.09, 0.3], [0.21, 0.09], [0.28, 0]], "b", seg=22, p=(0, 0, 0), f=L) + ball(0.028, 0, 0.385, 0, "a", n=8)
    # Long linen in soft folds, open at the front.
    rows = []
    for y, r, fold in ((0.012, 0.272, 0.0), (-0.12, 0.28, 0.35), (-0.5, 0.33, 0.8), (-1.0, 0.41, 1.0), (-1.45, 0.49, 1.15), (-1.74, 0.55, 1.35)):
        row = []
        for i in range(79):
            u = i / 78; a = math.radians(24 + 312 * u); wide = r * (1 + 0.085 * fold * math.cos(u * 26 * math.pi + 0.4)); row.append([math.sin(a) * wide, y, math.cos(a) * wide * (0.86 if y < -0.3 else 0.95 if y < -0.1 else 1)])
        rows.append(row)
    o += cloth(rows, "b", f=L)
    for i in range(14):
        a = 2 * math.pi * i / 14; o += ball(0.022, math.sin(a) * 0.285, -0.055, math.cos(a) * 0.285, "cd"[i % 2], n=7, f="boucle")
    return move(o, 0, -0.42, 0)
S.add("canopy", "Linen canopy", "wall", "hang", [1.16, 2.18, 0.96], "kid", canopy(), "wobble", STY)

# --- storage
def front_books():
    w, h, d = 1.0, 0.98, 0.36; o = []
    for s in (1, -1): o += box(0.03, h, 0.05, s * w / 2, 0, -d / 2 + 0.04, "a", r=0.012, f=W) + box(0.03, 0.5, d, s * w / 2, 0, 0, "a", r=0.03, f=W) + box(0.03, 0.4, d * 0.62, s * w / 2, 0.46, -d * 0.16, "a", r=0.03, f=W)
    o += box(w, h - 0.06, 0.018, 0, 0.03, -d / 2 + 0.03, "b", r=0.004)
    n = 0
    for r, (y, z) in enumerate(((0.06, 0.09), (0.36, 0.0), (0.66, -0.09))):
        o += box(w - 0.03, 0.022, 0.13, 0, y, z, "a", r=0.006, f=W) + box(w - 0.03, 0.05, 0.014, 0, y + 0.02, z + 0.06, "a", r=0.005, f=W)
        for i in range(4):
            c = "cdbdcdcb"[(n * 3 + r) % 8]; e = "bbcbbbdb"[(n * 3 + r) % 8]; k = [0.23, 0.2, 0.24, 0.21][(n + r) % 4]; x = -0.35 + i * 0.233; n += 1
            o += box(0.19, k, 0.018, x, y + 0.026, z - 0.005, c, r=0.004, e=[-9, 0, 0]) + flat(["moon", "heart", "leaf", "star", "flower", "cloud"][n % 6], 0.09, 0.09, 0.004, x, y + 0.026 + k * 0.6, z + 0.007 - k * 0.016, e, n=4, e=[-9, 0, 0])
    return o
S.add("book-shelf", "Picture book shelf", "table", "floor", [1.04, 1.0, 0.38], "kid", front_books(), "read", STY, back=True)

def toy_shelf():
    w, h, d = 1.3, 0.76, 0.38; o = box(w, 0.03, d, 0, h - 0.03, 0, "a", r=0.01, f=W) + box(w, 0.03, d, 0, 0.06, 0, "a", r=0.01, f=W) + box(w - 0.04, 0.03, d - 0.02, 0, 0.4, 0, "a", r=0.008, f=W) + box(w - 0.02, h - 0.1, 0.014, 0, 0.08, -d / 2 + 0.014, "b", r=0.003)
    for x in (-w / 2 + 0.015, -0.21, 0.21, w / 2 - 0.015): o += box(0.03, h - 0.08, d - 0.01, x, 0.07, 0, "a", r=0.008, f=W)
    for x in (w / 2 - 0.1, -w / 2 + 0.1): o += cyl(0.022, 0.06, x, 0, 0.1, "a", n=9) + cyl(0.022, 0.06, x, 0, -0.1, "a", n=9)
    for i, x in enumerate((-0.42, 0, 0.42)): o += box(0.34, 0.24, 0.31, x, 0.092, 0.02, "cbd"[i], r=0.03, f="cane") + box(0.1, 0.03, 0.012, x, 0.25, 0.178, "a", r=0.005)
    o += books(-0.44, 0.43, 0.02, 0.32, 0.22, 0, 0.16) + move(rainbow_toy(), 0, 0.43, 0.04, 0, 0.62) + move(blocks_small(), 0.42, 0.43, 0.04, 0, 0.9)
    return o
def rainbow_toy():
    o = []
    for i, c in enumerate("cdba"):
        o += ringt(0.2 - i * 0.045, 0.021, 0, 0.0, 0, c, n=16, arc=180, sc=[1, 1, 1.7])
    return o
def cube(k, x, y, z, c, mark=None, m="b", ry=0):
    o = box(k, k, k, 0, 0, 0, c, r=k * 0.09)
    if mark: o += flat(mark, k * 0.62, k * 0.62, 0.004, 0, k * 0.5, k / 2 + 0.001, m, n=4)
    return move(o, x, y, z, ry)
def blocks_small(): return cube(0.09, -0.06, 0, 0, "c", "star") + cube(0.09, 0.05, 0, 0.01, "d", "heart", ry=12) + cube(0.09, 0, 0.09, 0, "a", "moon", "c", ry=-10)
S.add("toy-shelf", "Low toy shelf", "table", "floor", [1.32, 0.78, 0.4], "kid", toy_shelf(), "wobble", STY, back=True, surfaces=[surf(0, 0.76, 0, 1.2, 0.34)])

def dresser():
    w, h, d = 1.1, 0.84, 0.48; o = box(w, h - 0.14, d, 0, 0.12, 0, "b", r=0.02) + box(w + 0.04, 0.035, d + 0.03, 0, h - 0.035, 0, "a", r=0.014, f=W)
    for x in (w / 2 - 0.08, -w / 2 + 0.08):
        for z in (0.16, -0.16): o += cyl(0.018, 0.14, x, 0, z, "a", top=0.026, n=9, f=None)
    for r in range(3):
        for s in (1, -1):
            y = 0.15 + r * 0.217; o += box(w / 2 - 0.045, 0.2, 0.02, s * (w / 4 - 0.004), y, d / 2 + 0.004, "c" if r == 2 else "b", r=0.012, f="fluted" if r == 2 else None) + ball(0.019, s * (w / 4 - 0.004), y + 0.082, d / 2 + 0.024, "a", n=8)
    # A changing mat on top, with its raised sides.
    o += box(0.64, 0.05, 0.4, -0.18, h, 0, "c", r=0.024, f="gingham")
    for z in (0.17, -0.17): o += P("cap", [0.036, 0.62], [-0.18, h + 0.055 - 0.31, z], "c", e=[0, 0, 90], f="gingham")
    return o
S.add("dresser", "Nursery dresser", "table", "floor", [1.16, 0.94, 0.54], "kid", dresser(), "wobble", STY, back=True, surfaces=[surf(0.36, 0.84, 0, 0.34, 0.38)])

def wardrobe():
    w, h, d = 1.0, 1.72, 0.52; o = box(w, h - 0.12, d, 0, 0.1, 0, "a", r=0.02, f=W) + box(w + 0.05, 0.05, d + 0.04, 0, h - 0.05, 0, "a", r=0.02, f=W)
    for x in (w / 2 - 0.07, -w / 2 + 0.07):
        for z in (0.18, -0.18): o += cyl(0.02, 0.12, x, 0, z, "a", top=0.028, n=9)
    for s, g in ((-1, "l"), (1, "r")):
        x = s * w / 4; o += box(w / 2 - 0.03, h - 0.5, 0.03, x, 0.42, d / 2 + 0.012, "b", r=0.012, g=g) + box(w / 2 - 0.12, h - 0.64, 0.012, x, 0.49, d / 2 + 0.026, "c", r=0.005, f="cane", g=g) + ball(0.018, s * 0.045, 1.02, d / 2 + 0.045, "d", n=8, g=g)
        o += box(w / 2 - 0.03, 0.25, 0.03, x, 0.14, d / 2 + 0.012, "b", r=0.012) + ball(0.018, x, 0.25, d / 2 + 0.036, "d", n=8)
    return o
S.add("wardrobe", "Little wardrobe", "table", "floor", [1.06, 1.74, 0.58], "kid", wardrobe(), "open", STY, back=True, hinge={"l": {"axis": "y", "to": -105, "at": [-0.485, 0, 0.26]}, "r": {"axis": "y", "to": 105, "at": [0.485, 0, 0.26]}})

def bench():
    w, d = 0.96, 0.42; o = box(w, 0.34, d, 0, 0.05, 0, "a", r=0.018, f=W) + box(w - 0.1, 0.24, 0.012, 0, 0.1, d / 2 + 0.002, "b", r=0.006, f="fluted") + box(w + 0.02, 0.03, d + 0.02, 0, 0.39, 0, "a", r=0.012, f=W, g="lid") + box(w - 0.03, 0.08, d - 0.03, 0, 0.415, 0, "c", r=0.036, f=L, g="lid")
    for x in (w / 2 - 0.06, -w / 2 + 0.06): o += box(0.06, 0.06, d - 0.05, x, 0, 0, "a", r=0.01, f=W)
    return o + cushion(0.34, 0.3, 0.12, -0.26, 0.48, -0.1, "d", -14) + cushion(0.3, 0.26, 0.11, 0.05, 0.48, -0.09, "b", -14, f="boucle")
S.add("toy-bench", "Toy box bench", "rest", "floor", [1.0, 0.8, 0.46], "kid", bench(), "seat", STY, back=True, seats=[{"p": [0.28, 0.5, 0.08], "pose": "sit"}])

def basket():
    o = lathe([[0, 0], [0.19, 0], [0.225, 0.08], [0.235, 0.2], [0.225, 0.31], [0.212, 0.31], [0.21, 0.2], [0, 0.2]], "a", seg=22, f="cane") + ringt(0.219, 0.014, 0, 0.31, 0, "a", n=22, e=[90, 0, 0])
    for s in (1, -1): o += ringt(0.05, 0.011, s * 0.225, 0.315, 0, "d", n=10, arc=180, e=[0, 90, 0], f="leather")
    o += bear(0.78, -0.05, 0.2, 0.0, "b", "b", "c", "d") + ball(0.08, 0.115, 0.2, 0.09, "c", n=14) + ringt(0.0805, 0.006, 0.115, 0.28, 0.09, "b", n=16) + ball(0.065, 0.1, 0.19, -0.09, "d", n=12, f="boucle")
    return o
S.add("basket", "Basket of toys", "small", "floor", [0.5, 0.58, 0.5], "kid-toy", basket(), "wobble", STY)

# --- tables and chairs
def play_table():
    o = lathe([[0, 0.45], [0.4, 0.45], [0.418, 0.462], [0.418, 0.478], [0.4, 0.49], [0, 0.49]], "a", seg=32, f="woody") + ringt(0.3, 0.02, 0, 0.44, 0, "a", n=24, e=[90, 0, 0])
    for a in (45, 135, 225, 315):
        s, c = math.sin(math.radians(a)), math.cos(math.radians(a)); o += leg(s * 0.24, 0.45, c * 0.24, s * 0.33, 0.012, c * 0.33, 0.021, "a")
    # Paper, pencils in a cup.
    o += box(0.24, 0.004, 0.18, -0.1, 0.49, 0.08, "b", r=0, e=[0, 14, 0]) + flat("heart", 0.09, 0.09, 0.003, -0.1, 0.497, 0.08, "d", n=5, e=[-90, 0, 14]) + cyl(0.036, 0.08, 0.17, 0.49, -0.1, "c", n=12)
    for i in range(5):
        a = i * 1.26; o += leg(0.17 + math.sin(a) * 0.012, 0.52, -0.1 + math.cos(a) * 0.012, 0.17 + math.sin(a) * 0.03, 0.625, -0.1 + math.cos(a) * 0.03, 0.0055, "dbcad"[i])
    return o + leg(-0.02, 0.499, 0.2, 0.09, 0.499, 0.15, 0.0055, "c")
S.add("play-table", "Round play table", "table", "floor", [0.86, 0.64, 0.86], "kid-toy", play_table(), "wobble", STY, under=True, surfaces=[surf(0.02, 0.49, -0.12, 0.26, 0.2)])

def chair():
    o = lathe([[0, 0.25], [0.15, 0.25], [0.16, 0.262], [0.155, 0.285], [0, 0.28]], "c", seg=20)
    for x in (0.1, -0.1):
        for z in (0.1, -0.1): o += leg(x, 0.255, z, x * 1.35, 0.01, z * 1.35, 0.014, "a")
    # A round-eared back.
    o += leg(0.09, 0.27, -0.12, 0.1, 0.44, -0.15, 0.011, "a") + leg(-0.09, 0.27, -0.12, -0.1, 0.44, -0.15, 0.011, "a")
    o += box(0.29, 0.13, 0.026, 0, 0.4, -0.152, "c", r=0.055)
    for s in (1, -1): o += cyl(0.05, 0.026, s * 0.095, 0.53 - 0.013, -0.152, "c", n=14, e=[90, 0, 0])
    return o
S.add("chair", "Bear-ear chair", "rest", "floor", [0.36, 0.6, 0.38], "kid", chair(), "seat", STY, tuck=True, seats=[{"p": [0, 0.28, 0.03], "pose": "sit"}])

def desk():
    w, d = 1.1, 0.52; o = box(w, 0.035, d, 0, 0.68, 0, "a", r=0.014, f=W) + box(w - 0.1, 0.1, d - 0.08, 0, 0.58, 0, "a", r=0.01, f=W)
    for s in (1, -1):
        o += box(0.46, 0.075, 0.016, s * 0.24, 0.593, d / 2 - 0.036, "b", r=0.008) + ball(0.015, s * 0.24, 0.615, d / 2 - 0.02, "d", n=8)
        for z in (0.17, -0.17): o += leg(s * 0.47, 0.6, z, s * 0.5, 0.012, z * 1.18, 0.02, "a")
    o += box(w, 0.025, 0.17, 0, 1.0, -d / 2 + 0.085, "a", r=0.008, f=W)
    for x in (w / 2 - 0.012, -w / 2 + 0.012, 0.12): o += box(0.022, 0.29, 0.16, x, 0.715, -d / 2 + 0.085, "a", r=0.006, f=W)
    return o + books(-0.36, 0.715, -0.18, 0.3, 0.21, 1, 0.12) + books(0.34, 0.715, -0.18, 0.18, 0.18, 4, 0.12) + box(0.3, 0.012, 0.22, -0.02, 0.716, 0.08, "c", r=0.004) + box(0.13, 0.01, 0.19, 0.045, 0.728, 0.08, "b", r=0.002) + box(0.13, 0.01, 0.19, -0.09, 0.728, 0.08, "b", r=0.002)
S.add("desk", "Homework desk", "table", "floor", [1.14, 1.04, 0.56], "kid", desk(), "read", STY, back=True, under=True, surfaces=[surf(0.38, 0.715, 0.08, 0.24, 0.26), surf(0, 1.025, -0.175, 0.96, 0.15)])

def desk_chair():
    o = box(0.4, 0.06, 0.38, 0, 0.4, 0.01, "c", r=0.028, f=L) + box(0.4, 0.02, 0.38, 0, 0.385, 0.01, "a", r=0.01, f=W)
    for s in (1, -1): o += leg(s * 0.15, 0.39, 0.15, s * 0.19, 0.01, 0.2, 0.016, "a") + leg(s * 0.15, 0.39, -0.14, s * 0.18, 0.01, -0.2, 0.016, "a") + leg(s * 0.16, 0.4, -0.16, s * 0.17, 0.74, -0.215, 0.014, "a")
    return o + box(0.42, 0.11, 0.026, 0, 0.64, -0.21, "a", r=0.03, f=W, e=[-8, 0, 0]) + box(0.36, 0.045, 0.02, 0, 0.53, -0.187, "a", r=0.015, f=W, e=[-8, 0, 0])
S.add("desk-chair", "Homework chair", "rest", "floor", [0.44, 0.78, 0.48], "kid", desk_chair(), "seat", STY, tuck=True, seats=[{"p": [0, 0.46, 0.04], "pose": "sit"}])

def nightstand():
    o = cyl(0.2, 0.03, 0, 0.47, 0, "a", n=24, r=0.01) + cyl(0.185, 0.02, 0, 0.17, 0, "a", n=24, r=0.006) + cyl(0.186, 0.15, 0, 0.32, 0, "c", n=24, r=0.01) + ball(0.016, 0, 0.38, 0.196, "a", n=8)
    for a in (45, 135, 225, 315): s, c = math.sin(math.radians(a)), math.cos(math.radians(a)); o += cyl(0.014, 0.47, s * 0.165, 0, c * 0.165, "a", n=8)
    return o + move(books(0, 0, 0, 0.14, 0.17, 2, 0.11), 0, 0.19, 0)
S.add("nightstand", "Drum nightstand", "table", "floor", [0.42, 0.5, 0.42], "kid", nightstand(), "wobble", STY, surfaces=[surf(0, 0.5, 0, 0.32, 0.32)])

# --- nooks
def teepee():
    o = []; R, H = 0.66, 1.42; top = 0.075; q = math.sqrt(0.5); b, t = R * q, top * q; sides = []
    for k in range(4): s, c = math.sin(math.radians(45 + 90 * k)), math.cos(math.radians(45 + 90 * k)); o += leg(s * (R + 0.02), 0.01, c * (R + 0.02), -s * 0.1, 1.72, -c * 0.1, 0.0155, "a")
    at = lambda u, v: [u * (b + (t - b) * v), 0.012 + (H - 0.012) * v, (b + (t - b) * v)]
    turn = lambda p, k: [[p[0], p[1], p[2]], [p[2], p[1], -p[0]], [-p[0], p[1], -p[2]], [-p[2], p[1], p[0]]][k]
    # Three sides in one piece, sagging a little between the poles.
    rows = []
    for j in range(8):
        v = j / 7; row = []
        for k in (1, 2, 3):
            for i in range(9):
                if i == 8 and k < 3: continue
                u = 1 - 2 * i / 8; w = at(u, v); sag = 1 - 0.075 * (1 - u * u) * math.sin(math.pi * min(1, v * 1.02)); row.append(turn([w[0], w[1], w[2] * sag], k))
        rows.append(row[::-1])
    o += cloth(rows, "b", 0.008, f=L)
    # The front: two curtains tied back to the poles.
    for s in (1, -1):
        rows = []
        for v, inner in ((0, 0.62), (0.14, 0.68), (0.3, 0.8), (0.38, 0.84), (0.46, 0.74), (0.6, 0.45), (0.76, 0.12), (0.88, 0.0), (1, 0.0)):
            row = []
            for i in range(9):
                u = 1 - (1 - inner) * i / 8; w = at(u * s, v); row.append([w[0], w[1], w[2] + 0.016 * math.sin(i * 1.57) * (1 - v) * (0.4 if 0.25 < v < 0.45 else 1)])
            rows.append(row if s < 0 else row[::-1])
        o += cloth(rows, "b", 0.008, f=L); w = at(0.92 * s, 0.38); o += ringt(0.045, 0.009, w[0], w[1], w[2], "d", n=12, e=[90, 0, 0], f="velvet") + ball(0.026, w[0] * 0.9, w[1] - 0.05, w[2] + 0.03, "d", n=8, f="boucle")
    o += lathe([[0, 0.01], [0.4, 0.01], [0.43, 0.045], [0.4, 0.08], [0, 0.09]], "c", seg=22, f="boucle") + cushion(0.34, 0.3, 0.13, -0.13, 0.08, -0.14, "d", -20) + cushion(0.28, 0.26, 0.12, 0.15, 0.08, -0.1, "b", -20, -14, f="gingham")
    return o + ringt(0.085, 0.012, 0, H - 0.01, 0, "d", n=14, e=[90, 0, 0], f="velvet")
S.add("teepee", "Linen teepee", "fun", "floor", [1.02, 1.74, 1.02], "kid", teepee(), "seat", STY, back=True, seats=[{"p": [0, 0.12, 0.1], "pose": "sit"}])

def nook():
    o = box(1.2, 0.2, 0.62, 0, 0, 0, "a", r=0.02, f=W) + box(1.16, 0.12, 0.58, 0, 0.19, 0, "c", r=0.05, f=L)
    o += box(0.04, 1.0, 0.6, -0.6, 0, 0, "a", r=0.02, f=W) + box(1.2, 0.035, 0.24, 0, 0.98, -0.18, "a", r=0.01, f=W) + box(0.04, 1.0, 0.6, 0.6, 0, 0, "a", r=0.02, f=W) + box(1.2, 1.0, 0.02, 0, 0, -0.3, "b", r=0.005)
    o += cushion(0.44, 0.4, 0.16, -0.36, 0.29, -0.16, "b", -16, 10, f="boucle") + cushion(0.38, 0.34, 0.14, -0.02, 0.29, -0.16, "d", -16) + cushion(0.42, 0.38, 0.16, 0.34, 0.29, -0.16, "c", -16, -10, f="gingham")
    return o + books(-0.36, 1.015, -0.18, 0.3, 0.2, 3) + move(box(0.2, 0.024, 0.15, 0, 0, 0, "d", r=0.003) + box(0.18, 0.022, 0.14, 0.004, 0.024, 0, "c", r=0.003), 0.3, 0.31, 0.12, 20)
S.add("nook", "Reading nook", "rest", "floor", [1.24, 1.24, 0.64], "kid", nook(), "seat", STY, back=True, seats=[{"p": [0.05, 0.33, 0.06], "pose": "sit"}], surfaces=[surf(0.2, 1.015, -0.18, 0.68, 0.2)])

def glider():
    o = box(0.62, 0.2, 0.62, 0, 0.24, 0.04, "c", r=0.09, f="boucle") + box(0.66, 0.66, 0.18, 0, 0.36, -0.26, "c", r=0.088, f="boucle", e=[-10, 0, 0]) + box(0.52, 0.14, 0.5, 0, 0.38, 0.1, "c", r=0.065, f="boucle")
    for s in (1, -1):
        o += box(0.15, 0.36, 0.62, s * 0.35, 0.26, 0.02, "c", r=0.07, f="boucle")
        o += tube(0.021, [[s * 0.3, 0.085, 0.46], [s * 0.3, 0.03, 0.24], [s * 0.3, 0.022, 0], [s * 0.3, 0.04, -0.24], [s * 0.3, 0.12, -0.5]], "a", n=12) + cyl(0.017, 0.24, s * 0.3, 0.03, 0.2, "a", n=8) + cyl(0.017, 0.24, s * 0.3, 0.03, -0.2, "a", n=8)
    return o + cushion(0.38, 0.26, 0.13, 0, 0.51, -0.12, "d", -18)
S.add("glider", "Cloud rocking chair", "rest", "floor", [0.88, 1.04, 1.0], "kid", glider(), "seat", STY, seats=[{"p": [0, 0.52, 0.12], "pose": "sit"}])

def pouf():
    o = lathe([[0, 0.02], [0.16, 0.0], [0.25, 0.07], [0.275, 0.15], [0.25, 0.24], [0.16, 0.295], [0, 0.29]], "c", seg=26, f="boucle")
    for i in range(10):
        a = 2 * math.pi * i / 10; s, c = math.sin(a), math.cos(a); o += tube(0.006, [[s * 0.03, 0.296, c * 0.03], [s * 0.17, 0.294, c * 0.17], [s * 0.256, 0.235, c * 0.256], [s * 0.28, 0.15, c * 0.28], [s * 0.25, 0.06, c * 0.25]], "b", n=6)
    return o + ball(0.03, 0, 0.28, 0, "d", b=0.014, n=9)
S.add("pouf", "Soft pouf", "rest", "floor", [0.56, 0.31, 0.56], "kid", pouf(), "seat", STY, seats=[{"p": [0, 0.29, 0], "pose": "sit"}])

# --- toys
def horse():
    o = []
    for s in (1, -1):
        o += tube(0.02, [[s * 0.13, 0.13, 0.45], [s * 0.13, 0.045, 0.26], [s * 0.13, 0.022, 0], [s * 0.13, 0.045, -0.26], [s * 0.13, 0.13, -0.45]], "a", n=14)
        o += leg(s * 0.075, 0.38, 0.14, s * 0.13, 0.05, 0.24, 0.026, "b") + leg(s * 0.075, 0.38, -0.14, s * 0.13, 0.05, -0.24, 0.026, "b")
    o += box(0.3, 0.02, 0.05, 0, 0.055, 0.29, "a", r=0.008) + box(0.3, 0.02, 0.05, 0, 0.055, -0.29, "a", r=0.008)
    o += P("cap", [0.115, 0.56], [0, 0.42 - 0.28, 0], "b", e=[90, 0, 0], f="velvet") + tube(0.075, [[0, 0.46, 0.19], [0, 0.6, 0.29], [0, 0.71, 0.33]], "b", n=6, f="velvet")
    o += ball(0.078, 0, 0.68, 0.35, "b", b=0.075, d=0.085, n=12, f="velvet") + ball(0.056, 0, 0.655, 0.44, "b", b=0.053, d=0.075, n=11, f="velvet") + ringt(0.063, 0.007, 0, 0.715, 0.415, "d", n=14)
    for s in (1, -1): o += cone(0.024, 0.075, s * 0.042, 0.8, 0.325, "b", n=8, e=[0, 0, -s * 12]) + ball(0.011, s * 0.07, 0.745, 0.39, "a", n=6) + tube(0.006, [[s * 0.062, 0.715, 0.42], [s * 0.1, 0.64, 0.28], [s * 0.05, 0.58, 0.12]], "d", n=8)
    o += leg(-0.16, 0.64, 0.29, 0.16, 0.64, 0.29, 0.013, "a")
    for i in range(8): a = i / 7; o += ball(0.034, 0, 0.8 - a * 0.27, 0.32 - a * 0.16 - 0.03 * math.sin(a * 3), "c", b=0.034, n=8, f="boucle")
    o += box(0.2, 0.035, 0.22, 0, 0.515, -0.02, "c", r=0.016, f="velvet") + box(0.245, 0.17, 0.1, 0, 0.36, -0.02, "c", r=0.04, f="velvet")
    return o + tube(0.028, [[0, 0.47, -0.26], [0, 0.5, -0.36], [0, 0.38, -0.44], [0, 0.26, -0.42]], "c", n=8, f="boucle")
S.add("rocking-horse", "Rocking horse", "fun", "floor", [0.36, 0.9, 1.0], "kid-toy", horse(), "wobble", STY)

def dollhouse():
    w, h, d = 0.8, 0.86, 0.32; t = 0.022; o = []; y0 = 0.05; e = 0.58
    o += box(w + 0.1, 0.03, d + 0.1, 0, 0.02, 0.02, "a", r=0.01, f=W) + box(w, e, 0.014, 0, y0, -d / 2, "b", r=0.002)
    for x in (w / 2, -w / 2): o += box(t, e, d, x, y0, 0, "a", r=0.004, f=W)
    for y in (y0, y0 + 0.28, y0 + e - t): o += box(w, t, d, 0, y, 0, "a", r=0.004, f=W)
    o += box(t * 0.8, 0.26, d, 0.06, y0 + 0.01, 0, "a", r=0.003) + box(t * 0.8, 0.27, d, -0.1, y0 + 0.29, 0, "a", r=0.003)
    for s in (1, -1): o += move(bar(s * (w / 2 + 0.05), y0 + e - 0.03, 0, h + 0.06, 0, 0.03, "c", d + 0.05), 0, 0, 0)
    for i in range(5): o += box(0.86 * (1 - (i + 0.5) / 5.4), 0.052, 0.012, 0, y0 + e + i * 0.05, -d / 2 + 0.004, "b", r=0)
    o += box(0.08, 0.17, 0.09, 0.24, 0.75, -0.05, "d", r=0.006) + ringt(0.05, 0.01, 0, 0.73, -d / 2 + 0.018, "a", n=14)
    # Rooms: papered walls and tiny furniture.
    o += box(0.42, 0.25, 0.004, -0.17, y0 + 0.022, -d / 2 + 0.01, "c", r=0, f="gingham") + box(0.46, 0.25, 0.004, 0.15, y0 + 0.3, -d / 2 + 0.01, "d", r=0, f="stripe")
    o += box(0.17, 0.05, 0.22, 0.24, y0 + 0.302, -0.02, "b", r=0.012) + box(0.175, 0.035, 0.14, 0.24, y0 + 0.33, 0.03, "c", r=0.012) + box(0.19, 0.12, 0.014, 0.24, y0 + 0.302, -0.135, "a", r=0.006)
    o += box(0.22, 0.05, 0.09, -0.2, y0 + 0.03, -0.06, "d", r=0.018) + box(0.22, 0.1, 0.035, -0.2, y0 + 0.03, -0.11, "d", r=0.015) + cyl(0.05, 0.05, -0.18, y0 + 0.022, 0.07, "b", n=12) + cyl(0.075, 0.004, -0.18, y0 + 0.022, 0.06, "b", n=16)
    o += box(0.1, 0.12, 0.06, 0.3, y0 + 0.022, -0.1, "c", r=0.006) + box(0.1, 0.09, 0.06, 0.18, y0 + 0.022, -0.1, "b", r=0.006) + cyl(0.04, 0.012, 0.2, y0 + 0.09, 0.03, "a", n=12) + cyl(0.008, 0.07, 0.2, y0 + 0.022, 0.03, "a", n=6)
    o += box(0.1, 0.05, 0.06, -0.26, y0 + 0.302, 0, "b", r=0.012) + cyl(0.01, 0.1, -0.33, y0 + 0.302, -0.08, "a", n=6) + cyl(0.036, 0.035, -0.33, y0 + 0.4, -0.08, "c", top=0.022, n=10)
    return o
S.add("dollhouse", "Wooden dollhouse", "fun", "floor", [0.94, 0.96, 0.44], "kid-toy", dollhouse(), "wobble", STY, back=True)

def blocks():
    k = 0.12; return cube(k, -0.15, 0, 0.02, "c", "star") + cube(k, 0, 0, -0.02, "b", "leaf", "c", 8) + cube(k, 0.15, 0, 0.03, "d", "heart", "b", -10) + cube(k, -0.075, k, 0, "d", "moon", "b", 5) + cube(k, 0.08, k, 0.005, "a", "flower", "c", -6) + cube(k, 0, 2 * k, 0, "c", "cloud", "b", 12) + cube(k * 0.9, 0.26, 0, 0.13, "a", "star", "d", 34)
S.add("blocks", "Picture blocks", "fun", "small", [0.62, 0.36, 0.34], "kid-toy", blocks(), "wobble", STY)
S.add("rainbow", "Wooden rainbow", "small", "small", [0.44, 0.23, 0.08], "kid-toy", rainbow_toy(), "wobble", STY)

def stacker():
    o = cyl(0.085, 0.03, 0, 0, 0, "a", n=20, r=0.01) + cyl(0.012, 0.28, 0, 0.02, 0, "a", n=8)
    for i, c in enumerate("cbdcb"): o += ringt(0.066 - i * 0.008, 0.024, 0, 0.053 + i * 0.043, 0, c, n=18, e=[90, 0, 0])
    return o + ball(0.032, 0, 0.255, 0, "d", n=12)
S.add("stacker", "Stacking rings", "small", "small", [0.19, 0.32, 0.19], "kid-toy", stacker(), "wobble", STY)

def train():
    o = []; wh = lambda x, z, r=0.03: cyl(r, 0.014, x, r - 0.007, z, "a", n=12, r=0.003, e=[90, 0, 0]) + cyl(r * 0.4, 0.02, x, r - 0.01, z, "b", n=6, r=0.002, e=[90, 0, 0])
    for x in (-0.2, 0.0): o += box(0.17, 0.02, 0.1, x, 0.03, 0, "a", r=0.006)
    o += box(0.17, 0.02, 0.1, 0.21, 0.03, 0, "a", r=0.006) + cyl(0.038, 0.1, 0.245, 0.05 + 0.038 - 0.05, 0, "c", n=16, e=[0, 0, 90]) + box(0.065, 0.1, 0.09, 0.155, 0.05, 0, "d", r=0.008) + box(0.085, 0.014, 0.105, 0.155, 0.15, 0, "a", r=0.006) + cyl(0.012, 0.055, 0.265, 0.12, 0, "b", top=0.017, n=10)
    for z in (0.047, -0.047): o += box(0.034, 0.035, 0.004, 0.155, 0.095, z, "b", r=0.002)
    o += box(0.15, 0.05, 0.09, 0, 0.05, 0, "d", r=0.008) + box(0.15, 0.03, 0.09, -0.2, 0.05, 0, "c", r=0.008)
    for x, c in ((-0.05, "b"), (0, "c"), (0.05, "a")): o += box(0.04, 0.045, 0.055, x, 0.09, 0, c, r=0.004)
    for x in (-0.24, -0.19, -0.145): o += cyl(0.018, 0.075, x, 0.08, 0, "abd"[int((x + 0.24) * 22)], n=10)
    for x in (-0.25, -0.15, -0.05, 0.05, 0.16, 0.26):
        for z in (0.055, -0.055): o += wh(x, z)
    return o + box(0.05, 0.01, 0.014, -0.1, 0.035, 0, "a", r=0.003) + box(0.05, 0.01, 0.014, 0.105, 0.035, 0, "a", r=0.003)
S.add("train", "Wooden train", "fun", "small", [0.62, 0.19, 0.14], "kid-toy", train(), "wobble", STY)
S.add("bear", "Bear in a scarf", "small", "small", [0.42, 0.44, 0.38], "kid-soft", bear(), "wobble", STY)

def bunny():
    f = "plush"; o = ball(0.1, 0, 0, 0, "a", b=0.125, d=0.095, n=13, f=f) + ball(0.088, 0, 0.2, 0.01, "a", b=0.084, d=0.082, n=13, f=f) + ball(0.011, 0, 0.268, 0.088, "d", b=0.008, n=6)
    for s in (1, -1):
        o += P("ball", [0.03, 0.12, 0.018], [s * 0.045, 0.325, -0.01], "a", e=[-6, 0, -s * 14], n=10, f=f) + P("ball", [0.017, 0.09, 0.008], [s * 0.047, 0.348, 0.01], "c", e=[-6, 0, -s * 14], n=8)
        o += ball(0.009, s * 0.036, 0.285, 0.079, "d", n=6) + ball(0.045, s * 0.065, 0, 0.1, "a", b=0.04, d=0.075, n=9, f=f) + ball(0.034, s * 0.098, 0.08, 0.04, "a", b=0.07, d=0.036, e=[-26, 0, s * 26], n=9, f=f)
    return o + cloth([[[math.sin(i * math.pi / 9) * r * (1 + k * (i % 2)), y, math.cos(i * math.pi / 9) * r * (1 + k * (i % 2))] for i in range(18)] for y, r, k in ((0.055, 0.155, 0.1), (0.13, 0.132, 0.06), (0.215, 0.085, 0))], "c", 0.004, True, f="gingham") + ball(0.04, 0, 0.24, 0.075, "b", b=0.028, d=0.026, n=9, f=f)
S.add("bunny", "Bunny in a dress", "small", "small", [0.28, 0.58, 0.32], "kid-soft", bunny(), "wobble", STY)

def easel():
    o = []
    for s in (1, -1): o += leg(s * 0.3, 0.01, 0.24, s * 0.26, 1.14, 0.0, 0.017, "a") + leg(s * 0.3, 0.01, -0.24, s * 0.26, 1.14, -0.02, 0.017, "a")
    a = 12; o += box(0.56, 0.6, 0.016, 0, 0.47, 0.095, "b", r=0.006, e=[-a, 0, 0]) + box(0.58, 0.03, 0.085, 0, 0.42, 0.18, "a", r=0.008) + box(0.58, 0.03, 0.03, 0, 1.11, -0.005, "a", r=0.01)
    for i in range(4): o += cyl(0.024, 0.05, -0.2 + i * 0.075, 0.45, 0.19, "cdac"[i], n=12)
    # A painting on the go: hills and a sun.
    q = [-a, 0, 0]; o += flat("half", 0.3, 0.3, 0.004, -0.09, 0.575, 0.155, "c", n=8, e=q) + flat("half", 0.24, 0.2, 0.004, 0.12, 0.575, 0.158, "d", n=8, e=q) + cyl(0.045, 0.004, 0.1, 0.9 - 0.002, 0.084, "d", n=18, e=[90 - a, 0, 0])
    return o
S.add("easel", "Painting easel", "fun", "floor", [0.66, 1.16, 0.56], "kid-toy", easel(), "wobble", STY)

def kitchen():
    w, d = 0.92, 0.36; o = box(w, 0.44, d, 0, 0.06, 0, "b", r=0.012) + box(w + 0.03, 0.03, d + 0.02, 0, 0.5, 0, "a", r=0.01, f=W) + box(w - 0.04, 0.06, d - 0.05, 0, 0, -0.01, "a", r=0.006)
    for x in (w / 2 - 0.015, -w / 2 + 0.015): o += box(0.03, 0.5, 0.17, x, 0.53, -0.09, "a", r=0.008, f=W)
    o += box(w, 0.44, 0.014, 0, 0.53, -d / 2 + 0.012, "b", r=0.003) + box(w, 0.03, 0.17, 0, 0.99, -0.09, "a", r=0.008, f=W) + box(w - 0.05, 0.02, 0.13, 0, 0.8, -0.105, "a", r=0.006, f=W)
    o += box(0.4, 0.34, 0.02, -0.24, 0.11, d / 2 + 0.004, "c", r=0.012) + box(0.28, 0.17, 0.01, -0.24, 0.16, d / 2 + 0.012, "d", r=0.008) + box(0.26, 0.016, 0.018, -0.24, 0.4, d / 2 + 0.028, "a", r=0.006)
    o += box(0.4, 0.34, 0.02, 0.24, 0.11, d / 2 + 0.004, "c", r=0.012) + ball(0.017, 0.09, 0.3, d / 2 + 0.03, "a", n=8)
    for x in (-0.33, -0.16): o += cyl(0.066, 0.01, x, 0.53, 0.02, "d", n=18) + cyl(0.02, 0.016, x + 0.0, 0.46, d / 2 + 0.012, "a", n=10, e=[90, 0, 0])
    o += lathe([[0, 0.531], [0.06, 0.531], [0.092, 0.537], [0.1, 0.545], [0.105, 0.538]], "d", seg=20, p=(0.24, 0, 0.02)) + tube(0.009, [[0.24, 0.53, -0.08], [0.24, 0.66, -0.085], [0.24, 0.69, -0.05], [0.24, 0.66, -0.01]], "a", n=9)
    o += cyl(0.05, 0.06, -0.33, 0.54, 0.02, "c", n=16, r=0.008) + leg(-0.38, 0.585, 0.03, -0.46, 0.59, 0.06, 0.007, "a")
    for i, x in enumerate((-0.32, -0.2, -0.08)): o += cyl(0.036, 0.055, x, 0.82, -0.1, "cdb"[i], n=14) 
    o += cyl(0.055, 0.075, 0.2, 0.82, -0.1, "a", n=14) + ball(0.028, 0.18, 0.87, -0.09, "d", n=8) + ball(0.028, 0.225, 0.87, -0.1, "c", n=8)
    return o
S.add("play-kitchen", "Play kitchen", "fun", "floor", [0.96, 1.03, 0.42], "kid", kitchen(), "wobble", STY, back=True, surfaces=[surf(0, 1.02, -0.09, 0.84, 0.15)])

def globe():
    o = cyl(0.075, 0.018, 0, 0, 0, "a", n=20, r=0.006) + cyl(0.011, 0.07, 0, 0.015, 0, "a", n=8) + ringt(0.128, 0.007, 0, 0.21, 0, "a", n=18, arc=190, e=[0, 0, 150]) + ball(0.112, 0, 0.098, 0, "c", n=20, g="spin")
    for az, el, a, b in ((10, 25, 0.055, 0.045), (75, -5, 0.045, 0.06), (150, 30, 0.06, 0.04), (215, 5, 0.04, 0.055), (290, 20, 0.055, 0.05), (330, -30, 0.045, 0.03), (120, -32, 0.04, 0.028)):
        s = math.radians(az); q = math.radians(el); R = 0.107; o += ball(a, math.sin(s) * math.cos(q) * R, 0.21 + math.sin(q) * R - b, math.cos(s) * math.cos(q) * R, "b", b=b, d=0.0085, e=[-el, az, 0], n=10, g="spin")
    return o
S.add("globe", "Little globe", "fun", "small", [0.28, 0.35, 0.26], "kid-toy", globe(), "spin", STY)

# --- on the wall and above
def growth():
    o = box(0.16, 1.24, 0.018, 0, -0.62, 0.009, "a", r=0.008, f=W)
    for i in range(23): o += box(0.07 if i % 5 == 0 else 0.035, 0.007, 0.004, -0.076 + (0.035 if i % 5 == 0 else 0.0175), -0.56 + i * 0.05, 0.019, "b", r=0)
    for i, (n, c) in enumerate((("leaf", "c"), ("heart", "d"), ("star", "b"), ("moon", "c"), ("cloud", "b"))): o += flat(n, 0.055, 0.055, 0.005, 0.04, -0.46 + i * 0.235, 0.021, c, n=5)
    return o
S.add("growth-chart", "Growth chart", "wall", "wall", [0.17, 1.25, 0.03], "kid-toy", growth(), "wobble", STY)

def framed(w, h, inside):
    t = 0.022; o = box(w - 0.02, h - 0.02, 0.01, 0, -h / 2 + 0.01, 0.008, "b", r=0)
    for s in (1, -1): o += box(t, h, 0.03, s * (w - t) / 2, -h / 2, 0.015, "a", r=0.005) + box(w, t, 0.03, 0, s * (h - t) / 2 - t / 2, 0.015, "a", r=0.005)
    return o + inside
def art_rainbow():
    o = []
    for i, c in enumerate("dcadc"[:4]): o += ringt(0.17 - i * 0.036, 0.0135, 0, -0.08, 0.014, c, n=22, arc=180, sc=[1, 1, 0.3])
    return framed(0.5, 0.62, o + flat("cloud", 0.14, 0.12, 0.004, -0.13, -0.1, 0.02, "a", n=6) + flat("cloud", 0.12, 0.1, 0.004, 0.13, -0.1, 0.02, "a", n=6) + cyl(0.026, 0.004, 0.11, 0.19, 0.014, "d", n=16, e=[90, 0, 0]))
S.add("art-rainbow", "Rainbow print", "wall", "wall", [0.5, 0.62, 0.04], "kid", art_rainbow(), "wobble", STY)
def art_hills():
    dsc = lambda r, x, y, z, c, n=26: cyl(r, 0.003, x, y - 0.0015, z, c, n=n, e=[90, 0, 0])
    o = dsc(0.075, 0.1, 0.12, 0.014, "d") + flat("half", 0.36, 0.42, 0.003, -0.05, -0.235, 0.016, "c", n=10) + flat("half", 0.27, 0.27, 0.003, 0.1, -0.235, 0.019, "a", n=10) + flat("half", 0.2, 0.14, 0.003, -0.13, -0.235, 0.022, "d", n=10)
    for x, y, k in ((-0.02, 0.17, 1), (-0.08, 0.13, 0.8)): o += flat("bow", 0.05 * k, 0.03 * k, 0.003, x, y, 0.015, "a", n=4)
    return framed(0.5, 0.62, o)
S.add("art-hills", "Hills and sun print", "wall", "wall", [0.5, 0.62, 0.04], "kid", art_hills(), "wobble", STY)
def art_trio():
    o = []
    def face(k, x):
        q = []
        dsc = lambda r, u, v, z, c, n=20, sy=1: P("cyl", [r, 0.003], [u, v - 0.0015, z], c, n=n, e=[90, 0, 0])
        if k == "bear": q = dsc(0.036, -0.062, 0.05, 0.013, "d") + dsc(0.036, 0.062, 0.05, 0.013, "d") + dsc(0.085, 0, -0.02, 0.016, "d", 28) + dsc(0.035, 0, -0.05, 0.02, "b") + dsc(0.012, 0, -0.038, 0.023, "a", 10)
        if k == "fox": q = flat("tri", 0.21, 0.19, 0.004, 0, -0.035, 0.015, "c", n=2) + flat("tri", 0.075, 0.09, 0.004, -0.068, 0.1, 0.014, "c", e=[0, 0, 180], n=2) + flat("tri", 0.075, 0.09, 0.004, 0.068, 0.1, 0.014, "c", e=[0, 0, 180], n=2) + flat("tri", 0.055, 0.075, 0.004, -0.05, 0.004, 0.019, "b", n=2) + flat("tri", 0.055, 0.075, 0.004, 0.05, 0.004, 0.019, "b", n=2) + dsc(0.015, 0, -0.118, 0.023, "d", 10)
        if k == "bunny": q = flat("leaf", 0.055, 0.15, 0.004, -0.034, 0.085, 0.014, "a", n=6) + flat("leaf", 0.055, 0.15, 0.004, 0.034, 0.085, 0.014, "a", n=6) + dsc(0.075, 0, -0.035, 0.016, "a", 28) + dsc(0.009, 0, -0.045, 0.02, "d", 8)
        for s in (1, -1): q += dsc(0.008, s * 0.032, -0.012, 0.022, "a" if k != "bunny" else "d", 8)
        return move(framed(0.32, 0.4, q), x, 0, 0)
    return face("bear", -0.37) + face("bunny", 0) + face("fox", 0.37)
S.add("art-friends", "Three forest friends", "wall", "wall", [1.06, 0.4, 0.04], "kid", art_trio(), "wobble", STY)

def hooks():
    o = box(0.8, 0.09, 0.02, 0, 0.12, 0.01, "a", r=0.02, f=W)
    for i in range(5): o += cyl(0.013, 0.06, -0.32 + i * 0.16, 0.165 - 0.03, 0.05, "a", n=9, e=[90, 0, 0]) + ball(0.024, -0.32 + i * 0.16, 0.141, 0.08, "bcdcb"[i], n=10)
    # A small coat and a string bag.
    o += box(0.24, 0.27, 0.05, -0.16, -0.17, 0.055, "c", r=0.022, f="boucle") + ball(0.05, -0.16, 0.06, 0.055, "c", b=0.04, d=0.03, n=10, f="boucle")
    for s in (1, -1): o += box(0.068, 0.23, 0.045, -0.16 + s * 0.135, -0.135, 0.05, "c", r=0.02, f="boucle", e=[0, 0, s * 9])
    for i in range(3): o += ball(0.012, -0.16, -0.12 + i * 0.075, 0.08, "a", n=7)
    return o + box(0.2, 0.22, 0.04, 0.16, -0.17, 0.045, "d", r=0.018, f=L) + ringt(0.075, 0.007, 0.16, 0.05, 0.05, "d", n=14, arc=180, sc=[1, 1.35, 1])
S.add("hooks", "Peg rail with a small coat", "wall", "wall", [0.82, 0.42, 0.11], "kid", hooks(), "wobble", STY)

def garland():
    pts = drape(1.7, 0.16, 1, 0.08, 0.03, 12); o = tube(0.004, pts, "a", n=20)
    for i in range(17): t = (i + 0.5) / 17; o += ball(0.034, -0.85 + t * 1.7, 0.08 - 0.16 * (1 - (2 * t - 1) ** 2) - 0.034, 0.036, "cbdba"[i % 5], n=9, f="boucle")
    return o + flat("star", 0.09, 0.09, 0.02, -0.86, 0.075, 0.03, "a", n=2) + flat("star", 0.09, 0.09, 0.02, 0.86, 0.075, 0.03, "a", n=2)
S.add("garland", "Felt ball garland", "wall", "wall", [1.82, 0.26, 0.08], "kid-toy", garland(), "wobble", STY)

def mobile():
    o = tube(0.004, [[0, 0, 0], [0, -0.42, 0]], "a", n=2) + ringt(0.21, 0.011, 0, -0.46, 0, "a", n=24, e=[90, 0, 0], g="spin") + ball(0.022, 0, -0.44, 0, "a", n=8)
    for i in range(3): a = i * 2.094; o += tube(0.003, [[0, -0.42, 0], [math.sin(a) * 0.21, -0.455, math.cos(a) * 0.21]], "a", n=2, g="spin")
    for i, (n, c, l) in enumerate((("cloud", "b", 0.2), ("star", "d", 0.32), ("moon", "c", 0.24), ("cloud", "c", 0.36), ("star", "b", 0.22), ("heart", "d", 0.3))):
        a = i * math.pi / 3 + 0.3; x, z = math.sin(a) * 0.21, math.cos(a) * 0.21; o += tube(0.0025, [[x, -0.46, z], [x, -0.46 - l + 0.05, z]], "a", n=2, g="spin") + flat(n, 0.13, 0.12, 0.034, x, -0.48 - l, z, c, n=6, g="spin", f="boucle")
    return o + tube(0.0025, [[0, -0.44, 0], [0, -0.66, 0]], "a", n=2) + ball(0.05, 0, -0.76, 0, "d", n=12, f="boucle")
S.add("mobile", "Cloud and star mobile", "fun", "hang", [0.56, 0.95, 0.56], "kid-toy", mobile(), "spin", STY)

# --- light
S.add("moon-light", "Moon night light", "light", "small", [0.3, 0.36, 0.14], "kid-glow",
      box(0.2, 0.025, 0.1, 0, 0, 0, "a", r=0.01, f=W) + flat("moon", 0.26, 0.28, 0.06, 0, 0.175, 0, "b", n=12, g="glow") + flat("star", 0.08, 0.08, 0.03, 0.085, 0.24, 0.01, "d", n=2) + halo(0.3, 0, 0.18, 0.04), "lamp", STY, light={"y": 0.2, "r": 2.2})
S.add("cloud-lamp", "Cloud wall light", "light", "wall", [0.5, 0.34, 0.12], "kid-glow",
      flat("cloud", 0.48, 0.44, 0.07, 0, 0.0, 0.05, "b", n=10, g="glow") + tube(0.003, [[-0.09, -0.1, 0.06], [-0.09, -0.17, 0.06]], "a", n=2) + flat("star", 0.06, 0.06, 0.012, -0.09, -0.19 + 0.02, 0.06, "d", n=2) + halo(0.42, 0, 0, 0.09), "lamp", STY, light={"y": 0, "r": 2.6})
S.add("bobbin-lamp", "Bobbin lamp", "light", "small", [0.3, 0.5, 0.3], "kid-glow",
      cyl(0.075, 0.02, 0, 0, 0, "a", n=18, r=0.006) + ball(0.042, 0, 0.018, 0, "a", b=0.034, n=12) + ball(0.034, 0, 0.082, 0, "a", b=0.027, n=12) + ball(0.042, 0, 0.133, 0, "a", b=0.034, n=12) + ball(0.03, 0, 0.198, 0, "a", b=0.024, n=12) + cyl(0.008, 0.08, 0, 0.24, 0, "a", n=6)
      + lathe([[0.15, 0.27], [0.092, 0.485], [0.088, 0.485], [0.146, 0.27]], "b", seg=24, g="glow", f=L) + ringt(0.149, 0.006, 0, 0.274, 0, "c", n=24, e=[90, 0, 0]) + ringt(0.091, 0.005, 0, 0.483, 0, "c", n=20, e=[90, 0, 0]) + halo(0.3, 0, 0.36, 0.02), "lamp", STY, light={"y": 0.36, "r": 3})
S.add("balloon-lamp", "Hot air balloon light", "light", "hang", [0.52, 1.2, 0.52], "kid-glow",
      tube(0.004, [[0, 0, 0], [0, -0.32, 0]], "a", n=2) + lathe([[0, 0.56], [0.09, 0.55], [0.19, 0.48], [0.245, 0.36], [0.225, 0.23], [0.14, 0.09], [0.075, 0]], "b", seg=26, p=(0, -0.88, 0), g="glow")
      + sum((tube(0.0085, [[math.sin(a) * r, y - 0.88, math.cos(a) * r] for r, y in ((0.02, 0.566), (0.097, 0.557), (0.198, 0.486), (0.2525, 0.36), (0.2325, 0.228), (0.148, 0.088), (0.082, 0))], "cd"[i % 2], n=8, shut=False) for i, a in enumerate(2 * math.pi * k / 8 for k in range(8))), [])
      + ringt(0.078, 0.008, 0, -0.88, 0, "a", n=18, e=[90, 0, 0]) + sum((tube(0.003, [[math.sin(a) * 0.075, -0.88, math.cos(a) * 0.075], [math.sin(a) * 0.05, -1.05, math.cos(a) * 0.05]], "a", n=2) for a in (0.785, 2.356, 3.927, 5.498)), [])
      + cyl(0.05, 0.085, 0, -1.135, 0, "a", top=0.06, n=16, f="cane") + ringt(0.06, 0.008, 0, -1.05, 0, "d", n=16, e=[90, 0, 0]) + halo(0.42, 0, -0.55, 0.02), "lamp", STY, light={"y": -0.6, "r": 4})

# --- rugs
def scallop(rx, rz, n, lobe, c, y, h):
    o = P("cyl", [1, h], [0, y, 0], c, n=44, sc=[rx, 1, rz], f="plush")
    for i in range(n): a = 2 * math.pi * i / n; o += cyl(lobe, h * 0.96, math.sin(a) * rx, y, math.cos(a) * rz, c, n=10, f="plush")
    return o
S.add("scallop-rug", "Scalloped rug", "rug", "rug", [2.2, 0.03, 1.7], "kid", scallop(0.99, 0.74, 24, 0.115, "c", 0, 0.014) + P("cyl", [1, 0.006], [0, 0.012, 0], "b", n=44, sc=[0.88, 1, 0.63], f="plush"), "wobble", STY)
S.add("cloud-rug", "Cloud rug", "rug", "rug", [1.9, 0.03, 1.3], "kid", flat("cloud", 1.86, 2.0, 0.018, 0, 0.012, 0.0, "b", n=14, e=[-90, 0, 0], f="plush") + flat("star", 0.24, 0.24, 0.008, 0.36, 0.022, -0.08, "d", n=2, e=[-90, 0, 0]) + flat("star", 0.16, 0.16, 0.008, -0.34, 0.022, 0.22, "c", n=2, e=[-90, 0, 0]), "wobble", STY)
def bands():
    o = box(2.2, 0.014, 1.6, 0, 0, 0, "b", r=0.005, f="plush")
    for i in range(6): o += box(0.16, 0.004, 1.6, -0.92 + i * 0.368, 0.0135, 0, "c", r=0, f="plush")
    for s in (1, -1): o += box(0.012, 0.006, 0.07, -1.06, 0.002, s * 0.83, "b", r=0, rep=[22, 2.12 / 21, 0, 0])
    return o
S.add("stripe-rug", "Wide stripe rug", "rug", "rug", [2.2, 0.03, 1.74], "kid", bands(), "wobble", STY)

S.save()

# --- wallpapers and a rug-soft floor
def surface(id, name, pat, *cols): return {"id": "kid-" + id, "name": name, "pat": pat, "styles": ["pastel", "cottage", "modern", "beachy"], "cols": [list(c) for c in cols]}
SURF = {"wall": [
    surface("woodland", "Woodland", "woodland", ["#f6f1e4", "#93a986"], ["#fbf1ec", "#cf9f92"], ["#f3f6f4", "#8fb0bf"], ["#f2e6d3", "#b0714c"], ["#e3eadb", "#7c9670"], ["#e8eef2", "#5f7fa3"], ["#fdf6e2", "#d3aa52"], ["#f5f0f8", "#a893c0"]),
    surface("night", "Hand-drawn stars", "night", ["#f7f2e8", "#d3b483"], ["#fbeee9", "#d9a294"], ["#edf3f5", "#94b4c3"], ["#efe0cc", "#c07a50"], ["#dfe7d7", "#fffdf5"], ["#48658a", "#f3dca6"], ["#fff6dc", "#e3b95c"], ["#e4dcef", "#fffdfb"]),
    surface("ticking", "Awning stripe", "ticking", ["#fbf7ee", "#c9d4bd"], ["#fffaf5", "#f1cfc5"], ["#fdfdfa", "#c0d6de"], ["#f8efe0", "#dba584"], ["#faf6ea", "#b7c6a9"], ["#f8f6ef", "#93abc6"], ["#fffbf0", "#f4dd9e"], ["#fdfaf8", "#d8cbe5"]),
    surface("sprig", "Little sprigs", "sprig", ["#fbf6ea", "#d99a7a"], ["#fff8f4", "#dc9d95"], ["#f7faf9", "#86aabc"], ["#f6ead8", "#c2703f"], ["#f1f3e8", "#d8a24f"], ["#f3f4f2", "#5f7fa3"], ["#fffaec", "#e6b548"], ["#faf6fb", "#a98fc6"]),
    surface("dashes", "Brush strokes", "dashes", ["#f8f3e9", "#cdb893"], ["#fcf3ee", "#e6b9ad"], ["#f5f8f7", "#a9c5cf"], ["#f1e4d1", "#c98a5f"], ["#e9eee1", "#a3b598"], ["#eef1f3", "#8ba2bd"], ["#fff8e6", "#efcd7a"], ["#f7f2f9", "#c4b1d8"])]}
with open(os.path.join(DATA, "surfaces-kids.json"), "w") as f: json.dump(SURF, f, separators=(",", ":")); f.write("\n")

# --- a children's room for every style. x, z are for a room of 5.4 by 4.8 (see placement.ts, buildLook)
ALL = {d["id"]: d for d in S.items}
def t(i, c, at=None, **k): return {"i": "kid-" + i, "c": c, **({"at": at} if at else {}), **k}
def nursery(c, d, rug="scallop-rug", art="art-hills", lamp="balloon-lamp"):
    return [t(rug, d, [0.1, 0.55]), t("crib", c, [-1.0, -1.85]), t("dresser", c, [-2.4, 0.35], r=1), t("glider", d, [1.95, 0.15], r=3), t("pouf", d, [1.45, 1.15]), t("book-shelf", c, [0.5, -2.15]), t("nightstand", c, [2.4, -0.7]),
            t("bobbin-lamp", c, on=6), t("basket", d, [-2.2, 1.55]), t("mobile", c, [-1.0, -1.7]), t(lamp, c, [0.9, 0.4]), t("bunny", d, on="sill", at=[-0.3, 0]), t("rainbow", c, on="sill", at=[0.35, 0]), t(art, c, wall="left", at=[0.0, 1.75]), t("art-friends", c, wall="right", at=[0.2, 1.75]), t("rocking-horse", d, [0.2, 0.9], r=1), t("moon-light", c, on=2)]
def play(c, d, rug="scallop-rug", art="art-rainbow", lamp="balloon-lamp"):
    return [t(rug, c, [0.25, 0.75]), t("house-bed", c, [-1.95, -1.3]), t("nightstand", c, [-1.05, -2.1]), t("moon-light", c, on=2), t("toy-shelf", c, [0.55, -2.15]), t("bear", d, on=4, at=[0.35, 0]), t("train", d, on=4, at=[-0.25, 0]), t("teepee", d, [2.1, 1.45], r=3), t("play-table", c, [0.35, 0.75]), t("chair", d, [-0.3, 0.85], r=1), t("chair", c, [1.0, 0.65], r=3),
            t("dollhouse", d, [-2.4, 0.9], r=1), t("basket", c, [-2.25, 1.85]), t(lamp, c, [0.35, 0.6]), t(art, c, wall="left", at=[0.8, 1.75]), t("growth-chart", c, wall="right", at=[1.35, 1.1]), t("hooks", d, wall="right", at=[-1.2, 1.45]), t("blocks", c, on="sill", at=[0.1, 0])]
def big(c, d, rug="stripe-rug", art="art-friends", lamp="balloon-lamp"):
    return [t(rug, d, [0.1, 0.75]), t("bunk-bed", c, [-1.95, -1.3]), t("desk", c, [0.35, -2.05]), t("desk-chair", d, [0.35, -1.45], r=2), t("bobbin-lamp", c, on=2, s=0), t("globe", d, on=2, s=1), t("nook", c, [2.35, 0.45], r=3), t("toy-shelf", c, [-2.45, 0.85], r=1), t("blocks", d, on=7, at=[-0.25, 0]), t("bear", d, on=7, at=[0.35, 0]), t("pouf", d, [0.9, 1.0]),
            t("basket", d, [-2.25, 1.95]), t("easel", c, [-0.75, 0.55]), t(lamp, d, [0.4, 0.6]), t(art, c, wall="left", at=[0.9, 1.75]), t("growth-chart", c, wall="right", at=[1.5, 1.1]), t("stacker", d, on="sill", at=[0.3, 0])]
def canopy_room(c, d, rug="scallop-rug", art="art-hills", lamp="balloon-lamp"):
    return [t(rug, d, [0.2, 0.75]), t("toy-bench", c, [-1.2, -2.1]), t("canopy", c, [-1.2, -1.85]), t("crib", c, [1.0, -1.9]), t("wardrobe", c, [-2.4, 0.2], r=1), t("play-kitchen", c, [2.45, -0.1], r=3), t("play-table", c, [0.3, 0.85]), t("chair", d, [-0.35, 0.95], r=1), t("chair", c, [0.95, 0.75], r=3), t("rocking-horse", d, [2.15, 1.3], r=3), t("basket", c, [-2.3, 1.3]),
            t("mobile", d, [1.0, -1.75]), t(lamp, c, [0.3, 0.7]), t(art, d, wall="left", at=[1.15, 1.75]), t("cloud-lamp", c, wall="right", at=[1.2, 1.75]), t("garland", d, wall="right", at=[-0.2, 1.9]), t("bunny", d, on="sill", at=[0.2, 0])]
# style: the room, its two ways, wallpaper and floor, curtain
N0, BL, CO, WA, SA, NA, BU, LI = range(8)
ROOMS = {
    "quiet": (nursery, N0, N0, ["kid-dashes", N0], ["wide", 1], "drapes", {"rug": "cloud-rug"}), "paris": (canopy_room, BL, BL, ["kid-sprig", BL], ["herringbone", 0], "drapes", {}), "midcentury": (big, WA, WA, ["kid-dashes", WA], ["parquet", 0], "drapes", {}),
    "coastal": (nursery, CO, CO, ["kid-ticking", CO], ["wide", 1], "drapes", {"rug": "stripe-rug"}), "bleached": (play, CO, N0, ["kid-dashes", CO], ["planks", 1], "drapes", {}), "loft": (big, NA, WA, ["kid-night", NA], ["wide", 0], "drapes", {}),
    "farmhouse": (play, SA, SA, ["kid-woodland", N0], ["wide", 0], "drapes", {"rug": "scallop-rug"}), "deco": (canopy_room, NA, BU, ["kid-night", N0], ["herringbone", 0], "drapes", {}), "soft": (play, N0, BL, ["kid-dashes", BL], ["wide", 1], "drapes", {}),
    "cherry": (nursery, WA, BL, ["kid-sprig", BL], ["herringbone", 0], "drapes", {}), "seventies": (big, WA, BU, ["kid-ticking", WA], ["planks", 0], "drapes", {}), "palazzo": (canopy_room, SA, BL, ["kid-ticking", BL], ["terrazzo", 0], "drapes", {}), "thrifted": (play, WA, SA, ["kid-woodland", WA], ["planks", 0], "drapes", {"art": "art-hills"}),
    "modern": (big, NA, BU, ["kid-dashes", NA], ["wide", 1], "drapes", {}), "pastel": (canopy_room, LI, BL, ["kid-night", LI], ["planks", 3], "ruffle", {}), "classic": (nursery, SA, N0, ["kid-woodland", SA], ["herringbone", 0], "drapes", {}), "boho": (play, N0, WA, ["kid-night", N0], ["planks", 1], "drapes", {"art": "art-hills"}),
    "cottage": (canopy_room, SA, BU, ["kid-sprig", BU], ["wide", 0], "ruffle", {}), "retro": (big, BU, NA, ["kid-ticking", BU], ["wide", 1], "drapes", {}), "beachy": (play, CO, BU, ["kid-ticking", CO], ["planks", 1], "drapes", {"rug": "stripe-rug"}), "luxurious": (nursery, BL, LI, ["kid-night", BL], ["herringbone", 1], "swag", {}),
}
OUT = {}
for style, (room, c, d, wall, floor, cur, k) in ROOMS.items():
    for i in (things := room(c, d, **k)):
        assert i["i"] in ALL, i
    OUT[style] = {"surfaces": {"wall": wall, "floor": floor, "curtain": [cur, 1], "window": ["grid", 0], "door": ["panel", 4], "mood": ["clear", 0]}, "things": things}
with open(os.path.join(DATA, "kids-looks.json"), "w") as f: f.write("{\n" + ",\n".join(f' "{k}": ' + json.dumps(v, separators=(",", ":")) for k, v in OUT.items()) + "\n}\n")
print(len(OUT), "children's rooms")
