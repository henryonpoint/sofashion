"""The mountains west of Lantern Bay: what can be tapped, where she can walk, where people arrive. What it looks like is in src/world/asia/mountain/."""
import json, os
ROOT = os.path.join(os.path.dirname(__file__), "..")
taps, props = [], []


def tap(id, label, icon, x, z, box, act, stand=None, y=0, **k): taps.append({"id": id, "label": label, **({"icon": icon} if icon else {}), "at": [x, y, z], "box": box, **({"stand": stand} if stand else {}), "act": act, **k})
def wall(x0, z0, x1, z1): props.append({"at": [round((x0 + x1) / 2, 2), round((z0 + z1) / 2, 2)], "block": [round(x1 - x0, 2), round(z1 - z0, 2)], "shadow": False, "parts": [{"s": "box", "d": [0.1, 0.1, 0.1], "p": [0, -30, 0], "c": "sand", "r": 0}]})


# The tea and its hut, the fence of the dell, the lodge, the edge, the station.
wall(24.2, -8, 38, -3.1); wall(20.6, -8, 24.2, -4.6); wall(5.8, -8, 20.7, -4.0); wall(-4.2, -8, 5.4, -4.95); wall(-1.1, -5, 2.3, -4.0); wall(-8.0, -8, -4.4, -4.3); wall(-13.3, -8, -7.9, -6.15); wall(-14.4, -8, -13.1, -4.0)
for x in (-13.15, -8.05): wall(x - 0.12, -6.4, x + 0.12, -4.2)
for x in (-3.9, 5.1): wall(x - 0.25, -4.6, x + 0.25, -3.3)
for s in (-1, 1): wall(0.6 + s * 3 - 1.05, -4.5, 0.6 + s * 3 + 1.05, -3.95)
# The glass bridge, the steps, the pavilion and its benches.
wall(-27.2, -8, -14.4, -1.35); wall(-27.2, 1.15, -14.4, 4.4); wall(-28.8, -8, -27.2, -4.3); wall(-34.9, -8, -28.8, -3.4); wall(-34.9, 1.7, -28.8, 4.4); wall(-41.5, -8, -34.9, -3.7)
for dx, dz in ((1.25, 2.17), (2.5, 0), (1.25, -2.17), (-1.25, -2.17), (-2.5, 0), (-1.25, 2.17)): wall(-38 + dx - 0.16, -1.3 + dz - 0.16, -38 + dx + 0.16, -1.3 + dz + 0.16)
for s in (-1, 1): props.append({"at": [-38 + s * 1.85, -2.4], "ry": -s * 60, "block": [2.1, 0.5], "shadow": False, "parts": [{"s": "box", "d": [0.1, 0.1, 0.1], "p": [0, -30, 0], "c": "sand", "r": 0}]})
# The painting table, the lamps, the gate.
wall(-7.55, -3.75, -6.45, -3.2)
for x, z in ((6.6, -3.9), (20.9, -3.9), (-28.2, 2.6), (-13.9, 2.7), (-34.4, 2.2), (6.6, 3), (21, 3), (23.1, -2.6), (23.1, 3.1)): wall(x - 0.2, z - 0.2, x + 0.2, z + 0.2)

tap("map", "Map", "map", 33.7, -2.55, [1.3, 2, 0.4], "sheet:map", [33.5, -1.6])
props.append({"at": [33.7, -2.55], "ry": -10, "block": [1.2, 0.3], "parts": [{"s": "box", "d": [0.1, 1.9, 0.1], "p": [-0.6, 0, 0], "c": "#c9473f", "mir": "x"}, {"s": "box", "d": [1.36, 0.95, 0.07], "p": [0, 0.8, 0], "c": "#fff4e2"}, {"s": "box", "d": [1.2, 0.8, 0.03], "p": [0, 0.87, 0.04], "c": "#cfe8ee"}] + [{"s": "flat", "d": [w, h, 0.02], "p": [x, 0.87, 0.06], "c": c, "shape": "arch", "n": 5} for x, w, h, c in ((-0.36, 0.2, 0.5, "#8fc0b0"), (-0.08, 0.24, 0.66, "#6fa893"), (0.2, 0.18, 0.42, "#8fc0b0"), (0.42, 0.22, 0.56, "#7fb3a3"))] + [{"s": "ball", "d": [0.05, 0.05, 0.02], "p": [0.08, 1.3, 0.08], "c": "#ff5f7a", "n": 7}, {"s": "box", "d": [1.6, 0.09, 0.28], "p": [0, 1.86, 0], "c": "#4f7f86"}]})
tap("tea", "Pick tea", "am-leaf", 28.4, -3.5, [4.4, 0.95, 0.9], "tea", [28.4, -2.6])
tap("pandas", "Pandas", "am-panda", 13.4, -5.2, [11.4, 1.5, 1.7], "pandas", [13.4, -3.3], y=2.6)
tap("buns", "Warm buns", "am-bun", 0.6, -4.42, [3.2, 1.6, 0.8], "buns", [0.6, -3.5], y=0.24)
for i, s in enumerate((-1, 1)): tap(f"porch{i}", "Sit down", None, 0.6 + s * 3, -4.2, [2.1, 0.8, 0.6], "sit", [0.6 + s * 3, -3.4], y=0.24, seat={"p": [0.6 + s * 3, 0.76, -4.12], "ry": 0})
tap("ink", "Paint the view", "am-brush", -7, -3.5, [1.1, 1.6, 0.6], "ink", [-7, -2.6])
tap("cable", "Cable car", "am-cable", -10.6, -7.3, [2.6, 2.7, 1.8], "cable", [-10.6, -5.5])
tap("glass", "Glass bridge", "am-glass", -20.8, -0.1, [6, 0.12, 2.2], "glass", [-20.8, -0.1])
tap("pine", "Somebody in the pine", None, -13.0, -4.1, [1.2, 1.1, 0.9], "pine", [-13.5, -2.9], y=1.9)
tap("sunrise", "Part the clouds", "am-sun", -38, -3.7, [2.3, 2.3, 0.4], "sunrise", [-38, -2.6], y=4.2)
for i, s in enumerate((-1, 1)): tap(f"bench{i}", "Sit down", None, -38 + s * 1.85, -2.4, [2, 0.9, 0.6], "sit", [-38 + s * 0.9, -1.7], y=4.3, ry=-s * 60, seat={"p": [-38 + s * 1.78, 4.92, -2.34], "ry": -s * 50})
place = {
    "id": "as-mountain", "name": "Mountains", "icon": "as-peak", "kind": "street", "area": [-41, -7.4, 37, 4.2],
    "view": {"tall": 7.6, "wide": 5.2, "pitch": 7, "y": 2.75, "portrait": {"tall": 10.4, "wide": 4.9, "pitch": 8, "y": 3.7}}, "sky": {"haze": [24, 150, 0.8], "horizon": -900, "far": 1500, "sun": [0.24, 0.3]},
    "ground": [{"r": [60, 30, 61, 31], "c": "#e9dcc8"}], "arrive": {"start": {"at": [31.9, 0.4], "face": 0}}, "props": props, "taps": taps,
    "lamps": [{"at": [x, y, z], "r": r} for x, y, z, r in ((33.2, 2.2, -1.6, 5), (24.8, 2.2, -2.8, 5), (10.1, 2.2, -3, 5), (18.4, 2.2, -3, 5), (6.6, 1.4, -3.2, 3.6), (0.6, 2.4, -3.2, 6.5), (-10.6, 2.8, -4.2, 5), (-13.9, 1.4, 2.4, 4), (-20.8, 1.6, 0.4, 6), (-28.2, 1.4, 2.2, 4), (-38, 6.6, -1, 5.5))],
}
if __name__ == "__main__":
    head = {k: v for k, v in place.items() if k not in ("props", "taps", "ground")}; line = lambda l: "[\n" + ",\n".join(json.dumps(q, separators=(",", ":")) for q in l) + "\n]"
    open(f"{ROOT}/src/data/places/as-mountain.json", "w").write(json.dumps(head)[:-1] + "".join(f',\n"{k}":{line(place[k])}' for k in ("ground", "props", "taps")) + "\n}\n")
