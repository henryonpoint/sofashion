"""Bathroom and walk-in closet furniture: python3 tools/baths.py
Writes src/data/items-baths.json and colors-baths.json. The rooms are in tools/homes_baths.py, the ready-made closets in closet-looks.json."""
import json, math, pathlib, random, sys
sys.path.insert(0, str(pathlib.Path(__file__).parent)); sys.dont_write_bytecode = True
import nowkit
from nowkit import *

DATA = pathlib.Path(__file__).parent.parent / 'src/data'
ME, GL, MA, LI, VE, PL, TI, LE = 'metal', 'gloss', 'marble', 'linen', 'velvet', 'plush', 'tile', 'leather'
WATER, GLASS, PANE = '#c4e4ea', '#cfe6e6', '#dde8ec'
ALL = 'bleached loft quiet paris midcentury coastal farmhouse deco soft cherry seventies palazzo thrifted modern pastel classic boho cottage retro beachy luxurious'
ALLK = ALL + ' '

COLORS = {
    # Closets: a the cupboard, b what lines it, c metal, d cloth.
    'closet': [['#f6f1e8', '#e6d8c4', '#c9a162', '#e9c9c2'], ['#cda275/wood', '#efe4d2', '#b08d57', '#f3eadb'], ['#7d5238/wood', '#d9c0a0', '#c9a162', '#b9694a'], ['#2f2d2e', '#6d5a50', '#c9a162', '#e6ded1'], ['#eec7c3', '#fbeee9', '#c9a162', '#a65a68'], ['#a5b39a', '#eef0e4', '#c9a162', '#f3eadb'],
               ['#33455f', '#dfe3e6', '#c9a162', '#a9bcd0'], ['#702a35', '#eccfc4', '#c9a162', '#f0dfb0'], ['#e3cfae/wood', '#fbf8f1', '#c6c8cc', '#a9c4cf'], ['#22483d', '#d9cba8', '#c9a162', '#c98a63']],
    # Tiled things: a tile, b stone, c metal, d the water side.
    'spa-tile': [['#2f6fa3', '#f6f0e4', '#c9a162', '#8fc4d6'], ['#f4efe6', '#e6dccb', '#c9a162', '#cfe0dc'], ['#2f5a49', '#f1ebdf', '#c9a162', '#9cc0ac'], ['#c56f4e', '#f6eadb', '#b08d57', '#eec3a4'], ['#e6b3ad', '#faf3ee', '#c9a162', '#f6dcd6'], ['#2c2f38', '#ece8e3', '#c9a162', '#8a93a3']],
    'spa-cast': [['#c77f52/metal', '#e9b48f', '#8a5a3c', '#f3eadb'], ['#c9a45f/metal', '#f0dcae', '#8c6a35', '#f3eadb'], ['#b9bdc2/metal', '#eef0f1', '#8d9196', '#dfe6ea'], ['#3a3b3e/gloss', '#f8f5ef', '#c9a162', '#e6ded1'], ['#2f5a49/gloss', '#fbf8f1', '#c9a162', '#e6ded1'], ['#e3bab3/gloss', '#fdfaf8', '#c9a162', '#f0cfc9'], ['#f8f5ef/gloss', '#ffffff', '#c9a162', '#f0e6da']],
    'spa-cedar': [['#d3a06f', '#b98253', '#6a4a35', '#f3eadb'], ['#a86f45', '#8d5834', '#3f3430', '#e9dcc6'], ['#e6cda4', '#cfae7f', '#8a8478', '#dfe6d6'], ['#5b4136', '#4a332a', '#c9a162', '#e6ded1'], ['#9aa58c', '#82907a', '#6a4a35', '#f3eadb'], ['#f1e9dc', '#ddd0bd', '#b08d57', '#b9c7d2']],
}
T = lambda *a, **k: thing(*a, **{**k})


def folds(x0, z0, x1, z1, y0, y1, n, c='d', c2=None, f=LI, w=0.034):
    """A curtain in soft folds from one point to another."""
    out = []
    for i in range(n):
        t = (i + 0.5) / n; k = 1 if i % 2 else 0.8; out.append(lathe([[w * 1.12 * k, 0], [w * k, (y1 - y0) * 0.5], [w * 0.7 * k, y1 - y0]], x0 + (x1 - x0) * t, y0, z0 + (z1 - z0) * t, c2 if c2 and i % 2 else c, f, seg=7))
    return out


def tap(x, y, z, k=1.0, yaw=0, c='c'):
    """A tall curved tap with two small handles, water to the front."""
    b = [tube([[0, 0, 0], [0, 0.17, 0], [0, 0.23, 0.03], [0, 0.23, 0.09], [0, 0.18, 0.115]], 0.011, c, ME, n=3), cyl(0.02, 0.012, 0, 0, 0, c, ME, n=10), [cyl(0.011, 0.045, s * 0.09, 0, 0, c, ME, n=8) for s in (-1, 1)], [rod(0.006, 0.055, s * 0.09, 0.05, 0, c, ME, n=6) for s in (-1, 1)]]
    return move(turn(size(b, k), yaw), x, y, z)


def rain(x, z, y=2.04, arm=0.3, r=0.13, square=False, side=1):
    """A rain head on an arm from the wall behind, with a hand shower and taps."""
    head = box(r * 2.1, 0.014, r * 2.1, x, y - 0.045, z + arm, 'c', ME, r=0.004) if square else slab(r, 0.014, x, y - 0.045, z + arm, 'c', ME, 0.005, 20)
    return [tube([[x, 0.95, z], [x, y - 0.03, z], [x, y + 0.02, z + 0.05], [x, y + 0.02, z + arm]], 0.0105, 'c', ME, n=3), cyl(0.013, 0.05, x, y - 0.035, z + arm, 'c', ME, n=8), head, rod(0.012, 0.26, x, 1.05, z + 0.01, 'c', ME, n=8), [orb(0.022, 0.022, 0.018, x + s * 0.15, 1.05, z + 0.01, 'c', ME, n=8) for s in (-1, 1)],
            tube([[x + side * 0.1, 1.42, z + 0.03], [x + side * 0.17, 1.0, z + 0.05], [x + side * 0.07, 0.82, z + 0.05], [x, 0.97, z + 0.02]], 0.006, 'c', ME, n=2), rod(0.013, 0.16, x + side * 0.1, 1.47, z + 0.035, 'c', ME, ax='x', n=8, ) | {'e': [18, 0, 0]}, disc(0.036, 0.018, x + side * 0.1, 1.56, z + 0.06, 'c', ME, n=12)]


def potions(x, y, z, n=3, step=0.07, seed=1, cols=('#a9b39a', '#f3e6d6', '#c98a63', '#e8c0b8', '#f7f2ea')):
    r = random.Random(seed); return [bottle(x + i * step, y, z + r.uniform(-0.01, 0.01), r.uniform(0.02, 0.028), r.uniform(0.11, 0.19), cols[(i + seed) % len(cols)], GL, neck=0.25) for i in range(n)]


def towels(x, y, z, w=0.3, d=0.22, n=3, c='d', c2=None, h=0.055): return [box(w - 0.01 * (i % 2), h, d, x, y + i * h, z, c2 if c2 and i % 2 else c, PL, r=0.024) for i in range(n)]


def oval(rows, x, y, z, k, c, f, seg=32, **q): return lathe(rows, x, y, z, c, f, seg=seg, sc=[k, 1, 1], **q)


def hanging(x, y, w, h, c='d', f=PL, z=0.0, fold=0.12):
    """A towel over a bar: y is the bar."""
    return [box(w, h, 0.022, x, y - h + 0.012, z + 0.02, c, f, r=0.008), box(w, h * 0.7, 0.02, x, y - h * 0.7 + 0.012, z - 0.012, c, f, r=0.008), box(w * 1.002, 0.02, 0.004, x, y - h * 0.86, z + 0.032, 'b', LI, r=0)]


def showers():
    T('spa-corner-shower', 'Corner shower with a curtain', 'bath', ALLK + 'kids', 'floor', [0.92, 2.15, 0.92], 'bathroom', [
        box(0.92, 0.09, 0.92, 0, 0, 0, 'b', GL, r=0.03), box(0.8, 0.006, 0.8, 0, 0.088, 0, 'b', TI, r=0), cyl(0.035, 0.006, 0, 0.093, 0, 'c', ME, n=12),
        box(0.92, 2.0, 0.025, 0, 0.09, -0.447, 'b', TI, r=0), box(0.025, 2.0, 0.895, -0.447, 0.09, 0.012, 'b', TI, r=0), box(0.92, 0.03, 0.035, 0, 2.09, -0.442, 'a', GL, r=0.004), box(0.035, 0.03, 0.895, -0.442, 2.09, 0.012, 'a', GL, r=0.004),
        tube([[-0.43, 2.0, 0.43], [0.12, 2.0, 0.43], [0.31, 2.0, 0.38], [0.41, 2.0, 0.24], [0.43, 2.0, 0.05], [0.43, 2.0, -0.43]], 0.012, 'c', ME, n=4),
        folds(0.43, -0.4, 0.43, 0.12, 0.2, 1.97, 8, 'd', 'b'), folds(0.4, 0.22, 0.2, 0.4, 0.2, 1.97, 4, 'd', 'b'), [ring(0.02, 0.003, *p, 'c', ME, n=8) for p in ((0.43, 2.0, -0.3), (0.43, 2.0, -0.1), (0.43, 2.0, 0.1), (0.3, 2.0, 0.37))],
        rain(-0.08, -0.42), box(0.2, 0.02, 0.11, -0.34, 1.12, -0.38, 'a', GL, r=0.004), potions(-0.4, 1.14, -0.38, 3, 0.06, 2)], 'water', back=True)
    T('spa-tub-shower', 'Short tub with a shower curtain', 'bath', ALLK + 'kids', 'floor', [1.52, 2.16, 0.78], 'bathroom', [
        box(1.52, 0.5, 0.05, 0, 0, 0.355, 'b', GL, r=0.012), box(1.4, 0.34, 0.012, 0, 0.07, 0.38, 'b', GL, r=0.004), [box(0.05, 0.5, 0.7, s * 0.735, 0, 0, 'b', GL, r=0.012) for s in (-1, 1)], box(1.42, 0.12, 0.66, 0, 0, 0, 'b', GL, r=0),
        [box(1.52, 0.05, 0.09, 0, 0.5, z, 'b', GL, r=0.022) for z in (0.34, -0.33)], [box(0.1, 0.05, 0.74, s * 0.71, 0.5, 0, 'b', GL, r=0.022) for s in (-1, 1)], box(1.36, 0.012, 0.6, 0, 0.4, 0, WATER, r=0.002, g='water'),
        box(1.52, 1.58, 0.022, 0, 0.55, -0.378, 'a', TI, r=0), box(1.52, 0.03, 0.034, 0, 2.12, -0.372, 'b', GL, r=0.004), rod(0.013, 1.5, 0, 2.04, 0.33, 'c', ME, n=8), [disc(0.03, 0.014, s * 0.75, 2.04, 0.33, 'c', ME, n=12, e=[0, 0, 90]) for s in (-1, 1)],
        folds(0.28, 0.33, 0.72, 0.33, 0.34, 2.02, 11, 'd', 'b'), folds(-0.7, 0.33, -0.6, 0.33, 0.34, 2.02, 3, 'd', 'b'), [ring(0.02, 0.003, x, 2.04, 0.33, 'c', ME, n=8, e=[0, 90, 0]) for x in (-0.65, 0.32, 0.42, 0.52, 0.62, 0.7)],
        tube([[-0.45, 0.72, -0.355], [-0.45, 1.86, -0.355], [-0.45, 1.93, -0.3], [-0.45, 1.9, -0.2]], 0.0105, 'c', ME, n=3), lathe([[0, 0], [0.07, 0], [0.075, 0.012], [0.02, 0.05], [0, 0.055]], -0.45, 1.84, -0.18, 'c', ME, seg=16, e=[-25, 0, 0]),
        rod(0.02, 0.09, -0.45, 0.68, -0.32, 'c', ME, ax='z', n=8), [disc(0.028, 0.02, -0.45 + s * 0.11, 0.82, -0.355, 'c', ME, n=10) for s in (-1, 1)], box(0.26, 0.02, 0.1, 0.05, 1.18, -0.32, 'b', GL, r=0.004), potions(-0.03, 1.2, -0.32, 3, 0.08, 3)],
      'water', back=True, seats=[seat(-0.3, 0.3, 0.02, ry=90)])
    glassy = lambda w, h, x, y, z, side=False: [box(0.012 if side else w, h, w if side else 0.012, x, y, z, GLASS, r=0, g='glass')]
    T('spa-grand-shower', 'Walk-in shower with a bench', 'bath', 'quiet luxurious deco palazzo paris bleached loft coastal soft midcentury', 'floor', [1.72, 2.3, 1.0], 'bathroom', [
        box(1.72, 0.05, 1.0, 0, 0, 0, 'b', MA, r=0.006), box(0.6, 0.004, 0.05, -0.25, 0.05, -0.3, 'c', ME, r=0), box(1.72, 2.25, 0.03, 0, 0.05, -0.485, 'b', MA, r=0),
        glassy(0.62, 2.1, -0.52, 0.05, 0.47), glassy(0.5, 2.1, 0.58, 0.05, 0.47), [glassy(0.95, 2.1, s * 0.835, 0.05, 0, True) for s in (-1, 1)], rod(0.012, 1.68, 0, 2.16, 0.47, 'c', ME, n=6), [rod(0.012, 0.95, s * 0.835, 2.16, 0, 'c', ME, ax='z', n=6) for s in (-1, 1)], [cyl(0.011, 2.1, x, 0.05, z, 'c', ME, n=6) for x, z in ((0.835, 0.47), (-0.835, 0.47), (-0.21, 0.47), (0.33, 0.47))], box(0.014, 0.4, 0.03, 0.3, 0.95, 0.49, 'c', ME, r=0.004),
        rain(-0.35, -0.45, 2.12, 0.42, 0.17, True), box(0.62, 0.05, 0.34, 0.5, 0.42, -0.29, 'b', MA, r=0.012), box(0.56, 0.37, 0.28, 0.5, 0.05, -0.31, 'a', TI, r=0), towels(0.62, 0.47, -0.29, 0.26, 0.2, 2),
        box(0.56, 0.34, 0.012, 0.42, 1.18, -0.468, 'a', TI, r=0), box(0.6, 0.02, 0.05, 0.42, 1.16, -0.46, 'c', ME, r=0), box(0.6, 0.012, 0.03, 0.42, 1.52, -0.462, '#ffe9c2', r=0, g='glow'), potions(0.22, 1.18, -0.44, 5, 0.095, 4)],
      'water', back=True)
    from dream_kit import arch
    T('spa-arch-shower', 'Tiled arch shower', 'bath', 'bleached palazzo coastal boho beachy luxurious soft thrifted', 'floor', [1.3, 2.4, 1.0], 'spa-tile', [
        box(1.26, 0.06, 0.96, 0, 0, 0, 'b', MA, r=0.01), arch(1.3, 2.4, 0.13, 0, 0, 0.43, 'a', TI, rim=0.13), arch(1.36, 2.42, 0.02, 0, 0, 0.36, 'b', GL, rim=0.05), arch(1.08, 2.27, 0.1, 0, 0.02, 0.44, 'b', GL, rim=0.025), arch(1.26, 2.36, 0.03, 0, 0, -0.485, 'd', TI), [box(0.09, 1.72, 0.94, s * 0.6, 0.02, -0.02, 'a', TI, r=0) for s in (-1, 1)], box(1.1, 0.03, 0.94, 0, 0.06, -0.02, 'd', TI, r=0),
        rain(0, -0.46, 1.95, 0.4, 0.15), box(0.3, 0.03, 0.14, 0.36, 1.05, -0.4, 'b', MA, r=0.004), potions(0.27, 1.08, -0.4, 3, 0.08, 6), box(0.3, 0.42, 0.26, -0.38, 0.09, -0.33, 'b', MA, r=0.02), towels(-0.38, 0.51, -0.33, 0.24, 0.2, 2, 'd')],
      'water', back=True)


def tubs():
    def soak(k, x=0, y=0.42, r=0.35): return oval([[0.0001, 0], [r, 0.0], [r, 0.01], [0.0001, 0.012]], x, y, 0, k, WATER, None, 28, g='water')
    T('spa-slipper-tub', 'Slipper tub', 'bath', 'paris luxurious deco cherry palazzo classic thrifted cottage farmhouse soft', 'floor', [1.84, 1.02, 0.84], 'spa-cast', [
        oval([[0, 0], [0.3, 0], [0.33, 0.03], [0.3, 0.08], [0.3, 0.1], [0, 0.1]], 0, 0, 0, 1.75, 'c', ME, 28),
        # The bowl leans, so one end is a high back.
        [lathe([[0.001, 0], [0.24, 0], [0.31, 0.06], [0.36, 0.26], [0.4, 0.58], [0.408, 0.6]], 0.02, 0.1, 0, 'a', GL, seg=34, sc=[2.12, 1, 1], e=[0, 0, -8]), lathe([[0.408, 0.6], [0.41, 0.615], [0.396, 0.622], [0.38, 0.6], [0.34, 0.3], [0.26, 0.12], [0.001, 0.1]], 0.02, 0.1, 0, 'b', GL, seg=34, sc=[2.12, 1, 1], e=[0, 0, -8])],
        soak(2.05, 0.06, 0.5, 0.345), [tube([[0.35 + s * 0.07, 0, -0.39], [0.35 + s * 0.07, 0.72, -0.39]], 0.011, 'c', ME, n=2) for s in (-1, 1)], rod(0.013, 0.2, 0.35, 0.73, -0.39, 'c', ME, n=8), tube([[0.35, 0.73, -0.39], [0.35, 0.86, -0.38], [0.35, 0.9, -0.32], [0.35, 0.84, -0.24]], 0.011, 'c', ME, n=3), [orb(0.02, x=0.35 + s * 0.11, y=0.75, z=-0.38, c='c', f=ME, n=8) for s in (-1, 1)],
        hanging(-0.3, 0.76, 0.34, 0.42, 'd', PL, 0.385)], 'water', seats=[seat(-0.42, 0.4, 0, ry=90)])
    T('spa-hammered-tub', 'Hammered metal tub', 'bath', 'farmhouse loft thrifted boho cottage midcentury luxurious seventies', 'floor', [1.72, 0.98, 0.84], 'spa-cast', [
        oval([[0, 0], [0.26, 0], [0.28, 0.02], [0.31, 0.12], [0.36, 0.4], [0.395, 0.62], [0.41, 0.68]], 0, 0, 0, 2.05, 'a', None, 34), oval([[0.41, 0.68], [0.418, 0.695], [0.405, 0.705], [0.385, 0.68], [0.34, 0.35], [0.28, 0.14], [0.001, 0.12]], 0, 0, 0, 2.05, 'b', ME, 34), [oval([[a, 0], [a + 0.007, 0.012], [a, 0.024]], 0, y, 0, 2.05, 'c', ME, 28) for a, y in ((0.293, 0.05), (0.375, 0.5))],
        soak(2.02, 0, 0.52, 0.352), [part('ball', [0.012, 0.012, 0.007], math.sin(t) * 0.75 * 0.985, 0.555, math.cos(t) * 0.366 * 1.02, 'c', ME, n=5) for t in [i / 26 * math.tau for i in range(26)]], tube([[0.5, 0, -0.39], [0.5, 0.86, -0.39], [0.5, 0.95, -0.34], [0.5, 0.95, -0.24], [0.5, 0.88, -0.2]], 0.014, 'c', ME, n=3), rod(0.01, 0.14, 0.5, 0.78, -0.39, 'c', ME, n=6)],
      'water', seats=[seat(-0.35, 0.4, 0, ry=90)], surfaces=[top(0.4, 0.7, 0.8, 0.05)])
    w, d, h = 2.3, 1.6, 0.56
    T('spa-sunken-tub', 'Tiled bathing pool', 'bath', 'bleached palazzo coastal boho beachy luxurious seventies quiet', 'floor', [w, 0.78, d], 'spa-tile', [
        box(w, h - 0.06, d - 0.28, 0, 0, -0.14, 'a', TI, r=0.004), box(1.3, 0.24, 0.3, 0, 0, d / 2 - 0.15, 'a', TI, r=0.004), box(1.34, 0.035, 0.32, 0, 0.24, d / 2 - 0.15, 'b', MA, r=0.01),
        [box(w + 0.02, 0.06, 0.26, 0, h - 0.06, z, 'b', MA, r=0.012) for z in (-d / 2 + 0.13, d / 2 - 0.41)], [box(0.3, 0.06, d - 0.79, s * (w / 2 - 0.15), h - 0.06, -0.135, 'b', MA, r=0.004) for s in (-1, 1)],
        # Inside: a light rim, then the water.
        [box(w - 0.6, 0.05, 0.02, 0, h - 0.07, z, 'd', TI, r=0) for z in (-d / 2 + 0.27, d / 2 - 0.55)], [box(0.02, 0.05, d - 0.82, s * (w / 2 - 0.31), h - 0.07, -0.135, 'd', TI, r=0) for s in (-1, 1)], box(w - 0.6, 0.01, d - 0.8, 0, h - 0.055, -0.135, WATER, r=0, g='water'),
        [box(0.12, 0.004, 0.12, x, h - 0.06, z, 'd', TI, r=0) for x, z in ((-0.5, -0.3), (0.2, 0.1), (0.55, -0.35))],
        tap(0, h, -d / 2 + 0.1, 0.9), towels(-w / 2 + 0.17, h, 0.1, 0.26, 0.2, 3, 'd'), [cyl(0.03, a, w / 2 - 0.12 - i * 0.075, h, -0.55 + i * 0.05, '#fbf5e9', LI, n=10) for i, a in enumerate((0.14, 0.09, 0.06))], [cone(0.007, 0.025, w / 2 - 0.12 - i * 0.075, h + a, -0.55 + i * 0.05, '#ffd27a', n=5, g='glow') for i, a in enumerate((0.14, 0.09, 0.06))]],
      'water', back=True, seats=[seat(-0.4, 0.34, -0.13, ry=60)], surfaces=[top(0.24, h, 0.4, w / 2 - 0.15, 0.1)])
    n = 16
    T('spa-cedar-tub', 'Deep cedar tub', 'bath', 'quiet midcentury boho soft farmhouse bleached', 'floor', [1.36, 0.78, 1.12], 'spa-cedar', [
        [box(1.3 / n - 0.004, 0.7, 0.045, -0.65 + (i + 0.5) * 1.3 / n, 0, z, 'b' if i % 5 == 2 else 'a', 'woody', r=0.004) for i in range(n) for z in (0.27, -0.49)], [box(0.045, 0.7, 0.075, s * 0.63, 0, -0.43 + (i + 0.5) * 0.64 / 8, 'b' if i % 4 == 1 else 'a', 'woody', r=0.004) for i in range(8) for s in (-1, 1)],
        [box(1.36, 0.045, 0.08, 0, 0.7, z, 'a', 'woodx', r=0.012) for z in (0.27, -0.49)], [box(0.08, 0.045, 0.8, s * 0.64, 0.7, -0.11, 'a', 'woodz', r=0.012) for s in (-1, 1)], [box(1.325, 0.022, 0.85, 0, y, -0.11, 'c', ME, r=0.004) for y in (0.12, 0.5)], box(1.2, 0.012, 0.7, 0, 0.6, -0.11, WATER, r=0, g='water'),
        box(0.8, 0.04, 0.24, 0, 0.22, 0.44, 'b', 'woodx', r=0.008), [box(0.04, 0.22, 0.2, s * 0.34, 0, 0.44, 'b', 'woody', r=0) for s in (-1, 1)], box(0.3, 0.03, 0.1, -0.42, 0.72, -0.49, 'b', 'woodx', r=0.006), tube([[-0.42, 0.74, -0.52], [-0.42, 0.9, -0.52], [-0.42, 0.92, -0.42], [-0.42, 0.86, -0.38]], 0.013, 'c', ME, n=3), hanging(0.4, 0.755, 0.26, 0.4, 'd', PL, 0.29)],
      'water', back=True, seats=[seat(-0.2, 0.42, -0.1)], surfaces=[top(0.3, 0.745, 0.1, 0.42, -0.49)])
    T('spa-bucket', 'Bath bucket and ladle', 'bath', 'quiet midcentury boho soft farmhouse bleached', 'small', [0.36, 0.3, 0.26], 'spa-cedar', [
        lathe([[0, 0], [0.105, 0], [0.12, 0.17], [0.106, 0.172], [0.1, 0.03], [0, 0.03]], -0.04, 0, 0, 'a', 'woody', seg=16), [band(r, 0.006, -0.04, y, 0, 'c', ME, 16) for r, y in ((0.111, 0.04), (0.119, 0.13))], slab(0.105, 0.008, -0.04, 0.13, 0, WATER, None, 0.002, 16, g='water'), tube([[-0.155, 0.15, 0], [-0.13, 0.26, 0], [-0.04, 0.3, 0], [0.05, 0.26, 0], [0.075, 0.15, 0]], 0.009, 'b', 'woodx', n=3), box(0.12, 0.05, 0.08, 0.125, 0, 0.05, 'd', GL, r=0.02), box(0.1, 0.012, 0.08, 0.125, 0.05, 0.05, 'd', PL, r=0.005)])


def basins():
    T('spa-corner-sink', 'Little wall sink', 'bath', ALLK + 'kids', 'floor', [0.46, 1.04, 0.36], 'bathroom', [
        box(0.46, 0.06, 0.34, 0, 0.8, 0, 'b', GL, r=0.028), lathe([[0.03, 0], [0.09, 0.02], [0.17, 0.1], [0.2, 0.14]], 0, 0.68, 0.0, 'b', GL, seg=20, sc=[1, 1, 0.78]), slab(0.145, 0.006, 0, 0.857, 0.03, WATER, None, 0.002, 20, sc=[1, 1, 0.72], g='water'), hoop(0.15, 0.007, 0, 0.86, 0.03, 'b', GL, sc=[1, 0.72, 1]), box(0.46, 0.12, 0.02, 0, 0.84, -0.165, 'a', TI, r=0.004),
        tap(0, 0.86, -0.12, 0.72), tube([[0, 0.68, -0.02], [0, 0.5, -0.02], [0, 0.46, -0.06], [0, 0.46, -0.17]], 0.016, 'c', ME, n=3), tube([[-0.21, 0.8, 0.12], [-0.21, 0.72, 0.17], [0.21, 0.72, 0.17], [0.21, 0.8, 0.12]], 0.007, 'c', ME, n=3), hanging(0.06, 0.72, 0.2, 0.3, 'd', PL, 0.165), box(0.07, 0.025, 0.05, -0.17, 0.86, -0.1, 'd', GL, r=0.01)],
      'water', back=True)
    def bowl(x, y, z, r=0.19, k=0.72): return [lathe([[r * 1.06, 0.0], [r * 1.06, 0.006], [r * 0.97, 0.006], [r * 0.96, 0]], x, y, z, 'b', GL, seg=22, sc=[1, 1, k]), slab(r * 0.96, 0.004, x, y - 0.001, z, WATER, None, 0.001, 22, sc=[1, 1, k], g='water')]
    T('spa-grand-vanity', 'Grand double vanity', 'bath', 'quiet luxurious deco palazzo paris bleached loft coastal soft midcentury classic modern', 'floor', [2.1, 1.14, 0.58], 'bathroom', [
        box(2.0, 0.08, 0.46, 0, 0, -0.03, 'c', ME, r=0.004), box(2.06, 0.7, 0.53, 0, 0.08, -0.02, 'a', 'woodx', r=0.008), [flutes(x0, x1, 0.13, 0.6, 0.262, 12, 'a') for x0, x1 in ((-0.98, -0.42), (0.42, 0.98))], [box(0.74, 0.18, 0.024, 0, 0.12 + i * 0.205, 0.25, 'a', 'woodx', r=0.006) for i in range(3)], [rod(0.007, 0.24, 0, 0.225 + i * 0.205, 0.285, 'c', ME, n=6) for i in range(3)], [box(0.014, 0.2, 0.024, x, 0.36, 0.292, 'c', ME, r=0.003) for x in (-0.46, 0.46)],
        box(2.1, 0.05, 0.58, 0, 0.78, 0, 'b', MA, r=0.01), box(2.1, 0.14, 0.022, 0, 0.83, -0.278, 'b', MA, r=0.003), box(1.96, 0.01, 0.02, 0, 0.765, 0.25, '#ffe9c2', r=0, g='glow'), [[bowl(x, 0.826, 0.03, 0.22, 0.74), tap(x, 0.83, -0.2, 1.0)] for x in (-0.62, 0.62)],
        slab(0.12, 0.012, 0, 0.83, -0.08, 'c', ME, 0.004, 20, sc=[1.3, 1, 0.8]), potions(-0.09, 0.842, -0.09, 3, 0.075, 5), box(0.09, 0.03, 0.06, 0.1, 0.842, -0.05, 'd', GL, r=0.012), towels(-0.96 + 0.05, 0.83, 0.02, 0.17, 0.2, 2, h=0.04), lathe([[0, 0], [0.04, 0], [0.055, 0.05], [0.03, 0.1], [0.035, 0.12]], 0.95, 0.83, -0.12, 'd', GL, seg=12), bush(0.95, 1.02, -0.12, 0.08, 0.1, 0.08, 14, ('#7f9a76', '#94ad86', '#6c8866'), 0.1, 0.022, 5)],
      'water', back=True, surfaces=[top(0.3, 0.83, 0.2, 0, 0.16)])
    T('spa-console-sink', 'Double console on brass legs', 'bath', 'paris deco cherry palazzo classic thrifted luxurious loft midcentury', 'floor', [1.56, 1.1, 0.56], 'bathroom', [
        box(1.56, 0.06, 0.56, 0, 0.8, 0, 'b', MA, r=0.012), box(1.5, 0.09, 0.5, 0, 0.715, 0, 'b', MA, r=0.006), box(1.56, 0.16, 0.022, 0, 0.86, -0.268, 'b', MA, r=0.004), [[bowl(x, 0.856, 0.03, 0.2, 0.76), tap(x, 0.86, -0.19, 1.0), tube([[x, 0.72, 0], [x, 0.5, 0], [x, 0.45, -0.06], [x, 0.45, -0.27]], 0.017, 'c', ME, n=3)] for x in (-0.38, 0.38)],
        [[cyl(0.015, 0.71, sx * 0.72, 0, sz * 0.23, 'c', ME, n=8), orb(0.026, x=sx * 0.72, y=0.03, z=sz * 0.23, c='c', f=ME, n=8), orb(0.022, x=sx * 0.72, y=0.62, z=sz * 0.23, c='c', f=ME, n=8)] for sx in (-1, 1) for sz in (-1, 1)], [rod(0.01, 1.44, 0, 0.6, z, 'c', ME, n=6) for z in (0.23, -0.23)], [rod(0.01, 0.46, s * 0.72, 0.6, 0, 'c', ME, ax='z', n=6) for s in (-1, 1)],
        [rod(0.007, 1.42, 0, 0.16, -0.18 + i * 0.09, 'c', ME, n=5) for i in range(5)], towels(-0.42, 0.17, 0, 0.32, 0.26, 3), towels(0.42, 0.17, 0, 0.32, 0.26, 2, 'a'), box(0.24, 0.18, 0.22, 0, 0.17, 0, 'd', 'cane', r=0.02), hanging(-0.38, 0.6, 0.24, 0.32, 'd', PL, 0.23), hanging(0.38, 0.6, 0.24, 0.32, 'd', PL, 0.23), potions(-0.06, 0.86, -0.17, 3, 0.07, 8)],
      'water', back=True, surfaces=[top(0.24, 0.86, 0.24, 0, 0.12)])
    T('spa-high-toilet', 'Toilet with a pull chain', 'bath', 'loft thrifted classic cottage paris cherry deco farmhouse retro', 'floor', [0.5, 2.05, 0.68], 'bath-white', [
        lathe([[0, 0], [0.13, 0], [0.14, 0.02], [0.11, 0.12], [0.12, 0.2], [0.19, 0.36], [0.2, 0.4], [0, 0.4]], 0, 0, 0.08, 'b', GL, seg=20, sc=[0.95, 1, 1.18]), slab(0.21, 0.035, 0, 0.4, 0.09, 'a', 'woodz', 0.012, 24, sc=[0.95, 1, 1.18]), slab(0.2, 0.025, 0, 0.436, 0.08, 'a', 'woodz', 0.01, 24, sc=[0.95, 1, 1.18]), box(0.16, 0.36, 0.2, 0, 0, -0.2, 'b', GL, r=0.03),
        box(0.46, 0.3, 0.2, 0, 1.68, -0.23, 'a', 'woodx', r=0.012), box(0.5, 0.03, 0.23, 0, 1.98, -0.225, 'a', 'woodx', r=0.008), box(0.38, 0.2, 0.01, 0, 1.73, -0.126, 'a', 'woodx', r=0.003), [tube([[s * 0.16, 1.68, -0.3], [s * 0.16, 1.58, -0.3], [s * 0.16, 1.56, -0.33]], 0.01, 'c', ME, n=2) for s in (-1, 1)], tube([[0, 1.68, -0.25], [0, 0.5, -0.25], [0, 0.34, -0.22]], 0.02, 'c', ME, n=3), [ring(0.026, 0.006, 0, y, -0.25, 'c', ME, e=[90, 0, 0], n=10) for y in (0.8, 1.35)],
        tube([[0.19, 1.98, -0.15], [0.19, 1.15, -0.15]], 0.003, 'c', ME, n=1), cap(0.014, 0.08, 0.19, 1.07, -0.15, 'b', GL)], 'water', back=True)
    from dream_kit import arch
    bulbs = [i / 18 * math.tau for i in range(18)]
    T('spa-makeup-vanity', 'Make-up table with a lit mirror', 'table', ALLK, 'floor', [1.24, 1.62, 0.5], 'closet', [
        box(1.24, 0.045, 0.5, 0, 0.72, 0, 'b', MA, r=0.012), box(1.18, 0.16, 0.44, 0, 0.56, 0, 'a', 'woodx', r=0.008), [box(0.36, 0.12, 0.016, x, 0.58, 0.222, 'a', 'woodx', r=0.004) for x in (-0.385, 0, 0.385)], [orb(0.014, x=x, y=0.64, z=0.24, c='c', f=ME, n=8) for x in (-0.385, 0, 0.385)], [cyl(0.012, 0.56, sx * 0.55, 0, sz * 0.18, 'c', ME, n=8, top=0.018) for sx in (-1, 1) for sz in (-1, 1)],
        disc(0.4, 0.03, 0, 1.2, -0.18, 'c', ME, n=36), disc(0.37, 0.036, 0, 1.2, -0.178, '#ffe9c2', n=36, g='glow'), disc(0.33, 0.044, 0, 1.2, -0.176, PANE, GL, n=36), cyl(0.05, 0.03, 0, 0.765, -0.18, 'c', ME, n=14), cyl(0.014, 0.06, 0, 0.78, -0.18, 'c', ME, n=8), [box(0.02, 0.34 - i * 0.1, 0.002, -0.1 + i * 0.07, 1.06, -0.152, '#f7fafb', r=0, e=[0, 0, -28]) for i in range(2)],
        slab(0.12, 0.012, -0.42, 0.765, 0.02, 'c', ME, 0.004, 20, sc=[1.2, 1, 0.8]), potions(-0.5, 0.777, 0.0, 3, 0.075, 7, ('#e8c0b8', '#f0cf9a', '#cfa3b4', '#f7f2ea')), cup(0.44, 0.765, -0.06, 'd', GL, 0.034, 0.09), [cyl(0.0045, 0.13, 0.43 + i * 0.014, 0.79, -0.06 + (i % 2) * 0.014, '#6a4a3c', 'woody', n=5, e=[(i - 1) * 5, 0, (1 - i) * 7]) for i in range(3)], [orb(0.012, 0.018, 0.012, 0.445 - (1 - i) * 0.016, 0.93, -0.06 + (i - 1) * 0.012, '#f3d9d0', PL, n=6) for i in range(3)],
        lipstick(0.3, 0.765, 0.08), lipstick(0.335, 0.765, 0.05, '#d9707c'), disc(0.045, 0.012, 0.18, 0.776, 0.12, 'd', GL, e=[0, 0, 0], n=16), disc(0.038, 0.004, 0.18, 0.79, 0.12, '#eab9a4', None, e=[0, 0, 0], n=14)],
      'closet', back=True, light={'y': 1.2, 'col': '#ffe2b8', 'r': 1.8}, opens='jewelry', surfaces=[top(0.5, 0.765, 0.2, -0.05, 0.12)])
    T('spa-vanity-stool', 'Soft round stool', 'rest', ALLK, 'floor', [0.44, 0.48, 0.44], 'closet', [slab(0.2, 0.05, 0, 0.0, 0, 'c', ME, 0.012, 24), cyl(0.03, 0.26, 0, 0.05, 0, 'c', ME, n=10), slab(0.19, 0.02, 0, 0.29, 0, 'c', ME, 0.006, 24), lathe([[0, 0], [0.19, 0], [0.215, 0.03], [0.22, 0.09], [0.2, 0.15], [0.14, 0.17], [0, 0.175]], 0, 0.305, 0, 'd', 'boucle', seg=24)], 'seat', tuck=True, seats=[seat(0, 0.48, 0.02)])


def walls():
    T('spa-over-shelf', 'Shelves for above the toilet', 'bath', ALLK, 'wall', [0.62, 0.78, 0.2], 'bathroom', [
        [box(0.62, 0.022, 0.19, 0, y, 0.1, 'a', 'woodx', r=0.004) for y in (-0.39, 0.0)], [tube([[s * 0.27, 0.38, 0.012], [s * 0.27, -0.38, 0.012]], 0.008, 'c', ME, n=1) for s in (-1, 1)], [tube([[s * 0.27, y + 0.16, 0.015], [s * 0.27, y + 0.02, 0.185]], 0.005, 'c', ME, n=1) for s in (-1, 1) for y in (-0.38, 0.01)], rod(0.007, 0.56, 0, 0.36, 0.015, 'c', ME, n=6),
        towels(-0.14, -0.368, 0.1, 0.26, 0.17, 3), [roll(0.045, 0.1, 0.1 + i * 0.095, -0.322 + (0.0 if i < 2 else 0.078), 0.1, '#fbf8f1', PL, ax='z', seg=12) for i in range(2)], roll(0.045, 0.1, 0.148, -0.244, 0.1, '#fbf8f1', PL, ax='z', seg=12),
        lathe([[0, 0], [0.05, 0], [0.062, 0.07], [0.055, 0.08], [0, 0.07]], -0.2, 0.022, 0.1, 'd', GL, seg=14), bush(-0.2, 0.15, 0.1, 0.1, 0.07, 0.07, 16, ('#6f9468', '#86aa78', '#5f8359'), 0.1, 0.022, 4), potions(0.0, 0.022, 0.1, 3, 0.07, 2), box(0.1, 0.07, 0.1, 0.23, 0.022, 0.1, 'd', 'cane', r=0.012)])
    T('spa-towel-hooks', 'Towels on hooks', 'bath', ALLK + 'kids', 'wall', [0.72, 0.78, 0.15], 'bathroom', [
        box(0.72, 0.09, 0.022, 0, 0.28, 0.012, 'a', 'woodx', r=0.006), [[disc(0.022, 0.02, x, 0.325, 0.03, 'c', ME, n=12), tube([[x, 0.325, 0.03], [x, 0.3, 0.075], [x, 0.325, 0.095]], 0.007, 'c', ME, n=2)] for x in (-0.24, 0, 0.24)],
        [[lathe([[0.02, 0], [0.05, -0.05], [0.07, -0.24], [0.085, -L]], x, 0.325, 0.07, c, PL, seg=9, sc=[1.05, 1, 0.55]), lathe([[0.04, 0], [0.055, -0.02], [0.075, -L * 0.8]], x + 0.03, 0.31, 0.06, c, PL, seg=8, sc=[0.8, 1, 0.5])] for x, L, c in ((-0.24, 0.6, 'd'), (0.0, 0.68, 'b'))], ring(0.05, 0.008, 0.24, 0.27, 0.085, 'a', LE, n=14), box(0.2, 0.18, 0.09, 0.24, 0.03, 0.075, 'd', 'gingham', r=0.03), box(0.21, 0.02, 0.095, 0.24, 0.19, 0.075, 'c', ME, r=0.006)])
    T('spa-warm-rail', 'Warm towel ladder', 'bath', ALLK, 'wall', [0.52, 0.98, 0.13], 'bathroom', [
        [cyl(0.015, 0.94, s * 0.235, -0.47, 0.06, 'c', ME, n=8) for s in (-1, 1)], [rod(0.009, 0.47, 0, -0.42 + i * 0.105, 0.06, 'c', ME, n=6) for i in range(9)], [rod(0.011, 0.055, s * 0.235, y, 0.03, 'c', ME, ax='z', n=6) for s in (-1, 1) for y in (-0.38, 0.38)], hanging(-0.03, 0.42, 0.36, 0.42, 'd', PL, 0.06), hanging(0.05, -0.105, 0.3, 0.3, 'a', LI, 0.06)])
    T('spa-radiator', 'Old iron radiator', 'bath', 'loft thrifted classic cottage paris cherry deco farmhouse midcentury', 'floor', [0.78, 0.7, 0.22], 'bathroom', [
        [[box(0.055, 0.5, 0.15, -0.3 + i * 0.075, 0.09, 0, 'b', GL, r=0.024), box(0.03, 0.42, 0.155, -0.3 + i * 0.075, 0.13, 0, 'b', GL, r=0.012)] for i in range(9)], [cyl(0.02, 0.09, x, 0, 0, 'b', GL, n=8) for x in (-0.3, 0.3)], box(0.78, 0.035, 0.22, 0, 0.64, 0, 'a', 'woodx', r=0.008), [cyl(0.014, 0.06, x, 0.58, 0, 'c', ME, n=6) for x in (-0.25, 0.25)], tube([[0.35, 0.0, 0], [0.35, 0.16, 0], [0.33, 0.18, 0]], 0.012, 'c', ME, n=2), disc(0.026, 0.02, 0.36, 0.18, 0.03, 'c', ME, n=10)],
      back=True, surfaces=[top(0.7, 0.675, 0.18)])
    T('spa-mirror-cabinet', 'Mirror cabinet', 'bath', ALLK, 'wall', [0.52, 0.7, 0.14], 'bathroom', [
        box(0.52, 0.7, 0.11, 0, -0.35, 0.056, 'a', 'woody', r=0.008), group([box(0.5, 0.68, 0.018, 0, -0.34, 0.12, 'c', ME, r=0.004), box(0.46, 0.64, 0.006, 0, -0.32, 0.131, PANE, GL, r=0), [box(0.02, 0.26 - i * 0.08, 0.002, -0.09 + i * 0.05, -0.1, 0.136, '#f7fafb', r=0, e=[0, 0, -28]) for i in range(2)], orb(0.011, x=0.225, y=0, z=0.14, c='c', f=ME, n=7)], 'door'),
        box(0.47, 0.65, 0.004, 0, -0.325, 0.112, 'b', GL, r=0)], 'closet', hinge={'door': door(-0.25, 0.11, -70)})
    def pill(w, h, z, c, f, t, **k): return [box(w - h, h, t, 0, -h / 2, z, c, f, r=0, **k), [disc(h / 2, t, s * (w - h) / 2, 0, z, c, f, n=28, **k) for s in (-1, 1)]]
    T('spa-wide-mirror', 'Wide mirror with light', 'bath', ALLK, 'wall', [1.7, 0.86, 0.07], 'bathroom', [pill(1.7, 0.86, 0.015, '#ffe9c2', None, 0.02, g='glow'), pill(1.66, 0.82, 0.032, 'c', ME, 0.024), pill(1.61, 0.77, 0.046, PANE, GL, 0.012), [box(0.026, 0.5 - i * 0.14, 0.002, -0.42 + i * 0.09, -0.24 + i * 0.07, 0.054, '#f7fafb', r=0, e=[0, 0, -28]) for i in range(2)]], 'closet')


CLOTH = [('d', LI), ('#f7f2ea', LI), ('#2f2d30', VE), ('#8fa6bf', 'woody'), ('#c98a63', LI), ('#d9707c', LI), ('#6f8a78', VE), ('#e7c6a0', PL), ('#702a35', VE), ('#33455f', LI), ('#f2dfa2', LI), ('#b9a3c9', LI)]
CLOTH = [(c, LI if f == 'woody' else f) for c, f in CLOTH]


def rail(x0, x1, y, n, long, seed, flare=(0.75, 1.1), wide=0.23):
    """Clothes side by side along a rail, seen from the side, no two neighbors alike."""
    r = random.Random(seed); order = [CLOTH[(i * 5 + seed) % len(CLOTH)] for i in range(n)]
    return [rod(0.012, x1 - x0 + 0.08, (x0 + x1) / 2, y, 0, 'c', ME, n=8), [dress(x0 + (x1 - x0) * (i + 0.5) / n, y, 0, r.uniform(*long), c, f, wide, r.uniform(*flare), r.uniform(-9, 9)) for i, (c, f) in enumerate(order)]]


W, H, DE = 1.2, 2.3, 0.56


def case(w=W, h=H, shelves=(), base=0.08):
    """The carcass every closet piece shares, so they join edge to edge into one wall."""
    return [box(w, base, DE - 0.05, 0, 0, -0.02, 'c', ME, r=0), # The ends are open frames, so the clothes show from the side too.
            [[box(0.034, h - base - 0.05, 0.05, s * (w / 2 - 0.017), base, z, 'a', 'woody', r=0.003) for z in (DE / 2 - 0.025, -DE / 2 + 0.025)] for s in (-1, 1)], [rod(0.007, DE - 0.08, s * (w / 2 - 0.017), base + (h - base) * k, 0, 'c', ME, ax='z', n=6) for s in (-1, 1) for k in (0.3, 0.62)], box(w, 0.05, DE + 0.02, 0, h - 0.05, 0, 'a', 'woodx', r=0.006), box(w - 0.05, 0.025, DE - 0.02, 0, base, 0, 'a', 'woodx', r=0.003), box(w - 0.05, h - base - 0.05, 0.014, 0, base, -DE / 2 + 0.012, 'b', LI, r=0),
            [box(w - 0.05, 0.022, DE - 0.03, 0, y, 0, 'a', 'woodx', r=0.003) for y in shelves], box(w - 0.1, 0.01, 0.02, 0, h - 0.062, DE / 2 - 0.05, '#ffe9c2', r=0, g='glow')]


def lit(ys, w=W): return [box(w - 0.1, 0.007, 0.014, 0, y - 0.008, DE / 2 - 0.05, '#ffe9c2', r=0, g='glow') for y in ys]


def box_with_lid(x, y, z, w, h, d, c='d', c2='c'): return [box(w, h * 0.72, d, x, y, z, c, LI, r=0.006), box(w * 1.04, h * 0.3, d * 1.04, x, y + h * 0.7, z, c, LI, r=0.006), box(w * 1.045, h * 0.05, d * 1.045, x, y + h * 0.72, z, c2, ME if c2 == 'c' else LI, r=0)]


def drawers(x, y, w, h, n, z=DE / 2):
    q = h / n; return [box(w - 0.02, h - 0.01, DE - 0.07, x, y, -0.01, 'a', 'woodx', r=0) if z < 0.35 and abs(x) < 0.4 else [], [[box(w - 0.012, q - 0.012, 0.018, x, y + i * q + 0.006, z, 'a', 'woodx', r=0.004), rod(0.006, min(0.2, w * 0.4), x, y + i * q + q * 0.62, z + 0.024, 'c', ME, n=6)] for i in range(n)]]


def sweater(x, y, z, n, seed, w=0.26, d=0.32):
    r = random.Random(seed); return [box(w * r.uniform(0.94, 1), 0.045, d, x, y + i * 0.046, z, *CLOTH[(seed + i * 5) % len(CLOTH)], r=0.018) for i in range(n)]


def hat(x, y, z, c, band_='#2f2d30', r=0.17): return [slab(r, 0.012, x, y, z, c, LI, 0.004, 22), lathe([[r * 0.6, 0], [r * 0.56, 0.08], [r * 0.45, 0.1], [0, 0.092]], x, y + 0.01, z, c, LI, seg=18), lathe([[r * 0.61, 0], [r * 0.59, 0.03]], x, y + 0.012, z, band_, LI, seg=18)]


SHOES = ['#a3243a', '#f0dfb0', '#2f2226', '#e6bcb2', '#d2a85c', '#f7f2ea', '#33455f', '#c98a63']


def closets():
    st = ALLK
    T('closet-dresses', 'Closet with long dresses', 'table', st, 'floor', [W, H, DE + 0.02], 'closet', [case(shelves=(1.95,)), rail(-0.5, 0.5, 1.86, 9, (1.05, 1.5), 1), box_with_lid(-0.3, 1.972, 0, 0.36, 0.2, 0.34), box_with_lid(0.12, 1.972, 0, 0.28, 0.16, 0.3, 'b'), hat(0.42, 1.972, 0.02, '#e7cf9f', r=0.14), pump(-0.4, 0.105, 0.05, SHOES[0], GL, 10), pump(-0.3, 0.105, 0.05, SHOES[0], GL, 4), box_with_lid(0.3, 0.105, 0, 0.34, 0.17, 0.28)], 'closet', back=True, opens='dress')
    T('closet-tops', 'Closet with two rails', 'table', st, 'floor', [W, H, DE + 0.02], 'closet', [case(shelves=(1.09,)), rail(-0.5, 0.5, 2.13, 10, (0.66, 0.82), 4, (0.7, 0.85)), rail(-0.5, 0.5, 0.99, 10, (0.55, 0.74), 7, (0.6, 0.95))], 'closet', back=True, opens='top')
    def shoes(y, seed, n=5): return [[pump(-0.44 + i * 0.22 + s * 0.042, y, 0.04, SHOES[(i * 3 + seed) % 8], GL, -s * 5, 1.12) for s in (-1, 1)] for i in range(n)]
    ys = (0.37, 0.65, 0.93, 1.21, 1.49, 1.77)
    T('closet-shoe-wall', 'Wall of shoes', 'table', st, 'floor', [W, H, DE + 0.02], 'closet', [case(shelves=ys), lit(ys), shoes(0.105, 0), shoes(0.392, 3), shoes(0.672, 6), shoes(0.952, 1), shoes(1.232, 4), shoes(1.512, 7), [box_with_lid(-0.36 + i * 0.36, 1.792, 0, 0.3, 0.17, 0.3, c) for i, c in enumerate(('d', 'b', 'd'))], [box_with_lid(-0.36 + i * 0.36, 1.97, 0, 0.3, 0.16, 0.3, c) for i, c in enumerate(('b', 'd', 'b'))]], 'closet', back=True, opens='shoes')
    ys = (0.62, 1.06, 1.5, 1.92)
    T('closet-bag-shelves', 'Handbag shelves with light', 'table', st, 'floor', [W, H, DE + 0.02], 'closet', [case(shelves=ys), lit(ys), box(0.022, 1.3, DE - 0.03, 0, 0.62, 0, 'a', 'woody', r=0), drawers(-0.285, 0.105, 0.56, 0.51, 2, DE / 2 - 0.005), drawers(0.285, 0.105, 0.56, 0.51, 2, DE / 2 - 0.005),
        [bag(x, y, 0.02, w, h, 0.11, c, f, handle=k) for x, y, w, h, c, f, k in ((-0.29, 0.642, 0.34, 0.2, 'd', LE, 0.08), (0.29, 0.642, 0.26, 0.17, '#2f2d30', LE, 0.06), (-0.4, 1.082, 0.2, 0.15, '#e6bcb2', GL, 0.05), (-0.17, 1.082, 0.2, 0.17, '#c98a63', LE, 0.055), (0.29, 1.082, 0.36, 0.22, '#f0dfb0', LE, 0.09), (-0.29, 1.522, 0.3, 0.19, '#702a35', GL, 0.075), (0.18, 1.522, 0.2, 0.15, '#8fa6bf', LE, 0.05), (0.42, 1.522, 0.2, 0.17, '#f7f2ea', LE, 0.055))], hat(-0.3, 1.942, 0, '#f0e4cb'), hat(0.16, 1.942, 0, '#3a3336', '#c9a162', 0.15), box_with_lid(0.42, 1.942, 0, 0.22, 0.2, 0.26)], 'closet', back=True, opens='bag', surfaces=[top(1.1, H, 0.44)])
    ys = (1.1, 1.38, 1.66, 1.94)
    T('closet-sweaters', 'Closet with drawers and shelves', 'table', st, 'floor', [W, H, DE + 0.02], 'closet', [case(shelves=ys), box(W - 0.05, 0.03, DE, 0, 0.8, 0, 'b', MA, r=0.004), drawers(-0.285, 0.105, 0.56, 0.69, 3), drawers(0.285, 0.105, 0.56, 0.69, 3), [sweater(x, y, 0, n, s) for x, y, n, s in ((-0.38, 1.122, 4, 0), (0.0, 1.122, 5, 3), (0.38, 1.122, 3, 6), (-0.38, 1.402, 5, 8), (0.0, 1.402, 3, 2), (0.38, 1.402, 5, 10), (-0.38, 1.682, 3, 5), (0.38, 1.682, 4, 1))], box_with_lid(0, 1.682, 0, 0.32, 0.18, 0.3), box_with_lid(-0.25, 1.962, 0, 0.44, 0.2, 0.34, 'b'), hat(0.3, 1.962, 0, '#e7cf9f'), potions(-0.42, 0.83, 0.05, 3, 0.075, 9, ('#e8c0b8', '#f0cf9a', '#cfa3b4')), box(0.2, 0.09, 0.14, 0.36, 0.83, 0.05, 'd', VE, r=0.01)], 'closet', back=True, opens='coat', surfaces=[top(0.5, 0.83, 0.3, -0.02, 0.05)])
    T('closet-coats', 'Slim closet for coats', 'table', st, 'floor', [0.7, H, DE + 0.02], 'closet', [case(0.7, shelves=(1.9, 0.42)), rail(-0.26, 0.26, 1.8, 5, (0.95, 1.2), 2, (0.85, 1.0), 0.27), hat(-0.12, 1.922, 0, '#3a3336', '#c98a63'), box_with_lid(0.2, 1.922, 0, 0.2, 0.18, 0.26), drawers(0, 0.105, 0.63, 0.31, 1)], 'closet', back=True, opens='coat')
    T('closet-island', 'Jewelry island', 'table', st, 'floor', [1.7, 0.96, 0.84], 'closet', [
        box(1.6, 0.08, 0.74, 0, 0, 0, 'c', ME, r=0.004), box(1.66, 0.78, 0.8, 0, 0.08, 0, 'a', 'woodx', r=0.008), [[move(turn(drawers(x, 0, 0.52, 0.7, 4, 0.402), yaw), 0, 0.11, 0)] for yaw in (0, 180) for x in (-0.54, 0, 0.54)], [move(turn([box(0.68, 0.66, 0.012, 0, 0.13, 0.832, 'a', 'woody', r=0.004)], y), 0, 0, 0) for y in (90, -90)],
        box(1.7, 0.03, 0.84, 0, 0.86, 0, 'b', MA, r=0.006), box(1.5, 0.004, 0.62, 0, 0.89, 0, 'd', VE, r=0), [box(0.012, 0.03, 0.62, x, 0.889, 0, 'a', 'woody', r=0) for x in (-0.75, -0.25, 0.25, 0.75)], [box(1.51, 0.03, 0.012, 0, 0.889, z, 'a', 'woodx', r=0) for z in (-0.31, 0, 0.31)],
        # Jewelry under the glass top.
        [ring(0.05, 0.005, -0.62 + i * 0.13, 0.9, 0.16, 'c', ME, e=[90, 0, 0], n=14) for i in range(3)], [orb(0.012, x=-0.62 + i * 0.13, y=0.904, z=0.215, c=c, f=GL, n=7) for i, c in enumerate(('#7fb6c9', '#e58ca0', '#7fae8c'))], [orb(0.013, x=-0.2 + (i % 5) * 0.1, y=0.9, z=0.08 + (i // 5) * 0.09, c=('#f7f2ea', 'c', '#e58ca0', '#7fb6c9')[i % 4], f=GL, n=6) for i in range(15)], [ring(0.036, 0.004, 0.36 + i * 0.095, 0.899, 0.2, 'c', ME, e=[90, 0, 0], n=10) for i in range(4)], [box(0.07, 0.014, 0.05, 0.36 + i * 0.095, 0.892, 0.08, c, GL, r=0.005) for i, c in enumerate(('#2f2d30', '#c98a63', '#f7f2ea', '#702a35'))],
        [[box(0.13, 0.012, 0.045, -0.6 + i * 0.16, 0.893, -0.15, c, GL, r=0.005)] for i, c in enumerate(('#2f2d30', '#8a5a3c', '#e8c0b8'))], [box(0.09, 0.03, 0.09, 0.4 + i * 0.13, 0.893, -0.16, c, VE, r=0.03) for i, c in enumerate(('#33455f', '#702a35', '#f7f2ea'))],
        box(1.62, 0.012, 0.74, 0, 0.922, 0, '#e4f0f2', r=0, g='glass'), [box(1.7, 0.03, 0.05, 0, 0.92, z, 'c', ME, r=0.006) for z in (-0.395, 0.395)], [box(0.05, 0.03, 0.74, x, 0.92, 0, 'c', ME, r=0.006) for x in (-0.825, 0.825)]],
      'closet', opens='jewelry', surfaces=[top(1.5, 0.94, 0.66)])
    from dream_kit import arch
    def leaf_(w, h, x, z, yaw): return move(turn([arch(w, h, 0.05, 0, 0.04, 0, 'c', ME, rise=0.5), arch(w - 0.07, h - 0.07, 0.06, 0, 0.075, 0, PANE, GL, rise=0.5), box(0.03, h * 0.34, 0.002, -w * 0.12, h * 0.52, 0.033, '#f7fafb', r=0, e=[0, 0, -24]), box(0.02, h * 0.22, 0.002, -w * 0.02, h * 0.55, 0.033, '#f7fafb', r=0, e=[0, 0, -24])], yaw), x, 0, z)
    T('closet-three-mirror', 'Three-part mirror', 'table', st, 'floor', [1.72, 2.12, 0.5], 'closet', [leaf_(0.8, 2.08, 0, -0.2, 0), leaf_(0.52, 1.86, -0.6, -0.045, 32), leaf_(0.52, 1.86, 0.6, -0.045, -32), [cyl(0.02, 0.05, x, 0, z, 'c', ME, n=8) for x, z in ((-0.36, -0.2), (0.36, -0.2), (-0.8, 0.1), (0.8, 0.1))]], 'closet', back=True)
    from dream_kit import puff
    T('closet-pouf', 'Big round pouf', 'rest', st, 'floor', [1.0, 0.44, 1.0], 'closet', [slab(0.46, 0.05, 0, 0, 0, 'c', ME, 0.008, 36), lathe([[0, 0], [0.47, 0], [0.49, 0.03], [0.49, 0.28], [0.5, 0.31], [0.47, 0.36], [0.3, 0.385], [0, 0.39]], 0, 0.05, 0, 'd', VE, seg=40), hoop(0.492, 0.008, 0, 0.33, 0, 'd', VE, n=36), [tube([[math.sin(a) * 0.03, 0.442, math.cos(a) * 0.03], [math.sin(a) * 0.3, 0.436, math.cos(a) * 0.3], [math.sin(a) * 0.475, 0.405, math.cos(a) * 0.475], [math.sin(a) * 0.494, 0.34, math.cos(a) * 0.494]], 0.005, 'd', VE, n=2) for a in [i / 12 * math.tau for i in range(12)]], orb(0.03, 0.014, 0.03, 0, 0.445, 0, 'c', ME, n=10)], 'seat', seats=[seat(0, 0.44, 0.16), seat(-0.2, 0.44, 0.1, ry=-60), seat(0.2, 0.44, 0.1, ry=60)])
    T('closet-shoe-bench', 'Bench for trying on shoes', 'rest', st, 'floor', [1.24, 0.5, 0.44], 'closet', [box(1.2, 0.03, 0.4, 0, 0.13, 0, 'a', 'woodx', r=0.004), [box(0.03, 0.36, 0.42, s * 0.6, 0, 0, 'a', 'woody', r=0.005) for s in (-1, 1)], box(1.24, 0.03, 0.44, 0, 0.35, 0, 'a', 'woodx', r=0.006), box(1.22, 0.12, 0.43, 0, 0.375, 0, 'd', VE, r=0.045), [orb(0.012, 0.006, 0.012, -0.4 + i * 0.2, 0.494, z, 'c', ME, n=6) for i in range(5) for z in (-0.1, 0.1)], [[pump(-0.42 + i * 0.28 + s * 0.045, 0.16, 0.06, SHOES[(i * 3 + 1) % 8], GL, -s * 6) for s in (-1, 1)] for i in range(4)]], 'seat', seats=[seat(-0.3, 0.5, 0.06), seat(0.3, 0.5, 0.06)])
    T('closet-hat-pegs', 'Hats on pegs', 'wall', st, 'wall', [1.24, 0.72, 0.2], 'closet', [box(1.24, 0.07, 0.022, 0, 0.27, 0.012, 'a', 'woodx', r=0.006), [cyl(0.011, 0.09, x, 0.26, 0.06, 'c', ME, n=8, e=[90, 0, 0]) for x in (-0.5, -0.17, 0.17, 0.5)],
        [move(turn_x(hat(0, 0, 0, c, b, r)), x, y, 0.045) for x, y, c, b, r in ((-0.46, 0.12, '#e7cf9f', '#702a35', 0.18), (-0.06, 0.05, '#3a3336', '#c9a162', 0.16), (0.3, 0.14, '#c98a63', '#f7f2ea', 0.16))], [tube([[0.5, 0.29, 0.09], [0.45, 0.0, 0.07], [0.5, -0.05, 0.07], [0.55, 0.0, 0.07], [0.5, 0.29, 0.09]], 0.006, 'd', LE, n=3)], box(0.2, 0.15, 0.07, 0.5, -0.2, 0.06, 'd', LE, r=0.02), box(0.03, 0.025, 0.01, 0.5, -0.14, 0.098, 'c', ME, r=0.004)], 'closet', opens='hat')
    T('closet-scarves', 'Scarves and belts', 'wall', st, 'wall', [0.8, 0.86, 0.14], 'closet', [rod(0.012, 0.8, 0, 0.36, 0.08, 'c', ME, n=8), [rod(0.009, 0.08, s * 0.36, 0.36, 0.04, 'c', ME, ax='z', n=6) for s in (-1, 1)], [disc(0.026, 0.012, s * 0.36, 0.36, 0.006, 'c', ME, n=12) for s in (-1, 1)],
        [[box(w, L, 0.012, x, 0.37 - L, 0.098, c, f, r=0.004), box(w, L * 0.78, 0.012, x + 0.006, 0.37 - L * 0.78, 0.062, c, f, r=0.004), box(w, 0.012, 0.05, x, 0.366, 0.08, c, f, r=0.004)] for x, w, L, c, f in ((-0.28, 0.13, 0.74, 'd', 'dot'), (-0.12, 0.12, 0.62, '#f2dfa2', 'stripe'), (0.03, 0.12, 0.78, '#33455f', 'floral'), (0.17, 0.1, 0.56, '#702a35', 'gingham'))], [[box(0.026, L, 0.008, x, 0.37 - L, 0.09, c, LE, r=0), ring(0.02, 0.004, x, 0.36 - L, 0.09, 'c', ME, n=8)] for x, L, c in ((0.275, 0.7, '#6a4030'), (0.335, 0.62, '#2f2d30'))]], 'closet', opens='jewelry')
    T('closet-jewel-tree', 'Necklace stand', 'small', st, 'small', [0.3, 0.42, 0.18], 'closet', [slab(0.09, 0.02, 0, 0, 0, 'a', MA, 0.006, 20), cyl(0.008, 0.38, 0, 0.02, 0, 'c', ME, n=8), rod(0.007, 0.28, 0, 0.36, 0, 'c', ME, n=6), rod(0.006, 0.2, 0, 0.24, 0, 'c', ME, n=6), orb(0.014, x=0, y=0.405, z=0, c='c', f=ME, n=8), [[ring(0.045, 0.0035, x, 0.36 - 0.042, 0.004, c, GL, sc=[0.6, 1.3, 1], n=14), orb(0.012, x=x, y=0.26, z=0.004, c=e, f=GL, n=7)] for x, c, e in ((-0.12, '#f7f2ea', 'c'), (-0.05, 'c', '#7fb6c9'), (0.05, 'c', '#e58ca0'), (0.12, '#f7f2ea', '#7fae8c'))], [orb(0.009, x=x, y=0.205, z=0, c=c, f=GL, n=6) for x, c in ((-0.09, '#e58ca0'), (-0.06, '#e58ca0'), (0.06, '#7fb6c9'), (0.09, '#7fb6c9'))], ring(0.03, 0.005, 0.05, 0.024, 0.04, 'c', ME, e=[90, 0, 0], n=12)], 'closet', opens='jewelry')
    T('closet-bag-stand', 'Handbag on a stand', 'small', st, 'small', [0.28, 0.42, 0.18], 'closet', [box(0.24, 0.025, 0.16, 0, 0, 0, 'b', MA, r=0.005), cyl(0.008, 0.06, 0, 0.025, 0, 'c', ME, n=8), bag(0, 0.08, 0, 0.26, 0.18, 0.11, 'd', LE, handle=0.07)], 'closet', opens='bag')
    drops = [(r, y, n) for r, y, n in ((0.36, 0.2, 18), (0.27, 0.32, 14), (0.18, 0.44, 10))]
    T('closet-chandelier', 'Glass drop chandelier', 'light', 'luxurious deco paris palazzo classic quiet cherry soft', 'hang', [0.8, 0.95, 0.8], 'closet', [move([cyl(0.006, 0.36, 0, 0.58, 0, 'c', ME, n=6), slab(0.06, 0.02, 0, 0.93, 0, 'c', ME, 0.006, 14), [[hoop(r, 0.009, 0, y, 0, 'c', ME, n=28), [move([box(0.03, 0.11, 0.012, math.sin(a) * r, y - 0.11, math.cos(a) * r, '#fff3dc', r=0, e=[0, math.degrees(a), 0], g='glow')], 0, 0, 0) for a in [i / n * math.tau for i in range(n)]]] for r, y, n in drops], [tube([[math.sin(a) * 0.36, 0.2, math.cos(a) * 0.36], [math.sin(a) * 0.18, 0.44, math.cos(a) * 0.18], [0, 0.6, 0]], 0.004, 'c', ME, n=2) for a in [i / 4 * math.tau for i in range(4)]], orb(0.05, 0.06, 0.05, 0, 0.14, 0, 'c', ME, n=10)], 0, -0.95, 0)], 'lamp', light={'y': -0.75, 'col': '#ffe2b8', 'r': 3.2})


def turn_x(l):
    """Tip a hat so its top faces the front."""
    out = []
    for q in nowkit._open(l): x, y, z = q.get('p', [0, 0, 0]); m = q['d'][1] / 2 if q['s'] in ('box', 'cyl') else 0; q['p'] = [x, -z - m, y + m]; e = q.get('e', [0, 0, 0]); q['e'] = [e[0] + 90, e[1], e[2]]; out.append(q)
    return out


if __name__ == '__main__':
    for f in (showers, tubs, basins, walls, closets): f()
    out = []
    for d in ITEMS:
        d['styles'] = sorted(set(d['styles'])); lighter(d, 0.8); out.append(d)
    dump = lambda v: json.dumps(v, ensure_ascii=False, separators=(',', ':'))
    (DATA / 'items-baths.json').write_text('[\n' + ',\n'.join(dump(d) for d in out) + '\n]\n')
    (DATA / 'colors-baths.json').write_text('{\n' + ',\n'.join(f' {dump(k)}:{dump(v)}' for k, v in COLORS.items()) + '\n}\n')
    print(len(out), 'things', (DATA / 'items-baths.json').stat().st_size // 1024, 'KB')
