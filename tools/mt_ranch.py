"""The river ranch under the mountains: what can be tapped, where she can walk, where people arrive. What it looks like is in src/world/montana/ranch/."""
import json, os
ROOT = os.path.join(os.path.dirname(__file__), "..")
taps, props = [], []


def tap(id, label, icon, x, z, box, act, stand=None, y=0, **k): taps.append({"id": id, "label": label, **({"icon": icon} if icon else {}), "at": [x, y, z], "box": box, **({"stand": stand} if stand else {}), "act": act, **k})
def wall(x0, z0, x1, z1): props.append({"at": [round((x0 + x1) / 2, 2), round((z0 + z1) / 2, 2)], "block": [round(x1 - x0, 2), round(z1 - z0, 2)], "shadow": False, "parts": [{"s": "box", "d": [0.1, 0.1, 0.1], "p": [0, -30, 0], "c": "sand", "r": 0}]})


# West of the barn, the barn with its open front, the corral, the calves, the hens, the house, the fire, the landing, the bay.
wall(-43, -12, -32.4, -4.4); wall(-39.8, -4.4, -36.2, -1.7); wall(-35.4, -4.4, -34.6, -3.5)
wall(-32.6, -12, -31.4, -4.2); wall(-32.4, -4.6, -30.0, -3.0); wall(-24.0, -4.6, -21.4, -4.0); wall(-22.6, -12, -21.4, -4.2); wall(-32.6, -12, -21.4, -10.2); wall(-31, -7.8, -30.4, -6.4); wall(-23.6, -7.8, -23, -6.4)
wall(-21.5, -12, -11, -3.8); wall(-18.4, -3.9, -13.2, -1.9); wall(-11.2, -12, -4.0, -3.4); wall(-4.1, -12, 0.0, -3.5); wall(0, -12, 6, -6.6)
wall(6, -12, 13, -4.9); wall(7.8, -3.5, 9.4, -1.9); wall(10.9, -4.6, 12.5, -3.6); wall(5.0, -5, 6.3, -4.0)
wall(12.3, -4.2, 14.7, -3.4); wall(12.9, -12, 14.85, -4.2); wall(17.15, -12, 23.0, -4.0); wall(14.8, -12, 17.2, -7.5); wall(23, -12, 27, -4.6); wall(26.4, -12, 36, -0.7)
for s in (-1, 1): props.append({"at": [8.6 + s * 2.0, -3.2], "ry": -s * 68, "block": [1.7, 0.5], "shadow": False, "parts": [{"s": "box", "d": [0.1, 0.1, 0.1], "p": [0, -30, 0], "c": "sand", "r": 0}]})
wall(7.4, -4.9, 9.8, -4.4)

props.append({"at": [3.1, -2.3], "ry": -8, "block": [1.4, 0.3], "parts": [{"s": "cyl", "d": [0.075, 2.0], "p": [-0.68, 0, 0], "c": "#b98a60", "n": 8, "mir": "x"}, {"s": "box", "d": [1.42, 0.98, 0.07], "p": [0, 0.82, 0], "c": "#c9935f"}, {"s": "box", "d": [1.26, 0.82, 0.03], "p": [0, 0.9, 0.04], "c": "#fff4e2"}, {"s": "flat", "d": [0.5, 0.5, 0.02], "p": [-0.22, 1.0, 0.06], "c": "#8f93b4", "shape": "tri", "n": 3, "e": [0, 0, 180]}, {"s": "flat", "d": [0.2, 0.2, 0.02], "p": [-0.22, 1.28, 0.075], "c": "#ffffff", "shape": "tri", "n": 3, "e": [0, 0, 180]}, {"s": "flat", "d": [0.4, 0.36, 0.02], "p": [0.22, 0.98, 0.066], "c": "#7fae78", "shape": "tri", "n": 3, "e": [0, 0, 180]}, {"s": "tube", "d": [0.03], "pts": [[-0.58, 0.96, 0.08], [-0.2, 1.0, 0.08], [0.15, 0.93, 0.08], [0.58, 0.99, 0.08]], "c": "#4fb9c4", "n": 6}, {"s": "ball", "d": [0.05, 0.05, 0.02], "p": [0.1, 1.42, 0.08], "c": "#e2574c", "n": 7}, {"s": "box", "d": [1.7, 0.09, 0.3], "p": [0, 1.86, 0], "c": "#8a5f48", "r": 0.02}]})
tap("map", "Map", "map", 3.1, -2.3, [1.4, 2, 0.4], "sheet:map", [3.0, -1.4])
tap("stars", "Stargaze", "mr-stars", -38, -2.9, [3.6, 0.5, 2.5], "stars", [-38, -0.9])
tap("dance", "Barn dance", "mr-dance", -27, -8.6, [4.2, 2.6, 2.2], "dance", [-27, -6.4])
tap("ride", "Trail ride", "mr-ride", -15.8, -2.6, [2.8, 2.3, 0.9], "ride", [-15.4, -1.4])
tap("calves", "Calves", "mr-calf", -7.6, -4.6, [4.8, 1.3, 1.6], "calves", [-7.6, -2.8])
tap("hens", "Hens", "mr-egg", -1.6, -4.7, [2.2, 2, 1.0], "hens", [-1.2, -2.6])
tap("dog", "Ranch dog", "mr-dog", 0.95, -3.35, [1.0, 0.9, 0.8], "dog", [0.4, -2.0])
tap("supper", "Campfire supper", "mr-pan", 8.6, -2.7, [1.6, 1.9, 1.4], "supper", [8.6, -1.4])
for i, s in enumerate((-1, 1)): tap(f"log{i}", "Sit down", None, 8.6 + s * 2.0, -3.2, [0.9, 0.7, 1.5], "sit", [8.6 + s * 1.5, -1.9], seat={"p": [8.6 + s * 1.95, 0.44, -3.15], "ry": -s * 48})
for i, (x, z) in enumerate(((-18.3, -2.1), (18.7, -4.4))): tap(f"hand{i}", "Say hello", None, x, z, [0.8, 1.8, 0.7], f"hand{i}", [x + 0.9, z + 0.9])
tap("raft", "Rafting", "mr-raft", 16, -6.2, [2.2, 1.0, 2.4], "raft", [16, -5.4])
tap("fish", "Fly fishing", "mr-fish", 25.7, -2.5, [1.4, 1.6, 1.2], "fish", [25.4, -2.0])
place = {
    "id": "mt-ranch", "name": "River ranch", "icon": "mt-barn", "kind": "street", "area": [-42, -10.4, 34, 4.2],
    "view": {"tall": 7.6, "wide": 5.2, "pitch": 5, "y": 2.75, "portrait": {"tall": 10.4, "wide": 4.9, "pitch": 6, "y": 3.7}}, "sky": {"haze": [40, 420, 0.62], "horizon": -900, "far": 1500, "sun": [0.24, 0.3]},
    "ground": [{"r": [160, 60, 161, 61], "c": "#cfe0a8"}], "arrive": {"start": {"at": [0, 0.8], "face": 0}, "ride": {"at": [-14.2, 0.6], "face": 0}, "dock": {"at": [16, -2.6], "face": 0}}, "props": props, "taps": taps,
    "lamps": [{"at": [x, y, z], "r": r} for x, y, z, r in ((-38, 1.4, -2.2, 5), (-27, 3.4, -2.8, 8), (-27, 3.2, -8.6, 7), (-15.8, 2.6, -1.6, 5), (-1.6, 1.8, -3.6, 4.5), (2.6, 2.2, -6.2, 6), (8.6, 1.3, -1.0, 6.5), (11.4, 1.6, -3.4, 4), (15, 2.4, -3, 5), (25, 2.2, -1.6, 5))],
}
if __name__ == "__main__":
    head = {k: v for k, v in place.items() if k not in ("props", "taps", "ground")}; line = lambda l: "[\n" + ",\n".join(json.dumps(q, separators=(",", ":")) for q in l) + "\n]"
    open(f"{ROOT}/src/data/places/mt-ranch.json", "w").write(json.dumps(head)[:-1] + "".join(f',\n"{k}":{line(place[k])}' for k in ("ground", "props", "taps")) + "\n}\n")
# The trail ride is open country: everything in it is built by code.
json.dump({"id": "mt-ride", "name": "Trail ride", "icon": "mr-ride", "kind": "street", "area": [-4, -4, 4, 4], "view": {"tall": 6}, "sky": {"haze": [38, 62, 0.92], "horizon": -900}, "arrive": {"start": {"at": [0, 0]}}, "ground": [], "props": [], "taps": []}, open("src/data/places/mt-ride.json", "w"))
