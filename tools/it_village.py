"""The harbor square by the sea in Italy: what can be tapped, where she can walk, where people arrive. What it looks like is in src/world/italy/bay.ts."""
import json, os
ROOT = os.path.join(os.path.dirname(__file__), "..")
taps, props = [], []


def tap(id, label, icon, x, z, box, act, stand=None, y=0, **k): taps.append({"id": id, "label": label, **({"icon": icon} if icon else {}), "at": [x, y, z], "box": box, **({"stand": stand} if stand else {}), "act": act, **k})
def wall(x0, z0, x1, z1): props.append({"at": [round((x0 + x1) / 2, 2), round((z0 + z1) / 2, 2)], "block": [round(x1 - x0, 2), round(z1 - z0, 2)], "shadow": False, "parts": [{"s": "box", "d": [0.1, 0.1, 0.1], "p": [0, -1.4, 0], "c": "sand", "r": 0}]})


# The shops, the quay beside the pier, and the open water.
wall(-28, -13, 14, -4.75); wall(13.9, -13, 18.35, -4.1); wall(20.05, -13, 40, -4.2)
# Counters, racks, tables, pots.
for r in ((-24.7, -4.3, -21.5, -3.1), (-15.2, -4.3, -13.2, -3.5), (-12.6, -4.6, -11.3, -3.5), (-16.8, -4.4, -16, -3.6), (-9.9, -4.4, -6.9, -3.4), (-6.7, -4.3, -5.9, -3.5), (-3.2, -3.5, -2, -2.3), (-0.2, -3.3, 1, -2.1), (4.95, -3.15, 8.25, 0.15), (15.1, -3.7, 17.9, -2.7), (3.1, -4.8, 3.9, -4), (25.7, -0.9, 26.3, -0.3), (29.3, -1.3, 29.9, -0.7), (32.8, -0.9, 33.4, -0.3)): wall(*r)
for x, z in ((26, -0.1), (29.6, -0.5), (33.1, -0.1)):
    for s in (-1, 1): wall(x + s * 0.95 - 0.45, z - 0.9, x + s * 0.95 + 0.45, z + 0.95)
tap("gelato", "Gelato", "i-gelato", -23.1, -3.7, [3, 1.7, 1], "gelato", [-23.1, -2.6])
tap("dresses", "Italian clothes", "i-dress", -14.2, -3.9, [1.9, 1.7, 0.6], "dresses", [-14.2, -3.0])
tap("sandals", "Sandals", "i-sandal", -11.95, -4.05, [1.2, 1.2, 0.9], "sandals", [-11.95, -2.9])
tap("hats", "Hats", None, -16.4, -4, [0.9, 1.9, 0.7], "hats", [-16.4, -3.1])
tap("plates", "Paint a plate", "i-plate", -8.5, -3.9, [2.6, 1.7, 0.8], "plates", [-8.5, -2.9])
tap("lunch", "Lunch", "i-pasta", -2.6, -2.9, [1.3, 1.3, 1.3], "lunch", [-2.6, -1.6])
tap("music", "Music", "music", 3.0, -2.9, [0.8, 1.6, 0.8], "music", [3.4, -1.4])
tap("fountain", "Make a wish", "i-fountain", 6.6, -1.5, [3.2, 2.2, 3.2], "fountain", [6.6, 0.7])
tap("home", "White villa", "h-riviera", 9.1, -4.95, [1.9, 2.7, 0.5], "home", [9.05, -3.3])
tap("bells", "Bells", None, 9.2, -33, [9, 14, 11], "bells", [8.9, -0.6], y=7.4)
tap("row", "Row a boat", "i-boat", 20.9, -9, [1.8, 1.4, 5], "row", [19.6, -8.6], y=-0.9)
tap("nets", "Fish crates", None, 16.4, -3.2, [2.6, 0.9, 0.8], "nets", [16.4, -2.1])
tap("swim", "Swim", "i-swim", 30, -6.2, [11, 0.5, 3.4], "swim", [31.4, -3.5], y=-1)
for i, (x, z) in enumerate(((26, -0.6), (29.6, -1.0), (33.1, -0.6))): tap(f"bed{i}", "Lie down", "i-bed" if i == 1 else None, x + 0.95, z + 0.5, [0.8, 0.9, 1.9], "bed", [x + 0.95, z + 1.75])
tap("stones", "Skip stones", "i-stone", 35.6, -2.6, [1.4, 0.4, 1.2], "stones", [35.2, -3.3], y=-0.5)
tap("map", "Map", "map", 14.6, 0.6, [1.4, 2, 0.4], "sheet:map", [14.6, 1.6])
props.append({"at": [14.6, 0.6], "ry": -14, "block": [1.3, 0.3], "parts": [{"s": "box", "d": [0.09, 1.9, 0.09], "p": [-0.62, 0, 0], "c": "#3f8fb8", "mir": "x"}, {"s": "box", "d": [1.4, 1, 0.07], "p": [0, 0.8, 0], "c": "#fff6ea"}, {"s": "box", "d": [1.24, 0.84, 0.03], "p": [0, 0.88, 0.04], "c": "#5fc8d8"}, {"s": "flat", "d": [0.7, 0.84, 0.02], "p": [-0.27, 0.88, 0.055], "c": "#9fd08a", "shape": "arch", "n": 5}, {"s": "ball", "d": [0.05, 0.05, 0.02], "p": [-0.2, 1.2, 0.07], "c": "#ff5f7a", "n": 7}, {"s": "ball", "d": [0.05, 0.05, 0.02], "p": [0.02, 1.02, 0.07], "c": "#ffd21f", "n": 7}, {"s": "box", "d": [1.5, 0.08, 0.2], "p": [0, 1.86, 0], "c": "#ffd21f"}]})
place = {
    "id": "it-village", "name": "Amalfi village", "icon": "i-village", "kind": "street", "area": [-27, -12.4, 37, 4.2],
    "view": {"tall": 7.6, "wide": 5.2, "pitch": 7, "y": 2.75, "portrait": {"tall": 10.4, "wide": 4.9, "pitch": 8, "y": 3.7}}, "sky": {"haze": [40, 190, 0.5], "horizon": -900, "far": 1500, "sun": [0.24, 0.3]},
    "ground": [{"r": [-70, -9.4, 13.7, 30], "c": "#f3e2c2"}, {"r": [13.6, -4.4, 23.8, 30], "c": "#f3e2c2"}, {"r": [-70, -5.2, 23.7, -4.7], "c": "#e6cfa6"}, {"r": [-70, 4.7, 23.7, 5.2], "c": "#e6cfa6"}, {"r": [23.6, 5, 60, 30], "c": "#efdcbc"}] + [{"r": [x, -4.7, x + 0.34, 4.7], "c": "#ead5ae"} for x in range(-30, 23, 4)],
    "arrive": {"start": {"at": [18.6, 0.8], "face": 0}, "it-drive": {"at": [12.6, -0.6], "face": 0}, "home": {"at": [9.05, -2.9], "face": 0}}, "props": props, "taps": taps,
    "lamps": [{"at": [x, 2.9, -2.6], "r": 5} for x in (-22.4, -14.9, -7.8, -0.8, 13.6)] + [{"at": [23.4, 3, -3], "r": 5}],
}
if __name__ == "__main__":
    head = {k: v for k, v in place.items() if k not in ("props", "taps", "ground")}; line = lambda l: "[\n" + ",\n".join(json.dumps(q, separators=(",", ":")) for q in l) + "\n]"
    open(f"{ROOT}/src/data/places/it-village.json", "w").write(json.dumps(head)[:-1] + "".join(f',\n"{k}":{line(place[k])}' for k in ("ground", "props", "taps")) + "\n}\n")
