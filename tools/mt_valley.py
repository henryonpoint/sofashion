"""Bison valley in Montana: what can be tapped, where she can walk, where people arrive. What it looks like is in src/world/montana/valley/."""
import json, os
ROOT = os.path.join(os.path.dirname(__file__), "..")
taps, props = [], []


def tap(id, label, icon, x, z, box, act, stand=None, y=0, **k): taps.append({"id": id, "label": label, **({"icon": icon} if icon else {}), "at": [x, y, z], "box": box, **({"stand": stand} if stand else {}), "act": act, **k})
def wall(x0, z0, x1, z1): props.append({"at": [round((x0 + x1) / 2, 2), round((z0 + z1) / 2, 2)], "block": [round(x1 - x0, 2), round(z1 - z0, 2)], "shadow": False, "parts": [{"s": "box", "d": [0.1, 0.1, 0.1], "p": [0, -30, 0], "c": "sand", "r": 0}]})


# West to east: picnic, scope, map, bus, shelter with the album, long lens, lookout over the fall.
tap("picnic", "Picnic", "ma-picnic", -15.4, -3.35, [2.3, 1, 1.7], "picnic", [-15.4, -1.7])
tap("scope", "Look far", "ma-scope", -7, -4.72, [0.8, 1.7, 0.8], "scope", [-7, -3.6])
tap("map", "Map", "map", -2, -4.5, [1.4, 2.1, 0.4], "sheet:map", [-2, -3.3])
tap("bus", "Safari", "ma-bus", 3.6, -5.1, [5.8, 2.1, 2], "bus", [3.6, -3.2], season=["spring", "summer", "autumn"])
tap("coach", "Snowcoach", "ma-coach", 3.6, -5.1, [5.8, 2.1, 2], "bus", [3.6, -3.2], season=["winter"])
tap("album", "Wildlife album", "ma-album", 10.35, -4.75, [1.6, 1.3, 0.8], "sheet:mt-album", [10.35, -3.7])
for i, (x, ry) in enumerate(((11.98, 24), (14.72, -24))): tap(f"chair{i}", "Sit by the fire", "seat", x, -4.5, [0.8, 1.1, 0.8], "sit", [x, -3.2], seat={"p": [x, 0.44, -4.5], "ry": ry})
tap("lens", "Long lens", "camera", 20.4, -4.72, [0.8, 1.7, 0.8], "lens", [20.4, -3.6])
tap("fall", "The great fall", "ma-fall", 36.5, -4.9, [6, 1.6, 0.8], "fall", [36.5, -3.5])
wall(-16.6, -4.5, -14.2, -2.3); wall(-19.3, -4.6, -17.9, -3.6); wall(-7.4, -4.6, -6.6, -4.35); wall(-2.8, -4.6, -1.2, -4.2); wall(0.4, -4.6, 6.8, -3.9)
wall(8.8, -4.6, 9.4, -3.05); wall(15.2, -4.6, 15.8, -3.05); wall(9.5, -4.6, 11.2, -4.2); wall(11.5, -4.6, 12.5, -3.95); wall(14.2, -4.6, 15.2, -3.95); wall(20, -4.6, 20.8, -4.35); wall(32.9, -4.6, 40, -4.4)
lamps = [{"at": [x + 0.34, 2.4, z + 0.3], "r": 5, "col": "#ffcf8f"} for x, z in ((-19.9, -4.7), (-3.9, -4.95), (17, -4.95), (31.6, -4.95))] + [{"at": [13.3, 0.9, -4.7], "r": 4.6, "col": "#ff9f55", "always": True}, {"at": [10.6, 1.7, -4.2], "r": 3.6, "col": "#ffd9a0"}, {"at": [36.5, 1.7, -4.2], "r": 5, "col": "#ffd9a0"}]
place = {
    "id": "mt-valley", "name": "Bison valley", "icon": "mt-bison", "kind": "street", "area": [-26, -4.6, 40, 3.4],
    "view": {"tall": 7.8, "wide": 5.2, "pitch": 2.2, "y": 3.1, "portrait": {"tall": 10.6, "wide": 4.9, "pitch": 2.4, "y": 4.4}}, "sky": {"haze": [40, 420, 0.6], "horizon": -900, "far": 1500, "sun": [0.24, 0.3]},
    "ground": [{"r": [60, 30, 61, 31], "c": "#e9dcc8"}], "arrive": {"start": {"at": [0, 0.8], "face": 0}}, "props": props, "taps": taps, "lamps": lamps,
}
if __name__ == "__main__":
    head = {k: v for k, v in place.items() if k not in ("props", "taps", "ground")}; line = lambda l: "[\n" + ",\n".join(json.dumps(q, separators=(",", ":")) for q in l) + "\n]"
    open(f"{ROOT}/src/data/places/mt-valley.json", "w").write(json.dumps(head)[:-1] + "".join(f',\n"{k}":{line(place[k])}' for k in ("ground", "props", "taps")) + "\n}\n")
