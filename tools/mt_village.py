"""The village of Big Sky: what can be tapped, where she can walk, where people arrive. What it looks like is in src/world/montana/village/."""
import json, os
ROOT = os.path.join(os.path.dirname(__file__), "..")
taps, props = [], []


def tap(id, label, icon, x, z, box, act, stand=None, y=0, **k): taps.append({"id": id, "label": label, **({"icon": icon} if icon else {}), "at": [x, y, z], "box": box, **({"stand": stand} if stand else {}), "act": act, **k})
def wall(x0, z0, x1, z1): props.append({"at": [round((x0 + x1) / 2, 2), round((z0 + z1) / 2, 2)], "block": [round(x1 - x0, 2), round(z1 - z0, 2)], "shadow": False, "parts": [{"s": "box", "d": [0.1, 0.1, 0.1], "p": [0, -30, 0], "c": "sand", "r": 0}]})
def post(x, z, r=0.16): wall(x - r, z - r, x + r, z + r)


# Woods behind everything, the houses, and the way up to the big house between two low walls of stone.
wall(-38, -28, 10.3, -13.5); wall(13.7, -28, 39, -13.4); wall(-38, -14, -31.6, -4.6); wall(-31.6, -14, -1.3, -4.95); wall(-5.75, -4.95, -2.05, -4.35); wall(18.6, -13.5, 39, -5.3); wall(25.2, -5.4, 26.4, -4.5); wall(27.3, -13.5, 39, -4.6)
for s in (-1, 1): wall(12 + s * 1.9 - 0.36, -5.45, 12 + s * 1.9 + 0.36, -4.75)
# Posts of the covered walk, lamps, the clock, the poles with the lights.
for x in (-31.15, -28.75, -26.05, -23.6, -22.5, -20, -17.3, -15.9, -13.95, -11.65, -9.45): post(x, -3.12)
for x, z in ((-8.95, -2.5), (17.4, -3.6), (28.6, -3.2), (-34.2, -2.6), (-1.25, -4.15), (9.55, -4.15)): post(x, z)
post(9.75, -3.8, 0.3); wall(20.1, -1.1, 27.4, 0.7)
# Firewood on the porch, chairs with their little tables, the fire and its benches.
wall(-25.1, -4.95, -23.9, -4.35)
for i, x in enumerate((-29.4, -27.9, -26.4)):
    wall(x - 0.33, -4.95, x + 0.33, -4.0); tap(f"rock{i}", "Rock a little", "mv-chair" if i == 1 else None, x, -4.3, [0.75, 1.2, 0.8], "rock", [x, -3.55])
post(15.8, -8.4, 0.85); wall(14.95, -10.3, 16.65, -9.8); wall(13.95, -9.1, 14.6, -7.5); wall(16.9, -9.1, 17.55, -7.5)
for i, (x, z, r) in enumerate(((14.3, -8.3, 78), (15.8, -10, 0), (17.2, -8.3, -78))): tap(f"log{i}", "Sit by the fire", "t-fire" if i == 1 else None, x, z, [1.5, 0.7, 0.6], "sit", [[14.9, -7.0], [15.8, -7.1], [16.7, -7.0]][i], ry=r, seat={"p": [x, 0.62, z], "ry": r})

tap("map", "Map", "map", -6.22, -4.6, [0.72, 1.1, 0.2], "sheet:map", [-6.2, -3.6], y=1.05)
props.append({"at": [-6.22, -4.64], "parts": [{"s": "box", "d": [0.74, 1.06, 0.06], "p": [0, 1.05, 0], "c": "#7a4f35", "r": 0.02}, {"s": "box", "d": [0.62, 0.92, 0.03], "p": [0, 1.12, 0.03], "c": "#cfe4f6"}, {"s": "cyl", "d": [0.15, 0.012, 0.15], "p": [-0.14, 1.47, 0.046], "e": [-90, 0, 0], "c": "#8fb5dc", "n": 3}, {"s": "cyl", "d": [0.2, 0.012, 0.2], "p": [0.08, 1.51, 0.05], "e": [-90, 0, 0], "c": "#7f9fd0", "n": 3}, {"s": "tube", "d": [0.012], "pts": [[-0.24, 0.2, 0.05], [-0.1, 0.27, 0.05], [0.04, 0.17, 0.05], [0.22, 0.24, 0.05]], "p": [0, 1.05, 0], "c": "#e2574c", "n": 8}, {"s": "ball", "d": [0.035, 0.035, 0.02], "p": [0.04, 1.21, 0.055], "c": "#ff5a92"}]})
tap("passport", "Mountain passport", "mv-stamp", -7.7, -4.8, [1.6, 1.7, 0.3], "passport", [-7.7, -3.7], y=0.75)
tap("rink", "Skate", "mv-skate", 1.2, -5.4, [2.2, 0.5, 1.4], "rink", [1.2, -3.7])
tap("pie", "Pie and cocoa", "mv-pie", -3.9, -4.7, [3.4, 1.6, 0.8], "pie", [-3.9, -3.6])
tap("ride", "Sleigh ride", "mv-sleigh", 21.6, -0.2, [3.4, 1.7, 1.5], "ride", [21.6, 1.5])
tap("mt-outfit", "Boot shop", "mt-boot", -12.8, -4.85, [1.5, 2.4, 0.3], "go:mt-outfit.start", [-12.8, -3.9])
tap("home", "Mountain house", "home", 12, -28.35, [1.3, 2.5, 0.4], "home", [12, -25.3], y=2.72)
tap("owl", "Somebody up there", None, -21.7, -4.0, [0.8, 0.8, 0.6], "owl", [-21.4, -2.4], y=3.1)

place = {
    "id": "mt-village", "name": "Big Sky", "icon": "mt-lodge", "kind": "street", "area": [-36, -26.3, 29.6, 3.6],
    "view": {"tall": 7.6, "wide": 5.2, "pitch": 4, "y": 2.95, "portrait": {"tall": 10.4, "wide": 4.9, "pitch": 4, "y": 4.1}}, "sky": {"haze": [40, 420, 0.6], "horizon": -900, "far": 1500, "sun": [0.24, 0.3]},
    "ground": [{"r": [60, 30, 61, 31], "c": "#e9eef8"}], "arrive": {"start": {"at": [-2.1, 0.6], "face": 0}, "mt-outfit": {"at": [-12.8, -2.2], "face": 0}, "home": {"at": [12, -24.9], "face": 0}}, "props": props, "taps": taps,
    "lamps": [{"at": [x, y, z], "r": r} for x, y, z, r in ((-27.4, 2.3, -3.6, 6), (-20, 2.3, -3.4, 5), (-12.8, 2.4, -3.4, 6), (-4.4, 2.4, -3.4, 5.5), (2, 3, -6.5, 7), (8, 2.8, -5, 6.5), (12, 2, -5, 5), (15.8, 1, -8, 6), (17.4, 2.6, -3, 5), (23, 2.6, -4.4, 6.5), (12, 4.6, -24, 7), (12, 3, -14.5, 6))],
}
if __name__ == "__main__":
    head = {k: v for k, v in place.items() if k not in ("props", "taps", "ground")}; line = lambda l: "[\n" + ",\n".join(json.dumps(q, separators=(",", ":")) for q in l) + "\n]"
    open(f"{ROOT}/src/data/places/mt-village.json", "w").write(json.dumps(head)[:-1] + "".join(f',\n"{k}":{line(place[k])}' for k in ("ground", "props", "taps")) + "\n}\n")
