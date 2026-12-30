"""The green island of Lantern Bay: what can be tapped, where she can walk, where people arrive. What it looks like is in src/world/asia/harbor/isle.ts."""
import json, os
ROOT = os.path.join(os.path.dirname(__file__), "..")
taps, props = [], []


def tap(id, label, icon, x, z, box, act, stand=None, y=0, **k): taps.append({"id": id, "label": label, **({"icon": icon} if icon else {}), "at": [x, y, z], "box": box, **({"stand": stand} if stand else {}), "act": act, **k})
def wall(x0, z0, x1, z1): props.append({"at": [round((x0 + x1) / 2, 2), round((z0 + z1) / 2, 2)], "block": [round(x1 - x0, 2), round(z1 - z0, 2)], "shadow": False, "parts": [{"s": "box", "d": [0.1, 0.1, 0.1], "p": [0, -3, 0], "c": "sand", "r": 0}]})


# The porches and the grill, the pier, the wet sand, the rail on the ridge.
wall(-30, -8, -9.6, -3.9); wall(-17.4, -4.2, -11.8, -3.0); wall(-19.8, -3, -17.2, -1.7); wall(-28.7, -3.4, -26, -2.6); wall(-11.7, -3.5, -10.2, -2.8)
wall(-9.8, -8, -8, -3.3); wall(-4, -8, 1.4, -3.7); wall(-8.2, -8, -3.8, -5.4); wall(1.2, -8, 19, -4.5)
wall(13, -3.6, 16.2, -1.4); wall(9.8, -2.8, 10.1, -2.5); wall(18.6, -8, 38, -3.8); wall(32.5, -2.8, 34.1, -2.2)
tap("harbor", "Ferry ride", "as-ferry", -6, -5.2, [3.6, 2.6, 0.6], "ferry", [-6, -4.2])
tap("ferry", "Harbor", "ah-show", -3.4, -3.3, [0.8, 2, 0.3], "go:as-harbor.as-island", [-3.4, -2.2])
tap("grill", "Seafood grill", "ah-grill", -14.6, -2.9, [5, 2.6, 1.4], "grill", [-13.4, -1.5])
tap("kite", "Fly a kite", "ah-swallow", 5.4, -2.2, [1.2, 1.6, 0.6], "kite", [6.6, -1.2])
tap("pool", "Tide pool", "ah-pool", 14.6, -2.5, [2.6, 0.9, 2], "pool", [14.6, -0.9])
for i, x in enumerate((8.8, 11.1)): tap(f"towel{i}", "Lie down", None if i else "ah-towel", x, -1.6, [0.9, 0.5, 1.9], "towel", [x + (0.75 if i else -0.75), -1.2])
tap("look", "Look far", "ah-dolphin", 31.4, -3.6, [2.6, 1.4, 0.6], "look", [31.4, -2.3], y=7)
tap("map", "Map", "map", 1.7, 1.0, [1.4, 2, 0.4], "sheet:map", [1.7, 2])
props.append({"at": [1.7, 1.0], "ry": -14, "block": [1.3, 0.3], "parts": [{"s": "box", "d": [0.09, 1.9, 0.09], "p": [-0.62, 0, 0], "c": "#a87a50", "mir": "x"}, {"s": "box", "d": [1.4, 1, 0.07], "p": [0, 0.8, 0], "c": "#fff6ea"}, {"s": "box", "d": [1.24, 0.84, 0.03], "p": [0, 0.88, 0.04], "c": "#5fc0d8"}, {"s": "ball", "d": [0.44, 0.26, 0.02], "p": [-0.05, 1.04, 0.055], "c": "#7cc07a", "n": 10}, {"s": "ball", "d": [0.2, 0.14, 0.02], "p": [0.3, 1.42, 0.055], "c": "#9fd08a", "n": 9}, {"s": "ball", "d": [0.05, 0.05, 0.02], "p": [-0.2, 1.24, 0.07], "c": "#ff5f7a", "n": 7}, {"s": "box", "d": [1.5, 0.09, 0.2], "p": [0, 1.85, 0], "c": "#5fb0a8"}]})
props.append({"at": [-3.4, -3.3], "block": [0.7, 0.2], "parts": [{"s": "box", "d": [0.08, 1.7, 0.08], "p": [0, 0, 0], "c": "#a87a50"}, {"s": "box", "d": [0.85, 0.7, 0.07], "p": [0, 1.2, 0], "c": "#fffaf0"}, {"s": "box", "d": [0.73, 0.58, 0.02], "p": [0, 1.26, 0.04], "c": "#5f5fb8"}] + [{"s": "box", "d": [0.1, h, 0.02], "p": [x, 1.28, 0.055], "c": c} for x, h, c in ((-0.24, 0.24, "#ff8fc4"), (-0.12, 0.38, "#8fe0e8"), (0, 0.3, "#ffd95e"), (0.12, 0.44, "#ff8fc4"), (0.24, 0.26, "#8fe0e8"))]})
place = {
    "id": "as-island", "name": "Green island", "icon": "as-isle", "kind": "street", "area": [-29, -5.4, 36, 3.6],
    "view": {"tall": 7.2, "wide": 5.2, "pitch": 5, "y": 2.65, "portrait": {"tall": 10.4, "wide": 4.9, "pitch": 5.5, "y": 3.6}}, "sky": {"haze": [70, 420, 0.62], "horizon": -900, "far": 1500, "sun": [0.2, 0.36]},
    "ground": [], "arrive": {"start": {"at": [-1.2, 0.8], "face": 0}}, "props": props, "taps": taps,
    "lamps": [{"at": [-14.6, 2.3, -1.6], "r": 5}, {"at": [-22, 2.6, -2.4], "r": 5}, {"at": [-6, 2.4, -2.6], "r": 5}] + [{"at": [x, round(2.2 + 7.2 * min(1, max(0, (x - 18.5) / 11.3)), 1), 2.7], "r": 5.5} for x in (-27, -21.5, -16, -10, -2.9, 4.2, 11.6, 19, 25.5)] + [{"at": [32, 9.4, 0.2], "r": 6}],
}
if __name__ == "__main__":
    head = {k: v for k, v in place.items() if k not in ("props", "taps", "ground")}; line = lambda l: "[\n" + ",\n".join(json.dumps(q, separators=(",", ":")) for q in l) + "\n]"
    open(f"{ROOT}/src/data/places/as-island.json", "w").write(json.dumps(head)[:-1] + "".join(f',\n"{k}":{line(place[k])}' for k in ("ground", "props", "taps")) + "\n}\n")
