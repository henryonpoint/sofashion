"""Palazzo pop: colored glass, high gloss, scallops, cabana stripes, checkerboard marble, painted plates."""
from nowkit import *

COLORS = {
    'pop-seat': [['#4fb3b5', '#e0472f', '#f3e8cf', '#e0472f'], ['#e0472f', '#f3e8cf', '#f3b8b4', '#4fb3b5'], ['#2f59ad', '#f3e8cf', '#e0472f', '#f2cb52'], ['#f0a9b0', '#e0472f', '#f3e8cf', '#2f8a63'], ['#2f8a63', '#f3e8cf', '#f0a9b0', '#f2cb52'], ['#f2cb52', '#2f59ad', '#f3e8cf', '#e0472f'], ['#6b3350', '#f3e8cf', '#4fb3b5', '#f0a9b0']],
    'pop-case': [['#e0472f', '#f3e8cf', '#f2cb52', '#4fb3b5'], ['#4fb3b5', '#f3e8cf', '#e0472f', '#f0a9b0'], ['#f0a9b0', '#e0472f', '#e0472f', '#f3e8cf'], ['#2f59ad', '#f3e8cf', '#f2cb52', '#e0472f'], ['#2f8a63', '#f3e8cf', '#f0a9b0', '#f3e8cf'], ['#f4ead4', '#4fb3b5', '#e0472f', '#4fb3b5'], ['#6b3350', '#f0a9b0', '#f2cb52', '#f0a9b0']],
    'pop-glass': [['#4fb3b5', '#f0a9b0', '#f2cb52', '#e0472f'], ['#f0a9b0', '#e0472f', '#f6d98a', '#2f8a63'], ['#2f8a63', '#f2cb52', '#f0a9b0', '#4fb3b5'], ['#2f59ad', '#4fb3b5', '#f0a9b0', '#f2cb52'], ['#d98a2e', '#f0a9b0', '#7fb58a', '#a8323f'], ['#8c4a78', '#f0a9b0', '#4fb3b5', '#f2cb52']],
    'pop-lamp': [['#fff0d2', '#e0472f', '#4fb3b5', '#f0a9b0'], ['#ffd9d0', '#4fb3b5', '#e0472f', '#f2cb52'], ['#ffedb0', '#2f59ad', '#e0472f', '#f0a9b0'], ['#fff0d2', '#2f8a63', '#f0a9b0', '#f2cb52'], ['#ffd9d0', '#6b3350', '#f2cb52', '#4fb3b5']],
    'pop-rug': [['#4fb3b5', '#f6ecd6', '#e0472f', '#f2cb52'], ['#e0472f', '#f6ecd6', '#4fb3b5', '#f0a9b0'], ['#f2cb52', '#f6ecd6', '#2f59ad', '#e0472f'], ['#2f8a63', '#f6ecd6', '#f0a9b0', '#f2cb52'], ['#f0a9b0', '#f6ecd6', '#e0472f', '#2f8a63'], ['#2f59ad', '#f6ecd6', '#e0472f', '#f2cb52']],
    'pop-pot': [['#4fb3b5', '#3f7f4f', '#6fa35c', '#f2cb52'], ['#e0472f', '#3f7f4f', '#6fa35c', '#f2cb52'], ['#2f59ad', '#3f7f4f', '#6fa35c', '#ef8f3a'], ['#f0a9b0', '#3f7f4f', '#6fa35c', '#f2cb52']],
}
VE, LI, GL, ME, MA, ST = 'velvet', 'linen', 'gloss', 'metal', 'marble', 'stripe'


def scallops(n, r, w, x, y, z, c, f, t=0.03, seg=12):
    """A row of round lobes along x, centered on x."""
    return [slab(r, t, x - w / 2 + w * (i + 0.5) / n, y, z - t / 2, c, f, 0.005, seg, e=[90, 0, 0]) for i in range(n)]


def round_(n, o=0.0): return [(i + o) / n * math.tau for i in range(n)]


def tub_stripe(a):
    """A painted stripe that follows the side of the oval tub."""
    t = math.radians(a); out = []; prof = [(0.3, 0.15), (0.352, 0.28), (0.382, 0.42), (0.403, 0.56)]
    for (r0, y0), (r1, y1) in zip(prof, prof[1:]):
        p0 = (math.sin(t) * r0 * 2.0, y0, math.cos(t) * r0 * 0.97); p1 = (math.sin(t) * r1 * 2.0, y1, math.cos(t) * r1 * 0.97)
        yaw = math.degrees(math.atan2(math.sin(t) / 2.0, math.cos(t) / 0.97)); m = [(u + v) / 2 for u, v in zip(p0, p1)]
        lean = (p1[0] - p0[0]) * math.sin(math.radians(yaw)) + (p1[2] - p0[2]) * math.cos(math.radians(yaw)); L = math.hypot(lean, y1 - y0) * 1.03
        wide = 0.4 * math.tau / 44 * math.hypot(math.cos(t) * 2.0, math.sin(t) * 0.97)
        out.append(box(wide, L, 0.012, m[0], m[1] - L / 2, m[2], 'a', GL, r=0, e=[math.degrees(math.atan2(lean, y1 - y0)), yaw, 0]))
    return out


def build():
    T = thing
    arms = []
    for i in range(8):
        a = i * 45; c = 'abdc'[i % 4]; o = 'bdca'[i % 4]
        arms += turn([tube([[0, -0.72, 0.03], [0, -0.8, 0.16], [0, -0.7, 0.3], [0, -0.66, 0.36]], 0.012, c, GL, n=3), lathe([[0, 0], [0.035, 0.004], [0.05, 0.03], [0.044, 0.028], [0.0, 0.012]], 0, -0.655, 0.36, c, GL, seg=10), cyl(0.011, 0.075, 0, -0.64, 0.36, '#fbf3e2', n=7), orb(0.013, 0.026, 0.013, 0, -0.545, 0.36, '#ffe2a6', n=6, g='glow'), orb(0.018, 0.034, 0.018, 0, -0.87, 0.17, 'cabd'[i % 4], GL, n=6)], a)
        arms += turn([tube([[0, -0.66, 0.02], [0, -0.54, 0.13], [0, -0.5, 0.23], [0, -0.55, 0.28]], 0.01, o, GL, n=3), orb(0.028, 0.028, 0.028, 0, -0.57, 0.285, o, GL, n=7), orb(0.03, 0.065, 0.008, 0, -0.5, 0.14, 'a' if i % 2 else 'b', GL, n=8, e=[38, 0, 0])], a + 22)
    T('pp-glass-chandelier', 'Colored glass chandelier', 'light', 'palazzo', 'hang', [0.84, 0.98, 0.84], 'pop-glass', [
        cyl(0.05, 0.025, 0, -0.025, 0, 'a', GL, n=14), tube([[0, 0, 0], [0, -0.4, 0]], 0.006, BRASS, ME, n=2), lathe([[0, -0.94], [0.02, -0.93], [0.05, -0.88], [0.03, -0.84], [0.075, -0.78], [0.03, -0.7], [0.055, -0.62], [0.025, -0.55], [0.045, -0.48], [0.012, -0.4]], c='a', f=GL, seg=14), orb(0.022, 0.034, 0.022, 0, -0.945, 0, 'd', GL, n=8), arms],
      'lamp', light={'y': -0.65, 'r': 4.4})
    T('pp-scallop-sofa', 'Scallop sofa', 'rest', 'palazzo cherry deco', 'floor', [2.1, 0.92, 0.9], 'pop-seat', [
        [orb(0.05, x=sx * 0.86, y=0.05, z=z, c='b', f=GL, n=12) for sx in (-1, 1) for z in (0.3, -0.3)], box(1.9, 0.18, 0.8, 0, 0.09, 0.02, 'a', VE, r=0.03), box(0.8, 0.17, 0.66, 0.4, 0.26, 0.09, 'a', VE, r=0.05, mir='x'), box(1.7, 0.38, 0.13, 0, 0.24, -0.33, 'a', VE, r=0.02),
        [slab(0.205, 0.13, x, 0.66, -0.395, 'a', VE, 0.035, 22, e=[90, 0, 0]) for x in (-0.72, -0.36, 0, 0.36, 0.72)], [[box(0.18, 0.32, 0.76, s * 0.91, 0.12, 0.03, 'a', VE, r=0.04), roll(0.115, 0.78, s * 0.92, 0.48, 0.03, 'a', VE, ax='z', seg=18), slab(0.05, 0.012, s * 0.92, 0.48, 0.415, 'b', GL, 0.004, 14, e=[90, 0, 0])] for s in (-1, 1)],
        roll(0.085, 0.4, -0.57, 0.52, -0.02, 'c', ST), roll(0.085, 0.4, 0.57, 0.52, -0.02, 'c', ST), pillow(0.38, 0.34, 0.0, 0.43, -0.12, 'd', VE, -20, 0, t=0.11)],
      'seat', back=True, seats=[seat(-0.4, 0.45, 0.14), seat(0.4, 0.45, 0.14)])
    T('pp-cabana-chair', 'Cabana stripe chair', 'rest', 'palazzo coastal', 'floor', [0.82, 0.8, 0.8], 'pop-seat', [
        slab(0.34, 0.03, 0, 0, 0.0, 'b', GL, 0.01, 28), slab(0.38, 0.25, 0, 0.03, 0, 'a', ST, 0.02, 30), band(0.375, 0.014, 0, 0.05, 0, 'd', LI, 30),
        [turn([box(0.27, h, 0.12, 0, 0.27, -0.325, 'a', ST, r=0.045)], a) for a, h in ((-90, 0.3), (-45, 0.42), (0, 0.5), (45, 0.42), (90, 0.3))], slab(0.3, 0.17, 0, 0.27, 0.05, 'a', ST, 0.055, 26), pillow(0.36, 0.3, 0, 0.44, -0.1, 'c', VE, -18, 5, t=0.1)],
      'seat', seats=[seat(0, 0.45, 0.1)])
    T('pp-stripe-pouf', 'Cabana pouf', 'rest', 'palazzo coastal', 'floor', [0.62, 0.4, 0.62], 'pop-seat', [
        slab(0.3, 0.36, 0, 0.02, 0, 'a', ST, 0.05, 28), band(0.298, 0.012, 0, 0.335, 0, 'd', LI, 28), band(0.298, 0.012, 0, 0.06, 0, 'd', LI, 28), [cone(0.016, 0.055, math.sin(a) * 0.294, 0.0, math.cos(a) * 0.294, 'd', LI, n=4) for a in round_(26)], orb(0.03, 0.012, 0.03, 0, 0.385, 0, 'c', LI, n=8)],
      'seat', tuck=True, seats=[seat(0, 0.39, 0.04)])
    T('pp-petal-table', 'Gloss petal table', 'table', 'palazzo', 'floor', [1.04, 0.4, 1.04], 'pop-case', [
        slab(0.42, 0.05, 0, 0.35, 0, 'a', GL, 0.015, 30), [slab(0.115, 0.0495, math.sin(a) * 0.4, 0.35, math.cos(a) * 0.4, 'a', GL, 0.015, 12) for a in round_(12)], lathe([[0, 0], [0.28, 0], [0.29, 0.02], [0.26, 0.05], [0.13, 0.11], [0.1, 0.2], [0.15, 0.3], [0.2, 0.35]], c='a', f=GL, seg=24), hoop(0.105, 0.018, 0, 0.19, 0, 'b', GL)],
      'wobble', surfaces=[top(0.72, 0.4, 0.72)])
    T('pp-checker-table', 'Checkerboard table', 'table', 'palazzo cherry', 'floor', [1.1, 0.75, 1.1], 'pop-case', [
        slab(0.55, 0.045, 0, 0.7, 0, 'd', MA, 0.015, 40), [box(0.145, 0.003, 0.145, (i - 3) * 0.145, 0.7445, (j - 3) * 0.145, 'b', MA, r=0) for i in range(7) for j in range(7) if (i + j) % 2 and math.hypot(i - 3, j - 3) * 0.145 < 0.44], lathe([[0, 0], [0.3, 0], [0.31, 0.03], [0.28, 0.06], [0.16, 0.1], [0.13, 0.16], [0.12, 0.5], [0.16, 0.62], [0.26, 0.7]], c='a', f=GL, seg=26), [orb(0.02, 0.2, 0.02, math.sin(a) * 0.125, 0.36, math.cos(a) * 0.125, 'a', GL, n=6) for a in round_(12)], hoop(0.14, 0.02, 0, 0.13, 0, 'c', GL)],
      'wobble', under=True, surfaces=[top(0.82, 0.75, 0.82)])
    T('pp-shell-chair', 'Shell-back chair', 'rest', 'palazzo deco', 'floor', [0.5, 0.92, 0.5], 'pop-seat', [
        legs(0.33, 0.32, 0.43, 0.014, 'b', GL, 0.022, splay=4, n=10), box(0.44, 0.05, 0.42, 0, 0.42, 0.02, 'b', GL, r=0.02), box(0.41, 0.07, 0.39, 0, 0.46, 0.025, 'a', ST, r=0.03),
        [orb(0.05, 0.235, 0.026, math.sin(math.radians(a)) * 0.2, 0.47 + math.cos(math.radians(a)) * 0.215, -0.185, 'b', GL, n=10, e=[-6, 0, -a]) for a in (-58, -35, -12, 12, 35, 58)], orb(0.065, 0.05, 0.035, 0, 0.5, -0.17, 'b', GL, n=12)],
      'seat', tuck=True, seats=[seat(0, 0.51, 0.06)])
    T('pp-wave-sideboard', 'Gloss wave sideboard', 'table', 'palazzo soft', 'floor', [1.6, 0.8, 0.46], 'pop-case', [
        box(1.5, 0.08, 0.36, 0, 0, 0, 'b', GL, r=0), box(1.52, 0.68, 0.38, 0, 0.08, 0, 'a', GL, r=0.02), box(1.6, 0.04, 0.46, 0, 0.76, 0, 'd', MA, r=0.015), [[orb(0.0625, 0.32, 0.035, s * (0.0625 + i * 0.125), 0.42, 0.19, 'a', GL, n=10, g=g) for i in range(6)] for s, g in ((-1, 'l'), (1, 'r'))], [orb(0.026, x=s * 0.055, y=0.44, z=0.235, c='c', f=GL, n=10, g=g) for s, g in ((-1, 'l'), (1, 'r'))]],
      'open', back=True, surfaces=[top(1.5, 0.8, 0.4)], hinge={'l': door(-0.75, 0.18), 'r': door(0.75, 0.18, 100)})
    T('pp-cabana-bed', 'Cabana bed', 'rest', 'palazzo coastal', 'floor', [1.72, 1.4, 2.16], 'pop-seat', [
        [orb(0.05, x=sx * 0.72, y=0.05, z=z, c='b', f=GL, n=12) for sx in (-1, 1) for z in (0.92, -0.9)], box(1.66, 0.2, 2.02, 0, 0.09, 0.05, 'a', ST, r=0.03), box(1.68, 0.82, 0.1, 0, 0.2, -1.0, 'a', ST, r=0.02), [slab(0.3, 0.1, x, y, -1.05, 'a', ST, 0.02, 24, e=[90, 0, 0]) for x, y in ((-0.54, 1.0), (0, 1.08), (0.54, 1.0))], box(0.9, 0.2, 0.1, 0, 0.98, -1.0, 'a', ST, r=0.01),
        [ring(0.3, 0.014, x, y, -0.95, 'd', LI, arc=180, n=16, e=[0, 0, a]) for x, y, a in ((-0.54, 1.0, 24), (0.54, 1.0, -24), (0, 1.08, 0))],
        box(1.52, 0.18, 1.86, 0, 0.27, 0.08, '#fbf4e6', LI, r=0.05), box(1.64, 0.17, 1.28, 0, 0.33, 0.42, 'c', LI, r=0.05), box(1.66, 0.13, 0.26, 0, 0.395, -0.24, '#fbf4e6', LI, r=0.05), [pillow(0.64, 0.4, s * 0.36, 0.44, -0.72, '#fbf4e6', LI, -24, t=0.1) for s in (-1, 1)], roll(0.085, 0.7, 0, 0.535, -0.44, 'd', LI)],
      'seat', back=True, seats=[seat(0, 0.51, 0.15, 'lie')])
    T('pp-gloss-nightstand', 'Scalloped side cabinet', 'table', 'palazzo', 'floor', [0.48, 0.55, 0.42], 'pop-case', [
        box(0.4, 0.05, 0.34, 0, 0, 0, 'b', GL, r=0), box(0.44, 0.44, 0.38, 0, 0.05, 0, 'a', GL, r=0.03), box(0.48, 0.045, 0.42, 0, 0.505, 0, 'b', GL, r=0.018), scallops(6, 0.04, 0.46, 0, 0.503, 0.2, 'b', GL, 0.02, 10), box(0.36, 0.17, 0.016, 0, 0.27, 0.19, 'a', GL, r=0.006, g='o'), box(0.32, 0.12, 0.28, 0, 0.29, 0.03, '#f3e8cf', LI, r=0, g='o'), box(0.36, 0.17, 0.016, 0, 0.08, 0.19, 'a', GL, r=0.006), orb(0.022, x=0, y=0.36, z=0.215, c='c', f=GL, n=10, g='o'), orb(0.022, x=0, y=0.17, z=0.215, c='c', f=GL, n=10)],
      'open', back=True, hinge={'o': slide(0.17)}, surfaces=[top(0.44, 0.55, 0.38)])
    T('pp-glass-vases', 'Colored glass vases', 'small', 'palazzo deco thrifted', 'small', [0.44, 0.4, 0.2], 'pop-glass', [
        lathe([[0, 0], [0.05, 0], [0.075, 0.05], [0.07, 0.11], [0.028, 0.17], [0.024, 0.26], [0.055, 0.32], [0.045, 0.315], [0.015, 0.26]], -0.13, 0, 0, 'a', GL, seg=16), hoop(0.027, 0.009, -0.13, 0.18, 0, 'c', GL), [tube([[-0.13 + s * 0.026, 0.25, 0], [-0.13 + s * 0.075, 0.23, 0], [-0.13 + s * 0.07, 0.15, 0], [-0.13 + s * 0.045, 0.13, 0]], 0.007, 'c', GL, n=3) for s in (-1, 1)],
        orb(0.055, 0.05, 0.055, 0.02, 0.05, 0.04, 'b', GL, n=14), orb(0.04, 0.036, 0.04, 0.02, 0.125, 0.04, 'b', GL, n=12), lathe([[0.02, 0], [0.018, 0.04], [0.05, 0.075], [0.044, 0.073], [0.012, 0.04]], 0.02, 0.145, 0.04, 'b', GL, seg=12), lathe([[0, 0], [0.045, 0], [0.05, 0.01], [0.02, 0.03], [0.02, 0.05], [0.052, 0.1], [0.062, 0.2], [0.053, 0.2], [0.04, 0.1], [0, 0.07]], 0.15, 0, -0.01, 'd', GL, seg=16), [orb(0.012, x=0.15 + math.sin(a) * 0.057, y=0.14, z=-0.01 + math.cos(a) * 0.057, c='c', f=GL, n=6) for a in round_(8)]],
      'spin')
    T('pp-stack-lamp', 'Glass stack lamp', 'light', 'palazzo soft', 'small', [0.38, 0.58, 0.38], 'pop-lamp', [
        slab(0.085, 0.02, 0, 0, 0, 'b', GL, 0.006, 20), orb(0.07, 0.055, 0.07, 0, 0.07, 0, 'c', GL, n=14), orb(0.055, 0.045, 0.055, 0, 0.165, 0, 'd', GL, n=14), orb(0.045, 0.036, 0.045, 0, 0.24, 0, 'c', GL, n=12), cyl(0.008, 0.08, 0, 0.27, 0, BRASS, ME, n=8), shade(0, 0.33, 0, 0.09, 0.18, 0.21, 'a', None, 22), [orb(0.022, 0.02, 0.008, math.sin(a) * 0.18, 0.33, math.cos(a) * 0.18, 'b', GL, n=6, e=[0, math.degrees(a), 0]) for a in round_(22)], hoop(0.09, 0.005, 0, 0.54, 0, 'b', GL)],
      'lamp', light={'y': 0.45, 'r': 2.6})
    T('pp-totem-lamp', 'Totem floor lamp', 'light', 'palazzo', 'floor', [0.52, 1.66, 0.52], 'pop-lamp', [
        slab(0.17, 0.03, 0, 0, 0, 'b', GL, 0.01, 26), [orb(q, q * 0.8, q, 0, y, 0, c, GL, n=16) for q, y, c in ((0.1, 0.11, 'c'), (0.085, 0.255, 'd'), (0.07, 0.375, 'b'), (0.055, 0.475, 'c'))], cyl(0.014, 0.8, 0, 0.5, 0, 'b', GL, n=10), orb(0.04, 0.034, 0.04, 0, 0.85, 0, 'd', GL, n=12), shade(0, 1.28, 0, 0.12, 0.25, 0.32, 'a', None, 26), [orb(0.032, 0.028, 0.012, math.sin(a) * 0.25, 1.278, math.cos(a) * 0.25, 'c', GL, n=6, e=[0, math.degrees(a), 0]) for a in round_(24)], hoop(0.12, 0.006, 0, 1.598, 0, 'c', GL), orb(0.028, x=0, y=1.63, z=0, c='c', f=GL, n=10)],
      'lamp', light={'y': 1.4, 'r': 3.7})
    T('pp-petal-mirror', 'Glass petal mirror', 'wall', 'palazzo deco', 'wall', [0.98, 0.98, 0.08], 'pop-glass', [
        [orb(0.055, 0.14, 0.014, math.sin(t) * 0.35, math.cos(t) * 0.35, 0.02, 'a', GL, n=8, e=[0, 0, -math.degrees(t)]) for t in round_(16)], [orb(0.035, 0.1, 0.016, math.sin(t) * 0.33, math.cos(t) * 0.33, 0.036, 'b', GL, n=8, e=[0, 0, -math.degrees(t)]) for t in round_(16, 0.5)], slab(0.28, 0.03, 0, 0, 0.02, 'c', GL, 0.01, 28, e=[90, 0, 0]), slab(0.25, 0.012, 0, 0, 0.042, '#dfeaee', GL, 0.003, 28, e=[90, 0, 0]), [orb(0.017, x=math.sin(t) * 0.265, y=math.cos(t) * 0.265, z=0.055, c='d', f=GL, n=6) for t in round_(16)]],
      'closet')
    def plate(x, y, q, c, art): return [lathe([[0, 0], [q * 0.6, 0], [q, 0.022], [q * 0.98, 0.028], [q * 0.62, 0.012], [0, 0.012]], x, y, 0.004, 'b', GL, seg=20, e=[90, 0, 0]), ring(q * 0.9, 0.007, x, y, 0.027, c, GL, n=20), move(art, x, y, 0.018)]
    lemon = [orb(0.045, 0.034, 0.006, 0, 0, 0, 'd', GL, n=10, e=[0, 0, 20]), shape('leaf', 0.03, 0.07, 0.006, 0.03, 0.045, 0, '#3f7f4f', n=4, e=[0, 0, -60]), shape('leaf', 0.03, 0.07, 0.006, -0.02, 0.05, 0, '#3f7f4f', n=4, e=[0, 0, 50])]
    fish = [orb(0.06, 0.028, 0.006, -0.01, 0, 0, 'a', GL, n=12), shape('tri', 0.05, 0.05, 0.008, 0.065, 0, 0, 'a', GL, n=4, e=[0, 0, 90]), disc(0.006, 0.004, -0.045, 0.007, 0.006, '#2a2a33', None, n=6), [box(0.004, 0.036, 0.004, -0.02 + i * 0.02, -0.018, 0.004, 'c', GL, r=0) for i in range(3)]]
    T('pp-painted-plates', 'Painted plates', 'wall', 'palazzo thrifted coastal', 'wall', [1.12, 0.98, 0.06], 'pop-rug', [
        plate(0, 0.03, 0.2, 'a', size(fish, 1.6)), plate(-0.37, 0.2, 0.155, 'c', size(lemon, 1.3)), plate(0.37, 0.22, 0.145, 'd', [shape('flower', 0.16, 0.16, 0.006, 0, 0, 0, 'c', GL, n=5), disc(0.024, 0.006, 0, 0, 0.004, 'd', GL, n=8)]), plate(-0.34, -0.2, 0.17, 'a', [shape('flower', 0.17, 0.17, 0.006, 0, 0, 0, 'a', GL, n=5), disc(0.028, 0.006, 0, 0, 0.004, 'd', GL, n=8)]), plate(0.35, -0.17, 0.18, 'c', size(lemon, 1.4)), plate(0.03, -0.34, 0.12, 'd', [tube([[-0.06, 0.03 - i * 0.03, 0], [-0.03, 0.045 - i * 0.03, 0], [0, 0.03 - i * 0.03, 0], [0.03, 0.045 - i * 0.03, 0], [0.06, 0.03 - i * 0.03, 0]], 0.005, 'a', GL, n=2) for i in range(3)]), plate(-0.02, 0.38, 0.105, 'c', [disc(0.03, 0.005, 0, 0, 0, 'd', GL, n=10), [box(0.007, 0.022, 0.004, math.sin(t) * 0.048, math.cos(t) * 0.048 - 0.011, 0, 'd', GL, r=0, e=[0, 0, -math.degrees(t)]) for t in round_(8)]])],
      'wobble')
    T('pp-cabana-rug', 'Cabana stripe rug', 'rug', 'palazzo coastal', 'rug', [2.5, 0.04, 1.7], 'pop-rug', [
        box(2.4, 0.02, 1.6, 0, 0, 0, 'b', LI, r=0), [box(0.2, 0.012, 1.6, -1.0 + i * 0.4, 0.014, 0, 'a', LI, r=0) for i in range(6)], [box(2.42, 0.014, 0.05, 0, 0.0145, s * 0.79, 'c', LI, r=0) for s in (-1, 1)], [[slab(0.05, 0.02, -1.15 + i * 0.1, 0, s * 0.8, 'c', LI, 0.004, 10) for i in range(24)] for s in (-1, 1)]])
    T('pp-garden-stool', 'Glazed garden stool', 'table', 'palazzo coastal thrifted', 'floor', [0.4, 0.47, 0.4], 'pop-case', [
        lathe([[0, 0], [0.13, 0], [0.15, 0.03], [0.185, 0.14], [0.19, 0.24], [0.18, 0.34], [0.15, 0.44], [0.13, 0.47], [0, 0.47]], c='a', f=GL, seg=26), band(0.152, 0.012, 0, 0.05, 0, 'b', GL), band(0.158, 0.012, 0, 0.415, 0, 'b', GL), [orb(0.03, 0.05, 0.012, math.sin(t) * 0.183, 0.235, math.cos(t) * 0.183, 'c' if i % 2 else 'b', GL, n=8, e=[0, math.degrees(t), 0]) for i, t in enumerate(round_(10))], [orb(0.012, x=math.sin(t) * 0.158, y=0.09, z=math.cos(t) * 0.158, c='c', f=GL, n=6) for t in round_(14)]],
      'wobble', surfaces=[top(0.24, 0.47, 0.24)])
    gl = ['#4fb3b5', '#f0a9b0', '#f2cb52', '#e0472f', '#2f8a63', '#8c4a78']
    def goblet(x, y, z, c): return lathe([[0, 0], [0.028, 0], [0.006, 0.012], [0.006, 0.05], [0.028, 0.065], [0.036, 0.13], [0.031, 0.13], [0, 0.07]], x, y, z, c, GL, seg=10)
    T('pp-arch-cabinet', 'Glassware cabinet', 'table', 'palazzo deco', 'floor', [1.0, 2.05, 0.42], 'pop-case', [
        box(0.94, 0.06, 0.34, 0, 0, 0, 'b', GL, r=0), box(1.0, 0.62, 0.42, 0, 0.06, 0, 'a', GL, r=0.015), [[slab(0.13, 0.014, s * 0.24 + t * 0.105, 0.37 + u * 0.12, 0.208, 'a', GL, 0.004, 12, e=[90, 0, 0], g=g) for t in (-1, 1) for u in (-1, 1)] for s, g in ((-1, 'l'), (1, 'r'))], [orb(0.02, x=s * 0.045, y=0.37, z=0.23, c='c', f=GL, n=8, g=g) for s, g in ((-1, 'l'), (1, 'r'))],
        [box(0.05, 0.9, 0.36, s * 0.475, 0.68, -0.02, 'a', GL, r=0.006) for s in (-1, 1)], ring(0.475, 0.0255, 0, 1.575, -0.02, 'a', GL, arc=180, sc=[1, 1, 7.0], n=28), box(0.92, 0.9, 0.012, 0, 0.68, -0.18, 'd', LI, r=0), slab(0.46, 0.012, 0, 1.57, -0.186, 'd', LI, 0.002, 28, e=[90, 0, 0]), [box(0.9, 0.014, 0.32, 0, y, -0.02, 'b', GL, r=0) for y in (0.98, 1.28, 1.58)],
        [goblet(x, 0.682, z, gl[i % 6]) for i, (x, z) in enumerate(((-0.36, 0), (-0.25, 0.04), (-0.14, -0.02), (-0.03, 0.03)))], lathe([[0, 0], [0.05, 0], [0.08, 0.05], [0.07, 0.1], [0.025, 0.15], [0.024, 0.2], [0.045, 0.22]], 0.16, 0.682, 0, gl[4], GL, seg=14), lathe([[0, 0], [0.04, 0], [0.06, 0.06], [0.03, 0.14], [0.02, 0.17], [0.04, 0.19]], 0.33, 0.682, 0, gl[0], GL, seg=14), [slab(0.1, 0.012, x, 1.09, -0.13, '#fbf5e8', GL, 0.004, 16, e=[78, 0, 0]) for x in (-0.3, 0.0, 0.3)], [slab(0.055, 0.004, x, 1.092, -0.112, c, GL, 0.001, 12, e=[78, 0, 0]) for x, c in ((-0.3, gl[0]), (0, gl[3]), (0.3, gl[2]))], [goblet(x, 0.996, 0.07, gl[(i + 2) % 6]) for i, x in enumerate((-0.16, 0.15))], [goblet(x, 1.294, 0.0, gl[(i + 3) % 6]) for i, x in enumerate((-0.36, -0.26, 0.26, 0.36))], lathe([[0, 0], [0.05, 0], [0.02, 0.03], [0.04, 0.06], [0.13, 0.1], [0.12, 0.105], [0, 0.07]], 0, 1.294, 0, gl[1], GL, seg=16)],
      'open', back=True, surfaces=[top(0.56, 1.594, 0.28, 0, -0.02)], hinge={'l': door(-0.48, 0.2), 'r': door(0.48, 0.2, 100)})
    T('pp-lemon-print', 'Lemon arcade print', 'wall', 'palazzo coastal', 'wall', [0.95, 1.25, 0.05], 'pop-rug', [
        picture(0.95, 1.25, 0, 0, 0, 'a', GL, 'b', 0.035, [shape('arch', 0.68, 1.0, 0.006, 0, -0.03, 0.002, 'a', GL, n=10), shape('arch', 0.54, 0.86, 0.008, 0, -0.1, 0.005, 'b', n=10), box(0.68, 0.06, 0.006, 0, -0.54, 0.008, 'c', r=0), [orb(0.085, 0.066, 0.006, x, y, 0.014, 'd', None, n=12, e=[0, 0, a]) for x, y, a in ((-0.1, 0.02, 24), (0.1, -0.08, -18), (-0.05, -0.22, 10))], [orb(0.018, 0.016, 0.006, x, y, 0.014, 'd', None, n=6) for x, y in ((-0.18, -0.01), (0.19, -0.11), (-0.135, -0.235))], [shape('leaf', 0.07, 0.2, 0.006, x, y, 0.012, '#3f7f4f', n=5, e=[0, 0, a]) for x, y, a in ((-0.02, 0.15, -30), (-0.17, 0.14, 40), (0.16, 0.05, -50), (0.04, -0.3, -110), (-0.17, -0.12, 80))], tube([[0, 0.31, 0.01], [-0.02, 0.12, 0.012], [0.02, -0.05, 0.012]], 0.006, '#7a5a3a', n=2)])],
      'wobble')
    T('pp-lemon-tree', 'Lemon tree in stripes', 'green', 'palazzo coastal farmhouse', 'floor', [0.72, 1.62, 0.72], 'pop-pot', [
        slab(0.2, 0.34, 0, 0.0, 0, 'a', ST, 0.015, 26), [slab(0.034, 0.02, math.sin(a) * 0.2, 0.315, math.cos(a) * 0.2, 'a', ST, 0.004, 8) for a in round_(18)], cyl(0.185, 0.01, 0, 0.332, 0, '#5b3f2f', n=15), tube([[0, 0.3, 0], [0.015, 0.7, 0.01], [-0.01, 1.0, 0]], 0.02, '#7a5a3a', 'woody', n=4),
        bush(0, 1.24, 0, 0.32, 0.32, 0.32, 230, ['b', 'b', 'c'], 0.12, 0.034, 9, -0.85), [orb(0.038, 0.048, 0.038, math.sin(a) * q, y, math.cos(a) * q, 'd', GL, n=8, g='sway') for a, q, y in ((0.2, 0.31, 1.2), (1.1, 0.3, 1.36), (-0.7, 0.29, 1.4), (-1.3, 0.3, 1.12), (0.75, 0.28, 1.05), (2.4, 0.3, 1.25), (-2.4, 0.3, 1.3), (0.0, 0.2, 1.52), (-0.35, 0.29, 1.03))]],
      'bloom')
    T('pp-tomato-bowl', 'Scalloped fruit bowl', 'kitchen', 'palazzo cherry coastal', 'small', [0.38, 0.24, 0.38], 'pop-glass', [
        lathe([[0, 0], [0.08, 0], [0.085, 0.012], [0.03, 0.03], [0.03, 0.055], [0.09, 0.08], [0.15, 0.125], [0.142, 0.128], [0.08, 0.095], [0, 0.085]], c='a', f=GL, seg=22), [orb(0.024, 0.02, 0.024, math.sin(t) * 0.155, 0.13, math.cos(t) * 0.155, 'b', GL, n=7) for t in round_(16)],
        group([[orb(0.044, 0.038, 0.044, x, y, z, '#d8432e', GL, n=10), cone(0.018, 0.008, x, y + 0.034, z, '#3f7f4f', n=5)] for x, y, z in ((-0.06, 0.14, 0.03), (0.055, 0.14, -0.035), (0.0, 0.195, 0.0))], 'food'), group([orb(0.036, 0.046, 0.036, x, y, z, '#f2cb52', GL, n=9, e=[60, a, 0]) for x, y, z, a in ((0.05, 0.14, 0.06, 30), (-0.035, 0.14, -0.065, 100), (0.045, 0.2, 0.03, 60))], 'food')],
      'eat')
    T('pp-lacquer-wardrobe', 'High-gloss wardrobe', 'table', 'palazzo deco', 'floor', [1.2, 2.1, 0.58], 'pop-case', [
        box(1.1, 0.08, 0.48, 0, 0, 0, 'b', GL, r=0), box(1.16, 0.03, 0.52, 0, 0.08, 0, 'a', GL, r=0), [box(0.03, 1.84, 0.52, s * 0.565, 0.08, 0, 'a', GL, r=0.004) for s in (-1, 1)], box(1.1, 1.84, 0.02, 0, 0.08, -0.25, 'd', LI, r=0), box(1.2, 0.05, 0.56, 0, 1.92, 0, 'a', GL, r=0.012), scallops(9, 0.068, 1.18, 0, 1.97, 0.0, 'a', GL, 0.54, 12), scallops(9, 0.036, 1.18, 0, 1.975, 0.278, 'c', GL, 0.012, 10),
        rod(0.012, 1.1, 0, 1.75, 0, BRASS, ME, n=8), [dress(-0.42 + i * 0.12, 1.755, 0, l, c, LI, 0.2, fl, 0) for i, (c, l, fl) in enumerate(((gl[3], 0.95, 1.1), ('#f6ecd6', 0.7, 0.8), (gl[0], 1.0, 1.0), (gl[2], 0.75, 1.0), (gl[1], 1.05, 1.1), (gl[4], 0.8, 0.8), (gl[5], 0.98, 1.0), ('#2f59ad', 0.72, 0.8)))], [bag(x, 0.115, 0.02, 0.24, 0.17, 0.12, c) for x, c in ((-0.3, gl[1]), (0.05, gl[2]))],
        [box(0.555, 1.8, 0.025, s * 0.282, 0.1, 0.268, 'a', GL, r=0.006, g=g) for s, g in ((-1, 'l'), (1, 'r'))], [[tube([[s * 0.282 - 0.2, 0.2, 0.284], [s * 0.282 - 0.2, 1.62, 0.284], [s * 0.282, 1.8, 0.284], [s * 0.282 + 0.2, 1.62, 0.284], [s * 0.282 + 0.2, 0.2, 0.284]], 0.009, 'c', GL, n=3, g=g), orb(0.026, x=s * 0.045, y=0.98, z=0.3, c='c', f=GL, n=10, g=g)] for s, g in ((-1, 'l'), (1, 'r'))]],
      'closet', back=True, hinge={'l': door(-0.56, 0.26, -105), 'r': door(0.56, 0.26, 105)})
    T('pp-twist-candles', 'Twisted candles', 'light', 'palazzo cherry', 'small', [0.4, 0.42, 0.16], 'pop-glass', [
        [[lathe([[0, 0], [0.045, 0], [0.05, 0.012], [0.02, 0.03], [0.02, 0.045], [0.034, 0.065], [0.02, 0.08], [0, 0.08]], x, 0, z, 'a', GL, seg=12), [tube([[x + math.cos(t * 2.1 + o) * 0.0065, 0.078 + h * t / 7, z + math.sin(t * 2.1 + o) * 0.0065] for t in range(8)], 0.008, c, None, n=2) for o in (0, math.pi)], cone(0.008, 0.032, x, 0.08 + h, z, '#ffd27a', n=6, g='glow')] for x, z, h, c in ((-0.13, 0, 0.24, 'b'), (0.0, 0.03, 0.29, 'c'), (0.13, -0.01, 0.2, 'd'))]],
      'lamp', light={'y': 0.38, 'col': '#ffb866', 'r': 2.0})
    T('pp-cabana-tub', 'Cabana stripe tub', 'bath', 'palazzo', 'floor', [1.72, 0.98, 0.84], 'pop-case', [
        lathe([[0, 0.1], [0.24, 0.1], [0.3, 0.15], [0.37, 0.35], [0.4, 0.56], [0.43, 0.585], [0.42, 0.605], [0.385, 0.59], [0.35, 0.4], [0.28, 0.22], [0, 0.2]], c='b', f=GL, seg=36, sc=[2.0, 1, 0.97]), band(0.425, 0.016, 0, 0.592, 0, 'a', GL, 40, sc=[2.0, 1, 0.97]),
        [tub_stripe(i / 22 * 360) for i in range(22)], [orb(0.055, 0.065, 0.055, sx * 0.48, 0.065, sz * 0.2, 'c', GL, n=12) for sx in (-1, 1) for sz in (-1, 1)], slab(0.355, 0.004, 0, 0.47, 0, '#a9dde0', None, 0.001, 32, g='water', sc=[2.0, 1, 0.97]), [orb(q, x=x, y=0.485, z=z, c='#ffffff', n=8) for x, z, q in ((-0.4, 0.1, 0.05), (-0.32, 0.05, 0.06), (-0.44, -0.02, 0.045), (-0.3, -0.06, 0.04), (0.3, 0.12, 0.04), (0.37, 0.08, 0.05))],
        tube([[0.0, 0.0, -0.4], [0.0, 0.8, -0.4], [0.0, 0.93, -0.36], [0.0, 0.95, -0.27], [0.0, 0.86, -0.22]], 0.014, BRASS, ME, n=5), rod(0.01, 0.16, 0, 0.72, -0.4, BRASS, ME, n=8)],
      'water', back=True, seats=[seat(-0.2, 0.42, 0.0)])
    T('pp-shell-basin', 'Shell basin', 'bath', 'palazzo coastal deco', 'floor', [0.7, 1.0, 0.52], 'pop-case', [
        lathe([[0, 0], [0.18, 0], [0.19, 0.03], [0.12, 0.08], [0.09, 0.2], [0.08, 0.45], [0.11, 0.62], [0.17, 0.72], [0.19, 0.75]], c='a', f=GL, seg=22), hoop(0.1, 0.02, 0, 0.13, 0, 'c', GL), [orb(0.09, 0.055, 0.2, math.sin(math.radians(t)) * 0.17, 0.79, math.cos(math.radians(t)) * 0.13 - 0.04, 'b', GL, n=10, e=[-12, t, 0]) for t in range(-100, 101, 25)], slab(0.2, 0.05, 0, 0.8, -0.02, 'b', GL, 0.01, 24, sc=[1.2, 1, 0.8]), slab(0.17, 0.004, 0, 0.851, -0.01, '#a9dde0', None, 0.001, 22, g='water', sc=[1.25, 1, 0.8]), box(0.5, 0.06, 0.1, 0, 0.8, -0.2, 'b', GL, r=0.02), tube([[0, 0.85, -0.2], [0, 0.97, -0.2], [0, 1.0, -0.14], [0, 0.95, -0.08]], 0.012, 'c', GL, n=4), [orb(0.026, x=s * 0.12, y=0.88, z=-0.2, c='c', f=GL, n=10) for s in (-1, 1)]],
      'water', back=True)
