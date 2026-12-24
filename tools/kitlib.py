"""Small helpers for making furniture out of parts. Used by kit.py and kit_more.py."""
import json
from collections import Counter
def r4(v): return [round(x, 4) + 0.0 for x in v]
def P(s, d, p, c, f=None, g=None, **k):
    o = {'s': s, 'd': r4(d)}
    if p is not None and any(p): o['p'] = r4(p)
    o['c'] = c
    if f: o['f'] = f
    if g: o['g'] = g
    for a, b in k.items():
        if b is not None: o[a] = b
    return o
def box(w, h, d, x, y, z, c, f=None, r=0.0, **k): return P('box', [w, h, d], [x, y, z], c, f, r=r, **k)
def cyl(R, h, x, y, z, c, f=None, top=None, **k): return P('cyl', [R, h] + ([top] if top else []), [x, y, z], c, f, **k)
def ball(a, b, c_, x, y, z, c, f=None, **k): return P('ball', [a, b, c_], [x, y, z], c, f, **k)
def lathe(pts, x, y, z, c, f=None, n=24, **k): return P('lathe', [n], [x, y, z], c, f, pts=[r4(q) for q in pts], **k)
def tube(R, pts, c, f=None, closed=False, **k): return P('tube', [R] + ([1] if closed else []), None, c, f, pts=[r4(q) for q in pts], **k)
def torus(R, r, x, y, z, c, f=None, arc=None, **k): return P('torus', [R, r] + ([arc] if arc else []), [x, y, z], c, f, **k)
def rod(R, L, x, y, z, c, f='metal', axis='x', n=8, **k):
    """A round bar along x, y or z with its middle at x, y, z."""
    e = {'x': [0, 0, 90], 'y': None, 'z': [90, 0, 0]}[axis]
    return P('cyl', [R, L], [x, y - L / 2, z], c, f, n=n, r=round(min(0.004, R * 0.5), 4), e=e, **k)
def move(parts, x=0, y=0, z=0):
    out = []
    for q in parts:
        q = dict(q)
        if q['s'] == 'tube': q['pts'] = [r4([a[0] + x, a[1] + y, a[2] + z]) for a in q['pts']]
        else:
            p = q.get('p', [0, 0, 0]); q['p'] = r4([p[0] + x, p[1] + y, p[2] + z])
        out.append(q)
    return out
def group(parts, g): return [{**q, 'g': g} if q.get('g') not in ('glass', 'glow', 'water') else q for q in parts]
def surf(x, y, z, w, d): return {'x': x, 'y': y, 'z': z, 'w': w, 'd': d}
def stuff(f): return 'wood' if f in ('woodx', 'woody', 'woodz') else f
def light(q):
    """No more faces than the size asks for."""
    d = q['d']; n = q.get('n')
    if q['s'] == 'cyl':
        a = d[0]; top = d[2] if len(d) > 2 else a; big = max(a, top); cap = 6 if big < 0.009 else 8 if big < 0.02 else 10 if big < 0.032 else 14 if big < 0.06 else 18 if big < 0.1 else 24 if big < 0.2 else 30
        n = min(n or 30, cap); h = d[1]; r = min(q.get('r', 0.006), a * 0.45, top * 0.45, h / 2.2)
        if r > 0.012: q['n'] = n; return q  # a soft cushion or lid keeps its round edge
        o = {'s': 'lathe', 'd': [n]}; o.update({k: v for k, v in q.items() if k not in ('s', 'd', 'n', 'r')})
        pts = [[0.0001, 0], [a - r, 0], [a, r], [top, h - r], [top - r, h], [0.0001, h]]
        if big < 0.012 and h > 0.03: pts = [[0.0001, 0], [a, 0.001], [top, h - 0.001], [0.0001, h]]
        if any(q.get('e') or []):  # a turned lathe turns about its foot, a cylinder about its middle
            pts = [[u, v - h / 2] for u, v in pts]; at = q.get('p', [0, 0, 0]); o['p'] = r4([at[0], at[1] + h / 2, at[2]])
        o['pts'] = [r4(v) for v in pts]; return o
    if q['s'] == 'ball': b = max(d); cap = 6 if b < 0.012 else 8 if b < 0.024 else 11 if b < 0.045 else 14 if b < 0.09 else 20; q['n'] = min(n or 20, cap)
    if q['s'] == 'torus' and d[0] < 0.095: q['n'] = min(n or 24, 10 if d[0] < 0.025 else 13 if d[0] < 0.05 else 18)
    if q['s'] == 'tube' and not n: q['n'] = 3 if len(q['pts']) > 3 else 4
    return q
class Lib:
    """A list of things. Every slot letter has one material in one thing, so she can change color, material and pattern slot by slot."""
    def __init__(s): s.items = []
    def add(s, id, name, cat, styles, place, size, cols, tap, parts, swap=None, mats=None, **k):
        o = {'id': id, 'name': name, 'cat': cat, 'styles': styles, 'place': place, 'size': r4(size), 'cols': cols, 'tap': tap}
        for a, b in k.items():
            if b is not None: o[a] = b
        parts = [{**q, 'c': (swap or {}).get(q['c'], q['c'])} for q in parts]
        for q in parts:
            m = (mats or {}).get(q['c'])
            if m == 'plain' and stuff(q.get('f')) == 'wood': q.pop('f')
            elif m and m != 'plain' and q.get('f') != 'smoke': q['f'] = m
        for c in 'abcdefgh':
            mine = [q for q in parts if q['c'] == c and q.get('g') not in ('glass', 'glow', 'water')]
            kinds = Counter(q['f'] for q in mine if 'f' in q and q['f'] != 'smoke')
            if len({stuff(f) for f in kinds}) > 1: print('two materials for one slot:', id, c, dict(kinds))
            for q in mine:
                if kinds and (mats or {}).get(c) != 'plain' and 'f' not in q: q['f'] = kinds.most_common(1)[0][0]
        for q in parts:  # thin strips have no soft edges: nobody sees them, and they are most of the triangles
            if q['s'] == 'box' and q.get('r'):
                a = sorted(q['d'])
                if a[0] < 0.022 and a[1] < 0.075: q['r'] = 0
        parts = [light(q) for q in parts]
        o['parts'] = parts; s.items.append(o)
    def save(s, path):
        with open(path, 'w') as f: f.write('[\n' + ',\n'.join(json.dumps(i, separators=(',', ':')) for i in s.items) + '\n]\n')
# A scheme can name the material of a slot: '#cda275/wood'. False leaves the materials out.
SLASH = True
def save_colors(path, sets):
    if not SLASH: sets = {k: [[c.split('/')[0] for c in r] for r in v] for k, v in sets.items()}
    with open(path, 'w') as f: f.write('{\n' + ',\n'.join(f' {json.dumps(k)}: [\n  ' + ',\n  '.join(json.dumps(c) for c in v) + '\n ]' for k, v in sets.items()) + '\n}\n')
