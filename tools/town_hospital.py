"""The hospital at the right end of Downtown, past the residence hall, with an ambulance at the kerb. Added to the street by town_street.write(), after town_hall.
Pale plaster with round corners, tall windows, slats of warm wood, plants on every balcony, and a heart with a leaf as its sign."""
import math, random
from townkit import *
from more_hospital import emblem, GOLD, CREAM, WHITE, SAGE, SAGED, BLUSH, ROSE, WOOD, WOODD, LEAF

X, W, FRONT = 49.6, 13.6, -2.4
SKY, LIT, PLASTER, STONE = "#cfe6ea", "#ffe6b4", "#f6eadc", "#e4d5c1"
EAST = 64.6; AX, AZ = 60.0, -1.35; FAR = 96


def balcony(x, y, w, rn, z=0.0):
    """A window as wide as the room behind it, with plants along the rail."""
    p = [B(w + 0.2, 1.95, 0.08, x, y, z + 0.02, WOOD, r=0), B(w, 1.8, 0.05, x, y + 0.06, z + 0.06, LIT if rn.random() < 0.4 else SKY, g="pane", r=0)] + [B(0.06, 1.8, 0.05, x + (i - 1) * w / 3, y + 0.06, z + 0.09, WHITE, r=0) for i in (0.5, 1.5)]
    p += [B(w + 0.44, 0.16, 0.62, x, y - 0.12, z + 0.26, WHITE, r=0.05), B(w + 0.34, 0.34, 0.24, x, y + 0.03, z + 0.42, SAGE, r=0.05)]
    n = int(w / 0.3)
    for i in range(n):
        u = x - w / 2 + (i + 0.5) * w / n; p.append(S(rn.uniform(0.15, 0.22), rn.uniform(0.13, 0.2), 0.15, u, y + 0.38, z + 0.42, LEAF[(i * 3) % 4], n=9, g="sway"))
        if i % 3 == 1: p.append(S(0.1, rn.uniform(0.22, 0.4), 0.07, u, y - 0.02, z + 0.56, LEAF[(i + 1) % 4], n=6, g="sway"))
        if i % 2 == 0: p.append(S(0.07, 0.06, 0.06, u + 0.05, y + 0.52, z + 0.52, (ROSE, WHITE, "#f6cf85")[i % 3], n=6, g="sway"))
    return p


def building():
    rn = random.Random(41); H1 = 3.5
    # Three floors with soft white bands between them; the lower one is stone.
    p = [B(W, 9.6, 3.0, 0, 0, -1.5, PLASTER, r=0.16), B(W + 0.06, H1, 0.1, 0, 0, 0.0, STONE, r=0.02), B(W + 0.1, 0.35, 0.16, 0, 0, 0.03, "#cdbba3", r=0.01)]
    p += [B(W + 0.3, 0.2, 0.5, 0, y, 0.08, WHITE, r=0.06) for y in (H1, 6.5)] + [B(W + 0.36, 0.26, 0.6, 0, 9.5, 0.08, WHITE, r=0.08)]
    # The middle steps forward: slats of wood above a glass hall two floors high.
    z = 0.42
    p += [B(5.4, 10.4, 0.6, 0, 0, 0.12, WHITE, r=0.14), B(4.9, 6.1, 0.06, 0, 0.0, z, "#fbe3b4", g="pane", r=0), B(4.9, 0.14, 0.12, 0, 3.0, z + 0.05, GOLD, r=0.01)]
    p += [B(0.07, 6.1, 0.1, -2.45 + i * 4.9 / 6, 0, z + 0.05, WHITE, r=0) for i in range(7) if i != 3] + [B(0.07, 3.1, 0.1, 0, 3.0, z + 0.05, WHITE, r=0), B(4.9, 0.06, 0.1, 0, 4.6, z + 0.05, WHITE, r=0)]
    p += [B(0.1, 3.0, 0.16, -2.35 + i * 4.7 / 20, 6.55, z + 0.03, (WOOD, "#bd8c5e")[i % 2], r=0) for i in range(21)] + [B(5.0, 0.12, 0.22, 0, 6.45, z + 0.04, WOODD, r=0.01), B(5.0, 0.12, 0.22, 0, 9.55, z + 0.04, WOODD, r=0.01)]
    p += [C(0.98, 0.1, 0, 4.86, z + 0.12, WHITE, n=36, e=[90, 0, 0]), O(0.98, 0.045, 0, 4.86, z + 0.24, GOLD, n=36), H(2.3, 0, 4.86, z + 0.5, "#ffc9b8")] + move(emblem(1.25, "glow"), 0, 4.8, z + 0.26)
    # Inside, seen through the glass: a chandelier of paper balls and a tree.
    p += [S(0.2, 0.2, 0.05, x, y, z + 0.06, "#fff6dc", n=10, g="glow") for x, y in ((-1.45, 5.3), (1.4, 5.5), (1.95, 4.75), (-2.0, 4.6))] + [S(0.42, 0.42, 0.04, 1.95, 1.7, z + 0.05, "#8fc08a", n=10), S(0.34, 0.36, 0.04, -2.0, 1.35, z + 0.05, "#7fb77a", n=10)]
    # The way in: glass doors that slide, under a round roof of warm wood.
    p += [B(2.3, 2.72, 0.16, 0, 0, z + 0.08, WHITE, r=0.03), B(1.96, 2.54, 0.05, 0, 0, z + 0.16, "#fff0cf", g="pane", r=0)] + [q for s in (-1, 1) for q in (B(0.05, 2.5, 0.05, s * 0.96, 0, z + 0.19, GOLD, r=0), B(0.05, 2.5, 0.05, s * 0.04, 0, z + 0.19, GOLD, r=0), B(0.035, 0.6, 0.06, s * 0.13, 0.9, z + 0.23, GOLD, r=0), F("heart", 0.2, 0.18, 0.02, s * 0.5, 1.6, z + 0.2, WHITE, n=6))] + [B(1.96, 0.1, 0.05, 0, 2.44, z + 0.19, GOLD, r=0)]
    p += [B(4.4, 0.2, 1.1, 0, 2.95, z + 0.55, WHITE, r=0.09), B(4.1, 0.05, 0.96, 0, 2.92, z + 0.55, WOOD, f="woodx", r=0.01)] + [S(0.06, 0.04, 0.06, -1.6 + i * 0.8, 2.86, z + 0.7, "#fff1c4", n=7, g="glow") for i in range(5)] + [S(rn.uniform(0.18, 0.28), rn.uniform(0.14, 0.2), 0.2, -2.0 + i * 0.4, 3.12, z + 0.72, LEAF[i % 4], n=9, g="sway") for i in range(11)]
    p += [B(3.0, 0.05, 1.0, 0, 0, z + 0.6, "#c4d6bd", f="plush", r=0.02)]
    # Both sides: a café window and a flower window below, balconies above.
    for s in (-1, 1):
        x = s * 4.72; p += [B(3.3, 2.3, 0.1, x, 0.55, 0.06, WOOD, r=0.01), B(3.08, 2.1, 0.05, x, 0.65, 0.1, LIT if s < 0 else SKY, g="pane", r=0), B(0.06, 2.1, 0.05, x, 0.65, 0.13, WHITE, r=0), B(3.5, 0.1, 0.4, x, 0.46, 0.2, WHITE, r=0.03)]
        p += [B(3.5, 0.1, 0.8, x, 2.86, 0.42, SAGE if s < 0 else BLUSH, r=0.03, e=[14, 0, 0])] + [S(0.14, 0.09, 0.03, x - 1.6 + i * 0.29, 2.68, 0.81, (SAGE if s < 0 else BLUSH) if i % 2 else WHITE, n=8) for i in range(12)]
        if s < 0: p += [B(2.6, 0.06, 0.05, x, 1.3, 0.13, WOOD, r=0)] + [C(0.09, 0.16, x - 1.1 + i * 0.44, 1.36, 0.15, (ROSE, WHITE, SAGE)[i % 3], n=10, top=0.11) for i in range(6)]
        else: p += [q for i in range(5) for q in (C(0.1, 0.24, x - 1.1 + i * 0.55, 0.56, 0.24, (WHITE, BLUSH)[i % 2], n=10, top=0.13), S(0.2, 0.17, 0.12, x - 1.1 + i * 0.55, 0.92, 0.24, (ROSE, "#f6cf85", "#cdb8e6", WHITE, "#f3aaa4")[i], n=8, g="sway"))]
        for y in (3.95, 6.95): p += balcony(s * 4.72, y, 2.7, rn)
    # A garden on the roof.
    p += [B(4.0, 0.5, 0.05, s * 4.72, 9.76, 0.2, SKY, g="glass", r=0) for s in (-1, 1)] + [S(rn.uniform(0.4, 0.7), rn.uniform(0.4, 0.75), 0.4, u, 9.9, -0.5, LEAF[i % 4], n=9, g="sway") for i, u in enumerate((-6, -5.2, -4.1, -3.3, 3.4, 4.3, 5.1, 6.0))]
    return p


def ambulance():
    """A round little van in cream and sage, with a heart and a leaf on its side. It looks to the right."""
    p = [B(3.1, 0.98, 1.34, -0.1, 0.34, 0, CREAM, r=0.24), B(2.15, 0.62, 1.26, -0.52, 1.14, 0, CREAM, r=0.2), B(3.13, 0.17, 1.37, -0.1, 0.72, 0, SAGE, r=0.05), B(3.13, 0.04, 1.375, -0.1, 0.93, 0, ROSE, r=0.01), B(3.2, 0.12, 1.22, -0.1, 0.3, 0, WHITE, r=0.05)]
    p += [B(0.06, 0.52, 1.02, 0.66, 1.12, 0, SKY, g="pane", e=[0, 0, 24], r=0.02)] + [B(0.52, 0.44, 0.03, 0.2, 1.16, s * 0.64, SKY, g="pane", r=0.06) for s in (-1, 1)] + [B(0.62, 0.36, 0.03, -1.12, 1.2, s * 0.64, SKY, g="pane", r=0.06) for s in (-1, 1)]
    p += [q for s in (-1, 1) for x in (-1.05, 0.88) for q in (C(0.33, 0.18, x, 0.33, s * 0.6 - 0.0, "#4a4550", n=20, e=[90, 0, 0]), C(0.17, 0.2, x, 0.33, s * 0.61, WHITE, n=14, e=[90, 0, 0]))]
    p += [C(0.36, 0.02, -0.5, 1.18, 0.67, WHITE, n=24, e=[90, 0, 0])] + move(emblem(0.46), -0.5, 1.15, 0.7) + [B(0.14, 0.04, 0.04, x, 0.86, 0.7, GOLD, r=0.01) for x in (-0.02, 0.34)]
    p += [S(0.05, 0.11, 0.11, 1.44, 0.66, s * 0.46, "#fff3c4", n=10, g="glow") for s in (-1, 1)] + [B(0.05, 0.16, 0.12, -1.65, 0.62, s * 0.52, ROSE, r=0.02) for s in (-1, 1)] + [B(0.5, 0.09, 0.8, -0.2, 1.74, 0, WHITE, r=0.03)]
    return p


def roof_light(c): return [D(0.13, 0.15, 0.13, 0, 0, 0, c, n=14), C(0.15, 0.03, 0, -0.01, 0, WHITE, n=14)]


def tower(w, h, c, rn):
    p = [B(w, h, 3, 0, 0, 0, c, r=0), B(w + 0.2, 0.3, 3.2, 0, h - 0.1, 0, "roof", r=0)]
    return p + [B(w * 0.84, 0.5, 0.06, 0, 2.6 + j * 1.2, 1.52, (SKY, LIT)[rn.random() < 0.25], g="pane", r=0) for j in range(int((h - 3) / 1.2))]


def add(place):
    rn = random.Random(12); props, taps, lamps = place["props"], place["taps"], place["lamps"]
    # The ground, the road and its line go on as far as the eye goes. The brick house that stood here only to look at makes room, and so do its hedges.
    for g in place["ground"]:
        if "r" in g and g["r"][2] == 60: g["r"][2] = FAR
    place["ground"] += [{"r": [x, 6.2, x + 1.5, 6.34], "c": "#fff0dc"} for x in range(42, FAR - 2, 3)] + [{"r": [57.6, -14, 70, -2.7], "c": "grass"}]
    props[:] = [q for q in props if q.get("at") != [46.8, FRONT - 1.6] and q.get("at") != (46.8, FRONT - 1.6)]
    for q in props:
        if q.get("use") in ("hedge-long", "tree-round", "tree-tall") and "many" in q: q["many"] = [m for m in q["many"] if not (m[0] > 42.2 or (m[0] > 41.5 and m[1] < -4))]
    props[:] = [q for q in props if q.get("many") != []]
    props.append(prop(building(), at=(X, FRONT), block=[W, 0.9], shadow=False))
    for i, (x, z, w, h, c) in enumerate(((44, -11, 4.4, 14.5, "#a9b8f0"), (50.5, -14, 5, 17, "#f5cf9a"), (57, -12, 4.6, 13.5, "#e8a0c4"), (64.5, -13, 5, 15.5, "#8fc7d8"), (71, -10.5, 4.6, 10, "#f2b896"), (77, -12, 5, 14, "#b9a3ea"), (84, -11, 5, 11, "#9fd0bd"))): props.append(prop(tower(w, h, c, rn), at=(x, z), block=False, shadow=False))
    props.append(prop(use="tree-round", many=[[59.2, -4.3, 20, 1.2], [62.6, -5.6, 80, 1.35], [66.4, -4.4, 150, 1.2], [70.5, -5.4, 30, 1.3]], block=False)); props.append(prop(use="tree-tall", many=[[60.9, -7, 0, 1.1], [68.4, -7.6, 0, 1.15]], block=False)); props.append(prop(use="hedge-long", many=[[x, FRONT] for x in (58.4, 60.4, 62.4, 64.4, 66.4, 68.4, 70.4)], block=False))
    # On the walk: round pots by the door, a bench for a chat, a tree and a lamp.
    ball = [C(0.34, 0.56, 0, 0, 0, SAGE, top=0.42, n=18, f="fluted"), S(0.5, 0.5, 0.5, 0, 0.94, 0, "hedge", n=12, g="sway")] + [S(0.07, 0.07, 0.06, math.sin(a * 1.3) * 0.38, 0.8 + (a % 4) * 0.13, 0.3 + (a % 3) * 0.05, (WHITE, ROSE)[a % 2], n=6, g="sway") for a in range(9)]
    props.append(prop(ball, many=[[X - 1.85, -1.05], [X + 1.85, -1.05]], block=[0.8, 0.8])); props.append(prop(use="park-bench", at=(X - 4.7, -1.45), col=[SAGE, "#8a6248"])); props.append(prop(use="park-bench", at=(X + 4.7, -1.45), col=[ROSE, "#8a6248"]))
    props.append(prop(use="tree-round", many=[[42.5, 2.15, 200, 1.0], [56.6, 2.15, 90, 1.0], [63.4, 2.15, 40, 1.05]])); props.append(prop(use="lamp-post", many=[[46.6, 2.3, 0], [52.4, 2.3, 0]], col=[SAGED]))
    # Its own bay beside the house: a sage floor with a white edge, under a light roof of wood with plants.
    bay = [B(4.3, 0.022, 2.1, 0, 0, 0, WHITE, f="plush"), B(4.1, 0.028, 1.9, 0, 0, 0, "#b9cfb4", f="plush")] + [C(0.06, 2.75, sx * 2.05, 0, sz * 0.82, GOLD, n=8) for sx in (-1, 1) for sz in (-1, 1)] + [B(4.5, 0.14, 0.16, 0, 2.7, sz * 0.82, WHITE, r=0.03) for sz in (-1, 1)] + [B(0.13, 0.12, 2.2, -2.0 + i * 0.5, 2.84, 0, (WOOD, "#bd8c5e")[i % 2], r=0) for i in range(9)]
    bay += [S(rn.uniform(0.17, 0.27), rn.uniform(0.12, 0.2), 0.2, -2.0 + i * 0.36, 2.98, 0.75 - (i % 3) * 0.3, LEAF[i % 4], n=8, g="sway") for i in range(12)] + [S(0.08, rn.uniform(0.2, 0.42), 0.07, -1.9 + i * 0.62, 2.62, 0.9, LEAF[(i + 1) % 4], n=6, g="sway") for i in range(7)]
    props.append(prop(bay, at=(AX, AZ), block=False, shadow=False))
    props.append(prop(ambulance(), at=(AX, AZ), block=[3.3, 1.5], id="ambulance"))
    for i, c in enumerate(("#ff9d94", "#ffe08a")): props.append(prop(roof_light(c), at=(AX - 0.18, 1.83, AZ - 0.25 + i * 0.5), block=False, shadow=False, id=f"beacon{i}"))
    taps += [{"id": "hospital", "label": "Hospital", "icon": "hp-heart", "at": [X, 0, FRONT + 0.6], "box": [2.3, 2.8, 0.5], "stand": [X, -1.0], "act": "go:hospital.start"}, {"id": "ambulance", "label": "Ambulance", "icon": "hp-ambulance", "at": [AX, 0, AZ], "box": [3.1, 1.9, 1.4], "stand": [AX - 2.0, 0.35], "face": 120, "act": "ambulance"}]
    lamps += [{"at": [X, 2.4, -1.0], "col": "#ffd49a", "r": 5}, {"at": [X, 5, 0.4], "col": "#ffb9a4", "r": 4}, {"at": [46.6, 2.6, 1.8], "r": 3.4}, {"at": [52.4, 2.6, 1.8], "r": 3.4}]
    place["arrive"]["hospital"] = {"at": [X, -0.75]}; place["area"][2] = EAST
