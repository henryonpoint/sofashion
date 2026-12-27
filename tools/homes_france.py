"""The two grand French homes: the apartment on the avenue in Paris, and the wing of the palace. Run: python3 tools/homes_france.py (or tools/homes.py, which runs everything).
New furniture for them is in fr_items.py, the walls and floors in fr_surfaces.py, the far views in src/view/vista-france.ts."""
from homes import *
from homes_dream import bones, seats
from homes_more import tint, paint, span, leafy

IRON, CREAM, STONE, PALE, GOLD = "#33363a", "#f3e9d7", "#e4d6bd", "#fdf8ee", "gold"


def facade(x0, x1, y, front, n, iron=IRON, box=("#d9506a", "#6fa36c", "#ef8aa0")):
    """A row of tall windows with iron balconies and flowers, on the wall below the rooms."""
    p = []
    for i in range(n):
        x = x0 + (i + 0.5) * (x1 - x0) / n
        p += glazed(x, y, front - 0.1, 1.15, 2.3, i, PALE, 2, 4, PALE) + [B(1.75, 0.16, 0.3, x, y + 2.5, front - 0.02, PALE, r=0.03), B(1.7, 0.12, 0.62, x, y - 0.16, front + 0.12, STONE, r=0.02)]
        p += [B(1.6, 0.045, 0.045, x, y + 0.82, front + 0.38, iron, r=0), B(1.6, 0.03, 0.03, x, y + 0.08, front + 0.38, iron, r=0)] + [B(0.025, 0.76, 0.025, x - 0.77 + k * 0.22, y + 0.06, front + 0.38, iron, r=0) for k in range(8)]
        p += [S(0.17, 0.13, 0.13, x - 0.6 + k * 0.3, y + 0.8, front + 0.36, box[k % 3], n=5) for k in range(5)]
    return p


# ---------- The apartment on the avenue: tall white rooms with gilded lines, a piano, a painted dining room. Living room and bedroom both open to a balcony with the arch and the tower ----------
def champs():
    front, h, gap, gh = 2.9, 3.6, 0.75, 2.6
    at = layout([("kitchen", 5.0, 5.8), ("dining", 5.0, 5.8), ("living", 8.6, 5.8), ("balcony", 6.4, 5.8), ("bed", 5.8, 5.8), None, *hb.spots("champs", "bath", "closet")], front, "living")
    ways = [("left", gap, front, gh), ("right", gap, front, gh)]
    white, oak, tall = {"trim": "#fffaf0", "crown": 0.28}, ("oakbone", 1), ("slim", 6)
    pane = {"y": 1.92, "w": 1.15, "h": 2.95}
    living = bones(room("champs", 8.6, 5.8, h, surf(wall=("giltpanel", 0), floor=oak, window=tall, curtain=("sheer", 0), door=("smooth", 8)), [
        it("paris-fireplace", 0.35, -2.65, 0, 0, id="fire"), hung("paris-mirror", "back", 0.35, 2.2, 0), onto("fire", "paris-flowers", 0.5, col=0), onto("fire", "cook-candlesticks", -0.5, col=0), hung("paris-sconce", "back", -0.52, 1.95, 0), hung("paris-sconce", "back", 1.22, 1.95, 0),
        tint(it("paris-rug", 0.4, -0.4, 0, 1), a="#a9c0cb", b="#7f9cab", c="#e3b7ae", d="#f3eadb"), tint(it("paris-sofa", -1.4, -0.45, 1, 3), a="#b9ccd6"), it("chateau-armchair", 1.95, -0.95, 3, 1), it("chateau-armchair", 1.95, 0.2, 3, 1), it("paris-coffee", 0.35, -0.4, 1, 0, id="low"),
        it("chateau-chandelier", 0.35, -0.4, 0, 0), it("grand-piano", 3.4, -1.75, 3, 4), it("chateau-floor-lamp", -1.55, -2.45, 0, 0), it("paris-urn", -3.85, -0.9, 0, 0), hung("paris-gallery", "left", -0.6, 2.0, 1),
        onto("low", "paris-tray", -0.3), onto("low", "macarons", 0.3, col=0), hung("paris-art", "right", -0.35, 2.0, 1),
    ], [], window=(-1.75, 1.92, 1.15, 2.95), door=(-3.3, 1.05, 2.5), spawn=(-2.5, -0.9), kind="living", at=at["living"], gaps=ways, sees="avenue"), {**white, "windows": [{"side": "back", "x": 2.4, **pane}]})
    dining = bones(paint(room("champs-dining", 5.0, 5.8, h, surf(wall=("garden", 0), floor=oak, window=tall, curtain=("sheer", 0)), [
        tint(it("paris-rug", 0.0, -0.35, 0, 1), a="#a9c0cb", b="#7f9cab", c="#e3b7ae", d="#f3eadb"), it("paris-dining", 0.0, -0.4, 0, 0, id="table"), *[tint(s, a="#e9bdb6", b="#d6ab55") for s in seats("paris-chair", 1, (-0.42, -1.18, 0), (0.42, -1.18, 0), (-0.42, 0.4, 2), (0.42, 0.4, 2))], it("chateau-chandelier", 0.0, -0.4, 0, 1),
        onto("table", "cook-candlesticks", 0.55, col=0), onto("table", "cook-stand", 0.0, col=0), onto("table", "paris-flowers", -0.55, col=0),
        it("paris-commode", 1.45, -2.58, 0, 2, id="chest"), hung("coast-mirror", "back", 1.45, 2.15, 0), onto("chest", "paris-table-lamp", 0.4, col=0), onto("chest", "tea-set", -0.2, col=0), it("chateau-orange-tree", -1.95, -2.35, 0, 1),
    ], [], window=(-0.45, 1.92, 1.3, 2.95), kind="dining", at=at["dining"], gaps=ways, sees="avenue"), wall={"a": "#d5e3e6", "b": "#e9a9a8"}), white)
    kitchen = bones(paint(room("champs-kitchen", 5.0, 5.8, h, surf(wall=("boiserie", 0), floor=("marblecheck", 4), window=tall, curtain=("none", 0)), run(5.0, 5.8, -2.45, [
        ("kit-panel-fridge", 8), ("kit-drawers", 8, "tea"), ("kit-range", 8), ("kit-sink", 8), ("kit-drawers", 8, "last"), ("kit-drawers", 8, "end")]) + [
        hung("kit-hood", "back", -0.5, 2.35, 8), it("kit-island", 0.0, -0.45, 0, 8, id="isle"), *seats("cook-stool-cane", 0, (-0.45, 0.4, 2), (0.35, 0.4, 2)), it("cook-pendants", 0.0, -0.45, 0, 0), onto("isle", "cook-stand", -0.45, col=1), onto("isle", "cook-branches", 0.5, col=0),
        onto("tea", "cook-espresso", col=0), onto("last", "cook-boards", col=1), onto("end", "bread-basket", col=3), hung("cook-stilllife", "left", -0.9, 1.9, 0), it("sm-olive-tree", 2.05, -1.55, 0, 0),
    ], [], window=(1.05, 2.05, 1.6, 1.8), kind="kitchen", at=at["kitchen"], gaps=[("right", gap, front, gh)], sees="avenue"), floor={"a": "#fbf7ef", "b": "#e2b9b2"}), white)
    balcony = room("champs-balcony", 6.4, 5.8, 2.8, surf(floor=("marbletile", 0)), [
        it("champs-table", 0.55, -1.15, 0, 0, id="table"), *seats("champs-chair", 0, (-0.2, -1.15, 1), (1.3, -1.15, 3)), onto("table", "tea-set", 0.0, col=1), it("champs-geraniums", -0.75, -2.62, 0, 0), it("champs-geraniums", 1.75, -2.62, 0, 0), it("chateau-orange-tree", -2.75, -2.42, 0, 0), it("topiary", 2.85, -2.6, 0, 0),
        tint(it("paris-chaise", -2.25, -0.75, 1, 2), a="#f6efe2", b="#cfa24a"), it("lantern-trio", 2.7, -0.6, 0, 0), tint(it("paris-rug", 0.55, -0.85, 0, 1), a="#8fae95", b="#6f9377", c="#e3b7ae", d="#f3eadb"),
    ], [], at=at["balcony"], deck={"rails": ["back"], "style": "iron"}, gaps=ways, sees="avenue")
    bed = bones(room("champs-bed", 5.8, 5.8, h, surf(wall=("giltpanel", 2), floor=oak, window=tall, curtain=("sheer", 3)), [
        tint(it("paris-bed", 0.15, -1.78, 0, 2), a="#efc9c4", b="#cfa24a", c="#b9ccd6", d="#fffaf3"), it("paris-nightstand", -1.1, -2.6, 0, 2, id="l"), it("paris-nightstand", 1.4, -2.6, 0, 2, id="r"), onto("l", "paris-table-lamp", col=0), onto("r", "paris-flowers", col=0), hung("deco-mirror", "back", 0.15, 2.5, 4),
        tint(it("paris-rug", 0.15, 0.0, 0, 1), a="#e6bcb5", b="#cf9d97", c="#a9c0cb", d="#f6ecdf"), it("chateau-chandelier", 0.15, 0.05, 0, 1), tint(it("paris-chaise", -2.5, -0.5, 1, 2), a="#b9ccd6", b="#cfa24a"), tint(it("deco-vanity", 2.62, -0.65, 3, 4, id="dress"), b="#cfa24a"), it("paris-pouf", 1.9, -0.65, 0, 1), onto("dress", "spa-perfume", 0.35), hung("paris-art", "right", 0.75, 1.95, 1),
    ], [], window=(-2.05, 1.92, 1.1, 2.95), kind="bed", at=at["bed"], sees="avenue", inner=[(2.3, 0.9, 2.4, "champs-bath")], gaps=[("left", gap, front, gh)]), white)
    bath, closet = hb.champs(at, h, white)

    x0, x1 = span(at, "kitchen", "closet", 5.0, hb.CW["champs"], 0.4, 0.4)
    w, m = x1 - x0, (x0 + x1) / 2
    p = [B(w, 10, 0.5, m, -10.24, front - 0.35, CREAM, r=0), B(w + 0.3, 0.22, 0.9, m, -0.48, front - 0.22, PALE, r=0.03), B(w + 0.1, 0.12, 0.62, m, -0.74, front - 0.26, STONE, r=0)] + [B(0.16, 0.14, 0.4, x0 + (i + 0.5) * w / 50, -0.88, front - 0.2, PALE, r=0) for i in range(50)]
    p += facade(x0, x1, -3.75, front, round(w / 2.5))
    x2 = at["balcony"][0]
    p += [B(6.3, 0.34, 5.3, x2, -0.62, front - 2.9, STONE, r=0.02)] + [B(0.3, 0.75, 1.3, x2 + s, -1.35, front - 0.6, PALE, r=0.06) for s in (-2.2, 0, 2.2)]
    top = []
    zinc = "#8494a6"
    for a, b in ((at["kitchen"][0] - 2.9, at["living"][0] + 4.45), (at["bed"][0] - 3.05, x1)):
        n = round((b - a) / 3)
        top += [B(b - a + 0.2, 0.2, 1.1, (a + b) / 2, h + 0.14, -3.2, PALE, r=0.02), B(b - a, 1.0, 0.7, (a + b) / 2, h + 0.34, -3.6, zinc, r=0), B(b - a + 0.2, 0.1, 0.95, (a + b) / 2, h + 1.32, -3.6, "#a9b4c2", r=0.02)] + [B(0.05, 1.0, 0.05, a + (i + 0.5) * (b - a) / (n * 6), h + 0.34, -3.23, "#73849a", r=0) for i in range(n * 6)]
        for i in range(n):
            x = a + (i + 0.5) * (b - a) / n
            top += panes(x, h + 0.52, -3.12, 0.62, 0.8, PALE, "#ffe6b0" if i % 2 else "#bfe0f2") + [B(0.95, 0.13, 0.42, x, h + 1.42, -3.2, "#a9b4c2", r=0.05)]
    place("champs", "Grand apartment", "h-champs", (at["kitchen"][0] - 2.5, -front, at["closet"][0] + hb.CW["champs"] / 2, front), living, [prop(p), prop(top)],
          [door_tap(living), *window_taps(living, bed, kitchen, dining, bath, closet)], {"tall": 4.9, "wide": 4.3}, {"start": {"at": [-2.5, -0.9]}, "door": {"at": [-3.3, -2.0]}})


# ---------- The wing of the palace: a hall of mirrors to live in, a bed under a golden crown, a kitchen like a sweet shop, and a terrace with a fountain over the gardens ----------
def versailles():
    front, h, gap, gh = 2.9, 4.3, 0.75, 2.9
    at = layout([("bed", 6.6, 5.8), ("living", 10.6, 5.8), ("terrace", 8.0, 5.8), ("kitchen", 6.6, 5.8), None, *hb.spots("versailles", "bath", "closet")], front, "living")
    ways = [("left", gap, front, gh), ("right", gap, front, gh)]
    white, oak, arch = {"trim": "#fffaf0", "crown": 0.34}, ("palaceparquet", 1), ("grand", 0)
    tall = {"y": 2.12, "w": 1.5, "h": 3.2}
    living = bones(room("versailles", 10.6, 5.8, h, surf(wall=("giltpanel", 1), floor=oak, window=arch, curtain=("none", 0), door=("smooth", 8)), [
        hung("chateau-mirror", "back", -1.075, 1.62, 0), hung("chateau-mirror", "back", 1.775, 1.62, 0), hung("chateau-mirror", "back", 4.63, 1.62, 0), hung("chateau-mirror", "left", -1.05, 1.62, 0), hung("chateau-mirror", "right", -1.05, 1.62, 0),
        it("chateau-floor-lamp", -1.075, -2.55, 0, 0), it("chateau-floor-lamp", 1.775, -2.55, 0, 0), it("chateau-harpsichord", 4.5, -2.55, 0, 1), it("chateau-orange-tree", -4.75, -1.05, 0, 1), it("chateau-orange-tree", 4.85, -1.05, 0, 1),
        tint(it("paris-rug", 0.3, -0.4, 0, 1), a="#e9b9b2", b="#cf9d97", c="#a9c5cf", d="#f9f1e4"), it("chateau-sofa", -1.45, -0.4, 1, 1), it("chateau-armchair", 2.0, -0.95, 3, 3), it("chateau-armchair", 2.0, 0.2, 3, 3), it("paris-coffee", 0.3, -0.4, 1, 0, id="low"),
        it("chateau-chandelier", -2.9, -0.5, 0, 0), it("chateau-chandelier", 0.3, -0.4, 0, 0), it("chateau-chandelier", 3.5, -0.5, 0, 0), onto("low", "tea-set", -0.3, col=0), onto("low", "macarons", 0.3, col=0),
    ], [], window=(-2.5, 2.12, 1.5, 3.2), door=(-4.2, 1.1, 2.7), spawn=(-3.4, -0.9), kind="living", at=at["living"], gaps=ways, sees="parterre"), {**white, "windows": [{"side": "back", "x": 0.35, **tall}, {"side": "back", "x": 3.2, **tall}]})
    bed = bones(room("versailles-bed", 6.6, 5.8, h, surf(wall=("giltpanel", 2), floor=("palaceparquet", 1), window=arch, curtain=("sheer", 3)), [
        it("chateau-bed", 0.0, -1.78, 0, 0), it("paris-nightstand", -1.42, -2.6, 0, 2, id="l"), it("paris-nightstand", 1.42, -2.6, 0, 2, id="r"), onto("l", "paris-table-lamp", col=0), onto("r", "paris-flowers", col=0),
        tint(it("paris-rug", 0.0, 0.05, 0, 1), a="#e9b9b2", b="#cf9d97", c="#a9c5cf", d="#f9f1e4"), it("chateau-chandelier", 0.0, 0.2, 0, 1), it("chateau-armchair", -2.5, -0.85, 1, 0), it("chateau-floor-lamp", -2.95, 0.1, 0, 0),
        tint(it("paris-commode", 3.02, -0.95, 3, 2, id="chest"), b="#d6ab55"), hung("paris-mirror", "right", -0.95, 1.85, 0), onto("chest", "spa-perfume", 0.35), onto("chest", "paris-flowers", -0.3, col=1), hung("paris-gallery", "left", 0.6, 2.0, 1),
    ], [], window=(-2.35, 2.12, 1.25, 3.2), kind="bed", at=at["bed"], gaps=[("right", gap, front, gh)], sees="parterre", inner=[(2.55, 0.95, 2.6, "versailles-bath")]), white)
    kitchen = bones(paint(room("versailles-kitchen", 6.6, 5.8, h, surf(wall=("boiserie", 0), floor=("marblecheck", 4), window=arch, curtain=("none", 0)), run(6.6, 5.8, -3.25, [
        ("kit-panel-fridge", 10), ("kit-drawers", 10, "tea"), ("kit-range", 10), ("kit-drawers", 10, "last"), ("kit-sink", 10), ("kit-drawers", 10, "end"), ("kit-drawers", 10), ("kit-panel-fridge", 10)]) + [
        hung("kit-hood", "back", -1.3, 2.35, 10), it("paris-dining", 0.0, -0.35, 0, 0, id="table"), *seats("chateau-armchair", 3, (-1.35, -0.35, 1), (1.35, -0.35, 3)), *[tint(q, a="#f0dda8", b="#d6ab55") for q in seats("paris-chair", 1, (-0.42, 0.45, 2), (0.42, 0.45, 2))], it("chateau-chandelier", 0.0, -0.35, 0, 0),
        onto("table", "cook-stand", 0.0, col=0), onto("table", "cook-candlesticks", 0.55, col=0), onto("table", "fruit-bowl", -0.55, col=4), onto("tea", "cook-espresso", col=0), onto("last", "cook-boards", col=1), onto("end", "bread-basket", col=3), it("chateau-orange-tree", 2.75, -1.35, 0, 2),
    ], [], window=(0.95, 2.35, 1.5, 2.6), kind="kitchen", at=at["kitchen"], gaps=[("left", gap, front, gh)], sees="parterre"), floor={"a": "#fbf7ef", "b": "#f0d9a0"}), white)
    terrace = room("versailles-terrace", 8.0, 5.8, 3.2, surf(floor=("marbletile", 0)), [
        it("chateau-fountain", 0.0, -1.85, 0, 0), it("chateau-orange-tree", -1.55, -2.45, 0, 0), it("chateau-orange-tree", 1.55, -2.45, 0, 0), it("champs-geraniums", -2.65, -2.65, 0, 1), it("champs-geraniums", 2.65, -2.65, 0, 1), it("topiary", -3.65, -2.6, 0, 0), it("topiary", 3.65, -2.6, 0, 0),
        it("champs-table", 2.35, -0.85, 0, 4, id="table"), *seats("champs-chair", 4, (1.55, -0.85, 1), (3.15, -0.85, 3)), onto("table", "macarons", 0.0, col=0), tint(it("paris-chaise", -2.9, -0.85, 1, 2), a="#eec9c6", b="#cfa24a"), it("lantern-trio", -1.75, -1.0, 0, 0),
    ], [], at=at["terrace"], deck={"rails": ["back"], "style": "stone"}, gaps=ways, sees="parterre")
    bath, closet = hb.versailles(at, h, white)

    x0, x1 = span(at, "bed", "closet", 6.6, hb.CW["versailles"], 0.4, 0.4)
    w, m = x1 - x0, (x0 + x1) / 2
    # The front below: warm stone, arches, gilded lines, and the first lawn.
    p = [B(w, 7, 0.5, m, -7.24, front - 0.35, "#f3e6cb", r=0), B(w + 0.3, 0.24, 0.9, m, -0.5, front - 0.22, PALE, r=0.03), B(w + 0.1, 0.07, 0.7, m, -0.62, front - 0.2, GOLD, r=0), B(w + 24, 0.4, 9, m, -5.9, front + 4.2, "#a5cf8d", r=0)]
    n = round(w / 2.6)
    for i in range(n):
        x = x0 + (i + 0.5) * w / n
        p += [{"s": "arch", "d": [1.75, 3.3, 0.14], "p": [x, -4.7, front - 0.08], "c": PALE, "n": 5, "r": 0}, {"s": "arch", "d": [1.4, 3.1, 0.14], "p": [x, -4.7, front - 0.05], "c": "#bfe0f2", "n": 5, "r": 0, "g": "pane"}, B(0.05, 3.0, 0.05, x, -4.7, front + 0.04, PALE, r=0)] + [B(1.4, 0.05, 0.05, x, -4.0 + k * 0.7, front + 0.04, PALE, r=0) for k in range(3)] + [B(0.24, 3.9, 0.16, x + w / n / 2, -4.8, front - 0.06, "#fbf1da", r=0.02), B(0.36, 0.16, 0.24, x + w / n / 2, -0.95, front - 0.04, PALE, r=0.02), S(0.1, 0.13, 0.08, x, -1.32, front + 0.02, GOLD, n=8)]
    p += leafy(x0, x1, front + 0.5, -5.3, ["#5f9756", "#79ad68", "#8fbf78"], round(w / 1.0), 0.5, ("#f28aa0", "#fbf6ee"))
    top = []
    for a, b in ((x0 - 0.1, at["living"][0] + 5.45), (at["kitchen"][0] - 3.45, x1)):
        k = round((b - a) / 1.3)
        top += [B(b - a, 0.24, 1.0, (a + b) / 2, h + 0.14, -3.15, PALE, r=0.02), B(b - a, 0.07, 1.05, (a + b) / 2, h + 0.36, -3.15, GOLD, r=0), B(b - a, 0.12, 0.3, (a + b) / 2, h + 1.0, -2.95, PALE, r=0.02)] + [B(0.11, 0.6, 0.11, a + (i + 0.5) * (b - a) / (k * 3), h + 0.42, -2.95, PALE, r=0) for i in range(k * 3)]
        top += [B(0.34, 0.9, 0.34, a + i * (b - a) / 4 + (0.2 if i == 0 else -0.2 if i == 4 else 0), h + 0.42, -2.95, PALE, r=0.02) for i in range(5)] + [S(0.2, 0.2, 0.2, a + i * (b - a) / 4 + (0.2 if i == 0 else -0.2 if i == 4 else 0), h + 1.32, -2.95, GOLD, n=10) for i in range(5)]
    place("versailles", "Palace wing", "h-versailles", (at["bed"][0] - 3.3, -front, at["closet"][0] + hb.CW["versailles"] / 2, front), living, [prop(p), prop(top)],
          [door_tap(living), *window_taps(living, bed, kitchen, bath, closet)], {"tall": 5.6, "wide": 4.6}, {"start": {"at": [-3.4, -0.9]}, "door": {"at": [-4.2, -2.0]}})


def main():
    champs()
    versailles()


if __name__ == "__main__":
    main()
