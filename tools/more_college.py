"""Inside the old hall of the university: the long hall with its clock, lockers and doors, the lecture hall, the studio, the lab and the music room.
Writes src/data/places/{college,co-lecture,co-studio,co-lab,co-music}.json. Change this, not the JSON: python3 tools/more_college.py"""
import math, os, random
import townkit
from townkit import *
from more_rooms import Room, OUT

WAL, WALD, WALL_, STONE, BERRY, BERD, GOLD, CREAM, PURPLE, COPPER, INK = "#7d4e38", "#5c3728", "#96634a", "#f0e2c8", "#8e2f4f", "#6d2440", "#e0ab4c", "#f7ecd8", "#5b3aa8", "#7dbfa8", "#33283a"
SKYP, TEAL, GREEN = "#bfe0ee", "#3f8f9a", "#3f7a5c"
M = dict(f="metal")
townkit.BASIC += tuple("co-" + n for n in ("lecture", "studio", "lab", "music", "out", "hall", "dean", "board", "frame", "lemon", "pitch", "drape", "dye", "marble", "clay", "card", "sunroom", "foam", "light", "compose", "conduct", "cap", "crest", "leaf"))
r = random.Random(3)
VIEW = {"tall": 5.6, "wide": 5.2, "y": 1.75, "portrait": {"tall": 7.6, "wide": 4.0, "y": 2.0, "pitch": 24}}


def ring(n, f): return [f(2 * math.pi * i / n) for i in range(n)]
def gothic(w, h, n=9):
    """The outline of a pointed window from bottom left over the top to bottom right."""
    s = h - w * 0.86; a = [[-w / 2, 0], [-w / 2, s]]
    for i in range(1, n): t = i / n * math.pi / 3; a.append([w / 2 - w * math.cos(t), s + w * math.sin(t)])
    a.append([0, s + w * 0.866]); return a + [[-x, y] for x, y in reversed(a[:-1])]
def frame(w, h, t, x, y, z, c, **k): return T(t, [[x + a, y + b, z] for a, b in gothic(w, h)], c, n=1, **k)
def pane(w, h, x, y, z, c=SKYP, g="pane"):
    """The glass of a pointed window, in slices."""
    s = h - w * 0.86; p = [B(w, s, 0.03, x, y, z, c, g=g)]; n = 5
    for i in range(n):
        a = i / n * 0.866 * w; b = (i + 1) / n * 0.866 * w; m = (a + b) / 2; half = math.sqrt(max(0, w * w - m * m)) - w / 2; p.append(B(2 * half, b - a, 0.03, x, y + s + a, z, c, g=g))
    return p
def window(w, h, x, y, z=0.03, tint=None):
    p = pane(w, h, x, y, z, tint or SKYP) + [frame(w + 0.12, h + 0.12, 0.075, x, y - 0.03, z + 0.03, STONE), B(w + 0.34, 0.1, 0.2, x, y - 0.13, z + 0.06, STONE, r=0.02), B(0.045, h - 0.05, 0.05, x, y, z + 0.03, CREAM)] + [B(w, 0.04, 0.05, x, y + h * k, z + 0.03, CREAM) for k in (0.25, 0.5)]
    return p
def panels(w, x=0, h=1.5, step=0.86, c=WAL, d=WALD):
    """Wooden paneling along a wall."""
    n = max(1, round(w / step)); s = w / n
    return [B(w, h, 0.05, x, 0, 0.025, c, f="woody"), B(w, 0.2, 0.09, x, 0, 0.045, d, f="woodx"), B(w, 0.09, 0.13, x, h, 0.065, d, f="woodx", r=0.02), B(w, 0.03, 0.1, x, h - 0.05, 0.05, GOLD, **M)] + [B(s - 0.2, h - 0.52, 0.03, x - w / 2 + (i + 0.5) * s, 0.32, 0.055, WALL_, f="woody", r=0.012) for i in range(n)]
def lantern(x, y, top, z=0.0):
    return [T(0.012, [[x, y + 0.5, z], [x, top, z]], WALD, n=1), K(0.2, 0.16, x, y + 0.36, z, GOLD, n=8, **M), C(0.13, 0.34, x, y + 0.02, z, "#fff0c4", top=0.16, n=8, g="glow"), C(0.17, 0.04, x, y, z, GOLD, n=8, **M), S(0.035, 0.035, 0.035, x, y - 0.06, z, GOLD, n=6, **M)]
def banner(x, y, c=BERRY, w=0.62, h=1.7, z=0.1, sign="leaf"):
    p = [T(0.022, [[x - w / 2 - 0.08, y, z], [x + w / 2 + 0.08, y, z]], GOLD, n=1, **M), B(w, h, 0.02, x, y - h, z, c), F("tri", w, 0.3, 0.02, x, y - h - 0.15, z, c), B(w - 0.12, 0.035, 0.026, x, y - 0.2, z, GOLD), B(w - 0.12, 0.035, 0.026, x, y - h + 0.08, z, GOLD)]
    return p + leaf(x, y - h * 0.56, z + 0.02, 0.36, GOLD if sign == "leaf" else CREAM)
def leaf(x, y, z, k, c, flat=False, t=0.014):
    """A maple leaf seen from the front, or lying on the floor. x, y, z is its middle."""
    return [F("maple", k, k, t, x, y - (0 if flat else k / 2), z, c, n=1, **({"e": [-90, 0, 0]} if flat else {}))]
def door(kind, w=1.5, h=2.3, c=BERRY, wide=True):
    """A heavy wooden door in a pointed stone arch, with a round sign over it."""
    p = [B(w + 0.1, h, 0.05, 0, 0, 0.03, WALD)] + [B(0.2, h + 0.02, 0.24, s * (w / 2 + 0.13), 0, 0.12, STONE, r=0.03) for s in (-1, 1)] + [B(w + 0.62, 0.24, 0.3, 0, h, 0.14, STONE, r=0.04), B(0.3, 0.1, 0.32, -(w / 2 + 0.13), 0, 0.15, "#dccbab"), B(0.3, 0.1, 0.32, w / 2 + 0.13, 0, 0.15, "#dccbab")]
    n = 2 if wide else 1; s = w / n
    for i in range(n):
        x = -w / 2 + (i + 0.5) * s; p += [B(s - 0.03, h - 0.04, 0.07, x, 0.02, 0.07, c, f="woody", r=0.02), B(s - 0.24, 0.72, 0.03, x, 0.24, 0.11, BERD if c == BERRY else WALD, r=0.015), *pane(s - 0.3, 0.98, x, 1.12, 0.105, "#ffe3a8"), frame(s - 0.26, 1.02, 0.02, x, 1.10, 0.12, GOLD, **M), B(s - 0.12, 0.09, 0.03, x, 0.09, 0.115, GOLD, r=0.01, **M)]
        hx = x + (s * 0.36 if i == 0 else -s * 0.36); p += [C(0.018, 0.24, hx, 1.0, 0.16, GOLD, n=6, **M)]
    p += [C(0.36, 0.06, 0, 0, 0, STONE, n=26, e=[90, 0, 0]), ]; p[-1]["p"] = [0, h + 0.36, 0.26]; p += [{**C(0.31, 0.06, 0, 0, 0, BERD, n=26, e=[90, 0, 0]), "p": [0, h + 0.36, 0.285]}]
    return p + move(sign(kind), 0, h + 0.39, 0.34, 1.0)
def sign(kind):
    c = "#ffd98a"
    if kind == "lecture": return [B(0.17, 0.2, 0.02, -0.09, -0.11, 0, CREAM, e=[0, 12, 0]), B(0.17, 0.2, 0.02, 0.09, -0.11, 0, CREAM, e=[0, -12, 0]), B(0.02, 0.22, 0.03, 0, -0.12, 0.01, GOLD)]
    if kind == "studio": return [S(0.17, 0.13, 0.02, 0, -0.13, 0, CREAM, n=14)] + [S(0.035, 0.035, 0.02, x, y, 0.02, k, n=8) for x, y, k in ((-0.09, -0.02, "#e0567a"), (0, 0.03, "#f0b43c"), (0.09, -0.01, "#4f9fd0"), (-0.07, -0.1, "#5fae6c"))]
    if kind == "lab": return [L([[0.001, 0], [0.13, 0], [0.13, 0.03], [0.04, 0.15], [0.04, 0.24], [0.001, 0.24]], "#bfeee6", 12, (0, -0.13, 0)), S(0.03, 0.03, 0.03, 0.03, 0.12, 0, "#ff9fc0", n=7), S(0.022, 0.022, 0.022, -0.03, 0.17, 0, "#ffd95e", n=7)]
    if kind == "music": return [S(0.06, 0.045, 0.03, -0.08, -0.13, 0, c, n=9), S(0.06, 0.045, 0.03, 0.09, -0.1, 0, c, n=9), B(0.024, 0.24, 0.02, -0.034, -0.09, 0, c), B(0.024, 0.24, 0.02, 0.136, -0.06, 0, c), B(0.19, 0.05, 0.02, 0.05, 0.15, 0, c, e=[0, 0, 10])]
    return leaf(0, 0, 0, 0.4, c)
def globe(k=1.0): return [L([[0.001, 0], [0.14, 0], [0.12, 0.03], [0.03, 0.06], [0.025, 0.2]], WALD, 12), S(0.2, 0.2, 0.2, 0, 0.22, 0, "#6fb7d6", n=16), O(0.23, 0.012, 0, 0.42, 0, GOLD, n=20, e=[0, 30, 0], **M)] + [S(0.09, 0.07, 0.04, math.sin(a) * 0.17, 0.42 + b, math.cos(a) * 0.17, "#8fc07a", n=7, e=[0, math.degrees(a), 0]) for a, b in ((0.2, 0.03), (1.6, -0.04), (3.0, 0.05), (4.4, -0.02))]
def books(w, h=0.24, d=0.16, seed=1):
    q = random.Random(seed); p = []; x = -w / 2
    while x < w / 2 - 0.05: t = q.uniform(0.035, 0.07); k = q.uniform(0.75, 1); p.append(B(t - 0.004, h * k, d, x + t / 2, 0, 0, q.choice(("#8e2f4f", "#3f6f8f", "#d9a441", "#4f8a64", "#6b4a94", "#c9654a", "#f0dcb6", "#2f5d62")))); x += t
    return p
def plant(k=1.0, pot=COPPER):
    p = [C(0.17, 0.32, 0, 0, 0, pot, top=0.23, n=14), C(0.25, 0.05, 0, 0.3, 0, pot, n=14)]
    for i in range(13): a = i * 2.4; t = 0.16 + 0.3 * math.sqrt(i / 13); p.append(S(0.16, 0.2, 0.05, math.sin(a) * t, 0.5 + 0.55 * (1 - i / 13), math.cos(a) * t, ("#4f8a64", "#6fae7c", "#5d9a5c")[i % 3], n=7, e=[30, math.degrees(a), 0], g="sway"))
    return p


# ---------------------------------------------------------------- the hall
def clock():
    """The works of the tower clock behind the big face. The wheels, the hands and the pendulum turn in the code."""
    p = [*pane(2.9, 5.9, 0, 0, 0.03, "#43303c", None), frame(2.9, 5.9, 0.15, 0, 0, 0.12, STONE), B(3.3, 0.22, 0.5, 0, 0, 0.22, STONE, r=0.03), B(2.6, 0.9, 0.34, 0, 0.2, 0.2, WAL, f="woody", r=0.02), B(2.7, 0.07, 0.42, 0, 1.1, 0.2, WALD, f="woodx", r=0.02)]
    p += [B(2.3, 0.5, 0.02, 0, 0.4, 0.38, WALL_, f="woody", r=0.01), *leaf(0, 0.66, 0.4, 0.42, GOLD)]
    p += [{**C(1.12, 0.06, 0, 0, 0, "#fff3d2", n=40, e=[90, 0, 0], g="glow"), "p": [0, 4.0, 0.16]}, O(1.15, 0.075, 0, 4.0, 0.2, GOLD, n=40, **M), O(0.82, 0.014, 0, 4.0, 0.225, BERRY, n=36)]
    p += [B(0.07 if i % 3 else 0.11, 0.17 if i % 3 else 0.26, 0.03, math.sin(a) * 0.96, 4.0 + math.cos(a) * 0.96 - (0.085 if i % 3 else 0.13), 0.22, BERRY, e=[0, 0, -math.degrees(a)]) for i, a in enumerate([k * math.pi / 6 for k in range(12)])]
    return p
def wheel(R, n, c=GOLD, t=0.07):
    """A toothed wheel around its own middle."""
    p = [O(R * 0.86, R * 0.1, 0, 0, 0, c, n=26, **M), {**C(R * 0.2, t, 0, 0, 0, c, n=12, e=[90, 0, 0], **M), "p": [0, -t / 2 + 0.0, 0]}]
    p += [B(R * 0.13, R * 0.86, t * 0.5, math.sin(a) * R * 0.43, math.cos(a) * R * 0.43 - R * 0.43, 0, c, e=[0, 0, -math.degrees(a)], **M) for a in [k * math.pi * 2 / 5 for k in range(5)]]
    return p + [B(R * 0.15, R * 0.17, t, math.sin(a) * R, math.cos(a) * R - R * 0.085, 0, c, e=[0, 0, -math.degrees(a)], **M) for a in [k * math.pi * 2 / n for k in range(n)]]
def locker(c, open_=False):
    p = [B(0.5, 1.9, 0.42, 0, 0.08, 0.0, WALD), B(0.46, 1.84, 0.03, 0, 0.11, 0.215, c, r=0.015), *[B(0.24, 0.02, 0.02, 0, 1.66 + i * 0.06, 0.232, BERD if c != BERRY else GOLD) for i in range(3)], C(0.05, 0.02, 0.13, 1.0, 0.24, GOLD, n=12, e=[90, 0, 0], **M), B(0.14, 0.09, 0.012, 0, 1.44, 0.232, CREAM)]
    return p
def catlocker():
    """One locker stands open: scarves, a mug, a shelf. Whoever sleeps in there is a thing of its own."""
    return [B(0.5, 0.08, 0.42, 0, 0, 0, WALD), B(0.03, 1.9, 0.42, -0.235, 0.08, 0, BERRY), B(0.03, 1.9, 0.42, 0.235, 0.08, 0, BERRY), B(0.5, 1.9, 0.03, 0, 0.08, -0.2, BERD), B(0.5, 0.04, 0.42, 0, 1.95, 0, WALD), B(0.46, 0.03, 0.4, 0, 1.4, 0, CREAM), B(0.44, 0.14, 0.36, 0, 0.09, 0, "#e8b04a", r=0.05, f="plush"), T(0.03, [[-0.15, 1.36, 0.08], [-0.17, 0.95, 0.12], [-0.13, 0.62, 0.1]], "#8fb8d8", n=3), T(0.03, [[-0.09, 1.36, 0.08], [-0.07, 1.0, 0.13], [-0.1, 0.74, 0.1]], "#8fb8d8", n=3)] + move(books(0.26, 0.26, 0.2, 4), 0.05, 1.43, 0) + [B(0.44, 1.84, 0.025, 0, 0, 0, BERRY, r=0.015) | {"p": [0.44, 0.11, 0.34], "e": [0, -68, 0]}, F("heart", 0.1, 0.1, 0.01, 0.405, 1.5, 0.35, "#ff8fb0", e=[0, -68, 0])]
def cat():
    f, l = "#f2a65a", "#fff1e2"
    return [S(0.20, 0.115, 0.15, 0, 0, 0, f, n=14), S(0.12, 0.10, 0.105, 0.11, 0.04, 0.09, f, n=12), S(0.05, 0.036, 0.03, 0.13, 0.065, 0.185, l, n=8), S(0.013, 0.01, 0.01, 0.132, 0.105, 0.212, "#ff8fa8", n=6), K(0.036, 0.06, 0.045, 0.21, 0.07, f, n=5), K(0.036, 0.06, 0.175, 0.21, 0.07, f, n=5), T(0.034, [[-0.16, 0.05, 0.02], [-0.18, 0.05, 0.15], [-0.02, 0.045, 0.19]], f, n=4), B(0.16, 0.012, 0.2, 0, 0.225, 0, "#c9803c", r=0), O(0.075, 0.014, 0.10, 0.05, 0.07, BERRY, n=14, e=[70, 0, 0])]
def bench(w=1.5): return [B(w, 0.07, 0.42, 0, 0.42, 0, WALL_, f="woodx", r=0.02), B(w - 0.2, 0.07, 0.36, 0, 0.49, 0, BERRY, f="velvet", r=0.03)] + [B(0.09, 0.42, 0.36, s * (w / 2 - 0.14), 0, 0, WALD, r=0.02) for s in (-1, 1)]
def deandesk():
    p = [B(1.9, 0.72, 0.7, 0, 0, 0, WAL, f="woody", r=0.02), B(2.05, 0.07, 0.86, 0, 0.74, 0, WALD, f="woodx", r=0.02), B(1.5, 0.012, 0.6, 0, 0.81, 0.03, GREEN, f="leather")] + [B(0.52, 0.5, 0.03, x, 0.12, 0.36, WALL_, f="woody", r=0.012) for x in (-0.62, 0, 0.62)] + [*leaf(0, 0.38, 0.39, 0.3, GOLD)]
    # a lamp with a green shade, papers, an apple, a bowl of candy
    p += [C(0.09, 0.03, -0.75, 0.81, 0, GOLD, n=12, **M), C(0.014, 0.3, -0.75, 0.84, 0, GOLD, n=6, **M), D(0.2, 0.1, 0.11, -0.75, 1.1, 0.02, "#3f8f6c", n=14), S(0.05, 0.03, 0.04, -0.75, 1.075, 0.03, "#fff0c4", n=8, g="glow")]
    p += [B(0.26, 0.02, 0.34, 0.1, 0.822, 0.05, "#fffaf0", e=[0, 8, 0]), B(0.26, 0.02, 0.34, 0.12, 0.84, 0.06, "#f7ecd8", e=[0, -5, 0]), S(0.055, 0.05, 0.055, 0.55, 0.82, 0.1, "#d8434a", n=9), T(0.006, [[0.55, 0.91, 0.1], [0.56, 0.95, 0.1]], WALD, n=1), L([[0.001, 0], [0.05, 0], [0.12, 0.07], [0.11, 0.07], [0.001, 0.02]], COPPER, 12, (0.78, 0.82, -0.05))] + [S(0.025, 0.025, 0.025, 0.78 + math.sin(i * 2.2) * 0.05, 0.87, -0.05 + math.cos(i * 2.2) * 0.05, c, n=6) for i, c in enumerate(("#ff8fb0", "#ffd95e", "#8fd3ff", "#b99bf0", "#8fdcae"))]
    return p + move(globe(), -0.38, 0.81, -0.12, 0.8)
def highchair(): return [B(0.62, 0.1, 0.56, 0, 0.42, 0, BERRY, f="leather", r=0.04), B(0.66, 0.9, 0.1, 0, 0.5, -0.28, BERRY, f="leather", r=0.05), B(0.7, 0.06, 0.12, 0, 1.4, -0.28, WALD, r=0.03)] + [B(0.07, 0.42, 0.07, x, 0, z, WALD) for x in (-0.27, 0.27) for z in (-0.22, 0.22)] + [B(0.08, 0.08, 0.5, x, 0.66, -0.02, WALD, r=0.03) for x in (-0.33, 0.33)]
def shelfcase(w=2.6, h=2.6, seed=5):
    p = [B(w, h, 0.36, 0, 0, 0, WALD, f="woody"), B(w + 0.12, 0.12, 0.44, 0, h, 0, WAL, f="woodx", r=0.02)]; n = 5
    for j in range(n):
        y = 0.14 + j * (h - 0.2) / n; p += [B(w - 0.14, 0.04, 0.34, 0, y, 0.03, WALL_, f="woodx")]
        for i in range(2): x = (-0.25 + 0.5 * i) * (w - 0.1); p += move(books(w / 2 - 0.16 - (0.3 if (i + j) % 3 == 0 else 0), 0.34, 0.2, seed + i + j * 2), x - (0.1 if (i + j) % 3 == 0 else 0), y + 0.04, 0.09)
    p += [L([[0.001, 0], [0.05, 0], [0.1, 0.1], [0.06, 0.2], [0.03, 0.26], [0.05, 0.3]], COPPER, 12, (0.12, 0.14 + 2 * (h - 0.2) / n + 0.04, 0.1))]; return p
def stall():
    """The lemonade stall of the business class."""
    Y, W_ = "#ffd95e", "#fffaf0"; p = [B(1.9, 0.86, 0.6, 0, 0, 0, W_, r=0.02)] + [B(0.14, 0.86, 0.02, -0.88 + i * 0.293, 0, 0.31, Y) for i in range(7)] + [B(2.04, 0.06, 0.74, 0, 0.86, 0, WALL_, f="woodx", r=0.02)] + [C(0.03, 1.5, s * 0.92, 0.9, -0.24, W_, n=8) for s in (-1, 1)]
    for i in range(8): p += [B(0.27, 0.03, 0.95, -0.945 + i * 0.27, 2.36, 0.06, (Y, W_)[i % 2], e=[16, 0, 0]), F("half", 0.27, 0.22, 0.03, -0.945 + i * 0.27, 2.22, 0.52, (Y, W_)[i % 2], e=[180, 0, 0])]
    p += [S(0.17, 0.13, 0.12, 0, 1.9, 0.0, "#ffd23c", n=14), S(0.04, 0.03, 0.04, 0.18, 1.99, 0, "#ffd23c", n=7), F("leaf", 0.09, 0.16, 0.02, -0.12, 2.12, 0, "#5fae6c", e=[0, 0, 60])]
    return p


def hall():
    q = Room(); W, D_, H_ = 26.0, 8.6, 7.2; Z = -D_ / 2
    wl = lambda parts, x=0, y=0, **k: q.quiet(parts, at=(x, y, Z), **k)
    doors = ((-6.15, "lecture", "Lecture hall"), (-3.35, "studio", "Studio"), (3.35, "lab", "Science lab"), (6.15, "music", "Music room"))
    # paneling between the doors, a stone edge over it, tall windows above the doors
    cuts = [-13, -12.9, -11.1] + [e for x, *_ in doors for e in (x - 1.03, x + 1.03)] + [-1.6, 1.6, 13]; cuts = sorted(cuts); segs = [(-11.1, -7.18), (-5.12, -4.38), (-2.32, -1.6), (1.6, 2.32), (4.38, 5.12), (7.18, 13.0)]
    for a, b in segs: wl(panels(b - a, (a + b) / 2, 2.5))
    wl(panels(0.9, -12.95 + 0.35, 2.5))
    wl([B(W, 0.2, 0.3, 0, H_ - 0.2, 0.15, STONE), *[B(W / 2 - 1.5, 0.12, 0.2, s * (W / 4 + 0.75), 3.2, 0.1, STONE, r=0.02) for s in (-1, 1)], *[B(W / 2 - 1.5, 0.05, 0.24, s * (W / 4 + 0.75), 3.3, 0.12, GOLD, **M) for s in (-1, 1)]])
    for x in (-12.0, -8.9, 8.9, 12.0): wl(window(1.3, 2.7, x, 3.75))
    for x, *_ in doors: wl(window(1.2, 2.7, x, 3.75))
    for x in (-10.45, -7.5, -4.75, -1.95, 1.95, 4.75, 7.5, 10.45):      # stone ribs that meet under the ceiling
        wl([B(0.3, H_ - 3.2, 0.26, x, 3.2, 0.13, STONE, r=0.03), B(0.42, 0.24, 0.36, x, 3.2, 0.18, "#e3d2b2", r=0.03), B(0.42, 0.2, 0.34, x, 6.2, 0.17, "#e3d2b2", r=0.03)])
    for i, x in enumerate((-10.45, -4.75, 4.75, 10.45)): wl(banner(x, 5.9, (PURPLE, BERRY, BERRY, PURPLE)[i], sign="leaf" if i in (1, 2) else "x", z=0.32))
    for x in (-8.9, -3.35, 3.35, 8.9): q.quiet(lantern(x, 4.9, H_, 0.4))
    # doors
    for x, k, name in doors:
        wl(door(k), x); q.wall(1.9, 0.3, x, Z); q.tap(k, name, (x, 0, Z + 0.14), (1.6, 2.4, 0.4), f"go:co-{k}", icon=f"co-{k}", stand=[x, Z + 0.95], face=180)
    wl(door("out", 1.6, 2.4, "#4a7d6a"), -12.0); wl([*pane(0.62, 1.0, -12.42 + 0.42 * 0, 1.12, 0.115, "#cfeef8"), *pane(0.62, 1.0, -11.58, 1.12, 0.115, "#cfeef8")][:0] or [B(1.9, 0.02, 1.1, -12.0, 0, 0.75, GREEN, f="plush")])
    q.tap("out", "Go outside", (-12.0, 0, Z + 0.14), (1.7, 2.5, 0.4), "go:campus.college", icon="co-out", stand=[-12.0, Z + 0.95], face=180)
    # the clock
    wl(clock()); q.wall(2.7, 0.6, 0, Z + 0.2)
    for i, (x, y, z, R, n) in enumerate(((-0.62, 1.92, 0.24, 0.5, 14), (0.24, 1.68, 0.30, 0.34, 10), (0.80, 2.15, 0.22, 0.42, 12), (0.1, 2.42, 0.20, 0.30, 9))): q.quiet(wheel(R, n, (GOLD, "#c98a4a", COPPER, "#e6c27a")[i]), at=(x, y, Z + z), id=f"gear{i}")
    q.quiet([B(0.09, 0.62, 0.03, 0, -0.1, 0, INK, r=0.01), F("heart", 0.16, 0.16, 0.03, 0, 0.5, 0, INK)], at=(0, 4.0, Z + 0.27), id="hour"); q.quiet([B(0.06, 0.92, 0.03, 0, -0.12, 0, INK, r=0.01)], at=(0, 4.0, Z + 0.30), id="minute"); wl([{**C(0.08, 0.05, 0, 0, 0, GOLD, n=12, e=[90, 0, 0], **M), "p": [0, 4.0, 0.33]}])
    q.quiet([B(0.03, 1.5, 0.02, 0, -1.5, 0, GOLD, **M), {**C(0.17, 0.04, 0, 0, 0, GOLD, n=20, e=[90, 0, 0], **M), "p": [0, -1.55, 0]}], at=(0, 2.85, Z + 0.36), id="pendulum")
    q.tap("clock", "Big clock", (0, 1.1, Z + 0.2), (2.4, 4.0, 0.5), stand=[0, Z + 1.05], face=180)
    # pictures of what the classes made: two over each other beside every door
    for i, x in enumerate((-7.55, -4.75, -1.97, 1.97, 4.75, 7.55)):
        for y in (0.98, 1.72): wl([B(0.5, 0.65, 0.05, 0, 0, 0.09, GOLD, r=0.012, **M), B(0.44, 0.59, 0.02, 0, 0.03, 0.115, CREAM)] + leaf(0, 0.325, 0.126, 0.16, "#e6d3ae", t=0.004), x, y)
        q.tap(f"works{i}", "Exhibition", (x, 0.7, Z + 0.06), (0.62, 1.7, 0.2), "works", stand=[x, Z + 0.95], face=180)
    # lockers, one of them open
    for i in range(4):
        x = -10.75 + i * 0.52
        if i == 2: wl(catlocker(), x, 0); q.quiet(cat(), at=(x, 0.24, Z + 0.26), id="cat", sc=0.95)
        else: q.quiet(locker((BERRY, "#d9c39a", 0, "#d9c39a")[i]), at=(x, Z + 0.22))
    q.wall(2.1, 0.45, -9.97, Z + 0.22); q.tap("locker", "Open locker", (-9.71, 0, Z + 0.3), (0.5, 1.9, 0.4), stand=[-9.71, Z + 1.0], face=180)
    # the lemonade stall, and the corner of the dean
    q.quiet(stall(), at=(9.05, Z + 0.75), id="stall"); q.wall(1.9, 0.62, 9.05, Z + 0.75); q.wall(1.9, 0.35, 9.05, Z + 0.15); q.tap("lemon", "Lemonade stall", (9.05, 0, Z + 0.8), (1.9, 1.4, 0.6), "class:lemon", icon="co-lemon", stand=[9.05, Z + 1.75], face=180)
    wl(shelfcase(2.3, 2.85), 11.8, 0); q.quiet(highchair(), at=(11.75, Z + 0.72)); q.quiet(deandesk(), at=(11.75, Z + 1.65)); q.wall(2.1, 2.0, 11.75, Z + 1.05)
    q.tap("dean", "Your major", (11.75, 0, Z + 1.7), (1.9, 1.5, 0.8), icon="co-dean", stand=[11.75, Z + 2.6], face=180)
    # the floor: a long carpet, and the crest in the middle
    q.quiet([B(19.4, 0.012, 1.9, 0, 0, 0, BERRY, f="plush"), B(19.4, 0.014, 0.07, 0, 0, 0.84, GOLD), B(19.4, 0.014, 0.07, 0, 0, -0.84, GOLD)], at=(0.6, 0.0, 0.35))
    cr = [C(1.75, 0.018, 0, 0, 0, GOLD, n=48), C(1.66, 0.021, 0, 0, 0, BERD, n=48), C(1.28, 0.024, 0, 0, 0, CREAM, n=44), C(1.22, 0.026, 0, 0, 0, BERRY, n=44)] + leaf(0, 0.034, -0.3, 1.45, GOLD, flat=True) + [B(0.62, 0.014, 0.42, s * 0.32, 0.03, 0.74, CREAM, e=[0, s * -8, 0]) for s in (-1, 1)] + [B(0.4, 0.004, 0.02, s * 0.32, 0.045, 0.64 + k * 0.08, "#c9a87a", e=[0, s * -8, 0]) for s in (-1, 1) for k in range(4)] + [F("star", 0.17, 0.17, 0.01, math.sin(a) * 1.47, 0.03, math.cos(a) * 1.47, GOLD, e=[-90, 0, 0]) for a in [k * math.pi / 6 for k in range(12)]]
    q.quiet(cr, at=(0, 0, 0.35))
    for x in (-4.75, 4.75): q.quiet(bench(1.7), at=(x, 2.75)); q.wall(1.7, 0.42, x, 2.75)
    for i, x in enumerate((-5.15, 4.35)): q.sit(f"b{i}", (x, 0.55, 2.75), 0, stand=[x, 3.35])
    for x, z in ((-8.3, -3.75), (-2.15, -3.6), (2.15, -3.6)):
        q.quiet(plant(1.0 if abs(x) > 3 else 0.9, COPPER if abs(x) > 3 else BERRY), at=(x, z), sc=1.15 if abs(x) > 3 else 0.7); q.wall(0.4, 0.4, x, z)
    return {"id": "college", "name": "Old Hall", "icon": "co-hall", "kind": "room", "area": [-W / 2, Z, W / 2, -Z], "room": {"w": W, "d": D_, "h": H_, "wall": "#f1e2c9", "wallPat": "plain", "floor": "#efe3cf", "floor2": "#e3cfb6", "floorPat": "checker", "trim": WALD}, "view": VIEW,
            "arrive": {"start": {"at": [-12.0, Z + 1.3]}, "lecture": {"at": [-6.15, Z + 1.2]}, "studio": {"at": [-3.35, Z + 1.2]}, "lab": {"at": [3.35, Z + 1.2]}, "music": {"at": [6.15, Z + 1.2]}, "dean": {"at": [11.75, Z + 2.7], "face": 180}, "stall": {"at": [9.05, Z + 1.9]}},
            "props": q.props, "taps": q.taps, "lamps": [{"at": [x, 4.4, 0.4], "col": "#ffd9a0", "r": 4.5} for x in (-8.9, -3.35, 3.35, 8.9)] + [{"at": [0, 4.0, Z + 0.8], "col": "#ffe2a8", "r": 3.6, "always": True}, {"at": [11.0, 1.2, Z + 1.7], "col": "#ffe0a0", "r": 2.0, "always": True}]}



# ---------------------------------------------------------------- what the four rooms share
def back(q, W, Z, H_, x=0.0, h=1.15, windows=(), wall=WAL, dark=WALD):
    """Paneling with the door back to the hall at x, a stone edge, tall windows."""
    wl = lambda parts, x=0, y=0, **k: q.quiet(parts, at=(x, y, Z), **k)
    for a, b in ((-W / 2, x - 1.0), (x + 1.0, W / 2)):
        if b - a > 0.1: wl(panels(b - a, (a + b) / 2, h, 0.95, wall, dark))
    wl([B(W, 0.18, 0.26, 0, H_ - 0.18, 0.13, STONE), B(W, 0.05, 0.2, 0, H_ - 0.26, 0.1, GOLD, **M)])
    wl(door("hall", 1.4, 2.25), x); q.wall(1.8, 0.3, x, Z); q.tap("hall", "Old Hall", (x, 0, Z + 0.14), (1.5, 2.35, 0.4), "go:college." + q.id, icon="co-hall", stand=[x, Z + 0.95], face=180)
    for wx, w, hh, y in windows: wl(window(w, hh, wx, y))
    return wl
def table(w, d=0.85, top=WALL_, leg=WALD, h=0.78): return [B(w, 0.07, d, 0, h - 0.07, 0, top, f="woodx", r=0.02), B(w - 0.2, 0.1, d - 0.16, 0, h - 0.17, 0, leg)] + [B(0.09, h - 0.07, 0.09, x * (w / 2 - 0.1), 0, z * (d / 2 - 0.1), leg) for x in (-1, 1) for z in (-1, 1)]
def jar(x, y, z, c, k=1.0): return [C(0.05 * k, 0.11 * k, x, y, z, c, n=10), C(0.053 * k, 0.02 * k, x, y + 0.11 * k, z, WALL_, n=10)]
def flask(x, y, z, c, k=1.0): return [L([[0.001, 0], [0.09, 0], [0.095, 0.03], [0.03, 0.14], [0.03, 0.22], [0.001, 0.22]], c, 12, (x, y, z), g="glow") if k == 1 else L([[0.001, 0], [0.05, 0.01], [0.08, 0.07], [0.05, 0.13], [0.024, 0.16], [0.024, 0.26], [0.001, 0.26]], c, 12, (x, y, z), g="glow"), C(0.034, 0.03, x, y + (0.21 if k == 1 else 0.25), z, WALL_, n=8)]
def station(q, id, name, x, z, w, d=0.85, act=None, h=1.2, stand=None):
    q.wall(w, d, x, z); q.tap(id, name, (x, 0, z), (w, h, d), f"class:{act or id}", icon=f"co-{id}", stand=stand or [x, z + d / 2 + 0.55], face=180)
def new(id): q = Room(); q.id = id; return q
def place(q, name, icon, W, D_, H_, start, **room):
    """The room itself; `start` is in front of the door."""
    return {"id": f"co-{q.id}", "name": name, "icon": icon, "kind": "room", "area": [-W / 2, -D_ / 2, W / 2, D_ / 2], "room": {"w": W, "d": D_, "h": H_, "trim": WALD, **room}, "view": VIEW, "arrive": {"start": {"at": [start, -D_ / 2 + 1.25]}}, "props": q.props, "taps": q.taps, "lamps": q.lamps}


# ---------------------------------------------------------------- the lecture hall
def lecture():
    q = new("lecture"); W, D_, H_ = 17.0, 9.6, 8.4; Z = -D_ / 2
    wl = back(q, W, Z, H_, -7.35, 1.15, ((1.3, 1.25, 3.0, 2.95), (3.6, 1.25, 3.0, 2.95), (5.9, 1.25, 3.0, 2.95), (7.9, 0.9, 2.7, 3.1)))
    # the stage, the great board over it in a gilded frame (the code writes on it), curtains, the speaker's desk
    sx = -3.85; q.quiet([B(4.9, 0.24, 3.5, 0, 0, 0, WALL_, f="woodx", r=0.02), B(4.94, 0.05, 3.54, 0, 0.2, 0, "#d9a877", f="woodx", r=0.01), B(1.5, 0.12, 0.34, 0, 0, 1.9, WALD, r=0.02)], at=(sx, Z + 1.8))
    wl([B(4.3, 0.12, 0.1, 0, 1.38, 0.06, GOLD, r=0.02, **M), B(4.3, 0.12, 0.1, 0, 4.06, 0.06, GOLD, r=0.02, **M)] + [B(0.12, 2.7, 0.1, s * 2.09, 1.42, 0.06, GOLD, r=0.02, **M) for s in (-1, 1)] + [B(1.5, 0.05, 0.14, 0, 1.3, 0.1, WALD)] + leaf(0, 4.4, 0.1, 0.52, GOLD), sx)
    for s in (-1, 1): wl([part("drape", [0.62, 4.6, 0.16], [0, 0.24, 0.16], BERRY, f="velvet"), B(0.7, 0.1, 0.12, 0, 2.0, 0.2, GOLD, r=0.03)] if False else [C(0.09, 4.6, i * 0.15, 0.24, 0.16 + 0.03 * (i % 2), (BERRY, BERD)[i % 2], n=8) for i in range(-2, 3)] + [B(0.8, 0.09, 0.3, 0, 1.75, 0.18, GOLD, r=0.03)], sx + s * 2.62)
    wl([T(0.05, [[-3.1, 0, 0.2], [3.1, 0, 0.2]], GOLD, n=1, **M)], sx, 4.92)
    q.quiet([B(0.62, 0.98, 0.42, 0, 0, 0, WAL, f="woody", r=0.02), B(0.74, 0.05, 0.54, 0, 0.98, 0.0, WALD, r=0.02, e=[14, 0, 0]), *leaf(0, 0.58, 0.22, 0.36, GOLD), T(0.012, [[0.18, 1.02, 0], [0.2, 1.2, 0.02], [0.12, 1.3, 0.08]], INK, n=4), S(0.035, 0.035, 0.035, 0.11, 1.28, 0.1, INK, n=7)], at=(sx + 1.55, 0.24, Z + 2.55), id="lectern")
    q.tap("pitch", "Pitch class", (sx + 1.55, 0.24, Z + 2.55), (0.9, 1.4, 0.7), "class:pitch", icon="co-pitch", stand=[sx + 0.6, Z + 2.7], face=70)
    # rows that rise to the right; everybody looks to the stage
    n = 5; x0 = 0.9; sp = 1.2; L_ = 5.6; zc = Z + 0.35 + L_ / 2
    for i in range(n):
        h = 0.36 * i; x = x0 + i * sp
        q.quiet([B(sp + 0.02, h + 0.06, L_, 0.12, 0, 0, WALL_, f="woodz"), B(0.05, 0.8, L_ - 0.3, -0.42, h, 0, WAL, f="woodz", r=0.01), B(0.44, 0.05, L_ - 0.2, -0.28, h + 0.8, 0, WALD, f="woodz", r=0.015), B(0.4, 0.07, L_ - 0.3, 0.34, h + 0.42, 0, BERRY, f="velvet", r=0.03), B(0.08, 0.5, L_ - 0.3, 0.55, h + 0.5, 0, WAL, f="woodz", r=0.02), B(0.3, 0.42, 0.06, 0.34, h, -L_ / 2 + 0.3, WALD), B(0.3, 0.42, 0.06, 0.34, h, L_ / 2 - 0.3, WALD), B(sp, 0.03, 0.05, 0.12, h + 0.06, L_ / 2, GOLD, **M)], at=(x, zc))
        # books, cups, laptops
        for k in range(3):
            z = -2.1 + k * 1.75 + (i % 2) * 0.5; c = ("#8e2f4f", "#3f6f8f", "#d9a441", "#4f8a64", "#6b4a94")[(i * 2 + k) % 5]; q.quiet([B(0.2, 0.035, 0.28, 0, 0, 0, c, e=[0, k * 20 - 15, 0]), B(0.18, 0.03, 0.26, 0, 0.035, 0, "#fffaf0", e=[0, 8, 0])] if (i + k) % 3 else [C(0.04, 0.1, 0, 0, 0, "#fff8ea", n=9, top=0.05), C(0.042, 0.03, 0, 0.04, 0, BERRY, n=9)], at=(x - 0.28, h + 0.85, zc + z))
    q.wall(n * sp + 0.6, L_, x0 + n * sp / 2 - 0.25, zc)
    for i, z in enumerate((-1.75, 0.0, 1.75)): q.sit(f"r{i}", (x0 + 0.34, 0.5, zc + z), -90, stand=[x0 - 0.85, zc + z], icon="seat" if i == 2 else None)
    for x in (-3.85, 1.6, 5.4): q.quiet(lantern(x if x > 0 else -7.3, 4.6, H_, 0.6)); q.lamps.append({"at": [x, 4.2, 0.6], "col": "#ffd9a0", "r": 4.6})
    q.quiet(globe(1.6), at=(-6.45, 0, Z + 1.5), sc=1.5, id="globe"); q.wall(0.5, 0.5, -6.45, Z + 1.5)
    q.quiet([B(9.0, 0.012, 1.3, 0, 0, 0, BERRY, f="plush"), B(9.0, 0.014, 0.05, 0, 0, 0.56, GOLD), B(9.0, 0.014, 0.05, 0, 0, -0.56, GOLD)], at=(-3.6, 3.2))
    q.quiet(plant(1.0), at=(8.0, Z + 6.6), sc=1.2); q.wall(0.4, 0.4, 8.0, Z + 6.6)
    return place(q, "Lecture hall", "co-lecture", W, D_, H_, -7.35, wall="#f3e6d0", floor="#c98f63", floor2="#b67c52", floorPat="planks")


# ---------------------------------------------------------------- the studio
def roll(x, y, z, c, l=0.9): return [C(0.055, l, x, y, z, c, n=10), C(0.018, l + 0.08, x, y - 0.04, z, WALL_, n=6)]
def studio():
    q = new("studio"); W, D_, H_ = 18.6, 8.2, 5.6; Z = -D_ / 2
    wl = back(q, W, Z, H_, -8.1, 1.0, [(x, 1.5, 2.6, 2.3) for x in (-5.4, -2.7, 0.0, 2.7, 5.4, 8.0)], "#c9a27a", "#a87f58"); T_ = "#d9b48a"
    # the form on its round step, rolls of cloth
    q.quiet([C(0.78, 0.2, 0, 0, 0, WALL_, n=30), C(0.8, 0.05, 0, 0.14, 0, BERRY, n=30), C(0.7, 0.03, 0, 0.21, 0, CREAM, n=30)], at=(-5.4, Z + 1.75)); station(q, "drape", "Draping", -5.4, Z + 1.75, 1.5, 1.4, h=1.95)
    p = [B(1.5, 0.08, 0.36, 0, 0, 0, T_, r=0.02), B(1.5, 0.05, 0.3, 0, 0.62, 0, T_, r=0.02), B(0.06, 1.0, 0.3, -0.75, 0, 0, T_), B(0.06, 1.0, 0.3, 0.75, 0, 0, T_)]
    for i, c in enumerate(("#8e2f4f", "#e8b04a", "#7dbfa8", "#cdb1ff", "#f5a5b8", "#3f6f8f", "#fff4e2", "#e0714a")): p += roll(-0.6 + i * 0.17, 0.08, 0.02 + 0.05 * (i % 2), c, 1.05 + 0.1 * (i % 3))
    wl(move(p, 0, 0, 0.3), -5.4); q.wall(1.6, 0.4, -5.4, Z + 0.3)
    # dyeing: three pots of color, cloth on a line
    q.quiet(table(1.9, 0.95, "#e9dcc6", "#a87f58"), at=(-2.7, Z + 1.5)); station(q, "dye", "Dyeing", -2.7, Z + 1.5, 1.9, 0.95)
    for i, c in enumerate(("#3a5bb8", "#e0567a", "#f0b43c")): q.quiet([L([[0.001, 0], [0.16, 0], [0.2, 0.04], [0.21, 0.24], [0.23, 0.26], [0.2, 0.26], [0.19, 0.2], [0.001, 0.2]], "#fffaf0", 18), O(0.222, 0.012, 0, 0.26, 0, "#2f5d8f", n=20, e=[90, 0, 0]), C(0.19, 0.01, 0, 0.2, 0, c, n=18)], at=(-3.3 + i * 0.6, 0.78, Z + 1.22), sc=0.78)
    wl([T(0.008, [[-1.1, 2.2, 0.3], [0, 2.08, 0.34], [1.1, 2.2, 0.3]], "#fff", n=6)] + [B(0.36, 0.55, 0.012, x, 1.55, 0.33, c, r=0) for x, c in ((-0.68, "#7f9be0"), (0.0, "#f3a6bb"), (0.68, "#f7d589"))] + [B(0.36, 0.07, 0.014, x, 1.62 + k * 0.17, 0.331, "#fffaf0") for x in (-0.68, 0.0, 0.68) for k in range(3)], -2.7)
    # marbling: a tray of water, jars with stones ground to powder
    q.quiet(table(1.9, 0.95, "#e9dcc6", "#a87f58"), at=(0, Z + 1.5)); station(q, "marble", "Marbling", 0, Z + 1.5, 1.9, 0.95)
    q.quiet([B(1.16, 0.06, 0.8, 0, 0, 0, "#fffaf0", r=0.02), B(1.06, 0.01, 0.7, 0, 0.055, 0, "#cfe6ea")], at=(0.1, 0.78, Z + 1.5), id="tray")
    p = [B(1.7, 0.05, 0.24, 0, 1.3, 0.14, T_, r=0.01), B(1.7, 0.05, 0.24, 0, 1.72, 0.14, T_, r=0.01)]
    for i, c in enumerate(("#2f55b0", "#c9403a", "#e8a92f", "#2f8f6c", "#7a4ab0", "#e86f9a", "#2b2836", "#5fc0c8", "#d9743a", "#f3e3c0")): p += jar(-0.72 + (i % 5) * 0.36, 1.35 + 0.42 * (i // 5), 0.15, c, 1.2)
    wl(p, 0)
    # the potter's wheel, a kiln, pots
    q.quiet([C(0.42, 0.5, 0, 0, 0, "#8f9aa3", n=22, top=0.4), C(0.5, 0.12, 0, 0.5, 0, "#b9c4c9", n=24), C(0.44, 0.02, 0, 0.61, 0, "#7f8a92", n=24)], at=(2.7, Z + 1.55), id="basin"); station(q, "clay", "Pottery", 2.7, Z + 1.55, 1.3, 1.1)
    p = [B(1.8, 0.05, 0.28, 0, 1.22, 0.16, T_, r=0.01), B(1.8, 0.05, 0.28, 0, 1.72, 0.16, T_, r=0.01)]
    for i, (c, a) in enumerate((("#c9654a", 0.1), ("#7dbfa8", 0.08), ("#f0dcb6", 0.11), ("#3f6f8f", 0.07), ("#e8b04a", 0.09), ("#8e2f4f", 0.08), ("#e6e0d2", 0.1), ("#6fae7c", 0.07))): p += [L([[0.001, 0], [a * 0.6, 0], [a, 0.1], [a * 0.8, 0.2], [a * 0.45, 0.24], [a * 0.6, 0.29], [a * 0.5, 0.29], [0.001, 0.2]], c, 16, (-0.7 + (i % 4) * 0.46, 1.27 + 0.5 * (i // 4), 0.16), f="gloss")]
    wl(p, 2.7)
    # the card model, the room under a sun of brass
    for x, id, name in ((5.4, "card", "Model room"), (8.0, "sunroom", "Daylight")): q.quiet(table(1.8, 0.95, "#e9dcc6", "#a87f58"), at=(x, Z + 1.5)); station(q, id, name, x, Z + 1.5, 1.8, 0.95, h=1.5)
    q.quiet([B(0.7, 0.012, 0.5, 0, 0, 0, "#f3e6d0"), B(0.7, 0.42, 0.02, 0, 0, -0.24, "#fffaf0"), B(0.02, 0.42, 0.5, -0.34, 0, 0, "#f7ecd8"), B(0.26, 0.08, 0.14, 0, 0.012, -0.12, "#e58fa6", r=0.02), B(0.26, 0.12, 0.04, 0, 0.05, -0.19, "#e58fa6", r=0.02), C(0.05, 0.05, 0.2, 0.012, 0.05, "#7dbfa8", n=10)], at=(5.4, 0.78, Z + 1.5), id="cardmodel")
    q.quiet([B(0.7, 0.012, 0.5, 0, 0, 0, "#c98f63"), B(0.7, 0.42, 0.02, 0, 0, -0.24, "#f3e6d0"), B(0.02, 0.42, 0.5, 0.34, 0, 0, "#f3e6d0"), T(0.012, ring(1, lambda a: [0, 0, 0]) and [[-0.62, 0.05, 0], [-0.45, 0.52, 0], [0, 0.72, 0], [0.45, 0.52, 0], [0.62, 0.05, 0]], GOLD, n=6, **M), S(0.09, 0.09, 0.09, -0.38, 0.5, 0, "#ffe27a", n=12, g="glow")], at=(8.0, 0.78, Z + 1.5), id="sunmodel")
    wl([B(0.5, 0.36, 0.015, x, y, 0.02, c, e=[0, 0, a]) for x, y, c, a in ((-0.5, 1.35, "#fffaf0", 3), (0.12, 1.42, "#f7dfe4", -4), (0.62, 1.32, "#e3f0ec", 2))] + [B(0.3, 0.02, 0.018, x, y, 0.03, "#8e2f4f") for x, y in ((-0.5, 1.5), (0.12, 1.55), (0.62, 1.46))] + [B(0.2, 0.14, 0.018, x, y, 0.03, c) for x, y, c in ((-0.55, 1.53, "#7dbfa8"), (0.62, 1.49, "#e8b04a"))], 5.4)
    for x in (-5.4, 0.0, 5.4): q.quiet([C(0.02, 0.9, 0, 0.3, 0, GOLD, n=6, **M), D(0.34, 0.22, 0.34, 0, 0, 0, TEAL, n=18), C(0.3, 0.02, 0, 0, 0, "#fff3cf", n=18, g="glow")], at=(x, 4.2, Z + 1.9)); q.lamps.append({"at": [x, 3.7, Z + 2.0], "col": "#ffe2b0", "r": 4.2})
    q.quiet([B(5.4, 0.012, 1.8, 0, 0, 0, "#7dbfa8", f="plush"), B(5.1, 0.015, 1.5, 0, 0, 0, "#f3e6d0", f="stripe")], at=(-3.9, 1.7)); q.quiet([B(5.4, 0.012, 1.8, 0, 0, 0, "#e8b04a", f="plush"), B(5.1, 0.015, 1.5, 0, 0, 0, "#f7dfe4", f="stripe")], at=(4.6, 1.7))
    q.quiet(plant(1.0, "#c9654a"), at=(-6.8, Z + 0.5), sc=1.0); q.wall(0.35, 0.35, -6.8, Z + 0.5)
    return place(q, "Studio", "co-studio", W, D_, H_, -8.1, wall="#fbf1e2", floor="#d9a878", floor2="#c69163", floorPat="planks")


# ---------------------------------------------------------------- the lab
def lab():
    q = new("lab"); W, D_, H_ = 13.0, 8.2, 5.6; Z = -D_ / 2; G_ = "#4f8f86"; GD = "#35695f"
    wl = back(q, W, Z, H_, -5.4, 1.15, ((5.2, 1.4, 2.7, 2.3),), G_, GD)
    # the board full of chalk, shelves of bottles that glow
    wl([B(3.6, 1.9, 0.06, 0, 1.55, 0.04, "#2f5a4e"), *[B(3.76, 0.09, 0.1, 0, y, 0.05, WALL_, f="woodx") for y in (1.48, 3.42)], *[B(0.09, 2.0, 0.1, s * 1.84, 1.48, 0.05, WALL_, f="woody") for s in (-1, 1)], B(3.4, 0.04, 0.14, 0, 1.44, 0.1, WALL_)], -1.5, 0, id="chalk")
    CH = "#eef6ea"; doodle = [T(0.012, [[-1.5, 1.8, 0.08], [-1.3, 2.7, 0.08], [-1.2, 2.7, 0.08], [-1.0, 1.8, 0.08], [-1.5, 1.8, 0.08]], CH, n=8)] + [O(0.07 + 0.03 * (i % 3), 0.01, -1.25 + math.sin(i * 1.7) * 0.22, 2.85 + i * 0.07, 0.08, ("#ffc2d4", "#ffe59a", "#b9e6ff")[i % 3], n=14) for i in range(6)] + [T(0.012, [[-0.5, 2.5, 0.08], [0.1, 2.5, 0.08], [0.3, 2.5, 0.08]], CH, n=2), F("tri", 0.42, 0.4, 0.01, 0.4, 2.3, 0.08, "#6f9f92", n=1, e=[0, 0, 180])] + [B(0.8, 0.02, 0.01, 0.98, 2.46 + (i - 2) * 0.02, 0.08, c, e=[0, 0, (i - 2) * -9]) for i, c in enumerate(("#ff8f8f", "#ffc27a", "#ffeb8f", "#9be0a8", "#9ac6ff"))] + [F("heart", 0.2, 0.2, 0.01, 1.4, 3.1, 0.08, "#ffc2d4"), F("star", 0.2, 0.2, 0.01, -0.3, 3.1, 0.08, "#ffe59a"), O(0.16, 0.01, 0.4, 1.86, 0.08, CH, n=18), O(0.3, 0.008, 0.4, 1.86, 0.08, CH, n=22, sc=[1, 0.35, 1])]
    wl(doodle, -1.5)
    p = [B(2.2, 2.5, 0.06, 0, 1.15, 0.05, GD, f="woody")] + [B(0.06, 2.5, 0.34, s * 1.08, 1.15, 0.18, GD, f="woody") for s in (-1, 1)]
    for j in range(4):
        y = 1.22 + j * 0.6; p += [B(2.06, 0.04, 0.3, 0, y, 0.18, "#e9dcc6")]
        for i in range(7): c = ("#ff9fc0", "#ffd95e", "#8fe0c8", "#b99bf0", "#8fd3ff", "#ffb27a", "#a8e08a")[(i * 3 + j) % 7]; p += flask(-0.9 + i * 0.3, y + 0.04, 0.2, c, 1 if (i + j) % 2 else 0)
    wl(p, 2.45)
    # two long benches
    for x, id, name in ((-1.5, "foam", "Foam class"), (2.5, "light", "Light class")):
        q.quiet([B(2.5, 0.78, 0.9, 0, 0, 0, "#f3efe4", r=0.02), B(2.64, 0.07, 1.04, 0, 0.78, 0, "#3f4a50" if id == "light" else "#e4eeea", f="gloss", r=0.02)] + [B(0.56, 0.6, 0.03, -0.9 + i * 0.6, 0.1, 0.46, G_, r=0.015) for i in range(4)] + [C(0.02, 0.14, -0.9 + i * 0.6, 0.42, 0.48, GOLD, n=6, e=[0, 0, 90], **M) for i in range(4)], at=(x, Z + 1.75)); station(q, id, name, x, Z + 1.75, 2.6, 1.0, h=1.5)
    q.quiet(flask(-0.95, 0, 0, "#ff9fc0") + flask(-0.72, 0, 0.1, "#8fd3ff", 0) + flask(0.95, 0, 0, "#ffd95e") + [B(0.3, 0.02, 0.22, 0.6, 0, 0.12, "#fffaf0", e=[0, 14, 0])], at=(-1.5, 0.85, Z + 1.75), id="foamset")
    q.quiet([F("tri", 0.24, 0.22, 0.2, 0.1, 0.02, 0, "#d8f0ff", n=1, e=[0, 0, 180], g="glass"), C(0.05, 0.16, -0.7, 0, 0, INK, n=12, e=[0, 0, 90]), S(0.04, 0.04, 0.04, -0.6, 0.03, 0, "#fff6c8", n=8, g="glow")] + [B(0.7, 0.008, 0.03, 0.6, 0.05 + i * 0.012, 0, c, g="glow", e=[0, (i - 2) * 6, 0]) for i, c in enumerate(("#ff7a7a", "#ffb45e", "#ffe86a", "#7fe08f", "#7ab8ff"))], at=(2.5, 0.85, Z + 1.75), id="lightset")
    # a tall glass pillar of bubbles, the planets under the ceiling
    q.quiet([C(0.34, 0.3, 0, 0, 0, GD, n=20), C(0.26, 2.5, 0, 0.3, 0, "#bfeaf0", n=20, g="glass"), C(0.34, 0.2, 0, 2.8, 0, GD, n=20), C(0.24, 0.04, 0, 0.3, 0, "#aef0ff", n=18, g="glow")], at=(5.3, Z + 0.7), id="pillar"); q.wall(0.7, 0.7, 5.3, Z + 0.7); q.tap("pillar", "Bubble tower", (5.3, 0, Z + 0.7), (0.75, 3.0, 0.75), stand=[5.3, Z + 1.75], face=180)
    pl = [S(0.42, 0.42, 0.42, 0, 0, 0, "#ffd766", n=16, g="glow"), T(0.01, [[0, 0.84, 0], [0, 1.4, 0]], GOLD, n=1)]
    for i, (R, a, c, k) in enumerate(((0.75, 0.5, "#e8a48f", 0.1), (1.05, 2.4, "#e8c98a", 0.15), (1.4, 4.0, "#7fb8e0", 0.16), (1.75, 5.6, "#e0745e", 0.12), (2.15, 1.3, "#e6bd92", 0.28))): x, z = math.cos(a) * R, math.sin(a) * R * 0.6; pl += [S(k, k, k, x, 0.42 - k, z, c, n=12), T(0.007, [[0, 0.95, 0], [x, 0.95, z], [x, 0.42 + k, z]], GOLD, n=1)] + ([O(k * 1.6, 0.02, x, 0.42, z, "#f3dcb6", n=22, e=[76, 0, 10])] if i == 4 else [])
    q.quiet(pl, at=(0.6, 4.0, 0.2), id="planets")
    for x in (-3.4, 3.4): q.quiet(lantern(x, 4.3, H_, 0.4))
    q.lamps += [{"at": [x, 3.9, 0.4], "col": "#e6fff2", "r": 4.4} for x in (-3.4, 3.4)] + [{"at": [2.45, 2.4, Z + 0.7], "col": "#d8c8ff", "r": 2.6, "always": True}]
    q.quiet([B(1.1, 0.85, 0.5, 0, 0, 0, GD, f="woody", r=0.02), B(1.2, 0.05, 0.6, 0, 0.85, 0, "#e9dcc6", r=0.01)] + move(plant(0.8, "#e8b04a"), 0.25, 0.9, 0, 0.75) + move(globe(), -0.3, 0.9, 0, 0.9), at=(-3.75, Z + 0.4)); q.wall(1.2, 0.6, -3.75, Z + 0.4)
    return place(q, "Science lab", "co-lab", W, D_, H_, -5.4, wall="#eef6f0", wallPat="tile", wall2="#dcebe3", floor="#e9efe9", floor2="#cfe0d8", floorPat="checker")


# ---------------------------------------------------------------- the music room
def harp():
    p = [T(0.045, [[-0.32, 0.08, 0], [-0.36, 0.9, 0], [-0.3, 1.42, 0], [-0.1, 1.36, 0], [0.12, 1.2, 0], [0.34, 1.32, 0]], GOLD, n=6, **M), T(0.07, [[-0.3, 0.1, 0], [0.02, 0.6, 0], [0.34, 1.3, 0]], "#c98a4a", n=5), B(0.6, 0.1, 0.34, -0.12, 0, 0, "#c98a4a", r=0.03)]
    return p + [T(0.005, [[-0.26 + i * 0.055, 1.38 - abs(i - 4) * 0.022, 0], [-0.26 + i * 0.055, 0.2 + i * 0.105, 0]], ("#fffaf0", "#ff9fc0")[i % 4 == 0], n=1) for i in range(1, 10)]
def drum(c="#c9753f"): return [L([[0.001, 0.12], [0.16, 0.14], [0.3, 0.3], [0.34, 0.52], [0.34, 0.56]], c, 22, **M), C(0.335, 0.02, 0, 0.55, 0, "#fff4e0", n=22), O(0.345, 0.018, 0, 0.56, 0, GOLD, n=24, e=[90, 0, 0], **M)] + [T(0.018, [[math.sin(a) * 0.3, 0.4, math.cos(a) * 0.3], [math.sin(a) * 0.34, 0, math.cos(a) * 0.34]], INK, n=1) for a in (0.5, 2.6, 4.7)]
def stand(): return [C(0.012, 0.95, 0, 0, 0, INK, n=6), B(0.44, 0.3, 0.02, 0, 0.92, 0.02, INK, r=0.01, e=[-18, 0, 0]), B(0.36, 0.26, 0.01, 0, 0.95, 0.035, "#fffaf0", e=[-18, 0, 0])] + [T(0.012, [[0, 0.12, 0], [math.sin(a) * 0.22, 0, math.cos(a) * 0.22]], INK, n=1) for a in (0, 2.1, 4.2)]
def chair(): return [B(0.44, 0.05, 0.42, 0, 0.44, 0, BERRY, f="velvet", r=0.02), B(0.42, 0.44, 0.04, 0, 0.52, -0.2, BERRY, f="velvet", r=0.02)] + [B(0.035, 0.44, 0.035, x, 0, z, GOLD, **M) for x in (-0.19, 0.19) for z in (-0.18, 0.18)]
def music():
    q = new("music"); W, D_, H_ = 13.6, 8.6, 7.0; Z = -D_ / 2
    wl = back(q, W, Z, H_, -5.7, 1.15, ((-3.5, 1.2, 2.7, 2.35), (4.4, 0.01, 0.01, -3)))
    # a shell of wood behind the players, with curtains
    n = 9
    for i in range(n): a = math.radians(-64 + 128 * i / (n - 1)); q.quiet([B(0.72, 3.5 + 0.55 * math.cos(a), 0.08, 0, 0.18, 0, (WALL_, "#a9745a")[i % 2], f="woody", r=0.02), B(0.6, 0.05, 0.03, 0, 3.2, 0.05, GOLD, **M)], at=(-0.4 + math.sin(a) * 2.75, Z + 1.95 - math.cos(a) * 1.75), ry=-math.degrees(a))
    q.quiet([C(3.0, 0.18, 0, 0, 0, WALL_, n=40, sc=[1, 1, 0.66]), C(3.05, 0.05, 0, 0.08, 0, GOLD, n=40, sc=[1, 1, 0.66], **M)], at=(-0.4, Z + 1.95)); q.wall(5.6, 3.6, -0.4, Z + 1.8)
    for x, z in ((-2.35, 2.05), (-0.95, 2.55), (1.55, 2.05)): q.quiet(stand(), at=(x, 0.18, Z + z + 0.62))
    q.quiet(harp(), at=(-2.1, 0.18, Z + 1.55), id="harp", sc=1.05, ry=20); q.quiet(drum(), at=(0.6, 0.18, Z + 0.95 + 0.35), id="drum1"); q.quiet(drum("#b8652f"), at=(1.3, 0.18, Z + 1.0 + 0.35), id="drum2")
    # where the conductor stands
    q.quiet([B(1.0, 0.16, 0.8, 0, 0, 0, WAL, r=0.02), B(0.92, 0.02, 0.72, 0, 0.16, 0, BERRY, f="plush")] + [T(0.02, [[-0.46, 0.16, 0.38], [-0.46, 0.95, 0.38], [0.46, 0.95, 0.38], [0.46, 0.16, 0.38]], GOLD, n=1, **M)], at=(-0.4, 0.95), id="podium"); station(q, "conduct", "Conducting", -0.4, 0.95, 1.0, 0.8, h=1.6, stand=[0.5, 1.3])
    # the wall she writes music on, a piano under a cover of flowers
    wl([B(3.0, 1.9, 0.06, 0, 1.6, 0.05, "#fffaf0"), *[B(3.16, 0.1, 0.12, 0, y, 0.06, GOLD, r=0.02, **M) for y in (1.52, 3.48)], *[B(0.1, 2.0, 0.12, s * 1.54, 1.52, 0.06, GOLD, r=0.02, **M) for s in (-1, 1)]] + [B(2.8, 0.014, 0.01, 0, 1.95 + i * 0.2, 0.085, "#d9c7a4") for i in range(7)] + [S(0.085, 0.075, 0.015, -1.2 + i * 0.27, 1.87 + h * 0.2, 0.09, c, n=12) for i, (h, c) in enumerate(((1, "#e8a92f"), (2, "#e8a92f"), (4, "#c9405f"), (3, "#c9405f"), (5, "#3f9fc0"), (4, "#3f9fc0"), (2, "#c9405f"), (3, "#e8a92f"), (1, "#6b4a94"), (0, "#6b4a94")))], 4.75); q.tap("compose", "Composing", (4.75, 0.9, Z + 0.1), (3.0, 2.6, 0.3), "class:compose", icon="co-compose", stand=[4.75, Z + 1.35], face=180)
    q.quiet([B(1.3, 0.62, 0.5, 0, 0.4, 0, INK, f="gloss", r=0.02), B(1.36, 0.05, 0.56, 0, 1.0, 0, INK, f="gloss", r=0.02), B(1.3, 0.05, 0.26, 0, 0.66, 0.34, INK, f="gloss"), B(1.2, 0.03, 0.16, 0, 0.71, 0.36, "#fffaf0"), *[B(0.03, 0.02, 0.09, -0.54 + i * 0.083, 0.735, 0.33, INK) for i in range(14) if i % 7 not in (2, 6)], B(0.1, 0.66, 0.1, -0.56, 0, 0.36, INK), B(0.1, 0.66, 0.1, 0.56, 0, 0.36, INK), B(1.3, 0.4, 0.4, 0, 0, -0.03, INK)] + move(plant(0.6, "#e8b04a"), -0.4, 1.05, 0, 0.5), at=(5.7, 0.9), ry=-90, id="piano"); q.wall(0.6, 1.4, 5.7, 0.9); q.tap("piano", "Piano", (5.6, 0, 0.9), (0.8, 1.2, 1.4), stand=[4.75, 0.9], face=90)
    for x in (-3.6, 2.8): q.quiet(lantern(x, 4.4, H_, 0.4))
    q.lamps += [{"at": [x, 4.0, 0.4], "col": "#ffd9a0", "r": 4.4} for x in (-3.6, 2.8)] + [{"at": [-0.4, 3.3, Z + 2.4], "col": "#ffe2b0", "r": 3.4, "always": True}]
    q.quiet([C(2.0, 0.012, 0, 0, 0, BERRY, n=36, f="plush"), C(1.85, 0.015, 0, 0, 0, "#f3dcc0", n=36), C(1.75, 0.018, 0, 0, 0, BERRY, n=36, f="plush")], at=(-0.4, 1.3))
    return place(q, "Music room", "co-music", W, D_, H_, -5.7, wall="#f7e9d2", wallPat="damask", wall2="#f0dcbc", floor="#c98f63", floor2="#b67c52", floorPat="herringbone")


def write(p):
    save(os.path.join(OUT, f"{p['id']}.json"), p); print(p["id"], len(p["props"]), "things", len(p["taps"]), "taps")


if __name__ == "__main__":
    write(hall())
    for f in (lecture, studio, lab, music): write(f())
