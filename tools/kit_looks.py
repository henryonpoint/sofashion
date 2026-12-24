"""Dining rooms, kitchens, baths and powder rooms of the eight playful styles. Run from the project folder: python3 tools/kit_looks.py
Written for a room of 5.4 by 4.8 m: what is far from the middle keeps its distance to the wall. In a run, a unit asks for a place that
is a little too far back when the room is small, and clicks to the edge of its neighbour."""
import json
W, D = 2.7, 2.4
class Room:
    def __init__(s): s.t = []
    def add(s, i, c=0, at=None, r=0, **k):
        q = {'i': i, 'c': c}
        if at is not None: q['at'] = [round(at[0], 3), round(at[1], 3)]
        if r: q['r'] = r
        q.update(k); s.t.append(q); return len(s.t) - 1
    def on(s, host, i, c, x=0, z=0, r=0, k=0, **q):
        if k: q['s'] = k
        return s.add(i, c, (x, z), r, on=host, **q)
    def wall(s, side, i, c, u, y): return s.add(i, c, (u, y), wall=side)

def kitchen(S):
    """Range and hood on the left wall, sink along the back, fridge on the right, island in the middle."""
    q = Room(); c = S['kit']
    corner = q.add('kit-corner', c, (0.3 - W, 0.3 - D), 1); rng = q.add('kit-range', S.get('range', c), (0.3 - W, 1.05 - D), 1)
    dr = q.add('kit-drawers', c, (0.3 - W, -1.0), 1); b2 = q.add('kit-base', c, (0.3 - W, -0.4), 1)
    fr = q.add(S.get('fridge', 'kit-panel-fridge'), S.get('fridgec', c), (W - 0.3, 0.45 - D), 3); q.add('kit-tall', c, (W - 0.3, 1.2 - D), 3)
    b1 = q.add('kit-base', c, (0.9 - W, 0.3 - D)); sink = q.add('kit-sink', c, (-1.15, 0.3 - D)); q.add('kit-dishwasher', c, (-0.4, 0.3 - D)); b3 = q.add('kit-drawers', c, (0.2, 0.3 - D)); b4 = q.add('kit-base', c, (0.8, 0.3 - D)); q.add('kit-base', c, (1.2, 0.3 - D))
    q.wall('left', 'kit-hood', S.get('hood', c), 1.05 - D, 2.1); q.wall('left', S.get('upl', 'kit-upper'), c, 0.3 - D, 2.0)
    q.wall('left', S.get('side', 'kit-upper'), S.get('sidec', c), -1.0 if S.get('side', 'kit-upper') == 'kit-upper' else -0.35, 2.0)
    q.wall('back', S.get('back', 'cook-shelves'), S.get('backc', 0), S.get('backx', 1.3), 1.95)
    isl = q.add('kit-island', S.get('isl', c), (0, 0.3)); st = S['stool']
    for x in (-0.58, 0, 0.58): q.add(st[0], st[1], (x, 0.98), 2)
    if S.get('pend'): q.add(S['pend'][0], S['pend'][1], (0, 0.3))
    if S.get('run'): q.add(S['run'][0], S['run'][1], (0, -1.0))
    P, W2 = S.get('pot', 0), S.get('wood', 0)
    q.on(corner, S.get('cornerthing', 'cook-breadbox'), P, 0, 0, 0); q.on(rng, 'cook-pot', P, -0.2, 0); q.on(rng, 'cook-kettle', S.get('kettle', P), 0.25, 0.1)
    q.on(dr, 'cook-crock', W2, -0.17, -0.12); q.on(dr, 'cook-oil', W2, 0.07, 0.1) if 0 else q.on(dr, 'cook-oil', W2, 0.08, -0.05); q.on(b2, 'cook-espresso', P, 0, -0.08)
    q.on(b1, 'cook-boards', W2, 0, -0.2); q.on(b3, 'cook-mixer', S.get('mixer', P), 0, -0.05); q.on(b4, 'cook-herbs', W2, 0, -0.1)
    for n, (i, k, x, z) in enumerate(S['island']): q.on(isl, i, k, x, z)
    for a in S.get('more', []): a(q)
    return q.t

def dining(S):
    q = Room(); T = S['table']; ch = S['chair']; z0 = -0.1
    if S.get('rug'): q.add(S['rug'][0], S['rug'][1], (0, z0))
    t = q.add(T[0], T[1], (0, z0)); round_ = 'round' in T[0] or T[0] in ('tulip-table', 'cloth-table')
    sp = [(0, 0.78, 2), (0, -0.78, 0), (-0.85, 0, 1), (0.85, 0, 3)] if round_ else [(x, 0.68, 2) for x in (-0.6, 0, 0.6)] + [(x, -0.68, 0) for x in (-0.6, 0, 0.6)] + [(-1.2, 0, 1), (1.2, 0, 3)]
    for x, z, r in sp: q.add(ch[0], ch[1], (x, z + z0), r)
    p = S.get('plate', 0)
    for x, z, r in ([(0, 0.41, 0), (0, -0.41, 2), (-0.41, 0, 3), (0.41, 0, 1)] if round_ else [(x, 0.3, 0) for x in (-0.6, 0, 0.6)] + [(x, -0.3, 2) for x in (-0.6, 0, 0.6)]): q.on(t, 'cook-setting', p, x, z, r)
    for i, k, x, z in S['mid']: q.on(t, i, k, x, z)
    q.add(S['lamp'][0], S['lamp'][1], (0, z0))
    if S.get('side'): s = q.add(S['side'][0], S['side'][1], (W - S['side'][2], S.get('sidez', -0.75)), 3); [q.on(s, i, k, x, 0) for i, k, x in S['top']]
    for a in S.get('more', []): a(q)
    return q.t

def bath(S):
    """Tub under the window, two basins on the left, shower and toilet on the right."""
    q = Room(); c = S['kit']
    if S.get('rug'): q.add(S['rug'][0], S['rug'][1], (-0.45, -0.75))
    q.add('kit-bath-mat', S.get('mat', c), (0.98 - W, 1.3 - D)) if S.get('mat') is not None else None
    tub = q.add(S.get('tub', 'kit-tub'), S.get('tubc', c), (0.95 - W, 0.45 - D)); q.on(tub, 'kit-tray', S.get('traycol', 1), 0, 0)
    v = q.add(S.get('vanity', 'kit-double-vanity'), c, (0.27 - W, 0.25), 1); two = S.get('vanity', 'kit-double-vanity') == 'kit-double-vanity'
    m, mc = S['mirror']
    for z in ((-0.15, 0.65) if two else (0.25,)): q.wall('left', m, mc, z, 1.72)
    for z in ((-0.75, 0.25, 1.15) if two else (-0.4, 0.9)): q.wall('left', S.get('sconce', 'spa-sconce'), S.get('sconcec', 0), z, 1.75)
    q.add('kit-shower', S.get('shower', c), (W - 0.45, -1.02), 3); q.add(S.get('toilet', 'kit-toilet'), S.get('toiletc', c), (W - 0.34, 0.0), 3)
    if S.get('towel', 1): q.add('kit-towel-ladder', S.get('ladder', 0), (0.2 - W, D - 0.95), 1)
    q.add('spa-hamper', S.get('basket', 0), (W - 0.18, D - 1.3), 3); q.add('spa-bench', S.get('wood', 0), (W - 0.17, D - 0.5), 3); q.add(S.get('plant', ('spa-fern', 0))[0], S.get('plant', ('spa-fern', 0))[1], (0.3 - W, D - 0.35), 1)
    q.wall('right', S.get('art', ('spa-art', 0))[0], S.get('art', ('spa-art', 0))[1], 0.0, 1.85); q.wall('right', 'spa-robe', S.get('robe', 0), D - 0.6, 1.5); q.wall('right', 'kit-towel-rail', c, D - 1.35, 1.45)
    k = 2 if two else 0; vs = S.get('vs', 0)
    q.on(v, 'spa-candles', S.get('cand', 0), 0, 0, 0, vs)
    for a in S.get('more', []): a(q)
    return q.t

def powder(S):
    """A jewel box: one basin on the left, one mirror, two lamps and the boldest wall of the house."""
    q = Room()
    if S.get('rug'): q.add(S['rug'][0], S['rug'][1], (0, 0.35), 1)
    t = q.add(S.get('toilet', 'spa-toilet'), S['c'], (0.5 - W, 0.33 - D)); q.add(S.get('basin', 'spa-basin'), S.get('basinc', S['c']), ((0.26 if S.get('basin') == 'kit-vanity' else 0.23) - W, 0.1), 1)
    q.wall('left', S['mirror'][0], S['mirror'][1], 0.1, 1.72)
    for z in (-0.55, 0.75): q.wall('left', S.get('sconce', 'spa-sconce'), S.get('sconcec', 0), z, 1.75)
    q.wall('right', S.get('art', ('spa-art', 0))[0], S.get('art', ('spa-art', 0))[1], 0.1, 1.8); q.wall('right', 'kit-towel-rail', S.get('towelc', S['c']), 1.0, 1.3)
    s = q.add('kit-stool-bath', S.get('wood', 0), (W - 0.18, 0.1), 3); q.on(s, 'spa-perfume', S.get('perf', 0)); q.add(S.get('plant', ('spa-fern', 0))[0], S.get('plant', ('spa-fern', 0))[1], (0.3 - W, D - 0.95))
    if S.get('lamp'): q.add(S['lamp'][0], S['lamp'][1], (0.0, 0.1))
    for a in S.get('more', []): a(q)
    return q.t
F = lambda wall, floor, window=('grid', 0), curtain=('none', 0), door=('panel', 4), mood=('clear', 0): {'wall': list(wall), 'floor': list(floor), 'window': list(window), 'curtain': list(curtain), 'door': list(door), 'mood': list(mood)}
def w(side, i, c, u, y): return lambda q: q.wall(side, i, c, u, y)
def f(i, c, x, z, r=0): return lambda q: q.add(i, c, (x, z), r)
CENTER = lambda lem=0, br=0: [('cook-lemons', lem, -0.45, 0.05), ('cook-branches', br, 0.35, -0.1), ('cook-book', lem, 0.62, 0.15)]
LOOKS = {
 'modern': {
  'kitchen': (F(('stackedtile', 0), ('chips', 0), ('picture', 2)), dict(kit=4, isl=4, stool=('cook-stool-chrome', 2), pend=('cook-ribbed', 2), run=('cook-runner', 6), pot=3, wood=3, kettle=9, mixer=9, back='cook-shelves', backc=1, side='cook-rail', sidec=3, island=CENTER(1, 2))),
  'dining': (F(('paint', 1), ('herringbone', 0), ('picture', 2), ('drapes', 1)), dict(table=('cook-table', 1), chair=('cook-chair', 1), rug=('cook-rug-large', 0), lamp=('cook-pendants', 2), plate=1, mid=[('spa-eucalyptus', 4, 0, 0), ('cook-candlesticks', 3, -0.5, 0), ('cook-candlesticks', 3, 0.5, 0)], side=('cook-sideboard', 1, 0.23), top=[('candles', 5, -0.55), ('cook-branches', 2, 0.0), ('cook-stand', 3, 0.5)], more=[w('left', 'shape-art', 3, -0.75, 1.8), w('right', 'cook-stilllife', 5, -0.75, 1.75), f('monstera', 0, 0.4 - W, 0.4 - D)])),
  'bath': (F(('zellige', 0), ('chips', 2), ('picture', 2)), dict(kit=2, tubc=0, mirror=('kit-round-mirror', 4), sconce='spa-sconce-globe', sconcec=4, rug=('spa-rug', 2), toilet='spa-toilet', toiletc=4, wood=1, ladder=1, basket=3, robe=0, art=('spa-art', 3), plant=('monstera', 0), cand=4)),
  'powder': (F(('marblewall', 3), ('littlehex', 3)), dict(c=4, mirror=('spa-mirror-arch', 4), sconce='spa-sconce-globe', sconcec=4, art=('spa-art', 1), perf=4, plant=('spa-fern', 3), lamp=('cook-ribbed', 2), wood=1))},
 'pastel': {
  'kitchen': (F(('subwaytile', 0), ('marblecheck', 3), ('arch', 0), ('cafe', 1)), dict(kit=8, stool=('cook-stool-cane', 3), pend=('cook-pendants', 0), run=('cook-runner', 7), pot=6, wood=4, kettle=5, mixer=4, side='cook-rail', sidec=6, backc=4, island=[('macarons', 0, -0.5, 0), ('cook-branches', 0, 0.35, -0.1), ('cook-cake', 6, 0.0, 0.1)])),
  'dining': (F(('stripe', 0), ('wide', 1), ('arch', 0), ('drapes', 1)), dict(table=('cook-table-round', 4), chair=('cook-chair', 5), rug=('scallop-rug', 5), lamp=('cook-ribbed', 0), plate=4, mid=[('cook-cake', 6, 0, 0)], side=('cook-sideboard', 4, 0.23), top=[('macarons', 1, -0.5), ('tulips', 1, 0.0), ('cook-candlesticks', 6, 0.5)], more=[w('left', 'bow-mirror', 5, -0.75, 1.75), w('right', 'cloud-shelf', 5, -0.75, 1.9), f('topiary', 1, 0.35 - W, 0.35 - D)])),
  'bath': (F(('stackedtile', 2), ('hexflower', 1), ('arch', 0), ('cafe', 1)), dict(kit=5, tub='spa-rolltop', tubc=2, mirror=('spa-mirror-scallop', 0), sconcec=2, rug=('spa-rug', 5), basket=5, wood=5, ladder=0, robe=2, art=('spa-art', 4), cand=2, plant=('spa-fern', 5))),
  'powder': (F(('scales', 2), ('hexflower', 1)), dict(c=2, mirror=('spa-mirror-scallop', 2), sconcec=2, art=('rainbow-art', 0), perf=2, plant=('spa-fern', 5), towelc=5, lamp=('cloud-lamp', 0) if 0 else ('cook-ribbed', 0)))},
 'classic': {
  'kitchen': (F(('subwaytile', 0), ('marblecheck', 0), ('grid', 0), ('cafe', 1)), dict(kit=2, isl=0, stool=('cook-stool-saddle', 0), pend=('cook-pendants', 6) if 0 else ('cook-pendants', 0), run=('persian-rug', 0) if 0 else ('cook-runner', 3), pot=7, wood=5, kettle=0, mixer=0, side='kit-upper', backc=0, island=CENTER(0, 1))),
  'dining': (F(('panel', 0), ('herringbone', 0), ('french', 0), ('drapes', 2)), dict(table=('cook-table', 1), chair=('dining-chair', 0), rug=('cook-rug-large', 3), lamp=('cook-ribbed', 0), plate=5, mid=[('cook-candlesticks', 7, -0.3, 0), ('hydrangea', 0, 0.3, 0)], side=('cook-sideboard', 1, 0.23), top=[('banker-lamp', 1, -0.55), ('orchid', 0, 0.0), ('cook-cake', 0, 0.5)], more=[w('left', 'plate-wall', 0, -0.75, 1.8), w('right', 'landscape', 0, -0.75, 1.85), f('topiary', 0, 0.35 - W, 0.35 - D)])),
  'bath': (F(('halftile', 6), ('littlehex', 0), ('grid', 0), ('cafe', 2)), dict(kit=6, tub='spa-rolltop', tubc=3, mirror=('kit-bath-mirror', 0), sconcec=0, rug=('spa-rug', 6), basket=6, wood=6, robe=3, ladder=0, art=('spa-art', 0), cand=3, plant=('spa-fern', 0))),
  'powder': (F(('damask', 3), ('marblecheck', 0)), dict(c=0, basin='kit-pedestal', basinc=0, toilet='kit-toilet', mirror=('kit-bath-mirror', 0), sconcec=3, art=('plate-wall', 0), perf=3, plant=('topiary', 0), towelc=0, lamp=('cook-ribbed', 0)))},
 'boho': {
  'kitchen': (F(('zellige', 3), ('cement', 1), ('arch', 1)), dict(kit=3, stool=('cook-stool-cane', 0), pend=('moon-lantern', 0) if 0 else ('cook-pendants', 6), run=('cook-runner', 2), pot=5, wood=4, kettle=2, mixer=2, side='cook-rail', sidec=5, backc=4, island=CENTER(4, 2))),
  'dining': (F(('paint', 1), ('wide', 0), ('arch', 1), ('drapes', 6)), dict(table=('cook-table', 0), chair=('cook-chair', 0), rug=('cook-rug-large', 2), lamp=('cook-ribbed', 6), plate=4, mid=[('tulips', 3, 0, 0), ('candles', 4, 0.5, 0)], side=('cook-sideboard', 0, 0.23), top=[('rattan-lamp', 0, -0.55), ('cactus', 2, 0.0), ('cook-stand', 0, 0.5)], more=[w('left', 'macrame', 5, -0.75, 1.8), w('right', 'kit-round-mirror', 3, -0.75, 1.85), f('pampas', 0, 0.3 - W, 0.3 - D), f('monstera', 2, 0.4 - W, 0.35)])),
  'bath': (F(('zellige', 1), ('cement', 2), ('arch', 1)), dict(kit=1, tubc=0, mirror=('spa-mirror-arch', 0), sconcec=7, rug=('spa-rug', 1), basket=1, wood=0, robe=1, ladder=0, art=('macrame', 5), cand=1, plant=('fern-stand', 2))),
  'powder': (F(('leaves', 2), ('cement', 2)), dict(c=1, mirror=('kit-round-mirror', 3), sconcec=7, art=('hoop-art', 1) if 0 else ('spa-art', 0), perf=1, plant=('spa-fern', 0), towelc=3, lamp=('cook-ribbed', 6)))},
 'cottage': {
  'kitchen': (F(('halftile', 0), ('wide', 0), ('lattice', 0), ('cafe', 1)), dict(kit=1, stool=('cook-stool-saddle', 0), pend=('cook-pendants', 1), run=('cook-runner-check', 1), pot=0, wood=1, kettle=1, mixer=5, back='cook-shelves', backc=1, side='kit-upper', island=[('berry-pie', 0, -0.5, 0), ('hydrangea', 0, 0.35, 0), ('bread-basket', 0, 0.0, 0.1)])),
  'dining': (F(('roses', 0), ('wide', 0), ('lattice', 0), ('cafe', 1)), dict(table=('cook-table', 0), chair=('dining-chair', 5), rug=('cook-rug-large', 1), lamp=('lantern-cage', 0) if 0 else ('cook-pendants', 1), plate=1, mid=[('hydrangea', 1, 0, 0), ('cook-candlesticks', 6, 0.35, 0)], side=('plate-dresser', 1, 0.26), top=[('kettle', 1, 0)], sidez=-0.8, more=[w('left', 'hoop-art', 0, -1.0, 1.75), w('left', 'cook-stilllife', 0, -0.3, 1.8), f('fern-stand', 0, 0.4 - W, 0.4 - D)])),
  'bath': (F(('halftile', 2), ('hexflower', 2), ('lattice', 0), ('cafe', 1)), dict(kit=3, vanity='kit-vanity', tub='spa-rolltop', tubc=1, mirror=('kit-round-mirror', 0), sconcec=1, rug=('spa-rug', 4), basket=4, wood=4, robe=1, ladder=0, art=('hoop-art', 0), cand=1, plant=('spa-fern', 0))),
  'powder': (F(('meadow', 0), ('wide', 1)), dict(c=1, basin='kit-vanity', basinc=3, toilet='kit-toilet', mirror=('kit-round-mirror', 0), sconcec=1, art=('hoop-art', 1), perf=1, plant=('fern-stand', 0) if 0 else ('spa-fern', 4), towelc=3, lamp=('cook-ribbed', 1)))},
 'retro': {
  'kitchen': (F(('stackedtile', 5), ('checker', 1), ('grid', 0), ('cafe', 5)), dict(kit=11, stool=('cook-stool-chrome', 5), pend=('cook-pendants', 4), run=None, fridge='retro-fridge', fridgec=1, pot=4, wood=3, kettle=2, mixer=2, side='cook-rail', sidec=2, backc=3, island=[('donuts', 0, -0.5, 0), ('cook-cake', 2, 0.05, 0), ('cook-lemons', 3, 0.55, 0)])),
  'dining': (F(('arches', 0), ('parquet', 0), ('round', 0), ('none', 0)), dict(table=('tulip-table', 5) if 0 else ('cook-table-round', 6), chair=('cook-stool-chrome', 5) if 0 else ('cook-chair', 6), rug=('check-rug', 0), lamp=('disco-ball', 2) if 0 else ('globe-pendant', 4), plate=3, mid=[('tulips', 2, 0, 0)], side=('sideboard', 0, 0.25), top=[('record-player', 0, -0.4), ('mushroom-lamp', 4, 0.35)], more=[w('left', 'lips-poster', 0, -0.75, 1.75), w('right', 'wall-clock', 0, -0.75, 1.8), f('fern-stand', 2, 0.4 - W, 0.4 - D)])),
  'bath': (F(('pennywall', 2), ('marblecheck', 5), ('round', 0)), dict(kit=9, tub='spa-rolltop', tubc=6, mirror=('kit-round-mirror', 0), sconce='spa-sconce-globe', sconcec=6, rug=('spa-rug', 2), basket=2, wood=2, robe=4, ladder=0, art=('spa-art', 2), cand=6, plant=('spa-fern', 0))),
  'powder': (F(('daisy', 0), ('checker', 1)), dict(c=6, mirror=('kit-round-mirror', 0), sconce='spa-sconce-globe', sconcec=6, art=('lips-poster', 0), perf=6, plant=('spa-fern', 0), towelc=9, lamp=('globe-pendant', 4)))},
 'beachy': {
  'kitchen': (F(('shiplap', 0), ('wide', 1), ('french', 0), ('none', 0)), dict(kit=10, isl=3, stool=('cook-stool-cane', 5), pend=('cook-pendants', 6), run=('cook-runner', 5), pot=4, wood=2, kettle=0, mixer=4, side='cook-rail', sidec=4, backc=2, island=CENTER(2, 4))),
  'dining': (F(('panel', 1), ('wide', 1), ('french', 0), ('drapes', 1)), dict(table=('cook-table', 2), chair=('cook-chair', 2), rug=('cook-rug-large', 5), lamp=('cook-ribbed', 5), plate=2, mid=[('coral', 2, -0.3, 0), ('spa-eucalyptus', 6, 0.2, 0)], side=('cook-sideboard', 2, 0.23), top=[('conch-lamp', 0, -0.55), ('bottle-note', 0, 0.0), ('cook-lemons', 2, 0.5)], more=[w('left', 'fish-art', 0, -0.75, 1.8), w('right', 'porthole', 1, -0.75, 1.85), f('palm', 0, 0.4 - W, 0.4 - D)])),
  'bath': (F(('zellige', 4), ('chips', 2), ('french', 0)), dict(kit=1, tubc=0, mirror=('spa-mirror-arch', 0), sconce='spa-sconce-globe', sconcec=6, rug=('spa-rug', 2), basket=2, wood=2, robe=4, ladder=0, art=('spa-art', 2), cand=6, plant=('palm', 0))),
  'powder': (F(('waves', 0), ('littlehex', 1)), dict(c=6, mirror=('porthole', 5) if 0 else ('kit-round-mirror', 0), sconcec=6, art=('fish-art', 1), perf=6, plant=('spa-fern', 2), towelc=9, lamp=('cook-ribbed', 5)))},
 'luxurious': {
  'kitchen': (F(('marblewall', 0), ('herringbone', 1), ('french', 0), ('none', 0)), dict(kit=9, isl=9, stool=('kit-stool', 9), pend=('cook-ribbed', 2), run=('cook-runner', 6), pot=3, wood=3, kettle=3, mixer=3, side='kit-upper', backc=3, island=[('cook-stand', 3, -0.5, 0), ('cook-branches', 3, 0.4, 0)])),
  'dining': (F(('damask', 0), ('marblecheck', 0), ('french', 5), ('drapes', 7)), dict(table=('cook-table', 3), chair=('cook-chair', 3), rug=('cook-rug-large', 6), lamp=('cook-ribbed', 2), plate=3, mid=[('cook-candlesticks', 3, -0.35, 0), ('cook-candlesticks', 0, 0.35, 0), ('orchid', 0, 0, 0)], side=('cook-sideboard', 3, 0.23), top=[('gem-lamp', 0, -0.55), ('macarons', 0, 0), ('cook-cake', 3, 0.5)], more=[w('left', 'royal-cat', 0, -0.75, 1.8), w('right', 'spa-mirror-arch', 4, -0.75, 1.75), f('topiary', 0, 0.35 - W, 0.35 - D)])),
  'bath': (F(('marblewall', 4), ('marblecheck', 0), ('french', 5)), dict(kit=4, tubc=4, mirror=('spa-mirror-arch', 0), sconce='spa-sconce-globe', sconcec=0, rug=('spa-rug', 0), basket=3, wood=3, robe=0, ladder=1, art=('spa-art', 3), cand=4, toilet='spa-toilet', toiletc=4, plant=('spa-fern', 3))),
  'powder': (F(('marblewall', 5), ('marblecheck', 0)), dict(c=4, mirror=('spa-mirror-arch', 0), sconcec=2, art=('royal-cat', 3), perf=5, plant=('spa-fern', 1), towelc=7, lamp=('cook-ribbed', 7)))},
}
if __name__ == '__main__':
    M = dict(kitchen=kitchen, dining=dining, bath=bath, powder=powder)
    for s, rooms in LOOKS.items():
        out = {'style': s, 'rooms': {k: {'surfaces': rooms[k][0], 'things': M[k](rooms[k][1])} for k in ('dining', 'kitchen', 'bath', 'powder')}}
        t = json.dumps(out, separators=(',', ':')).replace('{"surfaces"', '\n {"surfaces"').replace('"things":[', '"things":[\n  ').replace('},{"i"', '},\n  {"i"')
        open(f'src/data/looks/{s}.json', 'w').write(t + '\n')
    print(len(LOOKS), 'styles')
