"""One more room for four shops: the café's roof, the bakery's kitchen, the pet shop's garden and the spa behind the salon.
Writes src/data/places/{cafeup,bakerykitchen,petgarden,spa}.json. Change this, not the JSON: python3 tools/more_rooms.py [id …]"""
import math, os, random, sys
from townkit import *

WARM = ["spring", "summer", "autumn"]
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../src/data/places")


class Room:
    """Collects the things of one place."""
    def __init__(s): s.props, s.taps, s.lamps = [], [], []
    def put(s, parts=None, **k): s.props.append(prop(parts, **k))
    def quiet(s, parts=None, **k): s.put(parts, **{"block": False, "shadow": False, **k})
    def wall(s, w, d, x, z): s.quiet([B(w, 0.02, d, 0, -0.03, 0, "#8a6a5a")], at=(x, z), block=[w, d])
    def tap(s, id, label, at, box, act=None, **k): s.taps.append({"id": id, "label": label, "at": list(at), "box": list(box), "act": act or id, **k})
    def sit(s, id, p, ry=0, stand=None, icon=None, pose=None, label="Sit down"):
        a = math.radians(ry); st = stand or [round(p[0] + math.sin(a) * 0.62, 2), round(p[2] + math.cos(a) * 0.62, 2)]
        s.tap(id, label, (p[0], 0, p[2]), (0.62, 0.95, 0.62), "sit", stand=st, seat={"p": list(p), "ry": ry, **({"pose": pose} if pose else {})}, **({"icon": icon} if icon else {}))


# ---------------------------------------------------------------- the roof of the café
def tower(w, h, c, r, k=0):
    """A house seen from above the roofs: warm windows in rows, something small on top."""
    d = w * 0.7; p = [B(w, h, d, 0, 0, 0, c), B(w + 0.24, 0.26, d + 0.24, 0, h - 0.04, 0, "#fff1e2")]
    n = max(2, int(w / 1.05)); y = h - 1.35
    for j in range(7):
        if y - j * 1.3 < 4.5: break
        for i in range(n):
            if r.random() > 0.16: p.append(B(0.56, 0.74, 0.05, (i + 0.5) / n * w - w / 2, y - j * 1.3, d / 2, r.choice(("#ffd68a", "#ffe6b0", "#ffc98a", "#fff0c8")), g="pane"))
    if k == 0: p += [C(0.5, 0.9, -w * 0.2, h + 0.75, 0, "#c98a57", n=12), K(0.6, 0.5, -w * 0.2, h + 1.65, 0, "#8a5a48", n=12)] + [C(0.04, 0.8, -w * 0.2 + a, h, b, "#7a5560", n=5) for a in (-0.33, 0.33) for b in (-0.3, 0.3)]
    if k == 1: p += [B(w * 0.6, 1.5, d * 0.7, 0, h, 0, c), B(w * 0.64, 0.2, d * 0.74, 0, h + 1.5, 0, "#fff1e2"), C(0.05, 1.7, 0, h + 1.6, 0, "#7a5560", n=5), S(0.12, 0.12, 0.12, 0, h + 3.3, 0, "#ff6a7a", n=7, g="glow")]
    if k == 2: p += [part("cone", [w * 0.66, 1.9], [0, h + 0.2, 0], "#c9667a", n=4, e=[0, 45, 0])]
    if k == 3: p += [S(0.5, 0.36, 0.4, x * w * 0.3, h + 0.1, 0.2, ("#5fae7c", "#7cc48c")[i % 2], n=8) for i, x in enumerate((-1, -0.35, 0.35, 1))]
    return p


def big_cup():
    """The café's sign from the street, seen from close by: a cup as big as an armchair, with two curls of steam that light up."""
    return [L([[0.001, 0], [0.42, 0], [0.5, 0.06], [0.72, 0.5], [0.8, 0.98], [0.75, 0.98], [0.68, 0.5], [0.001, 0.4]], "#fff4ea", 26), C(0.75, 0.04, 0, 0.84, 0, "#a8683f", n=24), F("heart", 0.42, 0.4, 0.04, 0, 0.86, 0.12, "#fff0dc", e=[-90, 0, 0]),
            O(0.27, 0.085, 0.88, 0.52, 0, "#fff4ea", n=18), L([[0.001, 0], [0.5, 0], [1.05, 0.12], [1.08, 0.17], [0.001, 0.08]], "#ff8fa8", 28, (0, -0.1, 0)), F("heart", 0.46, 0.44, 0.09, 0, 0.52, 0.7, "#ff5a86", g="glow", e=[-14, 0, 0]),
            T(0.05, [[-0.25, 1.1, 0], [-0.38, 1.3, 0], [-0.16, 1.52, 0], [-0.3, 1.78, 0]], "#ffd9e6", n=5, g="glow"), T(0.05, [[0.2, 1.1, 0], [0.07, 1.34, 0], [0.29, 1.6, 0], [0.14, 1.92, 0]], "#ffd9e6", n=5, g="glow"), H(1.9, 0, 0.9, 0.75, "#ff9ab8")]


def string(*a, **k):
    """Bulbs with fewer corners: there are dozens and each is a few dots wide."""
    return [{**i, "n": 5} if i["s"] == "ball" else {**i, "n": 8} if i["s"] == "halo" else i for i in bulbs(*a, **k)]
def bush(c, pot="#7fcfc2"):
    """A round shrub in flower in a pot."""
    return [C(0.2, 0.34, 0, 0, 0, pot, top=0.27, n=14), C(0.29, 0.05, 0, 0.32, 0, pot, n=14), S(0.34, 0.32, 0.34, 0, 0.34, 0, "#5fae7c", n=9, g="sway"), S(0.26, 0.26, 0.26, 0.08, 0.72, 0.03, "#7cc48c", n=8, g="sway")] + [S(0.055, 0.05, 0.04, math.sin(i * 2.4) * (0.33 - i * 0.012), 0.5 + i * 0.05, abs(math.cos(i * 2.4)) * (0.33 - i * 0.012), c, n=5, g="sway") for i in range(10)]


def roof():
    q = Room(); r = random.Random(12); WD, WDD, TEAL, PLUM = "#c98a57", "#9a5f3f", "#2fa79a", "#5a3f55"
    # The city all around: three rows, the nearest a little below.
    cols = ("#f0a9a0", "#a9b8e8", "#f3cb98", "#c0aae6", "#93c8d2", "#e8a8bc", "#a8d0b8", "#f0b490")
    far = []
    for i in range(12): far += move(tower(3.4 + r.random() * 1.6, 13 + r.random() * 7.5, cols[(i * 3 + 1) % 8], r, i % 4), -26 + i * 4.8, -11.5, -30)
    q.quiet(far)
    mid = []
    for i in range(9): mid += move(tower(3.2 + r.random() * 1.4, 9.6 + r.random() * 4.2, cols[(i * 5 + 2) % 8], r, (i * 3 + 1) % 4), -18.5 + i * 4.7, -11, -19)
    q.quiet(mid)
    near = []
    for i, (x, h) in enumerate(((-12.5, 9.2), (-8.3, 7.4), (-4.2, 8.0), (0.2, 7.2), (4.6, 8.3), (8.8, 7.5), (13.2, 9.5))): near += move(tower(3.7, h, cols[(i * 3) % 8], r, (3, 0, 3, 2, 3, 0, 3)[i]), x, -9.6, -11)
    q.quiet(near)
    # Low walls with a wooden rail; glass between posts at the back so the city shows.
    q.quiet([B(11.4, 0.42, 0.22, 0, 0, 0, "#f7a48c", g="brick"), B(11.5, 0.07, 0.34, 0, 0.42, 0, "#fff1e2", r=0.02), B(11.4, 0.05, 0.12, 0, 1.0, 0, WD, r=0.02), B(11.2, 0.52, 0.02, 0, 0.48, 0, "#dff2f4", g="glass")] + [B(0.07, 0.6, 0.07, -5.6 + i * 1.4, 0.45, 0, PLUM) for i in range(9)], at=(0, -3.95))
    for s in (-1, 1): q.quiet([B(0.22, 0.42, 6.9, 0, 0, 0, "#f7a48c", g="brick"), B(0.34, 0.07, 7.0, 0, 0.42, 0, "#fff1e2", r=0.02), B(0.12, 0.05, 6.9, 0, 1.0, 0, WD, r=0.02)] + [B(0.07, 0.6, 0.07, 0, 0.45, -3.3 + i * 1.3, PLUM) for i in range(6)], at=(s * 5.6, -0.6))
    # The big cup on its own stand, seen from the whole roof.
    q.quiet([B(2.0, 0.5, 0.7, 0, 0, 0, TEAL, r=0.03)] + [B(0.07, 0.4, 0.04, -0.9 + i * 0.2, 0.05, 0.35, "#46bcae", r=0.015) for i in range(10)] + [B(2.1, 0.07, 0.8, 0, 0.5, 0, WD, r=0.02)], at=(-3.1, -3.35))
    q.quiet(big_cup(), at=(-3.1, 0.67, -3.35), id="sign", sc=0.92)
    q.tap("sign", "Big cup", (-3.1, 0.6, -3.35), (2.0, 1.9, 0.9), stand=[-1.75, -2.6])
    # The little house over the stairs.
    q.quiet([B(1.9, 2.75, 1.3, 0, 0, 0, "#fbd9b8"), B(2.1, 0.14, 1.5, 0, 2.75, 0, "#fff1e2", r=0.02), B(1.94, 0.5, 1.34, 0, 0, 0, "#f7a48c", g="brick"),
             B(1.24, 2.22, 0.06, 0, 0, 0.66, "#fff6ea", r=0.02), B(1.06, 2.12, 0.05, 0, 0, 0.69, TEAL, r=0.02), B(0.66, 1.0, 0.03, 0, 0.92, 0.715, "#ffe0a0", g="pane"), B(0.05, 1.0, 0.04, 0, 0.92, 0.725, "#fff6ea"), B(0.66, 0.05, 0.04, 0, 1.4, 0.725, "#fff6ea"), B(0.66, 0.44, 0.03, 0, 0.26, 0.715, "#46bcae", r=0.015), C(0.03, 0.2, 0.41, 1.0, 0.77, "gold", n=8),
             *move(string((-0.95, 2.62, 0.72), (0.95, 2.62, 0.72), 0.12, 9), 0, 0, 0), B(0.04, 0.04, 0.2, 0, 2.44, 0.74, "gold"), K(0.15, 0.13, 0, 2.32, 0.82, "gold", n=14), S(0.055, 0.05, 0.055, 0, 2.27, 0.82, "warm", n=8, g="glow"), H(0.7, 0, 2.3, 0.86),
             B(1.2, 0.03, 0.55, 0, 0, 1.0, "#e0607e", r=0.01), B(1.06, 0.034, 0.42, 0, 0, 1.0, "#ffd3c4", r=0.01)], at=(4.3, -3.6))
    q.quiet([S(a, b, a * 0.8, x, y, z, c, n=8, g="sway") for x, y, z, a, b, c in ((-0.7, 2.9, 0.5, 0.26, 0.2, "#5fae7c"), (-0.35, 2.92, 0.5, 0.22, 0.17, "#7cc48c"), (0.72, 2.92, 0.5, 0.25, 0.19, "#5fae7c"), (-0.93, 2.6, 0.6, 0.15, 0.2, "#7cc48c"), (-0.97, 2.25, 0.6, 0.12, 0.2, "#5fae7c"), (-0.93, 1.95, 0.6, 0.09, 0.15, "#7cc48c"), (0.95, 2.62, 0.6, 0.13, 0.17, "#7cc48c"))] + [S(0.05, 0.05, 0.03, x, y, 0.72, c, n=6, g="sway") for x, y, c in ((-0.8, 2.98, "#ff8fa8"), (-0.5, 3.0, "#fff4ea"), (-0.95, 2.5, "#ff8fa8"), (0.8, 3.0, "#ffd37a"), (0.62, 2.96, "#ff8fa8"))], at=(4.3, -3.6), season=WARM)
    q.wall(1.88, 1.3, 4.3, -3.6); q.wall(1.98, 0.7, -3.1, -3.35)
    q.tap("down", "Go down", (4.3, 0, -2.92), (1.1, 2.15, 0.3), "go:cafe.cafeup", icon="s-stairsdown", stand=[4.3, -2.35])
    # The coffee bar under a parasol.
    bar = [B(2.0, 0.84, 0.5, 0, 0.06, 0, TEAL, r=0.03), B(1.9, 0.08, 0.44, 0, 0, 0, PLUM), B(2.2, 0.07, 0.74, 0, 0.9, 0.02, WD, r=0.03), T(0.016, [[-0.98, 0.12, 0.33], [0.98, 0.12, 0.33]], "gold", n=1)] + [B(0.07, 0.74, 0.05, -0.93 + i * 0.133, 0.12, 0.25, "#46bcae") for i in range(15)]
    # Machine, jars, a row of cups, syrups.
    bar += move([B(0.6, 0.08, 0.32, 0, 0, 0, "#cfc6cf", r=0.02), B(0.6, 0.3, 0.18, 0, 0.06, -0.07, "#ff8fa8", r=0.04), B(0.64, 0.13, 0.34, 0, 0.32, 0, "#ff8fa8", r=0.04), B(0.58, 0.02, 0.28, 0, 0.45, 0, "#cfc6cf"), C(0.045, 0.05, -0.13, 0.27, 0.08, "#cfc6cf"), C(0.045, 0.05, 0.13, 0.27, 0.08, "#cfc6cf"), F("heart", 0.1, 0.1, 0.02, 0, 0.385, 0.175, "gold")] + [C(0.04, 0.06, -0.2 + i * 0.1, 0.47, 0.0, ("white", "#ffd37a", "#9fd8cc", "white", "#c8a8e8")[i], top=0.048) for i in range(5)], 0.68, 0.97, -0.08)
    for i, c in enumerate(("#ff8fa8", "#9dcb62", "#8a5240")): bar += [C(0.04, 0.17, -0.94 + i * 0.12, 0.97, -0.2, c, n=9), C(0.017, 0.08, -0.94 + i * 0.12, 1.14, -0.2, "gold", n=6)]
    q.quiet(bar, at=(1.75, -2.45), id="bar"); q.wall(1.95, 0.6, 1.75, -2.45)
    q.quiet(use="parasol", at=(0.62, -2.95), col=["#ff8f7e", "#fff6ea"], season=WARM)
    q.tap("latte", "Latte art", (1.6, 0.8, -2.35), (1.5, 0.75, 0.7), icon="s-latteheart", stand=[1.35, -1.68], face=180)
    q.tap("machine", "Hot drink", (2.45, 0.9, -2.5), (0.66, 0.65, 0.5), stand=[2.45, -1.7], face=180)
    # Sofas around the fire.
    q.quiet([C(1.55, 0.016, 0, 0, 0, "#fbe6cf", n=30), C(1.4, 0.02, 0, 0, 0, "#e98a74", n=30), C(1.22, 0.023, 0, 0, 0, "#fbe6cf", n=30), C(1.08, 0.026, 0, 0, 0, "#f2b28f", n=30)] + [F("heart", 0.2, 0.2, 0.01, math.sin(a) * 1.31, 0.028, math.cos(a) * 1.31, "#fbe6cf", e=[-90, 0, 0]) for a in [i * math.pi / 5 for i in range(10)]], at=(-2.9, 0.25))
    q.put(use="patio-sofa", at=(-2.9, -1.45), col=["#ff9f8f", "#fff1e2", "#c98a57"]); q.put(use="patio-sofa", at=(-4.7, 0.15), ry=90, col=["#ff9f8f", "#fff1e2", "#c98a57"])
    q.put(use="fire-bowl", at=(-2.9, 0.25), id="fire"); q.put(use="beanbag", at=(-1.2, 0.55), ry=-75, col=0); q.put(use="beanbag", at=(-1.95, 1.75), ry=-155 + 0, col=1)
    q.quiet([B(0.5, 0.05, 0.4, 0, 0, 0, "#8fd3c6", r=0.02), B(0.46, 0.04, 0.36, 0, 0.05, 0, "#fff1e2", r=0.02), B(0.5, 0.03, 0.4, 0, 0.09, 0, "#8fd3c6", r=0.014)], at=(-4.55, 0.47, 0.66), season=["autumn", "winter"])
    for i, (x, z, ry) in enumerate(((-3.29, -1.37, 0), (-2.51, -1.37, 0), (-4.62, 0.54, 90), (-4.62, -0.24, 90))): q.sit(f"s{i}", (x, 0.45, z), ry, icon="seat" if i == 1 else None)
    q.sit("bean", (-1.28, 0.4, 0.57), -75, stand=[-1.85, 0.85])
    q.tap("fire", "Toast one", (-2.9, 0, 0.25), (0.95, 0.85, 0.95), icon="s-marsh", stand=[-2.05, -0.35], face=-120)
    # Telescope, herbs, trees.
    q.put(use="telescope", at=(-1.0, -3.15), id="scope", block=[0.6, 0.6]); q.tap("scope", "Telescope", (-1.0, 0, -3.15), (0.7, 1.5, 0.7), icon="spyglass", stand=[-1.0, -2.45])
    herbs = [B(1.0, 0.3, 0.32, 0, 0, 0, WD, r=0.02), B(1.04, 0.04, 0.36, 0, 0.28, 0, WDD, r=0.01), B(0.94, 0.02, 0.27, 0, 0.3, 0, "#6d4a3c")]
    for i, (c, k) in enumerate((("#6cc08a", 0), ("#4f9f6c", 1), ("#8fd09a", 2))):
        x = -0.32 + i * 0.32; herbs += [F("heart", 0.07, 0.09, 0.05, x, 0.13, 0.17, "#fff1e2")]
        herbs += [S(0.075, 0.06, 0.07, x + math.sin(j * 2.4) * 0.07, 0.34 + (j % 3) * 0.06, math.cos(j * 2.4) * 0.07, c, n=7, g="sway") for j in range(7)] if k != 1 else [part("cone", [0.02, 0.26], [x + math.sin(j * 1.3) * 0.08, 0.3, math.cos(j * 1.3) * 0.07], c, n=5, e=[math.cos(j * 1.3) * 14, 0, -math.sin(j * 1.3) * 14]) for j in range(9)] + [S(0.022, 0.03, 0.022, x + math.sin(j * 1.3) * 0.13, 0.54, math.cos(j * 1.3) * 0.12, "#b79be6", n=6) for j in range(5)]
    q.put(herbs, at=(0.05, -3.5), id="herbs", block=[1.0, 0.4]); q.tap("herbs", "Herbs", (0.05, 0, -3.5), (1.0, 0.7, 0.4), stand=[0.05, -2.95])
    q.put(use="lemon-tree", at=(-4.95, -2.6), col=0, season=WARM); q.put(bush("#ffb0c4"), at=(5.1, 2.35), season=WARM, block=[0.5, 0.5]); q.put(bush("#ffd37a"), at=(-4.95, 2.2), season=WARM, block=[0.5, 0.5])
    fir = [C(0.2, 0.3, 0, 0, 0, "#e0607e", top=0.24)] + [K(0.5 - i * 0.12, 0.62, 0, 0.35 + i * 0.36, 0, ("#3f8f6c", "#4fa07c")[i % 2], n=12) for i in range(3)] + [S(0.045, 0.045, 0.045, math.sin(i * 2.4) * (0.42 - i * 0.032), 0.48 + i * 0.1, math.cos(i * 2.4) * (0.42 - i * 0.032), ("#ffd37a", "#ff8fa8", "#fff4ea")[i % 3], n=6, g="glow") for i in range(11)] + [F("star", 0.2, 0.2, 0.04, 0, 1.76, 0, "#ffd37a", g="glow")]
    for x, z in ((-4.95, -2.6), (5.1, 2.35)): q.put(fir, at=(x, z), season=["winter"], block=[0.5, 0.5])
    # The open mic corner: a small round stage, a microphone, a speaker.
    q.quiet([C(1.05, 0.14, 0, 0, 0, PLUM, n=26), C(1.08, 0.04, 0, 0.12, 0, WD, n=26), C(0.92, 0.012, 0, 0.158, 0, "#e98a74", n=26), F("star", 0.95, 0.95, 0.01, 0, 0.172, 0.05, "#ffd37a", e=[-90, 0, 0])] + [S(0.045, 0.045, 0.045, math.sin(a) * 1.07, 0.08, math.cos(a) * 1.07, "warm", n=6, g="glow") for a in [(i + 0.5) * math.pi / 9 for i in range(18)]], at=(3.55, 0.95))
    q.quiet([C(0.15, 0.025, 0, 0, 0, PLUM, n=12), C(0.014, 1.06, 0, 0.02, 0, "gold", n=6), C(0.022, 0.14, 0, 1.04, 0.03, PLUM, top=0.03, n=8, e=[28, 0, 0]), S(0.05, 0.055, 0.05, 0, 1.16, 0.07, "#cfc6cf", n=10)], at=(3.62, 0.17, 1.3), id="mic")
    q.put(use="speaker", at=(4.75, 0.55), ry=-20, id="speaker", col=1); q.tap("sing", "Open mic", (3.55, 0, 1.05), (1.7, 1.35, 1.2), icon="s-mic", stand=[2.55, 0.35])
    # Strings of bulbs, three colours, one of them shown at a time.
    posts = [(-5.45, -3.8), (0.35, -3.8), (-5.45, 2.4), (5.45, 2.4)]
    q.quiet([z for x, y in posts for z in (C(0.045, 3.25, x, 0, y, PLUM, n=8), S(0.07, 0.07, 0.07, x, 3.28, y, "gold", n=8), C(0.13, 0.14, x, 0, y, "#fff1e2", n=10))], at=(0, 0))
    lines = [((-5.45, 3.2, -3.8), (0.35, 3.2, -3.8), 0.45, 14), ((0.35, 3.2, -3.8), (3.5, 2.95, -2.95), 0.3, 8), ((-5.45, 3.2, 2.4), (0.35, 3.2, -3.8), 0.5, 15), ((5.2, 2.95, -2.95), (5.45, 3.2, 2.4), 0.4, 10), ((0.35, 3.2, -3.8), (5.45, 3.2, 2.4), 0.55, 14)]
    for i, cs in enumerate((("warm",), ("#ff8fa8", "#ffd37a", "#8fe0d0", "#c8a8f0"), ("#ffb0c4", "#fff0dc"))):
        q.quiet([z for a, b, d, n in lines for z in string(a, b, d, n, cs, size=0.055, cord=PLUM)], at=(0, 0), id=f"bulbs{i}")
    q.tap("lights", "Lights", (0.35, 0.9, -3.8), (0.5, 2.3, 0.3), stand=[-0.35, -2.75])
    # Two pigeons on the rail.
    for i, x in enumerate((-0.35, 0.8)):
        q.quiet([S(0.1, 0.085, 0.13, 0, 0, 0, "#b9b4cc", n=9), S(0.06, 0.065, 0.06, 0, 0.12, 0.09, "#8f8fb8", n=8), K(0.018, 0.05, 0, 0.17, 0.14, "#ffb36a", n=5, e=[90, 0, 0]), B(0.1, 0.03, 0.13, 0, 0.06, -0.15, "#8f8fb8", r=0.012), S(0.09, 0.05, 0.11, -0.045, 0.045, -0.02, "#d8d3e4", n=7), S(0.09, 0.05, 0.11, 0.045, 0.045, -0.02, "#d8d3e4", n=7)], at=(x, 1.05, -3.95), ry=(35, -30)[i], id=f"bird{i}")
    q.tap("birds", "Pigeons", (0.2, 1.0, -3.95), (1.6, 0.35, 0.3), stand=[-0.35, -2.75])
    q.lamps = [{"at": [-2.9, 0.9, 0.3], "col": "#ffa860", "r": 3.2}, {"at": [1.7, 2.2, -1.9], "col": "#ffd09a", "r": 3.2}, {"at": [4.3, 2.2, -2.3], "col": "#ffd09a", "r": 2.8}, {"at": [-3.1, 1.7, -2.6], "col": "#ff9ab8", "r": 3.0}, {"at": [3.5, 2.2, 1.6], "col": "#ffc48a", "r": 3.0}, {"at": [-0.6, 2.9, -0.8], "col": "#ffd09a", "r": 3.6}]
    return {"id": "cafeup", "name": "Rooftop", "icon": "coffee", "kind": "street", "area": [-5.35, -3.65, 5.35, 2.7],
            "view": {"tall": 6.2, "wide": 4.4, "pitch": 13, "y": 1.75, "portrait": {"tall": 7.4, "wide": 4.1, "pitch": 15, "y": 1.95}}, "sky": {"haze": [9, 34, 0.55], "horizon": -34, "sun": [-0.12, 0.34]},
            "ground": [{"r": [-5.6, -4.05, 5.6, 9], "c": "#dca47c", "c2": "#c48a64", "pat": "planks"}],
            "arrive": {"start": {"at": [4.3, -2.3]}, "cafe": {"at": [4.3, -2.3]}}, "props": q.props, "taps": q.taps, "lamps": q.lamps}


# ---------------------------------------------------------------- the kitchen of the bakery
def kitchen():
    q = Room(); Z = -2.9; WD, WDD, SAGE, SAGED, CU, CR, BR = "#c08a58", "#8f5c3a", "#7fae96", "#5f8d78", "#d98a5e", "#fff4e2", "#c4694c"
    # Lower wall: glazed tiles in two greens, a wooden shelf rail above.
    q.quiet([B(8.6, 0.05, 0.07, 0, 1.62, 0.03, CR, r=0.01), B(8.6, 0.12, 0.05, 0, 0, 0.02, CR)] + [B(0.2, 0.2, 0.02, -4.2 + i * 0.21, 1.38 - (i % 2) * 0.0, 0.02, (SAGE, "#a5cbb6", "#8fbfa6")[i % 3], r=0) for i in range(41)], at=(0, Z))
    # The wood-fired oven: a brick dome as wide as two people, fire at the back, a ledge in front.
    ov = [B(2.1, 0.86, 1.2, 0, 0, 0, CR, r=0.03), B(2.2, 0.1, 1.32, 0, 0.84, 0.03, WDD, r=0.02), F("arch", 0.92, 0.6, 0.04, 0, 0.42, 0.6, "#6b4436"), part("dome", [1.0, 0.98, 0.62, 90], [0, 0.94, -0.05], BR, n=26), C(0.2, 1.75, 0, 1.75, -0.15, CR, n=14), O(0.21, 0.035, 0, 2.1, -0.15, CU, n=16, e=[90, 0, 0]), F("arch", 1.12, 0.86, 0.16, 0, 1.36, 0.52, CR), F("arch", 0.9, 0.72, 0.17, 0, 1.29, 0.53, "#40202a")]
    ov += [B(0.15, 0.14, 0.18, math.sin(a) * 0.6, 1.17 + math.cos(a) * 0.6, 0.53, (BR, "#d98265")[i % 2], e=[0, 0, -math.degrees(a)]) for i, a in enumerate([(k - 4) * 0.36 for k in range(9)])]
    ov += [C(0.05, 0.62, -0.25 + (i % 3) * 0.25, 0.2 + (i // 3) * 0.1, 0.35, ("#a9744a", "#8f5d3c")[i % 2], n=8, e=[90, 0, 0]) for i in range(5)]
    q.quiet(ov, at=(-2.75, Z + 0.62)); q.wall(2.15, 1.3, -2.75, Z + 0.64)
    q.quiet([F("arch", 0.84, 0.66, 0.02, 0, 1.27, 0.62, "#ff8a3c", g="glow"), F("arch", 0.6, 0.42, 0.02, 0, 1.15, 0.63, "#ffb84d", g="glow")] + [part("cone", [0.09, 0.3 - abs(i) * 0.05], [i * 0.14, 0.97, 0.66], ("#ffe08a", "#ffc04d")[i % 2], n=7, g="glow") for i in (-2, -1, 0, 1, 2)] + [H(1.2, 0, 1.25, 0.8, "#ff9a4d")], at=(-2.75, Z + 0.62), id="fire")
    q.tap("oven", "Oven", (-2.75, 0.8, Z + 1.1), (1.2, 0.95, 0.5), stand=[-2.55, -1.15], face=190)
    # Counter with a stove, a sink under the window and the mixer.
    ct = [B(3.3, 0.8, 0.56, 0, 0.06, 0, SAGE, r=0.02), B(3.2, 0.07, 0.5, 0, 0, 0, SAGED), B(3.4, 0.06, 0.66, 0, 0.86, 0.02, WD, r=0.02)]
    for i in range(5): ct += [B(0.58, 0.64, 0.03, -1.32 + i * 0.66, 0.14, 0.285, "#93bfa8", r=0.015), B(0.2, 0.03, 0.03, -1.32 + i * 0.66, 0.66, 0.315, CU, r=0.01)]
    ct += [B(0.7, 0.03, 0.5, -1.2, 0.91, 0.0, "#4a4550", r=0.01)] + [C(0.12, 0.02, -1.36 + (i % 2) * 0.33, 0.935, -0.12 + (i // 2) * 0.24, "#6d6675", n=14) for i in range(4)] + [B(0.66, 0.02, 0.44, 0.18, 0.905, 0.02, "#e9e4e6"), B(0.56, 0.02, 0.34, 0.18, 0.912, 0.02, "#b9c4cc"), T(0.022, [[0.18, 0.92, -0.2], [0.18, 1.24, -0.2], [0.18, 1.3, -0.12], [0.18, 1.2, -0.02]], CU, n=6), C(0.03, 0.03, 0.05, 0.92, -0.2, CU, n=8), C(0.03, 0.03, 0.31, 0.92, -0.2, CU, n=8)]
    q.quiet(ct, at=(0.1, Z + 0.32)); q.wall(3.35, 0.68, 0.1, Z + 0.34)
    q.quiet([L([[0.001, 0], [0.15, 0], [0.165, 0.03], [0.165, 0.2], [0.17, 0.21], [0.155, 0.2], [0.001, 0.17]], CU, 20), O(0.045, 0.014, 0.2, 0.15, 0, CU, n=12), O(0.045, 0.014, -0.2, 0.15, 0, CU, n=12), C(0.15, 0.01, 0, 0.175, 0, "#d8503c", n=18), S(0.03, 0.01, 0.03, 0.05, 0.18, 0.04, "#ef8a6c", n=7), S(0.022, 0.01, 0.022, -0.06, 0.18, -0.03, "#ef8a6c", n=7), C(0.012, 0.34, 0.04, 0.12, 0, WD, n=6, e=[14, 0, -24])], at=(-1.1, 0.955, Z + 0.36), id="pot")
    q.tap("pot", "Sauce", (-1.1, 0.9, Z + 0.36), (0.6, 0.5, 0.5), icon="s-spoon", stand=[-0.95, -1.65], face=180); q.tap("sink", "Sink", (0.28, 0.85, Z + 0.34), (0.7, 0.55, 0.5), stand=[0.28, -1.65], face=180)
    q.quiet(use="cook-mixer", at=(1.28, 0.92, Z + 0.34), id="mixer", ry=-20, sc=1.25); q.tap("mixer", "Mixer", (1.28, 0.9, Z + 0.34), (0.5, 0.6, 0.5), stand=[1.28, -1.65], face=180)
    # A wide window over the sink, basil on the sill.
    win = [B(1.74, 1.14, 0.06, 0, 0, 0, CR, r=0.02), B(1.6, 1.0, 0.05, 0, 0.07, 0.02, "#ffe6b0", g="pane"), B(0.05, 1.0, 0.05, 0, 0.07, 0.04, CR), B(1.6, 0.045, 0.05, 0, 0.55, 0.04, CR), B(1.9, 0.06, 0.24, 0, -0.03, 0.09, WD, r=0.015)]
    for i, x in enumerate((-0.62, 0.05, 0.62)): win += [C(0.075, 0.13, x, 0.03, 0.12, ("#d98a5e", CR, "#d98a5e")[i], top=0.095, n=12)] + [S(0.055, 0.045, 0.05, x + math.sin(j * 2.4) * 0.05, 0.17 + (j % 3) * 0.05, 0.12 + math.cos(j * 2.4) * 0.04, ("#5fae6c", "#7cc47f", "#4f9f55")[(i + j) % 3], n=6, g="sway") for j in range(6)]
    q.quiet(win, at=(0.28, 1.75, Z + 0.03), id="herbs"); q.tap("herbs", "Basil", (0.28, 1.72, Z + 0.1), (1.6, 0.5, 0.3), stand=[0.62, -1.65], face=180)
    # Copper pans on a rail, left of the window.
    rail = [C(0.014, 1.0, 0, 0, 0.1, CU, n=6, e=[0, 0, 90])]
    rail = [T(0.014, [[-0.55, 0, 0.12], [0.55, 0, 0.12]], CU, n=1)]
    q.quiet(rail + [B(0.03, 0.03, 0.14, s * 0.5, -0.01, 0.06, CU) for s in (-1, 1)], at=(-1.15, 2.5, Z))
    for i, (x, r) in enumerate(((-0.36, 0.16), (0.02, 0.13), (0.34, 0.1))):
        q.quiet([C(r, 0.05, 0, -0.34 - r, 0.0, CU, n=20, e=[90, 0, 0]), C(r * 0.86, 0.02, 0, -0.34 - r, 0.045, "#eeb08a", n=18, e=[90, 0, 0]), B(0.03, 0.3, 0.015, 0, -0.32, 0.02, "#8a5a48", r=0.006)], at=(-1.15 + x, 2.5, Z + 0.13), id=f"pan{i}")
    q.tap("pans", "Pans", (-1.15, 1.85, Z + 0.1), (1.1, 0.7, 0.25), stand=[-1.2, -1.65], face=180)
    # The fridge, round and cream, with a door that opens.
    q.quiet([B(0.84, 1.9, 0.56, 0, 0.06, 0, CR, r=0.07), B(0.7, 1.7, 0.02, 0, 0.16, 0.272, "#eafaff", g="glow"), B(0.7, 0.03, 0.03, 0, 0.7, 0.285, "#b9d4dc"), B(0.7, 0.03, 0.03, 0, 1.2, 0.285, "#b9d4dc")] + [C(0.05, 0.16, -0.2 + i * 0.13, 0.73, 0.3, c, n=9) for i, c in enumerate(("#fff8ee", "#ff9dbb", "#ffd968", "#8fd8ee"))] + [S(0.07, 0.07, 0.05, -0.2 + i * 0.14, 1.23, 0.3, c, n=9) for i, c in enumerate(("#e2503f", "#ffd95e", "#e2503f", "#8fc46a"))] + [B(0.26, 0.1, 0.05, -0.1, 0.2, 0.3, "#ffd968", r=0.01), S(0.12, 0.09, 0.05, 0.18, 0.2, 0.3, "#7cc47f", n=9)], at=(2.3, Z + 0.34))
    q.quiet([B(0.84, 1.86, 0.09, 0.42, 0.08, 0, "#a5cbb6", r=0.04), B(0.05, 0.34, 0.05, 0.75, 1.0, 0.06, CU, r=0.015), B(0.84, 0.02, 0.1, 0.42, 0.72, 0.004, CR), F("heart", 0.13, 0.12, 0.02, 0.3, 1.5, 0.05, "#ff7fa6"), B(0.16, 0.2, 0.01, 0.55, 1.42, 0.05, "#fff6ea"), C(0.022, 0.02, 0.55, 1.6, 0.05, "#ffc94d", n=8, e=[90, 0, 0])], at=(1.88, 0, Z + 0.68), id="fridge"); q.wall(0.86, 0.75, 2.3, Z + 0.38)
    q.tap("fridge", "Fridge", (2.3, 0, Z + 0.6), (0.8, 1.9, 0.4), stand=[2.3, -1.55], face=180)
    # Swing doors back to the shop.
    kd = [B(1.36, 2.34, 0.1, 0, 0, 0, CR), B(1.16, 2.2, 0.1, 0, 0, 0.015, WDD)] + [z for s in (-1, 1) for z in (B(0.55, 2.1, 0.05, s * 0.285, 0.04, 0.075, "#ff9dbb", r=0.02), C(0.17, 0.03, s * 0.285, 1.42, 0.095, "#ffe2a0", n=20, e=[90, 0, 0], g="glow"), O(0.175, 0.026, s * 0.285, 1.42, 0.112, CU, n=20), B(0.42, 0.34, 0.02, s * 0.285, 0.1, 0.1, CU, r=0.01), B(0.05, 0.3, 0.03, s * 0.07, 0.9, 0.11, CU, r=0.012))]
    kd += [B(1.2, 0.014, 0.6, 0, 0, 0.5, CR, r=0.005), B(1.06, 0.018, 0.48, 0, 0, 0.5, "#ff9dbb", r=0.005)] + move([K(0.1, 0.16, 0, 0, 0, "#c9743f", n=10, e=[180, 0, 0]), S(0.12, 0.09, 0.08, 0, 0.13, 0, "#ff9dbb", n=10), S(0.035, 0.035, 0.035, 0, 0.29, 0, "red", n=7)], 0, 2.52, 0.08)
    q.quiet(kd, at=(3.5, Z + 0.05)); q.tap("shop", "Back to the shop", (3.5, 0, Z + 0.1), (1.16, 2.25, 0.4), "go:bakery.bakerykitchen", icon="s-cupcake", stand=[3.5, -2.1])
    # The big wooden table where everything happens.
    tb = [B(2.5, 0.09, 1.0, 0, 0.78, 0, WD, r=0.025)] + [B(0.02, 0.092, 1.0, -0.95 + i * 0.48, 0.7805, 0, "#c18c56", r=0) for i in range(5)] + [B(2.3, 0.14, 0.84, 0, 0.64, 0, SAGE, r=0.01), B(2.3, 0.05, 0.8, 0, 0.2, 0, WD, r=0.01)] + [B(0.1, 0.78, 0.1, a * 1.1, 0, b * 0.38, SAGED, r=0.015) for a in (-1, 1) for b in (-1, 1)]
    tb += [C(0.16, 0.2, -0.75, 0.25, 0.05, CU, top=0.2, n=16), C(0.15, 0.17, -0.3, 0.25, 0.05, CR, top=0.18, n=16)] + move([S(0.24, 0.24, 0.2, 0, 0, 0, "#f3e2c4", n=10), F("heart", 0.15, 0.14, 0.03, 0, 0.2, 0.195, "#ff9dbb")], 0.5, 0.25, 0.05)
    # On it: a round board dusted with flour, bowls of toppings, a rolling pin.
    tb += [C(0.37, 0.022, 0, 0.87, 0.05, "#5f8d78", n=40, r=0.008), C(0.335, 0.001, 0, 0.8922, 0.05, "#6b9a84", n=40)] + [C(0.03 + (i * 7 % 5) * 0.008, 0.0005, math.sin(i * 2.4) * (0.17 + (i % 3) * 0.05), 0.8932, 0.05 + math.cos(i * 2.4) * (0.17 + (i % 3) * 0.05), "#8db5a0", n=9) for i in range(13)]
    def bowl(x, z, c, fill): return [L([[0.001, 0], [0.06, 0], [0.11, 0.07], [0.1, 0.07], [0.001, 0.03]], c, 16, (x, 0.87, z))] + [S(0.032, 0.026, 0.032, x + math.sin(i * 2.4) * 0.024 * math.sqrt(i), 0.915 + (0.01 if i < 3 else 0), z + math.cos(i * 2.4) * 0.024 * math.sqrt(i), fill[i % len(fill)], n=6) for i in range(9)]
    tb += bowl(-0.62, -0.18, "#7fae96", ["#ffd968", "#fff0b8"]) + bowl(-0.9, 0.1, CR, ["#e2503f"]) + bowl(-0.62, 0.3, CU, ["#4f9f55", "#7cc47f"]) + bowl(0.92, -0.12, "#ff9dbb", ["#ff5a92", "#ffd95e", "#6fc1ee", "#9a72e8"])
    q.put(tb, at=(0.35, 0.4), block=[2.5, 1.0], shadow=False)
    q.tap("bake", "Pizza or cookies", (0.35, 0.3, 0.45), (1.9, 1.05, 0.9), icon="s-pizza", stand=[0.35, -0.42], face=0)
    # Right: a tasting corner with stools, and the cookie jar.
    q.put([C(0.4, 0.05, 0, 0.88, 0, WD, n=24, r=0.015), C(0.05, 0.88, 0, 0, 0, SAGED, n=10), C(0.25, 0.03, 0, 0, 0, SAGED, n=18)], at=(3.0, 0.95), block=[0.55, 0.55])
    q.quiet([L([[0.001, 0], [0.1, 0], [0.13, 0.05], [0.12, 0.2], [0.08, 0.23], [0.001, 0.23]], CR, 18), C(0.09, 0.03, 0, 0.23, 0, CU, n=14), S(0.025, 0.025, 0.025, 0, 0.26, 0, CU, n=8), F("heart", 0.1, 0.095, 0.02, 0, 0.12, 0.125, "#ff7fa6")], at=(2.92, 0.93, 0.88), id="jar"); q.tap("jar", "Cookie jar", (2.92, 0.85, 0.9), (0.45, 0.5, 0.45), icon="s-cookie", stand=[2.45, 1.45])
    for x, z in ((2.25, 0.85), (3.72, 0.95)): q.put([C(0.2, 0.06, 0, 0.6, 0, "#ff9dbb", n=18, r=0.02), O(0.19, 0.016, 0, 0.6, 0, CU, n=18, e=[90, 0, 0])] + [T(0.018, [[math.cos(a) * 0.13, 0.6, math.sin(a) * 0.13], [math.cos(a) * 0.21, 0, math.sin(a) * 0.21]], SAGED, n=1) for a in (0.8, 2.36, 3.93, 5.5)] + [O(0.18, 0.012, 0, 0.24, 0, CU, n=16, e=[90, 0, 0])], at=(x, z), block=[0.4, 0.4])
    q.sit("stool", (2.25, 0.66, 0.85), 60, icon="seat", stand=[2.0, 1.35])
    # Left: shelves of jars and a trolley of bread cooling.
    sh = [B(1.7, 0.05, 0.3, 0, y, 0.15, WD, r=0.01) for y in (0, 0.55)] + [B(0.04, 0.14, 0.22, x, y - 0.13, 0.12, CU) for x in (-0.65, 0.65) for y in (0, 0.55)]
    for i, (c, h) in enumerate((("#fff8ee", 0.26), ("#e0b07a", 0.2), ("#8a5240", 0.24), ("#ffd968", 0.18), ("#ff9dbb", 0.22))): sh += [C(0.09, h, -0.64 + i * 0.32, 0.03, 0.15, c, n=14), C(0.07, 0.035, -0.64 + i * 0.32, 0.03 + h, 0.15, CU, n=12), B(0.09, 0.07, 0.02, -0.64 + i * 0.32, 0.08, 0.235, CR)]
    for i, c in enumerate(("#ff9dbb", CR, "#a5cbb6", "#ffd968")): sh += [C(0.13 - 0.0 * i, 0.03, -0.55, 0.58 + i * 0.035, 0.15, c, n=16)]
    sh += [L([[0.001, 0], [0.07, 0], [0.16, 0.14], [0.15, 0.14], [0.001, 0.03]], "#a5cbb6", 18, (0.0, 0.58, 0.15)), L([[0.001, 0], [0.05, 0], [0.12, 0.1], [0.11, 0.1], [0.001, 0.03]], "#ff9dbb", 18, (0.0, 0.66, 0.15)), B(0.06, 0.26, 0.2, 0.42, 0.58, 0.15, "#ff7fa6", r=0.01), B(0.05, 0.23, 0.19, 0.49, 0.58, 0.15, CR, r=0.01), B(0.07, 0.25, 0.2, 0.56, 0.58, 0.15, SAGED, r=0.01)]
    q.quiet(sh, at=(-4.3, 1.55, 0.6), ry=90)
    tr = [B(0.05, 1.3, 0.05, a * 0.42, 0.08, b * 0.24, CU) for a in (-1, 1) for b in (-1, 1)] + [B(0.86, 0.03, 0.52, 0, 0.3 + i * 0.42, 0, "#e4dfe2") for i in range(3)] + [S(0.045, 0.045, 0.03, a * 0.42, 0.045, b * 0.24, "#5a4a52", n=8) for a in (-1, 1) for b in (-1, 1)]
    for i in range(3):
        for j in range(3):
            tr += [S(0.12, 0.075, 0.09, -0.27 + j * 0.27, 0.32 + i * 0.42, 0.05, ("#d9964e", "#c9823e", "#e2a65c")[(i + j) % 3], n=9)] if i != 1 else [C(0.055, 0.02, -0.27 + j * 0.27 + a * 0.06, 0.75, b * 0.13, "#e0a566", n=10) for a in (-1, 1) for b in (-1, 1)]
    q.put(tr, at=(-3.8, 0.6), ry=90, block=[0.9, 0.55], id="rack", shadow=False); q.tap("rack", "Fresh bread", (-3.8, 0, 0.6), (0.7, 1.4, 0.95), stand=[-3.05, 0.75], face=-90)
    # Lamps over the table, garlic and a string of peppers.
    for x in (-0.35, 1.05): q.quiet([C(0.01, 0.75, 0, 0.26, 0, "#6d6675", n=5), L([[0.02, 0.26], [0.07, 0.25], [0.24, 0.05], [0.25, 0]], CU, 20), D(0.235, 0.02, 0.235, 0, 0.0, 0, "#8a5a48", n=16), S(0.07, 0.07, 0.07, 0, -0.03, 0, "warm", n=10, g="glow"), H(0.8, 0, -0.02, 0.1)], at=(x, 2.55, 0.35))
    q.quiet([S(0.055, 0.06, 0.05, (i % 2) * 0.07 - 0.035, -0.12 - i * 0.075, 0.05, "#fbf1e6", n=7) for i in range(7)] + [S(0.03, 0.07, 0.03, 0.24 + (i % 2) * 0.06 - 0.03, -0.12 - i * 0.075, 0.05, ("#e2503f", "#c9392f")[i % 2], n=6) for i in range(7)] + [C(0.008, 0.14, x, -0.14, 0.05, "#c9a27a", n=4) for x in (0, 0.24)], at=(1.55, 2.55, Z))
    q.quiet([B(1.6, 0.02, 0.9, 0, 0, 0, "#7fae96", r=0.005), B(1.46, 0.024, 0.76, 0, 0, 0, CR, r=0.005), B(1.3, 0.027, 0.6, 0, 0, 0, "#ff9dbb", r=0.005)], at=(0.1, -1.0))
    q.lamps = [{"at": [0.35, 2.3, 0.6], "col": "#c9a070", "r": 3.4, "always": True}, {"at": [-2.75, 1.3, -1.3], "col": "#ff9a4d", "r": 2.6, "always": True}, {"at": [3.0, 2.2, 0.6], "col": "#ffd29a", "r": 3.0}, {"at": [2.6, 2.4, -1.6], "col": "#ffd29a", "r": 2.8}]
    return {"id": "bakerykitchen", "name": "Kitchen", "icon": "cake", "kind": "room", "area": [-4.15, -2.6, 4.15, 2.6], "room": {"w": 8.6, "d": 5.8, "h": 3.4, "wall": "#fbeed6", "wall2": "#f6e2c2", "wallPat": "limewash", "floor": "#d9906c", "floor2": "#c97f5c", "floorPat": "herringbone", "trim": "#fff4e2"},
            "view": {"wide": 3.7}, "arrive": {"start": {"at": [1.95, -1.3]}, "bakery": {"at": [1.95, -1.3]}}, "props": q.props, "taps": q.taps, "lamps": q.lamps}


# ---------------------------------------------------------------- the garden of the pet shop
def garden():
    q = Room(); r = random.Random(5); APR, CR, TEAL, CORAL, WD, GRN, SUN = "#ffcf9e", "#fff6e6", "#2fa8a6", "#ff7d6b", "#c98f5c", "#5fae6c", "#ffc93f"
    # Nobody walks through these; nothing to see.
    def stop(w, d, x, z): q.quiet([B(0.02, 0.01, 0.02, 0, 0.02, 0, "#7a5140", r=0)], at=(x, z), block=[w, d])
    # Over the wall: treetops and the backs of two houses.
    q.quiet([z for i, (x, h, c) in enumerate(((-4.6, 8.6, "#f3b7a4"), (-0.6, 9.6, "#a9c8e8"), (6.2, 8.8, "#f5d08e"))) for z in move(tower(3.6, h, c, r, (0, 3, 2)[i]), x, -4.2, -9)])
    q.quiet([z for x, y, k in ((-6.0, 0, 1.0), (-2.7, 0, 0.8), (5.9, 0, 1.05)) for z in [C(0.13 * k, 2.6 * k, x, 0, -5.2, "#9a6b4c", n=8)] + [S(0.85 * k, 0.75 * k, 0.8 * k, x + a * k, 2.2 * k + b * k, -5.2, c, n=10, g="sway") for a, b, c in ((-0.45, 0, "#4f9f63"), (0.45, 0.1, GRN), (0, 0.65, "#7cc47f"))]], season=WARM)
    q.quiet([z for x, k in ((-6.0, 1.0), (-2.7, 0.8), (5.9, 1.05)) for z in [C(0.16 * k, 1.6 * k, x, 0, -5.2, "#8a6a5a", n=8)] + [K(0.95 * k - i * 0.22, 1.25 * k, x, 1.0 * k + i * 0.75 * k, -5.2, ("#4c8f78", "#5fa389")[i % 2], n=12) for i in range(3)]], season=["winter"])
    # Garden wall in warm plaster, a wavy top with tiles, three round openings with fretwork.
    def wall(l): return [B(l, 1.75, 0.2, 0, 0, 0, APR)] + [C(0.42, 0.2, -l / 2 + 0.42 + i * (l - 0.84) / (n - 1), 1.72, -0.1, APR, n=18, e=[90, 0, 0]) for n in [round(l / 0.85)] for i in range(n)] + [O(0.42, 0.045, -l / 2 + 0.42 + i * (l - 0.84) / (n - 1), 1.72, 0.05, CORAL, n=20) for n in [round(l / 0.85)] for i in range(n)] + [B(l + 0.02, 0.3, 0.24, 0, 0, 0, TEAL), B(l + 0.02, 0.04, 0.27, 0, 0.3, 0, CR)]
    q.quiet(wall(6.4), at=(-2.35, -3.85)); q.quiet(wall(1.4), at=(4.95, -3.85)); stop(6.6, 0.4, -2.35, -3.75)
    for s in (-1, 1): q.quiet(wall(6.4), at=(s * 5.6, -0.65), ry=-90 * s)
    # The back of the shop: mint boards, the glass garden door, a striped awning, a window box.
    sh = [B(3.5, 3.35, 0.5, 0, 0, 0, "#a9e6d2")] + [B(3.5, 0.02, 0.02, 0, 0.35 + i * 0.3, 0.25, "#86cdb6", r=0) for i in range(10)] + [B(3.7, 0.16, 0.7, 0, 3.3, 0.02, CR, r=0.02), B(3.54, 0.3, 0.54, 0, 0, 0, TEAL)]
    sh += [B(1.3, 2.34, 0.08, -0.7, 0, 0.26, CR, r=0.02), B(1.1, 2.2, 0.06, -0.7, 0, 0.29, CORAL, r=0.02), B(0.84, 1.86, 0.04, -0.7, 0.24, 0.31, "#ffe9b8", g="pane"), B(0.84, 0.05, 0.05, -0.7, 0.86, 0.325, CORAL), B(0.05, 1.86, 0.05, -0.7, 0.24, 0.325, CORAL), C(0.022, 0.26, -0.26, 1.0, 0.37, "gold", n=8)]
    sh += [B(1.1, 0.9, 0.06, 0.82, 1.1, 0.26, CR, r=0.02), B(0.94, 0.74, 0.04, 0.82, 1.18, 0.29, "#ffe9b8", g="pane"), B(0.04, 0.74, 0.04, 0.82, 1.18, 0.31, CR), B(1.1, 0.18, 0.2, 0.82, 0.9, 0.36, CORAL, r=0.02)] + [S(0.07, 0.065, 0.06, 0.4 + i * 0.1, 1.1 + (i % 2) * 0.05, 0.38, ("#ff9dbb", SUN, CR)[i % 3], n=6, g="sway") for i in range(9)]
    sh += [B(0.24, 0.05, 0.75, -1.56 + i * 0.24, 2.62, 0.56, (CR, CORAL)[i % 2], e=[24, 0, 0], r=0.01) for i in range(14)] + [C(0.12, 0.03, -1.56 + i * 0.24, 2.46, 0.89, (CR, CORAL)[i % 2], n=10, e=[90, 0, 0]) for i in range(14)]
    sh += [C(0.3, 0.05, 1.35, 2.98, 0.24, CR, n=20, e=[90, 0, 0]), S(0.1, 0.085, 0.03, 1.35, 2.86, 0.3, CORAL, n=10)] + [S(0.038, 0.05, 0.025, 1.35 + a, 2.98 + b, 0.3, CORAL, n=7) for a, b in ((-0.11, 0), (-0.04, 0.06), (0.04, 0.06), (0.11, 0))]
    q.quiet(sh, at=(2.6, -3.95)); stop(3.5, 0.6, 2.6, -3.9)
    q.quiet([B(1.1, 0.016, 0.6, 0, 0, 0, CR, r=0.005), B(0.96, 0.02, 0.48, 0, 0, 0, CORAL, r=0.005)], at=(1.9, -3.1))
    q.tap("shop", "Back to the shop", (1.9, 0, -3.62), (1.1, 2.2, 0.35), "go:petshop.petgarden", icon="s-pethouse", stand=[1.9, -3.0])
    # A fountain in an arched niche of the wall: tiles, a spout, a half-round basin.
    q.quiet([F("arch", 1.3, 1.75, 0.1, 0, 1.0, 0.02, CR), F("arch", 1.08, 1.5, 0.1, 0, 0.98, 0.04, TEAL)] + [F("star", 0.15, 0.15, 0.02, -0.3 + (i % 3) * 0.3, 0.86 + (i // 3) * 0.3, 0.1, ("#ffe9a8", "#8fdcd4", CR)[i % 3]) for i in range(8)] + [C(0.045, 0.2, 0, 1.22, 0.1, "#d99b5e", n=10, e=[90, 0, 0]), O(0.055, 0.015, 0, 1.22, 0.29, "#d99b5e", n=12), C(0.5, 0.42, 0, 0, 0.42, CR, top=0.56, n=22), C(0.58, 0.05, 0, 0.42, 0.42, CORAL, n=22), C(0.5, 0.012, 0, 0.465, 0.42, "#9fe6ee", n=22, g="water"), T(0.022, [[0, 1.2, 0.32], [0, 1.08, 0.42], [0, 0.48, 0.46]], "#d6f6fb", n=3, g="glass")], at=(-1.5, -3.75), id="fountain"); stop(1.2, 1.0, -1.5, -3.3)
    q.tap("fountain", "Fountain", (-1.5, 0.3, -3.35), (1.1, 1.2, 0.8), icon="splash", stand=[-1.5, -2.35], face=180)
    # Sunny shelves on the wall for cats, with cushions.
    q.quiet([z for x, y, c in ((-4.55, 0.72, CORAL), (-3.65, 1.22, TEAL)) for z in (B(0.78, 0.06, 0.42, x, y, 0.2, WD, r=0.02), S(0.34, 0.06, 0.19, x, y + 0.06, 0.2, c, n=14), B(0.05, 0.2, 0.26, x, y - 0.2, 0.12, "#a8713f", r=0.01))], at=(0, -3.75))
    # Flower beds with a mound of loose earth to dig in.
    def bed(l):
        return [B(l, 0.24, 0.5, 0, 0, 0, CORAL, g="brick"), B(l + 0.06, 0.05, 0.56, 0, 0.22, 0, CR, r=0.015), B(l - 0.1, 0.03, 0.42, 0, 0.25, 0, "#7a5140")]
    def blooms(l, seed):
        rr = random.Random(seed); o = []
        for i in range(int(l * 9)):
            x, z, h = -l / 2 + 0.12 + rr.random() * (l - 0.24), rr.random() * 0.32 - 0.16, 0.2 + rr.random() * 0.24; c = rr.choice(("#ff9dbb", SUN, CR, "#b79cf0", CORAL)); o += [B(0.012, h, 0.012, x, 0.26, z, "#4f9f55", r=0), S(0.06, 0.035, 0.06, x, 0.26 + h, z, c, n=6, g="sway"), S(0.024, 0.03, 0.024, x, 0.28 + h, z, SUN if c != SUN else "#a8683f", n=5, g="sway")]
        return o + [S(0.11, 0.09, 0.1, -l / 2 + 0.2 + i * 0.32, 0.25, -0.08, ("#5fae6c", "#7cc47f")[i % 2], n=6, g="sway") for i in range(int(l / 0.32))]
    q.quiet(bed(2.3), at=(-4.1, -3.3)); q.quiet(blooms(2.3, 1), at=(-4.1, -3.3), season=WARM, id="blooms"); stop(2.3, 0.6, -4.1, -3.3)
    q.tap("pick", "Pick a flower", (-3.75, 0.2, -3.25), (1.3, 0.55, 0.5), icon="flowers", stand=[-3.75, -2.6], face=180, season=WARM)
    q.quiet([S(0.34, 0.1, 0.26, 0, -0.01, 0, "#8a5a44", n=12), S(0.07, 0.05, 0.06, 0.22, 0.03, 0.14, "#7a4c38", n=6), S(0.05, 0.04, 0.05, -0.25, 0.02, 0.12, "#7a4c38", n=6)], at=(4.55, 1.95), id="mound"); q.tap("dig", "Dig", (4.55, 0, 1.95), (0.7, 0.4, 0.6), icon="paw", stand=[3.85, 1.75])
    # The splash pool: a raised round rim in turquoise tiles.
    q.quiet([L([[0.001, 0.02], [0.78, 0.02], [0.8, 0.26], [0.86, 0.3], [0.96, 0.3], [1.0, 0.26], [1.0, 0.0]], "#5fd0cc", 34), C(0.8, 0.012, 0, 0.17, 0, "#aeeef2", n=34, g="water")] + [B(0.14, 0.13, 0.02, math.sin(a) * 1.0, 0.07, math.cos(a) * 1.0, (CR, SUN, CORAL)[i % 3], e=[0, math.degrees(a), 0], r=0.005) for i, a in enumerate([k * math.pi / 11 for k in range(22)])] + [O(0.2, 0.065, -0.3, 0.2, -0.3, CORAL, n=18, e=[90, 0, 0])], at=(-4.05, 1.35), id="pool"); stop(1.75, 1.75, -4.05, 1.35)
    q.tap("pool", "Splash pool", (-4.05, 0, 1.35), (1.8, 0.5, 1.8), icon="splash", stand=[-2.8, 1.6], face=-90)
    # ---- the agility course; the code knows these places too (src/game/agility.ts)
    q.put([O(0.38, 0.05, 0, 0.56, 0, CORAL, n=28)] + [B(0.12, 0.115, 0.115, math.sin(a) * 0.38, 0.5 + math.cos(a) * 0.38, 0, CR, e=[0, 0, -math.degrees(a)], r=0.02) for a in [k * math.pi / 3 + 0.5 for k in range(6)]] + [z for s in (-1, 1) for z in (C(0.03, 0.62, s * 0.44, 0, 0, TEAL, n=8), B(0.12, 0.05, 0.4, s * 0.44, 0, 0, TEAL, r=0.02))], at=(-2.1, -0.95), ry=60, block=[1.0, 0.16], id="hoop", shadow=False)
    q.put([z for s in (-1, 1) for z in (B(0.09, 0.56, 0.09, 0, 0, s * 0.42, CR, r=0.02), S(0.07, 0.07, 0.07, 0, 0.56, s * 0.42, SUN, n=9), B(0.34, 0.05, 0.12, 0, 0, s * 0.42, CR, r=0.02))] + [C(0.03, 0.78, 0, 0.28, -0.39, CORAL, n=10, e=[90, 0, 0]), C(0.031, 0.2, 0, 0.28, -0.1, CR, n=10, e=[90, 0, 0])], at=(-0.75, -0.55), block=[0.14, 0.95], id="hurdle", shadow=False)
    tun = []
    for i in range(9): x = -0.86 + i * 0.215; tun += [part("torus", [0.33, 0.052], [x, 0.31, 0], (SUN, "#59b7e6")[i % 2], e=[0, 90, 0], n=18)]
    tun += [C(0.33, 1.72, 0, -0.55, 0, "#7cc9ef", n=20, e=[0, 0, -90]), C(0.27, 0.01, 0.868, 0.305, 0, "#2f4f74", n=20, e=[0, 0, -90]), C(0.27, 0.01, -0.868, 0.305, 0, "#2f4f74", n=20, e=[0, 0, -90])]
    q.put(tun, at=(0.0, -1.85), block=[1.9, 0.7], id="tunnel", shadow=False)
    q.put([z for i in range(5) for z in (C(0.028, 0.72, -0.88 + i * 0.44, 0, 0, (CORAL, CR)[i % 2], n=8), S(0.055, 0.055, 0.055, -0.88 + i * 0.44, 0.74, 0, (SUN, TEAL)[i % 2], n=9), C(0.09, 0.03, -0.88 + i * 0.44, 0, 0, TEAL, n=12))], at=(-1.15, 0.75), block=[1.9, 0.16], id="poles", shadow=False)
    q.quiet([F("tri", 0.34, 0.27, 0.34, 0, 0.12, 0, CORAL)], at=(1.1, -0.55)); q.put([B(1.6, 0.05, 0.42, 0, 0, 0, SUN, r=0.015), B(0.26, 0.055, 0.425, -0.66, 0, 0, CORAL, r=0.015), B(0.26, 0.055, 0.425, 0.66, 0, 0, CORAL, r=0.015)] + [B(0.03, 0.065, 0.42, -0.42 + i * 0.21, 0, 0, CR, r=0) for i in range(5)], at=(1.1, 0.25, -0.55), block=[1.6, 0.42], id="seesaw", shadow=False)
    q.put([C(0.36, 0.2, 0, 0, 0, CR, n=26), C(0.37, 0.05, 0, 0.16, 0, CORAL, n=26), C(0.27, 0.012, 0, 0.208, 0, SUN, n=24), F("star", 0.22, 0.22, 0.02, 0, 0.1, 0.355, SUN)], at=(0.95, 0.75), block=[0.7, 0.7], id="podium", shadow=False)
    q.tap("course", "Pet course", (-0.35, 0, -0.5), (3.6, 0.9, 1.4), icon="s-hoop", stand=[-0.2, 0.15])
    # Balls in a basket, a jar of treats on a barrel, a bubble machine, chimes.
    q.put([L([[0.001, 0], [0.17, 0], [0.23, 0.26], [0.21, 0.26], [0.001, 0.12]], WD, 16), O(0.225, 0.02, 0, 0.26, 0, "#a8713f", n=16, e=[90, 0, 0])] + [S(0.085, 0.085, 0.085, a, 0.18 + b, c, d, n=10) for a, b, c, d in ((-0.09, 0, 0.05, CORAL), (0.09, 0, 0.04, "#59b7e6"), (0, 0.02, -0.09, SUN), (0, 0.1, 0.02, "#b79cf0"))], at=(2.35, 0.55), block=[0.45, 0.45], id="balls", shadow=False); q.tap("ball", "Throw a ball", (2.35, 0, 0.55), (0.6, 0.6, 0.6), icon="ball", stand=[2.3, 1.2])
    q.put([C(0.24, 0.6, 0, 0, 0, WD, top=0.24, n=16), O(0.245, 0.014, 0, 0.14, 0, TEAL, n=18, e=[90, 0, 0]), O(0.245, 0.014, 0, 0.46, 0, TEAL, n=18, e=[90, 0, 0]), C(0.12, 0.24, 0, 0.6, 0, "#dff2f4", n=16, g="glass"), C(0.105, 0.17, 0, 0.61, 0, "#d9a066", n=14), C(0.125, 0.05, 0, 0.84, 0, CORAL, n=16), S(0.03, 0.03, 0.03, 0, 0.88, 0, SUN, n=8)], at=(3.2, -2.75), block=[0.5, 0.5], id="jar", shadow=False); q.tap("treats", "Treats", (3.2, 0, -2.75), (0.6, 1.0, 0.6), icon="s-treat", stand=[2.95, -2.05])
    q.put([B(0.34, 0.4, 0.3, 0, 0.05, 0, "#b79cf0", r=0.06), C(0.1, 0.12, 0, 0.42, 0.02, CR, top=0.15, n=16), C(0.1, 0.02, 0, 0.22, 0.15, CR, n=16, e=[90, 0, 0]), S(0.05, 0.05, 0.02, 0, 0.28, 0.17, "#8fe6ff", n=9, g="glow")] + [C(0.03, 0.06, a, 0, b, TEAL, n=8) for a in (-0.12, 0.12) for b in (-0.1, 0.1)], at=(-2.75, -2.45), block=[0.4, 0.4], id="bubbler", shadow=False); q.tap("bubbles", "Bubbles", (-2.75, 0, -2.45), (0.55, 0.65, 0.5), icon="bubbles", stand=[-2.6, -1.85])
    # Chalk drawings on the paving, and a pot at each front corner.
    ch = [F(f, w, w, 0.003, x, 0.006, z, c, e=[-90, 0, t]) for f, w, x, z, c, t in (("flower", 0.95, -1.9, 2.75, "#ffd0de", 10), ("heart", 0.7, 0.2, 3.1, "#ff9f94", -12), ("star", 0.6, 1.7, 2.5, "#fff0a8", 15), ("moon", 0.7, 3.2, 3.3, "#c9b6f2", 20), ("cloud", 1.0, -0.9, 4.1, "#ffffff", -6), ("star", 0.45, -3.3, 3.5, "#a8e6df", 0), ("flower", 0.7, 1.9, 4.4, "#a8e6df", 30))]
    ch += [C(0.17, 0.004, -1.9, 0.008, 2.75, "#fff0a8", n=16), C(0.13, 0.004, 1.9, 0.008, 4.4, "#ffd0de", n=14)] + [S(0.055, 0.004, 0.075, 0.55 + i * 0.22, 0.006, 2.15 + math.sin(i) * 0.1, "#ffffff", n=8) for i in range(6)]
    q.quiet(ch, at=(0, 0)); q.quiet(bush("#ff9dbb", SUN), at=(-5.0, 3.1), season=WARM)
    # The hammock in the sunny corner, a bench, lanterns on strings.
    q.put(use="net-hammock", at=(4.6, -1.4), ry=-90, id="hammock"); q.sit("hammock", (4.6, 0.5, -1.4), 0, stand=[3.85, -1.2], pose="lie", label="Hammock")
    q.put(use="park-bench", at=(4.95, 0.55), ry=-90); q.sit("bench", (4.9, 0.44, 0.9), -90, stand=[4.2, 0.95])
    q.quiet([z for x, y in ((-5.45, -3.6), (0.6, -3.6), (-5.45, 2.3), (5.45, 2.3)) for z in (C(0.045, 3.1, x, 0, y, CR, n=8), S(0.08, 0.08, 0.08, x, 3.12, y, SUN, n=8))], at=(0, 0))
    q.quiet([z for a, b, d, n in (((-5.45, 3.1, -3.6), (0.6, 3.1, -3.6), 0.45, 13), ((-5.45, 3.1, 2.3), (0.6, 3.1, -3.6), 0.5, 13), ((5.45, 3.1, 2.3), (0.6, 3.1, -3.6), 0.5, 13)) for z in string(a, b, d, n, ("warm", "#ff9dbb", "#8fe6df"), size=0.06, cord="#a8713f")], at=(0, 0))
    q.put(bush("#ff9dbb", TEAL), at=(4.35, -3.2), season=WARM, block=[0.5, 0.5]); q.put(bush(SUN, CORAL), at=(-5.1, -1.6), season=WARM, block=[0.5, 0.5]); q.put(bush("#b79cf0", CR), at=(-5.05, -0.45), season=WARM, block=[0.5, 0.5])
    q.lamps = [{"at": [1.9, 2.3, -2.9], "col": "#ffd9a0", "r": 3.2}, {"at": [-0.4, 2.6, -0.4], "col": "#ffcf8a", "r": 4.4}, {"at": [-4.0, 1.2, 1.3], "col": "#7fe6e0", "r": 2.6}, {"at": [-3.6, 2.2, -2.6], "col": "#ffcf8a", "r": 3.0}, {"at": [4.4, 2.0, 0], "col": "#ffcf8a", "r": 3.2}]
    return {"id": "petgarden", "name": "Pet garden", "icon": "paw", "kind": "street", "area": [-5.3, -3.55, 5.3, 2.7], "view": {"tall": 5.6, "wide": 4.2, "pitch": 22, "y": 1.15, "portrait": {"tall": 6.6, "wide": 4.0, "pitch": 24, "y": 1.2}}, "sky": {"haze": [9, 26, 0.35], "horizon": -26, "sun": [-0.2, 0.36]},
            "ground": [{"r": [-9, -12, 9, 9], "c": "#f0c59a", "c2": "#e2b083", "pat": "herringbone"}, {"pts": [[-3.1, -2.4], [-1.5, -2.75], [0.6, -2.7], [2.2, -2.0], [2.75, -0.6], [2.4, 1.0], [1.0, 1.75], [-1.2, 1.85], [-2.7, 1.3], [-3.3, -0.4]], "c": "grass"}],
            "arrive": {"start": {"at": [1.2, -2.45]}, "petshop": {"at": [1.2, -2.45]}}, "props": q.props, "taps": q.taps, "lamps": q.lamps}


# ---------------------------------------------------------------- the spa behind the salon
def spa():
    q = Room(); Z = -3.2; ST, STD, JADE, JD, WD, WDD, LIL, GO, CR = "#efe6da", "#d8cbbb", "#4fa892", "#2f7f70", "#c08a5c", "#8f5f40", "#c9b8e8", "gold", "#fffaf2"
    # The wall: slim upright slats of wood left and right, plaster in the middle.
    q.quiet([B(0.07, 3.6, 0.05, -4.9 + i * 0.17, 0, 0.02, WD, r=0) for i in range(5)] + [B(10, 0.14, 0.05, 0, 0, 0.02, STD)], at=(0, Z))
    # The moon window over the pool: round, bamboo outside, a wide stone sill.
    q.quiet([C(1.12, 0.1, 0, 0, 0, CR, n=40, e=[90, 0, 0]), O(1.04, 0.05, 0, 0.05, 0.06, WD, n=44)] + [z for x, h, c in ((-0.6, 0.62, "#6fb27f"), (-0.34, 0.86, "#8cc98f"), (0.42, 0.84, "#6fb27f"), (0.66, 0.58, "#8cc98f")) for z in [C(0.035, 2 * h, x, 0.05 - h, 0.075, c, n=7), *[C(0.04, 0.02, x, 0.05 - h + 0.3 * j + 0.2, 0.075, "#5a9a6c", n=7) for j in range(int(h * 6))]]] + [F("leaf", 0.09, 0.32, 0.01, x, y, 0.11, c, e=[0, 0, t], g="sway") for x, y, t, c in ((-0.45, 0.5, -60, "#5a9a6c"), (-0.2, 0.68, -110, "#8cc98f"), (0.3, 0.6, 70, "#5a9a6c"), (0.55, 0.3, 120, "#8cc98f"), (-0.5, 0.0, -120, "#8cc98f"), (0.32, 0.1, 100, "#5a9a6c"))], at=(-3.0, 2.12, Z + 0.02))
    # The warm pool: a big oval of stone, jade tiles inside, two steps up, a spout of brass.
    def oval(a, h, y, c, k=1.0, **kw): return part("cyl", [a, h], [0, y, 0], c, sc=[1, 1, 0.64], n=44, **kw)
    q.quiet([oval(1.86, 0.44, 0, ST), oval(1.9, 0.07, 0.42, CR, r=0.02), oval(1.66, 0.01, 0.485, JD), oval(1.62, 0.012, 0.49, "#7fd6c6", g="water")] + [B(0.13, 0.1, 0.02, math.sin(a) * 1.865, 0.27, math.cos(a) * 1.865 * 0.64, (JADE, "#8fd3c2", GO)[i % 3], e=[0, math.degrees(math.atan2(math.sin(a) * 0.64, math.cos(a))), 0], r=0) for i, a in enumerate([(k - 14) * 0.112 for k in range(29)])]
            + [B(1.1, 0.28, 0.34, 0.75, 0, 1.22, CR, r=0.02), B(1.1, 0.14, 0.34, 0.75, 0, 1.52, ST, r=0.02), T(0.03, [[-1.0, 0.45, -1.1], [-1.0, 1.0, -1.1], [-1.0, 1.1, -1.0], [-1.0, 0.98, -0.8]], GO, n=6), C(0.022, 0.5, -1.0, 0.49, -0.8, "#d6f4f2", n=7, g="glass"), T(0.018, [[1.42, 0.44, 0.96], [1.42, 1.0, 1.0], [1.42, 1.0, 1.4], [1.42, 0.3, 1.66]], GO, n=4)], at=(-3.0, -1.75), id="pool"); q.wall(3.6, 2.3, -3.0, -1.75); q.wall(1.1, 0.5, -2.25, -0.35)
    q.tap("pool", "Warm pool", (-3.0, 0.2, -1.6), (3.2, 0.7, 1.9), icon="s-float", stand=[-2.25, 0.25], face=180)
    for i, (x, z) in enumerate(((-4.3, -2.3), (-1.75, -2.35), (-4.35, -1.1))): q.quiet([F("leaf", 0.12, 0.2, 0.03, math.sin(a) * 0.075, 0.025, math.cos(a) * 0.075, ("#ffd9e8", "#fff4f8")[j % 2], e=[-62, math.degrees(a), 0]) for j, a in enumerate([k * math.pi / 3 for k in range(6)])] + [S(0.035, 0.035, 0.035, 0, 0.04, 0, "#ffe08a", n=7), C(0.12, 0.012, 0, 0, 0, "#5a9a6c", n=12)], at=(x, 0.5, z), id=f"lotus{i}")
    # The mask bar: jars of colour on shelves, a mirror with a soft ring of light, a round table for the bowl.
    q.quiet([B(1.9, 0.78, 0.44, 0, 0.06, 0, LIL, r=0.03), B(1.8, 0.06, 0.4, 0, 0, 0, STD), B(2.0, 0.06, 0.54, 0, 0.84, 0.02, CR, r=0.02)] + [F("arch", 0.5, 0.6, 0.02, -0.6 + i * 0.6, 0.44, 0.225, "#d9ccf2", n=8) for i in range(3)] + [O(0.5, 0.045, 0, 1.78, -0.18, "#ffe9c4", n=36, g="glow"), C(0.48, 0.02, 0, 1.77, -0.2, "#dcecf0", n=36, e=[90, 0, 0]), B(0.05, 0.5, 0.008, -0.1, 1.55, -0.168, "#ffffff", e=[0, 0, -30], r=0), H(1.0, 0, 1.78, -0.1, "#ffe0b0")]
            + [z for i, c in enumerate(("#a9c97a", "#f3c35f", "#e58fb0", "#8fc6cf", "#b9a2e6", "#8a5a44")) for x in [(-0.82, -0.66, -0.5, 0.5, 0.66, 0.82)[i]] for z in (C(0.065, 0.15, x, 0.9, 0, c, n=12), C(0.05, 0.03, x, 1.05, 0, WD, n=10))], at=(0.05, Z + 0.3)); q.wall(1.95, 0.6, 0.05, Z + 0.32)
    q.put([C(0.27, 0.12, 0, 0.42, 0, CR, r=0.04, n=20), C(0.03, 0.42, 0, 0.02, 0, GO, n=8), C(0.2, 0.03, 0, 0, 0, GO, n=16)], at=(0.05, -1.55), block=[0.5, 0.5], shadow=False)
    q.put([C(0.34, 0.045, 0, 0.72, 0, CR, n=26, r=0.015), C(0.045, 0.72, 0, 0.02, 0, WD, n=10), C(0.22, 0.03, 0, 0, 0, WD, n=18), L([[0.001, 0], [0.09, 0], [0.1, 0.02], [0.18, 0.09], [0.215, 0.15], [0.205, 0.155], [0.17, 0.105], [0.001, 0.09]], JADE, 30, (0, 0.765, 0)), O(0.21, 0.008, 0, 0.918, 0, GO, n=30, e=[90, 0, 0])], at=(0.95, -1.35), block=[0.6, 0.6], shadow=False)
    q.tap("mask", "Mix a mask", (0.5, 0, -1.5), (1.5, 1.35, 0.7), icon="s-mask", stand=[0.45, -0.85], face=180)
    # The door back: the same round top and frosted glass as on the other side.
    q.quiet([F("arch", 1.24, 2.42, 0.08, 0, 1.21, 0, CR, n=9), F("arch", 1.08, 2.28, 0.08, 0, 1.14, 0.02, "#ff9dbb", n=9), F("arch", 0.94, 2.14, 0.06, 0, 1.07, 0.05, "#ffe3ec", n=9, g="pane"), B(0.04, 2.1, 0.04, 0, 0.02, 0.08, "#ff9dbb", r=0)] + [B(0.92, 0.035, 0.04, 0, y, 0.08, "#ff9dbb", r=0) for y in (0.5, 1.0, 1.5)] + [C(0.018, 0.3, s * 0.08, 0.95, 0.12, GO, n=8) for s in (-1, 1)] + [F("heart", 0.2, 0.19, 0.05, 0, 2.58, 0.05, "#ff7fa6"), B(0.96, 0.018, 0.5, 0, 0, 0.4, "#ffb3cd", r=0.005), B(0.84, 0.022, 0.38, 0, 0, 0.4, CR, r=0.005)], at=(1.95, Z + 0.04)); q.tap("back", "Back to the salon", (1.95, 0, Z + 0.1), (1.0, 2.2, 0.35), "go:salon.spa", icon="s-comb", stand=[1.95, -2.55])
    # The steam room: a little house of cedar with a glass front she can draw on.
    st = [B(2.1, 0.08, 1.7, 0, 0, 0, WDD), B(2.1, 0.1, 1.74, 0, 2.5, 0, WDD, r=0.02)] + [B(2.0, 0.19, 0.03, 0, 0.1 + i * 0.2, -0.8, ("#d3a273", "#c99665")[i % 2], r=0) for i in range(12)] + [B(0.03, 0.19, 1.6, s * 1.0, 0.1 + i * 0.2, 0, ("#c99665", "#d3a273")[i % 2], r=0) for i in range(12) for s in (-1, 1)]
    st += [B(1.9, 0.07, 0.55, 0, 0.44, -0.5, "#e6bb8c", r=0.01), B(1.9, 0.36, 0.05, 0, 0.08, -0.26, "#c99665", r=0), B(0.1, 2.5, 0.1, -1.0, 0, 0.82, WDD, r=0.01), B(0.1, 2.5, 0.1, 1.0, 0, 0.82, WDD, r=0.01), B(2.1, 0.14, 0.1, 0, 2.38, 0.82, WDD, r=0.01), B(2.1, 0.12, 0.1, 0, 0, 0.82, WDD, r=0.01), B(1.9, 2.26, 0.02, 0, 0.12, 0.82, "#e8f6f4", g="glass"), B(0.03, 2.26, 0.05, 0.28, 0.12, 0.83, WDD, r=0), C(0.02, 0.42, 0.18, 0.95, 0.88, WD, n=8)]
    st += [B(0.4, 0.34, 0.3, -0.72, 0.08, 0.05, "#6b6670", r=0.03)] + [S(0.08, 0.06, 0.08, -0.84 + (i % 3) * 0.12, 0.43 + (i // 3) * 0.03, -0.02 + (i // 3) * 0.12, ("#8b8792", "#a5a0ab")[i % 2], n=6) for i in range(6)] + [B(0.5, 0.05, 0.05, 0, 2.2, -0.76, "#ffd59a", g="glow"), H(1.1, 0, 2.0, -0.7, "#ffca8a"), F("leaf", 0.13, 0.36, 0.02, 0, 2.62, 0.86, "#5a9a6c", e=[0, 0, 70]), F("leaf", 0.13, 0.36, 0.02, -0.3, 2.6, 0.86, "#7fbda6", e=[0, 0, -70])]
    q.quiet(st, at=(3.85, -2.3)); q.wall(2.15, 1.75, 3.85, -2.3)
    q.tap("steam", "Steam room", (3.85, 0.1, -1.6), (1.8, 2.2, 0.5), icon="s-steam", stand=[3.85, -1.05], face=180)
    # Foot baths: two deep chairs with copper tubs in front, on the right.
    for i, (z, c) in enumerate(((0.25, LIL), (1.55, "#f3c9d6"))):
        q.put([B(0.86, 0.3, 0.84, 0, 0.08, 0, c, r=0.09), B(0.66, 0.14, 0.66, 0, 0.34, 0.06, CR, r=0.06), B(0.86, 0.74, 0.22, 0, 0.3, -0.36, c, r=0.1), B(0.17, 0.36, 0.76, -0.4, 0.22, 0.02, c, r=0.07), B(0.17, 0.36, 0.76, 0.4, 0.22, 0.02, c, r=0.07), S(0.2, 0.11, 0.08, 0, 0.74, -0.24, CR, n=10)] + [C(0.03, 0.09, a, 0, b, WD, n=7) for a in (-0.33, 0.33) for b in (-0.3, 0.3)], at=(4.25, z), ry=-90, block=[0.9, 0.9], shadow=False)
        q.quiet([C(0.25, 0.2, 0, 0, 0, "#d98a5e", top=0.3, n=24), O(0.3, 0.02, 0, 0.2, 0, "#eeb08a", n=26, e=[90, 0, 0]), C(0.27, 0.01, 0, 0.17, 0, ("#a5d8e8", "#e6b8dc")[i], n=24, g="water")] + [S(0.04, 0.012, 0.028, math.sin(j * 2.4) * 0.17, 0.185, math.cos(j * 2.4) * 0.17, ("#ff9dbb", "#fff4f8")[j % 2], n=6) for j in range(6)], at=(3.52, z), id=f"tub{i}"); q.wall(0.5, 0.5, 3.52, z)
    q.tap("feet", "Foot bath", (3.7, 0, 0.25), (0.95, 0.9, 0.9), icon="s-feet", stand=[3.0, -0.15], face=90)
    # Robes on pegs behind a folding screen with a painted moon; slippers in a row.
    q.quiet([B(1.6, 0.07, 0.07, 0, 1.78, 0.05, WD, r=0.02)] + [z for x, c in ((-0.45, CR), (0.1, LIL)) for z in (C(0.022, 0.1, x, 1.72, 0.1, GO, n=7, e=[90, 0, 0]), B(0.4, 0.92, 0.12, x, 0.8, 0.12, c, r=0.05), B(0.12, 0.62, 0.13, x - 0.23, 1.08, 0.12, c, r=0.05, e=[0, 0, -9]), B(0.12, 0.62, 0.13, x + 0.23, 1.08, 0.12, c, r=0.05, e=[0, 0, 9]), B(0.43, 0.07, 0.14, x, 1.16, 0.125, (JADE, "#a48cd8")[c == LIL], r=0.02), B(0.06, 0.34, 0.03, x + 0.05, 0.84, 0.2, (JADE, "#a48cd8")[c == LIL], r=0.01))], at=(-4.93, 1.55), ry=90)
    q.put([z for i in range(3) for z in move([B(0.52, 1.5, 0.03, 0, 0.06, 0, CR, r=0.01), B(0.56, 0.05, 0.05, 0, 0.03, 0, WD, r=0.01), B(0.56, 0.05, 0.05, 0, 1.54, 0, WD, r=0.01), B(0.04, 1.6, 0.05, -0.27, 0, 0, WD, r=0.01), B(0.04, 1.6, 0.05, 0.27, 0, 0, WD, r=0.01), F("leaf", 0.13, 0.5, 0.01, -0.06, 0.55, 0.022, JADE, e=[0, 0, 16]), F("leaf", 0.11, 0.42, 0.01, 0.1, 0.5, 0.022, "#8fd3c2", e=[0, 0, -22])], (i - 1) * 0.5, 0, 0.09 * (1 if i == 1 else -1), ry=(24, -24, 24)[i])], at=(-3.75, 2.2), ry=52, block=[1.2, 0.5], shadow=False)
    q.quiet([z for i in range(3) for a in (-0.055, 0.055) for z in move([S(0.045, 0.03, 0.11, 0, 0, 0, (CR, LIL, "#f3c9d6")[i], n=8), S(0.05, 0.035, 0.05, 0, 0.015, 0.04, "#fff4f8", n=7)], a, 0, i * 0.3 - 0.3, ry=90)], at=(-4.5, 1.5)); q.tap("robe", "Robe", (-4.75, 0.3, 1.5), (0.5, 1.6, 1.3), icon="s-robe", stand=[-4.0, 1.25], face=-90)
    # Tea on a low cart, singing bowls on a mat, stones with a candle, a slow fountain of pebbles.
    q.put([B(0.72, 0.04, 0.46, 0, 0.62, 0, WD, r=0.015), B(0.68, 0.03, 0.42, 0, 0.24, 0, WD, r=0.01)] + [C(0.018, 0.7, a, 0, b, GO, n=7) for a in (-0.33, 0.33) for b in (-0.2, 0.2)] + [L([[0.001, 0], [0.07, 0], [0.11, 0.06], [0.1, 0.13], [0.05, 0.16], [0.001, 0.16]], JADE, 20, (-0.12, 0.66, 0)), S(0.02, 0.02, 0.02, -0.12, 0.83, 0, GO, n=7), T(0.014, [[-0.02, 0.72, 0], [0.05, 0.76, 0], [0.07, 0.83, 0]], JADE, n=3), T(0.01, [[-0.2, 0.7, 0], [-0.29, 0.75, 0], [-0.2, 0.8, 0]], GO, n=4)] + [L([[0.001, 0], [0.03, 0], [0.042, 0.05], [0.036, 0.05], [0.001, 0.035]], CR, 14, (0.14 + (i % 2) * 0.11, 0.66, -0.08 + (i // 2) * 0.14)) for i in range(4)] + [S(0.06, 0.035, 0.05, -0.2 + i * 0.16, 0.29, 0, ("#f3c9d6", CR, "#ffd9a0")[i % 3], n=8) for i in range(4)], at=(1.05, 1.75), ry=-20, block=[0.7, 0.5], id="tea", shadow=False); q.tap("tea", "Tea", (1.05, 0.2, 1.75), (0.8, 0.8, 0.6), icon="s-tea", stand=[0.75, 1.05], face=20)
    q.quiet([C(0.62, 0.02, 0, 0, 0, LIL, n=30), C(0.54, 0.024, 0, 0, 0, CR, n=30)], at=(-1.45, 1.75)); 
    for i, (x, z, k) in enumerate(((-1.75, 1.8, 1.25), (-1.38, 1.62, 1.0), (-1.12, 1.88, 0.78))): q.quiet([C(0.13, 0.05, 0, 0, 0, "#c25f6e", n=16, r=0.02), L([[0.001, 0], [0.06, 0], [0.12, 0.06], [0.125, 0.12], [0.115, 0.12], [0.105, 0.06], [0.001, 0.02]], "#e0a94e", 22, (0, 0.045, 0)), C(0.1, 0.004, 0, 0.13, 0, "#a8752f", n=20)], at=(x, 0.02, z), sc=k, id=f"bowl{i}")
    q.tap("bowls", "Singing bowls", (-1.45, 0, 1.75), (1.1, 0.45, 0.6), icon="s-bowl", stand=[-1.4, 1.1], face=0)
    q.quiet([S(0.17, 0.08, 0.13, 0, 0, 0, "#8b8792", n=10), S(0.13, 0.06, 0.1, 0.01, 0.13, 0, "#a5a0ab", n=9), S(0.09, 0.05, 0.07, 0, 0.23, 0, "#bdb8c2", n=8), C(0.035, 0.07, 0.24, 0, 0.05, CR, n=9), S(0.014, 0.03, 0.014, 0.24, 0.08, 0.05, "warm", n=6, g="glow"), C(0.03, 0.12, -0.24, 0, 0.03, CR, n=9), S(0.014, 0.03, 0.014, -0.24, 0.13, 0.03, "warm", n=6, g="glow"), H(0.5, 0.24, 0.14, 0.1), H(0.5, -0.24, 0.2, 0.1)], at=(0.05, 2.35))
    # Rugs, tall plants, paper lamps that hang low.
    q.quiet([C(0.85, 0.016, 0, 0, 0, "#d9ccf2", n=36), C(0.74, 0.02, 0, 0, 0, CR, n=36), C(0.44, 0.023, 0, 0, 0, "#d9ccf2", n=30)], at=(1.75, -0.35))
    pl = [L([[0.001, 0], [0.15, 0], [0.2, 0.3], [0.18, 0.3], [0.001, 0.24]], CR, 16)] + [F("leaf", 0.2, 0.75, 0.015, math.sin(i * 2.4) * (0.12 + 0.02 * i), 0.62 + (i % 3) * 0.14, math.cos(i * 2.4) * 0.14, ("#4f9a78", "#6fb58c", "#8cc98f")[i % 3], e=[math.cos(i * 2.4) * 24, 0, -math.sin(i * 2.4) * 30], g="sway") for i in range(9)]
    for x, z in ((-0.95, -2.75), (4.55, -0.75), (-4.55, -0.35)): q.put(pl, at=(x, z), block=[0.4, 0.4], shadow=False)
    q.quiet([z for x, y, zz, k in ((0.75, 2.75, 0.2, 0.75), (-0.8, 2.6, 0.3, 0.9), (-3.0, 2.75, 0.6, 0.9)) for z in move([C(0.008, 1.2, 0, 0.24, 0, WDD, n=4), S(0.3, 0.24, 0.3, 0, -0.24, 0, "#fff1d2", n=16, g="glow")] + [O(0.3 * math.cos(a), 0.007, 0, 0.24 * math.sin(a), 0, WD, n=20, e=[90, 0, 0]) for a in (-0.7, 0, 0.7)] + [H(0.75, 0, 0, 0.1)], x, y, zz, k)], at=(0, 0))
    q.lamps = [{"at": [1.75, 2.3, -0.2], "col": "#ffdcae", "r": 3.4, "always": True}, {"at": [-0.7, 2.4, 0.5], "col": "#ffdcae", "r": 3.0}, {"at": [-3.0, 1.2, -1.4], "col": "#7fe0d0", "r": 2.6}, {"at": [3.85, 1.8, -2.4], "col": "#ffb870", "r": 2.2, "always": True}, {"at": [0.05, 1.8, -2.3], "col": "#ffe6c0", "r": 2.4, "always": True}]
    return {"id": "spa", "name": "Spa", "icon": "drop", "kind": "room", "area": [-4.75, -2.9, 4.75, 2.8], "room": {"w": 10.0, "d": 6.4, "h": 3.6, "wall": "#ece4f4", "wall2": "#e1d6ee", "wallPat": "limewash", "floor": "#ebe2d6", "floor2": "#dccfbf", "floorPat": "marble", "trim": "#fffaf2"},
            "view": {"wide": 3.8}, "arrive": {"start": {"at": [1.6, -0.5]}, "salon": {"at": [1.6, -0.5]}}, "props": q.props, "taps": q.taps, "lamps": q.lamps}


ROOMS = {"cafeup": roof, "bakerykitchen": kitchen, "petgarden": garden, "spa": spa}
if __name__ == "__main__":
    for k in sys.argv[1:] or ROOMS: save(f"{OUT}/{k}.json", ROOMS[k]())
