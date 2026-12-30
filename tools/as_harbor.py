"""The harbor of Lantern Bay: what can be tapped, where she can walk, where people arrive. What it looks like is in src/world/asia/harbor/bank.ts."""
import json, os
ROOT = os.path.join(os.path.dirname(__file__), "..")
taps, props = [], []


def tap(id, label, icon, x, z, box, act, stand=None, y=0, **k): taps.append({"id": id, "label": label, **({"icon": icon} if icon else {}), "at": [x, y, z], "box": box, **({"stand": stand} if stand else {}), "act": act, **k})
def wall(x0, z0, x1, z1): props.append({"at": [round((x0 + x1) / 2, 2), round((z0 + z1) / 2, 2)], "block": [round(x1 - x0, 2), round(z1 - z0, 2)], "shadow": False, "parts": [{"s": "box", "d": [0.1, 0.1, 0.1], "p": [0, -1.4, 0], "c": "sand", "r": 0}]})


# The stone houses, the rail, the gates of the pier, the tower, the edges of the raised walk.
wall(-30, -8, -15.2, -4.3); wall(-15.4, -8, -10.3, -3.5); wall(-5.7, -8, 9.3, -3.5); wall(-10.4, -8, -5.6, -4.6); wall(9.2, -8, 18.6, -4.6)
wall(18.4, -8, 36, -6.2); wall(20.2, -3.8, 33.4, -3.3); wall(34.6, -8, 36, -3.9)
wall(-22.6, -4, -19.4, -3.1)
for x, z in ((-13.4, -3.2), (-3.6, -3.15), (9.9, -4.1), (18, -3.2)): wall(x - 0.55, z - 0.5, x + 0.55, z + 0.5)
for x in (-0.4, 6.5): wall(x - 0.85, -2.85, x + 0.85, -2.4)
for x, z in ((-18.3, -3.9), (-12.6, -3.1), (-2.2, -3.1), (8.3, -3.1), (17.2, -3.1)): wall(x - 0.12, z - 0.12, x + 0.12, z + 0.12)
wall(-17.6, -3.6, -15.8, -2.8)
tap("show", "Light show", "ah-show", 3.2, -1.9, [2.4, 1.9, 1.6], "show", [3.2, -0.9])
tap("ferry", "Ferry ride", "as-ferry", -8, -4.3, [3.6, 2.9, 0.6], "ferry", [-8, -2.9])
tap("island", "Green island", "as-isle", -5.9, -3.5, [0.8, 2, 0.3], "go:as-island.start", [-5.9, -2.3])
tap("drinks", "Cool drinks", "ah-coco", -21, -3.5, [3.2, 2.4, 1], "drinks", [-21, -2.2])
tap("zither", "Zither", "ah-zither", -16.7, -3.2, [1.8, 1.5, 0.8], "zither", [-16.7, -1.9])
tap("home", "Harbor apartment", "ah-home", 14, -4.75, [2.2, 3.2, 0.5], "home", [14, -3.4])
tap("grove", "Garden towers", "ah-tree", 26, -7.4, [9, 7, 2], "grove", [26, -4.9], y=1.9)
tap("map", "Map", "map", 0.2, 0.7, [1.4, 2, 0.4], "sheet:map", [0.2, 1.7])
props.append({"at": [0.2, 0.7], "ry": -14, "block": [1.3, 0.3], "parts": [{"s": "box", "d": [0.09, 1.9, 0.09], "p": [-0.62, 0, 0], "c": "#2f9a78", "mir": "x"}, {"s": "box", "d": [1.4, 1, 0.07], "p": [0, 0.8, 0], "c": "#fff6ea"}, {"s": "box", "d": [1.24, 0.84, 0.03], "p": [0, 0.88, 0.04], "c": "#5fc0d8"}, {"s": "ball", "d": [0.3, 0.2, 0.02], "p": [-0.3, 1.3, 0.055], "c": "#9fd08a", "n": 9}, {"s": "ball", "d": [0.22, 0.15, 0.02], "p": [0.3, 1.02, 0.055], "c": "#7cc07a", "n": 9}, {"s": "ball", "d": [0.05, 0.05, 0.02], "p": [-0.2, 1.36, 0.07], "c": "#ff5f7a", "n": 7}, {"s": "ball", "d": [0.05, 0.05, 0.02], "p": [0.32, 1.08, 0.07], "c": "#ffd21f", "n": 7}, {"s": "box", "d": [1.5, 0.09, 0.2], "p": [0, 1.85, 0], "c": "#2f9a78"}]})
props.append({"at": [-5.9, -3.45], "block": [0.7, 0.2], "parts": [{"s": "box", "d": [0.08, 1.7, 0.08], "p": [0, 0, 0], "c": "#2f9a78"}, {"s": "box", "d": [0.85, 0.7, 0.07], "p": [0, 1.2, 0], "c": "#fffaf0"}, {"s": "box", "d": [0.73, 0.58, 0.02], "p": [0, 1.26, 0.04], "c": "#5fc0d8"}, {"s": "ball", "d": [0.22, 0.15, 0.02], "p": [0, 1.32, 0.05], "c": "#5fb866", "n": 9}, {"s": "ball", "d": [0.12, 0.16, 0.02], "p": [0.08, 1.38, 0.055], "c": "#7ccf80", "n": 8}]})
tiles = [{"r": [x, -3.4, x + 0.12, 5], "c": "#dcc9b4"} for x in range(-34, 40, 3)]
place = {
    "id": "as-harbor", "name": "Harbor", "icon": "as-ferry", "kind": "street", "area": [-28, -6.4, 35, 4.2],
    "view": {"tall": 7.2, "wide": 5.2, "pitch": 4, "y": 2.75, "portrait": {"tall": 10.4, "wide": 4.9, "pitch": 4.5, "y": 3.7}}, "sky": {"haze": [60, 420, 0.4], "horizon": -900, "far": 1500, "sun": [0.24, 0.42]},
    "ground": [{"r": [-70, -3.7, 200, 30], "c": "#eadfcd"}, {"r": [-70, -4.6, -15.4, -3.6], "c": "#e4d3bb"}, {"r": [-70, 2, 200, 2.14], "c": "#7fc4b8"}, {"r": [-70, -2.2, 200, -2.12], "c": "#d8c2aa"}, {"r": [-70, 4.9, 200, 30], "c": "#cdbfae"}] + tiles,
    "arrive": {"start": {"at": [1.9, 0.2], "face": 0}, "home": {"at": [14, -2.6], "face": 0}, "as-island": {"at": [-8, -1.6], "face": 0}}, "props": props, "taps": taps,
    "lamps": [{"at": [x, 3, -2.6], "r": 5.5} for x in (-18.3, -12.6, -2.2, 8.3, 17.2)] + [{"at": [26.5, 3.8, -4.4], "r": 6, "col": "#ffb8e0"}, {"at": [23, 2.8, -1.2], "r": 5, "col": "#ffd0e0"}, {"at": [31, 2.8, -1.2], "r": 5, "col": "#ffd0e0"}],
}
if __name__ == "__main__":
    head = {k: v for k, v in place.items() if k not in ("props", "taps", "ground")}; line = lambda l: "[\n" + ",\n".join(json.dumps(q, separators=(",", ":")) for q in l) + "\n]"
    open(f"{ROOT}/src/data/places/as-harbor.json", "w").write(json.dumps(head)[:-1] + "".join(f',\n"{k}":{line(place[k])}' for k in ("ground", "props", "taps")) + "\n}\n")
