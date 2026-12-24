"""Building blocks for the dream homes' furniture (see tools/dream.py). Everything of mag_kit.py, plus cushions, arches and cloths (src/view/soft.ts)."""
import json, os
from collections import Counter
import mag_kit
from mag_kit import *
from mag_kit import part, corners as _corners


def corners(p):
    d = p['d']
    if p['s'] in ('puff', 'arch'):
        return [(x * d[0] / 2, y * d[1], z * d[2] / 2) for x in (-1, 1) for y in (0, 1) for z in (-1, 1)] if p['s'] == 'arch' else [(d[0] / 2 * x, d[1] / 2 + d[1] / 2 * y, d[2] / 2 * z) for x, y, z in ((1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1), (.8, .5, .8), (-.8, .5, .8), (.8, .5, -.8), (-.8, .5, -.8))]
    if p['s'] == 'drape':
        q = p['pts']; a, b = q[0], q[-1]; across = 2 if abs(b[0] - a[0]) >= abs(b[2] - a[2]) else 0
        return [tuple(v[i] + (s * d[0] / 2 if i == across else 0) for i in range(3)) for v in q for s in (-1, 1)]
    return _corners(p)


mag_kit.corners = corners


def puff(w, h, d, x=0, y=0, z=0, c='a', f='boucle', sq=6, plump=3, lump=0.012, n=8, **k):
    """A stuffed cushion. sq: 2 round to 8 square from above; plump: 2 a pillow to 5 a block."""
    return part('puff', (w, h, d, lump), (x, y, z), c, f, r=sq, flare=plump, n=n, **k)


def back(w, h, t, x=0, y=0, z=0, c='a', f='boucle', sq=5, plump=2.6, lump=0.014, n=8, lean=-12, turn=0, roll=0):
    """A big cushion standing on its edge."""
    return part('puff', (w, h, t, lump), (x, y, z), c, f, r=sq, flare=plump, n=n, tip=1, e=[lean, turn, roll] if lean or turn or roll else None)


def pad(x, y, z, w=0.5, h=None, c='c', f='linen', lean=-20, turn=0, roll=0, t=0.19, n=6):
    """A throw pillow, thin at its edge."""
    return back(w, h or w, t, x, y, z, c, f, 7, 1.9, 0.004, n, lean, turn, roll)


def arch(w, h, d, x=0, y=0, z=0, c='a', f='woody', rim=0, rise=1, r=0.006, n=14, **k):
    """A board with an arched top; with rim only its frame."""
    return part('arch', (w, h, d, rim) if rim else (w, h, d), (x, y, z), c, f, r=r, flare=rise, n=n, **k)


def drape(w, pts, c='d', f='linen', t=0.014, rip=0.012, n=None, **k):
    return part('drape', (w, t, rip), (0, 0, 0), c, f, pts=[[R3(v) for v in q] for q in pts], n=n, **k)


WOODS = ('woodx', 'woody', 'woodz')


def flat_list(l): return [q for p in l for q in (flat_list(p) if isinstance(p, list) else [dict(p)])]


class Room(Shelf):
    """All things of the dream collection, in one file."""
    def __init__(self): self.items = []; self.style = 'dream'; self.cols = 'dream'
    def of(self, style, cols): self.style = style; self.cols = cols; return self
    def add(self, id, name, cat, parts, tap, *a, mat=None, slot=None, **k):
        """mat gives every part of a slot one material; slot moves parts to another slot."""
        parts = flat_list(parts)
        for p in parts:
            p['c'] = (slot or {}).get(p['c'], p['c'])
            if p['c'] in (mat or {}): p['f'] = mat[p['c']]
        super().add(id, name, cat, parts, tap, *a, **k); d = self.items[-1]
        for s in 'abcd':
            mine = [p for p in d['parts'] if p['c'] == s and p.get('g') not in ('glow', 'glass', 'halo')]; kinds = Counter('wood' if p.get('f') in WOODS else p.get('f') for p in mine)
            if len(kinds) > 1: print(f'  {id}: slot {s} is made of {dict(kinds)}')
        odd = {p['c'] for p in d['parts'] if len(p['c']) > 1 and p.get('g') not in ('glow', 'glass', 'halo')}
        if odd: print(f'  {id}: fixed colors {odd}')
    def write(self):
        with open(os.path.join(ROOT, 'src/data/items-dream.json'), 'w') as o: o.write('[\n' + ',\n'.join(json.dumps(d, separators=(',', ':')) for d in self.items) + '\n]\n')
        print(len(self.items), 'things')


S = Room()
