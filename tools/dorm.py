"""Writes the dorm collection, for a college room with grown-up taste: items-dorm.json and colors-dorm.json.
Run: python3 tools/dorm.py. Building blocks are in dream_kit.py; the room itself is dorm() in tools/homes_dream.py."""
import json, math, os, sys
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dream_kit import *
from dream_kit import Room as Base

SETS = {
    # Quilt, wood, throw and small cushion, sheets: sage, dusty blue, clay, oat and walnut, olive, ink, plum, white.
    'dorm-bed': [['#a7b59a', '#cfae82', '#e4d5bb', '#f4eee1'], ['#9fb3c1', '#d3b48a', '#e0cba6', '#f5f0e6'], ['#c98f74', '#c9a273', '#e8d5b4', '#f5ecdf'], ['#e6dac6', '#8a6448', '#b5664a', '#f6f0e5'], ['#84855f', '#b98f61', '#d9a968', '#f1e9d6'], ['#46586b', '#c2a176', '#c9b79c', '#eee8dc'], ['#8d6a7c', '#8a6448', '#dcb7ab', '#f3e9e2'], ['#efe8da', '#e9e2d6', '#b8c2b0', '#fbf8f1']],
    # Wood, metal, cloth or paint, light extra.
    'dorm-wood': [['#cfae82', '#3b3835', '#a7b59a', '#f3ece0'], ['#d8bd94', '#b8965a', '#9fb3c1', '#f5f0e6'], ['#8a6448', '#b8965a', '#c98f74', '#f1e7d8'], ['#eee7db', '#b9b6b0', '#b9c4b1', '#faf6ee'], ['#b98f61', '#3b3835', '#84855f', '#efe5d2'], ['#5b4436', '#c0a065', '#46586b', '#e9dfcf']],
    # Enamel, trim, second enamel, light extra.
    'dorm-metal': [['#efe6d4', '#a8a39b', '#a7b59a', '#fbf7ee'], ['#a7b59a', '#d9d3c7', '#efe6d4', '#f7f2e6'], ['#9fb3c1', '#e4dfd4', '#e9dcc3', '#f7f3ea'], ['#c98f74', '#b8965a', '#efe0c8', '#f8f0e4'], ['#3a3937', '#b8965a', '#d6c8b2', '#efe7d9'], ['#e3b9a8', '#c9c5be', '#f3e6da', '#fbf4ee']],
    # Cloth, frame or strap, second cloth, light cloth.
    'dorm-cloth': [['#e9dfcb', '#a87848', '#a7b59a', '#f6f0e4'], ['#8f9f86', '#8a5f3d', '#dcc8a4', '#f3ecdd'], ['#8ba1b1', '#a87848', '#e6d8bd', '#f5f0e6'], ['#c4866a', '#7a5238', '#ecd9ba', '#f6ecde'], ['#3f4c5a', '#b98f61', '#c2b295', '#ece5d8'], ['#cdb9a2', '#6e4b35', '#8d6a7c', '#f3eae0']],
    # Paper and paint: first, second, third, paper.
    'dorm-paper': [['#c98f74', '#7f9277', '#d3b184', '#f7f0e2'], ['#8ba1b1', '#46586b', '#e0c08d', '#f6f1e6'], ['#8f9a72', '#b5664a', '#e8cfa2', '#f5eddc'], ['#b98397', '#6d5468', '#e9c3a4', '#f8eee8'], ['#3b3a3a', '#8f8377', '#c96a48', '#f3ebdd'], ['#d9a05c', '#a4543a', '#7a8f94', '#f8eeda']],
    'dorm-rug': [['#f3ecdf', '#e2d5c0'], ['#dccbb2', '#c7b294'], ['#b9c4b1', '#a2b09a'], ['#b7c4cc', '#9fb0ba'], ['#d9a98f', '#c69176'], ['#6d625a', '#594f48']],
}


class Dorm(Base):
    def write(self):
        for f, t in (('items-dorm', '[\n' + ',\n'.join(json.dumps(d, separators=(',', ':')) for d in self.items) + '\n]\n'), ('colors-dorm', '{\n' + ',\n'.join(f' {json.dumps(k)}: {json.dumps(v)}' for k, v in SETS.items()) + '\n}\n')):
            with open(os.path.join(ROOT, 'src/data', f + '.json'), 'w') as o: o.write(t)
        print(len(self.items), 'things')


S = Dorm()
L, M, W, P, G = 'linen', 'metal', 'woody', 'plush', 'gloss'
ALL = 'thrifted modern'


def layers(w, l, y, turned=False):
    """Mattress, quilt turned back over the sheet, a chunky throw, pillows and small cushions. turned: head at -x instead of -z."""
    h = -l / 2; out = []
    for q in [puff(w, 0.2, l, 0, y, 0, 'd', L, 14, 5, 0.004, 4), puff(w + 0.07, 0.17, l * 0.7, 0, y + 0.1, l * 0.145, 'a', L, 12, 3.4, 0.014, 7), puff(w + 0.06, 0.1, 0.27, 0, y + 0.17, -l * 0.19, 'd', L, 10, 2.6, 0.008, 4),
              puff(w + 0.1, 0.17, 0.46, 0, y + 0.125, l * 0.3, 'c', 'boucle', 9, 3, 0.012, 5), back(w * 0.8, 0.5, 0.2, 0, y + 0.17, h + 0.14, 'd', L, 7, 2, 0.006, 5, -14), back(w * 0.66, 0.4, 0.19, 0.03, y + 0.17, h + 0.3, 'a', L, 7, 2, 0.006, 4, -24, 4),
              back(0.42, 0.26, 0.15, -0.05, y + 0.18, h + 0.47, 'c', 'boucle', 6, 2.1, 0.004, 4, -30, -6)]:
        if turned: x, v, z = q.get('p', [0, 0, 0]); q['p'] = [z, v, -x]; e = q.get('e', [0, 0, 0]); q['e'] = [e[0], e[1] + 90, e[2]]
        out.append(q)
    return out


# ---- Beds ----
S.of('soft', 'dorm-bed'); BM = {'a': L, 'b': W, 'c': 'boucle', 'd': L}
X, Z = 0.5, 1.0
S.add('dorm-raised-bed', 'Raised twin bed with storage', 'rest', [
    [box(0.06, h, 0.06, s * X, 0, z, 'b', W, r=0.012) for s in (-1, 1) for z, h in ((-Z, 1.36), (Z, 0.82))], box(1.06, 0.1, 2.0, 0, 0.56, 0, 'b', 'woodz', r=0.012),
    [box(0.96, 0.09, 0.03, 0, y, -Z, 'b', 'woodx', r=0) for y in (0.8, 0.96, 1.12)], box(1.04, 0.07, 0.05, 0, 1.28, -Z, 'b', 'woodx', r=0.014), box(0.96, 0.09, 0.03, 0, 0.7, Z, 'b', 'woodx', r=0.01),
    # Under it: a chest with drawers to both sides, and cloth bins.
    box(1.0, 0.46, 0.92, 0, 0.06, -0.47, 'b', 'woodz', r=0), [[box(0.02, 0.2, 0.44, s * 0.508, y, z, 'b', 'woodz', r=0), box(0.024, 0.014, 0.13, s * 0.525, y + 0.13, z, 'b', 'woodz', r=0)] for s in (-1, 1) for y in (0.08, 0.3) for z in (-0.7, -0.24)],
    [[puff(0.46, 0.4, 0.41, s * 0.25, 0.015, z, 'a', L, 12, 8, 0, 3), box(0.016, 0.022, 0.13, s * 0.487, 0.28, z, 'c', 'boucle', r=0)] for s in (-1, 1) for z in (0.24, 0.71)],
    layers(0.98, 1.92, 0.65)], 'seat', back=True, seats=lie(0.93), mat=BM, styles=ALL + ' quiet')
S.add('dorm-loft-bed', 'Loft bed with a desk below', 'rest', [
    [box(0.07, 1.98, 0.07, s * 1.02, 0, z, 'b', W, r=0.012) for s in (-1, 1) for z in (-0.5, 0.5)], box(2.04, 0.12, 1.0, 0, 1.42, 0, 'b', 'woodx', r=0.012),
    [box(1.98, 0.05, 0.03, 0, y, -0.5, 'b', 'woodx', r=0) for y in (1.72, 1.9)], box(1.36, 0.05, 0.03, -0.33, 1.9, 0.5, 'b', 'woodx', r=0), box(0.05, 0.4, 0.03, 0.34, 1.54, 0.5, 'b', W, r=0), [box(0.03, 0.05, 0.94, s * 1.02, 1.9, 0, 'b', 'woodz', r=0) for s in (-1, 1)],
    # Ladder at the right.
    [box(0.045, 1.98, 0.05, x, 0, 0.545, 'b', W, r=0) for x in (0.42, 0.94)], [rod((0.42, y, 0.545), (0.94, y, 0.545), 0.017, 'b', W, n=8) for y in (0.28, 0.56, 0.84, 1.12, 1.4)],
    # Desk, shelf with books, pinned papers.
    box(1.94, 0.04, 0.6, 0, 0.72, -0.2, 'b', 'woodx', r=0), box(1.94, 0.03, 0.2, 0, 1.12, -0.4, 'b', 'woodx', r=0), box(0.4, 0.62, 0.5, 0.74, 0.08, -0.22, 'b', W, r=0), [box(0.36, 0.17, 0.02, 0.74, 0.11 + i * 0.2, 0.035, 'b', 'woodx', r=0) for i in range(3)], [ball(0.013, 0.013, 0.013, 0.74, 0.19 + i * 0.2, 0.05, 'c', None, n=8) for i in range(3)],
    [box(t, h, 0.15, -0.88 + i * 0.05, 1.15, -0.4, c, L, r=0) for i, (t, h, c) in enumerate(((0.045, 0.22, 'a'), (0.04, 0.19, 'd'), (0.045, 0.23, 'd'), (0.04, 0.2, 'a'), (0.045, 0.18, 'd')))], [box(w, h, 0.006, x, y, -0.492, c, L, r=0, e=[0, 0, t]) for x, y, w, h, c, t in ((-0.7, 0.86, 0.16, 0.2, 'd', 3), (-0.45, 0.83, 0.2, 0.15, 'a', -2), (-0.2, 0.87, 0.14, 0.18, 'd', -4))],
    layers(0.9, 1.9, 1.52, True)], 'seat', back=True, seats=[{'p': [0.05, 1.8, 0], 'pose': 'lie', 'ry': 90}], surfaces=[top(1.3, 0.42, 0.76, -0.26, -0.16), top(0.9, 0.16, 1.15, 0.2, -0.4)], under=True, mat=BM, styles=ALL)

# ---- Work corner ----
S.of('modern', 'dorm-wood'); WM = {'a': W, 'b': M, 'c': L, 'd': L}
S.add('dorm-hutch-desk', 'Desk with a hutch', 'table', [
    box(1.2, 0.035, 0.58, 0, 0.72, 0, 'a', 'woodx', r=0.008), [box(0.045, 0.72, 0.045, s * 0.565, 0, z, 'a', W, r=0.008) for s in (-1, 1) for z in (-0.255, 0.255)], box(1.1, 0.1, 0.02, 0, 0.62, -0.25, 'a', 'woodx', r=0.005), box(1.1, 0.09, 0.02, 0, 0.625, 0.25, 'a', 'woodx', r=0.005), box(0.4, 0.075, 0.012, 0, 0.632, 0.264, 'a', 'woodx', r=0.004), rod((-0.05, 0.67, 0.28), (0.05, 0.67, 0.28), 0.006, 'b', M, n=6),
    [box(0.025, 0.72, 0.22, s * 0.585, 0.755, -0.18, 'a', W, r=0.005) for s in (-1, 1)], box(1.2, 0.025, 0.23, 0, 1.475, -0.18, 'a', 'woodx', r=0.006), box(1.15, 0.022, 0.21, 0, 1.17, -0.18, 'a', 'woodx', r=0.005), box(0.022, 0.29, 0.2, 0.16, 1.19, -0.18, 'a', W, r=0.004), box(1.15, 0.39, 0.012, 0, 0.77, -0.28, 'c', L, r=0),
    books(-0.55, 1.192, -0.18, 0.36, 'cdcd', 1, 0.24, 0.16, L), pile(0.36, 1.192, -0.18, 'cd', 0.24, 0.16, pages='d'), [box(w, h, 0.006, x, y, -0.27, 'd', L, r=0, e=[0, 0, t]) for x, y, w, h, t in ((-0.4, 0.86, 0.13, 0.16, 3), (-0.2, 0.92, 0.1, 0.12, -4), (0.42, 0.88, 0.16, 0.12, 2))], [box(w * 0.8, h * 0.62, 0.004, x, y, -0.265, 'c', L, r=0, e=[0, 0, t]) for x, y, w, h, t in ((-0.4, 0.9, 0.13, 0.16, 3), (0.42, 0.905, 0.16, 0.12, 2))],
    cyl(0.04, 0.1, 0.46, 0.755, -0.08, 'b', M, n=16), [rod((0.46 + a * 0.012, 0.78, -0.08), (0.46 + a * 0.035, 0.93, -0.08 + b * 0.02), 0.005, 'a', W, n=5) for a, b in ((-1, 0), (0, 1), (1, -1))]],
      'read', back=True, under=True, surfaces=[top(0.94, 0.34, 0.755, -0.08, 0.09), top(1.1, 0.2, 1.5, 0, -0.18)], mat=WM, styles='soft thrifted quiet')
S.add('dorm-desk-chair', 'Desk chair on wheels', 'rest', [
    [[rod((0, 0.09, 0), (math.sin(a) * 0.25, 0.06, math.cos(a) * 0.25), 0.017, 'b', M, 0.013, n=8), ball(0.026, 0.026, 0.026, math.sin(a) * 0.25, 0, math.cos(a) * 0.25, 'b', M, n=8)] for a in [i * 1.2566 + 0.3 for i in range(5)]], cyl(0.022, 0.32, 0, 0.08, 0, 'b', M, n=12), cyl(0.12, 0.02, 0, 0.39, 0, 'b', M, n=16),
    puff(0.48, 0.1, 0.46, 0, 0.4, 0.01, 'c', 'boucle', 5, 3.2, 0.004, 8), arch(0.44, 0.42, 0.03, 0, 0.5, -0.215, 'a', W, rise=0.5, n=18, e=[-7, 0, 0]), back(0.38, 0.33, 0.08, 0, 0.55, -0.175, 'c', 'boucle', 4.5, 2.6, 0.003, 7, -8), [rod((s * 0.09, 0.4, -0.15), (s * 0.09, 0.62, -0.22), 0.012, 'b', M, n=8) for s in (-1, 1)]],
      'seat', tuck=True, seats=sit(0, y=0.49, z=0.05), mat={**WM, 'c': 'boucle'}, styles='soft quiet thrifted')
S.add('dorm-clip-lamp', 'Clip lamp', 'light', [cyl(0.075, 0.022, 0, 0, 0, 'b', M, r=0.006, n=20), tube(0.0075, [[0, 0.02, 0], [0.0, 0.17, -0.045], [0.0, 0.31, -0.03], [0, 0.36, 0.03]], 'b', M, n=8), lathe([[0.016, 0.1], [0.028, 0.1], [0.04, 0.07], [0.074, 0.0], [0.07, 0.0], [0.034, 0.062]], 0, 0.3, 0.05, 'c', G, 22, 1, e=[38, 0, 0]), glow([ball(0.03, 0.03, 0.03, 0, 0.3, 0.075, '#fff0cf', None, n=12)])], 'lamp', 'small', light={'y': 0.32, 'r': 2.6}, mat={'b': M, 'c': G}, styles='soft thrifted quiet')

# ---- Kitchen corner and carts ----
S.of('soft', 'dorm-metal'); EM = {'a': G, 'b': M, 'c': G, 'd': L}
S.add('dorm-mini-fridge', 'Mini fridge with a microwave', 'kitchen', [
    [box(0.02, 0.78, 0.5, s * 0.25, 0.05, -0.02, 'a', G, r=0) for s in (-1, 1)], [box(0.52, 0.025, 0.5, 0, y, -0.02, 'a', G, r=0.006) for y in (0.05, 0.82)], box(0.48, 0.76, 0.015, 0, 0.06, -0.26, 'd', L, r=0), box(0.46, 0.05, 0.4, 0, 0, -0.03, 'b', M, r=0), group('glow', [box(0.44, 0.7, 0.006, 0, 0.09, -0.245, '#fbf6e8', None, r=0)]),
    [box(0.47, 0.01, 0.38, 0, y, -0.06, 'd', L, r=0) for y in (0.32, 0.57)], [cyl(0.032, 0.13, x, 0.33, 0.02, c, G, n=10) for x, c in ((-0.15, 'c'), (-0.07, 'c'), (0.01, 'a'))], box(0.14, 0.1, 0.2, 0.13, 0.33, 0, 'c', G, r=0.012), [ball(0.036, 0.036, 0.036, x, 0.58, 0.02, 'c', G, n=9) for x in (-0.14, -0.06, 0.02)], box(0.16, 0.13, 0.18, 0.13, 0.08, 0.0, 'c', G, r=0.012),
    group('door', [puff(0.52, 0.78, 0.07, 0, 0.055, 0.262, 'a', G, 9, 9, 0, 6), box(0.02, 0.26, 0.024, 0.2, 0.46, 0.312, 'b', M, r=0.008), box(0.1, 0.02, 0.008, -0.16, 0.76, 0.3, 'b', M, r=0.003), box(0.08, 0.1, 0.004, -0.06, 0.5, 0.3, 'd', L, r=0, e=[0, 0, 6]), box(0.06, 0.055, 0.004, -0.06, 0.53, 0.303, 'c', G, r=0, e=[0, 0, 6])]),
    # Microwave.
    box(0.46, 0.25, 0.34, 0, 0.855, -0.05, 'c', G, r=0.018), [cyl(0.014, 0.012, s * 0.18, 0.844, z, 'b', M, n=8) for s in (-1, 1) for z in (-0.17, 0.07)], box(0.3, 0.17, 0.01, -0.06, 0.895, 0.122, '#45413e', G, r=0.004), [cyl(0.02, 0.014, 0.17, y, 0.128, 'b', M, n=14, e=[90, 0, 0]) for y in (0.92, 0.99)], box(0.012, 0.17, 0.016, 0.105, 0.895, 0.13, 'b', M, r=0.004)],
      'open', back=True, hinge={'door': {'axis': 'y', 'to': -105, 'at': [-0.255, 0, 0.24]}}, surfaces=[top(0.44, 0.3, 1.105, 0, -0.05)], mat=EM, styles=ALL + ' retro')
def tray(y): return [box(0.44, 0.012, 0.32, 0, y, 0, 'a', G, r=0), [box(0.44, 0.075, 0.01, 0, y, s * 0.16, 'a', G, r=0) for s in (-1, 1)], [box(0.01, 0.075, 0.32, s * 0.215, y, 0, 'a', G, r=0) for s in (-1, 1)]]
S.add('dorm-rolling-cart', 'Rolling cart', 'storage', [[tray(y) for y in (0.12, 0.42, 0.72)], [rod((s * 0.205, 0.05, z), (s * 0.205, 0.86 if z < 0 else 0.8, z), 0.011, 'a', G, n=8) for s in (-1, 1) for z in (-0.15, 0.15)], [ball(0.024, 0.024, 0.024, s * 0.205, 0, z, 'b', M, n=8) for s in (-1, 1) for z in (-0.15, 0.15)], rod((-0.205, 0.86, -0.15), (0.205, 0.86, -0.15), 0.011, 'a', G, n=8),
    # Snacks, tea and skin care.
    [box(w, h, 0.09, x, 0.132, z, c, f, r=0.008) for x, z, w, h, c, f in ((-0.12, 0.04, 0.13, 0.19, 'c', G), (0.02, -0.03, 0.11, 0.16, 'd', L), (0.13, 0.04, 0.1, 0.2, 'c', G))], [cyl(0.04, h, x, 0.432, z, c, G, n=14) for x, z, h, c in ((-0.13, 0.05, 0.12, 'c'), (-0.03, 0.04, 0.15, 'c'))], [cyl(0.03, 0.014, x, 0.432 + h, z, 'b', M, n=12) for x, z, h in ((-0.13, 0.05, 0.12), (-0.03, 0.04, 0.15))], puff(0.16, 0.1, 0.2, 0.11, 0.432, 0, 'd', L, 5, 3, 0.004, 5),
    [cyl(0.026, h, x, 0.732, z, c, G, n=12) for x, z, h, c in ((-0.15, 0.06, 0.11, 'c'), (-0.09, -0.03, 0.15, 'c'))], puff(0.13, 0.07, 0.13, 0.12, 0.732, -0.06, 'd', L, 3, 2.6, 0.003, 5)], 'wobble', surfaces=[top(0.24, 0.12, 0.732, 0.06, 0.08)], mat=EM, styles=ALL + ' quiet')
S.add('dorm-shower-caddy', 'Shower caddy', 'small', [box(0.28, 0.012, 0.17, 0, 0, 0, 'a', G, r=0.004), [box(0.28, 0.1, 0.008, 0, 0, s * 0.082, 'a', G, r=0.003) for s in (-1, 1)], [box(0.008, 0.1, 0.17, s * 0.138, 0, 0, 'a', G, r=0.003) for s in (-1, 1)], tube(0.008, [[-0.136, 0.08, 0], [-0.13, 0.27, 0], [-0.07, 0.33, 0], [0.07, 0.33, 0], [0.13, 0.27, 0], [0.136, 0.08, 0]], 'b', M, n=16), cyl(0.034, 0.17, -0.085, 0.012, 0.02, 'c', G, n=14), cyl(0.012, 0.03, -0.085, 0.182, 0.02, 'b', M, n=8), box(0.03, 0.01, 0.014, -0.085, 0.21, 0.03, 'b', M, r=0.003), box(0.06, 0.15, 0.04, -0.005, 0.012, 0.03, 'c', G, r=0.012), puff(0.11, 0.11, 0.1, 0.075, 0.07, -0.01, 'd', L, 2.2, 2.2, 0.016, 7), puff(0.24, 0.08, 0.05, 0, 0.06, -0.05, 'd', L, 5, 2.4, 0.004, 6)], 'wobble', 'small', mat=EM, styles=ALL)
S.add('dorm-cup-set', 'Water bottle and coffee', 'small', [lathe([[0, 0], [0.036, 0], [0.038, 0.01], [0.038, 0.17], [0.024, 0.2], [0.022, 0.21]], -0.055, 0, 0, 'a', G, 20), cyl(0.027, 0.04, -0.055, 0.205, 0, 'b', M, n=16), ring(0.02, 0.005, -0.055, 0.262, 0, 'b', M, n=14), lathe([[0, 0], [0.034, 0], [0.047, 0.1], [0.044, 0.1], [0.032, 0.01]], 0.06, 0, 0.01, 'c', G, 20), disc(0.0435, 0.06, 0.086, 0.01, '#8a5f43', G, n=18), ring(0.024, 0.006, 0.115, 0.055, 0.01, 'c', G, n=14)], 'eat', 'small', mat=EM, styles=ALL)

# ---- Storage and floor ----
S.of('soft', 'dorm-cloth'); CM = {'a': L, 'b': 'leather', 'c': L, 'd': L}
S.add('dorm-laundry-basket', 'Laundry basket', 'fun', [lathe([[0, 0], [0.18, 0], [0.19, 0.02], [0.215, 0.44], [0.205, 0.45], [0.19, 0.4], [0.17, 0.03]], 0, 0, 0, 'a', 'cane', 26), ring(0.21, 0.011, 0, 0.445, 0, 'b', 'leather', e=[90, 0, 0], n=26), [tube(0.012, [[s * 0.215, 0.34, -0.06], [s * 0.245, 0.4, 0], [s * 0.215, 0.34, 0.06]], 'b', 'leather', n=8) for s in (-1, 1)], puff(0.36, 0.2, 0.35, 0, 0.33, 0, 'd', L, 2.4, 2.4, 0.03, 8), puff(0.24, 0.13, 0.26, 0.06, 0.44, 0.03, 'c', L, 2.6, 2.2, 0.03, 8), drape(0.15, [[-0.05, 0.5, 0.08], [-0.08, 0.485, 0.19], [-0.085, 0.4, 0.232], [-0.085, 0.24, 0.225]], 'c', L, 0.014, 0.016, 12)], 'wobble', mat={**CM, 'a': 'cane'}, styles=ALL + ' quiet')
def shoe(x, y, z, c): return [puff(0.085, 0.07, 0.24, x, y, z, c, L, 4, 2.4, 0, 3), box(0.088, 0.022, 0.25, x, y, z, 'd', L, r=0), puff(0.075, 0.075, 0.12, x, y + 0.03, z - 0.055, c, L, 3, 3, 0, 3)]
S.add('dorm-shoe-rack', 'Slim shoe rack', 'storage', [[tube(0.011, [[s * 0.42, 0.0, -0.13], [s * 0.42, 0.5, -0.13], [s * 0.42, 0.5, 0.13], [s * 0.42, 0.0, 0.13]], 'b', 'leather', n=8) for s in (-1, 1)], [rod((-0.42, y, z), (0.42, y, z), 0.008, 'b', 'leather', n=6) for y in (0.1, 0.3) for z in (-0.1, 0, 0.1)], box(0.86, 0.03, 0.28, 0, 0.5, 0, 'b', 'leather', r=0.008),
    [shoe(x + s * 0.05, y, 0.0, c) for x, y, c in ((-0.27, 0.108, 'a'), (0.0, 0.108, 'c'), (0.27, 0.108, 'a'), (-0.14, 0.308, 'c'), (0.18, 0.308, 'a')) for s in (-1, 1)]], 'wobble', back=True, surfaces=[top(0.78, 0.22, 0.53)], mat=CM, styles=ALL)
S.add('dorm-floor-pouf', 'Floor pouf', 'rest', [puff(0.62, 0.36, 0.62, 0, 0, 0, 'a', 'boucle', 2.6, 3, 0.012, 12), puff(0.1, 0.03, 0.1, 0, 0.345, 0, 'b', 'leather', 2, 2.4, 0, 6), tube(0.013, [[0.305, 0.2, -0.07], [0.345, 0.225, 0], [0.305, 0.2, 0.07]], 'b', 'leather', n=8)], 'seat', seats=sit(0, y=0.35, z=0.02), mat={'a': 'boucle', 'b': 'leather'}, styles=ALL + ' quiet')
S.add('dorm-backpack', 'Backpack', 'small', [puff(0.32, 0.42, 0.17, 0, 0, -0.02, 'a', L, 5, 3, 0.004, 9), puff(0.26, 0.2, 0.09, 0, 0.03, 0.075, 'a', L, 5, 3, 0.003, 7), box(0.25, 0.008, 0.095, 0, 0.18, 0.072, 'b', 'leather', r=0.003), tube(0.01, [[-0.05, 0.4, -0.02], [-0.035, 0.46, -0.02], [0.035, 0.46, -0.02], [0.05, 0.4, -0.02]], 'b', 'leather', n=10), [box(0.024, 0.13, 0.008, s * 0.07, 0.24, 0.07, 'b', 'leather', r=0.003, e=[-10, 0, 0]) for s in (-1, 1)], [tube(0.014, [[s * 0.09, 0.37, -0.09], [s * 0.14, 0.27, -0.12], [s * 0.14, 0.08, -0.105]], 'c', L, n=8) for s in (-1, 1)], puff(0.05, 0.075, 0.03, 0.09, 0.09, 0.13, 'c', L, 2.2, 2.2, 0, 6), tube(0.004, [[0.09, 0.16, 0.128], [0.08, 0.19, 0.115]], 'b', 'leather', n=3)], 'wobble', 'small', mat=CM, styles=ALL)
S.add('dorm-door-hooks', 'Hooks with coat and bag', 'wall', [box(0.92, 0.07, 0.022, 0, 0.45, 0.011, 'b', 'leather', r=0.006), [rod((x, 0.475, 0.02), (x, 0.5, 0.085), 0.011, 'b', 'leather', n=8) for x in (-0.36, -0.12, 0.12, 0.36)],
    # A coat on the left, a canvas bag in the middle, a cap at the right.
    puff(0.38, 0.92, 0.11, -0.26, -0.5, 0.075, 'a', L, 6, 5, 0.008, 7), [back(0.12, 0.62, 0.1, -0.26 + s * 0.2, -0.24, 0.075, 'a', L, 4, 3, 0.004, 4, 0, 0, s * 7) for s in (-1, 1)], [flat('half', 0.17, 0.2, 0.014, -0.26 + s * 0.06, 0.32, 0.135, 'a', L, n=8, e=[0, 0, s * 62]) for s in (-1, 1)], puff(0.4, 0.05, 0.13, -0.26, -0.05, 0.073, 'c', L, 6, 3, 0.002, 4), [ball(0.012, 0.012, 0.006, -0.2, y, 0.128, 'b', 'leather', n=8) for y in (-0.3, -0.18, 0.08, 0.2)],
    puff(0.34, 0.36, 0.08, 0.14, -0.24, 0.05, 'd', L, 7, 4, 0.004, 5), [tube(0.009, [[0.05, 0.1, z], [0.12, 0.48, 0.06], [0.23, 0.1, z]], 'd', L, n=8) for z in (0.03, 0.07)], flat('leaf', 0.09, 0.18, 0.006, 0.14, -0.08, 0.093, 'c', L, n=8, e=[0, 0, -20]),
    puff(0.2, 0.16, 0.14, 0.38, 0.3, 0.085, 'c', L, 2.4, 2.4, 0.004, 5), puff(0.17, 0.02, 0.1, 0.38, 0.3, 0.15, 'c', L, 2.4, 2.4, 0, 4, e=[18, 0, 0])], 'wobble', 'wall', mat=CM, styles=ALL)
S.of('soft', 'dorm-rug')
S.add('dorm-fluffy-rug', 'Small fluffy rug', 'rug', [puff(1.76, 0.05, 1.2, 0, 0, 0, 'b', P, 2.7, 6, 0.014, 9), puff(1.6, 0.075, 1.04, 0, 0, 0, 'a', P, 2.6, 5, 0.016, 13)], 'wobble', 'rug', mat={'a': P, 'b': P}, styles=ALL + ' quiet')

# ---- On the walls ----
S.of('thrifted', 'dorm-paper'); PM = dict.fromkeys('abcd', L)
def photo(x, y, z, k, w=0.13, t=0):
    """An instant print with a white edge; its middle is x, y. Hills, a sea or a leaf in flat pieces."""
    h = w * 1.2; u = w * 0.84; v = h * 0.7; r = math.radians(t); mid = w * 0.09; a, b = ('ac', 'bc', 'cb', 'ba')[k % 4]
    def bit(bw, bh, dy, dz, c, dx=0): return box(bw, bh, 0.004, x + dx * math.cos(r) - dy * math.sin(r), y + dx * math.sin(r) + dy * math.cos(r) - bh / 2, z + dz, c, L, r=0, **({'e': [0, 0, t]} if t else {}))
    return [bit(w, h, 0, 0, 'd'), bit(u, v, mid, 0.003, a), bit(u, v * 0.34, mid - v * 0.33, 0.005, b), flat('half' if k % 2 else 'leaf', w * 0.3, w * 0.4, 0.003, x + w * 0.1, y + mid - (w * 0.12 if k % 2 else 0.0), z + 0.0075, 'd', L, n=6)]
S.add('dorm-cork-board', 'Pinboard with photos and tickets', 'wall', [box(1.1, 0.76, 0.016, 0, -0.38, 0.008, 'c', L, r=0), [box(0.03, 0.76, 0.03, s * 0.535, -0.38, 0.015, 'd', L, r=0.004) for s in (-1, 1)], [box(1.1, 0.03, 0.03, 0, y, 0.015, 'd', L, r=0.004) for y in (-0.38, 0.35)],
    [photo(x, y, 0.02, k, w, t) for x, y, k, w, t in ((-0.38, 0.19, 0, 0.17, 4), (-0.17, 0.17, 1, 0.16, -5), (-0.36, -0.1, 3, 0.16, -3), (0.1, -0.13, 2, 0.19, 3), (0.41, 0.2, 1, 0.15, -4))],
    # Ticket stubs and a note.
    [box(w, h, 0.004, x, y, 0.02, c, L, r=0, e=[0, 0, t]) for x, y, w, h, c, t in ((0.12, 0.17, 0.2, 0.085, 'a', 7), (0.17, 0.07, 0.2, 0.085, 'b', -5), (-0.16, -0.2, 0.17, 0.08, 'a', 5), (0.36, -0.24, 0.17, 0.2, 'd', -3))], [box(0.004, 0.075, 0.003, x, y, 0.023, 'd', L, r=0, e=[0, 0, t]) for x, y, t in ((0.17, 0.176, 7), (0.22, 0.072, -5), (-0.12, -0.196, 5))], [box(w, 0.008, 0.003, 0.36, y, 0.023, 'b', L, r=0, e=[0, 0, -3]) for y, w in ((-0.09, 0.11), (-0.13, 0.12), (-0.17, 0.08))],
    [ball(0.011, 0.011, 0.011, x, y, 0.028, 'a', L, n=8) for x, y in ((-0.38, 0.28), (-0.16, 0.255), (-0.36, -0.02), (0.1, -0.03), (0.41, 0.28), (0.13, 0.235), (0.17, 0.135), (-0.16, -0.14), (0.36, -0.06))]], 'wobble', 'wall', mat=PM, styles=ALL)
def rays(n, r0, r1, y, z, c, w): return [box(w, r1 - r0, 0.005, math.sin(a) * (r0 + r1) / 2, y + math.cos(a) * (r0 + r1) / 2 - (r1 - r0) / 2, z, c, L, r=0, e=[0, 0, -math.degrees(a)]) for a in [math.radians(-78 + i * 156 / (n - 1)) for i in range(n)]]
S.add('dorm-tapestry', 'Sunrise tapestry', 'wall', [move([drape(1.56, [[0, 0.66, 0.036], [0, 0.3, 0.031], [0, -0.1, 0.033], [0, -0.56, 0.04]], 'd', L, 0.012, 0.007, 34), rod((-0.84, 0.665, 0.036), (0.84, 0.665, 0.036), 0.014, 'b', L, n=10),
    disc(0.21, 0, 0.09, 0.054, 'a', L, wall=True), rays(13, 0.26, 0.42, 0.09, 0.054, 'c', 0.022),
    [flat('half', w, h * 2, 0.008, x, y, z, c, L, n=16) for w, h, x, y, z, c in ((1.0, 0.34, -0.24, -0.4, 0.06, 'c'), (0.92, 0.26, 0.28, -0.4, 0.066, 'b'), (0.62, 0.14, -0.12, -0.4, 0.072, 'a'))], box(1.44, 0.07, 0.006, 0, -0.46, 0.056, 'b', L, r=0), box(1.44, 0.014, 0.006, 0, -0.5, 0.056, 'a', L, r=0), [flat('leaf', 0.035, 0.1, 0.004, s * (0.5 + i * 0.09), 0.34 + (i % 2) * 0.1, 0.052, 'b', L, n=6, e=[0, 0, -s * (20 + i * 24)]) for s in (-1, 1) for i in range(3)],
    [rod((-0.75 + i * 0.0625, -0.56, 0.036), (-0.75 + i * 0.0625, -0.665, 0.036), 0.007, 'c' if i % 2 else 'd', L, 0.011, n=4) for i in range(25)]], z=0.025)], 'wobble', 'wall', mat=PM, styles='soft boho seventies modern')
def paper(w, h, x, y, bg='d'): return [box(w, h, 0.006, x, y - h / 2, 0.006, bg, L, r=0), [box(0.022, 0.03, 0.012, x + s * w * 0.36, y + h / 2 - 0.018, 0.008, 'b', L, r=0.002) for s in (-1, 1)]]
S.add('dorm-poster-set', 'Set of five posters', 'wall', [
    paper(0.5, 0.68, -0.5, 0.05), disc(0.13, -0.44, 0.14, 0.012, 'a', L, wall=True), flat('half', 0.4, 0.36, 0.005, -0.52, -0.2, 0.014, 'b', L, n=14), flat('half', 0.26, 0.2, 0.005, -0.38, -0.2, 0.018, 'c', L, n=14),
    paper(0.4, 0.42, 0.0, 0.25, 'b'), [ring(0.14 - i * 0.045, 0.008, 0, 0.22, 0.014, 'd', L, 180, n=12) for i in range(3)],
    paper(0.4, 0.5, 0.0, -0.25), tube(0.006, [[0.0, -0.44, 0.014], [0.01, -0.3, 0.014], [-0.01, -0.12, 0.014]], 'b', L, n=8), [flat('leaf', 0.07, 0.15, 0.004, s * 0.06, y, 0.015, c, L, n=8, e=[0, 0, -s * 50]) for s, y, c in ((-1, -0.33, 'b'), (1, -0.27, 'c'), (-1, -0.2, 'c'), (1, -0.15, 'b'))],
    paper(0.46, 0.56, 0.49, 0.17, 'c'), [box(0.3 - abs(i - 2) * 0.05, 0.05, 0.005, 0.49 + (i % 2) * 0.03 - 0.015, 0.0 + i * 0.075, 0.012, ('a', 'd', 'b', 'd', 'a')[i], L, r=0) for i in range(5)],
    paper(0.46, 0.3, 0.49, -0.29), box(0.38, 0.1, 0.005, 0.49, -0.41, 0.012, 'b', L, r=0), flat('half', 0.17, 0.17, 0.005, 0.53, -0.31, 0.013, 'a', L, n=12)], 'wobble', 'wall', mat=PM, styles=ALL + ' boho')
def sag(x, i): return 0.27 - i * 0.28 - 0.13 * abs(math.sin((x + 0.95) / 0.95 * math.pi))
S.add('dorm-photo-lights', 'Fairy lights with photos', 'light', [
    [rod((-0.95 + j * 0.095, sag(-0.95 + j * 0.095, i), 0.03), (-0.855 + j * 0.095, sag(-0.855 + j * 0.095, i), 0.03), 0.004, 'b', L, n=4) for i in (0, 1) for j in range(20)], [ball(0.012, 0.012, 0.012, -0.95 + j * 0.95, 0.258 - i * 0.28, 0.02, 'b', L, n=5) for i in (0, 1) for j in range(3)],
    glow([ball(0.017, 0.02, 0.017, x, sag(x, i) - 0.036, 0.034, '#ffe2a0', None, n=4) for i in (0, 1) for x in [-0.9 + j * 0.12 for j in range(16)]]),
    [[photo(x, sag(x, i) - 0.1, 0.02, k, 0.115, t), box(0.012, 0.035, 0.014, x, sag(x, i) - 0.03, 0.026, 'c', L, r=0)] for x, i, k, t in ((-0.72, 0, 0, 3), (-0.38, 0, 1, -4), (0.24, 0, 2, 4), (0.6, 0, 3, -3), (-0.58, 1, 2, -3), (-0.2, 1, 3, 4), (0.42, 1, 0, -4), (0.76, 1, 1, 3))]], 'lamp', 'wall', light={'y': 0, 'r': 2.8}, mat=PM, styles='soft modern boho')
S.of('soft', 'dorm-wood')
VINE = ((0.07, 0.0, 0.03), (0.12, -0.08, 0.05), (0.13, -0.17, 0.06), (0.16, -0.24, 0.07), (0.15, -0.31, 0.07), (-0.06, 0.02, 0.04), (-0.1, -0.05, 0.07), (0.02, -0.01, 0.06), (0.03, -0.1, 0.085), (0.03, -0.2, 0.085), (0.03, -0.27, 0.08), (0.0, 0.04, 0.0), (0.05, 0.05, -0.02), (-0.04, 0.0, -0.03))
S.add('dorm-wall-shelf', 'Shelf with books and a plant', 'wall', [box(0.92, 0.03, 0.2, 0, -0.18, 0.1, 'a', 'woodx', r=0.006), [tube(0.008, [[s * 0.34, -0.3, 0.012], [s * 0.34, -0.19, 0.012], [s * 0.34, -0.187, 0.17]], 'b', M, n=8) for s in (-1, 1)], books(-0.42, -0.15, 0.1, 0.3, 'cdcd', 2, 0.24, 0.15, L), box(0.2, 0.03, 0.15, 0.0, -0.15, 0.1, 'c', L, r=0.003), box(0.17, 0.026, 0.14, 0.0, -0.12, 0.1, 'd', L, r=0.003),
    lathe([[0, 0], [0.05, 0], [0.066, 0.1], [0.06, 0.105], [0.05, 0.02]], 0.31, -0.15, 0.1, 'd', L, 18), [tube(0.004, [[0.31, -0.05, 0.1], [0.31 + dx * 0.5, 0.02, 0.1 + dz * 0.5], [0.31 + dx, y, 0.1 + dz]], '#7f9667', None, n=5, g='sway') for dx, dz, y in ((0.13, 0.05, -0.12), (0.16, 0.07, -0.26), (-0.1, 0.07, 0.0), (0.03, 0.08, -0.22))], [ball(0.034, 0.045, 0.008, 0.31 + dx, y, 0.1 + dz, '#7f9667' if i % 2 else '#95a97c', None, n=5, e=[20, i * 50, (i * 37) % 60 - 30], g='sway') for i, (dx, y, dz) in enumerate(VINE)]], 'read', 'wall', surfaces=[top(0.2, 0.14, -0.094, 0.0, 0.1)], mat=WM, styles=ALL + ' quiet')

# ---- Small things ----
S.of('modern', 'dorm-metal')
S.add('dorm-study-set', 'Laptop and headphones', 'fun', [box(0.34, 0.014, 0.235, -0.07, 0, 0.03, 'a', M, r=0.006), box(0.29, 0.003, 0.1, -0.07, 0.013, 0.0, 'c', L, r=0), box(0.09, 0.003, 0.055, -0.07, 0.013, 0.1, 'd', L, r=0), box(0.34, 0.225, 0.01, -0.07, 0.01, -0.112, 'a', M, r=0.005, e=[-14, 0, 0]), box(0.31, 0.19, 0.004, -0.07, 0.03, -0.103, 'screen', None, r=0, g='screen', e=[-14, 0, 0]),
    ring(0.078, 0.009, 0.215, 0.018, 0.03, 'c', L, 200, n=18, e=[-90, 0, -10]), [puff(0.07, 0.035, 0.08, 0.215 + s * 0.078, 0.0, 0.045, 'c', L, 2.6, 2.8, 0, 7) for s in (-1, 1)]], 'tv', 'small', mat={'a': M, 'c': L, 'd': L}, styles=ALL + ' soft')
S.of('thrifted', 'dorm-paper')
S.add('dorm-textbooks', 'Stack of textbooks', 'small', [pile(0, 0, 0, 'abca', 0.27, 0.2, (0.05, 0.035, 0.045, 0.03), (3, -7, 5, -12), pages='d'), [box(0.006, 0.02, 0.05, 0.1, y, 0.1, c, L, r=0) for y, c in ((0.045, 'c'), (0.09, 'a'))], tube(0.005, [[-0.07, 0.166, 0.03], [0.05, 0.167, -0.02]], 'c', L, n=4)], 'read', 'small', surfaces=[top(0.14, 0.12, 0.16)], mat=PM, styles='modern soft')
if __name__ == '__main__': S.write()
