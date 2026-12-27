"""Two things from the market table in the countryside: a basket of lavender and a jug of sunflowers. Writes src/data/items-fr-country.json and its colors."""
import json, math, os
from fr_riverkit import *
D_ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../src/data")
basket = [C(0.13, 0.14, 0, 0, 0, "a", n=18, top=0.17), *[O(0.135 + k * 0.012, 0.009, 0, 0.03 + k * 0.04, 0, "b", n=20, e=[90, 0, 0]) for k in range(4)], T(0.011, [[-0.16, 0.13, 0], [-0.12, 0.3, 0], [0, 0.36, 0], [0.12, 0.3, 0], [0.16, 0.13, 0]], "b", n=12)]
for i in range(19):
    a = i * 2.4; q = 0.032 * math.sqrt(i); x, z = math.sin(a) * q, math.cos(a) * q; h = 0.2 + (i * 7 % 5) * 0.014; basket += [T(0.004, [[x * 0.7, 0.1, z * 0.7], [x * 1.15, h, z * 1.15]], "d", n=1), S(0.017, 0.045, 0.017, x * 1.2, h - 0.01, z * 1.2, "c", n=6)]
jug = [{"s": "lathe", "d": [20], "pts": [[0.0, 0], [0.09, 0], [0.13, 0.07], [0.12, 0.16], [0.075, 0.23], [0.09, 0.27], [0.075, 0.265], [0.06, 0.22]], "c": "a"}, T(0.012, [[0.085, 0.24, 0], [0.17, 0.22, 0], [0.17, 0.13, 0], [0.122, 0.1, 0]], "a", n=10), O(0.128, 0.006, 0, 0.09, 0, "b", n=20, e=[90, 0, 0])]
for i, (x, y, z, t, ry) in enumerate(((0, 0.5, 0.05, 72, 0), (-0.13, 0.42, 0.06, 64, -40), (0.13, 0.43, 0.05, 66, 38), (-0.06, 0.55, -0.05, 60, -10), (0.09, 0.56, -0.05, 60, 16))):
    e = [t, ry, 0]; jug += [T(0.007, [[x * 0.2, 0.2, z * 0.2], [x * 0.8, y - 0.02, z * 0.6 - 0.01]], "d", n=2), F("flower", 0.17, 0.17, 0.014, x, y, z, "c", n=8, e=[t - 90, ry, 0]), S(0.034, 0.034, 0.02, x, y - 0.034, z + 0.012, "#7a4a2a", n=9, e=[t - 90, ry, 0])]
jug += [S(0.06, 0.012, 0.035, s * 0.11, 0.3 + k * 0.05, 0.02, "d", n=7, e=[0, 0, s * 30]) for k, s in ((0, -1), (1, 1))]
st = ["paris", "cottage", "classic", "pastel"]
items = [{"id": "fr-lavender-basket", "name": "Lavender basket", "price": 20, "cat": "green", "styles": st, "place": "small", "size": [0.34, 0.38, 0.34], "cols": "fr-lavender", "tap": "bloom", "parts": basket},
         {"id": "fr-sunflower-jug", "name": "Sunflower jug", "price": 25, "cat": "green", "styles": st, "place": "small", "size": [0.38, 0.66, 0.32], "cols": "fr-sunjug", "tap": "bloom", "parts": jug}]
cols = {"fr-lavender": [["#d6a86e", "#b98552", "#8f62d6", "#7fa874"], ["#fff6e4", "#e2d2b8", "#a97ce6", "#7fa874"], ["#c98a5c", "#a8693a", "#f0a0c0", "#7fa874"]], "fr-sunjug": [["#7fb4e0", "#fff6e4", "#ffc13a", "#6a9f58"], ["#fff6e4", "#7fb4e0", "#ffc13a", "#6a9f58"], ["#d98a62", "#fff6e4", "#ffb02e", "#6a9f58"], ["#8fb59a", "#fff6e4", "#ffd35e", "#6a9f58"]]}
json.dump(items, open(f"{D_}/items-fr-country.json", "w"), separators=(",", ":")); json.dump(cols, open(f"{D_}/colors-fr-country.json", "w"), separators=(",", ":"))
