"""The coast road in Italy: roads, stops and the shore line (src/data/roads/italy.json) and the empty place they lie in (src/data/places/it-drive.json). Run it alone: python3 tools/it_drive.py [map.png]
North is -z, a unit is a metre, the sea lies in the south. From the west: the villa on its cape, a gorge with an arched bridge, a tunnel through the rock, the village round its bay, the lookout, the lemon terraces with a small beach, and the old watchtower. The road is cut into the cliffs at 12 to 24 metres. The land itself is made in src/world/italy/land.ts from the same numbers."""
import json, math, os, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
# The middle of the road, and how high it lies: x, z, height.
LINE = [(-4, 62, 21), (24, 60, 21), (52, 46, 20.6), (74, 16, 19.6), (90, -26, 18), (112, -58, 16.8), (142, -70, 16.4), (174, -60, 16.6), (196, -26, 17.6), (212, 14, 18.8), (236, 38, 19.6), (268, 40, 19.8), (302, 46, 19.4), (330, 18, 18.6), (346, -34, 16.4), (362, -78, 14.6), (394, -112, 13.2), (440, -126, 12.8), (488, -120, 13.2), (524, -90, 14.8), (542, -46, 17.4), (560, -8, 20), (590, 18, 22.4), (626, 28, 23.4), (664, 20, 22.8), (692, -8, 20.6), (712, -46, 17.4), (744, -76, 14.8), (786, -84, 13.8), (824, -68, 14.6), (844, -32, 16.8), (862, 4, 19.2), (888, 26, 21), (924, 28, 21.8), (962, 34, 22), (992, 18, 21), (1006, -18, 19), (1028, -48, 17.4), (1064, -56, 16.8), (1096, -38, 17.6), (1110, -4, 19.4), (1130, 28, 21.4), (1162, 42, 22.6), (1188, 42, 22.6)]
# The water's edge from west to east. The gorge runs in under the bridge.
SHORE = [(-150, 40), (-90, 66), (-40, 88), (10, 86), (52, 74), (82, 46), (100, 8), (112, -24), (122, -44), (130, -60), (133, -82), (140, -102), (147, -84), (152, -60), (160, -44), (180, -16), (198, 22), (220, 52), (250, 74), (286, 76), (320, 64), (344, 36), (358, 2), (372, -28), (392, -48), (422, -58), (458, -58), (490, -50), (518, -26), (534, 0), (552, 28), (580, 50), (616, 62), (660, 54), (694, 30), (718, 0), (740, -28), (764, -40), (796, -42), (820, -26), (842, 8), (866, 38), (898, 56), (940, 60), (984, 58), (1012, 34), (1024, 2), (1040, -20), (1064, -28), (1082, -12), (1090, 16), (1106, 48), (1134, 70), (1176, 78), (1214, 72), (1246, 48), (1280, 14), (1330, -10), (1420, -14)]
W = 3.7
CUTS = [("west", 0, 5), ("bridge", 5, 8), ("cliff", 8, 10), ("tunnel", 10, 12), ("bay", 12, 15), ("village", 15, 18), ("lookout", 18, 27), ("lemons", 27, 34), ("last", 34, 43)]  # which points each road takes
KIND = {"village": "town", "tunnel": "bridge"}

def smooth(pts):
    n = len(pts); at = lambda i: pts[min(n - 1, max(0, i))]; out = []
    for i in range(n - 1):
        p, q, r, s = at(i - 1), at(i), at(i + 1), at(i + 2); k = max(1, round(math.hypot(r[0] - q[0], r[1] - q[1]) / 2))
        for j in range(k):
            t = j / k; out.append(tuple(0.5 * (2 * q[c] + (r[c] - p[c]) * t + (2 * p[c] - 5 * q[c] + 4 * r[c] - s[c]) * t * t + (3 * q[c] - p[c] - 3 * r[c] + s[c]) * t ** 3) for c in range(len(q))))
    return out + [tuple(pts[-1])]
ALL = smooth(LINE)
def near(x, z): return min(range(len(ALL)), key=lambda i: math.hypot(ALL[i][0] - x, ALL[i][1] - z))
# Each road takes enough points of the smooth line that it lies exactly where the whole line does.
def part(a, b):
    i, j = near(*LINE[a][:2]), near(*LINE[b][:2]); n = max(2, round((j - i) / 5)); return [ALL[i + round((j - i) * k / n)] for k in range(n + 1)]
ROADS = [dict(id=n, w=W, kind=KIND.get(n, "bridge"), pts=part(a, b)) for n, a, b in CUTS]
def stop(id, name, icon, x, z, side=1, **more):
    """Beside the middle of the road; side 1 is where the sea is."""
    i = min(len(ALL) - 2, max(1, near(x, z))); (a, b), (c, d) = ALL[i - 1][:2], ALL[i + 1][:2]; h = math.hypot(c - a, d - b); px, pz = ALL[i][:2]
    return dict(id=id, name=name, icon=icon, at=[round(px - (d - b) / h * 1.8 * side, 1), round(pz + (c - a) / h * 1.8 * side, 1)], face=round(math.degrees(math.atan2((c - a) * side, (d - b) * side)), 1), **more)
STOPS = [stop("it-village", "Village", "i-village", 436, -126, to="it-village"), stop("bayview", "Bay view", "i-coast", 520, -94, act="bayview"), stop("lookout", "Lookout", "i-scope", 622, 28, act="lookout"), stop("lemons", "Lemon stand", "i-lemon", 799, -82, act="lemons"), stop("tower", "Old tower", "i-tower", 1172, 42, act="tower"), stop("cape", "Sunset cape", "i-sun", 8, 62, side=-1, act="cape"), stop("villa", "White villa", "i-villa", 918, 27, act="villa")]
YARDS = [dict(at=[-5, 62], r=10), dict(at=[516, -86], r=8), dict(at=[626, 35], r=9), dict(at=[1190, 43], r=10), dict(at=[441, -120], r=8), dict(at=[924, 41], r=11)]
rnd = lambda v: [round(q, 2) for q in v]
out = dict(id="italy", roads=[{**r, "pts": [rnd(p[:2]) for p in r["pts"]]} for r in ROADS], stops=STOPS, yards=YARDS, line=[rnd(p) for p in LINE], edge=[list(p) for p in SHORE])
place = {"id": "it-drive", "name": "Coast road", "icon": "c-key", "kind": "street", "area": [-4, -4, 4, 4], "view": {"tall": 6}, "sky": {"haze": [90, 420, 0.9], "horizon": -70}, "arrive": {"start": {"at": [0, 0]}}, "ground": [], "props": [], "taps": []}
if __name__ == "__main__":
    json.dump(out, open(f"{ROOT}/src/data/roads/italy.json", "w"), ensure_ascii=False, separators=(",", ":")); open(f"{ROOT}/src/data/places/it-drive.json", "w").write(json.dumps(place))
    n = lambda l: sum(math.hypot(b[0] - a[0], b[1] - a[1]) for a, b in zip(l, l[1:]))
    print("length", round(n(ALL)), {r["id"]: round(n(r["pts"])) for r in ROADS})
    sh = smooth(SHORE); worst = sorted((min(math.hypot(p[0] - q[0], p[1] - q[1]) for q in sh), round(p[0]), round(p[1])) for p in ALL); print("nearest to the sea", [w for w in worst[::12]][:6])
    bends = sorted(((lambda a, b, c: (lambda A, B, C, s: A * B * C / (4 * s) if s > 1e-6 else 9e9)(math.dist(a, b), math.dist(b, c), math.dist(a, c), abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / 2))(ALL[i - 4][:2], ALL[i][:2], ALL[i + 4][:2]), round(ALL[i][0])) for i in range(4, len(ALL) - 4)); print("tightest bends", [(round(r), x) for r, x in bends[::6]][:6])
    if len(sys.argv) > 1:
        from PIL import Image, ImageDraw
        k = 1.5; X, Z = 160, 240; im = Image.new("RGB", (int(1600 * k), int(380 * k)), "#c6dfa0"); d = ImageDraw.Draw(im); f = lambda p: ((p[0] + X) * k, (p[1] + Z) * k)
        d.polygon([f(p) for p in sh] + [f((1420, 140)), f((-160, 140))], fill="#7fd6e6")
        for r in ROADS: d.line([f(p) for p in smooth(r["pts"])], fill={"town": "#c06090", "bridge": "#806090"}[r["kind"]], width=round(r["w"] * 2 * k))
        for y in YARDS: x, z = f(y["at"]); d.ellipse([x - y["r"] * k, z - y["r"] * k, x + y["r"] * k, z + y["r"] * k], outline="#c03060", width=2)
        for s in STOPS: x, z = f(s["at"]); d.ellipse([x - 4, z - 4, x + 4, z + 4], fill="#ff3070"); d.text((x + 8, z), s["id"], fill="black")
        for g in range(-150, 1420, 50): d.line([f((g, -240)), f((g, 140))], fill="#a8c090"); d.text(f((g, -238)), str(g), fill="black")
        for g in range(-200, 140, 50): d.line([f((-160, g)), f((1420, g))], fill="#a8c090"); d.text(f((-158, g)), str(g), fill="black")
        im.save(sys.argv[1])
