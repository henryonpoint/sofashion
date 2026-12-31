"""The bathroom of every home, and the walk-in closets of the big ones. No two bathrooms are laid out alike: tiny ones in the city, dressed-up ones in the big houses.
Used by homes.py, homes_dream.py and homes_more.py, which put them beside the other rooms. SIZE has how wide and deep each is."""
from homes import *
from homes_dream import bones
from homes_more import tint, paint

# Home: the bathroom, and the closet if there is one.
SIZE = {
    "dorm": ((2.4, 3.0), None), "home": ((3.0, 3.6), None), "loft": ((2.9, 3.7), None), "nyloft": ((2.7, 3.7), None), "tokyo": ((3.0, 3.6), None), "houseboat": ((2.5, 3.3), None), "greenhouse": ((3.0, 3.6), None),
    "cottage": ((3.8, 4.8), None), "cabin": ((4.0, 5.0), None), "paris": ((3.2, 5.6), (3.4, 5.6)), "brownstone": ((4.4, 5.2), (3.8, 5.2)),
    "penthouse": ((6.6, 5.4), (5.8, 5.4)), "beachhouse": ((6.2, 5.2), (5.4, 5.2)), "bungalow": ((6.4, 5.4), (6.0, 5.4)), "family": ((6.0, 5.4), (5.6, 5.4)), "villa": ((6.4, 5.4), (5.4, 5.4)),
    "champs": ((4.4, 5.0), (4.2, 5.0)), "versailles": ((6.6, 5.4), (6.0, 5.4)), "it-villa": ((6.8, 5.4), (5.2, 5.4)),
    "as-sky": ((6.2, 5.0), (5.6, 5.0)), "as-house": ((6.0, 5.2), (5.0, 5.2)),
    "mt-house": ((6.8, 5.4), (5.4, 5.4)),
}
W = {k: b[0] for k, (b, c) in SIZE.items()}
CW = {k: c[0] for k, (b, c) in SIZE.items() if c}


def spots(home, *which):
    """(id, w, d) for layout()."""
    b, c = SIZE[home]
    return [("bath", *b) if q == "bath" else ("closet", *c) for q in which]


# How deep the plans of the smallest rooms were drawn. Their front is cut off, so everything keeps its distance to the back wall.
DRAWN = {"home": 4.2, "loft": 4.4, "nyloft": 4.4, "tokyo": 4.2, "houseboat": 3.8, "greenhouse": 4.2}


def cap(at, home, h, front, col, to=-3.2, g=None):
    """The roof behind a bathroom that is less deep than the rooms beside it."""
    w, d = SIZE[home][0]
    a = front - d - 0.32
    x = at["bath"][0]
    side = 1 if x > 0 else -1  # it reaches over the outer wall, and stays inside the wall of the room beside it
    lo, hi = sorted((x - side * (w / 2 + 0.05), x + side * (w / 2 + 0.375)))
    return [B(hi - lo, h + 0.16, a - to, (lo + hi) / 2, 0, (a + to) / 2, col, r=0, **({"g": g} if g else {}))] if a - to > 0.05 else []


class Fit:
    """Puts things against the walls of a room of this size."""
    def __init__(self, w, d):
        self.w, self.d = w, d

    def back(self, item, x, col=0, off=0, rot=0, **k):
        s = ITEMS[item]["size"]
        return it(item, x, -self.d / 2 + s[0 if rot % 2 else 2] / 2 + off, rot, col, **k)

    def left(self, item, z, col=0, off=0, **k):
        return it(item, -self.w / 2 + ITEMS[item]["size"][2] / 2 + off, z, 1, col, **k)

    def right(self, item, z, col=0, off=0, **k):
        return it(item, self.w / 2 - ITEMS[item]["size"][2] / 2 - off, z, 3, col, **k)

    def way(self, side):
        """The opening between bathroom and closet, near the front."""
        return (side, self.d / 2 - 2.05, self.d / 2 - 0.45, 2.3)


def snug(home, id, w, d, h, start, items, boxes, **k):
    """A room() drawn deeper than it is: what is on the floor or on a side wall moves with the back wall."""
    new = SIZE[home][0][1]
    s = (d - new) / 2
    for i in items:
        if i.get("wall") in ("left", "right"):
            i["x"] += s
        elif not i.get("on") and not i.get("wall"):
            i["z"] += s
    return room(id, w, new, h, start, items, boxes, **k)


L, R, BK = "left", "right", "back"


# ---------- Tiny ones ----------
def dorm(at):
    """Just big enough: a corner shower, the smallest sink, hooks for two towels."""
    q = Fit(*SIZE["dorm"][0])
    return bones(room("dorm-bath", q.w, q.d, 3.0, surf(wall=("subwaytile", 2), floor=("littlehex", 1), window=("slim", 0), curtain=("none", 0), door=("smooth", 0)), [
        it("spa-corner-shower", -q.w / 2 + 0.46, -q.d / 2 + 0.46, 0, 3, id="shower"), q.back("spa-corner-sink", 0.13, 3), hung("spa-mirror-arch", BK, 0.13, 1.62, 2), q.right("kit-toilet", -0.62, 0), hung("spa-over-shelf", R, -0.62, 1.72, 3),
        hung("spa-towel-hooks", R, 0.5, 1.52, 3), hung("spa-caddy", L, -0.2, 1.55, 0), q.left("spa-hamper", -0.22, 1), it("kit-bath-mat", 0.15, -0.55, 0, 3), it("sc-saucer-pendant", 0.15, 0.1, 0, 2),
    ], [], window=(0.86, 1.95, 0.42, 0.95), kind="bath", at=at, sees="campus", gaps=[(L, 0.3, 1.5, 2.2)]), {})


def apartment(at):
    """A curtain shower in the corner, a pedestal sink under a round mirror and shelves over the toilet."""
    q = Fit(W["home"], DRAWN["home"])
    return snug("home", "home-bath", q.w, q.d, 3.1, surf(wall=("beadboard", 0), floor=("hexflower", 1), window=("steel", 1), curtain=("none", 0)), [
        it("spa-corner-shower", -q.w / 2 + 0.46, -q.d / 2 + 0.46, 0, 3, id="shower"), q.back("spa-radiator", -0.07, 3), it("spa-eucalyptus", 0, 0, 0, 0, on="sill"), q.left("kit-toilet", -0.62, 3), hung("spa-over-shelf", L, -0.62, 1.72, 1),
        q.right("kit-pedestal", -0.45, 3), hung("kit-round-mirror", R, -0.45, 1.72, 3), hung("spa-sconce-globe", R, 0.08, 1.75, 0), hung("spa-towel-hooks", R, 0.75, 1.5, 1), it("kit-bath-mat", 0.1, -0.75, 0, 3), q.left("th-plant-stand", 0.35, 1), it("cook-ribbed", 0.42, 0.2, 0, 0),
    ], [], window=(-0.07, 1.95, 0.55, 1.15), kind="bath", at=at, inner=[(1.0, 0.8, 2.1, "home-bed")])


def loft(at):
    """Glass, brass and black tile: the shower fills one corner."""
    q = Fit(W["loft"], DRAWN["loft"])
    return snug("loft", "loft-bath", q.w, q.d, 3.2, surf(wall=("subwaytile", 5), floor=("littlehex", 0), window=("steel", 0), curtain=("none", 0)), [
        q.back("kit-shower", q.w / 2 - 0.55, 4, id="shower"), q.right("kit-vanity", -0.6, 2, id="basin"), hung("spa-mirror-cabinet", R, -0.6, 1.68, 4), q.left("spa-toilet", -0.75, 2), hung("quiet-ink-art", L, -0.72, 1.85, 3), hung("spa-warm-rail", L, 0.2, 1.4, 4),
        it("kit-bath-mat", 0.45, -0.95, 0, 4), it("kit-stool-bath", 1.18, 0.35, 3, 2, id="stool"), onto("stool", "spa-towels", col=0), q.left("spa-fern", 1.0, 1), it("cook-ribbed", 0.1, 0.1, 0, 3),
    ], [], window=(-0.08, 1.95, 0.55, 1.3), kind="bath", at=at, sees="city", inner=[(-0.95, 0.8, 2.1, "loft-bed")])


def nyloft(at, low, beams):
    """An old New York bathroom: tub, shower and curtain in one, a window up high, black hex tile, a radiator and a toilet with a chain."""
    q = Fit(W["nyloft"], DRAWN["nyloft"])
    return bones(snug("nyloft", "nyloft-bath", q.w, q.d, low, surf(wall=("subwaytile", 1), floor=("littlehex", 3), window=("steel", 0), curtain=("none", 0)), [
        q.back("spa-tub-shower", -q.w / 2 + 0.77, 0, id="tub"), q.left("spa-high-toilet", -0.92, 0), q.left("spa-radiator", 0.0, 0, id="heat"), onto("heat", "spa-towels", 0.12, col=1), q.right("kit-pedestal", -0.55, 0), hung("spa-mirror-cabinet", R, -0.55, 1.68, 4), hung("spa-sconce-globe", R, -0.02, 1.75, 1),
        hung("spa-towel-hooks", R, 0.6, 1.5, 4), it("kit-bath-mat", 0.1, -0.75, 0, 4), hung("loft-ink-canvas", L, 0.0, 1.75, 0), it("globe-pendant", 0.25, 0.1, 0, 0),
    ], [], window=(-0.58, 2.8, 1.25, 0.72), kind="bath", at=at, sees="city", inner=[(0.8, 0.85, 2.15, "nyloft-bed")]), beams)


def tokyo(at, h, oak):
    """Wash first on the little stool, then soak in the deep cedar tub."""
    q = Fit(W["tokyo"], DRAWN["tokyo"])
    return bones(snug("tokyo", "tokyo-bath", q.w, q.d, h, surf(wall=("stackedtile", 0), floor=("slate", 0), window=("shoji", 0), curtain=("none", 0)), [
        q.back("spa-cedar-tub", -q.w / 2 + 0.7, 0, id="tub"), hung("spa-shower", L, -0.35, 1.35, 1), it("kit-stool-bath", -0.75, -0.35, 1, 1), q.left("kit-stool-bath", 0.35, 1, id="stool"), onto("stool", "spa-bucket", 0, 0, 0),
        q.right("quiet-basin", -0.45, 0), hung("kit-round-mirror", R, -0.45, 1.6, 1), q.right("kit-toilet", 0.35, 0), hung("spa-over-shelf", R, 0.42, 1.72, 1), it("kit-bath-mat", 0.5, -0.5, 1, 1), q.left("spa-fern", 1.15, 0), it("cook-ribbed", 0.1, -0.1, 0, 0),
    ], [], window=(-0.78, 1.62, 1.15, 0.85), kind="bath", at=at, sees="terrace", inner=[(0.98, 0.8, 2.1, "tokyo-bed")]), oak)


def houseboat(at, h, brass):
    """As clever as a ship's cabin: the sink under a porthole, the shower in the bow."""
    q = Fit(W["houseboat"], DRAWN["houseboat"])
    return bones(snug("houseboat", "houseboat-bath", q.w, q.d, h, surf(wall=("beadboard", 4), floor=("littlehex", 0), window=("round", 5), curtain=("none", 0)), [
        it("spa-corner-shower", q.w / 2 - 0.46, -q.d / 2 + 0.46, 3, 6, id="shower"), q.back("spa-corner-sink", -0.02, 6), q.right("kit-toilet", -0.35, 0), hung("spa-over-shelf", R, -0.42, 1.7, 2), hung("spa-mirror-arch", L, -0.55, 1.6, 1), q.left("spa-bench", -0.5, 0, id="seat"), onto("seat", "spa-towels", 0.1, col=2),
        hung("spa-towel-hooks", L, 0.45, 1.5, 6), hung("coast-art", R, 0.6, 1.6, 0), it("kit-bath-mat", 0.05, -0.75, 1, 6), q.right("spa-hamper", 0.35, 0), it("farm-lantern", 0.0, 0.1, 0, 0),
    ], [], window=(-0.02, 1.62, 0.5, 0.5), kind="bath", at=at, sees="canal", inner=[(-0.78, 0.8, 2.05, "houseboat-bed")]), brass)


def greenhouse(at, e):
    """A tub under the biggest window it could have, and plants wherever they fit."""
    q = Fit(W["greenhouse"], DRAWN["greenhouse"])
    return bones(snug("greenhouse", "greenhouse-bath", q.w, q.d, e, surf(wall=("halftile", 1), floor=("terracotta", 3), window=("arch", 6), curtain=("none", 0)), [
        q.back("paris-tub", -0.58, 1, 0.04, id="tub"), q.left("farm-sink-stand", -0.25, 0), hung("spa-mirror-scallop", L, -0.25, 1.65, 1), q.right("kit-toilet", -0.55, 3), hung("spa-over-shelf", R, -0.55, 1.7, 1), it("spa-eucalyptus", -0.45, 0, 0, 1, on="sill"), it("succulents", 0.35, 0, 0, 0, on="sill"),
        it("th-hanging-ivy", 0.4, -1.65, 0, 0), it("trailing-plant", -1.2, -0.95, 0, 0), q.right("spa-fern", 0.3, 0), q.left("monstera", 0.85, 0), hung("spa-robe", R, 0.85, 1.4, 1), it("kit-bath-mat", 0.0, -0.75, 0, 3), it("cook-ribbed", 0.1, 0.0, 0, 1),
    ], [], window=(-0.58, 1.75, 1.5, 1.45), kind="bath", at=at, sees="garden", inner=[(1.0, 0.8, 2.1, "greenhouse-bed")]), {"trim": "#fbf8f1"})


# ---------- In between, with character ----------
def cottage(at):
    """The tub stands along the wall, with roses around and a skirt on the basin."""
    q = Fit(*SIZE["cottage"][0])
    return room("cottage-bath", q.w, q.d, 2.9, surf(wall=("garden", 0), floor=("oldboards", 2), window=("lattice", 0), curtain=("cafe", 1)), [
        q.left("spa-rolltop", -1.1, 0, 0.08, id="tub"), q.back("spa-radiator", -0.1, 1, id="heat"), onto("heat", "tulips", -0.2), it("hydrangea", 0.25, 0, 0, 0, on="sill"), q.right("cc-skirted-basin", -0.75, 2), hung("spa-mirror-scallop", R, -0.75, 1.65, 0), hung("cc-twin-sconce", R, -0.05, 1.75, 0),
        q.left("kit-toilet", 0.35, 0), hung("spa-over-shelf", L, 0.35, 1.7, 0), it("dune-round-rug", 0.15, -0.55, 0, 0), it("kit-stool-bath", -0.75, -0.65, 1, 0, id="stool"), onto("stool", "spa-candles"), q.right("spa-hamper", 0.15, 0), hung("spa-towel-hooks", R, 0.95, 1.45, 0), it("spa-fern", -1.5, 1.2, 0, 0), it("cc-skirt-pendant", 0.1, -0.2, 0, 2),
    ], [], window=(-0.1, 1.72, 1.3, 1.15), kind="bath", at=at, sees="country", inner=[(1.35, 0.8, 2.05, "cottage-bed")])


def cabin(at, e, look):
    """A hammered copper tub by the snowy window and a big stone shower."""
    q = Fit(*SIZE["cabin"][0])
    return bones(room("cabin-bath", q.w, q.d, e, surf(wall=("fieldstone", 2), floor=("slate", 3), window=("grid", 2), curtain=("none", 0), door=("smooth", 4)), [
        q.back("spa-hammered-tub", -0.95, 0, 0.08, id="tub"), q.left("spa-grand-shower", -0.35, 1, id="shower"), q.right("th-old-washstand", -0.75, 0), hung("kit-round-mirror", R, -0.75, 1.62, 1), hung("spa-warm-rail", R, 0.05, 1.45, 2), q.right("spa-high-toilet", 0.75, 0),
        it("dune-stump", 0.18, -1.95, 0, 0, id="log"), onto("log", "spa-candles"), it("kit-bath-mat", -0.35, -1.15, 0, 2), it("th-velvet-footstool", 0.15, 0.15, 0, 2), q.left("sm-blanket-basket", 1.0, 0), it("farm-lantern", 0.2, -0.4, 0, 0),
    ], [], window=(-0.95, 1.8, 1.7, 1.15), kind="bath", at=at, sees="snow", inner=[(1.42, 0.85, 2.1, "cabin-bed")]), look)


def paris(at, h, white):
    """Long and elegant: a black and white floor all the way to the tub under the tall window. The dressing room is through the opening."""
    q = Fit(*SIZE["paris"][0])
    bath = bones(room("paris-bath", q.w, q.d, h, surf(wall=("boiserie", 3), floor=("marblecheck", 0), window=("slim", 6), curtain=("sheer", 0), door=("smooth", 8)), [
        q.back("paris-tub", -0.55, 0, 0.06, id="tub"), q.left("spa-console-sink", -0.75, 0, id="basin"), hung("paris-mirror", L, -0.75, 1.98, 0), hung("paris-sconce", L, -1.62, 1.85, 0), hung("paris-sconce", L, 0.12, 1.85, 0), q.right("spa-high-toilet", -1.25, 0), hung("paris-art", R, -0.35, 1.85, 3), q.right("quiet-bench", 0.05, 0),
        q.right("topiary", 1.15, 0), it("paris-chandelier", 0.1, -0.5, 0, 0), it("spa-rug", 0.1, -1.35, 0, 0),
    ], [], window=(-0.55, 1.95, 1.15, 2.1), kind="bath", at=at["bath"], sees="roofs", inner=[(1.05, 0.85, 2.3, "paris-bed")], gaps=[q.way(L)]), white)
    c = Fit(*SIZE["paris"][1])
    k = 4
    closet = bones(room("paris-closet", c.w, c.d, h, surf(wall=("boiserie", 3), floor=("oakbone", 0), door=("smooth", 8)), [
        *run(c.w, c.d, -c.d / 2 + 0.62, [("closet-dresses", k), ("closet-shoe-wall", k), ("closet-tops", k)], L), c.back("closet-three-mirror", 0.15, k), *run(c.w, c.d, -c.d / 2 + 0.62, [("closet-bag-shelves", k)], R), hung("closet-hat-pegs", R, -0.35, 1.75, k), c.right("closet-shoe-bench", -0.35, k),
        it("closet-pouf", 0.15, -0.95, 0, k), it("dune-round-rug", 0.15, -0.95, 0, 0), it("closet-chandelier", 0.15, -0.95, 0, k), 
    ], [], kind="closet", at=at["closet"], gaps=[c.way(R)]), white)
    return bath, closet


def brownstone(at, h, walnut):
    """Deep green tile, brass and an old brick-red closet full of coats behind it."""
    q = Fit(*SIZE["brownstone"][0])
    green = dict(wall={"a": "#2c5344", "b": "#5b7f6e"})
    bath = bones(paint(room("brownstone-bath", q.w, q.d, h, surf(wall=("subwaytile", 2), floor=("marblecheck", 2), window=("slim", 2), curtain=("none", 0), door=("smooth", 2)), [
        q.back("spa-slipper-tub", -0.35, 4, 0.06, id="tub"), q.back("spa-radiator", -1.75, 2), q.left("spa-console-sink", -0.75, 0, id="basin"), hung("th-brass-mirror", L, -1.21, 1.75, 0), hung("th-brass-mirror", L, -0.29, 1.75, 0), hung("deco-sconce", L, -0.75, 1.75, 0), onto("basin", "paris-flowers", 0, col=2),
        q.right("kit-shower", 0.55, 3, id="shower"), q.right("spa-high-toilet", -0.55, 1), hung("spa-warm-rail", R, -1.25, 1.45, 3), it("paris-rug", 0.0, -0.2, 0, 3), it("th-velvet-footstool", 0.35, -0.75, 0, 0), it("deco-chandelier", 0.0, -0.4, 0, 0),
    ], [], window=(-0.35, 1.95, 1.5, 1.7), kind="bath", at=at["bath"], sees="terrace", inner=[(1.6, 0.85, 2.2, "brownstone-bed")], gaps=[q.way(L)]), **green), walnut)
    c = Fit(*SIZE["brownstone"][1])
    k = 9
    closet = bones(room("brownstone-closet", c.w, c.d, h, surf(wall=("bouquet", 5), floor=("darkboards", 0), door=("smooth", 2)), [
        *run(c.w, c.d, -1.84, [("closet-tops", k), ("closet-shoe-wall", k), ("closet-dresses", k)], BK), *run(c.w, c.d, -c.d / 2 + 0.6, [("closet-coats", k), ("closet-sweaters", k)], L), c.left("closet-three-mirror", 0.98, k), hung("closet-scarves", R, -0.75, 1.7, k), c.right("closet-shoe-bench", -0.85, k),
        it("closet-pouf", 0.35, -0.5, 0, k), it("paris-rug", 0.35, -0.45, 0, 3), it("deco-chandelier", 0.35, -0.5, 0, 0),
    ], [], kind="closet", at=at["closet"], gaps=[c.way(R)]), walnut)
    return bath, closet


# ---------- The big ones ----------
def penthouse(at):
    """Dark marble and gold: the tub in the middle of the window with the whole city behind it."""
    q = Fit(*SIZE["penthouse"][0])
    k = 4
    bath = room("penthouse-bath", q.w, q.d, 3.6, surf(wall=("marblewall", 3), floor=("marbletile", 3), window=("slim", 3), curtain=("none", 0)), [
        it("deco-tub", 0.0, -1.7, 0, 2, id="tub"), q.back("spa-grand-shower", -2.4, k, id="shower"), q.back("kit-toilet", 1.78, k), q.right("spa-grand-vanity", -0.35, k, id="basin"), hung("spa-wide-mirror", R, -0.35, 1.78, k), hung("deco-sconce", R, -1.35, 1.8, 0), hung("deco-sconce", R, 0.65, 1.8, 0),
        q.left("spa-makeup-vanity", -0.45, 3), it("spa-vanity-stool", -2.45, -0.45, 0, 3), it("paris-chaise", 0.35, 0.95, 2, 0), it("quiet-side", 1.28, -1.75, 0, 3, id="drum"), onto("drum", "spa-candles"), it("orchid", 0, 0, 0, 0, on="basin", y=0.83),
        it("closet-chandelier", 0.0, -0.3, 0, 3), q.right("sm-olive-tree", 1.55, 3), it("paris-rug", 0.0, -0.2, 0, 1),
    ], [], window=(0.0, 1.85, 2.8, 2.5), kind="bath", at=at["bath"], inner=[(2.62, 0.8, 2.1, "penthouse-bed")], gaps=[q.way(L)])
    c = Fit(*SIZE["penthouse"][1])
    k = 3
    closet = room("penthouse-closet", c.w, c.d, 3.6, surf(wall=("grasscloth", 0), floor=("chevron", 0)), [
        *run(c.w, c.d, -2.4, [("closet-dresses", k), ("closet-shoe-wall", k), ("closet-bag-shelves", k), ("closet-tops", k)], BK), *run(c.w, c.d, -c.d / 2 + 0.6, [("closet-sweaters", k), ("closet-coats", k)], L), c.left("closet-three-mirror", 0.85, k), *run(c.w, c.d, -c.d / 2 + 0.6, [("closet-tops", k), ("closet-coats", k)], R),
        it("closet-island", 0.0, -0.75, 0, k, id="isle"), onto("isle", "closet-jewel-tree", -0.5, col=k), onto("isle", "paris-flowers", 0.5), it("closet-pouf", 0.0, 0.85, 0, k), it("paris-rug", 0.0, -0.1, 0, 1), it("closet-chandelier", 0.0, -0.75, 0, k),
    ], [], kind="closet", at=at["closet"], gaps=[c.way(R)])
    return bath, closet


def beachhouse(at, beams):
    """Pale oak, stone and the sea: the tub stands by the arches, the shower is big enough to dance in."""
    q = Fit(*SIZE["beachhouse"][0])
    bath = bones(room("beachhouse-bath", q.w, q.d, 3.2, surf(wall=("limewash", 0), floor=("slabs", 0), window=("arches", 0), curtain=("none", 0)), [
        it("quiet-tub", -1.33, -1.58, 0, 1, id="tub"), q.back("spa-grand-shower", 2.2, 1, id="shower"), q.left("spa-grand-vanity", 0.2, 1, id="basin"), hung("dune-wall-mirror", L, -0.4, 1.75, 0), hung("dune-wall-mirror", L, 0.8, 1.75, 0), hung("coast-sconce", L, 0.2, 1.8, 0),
        q.right("kit-toilet", -1.2, 1), q.right("spa-makeup-vanity", -0.2, 8), it("dune-pouf", 2.0, -0.2, 0, 0), it("dune-bench", -0.6, 0.35, 0, 0), it("dune-round-rug", -0.6, 0.1, 0, 1),
        it("dune-stump", -0.28, -1.9, 0, 0, id="log"), onto("log", "spa-candles"), it("sm-olive-tree", -2.66, -2.24, 0, 0), it("dune-rattan-pendant", -0.4, -0.3, 0, 0),
    ], [], window=(-1.4, 1.6, 2.7, 2.1), kind="bath", at=at["bath"], sees="sea", inner=[(0.72, 0.8, 2.1, "beachhouse-bed")], gaps=[q.way(R)]), beams(5))
    c = Fit(*SIZE["beachhouse"][1])
    k = 8
    closet = bones(room("beachhouse-closet", c.w, c.d, 3.2, surf(wall=("limewash", 0), floor=("bleachoak", 1), window=("arches", 0), curtain=("none", 0)), [
        c.back("closet-shoe-wall", -2.08, k), c.back("closet-dresses", -0.86, k), c.back("closet-three-mirror", 0.62, k), c.back("closet-bag-shelves", 2.08, k), *run(c.w, c.d, -c.d / 2 + 0.6, [("closet-tops", k), ("closet-sweaters", k)], L), *run(c.w, c.d, -c.d / 2 + 0.6, [("closet-tops", k), ("closet-coats", k)], R),
        hung("closet-hat-pegs", R, 0.75, 1.75, k), c.right("closet-shoe-bench", 0.75, k), it("closet-island", 0.1, -0.7, 0, k, id="isle"), onto("isle", "dune-grasses", 0.5), onto("isle", "closet-bag-stand", -0.45, col=k), it("dune-pouf", 0.1, 0.65, 0, 0), it("dune-round-rug", 0.1, -0.2, 0, 0), it("dune-rattan-pendant", 0.1, -0.7, 0, 0),
    ], [], kind="closet", at=at["closet"], gaps=[c.way(L)]), beams(5))
    return bath, closet


def bungalow(at, h, gap):
    """Glamour with a mirror on each side of the tub: one washbasin for her, one for whoever stays."""
    q = Fit(*SIZE["bungalow"][0])
    bath = room("bungalow-bath", q.w, q.d, h, surf(wall=("marblewall", 1), floor=("travertile", 1), window=("slim", 3), curtain=("none", 0)), [
        it("spa-slipper-tub", 0.0, -1.7, 0, 1, id="tub"), *[q.back("kit-vanity", s * 1.78, 2) for s in (-1, 1)], *[hung("spa-mirror-arch", BK, s * 1.78, 1.85, 0) for s in (-1, 1)], *[hung("spa-sconce-globe", BK, s * 2.3, 1.85, 0) for s in (-1, 1)],
        q.left("spa-grand-shower", -0.75, 2, id="shower"), q.right("spa-toilet", -1.8, 1), q.right("spa-makeup-vanity", -0.35, 2), it("spa-vanity-stool", 2.35, -0.35, 0, 2), it("quiet-bench", 0.0, 0.3, 0, 0), it("quiet-rug", 0.0, 0.0, 0, 1), it("closet-chandelier", 0.0, -0.2, 0, 2),
            ], [], window=(0.0, 1.95, 2.0, 2.4), kind="bath", at=at["bath"], gaps=[q.way(L), ("right", gap[0], gap[1], gap[2])], sees="garden")
    c = Fit(*SIZE["bungalow"][1])
    k = 2
    closet = room("bungalow-closet", c.w, c.d, h, surf(wall=("limewash", 0), floor=("oakbone", 1)), [
        *run(c.w, c.d, -3.0, [("closet-tops", k), ("closet-dresses", k)], BK), c.back("closet-three-mirror", 0.3, k), *run(c.w, c.d, 1.2, [("closet-bag-shelves", k)], BK), *run(c.w, c.d, -c.d / 2 + 0.62, [("closet-shoe-wall", k), ("closet-shoe-wall", k), ("closet-sweaters", k)], L), *run(c.w, c.d, -c.d / 2 + 0.62, [("closet-dresses", k), ("closet-coats", k)], R),
        it("closet-island", -0.75, -0.35, 1, k, id="isle"), onto("isle", "closet-jewel-tree", 0, 0.45, k), it("closet-pouf", 0.95, -0.45, 0, k), it("quiet-rug", 0.1, -0.3, 0, 0), it("closet-chandelier", 0.1, -0.4, 0, k), it("quiet-tree", 1.95, 0.25, 0, 0),
    ], [], kind="closet", at=at["closet"], gaps=[c.way(R)])
    return bath, closet


def family(at, h, tall):
    """Classic white marble for busy mornings: two basins side by side, the tub in the light."""
    q = Fit(*SIZE["family"][0])
    bath = bones(room("family-bath", q.w, q.d, h, surf(wall=("marblewall", 0), floor=("marble", 0), window=("grand", 0), curtain=("sheer", 1)), [
        q.back("spa-grand-vanity", -0.75, 0, id="basin"), hung("spa-wide-mirror", BK, -0.75, 1.78, 0), *[hung("deco-sconce", BK, x, 1.82, 0) for x in (-1.75, 0.25)], it("kit-tub", 1.85, -1.85, 0, 0, id="tub"), onto("tub", "kit-tray", -0.05), q.left("spa-grand-shower", -0.35, 0, id="shower"), q.left("kit-toilet", 0.95, 0), 
        q.right("spa-makeup-vanity", -0.35, 0), it("spa-vanity-stool", 2.15, -0.35, 0, 0), it("paris-chaise", -0.3, 0.85, 2, 4), it("spa-rug", -0.75, -1.55, 0, 0), it("closet-chandelier", 0.1, -0.35, 0, 0), q.left("quiet-tree", 1.9, 0, 0.02),
    ], [], window=(1.85, 1.95, 1.9, 2.2), kind="bath", at=at["bath"], sees="garden", inner=[(-2.4, 0.8, 2.2, "family-bed")], gaps=[q.way(R)]), {**tall, "panel": False})
    c = Fit(*SIZE["family"][1])
    k = 0
    closet = bones(room("family-closet", c.w, c.d, h, surf(wall=("branches", 3), floor=("chevron", 0), window=("grand", 0), curtain=("sheer", 1)), [
        *run(c.w, c.d, -2.18, [("closet-dresses", k)], BK), *run(c.w, c.d, 0.98, [("closet-shoe-wall", k)], BK), c.back("closet-shoe-bench", 0.0, k), *run(c.w, c.d, -c.d / 2 + 0.62, [("closet-tops", k), ("closet-sweaters", k)], L), *run(c.w, c.d, -c.d / 2 + 0.58, [("closet-bag-shelves", k), ("closet-tops", k), ("closet-coats", k)], R), c.right("closet-three-mirror", 1.84, k),
        it("closet-island", 0.0, -0.45, 0, k, id="isle"), onto("isle", "paris-flowers", 0.5), onto("isle", "closet-jewel-tree", -0.5, col=k), it("closet-pouf", 0.0, 0.95, 0, 4), it("paris-rug", 0.0, 0.1, 0, 0), it("closet-chandelier", 0.0, -0.45, 0, k),
    ], [], window=(0.0, 2.0, 1.5, 2.1), kind="closet", at=at["closet"], sees="garden", gaps=[c.way(L)]), {**tall, "panel": False})
    return bath, closet


def villa(at, h, dark):
    """Steps up into a tiled pool under round windows, and a shower inside an arch."""
    q = Fit(*SIZE["villa"][0])
    bath = bones(room("villa-bath", q.w, q.d, h, surf(wall=("zellige", 0), floor=("cement", 0), window=("arches", 3), curtain=("none", 0)), [
        q.back("spa-sunken-tub", -2.0, 0, id="tub"), q.back("spa-arch-shower", 0.35, 0, id="shower"), q.back("spa-fern", 1.45, 0), q.right("kit-double-vanity", -0.3, 1, id="basin"), hung("spa-mirror-arch", R, -0.72, 1.7, 1), hung("spa-mirror-arch", R, 0.12, 1.7, 1), hung("farm-sconce", R, -0.3, 1.75, 0),
        q.right("kit-toilet", -1.5, 0), q.left("spa-makeup-vanity", -0.1, 1), it("spa-vanity-stool", -2.35, -0.1, 0, 5), it("dune-bench", 0.35, 0.35, 0, 4), it("dune-jute-rug", 0.3, -0.1, 0, 1), it("lemon-tree", 2.65, 1.35, 0, 2), it("farm-lantern", 0.3, -0.3, 0, 0),
    ], [], window=(-2.0, 1.75, 2.0, 1.75), kind="bath", at=at["bath"], sees="sea", inner=[(2.55, 0.85, 2.15, "villa-bed")], gaps=[q.way(L)]), dark)
    c = Fit(*SIZE["villa"][1])
    k = 1
    closet = bones(room("villa-closet", c.w, c.d, h, surf(wall=("limewash", 3), floor=("terracotta", 0), window=("arches", 3), curtain=("none", 0)), [
        *run(c.w, c.d, -1.8, [("closet-bag-shelves", k), ("closet-shoe-wall", k), ("closet-tops", k)], BK), *run(c.w, c.d, -c.d / 2 + 0.6, [("closet-dresses", k), ("closet-tops", k), ("closet-coats", k)], L), c.left("closet-three-mirror", 1.84, k), *run(c.w, c.d, -c.d / 2 + 0.6, [("closet-sweaters", k)], R), hung("closet-hat-pegs", R, -0.15, 1.7, k), c.right("closet-shoe-bench", -0.15, k),
        it("closet-island", 0.1, -0.7, 0, k, id="isle"), onto("isle", "dune-grasses", 0.5, col=1), onto("isle", "closet-bag-stand", -0.45, col=k), it("closet-pouf", 0.1, 0.8, 0, k), it("dune-jute-rug", 0.1, 0.0, 0, 1), it("dune-rattan-pendant", 0.1, -0.7, 0, 1),
    ], [], kind="closet", at=at["closet"], gaps=[c.way(R)]), dark)
    return bath, closet


def champs(at, h, white):
    """Powder blue panels, a white tub under the tall window with an iron tower behind it, and brass everywhere."""
    q = Fit(*SIZE["champs"][0])
    bath = bones(paint(room("champs-bath", q.w, q.d, h, surf(wall=("giltpanel", 1), floor=("marblecheck", 4), window=("slim", 6), curtain=("sheer", 0), door=("smooth", 8)), [
        q.back("spa-rolltop", 0.2, 0, 0.1, id="tub"), q.back("spa-arch-shower", -1.5, 1, id="shower"), q.left("spa-console-sink", 0.0, 9, id="basin"), hung("paris-mirror", L, 0.0, 1.95, 0), onto("basin", "spa-perfume", 0),
        q.right("spa-high-toilet", -1.25, 0), q.right("topiary", -0.45, 0), hung("paris-sconce", R, -0.45, 1.95, 0), it("paris-pouf", 0.75, -0.75, 0, 3), it("spa-rug", 0.2, -1.1, 0, 5), it("chateau-chandelier", 0.1, -0.1, 0, 0),
    ], [], window=(0.2, 2.0, 1.3, 2.4), kind="bath", at=at["bath"], sees="avenue", inner=[(1.68, 0.8, 2.3, "champs-bed")], gaps=[q.way(R)]), floor={"a": "#fbf7ef", "b": "#a9c0cb"}), white)
    c = Fit(*SIZE["champs"][1])
    k = 4
    closet = bones(room("champs-closet", c.w, c.d, h, surf(wall=("giltpanel", 0), floor=("palaceparquet", 1), window=("slim", 6), curtain=("sheer", 3)), [
        *run(c.w, c.d, -c.w / 2 + 0.02, [("closet-dresses", k)], BK), *run(c.w, c.d, c.w / 2 - 1.22, [("closet-shoe-wall", k)], BK), *run(c.w, c.d, -c.d / 2 + 0.6, [("closet-tops", k), ("closet-bag-shelves", k)], R), c.right("closet-shoe-bench", 1.2, k), hung("closet-hat-pegs", R, 1.2, 1.75, k),
        c.left("closet-three-mirror", -0.7, k), it("closet-pouf", 0.0, -0.55, 0, k), it("dune-round-rug", 0.0, -0.55, 0, 0), it("closet-chandelier", 0.0, -0.55, 0, k),
    ], [], window=(0.0, 2.0, 1.1, 2.4), kind="closet", at=at["closet"], gaps=[c.way(L)], sees="avenue"), white)
    return bath, closet


def versailles(at, h, white):
    """A marble bath with a golden swan in the middle of the room, before two tall windows on the gardens."""
    q = Fit(*SIZE["versailles"][0])
    bath = bones(paint(room("versailles-bath", q.w, q.d, h, surf(wall=("giltpanel", 3), floor=("marblecheck", 4), window=("grand", 0), curtain=("none", 0)), [
        it("chateau-tub", 0.0, -1.15, 0, 0, id="tub"), q.back("chateau-floor-lamp", 0.0, 0), q.back("spa-grand-shower", -2.4, 3, id="shower"), q.left("spa-grand-vanity", -0.3, 0, id="basin"), hung("spa-mirror-arch", L, -0.72, 1.85, 0), hung("spa-mirror-arch", L, 0.12, 1.85, 0), hung("paris-sconce", L, -1.4, 1.95, 0), hung("paris-sconce", L, 0.8, 1.95, 0),
        q.right("spa-high-toilet", -2.2, 0), q.right("spa-makeup-vanity", -0.75, 5), it("spa-vanity-stool", 2.4, -0.75, 0, 5), it("chateau-orange-tree", -2.75, 1.4, 0, 4), it("closet-pouf", -0.9, 0.65, 0, 5), it("chateau-chandelier", 0.0, 0.1, 0, 0),
        tint(it("paris-rug", 0.0, -0.1, 0, 1), a="#a9bf9f", b="#7f9f7d", c="#e9b9b2", d="#f7f0e2"), it("orchid", 0, 0, 0, 0, on="basin", y=0.83),
    ], [], window=(-0.95, 2.1, 1.35, 3.1), kind="bath", at=at["bath"], sees="parterre", inner=[(2.1, 0.85, 2.5, "versailles-bed")], gaps=[q.way(R)]), floor={"a": "#fbf7ef", "b": "#b9cbb0"}), {**white, "windows": [{"side": "back", "x": 0.95, "y": 2.1, "w": 1.35, "h": 3.1}]})
    c = Fit(*SIZE["versailles"][1])
    k = 0
    closet = bones(room("versailles-closet", c.w, c.d, h, surf(wall=("giltpanel", 5), floor=("palaceparquet", 1), window=("grand", 0), curtain=("none", 0)), [
        *run(c.w, c.d, -c.w / 2 + 0.02, [("closet-dresses", k), ("closet-shoe-wall", k)], BK), *run(c.w, c.d, c.w / 2 - 2.42, [("closet-bag-shelves", k), ("closet-tops", k)], BK), *run(c.w, c.d, -c.d / 2 + 0.6, [("closet-sweaters", k), ("closet-coats", k)], R), c.right("closet-shoe-bench", 1.3, k), hung("closet-hat-pegs", R, 1.3, 1.8, k),
        *run(c.w, c.d, -c.d / 2 + 0.6, [("closet-coats", k)], L), c.left("closet-three-mirror", -0.5, k),
        it("closet-island", 0.0, -0.7, 0, k, id="isle"), onto("isle", "closet-jewel-tree", -0.5, col=k), onto("isle", "paris-flowers", 0.5), it("closet-pouf", 0.0, 0.85, 0, 4), tint(it("paris-rug", 0.0, 0.0, 0, 1), a="#cbb8dc", b="#a892bf", c="#e9b9b2", d="#f7f0ec"), it("chateau-chandelier", 0.0, -0.7, 0, 5),
    ], [], window=(0.0, 2.1, 1.0, 3.1), kind="closet", at=at["closet"], gaps=[c.way(L)], sees="parterre"), white)
    return bath, closet


def it_villa(at, h, white):
    """Little painted fish all around: a low marble pool of a tub before the arches with the bay behind it, a blue shower in an arch, two basins under round mirrors."""
    q = Fit(*SIZE["it-villa"][0])
    bath = bones(room("it-villa-bath", q.w, q.d, h, surf(wall=("fishtile", 0), floor=("startile", 1), window=("arches", 1), curtain=("none", 0)), [
        it("quiet-tub", 0.35, -1.75, 0, 0, id="tub"), it("dune-stump", 1.55, -2.1, 0, 0, id="log"), onto("log", "spa-candles"), it("coast-hydrangea", -0.55, 0, 0, 0, on="sill"), q.back("spa-arch-shower", -2.55, 0, id="shower"), it("riviera-lemon-tree", -1.22, -2.15, 0, 1),
        q.left("spa-console-sink", -0.05, 0, id="basin"), hung("coast-mirror", L, -0.05, 1.8, 0), hung("coast-sconce", L, -1.0, 1.8, 0), hung("coast-sconce", L, 0.9, 1.8, 0), q.right("kit-toilet", -1.25, 0), q.right("spa-makeup-vanity", -0.2, 0), it("spa-vanity-stool", 2.5, -0.2, 0, 0),
        it("coast-bench", 0.35, 0.15, 0, 0), it("coast-jute-rug", 0.35, 0.05, 0, 0), it("riviera-lamp", 0.35, -0.3, 0, 0), q.left("spa-hamper", 1.05, 0),
    ], [], window=(0.35, 1.72, 2.9, 2.2), kind="bath", at=at["bath"], sees="amalfi", inner=[(2.65, 0.8, 2.2, "it-villa-bed")], gaps=[q.way(R)]), white)
    c = Fit(*SIZE["it-villa"][1])
    k = 8
    closet = bones(room("it-villa-closet", c.w, c.d, h, surf(wall=("limewash", 0), floor=("startile", 2), window=("arches", 1), curtain=("none", 0)), [
        *run(c.w, c.d, -c.w / 2 + 0.02, [("closet-shoe-wall", k)], BK), *run(c.w, c.d, c.w / 2 - 1.24, [("closet-dresses", k)], BK), *run(c.w, c.d, -c.d / 2 + 0.6, [("closet-tops", k), ("closet-coats", k), ("closet-bag-shelves", k)], R), *run(c.w, c.d, -c.d / 2 + 0.6, [("closet-sweaters", k)], L), hung("closet-hat-pegs", L, -0.2, 1.75, k), c.left("closet-shoe-bench", -0.2, k),
        c.right("closet-three-mirror", 1.85, k), it("closet-island", 0.0, -0.75, 0, k, id="isle"), onto("isle", "coast-hydrangea", 0.5), onto("isle", "closet-jewel-tree", -0.5, col=k), it("closet-pouf", 0.0, 0.8, 0, 2), it("coast-rug", 0.0, 0.1, 0, 0), it("coast-pendant", 0.0, -0.75, 0, 0),
    ], [], window=(0.0, 1.75, 1.35, 2.1), kind="closet", at=at["closet"], gaps=[c.way(L)], sees="amalfi"), white)
    return bath, closet


def as_sky(at, h, gold):
    """High over the harbor: a round tub of green stone before a wall of glass, a walk-in shower, two basins on warm wood under two moon mirrors. And a dressing room with a lacquer cabinet and a screen."""
    q = Fit(*SIZE["as-sky"][0])
    bath = bones(room("as-sky-bath", q.w, q.d, h, surf(wall=("stackedtile", 0), floor=("travertile", 0), window=("skyglass", 0), curtain=("none", 0)), [
        it("ae-stone-tub", 0.55, -1.2, 0, 0, id="tub"), it("ae-garden-stool", 1.65, -1.15, 0, 0, id="seat"), it("ae-fan-palm", -0.2, -2.22, 0, 0), q.back("spa-grand-shower", -2.2, 1, id="shower"),
        q.left("spa-grand-vanity", -0.2, 1, id="basin"), hung("ae-moon-mirror", L, -0.72, 1.8, 0), hung("ae-moon-mirror", L, 0.34, 1.8, 0), onto("basin", "ae-orchid", 0, col=0), q.right("spa-toilet", -1.05, 7), hung("spa-robe", R, -0.25, 1.45, 0), q.right("spa-hamper", -0.3, 0),
        it("ae-paper-moons", 0.55, -0.2, 0, 0), it("spa-rug", 0.55, -0.05, 0, 0), it("ae-cafe-chair", -0.9, -0.55, 1, 0),
    ], [], window=(0.45, 1.58, 3.3, 3.0), kind="bath", at=at["bath"], sees="harbor", inner=[(2.6, 0.8, 2.2, "as-sky-bed")], gaps=[q.way(R)]), gold)
    c = Fit(*SIZE["as-sky"][1])
    k = 1
    closet = bones(room("as-sky-closet", c.w, c.d, h, surf(wall=("cloudsilk", 0), floor=("hinoki", 1), window=("skyglass", 0), curtain=("none", 0)), [
        *run(c.w, c.d, -c.w / 2 + 0.02, [("closet-dresses", k)], BK), *run(c.w, c.d, c.w / 2 - 1.24, [("closet-shoe-wall", k)], BK), *run(c.w, c.d, -c.d / 2 + 0.6, [("closet-bag-shelves", k), ("closet-tops", k)], R), *run(c.w, c.d, -c.d / 2 + 0.6, [("closet-sweaters", k)], L),
        it("closet-island", 0.0, -1.0, 0, k, id="isle"), onto("isle", "closet-jewel-tree", -0.5, col=k), onto("isle", "ae-orchid", 0.45, col=1), c.right("closet-three-mirror", 1.55, k), it("ae-cafe-chair", -0.75, 0.45, 0, 0), it("ae-halo-lamp", 0.6, 0.35, 0, 0), it("ae-cloud-rug", 0.0, 0.1, 0, 0), it("ae-paper-moons", 0.0, -1.0, 0, 0),
    ], [], window=(0.0, 1.58, 2.4, 3.0), kind="closet", at=at["closet"], gaps=[c.way(L)], sees="harbor"), gold)
    return bath, closet


def as_house(at, h, wood):
    """Cedar all around: she showers first on the washing stool, then the deep cypress bath steams before the mountains. Robes and rolled towels wait beside it."""
    q = Fit(*SIZE["as-house"][0])
    bath = bones(room("as-house-bath", q.w, q.d, h, surf(wall=("cedar", 1), floor=("slate", 1), window=("skyglass", 0), curtain=("none", 0)), [
        it("ae-cypress-bath", -0.35, -1.75, 0, 3, id="bath"), it("spa-bucket", 0.85, -1.6, 0, 0), it("kit-stool-bath", 0.95, -1.05, 0, 0), it("ae-bamboo", -1.95, -2.35, 0, 2), q.back("spa-corner-shower", 1.6, 1, id="shower"), q.left("spa-console-sink", -0.45, 1, id="basin"), hung("ae-moon-mirror", L, -0.45, 1.75, 1),
        onto("basin", "ae-moss-bowl", 0, col=0), q.right("kit-toilet", -1.0, 1), hung("spa-robe", R, -0.2, 1.4, 3), hung("ae-lantern-sconce", L, -1.45, 1.75, 0), hung("ae-lantern-sconce", L, 0.55, 1.75, 0), it("spa-bench", -0.4, -0.45, 0, 1, id="bench"), it("ae-basket-pendant", -0.35, -0.6, 0, 0), it("spa-rug", -0.4, 0.15, 0, 2), q.right("spa-hamper", -0.25, 1),
    ], [], window=(-0.45, 1.65, 2.7, 1.9), kind="bath", at=at["bath"], sees="valley", inner=[(2.52, 0.8, 2.1, "as-house-bed")], gaps=[q.way(R)]), wood)
    c = Fit(*SIZE["as-house"][1])
    k = 8
    closet = bones(room("as-house-closet", c.w, c.d, h, surf(wall=("ricepaper", 0), floor=("tatamimat", 0), window=("shoji", 0), curtain=("none", 0)), [
        *run(c.w, c.d, -c.w / 2 + 0.02, [("closet-sweaters", k)], BK), *run(c.w, c.d, c.w / 2 - 1.24, [("closet-dresses", k)], BK), *run(c.w, c.d, -c.d / 2 + 0.6, [("closet-tops", k), ("closet-shoe-wall", k)], R), *run(c.w, c.d, -c.d / 2 + 0.6, [("closet-bag-shelves", k)], L),
        c.right("closet-three-mirror", 1.3, k), it("ae-step-chest", 0.0, -2.36, 0, 3, id="chest"), onto("chest", "closet-jewel-tree", 0.0, col=k, n=0), onto("chest", "ae-celadon-vases", 0.0, n=1), it("ae-floor-cushion", 0.0, -0.75, 0, 0), it("ae-tatami-mats", 0.0, -0.4, 0, 3), it("ae-andon-lamp", -1.4, -0.35, 0, 2), it("ae-paper-moons", 0.0, -0.4, 0, 2),
    ], [], window=(0.0, 1.9, 1.25, 1.3), kind="closet", at=at["closet"], gaps=[c.way(L)], sees="valley"), wood)
    return bath, closet


def mt_house(at, h, wood):
    """The mountain house: a deep white tub right at the window with Lone Peak in it, river stone behind, a walk-in shower and two sinks in warm wood."""
    q = Fit(*SIZE["mt-house"][0])
    bath = bones(room("mt-house-bath", q.w, q.d, h, surf(wall=("pinewood", 1), floor=("flagstone", 1), window=("timber", 0), curtain=("none", 0)), [
        it("spa-slipper-tub", 0.35, -1.98, 0, 0, id="tub"), it("mh-log-nightstand", -0.95, -2.0, 0, 0, id="stump"), onto("stump", "spa-candles", 0), it("mh-potted-fir", 1.65, -2.3, 0, 0), q.back("spa-grand-shower", -2.5, 0, id="shower"), q.left("spa-grand-vanity", -0.35, 1, id="basin"), hung("mh-timber-mirror", L, -0.35, 1.78, 0),
        q.right("kit-toilet", -0.75, 1), hung("spa-robe", R, 0.0, 1.45, 3), it("mh-lantern-pendant", 0.35, -1.2, 0, 0), it("mh-curly-rug", 0.35, -0.35, 0, 0), it("quiet-basket", 2.0, -1.5, 0, 0), q.left("spa-hamper", 1.1, 1), hung("mh-old-skis", L, 1.5, 1.75, 0),
    ], [], window=(0.35, 1.75, 3.0, 2.1), kind="bath", at=at["bath"], sees="lonepeak", inner=[(2.85, 0.85, 2.1, "mt-house-bed")], gaps=[q.way(R)]), wood)
    c = Fit(*SIZE["mt-house"][1])
    k = 1
    closet = bones(room("mt-house-closet", c.w, c.d, h, surf(wall=("pinewood", 0), floor=("wideplank", 0), window=("timber", 0), curtain=("none", 0)), [
        *run(c.w, c.d, -c.w / 2 + 0.02, [("closet-coats", k), ("closet-sweaters", k)], BK), *run(c.w, c.d, c.w / 2 - 1.92, [("closet-dresses", k), ("closet-coats", k)], BK), *run(c.w, c.d, -c.d / 2 + 0.62, [("closet-tops", k), ("closet-shoe-wall", k)], R), *run(c.w, c.d, -c.d / 2 + 0.62, [("closet-bag-shelves", k)], L),
        c.right("closet-three-mirror", 1.75, k), it("closet-island", 0.0, -0.75, 0, k, id="isle"), onto("isle", "closet-jewel-tree", -0.5, col=k), onto("isle", "spa-perfume", 0.45), it("mh-iron-chandelier", 0.0, -0.6, 0, 0), it("mh-check-rug", 0.0, 0.4, 0, 1), it("mh-sheep-stool", -1.5, 0.45, 1, 0),
    ], [], window=(0.0, 1.9, 1.2, 1.5), kind="closet", at=at["closet"], gaps=[c.way(L)], sees="lonepeak"), wood)
    return bath, closet
