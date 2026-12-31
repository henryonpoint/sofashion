"""The boot shop of Big Sky: timber walls, boots on boards, hats on pegs, jackets on a rail, a big mirror. Run it alone: python3 tools/mt_outfit.py
The boots and hats themselves, the mirror and what she does here are in src/places/mt-outfit.ts and src/world/montana/village/shop.ts."""
import math, os
import townkit
from townkit import *

props, taps = [], []
def put(parts, at=(0, 0), **k): props.append(prop(parts, at=at, **k))
def quiet(parts, at=(0, 0), **k): props.append(prop(parts, at=at, block=False, shadow=False, **k))
def tap(id, label, icon, x, z, box, act, stand=None, y=0, **k): taps.append({"id": id, "label": label, **({"icon": icon} if icon else {}), "at": [x, y, z], "box": box, **({"stand": stand} if stand else {}), "act": act, **k})
W, DP, HH, TOP = 9.8, 5.8, 3.2, 4.1; Z = -DP / 2
OAK, HONEY, DARK, IRON, CREAM, GREEN, BRASS = "#b98552", "#d3a066", "#6d4630", "#3a3640", "#f6ead6", "#47705a", "#d9a94a"

# ---------- walls: boards below, plaster above, beams ----------
low = [B(W, 0.95, 0.05, 0, 0, Z + 0.025, "#c08e5c")]
low += [B(0.012, 0.93, 0.02, -W / 2 + 0.24 + i * 0.35, 0.01, Z + 0.052, "#9b6d43") for i in range(int(W / 0.35)) if not -4.55 < -W / 2 + 0.24 + i * 0.35 < -3.2]
low += [B(W, 0.07, 0.09, 0, 0.95, Z + 0.045, DARK), B(W, 0.12, 0.07, 0, 0, Z + 0.04, DARK), B(W, 0.2, 0.16, 0, HH - 0.2, Z + 0.08, OAK, f="woodx")]
for x in (-3.15, -1.42, 1.42, 2.72, 4.82): low.append(B(0.15, TOP - 0.16, 0.15, x, 0, Z + 0.075, OAK, f="woody"))
for x in (-3.15, 1.42, 4.82):
    for s in ((1,) if x < 0 else (-1,)): low.append(T(0.05, [[x, 2.52, Z + 0.12], [x + s * 0.46, HH - 0.2, Z + 0.12]], OAK, n=2))
low += [B(W, 0.16, 0.16, 0, TOP - 0.16, Z + 0.08, OAK, f="woodx")]
# up under the roof: snowshoes, a pair of old wooden skis, hat boxes on the beam, two round windows
for s in (-1, 1): low += [B(0.09, 1.9, 0.025, 0, 3.1, 0, "#c9504a" if s > 0 else "#d8a860", r=0.01) | {"p": [-2.28 + s * 0.42, 3.24 + 0.02, Z + 0.06 + s * 0.02], "e": [0, 0, s * 58], "d": [0.09, 1.0, 0.025]}]
for x, c, r in ((-0.75, "#47705a", 0.2), (-0.3, "#c9504a", 0.17), (0.15, "#e8cfa6", 0.21), (0.62, "#4f6b8c", 0.17)): low += [C(r, 0.2, x, HH, Z + 0.24, c, n=16), C(r + 0.012, 0.05, x, HH + 0.2, Z + 0.24, CREAM, n=16)]
low += [B(1.9, 0.05, 0.42, -0.06, HH - 0.045, Z + 0.24, DARK)]
for x in (2.07, 3.76): low += [C(0.3, 0.05, x, 3.6, Z + 0.02, DARK, n=20, e=[90, 0, 0]), C(0.24, 0.02, x, 3.6, Z + 0.065, "#cfe6f5", n=20, e=[90, 0, 0], g="glow"), B(0.03, 0.48, 0.02, x, 3.36, Z + 0.085, DARK), B(0.48, 0.03, 0.02, x, 3.585, Z + 0.087, DARK)]
quiet(low)
# the door: green, with a window that shows the street
quiet([B(1.24, 2.3, 0.06, -3.9, 0, Z + 0.06, DARK), B(1.02, 2.16, 0.06, -3.9, 0.02, Z + 0.09, GREEN), B(0.74, 0.96, 0.03, -3.9, 1.02, Z + 0.125, "#cfe6f5", g="glow"), B(0.035, 0.96, 0.03, -3.9, 1.02, Z + 0.14, GREEN), B(0.74, 0.035, 0.03, -3.9, 1.48, Z + 0.142, GREEN), B(0.7, 0.62, 0.03, -3.9, 0.2, Z + 0.12, "#3b604c", r=0.01), S(0.035, 0.035, 0.035, -3.5, 0.98, Z + 0.16, BRASS, n=10), O(0.17, 0.035, -3.9, 2.52, Z + 0.1, "#5c8a68", n=14), S(0.04, 0.04, 0.03, -3.9, 2.32, Z + 0.13, "#d8463f", n=8)])
put([B(1.3, 0.025, 0.62, 0, 0, 0, "#7d6a58", r=0.01), B(1.16, 0.03, 0.48, 0, 0, 0, "#a08a72", r=0.01)], at=(-3.9, -2.2), block=False, shadow=False)

# ---------- jackets on a rail between two logs ----------
rail = [C(0.022, 1.36, -0.68, 1.66, 0, IRON, e=[0, 0, -90], n=8)]
for s in (-1, 1): rail += [C(0.055, 1.74, s * 0.7, 0, 0, HONEY, n=9), B(0.12, 0.06, 0.62, s * 0.7, 0, 0, DARK, r=0.01)]
rail += [B(1.36, 0.05, 0.3, 0, 0.2, 0, OAK, r=0.01)]
for i, (c, t, l) in enumerate((("#b98552", "#f3e6d0", 0.66), ("#4f6b8c", "#e8e2d6", 0.6), ("#8c3b36", "#f0dcc4", 0.7), ("#5a7560", "#efe4cf", 0.62), ("#d9b98a", "#fff6e8", 0.68), ("#3e4458", "#c9c3bb", 0.64))):
    x = -0.52 + i * 0.205; y = 1.56
    rail += [B(0.13, l, 0.44, x, y - l, 0, c, r=0.045), B(0.15, 0.11, 0.3, x, y - 0.1, 0, t, r=0.05), B(0.145, 0.05, 0.45, x, y - l, 0, t, r=0.02), *[B(0.1, l * 0.84, 0.11, x, y - l * 0.92, s * 0.255, c, r=0.045) for s in (-1, 1)], O(0.03, 0.007, x, 1.69, 0, IRON, n=8, e=[0, 90, 0])]
put(rail, at=(-2.28, -2.4), id="rail")

# ---------- boards for boots, with small lamps over them ----------
shelf = [B(2.5, 2.04, 0.04, 0, 0.42, -0.19, "#a9764a", f="woodx")]
for y in (0.42, 1.06, 1.7): shelf += [B(2.56, 0.055, 0.44, 0, y, 0, HONEY, f="woodx"), B(2.56, 0.03, 0.03, 0, y + 0.012, 0.225, DARK)]
shelf += [B(0.07, 2.12, 0.44, s * 1.27, 0.4, 0, OAK, f="woody") for s in (-1, 1)] + [B(2.66, 0.08, 0.5, 0, 2.46, 0, OAK, f="woodx")]
for x in (-0.8, 0, 0.8): shelf += [B(0.34, 0.025, 0.06, x, 2.43, 0.15, "#ffe7b8", g="glow")]
shelf += [B(2.4, 0.36, 0.42, 0, 0.02, 0, "#a9764a", r=0.01)] + [q for x in (-0.8, 0, 0.8) for q in (B(0.72, 0.27, 0.02, x, 0.065, 0.215, HONEY, r=0.006), S(0.022, 0.022, 0.022, x, 0.18, 0.235, BRASS, n=8))]
put(shelf, at=(0, -2.66))

# ---------- the frame of the mirror; its glass is made in code ----------
frame = [B(1.2, 0.1, 0.12, 0, 0.12, 0, HONEY, f="woodx"), B(1.2, 0.12, 0.12, 0, 2.38, 0, HONEY, f="woodx")] + [B(0.1, 2.36, 0.12, s * 0.54, 0.12, 0, HONEY, f="woody") for s in (-1, 1)]
frame += [S(0.022, 0.022, 0.014, s * 0.54, y, 0.065, IRON, n=7) for s in (-1, 1) for y in (0.17, 2.44)]
quiet(frame, at=(2.07, Z + 0.09))

# ---------- the hat bench: pegs above, a stand and a small steamer ----------
hats = [B(1.9, 0.14, 0.05, 0, y, -0.19, HONEY, f="woodx") for y in (1.62, 2.2)] + [C(0.02, 0.13, x, y + 0.07, -0.17, DARK, e=[90, 0, 0], n=8) for y in (1.62, 2.2) for x in (-0.6, 0, 0.6)]
hats += [B(1.9, 0.07, 0.62, 0, 0.86, 0.06, HONEY, r=0.015, f="woodx"), B(1.78, 0.84, 0.5, 0, 0.02, 0.05, "#a9764a", r=0.01)] + [B(0.54, 0.7, 0.02, x, 0.09, 0.305, OAK, r=0.008) for x in (-0.6, 0, 0.6)] + [S(0.022, 0.022, 0.022, x, 0.68, 0.325, BRASS, n=8) for x in (-0.6, 0, 0.6)]
hats += [C(0.11, 0.03, -0.45, 0.93, 0.08, DARK, n=16), C(0.028, 0.2, -0.45, 0.95, 0.08, DARK, n=8)]
hats += [S(0.14, 0.12, 0.13, 0.55, 0.92, 0.04, "#c77f4a", n=14, f="gloss"), C(0.05, 0.03, 0.55, 1.13, 0.04, IRON, n=12), T(0.02, [[0.43, 1.04, 0.05], [0.33, 1.1, 0.06], [0.24, 1.18, 0.07]], "#c77f4a", n=6), T(0.012, [[0.64, 1.1, 0.04], [0.72, 1.17, 0.04], [0.68, 1.02, 0.04]], IRON, n=6), C(0.1, 0.015, 0.55, 0.925, 0.04, IRON, n=14)]
hats += [B(0.2, 0.05, 0.09, 0.08, 0.93, 0.2, DARK, r=0.02), B(0.18, 0.03, 0.07, 0.08, 0.905, 0.2, "#e6cfa6", r=0.008)]
put(hats, at=(3.76, -2.62), id="hats")

# ---------- in the room: a rug with stripes, a bench to sit on, the little stove, a till, a fir in a basket ----------
rug = [B(2.9, 0.014, 1.5, 0, 0, 0, "#b5483f", r=0.006)] + [B(2.9, 0.017, w, 0, 0, z, c) for z, w, c in ((-0.6, 0.07, CREAM), (-0.42, 0.1, GREEN), (0.42, 0.1, GREEN), (0.6, 0.07, CREAM), (0, 0.16, "#e8b872"))] + [B(0.012, 0.01, 0.07, s * 1.47, 0, -0.7 + i * 0.1, CREAM) for s in (-1, 1) for i in range(15)]
quiet(rug, at=(0.4, -0.35))
bench = [B(1.3, 0.09, 0.4, 0, 0.38, 0, HONEY, r=0.03, f="woodx"), B(1.24, 0.06, 0.36, 0, 0.46, 0, "#7d9470", r=0.03)] + [B(0.09, 0.38, 0.32, s * 0.5, 0, 0, OAK, r=0.01) for s in (-1, 1)]
put(bench, at=(-1.95, -0.15), id="bench")
stove = [B(0.9, 0.05, 0.8, 0, 0, 0, "#8d8580", r=0.01), B(0.5, 0.56, 0.44, 0, 0.2, 0, IRON, r=0.05), B(0.58, 0.05, 0.52, 0, 0.75, 0, "#2c2932", r=0.015), B(0.34, 0.26, 0.02, 0, 0.36, 0.22, "#2c2932", r=0.01), B(0.26, 0.17, 0.02, 0, 0.4, 0.232, "#ffb055", g="glow"), C(0.07, 3.3, 0, 0.8, -0.05, IRON, n=12), C(0.1, 0.03, 0, 1.6, -0.05, "#2c2932", n=12)] + [C(0.025, 0.2, sx * 0.19, 0.02, sz * 0.15, IRON, n=6) for sx in (-1, 1) for sz in (-1, 1)]
stove += [S(0.11, 0.1, 0.11, 0.12, 0.8, 0.08, "#5d8a9c", n=12, f="gloss"), O(0.07, 0.01, 0.12, 0.98, 0.08, IRON, n=10, arc=180)]
put(stove, at=(-4.3, -0.55), id="stove")
put([C(0.055, 0.34, x, 0.055 + y, 0, c, n=8, e=[90, 0, 0]) for x, y, c in ((-0.12, 0, OAK), (0, 0, "#c79a68"), (0.12, 0, OAK), (-0.06, 0.1, "#c79a68"), (0.06, 0.1, OAK), (0, 0.2, "#c79a68"))], at=(-4.35, 0.35))
till = [B(0.62, 0.92, 1.2, 0, 0, 0, OAK, r=0.02), B(0.72, 0.06, 1.3, 0, 0.92, 0, HONEY, r=0.015), B(0.02, 0.7, 1.0, -0.315, 0.12, 0, "#a9764a", r=0.006), B(0.3, 0.16, 0.3, 0, 0.98, -0.3, "#c9a05a", r=0.03), B(0.26, 0.14, 0.05, 0, 1.12, -0.4, "#c9a05a", r=0.02), B(0.2, 0.02, 0.24, 0.02, 0.98, 0.22, "#d8463f", r=0.005), B(0.17, 0.02, 0.2, 0.0, 1.0, 0.24, CREAM, r=0.005)]
put(till, at=(4.3, -0.5))
tree = [C(0.17, 0.24, 0, 0, 0, "#c79a68", top=0.2, n=12), C(0.03, 0.2, 0, 0.2, 0, DARK, n=6)] + [K(0.36 - i * 0.075, 0.42, 0, 0.34 + i * 0.25, 0, ("#3f7355", "#4a8060")[i % 2], n=9) for i in range(4)]
put(tree, at=(4.45, 0.75))
# lamps from the beam: iron rings with warm glass
for x in (-2.3, 0.4, 3.1): quiet([C(0.008, TOP - HH + 0.5, x, HH - 0.5, -0.4, IRON, n=5), K(0.2, 0.14, x, HH - 0.62, -0.4, GREEN, n=16), S(0.075, 0.075, 0.075, x, HH - 0.72, -0.4, "#ffe2a4", g="glow", n=10)])
# pictures of the mountain
quiet([B(0.56, 0.42, 0.03, -2.28, 2.12, Z + 0.02, DARK), B(0.48, 0.34, 0.03, -2.28, 2.16, Z + 0.03, "#bfe0f2"), K(0.17, 0.22, -2.28, 2.17, Z + 0.05, "#7f93b8", n=3, sc=[1, 1, 0.05]), B(0.48, 0.05, 0.034, -2.28, 2.16, Z + 0.032, "#5c8a68")])

tap("door", "Go outside", "door", -3.9, Z + 0.05, [1.2, 2.3, 0.25], "go:mt-village.mt-outfit", [-3.9, -2.1])
tap("coats", "Jackets", "mv-jacket", -2.28, -2.4, [1.5, 1.75, 0.5], "coats", [-2.28, -1.75])
tap("boots", "Try boots", "mt-boot", 0, -2.55, [2.5, 2.1, 0.4], "boots", [0, -1.75], y=0.4)
tap("mirror", "Mirror", "mv-mirror", 2.07, -2.8, [1.1, 2.3, 0.15], "mirror", [2.07, -1.6], y=0.1)
tap("hats", "Shape a hat", "mv-hat", 3.76, -2.55, [1.8, 1.7, 0.5], "hats", [3.6, -1.75], y=0.85)
tap("bench", "Sit down", None, -1.95, -0.15, [1.3, 0.6, 0.45], "sit", [-1.95, 0.35], seat={"p": [-1.95, 0.52, -0.12], "ry": 0})
tap("stove", "Warm stove", None, -4.3, -0.55, [0.7, 1.1, 0.6], "stove", [-3.65, -0.1])

place = {"id": "mt-outfit", "name": "Boot shop", "icon": "mt-boot", "kind": "room", "area": [-4.6, -2.6, 4.6, 2.7], "room": {"w": W, "d": DP, "h": TOP, "wall": CREAM, "floor": "#c99a6a"}, "view": {"tall": 4.5, "wide": 4.2, "pitch": 9, "y": 1.45, "portrait": {"tall": 5.6, "wide": 2.6, "pitch": 9, "y": 1.95}},
         "arrive": {"start": {"at": [-3.3, -1.3], "face": 20}}, "lamps": [{"at": [x, 2.5, -0.5], "r": 3.6, "col": "#ffdcae", "always": True} for x in (-2.6, 0.4, 3.2)], "taps": taps, "props": props}
with open(os.path.join(os.path.dirname(__file__), "..", "src/data/places/mt-outfit.json"), "w") as f: f.write(townkit.dump(place) if hasattr(townkit, "dump") else json.dumps(rnd(place), separators=(",", ":")) + "\n")
