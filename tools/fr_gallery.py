"""The museum under the pyramid: red walls, gold frames, a winged statue, an easel and one empty frame. The paintings are drawn in code, see src/world/france/masters.ts."""
from fr_riverkit import *

W, DP, HT = 9.8, 5.8, 4.3; Z = -DP / 2; GOLDD = "#c98f2e"; GOLDL = "#f4d27c"; MARB = "#fbf4ea"; MARBD = "#e9ddcf"; WOOD = "#c08a55"
props, taps = [], []
def tap(id, label, icon, at, box, stand, act, face=None, **k):
    q = {"id": id, "label": label, "at": at, "box": box, "stand": stand, "act": act, **k}
    if icon: q["icon"] = icon
    if face is not None: q["face"] = face
    taps.append(q)
def frame(x, y, w, h, t=0.09, d=0.07):
    """A gilded frame around a picture w by h whose middle is x, y, flat on the wall."""
    o = [B(t, h + t * 2, d, x + s * (w + t) / 2, y - h / 2 - t, d / 2, GOLDD) for s in (-1, 1)] + [B(w + t * 2, t, d, x, y + s * (h + t) / 2 - t / 2, d / 2, GOLDD) for s in (-1, 1)]
    i = t * 0.32; o += [B(i, h + i, d + 0.02, x + s * (w + i) / 2, y - (h + i) / 2, d / 2, GOLDL) for s in (-1, 1)] + [B(w + i * 2, i, d + 0.02, x, y + s * (h + i) / 2 - i / 2, d / 2, GOLDL) for s in (-1, 1)]
    return o + [S(t * 0.66, t * 0.66, 0.04, x + a * (w + t) / 2, y + b * (h + t) / 2, d, GOLDL, n=9) for a in (-1, 1) for b in (-1, 1)] + [F("flower", t * 1.9, t * 1.3, 0.03, x, y + (h + t) / 2 + 0.01, d, GOLDL, n=6)]

# ---------- the walls: a marble foot, gold lines, pilasters, a cornice ----------
trim = [B(W, 0.62, 0.05, 0, 0, 0.025, MARBD), B(W, 0.07, 0.09, 0, 0.62, 0.04, MARB, r=0.015), B(W, 0.14, 0.12, 0, 0, 0.06, MARB, r=0.02), B(W, 0.34, 0.16, 0, HT - 0.36, 0.08, MARB), B(W, 0.1, 0.3, 0, HT - 0.1, 0.15, "#ffffff"), B(W, 0.05, 0.19, 0, HT - 0.42, 0.09, GOLDL)]
trim += [B(0.12, 0.13, 0.12, -W / 2 + 0.16 + i * 0.27, HT - 0.24, 0.2, "#ffffff") for i in range(36)]
trim += [p for x in (-3.2, 2.86) for p in (B(0.24, HT - 1.1, 0.08, x, 0.69, 0.04, MARB), B(0.34, 0.16, 0.13, x, HT - 0.58, 0.06, GOLDL), B(0.32, 0.16, 0.12, x, 0.69, 0.06, "#ffffff", r=0.02))]
quiet(props, trim, at=(0, Z))
for s in (-1, 1): quiet(props, [B(0.05, 0.62, DP, 0, 0, 0, MARBD), B(0.09, 0.07, DP, 0, 0.62, 0, MARB), B(0.16, 0.34, DP, 0, HT - 0.36, 0, MARB)], at=(s * (W / 2 - 0.03), 0))

# ---------- the way out: a tall doorway with the pyramid behind it ----------
DX = -4.05
door = [B(1.2, 2.5, 0.03, 0, 0, 0.03, "#bfe6fa"), B(1.2, 0.7, 0.032, 0, 0, 0.032, "#f0dfc4"), F("tri", 1.1, 1.05, 0.01, 0, 1.2, 0.052, "#8fd0ea", e=[0, 0, 180]), *[T(0.012, [[0, 1.7, 0.066], [x, 0.7, 0.066]], "#ffffff", n=4) for x in (-0.55, -0.2, 0.2, 0.55)], *[T(0.01, [[-w, y, 0.066], [w, y, 0.066]], "#ffffff", n=4) for y, w in ((0.98, 0.38), (1.3, 0.22))]]
door += [p for s in (-1, 1) for p in (B(0.18, 2.6, 0.2, s * 0.68, 0, 0.1, MARB, r=0.02), B(0.24, 0.16, 0.26, s * 0.68, 0, 0.12, "#ffffff", r=0.02))] + [B(1.72, 0.2, 0.26, 0, 2.56, 0.12, MARB, r=0.02), D(0.5, 0.28, 0.1, 0, 2.76, 0.12, GOLDL, n=18), B(1.1, 0.012, 0.7, 0, 0, 0.45, "#b23a4b"), B(0.98, 0.014, 0.6, 0, 0, 0.45, "#d8596a")]
quiet(props, door, at=(DX, Z)); tap("out", "Go outside", "go-out", [DX, 0, Z + 0.15], [1.3, 2.5, 0.4], [DX, -1.75], "go:fr-louvre.fr-gallery", 180)

# ---------- eight pictures in two rows, the wide one, and the empty frame ----------
PX, PY, PW, PH = -2.62, (2.86, 1.62), 0.76, 0.95; NAMES = ("Smile", "Starry night", "Pearl", "Sunflowers", "Big wave", "Water lilies", "Dancer", "Golden girl")
pics = []
for i in range(8):
    x = PX + (i % 4) * 1.02; y = PY[i // 4]; pics += frame(x, y, PW, PH); tap(f"pic{i}", NAMES[i], "s-mx-frame" if i == 5 else None, [round(x, 2), round(y - PH / 2, 2), Z + 0.1], [0.94, 1.12, 0.2], [round(x, 2), -1.7], f"see:{i}", 180)
SX, SY, SW, SH = 1.9, 3.29, 1.44, 0.72; pics += frame(SX, SY, SW, SH, 0.07); tap("pic8", "Sunday park", None, [SX, SY - SH / 2, Z + 0.1], [1.6, 0.86, 0.2], [SX - 1.3, -1.6], "see:8", 150)
quiet(props, pics, at=(0, Z))
BX, BY, BW, BH = 1.9, 1.54, 1.72, 2.15   # the big empty frame: she steps into it
put(props, [B(2.2, 0.36, 0.7, 0, 0, 0.35, MARB, r=0.03), B(2.3, 0.07, 0.78, 0, 0.33, 0.37, "#ffffff", r=0.02), B(1.2, 0.17, 0.3, 0, 0, 0.88, MARB, r=0.02), F("star", 0.24, 0.24, 0.012, 0, 0.41, 0.42, GOLDL, e=[-90, 0, 0])], at=(BX, Z), block=[2.3, 1.75])
quiet(props, [{**p, "p": [p["p"][0], p["p"][1], p["p"][2] + 0.62]} for p in frame(0, BY, BW, BH, 0.15, 0.1)], at=(BX, Z))
tap("pose", "Be a painting", "f-gown", [BX, 0.5, Z + 0.6], [1.9, 2.0, 0.4], [BX, -1.35 + 0.05], "pose", 180)

# ---------- the winged statue in her niche, and a dancer who turns ----------
VX = 3.95
quiet(props, [B(1.36, 2.3, 0.04, 0, 0.5, 0.03, "#7f2d3b"), C(0.68, 0.04, 0, 2.8, 0.01, "#7f2d3b", n=28, e=[90, 0, 0]), O(0.7, 0.05, 0, 2.8, 0.05, GOLDL, n=28, arc=180), *[B(0.1, 2.15, 0.1, s * 0.7, 0.66, 0.05, GOLDL, r=0.02) for s in (-1, 1)]], at=(VX, Z))
put(props, [B(1.5, 0.2, 1.1, 0, 0, 0, MARBD, r=0.02), B(1.2, 0.2, 0.9, 0, 0.2, 0, MARB, r=0.02), B(0.8, 0.34, 0.6, 0, 0.4, 0, MARBD, r=0.03)], at=(VX, Z + 0.6), block=[1.5, 1.1])
# each wing: a strong upper edge and two layers of long feathers hanging from it
def wing(s):
    o = [T(0.055, [[s * 0.08, 1.86, -0.1], [s * 0.3, 2.18, -0.18], [s * 0.62, 2.36, -0.24], [s * 0.84, 2.24, -0.24]], "#ffffff", n=6)]
    for r, (n, ln, z) in enumerate(((7, 0.62, -0.23), (6, 0.36, -0.18))):
        for i in range(n):
            t = i / (n - 1); x = 0.14 + t * 0.68; y = 1.92 + math.sin(t * 2.2) * 0.42; l = ln * (0.72 + 0.5 * math.sin(0.5 + t * 2)); a = 6 + t * 26
            o.append(S(0.062, l / 2, 0.022, s * (x + math.sin(math.radians(a)) * l / 2), y - l / 2 * math.cos(math.radians(a)), z + i * 0.004, MARB if (i + r) % 2 else "#ffffff", n=8, e=[0, 0, s * a]))
    return o
props.append(prop([C(0.3, 0.86, 0, 0.74, 0, MARB, top=0.15, n=18), *[T(0.028, [[a, 1.6, 0.1], [a * 1.5 + 0.03, 1.2, 0.2], [a * 2.1 - 0.02, 0.78, 0.27]], "#ffffff", n=5) for a in (-0.12, -0.06, 0, 0.06, 0.12)], S(0.17, 0.24, 0.13, 0, 1.76, 0, MARB, n=14), T(0.04, [[-0.13, 1.66, 0.08], [0.02, 1.72, 0.15], [0.15, 1.92, 0.06]], "#ffffff", n=5), C(0.05, 0.14, 0, 1.94, 0, MARB, n=10), S(0.11, 0.135, 0.12, 0, 2.16, 0, MARB, n=14), S(0.12, 0.09, 0.12, 0, 2.23, -0.02, "#ffffff", n=12), S(0.06, 0.06, 0.06, 0, 2.27, -0.13, "#ffffff", n=8), T(0.042, [[0.15, 1.9, 0], [0.32, 2.02, 0.1], [0.4, 2.3, 0.14]], MARB, n=6), T(0.042, [[-0.15, 1.9, 0], [-0.28, 1.66, 0.1], [-0.2, 1.44, 0.2]], MARB, n=6), O(0.1, 0.018, 0.42, 2.38, 0.14, GOLDL, n=16), *wing(-1), *wing(1)], at=(VX, Z + 0.6), block=False, id="wings"))
tap("wings", "Winged statue", "star", [VX, 0.8, Z + 0.6], [1.4, 1.8, 0.8], [VX - 0.75, -1.05], "wings", 150)
put(props, [C(0.36, 0.1, 0, 0, 0, MARBD, n=26), C(0.27, 0.62, 0, 0.1, 0, MARB, n=26, top=0.25), C(0.34, 0.08, 0, 0.72, 0, "#ffffff", n=26)], at=(-4.15, 0.35), block=[0.72, 0.72])
BRZ = "#8a6a4c"; BRL = "#b48a5c"
props.append(prop([C(0.2, 0.05, 0, 0.8, 0, BRZ, n=20), T(0.026, [[0, 0.85, 0], [0, 1.1, 0.01], [0, 1.3, 0]], BRZ, n=7), T(0.026, [[0, 1.3, 0], [-0.17, 1.2, 0.04], [-0.03, 1.08, 0.03]], BRZ, n=7), C(0.24, 0.1, 0, 1.27, 0, "#f2b9c6", top=0.09, n=20), O(0.235, 0.014, 0, 1.27, 0, "#ffd9e2", n=20, e=[90, 0, 0]), S(0.075, 0.12, 0.06, 0, 1.46, 0, BRZ, n=12), C(0.02, 0.07, 0, 1.55, 0, BRZ, n=8), S(0.06, 0.07, 0.062, 0, 1.67, 0, BRZ, n=12), S(0.03, 0.03, 0.03, 0, 1.75, -0.02, BRL, n=8), *[T(0.017, [[s * 0.07, 1.54, 0], [s * 0.19, 1.68, 0.03], [s * 0.05, 1.86, 0.02]], BRZ, n=6) for s in (-1, 1)]], at=(-4.15, 0.35), block=False, id="dancer"))
tap("dancer", "Bronze dancer", "fe-dance", [-4.15, 0.8, 0.35], [0.8, 1.2, 0.8], [-3.35, 0.75], "dancer", -110)

# ---------- the easel, a painter's stool, a bench, plants, a rope ----------
EX, EZ = 3.2, 0.5
put(props, [C(.026, 2.2, s * .36, 0, .0, WOOD, n=10, e=[0, 0, s * 7]) for s in (-1, 1)] + [C(.026, 2.05, 0, 0, -.4, WOOD, n=10, e=[12, 0, 0]), B(.96, .05, .12, 0, .86, .05, WOOD, r=.012), B(.7, .045, .04, 0, 1.98, -.03, WOOD, r=.01), B(.12, .07, .06, 0, 1.95, .02, WOOD, r=.01), B(.82, 1.02, .035, 0, .92, .02, "#e8dcc6")], at=(EX, EZ), block=[1.0, 0.7])
quiet(props, [C(0.95, 0.008, 0, 0, 0, "#efe2cd", n=36), *[S(0.07, 0.005, 0.06, x, 0.009, z, c, n=10) for x, z, c in ((-0.5, 0.35, "#f0627f"), (0.42, 0.5, "#7fb4e0"), (0.1, 0.62, "#ffd95e"), (-0.2, 0.55, "#8fc9a0"), (0.6, 0.2, "#b79ae0"))]], at=(EX, EZ))
put(props, [C(0.2, 0.05, 0, 0.62, 0, WOOD, n=20), *[C(0.018, 0.62, math.cos(a) * 0.13, 0, math.sin(a) * 0.13, WOOD, n=7) for a in (0.5, 2.6, 4.7)], C(0.07, 0.15, 0.06, 0.67, 0.03, "#7fb4e0", n=14), *[C(0.009, 0.24, 0.06 + math.cos(i * 1.7) * 0.03, 0.74, 0.03 + math.sin(i * 1.7) * 0.03, "#d9a86c", n=5) for i in range(5)], *[S(0.018, 0.03, 0.018, 0.06 + math.cos(i * 1.7) * 0.03, 0.99, 0.03 + math.sin(i * 1.7) * 0.03, c, n=7) for i, c in enumerate(("#f0627f", "#ffd95e", "#5fb4e6", "#8fc9a0", "#b79ae0"))], F("cloud", 0.2, 0.15, 0.012, -0.07, 0.68, 0.0, "#fff1da", n=8, e=[-90, 0, 0])], at=(4.2, 0.75), block=[0.45, 0.45])
tap("paint", "Paint it", "s-mx-brush", [EX, 0.8, EZ + 0.05], [1.0, 1.25, 0.4], [EX - 0.86, EZ + 0.42], "paint", 60)
put(props, [B(1.7, 0.16, 0.56, 0, 0.36, 0, "#c24a5c", r=0.06, f="velvet"), B(1.6, 0.06, 0.48, 0, 0.31, 0, GOLDD, r=0.01), *[C(0.035, 0.32, x, 0, z, GOLDL, n=10, top=0.05) for x in (-0.7, 0.7) for z in (-0.18, 0.18)]], at=(-1.1, 0.5), block=[1.7, 0.56])
tap("bench", "Sit down", "seat", [-1.1, 0.2, 0.5], [1.7, 0.6, 0.56], [-1.1, 1.05], "sit", seat={"p": [-0.75, 0.5, 0.48], "ry": 180})
for x in (-4.4,): put(props, [C(0.2, 0.34, 0, 0, 0, "#e9ddcf", n=20, top=0.25), *[T(0.018, [[0, 0.3, 0], [math.cos(a) * 0.16, 0.8, math.sin(a) * 0.16], [math.cos(a) * 0.4, 0.95 + 0.2 * (i % 2), math.sin(a) * 0.4]], "#6fae78", n=5, g="sway") for i, a in enumerate([k * 0.79 for k in range(8)])], *[S(0.17, 0.03, 0.08, math.cos(a) * 0.36, 0.95 + 0.2 * (i % 2), math.sin(a) * 0.36, "#5a9f6a" if i % 2 else "#7fbf86", n=8, g="sway", e=[0, -math.degrees(a), -20]) for i, a in enumerate([k * 0.79 for k in range(8)])]], at=(x, 1.75), block=[0.5, 0.5])

place = {"id": "fr-gallery", "name": "Museum", "icon": "f-canvas", "kind": "room", "area": [-4.6, -2.6, 4.6, 2.7], "room": {"w": W, "d": DP, "h": HT, "wall": "#b34a58", "wall2": "#a8424f", "wallPat": "damask", "floor": "#dba974", "floor2": "#cb9660", "floorPat": "herringbone", "trim": MARB}, "view": {"wide": 3.7},
         "lamps": [{"at": [-1.1, 2.6, 0.2], "r": 4.2, "col": "#ffe6c4"}, {"at": [1.9, 2.6, 0.2], "r": 3.8, "col": "#ffe6c4"}, {"at": [3.7, 2.4, 1.2], "r": 3.0, "col": "#ffe6c4"}, {"at": [-3.6, 2.4, 0.6], "r": 3.0, "col": "#ffe6c4"}],
         "props": props, "arrive": {"start": {"at": [DX, -1.55], "face": 20}}, "taps": taps}
finish("fr-gallery.json", place)
