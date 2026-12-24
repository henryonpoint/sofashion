"""Barefoot beach: cloud sofas in washed cloth, bleached oak with arches, driftwood, rope, rattan and paper."""
from dream_kit import *
S.of('bleached', 'dream')
B, L = 'boucle', 'linen'


def cloud(w, seats, d=1.16, arms=(1, 1), depth=0.98, z0=0.0, xoff=0.0):
    """The body of a cloud sofa: low wooden feet, a deep soft base, fat seat cushions, slouchy backs, round arms."""
    aw = 0.36; inner = w - aw * sum(arms) + 0.1; x0 = xoff - w / 2 + aw * arms[0] - 0.05; sw = inner / seats
    p = [box(w - 0.6, 0.06, d - 0.5, xoff, 0.0, z0, 'b', 'woodx', r=0.01), puff(w - 0.04, 0.32, d, xoff, 0.04, z0, 'a', B, 12, 5, 0.006, 8)]
    for i in range(seats):
        x = x0 + sw * (i + 0.5)
        p += [puff(sw + 0.05, 0.29, depth, x, 0.26, z0 + d / 2 - depth / 2 + 0.03, 'a', B, 7, 2.7, 0.012, 8), back(sw + 0.07, 0.6, 0.4, x, 0.4, z0 - d / 2 + 0.29, 'a', B, 4.5, 2.4, 0.016, 8, -13)]
    for s, on in ((-1, arms[0]), (1, arms[1])):
        if on: p.append(puff(aw, 0.56, d + 0.02, xoff + s * (w / 2 - aw / 2), 0.07, z0, 'a', B, 5, 3, 0.012, 8))
    p.append(back(w - 0.2, 0.62, 0.26, xoff, 0.12, z0 - d / 2 + 0.12, 'a', B, 10, 3, 0.006, 7))
    return p


def over_arm(x, z, w=0.46, h=0.62, s=1):
    """A throw falling over an arm at x, down to the outside."""
    return drape(w, [[x - s * 0.52, 0.565, z], [x - s * 0.26, 0.57, z], [x - s * 0.12, h + 0.02, z], [x, h + 0.035, z], [x + s * 0.12, h + 0.01, z], [x + s * 0.2, h - 0.14, z], [x + s * 0.205, 0.3, z], [x + s * 0.2, 0.17, z]], 'd', L, 0.02, 0.011)


S.add('dune-sofa', 'Cloud sofa', 'rest', [cloud(2.8, 3), pad(-0.92, 0.5, 0.06, 0.56, lean=-24, turn=16), pad(0.72, 0.5, 0.02, 0.6, 0.42, lean=-24, turn=-6), over_arm(1.22, 0.12)],
      'seat', back=True, seats=sit(-0.75, 0, 0.72, y=0.5, z=0.18), styles='coastal quiet soft')
S.add('dune-love-sofa', 'Cloud sofa for two', 'rest', [cloud(2.06, 2), pad(-0.55, 0.5, 0.05, 0.56, lean=-24, turn=14), pad(0.5, 0.5, 0.05, 0.52, lean=-26, turn=-14)],
      'seat', back=True, seats=sit(-0.4, 0.42, y=0.5, z=0.18), styles='coastal quiet soft')
# The big one: three seats, a long chaise on the right, a round ottoman in the corner it leaves.
S.add('dune-corner-sofa', 'Giant cloud corner', 'rest', [
    cloud(2.42, 2, 1.16, (1, 0), z0=-0.55, xoff=-0.52),
    box(0.7, 0.06, 1.6, 1.13, 0, 0, 'b', 'woodx', r=0.01), puff(1.28, 0.32, 2.24, 1.13, 0.04, 0, 'a', B, 12, 5, 0.006, 8), puff(1.02, 0.29, 1.96, 0.99, 0.26, 0.13, 'a', B, 7, 2.7, 0.012, 9),
    back(1.02, 0.6, 0.4, 0.98, 0.4, -0.84, 'a', B, 4.5, 2.4, 0.016, 8, -13), puff(0.36, 0.56, 2.26, 1.59, 0.07, 0, 'a', B, 5, 3, 0.012, 9), back(1.3, 0.62, 0.26, 1.1, 0.12, -1.0, 'a', B, 10, 3, 0.006, 7),
    puff(0.86, 0.38, 0.86, -0.72, 0.02, 0.62, 'a', B, 2, 3.6, 0.008, 8),
    pad(-1.2, 0.5, -0.5, 0.58, lean=-24, turn=18), pad(-0.86, 0.48, -0.36, 0.44, lean=-28, turn=8), pad(1.3, 0.5, -0.42, 0.62, 0.44, lean=-24, turn=-18),
    drape(0.78, [[1.02, 0.572, 0.36], [1.02, 0.574, 0.7], [1.02, 0.555, 1.0], [1.02, 0.44, 1.135], [1.02, 0.28, 1.15], [1.02, 0.13, 1.14]], 'd', L, 0.02, 0.011)],
      'seat', back=True, seats=sit(-0.95, 0.02, y=0.5, z=-0.4) + [{'p': [0.98, 0.52, 0.1], 'pose': 'lie'}, {'p': [-0.72, 0.36, 0.62], 'pose': 'sit'}], styles='coastal quiet soft')
S.add('dune-chaise', 'Cloud daybed', 'rest', [
    box(0.6, 0.06, 1.4, 0, 0, 0, 'b', 'woodx', r=0.01), puff(1.08, 0.34, 1.98, 0, 0.04, 0, 'a', B, 9, 5, 0.006, 8), puff(1.02, 0.27, 1.72, 0, 0.28, 0.13, 'a', B, 7, 2.8, 0.012, 9), back(1.08, 0.66, 0.42, 0, 0.3, -0.74, 'a', B, 5, 2.6, 0.014, 8, -16),
    pad(0.08, 0.5, -0.38, 0.56, lean=-30, turn=-8), drape(0.66, [[-0.575, 0.14, 0.42], [-0.57, 0.36, 0.42], [-0.5, 0.535, 0.42], [-0.25, 0.575, 0.42], [0.25, 0.575, 0.42], [0.5, 0.535, 0.42], [0.57, 0.36, 0.42], [0.575, 0.2, 0.42]], 'd', L, 0.02, 0.01)],
      'seat', back=True, seats=[{'p': [0, 0.52, 0.1], 'pose': 'lie'}], styles='coastal quiet soft')
S.add('dune-armchair', 'Cloud armchair', 'rest', [
    box(0.6, 0.06, 0.6, 0, 0, 0, 'b', 'woodx', r=0.01), puff(1.12, 0.36, 1.08, 0, 0.04, 0, 'a', B, 5, 5, 0.006, 8), puff(0.74, 0.27, 0.86, 0, 0.29, 0.12, 'a', B, 6, 2.7, 0.012, 8), back(0.84, 0.62, 0.42, 0, 0.32, -0.32, 'a', B, 4, 2.5, 0.016, 8, -14),
    [puff(0.32, 0.54, 1.02, s * 0.42, 0.1, 0.02, 'a', B, 4, 3, 0.012, 8) for s in (-1, 1)], pad(0.02, 0.48, 0.0, 0.48, 0.34, lean=-26, turn=4)],
      'seat', seats=sit(0, y=0.5, z=0.16), styles='coastal quiet soft')
S.add('dune-pouf', 'Cloud pouf', 'rest', [puff(0.72, 0.4, 0.72, 0, 0, 0, 'a', B, 2, 3.2, 0.01, 8)], 'seat', seats=sit(0, y=0.38, z=0), styles='coastal quiet soft')
S.add('dune-floor-cushions', 'Floor cushions', 'rest', [puff(0.84, 0.2, 0.84, -0.02, 0, 0, 'a', L, 8, 2.1, 0.006, 8), puff(0.78, 0.19, 0.78, 0.03, 0.15, 0.02, 'c', L, 8, 2.1, 0.006, 8, e=[0, 14, 0]), puff(0.6, 0.17, 0.6, -0.04, 0.29, -0.02, 'd', L, 8, 2.1, 0.006, 7, e=[0, -10, 0])], 'seat', seats=sit(0, y=0.42, z=0), styles='boho coastal')

# ---- bleached oak ----
W = 'dream-wood'
ARCHBED = [arch(1.92, 1.42, 0.09, 0, 0, -1.07, 'a', 'woody', rise=0.72, r=0.012, n=20), arch(1.62, 1.2, 0.05, 0, 0.09, -1.02, 'c', 'cane', rise=0.72, r=0.006, n=18), arch(1.7, 1.3, 0.055, 0, 0.05, -1.005, 'a', 'woody', rim=0.06, rise=0.72, n=20)]
S.add('dune-arch-bed', 'Arched bed', 'rest', [ARCHBED, box(1.84, 0.2, 2.06, 0, 0.12, 0.02, 'a', 'woodx', r=0.025), [rod((s * 0.82, 0, z), (s * 0.82, 0.13, z), 0.035, 'a', 'woody') for s in (-1, 1) for z in (-0.86, 0.94)],
    puff(1.72, 0.3, 2.0, 0, 0.24, 0.03, 'd', L, 14, 5, 0.004, 8), puff(1.92, 0.24, 1.42, 0, 0.42, 0.32, 'd', L, 11, 3.4, 0.016, 10), puff(1.9, 0.15, 0.32, 0, 0.53, -0.36, 'd', L, 10, 2.6, 0.01, 8),
    [back(0.78, 0.52, 0.26, s * 0.42, 0.5, -0.86, 'd', L, 7, 2, 0.008, 7, -14) for s in (-1, 1)], [back(0.72, 0.42, 0.24, s * 0.41, 0.49, -0.68, 'd', L, 7, 2, 0.008, 7, -26) for s in (-1, 1)], ],
      'seat', cols=W, back=True, seats=lie(0.64), styles='coastal quiet soft')
S.add('dune-canopy-bed', 'Canopy bed', 'rest', [box(1.86, 0.18, 2.08, 0, 0.16, 0, 'a', 'woodx', r=0.02), [box(0.075, 2.2, 0.075, s * 0.93, 0, z, 'a', 'woody', r=0.012) for s in (-1, 1) for z in (-1.04, 1.04)], [box(1.93, 0.06, 0.06, 0, 2.14, z, 'a', 'woodx', r=0.01) for z in (-1.04, 1.04)], [box(0.06, 0.06, 2.1, s * 0.93, 2.14, 0, 'a', 'woodz', r=0.01) for s in (-1, 1)],
    arch(1.8, 1.1, 0.05, 0, 0.1, -1.03, 'c', 'cane', rise=0.5, n=18), puff(1.72, 0.28, 2.0, 0, 0.28, 0.02, 'd', L, 14, 5, 0.004, 8), puff(1.88, 0.22, 1.42, 0, 0.44, 0.32, 'd', L, 11, 3.4, 0.016, 10), [back(0.76, 0.5, 0.26, s * 0.42, 0.52, -0.84, 'd', L, 7, 2, 0.008, 7, -16) for s in (-1, 1)],
    # Loose cloth thrown over the bars.
    [drape(0.62, [[-1.0, 0.3, z], [-0.985, 1.0, z], [-0.97, 1.9, z], [-0.93, 2.215, z], [-0.5, 2.12, z], [0, 2.07, z], [0.5, 2.12, z], [0.93, 2.215, z], [0.97, 1.9, z], [0.985, 1.0, z], [1.0, 0.3, z]], 'd', L, 0.008, 0.02, 40) for z in (-0.7,)]],
      'seat', cols=W, back=True, seats=lie(0.64), styles='coastal quiet')
def door(w, h, x, y, z, g=None, rise=1, cane=True):
    p = [arch(w, h, 0.03, x, y, z, 'a', 'woody', rim=0.055, rise=rise), arch(w - 0.08, h - 0.08, 0.016, x, y + 0.04, z - 0.002, 'c', 'cane', rise=rise)]
    return group(g, p) if g else p
S.add('dune-arch-cabinet', 'Arched cabinet', 'table', [box(1.06, 0.1, 0.4, 0, 0, 0, 'b', 'woodx', r=0.004), arch(1.16, 2.1, 0.46, 0, 0.09, -0.01, 'a', 'woody', r=0.012, n=22),
    # One arch, cut in two doors.
    [box(0.02, 1.5, 0.03, s * 0.012, 0.24, 0.235, 'a', 'woody', r=0.004) for s in (-1, 1)], arch(1.0, 1.86, 0.03, 0, 0.2, 0.232, 'a', 'woody', rim=0.05, n=22), arch(0.92, 1.78, 0.016, 0, 0.24, 0.226, 'c', 'cane', n=22), [box(0.42, 0.045, 0.03, s * 0.24, y, 0.234, 'a', 'woodx', r=0.004) for s in (-1, 1) for y in (0.9,)],
    [ring(0.035, 0.008, s * 0.055, 1.18, 0.262, 'b', 'woodx') for s in (-1, 1)]], 'wobble', cols=W, back=True, styles='coastal quiet soft')
S.add('dune-arch-shelf', 'Arched bookcase', 'table', [arch(1.14, 2.2, 0.36, 0, 0, 0, 'a', 'woody', rim=0.055, r=0.008, n=22), arch(1.08, 2.14, 0.02, 0, 0.02, -0.165, 'c', 'woody', n=20), [box(1.06, 0.035, 0.32, 0, y, 0.0, 'a', 'woodx', r=0.005) for y in (0.46, 0.88, 1.3, 1.7)],
    books(-0.44, 0.495, 0.02, 0.3, 'dcdb', 1, 0.27, 0.2), books(0.1, 1.335, 0.02, 0.26, 'cdcd', 3, 0.25, 0.2), pile(0.28, 0.915, 0.02, 'dc', 0.26, 0.2, pages='d'), lathe([[0, 0], [0.07, 0.0], [0.1, 0.07], [0.09, 0.14], [0.035, 0.2], [0.045, 0.25], [0.03, 0.25]], -0.24, 0.915, 0.02, 'd', None, 14, 2), lathe([[0, 0], [0.05, 0], [0.12, 0.08], [0.115, 0.082], [0.04, 0.02]], -0.02, 1.735, 0.02, 'd', None, 16, 1), box(0.34, 0.24, 0.24, 0.28, 0.06, 0.02, 'b', 'cane', r=0.02), box(0.34, 0.24, 0.24, -0.26, 0.06, 0.02, 'b', 'cane', r=0.02)],
      'read', cols=W, back=True, surfaces=[top(0.42, 0.28, 0.495, 0.26, 0.02), top(0.4, 0.28, 1.335, -0.24, 0.02)], mat={'d': 'linen', 'c': 'woody', 'b': 'cane'}, styles='coastal quiet soft')
S.add('dune-dresser', 'Bleached dresser', 'table', [box(1.5, 0.72, 0.48, 0, 0.12, 0, 'a', 'woodx', r=0.02), [rod((s * 0.66, 0, z), (s * 0.66, 0.13, z), 0.026, 'a', 'woody', 0.032) for s in (-1, 1) for z in (-0.17, 0.17)], drawers(1.44, 0.64, 0, 0.16, 0.245, 3, 2, 'c', 'woodx', None), [ball(0.022, 0.022, 0.018, -0.48 + i * 0.48, 0.3 + j * 0.32, 0.268, 'b', 'metal') for i in range(3) for j in range(2)]],
      'wobble', cols=W, back=True, surfaces=[top(1.42, 0.42, 0.84)], styles='coastal quiet')
S.add('dune-nightstand', 'Bleached nightstand', 'table', [arch(0.5, 0.56, 0.4, 0, 0, 0, 'a', 'woody', rim=0.05, rise=0.4, r=0.008), box(0.54, 0.03, 0.44, 0, 0.55, 0, 'a', 'woodx', r=0.01), box(0.42, 0.025, 0.36, 0, 0.18, 0, 'a', 'woodx', r=0.004), pile(0, 0.205, 0.02, 'dc', 0.26, 0.2, pages='d')], 'wobble', cols=W, back=True, surfaces=[top(0.5, 0.4, 0.58)], slot={'c': 'd'}, mat={'d': 'linen'}, styles='coastal quiet soft')
S.add('dune-console', 'Arched console', 'table', [box(1.5, 0.045, 0.36, 0, 0.77, 0, 'a', 'woodx', r=0.012), [arch(0.48, 0.78, 0.3, x, 0, 0, 'a', 'woody', rim=0.05, r=0.008) for x in (-0.49, 0, 0.49)]], 'wobble', cols=W, back=True, surfaces=[top(1.42, 0.32, 0.815)], styles='coastal quiet soft')
S.add('dune-sideboard', 'Arched sideboard', 'table', [box(1.9, 0.08, 0.4, 0, 0, 0, 'b', 'woodx', r=0.004), box(2.0, 0.74, 0.48, 0, 0.08, -0.01, 'a', 'woodx', r=0.016), [door(0.44, 0.62, -0.735 + i * 0.49, 0.13, 0.24) for i in range(4)], [ball(0.018, 0.018, 0.016, -0.735 + i * 0.49 + (0.15 if i % 2 == 0 else -0.15), 0.42, 0.262, 'b', 'woodx') for i in range(4)]], 'wobble', cols=W, back=True, surfaces=[top(1.9, 0.42, 0.82)], styles='coastal quiet soft')
TOP8 = [box(2.7, 0.06, 1.04, 0, 0.7, 0, 'a', 'woodx', r=0.025, n=None), box(2.4, 0.07, 0.8, 0, 0.635, 0, 'a', 'woodx', r=0.01)]
S.add('dune-long-table', 'Long table for eight', 'table', [TOP8, [arch(0.8, 0.66, 0.13, s * 0.98, 0, 0, 'a', 'woody', rim=0.12, rise=0.8, r=0.02, e=[0, 90, 0]) for s in (-1, 1)]], 'wobble', cols=W, under=True, surfaces=[top(2.6, 0.92, 0.76)], styles='coastal quiet farmhouse')
S.add('dune-round-table', 'Round oak table', 'table', [cyl(0.62, 0.05, 0, 0.71, 0, 'a', 'woodx', r=0.022, n=40), lathe([[0, 0], [0.34, 0], [0.35, 0.03], [0.2, 0.12], [0.13, 0.36], [0.2, 0.62], [0.3, 0.71], [0, 0.71]], 0, 0, 0, 'a', 'woody', 28, 2)], 'wobble', cols=W, under=True, surfaces=[top(0.88, 0.88, 0.76)], styles='coastal quiet soft')
S.add('dune-bench', 'Woven bench', 'rest', [[rod((s * 0.6, 0, z), (s * 0.58, 0.42, z), 0.022, 'a', 'woody', 0.028) for s in (-1, 1) for z in (-0.16, 0.16)], [box(1.22, 0.045, 0.045, 0, 0.38, z, 'a', 'woodx', r=0.01) for z in (-0.17, 0.17)], [box(0.045, 0.045, 0.34, s * 0.59, 0.38, 0, 'a', 'woodz', r=0.01) for s in (-1, 1)], puff(1.16, 0.05, 0.36, 0, 0.395, 0, 'c', 'cane', 14, 4, 0, 5)], 'seat', cols=W, seats=sit(-0.3, 0.3, y=0.44, z=0.02), styles='coastal quiet farmhouse')

# ---- driftwood, rope and rattan ----
drift = [[-0.6, 0.05, -0.1], [-0.3, 0.13, 0.08], [0.05, 0.1, -0.04], [0.35, 0.16, 0.1], [0.58, 0.08, -0.02]]
S.add('drift-table', 'Driftwood table', 'table', [puff(1.36, 0.075, 0.8, 0, 0.335, 0, 'a', 'woodx', 3.2, 5, 0.004, 10), [tube(r, pts, 'b', 'woodx') for r, pts in ((0.052, [[-0.42, 0.04, 0.18], [-0.3, 0.16, 0.06], [-0.12, 0.25, -0.06], [0.02, 0.33, -0.14]]), (0.046, [[0.44, 0.04, 0.16], [0.3, 0.2, 0.04], [0.16, 0.33, 0.12]]), (0.05, [[-0.34, 0.045, -0.2], [-0.1, 0.12, -0.04], [0.2, 0.14, 0.02], [0.42, 0.05, -0.18]]), (0.04, [[0.02, 0.035, 0.24], [0.0, 0.16, 0.1], [-0.2, 0.33, 0.14]]), (0.04, [[0.2, 0.035, -0.26], [0.14, 0.2, -0.16], [0.24, 0.33, -0.12]]))]], 'wobble', cols=W, surfaces=[top(1.1, 0.56, 0.41)], styles='coastal boho')
S.add('dune-block-table', 'Bleached block table', 'table', [cyl(0.5, 0.33, 0, 0, 0, 'a', 'woody', r=0.045, n=36), cyl(0.3, 0.42, 0.42, 0, 0.3, 'c', 'woody', r=0.04, n=28)], 'wobble', cols=W, surfaces=[top(0.6, 0.6, 0.33, -0.12, -0.06), top(0.4, 0.4, 0.42, 0.42, 0.3)], styles='coastal quiet soft')
S.add('dune-stump', 'Driftwood stool', 'table', [cyl(0.2, 0.45, 0, 0, 0, 'a', 'woody', 0.185, r=0.03, n=24), cyl(0.14, 0.003, 0, 0.45, 0, 'c', 'woodx', r=0.001, n=20)], 'wobble', cols=W, surfaces=[top(0.32, 0.32, 0.45)], styles='coastal boho quiet')
def hoops(): return [tube(0.02, [[-0.36, 0.42, 0.3], [-0.38, 0.56, 0.1], [-0.36, 0.74, -0.18], [-0.22, 0.92, -0.33], [0, 0.96, -0.36], [0.22, 0.92, -0.33], [0.36, 0.74, -0.18], [0.38, 0.56, 0.1], [0.36, 0.42, 0.3]], 'b', 'woodx'), tube(0.02, [[-0.36, 0.33, 0.32], [-0.37, 0.33, -0.05], [-0.26, 0.33, -0.29], [0, 0.33, -0.34], [0.26, 0.33, -0.29], [0.37, 0.33, -0.05], [0.36, 0.33, 0.32]], 'b', 'woodx', loop=True)]
def webs():
    out = []
    for i in range(17):
        a = math.radians(-116 + 232 * i / 16); s, c = math.sin(a), -math.cos(a); k = abs(a) / math.radians(116); h = 0.96 - 0.5 * k ** 1.7
        out.append(rod((s * 0.35, 0.34, c * 0.32 + 0.0), (s * 0.375, h, c * 0.35), 0.0085, 'a', 'cane', n=5))
    return out
S.add('dune-woven-chair', 'Woven armchair', 'rest', [hoops(), webs(), [rod((s * 0.33, 0, z), (s * 0.31, 0.34, z * 0.9), 0.018, 'b', 'woody', 0.022) for s in (-1, 1) for z in (-0.28, 0.3)], puff(0.68, 0.17, 0.66, 0, 0.32, 0.02, 'c', L, 4, 3, 0.006, 8), back(0.56, 0.4, 0.18, 0, 0.47, -0.2, 'c', L, 6, 2, 0.006, 7, -14)], 'seat', seats=sit(0, y=0.47, z=0.08), styles='coastal boho')
DINE = [puff(0.5, 0.12, 0.48, 0, 0.4, 0.02, 'a', L, 8, 3.6, 0.003, 7), back(0.5, 0.52, 0.13, 0, 0.46, -0.21, 'a', L, 8, 3.4, 0.003, 7, -7)]
S.add('dune-linen-chair', 'Linen dining chair', 'rest', [DINE, box(0.47, 0.2, 0.45, 0, 0.26, 0.01, 'a', L, r=0.02), [rod((s * 0.2, 0, z), (s * 0.19, 0.28, z), 0.017, 'b', 'woody', 0.023) for s in (-1, 1) for z in (-0.18, 0.19)], [tube(0.007, [[s * 0.02, 0.62, -0.292], [s * 0.1, 0.65, -0.3], [s * 0.12, 0.58, -0.298], [s * 0.03, 0.58, -0.294]], 'a', L, n=3) for s in (-1, 1)]], 'seat', seats=sit(0, y=0.49, z=0.05), tuck=True, styles='coastal quiet farmhouse')
S.add('dune-cane-chair', 'Arched cane chair', 'rest', [arch(0.46, 0.5, 0.032, 0, 0.44, -0.2, 'b', 'woody', rim=0.04, r=0.008, n=16, e=[-8, 0, 0]), arch(0.4, 0.44, 0.01, 0, 0.47, -0.2, 'c', 'cane', n=14, e=[-8, 0, 0]), box(0.47, 0.045, 0.46, 0, 0.41, 0, 'b', 'woodx', r=0.015), puff(0.44, 0.08, 0.42, 0, 0.44, 0.01, 'a', L, 8, 2.6, 0.003, 6), [rod((s * 0.19, 0, z), (s * 0.19, 0.42, z * 0.95), 0.015, 'b', 'woody', 0.021) for s in (-1, 1) for z in (-0.19, 0.2)]], 'seat', seats=sit(0, y=0.5, z=0.05), tuck=True, styles='coastal quiet soft')
S.add('dune-counter-stool', 'Woven counter stool', 'rest', [[rod((s * 0.2, 0, z), (s * 0.18, 0.62, z * 0.92), 0.015, 'b', 'woody', 0.02) for s in (-1, 1) for z in (-0.18, 0.18)], [rod((-0.19, 0.2, z), (0.19, 0.2, z), 0.011, 'b', 'woodx', n=8) for z in (-0.178, 0.178)], [rod((s * 0.19, 0.28, -0.17), (s * 0.19, 0.28, 0.17), 0.011, 'b', 'woodx', n=8) for s in (-1, 1)], puff(0.44, 0.08, 0.42, 0, 0.6, 0, 'c', 'cane', 7, 3.6, 0, 6), tube(0.018, arc(0.21, -100, 100, 9), 'b', 'woodx', p=(0, 0.86, 0)), [rod((math.sin(a) * 0.2, 0.64, -math.cos(a) * 0.19), (math.sin(a) * 0.21, 0.86, -math.cos(a) * 0.21), 0.009, 'b', 'woody', n=6) for a in [math.radians(v) for v in (-90, -60, -30, 0, 30, 60, 90)]]], 'seat', seats=sit(0, y=0.67, z=0.02), styles='coastal boho')

# ---- light ----
def ribs(R, H, y, n, c='a', f=L, k=0.5, m=24, g=None):
    """Paper lantern: soft rings one above the other."""
    pts = [[0.02, 0]]
    for i in range(n * 2 + 1):
        t = i / (n * 2); a = (t - 0.5) * math.pi * 0.98; r = (abs(math.cos(a)) ** k) * R * (1 if i % 2 else 0.965); pts.append([max(0.03, r), t * H])
    return lathe(pts, 0, y, 0, c, f, m, 0, **({'g': g} if g else {}))
def lines(R, H, y, n, k):
    """The wires in the paper, a little darker."""
    return glow([ring((abs(math.cos((i / n - 0.5) * math.pi * 0.98)) ** k) * R * 0.968, 0.0045, 0, y + i / n * H, 0, 'c', None, e=[90, 0, 0], n=26) for i in range(1, n)])
S.of('bleached', 'dream-lamp')
S.add('dune-paper-pendant', 'Big paper lantern', 'light', [ribs(0.46, 0.66, -0.98, 9, f=None, g='glow'), lines(0.46, 0.66, -0.98, 9, 0.5), rod((0, -0.34, 0), (0, 0, 0), 0.005, 'b', 'woody', n=5), cyl(0.05, 0.025, 0, -0.025, 0, 'b', 'woody')], 'lamp', 'hang', light={'y': -0.65, 'r': 4.4}, styles='coastal quiet soft')
def weave(R, H, y, n=26, c='a'):
    pr = [[0.1, H], [0.24, H * 0.86], [R * 0.86, H * 0.5], [R, H * 0.16], [R * 0.97, 0]]; out = []
    for i in range(n):
        a = i / n * 2 * math.pi; b = a + 0.22; out.append(tube(0.007, [[math.sin(a + (b - a) * j / 4) * q[0], y + q[1], math.cos(a + (b - a) * j / 4) * q[0]] for j, q in enumerate(pr)], c, 'cane', n=2))
    return out + [ring(q[0], 0.012, 0, y + q[1], 0, c, 'cane', e=[90, 0, 0]) for q in pr] + [ring((pr[i][0] + pr[i + 1][0]) / 2 * 1.01, 0.008, 0, y + (pr[i][1] + pr[i + 1][1]) / 2, 0, c, 'cane', e=[90, 0, 0]) for i in range(4)]
S.add('dune-rattan-pendant', 'Rattan bell lamp', 'light', [weave(0.44, 0.44, -1.0), glow([ball(0.075, 0.075, 0.075, 0, -0.82, 0, '#fff0cf')]), rod((0, -0.56, 0), (0, 0, 0), 0.006, 'b', 'woody', n=5), cyl(0.05, 0.025, 0, -0.025, 0, 'b', 'woody')], 'lamp', 'hang', light={'y': -0.8, 'r': 4}, styles='coastal boho')
S.add('dune-lamp', 'Clay table lamp', 'light', [lathe([[0, 0], [0.08, 0], [0.13, 0.06], [0.14, 0.13], [0.1, 0.22], [0.035, 0.27], [0.03, 0.3], [0, 0.3]], 0, 0, 0, 'b', 'gloss', 22, 2), group('glow', [cyl(0.19, 0.2, 0, 0.29, 0, 'a', None, 0.13, n=24)]), glow([ring(0.19, 0.005, 0, 0.297, 0, 'c', None, e=[90, 0, 0]), ring(0.13, 0.005, 0, 0.487, 0, 'c', None, e=[90, 0, 0])])], 'lamp', 'small', light={'y': 0.42, 'r': 2.6}, styles='coastal quiet soft')
S.add('dune-floor-lamp', 'Paper floor lamp', 'light', [cyl(0.15, 0.03, 0, 0, 0, 'b', 'woody'), rod((0, 0.02, 0), (0, 0.32, 0), 0.014, 'b', 'woody'), ribs(0.21, 1.12, 0.3, 14, f=None, k=0.28, g='glow'), lines(0.21, 1.12, 0.3, 14, 0.28)], 'lamp', light={'y': 0.95, 'r': 3.4}, styles='coastal quiet soft')

# ---- on the floor and the walls ----
S.of('bleached', 'dream-rug')
def coil(w, d, n, c='a', f='cane'):
    out = []
    for i in range(n):
        k = 1 - i / n; out.append(puff(w * k, 0.03 + 0.0012 * i, d * k, 0, 0, 0, c if i % 4 else 'b', f, 10, 6, 0, 6))
    return out
S.add('dune-jute-rug', 'Big jute rug', 'rug', [box(3.1, 0.022, 2.2, 0, 0, 0, 'a', 'cane', r=0.01), [box(3.1, 0.024, 0.05, 0, 0, s * (1.1 - q), 'b', 'cane', r=0.004) for s in (-1, 1) for q in (0.16, 0.24, 0.42)], [part('box', (0.02, 0.01, 0.07), (s * 0 - 1.5, 0, s * 1.13), 'c', 'cane', r=0, rep=[38, 0.081, 0, 0]) for s in (-1, 1)]], 'wobble', 'rug', styles='coastal boho quiet farmhouse')
S.add('dune-wool-rug', 'Fluffy wool rug', 'rug', [puff(3.2, 0.085, 2.3, 0, 0, 0, 'a', 'plush', 14, 7, 0.006, 14), [tube(0.026, pts, 'b', 'plush', n=5, sc=[1, 0.5, 1], p=(0, 0.053, 0)) for pts in ([[-1.5, 0.06, -0.5], [-0.7, 0.063, -0.15], [0.1, 0.063, -0.55], [0.9, 0.063, -0.1], [1.5, 0.06, -0.4]], [[-1.5, 0.06, 0.35], [-0.6, 0.063, 0.75], [0.3, 0.063, 0.3], [1.0, 0.063, 0.7], [1.5, 0.06, 0.45]], [[-1.5, 0.06, -0.95], [-0.8, 0.063, -0.7], [0, 0.063, -0.98], [0.8, 0.063, -0.66], [1.5, 0.06, -0.9]], [[-1.5, 0.06, 0.0], [-0.8, 0.063, 0.3], [0.1, 0.063, -0.1], [0.95, 0.063, 0.26], [1.5, 0.06, 0.0]])]], 'wobble', 'rug', cols='dream-wool', styles='coastal quiet soft')
S.add('dune-round-rug', 'Round jute rug', 'rug', [cyl(1.05 - i * 0.15, 0.02 + i * 0.0025, 0, 0, 0, 'ab'[i % 2] if i < 5 else 'a', 'cane', r=0.006, n=44) for i in range(7)], 'wobble', 'rug', styles='coastal boho')
S.of('bleached', 'dream-wood')
S.add('dune-arch-mirror', 'Arched mirror', 'fun', [arch(1.0, 2.05, 0.05, 0, 0, 0.0, 'a', 'woody', rim=0.055, r=0.012, n=24), arch(0.92, 1.97, 0.02, 0, 0.04, -0.008, '#cfdde2', 'gloss', n=22)], 'gaze', back=True, styles='coastal quiet soft')
S.add('dune-wall-mirror', 'Arched wall mirror', 'wall', [arch(0.72, 1.1, 0.035, 0, -0.55, 0.018, 'a', 'woody', rim=0.045, r=0.01, n=22), arch(0.66, 1.04, 0.014, 0, -0.52, 0.01, '#cfdde2', 'gloss', n=20)], 'gaze', 'wall', styles='coastal quiet soft')
S.of('bleached', 'dream-art')
S.add('dune-sea-canvas', 'Pale sea painting', 'wall', [frame(1.5, 1.05, t=0.03, d=0.045), box(1.4, 0.34, 0.006, 0, -0.475, 0.014, 'c', L, r=0), box(1.4, 0.24, 0.007, 0, -0.16, 0.014, 'a', L, r=0), box(1.4, 0.03, 0.009, 0, 0.08, 0.014, 'c', L, r=0), [puff(w, h, 0.008, x, y, 0.02, c, L, 5, 3, 0.002, 5) for w, h, x, y, c in ((0.9, 0.035, 0.1, -0.14, 'd'), (0.62, 0.028, -0.3, -0.05, 'd'), (0.5, 0.025, 0.36, 0.02, 'd'), (1.0, 0.05, -0.1, -0.2, 'd'), (0.4, 0.07, 0.3, 0.3, 'a'))]], 'wobble', 'wall', styles='coastal quiet')
S.add('dune-arch-print', 'Arch print', 'wall', [frame(0.62, 0.86, t=0.02), arch(0.36, 0.52, 0.006, 0, -0.27, 0.016, 'a', L, r=0), arch(0.2, 0.36, 0.006, 0, -0.27, 0.021, 'c', L, r=0), cyl(0.045, 0.006, 0.17, 0.25, 0.017, 'c', L, n=20, e=[90, 0, 0])], 'wobble', 'wall', styles='coastal soft')
S.add('dune-rope-art', 'Knotted wall hanging', 'wall', [rod((-0.52, 0.42, 0.03), (0.52, 0.42, 0.03), 0.016, 'b', 'woodx'), [rod((-0.44 + i * 0.044, 0.42, 0.035), (-0.44 + i * 0.044, -0.46 + 0.42 * abs(i - 10) / 10, 0.035), 0.011, 'a', L, n=5) for i in range(21)], [tube(0.014, [[-0.44, 0.3 - q, 0.05], [-0.2, 0.1 - q, 0.05], [0, -0.04 - q, 0.05], [0.2, 0.1 - q, 0.05], [0.44, 0.3 - q, 0.05]], 'c', L, n=5) for q in (0, 0.09, 0.22)]], 'wobble', 'wall', styles='boho coastal')

# ---- green and small ----
S.of('bleached', 'dream-plant')
def pot(R, h, c='c', f='linen'): return lathe([[0, 0], [R * 0.72, 0], [R * 0.98, h * 0.35], [R, h * 0.75], [R * 0.86, h], [R * 0.78, h], [R * 0.76, h * 0.9], [0, h * 0.9]], 0, 0, 0, c, f, 24, 1)
S.add('dune-olive-tree', 'Olive tree', 'green', [pot(0.27, 0.42), tube(0.028, [[0, 0.36, 0], [0.04, 0.7, 0.02], [-0.03, 1.05, 0], [0.03, 1.4, 0.01]], 'b', 'woody'), [tube(0.014, [[0.0, 1.1, 0], [a, 1.4, b], [a * 1.7, 1.75, b * 1.7]], 'b', 'woody', n=4) for a, b in ((0.16, 0.06), (-0.17, 0.05), (0.03, -0.16))],
    leafy(0, 1.78, 0, 0.58, 170, 'a', 0.03, 0.1, 0.3, 'd', 1, (1.0, 0.8, 0.9)), leafy(0.05, 1.76, 0, 0.36, 60, 'd', 0.03, 0.095, 0.4, 'a', 4, (1.0, 0.8, 1.0)), leafy(-0.3, 1.5, 0.1, 0.24, 34, 'a', 0.028, 0.09, 0.3, 'd', 7), leafy(0.34, 1.45, 0.05, 0.22, 30, 'a', 0.028, 0.09, 0.3, 'd', 9)], 'bloom', styles='coastal quiet soft farmhouse')
def frond(a, reach, up, y=1.0, c='a', n=9, wide=0.03, ln0=0.44):
    """One bending leaf of a palm, with leaflets in pairs."""
    s, k = math.sin(a), math.cos(a); out = []; P = lambda t: (s * reach * t, y + up * math.sin(t * 2.5) - 0.5 * reach * t ** 3, k * reach * t)
    out.append(tube(0.007, [list(P(t)) for t in (0, 0.33, 0.66, 1)], 'b', 'woody', n=2, g='sway'))
    for i in range(n):
        t = 0.2 + 0.8 * i / (n - 1); q = P(t); ln = ln0 * (1 - 0.6 * abs(t - 0.5) - 0.25 * t)
        for sd in (-1, 1):
            az = a + sd * math.radians(62 - 40 * t); dr = 0.35 + 0.25 * t; dx, dz = math.sin(az) * math.cos(dr), math.cos(az) * math.cos(dr); m = (q[0] + dx * ln / 2, q[1] - math.sin(dr) * ln / 2, q[2] + dz * ln / 2)
            out.append(ball(wide, ln / 2, 0.004, m[0], m[1] - ln / 2, m[2], c, None, n=4, e=[round(90 + math.degrees(dr)), round(math.degrees(az)), 0], g='sway'))
    return out
S.add('dune-palm', 'Tall kentia palm', 'green', [pot(0.26, 0.4), [tube(0.016, [[math.sin(i * 1.3) * 0.05, 0.34, math.cos(i * 1.3) * 0.05], [math.sin(i * 1.3) * 0.08, 0.7, math.cos(i * 1.3) * 0.08], [math.sin(i * 1.3) * 0.05, 1.0 + 0.1 * (i % 3), math.cos(i * 1.3) * 0.05]], 'b', 'woody', n=4) for i in range(5)],
    [frond(i * 0.7 + 0.2, 0.62 + 0.14 * (i % 3), 0.62 + 0.24 * ((i * 2) % 3), 1.0 + 0.05 * (i % 3), 'ad'[i % 3 == 0]) for i in range(9)]], 'bloom', styles='coastal boho quiet')
S.of('bleached', 'dream')
S.add('dune-grasses', 'Beach grass in a jug', 'small', [lathe([[0, 0], [0.07, 0], [0.1, 0.08], [0.085, 0.18], [0.04, 0.23], [0.05, 0.27], [0.035, 0.27]], 0, 0, 0, 'd', 'linen', 16, 1), [tube(0.0035, [[0, 0.24, 0], [math.sin(i * 2.4) * 0.05, 0.42, math.cos(i * 2.4) * 0.04], [math.sin(i * 2.4) * (0.12 + 0.02 * (i % 3)), 0.6 + 0.04 * (i % 4), math.cos(i * 2.4) * 0.09]], 'b', None, n=2, g='sway') for i in range(11)], [ball(0.016, 0.07, 0.016, math.sin(i * 2.4) * (0.13 + 0.02 * (i % 3)), 0.57 + 0.04 * (i % 4), math.cos(i * 2.4) * 0.1, 'c', 'plush', n=6, e=[0, 0, -math.sin(i * 2.4) * 22], g='sway') for i in range(11)]], 'bloom', 'small', mat={'b': 'woody'}, styles='coastal boho quiet')
S.add('dune-shell-bowl', 'Bowl of shells', 'small', [lathe([[0, 0], [0.08, 0], [0.17, 0.07], [0.165, 0.075], [0.08, 0.02], [0, 0.02]], 0, 0, 0, 'b', 'woodx', 22, 1), [ball(0.038 - 0.006 * (i % 3), 0.024, 0.03, math.sin(i * 2.4) * 0.075 * (i > 0), 0.03 + 0.012 * (i % 3), math.cos(i * 2.4) * 0.075 * (i > 0), 'ad'[i % 2], None, n=12, e=[20 * (i % 3), i * 50, 10]) for i in range(8)]], 'wobble', 'small', mat={'a': 'gloss', 'd': 'gloss'}, styles='coastal')
S.of('bleached', 'dream-wood')
def basket(R, h, x=0, z=0): return [lathe([[0, 0], [R * 0.86, 0], [R, h * 0.5], [R * 0.94, h], [R * 0.86, h], [R * 0.84, h * 0.3], [0, h * 0.25]], x, 0, z, 'c', 'cane', 24, 1), [ring(0.06, 0.012, x + s * R * 0.95, h + 0.01, z, 'c', 'cane', 180, e=[0, 90, 0]) for s in (-1, 1)]]
S.add('dune-basket', 'Basket with throws', 'fun', [basket(0.26, 0.4), back(0.3, 0.42, 0.16, -0.06, 0.2, -0.06, 'd', L, 5, 2.6, 0.012, 7, -6, 8, 8), back(0.28, 0.4, 0.15, 0.08, 0.2, 0.06, 'a', L, 5, 2.6, 0.012, 7, 6, -12, -10)], 'wobble', styles='coastal quiet farmhouse')
S.add('dune-swing-seat', 'Hanging rope daybed', 'rest', [box(1.5, 0.06, 0.78, 0, 0.36, 0, 'a', 'woodx', r=0.02), [rod((s * 0.68, 0.38, z), (s * 0.62, 2.55, z * 0.5), 0.012, 'c', 'cane', n=6) for s in (-1, 1) for z in (-0.33, 0.33)], puff(1.42, 0.2, 0.76, 0, 0.4, 0, 'd', L, 9, 3, 0.008, 9), [back(0.62, 0.44, 0.2, s * 0.36, 0.54, -0.24, 'd', L, 7, 2, 0.006, 7, -16) for s in (-1, 1)], rod((-0.7, 2.56, 0), (0.7, 2.56, 0), 0.03, 'a', 'woodx')], 'seat', back=True, seats=[{'p': [0, 0.58, 0.04], 'pose': 'sit'}], styles='coastal boho')
