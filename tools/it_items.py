"""The few pieces the villa above the sea needed and nobody had: a bed under a painted lemon tree, a bench built of tiles, a round table with a painted star, white iron chairs,
a lemon tree in a big garland pot, bougainvillea on a trellis, a low tiled table and a lamp of lemon twigs. Run: python3 tools/it_items.py. Writes items-riviera.json and colors-riviera.json.
Slots: a plaster, iron or clay, b painted lines, c fruit or bloom, d tile ground or cloth."""
from mag_kit import *
S_ = Shelf('coastal', 'riviera')
MT = 'metal'
LEAF, LEAF2, WOOD = '#5f9355', '#84ad62', '#7d624a'

def paint(shape, w, h, x, y, z, c, up=False, roll=0, n=3, t=0.006):
    """A brush stroke on a tile: standing towards the player, or lying on top."""
    return flat(shape, w, h, t, x, y, z, c, 'gloss', n=n, e=[-90, roll, 0] if up else [0, 0, roll])

def star(x, y, z, R, up=False, c='b', c2='c', n=8, pale='#9fc0dc'):
    """A painted star flower."""
    out = []
    for i in range(n):
        a = i / n * 360; k = R * (1 if i % 2 == 0 else 0.76); r = math.radians(a); u, v = math.sin(r) * k * 0.5, math.cos(r) * k * 0.5
        out.append(flat('leaf', R * 0.26, k, 0.005, x + u, y if up else y + v, z - v if up else z, c if i % 2 == 0 else pale, None, n=3, e=[-90, 0, -a] if up else [0, 0, -a]))
    return out + [cyl(R * 0.2, 0.008, x, y - 0.002, z, c2, None, n=8, r=0) if up else ball(R * 0.2, R * 0.2, 0.006, x, y - R * 0.2, z + 0.001, c2, None, n=8)]

def lemon(x, y, z, k=1.0, roll=20, c='c', turn=0, g=None):
    return [ball(0.036 * k, 0.05 * k, 0.036 * k, x, y - 0.05 * k, z, c, None, n=7, e=[0, turn, roll], **({'g': g} if g else {}))]

def twig(x, y, z, k=1.0, mir=1):
    """Two painted lemons with leaves, flat on a tile."""
    f = lambda sh, w, h, u, v, c, r: flat(sh, w * k, h * k, 0.005, x + u * k * mir, y + v * k, z, c, None, n=5 if sh == 'leaf' else 7, e=[0, 0, r * mir])
    return [f('leaf', 0.035, 0.075, -0.02, 0.055, LEAF, 60), f('leaf', 0.035, 0.08, 0.035, 0.052, LEAF, -55), f('leaf', 0.03, 0.06, 0.005, 0.07, LEAF2, -5), ball(0.028 * k, 0.036 * k, 0.006, x - 0.024 * k * mir, y - 0.045 * k, z, 'c', None, n=8, e=[0, 0, 22 * mir]), ball(0.028 * k, 0.036 * k, 0.006, x + 0.03 * k * mir, y - 0.035 * k, z, 'c', None, n=8, e=[0, 0, -18 * mir])]

# ---------- the bed: an arch of plaster around a painted lemon tree ----------
def lemon_bed():
    Z = -1.02
    out = [part('arch', (1.84, 1.62, 0.1, 0.11), (0, 0, Z), 'a', None, flare=0.62, n=20), part('arch', (1.62, 1.5, 0.03), (0, 0.02, Z + 0.045), 'd', 'gloss', flare=0.62, n=20)]
    # The joints of the tiles.
    out += [box(1.6, 0.004, 0.004, 0, 0.62 + i * 0.2, Z + 0.061, '#e2d8c6', None, r=0) for i in range(3)] + [box(0.004, 0.86 - abs(i) * 0.1, 0.004, i * 0.2, 0.42, Z + 0.061, '#e2d8c6', None, r=0) for i in range(-3, 4)]
    zf = Z + 0.067
    out += [tube(0.013, [[0, 0.5, zf], [0.015, 0.78, zf], [-0.005, 1.0, zf]], WOOD, None, n=2)] + [tube(0.008, [[0, 0.9, zf], [s * 0.16, 1.04, zf], [s * w, h, zf]], WOOD, None, n=2) for s in (-1, 1) for w, h in ((0.44, 1.1), (0.3, 1.27))]
    for i in range(40):
        a = i * 2.39996; r = math.sqrt((i + 0.5) / 40); x, y = math.sin(a) * r * 0.52, 1.13 + math.cos(a) * r * 0.29
        out.append(flat('leaf', 0.062, 0.13, 0.005, x, y, zf + 0.002 + (i % 3) * 0.001, LEAF if i % 3 else LEAF2, None, n=3, e=[0, 0, -math.degrees(a) + (i % 5 - 2) * 14]))
    out += [ball(0.036, 0.046, 0.008, x, y - 0.046, zf + 0.006, 'c', None, n=9, e=[0, 0, r]) for x, y, r in ((-0.36, 1.14, 18), (-0.16, 1.02, -12), (0.13, 1.24, 14), (0.36, 1.12, -20), (0.02, 1.08, 8), (-0.2, 1.29, 10), (0.24, 0.98, 20), (-0.42, 1.0, -8), (0.42, 1.27, 12))]
    out += [paint('leaf', 0.05, 0.16, s * 0.68, 0.72 + i * 0.17, zf, 'b', roll=s * (18 if i % 2 else -24)) for s in (-1, 1) for i in range(4)] + [tube(0.007, [[s * 0.61, 0.6, zf], [s * 0.61, 1.12, zf]], 'b', None, n=2) for s in (-1, 1)]
    out += [box(1.86, 0.24, 2.04, 0, 0.0, 0.02, 'a', None, r=0.05), box(1.88, 0.05, 0.02, 0, 0.13, 1.045, 'b', None, r=0.004)]
    out += [paint('leaf', 0.05, 0.09, -0.84 + i * 0.12, 0.075, 1.05, 'b' if i % 2 else 'c', roll=45 if i % 2 else -45) for i in range(15)]
    return out + bed(1.7, 0.24, 1.98, 0.03, linen='#fbf8f2', throw='b', tf='stripe', f='linen')
S_.add('riviera-bed', 'Lemon tree bed', 'rest', lemon_bed(), 'seat', back=True, seats=lie(0.5), styles='palazzo cottage farmhouse')

# ---------- a bench built of plaster and tiles ----------
def bench():
    out = [box(1.9, 0.4, 0.66, 0, 0, 0.01, 'a', None, r=0.03), box(1.94, 0.05, 0.7, 0, 0.385, 0.01, 'a', None, r=0.02), box(1.9, 0.98, 0.12, 0, 0, -0.3, 'a', None, r=0.05), box(0.13, 0.62, 0.66, 0.885, 0, 0.01, 'a', None, r=0.05, mir='x')]
    for i in range(8):
        x = -0.7875 + i * 0.225
        out += [box(0.205, 0.205, 0.012, x, 0.09, 0.338, 'd', 'gloss', r=0.002)]
        out += twig(x, 0.2, 0.347, 1.0, 1 if i % 4 else -1) if i % 2 == 0 else star(x, 0.1925, 0.347, 0.092)
    out += [box(1.86, 0.012, 0.012, 0, y, 0.34, 'b', None, r=0) for y in (0.066, 0.31)]
    out += [box(0.79, 0.12, 0.58, s * 0.405, 0.425, 0.035, 'd', 'linen', r=0.05) for s in (-1, 1)] + [tube(0.007, [[s * 0.03, 0.485, 0.325], [s * 0.78, 0.485, 0.325]], 'b', None, n=2) for s in (-1, 1)]
    out += [pillow(-0.6, 0.53, -0.13, 0.42, None, 'b', 'stripe', -16, 14), pillow(0.6, 0.53, -0.13, 0.42, None, 'b', 'stripe', -16, -14), pillow(0.24, 0.53, -0.1, 0.34, None, 'c', 'linen', -20, -6)]
    return out
S_.add('riviera-bench', 'Tiled bench', 'rest', bench(), 'seat', back=True, seats=sit(-0.42, 0.42, y=0.54, z=0.1), styles='palazzo beachy boho')

# ---------- a round table with a painted star, and iron chairs with a curl ----------
def ring_of(n, R, f):
    return [f(math.sin(i / n * 6.2832) * R, -math.cos(i / n * 6.2832) * R, i / n * 360, i) for i in range(n)]
def table():
    y = 0.742
    out = [cyl(0.52, 0.03, 0, 0.71, 0, 'd', 'gloss', r=0.006, n=36), ring(0.52, 0.014, 0, 0.725, 0, 'a', None, e=[90, 0, 0], n=36), ring(0.47, 0.007, 0, y - 0.004, 0, 'b', None, e=[90, 0, 0], n=32), ring(0.3, 0.005, 0, y - 0.003, 0, 'b', None, e=[90, 0, 0], n=26)]
    out += star(0, y, 0, 0.27, True, n=16)
    out += ring_of(12, 0.385, lambda x, z, a, i: ball(0.028, 0.004, 0.036, x, y - 0.002, z, 'c', None, n=8, e=[0, -a, 0]) if i % 2 == 0 else flat('leaf', 0.045, 0.12, 0.005, x, y, z, 'b', None, n=3, e=[-90, 0, -a]))
    out += ring_of(12, 0.385, lambda x, z, a, i: flat('leaf', 0.03, 0.07, 0.005, x + math.sin(math.radians(a + 90)) * 0.045, y, z - math.cos(math.radians(a + 90)) * 0.045, LEAF, None, n=3, e=[-90, 0, -a - 70]) if i % 2 == 0 else [])
    # The foot: a slim stem and three scrolls.
    out += [lathe([[0, 0], [0.03, 0], [0.024, 0.2], [0.04, 0.26], [0.024, 0.32], [0.03, 0.54], [0.09, 0.6], [0, 0.6]], 0, 0.11, 0, 'a', None, 12)]
    for k in range(3):
        a = k * 2.0944 + 0.5236; s, c = math.sin(a), math.cos(a); P = lambda r, h: [s * r, h, c * r]
        out += [tube(0.015, [P(0.02, 0.34), P(0.15, 0.3), P(0.2, 0.16), P(0.27, 0.04), P(0.36, 0.018), P(0.38, 0.07), P(0.33, 0.085)], 'a', None, n=9), tube(0.011, [P(0.03, 0.48), P(0.16, 0.53), P(0.21, 0.63), P(0.15, 0.68), P(0.11, 0.62)], 'a', None, n=7)]
    return out
S_.add('riviera-table', 'Painted round table', 'table', table(), 'wobble', under=True, surfaces=[top(0.74, 0.74, 0.744)], styles='palazzo cottage boho')
def chair():
    z = -0.19
    out = [cyl(0.205, 0.022, 0, 0.43, 0, 'a', None, r=0.006, n=22), box(0.38, 0.06, 0.38, 0, 0.448, 0.005, 'd', 'linen', r=0.028)]
    out += [rod((0.17, 0.0, 0.17), (0.145, 0.44, 0.13), 0.011, 'a', None, mir='x', n=6), rod((0.175, 0.0, -0.21), (0.15, 0.44, -0.14), 0.011, 'a', None, mir='x', n=6), ring(0.15, 0.006, 0, 0.2, -0.01, 'a', None, e=[90, 0, 0], n=16)]
    out += [tube(0.012, [[-0.165, 0.43, z + 0.05], [-0.185, 0.66, z], [-0.15, 0.85, z - 0.035], [0, 0.93, z - 0.045], [0.15, 0.85, z - 0.035], [0.185, 0.66, z], [0.165, 0.43, z + 0.05]], 'a', None, n=12)]
    # Two scrolls and a small lemon where they meet.
    out += [tube(0.008, [[s * 0.012, 0.45, z + 0.04], [s * 0.05, 0.58, z + 0.01], [s * 0.13, 0.66, z], [s * 0.13, 0.75, z - 0.02], [s * 0.07, 0.77, z - 0.022], [s * 0.055, 0.71, z - 0.015], [s * 0.095, 0.7, z - 0.012]], 'a', None, n=9) for s in (-1, 1)]
    out += lemon(0, 0.82, z - 0.03, 0.62, 0) + [flat('leaf', 0.03, 0.075, 0.008, s * 0.04, 0.835, z - 0.03, LEAF, None, n=4, e=[0, 0, s * -58]) for s in (-1, 1)]
    return out
S_.add('riviera-chair', 'White iron chair', 'rest', chair(), 'seat', tuck=True, seats=sit(0, y=0.49, z=0.05), styles='palazzo cottage paris')

# ---------- a low table: eighteen tiles in a wooden frame ----------
def low():
    out = [box(1.2, 0.05, 0.68, 0, 0.36, 0, 'a', 'woodx', r=0.014), part('box', (0.05, 0.36, 0.05), (0.54, 0, 0.28), 'a', 'woody', r=0.01, mir='xz'), box(1.0, 0.03, 0.46, 0, 0.12, 0, 'a', 'woodx', r=0.008)]
    for j in range(3):
        for i in range(6):
            x, z = -0.4625 + i * 0.185, (j - 1) * 0.185
            out.append(box(0.176, 0.012, 0.176, x, 0.402, z, 'd', 'gloss', r=0.002))
            if (i + j) % 2: out += star(x, 0.416, z, 0.08, True, n=8)
            else: out += [ball(0.024, 0.003, 0.034, x + u, 0.413, z + v, 'c', None, n=8, e=[0, r, 0]) for u, v, r in ((-0.024, 0.02, 20), (0.026, 0.012, -20))] + [flat('leaf', 0.028, 0.06, 0.005, x + u, 0.416, z - 0.042, LEAF, None, n=3, e=[-90, 0, r]) for u, r in ((-0.026, 62), (0.028, -62))]
    return out + pile(-0.2, 0.15, 0, ['b', 'c'], 0.34, 0.25) + [lathe([[0, 0], [0.07, 0], [0.13, 0.06], [0.14, 0.09], [0.125, 0.07], [0, 0.02]], 0.26, 0.15, 0, 'd', 'gloss', 14)]
S_.add('riviera-coffee', 'Tiled coffee table', 'table', low(), 'wobble', surfaces=[top(1.04, 0.5, 0.418)], styles='boho farmhouse beachy', cols='-wood')

# ---------- a lemon tree in a big pot with garlands ----------
def urn(R=0.27, H=0.46):
    out = [lathe([[0, 0], [R * 0.62, 0], [R * 0.66, 0.03], [R * 0.62, 0.05], [R * 0.84, H * 0.5], [R * 0.94, H * 0.82], [R * 0.93, H * 0.86], [R * 1.06, H * 0.88], [R * 1.08, H * 0.97], [R, H], [R * 0.9, H], [R * 0.88, H - 0.03], [0, H - 0.03]], 0, 0, 0, 'a', None, 26), cyl(R * 0.86, 0.012, 0, H - 0.04, 0, '#5d4636', None, n=16, r=0)]
    n = 6
    for i in range(n):
        a = i / n * 6.2832; b = a + 6.2832 / n; m = (a + b) / 2; r1, r2 = R * 0.945, R * 0.86
        out += [tube(0.012, [[math.sin(a) * r1, H * 0.74, math.cos(a) * r1], [math.sin(m) * r2, H * 0.5, math.cos(m) * r2], [math.sin(b) * r1, H * 0.74, math.cos(b) * r1]], 'b', None, n=6), ball(0.022, 0.022, 0.022, math.sin(a) * r1, H * 0.74 - 0.022, math.cos(a) * r1, 'd', None, n=7)]
    return out
def tree():
    y = 1.5
    crown = [ball(r * 0.86, r * 0.8, r * 0.82, x, v - r * 0.8, z, LEAF, None, n=9, g='sway') for x, v, z, r in ((0, y, 0, 0.4), (0.25, y - 0.12, 0.06, 0.26), (-0.26, y - 0.08, 0.04, 0.28), (0.06, y + 0.26, 0.02, 0.27))]
    for x, v, z, r, k in ((0, y, 0, 0.42, 1), (0.25, y - 0.12, 0.06, 0.27, 0.8), (-0.26, y - 0.08, 0.04, 0.29, 0.8), (0.06, y + 0.26, 0.02, 0.28, 0.8)):
        crown += [part('swag', (0.036, 0.12, 0.055, 1), (x, v + math.sin(e) * r * 0.86, z), LEAF if j % 2 else LEAF2, None, shape='leaf', n=round(n * k), tip=j, pts=[[math.sin(a) * r * 0.9 * math.cos(e), 0, math.cos(a) * r * 0.9 * math.cos(e)] for a in [i * 0.785 for i in range(8)]], g='sway') for j, (e, n) in enumerate(((-0.7, 14), (-0.15, 22), (0.35, 22), (0.85, 16)))]
    fruit = [lemon(math.sin(a) * math.sin(b) * 0.5, y + 0.03 + math.cos(b) * 0.43, math.cos(a) * math.sin(b) * 0.45, 1.05, r, g='sway') for a, b, r in ((0.2, 1.3, 14), (1.0, 1.85, -10), (-0.9, 1.6, 20), (-0.35, 0.75, -16), (0.85, 0.85, 12), (-0.4, 2.15, 8), (0.55, 1.75, -18), (-1.5, 1.0, 10), (1.6, 1.3, -12), (2.7, 1.5, 0), (3.7, 1.2, 0), (-0.75, 1.1, 24), (0.1, 1.85, 6))]
    return [urn(), tube(0.032, [[0, 0.42, 0], [0.025, 0.7, 0.01], [-0.015, 0.95, 0], [0.01, 1.2, 0]], WOOD, 'woody', n=8), tube(0.018, [[0, 0.95, 0], [0.12, 1.12, 0.02], [0.24, 1.32, 0.04]], WOOD, None, n=4), tube(0.018, [[0, 0.98, 0], [-0.14, 1.14, 0], [-0.25, 1.34, 0.03]], WOOD, None, n=4), crown, fruit]
S_.add('riviera-lemon-tree', 'Lemon tree in a big pot', 'green', tree(), 'bloom', styles='palazzo farmhouse beachy', cols='-pot')

# ---------- bougainvillea climbing a trellis ----------
def climber():
    out = [box(1.04, 0.36, 0.34, 0, 0, 0, 'a', None, r=0.03), box(1.1, 0.06, 0.4, 0, 0.32, 0, 'a', None, r=0.02), box(0.98, 0.02, 0.28, 0, 0.37, 0, '#5d4636', None, r=0)]
    out += star(0, 0.18, 0.173, 0.1) + [paint('leaf', 0.05, 0.14, s * (0.2 + k * 0.1), 0.18, 0.173, 'b', roll=90 + s * (24 if k % 2 else -24)) for s in (-1, 1) for k in range(3)]
    out += [rod((x, 0.36, -0.1), (x * 1.04, 2.06, -0.12), 0.012, 'd', None, n=5) for x in (-0.46, -0.23, 0, 0.23, 0.46)] + [rod((-0.5, y, -0.105), (0.5, y, -0.105), 0.01, 'd', None, n=5) for y in (0.7, 1.05, 1.4, 1.75, 2.04)]
    out += [tube(0.014, [[x0, 0.38, -0.03], [x1, 0.85, -0.06], [x2, 1.35, -0.05], [x3, 1.85, -0.05]], WOOD, None, n=6) for x0, x1, x2, x3 in ((-0.2, -0.38, -0.2, -0.32), (0.1, 0.0, 0.18, 0.02), (0.3, 0.42, 0.28, 0.4))]
    pts = [(-0.4, 0.62, 0.15), (-0.32, 0.98, 0.18), (-0.42, 1.32, 0.17), (-0.28, 1.62, 0.2), (-0.4, 1.94, 0.18), (-0.06, 1.98, 0.2), (0.24, 2.02, 0.2), (0.43, 1.76, 0.18), (0.38, 1.42, 0.17), (0.14, 1.66, 0.2), (0.44, 1.06, 0.16), (0.04, 1.3, 0.15), (0.12, 0.92, 0.13), (0.36, 0.68, 0.12), (-0.1, 1.64, 0.13), (-0.16, 1.16, 0.12), (0.26, 1.24, 0.12), (-0.1, 0.72, 0.1)]
    for i, (x, y, r) in enumerate(pts):
        out += leafy(x, y, -0.02, r * 1.05, 5, LEAF, 0.042, 0.095, 0.2, LEAF2, i, (1, 1, 0.62)) + [ball(r * 0.78, r * 0.72, r * 0.5, x, y - r * 0.72, 0.0, 'c', None, n=7, g='sway')] + leafy(x, y + 0.035, 0.01, r * 1.0, 9, 'c', 0.052, 0.06, 0.45, None, i + 2, (1, 1, 0.72)) + [ball(0.007, 0.007, 0.007, x + u, y + v, 0.02 + r * 0.72, '#fff3c4', None, n=4) for u, v in ((-0.04, 0.03),)]
    return out
S_.add('riviera-bougainvillea', 'Bougainvillea', 'green', climber(), 'bloom', back=True, styles='palazzo cottage boho', cols='-bloom')

# ---------- a lamp of lemon twigs ----------
def lamp():
    out = [cyl(0.06, 0.03, 0, -0.03, 0, 'b', MT, 0.075, n=12), cyl(0.006, 0.42, 0, -0.44, 0, 'b', MT, n=6), ball(0.045, 0.045, 0.045, 0, -0.52, 0, 'b', MT, n=10)]
    for i in range(6):
        a = i / 6 * 6.2832 + 0.26; s, c = math.sin(a), math.cos(a); P = lambda r, y: [s * r, y, c * r]; Q = lambda r, y, t: [s * r + c * t, y, c * r - s * t]
        out += [tube(0.009, [P(0.02, -0.47), P(0.16, -0.66), P(0.33, -0.68), P(0.43, -0.58)], 'b', MT, n=7), cyl(0.012, 0.04, *P(0.43, -0.6), 'b', MT, 0.03, n=8, r=0)] + glow([ball(0.042, 0.05, 0.042, *P(0.43, -0.565), 'a', None, n=10)])
        for r, y, t in ((0.2, -0.79, 0.03), (0.3, -0.77, -0.035)): q = Q(r, y + 0.055, t); out += lemon(q[0], q[1], q[2], 0.95, 12 if t > 0 else -12, turn=math.degrees(a))
        out += [ball(0.024, 0.062, 0.006, *Q(r, y, t), LEAF if t > 0 else LEAF2, None, n=6, e=[0, math.degrees(a) + (28 if t > 0 else -28), 0 + z]) for r, y, t, z in ((0.1, -0.68, 0.035, 60), (0.17, -0.74, -0.04, 110), (0.25, -0.76, 0.04, 70), (0.34, -0.75, -0.035, 118), (0.4, -0.72, 0.03, 65))]
    return out
S_.add('riviera-lamp', 'Lemon lamp', 'light', lamp(), 'lamp', place='hang', light={'y': -0.6, 'col': '#ffe9b8', 'r': 4.8}, styles='palazzo cottage farmhouse', cols='-lamp')

W_ = '#fbf8f0'
SETS = {
    'riviera': [[W_, '#2f6fb0', '#f4c430', '#fdfaf2'], [W_, '#3f9a8e', '#f4c430', '#fdfaf2'], [W_, '#c8566a', '#f4c430', '#fdf6ee'], ['#eaf3f5', '#2f7f98', '#f29a3c', '#ffffff'], ['#f6e6cf', '#d9733c', '#f4c430', '#fdf8ec'], ['#3b4348', '#2f6fb0', '#f4c430', '#f6f2e8']],
    'riviera-wood': [['#d9b38a', '#2f6fb0', '#f4c430', '#fdfaf2'], ['#fbf8f0', '#2f6fb0', '#f4c430', '#fdfaf2'], ['#a9794f', '#3f9a8e', '#f4c430', '#fdfaf2'], ['#d9b38a', '#c8566a', '#f29a3c', '#fdf6ee'], ['#6b4a34', '#2f7f98', '#f4c430', '#f6f2e8']],
    'riviera-pot': [['#d58c66', '#e7ae8b', '#f7cf3a', '#f0c3a4'], [W_, '#2f6fb0', '#f7cf3a', '#f7cf3a'], ['#e9d9c0', '#cdb491', '#f7cf3a', '#cdb491'], [W_, '#3f9a8e', '#f7cf3a', '#f7cf3a'], ['#7fa9c4', '#fbf8f0', '#f7cf3a', '#fbf8f0'], ['#d58c66', '#e7ae8b', '#f5963c', '#f0c3a4']],
    'riviera-bloom': [[W_, '#2f6fb0', '#e0418f', '#ffffff'], ['#d58c66', '#fbf3e4', '#d83a84', '#fbf6ea'], [W_, '#3f9a8e', '#f0713c', '#ffffff'], [W_, '#6a78c4', '#a65fc4', '#ffffff'], ['#eaf3f5', '#2f7f98', '#fbf4ea', '#ffffff'], ['#d58c66', '#fbf3e4', '#f2a03c', '#8a6a4c']],
    'riviera-lamp': [['#fff6de', '#d6ab55', '#f7cf3a', '#ffffff'], ['#fff6de', '#fbf8f0', '#f7cf3a', '#ffffff'], ['#fff6de', '#4b6b4c', '#f7cf3a', '#ffffff'], ['#fff6de', '#d6ab55', '#f5963c', '#ffffff'], ['#fff6de', '#2f6fb0', '#f7cf3a', '#ffffff']],
}
if __name__ == '__main__':
    short = lambda v: (int(v) if round(v, 3) == int(v) else round(v, 3)) if isinstance(v, float) else [short(q) for q in v] if isinstance(v, list) else {k: short(q) for k, q in v.items()} if isinstance(v, dict) else v
    with open(os.path.join(ROOT, 'src/data/items-riviera.json'), 'w') as o: o.write('[\n' + ',\n'.join(json.dumps(short(d), separators=(',', ':')) for d in S_.items) + '\n]\n')
    with open(os.path.join(ROOT, 'src/data/colors-riviera.json'), 'w') as o: o.write('{\n' + ',\n'.join(f'{json.dumps(k)}: {json.dumps(v)}' for k, v in SETS.items()) + '\n}\n')
    for d in S_.items: print(d['id'], d['size'], len(d['parts']))
