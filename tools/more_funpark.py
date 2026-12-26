"""The amusement park by the sea: what stands still. Run by itself: python3 tools/more_funpark.py
x -30…30.5, one long deck. From the left: moon seat, arch with the big wheel, log flume, carousel, flying chairs, fair games, coaster, bumper cars. Everything that moves is in src/world/rides."""
import math, random, sys, os
sys.path.insert(0, os.path.dirname(__file__))
from townkit import *
import townkit

r = random.Random(4)
props, taps, lamps = [], [], []
def put(parts=None, **k): props.append(prop(parts, **k))
def quiet(parts=None, **k): props.append(prop(parts, block=False, shadow=False, **k))
def wall(x, z, w, d): props.append(prop([B(0.1, 0.1, 0.1, 0, -0.5, 0, "sand")], at=(x, z), block=[w, d], shadow=False))
def quick(parts):
    """Bulbs with fewer sides: they are small."""
    for q in parts:
        if q["s"] == "ball" and q.get("g") == "glow": q["n"] = 5
        if q["s"] == "halo": q["n"] = 8
    return parts
def tap(id, label, icon, x, z, box, act, stand=None, y=0, **k): taps.append({"id": id, "label": label, "icon": icon, "at": [x, y, z], "box": box, **({"stand": stand} if stand else {}), "act": act, **k})
CREAM, ROSE, HOT, MINT, SKY, LIL, GOLD, TEAL = "#fff6ec", "#ff9fc0", "#ff5f93", "#9fe3cf", "#8fd6f5", "#cdb6ff", "#ffcf5c", "#3f8f9a"
CANDY = (HOT, GOLD, SKY, LIL, MINT)

def ring(rad, y, n, size, cols=("#ffe2a0",), z=0, a0=0, a1=2 * math.pi, flat=False, x=0):
    """Round bulbs on a circle, standing up or lying flat."""
    m = n if abs(a1 - a0 - 2 * math.pi) < 0.01 else n - 1
    out = []
    for i in range(n):
        a = a0 + (a1 - a0) * i / m
        out.append(S(size, size, size, x + math.sin(a) * rad, y - size if flat else y + math.cos(a) * rad - size, z + (math.cos(a) * rad if flat else 0), cols[i % len(cols)], n=5, g="glow"))
    return out

def row(part, n, step, cols=None):
    """The same part n times in a line, in turning colors."""
    cols = cols or (part["c"],); k = len(cols); out = []
    for j, c in enumerate(cols):
        m = len(range(j, n, k)); q = dict(part, c=c, p=[part["p"][0] + j * step[0], part["p"][1] + j * step[1], part["p"][2] + j * step[2]])
        if m > 1: q["rep"] = [m, *(round(v * k, 4) for v in step)]
        if m: out.append(q)
    return out

def beads(x0, y, z, n, step, size=0.045, c="#ffe2a0"):
    return row(S(size, size, size, x0, y, z, c, n=5, g="glow"), n, step if isinstance(step, tuple) else (step, 0, 0))

def scallops(w, y, z, cols, n, h=0.3, x=0):
    """A row of round flaps along the front of a roof."""
    s = w / n
    return row(F("half", s * 1.02, h * 2, 0.03, x - w / 2 + s / 2, y, z, cols[0], n=3, e=[180, 0, 0]), n, (s, 0, 0), cols)

def awning(w, d, y, z, cols, n, rise=0.7):
    """A striped sloping roof with flaps and a line of bulbs."""
    s = w / n; ln = math.hypot(d, rise); a = math.degrees(math.atan2(rise, d))
    return row(B(s, 0.05, ln, -w / 2 + s / 2, y + rise / 2, z - d / 2, cols[0], e=[a, 0, 0]), n, (s, 0, 0), cols) + scallops(w, y, z + 0.02, cols, n) \
        + beads(-w / 2, y + 0.02, z + 0.06, n + 1, s, 0.055) + [H(w * 0.62, 0, y - 0.1, z + 0.12, "#ffb95e", b=0.9)]

def plush(x, y, z, c, k=1.0, ear="r"):
    e = [S(0.035, 0.035, 0.02, s * 0.065, 0.3, 0, c, n=5) for s in (-1, 1)] if ear == "r" else [S(0.022, 0.07, 0.018, s * 0.04, 0.3, 0, c, n=5) for s in (-1, 1)]
    return move([S(0.1, 0.095, 0.085, 0, 0, 0, c, n=8), S(0.088, 0.08, 0.075, 0, 0.16, 0.01, c, n=8), S(0.05, 0.05, 0.03, 0, 0.05, 0.065, CREAM, n=6), *e, F("bow", 0.09, 0.07, 0.02, 0, 0.17, 0.08, HOT if c != HOT else CREAM, n=2)], x, y, z, k)

# ---------- ground ----------
ground = [
    {"r": [-80, -27, 80, 40], "c": "sand"},
    {"r": [-34, -25.6, 34, -3.2], "c": "#f0d8b4"},
    {"r": [-80, -3.2, 80, 5.6], "c": "#e8c298", "c2": "#c99a6c", "pat": "planks"},
    {"r": [-80, -3.3, 80, -3.14], "c": "#fff4e6"}, {"r": [-80, 5.5, 80, 5.72], "c": "#c08a60"},
    *[{"pts": [[x + math.sin(a) * w, 6.9 + math.cos(a) * 0.5] for a in [i * math.pi / 4 for i in range(8)]], "c": ("grass", "grass2")[i % 2]} for i, (x, w) in enumerate([(q, 2.3 + (q % 3) * 0.5) for q in range(-32, 35, 4)])],
]
for i, (x, z, w, d, c) in enumerate(((-21.5, -12.4, 5.2, 4.2, "#f8cfd9"), (-5.6, -6.6, 4.6, 4.0, "#f9d9c4"), (2.2, -8.2, 4.8, 4.4, "#cfe9e6"))):
    ground.append({"pts": [[x + math.sin(a) * w, z + math.cos(a) * d] for a in [i * math.pi / 8 for i in range(16)]], "c": c})

# ---------- the town across the bay ----------
u = lambda a, b: round(r.uniform(a, b), 1)
town = []
for i in range(26):
    x = round(-62 + i * 2.35 + u(-0.5, 0.5), 1); h = round(2.2 + 5.4 * math.exp(-((x + 44) / 12) ** 2) + u(0, 1.6), 1); w = u(1.7, 2.6); c = r.choice(("#f3c6cf", "#f6dcc0", "#d9cdf2", "#c5dff0", "#f2b9a9", "#cbe8dc"))
    town.append(B(w, h, 1.4, x, 0, u(-1, 1), c))
    if i % 3 == 0: town.append(part("cone", [w * 0.72, 1.1], [x, h, 0], "#e08a9a", n=4, e=[0, 45, 0]))
    town += row(B(w * 0.66, 0.36, 0.05, x, 0.55, 1.75, "#ffe0a0", g="pane"), int(h / 0.95), (0, 0.95, 0))
hills = [D(9, 5.5, 3, -58, -0.4, -4, "#9fc9b8", n=14), D(13, 7.5, 3, -40, -0.4, -5, "#aecfc6", n=14), D(9, 4.5, 3, -24, -0.4, -5, "#b9d8d0", n=14), D(12, 4, 3, 44, -0.4, -4, "#b3d3d2", n=14)]
quiet(town + hills, at=(0, -57))
quiet([C(0.9, 6, 0, 0, 0, CREAM, top=0.6, n=12), C(0.75, 0.7, 0, 1.6, 0, HOT, top=0.72, n=12), C(0.68, 0.7, 0, 3.7, 0, HOT, top=0.65, n=12), C(0.8, 0.16, 0, 6, 0, TEAL, n=12), C(0.42, 0.9, 0, 6.1, 0, "#ffe9a8", n=10, g="glow"), K(0.66, 0.7, 0, 7, 0, HOT, n=12), S(2.6, 0.7, 1.4, 0, -0.5, 0, "#a9b7ad", n=10), H(2.6, 0, 6.6, 0.8, "#ffd98a")], at=(38, -52))

# ---------- the way along the deck ----------
LAMPS = [-29, -17.9, -9.0, -2.0, 6.8, 12.55, 19.2, 30.2]
def lampost(x):
    q = [C(0.075, 3.3, 0, 0, 0, TEAL, top=0.05, n=7), C(0.15, 0.35, 0, 0, 0, TEAL, top=0.09, n=8), S(0.07, 0.06, 0.07, 0, 1.5, 0, GOLD, n=6)]
    for s in (-1, 1):
        q += [T(0.03, [[0, 2.9, 0], [s * 0.3, 3.2, 0], [s * 0.45, 3.0, 0]], TEAL, n=3), S(0.14, 0.14, 0.14, s * 0.45, 2.72, 0, "#fff0c8", n=8, g="glow"), C(0.12, 0.05, s * 0.45, 2.98, 0, GOLD, top=0.05, n=8), H(0.75, s * 0.45, 2.86, 0.1, "#ffb95e", n=12)]
    return q + [S(0.1, 0.1, 0.1, 0, 3.28, 0, GOLD, n=7), C(0.3, 0.16, 0, 2.05, 0, "#a86a45", n=9)] + [S(0.13, 0.11, 0.13, math.sin(a) * 0.2, 2.16, math.cos(a) * 0.2, c, n=6) for a, c in ((0.3, ROSE), (1.6, CREAM), (2.9, HOT), (4.2, "leafl"), (5.4, "leaf"))]
for x in LAMPS:
    put(lampost(x), at=(x, -2.75), block=[0.3, 0.3]); lamps.append({"at": [x, 2.8, -2.0], "r": 4.2})
for a, b in zip(LAMPS, LAMPS[1:]):
    quiet(quick(bulbs(((a - b) / 2, 3.25, 0), ((b - a) / 2, 3.25, 0), 0.62, max(8, round((b - a) * 1.7)), cols=("#ffe6a8", "#ffd0dd", "#ffe6a8", "#cdeefc"), size=0.06)), at=((a + b) / 2, -2.75))
# Low flowers in front, never in the way.
front = []
for i in range(28):
    x = round(-33 + i * 2.4 + u(-0.3, 0.3), 1); z = u(6.4, 7.2); c = r.choice((HOT, CREAM, GOLD, ROSE, LIL)); h = u(0.2, 0.42)
    front += [C(0.014, h, x, 0, z, "leafd", n=3), S(0.075, 0.06, 0.06, x, h, z, c, n=5), S(0.11, 0.08, 0.08, x + 0.13, 0.02, z, "leaf", n=5)]
for q in front: q["p"][0] = round(q["p"][0], 3)
for cx in range(-31, 36, 9):
    part_ = [q for q in front if abs(q["p"][0] - cx) <= 4.5]
    if part_: quiet(move(part_, -cx, 0, 0), at=(cx, 0))
for x, c in ((-11.7, [ROSE, TEAL]), (28.9, [MINT, TEAL])):
    put(use="park-bench", at=(x, -2.5), col=c)
    tap("bench" + ("2" if x > 0 else ""), "Sit down", "seat", x, -2.5, [1.7, 0.7, 0.6], "sit", seat={"p": [x, 0.48, -2.48]})

# ---------- grand arch ----------
AX = -21.5
arch = []
for s in (-1, 1):
    arch += [C(0.52, 0.5, s * 3.1, 0, 0, TEAL, top=0.46, n=12), C(0.36, 4.1, s * 3.1, 0.5, 0, CREAM, n=12)] + [T(0.05, [[s * 3.1 + 0.38 * math.sin(k * 0.8), 0.5 + k * 0.42, 0.38 * math.cos(k * 0.8)] for k in range(-1, 11)], ROSE, n=2)]
    arch += [C(0.5, 0.18, s * 3.1, 4.6, 0, GOLD, n=12), D(0.46, 0.7, 0.46, s * 3.1, 4.78, 0, HOT, n=12), C(0.02, 0.9, s * 3.1, 5.4, 0, GOLD, n=5), F("tri", 0.5, 0.3, 0.02, s * 3.1 + 0.26, 6.12, 0, MINT, n=1, e=[0, 0, 90], g="sway"), S(0.07, 0.07, 0.07, s * 3.1, 6.26, 0, GOLD, n=6)]
    arch += [C(0.26, 0.4, s * 2.35, 0, 0.55, CREAM, top=0.33, n=10)] + [S(0.17, 0.15, 0.15, s * 2.35 + dx, 0.4, 0.55 + dz, c, n=6) for dx, dz, c in ((-0.15, 0.05, HOT), (0.14, 0.02, ROSE), (0, 0.15, CREAM), (0, -0.1, "leaf"))]
arch += [O(3.1, 0.2, 0, 4.7, 0, HOT, n=22, arc=180), O(2.72, 0.1, 0, 4.7, 0.02, GOLD, n=22, arc=180)] + ring(3.1, 4.7, 23, 0.085, ("#ffe9b0", "#ffd3e0"), z=0.24, a0=-math.pi / 2, a1=math.pi / 2)
arch += [B(6.0, 1.0, 0.16, 0, 4.42, 0, "#5b3a78", r=0.05), B(6.14, 0.09, 0.2, 0, 5.4, 0, GOLD), B(6.14, 0.09, 0.2, 0, 4.36, 0, GOLD)] + scallops(5.4, 4.36, 0.06, (ROSE, CREAM), 12, 0.26)
arch += beads(-2.85, 5.38, 0.13, 20, 0.3)
arch += [F("star", 1.15, 1.15, 0.2, 0, 7.9, 0, GOLD, n=2), F("star", 0.62, 0.62, 0.26, 0, 7.9, 0, "#fff3c4", n=2, g="glow"), H(1.9, 0, 7.9, 0.2, "#ffc860")] + [T(0.03, [[0, 7.7, 0], [math.sin(a) * 1.6, 4.7 + math.cos(a) * 2.7, 0]], GOLD, n=1) for a in (-0.9, -0.45, 0.45, 0.9)]
quiet(arch, at=(AX, -3.6)); wall(AX - 3.1, -3.6, 1.0, 1.0); wall(AX + 3.1, -3.6, 1.0, 1.0); wall(AX - 2.35, -3.05, 0.6, 0.6); wall(AX + 2.35, -3.05, 0.6, 0.6)
lamps.append({"at": [AX, 3.6, -3.0], "r": 5.0, "col": "#ffc890"})

# ---------- big wheel: legs and the step to get in ----------
WX, WZ, WY = AX, -13, 7.9
legs = [T(0.15, [[s * 3.2, 0, z], [0, WY, z]], CREAM, n=1) for s in (-1, 1) for z in (-1.75, -2.7)] + [T(0.06, [[-1.6, 3.2, z], [1.6, 3.2, z]], LIL, n=1) for z in (-1.75, -2.7)] + [C(0.42, 1.7, 0, WY, -2.9, HOT, n=14, e=[90, 0, 0])]
legs += [B(4.6, 0.3, 2.6, 0, 0, 0.4, "#d99a78"), B(4.7, 0.07, 2.7, 0, 0.3, 0.4, CREAM), B(1.8, 0.15, 0.5, 0, 0, 1.9, CREAM)] + [B(0.45, 0.5, 0.45, s * 3.2, 0, z, TEAL) for s in (-1, 1) for z in (-1.75, -2.7)]
for s in (-1, 1):
    legs += [C(0.045, 0.95, s * x, 0.33, 1.6, GOLD, n=6) for x in (1.0, 2.2)] + [T(0.03, sag(s * 1.0, 1.2, 1.6, s * 2.2, 1.2, 1.6, 0.12, 4), HOT, n=2)]
quiet(legs, at=(WX, WZ))
tap("wheel", "Big wheel", "fp-wheel", AX, -3.6, [4.4, 2.9, 0.5], "ride-wheel", [AX, -2.6])

# ---------- log flume ----------
F1 = [-14.05, -8.9]
flume = [B(6.6, 0.42, 0.24, 0, 0, 2.95, "#e8a2b4", r=0.05), B(0.24, 0.42, 7.6, -3.3, 0, -0.8, "#e8a2b4"), B(0.24, 0.42, 5.0, 3.3, 0, 0.5, "#e8a2b4"), B(6.7, 0.07, 0.34, 0, 0.42, 2.95, CREAM)]
flume += [S(0.24, 0.2, 0.22, -3.2 + i * 0.64 + r.uniform(-0.08, 0.08), -0.04, 3.2, r.choice(("#cfc3dc", "#bdb2d0", "#ded4e6")), n=7) for i in range(11)]
# A soft mountain that the hill climbs behind.
flume += [D(2.6, 4.7, 2.4, 0.05, 0, -9.7, "#b7a6d8", n=11), D(1.8, 6.0, 2.0, -0.1, 0, -11.8, "#a594cc", n=10), D(1.5, 3.2, 1.8, 0.2, 0, -7.4, "#c7b8e2", n=10), D(1.2, 1.7, 1.2, -0.1, 4.5, -11.4, CREAM, n=9)]
for x, z, h in ((-3.9, -3.2, 2.1), (-0.3, -4.6, 1.8), (4.0, -4.0, 2.3), (4.2, -7.4, 2.9), (0.5, -5.4, 1.5)):
    flume += [C(0.1, 0.5, x, 0, z, "#a86a45", n=6), K(0.62, h * 0.55, x, 0.4, z, "leafd", n=8), K(0.48, h * 0.45, x, 0.4 + h * 0.32, z, "leaf", n=8), K(0.32, h * 0.36, x, 0.4 + h * 0.62, z, "leafl", n=8)]
quiet(flume, at=F1)
wall(-14.05, -5.9, 7.2, 0.8); wall(-17.4, -8, 0.4, 5)
sign = [C(0.07, 2.2, s * 1.35, 0, 0, "#a86a45", n=7) for s in (-1, 1)] + [B(3.0, 0.8, 0.12, 0, 1.55, 0, "#c98a5e", r=0.05), B(2.8, 0.62, 0.05, 0, 1.64, 0.06, "#5b3a78")] + scallops(3.0, 1.56, 0.02, (SKY, CREAM), 9, 0.17) + [S(0.05, 0.05, 0.05, -1.4 + i * 0.35, 2.36, 0.05, "#ffe2a0", n=5, g="glow") for i in range(9)]
quiet(sign, at=(-14.05, -5.25)); wall(-14.05, -5.25, 3.0, 0.3)
tap("flume", "Log flume", "fp-flume", -14.05, -5.4, [4.6, 2.5, 0.5], "ride-flume", [-12.0, -4.6])
lamps.append({"at": [-12.2, 2.4, -8.6], "r": 4.6, "col": "#9fdcff"})

# ---------- carousel: its step ----------
CX, CZ = -5.6, -6.6
quiet([C(3.75, 0.16, 0, 0, 0, "#e8a2b4", n=30), C(3.6, 0.1, 0, 0.16, 0, CREAM, n=30)] + ring(3.72, 0.12, 30, 0.05, z=0, flat=True), at=(CX, CZ)); props.append(prop([B(0.1, 0.1, 0.1, 0, -0.5, 0, "sand")], many=[[CX, CZ, 0], [CX, CZ, 45]], block=[5.4, 5.4], shadow=False))
tap("carousel", "Carousel", "fp-horse", CX, CZ + 3.0, [5.6, 4.7, 0.8], "ride-carousel", [CX, -2.6])
lamps.append({"at": [CX, 2.9, -4.2], "r": 5.2, "col": "#ffca90"})

# ---------- flying chairs: foot and fence ----------
SX, SZ = 2.2, -8.2
foot = [C(1.5, 0.35, 0, 0, 0, LIL, top=1.3, n=16), C(0.62, 1.0, 0, 0.35, 0, CREAM, top=0.4, n=14), C(0.34, 4.4, 0, 1.3, 0, "#ffe9d6", top=0.3, n=12)] + [T(0.045, [[math.sin(k * 0.75) * 0.36, 1.35 + k * 0.36, math.cos(k * 0.75) * 0.36] for k in range(12)], HOT, n=2)]
quiet(foot, at=(SX, SZ))
fence = []
for i in range(13):
    a = -1.05 + i * 2.1 / 12; x, z = math.sin(a) * 4.7, math.cos(a) * 4.5
    fence += [C(0.05, 0.8, x, 0, z, CREAM, n=6), S(0.08, 0.08, 0.08, x, 0.78, z, CANDY[i % 5], n=6)]
    if i: fence.append(T(0.02, sag(px, 0.7, pz, x, 0.7, z, 0.1, 3), ROSE, n=2))
    px, pz = x, z
quiet(fence, at=(SX, SZ)); wall(SX, -4.7, 7.6, 1.6)
tap("swing", "Flying chairs", "fp-swing", SX, SZ + 4.4, [5.0, 3.0, 0.5], "ride-swing", [SX + 1.4, -2.6])
lamps.append({"at": [SX, 3.4, -5.4], "r": 5.0, "col": "#ffb8d4"})

# ---------- fair games ----------
def booth(x, w, cols, back, icon=None):
    z0 = 0.55
    q = [B(w, 0.95, 0.5, 0, 0, z0, cols[0], r=0.03), B(w + 0.14, 0.07, 0.62, 0, 0.95, z0, CREAM, r=0.02), B(w, 2.7, 0.1, 0, 0, -1.25, back)] + [B(0.1, 2.7, 1.9, s * (w / 2 - 0.05), 0, -0.3, cols[2]) for s in (-1, 1)] + [C(0.05, 1.7, s * (w / 2 - 0.06), 1.0, z0 + 0.2, GOLD, n=7) for s in (-1, 1)]
    q += [B(w / 9 * 0.98, 0.62, 0.02, -w / 2 + (i + 0.5) * w / 9, 0.16, z0 + 0.25, CREAM) for i in range(0, 9, 2)]
    q += awning(w + 0.3, 1.9, 2.62, z0 + 0.42, cols[:2], 9) + [B(w * 0.8, 0.62, 0.1, 0, 3.0, 0.3, "#5b3a78", r=0.05)] + beads(-w * 0.4, 2.96, 0.36, 9, w * 0.1) + beads(-w * 0.4, 3.58, 0.36, 9, w * 0.1)
    return q
b1 = booth(8.6, 2.8, (HOT, CREAM, ROSE), "#8a5fa8") + [B(2.6, 0.05, 0.3, 0, y, -1.05, "woodl") for y in (1.35, 1.95)]
for i, (c, e) in enumerate((("#e8b088", "r"), (ROSE, "l"), (SKY, "r"), (CREAM, "l"), ("#c9a0e8", "r"))): b1 += plush(-1.0 + i * 0.5, 1.95, -1.02, c, 1.35, e)
for i, (c, e) in enumerate(((MINT, "l"), ("#e8b088", "r"), (GOLD, "r"), (HOT, "l"))): b1 += plush(-0.95 + i * 0.62, 1.4, -1.02, c, 1.0, e)
quiet(b1[:-0] if False else b1, at=(8.6, -4.6)); wall(8.6, -4.7, 3.0, 2.3)
tap("rings", "Ring toss", "fp-ring", 8.6, -4.1, [2.8, 3.6, 0.6], "play-rings", [8.6, -2.9])
b3 = booth(16.9, 2.8, (SKY, CREAM, "#6fbfe6"), "#4f7fb8") + [D(0.9, 0.7, 0.2, s * 0.7, 0.9, -1.15, c, n=12) for s, c in ((-1, "#6fd0e0"), (1, "#7fdcc8"))]
quiet(b3, at=(16.9, -4.6)); wall(16.9, -4.7, 3.0, 2.3)
tap("race", "Water race", "fp-jet", 16.9, -4.1, [2.8, 3.6, 0.6], "play-race", [16.9, -2.9])
# high striker
st = [C(0.75, 0.2, 0, 0, 0, HOT, n=16), C(0.42, 0.16, 0, 0.2, 0.32, GOLD, n=12), B(0.62, 3.9, 0.16, 0, 0.2, -0.3, CREAM, r=0.03), B(0.16, 3.6, 0.04, 0, 0.45, -0.21, "#5b3a78")] + [B(0.13, 0.06, 0.03, s * 0.19, 0.75 + i * 0.36, -0.21, CANDY[i % 5]) for i in range(9) for s in (-1, 1)]
st += beads(-0.29, 0.5, -0.2, 10, (0, 0.36, 0)) + beads(0.29, 0.5, -0.2, 10, (0, 0.36, 0)) + [D(0.42, 0.34, 0.3, 0, 4.2, -0.3, GOLD, n=14), S(0.07, 0.07, 0.07, 0, 4.52, -0.3, HOT, n=7), F("star", 0.7, 0.7, 0.1, 0, 5.0, -0.3, HOT, n=2), H(1.1, 0, 4.5, 0, "#ffc060")]
quiet(st, at=(11.4, -4.3)); wall(11.4, -4.4, 1.5, 1.2)
tap("strike", "High striker", "fp-hammer", 11.4, -4.3, [1.5, 6.05, 0.9], "play-strike", [11.4, -3.0])

# ---------- coaster: gate and station ----------
gate = [C(0.16, 3.2, s * 0.95, 0, 0, CREAM, n=9) for s in (-1, 1)] + [S(0.2, 0.2, 0.2, s * 0.95, 3.15, 0, HOT, n=8) for s in (-1, 1)] + [B(2.3, 0.85, 0.14, 0, 2.5, 0, "#5b3a78", r=0.06), O(0.95, 0.1, 0, 3.35, 0, HOT, n=14, arc=180), F("star", 0.55, 0.55, 0.1, 0, 3.72, 0.02, GOLD, n=2)] + ring(0.95, 3.35, 9, 0.055, z=0.12, a0=-1.5, a1=1.5) + [S(0.045, 0.045, 0.045, -1.05 + i * 0.3, y, 0.09, "#ffe2a0", n=5, g="glow") for i in range(8) for y in (2.46, 3.28)]
quiet(gate, at=(14.1, -4.6)); wall(13.15, -4.6, 0.4, 0.4); wall(15.05, -4.6, 0.4, 0.4)
tap("coaster", "Coaster", "fp-coaster", 14.1, -4.6, [2.2, 3.6, 0.5], "ride-coaster", [14.1, -3.4])
deck = [B(8.6, 0.72, 1.5, 15.3, 0, -6.9, "#d99a78"), B(8.7, 0.07, 1.6, 15.3, 0.72, -6.9, CREAM), B(1.7, 0.36, 1.0, 14.1, 0, -5.8, CREAM), B(8.6, 0.72, 1.0, 15.3, 0, -10.3, "#d99a78")]
for i in range(5):
    x = 11.3 + i * 2.0
    deck += [C(0.08, 2.9, x, 0.75, -10.4, CREAM, n=7), C(0.08, 2.9, x, 0.75, -6.5, CREAM, n=7)]
deck += [m for m in move(awning(8.8, 2.2, 0, 1.1, (HOT, CREAM), 14, 0.7), 15.3, 3.6, -7.2) if m["s"] != "halo"] + [m for m in move(awning(8.8, 2.2, 0, 1.1, (HOT, CREAM), 14, 0.7), 15.3, 3.6, -9.4, ry=180) if m["s"] == "box"]
quiet(move(deck, -15.3, 0, 0), at=(15.3, 0))
lamps.append({"at": [15.3, 3.0, -7.4], "r": 4.6, "col": "#ffc890"})

# ---------- bumper cars ----------
BX, BZ, BW, BD = 23.7, -5.3, 8.6, 5.2
arena = [B(BW + 0.5, 0.1, BD + 0.5, 0, 0, 0, "#6a5a9c"), B(BW, 0.04, BD, 0, 0.09, 0, "#8d80c8")] + [B(BW + 0.5, 0.36, 0.26, 0, 0.05, s * (BD / 2 + 0.13), HOT, r=0.08) for s in (-1, 1)] + [B(0.26, 0.36, BD + 0.3, s * (BW / 2 + 0.13), 0.05, 0, HOT, r=0.08) for s in (-1, 1)]
arena += [B(BW + 0.52, 0.07, 0.28, 0, 0.4, s * (BD / 2 + 0.13), CREAM, r=0.02) for s in (-1, 1)] + [F("star", 0.7, 0.7, 0.012, x, 0.135, z, c, n=2, e=[-90, 0, 0]) for x, z, c in ((-3.2, 1.4, "#a99ae0"), (0.2, -0.4, "#a99ae0"), (3, 1.2, "#a99ae0"), (-2, -1.7, "#a99ae0"), (2.4, -1.8, "#a99ae0"))]
for sx in (-1, 0, 1):
    for sz in (-1, 1):
        if sx or sz < 0: arena += [C(0.1, 3.5, sx * (BW / 2 + 0.2), 0, sz * (BD / 2 + 0.2), CREAM, n=8), S(0.16, 0.16, 0.16, sx * (BW / 2 + 0.2), 3.45, sz * (BD / 2 + 0.2), GOLD, n=8)]
arena += [B(BW + 0.5, 0.42, 0.1, 0, 3.2, BD / 2 + 0.2, "#5b3a78")] + scallops(BW + 0.4, 3.2, BD / 2 + 0.2, (LIL, CREAM, HOT), 18, 0.28) + beads(-4.4, 3.64, BD / 2 + 0.22, 23, 0.4, 0.05) + [B(BW + 0.5, 0.3, 0.1, 0, 3.2, -BD / 2 - 0.2, LIL)]
for x in (-2.9, 0, 2.9): arena += quick(bulbs((x, 3.3, BD / 2 + 0.2), (x, 3.3, -BD / 2 - 0.2), 0.35, 9, cols=("#ffd0dd", "#cdeefc", "#ffe6a8"), size=0.06, halo=False))
quiet(arena, at=(BX, BZ)); wall(BX, BZ, BW + 0.7, BD + 0.7)
tap("bumper", "Bumper cars", "fp-bumper", BX, BZ + BD / 2, [6.5, 3.7, 0.5], "ride-bumper", [BX, -1.7])
lamps += [{"at": [BX - 2, 3.0, BZ + 1], "r": 4.4, "col": "#d0b0ff"}, {"at": [BX + 2, 3.0, BZ + 1], "r": 4.4, "col": "#ffb8d4"}]

# ---------- stands ----------
def cart(cols, top):
    q = [B(1.5, 0.72, 0.7, 0, 0.24, 0, cols[0], r=0.05), B(1.62, 0.06, 0.82, 0, 0.96, 0, CREAM, r=0.02)] + [B(0.19, 0.6, 0.02, -0.56 + i * 0.375, 0.3, 0.35, CREAM) for i in range(4)] + [O(0.27, 0.035, s * 0.45, 0.29, 0.42, GOLD, n=16) for s in (-1, 1)] + [C(0.05, 0.05, s * 0.45, 0.29, 0.42, HOT, n=8, e=[90, 0, 0]) for s in (-1, 1)] + [T(0.018, [[s * 0.45 + 0.26 * math.sin(a), 0.29 + 0.26 * math.cos(a), 0.42], [s * 0.45 - 0.26 * math.sin(a), 0.29 - 0.26 * math.cos(a), 0.42]], GOLD, n=1) for s in (-1, 1) for a in (0, 0.785, 1.57, 2.36)]
    q += [C(0.028, 1.35, s * 0.7, 1.0, dz, GOLD, n=6) for s in (-1, 1) for dz in (-0.3, 0.3)] + awning(1.7, 0.9, 2.25, 0.46, cols[1:3], 7, 0.36)
    return q + top
floss = [C(0.36, 0.14, 0, 1.02, 0, "#d8d6e6", top=0.42, n=16), C(0.07, 0.14, 0, 1.1, 0, GOLD, n=8), S(0.17, 0.17, 0.17, -0.55, 1.28, 0.1, "#ffb3d4", n=8), C(0.012, 0.3, -0.55, 1.0, 0.1, CREAM, n=4), S(0.17, 0.17, 0.17, 0.55, 1.28, 0.1, "#a9e2f7", n=8), C(0.012, 0.3, 0.55, 1.0, 0.1, CREAM, n=4), S(0.4, 0.3, 0.3, 0, 2.62, 0.1, "#ffc4de", n=9), S(0.28, 0.24, 0.24, 0.3, 2.6, 0.12, "#ffb3d4", n=8), S(0.28, 0.24, 0.24, -0.3, 2.6, 0.12, "#e6c8ff", n=8)]
corn = [B(0.9, 0.66, 0.5, 0, 1.02, 0, "#fff6da", g="glass"), B(0.86, 0.26, 0.46, 0, 1.03, 0, "#ffe9a8", r=0.06), C(0.13, 0.13, 0, 1.45, 0, "#c9c3d6", top=0.16, n=10), B(0.98, 0.06, 0.58, 0, 1.68, 0, HOT)] + [S(0.05, 0.045, 0.05, -0.36 + (i * 0.17) % 0.72, 1.25 + (i % 3) * 0.02, 0.18 - (i % 4) * 0.1, ("#fff8e4", "#ffeeb0")[i % 2], n=5) for i in range(12)]
lem = [C(0.2, 0.46, -0.35, 1.02, 0, "#fff3a8", n=14, g="glass"), C(0.17, 0.34, -0.35, 1.03, 0, "#ffe66a", n=12), C(0.2, 0.05, -0.35, 1.48, 0, GOLD, n=12), C(0.2, 0.46, 0.2, 1.02, 0, "#ffc9d8", n=14, g="glass"), C(0.17, 0.3, 0.2, 1.03, 0, "#ff9fc0", n=12), C(0.2, 0.05, 0.2, 1.48, 0, GOLD, n=12)] + [S(0.075, 0.06, 0.06, 0.58 + dx, 1.02 + dy, dz, "#ffe04a", n=7) for dx, dy, dz in ((0, 0, 0), (0.1, 0, 0.1), (-0.06, 0, 0.14), (0.03, 0.09, 0.07))] + [S(0.26, 0.2, 0.2, 0, 2.62, 0.2, "#ffe04a", n=10), F("leaf", 0.16, 0.24, 0.03, 0.16, 3.05, 0.2, "leaf", n=3, e=[0, 0, -50])]
for id_, lab, ic, x, z, cols, top in (("floss", "Cotton candy", "s-mx-floss", -9.9, -2.2, (ROSE, HOT, CREAM), floss), ("corn", "Popcorn", "t-popcorn", 5.6, -2.5, ("#e8395f", "#e8395f", CREAM), corn), ("lemon", "Lemonade", "s-sip-lemon", 18.4, -1.9, (GOLD, GOLD, CREAM), lem)):
    put(cart(cols, top), at=(x, z), block=[1.7, 0.95]); tap(id_, lab, ic, x + (0.35 if id_ == "lemon" else 0), z, [1.6, 1.75 if id_ == "lemon" else 2.4, 0.9], f"stand-{id_}", [x, z + 0.95])
# glitter bar
gl = [B(1.5, 0.78, 0.55, 0, 0, 0, LIL, r=0.05), B(1.6, 0.06, 0.66, 0, 0.78, 0, CREAM, r=0.02), O(0.44, 0.05, 0, 1.45, -0.18, GOLD, n=22), C(0.43, 0.03, 0, 1.45, -0.2, "#cfeefc", n=22, e=[90, 0, 0])] + ring(0.5, 1.45, 14, 0.045, ("#fff0c8",), z=-0.12) + [C(0.055, 0.1, -0.6 + i * 0.17, 0.84, 0.12, c, n=8) for i, c in enumerate((HOT, GOLD, SKY))] + [C(0.055, 0.1, 0.28 + i * 0.17, 0.84, 0.12, c, n=8) for i, c in enumerate((MINT, LIL, "#fff0c8"))] + [F("star", 0.5, 0.5, 0.06, 0, 2.2, -0.16, HOT, n=2), F("heart", 0.2, 0.2, 0.03, -0.5, 0.4, 0.28, CREAM, n=3), F("star", 0.24, 0.24, 0.03, 0, 0.4, 0.28, GOLD, n=2), F("heart", 0.2, 0.2, 0.03, 0.5, 0.4, 0.28, CREAM, n=3), H(0.9, 0, 1.45, 0, "#ffd9a0")]
put(gl, at=(-1.1, -2.4), block=[1.6, 0.8]); tap("glitter", "Glitter bar", "fp-glitter", -1.1, -2.4, [1.6, 2.8, 0.7], "glitter", [-1.1, -1.45])
# moon seat for a photo
moon = [B(2.9, 3.0, 0.1, 0, 0, -0.5, "#4a3a86", r=0.05), B(3.06, 0.12, 0.2, 0, 2.98, -0.5, GOLD, r=0.03), B(3.06, 0.14, 1.3, 0, 0, 0.05, "#7a68b8", r=0.04)] + scallops(3.0, 2.98, -0.42, (LIL, CREAM), 9, 0.2) + [S(0.045, 0.045, 0.045, sx * 1.4, 0.3 + i * 0.33, -0.42, "#ffe2a0", n=5, g="glow") for i in range(9) for sx in (-1, 1)]
moon += [O(0.86, 0.2, 0, 1.32, 0, "#ffe39a", n=22, arc=230, e=[0, 0, 155], sc=[1, 1, 0.8]), S(0.13, 0.13, 0.11, -0.78, 1.55, 0, "#ffe39a", n=8), S(0.13, 0.13, 0.11, 0.78, 1.55, 0, "#ffe39a", n=8)] + [T(0.012, [[x, 2.98, -0.3], [x, y + 0.12, -0.3]], CREAM, n=1) for x, y in ((-1.1, 2.1), (1.12, 1.8), (0.6, 2.45), (-0.55, 2.5))] + [F("star", 0.3, 0.3, 0.05, x, y, -0.3, "#ffe9a0", n=2, g="glow") for x, y in ((-1.1, 2.0), (1.12, 1.7), (0.6, 2.35), (-0.55, 2.4))] + [S(0.32, 0.15, 0.2, x, 0.12, 0.35, CREAM, n=9) for x in (-0.95, 0.95)] + [S(0.22, 0.12, 0.18, x, 0.12, 0.42, "#e9defa", n=8) for x in (-0.6, 0.62)]
put(moon, at=(-26.9, -3.0), block=[3.0, 1.6]); tap("moon", "Photo spot", "camera", -26.9, -3.0, [2.6, 2.8, 1.0], "moon", [-26.9, -1.7]); lamps.append({"at": [-26.9, 2.5, -1.9], "r": 3.6})
# map board
mb = [C(0.06, 1.9, s * 0.72, 0, 0, TEAL, n=7) for s in (-1, 1)] + [B(1.7, 1.2, 0.08, 0, 0.75, 0, GOLD, r=0.04), B(1.52, 1.02, 0.05, 0, 0.84, 0.03, "#bfe9f2"), B(1.52, 0.34, 0.02, 0, 0.84, 0.055, "#f6e0b4"), O(0.17, 0.02, -0.48, 1.42, 0.07, HOT, n=14), F("star", 0.17, 0.17, 0.02, -0.02, 1.28, 0.07, GOLD, n=2), F("heart", 0.16, 0.15, 0.02, 0.42, 1.4, 0.07, HOT, n=3), T(0.014, [[-0.6, 0.95, 0.07], [-0.2, 1.05, 0.07], [0.2, 0.93, 0.07], [0.6, 1.06, 0.07]], "#a86a45", n=4)] + scallops(1.8, 2.0, 0.03, (HOT, CREAM), 7, 0.16)
put(mb, at=(-16.6, -2.7), block=[1.6, 0.3]); tap("map", "Map", "map", -16.6, -2.7, [1.6, 2.25, 0.3], "sheet:map", [-16.6, -1.8])
# balloons for everybody
bal = [C(0.3, 0.12, 0, 0, 0, TEAL, n=12), C(0.03, 1.4, 0, 0.1, 0, GOLD, n=6)]
for i in range(11):
    a = i * 2.4; q = 0.13 + 0.05 * i ** 0.8 * 1.4; x, y, z = math.sin(a) * q * 1.3, 2.2 + (i % 4) * 0.27, math.cos(a) * q
    bal += [T(0.006, [[0, 1.35, 0], [x, y, z]], "#c9b6d6", n=1), S(0.17, 0.2, 0.17, x, y, z, CANDY[i % 5], n=9)]
props.append(prop(bal, at=(-8.0, -2.2), block=[0.5, 0.5], id="balloons", anim="sway")); tap("balloon", "Free balloon", "s-balloon", -8.0, -2.2, [0.9, 2.9, 0.8], "balloon", [-8.0, -1.3])
tap("juggler", "Juggler", "fp-juggle", 9.9, -1.7, [0.7, 1.55, 0.6], "juggler", [9.9, -0.8]); wall(9.9, -1.7, 0.6, 0.5)

place = {"kind": "street", "view": {"tall": 8.6, "wide": 5.2, "pitch": 4, "y": 3.35, "portrait": {"tall": 10.6, "wide": 4.9, "pitch": 4, "y": 4.25}}, "sky": {"haze": [26, 80, 0.5], "horizon": -62, "sun": [0.3, 0.3]},
         "id": "funpark", "name": "Amusement park", "icon": "m-ferris", "area": [-30, -6, 30.5, 5], "ground": ground, "props": props, "taps": taps, "lamps": lamps, "arrive": {"start": {"at": [-19.6, 1.6]}}}
# townkit puts "t-" before pictures it does not know; ours have their own name.
townkit.BASIC = townkit.BASIC + tuple({t["icon"] for t in taps})
save(os.path.join(os.path.dirname(__file__), "../src/data/places/funpark.json"), place)
print(sum(len(q.get("parts", [])) for q in props), "parts", len(taps), "taps")
