"""The car showroom and her own garage on the Avenue. Run it alone: python3 tools/more_motors.py"""
import math, os, random
import townkit
from townkit import *

townkit.BASIC += ("c-mini", "c-key", "c-scooter", "c-horn", "c-lift", "c-wash", "c-spray", "c-drive", "music", "coffee", "guitar")
GOLD, CREAM, WHITE = "#d9b36a", "#fff6ec", "#fffaf4"
Z = -4.0


def wall(parts, x=0, y=0, z=Z, **k): return prop(parts, at=(x, y, z), block=False, shadow=False, **k)
def flat(parts, x, z, y=0): return prop(parts, at=(x, y, z), block=False, shadow=False)
def door(x, col, frame, glass="#c4ecff", mat="#ff9ec0", w=1.24):
    """A glass door with a round light above it, and a mat."""
    p = [B(w + 0.28, 2.4, 0.12, x, 0, 0.05, frame), B(w, 2.26, 0.1, x, 0, 0.09, col), B(w - 0.36, 1.27, 0.05, x, 0.82, 0.13, glass, g="pane"), B(w - 0.36, 0.42, 0.04, x, 0.22, 0.13, frame), B(w - 0.5, 0.3, 0.05, x, 0.28, 0.135, col), B(0.035, 0.5, 0.05, x - w / 2 + 0.11, 0.86, 0.2, GOLD, f="metal"), F("half", w + 0.28, w + 0.28, 0.12, x, 2.38, 0.05, frame, n=12), F("half", w, w, 0.06, x, 2.4, 0.11, glass, n=12, g="pane")]
    p += [B(0.035, w * 0.47, 0.03, x + math.sin(a) * w * 0.24, 2.41, 0.14, frame, e=[0, 0, -math.degrees(a)]) for a in (-0.9, 0, 0.9)]
    return [wall(p), flat([B(1.5, 0.02, 0.8, 0, 0, 0, frame), B(1.36, 0.026, 0.66, 0, 0, 0, mat)], x, Z + 0.62)]
def window(x, w, h, frame, y=0.5):
    r = w / 2; s = h - r
    out = [B(w, s, 0.02, x, y, 0.02, "#2b3468", g="pane"), F("half", w, w, 0.02, x, y + s, 0.02, "#2b3468", n=14, g="pane"), S(0.46, 0.4, 0.02, x - r + 0.5, y + 0.1, 0.03, "#9ccf98", n=10), S(0.4, 0.56, 0.02, x + r - 0.44, y, 0.03, "#86bf8d", n=10)]
    out += [B(0.1, s, 0.16, x + k * (r + 0.03), y, 0.07, frame) for k in (-1, 1)] + [part("torus", [r + 0.03, 0.055, 180], [x, y + s, 0.08], frame, n=20), B(w + 0.3, 0.09, 0.34, x, y - 0.09, 0.14, WHITE), B(0.035, s + r * 0.98, 0.05, x, y, 0.07, frame)] + [B(w, 0.03, 0.05, x, y + q, 0.07, frame) for q in (s * 0.5, s)]
    return out
def wheel(r, tyre="#3c3550", rim="#f1eef6", hub=GOLD):
    """A spare wheel standing up, its face to the front, the middle at 0,0,0."""
    return [O(r * 0.8, r * 0.24, 0, 0, 0, tyre, n=20), C(r * 0.62, 0.1, 0, -0.05, 0, rim, n=18, e=[90, 0, 0]), C(r * 0.2, 0.05, 0, -0.025, 0.07, hub, n=12, e=[90, 0, 0])] + [B(r * 0.12, r * 0.5, 0.03, math.sin(a) * r * 0.36, math.cos(a) * r * 0.36 - r * 0.25, 0.055, hub, e=[0, 0, -math.degrees(a)]) for a in [i * 2 * math.pi / 5 for i in range(5)]]


MORE = 1.6
def spread(props, taps, lamps):
    """Room for a very long car in the middle: everything beside the turntable moves outwards."""
    m = lambda x: x + (MORE if x > 2.7 else -MORE if x < -2.7 else 0)
    for q in props:
        if q.get("many"): q["many"] = [[m(l[0]), *l[1:]] for l in q["many"]]
        elif q["at"][0]: q["at"] = [m(q["at"][0]), *q["at"][1:]]
        else:
            for a in q["parts"]:
                if a.get("d") and a["d"][0] == 22: a["d"][0] = 22 + 2 * MORE
                elif a.get("p"): a["p"][0] = m(a["p"][0])
    for t in taps:
        for k in ("at", "stand"):
            if t.get(k): t[k] = [m(t[k][0]), *t[k][1:]]
        if t.get("seat"): t["seat"]["p"][0] = m(t["seat"]["p"][0])
    for l in lamps: l["at"][0] = m(l["at"][0])


# ---------- the showroom ----------
def motors():
    r = random.Random(11); props, taps, lamps = [], [], []
    BERRY, PINK, TEAL, LEAF = "#c23a5e", "#f6c6cf", "#2f6f73", ("#5f9a63", "#7fb77a", "#4c8558", "#9ccc8e")
    # a low panel, a cornice, slim gold columns
    props.append(wall([B(22, 0.62, 0.05, 0, 0, 0.02, "#f7efe9"), B(22, 0.05, 0.1, 0, 0.62, 0.03, GOLD), B(22, 0.2, 0.34, 0, 4.3, 0.14, WHITE), B(22, 0.06, 0.4, 0, 4.22, 0.14, GOLD)] + [q for x in (-6.75, -3.0, 3.0, 6.85) for q in (B(0.26, 4.2, 0.2, x, 0, 0.1, WHITE), B(0.36, 0.2, 0.28, x, 0, 0.12, GOLD, f="metal"), B(0.36, 0.12, 0.28, x, 4.1, 0.12, GOLD, f="metal"))]))
    # the sun behind the turntable, and a car drawn in one line of neon
    sun = [F("half", 6.4, 6.4, 0.05, 0, 0.68, 0.04, "#e7cfc6", n=30), F("half", 5.3, 5.3, 0.07, 0, 0.68, 0.05, "#f1e2d9", n=28), F("half", 4.2, 4.2, 0.09, 0, 0.68, 0.06, "#fbf4ee", n=26)] + [part("torus", [q, 0.03, 180], [0, 0.68, 0.1], GOLD, n=34, f="metal") for q in (3.2, 2.65, 2.1)]
    ln = [(-1.35, 2.62), (-1.5, 2.9), (-1.35, 3.1), (-0.85, 3.16), (-0.5, 3.62), (0.35, 3.62), (0.75, 3.16), (1.3, 3.06), (1.45, 2.84), (1.3, 2.62)]
    neon = [T(0.035, [[x, y, 0.2] for x, y in ln], "#ff5f93", g="neon", n=5), T(0.035, [[-0.42, 2.62, 0.2], [0.42, 2.62, 0.2]], "#ff5f93", g="neon", n=2)] + [O(0.27, 0.032, x, 2.6, 0.2, "#fff0cf", g="neon", n=18) for x in (-0.86, 0.86)] + [F("heart", 0.26, 0.24, 0.04, 1.75, 3.35, 0.2, "#ffe08a", g="neon", n=3), H(2.4, 0, 3.0, 0.35, "#ff8fb0", b=1.3)]
    props.append(wall(sun + neon))
    # the turntable, a ring of light over it and soft beams
    TX, TZ = 0, -0.35
    props.append(prop([C(3.42, 0.06, 0, 0, 0, GOLD, n=52, f="metal"), C(3.34, 0.09, 0, 0, 0, "#fbf6f1", n=52, f="marble")], at=(TX, TZ), block=[5.4, 5.0], shadow=False))
    props.append(prop([C(3.12, 0.13, 0, 0, 0, "#f6ebe6", n=48, f="marble"), O(3.04, 0.022, 0, 0.135, 0, GOLD, n=44, e=[90, 0, 0])] + [B(0.03, 0.006, 0.5, math.sin(a) * 2.7, 0.13, math.cos(a) * 2.7, GOLD, e=[0, math.degrees(a), 0]) for a in [i * math.pi / 8 for i in range(16)]], at=(TX, TZ), id="table", block=False, shadow=False))
    props.append(prop([O(1.7, 0.06, 0, 0, 0, "#fff3d0", n=40, e=[90, 0, 0], g="glow"), O(1.7, 0.03, 0, 0.08, 0, GOLD, n=36, e=[90, 0, 0])] + [T(0.012, [[math.sin(a) * 1.7, 0.06, math.cos(a) * 1.7], [math.sin(a) * 0.5, 0.95, math.cos(a) * 0.5]], GOLD, n=1) for a in (0.5, 2.6, 4.7)] + [H(2.6, 0, -3.6, 0, "#ffd9a0", b=2.4, flat=True)], at=(TX, 3.75, TZ), block=False, shadow=False))
    taps.append({"id": "table", "label": "See the cars", "icon": "c-key", "at": [TX, 0, TZ], "box": [3.8, 2.0, 3.0], "stand": [2.3, 2.75], "face": 200, "act": "table"})
    # two more round steps
    for i, (x, c) in enumerate(((-4.9, "#efe6e0"), (4.95, "#efe6e0"))):
        props.append(prop([C(1.98, 0.05, 0, 0, 0, GOLD, n=36, f="metal"), C(1.92, 0.08, 0, 0, 0, c, n=36, f="marble"), H(2.2, 0, 0.1, 0, "#ffd9a0", b=1.8, flat=True)], at=(x, -1.6), block=[3.3, 3.0], shadow=False))
        taps.append({"id": f"show{i + 1}", "label": "This car", "at": [x, 0, -1.6], "box": [3.2, 1.8, 2.4], "stand": [x + (1.4 if i == 0 else -1.4), 1.2], "face": 180 + (-30 if i == 0 else 30), "act": "show"})
    props.append(prop([C(1.72, 0.05, 0, 0, 0, GOLD, n=34, f="metal"), C(1.66, 0.08, 0, 0, 0, "#f3e7df", n=34, f="marble")], at=(7.8, 1.1), block=[2.9, 2.2], shadow=False))
    taps.append({"id": "show3", "label": "This car", "at": [7.8, 0, 1.1], "box": [2.6, 1.6, 1.8], "stand": [5.7, 2.6], "face": 110, "act": "show"})
    # three tall windows behind the left one
    props.append(wall([q for x in (-5.98, -4.88, -3.78) for q in window(x, 0.92, 2.9, TEAL, y=0.78)]))
    # the plant wall behind the right one
    pw = [B(3.5, 3.1, 0.12, 4.92, 0.84, 0.04, "#4a7a52"), B(3.66, 0.1, 0.24, 4.92, 3.94, 0.09, GOLD), B(3.66, 0.1, 0.24, 4.92, 0.76, 0.09, GOLD), B(0.1, 3.1, 0.24, 3.14, 0.84, 0.09, GOLD), B(0.1, 3.1, 0.24, 6.7, 0.84, 0.09, GOLD)]
    for j in range(9):
        for i in range(10):
            x = 3.36 + i * 0.347 + (j % 2) * 0.12 + r.uniform(-0.05, 0.05); y = 0.88 + j * 0.34 + r.uniform(-0.05, 0.05); k = r.uniform(0.85, 1.25)
            pw.append(S(0.2 * k, 0.17 * k, 0.12, x, y, 0.13 + r.uniform(0, 0.06), LEAF[(i * 3 + j * 5) % 4], n=6))
    pw += [S(0.07, 0.07, 0.05, 3.5 + r.random() * 2.8, 1.0 + r.random() * 2.7, 0.27, c, n=6) for c in (PINK, WHITE, "#ffd76a", PINK, WHITE, "#f59ab5", WHITE, PINK, "#ffd76a", WHITE, "#f59ab5", PINK, WHITE, "#ffd76a")]
    pw += [K(0.05, 0.55, 3.5 + i * 0.56, 0.5 + (i % 2) * 0.12, 0.2, LEAF[i % 4], n=5, e=[180, 0, 0]) for i in range(6)]
    props.append(wall(pw))
    # ---- left: the way out, and the lounge with coffee
    props += door(-9.6, "#b7446a", WHITE, mat="#f2a7bd")
    taps.append({"id": "out", "label": "Go outside", "icon": "street", "at": [-9.6, 0, Z + 0.1], "box": [1.4, 2.4, 0.4], "stand": [-9.55, -2.9], "act": "go:avenue.motors"})
    props.append(prop(use="cc-velvet-sofa", at=(-8.5, 0.55), ry=90, col=0)); props.append(flat([C(1.5, 0.02, 0, 0, 0, "#f7dfd0", n=36, f="plush"), C(1.36, 0.024, 0, 0, 0, "#eab6bd", n=36, f="plush")], -7.4, 0.6))
    props.append(prop([C(0.44, 0.05, 0, 0.4, 0, WHITE, n=28, f="marble"), C(0.06, 0.4, 0, 0, 0, GOLD, n=12, f="metal"), C(0.26, 0.03, 0, 0, 0, GOLD, n=22, f="metal"), B(0.3, 0.025, 0.22, -0.1, 0.45, 0.06, TEAL, e=[0, 20, 0]), B(0.28, 0.025, 0.2, -0.09, 0.475, 0.06, PINK, e=[0, 8, 0]), C(0.07, 0.12, 0.18, 0.45, -0.12, "#bfe0dc", top=0.05, n=12)] + [S(0.055, 0.06, 0.05, 0.18 + math.cos(a) * 0.07, 0.6 + 0.02 * (i % 2), -0.12 + math.sin(a) * 0.07, (PINK, "#fff3dc", "#f59ab5")[i % 3], n=7) for i, a in enumerate([k * 1.257 for k in range(5)])], at=(-7.25, 0.6), block=[0.8, 0.8]))
    taps.append({"id": "sofa", "label": "Sit down", "icon": "seat", "at": [-8.6, 0, 0.55], "box": [0.9, 1.0, 1.8], "act": "sit", "seat": {"p": [-8.42, 0.44, 0.55], "ry": 90}})
    bar = [B(1.5, 0.9, 0.55, 0, 0, 0, TEAL, r=0.03, f="fluted"), B(1.62, 0.06, 0.64, 0, 0.9, 0, WHITE, r=0.015, f="marble"), B(1.5, 0.04, 0.57, 0, 0.06, 0, GOLD, f="metal"), B(0.52, 0.42, 0.36, -0.36, 0.96, -0.04, "#f59ab5", r=0.05, f="gloss"), B(0.54, 0.05, 0.38, -0.36, 1.38, -0.04, GOLD, f="metal"), B(0.42, 0.03, 0.26, -0.36, 0.97, 0.18, "#5a4a54"), C(0.03, 0.1, -0.46, 1.12, 0.16, GOLD, n=8, f="metal"), C(0.03, 0.1, -0.26, 1.12, 0.16, GOLD, n=8, f="metal"), S(0.03, 0.03, 0.02, -0.5, 1.26, 0.15, "#ffe9b8", n=6, g="glow")] + [C(0.05, 0.07, 0.1 + i * 0.13, 0.96 + 0.0, -0.1, (WHITE, PINK, "#bfe0dc")[i], top=0.06, n=10) for i in range(3)] + [C(0.17, 0.02, 0.44, 0.96, 0.08, GOLD, n=16), C(0.012, 0.22, 0.44, 0.96, 0.08, GOLD, n=6)] + [S(0.055, 0.04, 0.055, 0.44 + math.cos(a) * 0.1, 0.98, 0.08 + math.sin(a) * 0.1, c, n=8) for a, c in ((0.4, "#f7c3d2"), (1.9, "#cfe8c8"), (3.4, "#ffe2a6"), (4.9, "#d9c6f0"))]
    props.append(prop(bar, at=(-7.75, -3.5), block=[1.6, 0.7]))
    taps.append({"id": "coffee", "label": "Coffee", "icon": "coffee", "at": [-7.9, 0.3, -3.45], "box": [1.3, 1.3, 0.6], "stand": [-7.6, -2.65], "face": 180, "act": "coffee"})
    props.append(wall([C(0.5, 0.03, -7.75, 1.9, 0.05, GOLD, n=30, e=[90, 0, 0], f="metal"), C(0.44, 0.03, -7.75, 1.9, 0.07, "#cfeaf2", n=30, e=[90, 0, 0])]))
    props.append(prop(use="deco-palm", at=(-10.35, 1.6), col=0)); props.append(prop(use="sc-rubber-plant", many=[[-3.0, -3.45, 0, 1.0], [2.95, -3.45, 60, 1.0]], col=0))
    # ---- right: the desk with the keys, the door to her garage
    dk = [B(2.0, 0.98, 0.6, 0, 0, 0, WHITE, r=0.12), B(2.02, 0.05, 0.62, 0, 0.1, 0, GOLD, f="metal"), B(2.14, 0.06, 0.74, 0, 0.98, 0, "#e9c4c2", r=0.02, f="marble"), F("heart", 0.42, 0.38, 0.05, 0, 0.32, 0.31, BERRY, n=4), B(0.36, 0.24, 0.02, 0.6, 1.06, -0.05, WHITE, e=[-14, 0, 0], r=0.01), B(0.32, 0.2, 0.02, 0.6, 1.08, -0.035, "#a9dcea", e=[-14, 0, 0], g="glow"), C(0.08, 0.16, -0.72, 1.04, 0, "#bfe0dc", top=0.06, n=12)] + [S(0.075, 0.08, 0.07, -0.72 + math.cos(a) * 0.1, 1.24 + 0.05 * (i % 2), math.sin(a) * 0.1, (PINK, "#ffd76a", WHITE)[i % 3], n=7) for i, a in enumerate([k * 1.05 for k in range(6)])]
    props.append(prop(dk, at=(8.0, -2.3), block=[2.2, 0.8]))
    kb = [B(1.9, 1.3, 0.06, 0, 1.55, 0.03, BERRY, r=0.02), B(1.78, 1.18, 0.05, 0, 1.61, 0.05, "#fbe6df"), B(1.9, 0.06, 0.14, 0, 2.85, 0.05, GOLD, f="metal")] + [q for j in range(3) for i in range(5) for q in (B(0.03, 0.05, 0.05, -0.68 + i * 0.34, 2.62 - j * 0.36, 0.09, GOLD), O(0.045, 0.011, -0.68 + i * 0.34, 2.56 - j * 0.36, 0.11, GOLD, n=9), B(0.024, 0.13, 0.014, -0.68 + i * 0.34, 2.38 - j * 0.36, 0.11, "#c9ced8", f="metal"), S(0.04, 0.045, 0.02, -0.61 + i * 0.34, 2.4 - j * 0.36, 0.115, ("#ff7fa8", "#7fcfc4", "#ffd76a", "#b79bea", "#8fc7ee")[(i + j * 2) % 5], n=7))]
    props.append(wall(kb, 8.0))
    taps.append({"id": "keys", "label": "Say hi", "icon": "people", "at": [8.0, 0.4, -2.3], "box": [2.0, 1.4, 0.7], "stand": [7.5, -1.3], "face": 180, "act": "hello"})
    props += door(10.1, "#3f8a9c", WHITE, glass="#ffe2b0", mat="#ffd76a")
    props.append(wall([B(1.5, 0.42, 0.08, 10.1, 3.2, 0.06, "#1f5a6b", r=0.12), O(0.11, 0.028, 9.72, 3.41, 0.13, "#ffe14d", n=14, g="neon"), B(0.62, 0.05, 0.04, 10.14, 3.385, 0.12, "#ffe14d", g="neon"), B(0.05, 0.12, 0.04, 10.42, 3.29, 0.12, "#ffe14d", g="neon"), B(0.05, 0.1, 0.04, 10.3, 3.3, 0.12, "#ffe14d", g="neon")]))
    taps.append({"id": "mine", "label": "My garage", "icon": "c-key", "at": [10.1, 0, Z + 0.1], "box": [1.4, 2.4, 0.4], "stand": [10.0, -2.9], "act": "go:garage.motors"})
    props.append(prop(use="dune-olive-tree", at=(10.3, 1.8), col=0))
    # a rope along the turntable's front, a red carpet
    post = [C(0.13, 0.025, 0, 0, 0, GOLD, n=16, f="metal"), C(0.022, 0.82, 0, 0, 0, GOLD, n=8, f="metal"), S(0.05, 0.05, 0.05, 0, 0.82, 0, GOLD, n=9, f="metal")]
    props.append(prop(post, many=[[-2.75, 2.1], [2.75, 2.1]], block=[0.2, 0.2], shadow=False))
    lamps += [{"at": [0, 3.2, -0.2], "col": "#ffdcae", "r": 5.0, "always": True}, {"at": [-4.9, 3.0, -0.8], "col": "#ffe2c0", "r": 4.0}, {"at": [4.95, 3.0, -0.8], "col": "#ffe2c0", "r": 4.0}, {"at": [-8.3, 2.2, -0.4], "col": "#ffd0a8", "r": 3.6}, {"at": [8.6, 2.2, -1.2], "col": "#ffd0b8", "r": 3.8}]
    # more floor in front: with a very long car the camera stands far back
    props.append(flat([B(22, 0.02, 7.0, 0, -0.03, 0, "#f4ece5"), B(22, 0.022, 0.1, 0, -0.03, -3.3, GOLD)], 0, 7.4))
    # a brass rail with small spotlights, each with its soft beam
    props.append(prop([B(9.6, 0.05, 0.05, 0, 0, 0, GOLD, f="metal")] + [q for x in (-4.4, -3.3, 3.3, 4.4) for q in (C(0.075, 0.24, x, -0.3, 0.02, GOLD, n=12, e=[16, 0, 0], f="metal"), S(0.055, 0.03, 0.055, x, -0.32, 0.06, "#fff3d0", n=8, g="glow"))], at=(0, 4.12, -3.0), block=False, shadow=False))
    spread(props, taps, lamps)
    return {"id": "motors", "name": "Car showroom", "icon": "c-mini", "kind": "room", "area": [-12.3, -3.35, 12.3, 3.55], "room": {"w": 25.2, "d": 8.0, "h": 4.5, "wall": "#f7e8e0", "wall2": "#efdbd2", "wallPat": "pinstripe", "floor": "#fbf7f3", "floor2": "#e3d6ce", "floorPat": "marble", "trim": WHITE}, "view": {"tall": 5.0, "wide": 5.0, "y": 1.5}, "arrive": {"start": {"at": [-11.0, -2.2]}, "garage": {"at": [11.5, -2.2]}, "drive": {"at": [2.4, 2.95]}}, "props": props, "taps": taps, "lamps": lamps}


# ---------- her garage ----------
def garage():
    props, taps, lamps = [], [], []
    LILAC, TEAL, PINK, SUN, INK = "#d9c8ec", "#2f7f8f", "#ff8fb8", "#ffd36b", "#463a5c"
    # brick above, a panel in teal below, a shelf rail
    props.append(wall([B(17, 1.0, 0.06, 0, 0, 0.02, TEAL), B(17, 0.06, 0.12, 0, 1.0, 0.04, CREAM), B(17, 0.12, 0.08, 0, 0, 0.04, CREAM)] + [B(17, 0.24, 0.24, 0, 4.0, 0.12, "#b98a5e", f="woodx")]))
    # ---- the roll-up door: out onto the road with her car
    DX, DW, DH = -4.95, 3.3, 2.75
    dr = [B(DW, DH, 0.03, DX, 0, 0.05, "#2b3468", g="pane"), S(1.0, 0.7, 0.03, DX - 0.8, 0.55, 0.06, "#9ccf98", n=14), S(0.9, 0.55, 0.03, DX + 0.9, 0.55, 0.06, "#86bf8d", n=14), B(DW, 0.62, 0.03, DX, 0, 0.07, "#8f88a8"), B(DW, 0.05, 0.035, DX, 0.6, 0.07, "#fff4ea")] + [B(0.4, 0.045, 0.036, DX - 1.2 + i * 0.8, 0.28, 0.07, "#fff4ea") for i in range(4)]
    dr += [B(0.2, DH + 0.14, 0.22, DX + k * (DW / 2 + 0.08), 0, 0.1, SUN) for k in (-1, 1)] + [B(DW + 0.56, 0.44, 0.3, DX, DH, 0.14, SUN, r=0.03), C(0.24, DW + 0.1, DX, DH - 0.14 - DW / 2, 0.2, "#f3eefb", n=14, e=[0, 0, 90])] + [B(DW - 0.02, 0.1, 0.04, DX, DH - 0.36 - i * 0.12, 0.12, ("#f3eefb", "#ddd2ec")[i % 2]) for i in range(3)] + [B(0.26, 0.45, 0.31, DX - 1.6 + i * 0.64, DH - 0.005, 0.141, INK, e=[0, 0, 0]) for i in range(0)]
    props.append(wall(dr)); props.append(flat([B(DW, 0.012, 1.0, 0, 0, 0, "#f3eefb")] + [B(0.28, 0.016, 0.9, -1.35 + i * 0.54, 0, 0, SUN, e=[0, 24, 0]) for i in range(6)], DX, Z + 0.52))
    taps.append({"id": "drive", "label": "Drive", "icon": "c-drive", "at": [DX, 0, Z + 0.15], "box": [DW, DH, 0.4], "stand": [DX + 0.9, -2.55], "face": 180, "act": "drive"})
    # ---- the lift: two yellow posts and arms; the arms go up and down with the car
    LX, LZ = 0.0, -0.6
    props.append(prop([q for s in (-1, 1) for q in (B(0.5, 0.05, 0.7, s * 3.45, 0, 0, INK, r=0.01), B(0.22, 2.75, 0.3, s * 3.45, 0, 0, SUN, r=0.04, f="gloss"), B(0.1, 2.5, 0.02, s * 3.45, 0.12, 0.155, INK), B(0.3, 0.16, 0.38, s * 3.45, 2.72, 0, TEAL, r=0.04), S(0.06, 0.06, 0.04, s * 3.45, 2.2, 0.17, ("#ff6a8a", "#7fe3a8")[s > 0], n=9, g="glow"))] + [B(6.96, 0.08, 0.12, 0, 2.84, -0.05, TEAL, r=0.02)], at=(LX, LZ), id="posts", block=False, shadow=False))
    props.append(prop([C(2.75, 0.03, 0, 0, 0, SUN, n=46), C(2.67, 0.036, 0, 0, 0, "#f7f1fb", n=40), H(2.4, 0, 0.05, 0.2, "#ffd9a0", b=2.0, flat=True)], at=(LX, LZ), block=[5.2, 3.6], shadow=False))
    props.append(prop([C(0.42, 0.06, 0, -0.06, 0, INK, n=26), C(1.5, 0.05, 0, 0, 0, "#cfc4de", n=36, f="metal"), O(1.5, 0.03, 0, 0.03, 0, SUN, n=36, e=[90, 0, 0])], at=(LX, 0.36, LZ), id="plate", block=False, shadow=False))
    props.append(prop([C(0.16, 0.33, 0, 0.03, 0, "#c9ced8", n=16, f="metal"), C(0.24, 0.12, 0, 0.03, 0, INK, n=16)], at=(LX, LZ), block=False, shadow=False))
    taps.append({"id": "lift", "label": "My car", "icon": "c-lift", "at": [LX, 0, LZ], "box": [3.9, 2.2, 2.4], "stand": [2.0, 1.9], "face": 205, "act": "lift"})
    # neon over the lift: a heart, a key and a wave of light
    nx, ny = 0.0, 3.1
    props.append(wall([B(3.3, 0.98, 0.07, nx, ny - 0.5, 0.05, "#2a2140", r=0.2), O(0.21, 0.035, nx - 1.0, ny, 0.14, "#ffe14d", g="neon", n=16), T(0.035, [[nx - 0.78, ny, 0.14], [nx + 0.42, ny, 0.14]], "#ffe14d", g="neon", n=2), T(0.032, [[nx + 0.38, ny, 0.14], [nx + 0.38, ny - 0.19, 0.14]], "#ffe14d", g="neon", n=2), T(0.032, [[nx + 0.16, ny, 0.14], [nx + 0.16, ny - 0.15, 0.14]], "#ffe14d", g="neon", n=2), F("heart", 0.5, 0.46, 0.04, nx + 1.0, ny - 0.24, 0.14, "#ff5f93", g="neon", n=4), H(2.0, nx, ny, 0.3, "#ff8fc0", b=0.9)]))
    # ---- tools on a pink board, neat rows, over a workbench with drawers
    tx = 3.95
    tb = [B(2.5, 1.5, 0.05, tx, 1.25, 0.04, "#ffc6da", f="dots"), B(2.6, 0.07, 0.1, tx, 2.75, 0.05, CREAM), B(2.6, 0.07, 0.1, tx, 1.2, 0.05, CREAM)]
    tb += [q for i, h in enumerate((0.5, 0.44, 0.38, 0.32, 0.27)) for q in (B(0.045, h, 0.025, tx - 1.05 + i * 0.17, 2.55 - h, 0.085, "#d5dae4", f="metal"), O(0.045 + 0.003 * (5 - i), 0.017, tx - 1.05 + i * 0.17, 2.58, 0.085, "#d5dae4", n=10, f="metal"), O(0.036, 0.015, tx - 1.05 + i * 0.17, 2.53 - h, 0.085, "#d5dae4", n=8, f="metal"))]
    tb += [q for i, c in enumerate(("#ff6a92", "#ffc23c", "#5fc7c0", "#8a78e0")) for q in (C(0.032, 0.2, tx + 0.0 + i * 0.15, 2.32, 0.09, c, n=8), C(0.011, 0.26, tx + 0.0 + i * 0.15, 2.07, 0.09, "#d5dae4", n=5))]
    tb += [B(0.05, 0.4, 0.035, tx + 0.78, 1.95, 0.09, "#b98a5e", f="woody"), B(0.27, 0.11, 0.09, tx + 0.78, 2.34, 0.09, "#ff6a92", r=0.02), B(0.05, 0.42, 0.03, tx + 1.05, 1.95, 0.09, SUN, e=[0, 0, 10]), O(0.09, 0.03, tx + 1.02, 2.43, 0.09, "#d5dae4", n=12, arc=270, f="metal")]
    tb += [q for i, c in enumerate(("#ff8fb8", "#ffd36b", "#8fd6f5", "#a5e6c8", "#cdb6ff", "#ff9d6b")) for q in (C(0.062, 0.2, tx - 1.0 + i * 0.17, 1.27, 0.14, c, n=12), C(0.045, 0.05, tx - 1.0 + i * 0.17, 1.47, 0.14, CREAM, n=10), S(0.02, 0.02, 0.02, tx - 1.0 + i * 0.17, 1.52, 0.14, INK, n=5))] + [B(1.2, 0.03, 0.16, tx - 0.56, 1.24, 0.13, CREAM)]
    props.append(wall(tb))
    bench = [B(2.6, 0.07, 0.72, 0, 0.88, 0, "#d9a873", r=0.015, f="woodx"), B(1.1, 0.84, 0.6, -0.68, 0.03, 0, "#ff7fa8", r=0.03, f="gloss"), B(0.08, 0.86, 0.08, 1.2, 0, 0.26, INK), B(0.08, 0.86, 0.08, 1.2, 0, -0.26, INK), B(1.3, 0.05, 0.6, 0.55, 0.28, 0, "#d9a873", f="woodx")] + [q for j in range(4) for q in (B(1.0, 0.17, 0.02, -0.68, 0.08 + j * 0.2, 0.305, "#ff9dbd", r=0.01), B(0.4, 0.025, 0.03, -0.68, 0.18 + j * 0.2, 0.325, CREAM))]
    bench += [B(0.4, 0.2, 0.2, 0.3, 0.33, 0, SUN, r=0.03), B(0.3, 0.03, 0.05, 0.3, 0.56, 0, INK), C(0.1, 0.2, 0.75, 0.33, 0, "#8fd6f5", n=12), C(0.09, 0.18, 0.98, 0.33, 0.06, "#cdb6ff", n=12), C(0.035, 0.1, -0.95, 0.95, 0.1, CREAM, top=0.045, n=10), B(0.34, 0.012, 0.24, 0.95, 0.95, 0.06, CREAM, e=[0, 14, 0]), B(0.1, 0.014, 0.1, 0.87, 0.955, 0.08, "#ff8fb8", e=[0, 14, 0]), B(0.1, 0.014, 0.1, 1.0, 0.955, 0.05, "#8fd6f5", e=[0, 14, 0])]
    props.append(prop(bench, at=(tx, Z + 0.42), block=[2.6, 0.9]))
    taps.append({"id": "spray", "label": "Spray paint", "icon": "c-spray", "at": [tx - 0.6, 0.9, Z + 0.4], "box": [1.3, 1.9, 0.8], "stand": [3.3, -2.35], "face": 180, "act": "spray"})
    taps.append({"id": "tools", "label": "Tools", "at": [tx + 0.75, 0.9, Z + 0.4], "box": [1.2, 1.9, 0.8], "stand": [4.6, -2.35], "face": 180, "act": "tools"})
    # radio on the bench; it plays
    props.append(prop([B(0.52, 0.3, 0.2, 0, 0, 0, "#7fd0c4", r=0.06, f="gloss"), C(0.09, 0.02, -0.14, 0.05, 0.1, CREAM, n=16, e=[90, 0, 0]), C(0.09, 0.02, 0.14, 0.05, 0.1, CREAM, n=16, e=[90, 0, 0]), B(0.16, 0.05, 0.02, 0, 0.2, 0.1, "#ffe9a8", g="glow"), T(0.012, [[-0.2, 0.3, 0], [-0.16, 0.4, 0], [0.16, 0.4, 0], [0.2, 0.3, 0]], CREAM, n=4), T(0.007, [[0.18, 0.3, -0.05], [0.32, 0.62, -0.05]], "#d5dae4", n=1)], at=(tx - 0.05, 0.95, Z + 0.5), id="radio", block=False, shadow=False))
    taps.append({"id": "radio", "label": "Radio", "icon": "music", "at": [tx - 0.02, 0.95, Z + 0.55], "box": [0.62, 0.62, 0.4], "stand": [3.95, -2.35], "face": 180, "act": "radio"})
    # ---- the shelf high on the wall: her other cars as little models (made by code)
    props.append(wall([B(3.4, 0.07, 0.5, -4.95, 3.42, 0.27, "#d9a873", f="woodx")] + [B(0.06, 0.28, 0.06, -4.95 + s * 1.5, 3.16, 0.1, INK) for s in (-1, 1)], id="shelf"))
    # ---- wheels on the wall, a stack to sit on
    props.append(wall([q for i, (x, y, rim, hub) in enumerate(((6.05, 2.35, "#ff9fc0", CREAM), (6.95, 2.5, CREAM, SUN), (6.05, 1.5, "#8fd6f5", CREAM), (6.95, 1.62, SUN, "#ff6a92"))) for q in move(wheel(0.4, INK, rim, hub), x, y, 0.16)]))
    # ---- wash corner on the right: bucket, sponge, a hose on its hook
    props.append(flat([C(1.05, 0.015, 0, 0, 0, "#8fd6e6", n=34), C(0.97, 0.02, 0, 0, 0, "#d3f0f5", n=34)] + [C(0.05, 0.024, math.cos(a) * 0.62, 0, math.sin(a) * 0.62, "#8fd6e6", n=8) for a in [i * 1.047 for i in range(6)]] + [C(0.16, 0.026, 0, 0, 0, "#a9b6c8", n=18)], 7.0, -1.2))
    wa = [C(0.24, 0.34, 0, 0, 0, "#ff7fa8", top=0.29, n=20), O(0.29, 0.02, 0, 0.34, 0, CREAM, n=22, e=[90, 0, 0]), C(0.27, 0.02, 0, 0.3, 0, "#c9eef6", n=20)] + [S(0.09 + 0.02 * (i % 3), 0.08, 0.09, math.cos(i * 1.3) * 0.17, 0.31, math.sin(i * 1.3) * 0.17, "#ffffff", n=8) for i in range(7)] + [B(0.26, 0.11, 0.17, 0.44, 0, 0.18, SUN, r=0.04, e=[0, 24, 0]), C(0.05, 0.2, -0.42, 0, 0.12, "#8a78e0", n=12), C(0.02, 0.07, -0.42, 0.2, 0.12, CREAM, n=8)]
    props.append(prop(wa, at=(7.0, -1.15), id="bucket", block=[0.9, 0.7]))
    props.append(wall([O(0.26, 0.035, 7.65, 1.6, 0.16, "#5fc7c0", n=22), O(0.2, 0.035, 7.65, 1.6, 0.2, "#4fb5ae", n=20), O(0.23, 0.035, 7.65, 1.6, 0.24, "#5fc7c0", n=20), B(0.1, 0.1, 0.2, 7.65, 1.83, 0.12, GOLD)]))
    taps.append({"id": "wash", "label": "Car wash", "icon": "c-wash", "at": [7.0, 0, -1.15], "box": [1.3, 1.0, 1.0], "stand": [6.2, -0.35], "face": 140, "act": "wash"})
    # ---- lounge at the front left: sofa, rug, a table of tyres, plants
    props.append(prop(use="sm-checker-rug-large", at=(-6.2, 1.55), ry=90, col=0, block=False)); props.append(prop(use="sc-slouch-sofa", at=(-7.35, 1.5), ry=90, col=0))
    props.append(prop([O(0.3, 0.12, 0, 0.12, 0, INK, n=20, e=[90, 0, 0]), O(0.3, 0.12, 0, 0.32, 0, "#5a4c74", n=20, e=[90, 0, 0]), C(0.42, 0.04, 0, 0.44, 0, "#ffd0df", n=28, f="gloss"), C(0.045, 0.1, -0.12, 0.48, 0.08, "#8fd6f5", n=10), B(0.26, 0.02, 0.2, 0.12, 0.48, -0.04, SUN, e=[0, 24, 0]), B(0.24, 0.02, 0.19, 0.12, 0.5, -0.04, "#ff8fb8", e=[0, 10, 0])], at=(-6.05, 1.5), block=[0.8, 0.8]))
    taps.append({"id": "sofa", "label": "Sit down", "icon": "seat", "at": [-7.35, 0, 1.5], "box": [0.9, 1.0, 1.9], "act": "sit", "seat": {"p": [-7.2, 0.42, 1.5], "ry": 90}})
    props.append(prop(use="monstera", at=(-7.6, -0.4), col=0)); props.append(prop(use="loft-big-palm", at=(7.7, 2.2), col=0)); props.append(prop(use="retro-fridge", at=(-7.65, -1.5), ry=90, col=0))
    taps.append({"id": "fridge", "label": "Lemonade", "at": [-7.6, 0, -1.5], "box": [0.8, 1.7, 0.8], "stand": [-6.8, -1.35], "face": 270, "act": "fridge"})
    props.append(flat([B(17, 0.02, 7.0, 0, -0.03, 0, "#f0e4f4"), B(17, 0.022, 0.16, 0, -0.03, -3.2, SUN)], 0, 7.4))
    # posters, a string of flags, lamps
    props.append(wall([B(0.86, 1.12, 0.03, -2.55, 1.32, 0.03, CREAM), B(0.76, 1.02, 0.035, -2.55, 1.37, 0.035, "#ffcf8f"), C(0.24, 0.02, -2.55, 1.98, 0.06, "#ff7f6b", n=20, e=[90, 0, 0]), B(0.76, 0.3, 0.02, -2.55, 1.37, 0.055, "#5fb7c0"), B(0.42, 0.12, 0.02, -2.55, 1.62, 0.07, "#ff5f93", r=0.03), B(0.22, 0.1, 0.02, -2.57, 1.73, 0.07, CREAM, r=0.03), C(0.045, 0.02, -2.68, 1.6, 0.09, INK, n=10, e=[90, 0, 0]), C(0.045, 0.02, -2.42, 1.6, 0.09, INK, n=10, e=[90, 0, 0])]))
    for x in (-3.7, 0.0, 3.7):
        props.append(prop([B(0.014, 0.6, 0.014, 0, 0.3, 0, INK), K(0.3, 0.24, 0, 0.06, 0, ("#ff8fb8", "#7fd0c4", "#ffd36b")[int((x + 4) // 3)], n=20), S(0.09, 0.09, 0.09, 0, 0.0, 0, "#fff0c0", n=10, g="glow"), H(1.1, 0, 0.02, 0.1, "#ffcf8a")], at=(x, 3.3, 0.55), block=False, shadow=False))
    props.append(prop([q for a, b in ((-8.2, -5.6), (-5.6, -1.9), (-1.9, 1.9), (1.9, 5.6), (5.6, 8.2)) for q in bulbs((a, 3.95, 0), (b, 3.95, 0), 0.32, int((b - a) / 0.42), size=0.05)], at=(0, -2.4), block=False, shadow=False))
    # ---- the doors: to the street, and to the showroom
    props += door(-7.75 + 0.55, "#ff9db0", CREAM, mat=SUN)
    taps.append({"id": "out", "label": "Go outside", "icon": "street", "at": [-7.2, 0, Z + 0.1], "box": [1.3, 2.4, 0.4], "stand": [-7.1, -2.75], "act": "go:avenue.garage"})
    # the way to the showroom is on the right-hand side wall
    side = move([B(1.5, 2.4, 0.12, 0, 0, 0.05, CREAM), B(1.24, 2.26, 0.1, 0, 0, 0.09, "#c23a5e"), B(0.88, 1.3, 0.05, 0, 0.8, 0.13, "#ffe2b0", g="pane"), B(0.88, 0.4, 0.04, 0, 0.22, 0.13, "#d9647f"), B(0.035, 0.5, 0.05, -0.5, 0.86, 0.2, GOLD), B(1.2, 0.42, 0.08, 0, 2.5, 0.06, "#c23a5e", r=0.12), B(0.6, 0.12, 0.03, 0, 2.6, 0.14, CREAM, r=0.04), B(0.34, 0.12, 0.03, -0.02, 2.7, 0.14, CREAM, r=0.04), C(0.055, 0.03, -0.17, 2.55, 0.16, SUN, n=10, e=[90, 0, 0]), C(0.055, 0.03, 0.17, 2.55, 0.16, SUN, n=10, e=[90, 0, 0])], 0, 0, 0, 1, -90)
    props.append(prop(side, at=(8.48, 0.85), block=False, shadow=False)); props.append(flat([B(0.8, 0.02, 1.5, 0, 0, 0, CREAM), B(0.66, 0.026, 1.36, 0, 0, 0, PINK)], 7.85, 0.85))
    taps.append({"id": "shop", "label": "Showroom", "icon": "c-mini", "at": [8.4, 0, 0.85], "box": [1.3, 2.4, 0.4], "ry": -90, "stand": [7.6, 0.85], "face": 90, "act": "go:motors.garage"})
    lamps += [{"at": [0, 3.1, 0.0], "col": "#ffdcae", "r": 4.6, "always": True}, {"at": [-6.2, 2.4, 0.6], "col": "#ffc9a0", "r": 3.8}, {"at": [4.0, 2.6, -2.4], "col": "#ffd6e0", "r": 3.6}, {"at": [0, 3.1, -3.2], "col": "#ff9fd0", "r": 3.0}, {"at": [7.0, 2.4, -0.4], "col": "#bfeaf5", "r": 3.0}]
    return {"id": "garage", "name": "My garage", "icon": "c-key", "kind": "room", "area": [-8.0, -3.0, 8.0, 3.5], "room": {"w": 17, "d": 8.0, "h": 4.3, "wall": "#e6d6f2", "wall2": "#d3bfe6", "wallPat": "brick", "floor": "#fff4f8", "floor2": "#ffb3cd", "floorPat": "checker", "trim": CREAM}, "view": {"tall": 4.9, "wide": 4.8, "y": 1.45}, "arrive": {"start": {"at": [-6.6, -2.0]}, "motors": {"at": [6.9, 0.85]}, "drive": {"at": [-2.6, 1.9]}}, "props": props, "taps": taps, "lamps": lamps}


if __name__ == "__main__":
    out = os.path.join(os.path.dirname(__file__), "..", "src", "data", "places")
    for f in (motors, garage):
        d = f(); save(os.path.join(out, d["id"] + ".json"), d)
