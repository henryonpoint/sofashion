"""The five shops inside the mall: records, toys, candy, denim and the art shop. Run alone: python3 tools/more_mallshops.py"""
import copy, json, math, os, random
from townkit import *

GOLD = "gold"
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "src", "data", "places")
SOLID = dict(block=False, shadow=False)


class Room:
    """Collects the props and taps of one shop."""
    def __init__(self): self.props, self.taps = [], []
    def add(self, parts, at=(0, 0), **k): self.props.append(prop(parts, at=at, **k))
    def flat(self, parts, at=(0, 0), **k): self.add(parts, at, **{**SOLID, **k})
    def use(self, item, x, z, y=0, **k): self.props.append(prop(use=item, at=(x, y, z) if y else (x, z), **{**(SOLID if y else {}), **k}))
    def tap(self, id, label, icon, at, box, stand, act, **k): self.taps.append({"id": id, "label": label, "icon": icon, "at": list(at), "box": list(box), "stand": list(stand), "act": act, **k})
    def seat(self, id, label, at, box, stand, p, ry=0): self.tap(id, label, "seat", at, box, stand, "sit", seat={"p": list(p), "ry": ry, "pose": "sit"})
    def door(self, x, Z, shop, c, frame, glass="#ffe9bd"):
        """The way back: a glass door with a lit mall behind it and an arrow above."""
        self.flat([B(1.24, 2.5, 0.1, 0, 0, 0, frame), B(1.0, 2.3, 0.12, 0, 0, 0.02, c), B(0.76, 1.9, 0.04, 0, 0.28, 0.07, glass, g="pane"), B(0.05, 0.7, 0.05, -0.36, 0.8, 0.12, GOLD, r=0.02), B(0.8, 0.2, 0.05, 0, 2.55, 0.06, frame, r=0.06), F("tri", 0.15, 0.12, 0.02, 0, 2.65, 0.1, c), B(1.1, 0.014, 0.6, 0, 0, 0.5, c, r=0.005)], at=(x, Z + 0.05))
        self.tap("door", "Back to the mall", "street", [x, 0, Z + 0.1], [1.2, 2.4, 0.4], [x, Z + 0.72], f"go:mall.{shop}")


def cup(r, h, x, y, z, c, inside="ink", n=16): return [C(r * 0.9, h, x, y, z, c, top=r, n=n), C(r * 0.9, 0.006, x, y + h - 0.004, z, inside, n=n)]


def records():
    q = Room(); Z = -3.1; TEAL, RUST, MUST, CREAM, WAL, WALD = "#1f6f78", "#e8613c", "#f2b33d", "#fff0d6", "#a5663c", "#7a4629"
    # back wall: walnut slats, and three broad stripes that run round a corner like on an old hi-fi
    q.flat([B(0.05, 1.05, 0.03, -5.45, 0, 0, WAL, rep=[73, 0.15, 0, 0]), B(11.1, 0.06, 0.07, 0, 1.05, 0.02, WALD), B(11.1, 1.05, 0.015, 0, 0, 0, WALD)], at=(0, Z + 0.03))
    q.flat([B(3.4, 0.14, 0.02, -3.85, y, 0.02, c) for y, c in ((2.96, RUST), (2.8, MUST), (2.64, CREAM))] + [B(0.14, y - 1.1 + 0.14, 0.02, x, 1.1, 0.02, c) for y, x, c in ((2.96, -2.08, RUST), (2.8, -2.24, MUST), (2.64, -2.4, CREAM))], at=(0, Z + 0.03))
    # listening corner: a raised stage with an arch in the left corner
    q.flat([B(3.0, 0.1, 2.2, -4.05, 0, Z + 1.1, "#c23f52", r=0.03), B(3.06, 0.05, 2.26, -4.05, 0, Z + 1.12, WALD)])
    q.flat([F("arch", 2.3, 2.5, 0.05, 0, 1.35, 0.06, "#8f2f4a", n=24), F("arch", 2.0, 2.3, 0.05, 0, 1.25, 0.09, "#c23f52", n=24)] + [B(0.012, 1.7, 0.02, -0.9 + i * 0.15, 0.1, 0.12, "#a33347") for i in range(13)], at=(-4.05, Z))
    for i, (x, c) in enumerate(((-4.75, MUST), (-4.05, "#5fd0c0"), (-3.35, "#ff9dc0"))):
        q.add([B(0.42, 0.6, 0.1, 0, 0, 0, WAL, r=0.03), B(0.34, 0.2, 0.03, 0, 0.34, 0.05, "#2c1f42", r=0.02), C(0.05, 0.03, -0.09, 0.14, 0.05, c, n=14, e=[90, 0, 0]), C(0.035, 0.03, 0.06, 0.14, 0.05, CREAM, n=12, e=[90, 0, 0]), C(0.018, 0.12, 0, 0.66, 0.05, GOLD, n=8, e=[90, 0, 0]),
               O(0.13, 0.016, 0, 0.62, 0.14, "#2c1f42", n=14, arc=180), C(0.062, 0.05, -0.13, 0.57, 0.14, c, n=14, e=[0, 0, 90]), C(0.062, 0.05, 0.18, 0.57, 0.14, c, n=14, e=[0, 0, 90])], at=(x, 1.05, Z + 0.12), id=f"post{i}", **SOLID)
        q.tap(f"listen{i}", "Listen", "s-mx-phones", [x, 1.0, Z + 0.2], [0.6, 0.85, 0.4], [x, Z + 0.95], "listen", face=180)
    # record wall: rows of sleeves on thin ledges
    cols = ["#ff8a5c", "#2f9c92", "#f7d154", "#ff9dc0", "#6a5bd0", "#fff0d6", "#e23d5e", "#79c0f7"]; R_ = random.Random(4); wall = []
    for j, y in enumerate((1.28, 1.76, 2.24)):
        wall.append(B(2.36, 0.025, 0.09, 0, y - 0.03, 0.05, WAL))
        for i in range(5):
            c = cols[(i * 3 + j * 2) % 8]; c2 = cols[(i * 5 + j + 3) % 8]; x = -0.94 + i * 0.47; k = (i + j) % 4
            wall.append(B(0.4, 0.4, 0.012, x, y, 0.04, c))
            wall += [[C(0.13, 0.008, x, y + 0.2, 0.046, c2, n=20, e=[90, 0, 0])], [B(0.4, 0.06, 0.006, x, y + 0.06 + 0.1 * n, 0.048, c2) for n in range(3)], [F("heart", 0.24, 0.22, 0.008, x, y + 0.2, 0.048, c2, n=5)], [F("moon", 0.22, 0.24, 0.008, x, y + 0.19, 0.048, c2, n=6), F("star", 0.08, 0.08, 0.008, x + 0.11, y + 0.3, 0.048, c2, n=1)]][k]
    q.flat(wall, at=(2.5, Z + 0.03))
    # counter below it, with the till and a stack of new records
    q.add([B(2.3, 0.88, 0.55, 0, 0, 0, TEAL, r=0.04), B(2.42, 0.06, 0.66, 0, 0.88, 0, WAL, r=0.02), B(2.2, 0.08, 0.02, 0, 0.62, 0.28, RUST), B(2.2, 0.08, 0.02, 0, 0.5, 0.28, MUST), B(2.2, 0.08, 0.02, 0, 0.38, 0.28, CREAM), B(0.4, 0.17, 0.32, -0.75, 0.94, 0, RUST, r=0.04), B(0.3, 0.14, 0.03, -0.75, 1.09, 0.02, "#2c1f42", r=0.02, e=[-25, 0, 0]), B(0.05, 0.03, 0.04, -0.86, 0.96, 0.17, CREAM, rep=[5, 0.055, 0, 0]), *[B(0.34, 0.012, 0.34, 0.75, 0.94 + k * 0.013, 0, cols[k % 8], e=[0, k * 7 - 20, 0]) for k in range(9)]], at=(2.5, -1.75), block=[2.4, 0.7])
    # the crates she digs through: a long bin on legs; the front crate is filled by the code
    bin_ = lambda x, c: [B(0.62, 0.3, 0.02, x, 0.62, 0.42, c, r=0.01), B(0.62, 0.44, 0.02, x, 0.62, -0.42, c, r=0.01), B(0.02, 0.36, 0.84, x - 0.31, 0.62, 0, c, r=0.01), B(0.02, 0.36, 0.84, x + 0.31, 0.62, 0, c, r=0.01), B(0.6, 0.02, 0.82, x, 0.62, 0, WALD)]
    fill = lambda x: [B(0.42, 0.42, 0.008, x + (k % 3 - 1) * 0.012, 0.64, -0.33 + k * 0.045, cols[(k * 3 + int(x * 7)) % 8], e=[-14, 0, 0]) for k in range(15)]
    q.add([B(2.1, 0.06, 0.92, 0, 0.54, 0, WAL, r=0.02), B(2.0, 0.1, 0.84, 0, 0.44, 0, WALD)] + [C(0.025, 0.46, x, 0, z, GOLD, top=0.04, n=10) for x in (-0.9, 0, 0.9) for z in (-0.34, 0.34)] + bin_(-0.68, RUST) + bin_(0, MUST) + bin_(0.68, "#5fd0c0") + fill(-0.68) + fill(0.68) + [B(0.2, 0.1, 0.012, x, 0.7, 0.44, CREAM, r=0.01) for x in (-0.68, 0, 0.68)] + [C(0.03, 0.006, x, 0.75, 0.45, "#2c1f42", n=12, e=[90, 0, 0]) for x in (-0.68, 0, 0.68)], at=(-0.75, -0.55), block=[2.1, 0.95])
    q.tap("dig", "Flip records", "s-mx-sleeve", [-0.75, 0.5, -0.5], [2.1, 0.7, 1.0], [-0.75, -1.45], "dig", face=0)
    # the turntable stand and two big speakers
    q.add([B(1.0, 0.5, 0.6, 0, 0.12, 0, WAL, r=0.02), B(0.94, 0.42, 0.02, 0, 0.16, 0.3, WALD), *[B(0.012, 0.36, 0.3, -0.42 + k * 0.045, 0.19, 0.17, cols[k % 8]) for k in range(20)], *[C(0.02, 0.13, x, 0, z, GOLD, n=8) for x in (-0.42, 0.42) for z in (-0.22, 0.22)],
           B(0.86, 0.1, 0.52, 0, 0.64, 0, CREAM, r=0.03), C(0.21, 0.02, -0.12, 0.74, 0, "#d8d2e0", n=36), C(0.04, 0.05, 0.3, 0.74, -0.14, GOLD, n=14), C(0.03, 0.02, 0.32, 0.74, 0.16, RUST, n=12), C(0.03, 0.02, 0.22, 0.74, 0.19, MUST, n=12)], at=(1.35, 0.45), block=[1.05, 0.65])
    q.tap("spin", "Turntable", "s-mx-record", [1.35, 0.55, 0.45], [1.0, 0.5, 0.7], [1.35, 1.25], "spin", face=180)
    for i, (x, z, ry) in enumerate(((-2.55, -0.75, 18), (4.9, 0.55, -62))):
        q.props.append(prop([B(0.62, 1.2, 0.46, 0, 0, 0, WAL, r=0.03), B(0.54, 1.1, 0.02, 0, 0.05, 0.225, "#33243f"), O(0.17, 0.022, 0, 0.36, 0.24, GOLD, n=26), C(0.165, 0.02, 0, 0.36, 0.235, RUST, n=26, e=[90, 0, 0]), D(0.07, 0.03, 0.07, 0, 0.36, 0.25, MUST, n=14, e=[90, 0, 0]), O(0.11, 0.018, 0, 0.78, 0.24, GOLD, n=22), C(0.105, 0.02, 0, 0.78, 0.235, MUST, n=22, e=[90, 0, 0]), D(0.045, 0.02, 0.045, 0, 0.78, 0.25, RUST, n=12, e=[90, 0, 0]), C(0.04, 0.02, 0, 1.02, 0.235, CREAM, n=14, e=[90, 0, 0])], at=(x, z), ry=ry, id=f"box{i}", block=[0.7, 0.6]))
        q.tap(f"boom{i}", "Turn it up", "s-notes", [x, 0.3, z], [0.7, 1.0, 0.6], [x + (0.8 if i == 0 else -0.8), z + 0.75], "boom")
    # dance floor: a giant record as a rug
    q.flat([C(1.45, 0.008, 0, 0, 0, "#33243f", n=52), O(1.2, 0.012, 0, 0.004, 0, "#4d3a5c", n=52, e=[90, 0, 0]), O(0.95, 0.012, 0, 0.004, 0, "#4d3a5c", n=46, e=[90, 0, 0]), O(0.7, 0.012, 0, 0.004, 0, "#4d3a5c", n=40, e=[90, 0, 0]), C(0.5, 0.012, 0, 0, 0, RUST, n=36), C(0.3, 0.014, 0, 0, 0, MUST, n=30), C(0.06, 0.016, 0, 0, 0, CREAM, n=14)], at=(-1.1, 1.35))
    # poster wall between the arch and the sleeves
    for i, (it, x, y) in enumerate((("poster-tangerines", -1.5, 2.5), ("poster-comets", -0.68, 2.5), ("poster-volt", 0.06, 2.36))):
        q.props.append(prop(use=it, at=(x, y, Z + 0.03), **SOLID))
    q.tap("posters", "Posters", "s-mx-poster", [-0.65, 1.35, Z + 0.1], [2.2, 1.3, 0.3], [-0.65, -1.95], "posters", face=180)
    # neon over the door side and small things that answer
    q.flat([O(0.34, 0.022, 0, 0, 0, "#ff5a7a", n=30, g="neon"), O(0.24, 0.014, 0, 0, 0, "#ffc94d", n=26, g="neon"), O(0.13, 0.018, 0, 0, 0, "#5fe0d0", n=20, g="neon"), H(0.75, 0, 0, -0.02, "#ff7a8f")], at=(-4.05, 2.98, Z + 0.16), id="neon")
    q.tap("neon", "Neon", "s-mx-record", [-4.05, 2.5, Z + 0.2], [0.8, 0.8, 0.3], [-4.05, -1.3], "neon")
    q.use("lava-lamp", 1.62, -1.75, 0.94, id="lava"); q.tap("lava", "Lava lamp", "s-mx-lava", [1.62, 0.94, -1.75], [0.35, 0.5, 0.35], [0.95, -1.75], "lava")
    q.use("guitar", 5.0, -1.6, id="guitar", ry=-60); q.tap("strum", "Guitar", "s-guitar", [5.0, 0, -1.6], [0.6, 1.2, 0.6], [4.35, -1.35], "strum")
    q.use("pouf", -4.75, 0.35); q.use("monstera", -5.0, -0.55); q.use("pouf", -3.35, 0.95, col=1)
    q.seat("pouf1", "Sit down", [-4.75, 0, 0.35], [0.7, 0.5, 0.7], [-4.0, 0.6], [-4.75, 0.38, 0.35], 40); q.seat("pouf2", "Sit down", [-3.35, 0, 0.95], [0.7, 0.5, 0.7], [-2.75, 1.4], [-3.35, 0.38, 0.95], 20)
    q.door(4.55, Z, "records", RUST, CREAM)
    # lamps on long cords, like stacked records
    for x, z in ((-1.2, 0.2), (1.35, 0.3)): q.flat([C(0.008, 0.9, 0, 0, 0, "ink", n=6), D(0.24, 0.17, 0.24, 0, -0.14, 0, RUST if x < 0 else MUST, n=22), S(0.07, 0.07, 0.07, 0, -0.12, 0, "warm", n=10, g="glow"), H(0.5, 0, -0.1, 0.05, "#ffcf8a")], at=(x, 2.75, z))
    return {"id": "records", "name": "Records", "icon": "s-mx-record", "kind": "room", "area": [-5.25, -2.75, 5.25, 2.85], "room": {"w": 11.2, "d": 6.2, "h": 3.65, "wall": TEAL, "wall2": "#25808a", "wallPat": "plain", "floor": "#c98a57", "floor2": "#b5753f", "floorPat": "herringbone", "trim": WAL}, "view": {"wide": 3.8},
            "arrive": {"start": {"at": [4.2, -1.9]}}, "props": q.props, "taps": q.taps, "lamps": [{"at": [-0.75, 2.4, -0.4], "r": 3.6, "col": "#ffd39a"}, {"at": [1.6, 2.5, 0.5], "r": 3.4, "col": "#ffd39a"}, {"at": [-4.05, 2.4, -1.6], "r": 3.2, "col": "#ff9d9a"}, {"at": [3.6, 2.6, -1.4], "r": 3.4, "col": "#ffe0b0"}]}


# ---------- her own plush: five shapes, each plain, with a bow, a scarf or a flower crown ----------
# colors: a the fabric, b the second fabric, c the extra, d the thread and the little bead eyes
def _pair(q): return [q, {**copy.deepcopy(q), "p": [-q["p"][0]] + q["p"][1:], **({"e": [q["e"][0], -q["e"][1], -q["e"][2]]} if "e" in q else {})}]
def _s(a, b, c_, x, y, z, c, n=12, **k): return S(a, b, c_, x, y, z, c, n=n, f="plush", **k)
def plush_shapes():
    eyes = lambda x, y, z: _pair(S(0.013, 0.013, 0.009, x, y, z, "d", n=7, f="gloss"))
    bear = [_s(.135, .145, .12, 0, 0, 0, "a", 14), _s(.085, .1, .03, 0, .04, .1, "b"), _s(.118, .105, .105, 0, .235, .01, "a", 14), _s(.052, .038, .036, 0, .258, .098, "b", 10), S(.018, .012, .014, 0, .298, .13, "d", n=7)] + eyes(.046, .335, .1) + sum((_pair(q) for q in (_s(.044, .042, .026, .09, .385, 0, "a", 10), _s(.027, .026, .012, .09, .401, .021, "b", 8), _s(.05, .088, .05, .14, .1, .045, "a", 10, e=[-30, 0, 32]), _s(.058, .055, .09, .088, 0, .13, "a", 10), _s(.036, .036, .014, .088, .019, .21, "b", 8))), [])
    bunny = [_s(.115, .135, .105, 0, 0, 0, "a", 14), _s(.07, .09, .025, 0, .045, .09, "b"), _s(.1, .096, .092, 0, .225, .01, "a", 14), S(.013, .009, .012, 0, .305, .1, "d", n=7), _s(.045, .045, .04, 0, .04, -.115, "b", 9)] + eyes(.04, .325, .088) + sum((_pair(q) for q in (_s(.034, .125, .02, .055, .37, -.01, "a", 10, e=[-6, 0, -14]), _s(.019, .092, .009, .058, .4, .011, "b", 8, e=[-6, 0, -14]), _s(.05, .046, .085, .075, 0, .11, "a", 10), _s(.038, .078, .04, .112, .085, .045, "a", 10, e=[-26, 0, 26]))), [])
    cat = [_s(.12, .15, .11, 0, 0, 0, "a", 14), _s(.07, .095, .025, 0, .05, .094, "b"), _s(.122, .1, .1, 0, .245, .01, "a", 14), _s(.036, .026, .026, 0, .285, .1, "b", 9), S(.012, .009, .01, 0, .316, .125, "d", n=7), T(.028, [[.08, .05, -.09], [.19, .05, -.06], [.225, .13, -.01], [.2, .21, .02]], "a", n=5, f="plush")] + eyes(.052, .335, .098) + sum((_pair(q) for q in (K(.05, .095, .078, .4, 0, "a", n=8, f="plush", e=[0, 0, -16]), K(.028, .06, .08, .409, .022, "b", n=6, f="plush", e=[0, 0, -16]), _s(.04, .085, .042, .062, .01, .1, "a", 10, e=[-10, 0, 0]), _s(.036, .024, .044, .066, 0, .13, "b", 9))), [])
    whale = [_s(.2, .15, .155, .02, .01, 0, "a", 16), _s(.178, .1, .14, .035, 0, .006, "b", 14), _s(.075, .07, .05, -.185, .1, 0, "a", 10, e=[0, 0, -35]), T(.012, [[.05, .305, 0], [.05, .35, 0], [.095, .378, 0], [.115, .35, 0]], "b", n=4), T(.012, [[.05, .305, 0], [.05, .35, 0], [.005, .378, 0], [-.015, .35, 0]], "b", n=4), S(.013, .013, .009, .15, .165, .1, "d", n=7, f="gloss"), S(.013, .013, .009, .15, .165, -.1, "d", n=7, f="gloss")] + [_s(.075, .02, .045, -.265, .2, z, "a", 10, e=[0, r, -30]) for z, r in ((.05, 35), (-.05, -35))] + [_s(.05, .014, .075, .03, .06, z, "a", 9, e=[r, 0, 0]) for z, r in ((.165, 28), (-.165, -28))]
    duck = [_s(.15, .12, .17, 0, 0, 0, "a", 15), _s(.105, .1, .1, 0, .2, .06, "a", 14), S(.052, .016, .05, 0, .275, .165, "b", n=10, f="velvet"), _s(.06, .035, .07, 0, .13, -.17, "a", 9, e=[35, 0, 0])] + eyes(.045, .325, .14) + sum((_pair(q) for q in (_s(.03, .07, .105, .14, .09, -.01, "a", 10, e=[-12, 0, -8]), S(.05, .013, .06, .062, 0, .15, "b", n=9, f="velvet"))), [])
    return {"bear": (bear, .24, .085, .01, .43, .0, [.46, .45, .4]), "bunny": (bunny, .235, .075, .01, .4, .01, [.36, .62, .36]), "cat": (cat, .25, .085, .01, .43, .0, [.48, .5, .34]), "whale": (whale, .215, .15, .0, .31, .0, [.56, .4, .42]), "duck": (duck, .215, .085, .05, .395, .06, [.38, .42, .5])}


def plush_items():
    out = []; names = {"bear": "Bear", "bunny": "Bunny", "cat": "Cat", "whale": "Whale", "duck": "Duck"}
    for id, (body, ny, nr, nz, ty, tz, size) in plush_shapes().items():
        front = nz + nr + (.028 if id != "whale" else 0); wh = id == "whale"
        bow = [F("bow", .15, .11, .04, .05 if wh else 0, ny + .09 if wh else ny - .005, .1 if wh else front, "c", n=5, f="velvet", **({"e": [-40, 0, 0]} if wh else {})), S(.018, .018, .016, .05 if wh else 0, ny + .072 if wh else ny - .022, .118 if wh else front + .02, "c", n=7, f="velvet")]
        scarf = [O(.152, .024, .06, .16, 0, "c", n=18, e=[0, 90, 0], f="boucle"), B(.055, .13, .022, .06, .1, .172, "c", r=.008, f="boucle", e=[-8, 0, 10])] if wh else [O(nr + .012, .026, 0, ny, nz, "c", n=16, e=[90, 0, 0], f="boucle"), B(.05, .13, .02, .045, ny - .13, front + .012, "c", r=.008, f="boucle", e=[-12, 0, 12])]
        r_ = .07; crown = [q for i in range(7) for a in [math.tau * i / 7] for q in (F("flower", .058, .058, .02, (.05 if wh else 0) + math.sin(a) * r_, ty - .012, tz + math.cos(a) * r_, "c" if i % 2 else "b", n=2, e=[-55, math.degrees(a), 0]), S(.009, .009, .009, (.05 if wh else 0) + math.sin(a) * (r_ + .006), ty - .008, tz + math.cos(a) * (r_ + .006), "d", n=6))] + [O(r_, .008, .05 if wh else 0, ty - .02, tz, "#7da06a", n=14, e=[90, 0, 0])]
        for ex, more, nm in (("", [], ""), ("-bow", bow, " with a bow"), ("-scarf", scarf, " in a scarf"), ("-crown", crown, " in a flower crown")):
            out.append({"id": f"own-plush-{id}{ex}", "name": names[id] + nm, "cat": "small", "styles": [], "place": "small", "size": size, "cols": "own-soft", "tap": "wobble", "parts": body + more})
    return out


SOFT = [["#e9c9a6", "#fff3e2", "#c96a7e", "#4a3328"], ["#f0b6c2", "#fff0ee", "#7c9a86", "#5a3a48"], ["#b9c7e6", "#f8f6ff", "#e0a04c", "#3a3f5a"], ["#b7c9a8", "#f9f4e2", "#d9795c", "#3f4a38"], ["#cdb7e6", "#fff4fb", "#f0c04e", "#4a3a5e"], ["#8a5f4c", "#efd3b4", "#4f9a92", "#2f201c"]]


def dump(name, data):
    lines = ",\n".join(json.dumps(rnd(i), separators=(",", ":")) for i in data) if isinstance(data, list) else None
    open(os.path.join(ROOT, "..", name), "w").write(f"[\n{lines}\n]\n" if lines else json.dumps(data, separators=(",", ":")) + "\n")


def toys():
    q = Room(); Z = -3.0; LIL, LILD, CR, PLUM, TER, SAGE = "#c9b6e6", "#a78fd0", "#fff6ea", "#5a3a6e", "#e08a6a", "#a9bf9c"; pl = lambda k, ex="": f"own-plush-{k}{ex}"
    # a wall of round-topped niches, a scalloped edge above, and a long shelf of plush
    def niche(x, w, h, c, c2): return [F("arch", w + .16, h + .1, .05, x, h / 2 + .56, .03, CR, n=20), F("arch", w, h, .05, x, h / 2 + .56, .05, c, n=20), B(w + .22, .07, .42, x, .5, .2, CR, r=.02), B(w - .1, .5, .3, x, 0, .17, c2, r=.03)]
    q.flat(niche(-4.05, 1.3, 2.1, "#f3c7cf", "#e9aebb") + niche(-2.55, 1.3, 2.1, "#cfe0c4", SAGE) + niche(-1.05, 1.3, 2.1, "#f7dca6", "#eec681") + [B(1.12, .04, .3, x, 1.42, .2, CR, r=.01) for x in (-4.05, -2.55, -1.05)] + [B(.03, .09, .16, x + s * .4, 1.33, .13, GOLD) for x in (-4.05, -2.55, -1.05) for s in (-1, 1)], at=(0, Z))
    q.flat([C(.25, .03, -5.1 + i * .5, 3.2, .02, CR if i % 2 else "#f3c7cf", n=20, e=[90, 0, 0]) for i in range(21)] + [B(10.5, .2, .05, 0, 3.32, .03, CR)], at=(0, Z))
    show = ((-4.35, .57, "bear", "-bow", 1), (-3.75, .57, "bunny", "", 0), (-4.05, 1.46, "whale", "-crown", 2), (-2.85, .57, "duck", "-scarf", 0), (-2.25, .57, "cat", "", 3), (-2.55, 1.46, "bunny", "-crown", 4), (-1.35, .57, "whale", "", 5), (-.75, .57, "bear", "-scarf", 3), (-1.05, 1.46, "cat", "-bow", 1))
    for i, (x, y, k, ex, c) in enumerate(show): q.use(pl(k, ex), x, Z + .22, y, col=c, id=f"toy{i}", sc=1.05)
    for i, x in enumerate((-4.05, -2.55, -1.05)): q.tap(f"shelf{i}", "Hug one", "s-hug", [x, .6, Z + .25], [1.3, 1.7, .5], [x, Z + .95], "hug", face=180)
    # fabric rolls in a tall frame
    rolls = [("#f0b6c2", "plush"), ("#fff0dc", "boucle"), ("#e08a6a", "gingham"), ("#a9bf9c", "velvet"), ("#c9b6e6", "dots"), ("#6f9fc4", "plaid"), ("#ecc04f", "stripe"), ("#8a5a36", "leopard"), ("#d95d78", "floral")]
    q.add([B(.06, 2.3, .5, sx * .8, 0, 0, CR, r=.01) for sx in (-1, 1)] + [B(1.66, .05, .5, 0, y, 0, CR, r=.01) for y in (.12, .84, 1.56, 2.28)] + [p for i, (c, f) in enumerate(rolls) for x, y in [(-.5 + (i % 3) * .5, .4 + (i // 3) * .72)] for p in (C(.17, .46, x, y - .23 + .08, .02, c, n=18, e=[90, 0, 0], f=f), C(.05, .5, x, y - .25 + .08, .02, "#d9b48a", n=10, e=[90, 0, 0]))], at=(1.05, Z + .3), id="rolls", block=[1.7, .55])
    q.tap("rolls", "Fabrics", "s-mx-fabric", [1.05, .2, Z + .4], [1.6, 2.0, .5], [1.05, Z + 1.15], "rolls", face=180)
    # the stuffing machine: a glass drum full of fluff on a round brass-trimmed base
    q.add([C(.52, .75, 0, 0, 0, TER, n=30, r=.03), O(.52, .03, 0, .74, 0, GOLD, n=30, e=[90, 0, 0]), C(.4, .02, 0, 1.95, 0, GOLD, n=26), D(.4, .24, .4, 0, 1.96, 0, TER, n=24), S(.06, .06, .06, 0, 2.2, 0, GOLD, n=10), F("heart", .3, .27, .04, 0, .4, .51, CR, n=8), C(.055, .3, .5, .62, .25, GOLD, n=12, e=[0, 0, 62]), C(.075, .06, .7, .55, .25, PLUM, n=12, e=[0, 0, 62])] + [S(.17, .15, .17, math.sin(a) * r, .74 + y, math.cos(a) * r, CR, n=8, f="boucle") for a, r, y in ((0, .2, 0), (1.3, .2, .02), (2.6, .2, 0), (3.9, .2, .03), (5.2, .2, 0), (.7, .1, .2), (2.8, .13, .22), (4.6, .12, .25))] + [C(.42, 1.2, 0, .75, 0, "#e8f4ff", n=30, g="glass")], at=(2.75, Z + .85), block=[1.05, 1.0], id="fluff")
    q.tap("fluff", "Fluff machine", "s-cloud", [2.75, .2, Z + .85], [1.0, 2.0, 1.0], [2.4, Z + 1.75], "fluff", face=160)
    # the making table, in the middle
    q.add([B(2.3, .07, .95, 0, .8, 0, "#efcfa2", r=.03, f="woodx"), B(2.1, .12, .8, 0, .68, 0, LILD)] + [C(.05, .7, x, 0, z, CR, top=.07, n=12) for x in (-1.0, 1.0) for z in (-.36, .36)] + [B(1.1, .012, .7, .12, .87, .02, "#8fc0b4", r=.02), *[B(.012, .003, .66, -.34 + i * .1, .882, .02, "#b7dcd3") for i in range(10)], *[C(.045, .09, -1.0 + (i % 3) * .13, .87, -.3 + (i // 3) * .15, c, n=12) for i, c in enumerate(("#d95d78", "#ecc04f", "#6f9fc4", "#a9bf9c", "#c9b6e6", "#e08a6a"))], *[C(.052, .012, -1.0 + (i % 3) * .13, y, -.3 + (i // 3) * .15, "#fff6ea", n=12) for i in range(6) for y in (.87, .955)], C(.13, .1, -.86, .87, .22, TER, top=.16, n=16), *[S(.022, .012, .022, -.86 + a, .965, .22 + b, c, n=8) for a, b, c in ((-.07, .02, CR), (.05, .05, "#d95d78"), (.0, -.06, "#ecc04f"), (.07, -.03, "#6f9fc4"))]], at=(0, .55), block=[2.35, 1.0])
    q.tap("make", "Make a plush", "s-mx-bear", [.1, .55, .55], [2.2, .8, 1.0], [.1, -.4], "make", face=0)
    # the sewing machine at the end of the table
    q.add([B(.34, .05, .2, 0, 0, 0, PLUM, r=.02), B(.07, .24, .13, .13, .04, 0, PLUM, r=.025), B(.33, .09, .12, 0, .23, 0, PLUM, r=.03), B(.06, .12, .1, -.13, .14, 0, PLUM, r=.02), C(.07, .03, .165, .2, 0, GOLD, n=16, e=[0, 0, 90]), C(.006, .07, -.13, .07, 0, "metal", n=6), C(.028, .06, .05, .32, 0, "#d95d78", n=10), F("heart", .05, .045, .01, .02, .275, .062, GOLD, n=4)], at=(.93, .87, .5), id="sewer", ry=-14, **SOLID)
    q.tap("sewer", "Sewing machine", "s-mx-needle", [.93, .87, .5], [.4, .45, .4], [1.55, .75], "sewer", face=-90)
    # a mobile of moons and clouds that turns, and paper lanterns
    q.flat([C(.008, .5, 0, .18, 0, GOLD, n=6), O(.52, .014, 0, .18, 0, GOLD, n=30, e=[90, 0, 0])] + [p for i in range(6) for a in [math.tau * i / 6] for x, z in [(math.sin(a) * .52, math.cos(a) * .52)] for p in (C(.004, .3 + (i % 2) * .14, x, -.12 - (i % 2) * .14, z, GOLD, n=4), F(("cloud", "star", "moon")[i % 3], .2, .17, .05, x, -.18 - (i % 2) * .14, z, ("#fff6ea", "#ecc04f", "#f0b6c2")[i % 3], n=4))], at=(0, 2.72, .35), id="mobile")
    q.tap("mobile", "Mobile", "s-moon", [0, 2.2, .35], [1.1, .6, 1.1], [-1.55, .9], "mobile")
    # soft corner: a bear big enough to sit on, under a round window
    q.flat([C(1.05, .012, 0, 0, 0, "#f0b6c2", n=44), C(.85, .016, 0, 0, 0, CR, n=40)], at=(-4.1, .95)); q.use("nook-big-bear", -4.45, .75, ry=38, sc=1.05)
    q.seat("bigbear", "Sit with the bear", [-4.45, 0, .75], [1.0, 1.0, 1.0], [-3.55, 1.35], [-4.22, .3, 1.02], 38)
    # the counter for boxes and ribbon
    q.add([B(1.5, .86, .55, 0, 0, 0, CR, r=.05), *[F("half", .3, .26, .02, -.6 + i * .3, .74, .285, ("#f0b6c2", LILD)[i % 2], n=10, e=[0, 0, 180]) for i in range(5)], B(1.6, .06, .64, 0, .86, 0, "#efcfa2", r=.02, f="woodx"), B(.34, .24, .28, -.45, .92, 0, "#f0b6c2", r=.01), B(.36, .06, .3, -.45, 1.15, 0, PLUM, r=.01), F("bow", .2, .13, .05, -.45, 1.25, .02, "#ecc04f", n=5), *[C(.07, .05, .15 + i * .2, .92, 0, c, n=14, e=[90, 0, 0]) for i, c in enumerate(("#d95d78", "#6f9fc4", "#ecc04f"))]], at=(4.55, .5), ry=-90, block=[.65, 1.6])
    q.tap("ribbon", "Ribbons", "s-bow", [4.5, .8, .5], [.6, .6, 1.4], [3.85, .75], "ribbon", face=90)
    q.door(4.35, Z, "toys", "#8a6fc0", CR)
    for x, z, c in ((-2.55, .1, "#f0b6c2"), (2.5, .3, "#a9bf9c")): q.flat([C(.006, .7, 0, .3, 0, GOLD, n=5), S(.27, .23, .27, 0, -.16, 0, "warm", n=16, g="glow"), *[O(.27 * math.cos(a), .008, 0, .07 + .23 * math.sin(a), 0, c, n=22, e=[90, 0, 0]) for a in (-.9, -.45, 0, .45, .9)], H(.62, 0, .05, .1, "#ffcf9a")], at=(x, 2.62, z))
    return {"id": "toys", "name": "Plush studio", "icon": "s-mx-bear", "kind": "room", "area": [-5.0, -2.4, 5.0, 2.8], "room": {"w": 10.6, "d": 6, "h": 3.55, "wall": LIL, "wall2": "#d8c8ef", "wallPat": "wide", "floor": "#fbeedd", "floor2": "#ecd3dc", "floorPat": "checker", "trim": CR}, "view": {"wide": 3.8},
            "arrive": {"start": {"at": [4.0, -1.7]}}, "props": q.props, "taps": q.taps, "lamps": [{"at": [-2.55, 2.3, .1], "r": 3.6, "col": "#ffd9b0"}, {"at": [2.5, 2.3, .3], "r": 3.6, "col": "#ffd9b0"}, {"at": [0, 2.5, .8], "r": 3.0, "col": "#fff0d8"}]}


def lolly(x, z, h, r, c, c2, y=0, n=20): return [C(.022, h, x, y, z, "#fffaf2", n=8), C(r, .07, x, y + h, z - .035 + .0, c, n=n, e=[90, 0, 0])] + [O(r * k, .018, x, y + h + .035, z + .036, c2, n=16) for k in (.78, .46)] + [S(r * .14, r * .14, .02, x, y + h + .035 - r * .14, z + .036, c2, n=8)]


CANDY = [("#ff5a7a", "#ffd34d", "#4fc3b0", "#6fa8f5"), ("#ff3f6f", "#ff8fb0"), ("#ffd34d", "#ff9d4d"), ("#7ed957", "#b7f07a"), ("#b57bff", "#ff8fd0", "#fff0f6"), ("#ffffff", "#ff4f5f"), ("#7a4630", "#a96a45"), ("#4fd0e0", "#ff7ac0")]


def candy():
    q = Room(); Z = -3.0; RED, MINT, WH, PINK, INK = "#e8384f", "#8fe0cf", "#fffaf2", "#ff9dbd", "#46243f"; R_ = random.Random(9)
    # red and white stripes behind a wall of giant jars, in three tall round-topped bays
    def jar(x, y, z, r, h, cs, k, n=14, balls=6):
        o = [C(r, h, x, y, z, "#e4f6ff", n=n, g="glass"), C(r * 1.04, .03, x, y + h, z, RED if k % 2 else "#2fa79a", n=12), S(r * .2, r * .2, r * .2, x, y + h + .02, z, GOLD, n=6), C(r * .93, h * .5, x, y + .012, z, cs[0], n=11)]
        for i in range(balls):
            a = R_.random() * 6.28; d = math.sqrt(R_.random()) * r * .72; s_ = r * .2; yy = y + h * .48 + (1 - d / r) * r * .3; p = (x + math.sin(a) * d, yy, z + math.cos(a) * d); c = cs[i % len(cs)]
            o.append([S(s_, s_, s_, *p, c, n=7), F("heart", s_ * 2.2, s_ * 2, s_, p[0], p[1] + s_, p[2], c, n=2), F("star", s_ * 2.4, s_ * 2.4, s_, p[0], p[1] + s_, p[2], c, n=1), S(s_ * 1.3, s_ * .8, s_ * .8, *p, c, n=7), S(s_ * 1.3, s_ * .8, s_ * .8, *p, c, n=7), S(s_, s_, s_, *p, c, n=7), B(s_ * 1.7, s_ * 1.5, s_ * 1.7, *p, c, r=.004, e=[0, a * 57, 0]), O(s_ * .8, s_ * .38, p[0], p[1] + s_, p[2], c, n=7)][k])
        return o
    for b, (x0, c) in enumerate(((-3.3, "#ffc2d4"), (-.95, "#b8ece0"), (1.4, "#ffe29a"))):
        q.flat([F("arch", 2.16, 3.05, .05, 0, 1.62, .03, WH, n=16), F("arch", 1.98, 2.92, .05, 0, 1.55, .05, c, n=16)] + [B(1.96, .05, .4, 0, y, .22, WH, r=.015) for y in (.86, 1.66)] + [B(2.06, .82, .4, 0, 0, .2, RED if b != 1 else "#2fa79a", r=.03), B(1.8, .6, .02, 0, .11, .405, WH), *[B(.1, .6, .022, -.82 + i * .234, .11, .408, RED if b != 1 else "#2fa79a") for i in range(8)]] + [p for i in range(6) for p in jar(-.64 + (i % 3) * .64, .91 if i < 3 else 1.71, .22, .22 if i < 3 else .19, .5 if i < 3 else .42, CANDY[(i + b * 3) % 8], (i + b * 3) % 8)], at=(x0, Z))
        q.tap(f"jars{b}", "Taste one", "s-mx-candy", [x0, .9, Z + .3], [1.9, 1.5, .5], [x0, Z + 1.0], "taste", face=180)
    # awning of stripes and a neon lollipop
    q.flat([F("half", .5, .42, .04, -4.75 + i * .5, 3.42, .1, WH if i % 2 else RED, n=5, e=[0, 0, 180]) for i in range(20)] + [B(10, .14, .16, 0, 3.4, .08, WH)], at=(0, Z))
    q.flat([O(.3, .022, 0, 0, 0, "#ff5a9a", n=28, g="neon"), O(.18, .018, 0, 0, 0, "#ffd34d", n=22, g="neon"), O(.07, .016, 0, 0, 0, "#5fe0d0", n=14, g="neon"), T(.018, [[0, -.31, 0], [0, -.75, 0]], "#fff0f6", n=2, g="neon"), H(.7, 0, -.1, -.02, "#ff7ab0")], at=(4.0 - 1.18, 2.35, Z + .08), id="neon"); q.tap("neon", "Neon", "s-mx-lolly", [2.82, 1.6, Z + .15], [.6, 1.2, .3], [2.82, Z + .9], "neon", face=180)
    # the pick and mix counter: a horseshoe of jars round a brass scale
    base = [B(2.5, .8, .95, 0, 0, 0, WH, r=.06), B(2.6, .06, 1.05, 0, .8, 0, "#2fa79a", r=.025), *[C(.075, .012, -1.05 + i * .3, .28 + (i % 2) * .22, .478, (RED, PINK, "#ffd34d", MINT)[i % 4], n=16, e=[90, 0, 0]) for i in range(8)], *[B(.62, .2, .42, s * .82, .86, -.24, WH, r=.02) for s in (-1, 1)]]
    for i in range(8):
        s = -1 if i < 4 else 1; j = i % 4; x = s * (.68 + (j % 2) * .3 - .0); back = j < 2; base += jar(x, 1.06 if back else .86, -.24 if back else .22, .135, .27, CANDY[i], i, n=14, balls=7)
    base += [C(.2, .04, 0, .86, .12, GOLD, n=26), C(.03, .1, 0, .9, .12, GOLD, n=10), B(.3, .26, .1, 0, .9, -.16, RED, r=.04), C(.105, .02, 0, 1.03 - .01, -.105, WH, n=24, e=[90, 0, 0]), *[B(.008, .02, .006, math.sin(a) * .085, 1.02 + math.cos(a) * .085 - .01, -.09, INK, e=[0, 0, -math.degrees(a)]) for a in [-2 + k * .5 for k in range(9)]]]
    q.add(base, at=(-.6, -.2), block=[2.55, 1.05]); q.flat([C(.19, .018, 0, 0, 0, GOLD, n=30), O(.19, .012, 0, .018, 0, GOLD, n=30, e=[90, 0, 0])], at=(-.6, .985, -.08), id="pan"); q.flat([B(.012, .075, .006, 0, 0, 0, RED)], at=(-.6, 1.02, -.285), id="needle")
    q.tap("mix", "Pick and mix", "s-mx-bag", [-.6, .75, -.2], [2.5, .75, 1.0], [-.6, -1.2], "mix", face=0)
    # cotton candy machine
    q.add([B(.75, .62, .6, 0, 0, 0, PINK, r=.06), B(.6, .3, .02, 0, .14, .3, WH, r=.01), F("heart", .2, .18, .02, 0, .3, .315, RED, n=5), C(.4, .16, 0, .62, 0, "#e9e4f2", top=.46, n=30), C(.09, .12, 0, .68, 0, GOLD, n=16), O(.46, .02, 0, .78, 0, RED, n=30, e=[90, 0, 0])] + [B(.03, .9, .03, s * .36, .62, -.26, WH) for s in (-1, 1)] + move(prop_awn(.95, RED, WH), 0, 1.5, 0) + [C(.012, .3, -.3, .62, .25, WH, n=6), S(.1, .11, .1, -.3, .9, .25, "#ffc2d8", n=9, f="boucle")], at=(-4.05, .1), ry=24, block=[.9, .8], id="floss")
    q.tap("floss", "Cotton candy", "s-mx-floss", [-4.05, .4, .1], [.9, 1.3, .8], [-3.2, .65], "floss", face=-110)
    # chocolate fountain on a round table
    q.add([C(.42, .04, 0, .72, 0, WH, n=30), C(.05, .7, 0, .02, 0, GOLD, n=12), C(.26, .03, 0, 0, 0, GOLD, n=22), C(.24, .08, 0, .76, 0, "#d8d4e4", top=.28, n=26), C(.25, .02, 0, .82, 0, "#6b3a26", n=26), C(.05, .42, 0, .82, 0, "#6b3a26", n=12), D(.2, .09, .2, 0, .98, 0, "#7a4630", n=20), D(.14, .08, .14, 0, 1.12, 0, "#7a4630", n=18), S(.05, .05, .05, 0, 1.2, 0, "#8f5638", n=10), *[S(.035, .04, .035, .33 * math.sin(a), .76, .33 * math.cos(a), "#e8384f", n=8) for a in (0, .5, 1.0, 5.8, 5.3)]], at=(1.9, .75), block=[.8, .8], id="choc")
    q.tap("choc", "Chocolate", "s-choc", [1.9, .7, .75], [.8, .7, .8], [1.9, 1.6], "choc", face=180)
    # lollipop garden by the door, a gum machine and two stools
    q.add(lolly(0, 0, 1.45, .3, RED, WH) + lolly(-.42, .15, 1.0, .22, "#2fa79a", WH) + lolly(.36, .2, .8, .18, "#ffd34d", RED) + [C(.5, .14, 0, 0, .06, PINK, n=26, r=.02), C(.46, .02, 0, .135, .06, "#fff0f6", n=26)], at=(4.35, .35), id="lollies", block=[.9, .8]); q.tap("lollies", "Lollipops", "s-mx-lolly", [4.35, .2, .4], [1.0, 1.6, .7], [3.5, .75], "lollies", face=90)
    q.use("gumball", -4.5, -1.35, id="gum"); q.tap("gum", "Gumballs", "s-cherry", [-4.5, 0, -1.35], [.6, 1.3, .6], [-3.95, -1.0], "gum", face=-90)
    for i, x in enumerate((-1.1, -.1)): q.add([C(.18, .06, 0, .46, 0, (PINK, MINT)[i], n=22, r=.02), O(.18, .012, 0, .47, 0, GOLD, n=22, e=[90, 0, 0]), C(.025, .46, 0, 0, 0, GOLD, n=10), C(.17, .025, 0, 0, 0, GOLD, n=20)], at=(x - .0, 1.35)); q.seat(f"stool{i}", "Sit down", [x, 0, 1.35], [.5, .6, .5], [x + (.55 if i else -.55), 1.75], [x, .52, 1.35], 0)
    q.door(4.0, Z, "candy", RED, WH)
    for x, z in ((-.6, .1), (-3.2, -.4), (1.75, -.4)): q.flat([C(.007, .75, 0, .2, 0, GOLD, n=5), S(.17, .17, .17, 0, -.12, 0, "warm", n=14, g="glow"), K(.1, .16, .27, -.03, 0, PINK, n=10, e=[0, 0, 90]), K(.1, .16, -.27, -.03, 0, PINK, n=10, e=[0, 0, -90]), H(.5, 0, .05, .05, "#ffd0b0")], at=(x, 2.72, z))
    return {"id": "candy", "name": "Candy bar", "icon": "s-mx-candy", "kind": "room", "area": [-4.75, -2.4, 4.75, 2.8], "room": {"w": 10, "d": 6, "h": 3.6, "wall": "#fff3ee", "wall2": "#ff9fb2", "wallPat": "stripe", "floor": "#fffaf4", "floor2": "#c4ebe1", "floorPat": "terrazzo", "trim": WH}, "view": {"wide": 3.8},
            "arrive": {"start": {"at": [3.75, -1.75]}}, "props": q.props, "taps": q.taps, "lamps": [{"at": [x, 2.3, z], "r": 3.5, "col": "#ffe0c0"} for x, z in ((-.6, .1), (-3.2, -.4), (1.75, -.4))]}


def prop_awn(w, c, c2): return [B(w / 6, .05, .75, -w / 2 + w / 12 + i * w / 6, 0, .08, c if i % 2 else c2, r=.01, e=[14, 0, 0]) for i in range(6)] + [F("half", w / 6, .13, .02, -w / 2 + w / 12 + i * w / 6, -.07, .45, c if i % 2 else c2, n=6, e=[0, 0, 180]) for i in range(6)]


def tee(x, y, z, c, c2, kind, s=1.0):
    """A folded-flat garment on a hanger, seen from the side it hangs on."""
    o = [C(.005, .07, x, y - .06, z, GOLD, n=6)]
    if kind == "jeans": return o + [B(.05, .06, .3, x, y - .12, z, c, r=.015), B(.05, .72, .13, x, y - .82, z - .08, c, r=.018), B(.05, .72, .13, x, y - .82, z + .08, c, r=.018), B(.054, .035, .135, x, y - .83, z - .08, c2, r=.012), B(.054, .035, .135, x, y - .83, z + .08, c2, r=.012)]
    h = .62 if kind == "coat" else .5
    return o + [B(.085, h, .36, x, y - .1 - h, z, c, r=.035), B(.07, h * .75, .1, x, y - .1 - h * .8, z - .21, c, r=.03, e=[-9, 0, 0]), B(.07, h * .75, .1, x, y - .1 - h * .8, z + .21, c, r=.03, e=[9, 0, 0]), B(.09, .05, .16, x, y - .12, z, c2, r=.02), B(.09, .04, .33, x, y - .1 - h, z, c2, r=.012)]


def denim():
    q = Room(); Z = -3.1; NAVY, BLUE, MID, SKY, YEL, WH, ORG, MINT = "#26375f", "#3f5f9a", "#6f93c4", "#b9d2ea", "#ffd33d", "#fbf7ef", "#ff7a45", "#8fdcc6"; JE = [NAVY, BLUE, MID, SKY, "#1f2536", "#e9e4d8"]
    # painted court lines on the floor
    q.flat([C(1.62, .006, 0, 0, 0, WH, n=56), C(1.55, .008, 0, 0, 0, "#f3a06c", n=56), B(10.2, .007, .07, 0, 0, 0, WH)], at=(0, .55)); q.flat([B(.07, .007, 5.7, -5.0, 0, -.1, WH), B(.07, .007, 5.7, 5.0, 0, -.1, WH), B(10.0, .007, .07, 0, 0, -2.6, WH)], at=(0, 0))
    # a denim wall: big stitched patches in five washes
    pat = []
    for i in range(8):
        for j in range(3): x = -4.65 + i * 1.33; pat += [B(1.31, 1.02, .02, x, .06 + j * 1.05, .012, JE[(i * 2 + j * 3) % 4], r=.004), *[B(.07, .012, .006, x - .55 + n * .157, 1.0 + j * 1.05, .024, "#f0b45a") for n in range(8)]]
    q.flat(pat, at=(0, Z))
    # rack one: jackets and tees; rack two: jeans
    def rack(L, kinds, cs): return [C(.022, 1.72, s * L / 2, 0, 0, YEL, n=10) for s in (-1, 1)] + [B(.05, .05, .52, s * L / 2, 0, 0, YEL, r=.02) for s in (-1, 1)] + [C(.02, L, 0, 1.7 - L / 2, 0, YEL, n=10, e=[0, 0, 90])] + [p for i in range(9) for p in tee(-L / 2 + .16 + i * (L - .32) / 8, 1.7, 0, *cs[i % len(cs)], kinds[i % len(kinds)])]
    q.add(rack(1.7, ["coat", "tee", "tee"], [(BLUE, YEL), (WH, ORG), (ORG, WH), (NAVY, SKY), (MINT, WH), (YEL, NAVY), (SKY, WH), ("#ef6a8f", WH)]), at=(-4.05, -2.35), block=[1.8, .5], id="rack0"); q.add(rack(1.5, ["jeans"], [(BLUE, SKY), (NAVY, MID), (SKY, WH), ("#e9e4d8", "#cfc6b4"), (MID, SKY), ("#1f2536", "#3b4560")]), at=(-2.15, -2.4), block=[1.6, .5], id="rack1")
    q.tap("jackets", "Jackets", "s-mx-jacket", [-4.05, .4, -2.35], [1.7, 1.4, .6], [-4.05, -1.5], "rack", face=180); q.tap("jeans", "Jeans", "s-mx-jeans", [-2.15, .4, -2.4], [1.5, 1.4, .6], [-2.15, -1.5], "rack", face=180)
    # sneaker wall over cubbies of folded denim
    def shoe(x, y, z, c, c2): return [B(.13, .045, .3, x, y, z, WH, r=.02), B(.12, .09, .27, x, y + .04, z - .005, c, r=.04), B(.115, .1, .12, x, y + .1, z - .07, c, r=.03), B(.06, .015, .1, x, y + .125, z + .03, c2, r=.006), B(.125, .03, .06, x, y + .045, z + .12, c2, r=.015)]
    shoes = [(ORG, WH), (NAVY, YEL), (MINT, WH), (YEL, NAVY), (WH, ORG), ("#ef6a8f", WH), (SKY, NAVY), ("#1f2536", ORG)]
    q.flat([B(1.95, .95, .42, 0, 0, .22, WH, r=.02), *[B(.42, .37, .02, -.71 + i * .475, .07 + j * .43, .43, NAVY) for i in range(4) for j in range(2)], *[B(.36, .055, .1, -.71 + i * .475, .08 + j * .43 + n * .062, .42, JE[(i * 3 + j + n) % 6], r=.02) for i in range(4) for j in range(2) for n in range(4)], *[B(1.9, .035, .3, 0, y, .16, YEL, r=.01) for y in (1.3, 1.75, 2.2)]] + [p for i in range(12) for p in shoe(-.72 + (i % 4) * .48 + (i // 4 % 2) * .0, 1.335 + (i // 4) * .45, .17, *shoes[(i * 3) % 8])] + [p for i in range(3) for p in shoe(-.5 + i * .5, .95, .2, *shoes[(i * 2 + 1) % 8])], at=(-.1, Z))
    q.tap("shoes", "Sneakers", "s-mx-sneaker", [-.1, .9, Z + .25], [1.9, 1.7, .5], [-.1, -1.75], "rack", face=180)
    # a tall mirror in a frame of light tubes
    q.use("full-mirror", 1.75, Z + .35, id="mirror") if False else q.flat([B(1.0, 2.15, .06, 0, .12, .04, NAVY, r=.03), B(.84, 1.98, .02, 0, .2, .075, "#d5e9f5", g="pane"), *[B(.03, 2.05, .03, s * .53, .16, .08, "#fff3cf", g="neon") for s in (-1, 1)], B(.09, 1.2, .004, -.2, .6, .088, "#f2fafe", e=[0, 0, -14]), B(.04, 1.2, .004, -.06, .6, .088, "#f2fafe", e=[0, 0, -14])], at=(1.62, Z)); q.tap("mirror", "Mirror", "s-mx-mirror", [1.62, .2, Z + .15], [1.0, 2.0, .3], [1.62, -1.95], "mirror", face=0)
    # the paint wall, with cans on the floor
    q.flat([B(1.4, 2.0, .05, 0, .45, .03, WH, r=.01), *[B(1.4, .012, .006, 0, .7 + i * .25, .056, "#e6dfd2") for i in range(7)]], at=(2.98 - .02, Z)); q.add([p for i, (x, z, c) in enumerate(((-.4, .02, ORG), (-.2, .08, MINT), (.02, 0, YEL), (.24, .07, "#ef6a8f"), (.44, 0, BLUE))) for p in (C(.06, .19, x, 0, z, c, n=14), C(.045, .03, x, .19, z, WH, n=12), C(.02, .03, x, .22, z, c, n=8))], at=(2.96, Z + .38), block=[1.0, .2]); q.tap("paint", "Paint wall", "s-mx-spray", [2.96, .5, Z + .15], [1.4, 1.7, .4], [2.96, -1.85], "paint", face=180)
    # the dye vat under its hoist
    q.add([C(.52, .6, 0, 0, 0, YEL, top=.58, n=34), O(.58, .035, 0, .6, 0, WH, n=34, e=[90, 0, 0]), O(.545, .02, 0, .2, 0, WH, n=34, e=[90, 0, 0]), *[C(.045, 2.42, s * .86, 0, -.12, NAVY, n=12) for s in (-1, 1)], *[C(.13, .04, s * .86, 0, -.12, NAVY, n=16) for s in (-1, 1)], B(1.86, .09, .12, 0, 2.38, -.12, NAVY, r=.03), O(.09, .025, .0, 2.32, -.02, YEL, n=18), *[B(.012, .1, .1, -.7 + i * .2, 2.385, -.12, YEL if i % 2 else NAVY) for i in range(8)]], at=(0, .4), block=[1.2, 1.0], id="vat")
    q.add([p for i, c in enumerate((BLUE, "#ef6a8f", MINT, ORG, "#8a6fc0")) for x, z in [(-.36 + (i % 3) * .34 + (i // 3) * .17, (i // 3) * .32)] for p in (C(.13, .24, x, 0, z, WH, top=.15, n=18), C(.135, .012, x, .225, z, c, n=18), B(.09, .1, .012, x, .07, z + .142, c, r=.01))], at=(1.3, .85), block=[1.0, .7], id="cans")
    q.tap("make", "Customize", "scissors", [0, .5, .4], [1.7, 1.7, .9], [-1.05, .75], "make", face=60)
    # a little quarter pipe with a board on it
    q.add([B(1.5, .06, 1.5, 0, 0, 0, NAVY, r=.02)] + [B(1.42, .05, .2, 0, .06 + .62 * (1 - math.cos(a)) - .0, .6 - i * .165, MINT if i % 2 else "#a6e6d4", e=[math.degrees(a) * .95, 0, 0], r=.008) for i in range(8) for a in [i / 7 * 1.05]] + [B(1.5, .06, .28, 0, .42, -.72, YEL, r=.02), C(.025, 1.5, 0, .49 - .75, -.57, WH, n=10, e=[0, 0, 90]), B(1.46, .42, .04, 0, 0, -.8, NAVY)], at=(-3.75, .75), block=[1.6, 1.6], id="ramp")
    q.flat([B(.2, .022, .5, 0, .05, 0, ORG, r=.01), B(.2, .02, .16, 0, .068, -.3, ORG, r=.01, e=[18, 0, 0]), B(.2, .02, .16, 0, .055, .3, ORG, r=.01, e=[-18, 0, 0]), B(.05, .004, .34, 0, .072, 0, YEL), *[C(.028, .035, sx * .075, .028 - .0, sz * .22, WH, n=12, e=[0, 0, 90]) for sx in (-1, 1) for sz in (-1, 1)]], at=(-3.75, .07, 1.2), id="board"); q.tap("skate", "Skateboard", "s-mx-board", [-3.75, .05, .85], [1.4, .7, 1.3], [-2.65, 1.45], "skate", face=-90)
    # boombox on a crate, and a bench to lace up on
    q.add([B(.75, .45, .45, 0, 0, 0, ORG, r=.02), *[B(.7, .03, .46, 0, .08 + i * .13, 0, "#d95f2e") for i in range(3)]], at=(4.45, .1), ry=-62, block=[.6, .7]); q.flat([B(.72, .34, .2, 0, 0, 0, MINT, r=.035), *[p for s in (-1, 1) for p in (C(.115, .02, s * .22, .17, .1, NAVY, n=22, e=[90, 0, 0]), C(.06, .03, s * .22, .17, .1, YEL, n=16, e=[90, 0, 0]))], B(.16, .1, .02, 0, .16, .1, WH, r=.01), *[C(.016, .02, -.06 + i * .04, .08, .1, (YEL, ORG, WH, NAVY)[i], n=8, e=[90, 0, 0]) for i in range(4)], T(.016, [[-.28, .33, 0], [-.28, .46, 0], [.28, .46, 0], [.28, .33, 0]], NAVY, n=8)], at=(4.45, .45, .1), ry=-62, id="boom"); q.tap("boom", "Boombox", "s-notes", [4.45, .4, .1], [.6, .6, .7], [3.7, .4], "boom", face=90)
    q.add([B(1.3, .1, .42, 0, .4, 0, BLUE, r=.04), B(1.3, .012, .4, 0, .5, 0, MID, r=.005), *[B(.08, .4, .36, s * .5, 0, 0, YEL, r=.02) for s in (-1, 1)]], at=(3.35, 1.75), ry=-24, block=[1.2, .5]); q.seat("bench", "Sit down", [3.35, 0, 1.75], [1.2, .6, .5], [2.5, 1.35], [3.35, .5, 1.75], -24)
    q.door(4.35, Z, "denim", ORG, WH)
    for x in (-2.8, 0, 2.6): q.flat([C(.008, .5, 0, .3, 0, NAVY, n=5), C(.3, .2, 0, .1, 0, NAVY, top=.1, n=22), C(.26, .02, 0, .09, 0, "warm", n=20, g="glow"), H(.6, 0, .05, .05, "#ffe0a8")], at=(x, 2.75, .2))
    return {"id": "denim", "name": "Denim lab", "icon": "s-mx-jeans", "kind": "room", "area": [-4.85, -2.5, 4.85, 2.8], "room": {"w": 10.2, "d": 6.2, "h": 3.55, "wall": "#dfe9ee", "wall2": "#cfdde6", "wallPat": "plain", "floor": "#e98d58", "floor2": "#e08350", "floorPat": "planks", "trim": YEL}, "view": {"wide": 3.8},
            "arrive": {"start": {"at": [4.1, -1.75]}}, "props": q.props, "taps": q.taps, "lamps": [{"at": [x, 2.5, .3], "r": 3.7, "col": "#ffe6bf"} for x in (-2.8, 0, 2.6)]}


def art_items():
    fr = [B(.05, .9, .034, s * .335, -.45, .017, "a", r=.006, f="woody") for s in (-1, 1)] + [B(.62, .05, .034, 0, y, .017, "a", r=.006, f="woody") for y in (-.45, .4)] + [B(.008, .81, .004, s * .306, -.405, .033, "b", r=0) for s in (-1, 1)] + [B(.62, .008, .004, 0, y, .033, "b", r=0) for y in (-.405, .397)]
    return [{"id": f"own-art-{i}", "name": f"My painting {i}", "cat": "wall", "styles": [], "place": "wall", "size": [.72, .9, .036], "cols": "own-frame", "tap": "wobble", "parts": [{**B(.63, .81, .006, 0, -.405, .014, "#ffffff"), "g": "mine", "r": 0}] + fr} for i in range(1, 7)]


FRAMES = [["#c99a62", "#e2bd8a"], ["#d9a33f", "#f4d27c"], ["#fbf7ef", "#e2d8c6"], ["#2c2833", "#5a5466"], ["#e9849c", "#f7bcc8"], ["#2f6fb8", "#7fb0e4"]]


def artshop():
    q = Room(); Z = -3.0; GRN, GRND, CR, VER, ULT, LEM, PNK, WOOD = "#2f7560", "#245c4c", "#fff5e4", "#f0523c", "#3454c8", "#ffd23f", "#ff9db8", "#d3a067"
    # a salon wall: small pictures in all kinds of frames, from floor to ceiling
    def pic(x, y, w, h, fc, bg, *inner): return [B(w + .1, h + .1, .04, x, y - h / 2 - .05, .02, fc, r=.012), B(w, h, .012, x, y - h / 2, .036, bg)] + [{**i, "p": [o[0] + x, o[1] + y, o[2] + .05]} for i in inner for o in [i.get("p", [0, 0, 0])]]
    f = lambda k, w, h, x, y, c, **e: F(k, w, h, .008, x, y, 0, c, n=8, **e); d = lambda r, x, y, c: C(r, .008, x, y, 0, c, n=22, e=[90, 0, 0])
    q.flat(pic(-4.2, 2.45, .7, .85, GOLD, "#fbe3c8", d(.2, 0, .1, VER), B(.7, .22, .008, 0, -.42, 0, ULT), B(.7, .12, .01, 0, -.42, 0, "#6f8be8")) + pic(-3.25, 2.55, .9, .62, CR, "#bfe3ee", f("cloud", .4, .22, -.15, .08, "#ffffff"), f("cloud", .3, .16, .24, -.05, "#ffffff"), B(.9, .14, .009, 0, -.31, 0, "#7cc04f"))
           + pic(-2.3, 2.42, .62, .8, VER, "#2b2466", f("moon", .3, .34, 0, .1, "#ffe9a8"), *[d(.014, (i * 37 % 50 - 25) / 100, (i * 53 % 70 - 35) / 100, "#fff3c4") for i in range(9)]) + pic(-4.15, 1.4, .8, .62, ULT, "#ffd9de", f("flower", .28, .28, -.2, .02, VER), f("flower", .24, .24, .08, -.1, LEM), f("flower", .22, .22, .22, .13, "#ffffff"))
           + pic(-3.25, 1.6, .62, .82, "#2c2833", CR, *[B(.2, .2, .008, -.2 + (i % 3) * .2, -.3 + (i // 3) * .2, 0, (VER, LEM, ULT, PNK, GRN, "#ffb347", "#6fd0c8", CR)[(i * 5) % 8]) for i in range(9)]) + pic(-2.35, 1.45, .68, .68, GOLD, "#f7bcc8", f("heart", .42, .4, 0, 0, VER), f("heart", .22, .2, 0, .0, PNK)), at=(0, Z))
    q.tap("salon", "Paintings", "s-mx-frame", [-3.25, 1.0, Z + .1], [2.7, 1.9, .3], [-3.0, -1.9], "salon", face=180)
    # her own gallery, under a neon squiggle
    q.flat([B(2.5, 2.35, .03, 0, .72, .012, "#f7dcc4", r=.01), B(2.58, .05, .05, 0, .68, .02, GOLD), B(2.58, .05, .05, 0, 3.06, .02, GOLD)], at=(.05, Z))
    for i in range(6): q.props.append(prop(use=f"own-art-{i + 1}", at=(.05 - .8 + (i % 3) * .8, 2.45 - (i // 3) * 1.12, Z + .03), col=(1, 2, 5, 4, 0, 3)[i], id=f"gal{i}", **SOLID))
    q.tap("gallery", "My gallery", "star", [.05, .9, Z + .1], [2.4, 2.0, .3], [.05, -1.8], "gallery", face=180)
    # pigments: a rainbow of jars and tubs
    HUE = ["#e23b3b", "#ff7f3f", "#ffcf33", "#7cc04f", "#1f8f6b", "#5fd0c8", "#3f8fe0", "#2b3fa8", "#8a5bd0", "#e86fc0"]
    q.flat([B(1.75, 2.6, .05, 0, .35, .02, WOOD), *[B(.05, 2.6, .32, s * .86, .35, .16, WOOD, r=.01) for s in (-1, 1)], *[B(1.72, .04, .32, 0, y, .16, WOOD, r=.008) for y in (.35, .9, 1.4, 1.9, 2.4, 2.92)]] + [p for r in range(4) for i in range(6) for x, y, c in [(-.68 + i * .272, .94 + r * .5, HUE[(i + r * 2) % 10])] for p in ((C(.09, .22, x, y, .16, c, n=14), C(.075, .05, x, y + .22, .16, CR, n=12)) if r % 2 else (C(.1, .1, x, y, .16, CR, top=.11, n=14), D(.1, .13, .1, x, y + .1, .16, c, n=12)))] + [B(.13, .36, .24, -.72 + i * .16, .39, .16, HUE[(i * 3) % 10], r=.01) for i in range(10)], at=(2.45, Z))
    q.tap("pigments", "Pigments", "s-mx-paints", [2.45, .7, Z + .2], [1.7, 2.2, .4], [2.45, -1.85], "pigments", face=180)
    # the easel, in a puddle of colors
    q.flat([F("cloud", 1.7, 1.2, .006, 0, .004, 0, ULT, n=8, e=[-90, 0, 0]), F("cloud", 1.1, .8, .008, .55, .005, .25, LEM, n=8, e=[-90, 40, 0]), F("cloud", .9, .7, .009, -.7, .006, .2, VER, n=8, e=[-90, 0, 0]), F("cloud", .5, .4, .01, .1, .007, .5, PNK, n=7, e=[-90, 0, 0])], at=(1.1, .55))
    q.add([C(.026, 2.2, s * .36, 0, .0, WOOD, n=10, e=[0, 0, s * 7]) for s in (-1, 1)] + [C(.026, 2.05, 0, 0, -.4, WOOD, n=10, e=[12, 0, 0]), B(.96, .05, .12, 0, .86, .05, WOOD, r=.012), B(.7, .045, .04, 0, 1.98, -.03, WOOD, r=.01), B(.12, .07, .06, 0, 1.95, .02, WOOD, r=.01), B(.82, 1.02, .035, 0, .92, .02, "#e8dcc6")], at=(1.1, .4), block=[1.0, .7], id="easel")
    q.tap("paint", "Paint", "s-mx-brush", [1.1, .8, .45], [1.0, 1.2, .4], [.3, .8], "paint", face=60)
    # a trolley with brushes and a palette
    q.add([B(.6, .04, .42, 0, y, 0, LEM, r=.015) for y in (.2, .5, .8)] + [C(.016, .84, x, .04, z, LEM, n=8) for x in (-.28, .28) for z in (-.19, .19)] + [C(.075, .15, -.18, .84, -.05, ULT, n=16), C(.065, .13, .0, .84, -.09, PNK, n=16)] + [p for i in range(8) for x, z, a in [(-.18 + math.sin(i * 1.7) * .03 if i < 5 else math.sin(i * 1.7) * .03, (-.05 if i < 5 else -.09) + math.cos(i * 1.7) * .03, i * 41)] for p in (C(.007, .24, x, .9, z, WOOD, n=5, e=[math.cos(a) * 9, 0, math.sin(a) * 9]), S(.013, .03, .013, x, 1.12, z, HUE[i], n=6))] + [C(.17, .014, .1, .84, .09, WOOD, n=24)] + [S(.028, .014, .028, .1 + math.sin(a) * .11, .85, .09 + math.cos(a) * .11, HUE[i * 2 % 10], n=8) for i, a in enumerate((0, .9, 1.8, 2.7, 3.6, 4.5))] + [C(.06, .1, -.16 + i * .16, .54, .02, HUE[i * 3], n=12) for i in range(3)] + [B(.4, .16, .3, 0, .24, 0, VER, r=.02)], at=(2.05, .45), block=[.6, .4])
    # a giant tube of paint that squirts
    q.add([C(.55, .02, 0, 0, .06, VER, n=36), S(.36, .2, .34, 0, -.04, .02, VER, n=20), S(.2, .16, .2, .02, .12, 0, VER, n=16), C(.12, .02, .5, 0, .5, VER, n=18), C(.08, .02, -.55, 0, .42, VER, n=16)], at=(-4.1, -.9), block=[1.0, .9]); q.flat([B(.62, 1.0, .1, 0, .72, 0, CR, r=.03), C(.3, .9, 0, -.12, 0, CR, n=26, top=.3), C(.302, .34, 0, .1, 0, VER, n=26), C(.17, .1, 0, -.22, 0, "#d9d2e2", n=20, top=.28), C(.12, .16, 0, -.36, 0, "#d9d2e2", n=18), B(.7, .1, .13, 0, 1.68, 0, "#d9d2e2", r=.03)], at=(-4.1, .62, -.95), id="tube", ry=12)
    q.tap("tube", "Giant tube", "s-mx-tube", [-4.1, .4, -.9], [1.0, 1.6, .9], [-3.2, -.45], "tube", face=-110)
    # the potter's wheel
    q.add([C(.36, .06, 0, .5, 0, WOOD, n=28), C(.1, .5, 0, 0, 0, "#8d93a6", n=14), C(.36, .06, 0, .06, 0, "#8d93a6", n=26), B(1.0, .06, .5, 0, .44, -.34, GRND, r=.02), *[B(.06, .44, .4, s * .45, 0, -.34, GRND, r=.015) for s in (-1, 1)], C(.12, .15, .36, .5, -.38, PNK, n=16)], at=(-3.7, .85), block=[1.1, 1.0]); q.tap("clay", "Clay wheel", "s-mx-vase", [-3.7, .45, .85], [.8, .7, .8], [-3.7, 1.75], "clay", face=180)
    # a velvet seat for whoever sits for a portrait
    q.add([C(.42, .34, 0, .06, 0, VER, n=32, r=.05, f="velvet"), C(.44, .1, 0, .4, 0, VER, n=32, r=.045, f="velvet"), O(.42, .014, 0, .1, 0, GOLD, n=32, e=[90, 0, 0])], at=(-1.7, .25), block=[.8, .8]); q.seat("pouf", "Sit for a portrait", [-1.7, 0, .25], [.8, .6, .8], [-1.75, 1.1], [-1.7, .5, .25], 35)
    q.door(4.12, Z, "artshop", VER, CR)
    for x, z, c in ((-1.45, 1.0, LEM), (1.1, 1.3, VER), (3.3, 1.0, ULT)): q.flat([C(.008, .6, 0, .3, 0, GOLD, n=5), K(.3, .3, 0, 0, 0, c, n=26), S(.1, .1, .1, 0, -.06, 0, "warm", n=12, g="glow"), H(.6, 0, .0, .05, "#ffe0a8")], at=(x, 3.0, z))
    return {"id": "artshop", "name": "Art shop", "icon": "s-mx-brush", "kind": "room", "area": [-4.6, -2.4, 4.6, 2.8], "room": {"w": 9.8, "d": 6, "h": 3.55, "wall": GRN, "wall2": "#3a836d", "wallPat": "wide", "floor": "#f3d6b4", "floor2": "#e3b98d", "floorPat": "planks", "trim": CR}, "view": {"wide": 3.8},
            "arrive": {"start": {"at": [3.85, -1.75]}}, "props": q.props, "taps": q.taps, "lamps": [{"at": [x, 2.4, z], "r": 3.6, "col": "#ffe6c4"} for x, z in ((-2.4, .6), (1.1, 1.2), (3.3, .6))]}


def slim(props):
    """Small round and soft things get fewer faces: at this size nobody sees the difference, and there are hundreds."""
    for q in props:
        for p in q.get("parts", []):
            if p["s"] == "cyl" and 16 <= p.get("n", 0) <= 22 and max(p["d"][0], (p["d"] + [0, 0])[2]) <= .27: p["n"] = 15 if p["d"][0] > .1 else 12
            if p["s"] == "cyl" and p["d"][1] <= .02 and p.get("n", 0) > 22: p["r"] = p["d"][1] / 2; p["n"] = round(p["n"] * .8)
            if p["s"] == "box" and .02 < p.get("r", 0) <= .03 and max(p["d"]) <= .5: p["r"] = .02
    return props


ROOMS = [records, toys, candy, denim, artshop]
if __name__ == "__main__":
    dump("items-own.json", plush_items() + art_items()); dump("colors-own.json", {"own-soft": SOFT, "own-frame": FRAMES})
    for d in ROOMS:
        r = d(); slim(r["props"]); save(os.path.join(ROOT, f"{r['id']}.json"), r); print(r["id"], os.path.getsize(os.path.join(ROOT, f"{r['id']}.json")))
