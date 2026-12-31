"""The mountain house in Big Sky: rooms and place of mt-house. Run through homes.py, or alone: python3 tools/homes_montana.py"""
from homes import *
from homes_dream import bones, seats
from homes_more import span, leafy
import homes_baths as hb

WOOD, DARK = "#8a5c3c", "#6b4630"


# The chimney belongs to the great room: every look keeps it, in the stone that suits the style (colors of mh-hearth).
HEARTH = {"i": "mh-great-fireplace", "at": [3.62, -2.5], "else": "mh-beam-console", "cols": {
    "alpine": 1, "coastal": 1, "bleached": 1, "beachy": 1, "engawa": 1, "loft": 2, "modern": 2, "midcentury": 2, "seventies": 3, "retro": 3, "boho": 3, "skyline": 4, "luxurious": 4, "deco": 4,
    "paris": 5, "pastel": 5, "quiet": 5, "soft": 5, "cherry": 5, "palazzo": 5, "classic": 5}}


def house():
    front, h, gap, gh = 2.9, 3.3, 0.75, 2.4
    at = layout([("deck", 8.4, 5.8), ("living", 9.8, 5.8), ("kitchen", 8.6, 5.8), ("mud", 5.8, 5.8), ("bunk", 6.6, 5.8), None, ("bed", 8.2, 5.8), None, *hb.spots("mt-house", "bath", "closet")], front, "living")
    ways = [("left", gap, front, gh), ("right", gap, front, gh)]
    plank, glass, lodge = ("wideplank", 0), ("timber", 0), ("lodgedoor", 0)
    wood = {"trim": WOOD, "casing": WOOD, "edge": DARK, "f": "woodx", "beams": {"n": 5, "size": 0.24, "out": 0.6, "c": DARK}}

    # The great room: two floors high under a pointed roof, all of the middle is glass, and the stone chimney goes up to the rafters.
    living = bones(room("mt-house", 9.8, 5.8, 6.1, surf(wall=("pinewood", 0), floor=plank, window=glass, curtain=("none", 0), door=lodge), [
        it("mh-great-fireplace", 3.62, -2.5, 0, 0, id="fire"), it("mh-corner-sofa", -0.75, -1.35, 0, 0), it("mh-check-rug", -0.1, 0.1, 0, 0), it("mh-stone-table", -0.05, 0.15, 0, 0, id="low"), it("mh-wing-chair", 2.0, -0.55, 3, 0), it("mh-sheep-stool", 2.0, 0.55, 0, 0),
        it("mh-firewood", 1.95, -2.7, 0, 0), it("mh-star-scope", -2.75, -2.35, 0, 0), it("mh-iron-chandelier", 0.0, -0.6, 0, 0), it("mh-birch-lamp", 4.55, -1.6, 0, 0), it("mh-wool-basket", 2.75, -1.65, 0, 0),
        it("mh-beam-console", -4.7, -0.9, 1, 0, id="con"), hung("mh-peaks-painting", "left", -0.9, 1.95, 0), hung("mh-snowshoes", "back", -4.0, 3.35, 0), onto("con", "mh-log-lamp", -0.45), onto("con", "quiet-books", 0.35, col=5), onto("low", "mh-cocoa-tray", 0.0),
    ], [], window=(0.0, 2.95, 4.6, 5.1), door=(-4.0, 1.05, 2.3), spawn=(-2.6, -0.6), kind="living", at=at["living"], gaps=ways, sees="lonepeak") | {"hearth": HEARTH},
        {**wood, "gable": {"eave": 4.55, "out": 1.1, "c": "#b98458", "top": "#f7fafd"}, "beams": {"n": 0, "size": 0.2}, "hang": 4.2})

    # The kitchen: river stone behind the stove, a stone island with stools, and a long table with room for everybody.
    kitchen = bones(room("mt-house-kitchen", 8.6, 5.8, h, surf(wall=("riverstone", 0), floor=plank, window=glass, curtain=("none", 0)), run(8.6, 5.8, -4.28, [
        ("kit-panel-fridge", 1), ("kit-drawers", 1, "tea"), ("kit-range", 1), ("kit-drawers", 1, "mid"), ("kit-sink", 1), ("kit-dishwasher", 1, "last"), ("kit-drawers", 1, "end")]) + [
        hung("kit-hood", "back", -2.33, 2.15, 1), it("kit-island", -2.2, -0.6, 0, 1, id="isle", own={"a": {"c": "#b9b1a5", "f": "riverstone"}}), *seats("cook-stool-saddle", 0, (-2.8, 0.18, 2), (-2.2, 0.18, 2), (-1.6, 0.18, 2)), it("cook-pendants", -2.2, -0.6, 0, 1),
        it("mh-slab-table", 1.95, -0.95, 0, 0, id="table"), *seats("th-spindle-chair", 2, (1.25, -1.75, 0), (1.95, -1.75, 0), (2.65, -1.75, 0)), it("mh-timber-bench", 1.95, -0.15, 0, 0), it("mh-iron-chandelier", 1.95, -0.95, 0, 0), hung("mh-map-poster", "back", 3.6, 1.95, 0), it("mh-potted-fir", 3.79, -2.4, 0, 0),
        onto("isle", "cook-lemons", -0.45), onto("isle", "cook-boards", 0.4), onto("tea", "cook-kettle", col=0), onto("mid", "cook-crock", col=1), onto("last", "cook-breadbox", col=2), onto("end", "mh-pine-jug", 0), onto("table", "mh-cocoa-tray", -0.5), onto("table", "farm-bread", 0.35),
    ], [], window=(1.75, 1.95, 2.6, 1.7), kind="kitchen", at=at["kitchen"], gaps=ways, sees="lonepeak"), wood)

    # The mudroom: skis, boots, helmets and warm coats, cocoa for frozen hands, and the stairs up to the big bedroom.
    mud = bones(room("mt-house-mud", 5.8, 5.8, h, surf(wall=("logwall", 0), floor=("flagstone", 0), window=glass, curtain=("none", 0)), [
        it("mh-ski-rack", -2.0, -2.68, 0, 0), it("mh-boot-bench", -0.35, -2.66, 0, 0), hung("mh-coat-rail", "back", -0.35, 1.75, 0), it("mh-cocoa-bar", 2.62, -0.95, 3, 0, id="bar"), it("mh-stripe-rug", -0.2, -0.3, 0, 0), it("mh-stump-stool", -2.45, -1.4, 0, 0), hung("mh-old-skis", "left", -0.5, 1.7, 0), it("mh-lantern-pendant", -0.2, -0.5, 0, 0), it("mh-firewood", -2.6, -0.35, 1, 0),
    ], [], kind="living", at=at["mud"], gaps=ways, sees="lonepeak", inner=[(1.55, 0.95, 2.1, "mt-house-bed")]), wood, {"mt-house-bed": "up"})

    # The bunk room: two built-in double bunks for four friends.
    bunk = bones(room("mt-house-bunk", 6.6, 5.8, h, surf(wall=("woolplaid", 0), floor=plank, window=glass, curtain=("none", 0)), [
        it("mh-bunk-bed", -2.12, -2.26, 0, 0), it("mh-bunk-bed", 2.12, -2.26, 0, 1), it("mh-log-nightstand", 0.0, -2.6, 0, 0, id="n"), onto("n", "mh-log-lamp"), it("mh-stripe-rug", 0.0, -0.35, 0, 1), it("mh-sheep-stool", -0.65, -0.4, 0, 0), it("mh-sheep-stool", 0.65, -0.4, 0, 1), it("mh-wool-basket", 2.9, -1.2, 0, 0), it("mh-log-nightstand", 0.0, 0.2, 0, 0, id="t"), onto("t", "mh-cocoa-tray"),
        it("mh-lantern-pendant", 0.0, -0.6, 0, 0), hung("mh-map-poster", "right", -0.4, 1.8, 0), it("mh-rocking-chair", 2.55, 0.0, 3, 0),
    ], [], window=(0.0, 1.95, 1.8, 1.6), kind="kids", at=at["bunk"], gaps=[("left", gap, front, gh)], sees="lonepeak"), wood)

    # The big bedroom under the roof: the bed before the mountain, and a fire of its own.
    bed = bones(room("mt-house-bed", 8.2, 5.8, 4.5, surf(wall=("pinewood", 0), floor=plank, window=glass, curtain=("none", 0)), [
        it("mh-timber-bed", -0.75, -1.72, 0, 0), it("mh-log-nightstand", -2.42, -2.6, 0, 0, id="l"), it("mh-log-nightstand", 0.9, -2.6, 0, 0, id="r"), onto("l", "mh-log-lamp"), onto("r", "mh-log-lamp"), it("mh-stone-fireplace", 2.05, -2.6, 0, 0, id="fire"), hung("mh-aspen-poster", "back", 2.05, 2.35, 0),
        it("mh-curly-rug", 1.95, -0.7, 0, 0), it("mh-wool-chair", 2.9, -0.65, 3, 0), it("mh-sheep-stool", 1.65, -0.7, 0, 0), it("mh-boot-bench", -0.75, -0.2, 0, 1), it("mh-iron-chandelier", 0.0, -0.4, 0, 0), it("mh-wool-basket", 3.75, -1.55, 0, 0), it("mh-potted-fir", -3.6, -1.3, 0, 0), hung("mh-peaks-painting", "left", -0.4, 1.8, 1),
    ], [], window=(-0.75, 2.4, 3.5, 2.3), kind="bed", at=at["bed"], sees="lonepeak", inner=[(-3.4, 0.95, 2.1, "mt-house-mud"), (3.45, 0.9, 2.1, "mt-house-bath")]),
        {**wood, "gable": {"eave": 3.1, "out": 1.1, "c": "#b98458", "top": "#f7fafd"}, "beams": {"n": 0, "size": 0.2}, "hang": 3.2}, {"mt-house-mud": "down"})
    bath, closet = hb.mt_house(at, h, wood)

    # The deck: a hot tub under the stars, a fire with chairs around it, and Lone Peak behind.
    deck = room("mt-house-deck", 8.4, 5.8, 2.75, surf(floor=("wideplank", 3)), [
        it("mh-hot-tub", -1.95, -1.35, 0, 0, id="tub"), it("mh-fire-pit", 1.55, -0.95, 0, 0, id="pit"), it("mh-porch-chair", 0.35, -1.3, 1, 0), it("mh-porch-chair", 2.75, -1.3, 3, 0), it("mh-porch-chair", 1.55, -2.2, 0, 0), it("mh-firewood", 3.7, -2.65, 0, 0), it("mh-potted-fir", -3.7, -2.4, 0, 0), it("mh-potted-fir", -0.34, -2.4, 0, 0), it("mh-log-nightstand", -0.61, -1.1, 0, 0, id="t"), onto("t", "mh-cocoa-tray"), it("mh-wool-basket", 3.7, -1.9, 0, 0),
    ], [], at=at["deck"], deck={"rails": ["back", "left"], "style": "rope"}, gaps=[("right", gap, front, gh)], sees="lonepeak")

    # Below: a foot of round river stones and a strong beam, then snow or grass going down with small pines (the place code sets those).
    x0, x1 = span(at, "deck", "closet", 8.4, hb.CW["mt-house"], 0.4, 0.4)
    w, m = x1 - x0, (x0 + x1) / 2
    stones = ["#a39c93", "#8d8780", "#b7afa3", "#9a8f84", "#c4bcae", "#7f7b78"]
    p = [B(w + 0.2, 0.2, 0.7, m, -0.45, front - 0.25, WOOD, r=0.03), B(w + 0.1, 0.12, 0.6, m, -0.58, front - 0.26, DARK, r=0.02), B(w, 2.4, 0.4, m, -2.95, front - 0.35, "#827b73", r=0)]
    n = round(w / 0.62)
    p += [S(0.36 + 0.06 * (i * 7 % 3), 0.2 + 0.03 * (i * 5 % 3), 0.2, x0 + (i + 0.5 + 0.25 * (j % 2)) * w / n, -0.78 - j * 0.34, front - 0.16, stones[(i * 5 + j * 3) % 6], n=7) for j in range(3) for i in range(n)]
    # Above: the walls and roofs over the low rooms, as seen from beside the tall ones.
    y, a, b = h + 0.1, at["kitchen"][0] - 4.4, at["bunk"][0] + 3.5
    top = shed(a, b, y) + shed(at["bath"][0] - 3.5, x1 - 0.1, y) + hb.cap(at, "mt-house", h, front, "#b98458")
    place("mt-house", "Mountain house", "h-mt-house", (at["deck"][0] - 4.2, -front, at["closet"][0] + hb.CW["mt-house"] / 2, front), living, [prop(p), prop(top)],
          [door_tap(living), *window_taps(living, kitchen, bunk, bed, bath, closet)], {"tall": 6.3, "wide": 5.0, "y": 2.2, "portrait": {"tall": 6.2, "wide": 4.2, "y": 2.2}}, {"start": {"at": [2.15, 1.5]}, "door": {"at": [-4.0, -2.0]}})


def shed(a, b, y):
    """The low roof along the back wall: warm boards below, deep snow or dark shingles above (the place code picks), and rafters' ends."""
    p = [B(b - a + 0.4, 0.1, 1.5, (a + b) / 2, y, -3.0, "#b98458", r=0.01), B(b - a + 0.5, 0.2, 1.7, (a + b) / 2, y + 0.1, -3.05, "#5f5750", r=0.03)]
    n = round((b - a) / 0.8)
    return p + [B(0.12, 0.16, 1.7, a + (i + 0.5) * (b - a) / n, y - 0.14, -2.95, DARK, r=0) for i in range(n)]


def main():
    house()


if __name__ == "__main__":
    main()
