"""Draws the home town to drive through: src/data/roads/home.json. North is -z, metres. Run: python3 tools/roads_home.py"""
import json, math, pathlib

ROADS = [
    ("main", 4, "town", [(-120, 40), (-62, 24), (0, 10), (72, 10), (140, 16), (192, 24), (236, 20)]),
    ("avenue", 5, "town", [(0, 10), (-3, -26), (-6, -62), (-9, -100), (-12, -140)]),
    ("broad", 4, "town", [(-6, -62), (32, -64), (75, -64), (140, -62), (205, -52), (264, -46)]),
    ("tower", 4, "town", [(72, 10), (74, -26), (75, -64), (78, -102), (84, -140)]),
    ("plaza", 4, "town", [(-128, -96), (-98, -130), (-56, -141), (-12, -140), (36, -139), (84, -140), (140, -141), (196, -146), (246, -138)]),
    ("west", 4, "town", [(-128, -96), (-134, -50), (-130, -4), (-120, 40)]),
    ("coast", 4, "coast", [(236, 20), (258, -12), (264, -46), (264, -92), (246, -138), (216, -172), (172, -194), (120, -205), (60, -212), (0, -215), (-62, -210)]),
    ("hill", 4, "lane", [(-62, -210), (-112, -208), (-160, -198), (-206, -178), (-250, -150), (-286, -112), (-306, -66)]),
    ("farm", 4, "lane", [(-306, -66), (-312, -16), (-292, 36), (-250, 74), (-206, 90), (-160, 92)]),
    ("lanes", 4, "lane", [(-120, 40), (-146, 62), (-160, 92)]),
    ("garden", 4, "lane", [(-160, 92), (-112, 116), (-58, 128), (-6, 124), (36, 108)]),
    ("bank", 4, "lane", [(0, 10), (10, 44), (16, 78), (36, 108)]),
    ("park", 4, "lane", [(36, 108), (76, 128), (126, 134), (176, 116), (212, 78), (236, 20)]),
]
# id, name, picture, road, a point near it, which end of the road the car looks at (1 or -1 along the points), place
STOPS = [
    ("country", "Countryside", "t-barn", (-311, -14), 180, "country"),
    ("neighborhood", "Garden Lane", "t-lane", (-66, 127), 90, "neighborhood"),
    ("avenue", "Avenue", "s-avenue", (-8, -92), 180, "avenue"),
    ("mall", "Mall", "m-mall", (6, -140), -90, "mall"),
    ("street", "Downtown", "street", (106, 13), 90, "street"),
    ("hospital", "Hospital", "hp-heart", (166, 20), -90, "street.hospital"),
    ("park", "Park", "spring", (112, 134), -90, "park"),
    ("beach", "Beach", "summer", (206, -179), 130, "beach"),
    ("funpark", "Fun park", "m-ferris", (265, -76), 0, "funpark"),
    ("waterpark", "Water park", "m-slide", (62, -212), 90, "waterpark"),
]
# Free ground to pull into, 24 m across (see src/world/drive/stops.md), and the lookout on the hill.
YARDS = [((140, -221), 12), ((-34, -60), 12), ((-128, 128), 12), ((-244, -142.5), 9),
         ((140, -209), 7), ((-17, -60), 8), ((-126, 118), 7)]  # and the ways in from the road
HILLS = [((-208, -200), 126, 15), ((-285, -140), 90, 7), ((-300, 100), 80, 5), ((-190, 175), 64, 6), ((-170, 0), 40, 2.5), ((150, 190), 60, 5)]
WATER = [{"pts": [(-236, -92), (-206, -40), (-212, 20), (-228, 84), (-214, 130), (-226, 210)], "w": 7},
         {"pts": [(-84, -172), (-82, -190), (-84, -212), (-80, -250), (-78, -300)], "w": 8},
         {"pts": [(78, 60), (100, 46), (136, 48), (160, 66), (150, 92), (118, 98), (86, 88)], "loop": True}]
SHORE = [(-460, -345), (-300, -335), (-200, -328), (-130, -290), (-70, -246), (0, -244), (60, -244), (120, -240), (180, -226), (226, -204), (268, -168), (292, -120), (296, -60), (290, 0), (296, 70), (330, 160), (380, 300)]


def right(p, face, w):
    """A spot in the right-hand lane, close to the curb."""
    a = math.radians(face)
    return [round(p[0] - math.cos(a) * w, 1), round(p[1] + math.sin(a) * w, 1)]


def main():
    out = {"id": "home", "roads": [{"id": i, "w": w, "pts": [list(map(float, p)) for p in pts], "kind": k} for i, w, k, pts in ROADS],
           "stops": [{"id": i, "name": n, "icon": ic, "at": right(at, f, 2.4), "face": f, "to": to} for i, n, ic, at, f, to in STOPS],
           "yards": [{"at": list(at), "r": r} for at, r in YARDS], "hills": [{"at": list(at), "r": r, "h": h} for at, r, h in HILLS],
           "water": [{**q, "pts": [list(p) for p in q["pts"]]} for q in WATER], "shore": [list(p) for p in SHORE]}
    p = pathlib.Path(__file__).parent.parent / "src/data/roads/home.json"
    old = json.loads(p.read_text()) if p.exists() else {}
    have = {s["id"] for s in out["stops"]}
    out["stops"] += [s for s in old.get("stops", []) if s["id"] not in have and s.get("act")]  # what the stops helper added stays
    p.write_text("{\n" + ",\n".join(f' "{k}": ' + ("[\n" + ",\n".join("  " + json.dumps(v) for v in val) + "\n ]" if isinstance(val, list) else json.dumps(val)) for k, val in out.items()) + "\n}\n")


main()
