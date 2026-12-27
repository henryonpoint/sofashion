"""The fashion house in France, and the gowns that are made there. Writes fr-mode, items-fr-gowns, colors-fr-gowns and src/world/france/gowns.json (where a bow, a rose or pearls can be pinned). Run it alone: python3 tools/fr_mode.py"""
import json, math, os, random
import townkit
from townkit import *

townkit.BASIC += ("go-out", "f-gown", "f-macaron", "coffee", "hanger", "seat")
HERE = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.join(HERE, "..", "src"); GOLD = "gold"
IVORY, IVORY2, LINE, BLUSH, INKY = "#fff3e4", "#fffaf2", "#ead7bf", "#f7c3cc", "#3a3552"

# ---------- gowns on a form: a the cloth, b the second cloth, c what is pinned on, d the form ----------
def skirt(r0, r1, h, y, c, pleats=0, depth=0.0, flare=None, z=0.0): return part("skirt", [r0, r1, h, pleats, depth], [0, y, z], c, **({"flare": flare} if flare else {}))
FORM = [C(0.2, 0.025, 0, 0, 0, "gold", n=18), C(0.022, 0.5, 0, 0.02, 0, "gold", n=8), L([[0.0002, 0], [0.1, 0], [0.095, 0.02], [0.14, 0.24], [0.165, 0.33], [0.1, 0.4], [0.05, 0.43], [0.046, 0.5], [0.0002, 0.51]], "d", seg=18, p=(0, 1.02, 0), sc=[1, 1, 0.74]), S(0.036, 0.036, 0.036, 0, 1.52, 0, "gold", n=10)]
def bust(c, low=1.27, k=1.0): return [L([[0.088 * k, 0], [0.1 * k, 0.06], [0.142 * k, 0.17], [0.158 * k, low - 1.02], [0.13, low - 1.01]], c, seg=20, p=(0, 1.02, 0), sc=[1.04, 1, 0.8]), S(0.078, 0.07, 0.05, 0.066, low - 0.09, 0.09, c, n=10), S(0.078, 0.07, 0.05, -0.066, low - 0.09, 0.09, c, n=10)]
def sash(c, y=1.03): return O(0.093, 0.022, 0, y, 0, c, n=18, e=[90, 0, 0], sc=[1.06, 0.84, 1])
GOWNS = {
    "ball": FORM + bust("a") + [skirt(0.1, 0.52, 0.98, 1.05, "a", 11, 0.05, 1.7), skirt(0.12, 0.44, 0.52, 1.055, "b", 9, 0.045, 1.5), sash("b")] + [S(0.095, 0.075, 0.09, s * 0.185, 1.24, 0.0, "b", n=12) for s in (-1, 1)] + [T(0.02, [[-0.15, 1.3, 0.09], [0, 1.275, 0.13], [0.15, 1.3, 0.09]], "b", n=5)],
    "bias": FORM + bust("a", 1.29) + [skirt(0.11, 0.2, 0.62, 1.05, "a", 0, 0, 0.55), skirt(0.17, 0.34, 0.42, 0.46, "a", 7, 0.05, 1.6), {**skirt(0.1, 0.44, 1.02, 1.33, "b", 7, 0.05, 1.1, -0.07), "e": [19, 0, 0]}, sash("b")] + [T(0.014, [[s * 0.1, 1.27, 0.1], [s * 0.07, 1.36, 0.08], [s * 0.03, 1.44, 0.03]], "a", n=4) for s in (-1, 1)] + [O(0.055, 0.014, 0, 1.45, 0, "b", n=14, e=[90, 0, 0])],
    "pouf": FORM + bust("a") + [skirt(0.1, 0.36, 0.2, 1.05, "a", 14, 0.04, 2.0), skirt(0.16, 0.4, 0.32, 1.0, "b", 15, 0.04, 1.8), skirt(0.2, 0.43, 0.44, 0.94, "a", 16, 0.045, 1.6), sash("b")] + [S(0.088, 0.085, 0.088, s * 0.195, 1.25, 0.0, "a", n=12) for s in (-1, 1)] + [O(0.06, 0.018, s * 0.225, 1.245, 0, "b", n=12, e=[90, 0, s * 40]) for s in (-1, 1)],
    "suit": FORM + bust("a", 1.33) + [L([[0.158, 0], [0.13, 0.05], [0.07, 0.09], [0.055, 0.1]], "a", seg=18, p=(0, 1.32, 0), sc=[1.04, 1, 0.78]), skirt(0.095, 0.24, 0.2, 1.05, "a", 8, 0.014, 1.6), skirt(0.12, 0.42, 0.62, 1.0, "b", 14, 0.035, 1.6), sash("b")] + [q for s in (-1, 1) for q in (T(0.045, [[s * 0.155, 1.35, 0], [s * 0.225, 1.2, 0.01], [s * 0.235, 1.03, 0.04]], "a", n=8), O(0.044, 0.012, s * 0.236, 1.04, 0.036, "b", n=12, e=[75, 0, 0]), F("leaf", 0.09, 0.15, 0.02, s * 0.055, 1.3, 0.12, "b", n=4, e=[-12, 0, s * 38]))] + [S(0.012, 0.012, 0.008, 0, 1.08 + i * 0.055, 0.105 + i * 0.011, "gold", n=8) for i in range(4)] + [C(0.19, 0.016, 0.02, 1.55, 0, "a", n=22, e=[8, 0, -9]), C(0.095, 0.07, 0.03, 1.56, 0, "a", top=0.08, n=16, e=[8, 0, -9]), C(0.097, 0.022, 0.03, 1.565, 0, "b", n=16, e=[8, 0, -9])],
}
TRIMS = {
    "bow": [F("bow", 0.13, 0.1, 0.03, 0, 0, 0.016, "c", n=5), S(0.019, 0.02, 0.018, 0, -0.018, 0.028, "c", n=8), B(0.026, 0.09, 0.008, -0.018, -0.1, 0.014, "c", e=[0, 0, -12]), B(0.026, 0.09, 0.008, 0.018, -0.1, 0.014, "c", e=[0, 0, 12])],
    "rose": [S(0.032, 0.034, 0.03, 0, -0.03, 0.03, "c", n=9), O(0.034, 0.016, 0, 0, 0.022, "c", n=10), O(0.05, 0.018, 0, 0, 0.01, "c", n=11), F("leaf", 0.045, 0.075, 0.01, -0.055, -0.045, 0.004, "#6fa37a", n=2, e=[0, 0, 55]), F("leaf", 0.045, 0.075, 0.01, 0.055, -0.045, 0.004, "#6fa37a", n=2, e=[0, 0, -55])],
    "pearl": [S(0.02, 0.02, 0.02, 0, 0, 0.012, "c", n=9, f="gloss"), *[S(0.013, 0.013, 0.013, math.sin(i * 1.0472) * 0.034, math.cos(i * 1.0472) * 0.034 + 0.007, 0.01, "c", n=7, f="gloss") for i in range(6)], *[S(0.011, 0.011, 0.011, 0, -0.056 - i * 0.026, 0.01, "c", n=7, f="gloss") for i in range(2)]],
}
# where they go: x, height, z, the way they face, how big. The first is the largest.
SPOTS = {
    "ball": [[0, 1.05, 0.1, 0, 1.45], [-0.17, 0.68, 0.385, -24, 1.1], [0.18, 0.68, 0.38, 26, 1.1], [0, 0.42, 0.47, 0, 1.25], [-0.28, 0.24, 0.42, -32, 1.25], [0.29, 0.24, 0.41, 34, 1.25]],
    "bias": [[-0.09, 1.0, 0.09, -25, 1.45], [0.14, 1.32, 0.09, 25, 1.1], [0.03, 0.8, 0.16, 5, 1.05], [-0.08, 0.6, 0.19, -14, 1.05], [0.1, 0.4, 0.23, 18, 1.15], [-0.12, 0.2, 0.3, -20, 1.25]],
    "pouf": [[0, 1.05, 0.1, 0, 1.45], [-0.2, 1.25, 0.085, -30, 0.95], [0.2, 1.25, 0.085, 30, 0.95], [-0.2, 0.86, 0.3, -30, 1.15], [0.2, 0.86, 0.3, 30, 1.15], [0, 0.7, 0.39, 0, 1.2]],
    "suit": [[0.13, 1.57, 0.09, 40, 1.05], [-0.09, 1.25, 0.12, -20, 1.0], [0, 0.94, 0.17, 0, 1.2], [-0.2, 0.66, 0.29, -32, 1.15], [0.21, 0.66, 0.28, 34, 1.15], [0, 0.5, 0.37, 0, 1.25]],
}
NAMES = {"ball": "Ball gown", "bias": "Evening gown", "pouf": "Party dress", "suit": "Skirt suit"}; WITH = {"bow": "with bows", "rose": "with roses", "pearl": "with pearls"}
SIZE = {"ball": [1.12, 1.6, 1.1], "bias": [0.9, 1.6, 0.95], "pouf": [0.9, 1.6, 0.88], "suit": [0.9, 1.66, 0.86]}
COLS = [["#f7a8bf", "#fff3e4", "#e8485e", "#fff3e4"], ["#fff6ea", "#f3dcb4", "#ff8fb0", "#f7c3cc"], ["#3a3552", "#f7c3cc", "#fff6ea", "#fff3e4"], ["#8fb4e6", "#fff6ea", "#ffd26a", "#fff3e4"], ["#c8344c", "#3a3552", "#fff6ea", "#fff3e4"], ["#a9d8bd", "#fff6ea", "#ff9ebd", "#fff3e4"]]


def gowns():
    out = []
    for g, base in GOWNS.items():
        for t in ("", *TRIMS):
            more = [q for x, y, z, ry, k in SPOTS[g] for q in move(TRIMS[t], x, y, z, k, ry)] if t else []
            out.append({"id": f"own-gown-{g}{'-' + t if t else ''}", "name": f"{NAMES[g]} {WITH[t]}" if t else NAMES[g], "cat": "fun", "styles": [], "place": "floor", "size": SIZE[g], "cols": "fr-gown", "tap": "closet", "parts": base + more})
    return out


# ---------- the room ----------
W, DP, H = 8.6, 6.4, 4.3; Z = -3.2; POD = (0.15, -1.9); FIT = 2.95
props, taps = [], []
def add(parts, at=(0, 0), **k): props.append(prop(parts, at=at, **k))
def flat(parts, at=(0, 0), **k): add(parts, at, **{"block": False, "shadow": False, **k})
def use(item, x, z, y=0, **k): props.append(prop(use=item, at=(x, y, z) if y else (x, z), **{**({"block": False, "shadow": False} if y else {}), **k}))
def tap(id, label, icon, at, box, stand, act, **k): taps.append({"id": id, "label": label, **({"icon": icon} if icon else {}), "at": list(at), "box": list(box), "stand": list(stand), "act": act, **k})
def frame(x, y, w, h, t, z, c, d=0.03): return [B(w, t, d, x, y, z, c), B(w, t, d, x, y + h - t, z, c), B(t, h, d, x - w / 2 + t / 2, y, z, c), B(t, h, d, x + w / 2 - t / 2, y, z, c)]


# walls: tall panels with gilded lines, a cornice with a garland, a parquet of large diamonds comes from the floor
wall = [B(W, 0.18, 0.08, 0, 0, 0.02, IVORY2), B(W, 0.05, 0.06, 0, 0.95, 0.01, IVORY2), B(W, 0.12, 0.14, 0, H - 0.34, 0.03, IVORY2), B(W, 0.05, 0.2, 0, H - 0.22, 0.05, GOLD), B(W, 0.16, 0.26, 0, H - 0.17, 0.06, IVORY2)]
for x, w in ((-2.24, 1.2), (0.15, 3.1)): wall += frame(x, 1.12, w, 2.15, 0.035, 0.015, GOLD) + frame(x, 0.28, w, 0.58, 0.025, 0.015, LINE)
wall += [B(0.09, 0.1, 0.1, -W / 2 + 0.2, H - 0.44, 0.04, IVORY2, rep=[34, 0.249, 0, 0])]
flat(wall, (0, Z))
# three tall mirrors behind the podium, framed in gold, with a bow on top
mir = []
for i, (x, w, h, a) in enumerate(((-1.02, 0.86, 2.35, 26), (0, 1.1, 2.75, 0), (1.02, 0.86, 2.35, -26))):
    mir += move([part("arch", [w + 0.12, h + 0.06, 0.06], [0, 0, 0], GOLD, n=12), part("arch", [w, h, 0.05], [0, 0.05, 0.03], "#cfe4f2", n=12), B(0.07, h * 0.62, 0.008, -w * 0.2, h * 0.2, 0.06, "#eef8ff", e=[0, 0, -14]), B(0.03, h * 0.5, 0.008, -w * 0.02, h * 0.22, 0.06, "#e6f3fc", e=[0, 0, -14])], x, 0.0, 0.2 if i != 1 else 0.06, 1, a)
mir += [F("bow", 0.62, 0.44, 0.1, 0, 2.98, 0.14, "#f28ba6", n=7, f="velvet"), S(0.07, 0.075, 0.06, 0, 2.92, 0.19, "#f7a8bf", n=9), B(0.1, 0.5, 0.03, -0.1, 2.5, 0.14, "#f28ba6", e=[0, 0, -14], f="velvet"), B(0.1, 0.5, 0.03, 0.1, 2.5, 0.14, "#f28ba6", e=[0, 0, 14], f="velvet")]
flat(mir, (POD[0], Z + 0.04))
# the podium: two round steps with a gold edge, and small lights
add([C(0.98, 0.09, 0, 0, 0, IVORY2, n=36), O(0.98, 0.014, 0, 0.09, 0, GOLD, n=36, e=[90, 0, 0]), C(0.76, 0.09, 0, 0.09, 0, "#f9d3da", n=32, f="velvet"), O(0.76, 0.014, 0, 0.18, 0, GOLD, n=32, e=[90, 0, 0])] + [S(0.026, 0.026, 0.026, math.sin(a) * 0.985, 0.045, math.cos(a) * 0.985, "#ffefc0", n=6, g="glow") for a in [i * math.pi / 8 - math.pi / 2 for i in range(17)]], POD, block=[1.9, 1.7])
tap("make", "Make a gown", "f-gown", (POD[0], 0.1, POD[1]), (1.9, 2.1, 1.5), (POD[0] - 0.95, -0.35), "make", face=160)
# curtains to both sides of the mirrors
cur = []
for s in (-1, 1):
    for i in range(3): cur.append(C(0.085, 2.95, s * (1.62 + i * 0.13), 0.02, 0.12 + 0.03 * (i % 2), ("#f4b3bf", "#f7c3cc")[i % 2], n=9, f="velvet"))
    cur += [O(0.2, 0.03, s * 1.75, 1.25, 0.13, GOLD, n=14, e=[90, 0, 0], sc=[1, 0.55, 1])]
cur += [B(4.1, 0.09, 0.09, 0, 3.0, 0.14, GOLD), S(0.08, 0.08, 0.08, -2.1, 2.965, 0.14, GOLD, n=9), S(0.08, 0.08, 0.08, 2.1, 2.965, 0.14, GOLD, n=9)]
flat(cur, (POD[0], Z + 0.02))
# rolls of cloth in a gilded rack
RX = -2.24; rolls = [B(1.5, 0.12, 0.42, 0, 0, 0.24, IVORY2), B(1.5, 0.05, 0.42, 0, 2.0, 0.24, IVORY2), *[B(0.06, 2.0, 0.4, s * 0.73, 0, 0.24, IVORY2) for s in (-1, 1)], *frame(0, 0.0, 1.52, 2.06, 0.02, 0.455, GOLD, 0.012)]
FAB = [("#f7a8bf", "velvet"), ("#fff0dc", "damask"), ("#8fb4e6", None), ("#c8344c", "velvet"), ("#a9d8bd", None), ("#f3c24a", None), ("#cdb7e6", "velvet"), ("#3a3552", None), ("#ffd9c2", "damask"), ("#e8697f", None), ("#fff6ea", None), ("#6f9c98", "velvet")]
for i, (c, f) in enumerate(FAB): rolls += [C(0.1, 0.36, -0.52 + (i % 4) * 0.347, 0.32 + (i // 4) * 0.58, 0.25, c, n=12, e=[90, 0, 0], **({"f": f} if f else {})), C(0.03, 0.37, -0.52 + (i % 4) * 0.347, 0.39 + (i // 4) * 0.58, 0.25, "#d9b98a", n=8, e=[90, 0, 0])]
for q in rolls[-24:]: q["p"][2] = 0.06 + 0.18
rolls += [B(1.42, 0.035, 0.4, 0, 0.72 + i * 0.58, 0.24, IVORY2) for i in range(2)] + [B(0.22, 0.5, 0.02, -0.17, 0.92, 0.46, "#8fb4e6", e=[-3, 0, 0]), B(0.22, 0.34, 0.02, 0.52, 0.5, 0.46, "#c8344c", e=[-3, 0, 0], f="velvet")]
add(rolls, (RX, Z), id="rolls", sc=0.84, block=[1.2, 1.0]); tap("rolls", "Fabrics", None, (RX, 0, Z + 0.25), (1.5, 2.05, 0.5), (RX, -1.95), "rolls", face=180)
# a rail of dresses in an alcove with a scalloped edge: the fitting corner, where French clothes are for sale
def hung(x, c, c2, long): return [T(0.008, [[x - 0.13, 1.5, 0], [x, 1.58, 0], [x + 0.13, 1.5, 0]], GOLD, n=2), part("skirt", [0.1, 0.17 if long else 0.2, 0.75 if long else 0.42, 4, 0.02], [x, 1.2, 0], c, sc=[1, 1, 0.7]), C(0.09, 0.3, x, 1.19, 0, c, top=0.12, n=12, sc=[1, 1, 0.6]), O(0.09, 0.014, x, 1.2, 0, c2, n=12, e=[90, 0, 0], sc=[1, 0.62, 1])]
rail = [B(1.7, 2.6, 0.06, 0, 0, 0.0, "#f9d3da"), *frame(0, 0, 1.74, 2.64, 0.05, 0.03, GOLD, 0.05), B(1.44, 0.04, 0.04, 0, 1.66, 0.34, GOLD), *[C(0.02, 1.68, s * 0.7, 0, 0.34, GOLD, n=8) for s in (-1, 1)], *[C(0.14, 0.03, s * 0.7, 0, 0.34, GOLD, n=12) for s in (-1, 1)]]
for i, (c, c2, l) in enumerate((("#fff6ea", "#3f6fa8", 0), ("#c8344c", "#fff6ea", 1), ("#3a3552", "#f7c3cc", 0), ("#f3c24a", "#fff6ea", 1), ("#8fb4e6", "#fff6ea", 0))): rail += move(hung(0, c, c2, l), -0.52 + i * 0.26, 0, 0.34, 1, 8)
rail += [F("half", 0.29, 0.2, 0.05, -0.72 + i * 0.288, 2.4, 0.1, ("#f28ba6", IVORY2)[i % 2], n=5, e=[0, 0, 180]) for i in range(6)]
flat(rail, (FIT, Z + 0.04)); add([B(0.05, 0.05, 0.05, 0, -0.3, 0, IVORY)], (FIT, Z + 0.4), block=[1.5, 0.7]); tap("dresses", "Try on dresses", "hanger", (FIT, 0, Z + 0.35), (1.6, 2.2, 0.7), (FIT, -1.75), "dresses", face=180)
# the way out: glass doors with the street behind them
OX = -3.55
flat([B(1.36, 2.62, 0.08, 0, 0, 0, IVORY2), B(1.14, 2.42, 0.1, 0, 0, 0.02, INKY), *[q for s in (-1, 1) for q in (B(0.42, 1.95, 0.03, s * 0.27, 0.32, 0.07, "#d9ecf6", g="pane"), *frame(s * 0.27, 0.32, 0.44, 1.97, 0.022, 0.085, GOLD, 0.02), B(0.025, 0.5, 0.04, s * 0.045, 0.95, 0.11, GOLD))], F("half", 1.3, 0.8, 0.06, 0, 2.66, 0.03, GOLD, n=12), F("half", 1.16, 0.7, 0.05, 0, 2.67, 0.05, "#d9ecf6", n=12, g="pane"), B(1.2, 0.014, 0.8, 0, 0, 0.55, "#f28ba6", f="velvet"), *frame(0, 0, 1.2, 0.8, 0.0, 0.5, GOLD)[:0]], (OX, Z + 0.05))
tap("out", "Go outside", "go-out", (OX, 0, Z + 0.1), (1.2, 2.5, 0.3), (OX, -2.35), "go:fr-champs.fr-mode")
# furniture
use("paris-chandelier", 0.15, 0.55, 3.0, id="lamp", sc=1.15, col=0); tap("lamp", "Chandelier", None, (0.15, 3.0, 0.55), (1.0, 0.95, 0.8), (0.15, 1.35), "lamp", face=180)
use("paris-sofa", 3.35, 0.35, ry=-90, col=1); taps.append({"id": "sofa", "label": "Sit down", "icon": "seat", "at": [3.35, 0, 0.35], "box": [0.95, 0.9, 2.1], "stand": [2.55, 0.9], "act": "sit", "seat": {"p": [3.2, 0.45, 0.9], "ry": -90, "pose": "sit"}})
use("paris-console", -3.98, 0.55, ry=90, col=0); use("paris-flowers", -3.98, 0.95, 0.88, col=1)
# a tray of tiny cakes for guests, always free
tray = [C(0.2, 0.015, 0, 0, 0, GOLD, n=20), C(0.015, 0.26, 0, 0, 0, GOLD, n=6), C(0.13, 0.012, 0, 0.17, 0, GOLD, n=18), O(0.025, 0.007, 0, 0.29, 0, GOLD, n=10)] + [q for i in range(8) for a in (i * math.pi / 4,) for q in (C(0.034, 0.03, math.sin(a) * 0.145, 0.015, math.cos(a) * 0.145, ("#f7a8bf", "#fff0d8", "#a9d8bd", "#c9a0ee")[i % 4], n=9), S(0.013, 0.013, 0.013, math.sin(a) * 0.145, 0.044, math.cos(a) * 0.145, "#e8485e", n=6))] + [q for i in range(5) for a in (i * 1.2566,) for q in (C(0.03, 0.03, math.sin(a) * 0.08, 0.182, math.cos(a) * 0.08, ("#ffd97a", "#8a5240")[i % 2], n=9), S(0.012, 0.012, 0.012, math.sin(a) * 0.08, 0.21, math.cos(a) * 0.08, "#fff6ea", n=6))]
flat(tray, (-3.93, 0.88, 0.25), id="cakes"); tap("cakes", "Tiny cakes", "s-cupcake", (-3.93, 0.8, 0.25), (0.6, 0.5, 0.6), (-3.2, 0.3), "cakes", face=-90)
# scent on a small round table, with a squeeze ball
PX = (1.95, 1.75)
add([C(0.2, 0.02, 0, 0, 0, GOLD, n=16), C(0.022, 0.6, 0, 0, 0, GOLD, n=8), C(0.27, 0.03, 0, 0.6, 0, IVORY2, n=22, f="marble"), O(0.27, 0.01, 0, 0.625, 0, GOLD, n=22, e=[90, 0, 0])], PX, block=[0.5, 0.5])
flat([S(0.085, 0.085, 0.07, 0, 0, 0, "#f7a8bf", n=14, f="gloss"), C(0.022, 0.05, 0, 0.16, 0, GOLD, n=9), C(0.028, 0.02, 0, 0.2, 0, GOLD, n=9), T(0.008, [[0.02, 0.21, 0], [0.09, 0.22, 0.02], [0.13, 0.15, 0.04], [0.14, 0.09, 0.05]], GOLD, n=5), S(0.04, 0.032, 0.032, 0.15, 0.03, 0.05, "#c8344c", n=10, f="velvet"), O(0.04, 0.007, 0, 0.09, 0.05, GOLD, n=12)], (PX[0], 0.63, PX[1]), id="scent", sc=1.35); tap("scent", "Try a scent", None, (PX[0], 0.55, PX[1]), (0.6, 0.55, 0.6), (PX[0] - 0.62, 1.6), "scent", face=90)
# a poodle with an opinion, on a velvet stool
DX = (-2.75, 1.45); FUR = "#fff8f0"
use("paris-pouf", DX[0], DX[1], col=0)
curl = lambda x, y, z, r, k=1.0: [S(r, r * k, r, x, y, z, FUR, n=9, f="boucle")]
dog = curl(0, 0.02, -0.02, 0.13, 0.85) + curl(0, 0.13, 0.05, 0.115) + curl(0, 0.31, 0.09, 0.085) + curl(0, 0.41, 0.06, 0.085, 0.8) + curl(-0.095, 0.3, 0.06, 0.05, 1.3) + curl(0.095, 0.3, 0.06, 0.05, 1.3) + curl(0.0, 0.16, -0.19, 0.055) + [C(0.012, 0.1, 0, 0.09, -0.15, FUR, n=5, e=[-35, 0, 0]), S(0.035, 0.028, 0.05, 0, 0.315, 0.17, FUR, n=8), S(0.014, 0.012, 0.01, 0, 0.34, 0.22, "ink", n=7), *[S(0.011, 0.013, 0.008, s * 0.036, 0.375, 0.165, "ink", n=7) for s in (-1, 1)], F("bow", 0.13, 0.1, 0.03, 0.0, 0.55, 0.09, "#f28ba6", n=4), *[C(0.024, 0.12, s * 0.06, 0, 0.12, FUR, n=7) for s in (-1, 1)], *[S(0.042, 0.036, 0.045, s * 0.06, 0, 0.135, FUR, n=8, f="boucle") for s in (-1, 1)], O(0.066, 0.013, 0, 0.275, 0.07, "#e8485e", n=12, e=[90, 0, 0])]
add(dog, (DX[0], 0.42, DX[1]), id="dog", sc=1.12, ry=32, block=False); tap("dog", "Poodle", None, (DX[0], 0.35, DX[1]), (0.6, 0.9, 0.6), (DX[0] + 0.72, 1.6), "dog", face=-90)
# gilded chairs for the show, turned to the podium
def chair(): return [C(0.2, 0.05, 0, 0.42, 0, "#f7a8bf", n=16, f="velvet"), O(0.195, 0.014, 0, 0.425, 0, GOLD, n=18, e=[90, 0, 0]), *[C(0.014, 0.43, x, 0, z, GOLD, n=6) for x in (-0.14, 0.14) for z in (-0.13, 0.13)], T(0.014, [[-0.17, 0.44, -0.12], [-0.17, 0.84, -0.17], [0, 0.95, -0.18], [0.17, 0.84, -0.17], [0.17, 0.44, -0.12]], GOLD, n=6), F("heart", 0.2, 0.19, 0.03, 0, 0.68, -0.165, "#f7a8bf", n=5, f="velvet")]
CH = ((-1.75, 0.35, 142), (-1.95, -0.5, 115), (2.05, -0.45, -118))
for x, z, a in CH: add(chair(), (x, z), ry=a, block=[0.42, 0.42])
flat([C(1.0, 0.014, 0, 0, 0, c, n=36, sc=[k, 1 + i * 0.12, k * 0.62]) for i, (c, k) in enumerate(((GOLD, 1.62), ("#fff3e4", 1.58), ("#f7c3cc", 1.4), ("#f28ba6", 0.94)))], (0.15, 0.6))
taps.append({"id": "chair", "label": "Sit down", "at": [2.05, 0, -0.45], "box": [0.5, 1.0, 0.5], "stand": [2.0, 0.15], "act": "sit", "seat": {"p": [2.05, 0.47, -0.45], "ry": -118, "pose": "sit"}})
for x in (-2.72, 2.02): use("paris-sconce", x, Z + 0.06, 2.3, col=0)
PLACE = {"id": "fr-mode", "name": "Fashion house", "icon": "f-gown", "kind": "room", "area": [-3.95, -2.55, 3.95, 2.7],
         "room": {"w": W, "d": DP, "h": H, "wall": IVORY, "wall2": "#fdeedd", "wallPat": "wide", "floor": "#e2b98a", "floor2": "#d3a673", "floorPat": "herringbone", "trim": IVORY2},
         "view": {"tall": 4.3, "wide": 3.1, "pitch": 11, "y": 1.6}, "arrive": {"start": {"at": [OX, -2.0]}}, "props": props, "taps": taps,
         "lamps": [{"at": [0.15, 2.5, 0.6], "r": 4.2, "col": "#ffdcae", "always": True}, {"at": [-3.0, 2.3, -1.6], "r": 3.2, "col": "#ffd9b0"}, {"at": [3.0, 2.3, -1.4], "r": 3.2, "col": "#ffd9b0"}]}


def tidy(d): return round(d, 3) if isinstance(d, float) else [tidy(x) for x in d] if isinstance(d, (list, tuple)) else {k: tidy(v) for k, v in d.items()} if isinstance(d, dict) else d
def write(path, d): open(os.path.join(SRC, path), "w").write(d if isinstance(d, str) else json.dumps(d, separators=(",", ":")) + "\n")
if __name__ == "__main__":
    L_ = tidy(gowns())
    write("data/items-fr-gowns.json", "[\n" + ",\n".join(json.dumps(q, separators=(",", ":")) for q in L_) + "\n]\n"); write("data/colors-fr-gowns.json", {"fr-gown": COLS})
    write("world/france/gowns.json", tidy({"spots": SPOTS, "trims": TRIMS})); save(os.path.join(SRC, "data/places/fr-mode.json"), PLACE)
