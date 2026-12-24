"""More homes to choose from: a greenhouse in the country, a calm city flat with straw mats, a Paris apartment, a brownstone, a villa by the sea, a cabin in the snow and a houseboat.
Run: python3 tools/homes_more.py (tools/homes.py runs it too). Rooms are written as in homes.py and homes_dream.py; the bones (`arch`) are drawn by src/view/architecture.ts and architecture-more.ts."""
import homes
from homes import *
from homes_dream import bones, seats

def tint(i, **slots):
    """The same thing in colors of its own: a, b, c are the parts, as in the color panel."""
    return {**i, "own": {k: {"c": c} for k, c in slots.items()}}


def span(at, first, last, wa, wb, a=1.4, b=1.4):
    """From left of the first room to right of the last one."""
    return at[first][0] - wa / 2 - a, at[last][0] + wb / 2 + b


def cream(x0, x1, front, wall, edge="white", ground=None, n=0, seed=0):
    """What stands under the rooms: a wall with a ledge, and the ground in front of it."""
    w, m = x1 - x0, (x0 + x1) / 2
    p = [B(w, 1.4, 0.4, m, -1.64, front - 0.3, wall, r=0), B(w + 0.16, 0.14, 0.62, m, -0.36, front - 0.26, edge, r=0.03)]
    if ground:
        p.append(B(w + 20, 0.3, 7, m, -1.9, front + 3.2, ground, r=0))
    return p


def leafy(x0, x1, z, y, cols, n, size=0.3, flowers=()):
    """A loose row of plants with some flowers in it."""
    p = []
    for i in range(n):
        x = x0 + (i + 0.5) * (x1 - x0) / n
        k = size * (0.8 + 0.5 * ((i * 37) % 10) / 10)
        p.append(S(k, k * 0.9, k * 0.8, x, y, z + 0.1 * ((i * 7) % 3 - 1), cols[i % len(cols)], n=8))
        if flowers:
            p += [S(0.05, 0.05, 0.05, x + (j - 1) * k * 0.5, y + k * 0.72, z + k * 0.45, flowers[(i + j) % len(flowers)], n=6) for j in range(3)]
    return p


# ---------- The greenhouse: a glass house full of plants to live in, with a brick floor and a bed among the leaves ----------
def greenhouse():
    front, gap, gh, e = 2.8, 0.75, 2.3, 2.75
    at = layout([("kitchen", 4.6, 5.6), ("living", 7.0, 5.6), ("bed", 4.8, 5.6), ("garden", 6.6, 5.6), None, ("bath", 4.2, 5.2)], front, "living")
    ways = [("left", gap, front, gh), ("right", gap, front, gh)]
    brick, glass = ("terracotta", 3), ("peak", 0)
    living = bones(room("greenhouse", 7.0, 5.6, 4.85, surf(wall=("shiplap", 0), floor=brick, window=glass, curtain=("none", 0), door=("steel", 2)), [
        it("dune-jute-rug", 0.55, -0.55, 0, 0), it("coast-daybed", 0.55, -1.95, 0, 4), it("dune-block-table", 0.55, -0.45, 0, 0, id="low"), it("coast-rattan-chair", -1.15, -0.55, 1, 4), it("coast-rattan-chair", 2.25, -0.55, 3, 4),
        it("dune-olive-tree", 2.88, -2.15, 0, 0), it("loft-big-palm", -1.45, -2.2, 0, 1), it("fern-stand", -3.05, -0.75, 1, 0), it("th-plant-stand", 3.2, -0.95, 3, 1), it("lemon-tree", 3.05, 0.2, 0, 0), it("th-hanging-ivy", -0.75, -1.9, 0, 0), it("th-hanging-ivy", 1.9, -2.1, 0, 1), it("th-hanging-ivy", -2.72, -1.6, 0, 1),  it("dune-rattan-pendant", 0.55, -0.45, 0, 1),
        it("monstera", 1.9, -2.42, 0, 0), it("dune-basket", -3.1, 0.2, 0, 0),
        onto("low", "cook-herbs", -0.35), onto("low", "th-tea-tray", 0.28, col=1), it("succulents", -1.6, 0, 0, 0, on="sill"), it("cook-herbs", 0.0, 0, 0, 0, on="sill"), it("spa-eucalyptus", 1.75, 0, 0, 1, on="sill"),
    ], [], window=(0.55, 2.35, 4.9, 3.7), door=(-2.7, 1.0, 2.15), spawn=(-1.9, -0.7), kind="living", at=at["living"], gaps=ways, sees="garden"),
        {"trim": "#fbf8f1", "gable": {"eave": e, "out": 1.25, "glass": True, "c": "#fbf8f1"}, "hang": 3.55})
    kitchen = bones(room("greenhouse-kitchen", 4.6, 5.6, e, surf(wall=("subwaytile", 0), floor=brick, window=("grid", 0), curtain=("none", 0)), run(4.6, 5.6, -2.25, [
        ("kit-fridge", 1), ("kit-drawers", 1, "tea"), ("kit-range", 1), ("kit-sink", 1), ("kit-drawers", 1, "last")]) + [
        it("farm-table", -0.15, -0.35, 0, 1, id="table"), *seats("farm-chair", 1, (-0.45, -1.02, 0), (0.25, -1.02, 0), (-0.45, 0.32, 2), (0.25, 0.32, 2)), it("coast-pendant", -0.15, -0.35, 0, 1), it("farm-hutch", -2.0, 0.55, 1, 0),
        onto("table", "cook-lemons", -0.3), onto("table", "tulips", 0.3), onto("tea", "kettle", col=2), onto("last", "herb-box"), hung("cook-rail", "back", -0.9, 1.6, 0),
    ], [], window=(0.95, 1.72, 1.9, 1.0), kind="kitchen", at=at["kitchen"], gaps=[("right", gap, front, gh)], sees="garden"), {"trim": "#fbf8f1", "beams": {"n": 4, "size": 0.12, "out": 0.35, "c": "#fbf8f1"}})
    bed = bones(room("greenhouse-bed", 4.8, 5.6, e, surf(wall=("garden", 2), floor=brick, window=("arch", 6), curtain=("sheer", 1)), [
        it("dune-round-rug", -0.55, -0.35, 0, 0), it("farm-bed", -0.75, -1.7, 0, 0), it("farm-nightstand", -1.93, -2.55, 0, 0, id="l"), it("farm-nightstand", 0.43, -2.55, 0, 0, id="r"), onto("l", "coast-lamp", col=3), onto("r", "tulips"),
        it("farm-chest", 2.1, -1.1, 3, 0, id="chest"), hung("dune-wall-mirror", "right", -1.1, 1.65, 0), onto("chest", "farm-jug", 0.3), onto("chest", "spa-perfume", -0.25), it("fern-stand", -2.0, 0.1, 0, 1), it("th-tulip-pendant", -0.5, 0.2, 0, 2),
    ], [], window=(-0.75, 1.82, 1.6, 1.5), kind="bed", at=at["bed"], gaps=ways, sees="garden", inner=[(1.75, 0.8, 2.1, "greenhouse-bath")]), {"trim": "#fbf8f1", "beams": {"n": 4, "size": 0.12, "out": 0.35, "c": "#fbf8f1"}})
    garden = room("greenhouse-garden", 6.6, 5.6, 2.6, surf(floor=brick), [
        tint(it("garden-daybed", -1.4, -1.95, 0, 1), a="#fbf8f1", b="#8fa587", c="#d9b38c"), tint(it("patio-table", 0.12, -1.3, 0, 0, id="table"), a="#7f9a76"), onto("table", "hol-lemonade"), it("coast-rattan-chair", 1.1, -1.75, 3, 4), it("lemon-tree", 2.75, -2.25, 0, 0), it("fern-stand", 1.85, -2.35, 0, 1),
        it("long-planter", 3.05, -0.65, 3, 0), it("long-planter", 3.05, 0.95, 3, 0), it("lantern-trio", -2.85, -2.35, 0, 0), it("fire-bowl", 0.4, 0.55, 0, 0),
    ], [], at=at["garden"], gaps=[("left", gap, front, gh)], deck={"rails": ["back", "right"], "style": "iron"}, sees="garden")
    bath = bones(bathroom("greenhouse-bath", "greenhouse-bed", at["bath"], e, surf(wall=("halftile", 2), floor=("littlehex", 1), window=("arch", 6), curtain=("none", 0)), "garden", 1, "paris-tub", "cook-ribbed", [it("spa-fern", 1.75, 0.6, 0, 0), hung("spa-robe", "left", 1.45, 1.35, 1)]), {"trim": "#fbf8f1"})

    x0, x1 = at["kitchen"][0] - 2.3 - 1.0, at["garden"][0] + 3.5
    hx1 = at["bed"][0] + 2.4 + WALL
    green = ["#5f8a5c", "#79a36b", "#4d7a55", "#93b57c"]
    p = cream(x0, at["bath"][0] + 2.5, front, "#b06a50", "#efe6d6", "grass")
    p += [B(0.42, 0.13, 0.06, x0 + 0.3 + (i + 0.5 * (j % 2)) * 0.5, -1.5 + j * 0.2, front - 0.08, ["#a5604a", "#bd7a5e", "#9a5743"][(i * 5 + j) % 3], r=0) for j in range(5) for i in range(round((at["bath"][0] + 2.0 - x0) / 0.5))]
    p += leafy(x0, at["bath"][0] + 2.5, front + 0.35, -1.5, green, 44, 0.36, ["#ffffff", "#f3c9c4", "#c9b6dd", "#f3dc93"])
    # Behind: the brick wall of a kitchen garden with climbing roses, and tall trees.
    kx = at["kitchen"][0]
    top = [B(2.0, 4.0, 5.2, x0 - 0.99, -1.6, -0.2, "#b06a50", g="brick"), B(2.2, 0.18, 5.4, x0 - 0.99, 2.4, -0.2, "#efe6d6", r=0.02)] + panes(x0 - 1.0, 0.5, 2.43, 0.95, 1.3, box="#f3c9c4")
    for cx, w in ((kx, 4.6), (at["bed"][0], 4.8), (at["bath"][0], 4.2)):
        top += [B(w + 0.6, 0.2, 1.3, cx, e + 0.05 + i * 0.36, -3.05 - i * 0.62, "#8a9a94" if i % 2 else "#7c8d87", r=0.03, e=[30, 0, 0]) for i in range(2)]
    place("greenhouse", "Greenhouse", "h-greenhouse", (at["kitchen"][0] - 2.3, -front, at["bath"][0] + 2.1, front), living, [prop(p), prop(top)],
          [door_tap(living), *window_taps(living, bed, kitchen, bath)], {"tall": 5.6, "wide": 4.4, "y": 1.9, "portrait": {"tall": 5.6, "wide": 4.0, "y": 1.9}},
          {"start": {"at": [-1.9, -0.9]}, "door": {"at": [-2.7, -1.95]}})


# ---------- The city flat with straw mats: low furniture, paper screens, cherry blossom at the window, a deep stone tub ----------
def tokyo():
    front, h, gap, gh = 2.7, 2.95, 0.7, 2.2
    at = layout([("bath", 4.2, 5.2), None, ("bed", 4.8, 5.4), ("living", 6.8, 5.4), ("kitchen", 4.6, 5.4)], front, "living")
    mats, paper, oak = ("tatami", 0), ("shoji", 0), {"trim": "#c9a077", "beams": {"n": 5, "size": 0.13, "out": 0.4, "c": "#8a6244"}}
    ways = [("left", gap, front, gh), ("right", gap, front, gh)]
    living = bones(room("tokyo", 6.8, 5.4, h, surf(wall=("limewash", 0), floor=mats, window=paper, curtain=("none", 0), door=("smooth", 1)), [
        tint(it("sc-slouch-sofa", 0.75, -1.72, 0, 0), a="#dcd2bf", b="#8a6244", c="#b9ad97"), it("quiet-coffee", 0.75, -0.1, 0, 1, id="low"), it("dune-floor-cushions", -0.75, -0.05, 1, 5), it("dune-floor-cushions", 2.25, -0.05, 3, 5), tint(it("dune-jute-rug", 0.75, -0.4, 0, 4), a="#e3d6bd", b="#5f7a5c", c="#c9b48f"),
        it("sm-paper-lantern", 1.2, 0.0, 0, 0), it("sm-paper-column", 2.98, -2.35, 0, 0), it("mid-coffee", -3.07, -0.75, 1, 2, id="shelf"), hung("quiet-ink-art", "left", -0.75, 1.75, 1), onto("shelf", "quiet-branches", 0.3, col=0), onto("shelf", "quiet-books", -0.3, col=1),
        it("sm-olive-tree", -1.38, -2.3, 0, 4), it("mid-credenza", 3.12, -0.9, 3, 2, id="side"), onto("side", "sm-ceramic-trio", 0.45), onto("side", "record-player", -0.45, col=2), hung("sm-line-prints", "right", -0.9, 1.65, 3),
        onto("low", "tea-set", -0.3, col=3), onto("low", "quiet-tray", 0.35, col=1),
    ], [], window=(0.75, 1.6, 3.9, 2.0), door=(-2.55, 1.0, 2.1), spawn=(-1.9, -0.9), kind="living", at=at["living"], gaps=ways, sees="terrace"), oak)
    bed = bones(room("tokyo-bed", 4.8, 5.4, h, surf(wall=("limewash", 2), floor=mats, window=paper, curtain=("none", 0)), [
        it("loft-low-bed", -0.7, -1.5, 0, 3), it("quiet-side", -2.1, -2.4, 0, 1, id="l"), it("quiet-side", 0.74, -2.4, 0, 1, id="r"), onto("l", "quiet-books", col=1), onto("r", "dune-lamp"),
        it("cook-ribbed", -1.85, -1.75, 0, 0), it("dune-dresser", 2.1, -0.95, 3, 3, id="chest"), onto("chest", "quiet-branches", 0.4, col=1), onto("chest", "spa-candles", -0.4), hung("sm-shape-print", "right", -0.95, 1.7, 3), it("dune-floor-cushions", -1.95, 0.55, 1, 5), tint(it("dune-jute-rug", -0.7, 0.75, 0, 4), a="#e3d6bd", b="#5f7a5c", c="#c9b48f"),
    ], [], window=(-0.7, 1.95, 2.3, 1.3), kind="bed", at=at["bed"], gaps=[("right", gap, front, gh)], sees="terrace", inner=[(1.8, 0.8, 2.1, "tokyo-bath")]), oak)
    kitchen = bones(room("tokyo-kitchen", 4.6, 5.4, h, surf(wall=("stackedtile", 0), floor=("bleachoak", 0), window=paper, curtain=("none", 0)), run(4.6, 5.4, -2.25, [
        ("kit-drawers", 3, "tea"), ("kit-sink", 3), ("kit-dishwasher", 3, "mid"), ("kit-range", 3), ("kit-panel-fridge", 3)]) + [
        it("cook-table-round", -0.35, -0.15, 0, 0, id="table"), *seats("cook-chair", 0, (-0.35, -1.02, 0), (-0.35, 0.72, 2), (-1.22, -0.15, 1), (0.52, -0.15, 3)), it("cook-ribbed", -0.35, -0.15, 0, 0), hung("cook-shelves", "back", 0.3, 1.72, 1),
        onto("table", "cook-branches", 0.0, col=0), onto("tea", "cook-kettle", -0.05, col=3), onto("mid", "cook-boards", 0.0), it("monstera", 1.9, -1.5, 0, 0), hung("cook-stilllife", "right", -0.9, 1.7, 5),
    ], [], window=(-1.3, 1.85, 1.6, 1.05), kind="kitchen", at=at["kitchen"], gaps=[("left", gap, front, gh)], sees="terrace"), oak)
    bath = bones(room("tokyo-bath", 4.2, 5.2, h, surf(wall=("cedar", 1), floor=("slate", 0), window=paper, curtain=("none", 0)), [
        it("quiet-tub", -1.1, -2.05, 0, 5, id="tub"), it("quiet-basin", 0.35, -2.3, 0, 5), hung("kit-round-mirror", "back", 0.35, 1.62, 3), it("kit-shower", -1.65, 0.0, 1, 3), it("kit-toilet", 1.76, -0.75, 3, 0), it("kit-stool-bath", 0.02, -1.6, 0, 1), it("kit-bath-mat", -0.75, -1.1, 0, 0), it("kit-towel-ladder", 1.88, 0.5, 3, 1), it("spa-fern", -1.75, 1.5, 0, 1), it("cook-ribbed", -0.05, -1.5, 0, 0),
    ], [], window=(-1.1, 1.75, 1.7, 1.2), kind="bath", at=at["bath"], sees="terrace", inner=[(1.6, 0.8, 2.1, "tokyo-bed")]), oak)

    x0, x1 = span(at, "bath", "kitchen", 4.2, 4.6, 1.2, 1.2)
    w, m = x1 - x0, (x0 + x1) / 2
    p = [B(w, 8, 0.5, m, -8.24, front - 0.35, "#d9d2c6", r=0), B(w + 0.3, 0.16, 0.8, m, -0.42, front - 0.24, "#7a5b45", r=0.02)]
    n = round(w / 2.7)
    for i in range(n):
        x = x0 + (i + 0.5) * w / n
        p += glazed(x, -3.3, front - 0.1, 1.9, 1.7, i, "#5d4538", 4, 2, "#7a5b45") + [B(0.05, 2.4, 0.08, x + 1.12 + k * 0.09, -3.5, front - 0.06, "#8a6244", r=0) for k in range(4)]
    # Cherry trees between the houses.
    for tx, k in ((x0 + 1.1, 1.0), (m + 0.6, 0.9), (x1 - 1.6, 1.05)):
        p += [T(0.07, [[tx, -5, front + 0.5], [tx + 0.1, -2.6, front + 0.55], [tx - 0.15, -1.5, front + 0.6]], "#5a4238")] + [S(a * k, a * 0.7 * k, a * 0.7 * k, tx + u, -1.45 + v, front + 0.6 + 0.1 * j, ["#ffc6d6", "#f9aec6", "#ffd9e4"][j % 3], n=9) for j, (u, v, a) in enumerate(((0, 0, 0.6), (-0.6, -0.12, 0.42), (0.62, -0.08, 0.46), (0.15, 0.22, 0.36), (-1.05, -0.3, 0.3), (1.1, -0.28, 0.3)))]
    top = [B(w + 0.5, 0.22, 1.2, m, h + 0.16, -3.2, "#6a5a50", r=0.02), B(w + 0.2, 0.5, 0.9, m, h + 0.38, -3.4, "#e6dfd3", r=0)] + [B(0.08, 0.1, 1.1, x0 + 0.3 + i * (w - 0.6) / 30, h + 0.06, -3.1, "#8a6244", r=0) for i in range(31)]
    top += [B(1.5, h + 0.42, 5.2, x0 + 0.42, -0.243, 0.0, "#d9d2c6", r=0), B(1.5, h + 0.42, 5.2, x1 - 0.42 + 0.2, -0.243, 0.0, "#d9d2c6", r=0)] + [B(0.05, h, 0.06, x0 - 0.1 + k * 0.17, -0.1, front - 0.06, "#8a6244", r=0) for k in range(7)] + [B(0.05, h, 0.06, x1 - 0.8 + 0.2 + k * 0.17 - 0.1, -0.1, front - 0.06, "#8a6244", r=0) for k in range(7)]
    place("tokyo", "Tokyo flat", "h-tokyo", (at["bath"][0] - 2.1, -front, at["kitchen"][0] + 2.3, front), living, [prop(p), prop(top + fills(at, [("bath", 4.2)], h, front))],
          [door_tap(living), *window_taps(living, bed, kitchen, bath)], {"tall": 4.4, "wide": 4.0}, {"start": {"at": [-1.9, -0.9]}, "door": {"at": [-2.55, -1.85]}})


# ---------- The Paris apartment: painted mouldings, a marble fireplace between tall windows, a wooden herringbone floor and a small iron balcony over the roofs ----------
def paris():
    front, h, gap, gh = 2.8, 3.3, 0.75, 2.45
    at = layout([("bath", 4.2, 5.2), None, ("bed", 5.0, 5.6), ("living", 7.4, 5.6), ("kitchen", 4.8, 5.6), ("balcony", 4.8, 5.6)], front, "living")
    ways = [("left", gap, front, gh), ("right", gap, front, gh)]
    wood, tall, white = ("oakbone", 0), ("slim", 6), {"trim": "#fbf8f1", "crown": 0.24}
    living = bones(room("paris", 7.4, 5.6, h, surf(wall=("boiserie", 4), floor=wood, window=tall, curtain=("sheer", 0), door=("smooth", 8)), [
        it("paris-fireplace", 0.35, -2.55, 0, 0, id="fire"), hung("paris-mirror", "back", 0.35, 2.1, 0), onto("fire", "paris-flowers", 0.5, col=0), onto("fire", "cook-candlesticks", -0.5, col=0),
        it("paris-rug", 0.45, -0.35, 0, 4), it("paris-sofa", -1.35, -0.45, 1, 1), it("paris-coffee", 0.45, -0.35, 1, 0, id="low"), it("paris-bergere", 1.95, -0.95, 3, 2), it("paris-bergere", 1.95, 0.15, 3, 2), it("paris-chandelier", 0.45, -0.35, 0, 0),
        it("paris-bookcase", 3.42, -1.45, 3, 2), it("paris-urn", -3.3, -1.0, 0, 0), hung("paris-gallery", "left", -0.45, 1.85, 1), it("paris-floor-lamp", -1.5, -2.45, 0, 0),
        onto("low", "paris-tray", -0.3), onto("low", "macarons", 0.3, col=0),
    ], [], window=(-1.45, 1.72, 1.15, 2.6), door=(-2.9, 1.0, 2.35), spawn=(-2.3, -0.9), kind="living", at=at["living"], gaps=ways, sees="roofs"), {**white, "windows": [{"side": "back", "x": 2.1, "y": 1.72, "w": 1.15, "h": 2.6}]})
    bed = bones(room("paris-bed", 5.0, 5.6, h, surf(wall=("boiserie", 3), floor=wood, window=tall, curtain=("sheer", 0), door=("smooth", 8)), [
        it("paris-bed", 0.1, -1.68, 0, 3), it("paris-nightstand", -1.12, -2.5, 0, 2, id="l"), hung("paris-sconce", "left", 0.05, 1.75, 0), onto("l", "paris-table-lamp", col=0),
        hung("coast-mirror", "back", 0.1, 2.35, 0), it("paris-chaise", -2.08, 0.05, 1, 2), it("dune-round-rug", 0.15, 0.35, 0, 1), it("deco-vanity", 2.2, -0.75, 3, 4, id="dress"), it("paris-pouf", 1.5, -0.75, 0, 1), onto("dress", "paris-flowers", 0.4, col=1), hung("paris-sconce", "right", 0.25, 1.75, 0),
    ], [], window=(-1.75, 1.72, 1.1, 2.6), kind="bed", at=at["bed"], gaps=[("right", gap, front, gh)], sees="roofs", inner=[(1.9, 0.85, 2.3, "paris-bath")]), white)
    kitchen = bones(room("paris-kitchen", 4.8, 5.6, h, surf(wall=("boiserie", 2), floor=("marblecheck", 0), window=tall, curtain=("none", 0)), run(4.8, 5.6, -2.35, [
        ("kit-panel-fridge", 0), ("kit-drawers", 0, "tea"), ("kit-range", 0), ("kit-sink", 0), ("kit-drawers", 0, "last"), ("kit-drawers", 0, "end")]) + [
        hung("kit-hood", "back", -0.4, 2.25, 0), it("cook-table-round", 0.0, -0.15, 0, 4, id="table"), *seats("loft-bentwood-chair", 1, (0.0, -1.03, 0), (-0.95, -0.15, 1), (0.95, -0.15, 3)), it("coast-pendant", 0.0, -0.15, 0, 0),
        onto("table", "cook-stand", -0.25, col=0), onto("table", "tulips", 0.25, col=1), onto("tea", "cook-espresso", col=0), onto("last", "cook-boards", col=1), onto("end", "bread-basket", col=3), hung("paris-art", "left", -0.9, 1.75, 3), it("sm-olive-tree", 1.9, -1.6, 0, 0),
    ], [], window=(0.95, 2.0, 1.5, 1.7), kind="kitchen", at=at["kitchen"], gaps=ways, sees="roofs"), white)
    balcony = room("paris-balcony", 4.8, 5.6, 2.6, surf(floor=("marbletile", 1)), [
        it("tulip-table", -0.3, -1.1, 0, 0, id="table"), *[tint(c, a="#fbf8f1", b="#5d7f68") for c in seats("cafe-chair", 5, (-1.1, -1.1, 1), (0.5, -1.1, 3))], onto("table", "tea-set", 0.0, col=5), it("topiary", -1.95, -2.4, 0, 0), it("topiary", 2.05, -2.4, 0, 0),
        it("long-planter", -0.75, -2.55, 0, 0), it("long-planter", 0.9, -2.55, 0, 0), it("lemon-tree", 2.0, 0.6, 0, 0), it("tulip-bed", 2.1, -0.95, 3, 5), it("lantern-trio", -1.85, -1.45, 0, 0), it("cook-rug-large", -0.3, -0.75, 0, 1),
    ], [], at=at["balcony"], deck={"rails": ["back", "right"], "style": "iron"}, gaps=[("left", gap, front, gh)], sees="roofs")
    bath = bones(room("paris-bath", 4.2, 5.2, h, surf(wall=("halftile", 6), floor=("marblecheck", 0), window=tall, curtain=("sheer", 0), door=("smooth", 8)), [
        it("paris-tub", -1.1, -1.95, 0, 0, id="tub"), it("paris-washstand", 0.5, -2.32, 0, 0), hung("kit-round-mirror", "back", 0.5, 1.8, 0), it("kit-shower", -1.65, 0.1, 1, 0), it("kit-toilet", 1.75, -0.75, 3, 0), it("kit-bath-mat", -0.7, -1.05, 0, 0), hung("kit-towel-rail", "right", 0.35, 1.25, 0),
        it("paris-chandelier", 0.1, -0.3, 0, 4), it("spa-fern", -1.75, 1.45, 0, 0),
    ], [], window=(-1.1, 2.0, 1.2, 1.9), kind="bath", at=at["bath"], sees="roofs", inner=[(1.6, 0.85, 2.3, "paris-bed")]), white)

    x0, x1 = span(at, "bath", "kitchen", 4.2, 4.8, 1.2, 0.35)
    w, m, zinc, cream_ = x1 - x0, (x0 + x1) / 2, "#8c99aa", "#efe3cd"
    p = [B(w, 9, 0.5, m, -9.24, front - 0.35, cream_, r=0), B(w + 0.3, 0.2, 0.85, m, -0.46, front - 0.24, "#fbf6ea", r=0.03), B(w + 0.1, 0.1, 0.6, m, -0.72, front - 0.26, "#e0d2b8", r=0)]
    n = round(w / 2.4)
    for i in range(n):
        x = x0 + (i + 0.5) * w / n
        p += glazed(x, -3.55, front - 0.1, 1.15, 2.3, i, "#fbf6ea", 2, 4, "#fbf6ea") + [B(0.36, 2.3, 0.08, x + s * 0.85, -3.55, front - 0.08, "#8fa9bb", r=0.02) for s in (-1, 1)]
        p += [B(1.5, 0.05, 0.05, x, -2.62, front + 0.24, "#2f2d2e", r=0), B(1.5, 0.05, 0.05, x, -3.42, front + 0.24, "#2f2d2e", r=0)] + [B(0.03, 0.78, 0.03, x - 0.72 + k * 0.206, -3.4, front + 0.24, "#2f2d2e", r=0) for k in range(8)]
        p += [S(0.17, 0.13, 0.14, x - 0.55 + k * 0.275, -2.55, front + 0.26, ["#d9506a", "#6fa36c", "#ef8aa0"][k % 3], n=8) for k in range(5)]
    x2 = at["balcony"][0]
    p += [B(4.6, 0.34, 5.5, x2 + 0.1, -0.62, -0.02, "#e6d8bf", r=0.02)] + [B(0.3, 0.7, 1.2, x2 + s, -1.3, front - 1.0, "#e0d2b8", r=0.05) for s in (-1.4, 1.6)]
    # The zinc roof, with its little windows and chimneys.
    top = [B(w + 0.3, 0.2, 1.1, m, h + 0.14, -3.1, "#fbf6ea", r=0.02), B(w, 0.9, 0.7, m, h + 0.34, -3.5, zinc, r=0), B(w + 0.2, 0.1, 0.9, m, h + 1.22, -3.5, "#a9b4c2", r=0.02)] + [B(0.05, 0.9, 0.05, x0 + (i + 0.5) * w / 40, h + 0.34, -3.13, "#77859a", r=0) for i in range(40)]
    for i, x in enumerate((x0 + 2.2, m - 2.6, m + 2.4, x1 - 2.6)):
        top += panes(x, h + 0.5, -3.05, 0.6, 0.72, "#fbf6ea", "#ffe6b0" if i % 2 else "#bfe0f2") + [B(0.9, 0.12, 0.4, x, h + 1.32, -3.15, "#a9b4c2", r=0.04)]
    for x in (x0 + 4.6, x1 - 5.0):
        top += [B(1.1, 0.8, 0.5, x, h + 1.25, -3.55, "#d9b48f", r=0.02)] + [C(0.09, 0.3, x + k * 0.27, h + 2.0, -3.55, "#c8714f") for k in (-1, 0, 1)]
    top += [B(1.4, h + 0.42, 5.2, at["bath"][0] - 2.1 - 0.82, -0.243, 0.0, cream_, r=0)]
    place("paris", "Paris apartment", "h-paris", (at["bath"][0] - 2.1, -front, at["balcony"][0] + 2.4, front), living, [prop(p), prop(top + fills(at, [("bath", 4.2)], h, front))],
          [door_tap(living), *window_taps(living, bed, kitchen, bath)], {"tall": 4.7, "wide": 4.2}, {"start": {"at": [-2.3, -0.9]}, "door": {"at": [-2.9, -1.95]}})


# ---------- The brownstone: deep colors, a bay window with a cushioned seat, a dining room between bookcases, and stairs up to the bedroom ----------
def brownstone():
    front, h, gap, gh = 2.8, 3.15, 0.75, 2.4
    at = layout([("bath", 4.2, 5.2), None, ("bed", 5.8, 5.4), None, ("living", 7.6, 5.6), ("dining", 5.0, 5.6), ("kitchen", 4.6, 5.6)], front, "living")
    ways, wood, walnut = [("left", gap, front, gh), ("right", gap, front, gh)], ("darkboards", 0), {"trim": "#5a3626", "crown": 0.2, "round": True, "casing": "#5a3626"}
    living = bones(room("brownstone", 7.6, 5.6, h, surf(wall=("boiserie", 5), floor=wood, window=("slim", 2), curtain=("none", 0), door=("smooth", 2)), [
        it("loft-leather-sofa", -0.95, -0.35, 1, 0), it("paris-rug", 0.7, -0.35, 0, 3), it("mid-coffee", 0.45, -0.35, 1, 0, id="low"), it("farm-wing-chair", 1.75, 0.3, 3, 3),
        it("paris-fireplace", 3.53, -1.25, 3, 3, id="fire"), hung("th-brass-mirror", "right", -1.25, 1.85, 0), onto("fire", "cook-candlesticks", 0.5, col=6), onto("fire", "paris-flowers", -0.5, col=2),
        it("deco-palm", -3.15, -0.6, 0, 0), hung("paris-gallery", "left", -0.6, 1.9, 3), it("th-fringe-lamp", -0.85, -2.0, 0, 3), it("farm-chandelier", 0.6, -0.2, 0, 0),
        onto("low", "th-book-stack", -0.35, col=0), onto("low", "th-tea-tray", 0.25, col=1),
    ], [], window=(1.35, 1.75, 2.1, 2.1), door=(-3.1, 1.0, 2.3), spawn=(-2.5, -0.9), kind="living", at=at["living"], gaps=[("right", gap, front, gh)], sees="terrace", inner=[(-1.75, 1.0, 2.25, "brownstone-bed")]), {**walnut, "bay": {"deep": 0.75, "c": "#8c3a3a"}}, {"brownstone-bed": "up"})
    dining = bones(room("brownstone-dining", 5.0, 5.6, h, surf(wall=("boiserie", 7), floor=wood, window=("slim", 2), curtain=("none", 0), door=("smooth", 2)), [
        it("paris-bookcase", -1.6, -2.5, 0, 1), it("paris-bookcase", 1.6, -2.5, 0, 1), it("paris-rug", 0.0, -0.4, 0, 4), it("mid-dining", 0.0, -0.45, 0, 3, id="table"),
        *seats("paris-chair", 5, (-0.45, -1.2, 0), (0.45, -1.2, 0), (-0.45, 0.32, 2), (0.45, 0.32, 2)), it("deco-chandelier", 0.0, -0.45, 0, 0), onto("table", "cook-candlesticks", 0.45, col=6), onto("table", "paris-flowers", -0.1, col=2), onto("table", "fruit-bowl", -0.6, col=4),
    ], [], window=(0.0, 1.75, 1.15, 2.1), kind="dining", at=at["dining"], gaps=ways, sees="terrace"), walnut)
    kitchen = bones(room("brownstone-kitchen", 4.6, 5.6, h, surf(wall=("subwaytile", 0), floor=("marblecheck", 3), window=("slim", 2), curtain=("none", 0), door=("smooth", 2)), run(4.6, 5.6, -2.25, [
        ("kit-fridge", 2), ("kit-drawers", 2, "tea"), ("kit-range", 2), ("kit-sink", 2), ("kit-drawers", 2, "last"), ("kit-drawers", 2, "end")]) + [
        hung("cook-rail", "back", -0.3, 1.7, 3), it("kit-island", 0.0, -0.35, 0, 4, id="isle"), *seats("cook-stool-cane", 1, (-0.5, 0.45, 2), (0.3, 0.45, 2)), it("cook-pendants", 0.0, -0.35, 0, 3), onto("isle", "cook-lemons", -0.45, col=1), onto("isle", "cook-branches", 0.5, col=2),
        onto("tea", "cook-kettle", col=2), onto("last", "cook-boards", col=1), onto("end", "cook-coffee", col=1), hung("cook-stilllife", "right", -1.0, 1.75, 4), it("sm-olive-tree", 1.82, 0.6, 0, 3),
    ], [], window=(1.05, 1.95, 1.4, 1.4), kind="kitchen", at=at["kitchen"], gaps=[("left", gap, front, gh)], sees="terrace"), walnut)
    bed = bones(room("brownstone-bed", 5.8, 5.4, h, surf(wall=("bouquet", 5), floor=wood, window=("slim", 2), curtain=("sheer", 1), door=("smooth", 2)), [
        it("th-brass-bed", 0.0, -1.55, 0, 3), it("deco-nightstand", -1.25, -2.35, 0, 0, id="l"), it("deco-nightstand", 1.25, -2.35, 0, 0, id="r"), onto("r", "th-book-stack", col=0), onto("l", "th-brass-lamp", col=0), it("paris-rug", 0.0, 0.0, 0, 0), it("paris-bergere", -2.2, 0.7, 1, 4), it("deco-chandelier", 0.0, 0.0, 0, 0),
        it("th-old-dresser", 2.6, -0.7, 3, 0, id="chest"), hung("th-brass-mirror", "right", -0.7, 1.75, 0), onto("chest", "paris-flowers", 0.3, col=2), onto("chest", "th-tea-tray", -0.2, col=4), hung("paris-art", "left", 0.55, 1.8, 0), it("fern-stand", 2.4, 0.75, 0, 0),
    ], [], window=(0.0, 1.85, 1.9, 1.9), kind="bed", at=at["bed"], sees="terrace", inner=[(2.25, 0.85, 2.2, "brownstone-bath"), (-2.3, 0.9, 2.2, "brownstone")]), walnut, {"brownstone": "down"})
    bath = bones(room("brownstone-bath", 4.2, 5.2, h, surf(wall=("zellige", 2), floor=("marblecheck", 3), window=("slim", 2), curtain=("none", 0), door=("smooth", 2)), [
        it("paris-tub", -1.1, -1.95, 0, 4, id="tub"), it("deco-basin", 0.5, -2.32, 0, 2), hung("th-brass-mirror", "back", 0.5, 1.75, 0), it("kit-shower", -1.65, 0.1, 1, 0), it("kit-toilet", 1.75, -0.75, 3, 0), it("kit-bath-mat", -0.7, -1.05, 0, 6), it("kit-stool-bath", -0.02, -1.55, 0, 2),
        hung("kit-towel-rail", "right", 0.35, 1.25, 6), it("globe-pendant", 0.0, -0.4, 0, 0), it("spa-fern", 1.7, 1.2, 0, 1),
    ], [], window=(-1.1, 2.0, 1.4, 1.5), kind="bath", at=at["bath"], sees="terrace", inner=[(1.6, 0.85, 2.2, "brownstone-bed")]), walnut)

    x0, x1 = span(at, "bath", "kitchen", 4.2, 4.6, 1.2, 1.2)
    w, m, stone, dark = x1 - x0, (x0 + x1) / 2, "#8e4f3f", "#5f342c"
    p = [B(w, 9, 0.5, m, -9.24, front - 0.35, stone, r=0), B(w + 0.3, 0.22, 0.85, m, -0.46, front - 0.24, dark, r=0.03)]
    n = round(w / 2.5)
    for i in range(n):
        x = x0 + (i + 0.5) * w / n
        p += [B(0.12, 0.2, 0.3, x + (k - 2.5) * w / n / 6, -0.68, front - 0.02, dark, r=0.02) for k in range(6)]
        p += glazed(x, -3.6, front - 0.1, 1.2, 2.0, i, "#3f2723", 2, 2, "#a8715c") + [B(1.6, 0.24, 0.2, x, -2.44, front - 0.02, "#a8715c", r=0.03)]
        p += [S(0.3, 0.2, 0.16, x - 0.4 + k * 0.4, -3.5, front + 0.1, ["#4f7a55", "#6d9a63", "#3f6a4c"][(i + k) % 3], n=8) for k in range(3)]
    top = [B(w + 0.4, 0.3, 1.2, m, h + 0.16, -3.15, dark, r=0.03), B(w, 0.5, 0.7, m, h + 0.44, -3.4, stone, r=0), B(w + 0.3, 0.14, 1.0, m, h + 0.92, -3.35, dark, r=0.02)] + [B(0.12, 0.26, 0.24, x0 + (i + 0.5) * w / 44, h + 0.66, -2.98, dark, r=0.02) for i in range(44)]
    top += [B(1.4, h + 0.42, 5.2, at["bath"][0] - 2.1 - 0.82, -0.243, 0.0, stone, r=0)]
    place("brownstone", "Brownstone", "h-brownstone", (at["bath"][0] - 2.1, -front, at["kitchen"][0] + 2.3, front), living, [prop(p), prop(top + fills(at, [("bath", 4.2), ("bed", 5.8)], h, front))],
          [door_tap(living), *window_taps(living, bed, dining, kitchen, bath), {"id": "bay", "label": "Window seat", "icon": "seat", "at": [living["at"][0] + 1.35, 0, -3.0], "box": [2.0, 0.6, 0.7], "stand": [living["at"][0] + 1.35, -2.35], "act": "bay"}], {"tall": 4.6, "wide": 4.2}, {"start": {"at": [-2.5, -0.9]}, "door": {"at": [-3.1, -1.95]}})


def main():
    greenhouse()
    tokyo()
    paris()
    brownstone()


if __name__ == "__main__":
    main()
