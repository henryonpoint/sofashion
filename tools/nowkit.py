"""Small helpers for making furniture out of parts. Used by tools/now.py. Metres; +z is the front; y is the foot of a part unless said otherwise.
Color letters mean the same everywhere, so she can repaint each part of a piece: a main cloth or body, b legs, frame or base, c accents (cushions, handles, trim), d the extra (top, throw, bedding). One material per letter. #hex only for tiny things."""
import copy, math, random

ITEMS = []
BRASS, CHROME, PAPER = '#cda75f', '#d9dde1', '#f4ead6'


def flat(l):
    if isinstance(l, dict): l = [l]
    out = []
    for q in l:
        if isinstance(q, (list, tuple)): out += flat(q)
        elif q: out.append(q)
    return out


def _r(v): return round(v, 4) + 0.0


def part(s, d, x=0, y=0, z=0, c='a', f=None, **k):
    q = {'s': s, 'd': [_r(v) for v in d]}
    if x or y or z: q['p'] = [_r(x), _r(y), _r(z)]
    q['c'] = c
    if f: q['f'] = f
    q.update({a: b for a, b in k.items() if b is not None})
    return q


def box(w, h, d, x=0, y=0, z=0, c='a', f=None, r=0.015, **k): return part('box', [w, h, d], x, y, z, c, f, r=r, **k)
def cyl(a, h, x=0, y=0, z=0, c='a', f=None, top=None, r=None, **k): return part('cyl', [a, h] + ([top] if top is not None else []), x, y, z, c, f, r=r, **k)
def orb(a, b=None, d=None, x=0, y=0, z=0, c='a', f=None, **k):
    """A ball by its middle."""
    b = a if b is None else b; d = a if d is None else d
    return part('ball', [a, b, d], x, y - b, z, c, f, **k)
def cone(a, h, x=0, y=0, z=0, c='a', f=None, **k): return part('cone', [a, h], x, y, z, c, f, **k)
def cap(a, h, x=0, y=0, z=0, c='a', f=None, **k): return part('cap', [a, h], x, y, z, c, f, **k)
AX = {'x': [0, 0, 90], 'z': [90, 0, 0]}
def rod(a, l, x=0, y=0, z=0, c='b', f=None, ax='x', **k):
    """A round bar lying down, by its middle."""
    return part('cyl', [a, l], x, y - l / 2, z, c, f, e=AX[ax], **k)
def roll(a, l, x=0, y=0, z=0, c='a', f=None, ax='x', seg=14, **k):
    """A bolster lying down, by its middle."""
    q = min(a, l / 2); pts = [[0, 0], [a * 0.55, q * 0.12], [a * 0.9, q * 0.42], [a, q * 0.85], [a, l - q * 0.85], [a * 0.9, l - q * 0.42], [a * 0.55, l - q * 0.12], [0, l]]
    return lathe(pts, x + (l / 2 if ax == 'x' else 0), y, z - (l / 2 if ax == 'z' else 0), c, f, seg=seg, e=AX[ax], **k)
def disc(a, t, x=0, y=0, z=0, c='a', f=None, **k):
    """A round plate that faces the front, by its middle."""
    e = k.pop('e', [90, 0, 0]); return part('cyl', [a, t], x, y - t / 2, z, c, f, e=e, **{'r': min(0.006, t / 3), **k})
def tube(pts, a, c='a', f=None, closed=False, **k): return part('tube', [a, 1] if closed else [a], 0, 0, 0, c, f, pts=[[_r(v) for v in p] for p in pts], **k)
def lathe(pts, x=0, y=0, z=0, c='a', f=None, seg=20, **k): return part('lathe', [seg], x, y, z, c, f, pts=[[_r(v) for v in p] for p in pts], **k)
def ring(a, b, x=0, y=0, z=0, c='a', f=None, e=None, arc=None, **k): return part('torus', [a, b] + ([arc] if arc else []), x, y, z, c, f, e=e, **k)
def hoop(a, b, x=0, y=0, z=0, c='a', f=None, **k): return ring(a, b, x, y, z, c, f, e=[90, 0, 0], **k)
def slab(a, h, x=0, y=0, z=0, c="a", f=None, edge=0.012, seg=32, **k):
    """A big round plate with soft edges, lighter than `cyl`."""
    q = min(edge, h * 0.45); return lathe([[0, 0], [a - q, 0], [a, q], [a, h - q], [a - q, h], [0, h]], x, y, z, c, f, seg=seg, **k)
def band(a, t, x=0, y=0, z=0, c='a', f=None, seg=24, **k):
    """A thin ring lying around something round."""
    return lathe([[a, -t], [a + t, 0], [a, t]], x, y, z, c, f, seg=seg, **k)
def flutes(x0, x1, y, h, z, n, c='a', f='woody', **k):
    """Upright ribs side by side."""
    w = (x1 - x0) / n; return [box(w * 0.7, h, w * 0.7, x0 + w * (i + 0.5), y, z - w * 0.3, c, f, r=0, e=[0, 45, 0], **k) for i in range(n)]
def arch_band(a, b, h, c, f='plush', n=22, x=-0.42, z=0.88, w=1.29, d=0.88):
    """Part of a flat ring around a point at the front edge of a rug, kept inside the rug."""
    out = []; L = math.pi / n
    for i in range(n):
        t = math.pi / 2 - (i + 0.5) * L; m = (a + b) / 2; X, Z = x + math.sin(t) * m, z - math.cos(t) * m; k = b - a; wide = 2 * b * math.sin(L / 2) * 1.02
        if abs(X) + wide * 0.5 * abs(math.cos(t)) + k * 0.5 * abs(math.sin(t)) > w + 0.02 or Z < -d + 0.02: continue
        out.append(box(wide, h, k, X, 0, Z, c, f, r=0, e=[0, _r(-math.degrees(t)), 0]))
    return out
def shape(name, w, h, t, x=0, y=0, z=0, c='a', f=None, **k): return part('flat', [w, h, t], x, y, z, c, f, shape=name, **k)


def _open(l):
    """Write out mirrored and repeated parts, so a group can be turned."""
    out = []
    for q in flat(l):
        q = copy.deepcopy(q); qs = [q]
        if 'rep' in q:
            n, dx, dy, dz = q.pop('rep'); qs = []
            for i in range(n): t = copy.deepcopy(q); p = t.get('p', [0, 0, 0]); t['p'] = [_r(p[0] + dx * i), _r(p[1] + dy * i), _r(p[2] + dz * i)]; qs.append(t)
        if 'ring' in q:
            n = q.pop('ring'); qs = [u for i in range(n) for u in turn([q], 360 / n * i)]
        if 'mir' in q:
            m = q['mir']; res = []
            for t in qs:
                t.pop('mir', None)
                for sx, sz in {'x': [(1, 1), (-1, 1)], 'z': [(1, 1), (1, -1)], 'xz': [(1, 1), (-1, 1), (1, -1), (-1, -1)]}[m]:
                    u = copy.deepcopy(t); p = u.get('p', [0, 0, 0]); u['p'] = [p[0] * sx, p[1], p[2] * sz]
                    if u['s'] == 'tube': u['pts'] = [[a * sx, b, d * sz] for a, b, d in u['pts']]
                    if 'e' in u: a, b, d = u['e']; u['e'] = [a * sz, b * sx * sz, d * sx]
                    res.append(u)
            qs = res
        out += qs
    return out


def turn(l, deg):
    """Turn a group around the y axis, the same way the game does."""
    a = math.radians(deg); co, si = math.cos(a), math.sin(a); out = []
    for q in _open(l):
        p = q.get('p', [0, 0, 0]); q['p'] = [_r(p[0] * co + p[2] * si), p[1], _r(-p[0] * si + p[2] * co)]
        if q['s'] == 'tube': q['pts'] = [[_r(x * co + z * si), y, _r(-x * si + z * co)] for x, y, z in q['pts']]
        else: e = q.get('e', [0, 0, 0]); q['e'] = [e[0], _r(e[1] + deg), e[2]]
        out.append(q)
    return out


def move(l, x=0, y=0, z=0):
    out = []
    for q in flat(l): q = copy.deepcopy(q); p = q.get('p', [0, 0, 0]); q['p'] = [_r(p[0] + x), _r(p[1] + y), _r(p[2] + z)]; out.append(q)
    return out


def size(l, k):
    """Make a group bigger or smaller."""
    out = []
    for q in flat(l):
        q = copy.deepcopy(q); q['p'] = [_r(v * k) for v in q.get('p', [0, 0, 0])]
        if q['s'] == 'lathe': q['pts'] = [[_r(v * k) for v in p] for p in q['pts']]
        elif q['s'] == 'tube': q['pts'] = [[_r(v * k) for v in p] for p in q['pts']]; q['d'][0] = _r(q['d'][0] * k)
        elif q['s'] == 'torus': q['d'][:2] = [_r(v * k) for v in q['d'][:2]]
        else: q['d'] = [_r(v * k) for v in q['d']]
        if q.get('r'): q['r'] = _r(q['r'] * k)
        if 'rep' in q: q['rep'] = [q['rep'][0]] + [_r(v * k) for v in q['rep'][1:]]
        out.append(q)
    return out


def group(l, g):
    out = []
    for q in flat(l): q = copy.deepcopy(q); q['g'] = g; out.append(q)
    return out


# ---------- Things that come back in many pieces ----------
def pillow(w, h, x, y, z, c='c', f='linen', lean=-16, tip=0, yaw=0, t=0.13):
    """A cushion leaning back; y is where it touches the seat."""
    return box(w, h, t, x, y, z, c, f, r=min(0.05, t * 0.45), e=[lean, yaw, tip])


def books(x0, x1, y, z, d, h, cols, seed=1, f=None):
    """A row of upright books along x, all their own height."""
    r = random.Random(seed); out = []; x = x0; i = 0
    while x < x1 - 0.02:
        w = min(r.uniform(0.02, 0.046), x1 - x); hh = h * r.uniform(0.72, 1); c = cols[(i + r.randrange(2)) % len(cols)]; dd = d * r.uniform(0.8, 1)
        out.append(box(w - 0.002, hh, dd, x + w / 2, y, z, c, f, r=0))
        if w > 0.032: out.append(box(w - 0.001, hh * 0.05, 0.003, x + w / 2, y + hh * 0.78, z + dd * 0.5, PAPER, r=0))
        x += w; i += 1
    return out


def pile(x, y, z, w, d, cols, seed=1, t=0.03):
    """Books lying on each other."""
    r = random.Random(seed); out = []
    for i, c in enumerate(cols):
        a = r.uniform(-9, 9); k = 1 - i * 0.05; hh = t * r.uniform(0.8, 1.15); ww, dd = w * k, d * k
        out += move(turn([box(ww, hh, dd, 0, 0, 0, c, 'linen', r=0), box(ww - 0.012, hh * 0.66, dd, 0.012, hh * 0.17, 0.004, PAPER, r=0)], a), x, y, z); y += hh
    return out


def picture(w, h, x, y, z, frame='b', f='woodx', mat='#fbf5e9', t=0.02, art=()):
    """A framed picture by its middle. `art` parts are given from the middle of the paper, z from its face."""
    b = 0.02 if max(w, h) < 0.6 else 0.03; q = 0 if max(w, h) < 0.7 else 0.004; fy = 'woody' if f == 'woodx' else f
    return [box(w, b, t, x, y + h / 2 - b, z + t / 2, frame, f, r=q), box(w, b, t, x, y - h / 2, z + t / 2, frame, f, r=q), box(b, h - b * 2, t, x - w / 2 + b / 2, y - h / 2 + b, z + t / 2, frame, fy, r=q), box(b, h - b * 2, t, x + w / 2 - b / 2, y - h / 2 + b, z + t / 2, frame, fy, r=q), box(w - b, h - b, t * 0.5, x, y - h / 2 + b / 2, z + t * 0.3, mat, r=0)] + move(art, x, y, z + t * 0.55)


def cup(x, y, z, c='c', f='gloss', r=0.036, h=0.075, yaw=0):
    return move(turn([lathe([[0.0, 0], [r * 0.75, 0], [r * 0.95, h * 0.25], [r, h], [r * 0.88, h], [r * 0.8, h * 0.4], [0, h * 0.35]], 0, 0, 0, c, f, seg=10), ring(h * 0.3, 0.006, r * 1.05, h * 0.52, 0, c, f, n=6)], yaw), x, y, z)


def bottle(x, y, z, r, h, c, f='smoke', cork=BRASS, neck=0.3):
    return [lathe([[0, 0], [r, 0.002], [r, h * (0.86 - neck)], [r * 0.34, h * (1 - neck)], [r * 0.34, h]], x, y, z, c, f, seg=10), cyl(r * 0.42, h * 0.12, x, y + h * 0.95, z, cork, 'metal', n=8)]


def coupe(x, y, z, juice='c', k=1.0):
    return move(size([lathe([[0.032, 0], [0.03, 0.004], [0.004, 0.012], [0.004, 0.085], [0.02, 0.092], [0.047, 0.115], [0.05, 0.135]], c='#ffffff', g='glass', seg=12), lathe([[0, 0.095], [0.018, 0.096], [0.043, 0.116], [0.046, 0.126], [0, 0.126]], c=juice, f='gloss', seg=12), hoop(0.05, 0.0016, 0, 0.135, 0, '#ffffff', n=12), lathe([[0.034, 0], [0.03, 0.005], [0.004, 0.01], [0.003, 0.09]], c='#f3efec', f='gloss', seg=8)], k), x, y, z)


def leaf(l, w, x, y, z, c, yaw=0, up=30, thick=0.3, g='sway', n=4):
    """A cheap pointed leaf that starts at x, y, z and reaches out, `up` degrees above flat."""
    a, b = math.radians(yaw), math.radians(up); h = l / 2
    mx, my, mz = x + math.sin(a) * math.cos(b) * h, y + math.sin(b) * h, z + math.cos(a) * math.cos(b) * h
    return cone(w, l, mx, my - h, mz, c, n=n, sc=[1, 1, thick], e=[90 - up, yaw, 0], g=g)


def bush(x, y, z, rx, ry, rz, n, cols, l=0.09, w=0.02, seed=3, low=-0.4, ns=4):
    """Leaves scattered around a crown."""
    r = random.Random(seed); out = []
    for i in range(n):
        v = low + (1 - low) * (i + 0.5) / n; a = i * 2.39996 + r.uniform(-0.3, 0.3); q = math.sqrt(max(0, 1 - v * v)); k = r.uniform(0.55, 1)
        out.append(leaf(l * r.uniform(0.8, 1.2), w, x + math.sin(a) * q * rx * k, y + v * ry * k, z + math.cos(a) * q * rz * k, cols[i % len(cols)], math.degrees(a) + r.uniform(-40, 40), v * 55 + r.uniform(-15, 35), n=ns))
    return out


def flower(x, y, z, r, c, heart='#f2c45a', n=6):
    """An open flower facing up."""
    out = []
    for i in range(n): a = i / n * math.tau; out.append(orb(r * 0.52, r * 0.14, r * 0.42, x + math.cos(a) * r * 0.55, y, z + math.sin(a) * r * 0.55, c, n=6, e=[0, _r(-math.degrees(a)), 22], g='sway'))
    return out + [orb(r * 0.24, r * 0.2, r * 0.24, x, y + r * 0.1, z, heart, n=6, g='sway')]


def bloom(x, y, z, r, c, c2=None):
    """A full round flower such as a peony: layered cups."""
    return [orb(r, r * 0.78, r, x, y, z, c, n=9, g='sway'), orb(r * 0.7, r * 0.62, r * 0.7, x + r * 0.1, y + r * 0.34, z + r * 0.1, c2 or c, n=7, g='sway')]


def legs(w, d, h, a, c='b', f='woody', top=None, splay=0, n=8, y=0):
    return cyl(a, h, w / 2, y, d / 2, c, f, top=top if top is not None else a, n=n, r=0.004, mir='xz', **({'e': [splay, 0, -splay]} if splay else {}))


def shade(x, y, z, r0, r1, h, c='a', trim=None, pleats=0, rib=None, seg=24):
    """A lamp shade that lights up: r0 at the top, r1 at the foot. Folds are thin ribs in a second color."""
    out = [lathe([[r1 * 0.96, 0.004], [r1, 0], [r0, h], [r0 * 0.94, h], [r0 * 0.9, h - 0.012], [0.004, h - 0.012]], x, y, z, c, 'linen', seg=seg, g='glow')]
    a = math.degrees(math.atan2(r1 - r0, h)); L = math.hypot(r1 - r0, h); m = (r0 + r1) / 2
    if pleats: out.append(part('box', [m * 0.05 + 0.002, L, 0.006], x, y + h / 2 - L / 2, z + m, rib or c, 'linen', r=0, e=[-a, 0, 0], ring=pleats) if not (x or z) else [move(turn([part('box', [m * 0.05 + 0.002, L, 0.006], 0, h / 2 - L / 2, m, rib or c, 'linen', r=0, e=[-a, 0, 0])], 360 / pleats * i), x, y, z) for i in range(pleats)])
    if trim: out += [hoop(r1, 0.005, x, y + 0.003, z, trim, 'linen'), hoop(r0, 0.0045, x, y + h - 0.002, z, trim, 'linen')]
    return out


def dress(x, y, z, l, c, f='linen', w=0.2, flare=1.0, yaw=0):
    """Clothes on a hanger, seen side-on along a rail: y is the rail."""
    b = [lathe([[w * 0.62 * flare, -l], [w * 0.5, -l * 0.5], [w * 0.36, -l * 0.34], [w * 0.46, -0.12], [w * 0.42, -0.075], [0.03, -0.05]], c=c, f=f, seg=8, sc=[0.22, 1, 1]), tube([[0, -0.05, 0], [0, -0.01, 0], [0, 0.012, 0.012], [0, 0.012, -0.004]], 0.003, BRASS, n=2)]
    return move(turn(b, yaw), x, y, z)


def pump(x, y, z, c='a', f='gloss', yaw=0, k=1.0):
    """A shoe with a slim heel, toes to the front."""
    b = [box(0.05, 0.012, 0.1, 0, 0.022, -0.02, c, f, r=0, e=[24, 0, 0]), orb(0.032, 0.022, 0.05, 0, 0.022, 0.06, c, f, n=8), orb(0.029, 0.034, 0.034, 0, 0.066, -0.072, c, f, n=8), cyl(0.005, 0.05, 0, 0, -0.082, c, f, top=0.011, n=6, r=0.001)]
    return move(turn(size(b, k), yaw), x, y, z)


def bag(x, y, z, w, h, d, c, f='leather', metal=BRASS, handle=0.06, yaw=0):
    b = [box(w, h, d, 0, 0, 0, c, f, r=min(0.02, d * 0.4)), box(w * 1.02, h * 0.5, d * 1.06, 0, h * 0.5, 0, c, f, r=min(0.02, d * 0.35)), box(0.022, 0.022, 0.012, 0, h * 0.46, d * 0.54, metal, 'metal', r=0.004), ring(handle, 0.007, 0, h - 0.01, 0, c, f, arc=180, n=10)]
    return move(turn(b, yaw), x, y, z)


def laptop(x, y, z, c='#d9d6d2', yaw=0):
    b = [box(0.32, 0.014, 0.22, 0, 0, 0.02, c, 'metal', r=0.006), box(0.27, 0.004, 0.09, 0, 0.0125, -0.005, '#3a3533', r=0.001), box(0.32, 0.21, 0.01, 0, 0.012, -0.112, c, 'metal', r=0.004, e=[-14, 0, 0]), box(0.29, 0.18, 0.005, 0, 0.027, -0.1045, 'screen', r=0, e=[-14, 0, 0], g='screen')]
    return move(turn(b, yaw), x, y, z)


def lipstick(x, y, z, c='#b3283a'):
    return [cyl(0.009, 0.034, x, y, z, BRASS, 'metal', n=8, r=0.001), cyl(0.0068, 0.024, x, y + 0.03, z, c, 'gloss', top=0.004, n=8, r=0.002)]


def lighter(d, k):
    """The same thing with fewer facets, for pieces with a lot on them."""
    for q in d['parts']:
        big = max(q['d'])
        if q['s'] == 'lathe': q['d'][0] = min(q['d'][0], max(8, round(q['d'][0] * k)))
        elif q['s'] in ('ball', 'dome'): q['n'] = min(q.get('n', 18), max(7, round(q.get('n', 18) * k)))
        elif q['s'] == 'tube': q['n'] = max(2, q.get('n', 6) - 1)
        elif q['s'] in ('cyl', 'cap', 'torus') and q.get('n', 0) > 10: q['n'] = max(10, round(q['n'] * k))
        elif q['s'] == 'box' and big < 0.12 and 'mir' not in q: q['r'] = 0
        elif q['s'] == 'box' and q.get('r', 0) > 0.02 and big < 0.45 and min(q['d']) < 0.12: q['r'] = 0.02


def thing(id, name, cat, styles, place, sz, cols, parts, tap='wobble', **k):
    d = {'id': id, 'name': name, 'cat': cat, 'styles': styles.split(), 'place': place, 'size': sz, 'cols': cols, 'tap': tap, **k, 'parts': flat(parts)}
    ITEMS.append(d); return d


def top(w, y, d, x=0, z=0): return {'x': _r(x), 'y': _r(y), 'z': _r(z), 'w': _r(w), 'd': _r(d)}
def seat(x, y, z=0.1, pose='sit', **k): return {'p': [_r(x), _r(y), _r(z)], 'pose': pose, **k}
def slide(to=0.2): return {'axis': 'slide', 'to': to, 'at': [0, 0, 0]}
def door(x, z, to=-100): return {'axis': 'y', 'to': to, 'at': [_r(x), 0, _r(z)]}
