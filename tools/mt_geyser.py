"""The geyser basin of Montana: what can be tapped, where she can walk, where people arrive. What it looks like is in src/world/montana/geyser/."""
import json, os
ROOT = os.path.join(os.path.dirname(__file__), "..")
taps, props = [], []
TOP = 7


def tap(id, label, icon, x, z, box, act, stand=None, y=0, **k): taps.append({"id": id, "label": label, **({"icon": icon} if icon else {}), "at": [x, y, z], "box": box, **({"stand": stand} if stand else {}), "act": act, **k})
def wall(x0, z0, x1, z1): props.append({"at": [round((x0 + x1) / 2, 2), round((z0 + z1) / 2, 2)], "block": [round(x1 - x0, 2), round(z1 - z0, 2)], "shadow": False, "parts": [{"s": "box", "d": [0.1, 0.1, 0.1], "p": [0, -30, 0], "c": "sand", "r": 0}]})


# The hut, the rail along the boardwalk, the hill: its steps are open at the west end only, the lane in front of it stays flat.
wall(-37, -8, -27.2, -4.0); wall(-41, -8, -37, -3.2); wall(-27.2, -8, -22, -3.2); wall(-22, -8, 12, -3.75)
wall(12, -8, 40, -5.35); wall(12.7, -2.4, 34.8, 1.45); wall(34.1, -5.4, 40, 1.45)
# The post of the clock, the easel, the log chairs.
wall(-2.35, -3.8, -0.75, -3.3); wall(31.6, -5.4, 32.5, -4.75); wall(7.4, -3.7, 10.4, -2.75)
for x, z, r in ((-4.6, -2.75, 0), (4.9, -2.75, 0)): wall(x - 0.95, z - 0.3, x + 0.95, z + 0.3)

tap("map", "Map", "map", 2.7, -3.62, [1.2, 1.5, 0.3], "sheet:map", [2.7, -2.8])
props.append({"at": [2.7, -3.62], "ry": 0, "block": [1.3, 0.3], "parts": [{"s": "box", "d": [0.1, 1.0, 0.1], "p": [-0.5, 0, 0], "c": "#8a5f45", "mir": "x"}, {"s": "box", "d": [1.3, 0.72, 0.07], "p": [0, 0.72, 0.02], "e": [-24, 0, 0], "c": "#c99a6b"}, {"s": "box", "d": [1.16, 0.58, 0.03], "p": [0, 0.8, 0.06], "e": [-24, 0, 0], "c": "#e9f1e2"}] + [{"s": "ball", "d": [a, b, 0.02], "p": [x, y, 0.12 - (y - 0.8) * 0.42], "e": [-24, 0, 0], "c": c, "n": 9} for x, y, a, b, c in ((-0.32, 1.0, 0.11, 0.07, "#f3a94e"), (-0.32, 1.0, 0.075, 0.045, "#3fa8d8"), (0.1, 1.1, 0.07, 0.045, "#7fc8e0"), (0.36, 0.95, 0.09, 0.05, "#c9b3a8"))]})
tap("geyser", "Great geyser", "mt-geyser", -1.55, -3.5, [1.6, 2.4, 0.4], "geyser", [-1.55, -2.7])
tap("mud", "Mud pots", "mg-mud", -16.2, -4.1, [7, 1, 0.4], "mud", [-16.2, -3.0])
tap("ranger", "Ranger", "mg-badge", -32, -4.45, [3.4, 1.9, 0.7], "ranger", [-32, -3.2])
tap("view", "Lookout", "mg-look", 28.2, -5.6, [3.2, 1.2, 0.4], "view", [28.2, -4.6], y=TOP)
tap("paint", "Paint the spring", "mg-brush", 32.05, -5.0, [1.1, 1.7, 0.5], "paint", [32.05, -3.9], y=TOP)
tap("stars", "Watch the stars", "mg-stars", 8.9, -3.2, [2.8, 1.2, 0.8], "stars", [8.9, -2.2])
for i, x in enumerate((-4.6, 4.9)): tap(f"bench{i}", "Sit down", None, x, -2.75, [1.9, 0.7, 0.5], "sit", [x, -1.9], seat={"p": [x, 0.5, -2.7], "ry": 0})
tap("raven", "Somebody clever", None, 5.45, -2.75, [0.6, 0.75, 0.45], "raven", [6.4, -1.9], y=0.5)
place = {
    "id": "mt-geyser", "name": "Geysers", "icon": "mt-geyser", "kind": "street", "area": [-39, -5.6, 39, 4],
    "view": {"tall": 7.4, "wide": 5.2, "pitch": 3.5, "y": 2.85, "portrait": {"tall": 10.4, "wide": 4.9, "pitch": 3, "y": 4}}, "sky": {"haze": [40, 420, 0.6], "horizon": -900, "far": 1500, "sun": [0.24, 0.34]},
    "ground": [{"r": [60, 30, 61, 31], "c": "#e9dcc8"}], "arrive": {"start": {"at": [0, 0.8], "face": 0}}, "props": props, "taps": taps,
    "lamps": [{"at": [x, y, z], "r": r} for x, y, z, r in ((-32, 2.5, -3.6, 6.5), (-16.2, 1.2, -3, 5.5), (-1.5, 2, -2.6, 5), (8.9, 1, -2, 4.5), (18, 4.6, -2.6, 5), (28.6, TOP + 1.6, -3, 5.5))],
}
if __name__ == "__main__":
    head = {k: v for k, v in place.items() if k not in ("props", "taps", "ground")}; line = lambda l: "[\n" + ",\n".join(json.dumps(q, separators=(",", ":")) for q in l) + "\n]"
    open(f"{ROOT}/src/data/places/mt-geyser.json", "w").write(json.dumps(head)[:-1] + "".join(f',\n"{k}":{line(place[k])}' for k in ("ground", "props", "taps")) + "\n}\n")
