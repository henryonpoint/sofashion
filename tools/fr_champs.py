"""The avenue of France: cream stone, zinc roofs, iron balconies, and the great arch at its end. Writes fr-champs. Run it alone: python3 tools/fr_champs.py
The street runs along x with its fronts at z = F0; in the middle it opens (MOUTH wide each way) onto the avenue that leads away to the arch at z = ARC. The little cars there go round and round in src/places/fr-champs.ts."""
import math, os, random
import townkit
from townkit import *

HOME_READY = False  # True once the home `champs` exists with an arrival `door`: then its front door opens
townkit.BASIC += ("coffee", "t-camera", "hanger", "gift", "music", "f-arc", "f-macaron", "f-gown", "fc-spark")
R = random.Random(5)
F0, MOUTH, ARC = -2.4, 4.5, -22.0
STONE, STONE2, SHADE, LINE = "#f6e6c9", "#fff3dd", "#e6cfa6", "#dcc49a"
ZINC, ZINC2, IRON, GOLD = "#8b9cb8", "#a9b8cf", "#2f3553", "gold"
props, taps, lamps = [], [], []


def put(parts, x, z=F0, **k): props.append(prop(parts, at=(x, z), shadow=False, block=k.pop("block", False), **k))
def solid(x, z, w, d): props.append(prop([B(0.05, 0.05, 0.05, 0, -0.2, 0, STONE)], at=(x, z), block=[w, d], shadow=False))
def tap(id, label, icon, at, box, stand, act, **k): taps.append({"id": id, "label": label, **({"icon": icon} if icon else {}), "at": list(at), "box": list(box), "stand": list(stand), "act": act, **k})


# ---------- pieces of a Haussmann front, z = 0 is the wall ----------
def rail(x, y, w, z, h=0.62, ends=0.0):
    """Wrought iron: bars, and a row of diamonds and rings between two rails."""
    n = max(3, round(w / 0.17))
    p = [B(w, 0.045, 0.05, x, y + h, z, IRON), B(w, 0.028, 0.03, x, y + h * 0.7, z, IRON), B(w, 0.03, 0.03, x, y + 0.05, z, IRON), B(0.024, h, 0.024, x - w / 2 + 0.01, y, z, IRON, rep=[n + 1, (w - 0.02) / n, 0, 0])]
    p += [B(0.085, 0.085, 0.022, x - w / 2 + w / n / 2, y + h * 0.78, z, IRON, e=[0, 0, 45], rep=[n, w / n, 0, 0]), B(0.075, 0.15, 0.02, x - w / 2 + w / n / 2, y + h * 0.26, z, IRON, e=[0, 0, 45], rep=[n, w / n, 0, 0])]
    if ends: p += [B(0.045, 0.045, ends, x + s * (w / 2 - 0.02), y + h, z - ends / 2, IRON) for s in (-1, 1)]
    return p


def geraniums(x, y, w, z, cols=("#ff4d6d", "#ff8fb0", "#fff4f0"), n=None):
    n = n or max(3, round(w / 0.24)); out = [B(w, 0.13, 0.16, x, y, z, "#c0694a")]
    for i in range(n):
        q = x - w / 2 + (i + 0.5) * w / n; out += [S(0.12, 0.1, 0.1, q, y + 0.09, z, "hedge", n=6, g="sway"), S(0.07, 0.06, 0.05, q + 0.02, y + 0.2 + 0.05 * (i % 2), z + 0.06, cols[i % len(cols)], n=5, g="sway")]
        if i % 2: out.append(S(0.05, 0.12, 0.04, q, y - 0.12, z + 0.09, "hedge", n=5, g="sway"))
    return out


TINT = ("#ffe0a0", "#ffd08c", "#ffe9b8", "#5d5490", "#ffd9a8", "#ffe4ae", "#514a85")
def french(x, y, w, h, top="flat", seed=0, z=0.0):
    """A tall window with two leaves, a stone frame and something on top."""
    t = TINT[(seed * 3 + int(abs(x) * 5)) % 7]; p = [B(w + 0.24, h + 0.1, 0.1, x, y, z + 0.02, STONE2), B(w, h, 0.06, x, y, z + 0.06, t, g="pane"), B(0.045, h, 0.04, x, y, z + 0.1, STONE2), B(w, 0.04, 0.04, x, y + h * 0.72, z + 0.1, STONE2), B(w, 0.04, 0.04, x, y + h * 0.36, z + 0.1, STONE2)]
    p += [B(w * 0.2, h * 0.97, 0.02, x + s * w * 0.38, y, z + 0.095, ("#fff6ea", "#ffe3e0", "#fff6ea")[seed % 3]) for s in (-1, 1)]
    if top == "flat": p += [B(w + 0.36, 0.1, 0.2, x, y + h + 0.1, z + 0.08, STONE2), B(0.17, 0.2, 0.12, x, y + h - 0.02, z + 0.08, SHADE)]
    else: p += [B(w + 0.4, 0.08, 0.2, x, y + h + 0.1, z + 0.08, STONE2), F("half" if top == "round" else "half", w + 0.36, (w + 0.36) * (0.55 if top == "round" else 0.34), 0.16, x, y + h + 0.17, z + 0.06, STONE2, n=6), S(0.1, 0.09, 0.05, x, y + h + 0.18, z + 0.13, SHADE, n=6)]
    return p


def mansard(w, y, dorm, h=1.7, seed=0):
    p = [B(w, h, 0.12, 0, y, -0.36, ZINC, e=[-17, 0, 0]), B(w, h * 0.96, 2.4, 0, y, -1.75, ZINC), B(w + 0.05, 0.11, 0.5, 0, y + h - 0.02, -0.72, ZINC2)]
    n = round(w / 0.62); p.append(B(0.035, h, 0.03, -w / 2 + w / n / 2, y, -0.29, ZINC2, e=[-17, 0, 0], rep=[n, w / n, 0, 0]))
    for i, x in enumerate(dorm):
        t = TINT[(i * 2 + seed) % 7]
        p += [B(0.84, 0.95, 0.7, x, y + 0.1, -0.24, STONE2), F("half", 0.98, 0.86, 0.72, x, y + 1.02, -0.22, ZINC2, n=6), F("half", 0.72, 0.6, 0.06, x, y + 1.02, 0.14, STONE2, n=6), B(0.5, 0.76, 0.05, x, y + 0.24, 0.12, t, g="pane"), B(0.04, 0.76, 0.03, x, y + 0.24, 0.16, STONE2), B(0.5, 0.035, 0.03, x, y + 0.66, 0.16, STONE2), B(0.92, 0.07, 0.24, x, y + 0.14, 0.16, STONE2)]
    return p


def chimney(x, y, n=3):
    return [B(0.32 * n + 0.1, 1.0, 0.5, x, y, -1.3, SHADE), B(0.32 * n + 0.2, 0.1, 0.6, x, y + 1.0, -1.3, STONE2), C(0.1, 0.32, x - (n - 1) * 0.15, y + 1.1, -1.3, "#d8785a", top=0.075, n=7, rep=[n, 0.3, 0, 0])]


def upper(w, xs, seed=0, d=3.0, tops=("round", "low"), grand=False, side=False, geran=()):
    """Everything above the shops: noble floor with its long balcony, second floor, a third balcony under the roof, zinc and dormers."""
    p = [B(w, 7.5, d, 0, 0, -d / 2, STONE), B(w + 0.1, 0.16, 0.3, 0, 3.3, 0.1, STONE2), B(w + 0.04, 0.05, 0.14, 0, 3.16, 0.06, SHADE)]
    ww = min(1.0, (w / len(xs)) * 0.56)
    # the long balcony on carved brackets
    p += [B(w - 0.3, 0.12, 0.62, 0, 3.5, 0.3, STONE2), B(w - 0.36, 0.05, 0.56, 0, 3.45, 0.28, SHADE)] + rail(0, 3.62, w - 0.36, 0.57, 0.62, 0.56)
    for i, x in enumerate(xs):
        p += [B(0.13, 0.26, 0.4, x + s * (ww / 2 + 0.12), 3.24, 0.22, STONE2) for s in (-1, 1)]
        p += french(x, 3.62, ww, 1.7, tops[i % len(tops)], seed + i) + french(x, 5.98, ww * 0.94, 1.12, "flat", seed + i + 2)
        p += rail(x, 5.98, ww + 0.14, 0.2, 0.34)
        if i in geran: p += geraniums(x, 6.0, ww, 0.3)
        if i < len(xs) - 1:  # a carved garland between the windows
            m = (x + xs[i + 1]) / 2; p += [T(0.032, sag(m - 0.17, 5.15, 0.05, m + 0.17, 5.15, 0.05, 0.13, 4), STONE2, n=2), S(0.06, 0.06, 0.03, m, 4.96, 0.04, STONE2, n=5), B(0.035, 1.15, 0.03, m, 3.75, 0.01, LINE)]
    p += [B(w, 0.03, 0.03, 0, 5.72, 0.01, LINE), B(w + 0.06, 0.1, 0.18, 0, 5.62, 0.05, STONE2)]
    for s in (-1, 1): p += [B(0.42 if i % 2 else 0.3, 0.3, 0.06, s * (w / 2 - (0.21 if i % 2 else 0.15)), 3.72 + i * 0.36, 0.01, STONE2) for i in range(10)]
    # cornice, with small teeth
    n = round(w / 0.3); p += [B(w + 0.14, 0.12, 0.34, 0, 7.36, 0.12, STONE2), B(w + 0.3, 0.12, 0.56, 0, 7.48, 0.2, STONE2), B(0.11, 0.13, 0.24, -w / 2 + 0.12, 7.22, 0.12, STONE2, rep=[n, (w - 0.24) / (n - 1), 0, 0])]
    if grand: p += rail(0, 7.6, w, 0.4, 0.42)
    return p + mansard(w, 7.58, xs if len(xs) < 4 else xs[::1], seed=seed) + chimney(-w * 0.3, 9.0) + chimney(w * 0.34, 9.0, 4)


def side_wall(length, seed=0):
    """The plain side along the avenue: the same floors, seen at an angle, so with less on it. Middle at 0, faces +z."""
    n = round(length / 1.75); xs = [(-length / 2) + (i + 0.5) * length / n for i in range(n)]
    p = [B(length, 0.12, 0.5, 0, 3.5, 0.24, STONE2), B(length, 0.05, 0.05, 0, 4.2, 0.46, IRON), B(0.03, 0.6, 0.03, -length / 2 + 0.05, 3.62, 0.46, IRON, rep=[round(length / 0.24), 0.2395, 0, 0]), B(length, 0.05, 0.05, 0, 3.7, 0.46, IRON), B(length, 0.2, 0.5, 0, 7.4, 0.15, STONE2), B(length, 0.16, 0.24, 0, 3.24, 0.1, STONE2), B(length, 1.6, 0.12, 0, 7.58, -0.36, ZINC, e=[-17, 0, 0]), B(length, 1.55, 1.2, 0, 7.58, -1.1, ZINC)]
    for i, x in enumerate(xs):
        t = TINT[(i * 3 + seed) % 7]; t2 = TINT[(i * 5 + seed + 1) % 7]
        p += [B(1.1, 1.8, 0.1, x, 3.62, 0.02, STONE2), B(0.86, 1.7, 0.06, x, 3.62, 0.06, t, g="pane"), B(0.05, 1.7, 0.04, x, 3.62, 0.09, STONE2), B(1.26, 0.12, 0.22, x, 5.42, 0.08, STONE2), B(1.04, 1.24, 0.1, x, 5.95, 0.02, STONE2), B(0.82, 1.14, 0.06, x, 5.98, 0.06, t2, g="pane"), B(0.05, 1.14, 0.04, x, 5.98, 0.09, STONE2)]
        p += [B(1.35, 2.3, 0.12, x, 0.35, 0.02, ("#7e2f3c", "#34506e", "#3d6b5c")[(i + seed) % 3]), B(1.12, 1.6, 0.06, x, 0.75, 0.08, "#ffdf9c", g="pane"), B(1.5, 0.08, 0.75, x, 2.72, 0.38, ("#c8434f", "#4a6f97", "#4f8a74")[(i + seed) % 3], e=[20, 0, 0])]
        if i % 2 == 0: p += [B(0.8, 0.9, 0.6, x, 7.68, -0.2, STONE2), F("half", 0.92, 0.7, 0.62, x, 8.56, -0.2, ZINC2, n=5), B(0.48, 0.7, 0.05, x, 7.84, 0.11, t, g="pane")]
    return p


def stripes(x, y, w, a, b, out=1.0, drop=0.42):
    """A striped awning with a scalloped edge."""
    n = max(5, round(w / 0.3) | 1); s = w / n; p = []
    for i in range(n):
        q = x - w / 2 + (i + 0.5) * s; c = (a, b)[i % 2]; ang = math.degrees(math.atan2(drop, out)); L_ = math.hypot(out, drop)
        p += [B(s * 1.01, 0.04, L_, q, y - drop / 2, out / 2 + 0.06, c, e=[ang, 0, 0]), B(s * 1.01, 0.13, 0.025, q, y - drop - 0.12, out + 0.05, c), F("half", s, s * 0.7, 0.03, q, y - drop - 0.12, out + 0.05, c, n=4, e=[0, 0, 180])]
    return p


def globe(x, y, z, r=0.13): return [S(r, r, r, x, y, z, "#fff3cf", n=9, g="glow"), H(r * 6.5, x, y + r, z + 0.1, "#ffc77a", n=12)]
def wall_lamp(x, y, z=0.1): return [T(0.02, [[x, y - 0.12, z], [x, y - 0.18, z + 0.16], [x, y, z + 0.22]], GOLD, n=3), C(0.05, 0.05, x, y - 0.02, z + 0.22, GOLD, n=7)] + globe(x, y + 0.03, z + 0.22, 0.11)
def frame(x, y, w, h, t, z, c, d=0.05): return [B(w, t, d, x, y, z, c), B(w, t, d, x, y + h - t, z, c), B(t, h, d, x - w / 2 + t / 2, y, z, c), B(t, h, d, x + w / 2 - t / 2, y, z, c)]


def show(x, w, h, col, inner, things, y=0.55, trim=GOLD, deep=0.4):
    """A shop window that stands out, with a lit back and things in it."""
    p = [B(w, y, deep, x, 0, deep / 2, col), *frame(x, 0.1, w - 0.24, y - 0.2, 0.03, deep + 0.005, trim, 0.02), B(w + 0.08, 0.06, deep + 0.08, x, y - 0.02, deep / 2, STONE2), B(w, h, 0.04, x, y, 0.06, inner, g="pane"), B(w, 0.14, deep, x, y + h, deep / 2, col)]
    p += [B(0.08, h, 0.08, x + s * (w / 2 - 0.04), y, deep - 0.05, col) for s in (-1, 1)] + [B(w, 0.03, 0.04, x, y + h * 0.8, deep - 0.05, trim), H(w * 0.6, x, 0.02, deep + 0.6, "#ffb866", b=0.8, flat=True)]
    return p + move(things, x, y + 0.04, deep * 0.5)


def leaf_door(x, w, h, col, glass=True, trim=GOLD, rnd=True):
    """The only kind of door that opens here: two leaves, a light above, a step in front."""
    p = [B(w + 0.34, h + 0.1, 0.16, x, 0, 0.05, STONE2), B(w + 0.7, 0.07, 0.62, x, 0, 0.36, STONE2)]
    if rnd: p += [F("half", w + 0.34, w + 0.34, 0.16, x, h + 0.09, 0.05, STONE2, n=9), F("half", w, w, 0.06, x, h + 0.06, 0.13, "#ffe2a0", g="pane", n=9)] + [B(0.03, w * 0.46, 0.03, x + math.sin(a) * w * 0.24, h + 0.06 + math.cos(a) * w * 0.24 - w * 0.23, 0.17, trim, e=[0, 0, -math.degrees(a)]) for a in (-0.9, 0, 0.9)]
    p.append(B(w + 0.1, 0.08, 0.1, x, h + 0.02, 0.15, trim))
    for s in (-1, 1):
        q = x + s * w / 4; p += [B(w / 2 - 0.015, h - 0.05, 0.08, q, 0.05, 0.13, col), *frame(q, h * 0.08, w / 2 - 0.16, h * 0.24, 0.025, 0.18, trim, 0.02), B(0.03, 0.36, 0.045, x + s * 0.06, h * 0.42, 0.2, trim)]
        p += [B(w / 2 - 0.18, h * 0.54, 0.03, q, h * 0.38, 0.175, "#ffe2a0", g="pane")] if glass else frame(q, h * 0.4, w / 2 - 0.16, h * 0.5, 0.025, 0.18, trim, 0.02)
    return p + [H(1.4, x, 0.02, 0.9, "#ffb866", b=0.9, flat=True)]


def topiary(x, z, k=1.0, pot="#fff3dd"):
    return move([B(0.5, 0.46, 0.5, 0, 0, 0, pot), *frame(0, 0.06, 0.42, 0.34, 0.025, 0.255, GOLD, 0.015), C(0.035, 0.5, 0, 0.44, 0, "woodd", n=5), S(0.3, 0.3, 0.3, 0, 0.72, 0, "hedge", n=10, g="sway"), S(0.19, 0.19, 0.19, 0, 1.26, 0, "hedge", n=9, g="sway")], x, 0, z, k)


# ---------- macarons ----------
def mac(x, y, z, c, r=0.1, cream="#fff4e2", n=9):
    if r < 0.08: return [C(r, r * 1.2, x, y, z, c, top=r * 0.8, n=6), O(r * 0.92, r * 0.16, x, y + r * 0.6, z, cream, n=6, e=[90, 0, 0])]
    return [C(r, r * 0.5, x, y, z, c, top=r * 0.9, n=n), C(r * 0.92, r * 0.3, x, y + r * 0.48, z, cream, n=n), C(r * 0.9, r * 0.5, x, y + r * 0.75, z, c, top=r * 0.72, n=n)]
MACS = ("#ff9ec4", "#a9dfc0", "#ffd97a", "#c9b0f2", "#f5b78e", "#fff0d8", "#e8697f", "#9fd0ee")
def tower(h=6, r=0.36, m=0.085, cols=MACS):
    p = [C(r + 0.08, 0.03, 0, 0, 0, GOLD, n=16), K(r * 0.86, h * m * 1.9, 0, 0.02, 0, "#fff3dd", n=12)]
    for i in range(h):
        q = r * (1 - i / h) + 0.01; k = max(3, int(q * 5.6 / (m * 2)))
        for j in range(k):
            a = (j + 0.5 * (i % 2)) / k * 2 * math.pi
            if math.cos(a) > 0.05: p.append(C(m, m * 1.1, math.sin(a) * q, 0.05 + i * m * 1.85, math.cos(a) * q, cols[(i + j) % len(cols)] if cols is MACS else cols[i % len(cols)], n=7, e=[78, math.degrees(a), 0]))
    return p + mac(0, 0.04 + h * m * 1.85, 0, cols[0], m)


def gown(x, body, skirt, k=1.0, long=True, bow=None, z=0.0):
    p = [C(0.13, 0.03, 0, 0, 0, GOLD, n=10), C(0.015, 0.5, 0, 0, 0, GOLD, n=5)]
    p += [L([[0.42 if long else 0.3, 0.06 if long else 0.3], [0.4 if long else 0.28, 0.12 if long else 0.34], [0.24, 0.42], [0.1, 0.78], [0.0, 0.8]], skirt, seg=14), C(0.1, 0.34, 0, 0.76, 0, body, top=0.14, n=12), S(0.15, 0.07, 0.11, 0, 1.02, 0, body, n=10), C(0.035, 0.12, 0, 1.12, 0, "#f3dcc4", n=7), S(0.05, 0.04, 0.05, 0, 1.22, 0, GOLD, n=7), B(0.22, 0.05, 0.2, 0, 0.76, 0, bow or GOLD)]
    if bow: p += [F("bow", 0.34, 0.26, 0.06, 0.04, 0.78, 0.13, bow, n=4), B(0.05, 0.34, 0.02, 0.0, 0.42, 0.2, bow, e=[-14, 0, 6]), B(0.05, 0.3, 0.02, 0.1, 0.46, 0.2, bow, e=[-14, 0, -8])]
    return move(p, x, 0, z, k)


# ---------- the two sides of the avenue, and what stands behind the arch ----------
for s in (-1, 1):
    props.append(prop(side_wall(14.0, seed=1 if s < 0 else 4), at=(s * MOUTH, F0 - 0.2 - 7.0), ry=-s * 90, id=f"side{s + 1}", block=False, shadow=False))
back = []
for i, x in enumerate((-13.2, -8.4, -4.0, 4.0, 8.4, 13.2)):
    w = 4.3; h = 4.6
    back += move([B(w, h, 1.0, 0, 0, -0.5, "#f3e3c8"), B(w + 0.1, 0.16, 0.3, 0, h - 0.08, 0.05, STONE2), B(w, 1.25, 0.1, 0, h + 0.05, -0.3, ZINC, e=[-20, 0, 0]), B(w, 1.15, 0.8, 0, h + 0.05, -0.75, ZINC), B(w, 0.06, 0.2, 0, 1.55, 0.05, STONE2), B(w, 0.3, 0.05, 0, 1.6, 0.16, IRON)]
        + [B(0.5, 0.86, 0.06, -w / 2 + 0.5, y, 0.02, TINT[(i + j) % 7], g="pane", rep=[5, (w - 1) / 4, 0, 0]) for j, y in enumerate((0.45, 1.65, 3.0))] + [B(0.46, 0.62, 0.3, -w / 2 + 0.75, h + 0.18, -0.1, STONE2, rep=[3, 1.4, 0, 0]), B(0.28, 0.4, 0.05, -w / 2 + 0.75, h + 0.28, 0.06, "#ffdf9a", g="pane", rep=[3, 1.4, 0, 0])], x, 0, -abs(x) * 0.12)
props.append(prop(back, at=(0, ARC - 7.6), id="far", block=False, shadow=False))

# ---------- the great arch ----------
A1, A2, A3, A4 = "#f3deb4", "#fff2d6", "#dcbf8a", "#c49f6a"
W, DP, IMP, RAD = 6.5, 3.0, 3.1, 1.06  # width, depth, where the vault begins, its radius
def figure(x, y, z, k=1.0, lean=0, c=A2, arm=0):
    p = [K(0.17, 0.52, 0, 0, 0, c, n=7), S(0.1, 0.13, 0.08, 0, 0.36, 0, c, n=7), S(0.075, 0.08, 0.075, 0, 0.6, 0.01, c, n=7)]
    if arm: p.append(T(0.032, [[0.06 * arm, 0.52, 0], [0.2 * arm, 0.68, 0.03], [0.24 * arm, 0.9, 0.03]], c, n=2))
    p = move(p, x, y, z, k)
    for q in p: q["e"] = [0, 0, lean]
    return p
def group(side):
    """The carved crowd on each pier: people marching, and one with wings over them all."""
    p = [B(1.5, 0.5, 0.5, 0, 0.42, 0.24, A2), B(1.62, 0.08, 0.6, 0, 0.9, 0.24, A3), S(0.62, 0.42, 0.24, 0, 0.92, 0.1, A3, n=10)]
    for x, y, k, a in ((-0.5, 0.98, 0.95, -1), (-0.2, 1.0, 1.15, 0), (0.16, 0.98, 1.1, 0), (0.48, 0.98, 0.95, 1), (-0.34, 1.26, 0.9, 0), (0.32, 1.3, 0.9, 1)): p += figure(x, y, 0.42 if y < 1.1 else 0.26, k, 0, A2 if y < 1.1 else A1, a)
    p += figure(0, 1.68, 0.3, 1.25, 0, A2, side)
    for s in (-1, 1): p += [F("leaf", 0.3, 0.95, 0.08, s * 0.36, 2.28, 0.18, A2, n=4, e=[0, 0, -s * 52]), F("leaf", 0.22, 0.7, 0.06, s * 0.3, 2.1, 0.22, A1, n=4, e=[0, 0, -s * 70])]
    return p
arc = [B(W + 0.7, 0.14, DP + 0.9, 0, 0, 0, A3), B(W + 0.44, 0.14, DP + 0.6, 0, 0.12, 0, A2)]
PW = (W - RAD * 2) / 2
for s in (-1, 1):
    x = s * (RAD + PW / 2); arc += [B(PW, 4.3, DP, x, 0.2, 0, A1), B(PW + 0.14, 0.3, DP + 0.16, x, 0.2, 0, A2), B(PW + 0.16, 0.13, DP + 0.2, x, IMP - 0.06, 0, A2), B(PW + 0.08, 0.05, DP + 0.12, x, IMP - 0.13, 0, A3)]
    arc += move(group(-s), x, 0, DP / 2)
    # a framed relief above
    arc += [B(1.62, 0.84, 0.06, x, 3.36, DP / 2, A3), B(1.5, 0.72, 0.08, x, 3.42, DP / 2, "#eed8ae"), B(1.76, 0.06, 0.14, x, 4.2, DP / 2 + 0.02, A2)] + [q for i in range(7) for q in (S(0.065, 0.2, 0.05, x - 0.6 + i * 0.2, 3.46 + 0.02 * (i % 2), DP / 2 + 0.06, A2, n=5), S(0.05, 0.055, 0.05, x - 0.58 + i * 0.2, 3.84 + 0.04 * (i % 2), DP / 2 + 0.07, A2, n=5))]
    # the smaller vault through each side, and the coffers inside the great one
    arc += [B(0.05, 2.0, 1.2, s * (W / 2 + 0.01), 0.3, 0, A4), F("half", 1.2, 1.2, 0.05, s * (W / 2 + 0.01), 2.3, 0, A4, n=8, e=[0, 90, 0]), B(0.03, 2.1, 1.1, s * RAD - s * 0.0, 0.3, 0, A3), B(0.05, 0.1, DP, s * (RAD - 0.02), IMP, 0, A2)]
    # winged figures in the corners over the vault
    arc += [F("leaf", 0.34, 0.98, 0.07, s * 1.13, 4.02, DP / 2 + 0.05, A2, n=4, e=[0, 0, s * 34]), F("leaf", 0.24, 0.7, 0.06, s * 1.32, 3.86, DP / 2 + 0.05, A2, n=4, e=[0, 0, s * 12]), S(0.075, 0.08, 0.06, s * 0.82, 4.28, DP / 2 + 0.03, A2, n=6), T(0.03, [[s * 0.78, 4.26, DP / 2 + 0.07], [s * 0.5, 4.34, DP / 2 + 0.08], [s * 0.3, 4.32, DP / 2 + 0.08]], A2, n=2)]
arc += [part("arch", [(RAD + 0.7) * 2, IMP + RAD + 1.2, DP - 0.02, 0.7], [0, -0.5, 0], A1), part("torus", [RAD + 0.05, 0.085, 180], [0, IMP, DP / 2 - 0.02], A2, n=20), part("torus", [RAD + 0.17, 0.045, 180], [0, IMP, DP / 2], A3, n=20), B(0.3, 0.44, 0.24, 0, IMP + RAD - 0.04, DP / 2, A2), S(0.1, 0.12, 0.07, 0, IMP + RAD + 0.06, DP / 2 + 0.12, A1, n=7)]
# frieze with a long procession, cornice with teeth, the attic with its round shields, and a crown of palmettes
Y = 4.5
arc += [B(W + 0.08, 0.1, DP + 0.12, 0, Y, 0, A2), B(W, 0.5, DP, 0, Y + 0.1, 0, "#eed8ae"), B(W + 0.3, 0.1, DP + 0.34, 0, Y + 0.6, 0, A2), B(W + 0.6, 0.13, DP + 0.6, 0, Y + 0.76, 0, A2), B(0.11, 0.1, 0.16, -W / 2 - 0.1, Y + 0.68, DP / 2 + 0.16, A3, rep=[30, (W + 0.2) / 29, 0, 0])]
arc += [S(0.05, 0.16, 0.05, -W / 2 + 0.16, Y + 0.12, DP / 2 + 0.03, A2, n=5, rep=[32, (W - 0.32) / 31, 0, 0]), S(0.045, 0.05, 0.045, -W / 2 + 0.16, Y + 0.44, DP / 2 + 0.03, A2, n=5, rep=[32, (W - 0.32) / 31, 0, 0])]
Y = 5.38
arc += [B(W - 0.06, 1.12, DP - 0.06, 0, Y, 0, A1), B(W + 0.04, 0.12, DP + 0.04, 0, Y, 0, A2), B(W + 0.24, 0.1, DP + 0.24, 0, Y + 1.12, 0, A2), B(W + 0.44, 0.12, DP + 0.44, 0, Y + 1.22, 0, A2), B(W - 0.1, 0.3, DP - 0.1, 0, Y + 1.34, 0, A1), B(W + 0.02, 0.07, DP + 0.02, 0, Y + 1.62, 0, A2)]
n = 11
arc += [B(0.13, 0.86, 0.09, -W / 2 + 0.12, Y + 0.18, DP / 2, A2, rep=[n + 1, (W - 0.24) / n, 0, 0]), C(0.17, 0.07, -W / 2 + 0.12 + (W - 0.24) / n / 2, Y + 0.56, DP / 2 + 0.0, A2, n=10, e=[90, 0, 0], rep=[n, (W - 0.24) / n, 0, 0]), C(0.1, 0.08, -W / 2 + 0.12 + (W - 0.24) / n / 2, Y + 0.56, DP / 2 + 0.02, A3, n=8, e=[90, 0, 0], rep=[n, (W - 0.24) / n, 0, 0])]
arc += [F("leaf", 0.13, 0.22, 0.05, -W / 2 + 0.1, Y + 1.78, DP / 2 - 0.05, A2, n=2, rep=[22, (W - 0.2) / 21, 0, 0])]
# by night it stands in gold
arc += [H(2.6, s * 2.15, 1.6, DP / 2 + 0.7, "#8a5f2c", b=2.9, n=18) for s in (-1, 1)] + [H(1.7, 0, 2.2, -0.2, "#ffbf66", b=2.6, n=18), H(5.2, 0, 4.4, DP / 2 + 0.6, "#94662f", b=4.6, n=20), H(5.0, 0, 0.16, DP / 2 + 1.6, "#c98a3a", b=1.8, flat=True)]
props.append(prop(arc, at=(0, ARC), id="arch", block=False, shadow=False)); lamps += [{"at": [0, 3.0, ARC + 5.2], "col": "#ffc36a", "r": 11}, {"at": [-3.4, 1.0, ARC + 3.6], "col": "#c9893e", "r": 5.0}, {"at": [3.4, 1.0, ARC + 3.6], "col": "#c9893e", "r": 5.0}]  # few others in the middle of the street: only the six nearest shine
tap("arc", "Light the arch", "fc-spark", (0, 0.4, ARC + 1.6), (6.4, 6.9, 0.6), (0, -2.5), "arc", face=180, end=True)  # `end`: its button shows from far away

# ---------- trees and lamps down the avenue, and the round flower bed in its middle ----------
def plane(h=1.75, k=1.0, seed=0):
    """A clipped plane tree: a pale spotted trunk and a crown cut square, still soft."""
    r = random.Random(seed); p = [C(0.095, h + 0.5, 0, 0, 0, "#c9b79c", top=0.07, n=7), S(0.06, 0.1, 0.03, 0.03, 0.6, 0.07, "#efe3cb", n=5), S(0.05, 0.08, 0.03, -0.03, 1.15, 0.06, "#a58f74", n=5), O(0.42, 0.018, 0, 0.02, 0, IRON, n=12, e=[90, 0, 0])]
    p += [B(1.5, 1.45, 1.5, 0, h, 0, "tree", r=0.42, g="sway")] + [S(q := 0.38 + r.random() * 0.12, q * 0.8, q, x, h + y, z, ("tree", "tree2")[i % 2], n=8, g="sway") for i, (x, y, z) in enumerate(((-0.5, 0.1, 0.5), (0.48, 0.18, 0.5), (0, 0.55, 0.62), (-0.52, 0.8, 0.35), (0.5, 0.85, 0.4))) ]
    return move(p, k=k)
def lamp(h=2.7, k=1.0, arms=False):
    """An old street lamp: a fluted green post and a warm lantern."""
    c = "#2f5350"; p = [C(0.17, 0.12, 0, 0, 0, c, n=8), C(0.13, 0.36, 0, 0.12, 0, c, top=0.07, n=8), O(0.085, 0.025, 0, 0.5, 0, GOLD, n=9, e=[90, 0, 0]), C(0.05, h - 0.4, 0, 0.4, 0, c, top=0.034, n=7), O(0.06, 0.02, 0, h - 0.5, 0, GOLD, n=8, e=[90, 0, 0])]
    def head(x, y): return [C(0.05, 0.06, x, y, 0, c, top=0.1, n=6), C(0.095, 0.26, x, y + 0.06, 0, "#fff0c4", top=0.14, n=6, g="glow"), K(0.19, 0.14, x, y + 0.32, 0, c, n=6), S(0.03, 0.04, 0.03, x, y + 0.45, 0, GOLD, n=5), H(0.95, x, y + 0.2, 0.12, "#ffc77a", n=12)]
    if arms: p += [T(0.022, [[0, h - 0.42, 0], [s * 0.2, h - 0.5, 0], [s * 0.36, h - 0.34, 0], [s * 0.36, h - 0.26, 0]], c, n=3) for s in (-1, 1)] + head(-0.36, h - 0.26) + head(0.36, h - 0.26)
    return move(p + head(0, h), k=k) + [H(1.25, 0, 0.03, 0.2, "#ffb866", b=0.9, flat=True, n=12)]
# Everything down the avenue has an id, so that it is drawn as one and not at all when she is further along the street.
row = [q for i, z in enumerate((-5.6, -8.3, -11.0, -13.7, -16.4)) for s in (-1, 1) for q in move(plane(seed=i), s * 3.35, 0, z + 9)] + [q for s in (-1, 1) for z in (-6.95, -9.65, -12.35, -15.05) for q in move(lamp(2.5), s * 2.62, 0, z + 9)]
props.append(prop(row, at=(0, -9), id="row", block=False))
FZ = -7.3
bed = [C(1.42, 0.2, 0, 0, 0, A2, n=26), C(1.3, 0.24, 0, 0, 0, "soil", n=24)]
for r_, m, cols, y in ((1.14, 20, ("#ff5a80", "#ff7f9c"), 0.2), (0.93, 16, ("#fff6ea", "#ffe1e8"), 0.27), (0.72, 12, ("#5f86d8", "#86a6e8"), 0.34)):
    bed += [q for i in range(m) for a in (i / m * 2 * math.pi,) for q in (S(0.13, 0.09, 0.13, math.sin(a) * r_, y - 0.04, math.cos(a) * r_, "hedge", n=5), S(0.09, 0.07, 0.09, math.sin(a) * r_, y + 0.06, math.cos(a) * r_, cols[i % 2], n=5))]
bed += [L([[0, 0.3], [0.42, 0.3], [0.52, 0.46], [0.55, 0.52], [0.47, 0.52], [0.4, 0.46]], A2, seg=18), C(0.45, 0.02, 0, 0.48, 0, "#7fd0ea", n=16, g="water"), C(0.07, 0.36, 0, 0.42, 0, A2, top=0.045, n=8), L([[0, 0.76], [0.14, 0.78], [0.22, 0.86], [0.18, 0.86]], A2, seg=12), H(1.9, 0, 0.7, 1.0, "#ffb866", b=0.9)]
props.append(prop(bed, at=(0, FZ), id="bed", block=False, shadow=False)); lamps.append({"at": [0, 2.3, 3.0], "col": "#ffd9a8", "r": 5.0})
# posts with a chain: she stays on her side of the traffic
chain = [q for i in range(8) for x in (-4.2 + i * 1.2,) for q in (C(0.055, 0.62, x, 0, 0, IRON, top=0.04, n=7), S(0.065, 0.065, 0.065, x, 0.6, 0, GOLD, n=7))] + [T(0.014, sag(-4.2 + i * 1.2, 0.52, 0, -3.0 + i * 1.2, 0.52, 0, 0.16, 4), IRON, n=2) for i in range(7)]
put(chain, 0, -3.6)

# ---------- 1. the tea room, on the corner ----------
PIS, PIS2, ROSE = "#bfe3cf", "#8fc7ab", "#ff9ebd"
X, W = -8.1, 7.4
p = upper(W, (-2.5, -0.85, 0.85, 2.5), seed=1, geran=(0, 1, 2, 3)) + [B(W, 3.2, 0.12, 0, 0, 0.02, PIS), B(W + 0.04, 0.4, 0.2, 0, 2.86, 0.08, PIS2), *frame(0, 2.92, W - 0.3, 0.28, 0.03, 0.19, GOLD, 0.02)]
p += show(-2.25, 2.1, 1.75, PIS, "#ffe9c4", move(tower(7, 0.38, 0.1), -0.5, 0, 0, 1.0) + move(tower(5, 0.3, m=0.1, cols=("#ff9ec4", "#fff0d8")), 0.42, 0, 0, 1.0) + [q for i in range(4) for q in mac(-0.05 + i * 0.12, 0.0, 0.13, MACS[i + 2], 0.055, n=7)])
p += show(0.35, 2.1, 1.75, PIS, "#ffe9c4", [C(0.02, 0.62, 0, 0, 0, GOLD, n=6), C(0.44, 0.02, 0, 0.12, 0, "#fff6ea", n=16), C(0.3, 0.02, 0, 0.42, 0, "#fff6ea", n=14), C(0.17, 0.02, 0, 0.66, 0, "#fff6ea", n=12)] + [q for i in range(9) for a in (-1.4 + i * 0.35,) for q in mac(math.sin(a) * 0.36, 0.14, math.cos(a) * 0.3 - 0.06, MACS[i % 8], 0.07, n=7)] + [q for i in range(6) for a in (-1.2 + i * 0.48,) for q in mac(math.sin(a) * 0.22, 0.44, math.cos(a) * 0.2 - 0.04, MACS[(i + 3) % 8], 0.065, n=7)] + mac(0, 0.68, 0, "#ff9ec4", 0.1) + [B(0.3, 0.2, 0.2, s * 0.74, 0, 0, c) for s, c in ((-1, ROSE), (1, "#8fc7ab"))] + [F("bow", 0.26, 0.2, 0.05, s * 0.74, 0.24, 0.05, "#fff6ea", n=3) for s in (-1, 1)])
p += leaf_door(2.42, 1.3, 2.05, PIS2) + stripes(-0.95, 2.9, 4.9, ROSE, "#fff6ea", 0.95, 0.4)
for s in (-1, 1): p += wall_lamp(2.42 + s * 1.0, 2.0)
p += move(mac(0, 0, 0, "#ff8fb8", 0.42, "#fff4e2", 18) + mac(0.02, 0.5, 0, "#8fd0b0", 0.36, "#fff4e2", 16) + mac(-0.02, 0.93, 0, "#ffd97a", 0.3, "#fff4e2", 14) + [H(1.2, 0, 0.7, 0.5, "#ff9ec4")], 2.42, 3.66, 0.62)  # the sign: three on top of each other, on the balcony
put(p, X); solid(X, -3.7, W, 3.7)
put(topiary(1.42, 0.62) + topiary(3.38, 0.62), X); solid(X + 1.42, F0 + 0.62, 0.5, 0.5); solid(X + 3.38, F0 + 0.62, 0.36, 0.5)
tap("fr-macarons", "Go to the tea room", "f-macaron", (X + 2.42, 0, F0 + 0.15), (1.4, 2.6, 0.4), (X + 2.42, -1.2), "go:fr-macarons"); lamps.append({"at": [X + 2.42, 2.3, -1.2], "col": "#ffcf9a", "r": 3.4})

# somebody who knows the best place in the sun
CX = -9.85
cat = [S(0.13, 0.15, 0.1, 0, 0, 0, "#fffaf2", n=10), S(0.1, 0.09, 0.09, 0, 0.23, 0.03, "#fffaf2", n=10), S(0.055, 0.05, 0.03, 0.05, 0.29, 0.1, "#e8a05a", n=6), K(0.035, 0.07, -0.055, 0.37, 0.02, "#e8a05a", n=4), K(0.035, 0.07, 0.055, 0.37, 0.02, "#fffaf2", n=4), T(0.022, [[0.1, 0.03, 0], [0.22, 0.02, 0.06], [0.24, 0.12, 0.1], [0.19, 0.18, 0.12]], "#e8a05a", n=4), *[S(0.013, 0.017, 0.01, s * 0.036, 0.3, 0.115, "ink", n=5) for s in (-1, 1)], S(0.012, 0.009, 0.01, 0, 0.275, 0.12, "#ff8fa8", n=5), S(0.035, 0.03, 0.05, -0.05, 0, 0.09, "#fffaf2", n=6), S(0.035, 0.03, 0.05, 0.05, 0, 0.09, "#fffaf2", n=6), O(0.075, 0.014, 0, 0.21, 0.02, "#e8485e", n=10, e=[90, 0, 0])]
props.append(prop(move(cat, k=1.35), at=(CX, 4.27, F0 + 0.57), id="cat", block=False, shadow=False)); put([B(0.5, 0.03, 0.2, 0, 4.255, 0.57, IRON)], CX)
tap("cat", "Cat", None, (CX, 4.2, F0 + 0.57), (0.7, 0.7, 0.5), (CX, -0.6), "cat")

# ---------- 2. the fashion house ----------
INKY, BLUSH = "#3a3552", "#ffd0da"
X, W = -16.0, 8.5
p = upper(W, (-3.1, -1.05, 1.05, 3.1), seed=3, tops=("low", "round", "round", "low"), grand=True) + [B(W, 3.2, 0.12, 0, 0, 0.02, "#fff6ea"), B(W + 0.04, 0.42, 0.2, 0, 2.86, 0.08, INKY), *frame(0, 2.92, W - 0.3, 0.3, 0.03, 0.19, GOLD, 0.02)]
for i, x in enumerate((-2.85, 2.85)):
    w = 2.1; p += [B(w + 0.3, 0.42, 0.44, x, 0, 0.2, INKY), *frame(x, 0.08, w + 0.06, 0.26, 0.025, 0.43, GOLD, 0.02), B(w + 0.24, 1.32, 0.1, x, 0.42, 0.05, INKY), F("half", w + 0.24, w + 0.0, 0.1, x, 1.7, 0.05, INKY, n=12), B(w, 1.3, 0.05, x, 0.44, 0.11, "#ffeccb", g="pane"), F("half", w, w - 0.24, 0.05, x, 1.7, 0.11, "#ffeccb", g="pane", n=12), H(1.3, x, 0.02, 1.1, "#ffb866", b=0.9, flat=True)]
    p += move(gown(-0.52, "#ff8fb0", "#ffb3c8", 1.1, bow="#fff6ea") + gown(0.05, INKY, INKY, 1.0, False, "#ff8fb0", 0.08) + gown(0.58, "#fff6ea", "#fff6ea", 1.1, bow=GOLD) if i == 0 else gown(-0.55, "#7fa6dc", "#a9c4ea", 1.1, bow="#fff6ea") + gown(0.6, "#f3c24a", "#ffdc8a", 1.0, False, "#fff6ea"), x, 0.46, 0.27)
p += leaf_door(0, 1.5, 2.1, INKY) + [B(1.3, 0.016, 2.0, 0, 0.005, 1.5, "#ff9fb6"), B(1.4, 0.012, 2.06, 0, 0.002, 1.5, GOLD)]
p += [F("bow", 1.5, 1.1, 0.24, 0, 3.92, 0.72, "#ff7fa0", n=8), B(0.24, 0.75, 0.06, -0.18, 3.08, 0.72, "#ff7fa0", e=[0, 0, -12]), B(0.24, 0.75, 0.06, 0.18, 3.08, 0.72, "#ff7fa0", e=[0, 0, 12]), S(0.17, 0.19, 0.16, 0, 3.74, 0.74, "#ff9fb6", n=10), H(1.5, 0, 3.9, 0.9, "#ff9fb6")]  # a silk bow ties the house up like a present
for s in (-1, 1): p += wall_lamp(s * 1.08, 2.05)
put(p, X); solid(X, -3.7, W, 3.7); put(topiary(-1.35, 0.7, 1.05, INKY) + topiary(1.35, 0.7, 1.05, INKY), X); solid(X - 1.35, F0 + 0.7, 0.55, 0.5); solid(X + 1.35, F0 + 0.7, 0.55, 0.5)
tap("fr-mode", "Go to the fashion house", "f-gown", (X, 0, F0 + 0.15), (1.6, 2.7, 0.4), (X, -1.2), "go:fr-mode"); lamps.append({"at": [X, 2.3, -1.2], "col": "#ffc9b0", "r": 3.6})

# ---------- 3. the end house: books and curiosities behind glass, no way in ----------
X, W = -25.12, 9.86
GRN = "#2f5f55"
p = upper(W, (-3.85, -1.95, 0, 1.95, 3.85), seed=6, geran=(1, 3)) + [B(W, 3.2, 0.12, 0, 0, 0.02, GRN), B(W + 0.04, 0.36, 0.2, 0, 2.88, 0.08, "#244a43"), *frame(0, 2.93, W - 0.3, 0.26, 0.03, 0.19, GOLD, 0.02)]
def books(w, n, seed):
    r = random.Random(seed); return [B(0.05 + r.random() * 0.04, 0.24 + r.random() * 0.12, 0.16, -w / 2 + (i + 0.5) * w / n, 0, 0, ("#c8434f", "#f1c25a", "#4a6f97", "#fff0dc", "#8a5a86", "#5f9c7d")[r.randrange(6)], e=[0, 0, 0 if i % 5 else 9]) for i in range(n)]
globe_ = [C(0.1, 0.03, 0, 0, 0, "woodd", n=9), C(0.02, 0.12, 0, 0.03, 0, GOLD, n=5), S(0.17, 0.17, 0.17, 0, 0.13, 0, "#7fb8d8", n=12), S(0.09, 0.07, 0.03, 0.04, 0.27, 0.14, "#8fc08a", n=6), S(0.05, 0.08, 0.03, -0.07, 0.18, 0.14, "#8fc08a", n=6), O(0.2, 0.012, 0, 0.3, 0, GOLD, n=14)]
gram = [B(0.34, 0.14, 0.26, 0, 0, 0, "woodd"), C(0.13, 0.02, 0, 0.14, 0, "ink", n=12), L([[0.02, 0], [0.05, 0.12], [0.1, 0.22], [0.2, 0.3], [0.21, 0.29], [0.1, 0.2]], GOLD, seg=12, p=(0.06, 0.24, 0), e=[52, 24, 0])]
for x, th in ((-3.3, books(1.9, 18, 3) + move(books(1.4, 13, 5), 0, 0.62) + [B(2.0, 0.03, 0.2, 0, 0.58, 0, "woodd")]), (0, move(globe_, -0.55, 0, 0, 1.6) + move(gram, 0.5, 0, 0, 1.5) + books(0.4, 4, 9)), (3.3, books(1.9, 18, 13) + move(books(1.4, 13, 15), 0, 0.62) + [B(2.0, 0.03, 0.2, 0, 0.58, 0, "woodd")])): p += show(x, 2.5, 1.7, GRN, "#ffe3ae", th)
p += stripes(0, 2.9, 8.9, GRN, "#fff3dd", 0.8, 0.36)
put(p, X); solid(X, -3.7, W, 3.7)

# ---------- 4. the grand café on the other corner ----------
RED, CREAM = "#b3303f", "#fff3dd"
X, W = 8.3, 7.6
p = upper(W, (-2.7, -0.9, 0.9, 2.7), seed=2, geran=(0, 1, 2, 3)) + [B(W, 3.2, 0.12, 0, 0, 0.02, RED), B(W + 0.04, 0.42, 0.22, 0, 2.86, 0.09, "#8d2230"), *frame(0, 2.92, W - 0.3, 0.3, 0.03, 0.21, GOLD, 0.02)]
# folding windows along the terrace, with the bar and its mirrors glowing inside
p += [B(5.5, 2.1, 0.05, -0.95, 0.5, 0.08, "#ffdf9c", g="pane")] + [B(5.5, 0.42, 0.1, -0.95, 0.08, 0.08, "#8d2230"), B(5.5, 0.06, 0.16, -0.95, 0.5, 0.1, GOLD)] + [B(0.09, 2.2, 0.1, -3.66 + i * 0.905, 0.45, 0.12, RED) for i in range(7)] + [B(5.5, 0.05, 0.08, -0.95, 2.05, 0.12, RED)]
p += [S(0.09, 0.09, 0.04, -3.2 + i * 0.905, 2.26, 0.13, "#fff0c4", n=8, g="glow") for i in range(6)]
p += leaf_door(2.85, 1.3, 2.05, "#8d2230") + stripes(-0.95, 2.92, 5.6, RED, CREAM, 1.25, 0.46)
for s in (-1, 1): p += wall_lamp(2.85 + s * 0.92, 2.0)
cup = [C(0.5, 0.05, 0, 0, 0, CREAM, n=20), C(0.2, 0.42, 0, 0.05, 0, CREAM, top=0.33, n=16), C(0.3, 0.02, 0, 0.455, 0, "#8a5240", n=14), O(0.13, 0.04, 0.4, 0.27, 0, CREAM, n=12), O(0.27, 0.02, 0, 0.36, 0, GOLD, n=16, e=[90, 0, 0])]
p += move(cup, 2.85, 3.66, 0.66, 1.15)
put(p, X); solid(X, -3.7, W, 3.7)
tap("fr-cafe", "Go to the grand café", "coffee", (X + 2.85, 0, F0 + 0.15), (1.4, 2.6, 0.4), (X + 2.85, -1.2), "go:fr-cafe"); lamps.append({"at": [X - 1.0, 2.0, -1.0], "col": "#ffc58a", "r": 4.2})
# the terrace: rattan chairs side by side, all looking at the street, little marble tables
def rattan(c="#c8434f"):
    cane = "#e0b57c"; p = [C(0.2, 0.035, 0, 0.44, 0, c, n=12), C(0.21, 0.025, 0, 0.425, 0, cane, n=12), T(0.018, [[-0.2, 0.44, -0.08], [-0.2, 0.8, -0.2], [0, 0.95, -0.24], [0.2, 0.8, -0.2], [0.2, 0.44, -0.08]], cane, n=3), B(0.3, 0.3, 0.02, 0, 0.55, -0.19, c, e=[-10, 0, 0]), B(0.3, 0.03, 0.024, 0, 0.6, -0.185, CREAM, e=[-10, 0, 0], rep=[3, 0, 0.09, -0.016])]
    return p + [C(0.017, 0.43, x, 0, z, cane, n=5) for x in (-0.15, 0.15) for z in (-0.15, 0.14)]
def bistro(): return [C(0.17, 0.03, 0, 0, 0, IRON, n=10), C(0.028, 0.7, 0, 0, 0, IRON, n=6), C(0.29, 0.035, 0, 0.7, 0, "#fffaf2", n=18), O(0.285, 0.014, 0, 0.717, 0, GOLD, n=18, e=[90, 0, 0])]
SEATS = []
for i, x in enumerate((-3.0, -1.45, 0.1)):
    tx = X + x; props.append(prop(bistro(), at=(tx, -0.62), block=[0.6, 0.5]))
    for s in (-1, 1): props.append(prop(rattan(("#c8434f", "#2f5f86", "#c8434f")[i]), at=(tx + s * 0.5, -0.85), ry=-s * 14, block=False))
    props.append(prop([B(0.1, 0.05, 0.1, 0, -0.2, 0, CREAM)], at=(tx, -1.05), block=[1.4, 0.3], shadow=False))
    tap(f"terrace{i}", "Sit at a table", "seat" if i == 1 else None, (tx - 0.5, 0, -0.85), (0.6, 1.6, 0.6), (tx - 0.5, -0.15), "terrace"); SEATS.append([tx, -0.62])
put([B(0.32, 0.5, 1.2, 0, 0, 0, RED), *move(frame(0, 0.06, 1.1, 0.38, 0.025, 0.165, GOLD, 0.02), ry=-90), B(0.34, 0.42, 1.16, 0, 0.46, 0, "hedge", r=0.12, g="sway")], X - 3.95, -1.0, block=[0.32, 1.2])
put([C(0.2, 0.06, 0, 0, 0, IRON, n=10), C(0.03, 0.75, 0, 0, 0, IRON, n=5), B(0.5, 0.66, 0.05, 0, 0.6, 0, "woodd", e=[-8, 0, 0]), B(0.42, 0.56, 0.06, 0, 0.65, 0.005, "#33413d", e=[-8, 0, 0]), *move(cup, 0, 0.98, 0.0, 0.26), T(0.012, [[-0.13, 0.78, 0.06], [0, 0.74, 0.06], [0.13, 0.78, 0.06]], "#ffd97a", n=2), F("heart", 0.12, 0.11, 0.02, 0, 0.88, 0.055, "#ff9ec4", n=4)], X + 1.65, -0.75, block=[0.5, 0.4])

# ---------- 5. her building: the finest on the avenue ----------
BLUE = "#3f6fa8"
X, W = 16.35, 8.6
p = upper(W, (-3.05, -1.05, 1.05, 3.05), seed=4, tops=("round", "low", "low", "round"), grand=True, geran=(0, 3)) + [B(W, 3.16, 0.1, 0, 0, 0.01, "#fbeed6"), B(W, 0.5, 0.18, 0, 0, 0.05, SHADE)]
p += [B(W, 0.03, 0.025, 0, 0.82 + i * 0.36, 0.05, LINE) for i in range(7)]
for x in (-3.0, 3.0):
    p += french(x, 0.95, 1.15, 1.55, "round", 2, 0.05) + rail(x, 0.98, 1.3, 0.24, 0.4) + geraniums(x, 0.98, 1.2, 0.34, ("#fff6ea", "#ffb3c8", "#ff8fb0"))
p += leaf_door(0, 1.75, 2.25, BLUE, glass=False) + [q for s in (-1, 1) for q in (O(0.09, 0.02, s * 0.44, 1.32, 0.23, GOLD, n=10), S(0.05, 0.05, 0.03, s * 0.44, 1.4, 0.2, GOLD, n=7), B(0.34, 2.75, 0.22, s * 1.42, 0, 0.1, STONE2), B(0.46, 0.18, 0.3, s * 1.42, 2.72, 0.12, STONE2), *wall_lamp(s * 1.42, 2.1, 0.2))] + [B(3.3, 0.14, 0.4, 0, 3.26, 0.2, STONE2)]
p += [S(0.17, 0.2, 0.1, 0, 3.2, 0.24, STONE2, n=9)] + [S(0.13, 0.1, 0.06, s * (0.24 + 0.17 * i), 3.24 - i * 0.03, 0.22, ("hedge", STONE2)[i % 2], n=6) for s in (-1, 1) for i in range(4)]
p += geraniums(-2.05, 3.62, 1.5, 0.68) + geraniums(2.05, 3.62, 1.5, 0.68)
put(p, X); solid(X, -3.7, W, 3.7); put(topiary(-1.55, 0.75, 1.2, BLUE) + topiary(1.55, 0.75, 1.2, BLUE) + [B(1.5, 0.014, 1.5, 0, 0.004, 1.2, "#2f5386"), B(1.38, 0.018, 1.4, 0, 0.004, 1.2, "#5f8fc8")], X); solid(X - 1.55, F0 + 0.75, 0.6, 0.6); solid(X + 1.55, F0 + 0.75, 0.6, 0.6)
if HOME_READY: tap("champs", "Go home", "home", (X, 0, F0 + 0.15), (1.9, 3.0, 0.4), (X, -1.2), "go:champs.door")
lamps.append({"at": [X, 2.3, -1.2], "col": "#ffd0a0", "r": 3.6})

# ---------- 6. the other end house: hats and scent behind glass ----------
X, W = 25.4, 9.6
PLUM = "#6f4a78"
def flask(x, a, k=1.0): return move([B(0.3, 0.34, 0.16, 0, 0, 0, a, r=0.05), C(0.05, 0.08, 0, 0.34, 0, GOLD, n=8), S(0.08, 0.08, 0.08, 0, 0.42, 0, "#fff4f8", n=9), B(0.18, 0.14, 0.02, 0, 0.09, 0.08, "#fff6ea")], x, 0, 0, k)
def hatty(x, c, b, y): return move([C(0.02, y, 0, 0, 0, GOLD, n=5), C(0.1, 0.02, 0, 0, 0, GOLD, n=8), C(0.3, 0.025, 0, y, 0, c, n=16), C(0.17, 0.15, 0, y + 0.02, 0, c, top=0.14, n=12), C(0.175, 0.05, 0, y + 0.03, 0, b, n=12)], x, 0, 0)
p = upper(W, (-3.75, -1.9, 0, 1.9, 3.75), seed=5, geran=(0, 2, 4)) + [B(W, 3.2, 0.12, 0, 0, 0.02, PLUM), B(W + 0.04, 0.36, 0.2, 0, 2.88, 0.08, "#573860"), *frame(0, 2.93, W - 0.3, 0.26, 0.03, 0.19, GOLD, 0.02)]
for x, th in ((-3.2, hatty(-0.6, "#ffe08a", "#ff5a92", 0.35) + hatty(0.05, "#ff9ec4", CREAM, 0.72) + hatty(0.68, "#7fa6dc", CREAM, 0.4)), (0, flask(-0.62, "#ff9ec4", 1.5) + flask(0.0, "#ffd97a", 1.9) + flask(0.62, "#a9dfc0", 1.4)), (3.2, hatty(-0.6, CREAM, "#3a3552", 0.6) + hatty(0.1, "#e8697f", CREAM, 0.34) + hatty(0.7, "#c9b0f2", "#fff6ea", 0.7))): p += show(x, 2.4, 1.7, PLUM, "#ffe3c4", th)
p += stripes(0, 2.9, 8.7, "#c9a8d8", "#fff6ea", 0.8, 0.36)
put(p, X); solid(X, -3.7, W, 3.7)

# ---------- things on the pavement ----------
# a green column covered in posters, that turns when she pushes it
COL = "#2f6b58"
props.append(prop([C(0.6, 0.3, 0, 0, 0, COL, n=18), C(0.5, 2.0, 0, 0.3, 0, "#fff0d8", n=18), C(0.6, 0.18, 0, 2.3, 0, COL, n=18), O(0.6, 0.03, 0, 2.38, 0, GOLD, n=18, e=[90, 0, 0]), D(0.58, 0.44, 0.58, 0, 2.48, 0, COL, n=16), S(0.09, 0.13, 0.09, 0, 2.9, 0, GOLD, n=8)] + [S(0.05, 0.05, 0.05, math.sin(a) * 0.6, 2.24, math.cos(a) * 0.6, "#fff0c4", n=5, g="glow") for a in [i * math.pi / 6 for i in range(12)]], at=(-4.0, -0.75), block=[1.1, 1.0]))
def bill(a, bg, things):
    e = [0, a, 0]; r = 0.512; out = [B(0.62, 1.3, 0.02, 0, 0.65, r, bg)] + things
    return move(out, ry=a)
bills = bill(0, "#ff9ec4", [K(0.16, 0.5, 0, 0.85, r_ := 0.525, "#3a3552", n=8, sc=[1, 1, 0.1]), S(0.07, 0.08, 0.02, 0, 1.4, 0.53, "#ffe0c8", n=8), C(0.17, 0.02, 0, 1.54, 0.53, "#fff6ea", n=10), B(0.4, 0.07, 0.01, 0, 0.74, 0.535, "#fff6ea")]) + bill(75, "#3f6fa8", [F("moon", 0.3, 0.3, 0.02, 0.1, 1.6, 0.53, "#ffd97a", n=6), F("star", 0.12, 0.12, 0.02, -0.15, 1.5, 0.53, "#fff6ea", n=1), T(0.03, [[-0.1, 0.85, 0.54], [0.02, 0.8, 0.54], [0.12, 0.95, 0.54], [0.08, 1.2, 0.54]], GOLD, n=3), S(0.06, 0.05, 0.02, -0.12, 0.84, 0.53, GOLD, n=6)]) + bill(-75, "#ffd97a", [C(0.18, 0.02, 0, 1.3, 0.53, "#e8697f", n=14, e=[90, 0, 0]), B(0.03, 0.42, 0.02, 0, 0.82, 0.535, "#5f9c7d"), S(0.1, 0.04, 0.02, 0.08, 0.98, 0.53, "#5f9c7d", n=6), B(0.36, 0.06, 0.01, 0, 0.72, 0.535, "#3a3552")]) + bill(150, "#a9dfc0", [F("heart", 0.34, 0.32, 0.02, 0, 1.3, 0.53, "#e8485e", n=6), B(0.4, 0.07, 0.01, 0, 0.8, 0.535, "#fff6ea")]) + bill(-150, "#fff6ea", [B(0.4, 0.5, 0.01, 0, 1.1, 0.53, "#7fb8d8"), F("half", 0.3, 0.3, 0.02, 0, 1.1, 0.54, "#ffd97a", n=8), B(0.4, 0.07, 0.01, 0, 0.8, 0.535, "#e8697f")])
props.append(prop(bills, at=(-4.0, -0.75), id="column", block=False, shadow=False))
tap("column", "Posters", None, (-4.0, 0, -0.75), (1.2, 2.9, 1.1), (-3.6, 0.25), "column")
# the metro sign, with a map of everywhere under it
put([C(0.13, 0.08, 0, 0, 0, IRON, n=9), C(0.035, 2.05, 0, 0, 0, IRON, n=7), C(0.27, 0.07, 0, 2.02, 0, IRON, n=18, e=[90, 0, 0]), C(0.24, 0.09, 0, 2.03, 0, "#ffd45e", n=18, e=[90, 0, 0]), *[B(0.045, 0.24, 0.02, x, 1.94, 0.05, IRON, e=[0, 0, a]) for x, a in ((-0.1, 0), (0.1, 0), (-0.045, 28), (0.045, -28))], B(0.62, 0.5, 0.05, 0, 0.98, 0.05, IRON), B(0.54, 0.42, 0.06, 0, 1.02, 0.055, "#fff6ea"), T(0.012, [[-0.22, 1.12, 0.095], [-0.05, 1.2, 0.095], [0.08, 1.15, 0.095], [0.22, 1.3, 0.095]], "#ff5a80", n=2), T(0.012, [[-0.2, 1.36, 0.095], [-0.02, 1.28, 0.095], [0.05, 1.08, 0.095], [0.2, 1.06, 0.095]], "#3f8fd8", n=2), T(0.012, [[-0.24, 1.24, 0.095], [0.0, 1.32, 0.095], [0.23, 1.2, 0.095]], "#4fb879", n=2), *[S(0.018, 0.018, 0.012, x, y, 0.1, IRON, n=5) for x, y in ((-0.05, 1.19), (0.05, 1.07), (0.2, 1.05), (-0.2, 1.35), (0.0, 1.31))], H(0.7, 0, 2.03, 0.15, "#ffd45e")], 1.72, 0.9, block=[0.4, 0.3])
tap("metro", "Take the metro", "map", (1.72, 0, 0.9), (0.8, 2.3, 0.4), (1.45, 1.65), "sheet:map")
# a spot in the paving where the picture is best
put([C(0.62, 0.012, 0, 0, 0, GOLD, n=26), C(0.57, 0.016, 0, 0, 0, "#fff6ea", n=26), F("star", 0.9, 0.9, 0.016, 0, 0.02, 0, "#3f6fa8", n=1, e=[-90, 0, 0]), C(0.12, 0.034, 0, 0, 0, GOLD, n=12)], 0, 1.0)
tap("photo", "Take a picture", "t-camera", (-1.15, 0, -1.3), (0.5, 1.5, 0.5), (-0.75, -0.55), "photo")
put([C(0.03, 1.12, x, 0, z, "woodd", n=5, e=[ex, 0, ez]) for x, z, ex, ez in ((-0.16, 0.12, -10, -9), (0.16, 0.12, -10, 9), (0, -0.16, 12, 0))] + [B(0.34, 0.26, 0.24, 0, 1.06, 0, "#4a3a44", r=0.02), *frame(0, 1.09, 0.3, 0.2, 0.018, 0.125, GOLD, 0.01), C(0.075, 0.13, 0, 1.11, 0.16, GOLD, n=12, e=[90, 0, 0]), C(0.055, 0.02, 0, 1.175, 0.225, "#7fb8d8", n=12, e=[90, 0, 0]), B(0.4, 0.05, 0.34, 0, 1.31, 0, "#a8324a", r=0.02)], -1.15, -1.3, block=[0.4, 0.4])
# flowers from a cart
FX, FZ2 = 21.6, -0.95
bk = lambda x, y, z, cs, seed: [C(0.12, 0.26, x, y, z, "#a9b8c4", top=0.15, n=9), O(0.15, 0.012, x, y + 0.26, z, "#c9d4dc", n=9, e=[90, 0, 0])] + [q for i in range(7) for a in (i * 2.4 + seed,) for r in (0.03 + 0.035 * math.sqrt(i) * 1.4,) for q in (S(0.062, 0.06, 0.062, x + math.sin(a) * r, y + 0.36 + (i % 3) * 0.05, z + math.cos(a) * r, cs[i % len(cs)], n=6), S(0.05, 0.05, 0.05, x + math.sin(a) * (r + 0.05), y + 0.27, z + math.cos(a) * (r + 0.05), "#5f9c6d", n=4))]
cart = [B(1.7, 0.1, 0.8, 0, 0.5, 0, "#8fc7ab"), B(1.7, 0.2, 0.05, 0, 0.42, 0.4, "#8fc7ab"), *frame(0, 0.44, 1.6, 0.16, 0.02, 0.43, "#fff6ea", 0.015), B(1.6, 0.06, 0.3, 0, 0.92, -0.24, "#8fc7ab"), B(0.05, 1.5, 0.05, -0.8, 0.55, -0.32, "woodd"), B(0.05, 1.5, 0.05, 0.8, 0.55, -0.32, "woodd")] + move(stripes(0, 0, 1.9, "#ff9ebd", "#fff6ea", 0.95, 0.3), 0, 2.2, -0.45)
for s in (-1, 1): cart += [O(0.27, 0.03, s * 0.72, 0.29, 0.42, "woodd", n=16), S(0.05, 0.05, 0.03, s * 0.72, 0.24, 0.43, GOLD, n=6)] + [B(0.02, 0.52, 0.02, s * 0.72, 0.03, 0.42, "woodd", e=[0, 0, a]) for a in (0, 45, 90, 135)]
cart += bk(-0.6, 0.6, 0.1, ("#ff5a80", "#ff7f9c"), 0) + bk(-0.2, 0.6, 0.14, ("#fff6ea", "#ffe9c9"), 1) + bk(0.2, 0.6, 0.1, ("#ffd45e", "#ffbe5a"), 2) + bk(0.6, 0.6, 0.14, ("#c9a0ee", "#9f86dc"), 3) + bk(-0.42, 0.98, -0.24, ("#ff9ec4", "#fff6ea"), 4) + bk(0.02, 0.98, -0.24, ("#7fa6ee", "#a9c4f4"), 5) + bk(0.46, 0.98, -0.24, ("#ff8a5a", "#ffb37a"), 6)
put(cart, FX, FZ2, block=[1.8, 0.9]); tap("roses", "Pick flowers", "s-flower", (FX, 0, FZ2), (1.9, 2.3, 0.9), (FX - 0.2, 0.0), "roses")
# the green news stand
KX = -21.2
kiosk = [B(2.1, 2.3, 1.1, 0, 0, 0, COL), B(1.7, 1.35, 0.05, 0, 0.75, 0.55, "#ffe3ae", g="pane"), B(2.3, 0.14, 1.35, 0, 2.3, 0, "#24564a"), D(0.62, 0.55, 0.62, 0, 2.44, 0, COL, n=12), S(0.08, 0.14, 0.08, 0, 2.96, 0, GOLD, n=7), B(1.9, 0.08, 0.5, 0, 0.72, 0.76, "#24564a"), *stripes(0, 2.28, 2.1, COL, "#fff3dd", 0.8, 0.3)] + [S(0.05, 0.05, 0.05, -1.0 + i * 0.25, 2.33, 0.68, "#fff0c4", n=5, g="glow") for i in range(9)]
kiosk += [q for i in range(6) for q in (B(0.24, 0.33, 0.02, -0.7 + i * 0.28, 0.82, 0.86, ("#ff9ec4", "#fff6ea", "#7fb8d8", "#ffd97a", "#c9a0ee", "#e8697f")[i], e=[-24, 0, 0]), S(0.05, 0.05, 0.012, -0.7 + i * 0.28, 0.95, 0.865, ("#fff6ea", "#e8697f", "#fff6ea", "#3a3552", "#ffd97a", "#fff6ea")[i], n=6))] + [B(0.22, 0.3, 0.02, -0.66 + i * 0.26, 1.55, 0.6, ("#5f86d8", "#ffd97a", "#a9dfc0", "#ff9ec4", "#fff6ea", "#f5b78e")[i]) for i in range(6)]
kiosk += [B(0.3, 0.22, 0.02, -1.08 + 0.0, 0.5 + i * 0.32, 0.6, c) for i, c in enumerate(("#7fb8d8", "#ffd97a", "#ff9ec4", "#a9dfc0"))]
put(kiosk, KX, -1.15, block=[2.2, 1.3]); tap("news", "Get a postcard", "gift", (KX, 0, -0.9), (2.1, 2.5, 1.0), (KX, 0.05), "news")
# where the accordion plays: a stool, an open case with coins in it
AX = -12.0
put([C(0.17, 0.05, 0, 0.42, 0, "#e8697f", n=12), *[C(0.018, 0.43, x, 0, z, "woodd", n=5) for x, z in ((-0.11, 0.1), (0.11, 0.1), (0, -0.12))], B(0.62, 0.1, 0.4, 0.85, 0, 0.42, "#4a3a44"), B(0.54, 0.02, 0.32, 0.85, 0.09, 0.42, "#a8324a"), B(0.62, 0.36, 0.06, 0.85, 0.08, 0.2, "#4a3a44", e=[-14, 0, 0]), B(0.54, 0.29, 0.03, 0.85, 0.12, 0.235, "#a8324a", e=[-14, 0, 0])] + [C(0.03, 0.012, 0.7 + (i * 7 % 5) * 0.075, 0.11, 0.34 + (i % 3) * 0.07, GOLD, n=8) for i in range(9)], AX, -1.0, block=[0.5, 0.5])
tap("tune", "Dance to the music", "music", (AX, 0, -1.0), (1.0, 1.7, 0.8), (AX + 0.55, 0.45), "tune")
# benches, lamps with three heads, baskets of lights
bench = [B(0.09, 0.42, 0.42, s * 0.78, 0, 0, COL) for s in (-1, 1)] + [B(1.8, 0.04, 0.09, 0, 0.42, -0.14 + i * 0.12, COL) for i in range(4)] + [B(1.8, 0.1, 0.03, 0, 0.58 + i * 0.15, -0.24 - i * 0.03, COL, e=[-10, 0, 0]) for i in range(3)]
for i, x in enumerate((-6.9, 13.35)):
    if i: props.append(prop(bench, at=(x, -0.9), block=[1.8, 0.5])); tap(f"bench{i}", "Sit down", None, (x, 0, -0.9), (1.8, 1.0, 0.5), (x, -0.1), "sit", seat={"p": [x - 0.4, 0.46, -0.88]})
props.append(prop(lamp(3.1, 1.0, True), many=[[x, 3.35] for x in (-23.0, -14.0, -5.6, 5.6, 14.0, 23.0)], block=[0.3, 0.3])); lamps += [{"at": [x, 3.0, 2.7], "col": "#ffd9a0", "r": 3.6} for x in (-23.0, 23.0)]
# the iron tower, far away behind the roofs on the side where it is
props.append(prop([T(0.16, [[s * 1.75, 0, z], [s * 1.1, 2.6, z * 0.62], [s * 0.55, 5.2, z * 0.3], [s * 0.18, 9.4, 0], [0, 12.6, 0]], "#b39a94", n=3) for s in (-1, 1) for z in (0.9, -0.9)] + [B(2.7, 0.22, 1.6, 0, 2.5, 0, "#b39a94"), B(1.35, 0.2, 0.9, 0, 5.0, 0, "#b39a94"), B(0.5, 0.3, 0.4, 0, 11.6, 0, "#b39a94"), part("torus", [1.15, 0.09, 180], [0, 1.2, 0.9], "#b39a94", n=12)] + [B(0.07, 1.5, 0.05, s * 0.0, y, 0.3, "#b39a94", e=[0, 0, a]) for y, s, a in ((3.0, 1, 38), (3.0, 1, -38), (5.4, 1, 24), (5.4, 1, -24), (7.0, 1, 14), (7.0, 1, -14))] + [S(0.07, 0.07, 0.07, math.sin(i * 2.4) * (1.5 - i * 0.055), 0.6 + i * 0.48, 0.9 - i * 0.03, "#ffe9a8", n=4, g="neon") for i in range(24)] + [H(1.6, 0, 11.9, 0.4, "#ffd98a")], at=(-33.5, -20), sc=1.25, block=False, shadow=False))

# ---------- the edge by the camera: a long bed of box and flowers, then the kerb ----------
edge = [B(8.6, 0.16, 0.7, 0, 0, 0, STONE2), B(8.44, 0.18, 0.56, 0, 0, 0, "soil"), B(8.5, 0.26, 0.16, 0, 0.12, -0.24, "hedge", r=0.05, g="sway")] + [q for i in range(18) for q in (S(0.15, 0.1, 0.13, -4.05 + i * 0.476, 0.13, 0.08 + 0.08 * (i % 2), "hedge", n=5, g="sway"), S(0.075, 0.07, 0.07, -4.05 + i * 0.476, 0.25 + 0.03 * (i % 3), 0.1 + 0.08 * (i % 2), ("#ff5a80", "#fff6ea", "#5f86d8", "#ffb3c8")[i % 4], n=5, g="sway"))]
props.append(prop(edge, many=[[x, 4.55] for x in (-23.4, -14.0, -4.6, 4.6, 14.0, 23.4)], block=False, shadow=False))

# ---------- winter: every tree is full of lights, garlands from house to house ----------
LT = ("#ffe9a8", "#fff6df", "#ffd27a")
wl = [S(0.045, 0.045, 0.045, math.sin(i * 2.4) * 0.74, 1.85 + (i * 0.618 % 1) * 1.3, 0.35 + math.cos(i * 2.4) * 0.42, LT[i % 3], n=4, g="glow") for i in range(26)]
props.append(prop(wl, many=[[s * 3.35, z] for s in (-1, 1) for z in (-5.6, -8.3, -11.0, -13.7, -16.4)], block=False, shadow=False, season=["winter"]))
for z, y in ((-4.2, 7.0), (-9.0, 7.6)): props.append(prop(bulbs((-4.3, y, 0), (4.3, y, 0), 0.6, 15, ("#ffe9a8", "#fff6df"), 0.07), at=(0, z), block=False, shadow=False, season=["winter"]))
snow = [S(0.6, 0.12, 0.3, 0, -0.04, 0, "white", n=8), S(0.34, 0.16, 0.22, 0.3, -0.04, 0.06, "white", n=7)]
props.append(prop(snow, many=[[x, z, 0, k] for x, z, k in ((-24.5, -1.7, 1), (-19.2, -1.6, 0.8), (-9.6, -1.7, 0.9), (5.4, 3.9, 0.8), (19.4, -1.6, 1), (-5.2, 3.9, 1), (12.9, 3.9, 0.7))], season=["winter"], block=False, shadow=False))
fall = [F("leaf", 0.13, 0.17, 0.01, math.sin(i * 2.4) * (0.2 + i * 0.05), 0.02, math.cos(i * 2.4) * (0.1 + i * 0.03), ("#e8904a", "#d8653f", "#f2b84f")[i % 3], n=2, e=[-90, i * 50, 0]) for i in range(16)]
props.append(prop(fall, many=[[-3.2, -2.2], [3.0, -2.4, 60], [-10.0, 2.9, 30], [5.0, 2.6, 80], [18.6, 2.8, 20], [-18.8, 2.6, 10], [0.9, 3.4, 40]], season=["autumn"], block=False, shadow=False))

# ---------- ground ----------
circle = lambda r, cx=0, cz=0, k=1.0, m=16: [[cx + math.cos(i * 2 * math.pi / m) * r, cz + math.sin(i * 2 * math.pi / m) * r * k] for i in range(m)]
ROAD, ROAD2 = "#a9a0b2", "#b7aebd"
ground = [
    {"r": [-70, -50, 70, 40], "c": "#e4d3b8"}, {"r": [-70, F0 - 0.3, 70, 4.95], "c": "#f7ead4", "c2": "#e9d3b4", "pat": "avenue"}, {"r": [-MOUTH, -17.0, MOUTH, F0], "c": "#f3e4cb"},
    {"r": [-2.25, -18.4, 2.25, -3.9], "c": "#fff3dd"}, {"r": [-2.1, -18.6, 2.1, -8.0], "c": ROAD}, {"pts": circle(2.75, 0, FZ), "c": "#fff3dd"}, {"pts": circle(2.6, 0, FZ), "c": ROAD}, {"pts": circle(7.2, 0, ARC, 0.78, 22), "c": "#fff3dd"}, {"pts": circle(6.8, 0, ARC, 0.78, 22), "c": ROAD}, {"r": [-2.1, -19.5, 2.1, -15], "c": ROAD},
    {"pts": circle(4.7, 0, ARC + 0.2, 0.66, 20), "c": "#fff3dd"}, {"pts": circle(4.45, 0, ARC + 0.2, 0.66, 20), "c": "#ead8b6"}, {"r": [-0.06, -17.5, 0.06, -10.2], "c": ROAD2}, {"r": [-4.4, -4.05, 4.4, -3.85], "c": "#fff3dd"},
    {"r": [-70, 4.95, 70, 5.15], "c": "#fff3dd"}, {"r": [-70, 5.15, 70, 14], "c": ROAD}, {"r": [-70, 7.0, 70, 7.12], "c": "#cfc6d2"},
]
PLACE = {"id": "fr-champs", "name": "Champs-Élysées", "icon": "f-arc", "kind": "street", "area": [-28.5, -3.2, 28.5, 4.1],
         "view": {"tall": 8.0, "wide": 5.2, "pitch": 8, "y": 2.75, "portrait": {"tall": 10.2, "wide": 4.7, "pitch": 7.2, "y": 3.2}},
         "sky": {"haze": [20, 26, 0.34], "horizon": -40, "sun": [-0.17, 0.42]},
         "arrive": {"start": {"at": [0, 2.6]}, "fr-mode": {"at": [-16.0, -0.95]}, "fr-macarons": {"at": [-5.68, -0.95]}, "fr-cafe": {"at": [11.15, -0.95]}, "home": {"at": [16.4, -0.95]}},
         "ground": ground, "props": props, "taps": taps, "lamps": lamps}


def trim(parts):
    """Small round things need few sides."""
    for q in parts:
        d = q.get("d", [1])[0]; cap = {"torus": 12 if d < 0.3 else 20, "ball": 5 if d < 0.08 else 6 if d < 0.18 else 12, "cyl": 6 if d < 0.09 else 9 if d < 0.25 else 14 if d < 0.6 else 26, "halo": 12 if d < 2 else 18}.get(q["s"])
        if cap and q.get("n", 99) > cap: q["n"] = cap


if __name__ == "__main__":
    for q in props: trim(q.get("parts") or [])
    save(os.path.join(os.path.dirname(__file__), "../src/data/places/fr-champs.json"), PLACE)
