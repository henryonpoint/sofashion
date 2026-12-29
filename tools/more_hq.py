"""The company she runs: the top floor with the front office, the giant office, the balcony and the dressing room, and the lobby downstairs.
Writes src/data/rooms/hq*.json and src/data/places/hq.json (and hqlobby.json). Change this, not the JSON: python3 tools/more_hq.py"""
import json, math, os
from townkit import *
from townkit import rnd
import townkit
from more_rooms import Room
from homes import it, onto, hung

HERE = os.path.dirname(os.path.abspath(__file__)); DATA = os.path.join(HERE, "../src/data")
BRASS, MARBLE, WHITE, WALNUT, DARK, CREAM = "#d8b26a", "#f4efe8", "#fffaf4", "#6b4531", "#3a2f33", "#f6ecdf"
WALL = 0.184
# ---------------------------------------------------------------- the top floor
FW, OW, BW, CW = 7.4, 11.4, 4.4, 5.4; D_ = 6.2; Z = -D_ / 2
OX = 0.0; FX = -(OW / 2 + WALL + FW / 2); BX = OW / 2 + WALL + BW / 2; CX = BX + BW / 2 + 9 + CW / 2
LIFT = -2.75


def number(room):
    for i, o in enumerate(room["start"]["items"]): o["id"] = o["id"] or f"s{i}"
    return room


def base(id, w, d, h, x, items, look, **k):
    r = {"id": id, "w": w, "d": d, "h": h, "window": {"x": 0, "y": 0, "w": 0, "h": 0}, "door": {"x": 0, "w": 0, "h": 0}, "spawn": [0, 1.2], "at": [x, 0], "sees": "high", **k, "boxes": []}
    r["start"] = {"window": {"id": "slim", "col": 4}, "curtain": {"id": "none", "col": 0}, "door": {"id": "steel", "col": 4}, "mood": {"id": "clear", "col": 0}, **{a: {"id": b, "col": c} for a, (b, c) in look.items()}, "items": items}; return number(r)


def front():
    """Two desks under her portrait: the first thing she sees when the elevator opens."""
    return base("hqfront", FW, D_, 4.3, FX, [
        it("hq-front-wave", -0.62, -1.2, 0, 1, id="deska"), it("hq-front-shell", 1.98, -1.2, 0, 5, id="deskb"), hung("hq-portrait", "back", 0.68, 1.98, 0, id="portrait"),
        it("paris-rug", 0.68, 0.75, 0, 1), it("quiet-tree", 3.2, -2.55, 0, 0), hung("hq-screens", "right", -1.25, 2.35, 0, id="screens"), it("quiet-lounge", -2.95, 2.1, 1, 1), it("quiet-lounge", 3.12, 0.22, 3, 1),
        it("quiet-pendant", -0.62, -1.2, 0, 0, lit=1), it("quiet-pendant", 1.98, -1.2, 0, 0, lit=1)],
        {"wall": ("marblewall", 1), "floor": ("palaceparquet", 0)}, door={"x": LIFT, "w": 1.4, "h": 2.3}, arch={"hang": 3.9, "crown": 0.2}, gaps=[{"side": "right", "z0": 0.7, "z1": 2.6, "h": 2.9}], clear=[{"x": LIFT, "z": -2.4, "w": 1.9, "d": 1.4}, {"x": -1.42, "z": -2.7, "w": 0.7, "d": 0.7}, {"x": -3.3, "z": 0.4, "w": 0.9, "d": 1.8}, {"x": 3.2, "z": 1.65, "w": 1.0, "d": 1.9}])


def office():
    """The giant one: glass on two sides, five metres high."""
    return base("hq", OW, D_, 5.2, OX, [
        it("hq-rug", 1.0, 0.55, 0, 6), it("hq-desk", 1.75, -1.35, 0, 0, id="desk"), it("hq-chair", 1.75, -2.31, 0, 0, id="chair"),
        onto("desk", "hq-button", 0.82, 0.25, 0, y=0.8, id="button"), onto("desk", "hq-intercom", -0.62, 0.3, 0, y=0.8, id="intercom"), onto("desk", "city-bouquet", -0.98, -0.12, 0, y=0.8), onto("desk", "banker-lamp", 0.98, -0.2, 0, y=0.8, lit=1),
        it("hq-sofa", -1.85, -2.2, 0, 1, id="sofa"), it("quiet-coffee", -1.85, -0.95, 0, 0, id="low"), onto("low", "quiet-tray", -0.3, 0, 0, y=0.34), onto("low", "quiet-books", 0.35, 0.05, 0, y=0.34), it("quiet-lounge", -3.35, 0.05, 1, 3), it("quiet-lounge", -0.45, 0.3, 2, 3),
        it("hq-bar", 4.45, -2.6, 0, 0, id="bar"), it("hq-water", -5.36, -0.68, 1, 0, id="water"), it("loft-big-palm", 5.0, -0.95, 0, 1), it("loft-fig-tree", -3.9, 2.5, 0, 0), it("hq-scooter", -3.0, 1.5, 1, 0, id="scooter"), it("globe", 4.9, 0.35, 0, 0), it("hq-rings", 0.6, 0.0, 0, 0, lit=1, id="lamp")],
        {"wall": ("boiserie", 1), "floor": ("oakbone", 0)}, window={"x": 1.0, "y": 2.58, "w": 9.0, "h": 4.7}, gaps=[{"side": "left", "z0": 0.7, "z1": 2.6, "h": 2.9}, {"side": "right", "z0": 0.95, "z1": 2.75, "h": 2.9}], inner=[{"x": -4.72, "w": 1.0, "h": 2.2, "to": "hqcloset"}],
        arch={"hang": 3.75, "crown": 0.22, "windows": [{"side": "right", "x": -1.15, "y": 2.58, "w": 3.6, "h": 4.7}]}, clear=[{"x": -4.72, "z": -2.45, "w": 1.9, "d": 1.3}, {"x": -5.2, "z": 1.65, "w": 1.0, "d": 1.9}, {"x": 5.2, "z": 1.85, "w": 1.0, "d": 1.8}])


def balcony():
    return base("hqbalcony", BW, D_, 2.8, BX, [
        it("patio-sofa", 0.2, -2.45, 0, 4), it("fire-bowl", 0.2, -1.25, 0, 4), it("topiary", -1.75, -2.65, 0, 0), it("telescope", 1.6, -0.55, 0, 0, id="scope"), it("sun-lounger", 0.9, 1.75, 1, 5), it("long-planter", 1.85, 0.6, 3, 0)],
        {"wall": ("paint", 0), "floor": ("oldboards", 4)}, open={"rails": ["back", "right"], "style": "gold"}, gaps=[{"side": "left", "z0": 0.95, "z1": 2.75, "h": 2.9}], clear=[{"x": -1.7, "z": 1.85, "w": 1.0, "d": 1.8}])


def closet():
    c = 3; return base("hqcloset", CW, 5.2, 3.6, CX, [
        it("closet-coats", -1.0, -2.31, 0, c), it("closet-shoe-wall", 0.2, -2.31, 0, c), it("closet-bag-shelves", 1.4, -2.31, 0, c), it("closet-dresses", -2.41, -0.55, 1, c), it("closet-sweaters", -2.41, 0.7, 1, c), it("closet-tops", 2.41, -0.55, 3, c), it("closet-three-mirror", 2.45, 0.95, 3, c),
        it("closet-island", 0.2, -0.45, 0, c, id="isle"), onto("isle", "closet-jewel-tree", -0.45, 0, c, y=0.94), onto("isle", "paris-flowers", 0.45, 0, 0, y=0.94), it("closet-pouf", 0.2, 1.1, 0, c), it("paris-rug", 0.2, 0.2, 0, 1), it("closet-chandelier", 0.2, -0.45, 0, c, lit=1)],
        {"wall": ("giltpanel", 2), "floor": ("oakbone", 1)}, kind="closet", arch={"crown": 0.18}, inner=[{"x": -2.05, "w": 1.0, "h": 2.2, "to": "hq"}], clear=[{"x": -2.05, "z": -2.0, "w": 1.1, "d": 1.2}])


def lift_doors():
    """Brass doors with a fan of rays. Groups l and r slide."""
    p = [B(2.0, 2.86, 0.3, 0, 0, 0, MARBLE, r=0.03, f="marble"), B(1.5, 2.34, 0.05, 0, 0, 0.13, "#ffe9c4"), B(1.24, 1.2, 0.03, 0, 0.8, 0.15, "#e9f2f0", r=0.01), B(1.3, 0.05, 0.08, 0, 0.72, 0.17, BRASS)]
    p += [B(0.09, 2.42, 0.2, s * 0.82, 0, 0.2, BRASS, r=0.02, f="metal") for s in (-1, 1)] + [B(1.76, 0.12, 0.22, 0, 2.36, 0.2, BRASS, r=0.02, f="metal")]
    p += [part("flat", [0.05, 0.3, 0.02], [math.sin(math.radians(a)) * 0.24, 2.5 + math.cos(math.radians(a)) * 0.22, 0.17], BRASS, shape="tri", e=[0, 0, 180 - a], f="metal") for a in range(-75, 76, 25)]
    for s, g in ((-1, "l"), (1, "r")):
        p += [B(0.77, 2.34, 0.05, s * 0.387, 0.02, 0.24, BRASS, r=0.01, g=g, f="metal"), B(0.66, 2.2, 0.02, s * 0.387, 0.09, 0.258, "#4f3527", r=0, g=g, f="woody")]
        p += [B(0.018, 1.5, 0.012, s * (0.06 + i * 0.075), 0.3 + i * 0.07, 0.272, BRASS, r=0, g=g, f="metal") for i in range(9)] + [part("torus", [0.2, 0.014, 180], [s * 0.05, 1.15, 0.278], BRASS, n=14, e=[0, 0, 90 if s < 0 else -90], g=g, f="metal")]
    return p + [B(0.13, 0.32, 0.06, 1.16, 1.0, 0.0, BRASS, r=0.02, f="metal"), S(0.04, 0.04, 0.03, 1.16, 1.15, 0.05, "#ffe08a", n=8, g="glow")]


def double_doors():
    """The way to the boardroom: high walnut doors with brass bars. Groups l and r swing."""
    p = [B(1.9, 2.62, 0.1, 0, 0, 0, BRASS, r=0.02, f="metal"), B(1.7, 2.46, 0.06, 0, 0, 0.03, "#ffe3b0")]
    for s, g in ((-1, "l"), (1, "r")):
        p += [B(0.83, 2.44, 0.06, s * 0.42, 0.01, 0.07, WALNUT, r=0.01, f="woody", g=g), B(0.62, 0.9, 0.02, s * 0.42, 0.2, 0.1, "#7d5540", r=0, f="woody", g=g), B(0.62, 0.98, 0.02, s * 0.42, 1.26, 0.1, "#7d5540", r=0, f="woody", g=g), B(0.035, 0.7, 0.05, s * 0.09, 0.85, 0.12, BRASS, r=0.01, f="metal", g=g)]
    return p


def suits():
    """A brass rail with power suits, ready to go."""
    p = [B(0.05, 1.62, 0.05, s * 0.42, 0.05, 0, BRASS, f="metal") for s in (-1, 1)] + [B(0.94, 0.05, 0.05, 0, 1.65, 0, BRASS, f="metal"), B(0.98, 0.06, 0.42, 0, 0, 0, WALNUT, f="woody", r=0.02)] + [S(0.045, 0.045, 0.045, s * 0.47, 1.65, 0, BRASS, n=10) for s in (-1, 1)]
    for i, c in enumerate(("#a3324f", "#fffaf2", "#26355e", "#e58fa6", "#1f5a4c")):
        x = -0.3 + i * 0.15; p += [T(0.008, [[x, 1.67, 0], [x, 1.6, 0]], BRASS, n=2), part("cyl", [0.2, 0.7, 0.13], [x, 0.86, 0], c, n=12, sc=[0.34, 1, 1]), part("cyl", [0.13, 0.05, 0.05], [x, 1.55, 0], c, n=12, sc=[0.34, 1, 1]), B(0.075, 0.6, 0.22, x, 0.3, 0, c, r=0.02), S(0.012, 0.012, 0.012, x + 0.03, 1.1, 0.17, "#f0c96f", n=6)]
    return p + [q for x, c in ((-0.22, "#a3324f"), (0.18, "#23222a")) for q in (S(0.05, 0.035, 0.11, x - 0.06, 0.08, 0.05, c, n=9), S(0.05, 0.035, 0.11, x + 0.06, 0.08, 0.05, c, n=9))]


def hq():
    q = Room(); lx = FX + LIFT
    q.quiet(lift_doors(), at=(lx, Z + 0.02), id="lift"); q.tap("out", "Elevator", (lx, 0, Z + 0.15), (1.9, 2.0, 0.5), icon="hq-lift", stand=[lx, -2.1], face=180)
    bx = FX - FW / 2; q.quiet(double_doors(), at=(bx + 0.03, 0.4), ry=90, id="doors"); q.tap("board", "Boardroom", (bx + 0.1, 0, 0.4), (0.3, 2.3, 1.8), icon="hq-board", stand=[bx + 0.7, 0.4], face=-90)
    q.quiet(suits(), at=(FX - 1.42, Z + 0.4), id="suits", block=[0.95, 0.45]); q.tap("suit", "Power suit", (FX - 1.42, 0, Z + 0.45), (0.9, 1.75, 0.5), icon="hq-suit", stand=[FX - 1.62, -2.05], face=180)
    q.tap("curtain", "Look outside", (1.0, 0.9, Z + 0.1), (0.9, 1.9, 0.2), stand=[0.25, -2.2], face=180)
    # What holds the top floor up, seen from close by: the tower goes on under the rooms.
    x0, x1 = FX - FW / 2 - 0.12, BX + BW / 2 + 0.1; w = x1 - x0; m = (x0 + x1) / 2; y = -0.27
    q.quiet([B(w, 7, 0.4, m, y - 7, 2.7, "#cfd8dc"), B(w, 0.16, 0.6, m, y - 0.16, 2.72, BRASS, f="metal")] + [B(1.36, 1.5, 0.06, x0 + 0.95 + i * 1.62, y - 2.05 - j * 1.9, 2.9, ("#bfe3ee", "#d8eef2", "#ffe3b0")[(i * 5 + j * 3) % 3], g="pane") for i in range(int(w / 1.62)) for j in range(3)] + [B(0.1, 7, 0.1, x0 + 0.14 + i * 1.62, y - 7, 2.94, BRASS) for i in range(int(w / 1.62) + 1)])
    return {"id": "hq", "name": "My office", "icon": "hq-office", "kind": "room", "area": [round(FX - FW / 2, 3), Z, round(CX + CW / 2, 3), -Z], "room": {"w": OW, "d": D_, "h": 5.2, "wall": WHITE, "floor": CREAM, "bare": True}, "view": {"tall": 5.6, "wide": 4.6},
            "arrive": {"start": {"at": [lx, -2.0]}, "lift": {"at": [lx, -2.0]}, "board": {"at": [round(bx + 0.8, 3), 0.4]}, "desk": {"at": [0.0, 1.4]}}, "props": q.props, "taps": q.taps, "lamps": []}


# ---------------------------------------------------------------- the lobby
LW, LD, LH = 24.0, 8.0, 6.6; LZ = -LD / 2; LX = 7.7; GX = 4.35; TOP = 15.4
STEEL, GREEN, LEAVES = "#cfd6da", "#2f564b", ("#5f9a6c", "#7fb77a", "#4d8561", "#93c58a")


def planter(h=2.4, c="#24443c"):
    p = [C(0.3, 0.6, 0, 0, 0, c, top=0.4, n=18), C(0.42, 0.05, 0, 0.58, 0, BRASS, n=18, f="metal"), T(0.04, [[0, 0.5, 0], [0.05, h * 0.5, 0.02], [0, h * 0.8, 0]], WALNUT, n=5)]
    for i in range(13):
        a = i * 2.4; r = 0.1 + 0.42 * math.sqrt(i / 13); p.append(S(0.26, 0.2, 0.22, math.sin(a) * r, h * (0.76 + 0.26 * (1 - i / 13)), math.cos(a) * r * 0.8, LEAVES[i % 4], n=10, g="sway"))
    return p


def floor_up(y, k):
    """One of the floors she passes on the way up: a slab with a brass edge, a desk and something green on each side."""
    p = []
    for s in (-1, 1):
        p += [B(7.6, 0.3, 1.5, s * 5.2, y - 0.3, 0.2, MARBLE), B(7.6, 0.06, 1.54, s * 5.2, y - 0.17, 0.2, BRASS, f="metal"), B(7.4, 0.04, 0.04, s * 5.2, y + 0.92, 0.9, BRASS, f="metal"), B(7.4, 0.8, 0.02, s * 5.2, y + 0.08, 0.9, "#dcefe9", g="glass"), B(5.5, 0.05, 0.12, s * 5.0, y + 3.2, 0.2, "#fff0cf", g="glow")]
        x = s * (2.9 if (k + s) % 2 else 3.5); p += [B(1.3, 0.05, 0.6, x, y + 0.72, 0.1, WHITE), B(0.05, 0.72, 0.5, x - 0.55, y, 0.1, BRASS), B(0.05, 0.72, 0.5, x + 0.55, y, 0.1, BRASS), B(0.56, 0.36, 0.03, x, y + 0.88, 0.1, "#3a3f55"), B(0.5, 0.3, 0.01, x, y + 0.91, 0.12, ("#8fd0e6", "#f3b1c4", "#ffe08a")[(k + (s > 0)) % 3], g="glow"), B(0.1, 0.12, 0.06, x, y + 0.77, 0.08, BRASS)]
        x = s * 5.2; p += [C(0.2, 0.42, x, y, 0.1, ("#e8b7bf", GREEN)[k % 2], top=0.26, n=12)] + [S(0.24, 0.3, 0.2, x + math.sin(i * 2.4) * 0.2, y + 0.45 + i * 0.12, 0.1, LEAVES[i % 4], n=7) for i in range(6)]
    return p


def hqlobby():
    q = Room(); W = LW
    wl = lambda parts, x=0, y=0, **k: q.quiet(parts, at=(x, y, LZ), **k)
    # Marble slabs framed in brass, a walnut plinth and a deep edge under the ceiling. The bay of the elevator is all glass.
    b0, b1 = LX - 3.1, LX + 3.1
    wl([B(b0 + W / 2, 0.22, 0.08, (b0 - W / 2) / 2, 0, 0.04, WALNUT, f="woody"), B(b0 + W / 2, 0.06, 0.1, (b0 - W / 2) / 2, 0.22, 0.05, BRASS, f="metal"), B(W, 0.34, 0.4, 0, LH - 0.34, 0.2, WHITE), B(W, 0.07, 0.42, 0, LH - 0.4, 0.2, BRASS, f="metal"), B(W / 2 - b1, 0.22, 0.08, (b1 + W / 2) / 2, 0, 0.04, WALNUT, f="woody")]
       + [B(0.05, LH - 0.7, 0.03, x, 0.28, 0.02, BRASS, f="metal") for x in (-9.2, -6.6, -4.0, 4.0)] + [B(b0 + W / 2, 0.035, 0.03, (b0 - W / 2) / 2, 4.6, 0.02, BRASS, f="metal")])
    # ---- the way out: a turning door of brass and glass (its wings turn, group o)
    dx = -10.6
    wl([B(3.0, 3.0, 0.1, 0, 0, 0.03, BRASS, r=0.02, f="metal"), B(2.7, 2.8, 0.06, 0, 0.0, 0.07, "#cfeaf4", g="pane")], dx)
    q.quiet([C(1.22, 0.05, 0, 0, 0, WALNUT, n=30), C(1.24, 0.34, 0, 2.5, 0, BRASS, n=30, f="metal"), C(1.16, 0.03, 0, 2.47, 0, "#fff0cf", n=26, g="glow"), C(0.05, 2.45, 0, 0.05, 0, BRASS, n=10, f="metal")] + [B(0.06, 2.45, 0.06, s * 1.17, 0.05, z, BRASS, f="metal") for s in (-1, 1) for z in (0.3, -0.3)], at=(dx, LZ + 1.0))
    q.quiet([part("box", [1.1, 2.36, 0.025], [math.cos(a) * 0.57, 0.07, math.sin(a) * 0.57], "#cfe8ee", r=0, g="glass", e=[0, -math.degrees(a), 0]) for a in (0, math.pi / 2, math.pi, math.pi * 1.5)] + [part("box", [0.05, 2.36, 0.05], [math.cos(a) * 1.1, 0.07, math.sin(a) * 1.1], BRASS, r=0, f="metal", e=[0, -math.degrees(a), 0]) for a in (0, math.pi / 2, math.pi, math.pi * 1.5)] + [part("box", [0.9, 0.05, 0.06], [math.cos(a) * 0.55, 1.0, math.sin(a) * 0.55], BRASS, r=0, f="metal", e=[0, -math.degrees(a), 0]) for a in (0, math.pi / 2, math.pi, math.pi * 1.5)], at=(dx, LZ + 1.0), id="spin")
    q.tap("out", "Go outside", (dx, 0, LZ + 1.0), (2.4, 2.6, 1.6), "go:avenue.hqlobby", icon="hq-door", stand=[dx + 0.3, -1.45], face=180)
    q.quiet([B(2.8, 0.02, 1.5, 0, 0, 0, GREEN, f="plush"), B(2.62, 0.025, 1.32, 0, 0, 0, "#3b6b5e", f="plush")], at=(dx, -0.9))
    # ---- coffee: a brass and green bar
    cx = -7.2
    bar = [B(2.4, 1.0, 0.66, 0, 0, 0, GREEN, f="fluted", r=0.03), B(2.4, 0.06, 0.68, 0, 0.06, 0, BRASS, f="metal"), B(2.56, 0.07, 0.8, 0, 1.0, 0, MARBLE, f="marble", r=0.02), B(0.72, 0.46, 0.4, -0.55, 1.07, -0.02, BRASS, f="metal", r=0.05), B(0.6, 0.1, 0.05, -0.55, 1.36, 0.2, GREEN), D(0.16, 0.16, 0.16, -0.55, 1.53, -0.02, BRASS, f="metal", n=16), C(0.03, 0.1, -0.7, 1.2, 0.22, WALNUT, n=8), C(0.03, 0.1, -0.4, 1.2, 0.22, WALNUT, n=8)]
    bar += [C(0.05, 0.09, 0.15 + i * 0.14, 1.07 + j * 0.095, -0.1, WHITE, top=0.065, n=10) for i in range(3) for j in range(3 - i)] + [C(0.22, 0.02, 0.82, 1.17, 0.05, MARBLE, n=20), C(0.04, 0.1, 0.82, 1.07, 0.05, BRASS, n=10)] + [S(0.075, 0.05, 0.06, 0.82 + math.sin(i * 1.26) * 0.12, 1.19, 0.05 + math.cos(i * 1.26) * 0.12, ("#d99a5b", "#e8b57a", "#c9824a")[i % 3], n=8) for i in range(5)] + [D(0.21, 0.2, 0.21, 0.82, 1.19, 0.05, "#e8f4f4", g="glass", n=16)]
    q.put(bar, at=(cx, LZ + 1.75), block=[2.5, 0.8])
    wl([B(2.2, 1.7, 0.05, 0, 1.35, 0.03, WALNUT, f="woody")] + [B(2.0, 0.04, 0.26, 0, 1.55 + j * 0.52, 0.16, BRASS, f="metal") for j in range(3)] + [C(0.07, 0.2, -0.8 + i * 0.27, 1.59 + j * 0.52, 0.16, ("#8f1f3d", "#24443c", "#fffaf4", "#e8b7bf", "#c99a6b")[(i * 2 + j) % 5], n=10) for i in range(7) for j in range(3) if (i + j) % 4 != 3], cx)
    q.tap("coffee", "Coffee", (cx, 0.4, LZ + 1.75), (2.4, 1.3, 0.8), icon="coffee", stand=[cx, -1.3], face=180)
    wl([B(1.56, 2.02, 0.06, 0, 1.44, 0.04, BRASS, r=0.02, f="metal"), B(0.7, 0.06, 0.16, 0, 3.52, 0.14, BRASS, f="metal"), B(0.6, 0.02, 0.1, 0, 3.5, 0.16, "#fff0cf", g="glow")], -5.3)
    # ---- a soft place to sit, and a wall left free for posters and prizes
    sx = -4.75
    q.put(use="quiet-lounge", at=(sx - 0.65, 0.1), ry=60, col=3); q.put(use="quiet-lounge", at=(sx + 1.25, 0.1), ry=-60, col=3)
    q.put([C(0.4, 0.05, 0, 0.4, 0, MARBLE, n=24, f="marble"), C(0.05, 0.4, 0, 0, 0, BRASS, n=10, f="metal"), C(0.24, 0.03, 0, 0, 0, BRASS, n=18, f="metal"), C(0.07, 0.18, 0, 0.45, 0, "#e8f4f4", n=12)] + [S(0.09, 0.08, 0.09, math.sin(i * 2.4) * 0.09, 0.7 + (i % 3) * 0.04, math.cos(i * 2.4) * 0.09, ("#8f1f3d", "#e58fa6", "#fffaf4")[i % 3], n=8) for i in range(7)], at=(sx + 0.3, 0.0), block=[0.7, 0.7])
    q.sit("seat", [sx - 0.52, 0.43, 0.16], 60, stand=[sx - 0.1, 0.95]); q.put(planter(2.5), at=(-3.2, LZ + 0.75), block=[0.7, 0.7]); q.put(planter(2.8), at=(3.55, LZ + 0.75), block=[0.7, 0.7])
    # ---- the heart of the house: her emblem as big as a room (drawn in the code), lit from behind, over the reception
    wl([B(6.0, 5.2, 0.12, 0, 0.6, 0.04, "#e9ddcc", f="marble", r=0.02), B(5.8, 5.0, 0.12, 0, 0.7, 0.06, "#3a2f33", f="marble", r=0.01)] + [B(0.06, 5.0, 0.05, s * 2.9, 0.7, 0.13, "#ffe3a8", g="glow") for s in (-1, 1)] + [H(5.4, 0, 3.6, 0.14, "#ffdcae", b=4.4)])
    n = 14; de = []
    for i in range(n):
        a = math.radians(-88 + (i + 0.5) * 176 / n); nx, nz = math.sin(a) * 1.9, math.cos(a) * 0.95; t = math.degrees(math.atan2(math.sin(a) / 1.9, math.cos(a) / 0.95)); ln = 0.03 + math.hypot(math.cos(a) * 1.9, math.sin(a) * 0.95) * math.radians(176 / n) * 1.06
        de += [B(ln, 0.98, 0.1, nx, 0, nz, WALNUT, f="fluted", e=[0, t, 0]), B(ln * 1.03, 0.09, 0.13, nx, 0, nz, BRASS, f="metal", e=[0, t, 0]), B(ln * 1.03, 0.03, 0.13, nx, 0.84, nz, "#ffe3a8", g="glow", e=[0, t, 0]), B(ln * 1.08, 0.08, 0.44, nx * 0.95, 0.98, nz * 0.95, MARBLE, f="marble", e=[0, t, 0])]
    de += [B(0.46, 0.32, 0.03, -0.7, 1.1, 0.5, WHITE, e=[-12, 160, 0], r=0.01), B(0.2, 0.02, 0.16, -0.7, 1.06, 0.55, BRASS), D(0.07, 0.06, 0.07, 0.5, 1.06, 0.78, BRASS, f="metal", n=14), S(0.014, 0.014, 0.014, 0.5, 1.12, 0.78, BRASS, n=6)] + [C(0.09, 0.26, 1.15, 1.06, 0.35, "#e8f4f4", top=0.12, n=14)] + [S(0.11, 0.09, 0.11, 1.15 + math.sin(i * 2.4) * 0.05 * (i % 5), 1.42 + (i % 3) * 0.07, 0.35 + math.cos(i * 2.4) * 0.05 * (i % 5), ("#fffaf4", "#f3b1c4", "#e58fa6")[i % 3], n=8) for i in range(9)]
    q.put(de, at=(0, LZ + 1.95), block=[3.9, 1.1], id="desk")
    q.tap("hello", "Front desk", (0, 0.3, LZ + 2.4), (3.4, 1.4, 1.2), icon="heart", stand=[0.5, -0.6], face=180)
    q.tap("sign", "My sign", (0, 2.7, LZ + 0.2), (3.6, 2.6, 0.3), icon="hq-sign", stand=[-1.4, -0.6], face=180)
    # A round inlay in the floor.
    q.quiet([C(2.0, 0.012, 0, 0, 0, BRASS, n=48, f="metal"), C(1.94, 0.014, 0, 0, 0, "#3a2f33", n=48, f="marble"), C(1.5, 0.016, 0, 0, 0, BRASS, n=44, f="metal"), C(1.46, 0.018, 0, 0, 0, MARBLE, n=44, f="marble")] + [F("tri", 0.26, 1.2, 0.004, math.sin(i * math.pi / 4) * 0.62, 0.022, math.cos(i * math.pi / 4) * 0.62, BRASS, n=2, e=[-90, 45 * i, 0], f="metal") for i in range(8)], at=(0, 1.0))
    # ---- three rings of light
    q.quiet([p_ for r, y in ((1.5, 5.0), (1.1, 5.45), (0.7, 5.9)) for p_ in (O(r, 0.06, 0, y, 0, BRASS, n=44, f="metal", e=[90, 0, 0]), O(r, 0.045, 0, y - 0.07, 0, "#fff0cf", n=40, g="glow", e=[90, 0, 0]))] + [C(0.012, 1.7, math.sin(a) * 1.5, 5.0, math.cos(a) * 1.5, BRASS, n=5) for a in (0.5, 2.6, 4.7)], at=(-4.2, 0.3)); q.lamps += [{"at": [-4.2, 4.6, 0.3], "r": 6, "col": "#ffdcae", "always": True}, {"at": [0, 3.6, -2.2], "r": 5.5, "col": "#ffdcae", "always": True}]
    # ---- the gates: they know her
    for z in (-1.35, 0.25, 1.85): q.put([B(1.2, 0.95, 0.24, 0, 0, 0, STEEL, r=0.05, f="metal"), B(1.24, 0.05, 0.28, 0, 0.95, 0, MARBLE, f="marble", r=0.02), B(0.3, 0.02, 0.16, -0.36, 1.0, 0, "#9be0b0", g="glow"), B(1.0, 0.05, 0.26, 0, 0.12, 0, BRASS, f="metal")], at=(GX, z), block=[1.2, 0.26])
    for z0, z1 in ((LZ, -1.47), (1.97, 3.4)): q.put([B(0.03, 1.0, z1 - z0, 0, 0.05, 0, "#dcefe9", g="glass"), B(0.06, 0.05, z1 - z0, 0, 1.05, 0, BRASS, f="metal"), B(0.06, 0.05, z1 - z0, 0, 0, 0, BRASS, f="metal")], at=(GX, (z0 + z1) / 2), block=[0.1, z1 - z0])
    q.quiet([B(0.03, 0.62, 0.6, 0, 0.24, z + s * 0.34, "#8fd6cf", r=0.02, g=("l" if s < 0 else "r"), f="gloss") for z in (-0.55, 1.05) for s in (-1, 1)], at=(GX, 0), id="gates")
    # ---- the elevator bay: glass from the floor to the sky (the view is made in the code)
    bz = LZ + 0.14
    q.quiet([B(0.07, TOP + 7, 0.1, x, 0, 0, BRASS, f="metal") for x in (b0 + 0.05, LX - 1.5, LX + 1.5, b1 - 0.05)] + [B(6.2, 0.06, 0.1, LX, y, 0, BRASS, f="metal") for y in (0.0, 2.2, 4.4)] + [B(0.07, TOP + 7 - LH, 0.1, LX + s * i * 3.0, LH, 0, BRASS, f="metal") for s in (-1, 1) for i in (2, 3)], at=(0, 0, bz))
    for i, y in enumerate((LH + 0.5, LH + 4.2, LH + 7.9, LH + 11.6)): q.quiet(floor_up(y, i), at=(LX, 0, LZ + 0.6))
    q.quiet([B(0.08, TOP + 7, 0.08, s * 0.7, 0, 0, BRASS, f="metal") for s in (-1, 1)] + [B(1.5, 0.05, 0.05, 0, 1.6 + i * 2.2, 0, BRASS, f="metal") for i in range(9)], at=(LX, 0, LZ + 0.3))
    car = [B(2.0, 0.08, 1.7, 0, 0, 0, MARBLE, f="marble", r=0.02), B(2.08, 0.05, 1.78, 0, 0, 0, BRASS, f="metal", r=0.01), B(2.08, 0.2, 1.78, 0, 2.55, 0, BRASS, f="metal", r=0.04), B(1.7, 0.03, 1.4, 0, 2.52, 0, "#fff0cf", g="glow"), D(0.9, 0.3, 0.75, 0, 2.74, 0, BRASS, f="metal", n=22)]
    car += [B(0.06, 2.5, 0.06, x, 0.06, z, BRASS, f="metal") for x in (-1.0, 1.0) for z in (-0.84, 0.84)] + [B(0.02, 2.44, 1.6, s * 1.0, 0.08, 0, "#dcefe9", g="glass") for s in (-1, 1)] + [B(0.04, 0.04, 1.6, s * 0.95, 0.95, 0, BRASS, f="metal") for s in (-1, 1)] + [B(1.9, 0.04, 0.04, 0, 0.95, -0.8, BRASS, f="metal")]
    car += [q_ for s, g in ((-1, "l"), (1, "r")) for q_ in (B(0.05, 2.4, 0.05, s * 0.03, 0.08, 0.86, BRASS, g=g, f="metal"), B(0.05, 2.4, 0.05, s * 0.93, 0.08, 0.86, BRASS, g=g, f="metal"), B(0.92, 0.05, 0.04, s * 0.48, 0.08, 0.86, BRASS, g=g, f="metal"), B(0.92, 0.05, 0.04, s * 0.48, 2.43, 0.86, BRASS, g=g, f="metal"), O(0.2, 0.02, s * 0.03, 0.78, 0.89, BRASS, 14, 180, g=g, e=[0, 0, 90 if s < 0 else -90], f="metal"))]
    q.quiet(car, at=(LX, LZ + 1.45), id="car")
    q.quiet([B(2.9, 0.02, 2.3, 0, 0, 0, BRASS, f="metal"), B(2.8, 0.024, 2.2, 0, 0, 0, "#3a2f33", f="marble")], at=(LX, LZ + 1.5))
    for s in (-1, 1): q.put([C(0.05, 0.9, 0, 0, 0, BRASS, n=10, f="metal"), S(0.08, 0.08, 0.08, 0, 0.95, 0, BRASS, n=12, f="metal"), C(0.18, 0.04, 0, 0, 0, BRASS, n=16, f="metal")], at=(LX + s * 1.45, LZ + 2.55), block=[0.24, 0.24])
    q.tap("wall", "My wall", (11.85, 1.3, 0.2), (0.3, 2.2, 3.1), icon="hq-art4", stand=[10.6, 0.5], face=90)
    q.tap("lift", "My office", (LX, 0, LZ + 1.45), (2.0, 2.6, 1.5), icon="hq-lift", stand=[LX, -1.25], face=180)
    q.put(planter(2.7), at=(11.35, LZ + 0.8), block=[0.7, 0.7])
    return {"id": "hqlobby", "name": "My company", "icon": "hq-tower", "kind": "room", "area": [-LW / 2 + 0.5, -3.35, LW / 2 - 0.5, 3.0], "room": {"w": LW, "d": LD, "h": LH, "wall": "#f6efe5", "wall2": "#ece0d0", "wallPat": "marble", "floor": "#f7f1e8", "floor2": "#dccfbd", "floorPat": "marble", "trim": WHITE},
            "view": {"tall": 6.1, "wide": 5.2, "y": 2.3, "pitch": 9, "portrait": {"wide": 3.9, "pitch": 11, "y": 2.6}}, "arrive": {"start": {"at": [dx + 0.4, -1.1]}, "lift": {"at": [LX, -1.2]}, "desk": {"at": [0.5, -0.4]}}, "props": q.props, "taps": q.taps, "lamps": q.lamps}


PLACES = {"hq": hq, "hqlobby": hqlobby}
ICONS = ("hq-door", "hq-sign", "hq-lift", "hq-board", "hq-office", "hq-tower", "coffee")
def main():
    keep = townkit.BASIC; townkit.BASIC = keep + ICONS
    for f in (front, office, balcony, closet):
        r = f(); open(os.path.join(DATA, "rooms", r["id"] + ".json"), "w").write(json.dumps(rnd(r), indent=1))
    for i, f in PLACES.items(): save(os.path.join(DATA, "places", i + ".json"), f())
    townkit.BASIC = keep


if __name__ == "__main__": main()
