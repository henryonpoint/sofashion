"""Her beach house as it looks from the beach: grey shingles, white trim, a porch, on the right end of the boardwalk. Used by tools/town_beach.py."""
import math
from townkit import *

X, Z = 21.0, -1.5  # middle of the front wall
EDGE = 23.6        # how far she can walk to the right
PATH = (20.0, 22.0)  # the opening in the rail
SH, LINE, WHITE, ROOF = "#cbb8a0", "#b29c83", "#fffaf4", "#8d8aa6"


def rows(w, h, d, x, y, z):
    n = round(h / 0.4)
    return [B(w, h, d, x, y, z, SH)] + [B(w + 0.03, 0.04, d + 0.03, x, y + i * h / n, z, LINE) for i in range(1, n)]


def pane(x, y, z, w, h):
    return [B(w + 0.22, h + 0.22, 0.08, x, y - 0.11, z, WHITE), B(w, h, 0.08, x, y, z + 0.03, "#ffdf9a", g="pane"), B(0.05, h, 0.05, x, y, z + 0.06, WHITE), B(w, 0.05, 0.05, x, y + h / 2, z + 0.06, WHITE),
            B(0.24, h + 0.1, 0.06, x - w / 2 - 0.24, y - 0.05, z, "#7fa6d8"), B(0.24, h + 0.1, 0.06, x + w / 2 + 0.24, y - 0.05, z, "#7fa6d8")]


def gable(x, y, z, w, h, d):
    return [F("tri", w + 0.5, h + 0.32, d, x, y + h / 2 + 0.06, z - 0.1, ROOF, n=1, e=[0, 0, 180]), F("tri", w + 0.1, h + 0.08, d, x, y + h / 2, z, WHITE, n=1, e=[0, 0, 180]), F("tri", w - 0.35, h - 0.2, d, x, y + h / 2 - 0.05, z + 0.05, SH, n=1, e=[0, 0, 180])]


def house():
    p = rows(7.0, 3.0, 4.0, 0, 0.35, -2.0) + [B(7.2, 0.4, 4.2, 0, 0, -2.0, "#d8ccd9"), B(7.3, 0.16, 4.3, 0, 3.35, -2.0, WHITE)]
    # Upstairs under two gables, and the big soft roof.
    p += rows(5.6, 1.5, 3.2, 0, 3.5, -2.3) + [B(7.6, 0.16, 2.7, 0, 4.1, -0.95, ROOF, e=[30, 0, 0]), B(6.4, 0.18, 3.6, 0, 5.0, -2.4, ROOF, r=0.03)]
    for s in (-1, 1):
        p += rows(2.2, 1.7, 1.2, s * 1.75, 3.45, -0.75) + gable(s * 1.75, 5.12, -0.3, 2.4, 1.15, 0.6) + pane(s * 1.75, 3.85, -0.13, 0.95, 1.0) + [S(0.2, 0.2, 0.05, s * 1.75, 5.35, 0.1, WHITE, n=12)]
        p += [B(0.18, 3.0, 0.1, s * 3.45, 0.35, 0.03, WHITE)] + pane(s * 2.3, 1.15, 0.03, 1.15, 1.35)
    p += [B(0.75, 2.6, 0.75, 2.5, 4.9, -3.1, "#e7cfc0"), B(0.92, 0.16, 0.92, 2.5, 7.45, -3.1, WHITE)]
    # The porch.
    p += [B(7.2, 0.3, 1.5, 0, 0, 0.75, "#e6c9a4"), B(7.3, 0.08, 1.56, 0, 0.28, 0.76, "#f2dcbc"), B(7.4, 0.12, 1.75, 0, 2.95, 0.75, ROOF, e=[9, 0, 0]), B(7.3, 0.2, 0.12, 0, 2.62, 1.45, WHITE)]
    for x in (-3.5, -1.1, 1.1, 3.5):
        p += [B(0.17, 2.4, 0.17, x, 0.35, 1.4, WHITE)]
    for s in (-1, 1):
        p += [B(2.3, 0.08, 0.1, s * 2.3, 1.05, 1.4, WHITE)] + [B(0.05, 0.7, 0.05, s * (1.28 + i * 0.255), 0.35, 1.4, WHITE) for i in range(9)]
        p += [q for i in range(4) for q in (S(0.4, 0.36, 0.34, s * (1.55 + i * 0.6), 0, 1.85, ("leaf", "leafl")[i % 2], n=10), S(0.15, 0.13, 0.12, s * (1.45 + i * 0.6), 0.42, 2.0, ("#8fb4f0", "#b7a3ee")[i % 2], n=7), S(0.15, 0.13, 0.12, s * (1.72 + i * 0.6), 0.28, 2.08, ("#ffc2da", "#8fb4f0")[i % 2], n=7))]
    # Door, steps, lamp, a wreath of shells.
    p += [B(1.25, 2.25, 0.08, 0, 0.35, 0.02, WHITE), B(1.0, 2.05, 0.08, 0, 0.35, 0.06, "#ff5a92"), B(0.7, 0.8, 0.05, 0, 1.4, 0.09, "#ffdf9a", g="pane"), S(0.06, 0.06, 0.05, 0.38, 1.25, 0.13, "gold", n=8), O(0.2, 0.05, 0, 1.8, 0.16, "#fff0dc", n=14)]
    p += [B(1.9, 0.2, 0.4, 0, 0, 1.68, "#f2dcbc"), B(1.9, 0.1, 0.36, 0, 0, 2.02, "#e6c9a4"), S(0.1, 0.13, 0.1, 0.85, 2.0, 0.16, "#ffe9a8", n=9, g="glow"), H(1.4, 0.85, 2.1, 0.3, "#ffcf8a")]
    return p


def add(props, taps, lamps, ground, arrive):
    props.append(prop(house(), at=(X, Z), id="house", block=False))
    props.append(prop([B(0.1, 0.1, 0.1, 0, -0.4, 0, "sand")], at=(X, Z - 1.3), block=[7.3, 5.6], shadow=False))
    ground.append({"r": [X - 0.9, Z + 1.8, X + 0.9, 2.6], "c": "#f2dcbc", "c2": "#d9b98c", "pat": "planks"})
    taps.append({"id": "house", "label": "Beach house", "icon": "house", "at": [X, 0, Z + 0.1], "box": [2.2, 3.0, 0.8], "stand": [X, Z + 2.5], "act": "house"})
    lamps.append({"at": [X + 0.8, 2.2, Z + 1.6], "col": "#ffcf8a", "r": 4.2})
    arrive["house"] = {"at": [X, 1.4]}
