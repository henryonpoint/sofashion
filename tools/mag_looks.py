"""Rooms of the six magazine styles, written to src/data/looks/<style>.json. Called by tools/magazine.py.
Everything is written for a room of 5.4 by 4.8 m. What stands by a wall keeps its distance to the wall in other sizes; the middle stays in the middle.
The window is right of the middle in living rooms and bedrooms, and side walls have an opening near the front, so side walls are used at the back."""
import glob, json, os
HERE = os.path.dirname(os.path.abspath(__file__)); DATA = os.path.join(HERE, '..', 'src', 'data')
W, D = 2.7, 2.4
class Room:
    def __init__(s, defs): s.t = []; s.defs = defs; s.names = {}
    def add(s, i, c=0, at=None, r=0, name=None, **k):
        if i not in s.defs: raise SystemExit(f'looks: no thing called {i}')
        q = {'i': i, 'c': c}
        if at is not None: q['at'] = [round(at[0], 3), round(at[1], 3)]
        if r: q['r'] = r
        q.update(k); s.t.append(q); n = len(s.t) - 1; s.names[name or i] = n; return n
    def d(s, i): return s.defs[i]['size']
    # Against the back, left and right wall.
    def back(s, i, c, x, **k): z = s.d(i)[2] / 2; return s.add(i, c, (x, z - D if z < 0.24 else -D), **k)
    def left(s, i, c, z, **k): x = s.d(i)[2] / 2; return s.add(i, c, (x - W if x < 0.27 else -W, z), 1, **k)
    def right(s, i, c, z, **k): x = s.d(i)[2] / 2; return s.add(i, c, (W - x if x < 0.27 else W, z), 3, **k)
    def on(s, host, i, c=0, x=0, z=0, r=0, k=0):
        h = s.names[host] if isinstance(host, str) else host; n = s.add(i, c, (x, z), r, name=f'{i}@{h}', on=h)
        if k: s.t[n]['s'] = k
        return n
    def wall(s, side, i, c, u, y): return s.add(i, c, (u, y), wall=side)
def surf(wall, floor, window, curtain, door, mood=('clear', 0)): return {'wall': list(wall), 'floor': list(floor), 'window': list(window), 'curtain': list(curtain), 'door': list(door), 'mood': list(mood)}
def style(s, q):
    """on: [(host, thing, color, x, z, turn, shelf)]"""
    for o in s: q.on(*o)

def living(q, S):
    """Sofa under the window, fire on the left with a picture over it, chairs on both sides of the table."""
    a = S['living']; q.add(*a['rug'][:2], a.get('rugat', (0.5, 0.0))); sx = a.get('sofax', 0.75)
    q.add(a['sofa'][0], a['sofa'][1], (sx, a.get('sofaz', -D)))
    q.left(*a['fire'], a.get('firez', -0.5)); q.add(a['coffee'][0], a['coffee'][1], a.get('coffeeat', (sx, -0.25)))
    for i, c, x, z, r in a['chairs']: q.add(i, c, (x, z), r)
    for i, c, x, z, r in a.get('more', []): q.add(i, c, (x, z), r)
    for f, i, c, u in a.get('by', []): getattr(q, f)(i, c, u)
    q.add(*a['hang'], a.get('hangat', (sx - 0.1, 0.0)))
    for w in a['walls']: q.wall(*w)
    style(a['on'], q)
def dining(q, S):
    a = S['dining']; z = 0.0; q.add(*a['rug'], (0, z)); t = q.add(*a['table'], (0, z)); w, _, d = q.d(a['table'][0]); ch, cc = a['chair']; dz = d / 2 + 0.16
    for x in a.get('xs', (-0.55, 0.05, 0.65)): q.add(ch, cc, (x, z - dz)); q.add(ch, cc, (x, z + dz), 2)
    for e in a.get('ends', (-1, 1)): q.add(*a.get('host', a['chair']), (e * (w / 2 + 0.18), z), 1 if e < 0 else 3)
    q.add(*a['hang'], (0, z)); q.right(*a['side'], -1.0); q.wall('right', *a['over'], -1.0, a.get('overy', 1.75))
    for f, i, c, u in a.get('by', []): getattr(q, f)(i, c, u)
    for w in a['walls']: q.wall(*w)
    p = a.get('plate')
    if p:
        for x in a.get('px', (-0.6, 0, 0.6)): q.on(t, 'cook-setting', p, x, d / 2 - 0.2, 0); q.on(t, 'cook-setting', p, x, 0.2 - d / 2, 2)
    style(a['on'], q)
def bed(q, S):
    a = S['bed']; q.add(*a['rug'], (-0.9, -0.5)); bw = q.d(a['bed'][0])[0]; x = a.get('x', -0.82); q.add(*a['bed'], (x, -D))
    q.add(a['night'][0], a['night'][1], (x + bw / 2 + q.d(a['night'][0])[0] / 2 + 0.03, q.d(a['night'][0])[2] / 2 - D), 0, name='n1'); q.add(a['night'][0], a['night'][1], (-W, q.d(a['night'][0])[2] / 2 - D), 0, name='n2')
    q.right(*a['dresser'], a.get('dz', -0.4))
    for i, c, u, v, r in a.get('more', []): q.add(i, c, (u, v), r)
    for f, i, c, u in a.get('by', []): getattr(q, f)(i, c, u)
    q.add(*a['hang'], a.get('hangat', (-0.2, 0.3)))
    for w in a['walls']: q.wall(*w)
    style([('n1', *a['lamp']), ('n2', *a['lamp'])] + a['on'], q)
def kitchen(q, S):
    """Range and hood on the left wall, sink along the back, fridge on the right, the statement piece in the middle."""
    a = S['kitchen']; c = a['kit']; q.add('kit-corner', c, (0.3 - W, 0.3 - D), 1); q.add('kit-range', a.get('range', c), (0.3 - W, 1.05 - D), 1); q.add('kit-drawers', c, (0.3 - W, -1.0), 1); q.add('kit-base', c, (0.3 - W, -0.4), 1, name='b2')
    q.add(a.get('fridge', 'kit-panel-fridge'), a.get('fridgec', c), (W - 0.3, 0.45 - D), 3); q.add('kit-tall', c, (W - 0.3, 1.2 - D), 3)
    q.add('kit-base', c, (0.9 - W, 0.3 - D), 0, name='b1'); q.add('kit-sink', c, (-1.15, 0.3 - D)); q.add('kit-dishwasher', c, (-0.4, 0.3 - D)); q.add('kit-drawers', c, (0.2, 0.3 - D), 0, name='b3'); q.add('kit-base', c, (0.8, 0.3 - D), 0, name='b4'); q.add('kit-base', c, (1.2, 0.3 - D), 0, name='b5')
    q.wall('left', a.get('hood', ('kit-hood', c))[0], a.get('hood', ('kit-hood', c))[1], 1.05 - D, 2.1)
    for w in a.get('walls', []): q.wall(*w)
    isl = q.add(*a['island'], (0, 0.3), name='isl'); sx = a.get('stoolx', (-0.55, 0, 0.55))
    for x in sx: q.add(*a['stool'], (x, 0.3 + q.d(a['island'][0])[2] / 2 + 0.24), 2)
    for x in a.get('hangx', (0,)): q.add(*a['hang'], (x, 0.3))
    q.add(*a['run'], (0, -1.0))
    P, V = a.get('pot', 0), a.get('wood', 0)
    q.on('kit-corner', 'cook-breadbox', P); q.on('kit-range', 'cook-pot', P, -0.2); q.on('kit-range', 'cook-kettle', P, 0.25, 0.1); q.on('kit-drawers', 'cook-oil', V, 0.0, -0.08); q.on('b2', 'cook-espresso', P, 0, -0.06); q.on('b1', 'cook-boards', V, 0, -0.2); q.on('b3', 'cook-mixer', P, 0, -0.05); q.on('b4', 'cook-herbs', V, 0, -0.1)
    style(a['on'], q)
def bath(q, S):
    """Bath under the window, basin beside it, shower and toilet on the right, towels and a plant on the left."""
    a = S['bath']; q.add(*a['rug'], (-0.75, -1.1)); q.add(*a['tub'], (-1.15, -D)); q.add(*a['basin'], (a.get('bx', 0.38), -D)); q.wall('back', *a['mirror'], a.get('bx', 0.38), a.get('my', 1.75))
    if a.get('lampat') == 'right': q.wall('right', *a['lamps'], 1.0, 1.75)
    else:
        for e in (-0.5, 0.48): q.wall('back', *a['lamps'], a.get('bx', 0.38) + e, 1.75)
    q.left(*a['seat'], 1.35)
    q.add('kit-shower', a['kit'], (W - 0.45, -1.02), 3); q.add('kit-toilet', a.get('toilet', 0), (W - 0.34, 0.0), 3); q.add(*a['hang'], (-0.2, 0.0))
    for f, i, c, u in a.get('by', []): getattr(q, f)(i, c, u)
    for i, c, u, v, r in a.get('more', []): q.add(i, c, (u, v), r)
    for w in a['walls']: q.wall(*w)
    style(a['on'], q)
def powder(q, S):
    """One basin on the back wall, one mirror, the boldest paper of the house."""
    a = S['powder']; q.add(*a['rug'], (-0.1, 0.1), a.get('rr', 1)); q.add(*a['basin'], (a.get('bx', -0.52), -D)); q.wall('back', *a['mirror'], a.get('bx', -0.52), a.get('my', 1.8))
    q.add('kit-toilet', a.get('toilet', 0), (W - 0.34, 0.25), 3); q.add(*a['hang'], (-0.05, 0.2))
    for f, i, c, u in a.get('by', []): getattr(q, f)(i, c, u)
    for w in a['walls']: q.wall(*w)
    style(a['on'], q)
def studio(q, S):
    """Everything in one room: bed on the left, sofa on the right, fire near the front."""
    a = S['studio']; q.add(*a['rug'], (0.45, 0.65)); bw = q.d(a['bed'][0])[0]; q.add(*a['bed'], (bw / 2 - W - 0.0 if bw / 2 < 0.27 else -1.7, -D)); q.add(a['night'][0], a['night'][1], (bw / 2 - 1.7 + 0.32, q.d(a['night'][0])[2] / 2 - D), 0, name='n1')
    q.right(*a['sofa'], 0.75); q.add(*a['coffee'], (0.85, 0.75), 1); q.left(*a['fire'], 1.0)
    for i, c, u, v, r in a.get('more', []): q.add(i, c, (u, v), r)
    for f, i, c, u in a.get('by', []): getattr(q, f)(i, c, u)
    q.add(*a['hang'], (0.4, 0.5))
    for w in a['walls']: q.wall(*w)
    style([('n1', *a['lamp'])] + a['on'], q)

QUIET = {'surfaces': surf(('limewash', 0), ('oakbone', 1), ('slim', 0), ('sheer', 0), ('smooth', 0)),
 'living': dict(rug=('quiet-rug', 0), rugat=(0.6, -0.4), sofa=('quiet-sectional', 0), sofax=0.55, coffee=('quiet-coffee', 0), coffeeat=(0.2, 0.0), fire=('quiet-fireplace', 0), firez=-0.4,
    chairs=[('quiet-lounge', 1, 2.2, 0.15, 3)], by=[('back', 'quiet-tree', 0, 2.7), ('right', 'quiet-side', 1, -0.85), ('left', 'quiet-bookcase', 0, 1.6)], more=[('quiet-ottoman', 3, 0.5, 1.25, 0)], hang=('quiet-pendant', 0), hangat=(0.5, 0.1),
    walls=[('left', 'quiet-art', 0, -0.4, 2.15), ('right', 'quiet-ink-art', 1, -0.85, 1.8), ('left', 'quiet-sconce', 0, -1.5, 1.8)],
    on=[('quiet-coffee', 'quiet-books', 0, -0.1, 0), ('quiet-coffee', 'quiet-tray', 0, 0, 0, 0, 1), ('quiet-side', 'quiet-table-lamp', 0)]),
 'dining': dict(rug=('quiet-rug', 1), table=('quiet-dining', 0), chair=('quiet-dining-chair', 0), hang=('quiet-pendant', 0), side=('quiet-sideboard', 1), over=('quiet-art', 1), by=[('back', 'quiet-tree', 1, 2.7), ('left', 'quiet-bookcase', 0, -1.25)], walls=[],
    on=[('quiet-dining', 'cook-branches', 1, 0.1, 0), ('quiet-dining', 'spa-candles', 0, -0.45, 0), ('quiet-sideboard', 'quiet-table-lamp', 1, -0.65), ('quiet-sideboard', 'quiet-books', 0, 0.45)], ends=()),
 'bed': dict(rug=('quiet-rug', 0), bed=('quiet-bed', 0), x=-1.15, night=('quiet-nightstand', 0), lamp=('quiet-table-lamp', 0), dresser=('quiet-dresser', 0), hang=('quiet-pendant', 0), more=[('quiet-bench', 1, -1.15, 0.05, 0), ('quiet-lounge', 2, 0.95, -1.6, 0)], by=[('left', 'quiet-floor-lamp', 0, -0.2)],
    walls=[('back', 'quiet-ink-art', 0, -1.1, 1.95), ('right', 'quiet-art', 2, -0.4, 1.8)], on=[('quiet-dresser', 'quiet-books', 0, -0.45), ('quiet-dresser', 'quiet-tray', 0, 0.35)]),
 'kitchen': dict(kit=3, island=('kit-island', 3), stool=('cook-stool-cane', 0), hang=('quiet-pendant', 0), run=('cook-runner', 0), pot=0, wood=0, walls=[('left', 'kit-upper', 3, -2.1, 2.0), ('left', 'kit-shelf', 3, -0.3, 1.75)], on=[('isl', 'cook-lemons', 0, -0.5), ('isl', 'cook-branches', 1, 0.3, 0)]),
 'bath': dict(lamps=('quiet-sconce', 0), lampat='right', seat=('quiet-lounge', 0), kit=1, rug=('spa-rug', 0), tub=('quiet-tub', 0), basin=('quiet-basin', 0), bx=0.46, mirror=('kit-round-mirror', 1), hang=('quiet-pendant', 0), by=[('left', 'quiet-tree', 0, 0.6), ('left', 'kit-towel-ladder', 1, -0.6), ('right', 'spa-bench', 0, 1.0)], walls=[('right', 'quiet-ink-art', 1, 0.0, 1.8)], on=[('spa-bench', 'spa-towels', 0, 0.1), ]),
 'powder': dict(rug=('spa-rug', 0), basin=('quiet-basin', 0), mirror=('spa-mirror-arch', 7), hang=('quiet-pendant', 0), by=[('left', 'quiet-tree', 0, -0.2), ('left', 'spa-bench', 0, 0.8)], walls=[('left', 'quiet-sconce', 0, -1.4, 1.8), ('right', 'quiet-ink-art', 0, 0.25, 1.75)], on=[('spa-bench', 'spa-towels', 0, 0.1)]),
 'studio': dict(rug=('quiet-rug', 0), bed=('quiet-bed', 0), night=('quiet-nightstand', 0), lamp=('quiet-table-lamp', 0), sofa=('quiet-sideboard', 1), coffee=('quiet-coffee', 0), fire=('quiet-fireplace', 0), hang=('quiet-pendant', 0), more=[('quiet-lounge', 1, 0.7, -0.75, 0), ('quiet-ottoman', 3, 0.3, 1.7, 0)], by=[('back', 'quiet-tree', 0, 0.85)],
    walls=[('back', 'quiet-ink-art', 0, -1.7, 2.0), ('left', 'quiet-art', 0, 1.0, 2.1), ('right', 'quiet-art', 2, 0.75, 1.85), ('left', 'quiet-sconce', 0, -0.5, 1.8)],
    on=[('quiet-coffee', 'quiet-tray', 0, 0, 0, 0, 1), ('quiet-coffee', 'quiet-books', 0, -0.1), ('quiet-sideboard', 'quiet-table-lamp', 1, 0.6), ('quiet-sideboard', 'quiet-books', 1, -0.3), ('quiet-sideboard', 'cook-branches', 1, 0.1)]),
}
QUIET_ROOMS = {'bath': {'wall': ['limewash', 1], 'floor': ['travertile', 0]}, 'kitchen': {'floor': ['travertile', 1]}, 'powder': {'wall': ['grasscloth', 1], 'floor': ['travertile', 0]}, 'bed': {'wall': ['grasscloth', 0]}}

PARIS = {'surfaces': surf(('boiserie', 0), ('oakbone', 0), ('grand', 0), ('sheer', 3), ('smooth', 0)),
 'living': dict(rug=('paris-rug', 0), rugat=(0.5, -0.3), sofa=('paris-sofa', 0), sofax=0.75, coffee=('paris-coffee', 0), coffeeat=(0.7, -0.35), fire=('paris-fireplace', 0), firez=-0.5,
    chairs=[('paris-bergere', 1, 2.1, -0.1, 3), ('paris-pouf', 5, -0.1, 0.75, 0)], more=[('paris-chaise', 2, 0.9, 1.15, 2)], by=[('right', 'paris-commode', 0, -1.3), ('back', 'paris-urn', 0, 2.7), ('left', 'paris-bookcase', 0, 1.6)], hang=('paris-chandelier', 0), hangat=(0.6, -0.1),
    walls=[('left', 'paris-mirror', 0, -0.5, 1.95), ('right', 'paris-gallery', 0, -1.2, 1.85), ('left', 'paris-sconce', 0, -1.4, 1.9), ('left', 'paris-sconce', 0, 0.4, 1.9)],
    on=[('paris-coffee', 'paris-flowers', 0, 0.3), ('paris-coffee', 'paris-tray', 0, -0.25), ('paris-commode', 'paris-table-lamp', 1, 0.3), ('paris-commode', 'quiet-books', 5, -0.25), ('paris-fireplace', 'paris-flowers', 1, 0.55), ('paris-fireplace', 'cook-candlesticks', 0, -0.5)]),
 'dining': dict(rug=('paris-rug', 1), table=('paris-dining', 0), chair=('paris-chair', 1), hang=('paris-chandelier', 0), side=('paris-commode', 2), over=('paris-art', 0), overy=1.85, by=[('left', 'paris-bookcase', 2, -1.25), ('back', 'paris-urn', 0, 2.7)], walls=[('right', 'paris-sconce', 0, -1.9, 1.8), ('right', 'paris-sconce', 0, -0.1, 1.8)],
    xs=(-0.4, 0.4), on=[('paris-dining', 'paris-flowers', 0, 0.0), ('paris-dining', 'cook-candlesticks', 0, -0.45), ('paris-dining', 'cook-candlesticks', 0, 0.45), ('paris-commode', 'paris-table-lamp', 0, 0.3), ('paris-commode', 'paris-tray', 0, -0.25)]),
 'bed': dict(rug=('paris-rug', 4), bed=('paris-bed', 0), night=('paris-nightstand', 0), lamp=('paris-table-lamp', 1), dresser=('paris-commode', 0), hang=('paris-chandelier', 1), more=[('paris-bergere', 1, 1.0, -1.55, 0), ('paris-pouf', 1, -0.82, 0.15, 0)], by=[('left', 'paris-floor-lamp', 0, -0.1)],
    walls=[('right', 'paris-mirror', 0, -0.4, 1.8), ('left', 'paris-gallery', 2, -1.0, 1.9)], on=[('paris-commode', 'paris-flowers', 0, 0.35), ('paris-commode', 'spa-perfume', 0, -0.25)]),
 'kitchen': dict(kit=0, range=4, island=('paris-dining', 0), stool=('paris-chair', 0), stoolx=(-0.45, 0.45), hang=('paris-chandelier', 0), run=('cook-runner', 7), pot=0, wood=0, walls=[('left', 'kit-upper', 0, -2.1, 2.0), ('left', 'paris-art', 1, -0.05, 1.95)], on=[('isl', 'paris-flowers', 0, 0.35), ('isl', 'paris-tray', 0, -0.3)]),
 'bath': dict(lamps=('paris-sconce', 0), lampat='right', seat=('paris-bergere', 0), kit=0, rug=('spa-rug', 5), tub=('paris-tub', 0), basin=('paris-washstand', 0), bx=0.46, mirror=('spa-mirror-arch', 0), hang=('paris-chandelier', 0), by=[('left', 'paris-urn', 0, 0.4), ('left', 'kit-towel-ladder', 0, -0.6), ('right', 'spa-bench', 5, 1.0)], walls=[('right', 'paris-art', 0, 0.0, 1.9)], on=[('spa-bench', 'spa-towels', 5, 0.1)]),
 'powder': dict(rug=('spa-rug', 5), basin=('paris-washstand', 1), mirror=('paris-mirror', 0), my=1.9, hang=('paris-chandelier', 0), by=[('left', 'paris-urn', 0, 0.1), ('left', 'paris-pouf', 1, 0.95)], walls=[('left', 'paris-sconce', 0, -1.2, 1.8), ('right', 'paris-gallery', 0, 0.25, 1.8)], on=[]),
 'studio': dict(rug=('paris-rug', 0), bed=('paris-bed', 0), night=('paris-nightstand', 0), lamp=('paris-table-lamp', 1), sofa=('paris-sofa', 0), coffee=('paris-coffee', 0), fire=('paris-fireplace', 0), hang=('paris-chandelier', 0), more=[('paris-pouf', 1, -0.55, 0.0, 0), ('paris-pouf', 5, -0.3, 1.5, 0)], by=[('right', 'paris-floor-lamp', 0, -0.75), ('back', 'paris-console', 0, 0.35)],
    walls=[('left', 'paris-mirror', 0, 1.0, 1.95), ('left', 'paris-gallery', 0, -1.1, 1.9), ('right', 'paris-art', 0, 0.75, 1.75), ('left', 'paris-sconce', 0, 0.12, 1.9), ('left', 'paris-sconce', 0, 1.88, 1.9)],
    on=[('paris-coffee', 'paris-flowers', 0, 0.3), ('paris-coffee', 'paris-tray', 0, -0.25), ('paris-fireplace', 'cook-candlesticks', 0, -0.5), ('paris-fireplace', 'paris-flowers', 1, 0.5), ('paris-console', 'quiet-books', 5, -0.3), ('paris-console', 'paris-flowers', 1, 0.25)]),
}
PARIS_ROOMS = {'bath': {'wall': ['boiserie', 2], 'floor': ['marblecheck', 0]}, 'kitchen': {'floor': ['marblecheck', 0]}, 'powder': {'wall': ['garden', 3], 'floor': ['marbletile', 0]}, 'bed': {'wall': ['boiserie', 3], 'curtain': ['sheer', 0]}, 'dining': {'wall': ['boiserie', 2]}}

MID = {'surfaces': surf(('grasscloth', 0), ('oldboards', 3), ('slim', 2), ('sheer', 1), ('smooth', 2)),
 'living': dict(rug=('mid-rug', 0), rugat=(0.6, -0.2), sofa=('mid-sofa', 0), sofax=0.75, coffee=('mid-coffee', 0), coffeeat=(0.75, -0.6), fire=('mid-credenza', 0), firez=-0.5,
    chairs=[('mid-lounge', 0, 2.2, 0.0, 3), ('mid-ottoman', 0, 1.3, 0.15, 1)], more=[('mid-chair', 3, -0.75, 0.5, 1)], by=[('back', 'mid-planter', 0, 2.65), ('right', 'mid-hifi', 0, -1.3), ('left', 'mid-floor-lamp', 0, -1.75)], hang=('mid-pendant', 0), hangat=(0.6, 0.0),
    walls=[('left', 'mid-art', 0, -0.5, 1.85), ('right', 'mid-mirror', 0, -1.3, 1.95)],
    on=[('mid-coffee', 'mid-vases', 0, 0.3), ('mid-coffee', 'quiet-books', 5, -0.3), ('mid-credenza', 'mid-table-lamp', 0, -0.65), ('mid-credenza', 'mid-vases', 1, 0.55), ('mid-credenza', 'quiet-books', 3, 0.0)]),
 'dining': dict(rug=('mid-rug', 2), table=('mid-dining', 0), chair=('mid-chair', 0), hang=('mid-pendant', 0), side=('mid-credenza', 0), over=('mid-art', 2), by=[('left', 'mid-wall-unit', 0, -1.25), ('back', 'mid-planter', 1, 2.7)], walls=[], xs=(-0.45, 0.45),
    on=[('mid-dining', 'mid-vases', 0, 0.0), ('mid-dining', 'cook-candlesticks', 3, 0.45), ('mid-credenza', 'mid-table-lamp', 2, 0.65), ('mid-credenza', 'quiet-tray', 0, -0.4)]),
 'bed': dict(rug=('mid-rug', 0), bed=('mid-bed', 0), night=('mid-nightstand', 0), lamp=('mid-table-lamp', 1), dresser=('mid-dresser', 0), hang=('mid-pendant', 0), more=[('mid-lounge', 3, 1.0, -1.45, 0), ('mid-ottoman', 3, -0.82, 0.1, 0)], by=[('left', 'mid-planter', 0, -0.2)],
    walls=[('back', 'mid-art', 1, -0.86, 2.0), ('right', 'mid-mirror', 0, -0.4, 1.75), ('left', 'mid-sconce', 0, -1.0, 1.7)], on=[('mid-dresser', 'mid-vases', 0, 0.45), ('mid-dresser', 'quiet-books', 3, -0.3)]),
 'kitchen': dict(kit=4, island=('kit-island', 4), stool=('cook-stool-saddle', 1), hang=('cook-pendants', 6), run=('cook-runner', 2), pot=0, wood=1, walls=[('left', 'kit-upper', 4, -2.1, 2.0), ('left', 'mid-art', 3, -0.1, 1.95)], on=[('isl', 'mid-vases', 0, 0.35), ('isl', 'cook-lemons', 1, -0.4)]),
 'bath': dict(lamps=('mid-sconce', 0), seat=('mid-chair', 0), kit=2, rug=('spa-rug', 1), tub=('kit-tub', 0), basin=('kit-vanity', 2), mirror=('kit-round-mirror', 2), hang=('mid-pendant', 0), by=[('left', 'mid-planter', 0, 0.4), ('left', 'kit-towel-ladder', 2, -0.6), ('right', 'spa-bench', 1, 1.0)], walls=[('right', 'mid-art', 2, 0.0, 1.85)], on=[('spa-bench', 'spa-towels', 3, 0.1), ('kit-tub', 'kit-tray', 2)]),
 'powder': dict(rug=('spa-rug', 1), basin=('kit-vanity', 2), mirror=('mid-mirror', 0), hang=('mid-pendant', 0), by=[('left', 'mid-planter', 1, -0.2), ('left', 'spa-bench', 1, 0.75)], walls=[('left', 'mid-sconce', 0, -1.4, 1.7), ('right', 'mid-art', 3, 0.25, 1.8)], on=[('spa-bench', 'spa-towels', 3, 0.1)]),
 'studio': dict(rug=('mid-rug', 0), bed=('mid-bed', 0), night=('mid-nightstand', 0), lamp=('mid-table-lamp', 1), sofa=('mid-sofa', 0), coffee=('mid-coffee', 0), fire=('mid-credenza', 0), hang=('mid-pendant', 0), more=[('mid-lounge', 0, -0.45, 1.75, 1)], by=[('back', 'mid-planter', 0, 0.95), ('right', 'mid-floor-lamp', 0, -0.65)],
    walls=[('back', 'mid-art', 1, -1.6, 2.0), ('left', 'mid-mirror', 0, 1.0, 1.75), ('right', 'mid-art', 0, 0.75, 1.75), ('left', 'mid-sconce', 0, -0.6, 1.7)],
    on=[('mid-coffee', 'mid-vases', 0, 0.3), ('mid-coffee', 'quiet-books', 5, -0.3), ('mid-credenza', 'mid-table-lamp', 0, 0.7), ('mid-credenza', 'mid-vases', 1, -0.55), ('mid-credenza', 'quiet-books', 3, 0.0), ('sill', 'mid-vases', 1)]),
}
MID_ROOMS = {'bath': {'wall': ['stackedtile', 5], 'floor': ['chips', 0]}, 'kitchen': {'wall': ['stackedtile', 1], 'floor': ['travertile', 2]}, 'powder': {'wall': ['grasscloth', 4], 'floor': ['chips', 0]}, 'bed': {'wall': ['limewash', 4]}}

COAST = {'surfaces': surf(('beadboard', 0), ('bleachoak', 0), ('slim', 6), ('sheer', 0), ('smooth', 6)),
 'living': dict(rug=('coast-rug', 1), rugat=(0.6, -0.3), sofa=('coast-sofa', 0), sofax=0.75, coffee=('coast-coffee', 0), coffeeat=(0.75, -0.4), fire=('coast-fireplace', 0), firez=-0.5,
    chairs=[('coast-armchair', 0, 2.2, -0.15, 3), ('coast-rattan-chair', 0, -0.75, 0.65, 1)], more=[('coast-bench', 1, 0.75, 1.1, 2)], by=[('right', 'coast-console', 0, -1.4), ('left', 'coast-palm', 0, 1.5)], hang=('coast-pendant', 0), hangat=(0.7, 0.0),
    walls=[('left', 'coast-mirror', 0, -0.5, 1.85), ('right', 'coast-art', 0, -1.35, 1.85), ('left', 'coast-sconce', 0, -1.35, 1.9), ('left', 'coast-sconce', 0, 0.35, 1.9)],
    on=[('coast-coffee', 'coast-hydrangea', 0, 0.3), ('coast-coffee', 'coast-tray', 0, -0.25), ('coast-console', 'coast-lamp', 0, 0.5), ('coast-console', 'coast-jars', 0, -0.35), ('coast-fireplace', 'coast-jars', 0, 0.45), ('coast-fireplace', 'quiet-books', 4, -0.5)]),
 'dining': dict(rug=('coast-jute-rug', 0), table=('coast-dining', 0), chair=('coast-chair', 0), hang=('coast-pendant', 0), side=('coast-console', 1), over=('coast-prints', 0), by=[('left', 'coast-bookcase', 0, -1.25), ('back', 'coast-palm', 0, 2.7)], walls=[], ends=(),
    on=[('coast-dining', 'coast-hydrangea', 0, 0.0), ('coast-dining', 'coast-jars', 0, -0.5), ('coast-dining', 'coast-tray', 0, 0.55), ('coast-console', 'coast-lamp', 0, 0.5), ('coast-console', 'coast-jars', 0, -0.35)]),
 'bed': dict(rug=('coast-rug', 1), bed=('coast-bed', 0), night=('coast-nightstand', 0), lamp=('coast-lamp', 0), dresser=('coast-dresser', 0), hang=('coast-pendant', 0), more=[('coast-bench', 0, -0.82, 0.05, 0), ('coast-rattan-chair', 0, 1.07, -1.5, 0)],
    walls=[('right', 'coast-mirror', 0, -0.4, 1.7), ('left', 'coast-art', 0, -1.0, 1.9)], on=[('coast-dresser', 'coast-jars', 0, 0.4), ('coast-dresser', 'coast-hydrangea', 0, -0.4)]),
 'kitchen': dict(kit=0, island=('kit-island', 2), stool=('cook-stool-cane', 5), hang=('cook-pendants', 6), run=('cook-runner', 5), pot=7, wood=2, walls=[('left', 'kit-upper', 0, -2.1, 2.0), ('left', 'coast-prints', 0, -0.1, 1.85)], on=[('isl', 'coast-hydrangea', 0, 0.4), ('isl', 'coast-tray', 0, -0.45), ('b5', 'coast-jars', 0)]),
 'bath': dict(lamps=('coast-sconce', 0), lampat='right', seat=('coast-rattan-chair', 0), kit=6, rug=('spa-rug', 6), tub=('kit-tub', 0), basin=('kit-vanity', 1), mirror=('coast-mirror', 0), hang=('coast-pendant', 0), by=[('left', 'coast-palm', 0, 0.4), ('left', 'kit-towel-ladder', 0, -0.6), ('right', 'coast-bench', 1, 1.1)], walls=[('right', 'coast-art', 0, 0.1, 1.95)], on=[('kit-tub', 'kit-tray', 0)]),
 'powder': dict(rug=('spa-rug', 6), basin=('kit-vanity', 6), mirror=('coast-mirror', 0), hang=('coast-pendant', 0), by=[('left', 'coast-palm', 0, 1.0), ('left', 'spa-bench', 2, -0.1)], walls=[('left', 'coast-sconce', 0, -1.3, 1.8), ('right', 'coast-prints', 0, 0.25, 1.75)], on=[('spa-bench', 'spa-towels', 6, 0.1)]),
 'studio': dict(rug=('coast-rug', 1), bed=('coast-bed', 0), night=('coast-nightstand', 0), lamp=('coast-lamp', 0), sofa=('coast-sofa', 0), coffee=('coast-coffee', 0), fire=('coast-fireplace', 0), hang=('coast-pendant', 0), more=[('coast-bench', 0, -1.7, 0.0, 0)], by=[('back', 'coast-console', 0, 0.3), ('right', 'coast-floor-lamp', 0, -0.75)],
    walls=[('left', 'coast-mirror', 0, 1.0, 1.8), ('right', 'coast-art', 0, 0.75, 1.75), ('left', 'coast-prints', 0, -1.2, 1.9), ('left', 'coast-sconce', 0, 0.2, 1.85), ('left', 'coast-sconce', 0, 1.8, 1.85)],
    on=[('coast-coffee', 'coast-hydrangea', 0, 0.3), ('coast-coffee', 'coast-tray', 0, -0.25), ('coast-console', 'coast-jars', 0, -0.4), ('coast-console', 'quiet-books', 4, 0.3), ('coast-fireplace', 'coast-jars', 0, 0.45), ('coast-fireplace', 'quiet-books', 0, -0.45)]),
}
COAST_ROOMS = {'bath': {'wall': ['beadboard', 1], 'floor': ['travertile', 1]}, 'kitchen': {'wall': ['zellige', 1]}, 'powder': {'wall': ['shirtstripe', 0]}, 'bed': {'wall': ['grasscloth', 2]}, 'dining': {'wall': ['garden', 1]}}

FARM = {'surfaces': surf(('limewash', 0), ('oldboards', 0), ('grand', 0), ('sheer', 1), ('smooth', 5)),
 'living': dict(rug=('farm-rug', 0), rugat=(0.6, -0.3), sofa=('farm-sofa', 0), sofax=0.75, coffee=('farm-coffee', 0), coffeeat=(0.75, -0.4), fire=('farm-fireplace', 0), firez=-0.5,
    chairs=[('farm-wing-chair', 0, 2.2, -0.15, 3), ('farm-wing-chair', 0, -0.85, 0.75, 1)], more=[], by=[('back', 'farm-branches', 0, 2.65), ('right', 'farm-chest', 0, -1.35)], hang=('farm-chandelier', 0), hangat=(0.7, 0.0),
    walls=[('right', 'farm-art', 0, -1.35, 1.8), ('left', 'farm-sconce', 0, -1.6, 1.9)],
    on=[('farm-coffee', 'farm-jug', 0, 0.3), ('farm-coffee', 'quiet-books', 4, -0.3), ('farm-chest', 'farm-lamp', 0, 0.35), ('farm-chest', 'quiet-books', 3, -0.25)]),
 'dining': dict(rug=('farm-rug', 2), table=('harvest-table', 0), chair=('farm-chair', 0), hang=('farm-chandelier', 0), side=('farm-hutch', 0), over=('farm-sconce', 0), overy=2.4, by=[('left', 'farm-settle', 0, -1.25), ('back', 'farm-branches', 0, 2.65)], walls=[('left', 'farm-prints', 0, -1.25, 1.9)], ends=(), xs=(-0.7, 0, 0.7),
    on=[('harvest-table', 'farm-jug', 0, 0.0), ('harvest-table', 'farm-bread', 0, -0.55), ('harvest-table', 'cook-candlesticks', 0, 0.5)]),
 'bed': dict(rug=('farm-rug', 0), bed=('farm-bed', 0), night=('farm-nightstand', 0), lamp=('farm-lamp', 0), dresser=('farm-chest', 0), hang=('farm-chandelier', 0), more=[('farm-bench', 0, -0.82, 0.05, 0), ('farm-wing-chair', 0, 0.95, -1.6, 0)], by=[('left', 'farm-branches', 0, -0.2)],
    walls=[('right', 'farm-mirror', 0, -0.4, 1.8), ('left', 'farm-art', 0, -1.0, 1.9)], on=[('farm-chest', 'farm-jug', 0, 0.3), ('farm-chest', 'quiet-books', 3, -0.25)]),
 'kitchen': dict(kit=1, island=('farm-worktable', 0), stool=('cook-stool-saddle', 0), stoolx=(-0.4, 0.4), hang=('farm-lantern', 0), hangx=(-0.4, 0.4), run=('cook-runner-check', 1), pot=1, wood=0, walls=[('left', 'kit-upper', 1, -2.1, 2.0), ('left', 'farm-pot-rack', 0, -0.25, 1.75)], on=[('isl', 'farm-bread', 0, -0.3), ('isl', 'farm-jug', 0, 0.35), ('b5', 'cook-book', 0)]),
 'bath': dict(lamps=('farm-sconce', 0), seat=('farm-wing-chair', 0), kit=3, rug=('spa-rug', 4), tub=('paris-tub', 1), basin=('farm-sink-stand', 0), bx=0.4, mirror=('kit-bath-mirror', 3), hang=('farm-lantern', 0), by=[('left', 'farm-branches', 0, 0.4), ('left', 'kit-towel-ladder', 0, -0.6), ('right', 'spa-bench', 0, 1.0)], walls=[('right', 'farm-art', 0, 0.1, 1.85)], on=[('spa-bench', 'spa-towels', 4, 0.1)]),
 'powder': dict(rug=('spa-rug', 4), basin=('farm-sink-stand', 0), mirror=('kit-bath-mirror', 3), hang=('farm-lantern', 0), by=[('left', 'farm-branches', 0, -0.1), ('left', 'spa-bench', 0, 0.85)], walls=[('left', 'farm-sconce', 0, -1.3, 1.9), ('right', 'farm-prints', 0, 0.25, 1.8)], on=[('spa-bench', 'spa-towels', 4, 0.1)]),
 'studio': dict(rug=('farm-rug', 0), bed=('farm-bed', 0), night=('farm-nightstand', 0), lamp=('farm-lamp', 0), sofa=('farm-sofa', 0), coffee=('farm-coffee', 0), fire=('farm-fireplace', 0), hang=('farm-chandelier', 0), more=[('farm-bench', 0, -1.7, 0.0, 0)], by=[('back', 'farm-chest', 0, 0.4), ('right', 'farm-branches', 0, -0.8)],
    walls=[('back', 'farm-art', 0, -1.65, 2.05), ('left', 'farm-prints', 0, -1.0, 1.9), ('right', 'farm-mirror', 0, 0.75, 1.85)],
    on=[('farm-coffee', 'farm-jug', 0, 0.3), ('farm-coffee', 'farm-bread', 0, -0.3), ('farm-chest', 'farm-lamp', 0, 0.35), ('farm-chest', 'quiet-books', 3, -0.2), ('sill', 'farm-jug', 1)]),
}
FARM_ROOMS = {'bath': {'wall': ['beadboard', 3], 'floor': ['littlehex', 1]}, 'kitchen': {'wall': ['subwaytile', 0], 'floor': ['terracotta', 0]}, 'powder': {'wall': ['garden', 0], 'floor': ['terracotta', 1]}, 'bed': {'wall': ['branches', 0]}, 'dining': {'wall': ['beadboard', 0]}}

DECO = {'surfaces': surf(('fanfare', 0), ('oakbone', 4), ('slim', 3), ('sheer', 1), ('smooth', 3)),
 'living': dict(rug=('deco-rug', 3), rugat=(0.6, -0.3), sofa=('deco-sofa', 2), sofax=0.75, coffee=('deco-coffee', 0), coffeeat=(0.75, -0.4), fire=('deco-fireplace', 0), firez=-0.5,
    chairs=[('deco-shell-chair', 1, 2.15, -0.2, 3), ('deco-shell-chair', 1, -0.75, 0.6, 1)], more=[('deco-stool', 5, 0.75, 0.9, 0)], by=[('right', 'deco-console', 0, -1.4), ('left', 'deco-palm', 0, 1.5)], hang=('deco-chandelier', 0), hangat=(0.7, 0.0),
    walls=[('left', 'deco-mirror', 0, -0.5, 1.9), ('right', 'deco-crane-art', 3, -1.3, 1.95), ('left', 'deco-sconce', 0, -1.4, 1.9), ('left', 'deco-sconce', 0, 0.4, 1.9)],
    on=[('deco-coffee', 'deco-vase', 1), ('deco-console', 'deco-table-lamp', 0, 0.3), ('deco-console', 'quiet-books', 5, -0.35), ('deco-fireplace', 'deco-vase', 4, 0.5), ('deco-fireplace', 'cook-candlesticks', 3, -0.5)]),
 'dining': dict(rug=('deco-rug', 1), table=('deco-dining', 0), chair=('deco-chair', 1), hang=('deco-chandelier', 0), side=('deco-sideboard', 0), over=('deco-crane-art', 3), overy=1.9, by=[('left', 'deco-etagere', 0, -1.25), ('back', 'deco-palm', 0, 2.7)], walls=[('right', 'deco-sconce', 0, -1.9, 1.8), ('right', 'deco-sconce', 0, -0.1, 1.8)], xs=(-0.45, 0.45),
    on=[('deco-dining', 'deco-vase', 4, 0.0), ('deco-dining', 'cook-candlesticks', 3, 0.5), ('deco-dining', 'cook-candlesticks', 3, -0.5), ('deco-sideboard', 'deco-table-lamp', 0, 0.55), ('deco-sideboard', 'deco-tray', 1, -0.4)]),
 'bed': dict(rug=('deco-rug', 3), bed=('deco-bed', 0), x=-0.82, night=('deco-side', 0), lamp=('deco-table-lamp', 0), dresser=('deco-dresser', 0), hang=('deco-chandelier', 0), more=[('deco-stool', 2, -0.82, 0.0, 0), ('deco-shell-chair', 2, 1.22, -1.3, 0)], by=[('left', 'deco-torchiere', 0, -0.1)],
    walls=[('right', 'deco-mirror', 0, -0.4, 1.8), ('left', 'deco-prints', 0, -1.0, 1.9)], on=[('deco-dresser', 'deco-tray', 1, 0.0), ('deco-dresser', 'deco-vase', 0, 0.0, 0, 0, 1)]),
 'kitchen': dict(kit=9, island=('kit-island', 9), hood=('deco-hood', 0), stool=('cook-stool-chrome', 2), hang=('deco-chandelier', 0), run=('cook-runner', 6), pot=3, wood=3, walls=[('left', 'kit-upper', 9, -2.1, 2.0), ('left', 'deco-prints', 3, -0.1, 1.85)], on=[('isl', 'deco-vase', 0, 0.35), ('isl', 'deco-tray', 0, -0.4)]),
 'bath': dict(lamps=('deco-sconce', 0), seat=('deco-shell-chair', 1), kit=4, rug=('spa-rug', 3), tub=('deco-tub', 0), basin=('deco-basin', 0), bx=0.42, mirror=('spa-mirror-scallop', 0), hang=('deco-chandelier', 0), by=[('left', 'deco-palm', 0, 0.4), ('left', 'deco-stool', 0, -0.6), ('right', 'spa-bench', 3, 1.0)], walls=[('right', 'deco-crane-art', 0, 0.0, 1.95)], on=[('spa-bench', 'spa-towels', 3, 0.1)]),
 'powder': dict(rug=('spa-rug', 3), basin=('deco-basin', 0), mirror=('deco-mirror', 0), my=1.85, hang=('deco-chandelier', 0), by=[('left', 'deco-palm', 0, 1.0), ('left', 'deco-stool', 1, -0.1)], walls=[('left', 'deco-sconce', 0, -1.3, 1.8), ('right', 'deco-prints', 1, 0.25, 1.8)], on=[]),
 'studio': dict(rug=('deco-rug', 3), bed=('deco-bed', 0), night=('deco-nightstand', 0), lamp=('deco-table-lamp', 0), sofa=('deco-sofa', 2), coffee=('deco-coffee', 0), fire=('deco-fireplace', 0), hang=('deco-chandelier', 0), more=[('deco-stool', 2, -1.7, 0.05, 0), ('deco-stool', 5, -0.3, 1.6, 0)], by=[('back', 'deco-console', 0, 0.45), ('right', 'deco-torchiere', 0, -0.65)],
    walls=[('left', 'deco-mirror', 0, 1.0, 1.85), ('left', 'deco-prints', 0, -1.1, 1.9), ('right', 'deco-crane-art', 3, 0.75, 1.75), ('left', 'deco-sconce', 0, 0.15, 1.85), ('left', 'deco-sconce', 0, 1.85, 1.85)],
    on=[('deco-coffee', 'deco-vase', 1), ('deco-console', 'deco-tray', 1, -0.3), ('deco-console', 'quiet-books', 5, 0.3), ('deco-fireplace', 'deco-vase', 4, 0.45), ('deco-fireplace', 'cook-candlesticks', 3, -0.45)]),
}
DECO_ROOMS = {'bath': {'wall': ['fanfare', 0], 'floor': ['brassline', 0]}, 'kitchen': {'wall': ['fanfare', 3], 'floor': ['brassline', 0]}, 'powder': {'wall': ['fanfare', 1], 'floor': ['brassline', 1]}, 'bed': {'wall': ['fanfare', 5]}, 'dining': {'wall': ['fanfare', 3]}}
ALL = {'quiet': (QUIET, QUIET_ROOMS), 'paris': (PARIS, PARIS_ROOMS), 'midcentury': (MID, MID_ROOMS), 'coastal': (COAST, COAST_ROOMS), 'farmhouse': (FARM, FARM_ROOMS), 'deco': (DECO, DECO_ROOMS)}
MAKE = {'studio': studio, 'living': living, 'dining': dining, 'kitchen': kitchen, 'bed': bed, 'bath': bath, 'powder': powder}
def write():
    defs = {i['id']: i for f in glob.glob(os.path.join(DATA, 'items*.json')) for i in json.load(open(f))}
    os.makedirs(os.path.join(DATA, 'looks'), exist_ok=True)
    for st, (S, sf) in ALL.items():
        rooms = {}
        for k, make in MAKE.items():
            q = Room(defs); q.names['sill'] = 'sill'; make(q, S); bad = [t['i'] for t in q.t if defs[t['i']].get('price')]
            if bad: print(st, k, 'needs coins:', bad)
            look = dict(sf.get(k, {})); look.update({'curtain': ['none', 0]} if k in ('kitchen', 'bath', 'powder') else {})
            rooms[k] = {**({'surfaces': look} if look else {}), 'things': q.t}
        with open(os.path.join(DATA, 'looks', f'{st}.json'), 'w') as o:
            o.write('{"style": ' + json.dumps(st) + ',\n"surfaces": ' + json.dumps(S['surfaces']) + ',\n"things": [],\n"rooms": {\n' + ',\n'.join(f' "{k}": {{' + (f'"surfaces": {json.dumps(r["surfaces"])}, ' if 'surfaces' in r else '') + '"things": [\n' + ',\n'.join('  ' + json.dumps(t) for t in r['things']) + '\n ]}' for k, r in rooms.items()) + '\n}}\n')
