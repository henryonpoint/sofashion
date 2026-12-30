"""The noodle bar behind the night market: a wooden counter, a steaming back wall, a corner for regulars. Writes as-noodle. Run it alone: python3 tools/as_noodle.py
Wall at z = -2.9, stove and shelves in front of it, the counter at z = CZ. src/places/as-noodle.ts has the people and what she can do."""
import gzip, os
import townkit
from townkit import *
from as_night import AMBER, CREAM, RED, WOOD, WOOD2, WOOD3, frame, picture, word
import as_night as N

townkit.BASIC += ("ab-pull", "ab-dumpling", "ab-soup", "ab-seat", "ab-wok")
W, DP, HH, BK, CZ, TOP = 7.4, 5.8, 3.0, -2.9, -0.95, 0.89
props, taps = [], []
TEAL, TEAL2, BAMBOO, BAMBOO2, STEEL, STEEL2 = "#4f9d8a", "#7fc4b2", "#e6bd80", "#b98550", "#b9bccb", "#8f93a8"
def put(parts, x, z, y=None, **k): props.append(prop(parts, at=(x, z) if y is None else (x, y, z), shadow=k.pop("shadow", False), block=k.pop("block", False), **k))
def tap(id, label, icon, at, box, stand, act): taps.append({"id": id, "label": label, "icon": icon, "at": list(at), "box": list(box), "stand": list(stand), "act": act})
def pot(*a): return [{k: v for k, v in q.items() if k != "g"} for q in N.pot(*a)]  # indoors no wind and no snow
def bowl(x, y, z, c, k=1.0): return L([[0, 0], [0.05 * k, 0], [0.055 * k, 0.012], [0.1 * k, 0.045], [0.12 * k, 0.085], [0.112 * k, 0.085], [0, 0.03]], c, 12, (x, y, z))
def steamer(x, y, z, n=2, lid=True, k=1.0):
    p = []
    for i in range(n): p += [C(0.17 * k, 0.085 * k, x, y + i * 0.09 * k, z, BAMBOO, n=16), O(0.17 * k, 0.009, x, y + (i + 0.95) * 0.09 * k, z, BAMBOO2, n=16, e=[90, 0, 0])]
    return p + ([D(0.17 * k, 0.05, 0.17 * k, x, y + n * 0.09 * k, z, "#d9ab6a", n=16), S(0.02, 0.02, 0.02, x, y + n * 0.09 * k + 0.045, z, BAMBOO2, n=7)] if lid else [])

# ---------- the back wall: teal tiles, two shelves of bowls, the word for noodles in neon ----------
tiles = [B(5.4, 1.42, 0.03, 0.95, 0.02, 0.02, TEAL)] + [B(0.012, 1.42, 0.012, -1.72 + i * 0.3, 0.02, 0.042, TEAL2) for i in range(18)] + [B(5.4, 0.012, 0.012, 0.95, 0.9 + i * 0.13, 0.044, TEAL2) for i in range(5)] + [B(5.4, 0.06, 0.05, 0.95, 1.44, 0.03, WOOD2)]
put(tiles, 0, BK)
shelf = []
for y, x0, x1 in ((1.72, -1.6, 0.3), (2.1, -1.6, 0.3)):
    shelf += [B(x1 - x0, 0.045, 0.27, (x0 + x1) / 2, y, 0.16, WOOD2)] + [B(0.04, 0.13, 0.2, x, y - 0.13, 0.13, WOOD3) for x in (x0 + 0.12, x1 - 0.12)]
    for i in range(7):
        x = x0 + 0.17 + i * 0.262
        if y < 2: shelf += [bowl(x, y + 0.045 + j * 0.036, 0.16, ("#4f7fc0", "#fff6ea", "#e8708a", "#fff6ea")[(i + j) % 4]) for j in range(3)]
        elif i % 3 == 2: shelf += pot(x, y + 0.045, 0.16, 0.9, ("#e8b04a", "#4c86b8")[i % 2])
        else: shelf += [C(0.07, 0.17, x, y + 0.045, 0.16, ("#ffd27a", "#c9694a", "#8fbfae", "#d9a271")[i % 4], n=10), C(0.074, 0.03, x, y + 0.215, 0.16, WOOD, n=10)]
put(shelf, 0, BK)
put(frame(0.98, 1.02, 0, 0, 0.12, AMBER, "#3a2c56", 0.026) + word("noodle", 0.74, 0, 0.14, 0.14, "#fff3dd", 0.028) + [H(0.95, 0, 0.5, 0.02, "#ffb45f", n=16)], 0.98, BK, y=1.72)
# pictures of what there is, painted on three wooden boards
for i, (kind, c) in enumerate((("bowl", "#6b4330"), ("bun", "#6b4330"), ("fish", "#6b4330"))): put([B(0.52, 0.66, 0.04, 0, 0, 0.03, c), B(0.44, 0.58, 0.02, 0, 0.04, 0.05, "#3f3350")] + picture(kind, 0.38, 0, 0.12, 0.075), 1.92 + i * 0.6, BK, y=1.84)

# ---------- stove and work top along the wall ----------
bench = [B(3.6, 0.8, 0.62, 0.1, 0.05, 0.34, "#c4c7d4"), B(3.66, 0.05, 0.68, 0.1, 0.84, 0.35, STEEL), B(3.5, 0.08, 0.5, 0.1, 0, 0.34, "#4a4266")] + [q for i in range(4) for q in (B(0.8, 0.58, 0.02, -1.22 + i * 0.88, 0.18, 0.66, "#dfe1ea"), B(0.3, 0.025, 0.03, -1.22 + i * 0.88, 0.66, 0.68, STEEL2))]
bench += [C(0.2, 0.02, x, 0.89, 0.36, "#3d3a4e", n=16) for x in (0.05, 0.62)] + [C(0.035, 0.02, x, 0.77, 0.67, "#e8708a", n=8, e=[90, 0, 0]) for x in (0.05, 0.33, 0.62)]
put(bench, 0, BK, shadow=True, id="k-bench")
put([C(0.21, 0.27, 0, 0.91, 0, STEEL, n=18), O(0.21, 0.012, 0, 1.18, 0, STEEL2, n=18, e=[90, 0, 0]), C(0.195, 0.01, 0, 1.165, 0, "#f3e2b8", n=16)] + [B(0.07, 0.025, 0.04, x, 1.06, 0, WOOD3) for x in (-0.24, 0.24)], 0.05, BK + 0.36, id="pot")
put(steamer(0, 0.91, 0, 3, k=1.15), 0.62, BK + 0.36, id="k-steam")
put([S(0.1 + 0.02 * (i % 2), 0.1, 0.1, -0.2 + (i % 3) * 0.2, 0.89, -0.05 + (i // 3) * 0.14, ("#8fcf6a", "#6db87c", "#f2f6dc")[i % 3], n=9) for i in range(5)] + [C(0.012, 0.36, 0.34 + i * 0.03, 0.9, 0.05, "#7fbf5a", n=5, e=[-80, 8 * i, 0]) for i in range(4)], -1.1, BK + 0.32, id="k-greens")
put([C(0.16, 0.06, 0, 0.89, 0, STEEL2, n=16)] + [S(0.03, 0.036, 0.03, math.sin(i * 1.05) * 0.09, 0.93, math.cos(i * 1.05) * 0.09, "#fff1df", n=8) for i in range(6)] + [S(0.03, 0.036, 0.03, 0, 0.94, 0, "#ffe3c8", n=8)], 1.35, BK + 0.36, id="k-eggs")

solid = [B(0.05, 0.05, 0.05, 0, -0.2, 0, WOOD)]
props.append(prop(solid, at=(0.1, BK + 0.36), block=[3.7, 0.7], shadow=False))
props.append(prop(solid, at=(0.1, -1.6), block=[2.9, 1.0], shadow=False))  # only the cook stands here
props.append(prop(solid, at=(-1.55, -1.8), block=[0.6, 1.5], shadow=False))

# ---------- the counter she works at ----------
cnt = [B(2.6, 0.84, 0.5, 0, 0, 0, WOOD), B(2.74, 0.06, 0.62, 0, 0.83, 0, "#d9a469"), B(2.64, 0.09, 0.52, 0, 0, 0, WOOD3)] + [B(0.035, 0.66, 0.02, -1.24 + i * 0.124, 0.13, 0.256, WOOD2) for i in range(21)] + [B(2.6, 0.05, 0.03, 0, 0.77, 0.262, WOOD3)]
put(cnt, 0.1, CZ, block=[2.74, 0.62], shadow=True, id="k-counter")
put([C(0.05, 0.12, 0, TOP, 0, "#5fa7a0", n=9)] + [C(0.006, 0.2, -0.02 + i * 0.013, TOP + 0.05, 0.01 * (i % 2), "#c98d5a", n=4, e=[4 - i * 3, 0, 6 - i * 4]) for i in range(5)] + [C(0.036, 0.1, 0.12, TOP, 0.02, "#b5402f", n=8), C(0.02, 0.04, 0.12, TOP + 0.1, 0.02, CREAM, n=7), C(0.036, 0.09, 0.21, TOP, 0, "#e8b04a", n=8), C(0.02, 0.03, 0.21, TOP + 0.09, 0, RED, n=7)], -1.12, CZ - 0.02, id="k-jars")
def stool(c): return [C(0.17, 0.05, 0, 0.6, 0, c, n=14), C(0.03, 0.6, 0, 0, 0, STEEL2, n=7), C(0.16, 0.025, 0, 0, 0, STEEL2, n=14), O(0.12, 0.012, 0, 0.24, 0, STEEL2, n=12, e=[90, 0, 0])]
for x in (-1.58, 1.78): put(stool("#e8708a"), x, CZ + 0.02, block=[0.8, 0.75], shadow=True)

# ---------- the corner table of the other two regulars ----------
put([B(1.5, 0.05, 0.6, 0, 0.7, 0, "#d9a469")] + [B(0.06, 0.7, 0.4, x, 0, 0, WOOD3) for x in (-0.6, 0.6)], 2.88, -1.0, block=[1.5, 0.6], shadow=True)
put([B(1.52, 0.1, 0.42, 0, 0.38, 0, "#4f7fc0", r=0.03), B(1.5, 0.38, 0.38, 0, 0, 0, WOOD), B(1.5, 0.62, 0.1, 0, 0.42, -0.24, "#4f7fc0", r=0.03)], 2.88, -1.66, block=[1.5, 0.5], shadow=True)

# ---------- in front: her own table, flour, greens, a mat ----------
put([C(0.44, 0.04, 0, 0.705, 0, "#fff6ea", n=20), C(0.04, 0.7, 0, 0, 0, STEEL2, n=8), C(0.24, 0.03, 0, 0, 0, STEEL2, n=16)], -2.05, 0.95, block=[0.8, 0.7], shadow=True)
for x, z in ((-2.05, 0.27), (-2.87, 0.83), (-1.23, 0.83)): put([C(0.16, 0.05, 0, 0.43, 0, "#ffc04d", n=12)] + [C(0.014, 0.44, a * 0.11, 0, b * 0.11, STEEL2, n=5) for a in (-1, 1) for b in (-1, 1)], x, z, shadow=True)
put([L([[0, 0], [0.2, 0], [0.24, 0.12], [0.22, 0.34], [0.12, 0.42], [0.17, 0.48], [0, 0.46]], "#f3e6cf", 12), S(0.1, 0.02, 0.1, 0, 0.45, 0, "#ffffff", n=9), F("leaf", 0.12, 0.2, 0.012, 0, 0.16, 0.235, "#e8b04a", n=4)] + [L([[0, 0], [0.18, 0], [0.22, 0.1], [0.2, 0.28], [0.1, 0.36], [0.15, 0.41], [0, 0.39]], "#e8d6b8", 12, (0.42, 0, 0.08))], 2.75, 0.55, block=[0.9, 0.45], shadow=True)
put([B(0.7, 0.26, 0.42, 0, 0, 0, "#c98d5a"), B(0.73, 0.05, 0.45, 0, 0.03, 0, BAMBOO), B(0.73, 0.05, 0.45, 0, 0.18, 0, BAMBOO)] + [S(0.1, 0.1, 0.1, -0.24 + (i % 4) * 0.16, 0.2, -0.09 + (i // 4) * 0.17, ("#8fcf6a", "#6db87c", "#f2b84a")[i % 3], n=9) for i in range(8)], 2.8, 1.5, block=[0.8, 0.5], shadow=True)
put([B(2.5, 0.012, 1.0, 0, 0.004, 0, "#c9694a"), B(2.3, 0.006, 0.8, 0, 0.014, 0, "#e8a05a"), B(2.0, 0.006, 0.5, 0, 0.019, 0, "#c9694a")], 0.3, 1.3)
for x, k in ((3.35, 1.7), (-3.3, 1.6)): put(pot(0, 0, 0, k * 1.3, "#5fa7a0" if x > 0 else "#c9694a"), x, 2.35 if x > 0 else 2.2, block=[0.4, 0.4], shadow=True)

# ---------- cloth over the door, paper lanterns, a window with the lights of the street ----------
put([C(0.018, 1.5, -0.75, 2.52, 0.12, WOOD2, n=6, e=[0, 0, -90])] + [B(0.44, 0.44, 0.02, -0.47 + i * 0.47, 2.07, 0.12, "#3f6fa8", g="sway") for i in range(3)] + [O(0.08, 0.012, 0, 2.29, 0.14, CREAM, n=12)], -2.4, BK)
cols = (("#ffe3b0", -1.1), ("#ffc27a", 0.1), ("#ffe3b0", 1.3), ("#ffb0a0", 2.6))
for c, x in cols: put([S(0.17, 0.15, 0.17, 0, 0, 0, c, n=14, g="glow"), C(0.07, 0.03, 0, 0.29, 0, WOOD3, n=9), C(0.07, 0.03, 0, -0.02, 0, WOOD3, n=9), B(0.012, 0.16, 0.012, 0, 0.32, 0, WOOD3), H(0.5, 0, 0.15, -0.03, "#ffb45f", n=14)], x, CZ - 0.25, y=2.56)

taps.append({"id": "door", "label": "Go outside", "icon": "door", "at": [-2.4, 0, -2.85], "box": [1.1, 2.15, 0.25], "stand": [-2.4, -2.2], "act": "go:as-night.as-noodle"})
tap("pull", "Pull noodles", "ab-pull", (-0.55, 0.8, CZ), (0.8, 0.6, 0.6), (-0.55, -0.3), "pull")
tap("fold", "Fold dumplings", "ab-dumpling", (0.45, 0.8, CZ), (0.8, 0.6, 0.6), (0.45, -0.3), "fold")
tap("serve", "Serve guests", "ab-soup", (2.6, 0.7, -1.0), (0.9, 0.6, 0.6), (2.2, -0.3), "serve")
tap("cook", "Cook", "ab-wok", (0.35, 1.0, BK + 0.36), (1.3, 0.6, 0.6), (0.9, 0.2), "cook")
tap("seat", "Sit and eat", "ab-seat", (-2.05, 0.6, 0.95), (0.9, 0.5, 0.8), (-1.5, 0.2), "seat")
PLACE = {"id": "as-noodle", "name": "Noodle bar", "icon": "as-steam", "kind": "room", "area": [-3.4, -2.6, 3.4, 2.7],
         "room": {"w": W, "d": DP, "h": HH, "wall": "#ffe3b8", "wall2": "#ffd9a6", "wallPat": "limewash", "floor": "#b9794c", "floor2": "#a4683f", "floorPat": "herringbone", "trim": WOOD3},
         "view": {"tall": 4.4, "wide": 4, "portrait": {"tall": 5.2, "wide": 2.55, "y": 1.32}}, "arrive": {"start": {"at": [-2.4, -1.4], "face": 0}},
         "props": props, "taps": taps, "lamps": [{"at": [0.1, 2.3, -0.9], "col": "#ffc27a", "r": 5}, {"at": [2.6, 2.3, -0.9], "col": "#ffb48a", "r": 4}, {"at": [-2.0, 2.4, 0.6], "col": "#ffd09a", "r": 4}]}
if __name__ == "__main__":
    out = os.path.join(os.path.dirname(__file__), "../src/data/places/as-noodle.json"); save(out, PLACE); s = open(out, "rb").read(); print(len(props), "props", len(s) // 1024, "KB", len(gzip.compress(s)) // 1024, "KB zipped")
