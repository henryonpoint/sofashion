"""Furniture for the mountain house in Montana: wool, thick timber, river stones and black iron. Two looks share it: Mountain chic (pale wool, clean beams) and Cozy cabin (round logs, plaid, stripes).
The furs are soft wool, the wood is fallen wood. Run: python3 tools/mt_items.py. Writes items-montana.json and colors-montana.json. Slots: a cloth or stone, b wood, c accent, d second cloth, paper or iron."""
from mag_kit import *
S_ = Shelf('alpine', 'montana')
S_.style = None
MT, W1, W2, WZ, RS = 'metal', 'woodx', 'woody', 'woodz', 'riverstone'
IRON = '#34302f'

def thin(p, fat):
    """Rounding only where it shows: thin boards have sharp edges, cushions a light rounding. `fat`: the softest cushions of a big sofa."""
    if p['s'] != 'box' or not p.get('r'): return p
    a, b, d = sorted(p['d']); hard = str(p.get('f', '')).startswith('wood') or p.get('f') in ('metal', 'travertine') or not p.get('f')
    if hard and (b < 0.105 or a < 0.04): return {**p, 'r': 0}
    if hard: return {**p, 'r': min(p['r'], 0.02)}
    if a < 0.07 or b < 0.2: return {**p, 'r': min(p['r'], 0.02, R3(a * 0.45))}
    return p if fat else {**p, 'r': min(p['r'], 0.05)}
def add(id, name, cat, parts, tap, cols, styles, fat=False, **k):
    """styles: the first is the look it was made for."""
    parts = [thin(p, fat) for p in level(parts)]
    S_.style, *more = styles.split(); S_.add('mh-' + id, name, cat, parts, tap, cols='mh-' + cols, styles=' '.join(more), **k)
_tube = tube
def tube(r, pts, *a, n=None, **k): return _tube(r, pts, *a, n=max(1, round(n / len(pts))) if n else (2 if r < 0.02 else 3), **k)
def bx(w, h, d, x=0, y=0, z=0, c='a', f=None, **k): return box(w, h, d, x, y, z, c, f, r=0, **k)
def around(n, f, a0=0): return [f(math.sin(a0 + i / n * 6.2832), math.cos(a0 + i / n * 6.2832), i / n * 360 + math.degrees(a0), i) for i in range(n)]
def log(L, r, x, y, z, c='b', way='x', n=9, ends=True, **k):
    """A round log; y is its middle. The cut ends are pale."""
    e = {'x': [0, 0, 90], 'z': [90, 0, 0]}[way]; out = [cyl(r, L, x, y - L / 2, z, c, W2, r=r * 0.14, n=n, e=e, **k)]
    if ends:
        for s in (-1, 1):
            u, v = (x + s * (L / 2 - 0.003), z) if way == 'x' else (x, z + s * (L / 2 - 0.003)); out.append(cyl(r * 0.82, 0.01, u, y - 0.005, v, '#ecd3ab', None, n=n, r=0, e=e, **k))
    return out
def post(h, r, x, y, z, c='b', n=10, cap=True, **k):
    """A standing log with a pale top."""
    return [cyl(r, h, x, y, z, c, W2, r=r * 0.14, n=n, **k)] + ([cyl(r * 0.82, 0.008, x, y + h - 0.003, z, '#ecd3ab', None, n=n, r=0, **k)] if cap else [])
def flake(R, x, y, z, c, t=0.004, w=0.008):
    """A snowflake of six flat arms, knitted or cut."""
    out = []
    for i in range(3): out.append(bx(R * 2, w * 1.5, t, x, y - w * 0.75, z, c, None, e=[0, 0, i * 60]))
    for i in range(6):
        a = math.radians(i * 60)
        for s in (-1, 1):
            b = a + s * 0.95; u, v = x + math.cos(a) * R * 0.58, y + math.sin(a) * R * 0.58; L = R * 0.36; out.append(bx(L, w, t, u + math.cos(b) * L / 2, v + math.sin(b) * L / 2 - w / 2, z, c, None, e=[0, 0, math.degrees(b)]))
    return out
def fir(x, y, z, h, c='c', n=3, k=0.36, g='sway'):
    """A little fir of soft cones."""
    return [part('cone', (h * k * (1 - i * 0.22), h * 0.52), (x, y + i * h * 0.24, z), c, None, n=10, g=g) for i in range(n)]
def peaks(w, h, y, z, c, seed=0, n=3, snow='#f7f8f6', cap=0.3):
    """A row of pointed mountains on paper, each with a white top. y is their foot."""
    out = []
    for i in range(n):
        k = (0.62, 1.0, 0.78, 0.88)[(i + seed) % 4]; W = w / n * 1.55; H = h * k; u = -w / 2 + W / 2 + i * (w - W) / max(1, n - 1); q = z + (0.0012 if i % 2 else 0)
        out.append(flat('tri', W, H, 0.002, u, y + H / 2, q, c, None, n=2, e=[0, 0, 180])); H2 = H * cap; out.append(flat('tri', W * cap, H2, 0.002, u, y + H - H2 / 2, q + 0.0011, snow, None, n=2, e=[0, 0, 180]))
    return out
def ski(L, x, y, z, c, w=0.075, e=None, **k):
    """A standing ski seen from above, its tip bent to the front."""
    out = [box(w, L * 0.9, 0.018, 0, 0, 0, c, 'gloss', r=0.008), flat('leaf', w, 0.2, 0.014, 0, L * 0.92, 0.012, c, 'gloss', n=6, e=[14, 0, 0]), box(w * 0.86, 0.26, 0.035, 0, L * 0.4, 0.016, IRON, None, r=0.01), bx(w * 0.4, L * 0.24, 0.002, 0, L * 0.68, 0.0105, '#fff6e4')]
    if e:
        a = math.radians(e); out = [{**p, 'p': [R3(p.get('p', [0, 0, 0])[0] * math.cos(a) - (p.get('p', [0, 0, 0])[1] + mid(p)) * math.sin(a)), R3(p.get('p', [0, 0, 0])[0] * math.sin(a) + (p.get('p', [0, 0, 0])[1] + mid(p)) * math.cos(a) - mid(p)), p.get('p', [0, 0, 0])[2]], 'e': [p.get('e', [0])[0], 0, e]} for p in out]
    return move(out, x, y, z)
def mid(p): return p['d'][1] / 2 if p['s'] in ('box', 'cyl', 'cone') else 0

# ---------- seats ----------
def lodge_sofa():
    """Three deep seats between round arms, a frame of thick timber, plaid and wool cushions."""
    out = [box(2.44, 0.13, 0.9, 0, 0.1, 0, 'b', W1, r=0.02), box(0.13, 0.12, 0.13, 1.1, 0, 0.34, 'b', W2, r=0.015, mir='xz'), box(2.2, 0.42, 0.2, 0, 0.34, -0.36, 'a', 'linen', r=0.08, e=[-7, 0, 0])]
    out += [soft(0.68, 0.23, 0.78, (i - 1) * 0.69, 0.22, 0.06, 'a', 'linen', r=0.075) for i in range(3)] + [box(0.67, 0.48, 0.21, (i - 1) * 0.69, 0.42, -0.23, 'a', 'linen', r=0.09, e=[-13, 0, 0]) for i in range(3)]
    for s in (-1, 1): out += [box(0.24, 0.36, 0.92, s * 1.14, 0.22, 0, 'a', 'linen', r=0.06), cyl(0.145, 0.94, s * 1.15, 0.12, 0, 'a', 'linen', r=0.05, n=14, e=[90, 0, 0]), cyl(0.05, 0.02, s * 1.15, 0.58, 0.473, 'b', W1, n=12, e=[90, 0, 0])]
    out += [pillow(-0.78, 0.46, -0.02, 0.46, None, 'c', 'plaid', -20, 12), pillow(-0.42, 0.45, 0.06, 0.36, 0.3, 'd', 'boucle', -22, 6), pillow(0.8, 0.46, -0.02, 0.46, None, 'd', 'boucle', -20, -12)]
    return out + [box(0.46, 0.03, 0.5, 1.13, 0.735, 0.06, 'c', 'plaid', r=0.014), box(0.03, 0.36, 0.5, 1.315, 0.38, 0.06, 'c', 'plaid', r=0.012)] + [bx(0.012, 0.05, 0.012, 1.318, 0.335, -0.16 + i * 0.055, 'c', None) for i in range(9)]
add('lodge-sofa', 'Plaid lodge sofa', 'rest', move(lodge_sofa(), 0, 0, -0.01), 'seat', 'sofa', 'lodge farmhouse cottage classic', back=True, seats=sit(-0.69, 0, 0.69, y=0.46, z=0.12))

def corner():
    """A low cloud of wool with a long end to put the feet up, on a plinth of pale timber."""
    out = [box(2.9, 0.12, 0.96, 0, 0.03, 0, 'b', W1, r=0.02), box(1.02, 0.12, 1.8, -0.94, 0.03, 0.42, 'b', WZ, r=0.02)]
    out += [soft(0.93, 0.27, 0.92, 0.02 + i * 0.94, 0.15, 0.02, 'a', 'boucle', r=0.09) for i in range(2)] + [soft(1.0, 0.27, 1.76, -0.94, 0.15, 0.43, 'a', 'boucle', r=0.09)]
    out += [box(0.95, 0.5, 0.26, -0.94 + i * 0.955, 0.34, -0.33, 'a', 'boucle', r=0.12, e=[-9, 0, 0]) for i in range(3)] + [box(0.27, 0.45, 0.98, 1.36, 0.15, 0, 'a', 'boucle', r=0.12)]
    return out + [pillow(-1.12, 0.43, -0.06, 0.5, None, 'd', 'linen', -20, 14), pillow(-0.7, 0.43, 0.0, 0.42, 0.34, 'c', 'plaid', -22, 4), pillow(0.98, 0.43, -0.04, 0.48, None, 'c', 'linen', -20, -14), box(1.06, 0.035, 0.52, -0.94, 0.41, 0.9, 'c', 'plaid', r=0.015), box(1.06, 0.2, 0.03, -0.94, 0.235, 1.315, 'c', 'plaid', r=0.012)]
add('corner-sofa', 'Wool corner sofa', 'rest', move(corner(), 0, -0.03, -0.42), 'seat', 'snow', 'alpine soft quiet modern', back=True, seats=sit(0.0, 0.92, y=0.46, z=-0.28) + [{'p': [-0.94, 0.46, 0.0], 'pose': 'sit'}])

def leather_chair():
    """A leather seat hung in a frame of heavy oak, with a pale woolly throw."""
    out = [box(0.075, 0.6, 0.075, 0.37, 0, 0.32, 'b', W2, r=0.012, mir='x'), box(0.075, 0.6, 0.075, 0.37, 0, -0.32, 'b', W2, r=0.012, mir='x', e=[-8, 0, 0]), box(0.11, 0.045, 0.86, 0.37, 0.58, 0.02, 'b', WZ, r=0.018, mir='x'), box(0.7, 0.07, 0.05, 0, 0.27, 0.31, 'b', W1, r=0.012), box(0.7, 0.07, 0.05, 0, 0.27, -0.29, 'b', W1, r=0.012), box(0.06, 0.06, 0.6, 0.37, 0.29, 0, 'b', WZ, r=0.01, mir='x')]
    out += [soft(0.62, 0.16, 0.66, 0, 0.32, 0.05, 'a', 'leather', r=0.055, e=[-4, 0, 0]), box(0.62, 0.62, 0.15, 0, 0.42, -0.27, 'a', 'leather', r=0.055, e=[-17, 0, 0])] + [box(0.62, 0.005, 0.012, 0, 0.6 + i * 0.17, -0.225 - i * 0.053, 'c', None, r=0) for i in range(2)]
    return out + [box(0.44, 0.6, 0.05, 0.02, 0.47, -0.185, 'd', 'plush', r=0.022, e=[-17, 0, 0]), box(0.44, 0.05, 0.25, 0.02, 1.025, -0.35, 'd', 'plush', r=0.022), box(0.43, 0.045, 0.4, 0.02, 0.47, 0.09, 'd', 'plush', r=0.02, e=[-4, 0, 0])]
add('leather-chair', 'Leather and wool chair', 'rest', move(leather_chair(), 0, 0, 0.02), 'seat', 'leather', 'alpine lodge midcentury loft farmhouse', back=True, seats=sit(0, y=0.5, z=0.1))

def wool_chair():
    """A round chair covered in soft curly wool. It turns on a wooden foot."""
    out = [tube(0.125, arc(0.335, -115, 115, 11, 0), 'a', 'plush', p=(0, 0.6, 0), sc=[1, 1.6, 1], n=22)] + [ball(0.126, 0.2, 0.13, s * 0.304, 0.4, 0.142, 'a', 'plush', n=12) for s in (-1, 1)]
    return out + [cyl(0.4, 0.26, 0, 0.18, 0.03, 'a', 'plush', r=0.1, n=20), cyl(0.31, 0.12, 0, 0.38, 0.06, 'a', 'plush', r=0.055, n=20), cyl(0.27, 0.05, 0, 0, 0.02, 'b', W1, r=0.012, n=20), cyl(0.09, 0.16, 0, 0.04, 0.02, 'b', W2, n=12), pillow(0.02, 0.5, -0.09, 0.4, 0.3, 'c', 'linen', -20)]
add('wool-chair', 'Curly wool chair', 'rest', move(wool_chair(), 0, 0, 0.0), 'seat', 'snow', 'alpine soft quiet lodge', back=True, tuck=True, seats=sit(0, y=0.51, z=0.1))

def wing():
    """A high chair with ears for reading by the fire, in checks and wool."""
    out = [*legs(0.29, 0.29, 0.16, 0.026, 'b', splay=0.02), box(0.74, 0.17, 0.7, 0, 0.14, 0.02, 'a', 'plaid', r=0.05), soft(0.56, 0.16, 0.6, 0, 0.29, 0.06, 'd', 'linen', r=0.06), box(0.62, 0.8, 0.17, 0, 0.36, -0.27, 'a', 'plaid', r=0.07, e=[-9, 0, 0])]
    out += [box(0.14, 0.34, 0.62, s * 0.34, 0.27, 0.04, 'a', 'plaid', r=0.055) for s in (-1, 1)] + [box(0.11, 0.42, 0.27, s * 0.34, 0.66, -0.21, 'a', 'plaid', r=0.05, e=[-9, s * -9, 0]) for s in (-1, 1)]
    return out + [cyl(0.075, 0.6, s * 0.35, 0.3, 0.05, 'a', 'plaid', r=0.03, n=12, e=[90, 0, 0]) for s in (-1, 1)] + [pillow(0, 0.44, -0.08, 0.4, 0.28, 'c', 'boucle', -16)] + [cyl(0.012, 0.006, s * 0.345, 0.597 , 0.352, 'b', None, n=8, e=[90, 0, 0]) for s in (-1, 1)]
add('wing-chair', 'Plaid fireside chair', 'rest', move(wing(), 0, 0, 0.0), 'seat', 'sofa', 'lodge classic thrifted farmhouse', back=True, seats=sit(0, y=0.48, z=0.12))

def rocker():
    """The rocking chair of a porch: bent runners, slats and a striped cushion."""
    run = [[0.27, 0.1, -0.52], [0.27, 0.035, -0.3], [0.27, 0.014, 0.0], [0.27, 0.035, 0.26], [0.27, 0.09, 0.43]]
    out = [tube(0.02, run, 'b', WZ, mir='x', n=10, sc=[1, 1, 1]), rod((0.26, 0.04, 0.24), (0.25, 0.63, 0.25), 0.02, 'b', W2, mir='x', n=8), rod((0.26, 0.04, -0.24), (0.24, 1.12, -0.42), 0.02, 'b', W2, mir='x', n=8), box(0.09, 0.03, 0.62, 0.26, 0.62, -0.02, 'b', WZ, r=0.012, mir='x'), box(0.56, 0.04, 0.52, 0, 0.38, 0.0, 'b', W1, r=0.014)]
    out += [rod((-0.18 + i * 0.09, 0.41, -0.25), (-0.18 + i * 0.09, 1.0, -0.385), 0.011, 'b', W2, n=6) for i in range(5)] + [box(0.54, 0.13, 0.032, 0, 0.99, -0.405, 'b', W1, r=0.014, e=[-13, 0, 0])]
    return out + [soft(0.48, 0.07, 0.46, 0, 0.415, 0.01, 'a', 'stripe', r=0.028), pillow(0, 0.5, -0.21, 0.38, 0.32, 'c', 'plaid', -15, t=0.11)]
add('rocking-chair', 'Porch rocking chair', 'rest', move(rocker(), 0, 0, 0.035), 'seat', 'rock', 'lodge farmhouse cottage classic', back=True, seats=sit(0, y=0.5, z=0.08))

def porch_chair():
    """A wide low chair of boards for the deck, with a blanket."""
    out = [bx(0.6, 0.022, 0.088, 0, 0.335 - i * 0.022, 0.32 - i * 0.096, 'b', W1, e=[-13, 0, 0]) for i in range(6)] + [box(0.095, 0.82 - abs(i - 2.5) * 0.055, 0.022, (i - 2.5) * 0.1, 0.22, -0.3, 'b', W2, r=0.008, e=[-24, 0, 0]) for i in range(6)]
    out += [box(0.14, 0.026, 0.76, 0.36, 0.52, 0.0, 'b', WZ, r=0.012, mir='x'), bx(0.09, 0.52, 0.026, 0.34, 0, 0.32, 'b', W2, mir='x'), bx(0.026, 0.42, 0.09, 0.32, 0.1, -0.26, 'b', W2, mir='x', e=[-20, 0, 0]), bx(0.026, 0.11, 0.86, 0.315, 0.12, -0.05, 'b', WZ, mir='x', e=[-13, 0, 0]), bx(0.62, 0.1, 0.024, 0, 0.26, 0.37, 'b', W1)]
    return out + [soft(0.5, 0.07, 0.5, 0, 0.31, 0.07, 'a', 'stripe', r=0.028, e=[-13, 0, 0]), box(0.44, 0.6, 0.035, 0.02, 0.38, -0.265, 'c', 'plaid', r=0.014, e=[-24, 0, 0])]
add('porch-chair', 'Deck chair with a blanket', 'out', move(porch_chair(), 0, 0, 0.07), 'seat', 'rock', 'lodge alpine farmhouse coastal beachy', seats=sit(0, y=0.4, z=0.08))

def sheep():
    """A stool that is a sheep: round curls of wool, a dark face, four wooden legs."""
    out = [soft(0.44, 0.24, 0.32, 0, 0.23, 0, 'a', 'plush', r=0.11)] + [rod((sx * 0.15, 0, sz * 0.09), (sx * 0.135, 0.28, sz * 0.08), 0.022, 'b', W2, 0.026, n=8) for sx in (-1, 1) for sz in (-1, 1)]
    out += [ball(0.085, 0.075, 0.085, math.sin(i * 2.4) * 0.17, 0.35 + (i % 3) * 0.012, math.cos(i * 2.4) * 0.1, 'a', 'plush', n=9) for i in range(9)] + [ball(0.08, 0.075, 0.07, sx * 0.17, 0.27, 0.1, 'a', 'plush', n=9, mir='z') for sx in (-1, 1)]
    head = [ball(0.062, 0.085, 0.06, 0.3, 0.33, 0.02, 'c', 'velvet', n=12), ball(0.06, 0.045, 0.055, 0.295, 0.455, 0.01, 'a', 'plush', n=9), ball(0.05, 0.02, 0.024, 0.255, 0.42, 0.085, 'c', 'velvet', n=8, e=[0, 0, -12]), ball(0.05, 0.02, 0.024, 0.255, 0.42, -0.065, 'c', 'velvet', n=8, e=[0, 0, -12])]
    head += [ball(0.012, 0.014, 0.008, 0.335, 0.42, 0.055, '#fff8ea', None, n=7), ball(0.007, 0.009, 0.006, 0.339, 0.425, 0.061, '#2a2020', None, n=6), ball(0.045, 0.045, 0.045, -0.24, 0.32, 0, 'a', 'plush', n=8)]
    return out + head
add('sheep-stool', 'Sheep stool', 'rest', move(sheep(), -0.045), 'seat', 'sheep', 'lodge alpine cottage soft', seats=sit(0, y=0.42, z=0.03))

add('stump-stool', 'Log stool', 'rest', [*post(0.41, 0.19, 0, 0, 0, 'b', 16), ring(0.12, 0.004, 0, 0.415, 0, '#c99f6c', None, e=[90, 0, 0], n=16), ring(0.06, 0.004, 0, 0.415, 0, '#c99f6c', None, e=[90, 0, 0], n=12), cyl(0.185, 0.055, 0, 0.415, 0, 'a', 'plush', r=0.026, n=18), tube(0.007, [[0.19, 0.41, 0], [0.2, 0.33, 0.03], [0.195, 0.27, 0.0]], 'c', None, n=4), ball(0.02, 0.026, 0.02, 0.198, 0.23, 0, 'c', 'boucle', n=8)], 'seat', 'sheep', 'lodge alpine cottage farmhouse', tuck=True, seats=sit(0, y=0.475, z=0.02))

def boot(x, y, z, c, turn=0, h=0.24):
    """One warm boot with a woolly edge."""
    a = math.radians(turn); f = lambda u, v: (x + u * math.cos(a) + v * math.sin(a), z - u * math.sin(a) + v * math.cos(a)); fx, fz = f(0, 0.055)
    return [box(0.085, h, 0.095, x, y + 0.02, z, c, 'leather', r=0.03, e=[0, turn, 0]), box(0.088, 0.09, 0.2, fx, y + 0.018, fz, c, 'leather', r=0.036, e=[0, turn, 0]), box(0.094, 0.026, 0.212, fx, y, fz, '#4a3a30', None, r=0.01, e=[0, turn, 0]), box(0.1, 0.05, 0.11, x, y + h, z, '#f6eddc', 'plush', r=0.022, e=[0, turn, 0])]
def helmet(x, y, z, c, r=0.13):
    """A ski helmet with goggles."""
    return [part('dome', (r, r * 1.0, r * 1.12), (x, y + 0.035, z), c, 'gloss', n=16), box(r * 2.02, 0.05, r * 2.1, x, y, z - 0.005, c, 'gloss', r=0.022), box(r * 1.66, 0.075, 0.05, x, y + 0.045, z + r * 1.0, '#2f2b2c', None, r=0.022), box(r * 1.44, 0.054, 0.05, x, y + 0.055, z + r * 1.03, '#f0a35a', 'gloss', r=0.02)]
def boot_bench():
    """A bench for taking boots off: a wool cushion on top, three places below, a mat with boots."""
    out = [box(1.4, 0.05, 0.42, 0, 0.42, 0, 'b', W1, r=0.012), box(1.4, 0.045, 0.4, 0, 0.04, 0, 'b', W1, r=0.01), bx(1.34, 0.36, 0.02, 0, 0.07, -0.18, 'b', W1)] + [box(0.045, 0.44, 0.4, x, 0, 0, 'b', W2, r=0.01) for x in (-0.68, -0.235, 0.235, 0.68)]
    out += [soft(1.34, 0.07, 0.4, 0, 0.465, 0, 'a', 'stripe', r=0.028)]
    out += boot(-0.53, 0.085, 0.02, 'c', 6) + boot(-0.39, 0.085, 0.03, 'c', -5) + boot(-0.07, 0.085, 0.02, 'd', 4) + boot(0.07, 0.085, 0.03, 'd', -6)
    return out + [box(0.38, 0.2, 0.3, 0.455, 0.09, 0.0, '#c9a679', 'cane', r=0.03), box(0.34, 0.06, 0.26, 0.455, 0.265, 0.0, 'c', 'boucle', r=0.028), pillow(-0.5, 0.52, -0.08, 0.36, None, 'c', 'plaid', -18, 12, t=0.12)]
add('boot-bench', 'Boot bench', 'rest', boot_bench(), 'seat', 'mud', 'lodge alpine farmhouse cottage', back=True, seats=sit(-0.05, 0.42, y=0.53, z=0.06))

add('timber-bench', 'Long timber bench', 'rest', [box(1.9, 0.07, 0.36, 0, 0.38, 0, 'b', W1, r=0.018), box(0.09, 0.38, 0.3, 0.72, 0, 0, 'b', W2, r=0.015, mir='x'), box(1.36, 0.06, 0.06, 0, 0.16, 0, 'b', W1, r=0.012), box(1.8, 0.035, 0.34, 0, 0.448, 0, 'a', 'plush', r=0.016)], 'seat', 'sheep', 'lodge alpine farmhouse quiet', tuck=True, seats=sit(-0.6, 0, 0.6, y=0.49, z=0.02))

# ---------- beds ----------
def log_bed():
    """A bed of round logs under a red and cream blanket."""
    out = [*post(1.42, 0.085, -0.98, 0, -1.03), *post(1.42, 0.085, 0.98, 0, -1.03), *post(0.78, 0.085, -0.98, 0, 1.05), *post(0.78, 0.085, 0.98, 0, 1.05)]
    for y, r in ((1.24, 0.065), (1.06, 0.045), (0.92, 0.045), (0.78, 0.045), (0.34, 0.06)): out += log(1.9, r, 0, y, -1.03, ends=False)
    for y, r in ((0.6, 0.06), (0.44, 0.04), (0.28, 0.06)): out += log(1.9, r, 0, y, 1.05, ends=False)
    out += [q for s in (-1, 1) for q in log(2.02, 0.06, s * 0.96, 0.29, 0.01, way='z', ends=False)]
    return out + bed(1.78, 0.33, 1.98, 0.0, throw='c', tf='plaid') + [box(1.86, 0.04, 0.62, 0, 0.576, 0.34, 'a', 'stripe', r=0.018)]
add('log-bed', 'Round log bed', 'rest', move(log_bed(), 0, 0, 0), 'seat', 'bed', 'lodge farmhouse cottage', back=True, seats=lie(0.58))

def chic_bed():
    """A deep wool headboard between two beams, and a low timber frame."""
    out = [box(2.5, 0.16, 2.16, 0, 0.08, 0.02, 'b', W1, r=0.02), box(2.3, 0.09, 1.96, 0, 0, 0.02, '#4a3a30', None, r=0), box(0.15, 1.3, 0.16, 1.2, 0, -1.03, 'b', W2, r=0.018, mir='x'), box(2.56, 0.13, 0.18, 0, 1.24, -1.03, 'b', W1, r=0.018)]
    out += [box(0.56, 0.92, 0.12, (i - 1.5) * 0.565, 0.3, -1.0, 'a', 'boucle', r=0.05) for i in range(4)]
    return out + bed(1.84, 0.24, 2.0, 0.06, throw='c', tf='plush') + [box(0.42, 0.04, 0.5, s * 1.08, 0.24, -0.72, 'b', W1, r=0.01) for s in ()]
add('timber-bed', 'Timber and wool bed', 'rest', chic_bed(), 'seat', 'bed', 'alpine quiet soft modern', back=True, seats=lie(0.49))

def bunks():
    """Bunks built like a little cabin: two beds each with a lamp, a round window, a curtain, and a ladder."""
    W, H, L = 2.16, 2.3, 1.12; out = [box(0.1, H, 0.1, W / 2 - 0.05, 0, L / 2 - 0.05, 'b', W2, r=0.012, mir='x'), box(0.08, H, L, W / 2 - 0.04, 0, -0.02, 'b', W2, r=0.01, mir='x'), box(W, H, 0.05, 0, 0, -L / 2 + 0.025, 'b', W1, r=0), box(W + 0.14, 0.12, L + 0.1, 0, H, 0.0, 'b', W1, r=0.018)]
    for y in (0.2, 1.24):
        out += [box(W - 0.12, 0.2, 0.05, 0, y, L / 2 - 0.05, 'b', W1, r=0.012), bx(W - 0.12, 0.05, L - 0.1, 0, y, 0, 'b', W1), box(W - 0.2, 0.16, L - 0.18, 0, y + 0.05, 0, 'd', 'linen', r=0.04), box(1.28, 0.09, L - 0.14, 0.36, y + 0.16, 0.012, 'a', 'plaid' if y < 1 else 'stripe', r=0.035), box(0.2, 0.06, L - 0.13, -0.3, y + 0.2, 0.014, 'd', 'linen', r=0.025), box(0.36, 0.14, 0.62, -0.78, y + 0.19, 0.0, 'd', 'linen', r=0.06, e=[0, 0, 14]), ball(0.13, 0.1, 0.13, -0.56, y + 0.21, 0.24, 'c', 'boucle', n=12)]
        out += [ring(0.14, 0.02, 0.35, y + 0.64, -L / 2 + 0.06, 'b', W1, n=18), *glow([disc(0.13, 0.35, y + 0.64, -L / 2 + 0.05, '#ffe6ae', wall=True, n=16)]), box(0.36, 0.03, 0.13, -0.72, y + 0.62, -L / 2 + 0.11, 'b', W1, r=0.006)] + books(-0.88, y + 0.65, -L / 2 + 0.11, 0.2, ['c', '#e9dcc4', 'a', '#7d9a86'], 2, 0.17, 0.1) + glow([ball(0.05, 0.055, 0.05, -0.62, y + 0.65, -L / 2 + 0.12, '#ffdf9c', None, n=10)])
    out += [box(0.05, 1.62, 0.05, x, 0, L / 2 + 0.02, 'b', W2, r=0.012) for x in (0.6, 0.94)] + [box(0.34, 0.04, 0.06, 0.77, 0.22 + i * 0.27, L / 2 + 0.02, 'b', W1, r=0.012) for i in range(5)]
    for y in (0.44, 1.46): out += [box(0.035, 0.75, 0.05, W / 2 - 0.125 - i * 0.034, y, L / 2 - 0.09 - (i % 2) * 0.03, 'c', 'linen', r=0.015) for i in range(4)]
    return out + around(1, lambda s, c, a, i: flake(0.13, 0, H + 0.06, L / 2 + 0.053, '#f6efe0'))
add('bunk-bed', 'Cabin bunk beds', 'rest', bunks(), 'seat', 'bunk', 'lodge alpine cottage farmhouse', back=True, light={'y': 1.1, 'r': 2.2, 'col': '#ffd9a0'}, seats=[{'p': [0.1, 0.42, 0.06], 'pose': 'lie', 'ry': 90}])

# ---------- tables and storage ----------
add('stone-table', 'River stone coffee table', 'table', [box(1.0, 0.27, 0.56, 0, 0, 0, 'a', RS, r=0.02), box(1.36, 0.085, 0.8, 0, 0.27, 0, 'b', W1, r=0.02), box(1.1, 0.02, 0.62, 0, 0.255, 0, '#3a322d', None, r=0), *pile(-0.36, 0.355, -0.1, ['c', '#efe3cd', '#5f7468'], 0.34, 0.25), lathe([[0, 0], [0.11, 0], [0.16, 0.05], [0.15, 0.055], [0.1, 0.012], [0, 0.01]], 0.4, 0.355, 0.12, 'd', 'gloss', 20)] + [part('cone', (0.028, 0.075), (0.36 + (i % 3) * 0.045, 0.367, 0.1 + (i % 2) * 0.05), '#8a5f3f', W2, n=8, e=[70, i * 65, 0]) for i in range(4)], 'wobble', 'stone', 'alpine lodge farmhouse quiet', surfaces=[top(0.55, 0.6, 0.355, 0.05, 0)])
def pebbles():
    """Two flat boulders, one a little higher."""
    out = []
    for x, z, a, b, h in ((-0.24, 0.0, 0.4, 0.33, 0.33), (0.36, 0.05, 0.27, 0.25, 0.42)): out += [part('lathe', (26,), (x, 0, z), 'a', 'travertine', pts=[[0, 0], [a * 0.8, 0], [a * 0.97, h * 0.3], [a, h * 0.62], [a * 0.95, h * 0.9], [a * 0.86, h], [0, h]], sc=[1, 1, b / a])]
    return out + [cyl(0.05, 0.09, 0.36, 0.42, 0.05, 'c', 'gloss', n=12), *glow([cyl(0.042, 0.004, 0.36, 0.508, 0.05, '#ffe1a0', None, n=12)]), *pile(-0.28, 0.33, 0.0, ['b', '#efe3cd'], 0.3, 0.22)]
add('boulder-table', 'Smooth boulder tables', 'table', move(pebbles(), 0, 0, 0.0), 'wobble', 'boulder', 'alpine quiet soft bleached modern', surfaces=[top(0.4, 0.3, 0.33, -0.24, 0.0)])
def slab():
    """A table for eight: one long board that keeps the curve of the tree, on crossed beams."""
    out = [box(2.3, 0.075, 0.86, 0, 0.69, 0, 'b', W1, r=0.02)] + [box(0.42, 0.072, 0.1 + 0.03 * (i % 3), -0.92 + i * 0.37, 0.691, s * (0.425 + 0.012 * ((i * 3 + (s > 0)) % 3)), 'b', W1, r=0.035) for i in range(6) for s in (-1, 1)]
    for s in (-1, 1): out += [box(0.12, 0.88, 0.12, s * 0.78, -0.09, 0, 'b', W2, r=0.012, e=[a, 0, 0]) for a in (38, -38)] + [box(0.14, 0.07, 0.72, s * 0.78, 0.62, 0, 'b', WZ, r=0.012)]
    out = [p for p in out if True] + [box(1.6, 0.08, 0.08, 0, 0.31, 0, 'b', W1, r=0.012), box(0.03, 0.02, 0.5, -0.35, 0.765, 0, 'c', None, r=0)]
    return out[:-1]
def cut(parts):
    """Crossed legs stand flat on the floor."""
    return [{**p, 'p': [p['p'][0], R3(p['p'][1] + 0.02), p['p'][2]]} if p.get('e') else p for p in parts]
add('slab-table', 'Long tree table', 'table', cut(slab()), 'wobble', 'stone', 'alpine lodge farmhouse loft', under=True, surfaces=[top(2.1, 0.74, 0.765)])
add('beam-console', 'Beam console', 'table', [box(1.5, 0.13, 0.36, 0, 0.67, 0, 'b', W1, r=0.018), box(0.15, 0.67, 0.32, 0.62, 0, 0, 'b', W2, r=0.018, mir='x'), box(1.1, 0.06, 0.28, 0, 0.16, 0, 'b', W1, r=0.012), box(0.16, 0.025, 0.37, 0.62, 0.56, 0, 'd', MT, r=0.003, mir='x'), box(0.42, 0.24, 0.24, -0.26, 0.22, 0, '#c9a679', 'cane', r=0.03), box(0.38, 0.07, 0.2, -0.26, 0.43, 0, 'c', 'plaid', r=0.03), *[q for i in range(3) for q in log(0.24, 0.055, 0.2 + (i % 2) * 0.055 + (0.055 if i == 1 else 0), 0.275 + (i // 2) * 0.095, 0, '#a9764a', 'z', 9)]], 'wobble', 'console', 'alpine lodge farmhouse loft', back=True, surfaces=[top(1.4, 0.3, 0.8)])
add('log-nightstand', 'Tree trunk side table', 'table', [*post(0.5, 0.225, 0, 0, 0, 'b', 18), *[ring(r, 0.004, 0, 0.504, 0, '#c99f6c', None, e=[90, 0, 0], n=18) for r in (0.15, 0.09, 0.04)]], 'wobble', 'stone', 'lodge alpine cottage farmhouse', surfaces=[top(0.3, 0.3, 0.505)])

def mug(x, y, z, c, r=0.035, h=0.075, top='#fff8ee', g=None): return [cyl(r, h, x, y, z, c, 'gloss', n=11, r=0.006), ring(0.022, 0.006, x + r + 0.006, y + h * 0.5, z, c, 'gloss', n=6), ball(r * 0.86, 0.02, r * 0.86, x, y + h - 0.018, z, top, None, n=9)]
def cocoa_bar():
    """A little bar for hot cocoa: a copper pot, mugs on hooks, jars of marshmallows and candy sticks."""
    out = [box(1.3, 0.8, 0.44, 0, 0.04, 0, 'b', W2, r=0.012), bx(1.22, 0.05, 0.38, 0, 0, 0, '#3a322d'), box(1.38, 0.05, 0.5, 0, 0.84, 0, 'd', 'travertine', r=0.014)] + [box(0.4, 0.66, 0.02, (i - 1) * 0.42, 0.11, 0.224, 'a', None, r=0.008) for i in range(3)] + [box(0.32, 0.56, 0.012, (i - 1) * 0.42, 0.16, 0.234, 'a', None, r=0.006) for i in range(3)] + [ball(0.014, 0.014, 0.014, (i - 1) * 0.42 + 0.14, 0.46, 0.246, IRON, MT, n=8) for i in range(3)]
    out += [box(0.05, 0.96, 0.05, 0.63, 0.89, -0.2, 'b', W2, r=0.01, mir='x'), box(1.36, 0.05, 0.2, 0, 1.52, -0.14, 'b', W1, r=0.01), box(1.36, 0.06, 0.05, 0, 1.8, -0.2, 'b', W1, r=0.01), bx(1.22, 0.92, 0.015, 0, 0.89, -0.215, 'b', W1), bx(1.22, 0.035, 0.02, 0, 1.38, -0.195, IRON)]
    for i in range(5): out += [tube(0.004, [[-0.48 + i * 0.24, 1.38, -0.18], [-0.48 + i * 0.24, 1.35, -0.155], [-0.48 + i * 0.24, 1.36, -0.13]], IRON, None, n=4), cyl(0.036, 0.075, -0.48 + i * 0.24, 1.26, -0.13, ['c', '#f4ead8', '#7d9a86', '#e0b25e', '#7f95a8'][i], 'gloss', n=11), ring(0.022, 0.006, -0.48 + i * 0.24, 1.34, -0.13, ['c', '#f4ead8', '#7d9a86', '#e0b25e', '#7f95a8'][i], 'gloss', n=5)]
    pot = [lathe([[0, 0], [0.13, 0], [0.15, 0.03], [0.15, 0.17], [0.135, 0.19], [0.13, 0.19], [0.13, 0.03]], -0.38, 0.9, 0.02, '#c98356', MT, 20), cyl(0.135, 0.02, -0.38, 1.05, 0.02, '#6b3f2a', None, n=18), rod((-0.28, 1.0, 0.1), (-0.2, 1.28, 0.16), 0.008, '#d9b382', W2, n=6)] + [ball(0.026, 0.018, 0.024, -0.38 + math.sin(i * 2.4) * 0.07, 1.058, 0.02 + math.cos(i * 2.4) * 0.07, '#fffaf0', None, n=7) for i in range(5)]
    jar = lambda x, h: [cyl(0.062, h, x, 0.89, -0.02, '#e9f0ee', 'smoke', n=10, r=0.012, g='glass'), cyl(0.05, 0.03, x, 0.89 + h, -0.02, 'b', W1, n=14)]
    out += pot + [ball(0.022, 0.022, 0.022, 0.0 + math.sin(i * 2.1) * 0.03, 0.9 + (i // 4) * 0.035, -0.02 + math.cos(i * 2.1) * 0.03, ['#fffaf2', '#ffe1e4'][i % 2], None, n=6) for i in range(14)] + [rod((0.19 + i * 0.016 - 0.03, 0.9, -0.03), (0.19 + i * 0.022 - 0.04, 1.08, -0.02), 0.007, ['#d9574f', '#fff6ee', '#7d9a86'][i % 3], None, n=5) for i in range(5)]
    out += [lathe([[0.055, 0], [0.062, 0.01], [0.062, 0.14], [0.05, 0.155], [0.046, 0.16]], x, 0.89, -0.02, '#dfe9e8', 'gloss', 14) for x in ()] + [cyl(0.06, 0.012, x, 0.889, -0.02, '#f3f4ef', 'gloss', n=14) for x in (0.0, 0.19)] + [ring(0.058, 0.005, x, y, -0.02, '#e4eeee', 'gloss', e=[90, 0, 0], n=9) for x in (0.0, 0.19) for y in (0.96, 1.02)]
    out += mug(0.38, 0.89, 0.1, 'c') + mug(0.5, 0.89, 0.04, '#f4ead8') + [box(0.3, 0.03, 0.18, 0.44, 1.57, -0.14, '#c9a679', W1, r=0.006), *books(-0.5, 1.57, -0.14, 0.2, ['c', '#e9dcc4', '#7d9a86'], 1, 0.2, 0.13)]
    return out + [q for i in range(3) for q in fir(0.1 + i * 0.13, 1.57, -0.13, 0.16 + 0.04 * (i % 2), '#5f7f63', g=None)]
add('cocoa-bar', 'Hot cocoa bar', 'table', move(cocoa_bar(), 0, 0, 0.0), 'steam', 'cocoa', 'lodge alpine farmhouse cottage', back=True, price=25)

def ski_rack():
    """Skis and poles in a row, helmets on the shelf, mittens on hooks. A tray catches the snow."""
    out = [box(1.5, 0.06, 0.38, 0, 0, 0, 'b', W1, r=0.012), bx(1.42, 0.012, 0.3, 0, 0.06, 0.02, '#565250'), box(0.07, 1.98, 0.09, 0.71, 0.0, -0.13, 'b', W2, r=0.012, mir='x'), box(1.5, 0.05, 0.34, 0, 1.92, -0.01, 'b', W1, r=0.012), box(1.4, 0.09, 0.05, 0, 1.3, -0.13, 'b', W1, r=0.01), box(1.4, 0.09, 0.05, 0, 0.55, -0.13, 'b', W1, r=0.01)]
    for i, (c, L) in enumerate((('a', 1.7), ('c', 1.58), ('d', 1.74), ('#f1e7d3', 1.5))):
        x = -0.54 + i * 0.29; out += ski(L, x - 0.045, 0.075, -0.05, c) + ski(L, x + 0.045, 0.075, -0.05, c) + [bx(0.03, 0.09, 0.1, x + 0.115, 1.3, -0.07, 'b', W1)]
        out += [rod((x + 0.12, 0.09, 0.02), (x + 0.12, 1.16, -0.05), 0.007, '#8f8f90', MT, n=5), cyl(0.012, 0.13, x + 0.12, 1.14, -0.052, IRON, None, n=7, e=[-4, 0, 0]), ring(0.032, 0.005, x + 0.12, 0.16, 0.016, IRON, None, e=[90, 0, 0], n=6)]
    for i, c in enumerate(('a', '#f4ead8', 'd')): out += helmet(-0.45 + i * 0.45, 1.97, 0.0, c)
    for x in (0.585, 0.655): out += [box(0.055, 0.1, 0.03, x, 1.06, -0.085, 'c', 'boucle', r=0.013), box(0.062, 0.035, 0.036, x, 1.16, -0.085, '#fff6e6', 'plush', r=0.012)]
    return out
add('ski-rack', 'Ski rack with helmets', 'storage', move(ski_rack(), 0, 0, 0), 'spin' if False else 'wobble', 'ski', 'alpine lodge modern', back=True)

def coats():
    """A board with iron hooks: a red jacket, a scarf, a hat with a bobble, and mittens on a string."""
    out = [box(1.4, 0.16, 0.035, 0, 0.42, 0.018, 'b', W1, r=0.01), box(1.5, 0.035, 0.2, 0, 0.58, 0.1, 'b', W1, r=0.01)] + [tube(0.008, [[x, 0.51, 0.03], [x, 0.47, 0.075], [x, 0.5, 0.1]], IRON, None, n=6) for x in (-0.52, -0.17, 0.18, 0.52)]
    out += [box(0.4, 0.62, 0.1, -0.5, -0.17, 0.085, 'a', 'linen', r=0.045), box(0.1, 0.52, 0.09, -0.735, -0.12, 0.08, 'a', 'linen', r=0.04, e=[0, 0, -7]), box(0.1, 0.52, 0.09, -0.265, -0.12, 0.08, 'a', 'linen', r=0.04, e=[0, 0, 7]), box(0.26, 0.09, 0.12, -0.5, 0.42, 0.085, '#f4ead8', 'plush', r=0.04), bx(0.01, 0.56, 0.006, -0.5, -0.14, 0.137, '#f4ead8')] + [bx(0.4, 0.008, 0.006, -0.5, y, 0.135, IRON) for y in (0.02, 0.2)]
    out += [box(0.12, 0.7, 0.035, -0.18, -0.2, 0.075, 'c', 'plaid', r=0.012), box(0.12, 0.54, 0.035, -0.09, -0.05, 0.095, 'c', 'plaid', r=0.012, e=[0, 0, 3]), *[bx(0.01, 0.05, 0.01, -0.23 + i * 0.024, -0.245, 0.075, 'c') for i in range(5)]]
    out += [part('dome', (0.12, 0.17, 0.1), (0.19, 0.27, 0.09), 'd', 'boucle', n=14), box(0.25, 0.07, 0.21, 0.19, 0.22, 0.09, '#f4ead8', 'boucle', r=0.03), ball(0.05, 0.05, 0.05, 0.19, 0.42, 0.09, '#f4ead8', 'plush', n=9)]
    for x in (0.46, 0.58): out += [box(0.08, 0.13, 0.045, x, 0.1, 0.075, 'c', 'boucle', r=0.02), box(0.035, 0.07, 0.04, x + (0.05 if x > 0.5 else -0.05), 0.15, 0.075, 'c', 'boucle', r=0.016, e=[0, 0, -24 if x > 0.5 else 24]), box(0.085, 0.045, 0.05, x, 0.225, 0.075, '#f4ead8', 'plush', r=0.018), tube(0.004, [[x, 0.26, 0.075], [0.52, 0.5, 0.09]], '#f4ead8', None, n=2)]
    return out + helmet(0.4, 0.615, 0.11, 'd', 0.105)[:2] + [box(0.3, 0.12, 0.17, -0.42, 0.615, 0.1, '#c9a679', 'cane', r=0.03), box(0.26, 0.05, 0.14, -0.42, 0.715, 0.1, 'c', 'boucle', r=0.022)]
add('coat-rail', 'Winter coat hooks', 'fun', move(coats(), 0, -0.265, 0.016), 'wobble', 'ski', 'lodge alpine farmhouse cottage', place='wall')

def firewood():
    """Split logs in a tall frame of black iron."""
    out = [box(0.03, 1.5, 0.34, 0.4, 0, 0, 'd', MT, r=0.004, mir='x'), box(0.83, 0.03, 0.34, 0, 1.47, 0, 'd', MT, r=0.004), box(0.83, 0.03, 0.34, 0, 0.06, 0, 'd', MT, r=0.004)]
    for j in range(7):
        n = 5 - j % 2
        for i in range(n):
            u = (i - (n - 1) / 2) * 0.151; v = 0.165 + j * 0.134; r = 0.068 + 0.007 * ((i * 3 + j) % 2); c = ['b', '#a9764a', '#c0895a'][(i * 2 + j) % 3]; out += [part('lathe', (7,), (u, v, -0.16), c, W2, pts=[[r, 0], [r, 0.32], [r * 0.82, 0.321]], e=[90, 0, 0]), part('lathe', (7,), (u, v, 0.162), ['#ecd3ab', '#e3c193', '#f2dfbd'][(i + j) % 3], None, pts=[[r * 0.84, 0], [0, 0]], e=[90, 0, 0])]
    return out + fir(0.18, 1.5, 0, 0.3, '#5f7f63') + fir(-0.05, 1.5, 0.02, 0.22, '#6f8f6e') + mug(-0.26, 1.5, 0.03, 'c')
add('firewood', 'Firewood in a frame', 'storage', firewood(), 'wobble', 'console', 'alpine lodge farmhouse loft', back=True)

# ---------- light ----------
def flames(w, y, z, n=5, h=0.3): return fire(w, y, z, n, h)
def hearth():
    """A chimney of river stones as high as the great room, with a beam over the fire and a warm stone to sit on."""
    H = 4.55; W = 1.72; out = [box(W + 0.5, 0.3, 0.72, 0, 0, 0.1, 'a', RS, r=0.03), box(W + 0.6, 0.07, 0.8, 0, 0.3, 0.1, 'd', 'travertine', r=0.02)]
    out += [box(0.36, 1.1, 0.46, s * (W / 2 - 0.18), 0.37, -0.03, 'a', RS, r=0.03) for s in (-1, 1)] + [box(W, 0.42, 0.46, 0, 1.45, -0.03, 'a', RS, r=0.03), box(W * 0.86, H - 2.0, 0.4, 0, 1.98, -0.06, 'a', RS, r=0.03), box(W * 0.93, 0.06, 0.44, 0, 1.95, -0.04, 'a', None, r=0.015)]
    out += [bx(1.02, 1.1, 0.03, 0, 0.37, -0.22, '#2c2523'), bx(0.03, 1.1, 0.4, 0.5, 0.37, -0.03, '#2c2523', mir='x'), bx(1.0, 0.03, 0.4, 0, 1.43, -0.03, '#241e1c'), box(W + 0.42, 0.19, 0.38, 0, 1.76, 0.07, 'b', W1, r=0.025), box(0.14, 0.2, 0.24, W / 2 - 0.02, 1.57, 0.1, 'b', W2, r=0.02, mir='x')]
    out += [rod((-0.3, 0.44, 0.06), (0.3, 0.44, 0.06), 0.014, 'c', MT, n=6), *[rod((x, 0.37, 0.1), (x, 0.62, 0.1), 0.014, 'c', MT, n=6) for x in (-0.3, 0.3)], *[ball(0.026, 0.026, 0.026, x, 0.61, 0.1, 'c', MT, n=8) for x in (-0.3, 0.3)]] + move(flames(0.78, 0.4, -0.05, 6, 0.42), 0, 0, 0)
    out += [cyl(0.05, 0.13 + 0.05 * (i % 2), -0.82 + i * 0.13, 1.95, 0.1, '#f7efe0', None, n=12) for i in range(3)] + glow([ball(0.012, 0.022, 0.012, -0.82 + i * 0.13, 2.085 + 0.05 * (i % 2), 0.1, '#ffc65e', None, n=7) for i in range(3)])
    out += [q for i in range(3) for q in fir(0.52 + i * 0.16, 1.95, 0.08, 0.3 - 0.06 * (i % 2), '#5f7f63')] + peaks(1.02, 0.62, 2.42, 0.17, '#7d95a5', 1) + [bx(1.2, 0.86, 0.02, 0, 2.38, 0.145, '#f3ead9')] + [box(1.24, 0.05, 0.05, 0, y, 0.165, 'b', W1, r=0.006) for y in (2.34, 3.24)] + [box(0.05, 0.95, 0.05, 0.6, 2.34, 0.165, 'b', W2, r=0.006, mir='x'), disc(0.07, 0.3, 3.02, 0.158, '#efb45e', wall=True, n=16)]
    out += [bx(1.1, 0.12, 0.003, 0, 2.42, 0.176, '#5f7f6b')] + [q for i in range(7) for q in fir(-0.48 + i * 0.16, 2.5, 0.176, 0.12 + 0.05 * (i * 5 % 3) / 2, '#4f6f5b', 2, 0.24, None)]
    out += [q for i in range(5) for q in log(0.4, 0.06, 0.78 + (i % 3) * 0.115 + (0.058 if i > 2 else 0) - 0.02, 0.43 + (i // 3) * 0.1, 0.24, '#a9764a', 'z', 8)]
    return out
add('great-fireplace', 'Great river stone fireplace', 'light', move(hearth(), 0, 0, -0.1), 'lamp', 'hearth', 'alpine lodge farmhouse', back=True, light={'y': 0.8, 'r': 5.0, 'col': '#ffb068'})

def low_hearth():
    """A fire for a bedroom: river stones, a beam, and room for a picture above."""
    W = 1.36; out = [box(W + 0.2, 0.09, 0.58, 0, 0, 0.02, 'd', 'travertine', r=0.02), box(0.29, 0.92, 0.36, W / 2 - 0.145, 0.09, -0.07, 'a', RS, r=0.025, mir='x'), box(W, 0.26, 0.36, 0, 0.98, -0.07, 'a', RS, r=0.025), box(W + 0.24, 0.13, 0.36, 0, 1.24, -0.02, 'b', W1, r=0.02)]
    out += [bx(0.8, 0.92, 0.03, 0, 0.09, -0.22, '#2c2523'), bx(0.03, 0.92, 0.3, 0.385, 0.09, -0.07, '#2c2523', mir='x'), bx(0.78, 0.03, 0.3, 0, 0.965, -0.07, '#241e1c')] + move(flames(0.6, 0.11, -0.08, 5, 0.32))
    return out + [cyl(0.04, 0.12, 0.5, 1.37, 0, '#f7efe0', None, n=12), cyl(0.04, 0.17, 0.4, 1.37, 0, '#f7efe0', None, n=12), *glow([ball(0.011, 0.02, 0.011, 0.5, 1.49, 0, '#ffc65e', None, n=7), ball(0.011, 0.02, 0.011, 0.4, 1.54, 0, '#ffc65e', None, n=7)]), *fir(-0.45, 1.37, 0, 0.26, '#5f7f63'), *fir(-0.3, 1.37, 0.01, 0.2, '#6f8f6e')]
add('stone-fireplace', 'River stone bedroom fire', 'light', move(low_hearth(), 0, 0, -0.03), 'lamp', 'hearth', 'alpine lodge farmhouse cottage', back=True, light={'y': 0.5, 'r': 3.8, 'col': '#ffb068'})

def stove():
    """A round iron stove with a window for the fire and a pipe."""
    out = [cyl(0.31, 0.62, 0, 0.2, 0, 'd', None, r=0.03, n=22), cyl(0.34, 0.045, 0, 0.82, 0, 'd', None, r=0.012, n=22), cyl(0.33, 0.04, 0, 0.18, 0, 'd', None, r=0.012, n=22), *[rod((sx * 0.22, 0, sz * 0.22), (sx * 0.2, 0.19, sz * 0.2), 0.022, 'd', None, 0.028, n=8) for sx in (-1, 1) for sz in (-1, 1)], cyl(0.075, 1.3, 0, 0.86, -0.06, 'd', None, n=14), ring(0.078, 0.012, 0, 1.3, -0.06, 'c', MT, e=[90, 0, 0], n=14)]
    out += [box(0.38, 0.4, 0.06, 0, 0.32, 0.285, 'd', None, r=0.02), bx(0.3, 0.31, 0.02, 0, 0.365, 0.308, '#2c1d18'), *move(glow([flat('leaf', 0.13 - 0.03 * abs(i - 1), 0.25 - 0.06 * abs(i - 1), 0.012, (i - 1) * 0.085, 0.5 - 0.03 * abs(i - 1), 0.322, '#ff9d3e', n=4) for i in range(3)] + [flat('leaf', 0.06, 0.13, 0.012, 0.0, 0.45, 0.33, '#ffe08a', n=4)])), rod((0.15, 0.44, 0.33), (0.15, 0.58, 0.33), 0.012, 'c', MT, n=7)]
    kettle = [lathe([[0, 0], [0.1, 0], [0.115, 0.03], [0.1, 0.1], [0.05, 0.13], [0, 0.135]], 0.14, 0.865, 0.1, 'a', 'gloss', 16), tube(0.011, [[0.23, 0.92, 0.1], [0.28, 0.96, 0.1], [0.29, 1.0, 0.1]], 'a', 'gloss', n=6), tube(0.007, [[0.06, 0.98, 0.1], [0.09, 1.07, 0.1], [0.19, 1.07, 0.1], [0.22, 0.98, 0.1]], IRON, None, n=9), ball(0.014, 0.014, 0.014, 0.14, 1.0, 0.1, IRON, None, n=7)]
    return out + kettle
add('cabin-burner', 'Round iron stove', 'light', stove(), 'lamp', 'stove', 'lodge alpine cottage farmhouse', back=True, light={'y': 0.5, 'r': 3.6, 'col': '#ffb068'})

def chandelier():
    """Two rings of black iron with candles, hung on chains from a beam. No antlers, no wheels."""
    out = [cyl(0.07, 0.03, 0, -0.03, 0, 'd', MT, n=14), rod((0, -0.03, 0), (0, -0.52, 0), 0.01, 'd', None, n=6), ball(0.04, 0.04, 0.04, 0, -0.58, 0, 'd', None, n=10)]
    for R, y, n in ((0.62, -1.2, 10), (0.36, -0.86, 6)):
        out += [ring(R, 0.016, 0, y, 0, 'd', None, e=[90, 0, 0], n=32, sc=[1, 1, 1.7])] + around(3 if R < 0.5 else 4, lambda s, c, a, i: rod((s * R, y, c * R), (s * 0.03, -0.54, c * 0.03), 0.006, 'd', None, n=4), 0.4)
        out += around(n, lambda s, c, a, i: [part('cone', (0.036, 0.016), (s * R, y + 0.016, c * R), 'd', None, n=7), part('lathe', (6,), (s * R, y + 0.02, c * R), 'a', None, pts=[[0.017, 0], [0.017, 0.11], [0, 0.112]]), *glow([ball(0.02, 0.034, 0.02, s * R, y + 0.125, c * R, '#ffdf9a', None, n=6)])])
    return out
add('iron-chandelier', 'Iron candle rings', 'light', chandelier(), 'lamp', 'iron', 'alpine lodge farmhouse classic', place='hang', light={'y': -1.1, 'r': 4.6, 'col': '#ffd9a0'})
def pendant():
    """Three lanterns of glass and iron on one timber bar, for over a long table."""
    out = [box(1.5, 0.09, 0.09, 0, -0.62, 0, 'b', W1, r=0.012), *[rod((x, 0, 0), (x, -0.54, 0), 0.006, 'd', None, n=5) for x in (-0.55, 0.55)], box(1.3, 0.025, 0.07, 0, -0.025, 0, 'd', MT, r=0.004)]
    for i in range(3):
        x = (i - 1) * 0.56; out += [rod((x, -0.6, 0), (x, -0.72, 0), 0.006, 'd', None, n=5), cyl(0.11, 0.05, x, -0.77, 0, 'd', None, 0.03, n=4, e=[0, 45, 0]), box(0.17, 0.014, 0.17, x, -1.02, 0, 'd', None, r=0), *[bx(0.01, 0.25, 0.01, x + sx * 0.075, -1.01, sz * 0.075, 'd') for sx in (-1, 1) for sz in (-1, 1)], *glow([cyl(0.03, 0.15, x, -1.0, 0, '#ffe2a6', None, n=10, r=0.01)])]
    return out
add('lantern-pendant', 'Three lanterns on a beam', 'light', pendant(), 'lamp', 'iron', 'alpine lodge farmhouse loft', place='hang', light={'y': -0.9, 'r': 3.8, 'col': '#ffd9a0'})
def lodge_lamp():
    """A tall lamp: a young tree without bark, a stone foot, a wide linen shade."""
    return [lathe([[0, 0], [0.17, 0], [0.18, 0.03], [0.15, 0.07], [0, 0.075]], 0, 0, 0, 'a', RS, 18), rod((0.0, 0.06, 0), (0.02, 0.8, 0), 0.026, 'b', W2, 0.022, n=9), rod((0.02, 0.79, 0), (0, 1.42, 0), 0.022, 'b', W2, 0.016, n=9), rod((0.02, 0.8, 0), (0.1, 0.96, 0.02), 0.012, 'b', W2, 0.009, n=6), *shade(0.27, 0.2, 0.3, 0, 1.36, 0, '#ffeecb', 'c', 22, 0), ring(0.27, 0.007, 0, 1.363, 0, 'c', 'leather', e=[90, 0, 0], n=22), ring(0.2, 0.007, 0, 1.657, 0, 'c', 'leather', e=[90, 0, 0], n=22), rod((0.12, 1.36, 0.0), (0.12, 1.2, 0), 0.0025, 'c', None, n=4), ball(0.012, 0.016, 0.012, 0.12, 1.185, 0, 'c', None, n=7)]
add('birch-lamp', 'Young tree lamp', 'light', lodge_lamp(), 'lamp', 'lamp', 'alpine lodge soft cottage', light={'y': 1.45, 'r': 3.2, 'col': '#ffdcaa'})
add('log-lamp', 'Little log lamp', 'light', [*post(0.2, 0.06, 0, 0.02, 0, 'b', 12), cyl(0.085, 0.022, 0, 0, 0, 'a', 'travertine', n=16), rod((0, 0.22, 0), (0, 0.27, 0), 0.01, 'c', MT, n=6), *shade(0.155, 0.105, 0.17, 0, 0.26, 0, '#ffeecb', 'c', 20, 0), ring(0.155, 0.006, 0, 0.262, 0, 'c', 'leather', e=[90, 0, 0], n=20), ring(0.105, 0.006, 0, 0.428, 0, 'c', 'leather', e=[90, 0, 0], n=18), *fir(0, 0.3, 0.128, 0.09, '#8a6a4a', 2, 0.3, None)], 'lamp', 'lamp', 'lodge alpine cottage farmhouse', place='small', light={'y': 0.34, 'r': 2.2, 'col': '#ffdcaa'})

# ---------- rugs ----------
add('stripe-rug', 'Striped wool blanket rug', 'rug', [box(2.5, 0.016, 1.7, 0, 0, 0, 'a', 'boucle', r=0.004)] + [bx(w, 0.003, 1.695, s * x, 0.0155, 0, c, 'boucle') for x, w, c in ((1.05, 0.14, 'c'), (0.86, 0.07, 'b'), (0.74, 0.05, 'd')) for s in (-1, 1)] + [bx(0.06, 0.006, 0.012, 1.275, 0.002, -0.8 + i * 0.0842, 'a', None, mir='x') for i in range(20)], 'wobble', 'rug', 'lodge farmhouse cottage retro alpine', place='rug')
add('check-rug', 'Big check wool rug', 'rug', [box(2.9, 0.018, 2.0, 0, 0, 0, 'a', 'boucle', r=0.004)] + [bx(0.3, 0.0025, 1.99, (i - 4) * 0.32, 0.017, 0, 'b', 'boucle') for i in (1, 3, 5, 7)] + [bx(0.32 if i % 2 == 0 else 0.3, 0.0025, 0.4, (i - 4) * 0.32, 0.0172 if i % 2 == 0 else 0.0192, j * 0.4, 'c' if i % 2 else 'b', 'boucle') for i in range(9) for j in (-1, 1)], 'wobble', 'rug', 'alpine lodge modern quiet', place='rug')
add('curly-rug', 'Curly wool rug', 'rug', [part('lathe', (30,), (0, 0, 0), 'a', 'plush', pts=[[1.02, 0], [1.05, 0.02], [1.02, 0.045], [0.9, 0.052], [0, 0.055]], sc=[1, 1, 0.78])] + around(18, lambda s, c, a, i: ball(0.17, 0.026, 0.14, s * 0.99, 0.0, c * 0.77, 'a', 'plush', n=10)), 'wobble', 'sheep', 'alpine soft quiet lodge', place='rug')

# ---------- walls ----------
def shoe(x, y, turn, z=0.02):
    """One old snowshoe: a bent ash hoop with a laced net."""
    P = lambda u, v: [x + u * math.cos(turn) - v * math.sin(turn), y + u * math.sin(turn) + v * math.cos(turn), z]
    hoop = [P(0, -0.5), P(0.03, -0.3), P(0.12, -0.05), P(0.13, 0.18), P(0.08, 0.36), P(0, 0.42), P(-0.08, 0.36), P(-0.13, 0.18), P(-0.12, -0.05), P(-0.03, -0.3)]
    wd = lambda v: 0.13 * max(0.1, min(1, (v + 0.44) / 0.4)) if v < 0.1 else 0.13 * math.sqrt(max(0, 1 - ((v - 0.12) / 0.31) ** 2)); out = [tube(0.013, hoop, 'b', W2, loop=True, n=26)]
    for v in (0.24, -0.02): out.append(rod(P(-wd(v), v), P(wd(v), v), 0.01, 'b', W1, n=6))
    for i in range(9):
        v = -0.24 + i * 0.07; w = v + 0.09; a, b = wd(v), wd(w) if w < 0.4 else 0.02; out += [rod(P(-a, v), P(b, w), 0.003, 'd', None, n=3), rod(P(a, v), P(-b, w), 0.003, 'd', None, n=3)]
    return out + [box(0.12, 0.03, 0.016, *P(0, 0.08)[:2], z + 0.012, 'c', 'leather', r=0.005, e=[0, 0, math.degrees(turn)])]
add('snowshoes', 'Old snowshoes', 'wall', [*shoe(-0.03, 0.03, 0.42), *shoe(0.03, 0.03, -0.42, 0.045), ball(0.016, 0.016, 0.012, 0, 0.12, 0.06, IRON, MT, n=8)], 'wobble', 'iron', 'lodge alpine cottage thrifted', place='wall')
add('old-skis', 'Crossed old skis', 'wall', [*ski(1.7, 0.46, -0.72, 0.018, 'b', 0.08, 32), *ski(1.7, -0.46, -0.72, 0.05, 'b', 0.08, -32), *[ball(0.02, 0.02, 0.014, 0, -0.12, 0.09, IRON, MT, n=8)], *flake(0.17, 0, 0.23, 0.1, 'a', 0.012, 0.018)], 'wobble', 'iron', 'lodge alpine retro thrifted', place='wall')
def painting():
    """A wide picture of high peaks in the last light, with firs along a lake."""
    w, h = 1.5, 0.96; out = frame(w, h, 'b', 'woody', 0.05, 0.045, 'd', 'linen') + [bx(w - 0.09, h - 0.09, 0.004, 0, -h / 2 + 0.045, 0.013, '#f3c9a4'), bx(w - 0.09, 0.24, 0.004, 0, 0.2, 0.0145, '#f7dcb6'), disc(0.075, 0.38, 0.22, 0.0175, '#fff1cd', wall=True, n=18)]
    out += peaks(w - 0.1, 0.44, -0.19, 0.018, '#b9a3b3', 0, 4, '#fbe6d8', 0.34) + peaks(w - 0.1, 0.36, -0.2, 0.0225, 'a', 1, 3, '#fbf3ec', 0.36) + [bx(w - 0.1, 0.1, 0.002, 0, -0.26, 0.026, 'c'), bx(w - 0.1, 0.17, 0.002, 0, -0.43, 0.0262, '#9fbcc6'), bx(0.42, 0.012, 0.002, 0.3, -0.33, 0.028, '#f3dcc3'), bx(0.26, 0.012, 0.002, 0.22, -0.37, 0.028, '#f3dcc3')]
    return out + [flat('tri', 0.07 + 0.02 * (i % 3), 0.17 + 0.07 * (i * 7 % 4) / 3, 0.002, -0.66 + i * 0.094 + (0.02 if i % 2 else 0), -0.18, 0.029 + (i % 2) * 0.001, '#3f5a4e' if i % 2 else '#4f6f5d', None, n=2, e=[0, 0, 180]) for i in range(15) if i not in (8, 9, 10)]
add('peaks-painting', 'Peaks in the last light', 'wall', painting(), 'gaze', 'picture', 'alpine lodge classic farmhouse', place='wall')
def ski_map():
    """A drawn map of the mountain: runs, lifts and little firs, in a slim frame."""
    w, h = 0.86, 1.1; out = frame(w, h, 'b', 'woody', 0.035, 0.035, 'd', 'linen'); peak = lambda W, H, y, z, c, x=0: flat('tri', W, H, 0.002, x, y + H / 2, z, c, None, n=2, e=[0, 0, 180])
    out += [bx(w - 0.13, h - 0.13, 0.002, 0, -h / 2 + 0.065, 0.013, '#dfe8e6'), peak(0.4, 0.5, -0.3, 0.0155, '#b9c9cc', -0.17), peak(0.36, 0.42, -0.3, 0.0157, '#b9c9cc', 0.19), peak(0.68, 0.76, -0.34, 0.0175, 'a'), peak(0.22, 0.245, 0.175, 0.019, '#ffffff'), bx(w - 0.13, 0.16, 0.002, 0, -0.485, 0.0185, '#cfdcc9')]
    for pts, c in (([[0.0, 0.33], [0.05, 0.2], [-0.02, 0.06], [0.07, -0.1], [0.02, -0.33]], '#c9503f'), ([[-0.01, 0.3], [-0.08, 0.12], [-0.06, -0.06], [-0.16, -0.32]], '#3f7fa8'), ([[0.02, 0.28], [0.12, 0.05], [0.13, -0.12], [0.2, -0.32]], '#5f9a5b')): out.append(tube(0.006, [[u, v, 0.021] for u, v in pts], c, None, n=9))
    out += [rod((-0.24, -0.34, 0.022), (-0.03, 0.28, 0.022), 0.0025, IRON, None, n=3)] + [box(0.03, 0.022, 0.006, -0.24 + i * 0.05, -0.33 + i * 0.148, 0.022, 'c', None, r=0.004) for i in range(4)]
    out += [flat('tri', 0.034, 0.07, 0.002, u, v, 0.022, '#4f6f5d', None, n=2, e=[0, 0, 180]) for u, v in ((-0.12, -0.2), (-0.09, -0.24), (0.1, -0.24), (0.27, -0.27), (0.24, -0.23), (-0.29, -0.4), (-0.25, -0.43), (0.3, -0.42), (0.06, 0.02), (-0.03, -0.18))] + [box(0.07, 0.035, 0.006, 0.05, -0.43, 0.02, '#8a5a36', None, r=0), flat('tri', 0.09, 0.035, 0.006, 0.05, -0.378, 0.02, 'c', None, n=2, e=[0, 0, 180])]
    return out + [ring(0.045, 0.003, 0.26, 0.37, 0.02, 'b', None, n=16), flat('leaf', 0.02, 0.075, 0.003, 0.26, 0.37, 0.021, 'c', None, n=4)]
add('map-poster', 'Map of the mountain', 'wall', ski_map(), 'gaze', 'picture', 'alpine lodge retro thrifted', place='wall')
def aspens():
    """Three narrow pictures that make one wood of pale trunks and golden leaves."""
    out = []
    for i in range(3):
        x = (i - 1) * 0.5; out += move(frame(0.44, 1.05, 'b', 'woody', 0.018, 0.03, 'd', 'linen'), x) + [bx(0.4, 1.01, 0.003, x, -0.505, 0.013, '#dfe6e2'), bx(0.4, 0.2, 0.003, x, -0.505, 0.0145, '#c9cfa9')]
        for j, u in enumerate(((-0.12, 0.03, 0.15), (-0.15, -0.02, 0.12), (-0.09, 0.05, 0.16))[i]):
            t = 0.034 - 0.006 * (j % 3); out += [bx(t, 0.98, 0.003, x + u, -0.49, 0.018 + j * 0.0004, '#fbf7ee')] + [bx(t * (0.5 + 0.2 * (k % 2)), 0.008, 0.002, x + u + (t * 0.18 if k % 2 else -t * 0.2), -0.42 + k * 0.17 + j * 0.05, 0.0205, '#4a4039') for k in range(5)]
        out += [ball(0.02, 0.016, 0.004, x + (i * 5 + k * 7) % 11 / 11 * 0.36 - 0.18, 0.02 + (k * 5 + i) % 13 / 13 * 0.44, 0.022, ['a', 'c', '#f3cf72'][k % 3], None, n=4) for k in range(16)]
    return out
add('aspen-poster', 'Aspen wood in three', 'wall', aspens(), 'gaze', 'aspen', 'alpine quiet soft farmhouse', place='wall')
add('timber-mirror', 'Mirror in old timber', 'wall', [box(1.0, 1.3, 0.015, 0, -0.65, 0.008, '#4a3a30', None, r=0), mirror(0.8, 1.1, 0, -0.55, 0.018), box(0.12, 1.3, 0.055, 0.44, -0.65, 0.028, 'b', W2, r=0.012, mir='x'), box(1.02, 0.12, 0.06, 0, 0.53, 0.03, 'b', W1, r=0.012), box(1.02, 0.12, 0.06, 0, -0.65, 0.03, 'b', W1, r=0.012), *[box(0.13, 0.13, 0.008, sx * 0.44, y, 0.06, 'd', MT, r=0.002) for sx in (-1, 1) for y in (0.525, -0.655)], *[ball(0.011, 0.011, 0.008, sx * 0.44, y, 0.066, 'd', MT, n=6) for sx in (-1, 1) for y in (0.58, -0.6)]], 'gaze', 'iron', 'lodge alpine farmhouse loft', place='wall')

# ---------- little things, plants, fun ----------
add('cocoa-tray', 'Cocoa and marshmallows', 'small', [box(0.42, 0.018, 0.28, 0, 0, 0, 'b', W1, r=0.006), box(0.42, 0.03, 0.014, 0, 0.012, 0.133, 'b', W1, r=0.004, mir='z'), group('food', [*mug(-0.12, 0.018, 0.03, 'a', 0.042, 0.09), *mug(0.02, 0.018, -0.06, 'c', 0.042, 0.09), *[ball(0.014, 0.012, 0.014, -0.12 + math.sin(i * 2.1) * 0.02, 0.105, 0.03 + math.cos(i * 2.1) * 0.02, '#ffffff', None, n=6) for i in range(3)], lathe([[0, 0], [0.045, 0], [0.07, 0.035], [0.066, 0.036], [0.04, 0.008], [0, 0.006]], 0.13, 0.018, 0.06, 'd', 'gloss', 16), *[ball(0.017, 0.015, 0.017, 0.13 + math.sin(i * 2.4) * 0.028, 0.03 + (i // 4) * 0.018, 0.06 + math.cos(i * 2.4) * 0.028, ['#fffaf2', '#ffe1e4'][i % 2], None, n=6) for i in range(6)]]), rod((-0.03, 0.03, 0.1), (0.05, 0.034, 0.09), 0.007, '#c99a66', None, n=5)], 'eat', 'cocoa', 'lodge alpine cottage farmhouse', place='small')
add('pine-jug', 'Jug of pine and berries', 'small', [lathe([[0, 0], [0.055, 0], [0.085, 0.05], [0.08, 0.12], [0.045, 0.17], [0.05, 0.2], [0.042, 0.2], [0.036, 0.17]], 0, 0, 0, 'a', 'gloss', 18, 1), ring(0.04, 0.009, 0.085, 0.12, 0, 'a', 'gloss', n=10), *branch(0, 0.18, 0, [[[0, 0, 0], [-0.05, 0.14, 0.02], [-0.13, 0.25, 0.03]], [[0, 0, 0], [0.02, 0.17, 0.02], [0.03, 0.33, 0.0]], [[0, 0, 0], [0.07, 0.13, -0.02], [0.15, 0.22, 0.0]]], '#6f5540', '#5f7f63', 0.012, 0.06, 9), *[ball(0.012, 0.012, 0.012, x, y, z, 'c', 'gloss', n=6) for x, y, z in ((-0.05, 0.31, 0.03), (-0.09, 0.365, 0.035), (0.022, 0.35, 0.03), (0.028, 0.43, 0.018), (0.07, 0.3, -0.005), (0.11, 0.35, 0.0))]], 'wobble', 'cocoa', 'lodge alpine cottage quiet farmhouse', place='small')
add('wool-basket', 'Basket of blankets', 'small', [lathe([[0, 0], [0.2, 0], [0.25, 0.16], [0.25, 0.3], [0.235, 0.3], [0.23, 0.16], [0, 0.1]], 0, 0, 0, '#c9a679', 'cane', 20), *[ring(0.045, 0.01, sx * 0.255, 0.27, 0, 'b', 'leather', e=[0, 90, 0], n=10) for sx in (-1, 1)], cyl(0.075, 0.38, -0.07, 0.13, 0.03, 'a', 'plaid', r=0.03, n=12, e=[8, 0, 6]), cyl(0.07, 0.34, 0.08, 0.13, 0.05, 'c', 'stripe', r=0.03, n=12, e=[10, 0, -8]), cyl(0.075, 0.36, 0.02, 0.13, -0.09, 'd', 'boucle', r=0.03, n=12, e=[-8, 0, 2])], 'wobble', 'sofa', 'lodge alpine farmhouse soft', place='floor')
add('potted-fir', 'Little fir in a bucket', 'green', [cyl(0.19, 0.3, 0, 0, 0, 'd', MT, 0.23, n=18), ring(0.23, 0.01, 0, 0.3, 0, 'd', MT, e=[90, 0, 0], n=18), cyl(0.2, 0.02, 0, 0.27, 0, '#5a4334', None, n=16), cyl(0.035, 0.24, 0, 0.27, 0, 'b', W2, n=8), cyl(0.215, 0.07, 0, 0.15, 0, 'c', 'plaid', 0.224, n=18)] + [q for j in range(5) for q in [part('cone', (0.46 - j * 0.085, 0.46 - j * 0.03), (0, 0.4 + j * 0.24, 0), ['#48705a', '#527c63'][j % 2], None, n=13, g='sway')] + around(9 - j, lambda s, c, a, i: part('cone', (0.075, 0.2), (s * (0.4 - j * 0.078), 0.36 + j * 0.24, c * (0.4 - j * 0.078)), ['#5b876c', '#668f74'][i % 2], None, n=5, g='sway', e=[c * 116, 0, -s * 116]), j)], 'wobble', 'ski', 'lodge alpine cottage christmas farmhouse')
add('star-scope', 'Brass star telescope', 'fun', [*[rod((math.sin(a) * 0.36, 0, math.cos(a) * 0.36), (math.sin(a) * 0.05, 0.98, math.cos(a) * 0.05), 0.017, 'b', W2, 0.022, n=7) for a in (0.5, 2.6, 4.7)], ring(0.19, 0.008, 0, 0.5, 0, 'c', MT, e=[90, 0, 0], n=18), cyl(0.06, 0.07, 0, 0.95, 0, 'c', MT, n=14), rod((0, 1.0, -0.36), (0, 1.36, 0.3), 0.055, 'a', 'leather', 0.066, n=16), rod((0, 1.35, 0.28), (0, 1.42, 0.4), 0.077, 'c', MT, n=16), rod((0, 0.985, -0.38), (0, 1.01, -0.34), 0.06, 'c', MT, n=14), rod((0, 0.94, -0.47), (0, 0.99, -0.37), 0.025, 'c', MT, n=10), rod((0.06, 1.2, -0.12), (0.06, 1.33, 0.12), 0.014, 'c', MT, n=8), ball(0.022, 0.022, 0.022, 0.085, 1.0, 0, 'c', MT, n=9)], 'gaze', 'scope', 'alpine lodge classic luxurious', price=20)

# ---------- the deck ----------
def tub():
    """A round tub of cedar boards with steps, warm water, towels and a duck."""
    R, H = 1.06, 0.86; out = around(26, lambda s, c, a, i: box(0.262, H, 0.05, s * R, 0, c * R, 'b' if i % 3 else '#b9804e', W2, r=0, e=[0, a, 0])) + [ring(R + 0.03, 0.013, 0, y, 0, 'd', MT, e=[90, 0, 0], n=26) for y in (0.17, 0.66)]
    out += [ring(R - 0.015, 0.055, 0, H + 0.005, 0, 'b', W1, e=[90, 0, 0], n=26, sc=[1, 1, 0.75]), cyl(R - 0.03, 0.02, 0, 0.12, 0, '#8a5f3f', None, n=28), {**cyl(R - 0.04, 0.02, 0, 0.7, 0, '#7fd3da', None, n=30), 'g': 'water'}]
    out += [ball(r, r * 0.42, r, math.sin(a) * q, 0.695, math.cos(a) * q, '#ffffff', None, n=9) for r, a, q in ((0.1, 0.4, 0.62), (0.07, 0.66, 0.72), (0.08, 0.2, 0.76), (0.09, 3.5, 0.6), (0.07, 3.8, 0.72), (0.08, 5.0, 0.8), (0.06, 1.9, 0.82), (0.07, 2.2, 0.76))]
    out += [box(0.62, 0.2, 0.3, 0.55, 0, 1.28, 'b', W1, r=0.012, e=[0, 23, 0]), box(0.62, 0.42, 0.26, 0.45, 0, 1.08, 'b', W1, r=0.012, e=[0, 23, 0])]
    duck = [ball(0.05, 0.035, 0.06, -0.5, 0.715, 0.5, '#ffd24f', None, n=10), ball(0.032, 0.03, 0.032, -0.49, 0.765, 0.53, '#ffd24f', None, n=9), part('cone', (0.012, 0.025), (-0.485, 0.782, 0.565), '#ee8b3a', None, n=6, e=[90, 10, 0])]
    towel = [box(0.3, 0.05, 0.2, 0.95, H + 0.055, 0.35, 'a', 'boucle', r=0.02, e=[0, 70, 0]), box(0.28, 0.05, 0.18, 0.95, H + 0.1, 0.35, 'c', 'stripe', r=0.02, e=[0, 66, 0])]
    return out + duck + towel
add('hot-tub', 'Cedar hot tub', 'out', move(tub(), 0, 0, -0.215), 'water', 'tub', 'lodge alpine quiet coastal', seats=[{'p': [-0.42, 0.33, -0.32], 'pose': 'sit', 'ry': 22}, {'p': [0.42, 0.33, -0.32], 'pose': 'sit', 'ry': -22}, {'p': [-0.7, 0.33, 0.12], 'pose': 'sit', 'ry': 42}], light={'y': 0.8, 'r': 2.6, 'col': '#9fe6ea'})
def pit():
    """A round fire pit of river stones with a flat stone edge, and sticks with marshmallows ready."""
    out = [part('lathe', (22,), (0, 0, 0), 'a', RS, pts=[[0.5, 0], [0.52, 0.3], [0.4, 0.3], [0.38, 0.06], [0, 0.06]])] + around(11, lambda s, c, a, i: box(0.27, 0.06, 0.17, s * 0.46, 0.3, c * 0.46, 'd', 'travertine', r=0.02, e=[0, a + (i % 3 - 1) * 3, 0]))
    out += [rod((math.sin(a) * 0.26, 0.12, math.cos(a) * 0.26), (math.sin(a) * -0.05, 0.36, math.cos(a) * -0.05), 0.045, '#5b4236', W2, 0.035, n=7) for a in (0.3, 1.5, 2.8, 4.0, 5.2)]
    for i in range(7):
        a = i * 2.4; q = 0.14 * math.sqrt(i / 6); h = 0.42 - 0.24 * q / 0.14 * 0.6; out += glow([flat('leaf', 0.17, h, 0.02, math.sin(a) * q, 0.18 + h / 2, math.cos(a) * q, '#ff9d3e', n=4, e=[0, i * 50, 0]), flat('leaf', 0.09, h * 0.6, 0.02, math.sin(a) * q, 0.18 + h * 0.3, math.cos(a) * q + 0.015, '#ffe08a', n=4, e=[0, i * 50 + 20, 0])])
    for s in (-1, 1): out += [rod((s * 0.52, 0.37, 0.16), (s * 0.18, 0.5, 0.06), 0.007, 'b', W1, n=5), ball(0.028, 0.026, 0.026, s * 0.17, 0.48, 0.057, '#fff3dc', None, n=8), ball(0.026, 0.024, 0.025, s * 0.215, 0.463, 0.07, '#f3d9ae', None, n=8)]
    return out
add('fire-pit', 'River stone fire pit', 'out', pit(), 'lamp', 'hearth', 'lodge alpine farmhouse coastal', light={'y': 0.6, 'r': 4.0, 'col': '#ffab60'})

OAK, HONEY, WAL, PALE, ASH = '#b98350', '#cf9a5f', '#7a4f33', '#d9b98c', '#a59683'
IR, CR, BR = '#34302f', '#f2e8d6', '#c9a25c'
SETS = {
    'sofa': [['#e9dfcc', OAK, '#a8503f', '#cbb894'], ['#a8503f', OAK, '#efe3cd', '#cbb894'], ['#5f7468', WAL, '#e6d9bf', '#c98d4a'], ['#7b8894', WAL, '#a8503f', '#efe6d6'], ['#c9a679', WAL, '#4f6a5c', '#f2e8d6'], ['#4a5568', OAK, '#e0b25e', '#efe6d6']],
    'snow': [['#f3ece0', PALE, '#a9b4b3', '#d3c3ab'], ['#d8cbb8', OAK, '#6f7f76', '#f3ece0'], ['#a9aaa6', PALE, '#c98d5f', '#f1ebe0'], ['#7d8a80', OAK, '#e9dfcc', '#c9a679'], ['#e6c9b8', PALE, '#a86a55', '#f8f1e6'], ['#5d5f66', WAL, '#d9b382', '#cfc6b8']],
    'leather': [['#a4653b', OAK, '#7a4526', '#f4ecdd'], ['#5f3f2d', WAL, '#3f281c', '#efe3cd'], ['#c9935f', PALE, '#9a6a3f', '#fbf5e9'], ['#3f3a39', OAK, '#25211f', '#d9cdb9'], ['#6d7a66', WAL, '#4a5546', '#f4ecdd']],
    'rock': [['#f2e8d6', OAK, '#a8503f'], ['#dfe6e4', '#efe9dd', '#5f7f8f'], ['#e6d9bf', WAL, '#5f7468'], ['#a8503f', '#3f5f52', '#f2e8d6'], ['#cbb894', PALE, '#7b8894']],
    'sheep': [['#f6efe2', OAK, '#4a3f3b'], ['#e3d3bb', WAL, '#5a4a42'], ['#5f5a5c', PALE, '#2f2b2d'], ['#d9b9a6', OAK, '#6b4a42'], ['#b9bdbb', PALE, '#3f4448']],
    'mud': [['#e9dfcc', OAK, '#a8503f', '#5f7468'], ['#a9b8b6', PALE, '#8a5a36', '#e0b25e'], ['#a8503f', WAL, '#34455a', '#c9935f'], ['#5f7468', OAK, '#c9935f', '#7b4a5a']],
    'bed': [['#a8503f', OAK, '#8f4336', '#f7f0e3'], ['#d3c3ab', PALE, '#e9e0d0', '#fbf7ef'], ['#5f7468', WAL, '#4f6a5c', '#f3ecdc'], ['#8b979d', OAK, '#6f7f8a', '#f4f2ec'], ['#c9935f', WAL, '#a4653b', '#f7efdf'], ['#e6c9b8', PALE, '#d9a995', '#fdf8f1']],
    'bunk': [['#a8503f', HONEY, '#5f7468', '#f7f0e3'], ['#5f7f8f', PALE, '#e0b25e', '#f7f2e7'], ['#5f7468', OAK, '#c9793f', '#f3ecdc'], ['#d98d92', '#efe6d6', '#7d9a86', '#fdf6f0'], ['#34455a', WAL, '#d9b382', '#efe6d6']],
    'stone': [['#b3a593', OAK, '#a8503f', CR], ['#cfc4b2', PALE, '#5f7468', '#8a9a94'], ['#8c9196', WAL, '#c98d4a', CR], ['#c0a184', HONEY, '#34455a', '#efe3cd'], ['#75706c', PALE, '#a8503f', '#d9cdb9']],
    'boulder': [['#cfc6b8', '#5f7468', '#c98d5f'], ['#e9e2d5', '#a8503f', '#7d8a80'], ['#8f8f8c', '#c9935f', '#efe6d6'], ['#b79c82', '#34455a', '#efe6d6']],
    'console': [['#d3c3ab', OAK, '#a8503f', IR], ['#d3c3ab', PALE, '#7d8a80', IR], ['#d3c3ab', WAL, '#c98d4a', '#8c6a44'], ['#d3c3ab', ASH, '#5f7f8f', IR]],
    'cocoa': [['#5f7468', OAK, '#c9503f', '#e6dccb'], ['#f1e8d8', PALE, '#a86a55', '#cfc4b2'], ['#a8503f', WAL, '#e0b25e', '#f1e8d8'], ['#5f7f8f', PALE, '#e0b25e', '#f4efe6'], ['#3f3f42', OAK, '#c98d5f', '#d9cdb9']],
    'ski': [['#c9503f', OAK, '#3f7f86', '#e0a93f'], ['#5f7f8f', PALE, '#e9b8a4', '#7d9a86'], ['#34455a', WAL, '#e0b25e', '#c9635a'], ['#7d9a86', PALE, '#c98d5f', '#8f7fa8']],
    'hearth': [['#b3a593', OAK, IR, '#d3c7b4'], ['#d3c7b4', PALE, IR, '#ece4d6'], ['#8c9196', WAL, BR, '#b9b7b1'], ['#c0a184', HONEY, IR, '#dcc9ae'], ['#75706c', PALE, BR, '#a59f96'], ['#efe9df', '#f1e4d0', BR, '#f8f4ec']],
    'stove': [['#c9503f', OAK, BR, IR], ['#efe6d6', OAK, BR, '#4f6a5c'], ['#5f7f8f', OAK, '#d6d8dc', '#efe9dd'], ['#e0b25e', OAK, BR, '#7a3f38']],
    'iron': [['#f7efe0', OAK, '#8a5a36', IR], ['#f7efe0', PALE, '#a4653b', '#8c6a44'], ['#fffaf0', WAL, '#5f3f2d', BR], ['#f2e3c9', ASH, '#6b5a4a', '#8d8d90']],
    'lamp': [['#b3a593', PALE, '#8a5a36'], ['#8c9196', OAK, '#a8503f'], ['#d3c7b4', '#efe6d6', '#5f7468'], ['#75706c', WAL, '#c98d4a']],
    'rug': [['#f2e8d6', '#5f7468', '#a8503f', '#e0a93f'], ['#efe7da', '#d3c3ab', '#a59683', '#7d8a80'], ['#8b979d', '#efe6d6', '#34455a', '#c98d4a'], ['#a8503f', '#efe3cd', '#5a3230', '#e0b25e'], ['#5f7468', '#efe6d6', '#34483f', '#c9935f'], ['#d9cdb9', '#a4653b', '#5f3f2d', '#f2e8d6']],
    'picture': [['#7d95a5', OAK, '#5f7f6b', '#f3ead9'], ['#9a8fa8', IR, '#6f7f8a', '#f7f2e8'], ['#6f8f8c', PALE, '#8a9a6a', '#f3ead9'], ['#a98a7d', WAL, '#7f7a5a', '#f7efe0']],
    'aspen': [['#e9b04a', OAK, '#d98d3a', '#f3ead9'], ['#9ab57a', PALE, '#7f9f63', '#f7f2e8'], ['#e6a08a', IR, '#c9705a', '#f7efe6'], ['#dfe9ef', PALE, '#b9cbd6', '#f7f4ec']],
    'scope': [['#5f3f2d', OAK, BR], ['#34455a', WAL, BR], ['#f2e8d6', PALE, '#d6d8dc'], ['#a8503f', WAL, BR]],
    'tub': [['#f7f0e3', '#c08a58', '#a8503f', IR], ['#f7f0e3', '#8a5a3a', '#5f7f8f', IR], ['#f7f0e3', '#d9b98c', '#7d9a86', BR], ['#f7f0e3', '#a59683', '#c9935f', '#8d8d90']],
}
if __name__ == '__main__':
    short = lambda v: (int(v) if round(v, 3) == int(v) else round(v, 3)) if isinstance(v, float) else [short(q) for q in v] if isinstance(v, list) else {k: short(q) for k, q in v.items()} if isinstance(v, dict) else v
    for d in S_.items:
        if not d['cols'][3:] in SETS: print('no colors', d['id'], d['cols'])
    with open(os.path.join(ROOT, 'src/data/items-montana.json'), 'w') as o: o.write('[\n' + ',\n'.join(json.dumps(short(d), separators=(',', ':')) for d in S_.items) + '\n]\n')
    with open(os.path.join(ROOT, 'src/data/colors-montana.json'), 'w') as o: o.write('{\n' + ',\n'.join(f'{json.dumps("mh-" + k)}: {json.dumps(v)}' for k, v in SETS.items()) + '\n}\n')
    print(len(S_.items), 'things'); print(' '.join(f"{d['id'][3:]}{d['size']}" for d in S_.items))
