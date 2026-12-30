"""Writes Starlight House: src/data/places/sorority.json (furniture, taps, lamps) and src/data/sorority/rooms.json (walls, floors, windows of its rooms).
Run: python3 tools/more_sorority.py
Rooms stand side by side: garden, living room, foyer, kitchen; the dressing room is upstairs, further along x. The front of every room is at z = 2.8."""
import json, math, os
from townkit import B, C, D, F, H, K, L, O, S, T, bulbs, move, rnd, sag

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, "..", "src", "data")
WALL = 0.184
ITEMS = {i["id"]: i for f in sorted(os.listdir(DATA)) if f.startswith("items-") and f.endswith(".json") for i in json.load(open(os.path.join(DATA, f)))}

LIL, DEEP, PALE, CREAM, BRASS, BUTTER, BERRY, SAGE, BLUSH, WOOD, WHITE = "#cdbbe8", "#8f74b8", "#efe8f8", "#fbf5e9", "#cfa75a", "#f2d993", "#8e2f4f", "#9fb08c", "#efc9c2", "#b98a5e", "#fdfaf4"
GREEN, GREEN2 = "#7d9a68", "#96b27f"

DEP = 5.6
Z0, Z1 = -2.8, 2.8
WID = {"garden": 9.2, "living": 8.4, "foyer": 6.4, "kitchen": 8.8, "dressing": 8.6}
HIGH = {"living": 3.5, "foyer": 5.0, "kitchen": 3.5, "dressing": 3.4}
X = {"foyer": 0}
X["living"] = -(WID["foyer"] / 2 + WALL + WID["living"] / 2)
X["garden"] = X["living"] - (WID["living"] / 2 + WALL + WID["garden"] / 2)
X["kitchen"] = WID["foyer"] / 2 + WALL + WID["kitchen"] / 2
X["dressing"] = 26.0

props, taps, lamps, rooms = [], [], [], []


def surf(id, a=None, b=None, col=0):
    s = {"id": id, "col": col}
    if a:
        s["own"] = {"a": a, "b": b}
    return s


def shell(id, sees, wall, floor, window, curtain, arch, win=None, door=None, gaps=(), inner=()):
    r = {"id": id, "w": WID[id], "d": DEP, "h": HIGH[id], "window": dict(zip("xywh", win)) if win else {"x": 0, "y": 0, "w": 0, "h": 0}, "door": dict(zip("xwh", door)) if door else {"x": 0, "w": 0, "h": 0},
         "spawn": [0, 0], "at": [X[id], 0], "sees": sees, "boxes": [], "arch": arch}
    if gaps:
        r["gaps"] = [{"side": s, "z0": a, "z1": b, "h": c} for s, a, b, c in gaps]
    if inner:
        r["inner"] = [{"x": x, "w": w, "h": h, "to": to, **({"stairs": st} if st else {})} for x, w, h, to, st in inner]
    r["start"] = {"wall": wall, "floor": floor, "window": window, "curtain": curtain, "door": surf("arched", WHITE, BRASS), "mood": {"id": "clear", "col": 0}, "items": []}
    rooms.append(r)


class Room:
    """Everything is placed from the middle of its own room."""
    def __init__(self, id):
        self.id, self.x = id, X[id]

    def put(self, use, x, z, ry=0, col=0, y=None, **k):
        q = {"use": use, "at": [self.x + x, z] if y is None else [self.x + x, y, z], "ry": ry, "col": col, **k}
        if y is not None and ITEMS[use]["place"] != "floor" or ITEMS[use]["place"] == "rug":
            q["block"] = False
            q["shadow"] = False
        if q.get("ry") == 0:
            del q["ry"]
        props.append(q)
        return self

    def back(self, use, x, col=0, off=0, **k):
        return self.put(use, x, Z0 + ITEMS[use]["size"][2] / 2 + off, 0, col, **k)

    def side(self, use, s, z, col=0, **k):
        w = WID[self.id] / 2
        return self.put(use, s * (w - ITEMS[use]["size"][2] / 2), z, -90 * s, col, **k)

    def wall(self, use, x, y, col=0, **k):
        return self.put(use, x, Z0, 0, col, y, **k)

    def swall(self, use, s, z, y, col=0, **k):
        return self.put(use, s * WID[self.id] / 2, z, -90 * s, col, y, **k)

    def hang(self, use, x, z, col=0, y=None, **k):
        return self.put(use, x, z, 0, col, HIGH[self.id] if y is None else y, **k)

    def on(self, use, x, y, z, col=0, ry=0, **k):
        return self.put(use, x, z, ry, col, y, **k)

    def made(self, parts, x=0, z=0, block=False, ry=0, y=0, shadow=False, **k):
        q = {"parts": rnd(parts), "at": [self.x + x, y, z] if y else [self.x + x, z], "block": block, **k}
        if not shadow:
            q["shadow"] = False
        if ry:
            q["ry"] = ry
        props.append(q)
        return self

    def flat(self, parts, x, z):
        """Something flat on the floor. Built a metre up and let down again, so the painted fade towards the floor leaves it bright."""
        return self.made([{**p, "p": [p["p"][0], p["p"][1] + 1, p["p"][2]]} for p in parts], x, z, y=-1)

    def solid(self, x, z, w, d, ry=0):
        """Ground nobody walks on, where only drawn things stand."""
        props.append({"parts": [B(0.01, 0.01, 0.01, 0, -0.1, 0, WHITE)], "at": [self.x + x, z], "block": [w, d], "shadow": False, **({"ry": ry} if ry else {})})
        return self

    def tap(self, id, label, x, y, z, box, act, icon=None, stand=None, **k):
        t = {"id": id, "label": label, "at": [self.x + x, y, z], "box": list(box), "act": act, **k}
        if icon:
            t["icon"] = icon
        if stand:
            t["stand"] = [self.x + stand[0], stand[1]]
        taps.append(t)
        return self

    def sit(self, id, x, y, z, ry, stand, box=(0.6, 0.9, 0.6), pose=None):
        return self.tap(id, "Sit down", x, 0, z, box, "sit", stand=stand, seat={"p": [self.x + x, y, z], "ry": ry, **({"pose": pose} if pose else {})})

    def lamp(self, x, y, z, r=3.2, col="#ffd9a0", always=False):
        lamps.append({"at": [self.x + x, y, z], "r": r, "col": col, **({"always": True} if always else {})})
        return self


def signs(k, y, z, col="#e6ab3c", gap=1.35, t=0.05, x=0, f="gloss"):
    """The three signs of the house: star, heart, moon."""
    return [F(s, k, k, t, x + (i - 1) * k * gap, y, z, col, n=4, f=f) for i, s in enumerate(("star", "heart", "moon"))]


def pot(x, z, h, col=CREAM, leaf=GREEN, n=1):
    """A clipped round tree in a fluted pot."""
    p = [C(0.2, 0.34, x, 0, z, col, 0.16, n=16, f="fluted"), O(0.2, 0.018, x, 0.335, z, BRASS, n=18, e=[90, 0, 0], f="metal"), C(0.02, h - 0.55, x, 0.3, z, "#8a6a4c", n=6)]
    for i in range(n):
        r = 0.25 - i * 0.05
        p.append(S(r, r, r, x, h - 0.5 + i * 0.36, z, leaf if i % 2 == 0 else GREEN2, n=12, g="sway"))
    return p


def roses(x, y, z, n, w, col, seed=0, r=0.05):
    """Little round blooms scattered over something green."""
    out = []
    for i in range(n):
        a = i * 2.4 + seed
        out.append(S(r, r * 0.85, r, x + math.sin(a * 1.7) * w[0] / 2, y + (math.sin(a * 2.9) * 0.5 + 0.5) * w[1], z + w[2] / 2 * (0.6 + 0.4 * math.cos(a)), col[i % len(col)], n=6))
    return out


# ---------- The foyer: a curved staircase, a gallery, a crystal chandelier ----------
GAP = (1.1, 2.62, 2.5)
STAIR = {"cx": 0.15, "cz": -0.15, "r": 2.05, "w": 1.12, "from": 118, "to": 0, "h": 2.82, "n": 17}


def step_at(t):
    """Middle of the stairs: t 0 at the foot, 1 at the top. Angle 0 points to the back wall, 90 to the right."""
    a = math.radians(STAIR["from"] + (STAIR["to"] - STAIR["from"]) * t)
    return a, STAIR["cx"] + STAIR["r"] * math.sin(a), STAIR["cz"] - STAIR["r"] * math.cos(a)


def staircase():
    p = []
    n, h, w, r = STAIR["n"], STAIR["h"], STAIR["w"], STAIR["r"]
    up = h / n
    turn = math.radians(STAIR["from"] - STAIR["to"]) / n
    cx, cz = STAIR["cx"], STAIR["cz"]
    for i in range(n):
        a, x, z = step_at((i + 0.5) / n)
        deg = -math.degrees(a)
        y = up * (i + 1)
        long = (r + w / 2) * turn
        # Each step is a slab across; the body below it closes the underside.
        body = min(y - 0.04, 0.34)
        p.append(B(long * 1.02, body, w, x, y - 0.04 - body, z, WHITE, e=[0, deg, 0]))
        p.append(B(long * 1.1, 0.04, w + 0.05, x, y - 0.04, z, "#c39a6c", e=[0, deg, 0], f="woodx"))
        p.append(B(long * 1.12, 0.014, w * 0.56, x, y - 0.004, z, LIL, e=[0, deg, 0], f="velvet"))
        p.append(B(0.012, up, w * 0.56, x, y - up, z, LIL, e=[0, deg, 0], f="velvet"))
    # A solid curved wall under the outer and inner edge down to the floor.
    for k, col in ((r + w / 2, WHITE), (r - w / 2, WHITE)):
        for i in range(n):
            a, _, _ = step_at((i + 0.5) / n)
            y = up * (i + 1) - 0.05
            p.append(B(k * turn * 1.03, y, 0.05, cx + k * math.sin(a), 0, cz - k * math.cos(a), col, e=[0, -math.degrees(a), 0]))
    # Balusters and the handrail, on both sides.
    for k in (r - w / 2 + 0.04, r + w / 2 - 0.04):
        pts = []
        for i in range(n):
            a, _, _ = step_at((i + 0.5) / n)
            y = up * (i + 1)
            x, z = cx + k * math.sin(a), cz - k * math.cos(a)
            p.append(C(0.014, 0.84, x, y, z, BRASS, n=6, f="metal"))
            if i % 2 == 0:
                p.append(S(0.03, 0.045, 0.03, x, y + 0.38, z, BRASS, n=7, f="metal"))
            pts.append([x, y + 0.86, z])
        a, _, _ = step_at(-0.012)
        foot = [cx + k * math.sin(a), 0.9, cz - k * math.cos(a)]
        p.append(T(0.034, [foot] + pts, "#9c6f45", n=2, f="woody"))
        p.append(C(0.06, 0.98, foot[0], 0, foot[2], WHITE, 0.05, n=12))
        p.append(S(0.085, 0.085, 0.085, foot[0], 0.97, foot[2], BRASS, n=12, f="metal"))
    return p


def foyer():
    q = Room("foyer")
    w = WID["foyer"] / 2
    shell("foyer", "campus", surf("posy", "#f8f3fa", "#a98fcb"), surf("marblecheck", "#faf5ec", "#bba5da"), surf("arches", WHITE, "#e9dcc6"), surf("none"),
          {"trim": WHITE, "crown": 0.26}, win=(-1.75, 3.98, 1.5, 1.25), door=(-1.75, 1.1, 2.3), gaps=[("left", *GAP), ("right", *GAP)])
    top = STAIR["h"]
    # White panels below the flowers.
    wain = []
    for a, b in ((-w, -1.75 - 0.72), (-1.75 + 0.72, w)):
        wain += [B(b - a, 0.98, 0.03, (a + b) / 2, 0, Z0 + 0.015, WHITE), B(b - a, 0.05, 0.07, (a + b) / 2, 0.96, Z0 + 0.035, WHITE)]
    for s in (-1, 1):
        a, b = Z0, GAP[0] - 0.1
        wain += [B(0.03, 0.98, b - a, s * (w - 0.015), 0, (a + b) / 2, WHITE), B(0.07, 0.05, b - a, s * (w - 0.035), 0.96, (a + b) / 2, WHITE)]
        n = 4
        for i in range(n):
            u = (b - a) / n
            z = a + u * (i + 0.5)
            for dy, hh in ((0.2, 0.025), (0.82, 0.025)):
                wain.append(B(0.012, hh, u - 0.2, s * (w - 0.036), dy, z, "#e6dceb"))
            for dz in (-1, 1):
                wain.append(B(0.012, 0.645, 0.025, s * (w - 0.036), 0.2, z + dz * (u / 2 - 0.1), "#e6dceb"))
    q.made(wain)
    q.made(staircase(), id="stairs")
    # The gallery, with its rail and a door to upstairs.
    gx0, gx1, gz = -w, STAIR["cx"], Z0 + 1.24
    g = [B(gx1 - gx0, 0.26, 1.24, (gx0 + gx1) / 2, top - 0.3, Z0 + 0.62, WHITE), B(gx1 - gx0 + 0.02, 0.04, 1.26, (gx0 + gx1) / 2, top - 0.04, Z0 + 0.63, "#c39a6c", f="woodx"), B(gx1 - gx0, 0.07, 0.05, (gx0 + gx1) / 2, top - 0.13, gz + 0.02, BRASS, f="metal")]
    n = 17
    for i in range(n):
        x = gx0 + 0.1 + i * (gx1 - gx0 - 0.18) / (n - 1)
        g.append(C(0.014, 0.84, x, top, gz - 0.05, BRASS, n=6, f="metal"))
        if i % 2 == 0:
            g.append(S(0.03, 0.045, 0.03, x, top + 0.38, gz - 0.05, BRASS, n=7, f="metal"))
    g.append(B(gx1 - gx0, 0.06, 0.08, (gx0 + gx1) / 2, top + 0.84, gz - 0.05, "#9c6f45", r=0.02, f="woodx"))
    g += signs(0.3, top - 0.31, gz + 0.045, gap=1.5, t=0.05, x=-1.72)
    # Columns that carry it.
    for x in (gx0 + 0.13, -0.55):
        g += [C(0.085, top - 0.3, x, 0, gz - 0.12, WHITE, 0.075, n=16), C(0.13, 0.1, x, 0, gz - 0.12, WHITE, n=16), C(0.12, 0.08, x, top - 0.4, gz - 0.12, WHITE, n=16), O(0.085, 0.012, x, top - 0.46, gz - 0.12, BRASS, n=16, e=[90, 0, 0], f="metal")]
    q.made(g)
    # Boxes above the lower ceilings of the rooms next door.
    for s in (-1, 1):
        q.made([B(0.17, HIGH["foyer"] - HIGH["living"] - 0.02, DEP + 0.16, s * (w + 0.105), HIGH["living"] + 0.02, -0.08, WHITE)])
    # The brass star, heart and moon in the floor, under a big round table.
    q.put("pp-glass-chandelier", 0.15, 0.35, 0, ["#e9def7", "#f6e2a8", "#f3cfe0", BRASS], HIGH["foyer"] - 0.55, sc=1.7)
    q.made([C(0.018, 0.6, 0.15, HIGH["foyer"] - 0.58, 0.35, BRASS, n=8, f="metal")])
    q.made([C(0.5, 0.045, 0, 0.74, 0, WHITE, n=28, f="marble"), O(0.5, 0.014, 0, 0.745, 0, BRASS, n=30, e=[90, 0, 0], f="metal"), L([[0.0, 0], [0.26, 0], [0.24, 0.05], [0.08, 0.16], [0.055, 0.42], [0.1, 0.68], [0.18, 0.74]], LIL, 20, f="fluted")], 0.1, 0.0, block=[0.8, 0.8], shadow=True, id="round")
    q.on("cc-peony-vase", 0.1, 0.785, 0, [BUTTER, "#e9b6cf", LIL, WHITE], sc=1.55)
    q.on("cc-style-books", -0.17, 0.785, 0.2, [LIL, BRASS, BERRY, CREAM], ry=20)
    # Under the gallery: a console, a mirror, coats.
    q.back("paris-console", 0.05, ["#f6f1ee", BRASS, "#4a4038", "#fbf8f3"], off=0.03)
    q.wall("cc-lace-mirror", 0.05, 1.62, [BRASS, BRASS, BRASS, WHITE], sc=0.95)
    q.on("cc-pleat-table-lamp", 0.42, 0.88, Z0 + 0.24, [PALE, LIL, BRASS, LIL])
    q.on("paris-flowers", -0.3, 0.88, Z0 + 0.24, [LIL, "#7d9a68", BUTTER, WHITE], sc=0.8)
    q.back("th-coat-stand", -2.8, [WOOD, LIL, BUTTER, BERRY])
    # Portraits up the left wall, a bench, a tree.
    q.swall("paris-gallery", -1, -0.75, 2.05, [LIL, BRASS, "#7d9a68", "#f0e4d2"], sc=1.15)
    q.side("quiet-bench", -1, -0.75, [LIL, WOOD, BUTTER, CREAM])
    q.made(pot(0, 0, 1.75, n=2), w - 0.32, 0.72, block=[0.4, 0.4], shadow=True)
    q.made(pot(0, 0, 1.75, n=2), -w + 0.32, 0.55, block=[0.4, 0.4], shadow=True)
    q.wall("paris-sconce", -2.72, 1.9, [CREAM, BRASS, "#f4e3d3"]).wall("paris-sconce", -0.82, 1.9, [CREAM, BRASS, "#f4e3d3"])
    q.swall("paris-sconce", 1, -1.6, 3.7, [CREAM, BRASS, "#f4e3d3"]).swall("paris-sconce", 1, 0.3, 3.7, [CREAM, BRASS, "#f4e3d3"])
    # A soft mat inside the door.
    q.put("spa-rug", -1.75, -1.95, 0, [LIL, CREAM, BRASS, LIL], sc=1.05)
    # The stairs themselves are only walked by code: closed around, except the foot.
    for i in range(9):
        a, x, z = step_at((i + 0.6) / 9)
        q.solid(x, z, 0.62, 1.02, -math.degrees(a))
    q.lamp(0.15, 3.4, 0.6, 4.6, "#ffe0b0", True).lamp(-1.75, 1.9, -2.0, 2.6)
    q.tap("stairs", "Go upstairs", STAIR["cx"] + STAIR["r"] * math.sin(math.radians(118)), 0, STAIR["cz"] - STAIR["r"] * math.cos(math.radians(118)), (1.2, 1.3, 0.8), "up", "so-up", stand=(1.85, 1.35), face=0)
    q.tap("door", "Go outside", -1.75, 0, Z0, (1.1, 2.3, 0.2), "go:campus.sorority", "go-out", stand=(-1.75, -2.05))
    q.tap("rail", "The banister", 1.45, 1.6, -1.15, (1.2, 1.1, 0.9), "rail", stand=(1.85, 1.35))
    q.tap("secret", "Secret sister", 0.05, 0, 0.1, (0.8, 1.1, 0.7), "secret", "so-secret", stand=(-0.3, 0.95))
    q.tap("photo", "Photo", -w + 0.1, 1.45, -0.75, (0.3, 1.2, 1.2), "photo", "camera", stand=(-w + 0.95, -0.35))
    q.tap("bench", "Sit down", -w + 0.25, 0, -0.75, (0.5, 0.8, 1.4), "sit", stand=(-w + 0.95, -0.75), seat={"p": [q.x - w + 0.28, 0.5, -0.75], "ry": 90})


# ---------- The living room ----------
def living():
    q = Room("living")
    w = WID["living"] / 2
    shell("living", "garden", surf("boiserie", "#e7dcf3", "#b7a2d3"), surf("oakbone", col=1), surf("arches", WHITE, "#e9dcc6"), surf("sheer", "#fdf8f0", BRASS), {"trim": WHITE, "panel": 1, "crown": 0.24, "windows": [{"side": "back", "x": 0.2, "y": 1.78, "w": 1.25, "h": 2.5}]},
          win=(-1.9, 1.78, 1.25, 2.5), gaps=[("left", *GAP), ("right", *GAP)])
    # One thick soft rug with a scalloped edge.
    q.flat(scallops(3.7, 2.3), -0.75, 0.12)
    q.put("quiet-curved-sofa", -0.75, -0.95, 0, ["#c9b5e6", WOOD, BUTTER, CREAM], sc=1.12, id="sofa")
    q.put("quiet-coffee", -0.75, 0.38, 0, ["#f6f1ea", BRASS, "#e9dfd0", "#f5efe5"], sc=0.82, id="low")
    q.on("cc-style-books", -1.02, 0.28, 0.3, [LIL, BRASS, BERRY, CREAM])
    q.on("cc-peony-vase", -0.55, 0.28, 0.42, ["#e9b6cf", BUTTER, WHITE, SAGE])
    q.put("cc-skirt-chair", -2.95, 0.02, 62, [BUTTER, WOOD, CREAM, LIL])
    q.put("th-velvet-footstool", 0.75, 0.62, -20, [BERRY, WOOD, BRASS, BRASS])
    # The piano in the corner by the window.
    q.put("grand-piano", -3.3, -1.75, 24, ["#fbf6ee", WHITE, BRASS, WHITE], id="piano")
    q.made([C(0.2, 0.06, 0, 0.42, 0, LIL, n=16, f="velvet"), C(0.03, 0.4, 0, 0.02, 0, BRASS, n=8, f="metal"), C(0.16, 0.03, 0, 0, 0, BRASS, n=14, f="metal")], -3.02, -0.72, shadow=True, block=[0.3, 0.3])
    # The fire, with armchairs and a mirror over it.
    q.back("paris-fireplace", 2.35, ["#f8f4f0", BRASS, "#d8c8ea", "#fbf8f3"], sc=1.12, id="fire")
    q.wall("paris-mirror", 2.35, 2.2, ["#f8f4f0", BRASS, BRASS, "#fbf8f3"], sc=0.98)
    q.on("quiet-branches", 1.75, 1.24, Z0 + 0.24, [CREAM, LIL, SAGE, WHITE], sc=0.62)
    q.on("cc-candlesticks", 2.95, 1.24, Z0 + 0.24, [LIL, BRASS, BUTTER, CREAM])
    q.put("paris-bergere", 1.55, -1.15, 48, ["#e4ab9f", WOOD, CREAM, BRASS]).put("paris-bergere", 3.25, -0.95, -52, [SAGE, WOOD, CREAM, BRASS])
    q.put("quiet-side", 2.5, -0.62, 0, [CREAM, BRASS, "#e9dfd0", WHITE], sc=0.8)
    q.on("th-tea-tray", 2.5, 0.42, -0.62, [LIL, WHITE, BRASS, BUTTER], sc=0.85)
    q.side("pp-arch-cabinet", 1, 0.0, [WHITE, CREAM, BRASS, LIL], sc=1.0)
    q.tap("movie", "Movie night", -0.75, 0, 0.38, (1.3, 0.55, 0.9), "movie", "t-popcorn", stand=(-0.6, 1.2))
    q.tap("gerald", "The piano", -3.3, 0, -1.75, (1.5, 1.3, 1.1), "gerald", stand=(-2.35, -0.35))
    q.hang("closet-chandelier", -0.75, -0.2, [CREAM, PALE, BRASS, LIL], sc=1.15)
    q.swall("th-gallery-wall", -1, -0.55, 1.95, [BRASS, BERRY, LIL, SAGE])
    q.made(pot(0, 0, 1.55), 1.12, Z0 + 0.36, block=[0.4, 0.4], shadow=True)
    q.lamp(-0.75, 2.5, 0.2, 4.0, "#ffdcae", True).lamp(2.35, 0.7, -2.0, 2.8, "#ffb070", True)
    q.sit("sofa-a", -1.45, 0.53, -0.92, 20, (-1.45, 0.02)).sit("sofa-b", -0.65, 0.53, -1.05, 0, (-1.3, 0.02)).sit("sofa-c", 0.0, 0.53, -0.92, -20, (0.1, 0.02))
    q.sit("chair-a", 1.55, 0.48, -1.15, 48, (1.75, -0.35))


# ---------- The kitchen and the long table ----------
CAB = ["#cbb8e4", "#fbf8f3", BRASS, "#c79a6b"]


def kitchen():
    q = Room("kitchen")
    w = WID["kitchen"] / 2
    shell("kitchen", "garden", surf("tiledado", "#fbf6ea", "#f6ecd6"), surf("bleachoak", col=0), surf("arches", WHITE, "#e9dcc6"), surf("cafe", BUTTER, WHITE), {"trim": WHITE, "crown": 0.2, "windows": [{"side": "back", "x": 3.0, "y": 1.78, "w": 2.0, "h": 2.2}]},
          win=(-0.62, 1.86, 1.35, 1.25), gaps=[("left", *GAP)])
    x = -w + 0.02
    for item in ("kit-panel-fridge", "kit-drawers", "kit-range", "kit-drawers", "kit-sink", "kit-dishwasher", "kit-base"):
        s = ITEMS[item]["size"]
        q.back(item, x + s[0] / 2, CAB)
        x += s[0]
    q.wall("kit-hood", -w + 0.02 + 0.9 + 0.6 + 0.45, 2.3, CAB)
    # Two shelves with bowls, cups and a plant.
    sh = [B(1.1, 0.045, 0.24, 0, y, 0.12, WOOD, f="woodx") for y in (1.62, 2.02)] + [B(0.03, 0.12, 0.18, k * 0.45, y - 0.12, 0.09, BRASS) for k in (-1, 1) for y in (1.62, 2.02)]
    for i in range(5):
        sh.append(C(0.04, 0.08, -0.42 + i * 0.11, 1.665, 0.12, (LIL, BUTTER, WHITE, "#e4ab9f", LIL)[i], 0.032, n=9))
    for i in range(4):
        sh.append(C(0.1, 0.022, 0.32, 1.665 + i * 0.026, 0.12, (WHITE, LIL)[i % 2], 0.07, n=12))
    sh += [C(0.075, 0.18, -0.4, 2.065, 0.12, "#dfe9ee", n=11), C(0.078, 0.03, -0.4, 2.245, 0.12, WOOD, n=11), C(0.06, 0.13, -0.22, 2.065, 0.12, "#dfe9ee", n=11), C(0.063, 0.03, -0.22, 2.195, 0.12, WOOD, n=11), C(0.12, 0.1, 0.02, 2.065, 0.12, BUTTER, 0.07, n=12), C(0.075, 0.12, 0.38, 2.065, 0.12, LIL, 0.06, n=11)]
    sh += [S(0.075, 0.09, 0.07, 0.38 + math.cos(i * 1.3) * 0.08, 2.16 + 0.05 * (i % 3), 0.12 + math.sin(i * 1.3) * 0.05, GREEN if i % 2 else GREEN2, n=7, g="sway") for i in range(6)]
    q.made(sh, 0.98, Z0)
    q.on("cook-espresso", 0.98 - 0.02, 0.92, Z0 + 0.3, [LIL, CREAM, BRASS, WOOD])
    q.on("cook-kettle", -2.42, 0.97, Z0 + 0.22, [BUTTER, CREAM, BRASS, WOOD])
    q.on("cook-crock", -1.55, 0.92, Z0 + 0.28, 0)
    # The island: two lengths, with four stools and three pendants.
    for i in (-1, 1):
        q.put("kit-island", -1.75 + i * 0.86, -0.72, 0, ["#b49bd6", "#fbf8f3", BRASS, "#c79a6b"], sc=0.96)
    for i in range(4):
        q.put("cook-stool-cane", -2.98 + i * 0.82, 0.05, 180, ["#c79a6b", BUTTER, BRASS, "#ecd4a6"], block=[0.36, 0.4])
    for i in range(3):
        q.hang("cook-ribbed", -2.75 + i * 1.0, -0.72, [LIL if i % 2 else BUTTER, "#fff4dc", BRASS, BRASS])
    q.on("cook-cake", -2.55, 0.885, -0.8, [LIL, WHITE, BRASS, BERRY]).on("cook-lemons", -0.62, 0.885, -0.78, 0).on("cc-peony-vase", -1.98, 0.885, -0.85, [BUTTER, "#e9b6cf", LIL, WHITE])
    # The long table by the big window.
    q.put("pp-cabana-rug-large", 2.75, -0.75, 0, [LIL, CREAM, BUTTER, SAGE], sc=0.98)
    q.put("dune-long-table", 2.75, -0.8, 0, ["#d5b48c", "#c39a6c", "#e6cfae", CREAM], id="table")
    for i in range(3):
        q.put("paris-chair", 1.95 + i * 0.8, -1.55, 0, [LIL if i % 2 == 0 else BUTTER, WOOD, "#ecd4a6", BRASS], block=[0.42, 0.45])
        q.put("paris-chair", 1.95 + i * 0.8, -0.02, 180, [BUTTER if i % 2 == 0 else LIL, WOOD, "#ecd4a6", BRASS], block=[0.42, 0.45])
    q.on("cook-candlesticks", 2.35, 0.76, -0.8, [BRASS, CREAM, BRASS, LIL]).on("paris-flowers", 2.75, 0.76, -0.8, ["#e9b6cf", "#7d9a68", LIL, WHITE]).on("cc-candlesticks", 3.15, 0.76, -0.8, [LIL, BRASS, BUTTER, CREAM])
    q.hang("pp-glass-chandelier", 2.75, -0.8, ["#f3e9c8", "#e9def7", "#f3cfe0", BRASS], sc=1.15)
    q.side("cook-sideboard", 1, 0.55, [WHITE, CREAM, BRASS, WOOD])
    q.swall("paris-art", 1, 0.45, 1.85, ["#e9b6cf", BRASS, "#7d9a68", CREAM], sc=0.85)
    q.on("cc-pleat-table-lamp", w - 0.24, 0.8, 1.05, [PALE, LIL, BRASS, LIL]).on("cook-stand", w - 0.24, 0.8, 0.2, [CREAM, WHITE, BRASS, BERRY])
    q.made(pot(0, 0, 1.7, n=2), w - 0.36, Z0 + 0.4, block=[0.4, 0.4], shadow=True)
    q.lamp(-1.75, 2.3, -0.4, 3.6, "#ffdcae", True).lamp(2.75, 2.2, -0.6, 3.4, "#ffdcae", True)
    q.tap("table", "Sit down", 1.95, 0, -0.02, (0.6, 1.0, 0.6), "sit", stand=(1.55, 0.75), seat={"p": [q.x + 1.95, 0.49, -0.07], "ry": 180})


# ---------- Upstairs: the dressing room ----------
def station(x, k):
    """One place at the long mirror: an arched glass with bulbs around it."""
    p = [{"s": "arch", "d": [0.88, 1.42, 0.05], "p": [x, 0.96, Z0 + 0.05], "c": BRASS, "n": 20, "f": "metal"}, {"s": "arch", "d": [0.78, 1.34, 0.05], "p": [x, 0.99, Z0 + 0.065], "c": "#d3dcec", "n": 20}]
    for i in range(4):
        for s in (-1, 1):
            p.append(S(0.05, 0.05, 0.05, x + s * 0.415, 1.02 + i * 0.27, Z0 + 0.1, "#ffe9a8", n=7, g="glow"))
    for i in range(5):
        a = math.pi * (i + 0.5) / 5
        p.append(S(0.05, 0.05, 0.05, x + 0.415 * math.cos(a), 1.93 + 0.43 * math.sin(a), Z0 + 0.1, "#ffe9a8", n=7, g="glow"))
    return p


def scallops(w, d, c="#fbf4e6", e="#f0e3cf"):
    """A soft rug with half circles all around it."""
    nx, nz = round(w / 0.3), round(d / 0.3)
    p = [B(w, 0.03, d, 0, 0.002, 0, c, r=0.012, f="plush"), B(w - 0.3, 0.006, d - 0.3, 0, 0.032, 0, e, r=0, f="plush"), B(w - 0.36, 0.008, d - 0.36, 0, 0.032, 0, c, r=0, f="plush")]
    for i in range(nx):
        p += [C(w / nx / 2, 0.028, -w / 2 + (i + 0.5) * w / nx, 0.001, s * d / 2, c, n=12, f="plush") for s in (-1, 1)]
    for i in range(nz):
        p += [C(d / nz / 2, 0.028, s * w / 2, 0.001, -d / 2 + (i + 0.5) * d / nz, c, n=12, f="plush") for s in (-1, 1)]
    return p


def dressing():
    q = Room("dressing")
    w = WID["dressing"] / 2
    shell("dressing", "campus", surf("shirtstripe", "#fcf6ea", "#dfd0f0"), surf("oakbone", col=1), surf("arches", WHITE, "#e9dcc6"), surf("sheer", "#fdf8f0", BRASS), {"trim": WHITE, "crown": 0.22, "windows": [{"side": "right", "x": -1.35, "y": 1.75, "w": 1.35, "h": 2.2}]}, win=(2.62, 2.3, 0.44, 1.2),
          inner=[(-w + 0.75, 1.05, 2.2, "foyer", "down"), (3.55, 0.95, 2.15, "mine", None)])
    # The wall of mirrors: four places at one long counter.
    m = -1.0
    p = []
    for i in range(4):
        p += station(m - 1.38 + i * 0.92, i)
    p += [B(3.8, 0.07, 0.5, m, 0.74, Z0 + 0.26, WHITE, r=0.015, f="marble"), B(3.8, 0.02, 0.012, m, 0.76, Z0 + 0.515, BRASS, f="metal"), B(3.8, 0.13, 0.42, m, 0.61, Z0 + 0.23, "#c7b3e2", r=0.01)]
    for i in range(5):
        p.append(B(0.07, 0.62, 0.42, m - 1.84 + i * 0.92, 0, Z0 + 0.23, "#c7b3e2", r=0.01))
    for i in range(4):
        x = m - 1.38 + i * 0.92
        p += [B(0.8, 0.09, 0.012, x, 0.63, Z0 + 0.415, "#d6c6ec"), S(0.018, 0.018, 0.018, x, 0.655, Z0 + 0.46, BRASS, n=8, f="metal")]
        # Pots, brushes, a little plant: what is there is different at each place.
        c = (BUTTER, "#e9b6cf", SAGE, BERRY)[i]
        p += [C(0.045, 0.08, x - 0.3, 0.81, Z0 + 0.2, c, n=12, f="gloss"), C(0.032, 0.05, x - 0.2, 0.81, Z0 + 0.3, WHITE, n=12, f="gloss"), C(0.034, 0.014, x - 0.2, 0.86, Z0 + 0.3, BRASS, n=12, f="metal"), C(0.03, 0.1, x + 0.3, 0.81, Z0 + 0.2, LIL, n=10, f="gloss")]
        for j, cc in enumerate((WOOD, BERRY, BRASS)):
            p.append(C(0.006, 0.2, x + 0.285 + j * 0.016, 0.84, Z0 + 0.195 + (j % 2) * 0.02, cc, n=5, e=[0, 0, (1 - j) * 9]))
    q.made(p, block=False)
    q.solid(m, Z0 + 0.26, 3.8, 0.5)
    for i in range(4):
        q.put("cc-ribbon-stool", m - 1.38 + i * 0.92, Z0 + 0.86, 0, [(LIL, BUTTER, "#e4ab9f", LIL)[i], WOOD, CREAM, BRASS], sc=0.92, block=[0.34, 0.34])
    # Rails, shoes and hats along the right; an island with a velvet seat in the middle.
    own = [WHITE, "#eee2f8", BRASS, LIL]
    q.back("closet-shoe-wall", 1.62, own).side("closet-dresses", 1, 0.35, own)
    q.put("closet-island", 0.75, -0.05, 0, [WHITE, "#fbf8f3", BRASS, LIL], sc=0.94)
    q.on("closet-jewel-tree", 0.35, 0.905, -0.05, own).on("cc-perfume-tray", 1.05, 0.905, 0.0, [LIL, BRASS, BUTTER, CREAM]).on("closet-bag-stand", 0.75, 0.905, -0.1, [BERRY, CREAM, BRASS, BUTTER])
    # A round rug with petals around it.
    n = 18
    q.flat([C(1.42, 0.02, 0, 0.002, 0, "#d9caee", n=44, f="plush")] + [C(0.27, 0.02, 1.4 * math.cos(i * 2 * math.pi / n), 0.001, 1.4 * math.sin(i * 2 * math.pi / n), "#d9caee", n=14, f="plush") for i in range(n)]
           + [C(1.3, 0.008, 0, 0.021, 0, "#fbf4e8", n=44, f="plush"), C(0.72, 0.006, 0, 0.028, 0, "#ece1f7", n=36, f="plush")], -0.75, 0.55)
    # The nail bar.
    bar = [B(1.5, 0.86, 0.42, 0, 0, 0, "#f2dfa6", r=0.02, f="fluted"), B(1.62, 0.05, 0.56, 0, 0.86, 0.02, WHITE, r=0.015, f="marble"), B(1.62, 0.014, 0.012, 0, 0.875, 0.305, BRASS, f="metal")]
    shades = ["#c9a5dd", "#e9b6cf", "#8e2f4f", "#f2c14e", "#9fb08c", "#f4efe4", "#7a5fb0", "#e58f7b", "#5f8fae"]
    for r in range(3):
        bar += [B(1.3, 0.02, 0.1, 0, 1.3 + r * 0.24, -0.3, BRASS, f="metal")]
        for i in range(9):
            c = shades[(i + r * 4) % 9]
            bar += [C(0.028, 0.06, -0.56 + i * 0.14, 1.32 + r * 0.24, -0.3, c, n=7, f="gloss"), C(0.013, 0.05, -0.56 + i * 0.14, 1.38 + r * 0.24, -0.3, "#3a3436", n=4)]
    for x in (-0.66, 0.66):
        bar.append(B(0.02, 1.2, 0.02, x, 0.86, -0.3, BRASS, f="metal"))
    bar += [B(0.34, 0.05, 0.16, 0, 0.91, 0.12, LIL, r=0.02, f="velvet"), C(0.05, 0.05, 0.5, 0.91, 0.08, "#e9b6cf", n=12, f="gloss"), C(0.05, 0.05, -0.52, 0.91, 0.06, WHITE, n=12, f="gloss")]
    q.made(bar, -w + 0.34, 0.95, ry=90, block=[1.5, 0.6], shadow=True)
    q.put("cook-stool-saddle", -w + 0.98, 0.68, 90, [WOOD, LIL, BRASS, LIL]).put("cook-stool-saddle", -w + 0.98, 1.3, 90, [WOOD, BUTTER, BRASS, BUTTER])
    q.hang("closet-chandelier", 0.75, -0.05, [CREAM, PALE, BRASS, LIL], sc=1.2)
    q.swall("closet-hat-pegs", -1, -0.95, 1.9, [BRASS, BUTTER, LIL, CREAM])
    q.lamp(m, 1.9, -1.9, 3.8, "#ffe6bd", True).lamp(0.75, 2.4, 0.2, 3.6, "#ffdcae", True)
    q.tap("mine", "My room", 3.55, 0, Z0 + 0.05, (1.05, 2.15, 0.2), "go:starlight", "key", stand=(3.55, Z0 + 0.7))
    q.tap("down", "Go downstairs", -w + 0.75, 0, Z0 + 0.05, (1.05, 2.2, 0.2), "down", "so-down", stand=(-w + 0.75, Z0 + 0.7))


# ---------- The garden, with the porch ----------
def garden():
    q = Room("garden")
    w = WID["garden"] / 2
    leaf = [GREEN, GREEN2, "#88a573"]
    # The hedge along the back and the left, with roses in it.
    h = []
    for i in range(9):
        x = -w + 0.5 + i * (2 * w - 1.0) / 8
        if abs(x - 0.9) < 1.9:
            continue
        h += [S(0.62, 0.62 + 0.08 * (i % 3), 0.42, x, -0.18, Z0 + 0.2, leaf[i % 3], n=12)]
        h += roses(x, 0.35, Z0 + 0.3, 7, (0.95, 0.55, 0.6), ["#e9b6cf", WHITE, LIL], i)
    q.made(h)
    # The porch: a white summer house open to the front, with a swing, a floor and three brass signs.
    px, pw, pd, ph = 0.9, 3.5, 1.5, 2.6
    z0, z1 = Z0 + 0.1, Z0 + 0.1 + pd
    p = [B(pw + 0.2, 0.14, pd + 0.1, px, 0, z0 + pd / 2, WHITE), B(pw + 0.1, 0.02, pd, px, 0.14, z0 + pd / 2, "#cdb08a", f="woodx"), B(pw + 0.1, 0.07, 0.3, px, 0, z1 + 0.2, WHITE)]
    for s in (-1, 1):
        for z in (z0 + 0.1, z1 - 0.06):
            x = px + s * (pw / 2 - 0.05)
            p += [B(0.14, ph - 0.14, 0.14, x, 0.14, z, WHITE, r=0.01), B(0.2, 0.14, 0.2, x, 0.14, z, WHITE, r=0.01), B(0.19, 0.08, 0.19, x, ph - 0.12, z, WHITE, r=0.01)]
        # Lattice at the sides, with ivy.
        for i in range(5):
            p.append(B(0.02, 1.5, 0.025, px + s * (pw / 2 - 0.05), 0.95, z0 + 0.25 + i * 0.24, WHITE))
        for i in range(5):
            p.append(B(0.02, 0.025, pd - 0.2, px + s * (pw / 2 - 0.05), 1.0 + i * 0.32, z0 + pd / 2, WHITE))
        for i in range(6):
            p.append(S(0.15, 0.17, 0.14, px + s * (pw / 2 + 0.0), 0.2 + i * 0.4, z1 - 0.06 + 0.02 * (i % 2), leaf[i % 3], n=8, g="sway"))
        p += roses(px + s * (pw / 2), 0.4, z1 + 0.02, 7, (0.24, 2.1, 0.24), ["#e9b6cf", WHITE, BUTTER], s)
    p += [B(pw + 0.1, 0.22, 0.12, px, ph - 0.06, z1 - 0.06, WHITE), B(pw + 0.1, 0.16, 0.1, px, ph - 0.06, z0 + 0.1, WHITE)]
    for i in range(12):
        p.append(B(0.07, 0.1, pd + 0.36, px - pw / 2 + 0.05 + i * (pw - 0.1) / 11, ph + 0.14, z0 + pd / 2, WHITE))
    # A pointed front with the signs.
    p += [F("tri", 2.6, 0.8, 0.1, px, ph + 0.52, z1 - 0.02, WHITE, n=1, e=[0, 0, 180])] + signs(0.23, ph + 0.33, z1 + 0.06, x=px, gap=1.45)
    q.made(p)
    q.made([B(pw - 0.24, 0.95, 0.03, px, 0.16, z0 + 0.12, "#e5d8f3"), *[B(0.012, 0.95, 0.012, px - pw / 2 + 0.2 + i * 0.2, 0.16, z0 + 0.14, "#cdbbe8") for i in range(16)]])
    q.solid(px, z0 + pd / 2, pw + 0.1, pd - 0.1)
    # The swing seat is its own thing, so it can swing.
    seat = [B(1.5, 0.06, 0.55, 0, -1.72, 0, WHITE, r=0.01), B(1.42, 0.12, 0.5, 0, -1.67, 0.01, LIL, r=0.05, f="linen"), B(1.5, 0.5, 0.05, 0, -1.6, -0.27, WHITE, r=0.01), B(1.5, 0.06, 0.07, 0, -1.12, -0.27, WHITE, r=0.02)]
    for s in (-1, 1):
        seat += [B(0.05, 0.05, 0.55, s * 0.74, -1.36, 0, WHITE, r=0.01), B(0.05, 0.36, 0.05, s * 0.74, -1.7, 0.24, WHITE), C(0.012, 1.72, s * 0.7, -1.7, 0.22, BRASS, n=5), C(0.012, 1.72, s * 0.7, -1.7, -0.24, BRASS, n=5)]
        seat.append({"s": "pillow", "d": [0.36, 0.36, 0.13], "p": [s * 0.45, -1.38, -0.13], "c": BUTTER if s < 0 else "#e4ab9f", "f": "linen", "e": [-14, 0, 0]})
    q.made(seat, px, z0 + 0.62, y=ph - 0.02, id="swing")
    # A stone terrace for dancing, under strings of little lamps.
    fl = [B(4.6, 0.04, 2.7, 0, -0.022, 0, "#d3c7b1", r=0.03)]
    stone = ("#efe6d4", "#e8dcc6", "#f3ebdc", "#ece2d3", "#e6dccb")
    for j in range(4):
        x0, i = -2.26, 0
        while x0 < 2.2:
            ln = min((0.95, 0.68, 1.15, 0.8, 1.02)[(i * 2 + j * 3) % 5], 2.26 - x0)
            if 2.26 - x0 - ln < 0.35:
                ln = 2.26 - x0
            fl.append(B(ln - 0.035, 0.02, 0.62, x0 + ln / 2, 0.012, -0.97 + j * 0.65, stone[(i * 3 + j * 2) % 5], r=0.025))
            x0 += ln
            i += 1
    q.flat(fl, 0.9, 0.72)
    posts = [(-1.55, -0.95), (3.35, -0.95), (-1.55, 2.3), (3.35, 2.3)]
    st = []
    for x, z in posts[:2]:
        st += [C(0.03, 3.0, x, 0, z, WHITE, n=8), S(0.06, 0.06, 0.06, x, 2.98, z, BRASS, n=8, f="metal"), C(0.12, 0.08, x, 0, z, WHITE, n=12)]
    q.made(st, block=False)
    for x, z in posts[:2]:
        q.solid(x, z, 0.12, 0.12)
    lines = [[(-1.55, 2.95, -0.95), (3.35, 2.95, -0.95)], [(-1.55, 2.95, -0.95), (-w + 0.1, 2.9, 0.4)], [(3.35, 2.95, -0.95), (w - 0.05, 3.0, 0.6)]]
    for u, v in lines:
        pts = sag(*u, *v, 0.28, 12)
        q.made([T(0.007, pts, "#5b5348", n=1)] + [S(0.045, 0.055, 0.045, a[0], a[1] - 0.09, a[2], "#ffe3a3", n=7, g="glow") for a in pts[1:-1]])
    # Left: the gate to campus, flower beds, two chairs around a small table.
    q.made([B(0.12, 1.2, 0.12, -w + 0.16, 0, s * 0.62 + 1.75, WHITE) for s in (-1, 1)] + [S(0.09, 0.09, 0.09, -w + 0.16, 1.18, s * 0.62 + 1.75, BRASS, n=10, f="metal") for s in (-1, 1)]
           + [B(0.04, 0.8, 0.07, -w + 0.16, 0.12, 1.75 - 0.45 + i * 0.18, WHITE) for i in range(6)] + [B(0.05, 0.06, 1.12, -w + 0.16, y, 1.75, WHITE) for y in (0.25, 0.72)])
    q.made([S(0.4, 0.5, 0.45, -w + 0.3, -0.12, z, leaf[i % 3], n=11) for i, z in enumerate((-2.1, -1.35, -0.55, 0.25))] + [r for i, z in enumerate((-2.1, -1.35, -0.55, 0.25)) for r in roses(-w + 0.42, 0.18, z, 6, (0.4, 0.42, 0.7), ["#e9b6cf", WHITE, BUTTER], i + 3)])
    q.solid(-w + 0.3, -0.9, 0.7, 2.7)
    q.put("cc-bistro-table", -2.75, -0.6, 0, [WHITE, WHITE, BRASS, LIL], sc=0.78).put("cc-cafe-chair", -3.4, -0.55, 78, [LIL, WHITE, CREAM, BRASS]).put("cc-cafe-chair", -2.1, -0.5, -78, [BUTTER, WHITE, CREAM, BRASS])
    q.on("hol-lemonade", -2.75, 0.6, -0.6, 0, sc=0.95)
    q.made(pot(0, 0, 1.5), w - 0.36, -1.9, block=[0.4, 0.4], shadow=True)
    q.made(pot(0, 0, 1.35, LIL), w - 0.36, 0.4, block=[0.4, 0.4], shadow=True)
    # The house from outside: lilac boards, a white window with shutters, white around the way in.
    bd = []
    for i in range(17):
        y = i * 0.2
        low = y < 2.5
        z0b, z1b = (-2.8, 1.04) if low else (-2.8, 2.8)
        bd.append(B(0.03, 0.205, z1b - z0b, 0, y, (z0b + z1b) / 2, "#d9cdee" if i % 2 else "#d2c4ea", e=[0, 0, 3]))
    bd += [B(0.05, 2.56, 0.1, -0.02, 0, 1.05, WHITE), B(0.05, 0.12, 1.75, -0.02, 2.48, 1.86, WHITE), B(0.05, 0.12, 5.6, -0.02, 3.34, 0, WHITE)]
    bd += [B(0.05, 1.5, 1.0, -0.02, 0.95, -0.75, WHITE), B(0.03, 1.34, 0.84, -0.04, 1.03, -0.75, "#bcd8ec", f="glass"), B(0.03, 1.34, 0.04, -0.055, 1.03, -0.75, WHITE), B(0.03, 0.04, 0.84, -0.055, 1.68, -0.75, WHITE), B(0.12, 0.05, 1.12, -0.05, 0.9, -0.75, WHITE)]
    for s in (-1, 1):
        bd.append(B(0.04, 1.5, 0.34, -0.03, 0.95, -0.75 + s * 0.7, "#9a83c4"))
        bd += [B(0.02, 0.05, 0.26, -0.055, 1.05 + i * 0.16, -0.75 + s * 0.7, "#ab96d2") for i in range(9)]
    q.made(bd, w + 0.0)
    # Climbing roses on the wall of the house.
    q.made([S(0.1, 0.3, 0.34, w - 0.02, 0.1 + i * 0.36, -2.5 + 0.34 * math.sin(i * 1.7) + 0.16 * i, leaf[i % 3], n=9, g="sway") for i in range(9)] + [r for i in range(4) for r in roses(w - 0.12, 0.3 + i * 0.8, -2.2 + i * 0.3, 6, (0.06, 0.8, 0.9), ["#e9b6cf", WHITE, BUTTER], i)])
    # Pots by the steps, changing with the season.
    for s in (-1, 1):
        x = px + s * 1.25
        base = [C(0.17, 0.26, 0, 0, 0, "#e4ab9f", 0.13, n=14)]
        q.made(base + roses(0, 0.26, 0, 12, (0.34, 0.2, 0.2), ["#f2c14e", "#e9b6cf", WHITE], 1, 0.06) + [S(0.18, 0.12, 0.16, 0, 0.2, 0, GREEN, n=9)], x, z1 + 0.45, block=[0.3, 0.3], season=["spring", "summer"])
        q.made(base + [S(0.19, 0.15, 0.17, 0, 0.2, 0, "#c96f3b", n=9)] + roses(0, 0.26, 0, 12, (0.34, 0.2, 0.2), ["#e0913f", "#c9503f", "#f2c14e"], 1, 0.055), x, z1 + 0.45, block=[0.3, 0.3], season=["autumn"])
        q.made(base + [K(0.2, 0.62, 0, 0.22, 0, "#5d8263", n=12)] + [S(0.022, 0.022, 0.022, 0.15 * math.cos(i * 2.2) * (1 - i / 11), 0.3 + i * 0.05, 0.15 * abs(math.sin(i * 2.2)) * (1 - i / 11) + 0.03, "#ffe3a3", n=6, g="glow") for i in range(9)], x, z1 + 0.45, block=[0.3, 0.3], season=["winter"])
    q.lamp(0.9, 2.5, 0.3, 4.4, "#ffdca0").lamp(0.9, 2.2, -2.0, 2.8, "#ffd9a0").lamp(-2.8, 1.6, 0.2, 3.0, "#ffd9a0")
    q.tap("sale", "Bake sale", -2.75, 0, -0.6, (0.8, 0.9, 0.7), "sale", "so-sale", stand=(-2.4, 0.35))
    q.tap("gate", "Go outside", -w + 0.1, 0, 1.75, (0.4, 1.3, 1.1), "go:campus.sorority", "go-out", stand=(-w + 0.75, 1.75))


garden()
living()
foyer()
kitchen()
dressing()
gx, gw = X["garden"], WID["garden"] / 2
place = {
    "id": "sorority", "name": "Starlight House", "icon": "so-house", "kind": "room", "area": [gx - gw, Z0, X["dressing"] + WID["dressing"] / 2, Z1],
    "room": {"w": WID["foyer"], "d": DEP, "h": HIGH["foyer"], "wall": "#ffffff", "floor": "#ffffff", "bare": True},
    "seams": [X["garden"] + gw + 0.05, X["living"] - 2.2, X["living"] + 2.2, X["living"] + WID["living"] / 2 + 0.05, X["foyer"] - 1.4, X["foyer"] + 1.3, X["foyer"] + WID["foyer"] / 2 + 0.25, X["kitchen"] - 2.4, X["kitchen"] + 0.6, 16],
    "view": {"tall": 4.7, "wide": 4.4, "y": 1.55, "pitch": 15, "portrait": {"tall": 6.4, "wide": 3.4, "y": 1.7, "pitch": 18}},
    "ground": [{"r": [gx - gw, Z0 - 1.4, gx + gw, Z1 + 6], "c": "#b3cf95", "c2": "#a5c487", "pat": "lawn"}],
    "arrive": {"start": {"at": [-1.3, 0.9]}, "door": {"at": [-1.75, -1.75]}, "room": {"at": [X["dressing"] + 3.55, Z0 + 0.75]}, "garden": {"at": [gx - gw + 0.9, 1.75], "face": 90}},
    "props": props, "taps": taps, "lamps": lamps,
}
with open(os.path.join(DATA, "places", "sorority.json"), "w") as f:
    json.dump(rnd(place), f, separators=(",", ":"))
    f.write("\n")
with open(os.path.join(DATA, "sorority", "rooms.json"), "w") as f:
    json.dump(rnd(rooms), f, indent=1)
    f.write("\n")
print("sorority:", len(props), "props", len(taps), "taps")
