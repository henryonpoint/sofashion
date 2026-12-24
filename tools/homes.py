"""Writes the bigger homes: src/data/places/<home>.json (the outside) and src/data/rooms/<room>.json (each room, saved separately).
Run: python3 tools/homes.py
Rooms stand side by side from left to right. x and z in a room are from its own middle; the back wall is at -d/2."""
import json, math, os
from townkit import B, C, F, H, K, O, S, T, D, rnd

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, "..", "src", "data")
WALL = 0.184  # the same as WALL in src/view/shell.ts
WAY = 0.95    # how much floor stays free in front of an opening


def it(item, x=0, z=0, rot=0, col=0, y=0, id=None, **k):
    return {"id": id or "", "item": item, "col": col, "rot": rot, "x": x, "y": y, "z": z, **k}


def surf(**k):
    return {a: {"id": b[0], "col": b[1]} for a, b in k.items()}


def room(id, w, d, h, start, items, boxes=(), window=None, door=None, spawn=(0, 0), at=(0, 0), gaps=(), deck=None, sees="city", wet=(), keep=(), kind=None):
    r = {"id": id, "w": w, "d": d, "h": h}
    r["window"] = dict(zip("xywh", window)) if window else {"x": 0, "y": 0, "w": 0, "h": 0}
    r["door"] = dict(zip("xwh", door)) if door else {"x": 0, "w": 0, "h": 0}
    r["spawn"] = list(spawn)
    r["at"] = list(at)
    r["sees"] = sees
    if kind:
        r["kind"] = kind
    if deck:
        r["open"] = deck
    if gaps:
        r["gaps"] = [{"side": s, "z0": a, "z1": b, "h": c} for s, a, b, c in gaps]
    clear = [{"x": (-1 if s == "left" else 1) * (w / 2 - WAY / 2), "z": (a + min(b, d / 2)) / 2, "w": WAY, "d": min(b, d / 2) - a} for s, a, b, c in gaps]
    if door:
        clear.append({"x": door[0], "z": -d / 2 + 0.45, "w": door[1] + 0.1, "d": 0.9})
    clear += [{"x": x, "z": z, "w": a, "d": b, "wet": True} for x, z, a, b in wet]
    clear += [{"x": x, "z": z, "w": a, "d": b} for x, z, a, b in keep]
    if clear:
        r["clear"] = clear
    all_ = []
    for n, i in enumerate(items):
        all_.append({**i, "id": i["id"] or f"s{n + 1}"})
    out = []
    for n, (x, z, col, things) in enumerate(boxes):
        b = f"box{n + 1}"
        all_.append(it("moving-box", x, z, 0, col, id=b))
        out.append({"id": b, "x": x, "z": z, "col": col, "items": [{**i, "id": "b"} for i in things]})
    base = surf(wall=("paint", 0), floor=("planks", 0), window=("grid", 0), curtain=("none", 0), door=("panel", 0), mood=("clear", 0))
    r["start"] = {**base, **start, "items": all_}
    r["boxes"] = out
    with open(os.path.join(DATA, "rooms", id + ".json"), "w") as f:
        json.dump(rnd(r), f, indent=1)
    return r


def side(rooms, z_front, gap=WALL):
    """Middles of rooms standing side by side, fronts in line."""
    out = []
    x = -rooms[0][0] / 2
    for w, d in rooms:
        out.append((x + w / 2, z_front - d / 2))
        x += w + gap
    return out


def prop(parts):
    return {"parts": rnd(parts), "at": [0, 0], "block": False, "shadow": False}


def place(id, name, icon, area, first, props, taps, view, arrive, lamps=()):
    p = {"id": id, "name": name, "icon": icon, "kind": "room", "area": list(area), "room": {"w": first["w"], "d": first["d"], "h": first["h"], "wall": "#ffffff", "floor": "#ffffff", "bare": True},
         "view": view, "arrive": arrive, "props": props, "taps": taps}
    if lamps:
        p["lamps"] = list(lamps)
    with open(os.path.join(DATA, "places", id + ".json"), "w") as f:
        json.dump(rnd(p), f, separators=(",", ":"))
        f.write("\n")


def door_tap(r):
    x = r["at"][0] + r["door"]["x"]
    z = r["at"][1] - r["d"] / 2
    return {"id": "door", "label": "Go outside", "icon": "door", "at": [x, 0, z + 0.05], "box": [1.1, 2.15, 0.25], "stand": [x, z + 0.55], "act": "out"}


def window_tap(r, id):
    q = r["window"]
    x = r["at"][0] + q["x"]
    z = r["at"][1] - r["d"] / 2
    return {"id": id, "label": "Curtains", "at": [x, q["y"] - q["h"] / 2, z + 0.04], "box": [q["w"] + 0.2, q["h"], 0.12], "stand": [x, z + 1.0], "act": "curtain"}


def panes(x, y, z, w, h, frame="white", glass="#bfe6ff", box=None):
    """A window in the front of a building below."""
    p = [B(w + 0.18, h + 0.18, 0.1, x, y - 0.09, z, frame), B(w, h, 0.1, x, y, z + 0.03, glass, g="pane"), B(0.05, h, 0.06, x, y, z + 0.07, frame), B(w, 0.05, 0.06, x, y + h * 0.55, z + 0.07, frame)]
    if box:
        p += [B(w + 0.2, 0.2, 0.26, x, y - 0.26, z + 0.16, "woodd", r=0.04)] + [S(0.13, 0.11, 0.12, x - w / 2 + 0.08 + i * (w - 0.16) / 5, y - 0.12, z + 0.18, "leaf" if i % 2 else box, n=9) for i in range(6)]
    return p


def bulbs(a, b, y, z, sag, n, wire="dark"):
    """A string of lights from x=a to x=b."""
    pts = [[a + (b - a) * i / 8, y - sag * (1 - (i / 4 - 1) ** 2), z] for i in range(9)]
    p = [T(0.012, pts, wire)]
    for i in range(n):
        f = (i + 0.5) / n
        yy = y - sag * (1 - (2 * f - 1) ** 2)
        p.append(S(0.05, 0.055, 0.05, a + (b - a) * f, yy - 0.14, z, ["#fff1b8", "#ffd6e6", "#fff1b8", "#d9f0ff"][i % 4], n=8, g="glow"))
    return p


# ---------- The loft: a big old workshop floor, living room and kitchen, bedroom, balcony ----------
def loft():
    front = 2.6
    (lx, lz), (bx, bz), (ox, oz) = side([(6.4, 5.2), (4.6, 5.2), (4.2, 4.4)], front)
    gap = 0.75
    living = room("loft", 6.4, 5.2, 3.2, surf(wall=("brick", 2), floor=("wide", 0), window=("grid", 5), curtain=("none", 0), door=("panel", 2)), [
        it("cute-fridge", -1.05, -2.24, 0, 2), it("counter", -0.2, -2.29, 0, 2), it("kitchen-sink", 0.65, -2.29, 0, 2), it("stove", 1.5, -2.25, 0, 0),
        it("block-sofa", -2.75, 0.75, 1, 3), it("stripe-rug", -1.0, 0.75, 1, 1), it("monstera", -2.85, -0.65, 0, 1),
        it("globe-pendant", 0.4, -0.6, 0, 4, lit=1), it("kettle", 0, 0, 0, 0, 0.95, on="s2"),
    ], [
        (-0.9, 0.75, 0, [it("tulip-table", -1.0, 0.75, 0, 2), it("fruit-bowl"), it("magazines")]),
        (1.0, 0.0, 1, [it("farm-table", 1.0, 0, 0, 1), it("dining-chair", 0.6, -0.75, 0, 1), it("dining-chair", 1.4, -0.75, 0, 1), it("tulips", col=2)]),
        (2.6, -1.4, 2, [it("library-shelf", 2.99, -1.25, 3, 0), it("book-row", col=2), it("record-player", col=2), it("shape-art", 0.75, 0, wall="left", y=1.9, col=1)]),
    ], window=(0.6, 1.95, 2.9, 1.5), door=(-2.45, 1.0, 2.1), spawn=(-2.0, -1.2), kind="living", at=(lx, lz), gaps=[("right", gap, front, 2.45)])
    bed = room("loft-bed", 4.6, 5.2, 3.2, surf(wall=("paint", 4), floor=("wide", 0), window=("grid", 5), curtain=("drapes", 1)), [
        it("platform-bed", -1.4, -1.55, 0, 1), it("side-table", -0.35, -2.35, 0, 2), it("mushroom-lamp", 0, 0, 0, 1, 0.55, on="s2", lit=1), it("scallop-rug", 0.4, 0.4, 0, 1),
        it("sweet-dresser", 1.7, -2.35, 0, 1),
    ], [
        (0.4, -0.3, 1, [it("vanity", -2.05, 0.1, 1, 1), it("perfume"), it("bow-mirror", 1.7, 0, wall="back", y=1.75), it("pouf", -1.2, 0.25, 0, 0)]),
        (1.6, -0.9, 0, [it("egg-swing", 1.75, -0.75, 3, 1), it("star-garland", -1.3, 0, wall="back", y=2.6), it("plush-bow")]),
    ], window=(0.65, 1.75, 1.5, 1.5), kind="bed", at=(bx, bz), gaps=[("left", gap, front, 2.45), ("right", gap, front, 2.45)])
    out = room("loft-balcony", 4.2, 4.4, 2.6, surf(floor=("wide", 1)), [
        it("patio-sofa", 0.2, -1.75, 0, 2), it("long-planter", 1.85, 0.4, 3, 1), it("string-lights", 0.2, -1.1, 0, 0, lit=1), it("lemon-tree", 1.7, -1.8, 0, 1),
    ], [
        (0.4, 0.4, 2, [it("patio-table", 0.25, -0.3, 0, 1), it("fruit-tray"), it("telescope", 1.7, -0.9, 0, 0), it("lantern-trio", -1.6, -1.75, 0, 0), it("wave-rug", 0.3, 0.7, 0, 2)]),
    ], at=(ox, oz), gaps=[("left", gap - (oz - lz), front, 2.45)], deck={"rails": ["back", "right"], "style": "white"})

    x0, x1 = -3.4, bx + 2.3 + WALL
    w = x1 - x0
    m = (x0 + x1) / 2
    wall, dark = "#a9b9f0", "#8496dc"
    p = [B(w + 0.3, 7, 0.5, m, -7.24, 2.25, wall), B(w + 0.5, 0.2, 0.7, m, -0.45, 2.3, "white", r=0.04), B(w + 0.4, 0.1, 0.6, m, -0.58, 2.3, dark)]
    n = 6
    for i in range(n):
        x = x0 + 1.05 + i * (w - 2.1) / (n - 1)
        p += panes(x, -2.75, 2.5, 1.35, 1.6, box=["#ff8fb8", "#ffd95e", "#ff9d4d"][i % 3]) + panes(x, -5.6, 2.5, 1.35, 1.6)
        p += [B(0.22, 7, 0.12, x + (w - 2.1) / (n - 1) / 2, -7.24, 2.5, dark)] if i < n - 1 else []
    # The end of the building on the left, and the roof behind the rooms with a water tower and a garden.
    p += [B(3.0, 10.6, 5.4, x0 - 1.52, -7.2, -0.3, wall), B(3.2, 0.2, 5.6, x0 - 1.52, 3.3, -0.3, "white", r=0.04)] + panes(x0 - 1.4, 0.6, 2.42, 1.3, 1.6, box="#ff8fb8")
    roof = [B(w + 3.2, 3.3, 3.2, m - 1.4, 0, -4.4, wall), B(w + 3.4, 0.2, 3.4, m - 1.4, 3.3, -4.4, "white", r=0.04), B(1.0, 1.1, 0.7, 2.6, 3.5, -4.2, "#ff9f8f"), B(1.15, 0.14, 0.85, 2.6, 4.55, -4.2, "white"), C(0.13, 0.32, 2.35, 4.65, -4.2, "#c9574f"), C(0.13, 0.32, 2.85, 4.65, -4.2, "#c9574f")]
    roof += [B(0.09, 0.8, 0.09, -1.6 + a, 3.5, -4.2 + b, "woodd") for a in (-0.4, 0.4) for b in (-0.4, 0.4)] + [C(0.66, 1.05, -1.6, 4.25, -4.2, "#d99a62", n=16, r=0.03), K(0.8, 0.5, -1.6, 5.3, -4.2, "#ff8a73", n=16), O(0.66, 0.025, -1.6, 4.55, -4.2, "gold", e=[90, 0, 0]), O(0.66, 0.025, -1.6, 5.0, -4.2, "gold", e=[90, 0, 0])]
    roof += [B(2.6, 0.34, 0.5, 6.0, 3.5, -3.6, "woodl", r=0.03)] + [S(0.28, 0.27, 0.26, 4.95 + i * 0.42, 3.78, -3.6, ["leaf", "leafl", "#ff9ec4", "leaf", "#ffd95e", "leafl"][i], n=11) for i in range(6)]
    # Beams that hold the balcony.
    bal = [B(4.3, 0.16, 0.2, ox, -0.62, oz + 2.0, dark, r=0.03)] + [q for x in (ox - 1.5, ox, ox + 1.5) for q in (B(0.12, 0.62, 0.12, x, -1.2, oz + 2.0, dark, r=0.02), S(0.1, 0.1, 0.1, x, -1.34, oz + 2.0, "gold", n=12))]
    place("loft", "Loft", "h-loft", (lx - 3.2, -front, ox + 2.1, front), living, [prop(p), prop(roof), prop(bal)],
          [door_tap(living), window_tap(living, "window"), window_tap(bed, "window2")], {"tall": 4.5, "wide": 4.1},
          {"start": {"at": [-2.2, -1.3]}, "door": {"at": [-2.45, -1.85]}})


# ---------- The penthouse: one great room with a wall of windows, a bedroom, and a roof terrace ----------
def penthouse():
    front = 2.8
    (lx, lz), (bx, bz), (ox, oz) = side([(7.4, 5.6), (5.0, 5.6), (6.6, 5.0)], front)
    gap = 0.95
    living = room("penthouse", 7.4, 5.6, 3.6, surf(wall=("panel", 3), floor=("marble", 1), window=("french", 5), curtain=("drapes", 1), door=("panel", 2)), [
        it("velvet-sofa", 0.75, -2.3, 0, 1), it("persian-rug", 0.75, -0.75, 0, 1), it("marble-table", 0.75, -0.95, 0, 1),
        it("chandelier", 0.75, -0.6, 0, 1, lit=1), it("candles", 0.0, 0.0, 0, 1, 0.46, on="s3"), it("palm", -1.5, -2.35, 0, 1), it("feather-lamp", 3.25, -2.4, 0, 1, lit=1),
    ], [
        (-2.3, 1.1, 0, [it("grand-piano", -2.75, 1.2, 0, 1), it("jewel-box"), it("orchid")]),
        (2.6, -0.5, 1, [it("counter", 3.3, -1.1, 3, 5), it("cute-fridge", 3.3, -0.2, 3, 1), it("macarons"), it("coffee-maker")]),
        (0.8, 1.2, 2, [it("swan-chair", -0.7, 0.4, 1, 1), it("bar-cart", 2.4, -2.4, 0, 1), it("royal-cat", -0.6, 0, wall="left", y=1.95, col=1)]),
    ], window=(0.75, 2.0, 4.3, 2.2), door=(-2.75, 1.1, 2.2), spawn=(-2.2, -1.0), kind="living", at=(lx, lz), gaps=[("right", gap, front, 2.6)])
    bed = room("penthouse-bed", 5.0, 5.6, 3.6, surf(wall=("damask", 4), floor=("carpet", 1), window=("arch", 5), curtain=("swag", 1), mood=("rose", 0)), [
        it("royal-bed", -1.45, -1.7, 0, 1), it("side-table", -0.25, -2.5, 0, 1), it("gem-lamp", 0, 0, 0, 1, 0.55, on="s2", lit=1), it("fan-rug", 0.2, 0.55, 0, 1), it("arch-mirror", 2.05, -2.55, 0, 1),
    ], [
        (0.55, 0.5, 1, [it("vanity", -2.2, 0.35, 1, 1), it("perfume"), it("heart-chair", -1.1, 0.5, 0, 1), it("jewel-box")]),
        (1.75, -1.1, 0, [it("gold-shelf", 2.2, -1.0, 3, 1), it("plush-bow"), it("book-row"), it("globe-pendant", 0.8, -0.5, 0, 1)]),
    ], window=(0.8, 1.95, 1.7, 2.0), kind="bed", at=(bx, bz), gaps=[("left", gap, front, 2.6), ("right", gap, front, 2.6)])
    roof = room("penthouse-roof", 6.6, 5.0, 2.8, surf(floor=("wide", 1)), [
        it("hot-tub", -1.2, -0.8, 0, 1), it("string-lights", -1.2, -2.26, 0, 0, lit=1), it("string-lights", 1.8, -2.26, 0, 0, lit=1), it("topiary", -2.9, -2.15, 0, 1),
        it("patio-sofa", 1.8, -1.55, 0, 2), it("fire-bowl", 1.8, -0.2, 0, 1, lit=1), it("long-planter", 3.05, 0.6, 3, 1),
    ], [
        (0.6, 1.0, 2, [it("telescope", 2.9, -1.0, 0, 0), it("sun-lounger", -0.4, 1.0, 1, 1), it("sun-parasol", -1.35, 0.55, 0, 1), it("fruit-tray")]),
        (2.4, 1.0, 1, [it("lantern-trio", 0.55, -2.1, 0, 0), it("heart-fountain", 2.2, 1.2, 0, 0), it("candles")]),
    ], at=(ox, oz), gaps=[("left", gap - (oz - lz), front, 2.6)], deck={"rails": ["back", "right"], "style": "gold"})

    x0, x1 = lx - 3.9, ox + 3.5
    w, m = x1 - x0, (x0 + x1) / 2
    wall, dark, gold = "#f3cfe2", "#dba4c6", "#ffc94d"
    # Below: the top floors of a pink tower with gold lines.
    p = [B(w, 7.4, 0.5, m, -7.72, front - 0.35, wall), B(w + 0.3, 0.16, 0.7, m, -0.5, front - 0.3, gold, r=0.04), B(w + 0.2, 0.22, 0.6, m, -0.74, front - 0.3, "white", r=0.04), B(w + 0.1, 0.12, 0.6, m, -3.9, front - 0.3, gold, r=0.03)]
    n = 9
    st = (w - 1.6) / (n - 1)
    for i in range(n):
        x = x0 + 0.8 + i * st
        p += panes(x, -3.1, front - 0.12, 1.2, 1.9, glass="#ffe9b0" if i % 3 == 1 else "#bfe6ff", box="#ff8fb8" if i % 2 else None) + panes(x, -6.4, front - 0.12, 1.2, 1.9)
        if i < n - 1:
            p.append(B(0.2, 7, 0.14, x + st / 2, -7.72, front - 0.1, dark))
    # The left end of the building and the roof over the rooms, with a golden crown.
    p += [B(2.6, 11.4, 5.4, x0 - 1.1, -7.72, 0, wall), B(2.8, 0.2, 5.6, x0 - 1.1, 3.66, 0, gold, r=0.04)] + panes(x0 - 1.1, 0.7, 2.72, 1.2, 1.9)
    rw = 7.4 + 5.0 + 1.6
    rm = (lx - 3.7 + bx + 2.5) / 2 - 0.6
    top = [B(rw, 3.6, 3.0, rm, 0, -4.7, wall), B(rw + 0.2, 0.2, 3.2, rm, 3.6, -4.7, gold, r=0.04)]
    top += [B(3.2, 0.7, 1.8, 0.4, 3.8, -4.7, "white", r=0.04), B(2.5, 0.6, 1.5, 0.4, 4.5, -4.7, wall, r=0.04), B(2.65, 0.12, 1.6, 0.4, 5.08, -4.7, gold, r=0.03), F("heart", 1.1, 1.0, 0.24, 0.4, 5.75, -4.7, "#ff5a92", n=10)]
    for x in (-2.9, 3.6, 7.2):
        top += [C(0.3, 0.42, x, 3.8, -3.8, "white", top=0.38, n=12), S(0.42, 0.42, 0.42, x, 4.15, -3.8, "leaf", n=12), S(0.3, 0.3, 0.3, x, 4.75, -3.8, "leafl", n=11)]
    place("penthouse", "Penthouse", "h-penthouse", (lx - 3.7, -front, ox + 3.3, front), living, [prop(p), prop(top)],
          [door_tap(living), window_tap(living, "window"), window_tap(bed, "window2")], {"tall": 4.9, "wide": 4.3},
          {"start": {"at": [-2.4, -1.1]}, "door": {"at": [-2.75, -1.95]}})


# ---------- The beach house: grey shingles and white trim, bedroom, living room, and a deck with a pool by the sea ----------
def shingles(x, y, z, w, h, d, c="#cbb8a0", line="#b29c83"):
    """A wall of wooden shingles: a box with thin shadows between the rows."""
    n = max(2, round(h / 0.34))
    p = [B(w, h, d, x, y, z, c)]
    for i in range(1, n):
        p.append(B(w + 0.02, 0.035, d + 0.02, x, y + i * h / n, z, line))
    return p


def beachhouse():
    front = 2.6
    (bx, bz), (lx, lz), (ox, oz) = side([(4.6, 5.2), (6.4, 5.2), (7.8, 5.2)], front)
    # The living room stays in the middle of the place.
    bx, lx, ox = bx - lx, 0, ox - lx
    gap = 0.75
    bed = room("beachhouse-bed", 4.6, 5.2, 3.2, surf(wall=("shiplap", 1), floor=("wide", 1), window=("grid", 0), curtain=("cafe", 0)), [
        it("shore-bed", -1.35, -1.5, 0, 0), it("side-table", -0.3, -2.3, 0, 1), it("conch-lamp", 0, 0, 0, 0, 0.55, on="s2", lit=1), it("wave-rug", 0.35, 0.45, 0, 0), it("palm", 1.85, -2.2, 0, 0),
    ], [
        (0.4, 0.0, 0, [it("clam-chair", -1.6, 0.6, 1, 0), it("jumbo-pillow"), it("macrame", -0.9, 0, wall="back", y=2.3)]),
        (1.6, -1.0, 2, [it("boat-shelf", 2.05, -1.0, 3, 0), it("coral"), it("bottle-note"), it("photo-frame")]),
    ], window=(0.6, 1.85, 1.6, 1.4), kind="bed", at=(bx, bz), gaps=[("right", gap, front, 2.4)], sees="sea")
    living = room("beachhouse", 6.4, 5.2, 3.2, surf(wall=("shiplap", 0), floor=("wide", 1), window=("french", 0), curtain=("drapes", 0), door=("glass", 0)), [
        it("cottage-sofa", 0.7, -2.1, 0, 1), it("surf-table", 0.7, -0.95, 0, 0), it("sun-rug", 0.7, -0.55, 0, 0), it("surf-stand", -1.0, -2.35, 0, 0), it("monstera", 2.8, -2.2, 0, 0),
        it("jelly-lamp", 0.7, -0.4, 0, 0, lit=1), it("coral", 0.4, 0, 0, 0, 0.42, on="s2"),
    ], [
        (-0.9, 0.7, 1, [it("counter", -2.85, 0.0, 1, 1), it("kitchen-sink", -2.85, 0.85, 1, 1), it("fruit-bowl"), it("cooler", -2.75, 1.75, 1, 0)]),
        (0.8, 1.0, 0, [it("egg-swing", 2.55, -1.0, 3, 0), it("open-book"), it("bottle-note")]),
        (2.4, 0.0, 2, [it("fish-art", -0.6, 0, wall="left", y=1.8), it("ukulele", 2.75, 0, wall="back", y=1.9), it("porthole", 0.5, 0, wall="left", y=1.85)]),
    ], window=(0.7, 1.95, 3.2, 1.55), door=(-2.3, 1.05, 2.15), spawn=(-1.9, -1.0), kind="living", at=(lx, lz), gaps=[("left", gap, front, 2.4), ("right", gap, front, 2.4)], sees="sea")
    px, pz, pw, pd = 0.6, -0.95, 4.5, 2.4
    deck = room("beachhouse-deck", 7.8, 5.2, 2.6, surf(floor=("wide", 1)), [
        it("sun-lounger", -2.4, -1.5, 0, 0), it("sun-parasol", -3.3, -2.1, 0, 0), it("patio-table", -3.3, -1.1, 0, 4), it("fruit-tray", 0, 0, 0, 0, 0.42, on="s3"),
        it("long-planter", 3.55, 1.5, 3, 2), it("lantern-trio", 3.49, -2.2, 0, 0, lit=1),
    ], [
        (-1.0, 1.4, 0, [it("swan-float", 1.2, 1.6, 0, 0), it("cooler", 2.6, 1.9, 0, 0), it("garden-daybed", -0.8, 1.7, 0, 0)]),
        (2.2, 1.5, 1, [it("bbq-grill", 2.3, 1.7, 0, 0), it("lantern-trio", -1.75, 2.0, 0, 0)]),
    ], at=(ox, oz), gaps=[("left", gap, front, 2.4)], deck={"rails": ["back", "right"], "style": "white"}, wet=[(px, pz, pw + 0.5, pd + 0.5)])

    x0, x1 = bx - 2.3 - 0.4, ox + 3.95
    hx1 = lx + 3.2 + WALL
    w, m = hx1 - x0, (x0 + hx1) / 2
    trim, sh, line = "white", "#cbb8a0", "#b29c83"
    # In front, under the floor: a low shingled wall, white boards, blue hydrangeas and sand.
    p = shingles(m, -1.6, front - 0.3, w, 1.3, 0.5) + [B(w + 0.2, 0.16, 0.66, m, -0.36, front - 0.24, trim, r=0.03)]
    p += [B(7.8, 1.25, 0.2, ox, -1.6, front - 0.34, "#e6d8c4")] + [B(7.9, 0.2, 0.16, ox, -0.42, front - 0.05, trim, r=0.02)] + [B(0.16, 1.2, 0.16, ox - 3.7 + i * 1.24, -1.6, front - 0.1, trim) for i in range(7)] + [B(7.8, 0.05, 0.06, ox, -0.8 - i * 0.3, front - 0.2, "#cdb99f") for i in range(3)]
    for i in range(17):
        x = x0 + 0.4 + i * (x1 - x0 - 0.8) / 16
        p += [S(0.42, 0.34, 0.36, x, -1.62, front + 0.25, "leaf" if i % 2 else "leafl", n=11)] + [S(0.15, 0.14, 0.12, x + a, -1.25 + b, front + 0.42, ["#8fb4f0", "#b7a3ee", "#ffc2da", "#ffffff"][(i + j) % 4], n=8) for j, (a, b) in enumerate(((-0.2, -0.05), (0.08, 0.05), (0.26, -0.14)))]
    p += [B(x1 - x0 + 16, 0.3, 7, (x0 + x1) / 2, -1.9, front + 3.2, "#f7e2b4")]
    # The left end of the house, and the roof behind: a long grey roof with two gables.
    p += shingles(x0 - 1.3, -1.6, -0.4, 2.6, 4.9, 5.2) + [B(2.8, 0.18, 5.4, x0 - 1.3, 3.3, -0.4, trim, r=0.03)] + panes(x0 - 1.2, 0.7, 2.22, 1.1, 1.5, box="#8fb4f0")
    top = shingles(m - 1.2, 0, -4.1, w + 2.6, 3.2, 2.4) + [B(w + 2.9, 0.18, 2.7, m - 1.2, 3.2, -4.1, trim, r=0.03), B(w + 2.7, 0.14, 2.6, m - 1.2, 3.75, -4.4, "#8d8aa6", r=0.02, e=[24, 0, 0])]
    for gx in (bx - 0.2, lx + 0.7):
        top += [F("tri", 3.5, 1.9, 0.5, gx, 4.25, -3.1, trim, n=1, e=[0, 0, 180]), F("tri", 2.9, 1.5, 0.56, gx, 4.2, -3.1, sh, n=1, e=[0, 0, 180]), S(0.36, 0.36, 0.1, gx, 3.72, -2.86, trim, n=18), S(0.27, 0.27, 0.1, gx, 3.81, -2.8, "#8fd3ff", n=18)]
    top += [B(0.7, 1.7, 0.6, -2.4, 3.6, -4.5, "#e7cfc0"), B(0.84, 0.14, 0.74, -2.4, 5.2, -4.5, trim)]
    # Behind the deck: dunes with grass, a striped umbrella, a little fence down to the sea.
    out = [B(26, 0.4, 7.5, ox + 5, -1.3, -6.6, "#f7e2b4")] + [S(a, b, 1.1, ox + x, -1.1, z, c, n=16) for x, z, a, b, c in ((-3.2, -4.6, 2.4, 0.8, "#fbecc8"), (1.6, -5.2, 3.0, 0.7, "#f3dba6"), (6.6, -4.4, 3.0, 1.0, "#fbecc8"), (11, -5.5, 3.4, 1.2, "#f3dba6"))]
    for i in range(15):
        x, z = ox - 3.4 + i * 0.95 + math.sin(i * 7) * 0.3, -4.0 - (i * 5 % 4) * 0.35
        out += [K(0.045, 0.75 + 0.2 * (j % 3), x + (j - 2) * 0.09, -0.55, z, ["#9fcf7a", "#7dbb70", "#c3dd8a"][(i + j) % 3], n=4, e=[0, 0, (2 - j) * 11]) for j in range(5)]
    out += [C(0.04, 2.0, ox + 3.6, -0.9, -6.6, "white", n=6)] + [D(1.05, 0.55, 1.05, ox + 3.6, 0.8, -6.6, c, n=6, az=[i * 45, i * 45 + 45]) for i, c in enumerate(["#ff8fb8", "#fff4f8"] * 4)] + [B(0.8, 0.1, 1.5, ox + 2.6, -0.85, -6.4, "#6fcbe8", r=0.03)]
    pool = [B(pw + 0.5, 0.09, 0.25, 0, 0, s * (pd / 2 + 0.125), "#fff6ea", r=0.03) for s in (-1, 1)] + [B(0.25, 0.09, pd, s * (pw / 2 + 0.125), 0, 0, "#fff6ea", r=0.03) for s in (-1, 1)]
    # The far inside wall of the pool, seen through the water: little tiles and a pale step.
    pool += [B(pw, 0.012, 0.3, 0, 0, -pd / 2 + 0.15, "#d9f6fb")] + [B(0.2, 0.016, 0.1, -pw / 2 + 0.15 + i * 0.3, 0, -pd / 2 + 0.1, ["#6fcbe8", "#ff9ec4", "#6fcbe8", "#ffd95e"][i % 4]) for i in range(round(pw / 0.3))]
    pool += [B(pw, 0.008, pd - 0.3, 0, 0, 0.15, "#7fdcee"), B(0.7, 0.014, pd - 0.3, -pw / 2 + 0.35, 0, 0.15, "#b4eef6"), B(0.35, 0.02, pd - 0.3, -pw / 2 + 0.175, 0, 0.15, "#d9f6fb")]
    pool += [T(0.03, [[pw / 2 - 0.5 + dx, 0.0, pd / 2 - 0.12], [pw / 2 - 0.5 + dx, 0.62, pd / 2 - 0.08], [pw / 2 - 0.5 + dx, 0.7, pd / 2 + 0.12], [pw / 2 - 0.5 + dx, 0.6, pd / 2 + 0.3], [pw / 2 - 0.5 + dx, 0.05, pd / 2 + 0.32]], "#dfe6f2") for dx in (-0.2, 0.2)]
    place("beachhouse", "Beach house", "h-beach", (x0 + 0.4, -front, ox + 3.9, front), living,
          [prop(p), prop(top), prop(out), {"parts": rnd(pool), "at": [ox + px, oz + pz], "block": False, "shadow": False, "id": "pool"}],
          [door_tap(living), window_tap(living, "window"), window_tap(bed, "window2"), {"id": "pool", "label": "Float", "icon": "pool", "at": [ox + px, 0, oz + pz], "box": [pw, 0.25, pd], "stand": [ox + px - 0.3, oz + pz + pd / 2 + 0.6], "act": "float"}],
          {"tall": 4.5, "wide": 4.1}, {"start": {"at": [-1.9, -1.1]}, "door": {"at": [-2.3, -1.85]}},
          [{"at": [ox + px, 0.7, oz + pz + 0.4], "col": "#7fdcff", "r": 3.4}])


# ---------- The cottage: bedroom, living room with a kitchen, and a garden where things grow ----------
PLOTS = [(-0.15 + i * 1.12, z) for z in (-2.08, -0.4) for i in range(3)]  # the same order as the beds in the save


def cottage():
    front = 2.6
    (bx, bz), (lx, lz), (ox, oz) = side([(4.4, 5.2), (6.2, 5.2), (7.8, 5.2)], front)
    bx, lx, ox = bx - lx, 0, ox - lx
    gap = 0.75
    bed = room("cottage-bed", 4.4, 5.2, 2.9, surf(wall=("daisy", 0), floor=("wide", 0), window=("round", 4), curtain=("none", 0)), [
        it("quilt-bed", -1.25, -1.5, 0, 0), it("side-table", -0.2, -2.3, 0, 0), it("bunny-lamp", 0, 0, 0, 0, 0.55, on="s2", lit=1), it("braid-rug", 0.4, 0.5, 0, 0), it("hydrangea", 0, 0, 0, 1, on="sill"),
    ], [
        (0.5, 0.0, 0, [it("sweet-dresser", 1.55, -2.3, 0, 1), it("jumbo-pillow"), it("hoop-art", 1.6, 0, wall="back", y=1.9)]),
        (1.5, -0.9, 2, [it("rocking-chair", -1.7, 0.7, 1, 0), it("open-book"), it("photo-frame")]),
    ], window=(0.55, 1.7, 1.2, 1.2), at=(bx, bz), gaps=[("right", gap, front, 2.2)], sees="country", kind="bed")
    living = room("cottage", 6.2, 5.2, 2.9, surf(wall=("panel", 0), floor=("planks", 1), window=("lattice", 0), curtain=("cafe", 0), door=("heart", 2)), [
        it("plate-dresser", -0.8, -2.3, 0, 0), it("kettle", -0.25, 0, 0, 0, 0.8, on="s1"), it("farm-table", 0.75, -0.55, 0, 0), it("bread-basket", 0.1, 0, 0, 0, 0.72, on="s3"), it("toadstool", 0.4, 0.3, 0, 0), it("toadstool", 1.15, 0.3, 0, 1),
        it("wood-stove", 2.7, -1.95, 3, 0), it("bunting", 0.6, 0, wall="back", y=2.62),
    ], [
        (-0.9, 1.0, 1, [it("counter", 0.35, -2.25, 0, 0), it("kitchen-sink", 1.25, -2.25, 0, 0), it("fruit-bowl"), it("cuckoo-clock", -1.0, 0, wall="right", y=1.7)]),
        (0.9, 1.4, 0, [it("cottage-sofa", -2.6, -0.2, 1, 0), it("berry-pie"), it("jumbo-pillow")]),
        (2.4, 0.0, 2, [it("milk-can", 2.8, -1.1, 0, 0), it("cute-fridge", 2.05, -2.2, 0, 0), it("plate-wall", -0.6, 0, wall="left", y=1.8)]),
    ], window=(0.9, 1.75, 1.9, 1.2), door=(-2.2, 1.0, 2.1), spawn=(-1.8, -1.0), at=(lx, lz), gaps=[("left", gap, front, 2.2), ("right", gap, front, 2.2)], sees="country", kind="living")
    cx = PLOTS[1][0]
    garden = room("cottage-garden", 7.8, 5.2, 2.6, surf(floor=("lawn", 0)), [
        it("lemon-tree", -3.35, -2.05, 0, 0), it("rocking-chair", -2.35, -1.75, 0, 0), it("patio-table", -1.6, -2.0, 0, 0), it("tea-set", 0, 0, 0, 0, 0.42, on="s3"), it("lantern-trio", 3.4, 2.1, 0, 0, lit=1),
    ], [
        (-1.1, 1.2, 0, [it("long-planter", 3.45, 0.9, 3, 0), it("string-lights", -2.3, -2.25, 0, 0)]),
        (1.4, 1.6, 1, [it("toadstool", 2.5, 1.9, 0, 1), it("fern-stand", -0.6, 2.0, 0, 0), it("milk-can", 0.4, 2.1, 0, 0)]),
    ], at=(ox, oz), gaps=[("left", gap, front, 2.2)], deck={"rails": ["back", "right"], "style": "picket"}, wet=[(cx, z, 3.6, 0.8) for z in (-2.08, -0.4)], keep=[(cx, -1.24, 3.6, 0.8), (cx, 0.42, 3.4, 0.7)], sees="country")

    x0, x1 = bx - 2.2 - 0.4, ox + 3.95
    hx1 = lx + 3.1 + WALL
    w, m = hx1 - x0, (x0 + hx1) / 2
    CR, TH, TH2, ST = "#fff3df", "#d9a866", "#c48f50", ["#cfc4dc", "#c3b7d3", "#ddd3e6"]
    # In front, under the floor: a wall of round stones with flowers, and the edge of the garden.
    p = [B(w, 1.3, 0.4, m, -1.6, front - 0.3, "#b9adca")] + [B(w + 0.2, 0.16, 0.66, m, -0.36, front - 0.24, "white", r=0.03)]
    for j in range(3):
        n = round(w / 0.62)
        p += [B(0.56 + 0.05 * ((i * 7 + j) % 3), 0.33, 0.16, x0 + 0.35 + (i + 0.5 * (j % 2)) * (w - 0.7) / n, -1.48 + j * 0.36, front - 0.12, ST[(i * 5 + j) % 3], r=0.08) for i in range(n + (0 if j % 2 else 1))]
    p += [B(7.8, 1.25, 0.3, ox, -1.55, front - 0.3, "#8a6250", r=0.04), B(7.86, 0.14, 0.34, ox, -0.36, front - 0.24, "grass", r=0.04)] + [S(0.12 + 0.04 * (i % 3), 0.09, 0.08, ox - 3.6 + i * 0.52, -1.0 + 0.3 * ((i * 7) % 3), front - 0.14, ["#a37b66", "#cfc4dc", "#9b7460"][i % 3], n=8) for i in range(15)]
    for i in range(17):
        x = x0 + 0.4 + i * (x1 - x0 - 0.8) / 16
        p += [S(0.42, 0.32, 0.36, x, -1.62, front + 0.25, "hedge" if i % 2 else "tree", n=11)] + [S(0.13, 0.12, 0.11, x + a, -1.27 + b, front + 0.42, ["#ff8fb8", "#ffffff", "#ffd95e", "#cdb1ff"][(i + j) % 4], n=8) for j, (a, b) in enumerate(((-0.2, -0.05), (0.08, 0.05), (0.26, -0.14)))]
    p += [B(x1 - x0 + 16, 0.3, 7, (x0 + x1) / 2, -1.9, front + 3.2, "grass")]
    # The left end of the house, and the big thatched roof behind.
    p += [B(2.4, 4.6, 5.0, x0 - 1.2, -1.6, -0.3, CR, r=0.05), B(2.5, 0.8, 5.1, x0 - 1.2, -1.6, -0.3, ST[0], r=0.06)] + panes(x0 - 1.15, 0.7, 2.18, 1.0, 1.2, box="#ff8fb8") + [B(0.3, 1.25, 0.06, x0 - 1.15 + s * 0.82, 0.68, 2.24, "#7fa6e8", r=0.03) for s in (-1, 1)] + [B(2.9, 0.5, 5.6, x0 - 1.2, 2.95, -0.3, TH, r=0.18)]
    top = [B(w + 2.6, 3.2, 2.0, m - 1.1, 0, -4.1, CR)] + [B(w + 3.3, 0.42, 2.0, m - 1.1, 2.98 + i * 0.52, -3.35 - i * 0.62, TH if i % 2 == 0 else TH2, r=0.17, e=[36, 0, 0]) for i in range(3)] + [B(w + 3.2, 0.4, 0.8, m - 1.1, 4.62, -5.1, TH2, r=0.18)]
    for gx in (bx + 0.2, lx + 1.2):
        top += [B(1.3, 1.0, 1.0, gx, 3.2, -2.9, CR), F("tri", 1.3, 0.66, 1.0, gx, 4.44, -2.9, CR, n=1, e=[0, 0, 180])] + [B(1.24, 0.2, 1.4, gx + s * 0.45, 4.38, -2.85, TH2, e=[0, 0, -s * 45], r=0.08) for s in (-1, 1)] + [F("heart", 0.2, 0.19, 0.04, gx, 4.42, -2.37, "#ff8fb8"), B(0.74, 0.7, 0.08, gx, 3.42, -2.4, "white"), B(0.58, 0.54, 0.08, gx, 3.5, -2.37, "#ffdf9a", g="pane"), B(0.045, 0.54, 0.05, gx, 3.5, -2.33, "white")]
    top += [B(0.72, 1.9, 0.62, -2.2, 3.6, -4.6, "#d98a78", g="brick"), B(0.88, 0.14, 0.78, -2.2, 5.45, -4.6, "white"), C(0.17, 0.3, -2.2, 5.55, -4.6, "#c9745f")]
    # Behind the picket fence: a meadow with an apple tree, bushes, bee houses and tall flowers.
    out = [B(30, 0.4, 9, ox + 6, -0.85, -7.2, "grass")] + [S(a, b, 1.3, ox + x, -0.75, z, c, n=16) for x, z, a, b, c in ((-3.0, -7.4, 3.0, 0.7, "grass2"), (3.6, -8.2, 3.6, 0.8, "grass2"), (9.5, -6.8, 3.0, 0.7, "grass2"))]
    for tx, tz, k in ((-2.3, -5.6, 1.0), (5.4, -6.2, 1.15), (9.4, -4.6, 0.95)):
        out += [C(0.17 * k, 1.5 * k, ox + tx, -0.5, tz, "woodd", top=0.11 * k)] + [S(a * k, a * 0.86 * k, a * 0.9 * k, ox + tx + x * k, -0.5 + y * k, tz + z * k, c, n=12) for x, y, z, a, c in ((0, 1.6, 0, 0.85, "tree"), (-0.62, 1.35, 0.15, 0.58, "tree2"), (0.62, 1.4, 0.1, 0.6, "tree"), (0.1, 1.2, 0.45, 0.52, "tree2"))] + [S(0.09, 0.09, 0.09, ox + tx + math.sin(i * 2.4) * 0.8 * k, -0.5 + (1.65 + 0.5 * math.cos(i * 1.7)) * k, tz + 0.75 * k, "blossom", n=8) for i in range(8)]
    for i, (c, x) in enumerate((("#ffd95e", 1.7), ("#8fc9f2", 2.7))):
        out += [B(0.62, 0.1, 0.56, ox + x, -0.45, -4.3, "wood"), B(0.54, 0.34, 0.48, ox + x, -0.35, -4.3, c, r=0.03), B(0.54, 0.34, 0.48, ox + x, 0.0, -4.3, "white", r=0.03), B(0.64, 0.09, 0.58, ox + x, 0.34, -4.3, "roof", r=0.03), B(0.24, 0.045, 0.03, ox + x, -0.27, -4.05, "dark")]
    for i in range(26):
        x, z = ox - 3.5 + i * 0.46 + math.sin(i * 7) * 0.2, -3.15 - (i * 5 % 4) * 0.28
        if 1.2 < x - ox < 3.2 and z < -3.5:
            continue
        h = 0.55 + 0.35 * ((i * 7) % 5) / 5
        out += [C(0.016, h, x, -0.45, z, "leaf", n=5), S(0.09, 0.09, 0.07, x, -0.45 + h, z, ["#ff8fb8", "#ffd95e", "#ffffff", "#cdb1ff", "#ff7a6b"][i % 5], n=8), K(0.05, 0.4, x + 0.08, -0.45, z, "hedge", n=4, e=[0, 0, -14])]
    beds = []
    for z in (-2.08, -0.4):
        beds += [B(3.5, 0.24, 0.07, cx, 0, z + s * 0.36, "wood", r=0.025) for s in (-1, 1)] + [B(0.07, 0.24, 0.79, cx + s * 1.72, 0, z, "wood", r=0.025) for s in (-1, 1)] + [B(0.05, 0.22, 0.7, cx + s * 0.56, 0, z, "woodl", r=0.02) for s in (-1, 1)] + [B(3.4, 0.17, 0.68, cx, 0, z, "#8a6250", r=0.03)] + [B(0.1, 0.32, 0.1, cx + s * 1.72, 0, z + q * 0.36, "woodd", r=0.03) for s in (-1, 1) for q in (-1, 1)]
    beds = [{**q, "p": [q["p"][0] + ox, q["p"][1], q["p"][2] + oz]} for q in beds]
    place("cottage", "Cottage", "h-cottage", (x0 + 0.4, -front, ox + 3.9, front), living,
          [prop(p), prop(top), prop(out), prop(beds)],
          [door_tap(living), window_tap(living, "window"), window_tap(bed, "window2")] + [{"id": f"bed{i + 1}", "label": "Garden bed", "at": [ox + x, 0.12, oz + z], "box": [1.05, 0.55 if i > 2 else 1.0, 0.78], "stand": [ox + x, oz + z + (0.84 if i < 3 else 0.78)], "act": "bed"} for i, (x, z) in enumerate(PLOTS)],
          {"tall": 4.4, "wide": 4.0}, {"start": {"at": [-1.8, -1.1]}, "door": {"at": [-2.2, -1.85]}})


if __name__ == "__main__":
    loft()
    penthouse()
    beachhouse()
    cottage()
