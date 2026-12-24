"""Short words for shapes, used by holidays.py and kids.py. Every function returns a list of parts (see src/game/types.ts).
Sizes in metres, +x right, y up, +z towards us. Colors are slot letters a to d, one material each, so all of it can be recolored."""
import copy, json, math, os

DATA = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "src", "data")
FIRE = "#ffd98f"
HALO = "#ffb45e"


def rnd(v):
    if isinstance(v, float):
        v = round(v, 3)
        return int(v) if v == int(v) else v
    if isinstance(v, (list, tuple)):
        return [rnd(i) for i in v]
    if isinstance(v, dict):
        return {k: rnd(i) for k, i in v.items() if i is not None}
    return v


def P(s, d, p, c, **k):
    q = {"s": s, "d": list(d)}
    if p and any(p):
        q["p"] = list(p)
    q["c"] = c
    q.update({a: b for a, b in k.items() if b is not None})
    return [q]


def box(w, h, d, x, y, z, c, r=0.01, **k): return P("box", [w, h, d], [x, y, z], c, r=r, **k)
def cyl(a, h, x, y, z, c, top=None, n=None, r=None, **k): return P("cyl", [a, h] + ([top] if top is not None else []), [x, y, z], c, n=n, r=r, **k)
def ball(a, x, y, z, c, b=None, e=None, n=None, d=None, **k): return P("ball", [a, b or a, d or a], [x, y, z], c, n=n, e=e, **k)
def cone(a, h, x, y, z, c, n=None, **k): return P("cone", [a, h], [x, y, z], c, n=n, **k)
def ringt(a, t, x, y, z, c, n=None, arc=None, **k): return P("torus", [a, t] + ([arc] if arc else []), [x, y, z], c, n=n, **k)
def tube(a, pts, c, n=3, shut=False, **k): return P("tube", [a, 1] if shut else [a], None, c, pts=pts, n=n, **k)
def lathe(pts, c, seg=20, p=(0, 0, 0), **k): return P("lathe", [seg], p, c, pts=pts, **k)
def flat(shape, w, h, t, x, y, z, c, n=5, **k): return P("flat", [w, h, t], [x, y, z], c, shape=shape, n=n, **k)
def ribbon(w, pts, c, tip=0, n=10, th=0.004, a=None, b=None, shut=False, **k): return P("ribbon", [w, th] + ([1] if shut else []), None, c, pts=pts, tip=tip, n=n, flare=a, sweep=b, **k)
def swag(pts, R, L, w, n, c, kind="needle", shut=False, **k): return P("swag", [R, L, w] + ([1] if shut else []), None, c, pts=pts, n=n, shape=kind, **k)
def bloom(R, x, y, z, c, H=None, n=14, el=None, w=None, **k): return P("bloom", [R, H or R], [x, y, z], c, n=n, el=el, flare=w, **k)
def cloth(rows, c, th=0.006, shut=False, **k): return P("cloth", [th] + ([1] if shut else []), None, c, pts=[q for r in rows for q in r], n=len(rows[0]), **k)
def halo(a, x, y, z, c=HALO, b=None, **k): return P("halo", [a, b or a], [x, y, z], c, g="halo", n=14, **k)


def move(parts, x=0, y=0, z=0, ry=0, k=1.0, c=None):
    """Copies, scaled, turned about y (any angle) and moved."""
    out = []
    a = math.radians(ry)
    t = lambda q: [(q[0] * math.cos(a) + q[2] * math.sin(a)) * k, q[1] * k, (-q[0] * math.sin(a) + q[2] * math.cos(a)) * k]
    for q in copy.deepcopy(parts):
        if "pts" in q and q["s"] != "lathe":
            q["pts"] = [t(i) for i in q["pts"]]
            q["pts"] = [[i[0] + x, i[1] + y, i[2] + z] for i in q["pts"]]
            if q.get("p") or q.get("e"):
                raise ValueError("a line with its own place cannot be moved")
            if q["s"] == "ribbon" and ry and q.get("tip") in (0, 2) and abs(ry % 180) == 90:
                q["tip"] = 2 - q["tip"]
        else:
            p = t(q.get("p", [0, 0, 0]))
            q["p"] = [p[0] + x, p[1] + y, p[2] + z]
            if ry:
                e = q.get("e", [0, 0, 0])
                q["e"] = [e[0], e[1] + ry, e[2]]
            if q["s"] == "lathe":
                q["pts"] = [[i * k for i in u] for u in q["pts"]]
        if q["s"] == "torus" or q["s"] == "tube":
            q["d"] = [q["d"][0] * k] + ([q["d"][1] * k] + q["d"][2:] if q["s"] == "torus" else q["d"][1:])
        elif q["s"] == "swag":
            q["d"] = [i * k for i in q["d"][:3]] + q["d"][3:]
        elif q["s"] == "fir":
            q["d"] = [q["d"][0] * k, q["d"][1] * k] + q["d"][2:]
        elif q["s"] == "ribbon":
            q["d"] = [q["d"][0] * k, q["d"][1] * k] + q["d"][2:]
        elif q["s"] != "lathe":
            q["d"] = [i * k for i in q["d"]]
        if q.get("r"):
            q["r"] *= k
        if "rep" in q:
            n, *s = q["rep"]
            q["rep"] = [n] + t(s)
        if ry and q.get("mir"):
            raise ValueError("mirrored parts cannot be turned")
        if ry and q.get("ring") or (x or z) and q.get("ring"):
            raise ValueError("rings stay in the middle")
        if c:
            q["c"] = c.get(q["c"], q["c"])
        out.append(q)
    return out


def ring(fn, n, a0=0):
    return sum((fn(2 * math.pi * i / n + a0) for i in range(n)), [])


def hoop(R, n=12, y=0, z=0, sq=1.0):
    """Points of a circle standing up, for wreaths."""
    return [[R * math.sin(2 * math.pi * i / n), y + R * sq * math.cos(2 * math.pi * i / n), z] for i in range(n)]


def disc(R, n=10, y=0):
    return [[R * math.sin(2 * math.pi * i / n), y, R * math.cos(2 * math.pi * i / n)] for i in range(n)]


def drape(w, drop, swags=1, y=0, z=0.05, n=7):
    """A line that hangs in even curves between points at the same height."""
    out = []
    for s in range(swags):
        for i in range(n if s < swags - 1 else n + 1):
            t = i / n
            out.append([-w / 2 + (s + t) * w / swags, y - drop * (1 - (2 * t - 1) ** 2), z])
    return out


def flame(x, y, z, k=1.0, g="glow1", glow=0.09):
    """A candle flame, there only while it burns."""
    return ball(0.0085 * k, x, y, z, FIRE, b=0.022 * k, n=5, g=g) + (halo(glow * k, x, y + 0.02 * k, z + 0.012) if glow else [])


def candle(x, y, z, h, a=0.011, c="b", top=None, k=1.0, g="glow1", glow=0.09, n=8):
    """A taper or pillar with its flame."""
    return cyl(a, h, x, y, z, c, top=top if top is not None else a * 0.8, n=n, r=0.003) + flame(x, y + h - 0.003, z, k, g, glow)


def bow(w, x, y, z, c, tail=None, k=None, f="velvet", seg=9):
    """A tied bow seen from the front, `w` wide, with two tails."""
    t = w * 0.75 if tail is None else tail
    b = k or w * 0.24
    u = w / 2
    loop = [[0.02 * w, 0, 0], [u * 0.45, u * 0.16, b * 0.42], [u * 0.92, u * 0.12, b * 0.34], [u, 0, 0], [u * 0.86, -u * 0.08, -b * 0.18], [u * 0.4, 0, -b * 0.12], [0.02 * w, 0, 0]]
    out = []
    for s in (1, -1):
        out += ribbon(b, [[x + q[0] * s, y + q[1], z + b * 0.3 + q[2]] for q in loop], c, tip=1, n=seg + 3, a=0.45, b=0.45, f=f)
        if t:
            out += ribbon(b * 0.8, [[x + s * 0.01, y, z + b * 0.3], [x + s * w * 0.13, y - t * 0.4, z + b * 0.34], [x + s * w * 0.11, y - t * 0.7, z + b * 0.2], [x + s * w * 0.24, y - t, z + b * 0.22]], c, tip=2, n=seg, a=0.5, f=f)
    return out + ball(b * 0.24, x, y - b * 0.3, z + b * 0.42, c, b=b * 0.3, n=8, f=f)


def present(w, h, d, x, y, z, paper, rib, f=None, rf="velvet", ry=0, tie=True, rw=None):
    """A wrapped box with ribbon round it and a bow on top."""
    r = rw or max(0.012, min(w, d) * 0.09)
    out = box(w, h, d, 0, 0, 0, paper, r=0.006, f=f) + box(r, h + 0.004, d + 0.005, 0, -0.001, 0, rib, r=0, f=rf) + box(w + 0.005, h + 0.003, r, 0, -0.001, 0, rib, r=0, f=rf)
    if tie:
        b = min(w, d) * 0.62
        for a in (35, 145, 215, 325):
            s, q = math.sin(math.radians(a)), math.cos(math.radians(a))
            out += ribbon(r * 1.25, [[0, h, 0], [s * b * 0.3, h + b * 0.24, q * b * 0.3], [s * b * 0.56, h + b * 0.13, q * b * 0.56], [s * b * 0.3, h + 0.012, q * b * 0.3], [0, h + 0.004, 0]], rib, tip=2 if abs(q) > abs(s) else 0, n=7, a=0.6, b=0.6, f=rf)
        out += ball(r * 0.6, 0, h, 0, rib, n=6, f=rf)
    return move(out, x, y, z, ry)


SETS = {}


def colors(name, **ways):
    """A color set; the ways to color it have names, in the order they are shown."""
    SETS[name] = ways


def way(cols, name):
    return list(SETS[cols]).index(name)


class Shop:
    def __init__(self, file, prefix):
        self.items, self.file, self.prefix = [], file, prefix

    def add(self, id, name, cat, place, size, cols, parts, tap="wobble", styles=(), **k):
        d = {"id": self.prefix + id, "name": name, "cat": cat, "styles": list(styles), "place": place, "size": list(size), "cols": cols, "tap": tap}
        d.update({a: b for a, b in k.items() if b is not None})
        d["parts"] = parts
        self.items.append(d)

    def save(self):
        with open(os.path.join(DATA, f"items-{self.file}.json"), "w") as f:
            f.write("[\n" + ",\n".join(json.dumps(rnd(d), separators=(",", ":")) for d in self.items) + "\n]\n")
        used = {d["cols"] for d in self.items}
        with open(os.path.join(DATA, f"colors-{self.file}.json"), "w") as f:
            f.write("{\n" + ",\n".join(f' "{k}": ' + json.dumps(list(v.values())) for k, v in SETS.items() if k in used) + "\n}\n")
        print(self.file, len(self.items), "things", len(used), "color sets")


def surf(x, y, z, w, d):
    return {"x": x, "y": y, "z": z, "w": w, "d": d}
