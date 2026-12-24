"""Writes the bigger homes: src/data/places/<home>.json (the outside) and src/data/rooms/<room>.json (each room, saved separately).
Run: python3 tools/homes.py
Rooms stand side by side from left to right. x and z in a room are from its own middle; the back wall is at -d/2."""
import json, math, os
from townkit import B, C, F, H, K, O, S, T, D, rnd

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, "..", "src", "data")
WALL = 0.184  # the same as WALL in src/view/shell.ts
WAY = 0.95    # how much floor stays free in front of an opening


ITEMS = {i["id"]: i for f in sorted(os.listdir(DATA)) if f.startswith("items-") and f.endswith(".json") for i in json.load(open(os.path.join(DATA, f)))}


def it(item, x=0, z=0, rot=0, col=0, y=0, id=None, **k):
    return {"id": id or "", "item": item, "col": col, "rot": rot, "x": x, "y": y, "z": z, **k}


def onto(on, item, x=0, z=0, col=0, n=0, rot=0, **k):
    """A small thing on another thing of the room, by its id. x and z from the middle of the top; n is which shelf."""
    return it(item, x, z, rot, col, on=on, shelf=n, **k)


def hung(item, side, x, y, col=0, **k):
    """Something on a wall. x is along the wall, y the middle."""
    return it(item, x, 0, 0, col, y, wall=side, **k)


def run(w, d, start, units, side="back"):
    """Things shoulder to shoulder along a wall, each as wide as it is: (item, color) or a number for a space."""
    out = []
    u = start
    for q in units:
        if isinstance(q, (int, float)):
            u += q
            continue
        item, col, *more = q
        a, _, b = ITEMS[item]["size"]
        if u + a > (w if side == "back" else d) / 2 + 0.02:
            continue
        m = u + a / 2
        u += a
        x, z, r = (m, -d / 2 + b / 2, 0) if side == "back" else (-w / 2 + b / 2, m, 1) if side == "left" else (w / 2 - b / 2, m, 3)
        out.append(it(item, x, z, r, col, id=more[0] if more else None))
    return out


def layout(rooms, front, first):
    """Middles of the rooms of a home from left to right, fronts in line. Each is (id, w, d); a None between two means a closed wall. The room called `first` is at x = 0."""
    at = {}
    x = 0
    for r in rooms:
        if r is None:
            x += 0.4
            continue
        i, w, d = r
        at[i] = [x + w / 2, front - d / 2]
        x += w + WALL
    o = at[first][0]
    return {i: (a - o, z) for i, (a, z) in at.items()}


def fills(at, left, h, front, d=5.2):
    """The wall in the narrow space to the right of rooms that end in a closed wall. `left` lists (name, width)."""
    return [B(0.27, h + 0.4, d, at[n][0] + w / 2 + 0.292, -0.243, front - d / 2 - 0.01, "white") for n, w in left]


def check(r):
    """Pictures and cupboards on walls must miss windows, doors, openings and each other."""
    w, d = r["w"], r["d"]
    on = [i for i in r["start"]["items"] if i.get("wall")]
    for n, i in enumerate(on):
        a, h, _ = ITEMS[i["item"]]["size"]
        long = w if i["wall"] == "back" else d
        bad = []
        if abs(i["x"]) + a / 2 > long / 2 + 0.01 or i["y"] + h / 2 > r["h"] + 0.01:
            bad.append("outside")
        holes = []
        if i["wall"] == "back":
            q = r["window"]
            if q["w"] and not (a > 1.6 and h < 0.6):
                holes.append(("window", q["x"], q["y"], q["w"] + 0.24, q["h"] + 0.24))
            for q in [r["door"]] + r.get("inner", []):
                if q["w"]:
                    holes.append(("door", q["x"], q["h"] / 2, q["w"] + 0.2, q["h"] + 0.1))
        for g in r.get("gaps", []):
            if g["side"] == i["wall"]:
                holes.append(("way", (g["z0"] + g["z1"]) / 2, g["h"] / 2, g["z1"] - g["z0"] + 0.1, g["h"] + 0.1))
        for o in on[n + 1:]:
            if o["wall"] == i["wall"]:
                s = ITEMS[o["item"]]["size"]
                holes.append((o["item"], o["x"], o["y"], s[0], s[1]))
        for name, x, y, ww, hh in holes:
            if abs(x - i["x"]) < (ww + a) / 2 - 0.02 and abs(y - i["y"]) < (hh + h) / 2 - 0.02:
                bad.append(name)
        if bad:
            print(f"!! {r['id']}: {i['item']} on the {i['wall']} wall hits {', '.join(bad)}")


def surf(**k):
    return {a: {"id": b[0], "col": b[1]} for a, b in k.items()}


def room(id, w, d, h, start, items, boxes=(), window=None, door=None, spawn=(0, 0), at=(0, 0), gaps=(), deck=None, sees="city", wet=(), keep=(), kind=None, inner=()):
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
    if inner:
        r["inner"] = [{"x": x, "w": a, "h": b, "to": to} for x, a, b, to in inner]
        clear += [{"x": x, "z": -d / 2 + 0.45, "w": a + 0.1, "d": 0.9} for x, a, b, to in inner]
    clear += [{"x": x, "z": z, "w": a, "d": b, "wet": True} for x, z, a, b in wet]
    clear += [{"x": x, "z": z, "w": a, "d": b} for x, z, a, b in keep]
    if clear:
        r["clear"] = clear
    all_ = []
    for n, i in enumerate(items):
        all_.append({**i, "id": i["id"] or f"s{n + 1}"})
    for i in all_:
        if "shelf" in i:
            q = ITEMS[next(o["item"] for o in all_ if o["id"] == i["on"])]["surfaces"][i.pop("shelf")]
            i.update(x=i["x"] + q["x"], y=q["y"], z=i["z"] + q["z"])
        if ITEMS[i["item"]].get("light") and "lit" not in i:
            i["lit"] = 1
    out = []
    for n, (x, z, col, things) in enumerate(boxes):
        b = f"box{n + 1}"
        all_.append(it("moving-box", x, z, 0, col, id=b))
        out.append({"id": b, "x": x, "z": z, "col": col, "items": [{**i, "id": "b"} for i in things]})
    base = surf(wall=("paint", 0), floor=("planks", 0), window=("grid", 0), curtain=("none", 0), door=("panel", 0), mood=("clear", 0))
    r["start"] = {**base, **start, "items": all_}
    r["boxes"] = out
    check(r)
    with open(os.path.join(DATA, "rooms", id + ".json"), "w") as f:
        json.dump(rnd(r), f, indent=1)
    return r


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


def window_taps(*rooms):
    return [window_tap(r, "window" if i == 0 else f"window{i + 1}") for i, r in enumerate(q for q in rooms if q["window"]["w"])]


def panes(x, y, z, w, h, frame="white", glass="#bfe6ff", box=None):
    """A window in the front of a building below."""
    p = [B(w + 0.18, h + 0.18, 0.1, x, y - 0.09, z, frame), B(w, h, 0.1, x, y, z + 0.03, glass, g="pane"), B(0.05, h, 0.06, x, y, z + 0.07, frame), B(w, 0.05, 0.06, x, y + h * 0.55, z + 0.07, frame)]
    if box:
        p += [B(w + 0.2, 0.2, 0.26, x, y - 0.26, z + 0.16, "woodd", r=0.04)] + [S(0.13, 0.11, 0.12, x - w / 2 + 0.08 + i * (w - 0.16) / 5, y - 0.12, z + 0.18, "leaf" if i % 2 else box, n=9) for i in range(6)]
    return p


SAGE = 1
LIT, UNLIT = ("#ffdca0", "#f6c98a"), "#4d5068"


def glazed(x, y, z, w, h, i, frame, across=2, down=2, sill=None):
    """A slim-framed window in a grown-up facade. About half of them glow at night, in two warm tones."""
    c = UNLIT if i * 7 % 5 in (1, 4) else LIT[i * 3 % 2]
    p = [B(w + 0.12, h + 0.12, 0.1, x, y - 0.06, z, frame, r=0), B(w, h, 0.1, x, y, z + 0.03, c, g="pane", r=0)]
    p += [B(0.035, h, 0.05, x - w / 2 + w * k / across, y, z + 0.075, frame, r=0) for k in range(1, across)] + [B(w, 0.035, 0.05, x, y + h * k / down, z + 0.075, frame, r=0) for k in range(1, down)]
    return p + ([B(w + 0.3, 0.09, 0.24, x, y - 0.15, z + 0.06, sill, r=0.01)] if sill else [])


def bulbs(a, b, y, z, sag, n, wire="dark"):
    """A string of lights from x=a to x=b."""
    pts = [[a + (b - a) * i / 8, y - sag * (1 - (i / 4 - 1) ** 2), z] for i in range(9)]
    p = [T(0.012, pts, wire)]
    for i in range(n):
        f = (i + 0.5) / n
        yy = y - sag * (1 - (2 * f - 1) ** 2)
        p.append(S(0.05, 0.055, 0.05, a + (b - a) * f, yy - 0.14, z, ["#fff1b8", "#ffd6e6", "#fff1b8", "#d9f0ff"][i % 4], n=8, g="glow"))
    return p


def pick(*ids):
    """The first of these that exists."""
    return next(i for i in ids if i in ITEMS)


def bathroom(id, bed, at, h, start, sees, col=0, tub="kit-tub", lamp="globe-pendant", more=()):
    """A bathroom behind the door in the bedroom: tub under the window, washbasin and mirror, a glass shower and the toilet. 4.2 x 5.2."""
    w, d = 4.2, 5.2
    items = [it(tub, -1.15, -d / 2 + ITEMS[tub]["size"][2] / 2 + 0.12, 0, col, id="tub"), it("kit-vanity", 0.45, -d / 2 + 0.26, 0, col, id="basin"), hung("kit-round-mirror", "back", 0.45, 1.7, col), it("kit-shower", -w / 2 + 0.45, 0.1, 1, col), it("kit-toilet", w / 2 - 0.34, -0.8, 3, col),
             it("kit-bath-mat", -0.75, -1.2, 0, col), hung("kit-towel-rail", "right", 0.35, 1.25, col), it("kit-stool-bath", 0.0, -1.75, 0, col), it(lamp, 0.1, -0.5, 0, 0), *more]
    if ITEMS[tub].get("surfaces"):
        items.append(onto("tub", "kit-tray", -0.05, col=col))
    return room(id, w, d, h, start, items, [], window=(-1.15, 1.85, 1.5, 1.2), kind="bath", at=at, sees=sees, inner=[(1.6, 0.8, 2.1, bed)])


def powder_room(id, to, at, h, start, col=0, lamp="globe-pendant"):
    """A tiny, dressed-up room for guests: washbasin, a good mirror and the toilet. 2.6 x 4.2."""
    w, d = 2.6, 4.2
    items = [it("kit-wall-basin", -0.62, -d / 2 + 0.2, 0, col), hung("kit-round-mirror", "back", -0.62, 1.75, col), it("kit-toilet", -w / 2 + 0.34, -0.4, 1, col), it("topiary", 1.0, -0.2, 0, 0), it(lamp, 0, 0, 0, 0), hung("quiet-ink-art", "right", 0.5, 1.85, 3), hung("kit-towel-rail", "left", 0.75, 1.2, col)]
    return room(id, w, d, h, start, items, [], kind="powder", at=at, inner=[(0.7, 0.8, 2.1, to)])


# ---------- The loft: a big old workshop floor, living room and kitchen, bedroom, balcony ----------
def loft():
    front = 2.6
    at = layout([("bath", 4.2, 5.2), None, ("living", 6.4, 5.2), ("kitchen", 4.6, 5.2), ("bed", 4.6, 5.2), ("balcony", 4.2, 4.4)], front, "living")
    (lx, lz), (bx, bz), (ox, oz) = at["living"], at["bed"], at["balcony"]
    gap = 0.75
    living = room("loft", 6.4, 5.2, 3.2, surf(wall=("loftbrick", 0), floor=("oldboards", 0), window=("steel", 0), curtain=("none", 0), door=("smooth", 3)), [
        it("quiet-rug", 0.75, -0.7, 0, 3), it("quiet-sectional", 0.66, -1.72, 0, 2), it("quiet-coffee", 0.75, -0.2, 0, 3, id="low"), it("quiet-tree", 2.72, -2.25, 0, 3), it("quiet-floor-lamp", -1.12, -2.3, 0, 1),
        it("quiet-bookcase", -3.0, 0.1, 1, 1), it("quiet-pendant", 0.75, -0.4, 0, 1), onto("low", "quiet-tray", 0.05, col=5), onto("low", "quiet-books", 0, n=1, col=5),
    ], [
        (1.0, 1.35, 1, [it("quiet-lounge", 2.35, 0.2, 3, 5), it("open-book"), it("quiet-basket", 2.9, 0.9, 3, 2)]),
        (-1.3, 1.35, 0, [it("quiet-console", 2.99, -1.05, 3, 5), it("record-player", col=2), it("quiet-branches", col=1), it("paris-gallery", -0.9, 0, wall="right", y=1.95, col=1)]),
    ], window=(0.6, 1.95, 2.9, 1.5), door=(-2.45, 1.0, 2.1), spawn=(-2.0, -1.2), kind="living", at=(lx, lz), gaps=[("right", gap, front, 2.45)])
    bed = room("loft-bed", 4.6, 5.2, 3.2, surf(wall=("loftbrick", 0), floor=("oldboards", 0), window=("steel", 0), curtain=("sheer", 0)), [
        it("quiet-rug", -0.6, 0.0, 0, 0), it("quiet-bed", -1.05, -1.46, 0, 3), it("quiet-nightstand", 0.45, -2.28, 0, 3, id="side"), onto("side", "quiet-table-lamp", col=4), it("quiet-dresser", 2.0, -0.55, 3, 3, id="chest"), onto("chest", "quiet-branches", 0.4, col=2), it("quiet-pendant", 0.1, 0.1, 0, 1),
    ], [
        (0.7, 0.5, 1, [it("quiet-lounge", -1.6, 0.28, 1, 5), it("quiet-books", col=5), it("quiet-ink-art", -1.05, 0, wall="back", y=1.95, col=3), it("perfume", col=4)]),
    ], window=(0.55, 1.75, 1.5, 1.5), kind="bed", at=(bx, bz), gaps=[("left", gap, front, 2.45), ("right", gap, front, 2.45)], inner=[(1.83, 0.8, 2.1, "loft-bath")])
    kitchen = room("loft-kitchen", 4.6, 5.2, 3.2, surf(wall=("loftbrick", 0), floor=("oldboards", 0), window=("steel", 0), curtain=("none", 0)), run(4.6, 5.2, -2.1, [
        ("kit-tall", 9), ("kit-panel-fridge", 9), ("kit-drawers", 9, "cook"), ("kit-sink", 9), ("kit-dishwasher", 9), ("kit-cooktop", 9)]) + [
        it("kit-island-small", 0, -0.2, 0, 9, id="isle"), it("kit-stool", -0.33, 0.45, 2, 9), it("kit-stool", 0.33, 0.45, 2, 9), hung("kit-hood", "back", 1.8, 2.15, 9),
        it("quiet-pendant", 0, -0.2, 0, 1), onto("isle", "fruit-bowl", -0.3), onto("isle", "quiet-books", 0.25, col=2), onto("cook", "quiet-tray", col=1),
    ], window=(0.45, 1.95, 1.35, 1.2), kind="kitchen", at=at["kitchen"], gaps=[("left", gap, front, 2.45), ("right", gap, front, 2.45)])
    bath = bathroom("loft-bath", "loft-bed", at["bath"], 3.2, surf(wall=("subwaytile", 1), floor=("littlehex", 3), window=("steel", 0), curtain=("none", 0)), "city", 4)
    out = room("loft-balcony", 4.2, 4.4, 2.6, surf(floor=("oldboards", 4)), [
        it("patio-sofa", 0.2, -1.75, 0, 5), it("long-planter", 1.85, 0.4, 3, 0), it("string-lights", 0.2, -1.1, 0, 0, lit=1), it("lemon-tree", 1.7, -1.8, 0, 0),
    ], [
        (0.4, 0.4, 2, [it("quiet-side", 0.25, -0.5, 0, 3), it("fruit-tray"), it("telescope", 1.7, -0.9, 0, 0), it("lantern-trio", -1.6, -1.75, 0, 0)]),
    ], at=(ox, oz), gaps=[("left", gap - (oz - lz), front, 2.45)], deck={"rails": ["back", "right"], "style": "steel"})

    x0, x1 = at["bath"][0] - 2.3, bx + 2.3 + WALL
    w = x1 - x0
    m = (x0 + x1) / 2
    wall, dark, stone = "#ece7de", "#3d3b3a", "#d6cec1"
    # Below: painted white brick, stone sills and tall steel windows.
    p = [B(w + 0.3, 7, 0.5, m, -7.24, 2.25, wall, g="brick", r=0), B(w + 0.5, 0.2, 0.7, m, -0.45, 2.3, stone, r=0.02), B(w + 0.4, 0.1, 0.6, m, -0.58, 2.3, dark, r=0.01), B(w + 0.4, 0.14, 0.62, m, -3.5, 2.28, stone, r=0.01)]
    n = round(w / 2.3)
    for i in range(n):
        x = x0 + 1.2 + i * (w - 2.4) / (n - 1)
        p += glazed(x, -3.0, 2.5, 1.5, 2.05, i, dark, 3, 4, stone) + glazed(x, -6.3, 2.5, 1.5, 2.2, i + 3, dark, 3, 4)
    # The end of the building on the left, and the roof behind the rooms with a water tower, a stair house and grasses.
    p += [B(3.0, 10.6, 5.4, x0 - 1.52, -7.2, -0.3, wall, g="brick", r=0), B(3.2, 0.2, 5.6, x0 - 1.52, 3.3, -0.3, stone, r=0.02)] + glazed(x0 - 1.4, 0.55, 2.42, 1.5, 1.9, 0, dark, 3, 4, stone)
    roof = [B(w + 3.2, 3.3, 3.2, m - 1.4, 0, -4.4, wall, g="brick", r=0), B(w + 3.4, 0.2, 3.4, m - 1.4, 3.3, -4.4, stone, r=0.02), B(2.0, 1.5, 1.2, 3.0, 3.5, -4.4, wall, g="brick", r=0), B(2.2, 0.1, 1.4, 3.0, 5.0, -4.4, dark, r=0.01)] + glazed(3.0, 3.75, -3.8, 1.3, 0.95, 0, dark, 3, 2)
    roof += [B(0.07, 0.8, 0.07, -1.6 + a, 3.5, -4.2 + b, dark, r=0) for a in (-0.4, 0.4) for b in (-0.4, 0.4)] + [C(0.66, 1.05, -1.6, 4.25, -4.2, "#8d6a4c", n=18, r=0.02), K(0.76, 0.45, -1.6, 5.3, -4.2, "#5c5652", n=18)] + [O(0.665, 0.014, -1.6, y, -4.2, dark, e=[90, 0, 0]) for y in (4.45, 4.8, 5.1)]
    roof += [B(3.0, 0.34, 0.5, 6.2, 3.5, -3.6, dark, r=0.02)] + [S(0.26, 0.3 + 0.08 * (i % 2), 0.24, 4.95 + i * 0.42, 3.86, -3.6, ["#8fa283", "#a9b493", "#7f957a"][i % 3], n=11) for i in range(7)]
    # Beams that hold the balcony.
    bal = [B(4.3, 0.16, 0.2, ox, -0.62, oz + 2.0, dark, r=0.02)] + [B(0.1, 0.62, 0.1, x, -1.2, oz + 2.0, dark, r=0) for x in (ox - 1.5, ox, ox + 1.5)]
    place("loft", "Loft", "h-loft", (x0 + 0.2, -front, ox + 2.1, front), living, [prop(p), prop(roof + fills(at, [("bath", 4.2)], 3.2, front)), prop(bal)],
          [door_tap(living), *window_taps(living, bed, kitchen, bath)], {"tall": 4.5, "wide": 4.1},
          {"start": {"at": [-2.2, -1.3]}, "door": {"at": [-2.45, -1.85]}})


# ---------- The penthouse: one great room with a wall of windows, a bedroom, and a roof terrace ----------
def penthouse():
    front = 2.8
    at = layout([("powder", 2.6, 4.2), None, ("bath", 4.2, 5.2), None, ("living", 7.4, 5.6), ("dining", 4.6, 5.6), ("kitchen", 4.6, 5.6), ("bed", 5.0, 5.6), ("roof", 6.6, 5.0)], front, "living")
    (lx, lz), (bx, bz), (ox, oz) = at["living"], at["bed"], at["roof"]
    gap = 0.95
    paris = dict(wall=("boiserie", 0), floor=("chevron", 0), window=("french", 0), curtain=("sheer", 0))
    living = room("penthouse", 7.4, 5.6, 3.6, surf(**paris, door=("smooth", 3)), [
        it("paris-rug", 0.75, -0.75, 0, 0), it("paris-sofa", 0.75, -2.3, 0, 0), it("paris-coffee", 0.75, -0.9, 0, 0, id="low"), it("paris-bergere", -0.85, -0.95, 1, 5), it("paris-bergere", 2.3, -0.95, 3, 5), it("paris-pouf", 0.75, 0.25, 0, 1),
        it("paris-fireplace", 3.47, -0.6, 3, 0, id="fire"), hung("paris-mirror", "right", -0.6, 2.05, 0), it("paris-floor-lamp", 2.3, -2.5, 0, 0), it("paris-urn", -1.0, -2.4, 0, 0), it("paris-chandelier", 0.75, -0.75, 0, 0),
        onto("low", "paris-flowers", -0.3), onto("low", "paris-tray", 0.25), onto("fire", "quiet-books", -0.5, col=5), onto("fire", "paris-flowers", 0.5, col=1),
    ], [
        (-2.0, 0.55, 0, [it("grand-piano", -2.75, 1.2, 0, 5), it("orchid", col=0), it("magazines", col=5)]),
        (0.9, 1.4, 1, [it("paris-bookcase", -3.45, -0.75, 1, 1), it("paris-pouf", 1.5, 0.35, 0, 1), it("open-book")]),
    ], window=(0.75, 2.0, 4.3, 2.2), door=(-2.75, 1.1, 2.2), spawn=(-2.2, -1.0), kind="living", at=(lx, lz), gaps=[("right", gap, front, 2.6)])
    bed = room("penthouse-bed", 5.0, 5.6, 3.6, surf(wall=("boiserie", 4), floor=("chevron", 0), window=("arch", 0), curtain=("sheer", 0)), [
        it("paris-rug", -0.9, -0.2, 0, 4), it("paris-bed", -1.0, -1.7, 0, 0), it("paris-nightstand", -2.2, -2.55, 0, 0, id="s-left"), it("paris-nightstand", 0.17, -2.55, 0, 0, id="s-right"), onto("s-left", "paris-table-lamp"), onto("s-right", "paris-table-lamp"),
        it("paris-commode", -2.22, -0.15, 1, 0, id="chest"), onto("chest", "paris-flowers", 0.3, col=1), hung("paris-mirror", "right", -0.6, 1.75, 0), it("paris-chandelier", 0.1, 0.0, 0, 0),
    ], [
        (0.6, 0.8, 1, [it("paris-chaise", 1.1, -0.75, 0, 2), it("quiet-books", col=5), it("paris-gallery", -0.15, 0, wall="left", y=1.95, col=0), it("jewel-box", col=4)]),
    ], window=(0.6, 1.95, 1.7, 2.0), kind="bed", at=(bx, bz), gaps=[("left", gap, front, 2.6), ("right", gap, front, 2.6)], inner=[(2.02, 0.8, 2.1, "penthouse-bath")])
    ways = [("left", gap, front, 2.6), ("right", gap, front, 2.6)]
    dining = room("penthouse-dining", 4.6, 5.6, 3.6, surf(**paris), [
        it("paris-rug", 0.4, -0.45, 0, 1), it("paris-dining", 0.4, -0.45, 0, 0, id="table"), *[it("paris-chair", x, z, r, 0) for x, z, r in ((0.0, -1.28, 0), (0.8, -1.28, 0), (0.0, 0.38, 2), (0.8, 0.38, 2), (1.6, -0.45, 3))],
        it("paris-commode", 0.55, -2.53, 0, 0, id="side"), it("paris-urn", 1.85, -2.4, 0, 0), it("paris-chandelier", 0.4, -0.45, 0, 0), onto("table", "paris-flowers"), onto("side", "paris-table-lamp", -0.35), onto("side", "paris-tray", 0.25), hung("paris-art", "left", -0.6, 1.95, 1),
    ], [], window=(0.55, 2.05, 2.2, 2.1), kind="dining", at=at["dining"], gaps=ways, inner=[(-1.6, 0.8, 2.1, "penthouse-powder")])
    kitchen = room("penthouse-kitchen", 4.6, 5.6, 3.6, surf(wall=("boiserie", 0), floor=("marbletile", 0), window=("french", 0), curtain=("none", 0)), run(4.6, 5.6, -2.25, [
        ("kit-panel-fridge", 1), ("kit-drawers", 1, "cook"), ("kit-range", 1), ("kit-drawers", 1, "tea"), ("kit-sink", 1), ("kit-dishwasher", 1)]) + [
        it("kit-island", 0, -0.35, 0, 1, id="isle"), *[it("kit-stool", x, 0.45, 2, 1) for x in (-0.6, 0, 0.6)], hung("kit-hood", "back", -0.3, 2.2, 1), hung("kit-upper", "back", -1.05, 2.0, 1), hung("kit-upper", "back", 0.45, 2.0, 1),
        it("paris-chandelier", 0, -0.35, 0, 0), onto("isle", "paris-flowers", 0.45, col=1), onto("isle", "macarons", -0.4, col=1), onto("cook", "herb-box"), onto("tea", "paris-tray"),
    ], [], window=(1.5, 1.95, 1.2, 1.3), kind="kitchen", at=at["kitchen"], gaps=ways)
    bath = bathroom("penthouse-bath", "penthouse-bed", at["bath"], 3.6, surf(wall=("boiserie", 0), floor=("marbletile", 0), window=("arch", 0), curtain=("none", 0)), "city", 5, "paris-tub", "paris-chandelier")
    powder = powder_room("penthouse-powder", "penthouse-dining", at["powder"], 3.6, surf(wall=("fanfare", 0), floor=("marblecheck", 0)), 7, "paris-chandelier")
    roof = room("penthouse-roof", 6.6, 5.0, 2.8, surf(floor=("oldboards", 4)), [
        it("hot-tub", -1.2, -0.8, 0, 4), it("string-lights", -1.2, -2.26, 0, 0, lit=1), it("string-lights", 1.8, -2.26, 0, 0, lit=1), it("topiary", -2.9, -2.15, 0, 0),
        it("patio-sofa", 1.8, -1.55, 0, 5), it("fire-bowl", 1.8, -0.2, 0, 4, lit=1), it("long-planter", 3.05, 0.6, 3, 0),
    ], [
        (0.6, 1.0, 2, [it("telescope", 2.9, -1.0, 0, 0), it("sun-lounger", -0.4, 1.0, 1, 5), it("sun-parasol", -1.35, 0.55, 0, 5), it("fruit-tray")]),
        (2.4, 1.0, 1, [it("lantern-trio", 0.55, -2.1, 0, 0), it("lemon-tree", 2.2, 1.5, 0, 0)]),
    ], at=(ox, oz), gaps=[("left", gap - (oz - lz), front, 2.6)], deck={"rails": ["back", "right"], "style": "bronze"})

    x0, x1 = at["powder"][0] - 1.5, ox + 3.5
    w, m = x1 - x0, (x0 + x1) / 2
    wall, pier, bronze, dark = "#e6dccb", "#d8ccb8", "#86684a", "#4a3f37"
    # Below: the top floors of a pale stone tower with bronze windows between flat piers.
    f = front - 0.35
    p = [B(w, 7.4, 0.5, m, -7.72, f, wall, r=0), B(w + 0.3, 0.1, 0.74, m, -0.42, f, bronze, r=0.01), B(w + 0.24, 0.24, 0.66, m, -0.66, f, "#f0e8da", r=0.02), B(w + 0.12, 0.1, 0.58, m, -0.86, f, pier, r=0.01), B(w + 0.1, 0.16, 0.6, m, -4.1, f, "#f0e8da", r=0.01)]
    n = round(w / 2.3)
    st = (w - 1.6) / (n - 1)
    for i in range(n):
        x = x0 + 0.8 + i * st
        p += glazed(x, -3.55, f + 0.23, 1.35, 2.35, i, bronze, 2, 3) + glazed(x, -7.0, f + 0.23, 1.35, 2.5, i + 2, bronze, 2, 3)
        p += [B(1.55, 0.55, 0.06, x, -4.02 + 0.02, f + 0.27, bronze, r=0)] if i % 2 else []
        if i < n - 1:
            p.append(B(0.34, 6.8, 0.16, x + st / 2, -7.72, f + 0.27, pier, r=0.01))
    # The left end of the building, and the roof over the rooms: a set-back lantern of bronze and glass with clipped trees.
    p += [B(2.6, 11.4, 5.4, x0 - 1.1, -7.72, 0, wall, r=0), B(2.8, 0.22, 5.6, x0 - 1.1, 3.66, 0, "#f0e8da", r=0.02), B(2.84, 0.06, 5.64, x0 - 1.1, 3.88, 0, bronze, r=0)] + glazed(x0 - 1.1, 0.5, 2.72, 1.3, 2.4, 0, bronze, 2, 3)
    rw = bx + 2.5 - x0 + 1.4
    rm = (x0 + bx + 2.5) / 2 - 0.6
    top = [B(rw, 3.6, 3.0, rm, 0, -4.7, wall, r=0), B(rw + 0.2, 0.22, 3.2, rm, 3.6, -4.7, "#f0e8da", r=0.02), B(rw + 0.24, 0.06, 3.24, rm, 3.82, -4.7, bronze, r=0)]
    top += [B(4.4, 0.3, 2.0, 0.4, 3.85, -4.8, pier, r=0.01), B(4.0, 1.5, 1.6, 0.4, 4.1, -4.8, dark, r=0), B(4.5, 0.14, 2.1, 0.4, 5.6, -4.8, bronze, r=0.01), B(2.2, 0.5, 1.1, 0.4, 5.74, -4.8, pier, r=0.01), B(2.4, 0.08, 1.3, 0.4, 6.24, -4.8, bronze, r=0.01)]
    top += [q for k in range(5) for q in glazed(0.4 + (k - 2) * 0.78, 4.25, -4.02, 0.66, 1.2, 0 if k % 2 else 2, bronze, 1, 1)]
    for x in (-10.5, -6.6, -2.9, 3.6, 7.2, 11.0, 14.6):
        top += [B(0.5, 0.45, 0.5, x, 3.85, -3.75, dark, r=0.02), C(0.035, 0.6, x, 4.2, -3.75, "#7a5f49", n=6), S(0.4, 0.4, 0.4, x, 5.0, -3.75, "#6f8f68", n=13)]
    place("penthouse", "Penthouse", "h-penthouse", (x0 + 0.2, -front, ox + 3.3, front), living, [prop(p), prop(top + fills(at, [("powder", 2.6), ("bath", 4.2)], 3.6, front))],
          [door_tap(living), *window_taps(living, bed, kitchen, dining, bath)], {"tall": 4.9, "wide": 4.3},
          {"start": {"at": [-2.4, -1.1]}, "door": {"at": [-2.75, -1.95]}})


# ---------- The beach house: grey shingles and white trim, bedroom, living room, and a deck with a pool by the sea ----------
def shingles(x, y, z, w, h, d, c="#cfc3b2", line="#b5a894"):
    """A wall of wooden shingles: a box with thin shadows between the rows."""
    n = max(2, round(h / 0.34))
    p = [B(w, h, d, x, y, z, c)]
    for i in range(1, n):
        p.append(B(w + 0.02, 0.035, d + 0.02, x, y + i * h / n, z, line))
    return p


def beach_outside(at, front, living, bed, kitchen, dining, bath, pool_at):
    """Everything round the beach house. Its rooms are in homes_dream.py."""
    (bx, bz), (lx, lz), (ox, oz) = at["bed"], at["living"], at["deck"]
    px, pz, pw, pd = pool_at
    x0, x1 = at["bath"][0] - 2.1 - 0.4, ox + 3.95
    hx1 = at["kitchen"][0] + 2.3 + WALL
    w, m = hx1 - x0, (x0 + hx1) / 2
    trim, sh, line = "white", "#cfc3b2", "#b5a894"
    # In front, under the floor: a low shingled wall, white boards, blue hydrangeas and sand.
    p = shingles(m, -1.6, front - 0.3, w, 1.3, 0.5) + [B(w + 0.2, 0.16, 0.66, m, -0.36, front - 0.24, trim, r=0.03)]
    p += [B(7.8, 1.25, 0.2, ox, -1.6, front - 0.34, "#e6d8c4")] + [B(7.9, 0.2, 0.16, ox, -0.42, front - 0.05, trim, r=0.02)] + [B(0.16, 1.2, 0.16, ox - 3.7 + i * 1.24, -1.6, front - 0.1, trim) for i in range(7)] + [B(7.8, 0.05, 0.06, ox, -0.8 - i * 0.3, front - 0.2, "#cdb99f") for i in range(3)]
    nb = round((x1 - x0) / 1.2)
    for i in range(nb + 1):
        x = x0 + 0.4 + i * (x1 - x0 - 0.8) / nb
        p += [S(0.42, 0.34, 0.36, x, -1.62, front + 0.25, "#8ba087" if i % 2 else "#9db097", n=11)] + [S(0.15, 0.14, 0.12, x + a, -1.25 + b, front + 0.42, ["#a9bcd2", "#fbf8f1", "#c3cfe0", "#fbf8f1"][(i + j) % 4], n=8) for j, (a, b) in enumerate(((-0.2, -0.05), (0.08, 0.05), (0.26, -0.14)))]
    p += [B(x1 - x0 + 16, 0.3, 7, (x0 + x1) / 2, -1.9, front + 3.2, "#f0e4cd")]
    # The left end of the house, and the roof behind: a long grey roof with two gables.
    p += shingles(x0 - 1.3, -1.6, -0.4, 2.6, 4.9, 5.2) + [B(2.8, 0.18, 5.4, x0 - 1.3, 3.3, -0.4, trim, r=0.03)] + panes(x0 - 1.2, 0.7, 2.22, 1.1, 1.5, box="#a9bcc3")
    top = shingles(m - 1.2, 0, -4.1, w + 2.6, 3.2, 2.4) + [B(w + 2.9, 0.18, 2.7, m - 1.2, 3.2, -4.1, trim, r=0.03), B(w + 2.7, 0.14, 2.6, m - 1.2, 3.75, -4.4, "#93979a", r=0.02, e=[24, 0, 0])]
    for gx in (bx - 0.2, lx + 0.7, at["kitchen"][0]):
        top += [F("tri", 3.5, 1.9, 0.5, gx, 4.25, -3.1, trim, n=1, e=[0, 0, 180]), F("tri", 2.9, 1.5, 0.56, gx, 4.2, -3.1, sh, n=1, e=[0, 0, 180]), S(0.36, 0.36, 0.1, gx, 3.72, -2.86, trim, n=18), S(0.27, 0.27, 0.1, gx, 3.81, -2.8, "#b9dcea", n=18)]
    top += [B(0.7, 1.7, 0.6, -2.4, 3.6, -4.5, "#e7cfc0"), B(0.84, 0.14, 0.74, -2.4, 5.2, -4.5, trim)]
    # Behind the deck: dunes with grass, a striped umbrella, a little fence down to the sea.
    out = [B(26, 0.4, 7.5, ox + 5, -1.3, -6.6, "#f0e4cd")] + [S(a, b, 1.1, ox + x, -1.1, z, c, n=16) for x, z, a, b, c in ((-3.2, -4.6, 2.4, 0.8, "#f6eddb"), (1.6, -5.2, 3.0, 0.7, "#eadcc0"), (6.6, -4.4, 3.0, 1.0, "#f6eddb"), (11, -5.5, 3.4, 1.2, "#eadcc0"))]
    for i in range(15):
        x, z = ox - 3.4 + i * 0.95 + math.sin(i * 7) * 0.3, -4.0 - (i * 5 % 4) * 0.35
        out += [K(0.045, 0.75 + 0.2 * (j % 3), x + (j - 2) * 0.09, -0.55, z, ["#b3bd95", "#96a680", "#cfd0a8"][(i + j) % 3], n=4, e=[0, 0, (2 - j) * 11]) for j in range(5)]
    out += [C(0.04, 2.0, ox + 3.6, -0.9, -6.6, "white", n=6)] + [D(1.05, 0.55, 1.05, ox + 3.6, 0.8, -6.6, c, n=6, az=[i * 45, i * 45 + 45]) for i, c in enumerate(["#e3d2b6", "#fffaf2"] * 4)] + [B(0.8, 0.1, 1.5, ox + 2.6, -0.85, -6.4, "#6fcbe8", r=0.03)]
    pool = [B(pw + 0.5, 0.09, 0.25, 0, 0, s * (pd / 2 + 0.125), "#fff6ea", r=0.03) for s in (-1, 1)] + [B(0.25, 0.09, pd, s * (pw / 2 + 0.125), 0, 0, "#fff6ea", r=0.03) for s in (-1, 1)]
    # The far inside wall of the pool, seen through the water: little tiles and a pale step.
    pool += [B(pw, 0.012, 0.3, 0, 0, -pd / 2 + 0.15, "#d9f6fb")] + [B(0.2, 0.016, 0.1, -pw / 2 + 0.15 + i * 0.3, 0, -pd / 2 + 0.1, ["#6fcbe8", "#fbf6ec", "#a9d3dc", "#fbf6ec"][i % 4]) for i in range(round(pw / 0.3))]
    pool += [B(pw, 0.008, pd - 0.3, 0, 0, 0.15, "#7fdcee"), B(0.7, 0.014, pd - 0.3, -pw / 2 + 0.35, 0, 0.15, "#b4eef6"), B(0.35, 0.02, pd - 0.3, -pw / 2 + 0.175, 0, 0.15, "#d9f6fb")]
    pool += [T(0.03, [[pw / 2 - 0.5 + dx, 0.0, pd / 2 - 0.12], [pw / 2 - 0.5 + dx, 0.62, pd / 2 - 0.08], [pw / 2 - 0.5 + dx, 0.7, pd / 2 + 0.12], [pw / 2 - 0.5 + dx, 0.6, pd / 2 + 0.3], [pw / 2 - 0.5 + dx, 0.05, pd / 2 + 0.32]], "#dfe6f2") for dx in (-0.2, 0.2)]
    place("beachhouse", "Beach house", "h-beach", (x0 + 0.4, -front, ox + 3.9, front), living,
          [prop(p), prop(top + fills(at, [("bath", 4.2)], 3.2, front)), prop(out), {"parts": rnd(pool), "at": [ox + px, oz + pz], "block": False, "shadow": False, "id": "pool"}],
          [door_tap(living), *window_taps(living, bed, kitchen, dining, bath), {"id": "pool", "label": "Float", "icon": "pool", "at": [ox + px, 0, oz + pz], "box": [pw, 0.25, pd], "stand": [ox + px - 0.3, oz + pz + pd / 2 + 0.6], "act": "float"}],
          {"tall": 4.5, "wide": 4.1}, {"start": {"at": [-1.9, -1.1]}, "door": {"at": [-2.3, -1.85]}},
          [{"at": [ox + px, 0.7, oz + pz + 0.4], "col": "#7fdcff", "r": 3.4}])


# ---------- The cottage: bedroom, living room with a kitchen, and a garden where things grow ----------
PLOTS = [(-0.15 + i * 1.12, z) for z in (-2.08, -0.4) for i in range(3)]  # the same order as the beds in the save


def cottage():
    front = 2.6
    at = layout([("bath", 4.2, 5.2), None, ("bed", 4.4, 5.2), ("living", 6.2, 5.2), ("kitchen", 5.6, 5.2), ("garden", 7.8, 5.2)], front, "living")
    (bx, bz), (lx, lz), (ox, oz) = at["bed"], at["living"], at["garden"]
    gap = 0.75
    bed = room("cottage-bed", 4.4, 5.2, 2.9, surf(wall=("garden", 0), floor=("oldboards", 0), window=("round", 0), curtain=("none", 0)), [
        it("paris-rug", -0.55, -0.1, 0, 2), it("paris-bed", -1.05, -1.5, 0, 1), it("paris-nightstand", 0.12, -2.33, 0, 1, id="side"), onto("side", "paris-table-lamp", col=0), it("hydrangea", 0, 0, 0, 0, on="sill"), it("globe-pendant", 0.2, 0.0, 0, 0),
    ], [
        (0.7, 0.55, 0, [it("paris-commode", 1.94, -0.7, 3, 1), it("paris-flowers", col=1), it("quiet-books", col=2), it("paris-art", -1.05, 0, wall="left", y=1.75, col=3)]),
    ], window=(0.5, 1.7, 1.2, 1.2), at=(bx, bz), gaps=[("right", gap, front, 2.2)], sees="country", kind="bed", inner=[(1.7, 0.8, 2.05, "cottage-bath")])
    kitchen = room("cottage-kitchen", 5.6, 5.2, 2.9, surf(wall=("beadboard", 0), floor=("oldboards", 2), window=("lattice", 0), curtain=("cafe", 1)), run(5.6, 5.2, -2.7, [
        ("kit-fridge", 1), ("kit-drawers", 1, "cook"), ("kit-sink", 1), ("kit-base", 1, "tea"), ("kit-range", 1), ("kit-base", 1, "pie"), ("kit-tall", 1)]) + [
        hung("kit-hood", "back", 0.75, 2.1, 1), hung("kit-upper", "back", 1.5, 1.85, 1), onto("pie", "berry-pie"),
        it("paris-rug", 0, 0.0, 0, 2), it("quiet-dining", 0, 0.0, 0, 1, id="table"), *[it("paris-chair", x, z, r, 2) for x, z, r in ((-0.45, -0.82, 0), (0.45, -0.82, 0), (-0.45, 0.82, 2), (0.45, 0.82, 2))],
        it("globe-pendant", 0, 0, 0, 0), onto("table", "bread-basket", -0.3), onto("table", "paris-flowers", 0.35, col=1), onto("tea", "herb-box"), onto("cook", "quiet-tray", col=2),
    ], [], window=(-0.85, 1.75, 1.7, 1.15), kind="kitchen", at=at["kitchen"], gaps=[("left", gap, front, 2.2), ("right", gap, front, 2.2)], sees="country")
    bath = bathroom("cottage-bath", "cottage-bed", at["bath"], 2.9, surf(wall=("halftile", 1), floor=("hexflower", 0), window=("lattice", 0), curtain=("cafe", 1)), "country", 3, "paris-tub")
    living = room("cottage", 6.2, 5.2, 2.9, surf(wall=("beadboard", 0), floor=("oldboards", 2), window=("lattice", 0), curtain=("cafe", 1), door=("smooth", 5)), [
        it("paris-rug", 0.8, -0.7, 0, 2), it("paris-sofa", 0.8, -2.1, 0, 1), it("quiet-coffee", 0.8, -0.8, 0, 2, id="low"), it("quiet-side", -0.6, -2.3, 0, 2, id="side"), onto("side", "paris-table-lamp", col=0), it("quiet-basket", 2.8, 0.2, 3, 2),
        it("wood-stove", 2.7, -1.0, 3, 5), it("globe-pendant", 0.8, -0.6, 0, 0), onto("low", "paris-flowers", 0, col=1), onto("low", "quiet-books", 0, n=1, col=2),
    ], [
        (-1.3, 1.4, 1, [it("ladder-shelf", -2.85, -0.7, 1, 0), it("book-row", col=4), it("photo-frame"), it("paris-gallery", -0.9, 0, wall="left", y=1.75, col=3)]),
        (1.0, 1.4, 0, [it("rocking-chair", -0.95, -0.7, 1, 1), it("open-book"), it("hydrangea", on="sill", col=0)]),
    ], window=(0.9, 1.75, 1.9, 1.2), door=(-2.2, 1.0, 2.1), spawn=(-1.8, -1.0), at=(lx, lz), gaps=[("left", gap, front, 2.2), ("right", gap, front, 2.2)], sees="country", kind="living")
    cx = PLOTS[1][0]
    garden = room("cottage-garden", 7.8, 5.2, 2.6, surf(floor=("lawn", 0)), [
        it("lemon-tree", -3.35, -2.05, 0, 0), it("rocking-chair", -2.35, -1.75, 0, 0), it("patio-table", -1.6, -2.0, 0, 0), it("tea-set", 0, 0, 0, 0, 0.42, on="s3"), it("lantern-trio", 3.4, 2.1, 0, 0, lit=1),
    ], [
        (-1.1, 1.2, 0, [it("long-planter", 3.45, 0.9, 3, 0), it("string-lights", -2.3, -2.25, 0, 0)]),
        (1.4, 1.6, 1, [it("toadstool", 2.5, 1.9, 0, 1), it("fern-stand", -0.6, 2.0, 0, 0), it("milk-can", 0.4, 2.1, 0, 0)]),
    ], at=(ox, oz), gaps=[("left", gap, front, 2.2)], deck={"rails": ["back", "right"], "style": "picket"}, wet=[(cx, z, 3.6, 0.8) for z in (-2.08, -0.4)], keep=[(cx, -1.24, 3.6, 0.8), (cx, 0.42, 3.4, 0.7)], sees="country")

    x0, x1 = at["bath"][0] - 2.1 - 0.4, ox + 3.95
    hx1 = at["kitchen"][0] + 2.8 + WALL
    w, m = hx1 - x0, (x0 + hx1) / 2
    CR, TH, TH2, ST = "#fff3df", "#d9a866", "#c48f50", ["#cfc4dc", "#c3b7d3", "#ddd3e6"]
    # In front, under the floor: a wall of round stones with flowers, and the edge of the garden.
    p = [B(w, 1.3, 0.4, m, -1.6, front - 0.3, "#b9adca")] + [B(w + 0.2, 0.16, 0.66, m, -0.36, front - 0.24, "white", r=0.03)]
    for j in range(3):
        n = round(w / 0.62)
        p += [B(0.56 + 0.05 * ((i * 7 + j) % 3), 0.33, 0.16, x0 + 0.35 + (i + 0.5 * (j % 2)) * (w - 0.7) / n, -1.48 + j * 0.36, front - 0.12, ST[(i * 5 + j) % 3], r=0) for i in range(n + (0 if j % 2 else 1))]
    p += [B(7.8, 1.25, 0.3, ox, -1.55, front - 0.3, "#8a6250", r=0.04), B(7.86, 0.14, 0.34, ox, -0.36, front - 0.24, "grass", r=0.04)] + [S(0.12 + 0.04 * (i % 3), 0.09, 0.08, ox - 3.6 + i * 0.52, -1.0 + 0.3 * ((i * 7) % 3), front - 0.14, ["#a37b66", "#cfc4dc", "#9b7460"][i % 3], n=6) for i in range(15)]
    nb = round((x1 - x0) / 1.25)
    for i in range(nb + 1):
        x = x0 + 0.4 + i * (x1 - x0 - 0.8) / nb
        p += [S(0.42, 0.32, 0.36, x, -1.62, front + 0.25, "hedge" if i % 2 else "tree", n=8)] + [S(0.13, 0.12, 0.11, x + a, -1.27 + b, front + 0.42, ["#ff8fb8", "#ffffff", "#ffd95e", "#cdb1ff"][(i + j) % 4], n=6) for j, (a, b) in enumerate(((-0.2, -0.05), (0.08, 0.05), (0.26, -0.14)))]
    p += [B(x1 - x0 + 16, 0.3, 7, (x0 + x1) / 2, -1.9, front + 3.2, "grass")]
    # The left end of the house, and the big thatched roof behind.
    p += [B(2.4, 4.6, 5.0, x0 - 1.2, -1.6, -0.3, CR, r=0.05), B(2.5, 0.8, 5.1, x0 - 1.2, -1.6, -0.3, ST[0], r=0.06)] + panes(x0 - 1.15, 0.7, 2.18, 1.0, 1.2, box="#ff8fb8") + [B(0.3, 1.25, 0.06, x0 - 1.15 + s * 0.82, 0.68, 2.24, "#7fa6e8", r=0.03) for s in (-1, 1)] + [B(2.9, 0.5, 5.6, x0 - 1.2, 2.95, -0.3, TH, r=0.18)]
    top = [B(w + 2.6, 3.2, 2.0, m - 1.1, 0, -4.1, CR)] + [B(w + 3.3, 0.42, 2.0, m - 1.1, 2.98 + i * 0.52, -3.35 - i * 0.62, TH if i % 2 == 0 else TH2, r=0.17, e=[36, 0, 0]) for i in range(3)] + [B(w + 3.2, 0.4, 0.8, m - 1.1, 4.62, -5.1, TH2, r=0.18)]
    for gx in (bx + 0.2, lx + 1.2, at["kitchen"][0] + 0.6):
        top += [B(1.3, 1.0, 1.0, gx, 3.2, -2.9, CR), F("tri", 1.3, 0.66, 1.0, gx, 4.44, -2.9, CR, n=1, e=[0, 0, 180])] + [B(1.24, 0.2, 1.4, gx + s * 0.45, 4.38, -2.85, TH2, e=[0, 0, -s * 45], r=0.08) for s in (-1, 1)] + [F("heart", 0.2, 0.19, 0.04, gx, 4.42, -2.37, "#ff8fb8"), B(0.74, 0.7, 0.08, gx, 3.42, -2.4, "white"), B(0.58, 0.54, 0.08, gx, 3.5, -2.37, "#ffdf9a", g="pane"), B(0.045, 0.54, 0.05, gx, 3.5, -2.33, "white")]
    top += [B(0.72, 1.9, 0.62, -2.2, 3.6, -4.6, "#d98a78", g="brick"), B(0.88, 0.14, 0.78, -2.2, 5.45, -4.6, "white"), C(0.17, 0.3, -2.2, 5.55, -4.6, "#c9745f")]
    # Behind the picket fence: a meadow with an apple tree, bushes, bee houses and tall flowers.
    out = [B(30, 0.4, 9, ox + 6, -0.85, -7.2, "grass")] + [S(a, b, 1.3, ox + x, -0.75, z, c, n=16) for x, z, a, b, c in ((-3.0, -7.4, 3.0, 0.7, "grass2"), (3.6, -8.2, 3.6, 0.8, "grass2"), (9.5, -6.8, 3.0, 0.7, "grass2"))]
    for tx, tz, k in ((-2.3, -5.6, 1.0), (5.4, -6.2, 1.15), (9.4, -4.6, 0.95)):
        out += [C(0.17 * k, 1.5 * k, ox + tx, -0.5, tz, "woodd", top=0.11 * k)] + [S(a * k, a * 0.86 * k, a * 0.9 * k, ox + tx + x * k, -0.5 + y * k, tz + z * k, c, n=10) for x, y, z, a, c in ((0, 1.6, 0, 0.85, "tree"), (-0.62, 1.35, 0.15, 0.58, "tree2"), (0.62, 1.4, 0.1, 0.6, "tree"), (0.1, 1.2, 0.45, 0.52, "tree2"))] + [S(0.09, 0.09, 0.09, ox + tx + math.sin(i * 2.4) * 0.8 * k, -0.5 + (1.65 + 0.5 * math.cos(i * 1.7)) * k, tz + 0.75 * k, "blossom", n=6) for i in range(8)]
    for i, (c, x) in enumerate((("#ffd95e", 1.7), ("#8fc9f2", 2.7))):
        out += [B(0.62, 0.1, 0.56, ox + x, -0.45, -4.3, "wood"), B(0.54, 0.34, 0.48, ox + x, -0.35, -4.3, c, r=0.03), B(0.54, 0.34, 0.48, ox + x, 0.0, -4.3, "white", r=0.03), B(0.64, 0.09, 0.58, ox + x, 0.34, -4.3, "roof", r=0.03), B(0.24, 0.045, 0.03, ox + x, -0.27, -4.05, "dark")]
    for i in range(26):
        x, z = ox - 3.5 + i * 0.46 + math.sin(i * 7) * 0.2, -3.15 - (i * 5 % 4) * 0.28
        if 1.2 < x - ox < 3.2 and z < -3.5:
            continue
        h = 0.55 + 0.35 * ((i * 7) % 5) / 5
        out += [C(0.016, h, x, -0.45, z, "leaf", n=5), S(0.09, 0.09, 0.07, x, -0.45 + h, z, ["#ff8fb8", "#ffd95e", "#ffffff", "#cdb1ff", "#ff7a6b"][i % 5], n=6), K(0.05, 0.4, x + 0.08, -0.45, z, "hedge", n=4, e=[0, 0, -14])]
    beds = []
    for z in (-2.08, -0.4):
        beds += [B(3.5, 0.24, 0.07, cx, 0, z + s * 0.36, "wood", r=0.025) for s in (-1, 1)] + [B(0.07, 0.24, 0.79, cx + s * 1.72, 0, z, "wood", r=0.025) for s in (-1, 1)] + [B(0.05, 0.22, 0.7, cx + s * 0.56, 0, z, "woodl", r=0.02) for s in (-1, 1)] + [B(3.4, 0.17, 0.68, cx, 0, z, "#8a6250", r=0.03)] + [B(0.1, 0.32, 0.1, cx + s * 1.72, 0, z + q * 0.36, "woodd", r=0.03) for s in (-1, 1) for q in (-1, 1)]
    beds = [{**q, "p": [q["p"][0] + ox, q["p"][1], q["p"][2] + oz]} for q in beds]
    place("cottage", "Cottage", "h-cottage", (x0 + 0.4, -front, ox + 3.9, front), living,
          [prop(p), prop(top + fills(at, [("bath", 4.2)], 2.9, front)), prop(out), prop(beds)],
          [door_tap(living), *window_taps(living, bed, kitchen, bath)] + [{"id": f"bed{i + 1}", "label": "Garden bed", "at": [ox + x, 0.12, oz + z], "box": [1.05, 0.55 if i > 2 else 1.0, 0.78], "stand": [ox + x, oz + z + (0.84 if i < 3 else 0.78)], "act": "bed"} for i, (x, z) in enumerate(PLOTS)],
          {"tall": 4.4, "wide": 4.0}, {"start": {"at": [-1.8, -1.1]}, "door": {"at": [-2.2, -1.85]}})


# ---------- The bungalow: one long low house with a very big living room, seven rooms, and a terrace with a pool ----------
def bungalow():
    front, h, gap, gh = 2.8, 3.6, 0.95, 2.7
    at = layout([("powder", 2.6, 4.2), None, ("bath", 4.8, 5.2), ("bed", 5.2, 5.6), ("living", 8.0, 5.6), ("dining", 4.8, 5.6), ("kitchen", 5.2, 5.6), ("patio", 8.4, 5.6)], front, "living")
    (lx, lz), (ox, oz) = at["living"], at["patio"]
    ways = [("left", gap, front, gh), ("right", gap, front, gh)]
    plaster, wood, stone = ("limewash", 0), ("oakbone", 1), ("travertile", 1)
    living = room("bungalow", 8.0, 5.6, h, surf(wall=plaster, floor=wood, window=("slim", 3), curtain=("sheer", 0), door=("smooth", 2)), [
        it("quiet-rug", 1.15, -0.5, 0, 0), it("quiet-curved-sofa", 1.15, -2.1, 0, 0), it("quiet-coffee", 1.15, -0.7, 0, 0, id="low"), it("quiet-lounge", -0.98, -1.05, 1, 1), it("quiet-lounge", -0.98, -0.1, 1, 1), it("quiet-ottoman", 0.45, 0.65, 0, 1), it("quiet-ottoman", 1.5, 0.65, 0, 1),
        it("quiet-fireplace", 3.72, -0.9, 3, 0, id="fire"), it("quiet-tree", 3.35, -2.45, 0, 0), it("quiet-floor-lamp", -0.76, -2.5, 0, 0), it("quiet-basket", 3.7, 0.45, 3, 0), it("quiet-pendant", 0.95, -0.7, 0, 0),
        onto("low", "quiet-tray", 0.05), onto("low", "quiet-books", 0, n=1), onto("fire", "quiet-books", -0.55), onto("fire", "paris-flowers", 0.55, col=1), hung("quiet-ink-art", "right", -0.9, 2.25, 3),
        it("quiet-console", -3.81, -0.75, 1, 0, id="hall"), onto("hall", "quiet-table-lamp", -0.45), onto("hall", "quiet-branches", 0.35), hung("quiet-art", "left", -0.75, 2.05, 0),
    ], [
        (2.5, 1.6, 1, [it("grand-piano", -2.0, 1.5, 0, 5), it("magazines", col=5), it("orchid")]),
    ], window=(1.2, 1.95, 4.2, 2.5), door=(-3.1, 1.15, 2.4), spawn=(-2.4, -1.0), kind="living", at=(lx, lz), gaps=ways, sees="garden", inner=[(-1.75, 0.85, 2.2, "bungalow-powder")])
    dining = room("bungalow-dining", 4.8, 5.6, h, surf(wall=plaster, floor=wood, window=("slim", 3), curtain=("sheer", 0)), [
        it("quiet-rug", 0, -0.5, 0, 1), it("quiet-dining", 0, -0.5, 0, 2, id="table"), *[it("quiet-dining-chair", x, z, r, 0) for x, z, r in ((-0.5, -1.25, 0), (0.5, -1.25, 0), (-0.5, 0.25, 2), (0.5, 0.25, 2), (-1.35, -0.5, 1), (1.35, -0.5, 3))],
        it("quiet-sideboard", -1.35, -2.54, 0, 2, id="side"), it("quiet-pendant", 0, -0.5, 0, 0), onto("table", "quiet-branches"), onto("side", "quiet-table-lamp", -0.65), onto("side", "quiet-tray", 0.1), onto("side", "quiet-books", 0.6), it("quiet-tree", 1.9, -2.45, 0, 0), hung("quiet-ink-art", "back", -1.35, 1.8, 0),
    ], [], window=(0.8, 1.9, 1.9, 2.4), kind="dining", at=at["dining"], gaps=ways, sees="garden")
    kitchen = room("bungalow-kitchen", 5.2, 5.6, h, surf(wall=plaster, floor=stone, window=("slim", 3), curtain=("none", 0)), run(5.2, 5.6, -2.55, [
        ("kit-tall", 3), ("kit-panel-fridge", 3), ("kit-drawers", 3, "tea"), ("kit-range", 3), ("kit-drawers", 3, "cook"), ("kit-sink", 3), ("kit-dishwasher", 3, "last")]) + [
        it("kit-island", 0, -0.35, 0, 3, id="isle"), *[it("kit-stool", x, 0.45, 2, 3) for x in (-0.6, 0, 0.6)], hung("kit-hood", "back", 0, 2.2, 3), hung("kit-upper", "back", -0.75, 2.0, 3),
        it("quiet-pendant", -0.5, -0.35, 0, 0), it("quiet-pendant", 0.5, -0.35, 0, 0), onto("isle", "fruit-bowl", -0.45), onto("isle", "quiet-branches", 0.45), onto("tea", "quiet-tray"), onto("cook", "herb-box"),
    ], [], window=(1.65, 1.95, 1.5, 1.4), kind="kitchen", at=at["kitchen"], gaps=ways, sees="garden")
    bed = room("bungalow-bed", 5.2, 5.6, h, surf(wall=plaster, floor=wood, window=("slim", 3), curtain=("sheer", 0)), [
        it("quiet-bed", -0.75, -1.69, 0, 0), it("quiet-nightstand", -2.25, -2.5, 0, 0, id="s-left"), it("quiet-nightstand", 0.74, -2.5, 0, 0, id="s-right"), onto("s-left", "quiet-table-lamp"), onto("s-right", "quiet-table-lamp"), it("quiet-rug", -0.75, -0.2, 0, 1),
        it("quiet-bench", -0.75, -0.3, 0, 0), it("quiet-lounge", 1.85, -2.1, 3, 5), it("quiet-dresser", 2.32, -0.6, 3, 0, id="chest"), onto("chest", "quiet-branches", -0.4), onto("chest", "jewel-box", 0.3), it("quiet-mirror", -2.46, -0.3, 1, 0), hung("quiet-art", "back", -0.8, 2.2, 0), it("quiet-pendant", 0.1, 0.2, 0, 0),
    ], [], window=(1.45, 1.9, 1.9, 2.4), kind="bed", at=at["bed"], gaps=ways, sees="garden")
    bath = room("bungalow-bath", 4.8, 5.2, h, surf(wall=plaster, floor=stone, window=("slim", 3), curtain=("none", 0)), [
        it("kit-tub", -1.15, -1.95, 0, 0, id="tub"), onto("tub", "kit-tray", -0.05), it("kit-stool-bath", 0.0, -1.55, 0, 1), it("kit-double-vanity", 1.35, -2.32, 0, 1, id="basin"), hung("kit-bath-mirror", "back", 0.95, 1.7, 1), hung("kit-bath-mirror", "back", 1.75, 1.7, 1), onto("basin", "soap-set"),
        it("kit-shower", -1.95, 0.0, 1, 1), it("kit-toilet", -2.06, 1.5, 1, 0), it("kit-bath-mat", 1.35, -1.55, 0, 0), it("kit-towel-ladder", 0.12, -2.4, 0, 0), it("quiet-tree", 1.88, -0.7, 0, 0), it("quiet-pendant", 0.2, -0.4, 0, 0), hung("quiet-ink-art", "right", -0.5, 1.9, 0),
    ], [], window=(-1.15, 2.0, 1.9, 2.0), kind="bath", at=at["bath"], gaps=[("right", gap - (at["bath"][1] - lz), front, gh)], sees="garden")
    powder = powder_room("bungalow-powder", "bungalow", at["powder"], h, surf(wall=("garden", 4), floor=("marblecheck", 0)), 2, "quiet-pendant")
    px, pz, pw, pd = 1.2, -1.05, 4.8, 2.4
    patio = room("bungalow-patio", 8.4, 5.6, 2.8, surf(floor=("slabs", 0)), [
        it("sun-lounger", -2.0, -1.6, 0, 5), it("sun-lounger", -3.75, -1.6, 0, 5), it("sun-parasol", -2.88, -2.3, 0, 5), it("quiet-side", -2.88, -1.2, 0, 0, id="table"), onto("table", "fruit-tray"),
        it("long-planter", 3.95, 1.7, 3, 0), it("lantern-trio", 0.4, 2.4, 0, 0)
    ], [(-0.6, 1.7, 0, [it("garden-daybed", 1.2, 1.9, 0, 1), it("bbq-grill", 3.0, 2.3, 0, 1)])], at=(ox, oz), gaps=[("left", gap, front, gh)], deck={"rails": ["back", "right"], "style": "bronze"}, wet=[(px, pz, pw + 0.5, pd + 0.5)], sees="garden")

    x0, x1 = at["powder"][0] - 1.5, ox + 4.3
    hx1 = at["kitchen"][0] + 2.6 + WALL
    w, m = hx1 - x0, (x0 + hx1) / 2
    wall, trim, roof_, roof2, st = "#f6eee2", "white", "#8b8794", "#77727f", ["#d8cfc4", "#cabfb2", "#e4dcd2"]
    # In front, under the floor: a low wall of pale stone, clipped hedges and white flowers, and the lawn.
    p = [B(w, 1.3, 0.4, m, -1.6, front - 0.3, "#bfb4a8"), B(w + 0.2, 0.16, 0.66, m, -0.36, front - 0.24, trim, r=0.03)]
    for j in range(3):
        n = round(w / 0.95)
        p += [B(0.86 + 0.05 * ((i * 7 + j) % 2), 0.35, 0.14, x0 + 0.5 + (i + 0.5 * (j % 2)) * (w - 0.95) / n, -1.5 + j * 0.375, front - 0.12, st[(i * 5 + j) % 3], r=0) for i in range(n + (0 if j % 2 else 1))]
    p += [B(8.4, 1.25, 0.3, ox, -1.6, front - 0.3, "#efe7dc"), B(8.5, 0.14, 0.4, ox, -0.36, front - 0.2, trim, r=0.02)]
    n = round((x1 - x0) / 2.1)
    for i in range(n):
        x = x0 + (i + 0.5) * (x1 - x0) / n
        p += [B((x1 - x0) / n - 0.12, 0.55, 0.6, x, -1.62, front + 0.35, "hedge", r=0.12)] + [S(0.13, 0.12, 0.12, x - 0.8 + k * 0.32, -1.1 + 0.05 * (k % 2), front + 0.62, ["#ffffff", "#fff3ea", "#f7d9dc"][(i + k) % 3], n=7) for k in range(6)]
    p += [B(x1 - x0 + 16, 0.3, 7, (x0 + x1) / 2, -1.9, front + 3.2, "grass")]
    # The left end of the house, and the low wide roof behind with a stone chimney.
    p += [B(2.4, 5.4, 5.2, x0 - 1.2, -1.6, -0.2, wall), B(2.42, 1.0, 5.24, x0 - 1.2, -1.6, -0.2, st[0]), B(3.2, 0.3, 6.0, x0 - 1.2, 3.75, -0.2, trim, r=0.04), B(3.3, 0.24, 6.1, x0 - 1.2, 4.0, -0.2, roof_, r=0.05)] + panes(x0 - 1.2, 0.5, 2.42, 1.1, 2.0)
    crown = [B(w + 2.6, 3.7, 2.4, m - 1.1, 0, -4.35, wall), B(w + 3.4, 0.26, 3.2, m - 1.1, 3.7, -4.2, trim, r=0.04)]
    crown += [B(w + 3.5 - i * 0.7, 0.3, 1.3, m - 1.1, 3.93 + i * 0.3, -3.35 - i * 0.72, roof_ if i % 2 == 0 else roof2, r=0.05, e=[22, 0, 0]) for i in range(4)]
    crown += [B(1.3, 2.6, 0.9, 3.0, 3.6, -4.6, st[0])] + [B(0.4, 0.24, 0.06, 2.6 + (i % 3) * 0.4 + 0.1 * (i // 3 % 2) - 0.05, 4.3 + (i // 3) * 0.28, -4.12, st[1 + i % 2], r=0) for i in range(15)] + [B(1.5, 0.16, 1.1, 3.0, 6.15, -4.6, trim, r=0.03)]
    # Behind the terrace: a clipped hedge, cypresses and two olive trees on the lawn.
    out = [B(30, 0.4, 9, ox + 8, -0.85, -7.6, "grass"), B(9.6, 1.5, 0.7, ox + 0.4, -0.5, -3.9, "hedge", r=0.12)]
    for i, x in enumerate((-3.6, -2.3, 3.6, 4.9)):
        out += [C(0.09, 0.6, ox + x, -0.4, -5.0, "woodd", n=7), K(0.52, 3.6 + 0.35 * (i % 2), ox + x, 0.1, -5.0, "hedge", n=9)]
    for tx, tz, k in ((0.2, -6.0, 1.15), (7.4, -5.4, 1.0)):
        out += [C(0.17 * k, 1.5 * k, ox + tx, -0.5, tz, "woodd", top=0.11 * k)] + [S(a * k, a * 0.8 * k, a * 0.9 * k, ox + tx + x * k, -0.5 + y * k, tz + z * k, c, n=10) for x, y, z, a, c in ((0, 2.0, 0, 0.95, "tree"), (-0.72, 1.7, 0.15, 0.62, "tree2"), (0.72, 1.75, 0.1, 0.66, "tree"), (0.1, 1.55, 0.45, 0.56, "tree2"))]
    rim = "#efe6d8"
    pool = [B(pw + 0.6, 0.07, 0.3, 0, 0, s * (pd / 2 + 0.15), rim, r=0.02) for s in (-1, 1)] + [B(0.3, 0.07, pd, s * (pw / 2 + 0.15), 0, 0, rim, r=0.02) for s in (-1, 1)]
    pool += [B(pw, 0.012, 0.3, 0, 0, -pd / 2 + 0.15, "#cfeff2")] + [B(0.13, 0.016, 0.1, -pw / 2 + 0.1 + i * 0.2, 0, -pd / 2 + 0.1, ["#3f9fb4", "#8fd3dc"][i % 2], r=0) for i in range(round(pw / 0.2) - 0)]
    pool += [B(pw, 0.008, pd - 0.3, 0, 0, 0.15, "#6cd0dc"), B(0.8, 0.014, pd - 0.3, -pw / 2 + 0.4, 0, 0.15, "#a5e6ea"), B(0.4, 0.02, pd - 0.3, -pw / 2 + 0.2, 0, 0.15, "#cff3f3")]
    pool += [T(0.025, [[pw / 2 - 0.5 + dx, 0.0, pd / 2 - 0.12], [pw / 2 - 0.5 + dx, 0.62, pd / 2 - 0.08], [pw / 2 - 0.5 + dx, 0.7, pd / 2 + 0.12], [pw / 2 - 0.5 + dx, 0.6, pd / 2 + 0.3], [pw / 2 - 0.5 + dx, 0.05, pd / 2 + 0.32]], "#dfe6f2") for dx in (-0.2, 0.2)]
    place("bungalow", "Bungalow", "h-bungalow", (x0 + 0.2, -front, ox + 4.2, front), living,
          [prop(p), prop(crown + fills(at, [("powder", 2.6)], h, front)), prop(out), {"parts": rnd(pool), "at": [ox + px, oz + pz], "block": False, "shadow": False, "id": "pool"}],
          [door_tap(living), *window_taps(living, bed, dining, kitchen, bath), {"id": "pool", "label": "Float", "icon": "pool", "at": [ox + px, 0, oz + pz], "box": [pw, 0.25, pd], "stand": [ox + px - 0.3, oz + pz + pd / 2 + 0.6], "act": "float"}],
          {"tall": 5.0, "wide": 4.4}, {"start": {"at": [-2.4, -1.0]}, "door": {"at": [-3.1, -1.95]}},
          [{"at": [ox + px, 0.7, oz + pz + 0.4], "col": "#7fdcff", "r": 3.4}])


def dorm():
    """The one-room place in the residence hall. Its furniture for new games is written by the dorm tool; this only fills in when that file is missing, and keeps the taps where the door and window are."""
    if not os.path.exists(os.path.join(DATA, "rooms", "dorm.json")):
        r = room("dorm", 5.4, 4.8, 3.0, surf(wall=("panel", 0), floor=("oldboards", 1), window=("steel", 1), curtain=("sheer", 0), door=("panel", 8)), [
            it("paris-rug", 0.2, 0.35, 0, 3), it("sm-roll-bed", -1.72, -1.25, 0, 3), it("th-suitcase-stack", -0.45, -2.15, 0, 0, id="case"), onto("case", "sm-glass-mushroom"), it("sm-curve-desk", -2.32, 1.14, 1, 0), it("cc-ribbon-stool", -1.65, 1.14, 1, 2),
            it("sm-paper-lantern", -0.4, 0.1, 0, 0), hung("cc-print-set", "back", -1.75, 1.9, 3), it("th-hanging-ivy", 1.16, -1.95, 0, 0)],
            [(1.4, 1.95, 2, [it("succulents"), it("sm-blanket-basket", 0.4, -2.0, 0, 0), hung("party-lights", "back", -1.65, 2.76, 5)])],
            window=(0.2, 1.74, 1.7, 1.45), door=(1.9, 1, 2.1), spawn=(1.6, -1.2))
        # One room only, and the door already keeps its own floor free: no other way through to keep clear.
        del r["clear"]
        with open(os.path.join(DATA, "rooms", "dorm.json"), "w") as f:
            json.dump(rnd(r), f, indent=1)
    with open(os.path.join(DATA, "rooms", "dorm.json")) as f:
        r = {"at": [0, 0], **json.load(f)}
    with open(os.path.join(DATA, "places", "dorm.json")) as f:
        p = json.load(f)
    q = window_tap(r, "window")
    p["taps"] = [q if t["id"] == "window" else t for t in p["taps"]]
    with open(os.path.join(DATA, "places", "dorm.json"), "w") as f:
        json.dump(rnd(p), f, separators=(",", ":"))
        f.write("\n")


# ---------- The apartment: her first real home. Living room, kitchen, and a bedroom with a bathroom ----------
def apartment():
    front, h, gap, d = 2.5, 3.1, 0.75, 5.0
    at = layout([("bath", 4.0, d), None, ("bed", 5.0, d), ("living", 6.8, d), ("kitchen", 4.8, d)], front, "living")
    cozy = dict(wall=("panel", 0), floor=("oldboards", 1), window=("steel", 1))
    living = room("home", 6.8, d, h, surf(**cozy, curtain=("sheer", 0), door=("panel", 8)), [
        it("paris-rug", 0.25, -0.1, 0, 0), it("paris-sofa", 0.25, -1.98, 0, 3), it("th-trunk-table", 0.25, -0.5, 0, 0, id="trunk"), onto("trunk", "cc-peony-vase", -0.22), onto("trunk", "th-book-stack", 0.28),
        it("th-fringe-lamp", -1.3, -2.1, 0, 0), it("th-hanging-ivy", 1.32, -1.95, 0, 0), it("tulips", 0.55, 0, 0, 1, on="sill"),
        it("cc-bistro-table", 2.62, -0.75, 0, 2, id="table"), it("cc-cafe-chair", 2.62, -1.6, 0, 2), it("cc-cafe-chair", 2.62, 0.1, 2, 2), onto("table", "th-tea-tray"), it("sm-paper-lantern", 2.5, -0.75, 0, 0),
        hung("th-gallery-wall", "back", 2.43, 1.75, 0), it("th-record-crate", -3.15, -0.35, 1, 0), hung("cc-print-set", "left", -0.45, 1.95, 2),
    ], [
        (-1.75, 1.35, 0, [it("cc-skirt-chair", -1.35, -0.25, 1, 2), it("th-velvet-footstool", -0.75, 0.75, 0, 0), it("succulents")]),
        (1.55, 1.5, 1, [it("sm-blanket-basket", 1.75, 0.55, 0, 0), it("candles"), hung("party-lights", "back", 0.25, 2.86, 5)]),
    ], window=(0.25, 1.74, 2.2, 1.6), door=(-2.6, 1.0, 2.1), spawn=(-2.2, -1.0), kind="living", at=at["living"], gaps=[("left", gap, front, 2.35), ("right", gap, front, 2.35)])
    kitchen = room("home-kitchen", 4.8, d, h, surf(**cozy, curtain=("none", 0)), run(4.8, d, -2.36, [
        ("kit-panel-fridge", SAGE), ("kit-range", SAGE, "range"), ("kit-base", SAGE, "left"), ("kit-sink", SAGE), ("kit-drawers", SAGE, "mid"), ("kit-base", SAGE, "end")]) + [
        hung("kit-hood", "back", -1.01, 2.12, SAGE), hung("cook-shelves", "back", 1.72, 1.85, 0),
        it("farm-worktable", 0.0, -0.05, 0, 0, id="isle"), it("loft-counter-stool", -0.36, 0.66, 2, 0), it("loft-counter-stool", 0.36, 0.66, 2, 0), it("cook-runner-check", -0.1, -1.2, 0, 3), it("th-tulip-pendant", 0.0, -0.05, 0, 0),
        onto("isle", "cook-lemons", -0.4), onto("isle", "bread-basket", 0.35, col=5), onto("range", "cook-pot", 0.1), onto("left", "cook-crock"), onto("mid", "cook-herbs"), onto("end", "cook-coffee"), it("sm-olive-tree", 1.85, 0.75, 0, 0), it("th-hanging-ivy", 2.05, -0.9, 0, 0), hung("farm-pot-rack", "left", -0.55, 1.95, 0),
    ], window=(0.55, 1.95, 1.0, 1.1), kind="kitchen", at=at["kitchen"], gaps=[("left", gap, front, 2.35)])
    bed = room("home-bed", 5.0, d, h, surf(wall=("vine", 0), floor=("oldboards", 1), window=("steel", 1), curtain=("sheer", 0)), [
        it("th-faded-rug", -0.1, 0.1, 0, 3), it("sm-roll-bed", -0.12, -1.38, 0, 0), it("sm-ribbed-nightstand", 1.08, -2.24, 0, 0, id="stool"), onto("stool", "sm-glass-mushroom"), it("th-suitcase-stack", -1.36, -2.25, 0, 0, id="case"), onto("case", "cc-peony-vase", col=3),
        it("cc-dress-rail", -2.25, -1.3, 1, 3), it("sm-wave-mirror", -2.28, 0.15, 1, 0), it("th-old-dresser", 2.23, -0.35, 3, 0, id="chest"), hung("th-brass-mirror", "right", -0.35, 1.72), onto("chest", "perfume", 0.3), onto("chest", "th-book-stack", -0.35), it("sm-paper-lantern", -0.1, 0.3, 0, 0), it("th-hanging-ivy", -1.75, -2.1, 0, 0),
    ], [
        (-1.35, 1.5, 0, [it("sm-curve-desk", -2.15, 1.4, 1, 0), it("cc-ribbon-stool", -1.5, 1.4, 1, 2), it("cc-style-books")]),
        (0.45, 1.6, 2, [it("th-velvet-footstool", -0.1, 0.35, 0, 5), it("th-quilt-ladder", 0.6, 2.25, 0, 0), hung("cc-lace-mirror", "left", -1.3, 2.2, 2)]),
    ], window=(-0.12, 1.92, 1.9, 1.3), kind="bed", at=at["bed"], gaps=[("right", gap, front, 2.35)], inner=[(1.95, 0.8, 2.1, "home-bath")])
    bath = room("home-bath", 4.0, d, h, surf(wall=("beadboard", 0), floor=("cocoacheck", 7), window=("steel", 1), curtain=("sheer", 0)), [
        it("paris-tub", -0.75, -1.35, 0, 3), it("dune-round-rug", 0.1, 0.35, 0, 0), it("kit-stool-bath", 0.42, -1.0, 0, 0, id="stool"), onto("stool", "candles", col=5), it("th-hanging-ivy", -1.6, -2.1, 0, 0),
        it("farm-sink-stand", -1.72, 0.55, 1, 0), hung("paris-mirror", "left", 0.55, 1.95, 0), it("kit-toilet", 1.62, -0.55, 3, 0), hung("spa-skincare", "right", -0.55, 1.7, 0), it("kit-towel-ladder", 1.8, 0.65, 3, 0), it("spa-hamper", 1.7, 1.45, 3, 0),
        it("spa-fern", -1.65, 1.6, 0, 0), it("th-velvet-footstool", 0.15, 0.45, 0, 0), it("th-tulip-pendant", 0.0, 0.0, 0, 1),
    ], window=(-0.6, 1.85, 1.3, 1.2), kind="bath", at=at["bath"], inner=[(1.35, 0.8, 2.1, "home-bed")])

    x0, x1 = at["bath"][0] - 2.2, at["kitchen"][0] + 2.6
    w, m = x1 - x0, (x0 + x1) / 2
    wall, trim, frame = "#d8b996", "#f3eadb", "#5d6b5c"
    # Below: warm buff brick with cream sills and green window frames, a flower box here and there.
    p = [B(w + 0.3, 7, 0.5, m, -7.24, 2.15, wall, g="brick", r=0), B(w + 0.5, 0.2, 0.7, m, -0.45, 2.2, trim, r=0.02), B(w + 0.4, 0.1, 0.6, m, -0.58, 2.2, frame, r=0.01), B(w + 0.4, 0.14, 0.62, m, -3.5, 2.18, trim, r=0.01)]
    n = round(w / 2.4)
    for i in range(n):
        x = x0 + 1.2 + i * (w - 2.4) / (n - 1)
        p += glazed(x, -2.95, 2.4, 1.3, 1.9, i, frame, 2, 2, trim) + glazed(x, -6.3, 2.4, 1.3, 2.1, i + 3, frame, 2, 2, trim)
        if i % 3 == 1:
            p += [B(1.4, 0.2, 0.26, x, -3.1, 2.62, frame, r=0.03)] + [S(0.14, 0.13, 0.13, x - 0.56 + k * 0.224, -2.9, 2.64, ("#7f9a74", "#f0dcc0", "#94ab86")[k % 3], n=8) for k in range(6)]
    # The ends of the building, and the roof over the rooms with a chimney, a water tower and pots.
    p += [B(2.4, 10.4, 5.2, x0 - 1.22, -7.2, -0.35, wall, g="brick", r=0), B(2.6, 0.2, 5.4, x0 - 1.22, 3.2, -0.35, trim, r=0.02)] + glazed(x0 - 1.2, 0.6, 2.28, 1.2, 1.8, 0, frame, 2, 2, trim)
    p += [B(2.4, 10.4, 5.2, x1 + 1.22, -7.2, -0.35, wall, g="brick", r=0), B(2.6, 0.2, 5.4, x1 + 1.22, 3.2, -0.35, trim, r=0.02)] + glazed(x1 + 1.2, 0.6, 2.28, 1.2, 1.8, 2, frame, 2, 2, trim)
    roof = [B(w + 4.8, 3.2, 3.0, m, 0, -4.35, wall, g="brick", r=0), B(w + 5.0, 0.2, 3.2, m, 3.2, -4.35, trim, r=0.02), B(0.9, 1.1, 0.8, 4.6, 3.4, -4.4, "#a8654e", g="brick", r=0), B(1.05, 0.12, 0.95, 4.6, 4.5, -4.4, trim, r=0.01)]
    roof += [B(0.07, 0.8, 0.07, -1.9 + a, 3.4, -4.2 + b, frame, r=0) for a in (-0.4, 0.4) for b in (-0.4, 0.4)] + [C(0.62, 1.0, -1.9, 4.15, -4.2, "#8d6a4c", n=18, r=0.02), K(0.72, 0.42, -1.9, 5.15, -4.2, "#5c5652", n=18)]
    roof += [B(2.4, 0.34, 0.45, -6.6, 3.4, -3.5, "#a8654e", r=0.02)] + [S(0.25, 0.28 + 0.07 * (i % 2), 0.22, -7.55 + i * 0.38, 3.76, -3.5, ("#8fa283", "#a9b493", "#7f957a")[i % 3], n=10) for i in range(6)]
    place("home", "Apartment", "h-home", (x0 + 0.2, -front, x1 - 0.2, front), living, [prop(p), prop(roof + fills(at, [("bath", 4.0)], h, front, d))],
          [door_tap(living), *window_taps(living, bed, kitchen, bath)], {"tall": 4.4, "wide": 4.1},
          {"start": {"at": [-1.0, -0.6]}, "door": {"at": [-2.6, -1.75]}})


if __name__ == "__main__":
    dorm()
    apartment()
    bungalow()
    loft()
    penthouse()
    cottage()
    import homes_dream
    homes_dream.main()
