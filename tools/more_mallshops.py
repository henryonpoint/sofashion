"""The five shops inside the mall: records, toys, candy, denim and the art shop. Run alone: python3 tools/more_mallshops.py"""
import math, os, random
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


ROOMS = [records]
if __name__ == "__main__":
    for d in ROOMS:
        r = d(); save(os.path.join(ROOT, f"{r['id']}.json"), r); print(r["id"], os.path.getsize(os.path.join(ROOT, f"{r['id']}.json")))
