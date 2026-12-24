"""The residence hall at the right end of Downtown, past the park gate: her dorm room is upstairs. Added to the street by town_street.write()."""
import random
from townkit import *

X, W, H0, FRONT = 35.4, 9.0, 8.2, -2.4
BRICK, STONE, STONE2, SLATE, OAK, GREEN, GOLD = "#a65a47", "#efe4d0", "#d9cab2", "#5c6470", "#7a4a2c", "#3f5f4c", "gold"
LIT, SKY = "#ffdf9a", "#cfe3ea"


def pane(x, y, w, h, c, z=0.0):
    """A sash window with a stone sill and head."""
    return [B(w + 0.22, h + 0.16, 0.1, x, y - 0.06, z + 0.02, STONE, r=0), B(w, h, 0.05, x, y, z + 0.06, c, g="pane", r=0), B(0.05, h, 0.04, x, y, z + 0.09, "white", r=0), B(w, 0.05, 0.04, x, y + h * 0.52, z + 0.09, "white", r=0), B(w + 0.4, 0.1, 0.24, x, y - 0.14, z + 0.08, STONE, r=0.01), B(w + 0.34, 0.2, 0.14, x, y + h + 0.06, z + 0.04, STONE, r=0.01), B(0.18, 0.28, 0.18, x, y + h + 0.03, z + 0.05, STONE2, r=0.01)]


def crest(k=1.0):
    """A shield with an open book and two stars: no words."""
    a = [B(0.62 * k, 0.4 * k, 0.07, 0, 0.3 * k, 0, STONE, r=0.02), F("tri", 0.62 * k, 0.42 * k, 0.07, 0, 0.1 * k, 0, STONE, n=1), F("tri", 0.5 * k, 0.33 * k, 0.05, 0, 0.14 * k, 0.035, GREEN, n=1), B(0.5 * k, 0.34 * k, 0.05, 0, 0.3 * k, 0.035, GREEN, r=0.01)]
    return a + [B(0.17 * k, 0.13 * k, 0.03, s * 0.09 * k, 0.36 * k, 0.07, "#fbf6ea", r=0.01, e=[0, 0, s * 8]) for s in (-1, 1)] + [S(0.035 * k, 0.035 * k, 0.02, s * 0.14 * k, 0.55 * k, 0.07, GOLD, n=6) for s in (-1, 1)]


def building():
    p = [B(W, H0, 3.0, 0, 0, -1.5, BRICK, g="brick", r=0), B(W + 0.1, 0.8, 0.16, 0, 0, 0.02, STONE, r=0.01), B(W + 0.16, 0.12, 0.24, 0, 0.8, 0.04, STONE2, r=0.01)]
    p += [B(W + 0.08, 0.18, 0.16, 0, y, 0.03, STONE, r=0.01) for y in (3.3, 5.75)]
    p += [B(0.34 if i % 2 else 0.5, 0.34, 0.1, s * (W / 2 - (0.17 if i % 2 else 0.25)), 1.0 + i * 0.44, 0.02, STONE, r=0) for i in range(16) for s in (-1, 1)]
    # The middle: a bay of its own with a gable, a deep stone doorway and a tall window over it.
    p += [B(3.0, 8.5, 0.3, 0, 0, 0.13, BRICK, g="brick", r=0), B(3.1, 0.8, 0.36, 0, 0, 0.14, STONE, r=0.01)] + [B(0.3, 7.7, 0.12, s * 1.4, 0.8, 0.26, STONE, r=0.01) for s in (-1, 1)]
    p += [F("tri", 3.7, 1.5, 0.34, 0, 9.27, 0.05, STONE, n=1, e=[0, 0, 180]), F("tri", 2.9, 1.12, 0.1, 0, 9.2, 0.25, BRICK, n=1, e=[0, 0, 180]), B(3.6, 0.2, 0.5, 0, 8.36, 0.14, STONE, r=0.01), S(0.15, 0.17, 0.15, 0, 9.98, 0.05, STONE2, n=9)]
    z = 0.28
    p += [B(2.1, 2.72, 0.26, 0, 0, z, STONE, r=0.01), F("half", 2.1, 2.1, 0.26, 0, 2.7, z, STONE, n=10), F("half", 1.66, 1.66, 0.06, 0, 2.66, z + 0.14, OAK, n=10), F("half", 1.36, 1.36, 0.05, 0, 2.7, z + 0.17, LIT, n=10, g="pane"), B(0.05, 0.66, 0.05, 0, 2.68, z + 0.2, OAK, r=0), B(1.66, 2.68, 0.06, 0, 0, z + 0.13, OAK, r=0), B(1.7, 0.12, 0.12, 0, 2.6, z + 0.16, OAK, r=0.01)]
    for s in (-1, 1):
        p += [B(0.76, 2.5, 0.06, s * 0.4, 0.06, z + 0.17, OAK, r=0.01), B(0.5, 1.2, 0.04, s * 0.4, 1.16, z + 0.2, LIT, g="pane", r=0), B(0.04, 1.2, 0.03, s * 0.4, 1.16, z + 0.22, OAK, r=0), B(0.5, 0.04, 0.03, s * 0.4, 1.74, z + 0.22, OAK, r=0), B(0.5, 0.7, 0.03, s * 0.4, 0.26, z + 0.2, "#8a5735", r=0.01), C(0.022, 0.4, s * 0.09, 0.95, z + 0.25, GOLD, n=6)]
        p += [B(0.1, 0.3, 0.1, s * 1.2, 2.0, z + 0.12, "ink", r=0), S(0.13, 0.17, 0.13, s * 1.2, 1.86, z + 0.22, "#ffe6ae", n=9, g="glow"), H(0.7, s * 1.2, 1.86, z + 0.3)]
        # Banners in the green of the hall, with the crest.
        p += [B(0.56, 0.05, 0.05, s * 1.8, 5.62, 0.24, "ink", r=0), B(0.44, 1.75, 0.04, s * 1.8, 3.86, 0.24, GREEN, r=0), F("tri", 0.44, 0.24, 0.04, s * 1.8, 3.75, 0.24, GREEN, n=1), B(0.45, 0.07, 0.05, s * 1.8, 5.36, 0.245, GOLD, r=0)] + move(crest(0.5), s * 1.8, 4.5, 0.28)
    p += [B(2.3, 0.12, 0.5, 0, 0, 0.6, STONE2, r=0.02)]
    p += move(crest(1.25), 0, 4.02, 0.36) + pane(0, 5.15, 1.5, 2.35, LIT, 0.28)[:7] + [O(0.3, 0.06, 0, 9.0, 0.32, STONE, n=18), C(0.28, 0.05, 0, 9.0, 0.29, SKY, n=16, e=[90, 0, 0], g="pane")]
    for i, x in enumerate((-3.6, -2.55, 2.55, 3.6)):
        p += pane(x, 1.25, 0.72, 1.55, (LIT, SKY, SKY, LIT)[i]) + pane(x, 3.75, 0.72, 1.45, (SKY, LIT, LIT, SKY)[i]) + pane(x, 6.05, 0.72, 1.4, (LIT, SKY, LIT, SKY)[i])
    # Someone's books on a sill.
    p += [B(0.09, 0.3 - 0.04 * (i % 2), 0.06, -3.82 + i * 0.1, 1.25, 0.1, c, r=0) for i, c in enumerate(("#8a4038", "#46606e", "#c9a162", "#6e7a54"))]
    # Slate roof with dormers and two chimneys.
    p += [B(W + 0.3, 0.24, 0.5, 0, H0 - 0.16, 0.08, STONE, r=0.01), B(W + 0.2, 1.9, 0.12, 0, H0 - 0.02, -0.5, SLATE, r=0, e=[-32, 0, 0]), B(W + 0.2, 0.14, 1.9, 0, H0 + 1.55, -1.95, SLATE, r=0)]
    for s in (-1, 1):
        x = s * 3.05
        p += [B(1.05, 1.15, 0.9, x, H0 + 0.1, -0.5, STONE, r=0.01), B(0.72, 0.86, 0.05, x, H0 + 0.28, -0.03, LIT if s > 0 else SKY, g="pane", r=0), B(0.05, 0.86, 0.04, x, H0 + 0.28, 0.0, "white", r=0), F("tri", 1.4, 0.56, 0.95, x, H0 + 1.5, -0.5, SLATE, n=1, e=[0, 0, 180]), B(0.7, 2.6, 0.7, s * 3.95, H0 + 0.2, -2.0, BRICK, g="brick", r=0), B(0.86, 0.16, 0.86, s * 3.95, H0 + 2.8, -2.0, STONE, r=0.01)]
    return p


def ivy():
    """It climbs up the left corner, thin at the top, and a little on the right."""
    q = random.Random(8)
    out = []
    for i in range(62):
        y = 0.3 + 7.4 * (i / 62) ** 1.25
        w = 1.5 * (1 - y / 9.2)
        x = -4.42 + q.uniform(0, 1) * w
        if any(abs(x - a) < 0.42 and b < y < b + 1.45 for a in (-3.6, -2.55) for b in (1.25, 3.8, 6.1)):
            x = -4.35 + q.uniform(0, 0.18)
        out.append(S(q.uniform(0.17, 0.27), q.uniform(0.15, 0.24), 0.1, x, y, 0.08, ("hedge", "tree2", "#5f8f5c")[i % 3], n=7, g="sway"))
    for i in range(20):
        y = 0.3 + 3.6 * i / 20
        out.append(S(0.2, 0.18, 0.1, 4.35 - q.uniform(0, 0.4) * (1 - y / 4.4), y, 0.08, ("hedge", "tree2")[i % 2], n=7, g="sway"))
    return out


def rack():
    return [T(0.022, [[x, 0, 0], [x, 0.62, 0], [x + 0.1, 0.74, 0], [x + 0.32, 0.74, 0], [x + 0.42, 0.62, 0], [x + 0.42, 0, 0]], "#4a5560") for x in (-0.95, -0.2, 0.55)]


def add(place):
    props, taps, lamps = place["props"], place["taps"], place["lamps"]
    # The lawn behind the hedge makes room for it.
    for q in props:
        if "many" in q and q.get("use") in ("tree-round", "tree-tall", "hedge-long"):
            q["many"] = [m for m in q["many"] if not (X - W / 2 - 0.9 < m[0] < 41 and -9 < m[1] < -2)]
    props.append(prop(building(), at=(X, FRONT), block=[W, 1.1], shadow=False))
    props.append(prop(ivy(), at=(X, FRONT), block=False, shadow=False))
    props.append(prop(rack(), at=(X - 3.1, -1.55), block=[2.2, 0.5])); props.append(prop(use="bike", at=(X - 3.35, -1.35), col=["#3f5f4c", "#e9dcc0"], block=[1.5, 0.6])); props.append(prop(use="bike", at=(X - 2.35, -1.6), col=["#c5503a", "#f3e3da"], block=False))
    props.append(prop(use="park-bench", at=(X + 3.0, -1.45)))
    props.append(prop([C(0.27, 0.42, 0, 0, 0, STONE2, top=0.34, n=12), S(0.38, 0.4, 0.38, 0, 0.72, 0, "hedge", n=12, g="sway"), S(0.27, 0.27, 0.27, 0, 1.2, 0, "tree2", n=10, g="sway")], many=[[X - 1.45, -1.65], [X + 1.45, -1.65]], block=[0.55, 0.55]))
    props.append(prop(use="tree-round", many=[[31.0, 2.15, 60, 1.0], [38.6, 2.15, 20, 1.08]])); props.append(prop(use="lamp-post", many=[[33.4, 2.3, 0]], col=["#35285c"]))
    # Further along: another brick house of the college between trees, only to look at.
    far = [B(9, 5.4, 3, 0, 0, -1.5, BRICK, g="brick", r=0), B(9.1, 0.7, 0.16, 0, 0, 0.02, STONE, r=0), B(9.2, 0.24, 0.5, 0, 5.3, 0.08, STONE, r=0), B(9.2, 1.7, 0.12, 0, 5.45, -0.5, SLATE, r=0, e=[-32, 0, 0])]
    for i in range(5):
        far += [q for y in (1.2, 3.4) for q in pane(-3.6 + i * 1.8, y, 0.85, 1.35, LIT if (i + int(y)) % 3 else SKY)[:4]]
    props.append(prop(far, at=(46.8, FRONT - 1.6), block=False, shadow=False)); props.append(prop(use="hedge-long", many=[[41.0, FRONT], [43.0, FRONT], [45.0, FRONT]], block=False))
    props.append(prop(use="tree-round", many=[[41.6, -4.6, 10, 1.25], [43.4, -9, 80, 1.35]], block=False)); props.append(prop(use="tree-tall", many=[[40.7, -7.4, 0, 1.15]], block=False))
    taps.append({"id": "hall", "label": "Dorm room", "icon": "h-dorm", "at": [X, 0, FRONT + 0.4], "box": [1.8, 2.6, 0.4], "stand": [X, -1.1], "act": "go:dorm.door"})
    lamps += [{"at": [X, 2.2, -1.1], "col": "#ffcf8a", "r": 4.2}, {"at": [33.4, 2.6, 1.8], "r": 3.4}]
    place["arrive"]["dorm"] = {"at": [X, -0.8]}
    place["area"][2] = 39.4
