"""Two things to take home from Paris: the lamp from the top of the tower and the toy boat from the palace gardens. Writes src/data/items-fr-river.json and its colors."""
import json, math, os
from fr_riverkit import *
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../src/data")
prof = lambda y: 0.2 * math.exp(-3.55 * y) + 0.004
H_ = 0.62; ys = [0, 0.08, 0.17, 0.26, 0.35, 0.5]
leg = [[prof(y) * 0.8 * H_, 0.03 + y * H_, prof(y) * 0.8 * H_] for y in ys] + [[0.0, 0.03 + 0.9 * H_, 0.0]]
tower = [B(0.34, 0.03, 0.34, 0, 0, 0, "b", r=0.01), dict(T(0.013, leg, "a", n=10), mir="xz")]
for y, t in ((0.176, 0.02), (0.352, 0.016), (0.86, 0.012)): w = (prof(y) * 0.86 * H_ + 0.012) * 2; tower += [B(w, t, w, 0, 0.03 + y * H_, 0, "a", r=0.004)]
for k in range(4): a = math.radians(k * 90); w = prof(0.03) * 0.66 * H_; tower += [T(0.007, [[math.sin(a) * w * 1.15 + math.cos(a) * w * math.cos(q), 0.05 + 0.085 * math.sin(q), math.cos(a) * w * 1.15 - math.sin(a) * w * math.cos(q)] for q in [math.pi * i / 6 for i in range(7)]], "a", n=10)]
for i in range(1, 5):
    y0, y1 = ys[i - 1], ys[i]; w0, w1 = prof(y0) * 0.8 * H_, prof(y1) * 0.8 * H_
    if i in (3, 4): tower += [T(0.005, [[-w0, 0.03 + y0 * H_, w0], [w1, 0.03 + y1 * H_, w1]], "a", n=1), T(0.005, [[w0, 0.03 + y0 * H_, w0], [-w1, 0.03 + y1 * H_, w1]], "a", n=1)]
tower += [C(0.052, 0.09, 0, 0.032, 0, "c", top=0.03, n=12, g="glow"), C(0.03, 0.2, 0, 0.17, 0, "c", top=0.012, n=10, g="glow"), S(0.018, 0.022, 0.018, 0, 0.03 + 0.875 * H_, 0, "c", n=9, g="glow"), C(0.004, 0.06, 0, 0.03 + 0.9 * H_, 0, "a", n=5)]
boat = [{"s": "lathe", "d": [16], "pts": [[0.02, 0], [0.7, 0.03], [0.95, 0.45], [1, 1]], "sc": [0.2, 0.09, 0.065], "p": [0, 0.045, 0], "c": "a"}, S(0.185, 0.012, 0.058, 0, 0.122, 0, "d", n=14), B(0.05, 0.03, 0.2, 0, 0, 0, "d", r=0.005), row(B(0.03, 0.05, 0.1, -0.09, 0.012, 0, "d", r=0.004), 2, 0.18), C(0.006, 0.42, 0.02, 0.13, 0, "d", n=7),
        F("tri", 0.2, 0.34, 0.008, -0.09, 0.33, 0, "b", n=1), F("tri", 0.13, 0.27, 0.008, 0.1, 0.3, 0, "c", n=1), T(0.004, [[-0.19, 0.155, 0], [0.02, 0.15, 0]], "d", n=1), B(0.055, 0.03, 0.004, 0.05, 0.525, 0, "a"), S(0.05, 0.012, 0.03, -0.1, 0.13, 0, "d", n=8)]
items = [
    {"id": "fr-tower-lamp", "name": "Little tower lamp", "price": 40, "cat": "light", "styles": ["paris", "classic", "luxurious", "deco"], "place": "small", "size": [0.34, 0.66, 0.34], "cols": "fr-tower", "tap": "lamp", "light": {"y": 0.3, "r": 2.4}, "parts": tower},
    {"id": "fr-sailboat", "name": "Toy sailboat", "price": 30, "cat": "small", "styles": ["paris", "coastal", "beachy", "classic", "cottage"], "place": "small", "size": [0.4, 0.56, 0.2], "cols": "fr-sail", "tap": "wobble", "parts": boat},
]
cols = {"fr-tower": [["#c98f52", "#fff4e0", "#ffd98a"], ["#e0a0a8", "#fff4e0", "#ffc4cf"], ["#4a5a86", "#dfe6f2", "#bfe0ff"], ["#3b3640", "#e9b64c", "#ffe0a0"]], "fr-sail": [["#d94a4f", "#fff6e6", "#7fb4e0", "#b98552"], ["#34517f", "#fff6e6", "#ff8fa8", "#b98552"], ["#3f8f6a", "#ffe9a8", "#fff6e6", "#b98552"], ["#f3a0b0", "#fff6e6", "#ffd35e", "#c99a6a"]]}
json.dump(items, open(f"{D}/items-fr-river.json", "w"), separators=(",", ":")); json.dump(cols, open(f"{D}/colors-fr-river.json", "w"), separators=(",", ":"))
