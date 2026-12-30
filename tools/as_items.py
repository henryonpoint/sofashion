"""Furniture for the two homes of Lantern Bay: the apartment high over the harbor, and the wooden garden house. Every piece keeps its own origin and its right name:
Japanese tatami seats, paper lamps and step chests, Chinese lacquer, moon shelves and round-backed chairs, Korean moon jars and tray tables, Thai triangle cushions, and the pale round things of a Seoul cafe.
Run: python3 tools/as_items.py. Writes items-asia.json and colors-asia.json. Slots: a wood, lacquer, glaze or paper, b cloth or trim, c accent or leaf, d paper, stone or mat."""
from mag_kit import *
S_ = Shelf('skyline', 'asia')
SKY, GARDEN = 'skyline', 'engawa'
S_.style = None
MT, W1, W2, WZ = 'metal', 'woodx', 'woody', 'woodz'
BRASS = '#c9a253'

def add(id, name, cat, parts, tap, cols, styles, **k):
    """styles: the first is the look it was made for."""
    S_.style, *more = styles.split(); S_.add('ae-' + id, name, cat, parts, tap, cols='ae-' + cols, styles=' '.join(more), **k)
_tube = tube
def tube(r, pts, *a, n=None, **k):
    """`n` pieces in all along the tube, not for each point: thin lines need few."""
    return _tube(r, pts, *a, n=max(1, round(n / len(pts))) if n else (2 if r < 0.02 else 3), **k)
def bx(w, h, d, x=0, y=0, z=0, c='a', f=None, **k): return box(w, h, d, x, y, z, c, f, r=0, **k)
def around(n, f, a0=0): return [f(math.sin(a0 + i / n * 6.2832), math.cos(a0 + i / n * 6.2832), i / n * 360 + math.degrees(a0), i) for i in range(n)]
def strokes(lines, x, y, s, z, c, r, neon=False, f=None):
    """Brush or neon lines from a drawing one unit high; x, y is its lower left corner."""
    out = []
    for l in lines:
        q = [[x + u * s, y + v * s, z] for u, v in l]
        if neon: out.append(tube(r, q, c, None, g='glow', n=2 if len(q) == 2 else None))
        else: out += [bx(math.dist(a, b) + r * 1.2, r * 2, 0.004, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - r, z, c, f, e=[0, 0, math.degrees(math.atan2(b[1] - a[1], b[0] - a[0]))]) for a, b in zip(q, q[1:])]
    return out
# Real words only, written stroke by stroke: tea, and cafe in Korean.
TEA = [[(0.08, 0.86), (0.92, 0.86)], [(0.34, 0.98), (0.34, 0.75)], [(0.66, 0.98), (0.66, 0.75)], [(0.5, 0.73), (0.3, 0.56), (0.06, 0.45)], [(0.5, 0.73), (0.7, 0.56), (0.94, 0.45)], [(0.22, 0.38), (0.78, 0.38)], [(0.5, 0.54), (0.5, 0.02)], [(0.36, 0.26), (0.2, 0.08)], [(0.64, 0.26), (0.8, 0.08)]]
KA = [[(0.05, 0.84), (0.44, 0.84), (0.4, 0.56), (0.26, 0.32), (0.06, 0.16)], [(0.08, 0.57), (0.39, 0.57)], [(0.66, 0.96), (0.66, 0.04)], [(0.66, 0.52), (0.86, 0.52)]]
PE = [[(0.02, 0.8), (0.44, 0.8)], [(0.0, 0.26), (0.46, 0.26)], [(0.14, 0.8), (0.14, 0.26)], [(0.32, 0.8), (0.32, 0.26)], [(0.46, 0.54), (0.61, 0.54)], [(0.61, 0.9), (0.61, 0.1)], [(0.8, 0.96), (0.8, 0.04)]]
def mountains(w, h, y, z, seed=0, c=('#c9d2cf', '#93a5a3', '#5d7172'), n=3):
    """Ink mountains on paper: pale far ones, darker near ones, each a steep leaf of ink."""
    out = []
    for j in range(3):
        for i in range(n):
            k = ((i * 7 + j * 3 + seed) % 5) / 5; W = w / n * (1.7 - j * 0.25); H = h * (0.6 - j * 0.14) * (0.75 + k * 0.5); u = -w / 2 + W / 2 + i * (w - W) / max(1, n - 1)
            out.append(flat('tri', W, H, 0.002, u, y + H / 2 + (2 - j) * h * 0.13, z + j * 0.0015, c[j], None, n=2, e=[0, 0, 180]))
    return out
def pine(x, y, z, R, n, c='c', c2='#7f9e62', seed=0, g='sway'):
    """One flat cloud of needles, as gardeners shape a pine."""
    return [ball(R, R * 0.36, R * 0.8, x, y - R * 0.2, z, c, None, n=9, g=g)] + [ball(R * 0.46, R * 0.24, R * 0.42, x + math.sin(i * 2.4 + seed) * R * 0.56, y + R * 0.12, z + math.cos(i * 2.4 + seed) * R * 0.42, c2 if i % 2 else c, None, n=7, g=g) for i in range(n)]

# ---------- seats ----------
def crescent():
    """A long crescent of padded columns on a wooden plinth."""
    out = [tube(0.34, arc(1.7, -44, 44, 7, 0, 1.5), 'b', W1, p=(0, 0.06, 0), sc=[1, 0.18, 1])]
    out += [tube(0.42, arc(1.7, -44, 44, 9, 0, 1.5), 'a', 'boucle', p=(0, 0.29, 0), sc=[1, 0.42, 1])] + [ball(0.42, 0.176, 0.42, s * 1.181, 0.114, 0.277, 'a', 'boucle', n=14) for s in (-1, 1)]
    for i in range(15):
        a = math.radians(-49 + i * 7); r = 2.02; out.append(cap(0.128, 0.6, math.sin(a) * r, 0.2, 1.5 - math.cos(a) * r))
    out += [ball(0.15, 0.15, 0.15, -0.82, 0.45, 0.06, 'c', 'velvet', n=14), pillow(0.66, 0.46, -0.05, 0.46, 0.34, 'c', 'linen', -18, -20), pillow(0.9, 0.46, 0.05, 0.4, 0.4, 'd', 'boucle', -16, -26)]
    return move(out, 0, 0, -0.025)
def cap(r, h, x, y, z, c='a', f='boucle', n=10): return cyl(r, h, x, y, z, c, f, None, r=r * 0.85, n=n)
add('crescent-sofa', 'Crescent sofa', 'rest', crescent(), 'seat', 'sky', 'skyline soft quiet modern', back=True, seats=[{'p': [-0.68, 0.48, -0.025], 'pose': 'sit', 'ry': 22}, {'p': [0, 0.48, -0.185], 'pose': 'sit'}, {'p': [0.68, 0.48, -0.025], 'pose': 'sit', 'ry': -22}])

def long_sofa():
    """A low wooden bench sofa: slatted arms, loose cushions, room for a tray."""
    out = [bx(2.3, 0.05, 0.86, 0, 0.24, 0, 'a', W1), bx(2.3, 0.08, 0.05, 0, 0.17, 0.4, 'a', W1), bx(0.06, 0.24, 0.06, 1.08, 0, 0.36, 'a', W2, mir='xz'), bx(0.06, 0.4, 0.05, 1.12, 0.26, 0.38, 'a', W2, mir='x'), bx(0.06, 0.5, 0.05, 1.12, 0.26, -0.4, 'a', W2, mir='x'), box(0.09, 0.04, 0.88, 1.12, 0.62, 0, 'a', WZ, r=0.015, mir='x')]
    out += [bx(0.03, 0.34, 0.03, 1.12, 0.29, -0.28, 'a', W2, mir='x', rep=[5, 0, 0, 0.14])] + [bx(0.035, 0.4, 0.02, -1.0, 0.29, -0.41, 'a', W2, rep=[15, 0.1429, 0, 0]), bx(2.3, 0.05, 0.05, 0, 0.7, -0.41, 'a', W1)]
    out += [soft(1.06, 0.17, 0.76, s * 0.54, 0.29, 0.02, 'b', 'linen', r=0.05) for s in (-1, 1)] + [box(1.04, 0.42, 0.16, s * 0.54, 0.44, -0.29, 'b', 'linen', r=0.06, e=[-10, 0, 0]) for s in (-1, 1)]
    return out + [pillow(-0.82, 0.45, -0.12, 0.42, None, 'c', 'linen', -20, 10), pillow(0.86, 0.45, -0.12, 0.4, None, 'd', 'plaid', -20, -10)]
add('slat-sofa', 'Slatted wood sofa', 'rest', long_sofa(), 'seat', 'wood', 'engawa midcentury boho soft', back=True, seats=sit(-0.52, 0.52, y=0.47, z=0.1))

def round_chair():
    """The round-backed chair of old China: one line of wood runs round the back and down to both hands."""
    out = [bx(0.6, 0.035, 0.48, 0, 0.45, 0.01, 'a', W1), box(0.54, 0.035, 0.42, 0, 0.478, 0.01, 'b', 'linen', r=0.015), rod((0.27, 0, 0.21), (0.27, 0.45, 0.21), 0.019, 'a', W2, mir='x', n=8), rod((0.27, 0, -0.19), (0.25, 0.84, -0.22), 0.018, 'a', W2, mir='x', n=8), bx(0.54, 0.03, 0.03, 0, 0.09, 0.21, 'a', W1), bx(0.03, 0.03, 0.4, 0.27, 0.13, 0.01, 'a', WZ, mir='x'), bx(0.48, 0.06, 0.015, 0, 0.385, 0.225, 'a', W1)]
    out += [tube(0.021, [[-0.33, 0.7, 0.24], [-0.31, 0.73, 0.1], [-0.29, 0.79, -0.1], [-0.2, 0.89, -0.24], [0, 0.93, -0.29], [0.2, 0.89, -0.24], [0.29, 0.79, -0.1], [0.31, 0.73, 0.1], [0.33, 0.7, 0.24]], 'a', W1, n=20), rod((0.28, 0.48, 0.12), (0.31, 0.73, 0.09), 0.013, 'a', W2, mir='x', n=7)]
    return out + [box(0.16, 0.44, 0.018, 0, 0.48, -0.245, 'a', W2, r=0.005, e=[-7, 0, 0]), disc(0.052, 0, 0.8, -0.24, 'c', MT, wall=True, n=16)]
add('round-back-chair', 'Round-back chair', 'rest', round_chair(), 'seat', 'lacquer', 'engawa skyline classic luxurious deco', back=True, tuck=True, seats=sit(0, y=0.51, z=0.06))

def cafe_chair():
    """A round tub chair from a Seoul cafe: one soft shell on a short metal foot."""
    out = [tube(0.075, arc(0.31, -118, 118, 11, 0), 'a', 'boucle', p=(0, 0.58, 0), sc=[1, 1.75, 1])] + [ball(0.075, 0.131, 0.075, s * 0.2737, 0.449, 0.1455, 'a', 'boucle', n=10) for s in (-1, 1)]
    return out + [cyl(0.33, 0.13, 0, 0.33, 0.01, 'a', 'boucle', r=0.05, n=20), cyl(0.27, 0.09, 0, 0.42, 0.03, 'c', 'velvet', r=0.035, n=20), cyl(0.03, 0.3, 0, 0.03, 0, 'd', MT, n=8), cyl(0.24, 0.025, 0, 0, 0, 'd', MT, n=20)]
add('cafe-chair', 'Cafe tub chair', 'rest', cafe_chair(), 'seat', 'cafe', 'skyline soft pastel modern', back=True, tuck=True, seats=sit(0, y=0.5, z=0.07))

def moon_lounge():
    """A deep round rattan bowl with a thick cushion, for a warm balcony."""
    t = dict(e=[62, 0, 0]); out = [part('lathe', (20,), (0, 0.42, -0.02), 'a', 'cane', pts=[[0.1, 0.0], [0.34, 0.07], [0.5, 0.2], [0.55, 0.34]], e=[24, 0, 0]), ring(0.55, 0.026, 0, 0.72, 0.118, 'a', W1, e=[114, 0, 0], n=28)]
    out += [part('lathe', (20,), (0, 0.44, -0.0), 'b', 'linen', pts=[[0, 0.1], [0.3, 0.11], [0.45, 0.2], [0.53, 0.33], [0.49, 0.36], [0.38, 0.25], [0.2, 0.19], [0, 0.18]], e=[24, 0, 0])]
    out += [ring(0.33, 0.026, 0, 0.03, 0, 'a', W1, e=[90, 0, 0], n=22), ring(0.24, 0.02, 0, 0.36, 0, 'a', W1, e=[90, 0, 0], n=18)] + around(6, lambda s, c, a, i: rod((s * 0.33, 0.03, c * 0.33), (s * 0.24, 0.38, c * 0.24), 0.015, 'a', W2, n=6))
    return out + [ball(0.15, 0.13, 0.07, 0.0, 0.76, -0.2, 'c', 'linen', n=12, e=[-20, 0, 0])]
add('rattan-bowl-chair', 'Rattan bowl chair', 'rest', move(moon_lounge(), 0, 0, -0.12), 'seat', 'rattan', 'skyline boho beachy coastal bleached', seats=sit(0, y=0.62, z=0.06))

add('floor-cushion', 'Zabuton floor cushions', 'rest', [soft(0.6, 0.12, 0.56, 0, 0, 0, 'b', 'plaid', r=0.05), soft(0.58, 0.12, 0.54, 0.0, 0.105, 0, 'c', 'linen', r=0.05, e=[0, 5, 0]), soft(0.58, 0.12, 0.54, 0, 0.21, 0, 'd', 'linen', r=0.05, e=[0, -3, 0]), ball(0.016, 0.01, 0.016, 0, 0.325, 0, 'c', None, n=7)] + [tube(0.005, [[sx * 0.27, 0.27, sz * 0.25], [sx * 0.3, 0.255, sz * 0.28], [sx * 0.31, 0.2, sz * 0.29]], 'c', None, n=3) for sx in (-1, 1) for sz in (-1, 1)],
    'seat', 'cloth', 'engawa boho soft', seats=sit(0, y=0.33, z=0.03))

def thai():
    """The triangle cushion of Thailand with its folding mat: stitched bands on both ends."""
    out = [soft(0.62, 0.075, 0.54, 0, 0, 0.6 - i * 0.55, ['b', 'c', 'b'][i], 'stripe' if i != 1 else 'linen', r=0.03) for i in range(3)]
    tri = part('cyl', (0.31, 0.6), (0, 0.095 , -0.5), 'b', 'stripe', n=3, r=0.01, e=[0, 30, 90]); tri['p'] = [0, 0.01, -0.55]
    out += [tri] + [part('cyl', (0.2 - j * 0.07, 0.008), (s * 0.303, 0.306, -0.55), ['d', 'c'][j], None, n=3, r=0, e=[0, 30, 90]) for s in (-1, 1) for j in range(2)]
    return out
add('triangle-cushion', 'Thai triangle cushion', 'rest', thai(), 'seat', 'silk', 'skyline boho beachy retro', seats=sit(0, y=0.12, z=0.05))

def garden_stool():
    """The drum stool of the gardens: glazed, with rows of studs and an opening like an old coin."""
    out = [lathe([[0.13, 0], [0.155, 0.02], [0.19, 0.2], [0.185, 0.28], [0.15, 0.43], [0.13, 0.45], [0, 0.455]], c='a', f='gloss', n=22, q=2)] + [ring(r, 0.007, 0, y, 0, 'b', 'gloss', e=[90, 0, 0], n=22) for r, y in ((0.172, 0.08), (0.171, 0.36))]
    out += around(14, lambda s, c, a, i: ball(0.011, 0.011, 0.011, s * 0.178, 0.1 if i % 2 else 0.325, c * 0.178, 'b', 'gloss', n=6))
    return out + [ring(0.055, 0.009, 0, 0.215, 0.186, 'b', 'gloss', n=16), bx(0.052, 0.052, 0.012, 0, 0.189, 0.186, 'c', None, e=[0, 0, 45])] + [flat('leaf', 0.05, 0.16, 0.006, s * 0.115, 0.22, 0.152, 'b', 'gloss', n=4, e=[0, s * 37, s * 16]) for s in (-1, 1)]
add('garden-stool', 'Porcelain garden stool', 'rest', garden_stool(), 'seat', 'glaze', 'engawa skyline classic paris coastal', seats=sit(0, y=0.47, z=0.03))

add('counter-stool', 'Cafe counter stool', 'rest', [cyl(0.19, 0.075, 0, 0.6, 0, 'a', 'boucle', r=0.034, n=20), cyl(0.17, 0.02, 0, 0.585, 0, 'd', MT, n=18), rod((0.115, 0.585, 0.115), (0.165, 0, 0.165), 0.012, 'd', MT, mir='xz', n=7), ring(0.194, 0.009, 0, 0.21, 0, 'd', MT, e=[90, 0, 0], n=20), tube(0.02, arc(0.17, -62, 62, 7, 0.8), 'a', 'boucle', n=12), rod((0.09, 0.61, -0.14), (0.085, 0.79, -0.148), 0.009, 'd', MT, mir='x', n=6)],
    'seat', 'cafe', 'skyline soft modern pastel', tuck=True, seats=sit(0, y=0.66, z=0.02))

def sunken():
    """A tatami platform with a well for the feet: she sits on the mat and her legs hang under the table, warm and comfortable."""
    H, w, d = 0.4, 2.7, 2.1; ww, wd = 1.3, 0.86; z0 = 0.12; out = []
    side = (w - ww) / 2; out += [bx(side, H - 0.05, d, s * (ww + side) / 2, 0, 0, 'a', W1) for s in (-1, 1)] + [bx(ww, H - 0.05, d / 2 + z0 - wd / 2, 0, 0, -d / 2 + (d / 2 + z0 - wd / 2) / 2, 'a', W1), bx(ww, H - 0.05, d / 2 - z0 - wd / 2, 0, 0, d / 2 - (d / 2 - z0 - wd / 2) / 2, 'a', W1)]
    # The mats lie round the well, each with its cloth border.
    fz, bz = d / 2 - z0 - wd / 2, d / 2 + z0 - wd / 2
    mats = [(-(ww + side) / 2, 0, side, d), ((ww + side) / 2, 0, side, d), (0, -d / 2 + bz / 2, ww, bz), (0, d / 2 - fz / 2, ww, fz)]
    for x, z, a, b in mats: out += [bx(a - 0.012, 0.04, b - 0.012, x, H - 0.045, z, 'd', 'linen')] + ([bx(0.035, 0.004, b - 0.012, x + s * (a / 2 - 0.024), H - 0.004, z, 'c', None) for s in (-1, 1)] if b > a else [bx(a - 0.012, 0.004, 0.035, x, H - 0.004, z + s * (b / 2 - 0.024), 'c', None) for s in (-1, 1)])
    out += [box(w + 0.05, 0.05, 0.045, 0, H - 0.05, d / 2 + 0.01, 'a', W1, r=0.012), box(0.045, 0.05, d, w / 2 + 0.01, H - 0.05, 0, 'a', WZ, r=0.012, mir='x'), bx(ww, 0.012, wd, 0, 0, z0, '#5b4636', W1), box(0.8, 0.2, 0.24, 0, 0, d / 2 + 0.14, 'a', W1, r=0.012)]
    # The table over the well.
    out += [box(1.26, 0.045, 0.8, 0, H + 0.31, z0, 'a', W1, r=0.014), bx(1.14, 0.05, 0.68, 0, H + 0.26, z0, 'a', W1), bx(0.055, H + 0.27, 0.055, 0.52, 0.01, z0 + 0.0, 'a', W2, mir='x')]
    for x, z, r in ((-0.98, 0.12, 90), (0.98, 0.12, -90), (-0.33, -0.63, 0), (0.33, -0.63, 0)): out.append(soft(0.52, 0.07, 0.5, x, H - 0.002, z, 'b', 'plaid', r=0.03, e=[0, r, 0]))
    return out
add('sunken-table', 'Sunken tatami table', 'rest', move(sunken(), 0, 0, -0.12), 'seat', 'tatami', 'engawa boho soft', back=True, under=True,
    seats=[{'p': [-0.33, 0.48, -0.59], 'pose': 'sit'}, {'p': [0.33, 0.48, -0.59], 'pose': 'sit'}, {'p': [-0.86, 0.48, 0.0], 'pose': 'sit', 'ry': 90}, {'p': [0.86, 0.48, 0.0], 'pose': 'sit', 'ry': -90}], surfaces=[top(1.1, 0.66, 0.757, 0, 0.0)])

def pyeongsang():
    """The low wooden deck in a Korean courtyard, where everybody sits on summer evenings."""
    out = [bx(2.1, 0.035, 0.088, 0, 0.375, -0.602 + i * 0.0926, 'a' if i % 3 else 'c', W1) for i in range(14)] + [bx(2.1, 0.09, 0.05, 0, 0.29, 0.6, 'a', W1, mir='z'), bx(0.05, 0.09, 1.2, 1.02, 0.29, 0, 'a', WZ, mir='x'), box(0.09, 0.3, 0.09, 0.96, 0, 0.54, 'a', W2, r=0.012, mir='xz'), bx(0.09, 0.3, 0.09, 0, 0, 0.54, 'a', W2, mir='z')]
    return out + [soft(0.52, 0.07, 0.5, s * 0.6, 0.408, 0.12, 'b', 'linen', r=0.03) for s in (-1, 1)]
add('courtyard-deck', 'Courtyard deck seat', 'rest', pyeongsang(), 'seat', 'wood', 'engawa farmhouse boho', seats=sit(-0.6, 0.6, y=0.49, z=0.32), surfaces=[top(0.5, 1.0, 0.411)])

# ---------- beds ----------
def sky_bed():
    """A low walnut deck, a wide wall of padded panels, and a moon of light behind the pillows."""
    out = [bx(2.36, 0.09, 2.2, 0, 0.1, 0.0, 'b', W1), bx(2.1, 0.1, 1.96, 0, 0, 0, '#4a3a30', None)] + [box(0.386, 0.62 if i in (0, 5) else 0.72, 0.09, -1.0 + i * 0.4, 0.19, -1.075, 'a', 'boucle', r=0.035) for i in range(6)]
    out += glow([disc(0.62, 0, 0.98, -1.115, '#ffe6b8', None, wall=True, n=32)]) + [ring(0.62, 0.018, 0, 0.98, -1.1, 'b', W1, n=32)]
    out += [box(0.3, 0.03, 0.34, s * 1.02, 0.19, -0.82, 'd', 'marble', r=0.01) for s in (-1, 1)]
    return out + bed(1.72, 0.19, 2.04, 0.02, linen='#fbf6ec', throw='c', tf='boucle', f='linen')
add('moonrise-bed', 'Moonrise bed', 'rest', sky_bed(), 'seat', 'sky', 'skyline soft modern luxurious', back=True, seats=lie(0.45))
def futon():
    """A thick futon on two mats, with a low rail of cedar and a quilt with waves."""
    out = [bx(1.0, 0.09, 2.14, s * 0.502, 0, 0, 'd', 'linen') for s in (-1, 1)] + [bx(0.034, 0.094, 2.14, x, 0, 0, 'c', None) for x in (-0.985, -0.02, 0.02, 0.985)]
    out += [box(1.9, 0.06, 0.05, 0, 0.62, -1.02, 'a', W1, r=0.014), bx(1.8, 0.045, 0.035, 0, 0.2, -1.02, 'a', W1), box(0.06, 0.66, 0.06, 0.9, 0.0, -1.02, 'a', W2, r=0.014, mir='x'), bx(0.022, 0.4, 0.018, -0.81, 0.23, -1.02, 'a', W2, rep=[19, 0.09, 0, 0])]
    out += [box(1.5, 0.13, 1.96, 0, 0.09, 0.03, '#fbf6ec', 'linen', r=0.05), box(1.56, 0.12, 1.32, 0, 0.165, 0.33, 'b', 'linen', r=0.055), box(1.57, 0.06, 0.3, 0, 0.245, -0.22, '#fbf6ec', 'linen', r=0.028)]
    out += [tube(0.006, [[-0.7 + k * 0.14, 0.287 - (0.006 if k in (0, 10) else 0), z + (0.05 if k % 2 else -0.05)] for k in range(11)], 'c', None, n=18) for z in (0.14, 0.34, 0.54, 0.74)]
    return out + [box(0.62, 0.15, 0.34, s * 0.36, 0.21, -0.68, '#fbf6ec', 'linen', r=0.06, e=[-10, 0, 0]) for s in (-1, 1)] + [cyl(0.075, 0.5, 0.0, 0.2, -0.46, 'c', 'linen', r=0.03, n=12, e=[0, 0, 90])]
add('futon-bed', 'Futon on tatami', 'rest', futon(), 'seat', 'tatami', 'engawa boho soft', back=True, seats=lie(0.4))

# ---------- tables ----------
def pebbles():
    f = lambda w, d, y, x, z, c, m: ball(w, 0.045, d, x, y, z, c, m, n=26)
    return [f(0.6, 0.36, 0.3, -0.12, -0.02, 'd', 'travertine'), lathe([[0.17, 0], [0.2, 0.05], [0.15, 0.31], [0, 0.31]], -0.3, 0, -0.04, 'd', 'travertine', 14, sc=[1, 1, 0.9]), lathe([[0.13, 0], [0.15, 0.05], [0.11, 0.31], [0, 0.31]], 0.12, 0, 0.03, 'd', 'travertine', 12), f(0.32, 0.27, 0.41, 0.4, 0.09, 'b', W1), lathe([[0.12, 0], [0.13, 0.04], [0.09, 0.43], [0, 0.43]], 0.5, 0, 0.11, 'b', W2, 12)]
add('pebble-table', 'Pebble coffee tables', 'table', pebbles(), 'wobble', 'sky', 'skyline soft quiet bleached', surfaces=[top(0.56, 0.4, 0.388, -0.32, -0.02), top(0.34, 0.3, 0.498, 0.42, 0.09)])
add('round-low-table', 'Round low table', 'table', [cyl(0.5, 0.035, 0, 0.31, 0, 'a', W1, r=0.012, n=32), cyl(0.44, 0.03, 0, 0.285, 0, 'a', W1, n=24)] + [box(0.055, 0.29, 0.055, x, 0, z, 'a', W2, r=0.018, e=[0, 45, 0], mir='xz') for x, z in ((0.26, 0.26),)] + [bx(0.52, 0.03, 0.03, 0, 0.18, 0.26, 'a', W1, mir='z')],
    'wobble', 'wood', 'engawa midcentury boho soft', under=True, surfaces=[top(0.7, 0.7, 0.346)])
def soban():
    """The little Korean tray table: twelve sides, a raised rim, and legs like a cat's."""
    out = [cyl(0.29, 0.022, 0, 0.27, 0, 'a', W1, r=0.004, n=12), ring(0.283, 0.011, 0, 0.296, 0, 'a', W1, e=[90, 0, 0], n=12)] + around(4, lambda s, c, a, i: tube(0.017, [[s * 0.17, 0.27, c * 0.17], [s * 0.225, 0.2, c * 0.225], [s * 0.2, 0.09, c * 0.2], [s * 0.235, 0.014, c * 0.235]], 'a', W2, n=8), 0.7854)
    return out + [bx(0.3, 0.02, 0.02, 0, 0.03, 0.155, 'a', W1, mir='z'), bx(0.02, 0.02, 0.3, 0.155, 0.03, 0, 'a', WZ, mir='x')] + around(4, lambda s, c, a, i: flat('cloud', 0.22, 0.07, 0.012, s * 0.175, 0.245, c * 0.175, 'a', None, n=6, e=[0, a, 180])) + [cyl(0.05, 0.075, -0.08, 0.292, 0.02, 'd', 'gloss', 0.062, n=12), cyl(0.034, 0.05, 0.09, 0.292, 0.06, 'd', 'gloss', 0.042, n=10)]
add('tray-table', 'Soban tray table', 'table', soban(), 'wobble', 'lacquer', 'engawa skyline farmhouse', surfaces=[top(0.34, 0.16, 0.293, 0, -0.12)])
def dining():
    """A round table with a turning tray in the middle, so everybody can reach the dumplings."""
    out = [cyl(0.72, 0.045, 0, 0.7, 0, 'd', 'marble', r=0.014, n=36), cyl(0.66, 0.03, 0, 0.675, 0, 'b', W1, n=28), lathe([[0.36, 0], [0.37, 0.03], [0.26, 0.07], [0.15, 0.2], [0.13, 0.4], [0.2, 0.6], [0.32, 0.67], [0, 0.67]], 0, 0, 0, 'b', W2, 22, q=2)]
    out += group('spin', [cyl(0.36, 0.02, 0, 0.757, 0, 'b', W1, r=0.006, n=30), ring(0.352, 0.006, 0, 0.777, 0, BRASS, MT, e=[90, 0, 0], n=28)]) + [cyl(0.08, 0.014, 0, 0.744, 0, BRASS, MT, n=14)]
    # Dumplings in a basket, three bowls and a teapot travel round with the tray.
    out += group('spin', [cyl(0.095, 0.055, -0.12, 0.777, 0.1, '#d9b57e', 'cane', r=0.004, n=16)] + [ball(0.03, 0.022, 0.03, -0.12 + math.sin(i * 1.571) * 0.045, 0.82, 0.1 + math.cos(i * 1.571) * 0.045, '#fbf3e3', None, n=8) for i in range(4)] + [cyl(0.03, 0.045, x, 0.777, z, 'a', 'boucle', 0.052, n=12) for x, z in ((0.18, 0.12), (0.2, -0.1), (-0.05, -0.22))] + [ball(0.07, 0.055, 0.07, 0.03, 0.777, -0.03, 'c', 'gloss', n=12), ball(0.014, 0.014, 0.014, 0.03, 0.884, -0.03, 'c', 'gloss', n=6), rod((0.09, 0.82, -0.03), (0.14, 0.87, -0.03), 0.012, 'c', 'gloss', 0.007, n=6)])
    return out
add('turning-table', 'Round table with turning tray', 'table', dining(), 'spin', 'sky', 'skyline luxurious modern deco', under=True, surfaces=[top(0.4, 0.2, 0.745, 0, 0.53), top(0.4, 0.2, 0.745, 0, -0.53)])
add('cafe-table', 'Little cafe table', 'table', [cyl(0.31, 0.028, 0, 0.7, 0, 'b', 'gloss', r=0.012, n=28), ring(0.308, 0.009, 0, 0.714, 0, 'd', MT, e=[90, 0, 0], n=28), cyl(0.026, 0.68, 0, 0.02, 0, 'd', MT, n=10), cyl(0.21, 0.022, 0, 0, 0, 'd', MT, n=22), cyl(0.06, 0.02, 0, 0.68, 0, 'd', MT, n=12)],
    'wobble', 'cafe', 'skyline soft pastel modern retro', under=True, surfaces=[top(0.42, 0.42, 0.73)])
def console():
    """A long altar-style console: the ends of its board curl up like a scroll. It carries flowers and lamps here."""
    out = [box(1.36, 0.035, 0.34, 0, 0.79, 0, 'a', W1, r=0.008), bx(1.22, 0.075, 0.018, 0, 0.72, 0.145, 'a', W1, mir='z'), box(0.055, 0.79, 0.055, 0.56, 0, 0.13, 'a', W2, r=0.01, mir='xz'), bx(0.03, 0.03, 0.24, 0.56, 0.2, 0, 'a', WZ, mir='x')]
    out += [tube(0.018, [[0.67, 0.807, 0], [0.71, 0.825, 0], [0.725, 0.86, 0], [0.705, 0.88, 0]], 'a', W1, n=8, sc=[1, 1, 1], mir='x')] + [cyl(0.019, 0.34, 0.715, 0.7, 0, 'a', WZ, n=9, e=[90, 0, 0], mir='x'), bx(0.06, 0.02, 0.34, 0.69, 0.81, 0, 'a', WZ, e=[0, 0, 30], mir='x')]
    return out + [flat('cloud', 0.24, 0.11, 0.014, s * 0.4, 0.695, 0.146, 'a', None, n=7, e=[0, 0, 180]) for s in (-1, 1)] + [disc(0.03, 0, 0.757, 0.156, 'b', MT, wall=True, n=14)]
add('scroll-console', 'Scroll-end console', 'storage', console(), 'wobble', 'lacquer', 'skyline engawa classic luxurious', back=True, surfaces=[top(1.1, 0.26, 0.826)])
add('bedside', 'Lacquer bedside chest', 'storage', [box(0.46, 0.4, 0.38, 0, 0.12, 0, 'a', 'gloss', r=0.012), box(0.5, 0.025, 0.42, 0, 0.52, 0, 'a', 'gloss', r=0.01), box(0.045, 0.12, 0.045, 0.19, 0, 0.15, 'a', None, r=0.012, mir='xz'), bx(0.008, 0.36, 0.006, 0, 0.14, 0.192, 'c', None), disc(0.075, 0, 0.33, 0.19, 'b', MT, wall=True, n=22), bx(0.006, 0.15, 0.012, 0, 0.255, 0.193, 'c', None), ball(0.013, 0.013, 0.013, 0.03, 0.317, 0.204, 'b', MT, n=8, mir='x')] + [box(0.04, 0.04, 0.008, x, y, 0.19, 'b', MT, r=0.003, mir='x') for x in (0.208,) for y in (0.125, 0.475)],
    'open', 'lacquer', 'skyline engawa luxurious deco', back=True, surfaces=[top(0.42, 0.34, 0.546)])

# ---------- shelves, chests and screens ----------
def moon_shelf():
    """A round shelf like a moon gate: every board at its own height, as such treasure shelves are."""
    R, D, cy = 0.86, 0.3, 0.98; out = [ring(R, 0.03, 0, cy, D / 2, 'a', W1, n=40), ring(R, 0.03, 0, cy, -D / 2, 'a', W1, n=40)]
    out += [part('lathe', (40,), (0, cy, 0), 'a', W1, pts=[[R + 0.012, -D / 2], [R + 0.012, D / 2], [R - 0.012, D / 2], [R - 0.012, -D / 2]], e=[90, 0, 0])]
    half = lambda y: math.sqrt(R * R - (y - cy) ** 2) - 0.02
    board = lambda y, x0, x1: bx(x1 - x0, 0.026, D, (x0 + x1) / 2, y, 0, 'a', W1)
    post = lambda x, y0, y1: bx(0.026, y1 - y0, D, x, y0, 0, 'a', W2)
    out += [board(0.46, -half(0.46), half(0.46)), board(0.82, -half(0.82), 0.12), board(1.02, 0.12, half(1.02)), board(1.2, -half(1.2), -0.12), board(1.42, -0.12, half(1.42)), post(0.12, 0.486, 1.02), post(-0.12, 0.846, 1.42), post(-0.4, 0.486, 0.82), post(0.42, 1.046, 1.42)]
    out += [bx(1.0, 0.09, 0.3, 0, 0, 0, 'a', W1), bx(0.09, 0.14, 0.3, 0.4, 0.05, 0, 'a', W2, mir='x')]
    # A few treasures: a moon jar, two little vases, books, a stone.
    return out + [ball(0.1, 0.1, 0.1, 0.36, 0.486, 0, '#f7f4ec', 'gloss', n=14), lathe([[0.03, 0], [0.055, 0.05], [0.05, 0.1], [0.018, 0.15], [0.024, 0.18]], -0.25, 0.486, 0, '#8fb8a4', 'gloss', 12, q=1), pile(-0.52, 0.846, 0, ['c', 'b', 'd'], 0.22, 0.16), lathe([[0.02, 0], [0.04, 0.03], [0.045, 0.1], [0.015, 0.16], [0.02, 0.19]], 0.62, 1.046, 0, '#5a86a8', 'gloss', 12, q=1), ball(0.07, 0.045, 0.05, 0.24, 1.446, 0, '#7f8a86', None, n=8), ball(0.05, 0.06, 0.05, -0.42, 1.226, 0, '#c9705a', 'gloss', n=11)]
add('moon-shelf', 'Moon gate shelf', 'storage', moon_shelf(), 'open', 'wood', 'skyline engawa quiet luxurious', back=True, surfaces=[top(0.44, 0.22, 0.488, -0.05), top(0.36, 0.22, 1.05, 0.28), top(0.34, 0.22, 1.448, 0.42)])

def cabinet():
    """A tall lacquer cabinet with a round brass plate over the join of its doors."""
    out = [box(1.04, 1.5, 0.46, 0, 0.16, 0, 'a', 'gloss', r=0.014), box(1.12, 0.05, 0.52, 0, 1.66, 0, 'a', 'gloss', r=0.014), box(0.06, 0.17, 0.06, 0.47, 0, 0.18, 'a', None, r=0.014, mir='xz'), flat('cloud', 0.8, 0.14, 0.016, 0, 0.12, 0.225, 'a', None, n=8, e=[0, 0, 180])]
    out += [box(0.45, 0.98, 0.016, 0.24, 0.62, 0.236, 'a', 'gloss', r=0.006, mir='x', g='doorR')] if False else [bx(0.008, 1.0, 0.006, 0, 0.6, 0.232, 'c', None), bx(0.96, 0.008, 0.006, 0, 0.56, 0.232, 'c', None), bx(0.008, 0.34, 0.006, 0, 0.2, 0.232, 'c', None)]
    out += [disc(0.15, 0, 1.1, 0.231, 'b', MT, wall=True, n=30, h=0.008), ring(0.105, 0.004, 0, 1.1, 0.24, 'c', None, n=22), bx(0.007, 0.3, 0.012, 0, 0.95, 0.236, 'c', None)] + [cyl(0.01, 0.12, s * 0.045, 1.04, 0.25, 'b', MT, n=6) for s in (-1, 1)] + [disc(0.045, s * 0.24, 0.38, 0.231, 'b', MT, wall=True, n=16) for s in (-1, 1)] + [ring(0.024, 0.005, s * 0.24, 0.362, 0.243, 'b', MT, n=12) for s in (-1, 1)] + [bx(0.035, 0.09, 0.006, s * 0.475, y, 0.231, 'b', MT) for s in (-1, 1) for y in (0.72, 1.4)]
    # Painted plum branches, gold on the lacquer.
    for s in (-1, 1):
        out += [tube(0.008, [[s * 0.4, 0.68, 0.234], [s * 0.3, 0.86, 0.234], [s * 0.34, 1.12, 0.234], [s * 0.22, 1.36, 0.234], [s * 0.26, 1.5, 0.234]], 'b', None, n=8), tube(0.005, [[s * 0.32, 1.06, 0.234], [s * 0.42, 1.26, 0.234], [s * 0.4, 1.38, 0.234]], 'b', None, n=5)]
        out += [flat('flower', 0.062, 0.062, 0.004, s * x, y, 0.236, 'd', None, n=2) for x, y in ((0.41, 1.4), (0.24, 1.33), (0.27, 1.53), (0.36, 1.18), (0.29, 0.92), (0.42, 0.78), (0.2, 1.45))]
    return out
add('lacquer-cabinet', 'Lacquer wedding cabinet', 'storage', cabinet(), 'open', 'lacquer', 'skyline engawa luxurious deco classic', back=True, surfaces=[top(0.98, 0.42, 1.712)])
def step_chest():
    """A chest of drawers that is also a staircase, from the small houses of old Japan."""
    out = []; D = 0.42
    for i, (w, h) in enumerate(((0.44, 0.4), (0.44, 0.78), (0.44, 1.16))):
        x = -0.44 + i * 0.44; out += [bx(w - 0.004, h, D, x, 0, 0, 'a', W2), box(w + 0.02, 0.026, D + 0.03, x, h, 0, 'a', W1, r=0.005)]
        for j in range(i + 1):
            y = 0.03 + j * 0.38; one = (i + j) % 2; k = 1 if one else 2
            for q in range(k):
                hh = 0.34 / k; yy = y + q * hh; out += [box(w - 0.05, hh - 0.012, 0.02, x, yy, D / 2, 'a', W1, r=0.004), bx(0.05, 0.05, 0.004, x, yy + hh / 2 - 0.03, D / 2 + 0.011, 'c', MT), ring(0.022, 0.0045, x, yy + hh / 2 - 0.018, D / 2 + 0.018, 'c', MT, n=10)]
    return out + [bx(0.03, 0.03, 0.004, x, y, D / 2 + 0.004, 'c', MT) for x, y in ((-0.63, 0.02), (-0.63, 0.35), (0.63, 0.02), (0.63, 1.1), (0.25, 1.1), (-0.19, 0.72))]
add('step-chest', 'Step chest', 'storage', step_chest(), 'open', 'wood', 'engawa midcentury farmhouse boho', back=True, surfaces=[top(0.38, 0.34, 0.427, -0.44), top(0.38, 0.34, 0.807), top(0.38, 0.34, 1.187, 0.44)])
def herb_chest():
    """The many-drawered herb chest of an old Korean pharmacy."""
    out = [box(1.1, 0.72, 0.36, 0, 0.14, 0, 'a', W1, r=0.008), box(1.18, 0.03, 0.42, 0, 0.86, 0, 'a', W1, r=0.008), box(0.05, 0.14, 0.05, 0.5, 0, 0.14, 'a', W2, r=0.01, mir='xz')]
    for i in range(6):
        for j in range(4): x, y = -0.4375 + i * 0.175, 0.17 + j * 0.168; out += [bx(0.163, 0.156, 0.02, x, y, 0.176, 'a', W1), ring(0.014, 0.0035, x, y + 0.07, 0.192, 'c', MT, n=8)]
    return out
add('herb-chest', 'Herb chest', 'storage', herb_chest(), 'open', 'wood', 'engawa thrifted farmhouse paris', back=True, surfaces=[top(1.05, 0.34, 0.891)])
def slat_board():
    out = [box(1.7, 0.36, 0.4, 0, 0.16, 0, 'b', W1, r=0.012), box(1.74, 0.025, 0.42, 0, 0.52, 0, 'd', 'marble', r=0.008), bx(1.4, 0.16, 0.3, 0, 0, -0.02, '#4a3a30', None), bx(0.018, 0.33, 0.016, -0.83, 0.175, 0.205, 'b', W2, rep=[44, 0.0386, 0, 0])]
    # The television shows a film; the bowl and the little speaker stand beside it.
    return out + [bx(1.06, 0.6, 0.03, -0.12, 0.6, -0.03, '#2b2a30', 'gloss'), bx(0.34, 0.06, 0.16, -0.12, 0.545, -0.03, '#2b2a30', None)] + [part('box', (1.02, 0.56, 0.006), (-0.12, 0.62, -0.012), '#2b2a30', None, r=0, g='screen')] + [cyl(0.075, 0.17, 0.62, 0.545, 0, 'a', 'boucle', r=0.03, n=16), cyl(0.06, 0.012, 0.62, 0.715, 0, 'c', None, n=14)]
add('slat-media', 'Slatted media board', 'fun', slat_board(), 'tv', 'sky', 'skyline modern soft midcentury', back=True)
def alcove():
    """A tokonoma to stand against a wall: a raised mat, a post left as the tree grew, a scroll and one branch in a vase."""
    out = [bx(1.3, 0.14, 0.44, 0, 0, 0, 'a', W1), bx(1.2, 0.02, 0.36, 0, 0.14, 0, 'd', 'linen'), bx(1.3, 0.16, 0.02, 0, 0.01, 0.215, 'a', W1), bx(1.3, 1.75, 0.03, 0, 0.14, -0.205, '#e9dcc0', None), bx(1.36, 0.1, 0.44, 0, 1.87, 0, 'a', W1), tube(0.042, [[0.61, 0.1, 0.15], [0.6, 0.7, 0.16], [0.62, 1.3, 0.145], [0.605, 1.88, 0.15]], '#8a6a4c', W2, n=12), bx(0.05, 1.75, 0.05, -0.62, 0.14, 0.17, 'a', W2)]
    out += move([bx(0.46, 1.2, 0.006, 0, 0.5, 0, 'b', 'damask'), bx(0.36, 0.84, 0.006, 0, 0.68, 0.003, '#fbf6ea', None), cyl(0.014, 0.54, 0, 0.225, 0.006, 'c', None, n=8, e=[0, 0, 90]), cyl(0.008, 0.48, 0, 1.46, 0.006, 'c', None, n=6, e=[0, 0, 90])] + mountains(0.33, 0.6, 0.72, 0.008, 2, n=2) + [ball(0.035, 0.035, 0.002, 0.09, 1.36, 0.008, '#c9584a', None, n=12)], -0.12, 0.02, -0.18)
    out += [lathe([[0.05, 0], [0.085, 0.03], [0.09, 0.08], [0.03, 0.14], [0.036, 0.17]], 0.34, 0.16, 0.0, 'c', 'gloss', 14, q=1)] + branch(0.34, 0.32, 0.0, [[[0, 0, 0], [0.04, 0.16, 0.02], [-0.03, 0.32, 0.03], [-0.13, 0.46, 0.04]], [[0, 0, 0], [0.07, 0.12, 0.0], [0.14, 0.2, 0.02]]], leaf='#f2a9bb', lw=0.02, lh=0.03, per=7)
    return out
add('alcove', 'Tokonoma alcove', 'storage', alcove(), 'bloom', 'tatami', 'engawa', back=True)
def byobu():
    """A folding screen of four leaves: a gold sky, ink mountains, a pine reaching across, and a red sun."""
    out = []; w = 0.47; an = 13
    x = -2 * w * math.cos(math.radians(an))
    for i in range(4):
        s = 1 if i % 2 == 0 else -1; ry = s * an; cx = x + w / 2 * math.cos(math.radians(an)); x += w * math.cos(math.radians(an)); c, q = math.cos(math.radians(ry)), math.sin(math.radians(ry))
        P = lambda u, z: (cx + u * c + z * q, -u * q + z * c)
        def pan(ww, h, d, u, y, z, col, f=None): a, b = P(u, z); return bx(ww, h, d, a, y, b, col, f, e=[0, ry, 0])
        out += [pan(w, 1.62, 0.022, 0, 0.01, 0, 'b'), pan(w - 0.05, 1.5, 0.004, 0, 0.07, 0.012, 'a')] + [pan(0.014, 1.62, 0.028, t * (w / 2 - 0.007), 0.01, 0, 'c', W2) for t in (-1, 1)] + [pan(w, 0.014, 0.028, 0, y, 0, 'c', W1) for y in (0.01, 1.616)]
        for j, (u, W, H, col) in enumerate(((-0.06, 0.34, 0.62 if i in (1, 2) else 0.44, '#c4cdb8'), (0.09, 0.26, 0.42, '#8fa596'), (-0.1, 0.24, 0.26, '#5d7a6b'))): a, b = P(u, 0.015 + j * 0.001); out.append(flat('tri', W, H, 0.002, a, 0.08 + H / 2, b, col, None, n=2, e=[0, ry, 180]) if True else None)
        if i < 2:
            for u, y, k in (((-0.06, 1.12, 1.2), (0.08, 0.98, 1.0), (-0.12, 0.86, 0.8)) if i == 0 else ((-0.1, 1.2, 1.1), (0.08, 1.12, 0.8))): a, b = P(u, 0.017); out += [flat('cloud', 0.24 * k, 0.12 * k, 0.003, a, y, b, '#3f6b52', None, n=5, e=[0, ry, 0]), flat('cloud', 0.15 * k, 0.07 * k, 0.003, a, y + 0.022, b + 0.002, '#6d9468', None, n=4, e=[0, ry, 0])]
            a, b = P(-0.2 if i == 0 else -0.22, 0.016); a2, b2 = P(0.22 if i == 0 else 0.05, 0.016); out.append(rod((a, 0.62 if i == 0 else 1.02, b), (a2, 1.02 if i == 0 else 1.12, b2), 0.011, '#6a4a38', None, 0.006, n=5))
        if i == 3: a, b = P(-0.02, 0.016); out.append(disc(0.085, a, 1.26, b, '#d2553f', None, h=0.003, n=22, wall=True) | {'e': [90, 0, 0]})
    return out
add('folding-screen', 'Folding screen with pine', 'fun', byobu(), 'wobble', 'screen', 'engawa skyline deco classic luxurious', back=True)
def lattice():
    """A screen with a round window: the lattice of straight and square pieces that Chinese gardens are known for."""
    w, h = 1.2, 1.76; out = [box(0.05, h, 0.06, w / 2 - 0.025, 0.06, 0, 'a', W2, r=0.008, mir='x'), box(w, 0.05, 0.06, 0, h + 0.01, 0, 'a', W1, r=0.008), box(w, 0.05, 0.06, 0, 0.1, 0, 'a', W1, r=0.008), box(0.08, 0.06, 0.34, w / 2 - 0.04, 0, 0, 'a', WZ, r=0.02, mir='x')]
    R, cy = 0.47, 0.98; out += [ring(R, 0.024, 0, cy, 0, 'a', W1, n=36), ring(R - 0.06, 0.008, 0, cy, 0, 'c', MT, n=30)]
    bar = lambda x0, y0, x1, y1: bx(abs(x1 - x0) or 0.016, abs(y1 - y0) or 0.016, 0.022, (x0 + x1) / 2, min(y0, y1) - (0 if y1 != y0 else 0.008), 0, 'a', None)
    for sx in (-1, 1):
        for y in (0.28, 0.43, 1.53, 1.68): out.append(bar(0, y, sx * (w / 2 - 0.05), y))
        for x in (0.12, 0.3, 0.48): out += [bar(sx * x, 0.15, sx * x, 0.43 if x > 0.3 else 0.5), bar(sx * x, 1.53 if x > 0.3 else 1.46, sx * x, h)]
        for y in (0.62, 0.8, 0.98, 1.16, 1.34): r = math.sqrt(max(0, R * R - (y - cy) ** 2)); out.append(bar(sx * r, y, sx * (w / 2 - 0.05), y))
        out.append(bar(sx * 0.535, 0.43, sx * 0.535, 1.53))
    # A branch grows across the moon.
    return out + [tube(0.011, [[-0.38, 0.72, 0], [-0.2, 0.86, 0.01], [-0.02, 0.88, 0], [0.16, 1.04, 0], [0.24, 1.24, 0]], '#7a5a44', W2, n=10), tube(0.007, [[-0.02, 0.88, 0], [0.12, 0.84, 0.01], [0.28, 0.9, 0]], '#7a5a44', None, n=5)] + [flat('flower', 0.06, 0.06, 0.014, x, y, 0.012, 'b', None, n=3) for x, y in ((-0.2, 0.92), (-0.06, 0.94), (0.1, 1.04), (0.2, 1.12), (0.18, 1.24), (0.3, 1.28), (0.2, 0.84), (0.3, 0.94), (-0.28, 0.77), (0.05, 0.8))]
add('lattice-screen', 'Lattice moon screen', 'fun', lattice(), 'wobble', 'lacquer', 'skyline engawa classic', back=True)

# ---------- light ----------
def cloud_lamp():
    """Paper moons of three sizes hanging together."""
    out = [cyl(0.09, 0.02, 0, -0.02, 0, 'b', W1, n=16)]
    for x, z, y, r in ((-0.27, 0.05, -0.62, 0.23), (0.22, -0.08, -0.86, 0.29), (0.13, 0.27, -0.46, 0.15)):
        out += [rod((x * 0.2, -0.02, z * 0.2), (x, y + r * 0.9, z), 0.004, 'c', None, n=4), ball(r, r * 0.92, r, x, y - r * 0.92, z, 'a', None, n=18, g='glow')] + [ring(r * math.cos(t), 0.0035, x, y + math.sin(t) * r * 0.92, z, 'd', None, e=[90, 0, 0], n=18, g='glow') for t in (-0.75, -0.25, 0.25, 0.75)] + [cyl(0.05, 0.012, x, y + r * 0.9, z, 'b', W1, n=12)]
    return out
add('paper-moons', 'Three paper moons', 'light', cloud_lamp(), 'lamp', 'paper', 'engawa skyline soft bleached', place='hang', light={'y': -0.75, 'r': 4.8})
def weave_lamp():
    """A big basket shade, woven like the fish traps of the river villages."""
    pts = [[0.09, -0.24], [0.17, -0.32], [0.3, -0.52], [0.33, -0.66], [0.27, -0.8]]; out = [cyl(0.05, 0.02, 0, -0.02, 0, 'a', W1, n=12), rod((0, -0.02, 0), (0, -0.26, 0), 0.006, 'c', None, n=4), part('lathe', (22,), (0, 0, 0), 'a', 'cane', pts=[[r - 0.012, y] for r, y in pts])]
    out += [ring(r + 0.003, 0.009, 0, y, 0, 'a', W1, e=[90, 0, 0], n=24) for r, y in pts] + around(16, lambda s, c, a, i: tube(0.006, [[s * r, y, c * r] for r, y in pts], 'b', None, n=5))
    return out + [ball(0.1, 0.1, 0.1, 0, -0.64, 0, '#fff0c8', None, n=12, g='glow')]
add('basket-pendant', 'Woven basket lamp', 'light', weave_lamp(), 'lamp', 'rattan', 'skyline boho coastal beachy bleached', place='hang', light={'y': -0.75, 'r': 4.6})
def andon():
    """The paper floor lamp called andon: a wooden cage with paper on all four sides."""
    w, h = 0.32, 0.78; out = [bx(w - 0.03, h - 0.1, w - 0.03, 0, 0.14, 0, 'a', None, g='glow'), box(0.028, h + 0.12, 0.028, w / 2, 0, w / 2, 'b', W2, r=0.006, mir='xz')]
    for y in (0.12, 0.12 + (h - 0.12) / 3, 0.12 + (h - 0.12) * 2 / 3, h): out += [bx(w, 0.018, 0.016, 0, y, w / 2, 'b', W1, mir='z'), bx(0.016, 0.018, w, w / 2, y, 0, 'b', WZ, mir='x')]
    out += [bx(0.01, h - 0.12, 0.012, 0, 0.13, w / 2, 'b', W2, mir='z'), bx(0.012, h - 0.12, 0.01, w / 2, 0.13, 0, 'b', W2, mir='x')]
    return out + [tube(0.011, [[-w / 2, h + 0.11, 0], [-w / 4, h + 0.2, 0], [w / 4, h + 0.2, 0], [w / 2, h + 0.11, 0]], 'b', W1, n=8), bx(0.03, 0.02, w, w / 2, h + 0.1, 0, 'b', WZ, mir='x')]
add('andon-lamp', 'Andon paper lamp', 'light', andon(), 'lamp', 'paper', 'engawa soft quiet', light={'y': 0.5, 'r': 3.6})
def halo():
    """A ring of light on a stone, as in the quiet cafes of Seoul."""
    return [lathe([[0.19, 0], [0.2, 0.03], [0.16, 0.13], [0.07, 0.16], [0, 0.16]], c='b', f='travertine', n=16, q=1), ring(0.4, 0.026, 0, 0.56, 0, 'a', None, n=36, g='glow'), ring(0.4, 0.03, 0, 0.56, -0.014, 'd', MT, n=36), cyl(0.035, 0.05, 0, 0.13, 0, 'd', MT, n=10)]
add('halo-lamp', 'Ring lamp on a stone', 'light', halo(), 'lamp', 'halo', 'skyline soft modern', light={'y': 0.56, 'r': 3.4})
def neon():
    """카페, cafe, in two colors of neon on a clear board."""
    out = [box(1.02, 0.5, 0.016, 0, -0.25, 0.012, 'b', 'gloss', r=0.006)] + [cyl(0.012, 0.03, s * 0.46, y, 0.004, 'd', MT, n=6, e=[90, 0, 0]) for s in (-1, 1) for y in (0.17, -0.2)]
    out += strokes(KA, -0.4, -0.14, 0.32, 0.045, 'a', 0.012, True) + strokes(PE, -0.02, -0.14, 0.32, 0.045, 'a', 0.012, True)
    # A little cup with steam beside the word.
    cup = [[(0.0, 0.42), (0.04, 0.12), (0.12, 0.02), (0.36, 0.02), (0.44, 0.12), (0.48, 0.42), (0.0, 0.42)], [(0.48, 0.34), (0.62, 0.3), (0.58, 0.16), (0.45, 0.14)], [(0.14, 0.54), (0.2, 0.64), (0.12, 0.74), (0.18, 0.86)], [(0.32, 0.54), (0.38, 0.64), (0.3, 0.74), (0.36, 0.86)]]
    return out + strokes(cup, 0.29, -0.13, 0.25, 0.045, 'c', 0.009, True)
add('neon-cafe', 'Neon cafe sign', 'light', neon(), 'lamp', 'neon', 'skyline modern pastel retro', place='wall', light={'y': 0, 'r': 3.0})
add('celadon-lamp', 'Celadon table lamp', 'light', [cyl(0.08, 0.022, 0, 0, 0, 'd', W1, n=16), lathe([[0.05, 0], [0.085, 0.03], [0.115, 0.12], [0.1, 0.2], [0.04, 0.26], [0.035, 0.29], [0, 0.29]], 0, 0.02, 0, 'a', 'gloss', 20, q=2), cyl(0.01, 0.06, 0, 0.3, 0, BRASS, MT, n=6)] + shade(0.17, 0.12, 0.2, 0, 0.34, 0, '#fff3da', '#e8d6b4', 20, 0) + [flat('flower', 0.08, 0.08, 0.006, 0, 0.145, 0.112, 'b', 'gloss', n=4)] + [flat('leaf', 0.03, 0.08, 0.005, s * 0.055, 0.12, 0.1, 'b', 'gloss', n=4, e=[0, s * 26, -s * 60]) for s in (-1, 1)],
    'lamp', 'glaze', 'engawa skyline classic quiet', place='small', light={'y': 0.44, 'r': 2.8})
add('lantern-sconce', 'Paper wall lantern', 'light', [bx(0.1, 0.44, 0.02, 0, -0.22, 0.01, 'b', W2), bx(0.19, 0.3, 0.12, 0, -0.17, 0.085, 'a', None, g='glow'), bx(0.21, 0.018, 0.15, 0, 0.13, 0.08, 'b', W1), bx(0.21, 0.018, 0.15, 0, -0.185, 0.08, 'b', W1), bx(0.012, 0.32, 0.012, 0.095, -0.18, 0.145, 'b', W2, mir='x'), bx(0.19, 0.008, 0.008, 0, -0.07, 0.147, 'b', W1), bx(0.19, 0.008, 0.008, 0, 0.04, 0.147, 'b', W1), bx(0.008, 0.3, 0.008, 0, -0.17, 0.147, 'b', W2)],
    'lamp', 'paper', 'engawa soft quiet', place='wall', light={'y': 0, 'r': 2.8})

# ---------- plants ----------
def bonsai():
    out = [box(0.36, 0.08, 0.22, 0, 0.018, 0, 'a', 'gloss', r=0.018), bx(0.05, 0.022, 0.05, 0.14, 0, 0.07, 'a', None, mir='xz'), box(0.32, 0.03, 0.18, 0, 0.085, 0, 'd', None, r=0.014), ball(0.035, 0.022, 0.03, 0.1, 0.1, 0.04, '#a3a79d', None, n=7)]
    out += [tube(0.022, [[-0.03, 0.09, 0], [-0.06, 0.16, 0], [0.02, 0.23, 0.01], [0.0, 0.31, 0], [-0.05, 0.38, 0]], 'b', W2, n=12), tube(0.012, [[-0.04, 0.19, 0], [-0.13, 0.22, 0.02], [-0.19, 0.25, 0.02]], 'b', None, n=6), tube(0.011, [[0.01, 0.26, 0], [0.12, 0.29, 0.02], [0.18, 0.32, 0.01]], 'b', None, n=6)]
    return out + pine(-0.18, 0.28, 0.02, 0.1, 4, seed=1) + pine(0.17, 0.35, 0.01, 0.105, 4, seed=2) + pine(-0.03, 0.43, 0, 0.12, 5, seed=3) + pine(0.05, 0.27, 0.06, 0.06, 3, seed=4)
add('bonsai', 'Pine bonsai', 'green', bonsai(), 'bloom', 'bonsai', 'engawa skyline quiet midcentury', place='small')
def maple():
    """A small Japanese maple in a glazed pot, with moss at its foot."""
    out = [lathe([[0.19, 0], [0.24, 0.05], [0.3, 0.28], [0.32, 0.34], [0.28, 0.35], [0.27, 0.31], [0, 0.31]], c='a', f='gloss', n=22, q=1), ball(0.25, 0.035, 0.25, 0, 0.29, 0, 'd', None, n=12)]
    stems = [[[0, 0.32, 0], [-0.03, 0.6, 0], [0.05, 0.86, 0.02], [0.02, 1.12, 0]], [[-0.02, 0.66, 0], [-0.2, 0.9, 0.05], [-0.36, 1.06, 0.06]], [[0.03, 0.8, 0], [0.22, 1.0, -0.03], [0.36, 1.14, 0.02]]]
    out += [tube(r, s, 'b', W2, n=8) for r, s in zip((0.022, 0.013, 0.013), stems)]
    # Flat clouds of small leaves on every twig, light on top and deep below, with single leaves at the rim.
    for k, (cx, cy, cz, R) in enumerate(((0.02, 1.3, 0, 0.25), (-0.36, 1.1, 0.05, 0.2), (0.37, 1.19, 0.02, 0.2), (-0.17, 1.2, -0.06, 0.18), (0.2, 1.04, 0.12, 0.17), (-0.05, 1.0, 0.16, 0.15))):
        for i in range(9):
            a = i * 2.39996 + k; q = R * (0 if not i else 0.38 + 0.5 * ((i * 5) % 8) / 7); r = R * (0.36 - 0.012 * i)
            out.append(ball(r, r * 0.42, r * 0.86, cx + math.sin(a) * q, cy - q * 0.22 + 0.025 * (i % 3) - r * 0.42, cz + math.cos(a) * q * 0.8, ['c', '#e2683f', 'c', '#f09a62'][i % 4] if i % 4 != 3 or i < 5 else 'c', None, n=6, g='sway'))
        for i in range(7):
            a = i * 0.8976 + k * 0.4; q = R * 1.02; out.append(flat('maple', 0.085, 0.085, 0.003, cx + math.sin(a) * q, cy - R * 0.2 - 0.03 * (i % 2), cz + math.cos(a) * q * 0.8, 'c' if i % 2 else '#e8804e', None, n=1, e=[-50, round(math.degrees(a)) % 360, (i * 47) % 90 - 45], g='sway'))
    return out
add('maple', 'Japanese maple', 'green', maple(), 'bloom', 'maple', 'engawa quiet cottage farmhouse')
def bamboo():
    """Tall bamboo in a long trough: a green wall for a window or a terrace."""
    out = [box(1.1, 0.36, 0.34, 0, 0, 0, 'a', 'smoke', r=0.02), bx(1.0, 0.03, 0.26, 0, 0.34, 0, 'd', None)]
    for i in range(9):
        x, z = -0.45 + i * 0.1125, (0.06 if i % 2 else -0.06); h = 1.35 + ((i * 5) % 4) * 0.13; r = 0.017; out += [cyl(r, h, x, 0.36, z, 'b', None, n=7, e=[0, 0, (i % 3 - 1) * 1.6])] + [ring(r + 0.002, 0.004, x, 0.36 + j * 0.3, z, 'c', None, e=[90, 0, 0], n=7) for j in range(1, 5)]
        for j in range(9): a = j * 2.4 + i; y = 0.36 + h * (0.42 + j * 0.065); L = 0.17; out.append(leaflet([x, y, z], [x + math.sin(a) * L, y - 0.03 - 0.04 * (j % 2), z + math.cos(a) * L * 0.8], 0.018, 'c' if j % 3 else '#9dc06a'))
    return out
add('bamboo', 'Bamboo trough', 'green', bamboo(), 'bloom', 'bamboo', 'skyline engawa modern boho coastal', back=True)
def fan_palm():
    """The travellers' palm of Singapore: one great flat fan."""
    out = [lathe([[0.17, 0], [0.22, 0.04], [0.27, 0.34], [0.24, 0.36], [0.23, 0.32], [0, 0.32]], c='a', f='smoke', n=20, q=1), cyl(0.2, 0.02, 0, 0.32, 0, 'd', None, n=12)]
    for i in range(11):
        a = math.radians(-70 + i * 14); s, c = math.sin(a), math.cos(a); L = 1.18 - abs(i - 5) * 0.045; z = 0.012 * (i % 2)
        out += [tube(0.012, [[s * 0.03, 0.34, z], [s * L * 0.45, 0.42 + c * L * 0.5, z], [s * L * 0.66, 0.42 + c * L * 0.72, z]], 'b', None, n=4, g='sway'), flat('leaf', 0.23, 0.66, 0.008, s * L * 0.84, 0.42 + c * L * 0.96, z + 0.01, 'c' if i % 2 else '#7fb069', None, n=5, e=[-6, 0, -math.degrees(a)], g='sway'), rod((s * L * 0.6, 0.42 + c * L * 0.68, z + 0.018), (s * L * 1.06, 0.42 + c * L * 1.22, z + 0.018), 0.006, 'b', None, 0.002, n=3, g='sway')]
    return out
add('fan-palm', "Travellers' palm", 'green', fan_palm(), 'bloom', 'leaf', 'skyline beachy boho coastal luxurious', back=True)
def orchid():
    out = [lathe([[0.06, 0], [0.085, 0.02], [0.1, 0.1], [0.08, 0.13], [0.07, 0.12], [0, 0.12]], c='a', f='gloss', n=18, q=1), ball(0.072, 0.022, 0.072, 0, 0.105, 0, 'd', None, n=9)] + [tube(0.02, [[0, 0.13, 0], [s * 0.1, 0.2, 0.02 * q], [s * 0.19, 0.15, 0.03 * q]], '#5f9358', None, n=6, sc=[1, 1, 1], g='sway') for s, q in ((-1, 1), (1, 1), (-1, -2), (1, -2))]
    for m, (sx, h) in enumerate(((1, 0.5), (-1, 0.42))):
        P = [[0, 0.13, 0], [sx * 0.01, 0.13 + h * 0.6, 0], [sx * 0.08, 0.13 + h * 0.92, 0.02], [sx * 0.2, 0.13 + h * 0.9, 0.05]]; out.append(tube(0.005, P, '#6f8f4f', None, n=8, g='sway'))
        for i in range(4):
            t = i / 3; x, y, z = sx * (0.02 + t * 0.19), 0.13 + h * (0.83 + 0.12 * math.sin(t * 3.1)), 0.03 + 0.03 * t; out += [flat('flower', 0.095, 0.085, 0.008, x, y, z, 'c', None, n=3, e=[8, sx * 12, i * 30], g='sway'), ball(0.013, 0.013, 0.012, x, y - 0.013, z + 0.008, 'b', None, n=6, g='sway')]
    return out
add('orchid', 'Moth orchid in celadon', 'green', orchid(), 'bloom', 'orchid', 'skyline engawa luxurious quiet classic', place='small')
def moss_bowl():
    """A little moss landscape in a wide bowl: three hills, a stone and one tiny maple."""
    out = [lathe([[0.09, 0], [0.12, 0.012], [0.19, 0.06], [0.2, 0.075], [0.18, 0.072], [0, 0.05]], c='a', f='gloss', n=22, q=1)] + [ball(r, r * 0.55, r * 0.85, x, 0.045, z, c, None, n=10) for r, x, z, c in ((0.085, -0.07, 0.0, 'd'), (0.065, 0.055, 0.045, '#93b567'), (0.055, 0.04, -0.07, 'd'))] + [ball(0.03, 0.045, 0.026, 0.1, 0.05, -0.02, '#8d938c', None, n=6), ball(0.02, 0.018, 0.02, 0.0, 0.055, 0.1, '#a7aca3', None, n=6)]
    return out + [tube(0.005, [[-0.07, 0.12, 0], [-0.05, 0.19, 0], [-0.075, 0.25, 0]], 'b', None, n=5)] + [flat('maple', 0.05, 0.05, 0.003, -0.07 + math.sin(i * 2.4) * 0.05, 0.255 + (i % 3) * 0.02, math.cos(i * 2.4) * 0.045, 'c', None, n=1, e=[-30, i * 50, i * 40], g='sway') for i in range(9)]
add('moss-bowl', 'Moss garden in a bowl', 'green', moss_bowl(), 'bloom', 'moss', 'engawa soft quiet bleached', place='small')
def ikebana():
    """Three lines, the way ikebana is built: one tall, one leaning, one low, in a shallow dish."""
    out = [lathe([[0.1, 0], [0.12, 0.01], [0.15, 0.045], [0.14, 0.05], [0, 0.03]], c='a', f='gloss', n=20, q=1, sc=[1.25, 1, 0.8]), cyl(0.125, 0.004, 0, 0.036, 0, '#9cc9d6', 'gloss', n=16, sc=[1.2, 1, 0.8])]
    out += branch(-0.05, 0.04, 0, [[[0, 0, 0], [-0.02, 0.2, 0], [0.05, 0.4, 0.01], [0.02, 0.56, 0]], [[0, 0, 0], [-0.1, 0.12, 0.02], [-0.21, 0.2, 0.05]]], '#7a5a44', 'c', 0.02, 0.028, 8)
    return out + [rod((-0.03, 0.04, 0.02), (0.09, 0.15, 0.06), 0.005, '#6f8f4f', None, n=4, g='sway'), flat('flower', 0.11, 0.11, 0.012, 0.1, 0.165, 0.075, 'b', None, n=4, e=[-20, 20, 0], g='sway'), ball(0.018, 0.014, 0.016, 0.103, 0.155, 0.083, '#f4cf5a', None, n=7, g='sway')] + [flat('leaf', 0.05, 0.2, 0.005, x, 0.12, z, '#5f9358', None, n=4, e=[r, 0, q], g='sway') for x, z, r, q in ((0.03, -0.02, 6, -30), (-0.01, 0.05, 20, 18), (0.07, 0.03, 10, -62))]
add('ikebana', 'Ikebana branches', 'green', ikebana(), 'bloom', 'orchid', 'engawa skyline quiet paris', place='small')

# ---------- little things ----------
add('celadon-vases', 'Celadon vases', 'small', [lathe([[0.04, 0], [0.05, 0.01], [0.09, 0.14], [0.085, 0.22], [0.03, 0.3], [0.026, 0.34], [0.045, 0.37]], -0.09, 0, -0.02, 'a', 'gloss', 18, q=2), lathe([[0.035, 0], [0.075, 0.03], [0.09, 0.09], [0.06, 0.15], [0.03, 0.17], [0.036, 0.19]], 0.08, 0, 0.02, 'b', 'gloss', 18, q=2), lathe([[0.025, 0], [0.05, 0.02], [0.055, 0.05], [0.022, 0.09], [0.028, 0.105]], -0.0, 0, 0.09, 'a', 'gloss', 14, q=1)] + [ring(0.088, 0.004, -0.09, 0.2, -0.02, 'b', 'gloss', e=[90, 0, 0], n=18)], 'wobble', 'glaze', 'engawa skyline quiet classic', place='small')
add('moon-jar', 'Moon jar', 'small', [lathe([[0.07, 0], [0.075, 0.01], [0.14, 0.07], [0.178, 0.17], [0.16, 0.27], [0.085, 0.335], [0.08, 0.355], [0.072, 0.355], [0.07, 0.33], [0, 0.32]], c='a', f='gloss', n=26, q=2)], 'wobble', 'jar', 'skyline engawa soft quiet bleached', place='small')
def tea_set():
    """Tea for three on a slatted tray: a clay pot, a small jug, three cups."""
    out = [box(0.42, 0.045, 0.26, 0, 0, 0, 'd', W1, r=0.008), bx(0.012, 0.004, 0.22, -0.17, 0.044, 0, '#4a3a30', None, rep=[15, 0.0243, 0, 0])]
    out += [ball(0.055, 0.045, 0.055, -0.09, 0.048, -0.01, 'b', None, n=14), cyl(0.03, 0.01, -0.09, 0.132, -0.01, 'b', None, n=10), ball(0.01, 0.01, 0.01, -0.09, 0.14, -0.01, 'b', None, n=6), rod((-0.045, 0.08, -0.01), (0.0, 0.12, -0.01), 0.011, 'b', None, 0.006, n=6), ring(0.03, 0.006, -0.15, 0.095, -0.01, 'b', None, n=12), cyl(0.026, 0.06, 0.05, 0.048, -0.06, 'a', 'gloss', 0.032, n=12)]
    return out + [q for x, z in ((0.05, 0.06), (0.12, 0.02), (0.14, -0.07)) for q in (cyl(0.018, 0.032, x, 0.048, z, 'a', 'gloss', 0.028, n=10), cyl(0.022, 0.002, x, 0.074, z, '#c98f3f', None, n=8, r=0))]
add('tea-tray', 'Slow tea tray', 'kitchen', tea_set(), 'steam', 'glaze', 'engawa skyline midcentury', place='small')
def baskets():
    """Bamboo steamers with soup dumplings; the lid leans on the side."""
    out = []
    for j in range(2): out += [cyl(0.13, 0.065, -0.03, j * 0.068, 0, 'a', W1, r=0.004, n=20), ring(0.13, 0.006, -0.03, 0.012 + j * 0.068, 0, 'b', W1, e=[90, 0, 0], n=20)]
    dump = [q for i in range(7) for q in ((lambda x, z: [ball(0.033, 0.021, 0.033, x, 0.13, z, '#fbf3e4', None, n=9), cone(x, z)])(-0.03 + (math.sin(i * 1.047) * 0.075 if i else 0), math.cos(i * 1.047) * 0.075 if i else 0))]
    return move([out, cyl(0.12, 0.004, -0.03, 0.127, 0, '#dcebc9', None, n=16), group('food', dump), cyl(0.13, 0.03, 0.115, 0.107, 0.0, 'a', W1, r=0.006, n=20, e=[0, 0, 68]), ], -0.02)
def cone(x, z): return part('cone', (0.016, 0.018), (x, 0.166, z), '#efe2cb', None, n=6)
add('dumplings', 'Dumpling steamers', 'kitchen', baskets(), 'eat', 'rattan', 'skyline engawa retro', place='small')
def bingsu():
    """Bingsu, the snow-soft Korean ice with fruit, red beans and a little cream, and two long spoons."""
    out = [lathe([[0.06, 0], [0.07, 0.01], [0.035, 0.03], [0.09, 0.07], [0.125, 0.12], [0.115, 0.12], [0, 0.07]], c='b', f='gloss', n=20, q=1)]
    food = [ball(0.108, 0.085, 0.108, 0, 0.065, 0, '#fffdf8', None, n=16), ball(0.045, 0.03, 0.045, 0.0, 0.21, 0, '#fff6e6', None, n=10)] + [bx(0.034, 0.034, 0.034, math.sin(i * 0.9) * 0.088, 0.17 - (i % 2) * 0.03, math.cos(i * 0.9) * 0.088, 'a', None, e=[20, i * 40, 15]) for i in range(7)] + [ball(0.01, 0.01, 0.01, math.sin(i * 2.4) * 0.035, 0.232 + (i % 2) * 0.008, math.cos(i * 2.4) * 0.03, '#7a3b3b', None, n=5) for i in range(8)] + [flat('leaf', 0.03, 0.06, 0.004, 0.02, 0.28, 0, '#6fae6a', None, n=4, e=[0, 0, -30])]
    return out + group('food', food) + [cyl(0.15, 0.012, 0, -0.0, 0, 'd', W1, n=20)] + [rod((s * 0.1, 0.13, 0.05), (s * 0.17, 0.24, 0.09), 0.004, BRASS, MT, n=4) for s in (1,)]
add('bingsu', 'Mango bingsu', 'kitchen', bingsu(), 'eat', 'fruit', 'skyline pastel soft', place='small')

# ---------- walls ----------
def scroll():
    w, h = 0.52, 1.36
    return [bx(w, h, 0.008, 0, -h / 2, 0.012, 'b', 'damask'), bx(w - 0.1, h - 0.4, 0.006, 0, -h / 2 + 0.17, 0.016, 'd', None), cyl(0.018, w + 0.1, 0, -h / 2 - (w + 0.1) / 2, 0.02, 'a', None, n=9, e=[0, 0, 90]), cyl(0.01, w + 0.02, 0, h / 2 - (w + 0.02) / 2, 0.018, 'a', None, n=7, e=[0, 0, 90])] + move(mountains(w - 0.13, 0.86, -h / 2 + 0.24, 0.022, 1, n=2), 0, 0, 0) + [flat('cloud', 0.26, 0.06, 0.002, x, y, 0.03, 'd', None, n=5) for x, y in ((-0.08, -0.1), (0.1, -0.27), (0.02, 0.1))] + [ball(0.032, 0.032, 0.003, 0.11, 0.34, 0.022, 'c', None, n=14), bx(0.03, 0.03, 0.003, -0.16, -0.42, 0.031, 'c', None)] + [tube(0.004, [[-0.11, -0.4, 0.03], [-0.06, -0.33, 0.03], [-0.08, -0.26, 0.03]], '#3f3a36', None, n=4)] + [flat('cloud', 0.11, 0.045, 0.002, x, y, 0.032, '#4d6b55', None, n=4) for x, y in ((-0.08, -0.25), (-0.03, -0.31), (-0.13, -0.33))]
add('ink-scroll', 'Ink mountain scroll', 'wall', scroll(), 'gaze', 'scroll', 'engawa skyline quiet', place='wall')
def noren():
    """A short door curtain in four panels with the word for tea on it."""
    w, h = 1.1, 0.62; out = [cyl(0.014, w + 0.14, 0, h / 2 - 0.03 - (w + 0.14) / 2, 0.035, 'd', W1, n=8, e=[0, 0, 90]), ball(0.02, 0.02, 0.02, (w + 0.14) / 2, h / 2 - 0.05, 0.035, 'd', None, n=8, mir='x')]
    for i in range(4):
        x = -w / 2 + w / 4 * (i + 0.5); out += [bx(w / 4 - 0.012, h - 0.06, 0.008, x, -h / 2, 0.035 + (0.006 if i % 2 else 0), 'a', 'linen'), bx(w / 4 - 0.012, 0.03, 0.01, x, -h / 2 + 0.03, 0.036 + (0.006 if i % 2 else 0), 'c', None)] + [bx(0.05, 0.05, 0.012, x + s * 0.07, h / 2 - 0.075, 0.035, 'a', 'linen') for s in (-1, 1)]
    return out + strokes(TEA, -0.17, -0.2, 0.34, 0.05, 'b', 0.0155)
add('tea-curtain', 'Noren curtain for tea', 'wall', noren(), 'wobble', 'noren', 'engawa boho farmhouse', place='wall')
def fans():
    """Three paper fans, opened wide."""
    out = []
    for m, (cx, cy, R, r0) in enumerate(((-0.34, -0.12, 0.34, -8), (0.34, -0.16, 0.34, 8), (0.0, 0.02, 0.4, 0))):
        n = 13; z = 0.012 + m * 0.012
        for i in range(n): a = math.radians(-72 + i * 12 + r0); s, c = math.sin(a), math.cos(a); L = R * 0.62; out += [flat('tri', R * 0.235, L, 0.004 + 0.003 * (i % 2), cx + s * (R - L / 2), cy - 0.05 + c * (R - L / 2), z + 0.003 * (i % 2), ('a' if i % 2 else 'b') if m != 2 else ('c' if i % 2 else 'b'), None, n=1, e=[0, 0, -math.degrees(a)]), rod((cx, cy - 0.05, z), (cx + s * R * 0.5, cy - 0.05 + c * R * 0.5, z), 0.004, 'd', None, n=3)]
        out.append(ball(0.012, 0.012, 0.008, cx, cy - 0.062, z + 0.006, BRASS, MT, n=7))
    lo = min(v[1] for q in out for v in spots(q)); hi = max(v[1] for q in out for v in spots(q)); return move(out, 0, -(lo + hi) / 2, 0)
add('paper-fans', 'Three paper fans', 'wall', fans(), 'wobble', 'fans', 'engawa skyline boho', place='wall')
add('moon-mirror', 'Moon mirror with shelf', 'wall', [disc(0.4, 0, 0.04, 0.012, '#d3dfe3', 'gloss', wall=True, n=36), ring(0.4, 0.02, 0, 0.04, 0.018, 'b', W1, n=36), box(0.94, 0.03, 0.15, 0, -0.38, 0.075, 'b', W1, r=0.008), bx(0.03, 0.05, 0.1, 0.3, -0.43, 0.05, 'b', WZ, mir='x')] + glow([ring(0.425, 0.008, 0, 0.04, 0.004, '#ffe6b8', None, n=36)]),
    'closet', 'sky', 'skyline soft modern quiet', place='wall', surfaces=[top(0.84, 0.12, -0.348, 0, 0.078)])

# ---------- rugs and the garden ----------
def tatami():
    out = []
    for x, z, w, d in ((-0.92, 0, 0.9, 1.8), (0.92, 0, 0.9, 1.8), (0, -0.45, 0.92, 0.88), (0, 0.45, 0.92, 0.88)): out += [bx(w - 0.008, 0.018, d - 0.008, x, 0, z, 'd', 'linen')] + [bx(0.032, 0.021, d - 0.008, x + s * (w / 2 - 0.02), 0, z, 'c', None) for s in (-1, 1)]
    return out
add('tatami-mats', 'Tatami mats', 'rug', tatami(), 'wobble', 'tatami', 'engawa soft', place='rug')
def cloud_rug():
    out = [cyl(1.2, 0.014, 0, 0, 0, 'a', 'boucle', r=0.006, n=40), ring(1.16, 0.008, 0, 0.013, 0, 'c', None, e=[90, 0, 0], n=36)]
    return out + [flat('cloud', w, w * 0.62, 0.006, x, 0.016, z, c, 'boucle', n=9, e=[-90, 0, 0]) for x, z, w, c in ((-0.45, 0.3, 0.86, 'b'), (0.42, -0.32, 1.0, 'd'), (0.5, 0.56, 0.5, 'b'), (-0.55, -0.5, 0.46, 'd'))]
add('cloud-rug', 'Round cloud rug', 'rug', cloud_rug(), 'wobble', 'rug', 'skyline engawa soft pastel', place='rug')
def dry_garden():
    """A small dry garden: raked gravel for water, rocks for islands, moss for their shores. She may rake it."""
    w, d = 2.0, 1.2; out = [bx(w, 0.05, d, 0, 0, 0, 'a', None), bx(w, 0.075, 0.05, 0, 0, d / 2, 'b', W1, mir='z'), bx(0.05, 0.075, d, w / 2, 0, 0, 'b', WZ, mir='x')]
    rocks = ((-0.55, -0.12, 0.19), (0.52, 0.12, 0.15)); lines = 11
    for i in range(lines):
        z = -d / 2 + 0.08 + i * (d - 0.16) / (lines - 1); pts = []
        for k in range(15):
            x = -w / 2 + 0.05 + k * (w - 0.1) / 14; q = z
            for rx, rz, R in rocks: e = R * 1.75; dx = (x - rx) / e; q += (1 if z >= rz else -1) * max(0, 1 - dx * dx) ** 0.5 * max(0, e - abs(z - rz)) * 0.62 if abs(dx) < 1 else 0
            pts.append([x, 0.05, max(-d / 2 + 0.04, min(d / 2 - 0.04, q))])
        out += [bx(math.dist(u, v) + 0.006, 0.007, 0.022, (u[0] + v[0]) / 2, 0.048, (u[2] + v[2]) / 2, 'd', None, e=[0, -math.degrees(math.atan2(v[2] - u[2], v[0] - u[0])), 0]) for u, v in zip(pts, pts[1:])]
    for rx, rz, R in rocks: out += [ball(R * 1.15, 0.035, R * 0.95, rx, 0.03, rz, 'c', None, n=12, g='sway'), ball(R * 0.62, R * 0.95, R * 0.5, rx - R * 0.2, 0.04, rz, '#878c88', None, n=7, e=[6, 20, 5]), ball(R * 0.42, R * 0.5, R * 0.4, rx + R * 0.45, 0.04, rz + R * 0.25, '#a0a49d', None, n=7)]
    return out
add('dry-garden', 'Raked dry garden', 'out', dry_garden(), 'bloom', 'gravel', 'engawa', under=False)
def stone_lantern():
    """A snow-viewing lantern: a wide roof on three low legs."""
    G = 'a'; out = around(3, lambda s, c, a, i: tube(0.042, [[s * 0.12, 0.3, c * 0.12], [s * 0.2, 0.2, c * 0.2], [s * 0.22, 0.042, c * 0.22]], G, 'smoke', n=6), 0.0)
    out += [cyl(0.19, 0.07, 0, 0.29, 0, G, 'smoke', n=6, r=0.012), cyl(0.12, 0.19, 0, 0.36, 0, '#ffdf9e', None, n=6, r=0, g='glow')] + around(6, lambda s, c, a, i: bx(0.03, 0.19, 0.03, s * 0.125, 0.36, c * 0.125, G, None, e=[0, a, 0])) + [lathe([[0.1, 0], [0.36, 0.0], [0.37, 0.035], [0.22, 0.1], [0.07, 0.17], [0, 0.18]], 0, 0.55, 0, G, 'smoke', 6), ball(0.055, 0.06, 0.055, 0, 0.71, 0, G, 'smoke', n=9)]
    return out + [ball(0.11, 0.03, 0.08, x, y, z, 'c', None, n=8) for x, y, z in ((0.12, 0.6, 0.12), (-0.16, 0.59, 0.05))] + [ball(0.13, 0.03, 0.1, s * 0.2, 0, z, 'c', None, n=8) for s, z in ((-1, 0.14), (1, 0.1))]
add('stone-lantern', 'Stone garden lantern', 'out', stone_lantern(), 'lamp', 'stone', 'engawa cottage farmhouse', light={'y': 0.5, 'r': 3.2, 'col': '#ffcf8a'})
def basin():
    """A stone basin with a bamboo spout and a wooden ladle, for clean hands before the garden."""
    out = [lathe([[0.22, 0], [0.27, 0.05], [0.29, 0.26], [0.27, 0.34], [0.2, 0.345], [0.18, 0.28], [0, 0.26]], 0.05, 0, 0.04, 'a', 'smoke', 12, q=1), cyl(0.185, 0.006, 0.05, 0.315, 0.04, '#8fd0dc', 'gloss', n=16, g='water')]
    out += [cyl(0.026, 0.72, -0.34, 0, -0.1, 'd', W2, n=9), rod((-0.36, 0.62, -0.11), (0.0, 0.5, -0.01), 0.02, 'd', W1, n=8), ring(0.028, 0.005, -0.34, 0.52, -0.1, '#6a4a38', None, e=[90, 0, 0], n=9), tube(0.008, [[-0.0, 0.5, -0.02], [0.02, 0.42, 0.0], [0.02, 0.32, 0.0]], '#cdeef5', None, n=5)]
    out += [cyl(0.018, 0.5, 0.06, 0.12, 0.02, 'd', W1, n=8, e=[0, 0, 0]) | {'d': [0.008, 0.52], 'p': [0.12, 0.1, 0.1], 'e': [0, 20, 90]}, cyl(0.045, 0.06, 0.32, 0.345, 0.03, 'd', W2, n=10)]
    return move(out + [ball(r, r * 0.7, r * 0.9, x, 0, z, c, None, n=7) for r, x, z, c in ((0.1, -0.24, 0.22, '#9a9f98'), (0.07, -0.1, 0.32, 'a'), (0.12, 0.34, 0.2, 'c'), (0.13, -0.32, 0.05, 'c'), (0.08, 0.3, 0.32, '#93b567'))] + [leaflet([-0.36, 0.05, -0.14], [-0.36 + math.sin(i * 1.05) * 0.24, 0.2 + 0.05 * (i % 2), -0.14 + math.cos(i * 1.05) * 0.2], 0.02, '#6d9a5a') for i in range(6)], 0, 0, -0.03)
add('water-basin', 'Stone water basin', 'out', basin(), 'water', 'stone', 'engawa cottage')
def lily_bowl():
    """A wide glazed bowl with water lilies and two goldfish."""
    out = [lathe([[0.22, 0], [0.28, 0.03], [0.4, 0.3], [0.42, 0.42], [0.39, 0.44], [0.37, 0.4], [0, 0.37]], c='a', f='gloss', n=26, q=1), ring(0.385, 0.012, 0, 0.3, 0, 'b', 'gloss', e=[90, 0, 0], n=26), cyl(0.375, 0.008, 0, 0.385, 0, '#5f9fae', 'gloss', n=24)]
    out += [cyl(r, 0.008, x, 0.394, z, c, None, n=12, r=0) for r, x, z, c in ((0.12, -0.18, 0.06, '#5f9a5a'), (0.1, 0.17, -0.14, '#74ad62'), (0.08, 0.02, -0.24, '#5f9a5a'), (0.075, 0.24, 0.12, '#74ad62'))]
    out += [flat('leaf', 0.05, 0.12, 0.012, -0.16 + math.sin(i * 0.785) * 0.045, 0.44, 0.05 + math.cos(i * 0.785) * 0.045, 'c', None, n=4, e=[34, i * 45, 0], g='sway') for i in range(8)] + [ball(0.022, 0.02, 0.022, -0.16, 0.41, 0.05, '#f6cf55', None, n=8, g='sway')]
    for g, x, z, c, r in (('swim', 0.05, 0.14, '#f0743c', 70), ('swim2', 0.12, 0.0, '#fbf3e4', -60)): out += [ball(0.022, 0.012, 0.05, x, 0.386, z, c, None, n=9, e=[0, r, 0], g=g), flat('tri', 0.045, 0.05, 0.006, x - math.sin(math.radians(r)) * 0.06, 0.398, z - math.cos(math.radians(r)) * 0.06, c, None, n=1, e=[90, r, 0], g=g)]
    return out
add('lily-bowl', 'Water lily bowl', 'out', lily_bowl(), 'fish', 'glaze', 'engawa skyline boho')

# ---------- baths ----------
def stone_tub():
    """A round tub cut from green stone, with a wooden step."""
    out = [lathe([[0.5, 0], [0.62, 0.03], [0.72, 0.3], [0.74, 0.56], [0.7, 0.6], [0.65, 0.57], [0.62, 0.3], [0.5, 0.14], [0, 0.13]], c='d', f='marble', n=36, q=2), cyl(0.63, 0.02, 0, 0.44, 0, '#a9dbe0', 'gloss', n=30, r=0, g='water')]
    return out + [ring(0.7, 0.008, 0, 0.6, 0, BRASS, MT, e=[90, 0, 0], n=34), tube(0.016, [[0.0, 0.56, -0.68], [0, 0.74, -0.68], [0, 0.78, -0.6], [0, 0.76, -0.5]], BRASS, MT, n=10), cyl(0.028, 0.03, 0, 0.58, -0.68, BRASS, MT, n=10), ball(0.018, 0.018, 0.018, 0.09, 0.6, -0.67, BRASS, MT, n=8, mir='x')]
add('stone-tub', 'Round stone tub', 'bath', stone_tub(), 'water', 'jade', 'skyline luxurious modern quiet', back=True, seats=[{'p': [-0.2, 0.36, -0.12], 'pose': 'sit'}])
def cedar_bath():
    """A deep square bath of hinoki cypress, filled to the brim, with yuzu fruit floating in the hot water."""
    w, d, h = 1.5, 1.14, 0.68; t = 0.05; out = []
    out += [bx(w, h / 4 - 0.004, t, 0, j * h / 4, s * (d / 2 - t / 2), 'a', W1) for j in range(4) for s in (-1, 1)] + [bx(t, h / 4 - 0.004, d - 2 * t, s * (w / 2 - t / 2), j * h / 4, 0, 'a', WZ) for j in range(4) for s in (-1, 1)]
    out += [box(w + 0.08, 0.05, 0.1, 0, h, d / 2 - 0.03, 'a', W1, r=0.012, mir='z'), box(0.1, 0.05, d - 0.1, w / 2 - 0.01, h, 0, 'a', WZ, r=0.012, mir='x'), bx(w - 0.1, 0.02, d - 0.1, 0, 0.02, 0, 'a', W1), bx(w - 0.1, 0.012, d - 0.1, 0, h - 0.1, 0, '#a8dcdf', 'gloss', g='water')]
    out += [ball(0.045, 0.042, 0.045, x, h - 0.125, z, '#f3c235', None, n=9) for x, z in ((0.32, 0.2), (0.46, 0.08), (0.22, 0.32), (0.5, -0.24), (-0.5, 0.3))] + [bx(0.03, 0.1, 0.012, x, 0.02, d / 2 + 0.004, 'c', MT, mir='x') for x in (0.6,)]
    return out + [box(0.42, 0.03, 0.2, 0.5, h + 0.05, -d / 2 + 0.07, 'a', W1, r=0.006), cyl(0.06, 0.09, 0.42, h + 0.08, -d / 2 + 0.07, 'a', W2, 0.068, n=14), cyl(0.05, 0.05, 0.6, h + 0.08, -d / 2 + 0.07, '#fbf6ea', 'linen', n=10)]
add('cypress-bath', 'Cypress bath with yuzu', 'bath', cedar_bath(), 'water', 'wood', 'engawa quiet soft boho', back=True, seats=[{'p': [-0.22, 0.42, -0.08], 'pose': 'sit'}])

P_ = '#fbf6ea'
SETS = {
    'wood': [['#c99a66', '#f1e8d6', '#8a5a3a', P_], ['#7d5538', '#e6dac6', '#c7a05a', P_], ['#4a342b', '#d9c9b0', '#b98a4a', '#f6efe0'], ['#e3cdaa', '#c9d6c6', '#7f9a7c', '#ffffff'], ['#a8593c', '#f2e3cf', '#3f5f6b', P_], ['#2f2a2c', '#c9584a', '#d6ab55', '#f6efe0']],
    'tatami': [['#b98457', '#4d6a86', '#3f5a4c', '#d6cf9b'], ['#8a5f41', '#c98d6b', '#6b3f36', '#dccf9f'], ['#5a4132', '#7f9a86', '#2f3f52', '#cfcb93'], ['#dcc29a', '#e6b3b0', '#8a6a9a', '#e4dcb0'], ['#6b4a36', '#d9a25c', '#1f1c20', '#d3c68c']],
    'cloth': [['#c99a66', '#4d6a86', '#e9dfcc', '#7f9a86'], ['#8a5f41', '#c98d6b', '#f1e8d6', '#b8604f'], ['#8a5f41', '#8a6a9a', '#e9dfcc', '#e6b3b0'], ['#8a5f41', '#5f8f86', '#f3d9a8', '#d9804c'], ['#8a5f41', '#3a3a44', '#d9d2c5', '#9a9a94']],
    'silk': [['#c99a66', '#b83f6a', '#f0b84a', '#4a3f8a'], ['#c99a66', '#2f7f86', '#f0b84a', '#d9583f'], ['#c99a66', '#6a4a9a', '#f29ab8', '#f0c85a'], ['#c99a66', '#d9702f', '#2f5f86', '#f6e3b0'], ['#c99a66', '#4f8a5a', '#f2d98a', '#b8473c']],
    'sky': [['#efe4d4', '#8a5f41', '#c98d6b', '#e9e2d6'], ['#d5cdbf', '#6b4a36', '#7f9a86', '#d8d2c8'], ['#b3c4b4', '#8a5f41', '#f0dcc0', '#ece6da'], ['#e6c3b6', '#a9754f', '#b8604f', '#f3ece0'], ['#54616b', '#5a3f31', '#d9a25c', '#cfc8bd'], ['#f7f3ea', '#c9a06f', '#8fa9c4', '#e4ded4']],
    'cafe': [['#f4ece0', '#fdfaf4', '#e2a58f', '#c9c9cc'], ['#e9b9c0', '#fff6f4', '#c9566a', '#d8d8dc'], ['#b9cfe0', '#ffffff', '#f3d58a', '#c9c9cc'], ['#c7d6b4', '#fdfaf0', '#6f9a6a', '#c9a253'], ['#f2d98a', '#fffaf0', '#e08a4a', '#c9c9cc'], ['#5a4a46', '#efe6da', '#d9a25c', '#c9a253']],
    'lacquer': [['#a32f2b', '#d9b45e', '#6e1f1f', '#f6d8a8'], ['#2c2729', '#d9b45e', '#8f2b2a', '#f0c9d0'], ['#6b4430', '#d9b45e', '#4a2e22', '#f3ecd9'], ['#2f5d57', '#d9b45e', '#1f403c', '#f3d9c0'], ['#d9bd92', '#b98a4a', '#a8804f', '#ffffff'], ['#33486b', '#d9b45e', '#22324c', '#f3e3c9']],
    'rattan': [['#d9b37c', '#f6efe0', '#c9784f', '#8a5f41'], ['#b98650', '#dfe7dc', '#4f7d6a', '#8a5f41'], ['#8a5f41', '#f1e3cb', '#b8473c', '#5a3f31'], ['#ecd9b4', '#cfe0ea', '#5a86a8', '#a9754f'], ['#5a4034', '#f0b9a0', '#f0c85a', '#3a2b26']],
    'glaze': [['#a9cdb6', '#7fa894', '#f7f4ec', '#a9754f'], ['#f7f4ec', '#d9cfbc', '#e9b4c0', '#8a5f41'], ['#93bfcb', '#5f8fa3', '#f7f4ec', '#a9754f'], ['#33548a', '#f7f4ec', '#f3d9e0', '#6b4430'], ['#dba48c', '#b8735c', '#fbf3e4', '#8a5f41'], ['#3f4a48', '#8a9a8f', '#f2d9a8', '#5a3f31']],
    'jar': [['#f9f6ee', '#e3dccd', '#c98d6b', '#8a5f41'], ['#efe4cf', '#d9c9ae', '#c98d6b', '#8a5f41'], ['#a9cdb6', '#7fa894', '#c98d6b', '#8a5f41'], ['#4a4644', '#2f2c2b', '#c98d6b', '#8a5f41'], ['#cf8f72', '#a8694c', '#c98d6b', '#8a5f41'], ['#c9d9e6', '#93bfcb', '#c98d6b', '#8a5f41']],
    'paper': [['#fff3d6', '#8a5f41', '#b8473c', '#e6d3a8'], ['#fff3d6', '#2f2a2c', '#b8473c', '#e6d3a8'], ['#ffe6cf', '#c99a66', '#5f7d6a', '#ecc9a4'], ['#ffdcd6', '#8a5f41', '#b8473c', '#eab8ae'], ['#eaf3dc', '#c99a66', '#5f7d6a', '#c9d9b0']],
    'halo': [['#fff0cf', '#e4dccd', '#c98d6b', '#c9a253'], ['#ffe0ea', '#d9c9c4', '#c9566a', '#c9c9cc'], ['#dff1ff', '#b9beb8', '#5a86a8', '#c9c9cc'], ['#fff0cf', '#5a5450', '#c98d6b', '#2f2a2c']],
    'neon': [['#ff7fb0', '#3a2d3f', '#8fe6f0', '#c9c9cc'], ['#ffd06a', '#2f3a48', '#ff8f7a', '#c9c9cc'], ['#8fe6f0', '#2c3350', '#ffb0d0', '#c9c9cc'], ['#fff0cf', '#4a332c', '#ff9f6a', '#c9a253'], ['#b8f0a0', '#24403a', '#ffe07a', '#c9c9cc']],
    'bonsai': [['#4f6f78', '#7a5a44', '#4a7550', '#8fae5f'], ['#a8593c', '#6a4a38', '#54804f', '#8fae5f'], ['#f4efe4', '#7a5a44', '#3f6b52', '#a3bd6a'], ['#2f2a2c', '#8a6a4c', '#5f8f4f', '#8fae5f']],
    'maple': [['#5f7f86', '#7a5a44', '#c9452f', '#8fae5f'], ['#e4dccd', '#6a4a38', '#e08a35', '#8fae5f'], ['#3f4a48', '#7a5a44', '#9a3348', '#7f9f58'], ['#a8593c', '#7a5a44', '#86b05a', '#8fae5f']],
    'bamboo': [['#5a5f5c', '#8fae62', '#5f9350', '#6a5a48'], ['#e9e2d6', '#a9b86a', '#6fa05a', '#6a5a48'], ['#b98457', '#c9b46a', '#79a85a', '#6a5a48'], ['#2f2a2c', '#7f9a58', '#4f8a4f', '#6a5a48']],
    'leaf': [['#e9e2d6', '#a9b86a', '#5f9a5a', '#7a6250'], ['#5a5f5c', '#c9b46a', '#4f8f5f', '#7a6250'], ['#c9784f', '#a9b86a', '#6aa35a', '#7a6250'], ['#93bfcb', '#a9b86a', '#5f9a5a', '#7a6250']],
    'orchid': [['#a9cdb6', '#e8b83f', '#ffffff', '#86a860'], ['#f7f4ec', '#c9566a', '#f2a9c4', '#86a860'], ['#33548a', '#e8b83f', '#f6e6a8', '#86a860'], ['#2c2729', '#f0c85a', '#d9689a', '#86a860'], ['#dba48c', '#8a3f5a', '#fbe3d6', '#86a860']],
    'moss': [['#5f6f70', '#7a5a44', '#c9452f', '#6f9a50'], ['#f4efe4', '#7a5a44', '#e08a35', '#7fa858'], ['#93bfcb', '#7a5a44', '#c9566a', '#6f9a50'], ['#a8593c', '#6a4a38', '#8fbf5a', '#5f8f4a']],
    'screen': [['#e3c274', '#7a2f2c', '#2c2729', P_], ['#f3ead2', '#8a5f41', '#8a5f41', P_], ['#c9d9d2', '#3f5f5a', '#5a3f31', P_], ['#e9b9a4', '#6b3f36', '#2c2729', P_], ['#3f5478', '#d9b45e', '#2c2729', P_]],
    'scroll': [['#8a5f41', '#b9c4a4', '#c9452f', P_], ['#2c2729', '#c9a86a', '#c9452f', P_], ['#8a5f41', '#a9bcc9', '#c9452f', '#f7f4ec'], ['#6b4430', '#d9a99a', '#b8473c', P_]],
    'noren': [['#33548a', '#fbf6ea', '#f1e8d6', '#8a5f41'], ['#b8473c', '#fbf6ea', '#f1d9a8', '#8a5f41'], ['#f1e8d6', '#3a3a44', '#7f9a86', '#c99a66'], ['#5f7d5a', '#fbf6ea', '#e3d9a8', '#8a5f41'], ['#4a3f52', '#f3d9e0', '#c98d9a', '#6b4430']],
    'fans': [['#c9584a', '#f6e6d0', '#e3c274', '#8a5f41'], ['#5a86a8', '#f7f4ec', '#a9cdb6', '#8a5f41'], ['#e9a4b4', '#fff6f0', '#c9689a', '#6b4430'], ['#4f7d6a', '#f3ead2', '#e3c274', '#6b4430']],
    'rug': [['#efe6d6', '#dcc9ae', '#c98d6b', '#c9d6c6'], ['#cfd8d2', '#f7f3ea', '#7f9a86', '#a9bfb4'], ['#f3dcd6', '#fff6f0', '#c9786a', '#e6b3b0'], ['#4f5f6b', '#8fa3ad', '#d9a25c', '#c9d3d6'], ['#dfe3f0', '#ffffff', '#7a86b8', '#b9c3e0']],
    'gravel': [['#e9e4d8', '#7d5538', '#7fa858', '#d3ccbc'], ['#dcdcd6', '#4a342b', '#6f9a50', '#c2c2ba'], ['#f1e6d0', '#c99a66', '#8fae5f', '#dccfae']],
    'stone': [['#a3a79f', '#8a5f41', '#7fa858', '#c9b06a'], ['#c4beb0', '#8a5f41', '#8fae5f', '#d9b37c'], ['#7f8786', '#8a5f41', '#6f9a50', '#a9905a']],
    'jade': [['#efe4d4', '#8a5f41', '#c98d6b', '#9fc4b0'], ['#efe4d4', '#8a5f41', '#c98d6b', '#e9e2d6'], ['#efe4d4', '#8a5f41', '#c98d6b', '#5f7f78'], ['#efe4d4', '#8a5f41', '#c98d6b', '#e6bfb4'], ['#efe4d4', '#8a5f41', '#c98d6b', '#4a4a50']],
    'fruit': [['#f6b53a', '#cfe6ea', '#7a3b3b', '#a9754f'], ['#ec5a6a', '#fbe9ec', '#7a3b3b', '#a9754f'], ['#8fc46a', '#f1ecd9', '#7a3b3b', '#8a5f41'], ['#7a6ac4', '#e6e6f6', '#7a3b3b', '#8a5f41']],
}
if __name__ == '__main__':
    short = lambda v: (int(v) if round(v, 3) == int(v) else round(v, 3)) if isinstance(v, float) else [short(q) for q in v] if isinstance(v, list) else {k: short(q) for k, q in v.items()} if isinstance(v, dict) else v
    for d in S_.items:
        if not d['cols'][3:] in SETS: print('no colors', d['id'], d['cols'])
    with open(os.path.join(ROOT, 'src/data/items-asia.json'), 'w') as o: o.write('[\n' + ',\n'.join(json.dumps(short(d), separators=(',', ':')) for d in S_.items) + '\n]\n')
    with open(os.path.join(ROOT, 'src/data/colors-asia.json'), 'w') as o: o.write('{\n' + ',\n'.join(f'{json.dumps("ae-" + k)}: {json.dumps(v)}' for k, v in SETS.items()) + '\n}\n')
    for d in S_.items: print(d['id'], d['size'], len(d['parts']))
