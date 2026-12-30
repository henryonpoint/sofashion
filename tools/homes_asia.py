"""The two homes of Lantern Bay: an apartment high over the harbor, and a wooden house round a courtyard in the garden valley.
Run: python3 tools/homes_asia.py (or tools/homes.py, which runs everything). New furniture is in as_items.py, walls and floors in as_surfaces.py, the far views in src/world/asia/homes/far.ts, the baths in homes_baths.py."""
from homes import *
from homes_dream import bones, seats
from homes_more import span, leafy


def sky():
    front, h, gap, gh = 2.9, 3.2, 0.75, 2.45
    at = layout([("kitchen", 5.6, 5.8), ("living", 8.4, 5.8), ("garden", 6.8, 5.8), ("bed", 6.2, 5.8), None, *hb.spots("as-sky", "bath", "closet")], front, "living")
    ways, glass = [("left", gap, front, gh), ("right", gap, front, gh)], ("skyglass", 0)
    gold = {"trim": "#f3e9d8", "casing": "#a9805a", "crown": 0.12, "edge": "#efe4d2", "leaf": ["smooth", "#a9764f", "#d9b45e"]}
    living = bones(room("as-sky", 8.4, 5.8, h, surf(wall=("slatwall", 2), floor=("travertile", 1), window=glass, curtain=("none", 0), door=("moondoor", 1)), [
        it("ae-crescent-sofa", 0.3, -2.02, 0, 0), it("ae-pebble-table", 0.3, -0.62, 0, 0, id="low"), it("ae-cloud-rug", 0.3, -0.7, 0, 0), it("ae-rattan-bowl-chair", -1.7, -0.72, 1, 0), it("ae-halo-lamp", -2.2, -2.5, 0, 0), it("ae-moon-shelf", 3.98, -0.6, 3, 0, id="shelf"),
        onto("low", "ae-tea-tray", 0.0), onto("low", "ae-ikebana", 0.0, n=1, col=0), onto("shelf", "ae-celadon-vases", 0.0, n=0), onto("shelf", "ae-bonsai", 0.0, n=1, col=2), onto("shelf", "ae-moon-jar", 0.0, n=2, col=0),
        it("ae-scroll-console", -4.0, -0.75, 1, 2, id="side"), onto("side", "ae-celadon-lamp", -0.4, col=1), onto("side", "ae-orchid", 0.3, col=1), hung("ae-ink-scroll", "left", -0.75, 1.85, 2), it("ae-paper-moons", 1.35, -1.0, 0, 0), it("ae-garden-stool", 1.9, -0.45, 0, 0), it("ae-floor-cushion", 0.3, 0.35, 2, 1), it("ae-fan-palm", 3.08, -2.6, 0, 0),
    ], [], window=(0.85, 1.58, 6.3, 3.0), door=(-3.35, 1.1, 2.4), spawn=(-2.2, -0.9), kind="living", at=at["living"], gaps=ways, sees="harbor"), gold)
    kitchen = bones(room("as-sky-kitchen", 5.6, 5.8, h, surf(wall=("wavetile", 1), floor=("nonyatile", 0), window=glass, curtain=("none", 0)), run(5.6, 5.8, -2.72, [
        ("kit-panel-fridge", 3), ("kit-drawers", 3, "tea"), ("kit-range", 3), ("kit-drawers", 3, "mid"), ("kit-sink", 3), ("kit-dishwasher", 3, "last"), ("kit-drawers", 3, "end")]) + [
        hung("kit-hood", "back", -0.77, 2.2, 3), it("ae-turning-table", 0.1, -0.35, 0, 0, id="table"), *seats("ae-round-back-chair", 2, (-1.0, -0.35, 1), (1.2, -0.35, 3), (0.1, -1.43, 0), (0.1, 0.73, 2)), it("ae-basket-pendant", 0.1, -0.35, 0, 0),
        onto("table", "ae-tea-tray", 0.0), onto("table", "ae-dumplings", 0.0, n=1), onto("tea", "cook-espresso", col=0), onto("mid", "cook-oil", col=0), onto("last", "cook-herbs", col=0), onto("end", "ae-bingsu", col=0), hung("ae-neon-cafe", "left", -0.6, 1.95, 0), it("ae-cafe-table", -2.35, -0.9, 0, 0, id="corner"), onto("corner", "ae-orchid", col=2),
    ], [], window=(1.25, 2.05, 2.5, 1.65), kind="kitchen", at=at["kitchen"], gaps=[("right", gap, front, gh)], sees="harbor"), gold)
    garden = room("as-sky-garden", 6.8, 5.8, 2.9, surf(floor=("hinoki", 1)), [
        it("ae-bamboo", -2.7, -2.62, 0, 0), it("ae-bamboo", 2.7, -2.62, 0, 0), it("ae-courtyard-deck", -0.25, -1.95, 0, 0, id="deck"), onto("deck", "ae-tea-tray"), it("ae-round-low-table", -0.25, -0.65, 0, 0, id="low"), onto("low", "ae-bingsu", 0.1), it("ae-dry-garden", 2.2, -1.35, 0, 0),
        it("ae-maple", -2.65, -1.55, 0, 0), it("ae-lily-bowl", 1.7, -0.1, 0, 2), it("lantern-trio", -2.75, -0.5, 0, 0),
    ], [], at=at["garden"], deck={"rails": ["back"], "style": "glass"}, gaps=ways, sees="harbor")
    bed = bones(room("as-sky-bed", 6.2, 5.8, h, surf(wall=("cloudsilk", 0), floor=("hinoki", 1), window=glass, curtain=("sheer", 0)), [
        it("ae-moonrise-bed", 0.1, -1.72, 0, 3), it("ae-bedside", -1.4, -2.62, 0, 2, id="l"), it("ae-bedside", 1.6, -2.62, 0, 2, id="r"), onto("l", "ae-celadon-lamp", col=1), onto("r", "ae-orchid", col=1), it("ae-cloud-rug", 0.1, 0.05, 0, 2),
        it("ae-scroll-console", -2.9, -0.9, 1, 2, id="chest"), hung("ae-moon-mirror", "left", -0.9, 1.75, 0), onto("chest", "ae-celadon-vases", -0.35), onto("chest", "spa-perfume", 0.35), it("ae-garden-stool", -2.35, -0.9, 0, 1), it("ae-lacquer-cabinet", 2.82, -0.75, 3, 2, id="cab"), onto("cab", "ae-moon-jar", 0.2, col=0),
        it("ae-halo-lamp", -2.45, -2.4, 0, 0),
    ], [], window=(0.1, 1.58, 3.7, 3.0), kind="bed", at=at["bed"], gaps=[("left", gap, front, gh)], sees="harbor", inner=[(2.58, 0.85, 2.2, "as-sky-bath")]), gold)
    bath, closet = hb.as_sky(at, h, gold)

    # Below: the tower goes on, glass between warm bronze fins, with a planted ledge on every second floor.
    x0, x1 = span(at, "kitchen", "closet", 5.6, hb.CW["as-sky"], 0.4, 0.4)
    w, m = x1 - x0, (x0 + x1) / 2
    f = front - 0.35
    p = [B(w, 9.4, 0.5, m, -9.7, f, "#d9c9b2", r=0), B(w + 0.3, 0.3, 0.9, m, -0.5, front - 0.22, "#efe4d2", r=0.05), B(w + 0.2, 0.05, 0.7, m, -0.56, front - 0.18, "#b98a4a", r=0)]
    n = round(w / 1.55)
    for i in range(n):
        x = x0 + (i + 0.5) * w / n
        for j in range(3):
            p += glazed(x, -2.95 - j * 2.75, f + 0.22, w / n - 0.26, 2.1, i * 3 + j * 4, "#8a6a4c", 2, 1)
        p.append(B(0.1, 9.2, 0.34, x0 + i * w / n, -9.6, f + 0.28, "#a9805a", r=0))
    for j in range(3):
        p.append(B(w + 0.1, 0.24, 0.72, m, -3.35 - j * 2.75, f + 0.3, "#efe4d2", r=0.03))
    p += leafy(x0 + 0.3, x1 - 0.3, front + 0.12, -3.2, ["#5b8f52", "#79a85f", "#94bb6e"], round(w / 0.62), 0.3, ("#f2a9c4", "#fdf6e6"))
    # Above: a flat roof with a warm edge, and a garden on it. The sky garden stays open.
    top = []
    for a, b in ((x0, at["living"][0] + 4.4), (at["bed"][0] - 3.3, x1)):
        top += [B(b - a, 0.3, 1.1, (a + b) / 2, h + 0.12, -3.2, "#efe4d2", r=0.04), B(b - a + 0.06, 0.06, 1.14, (a + b) / 2, h + 0.2, -3.2, "#b98a4a", r=0)] + leafy(a + 0.3, b - 0.3, -3.2, h + 0.5, ["#5b8f52", "#79a85f", "#94bb6e"], round((b - a) / 0.6), 0.32, ("#f2a9c4", "#fdf6e6"))
    top += hb.cap(at, "as-sky", h, front, "#efe4d2")
    # The sky garden: a slim wooden frame with slats, and paper lanterns in a row.
    tx, tz = at["garden"]
    H = 2.62
    per = [B(0.1, H, 0.1, tx + s * 3.25, 0, tz + z, "#8a5f41", r=0.01) for s in (-1, 1) for z in (-2.6, -0.2)] + [B(6.6, 0.12, 0.1, tx, H, tz + z, "#8a5f41", r=0.01) for z in (-2.6, -0.2)] + [B(0.05, 0.1, 2.7, tx - 3.2 + i * 0.32, H + 0.12, tz - 1.4, "#a9764f", r=0) for i in range(21)]
    lamps = [q for i in range(6) for q in ([C(0.006, 0.2 + 0.1 * (i % 2), tx - 2.6 + i * 1.04, H - 0.2 - 0.1 * (i % 2), tz - 0.2, "#4a3b33", n=4), S(0.13, 0.15, 0.13, tx - 2.6 + i * 1.04, H - 0.36 - 0.1 * (i % 2), tz - 0.2, ["#ffdf9e", "#ffb7a0", "#ffe9c4"][i % 3], n=12, g="glow")])]
    place("as-sky", "Harbor apartment", "h-as-sky", (at["kitchen"][0] - 2.8, -front, at["closet"][0] + hb.CW["as-sky"] / 2, front), living, [prop(p), prop(top), prop(per), prop(lamps)],
          [door_tap(living), *window_taps(living, kitchen, bed, bath, closet)], {"tall": 4.7, "wide": 4.3}, {"start": {"at": [-2.2, -0.9]}, "door": {"at": [-3.35, -2.0]}})


# Stones in the gravel of the yard: x, z, how much floor they take, and how far the raked rings go.
ISLANDS = ((-1.25, 0.15, 1.05, 0.7, 5), (1.15, 2.2, 0.72, 0.5, 2))


def raked(cx, cz):
    """Two groups of stones with moss at their feet, and rings raked round them."""
    out = []
    for x, z, a, b, n in ISLANDS:
        x, z = x + cx, z + cz
        for i in range(n):
            out += [{"s": "torus", "d": [1, 0.02 / (a / 2 + 0.13 + i * 0.15)], "n": 40, "p": [x, 0.002, z], "e": [90, 0, 0], "sc": [a / 2 + 0.13 + i * 0.15, b / 2 + 0.13 + i * 0.15, 0.4], "c": ["#c9bfa9", "#f6f1e4"][i % 2]}]
        out += [S(a * 0.52, 0.035, b * 0.52, x, 0.012, z, "#7fa858", n=14)]
        for u, v, r, t, c in ((-0.18, -0.1, 0.24, 0.3, "#8f9694"), (0.24, 0.02, 0.17, 0.17, "#a9aba3"), (-0.02, 0.2, 0.12, 0.09, "#b7b3a6"))[: 3 if n > 3 else 2]:
            out.append(S(r * a, t * a, r * a * 0.8, x + u * a, t * a * 0.75, z + v * a, c, n=8))
    return out


def bar(r, long, x, y, z, c, e, n=8):
    """A round bar that lies or leans: x, y and z are its middle."""
    return C(r, long, x, y - long / 2, z, c, n=n, e=e)


TILE = ["#5f6b74", "#6f7c86", "#7d8992"]


def roof(a, b, z, y, deep=1.5, left=True, right=True):
    """A deep roof of grey tiles along the back wall whose corners lift a little."""
    p = [B(b - a + 0.5, 0.12, deep * 0.72, (a + b) / 2, y, z, "#8a5f41", r=0.02), B(b - a + 0.6, 0.12, deep, (a + b) / 2, y + 0.1, z, TILE[0], r=0.03), B(b - a + 0.1, 0.34, deep * 0.42, (a + b) / 2, y + 0.18, z - 0.12, TILE[0], r=0.03), bar(0.12, b - a + 0.3, (a + b) / 2, y + 0.58, z - 0.12, TILE[1], [0, 0, 90], 10)]
    n = round((b - a + 0.5) / 0.3)
    p += [bar(0.065, deep * 0.66, a - 0.22 + (i + 0.5) * (b - a + 0.44) / n, y + 0.36, z + deep * 0.24, TILE[i % 3], [68, 0, 0], 7) for i in range(n)]
    for s, on in ((-1, left), (1, right)):
        if on:
            x = a if s < 0 else b
            p += [B(0.42, 0.1, deep, x + s * 0.36, y + 0.13, z, TILE[1], r=0.03, e=[0, 0, s * 16]), S(0.14, 0.16, 0.14, x + s * 0.12, y + 0.62, z - 0.12, TILE[2], n=9)]
    return p


def house():
    front, h, gap, gh = 2.9, 2.95, 0.75, 2.3
    at = layout([("kitchen", 5.4, 5.8), ("living", 7.6, 5.8), ("court", 6.4, 5.8), ("tea", 5.6, 5.8), ("garden", 9.0, 5.8), ("bed", 5.8, 5.8), None, *hb.spots("as-house", "bath", "closet")], front, "living")
    ways = [("left", gap, front, gh), ("right", gap, front, gh)]
    wood = {"trim": "#8a5f41", "casing": "#8a5f41", "edge": "#a37a57", "leaf": ["paperdoor", "#8a5f41", "#f8f1e0"], "f": "woodx", "beams": {"n": 5, "size": 0.14, "out": 0.4, "c": "#7a5236"}}
    living = bones(room("as-house", 7.6, 5.8, h, surf(wall=("limewash", 0), floor=("hinoki", 1), window=("shoji", 1), curtain=("none", 0), door=("paperdoor", 1)), [
        it("ae-sunken-table", 0.3, -1.3, 0, 0, id="table"), onto("table", "ae-tea-tray", -0.2), onto("table", "ae-dumplings", 0.28), it("ae-basket-pendant", 0.3, -1.3, 0, 0), it("ae-slat-sofa", 3.33, -0.8, 3, 0), hung("ae-ink-scroll", "right", -0.8, 1.85, 0),
        it("ae-step-chest", -3.54, -0.95, 1, 0, id="chest"), onto("chest", "ae-celadon-vases", 0.0, n=0), onto("chest", "ae-bonsai", 0.0, n=1), onto("chest", "ae-moon-jar", 0.0, n=2), it("ae-andon-lamp", -1.4, -2.55, 0, 0), it("ae-bamboo", 2.95, -2.65, 0, 2), it("ae-tray-table", 2.55, 0.55, 0, 2, id="tray"), onto("tray", "ae-ikebana", col=0),
    ], [], window=(0.5, 1.5, 3.5, 2.2), door=(-2.75, 1.1, 2.3), spawn=(-1.8, -0.9), kind="living", at=at["living"], gaps=ways, sees="valley"), wood)
    kitchen = bones(room("as-house-kitchen", 5.4, 5.8, h, surf(wall=("cedar", 1), floor=("slate", 3), window=("shoji", 1), curtain=("none", 0)), run(5.4, 5.8, -2.62, [
        ("kit-panel-fridge", 1), ("kit-drawers", 1, "tea"), ("kit-range", 1), ("kit-drawers", 1, "mid"), ("kit-sink", 1), ("kit-drawers", 1, "last"), ("kit-drawers", 1, "end")]) + [
        hung("kit-hood", "back", -0.67, 2.05, 1), it("kit-island", 0.1, -0.4, 0, 1, id="isle"), *seats("ae-counter-stool", 3, (-0.45, 0.42, 2), (0.1, 0.42, 2), (0.65, 0.42, 2)), it("ae-basket-pendant", 0.1, -0.4, 0, 0), onto("isle", "ae-tea-tray", -0.4), onto("isle", "cook-lemons", 0.45),
        onto("tea", "cook-kettle", col=0), onto("mid", "cook-oil", col=0), onto("last", "ae-dumplings", col=0), onto("end", "cook-herbs", col=0), hung("ae-tea-curtain", "left", -0.6, 1.95, 0), it("ae-herb-chest", -2.49, -0.6, 1, 1, id="herbs"), onto("herbs", "ae-celadon-vases", -0.25), onto("herbs", "ae-moss-bowl", 0.3),
    ], [], window=(1.3, 1.95, 2.2, 1.5), kind="kitchen", at=at["kitchen"], gaps=[("right", gap, front, gh)], sees="valley"), wood)
    court = room("as-house-court", 6.4, 5.8, 2.75, surf(floor=("raked", 0)), [
        it("ae-courtyard-deck", -0.4, -1.75, 0, 0, id="deck"), onto("deck", "ae-tea-tray"), it("ae-maple", 1.3, -2.3, 0, 0), it("ae-water-basin", 1.55, -1.2, 0, 0), it("ae-stone-lantern", -1.95, -2.25, 0, 0), it("ae-moss-bowl", -1.75, -1.25, 0, 0),
        it("ae-bamboo", 2.55, -2.62, 0, 2), it("ae-bamboo", -2.55, -0.3, 1, 2), it("ae-lily-bowl", 2.6, -1.3, 0, 2),
    ], [], at=at["court"], deck={"rails": ["back"], "style": "tiled"}, gaps=ways, sees="valley", wet=[(x, z, a, b) for x, z, a, b, r in ISLANDS])
    tea = bones(room("as-house-tea", 5.6, 5.8, h, surf(wall=("ricepaper", 0), floor=("tatamimat", 0), window=("round", 2), curtain=("none", 0)), [
        it("ae-alcove", -1.85, -2.66, 0, 0), it("ae-round-low-table", 0.2, -1.1, 0, 1, id="low"), *seats("ae-floor-cushion", 0, (-0.7, -1.1, 1), (1.1, -1.1, 3), (0.2, -1.95, 0), (0.2, -0.25, 2)), onto("low", "ae-tea-tray"), it("ae-andon-lamp", 2.35, -2.5, 0, 0),
        it("ae-folding-screen", 2.7, -0.9, 3, 1), it("ae-triangle-cushion", -2.3, -0.55, 0, 1), it("ae-ikebana", 1.65, -2.55, 0, 0),
    ], [], window=(0.2, 1.6, 1.85, 1.85), kind="dining", at=at["tea"], gaps=ways, sees="valley"), wood)
    pw, pd, px, pz = 3.0, 1.6, 1.35, -1.35
    garden = room("as-house-garden", 9.0, 5.8, 2.75, surf(floor=("mossstones", 0)), [
        it("ae-courtyard-deck", -2.7, -1.85, 0, 1, id="deck"), onto("deck", "ae-tea-tray"), it("ae-floor-cushion", -4.1, -1.75, 1, 1), it("ae-tray-table", -2.7, -0.7, 0, 2), it("ae-stone-lantern", 3.65, -2.2, 0, 0), it("ae-maple", -0.75, -2.45, 0, 0), it("ae-bamboo", 1.3, -2.64, 0, 2), it("ae-bamboo", 2.65, -2.64, 0, 0), it("ae-water-basin", 3.75, -0.7, 0, 0), it("ae-andon-lamp", -4.1, -2.55, 0, 0),
    ], [], at=at["garden"], deck={"rails": ["back"], "style": "bamboo"}, gaps=ways, sees="valley", wet=[(px, pz, pw, pd)])
    bed = bones(room("as-house-bed", 5.8, 5.8, h, surf(wall=("inkhills", 0), floor=("tatamimat", 0), window=("shoji", 1), curtain=("none", 0)), [
        it("ae-futon-bed", 0.0, -1.78, 0, 0), it("ae-bedside", -1.35, -2.62, 0, 2, id="l"), it("ae-bedside", 1.35, -2.62, 0, 2, id="r"), onto("l", "ae-celadon-lamp"), onto("r", "ae-ikebana", col=0), it("ae-herb-chest", 2.69, -0.7, 3, 1, id="chest"), hung("ae-moon-mirror", "right", -0.7, 1.7, 1), onto("chest", "spa-perfume", -0.3), onto("chest", "ae-moon-jar", 0.3),
        it("ae-lattice-screen", -2.24, -2.6, 0, 2), it("ae-triangle-cushion", -2.1, -0.75, 0, 1), it("ae-andon-lamp", 2.55, 0.35, 0, 0),
    ], [], window=(0.0, 1.85, 2.9, 1.6), kind="bed", at=at["bed"], gaps=[("left", gap, front, gh)], sees="valley", inner=[(2.38, 0.85, 2.1, "as-house-bath")]), wood)
    bath, closet = hb.as_house(at, h, wood)

    # Below: the house stands on short posts over old stones, moss and ferns, and the slope goes down in tea rows.
    x0, x1 = span(at, "kitchen", "closet", 5.4, hb.CW["as-house"], 0.4, 0.4)
    w, m = x1 - x0, (x0 + x1) / 2
    p = [B(w + 0.2, 0.2, 0.7, m, -0.45, front - 0.25, "#8a5f41", r=0.03), B(w, 0.9, 0.3, m, -1.3, front - 0.55, "#5a4a3f", r=0), B(w + 26, 0.6, 3.2, m, -1.85, front + 0.6, "#86a860", r=0.1)]
    n = round(w / 1.6)
    for i in range(n + 1):
        x = x0 + 0.1 + i * (w - 0.2) / n
        p += [B(0.16, 0.95, 0.16, x, -1.3, front - 0.12, "#7a5236", r=0.01), S(0.27, 0.13, 0.25, x, -1.26, front - 0.08, "#a9aba3", n=9)]
        if i % 2:
            p += [S(0.36, 0.2, 0.3, x + 0.6, -1.2, front + 0.35, ["#a3a79f", "#b7b3a6"][i // 2 % 2], n=9), S(0.24, 0.12, 0.2, x + 1.0, -1.22, front + 0.5, "#8f9694", n=8)]
    p += leafy(x0 - 1, x1 + 1, front + 0.7, -1.2, ["#5b8f52", "#79a85f", "#94bb6e", "#6f9a50"], round(w / 0.8), 0.32, ("#f7f3ea",))
    for j in range(5):
        p += [B(w + 26, 0.75, 1.1, m, -2.7 - j * 0.85, front + 1.8 + j * 0.8, ["#8fb566", "#7fa858"][j % 2], r=0.12), bar(0.26, w + 26, m, -1.98 - j * 0.85, front + 2.0 + j * 0.8, ["#5f8f4f", "#6a9a55"][j % 2], [0, 0, 90])]
    # Above: deep tiled roofs over the rooms; the courtyard and the garden stay open. The porch has a roof of its own on slim posts.
    y = h + 0.1
    top = roof(x0 + 0.2, at["living"][0] + 3.95, -3.1, y) + roof(at["tea"][0] - 2.95, at["tea"][0] + 2.95, -3.1, y) + roof(at["bed"][0] - 3.05, x1 - 0.1, -3.1, y) + hb.cap(at, "as-house", h, front, "#fbf5e8")
    gx, gz = at["garden"]
    e0, e1 = gx - 4.45, gx - 1.25
    porch = [B(0.12, 2.42, 0.12, x, 0, gz - 0.75, "#8a5f41", r=0.01) for x in (e0 + 0.1, e1 - 0.1)] + [B(e1 - e0, 0.13, 0.1, (e0 + e1) / 2, 2.36, gz - 0.75, "#8a5f41", r=0.01), B(e1 - e0 + 0.5, 0.07, 2.35, (e0 + e1) / 2 + 0.1, 2.72, gz - 1.85, "#a9764f", r=0.01, e=[9, 0, 0]), B(e1 - e0 + 0.5, 0.08, 2.4, (e0 + e1) / 2 + 0.1, 2.79, gz - 1.85, TILE[0], r=0.02, e=[9, 0, 0])]
    porch += [bar(0.055, 2.42, e0 - 0.1 + i * 0.27, 2.89, gz - 1.85, TILE[i % 3], [99, 0, 0], 6) for i in range(14)] + [B(e1 - e0, 0.014, 0.27, (e0 + e1) / 2, 0.004, gz - 2.75 + i * 0.285, ["#b98457", "#c4905f", "#ad7a4e"][i % 3], r=0) for i in range(9)] + [B(e1 - e0, 0.02, 0.08, (e0 + e1) / 2, 0.004, gz - 0.33, "#7a5236", r=0)]
    lamps = [q for x in (e0 + 0.75, e1 - 0.75) for q in (C(0.006, 0.3, x, 2.1, gz - 0.75, "#4a3b33", n=4), C(0.13, 0.26, x, 1.86, gz - 0.75, "#ffe2ab", n=14, g="glow"), C(0.09, 0.03, x, 2.12, gz - 0.75, "#4a3b33", n=12), C(0.09, 0.03, x, 1.83, gz - 0.75, "#4a3b33", n=12))]
    # The pond: round stones about still green water, lily pads, and a flat stone bridge.
    pond = [{"s": "cyl", "d": [1, 0.012], "p": [0, 0, 0], "c": c, "n": 36, "sc": [a, 1, b]} for c, a, b in ()]
    pond += [B(pw - 0.3, 0.01, pd - 0.3, 0, 0, 0, "#4f9a94", r=0.004), B(pw - 0.9, 0.013, pd - 0.75, 0.1, 0, -0.05, "#3d857f", r=0.005)]
    k = 26
    for i in range(k):
        t = i / k * 2 * math.pi
        cx, cz = math.copysign(abs(math.cos(t)) ** 0.55, math.cos(t)) * (pw / 2 - 0.12), math.copysign(abs(math.sin(t)) ** 0.55, math.sin(t)) * (pd / 2 - 0.1)
        s = 0.17 + 0.07 * (i * 7 % 4) / 3
        pond.append(S(s * 1.2, s * 0.62, s, cx, s * 0.3, cz, ["#a3a79f", "#b7b3a6", "#8f9694", "#c4beae"][i * 5 % 4], n=9))
        if i % 4 == 0:
            pond.append(S(s * 1.1, s * 0.7, s * 0.9, cx * 1.02, 0.1, cz * 1.1, ["#7fa858", "#6f9a50"][i // 4 % 2], n=8))
    pond += [C(0.13, 0.012, x, 0.014, z, c, n=12) for x, z, c in ((-0.95, -0.4, "#6fa35a"), (-0.7, -0.22, "#86b86a"), (0.95, 0.35, "#6fa35a"), (0.75, -0.45, "#86b86a"))] + [S(0.055, 0.06, 0.055, -0.93, 0.06, -0.4, "#f7c9d9", n=8), S(0.055, 0.06, 0.055, 0.93, 0.06, 0.34, "#fdf3f6", n=8)]
    ox, oz = gx + px, gz + pz
    place("as-house", "Garden house", "h-as-house", (at["kitchen"][0] - 2.7, -front, at["closet"][0] + hb.CW["as-house"] / 2, front), living, [prop(p), prop(top), prop(porch), prop(raked(*at["court"])), prop(lamps), {"parts": rnd(pond), "at": [ox, oz], "block": False, "shadow": False, "id": "pond"}],
          [door_tap(living), *window_taps(living, kitchen, tea, bed, bath, closet), {"id": "pond", "label": "Koi", "icon": "ae-koi", "at": [ox, 0, oz], "box": [pw, 0.3, pd], "stand": [ox - 0.2, oz + pd / 2 + 0.55], "act": "koi"}],
          {"tall": 4.7, "wide": 4.3}, {"start": {"at": [-1.8, -0.9]}, "door": {"at": [-2.75, -2.0]}})


def main():
    sky()
    house()


if __name__ == "__main__":
    main()
