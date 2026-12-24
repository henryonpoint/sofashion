"""Seventies chrome: tube chairs, smoked glass, burl, brown, orange and olive, leopard and shag."""
from nowkit import *

COLORS = {
    'disco-seat': [['#7d4a2b', '#dfe3e6', '#cf6a2b', '#e3cda2'], ['#c8662c', '#dfe3e6', '#f0dfbd', '#5a3322'], ['#7c7a3c', '#dfe3e6', '#e3cda2', '#c8662c'], ['#4a2d20', '#dfe3e6', '#d79a3c', '#cf6a2b'], ['#e6d3ac', '#dfe3e6', '#7d4a2b', '#cf6a2b'], ['#a8432a', '#dfe3e6', '#e3cda2', '#7c7a3c'], ['#5b3446', '#dfe3e6', '#d79a3c', '#e3cda2']],
    'disco-case': [['#b06f38', '#dfe3e6', '#dfe3e6', '#4b3328'], ['#8a5230', '#dfe3e6', '#dfe3e6', '#5b3a28'], ['#c98d4e', '#cda75f', '#cda75f', '#6b4a35'], ['#6a3a26', '#dfe3e6', '#dfe3e6', '#3c2a24'], ['#c5602b', '#dfe3e6', '#dfe3e6', '#4b3328'], ['#7c7a3c', '#dfe3e6', '#dfe3e6', '#4b3328']],
    'disco-lamp': [['#ffd9a0', '#dfe3e6', '#cf6a2b', '#7d4a2b'], ['#ffb066', '#dfe3e6', '#cf6a2b', '#a8432a'], ['#fff0d2', '#dfe3e6', '#efe0c4', '#7c7a3c'], ['#ffd9a0', '#cda75f', '#7d4a2b', '#cf6a2b'], ['#ffe0a0', '#dfe3e6', '#7c7a3c', '#d79a3c']],
    'disco-rug': [['#6b3f27', '#cf6a2b', '#e6a24a', '#f0dfbd'], ['#f0dfbd', '#cf6a2b', '#7d4a2b', '#7c7a3c'], ['#7c7a3c', '#d79a3c', '#f0dfbd', '#4a2d20'], ['#a8432a', '#e08a3e', '#f0dfbd', '#4a2d20'], ['#c98d4e', '#f0dfbd', '#7d4a2b', '#cf6a2b']],
    'disco-art': [['#cf6a2b', '#dfe3e6', '#7d4a2b', '#e6a24a'], ['#7c7a3c', '#dfe3e6', '#cf6a2b', '#e6c68a'], ['#a8432a', '#b06f38', '#e08a3e', '#f0c77a'], ['#5b3446', '#dfe3e6', '#c8662c', '#e6a24a']],
    'disco-bed': [['#7d4a2b', '#b06f38', '#cf6a2b', '#e3cda2'], ['#e3cda2', '#8a5230', '#7c7a3c', '#d79a3c'], ['#a8432a', '#b06f38', '#e6d3ac', '#7d4a2b'], ['#4a2d20', '#c98d4e', '#e6d3ac', '#cf6a2b'], ['#7c7a3c', '#8a5230', '#efe0c4', '#e3cda2']],
    'disco-small': [['#b06f38', '#dfe3e6', '#cf6a2b', '#e6a24a'], ['#6a3a26', '#dfe3e6', '#7c7a3c', '#d79a3c'], ['#c98d4e', '#cda75f', '#a8432a', '#c98d4e'], ['#4b3328', '#dfe3e6', '#e6c68a', '#8a6a4a']],
    'disco-pot': [['#dfe3e6', '#4f6b3c', '#7f9450', '#5b3a28'], ['#cf6a2b', '#4f6b3c', '#7f9450', '#5b3a28'], ['#7d4a2b', '#5a7440', '#8b9c57', '#5b3a28'], ['#e6a24a', '#4f6b3c', '#7f9450', '#5b3a28']],
}
VE, LI, GL, ME, SM, BU, CO = 'velvet', 'linen', 'gloss', 'metal', 'smoke', 'marble', 'fluted'


def slouch(w, back=True, side=0):
    """One sofa module of soft rolls, 0.86 deep. side -1 or 1 adds a wall of rolls there, for a corner."""
    p = [box(w - 0.02, 0.25, 0.8, 0, 0, 0.02, 'a', CO, r=0.02), box(w - 0.03, 0.15, 0.62, 0, 0.25, 0.08, 'a', CO, r=0.02), roll(0.1, w, 0, 0.31, 0.32, 'a', CO), roll(0.1, w, 0, 0.13, 0.36, 'a', CO)]
    if back: p += [roll(0.125, w, 0, 0.46, -0.24, 'a', CO), roll(0.115, w, 0, 0.6, -0.31, 'a', CO)]
    if side: p += [roll(0.12, 0.84, side * (w / 2 - 0.12), 0.46, 0.0, 'a', CO, ax='z'), roll(0.11, 0.84, side * (w / 2 - 0.1), 0.6, -0.01, 'a', CO, ax='z')]
    return p


def tubes(pts, a=0.014, c='b', **k): return tube(pts, a, c, ME, n=k.pop('n', 4), **k)


def build():
    T = thing
    T('sc-slouch-sofa', 'Slouchy corner sofa', 'rest', 'seventies boho', 'floor', [2.7, 0.72, 1.72], 'disco-seat', [
        move(slouch(0.9), 0.0, 0, -0.42), move(slouch(0.9), 0.9, 0, -0.42), move(slouch(0.9, True, -1), -0.9, 0, -0.42) , move([box(0.88, 0.25, 0.8, 0, 0, 0, 'a', CO, r=0.02), box(0.87, 0.15, 0.76, 0, 0.25, -0.02, 'a', CO, r=0.02), roll(0.1, 0.9, 0, 0.31, 0.32, 'a', CO), roll(0.1, 0.9, 0, 0.13, 0.33, 'a', CO)], -0.9, 0, 0.43),
        pillow(0.4, 0.34, 0.35, 0.39, -0.46, 'c', LI, -24, 5, t=0.1), pillow(0.38, 0.32, 1.02, 0.39, -0.46, 'd', 'leopard', -24, -6, t=0.1)],
      'seat', back=True, seats=[seat(0.0, 0.42, -0.28), seat(0.9, 0.42, -0.28), seat(-0.9, 0.42, 0.42)])
    T('sc-module', 'Slouchy sofa seat', 'rest', 'seventies boho', 'floor', [0.9, 0.72, 0.88], 'disco-seat', [slouch(0.9)], 'seat', back=True, seats=[seat(0, 0.42, 0.12)])
    T('sc-corner', 'Slouchy sofa corner', 'rest', 'seventies boho', 'floor', [0.9, 0.72, 0.88], 'disco-seat', [slouch(0.9, True, -1)], 'seat', back=True, seats=[seat(0.08, 0.42, 0.12)])
    T('sc-tube-chair', 'Chrome tube chair', 'rest', 'seventies midcentury modern', 'floor', [0.5, 0.82, 0.56], 'disco-seat', [
        [tubes([[s * 0.21, 0.82, -0.23], [s * 0.21, 0.5, -0.17], [s * 0.21, 0.455, -0.1], [s * 0.21, 0.45, 0.16], [s * 0.21, 0.41, 0.24], [s * 0.21, 0.06, 0.24], [s * 0.21, 0.014, 0.18], [s * 0.21, 0.014, -0.24]], 0.013) for s in (-1, 1)], [rod(0.013, 0.42, 0, y, z, 'b', ME, n=8) for y, z in ((0.014, -0.24), (0.82, -0.23))],
        box(0.41, 0.045, 0.42, 0, 0.452, 0.03, 'a', 'leather', r=0.018), box(0.41, 0.26, 0.035, 0, 0.55, -0.195, 'a', 'leather', r=0.015, e=[-9, 0, 0])],
      'seat', tuck=True, seats=[seat(0, 0.49, 0.07)])
    T('sc-sling-lounge', 'Chrome lounge chair', 'rest', 'seventies midcentury modern', 'floor', [0.8, 0.78, 0.84], 'disco-seat', [
        [tubes([[s * 0.36, 0.05, -0.3], [s * 0.36, 0.034, -0.2], [s * 0.36, 0.034, 0.28], [s * 0.36, 0.06, 0.36], [s * 0.36, 0.48, 0.36], [s * 0.36, 0.54, 0.28], [s * 0.36, 0.54, -0.2], [s * 0.36, 0.48, -0.3]], 0.017, closed=True, n=3) for s in (-1, 1)], [rod(0.014, 0.72, 0, y, z, 'b', ME, n=8) for y, z in ((0.22, 0.28), (0.18, -0.2))],
        box(0.62, 0.15, 0.62, 0, 0.27, 0.06, 'a', 'leather', r=0.05, e=[6, 0, 0]), box(0.62, 0.52, 0.15, 0, 0.3, -0.27, 'a', 'leather', r=0.05, e=[-16, 0, 0]), roll(0.06, 0.5, 0, 0.74, -0.22, 'c', 'leopard')],
      'seat', seats=[seat(0, 0.43, 0.1)])
    T('sc-leopard-pouf', 'Leopard stool', 'rest', 'seventies deco palazzo', 'floor', [0.5, 0.45, 0.5], 'disco-seat', [
        slab(0.235, 0.08, 0, 0.3, 0, 'd', 'leopard', 0.03, 24), slab(0.245, 0.09, 0, 0.36, 0, 'd', 'leopard', 0.04, 24), band(0.242, 0.012, 0, 0.375, 0, 'c', LI), slab(0.2, 0.025, 0, 0.285, 0, 'b', ME, 0.008, 24), [cyl(0.013, 0.29, math.sin(a) * 0.17, 0, math.cos(a) * 0.17, 'b', ME, n=8) for a in (0.785, 2.356, 3.927, 5.498)], hoop(0.17, 0.01, 0, 0.09, 0, 'b', ME, n=20)],
      'seat', tuck=True, seats=[seat(0, 0.45, 0.04)])
    T('sc-burl-table', 'Burl coffee table', 'table', 'seventies midcentury deco quiet', 'floor', [1.3, 0.36, 0.75], 'disco-case', [
        box(1.18, 0.05, 0.63, 0, 0, 0, 'b', ME, r=0.004), box(1.3, 0.26, 0.75, 0, 0.05, 0, 'a', BU, r=0.045), box(1.304, 0.012, 0.754, 0, 0.17, 0, 'c', ME, r=0),
        slab(0.12, 0.018, 0.32, 0.31, -0.1, 'd', GL, 0.006, 20), orb(0.03, x=0.28, y=0.345, z=-0.08, c='#cf6a2b', f=GL, n=8), orb(0.03, x=0.345, y=0.345, z=-0.12, c='#e6a24a', f=GL, n=8)],
      'wobble', surfaces=[top(0.76, 0.31, 0.6, -0.22)])
    T('sc-smoke-table', 'Smoked glass table', 'table', 'seventies midcentury modern', 'floor', [1.25, 0.74, 1.25], 'disco-case', [
        slab(0.62, 0.016, 0, 0.724, 0, 'd', SM, 0.006, 44), band(0.616, 0.007, 0, 0.732, 0, 'c', ME, 44),
        [move(turn([tubes([[0, 0.72, 0.3], [0, 0.7, 0.33], [0, 0.4, 0.12], [0, 0.32, 0.12], [0, 0.04, 0.33], [0, 0.016, 0.3], [0, 0.016, 0.02]], 0.018, n=4)], 360 / 6 * i)) for i in range(6)], hoop(0.12, 0.016, 0, 0.36, 0, 'b', ME, n=18), hoop(0.3, 0.014, 0, 0.71, 0, 'b', ME, n=24)],
      'wobble', under=True, surfaces=[top(0.94, 0.74, 0.94)])
    T('sc-globe-lamp', 'Big globe lamp', 'light', 'seventies midcentury', 'small', [0.4, 0.5, 0.4], 'disco-lamp', [
        lathe([[0, 0], [0.12, 0], [0.13, 0.015], [0.1, 0.05], [0.07, 0.1], [0.072, 0.13]], c='b', f=ME, seg=22), orb(0.19, 0.185, 0.19, 0, 0.31, 0, 'a', GL, n=20, g='glow'), band(0.158, 0.006, 0, 0.208, 0, 'b', ME)],
      'lamp', light={'y': 0.32, 'r': 3.0})
    T('sc-arc-lamp', 'Chrome arc lamp', 'light', 'seventies midcentury modern', 'floor', [1.25, 1.95, 0.42], 'disco-lamp', [
        box(0.3, 0.12, 0.3, -0.45, 0, 0, 'd', 'marble', r=0.012), tubes([[-0.45, 0.1, 0], [-0.47, 0.9, 0], [-0.38, 1.55, 0], [-0.1, 1.9, 0], [0.22, 1.85, 0], [0.4, 1.62, 0]], 0.014, n=6), part('dome', [0.21, 0.19, 0.21, 90], 0.4, 1.44, 0, 'b', ME, n=26), slab(0.205, 0.006, 0.4, 1.436, 0, 'a', GL, 0.002, 26, g='glow'), orb(0.055, x=0.4, y=1.42, z=0, c='a', f=GL, n=12, g='glow'), cyl(0.02, 0.05, 0.4, 1.61, 0, 'b', ME, n=8)],
      'lamp', light={'y': 1.4, 'r': 3.8})
    T('sc-saucer-pendant', 'Stacked pendant', 'light', 'seventies midcentury', 'hang', [0.6, 0.98, 0.6], 'disco-lamp', [
        cyl(0.045, 0.02, 0, -0.02, 0, 'b', ME, n=12), tube([[0, 0, 0], [0, -0.52, 0]], 0.005, 'b', ME, n=2), lathe([[0.03, -0.5], [0.12, -0.53], [0.17, -0.575], [0.165, -0.575], [0.1, -0.545]], c='c', f=GL, seg=28), lathe([[0.1, -0.56], [0.2, -0.6], [0.24, -0.655], [0.235, -0.655], [0.17, -0.615]], c='d', f=GL, seg=28), lathe([[0.17, -0.64], [0.27, -0.69], [0.3, -0.76], [0.295, -0.76], [0.23, -0.7]], c='c', f=GL, seg=32), orb(0.15, 0.1, 0.15, 0, -0.76, 0, 'a', GL, n=18, g='glow'), slab(0.23, 0.01, 0, -0.71, 0, 'a', GL, 0.004, 24, g='glow'), slab(0.17, 0.01, 0, -0.62, 0, 'a', GL, 0.004, 20, g='glow'), lathe([[0.05, -0.86], [0.12, -0.88], [0.15, -0.93], [0.145, -0.93], [0.1, -0.89]], c='d', f=GL, seg=24)],
      'lamp', light={'y': -0.78, 'r': 4.2})
    vin = ['#cf6a2b', '#e6c68a', '#7c7a3c', '#a8432a', '#efe0c4', '#4a2d20', '#d79a3c', '#8fa5a0']
    T('sc-record-console', 'Record console', 'fun', 'seventies midcentury', 'floor', [1.6, 0.98, 0.46], 'disco-case', [
        [box(0.03, 0.2, 0.4, s * 0.62, 0, 0, 'b', ME, r=0.004) for s in (-1, 1)], box(1.6, 0.03, 0.44, 0, 0.18, 0, 'a', BU, r=0.006), box(1.6, 0.03, 0.44, 0, 0.7, 0, 'a', BU, r=0.006), [box(0.03, 0.5, 0.44, x, 0.205, 0, 'a', BU, r=0.004) for x in (-0.785, -0.3, 0.3, 0.785)], box(1.56, 0.5, 0.015, 0, 0.2, -0.205, 'a', BU, r=0),
        [box(0.44, 0.47, 0.02, s * 0.543, 0.215, 0.19, 'd', LI, r=0.004) for s in (-1, 1)], [disc(q, 0.012, s * 0.543, y, 0.205, '#2c211d', LI, n=18) for s in (-1, 1) for q, y in ((0.14, 0.38), (0.07, 0.59))], [disc(q * 0.4, 0.012, s * 0.543, y, 0.212, 'c', ME, n=12) for s in (-1, 1) for q, y in ((0.14, 0.38), (0.07, 0.59))],
        [box(0.011, 0.31, 0.31, -0.27 + i * 0.0145, 0.212, 0.03, vin[i * 5 % 8], None, r=0, e=[0, 0, 0]) for i in range(37)],
        box(0.46, 0.09, 0.35, -0.42, 0.73, 0, 'a', BU, r=0.008), box(0.46, 0.006, 0.352, -0.42, 0.818, 0, 'c', ME, r=0), cyl(0.145, 0.014, -0.47, 0.824, 0, '#231c1b', GL, n=24, g='spin'), cyl(0.05, 0.004, -0.47, 0.838, 0, '#cf6a2b', None, n=14, g='spin'), box(0.02, 0.003, 0.04, -0.47, 0.841, 0.02, '#efe0c4', r=0, g='spin'), tubes([[-0.25, 0.85, -0.12], [-0.25, 0.855, 0.03], [-0.33, 0.842, 0.09]], 0.006, 'c', n=3), cyl(0.02, 0.035, -0.25, 0.824, -0.12, 'c', ME, n=10),
        box(0.31, 0.31, 0.012, 0.05, 0.73, -0.12, '#e6a24a', LI, r=0, e=[-12, 0, 0]), disc(0.1, 0.004, 0.05, 0.89, -0.108, '#a8432a', None, e=[78, 0, 0], n=18), disc(0.055, 0.005, 0.05, 0.89, -0.106, '#f0dfbd', None, e=[78, 0, 0], n=14)],
      'music', back=True, tune=1, surfaces=[top(0.5, 0.73, 0.34, 0.5)])
    for id, name, k in (('sc-sunburst-rug', 'Sunset rug', 1), ('sc-sunburst-rug-large', 'Big sunset rug', 1.3)):
        T(id, name, 'rug', 'seventies boho', 'rug', [2.6 * k, 0.04, 1.8 * k], 'disco-rug', [
            box(2.6 * k, 0.02, 1.8 * k, 0, 0, 0, 'd', 'plush', r=0.008), [arch_band(q0 * k, q1 * k, h, c, x=-0.42 * k, z=0.88 * k, w=1.29 * k, d=0.88 * k) for q0, q1, h, c in ((1.42, 1.64, 0.028, 'a'), (1.14, 1.38, 0.028, 'b'), (0.86, 1.1, 0.028, 'c'), (0.56, 0.82, 0.028, 'a'), (0.0, 0.5, 0.028, 'b'))]])
    T('sc-shag-rug', 'Shag rug', 'rug', 'seventies boho', 'rug', [1.9, 0.1, 1.9], 'disco-rug', [
        slab(0.9, 0.04, 0, 0, 0, 'b', 'plush', 0.015, 40), slab(0.62, 0.052, 0, 0, 0, 'c', 'plush', 0.012, 32), slab(0.32, 0.062, 0, 0, 0, 'b', 'plush', 0.012, 24),
        [[cone(0.05, 0.05, math.sin(i * 2.4) * q * math.sqrt((i + 1) / n), 0.03, math.cos(i * 2.4) * q * math.sqrt((i + 1) / n), 'cb'[0 if 0.32 < q * math.sqrt((i + 1) / n) < 0.62 else 1], 'plush', n=3, e=[20 * math.cos(i * 7), i * 40, 25 * math.sin(i * 3)]) for i in range(n)] for n, q in ((170, 0.88),)], [cone(0.05, 0.1, math.sin(a) * 0.89, -0.02, math.cos(a) * 0.89, 'b', 'plush', n=3, e=[78, math.degrees(a), 0]) for a in [i / 44 * math.tau for i in range(44)]]])
    T('sc-burl-bed', 'Burl platform bed', 'rest', 'seventies deco midcentury', 'floor', [2.3, 0.94, 2.16], 'disco-bed', [
        box(1.5, 0.1, 1.9, 0, 0, 0.04, CHROME, ME, r=0), box(1.76, 0.16, 2.06, 0, 0.1, 0.05, 'b', BU, r=0.03), box(2.3, 0.62, 0.07, 0, 0.1, -1.03, 'b', BU, r=0.02), [box(0.27, 0.05, 0.4, s * 1.01, 0.4, -0.8, 'b', BU, r=0.012) for s in (-1, 1)], [box(0.42, 0.5, 0.11, x, 0.42, -0.95, 'a', VE, r=0.045) for x in (-0.65, -0.217, 0.217, 0.65)],
        box(1.56, 0.17, 1.88, 0, 0.24, 0.06, '#f4e8d2', LI, r=0.05), box(1.66, 0.16, 1.32, 0, 0.29, 0.4, 'c', LI, r=0.05), box(1.67, 0.05, 0.5, 0, 0.42, 0.72, 'd', 'leopard', r=0.018), box(0.045, 0.2, 0.5, 0.82, 0.24, 0.72, 'd', 'leopard', r=0.015, mir='x'), box(1.68, 0.12, 0.24, 0, 0.35, -0.28, '#f4e8d2', LI, r=0.045), [pillow(0.64, 0.38, s * 0.37, 0.4, -0.73, '#f4e8d2', LI, -24, t=0.1) for s in (-1, 1)], pillow(0.46, 0.32, 0, 0.42, -0.55, 'a', VE, -26, 0, t=0.1)],
      'seat', back=True, seats=[seat(0, 0.47, 0.15, 'lie')], surfaces=[top(0.24, 0.45, 0.34, -1.01, -0.8), top(0.24, 0.45, 0.34, 1.01, -0.8)])
    T('sc-cube-nightstand', 'Chrome cube table', 'table', 'seventies modern', 'floor', [0.46, 0.46, 0.46], 'disco-case', [
        [box(0.025, 0.46, 0.025, sx * 0.217, 0, sz * 0.217, 'b', ME, r=0.004) for sx in (-1, 1) for sz in (-1, 1)], [[box(0.41, 0.025, 0.025, 0, y, sz * 0.217, 'b', ME, r=0.004), box(0.025, 0.025, 0.41, sz * 0.217, y, 0, 'b', ME, r=0.004)] for y in (0, 0.435) for sz in (-1, 1)], box(0.41, 0.012, 0.41, 0, 0.44, 0, 'd', SM, r=0), box(0.41, 0.02, 0.41, 0, 0.1, 0, 'a', BU, r=0.004), pile(0, 0.12, 0, 0.27, 0.2, ['#cf6a2b', '#efe0c4', '#7c7a3c'], 5, 0.034)],
      'read', surfaces=[top(0.4, 0.46, 0.4)])
    T('sc-etagere', 'Chrome and glass shelves', 'table', 'seventies modern deco', 'floor', [0.96, 1.96, 0.38], 'disco-case', [
        [box(0.024, 1.96, 0.024, sx * 0.46, 0, sz * 0.17, 'b', ME, r=0.004) for sx in (-1, 1) for sz in (-1, 1)], [[rod(0.009, 0.32, s * 0.46, y, 0, 'b', ME, ax='z', n=6) for s in (-1, 1)] for y in (0.1, 0.52, 0.94, 1.36, 1.78)], [box(0.9, 0.014, 0.34, 0, y, 0, 'd', SM, r=0) for y in (0.1, 0.52, 0.94, 1.36, 1.78)], [rod(0.009, 0.92, 0, 1.95, z, 'b', ME, n=6) for z in (-0.17, 0.17)],
        [box(0.012, 0.31, 0.3, -0.4 + i * 0.0155, 0.115, 0.0, vin[(i * 3 + 1) % 8], None, r=0) for i in range(28)], box(0.32, 0.24, 0.26, 0.24, 0.115, 0, 'a', BU, r=0.02), box(0.324, 0.01, 0.264, 0.24, 0.3, 0, 'c', ME, r=0),
        books(-0.41, -0.05, 0.535, 0, 0.2, 0.27, ['#cf6a2b', '#efe0c4', '#4a2d20', '#7c7a3c'], 6), orb(0.075, x=0.27, y=0.61, z=0, c='c', f=ME, n=16), orb(0.05, x=0.14, y=0.585, z=0.05, c='c', f=ME, n=14)],
      'wobble', back=True, surfaces=[top(0.82, 0.955, 0.3), top(0.82, 1.375, 0.3), top(0.82, 1.795, 0.3)])
    T('sc-tv-trolley', 'TV on a chrome cart', 'fun', 'seventies modern', 'floor', [1.3, 1.22, 0.44], 'disco-case', [
        [box(0.02, 0.38, 0.02, sx * 0.6, 0.05, sz * 0.18, 'b', ME, r=0.003) for sx in (-1, 1) for sz in (-1, 1)], [orb(0.027, x=sx * 0.6, y=0.027, z=sz * 0.18, c='#2c211d', f=GL, n=8) for sx in (-1, 1) for sz in (-1, 1)], [[rod(0.008, 1.2, 0, y, s * 0.18, 'b', ME, n=6), rod(0.008, 0.36, s * 0.6, y, 0, 'b', ME, ax='z', n=6)] for y in (0.12, 0.42) for s in (-1, 1)], box(1.19, 0.014, 0.35, 0, 0.12, 0, 'd', SM, r=0), box(1.22, 0.05, 0.4, 0, 0.41, 0, 'a', BU, r=0.01),
        box(1.12, 0.7, 0.07, 0, 0.5, -0.06, 'a', BU, r=0.03), [box(0.05, 0.05, 0.16, s * 0.3, 0.46, -0.04, 'b', ME, r=0) for s in (-1, 1)], box(1.06, 0.62, 0.012, 0, 0.54, -0.022, '#241c1b', GL, r=0.004), box(1.0, 0.57, 0.006, 0, 0.565, -0.013, 'screen', r=0, g='screen'),
        box(0.36, 0.07, 0.24, -0.32, 0.134, 0, '#241c1b', GL, r=0.01), [box(0.012, 0.25, 0.24, 0.1 + i * 0.015, 0.134, 0, vin[i * 3 % 8], None, r=0) for i in range(20)]],
      'tv', back=True, surfaces=[top(0.3, 0.46, 0.12, -0.4, 0.13)])
    T('sc-burl-dresser', 'Burl dresser', 'table', 'seventies midcentury deco', 'floor', [1.5, 0.76, 0.48], 'disco-case', [
        box(1.4, 0.08, 0.4, 0, 0, 0, 'b', ME, r=0), box(1.5, 0.68, 0.46, 0, 0.08, 0, 'a', BU, r=0.03), [[box(0.71, 0.2, 0.016, s * 0.36, y, 0.23, 'a', BU, r=0.005, g='o' if (s, y) == (-1, 0.535) else None) for s in (-1, 1)] for y in (0.105, 0.32, 0.535)], [[box(0.71, 0.014, 0.022, s * 0.36, y, 0.234, 'c', ME, r=0, g='o' if (s, y) == (-1, 0.72) else None) for s in (-1, 1)] for y in (0.29, 0.505, 0.72)], box(0.64, 0.15, 0.34, -0.36, 0.55, 0.04, '#efe0c4', LI, r=0, g='o')],
      'open', back=True, hinge={'o': slide(0.22)}, surfaces=[top(1.4, 0.76, 0.42)])
    T('sc-smoke-desk', 'Smoked glass desk', 'table', 'seventies modern deco', 'floor', [1.35, 1.0, 0.66], 'disco-case', [
        box(1.35, 0.016, 0.64, 0, 0.73, 0, 'd', SM, r=0.004), [[tubes([[s * 0.55, 0.725, -0.27], [s * 0.55, 0.06, -0.27], [s * 0.55, 0.018, -0.22], [s * 0.55, 0.018, 0.22], [s * 0.55, 0.06, 0.27], [s * 0.55, 0.725, 0.27]], 0.017, n=4), rod(0.017, 0.54, s * 0.55, 0.712, 0, 'b', ME, ax='z', n=8)] for s in (-1, 1)], rod(0.013, 1.1, 0, 0.12, -0.26, 'b', ME, n=8), box(0.34, 0.14, 0.4, 0.36, 0.585, 0.02, 'a', BU, r=0.01), box(0.32, 0.12, 0.014, 0.36, 0.595, 0.225, 'a', BU, r=0.004, g='o'), box(0.12, 0.012, 0.02, 0.36, 0.65, 0.236, 'c', ME, r=0, g='o'),
        laptop(-0.12, 0.746, 0.0), move(size([lathe([[0, 0], [0.075, 0], [0.08, 0.02], [0.03, 0.03], [0.02, 0.05], [0.02, 0.2]], c='c', f=ME, seg=16), part('dome', [0.13, 0.12, 0.13, 90], 0, 0.18, 0, 'c', ME, n=20), slab(0.125, 0.005, 0, 0.178, 0, '#ffd9a0', GL, 0.002, 18, g='glow')], 0.85), -0.5, 0.746, -0.17), pile(0.48, 0.746, 0.12, 0.2, 0.15, ['#cf6a2b', '#efe0c4'], 3), cup(-0.42, 0.746, 0.12, '#a8432a')],
      'tv', back=True, under=True, surfaces=[top(0.24, 0.746, 0.2, 0.28, 0.14)], hinge={'o': slide(0.05)})
    T('sc-burl-bar', 'Burl bar', 'kitchen', 'seventies deco', 'floor', [1.3, 1.24, 0.55], 'disco-case', [
        box(1.2, 0.08, 0.42, 0, 0, -0.03, 'b', ME, r=0), box(1.2, 0.9, 0.44, 0, 0.08, -0.03, 'a', BU, r=0.05), box(1.3, 0.04, 0.55, 0, 0.98, 0, 'd', SM, r=0.012), [box(0.012, 0.9, 0.014, -0.56 + i * 0.112, 0.08, 0.192, 'c', ME, r=0) for i in range(11)], rod(0.014, 1.2, 0, 0.18, 0.25, 'c', ME, n=8), [rod(0.01, 0.07, s * 0.5, 0.18, 0.21, 'c', ME, ax='z', n=6) for s in (-1, 1)],
        bottle(-0.48, 1.02, -0.1, 0.04, 0.2, '#8a3a24', GL), bottle(-0.38, 1.02, -0.13, 0.036, 0.24, '#d79a3c', GL, neck=0.4), bottle(-0.29, 1.02, -0.1, 0.042, 0.17, '#7c7a3c', GL), coupe(-0.12, 1.02, 0.05, '#e08a3e'), coupe(0.0, 1.02, 0.1, '#e08a3e'), lathe([[0, 0], [0.05, 0.0], [0.055, 0.02], [0.06, 0.13], [0.04, 0.16], [0.03, 0.19], [0, 0.2]], 0.16, 1.02, -0.06, 'c', ME, seg=16)],
      'wobble', surfaces=[top(0.42, 1.02, 0.4, 0.42)])
    T('sc-bar-stool', 'Chrome bar stool', 'rest', 'seventies modern deco', 'floor', [0.42, 0.86, 0.44], 'disco-seat', [
        lathe([[0, 0], [0.2, 0], [0.2, 0.012], [0.05, 0.035], [0.028, 0.06], [0.026, 0.58]], c='b', f=ME, seg=24), hoop(0.14, 0.01, 0, 0.26, 0.04, 'b', ME, n=18), rod(0.009, 0.14, 0, 0.26, 0.07, 'b', ME, ax='z', n=6), slab(0.195, 0.1, 0, 0.58, 0, 'a', 'leather', 0.035, 24), band(0.196, 0.01, 0, 0.59, 0, 'b', ME), tube([[math.sin(math.radians(a)) * 0.185, 0.8, -math.cos(math.radians(a)) * 0.185] for a in (-80, -40, 0, 40, 80)], 0.042, 'a', 'leather', n=5), [cyl(0.008, 0.16, math.sin(math.radians(a)) * 0.18, 0.64, -math.cos(math.radians(a)) * 0.18, 'b', ME, n=6) for a in (-45, 45)]],
      'seat', tuck=True, seats=[seat(0, 0.68, 0.05)])
    T('sc-sunset-print', 'Sunset stripes print', 'wall', 'seventies midcentury', 'wall', [1.35, 0.9, 0.05], 'disco-art', [
        picture(1.35, 0.9, 0, 0, 0, 'b', ME, '#f3e4c6', 0.03, [disc(0.21, 0.006, 0.24, 0.1, 0.002, 'a', n=28), [tube([[-0.62, y0, 0.006 + k * 0.002], [-0.25, y0 + 0.02, 0.006 + k * 0.002], [0.05, y0 - 0.16, 0.006 + k * 0.002], [0.35, y0 - 0.22, 0.006 + k * 0.002], [0.62, y0 - 0.12, 0.006 + k * 0.002]], 0.043, c, n=4, sc=None) for k, (y0, c) in enumerate(((0.05, 'd'), (-0.035, 'a'), (-0.12, 'c')))]])],
      'wobble')
    T('sc-record-wall', 'Record wall', 'wall', 'seventies thrifted', 'wall', [1.02, 1.02, 0.06], 'disco-art', [
        [[box(0.32, 0.32, 0.014, (i - 1) * 0.345, (1 - j) * 0.345 - 0.16, 0.014, c, None, r=0), box(0.33, 0.012, 0.03, (i - 1) * 0.345, (1 - j) * 0.345 - 0.168, 0.015, 'b', ME, r=0)] for i, j, c in [(n % 3, n // 3, c) for n, c in enumerate(['a', '#f0dfbd', 'c', 'd', 'c', '#f0dfbd', '#7c7a3c', 'a', 'd'])]],
        disc(0.1, 0.004, -0.345, 0.345, 0.024, 'd', None, n=18), box(0.2, 0.04, 0.004, 0, 0.36, 0.022, 'a', r=0), box(0.2, 0.04, 0.004, 0, 0.3, 0.022, 'c', r=0), shape('flower', 0.22, 0.22, 0.006, 0.345, 0.345, 0.024, 'd', n=5), [box(0.32, 0.05, 0.004, -0.345, -0.12 + i * 0.1, 0.022, c, r=0) for i, c in enumerate(('a', 'c', '#f0dfbd'))], shape('half', 0.24, 0.24, 0.006, 0, -0.06, 0.024, 'd', n=8), disc(0.12, 0.004, 0.345, 0, 0.022, 'c', None, n=18), disc(0.07, 0.005, 0.345, 0, 0.024, 'a', None, n=16), disc(0.03, 0.006, 0.345, 0, 0.026, '#f0dfbd', None, n=12), shape('moon', 0.2, 0.2, 0.006, -0.345, -0.345, 0.024, '#f0dfbd', n=6), [box(0.03, 0.2, 0.004, -0.06 + i * 0.06, -0.445, 0.022, c, r=0) for i, c in enumerate(('d', '#f0dfbd', 'c'))], shape('star', 0.2, 0.2, 0.006, 0.345, -0.345, 0.024, 'a')],
      'wobble')
    T('sc-bubble-mirror', 'Chrome bubble mirror', 'wall', 'seventies deco palazzo', 'wall', [0.92, 0.92, 0.12], 'disco-case', [
        slab(0.33, 0.02, 0, 0, 0.0, 'b', ME, 0.006, 30, e=[90, 0, 0]), slab(0.3, 0.012, 0, 0, 0.02, '#dce8ec', GL, 0.003, 30, e=[90, 0, 0]), [orb(0.062, x=math.sin(a) * 0.385, y=math.cos(a) * 0.385, z=0.05, c='b', f=ME, n=12) for a in [i / 16 * math.tau for i in range(16)]]],
      'closet')
    r = random.Random(8)
    T('sc-rubber-plant', 'Rubber plant', 'green', 'seventies midcentury thrifted modern', 'floor', [0.72, 1.55, 0.72], 'disco-pot', [
        lathe([[0, 0], [0.18, 0], [0.19, 0.02], [0.19, 0.32], [0.18, 0.34], [0.165, 0.34], [0.16, 0.3], [0, 0.3]], c='a', f=ME, seg=24), cyl(0.16, 0.01, 0, 0.3, 0, '#4b3328', n=14), [tube([[x * 0.2, 0.3, z * 0.2], [x * 0.6, 0.8, z * 0.6], [x, y, z]], 0.012, 'd', 'woody', n=3) for x, z, y in ((0.1, 0.05, 1.4), (-0.12, 0.03, 1.25), (0.02, -0.1, 1.1))],
        [[orb(0.08, 0.012, 0.155, x + math.sin(a) * 0.17, y, z + math.cos(a) * 0.17, 'bbc'[i % 3], GL, n=8, e=[-28 + r.uniform(-14, 14), math.degrees(a), 0], g='sway') for i, (x, y, z, a) in enumerate([(x0 * (0.5 + 0.5 * k / 6), 0.62 + (y0 - 0.55) * k / 8, z0 * (0.5 + 0.5 * k / 6), k * 2.2 + o) for k in range(9)])] for x0, z0, y0, o in ((0.1, 0.05, 1.4, 0), (-0.12, 0.03, 1.25, 1.1), (0.02, -0.1, 1.1, 2.3))]],
      'bloom')
    T('sc-smoke-glasses', 'Smoked juice set', 'kitchen', 'seventies midcentury', 'small', [0.4, 0.28, 0.24], 'disco-small', [
        box(0.4, 0.015, 0.24, 0, 0, 0, 'a', BU, r=0.006), [box(0.012, 0.03, 0.24, s * 0.194, 0, 0, 'b', ME, r=0) for s in (-1, 1)], lathe([[0, 0], [0.05, 0], [0.055, 0.02], [0.055, 0.14], [0.03, 0.18], [0.035, 0.2]], -0.1, 0.015, -0.02, 'c', GL, seg=14), orb(0.036, x=-0.1, y=0.245, z=-0.02, c='b', f=ME, n=10), [[lathe([[0, 0], [0.026, 0], [0.032, 0.085], [0.028, 0.085], [0.025, 0.05], [0, 0.05]], x, 0.015, z, c, SM, seg=12)] for x, z, c in ((0.02, 0.05, 'd'), (0.09, -0.03, 'd'), (0.14, 0.05, 'd'))], [group(disc(0.027, 0.003, x, 0.075, z, '#f0c05a', None, e=[0, 0, 0], n=10), 'food') for x, z in ((0.02, 0.05), (0.09, -0.03), (0.14, 0.05))]],
      'eat')
    T('sc-chrome-candles', 'Chrome candle balls', 'light', 'seventies modern deco', 'small', [0.34, 0.3, 0.16], 'disco-lamp', [
        [[orb(0.045 * k, x=x, y=0.042 * k, z=z, c='b', f=ME, n=14), cyl(0.02, 0.02, x, 0.08 * k, z, 'b', ME, n=10), cyl(0.012, h, x, 0.08 * k + 0.018, z, c, n=8, r=0.003), cone(0.008, 0.032, x, 0.08 * k + h + 0.02, z, '#ffd27a', n=6, g='glow')] for x, z, k, h, c in ((-0.11, 0, 1.1, 0.12, 'c'), (0.0, 0.025, 0.95, 0.17, 'd'), (0.11, -0.01, 1.05, 0.08, 'c'))]],
      'lamp', light={'y': 0.28, 'col': '#ffb866', 'r': 2.0})
    T('sc-bubble-chair', 'Hanging bubble chair', 'rest', 'seventies palazzo modern', 'floor', [1.1, 1.95, 1.06], 'disco-seat', [
        slab(0.42, 0.03, 0, 0, -0.05, 'b', ME, 0.01, 32), tubes([[0, 0.02, -0.4], [0, 0.9, -0.47], [0, 1.6, -0.42], [0, 1.88, -0.2], [0, 1.9, 0.0]], 0.022, n=6), rod(0.02, 0.4, 0, 0.018, -0.25, 'b', ME, ax='z', n=8), tube([[0, 1.9, 0], [0, 1.66, 0]], 0.008, 'b', ME, n=2),
        part('dome', [0.54, 0.54, 0.5, 90], 0, 1.12, 0, '#cfd9dd', None, n=30, g='glass', e=[-62, 0, 0]), ring(0.54, 0.018, 0, 1.12, 0, 'b', ME, e=[28, 0, 0], sc=[1, 0.96, 1]), part('dome', [0.52, 0.52, 0.48, 90], 0, 1.12, 0, '#cfd9dd', None, n=24, g='glass', e=[-152, 0, 0]),
        slab(0.36, 0.13, 0, 0.72, 0.03, 'a', VE, 0.05, 26), pillow(0.44, 0.38, 0, 0.82, -0.2, 'c', LI, -22, 4, t=0.12), orb(0.15, 0.13, 0.07, 0.2, 0.93, -0.12, 'd', 'leopard', n=10)],
      'seat', seats=[seat(0, 0.86, 0.05)], price=40)
