"""The garden valley of Lantern Bay with its tea house and hot springs: what can be tapped, where she can walk, where people arrive. What the valley looks like is in src/world/asia/garden/."""
import json, os
ROOT = os.path.join(os.path.dirname(__file__), "..")


def wall(l, x0, z0, x1, z1): l.append({"at": [round((x0 + x1) / 2, 2), round((z0 + z1) / 2, 2)], "block": [round(x1 - x0, 2), round(z1 - z0, 2)], "shadow": False, "parts": [{"s": "box", "d": [0.1, 0.1, 0.1], "p": [0, -1.4, 0], "c": "sand", "r": 0}]})
def tap(l, id, label, icon, x, z, box, act, stand=None, y=0, **k): l.append({"id": id, "label": label, **({"icon": icon} if icon else {}), "at": [x, y, z], "box": box, **({"stand": stand} if stand else {}), "act": act, **k})


def garden():
    taps, props = [], []
    # Everything at the back, then what stands in front of it.
    for r in ((-32, -14, -26.6, -2.3), (-23.4, -14, -21, -2.3), (-26.7, -14, -23.3, -4.35), (-21.1, -14, -13.6, -2.55), (-13.7, -14, -10.7, -4.6), (-10.8, -14, -9.1, -2.55), (-9.2, -14, -1.95, -3.75), (-2, -14, 0.5, -6.55), (0.45, -14, 10.25, -6.45), (0.45, -4.55, 10.25, -1.95), (10.2, -14, 11.8, -6.5), (11.75, -14, 15.45, -2.55), (15.4, -14, 18.65, -4.6), (18.6, -14, 24.1, -2.55), (24, -14, 25.4, -4.9), (25.3, -14, 34.2, -2.55), (34.1, -10.95, 35.45, -2.55), (37.35, -10.95, 47, -2.6), (34, -14, 47, -13.6), (43.2, -14, 47, -10.9)): wall(props, *r)
    tap(taps, "as-tea", "Tea house", "as-cup", -12.3, -5.1, [1.75, 2.3, 0.3], "go:as-tea.start", [-12.3, -4.2])
    tap(taps, "as-onsen", "Hot springs", "as-spring", 17, -5.05, [2.7, 2.5, 0.3], "go:as-onsen.start", [17, -4.15])
    tap(taps, "rake", "Rake the gravel", "ag-rake", -5.6, -6.1, [6.6, 0.3, 4], "rake", [-8.3, -3.2])
    tap(taps, "koi", "Feed the koi", "ag-koi", 4.75, -3.7, [4.4, 0.3, 2.6], "koi", [5.35, -5.45], y=-0.3)
    tap(taps, "dango", "Tea and dango", "ag-dango", -25, -4.7, [2.4, 0.8, 0.8], "dango", [-25, -3.7])
    tap(taps, "tok", "Water pipe", None, -22.6, -2.9, [0.9, 1.2, 0.8], "tok", [-22.6, -1.7])
    tap(taps, "home", "Garden house", "as-garden", 24.7, -5, [1.2, 2.2, 0.4], "home", [24.7, -4.1])
    tap(taps, "train", "Little train", "ag-train", 38.4, -13.2, [4, 2.4, 0.8], "train", [38.4, -12.3], y=1.55)
    tap(taps, "map", "Map", "map", 1.15, -1.5, [1.3, 1.5, 0.4], "sheet:map", [1.15, -0.7])
    props.append({"at": [1.15, -1.5], "ry": 0, "block": [1.2, 0.3], "parts": [{"s": "box", "d": [0.09, 1.15, 0.09], "p": [-0.5, 0, 0], "c": "#6b4538", "mir": "x"}, {"s": "box", "d": [1.2, 0.8, 0.07], "p": [0, 0.42, 0], "c": "#fff6ea"}, {"s": "box", "d": [1.06, 0.66, 0.03], "p": [0, 0.49, 0.04], "c": "#a9d98a"}, {"s": "ball", "d": [0.2, 0.13, 0.02], "p": [0.1, 0.68, 0.06], "c": "#5fc8d8", "n": 14}, {"s": "tube", "d": [0.02], "pts": [[-0.45, 0.6, 0.065], [-0.1, 0.85, 0.065], [0.42, 0.96, 0.065]], "c": "#c98a5e", "n": 6}, {"s": "ball", "d": [0.05, 0.05, 0.02], "p": [-0.3, 0.98, 0.07], "c": "#ff5f7a", "n": 8}, {"s": "box", "d": [1.4, 0.08, 0.3], "p": [0, 1.2, 0], "c": "#5f6680"}]})
    return {
        "id": "as-garden", "name": "Garden valley", "icon": "as-garden", "kind": "street", "area": [-31, -13.4, 46, 3.2],
        "view": {"tall": 7.6, "wide": 5.2, "pitch": 6, "y": 2.6, "portrait": {"tall": 8.7, "wide": 4.1, "pitch": 6, "y": 3.0}}, "sky": {"haze": [24, 300, 0.86], "horizon": -900, "far": 700, "sun": [0.2, 0.33]},
        "ground": [], "arrive": {"start": {"at": [3.4, 0.6], "face": 0}, "as-tea": {"at": [-12.3, -3.3], "face": 0}, "as-onsen": {"at": [17, -3.2], "face": 0}, "home": {"at": [24.7, -3.3], "face": 0}}, "props": props, "taps": taps,
        "lamps": [{"at": [x, 2, -2.2], "r": 4.5} for x in (-27.6, -21, -8.5, -1.3, 12.7, 24.4, 35.4, 38.7)] + [{"at": [17, 2.4, -3.4], "r": 5, "col": "#ffd08a"}, {"at": [-12.3, 2.2, -3.8], "r": 4.5, "col": "#ffd08a"}, {"at": [5.3, 2, -3], "r": 4.5, "col": "#ffd9b0"}],
    }


def tea():
    taps, props = [], []
    for r in ((-3.7, -2.9, -1.9, -1.82), (-1.05, -0.84, -0.38, -0.16), (-0.25, -0.62, 0.8, -0.1), (1.42, 0.36, 2.98, 1.14), (-3.4, 0.4, -1.65, 1.1)): wall(props, *r)
    tap(taps, "whisk", "Whisk the matcha", "as-cup", 0.12, -0.36, [1.1, 0.5, 0.6], "whisk", [0.12, -1.2])
    tap(taps, "sweets", "Make sweets", "ag-sweet", 2.2, 0.75, [1.5, 0.6, 0.72], "sweets", [2.2, -0.2])
    tap(taps, "branch", "One branch", "ag-branch", -2.75, -2.35, [1.5, 1.5, 0.8], "branch", [-2.3, -1.45])
    tap(taps, "porch", "Sit by the garden", "ag-cushion", 0.1, -2.85, [2.4, 1.3, 0.3], "porch", [0.1, -2.3])
    tap(taps, "bell", "Bell", None, 1.05, -2.72, [0.4, 0.8, 0.3], "bell", y=1.7)
    tap(taps, "door", "Go outside", "door", 2.85, -2.8, [1.15, 2.4, 0.25], "go:as-garden.as-tea", [2.85, -2.2])
    return {"id": "as-tea", "name": "Tea house", "icon": "as-cup", "kind": "room", "area": [-3.5, -2.7, 3.5, 2.8], "room": {"w": 7.4, "d": 5.8, "h": 3, "wall": "cream", "floor": "sand", "bare": True},
            "view": {"tall": 4, "wide": 4, "pitch": 7, "y": 1.35, "portrait": {"tall": 5.6, "wide": 2.6, "pitch": 7, "y": 1.75}}, "arrive": {"start": {"at": [2.6, -1.6], "face": 0}}, "props": props, "taps": taps,
            "lamps": [{"at": [-1.75, 3.1, 0.6], "r": 4.4, "col": "#ffd9a0", "always": True}, {"at": [1.9, 3.2, 0.3], "r": 4.4, "col": "#ffd9a0", "always": True}, {"at": [-0.72, 0.5, 0], "r": 1.7, "col": "#ff9a5a", "always": True}]}


def onsen():
    taps, props = [], []
    for r in ((-10.95, -3, -9.25, -2.4), (-8.45, -2.6, -7.35, -1.3), (-3.6, -3, -2.5, -2.15), (-4.7, -3, -3.65, -2.5), (-6.1, -0.42, -4.7, 1.65), (-1.5, -3, -1.3, -1.55), (0.35, -2.6, 3.45, -0.42), (5, -0.1, 5.7, 0.8), (4.3, -5, 13.6, -0.35), (-1.3, -5, 4.6, -2.75), (12.2, -1.6, 13, -0.9)): wall(props, *r)
    tap(taps, "robe", "Pick a robe", "ag-robe", -10.1, -2.7, [1.7, 1.7, 0.5], "robe", [-10, -1.9])
    tap(taps, "chair", "Massage chair", "ag-knead", -7.9, -2, [1, 1.4, 1], "chair", [-7.9, -0.9])
    tap(taps, "pingpong", "Table tennis", "ag-pong", -5.4, 0.6, [1.3, 0.95, 2], "pingpong", [-5.4, -0.9])
    tap(taps, "milk", "Cold milk", "ag-milk", -3.05, -2.5, [1.1, 2, 0.7], "milk", [-3, -1.5])
    tap(taps, "foot", "Foot bath", "ag-foot", 1.9, -1.05, [2.8, 0.7, 1.2], "foot", [1.9, 0.3])
    tap(taps, "pool", "Hot spring", "as-spring", 8.5, -2.4, [5, 0.9, 3], "pool", [8.5, 0.5])
    tap(taps, "door", "Go outside", "door", -12, -2.9, [1.5, 2.4, 0.25], "go:as-garden.as-onsen", [-12, -2.1])
    return {"id": "as-onsen", "name": "Hot springs", "icon": "as-spring", "kind": "room", "area": [-12.7, -2.8, 13, 3], "room": {"w": 27, "d": 6, "h": 3, "wall": "cream", "floor": "sand", "bare": True},
            "view": {"tall": 4.2, "wide": 4.4, "pitch": 9, "y": 1.3, "portrait": {"tall": 5.4, "wide": 2.6, "pitch": 10, "y": 1.55}}, "arrive": {"start": {"at": [-11.6, -1.4], "face": 0}}, "props": props, "taps": taps,
            "lamps": [{"at": [-9.6, 3, 0.6], "r": 4.6, "col": "#ffd9a0", "always": True}, {"at": [-6.4, 3, 0], "r": 4.6, "col": "#ffd9a0", "always": True}, {"at": [-3, 3, 0.4], "r": 4.4, "col": "#ffd9a0", "always": True}, {"at": [1.9, 1.9, -0.9], "r": 4.6, "col": "#ffbf78", "always": True}, {"at": [5.4, 0.9, -1.6], "r": 3.8, "col": "#ffbf78", "always": True}, {"at": [8.6, 1.5, -0.6], "r": 5, "col": "#ffb870", "always": True}, {"at": [11.6, 0.8, -0.9], "r": 3.8, "col": "#ffbf78", "always": True}]}


def save(place):
    head = {k: v for k, v in place.items() if k not in ("props", "taps", "ground")}; line = lambda l: "[\n" + ",\n".join(json.dumps(q, separators=(",", ":")) for q in l) + "\n]"
    open(f"{ROOT}/src/data/places/{place['id']}.json", "w").write(json.dumps(head)[:-1] + "".join(f',\n"{k}":{line(place[k])}' for k in ("ground", "props", "taps") if k in place) + "\n}\n")


if __name__ == "__main__":
    save(garden())
    save(tea())
    save(onsen())
