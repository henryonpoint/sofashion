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


ROOMS = {"cafeup": roof}
if __name__ == "__main__":
    for k in sys.argv[1:] or ROOMS: save(f"{OUT}/{k}.json", ROOMS[k]())
