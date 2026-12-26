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


def leave(taps, place, x=3.62):
    taps.append({"id": "out", "label": "Go outside", "icon": "street", "at": [x, 0, Z + 0.1], "box": [1.3, 2.3, 0.4], "stand": [x, -2.35], "act": f"go:{place}"})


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


ROOMS = [shoes]
if __name__ == "__main__":
    out = os.path.join(os.path.dirname(__file__), "..", "src", "data", "places")
    for f in ROOMS:
        d = f(); save(os.path.join(out, d["id"] + ".json"), d)
