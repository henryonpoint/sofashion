"""The rooms of the shops on the Avenue and the surf shop: shoes, jewels, perfume, surfshop. Run it alone: python3 tools/more_avenue.py"""
import math, os
import townkit
from townkit import *

# Pictures that are in other files than town.ts and shops.ts
townkit.BASIC += ("mirror", "hanger", "w-shoes", "w-bag", "w-hat", "w-glasses", "w-jewelry", "w-dress", "w-coat")

GOLD = "gold"
Z = -3.0  # the back wall
AREA = [-4.45, -2.6, 4.45, 2.7]


def wall(parts, x=0, y=0, z=Z, **k): return prop(parts, at=(x, y, z), block=False, shadow=False, **k)
def flat(parts, x, z, y=0): return prop(parts, at=(x, y, z), block=False, shadow=False)


def niche(x, w, h, frame, back, light="#ffe9c4", y=0.0, d=0.34):
    """An arched recess with a frame that stands out from the wall and light at the back."""
    r = w / 2; s = h - r
    out = [B(w, s, 0.02, x, y, 0.02, light, g="glow"), F("half", w, w, 0.02, x, y + s, 0.02, light, n=10, g="glow")]
    out += [B(0.13, s, d, x + k * (r + 0.065), y, d / 2, frame) for k in (-1, 1)]
    out += [part("torus", [r + 0.065, 0.066, 180], [x, y + s, d - 0.07], frame, n=16), part("torus", [r + 0.065, 0.066, 180], [x, y + s, 0.12], frame, n=16)]
    return out


def leave(taps, place, x=3.62, icon="street"):
    taps.append({"id": "out", "label": "Go outside", "icon": icon, "at": [x, 0, Z + 0.1], "box": [1.3, 2.3, 0.4], "stand": [x, -2.35], "act": f"go:{place}"})


def exit_door(x, col, frame, glass="#c4ecff", mat="#ff9ec0", fan=True):
    p = [B(1.5, 2.36, 0.12, x, 0, 0.05, frame), B(1.22, 2.22, 0.1, x, 0, 0.09, col), B(0.86, 1.25, 0.05, x, 0.8, 0.13, glass, g="pane"), B(0.86, 0.42, 0.04, x, 0.2, 0.13, frame), B(0.72, 0.3, 0.05, x, 0.26, 0.135, col), C(0.022, 0.5, x - 0.5, 0.85, 0.2, GOLD, n=6), B(0.05, 0.05, 0.1, x - 0.5, 0.9, 0.16, GOLD), B(0.05, 0.05, 0.1, x - 0.5, 1.28, 0.16, GOLD)]
    if fan:
        p += [F("half", 1.5, 1.5, 0.12, x, 2.34, 0.05, frame, n=10), F("half", 1.2, 1.2, 0.06, x, 2.36, 0.11, glass, n=10, g="pane")] + [B(0.035, 0.58, 0.03, x + math.sin(a) * 0.3, 2.37, 0.14, frame, e=[0, 0, -math.degrees(a)]) for a in (-0.9, 0, 0.9)]
    return [wall(p), flat([B(1.4, 0.02, 0.8, 0, 0, 0, frame), B(1.26, 0.026, 0.66, 0, 0, 0, mat)], x, -2.4)]


# ---------- small shoes and bags, light enough to have many ----------
def pump(x, y, z, c, k=1.0, ry=90):
    return move([S(0.06, 0.035, 0.09, 0, 0.0, 0.1, c, n=8), B(0.075, 0.028, 0.16, 0, 0.055, 0.0, c, e=[32, 0, 0]), B(0.07, 0.07, 0.07, 0, 0.09, -0.075, c, r=0),  C(0.012, 0.1, 0, 0, -0.095, c, top=0.024, n=5), F("bow", 0.07, 0.05, 0.02, 0, 0.075, 0.13, "gold", n=1)], x, y, z, k, ry)
def boot(x, y, z, c, k=1.0, ry=90):
    return move([S(0.06, 0.045, 0.1, 0, 0.0, 0.06, c, n=8), B(0.09, 0.3, 0.1, 0, 0.03, -0.03, c), B(0.1, 0.05, 0.11, 0, 0.3, -0.03, "#fff4ec"), B(0.08, 0.03, 0.08, 0, -0.005, -0.04, "#5b3a2c")], x, y, z, k, ry)
def kick(x, y, z, c, k=1.0, ry=90):
    return move([B(0.1, 0.035, 0.27, 0, 0, 0.03, "#fff9f2"), S(0.05, 0.045, 0.07, 0, 0.02, 0.1, "#fff9f2", n=7), B(0.09, 0.07, 0.14, 0, 0.03, -0.01, c), B(0.09, 0.12, 0.08, 0, 0.03, -0.06, c), B(0.05, 0.02, 0.09, 0, 0.1, 0.035, "#fff9f2", e=[28, 0, 0])], x, y, z, k, ry)
def bag(x, y, z, c, k=1.0, clasp="gold"):
    return move([B(0.3, 0.2, 0.12, 0, 0, 0, c), B(0.3, 0.08, 0.135, 0, 0.12, 0, c), B(0.05, 0.05, 0.02, 0, 0.1, 0.07, clasp), T(0.014, [[-0.1, 0.19, 0], [-0.08, 0.33, 0], [0.08, 0.33, 0], [0.1, 0.19, 0]], clasp, n=2)], x, y, z, k)


# ================================================================ shoes
def shoes():
    props, taps, lamps = [], [], []
    BER, ROSE, CR = "#7f2747", "#e8799b", "#fff3e6"
    leave(taps, "avenue.shoes"); props += exit_door(3.62, "#b23a62", CR, mat="#f2a7bd")
    # a cornice, and three lit niches between gold columns
    props.append(wall([B(9.2, 0.16, 0.3, 0, 3.6, 0.12, CR), B(9.2, 0.07, 0.36, 0, 3.52, 0.12, GOLD), B(9.2, 0.7, 0.05, 0, 0, 0.02, "#6a1d3a"), B(9.2, 0.06, 0.1, 0, 0.7, 0.03, GOLD)]))
    cols = ["#ff5a92", "#7fd6c8", "#ffd95e", "#c58bff", "#5a9bf0", "#ff9d4d", "#fff4f8", "#e8485e", "#8fdcff"]
    for i, x in enumerate((-3.35, -1.5, 0.35)):
        p = [B(1.4, 0.34, 0.5, x, 0, 0.26, CR), B(1.3, 0.22, 0.03, x, 0.06, 0.52, "#f7d3dc")] + niche(x, 1.4, 2.95, CR, "", ("#ffdca8", "#ffd3dc", "#ffe3b8")[i], y=0.34)
        for j, y in enumerate((0.36, 0.98, 1.56, 2.14, 2.7)):
            if j: p += [B(1.4 if j < 4 else 1.18, 0.035, 0.32, x, y - 0.035, 0.18, "#fffaf2"), B(1.4 if j < 4 else 1.18, 0.02, 0.02, x, y - 0.03, 0.345, GOLD)]
            n = 3 if j < 4 else 1
            for q in range(n):
                xx = x + (q - (n - 1) / 2) * 0.44; c = cols[(i * 4 + j * 3 + q * 2) % 9]
                if i == 2: p += bag(xx, y, 0.2, c, 1.05)
                elif (i + j) % 3 == 1 and j: p += kick(xx, y, 0.2, c, 1.15, 62)
                elif (i + j) % 3 == 2: p += boot(xx, y, 0.2, c, 1.15 if j else 1.3, 62)
                else: p += pump(xx, y, 0.2, c, 1.35, 62)
        props.append(wall(p))
        lamps.append({"at": [x, 1.9, -2.0], "col": "#ffcf9a", "r": 2.6, "always": True})
    props.append(wall([q for x in (-4.28, -2.42, -0.58, 1.28) for q in (C(0.1, 3.0, x, 0.36, 0.2, GOLD, n=8), B(0.3, 0.36, 0.34, x, 0, 0.2, CR), B(0.32, 0.12, 0.34, x, 3.36, 0.18, CR))]))
    taps += [{"id": "wall", "label": "Try shoes on", "icon": "w-shoes", "at": [-1.5, 0.9, Z + 0.3], "box": [1.5, 1.7, 0.5], "stand": [-1.5, -1.85], "act": "wall"},
             {"id": "bags", "label": "Look at bags", "icon": "w-bag", "at": [0.35, 0.9, Z + 0.3], "box": [1.5, 1.7, 0.5], "stand": [0.35, -1.85], "act": "bags"}]
    # the ladder slides along a gold rail
    props.append(wall([B(5.7, 0.05, 0.05, -1.5, 3.2, 0.62, GOLD)] + [B(0.05, 0.05, 0.5, x, 3.2, 0.38, GOLD) for x in (-4.28, -2.42, -0.58, 1.28)]))
    lad = [T(0.032, [[s * 0.23, 0.04, 0.62], [s * 0.2, 3.22, 0.0]], "#c98a4b", n=2) for s in (-1, 1)] + [B(0.42, 0.045, 0.09, 0, 0.32 + k * 0.36, 0.55 - k * 0.0715, "#e0a763") for k in range(8)] + [C(0.05, 0.03, s * 0.23, 0.02, 0.62, GOLD, n=8, e=[0, 0, 90]) for s in (-1, 1)]
    props.append(prop(lad, at=(-2.42, 0, Z + 0.62), id="ladder", block=False, shadow=False))
    taps.append({"id": "ladder", "label": "Slide the ladder", "at": [-2.42, 0.2, -2.1], "box": [0.6, 3.0, 0.5], "stand": [-2.42, -1.6], "act": "ladder"})
    # mirror between the niches and the door
    mir = [B(0.9, 0.08, 0.42, 0, 0, 0, GOLD), S(0.46, 1.0, 0.05, 0, 0.12, 0, GOLD, n=20), S(0.4, 0.93, 0.05, 0, 0.19, 0.02, "#d9f1ff", n=20), S(0.1, 0.1, 0.06, 0, 2.08, 0.02, GOLD, n=8), B(0.05, 1.0, 0.02, -0.12, 0.7, 0.075, "#f4fbff", e=[0, 0, -20]), B(0.025, 0.8, 0.02, 0.02, 0.75, 0.075, "#f4fbff", e=[0, 0, -20])]
    props.append(prop(mir, at=(2.1, -2.55), ry=0, block=[0.9, 0.4]))
    taps.append({"id": "mirror", "label": "Turn around", "icon": "mirror", "at": [2.1, 0.2, -2.55], "box": [0.95, 2.0, 0.4], "stand": [2.1, -1.55], "face": 0, "act": "mirror"})
    # the velvet seat where she is served, on a round rug
    props.append(flat([C(1.55, 0.016, 0, 0, 0, GOLD, n=36), C(1.5, 0.02, 0, 0, 0, "#ffd9e2", n=36), C(1.1, 0.024, 0, 0, 0, "#fff0f0", n=32)], 1.0, 0.1))
    seat = [B(1.9, 0.16, 0.72, 0, 0.26, 0, ROSE, r=0.07, f="velvet"), B(1.84, 0.14, 0.66, 0, 0.14, 0, "#c95379", f="velvet"), B(1.9, 0.62, 0.2, 0, 0.3, -0.34, ROSE, r=0.09, f="velvet"), F("half", 1.5, 0.6, 0.18, 0, 0.88, -0.34, ROSE, n=8, f="velvet")] + [S(0.13, 0.13, 0.36, s * 0.95, 0.42, 0, "#c95379", n=10, f="velvet") for s in (-1, 1)] + [C(0.03, 0.15, s * 0.8, 0, z, GOLD, n=6) for s in (-1, 1) for z in (-0.28, 0.28)] + [S(0.022, 0.022, 0.012, x, y, -0.235, GOLD, n=5) for y, xs in ((0.62, (-0.6, -0.2, 0.2, 0.6)), (0.84, (-0.4, 0, 0.4))) for x in xs]
    props.append(prop(seat, at=(1.0, -0.55), block=[2.1, 0.8]))
    taps.append({"id": "try", "label": "Try on shoes", "icon": "s-avbox", "at": [1.0, 0.2, -0.5], "box": [2.0, 1.0, 0.8], "stand": [1.0, 0.2], "face": 0, "act": "try"})
    # a stack of boxes
    bx = [q for i, (y, c, l, r, k) in enumerate(((0, "#ffc4d9", "#ff5a92", 6, 1.1), (0.21, "#bfeee0", "#3fb596", -8, 1.05), (0.42, "#ffe9a8", "#f0a830", 5, 1.0))) for q in (B(0.5 * k, 0.17, 0.34 * k, 0, y, 0, c, e=[0, r, 0]), B(0.53 * k, 0.05, 0.37 * k, 0, y + 0.16, 0, l, e=[0, r, 0]))]
    props += [prop(bx, at=(-4.0, 0.0), ry=20, block=[0.7, 0.6]), prop([B(0.46, 0.17, 0.32, 0, 0, 0, "#dcc9ff"), B(0.42, 0.02, 0.28, 0, 0.16, 0, "#fff")], at=(-4.0, 0.63, 0.0), ry=12, block=False, shadow=False), prop([B(0.49, 0.05, 0.35, 0, 0, 0, "#8b5ae0"), F("bow", 0.24, 0.16, 0.05, 0, 0.12, 0, "#fff4f8", n=2)], at=(-4.0, 0.79, 0.0), ry=12, id="lid", block=False, shadow=False)]
    taps.append({"id": "boxes", "label": "Open the box", "icon": "s-avbox", "at": [-4.0, 0.1, 0], "box": [0.8, 1.0, 0.7], "stand": [-3.3, 0.35], "act": "boxes"})
    # the runway with a row of lights along each side
    rw = [B(1.24, 0.12, 3.3, 0, 0, 0, "#5e1733"), B(1.16, 0.03, 3.24, 0, 0.115, 0, "#fff6f2"), B(0.8, 0.012, 3.2, 0, 0.142, 0, "#ffb9cc")] + [S(0.045, 0.045, 0.045, s * 0.56, 0.12, -1.5 + i * 0.5, "warm", n=6, g="glow") for s in (-1, 1) for i in range(7)] + [H(0.5, s * 0.6, 0.16, 0.6, "#ffcf8a", flat=True, n=8) for s in (-1, 1)]
    props.append(flat(rw, -2.2, 0.55))
    taps.append({"id": "strut", "label": "Walk the runway", "icon": "s-avwalk", "at": [-2.2, 0.1, 0.4], "box": [1.2, 0.3, 3.0], "stand": [-2.2, -0.7], "act": "strut"})
    # the decorating bench
    CB = [B(1.5, 0.06, 0.7, 0, 0.72, 0, CR), B(1.4, 0.16, 0.6, 0, 0.57, 0, "#f3a9bd"), B(0.05, 0.05, 0.03, 0, 0.63, 0.31, GOLD)] + [C(0.03, 0.58, s * 0.66, 0, z, GOLD, n=6) for s in (-1, 1) for z in (-0.26, 0.26)]
    CB += [q for i, c in enumerate(("#ff5a92", "#7fd6c8", "#ffd95e")) for q in (C(0.065, 0.09, -0.6 + i * 0.15, 0.79, -0.18, c, n=10), C(0.075, 0.015, -0.6 + i * 0.15, 0.78, -0.18, "#fff", n=10), C(0.075, 0.015, -0.6 + i * 0.15, 0.88, -0.18, "#fff", n=10))]
    CB += [q for i, c in enumerate(("#c58bff", "#ff9d4d", "#5a9bf0")) for q in (C(0.05, 0.11, 0.35 + i * 0.13, 0.78, -0.2, "#e9f8ff", n=8), C(0.042, 0.075, 0.35 + i * 0.13, 0.785, -0.2, c, n=8), C(0.052, 0.025, 0.35 + i * 0.13, 0.89, -0.2, GOLD, n=8))] + pump(-0.05, 0.78, 0.05, "#fffaf2", 1.7, 70) + [C(0.012, 0.22, 0.4, 0.8, 0.14, "#c98a4b", n=5, e=[0, 0, 70]), S(0.03, 0.02, 0.02, 0.22, 0.79, 0.14, "#ff5a92", n=6)]
    props.append(prop(CB, at=(3.45, 1.15), block=[1.5, 0.7]))
    taps.append({"id": "bench", "label": "Design shoes", "icon": "scissors", "at": [3.45, 0.4, 1.15], "box": [1.5, 0.8, 0.7], "stand": [3.45, 0.45], "face": 0, "act": "bench"})
    # chandelier, two stools, candy
    ch = [C(0.012, 0.7, 0, 0.5, 0, GOLD, n=4), O(0.55, 0.02, 0, 0.3, 0, GOLD, n=20, e=[90, 0, 0]), O(0.32, 0.018, 0, 0.52, 0, GOLD, n=16, e=[90, 0, 0])] + [q for i in range(8) for a in [math.pi * i / 4] for q in (S(0.05, 0.07, 0.05, math.cos(a) * 0.55, 0.32, math.sin(a) * 0.55, "warm", n=6, g="glow"), S(0.03, 0.06, 0.03, math.cos(a) * 0.55, 0.13, math.sin(a) * 0.55, "#ffd6e6", n=5))] + [S(0.1, 0.13, 0.1, 0, 0.02, 0, "#ffd6e6", n=8), H(1.1, 0, 0.3, 0.2)]
    props.append(prop(ch, at=(-0.4, 2.75, -0.2), id="lamp", anim="sway", block=False, shadow=False))
    taps.append({"id": "lamp", "label": "Chandelier", "at": [-0.4, 2.7, -0.2], "box": [1.2, 0.8, 1.2], "stand": [-0.4, 0.4], "act": "lamp"})
    props.append(prop([C(0.24, 0.3, 0, 0.12, 0, "#c95379", n=16, f="velvet"), S(0.25, 0.07, 0.25, 0, 0.37, 0, ROSE, n=14, f="velvet"), C(0.26, 0.04, 0, 0.1, 0, GOLD, n=16)], many=[[-0.95, 1.35], [-3.5, 1.5]], block=[0.5, 0.5]))
    props.append(prop([C(0.03, 0.62, 0, 0, 0, GOLD, n=6), C(0.18, 0.03, 0, 0, 0, GOLD, n=12), C(0.24, 0.03, 0, 0.62, 0, CR, n=16), S(0.13, 0.05, 0.13, 0, 0.65, 0, "#d9f1ff", n=10)] + [S(0.035, 0.03, 0.035, math.cos(i * 1.3) * 0.06, 0.71, math.sin(i * 1.3) * 0.06, c, n=6) for i, c in enumerate(("#ff5a92", "#ffd95e", "#7fd6c8", "#c58bff", "#ff9d4d"))], at=(2.35, -0.6), block=[0.4, 0.4]))
    taps.append({"id": "candy", "label": "Take a candy", "icon": "s-avcandy", "at": [2.35, 0.4, -0.6], "box": [0.5, 0.6, 0.5], "stand": [2.35, -0.05], "act": "candy"})
    lamps += [{"at": [1.0, 2.2, 0.8], "col": "#ffd9b8", "r": 3.4, "always": True}, {"at": [-2.2, 1.6, 1.4], "col": "#ffc0d4", "r": 3.0, "always": True}]
    return {"id": "shoes", "name": "Shoe salon", "icon": "shoe", "kind": "room", "area": AREA, "room": {"w": 9.2, "d": 6.0, "h": 3.8, "wall": "#8e2f52", "wall2": "#9c3a5e", "wallPat": "damask", "floor": "#fff4ea", "floor2": "#f6cdd6", "floorPat": "diamond", "trim": CR}, "view": {"tall": 4.7, "wide": 3.7, "y": 1.35}, "arrive": {"start": {"at": [3.0, -1.5]}}, "props": props, "taps": taps, "lamps": lamps}


# ================================================================ jewels
def gem(x, y, z, c, k=1.0, light="#ffffff"):
    """A big cut stone, seen from the front."""
    return move([C(0.3, 0.26, 0, 0.36, 0, c, top=0.19, n=8), C(0.02, 0.36, 0, 0, 0, c, top=0.3, n=8), C(0.17, 0.02, 0, 0.62, 0, light, n=8), F("tri", 0.2, 0.26, 0.01, 0, 0.2, 0.17, light, n=1)], x, y, z, k)
def hat(x, y, z, c, band, k=1.0, brim=0.24): return move([C(brim, 0.02, 0, 0, 0, c, n=14), C(0.128, 0.15, 0, 0, 0, c, top=0.108, n=10), C(0.133, 0.045, 0, 0.02, 0, band, n=10)], x, y, z, k)


def jewels():
    props, taps, lamps = [], [], []
    NAVY, DEEP, CR, SKY = "#2c3f7c", "#22315f", "#fff4e2", "#bcd8ff"
    leave(taps, "avenue.jewels"); props += exit_door(3.62, "#3e57a6", GOLD, mat="#9db7f2")
    props.append(wall([B(9.2, 0.7, 0.05, 0, 0, 0.02, DEEP), B(9.2, 0.05, 0.1, 0, 0.7, 0.03, GOLD), B(9.2, 0.18, 0.3, 0, 3.6, 0.12, CR), B(9.2, 0.06, 0.34, 0, 3.53, 0.12, GOLD)] + [F("half", 0.42, 0.34, 0.06, -4.4 + i * 0.44, 3.54, 0.18, SKY, n=6, e=[180, 0, 0]) for i in range(21)]))
    # the vault: a round door of gold and steel, and what shines behind it
    vx, vy = -3.3, 1.45
    hole = [C(1.06, 0.2, 0, -0.1, 0.02, GOLD, n=32, e=[90, 0, 0]), C(0.92, 0.22, 0, -0.1, 0.03, "#151d3f", n=28, e=[90, 0, 0]), C(0.86, 0.02, 0, 0, 0.15, "#ffe2a0", n=24, e=[90, 0, 0], g="glow")]
    pile = [S(0.6, 0.22, 0.1, 0, -0.72, 0.17, GOLD, n=12)] + [q for i, (x, y, c, k) in enumerate(((-0.34, -0.5, "#f0285f", 0.42), (0.02, -0.42, "#6fd3f5", 0.56), (0.36, -0.52, "#17b877", 0.42), (-0.16, -0.2, "#a259f0", 0.4), (0.26, -0.12, "#ffb52e", 0.36))) for q in gem(x, y, 0.22, c, k)] + [S(0.045, 0.045, 0.04, math.cos(i * 2.4) * 0.5, -0.62 + (i % 3) * 0.06, 0.26, "#fff6ea", n=6) for i in range(9)]
    props.append(wall(hole + pile, vx, vy))
    dr = [C(0.9, 0.16, 0.92, -0.08, 0.08, "#c9d3ea", n=28, e=[90, 0, 0]), C(0.74, 0.03, 0.92, 0, 0.16, "#aebbdc", n=24, e=[90, 0, 0]), C(0.6, 0.03, 0.92, 0, 0.18, "#dfe6f5", n=24, e=[90, 0, 0])] + [C(0.05, 0.03, 0.92 + math.cos(a) * 0.82, math.sin(a) * 0.82, 0.16, GOLD, n=8, e=[90, 0, 0]) for a in [math.pi * i / 5 for i in range(10)]]
    props.append(prop(dr, at=(vx - 0.92, vy, Z + 0.17), id="vault", block=False, shadow=False))
    whl = [O(0.3, 0.035, 0, 0, 0, GOLD, n=20), S(0.09, 0.09, 0.06, 0, -0.045, 0.02, GOLD, n=10)] + [T(0.022, [[math.cos(a) * 0.36, math.sin(a) * 0.36, 0], [-math.cos(a) * 0.36, -math.sin(a) * 0.36, 0]], GOLD, n=2) for a in (0, math.pi / 3, 2 * math.pi / 3)]
    props.append(prop(whl, at=(vx, vy, Z + 0.42), id="wheel", block=False, shadow=False))
    taps.append({"id": "vault", "label": "Open the vault", "icon": "s-avvault", "at": [vx, 0.6, Z + 0.3], "box": [1.9, 1.8, 0.5], "stand": [vx + 0.3, -1.75], "act": "vault"})
    # her own case: an arched niche with three velvet stands under a gold star
    p = [B(1.36, 0.8, 0.52, -1.1, 0, 0.28, CR), B(1.2, 0.6, 0.03, -1.1, 0.1, 0.55, SKY), B(1.44, 0.05, 0.6, -1.1, 0.8, 0.3, GOLD)] + niche(-1.1, 1.36, 2.1, GOLD, "", "#dcebff", y=0.85) + [B(1.3, 0.03, 0.34, -1.1, 1.62, 0.2, "#eef6ff"), B(1.3, 0.025, 0.02, -1.1, 1.62, 0.375, GOLD), F("star", 0.34, 0.34, 0.06, -1.1, 3.16, 0.3, GOLD, n=1)]
    p += [q for x, y in ((-1.44, 0.85), (-0.76, 0.85), (-1.1, 1.65)) for q in (C(0.23, 0.05, x, y, 0.3, NAVY, n=16), C(0.24, 0.012, x, y + 0.05, 0.3, GOLD, n=16))]
    props.append(wall(p)); lamps.append({"at": [-1.1, 1.9, -2.0], "col": "#cfe2ff", "r": 2.6, "always": True})
    taps.append({"id": "mine", "label": "My jewels", "icon": "s-avcase", "at": [-1.1, 0.8, Z + 0.3], "box": [1.4, 1.5, 0.6], "stand": [-1.95, -1.7], "act": "mine"})
    # hats on gold stands in a wide niche
    p = [B(2.0, 0.42, 0.5, 1.15, 0, 0.26, CR), B(1.86, 0.28, 0.03, 1.15, 0.07, 0.52, SKY)] + niche(1.15, 1.9, 2.85, GOLD, "", "#ffe6c2", y=0.42)
    hs = (("#ff8fb8", "#fff4f8", 0.27), ("#fff0cf", "#ff5a92", 0.3), ("#7fd6c8", "#ffd95e", 0.2), ("#c58bff", "#fff4f8", 0.24), ("#35285c", "#ffc94d", 0.22), ("#ffd95e", "#5a9bf0", 0.28), ("#e8485e", "#35285c", 0.2), ("#fff8f0", "#8fd3ff", 0.26))
    for i, (x, y) in enumerate(((0.55, 0.44), (1.15, 0.44), (1.75, 0.44), (0.55, 1.14), (1.15, 1.14), (1.75, 1.14), (0.8, 1.84), (1.5, 1.84))):
        p += [C(0.014, 0.3 if i != 7 else 0.36, x, y, 0.26, GOLD, n=5), C(0.09, 0.02, x, y, 0.26, GOLD, n=10)] + hat(x, y + 0.3, 0.26, *hs[i][:2], 1.0, hs[i][2])
    p += [B(1.86, 0.035, 0.34, 1.15, y - 0.035, 0.2, "#fffaf2") for y in (1.14, 1.84)] + [B(1.86, 0.02, 0.02, 1.15, y - 0.03, 0.375, GOLD) for y in (1.14, 1.84)]
    props.append(wall(p)); lamps.append({"at": [1.15, 1.9, -2.0], "col": "#ffd9a0", "r": 2.6, "always": True})
    taps.append({"id": "hats", "label": "Try hats on", "icon": "w-hat", "at": [1.15, 0.5, Z + 0.3], "box": [1.9, 1.9, 0.5], "stand": [1.15, -1.85], "act": "hats"})
    # sunglasses on a turning tower
    sh = lambda y, a, c: move([q for s_ in (-0.055, 0.055) for q in (C(0.055, 0.012, s_, 0, 0.165, c, n=8, e=[90, 0, 0]), C(0.04, 0.012, s_, 0, 0.17, "#3b2350", n=8, e=[90, 0, 0]))], 0, y, 0, 1.15, a)
    tw = [C(0.2, 0.04, 0, 0, 0, GOLD, n=14), C(0.03, 1.5, 0, 0, 0, GOLD, n=6), B(0.2, 0.95, 0.2, 0, 0.5, 0, CR), F("star", 0.24, 0.24, 0.05, 0, 1.62, 0, GOLD, n=1)] + [q for j, y in enumerate((0.66, 0.92, 1.18)) for i, a in enumerate((0, 90, 180, 270)) for q in sh(y, a, ("#ff5a92", "#ffd95e", "#7fd6c8", "#c58bff", "#5a9bf0")[(j * 2 + i) % 5])]
    props.append(prop(tw, at=(2.5, -2.1), id="tower", block=[0.5, 0.5]))
    taps.append({"id": "shades", "label": "Try sunglasses", "icon": "w-glasses", "at": [2.5, 0.3, -2.1], "box": [0.6, 1.4, 0.6], "stand": [2.45, -1.45], "act": "shades"})
    # the jeweler's bench: she stands behind it, the piece turns in front of her
    props.append(flat([C(1.7, 0.014, 0, 0, 0, GOLD, n=36), C(1.64, 0.018, 0, 0, 0, "#9db7f2", n=36), C(1.25, 0.022, 0, 0, 0, "#dbe7ff", n=32), F("star", 1.5, 1.5, 0.01, 0, 0.028, 0, "#9db7f2", n=1, e=[-90, 0, 0])], 0.5, 0.55))
    bn = [B(2.0, 0.07, 0.8, 0, 0.8, 0, "#fffaf2", r=0.02), B(2.04, 0.03, 0.84, 0, 0.785, 0, GOLD), B(1.9, 0.62, 0.66, 0, 0.17, 0, NAVY), B(1.96, 0.17, 0.72, 0, 0, 0, DEEP)] + [q for x in (-0.62, 0, 0.62) for q in (B(0.54, 0.46, 0.02, x, 0.25, 0.335, "#3e57a6"), F("flower", 0.22, 0.22, 0.03, x, 0.48, 0.355, GOLD, n=2))]
    # what lies on it: a lamp with a loupe, trays of stones, little pliers
    bn += [C(0.08, 0.02, -0.82, 0.87, -0.2, GOLD, n=10), T(0.016, [[-0.82, 0.88, -0.2], [-0.84, 1.25, -0.2], [-0.62, 1.42, -0.12]], GOLD, n=3), O(0.09, 0.016, -0.54, 1.4, -0.06, GOLD, n=16, e=[60, 0, 0]), C(0.085, 0.01, -0.54, 1.395, -0.06, "#d9f1ff", n=14, e=[-30, 0, 0], g="glass"), B(0.5, 0.03, 0.26, 0.68, 0.87, -0.16, "#e2b06e")] + [S(0.032, 0.026, 0.032, 0.5 + (i % 5) * 0.09, 0.895, -0.22 + (i // 5) * 0.1, ("#f0285f", "#6fd3f5", "#17b877", "#ffb52e", "#a259f0", "#ff8fc0", "#2f6df0")[i % 7], n=6) for i in range(10)] + [T(0.012, [[-0.86, 0.89, 0.16], [-0.68, 0.89, 0.2], [-0.56, 0.89, 0.12]], "#c9d3ea", n=2), T(0.012, [[-0.86, 0.89, 0.24], [-0.68, 0.89, 0.18], [-0.56, 0.89, 0.24]], "#c9d3ea", n=2)]
    props.append(prop(bn, at=(0.5, 0.35), block=[2.1, 0.86]))
    taps.append({"id": "make", "label": "Make a jewel", "icon": "s-avring", "at": [0.5, 0.2, 0.35], "box": [2.0, 1.1, 0.8], "stand": [0.5, -0.4], "face": 0, "act": "make"})
    # glass counter with busts, on the right
    ct = [B(1.5, 0.5, 0.7, 0, 0, 0, NAVY), B(1.54, 0.05, 0.74, 0, 0.5, 0, GOLD), B(1.46, 0.02, 0.66, 0, 0.55, 0, "#dbe7ff"), B(1.5, 0.36, 0.7, 0, 0.56, 0, "#dff3ff", g="glass"), B(1.54, 0.04, 0.74, 0, 0.92, 0, GOLD), B(1.42, 0.045, 0.62, 0, 0.925, 0, "#f2fbff")] + [q for x, c in ((-0.46, "#ff5a92"), (0, "#fff6ea"), (0.46, "#ffd95e")) for q in (C(0.11, 0.17, x, 0.57, 0, "#3e57a6", top=0.05, n=10), C(0.045, 0.08, x, 0.73, 0, "#3e57a6", n=8), O(0.075, 0.012, x, 0.72, 0.05, GOLD, n=12, e=[-62, 0, 0]), S(0.024, 0.03, 0.02, x, 0.63, 0.105, c, n=6))] + [C(0.06, 0.02, 0.5, 0.97, 0.05, GOLD, n=10), D(0.055, 0.05, 0.055, 0.5, 0.99, 0.05, GOLD, n=10), S(0.012, 0.014, 0.012, 0.5, 1.04, 0.05, GOLD, n=5)]
    props.append(prop(ct, at=(3.4, 1.1), block=[1.54, 0.76]))
    taps += [{"id": "counter", "label": "Look at jewelry", "icon": "w-jewelry", "at": [3.2, 0.2, 1.1], "box": [1.0, 0.8, 0.7], "stand": [3.1, 0.45], "face": 0, "act": "counter"}, {"id": "bell", "label": "Ring the bell", "at": [3.9, 0.9, 1.15], "box": [0.3, 0.3, 0.3], "stand": [3.8, 0.45], "face": 0, "act": "bell"}]
    # a velvet armchair, and the gold scales
    ch = [B(0.84, 0.18, 0.7, 0, 0.24, 0, "#4c66b8", r=0.07, f="velvet"), B(0.86, 0.6, 0.18, 0, 0.3, -0.32, "#4c66b8", r=0.08, f="velvet"), F("half", 0.8, 0.5, 0.16, 0, 0.86, -0.32, "#4c66b8", n=8, f="velvet")] + [B(0.16, 0.36, 0.66, s * 0.44, 0.24, 0, "#3e57a6", r=0.06, f="velvet") for s in (-1, 1)] + [C(0.028, 0.25, s * 0.34, 0, z, GOLD, n=6) for s in (-1, 1) for z in (-0.26, 0.26)]
    props.append(prop(ch, at=(-2.3, 0.75), ry=28, block=[1.0, 0.85]))
    props.append(prop([C(0.05, 0.7, 0, 0, 0, GOLD, n=8), C(0.24, 0.04, 0, 0, 0, GOLD, n=14), C(0.36, 0.04, 0, 0.7, 0, CR, n=20), C(0.13, 0.03, 0, 0.74, 0, GOLD, n=12), C(0.018, 0.5, 0, 0.76, 0, GOLD, n=6), S(0.035, 0.035, 0.035, 0, 1.26, 0, GOLD, n=8)], at=(-3.75, 0.2), block=[0.6, 0.6]))
    sc = [T(0.014, [[-0.27, 0, 0], [0, 0.03, 0], [0.27, 0, 0]], GOLD, n=3)] + [q for s in (-1, 1) for q in (T(0.004, [[s * 0.27, 0, 0], [s * 0.27 - 0.09, -0.22, 0]], GOLD, n=2), T(0.004, [[s * 0.27, 0, 0], [s * 0.27 + 0.09, -0.22, 0]], GOLD, n=2), C(0.07, 0.025, s * 0.27, -0.24, 0, GOLD, top=0.1, n=12))] + gem(-0.27, -0.22, 0, "#ff5a92", 0.18) + gem(0.27, -0.22, 0, "#6fd3f5", 0.18)
    props.append(prop(sc, at=(-3.75, 1.2, 0.2), id="scales", block=False, shadow=False))
    taps.append({"id": "scales", "label": "Tip the scales", "icon": "s-avgem", "at": [-3.75, 0.6, 0.2], "box": [0.8, 0.9, 0.6], "stand": [-3.6, 0.85], "act": "scales"})
    # a chandelier of hanging stones
    lp = [C(0.012, 0.6, 0, 0.62, 0, GOLD, n=4), O(0.5, 0.022, 0, 0.55, 0, GOLD, n=20, e=[90, 0, 0]), S(0.22, 0.22, 0.22, 0, 0.35, 0, "#fff6dc", n=12, g="glow"), H(1.2, 0, 0.55, 0.2, "#cfe2ff")] + [q for i in range(10) for a in [math.pi * i / 5] for q in (C(0.004, 0.18, math.cos(a) * 0.5, 0.36, math.sin(a) * 0.5, GOLD, n=3), K(0.05, 0.1, math.cos(a) * 0.5, 0.27, math.sin(a) * 0.5, ("#8fdcff", "#ffc4dd", "#fff6ea")[i % 3], n=5), K(0.05, 0.12, math.cos(a) * 0.5, 0.15, math.sin(a) * 0.5, ("#8fdcff", "#ffc4dd", "#fff6ea")[i % 3], n=5, e=[180, 0, 0]))]
    props.append(prop(lp, at=(0.5, 2.55, 0.0), id="lamp", anim="sway", block=False, shadow=False))
    taps.append({"id": "lamp", "label": "Chandelier", "at": [0.5, 2.6, 0], "box": [1.1, 0.7, 1.1], "stand": [-0.8, 0.3], "act": "lamp"})
    lamps += [{"at": [0.5, 2.2, 0.9], "col": "#ffe2b4", "r": 3.6, "always": True}, {"at": [-3.3, 1.5, -1.8], "col": "#ffd890", "r": 2.8, "always": True}, {"at": [3.4, 1.8, 0.6], "col": "#cfe2ff", "r": 2.6, "always": True}]
    return {"id": "jewels", "name": "Jewels and hats", "icon": "k-gem", "kind": "room", "area": AREA, "room": {"w": 9.2, "d": 6.0, "h": 3.8, "wall": "#34498c", "wall2": "#3d549c", "wallPat": "scales", "floor": "#fdf6ec", "floor2": "#cfdcf5", "floorPat": "hex", "trim": CR}, "view": {"tall": 4.7, "wide": 3.7, "y": 1.35}, "arrive": {"start": {"at": [3.0, -1.2]}}, "props": props, "taps": taps, "lamps": lamps}


# ================================================================ perfume
def flask(x, y, z, c, k=1.0, kind=0, cap="gold"):
    """A small bottle that glows as if light falls through it."""
    if kind == 0: p = [S(0.085, 0.08, 0.06, 0, 0, 0, c, n=8, g="glow"), C(0.022, 0.05, 0, 0.145, 0, cap, n=6), S(0.032, 0.032, 0.032, 0, 0.185, 0, cap, n=6)]
    elif kind == 1: p = [B(0.13, 0.17, 0.08, 0, 0, 0, c, g="glow"), B(0.05, 0.03, 0.05, 0, 0.17, 0, cap), B(0.075, 0.07, 0.06, 0, 0.2, 0, cap)]
    elif kind == 2: p = [C(0.065, 0.24, 0, 0, 0, c, top=0.04, n=8, g="glow"), C(0.045, 0.03, 0, 0.24, 0, cap, n=8), K(0.03, 0.09, 0, 0.27, 0, cap, n=6)]
    else: p = [C(0.085, 0.16, 0, 0, 0, c, top=0.03, n=8, g="glow"), C(0.02, 0.04, 0, 0.16, 0, cap, n=6), F("heart", 0.1, 0.1, 0.03, 0, 0.25, 0, cap, n=2)]
    return move(p, x, y, z, k)


def perfume():
    props, taps, lamps = [], [], []
    WAL, WAL2, CR, LIL, PLUM = "#8a5340", "#6f3f33", "#fff3e2", "#cbb0ef", "#6d4a9c"
    leave(taps, "avenue.perfume"); props += exit_door(3.62, "#9b77cf", CR, glass="#ffe3b0", mat="#e2cffa")
    props.append(wall([B(9.2, 0.74, 0.05, 0, 0, 0.02, WAL), B(9.2, 0.05, 0.1, 0, 0.74, 0.03, GOLD), B(9.2, 0.2, 0.3, 0, 3.58, 0.12, WAL), B(9.2, 0.06, 0.34, 0, 3.52, 0.12, GOLD)] + [B(0.62, 0.46, 0.03, x, 0.14, 0.05, WAL2) for x in (2.05, 2.75, 4.4)]))
    # three tall arches full of bottles, each shelf a step further along the rainbow, light behind them
    hues = ["#ff5f8f", "#ff8a5c", "#ffc23c", "#f7e05a", "#7fd98a", "#4fcfc0", "#58b4f5", "#7d8df5", "#b07cf2", "#ee7fd0"]
    for i, (x, w, h, light) in enumerate(((-3.4, 1.7, 2.85, "#ffe2ae"), (-1.35, 1.95, 3.1, "#fff0c8"), (0.7, 1.7, 2.85, "#ffe2ae"))):
        y0 = 0.42; p = [B(w + 0.26, 0.42, 0.5, x, 0, 0.27, WAL), B(w + 0.32, 0.05, 0.56, x, 0.4, 0.28, GOLD)] + [B((w - 0.1) / 3, 0.28, 0.03, x + (q - 1) * (w - 0.02) / 3, 0.07, 0.52, WAL2) for q in range(3)] + [S(0.022, 0.022, 0.022, x + (q - 1) * (w - 0.02) / 3, 0.2, 0.55, GOLD, n=5) for q in range(3)] + niche(x, w, h, WAL, "", light, y=y0)
        n = 5 if i == 1 else 4
        for j, y in enumerate((0.45, 0.93, 1.41, 1.89, 2.37, 2.83)):
            half = w / 2 - 0.02 if y < y0 + h - w / 2 else math.sqrt(max(0, (w / 2) ** 2 - (y + 0.05 - (y0 + h - w / 2)) ** 2)) - 0.04
            if y > y0 + h - 0.36: break
            if j: p += [B(half * 2, 0.03, 0.3, x, y - 0.03, 0.18, "#a86a50"), B(half * 2, 0.018, 0.02, x, y - 0.026, 0.335, GOLD)]
            m = max(1, min(n, int(half * 2 / 0.36)))
            for q in range(m):
                xx = x + (q - (m - 1) / 2) * (0.39 if m > 1 else 0); p += flask(xx, y, 0.2, hues[(i * 3 + j * 2 + q) % 10], 1.25 + 0.12 * ((q + j) % 3), (q + j * 2 + i) % 4, GOLD if (q + j) % 3 else "#fff4f8")
        p += [H(w * 0.75, x, y0 + h * 0.55, 0.45, "#ffd98a", n=12)]
        props.append(wall(p)); lamps.append({"at": [x, 1.9, -1.9], "col": "#ffd08a", "r": 2.8, "always": True})
    taps.append({"id": "shelf", "label": "Smell the bottles", "icon": "s-avperfume", "at": [-1.35, 0.9, Z + 0.3], "box": [1.95, 1.8, 0.5], "stand": [-1.35, -1.85], "act": "shelf"})
    # her own scents on a gold stand by the door
    et = [q for y, r in ((0.5, 0.36), (1.0, 0.3), (1.5, 0.24)) for q in (C(r, 0.03, 0, y, 0, CR, n=20), C(r + 0.012, 0.018, 0, y + 0.004, 0, GOLD, n=20))] + [T(0.018, [[math.cos(a) * 0.36, 0, math.sin(a) * 0.36], [math.cos(a) * 0.35, 0.5, math.sin(a) * 0.35], [math.cos(a) * 0.29, 1.0, math.sin(a) * 0.29], [math.cos(a) * 0.23, 1.5, math.sin(a) * 0.23]], GOLD, n=2) for a in (math.pi * 0.9, math.pi * 0.1, math.pi * 1.5)] + [C(0.38, 0.05, 0, 0, 0, WAL, n=20)]
    props.append(prop(et, at=(2.25, -2.45), block=[0.7, 0.6]))
    taps.append({"id": "mine", "label": "My perfume", "icon": "s-avscent", "at": [2.25, 0.4, -2.45], "box": [0.8, 1.6, 0.6], "stand": [2.2, -1.75], "act": "mine"})
    # the blending desk: little flasks on steps to the left and right, the bottle in the middle
    props.append(flat([C(1.7, 0.014, 0, 0, 0, GOLD, n=36), C(1.64, 0.018, 0, 0, 0, "#8d68c4", n=36), C(1.3, 0.022, 0, 0, 0, "#dcc8f7", n=32)] + [F("leaf", 0.22, 0.5, 0.01, math.sin(a) * 1.46, 0.026, math.cos(a) * 1.46, "#f3e8ff", n=2, e=[-90, 0, math.degrees(a) + 90]) for a in [math.pi * i / 8 for i in range(16)]], 0.2, 0.55))
    dk = [B(2.1, 0.07, 0.82, 0, 0.8, 0, "#a86a50", r=0.02), B(2.14, 0.03, 0.86, 0, 0.785, 0, GOLD), B(1.98, 0.62, 0.66, 0, 0.17, 0, WAL), B(2.04, 0.17, 0.72, 0, 0, 0, WAL2), C(0.24, 0.02, 0, 0.87, 0.08, GOLD, n=24), C(0.22, 0.024, 0, 0.87, 0.08, CR, n=24)] + [q for x in (-0.66, 0, 0.66) for q in (B(0.58, 0.44, 0.02, x, 0.26, 0.335, "#9c6049"), F("flower", 0.24, 0.24, 0.03, x, 0.48, 0.355, LIL, n=2), S(0.04, 0.04, 0.02, x, 0.44, 0.375, GOLD, n=6))]
    for s in (-1, 1):
        for st in range(3):
            dk.append(B(0.52, 0.09 + st * 0.1, 0.17, s * 0.76, 0.87, 0.18 - st * 0.17, WAL))
            for q in range(3): dk += flask(s * 0.76 + (q - 1) * 0.17, 0.96 + st * 0.1, 0.18 - st * 0.17, hues[(st * 3 + q + (5 if s > 0 else 0)) % 10], 0.72, (q + st) % 3)
    dk += [C(0.012, 0.2, 0.36, 0.87, 0.2, "#e9f8ff", n=5, e=[0, 0, -62]), S(0.03, 0.04, 0.03, 0.35, 0.87, 0.2, "#ff8fb8", n=6)]
    props.append(prop(dk, at=(0.2, 0.35), block=[2.2, 0.88]))
    taps.append({"id": "blend", "label": "Mix a perfume", "icon": "s-avscent", "at": [0.2, 0.2, 0.35], "box": [2.1, 1.2, 0.8], "stand": [0.2, -0.42], "face": 0, "act": "blend"})
    # the copper still
    CU, CU2 = "#e08a5c", "#c46c42"
    stl = [C(0.42, 0.34, 0, 0, 0, WAL2, n=16), C(0.45, 0.03, 0, 0.33, 0, GOLD, n=16), B(0.26, 0.18, 0.03, 0, 0.08, 0.41, "#ffb35c", g="glow"), S(0.4, 0.3, 0.4, 0, 0.35, 0, CU, n=16), C(0.41, 0.05, 0, 0.6, 0, CU2, n=16), C(0.17, 0.2, 0, 0.9, 0, CU, top=0.12, n=12), S(0.2, 0.15, 0.2, 0, 1.05, 0, CU, n=12), T(0.055, [[0, 1.3, 0], [0.12, 1.5, 0], [0.4, 1.45, 0.02], [0.72, 1.02, 0.05]], CU, n=4), C(0.18, 0.62, 0.78, 0.42, 0.05, "#dff3ff", n=12, g="glass"), T(0.026, [[0.78 + math.cos(i * 1.2) * 0.12, 1.0 - i * 0.032, 0.05 + math.sin(i * 1.2) * 0.12] for i in range(17)], CU2, n=2), C(0.2, 0.42, 0.78, 0, 0.05, WAL, n=12), C(0.2, 0.03, 0.78, 0.41, 0.05, GOLD, n=12)]
    props.append(prop(stl, at=(-3.65, 0.15), block=[1.9, 0.9], id="still"))
    taps.append({"id": "still", "label": "Warm the still", "icon": "fire", "at": [-3.45, 0.2, 0.15], "box": [1.3, 1.3, 0.7], "stand": [-2.75, 1.0], "act": "still"})
    # the counter with a giant atomizer and a rose under glass
    ct = [B(1.6, 0.78, 0.7, 0, 0, 0, WAL), B(1.64, 0.06, 0.74, 0, 0.78, 0, CR), B(1.62, 0.025, 0.72, 0, 0.765, 0, GOLD)] + [B(0.46, 0.5, 0.02, x, 0.14, 0.355, "#9c6049") for x in (-0.52, 0, 0.52)] + [C(0.13, 0.02, 0.5, 0.84, 0, WAL2, n=14), C(0.01, 0.2, 0.5, 0.86, 0, "leafd", n=4), S(0.055, 0.05, 0.055, 0.5, 1.03, 0, "#ff4f7f", n=8), F("leaf", 0.05, 0.1, 0.01, 0.54, 0.95, 0.01, "leaf", n=1, e=[0, 0, -50]), D(0.12, 0.34, 0.12, 0.5, 0.86, 0, "#eaf8ff", n=14, g="glass"), S(0.02, 0.02, 0.02, 0.5, 1.2, 0, GOLD, n=5)]
    props.append(prop(ct, at=(3.4, 1.1), block=[1.64, 0.76]))
    props.append(prop([S(0.2, 0.18, 0.15, 0, 0, 0, "#ff9fc4", n=14, g="glow"), C(0.06, 0.05, 0, 0.35, 0, GOLD, n=10), C(0.035, 0.09, 0, 0.4, 0, GOLD, n=8), B(0.13, 0.05, 0.05, -0.06, 0.45, 0, GOLD), T(0.016, [[0.03, 0.46, 0], [0.16, 0.5, 0], [0.26, 0.4, 0.02], [0.29, 0.24, 0.03]], "#7a55b5", n=3)], at=(3.1, 0.84, 1.1), block=False, shadow=False))
    props.append(prop([S(0.085, 0.08, 0.085, 0, -0.08, 0, "#9b77cf", n=12, f="velvet"), S(0.03, 0.035, 0.03, 0, -0.13, 0, GOLD, n=6)], at=(3.4, 1.06, 1.14), id="bulb", block=False, shadow=False))
    taps += [{"id": "puff", "label": "Squeeze the bulb", "icon": "s-cloud", "at": [3.15, 0.8, 1.1], "box": [0.8, 0.6, 0.5], "stand": [3.1, 0.45], "face": 0, "act": "puff"}, {"id": "rose", "label": "The rose", "at": [3.9, 0.8, 1.1], "box": [0.3, 0.45, 0.4], "stand": [3.8, 0.45], "face": 0, "act": "rose"}]
    # buckets of flowers, a cushion with the cat, a stool
    fl = [C(0.2, 0.34, 0, 0, 0, "#c9b2ea", top=0.24, n=12), C(0.245, 0.03, 0, 0.32, 0, GOLD, n=12)] + [q for i in range(9) for a, r in ((i * 2.4, 0.05 + 0.016 * i),) for q in (B(0.012, 0.3, 0.012, math.cos(a) * r, 0.24, math.sin(a) * r, "leafd"), S(0.065, 0.055, 0.065, math.cos(a) * r * 1.3, 0.5 + 0.04 * ((i * 3) % 4), math.sin(a) * r * 1.3, ("#ff8fb8", "#fff4f8", "#c58bff", "#ffd95e", "#ff6f8f")[i % 5], n=6))]
    props.append(prop(fl, many=[[-2.35, 1.75], [-2.75, 1.95, 60, 0.85]], block=[0.45, 0.45]))
    taps.append({"id": "flowers", "label": "Pick a flower", "icon": "s-flower", "at": [-2.5, 0.2, 1.8], "box": [0.9, 0.7, 0.6], "stand": [-1.8, 1.55], "act": "flowers"})
    props.append(prop([S(0.4, 0.09, 0.32, 0, 0, 0, "#f7a9c4", n=16, f="velvet"), O(0.35, 0.03, 0, 0.09, 0, GOLD, n=18, e=[90, 0, 0])], at=(1.95, 1.75), block=[0.8, 0.6]))
    ct2 = [S(0.24, 0.13, 0.18, 0, 0, 0, "#fff4ea", n=12), S(0.1, 0.09, 0.1, 0.19, 0.06, 0.07, "#fff4ea", n=10), K(0.035, 0.06, 0.15, 0.21, 0.07, "#ffcf9e", n=5), K(0.035, 0.06, 0.24, 0.21, 0.07, "#fff4ea", n=5), T(0.035, [[-0.2, 0.05, 0.02], [-0.25, 0.05, 0.14], [-0.08, 0.05, 0.21], [0.08, 0.05, 0.19]], "#ffcf9e", n=3), S(0.1, 0.04, 0.09, -0.06, 0.2, 0, "#ffcf9e", n=8)] + [T(0.006, [[0.15 + k, 0.135, 0.155], [0.17 + k, 0.125, 0.165], [0.19 + k, 0.135, 0.155]], "ink", n=2) for k in (0, 0.055)]
    props.append(prop(ct2, at=(1.95, 0.1, 1.75), id="cat", block=False, shadow=False))
    taps.append({"id": "cat", "label": "Pet the cat", "icon": "cat", "at": [1.95, 0.05, 1.75], "box": [0.8, 0.45, 0.6], "stand": [1.35, 1.6], "act": "cat"})
    props.append(prop([C(0.22, 0.06, 0, 0.4, 0, "#9b77cf", n=16, f="velvet"), C(0.03, 0.4, 0, 0, 0, GOLD, n=6), C(0.18, 0.03, 0, 0, 0, GOLD, n=12)], at=(-1.55, 0.55), block=[0.45, 0.45]))
    lp = [C(0.012, 0.8, 0, 0.42, 0, GOLD, n=4), O(0.46, 0.02, 0, 0.36, 0, GOLD, n=18, e=[90, 0, 0])] + [q for i, c in enumerate(("#ff9ec4", "#ffd95e", "#a5ecd4", "#c9b0ff", "#ffb98a", "#9fdcff")) for a in [math.pi * i / 3] for q in (C(0.006, 0.12, math.cos(a) * 0.46, 0.24, math.sin(a) * 0.46, GOLD, n=3), S(0.075, 0.085, 0.075, math.cos(a) * 0.46, 0.08, math.sin(a) * 0.46, c, n=9, g="glow"))] + [H(1.1, 0, 0.25, 0.2, "#ffd9f0")]
    props.append(prop(lp, at=(0.2, 2.7, 0.0), id="lamp", anim="sway", block=False, shadow=False))
    taps.append({"id": "lamp", "label": "Hanging lamps", "at": [0.2, 2.65, 0], "box": [1.1, 0.6, 1.1], "stand": [-0.9, -0.5], "act": "lamp"})
    lamps += [{"at": [0.2, 2.1, 0.9], "col": "#ffdcae", "r": 3.6, "always": True}, {"at": [3.3, 1.8, 0.4], "col": "#ffc7e2", "r": 2.8, "always": True}, {"at": [-3.4, 0.7, 0.8], "col": "#ffb060", "r": 2.2, "always": True}]
    return {"id": "perfume", "name": "Perfume house", "icon": "s-drop", "kind": "room", "area": AREA, "room": {"w": 9.2, "d": 6.0, "h": 3.8, "wall": "#b79ae0", "wall2": "#c4aaea", "wallPat": "damask", "floor": "#e8bf93", "floor2": "#d3a377", "floorPat": "herringbone", "trim": CR}, "view": {"tall": 4.7, "wide": 3.7, "y": 1.35}, "arrive": {"start": {"at": [3.0, -1.2]}}, "props": props, "taps": taps, "lamps": lamps}


# ================================================================ surf shop
WARM, COLD = ["spring", "summer"], ["autumn", "winter"]


def surfshop():
    props, taps, lamps = [], [], []
    TEAL, COR, SUN, WH, SKY, WD, WD2 = "#1fb5ad", "#ff7a6b", "#ffc94d", "#fffaf0", "#8fdcf0", "#e0ac74", "#c98d57"
    leave(taps, "beach.surfshop", icon="summer"); props += exit_door(3.62, COR, WH, mat="#8fe0d6", fan=False)
    props.append(wall([B(1.3, 0.34, 0.05, 3.62, 2.52, 0.08, WD), F("flower", 0.3, 0.3, 0.03, 3.62, 2.69, 0.12, SUN, n=2)] + [B(9.2, 0.16, 0.05, 0, 0, 0.02, TEAL), B(9.2, 0.14, 0.12, 0, 3.2, 0.05, WD)]))
    # the big window on the sea: the picture in it is made by the place
    fw = [B(0.14, 2.06, 0.16, x, 0.82, 0.08, WH) for x in (-2.52, 0.72)] + [B(3.38, 0.14, 0.18, -0.9, 0.76, 0.09, WH), B(3.38, 0.14, 0.18, -0.9, 2.8, 0.09, WH), B(0.06, 1.95, 0.08, -0.9, 0.85, 0.08, WH), B(3.6, 0.05, 0.34, -0.9, 0.88, 0.17, WD)]
    fw += [q for i in range(8) for c in ((COR, WH)[i % 2],) for q in (B(0.46, 0.04, 0.5, -2.51 + i * 0.46, 2.98, 0.27, c, e=[24, 0, 0]), S(0.23, 0.12, 0.02, -2.51 + i * 0.46, 2.76, 0.5, c, n=6))]
    props.append(wall(fw))
    bench = [B(2.9, 0.38, 0.55, 0, 0, 0, WD), B(3.0, 0.05, 0.6, 0, 0.38, 0, WD2), B(2.86, 0.1, 0.54, 0, 0.42, 0, "#5fcfc4", r=0.04)] + [B(0.86, 0.26, 0.02, x, 0.06, 0.28, WH) for x in (-0.95, 0, 0.95)] + [F(s, 0.2, 0.2, 0.02, x, 0.19, 0.3, c, n=2) for x, s, c in ((-0.95, "star", COR), (0, "heart", TEAL), (0.95, "star", SUN))]
    bench += [B(0.4, 0.36, 0.13, x, 0.5, -0.12, c, r=0.05, e=[-14, 0, z]) for x, c, z in ((-1.15, COR, 8), (-0.78, SUN, -6), (1.12, "#ffb3c7", -8))]
    props.append(prop(bench, at=(-0.9, -2.55), block=[2.9, 0.6]))
    props.append(prop([B(0.95, 0.07, 0.62, 0, 0, 0, "#ff9d8a", r=0.03)] + [B(0.95, 0.075, 0.07, 0, 0, -0.2 + i * 0.2, WH) for i in range(3)] + [B(0.95, 0.3, 0.03, 0, -0.26, 0.3, "#ff9d8a")], at=(-0.2, 0.52, -2.52), season=COLD, block=False, shadow=False))
    taps.append({"id": "nook", "label": "Sit down", "icon": "seat", "at": [-0.9, 0.3, -2.5], "box": [2.8, 0.5, 0.6], "stand": [-1.2, -1.85], "act": "nook"})
    # a rack of boards on the left
    rk = [B(2.0, 0.12, 0.5, 0, 0, 0, WD), B(2.0, 0.09, 0.1, 0, 1.35, -0.18, WD), B(0.09, 1.4, 0.09, -0.98, 0, -0.18, WD), B(0.09, 1.4, 0.09, 0.98, 0, -0.18, WD)] + [B(0.05, 0.1, 0.3, x, 1.35, 0, WD2) for x in (-0.98, -0.49, 0, 0.49, 0.98)]
    props.append(prop(rk, at=(-3.5, -2.5), block=[2.0, 0.6]))
    for i, (x, cols, k) in enumerate(((-4.23, ["#ff8fb8", "#fff4f8", "#ffd95e"], 0.98), (-3.745, ["#ffd95e", "#fff4f8", "#ff7a6b"], 1.08), (-3.255, ["#3fc4ba", "#fff4f8", "#ffb3c7"], 1.0), (-2.765, ["#8b8cf0", "#ffd95e", "#fff4f8"], 1.1))):
        props.append(prop(use="surfboard", at=(x, 0.12, -2.44), col=cols, id=f"rack{i}", sc=0.86 * k, block=False, shadow=False))
    taps.append({"id": "rack", "label": "Boards", "icon": "surf", "at": [-3.5, 0.2, -2.4], "box": [2.0, 1.9, 0.5], "stand": [-3.3, -1.7], "act": "rack"})
    # her own boards
    props.append(wall([B(1.75, 0.1, 0.07, 1.75, 2.35, 0.03, WD), B(1.75, 0.07, 0.34, 1.75, 0.3, 0.17, WD), B(1.75, 0.05, 0.03, 1.75, 0.36, 0.33, WD2)] + [B(0.05, 2.0, 0.04, x, 0.35, 0.03, WD) for x in (0.92, 2.58)] + [F("star", 0.16, 0.16, 0.04, x, 2.4, 0.08, c, n=1) for x, c in ((1.2, COR), (1.75, SUN), (2.3, TEAL))]))
    taps.append({"id": "mine", "label": "My boards", "icon": "s-avboard", "at": [1.75, 0.5, -2.7], "box": [1.7, 1.8, 0.5], "stand": [1.75, -1.75], "act": "mine"})
    # neon wave between the window and the rack, a string of bulbs over everything
    props.append(wall([T(0.028, [[-0.5 + i * 0.1, 0.12 * math.sin(i * 1.256), 0] for i in range(11)], "#5ff0e4", n=16, g="neon"), T(0.028, [[-0.5 + i * 0.1, -0.2 + 0.12 * math.sin(i * 1.256), 0] for i in range(11)], "#ff8fb0", n=16, g="neon"), H(1.1, 0, -0.1, 0.05, "#8ffff2")], x=-3.5, y=2.75, z=Z + 0.1, id="neon"))
    taps.append({"id": "neon", "label": "Wave light", "at": [-3.5, 2.4, -2.8], "box": [1.2, 0.6, 0.3], "stand": [-2.6, -1.7], "act": "neon"})
    props.append(prop([T(0.01, sag(-4.4, 3.15, 0, 0, 3.15, 0, 0.35, 6), "#a5744d", n=5), T(0.01, sag(0, 3.15, 0, 4.4, 3.15, 0, 0.35, 6), "#a5744d", n=5)] + [q for i in range(16) for x in (-4.1 + i * 0.547,) for u in (((x + 4.4) % 4.4) / 4.4,) for q in (S(0.055, 0.065, 0.055, x, 3.15 - 0.35 * 4 * u * (1 - u) - 0.13, 0, ("#ffe2a0", "#ff9e8f", "#8ff0e4", "#ffe2a0")[i % 4], n=6, g="glow"),)], at=(0, 0, -0.9), block=False, shadow=False))
    # the stand where a board is shaped
    props.append(flat([C(1.5, 0.014, 0, 0, 0, "#ffd9a8", n=30), C(1.42, 0.018, 0, 0, 0, "#5fcfc4", n=30), C(1.05, 0.022, 0, 0, 0, "#fff3dc", n=26)] + [B(0.05, 0.03, 0.34, math.sin(a) * 1.24, 0, math.cos(a) * 1.24, WH, e=[0, math.degrees(a), 0]) for a in [math.pi * i / 10 for i in range(20)]], -0.4, 0.5))
    props.append(prop([B(0.74, 0.1, 0.56, 0, 0, 0, WD), B(0.66, 0.1, 0.1, 0, 0.1, 0.12, "#5b7fd0", r=0.03), B(0.66, 0.1, 0.1, 0, 0.1, -0.12, "#5b7fd0", r=0.03), B(0.09, 1.2, 0.07, 0, 0.1, -0.24, WD), B(0.36, 0.09, 0.08, 0, 1.24, -0.2, "#5b7fd0", r=0.03)], at=(-0.4, 0.5), block=[0.8, 0.6]))
    taps.append({"id": "shape", "label": "Make a surfboard", "icon": "s-avboard", "at": [-0.4, 0.2, 0.5], "box": [0.9, 2.0, 0.6], "stand": [-1.35, 0.62], "act": "shape"})
    ct = [B(0.5, 0.5, 0.42, 0, 0, 0, COR, r=0.03), B(0.56, 0.04, 0.48, 0, 0.5, 0, WD)] + [q for i, c in enumerate((TEAL, SUN, "#ff6f91", "#8b6cf0")) for x, z in (((-0.15, -0.1), (0.13, -0.12), (-0.12, 0.11), (0.15, 0.1))[i],) for q in (C(0.052, 0.17, x, 0.54, z, WH, n=8), C(0.054, 0.09, x, 0.57, z, c, n=8), C(0.03, 0.045, x, 0.71, z, c, n=6))]
    props.append(prop(ct, at=(0.55, 0.15), block=[0.5, 0.45], id="cans"))
    taps.append({"id": "cans", "label": "Paint cans", "at": [0.55, 0.45, 0.15], "box": [0.55, 0.5, 0.5], "stand": [0.6, 0.85], "act": "cans"})
    # clothes: swimwear when it is warm, wetsuits and soft sweaters when it is cold
    rl = [C(0.025, 1.62, x, 0, 0, WD, n=6) for x in (-0.8, 0.8)] + [B(1.76, 0.05, 0.05, 0, 1.58, 0, WD)] + [B(0.07, 0.05, 0.6, x, 0, 0, WD2) for x in (-0.8, 0.8)]
    warm, cold = [], []
    for i, (c, c2) in enumerate(((COR, SUN), (TEAL, WH), ("#ffb3c7", COR), (SUN, WH), ("#8b8cf0", "#ffd95e"))):
        x = -0.6 + i * 0.3
        warm += [B(0.2, 0.02, 0.02, x, 1.53, 0, WD2), B(0.03, 0.2, 0.02, x - 0.07, 1.33, 0.02, c), B(0.03, 0.2, 0.02, x + 0.07, 1.33, 0.02, c), S(0.13, 0.16, 0.05, x, 1.05, 0, c, n=8), S(0.12, 0.12, 0.05, x, 0.88, 0, c, n=8), F(("heart", "star", "flower")[i % 3], 0.11, 0.11, 0.02, x, 1.22, 0.05, c2, n=1), S(0.13, 0.03, 0.055, x, 1.02, 0, c2, n=8)]
    for i, (c, c2) in enumerate((("#3a4a7a", COR), ("#35456f", TEAL), ("#fff0e0", "#ff9d8a"), ("#4a4f86", SUN), ("#ffcfd8", TEAL))):
        x = -0.6 + i * 0.3; suit = i in (0, 1, 3)
        cold += [B(0.2, 0.02, 0.02, x, 1.53, 0, WD2), B(0.22, 0.46, 0.09, x, 1.04, 0, c, r=0.03), B(0.07, 0.42, 0.07, x - 0.14, 1.04, 0, c2 if suit else c, r=0.03, e=[0, 0, -10]), B(0.07, 0.42, 0.07, x + 0.14, 1.04, 0, c2 if suit else c, r=0.03, e=[0, 0, 10])]
        cold += [B(0.095, 0.62, 0.08, x + s * 0.056, 0.45, 0, c, r=0.03) for s in (-1, 1)] + [B(0.225, 0.07, 0.095, x, 1.24, 0, c2)] if suit else [B(0.23, 0.05, 0.1, x, 1.2 - q * 0.12, 0, c2) for q in range(2)]
    props += [prop(rl, at=(-3.35, 0.2), ry=22, block=[1.7, 0.5]), prop(warm, at=(-3.35, 0.2), ry=22, block=False, season=WARM), prop(cold, at=(-3.35, 0.2), ry=22, block=False, season=COLD)]
    taps += [{"id": "clothes", "label": "Swimwear", "icon": "w-dress", "at": [-3.35, 0.4, 0.2], "ry": 22, "box": [1.7, 1.3, 0.4], "stand": [-2.95, 0.95], "act": "swim", "season": WARM}, {"id": "clothes", "label": "Warm clothes", "icon": "w-coat", "at": [-3.35, 0.4, 0.2], "ry": 22, "box": [1.7, 1.3, 0.4], "stand": [-2.95, 0.95], "act": "warm", "season": COLD}]
    # hats and shades on a little palm
    pm = [C(0.26, 0.06, 0, 0, 0, WD, n=12), C(0.05, 1.5, 0, 0, 0, WD2, n=6)] + [F("leaf", 0.2, 0.62, 0.02, math.sin(a) * 0.27, 1.52, math.cos(a) * 0.27, "#3fbf8f" if i % 2 else "#5fd49f", n=2, e=[68, math.degrees(a), 0]) for i, a in enumerate([math.pi * k / 3 for k in range(6)])]
    for i, c in enumerate(("#fff0c8", COR, TEAL)):
        a = (0.2, 2.3, 4.3)[i]; pm += move([C(0.17, 0.018, 0, 0, 0, c, n=12), C(0.09, 0.1, 0, 0, 0, c, top=0.07, n=9), C(0.093, 0.03, 0, 0.01, 0, WH if i else COR, n=9)], math.sin(a) * 0.16, 1.18 - i * 0.12, math.cos(a) * 0.16)
    for i, c in enumerate(("#ff6f91", SUN, "#5b7fd0")):
        pm += [q for s in (-1, 1) for q in (C(0.045, 0.014, s * 0.05, 0.72 - i * 0.17, 0.12, c, n=8, e=[90, 0, 0]), C(0.032, 0.014, s * 0.05, 0.72 - i * 0.17, 0.127, "#3b2350", n=8, e=[90, 0, 0]))] + [B(0.2, 0.02, 0.03, 0, 0.77 - i * 0.17, 0.1, WD2)]
    props.append(prop(pm, at=(-2.15, -1.05), block=[0.45, 0.45]))
    taps += [{"id": "hats", "label": "Hats", "icon": "w-hat", "at": [-2.15, 0.95, -1.05], "box": [0.6, 0.6, 0.5], "stand": [-1.55, -0.8], "act": "hats"}, {"id": "shades", "label": "Sunglasses", "icon": "w-glasses", "at": [-2.15, 0.3, -1.05], "box": [0.6, 0.6, 0.5], "stand": [-1.55, -0.8], "act": "shades"}]
    # the counter: a till-free bar made of driftwood, drinks and a bowl with a hermit crab
    br = [B(1.7, 0.8, 0.62, 0, 0, 0, TEAL), B(1.8, 0.07, 0.74, 0, 0.8, 0, WD, r=0.03)] + [B(0.2, 0.7, 0.03, -0.75 + i * 0.25, 0.06, 0.32, ("#fff3dc", "#8fe0d6")[i % 2]) for i in range(7)] + [T(0.02, [[-0.85 + i * 0.17, 0.66 + 0.05 * (i % 2), 0.35] for i in range(11)], COR, n=10)]
    br += [C(0.14, 0.05, 0.55, 0.87, 0.04, "#ffe9c4", top=0.17, n=12), C(0.155, 0.02, 0.55, 0.905, 0.04, "#fff3d8", n=12)]
    props.append(prop(br, at=(3.4, 1.15), block=[1.75, 0.75]))
    pot = [C(0.13, 0.22, 0, 0, 0, COR, top=0.11, n=12), C(0.12, 0.02, 0, 0.22, 0, WH, n=12), S(0.025, 0.025, 0.025, 0, 0.24, 0, SUN, n=5), T(0.02, [[0.12, 0.05, 0], [0.22, 0.12, 0], [0.24, 0.2, 0]], COR, n=3)] + [q for x in (0.36, 0.52) for q in (C(0.045, 0.09, x, 0, 0.04, TEAL if x < 0.4 else SUN, n=9), S(0.035, 0.02, 0.035, x, 0.08, 0.04, "#fffdf8", n=6))]
    jug = [C(0.11, 0.3, 0, 0, 0, "#d8f3ff", top=0.13, n=12, g="glass"), C(0.1, 0.2, 0, 0.01, 0, "#ffb14d", top=0.115, n=12), C(0.05, 0.012, 0.05, 0.21, 0.02, "#ffe08a", n=8)] + [q for x in (0.36, 0.54) for q in (S(0.075, 0.07, 0.075, x, 0, 0.04, "#9a6a48", n=8), C(0.06, 0.01, x, 0.115, 0.04, "#fffaf0", n=9), C(0.008, 0.15, x + 0.02, 0.1, 0.04, "#ff6f91", n=4, e=[0, 0, -18]), F("flower", 0.07, 0.07, 0.015, x - 0.04, 0.16, 0.08, "#ff8fb8", n=1))]
    props += [prop(pot, at=(2.8, 0.87, 1.15), id="pot", season=COLD, block=False, shadow=False), prop(jug, at=(2.8, 0.87, 1.15), season=WARM, block=False, shadow=False)]
    taps += [{"id": "drink", "label": "Hot cocoa", "icon": "cocoa", "at": [2.95, 0.8, 1.15], "box": [0.8, 0.5, 0.5], "stand": [2.25, 1.0], "act": "cocoa", "season": COLD}, {"id": "drink", "label": "Coconut drink", "icon": "s-avcoco", "at": [2.95, 0.8, 1.15], "box": [0.8, 0.5, 0.5], "stand": [2.25, 1.0], "act": "coco", "season": WARM}]
    props.append(prop([S(0.07, 0.065, 0.06, 0, 0, 0, "#ff9d8a", n=9), O(0.035, 0.012, 0, 0.07, 0.05, WH, n=9), S(0.045, 0.03, 0.04, 0.06, -0.01, 0.03, "#ffcf9e", n=7)] + [q for z in (-0.012, 0.03) for q in (C(0.004, 0.045, 0.09, 0.02, 0.03 + z, "#ffcf9e", n=3), S(0.01, 0.01, 0.01, 0.09, 0.06, 0.03 + z, "ink", n=5))], at=(3.93, 0.92, 1.2), id="crab", block=False, shadow=False))
    taps.append({"id": "crab", "label": "Little crab", "at": [3.95, 0.85, 1.2], "box": [0.4, 0.35, 0.4], "stand": [3.7, 0.55], "face": 0, "act": "crab"})
    # balance board
    props.append(prop([C(0.085, 0.36, 0, 0, 0, COR, n=12, e=[90, 0, 0])], at=(1.6, 0.085, 1.45), block=False, id="roll"))
    props.append(prop([S(0.55, 0.022, 0.17, 0, -0.02, 0, SUN, n=14), S(0.4, 0.024, 0.09, 0, -0.018, 0, WH, n=10)], at=(1.6, 0.2, 1.7), block=[0.9, 0.3], id="plank"))
    taps.append({"id": "balance", "label": "Balance", "icon": "s-avbal", "at": [1.6, 0, 1.7], "box": [1.1, 0.5, 0.5], "stand": [1.6, 1.2], "act": "balance"})
    # wind chime of shells by the window; a stove in the cold, a tub of ice in the warm
    ch = [C(0.004, 0.35, 0, 0.12, 0, WD2, n=3), C(0.13, 0.025, 0, 0.1, 0, WD, n=10)] + [q for i, c in enumerate(("#ffb3c7", WH, "#8fe0d6", SUN, "#cdb1ff")) for a in [i * 1.257] for q in (C(0.004, 0.26 + 0.05 * (i % 2), math.cos(a) * 0.1, -0.2, math.sin(a) * 0.1, WH, n=3), F("half", 0.09, 0.08, 0.02, math.cos(a) * 0.1, -0.24 - 0.05 * (i % 2), math.sin(a) * 0.1, c, n=2))]
    props.append(prop(ch, at=(0.98, 2.75, -1.9), id="chime", block=False, shadow=False))
    taps.append({"id": "chime", "label": "Wind chime", "at": [0.98, 2.4, -1.9], "box": [0.4, 0.7, 0.4], "stand": [0.7, -1.2], "act": "chime"})
    stv = [C(0.26, 0.5, 0, 0.16, 0, "#4b5a78", n=14), C(0.29, 0.04, 0, 0.66, 0, "#3d4a66", n=14), B(0.3, 0.26, 0.03, 0, 0.26, 0.25, "#ff9d3e", g="glow"), O(0.17, 0.02, 0, 0.39, 0.25, "#3d4a66", n=10), C(0.055, 2.7, 0, 0.7, -0.08, "#3d4a66", n=8), H(1.2, 0, 0.4, 0.35, "#ffa54e")] + [C(0.025, 0.16, x, 0, z, "#3d4a66", n=4) for x in (-0.17, 0.17) for z in (-0.13, 0.13)]
    ice = [C(0.3, 0.42, 0, 0, 0, SKY, top=0.35, n=14), C(0.355, 0.04, 0, 0.4, 0, WH, n=14)] + [S(0.08, 0.06, 0.08, math.cos(i * 2.2) * 0.2, 0.38, math.sin(i * 2.2) * 0.2, "#eafaff", n=4) for i in range(6)] + [q for i, c in enumerate((COR, SUN, "#7fd98a", "#ff8fb8")) for a in [i * 1.6 + 0.4] for q in (C(0.04, 0.2, math.cos(a) * 0.16, 0.38, math.sin(a) * 0.14, c, n=7, e=[0, 0, -8 + i * 6]), C(0.02, 0.07, math.cos(a) * 0.16 + 0.01, 0.57, math.sin(a) * 0.14, c, n=5))]
    props += [prop(stv, at=(-3.75, 1.75), id="stove", season=COLD, block=[0.6, 0.6]), prop(ice, at=(-3.75, 1.75), id="ice", season=WARM, block=[0.7, 0.7])]
    taps += [{"id": "stove", "label": "Warm hands", "icon": "fire", "at": [-3.75, 0.1, 1.75], "box": [0.7, 0.9, 0.6], "stand": [-3.0, 1.75], "act": "stove", "season": COLD}, {"id": "stove", "label": "Cold bottle", "at": [-3.75, 0.1, 1.75], "box": [0.8, 0.8, 0.7], "stand": [-3.0, 1.75], "act": "ice", "season": WARM}]
    lamps += [{"at": [-0.4, 2.3, 1.0], "col": "#ffe0b0", "r": 3.8, "always": True}, {"at": [-3.3, 2.3, -1.4], "col": "#a8fff2", "r": 2.6, "always": True}, {"at": [2.6, 2.2, 0.2], "col": "#ffd0a0", "r": 3.2, "always": True}, {"at": [-0.9, 2.2, -1.9], "col": "#ffe2b8", "r": 2.6}]
    return {"id": "surfshop", "name": "Surf shop", "icon": "surf", "kind": "room", "area": AREA, "room": {"w": 9.2, "d": 6.0, "h": 3.5, "wall": "#d9f4ef", "wall2": "#bfe8e2", "wallPat": "shiplap", "floor": "#f3d3a4", "floor2": "#e3ba84", "floorPat": "planks", "trim": WH}, "view": {"tall": 4.5, "wide": 3.7, "y": 1.3}, "arrive": {"start": {"at": [3.0, -1.2]}}, "props": props, "taps": taps, "lamps": lamps}


ROOMS = [shoes, jewels, perfume, surfshop]
if __name__ == "__main__":
    out = os.path.join(os.path.dirname(__file__), "..", "src", "data", "places")
    for f in ROOMS:
        d = f(); save(os.path.join(out, d["id"] + ".json"), d)
