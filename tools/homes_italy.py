"""The white villa above the sea on the warm coast: a court where her car stands, a kitchen of lemon tiles, a living room with arches, a terrace under a pergola, a garden with lemon trees and a pool, a bedroom and a bath.
Run: python3 tools/homes_italy.py (or tools/homes.py, which runs everything). New furniture is in it_items.py, the painted tiles in it_surfaces.py, the far view in src/world/italy/far.ts."""
from homes import *
from homes_dream import bones, seats
from homes_more import tint, paint, span, leafy

WHITE, EDGE, CLAY, BLUE, WOOD = "#fdf9ef", "#f4e8d2", "#d98a66", "#2f6fb0", "#b98f63"
PINK = ["#e0418f", "#f07ab2", "#6fa05f", "#d83a84", "#86b06a"]


def blooms(pts, size=0.2, seed=0):
    """Bougainvillea in soft clumps along these points."""
    return [S(size * (0.8 + 0.5 * ((i * 7 + seed) % 5) / 5), size * 0.72, size * 0.8, x, y, z, PINK[(i + seed) % 5], n=7) for i, (x, y, z) in enumerate(pts)]


def villa_white():
    front, h, gap, gh = 2.9, 3.4, 0.75, 2.45
    at = layout([("court", 6.4, 5.8), ("kitchen", 5.2, 5.8), ("living", 7.8, 5.8), ("terrace", 6.6, 5.8), ("garden", 8.8, 5.8), ("bed", 5.8, 5.8), None, *hb.spots("it-villa", "bath", "closet")], front, "living")
    ways, arches = [("left", gap, front, gh), ("right", gap, front, gh)], ("arches", 1)
    white = {"trim": "#fffdf6", "round": True, "casing": "#ffffff", "beams": {"n": 5, "size": 0.15, "out": 0.4, "c": "#dcbf97"}}
    cushion = dict(a="#fbf6ec", b=BLUE)
    living = bones(room("it-villa", 7.8, 5.8, h, surf(wall=("limewash", 0), floor=("startile", 0), window=arches, curtain=("none", 0), door=("arched", 1)), [
        it("coast-sofa", 0.75, -2.3, 0, 0), it("riviera-coffee", 0.75, -0.75, 0, 0, id="low"), it("coast-rattan-chair", -1.1, -0.85, 1, 0), it("coast-rattan-chair", 2.6, -0.85, 3, 0), it("riviera-lamp", 0.75, -0.75, 0, 0), it("riviera-lemon-tree", 3.2, -2.25, 0, 0),
        it("coast-console", -3.6, -1.05, 1, 0, id="side"), hung("plate-wall", "left", -1.05, 1.95, 0), onto("side", "coast-jars", -0.4), onto("side", "coast-lamp", 0.42), it("dune-round-rug", 0.75, -0.7, 0, 0), it("coast-floor-lamp", -1.0, -2.45, 0, 0),
        onto("low", "cook-lemons", -0.3), onto("low", "coast-tray", 0.3), it("dune-arch-shelf", 3.62, -0.65, 3, 0, id="shelf"), it("dune-pouf", 0.75, 0.45, 0, 0),
    ], [], window=(0.75, 1.72, 3.7, 2.3), door=(-2.55, 1.1, 2.4), spawn=(-1.8, -0.9), kind="living", at=at["living"], gaps=ways, sees="amalfi"), white)
    kitchen = bones(room("it-villa-kitchen", 5.2, 5.8, h, surf(wall=("lemontile", 0), floor=("insetclay", 0), window=arches, curtain=("none", 0)), run(5.2, 5.8, -2.55, [
        ("kit-panel-fridge", 0), ("kit-drawers", 0, "tea"), ("kit-range", 0), ("kit-sink", 0), ("kit-drawers", 0, "last"), ("kit-drawers", 0, "end")]) + [
        hung("kit-hood", "back", -0.6, 2.25, 0), it("riviera-table", 0.05, -0.3, 0, 0, id="table"), *seats("riviera-chair", 0, (-0.8, -0.3, 1), (0.9, -0.3, 3), (0.05, -1.13, 0), (0.05, 0.53, 2)), it("coast-pendant", 0.05, -0.3, 0, 0),
        onto("table", "cook-lemons", -0.2), onto("table", "hol-lemonade", 0.18, 0.1), onto("tea", "cook-espresso", col=0), onto("last", "cook-herbs", col=0), onto("end", "cook-oil", col=0), hung("cook-shelves", "left", -0.6, 1.75, 0), it("coast-jars", 0.9, 0, 0, 0, on="sill"), it("dune-basket", 2.25, -1.55, 0, 0),
    ], [], window=(1.15, 2.05, 1.8, 1.6), kind="kitchen", at=at["kitchen"], gaps=ways, sees="amalfi"), white)
    court = room("it-villa-court", 6.4, 5.8, 2.75, surf(floor=("insetclay", 3)), [
        it("riviera-bougainvillea", -2.45, -2.6, 0, 1), it("riviera-lemon-tree", 2.6, -2.25, 0, 0), it("lantern-trio", -2.65, 0.35, 0, 0), it("champs-geraniums", 0.0, -2.68, 0, 3),
    ], [], at=at["court"], deck={"rails": ["back", "left"], "style": "arcade"}, gaps=[("right", gap, front, gh)], sees="amalfi", keep=[(-0.2, -1.2, 4.6, 2.1)])
    terrace = room("it-villa-terrace", 6.6, 5.8, 2.9, surf(floor=("insetclay", 0)), [
        it("riviera-bench", -1.6, -1.55, 0, 0), it("riviera-coffee", -1.6, -0.35, 0, 1, id="low"), it("riviera-table", 1.55, -1.45, 0, 1, id="table"), *seats("riviera-chair", 1, (0.72, -1.45, 1), (2.38, -1.45, 3)), it("riviera-lemon-tree", 2.75, -2.35, 0, 1), it("lantern-trio", -2.75, -0.35, 0, 0),
        onto("table", "hol-lemonade"), onto("low", "fruit-tray", 0.05), it("coast-jute-rug", -1.6, -0.35, 0, 0),
    ], [], at=at["terrace"], deck={"rails": ["back"], "style": "stone"}, gaps=ways, sees="amalfi")
    pw, pd, px, pz = 4.2, 1.7, 0.0, -1.35
    garden = room("it-villa-garden", 8.8, 5.8, 2.75, surf(floor=("lawn", 1)), [
        it("riviera-lemon-tree", -3.75, -2.3, 0, 0), it("riviera-lemon-tree", 3.75, -2.3, 0, 0), tint(it("sun-lounger", -2.95, -0.8, 0, 1), **cushion, c="#c99a66"), tint(it("sun-lounger", 2.95, -0.8, 0, 1), **cushion, c="#c99a66"), it("riviera-table", 1.9, 0.75, 0, 1, id="table"), *seats("riviera-chair", 1, (1.1, 0.75, 1), (2.7, 0.75, 3)), onto("table", "fruit-bowl"),
        it("swan-float", -0.35, 0.95, 0, 0), it("riviera-bougainvillea", 0.0, -2.68, 0, 0), it("lantern-trio", -2.2, 0.85, 0, 0),
    ], [], at=at["garden"], deck={"rails": ["back"], "style": "stone"}, gaps=ways, sees="amalfi", wet=[(px, pz, pw + 0.5, pd + 0.5)])
    bed = bones(room("it-villa-bed", 5.8, 5.8, h, surf(wall=("limewash", 0), floor=("startile", 2), window=arches, curtain=("sheer", 0)), [
        it("riviera-bed", 0.2, -1.8, 0, 0), it("coast-nightstand", -1.1, -2.55, 0, 0, id="l"), it("coast-nightstand", 1.5, -2.55, 0, 0, id="r"), onto("l", "coast-lamp"), onto("r", "coast-hydrangea"),
        it("coast-dresser", 2.6, -0.7, 3, 0, id="chest"), hung("sun-mirror", "right", -0.7, 1.75, 0), onto("chest", "spa-perfume", -0.45), onto("chest", "coast-jars", 0.4), it("coast-bench", 0.2, -0.45, 0, 0), it("coast-rug", 0.2, -0.3, 0, 0), it("coast-pendant", 0.2, 0.25, 0, 0),
        it("coast-armchair", -2.3, -0.55, 1, 0), hung("coast-art", "left", -0.6, 1.95, 0),
    ], [], window=(-1.95, 1.75, 1.25, 2.1), kind="bed", at=at["bed"], gaps=[("left", gap, front, gh)], sees="amalfi", inner=[(2.35, 0.85, 2.2, "it-villa-bath")]), white)
    bath, closet = hb.it_villa(at, h, white)

    # Below: the white wall on the rock, a row of arches, small windows with blue shutters, and the garden of lemon trees going down to the sea.
    x0, x1 = span(at, "court", "closet", 6.4, hb.CW["it-villa"], 0.4, 0.4)
    w, m = x1 - x0, (x0 + x1) / 2
    p = [B(w, 5.6, 0.5, m, -5.84, front - 0.35, WHITE, r=0), B(w + 0.3, 0.18, 0.86, m, -0.44, front - 0.22, EDGE, r=0.04), B(w + 0.1, 0.05, 0.62, m, -0.52, front - 0.2, BLUE, r=0), B(w + 26, 0.5, 9, m, -5.6, front + 4.2, "#9cbf7c", r=0)]
    n = round(w / 3.1)
    for i in range(n):
        x = x0 + (i + 0.5) * w / n
        if i % 2:
            p += [{"s": "arch", "d": [1.9, 2.5, 0.14], "p": [x, -4.5, front - 0.09], "c": "#ffffff", "n": 8, "r": 0}, {"s": "arch", "d": [1.6, 2.35, 0.14], "p": [x, -4.5, front - 0.06], "c": "#d9cdb8", "n": 8, "r": 0}] + [S(0.42, 0.5, 0.2, x, -4.5, front + 0.02, "#6f9f58", n=9)] + [S(0.045, 0.055, 0.045, x - 0.24 + k * 0.12, -4.25 + 0.17 * (k % 3), front + 0.2, "#f7cf3a", n=6) for k in range(5)]
        else:
            p += glazed(x, -2.9, front - 0.1, 0.9, 1.25, i, "#ffffff", 2, 2, CLAY) + [B(0.34, 1.25, 0.06, x + s * 0.68, -2.9, front - 0.08, BLUE, r=0.02) for s in (-1, 1)] + [B(0.3, 0.03, 0.03, x + s * 0.68, -2.75 + k * 0.24, front - 0.04, "#4c87c2", r=0) for s in (-1, 1) for k in range(5)]
        if i % 3 == 0:
            p += blooms([(x + w / n * 0.42 + 0.1 * (k % 3), -0.75 - k * 0.3, front + 0.02) for k in range(11)], 0.24, i)
    p += leafy(x0 - 3, x1 + 3, front + 0.7, -5.15, ["#5b8f52", "#79a85f", "#94bb6e"], round(w / 0.9), 0.55, ("#f7cf3a", "#fdf6e6"))
    # Low roofs with rows of clay tiles over the rooms; the open rooms stay open.
    top = []
    for a, b in ((at["kitchen"][0] - 2.75, at["living"][0] + 4.05), (at["bed"][0] - 3.05, x1)):
        k = round((b - a) / 0.36)
        top += [B(b - a, 0.2, 1.0, (a + b) / 2, h + 0.14, -3.2, WHITE, r=0.03), B(b - a, 0.05, 1.03, (a + b) / 2, h + 0.2, -3.2, BLUE, r=0), B(b - a, 0.3, 0.8, (a + b) / 2, h + 0.32, -3.4, "#c4754f", r=0)] + [C(0.16, 0.36, a + (i + 0.5) * (b - a) / k, h + 0.36 + 0.22 * j, -2.9 - 0.26 * j, ["#d98a66", "#cf7f5a", "#e39c78"][(i + j) % 3], n=9, e=[90, 0, 0]) for i in range(k) for j in range(2)]
    top += hb.cap(at, "it-villa", h, front, WHITE)
    # The pergola: four round white posts, wooden beams, and bougainvillea with lights over all of it.
    tx, tz = at["terrace"]
    H = 2.62
    post = lambda x, z: [C(0.13, H, x, 0, z, WHITE, n=14, r=0.01), B(0.36, 0.09, 0.36, x, 0, z, EDGE, r=0.02), B(0.34, 0.08, 0.34, x, H - 0.05, z, EDGE, r=0.02)]
    per = post(tx - 3.1, tz - 2.55) + post(tx + 3.1, tz - 2.55) + post(tx, tz - 2.55)
    per += [B(6.7, 0.14, 0.13, tx, H + 0.02, tz - 2.55, WOOD, r=0.015), B(6.7, 0.14, 0.13, tx, H + 0.02, tz + 0.1, WOOD, r=0.015)] + [B(0.09, 0.13, 3.3, tx - 3.1 + i * 0.62, H + 0.15, tz - 1.25, "#c9a074", r=0.012) for i in range(11)]
    pts = [(tx - 3.2 + (i * 0.618 % 1) * 6.4, H + 0.3 + 0.08 * (i % 3), tz - 2.6 + (i * 0.381 % 1) * 2.7) for i in range(46)]
    per += blooms(pts, 0.25, 1) + [q for s in (-1, 1) for q in blooms([(tx + s * (3.1 - 0.1 * (k % 2)), H - 0.05 - k * 0.24, tz - 2.42) for k in range(8)], 0.17, s + 2)] + blooms([(tx - 3.0 + i * 0.43, H - 0.07 - 0.12 * (i * 5 % 3) / 2, tz + 0.12) for i in range(15)], 0.14, 3)
    lights = bulbs(tx - 3.0, tx, H - 0.05, tz - 1.2, 0.22, 7) + bulbs(tx, tx + 3.0, H - 0.05, tz - 1.2, 0.22, 7)
    # The pool: a pale rim with painted tiles, steps on the left, bright water.
    rim, tile = "#f8f0de", [BLUE, "#f4c430", "#7fb6d6", "#f4c430"]
    pool = [B(pw + 0.9, 0.07, 0.42, 0, 0, s * (pd / 2 + 0.21), rim, r=0.03) for s in (-1, 1)] + [B(0.42, 0.07, pd, s * (pw / 2 + 0.21), 0, 0, rim, r=0.03) for s in (-1, 1)]
    pool += [B(0.17, 0.01, 0.17, -pw / 2 + 0.1 + i * 0.4, 0.065, s * (pd / 2 + 0.19), tile[i % 2], r=0, e=[0, 45, 0]) for i in range(round(pw / 0.4)) for s in (-1, 1)]
    pool += [B(pw, 0.012, 0.3, 0, 0, -pd / 2 + 0.15, "#e2f5f7")] + [B(0.15, 0.016, 0.12, -pw / 2 + 0.1 + i * 0.2, 0, -pd / 2 + 0.1, tile[i % 4], r=0) for i in range(round(pw / 0.2))]
    pool += [B(pw, 0.008, pd - 0.3, 0, 0, 0.15, "#4fc6dd"), B(0.8, 0.014, pd - 0.3, -pw / 2 + 0.4, 0, 0.15, "#93e2ed"), B(0.4, 0.02, pd - 0.3, -pw / 2 + 0.2, 0, 0.15, "#cbf2f6")]
    ox, oz = at["garden"]
    cx, cz = at["court"]
    place("it-villa", "White villa", "h-riviera", (cx - 3.2, -front, at["closet"][0] + hb.CW["it-villa"] / 2, front), living, [prop(p), prop(top), prop(per), prop(lights), {"parts": rnd(pool), "at": [ox + px, oz + pz], "block": False, "shadow": False, "id": "pool"}],
          [door_tap(living), *window_taps(living, kitchen, bed, bath, closet), {"id": "pool", "label": "Float", "icon": "pool", "at": [ox + px, 0, oz + pz], "box": [pw, 0.25, pd], "stand": [ox + px - 0.3, oz + pz + pd / 2 + 0.75], "act": "float"},
           {"id": "mycar", "label": "Drive", "icon": "c-key", "at": [cx - 0.15, 0, cz - 1.2], "box": [4.1, 1.35, 1.75], "stand": [cx - 0.6, cz + 0.35], "act": "drive"}], {"tall": 4.7, "wide": 4.3},
          {"start": {"at": [-1.8, -0.9]}, "door": {"at": [-2.55, -2.0]}, "road": {"at": [cx + 0.9, cz + 0.7]}})


def main():
    villa_white()


if __name__ == "__main__":
    main()
