"""The three dream homes: a New York loft with giant windows, a family house on two floors, and the beach house with arches.
Run: python3 tools/homes_dream.py (tools/homes.py runs it too). Rooms are written as in homes.py; `arch` is drawn by src/view/architecture.ts."""
import json, math, os
import homes
from homes import *


def bones(r, arch, stairs=None):
    """Adds what the house itself is like, and turns doors in the back wall into stairs: {room: 'up'}."""
    r["arch"] = arch
    for q in r.get("inner", []):
        if stairs and q["to"] in stairs:
            q["stairs"] = stairs[q["to"]]
    with open(os.path.join(DATA, "rooms", r["id"] + ".json"), "w") as f:
        json.dump(rnd(r), f, indent=1)
    return r


def seats(item, col, *at):
    return [it(item, x, z, r, col) for x, z, r in at]


# ---------- The New York loft: a floor of an old factory, with windows from the floor to the ceiling ----------
def nyloft():
    front, h, low, gap, end, gh = 2.8, 5.0, 3.5, 0.75, 2.45, 2.75
    at = layout([("living", 8.4, 5.6), ("kitchen", 6.4, 5.6), ("bed", 5.6, 5.6), None, ("bath", 4.4, 5.2)], front, "living")
    brick, boards, black = ("loftbrick", 0), ("oldboards", 0), ("steel", 0)
    pane = {"x": -1.15, "y": 1.75, "w": 1.9, "h": 2.3}
    living = bones(room("nyloft", 8.4, 5.6, h, surf(wall=brick, floor=boards, window=black, curtain=("none", 0), door=("steel", 0)), [
        it("loft-worn-rug", 0.55, -0.25, 0, 0), it("loft-leather-sofa", 0.55, -1.45, 0, 0), it("loft-cart-table", 0.55, -0.1, 0, 0, id="low"), it("loft-lounge-chair", -1.55, -0.3, 1, 1), it("loft-side-table", -1.5, -1.25, 0, 0, id="drum"),
        it("loft-arc-lamp", 2.62, -1.5, 2, 0), it("loft-fig-tree", 3.4, -2.25, 0, 0), it("loft-big-palm", -3.48, 1.75, 0, 1), it("loft-record-console", 3.92, -0.62, 3, 0, id="hifi"), hung("loft-big-canvas", "right", -0.62, 2.35, 0),
        it("loft-globe-chandelier", 0.55, -0.1, 0, 0), it("loft-window-bench", -3.82, -0.55, 1, 0),
        onto("low", "loft-coffee-tray", -0.3), onto("low", "quiet-books", 0.35, col=5), onto("drum", "loft-task-lamp"), onto("hifi", "loft-tall-vase", 0.0),
    ], [
        (-1.95, 1.5, 1, [it("loft-ottoman", 1.75, 1.35, 0, 0), it("open-book"), it("quiet-branches")]),
    ], window=(0.72, 2.32, 6.7, 3.95), door=(-3.5, 1.05, 2.3), spawn=(-2.4, -1.2), kind="living", at=at["living"], sees="city", gaps=[("right", gap, end, gh)]),
        {"trim": "#f1ece4", "beams": {"n": 7, "size": 0.26, "out": 0.62}, "duct": "#e9e5de", "hang": 3.7, "windows": [{"side": "left", "x": -0.9, "y": 2.32, "w": 2.6, "h": 3.95}]})
    kitchen = bones(room("nyloft-kitchen", 6.4, 5.6, low, surf(wall=brick, floor=boards, window=black, curtain=("none", 0)), run(6.4, 5.6, -3.18, [
        ("kit-panel-fridge", 9), ("kit-drawers", 9, "tea"), ("kit-range", 9), ("kit-drawers", 9, "cook"), ("kit-sink", 9), ("kit-dishwasher", 9, "last")]) + [
        it("kit-island", -1.55, -0.55, 0, 9, id="isle"), *seats("loft-counter-stool", 0, (-2.15, 0.2, 2), (-1.55, 0.2, 2), (-0.95, 0.2, 2)), hung("kit-hood", "back", -1.23, 2.25, 9), it("loft-dome-pendant", -1.55, -0.55, 0, 0),
        it("loft-trestle-table", 1.45, -0.55, 0, 0, id="table"), *seats("loft-bentwood-chair", 0, (0.75, -1.29, 0), (1.45, -1.29, 0), (2.15, -1.29, 0), (0.75, 0.19, 2), (1.45, 0.19, 2), (2.15, 0.19, 2)), it("loft-dome-pendant", 1.45, -0.55, 0, 0),
        it("loft-big-palm", 2.5, -2.2, 0, 0), onto("table", "loft-tall-vase", 0.1), onto("isle", "fruit-bowl", -0.45), onto("isle", "quiet-books", 0.4, col=5), onto("last", "loft-coffee-tray", col=3), onto("tea", "kettle", col=5), hung("loft-ink-canvas", "left", -1.2, 1.9, 0),
    ], [], window=(1.3, 1.92, 3.5, 2.3), kind="kitchen", at=at["kitchen"], sees="city", gaps=[("left", gap, end, gh), ("right", gap, end, gh)]),
        {"trim": "#f1ece4", "beams": {"n": 6, "size": 0.24, "out": 0.55}, "panes": [{"side": "right", **pane}]})
    bed = bones(room("nyloft-bed", 5.6, 5.6, low, surf(wall=("limewash", 0), floor=boards, window=black, curtain=("sheer", 6)), [
        it("loft-hide-rug", -0.2, -0.1, 0, 0), it("loft-low-bed", -0.55, -1.63, 0, 0), it("loft-side-table", -1.98, -2.35, 0, 0, id="l"), it("loft-side-table", 0.88, -2.35, 0, 0, id="r"), onto("l", "loft-task-lamp"), onto("r", "loft-tall-vase"),
        it("loft-steel-shelf", 2.58, -0.45, 3, 0), it("loft-studio-lamp", 2.33, 0.95, 0, 0), it("loft-lounge-chair", -2.1, 0.0, 1, 0), it("loft-globe-chandelier", -0.4, 0.0, 0, 0),
    ], [], window=(-0.55, 2.05, 2.9, 2.35), kind="bed", at=at["bed"], sees="city", gaps=[("left", gap, end, gh)], inner=[(2.0, 0.85, 2.15, "nyloft-bath")]),
        {"trim": "#f1ece4", "beams": {"n": 5, "size": 0.24, "out": 0.55}, "panes": [{"side": "left", **pane}]})
    bath = bones(room("nyloft-bath", 4.4, 5.2, low, surf(wall=("seatile", 0), floor=("slabs", 2), window=black, curtain=("none", 0)), [
        it("kit-tub", -1.1, -2.0, 0, 4, id="tub"), onto("tub", "kit-tray", -0.05, col=4), it("kit-shower", -1.72, 0.2, 1, 4), it("kit-vanity", 0.5, -2.33, 0, 4, id="basin"), hung("kit-bath-mirror", "back", 0.5, 1.75, 4), it("kit-toilet", 1.86, -0.6, 3, 4), it("kit-bath-mat", -0.7, -1.2, 0, 4),
        hung("kit-towel-rail", "right", 0.6, 1.25, 4), it("kit-stool-bath", -0.05, -1.45, 0, 4), it("quiet-tree", 1.7, 1.1, 0, 2), it("loft-dome-pendant", 0.0, -0.4, 0, 0),
    ], [], window=(-1.1, 2.15, 1.9, 2.0), kind="bath", at=at["bath"], sees="city", inner=[(1.6, 0.85, 2.15, "nyloft-bed")]), {"trim": "#f1ece4", "beams": {"n": 4, "size": 0.24, "out": 0.5}})

    # Outside: red brick floors below with big factory windows, an iron fire escape, and the roof with a water tower.
    x0, x1 = -4.6, at["bath"][0] + 2.6
    w, m = x1 - x0, (x0 + x1) / 2
    wall, dark, stone, iron = "#a9624c", "#8d4e3c", "#d9c9b6", "#3b3836"
    p = [B(w + 0.3, 8, 0.5, m, -8.24, front - 0.35, wall, g="brick"), B(w + 0.5, 0.22, 0.75, m, -0.47, front - 0.28, stone, r=0.02), B(w + 0.4, 0.1, 0.62, m, -0.6, front - 0.28, dark), B(w + 0.4, 0.16, 0.62, m, -4.2, front - 0.28, stone, r=0.02)]
    n = round(w / 3.1)
    for i in range(n):
        x = x0 + 1.55 + i * (w - 3.1) / (n - 1)
        for y in (-3.8, -7.6):
            p += [B(2.3, 2.7, 0.1, x, y, front - 0.1, iron), B(2.18, 2.58, 0.1, x, y + 0.06, front - 0.07, "#ffe9b0" if (i + (y < -5)) % 3 == 1 else "#a9c4d6", g="pane")] + [B(0.05, 2.58, 0.06, x + k * 0.55, y + 0.06, front - 0.02, iron) for k in (-1, 0, 1)] + [B(2.18, 0.05, 0.06, x, y + 0.06 + k * 0.86, front - 0.02, iron) for k in (1, 2)] + [B(2.5, 0.16, 0.2, x, y - 0.18, front - 0.05, stone, r=0.02)]
        if i < n - 1:
            p.append(B(0.34, 8, 0.16, x + (w - 3.1) / (n - 1) / 2, -8.24, front - 0.08, dark, g="brick"))
    # What stands on the lower rooms: the brick wall of the floor above, and a steel cornice.
    kx0, kx1 = at["kitchen"][0] - 3.2, x1
    top = [B(kx1 - kx0 - 0.02, h - low + 0.02, 0.4, (kx0 + kx1) / 2 + 0.08, low + 0.16, -3.05, wall, g="brick"), B(kx1 - kx0 + 0.3, 0.2, 0.7, (kx0 + kx1) / 2 + 0.1, h + 0.16, -3.05, stone, r=0.02)]
    for i in range(5):
        x = kx0 + 1.4 + i * 3.3
        top += [B(1.9, 0.86, 0.1, x, low + 0.45, -2.82, iron), B(1.8, 0.76, 0.1, x, low + 0.5, -2.79, "#ffe9b0" if i % 3 == 1 else "#a9c4d6", g="pane")] + [B(0.04, 0.76, 0.05, x + k * 0.45, low + 0.5, -2.74, iron) for k in (-1, 0, 1)]
    tx = 13.6
    top += [B(0.1, 1.0, 0.1, tx + a, h + 0.3, -4.4 + b, iron) for a in (-0.55, 0.55) for b in (-0.55, 0.55)] + [B(1.4, 0.1, 1.4, tx, h + 1.25, -4.4, iron), C(0.8, 1.5, tx, h + 1.35, -4.4, "#9c7250", n=20), K(0.95, 0.7, tx, h + 2.85, -4.4, "#6d5a4d", n=20)] + [O(0.81, 0.02, tx, h + 1.6 + k * 0.45, -4.4, iron, e=[90, 0, 0]) for k in range(3)]
    p += [B(2.6, 13.4, 5.5, x0 - 1.45, -8.24, -0.05, wall, g="brick"), B(2.8, 0.22, 5.7, x0 - 1.45, h + 0.16, -0.05, stone, r=0.02)]
    for y in (0.4, -3.6):
        p += [B(1.7, 2.5, 0.1, x0 - 1.4, y, 2.7, iron), B(1.58, 2.38, 0.1, x0 - 1.4, y + 0.06, 2.73, "#a9c4d6", g="pane"), B(0.05, 2.38, 0.06, x0 - 1.4, y + 0.06, 2.78, iron), B(1.58, 0.05, 0.06, x0 - 1.4, y + 1.2, 2.78, iron), B(1.9, 0.14, 0.2, x0 - 1.4, y - 0.14, 2.75, stone, r=0.02)]
    place("nyloft", "New York loft", "h-nyloft", (x0 + 0.42, -front, x1 - 0.42, front), living, [prop(p), prop(top + fills(at, [("bed", 5.6)], low, front))],
          [door_tap(living), *window_taps(living, bed, kitchen, bath)], {"tall": 5.9, "wide": 4.6, "y": 2.0, "portrait": {"tall": 5.7, "wide": 4.0, "y": 1.95}},
          {"start": {"at": [-2.6, -1.1]}, "door": {"at": [-3.5, -1.95]}})


# ---------- The family house: panelled rooms made for holidays, and upstairs a den, the big bedroom and two kids' rooms ----------
def family():
    front, h, gap, end, gh = 2.8, 3.5, 0.75, 2.45, 2.6
    at = layout([("powder", 2.6, 4.2), None, ("kitchen", 5.6, 5.6), ("dining", 6.4, 5.6), ("living", 7.2, 5.6), None, None, None, ("den", 5.0, 5.6), ("bed", 5.6, 5.6), ("small", 4.8, 5.6), ("big", 4.8, 5.6), None, ("bath", 4.4, 5.2)], front, "living")
    oak, glass = ("chevron", 0), ("grand", 0)
    tall = {"trim": "white", "panel": True, "crown": 0.26, "round": True}
    ways = [("left", gap, end, gh), ("right", gap, end, gh)]
    living = bones(room("family", 7.2, 5.6, h, surf(wall=("paint", 6), floor=oak, window=glass, curtain=("sheer", 1), door=("arched", 5)), [
        it("quiet-rug", 0.55, -0.35, 0, 0), it("dune-sofa", 0.4, -1.72, 0, 1), it("quiet-coffee", 0.4, -0.2, 0, 0, id="low"), it("paris-fireplace", 3.36, -1.0, 3, 0, id="fire"), hung("paris-mirror", "right", -1.0, 2.05, 0), it("quiet-lounge", 1.5, 0.95, 2, 1), it("quiet-lounge", -0.55, 0.95, 2, 1),
        it("paris-chandelier", 0.4, -0.2, 0, 0), onto("low", "quiet-tray", -0.2), onto("low", "paris-flowers", 0.25), onto("fire", "candles", -0.5), onto("fire", "quiet-branches", 0.5), it("quiet-tree", 3.0, 1.7, 0, 0), it("quiet-floor-lamp", -1.4, -2.4, 0, 0),
    ], [], window=(0.4, 1.9, 2.9, 2.5), door=(-2.95, 1.1, 2.4), spawn=(-2.1, -0.9), kind="living", at=at["living"], gaps=[("left", gap, end, gh)], sees="garden", inner=[(2.6, 1.3, 2.6, "family-den")]), tall, {"family-den": "up"})
    dining = bones(room("family-dining", 6.4, 5.6, h, surf(wall=("branches", 4), floor=oak, window=glass, curtain=("sheer", 1)), [
        it("paris-rug", 0, -0.55, 0, 2), it("dune-long-table", 0, -0.55, 0, 3, id="table"), *seats("dune-linen-chair", 0, (-0.93, -1.36, 0), (-0.31, -1.36, 0), (0.31, -1.36, 0), (0.93, -1.36, 0), (-0.93, 0.26, 2), (-0.31, 0.26, 2), (0.31, 0.26, 2), (0.93, 0.26, 2)),
        it("paris-chandelier", -0.55, -0.55, 0, 0), it("paris-chandelier", 0.55, -0.55, 0, 0), it("dune-sideboard", -2.9, -0.8, 1, 3, id="side"), hung("quiet-art", "left", -0.8, 2.05, 0), onto("side", "quiet-table-lamp", -0.7), onto("side", "paris-flowers", 0.6), onto("table", "paris-flowers", 0.0), onto("table", "candles", -0.75), onto("table", "candles", 0.75),
        it("quiet-tree", -2.55, -2.42, 0, 0), it(pick("paris-urn", "quiet-tree"), 2.55, -2.3, 0, 0),
    ], [], window=(0, 1.9, 3.4, 2.5), kind="dining", at=at["dining"], gaps=ways, sees="garden"), tall)
    kitchen = bones(room("family-kitchen", 5.6, 5.6, h, surf(wall=("paint", 6), floor=("marble", 0), window=glass, curtain=("none", 0)), run(5.6, 5.6, -1.75, [
        ("kit-panel-fridge", 1), ("kit-range", 1), ("kit-drawers", 1, "cook"), ("kit-sink", 1), ("kit-dishwasher", 1, "last"), ("kit-drawers", 1, "tea")]) + [
        it("kit-island", 0.4, -0.55, 0, 1, id="isle"), *seats("dune-counter-stool", 0, (-0.2, 0.2, 2), (0.4, 0.2, 2), (1.0, 0.2, 2)), hung("kit-hood", "back", -0.4, 2.25, 1), it("quiet-pendant", -0.15, -0.55, 0, 0), it("quiet-pendant", 0.95, -0.55, 0, 0),
        onto("isle", "fruit-bowl", -0.45), onto("isle", "paris-flowers", 0.45), onto("tea", "kettle", col=5), onto("cook", "herb-box"), onto("last", "loft-coffee-tray", col=3),
    ], [], window=(1.55, 1.9, 2.1, 1.4), kind="kitchen", at=at["kitchen"], gaps=[("right", gap, end, gh)], sees="garden", inner=[(-2.3, 0.8, 2.2, "family-powder")]), tall)
    powder = bones(powder_room("family-powder", "family-kitchen", at["powder"], h, surf(wall=("branches", 3), floor=("marblecheck", 0)), 1, "quiet-pendant"), {**tall, "panel": False})
    den = bones(room("family-den", 5.0, 5.6, h, surf(wall=("grasscloth", 0), floor=oak, window=glass, curtain=("sheer", 1)), [
        it("dune-wool-rug", 0.4, -0.45, 0, 2), it("dune-love-sofa", 0.75, -1.9, 0, 1), it("dune-block-table", 0.75, -0.35, 0, 0, id="low"), it("dune-arch-shelf", 2.3, -1.55, 3, 0), it("dune-arch-shelf", 2.3, -0.25, 3, 0), onto("low", "quiet-tray", 0.0), it("dune-pouf", -0.7, 0.35, 0, 2), it("dune-paper-pendant", 0.7, -0.4, 0, 0), it("dune-floor-lamp", 2.15, -2.5, 0, 0),
    ], [], window=(0.85, 1.95, 2.0, 2.2), kind="living", at=at["den"], gaps=[("right", gap, end, gh)], sees="garden", inner=[(-1.55, 1.3, 2.6, "family")]), tall, {"family": "down"})
    bed = bones(room("family-bed", 5.6, 5.6, h, surf(wall=("limewash", 0), floor=oak, window=glass, curtain=("sheer", 1)), [
        it("dune-wool-rug", -0.3, -0.25, 0, 0), it("quiet-bed", -0.3, -1.65, 0, 0), it("quiet-nightstand", -1.82, -2.45, 0, 0, id="l"), it("quiet-nightstand", 1.22, -2.45, 0, 0, id="r"), onto("l", "quiet-table-lamp"), onto("r", "quiet-table-lamp"), it("quiet-bench", -0.3, -0.18, 0, 0),
        it("quiet-dresser", 2.5, -0.95, 3, 0, id="chest"), hung("paris-mirror", "right", -0.95, 1.95, 0), onto("chest", "paris-flowers", 0.45), onto("chest", "jewel-box", -0.4), it("quiet-pendant", -0.3, 0.3, 0, 0), hung("quiet-art", "left", -1.2, 1.9, 1),
    ], [], window=(-0.3, 2.35, 2.4, 1.5), kind="bed", at=at["bed"], gaps=ways, sees="garden", inner=[(2.05, 0.8, 2.2, "family-bath")]), tall)
    small = bones(room("family-small", 4.8, 5.6, h, surf(wall=("branches", 1), floor=("bleachoak", 0), window=glass, curtain=("sheer", 2)), SMALL(), [], window=(0.75, 1.9, 1.9, 1.8), kind="kids", at=at["small"], gaps=ways, sees="garden"), {**tall, "panel": False})
    big = bones(room("family-big", 4.8, 5.6, h, surf(wall=("beadboard", 1), floor=("bleachoak", 0), window=glass, curtain=("sheer", 1)), BIG(), [], window=(0.65, 1.95, 1.9, 1.8), kind="kids", at=at["big"], gaps=[("left", gap, end, gh)], sees="garden"), {**tall, "panel": False})
    bath = bones(room("family-bath", 4.4, 5.2, h, surf(wall=("beadboard", 0), floor=("marble", 0), window=glass, curtain=("none", 0)), [
        it("kit-tub", -1.1, -2.0, 0, 0, id="tub"), onto("tub", "kit-tray", -0.05), it("kit-shower", -1.72, 0.2, 1, 0), it("kit-vanity", 0.5, -2.33, 0, 0), hung("kit-bath-mirror", "back", 0.5, 1.75, 0), it("kit-toilet", 1.86, -0.6, 3, 0), it("kit-bath-mat", -0.7, -1.2, 0, 0), hung("kit-towel-rail", "right", 0.6, 1.25, 0), it("kit-stool-bath", 0.1, -1.5, 0, 0), it("quiet-tree", 1.7, 1.1, 0, 0), it("quiet-pendant", 0, -0.4, 0, 0),
    ], [], window=(-1.1, 2.05, 1.7, 1.7), kind="bath", at=at["bath"], sees="garden", inner=[(1.6, 0.8, 2.2, "family-bed")]), {**tall, "panel": False})

    x0, x1 = at["powder"][0] - 1.6, at["bath"][0] + 2.5
    split = (at["living"][0] + 3.6 + at["den"][0] - 2.5) / 2
    w, m = x1 - x0, (x0 + x1) / 2
    wall, trim, slate, slate2, shut = "#f3eee6", "white", "#6d727c", "#7b818c", "#4c5a68"
    p = [B(w, 1.3, 0.4, m, -1.6, front - 0.3, "#c9bfb3"), B(w + 0.2, 0.16, 0.66, m, -0.36, front - 0.24, trim, r=0.03)]
    n = round(w / 0.62)
    p += [B(w / n - 0.05, 0.36, 0.1, x0 + (i + 0.5 + 0.25 * (j % 2 * 2 - 1)) * w / n, -1.55 + j * 0.4, front - 0.1, ["#d6ccbf", "#c2b7aa", "#ded5ca"][(i * 5 + j) % 3], r=0) for i in range(1, n - 1) for j in range(3)]
    n = round(w / 2.2)
    for i in range(n):
        x = x0 + (i + 0.5) * w / n
        p += [B(w / n - 0.14, 0.5, 0.56, x, -1.62, front + 0.32, "hedge", r=0.12)] + [S(0.17, 0.16, 0.15, x - 0.75 + k * 0.3, -1.14 + 0.06 * (k % 2), front + 0.5, ["#ffffff", "#eef1f6", "#d9e2ee"][(i + k) % 3], n=8) for k in range(6)]
    p += [B(w + 18, 0.3, 7, m, -1.9, front + 3.2, "grass")]
    p += [B(2.4, 5.3, 5.2, x0 - 1.2, -1.6, -0.2, wall), B(2.7, 0.24, 5.5, x0 - 1.2, 3.68, -0.2, trim, r=0.04)] + panes(x0 - 1.2, 0.6, 2.42, 1.0, 1.9) + [B(0.32, 1.95, 0.06, x0 - 1.2 + s * 0.8, 0.58, 2.44, shut, r=0.02) for s in (-1, 1)]
    crown = []
    for a, b in ((x0 - 2.4, split - 0.15), (split + 0.15, x1 + 0.4)):
        c, q = (a + b) / 2, b - a
        crown += [B(q, 0.3, 1.1, c, h + 0.16, -3.3, trim, r=0.04)] + [B(q + 0.3 - i * 0.5, 0.36, 1.2, c, h + 0.42 + i * 0.36, -3.5 - i * 0.55, slate if i % 2 else slate2, r=0.05, e=[30, 0, 0]) for i in range(4)]
        for gx in (c - q * 0.28, c, c + q * 0.28):
            crown += [B(1.5, 1.25, 1.0, gx, h + 0.4, -3.55, wall), F("tri", 1.8, 0.8, 1.2, gx, h + 2.02, -3.5, trim, n=1, e=[0, 0, 180]), F("tri", 1.4, 0.55, 1.26, gx, h + 1.96, -3.5, wall, n=1, e=[0, 0, 180])] + [B(0.86, 0.95, 0.08, gx, h + 0.5, -3.02, trim), B(0.7, 0.8, 0.08, gx, h + 0.57, -2.99, "#ffe6ad", g="pane"), B(0.045, 0.8, 0.05, gx, h + 0.57, -2.94, trim), B(0.7, 0.045, 0.05, gx, h + 0.95, -2.94, trim)]
    for gx in (at["dining"][0] + 0.6, at["bed"][0]):
        crown += [B(1.2, 2.0, 0.8, gx, h + 0.6, -5.1, "#b98e7a", g="brick"), B(1.4, 0.16, 1.0, gx, h + 2.6, -5.1, trim, r=0.03)] + [C(0.13, 0.3, gx + s * 0.28, h + 2.76, -5.1, "#a8705a") for s in (-1, 1)]
    out = [B(w + 24, 0.4, 9, m, -0.85, -11.6, "grass")]
    for i in range(9):
        x = x0 + 2 + i * w / 8.6; k = 1.0 + 0.2 * (i * 7 % 3)
        out += [C(0.17 * k, 1.6 * k, x, -0.5, -8.6, "woodd", top=0.11 * k)] + [S(a * k, a * 0.86 * k, a * 0.9 * k, x + u * k, -0.5 + y * k, -8.6 + z * k, c, n=10) for u, y, z, a, c in ((0, 2.1, 0, 1.0, "tree"), (-0.72, 1.75, 0.15, 0.68, "tree2"), (0.72, 1.8, 0.1, 0.7, "tree"))]
    # Between downstairs and upstairs: the brick side of the house with ivy.
    mid = [B(1.1, h + 0.42, 5.6, split, -0.243, 0, wall), B(1.3, 0.2, 5.75, split, h + 0.16, 0, trim, r=0.03)]
    place("family", "Family house", "h-family", (x0 + 0.3, -front, x1 - 0.3, front), living, [prop(p), prop(crown + mid + fills(at, [("powder", 2.6), ("big", 4.8)], h, front)), prop(out)],
          [door_tap(living), *window_taps(living, dining, kitchen, den, bed, small, big, bath)], {"tall": 4.9, "wide": 4.4}, {"start": {"at": [-2.2, -0.9]}, "door": {"at": [-2.95, -1.9]}})


def SMALL():
    return [it("nook-house-bed", -1.65, -1.72, 0, 0), it("nook-scallop-rug", 0.45, -0.35, 0, 0), it("nook-tent", 1.45, -1.75, 0, 0), it("nook-book-ledges", -2.23, 0.12, 1, 0), it("nook-play-table", 0.35, -0.25, 0, 0, id="play"), onto("play", "nook-moon-lamp"), it("dune-floor-lamp", 0.33, -2.5, 0, 0), it("nook-toy-bench", 2.1, 0.05, 3, 0), hung("nook-wall-pegs", "right", 0.05, 1.55, 0), it("nook-big-bear", -0.36, -2.2, 0, 0), it("nook-cloud-mobile", 0.35, -0.3, 0, 0), it("nook-rocking-lamb", -1.1, 1.5, 0, 0)]


def BIG():
    return [it("nook-day-bed", -1.8, -1.77, 0, 1), it("dune-nightstand", -0.95, -2.5, 0, 1, id="n"), onto("n", "nook-moon-lamp", col=1), it("dune-wool-rug", 0.15, -0.4, 0, 1), it("loft-desk", 0.7, -2.42, 0, 3, id="desk"), it("loft-bentwood-chair", 0.7, -1.72, 2, 1), onto("desk", "loft-task-lamp", -0.5, col=3), onto("desk", "quiet-books", 0.45, col=5), it("dune-arch-shelf", 2.2, -1.15, 3, 1), it("dune-floor-cushions", 1.2, 0.25, 0, 2), it("dune-dresser", -2.11, -0.01, 1, 1, id="d"), onto("d", "dune-grasses", 0.3, col=2), hung("dune-wall-mirror", "left", 0, 1.7, 1), it("dune-paper-pendant", 0.2, -0.3, 0, 2), hung("dune-arch-print", "back", -1.75, 1.95, 2)]


# ---------- The beach house: arches, bleached oak and big soft sofas by the sea ----------
def beachhouse():
    front, gap, end, gh = 2.6, 0.75, 2.3, 2.5
    at = layout([("bath", 4.2, 5.2), None, ("bed", 4.6, 5.2), ("living", 6.4, 5.2), ("dining", 4.4, 5.2), ("kitchen", 4.6, 5.2), ("deck", 7.8, 5.2)], front, "living")
    ox, oz = at["deck"]
    oak, lime, arches, sheer = ("bleachoak", 1), ("limewash", 0), ("arches", 0), ("sheer", 0)
    bones_ = {"round": True, "casing": "#e0d1b8", "trim": "#e0d1b8", "f": "woodx"}
    beams = lambda n: {**bones_, "beams": {"n": n, "size": 0.2, "out": 0.8}}
    ways = [("left", gap, end, gh), ("right", gap, end, gh)]
    living = bones(room("beachhouse", 6.4, 5.2, 3.2, surf(wall=lime, floor=oak, window=arches, curtain=sheer, door=("arched", 0)), [
        it("dune-wool-rug", 0.7, -0.45, 0, 0), it("dune-corner-sofa", 0.75, -1.2, 0, 0), it("dune-block-table", 0.55, 0.85, 0, 0, id="low"), it("dune-arch-shelf", -3.0, -0.4, 1, 0), hung("dune-niche", "right", -1.0, 1.7, 0), it("dune-floor-lamp", -1.3, -2.3, 0, 0),
        it("dune-paper-pendant", 0.6, -0.3, 0, 0), onto("low", "dune-shell-bowl", -0.1), onto("low", "dune-grasses", 0.0, n=1),
    ], [
        (-1.7, 1.2, 1, [it("dune-pouf", -0.75, 1.3, 0, 2), it("open-book"), it("bottle-note")]),
    ], window=(0.75, 1.6, 3.5, 2.1), door=(-2.35, 1.05, 2.15), spawn=(-1.9, -1.0), kind="living", at=at["living"], gaps=ways, sees="sea"), beams(6))
    dining = bones(room("beachhouse-dining", 4.4, 5.2, 3.2, surf(wall=lime, floor=oak, window=arches, curtain=sheer), [
        it("dune-round-rug", 0, -0.5, 0, 1), it("dune-round-table", 0, -0.5, 0, 0, id="table"), *seats("dune-cane-chair", 0, (0, -1.39, 0), (0, 0.39, 2), (-0.89, -0.5, 1), (0.89, -0.5, 3)), it("dune-rattan-pendant", 0, -0.5, 0, 0), it("dune-olive-tree", 1.55, -2.0, 0, 0), onto("table", "dune-grasses"), it("dune-console", -1.99, -1.0, 1, 0, id="side"), onto("side", "dune-lamp", -0.4), onto("side", "dune-shell-bowl", 0.35), hung("dune-wall-mirror", "left", -1.0, 1.75, 0),
    ], [], window=(-0.1, 1.62, 2.5, 2.06), kind="dining", at=at["dining"], gaps=ways, sees="sea"), beams(4))
    kitchen = bones(room("beachhouse-kitchen", 4.6, 5.2, 3.2, surf(wall=("seatile", 0), floor=oak, window=arches, curtain=("none", 0)), run(4.6, 5.2, -2.25, [
        ("kit-panel-fridge", 3), ("kit-drawers", 3, "cook"), ("kit-sink", 3), ("kit-dishwasher", 3, "last"), ("kit-cooktop", 3), ("kit-drawers", 3, "tea")]) + [
        it("kit-island-small", 0, -0.35, 0, 3, id="isle"), *seats("dune-counter-stool", 0, (-0.35, 0.35, 2), (0.35, 0.35, 2)), it("dune-rattan-pendant", 0, -0.35, 0, 0), onto("isle", "fruit-bowl", -0.25), onto("isle", "dune-grasses", 0.3), onto("cook", "loft-coffee-tray", col=3), onto("tea", "kettle", col=5),
    ], [], window=(0.0, 1.95, 2.2, 1.35), kind="kitchen", at=at["kitchen"], gaps=ways, sees="sea"), beams(4))
    bed = bones(room("beachhouse-bed", 4.6, 5.2, 3.2, surf(wall=lime, floor=oak, window=("grand", 1), curtain=sheer), [
        it("dune-wool-rug", -0.45, 0.0, 0, 0), it("dune-arch-bed", -0.8, -1.47, 0, 0), it("dune-nightstand", -2.03, -2.37, 0, 0, id="l"), it("dune-nightstand", 0.44, -2.37, 0, 0, id="r"), onto("l", "dune-lamp"), onto("r", "dune-lamp"), it("dune-bench", -0.8, 0.0, 0, 0), it("dune-dresser", -2.0, 0.55, 1, 0, id="chest"), onto("chest", "dune-grasses", 0.3),
        it("dune-rattan-pendant", 0.1, 0.1, 0, 0), it("dune-woven-chair", 1.85, -1.1, 3, 0),
    ], [], window=(-0.8, 2.12, 2.3, 1.16), kind="bed", at=at["bed"], gaps=[("right", gap, end, gh)], sees="sea", inner=[(1.83, 0.8, 2.1, "beachhouse-bath")]), beams(4))
    bath = bones(bathroom("beachhouse-bath", "beachhouse-bed", at["bath"], 3.2, surf(wall=("seatile", 0), floor=("slabs", 0), window=arches, curtain=("none", 0)), "sea", 1, lamp="dune-rattan-pendant", more=(it("dune-olive-tree", 1.4, 1.2, 0, 0),)), beams(4))
    px, pz, pw, pd = 0.6, -0.95, 4.5, 2.4
    deck = room("beachhouse-deck", 7.8, 5.2, 2.6, surf(floor=("bleachoak", 1)), [
        it("sun-lounger", -2.35, -1.45, 0, 1, id="sun"), it("sun-parasol", -3.3, -2.1, 0, 1), it("dune-stump", -3.3, -1.1, 0, 0, id="s3"), it("fruit-tray", 0, 0, 0, 0, 0.46, on="s3"), it("dune-pouf", -2.45, 2.05, 0, 2), it("dune-basket", -1.62, 2.2, 0, 1),
        it("long-planter", 3.55, 1.5, 3, 2), it("lantern-trio", 3.49, -2.2, 0, 0, lit=1),
    ], [
        (-1.0, 1.4, 0, [it("swan-float", 1.2, 1.6, 0, 0), it("cooler", 2.6, 1.9, 0, 0), it("garden-daybed", -0.8, 1.7, 0, 0)]),
        (2.2, 1.5, 1, [it("bbq-grill", 2.3, 1.7, 0, 0), it("lantern-trio", -1.75, 2.0, 0, 0)]),
    ], at=(ox, oz), gaps=[("left", gap, end, gh)], deck={"rails": ["back", "right"], "style": "bronze"}, wet=[(px, pz, pw + 0.5, pd + 0.5)])
    homes.beach_outside(at, front, living, bed, kitchen, dining, bath, (px, pz, pw, pd))


def dorm():
    """Her dorm room at college, after the makeover: a raised bed in sage and cream under a tapestry, a desk at the window, a kitchen corner, fairy lights. Only the room; its place is made by hand."""
    r = room("dorm", 5.4, 4.8, 3.0, surf(wall=("loftbrick", 0), floor=("oldboards", 1), window=("slim", 0), curtain=("sheer", 0), door=("smooth", 0)), [
        it("dorm-raised-bed", -2.14, -1.35, 0, 0, id="bed"), hung("dorm-tapestry", "back", -1.72, 2.12, 0), hung("dorm-photo-lights", "left", -1.15, 2.05, 0, lit=1),
        it("dorm-rolling-cart", -1.3, -2.2, 0, 0, id="cart"), onto("cart", "dorm-clip-lamp", 0, 0, 0, lit=1),
        it("mid-desk", 0.2, -2.08, 0, 2, id="desk"), it("dorm-desk-chair", 0.1, -1.44, 2, 0), onto("desk", "dorm-study-set", -0.1, 0.05), onto("desk", "dorm-cup-set", 0.42, 0.05, 0), onto("desk", "dorm-textbooks", -0.5, -0.08, 0),
        it("dorm-mini-fridge", 2.36, -0.62, 3, 0, id="fridge"), onto("fridge", "succulents", 0, 0, 0), hung("dorm-wall-shelf", "right", -0.62, 1.9, 0),
        it("dorm-shoe-rack", 2.55, 0.62, 3, 0, id="rack"), hung("dorm-door-hooks", "right", 0.62, 1.52, 0),
        it("mid-planter", 2.44, 1.5, 0, 0), it("sm-checker-rug", 0.55, 0.45, 0, 1), it("dorm-fluffy-rug", -1.7, 0.75, 0, 0), it("dorm-floor-pouf", -1.35, 0.75, 0, 0),
        it("quiet-mirror", -2.5, 0.62, 1, 0), it("sm-paper-column", -2.44, 1.36, 0, 0, lit=1), it("dorm-laundry-basket", -2.42, 1.95, 0, 0), it("sc-saucer-pendant", 0.75, 0.25, 0, 2, lit=1), it("th-hanging-ivy", 1.2, -2.0, 0, 0), hung("poster-turnitup", "left", 1.62, 1.85, 6), hung("poster-hollow", "right", 1.74, 1.9, 5)],
        [(0.75, 1.55, 0, [it("quiet-lounge", 0.95, 0.7, 3, 0), hung("dorm-cork-board", "left", -1.2, 1.7, 0), it("dorm-backpack")])],
        window=(0.2, 1.74, 1.7, 1.45), door=(1.9, 1, 2.1), spawn=(1.6, -1.2), sees="campus")
    del r["clear"]
    r["arch"] = {}  # soft shadows and warm evenings, as in the other homes here
    with open(os.path.join(DATA, "rooms", "dorm.json"), "w") as f:
        json.dump(rnd(r), f, indent=1)


def main():
    dorm()
    nyloft()
    family()
    beachhouse()


if __name__ == "__main__":
    main()
