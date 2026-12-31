"""Bison valley in Montana: what can be tapped, where she can walk, where people arrive. What it looks like is in src/world/montana/valley/."""
import json, os
ROOT = os.path.join(os.path.dirname(__file__), "..")
taps, props = [], []


def tap(id, label, icon, x, z, box, act, stand=None, y=0, **k): taps.append({"id": id, "label": label, **({"icon": icon} if icon else {}), "at": [x, y, z], "box": box, **({"stand": stand} if stand else {}), "act": act, **k})
def wall(x0, z0, x1, z1): props.append({"at": [round((x0 + x1) / 2, 2), round((z0 + z1) / 2, 2)], "block": [round(x1 - x0, 2), round(z1 - z0, 2)], "shadow": False, "parts": [{"s": "box", "d": [0.1, 0.1, 0.1], "p": [0, -30, 0], "c": "sand", "r": 0}]})


tap("map", "Map", "map", 2, -1.4, [0.8, 2, 0.4], "sheet:map", [2, -0.4])
place = {
    "id": "mt-valley", "name": "Bison valley", "icon": "mt-bison", "kind": "street", "area": [-26, -4.6, 40, 3.4],
    "view": {"tall": 7.8, "wide": 5.2, "pitch": 2.2, "y": 3.1, "portrait": {"tall": 10.6, "wide": 4.9, "pitch": 2.4, "y": 4.4}}, "sky": {"haze": [40, 420, 0.6], "horizon": -900, "far": 1500, "sun": [0.24, 0.3]},
    "ground": [{"r": [60, 30, 61, 31], "c": "#e9dcc8"}], "arrive": {"start": {"at": [0, 0.8], "face": 0}}, "props": props, "taps": taps, "lamps": [],
}
if __name__ == "__main__":
    head = {k: v for k, v in place.items() if k not in ("props", "taps", "ground")}; line = lambda l: "[\n" + ",\n".join(json.dumps(q, separators=(",", ":")) for q in l) + "\n]"
    open(f"{ROOT}/src/data/places/mt-valley.json", "w").write(json.dumps(head)[:-1] + "".join(f',\n"{k}":{line(place[k])}' for k in ("ground", "props", "taps")) + "\n}\n")
