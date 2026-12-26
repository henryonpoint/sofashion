"""The furniture design studio on the Avenue: a sunny loft where she designs her own furniture. Run it alone: python3 tools/more_workshop.py"""
import math, os
import townkit
from townkit import *

townkit.BASIC += ("ws-roll", "ws-saw", "ws-board", "ws-client", "ws-needle", "ws-design", "ws-launch")
GOLD = "#d9b36a"; OAK = "#c98f5a"; PALE = "#e3bd8c"; DARK = "#4a3a34"; CREAM = "#fff6e8"; CLAY = "#d4693a"; SAGE = "#8fa57c"; BERRY = "#8e2130"; SKY = "#bfe6fb"
Z = -3.2  # the back wall


def wall(parts, x=0, y=0, z=Z, **k): return prop(parts, at=(x, y, z), block=False, shadow=False, **k)
def flat(parts, x, z, y=0): return prop(parts, at=(x, y, z), block=False, shadow=False)


def window(x, w, h, y=0.5):
    """A tall window with a round top and thin dark bars. Behind it roofs and trees."""
    r = w / 2; s = h - r; f = DARK
    out = [B(w, s, 0.02, x, y, 0.02, SKY, g="glow"), F("half", w, w, 0.02, x, y + s, 0.02, SKY, n=12, g="glow")]
    out += [S(0.42, 0.36, 0.02, x - r + 0.42, y + 0.3, 0.035, "#9ccf98", n=10, g="glow"), S(0.36, 0.5, 0.02, x + r - 0.38, y + 0.1, 0.035, "#86bf8d", n=10, g="glow"), B(w * 0.3, 0.72, 0.02, x + 0.06, y, 0.035, "#f3b69a", g="glow"), F("tri", w * 0.34, 0.28, 0.02, x + 0.06, y + 0.7, 0.036, "#c9745e", n=1, g="glow")]
    out += [B(0.09, s, 0.16, x + k * (r + 0.02), y, 0.07, f) for k in (-1, 1)] + [part("torus", [r + 0.02, 0.05, 180], [x, y + s, 0.08], f, n=18), B(w + 0.24, 0.09, 0.34, x, y - 0.09, 0.14, CREAM)]
    out += [B(0.035, s + r * 0.98, 0.05, x, y, 0.07, f)] + [B(0.03, s + r * 0.82, 0.05, x + k * w / 4, y, 0.07, f) for k in (-1, 1)] + [B(w, 0.03, 0.05, x, y + q, 0.07, f) for q in (s * 0.36, s * 0.7, s)]
    return out


def workshop():
    props, taps, lamps = [], [], []
    # beams and a rail of lamps under the ceiling, a low panel along the wall
    props.append(wall([B(14.8, 0.2, 0.22, 0, 3.5, 0.1, OAK, f="woodx"), B(14.8, 0.12, 0.04, 0, 0, 0.02, CREAM)] + [B(0.2, 0.2, 2.2, x, 3.5, 1.1, OAK, f="woodz") for x in (-5.95, -3.4, 2.2, 4.3)]))
    # three tall windows behind the turntable, and the sun they throw on the floor
    props.append(wall([q for x in (-2.35, -0.6, 1.15) for q in window(x, 1.5, 2.85)]))
    props.append(flat([H(1.5, x, 0.012, 0.3, "#ffe7ad", b=1.5, flat=True, n=14) for x in (-2.0, -0.2, 1.6)], 0, -1.2))
    # ---- fabric rolls, five rows of them
    cloth = ["#8e2130", "#e79aa8", "#f3d9c8", "#d4693a", "#e8b04a", "#f2e2b8", "#8fa57c", "#3f6b4f", "#bcd6c2", "#7fa6c4", "#24406b", "#cfdfea", "#b69ac9", "#6b4a6e", "#efe4d2", "#b98a5e", "#4a3a34", "#fff6e8", "#d98c7a", "#5d7f8c"]
    fin = [("velvet", None), ("linen", None), ("boucle", None), ("cabana", "#fff9ed"), ("velvet", None), ("gingham", "#fff9ed"), ("linen", None), ("floral", "#fff6e8"), ("velvet", None), ("stripe", "#fff9ed")]
    p = [B(0.08, 2.95, 0.46, k * 1.12, 0, 0.24, OAK, f="woody") for k in (-1, 1)] + [B(2.32, 0.07, 0.5, 0, 2.95, 0.25, OAK, f="woodx"), B(2.2, 0.1, 0.44, 0, 0, 0.23, OAK, f="woodx")]
    for j in range(5):
        y = 0.2 + j * 0.56; p.append(B(2.16, 0.035, 0.4, 0, y - 0.05, 0.22, PALE))
        for i in range(4):
            c = cloth[(j * 4 + i) % 20]; f, c2 = fin[(j * 3 + i) % 10]; x = -0.8 + i * 0.535
            p.append(C(0.125, 0.5, x - 0.25, y + 0.11, 0.24, c, n=12, e=[0, 0, -90], f=f)); p.append(C(0.03, 0.54, x - 0.27, y + 0.11, 0.24, PALE, n=6, e=[0, 0, -90]))
            if (i + j) % 3 == 0: p.append(B(0.4, 0.2, 0.012, x, y - 0.1, 0.366, c, f=f))
    props.append(wall(p, -4.68))
    taps.append({"id": "rolls", "label": "Fabric rolls", "icon": "ws-roll", "at": [-4.68, 0.3, Z + 0.4], "box": [2.2, 2.4, 0.5], "stand": [-4.3, -1.9], "act": "rolls"})
    # ---- tools on a board, planks leaning in the corner
    tl = [B(1.3, 1.25, 0.04, 0, 1.25, 0.03, "#f0d3a8"), B(1.36, 0.05, 0.07, 0, 2.5, 0.04, OAK), B(1.36, 0.05, 0.07, 0, 1.22, 0.04, OAK)]
    tl += [B(0.06, 0.34, 0.03, -0.42, 1.75, 0.07, OAK), B(0.2, 0.08, 0.05, -0.42, 2.07, 0.07, "#8a93a3", f="metal"), B(0.5, 0.13, 0.012, 0.12, 2.1, 0.06, "#c9ced8", f="metal"), O(0.07, 0.022, 0.42, 2.17, 0.07, CLAY, n=10), B(0.42, 0.025, 0.012, 0.1, 1.9, 0.06, GOLD, f="metal"), B(0.025, 0.24, 0.012, -0.1, 1.68, 0.06, GOLD, f="metal")]
    tl += [q for i, c in enumerate((CLAY, SAGE, "#e8b04a", BERRY)) for q in (C(0.022, 0.15, 0.12 + i * 0.12, 1.62, 0.07, c, n=6), C(0.008, 0.14, 0.12 + i * 0.12, 1.48, 0.07, "#c9ced8", n=4))] + [C(0.07, 0.03, -0.42 + i * 0.17, 1.42, 0.05, c, n=10, e=[90, 0, 0]) for i, c in enumerate(("#c9ced8", GOLD, "#b87b5a"))]
    props.append(wall(tl, -6.65))
    props.append(prop([B(0.24, 2.3 - i * 0.16, 0.05, -0.4 + i * 0.22, 0, i * 0.015, c, e=[-7, 0, 2 - i], f="woody") for i, c in enumerate((OAK, "#5b3423", PALE, "#8a5a36"))], at=(-6.7, -2.75), block=[1.0, 0.4]))
    # ---- the carpenter's bench
    bn = [B(1.7, 0.09, 0.72, 0, 0.8, 0, PALE, r=0.012, f="woodx"), B(1.56, 0.06, 0.6, 0, 0.2, 0, PALE, f="woodx")] + [B(0.1, 0.8, 0.1, k * 0.72, 0, z, OAK, f="woody") for k in (-1, 1) for z in (-0.26, 0.26)]
    bn += [B(0.2, 0.16, 0.12, -0.78, 0.7, 0.38, "#6d7b8c", f="metal"), C(0.012, 0.3, -0.93, 0.79, 0.46, GOLD, n=5, e=[0, 0, -90]), B(1.0, 0.05, 0.16, 0.12, 0.89, 0.08, "#c98f5a", f="woodx"), S(0.12, 0.05, 0.1, 0.55, 0.88, -0.2, "#f3d9ae", n=8), S(0.07, 0.03, 0.06, 0.3, 0.88, 0.27, "#f3d9ae", n=7), C(0.05, 0.12, -0.55, 0.89, -0.22, BERRY, n=9), C(0.008, 0.12, -0.57, 1.0, -0.22, OAK, n=4), C(0.008, 0.1, -0.53, 1.0, -0.21, "#e8b04a", n=4)]
    bn += [C(0.045, 0.34, -0.45 + i * 0.24, 0.26, 0.02, PALE, top=0.025, n=7) for i in range(5)]
    props.append(prop(bn, at=(-5.65, 0.0), id="bench", block=[1.8, 0.8]))
    props.append(prop([B(0.2, 0.05, 0.075, 0, 0, 0, "#5b3423", r=0.012), S(0.03, 0.045, 0.03, -0.055, 0.04, 0, "#8a5a36", n=7), B(0.03, 0.05, 0.02, 0.05, 0.04, 0, GOLD, f="metal")], at=(-5.3, 0.94, 0.08), id="plane", block=False, shadow=False))
    taps.append({"id": "bench", "label": "Work bench", "icon": "ws-saw", "at": [-5.65, 0.4, 0.0], "box": [1.7, 0.8, 0.8], "stand": [-5.2, 0.95], "face": 180, "act": "bench"})
    # ---- samples: wood, stone and metal
    sm = [B(1.66, 2.5, 0.05, 0, 0.45, 0.03, CREAM), B(1.76, 0.07, 0.12, 0, 2.95, 0.05, OAK, f="woodx"), B(1.76, 0.07, 0.3, 0, 0.42, 0.14, OAK, f="woodx")]
    for i, c in enumerate(("#e3c49a", "#c98f5a", "#8a5a36", "#5b3423", "#b5654a")): sm.append(B(0.27, 0.62, 0.04, -0.62 + i * 0.31, 2.18, 0.07, c, r=0.012, f="woody"))
    for i, (c, f) in enumerate((("#f7f3ee", "marble"), ("#3f6b57", "marble"), ("#e7d3b5", "travertine"), ("#8e4a4a", "marble"), ("#3a3a40", "marble"))): sm.append(B(0.27, 0.42, 0.04, -0.62 + i * 0.31, 1.66, 0.07, c, r=0.012, f=f))
    for i, (c, f) in enumerate((("#d2ab7c", "cane"), ("#3f6b4f", "gloss"), ("#e79aa8", "gloss"), ("#24406b", "gloss"), ("#e8b04a", "gloss"))): sm.append(B(0.27, 0.3, 0.04, -0.62 + i * 0.31, 1.26, 0.07, c, r=0.012, f=f))
    props.append(wall(sm, 3.28))
    props.append(prop([C(0.03, 0.44 - abs(i - 2) * 0.0 - i * 0.045, -0.5 + i * 0.25, -0.44 + i * 0.045, 0, c, n=10, f="metal") for i, c in enumerate((GOLD, "#c9ced8", "#b87b5a", "#8a93a3", "#e2c98a"))] + [C(0.006, 0.12, -0.5 + i * 0.25, 0, 0, DARK, n=3) for i in range(5)] + [B(1.3, 0.03, 0.03, 0, 0.11, 0, DARK)], at=(3.28, 1.05, Z + 0.24), id="chimes", block=False, shadow=False))
    taps += [{"id": "samples", "label": "Wood and stone", "at": [3.28, 1.3, Z + 0.2], "box": [1.6, 1.6, 0.3], "stand": [3.1, -2.1], "act": "samples"}, {"id": "metals", "label": "Metal chimes", "at": [3.28, 0.55, Z + 0.25], "box": [1.4, 0.65, 0.35], "stand": [3.3, -2.1], "act": "metals"}]
    # ---- the door
    d = [B(1.5, 2.5, 0.12, 5.12, 0, 0.05, DARK), B(1.24, 2.34, 0.1, 5.12, 0, 0.09, SAGE, r=0.01), B(0.9, 1.36, 0.05, 5.12, 0.82, 0.13, "#c4ecff", g="pane"), B(0.03, 1.36, 0.03, 5.12, 0.82, 0.16, SAGE), B(0.9, 0.03, 0.03, 5.12, 1.5, 0.16, SAGE), B(0.88, 0.5, 0.03, 5.12, 0.18, 0.13, "#a3b790", r=0.01), C(0.02, 0.44, 4.63, 0.86, 0.2, GOLD, n=6, f="metal"), B(0.04, 0.04, 0.1, 4.63, 0.9, 0.15, GOLD), B(0.04, 0.04, 0.1, 4.63, 1.24, 0.15, GOLD)]
    props += [wall(d), flat([B(1.3, 0.022, 0.72, 0, 0, 0, CLAY, f="plush"), B(1.16, 0.026, 0.58, 0, 0, 0, "#f3d9c8", f="plush")], 5.12, -2.55)]
    taps.append({"id": "out", "label": "Go outside", "icon": "street", "at": [5.12, 0, Z + 0.1], "box": [1.3, 2.3, 0.4], "stand": [5.05, -2.45], "act": "go:avenue.workshop"})
    # ---- mood board over the seat where clients wait
    mb = [B(1.3, 1.1, 0.05, 0, 1.35, 0.03, OAK, f="woodx"), B(1.2, 1.0, 0.03, 0, 1.4, 0.05, "#ead0ad")]
    props.append(wall(mb, 6.65))
    cards = [("#8e2130", "velvet", 0.24, 0.3), ("#f3d9c8", "linen", 0.3, 0.22), ("#8fa57c", "boucle", 0.24, 0.24), ("#e8b04a", None, 0.18, 0.18), ("#fff6e8", None, 0.26, 0.32), ("#24406b", "cabana", 0.26, 0.2)]; at = [(-0.4, 0.2), (-0.02, 0.26), (0.38, 0.24), (-0.38, -0.2), (0.0, -0.2), (0.4, -0.18)]
    props.append(prop([q for i, ((c, f, w, h), (x, y)) in enumerate(zip(cards, at)) for q in (B(w, h, 0.014, x, y - h / 2, 0, c, e=[0, 0, (i * 37 % 11) - 5], f=f), S(0.02, 0.02, 0.016, x, y + h / 2 - 0.02, 0.014, (CLAY, GOLD, BERRY)[i % 3], n=6))] + [F("half", 0.17, 0.17, 0.01, 0, -0.22, 0.012, CLAY, n=6), B(0.02, 0.1, 0.01, 0, -0.3, 0.012, DARK)], at=(6.65, 1.9, Z + 0.08), id="cards", block=False, shadow=False))
    taps.append({"id": "board", "label": "Mood board", "icon": "ws-board", "at": [6.65, 1.35, Z + 0.15], "box": [1.3, 1.1, 0.2], "stand": [6.25, -1.95], "act": "board"})
    # ---- the client's seat, a little table with the order book
    props.append(prop([B(1.5, 0.2, 0.66, 0, 0.22, 0, CLAY, r=0.07, f="velvet"), B(1.5, 0.5, 0.18, 0, 0.36, -0.27, CLAY, r=0.08, f="velvet"), S(0.13, 0.13, 0.33, -0.72, 0.36, 0, CLAY, n=10, f="velvet"), S(0.13, 0.13, 0.33, 0.72, 0.36, 0, CLAY, n=10, f="velvet"), B(1.4, 0.06, 0.6, 0, 0.17, 0, DARK), B(0.3, 0.26, 0.09, -0.45, 0.42, -0.12, "#f3d9c8", r=0.04, e=[-12, 0, 8], f="boucle")] + [C(0.03, 0.17, k * 0.6, 0, z, GOLD, n=6) for k in (-1, 1) for z in (-0.22, 0.22)], at=(6.35, 0.15), ry=-90, id="wait", block=[0.8, 1.6]))
    props.append(prop([C(0.27, 0.035, 0, 0.44, 0, "#f7f3ee", n=20, f="marble"), C(0.035, 0.42, 0, 0.02, 0, GOLD, n=8, f="metal"), C(0.16, 0.025, 0, 0, 0, GOLD, n=16, f="metal"), B(0.26, 0.035, 0.2, -0.02, 0.475, 0.02, BERRY, e=[0, 15, 0]), B(0.22, 0.012, 0.18, -0.02, 0.51, 0.02, CREAM, e=[0, 15, 0])], at=(5.55, 1.35), block=[0.5, 0.5]))
    taps.append({"id": "clients", "label": "Meet a client", "icon": "ws-client", "at": [6.3, 0.3, 0.15], "box": [0.8, 1.2, 1.5], "stand": [5.3, 0.35], "face": 90, "act": "clients"})
    # ---- the upholsterer: a table with a sewing machine and a chair half done
    sw = [B(1.5, 0.07, 0.68, 0, 0.72, 0, CREAM, r=0.015), B(1.4, 0.1, 0.58, 0, 0.62, 0, SAGE)] + [C(0.025, 0.62, k * 0.66, 0, z, GOLD, n=6, f="metal") for k in (-1, 1) for z in (-0.24, 0.24)]
    sw += [B(0.42, 0.05, 0.2, -0.25, 0.79, -0.05, "#2f4a44", r=0.015), B(0.1, 0.26, 0.12, -0.1, 0.84, -0.05, "#2f4a44", r=0.02), B(0.38, 0.09, 0.11, -0.26, 1.04, -0.05, "#2f4a44", r=0.03), C(0.055, 0.03, -0.045, 0.98, -0.05, GOLD, n=12, e=[0, 0, -90], f="metal"), C(0.012, 0.12, -0.41, 0.92, -0.05, GOLD, n=5), C(0.02, 0.06, -0.24, 1.13, -0.05, CLAY, n=7)]
    sw += [B(0.62, 0.014, 0.5, -0.38, 0.795, 0.1, "#e79aa8", f="gingham"), B(0.3, 0.3, 0.012, -0.5, 0.5, 0.35, "#e79aa8", f="gingham")] + [C(0.028, 0.07, 0.3 + i * 0.09, 0.79, -0.18, c, n=7) for i, c in enumerate((CLAY, "#e8b04a", SAGE, "#24406b", BERRY))] + [B(0.26, 0.05, 0.2, 0.45, 0.79, 0.12, "#f3d9c8", f="linen"), B(0.25, 0.05, 0.19, 0.45, 0.84, 0.12, "#8fa57c", f="linen")]
    props.append(prop(sw, at=(3.35, 0.75), id="sew", block=[1.6, 0.75]))
    taps.append({"id": "sew", "label": "Sewing table", "icon": "ws-needle", "at": [3.35, 0.5, 0.75], "box": [1.5, 0.75, 0.75], "stand": [3.35, 1.5], "face": 180, "act": "sew"})
    # ---- the turntable in the middle, on a big pale rug
    tt = [C(1.72, 0.05, 0, 0, 0, GOLD, n=48, f="metal"), C(1.68, 0.1, 0, 0.02, 0, CREAM, n=48)]
    props.append(prop(tt, at=(-0.6, 0.15), block=[3.2, 2.4], shadow=True))
    props.append(prop([C(1.58, 0.03, 0, 0, 0, PALE, n=48, f="woodx"), O(1.3, 0.008, 0, 0.032, 0, GOLD, n=40, e=[90, 0, 0])], at=(-0.6, 0.12, 0.15), id="table", block=False, shadow=False))
    taps.append({"id": "design", "label": "Design furniture", "icon": "ws-design", "at": [-0.6, 0.1, 0.15], "box": [2.6, 1.2, 2.0], "stand": [0.95, 1.75], "face": 200, "act": "design"})
    # ---- a camera on three legs for her collections
    cam = [T(0.018, [[0, 1.1, 0], [math.cos(a) * 0.32, 0, math.sin(a) * 0.32]], OAK, n=1) for a in (0.5, 2.6, 4.7)] + [B(0.3, 0.2, 0.16, 0, 1.12, 0, BERRY, r=0.03), C(0.075, 0.12, 0, 1.22, -0.08, DARK, n=12, e=[-90, 0, 0]), C(0.06, 0.02, 0, 1.22, -0.2, "#bfe6fb", n=12, e=[-90, 0, 0]), B(0.1, 0.05, 0.08, 0.05, 1.32, 0, GOLD, f="metal")]
    props.append(prop(cam, at=(-3.35, 1.65), ry=-35, id="camera", block=[0.6, 0.5]))
    taps.append({"id": "launch", "label": "Show a collection", "icon": "ws-launch", "at": [-3.35, 0.3, 1.65], "box": [0.7, 1.2, 0.6], "stand": [-2.75, 2.2], "face": 200, "act": "launch"})
    # ---- plants, a ladder, a record player that is a radio
    props += [prop(use="loft-fig-tree", at=(-3.55, -2.55), block=[0.5, 0.5])]
    props.append(prop([B(0.34, 0.24, 0.16, 0, 0, 0, "#e8b04a", r=0.04), C(0.075, 0.02, -0.06, 0.12, 0.08, CREAM, n=12, e=[90, 0, 0]), C(0.025, 0.02, 0.1, 0.15, 0.08, DARK, n=8, e=[90, 0, 0]), C(0.02, 0.02, 0.1, 0.07, 0.08, DARK, n=8, e=[90, 0, 0]), C(0.006, 0.26, 0.13, 0.22, -0.04, "#c9ced8", n=4, e=[0, 0, -20])], at=(2.2, 0.52, -2.75), id="radio", block=False, shadow=False))
    props.append(prop([B(0.5, 0.05, 0.4, 0, 0.47, 0, PALE, f="woodx"), B(0.44, 0.03, 0.34, 0, 0.2, 0, PALE, f="woodx")] + [B(0.045, 0.47, 0.045, k * 0.2, 0, z, OAK) for k in (-1, 1) for z in (-0.15, 0.15)] + [B(0.26, 0.05, 0.2, 0, 0.23, 0, SAGE), B(0.24, 0.04, 0.19, 0, 0.28, 0, CLAY)], at=(2.2, -2.75), block=[0.5, 0.4]))
    taps.append({"id": "radio", "label": "Radio", "at": [2.2, 0.45, -2.75], "box": [0.5, 0.5, 0.4], "stand": [2.05, -1.95], "act": "radio"})
    # ---- three big paper lamps
    for i, (x, r, y) in enumerate(((-3.9, 0.3, 2.75), (2.75, 0.36, 2.65), (5.6, 0.26, 2.85))):
        props.append(prop([S(r, r * 0.86, r, 0, 0, 0, "#fff2d6", n=14, g="glow"), C(0.006, 3.6 - y, 0, r * 1.6, 0, DARK, n=3)], at=(x, y - 0.3, 0.35), anim="sway", block=False, shadow=False))
    lamps += [{"at": [-0.6, 2.4, 0.9], "col": "#ffe7c2", "r": 4.2, "always": True}, {"at": [-5.2, 2.3, 0.0], "col": "#ffd9a8", "r": 3.2, "always": True}, {"at": [4.6, 2.3, 0.2], "col": "#ffd9a8", "r": 3.4, "always": True}, {"at": [-0.6, 1.8, -2.4], "col": "#fff0cc", "r": 3.0}]
    return {"id": "workshop", "name": "Design studio", "icon": "m-studio", "kind": "room", "area": [-7.2, -2.85, 7.2, 2.95], "room": {"w": 14.8, "d": 6.4, "h": 3.7, "wall": "#f3e3cf", "wall2": "#ead5bd", "wallPat": "limewash", "floor": "#e0b482", "floor2": "#cf9f6c", "floorPat": "herringbone", "trim": CREAM}, "view": {"tall": 4.5, "wide": 3.7, "y": 1.35}, "arrive": {"start": {"at": [4.4, -1.6]}}, "props": props, "taps": taps, "lamps": lamps}


if __name__ == "__main__":
    out = os.path.join(os.path.dirname(__file__), "..", "src", "data", "places"); d = workshop(); save(os.path.join(out, "workshop.json"), d)
