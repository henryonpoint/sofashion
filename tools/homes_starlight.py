"""Her own room upstairs in Starlight House: a bed under painted posies, a cushioned seat in the bay window, a mirror table, a rail for gowns, and a small bathroom of its own.
Run: python3 tools/homes_starlight.py (tools/homes.py runs it too). The house itself is made by more_sorority.py."""
import json, os
from homes import *
from homes_dream import bones
from homes_more import tint, paint
import homes_baths as hb

LIL, DEEP, CREAM, BRASS, ROSE, BUTTER, WHITE, SAGE = "#c9b5e6", "#8f73c9", "#fbf5e9", "#d9a94a", "#e4ab9f", "#f0d28c", "#fffdf8", "#a9b893"
BOARD = {"trim": WHITE, "round": True, "casing": WHITE, "panel": 1, "crown": 0.16}


def starlight():
    w, d, h, bw, bd = 6.0, 5.4, 3.1, 3.0, 3.4
    front = d / 2
    bx = w / 2 + WALL + bw / 2
    r = bones(room("starlight", w, d, h, surf(wall=("posy", 0), floor=("oakbone", 1), window=("slim", 0), curtain=("sheer", 0), door=("arched", 0)), [
        tint(it("cc-scallop-bed", 1.5, -1.6, 0, 0), a=LIL, b=CREAM, c="#cbb8ea", d=BUTTER), hung("dorm-photo-lights", "back", 1.5, 2.25, 0, lit=1),
        tint(it("cc-lacquer-nightstand", 2.68, -2.46, 0, 0, id="night"), a=CREAM, b=LIL, c=BRASS), tint(onto("night", "cc-pleat-table-lamp", lit=1), a=CREAM, b=LIL, d=LIL),
        tint(it("cc-star-vanity", -2.74, -0.95, 1, 0, id="glass"), a=WHITE, b=LIL, c=BRASS, d=CREAM), tint(it("spa-vanity-stool", -2.15, -0.95, 1, 0), c=BRASS, d=LIL),
        tint(it("closet-dresses", -2.7, 0.42, 1, 0), a=WHITE, b="#eee2f8", c=BRASS, d=LIL), it("sm-curve-desk", -2.66, 1.95, 1, 0, id="desk"), tint(it("cc-ribbon-stool", -2.0, 1.95, 1, 0), a=LIL, b=CREAM),
        tint(it("nook-scallop-rug", -0.1, 0.35, 0, 0), b=LIL, c="#e2d5f5", d=CREAM), tint(it("cc-skirt-chair", 2.5, 0.12, 3, 0, id="chair"), a=BUTTER, b=CREAM, c=LIL, d="#cbb8ea"), it("paris-flowers", 0, 0, 0, 0, on="sill"),
        tint(it("cc-skirt-pendant", 0.35, 0.3, 0, 0), a=CREAM, c=BRASS, d=LIL), hung("paris-gallery", "left", 1.95, 2.0, 0),
    ], [(0.05, -0.95, 0, [it("sm-donut-pouf", -0.7, 1.1, 0, 0), hung("poster-turnitup", "right", 0.1, 1.95, 6), it("cc-style-books")])],
        window=(-0.75, 1.75, 1.9, 2.1), door=(-2.35, 1.0, 2.15), spawn=(-1.9, -0.9), kind="bed", at=(0, 0), sees="campus", gaps=[("right", 0.9, front, 2.3)]), {**BOARD, "bay": {"deep": 0.75, "c": LIL}})
    oz = front - bd / 2
    q = hb.Fit(bw, bd)
    bath = bones(room("starlight-bath", bw, bd, h, surf(wall=("tiledado", 1), floor=("hexflower", 1), window=("slim", 0), curtain=("none", 0), door=("smooth", 0)), [
        tint(q.back("kit-tub", 0.6, 0, 0.04, id="tub"), a=LIL, b=WHITE, c=BRASS), tint(q.back("cc-skirted-basin", -1.02, 0), a=WHITE, c="#cbb8ea"), tint(hung("spa-mirror-scallop", "back", -1.0, 1.72, 0), a=BRASS), q.right("kit-toilet", 0.3, 0), hung("spa-over-shelf", "right", 0.3, 1.75, 1),
        hung("spa-towel-hooks", "right", 1.1, 1.5, 0), q.right("spa-hamper", 1.05, 0), it("spa-rug", 0.45, -0.35, 0, 0), tint(it("th-tulip-pendant", 0.1, 0.1, 0, 0), a=CREAM, b=BRASS, d=LIL),
    ], [], window=(0.6, 2.1, 1.0, 1.1), kind="bath", at=(bx, oz), sees="campus", gaps=[("left", 0.9 - oz, front - oz, 2.3)]), {k: v for k, v in BOARD.items() if k != "panel"})

    paint(bath, floor={"a": "#fdfaf3", "b": "#a98fcb"})
    with open(os.path.join(DATA, "rooms", "starlight-bath.json"), "w") as f:
        json.dump(rnd(bath), f, indent=1)

    # From outside: lilac boards with white edges, two windows of the living room below, roses climbing up.
    x0, x1 = -w / 2 - 1.3, bx + bw / 2 + 1.3
    n, m = x1 - x0, (x0 + x1) / 2
    p = [B(n, 0.24, 0.72, m, -0.47, front - 0.2, WHITE, r=0.03)]
    p += [B(n, 0.225, 0.4, m, -0.7 - i * 0.22, front - 0.3, "#d9cdee" if i % 2 else "#d1c3ea", r=0, e=[-3, 0, 0]) for i in range(20)]
    for i in range(4):
        x = x0 + (i + 0.5) * n / 4
        p += glazed(x, -3.3, front - 0.06, 1.25, 2.0, i, WHITE, 2, 2, WHITE)
        p += [B(0.34, 2.1, 0.06, x + s * 0.86, -3.35, front - 0.06, DEEP, r=0.01) for s in (-1, 1)]
        p += [S(0.24, 0.18, 0.18, x - 0.5 + k * 0.25, -3.62, front + 0.06, (SAGE, "#8fae7a", "#e9b6cf", "#fff6e6")[(i + k) % 4], n=8) for k in range(5)]
    top = [B(n + 0.4, 0.26, 1.0, m, h + 0.14, -front - 0.3, WHITE, r=0.03)] + [B(1.1, h + 0.5, d - 0.1, x0 + 0.55, -0.243, 0, "#d5c8ec", r=0)]
    # Behind the bathroom, which is less deep, the roof goes on.
    a = front - bd - 0.32
    top += [B(bw + 0.4, h + 0.16, a + front + 0.5, bx + 0.1, 0, (a - front - 0.5) / 2, "#d5c8ec", r=0)]
    bay = {"id": "bay", "label": "Window seat", "icon": "seat", "at": [-0.75, 0, -2.9], "box": [1.9, 2.0, 0.7], "stand": [-0.75, -2.25], "act": "bay"}
    place("starlight", "Starlight room", "h-starlight", (-w / 2, -front, bx + bw / 2, front), r, [prop(p), prop(top)], [{**door_tap(r), "label": "Go out"}, *window_taps(bath), bay], {"tall": 4.4, "wide": 4.1},
          {"start": {"at": [-1.9, -0.9]}, "door": {"at": [-2.35, -1.85]}})


if __name__ == "__main__":
    starlight()
