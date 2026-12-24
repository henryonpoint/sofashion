"""Quiet luxury: boucle, travertine, pale oak, plaster and stone. Big calm shapes, very little of everything."""
from mag_kit import *
S = Shelf('quiet', 'mag-quiet')
INK = '#4a4038'; T = 'travertine'; B = 'boucle'

# Curved sofa: one long cushion bent around the coffee table, a back like a soft roll.
z = 1.55
S.add('quiet-curved-sofa', 'Curved sofa', 'rest', [
    tube(0.36, arc(1.72, -40, 40, 7), 'b', 'woodx', p=(0, 0.075, z), sc=[1, 0.2, 1]),
    tube(0.44, arc(1.75, -40, 40, 8), 'a', B, p=(0, 0.29, z), sc=[1, 0.42, 1]), [ball(0.44, 0.185, 0.44, s * 1.125, 0.105, z - 1.34, 'a', B, n=16) for s in (-1, 1)],
    tube(0.17, arc(2.03, -37, 37, 8), 'a', B, p=(0, 0.52, z), sc=[1, 1.9, 1]), [ball(0.17, 0.323, 0.17, s * 1.222, 0.197, z - 1.621, 'a', B, n=14) for s in (-1, 1)],
    ball(0.15, 0.15, 0.15, -0.86, 0.46, z - 1.6, 'c', 'linen', n=16), pillow(0.72, 0.45, z - 1.62, 0.5, 0.32, 'c', 'linen', -20, -22)],
    'seat', back=True, seats=[{'p': [-0.62, 0.47, 0.03], 'pose': 'sit', 'ry': 20}, {'p': [0.1, 0.47, -0.09], 'pose': 'sit'}, {'p': [0.62, 0.47, 0.03], 'pose': 'sit', 'ry': -20}], styles='soft')

# Low sectional with a chaise on the right.
S.add('quiet-sectional', 'Low sectional', 'rest', [
    box(2.96, 0.1, 0.9, 0, 0.03, -0.35, 'b', 'woodx', r=0.01), box(0.96, 0.1, 0.66, 1.0, 0.03, 0.43, 'b', 'woodx', r=0.01),
    soft(3.04, 0.2, 1.0, 0, 0.12, -0.34, 'a', 'linen', 0.02), soft(1.02, 0.2, 1.62, 1.01, 0.12, 0.0, 'a', 'linen', 0.02),
    [soft(0.93, 0.17, 0.78, -1.0 + i * 0.95, 0.3, -0.2, 'a', 'linen', 0.05) for i in (0, 1)], soft(0.93, 0.17, 1.36, 0.98, 0.3, 0.1, 'a', 'linen', 0.05),
    soft(3.04, 0.4, 0.24, 0, 0.3, -0.72, 'a', 'linen', 0.05), soft(0.24, 0.3, 0.86, -1.42, 0.3, -0.3, 'a', 'linen', 0.05),
    [box(0.86, 0.36, 0.2, -0.94 + i * 0.95, 0.44, -0.5, 'a', 'linen', r=0.05, e=[-12, 0, 0]) for i in (0, 1, 2)],
    pillow(-1.12, 0.45, -0.32, 0.46, None, 'c', B, -24, 14), pillow(1.12, 0.45, -0.3, 0.54, 0.34, 'c', B, -26, -8)],
    'seat', back=True, seats=sit(-0.95, 0, y=0.49, z=-0.1) + [{'p': [0.98, 0.49, 0.1], 'pose': 'sit'}], styles='soft modern coastal')

S.add('quiet-lounge', 'Barrel chair', 'rest', [
    cyl(0.3, 0.07, 0, 0, 0, 'b', 'woodx'), cyl(0.37, 0.26, 0, 0.06, 0, 'a', B, r=0.09), cyl(0.33, 0.16, 0, 0.29, 0.03, 'a', B, r=0.075),
    tube(0.1, arc(0.33, -118, 118, 9), 'a', B, p=(0, 0.42, 0), sc=[1, 3.0, 1]), [ball(0.1, 0.3, 0.1, s * 0.291, 0.12, 0.155, 'a', B, n=14) for s in (-1, 1)],
    box(0.4, 0.26, 0.13, 0, 0.43, -0.15, 'c', 'linen', r=0.057, e=[-16, 0, 0])], 'seat', seats=sit(0, y=0.47, z=0.06), styles='soft')
S.add('quiet-ottoman', 'Round ottoman', 'rest', [cyl(0.36, 0.06, 0, 0, 0, 'b', 'woodx'), cyl(0.43, 0.36, 0, 0.05, 0, 'a', B, r=0.13)], 'seat', seats=sit(0, y=0.42, z=0), surfaces=[top(0.46, 0.46, 0.41)], styles='soft modern paris')
S.add('quiet-bench', 'Stone bench', 'rest', [box(0.24, 0.33, 0.38, 0.5, 0, 0, 'd', T, r=0.02, mir='x'), box(1.44, 0.055, 0.44, 0, 0.33, 0, 'b', 'woodx'), soft(1.36, 0.1, 0.41, 0, 0.383, 0, 'a', B, 0.045)], 'seat', seats=sit(-0.35, 0.35, y=0.49, z=0.04), styles='soft modern')

# Bed: tall soft panels behind a low oak platform.
S.add('quiet-bed', 'Boucle bed', 'rest', [box(2.0, 0.12, 2.12, 0, 0.12, 0.05, 'b', 'woodx', r=0.02), box(1.6, 0.13, 1.8, 0, 0, 0, INK, r=0), soft(2.36, 0.94, 0.1, 0, 0.12, -1.06, 'a', B, 0.02),
    [soft(0.585, 0.9, 0.13, -0.885 + i * 0.59, 0.16, -0.99, 'a', B, 0.05) for i in range(4)], bed(1.72, 0.24, 2.0, 0.06, tf=B, euro=False)],
    'seat', back=True, seats=lie(0.5), styles='soft modern', cols='-bed')
S.add('quiet-nightstand', 'Fluted nightstand', 'table', [cyl(0.23, 0.05, 0, 0, 0, 'b', None, n=24), cyl(0.27, 0.36, 0, 0.04, 0, 'c', 'fluted', r=0.01), cyl(0.29, 0.05, 0, 0.4, 0, 'd', T, r=0.018)], 'wobble', surfaces=[top(0.42, 0.42, 0.45)], styles='soft', cols='-wood')
S.add('quiet-dresser', 'Fluted dresser', 'table', [box(1.36, 0.08, 0.4, 0, 0, 0, 'b', None, r=0), box(1.44, 0.7, 0.48, 0, 0.08, 0, 'a', 'woodx', r=0.03), drawers(1.36, 0.62, 0, 0.12, 0.242, 2, 3, 'c', 'fluted', 'd', T, kr=0.018), box(1.5, 0.04, 0.52, 0, 0.78, 0, 'd', T, r=0.016)], 'wobble', back=True, surfaces=[top(1.4, 0.42, 0.82)], styles='soft', cols='-wood')

S.add('quiet-coffee', 'Travertine tables', 'table', [cyl(0.36, 0.27, -0.22, 0, -0.07, 'a', T, r=0.03), cyl(0.46, 0.075, -0.22, 0.26, -0.07, 'a', T, r=0.03), cyl(0.3, 0.2, 0.42, 0, 0.12, 'a', T, r=0.03), cyl(0.34, 0.06, 0.42, 0.195, 0.12, 'a', T, r=0.026)],
    'wobble', surfaces=[top(0.62, 0.62, 0.335, -0.22, -0.07), top(0.38, 0.4, 0.255, 0.48, 0.12)], styles='soft paris modern', cols='mag-stone')
S.add('quiet-side', 'Pebble table', 'table', [lathe([[0.0, 0], [0.16, 0], [0.17, 0.03], [0.1, 0.14], [0.075, 0.25], [0.11, 0.38], [0.2, 0.455], [0.24, 0.48], [0.24, 0.51], [0.0, 0.515]], 0, 0, 0, 'a', T, 28, 2)], 'wobble', surfaces=[top(0.36, 0.36, 0.515)], styles='soft modern paris', cols='mag-stone')
S.add('quiet-console', 'Stone console', 'table', [box(1.5, 0.09, 0.38, 0, 0.72, 0, 'a', T, r=0.03), cyl(0.17, 0.725, 0.52, 0, 0, 'a', T, r=0.03, mir='x'), box(0.05, 0.26, 0.3, 0.33, 0.47, 0, 'a', T, r=0.02, mir='x', e=[0, 0, 42])], 'wobble', back=True, surfaces=[top(1.4, 0.32, 0.81)], cols='mag-stone', styles='soft coastal')
S.add('quiet-dining', 'Oval dining table', 'table', [cyl(0.24, 0.7, 0.5, 0, 0, 'c', 'fluted', r=0.01, mir='x'), cyl(0.5, 0.045, 0, 0.705, 0, 'd', T, r=0.02, sc=[2.1, 1, 1], n=40), cyl(0.42, 0.03, 0, 0.68, 0, 'a', 'woodx', r=0.01, sc=[2.1, 1, 1], n=32)], 'wobble', under=True, surfaces=[top(1.7, 0.62, 0.75)], styles='soft modern', cols='-wood')
S.add('quiet-dining-chair', 'Curved back chair', 'rest', [legs(0.18, 0.17, 0.42, 0.013, 'b', 'woody', 0.02, 0.02), cyl(0.25, 0.1, 0, 0.38, 0.01, 'a', B, r=0.045), tube(0.055, arc(0.235, -105, 105, 8, cz=0.01), 'a', B, p=(0, 0.68, 0), sc=[1, 2.0, 1]), [ball(0.055, 0.11, 0.055, s * 0.227, 0.57, 0.071, 'a', B, n=12) for s in (-1, 1)],
    rod((0.2, 0.4, -0.09), (0.205, 0.64, -0.1), 0.015, 'b', 'woody', mir='x')], 'seat', tuck=True, seats=sit(0, y=0.48, z=0.05), styles='soft modern paris')
S.add('quiet-sideboard', 'Fluted sideboard', 'table', [box(1.7, 0.1, 0.36, 0, 0, 0, 'b', None, r=0), box(1.86, 0.6, 0.46, 0, 0.1, 0, 'a', 'woodx', r=0.04), group('r', [box(0.88, 0.52, 0.02, 0.45, 0.14, 0.232, 'c', 'fluted', r=0.004)]), group('l', [box(0.88, 0.52, 0.02, -0.45, 0.14, 0.232, 'c', 'fluted', r=0.004)]), box(1.94, 0.045, 0.5, 0, 0.7, 0, 'd', T, r=0.018)],
    'open', back=True, hinge={'l': {'axis': 'y', 'to': -80, 'at': [-0.89, 0.4, 0.22]}, 'r': {'axis': 'y', 'to': 80, 'at': [0.89, 0.4, 0.22]}}, surfaces=[top(1.8, 0.42, 0.745)], styles='soft modern', cols='-wood')

# Bookcase: open oak shelves, mostly air.
cs = ['#efe6d6', '#cdbca4', '#a98f74', '#f6f0e6', '#7a6a58', '#d9c8b0']
S.add('quiet-bookcase', 'Oak shelves', 'table', [box(0.05, 2.2, 0.36, 0.67, 0, 0, 'a', 'woody', mir='x'), box(0.04, 2.1, 0.34, 0.12, 0.05, 0, 'a', 'woody'), [box(1.34, 0.04, 0.35, 0, y, 0, 'a', 'woodx') for y in (0.06, 0.48, 0.9, 1.32, 1.74, 2.16)], box(1.32, 2.12, 0.015, 0, 0.07, -0.17, 'c', 'linen', r=0),
    books(-0.6, 0.52, -0.02, 0.42, cs, 2), books(-0.18, 1.36, -0.02, 0.26, cs, 4), books(0.17, 0.94, -0.02, 0.24, cs, 1), pile(-0.3, 0.94, 0, ['#cdbca4', '#efe6d6'], 0.34, 0.24), lathe([[0, 0], [0.07, 0], [0.11, 0.07], [0.1, 0.16], [0.045, 0.22], [0.05, 0.26], [0, 0.26]], 0.4, 1.36, 0, 'd', T, 18),
    lathe([[0, 0], [0.05, 0], [0.13, 0.08], [0.15, 0.1], [0.14, 0.1], [0, 0.04]], -0.42, 1.36, 0, 'd', T, 18), ball(0.09, 0.09, 0.09, 0.4, 0.52, 0, 'd', T), box(0.24, 0.3, 0.02, 0.4, 0.1, -0.05, 'b', None, r=0.004), box(0.4, 0.26, 0.28, -0.32, 0.1, 0, '#c9a87c', 'cane', r=0.03), box(0.28, 0.22, 0.03, 0.42, 1.78, -0.08, 'd', None, r=0.004, e=[-8, 0, 0]), pile(-0.35, 1.78, 0, ['#a98f74', '#f6f0e6'], 0.32, 0.22), ball(0.05, 0.05, 0.05, -0.35, 1.845, 0, 'd', T)],
    'read', back=True, surfaces=[top(1.2, 0.3, 2.2)], styles='soft modern', cols='-wood')

# Fireplace: a plaster chimney breast with rounded edges and a stone hearth.
S.add('quiet-fireplace', 'Plaster fireplace', 'light', [box(1.9, 0.1, 0.56, 0, 0, 0.0, 'a', T, r=0.02), box(0.52, 1.18, 0.4, 0.64, 0.1, -0.08, 'd', None, r=0.05, mir='x'), box(1.8, 0.5, 0.4, 0, 0.78, -0.08, 'd', None, r=0.05), box(0.8, 0.72, 0.03, 0, 0.1, -0.25, INK, 'tile', r=0), box(0.78, 0.02, 0.36, 0, 0.1, -0.06, INK, r=0), box(1.96, 0.07, 0.46, 0, 1.27, -0.05, 'a', T, r=0.025), fire(0.6, 0.12, -0.06)],
    'lamp', back=True, light={'y': 0.5, 'col': '#ffb878', 'r': 3.6}, surfaces=[top(1.8, 0.36, 1.34, 0, -0.05)], styles='soft', cols='mag-stone')

S.add('quiet-floor-lamp', 'Stone floor lamp', 'light', [cyl(0.15, 0.06, 0, 0, 0, 'b', T, r=0.02), cyl(0.045, 0.3, 0, 0.05, 0, 'b', T), ball(0.06, 0.045, 0.06, 0, 0.34, 0, 'c', 'woodx'), cyl(0.011, 0.95, 0, 0.4, 0, 'c', 'woody'), glow([lathe([[0.2, 0], [0.23, 0.02], [0.26, 0.17], [0.23, 0.33], [0.17, 0.36], [0.02, 0.36]], 0, 1.28, 0, 'a', None, 28)])], 'lamp', light={'y': 1.45, 'r': 3.4}, styles='soft coastal modern', cols='-lamp')
S.add('quiet-table-lamp', 'Plaster lamp', 'light', [lathe([[0, 0], [0.09, 0], [0.1, 0.02], [0.135, 0.1], [0.12, 0.18], [0.06, 0.225], [0.05, 0.25], [0.085, 0.3], [0.08, 0.35], [0.03, 0.39], [0.012, 0.42]], 0, 0, 0, 'b', T, 22, 2), glow([lathe([[0.19, 0], [0.2, 0.01], [0.15, 0.2], [0.02, 0.21]], 0, 0.38, 0, 'a', None, 24)])], 'lamp', place='small', light={'y': 0.5, 'r': 2.2}, styles='soft coastal paris', cols='-lamp')
S.add('quiet-pendant', 'Paper dome', 'light', [cyl(0.006, 0.66, 0, -0.66, 0, INK, n=6), cyl(0.05, 0.05, 0, -0.7, 0, 'c', 'woodx'), glow([lathe([[0.405, -0.3], [0.42, -0.3], [0.4, -0.2], [0.3, -0.09], [0.14, -0.02], [0.02, 0.0]], 0, -0.68, 0, 'a', None, 36)]), [ring(r, 0.004, 0, y, 0, 'b', None, e=[90, 0, 0], n=30) for r, y in ((0.306, -0.775), (0.402, -0.885), (0.42, -0.98))]], 'lamp', place='hang', light={'y': -0.95, 'r': 4}, styles='soft coastal modern farmhouse', cols='-lamp')
S.add('quiet-sconce', 'Alabaster disc', 'light', [cyl(0.06, 0.04, 0, -0.02, 0.02, 'b', T, e=[90, 0, 0]), glow([cyl(0.16, 0.035, 0, -0.0175, 0.075, 'a', None, r=0.012, e=[90, 0, 0])]), cyl(0.028, 0.02, 0, -0.01, 0.1, 'c', 'metal', e=[90, 0, 0])], 'lamp', place='wall', light={'y': 0, 'r': 1.8}, styles='soft paris deco', cols='-lamp')

S.add('quiet-rug', 'Wool rug', 'rug', [box(3.0, 0.022, 2.1, 0, 0, 0, 'a', 'plush', r=0.01), tube(0.02, [[-1.35, 0, 0.5], [-0.7, 0, 0.75], [-0.2, 0, 0.2], [0.5, 0, -0.1], [0.9, 0, 0.55], [1.35, 0, 0.3]], 'c', 'plush', p=(0, 0.02, 0), sc=[1, 0.4, 1], n=5), tube(0.02, [[-1.35, 0, -0.55], [-0.6, 0, -0.25], [0.1, 0, -0.72], [0.8, 0, -0.62], [1.35, 0, -0.8]], 'c', 'plush', p=(0, 0.02, 0), sc=[1, 0.4, 1], n=5)], 'wobble', place='rug', styles='soft modern coastal')
S.add('quiet-art', 'Plaster relief', 'wall', [frame(1.1, 1.4), flat('half', 0.84, 0.84, 0.02, -0.02, 0.06, 0.022, 'a', T), flat('half', 0.62, 0.62, 0.026, 0.1, -0.18, 0.026, 'c', T, e=[0, 0, 180]), box(0.5, 0.05, 0.02, -0.18, -0.52, 0.02, 'a', T)], 'wobble', place='wall', styles='soft modern', cols='-art')
S.add('quiet-ink-art', 'Brush painting', 'wall', [frame(0.8, 1.0), tube(0.026, [[-0.18, 0.28, 0], [0.1, 0.32, 0], [0.2, 0.08, 0], [-0.08, -0.02, 0], [-0.18, -0.22, 0], [0.12, -0.3, 0]], 'c', None, p=(0, 0, 0.016), sc=[1, 1, 0.2]), ball(0.05, 0.05, 0.006, 0.14, -0.2, 0.016, 'a')], 'wobble', place='wall', styles='soft modern midcentury paris', cols='-art')
S.add('quiet-mirror', 'Leaning arch mirror', 'wall', [flat('arch', 1.0, 2.0, 0.05, 0, 1.0, -0.02, 'b', 'woody', n=14, e=[-5, 0, 0]), flat('arch', 0.9, 1.9, 0.02, 0, 1.0, 0.012, '#d3dfe3', 'gloss', n=14, e=[-5, 0, 0])], 'closet', back=True, styles='soft modern coastal')
S.add('quiet-tree', 'Olive tree', 'green', [lathe([[0, 0], [0.15, 0], [0.24, 0.12], [0.25, 0.28], [0.19, 0.38], [0.17, 0.38], [0.17, 0.34], [0, 0.34]], 0, 0, 0, 'a', T, 20, 2), cyl(0.165, 0.02, 0, 0.33, 0, '#5b4a3e', n=16), tube(0.022, [[0, 0.33, 0], [0.03, 0.75, 0.02], [-0.03, 1.1, 0], [0.02, 1.45, 0]], '#8a735c', 'woody', n=4), tube(0.013, [[-0.01, 0.95, 0], [0.12, 1.2, 0.06], [0.24, 1.42, 0.08]], '#8a735c', 'woody', n=3), tube(0.013, [[-0.02, 1.05, 0], [-0.14, 1.28, -0.04], [-0.24, 1.5, 0.02]], '#8a735c', 'woody', n=3),
    leafy(0.02, 1.62, 0, 0.32, 40, '#8c9a74', 0.018, 0.06, c2='#6f8059'), leafy(0.26, 1.48, 0.08, 0.22, 24, '#8c9a74', 0.018, 0.058, c2='#a5b08c', seed=2), leafy(-0.26, 1.55, 0.02, 0.23, 26, '#7c8c64', 0.018, 0.058, c2='#a5b08c', seed=4)], 'bloom', styles='soft coastal farmhouse modern', cols='mag-stone')
S.add('quiet-branches', 'Vase of branches', 'green', [lathe([[0, 0], [0.07, 0], [0.13, 0.08], [0.145, 0.18], [0.1, 0.28], [0.05, 0.32], [0.055, 0.35], [0.04, 0.35]], 0, 0, 0, 'a', T, 20, 2), branch(0, 0.33, 0, [[[0, 0, 0], [0.05, 0.25, 0], [0.18, 0.5, 0.03], [0.26, 0.66, 0.05]], [[0, 0, 0], [-0.04, 0.3, 0.02], [-0.1, 0.55, 0], [-0.08, 0.8, -0.02]], [[0, 0, 0], [-0.08, 0.2, 0.02], [-0.22, 0.38, 0.04], [-0.32, 0.46, 0.04]]], leaf='#8c9a74', lw=0.022, lh=0.045, per=8)], 'bloom', place='small', styles='soft modern coastal paris', cols='mag-stone')
S.add('quiet-tray', 'Travertine tray', 'small', [box(0.42, 0.022, 0.26, 0, 0, 0, 'a', T, r=0.009), cyl(0.038, 0.09, -0.12, 0.022, -0.02, 'd', 'gloss', n=16), cyl(0.004, 0.015, -0.12, 0.11, -0.02, INK, n=5), glow([ball(0.007, 0.014, 0.007, -0.12, 0.122, -0.02, '#ffd98a')]), lathe([[0, 0], [0.03, 0], [0.065, 0.035], [0.075, 0.05], [0.068, 0.05], [0, 0.02]], 0.08, 0.022, 0.02, 'c', 'gloss', 18), ring(0.045, 0.011, 0.08, 0.055, 0.02, 'b', 'woodx', e=[80, 0, 0], n=16)], 'lamp', place='small', light={'y': 0.2, 'r': 1}, styles='soft coastal paris modern', cols='mag-stone')
S.add('quiet-books', 'Art books', 'small', [pile(0, 0, 0, ['c', 'a', 'b']), lathe([[0, 0], [0.03, 0], [0.07, 0.03], [0.085, 0.055], [0.078, 0.055], [0, 0.015]], 0.02, 0.105, 0, 'd', T, 18)], 'read', place='small', styles='paris midcentury coastal soft modern')
S.add('quiet-basket', 'Basket of throws', 'small', [lathe([[0, 0], [0.19, 0], [0.24, 0.14], [0.23, 0.34], [0.21, 0.34], [0.21, 0.08], [0, 0.08]], 0, 0, 0, 'b', 'cane', 24), box(0.32, 0.16, 0.2, -0.02, 0.24, -0.05, 'a', B, r=0.07, e=[8, 14, 6]), box(0.3, 0.14, 0.18, 0.03, 0.27, 0.07, 'c', 'linen', r=0.06, e=[-10, -20, -8]), box(0.13, 0.24, 0.05, 0.13, 0.12, 0.2, 'c', 'linen', r=0.02, e=[-12, 30, 0])], 'wobble', styles='coastal farmhouse soft modern')

# Bath: a tub and a basin cut from one stone.
S.add('quiet-tub', 'Stone tub', 'bath', [lathe([[0, 0], [0.31, 0], [0.36, 0.04], [0.405, 0.3], [0.425, 0.55], [0.42, 0.58], [0.4, 0.585], [0.375, 0.57], [0.34, 0.3], [0, 0.26]], 0, 0, 0, 'a', T, 32, 0, sc=[1.95, 1, 1]), group('water', [cyl(0.355, 0.01, 0, 0.44, 0, '#cfe6e6', n=28, sc=[1.95, 1, 1])])], 'water', back=True, seats=[{'p': [0.3, 0.34, 0], 'pose': 'sit', 'ry': -90}], styles='soft modern coastal', cols='mag-stone')
S.add('quiet-basin', 'Pillar basin', 'bath', [cyl(0.2, 0.84, 0, 0, 0, 'a', T, r=0.02, r2=0.22), lathe([[0, 0], [0.21, 0], [0.25, 0.02], [0.255, 0.07], [0.235, 0.085], [0.2, 0.05], [0, 0.03]], 0, 0.82, 0, 'a', T, 28), group('water', [cyl(0.19, 0.004, 0, 0.873, 0, '#cfe6e6', n=20)])], 'water', back=True, styles='soft modern', cols='mag-stone')
