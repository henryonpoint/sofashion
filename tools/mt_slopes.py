"""The ski mountain in Montana: what can be tapped, where she can walk, where people arrive. What it looks like is in src/world/montana/slopes/."""
import json, os
ROOT = os.path.join(os.path.dirname(__file__), "..")
taps, props = [], []
UP = 5.4


def path(x):
    t = min(1, max(0, (-31 - x) / 24)); return UP * t * t * (3 - 2 * t)


def tap(id, label, icon, x, z, box, act, stand=None, y=0, **k): taps.append({"id": id, "label": label, **({"icon": icon} if icon else {}), "at": [x, round(y, 2), z], "box": box, **({"stand": stand} if stand else {}), "act": act, **k})
def wall(x0, z0, x1, z1): props.append({"at": [round((x0 + x1) / 2, 2), round((z0 + z1) / 2, 2)], "block": [round(x1 - x0, 2), round(z1 - z0, 2)], "shadow": False, "parts": [{"s": "box", "d": [0.1, 0.1, 0.1], "p": [0, -30, 0], "c": "sand", "r": 0}]})


# The map, the hut with its wood and little pine, the fire, the rack, the lift, the hill, the lookout.
wall(19.8, -6, 21.6, -3.1); wall(22.4, -6, 22.8, -2.0); wall(11.0, -6, 18.9, -4.1); wall(18.2, -4.2, 18.9, -3.3); wall(3.4, -6, 9.4, -3.9); wall(4.8, -4.0, 8.2, -2.05); wall(4.3, -2.6, 4.8, -2.1); wall(9.0, -1.3, 9.4, -0.9)
wall(-3.9, -6, 1.1, -4.2); wall(-5.1, -6, -4.5, -3.0); wall(-13.0, -6, -7.0, -4.5); wall(-15.4, -6, -15.0, -3.7); wall(9.7, -6, 10.1, -3.7); wall(-5.8, -6, -5.4, -3.7)
wall(-18.2, -6, -16.8, -4.0); wall(-28.8, -6, -27.4, -4.3); wall(-24.5, -6, -20.9, -3.9); wall(-31.2, -6, -30.8, -3.0)
for x in (-36, -44, -52): wall(x - 0.2, -6, x + 0.2, -3.1)
wall(-62.6, -6, -54.4, -4.05); wall(-58.0, -4.1, -55.6, -2.8); wall(-61.4, -4.1, -60.6, -3.5); wall(-63, -4, -61.9, -0.8); wall(-55.0, -4.1, -54.7, -0.8)

tap("map", "Map", "map", 20.7, -3.4, [1.6, 2, 0.4], "sheet:map", [20.7, -2.4])
tap("cocoa", "Cocoa bar", "ms-cocoa", 14.2, -4.6, [4, 1.7, 0.8], "cocoa", [14.2, -3.3], y=0.6)
tap("porch", "Sit down", None, 17.2, -4.3, [1.4, 0.8, 0.5], "sit", [17.1, -3.3], y=0.06, seat={"p": [17.0, 0.56, -4.2], "ry": 0})
tap("smores", "S'mores", "ms-smore", 6.3, -2.7, [2.6, 1.1, 1.6], "smores", [6.3, -1.4])
for s, act, label, icon in ((["winter", "spring"], "gear", "Skis and boards", "ms-ski"), (["summer", "autumn"], "gear", "Helmets", "ms-helmet")): tap("gear" if s[0] == "winter" else "helmets", label, icon, -1.4, -4.9, [4.2, 2, 0.8], act, [-0.6, -3.4], season=s)
tap("lift", "Chairlift", "ms-chair", -10, -5.9, [4.4, 3, 1.4], "lift", [-10, -3.7])
tap("tube", "Tubing hill", "ms-tube", -22.7, -6.2, [6, 1.6, 2.6], "tube", [-22.7, -3.2], season=["winter"])
tap("zip", "Zip line", "ms-zip", -22.7, -5.6, [3, 4, 2.6], "zip", [-22.7, -3.2], season=["spring", "summer", "autumn"])
for i, (x, z, label, icon) in enumerate(((-36, -2.3, "Lupine", "ms-lupine"), (-41.5, -2.5, "Paintbrush", "ms-brushf"), (-47, -2.3, "Balsamroot", "ms-balsam"), (-52.2, -2.6, "Aster", "ms-aster"))): tap(f"bloom{i}", label, icon, x + (0.7 if i in (0, 3) else 0), z, [1.4, 0.8, 0.8], f"bloom{i}", [x + 0.5, -1.4], y=path(x), season=["spring", "summer", "autumn"])
tap("glasses", "Look far away", "ms-look", -61, -3.8, [0.7, 1.5, 0.6], "glasses", [-61, -2.9], y=UP)
tap("rest", "Sit down", None, -56.8, -3.1, [1.9, 0.9, 0.5], "sit", [-56.8, -2.2], y=UP, seat={"p": [-57.1, UP + 0.6, -3.02], "ry": 0})
tap("view", "Mountain photo", "camera", -59.3, -4.3, [2.2, 1.3, 0.3], "view", [-59.3, -3.2], y=UP)

place = {
    "id": "mt-slopes", "name": "Lone Peak", "icon": "mt-ski", "kind": "street", "area": [-63, -5, 26, 4],
    "view": {"tall": 7.4, "wide": 5.2, "pitch": 2.4, "y": 2.9, "portrait": {"tall": 10, "wide": 4.9, "pitch": 2.6, "y": 4.1}}, "sky": {"haze": [40, 420, 0.6], "horizon": -900, "far": 1500, "sun": [0.26, 0.36]},
    "ground": [{"r": [80, 30, 81, 31], "c": "#e9f0fa"}], "arrive": {"start": {"at": [18.4, 0.8], "face": 0}}, "props": props, "taps": taps,
    "lamps": [{"at": [x, round(y, 2), z], "r": r} for x, y, z, r in ((20.9, 2.0, -2.2, 4), (14.6, 2.2, -2.6, 6.5), (6.3, 1.2, -1.8, 6), (-1.4, 2.1, -3.2, 5), (-10, 2.6, -3.6, 6), (-22.7, 2.4, -3.6, 5), (-15.2, 1.8, -3.2, 4), (-31, 2, -2.6, 4), (-36, path(-36) + 1.9, -2.6, 4), (-44, path(-44) + 1.9, -2.6, 4), (-52, path(-52) + 1.9, -2.6, 4), (-58.5, UP + 2, -2.4, 6))],
}
if __name__ == "__main__":
    head = {k: v for k, v in place.items() if k not in ("props", "taps", "ground")}; line = lambda l: "[\n" + ",\n".join(json.dumps(q, separators=(",", ":")) for q in l) + "\n]"
    open(f"{ROOT}/src/data/places/mt-slopes.json", "w").write(json.dumps(head)[:-1] + "".join(f',\n"{k}":{line(place[k])}' for k in ("ground", "props", "taps")) + "\n}\n")
