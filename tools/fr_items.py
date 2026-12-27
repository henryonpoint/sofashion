"""The few pieces that the two French homes needed and nobody had: a gilded canopy bed, mirrors like tall windows, a crystal chandelier, gilded chairs, a painted harpsichord,
orange trees in white boxes, and what stands on a Paris balcony. Run: python3 tools/fr_items.py. Writes items-chateau.json and colors-chateau.json.
Slots: a fabric or paint, b gilding or frame, c accent, d bedding, glass or stone."""
from mag_kit import *
S_ = Shelf('luxurious', 'chateau')
V, MT, M = 'velvet', 'metal', 'marble'

def curtain(rows, n=13, c='a', f=V, th=0.01, waves=4, **k):
    """Gathered cloth. rows from top to bottom: (y, from x, to x, z, how deep the folds are, and how much z changes on the way)."""
    pts = []
    for y, x0, x1, z, deep, *more in rows:
        dz = more[0] if more else 0
        for i in range(n):
            t = i / (n - 1)
            pts.append([R3(x0 + (x1 - x0) * t), R3(y), R3(z + dz * t + math.sin(t * waves * 6.283) * deep)])
    return part('cloth', (th,), (0, 0, 0), c, f, pts=pts, n=n, **k)

def crown_leaf(y, z, k=1.0, c='b'):
    """Leaves and two scrolls in gold, for the top of a frame."""
    return [flat('leaf', 0.13 * k, 0.24 * k, 0.045, 0, y + 0.07 * k, z, c, MT, n=5), [flat('leaf', 0.09 * k, 0.17 * k, 0.035, s * 0.085 * k, y + 0.03 * k, z, c, MT, n=5, e=[0, 0, -s * 48]) for s in (-1, 1)],
            [tube(0.014 * k, [[s * 0.1 * k, y - 0.02 * k, z], [s * 0.2 * k, y + 0.05 * k, z], [s * 0.3 * k, y + 0.0 * k, z], [s * 0.27 * k, y - 0.06 * k, z], [s * 0.4 * k, y - 0.08 * k, z]], c, MT, n=4) for s in (-1, 1)]]

# ---------- the bed: a crown on the wall, curtains swept to both sides, a gilded head and foot ----------
def crown_bed():
    Z = -1.02
    head = [part('arch', (1.86, 1.62, 0.07, 0.075), (0, 0.08, Z), 'b', MT, flare=0.62, n=16), part('arch', (1.73, 1.54, 0.07), (0, 0.09, Z + 0.0), 'a', V, flare=0.62, n=16), crown_leaf(1.72, Z + 0.05, 1.15)]
    tufts = [ball(0.017, 0.017, 0.01, x, y, Z + 0.036, 'b', MT, n=5) for x, y in [(i * 0.3, 0.98) for i in range(-2, 3)] + [(i * 0.3 + 0.15, 1.2) for i in range(-2, 2)] + [(-0.3, 1.42), (0, 1.42), (0.3, 1.42)]]
    foot = [part('arch', (1.86, 0.68, 0.06, 0.065), (0, 0.1, 1.05), 'b', MT, flare=0.22, n=12), part('arch', (1.75, 0.61, 0.05), (0, 0.11, 1.05), 'a', V, flare=0.22, n=12), flat('leaf', 0.1, 0.17, 0.05, 0, 0.8, 1.055, 'b', MT, n=5)]
    ring_ = [oval(0.52, 0.34, 2.56, 0.026, z=-0.74, n=26), oval(0.54, 0.36, 2.44, 0.014, z=-0.74, n=26)]
    top = [curtain([(2.57, -0.5, 0.5, -0.74, 0.0)] , c='a')] if False else []
    gems = []
    for i in range(9):
        a = math.radians(-100 + i * 25)
        x, z = math.sin(a) * 0.52, -0.74 + math.cos(a) * 0.34
        gems += [flat('leaf', 0.07, 0.15 if i % 2 else 0.2, 0.03, x, 2.64 if i % 2 else 2.67, z, 'b', MT, n=4, e=[0, math.degrees(a), 0])]
    # A flounce of soft loops round the crown.
    fl = []
    for i in range(5):
        a = math.radians(-76 + i * 38)
        x, z = math.sin(a) * 0.535, -0.74 + math.cos(a) * 0.355
        fl += [flat('half', 0.36, 0.34, 0.03, x, 2.44, z, 'c', V, n=6, e=[0, math.degrees(a), 180])]
    side = [curtain([(2.5, -0.5, -0.06, -0.62, 0.02, 0.2), (2.2, -0.66, -0.2, -0.62, 0.03, 0.2), (1.85, -0.9, -0.5, -0.66, 0.035, 0.12), (1.5, -1.06, -0.78, -0.7, 0.03, 0.06), (1.24, -1.1, -0.92, -0.72, 0.014, 0.0), (0.95, -1.13, -0.88, -0.72, 0.026, 0.0), (0.5, -1.14, -0.84, -0.72, 0.034, 0.0), (0.02, -1.15, -0.8, -0.72, 0.04, 0.0)], mir='x'),
            ring(0.095, 0.017, -1.01, 1.25, -0.72, 'b', MT, e=[90, 0, 0], mir='x', n=12), tube(0.02, [[-1.0, 1.24, -0.62], [-0.97, 1.05, -0.62], [-0.98, 0.95, -0.62]], 'b', MT, n=3, mir='x')]
    back = [curtain([(2.5, -0.46, 0.46, -0.98, 0.02), (2.1, -0.62, 0.62, -1.0, 0.03), (1.5, -0.86, 0.86, -1.02, 0.03), (0.9, -0.9, 0.9, -1.06, 0.02)], n=21, c='c', f='linen', waves=7)]
    rail = [box(1.84, 0.2, 2.02, 0, 0.17, 0.02, 'b', MT, r=0.03), box(1.86, 0.03, 2.03, 0, 0.27, 0.02, 'a', V, r=0.01), cabriole(0.86, 0.98, 0.2, 0.02, 0.028, 'b', MT)]
    return [head, tufts, foot, ring_, gems, fl, side, back, rail, bed(1.72, 0.34, 2.0, 0.03, tf=V)]
S_.add('chateau-bed', 'Gilded canopy bed', 'rest', crown_bed(), 'seat', back=True, seats=lie(0.6), styles='paris palazzo', cols='-bed')

# ---------- mirrors as tall as the windows, in small panes ----------
def panes_():
    W, H = 1.04, 2.5
    y0 = -H / 2
    out = [part('arch', (W, H, 0.05, 0.07), (0, y0, 0.03), 'b', MT, n=18), part('arch', (W - 0.1, H - 0.05, 0.02), (0, y0 + 0.03, 0.02), 'd', 'gloss', n=18)]
    out += [box(0.018, H - 0.3, 0.02, x, y0 + 0.05, 0.036, 'b', MT, r=0) for x in (-0.16, 0.16)] + [box(W - 0.12, 0.018, 0.02, 0, y0 + 0.42 + i * 0.4, 0.036, 'b', MT, r=0) for i in range(5)]
    out += [box(W + 0.06, 0.09, 0.09, 0, y0, 0.045, 'b', MT, r=0.012), box(W - 0.02, 0.05, 0.07, 0, y0 + 0.09, 0.04, 'a', None, r=0.01)]
    # Light from the windows across the glass.
    out += [box(w, 1.5, 0.004, x, y0 + 0.4, 0.031, '#f3f9fa', None, r=0, e=[0, 0, -14]) for w, x in ((0.13, -0.12), (0.05, 0.06))]
    return out + move(crown_leaf(0, 0, 0.85), 0, H / 2 - 0.13, 0.06) + [ball(0.035, 0.035, 0.02, s * (W / 2 - 0.02), H / 2 - W / 2 - 0.04, 0.05, 'b', MT, n=8) for s in (-1, 1)]
S_.add('chateau-mirror', 'Mirror hall panel', 'wall', panes_(), 'closet', place='wall', styles='paris palazzo deco', cols='-glass')

# ---------- a chandelier full of crystal ----------
def lustre():
    out = [cyl(0.07, 0.035, 0, -0.035, 0, 'b', MT, 0.09, n=12), cyl(0.009, 0.34, 0, -0.36, 0, 'b', MT, n=6), lathe([[0, 0], [0.03, 0], [0.07, 0.06], [0.04, 0.12], [0.09, 0.24], [0.05, 0.4], [0.07, 0.48], [0.03, 0.58], [0, 0.6]], 0, -0.94, 0, 'c', 'gloss', 14, 2), ball(0.05, 0.06, 0.05, 0, -1.08, 0, 'c', 'gloss', n=10)]
    out += [oval(0.17, 0.17, -0.42, 0.014, n=16), oval(0.2, 0.2, -0.92, 0.012, n=16)]
    for n, R, y, dip in ((8, 0.58, -0.78, 0.13), (5, 0.33, -0.5, 0.08)):
        for i in range(n):
            a = (i + (0.5 if n == 5 else 0)) / n * 6.283; s, k = math.sin(a), math.cos(a); P = lambda r, v: [s * r, v, k * r]
            out += [tube(0.011, [P(0.05, y - 0.02), P(R * 0.45, y - dip), P(R * 0.85, y - dip * 0.8), P(R, y)], 'b', MT, n=2), cyl(0.05, 0.016, s * R, y, k * R, 'b', MT, 0.055, n=6, r=0), cyl(0.014, 0.09, s * R, y + 0.015, k * R, 'a', None, n=5, r=0)] + glow([ball(0.017, 0.032, 0.017, s * R, y + 0.105, k * R, '#ffe0a0', n=5)])
            b = a + 6.283 / n; t, q = math.sin(b), math.cos(b); m, o = math.sin((a + b) / 2), math.cos((a + b) / 2)
            out.append(part('swag', (0.002, 0.03, 0.02), (0, 0, 0), 'd', 'gloss', shape='berry', r=0.016, n=6, pts=[P(R, y - 0.01), [m * R * 0.86, y - dip * 1.5, o * R * 0.86], [t * R, y - 0.01, q * R]]))
            out.append(ball(0.016, 0.042, 0.016, s * R, y - 0.1, k * R, 'd', 'gloss', n=5))
    # Strings of crystal from the top ring to the lower one, and a point below.
    out += [part('swag', (0.002, 0.03, 0.02), (0, 0, 0), 'd', 'gloss', shape='berry', r=0.014, n=9, pts=[[math.sin(a) * 0.17, -0.42, math.cos(a) * 0.17], [math.sin(a) * 0.12, -0.64, math.cos(a) * 0.12], [math.sin(a) * 0.2, -0.92, math.cos(a) * 0.2], [math.sin(a) * 0.07, -1.04, math.cos(a) * 0.07]]) for a in [i * 0.7854 for i in range(8)]]
    return out + [ball(0.03, 0.07, 0.03, 0, -1.2, 0, 'd', 'gloss', n=8)]
S_.add('chateau-chandelier', 'Crystal chandelier', 'light', lustre(), 'lamp', place='hang', light={'y': -0.75, 'col': '#ffe6bd', 'r': 5.2}, styles='paris palazzo deco', cols='-crystal')

# ---------- gilded seats ----------
def gilt_seat(w, back_h, cushions):
    z = -0.27
    out = [cabriole(w / 2 - 0.07, 0.26, 0.33, 0.02, 0.024, 'b', MT), box(w - 0.02, 0.075, 0.62, 0, 0.31, 0, 'b', MT, r=0.025), soft(w - 0.1, 0.13, 0.57, 0, 0.365, 0.015, 'a', V, 0.05)]
    if w > 1.2: out.append(tube(0.022, [[0, 0.012, 0.3], [0, 0.1, 0.27], [0, 0.32, 0.27]], 'b', MT, n=4))
    fl = 0.5 if w > 1.2 else 0.75
    out += [part('arch', (w - 0.06, back_h, 0.05, 0.045), (0, 0.4, z), 'b', MT, flare=fl if w < 1.2 else 0.3, n=14, e=[-7, 0, 0]), part('arch', (w - 0.14, back_h - 0.045, 0.085), (0, 0.41, z + 0.005), 'a', V, flare=fl if w < 1.2 else 0.3, n=14, r=0.03, e=[-7, 0, 0])]
    out += move(crown_leaf(0, 0, 0.62), 0, 0.4 + back_h - 0.005, z - 0.075)
    out += [tube(0.02, [[w / 2 - 0.05, 0.74, z + 0.02], [w / 2 + 0.005, 0.7, -0.05], [w / 2 + 0.012, 0.67, 0.12], [w / 2 - 0.03, 0.56, 0.17], [w / 2 - 0.05, 0.38, 0.15]], 'b', MT, n=5, mir='x'), box(0.07, 0.05, 0.22, w / 2 - 0.002, 0.7, -0.02, 'a', V, r=0.022, mir='x', e=[6, 0, 0]), flat('leaf', 0.08, 0.13, 0.035, 0, 0.345, 0.315, 'b', MT, n=5)]
    return out + cushions
S_.add('chateau-sofa', 'Gilded sofa', 'rest', gilt_seat(1.86, 0.62, [pillow(-0.6, 0.45, -0.1, 0.38, None, 'c', 'linen', -20, 16), pillow(0.6, 0.45, -0.1, 0.38, None, 'c', 'linen', -20, -16), cyl(0.075, 0.42, 0.21, 0.525, -0.1, 'c', V, r=0.03, e=[0, 0, 90])]), 'seat', back=True, seats=sit(-0.48, 0.48, y=0.49, z=0.1), styles='paris palazzo')
S_.add('chateau-armchair', 'Gilded armchair', 'rest', gilt_seat(0.72, 0.68, [box(0.36, 0.24, 0.12, 0, 0.47, -0.13, 'c', 'linen', r=0.05, e=[-16, 0, 0])]), 'seat', seats=sit(0, y=0.49, z=0.1), styles='classic palazzo')

# ---------- a harpsichord with a painted lid ----------
def harpsichord():
    Y = 0.68
    out = [cabriole(0.68, 0.18, Y, 0.03, 0.028, 'b', MT), box(1.5, 0.22, 0.5, 0, Y, -0.02, 'a', None, r=0.012), box(1.53, 0.025, 0.53, 0, Y + 0.21, -0.02, 'b', MT, r=0.006), box(1.53, 0.025, 0.53, 0, Y - 0.005, -0.02, 'b', MT, r=0.006)]
    out += [box(1.42, 0.02, 0.3, 0, Y + 0.225, -0.09, 'c', 'woodx', r=0), box(1.0, 0.05, 0.2, 0, Y + 0.17, 0.165, '#5a3d2e', 'woodx', r=0.004)]
    for j in (0, 1):
        y, z = Y + 0.225 + j * 0.03, 0.2 - j * 0.085
        out += [box(0.94, 0.022, 0.085, 0, y, z, '#fbf5e8', None, r=0), part('box', (0.0025, 0.0235, 0.087), (-0.44, y, z), '#8a7a66', None, r=0, rep=[21, 0.044, 0, 0]), part('box', (0.02, 0.02, 0.05), (-0.418, y + 0.012, z - 0.017), '#4a3328', None, r=0, rep=[20, 0.044, 0, 0])]
    # The lid stands open: a garden with a lake, trees and a small temple, in a gilded frame.
    L = [box(1.5, 0.62, 0.025, 0, 0, 0, 'a', None, r=0.004), box(1.4, 0.52, 0.006, 0, 0.05, 0.014, 'd', None, r=0), box(1.4, 0.2, 0.008, 0, 0.05, 0.015, '#a9bf8d', None, r=0), flat('half', 1.3, 0.2, 0.006, 0.1, 0.24, 0.02, '#c3d1a4', None, n=8), box(0.6, 0.05, 0.004, -0.1, 0.15, 0.024, '#a7cfdb', None, r=0.0)]
    L += [ball(rx, ry, 0.008, x, y, 0.022, c, None, n=9) for x, y, rx, ry, c in ((-0.58, 0.2, 0.12, 0.15, '#7f9c6a'), (-0.44, 0.17, 0.09, 0.1, '#93ad78'), (0.6, 0.2, 0.11, 0.16, '#7f9c6a'), (0.47, 0.18, 0.08, 0.1, '#9db885'), (0.12, 0.42, 0.12, 0.03, '#fffaf0'), (-0.25, 0.46, 0.15, 0.025, '#fffaf0'))]
    L += [flat('half', 0.15, 0.1, 0.01, 0.24, 0.35, 0.026, '#f6ecd8', None, n=8)] + [box(0.012, 0.1, 0.01, 0.185 + i * 0.037, 0.24, 0.026, '#fbf5e8', None, r=0) for i in range(4)]
    L += [box(1.5, 0.03, 0.04, 0, y, 0.01, 'b', MT, r=0.005) for y in (0.02, 0.58)] + [box(0.03, 0.59, 0.04, s * 0.735, 0.02, 0.01, 'b', MT, r=0.005) for s in (-1, 1)]
    for q in level(L):
        x, y, z = q.get('p', [0, 0, 0]); a = math.radians(-12)
        q['p'] = [R3(x), R3(Y + 0.23 + y * math.cos(a)), R3(-0.235 + y * math.sin(a) * 0.18 + z)]
    out += [L, [flat('leaf', 0.09, 0.15, 0.02, s * 0.5, Y + 0.115, 0.235, 'b', MT, n=5, e=[0, 0, s * 90]) for s in (-1, 1)], flat('flower', 0.12, 0.12, 0.02, 0, Y + 0.11, 0.235, 'b', MT, n=2), tube(0.016, [[-0.6, 0.2, 0.05], [-0.25, 0.14, 0.05], [0, 0.2, 0.05], [0.25, 0.14, 0.05], [0.6, 0.2, 0.05]], 'b', MT, n=4)]
    return out
S_.add('chateau-harpsichord', 'Painted harpsichord', 'fun', harpsichord(), 'music', back=True, tune=4, styles='paris palazzo', cols='-paint')

# ---------- lights and trees ----------
S_.add('chateau-floor-lamp', 'Golden candle stand', 'light', [[tube(0.022, [[0, 0.17, 0], [math.sin(a) * 0.12, 0.13, math.cos(a) * 0.12], [math.sin(a) * 0.19, 0.026, math.cos(a) * 0.19], [math.sin(a) * 0.23, 0.026, math.cos(a) * 0.23]], 'b', MT, n=4) for a in (0, 2.094, 4.189)], lathe([[0, 0], [0.13, 0], [0.09, 0.05], [0.04, 0.12], [0.06, 0.3], [0.035, 0.5], [0.05, 0.9], [0.03, 1.02], [0.07, 1.1], [0.04, 1.18], [0, 1.18]], 0, 0.13, 0, 'b', MT, 14, 2), cyl(0.11, 0.025, 0, 0.62, 0, 'a', None, r=0.006, n=14),
    [[tube(0.012, [[0, 1.24, 0], [s * r * 0.5, 1.14, z * 0.5], [s * r, 1.2, z], [s * r, 1.3, z]], 'b', MT, n=2), cyl(0.035, 0.014, s * r, 1.3, z, 'b', MT, 0.042, n=6, r=0), cyl(0.014, 0.16, s * r, 1.31, z, 'c', None, n=5, r=0), glow([ball(0.018, 0.034, 0.018, s * r, 1.47, z, '#ffe0a0', n=6)])] for s, r, z in ((-1, 0.24, 0.0), (1, 0.24, 0.0), (-1, 0.12, 0.17), (1, 0.12, 0.17), (1, 0.0, -0.18))],
    cyl(0.04, 0.02, 0, 1.31, 0, 'b', MT, 0.05, n=8), cyl(0.015, 0.2, 0, 1.33, 0, 'c', None, n=7), glow([ball(0.02, 0.038, 0.02, 0, 1.53, 0, '#ffe0a0', n=6)])], 'lamp', light={'y': 1.45, 'col': '#ffd9a0', 'r': 2.8}, styles='paris palazzo deco', cols='-crystal')
crown = lambda y, r: [ball(r * 0.93, r * 0.9, r * 0.93, 0, y - r * 0.9, 0, 'c', None, n=14)] + [part('swag', (0.03, 0.1, 0.055, 1), (0, y + math.sin(e) * r * 0.86, 0), 'c', None, shape='leaf', n=n, tip=j, pts=[[math.sin(a) * r * 0.88 * math.cos(e), 0, math.cos(a) * r * 0.88 * math.cos(e)] for a in [i * 0.785 for i in range(8)]], g='sway') for j, (e, n) in enumerate(((-0.8, 34), (-0.35, 50), (0.1, 54), (0.55, 44), (1.0, 26)))]
fruit = [ball(0.042, 0.042, 0.042, math.sin(a) * math.sin(b) * 0.36, 1.21 + math.cos(b) * 0.35, math.cos(a) * math.sin(b) * 0.36, 'd', None, n=7) for a, b in ((0.2, 1.3), (1.1, 1.9), (-0.9, 1.6), (-0.3, 0.7), (0.8, 0.8), (-0.35, 2.2), (0.5, 1.75), (-1.5, 1.0), (1.6, 1.3), (2.6, 1.5), (3.6, 1.2), (-0.7, 1.05))]
S_.add('chateau-orange-tree', 'Orange tree in a box', 'green', [box(0.46, 0.4, 0.46, 0, 0.06, 0, 'a', 'woodx', r=0.008), [box(0.36, 0.28, 0.012, 0, 0.12, 0.233, 'a', None, r=0.004), tube(0.012, [[-0.17, 0.13, 0.243], [0.17, 0.39, 0.243]], 'b', None, n=1), tube(0.012, [[0.17, 0.13, 0.243], [-0.17, 0.39, 0.243]], 'b', None, n=1)], box(0.05, 0.5, 0.05, 0.225, 0, 0.225, 'b', None, r=0.006, mir='xz'), ball(0.038, 0.038, 0.038, 0.225, 0.49, 0.225, 'b', MT, n=8, mir='xz'), box(0.42, 0.02, 0.42, 0, 0.44, 0, '#6b4d3a', None, r=0), cyl(0.026, 0.62, 0, 0.44, 0, '#8a6a4c', 'woody', 0.022, n=7), crown(1.24, 0.35), fruit], 'bloom', styles='paris palazzo coastal', cols='-tree')

# ---------- a marble bath on golden lions' feet, and a stone fountain ----------
W2 = [1.9, 1, 1]
S_.add('chateau-tub', 'Marble bath', 'bath', [lathe([[0, 0], [0.24, 0], [0.34, 0.07], [0.4, 0.26], [0.42, 0.42], [0.47, 0.46], [0.47, 0.5], [0.42, 0.51]], 0, 0.12, 0, 'a', M, 32, 2, sc=W2), lathe([[0.42, 0.51], [0.39, 0.45], [0.36, 0.2], [0, 0.16]], 0, 0.12, 0, 'c', M, 28, sc=W2), oval(0.455 * 1.9, 0.455, 0.585, 0.013, n=36), oval(0.4 * 1.9, 0.4, 0.36, 0.011, n=34),
    part('swag', (0.012, 0.05, 0.03), (0, 0, 0), 'b', MT, shape='leaf', n=44, pts=[[math.sin(a) * 0.425 * 1.9, 0.4 + 0.045 * abs(math.cos(a * 4)), math.cos(a) * 0.425] for a in [i * 0.19635 - 1.5708 for i in range(17)]]),
    [[tube(0.032, [[x * 0.62, 0.02, z * 0.3], [x * 0.56, 0.05, z * 0.27], [x * 0.6, 0.13, z * 0.29], [x * 0.52, 0.22, z * 0.25]], 'b', MT, n=4), ball(0.045, 0.026, 0.05, x * 0.635, 0.0, z * 0.315, 'b', MT, n=8)] for x in (-1, 1) for z in (-1, 1)],
    group('water', [cyl(0.385, 0.006, 0, 0.565, 0, '#cfe6e6', n=26, sc=W2)]), rod((0.09, 0, -0.5), (0.09, 0.8, -0.5), 0.013, 'b', MT, mir='x'), rod((-0.13, 0.8, -0.5), (0.13, 0.8, -0.5), 0.015, 'b', MT),
    tube(0.017, [[0, 0.8, -0.5], [0, 0.92, -0.53], [0, 1.06, -0.49], [0, 1.09, -0.4], [0, 1.02, -0.34]], 'b', MT, n=5), ball(0.03, 0.026, 0.045, 0, 1.0, -0.33, 'b', MT, n=8), flat('leaf', 0.13, 0.2, 0.03, 0.055, 0.9, -0.52, 'b', MT, n=5, e=[0, 40, -24], mir='x'), ball(0.024, 0.024, 0.024, 0.13, 0.78, -0.5, 'b', MT, mir='x')], 'water', back=True, seats=[{'p': [0.32, 0.4, 0], 'pose': 'lie'}], styles='paris palazzo deco', cols='-stone')
jet = lambda r0, y0, r1, y1, n: tube(0.012, [[r0, y0, 0], [(r0 + r1) / 2 + 0.03, y0 + 0.05, 0], [r1, y1, 0]], '#c8f2ff', 'gloss', n=2, ring=n, g='water')
S_.add('chateau-fountain', 'Palace fountain', 'out', [lathe([[0, 0], [0.62, 0], [0.62, 0.05], [0.56, 0.09], [0.58, 0.24], [0.66, 0.3], [0.66, 0.34], [0.58, 0.34], [0.55, 0.14], [0, 0.12]], 0, 0, 0, 'a', M, 32, 1), group('water', [cyl(0.565, 0.012, 0, 0.27, 0, '#8fdcf0', n=28)]),
    lathe([[0, 0], [0.17, 0], [0.12, 0.06], [0.07, 0.16], [0.09, 0.3], [0.06, 0.4], [0.16, 0.46], [0.36, 0.55], [0.38, 0.6], [0.32, 0.59], [0, 0.55]], 0, 0.12, 0, 'a', M, 26, 1), group('water', [cyl(0.32, 0.012, 0, 0.695, 0, '#8fdcf0', n=22)]), oval(0.375, 0.375, 0.715, 0.012, n=26),
    lathe([[0, 0], [0.09, 0], [0.045, 0.08], [0.06, 0.2], [0.04, 0.26], [0.1, 0.3], [0.19, 0.36], [0.2, 0.39], [0.15, 0.385], [0, 0.36]], 0, 0.68, 0, 'a', M, 20, 1), [flat('leaf', 0.08, 0.19, 0.03, math.sin(a) * 0.06, 1.13, math.cos(a) * 0.06, 'b', MT, n=4, e=[16, math.degrees(a), 0]) for a in [i * 1.2566 for i in range(5)]], ball(0.045, 0.05, 0.045, 0, 1.16, 0, 'b', MT, n=10),
    jet(0.02, 1.24, 0.17, 1.06, 6), jet(0.19, 1.05, 0.3, 0.71, 8), jet(0.37, 0.71, 0.5, 0.29, 10)], 'water', styles='paris palazzo cottage', cols='-stone')

# ---------- a Paris balcony ----------
def bistro():
    fr = 'b'
    out = [rod((0.17, 0, 0.17), (0.17, 0.44, 0.16), 0.014, fr, None, mir='x', n=7), rod((0.18, 0, -0.2), (0.15, 0.44, -0.16), 0.014, fr, None, mir='x', n=7), cyl(0.215, 0.022, 0, 0.44, 0, 'a', 'cane', r=0.006, n=22), ring(0.212, 0.013, 0, 0.452, 0, fr, None, e=[90, 0, 0], n=22), ring(0.16, 0.009, 0, 0.2, 0, fr, None, e=[90, 0, 0], n=16)]
    # A round woven back with stripes in two colors, bent bamboo round it.
    out += [part('arch', (0.4, 0.44, 0.014), (0, 0.46, -0.2), 'a', 'cane', n=12, e=[-6, 0, 0]), tube(0.014, [[-0.205, 0.44, -0.16], [-0.205, 0.7, -0.225], [-0.15, 0.88, -0.245], [0, 0.945, -0.252], [0.15, 0.88, -0.245], [0.205, 0.7, -0.225], [0.205, 0.44, -0.16]], fr, None, n=5)]
    out += [box(0.36 if y < 0.72 else 0.27, 0.02, 0.02, 0, y, -0.2 - (y - 0.46) * 0.105, 'c', None, r=0) for y in (0.54, 0.6, 0.72, 0.78)]
    return out + [ring(0.212, 0.0155, 0, 0.452, 0, 'c', None, e=[90, 0, i * 45], arc=12, n=2) for i in range(8)]
S_.add('champs-chair', 'Rattan café chair', 'rest', bistro(), 'seat', tuck=True, seats=sit(0, y=0.47, z=0.03), styles='paris classic coastal cherry', cols='-rattan')
S_.items[-1]['styles'].remove('luxurious')
S_.add('champs-table', 'Little café table', 'table', [cyl(0.31, 0.024, 0, 0.715, 0, 'd', M, r=0.008, n=28), ring(0.31, 0.012, 0, 0.727, 0, 'b', MT, e=[90, 0, 0], n=28), lathe([[0, 0], [0.024, 0], [0.024, 0.3], [0.04, 0.34], [0.022, 0.4], [0.022, 0.6], [0.06, 0.66], [0, 0.66]], 0, 0.05, 0, 'c', None, 12), [tube(0.018, [[0, 0.16, 0], [math.sin(a) * 0.14, 0.1, math.cos(a) * 0.14], [math.sin(a) * 0.23, 0.014, math.cos(a) * 0.23]], 'c', None, n=4) for a in (0.785, 2.356, 3.927, 5.498)]], 'wobble', under=True, surfaces=[top(0.44, 0.44, 0.739)], styles='paris classic deco cherry', cols='-rattan')
S_.items[-1]['styles'].remove('luxurious')
line_ = [[-0.52, 0.4, 0], [-0.2, 0.43, 0.02], [0.2, 0.42, 0], [0.52, 0.4, 0.02]]
heads = []
for i in range(15):
    x, z, y = -0.52 + i * 0.0743, [0.06, -0.06, 0.12][i % 3], 0.5 + [0.0, 0.07, -0.08][i % 3] + 0.02 * math.sin(i * 2.1)
    heads += [ball(0.058, 0.044, 0.055, x, y - 0.044, z, 'a' if i % 3 != 2 else 'c', None, n=7, g='sway'), part('swag', (0.05, 0.04, 0.044), (x, y, z), 'a' if i % 3 != 2 else 'c', None, shape='petal', n=9, pts=[[-0.02, 0, 0], [0.02, 0.008, 0]], sweep=0.8, g='sway')]
S_.add('champs-geraniums', 'Geranium box', 'out', [box(1.2, 0.27, 0.26, 0, 0.03, 0, 'b', None, r=0.015), box(1.24, 0.035, 0.3, 0, 0.29, 0, 'b', None, r=0.01), [box(0.05, 0.03, 0.26, x, 0, 0, 'b', None, r=0) for x in (-0.5, 0.5)], box(1.1, 0.03, 0.24, 0, 0.3, 0, '#5b4334', None, r=0), part('swag', (0.14, 0.1, 0.07), (0, 0, 0), '#5f9156', None, shape='leaf', n=120, pts=line_, g='sway'), heads], 'bloom', back=True, styles='paris classic cottage', cols='-pots')
S_.items[-1]['styles'].remove('luxurious')

G, G2 = '#d6ab55', '#c9a35e'
SETS = {
    'chateau': [['#bcd3dc', G, '#f6eee0', '#fbf7ee'], ['#eec9c6', G, '#fbf3e8', '#fbf7ee'], ['#c5d4b9', G, '#f7eedd', '#fbf7ee'], ['#f0dda8', G, '#fbf4e4', '#fbf7ee'], ['#d3c4df', G, '#f8f0ea', '#fbf7ee'], ['#f3eadb', G, '#d9a9a4', '#fbf7ee'], ['#a9445a', G2, '#f3dcd2', '#fbf7ee'], ['#3f6f63', G2, '#f0e2c6', '#fbf7ee'], ['#f7f3ea', '#f3ede1', '#c8d6d8', '#fbf7ee']],
    'chateau-bed': [['#eec9c6', G, '#fbefe6', '#fffaf3'], ['#bcd3dc', G, '#f3f2ea', '#fffaf3'], ['#c5d4b9', G, '#f8f1e0', '#fffaf3'], ['#f0dda8', G, '#fdf6e4', '#fffaf3'], ['#d3c4df', G, '#f6eef4', '#fffaf3'], ['#f6efe2', G, '#e3c2b4', '#fffaf3'], ['#a9445a', G2, '#f3dcd2', '#fdf6ee'], ['#33567a', G2, '#dfe7ea', '#fbf8f2'], ['#f7f3ea', '#efe7d8', '#cfdadb', '#ffffff']],
    'chateau-glass': [['#f8f2e6', G, G, '#d3e2e8'], ['#eec9c6', G, G, '#e9dedd'], ['#bcd3dc', '#f3eee2', G, '#d3e2e8'], ['#c5d4b9', G2, G, '#d5e3da'], ['#33302e', '#4a4038', G, '#bccbd2'], ['#f8f2e6', '#cfd2d6', G, '#dbe6ec']],
    'chateau-crystal': [['#fffaf0', G, '#fff6e6', '#eef8fc'], ['#fffaf0', G, '#fbe4e2', '#fbd9dc'], ['#fffaf0', '#cfd3d8', '#f3f6f8', '#e6f3fa'], ['#fffaf0', G2, '#e2efe4', '#cfeadb'], ['#fffaf0', '#5a4a40', '#f6ead6', '#ffe2b0'], ['#fffaf0', G, '#e9e0f4', '#dccdf3']],
    'chateau-paint': [['#bcd3dc', G, '#d9b27c', '#cfe6ee'], ['#eec9c6', G, '#d9b27c', '#d9ebee'], ['#c5d4b9', G, '#d9b27c', '#d6eaee'], ['#f6efe2', G, '#c99a66', '#cfe6ee'], ['#2f5248', G2, '#d9b27c', '#f3dcb8'], ['#8f3a4a', G2, '#d9b27c', '#f6d9c4']],
    'chateau-tree': [['#fbf7ee', '#6f9a86', '#79a565', '#f5963c'], ['#fbf7ee', G, '#79a565', '#f5963c'], ['#bcd3dc', '#fbf7ee', '#7fa873', '#f7c843'], ['#4f7f6a', G, '#79a565', '#f5963c'], ['#eec9c6', '#fbf7ee', '#7fa873', '#f3a0a8'], ['#4a4643', '#6d6863', '#6f9a63', '#f7c843']],
    'chateau-stone': [['#f6f1ea', G, '#fbf8f3', '#ffffff'], ['#efd3cd', G, '#fbf6f2', '#ffffff'], ['#c9d8da', G, '#f8f9f7', '#ffffff'], ['#b9cbb8', G, '#f8f8f2', '#ffffff'], ['#e9d7b8', G, '#fbf6ea', '#ffffff'], ['#4c5a55', G2, '#f4efe6', '#ffffff'], ['#f6f3f0', '#c9ccd1', '#fbfbfa', '#ffffff']],
    'chateau-rattan': [['#f3e6cc', '#b98650', '#4f7a5c', '#f6f3ee'], ['#f8f1e2', '#b98650', '#b23a48', '#f6f3ee'], ['#f8f1e2', '#8a5b3a', '#2f2d2e', '#f6f3ee'], ['#f8f1e2', '#c99a66', '#33567a', '#f6f3ee'], ['#f6e3df', '#c99a66', '#d98a94', '#f2e4df'], ['#efe0bc', '#a9743f', '#d9a33c', '#eef0ea']],
    'chateau-pots': [['#e0344c', '#5b7566', '#f28a96', '#ffffff'], ['#f07f9c', '#efe6d6', '#ffc6d2', '#ffffff'], ['#fbf6ee', '#8fa3ad', '#f7dfe2', '#ffffff'], ['#f0713c', '#b8694a', '#ffb98a', '#ffffff'], ['#b06fc4', '#efe6d6', '#dcb6e6', '#ffffff'], ['#e0344c', '#3a3838', '#fbf6ee', '#ffffff']],
}
if __name__ == '__main__':
    short = lambda v: (int(v) if round(v, 3) == int(v) else round(v, 3)) if isinstance(v, float) else [short(q) for q in v] if isinstance(v, list) else {k: short(q) for k, q in v.items()} if isinstance(v, dict) else v  # a millimetre is fine enough, and downloads faster
    with open(os.path.join(ROOT, 'src/data/items-chateau.json'), 'w') as o: o.write('[\n' + ',\n'.join(json.dumps(short(d), separators=(',', ':')) for d in S_.items) + '\n]\n')
    with open(os.path.join(ROOT, 'src/data/colors-chateau.json'), 'w') as o: o.write('{\n' + ',\n'.join(f'{json.dumps(k)}: {json.dumps(v)}' for k, v in SETS.items()) + '\n}\n')
    for d in S_.items: print(d['id'], d['size'], len(d['parts']))
