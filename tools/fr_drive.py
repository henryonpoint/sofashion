"""The French map to drive on: roads and stops (src/data/roads/france.json) and the empty place they lie in (src/data/places/fr-drive.json). Run it alone: python3 tools/fr_drive.py [map.png]
North is -z, a unit is a metre. From the west: lavender, a stone village, a mill, sunflowers and vines, the palace of Versailles, then the iron tower, the river, the great avenue with its arch, the gardens, the Louvre and the hill of Montmartre. The scenery is in src/world/france/drive*.ts and knows the places by the same numbers."""
import json, math, os, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
ARC, RING = (95, -175), 24  # the great arch, and the road around it
HILL = (330, -205)  # the church on top of its hill
def turn(c, r0, r1, a0, a1, n): return [(c[0] + math.cos(math.radians(a0 + (a1 - a0) * i / n)) * (r0 + (r1 - r0) * i / n), c[1] + math.sin(math.radians(a0 + (a1 - a0) * i / n)) * (r0 + (r1 - r0) * i / n)) for i in range(n + 1)]
def on_ring(a): return turn(ARC, RING, RING, a, a, 1)[0]
IN, OUT = 56.9, -26.0  # where the avenue meets the ring, and where the boulevard leaves it

ROADS = [
    dict(id="country", w=3.6, kind="lane", pts=[(-372, 176), (-372, 206), (-352, 238), (-318, 250), (-288, 262), (-272, 290), (-284, 322), (-276, 352), (-246, 372), (-216, 366), (-201, 340), (-200, 310)]),
    dict(id="palace", w=4.2, kind="town", pts=[(-200, 310), (-200, 278), (-192, 254), (-170, 241), (-140, 246), (-108, 266), (-72, 282), (-36, 284), (-10, 268), (0, 236)]),
    dict(id="tower", w=4.2, kind="town", pts=[(0, 236), (0, 200), (0, 140), (0, 106), (0, 72), (3, 60), (15, 51), (40, 49)]),
    dict(id="quay", w=4.2, kind="town", pts=[(40, 49), (100, 49), (150, 49), (180, 43), (199, 27), (206, 4), (196, -20)]),
    dict(id="avenue", w=5, kind="town", pts=[(196, -20), (166, -66), (137, -111), on_ring(IN)]),
    dict(id="ring", w=5, kind="town", loop=True, pts=turn(ARC, RING, RING, 0, -330, 11)),
    dict(id="boulevard", w=4.2, kind="town", pts=[on_ring(OUT), (143, -194), (176, -199), (212, -193), (246, -180), turn(HILL, 56, 56, 150, 150, 1)[0]]),
    dict(id="hill", w=3.6, kind="town", pts=turn(HILL, 56, 24, 150, -250, 16)),
    dict(id="garden", w=4.2, kind="town", pts=[(206, 4), (232, 1), (266, 0), (304, 0), (336, -6), (352, -28), (340, -62), (304, -92), (254, -114), (208, -142), (181, -170), (176, -199)]),
]
def smooth(pts, loop=False):
    n = len(pts); at = (lambda i: pts[i % n]) if loop else (lambda i: pts[min(n - 1, max(0, i))]); out = []
    for i in range(n if loop else n - 1):
        p, q, r, s = at(i - 1), at(i), at(i + 1), at(i + 2); k = max(1, round(math.hypot(r[0] - q[0], r[1] - q[1]) / 2))
        for j in range(k):
            t = j / k; out.append(tuple(0.5 * (2 * q[c] + (r[c] - p[c]) * t + (2 * p[c] - 5 * q[c] + 4 * r[c] - s[c]) * t * t + (3 * q[c] - p[c] - 3 * r[c] + s[c]) * t ** 3) for c in (0, 1)))
    return out if loop else out + [pts[-1]]
LINES = {r["id"]: smooth(r["pts"], r.get("loop", False)) for r in ROADS}
def stop(id, name, icon, road, k, to=None):
    """On the right-hand side of a road, `k` of the way along it."""
    l = LINES[road]; i = min(len(l) - 2, max(1, round(k * (len(l) - 1)))); (a, b), (c, d) = l[i - 1], l[i + 1]; h = math.hypot(c - a, d - b); x, z = l[i]
    return dict(id=id, name=name, icon=icon, at=[round(x - (d - b) / h * 1.9, 1), round(z + (c - a) / h * 1.9, 1)], face=round(math.degrees(math.atan2(c - a, d - b)), 1), to=to or id)
STOPS = [
    stop("fr-country", "Countryside", "f-lavender", "country", 0.29), stop("fr-versailles", "Versailles", "f-palace", "palace", 0.2), stop("fr-eiffel", "Eiffel Tower", "f-eiffel", "tower", 0.13), stop("fr-champs", "Champs-Élysées", "f-arc", "avenue", 0.8),
    stop("fr-parc", "Gardens", "f-fountain", "garden", 0.2), stop("fr-louvre", "Louvre", "f-pyramid", "garden", 0.345), stop("fr-quarter", "Montmartre", "f-mill", "hill", 0.95)]
# The free spots for helpers come first: by the sunflowers, and on the quay (there a house took the east half; the crêpe window has a spot of its own, kept below). Then room to turn at both ends.
YARDS = [dict(at=[-294.5, 301], r=12), dict(at=[118, 33], r=12), dict(at=[-372, 177], r=8), dict(at=[321.8, -182.4], r=8)]
RIVER = [(-260, -60), (-190, -10), (-130, 42), (-70, 76), (0, 84), (110, 85), (210, 84), (300, 88), (380, 112), (470, 160)]
rnd = lambda v: [round(q, 2) for q in v]
out = dict(id="france", roads=[{**r, "pts": [rnd(p) for p in r["pts"]]} for r in ROADS], stops=STOPS, yards=YARDS, water=[dict(pts=[list(p) for p in RIVER], w=20)])
place = {"id": "fr-drive", "name": "On the road", "icon": "c-key", "kind": "street", "area": [-4, -4, 4, 4], "view": {"tall": 6}, "sky": {"haze": [46, 74, 0.92], "horizon": -70}, "arrive": {"start": {"at": [0, 0]}}, "ground": [], "props": [], "taps": []}
def keep(out, old):
    """What the stops helper added stays: stops with something to do (`act`), and the pull-in spots beside them."""
    have = {s["id"] for s in out["stops"]}; mine = [s for s in old.get("stops", []) if s.get("act") and s["id"] not in have]; out["stops"] = out["stops"] + mine
    out["yards"] = out["yards"] + [y for y in old.get("yards", []) if y not in out["yards"] and any(math.dist(y["at"], s["at"]) < 30 for s in mine)]
if __name__ == "__main__":
    if os.path.exists(f"{ROOT}/src/data/roads/france.json"): keep(out, json.load(open(f"{ROOT}/src/data/roads/france.json")))
    open(f"{ROOT}/src/data/roads/france.json", "w").write(json.dumps(out, ensure_ascii=False, indent=1) + "\n"); open(f"{ROOT}/src/data/places/fr-drive.json", "w").write(json.dumps(place))
    n = lambda l: sum(math.hypot(b[0] - a[0], b[1] - a[1]) for a, b in zip(l, l[1:]))
    print({k: round(n(l)) for k, l in LINES.items()})
    if len(sys.argv) > 1:
        from PIL import Image, ImageDraw
        k = 2; X, Z = 420, 300; im = Image.new("RGB", (860 * k, 720 * k), "#c6dfa0"); d = ImageDraw.Draw(im); f = lambda p: ((p[0] + X) * k, (p[1] + Z) * k)
        for r in ROADS:
            l = LINES[r["id"]] + ([LINES[r["id"]][0]] if r.get("loop") else []); d.line([f(p) for p in l], fill="#f1e6d2", width=round((r["w"] + 3) * 2 * k)); d.line([f(p) for p in l], fill="#9a93a0", width=round(r["w"] * 2 * k))
        for y in YARDS: x, z = f(y["at"]); d.ellipse([x - y["r"] * k, z - y["r"] * k, x + y["r"] * k, z + y["r"] * k], outline="#c03060", width=2)
        for s in STOPS: x, z = f(s["at"]); d.ellipse([x - 5, z - 5, x + 5, z + 5], fill="#ff3070"); d.text((x + 10, z), s["id"], fill="black")
        for g in range(-400, 440, 50): d.line([f((g, -300)), f((g, 420))], fill="#b0c890"); d.text(f((g, -298)), str(g), fill="black")
        for g in range(-300, 420, 50): d.line([f((-420, g)), f((440, g))], fill="#b0c890"); d.text(f((-418, g)), str(g), fill="black")
        im.save(sys.argv[1])
