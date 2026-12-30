"""Small helpers for writing outdoor places. Each returns plain Part data (see src/game/types.ts). Used by tools/town.py."""
import copy, json, math, random


def rnd(v):
    if isinstance(v, float):
        v = round(v, 3)
        return int(v) if v == int(v) else v
    if isinstance(v, (list, tuple)):
        return [rnd(i) for i in v]
    if isinstance(v, dict):
        return {k: rnd(i) for k, i in v.items()}
    return v


def part(s, d, p, c, **k):
    q = {"s": s, "d": list(d), "c": c}
    if p and any(p):
        q["p"] = list(p)
    q.update({a: b for a, b in k.items() if b is not None})
    return q


# Solids: size, then the middle of the bottom, then colour.
def B(w, h, d, x, y, z, c, r=0, **k): return part("box", [w, h, d], [x, y, z], c, r=r, **k)
def C(a, h, x, y, z, c, top=None, n=12, **k): return part("cyl", [a, h] + ([top] if top is not None else []), [x, y, z], c, n=n, **k)
def S(a, b, c_, x, y, z, c, n=12, **k): return part("ball", [a, b, c_], [x, y, z], c, n=n, **k)
def K(a, h, x, y, z, c, n=12, **k): return part("cone", [a, h], [x, y, z], c, n=n, **k)
def O(a, t, x, y, z, c, n=18, arc=None, **k): return part("torus", [a, t] + ([arc] if arc else []), [x, y, z], c, n=n, **k)
def F(shape, w, h, t, x, y, z, c, n=5, **k): return part("flat", [w, h, t], [x, y, z], c, shape=shape, n=n, **k)
def T(a, pts, c, closed=False, n=3, **k): return part("tube", [a, 1] if closed else [a], None, c, pts=[list(q) for q in pts], n=n, **k)
def L(pts, c, seg=16, p=(0, 0, 0), **k): return part("lathe", [seg], p, c, pts=[list(q) for q in pts], **k)
def D(a, b, c_, x, y, z, c, n=18, cut=90, **k): return part("dome", [a, b, c_, cut], [x, y, z], c, n=n, **k)
def H(a, x, y, z, c="#ffcf8a", b=None, n=16, flat=False, **k):
    """A soft glow seen from the front, or a pool of light on the ground."""
    return part("halo", [a, b or a], [x, y, z], c, n=n, g="halo", **({"e": [-90, 0, 0]} if flat else {}), **k)


def move(parts, x=0, y=0, z=0, k=1.0, ry=0, g=None, c=None):
    """Copies of parts moved, scaled and (for whole quarter turns or any angle about y) turned."""
    out = []
    a = math.radians(ry)
    for q in copy.deepcopy(parts):
        p = q.get("p", [0, 0, 0])
        px, py, pz = (i * k for i in p)
        q["p"] = [px * math.cos(a) + pz * math.sin(a) + x, py + y, -px * math.sin(a) + pz * math.cos(a) + z]
        if q["s"] == "dome":
            q["d"] = [i * k for i in q["d"][:3]] + q["d"][3:]
        elif q["s"] == "torus":
            q["d"] = [i * k for i in q["d"][:2]] + q["d"][2:]
        elif q["s"] == "tube":
            q["d"] = [q["d"][0] * k] + q["d"][1:]
        elif q["s"] != "lathe":
            q["d"] = [i * k for i in q["d"]]
        if "pts" in q:
            q["pts"] = [[i * k for i in t] for t in q["pts"]]
        if q.get("r"):
            q["r"] = q["r"] * k
        if "rep" in q:
            n, rx, rY, rz = q["rep"]
            rx, rY, rz = rx * k, rY * k, rz * k
            q["rep"] = [n, rx * math.cos(a) + rz * math.sin(a), rY, -rx * math.sin(a) + rz * math.cos(a)]
        if ry:
            e = q.get("e", [0, 0, 0])
            q["e"] = [e[0], e[1] + ry, e[2]]
        if g is not None:
            q["g"] = g
        if c is not None:
            q["c"] = c
        out.append(q)
    return out


def loop(fn, n):
    return [fn(2 * math.pi * i / n) for i in range(n)]


def heart(t, k=1.0):
    return [k * 0.5 * math.sin(t) ** 3 * 1.02, k * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) / 32, 0]


def sag(x0, y0, z0, x1, y1, z1, drop, n):
    """Points on a hanging string."""
    out = []
    for i in range(n + 1):
        t = i / n
        out.append([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - drop * 4 * t * (1 - t), z0 + (z1 - z0) * t])
    return out


def bulbs(a, b, drop, n, cols=("warm",), size=0.05, cord="dark", halo=True):
    """A string of round bulbs from a to b."""
    pts = sag(*a, *b, drop, n)
    out = [T(0.012, pts, cord, n=2)]
    for i, q in enumerate(pts[1:-1]):
        c = cols[i % len(cols)]
        out.append(S(size, size * 1.15, size, q[0], q[1] - size * 2.2, q[2], c, n=7, g="glow"))
    if halo:
        for i in range(1, n, 2):
            q = pts[i]
            out.append(H(0.42, q[0], q[1] - 0.06, q[2] + 0.03, "#ffb95e" if cols == ("warm",) else cols[(i - 1) % len(cols)], n=10))
    return out


def prop(parts=None, use=None, at=(0, 0), **k):
    q = {}
    if use:
        q["use"] = use
    q["at"] = list(at)
    if "many" in k:
        del q["at"]
    q.update({a: b for a, b in k.items() if b is not None})
    if parts:
        q["parts"] = parts
    return q


BASIC = ("home", "door", "street", "coin", "star", "sun", "sunset", "moon", "spring", "summer", "autumn", "winter", "map", "heart", "seat", "people")


def save(path, place):
    """One prop, tap or ground shape per line, so changes are easy to read. Pictures that are not in basic.ts are in src/ui/art/town.ts, named t-…, or in shops.ts, named s-…"""
    seen = set()
    for t in place["taps"]:
        # The same thing in two seasons is two taps, so each needs its own name.
        if t["id"] in seen:
            t["id"] += "-" + t["season"][0]
        seen.add(t["id"])
        if "icon" in t and t["icon"] not in BASIC and not t["icon"].startswith(("s-", "k-", "h-", "m-", "hp-", "hq-", "cm-", "cb-", "cu-", "x-")):
            t["icon"] = "t-" + t["icon"]
    place = rnd(place)
    lines = []
    for key, v in place.items():
        if key in ("props", "taps", "ground", "lamps", "people") and isinstance(v, list):
            lines.append(json.dumps(key) + ": [\n" + ",\n".join("  " + json.dumps(i, separators=(",", ":")) for i in v) + "\n]")
        else:
            lines.append(json.dumps(key) + ": " + json.dumps(v, separators=(",", ":")))
    open(path, "w").write("{\n" + ",\n".join(lines) + "\n}\n")


R = random.Random(7)
