"""Furniture for the top floor of her company: the boss desk and its chair, four desks for the front office with their own chair, a coffee and juice bar, a wall of water, a wall of screens, a tall library,
a long sofa, a ring lamp for high rooms, the big rug, a frame for the portrait, the intercom, the big red button and the scooter. Run: python3 tools/hq_items.py. Writes items-hq.json and colors-hq.json.
Letters: a main, b wood or stone, c metal and trim, d the extra."""
import json, math, pathlib
from nowkit import *
import nowkit

G = '#d8b26a'
COLORS = {
    'hq-desk': [['#6b4531', '#f4efe8', G, '#8f1f3d'], ['#f6efe7', '#e9c9c4', G, '#e58fa6'], ['#24443c', '#f1ece2', G, '#c7a35a'], ['#2b2a35', '#d9d4d0', G, '#7a5bd0'], ['#c99a6b', '#fbf6ee', '#8f7a5c', '#3f6f8f'], ['#e8b7bf', '#fff8f2', G, '#c2405f'], ['#1f3b63', '#f3efe8', G, '#e0b64f']],
    'hq-seat': [['#a3324f', '#6b4531', G, '#f3d9d2'], ['#f3e6da', '#c99a6b', G, '#d98a9a'], ['#1f5a4c', '#6b4531', G, '#e9d9b0'], ['#2b2a35', '#3d3b45', G, '#c9b7f0'], ['#e39aab', '#c99a6b', G, '#fff3ec'], ['#2c4a7c', '#6b4531', G, '#e6c56a'], ['#b8653a', '#5a3b2b', '#8f8a86', '#f1dfc4']],
    'hq-bar': [['#24443c', '#f4efe8', G, '#e58f4a'], ['#e8b7bf', '#fff8f2', G, '#e3556f'], ['#6b4531', '#f1ece2', G, '#f0b84a'], ['#fbf4ea', '#c99a6b', G, '#7fae6a'], ['#2b2a35', '#d9d4d0', G, '#e3556f']],
    'hq-wall': [['#6b4531', '#8a5a3f', G, '#2f5d62'], ['#f3ebe0', '#e6d9c8', G, '#c98a94'], ['#24443c', '#2f564b', G, '#c7a35a'], ['#2b2a35', '#3b3946', G, '#7a5bd0'], ['#c99a6b', '#b98556', G, '#3f6f8f']],
    'hq-rug': [['#8f1f3d', '#f3e3d2', G, '#2f2a3a'], ['#f2e4d9', '#c98a94', G, '#fffaf4'], ['#1f4f45', '#f1e6cf', G, '#102f2a'], ['#26355e', '#f0e6d8', G, '#e39aab'], ['#3a3644', '#e8dfd8', G, '#a28fe0'], ['#e39aab', '#fff3ec', G, '#c2405f'], ['#e6d9c9', '#f6eee3', '#d9c6a4', '#cfbfac']],
    'hq-lamp': [['#fff0d0', '#f7e8cc', G, '#ffffff'], ['#ffe3d6', '#f2c4b8', '#e0a896', '#ffffff'], ['#fff4e2', '#4a4650', '#4a4650', '#ffffff'], ['#eef4ff', '#d5dbe2', '#c9ced6', '#ffffff']],
    'hq-gold': [[G, '#6b4531', '#f0c96f', '#fff3d6'], ['#2b2a35', '#2b2a35', G, '#fff3d6'], ['#fffaf2', '#d8c9b4', G, '#fff3d6'], ['#e8b7bf', '#c98a94', G, '#fff3d6']],
    'hq-toy': [['#e5273f', '#f3ede6', G, '#3a3644'], ['#ff5fa2', '#fff6fa', G, '#3a3644'], ['#20a886', '#f3ede6', G, '#3a3644'], ['#7a5bd0', '#f6f2ff', G, '#3a3644']],
}
MA, ME, GL, LE, VE = 'marble', 'metal', 'gloss', 'leather', 'velvet'

def fluted(w, h, d, x, y, z, c, n):
    """A block with a rounded, ribbed front."""
    return [box(w, h, d, x, y, z, c, 'woody', r=0.03), [cyl(w / n * 0.42, h - 0.02, x - w / 2 + w / n * (i + 0.5), y + 0.01, z + d / 2, c, 'woody', n=7, r=0) for i in range(n)]]
def screen(w, h, x, y, z, stand=True, c='#2f2d36'):
    return [box(w, h, 0.02, x, y, z, c, GL, r=0.008), box(w - 0.03, h - 0.03, 0.005, x, y + 0.015, z + 0.011, 'screen', r=0, g='screen'), stand and [cyl(0.012, 0.14, x, y - 0.1, z - 0.02, G, ME, n=8), box(0.2, 0.01, 0.14, x, y - 0.105, z - 0.01, G, ME, r=0.004)]]
def phone(x, y, z, c='d', yaw=0):
    return move(turn([box(0.15, 0.035, 0.14, 0, 0, 0, c, GL, r=0.012), box(0.05, 0.03, 0.17, -0.045, 0.036, 0, c, GL, r=0.012), box(0.06, 0.004, 0.05, 0.035, 0.036, 0.02, '#fff6e8', r=0)], yaw), x, y, z)
def tulips(x, y, z, c='d', n=5):
    out = [lathe([[0, 0], [0.045, 0], [0.055, 0.07], [0.035, 0.13], [0.045, 0.16]], x, y, z, 'b', GL, seg=14)]
    for i in range(n):
        a = i * 2.4; r = 0.02 + 0.045 * (i > 0); u, v = math.sin(a) * r, math.cos(a) * r
        out += [tube([[x + u * .3, y + 0.13, z + v * .3], [x + u, y + 0.3 - r, z + v]], 0.004, '#6f9a5c', n=2), orb(0.024, 0.034, 0.024, x + u * 1.1, y + 0.32 - r, z + v * 1.1, c, n=7)]
    return out
def swivel(z, c='d', back=0.98):
    """The chair behind a front office desk."""
    return [lathe([[0.26, 0.0], [0.25, 0.03], [0.03, 0.07], [0.028, 0.38]], 0, 0, z, 'c', ME, seg=10), box(0.5, 0.09, 0.46, 0, 0.38, z, c, VE, r=0.04), box(0.46, back - 0.56, 0.08, 0, 0.56, z - 0.24, c, VE, r=0.04, e=[-6, 0, 0]), box(0.04, 0.2, 0.03, 0, 0.42, z - 0.25, 'c', ME, r=0.005)]
def helper(y=0.76, side=1):
    """What is on every front office desk: her screen, a telephone, letters, tulips and coffee."""
    s = side
    return [screen(0.5, 0.32, -0.5 * s, y + 0.105, 0.2), box(0.36, 0.014, 0.12, -0.06 * s, y, 0.12, '#efe9e2', r=0.004), phone(0.38 * s, y, 0.16, 'd', -14 * s), tulips(0.66 * s, y, 0.3), cup(0.2 * s, y, 0.28, 'b'), [box(0.2, 0.012, 0.15, -0.16 * s + i * 0.006, y + i * 0.012, 0.36, c, r=0, e=[0, i * 7 - 6, 0]) for i, c in enumerate(('#fffaf2', '#f3d9d2', '#fffaf2'))]]

def build():
    T = thing; ALL = 'quiet cherry palazzo midcentury modern'
    T('hq-desk', 'Boss desk', 'table', ALL, 'floor', [2.5, 0.8, 1.1], 'hq-desk', [
        fluted(0.62, 0.7, 0.86, -0.82, 0.03, 0, 'a', 11), fluted(0.62, 0.7, 0.86, 0.82, 0.03, 0, 'a', 11), box(1.1, 0.5, 0.05, 0, 0.2, 0.3, 'a', 'woodx', r=0.01), box(0.66, 0.03, 0.9, -0.82, 0, 0, 'c', ME, r=0.008, mir='x'),
        box(2.3, 0.02, 1.0, 0, 0.735, 0, 'c', ME, r=0.006), box(2.46, 0.045, 1.08, 0, 0.755, 0, 'b', MA, r=0.02), box(0.86, 0.006, 0.52, 0, 0.8, -0.18, 'd', LE, r=0.002), box(0.9, 0.004, 0.56, 0, 0.7985, -0.18, 'c', ME, r=0),
        ring(0.15, 0.011, 0, 0.46, 0.33, 'c', ME, n=26), shape('star', 0.17, 0.17, 0.02, 0, 0.46, 0.335, 'c', ME), box(0.5, 0.09, 0.4, 0, 0.64, -0.3, 'a', 'woodx', r=0.01, g='o'), orb(0.016, x=0, y=0.685, z=-0.51, c='c', f=ME, g='o')],
      'open', under=True, surfaces=[top(0.7, 0.8, 0.9, -0.85), top(0.7, 0.8, 0.9, 0.85), top(0.9, 0.8, 0.3, 0, 0.34)], hinge={'o': slide(-0.2)})
    T('hq-chair', 'Boss chair', 'rest', ALL, 'floor', [0.8, 1.32, 0.8], 'hq-seat', [
        [turn([box(0.05, 0.035, 0.34, 0, 0.05, 0.19, 'c', ME, r=0.012), orb(0.03, x=0, y=0.03, z=0.35, c='#3a3644', n=8)], i * 72) for i in range(5)], cyl(0.032, 0.32, 0, 0.07, 0, 'c', ME, n=12), slab(0.17, 0.03, 0, 0.36, 0, 'b', 'woodx'),
        box(0.62, 0.13, 0.6, 0, 0.39, 0.03, 'a', LE, r=0.06), box(0.6, 0.84, 0.13, 0, 0.47, -0.29, 'a', LE, r=0.062, e=[-7, 0, 0]), box(0.14, 0.62, 0.22, 0.29, 0.6, -0.25, 'a', LE, r=0.06, e=[-6, -24, 0], mir='x'), box(0.4, 0.17, 0.1, 0, 1.06, -0.29, 'd', LE, r=0.045, e=[-7, 0, 0]),
        [box(0.5, 0.008, 0.01, 0, 0.6 + i * 0.15, -0.206 - i * 0.018, 'b', r=0) for i in range(3)], box(0.09, 0.05, 0.42, 0.34, 0.66, 0.02, 'a', LE, r=0.024, mir='x'), box(0.03, 0.24, 0.05, 0.35, 0.43, 0.1, 'c', ME, r=0.01, mir='x'), box(0.03, 0.24, 0.05, 0.35, 0.43, -0.1, 'c', ME, r=0.01, mir='x')],
      'seat', tuck=True, seats=[seat(0, 0.52, 0.08)])
    D = lambda id, name, parts, cols='hq-desk': T(id, name, 'table', ALL, 'floor', [1.8, 1.1, 1.3], cols, [swivel(-0.38), move(parts, 0, 0, 0.12)], 'wobble')
    n = 21; bow = [(1.66 * ((i + .5) / n - .5), 0.40 - 0.24 * (2 * ((i + .5) / n - .5)) ** 2) for i in range(n)]
    D('hq-front-wave', 'Curved front desk', [
        [cyl(0.052, 0.92, x, 0.03, z, 'a', 'woody', n=8, r=0) for x, z in bow], [box(0.096, 0.05, 0.14, x, 0.95, z - 0.02, 'b', MA, r=0, e=[0, _r(math.degrees(math.atan2(0.24 * 4 * x / 1.66 / 0.83 * .5, 1))), 0]) for x, z in bow], [box(0.085, 0.03, 0.1, x, 0, z, 'c', ME, r=0) for x, z in bow],
        box(1.6, 0.03, 0.5, 0, 0.73, 0.0, 'b', MA, r=0.01), box(0.04, 0.73, 0.4, 0.78, 0, -0.05, 'a', 'woody', r=0.01, mir='x'), ring(0.12, 0.009, 0, 0.55, 0.455, 'c', ME, n=22), shape('heart', 0.12, 0.11, 0.02, 0, 0.55, 0.46, 'c', ME), move(helper(0.76), 0, 0, -0.2)])
    D('hq-front-glass', 'Glass front desk', [
        box(1.7, 0.02, 0.7, 0, 0.74, 0.02, '#dff0f0', GL, r=0.006, g='glass'), [box(0.035, 0.74, 0.035, 0.8, 0, z, 'c', ME, r=0.006, mir='x') for z in (0.33, -0.28)], box(1.63, 0.03, 0.03, 0, 0.71, 0.33, 'c', ME, r=0.006), box(1.63, 0.03, 0.03, 0, 0.71, -0.28, 'c', ME, r=0.006), box(0.03, 0.03, 0.6, 0.8, 0.71, 0.02, 'c', ME, r=0.006, mir='x'),
        box(1.5, 0.34, 0.03, 0, 0.32, 0.3, 'a', LE, r=0.012), box(0.4, 0.5, 0.46, 0.56, 0.18, -0.02, 'b', GL, r=0.02), [box(0.12, 0.012, 0.012, 0.56, 0.34 + i * 0.16, 0.215, 'c', ME, r=0) for i in range(2)], helper(0.76)])
    D('hq-front-shell', 'Scallop front desk', [
        box(1.6, 0.7, 0.06, 0, 0.05, 0.26, 'a', GL, r=0.01), [[orb(0.105, 0.105, 0.03, -0.735 + i * 0.21 + (j % 2) * 0.105, 0.62 - j * 0.16, 0.3 - j * 0.004, 'a' if j % 2 else 'b', GL, n=12) for i in range(8 - j % 2)] for j in range(4)],
        box(1.64, 0.05, 0.62, 0, 0, 0, 'c', ME, r=0.01), box(0.06, 0.72, 0.5, 0.77, 0.04, 0, 'a', GL, r=0.02, mir='x'), box(1.74, 0.045, 0.72, 0, 0.74, 0.0, 'b', MA, r=0.02), box(1.7, 0.012, 0.012, 0, 0.73, 0.35, 'c', ME, r=0), helper(0.785)])
    D('hq-front-walnut', 'Walnut front desk', [
        box(1.7, 0.045, 0.72, 0, 0.735, 0.0, 'a', 'woodx', r=0.018), box(1.4, 0.36, 0.03, 0, 0.36, 0.28, 'a', 'woodx', r=0.008), box(0.46, 0.4, 0.5, -0.56, 0.32, 0, 'd', GL, r=0.012), [box(0.44, 0.012, 0.004, -0.56, 0.45 + i * 0.13, 0.252, 'c', ME, r=0) for i in range(2)], cyl(0.022, 0.74, 0.74, 0, 0.27, 'a', 'woody', top=0.034, n=9, mir='xz', e=[5, 0, -5]), helper(0.78)])
    T('hq-bar', 'Coffee and juice bar', 'kitchen', ALL, 'floor', [2.1, 1.75, 0.72], 'hq-bar', [
        [cyl(0.05, 0.86, -0.95 + i * 0.1, 0.05, 0.24, 'a', 'woody', n=7, r=0) for i in range(20)], box(1.98, 0.86, 0.48, 0, 0.05, 0, 'a', 'woody', r=0.02), box(1.9, 0.05, 0.5, 0, 0, 0, 'c', ME, r=0), box(2.1, 0.05, 0.7, 0, 0.92, 0.0, 'b', MA, r=0.02), box(2.02, 0.014, 0.6, 0, 0.906, 0, 'c', ME, r=0),
        # The machine, with a golden eagle nobody asked for.
        box(0.62, 0.16, 0.36, -0.55, 0.97, -0.08, 'c', ME, r=0.03), box(0.62, 0.17, 0.38, -0.55, 1.26, -0.08, 'a', GL, r=0.05), box(0.58, 0.14, 0.16, -0.55, 1.12, -0.18, 'c', ME, r=0.01), box(0.66, 0.02, 0.4, -0.55, 1.43, -0.08, 'c', ME, r=0.006), [cyl(0.03, 0.05, -0.55 + s * 0.15, 1.21, 0.06, 'c', ME, n=10) for s in (-1, 1)], [rod(0.011, 0.12, -0.55 + s * 0.15, 1.225, 0.14, '#4a2f22', 'woodz', ax='z', n=7) for s in (-1, 1)], cup(-0.7, 1.13, 0.05, 'b'), [cup(-0.76 + i * 0.105, 1.45, -0.08, c, yaw=40) for i, c in enumerate(('b', 'd', 'b', 'd', 'b'))], shape('star', 0.09, 0.09, 0.015, -0.55, 1.345, 0.115, 'c', ME),
        # Fruit, the press and three jugs of juice.
        lathe([[0, 0], [0.07, 0], [0.17, 0.07], [0.19, 0.1], [0.17, 0.1], [0.06, 0.02]], 0.1, 0.97, 0.12, 'b', GL, seg=16), [orb(0.046, x=0.1 + math.sin(i * 2.4) * 0.09 * (i < 6), y=1.05 + (i > 5) * 0.06, z=0.12 + math.cos(i * 2.4) * 0.09 * (i < 6), c=('#f29a3a', '#e8484f', '#f5cf4a', '#8dbb52')[i % 4], f=GL, n=9) for i in range(8)],
        [[cyl(0.06, 0.2, x, 0.97, -0.12, '#eef7f7', top=0.05, n=14, r=0.003, g='glass'), cyl(0.053, 0.15, x, 0.975, -0.12, c, GL, top=0.046, n=14, r=0.003), cyl(0.053, 0.012, x, 1.17, -0.12, 'c', ME, n=12)] for x, c in ((0.38, '#f29a3a'), (0.54, '#e35a78'), (0.7, '#8dbb52'))], [coupe(0.42 + i * 0.15, 0.97, 0.16, c) for i, c in enumerate(('#f29a3a', '#e35a78', '#8dbb52'))],
        # A brass shelf above.
        [box(0.025, 0.78, 0.025, x, 0.97, -0.26, 'c', ME, r=0.004) for x in (-0.05, 0.96)], box(1.06, 0.02, 0.2, 0.455, 1.5, -0.22, 'b', MA, r=0.004), box(1.06, 0.02, 0.02, 0.455, 1.73, -0.26, 'c', ME, r=0.004), [[cyl(0.052, 0.13, 0.03 + i * 0.14, 1.52, -0.22, c, GL, n=12, r=0.01), cyl(0.045, 0.02, 0.03 + i * 0.14, 1.65, -0.22, 'c', ME, n=10), orb(0.014, x=0.03 + i * 0.14, y=1.68, z=-0.22, c='c', f=ME, n=7)] for i, c in enumerate(('#e9c79a', '#c97a8a', '#fff3e0', '#8fb07a', '#e9b04f', '#fff3e0', '#7a5240'))]],
      'steam', back=True, surfaces=[top(0.3, 0.97, 0.3, 0.86, 0.12)])
    T('hq-water', 'Water wall', 'fun', ALL, 'floor', [2.2, 2.9, 0.5], 'hq-wall', [
        box(2.2, 0.26, 0.5, 0, 0, 0, 'b', MA, r=0.02), box(2.04, 0.03, 0.36, 0, 0.25, 0.02, '#7fd0dc', g='water'), box(2.0, 2.5, 0.06, 0, 0.26, -0.16, 'd', GL, r=0.01), box(1.9, 2.44, 0.012, 0, 0.27, -0.12, '#9fe0e8', r=0, g='water'), box(0.1, 2.6, 0.16, 1.03, 0.24, -0.14, 'a', 'woody', r=0.02, mir='x'), box(2.2, 0.16, 0.24, 0, 2.74, -0.12, 'a', 'woodx', r=0.03), box(1.9, 0.02, 0.05, 0, 2.725, -0.08, 'c', ME, r=0),
        [orb(r, r * 0.55, r * 0.8, x, 0.3, 0.12, c, GL, n=9) for x, r, c in ((-0.86, 0.09, '#cfc8c0'), (-0.7, 0.06, '#a9a19b'), (0.82, 0.1, '#bdb5ad'), (0.64, 0.055, '#e3dcd4'))], box(1.7, 0.02, 0.02, 0, 0.29, -0.09, '#ffe9b8', r=0, g='glow')],
      'water', back=True, light={'y': 0.9, 'col': '#bfeef2', 'r': 2.2})
    T('hq-screens', 'Wall of screens', 'fun', ALL, 'wall', [3.0, 1.72, 0.08], 'hq-wall', [
        box(3.0, 1.72, 0.03, 0, -0.86, 0.015, 'a', GL, r=0.012), box(1.42, 0.8, 0.02, -0.72, 0.02, 0.045, '#26242e', GL, r=0.006), box(1.38, 0.76, 0.005, -0.72, 0.04, 0.056, 'screen', r=0, g='screen'),
        [[box(0.68, 0.8, 0.02, x, 0.02, 0.045, '#26242e', GL, r=0.006), box(0.64, 0.76, 0.005, x, 0.04, 0.054, c, r=0, g='glow')] for x, c in ((0.38, '#3b3568'), (1.1, '#5a2f5c'))], [[box(0.68, 0.7, 0.02, x, -0.8, 0.045, '#26242e', GL, r=0.006), box(0.64, 0.66, 0.005, x, -0.78, 0.054, c, r=0, g='glow')] for x, c in ((-1.09, '#2a4a63'), (-0.36, '#5b3d2a'))], box(1.42, 0.7, 0.02, 0.74, -0.8, 0.045, '#26242e', GL, r=0.006), box(1.38, 0.66, 0.005, 0.74, -0.78, 0.054, '#23416b', r=0, g='glow'),
        # Good news in pictures: bars that climb, a heart, a star, a pie, and the world.
        [box(0.07, 0.14 + i * 0.1, 0.004, 0.15 + i * 0.115, 0.1, 0.059, ('#ff9fc0', '#ffc76a', '#8fe0c0', '#8fd3ff', '#d5b4ff')[i], r=0, g='glow') for i in range(5)], shape('heart', 0.36, 0.34, 0.006, 1.1, 0.44, 0.06, '#ff8fb0', g='glow', n=8), shape('star', 0.38, 0.38, 0.006, -1.09, -0.45, 0.06, '#ffe08a', g='glow'), part('cyl', [0.2, 0.006], -0.36, -0.453, 0.06, '#ffb27a', e=[90, 0, 0], g='glow', n=26), part('flat', [0.4, 0.2, 0.004], -0.36, -0.4, 0.066, '#ff7f9e', shape='half', g='glow', e=[0, 0, 28]),
        [orb(a, b, 0.004, 0.74 + x, -0.44 + y, 0.06, '#8fd3b8', n=9, g='glow') for x, y, a, b in ((-0.45, 0.1, 0.15, 0.09), (-0.33, -0.12, 0.07, 0.13), (0.02, 0.12, 0.09, 0.07), (0.05, -0.05, 0.1, 0.13), (0.33, 0.1, 0.2, 0.11), (0.46, -0.16, 0.08, 0.05))], [orb(0.018, 0.018, 0.006, 0.74 + x, -0.44 + y, 0.066, '#ffd35e', n=7, g='glow') for x, y in ((-0.42, 0.12), (0.02, 0.14), (0.36, 0.1), (-0.3, -0.12), (0.46, -0.15))]],
      'tv')
    r = [0.04 + i * 0.47 for i in range(6)]; BK = ['#a3324f', '#e9dcc6', 'd', '#c7a35a', '#6f8f8a', '#efe6da', '#7a4a3a']
    T('hq-library', 'Tall library', 'table', ALL, 'floor', [1.9, 3.0, 0.42], 'hq-wall', [
        box(1.86, 2.92, 0.03, 0, 0.04, -0.19, 'b', 'woody', r=0), box(0.05, 2.96, 0.4, 0.925, 0, 0, 'a', 'woody', r=0.008, mir='x'), box(0.03, 2.9, 0.36, 0, 0.04, 0, 'a', 'woody', r=0), [box(1.82, 0.035, 0.37, 0, y, 0, 'a', 'woodx', r=0) for y in r], box(1.9, 0.09, 0.42, 0, 2.91, 0, 'a', 'woodx', r=0.012), [box(1.84, 0.008, 0.008, 0, y + 0.012, 0.187, 'c', ME, r=0) for y in r],
        [books(-0.88 + (k % 2) * 0.92, -0.88 + (k % 2) * 0.92 + w, r[k // 2] + 0.035, -0.03, 0.22, 0.34, BK[k % 3:] + BK, seed=k + 3) for k, w in enumerate((0.8, 0.45, 0.5, 0.82, 0.84, 0.4, 0.4, 0.8, 0.82, 0.46, 0.5, 0.6))],
        pile(0.62, r[0] + 0.035, 0.02, 0.26, 0.2, ['d', '#e9dcc6', '#a3324f']), tulips(-0.2, r[1] + 0.035, 0.02), orb(0.12, x=0.7, y=r[2] + 0.17, z=0.02, c='c', f=ME, n=14), box(0.1, 0.02, 0.1, 0.7, r[2] + 0.035, 0.02, 'b', MA, r=0.004), shape('star', 0.26, 0.26, 0.05, -0.2, r[3] + 0.17, 0.02, 'c', ME), box(0.14, 0.02, 0.1, -0.2, r[3] + 0.035, 0.02, 'b', MA, r=0), tulips(0.68, r[4] + 0.035, 0.02, '#f3d9d2'), pile(-0.2, r[5] + 0.035, 0.02, 0.26, 0.2, ['#6f8f8a', 'd'])],
      'read', back=True)
    T('hq-sofa', 'Long boss sofa', 'rest', ALL, 'floor', [3.7, 0.86, 1.05], 'hq-seat', [
        box(3.5, 0.05, 0.86, 0, 0.09, 0, 'c', ME, r=0.01), [box(0.05, 0.1, 0.6, x, 0, 0, 'c', ME, r=0.01) for x in (-1.6, -0.55, 0.55, 1.6)], box(3.6, 0.14, 0.98, 0, 0.13, 0, 'a', VE, r=0.05), [box(1.1, 0.2, 0.8, x, 0.25, 0.09, 'a', VE, r=0.075) for x in (-1.12, 0, 1.12)], [box(1.1, 0.46, 0.24, x, 0.38, -0.34, 'a', VE, r=0.1, e=[-8, 0, 0]) for x in (-1.12, 0, 1.12)],
        box(0.2, 0.5, 1.0, 1.74, 0.13, 0, 'a', VE, r=0.09, mir='x'), pillow(0.46, 0.42, -1.4, 0.44, -0.08, 'd', 'linen', -20, 6), pillow(0.4, 0.36, -1.02, 0.44, -0.02, 'c', VE, -24, -5), pillow(0.46, 0.42, 1.4, 0.44, -0.08, 'd', 'linen', -20, -6), roll(0.09, 0.5, 0.2, 0.52, -0.06, 'd', VE)],
      'seat', back=True, seats=[seat(-1.1, 0.46, 0.16), seat(0, 0.46, 0.16), seat(1.1, 0.46, 0.16)])
    T('hq-rings', 'Ring chandelier', 'light', ALL, 'hang', [1.9, 1.3, 1.9], 'hq-lamp', [
        [move([hoop(R, 0.022, 0, 0, 0, 'c', ME, n=44, **{}), hoop(R, 0.017, 0, -0.022, 0, 'a', n=44, g='glow')], dx, y, 0) for R, y, dx in ((0.9, -1.12, 0), (0.62, -0.86, 0.1), (0.36, -0.62, -0.06))], [tube([[math.sin(a) * R + dx, y, math.cos(a) * R], [0, -0.04, 0]], 0.004, 'c', ME, n=2) for R, y, dx in ((0.9, -1.12, 0), (0.62, -0.86, 0.1), (0.36, -0.62, -0.06)) for a in (0.5, 2.6, 4.7)], cyl(0.09, 0.04, 0, -0.04, 0, 'c', ME, n=18),
        [[tube([[x, y, z], [x, y - 0.12, z]], 0.003, 'c', ME, n=2), orb(0.028, 0.05, 0.028, x, y - 0.16, z, 'd', GL, n=7)] for R, y, dx in ((0.9, -1.12, 0), (0.62, -0.86, 0.1)) for k in range(8) for x, z in ((math.sin(k * .785) * R + dx, math.cos(k * .785) * R),)]],
      'lamp', light={'y': -1.1, 'r': 5})
    T('hq-rug', 'Boardroom rug', 'rug', ALL, 'rug', [4.3, 0.03, 2.8], 'hq-rug', [
        box(4.3, 0.012, 2.8, 0, 0, 0, 'a', 'plush', r=0), box(4.06, 0.014, 2.56, 0, 0, 0, 'c', 'plush', r=0), box(4.0, 0.016, 2.5, 0, 0, 0, 'a', 'plush', r=0), slab(1.28, 0.018, 0, 0, 0, 'b', 'plush', 0.002, 40), slab(1.16, 0.02, 0, 0, 0, 'd', 'plush', 0.002, 40), slab(1.12, 0.021, 0, 0, 0, 'a', 'plush', 0.002, 40), [part('flat', [0.36, 1.0, 0.004], math.sin(i * math.pi / 4) * 0.52, 0.021, math.cos(i * math.pi / 4) * 0.52, 'b' if i % 2 else 'c', 'plush', shape='leaf', e=[-90, _r(math.degrees(i * math.pi / 4)), 0]) for i in range(8)], slab(0.2, 0.026, 0, 0, 0, 'd', 'plush', 0.002, 20),
        [box(0.5, 0.017, 0.02, s * 1.72, 0, z, 'b', 'plush', r=0) for s in (-1, 1) for z in (-1.0, -0.92, 0.92, 1.0)]],
      'wobble')
    T('hq-portrait', 'Portrait of the boss', 'wall', ALL, 'wall', [1.3, 1.66, 0.09], 'hq-gold', [
        box(1.3, 0.12, 0.07, 0, 0.71, 0.035, 'a', ME, r=0.02), box(1.3, 0.12, 0.07, 0, -0.83, 0.035, 'a', ME, r=0.02), box(0.12, 1.42, 0.07, 0.59, -0.71, 0.035, 'a', ME, r=0.02, mir='x'), box(1.1, 1.46, 0.02, 0, -0.73, 0.012, 'd', r=0), [orb(0.07, 0.07, 0.04, x, y, 0.06, 'c', ME, n=10) for x in (-0.59, 0.59) for y in (0.77, -0.77)], shape('star', 0.2, 0.2, 0.04, 0, 0.8, 0.07, 'c', ME), box(0.36, 0.08, 0.02, 0, -0.81, 0.075, 'c', ME, r=0.004)],
      'wobble')
    T('hq-button', 'Big red button', 'fun', ALL, 'small', [0.26, 0.17, 0.26], 'hq-toy', [
        slab(0.13, 0.05, 0, 0, 0, 'c', ME, 0.014, 24), hoop(0.095, 0.012, 0, 0.055, 0, 'd', GL, n=22), lathe([[0, 0], [0.08, 0], [0.084, 0.05], [0.07, 0.085], [0.035, 0.105], [0, 0.11]], 0, 0.05, 0, 'a', GL, seg=24, g='o')],
      'wobble')
    T('hq-intercom', 'Intercom', 'fun', ALL, 'small', [0.3, 0.17, 0.2], 'hq-toy', [
        box(0.3, 0.12, 0.2, 0, 0, 0, 'b', GL, r=0.03), box(0.3, 0.02, 0.2, 0, 0, 0, 'c', ME, r=0.004), [box(0.09, 0.004, 0.012, -0.07, 0.119, -0.05 + i * 0.026, 'd', r=0) for i in range(5)], [cyl(0.022, 0.018, 0.045 + i * 0.062, 0.116, 0.03, c, GL, n=12, r=0.004) for i, c in enumerate(('a', 'c'))], orb(0.012, x=0.075, y=0.125, z=-0.05, c='#8fe07a', g='glow', n=7), tube([[0.12, 0.11, -0.07], [0.13, 0.16, -0.075]], 0.004, 'c', ME, n=2)],
      'wobble')
    T('hq-scooter', 'Hallway scooter', 'fun', ALL, 'floor', [0.34, 1.0, 0.92], 'hq-toy', [
        box(0.15, 0.035, 0.6, 0, 0.1, 0.02, 'a', GL, r=0.014), box(0.11, 0.006, 0.44, 0, 0.134, 0.0, 'd', r=0), [rod(0.075, 0.04, 0, 0.075, z, 'd', ax='x', n=18) for z in (0.36, -0.34)], [rod(0.035, 0.046, 0, 0.075, z, 'c', ME, ax='x', n=12) for z in (0.36, -0.34)], cyl(0.018, 0.82, 0, 0.12, 0.33, 'b', ME, n=10, e=[-7, 0, 0]), rod(0.015, 0.34, 0, 0.94, 0.27, 'c', ME, n=8), [rod(0.022, 0.09, s * 0.14, 0.94, 0.27, 'a', GL, n=10) for s in (-1, 1)], orb(0.03, x=0.07, y=0.975, z=0.29, c='c', f=ME, n=9), [tube([[s * 0.17, 0.94, 0.27], [s * 0.19, 0.82, 0.25 + j * 0.03], [s * (0.17 + j * 0.03), 0.72, 0.24]], 0.005, c, n=2) for s in (-1, 1) for j, c in enumerate(('a', 'b', 'c'))]],
      'wobble')
_r = nowkit._r

if __name__ == '__main__':
    build(); DATA = pathlib.Path(__file__).parent.parent / 'src/data'; dump = lambda v: json.dumps(v, ensure_ascii=False, separators=(',', ':'))
    for d in nowkit.ITEMS:
        assert d['cols'] in COLORS, d['cols']
        for q in d['parts']:
            if q['s'] == 'box' and q.get('r') and min(q['d']) < 0.025: q['r'] = 0
    (DATA / 'items-hq.json').write_text('[\n' + ',\n'.join(dump(d) for d in nowkit.ITEMS) + '\n]\n'); (DATA / 'colors-hq.json').write_text('{\n' + ',\n'.join(f' {dump(k)}:{dump(v)}' for k, v in COLORS.items()) + '\n}\n'); print(len(nowkit.ITEMS), 'things')
