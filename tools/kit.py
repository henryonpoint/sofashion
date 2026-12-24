"""Fitted kitchen and bathroom pieces (kit-*). Run from the project folder: python3 tools/kit.py
Writes src/data/items-kit.json and colors-kit.json. Units share one worktop: top at 0.92, 0.6 deep, exactly as wide as their size, so a row reads as one run.
Fronts are plain paint; the darker line around each panel is the same slot with `smoke`. Slots: a fronts and body, b worktop, stone or ceramic, c handles and taps, d extra (inside, sink, seat, towels). The same number is the same scheme in every set."""
from kitlib import *

ALL = ['bleached', 'loft', 'quiet', 'paris', 'midcentury', 'coastal', 'farmhouse', 'deco', 'soft', 'cherry', 'seventies', 'palazzo', 'thrifted', 'modern', 'pastel', 'classic', 'boho', 'cottage', 'retro', 'beachy', 'luxurious']
BRASS, STEEL = '#c9a162', '#c6c8cc'
OAK, CROCK, CROCK2, DARK = '#c79a6b', '#f6f1e8', '#a9b39a', '#4a3f3c'
# fronts, stone, metal, inside and wood, ceramic, cloth
KITCHEN = [
    ['#f4f0e8', '#f7f4ef', BRASS, '#d0a577', '#fbf9f4', '#d9cbb4'],    # white, marble, brass
    ['#9dac93', '#f6f3ed', BRASS, '#c39768', '#f9f6ee', '#efe6d5'],    # sage
    ['#33455f', '#f5f3ef', BRASS, '#b88a5c', '#f8f6f1', '#e9dfcd'],    # navy
    ['#cda275/wood', '#e9dbc5/travertine', '#b08d57', '#cda275', '#f6efe2', '#f1e8d9'],  # oak and travertine
    ['#7d5238/wood', '#55504c', '#bd9a60', '#a06d49', '#f1e9dd', '#d9c3a0'],  # walnut and dark stone
    ['#50352c', '#efe5d8', STEEL, '#9a6b49', '#f4ecdf', '#c65f4a'],    # chocolate
    ['#f2dfa2', '#f8f5ee', STEEL, '#d8b07f', '#fbf6e8', '#8fb0c8'],    # butter
    ['#702a35', '#f3e6de', BRASS, '#a56f49', '#f8efe6', '#eeb9bd'],    # burgundy
    ['#e8c0b8', '#f8f4f0', BRASS, '#d6ad84', '#fbf4ef', '#b4464e'],    # blush
    ['#2f2d2e', '#ece8e3', BRASS, '#a5764c', '#f5f2ec', '#d8cdbd'],    # black
    ['#a9cbcd', '#f8f6f1', STEEL, '#d8b58a', '#fafaf4', '#f0b7a0'],    # sea glass
    ['#c5503a', '#f6efe3', STEEL, '#c99864', '#f9f1e2', '#f1c75b'],    # tomato
]
# furniture, stone, metal, towels, ceramic, tub outside, wood
BATH = [
    ['#f4f1ea', '#f7f4ef', BRASS, '#eadfcd', '#fdfcf9', '#fbf9f5', '#cda275'],    # white
    ['#cda275/wood', '#ebdfcb/travertine', '#b08d57', '#f3eadb', '#fbf8f1', '#e7dac6', '#cda275'],  # oak and travertine
    ['#7d5238/wood', '#f1ebe2', '#bd9a60', '#c98a63', '#fbf8f3', '#8a5d43', '#7d5238'],  # walnut
    ['#9dac93', '#f6f3ed', BRASS, '#b9c4ac', '#fcfaf5', '#93a489', '#c39768'],    # sage
    ['#2f2d2e', '#ece8e3', BRASS, '#e6ded1', '#faf8f5', '#343132', '#6b4630'],    # black
    ['#e8c0b8', '#f8f4f0', BRASS, '#f0cfc9', '#fdfaf8', '#ecc7bf', '#d6ad84'],    # blush
    ['#33455f', '#f5f3ef', BRASS, '#8fa6bf', '#fbfaf8', '#33455f', '#b88a5c'],    # navy
    ['#702a35', '#f3e6de', BRASS, '#eeb9bd', '#fcf8f3', '#702a35', '#96613f'],    # burgundy
    ['#f2dfa2', '#f8f5ee', STEEL, '#f7e8b8', '#fdfbf4', '#f4e2a8', '#d8b07f'],    # butter
    ['#a9cbcd', '#f8f6f1', STEEL, '#bcd9db', '#fcfcf9', '#a9cbcd', '#d8b58a'],    # sea glass
]
pickc = lambda l, *n: [[r[i] for i in n] for r in l]
SETS = {'kitchen': pickc(KITCHEN, 0, 1, 2, 3), 'kitchen-seat': pickc(KITCHEN, 3, 1, 2, 5),
        'bathroom': pickc(BATH, 0, 1, 2, 3), 'bath-white': pickc(BATH, 0, 4, 2, 3), 'bath-tub': pickc(BATH, 5, 4, 2, 3), 'bath-wood': pickc(BATH, 6, 4, 2, 3)}
L = Lib()
ZF, TOP, D = 0.268, 0.92, 0.6          # where fronts begin, the worktop
def topper(w): return [box(w, 0.032, D, 0, TOP - 0.032, 0, 'b', 'marble')]
def shell(w, y0=0.1, y1=0.888, x=0, depth=ZF, shelf=None):
    """An open cupboard: sides, floor, back, and a dark kick board that is set back."""
    z = (depth - 0.3) / 2; dz = depth + 0.3; t = 0.018
    q = [box(t, y1 - y0, dz, x + s * (w / 2 - t / 2), y0, z, 'a', 'woody') for s in (-1, 1)]
    q += [box(w - 2 * t, t, dz, x, y0, z, 'a', 'woodx'), box(w - 2 * t, y1 - y0 - t, 0.012, x, y0 + t, -0.29, 'd', 'woody')]
    q += [box(0.02, y1 - y0, 0.003, x + s * (w / 2 - 0.0105), y0, depth, 'a', 'smoke') for s in (-1, 1)] + [box(w - 0.04, 0.02, 0.003, x, v, depth, 'a', 'smoke') for v in (y0 + 0.001, y1 - 0.021)]
    if y0 > 0.05: q += [box(w, y0, 0.5, x, 0, -0.05, DARK)]
    for s in shelf or []: q += [box(w - 2 * t, 0.018, dz - 0.05, x, s, z - 0.02, 'd', 'woodx')]
    return q
def front(w, h, x, y, z=ZF, grain='woody', g=None, rail=0.05, c='a', f2=None):
    """A slim shaker front: a flat panel in a narrow raised frame. x is its middle, y its foot."""
    w -= 0.006; h -= 0.006; y += 0.003; k = min(rail, h * 0.26); t = 0.02
    q = [box(w - 2 * k + 0.004, h - 2 * k + 0.004, 0.006, x, y + k - 0.002, z + 0.004, c, 'smoke'), box(w - 2 * k - 0.013, h - 2 * k - 0.013, 0.01, x, y + k + 0.0065, z + 0.0055, c, grain)]
    for s in (-1, 1): q.append(box(k, h, t, x + s * (w / 2 - k / 2), y, z + t / 2, c, 'woody', r=0.004))
    for v in (y, y + h - k): q.append(box(w - 2 * k, k, t, x, v, z + t / 2, c, 'woodx', r=0.004))
    return [{**o, 'g': g} for o in q] if g else q
def pull(x, y, L_, axis='y', z=ZF + 0.02, g=None, R=0.0065, c='c'):
    """A slim bar handle on two posts, in front of z."""
    q = [rod(R, L_, x, y, z + 0.03, c, axis=axis, n=8)]
    for s in (-1, 1):
        o = s * (L_ / 2 - 0.02)
        q.append(rod(R * 0.75, 0.03, x + (o if axis == 'x' else 0), y + (o if axis == 'y' else 0), z + 0.015, c, axis='z', n=6))
    return [{**o, 'g': g} for o in q] if g else q
def tray(w, h, x, y, g, z, deep, c='d'):
    b = [box(w - 0.06, 0.012, deep, x, y + 0.03, z - deep / 2, c, 'woodx', g=g), box(w - 0.06, h * 0.55, 0.012, x, y + 0.03, z - deep + 0.006, c, 'woodx', g=g)]
    return b + [box(0.012, h * 0.55, deep, x + s * (w / 2 - 0.036), y + 0.03, z - deep / 2, c, 'woodz', g=g) for s in (-1, 1)]
def drawer(w, h, x, y, g, handle=0.2, z=ZF, deep=0.4, c='d'):
    return front(w, h, x, y, z, 'woodx', g, rail=0.032 if h < 0.2 else 0.045) + pull(x, y + h / 2, handle, 'x', z + 0.011, g) + tray(w, h, x, y, g, z, deep, c)
def plates(x, y, z, n=4, R=0.09, c=CROCK): return [lathe([[0.001, 0], [R * 0.55, 0], [R, 0.012 + 0.009 * n], [R - 0.012, 0.013 + 0.009 * n], [0.001, 0.009 * n]], x, y, z, c, 'gloss', n=14)] + [torus(R - 0.004, 0.0035, x, y + 0.012 + 0.009 * i, z, c, 'gloss', e=[90, 0, 0], n=14) for i in range(n - 1)]
def bowl(x, y, z, R=0.07, h=0.06, c=CROCK2, f='gloss', n=14): return lathe([[0.001, 0], [R * 0.45, 0], [R * 0.85, h * 0.45], [R, h], [R - 0.008, h], [R * 0.78, h * 0.5], [0.001, 0.008]], x, y, z, c, f, n=n)
def jar(x, y, z, h=0.14, R=0.045, inside='#e2c48d', lid=OAK): return [cyl(R * 0.92, h * 0.62, x, y + 0.004, z, inside, n=10), cyl(R, h, x, y, z, '#e6f1f0', None, g='glass', n=12), cyl(R * 0.98, 0.022, x, y + h, z, lid, 'woodx', n=12)]
def door_l(x, z=ZF): return {'axis': 'y', 'to': -108, 'at': [round(x, 4), 0, round(z + 0.01, 4)]}
def door_r(x, z=ZF): return {'axis': 'y', 'to': 108, 'at': [round(x, 4), 0, round(z + 0.01, 4)]}
def slide(k=0.28): return {'axis': 'slide', 'to': k, 'at': [0, 0, 0]}
def drop(y, z=ZF): return {'axis': 'x', 'to': 82, 'at': [0, round(y, 4), round(z + 0.01, 4)]}
def K(id, name, size, tap, parts, place='floor', styles=ALL, **k): L.add(id, name, k.pop('cat', 'kitchen'), styles, place, size, k.pop('cols', 'kitchen'), tap, parts, mats=k.pop('mats', {'a': 'plain'}), **k)
def worktop(w): return [surf(0, TOP, 0.01, round(w - 0.04, 3), 0.5)]
def basket(x, y, z, w_, h, d_, c=OAK): return [box(w_, h, d_, x, y, z, c, 'cane', r=0.02), box(w_ + 0.012, 0.022, d_ + 0.012, x, y + h - 0.016, z, c, 'cane', r=0.008)]

def low_units():
    w = 0.6; DH = 0.17; Y0 = 0.1; YD = 0.888 - DH
    K('kit-base', 'Cupboard', [w, TOP, D], 'open', shell(w, shelf=[0.42]) + topper(w)
      + drawer(w, DH, 0, YD, 'k', 0.18) + front(w, YD - Y0, 0, Y0, g='o') + pull(0.24, 0.6, 0.18, g='o')
      + plates(-0.12, 0.44, 0.02, 5, 0.11) + [bowl(0.15, 0.44, 0.04, 0.08, 0.07), bowl(-0.1, 0.118, 0.05, 0.13, 0.12, 'c', 'metal', 18), bowl(0.17, 0.118, 0.05, 0.07, 0.09)],
      back=True, hinge={'o': door_l(-0.295), 'k': slide(0.2)}, surfaces=worktop(w))
    hs = [0.17, 0.29, 0.328]; ys = [0.888 - 0.17, 0.888 - 0.17 - 0.29, 0.1]
    K('kit-drawers', 'Drawers', [w, TOP, D], 'open', shell(w) + topper(w) + sum((drawer(w, h, 0, y, f'k{i}', 0.2) for i, (h, y) in enumerate(zip(hs, ys))), [])
      + group([box(0.36, 0.05, 0.2, 0, YD + 0.045, 0.12, CROCK, 'linen', r=0.015)], 'k0'),
      back=True, hinge={'k0': slide(0.12), 'k1': slide(0.21), 'k2': slide(0.3)}, surfaces=worktop(w))
    w = 1.2
    K('kit-wide', 'Wide cupboard', [w, TOP, D], 'open', shell(w, shelf=[0.42]) + topper(w) + drawer(0.6, DH, -0.3, YD, 'k', 0.18) + drawer(0.6, DH, 0.3, YD, 'm', 0.18)
      + front(0.6, YD - Y0, -0.3, Y0, g='l') + pull(-0.05, 0.6, 0.18, g='l') + front(0.6, YD - Y0, 0.3, Y0, g='r') + pull(0.05, 0.6, 0.18, g='r')
      + plates(-0.38, 0.44, 0.02, 5, 0.11) + plates(-0.14, 0.44, 0.02, 3, 0.08, CROCK2) + [bowl(0.2, 0.44, 0.03, 0.1, 0.09), bowl(0.42, 0.44, 0.03, 0.07, 0.07, CROCK), cyl(0.14, 0.13, -0.3, 0.118, 0.02, 'c', 'metal', n=20), cyl(0.012, 0.03, -0.3, 0.248, 0.02, DARK), cyl(0.12, 0.17, 0.3, 0.118, 0.02, CROCK2, 'gloss', n=20)],
      back=True, hinge={'l': door_l(-0.595), 'r': door_r(0.595), 'k': slide(0.12), 'm': slide(0.2)}, surfaces=worktop(w))
    # A deep stone basin with an apron front, let into the stone.
    w = 0.9; sw, sd0, sd1 = 0.64, -0.17, 0.318; st = 0.022; sb = 0.655; zc = (sd0 + sd1) / 2; dz = sd1 - sd0
    basin = [box(sw, 0.02, dz, 0, sb, zc, 'b', 'marble'), box(sw, 0.265, 0.03, 0, sb, sd1 - 0.015, 'b', 'marble', r=0.012), box(sw, 0.25, st, 0, sb, sd0 + st / 2, 'b', 'marble')] + [box(st, 0.262, dz - 0.012, s * (sw / 2 - st / 2), sb, zc - 0.006, 'b', 'marble', r=0.006) for s in (-1, 1)]
    basin += [box(sw - 0.05, 0.01, dz - 0.06, 0, sb + 0.1, zc, '#bfe3ea', g='water'), torus(0.032, 0.006, 0.0, sb + 0.021, zc, 'c', 'metal', e=[90, 0, 0])]
    top = [box((w - sw) / 2, 0.032, D, s * (w + sw) / 4, TOP - 0.032, 0, 'b', 'marble') for s in (-1, 1)] + [box(sw, 0.032, sd0 + 0.3, 0, TOP - 0.032, (sd0 - 0.3) / 2, 'b', 'marble')]
    sh = [q for q in shell(w) if q['c'] != 'd']
    K('kit-sink', 'Farm sink', [w, 1.24, D], 'water', sh + top + basin + bridge_tap(0, TOP, -0.225)
      + [q for s in (-1, 1) for q in front(0.45, sb - 0.012 - Y0, s * 0.225, Y0) + pull(s * 0.045, 0.52, 0.16)] + [box(0.115, 0.27, 0.02, s * 0.3875, 0.618, ZF + 0.01, 'a', 'woody', r=0.0035) for s in (-1, 1)]
      + [cyl(0.026, 0.12, 0.385, TOP, -0.12, '#a5764c', 'gloss', n=12), cyl(0.008, 0.035, 0.385, TOP + 0.12, -0.12, 'c', 'metal', n=8), rod(0.005, 0.045, 0.385, TOP + 0.157, -0.105, 'c', axis='z', n=6), box(0.075, 0.035, 0.05, -0.385, TOP, -0.13, '#f3e9d6', None, r=0.012)],
      back=True, surfaces=[surf(-0.385, TOP, 0.08, 0.11, 0.3), surf(0.385, TOP, 0.1, 0.11, 0.24)])
    w = 0.6
    K('kit-cooktop', 'Hob and oven', [w, TOP, D], 'steam', [q for q in shell(w) if q['c'] != 'd'] + topper(w) + inside_oven(w, 0, 0.16, 0.56) + oven(w, 0.6, 0, 0.12, 'o', f='woodx')
      + [box(w - 0.006, 0.155, 0.02, 0, 0.73, ZF + 0.01, 'a', 'woodx', r=0.004), box(0.17, 0.05, 0.004, 0, 0.785, ZF + 0.021, '#2e2b2b', 'gloss')]
      + [q for x in (-0.22, -0.15, 0.15, 0.22) for q in (rod(0.017, 0.028, x, 0.808, ZF + 0.034, 'c', axis='z', n=12), box(0.004, 0.024, 0.006, x, 0.797, ZF + 0.049, '#3a3634'))]
      + [box(0.54, 0.007, 0.46, 0, TOP, 0.0, '#38343a', 'gloss', r=0.003)] + [q for x in (-0.135, 0.135) for z in (-0.11, 0.11) for q in burner(x, z)] + grate(-0.135, 0, 0.24, 0.42) + grate(0.135, 0, 0.24, 0.42),
      back=True, hinge={'o': drop(0.125)}, surfaces=[surf(0, TOP + 0.04, 0, 0.5, 0.42)])
    w = 0.9
    body = [box(0.02, 0.74, 0.55, s * (w / 2 - 0.01), 0.13, -0.022, 'a', 'gloss') for s in (-1, 1)] + [box(w, 0.02, 0.55, 0, 0.13, -0.022, 'a', 'gloss'), box(0.03, 0.62, 0.5, 0.108, 0.14, 0, 'a', 'gloss'), box(w - 0.04, 0.72, 0.02, 0, 0.14, -0.28, DARK)]
    K('kit-range', 'Grand range', [w, 0.99, D], 'open', body + [box(w - 0.04, 0.13, 0.44, 0, 0, -0.06, DARK)] + inside_oven(0.55, -0.17, 0.17, 0.56) + inside_oven(0.33, 0.275, 0.17, 0.56)
      + [cyl(0.018, 0.13, s * 0.4, 0, 0.23, 'c', 'metal', top=0.026, n=12) for s in (-1, 1)]
      + [box(w, 0.024, D, 0, TOP - 0.024, 0, 'c', 'metal', r=0.004), box(w, 0.026, 0.55, 0, TOP - 0.05, -0.022, 'a', 'gloss'), box(w - 0.05, 0.006, 0.5, 0, TOP, 0.0, '#38343a', 'gloss'), box(w, 0.07, 0.022, 0, TOP, -0.289, 'c', 'metal', r=0.004)]
      + [box(w, 0.118, 0.03, 0, 0.754, ZF + 0.006, 'a', 'gloss', r=0.004)] + [q for i in range(6) for q in (rod(0.02, 0.012, -0.36 + i * 0.144, 0.818, ZF + 0.026, 'c', axis='z', n=14), rod(0.015, 0.03, -0.36 + i * 0.144, 0.818, ZF + 0.045, '#3a3634', 'gloss', axis='z', n=10))]
      + oven(0.55, 0.6, -0.17, 0.15, 'o') + oven(0.33, 0.6, 0.275, 0.15, 'p') + [box(w - 0.02, 0.012, 0.03, 0, 0.136, ZF + 0.012, 'c', 'metal')]
      + [q for x in (-0.28, 0, 0.28) for z in (-0.12, 0.12) for q in burner(x, z, 0.055)] + grate(-0.28, 0, 0.25, 0.44) + grate(0, 0, 0.25, 0.44) + grate(0.28, 0, 0.25, 0.44),
      back=True, hinge={'o': drop(0.155), 'p': drop(0.155)}, surfaces=[surf(0, TOP + 0.04, 0, 0.8, 0.42)])
    w = 0.6
    rack = [box(0.5, 0.006, 0.36, 0, y, 0.05, STEEL, 'metal') for y in (0.2, 0.5)] + [cyl(0.1, 0.008, -0.2 + i * 0.05, 0.306, 0.06, CROCK, 'gloss', e=[0, 0, 82], n=16) for i in range(6)] + [cyl(0.032, 0.09, x, 0.506, z, CROCK2, 'gloss', n=10) for x in (-0.18, -0.08, 0.02) for z in (0.0, 0.12)] + [bowl(0.17, 0.506, 0.06, 0.07, 0.06, CROCK)]
    K('kit-dishwasher', 'Dishwasher', [w, TOP, D], 'open', [q for q in shell(w) if q['c'] != 'd'] + [box(w - 0.04, 0.76, 0.012, 0, 0.118, -0.29, STEEL, 'metal')] + topper(w) + rack + [box(w - 0.04, 0.04, 0.02, 0, 0.848, ZF - 0.012, '#3d3a3b', 'gloss')]
      + front(w, 0.788, 0, Y0, g='o', rail=0.055) + pull(0, 0.79, 0.44, 'x', z=ZF + 0.011, g='o') + group([box(w - 0.05, 0.7, 0.008, 0, 0.14, ZF - 0.004, STEEL, 'metal')], 'o'),
      back=True, hinge={'o': drop(0.102)}, surfaces=worktop(w))
    K('kit-corner', 'Corner cupboard', [w, TOP, D], 'open', shell(w, shelf=[0.42]) + topper(w) + front(w, 0.788, 0, Y0, g='o') + pull(0.24, 0.7, 0.2, g='o')
      + [cyl(0.2, 0.012, 0, 0.44, -0.03, OAK, 'woodx', n=24)] + jar(-0.1, 0.452, 0.04, 0.16) + jar(0.02, 0.452, 0.08, 0.12, inside='#a55a3c') + jar(0.12, 0.452, 0.0, 0.2, inside='#efe3cf') + [cyl(0.13, 0.15, 0, 0.118, 0, CROCK2, 'gloss', n=20), cyl(0.133, 0.014, 0, 0.268, 0, CROCK2, 'gloss', n=20), ball(0.018, 0.014, 0.018, 0, 0.282, 0, 'c', 'metal')],
      back=True, hinge={'o': door_l(-0.295)}, surfaces=worktop(w))
def bridge_tap(x, y, z, h=0.3, reach=0.17, w2=0.09):
    """Two valves joined by a bar, and a tall curved spout."""
    q = [tube(0.0105, [[x, y, z], [x, y + h * 0.72, z], [x, y + h * 0.93, z + reach * 0.18], [x, y + h, z + reach * 0.5], [x, y + h * 0.92, z + reach * 0.86], [x, y + h * 0.74, z + reach]], 'c', 'metal'), cyl(0.018, 0.03, x, y + 0.055, z, 'c', 'metal', n=10), rod(0.008, 2 * w2, x, y + 0.07, z, 'c')]
    for s in (-1, 1): q += [cyl(0.02, 0.008, x + s * w2, y, z, 'c', 'metal', n=12), cyl(0.0115, 0.085, x + s * w2, y, z, 'c', 'metal', n=10), rod(0.0055, 0.07, x + s * (w2 + 0.018), y + 0.095, z, 'c', n=6)]
    return q
def burner(x, z, R=0.05): return [cyl(R * 0.62, 0.012, x, TOP + 0.006, z, 'c', 'metal', n=14), cyl(R * 0.45, 0.008, x, TOP + 0.018, z, '#2e2b2b', n=12)]
def grate(x, z, w_, d_):
    y = TOP + 0.03; q = [box(w_, 0.009, 0.009, x, y, z + s * d_ / 2, '#2e2b2b') for s in (-1, 0, 1)] + [box(0.009, 0.009, d_, x + s * w_ / 2, y, z, '#2e2b2b') for s in (-1, 0, 1)]
    return q + [box(0.009, 0.034, 0.009, x + s * w_ / 2, TOP + 0.004, z + t * d_ / 2, '#2e2b2b') for s in (-1, 1) for t in (-1, 1)]
def oven(w_, h, x, y, g, c='a', f='gloss', z=ZF):
    """An oven door with a dark window, on a hinge along its foot."""
    gw, gh = w_ - 0.12, h * 0.5; gy = y + h * 0.2; t = 0.026
    q = [box(w_ - 0.006, gy - y - 0.003, t, x, y + 0.003, z + t / 2, c, f, r=0.004), box(w_ - 0.006, y + h - gy - gh - 0.003, t, x, gy + gh, z + t / 2, c, f, r=0.004)]
    q += [box(0.057, gh, t, x + s * (w_ / 2 - 0.0315), gy, z + t / 2, c, f) for s in (-1, 1)] + [box(gw + 0.004, gh, 0.01, x, gy, z + 0.01, '#3a3230', 'smoke')]
    return group(q + pull(x, y + h - 0.055, w_ - 0.14, 'x', z + 0.008, R=0.0085), g)
def inside_oven(w_, x, y, h): return [box(w_ - 0.05, h - 0.02, 0.01, x, y + 0.01, -0.1, '#4b403c'), box(w_ - 0.08, 0.008, 0.33, x, y + h * 0.42, 0.07, '#8d8781', 'metal'), box(w_ - 0.18, 0.05, 0.22, x, y + h * 0.42 + 0.008, 0.08, '#b9653f', 'gloss', r=0.015), box(w_ - 0.21, 0.02, 0.19, x, y + h * 0.42 + 0.05, 0.08, '#e9b566', None, r=0.01)]
def cold(w_, y0, y1, x=0):
    """What is in a fridge: lit shelves with milk, greens, berries, cheese and leftovers."""
    q = [box(w_ - 0.06, y1 - y0, 0.01, x, y0, -0.18, '#fbfdfd', g='glow')]; hs = [y0 + (y1 - y0) * k for k in (0.02, 0.27, 0.52, 0.76)]
    q += [box(w_ - 0.06, 0.012, 0.36, x, y, 0.01, '#d9eceb', 'gloss') for y in hs]; W = w_ - 0.16; a, b, c_, d = [y + 0.012 for y in hs]
    q += [box(W * 0.46, 0.16, 0.26, x + s * W * 0.25, a, 0.02, '#e4f0ee', 'gloss', r=0.012) for s in (-1, 1)] + [ball(0.045, 0.045, 0.045, x - W * 0.35 + i * 0.075, a + 0.12, 0.05, ['#7fa05a', '#e2a13c', '#c5503a', '#93b06a', '#e2a13c', '#7fa05a'][i], None, n=9) for i in range(6)]
    q += [box(0.075, 0.2, 0.075, x - W * 0.38, b, 0.06, '#fbf8f0', None, r=0.012), box(0.077, 0.07, 0.077, x - W * 0.38, b + 0.06, 0.06, '#8fb0c8', None, r=0.01), cyl(0.035, 0.16, x - W * 0.2, b, 0.08, '#f0a94a', 'gloss', n=12), cyl(0.036, 0.02, x - W * 0.2, b + 0.16, 0.08, '#fbf8f0', n=12), box(0.22, 0.05, 0.13, x + W * 0.22, b, 0.07, '#f3cf74', None, r=0.012), box(0.14, 0.045, 0.1, x + W * 0.2, b + 0.05, 0.07, '#f8e7b8', None, r=0.012)]
    q += [bowl(x - W * 0.27, c_, 0.06, 0.09, 0.075, CROCK)] + [ball(0.022, 0.022, 0.022, x - W * 0.27 + u, c_ + 0.055, 0.06 + v, '#b52f43', None, n=8) for u, v in ((-0.04, 0), (0, 0.03), (0.04, 0), (0, -0.035), (0.0, 0.0))] + [cyl(0.1, 0.05, x + W * 0.18, c_, 0.05, '#f0c9b8', None, n=20), cyl(0.1, 0.012, x + W * 0.18, c_ + 0.05, 0.05, '#fdf6ec', None, n=20)]
    q += [cyl(0.034, 0.13, x - W * 0.36 + i * 0.085, d, 0.06, k, 'gloss', n=10) for i, k in enumerate(['#c96a4a', '#7f9a76', '#efe3cf'])] + [box(0.2, 0.08, 0.15, x + W * 0.25, d, 0.05, CROCK2, None, r=0.02)]
    return q
def tall_units():
    w = 0.6; H = 2.2
    food = plates(-0.12, 1.348, 0, 4, 0.1) + [bowl(0.14, 1.348, 0.02, 0.09, 0.08)] + jar(-0.18, 0.948, 0.05, 0.18) + jar(-0.06, 0.948, 0.08, 0.14, inside='#a55a3c') + jar(0.06, 0.948, 0.05, 0.2, inside='#efe3cf') + jar(0.18, 0.948, 0.08, 0.13, inside='#8a9b62') \
        + [box(0.13, 0.22, 0.09, -0.16, 0.548, 0.06, '#8fb0c8', None, r=0.004), box(0.13, 0.19, 0.09, -0.01, 0.548, 0.06, '#e8c06a', None, r=0.004), cyl(0.045, 0.12, 0.12, 0.548, 0.06, '#c5503a', 'gloss', n=14), cyl(0.045, 0.12, 0.215, 0.548, 0.03, '#7f9a76', 'gloss', n=14)] \
        + basket(0, 0.118, 0.04, 0.46, 0.17, 0.3) + [ball(0.05, 0.05, 0.05, -0.1, 0.25, 0.06, '#d9a441', None), ball(0.055, 0.05, 0.05, 0.02, 0.25, 0.08, '#c98a4d', None), ball(0.05, 0.05, 0.05, 0.13, 0.25, 0.04, '#d9a441', None)] + basket(0, 1.75, 0.03, 0.4, 0.2, 0.28)
    K('kit-tall', 'Pantry', [w, H, D], 'open', shell(w, 0.1, H - 0.03, shelf=[0.53, 0.93, 1.33, 1.732]) + [box(w, 0.03, D - 0.02, 0, H - 0.03, -0.01, 'a', 'woodx')] + food
      + front(w, 1.5, 0, 0.1, g='o') + pull(0.245, 1.05, 0.42, g='o', R=0.008) + front(w, H - 0.03 - 1.6, 0, 1.6, g='p') + pull(0.245, 1.72, 0.14, g='p', R=0.008),
      back=True, hinge={'o': door_l(-0.295), 'p': door_l(-0.295)})
    def slab(w_, h, x, y, g, z=0.24): return [box(w_ - 0.006, h - 0.006, 0.05, x, y + 0.003, z + 0.025, 'a', 'gloss', r=0.014, g=g)]
    def box_shell(w_, H_, f): return [box(0.025, H_ - 0.05, 0.54, s * (w_ / 2 - 0.0125), 0.04, -0.03, 'a', f) for s in (-1, 1)] + [box(w_, 0.03, 0.54, 0, H_ - 0.035, -0.03, 'a', f), box(w_ - 0.05, 0.03, 0.54, 0, 0.04, -0.03, 'a', f), box(w_ - 0.04, 0.05, 0.44, 0, 0, -0.06, DARK), box(w_ - 0.04, H_ - 0.08, 0.02, 0, 0.05, -0.285, '#fbfdfd')]
    def freezer(y, z): return group([box(0.8, 0.26, 0.02, 0, y, z, '#fbfdfd'), box(0.8, 0.02, 0.22, 0, y, z + 0.11, '#fbfdfd'), box(0.02, 0.24, 0.22, -0.4, y, z + 0.11, '#fbfdfd'), box(0.02, 0.24, 0.22, 0.4, y, z + 0.11, '#fbfdfd'), box(0.2, 0.22, 0.16, -0.22, y + 0.02, z + 0.11, '#f0cfc9', None, r=0.02), box(0.2, 0.18, 0.16, 0.02, y + 0.02, z + 0.11, '#a9cbcd', None, r=0.02)], 'k')
    w = 0.9; H = 2.05
    K('kit-fridge', 'French door fridge', [w, H, D], 'open', box_shell(w, H, 'gloss') + cold(w, 0.74, H - 0.05) + [box(w - 0.05, 0.02, 0.5, 0, 0.68, -0.03, 'a', 'gloss')]
      + slab(0.45, H - 0.71, -0.225, 0.7, 'l') + slab(0.45, H - 0.71, 0.225, 0.7, 'r') + slab(0.9, 0.64, 0, 0.05, 'k')
      + pull(-0.04, 1.2, 0.76, z=0.29, g='l', R=0.011) + pull(0.04, 1.2, 0.76, z=0.29, g='r', R=0.011) + pull(0, 0.6, 0.72, 'x', z=0.29, g='k', R=0.011) + freezer(0.1, 0.02)
      + group([box(0.32, 0.1, 0.09, -0.225, 1.0, 0.195, '#e4f0ee', 'gloss', r=0.01), cyl(0.03, 0.2, -0.3, 1.02, 0.195, '#b5523f', 'gloss', n=10), cyl(0.03, 0.22, -0.2, 1.02, 0.195, '#dbe7c4', 'gloss', n=10)], 'l') + group([box(0.32, 0.1, 0.09, 0.225, 1.0, 0.195, '#e4f0ee', 'gloss', r=0.01), cyl(0.03, 0.2, 0.16, 1.02, 0.195, '#f2d27a', 'gloss', n=10)], 'r'),
      back=True, hinge={'l': door_l(-0.445, 0.23), 'r': door_r(0.445, 0.23), 'k': slide(0.2)})
    H = 2.2
    K('kit-panel-fridge', 'Hidden fridge', [w, H, D], 'open', box_shell(w, H, 'woody') + cold(w, 0.74, H - 0.05) + [box(w - 0.05, 0.02, 0.5, 0, 0.68, -0.03, 'a')]
      + front(0.45, H - 0.7, -0.225, 0.7, g='l') + front(0.45, H - 0.7, 0.225, 0.7, g='r') + front(0.9, 0.6, 0, 0.1, grain='woodx', g='k')
      + pull(-0.04, 1.3, 0.7, g='l', R=0.0095) + pull(0.04, 1.3, 0.7, g='r', R=0.0095) + pull(0, 0.62, 0.6, 'x', g='k', R=0.0095) + freezer(0.14, 0.04),
      back=True, hinge={'l': door_l(-0.445), 'r': door_r(0.445), 'k': slide(0.2)})
def islands():
    w, d = 1.8, 0.9; bz = -0.115; bd = 0.62; fz = bz + bd / 2
    def flat_drawer(W, h, x, y, g): return [box(W - 0.006, h, 0.02, x, y, fz - 0.002, 'a', 'fluted', g=g)] + pull(x, y + h / 2, 0.2, 'x', fz + 0.004, g) + [{**q, 'c': OAK} for q in tray(W, h, x, y, g, fz - 0.01, 0.36)]
    K('kit-island', 'Waterfall island', [w, TOP, d], 'open', [box(w, 0.045, d, 0, TOP - 0.045, 0, 'b', 'marble', r=0.004)] + [box(0.045, TOP - 0.045, d, s * (w / 2 - 0.0225), 0, 0, 'b', 'marble', r=0.004) for s in (-1, 1)]
      + [box(w - 0.09, 0.57, bd - 0.02, 0, 0.07, bz, 'a', 'fluted'), box(w - 0.09, TOP - 0.115, 0.02, 0, 0.07, bz - bd / 2 + 0.01, 'a', 'fluted'), box(w - 0.09, 0.07, bd - 0.1, 0, 0, bz, DARK)]
      + [q for i, g in enumerate(('k0', 'k1', 'k2')) for q in flat_drawer(0.57, 0.225, -0.57 + i * 0.57, 0.648, g)],
      under=True, hinge={'k0': slide(0.1), 'k1': slide(0.2), 'k2': slide(0.14)}, surfaces=[surf(0, TOP, 0, 1.7, 0.8)])
    w, d = 1.2, 0.7
    legs = [box(0.06, 0.87, 0.06, s * 0.55, 0, t * 0.3, 'a', 'woody', r=0.006) for s in (-1, 1) for t in (-1, 1)]
    K('kit-island-small', 'Little island', [w, TOP, d], 'open', [box(w, 0.05, d, 0, TOP - 0.05, 0, 'b', 'marble', r=0.006)] + legs + [box(1.04, 0.16, 0.02, 0, 0.71, -0.31, 'a', 'woodx'), box(1.04, 0.012, 0.56, 0, 0.705, 0, 'a', 'woodx')] + [box(0.02, 0.16, 0.54, s * 0.56, 0.71, 0, 'a', 'woodz') for s in (-1, 1)]
      + [box(1.12, 0.028, 0.6, 0, 0.2, 0, 'a', 'woodx', r=0.005)] + drawer(0.515, 0.16, -0.26, 0.71, 'k0', 0.16, z=0.29, deep=0.36, c='a') + drawer(0.515, 0.16, 0.26, 0.71, 'k1', 0.16, z=0.29, deep=0.36, c='a')
      + basket(-0.3, 0.228, 0.02, 0.38, 0.22, 0.42, 'd') + [ball(0.055, 0.05, 0.055, -0.38 + i * 0.09, 0.41, 0.05 - (i % 2) * 0.09, ['#d9a441', '#c5503a', '#e2b45a'][i], None, n=10) for i in range(3)]
      + [cyl(0.135, 0.13, 0.12, 0.228, 0.02, 'c', 'metal', n=22), cyl(0.138, 0.012, 0.12, 0.358, 0.02, 'c', 'metal', n=22), ball(0.014, 0.014, 0.014, 0.12, 0.37, 0.02, 'c', 'metal'), bowl(0.4, 0.228, 0.03, 0.11, 0.1, CROCK, n=18), bowl(0.4, 0.25, 0.03, 0.1, 0.11, n=18)]
      + [rod(0.007, 0.46, 0.595, 0.8, 0, 'c', axis='z'), box(0.012, 0.36, 0.2, 0.599, 0.45, 0.04, CROCK, 'linen', r=0.005)] + [rod(0.006, 0.03, 0.58, 0.8, z, 'c', n=6) for z in (-0.2, 0.2)],
      hinge={'k0': slide(0.2), 'k1': slide(0.12)}, surfaces=[surf(0, TOP, 0, 1.1, 0.6)])
def wall_units():
    w, H = 0.9, 0.95; y0 = -H / 2
    K('kit-hood', 'Cooker hood', [w, H, 0.5], 'steam', [box(w - 0.04, 0.17, 0.48, 0, y0 + 0.02, 0.24, 'a', 'woodx', r=0.008), box(w, 0.04, 0.5, 0, y0 + 0.18, 0.25, 'd', 'woodx', r=0.006), box(w, 0.035, 0.5, 0, y0, 0.25, 'd', 'woodx', r=0.005), box(w - 0.12, 0.004, 0.38, 0, y0 - 0.003, 0.25, STEEL, 'metal')]
      + [box(0.72, 0.68, 0.24, 0, y0 + 0.21, 0.185, 'a', 'woody', e=[-15, 0, 0]), box(0.72, 0.6, 0.17, 0, y0 + 0.2, 0.09, 'a', 'woody'), box(0.72, 0.13, 0.2, 0, y0 + H - 0.13, 0.1, 'a', 'woody', r=0.006), box(0.76, 0.03, 0.24, 0, y0 + H - 0.03, 0.12, 'a', 'woodx', r=0.006)]
      + [ball(0.02, 0.008, 0.02, s * 0.25, y0 - 0.014, 0.3, 'warm', None, g='glow') for s in (-1, 1)], place='wall')
    def upper(w_, h):
        t = 0.018; y = -h / 2; z = 0.155
        q = [box(t, h, 0.31, s * (w_ / 2 - t / 2), y, z, 'a', 'woody') for s in (-1, 1)] + [box(w_ - 2 * t, t, 0.31, 0, v, z, 'a', 'woodx') for v in (y, y + h - t)] + [box(w_ - 2 * t, h - 2 * t, 0.012, 0, y + t, 0.01, 'd', 'woody')]
        return q + [box(w_ - 2 * t, 0.016, 0.27, 0, y + h * k, 0.145, 'd', 'woodx') for k in (0.36, 0.67)]
    h = 0.7; y = -h / 2; Z = 0.31; cups = [CROCK, CROCK2, CROCK, '#d9b48c', CROCK2]
    K('kit-upper', 'Wall cupboard', [0.6, h, 0.35], 'open', upper(0.6, h) + front(0.6, h, 0, y, Z, g='o') + pull(0.25, y + 0.14, 0.14, z=Z + 0.02, g='o')
      + plates(-0.13, y + 0.018, 0.16, 5, 0.095) + [bowl(0.12, y + 0.018, 0.16, 0.08, 0.08)] + [cyl(0.034, 0.085, -0.18 + i * 0.09, y + 0.268, 0.17, cups[i], 'gloss', n=12) for i in range(5)] + jar(-0.15, y + 0.485, 0.16, 0.13) + jar(0.0, y + 0.485, 0.16, 0.11, inside='#a55a3c') + jar(0.14, y + 0.485, 0.16, 0.13, inside='#efe3cf'),
      place='wall', hinge={'o': door_l(-0.295, Z)})
    def glass_door(w_, h_, x, y_, g, z=Z):
        k = 0.045; a = w_ - 0.005; b = h_ - 0.005; y_ += 0.0025; q = [box(k, b, 0.02, x + s * (a / 2 - k / 2), y_, z + 0.01, 'a', 'woody', r=0.0035) for s in (-1, 1)] + [box(a - 2 * k, k, 0.02, x, v, z + 0.01, 'a', 'woodx', r=0.0035) for v in (y_, y_ + b - k)] + [box(0.014, b - 2 * k, 0.012, x, y_ + k, z + 0.01, 'a', 'woody'), box(a - 2 * k, 0.014, 0.012, x, y_ + b * 0.62, z + 0.01, 'a', 'woodx')]
        return group(q, g)
    K('kit-upper-wide', 'Glass cupboard', [1.2, h, 0.35], 'open', upper(1.2, h) + glass_door(0.6, h, -0.3, y, 'l') + glass_door(0.6, h, 0.3, y, 'r') + pull(-0.05, y + 0.14, 0.14, z=Z + 0.02, g='l') + pull(0.05, y + 0.14, 0.14, z=Z + 0.02, g='r')
      + plates(-0.42, y + 0.018, 0.16, 6, 0.1) + plates(-0.17, y + 0.018, 0.16, 4, 0.08, CROCK2) + [bowl(0.12, y + 0.018, 0.16, 0.1, 0.1, CROCK, n=18), bowl(0.12, y + 0.04, 0.16, 0.09, 0.11, n=18), lathe([[0.001, 0], [0.05, 0], [0.075, 0.06], [0.06, 0.13], [0.035, 0.16], [0.045, 0.19], [0.038, 0.19], [0.001, 0.15]], 0.42, y + 0.018, 0.16, CROCK, 'gloss', n=16), torus(0.035, 0.007, 0.345, y + 0.12, 0.16, CROCK, 'gloss')]
      + [cyl(0.034, 0.085, -0.48 + i * 0.09, y + 0.268, 0.17, cups[i], 'gloss', n=12) for i in range(5)] + [cyl(0.03, 0.1, 0.12 + i * 0.09, y + 0.27, 0.17, '#cfe3e4', 'gloss', top=0.036, n=12) for i in range(5)]
      + [box(0.3, 0.05, 0.2, -0.36, y + 0.486, 0.15, CROCK2, 'linen', r=0.015), box(0.28, 0.045, 0.2, -0.36, y + 0.536, 0.15, CROCK, 'linen', r=0.015), bowl(-0.02, y + 0.486, 0.15, 0.1, 0.08, OAK, 'woodx', 18)] + jar(0.24, y + 0.486, 0.16, 0.13) + jar(0.37, y + 0.486, 0.16, 0.12, inside='#a55a3c') + jar(0.49, y + 0.486, 0.16, 0.13, inside='#efe3cf')
      + [rod(0.005, 0.4, s * 0.3, y + h - 0.03, 0.2, 'warm', None, g='glow') for s in (-1, 1)],
      place='wall', hinge={'l': door_l(-0.595, Z), 'r': door_r(0.595, Z)})
    K('kit-shelf', 'Open shelf', [1.2, 0.2, 0.28], 'wobble', [box(1.2, 0.036, 0.26, 0, -0.018, 0.13, 'd', 'woodx', r=0.005), rod(0.005, 1.14, 0, 0.06, 0.245, 'c')] + [cyl(0.005, 0.045, x, 0.016, 0.245, 'c', 'metal', n=6) for x in (-0.56, 0, 0.56)]
      + [q for s in (-1, 1) for q in (box(0.022, 0.12, 0.012, s * 0.44, -0.1, 0.006, 'c', 'metal', r=0.004), tube(0.007, [[s * 0.44, -0.09, 0.012], [s * 0.44, -0.085, 0.09], [s * 0.44, -0.05, 0.17], [s * 0.44, -0.02, 0.2]], 'c', 'metal'))],
      place='wall', surfaces=[surf(0, 0.018, 0.12, 1.14, 0.22)])
    sh = 0.64
    def leg(s, t): return tube(0.0125, [[s * 0.15, sh - 0.02, t * 0.14], [s * 0.18, sh * 0.5, t * 0.17], [s * 0.2, 0.0, t * 0.195]], 'a', 'woody', n=2)
    K('kit-stool', 'Counter stool', [0.46, 0.9, 0.46], 'seat', [leg(s, t) for s in (-1, 1) for t in (-1, 1)] + [torus(0.228, 0.0065, 0, 0.2, 0, 'c', 'metal', e=[90, 0, 0], n=28)]
      + [cyl(0.205, 0.022, 0, sh - 0.035, 0, 'a', 'woodx', r=0.008), cyl(0.2, 0.055, 0, sh - 0.015, 0, 'd', 'boucle', r=0.026)]
      + [torus(0.2, 0.034, 0, sh + 0.19, 0, 'd', 'boucle', arc=180, e=[-90, 0, 0], n=16)] + [cyl(0.008, 0.2, x, sh - 0.01, z, 'c', 'metal', n=6) for x, z in ((-0.196, -0.03), (0.196, -0.03), (0, -0.2))],
      cat='rest', cols='kitchen-seat', mats={}, tuck=True, seats=[{'p': [0, sh + 0.03, 0], 'pose': 'sit'}])

# === Bathroom ==============================================================================================================
def B(id, name, size, tap, parts, **k): K(id, name, size, tap, parts, cat=k.pop('cat', 'bath'), cols=k.pop('cols', 'bathroom'), **k)
def hole_top(w_, d_, y, t, holes, zc_):
    """A stone top around rectangular basins: strips in front and behind, and pieces between."""
    hd = holes[0][2]; q = [box(w_, t, d_ / 2 + zc_ - hd / 2, 0, y - t, (-d_ / 2 + zc_ - hd / 2) / 2, 'b', 'marble'), box(w_, t, d_ / 2 - zc_ - hd / 2, 0, y - t, (d_ / 2 + zc_ + hd / 2) / 2, 'b', 'marble')]
    xs = [-w_ / 2]
    for x, W, _ in holes: xs += [x - W / 2, x + W / 2]
    xs.append(w_ / 2)
    return q + [box(xs[i + 1] - xs[i], t, hd, (xs[i] + xs[i + 1]) / 2, y - t, zc_, 'b', 'marble') for i in range(0, len(xs), 2)]
def sunk(x, y, z, W, Dp, h=0.12):
    """A basin cut from the same stone, with water in it."""
    t = 0.014; q = [box(W + 0.02, t, Dp + 0.02, x, y - h, z, 'b', 'marble')] + [box(t, h, Dp + 0.02, x + s * (W / 2 + t / 2 - 0.004), y - h, z, 'b', 'marble') for s in (-1, 1)] + [box(W + 0.02, h, t, x, y - h, z + s * (Dp / 2 + t / 2 - 0.004), 'b', 'marble') for s in (-1, 1)]
    return q + [box(W - 0.012, 0.006, Dp - 0.012, x, y - h + 0.055, z, '#c9e6ea', g='water'), cyl(0.018, 0.004, x, y - h + t, z, 'c', 'metal', n=12)]
def basin_tap(x, y, z, h=0.17, reach=0.13, w2=0.1):
    q = [cyl(0.02, 0.008, x, y, z, 'c', 'metal', n=12), tube(0.0095, [[x, y, z], [x, y + h * 0.75, z], [x, y + h, z + reach * 0.35], [x, y + h * 0.93, z + reach * 0.85], [x, y + h * 0.72, z + reach]], 'c', 'metal')]
    for s in (-1, 1): q += [cyl(0.018, 0.008, x + s * w2, y, z, 'c', 'metal', n=12), cyl(0.01, 0.045, x + s * w2, y, z, 'c', 'metal', n=8), rod(0.0055, 0.06, x + s * w2, y + 0.048, z, 'c', n=6), rod(0.0055, 0.06, x + s * w2, y + 0.048, z, 'c', axis='z', n=6)]
    return q
def towels(x, y, z, w_, d_, n, cs=('d', 'd')): return [box(w_, 0.052, d_, x, y + i * 0.052, z, cs[i % len(cs)], 'linen', r=0.022) for i in range(n)]
def round_basin(x, y, z, R=0.26, sz=0.8, h=0.17): return [lathe([[0.001, 0], [R * 0.34, 0], [R * 0.62, h * 0.3], [R * 0.9, h * 0.72], [R, h * 0.93], [R * 0.985, h], [R * 0.9, h], [R * 0.8, h * 0.78], [R * 0.5, h * 0.45], [0.001, h * 0.38]], x, y, z, 'b', 'gloss', n=32, sc=[1, 1, sz]), cyl(R * 0.72, 0.006, x, y + h * 0.64, z, '#c9e6ea', None, g='water', sc=[1, 1, sz], n=24)]
def draped(x, w_, ytop, l1, l2, z, c, f='linen'): return [box(w_, l1, 0.016, x, ytop - l1, z + 0.016, c, f, r=0.007), box(w_, l2, 0.016, x, ytop - l2, z - 0.016, c, f, r=0.007), box(w_, 0.022, 0.048, x, ytop - 0.01, z, c, f, r=0.01)]
def bath():
    w, d, H = 0.9, 0.52, 0.86; z0 = 0.235
    legs4 = [box(0.05, H - 0.03, 0.05, s * (w / 2 - 0.03), 0, t * (d / 2 - 0.035), 'a', 'fluted', r=0.005) for s in (-1, 1) for t in (-1, 1)]
    B('kit-vanity', 'Fluted vanity', [w, 1.06, d], 'water', hole_top(w, d, H, 0.03, [(0, 0.44, 0.28)], 0.03) + sunk(0, H - 0.03, 0.03, 0.44, 0.28) + legs4 + [box(w - 0.08, 0.3, 0.02, 0, 0.51, -d / 2 + 0.03, 'a', 'fluted'), box(w - 0.09, 0.31, 0.018, 0, 0.515, z0 - 0.012, 'a', 'fluted'), box(w - 0.08, 0.02, d - 0.06, 0, 0.5, 0, 'a', 'fluted')] + [box(0.018, 0.31, d - 0.1, s * (w / 2 - 0.035), 0.515, 0, 'a', 'fluted') for s in (-1, 1)]
      + [box(w - 0.04, 0.03, d - 0.04, 0, 0.17, 0, 'a', 'fluted', r=0.005), box(w, 0.1, 0.016, 0, H, -d / 2 + 0.008, 'b', 'marble')] + pull(0, 0.67, 0.22, 'x', z=z0 - 0.004)
      + basin_tap(0, H, -0.17) + towels(-0.24, 0.2, 0, 0.3, 0.34, 4) + basket(0.2, 0.2, 0, 0.32, 0.18, 0.32) + [box(0.26, 0.05, 0.26, 0.2, 0.345, 0, 'd', 'linen', r=0.022)],
      back=True, surfaces=[surf(-0.335, H, 0.02, 0.18, 0.4), surf(0.335, H, 0.02, 0.18, 0.4)])
    w, d = 1.6, 0.54; z0 = 0.245; t = 0.018; IN = '#e3d3bb'
    body = [box(w - 0.03, 0.02, d - 0.04, 0, 0.12, -0.005, 'a', 'woodx')] + [box(t, 0.7, d - 0.05, s * (w / 2 - 0.02), 0.12, -0.005, 'a', 'woody') for s in (-1, 1)] + [box(w - 0.04, 0.69, 0.016, 0, 0.13, -d / 2 + 0.02, IN)] + [box(t, 0.69, d - 0.05, s * 0.2, 0.13, 0, 'a', 'woody') for s in (-1, 1)]
    feet = [cyl(0.014, 0.12, s * (w / 2 - 0.06), 0, q * 0.2, 'c', 'metal', top=0.022, n=12) for s in (-1, 1) for q in (-1, 1)]
    B('kit-double-vanity', 'Double vanity', [w, 1.06, d], 'water', hole_top(w, d, H, 0.034, [(-0.45, 0.42, 0.28), (0.45, 0.42, 0.28)], 0.03) + sunk(-0.45, H - 0.034, 0.03, 0.42, 0.28) + sunk(0.45, H - 0.034, 0.03, 0.42, 0.28) + body + feet
      + [q for s in (-1, 1) for q in front(0.295, 0.69, s * 0.6475, 0.13, z0) + front(0.295, 0.69, s * 0.3525, 0.13, z0) + pull(s * 0.525, 0.64, 0.14, z=z0 + 0.02) + pull(s * 0.475, 0.64, 0.14, z=z0 + 0.02)]
      + [q for i in range(3) for q in front(0.4, 0.23, 0, 0.13 + i * 0.23, z0, 'woodx', rail=0.045) + pull(0, 0.245 + i * 0.23, 0.14, 'x', z0 + 0.011)] + basin_tap(-0.45, H, -0.175) + basin_tap(0.45, H, -0.175) + [box(w, 0.1, 0.016, 0, H, -d / 2 + 0.008, 'b', 'marble')] + move(towels(0, 0, 0, 0.3, 0.2, 2), 0, H, -0.08),
      back=True, surfaces=[surf(0, H, 0.12, 0.42, 0.2), surf(-0.73, H, 0.02, 0.1, 0.4), surf(0.73, H, 0.02, 0.1, 0.4)])
    B('kit-pedestal', 'Pedestal basin', [0.55, 1.02, 0.46], 'water', [lathe([[0.001, 0], [0.135, 0], [0.14, 0.02], [0.125, 0.045], [0.1, 0.07], [0.078, 0.16], [0.07, 0.4], [0.082, 0.58], [0.12, 0.68], [0.001, 0.7]], 0, 0, -0.03, 'b', 'gloss', n=24, sc=[1, 1, 0.85])] + round_basin(0, 0.66, 0.0, 0.272, 0.84, 0.19)
      + [box(0.4, 0.05, 0.12, 0, 0.805, -0.165, 'b', 'gloss', r=0.02)] + basin_tap(0, 0.853, -0.165, 0.14, 0.12, 0.11), cols='bath-white', back=True)
    B('kit-wall-basin', 'Stone wall basin', [0.5, 1.06, 0.4], 'water', [box(0.5, 0.17, 0.02, 0, 0.69, 0.19, 'b', 'marble', r=0.005), box(0.5, 0.17, 0.09, 0, 0.69, -0.155, 'b', 'marble', r=0.005), box(0.46, 0.03, 0.32, 0, 0.69, 0.03, 'b', 'marble')] + [box(0.02, 0.17, 0.32, s * 0.24, 0.69, 0.035, 'b', 'marble', r=0.005) for s in (-1, 1)]
      + [box(0.45, 0.006, 0.28, 0, 0.785, 0.035, '#c9e6ea', g='water'), cyl(0.018, 0.004, 0, 0.72, 0.03, 'c', 'metal', n=12)] + basin_tap(0, 0.86, -0.15, 0.17, 0.14, 0.12)
      + [box(0.5, 0.012, 0.012, 0, 0.55, 0.185, 'c', 'metal')] + [box(0.012, 0.15, 0.012, s * 0.236, 0.55, 0.185, 'c', 'metal') for s in (-1, 1)] + [box(0.012, 0.012, 0.38, s * 0.236, 0.55, 0, 'c', 'metal') for s in (-1, 1)] + draped(0.03, 0.32, 0.572, 0.34, 0.28, 0.187, 'd')
      + [cyl(0.016, 0.16, 0, 0.53, 0, 'c', 'metal', n=10), cyl(0.032, 0.09, 0, 0.46, 0, 'c', 'metal', n=14), tube(0.011, [[0, 0.5, 0], [0, 0.45, -0.06], [0, 0.49, -0.12], [0, 0.49, -0.19]], 'c', 'metal')], back=True)
    # An oval tub, with a tap standing on the floor behind it.
    tub = [[0.001, 0.0], [0.27, 0.0], [0.3, 0.02], [0.345, 0.2], [0.385, 0.46], [0.4, 0.56], [0.398, 0.572], [0.386, 0.575], [0.374, 0.568], [0.36, 0.46], [0.32, 0.2], [0.001, 0.16]]
    B('kit-tub', 'Oval tub', [1.7, 0.95, 0.8], 'water', [lathe(tub[:7], 0, 0, 0, 'a', 'gloss', n=40, sc=[2.12, 1, 0.99]), lathe(tub[6:], 0, 0, 0, 'b', 'gloss', n=40, sc=[2.12, 1, 0.99]), cyl(0.35, 0.012, 0, 0.42, 0, '#c4e4ea', None, g='water', sc=[2.12, 1, 0.99], n=32)]
      + [cyl(0.026, 0.01, 0.55, 0, -0.365, 'c', 'metal', n=14), tube(0.012, [[0.55, 0, -0.365], [0.55, 0.75, -0.365], [0.55, 0.87, -0.34], [0.53, 0.87, -0.24], [0.52, 0.8, -0.18]], 'c', 'metal'), rod(0.007, 0.13, 0.55, 0.68, -0.365, 'c', n=8), rod(0.009, 0.16, 0.63, 0.72, -0.35, 'c', axis='y'), ball(0.02, 0.014, 0.02, 0.63, 0.8, -0.34, 'c', 'metal')],
      cols='bath-tub', seats=[{'p': [-0.35, 0.3, 0], 'pose': 'sit', 'ry': 90}], surfaces=[surf(0.05, 0.572, 0, 0.5, 0.8)])
    w, d, H = 1.1, 0.9, 2.1
    B('kit-shower', 'Glass shower', [w, H, d], 'water', [box(w, 0.05, d, 0, 0, 0, 'b', 'tile', r=0.006), box(0.5, 0.004, 0.05, 0, 0.05, -0.34, 'c', 'metal')]
      + [box(0.012, H - 0.12, d - 0.03, w / 2 - 0.02, 0.05, 0, '#cfe6e6', None, g='glass'), box(0.62, H - 0.12, 0.012, 0.23, 0.05, d / 2 - 0.02, '#cfe6e6', None, g='glass')]
      + [box(0.022, 0.022, d, w / 2 - 0.02, H - 0.075, 0, 'c', 'metal'), box(0.62, 0.022, 0.022, 0.23, H - 0.075, d / 2 - 0.02, 'c', 'metal'), box(0.018, 0.018, d - 0.03, -0.08, H - 0.073, 0, 'c', 'metal'), box(0.018, H - 0.12, 0.018, w / 2 - 0.02, 0.05, d / 2 - 0.02, 'c', 'metal'), box(0.018, H - 0.12, 0.018, -0.08, 0.05, d / 2 - 0.02, 'c', 'metal')]
      + [box(w, H - 0.06, 0.02, 0, 0.05, -d / 2 + 0.01, 'b', 'tile')] + [tube(0.0105, [[-0.05, 0.95, -0.4], [-0.05, 2.0, -0.4], [-0.05, 2.06, -0.34], [-0.05, 2.06, -0.12]], 'c', 'metal'), cyl(0.012, 0.03, -0.05, 2.02, -0.12, 'c', 'metal', n=8), cyl(0.13, 0.014, -0.05, 2.006, -0.12, 'c', 'metal', n=28), rod(0.013, 0.26, -0.05, 1.05, -0.4, 'c', n=10)] + [rod(0.022, 0.03, -0.05 + s * 0.145, 1.05, -0.4, 'c', n=12) for s in (-1, 1)]
      + [cyl(0.014, 0.17, 0.09, 1.38, -0.37, 'c', 'metal', n=8, e=[20, 0, 0]), cyl(0.036, 0.02, 0.09, 1.53, -0.335, 'c', 'metal', n=16, e=[70, 0, 0]), tube(0.006, [[0.09, 1.38, -0.38], [0.16, 1.0, -0.36], [0.1, 0.75, -0.36], [0.02, 0.95, -0.4]], 'c', 'metal')]
      + [box(0.34, 0.022, 0.1, 0.34, 1.12, -0.38, 'b', 'tile', r=0.004), cyl(0.028, 0.15, 0.25, 1.142, -0.38, CROCK2, 'gloss', n=12), cyl(0.028, 0.12, 0.33, 1.142, -0.38, '#a5764c', 'gloss', n=12), box(0.08, 0.03, 0.05, 0.43, 1.142, -0.38, '#f6ead3', None, r=0.012)], back=True)
    bowlp = [[0.001, 0], [0.13, 0], [0.135, 0.02], [0.125, 0.12], [0.15, 0.26], [0.19, 0.36], [0.195, 0.385], [0.001, 0.385]]
    B('kit-toilet', 'Toilet', [0.42, 0.8, 0.68], 'water', [lathe(bowlp, 0, 0, 0.09, 'b', 'gloss', n=28, sc=[0.96, 1, 1.2]), box(0.25, 0.385, 0.3, 0, 0, -0.17, 'b', 'gloss', r=0.03), box(0.38, 0.36, 0.17, 0, 0.37, -0.245, 'b', 'gloss', r=0.022), box(0.4, 0.028, 0.19, 0, 0.73, -0.245, 'b', 'gloss', r=0.012)]
      + [cyl(0.195, 0.022, 0, 0.385, 0.09, 'a', 'woodz', sc=[0.98, 1, 1.22], n=30, r=0.008), cyl(0.192, 0.02, 0, 0.407, 0.09, 'a', 'woodz', sc=[0.98, 1, 1.22], n=30, r=0.009), cyl(0.028, 0.008, 0, 0.757, -0.245, 'c', 'metal', n=16)] + [box(0.03, 0.03, 0.04, s * 0.08, 0.395, -0.135, 'c', 'metal', r=0.006) for s in (-1, 1)], cols='bath-white', back=True)
    MIR = '#dbe5e8'
    B('kit-bath-mirror', 'Tall mirror', [0.62, 0.92, 0.05], 'closet', [box(0.62, 0.92, 0.03, 0, -0.46, 0.015, 'c', 'metal', r=0.012), box(0.59, 0.89, 0.012, 0, -0.445, 0.028, MIR, 'gloss', r=0.004)], place='wall')
    B('kit-round-mirror', 'Round mirror', [0.74, 0.74, 0.05], 'closet', [torus(0.355, 0.012, 0, 0, 0.022, 'c', 'metal', n=48), cyl(0.355, 0.02, 0, -0.01, 0.014, MIR, 'gloss', e=[90, 0, 0], n=48, r=0.003)], place='wall')
    B('kit-towel-rail', 'Towel rail', [0.7, 0.55, 0.1], 'wobble', [rod(0.008, 0.68, 0, 0.235, 0.065, 'c')] + [q for s in (-1, 1) for q in (rod(0.008, 0.06, s * 0.31, 0.235, 0.035, 'c', axis='z'), rod(0.02, 0.01, s * 0.31, 0.235, 0.006, 'c', axis='z', n=14))]
      + draped(-0.14, 0.3, 0.25, 0.5, 0.42, 0.065, 'd') + draped(0.165, 0.22, 0.25, 0.38, 0.34, 0.065, 'b') + [box(0.222, 0.03, 0.004, 0.165, -0.08, 0.09, 'd', 'linen')], cols='bath-white', place='wall')
    lz = lambda y: 0.15 - y * 0.178
    B('kit-towel-ladder', 'Towel ladder', [0.52, 1.75, 0.36], 'wobble', [box(0.03, 1.77, 0.045, s * 0.24, -0.008, 0.15 - 0.156, 'a', 'woody', r=0.006, e=[-10.1, 0, 0]) for s in (-1, 1)] + [rod(0.013, 0.46, 0, y, lz(y), 'a', 'woodx') for y in (0.35, 0.72, 1.09, 1.46)]
      + draped(-0.06, 0.3, 1.485, 0.52, 0.4, lz(1.46) + 0.004, 'd') + draped(0.02, 0.36, 0.745, 0.5, 0.36, lz(0.72) + 0.004, 'b') + draped(0.12, 0.2, 1.115, 0.3, 0.26, lz(1.09) + 0.004, 'b'), cols='bath-wood', mats={}, back=True)
    B('kit-bath-mat', 'Tufted bath mat', [0.9, 0.04, 0.58], 'wobble', [box(0.86, 0.03, 0.54, 0, 0.002, 0, 'd', 'boucle', r=0.012)] + [box(0.8, 0.008, 0.035, 0, 0.028, z, 'b', 'boucle', r=0.003) for z in (-0.2, -0.1, 0, 0.1, 0.2)] + [box(0.012, 0.012, 0.03, s * 0.44, 0.004, -0.25 + i * 0.0555, 'd') for s in (-1, 1) for i in range(10)], place='rug', cat='rug', cols='bath-white')
    B('kit-stool-bath', 'Bath stool', [0.4, 0.45, 0.32], 'wobble', [box(0.4, 0.032, 0.3, 0, 0.418, 0, 'a', 'woodx', r=0.012), box(0.32, 0.02, 0.22, 0, 0.16, 0, 'a', 'woodx', r=0.005)] + [box(0.03, 0.42, 0.03, s * 0.155, 0, q * 0.11, 'a', 'woody', r=0.006, e=[q * -2.5, 0, s * 2.5]) for s in (-1, 1) for q in (-1, 1)] + [rod(0.045, 0.26, 0, 0.224, -0.05 + i * 0.095, 'db'[i], 'linen', n=12) for i in range(2)],
      cols='bath-wood', mats={}, surfaces=[surf(0, 0.45, 0, 0.36, 0.26)])
    B('kit-tray', 'Bath tray', [0.8, 0.12, 0.18], 'read', [box(0.8, 0.018, 0.16, 0, 0, 0, 'a', 'woodx', r=0.006)] + [box(0.76, 0.014, 0.012, 0, 0.016, s * 0.074, 'a', 'woodx', r=0.004) for s in (-1, 1)]
      + [cyl(0.036, 0.07, -0.3, 0.018, 0, 'b', 'gloss', n=16), cyl(0.032, 0.004, -0.3, 0.084, 0, '#fbf3df', n=14), cyl(0.0035, 0.02, -0.3, 0.086, 0, DARK, n=5), ball(0.006, 0.013, 0.006, -0.3, 0.103, 0, '#ffd98a', None, g='glow')]
      + [box(0.13, 0.008, 0.125, -0.068, 0.034, 0, '#fbf6ea', None, r=0.003, e=[0, 0, 9]), box(0.13, 0.008, 0.125, 0.058, 0.034, 0, '#fbf6ea', None, r=0.003, e=[0, 0, -9]), box(0.275, 0.006, 0.135, -0.005, 0.02, 0, 'd', 'linen')] + [bowl(0.29, 0.018, 0.0, 0.04, 0.04, 'b'), box(0.05, 0.022, 0.035, 0.29, 0.035, 0, '#f3e9d6', None, r=0.01)],
      cols='bath-wood', mats={}, place='small', cat='small')
if __name__ == '__main__':
    low_units(); tall_units(); islands(); wall_units(); bath()
    L.save('src/data/items-kit.json'); save_colors('src/data/colors-kit.json', SETS); print(len(L.items), 'things')
