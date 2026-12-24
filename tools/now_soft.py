"""Soft modern: cream, mushroom, butter and sage; round, low and calm."""
from nowkit import *

# main, legs or frame, accent, extra
COLORS = {
    'soft-seat': [['#f2e8d8', '#d3ac7e', '#f0d892', '#b4bf9f'], ['#cdbba6', '#d3ac7e', '#f5ecdd', '#f0d892'], ['#f1dc9f', '#d3ac7e', '#f5ecdd', '#cdbba6'], ['#b4bf9f', '#d3ac7e', '#f5ecdd', '#f0d892'], ['#6a4637', '#8a5a3c', '#f2e8d8', '#e3b9a4'], ['#d2a084', '#c79a6a', '#f5ecdd', '#b4bf9f'], ['#6d4358', '#8a5a3c', '#e9d3cc', '#f0d892']],
    'soft-case': [['#d9b48a', '#d9b48a', '#f2e8d8', '#e6dac8'], ['#f3ebde', '#d3ac7e', '#d3ac7e', '#e6dac8'], ['#8a5a3c', '#8a5a3c', '#d9b98e', '#efe4d3'], ['#c3cbb1', '#d3ac7e', '#f2e8d8', '#e6dac8'], ['#f1dfae', '#d3ac7e', '#f7efe2', '#e6dac8'], ['#c9b8a5', '#a97a52', '#f2e8d8', '#efe4d3']],
    'soft-table': [['#e4d8c6', '#e4d8c6', '#d3ac7e', '#f2e8d8'], ['#d9b48a', '#d9b48a', '#f2e8d8', '#e4d8c6'], ['#f3ebde', '#cdbba6', '#d3ac7e', '#f0d892'], ['#8a5a3c', '#8a5a3c', '#d9b98e', '#e4d8c6'], ['#b9c2a6', '#b9c2a6', '#d3ac7e', '#f2e8d8'], ['#c8b3a0', '#6a4637', '#d3ac7e', '#f2e8d8']],
    'soft-lamp': [['#fff0d2', '#f0e4d0', '#d3ac7e', '#cdbba6'], ['#ffe6b4', '#e9cf8a', '#cda75f', '#f2e8d8'], ['#fbe3d2', '#d2a084', '#cda75f', '#f2e8d8'], ['#f4efd9', '#b4bf9f', '#cda75f', '#f2e8d8'], ['#fff0d2', '#6a4637', '#cda75f', '#cdbba6'], ['#fff4e0', '#cfd4d6', '#cfd4d6', '#f2e8d8']],
    'soft-rug': [['#cdbba6', '#f5ecdd', '#f0d892', '#b4bf9f'], ['#b4bf9f', '#f5ecdd', '#e4d8c6', '#f0d892'], ['#e6c66f', '#f5ecdd', '#cdbba6', '#d2a084'], ['#7a5341', '#f5ecdd', '#cdbba6', '#f0d892'], ['#d2a084', '#f5ecdd', '#f0d892', '#cdbba6'], ['#a5bdc0', '#f5ecdd', '#cdbba6', '#f0d892']],
    'soft-art': [['#cdb299', '#d3ac7e', '#e9cd80', '#a9b592'], ['#b4bf9f', '#d3ac7e', '#6a4637', '#f0d892'], ['#d2a084', '#f3ebde', '#e9cd80', '#8f6a58'], ['#6a4637', '#8a5a3c', '#d2a084', '#cdb299'], ['#e9cd80', '#d3ac7e', '#d2a084', '#b9a896']],
    'soft-clay': [['#efe4d3', '#d3ac7e', '#cdbba6', '#f0d892'], ['#d6c3ae', '#d3ac7e', '#efe4d3', '#b4bf9f'], ['#f0d892', '#d3ac7e', '#f5ecdd', '#d2a084'], ['#b4bf9f', '#d3ac7e', '#f5ecdd', '#6a4637'], ['#6a4637', '#8a5a3c', '#e3b9a4', '#efe4d3'], ['#d2a084', '#d3ac7e', '#efe4d3', '#f0d892']],
    'soft-pot': [['#efe4d3', '#7f8f63', '#a3b083', '#8b6a50'], ['#d2a084', '#7f8f63', '#a3b083', '#8b6a50'], ['#cdbba6', '#6f8460', '#9dae86', '#8b6a50'], ['#6a4637', '#7f8f63', '#a9b48a', '#8b6a50'], ['#f0d892', '#6f8460', '#a3b083', '#8b6a50']],
}
BO, LI = 'boucle', 'linen'


def build():
    T = thing
    T('sm-puff-sofa', 'Puffy sofa', 'rest', 'soft quiet', 'floor', [2.2, 0.82, 1.0], 'soft-seat', [
        box(1.7, 0.18, 0.84, 0, 0.07, 0, 'a', BO, r=0.02), cyl(0.045, 0.08, 0.92, 0, 0.36, 'b', 'woody', n=10, mir='xz'),
        box(0.8, 0.2, 0.74, 0.4, 0.25, 0.1, 'a', BO, r=0.05, mir='x'), box(0.57, 0.44, 0.28, -0.55, 0.36, -0.32, 'a', BO, r=0.135, e=[-9, 0, 0], rep=[3, 0.55, 0, 0]),
        box(0.3, 0.52, 0.98, 0.94, 0.06, 0, 'a', BO, r=0.145, mir='x'),
        pillow(0.44, 0.4, -0.62, 0.43, -0.06, 'c', LI, -20, 6), orb(0.16, 0.16, 0.09, 0.6, 0.58, -0.08, 'd', BO, n=12, e=[-18, 0, 0])],
      'seat', back=True, seats=[seat(-0.42, 0.45, 0.14), seat(0.42, 0.45, 0.14)])
    T('sm-tub-chair', 'Puffy tub chair', 'rest', 'soft quiet', 'floor', [0.92, 0.76, 0.88], 'soft-seat', [
        slab(0.3, 0.05, 0, 0, 0, 'b', 'woodx'), slab(0.36, 0.2, 0, 0.05, 0.02, 'a', BO, 0.05, 24), box(0.6, 0.18, 0.58, 0, 0.26, 0.08, 'a', BO, r=0.085),
        [move(turn([cap(0.165, 0.64 - abs(i) * 0.05, 0, 0.11, -0.29, 'a', BO)], a), 0, 0, 0.02) for i, a in zip((-2, -1, 0, 1, 2), (-104, -52, 0, 52, 104))],
        pillow(0.36, 0.3, 0.02, 0.42, -0.06, 'c', LI, -20, -5, t=0.11)], 'seat', seats=[seat(0, 0.45, 0.14)])
    T('sm-donut-pouf', 'Ring pouf', 'rest', 'soft palazzo', 'floor', [0.68, 0.4, 0.68], 'soft-seat', [
        cyl(0.24, 0.03, 0, 0, 0, 'b', 'woodx', n=20), hoop(0.2, 0.125, 0, 0.135, 0, 'a', BO), hoop(0.19, 0.115, 0, 0.275, 0, 'a', BO), cyl(0.18, 0.06, 0, 0.3, 0, 'a', BO, n=15), orb(0.028, 0.014, 0.028, 0, 0.363, 0, 'c', LI)], 'seat', seats=[seat(0, 0.4, 0.05)])
    T('sm-roll-bed', 'Soft roll bed', 'rest', 'soft quiet', 'floor', [1.8, 1.02, 2.2], 'soft-seat', [
        box(1.7, 0.2, 2.06, 0, 0.08, 0.05, 'a', BO, r=0.05), box(1.5, 0.08, 1.9, 0, 0, 0.05, 'b', 'woodx', r=0),
        roll(0.165, 1.8, 0, 0.36, -0.93, 'a', BO), roll(0.165, 1.8, 0, 0.62, -0.95, 'a', BO), roll(0.155, 1.76, 0, 0.86, -0.96, 'a', BO),
        box(1.56, 0.18, 1.86, 0, 0.26, 0.1, '#fbf6ec', LI, r=0.05), box(1.68, 0.17, 1.24, 0, 0.32, 0.44, 'd', LI, r=0.05), box(1.7, 0.13, 0.28, 0, 0.385, -0.2, '#fbf6ec', LI, r=0.05),
        box(1.72, 0.05, 0.5, 0, 0.462, 0.72, 'c', BO, r=0.02), box(0.052, 0.24, 0.5, 0.845, 0.25, 0.72, 'c', BO, r=0.02, mir='x'),
        [pillow(0.66, 0.4, s * 0.37, 0.43, -0.66, '#fbf6ec', LI, -24, t=0.1) for s in (-1, 1)], pillow(0.46, 0.3, 0, 0.46, -0.46, 'a', BO, -28, t=0.13)],
      'seat', back=True, seats=[seat(0, 0.52, 0.15, 'lie')])
    T('sm-ribbed-nightstand', 'Ribbed nightstand', 'table', 'soft quiet', 'floor', [0.5, 0.52, 0.44], 'soft-case', [
        box(0.42, 0.04, 0.36, 0, 0, 0, 'b', 'woodx', r=0.01), box(0.48, 0.44, 0.42, 0, 0.04, 0, 'a', 'woodx', r=0.05), box(0.5, 0.035, 0.44, 0, 0.485, 0, 'd', 'travertine', r=0.015),
        flutes(-0.21, 0.21, 0.27, 0.19, 0.218, 14, g='o'), box(0.43, 0.17, 0.3, 0, 0.28, 0.05, 'a', 'woodx', r=0, g='o'), orb(0.018, x=0, y=0.365, z=0.232, c='c', f='gloss', g='o'),
        flutes(-0.21, 0.21, 0.06, 0.19, 0.218, 14), orb(0.018, x=0, y=0.155, z=0.232, c='c', f='gloss')],
      'open', back=True, hinge={'o': slide(0.18)}, surfaces=[top(0.46, 0.52, 0.4)])
    n = 40
    T('sm-ribbed-dresser', 'Ribbed dresser', 'table', 'soft quiet', 'floor', [1.4, 0.82, 0.48], 'soft-case', [
        box(1.24, 0.06, 0.38, 0, 0, 0, 'b', 'woodx', r=0.01), box(0.94, 0.7, 0.44, 0, 0.06, 0, 'a', 'woodx', r=0.01), cyl(0.22, 0.7, 0.47, 0.06, 0, 'a', 'woodx', r=0.01, mir='x', n=15),
        box(0.94, 0.035, 0.48, 0, 0.76, 0, 'd', 'travertine', r=0.008), slab(0.24, 0.0352, 0.47, 0.76, 0, 'd', 'travertine', 0.008, mir='x'),
        flutes(-0.47, 0.47, 0.42, 0.31, 0.232, 24, g='o'), box(0.9, 0.28, 0.34, 0, 0.44, 0.04, 'a', 'woodx', r=0, g='o'),
        flutes(-0.47, 0.47, 0.085, 0.31, 0.232, 24),
        [move(turn([box(0.028, 0.65, 0.028, 0, 0.085, 0.217, 'a', 'woody', r=0, e=[0, 45, 0])], s * a), s * 0.47) for a in (12, 27, 42, 57, 72, 87) for s in (-1, 1)],
        [orb(0.024, 0.024, 0.02, x, 0.575, 0.248, 'c', 'gloss', g='o') for x in (-0.24, 0.24)], [orb(0.024, 0.024, 0.02, x, 0.24, 0.248, 'c', 'gloss') for x in (-0.24, 0.24)]],
      'open', back=True, hinge={'o': slide(0.22)}, surfaces=[top(1.3, 0.795, 0.42)])
    T('sm-glass-mushroom', 'Glass mushroom lamp', 'light', 'soft seventies', 'small', [0.34, 0.4, 0.34], 'soft-lamp', [
        lathe([[0.085, 0], [0.088, 0.012], [0.052, 0.05], [0.036, 0.12], [0.04, 0.2], [0.05, 0.24]], c='b', f='gloss', seg=16), hoop(0.05, 0.007, 0, 0.225, 0, 'c', 'metal'),
        lathe([[0.05, 0.235], [0.158, 0.232], [0.168, 0.246], [0.16, 0.29], [0.12, 0.345], [0.06, 0.38], [0, 0.39]], c='a', f='gloss', seg=16, g='glow'),
        [tube([[math.sin(a) * r, y, math.cos(a) * r] for r, y in ((0.17, 0.248), (0.161, 0.293), (0.121, 0.348), (0.03, 0.39))], 0.003, 'd', 'gloss', n=3) for a in [i * math.tau / 12 for i in range(12)]]],
      'lamp', light={'y': 0.3, 'r': 2.6})
    T('sm-paper-lantern', 'Big paper lantern', 'light', 'soft thrifted midcentury', 'hang', [0.78, 1.0, 0.78], 'soft-lamp', [
        cyl(0.045, 0.02, 0, -0.02, 0, 'c', 'metal', n=12), tube([[0, 0, 0], [0, -0.4, 0]], 0.004, 'c', 'metal', n=2), hoop(0.09, 0.006, 0, -0.41, 0, 'c', 'metal'),
        orb(0.385, 0.29, 0.385, 0, -0.69, 0, 'a', LI, g='glow'), [band(0.386 * math.sqrt(max(0, 1 - (h / 0.292) ** 2)), 0.004, 0, -0.69 + h, 0, 'd', LI, g='glow') for h in (-0.24, -0.18, -0.12, -0.06, 0, 0.06, 0.12, 0.18, 0.24)]],
      'lamp', light={'y': -0.7, 'r': 4.3})
    T('sm-paper-column', 'Paper column lamp', 'light', 'soft', 'floor', [0.42, 1.44, 0.42], 'soft-lamp', [
        cyl(0.17, 0.03, 0, 0, 0, 'b', 'woodx', n=20), [orb(r, h, r, 0, y, 0, 'a', LI, n=16, g='glow') for r, h, y in ((0.19, 0.17, 0.2), (0.165, 0.15, 0.46), (0.2, 0.17, 0.72), (0.165, 0.15, 0.98), (0.19, 0.17, 1.24))],
        [hoop(r, 0.005, 0, y, 0, 'd', LI, n=16, g='glow') for r, y in ((0.12, 0.335), (0.12, 0.595), (0.12, 0.855), (0.12, 1.11))], cyl(0.06, 0.03, 0, 1.4, 0, 'b', 'woodx', n=14)],
      'lamp', light={'y': 0.9, 'r': 3.8})
    blobs = [(0.03, 0.36, 0.33), (-0.03, 0.72, 0.34), (0.03, 1.1, 0.33), (-0.01, 1.46, 0.32)]
    T('sm-wave-mirror', 'Curvy floor mirror', 'wall', 'soft palazzo', 'floor', [0.82, 1.84, 0.36], 'soft-case', [
        [slab(r + 0.045, 0.045, x, y, -0.025, 'c', 'gloss', e=[90, 0, 0]) for x, y, r in blobs], [slab(r, 0.02, x, y, 0.004, '#dce8ec', 'gloss', e=[90, 0, 0]) for x, y, r in blobs],
        box(0.5, 0.03, 0.3, 0.03, 0, 0, 'b', 'woodx', r=0.012), box(0.05, 0.9, 0.03, 0, 0.02, -0.13, 'b', 'woody', e=[8, 0, 0])],
      'closet', back=True)
    T('sm-pebble-table', 'Pebble coffee table', 'table', 'soft quiet', 'floor', [1.15, 0.36, 0.78], 'soft-table', [
        slab(0.36, 0.07, -0.18, 0.28, 0, 'a', 'travertine', 0.025), slab(0.3, 0.07, 0.24, 0.279, 0.04, 'a', 'travertine', 0.025), slab(0.27, 0.0695, 0.08, 0.28, -0.08, 'a', 'travertine', 0.025),
        [cyl(0.11, 0.29, x, 0, z, 'b', 'travertine', n=18, r=0.02) for x, z in ((-0.28, 0.12), (-0.14, -0.19), (0.3, 0.04))]],
      'wobble', surfaces=[top(0.9, 0.35, 0.46, 0, 0)])
    T('sm-hourglass-stool', 'Hourglass side table', 'table', 'soft coastal', 'floor', [0.42, 0.48, 0.42], 'soft-table', [
        lathe([[0, 0], [0.17, 0], [0.19, 0.03], [0.17, 0.1], [0.085, 0.2], [0.075, 0.25], [0.12, 0.34], [0.185, 0.42], [0.2, 0.45], [0.19, 0.48], [0, 0.48]], c='a', f='gloss', seg=26), hoop(0.082, 0.012, 0, 0.235, 0, 'b', 'gloss')],
      'wobble', surfaces=[top(0.36, 0.48, 0.36)])
    T('sm-oval-dining', 'Oval pedestal table', 'table', 'soft quiet', 'floor', [1.7, 0.75, 0.95], 'soft-table', [
        cyl(0.46, 0.055, 0, 0.695, 0, 'a', 'woodx', r=0.025, n=36, sc=[1.82, 1, 1]), [cyl(0.2, 0.69, x, 0.01, 0, 'b', 'fluted', r=0.01, n=24, top=0.17) for x in (-0.42, 0.42)], [cyl(0.24, 0.03, x, 0, 0, 'b', 'fluted', n=24) for x in (-0.42, 0.42)]],
      'wobble', under=True, surfaces=[top(1.35, 0.75, 0.64)])
    T('sm-hug-chair', 'Hug dining chair', 'rest', 'soft quiet midcentury', 'floor', [0.62, 0.74, 0.58], 'soft-seat', [
        legs(0.4, 0.36, 0.44, 0.02, top=0.026, splay=4, n=10), cyl(0.25, 0.1, 0, 0.4, 0.01, 'a', BO, r=0.045, sc=[1.03, 1, 0.97]),
        tube([[math.sin(math.radians(a)) * 0.245, 0.655 - abs(a) / 118 * 0.045, -math.cos(math.radians(a)) * 0.235 + 0.02] for a in (-118, -90, -60, -30, 0, 30, 60, 90, 118)], 0.075, 'a', BO, n=3), cyl(0.014, 0.2, 0.19, 0.44, -0.13, 'b', 'woody', mir='x', n=8), orb(0.074, 0.07, 0.074, 0.216, 0.61, 0.13, 'a', BO, n=12, mir='x')],
      'seat', tuck=True, seats=[seat(0, 0.5, 0.08)])
    r = random.Random(4); trunk = [[0, 0.3, 0], [0.03, 0.62, 0.01], [-0.02, 0.95, 0.0], [0.03, 1.25, 0]]
    T('sm-olive-tree', 'Olive tree', 'green', 'soft quiet coastal palazzo farmhouse', 'floor', [0.86, 1.95, 0.7], 'soft-pot', [
        lathe([[0, 0], [0.15, 0], [0.2, 0.08], [0.215, 0.2], [0.18, 0.32], [0.16, 0.34], [0.165, 0.36], [0.14, 0.36], [0.13, 0.32], [0, 0.32]], c='a', f='gloss', seg=22), cyl(0.135, 0.01, 0, 0.32, 0, '#6b4f3f', n=14),
        tube(trunk, 0.022, 'd', 'woody', n=4), tube([[0.0, 0.9, 0], [0.12, 1.15, 0.06], [0.2, 1.42, 0.08]], 0.012, 'd', 'woody', n=3), tube([[0.0, 0.98, 0], [-0.13, 1.25, -0.02], [-0.2, 1.5, 0.03]], 0.012, 'd', 'woody', n=3), tube([[0.03, 1.2, 0], [0.02, 1.5, -0.05], [0.05, 1.72, -0.02]], 0.011, 'd', 'woody', n=3),
        bush(0.18, 1.45, 0.06, 0.2, 0.22, 0.2, 80, ['b', 'c', 'b'], 0.085, 0.018, 5), bush(-0.18, 1.5, 0.02, 0.2, 0.24, 0.2, 80, ['c', 'b', 'b'], 0.085, 0.018, 6), bush(0.03, 1.68, -0.02, 0.22, 0.24, 0.22, 90, ['b', 'b', 'c'], 0.085, 0.018, 7),
        [orb(0.013, 0.017, 0.013, x, y, z, '#4c4a2f', n=5, g='sway') for x, y, z in ((0.2, 1.3, 0.2), (-0.2, 1.38, 0.18), (0.05, 1.5, 0.2), (0.3, 1.5, 0.1))]],
      'bloom')
    T('sm-ceramic-trio', 'Chunky ceramics', 'small', 'soft quiet', 'small', [0.5, 0.52, 0.2], 'soft-clay', [
        lathe([[0, 0], [0.06, 0], [0.085, 0.05], [0.09, 0.12], [0.055, 0.19], [0.03, 0.21], [0.032, 0.25], [0.045, 0.262], [0.028, 0.262], [0.022, 0.22]], -0.13, 0, 0, 'a', 'gloss', seg=18),
        hoop(0.062, 0.034, 0.06, 0.04, 0.03, 'c', 'gloss'), hoop(0.05, 0.03, 0.06, 0.092, 0.03, 'c', 'gloss'), hoop(0.034, 0.024, 0.06, 0.135, 0.03, 'c', 'gloss'), orb(0.03, 0.012, 0.03, 0.19, 0.012, 0.04, 'd', 'gloss'), orb(0.036, 0.034, 0.036, 0.19, 0.052, 0.04, 'd', 'gloss'), cyl(0.012, 0.04, 0.19, 0.08, 0.04, 'd', 'gloss'),
        tube([[-0.13, 0.24, 0], [-0.15, 0.38, 0.01], [-0.19, 0.48, 0.02]], 0.0035, 'b', n=2), tube([[-0.13, 0.24, 0], [-0.1, 0.36, 0], [-0.04, 0.44, 0.02]], 0.0035, 'b', n=2),
        [leaf(0.06, 0.018, x, y, 0.01, 'b', yw, u, 0.2) for x, y, yw, u in ((-0.15, 0.37, 250, 20), (-0.16, 0.42, 80, 40), (-0.19, 0.48, 300, 55), (-0.1, 0.36, 120, 10), (-0.07, 0.41, 280, 50), (-0.04, 0.44, 90, 40), (-0.17, 0.45, 10, 40))]],
      'bloom')
    T('sm-arch-shelf', 'Arched bookcase', 'table', 'soft palazzo', 'floor', [0.98, 2.05, 0.36], 'soft-case', [
        box(0.045, 1.58, 0.34, 0.455, 0, 0, 'a', 'woody', r=0.012, mir='x'), ring(0.455, 0.0235, 0, 1.57, 0, 'a', 'woodx', arc=180, sc=[1, 1, 7.0]), box(0.9, 1.55, 0.02, 0, 0.02, -0.155, 'd', None, r=0), part('cyl', [0.45, 0.02], 0, 1.56, -0.155, 'd', None, e=[90, 0, 0], r=0.003),
        [box(0.88, 0.03, 0.32, 0, y, 0, 'a', 'woodx', r=0.006) for y in (0.05, 0.43, 0.81, 1.19, 1.57)], box(0.88, 0.05, 0.3, 0, 0, 0, 'b', 'woodx', r=0),
        books(-0.41, -0.08, 0.08, -0.01, 0.2, 0.28, ['#efe4d3', '#cdbba6', '#e9cd80', '#6a4637'], 3), box(0.3, 0.24, 0.26, 0.24, 0.08, 0, 'c', 'cane', r=0.02),
        pile(-0.26, 0.46, 0.02, 0.26, 0.19, ['#b4bf9f', '#f5ecdd', '#d2a084'], 2, 0.036), books(0.08, 0.41, 0.46, -0.01, 0.2, 0.27, ['#d2a084', '#f5ecdd', '#b4bf9f', '#8a6a56'], 8),
        books(-0.41, -0.16, 0.84, -0.01, 0.2, 0.27, ['#6a4637', '#f5ecdd', '#cdbba6'], 5)],
      'wobble', back=True, surfaces=[top(0.4, 0.84, 0.26, 0.19), top(0.82, 1.22, 0.26), top(0.6, 1.6, 0.26)])
    T('sm-shape-print', 'Quiet shapes print', 'wall', 'soft quiet', 'wall', [0.85, 1.1, 0.05], 'soft-art', [
        picture(0.85, 1.1, 0, 0, 0, 'b', 'woodx', '#f7efe1', 0.035, [disc(0.17, 0.006, 0.08, 0.24, 0.002, 'c'), shape('arch', 0.42, 0.5, 0.012, -0.1, -0.13, 0.004, 'a', n=8), shape('half', 0.36, 0.36, 0.014, 0.16, -0.38, 0.008, 'd', n=8), shape('leaf', 0.1, 0.4, 0.014, -0.21, 0.06, 0.012, 'd', n=6, e=[0, 0, -14])])],
      'wobble')
    T('sm-line-prints', 'Pair of prints', 'wall', 'soft quiet cherry', 'wall', [1.15, 0.72, 0.05], 'soft-art', [
        picture(0.54, 0.72, -0.3, 0, 0, 'b', 'woodx', '#f7efe1', 0.03, [shape('flower', 0.26, 0.26, 0.01, -0.02, 0.1, 0.004, 'a', n=6), disc(0.045, 0.012, -0.02, 0.1, 0.008, 'c'), box(0.008, 0.3, 0.006, -0.02, -0.27, 0.004, 'd', r=0), shape('leaf', 0.08, 0.2, 0.01, 0.05, -0.13, 0.006, 'd', n=5, e=[0, 0, -40])]),
        picture(0.54, 0.72, 0.3, 0, 0, 'b', 'woodx', '#f7efe1', 0.03, [lathe([[0.06, -0.24], [0.1, -0.16], [0.08, -0.04], [0.035, 0.02], [0.045, 0.06]], c='c', seg=10, sc=[1, 1, 0.06]), [shape('leaf', 0.07, 0.2, 0.01, x, y, 0.008, 'd', n=5, e=[0, 0, a]) for x, y, a in ((-0.07, 0.14, 35), (0, 0.17, 0), (0.07, 0.13, -38))], box(0.44, 0.03, 0.004, 0, -0.27, 0.003, 'a', r=0)])],
      'wobble')
    T('sm-media-bench', 'Low TV bench', 'fun', 'soft quiet', 'floor', [1.7, 1.18, 0.42], 'soft-case', [
        box(1.7, 0.035, 0.4, 0, 0.36, 0, 'a', 'woodx', r=0.01), box(1.62, 0.26, 0.37, 0, 0.1, 0, 'a', 'woodx', r=0.01), box(1.5, 0.1, 0.3, 0, 0, 0, 'b', 'woodx', r=0), [box(0.52, 0.22, 0.012, x, 0.12, 0.188, 'c', 'cane', r=0.004) for x in (-0.54, 0, 0.54)],
        box(0.34, 0.012, 0.2, 0, 0.395, -0.03, '#2f2a2b', 'gloss', r=0.004), box(0.05, 0.08, 0.03, 0, 0.4, -0.06, '#2f2a2b', 'gloss', r=0), box(1.2, 0.7, 0.03, 0, 0.46, -0.06, '#2f2a2b', 'gloss', r=0.008), box(1.17, 0.67, 0.006, 0, 0.475, -0.045, 'screen', r=0, g='screen')],
      'tv', back=True, surfaces=[top(0.24, 0.395, 0.3, -0.71), top(0.24, 0.395, 0.3, 0.71)])
    T('sm-coffee-corner', 'Coffee corner', 'kitchen', 'soft quiet cherry', 'floor', [0.95, 1.47, 0.46], 'soft-case', [
        box(0.9, 0.84, 0.42, 0, 0.05, 0, 'a', 'woodx', r=0.02), box(0.8, 0.05, 0.36, 0, 0, 0, 'b', 'woodx', r=0), box(0.95, 0.035, 0.46, 0, 0.89, 0, 'd', 'travertine', r=0.01), [flutes(s * 0.215 - 0.21, s * 0.215 + 0.21, 0.1, 0.74, 0.222, 11, g=g) for s, g in ((-1, 'l'), (1, 'r'))], [box(0.012, 0.2, 0.02, s * 0.03, 0.42, 0.228, 'c', 'gloss', r=0.004, g=g) for s, g in ((-1, 'l'), (1, 'r'))],
        # The machine
        box(0.3, 0.3, 0.26, -0.24, 0.925, -0.04, 'c', 'gloss', r=0.04), box(0.24, 0.02, 0.24, -0.24, 0.928, 0.06, CHROME, 'metal', r=0.005), box(0.26, 0.07, 0.1, -0.24, 1.13, 0.1, 'c', 'gloss', r=0.02), cyl(0.035, 0.035, -0.24, 1.095, 0.12, CHROME, 'metal', n=12), rod(0.01, 0.12, -0.24, 1.11, 0.19, '#5b4032', 'woodz', ax='z'), cup(-0.24, 0.95, 0.12, 'c', 'gloss', 0.03, 0.055), tube([[-0.08, 1.12, 0.06], [-0.055, 1.1, 0.08], [-0.055, 0.99, 0.1]], 0.006, CHROME, 'metal', n=3), [disc(0.014, 0.012, -0.3 + i * 0.045, 1.175, 0.152, CHROME, 'metal', n=10) for i in range(3)],
        # Cups on a shelf, jars
        box(0.62, 0.025, 0.16, 0.12, 1.36, -0.13, 'b', 'woodx', r=0.006), [box(0.02, 0.44, 0.03, x, 0.925, -0.19, 'b', 'woody', r=0.004) for x in (-0.16, 0.4)], [cup(x, 1.385, -0.12, c, yaw=30) for x, c in ((-0.09, 'c'), (0.04, '#cdbba6'), (0.17, 'c'), (0.3, '#cdbba6'))],
        [[cyl(0.042, 0.11, x, 0.925, 0, '#e9eef0', g='glass', n=14), cyl(0.036, h, x, 0.927, 0, c, n=12), cyl(0.044, 0.02, x, 1.035, 0, 'b', 'woodx', n=14)] for x, h, c in ((0.1, 0.08, '#5b3a29'), (0.2, 0.06, '#e8d7ba'))], [cap(0.012, 0.16, 0.34, 0.99, 0.02, 'b', 'woody', e=[0, 0, a]) for a in (-12, 6)], cyl(0.035, 0.1, 0.34, 0.925, 0.02, 'c', 'gloss', n=14)],
      'steam', back=True, surfaces=[top(0.2, 0.925, 0.16, 0.32, 0.13)], hinge={'l': door(-0.43, 0.2), 'r': door(0.43, 0.2, 100)})
    T('sm-curve-desk', 'Curved desk', 'table', 'soft quiet', 'floor', [1.4, 1.02, 0.66], 'soft-case', [
        box(0.92, 0.045, 0.62, 0, 0.71, 0, 'a', 'woodx', r=0.02), cyl(0.31, 0.045, 0.39, 0.71, 0, 'a', 'woodx', r=0.02, mir='x'), cyl(0.16, 0.71, 0.48, 0, 0, 'b', 'fluted', n=22, mir='x'), box(0.5, 0.09, 0.4, 0, 0.62, 0.05, 'a', 'woodx', r=0.008, g='o'), orb(0.016, x=0, y=0.665, z=0.262, c='c', f='gloss', g='o'),
        laptop(-0.05, 0.755, 0), move([lathe([[0, 0], [0.04, 0], [0.045, 0.09], [0.038, 0.09], [0.034, 0.01]], c='c', f='gloss', seg=14), [cyl(0.004, 0.15, 0.012 * i, 0.02, 0, c, 'linen', n=6, e=[0, 0, -8 * i]) for i, c in ((-1, '#6a4637'), (0, 'd'), (1, '#e9cd80'))]], 0.32, 0.755, -0.14), pile(0.46, 0.755, 0.04, 0.2, 0.15, ['d', '#b9a896'], 3), cup(-0.36, 0.755, 0.1, 'c')],
      'tv', back=True, under=True, surfaces=[top(0.24, 0.755, 0.2, -0.46, -0.14)], hinge={'o': slide(0.18)})
    T('sm-blanket-basket', 'Blanket basket', 'small', 'soft coastal farmhouse', 'floor', [0.52, 0.5, 0.5], 'soft-seat', [
        lathe([[0, 0], [0.18, 0], [0.225, 0.08], [0.24, 0.2], [0.225, 0.33], [0.21, 0.33], [0.21, 0.28], [0, 0.28]], c='b', f='cane', seg=24), hoop(0.222, 0.014, 0, 0.33, 0, 'b', 'cane'), [ring(0.055, 0.01, s * 0.225, 0.34, 0, 'b', 'cane', arc=180, e=[0, 90, 0], n=10) for s in (-1, 1)],
        roll(0.08, 0.34, -0.07, 0.35, 0, 'a', BO, ax='z'), roll(0.07, 0.32, 0.08, 0.36, -0.02, 'c', LI, ax='z'), box(0.2, 0.26, 0.05, 0.02, 0.21, 0.225, 'd', BO, r=0.02, e=[-10, 0, 4]), box(0.2, 0.05, 0.26, 0.015, 0.42, 0.09, 'd', BO, r=0.02, e=[8, 0, 0]), [box(0.012, 0.05, 0.008, -0.07 + i * 0.03, 0.17, 0.252, 'd', BO, r=0) for i in range(7)]],
      'wobble')
    for id, name, q in (('sm-checker-rug', 'Soft checker rug', 0.3), ('sm-checker-rug-large', 'Big checker rug', 0.41)):
        T(id, name, 'rug', 'soft seventies', 'rug', [q * 8, 0.04, q * 6], 'soft-rug', [
            box(q * 8, 0.028, q * 6, 0, 0, 0, 'a', 'plush', r=0.012), [box(q - 0.008, 0.01, q - 0.008, (i - 3.5) * q, 0.024, (j - 2.5) * q, 'b', 'plush', r=0) for i in range(8) for j in range(6) if (i + j) % 2]])
    T('sm-pebble-rug', 'Pebble rug', 'rug', 'soft quiet', 'rug', [2.4, 0.045, 1.7], 'soft-rug', [
        slab(0.8, 0.024, -0.38, 0, 0.03, 'b', 'plush'), slab(0.68, 0.0245, 0.48, 0, 0.1, 'b', 'plush'), slab(0.6, 0.0243, 0.25, 0, -0.24, 'b', 'plush'),
        slab(0.42, 0.034, -0.5, 0, 0.1, 'a', 'plush', sc=[1.2, 1, 0.9]), slab(0.3, 0.036, 0.55, 0, 0.18, 'c', 'plush', sc=[1.25, 1, 0.9]), slab(0.2, 0.038, 0.3, 0, -0.44, 'd', 'plush', sc=[1.6, 1, 0.8])])
    T('sm-stone-basin', 'Stone pillar basin', 'bath', 'soft quiet', 'floor', [0.6, 1.08, 0.5], 'soft-table', [
        lathe([[0, 0], [0.17, 0], [0.18, 0.02], [0.15, 0.3], [0.15, 0.55], [0.23, 0.78], [0.25, 0.84], [0.25, 0.87], [0.215, 0.87], [0.17, 0.81], [0, 0.79]], c='a', f='travertine', seg=28), cyl(0.185, 0.012, 0, 0.825, 0, '#a9d5dc', g='water', n=20), tube([[0, 0.86, -0.215], [0, 1.04, -0.215], [0, 1.07, -0.16], [0, 1.04, -0.09], [0, 1.0, -0.085]], 0.013, 'c', 'metal', n=4), [cyl(0.02, 0.04, s * 0.09, 0.86, -0.21, 'c', 'metal', n=10) for s in (-1, 1)], cyl(0.02, 0.01, 0, 0.8, 0.0, 'c', 'metal', n=10)],
      'water', back=True)
    T('sm-cloud-cake', 'Little lemon cakes', 'kitchen', 'soft palazzo', 'small', [0.34, 0.24, 0.34], 'soft-clay', [
        lathe([[0, 0], [0.07, 0], [0.072, 0.008], [0.016, 0.03], [0.016, 0.1], [0.05, 0.115], [0.16, 0.12], [0.168, 0.135], [0, 0.13]], c='a', f='gloss', seg=22),
        [group([cyl(0.036, 0.04, math.sin(a) * 0.095, 0.133, math.cos(a) * 0.095, c, n=12, r=0.008), orb(0.03, 0.018, 0.03, math.sin(a) * 0.095, 0.178, math.cos(a) * 0.095, '#fdf6e6', n=10), orb(0.009, x=math.sin(a) * 0.095, y=0.199, z=math.cos(a) * 0.095, c='#c65b52', n=6)], 'food') for a, c in [(i * math.tau / 6, 'cd'[i % 2]) for i in range(6)]]],
      'eat')
