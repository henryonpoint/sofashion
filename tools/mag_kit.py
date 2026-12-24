"""Building blocks for the magazine furniture (see tools/magazine.py). Metres, +z towards the player, y up."""
import json, math, os
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
R3 = lambda v: round(v, 4) + 0.0
# ---- shapes ----
def part(s, d, p=(0, 0, 0), c='a', f=None, **k):
    o = {'s': s, 'd': [R3(v) for v in d]}
    if any(p): o['p'] = [R3(v) for v in p]
    o['c'] = c
    if f: o['f'] = f
    for a, v in k.items():
        if v is not None: o[a] = v
    return o
def box(w, h, d, x=0, y=0, z=0, c='a', f=None, r=0.012, **k): return part('box', (w, h, d), (x, y, z), c, f, r=r, **k)
def soft(w, h, d, x=0, y=0, z=0, c='a', f='linen', r=None, **k): return box(w, h, d, x, y, z, c, f, r if r is not None else R3(min(w, h, d) * 0.42), **k)
def cyl(rad, h, x=0, y=0, z=0, c='a', f=None, r2=None, **k): return part('cyl', (rad, h) if r2 is None else (rad, h, r2), (x, y, z), c, f, **k)
def ball(a, b=None, d=None, x=0, y=0, z=0, c='a', f=None, **k):
    """`y` is the bottom."""
    return part('ball', (a, b or a, d or a), (x, y, z), c, f, **k)
def smooth(pts, q=2):
    """More points along a soft line through these."""
    out = []; lo = min(v[1] for v in pts); hi = max(v[1] for v in pts)
    for i in range(len(pts) - 1):
        a, b, c, d = pts[max(0, i - 1)], pts[i], pts[i + 1], pts[min(len(pts) - 1, i + 2)]
        for j in range(q):
            t = j / q; out.append([R3(max(0, 0.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t ** 3))) if m == 0 else R3(min(hi, max(lo, 0.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t ** 3)))) for m in (0, 1)])
    return out + [list(pts[-1])]
def lathe(pts, x=0, y=0, z=0, c='a', f=None, n=24, q=0, **k):
    """A turned shape. q rounds its outline."""
    if q: pts = [pts[0]] + smooth(pts[1:], q)
    return part('lathe', (n,), (x, y, z), c, f, pts=pts, **k)
def disc(r, x=0, y=0, z=0, c='a', f=None, h=0.004, n=28, wall=False, **k):
    """A thin round piece, very light: on the floor, or on a wall with its back at z."""
    return part('lathe', (n,), (x, y, z), c, f, pts=[[r, 0], [r, h], [0, h]], **({'e': [90, 0, 0]} if wall else {}), **k)
def tube(r, pts, c='a', f=None, loop=False, p=(0, 0, 0), **k): return part('tube', (r, 1) if loop else (r,), p, c, f, pts=[[R3(v) for v in q] for q in pts], **k)
def ring(R, r, x=0, y=0, z=0, c='a', f=None, arc=None, **k):
    """A hoop facing the player; e=[90,0,0] lays it flat."""
    return part('torus', (R, r) if arc is None else (R, r, arc), (x, y, z), c, f, **k)
def flat(shape, w, h, d, x=0, y=0, z=0, c='a', f=None, n=None, **k):
    """An outline cut from a board; x, y, z is its middle. With n the edges are sharp and it is light."""
    return part('flat', (w, h, d * (1.5 if n else 1)), (x, y, z), c, f, shape=shape, n=n, **k)
def rod(a, b, r, c='c', f=None, r2=None, **k):
    """A round bar from a to b. r at a, r2 at b."""
    d = [b[i] - a[i] for i in range(3)]; L = math.sqrt(sum(v * v for v in d)); ex = math.degrees(math.acos(max(-1, min(1, d[1] / L)))); ey = math.degrees(math.atan2(d[0], d[2]))
    m = [(a[i] + b[i]) / 2 for i in range(3)]; e = [round(ex, 2), round(ey, 2), 0]
    return cyl(r, L, m[0], m[1] - L / 2, m[2], c, f, r2, **({'e': e} if ex > 0.01 else {}), **k)
def arc(R, a0, a1, n=7, y=0, cz=0, cx=0):
    """Points on a level circle. 0 degrees is the back (-z), 90 is +x."""
    out = []
    for i in range(n):
        a = math.radians(a0 + (a1 - a0) * i / (n - 1)); out.append([cx + math.sin(a) * R, y, cz - math.cos(a) * R])
    return out
def pillow(x, y, z, w=0.46, h=None, c='b', f='linen', lean=-18, turn=0, roll=0, t=0.15): return box(w, h or w, t, x, y, z, c, f, r=R3(t * 0.44), e=[lean, turn, roll])
def legs(x, z, h, r, c='c', f='woody', top=None, splay=0.0, y=0, n=None):
    """Four round legs, thinner at the floor."""
    return [rod((x + splay, y, z + splay), (x, y + h, z), r, c, f, top or r, mir='xz', n=n)]
def books(x, y, z, w, cs, seed=0, h=0.24, d=0.17, f=None):
    """A row of standing books, w wide, from the left edge x."""
    out = []; u = x; i = seed
    while u < x + w - 0.012:
        t = min((0.026, 0.04, 0.032, 0.05, 0.03, 0.022, 0.044)[i * 5 % 7], x + w - u); q = h * (1, 0.86, 0.94, 0.78, 0.98, 0.9)[i * 7 % 6]
        out.append(box(t - 0.002, q, d * (1, 0.9, 0.96)[i % 3], u + t / 2, y, z, cs[i % len(cs)], f, r=0)); u += t; i += 1
    return out
def pile(x, y, z, cs, w=0.32, d=0.24, t=(0.035, 0.03, 0.04), turn=(4, -6, 9), pages='#f3ead9'):
    """Art books lying on each other: a cover with pages showing."""
    out = []
    for i, c in enumerate(cs):
        h = t[i % len(t)]; k = 1 - i * 0.07; e = [0, turn[i % len(turn)], 0]
        out += [box(w * k, h, d * k, x, y, z, c, 'linen', r=0.003, e=e), box(w * k - 0.004, h - 0.012, d * k - 0.012, x, y + 0.006, z + 0.009, pages, None, r=0, e=e)]; y += h
    return out
def leafy(x, y, z, R, n, c='#5f7a4a', w=0.05, h=0.13, up=0.5, c2=None, seed=0, sc=(1, 1, 1), g='sway'):
    """A loose crown of single leaves around a middle."""
    out = []
    for i in range(n):
        k = (i + 0.5) / n; el = math.asin(max(-0.95, min(0.98, 1 - 2 * k + up * 0.4))); az = i * 2.39996 + seed; q = R * (0.72 + 0.28 * ((i * 7 + seed) % 5) / 4)
        px = math.cos(el) * math.sin(az) * q * sc[0]; py = math.sin(el) * q * sc[1]; pz = math.cos(el) * math.cos(az) * q * sc[2]
        out.append(ball(w, h, 0.007, x + px, y + py - h, z + pz, c2 if c2 and i % 3 == 0 else c, None, n=4, e=[round(math.degrees(el) * -0.8 + 25), round(math.degrees(az)), round(((i * 37) % 50) - 25)], g=g))
    return out
def branch(x, y, z, stems, c='#6f5540', leaf='#7d9164', lw=0.02, lh=0.034, per=6, g='sway', r=0.005, f=None, lk=4):
    """Bare stems with small leaves or buds. stems: list of point lists starting at the vase."""
    out = []
    for s, pts in enumerate(stems):
        out.append(tube(r, pts, c, None, p=(x, y, z), n=3, g=g))
        for i in range(per):
            t = 0.35 + 0.65 * i / (per - 1); u = t * (len(pts) - 1); j = min(len(pts) - 2, int(u)); k = u - j; q = [pts[j][m] + (pts[j + 1][m] - pts[j][m]) * k for m in range(3)]; s2 = 1 if i % 2 else -1
            out.append(ball(lw, lh, lw * 0.4 if lh > lw * 1.4 else lw, x + q[0] + s2 * lw * 0.9, y + q[1] - lh * 0.6, z + q[2] + ((i * 3 + s) % 3 - 1) * lw * 0.8, leaf, f, n=lk, e=[0, (i * 67 + s * 40) % 180, -s2 * 42], g=g))
    return out
def mirror(w, h, x=0, y=0, z=0, shape=None, c='#d3dfe3'):
    """Glass. y is the bottom."""
    return box(w, h, 0.012, x, y, z, c, 'gloss', r=0) if not shape else flat(shape, w, h, 0.012, x, y + h / 2, z, c, 'gloss', n=20)
def bed(w, y=0.32, L=2.04, z=0.03, linen='d', throw='c', tf='linen', f='linen', euro=True, accent=True):
    """Mattress, turned-back duvet, two rows of pillows, a throw across the foot. Bedding is slot d, throw and small cushion slot c."""
    zb = z - L / 2; out = [box(w - 0.02, 0.2, L - 0.02, 0, y, z, linen, f, r=0.02), box(w + 0.05, 0.13, L * 0.66, 0, y + 0.11, z + L * 0.17 + 0.005, linen, f, r=0.05), box(w + 0.056, 0.05, 0.26, 0, y + 0.213, z - L * 0.115, linen, f, r=0.02),
        box(w + 0.075, 0.13, 0.52, 0, y + 0.127, z + L * 0.5 - 0.42, throw, tf, r=0.05)]
    pw = (w - 0.12) / 2
    for i in range(2):
        px = (i - 0.5) * (pw + 0.02)
        if euro: out.append(box(pw * 0.94, 0.5, 0.17, px, y + 0.18, zb + 0.15, linen, f, r=0.05, e=[-14, 0, 0]))
        out.append(box(pw * 0.9, 0.36, 0.17, px, y + 0.16, zb + 0.32, linen, f, r=0.05, e=[-26, 0, 0]))
    if accent: out.append(box(0.64, 0.27, 0.15, 0, y + 0.2, zb + 0.49, throw, tf, r=0.065, e=[-28, 0, 0]))
    return out
def lie(y=0.56): return [{'p': [0, y, 0.1], 'pose': 'lie'}]
def sit(*xs, y=0.47, z=0.1, ry=None): return [{'p': [x, y, z], 'pose': 'sit', **({'ry': ry} if ry else {})} for x in xs]
def top(w, d, y, x=0, z=0): return {'x': x, 'y': R3(y), 'z': z, 'w': R3(w), 'd': R3(d)}
def glow(parts):
    parts = level(parts)
    for p in parts: p['g'] = 'glow'
    return parts
def group(g, parts):
    parts = level(parts)
    for p in parts: p['g'] = g
    return parts
def move(parts, x=0, y=0, z=0):
    out = []
    for p in level(parts):
        q = dict(p); a = q.get('p', [0, 0, 0]); q['p'] = [R3(a[0] + x), R3(a[1] + y), R3(a[2] + z)]; out.append(q)
    return out
def demi(w, d, h, x=0, y=0, z=0, c='a', f=None, n=10, **k):
    """Half a round: flat at the back (z), bowed towards the player. y is the bottom."""
    return flat('half', w, d * 2, h, x, y + h / 2, z, c, f, n, e=[90, 0, 0], **k)
def cabriole(x, z, h, out=0.03, r=0.017, c='b', f='woody', y=0, n=4, mir='xz'):
    """Four legs with a soft S."""
    return tube(r, [[x + out * 1.3, y + 0.012, z + out * 1.3], [x + out * 0.3, y + h * 0.22, z + out * 0.3], [x + out, y + h * 0.68, z + out], [x, y + h, z]], c, f, n=n, mir=mir)
def oval(rx, rz, y, r, c='b', f='metal', x=0, z=0, n=None, th=None):
    """A flat hoop, longer than deep: trims and rails."""
    return ring(rx, r, x, y, z, c, f, e=[90, 0, 0], sc=[1, rz / rx, 1], n=n)
def leaflet(a, b, r, c, g='sway'):
    """A flat pointed leaf from a to b, very light."""
    q = rod(a, b, r, c, None, g=g); return part('cone', q['d'][:2], q['p'], c, None, n=4, sc=[1, 1, 0.25], g=g, **({'e': q['e']} if 'e' in q else {}))
def shade(r0, r1, h, x, y, z, c='a', c2='c', n=22, lines=22):
    """A pleated lampshade: r0 below, r1 above."""
    return glow([cyl(r0, h, x, y, z, c, None, r1, r=0.004, n=n)]) + ([rod((x + math.sin(i / lines * 6.283) * r0, y + 0.002, z + math.cos(i / lines * 6.283) * r0), (x + math.sin(i / lines * 6.283) * r1, y + h - 0.002, z + math.cos(i / lines * 6.283) * r1), 0.0022, c2, None, n=3) for i in range(lines)] if lines else [])
def fronds(x, y, z, n, L, c='#6b8455', w=0.05, g='sway', tilt=0.5, c2=None, seed=0):
    """Arching palm leaves: a stem with pairs of narrow leaflets."""
    out = []
    for i in range(n):
        a = i / n * 6.283 + seed; q = L * (0.82 + 0.18 * (i * 3 % 4) / 3); up = tilt + 0.35 * (i % 3) / 2; P = lambda t: [x + math.sin(a) * q * t * (1 - 0.25 * up), y + q * (up * 1.5 * t - (0.35 + up) * t * t) , z + math.cos(a) * q * t * (1 - 0.25 * up)]
        out.append(tube(0.006, [P(0), P(0.33), P(0.66), P(1)], c, None, n=2, g=g))
        for j in range(1, 6):
            t = 0.2 + j * 0.155; b = P(t); s = w * (1.2 - abs(t - 0.55)); l = L * 0.34 * (1.15 - t * 0.75)
            for sd in (-1, 1):
                A = a + sd * 0.85; e = [b[0] + math.sin(A) * l, b[1] - l * 0.28, b[2] + math.cos(A) * l]; out.append(leaflet(b, e, s * 0.42, c2 if c2 and j % 2 else c, g))
    return out
# ---- how big a thing really is ----
def corners(p):
    d = p['d']; s = p['s']; a = d[0]; b = d[1] if len(d) > 1 else a; C = range(24); cs = [(math.cos(i * math.pi / 12), math.sin(i * math.pi / 12)) for i in C]
    if s == 'box':
        r = min(p.get('r', 0.04), a / 2, b / 2, d[2] / 2) * (1 - 1 / math.sqrt(3)) if any(p.get('e', [0])) else 0
        return [(x * (a / 2 - r), b / 2 + y * (b / 2 - r), z * (d[2] / 2 - r)) for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)] + [(a / 2 * x, b / 2 + b / 2 * y, d[2] / 2 * z) for x, y, z in ((1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1))]
    if s in ('cyl', 'cone'): t = d[2] if len(d) > 2 else (0 if s == 'cone' else a); return [(x * a, 0, z * a) for x, z in cs] + [(x * t, b, z * t) for x, z in cs]
    if s in ('ball', 'dome', 'cap'):
        c = d[2] if len(d) > 2 else a; up = b if s == 'ball' else 0
        if s == 'cap': return [(x * a, y, z * a) for x, z in cs for y in (a, b - a)] + [(0, 0, 0), (0, b, 0)]
        out = []
        for i in range(13):
            t = math.radians((d[3] if s == 'dome' and len(d) > 3 else 90 if s == 'dome' else 180) * i / 12); out += [(-x * a * math.sin(t), math.cos(t) * b + up, z * c * math.sin(t)) for x, z in cs]
        return out
    if s == 'torus': n = 24; A = math.radians(d[2] if len(d) > 2 else 360); return [((a + b * x) * math.cos(A * i / n), (a + b * x) * math.sin(A * i / n), b * z) for i in range(n + 1) for x, z in cs]
    if s == 'lathe': return [(x * q[0], q[1], z * q[0]) for q in p['pts'] for x, z in cs]
    if s == 'flat': t = d[2] / 2 / (1.5 if p.get('n') else 1); q = 0 if p.get('n') else 0.03; hi = {'heart': 0.45}.get(p['shape'], 0.5); lo = 0 if p['shape'] == 'half' else -hi - q; return [(x * a * (0.5 + q), y * b, z * t) for x in (-1, 1) for y in (lo, hi + q) for z in (-1, 1)]
    if s == 'tube': return [(q[0] + x * a, q[1] + y * a, q[2] + z * a) for q in p['pts'] for x in (-1, 0, 1) for y in (-1, 0, 1) for z in (-1, 0, 1) if x * x + y * y + z * z == 1]
    return [(0, 0, 0)]
def spots(p):
    D = math.pi / 180; out = []; sc = p.get('sc', [1, 1, 1]); ex, ey, ez = [v * D for v in p.get('e', [0, 0, 0])]; s = p['s']; d = p['d']; mid = (d[1] if len(d) > 1 else d[0]) if s == 'ball' else d[1] / 2 if s in ('box', 'cyl', 'cone', 'cap') else 0
    if not (ex or ey or ez): mid = 0
    at = p.get('p', [0, 0, 0])
    for x, y, z in corners(p):
        x *= sc[0]; y = y * sc[1] - mid; z *= sc[2]
        x, y = x * math.cos(ez) - y * math.sin(ez), x * math.sin(ez) + y * math.cos(ez); y, z = y * math.cos(ex) - z * math.sin(ex), y * math.sin(ex) + z * math.cos(ex); x, z = x * math.cos(ey) + z * math.sin(ey), -x * math.sin(ey) + z * math.cos(ey)
        out.append((x + at[0], y + mid + at[1], z + at[2]))
    if p.get('ring'): out = [(x * math.cos(a) + z * math.sin(a), y, -x * math.sin(a) + z * math.cos(a)) for i in range(p['ring']) for a in [i / p['ring'] * 2 * math.pi] for x, y, z in out]
    if p.get('rep'): n, a, b, c = p['rep']; out = [(x + a * i, y + b * i, z + c * i) for i in (0, n - 1) for x, y, z in out]
    m = p.get('mir')
    if m and m != 'z': out += [(-x, y, z) for x, y, z in out]
    if m and m != 'x': out += [(x, y, -z) for x, y, z in out]
    return out
def drawers(w, h, x, y, z, nx, ny, c='c', f='woodx', knob='d', kf='metal', gap=0.012, kr=0.014, bar=0, t=0.022):
    """Drawer fronts in a grid, with a knob or a bar each."""
    out = []; W1 = w / nx; H1 = h / ny
    for i in range(nx):
        for j in range(ny):
            u = x - w / 2 + W1 * (i + 0.5); v = y + H1 * j; out.append(box(W1 - gap, H1 - gap, t, u, v + gap / 2, z, c, f, r=0.004))
            if knob: out.append(box(bar, 0.012, 0.022, u, v + H1 * 0.62, z + t / 2 + 0.01, knob, kf, r=0.004) if bar else ball(kr, kr, kr, u, v + H1 * 0.5 - kr, z + t / 2 + 0.008, knob, kf))
    return out
def fire(w, y, z, n=5, h=0.2):
    """Logs and flames."""
    out = [cyl(0.035, w * 0.8, 0, y - w * 0.4 + 0.035, z - 0.03, '#5b4236', 'woodx', n=8, e=[0, 0, 90]), cyl(0.03, w * 0.66, 0.02, y - w * 0.33 + 0.085, z, '#6a4c3c', 'woodx', n=8, e=[0, 12, 84])]
    for i in range(n):
        k = 1 - abs(i - (n - 1) / 2) / n; u = (i - (n - 1) / 2) * w * 0.74 / n
        out += glow([flat('leaf', 0.1 * k + 0.05, h * (k + 0.35), 0.02, u, y + 0.05 + h * (k + 0.35) / 2, z + 0.03, '#ff9d3e', n=4), flat('leaf', 0.05 * k + 0.02, h * k * 0.8, 0.02, u, y + 0.05 + h * k * 0.4, z + 0.045, '#ffe08a', n=4)])
    return out
def frame(w, h, c='b', f='woody', t=0.022, d=0.035, paper='d', pf='linen'):
    """A picture frame with a paper mount; the picture goes at z 0.015 and up."""
    fx = 'woodx' if f == 'woody' else f
    return [box(w, h, 0.012, 0, -h / 2, 0.006, paper, pf, r=0), [box(t, h, d, s * (w / 2 - t / 2), -h / 2, d / 2, c, f, r=0.003) for s in (-1, 1)], box(w, t, d, 0, h / 2 - t, d / 2, c, fx, r=0.003), box(w, t, d, 0, -h / 2, d / 2, c, fx, r=0.003)]
def level(l):
    """All parts in one list, however they were nested."""
    return [q for p in l for q in (level(p) if isinstance(p, list) else [p])]
# ---- the list ----
class Shelf:
    """Collects the things of one style and writes items-mag-<style>.json."""
    def __init__(self, style, cols): self.style = style; self.cols = cols; self.items = []
    def add(self, id, name, cat, parts, tap, place='floor', styles='', cols=None, back=False, **k):
        flat_parts = level(parts)
        q = [s for p in flat_parts if p.get('g') != 'halo' for s in spots(p)]; x = max(abs(v[0]) for v in q); lo = min(v[1] for v in q); hi = max(v[1] for v in q); z0 = min(v[2] for v in q); z1 = max(v[2] for v in q)
        if place == 'wall': size = [x * 2, 2 * max(-lo, hi), z1]
        elif place == 'hang': size = [x * 2, -lo, 2 * max(-z0, z1)]
        else: size = [x * 2, hi, 2 * max(-z0, z1)]
        off = abs(z0 + z1) / 2; warn = []
        if place in ('floor', 'small') and off > 0.03: warn.append(f'{off:.2f} off the middle in z ({z0:.2f} to {z1:.2f})')
        if place in ('floor', 'small', 'rug') and abs(lo) > 0.012: warn.append(f'lowest point at {lo:.3f}')
        if place == 'wall' and z0 < -0.012: warn.append(f'{z0:.3f} inside the wall')
        if place == 'wall' and abs(lo + hi) > 0.06: warn.append(f'not centered: {lo:.2f} to {hi:.2f}')
        for w in warn: print(f'  {id}: {w}')
        s = [self.style] + styles.split(); d = {'id': id, 'name': name, 'cat': cat, 'styles': s, 'place': place, 'size': [round(math.ceil(v * 100 - 0.3) / 100, 2) for v in size], 'cols': (self.cols + cols if cols and cols[0] == '-' else cols) or self.cols, 'tap': tap}
        if back: d['back'] = True
        d.update({a: v for a, v in k.items() if v is not None}); d['parts'] = flat_parts; self.items.append(d)
    def write(self):
        f = os.path.join(ROOT, 'src/data', f'items-mag-{self.style}.json')
        with open(f, 'w') as o: o.write('[\n' + ',\n'.join(json.dumps(d, separators=(',', ':')) for d in self.items) + '\n]\n')
        print(self.style, len(self.items), 'things')
