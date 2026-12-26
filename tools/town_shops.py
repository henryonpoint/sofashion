"""The rooms of the avenue: subway station, bakery, games arcade and furniture showroom."""
import json, math, random
from townkit import *
import town_street as T_

GOLD = "gold"


def slab(x0, z0, x1, z1, y, h, c, **k):
    """A box given by its corners on the floor."""
    return B(x1 - x0, h, z1 - z0, (x0 + x1) / 2, y, (z0 + z1) / 2, c, **k)


def pixels(rows, cols, size, x, y, z, t=0.03):
    """A mosaic: one letter per little tile. x, y is the middle of the bottom."""
    out = []; w = len(rows[0])
    for j, row in enumerate(rows):
        i = 0
        while i < w:
            k = i
            k += 1
            if row[i] in cols:
                out.append(B((k - i) * size - 0.012, size - 0.012, t, x + ((i + k) / 2 - w / 2) * size, y + (len(rows) - 1 - j) * size, z, cols[row[i]]))
            i = k
    return out


def poster(x, y, z, w, h, c, pic): return [B(w + 0.08, h + 0.08, 0.04, x, y - 0.04, z, "white", r=0), B(w, h, 0.05, x, y, z + 0.005, c)] + move(pic, x, y + h / 2, z + 0.06)


# ---------------------------------------------------------------- subway
def subway():
    props, taps, lamps = [], [], []
    CR, LIL, PUR = "#fff3e4", "#d9c8f7", "#7a4fd0"
    # platform, edge and track
    base = [slab(-12, -1.62, 12, 6.0, -1.04, 1.0, "#e9dcf2")]
    # wide wall of glazed tiles behind the track, with an arch around every picture
    wall = [B(26, 7.0, 0.2, 0, -1.0, -4.6, "#fffaff", g="brick"), B(26, 0.3, 0.12, 0, 0.42, -4.46, "#7fd6c8"), B(26, 0.08, 0.14, 0, 0.72, -4.45, GOLD), B(26, 0.08, 0.14, 0, 0.34, -4.45, GOLD), B(26, 0.9, 0.1, 0, -1.0, -4.45, "#b8a6df")]
    arts = {
        "street": (["............yy..", "....gg......yy..", "...ggggg........", "...gwgwg..pppp..", "...ggggg..pwpp..", ".bb.gwgw..pppp..", "bbbbgggg..ppwp..", "bwbbgwgw.opppp..", "bbbbggggoooowp..", "bbwbgwgwowoopptt", "bbbbggggooooppTT", "tttttttttttttttt"], {"y": "yellow", "g": "#8fb4f5", "w": "#fff3b0", "p": "#ff8fb8", "b": "#c58bff", "o": "#ffb35c", "t": "#4fb879", "T": "#3c9a6b"}),
        "park": (["................", ".yy......ggg....", "yyyy....ggggg...", "yyyy...gggGggg..", ".yy....gGggggg..", ".......ggggggg..", "..p.....ggGgg...", ".ppp......B.....", "..p...r...B..o..", "..g..rrr..B.ooo.", "..g...r...B..o..", "GGGGGGGGGGGGGGGG"], {"y": "yellow", "g": "#6fcf8f", "G": "#3fa873", "B": "#a86a45", "p": "#ff8fb8", "r": "#ff5a92", "o": "#ffb35c"}),
        "avenue": ([".......yy.......", ".......yy.......", ".....b.bb.b.....", "....b.b..b.b....", "....b.pppp.b....", "..b....pp....b..", ".b.b...pp...b.b.", ".b..b..pp..b..b.", ".b.pppppppppp.b.", "....pppppppp....", "bbbbbbbbbbbbbbbb", "pppppppppppppppp"], {"y": GOLD, "b": "#6fcbe8", "p": "#c58bff", "t": "#ff9ec4"}),
        "beach": (["................", "..yyyy......r...", ".yyyyyy....rr...", ".yyyyyy...rrr...", ".yyyyyy..rrrr...", "..yyyy......w...", "bbbbbbb.wwwwwww.", "cbbbcbbb.wwwww.b", "bbcbbbbbbbbbbbbb", "bbbbbcbbbbcbbbcb", "ssssbbbbsssssbbb", "ssssssssssssssss"], {"y": "yellow", "r": "#ff5a92", "w": "white", "b": "#4fb4ea", "c": "#a9e2ff", "s": "#ffdf9a"}),
    }
    for i, (k, x) in enumerate((("street", -6.0), ("park", -2.0), ("avenue", 2.0), ("beach", 6.0))):
        c = ("#ffc4d9", "#c9ecc8", "#e3d2ff", "#bfe9ff")[i]; rows, cols = arts[k]
        wall += [B(3.1, 2.0, 0.08, x, 0.95, -4.46, CR), F("half", 3.1, 3.1, 0.08, x, 2.95, -4.46, CR, n=12), B(2.8, 2.0, 0.08, x, 0.95, -4.43, c), F("half", 2.8, 2.8, 0.08, x, 2.95, -4.43, c, n=12)]
        ring = ("#ff5a92", "#3fa873", "#9a62e8", "#3f8fe8")[i]; wall += [B(0.15, 0.15, 0.04, x + math.cos(a) * 1.3, 2.88 + math.sin(a) * 1.3, -4.37, (ring, "#fff8f0")[j % 2], e=[0, 0, math.degrees(a)]) for j in range(21) for a in [math.pi * j / 20]] + [B(0.15, 0.15, 0.04, x + s * 1.3, 1.02 + j * 0.2, -4.37, (ring, "#fff8f0")[j % 2]) for j in range(1, 10) for s in (-1, 1)] + [F("cloud", 0.7, 0.4, 0.04, x - 0.45, 3.25, -4.37, "#fff8f0", n=4), F("cloud", 0.45, 0.26, 0.04, x + 0.5, 3.5, -4.37, "#fff8f0", n=4)]
        wall += pixels(rows, cols, 0.152, x, 1.02, -4.37) + [S(0.1, 0.1, 0.05, x, 4.42, -4.4, GOLD, n=8)]
    wall += [q for x in (-8, -4, 0, 4, 8) for q in (B(0.62, 4.3, 0.3, x, 0, -4.4, PUR), B(0.5, 4.3, 0.34, x, 0, -4.4, "#8d64e0"), B(0.8, 0.22, 0.46, x, 4.25, -4.4, GOLD), F("flower", 0.34, 0.34, 0.05, x, 3.4, -4.2, "#ffd9ec", n=2), T(0.13, [[x, 4.45, -4.35], [x, 5.2, -3.9], [x, 5.7, -2.6], [x, 5.8, 0]], "#8d64e0", n=4))]
    wall += [B(26, 0.2, 4.8, 0, 5.72, -2.2, "#cbb7f2"), B(26, 0.16, 0.5, 0, 4.6, -4.3, "ledge")]
    props += [prop(base, at=(0, 0), block=False, shadow=False), prop(wall, at=(0, 0), block=False, shadow=False)]
    track = [slab(-13, -4.5, 13, -1.6, -1.06, 0.06, "#8b7ab5")] + [B(0.22, 0.05, 2.2, -12.6, -1.0, -3.0, "#a9713f", rep=[29, 0.9, 0, 0])] + [B(26, 0.09, 0.09, 0, -0.95, z, "#dfe3f2") for z in (-3.7, -2.3)]
    edge = [slab(-12, -1.62, 12, -1.42, 0.0, 0.03, "#fff8f2"), slab(-12, -1.42, 12, -1.12, 0.0, 0.026, "#ffd95e"), C(0.045, 0.02, -11.9, 0.02, -1.27, "#ffb52e", n=6, rep=[80, 0.3, 0, 0])]
    props += [prop(track, at=(0, 0), block=False, shadow=False), prop(edge, at=(0, 0), block=False, shadow=False)]
    # lamps on brackets along the platform
    lamp = [C(0.02, 1.4, 0, 4.4, 0, GOLD, n=6), S(0.06, 0.05, 0.06, 0, 4.36, 0, GOLD, n=8), S(0.2, 0.2, 0.2, 0, 4.0, 0, "#fff0c0", n=14, g="glow"), C(0.24, 0.04, 0, 4.36, 0, PUR, top=0.08, n=16), H(0.8, 0, 4.15, 0.25)]
    props.append(prop(lamp, many=[[x, -0.3] for x in (-7.8, -4.6, -1.4, 1.8, 5.0, 8.2)], block=False, shadow=False))
    # stairs up to the street, on the left
    st = [B(0.27, 0.2 * (i + 1), 1.7, -0.13 - i * 0.25, 0, 0, ("#fff3e4", "#f1e2f4")[i % 2]) for i in range(11)] + [B(0.05, 0.03, 1.7, -0.02 - i * 0.25, 0.2 * (i + 1) - 0.02, 0, "#ffd95e") for i in range(11)]
    side = [T(0.035, [[0.0, 0.95, z], [-2.75, 3.15, z]], GOLD, n=2) for z in (-0.86, 0.86)] + [C(0.022, 0.9, -0.1 - i * 0.5, 0.1 + 0.4 * i, z, GOLD, n=6) for z in (-0.86, 0.86) for i in range(6)] + [S(0.07, 0.07, 0.07, 0, 0.92, z, GOLD, n=8) for z in (-0.86, 0.86)]
    pier = [B(2.6, 7, 3.2, -4.1, -0.2, 0, LIL, g="brick"), B(0.2, 7, 3.3, -2.75, 2.2 - 0.2, 0, LIL), H(1.6, -2.6, 3.4, 0.9, "#fff0c0")]
    props += [prop(st + side + pier, at=(-6.2, -0.05), block=False, shadow=False), prop([B(0.2, 0.1, 0.2, 0, 0, 0, "#fff3e4")], at=(-7.75, -0.05), block=[2.8, 1.9], shadow=False)]
    sign = [C(0.016, 1.6, -0.6, 3.2, 0, GOLD, n=5), C(0.016, 1.6, 0.6, 3.2, 0, GOLD, n=5), B(1.7, 0.56, 0.1, 0, 2.66, 0, PUR, r=0.05), B(1.6, 0.46, 0.12, 0, 2.71, 0, "#8d64e0", r=0.04), F("tri", 0.26, 0.2, 0.05, -0.5, 3.02, 0.08, "yellow", n=1, e=[180, 0, 0]), B(0.09, 0.18, 0.05, -0.5, 2.76, 0.08, "yellow"), *move([B(0.16, 0.34, 0.05, -0.2, 0, 0, "#ffd0e2"), B(0.16, 0.24, 0.05, 0, 0, 0, "#fff3b0"), B(0.16, 0.3, 0.05, 0.2, 0, 0, "#bfe9ff")], 0.28, 2.76, 0.07)]
    props.append(prop(sign, at=(-5.9, 0.9), block=False, shadow=False))
    taps.append({"id": "up", "label": "Go up", "icon": "s-up", "at": [-6.3, 0, 0], "box": [1.4, 1.9, 1.8], "stand": [-5.75, -0.05], "face": -90, "act": "up"})
    # the route map
    dot = lambda x, y, c, k=1.0: [C(0.13 * k, 0.03, x, y, 0.09, "white", n=16, e=[90, 0, 0]), C(0.095 * k, 0.04, x, y, 0.09, c, n=16, e=[90, 0, 0])]
    rmap = [C(0.045, 2.2, s * 0.86, 0, 0, PUR, n=8) for s in (-1, 1)] + [S(0.08, 0.08, 0.08, s * 0.86, 2.28, 0, GOLD, n=8) for s in (-1, 1)] + [B(1.86, 1.36, 0.1, 0, 0.88, 0, PUR, r=0.05), B(1.7, 1.2, 0.12, 0, 0.96, 0, "#fffaf2", r=0.04)]
    rmap += [T(0.03, [[-0.62, 1.86, 0.08], [-0.2, 1.86, 0.08], [0.1, 1.6, 0.08], [0.62, 1.6, 0.08]], "#ff5a92", n=4), T(0.03, [[-0.2, 1.86, 0.075], [-0.5, 1.5, 0.075], [-0.5, 1.25, 0.075]], "#3fbf9a", n=4), T(0.03, [[0.1, 1.6, 0.085], [0.12, 1.3, 0.085], [0.6, 1.2, 0.085]], "#5a9bf0", n=4)] + dot(-0.62, 1.86, "#ff5a92") + dot(0.62, 1.6, "#c58bff") + dot(-0.5, 1.22, "#3fbf9a") + dot(0.6, 1.2, "#5a9bf0") + dot(0.1, 1.6, "#ffd95e", 0.8)
    props.append(prop(rmap, at=(1.75, -0.35), block=[1.9, 0.4]))
    taps.append({"id": "map", "label": "Pick a stop", "icon": "s-route", "at": [1.75, 0.5, -0.35], "box": [1.9, 1.9, 0.4], "stand": [1.45, 0.3], "face": 150, "act": "map"})
    # snack machine, bench, plants, busker's corner
    vend = [B(1.05, 2.05, 0.66, 0, 0, 0, "#ff7fae", r=0.07), B(0.66, 1.28, 0.05, -0.12, 0.62, 0.32, "#fff1c9", g="glow"), B(0.2, 0.4, 0.06, 0.38, 1.1, 0.32, "#fff4f8", r=0.02), B(0.7, 0.2, 0.05, -0.1, 0.24, 0.32, "#8c3560", r=0.02), F("heart", 0.36, 0.34, 0.06, 0, 1.94 - 0.03, 0.36, "white")] + [q for j in range(4) for i in range(3) for q in (B(0.15, 0.2, 0.06, -0.33 + i * 0.21, 0.68 + j * 0.31, 0.36, ("#ff9d4d", "#7fd6c8", "#c58bff", "#ffd95e", "#ff5a92")[(i * 2 + j) % 5], r=0.02),)] + [B(0.66, 0.025, 0.08, -0.12, 0.65 + j * 0.31, 0.35, "white") for j in range(4)]
    props.append(prop(vend, at=(4.35, -0.5), id="vend", block=[1.1, 0.7]))
    taps.append({"id": "snack", "label": "Snack", "icon": "s-snack", "at": [4.35, 0, -0.45], "box": [1.05, 2.05, 0.7], "stand": [4.35, 0.35], "face": 180, "act": "snack"})
    props.append(prop(use="park-bench", many=[[-3.0, -0.55]], col=["#7fd6c8", "#35285c"])); taps.append({"id": "bench", "label": "Sit down", "icon": "seat", "at": [-3.0, 0, -0.55], "box": [1.7, 1.0, 0.6], "act": "sit", "seat": {"p": [-3.0, 0.48, -0.52]}})
    props.append(prop(use="planter-box", many=[[8.1, -0.55]], col=["#8d64e0", "#ffd95e", "#ff8fb8"])); props.append(prop(use="bin", at=(3.35, -0.6), col=["#a5ecd4", "#fff4f8"]))
    rug = [C(0.9, 0.012, 0, 0, 0, "#ff9ec4", n=24), C(0.72, 0.016, 0, 0, 0, "#ffd9ec", n=24)]; case = [B(0.95, 0.09, 0.34, 0, 0, 0, "#7a4632", r=0.03), B(0.87, 0.03, 0.27, 0, 0.075, 0, "#ff5a92"), B(0.95, 0.32, 0.06, 0, 0.05, -0.19, "#7a4632", r=0.02, e=[-14, 0, 0])] + [C(0.035, 0.012, x, 0.1, z, GOLD, n=8) for x, z in ((-0.2, 0.03), (-0.1, -0.05), (0.02, 0.06), (0.12, -0.03), (0.26, 0.04), (-0.32, -0.04))]
    props += [prop(rug, at=(6.35, -0.1), block=False, shadow=False), prop(case, at=(6.35, 0.62), block=[1.0, 0.4])]
    taps.append({"id": "busker", "label": "Music", "icon": "s-guitar", "at": [6.35, 0, 0.1], "box": [1.3, 1.7, 1.2], "stand": [5.3, 0.9], "face": 130, "act": "busker"})
    # what only the curious find
    taps.append({"id": "tiles", "label": "Tile picture", "at": [-2.0, 1.0, -4.4], "box": [2.8, 2.6, 0.3], "stand": [-2.0, -0.85], "face": 180, "act": "tiles"})
    # floor with a coloured line leading to the map
    ground = [{"r": [-12, -1.12, 12, 6.0], "c": "#f7ecf4", "c2": "#e2d2ee", "pat": "avenue"}, {"r": [-6.0, 1.86, 9.5, 1.98], "c": "#ff9ec4"}, {"r": [-6.0, 2.06, 9.5, 2.18], "c": "#7fd6c8"}]
    return {"id": "subway", "name": "Subway", "icon": "s-train", "kind": "room", "area": [-8.6, -1.0, 9.0, 2.35], "view": {"tall": 5.0, "wide": 5, "pitch": 9, "y": 1.95, "portrait": {"tall": 7.6, "wide": 3.5, "pitch": 9, "y": 2.35}},
            "arrive": {"start": {"at": [0.35, 0.9]}, "street": {"at": [-5.75, -0.05], "face": 90}}, "ground": ground, "props": props, "taps": taps, "lamps": [{"at": [x, 3.4, 0.2], "r": 4.4, "always": True, "col": "#ffdca8"} for x in (-7.8, -4.6, -1.4, 1.8, 5.0, 8.2)]}


# ---------------------------------------------------------------- bakery
def croissant(k=1.0):
    out = []
    for i in range(-3, 4):
        a = i * 0.42; r = 0.105 - abs(i) * 0.02
        out.append(S(0.052, r * 0.78, r, math.sin(a) * 0.17, 0, math.cos(a) * 0.13 - 0.13, ("#e2a050", "#d4893c")[i % 2], n=9, e=[0, math.degrees(a), 0]))
    return move(out, 0, 0, 0, k)


def loaf(c="#d9944a"): return [S(0.24, 0.11, 0.12, 0, 0, 0, c, n=14)] + [B(0.022, 0.02, 0.17, x, 0.2 - abs(x) * 0.22, 0, "#ffe6b8", e=[0, 28, 0]) for x in (-0.12, -0.04, 0.04, 0.12)]
def boule(c="#c97f3a"): return [S(0.17, 0.12, 0.16, 0, 0, 0, c, n=14), B(0.2, 0.016, 0.022, 0, 0.225, 0, "#ffe6b8"), B(0.022, 0.016, 0.2, 0, 0.225, 0, "#ffe6b8")]
def baguette(): return [part("cap", [0.055, 0.72], [0, 0, 0], "#dc9a4e", n=10)] + [B(0.07, 0.02, 0.02, 0, 0.16 + i * 0.13, 0.05, "#ffe6b8", e=[0, 0, 28]) for i in range(4)]
def donut(c): return [O(0.075, 0.045, 0, 0.045, 0, "#dfa35c", n=16, e=[90, 0, 0]), O(0.075, 0.041, 0, 0.058, 0, c, n=16, e=[90, 0, 0])] + [B(0.022, 0.008, 0.008, math.cos(a) * 0.075, 0.095, math.sin(a) * 0.075, q, e=[0, a * 99, 0]) for a, q in ((0.3, "yellow"), (1.4, "white"), (2.6, "mint"), (3.8, "sky"), (5.0, "yellow"))]
def slice_(c, b): return [F("tri", 0.2, 0.24, 0.13, 0, 0.085, 0, b, n=1, e=[-90, 0, 0]), F("tri", 0.205, 0.245, 0.03, 0, 0.165, 0, c, n=1, e=[-90, 0, 0]), F("tri", 0.203, 0.243, 0.02, 0, 0.085, 0, "#fff6ea", n=1, e=[-90, 0, 0]), S(0.03, 0.03, 0.03, 0, 0.17, -0.06, "red", n=8)]
def basket(w=0.5, d=0.3): return [B(w, 0.16, d, 0, 0, 0, "#c98d4e", r=0.03), B(w + 0.04, 0.04, d + 0.04, 0, 0.14, 0, "#a86a45", r=0.015), B(w - 0.05, 0.03, d - 0.05, 0, 0.16, 0, "#fff0dc")]


def bakery():
    props, taps = [], []
    P1, P2, CR, W1, W2 = "#ff9dbb", "#ffc4d6", "#fff6ea", "#b5623a", "#c98d4e"
    Z = -3.0
    add = lambda parts, **k: props.append(prop(parts, **k))
    # half-high boards along the wall
    add([B(9.2, 1.05, 0.05, 0, 0, Z + 0.03, "#ffb7cc"), B(9.2, 0.07, 0.1, 0, 1.05, Z + 0.05, CR)] + [B(0.66, 0.68, 0.03, -4.2 + i * 0.84, 0.2, Z + 0.06, "#ffc9d9") for i in range(11)], at=(0, 0), block=False, shadow=False)
    # door to the avenue
    add([B(1.36, 2.36, 0.1, 0, 0, 0, CR), B(1.1, 2.18, 0.12, 0, 0, 0.03, "#ff7fa6"), B(0.78, 1.15, 0.04, 0, 0.82, 0.09, "#ffe2a0", g="pane"), B(0.9, 0.06, 0.05, 0, 0.8, 0.1, GOLD), B(0.7, 0.4, 0.03, 0, 0.24, 0.1, "#ff9dbb"), S(0.045, 0.045, 0.045, -0.42, 1.0, 0.14, GOLD, n=8), F("heart", 0.22, 0.2, 0.04, 0, 1.4, 0.12, "white"), B(1.0, 0.012, 0.7, 0, 0.0, 0.55, "#ff9dbb", r=0.005), B(0.86, 0.016, 0.56, 0, 0.0, 0.55, "#ffd9e6", r=0.005)] + move(T_.awning(0, 0, 1.7, "#ff9dbb", CR, 0.5), 0, 2.44, 0), at=(3.7, Z + 0.05), block=False, shadow=False)
    taps.append({"id": "out", "label": "Go outside", "icon": "street", "at": [3.7, 0, Z + 0.1], "box": [1.2, 2.3, 0.4], "stand": [3.7, -2.35], "act": "go:avenue.bakery"})
    # swing doors to the kitchen: warm light and shelves behind round windows
    KM = "#79c7b4"; kd = [B(1.36, 2.34, 0.1, 0, 0, 0, CR), B(1.16, 2.2, 0.1, 0, 0, 0.015, W1)] + [q for s in (-1, 1) for q in (B(0.55, 2.1, 0.05, s * 0.285, 0.04, 0.075, KM, r=0.02), C(0.17, 0.03, s * 0.285, 1.42, 0.095, "#ffd98a", n=20, e=[90, 0, 0], g="glow"), O(0.175, 0.026, s * 0.285, 1.42, 0.112, GOLD, n=20), B(0.42, 0.34, 0.02, s * 0.285, 0.1, 0.1, GOLD, r=0.01), B(0.05, 0.3, 0.03, s * 0.07, 0.9, 0.11, GOLD, r=0.012))]
    kd += [S(0.05, 0.035, 0.02, -0.33, 1.36, 0.118, W1, n=8), C(0.03, 0.07, -0.22, 1.33, 0.115, "#7fd6c8", n=8), C(0.028, 0.09, 0.24, 1.33, 0.115, P1, n=8), S(0.045, 0.045, 0.02, 0.34, 1.37, 0.118, "#6cc08a", n=8), B(1.1, 0.014, 0.6, 0, 0, 0.5, W2, r=0.005), B(0.96, 0.018, 0.48, 0, 0, 0.5, KM, r=0.005)]
    kd += move([C(0.14, 0.13, 0, 0, 0, "white", top=0.15, n=14), S(0.1, 0.08, 0.09, -0.1, 0.17, 0, "white", n=9), S(0.12, 0.1, 0.1, 0.0, 0.21, 0.02, "white", n=9), S(0.1, 0.08, 0.09, 0.1, 0.17, 0, "white", n=9), F("heart", 0.09, 0.085, 0.02, 0, 0.065, 0.145, "hot")], 0, 2.4, 0.06)
    add(kd, at=(2.3, Z + 0.05), block=False, shadow=False); taps.append({"id": "kitchen", "label": "Kitchen", "icon": "s-chefhat", "at": [2.3, 0, Z + 0.1], "box": [1.16, 2.25, 0.4], "stand": [2.3, -2.35], "act": "go:bakerykitchen"})
    # the oven, big, round and pink
    oven = [B(1.5, 1.75, 0.9, 0, 0, 0, P1, r=0.12), D(0.75, 0.55, 0.45, 0, 1.68, 0, P1, n=22), C(0.17, 1.6, 0.25, 2.1, -0.1, "#ffd9e6", n=14), O(0.19, 0.03, 0.25, 2.5, -0.1, GOLD, n=16, e=[90, 0, 0]), B(1.56, 0.08, 0.96, 0, 1.62, 0, GOLD, r=0.03), B(1.56, 0.1, 0.96, 0, 0, 0, W1, r=0.03),
            F("arch", 1.08, 0.86, 0.08, 0, 1.05, 0.45, CR), F("arch", 0.92, 0.7, 0.08, 0, 1.05, 0.47, "#5b2a3e")] + [S(0.055, 0.055, 0.03, x, 0.36, 0.45, q, n=10) for x, q in ((-0.4, "#ffd95e"), (-0.2, "#7fd6c8"), (0.4, "#ff5a92"))] + [C(0.09, 0.04, 0.12, 0.38, 0.47, CR, n=14, e=[90, 0, 0]), B(0.015, 0.07, 0.02, 0.12, 0.39, 0.5, "hot")]
    add(oven, at=(-3.55, -2.45), block=[1.55, 1.0], id="oven")
    add([F("arch", 0.86, 0.64, 0.03, 0, 1.05, 0.52, "#ffb24d", g="glow"), H(0.95, 0, 1.0, 0.62, "#ff9a3d")] + move(croissant(), -0.2, 0.84, 0.56) + move(croissant(), 0.18, 0.84, 0.56), at=(-3.55, -2.45), block=False, shadow=False)
    taps.append({"id": "oven", "label": "Fresh from the oven", "icon": "s-croissant", "at": [-3.55, 0.6, -2.35], "box": [1.4, 1.1, 0.9], "stand": [-3.4, -1.4], "face": 180, "act": "oven"})
    # picture board
    board = [B(1.6, 1.15, 0.06, 0, 0, 0, W1, r=0.02), B(1.46, 1.01, 0.07, 0, 0.07, 0, "#4b3a56")] + [q for j, (pic, c) in enumerate((("t", P1), ("c", "#e2a050"), ("m", "#a5ecd4"))) for q in (F("heart", 0.09, 0.08, 0.02, 0.18, 0.86 - j * 0.31, 0.045, "#ff8fb8"), B(0.32, 0.03, 0.02, 0.44, 0.84 - j * 0.31, 0.045, "#fff6ea"), B(0.22, 0.03, 0.02, 0.39, 0.77 - j * 0.31, 0.045, "#e8d4f0"))] + move([K(0.09, 0.12, 0, 0, 0, "#c9743f", n=10, e=[180, 0, 0]), S(0.1, 0.06, 0.05, 0, 0.1, 0, P1, n=10)], -0.4, 0.73, 0.05) + move(croissant(0.75), -0.4, 0.47, 0.06) + move([S(0.09, 0.035, 0.04, 0, 0, 0, "#a5ecd4", n=12), S(0.09, 0.035, 0.04, 0, 0.07, 0, "#a5ecd4", n=12), B(0.15, 0.03, 0.05, 0, 0.055, 0, "white")], -0.4, 0.14, 0.05)
    add(board, at=(-2.32, 1.62, Z + 0.06), sc=0.62, block=False, shadow=False)
    # shelves with bread behind the case
    sh = [B(3.3, 0.06, 0.4, 0, y, 0, W2, r=0.01) for y in (0, 0.62)] + [B(0.05, 0.16, 0.3, x, y - 0.14, -0.03, GOLD) for x in (-1.4, 0, 1.4) for y in (0, 0.62)]
    for x, y, q in ((-1.35, 0.06, loaf()), (-0.8, 0.06, boule()), (0.42, 0.06, loaf("#b9713a")), (0.95, 0.06, boule("#dda052")), (1.38, 0.06, boule("#c97f3a")), (-1.3, 0.68, boule("#dda052")), (0.1, 0.68, loaf("#e2a65c"))): sh += move(q, x, y, 0.02)
    sh += move(basket(0.62, 0.3), -0.2, 0.06, 0.02) + [q for i in range(3) for q in move(croissant(0.85), -0.38 + i * 0.19, 0.24, 0.04)] + move(basket(0.5, 0.28), -0.62, 0.68, 0.02) + [q for i in range(4) for q in move(baguette(), -0.8 + i * 0.12, 0.72, 0.0)] + move(basket(0.62, 0.3), 1.05, 0.68, 0.02) + [q for i in range(3) for q in move(donut(("#ff9ec4", "#8a5240", "#cdb1ff")[i]), 0.86 + i * 0.19, 0.86, 0.04)]
    add(sh, at=(-0.12, 1.6, Z + 0.22), block=False, shadow=False)
    add([F("half", 1.7, 1.5, 0.1, 0, 0, 0, CR, n=12), F("half", 1.55, 1.36, 0.1, 0, 0.03, 0.02, "#ff7fa6", n=12)] + move(croissant(2.2), 0, 0.22, 0.12) + [S(0.045, 0.045, 0.045, math.cos(a) * 0.79, math.sin(a) * 0.69 + 0.02, 0.06, "warm", n=7, g="glow") for a in [math.pi * i / 10 for i in range(11)]], at=(-0.12, 2.72, Z + 0.1), block=False, shadow=False)
    # glass case
    W = 3.3
    case = [B(W, 0.34, 0.8, 0, 0, 0, P1, r=0.04), B(W - 0.1, 0.05, 0.02, 0, 0.14, 0.4, CR), B(W, 0.05, 0.8, 0, 0.34, 0, CR), B(W, 0.62, 0.05, 0, 0.36, -0.37, "#ffd9e6"), B(W + 0.08, 0.06, 0.88, 0, 0.98, 0, W2, r=0.02), B(W - 0.1, 0.025, 0.6, 0, 0.68, -0.04, "#fff6ea")] + [B(0.06, 0.64, 0.06, x, 0.36, 0.36, GOLD) for x in (-1.62, -0.54, 0.54, 1.62)] + [S(0.1, 0.05, 0.02, -1.5 + i * 0.334, 0.27, 0.4, CR, n=8) for i in range(10)]
    goods = []
    for i, x in enumerate((-1.36, -1.08, -0.8)): goods += move(croissant(0.95), x, 0.4, 0.12) + move(slice_(("#ff9ec4", "#8a5240", "#a5ecd4")[i], ("#fbe0a0", "#7a4632", "#fbe0a0")[i]), x, 0.705, 0.08)
    for i, x in enumerate((-0.32, 0.0, 0.32)): goods += move(T_.cake(0, 1.0, ("#cdb1ff", "#fff6ea", "#ff9ec4")[i], ("#ff5a92", "#ff8fb8", CR)[i]), x, 0.33, 0.0) if i == 1 else move(donut(("#cdb1ff", "", "#ffd95e")[i]), x, 0.4, 0.12) + move(donut(("#ff9ec4", "", "#8a5240")[i]), x, 0.705, 0.08)
    for i, x in enumerate((0.74, 0.92, 1.1, 1.28, 1.46)): goods += move([K(0.065, 0.09, 0, 0, 0, "#c9743f", n=9, e=[180, 0, 0]), S(0.07, 0.045, 0.07, 0, 0.075, 0, ("#ff9ec4", "#a5ecd4", "#ffe27a", "#cdb1ff", "#8a5240")[i], n=9), S(0.02, 0.02, 0.02, 0, 0.155, 0, "red", n=6)], x, 0.4, 0.12) + move([q for k in range(3) for q in (S(0.05, 0.02, 0.05, 0, k * 0.055, 0, ("#ff9ec4", "#a5ecd4", "#cdb1ff", "#ffe27a", "#ffb35c")[(i + k) % 5], n=9), C(0.043, 0.012, 0, 0.034 + k * 0.055, 0, "#fff6ea", n=9))], x, 0.705, 0.08)
    add(case + goods, at=(1.0, -1.35), block=[3.4, 0.9], id="case"); add([B(W - 0.02, 0.62, 0.02, 0, 0.37, 0.4, "#dff4ff", g="glass"), H(1.9, 0, 0.65, 0.42, "#ffc98a", b=0.7)], at=(1.0, -1.35), block=False, shadow=False)
    taps.append({"id": "case", "label": "Something sweet", "icon": "s-cupcake", "at": [1.3, 0.3, -1.3], "box": [2.6, 0.95, 0.9], "stand": [1.4, -0.45], "face": 180, "act": "case"})
    # till and a cake stand under glass for the cake she made
    add([B(0.46, 0.16, 0.36, 0, 0, 0, "#7fd6c8", r=0.04), B(0.4, 0.24, 0.1, 0, 0.14, -0.08, "#7fd6c8", r=0.04, e=[-14, 0, 0]), B(0.3, 0.12, 0.03, 0, 0.21, 0.0, "#3b2350", e=[-14, 0, 0])] + [B(0.045, 0.02, 0.045, -0.12 + i * 0.08, 0.155, 0.06 + j * 0.07, ("#fff6ea", "#ff9dbb")[(i + j) % 2], r=0.01) for i in range(4) for j in range(2)], at=(1.35, 1.04, -1.4), block=False, shadow=False)
    add([C(0.13, 0.03, 0, 0, 0, GOLD, n=18), C(0.03, 0.13, 0, 0, 0, GOLD, n=10), C(0.3, 0.025, 0, 0.13, 0, CR, n=26)], at=(-0.2, 1.04, -1.35), block=False, shadow=False)
    # the decorating table: she stands behind it, the cake turns on a stand
    tb = [B(1.7, 0.07, 0.85, 0, 0.75, 0, CR, r=0.03), B(1.6, 0.14, 0.75, 0, 0.62, 0, P1), *[C(0.045, 0.64, sx * 0.72, 0, sz * 0.3, W2, n=9) for sx in (-1, 1) for sz in (-1, 1)], C(0.17, 0.025, 0, 0.82, 0, GOLD, n=22), C(0.045, 0.075, 0, 0.84, 0, GOLD, n=12)] + [F("half", 0.3, 0.2, 0.03, -0.66 + i * 0.33, 0.68, 0.37, CR, n=7, e=[180, 0, 0]) for i in range(5)]
    def bowl(c, fill): return [L([[0, 0], [0.05, 0], [0.1, 0.075], [0.105, 0.08], [0.09, 0.07], [0, 0.03]], c, seg=16)] + [S(0.026, 0.024, 0.026, math.cos(a) * r, 0.05, math.sin(a) * r, fill[i % len(fill)], n=6) for i, (a, r) in enumerate(((0, 0), (0.4, 0.055), (1.5, 0.055), (2.6, 0.055), (3.8, 0.055), (5.0, 0.055)))]
    tb += move(bowl("#8fd3ff", ["#f23d55"]), -0.66, 0.82, 0.2) + move(bowl("#ffd95e", ["#5668d8", "#6a7be6"]), -0.52, 0.82, -0.16) + move(bowl("#cdb1ff", ["#ffd95e", "#ff5a92", "#9be8cc", "#8fd3ff"]), 0.62, 0.82, 0.2)
    tb += move([K(0.07, 0.2, 0, 0, 0, "#fff6ea", n=12, e=[78, 0, 0]), K(0.025, 0.05, 0, 0.04, 0.12, GOLD, n=8, e=[80, 0, 0])], 0.58, 0.82, -0.2)
    add(move(tb, 0, -0.1, 0), at=(-2.15, 1.15), block=[1.8, 0.9]); taps.append({"id": "cake", "label": "Decorate a cake", "icon": "s-cake", "at": [-2.15, 0, 1.15], "box": [1.7, 1.25, 0.9], "stand": [-2.15, 0.42], "face": 0, "act": "cake"})
    # a corner to eat in
    add([C(0.42, 0.05, 0, 0.7, 0, CR, n=24, r=0.02), O(0.42, 0.018, 0, 0.725, 0, GOLD, n=24, e=[90, 0, 0]), C(0.035, 0.7, 0, 0, 0, GOLD, n=8), C(0.24, 0.03, 0, 0, 0, GOLD, n=18)] + move([C(0.045, 0.09, 0, 0, 0, "#8fd3ff", top=0.055, n=12), S(0.05, 0.045, 0.05, 0.0, 0.14, 0, "hot", n=8), S(0.045, 0.04, 0.045, 0.05, 0.12, 0.02, "yellow", n=8), S(0.045, 0.04, 0.045, -0.04, 0.12, 0.03, "blossom", n=8)], 0.1, 0.75, -0.2) + move([C(0.12, 0.012, 0, 0, 0, "white", n=16)] + slice_("#ff9ec4", "#fbe0a0"), 0.2, 0.755, 0.1), at=(2.85, 0.75), block=[0.6, 0.6])
    for x, r, c in ((2.1, 90, P1), (3.6, -90, "#a5ecd4")): props.append(prop(use="cafe-chair", at=(x, 0.75), ry=r, col=[c, GOLD]))
    taps.append({"id": "chair", "label": "Sit down", "icon": "seat", "at": [2.1, 0, 0.75], "box": [0.6, 1.0, 0.6], "stand": [2.1, 1.3], "act": "sit", "seat": {"p": [2.12, 0.46, 0.75], "ry": 70}})
    # flour, plants, lights, flags
    sack = [S(0.26, 0.3, 0.2, 0, 0, 0, "#f3e2c4", n=12), S(0.13, 0.08, 0.1, 0, 0.5, 0, "#f3e2c4", n=9), O(0.09, 0.02, 0, 0.52, 0, "hot", n=10, e=[90, 0, 0]), F("heart", 0.18, 0.17, 0.03, 0, 0.3, 0.2, "#ff9dbb")]
    add(sack, many=[[-4.2, -1.55, 20], [-4.2, -1.1, 35, 0.8]], block=[0.45, 0.4]); props += [prop(use="globe-pendant", at=(x, 3.48, z), col=3, block=False, shadow=False) for x, z in ((-2.15, 0.9), (1.0, -0.1))]
    fl = sag(-4.5, 3.28, Z + 0.12, -0.4, 3.28, Z + 0.12, 0.26, 12); add([T(0.012, fl, W1, n=2)] + [F("tri", 0.24, 0.28, 0.02, q[0], q[1] - 0.15, q[2] + 0.01, (P1, "#7fd6c8", "#ffd95e", "#cdb1ff")[i % 4], n=1) for i, q in enumerate(fl[1:-1])], at=(0, 0), block=False, shadow=False)
    return {"id": "bakery", "name": "Bakery", "icon": "s-cupcake", "kind": "room", "area": [-4.45, -2.6, 4.45, 2.7], "room": {"w": 9.2, "d": 6.0, "h": 3.5, "wall": "#fff3df", "wall2": "#ffe6cc", "wallPat": "stripe", "floor": "#fff2e2", "floor2": "#ffd3df", "floorPat": "check", "trim": "white"}, "view": {"wide": 3.7},
            "arrive": {"bakerykitchen": {"at": [2.3, -2.32]}, "start": {"at": [3.3, -1.6]}}, "props": props, "taps": taps, "lamps": [{"at": [-2.15, 2.7, 0.8], "r": 3.8}, {"at": [1.0, 2.7, -0.2], "r": 3.8}, {"at": [-3.5, 1.1, -1.7], "r": 2.2, "col": "#ff9a4d", "always": True}, {"at": [1.0, 2.6, -2.2], "r": 2.8, "col": "#ffc98a"}]}


# ---------------------------------------------------------------- arcade
def soft(kind):
    "Soft toys: no animals, only cheerful shapes with a face."
    face = lambda y, z, k=1: [S(0.014 * k, 0.018 * k, 0.008, sx * 0.045 * k, y, z, "#4a2a4a", n=7) for sx in (-1, 1)] + [S(0.018 * k, 0.01 * k, 0.006, sx * 0.08 * k, y - 0.022 * k, z - 0.006, "#ff9ab8", n=6) for sx in (-1, 1)] + [T(0.005, [[-0.018 * k, y - 0.008, z], [0, y - 0.022 * k, z + 0.002], [0.018 * k, y - 0.008, z]], "#4a2a4a", n=3)]
    if kind == "heart": return [F("heart", 0.32, 0.3, 0.15, 0, 0.15, 0, "#ff5a92", n=8)] + face(0.17, 0.083)
    if kind == "star": return [F("star", 0.36, 0.36, 0.13, 0, 0.17, 0, "#ffd23e", n=5)] + face(0.18, 0.073)
    if kind == "cloud": return [S(0.11, 0.1, 0.09, 0, 0.02, 0, "#eaf6ff", n=12), S(0.085, 0.075, 0.08, -0.11, 0.0, 0, "#d9efff", n=10), S(0.085, 0.075, 0.08, 0.11, 0.0, 0, "#d9efff", n=10)] + face(0.12, 0.092)
    if kind == "berry": return [S(0.12, 0.1, 0.1, 0, 0.05, 0, "#ff4760", n=14), K(0.1, 0.13, 0, 0.0, 0, "#ff4760", n=14, e=[180, 0, 0])] + [S(0.045, 0.018, 0.045, math.sin(a) * 0.055, 0.235, math.cos(a) * 0.055, "#4fb35c", n=7) for a in (0, 1.26, 2.5, 3.77, 5.0)] + [S(0.007, 0.011, 0.005, x, y, 0.092, "#ffe7a0", n=5) for x, y in ((-0.07, 0.2), (0.07, 0.2), (0, 0.075), (0.0, 0.215))] + face(0.15, 0.1)
    return [F("moon", 0.3, 0.32, 0.13, 0, 0.16, 0, "#c9b4ff", n=6), S(0.03, 0.03, 0.03, 0.09, 0.2, 0.0, "#ffd23e", n=8)] + [S(0.012, 0.015, 0.008, -0.075, 0.17, 0.07, "#4a2a4a", n=6)]


def arcade():
    props, taps = [], []
    Z = -3.1
    HOT, CY, YE, VI, LI, DK = "#ff5fae", "#4fe3ff", "#ffe14d", "#b57bff", "#7dffb8", "#2f2268"
    add = lambda parts, **k: props.append(prop(parts, **k))
    # walls: a glowing skirting, a zigzag of light and shapes
    zz = [[-7.2 + i * 0.6, 3.12 + (0.22 if i % 2 else 0), Z + 0.07] for i in range(25)]
    add([B(14.4, 0.9, 0.05, 0, 0, Z + 0.03, "#5a3fae"), B(14.4, 0.05, 0.06, 0, 0.9, Z + 0.05, CY, g="glow"), B(14.4, 0.05, 0.06, 0, 0.06, Z + 0.06, HOT, g="glow"), T(0.026, zz, HOT, n=1, g="glow"), T(0.02, [[x, y + 0.16, z] for x, y, z in zz], CY, n=1, g="glow")]
        + [B(0.05, 0.05, 5.6, sx * 7.12, y, -0.3, c, g="glow") for sx in (-1, 1) for y, c in ((0.9, CY), (0.06, HOT))]
        + [F("star", 0.5, 0.5, 0.05, -1.95, 2.45, Z + 0.09, YE, g="glow"), F("bolt", 0.42, 0.62, 0.05, 1.85, 2.4, Z + 0.09, CY, g="glow", e=[0, 0, -10]), F("heart", 0.4, 0.38, 0.05, 4.5, 2.78, Z + 0.09, HOT, g="glow"), H(0.7, -1.95, 2.45, Z + 0.1, "#8a7424"), H(0.7, 1.85, 2.4, Z + 0.1, "#1f6f8a")], at=(0, 0), block=False, shadow=False)
    # floor confetti under black light
    import random
    r = random.Random(5); con = []
    for i in range(84):
        x, z = r.uniform(-6.9, 6.9), r.uniform(-2.6, 2.7); c = (HOT, CY, YE, VI, LI)[i % 5]; a = r.uniform(0, 180)
        con.append([B(0.34, 0.006, 0.045, x, 0, z, c, e=[0, a, 0], r=0), F("tri", 0.2, 0.2, 0.006, x, 0.003, z, c, n=1, e=[-90, a, 0]), C(0.075, 0.006, x, 0, z, c, n=10), F("star", 0.2, 0.2, 0.006, x, 0.003, z, c, n=1, e=[-90, a, 0])][i % 4])
    add(con, at=(0, 0), block=False, shadow=False)
    # claw machine
    W, DD = 1.72, 1.16
    body = [B(W, 0.86, DD, 0, 0, 0, HOT, r=0.05), B(W - 0.16, 0.6, 0.04, 0, 0.12, DD / 2, "#ff8fc6"), B(W + 0.06, 0.07, DD + 0.06, 0, 0.82, 0, YE), B(W - 0.1, 1.42, 0.05, 0, 0.88, -DD / 2 + 0.05, "#8fe4ff"), B(W + 0.04, 0.62, DD + 0.04, 0, 2.28, 0, HOT, r=0.06), B(W - 0.1, 0.02, DD - 0.1, 0, 0.875, 0, "#c9f2ff"), B(W + 0.08, 0.06, DD + 0.08, 0, 2.26, 0, YE), B(W + 0.02, 0.08, DD + 0.02, 0, 0, 0, DK)] + [B(0.07, 1.4, 0.07, sx * (W / 2 - 0.035), 0.88, sz * (DD / 2 - 0.035), "#ffd9ec") for sx in (-1, 1) for sz in (-1, 1)]
    body += [F("cloud", 0.4, 0.22, 0.02, x, y, -DD / 2 + 0.085, "white", n=3) for x, y in ((-0.45, 1.75), (0.4, 1.95), (0.1, 1.4))] + [B(0.42, 0.32, 0.05, -0.5, 0.2, DD / 2 + 0.005, DK, r=0.04), B(0.34, 0.24, 0.05, -0.5, 0.24, DD / 2 + 0.012, "#4b3a86", r=0.04), B(0.62, 0.1, 0.26, 0.3, 0.7, DD / 2 + 0.1, "#fff3fa", r=0.04, e=[14, 0, 0]), C(0.02, 0.15, 0.16, 0.78, DD / 2 + 0.12, "#6b5a96", n=7), S(0.05, 0.05, 0.05, 0.16, 0.9, DD / 2 + 0.12, "red", n=10), C(0.065, 0.045, 0.42, 0.77, DD / 2 + 0.12, YE, n=14)]
    body += [B(0.36, 0.08, 0.02, -0.5, 0.885, 0.405, "#fff3fa"), B(0.02, 0.13, 0.28, -0.31, 0.885, 0.27, "#fff3fa"), B(0.02, 0.13, 0.28, -0.69, 0.885, 0.27, "#fff3fa"), B(0.36, 0.13, 0.02, -0.5, 0.885, 0.13, "#fff3fa"), B(0.34, 0.012, 0.25, -0.5, 0.89, 0.27, DK), B(W - 0.14, 0.05, 0.05, 0, 2.18, -0.42, "#d9d0f0"), B(W - 0.14, 0.05, 0.05, 0, 2.18, 0.42, "#d9d0f0")]
    body += move(soft("heart"), -0.58, 2.88, 0.1, 1.15) + move(soft("star"), 0.0, 2.88, 0.12, 1.35) + move(soft("berry"), 0.56, 2.88, 0.1, 1.2)
    add(body, at=(-3.45, -2.4), block=[1.8, 1.3], id="claw"); bul = [S(0.028, 0.028, 0.028, -0.8 + i * 0.2, y, DD / 2 + 0.05, (YE, "white")[i % 2], n=7, g="glow") for i in range(9) for y in (2.36, 2.82)] + [F("star", 0.26, 0.26, 0.04, x, 2.59, DD / 2 + 0.03, c, n=2, g="glow") for x, c in ((-0.55, YE), (0, CY), (0.55, YE))] + [B(W - 0.2, 0.03, 0.03, 0, 2.2, DD / 2 - 0.06, "#fff6d8", g="glow")]
    add(bul + [*[B(w_, 1.5, 0.006, x, 0.8, DD / 2 - 0.015, "#dff4ff", g="glass", e=[0, 0, -24]) for x, w_ in ((0.42, 0.16), (0.62, 0.06))], B(0.015, 1.36, DD - 0.12, W / 2 - 0.02, 0.9, 0, "#dff4ff", g="glass"), H(1.3, 0, 1.5, 0.75, "#b8508a", b=0.8)], at=(-3.45, -2.4), block=False, shadow=False)
    taps.append({"id": "claw", "label": "Claw machine", "icon": "s-claw", "at": [-3.45, 0.5, -2.2], "box": [1.7, 2.1, 1.0], "stand": [-3.3, -1.3], "face": 180, "act": "claw"})
    # dance floor and its screen
    st = [B(2.3, 0.07, 2.1, 0, 0, 0, "#6b4fd0", r=0.02), B(2.36, 0.03, 0.05, 0, 0.03, 1.06, CY, g="glow"), B(2.36, 0.03, 0.05, 0, 0.03, -1.06, CY, g="glow"), B(0.05, 0.03, 2.1, -1.16, 0.03, 0, HOT, g="glow"), B(0.05, 0.03, 2.1, 1.16, 0.03, 0, HOT, g="glow")]
    for x, z, a, c in ((-0.66, 0, 90, "#ff5a92"), (0, 0.62, 180, "#3fbf9a"), (0, -0.62, 0, "#5a9bf0"), (0.66, 0, -90, "#ffb52e")):
        st += [B(0.62, 0.02, 0.58, x, 0.07, z, "#40308c", r=0.01), F("tri", 0.34, 0.3, 0.012, x, 0.092, z, c, n=1, e=[-90, a + 180, 0])]
    st += [B(0.62, 0.02, 0.58, x, 0.07, z, "#8d6bf0", r=0.01) for x, z in ((0, 0), (-0.66, -0.62), (0.66, -0.62), (-0.66, 0.62), (0.66, 0.62))] + [F("star", 0.3, 0.3, 0.012, x, 0.092, z, "#c9b4ff", n=1, e=[-90, 0, 0]) for x, z in ((-0.66, -0.62), (0.66, -0.62), (-0.66, 0.62), (0.66, 0.62))]
    add(st, at=(0.0, -1.35), block=False, shadow=False)
    scr = [B(2.5, 1.45, 0.16, 0, 1.15, 0, DK, r=0.05), B(2.3, 1.25, 0.04, 0, 1.25, 0.08, "#3a2a8a"), *[B(2.44, 0.03, 0.03, 0, y, 0.1, HOT, g="glow") for y in (1.18, 2.54)], *[B(0.03, 1.39, 0.03, sx * 1.22, 1.18, 0.1, HOT, g="glow") for sx in (-1, 1)], C(1.1, 0.02, 0, 1.25, 0.0, "#3a2a8a", n=8)]
    del scr[-1]
    for sx in (-1, 1): scr += [B(0.5, 1.5, 0.4, sx * 1.52, 0, 0.12, "#4b3a86", r=0.05), O(0.15, 0.022, sx * 1.52, 0.45, 0.33, CY, n=20, g="glow"), C(0.13, 0.03, sx * 1.52, 0.435, 0.32, DK, n=18, e=[90, 0, 0]), S(0.06, 0.06, 0.03, sx * 1.52, 0.39, 0.34, "#8d6bf0", n=10), O(0.1, 0.018, sx * 1.52, 0.95, 0.33, HOT, n=18, g="glow"), C(0.085, 0.03, sx * 1.52, 0.935, 0.32, DK, n=16, e=[90, 0, 0]), S(0.028, 0.028, 0.02, sx * 1.52, 1.25, 0.33, YE, n=8, g="glow")]
    add(scr, at=(0.0, Z + 0.14), block=[3.6, 0.4], shadow=False)
    taps.append({"id": "dance", "label": "Dance floor", "icon": "s-dance", "at": [0, 0, -1.35], "box": [2.2, 0.9, 2.0], "stand": [0, -1.35], "face": 0, "act": "dance"})
    # music drop
    bx = [B(1.66, 2.9, 0.62, 0, 0, 0, "#3fb8e8", r=0.06), B(1.72, 0.08, 0.68, 0, 0, 0, DK), B(1.44, 0.44, 0.04, 0, 0.16, 0.31, "#7fd9f5"), F("half", 1.66, 1.0, 0.5, 0, 2.86, 0, "#3fb8e8", n=14), B(1.36, 1.72, 0.05, 0, 0.8, 0.3, "#43318f"), B(1.72, 0.07, 0.68, 0, 0.7, 0, YE), B(1.72, 0.07, 0.68, 0, 2.52, 0, YE)]
    cups = [5, 2, 3, 8, 3, 2, 5]; cc = (YE, CY, LI, HOT, LI, CY, YE); cw = 1.24 / 7
    for i, n in enumerate(cups):
        x = -0.62 + cw * (i + 0.5); bx += [B(cw - 0.02, 0.2, 0.05, x, 0.8, 0.345, cc[i], r=0.01)] + [C(0.012, 0.012, x + ((k % 3) - (min(n, 3) - 1) / 2) * 0.034 if n > 1 else x, 0.845 + (k // 3) * 0.042, 0.37, "#5a3a10" if cc[i] == YE else "#3b2350", n=7, e=[90, 0, 0]) for k in range(n)]
    bx += [B(0.014, 0.24, 0.1, -0.62 + cw * i, 0.8, 0.36, "white", r=0.005) for i in range(8)] + [B(0.05, 1.7, 0.12, sx * 0.665, 0.8, 0.35, "#ffd9ec") for sx in (-1, 1)]
    for rr in range(8):
        n = 7 if rr % 2 else 6
        bx += [C(0.018, 0.08, (i - (n - 1) / 2) * 0.178, 0.85 + 1.32 - rr * 0.137 - 0.04, 0.365, (CY, HOT, YE, LI)[rr % 4], n=9, e=[90, 0, 0]) for i in range(n)]
    add(bx, at=(3.0, -2.75), block=[1.8, 0.8], id="drop"); add([S(0.026, 0.026, 0.026, math.cos(a) * 0.74, 2.9 + math.sin(a) * 0.42, 0.28, (YE, HOT)[i % 2], n=7, g="glow") for i in range(13) for a in [math.pi * i / 12]] + [F(sh, 0.24, 0.26, 0.04, x, y, 0.28, c, n=2, g="glow") for sh, x, y, c in (("star", 0, 3.12, YE), ("heart", -0.36, 2.98, HOT), ("heart", 0.36, 2.98, HOT))] + [H(1.2, 0, 1.6, 0.42, "#1f6f8a", b=0.8)], at=(3.0, -2.75), block=False, shadow=False)
    taps.append({"id": "drop", "label": "Music drop", "icon": "s-drop", "at": [3.0, 0.4, -2.6], "box": [1.6, 2.2, 0.8], "stand": [2.55, -1.7], "face": 170, "act": "drop"})
    # door
    add([B(1.2, 2.3, 0.1, 0, 0, 0, HOT), B(1.0, 2.14, 0.12, 0, 0, 0.03, "#6b4fd0"), B(0.72, 1.2, 0.04, 0, 0.78, 0.09, "#ffe2a0", g="pane"), B(0.8, 0.05, 0.05, 0, 0.76, 0.1, YE), S(0.045, 0.045, 0.045, -0.4, 1.0, 0.13, YE, n=8), B(1.28, 0.035, 0.035, 0, 2.32, 0.08, CY, g="glow"), *[B(0.035, 2.34, 0.035, sx * 0.63, 0, 0.08, CY, g="glow") for sx in (-1, 1)]], at=(4.5, Z + 0.05), block=False, shadow=False)
    taps.append({"id": "out", "label": "Go outside", "icon": "street", "at": [4.5, 0, Z + 0.1], "box": [1.1, 2.3, 0.4], "stand": [4.45, -2.35], "act": "go:avenue.arcade"})
    # two more rooms behind the machines: lanes on the right, singing on the left
    def way(x, c, c2, lit, sign):
        add([B(1.36, 2.42, 0.1, 0, 0, 0, c), B(1.12, 2.24, 0.12, 0, 0, 0.03, c2), B(0.94, 2.1, 0.02, 0, 0.02, 0.095, lit, g="glow"), *[B(0.46, 2.06, 0.03, sx * 0.24, 0.03, 0.11, c2, r=0.01) for sx in (-1, 1)], *[C(0.15, 0.03, sx * 0.24, 1.42, 0.13, lit, n=20, e=[90, 0, 0], g="glow") for sx in (-1, 1)], *[C(0.02, 0.34, sx * 0.06, 0.85, 0.14, YE, n=7) for sx in (-1, 1)], *[B(0.035, 2.46, 0.035, sx * 0.71, 0, 0.08, lit, g="glow") for sx in (-1, 1)], B(1.46, 0.035, 0.035, 0, 2.44, 0.08, lit, g="glow"), H(1.0, 0, 1.3, 0.14, "#5a3a8a", b=1.4)] + move(sign, 0, 2.86, 0.12), at=(x, Z + 0.05), block=False, shadow=False)
    pin_ = [S(0.1, 0.16, 0.06, 0, -0.1, 0, "white", n=12), S(0.055, 0.08, 0.05, 0, 0.13, 0, "white", n=10), C(0.05, 0.03, 0, 0.05, 0, HOT, n=10)]
    way(6.15, "#2f9f9a", "#1d6f78", "#ffb35e", [S(0.19, 0.19, 0.08, -0.26, -0.06, 0, HOT, n=16), F("star", 0.2, 0.2, 0.02, -0.26, 0.13, 0.09, YE, n=2, g="glow"), *move(pin_, 0.08, 0, 0), *move(pin_, 0.32, 0, 0), H(0.6, 0, 0, 0.09, "#7a4a24")])
    way(-6.1, HOT, "#6b2fa8", "#ff9fe0", [S(0.12, 0.12, 0.1, -0.16, 0.08, 0, "#d9d0f0", n=14), O(0.12, 0.018, -0.16, 0.08, 0, YE, n=18, e=[60, 0, 45]), C(0.055, 0.34, -0.08, -0.0, 0, DK, n=9, top=0.035, e=[0, 0, -135]), *[S(0.05, 0.04, 0.03, x_, y_, 0, CY, n=9, g="glow") for x_, y_ in ((0.18, -0.02), (0.38, 0.05))], *[B(0.022, 0.26, 0.022, x_ + 0.04, y_, 0, CY, g="glow") for x_, y_ in ((0.18, -0.02), (0.38, 0.05))], B(0.24, 0.05, 0.022, 0.32, 0.24, 0, CY, g="glow", e=[0, 0, 19]), H(0.6, 0, 0.05, 0.09, "#7a2f8a")])
    taps.append({"id": "bowling", "label": "Bowling", "icon": "s-pins", "at": [6.15, 0, Z + 0.1], "box": [1.2, 2.4, 0.4], "stand": [6.0, -2.35], "act": "go:bowling"}); taps.append({"id": "karaoke", "label": "Karaoke", "icon": "s-mic", "at": [-6.1, 0, Z + 0.1], "box": [1.2, 2.4, 0.4], "stand": [-6.0, -2.35], "act": "go:karaoke"})
    # snack counter
    co = [B(1.9, 0.86, 0.6, 0, 0, 0, HOT, r=0.05), B(2.0, 0.07, 0.72, 0, 0.86, 0, "#fff3fa", r=0.02), B(1.9, 0.05, 0.05, 0, 0.12, 0.31, CY, g="glow"), B(1.9, 0.05, 0.05, 0, 0.7, 0.31, YE, g="glow")] + [F("star", 0.3, 0.3, 0.03, x, 0.44, 0.31, c, n=2) for x, c in ((-0.6, YE), (0, CY), (0.6, YE))]
    co += [B(0.52, 0.12, 0.42, -0.55, 0.93, 0, "red", r=0.03), B(0.52, 0.12, 0.42, -0.55, 1.5, 0, "red", r=0.03), F("half", 0.5, 0.24, 0.3, -0.55, 1.6, 0, YE, n=8)] + [B(0.035, 0.48, 0.035, -0.55 + sx * 0.22, 1.04, sz * 0.17, YE) for sx in (-1, 1) for sz in (-1, 1)] + [S(0.05, 0.045, 0.05, -0.55 + (i % 5 - 2) * 0.085, 1.03 + (i // 15) * 0.05, ((i // 5) % 3 - 1) * 0.11, ("#fff3cf", "#ffe08a")[i % 2], n=6) for i in range(30)]
    add(co, at=(5.75, 0.5), ry=-90, block=[0.8, 2.1]); props += [prop(use="boba", at=(5.7, 0.93, 0.35), block=False, shadow=False), prop(use="boba", at=(5.75, 0.93, 0.1), block=False, shadow=False), prop(use="cupcake", at=(5.62, 0.93, -0.15), block=False, shadow=False)]
    taps.append({"id": "snack", "label": "Popcorn", "icon": "popcorn", "at": [5.75, 0.4, 0.6], "box": [0.8, 1.2, 1.9], "stand": [5.0, 0.6], "face": 90, "act": "snack"})
    # somewhere to sit, and the jukebox
    props += [prop(use="curve-sofa", at=(-6.4, 1.0), ry=90), prop(use="jukebox", at=(-6.75, -0.85), ry=90, id="jukebox"), prop(use="disco-ball", at=(0, 3.8, -0.6), block=False, shadow=False, id="ball")]
    taps.append({"id": "sofa", "label": "Sit down", "icon": "seat", "at": [-6.4, 0, 1.0], "box": [0.9, 0.9, 1.7], "stand": [-5.5, 1.0], "act": "sit", "seat": {"p": [-6.3, 0.44, 1.35], "ry": 80}}); taps.append({"id": "tunes", "label": "New song", "icon": "s-notes", "at": [-6.75, 0, -0.85], "box": [0.6, 1.5, 0.9], "stand": [-6.0, -0.85], "face": -90, "act": "tunes"})
    return {"id": "arcade", "name": "Arcade", "icon": "s-stick", "kind": "room", "area": [-7.05, -2.75, 7.05, 2.75], "room": {"w": 14.4, "d": 6.2, "h": 3.8, "wall": "#4a349c", "wall2": "#523ba8", "wallPat": "stripe", "floor": "#3a2a80", "floor2": "#42318e", "floorPat": "check", "trim": "#6b4fd0"}, "view": {"wide": 3.9},
            "arrive": {"start": {"at": [4.1, -1.6]}, "bowling": {"at": [6.0, -1.9]}, "karaoke": {"at": [-5.9, -1.9]}}, "props": props, "taps": taps, "lamps": [{"at": [-3.4, 2.0, -1.2], "r": 3.2, "col": "#ff8fc6", "always": True}, {"at": [0, 2.6, -1.2], "r": 3.6, "col": "#c9a4ff", "always": True}, {"at": [3.0, 2.0, -1.4], "r": 3.2, "col": "#8fe4ff", "always": True}, {"at": [5.4, 2.0, 1.0], "r": 3.0, "col": "#ffb0d4", "always": True}, {"at": [-5.8, 1.9, 0.4], "r": 3.0, "col": "#b48fff", "always": True}]}


# ---------------------------------------------------------------- furniture showroom
def furniture():
    props, taps = [], []
    Z = -3.2
    add = lambda parts, **k: props.append(prop(parts, **k))
    it = lambda i, x, z, y=0, **k: props.append(prop(use=i, at=(x, y, z) if y else (x, z), **{**({"block": False, "shadow": False} if y else {}), **k}))
    # four little rooms side by side, each with its own wall, arch and floor
    bays = ((-4.75, "#ffd9e8", "#ffeaf3", "#ff8fb8", "#ffe3ee"), (-1.85, "#3fa7a0", "#4fb8b0", "#ff6f61", "#ffd9a0"), (1.05, "#e9b48c", "#f2c6a2", "#a8653f", "#f3dcc0"), (3.95, "#3c3570", "#4a4288", "#e2b04a", "#cfc3ee"))
    for i, (x, c, c2, t, fl) in enumerate(bays):
        w = 2.76; wall = [B(w, 2.95, 0.05, x, 0, Z + 0.03, c), B(w, 0.14, 0.09, x, 0, Z + 0.05, t), slab(x - w / 2, Z + 0.05, x + w / 2, Z + 2.62, 0.004, 0.004, fl), slab(x - w / 2, Z + 2.56, x + w / 2, Z + 2.62, 0.009, 0.004, t)]
        if i == 0: wall += [F("cloud", 0.42, 0.24, 0.02, x + a, b, Z + 0.07, "white", n=3) for a, b in ((-1.0, 2.5), (-0.55, 2.05), (0.95, 2.35), (1.05, 1.5))] + [F("star", 0.12, 0.12, 0.02, x + a, b, Z + 0.07, "#ffd95e", n=1) for a, b in ((-1.1, 1.8), (0.6, 2.65), (-0.2, 2.6))]
        if i == 1: wall += [B(0.28, 2.8, 0.02, x + a, 0.14, Z + 0.07, q) for a, q in ((-1.24, "#ff8a5c"), (-0.94, "#ffc861"), (-0.64, "#fff0d0"))] + [q for y in (0.6, 1.25, 1.9, 2.55) for q in (C(0.17, 0.02, x + 0.98, y, Z + 0.07, "#fff0d0", n=20, e=[90, 0, 0]), C(0.09, 0.03, x + 0.98, y, Z + 0.075, "#ff8a5c", n=16, e=[90, 0, 0]))]
        if i == 2: wall += [F("half", 1.9, 1.3, 0.02, x + 0.1, 0.9, Z + 0.07, "#f7d9b4", n=16), F("half", 1.4, 0.95, 0.02, x + 0.1, 0.9, Z + 0.085, "#e08a5c", n=16), F("half", 0.9, 0.6, 0.02, x + 0.1, 0.9, Z + 0.1, "#f7d9b4", n=16)]
        if i == 3: wall += [B(0.9, 2.3, 0.02, x + a, 0.35, Z + 0.07, c2) for a in (-0.9, 0.05, 1.0) if a < 0.9] + [B(0.02, 2.3, 0.02, x + a, 0.35, Z + 0.085, GOLD) for a in (-1.34, -0.46, -0.39, 0.49)] + [F("star", s_, s_, 0.02, x + a, b, Z + 0.09, GOLD, n=1) for a, b, s_ in ((1.05, 2.4, 0.2), (0.8, 2.05, 0.12), (1.2, 1.9, 0.1), (0.95, 1.6, 0.14))]
        add(wall, at=(0, 0), block=False, shadow=False)
        fr = [B(0.12, 2.95, 1.0, x + sx * (w / 2 + 0.03), 0, Z + 0.5, "#fffaf4", r=0.04) for sx in ((-1, 1) if i == 3 else (-1,))] + [B(w + 0.18, 0.42, 1.0, x, 2.9, Z + 0.5, "#fffaf4", r=0.05), B(w - 0.5, 0.2, 0.04, x, 3.01, Z + 1.0, t, r=0.03)] + [S(0.034, 0.034, 0.034, x - 0.9 + k * 0.3, 2.87, Z + 0.96, "warm", n=7, g="glow") for k in range(7)]
        add(fr, at=(0, 0), block=False, shadow=False)
    # dreamy
    it("cloud-bed", -5.05, -2.05); it("neon-heart", -4.95, Z + 0.1, 2.0); it("heart-chair", -3.92, -1.55, ry=-28); it("star-lamp", -3.75, -2.75); it("heart-rug", -4.55, -0.95, block=False, shadow=False)
    # retro
    it("curve-sofa", -1.95, -2.62); it("neon-bolt", -1.75, Z + 0.1, 1.75); it("check-rug", -1.85, -1.55, block=False, shadow=False); it("gumball", -0.75, -2.7); it("side-table", -3.0, -2.72); it("lava-lamp", -3.0, -2.72, 0.56)
    # boho
    it("sun-rug", 1.05, -1.75, block=False, shadow=False); it("egg-swing", 0.5, -2.5, ry=14); it("peacock-chair", 1.72, -2.45, ry=-18); it("pouf", 1.15, -1.45); it("pampas", -0.1, -2.85); it("sun-mirror", 1.4, Z + 0.1, 2.1); it("guitar", 2.2, -2.9, ry=-10)
    # starlight
    it("royal-bed", 3.65, -2.05); it("swan-chair", 4.74, -1.35, ry=-25); it("feather-lamp", 4.95, -2.75)
    # door
    add([B(1.02, 2.4, 0.1, 0, 0, 0, "#fffaf4"), B(0.86, 2.24, 0.12, 0, 0, 0.03, "#7fc9b8"), B(0.6, 1.25, 0.04, 0, 0.8, 0.09, "#ffe2a0", g="pane"), B(0.66, 0.05, 0.05, 0, 0.78, 0.1, GOLD), S(0.045, 0.045, 0.045, -0.33, 1.02, 0.13, GOLD, n=8), B(0.9, 0.014, 0.6, 0, 0, 0.5, "#7fc9b8", r=0.005)] + move(T_.awning(0, 0, 1.24, "#7fc9b8", "#fff8f0", 0.45), 0, 2.46, 0), at=(6.02, Z + 0.05), block=False, shadow=False)
    taps.append({"id": "out", "label": "Go outside", "icon": "street", "at": [6.02, 0, Z + 0.1], "box": [1.0, 2.3, 0.4], "stand": [5.95, -2.45], "act": "go:avenue.furniture"})
    # turning stage for whatever she picks
    add([C(1.32, 0.1, 0, 0, 0, "#fffaf4", n=44, r=0.02), O(1.31, 0.028, 0, 0.075, 0, GOLD, n=44, e=[90, 0, 0]), C(1.16, 0.02, 0, 0.1, 0, "#ffd3e4", n=44)] + [S(0.028, 0.028, 0.028, math.cos(a) * 1.33, 0.05, math.sin(a) * 1.33, "warm", n=6, g="glow") for a in [math.tau * k / 26 for k in range(26)]], at=(-0.6, 1.15), block=[2.3, 2.3])
    taps.append({"id": "stage", "label": "Shop", "icon": "s-sofa", "at": [-0.6, 0, 1.15], "box": [2.2, 1.5, 2.2], "stand": [1.05, 1.6], "face": -100, "act": "shop"})
    # counter
    add([B(1.8, 0.86, 0.6, 0, 0, 0, "#7fc9b8", r=0.05), B(1.92, 0.07, 0.72, 0, 0.86, 0, "#fffaf4", r=0.02), B(1.5, 0.5, 0.03, 0, 0.2, 0.3, "#a5dccf")] + [F("heart", 0.2, 0.18, 0.03, x, 0.45, 0.32, "#fffaf4", n=2) for x in (-0.45, 0, 0.45)] + [B(0.42, 0.03, 0.3, 0.4, 0.93, 0.02, "#8a5b46"), *[B(0.11, 0.012, 0.13, 0.27 + k * 0.13, 0.96, 0.02, q) for k, q in enumerate(("#ff8fb8", "#ffd95e", "#8fd3ff"))]] + [C(0.055, 0.1, -0.6, 0.93, 0, "#fff6fa", n=12, top=0.065)], at=(4.9, 1.35), ry=-90, block=[0.75, 1.95]); it("tulips", 4.9, 0.7, 0.93)
    taps.append({"id": "till", "label": "Shop", "icon": "s-tag", "at": [4.9, 0.4, 1.35], "box": [0.7, 0.8, 1.7], "stand": [4.2, 1.35], "face": 90, "act": "shop"})
    it("net-hammock", -5.0, 1.35, ry=35); it("palm", -5.95, 0.5); it("monstera", 7.85, 0.75)
    seat = lambda i, name, at, box, stand, p, ry, pose="sit": taps.append({"id": i, "label": name, "icon": "s-bed" if pose == "lie" else "seat", "at": at, "box": box, "stand": stand, "act": "sit", "seat": {"p": p, "ry": ry, "pose": pose}})
    seat("bed1", "Try the bed", [-5.05, 0, -2.05], [1.5, 1.0, 2.1], [-4.1, -0.65], [-5.05, 0.6, -1.95], 0, "lie"); seat("sofa", "Try the sofa", [-1.95, 0, -2.62], [1.8, 0.95, 0.9], [-1.95, -1.7], [-2.33, 0.46, -2.52], 0)
    seat("egg", "Swing", [0.5, 0, -2.5], [1.0, 1.9, 0.9], [0.35, -1.5], [0.56, 0.54, -2.27], 14); seat("bed2", "Try the bed", [3.65, 0, -2.05], [1.7, 1.2, 2.1], [3.6, -0.6], [3.65, 0.62, -1.95], 0, "lie"); seat("hammock", "Swing", [-5.0, 0, 1.35], [1.3, 1.4, 1.0], [-4.3, 2.2], [-4.97, 0.5, 1.4], 35)
    # stairs to the show rooms, on the far right: wood steps, a brass rail and a warm light at the top
    sx = 7.5; st = [B(1.42, 2.1, 0.05, sx, 1.45, Z + 0.03, "#ffd9a0", g="glow"), B(1.56, 0.12, 0.12, sx, 3.5, Z + 0.08, "#fffaf4"), F("heart", 0.3, 0.28, 0.03, sx, 2.75, Z + 0.07, "#fffaf4", n=3)] + [B(0.1, 3.5, 0.12, sx + s_ * 0.74, 0, Z + 0.08, "#fffaf4") for s_ in (-1, 1)]
    st += [q for i in range(8) for q in (B(1.36, 0.19 * (i + 1) - 0.035, 0.2, sx, 0, Z + 1.55 - i * 0.2, "#a5dccf" if i % 2 else "#7fc9b8"), B(1.4, 0.04, 0.23, sx, 0.19 * (i + 1) - 0.04, Z + 1.56 - i * 0.2, "#c98d5e"))]
    st += [T(0.026, [[sx - 0.66, 0.92, Z + 1.62], [sx - 0.66, 2.4, Z + 0.12]], GOLD, n=1)] + [C(0.016, 0.78, sx - 0.66, 0.19 * (i + 1), Z + 1.55 - i * 0.2, GOLD, n=6) for i in range(0, 8, 2)] + [S(0.05, 0.05, 0.05, sx - 0.66, 0.94, Z + 1.64, GOLD, n=9)]
    add(st, at=(0, 0), block=False, shadow=False); add([B(0.1, 0.02, 0.1, 0, 0, 0, GOLD)], at=(sx, Z + 0.8), block=[1.5, 1.75], shadow=False)
    taps.append({"id": "up", "label": "Go upstairs", "icon": "s-up", "at": [sx, 0, Z + 1.0], "box": [1.4, 2.4, 1.4], "stand": [sx, -1.2], "face": 180, "act": "go:showhome"})
    # the room grew on the right: everything moves over so its middle is still at 0 (furniture.ts uses the same step)
    M = -0.9; near = lambda q: [round(q[0] + M, 3), *q[1:]]
    for q in props: q["at"] = near(q["at"]) if not isinstance(q["at"][0], list) else [near(x) for x in q["at"]]
    for q in taps:
        for k in ("at", "stand"):
            if k in q: q[k] = near(q[k])
        if "seat" in q: q["seat"]["p"] = near(q["seat"]["p"])
    return {"id": "furniture", "name": "Showroom", "icon": "s-sofa", "kind": "room", "area": [-7.2, -2.85, 7.2, 2.95], "room": {"w": 14.8, "d": 6.4, "h": 3.7, "wall": "#fff4e6", "wall2": "#ffe9d6", "wallPat": "stripe", "floor": "#e7bd8f", "floor2": "#d9aa7a", "floorPat": "planks", "trim": "white"}, "view": {"wide": 4.0},
            "arrive": {"start": {"at": [4.9, -1.8]}, "showhome": {"at": [6.5, -1.05]}}, "props": props, "taps": taps, "lamps": [{"at": [x + M, 2.5, -1.6], "r": 3.2, "col": c} for x, c in ((-4.75, "#ffd9e8"), (-1.85, "#ffd09a"), (1.05, "#ffcf9a"), (3.95, "#ffdf9a"))] + [{"at": [-0.6 + M, 3.0, 1.4], "r": 3.4}, {"at": [4.4 + M, 2.6, 1.4], "r": 3.2}]}


def write(folder):
    import os
    json.dump({k: soft(k) for k in ("heart", "star", "cloud", "berry", "moon")}, open(os.path.join(folder, "..", "plush.json"), "w"), separators=(",", ":"))
    for d in ROOMS:
        q = d(); save(f"{folder}/{q['id']}.json", q)


ROOMS = [subway, bakery, arcade, furniture]
