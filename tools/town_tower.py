"""The fashion tower at the left end of Downtown: where she works. Added to the street by town_street.write()."""
from townkit import *

X, W, FRONT = -33.2, 6.9, -2.4
STONE, STONE2, DARK, HOT, GOLD = "#fff1e4", "#f3dcd2", "#3b2350", "#ff5a92", "gold"
TINT = ("#ffdf9a", "#ffe9b8", "#ffc98a", "#ffd3a8")


def sparkle(k, c, g=None):
    """Four-pointed star, the sign of the magazine."""
    return [F("tri", 0.24 * k, 0.56 * k, 0.09 * k, dx * 0.25 * k, dy * 0.25 * k, 0, c, n=1, e=[0, 0, a], g=g) for a, dx, dy in ((0, 0, -1), (90, 1, 0), (180, 0, 1), (-90, -1, 0))] + [S(0.13 * k, 0.13 * k, 0.06 * k, 0, -0.13 * k, 0, c, n=8, g=g)]


def building():
    p = [B(W, 4.0, 3.0, 0, 0, -1.5, STONE), B(W, 0.4, 0.16, 0, 0, 0.04, DARK)]
    # the entrance: a high glass front between dark stone pillars
    p += [B(5.9, 3.05, 0.08, 0, 0.35, 0.04, "#ffe2b0", g="pane"), B(5.9, 0.35, 0.14, 0, 0, 0.06, DARK)]
    p += [B(0.42, 3.55, 0.36, x, 0, 0.16, DARK) for x in (-3.2, -1.35, 1.35, 3.2)] + [B(0.5, 0.1, 0.44, x, y, 0.18, GOLD) for x in (-3.2, -1.35, 1.35, 3.2) for y in (0.42, 3.3)]
    p += [B(0.05, 3.05, 0.06, s * (2.27), 0.35, 0.1, GOLD) for s in (-1, 1)] + [B(1.5, 0.05, 0.06, s * 2.27, y, 0.1, GOLD) for s in (-1, 1) for y in (1.4, 2.5)]
    # things to see behind the glass: a dress form on a stand, a tall vase
    for s, c, c2 in ((-1, "#7fd6c8", "#fff4f8"), (1, "#ff8fb8", "#ffd95e")):
        p += [C(0.2, 0.05, s * 2.27, 0.35, 0.3, GOLD, n=12), part("cone", [0.27, 0.85], [s * 2.27, 0.62, 0.3], c, n=12), C(0.1, 0.36, s * 2.27, 1.25, 0.3, c, top=0.145, n=10), S(0.06, 0.05, 0.06, s * 2.27, 1.6, 0.3, GOLD, n=8), F("bow", 0.32, 0.24, 0.05, s * 2.27, 1.33, 0.46, c2)]
    # canopy with a row of bulbs
    p += [B(3.5, 0.34, 1.5, 0, 3.05, 0.75, HOT, r=0.05), B(3.54, 0.07, 1.54, 0, 3.0, 0.75, GOLD), B(3.54, 0.07, 1.54, 0, 3.38, 0.75, GOLD)] + [S(0.06, 0.06, 0.05, -1.56 + i * 0.26, 3.16, 1.51, "warm", n=7, g="glow") for i in range(13)] + [H(1.9, 0, 3.2, 1.56, "#ff9a5e", b=0.7), H(2.0, 0, 0.03, 0.9, "#ffb866", b=1.1, flat=True)]
    p += [B(2.1, 0.02, 1.9, 0, 0, 0.95, HOT), B(1.9, 0.025, 1.9, 0, 0, 0.95, "#ff7fa8")]
    p += [B(W + 0.16, 0.22, 0.4, 0, 3.78, 0.08, GOLD)]
    # the shaft: glass ribbons between gold fins, stepping in as it rises
    y0 = 4.0
    for w, h, d in ((W, 8.4, 3.0), (5.2, 5.2, 2.6), (3.4, 3.4, 2.2)):
        z = -3.0 + d
        n = int(h / 1.22)
        p += [B(w, h, d, 0, y0, -3.0 + d / 2, STONE)]
        bays = [x for x in (-3, -2, -1, 0, 1, 2, 3) if abs(x) * 1.02 < w / 2 - 0.2]
        big = y0 == 4.0
        for j in range(n):
            for x in bays:
                if big and j < 3 and abs(x) < 2:
                    continue
                p.append(B(0.74, 0.92, 0.05, x * 1.0, y0 + 0.2 + j * 1.22, z + 0.01, TINT[(j * 3 + x * 5) % 4], g="pane"))
        p += [B(0.12, h - 0.1, 0.2, x * 1.0 + 0.5, y0, z + 0.06, GOLD if abs(x * 1.0 + 0.5) > 2.4 or not big else STONE2) for x in bays[:-1] if not (big and abs(x + 0.5) < 1.6)]
        if big:
            p += [B(0.12, h - 3.9, 0.2, x + 0.5, y0 + 3.8, z + 0.06, STONE2) for x in (-1, 0)] + [B(0.12, h - 0.1, 0.2, s * 1.5, y0, z + 0.06, GOLD) for s in (-1, 1)]
        p += [B(w + 0.24, 0.22, d + 0.2, 0, y0 + h, -3.0 + d / 2, GOLD), B(w + 0.1, 0.16, d + 0.1, 0, y0 + h + 0.2, -3.0 + d / 2, "roof")]
        for s in (-1, 1):
            if w > 4:
                p += [S(0.34, 0.4, 0.3, s * (w / 2 - 0.45), y0 + h + 0.3, z - 0.3, "hedge", n=9, g="sway"), S(0.24, 0.26, 0.22, s * (w / 2 - 0.9), y0 + h + 0.3, z - 0.25, "tree", n=8, g="sway")]
        y0 += h + 0.3
    p += [C(0.5, 0.9, 0, y0, -1.9, GOLD, top=0.3, n=12), C(0.05, 2.2, 0, y0 + 0.8, -1.9, GOLD, n=6)] + move(sparkle(2.0, HOT, "neon"), 0, y0 + 3.6, -1.9) + [H(2.4, 0, y0 + 3.6, -1.7, "#ff5a92")]
    # frame of the big magazine cover (the picture itself is added by src/world/tower.ts) with a sparkle on its corner
    p += [B(2.72, 3.56, 0.14, 0, 4.02, 0.06, GOLD, r=0.03), B(2.56, 3.4, 0.1, 0, 4.1, 0.1, DARK)] + move(sparkle(1.35, HOT, "neon"), -1.3, 7.4, 0.3)
    p += [B(0.07, 0.07, 0.5, x, 7.75, 0.35, DARK) for x in (-0.8, 0.8)] + [B(0.5, 0.13, 0.16, x, 7.68, 0.62, DARK, e=[30, 0, 0]) for x in (-0.8, 0.8)] + [H(1.6, 0, 6.2, 0.3, "#8a5a3e")]
    return p


def door():
    """A revolving door that never stops turning."""
    q = [C(0.045, 2.35, 0, 0.03, 0, GOLD, n=8), C(0.86, 0.04, 0, 0.0, 0, "#e8c9b8", n=20)]
    for a in (0, 90):
        q += [part("box", [1.56, 0.07, 0.05], [0, y, 0], GOLD, r=0, e=[0, a, 0]) for y in (0.06, 1.05, 2.26)] + [part("box", [1.56, 2.2, 0.03], [0, 0.1, 0], "#cfeeff", r=0, e=[0, a, 0], g="glass")] + [part("box", [0.05, 2.3, 0.05], [s * 0.76, 0.05, 0] if a == 0 else [0, 0.05, s * 0.76], GOLD, r=0) for s in (-1, 1)]
    return q


def add(place):
    props, taps, lamps = place["props"], place["taps"], place["lamps"]
    # it stands where a plain house used to close the street
    props[:] = [q for q in props if tuple(q.get("at", ())[:1]) != (X,)]
    props.append(prop(building(), at=(X, FRONT), block=[W, 1.1], shadow=False))
    props.append(prop([B(0.16, 2.6, 0.3, s * 0.98, 0, 0.1, DARK) for s in (-1, 1)] + [C(1.02, 0.55, 0, 2.42, 0, HOT, n=20), C(1.05, 0.06, 0, 2.42, 0, GOLD, n=20)] + move(sparkle(0.42, "#fff4f8"), 0, 2.7, 1.04), at=(X, FRONT + 0.1), block=False, shadow=False))
    props.append(prop(door(), at=(X, FRONT + 0.1), anim="spin", id="revolve", block=[2.0, 1.7], shadow=False))
    # shaped trees in gold pots, and a kerb of its own
    topiary = [C(0.24, 0.45, 0, 0, 0, "gold", top=0.3, n=12), C(0.045, 0.6, 0, 0.42, 0, "woodd", n=6), S(0.34, 0.33, 0.34, 0, 0.78, 0, "hedge", n=12, g="sway"), S(0.22, 0.21, 0.22, 0, 1.38, 0, "hedge", n=10, g="sway")] + [S(0.055, 0.05, 0.05, dx, y, dz, "blossom", n=6, g="sway") for dx, y, dz in ((-0.2, 1.0, 0.27), (0.14, 1.2, 0.29), (0.22, 0.92, 0.24), (0, 1.62, 0.2), (-0.1, 1.45, 0.2))]
    props.append(prop(topiary, many=[[X - 1.75, -0.55], [X + 1.75, -0.55]], block=[0.55, 0.55]))
    props.append(prop(use="tree-round", many=[[-35.6, 2.15, 40, 1.05]])); props.append(prop(use="lamp-post", many=[[-31.0, 2.3, 0]], col=["#35285c"])); props.append(prop(use="planter-box", many=[[-33.3, 2.25]], col=["#ffd95e", "#ff8fb8", "#fff4f8"]))
    taps.append({"id": "tower", "label": "Go to work", "icon": "k-tower", "at": [X, 0, FRONT + 0.2], "box": [1.9, 2.6, 0.9], "stand": [X, -0.95], "act": "go:lobby"})
    lamps += [{"at": [X, 2.4, -0.9], "col": "#ffb8a0", "r": 4.2}, {"at": [-31.0, 2.6, 1.8], "r": 3.4}]
    place["arrive"]["tower"] = {"at": [X, -0.6]}
    place["area"][0] = -36.2
