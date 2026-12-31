"""Sews every garment onto the resting body of doll.py and writes public/doll/<id>.bin.
usage: python3 tools/clothes.py [id …]     (after tools/doll.py). Names, prices and colours live in src/data/clothes.json."""
import sys; sys.dont_write_bytecode = True       # keep the folder clean
import json, zlib, numpy as np
from multiprocessing import Pool
from scipy.spatial import cKDTree
from doll import *
P = {k: i for i, k in enumerate(['plain', 'denim', 'knit', 'rib', 'stripe', 'dots', 'gingham', 'flowers', 'wool', 'sequin', 'cable', 'plaid', 'straw', 'lens',
    'satin', 'leather', 'tweed', 'pinstripe', 'leopard', 'corduroy', 'argyle', 'tiedye', 'breton', 'ditsy', 'windowpane', 'crochet', 'colorblock', 'marble',
    'fairisle', 'houndstooth', 'paisley', 'zebra', 'bloom', 'velvet', 'brush', 'metallic', 'lemons', 'tiles', 'linen', 'light', 'blossom', 'brocade', 'hemp', 'blossom sleeve', 'hemp sleeve', 'batik'])}
WHITE, GOLD, DARK, SILVER = 8, 9, 10, 11       # colours that are the same whatever is chosen
G = {}
def garment(id, layer, hat=None):
    def add(f): G[id] = (f, layer, hat); return f
    return add
def folds(p, c, ax, amp, freq, fall):
    q = mir(p); d = q - c; a = d @ unit(ax); an = np.arctan2(d[:, 0], d[:, 2] + .15); return amp * np.sin(a * freq + 1.3 * np.sin(an * 2 + a * 20)) * np.exp(-(np.linalg.norm(d, axis=1) / fall) ** 2)
def sleeve(p, rs, end, drop=0., k=.008):
    """A sleeve along her arm. rs: (how far along, radius)."""
    q = mir(p); s = (q - SH) @ ARM; c = np.clip(s, 0, 9); d = np.linalg.norm(q - SH - c[:, None] * ARM + V(0, drop, 0) * ss(0, .2, s)[:, None], axis=1) - prof(s, rs)[:, 0]; return smax(d, s - end, k)
def neck(p, r=.070, y=1.0, z=.022, h=.09, rz=None): return ell(p, V(0, y, z), V(r, h, rz or r))
def shape2d(kind, n=20):
    a = np.linspace(0, 2 * np.pi, n, endpoint=False)
    if kind == 'star': f = np.abs(((a / (2 * np.pi / 5)) % 1) - .5) * 2; r = .5 + .5 * f ** 1.4; return np.stack([np.sin(a) * r, np.cos(a) * r], 1)
    if kind == 'heart': return np.stack([16 * np.sin(a) ** 3, 13 * np.cos(a) - 5 * np.cos(2 * a) - 2 * np.cos(3 * a) - np.cos(4 * a) + 2], 1) / 16
    if kind == 'flower': r = .72 + .28 * np.cos(5 * a); return np.stack([np.sin(a) * r, np.cos(a) * r], 1)
    if kind == 'kanga': x, y = np.sign(np.cos(a)) * np.abs(np.cos(a)) ** .30, np.sign(np.sin(a)) * np.abs(np.sin(a)) ** .30; return np.stack([x * (1 - .40 * ss(-.1, 1., y)), y], 1)
    if kind == 'pocket': x, y = np.cos(a), np.sin(a); return np.stack([np.sign(x) * np.abs(x) ** .35, np.where(y < 0, y * (1.25 - .25 * np.abs(x)), np.abs(y) ** .3 * .9)], 1)
    return np.stack([np.sin(a), np.cos(a)], 1)
def patch(f, kind, c, size, lift=.004, n=20, back=False, half=False, **kw):
    """A little raised shape lying on the surface: stars, buttons, pockets."""
    if FINE: n *= 2
    s = shape2d(kind, n) * np.array(size); sg = -1 if back else 1; rings = [(1.06, -.003), (1., lift * .8), (.82, lift), (.0, lift * 1.15)]; vs = []
    for k, l in rings: q = np.c_[s * k + np.array(c)[None], np.zeros(n)]; vs.append(onto(f, q, 2, .3 * sg, l, -sg))
    v = np.concatenate(vs); nn = grad(f, v); ce = np.concatenate([vs[2] - vs[2].mean(0)] * 4); ce -= (ce * nn).sum(1)[:, None] * nn; m = np.r_[np.full(n, .9), np.full(n, .6), np.full(n, .08), np.zeros(n)][:, None]; nn = unit(nn * (1 - m * .5) + unit(ce) * m)
    i, j = np.meshgrid(np.arange(3), np.arange(n), indexing='ij'); j2 = (j + 1) % n; a, b, cc, d = i * n + j, i * n + j2, (i + 1) * n + j, (i + 1) * n + j2; t = np.concatenate([np.stack([a, cc, b], -1).reshape(-1, 3), np.stack([b, cc, d], -1).reshape(-1, 3)]); t = t[~((t >= 3 * n).sum(1) > 1)]
    fn = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]])
    if (fn * nn[t[:, 0]]).sum() < 0: t = t[:, ::-1]
    return finish(v, nn, t, half, **kw)
def band(c, ax, ra, rb, h, n=28, puff=.004, rows=5, **kw):
    """A knitted band: cuffs, hems and collars. Gives the mesh and its volume."""
    if FINE: n = n * 2; rows = rows * 2 - 1
    ax = unit(ax); e1 = unit(np.cross(ax, [0, 0, 1.])); e2 = np.cross(ax, e1); a = np.linspace(0, 2 * np.pi, n, endpoint=False); half = kw.pop('half', c[0] > .02); u = np.linspace(-1, 1, rows + 2); R = []
    for x in np.r_[-1, u[1:-1], 1]: o = -.007 if abs(x) == 1 else puff * (1 - x * x) - .0015; R.append(c + ax * h * x + e1 * ((ra + o) * np.cos(a))[:, None] + e2 * ((rb + o) * np.sin(a))[:, None])
    v, nr, t = loft(R)
    def f(p): d = (mir(p) if c[0] > .02 else p) - c; q = d @ ax; r = np.hypot(d @ e1 / ra, d @ e2 / rb); return smax((r - 1) * min(ra, rb), np.abs(q) - h, .004)
    return finish(v, nr, t, half, **{'pat': P['rib'], 'tint': .97, **kw}), f
def cuff(s=.372, r=.046, h=.021, **kw): return band(SH + ARM * s, ARM, r, r, h, 16, rows=3, **kw)

# ---------- the start outfit ----------
HT = [(.40, .144, .112, 0), (.55, .145, .113, 0), (.66, .134, .105, 0), (.80, .130, .102, 0), (.90, .124, .094, -.003), (.955, .088, .068, -.008), (.975, .074, .062, -.012), (.996, .032, .032, -.016), (1.2, .026, .026, -.016)]
@garment('star-hoodie', 5)
def g():
    def main(p):
        d = smin(tube(p, HT, 2.3), sleeve(p, [(-.03, .057), (.18, .060), (.30, .058), (.36, .046)], .362), .03)
        d = d + folds(p, V(.225, .80, .03), V(.6, 1, 0), .0030, 75, .06) + folds(p, V(.10, .84, .07), V(-.8, 1, 0), .0020, 70, .06); d = d - .006 * np.exp(-((p[:, 1] - .545) / .024) ** 2) * (np.abs(p[:, 0]) < .17)
        d = smax(d, -neck(p, .078, 1.045, .030, .110, .085), .012); return smax(d, .512 - p[:, 1], .008)
    def hood(p):
        a = np.arctan2(p[:, 0], p[:, 2] + .012); r = np.hypot(p[:, 0] * .92, p[:, 2] + .012); f = (1 - np.cos(a)) / 2; yc = .962 + .050 * f ** .7; rc = .088 + .020 * f; w = .025 + .016 * f; hh = .036 + .012 * f
        d = np.sqrt(((r - rc) / w) ** 2 + ((p[:, 1] - yc - .55 * (r - rc)) / hh) ** 2); d = (d - 1) * np.minimum(w, hh); d = smin(d, ell(p, V(0, .950, -.128), V(.118, .085, .062)), .03)
        d = smax(d, -smax(np.abs(p[:, 0]) - .006 - .95 * np.clip(p[:, 1] - .925, 0, 1), -p[:, 2], .006), .010); return smax(d, -cap(p, V(0, .92, .004), V(0, 1.15, .004), .064), .010)
    hp, hem = band(V(0, .517, 0), V(0, 1, 0), .150, .117, .030, 36); cp, cf = cuff()
    ps = [light(part(main, [0, .49, -.16], [.45, 1.05, .20], .0046, 1900), .512), part(hood, [0, .85, -.21], [.18, 1.09, .16], .0046, 800, mode='chest', tint=1., lift=3), hp, cp, patch(main, 'star', (.072, .868), .026, zone=1, n=20), dict(patch(main, 'kanga', (0, .592), (.104, .050), .0065, n=28), floor=.75)]
    both = lambda p: np.minimum(main(p), hood(p)); u = np.linspace(0, 1, 12)
    q = onto(both, np.stack([(.036 + .003 * u + .002 * np.sin(u * 4)), .945 - .135 * u, u * 0], 1), lift=.004); q[:, 2] = gaussian_filter1d(q[:, 2], 1.2, mode='nearest'); ps += [ribbon(q, .0062, .0055, half=True, zone=WHITE), ribbon([q[-1] + V(0, .004, 0), q[-1] - V(0, .006, 0), q[-1] - V(0, .016, 0)], [.0070, .0074, .0066], [.0070, .0074, .0066], half=True, zone=GOLD, gloss=.5)]
    return ps, lambda p: np.minimum(main(p), np.minimum(hem(p), cf(p)))
def jeanlegs(p, L, R, bottom, waist=(.134, .060, .098)):
    q = mir(p); d = smin(smin(ell(p, V(0, .490, -.002), V(*waist)), chain(q, L, R, .035), .022), smax(smax(tube(p, fit(.012), 2.1), p[:, 1] - .598, .005), .50 - p[:, 1], .01), .015); return smax(d, bottom - p[:, 1], .006)
@garment('cuffed-jeans', 3)
def g():
    L = [V(.080, .470, -.002), V(.092, .310, .008), V(.099, .172, 0)]
    f = lambda p: jeanlegs(p, L, [.071, .061, .058], .168) + folds(p, L[1] + V(0, -.012, .02), V(.15, 1, 0), .0024, 80, .06) + folds(p, L[2] + V(0, .055, 0), V(.1, 1, 0), .0030, 80, .06)
    def cuff(p): d = mir(p) - L[2] - V(0, .012, 0); r = np.hypot(d[:, 0], d[:, 2]); an = np.arctan2(d[:, 0], d[:, 2]); return smax(r - .0712 - .0012 * np.sin(an * 5), np.abs(d[:, 1]) - .028 - .0015 * np.sin(an * 3), .006)
    fade = lambda v, n: 1 + .30 * np.exp(-(((v[:, 0] - .09) / .045) ** 2 + ((v[:, 1] - .32) / .10) ** 2)) * (v[:, 2] > 0)
    return [part(f, [0, .14, -.14], [.20, .60, .14], .0046, 1500, pat=P['denim'], tint=fade), part(cuff, L[2] - .10, L[2] + .10, .004, 380, zone=1, pat=P['denim'])], lambda p: np.minimum(f(p), cuff(p))
SC = 1.24; foot = lambda p: smin(ell(p, V(0, .046, .058), V(.047, .040, .066)), smin(ell(p, V(0, .056, -.018), V(.041, .052, .050)), cap(p, V(0, .06, -.018), V(0, .125, -.020), .039, .040), .02), .035)
def outline(p, g=0): return smin(ell(p * V(1, 0, 1), V(0, 0, .056), V(.053 + g, 1, .072 + g)), ell(p * V(1, 0, 1), V(0, 0, -.022), V(.044 + g, 1, .050 + g)), .04)
shoe = lambda f: (lambda p: SC * f(toFoot(mir(p)) / SC))        # from the shoe's own space to hers
fromShoe = lambda q: (q * SC) @ FM.T + FC
SLO, SHI = V(.02, -.01, -.13), V(.21, .26, .20)
def laces(n=4, z0=.024, dz=.017, bow=True, zone=1):
    ps = []
    for i in range(n): x = np.linspace(-.022, .022, 6); q = onto(foot, np.stack([x, x * 0, np.full(6, z0 + i * dz)], 1), 1, .16, .0025); ps.append(ribbon(fromShoe(q), .0036 * SC, .0030 * SC, 5, up=lambda p: V(0, 1, .2), half=True, mode='foot', zone=zone))
    if bow:
        for sg in (-1, 1): u = np.linspace(0, 2 * np.pi, 9); b = np.stack([sg * (.011 - .011 * np.cos(u)), .092 + .006 * np.sin(u) - .002 * np.abs(np.cos(u)), .030 + .006 * np.sin(u)], 1); ps.append(ribbon(fromShoe(b), .0026 * SC, .0026 * SC, 4, half=True, mode='foot', zone=zone))
    return ps
def loft(rings, cap0=True, cap1=True):
    """Joins closed rings of points, lowest first."""
    m, n = len(rings), len(rings[0]); v = np.concatenate(rings); i, j = np.meshgrid(np.arange(m - 1), np.arange(n), indexing='ij'); j2 = (j + 1) % n; A, B, C, D = i * n + j, i * n + j2, (i + 1) * n + j, (i + 1) * n + j2
    t = np.concatenate([np.stack([A, B, C], -1).reshape(-1, 3), np.stack([B, D, C], -1).reshape(-1, 3)] + ([np.array([[0, k + 1, k] for k in range(1, n - 1)])] if cap0 else []) + ([np.array([[(m - 1) * n, (m - 1) * n + k, (m - 1) * n + k + 1] for k in range(1, n - 1)])] if cap1 else []))
    tm = trimesh.Trimesh(v, t, process=False); nr = np.array(tm.vertex_normals)
    if ((v - v.mean(0)) * nr).sum() < 0: nr = -nr; t = t[:, ::-1]
    return v, nr, t
def trace(f, n=30, r=.2):
    """The outline of a flat shape around the origin."""
    a = np.linspace(0, 2 * np.pi, 720, endpoint=False); d = np.stack([np.sin(a), a * 0, np.cos(a)], 1); lo, hi = np.zeros(720), np.full(720, r)
    for _ in range(26): m = (lo + hi) / 2; ins = f(d * m[:, None]) < 0; lo, hi = np.where(ins, m, lo), np.where(ins, hi, m)
    n = n * 2 if FINE else n; q = d * lo[:, None]; s = np.r_[0, np.cumsum(np.linalg.norm(np.roll(q, -1, 0) - q, axis=1))]; u = np.linspace(0, s[-1], n, endpoint=False); q = np.r_[q, q[:1]]; return np.stack([np.interp(u, s, q[:, i]) for i in range(3)], 1)
def sole(top=.031, g=0., zone=WHITE, heel=0., lines=True, **kw):
    """A smooth rubber sole. heel: how much higher the back is."""
    o = trace(lambda p: outline(p, g)); nn = unit(np.cross(np.roll(o, -1, 0) - np.roll(o, 1, 0), V(0, 1., 0))); nn *= np.sign((nn * (o - o.mean(0))).sum(1))[:, None]; lift = heel * ss(.03, -.03, o[:, 2])
    R = [(0, -.007), (.0035, -.0015), (.40 * top, .0), (.55 * top, .0012 if lines else 0), (.90 * top, .0), (top, -.0045)]; rings = [o + nn * i + V(0, 1, 0) * (y * (1 + lift / top))[:, None] for y, i in [(np.full(len(o), y), i) for y, i in R]]
    if heel: rings[0][:, 1] = 0; rings[1][:, 1] = .0035
    v, nr, t = loft(rings); p = finish(fromShoe(v), nr @ FM.T, t, True, mode='foot', zone=zone, gloss=.15, **kw); p['floor'] = .5; return p, shoe(lambda p: smax(outline(p, g), np.abs(p[:, 1] - top / 2) - top / 2 - heel * ss(.03, -.03, p[:, 2]), .004))
@garment('high-tops', 2)
def g():
    up = lambda p, e=0: smax(smax(foot(p) - e, .018 - p[:, 1], .004), p[:, 1] - .096 - .10 * (p[:, 2] + .02), .006); toe = lambda p: smax(up(p, .0034), .088 - p[:, 2], .002); tong = lambda p: smax(smax(up(p, .0030), np.abs(p[:, 0]) - .016, .002), np.maximum(np.maximum(p[:, 2] - .086, .004 - p[:, 2]), .045 - p[:, 1]), .002); so, s = sole()
    return [part(shoe(up), SLO, SHI, .0048, 760, mode='foot', gloss=.12), part(shoe(toe), SLO, SHI, .0040, 260, mode='foot', zone=1, gloss=.12), part(shoe(tong), SLO, SHI, .0036, 170, mode='foot', zone=1, gloss=.1, tint=.97), so] + laces(), lambda p: np.minimum(shoe(up)(p), s(p))


# ---------- helpers for the rest ----------
def fit(t, *more):
    """Her own shape plus some ease; `more` replaces heights."""
    d = {y: (x + t, z + t, c) for y, x, z, c in TORSO if y < .95}; d.update({.955: (.078 + t, .056 + t, -.011), .974: (.066 + t, .055 + t, -.014), .996: (.032, .032, -.016), 1.2: (.026, .026, -.016)}); ys = [m[0] for m in more]; d = {y: v for y, v in d.items() if not ys or not min(ys) <= y <= max(ys)}; d.update({m[0]: m[1:] for m in more}); return [(y, *v) for y, v in sorted(d.items())]
def around(f, off, th, region, k=.004):
    """A band of cloth lying on another one."""
    return lambda p: smax(np.abs(f(p) - off) - th, region(p), k)
def waves(p, n, a0, a1, y0, y1): return np.cos(n * np.arctan2(p[:, 0], p[:, 2])) * (a0 + (a1 - a0) * ss(y0, y1, p[:, 1]))
def bowf(q, flat=.55, tails=True):
    """A soft bow about one unit wide each way, in its own space."""
    m = mir(q); d = np.minimum(ell(m, V(.50, .10, 0), V(.46, .34, .22)), cap(m, V(.10, 0, 0), V(.40, .06, 0), .13, .20)); d = smax(d, -ell(m, V(.60, .10, .22), V(.24, .16, .12)), .05); d = np.minimum(d, ell(m, V(0, .01, .05), V(.15, .18, .19)))
    if tails: d = np.minimum(d, cap(m * V(1, 1, 1 / flat), V(.08, -.10, -.05), V(.32, -.78, -.05), .10, .16) * .8)
    return d
def bow(c, size, face=(0, 0, 1), up=(0, 1, 0), faces=420, tails=True, half=False, **kw):
    z = unit(V(*face)); x = unit(np.cross(V(*up), z)); y = np.cross(z, x); B = np.stack([x, y, z], 1); c = V(*c); return part(lambda p: size * bowf(((p - c) @ B) / size, tails=tails), c - size * 1.12, c + size * 1.12, size * .055, faces, half=half, floor=.45, **kw)
def buttons(f, ys, x=0., r=.0095, zone=GOLD, half=False, **kw): return [patch(f, 'round', (x, y), r, .0055, 9, zone=zone, gloss=.5, half=half, **kw) for y in ys]
TOPLO, TOPHI = [0, .36, -.20], [.45, 1.08, .22]
def topf(P, rs, end, hem, nk=None, k=.028, n=2.2):
    def raw(p):
        d = smin(tube(p, P, n), torso(p) - .0085 + .05 * ss(.945, .985, p[:, 1]), .012)
        if rs: d = smin(d, sleeve(p, rs, end), k)
        return d
    def f(p):
        d = smax(raw(p), p[:, 1] - (nk[1] + .012 if nk else 1.03), .003); d = smax(d, -neck(p, *nk), .008) if nk else d; return smax(d, hem - p[:, 1], .007)
    f.raw = raw; return f
def neckrib(f, nk, w=.010, th=.0065):
    """A soft edge around a neckline."""
    a = np.linspace(0, 2 * np.pi, 28, endpoint=False); c = V(0, 0, nk[2]); d = np.stack([np.sin(a), a * 0, np.cos(a)], 1); q = c + d * .075 + V(0, .95, 0); hole = lambda p: smin(neck(p, *nk), cap(p, V(0, .85, -.016), V(0, 1.15, -.016), .0485), .006)
    for _ in range(80):
        for g in (f.raw, hole): q = q - grad(g, q) * np.clip(g(q), -.02, .02)[:, None] * .8
        r = ((q - c) * d).sum(1).clip(.02, .2); q = np.c_[d[:, 0] * r, q[:, 1], d[:, 2] * r + nk[2]]
    for _ in range(2): q = (q + (np.roll(q, 1, 0) + np.roll(q, -1, 0)) * .5) / 2
    return ribbon(q, w, th, 6, closed=True, up=lambda p: unit(grad(f.raw, p) - .5 * grad(hole, p)), floor=.3, tint=.95)
GROOVE = lambda p: .005 * np.exp(-(p[:, 0] / .005) ** 2) * (p[:, 2] > 0)
BACK = lambda p, y=1.0, h=.12: ell(p, V(0, y, -.075), V(.078, h, .060))
light = lambda p, y, k=.80: dict(p, floor=k * ss(y + .11, y + .05, p['v'][:, 1]))       # keeps the dark under a hem from creeping up the cloth
TEE = [(-.03, .054), (.05, .054), (.12, .058)]
def crumple(p): return folds(p, V(.10, .84, .07), V(-.8, 1, 0), .0018, 70, .06) + folds(p, V(.07, .56, .08), V(.35, 1, 0), .0018, 65, .08)

# ---------- tops ----------
def rim(f, y, h=.010, puff=.0040, n=36, rows=3, **kw):
    """A neat turned hem that follows a garment's own outline at one height. f: its shape without the cut at the bottom."""
    R = []
    if FINE: rows = 5
    for x in np.r_[-1, np.linspace(-1, 1, rows + 2)[1:-1], 1]:
        o = trace(lambda p: f(p + V(0, y + h * x, 0)), n, .32); nn = unit(np.cross(np.roll(o, -1, 0) - np.roll(o, 1, 0), V(0, 1., 0))); nn *= np.sign((nn * o).sum(1))[:, None]; R.append(o + V(0, y + h * x, 0) + nn * (-.006 if abs(x) == 1 else puff * (1 - x * x) + .0022))
    v, nr, t = loft(R); return finish(v, nr, t, False, **{'tint': .97, **kw})
def tee(P_, rs, end, hem, nk, pat, faces=1500, zone2=1, extra=None, trim=0, **kw):
    f0 = topf(P_, rs, end, hem, nk); f = lambda p: f0(p) + crumple(p); ps = [part((lambda p: smax(f(p), hem + .006 - p[:, 1], .003)) if hem < .56 else f, TOPLO, TOPHI, .0048, faces, pat=pat, zone2=zone2, **kw), neckrib(f0, nk)]; ps[0] = light(ps[0], hem); ps[1]['zone'] = trim
    if hem < .56: ps.append(rim(f0.raw, hem + .001, zone=trim, zone2=zone2, loose=kw.get('loose', 0.), mode=kw.get('mode', 'body')))
    if end < .3: ps.append(cuff(end - .002, prof(np.array([end]), rs)[0][0] + .0015, .009, pat=0, zone=trim, puff=.0025)[0])
    return ps + (extra(f) if extra else []), lambda p: np.minimum(f(p), smax(smax(f0.raw(p) - .003, hem - .022 - p[:, 1], .004), p[:, 1] - hem - .02, .004))
TNK = (.066, 1.0, .020, .072, .066); LOOSE = fit(.012, (.42, .140, .115, 0), (.52, .137, .110, 0), (.58, .126, .099, 0), (.65, .114, .091, .001), (.72, .112, .089, .001))
@garment('plain-tee', 5)
def g(): return tee(LOOSE, TEE, .125, .485, TNK, P['plain'], extra=lambda f: [patch(f, 'heart', (.060, .855), .017, .003, 20, zone=1)])
@garment('stripe-tee', 5)
def g():
    ps, f = tee(LOOSE, [(-.03, .054), (.18, .052), (.31, .046)], .325, .485, (.074, 1.0, .018, .060, .068), P['stripe'], trim=1); return ps, f
@garment('sport-tee', 5)
def g():
    ps, f = tee(fit(.010, (.42, .126, .100, 0), (.55, .124, .096, 0), (.60, .118, .092, 0)), TEE, .10, .573, TNK, P['plain'], trim=1); a, h = band(V(0, .577, 0), V(0, 1, 0), .1245, .097, .012, 32, zone=1, pat=0); return ps + [a, patch(f, 'star', (0, .83), .030, .003, 20, zone=1)], lambda p: np.minimum(f(p), h(p))
@garment('cardigan-set', 5)
def g():
    inner = topf(fit(.011, (.42, .128, .100, 0), (.58, .124, .096, 0)), None, 0, .565, TNK); inner0 = inner; inner = lambda p: smax(inner0(p), np.maximum(np.abs(p[:, 0]) - .088, -.01 - p[:, 2]), .006); inner.raw = inner0.raw; KP = fit(.026, (.42, .150, .118, 0), (.58, .144, .112, 0), (.65, .134, .106, 0), (.72, .130, .102, 0)); rs = [(-.03, .062), (.10, .064), (.28, .064), (.35, .050)]
    gap = lambda p: smax(np.abs(p[:, 0]) - .034 - .035 * ss(.74, .95, p[:, 1]), -p[:, 2], .01); f = lambda p: smax(topf(KP, rs, .352, .585)(p) + crumple(p) * .6, -np.minimum(gap(p), neck(p, .066, 1.0, .01, .070, .066)), .010); hp, h = band(V(0, .592, 0), V(0, 1, 0), .146, .114, .022, 34, tint=lambda v, n: .97); cp, cf = cuff(.366, .043, .022); hem = lambda p: smax(h(p), -gap(p), .006)
    hp = part(hem, [0, .56, -.13], [.17, .62, .13], .0042, 260, pat=P['rib'], tint=.97); return [part(inner, TOPLO, TOPHI, .0050, 600, zone=1, floor=.6, soft=3), dict(neckrib(inner, TNK, .008, .005), zone=1, floor=.6), part(f, TOPLO, TOPHI, .0050, 1500, pat=P['cable']), hp, cp] + buttons(f, [.62, .69, .76], .052, .0085, 1), lambda p: np.minimum(np.minimum(f(p), inner(p)), np.minimum(h(p), cf(p)))
@garment('cozy-sweater', 5, None)
def g():
    f0 = topf(fit(.026, (.42, .160, .126, 0), (.55, .158, .124, 0), (.65, .148, .114, 0), (.72, .142, .108, 0), (.79, .138, .108, 0)), [(-.03, .062), (.15, .068), (.30, .068), (.36, .050)], .362, .512, (.060, 1.03, .010, .070, .060), .034); f = lambda p: f0(p) + crumple(p); hp, h = band(V(0, .515, 0), V(0, 1, 0), .152, .119, .026, 36); cp, cf = cuff(.374, .046, .022)
    col = band(V(0, .968, -.008), V(0, 1, .12), .068, .062, .030, 26, .010)[0]; return [part(f, TOPLO, TOPHI, .0050, 1700, pat=P['cable'], gloss=.02), hp, cp, col], lambda p: np.minimum(f(p), np.minimum(h(p), cf(p)))
@garment('bow-blouse', 1)
def g():
    f0 = topf(fit(.013), [(-.03, .058), (.07, .068), (.22, .064), (.34, .050)], .345, .43, (.058, 1.01, .008, .060, .056)); f = lambda p: f0(p) + crumple(p) + .0022 * waves(p, 9, 1, 1, 0, 1) * ss(.86, .93, p[:, 1]) * (np.abs(p[:, 0]) < .09); cp, cf = cuff(.360, .037, .020, pat=0, puff=.002)
    ring_ = band(V(0, .962, -.008), V(0, 1, .10), .060, .055, .014, 24, .004, 3, zone=1, pat=0)[0]; z = onto(f0, [[0, .925, 0]])[0]; return [part(f, TOPLO, TOPHI, .0050, 1500), cp, ring_, bow(z + V(0, 0, .014), .062, (0, .12, 1), zone=1, half=True, faces=300)] + buttons(f, [.80, .73, .66], 0, .0065, WHITE), lambda p: np.minimum(f(p), cf(p))
@garment('puff-top', 1)
def g():
    f0 = topf(fit(.010), [(-.03, .056), (.05, .072), (.10, .066), (.125, .048)], .122, .43, (.076, 1.0, .02, .075, .070)); f = lambda p: f0(p) + crumple(p) * .5; cp, cf = cuff(.124, .047, .010, pat=0, zone=0); return [part(f, TOPLO, TOPHI, .0050, 1400, pat=P['gingham']), cp, neckrib(f0, (.076, 1.0, .02, .075, .070))], lambda p: np.minimum(f(p), cf(p))

# ---------- bottoms ----------
LEGLO, LEGHI = [0, .02, -.20], [.27, .66, .20]
def waist(y=.585, t=.014, h=.016, **kw): r = prof(np.array([y]), TORSO)[0]; return band(V(0, y, r[2]), V(0, 1, 0), r[0] + t, r[1] + t, h, 34, .001, 3, **{'pat': 0, 'zone': 0, **kw})
def trousers(L, R, bottom, top=.59, t=.012, k=.022):
    W = fit(t); return lambda p: smax(smax(smin(smax(smin(tube(p, W, 2.1), torso(p) - .008, .01), .445 - p[:, 1], .06), smin(chain(mir(p), L, R, .035), ell(p, V(0, .462, -.002), V(.050, .062, .082)), .02), k), bottom - p[:, 1], .006), p[:, 1] - top, .004)
@garment('wide-trousers', 3)
def g():
    f0 = trousers([V(.074, .480, -.002), V(.094, .300, .002), V(.110, .060, 0)], [.072, .071, .090], .052); f = lambda p: f0(p) + .0022 * np.cos(p[:, 0] * 260) * ss(.45, .1, p[:, 1]); w, wf = waist()
    crease = lambda v, n: 1 - .10 * np.exp(-((np.abs(v[:, 0]) - .094) / .004) ** 2) * (v[:, 2] > 0); return [part(f, LEGLO, LEGHI, .0050, 1500, tint=crease), w] + buttons(wf, [.585], 0, .009, 1), lambda p: np.minimum(f(p), wf(p))
@garment('pleated-skirt', 3)
def g():
    S_ = [(.28, .205, .180, 0), (.42, .168, .142, 0), (.50, .142, .114, 0), (.58, .127, .099, 0), (.62, .118, .092, 0)]; f = lambda p: smax(smax(tube(p, S_, 2.) - .0075 * (np.abs(((np.arctan2(p[:, 0], p[:, 2]) * 24 / 2 / np.pi) % 1) - .5) * 4 - 1) * ss(.60, .42, p[:, 1]), .305 - p[:, 1], .004), p[:, 1] - .60, .004); w, wf = waist(.585, .017, .018)
    return [part(f, [0, .28, -.22], [.24, .63, .22], .0050, 2000, mode='skirt', pat=P['plaid'], loose=lambda v, n: ss(.5, .3, v[:, 1]) * .5), w], lambda p: np.minimum(f(p), wf(p))
@garment('denim-shorts', 3)
def g():
    f = trousers([V(.074, .480, -.002), V(.092, .340, .004)], [.0715, .0665], .368); w, wf = waist(pat=P['denim']); cu, cuf = band(V(.0905, .378, .002), V(0, 1, 0), .0725, .0725, .017, 24, .002, 3, zone=1, pat=P['denim'])
    return [part(f, LEGLO, LEGHI, .0048, 900, pat=P['denim']), cu, w] + buttons(wf, [.585], 0, .009, GOLD) + [patch(f, 'pocket', (.062, .505), (.030, .032), .0035, 20, back=True, half=True, pat=P['denim'])], lambda p: np.minimum(np.minimum(f(p), cuf(p)), wf(p))
@garment('leggings', 1)
def g():
    W = fit(.007); f = lambda p: smax(smax(smin(smax(tube(p, W, 2.1), .455 - p[:, 1], .05), smin(legf(p, .007), ell(p, V(0, .464, -.002), V(.046, .050, .074)), .015), .014), .098 - p[:, 1], .005), p[:, 1] - .60, .004); return [part(f, LEGLO, LEGHI, .0050, 1300, gloss=.12)], f
@garment('track-pants', 3)
def g():
    f0 = trousers([V(.074, .480, -.002), V(.091, .300, .006), V(.098, .130, 0)], [.069, .056, .047], .125); f = lambda p: f0(p) + folds(p, V(.098, .16, 0), V(.1, 1, 0), .003, 80, .07); w, wf = waist(pat=P['rib']); a, af = band(V(.098, .125, -.002), V(0, 1, 0), .042, .044, .018, 20, rows=3); st = around(f, .001, .0035, lambda p: smax(np.abs(p[:, 2]) - .010, .11 - p[:, 0] * 1.05 - .02 * ss(.3, .1, p[:, 1]), .003))
    return [part(f, LEGLO, LEGHI, .0050, 1200), part(st, [.08, .13, -.03], [.19, .58, .03], .0036, 260, zone=1), w, a], lambda p: np.minimum(np.minimum(f(p), wf(p)), af(p))
@garment('ruffle-skirt', 3)
def g():
    S_ = [(.24, .178, .158, 0), (.42, .160, .134, 0), (.50, .143, .115, 0), (.58, .127, .099, 0), (.62, .118, .092, 0)]
    def tier(a, b, e): return lambda p: smax(smax(tube(p, S_, 2.) - e * ss(b, a, p[:, 1]) - .010 * waves(p, 13, 1., .1, a, b), a - p[:, 1], .005), p[:, 1] - b, .01)
    A, B_, C = tier(.235, .36, .030), tier(.335, .48, .022), tier(.44, .60, .014); w, wf = waist(.585, .016, .016); lo = dict(mode='skirt', loose=lambda v, n: ss(.5, .25, v[:, 1]) * .6)
    return [part(A, [0, .20, -.24], [.26, .40, .24], .0055, 800, **lo), part(B_, [0, .31, -.22], [.24, .50, .22], .0055, 750, zone=1, **lo), part(C, [0, .42, -.20], [.22, .62, .20], .0055, 650, **lo), w], lambda p: np.minimum(np.minimum(A(p), B_(p)), np.minimum(C(p), wf(p)))

# ---------- dresses ----------
DR = dict(mode='coat', loose=lambda v, n: ss(.5, .25, v[:, 1]) * .55 * (np.abs(v[:, 0]) < .3))
@garment('party-dress', 5)
def g():
    nk = (.082, 1.0, .02, .125, .075); S_ = [(.29, .240, .215, 0), (.38, .212, .186, 0), (.48, .168, .142, 0), (.56, .130, .102, 0), (.60, .116, .090, 0), (.64, .114, .088, 0)]
    b = topf(fit(.010), None, 0, .596, nk); bod = lambda p: smax(b(p), (np.abs(p[:, 0]) - .096 - .10 * ss(.90, .80, p[:, 1])), .012) ; bod0 = bod; bod = lambda p: smax(bod0(p), -BACK(p), .008)
    sk = lambda p: smax(smax(tube(p, S_, 2.) - .012 * waves(p, 12, 1., .15, .30, .52), .305 - p[:, 1], .005), p[:, 1] - .605, .006); un = lambda p: smax(smax(tube(p, S_, 2.) + .015 - .012 * waves(p, 12, 1., .15, .30, .52), .278 - p[:, 1], .005), p[:, 1] - .36, .006); w, wf = band(V(0, .602, .001), V(0, 1, 0), .1235, .0965, .017, 32, .002, 3, zone=1, pat=0)
    return [part(bod, TOPLO, TOPHI, .0048, 800, pat=P['sequin'], gloss=.6), part(sk, [0, .27, -.26], [.28, .63, .26], .0055, 1500, **DR), part(un, [0, .25, -.26], [.28, .38, .26], .0055, 600, zone=1, **DR), w, bow(V(0, .605, -.118), .085, (0, 0, -1), zone=1, half=True, faces=300)], lambda p: np.minimum(np.minimum(bod(p), sk(p)), wf(p))
@garment('sundress', 5)
def g():
    S_ = [(.27, .205, .180, 0), (.42, .165, .138, 0), (.52, .135, .106, 0), (.60, .110, .086, 0), (.66, .110, .087, .001)]; b = topf(fit(.010), None, 0, .612, (.088, 1.0, .02, .130, .080)); bod = lambda p: smax(b(p), smax(np.abs(p[:, 0]) - .080 - .08 * ss(.90, .80, p[:, 1]), p[:, 1] - 1.0, .004), .010); bod0 = bod; bod = lambda p: smax(bod0(p), -BACK(p), .008)
    sk = lambda p: smax(smax(tube(p, S_, 2.) - .007 * waves(p, 13, 1., .1, .28, .56), .335 - p[:, 1], .005), p[:, 1] - .62, .006); ru = lambda p: smax(smax(tube(p, S_, 2.) - .010 - .011 * waves(p, 17, 1., .3, .27, .36), .275 - p[:, 1], .005), p[:, 1] - .350, .008); w, wf = band(V(0, .620, .001), V(0, 1, 0), .1175, .0925, .011, 32, .002, 3, zone=1, pat=0)
    return [part(bod, TOPLO, TOPHI, .0048, 800, pat=P['flowers']), part(sk, [0, .30, -.24], [.26, .64, .24], .0055, 1200, pat=P['flowers'], **DR), part(ru, [0, .25, -.26], [.27, .37, .26], .0055, 800, pat=P['flowers'], **DR), w, bow(onto(b, [[0, .885, 0]])[0] + V(0, -.004, .010), .034, zone=1, half=True, faces=200)], lambda p: np.minimum(np.minimum(bod(p), sk(p)), ru(p))
@garment('sweater-dress', 5)
def g():
    S_ = fit(.022, (.30, .162, .138, 0), (.42, .156, .130, 0), (.52, .147, .117, 0), (.58, .135, .105, 0), (.65, .120, .095, 0), (.72, .118, .092, 0)); f0 = topf(S_, [(-.03, .060), (.15, .062), (.30, .060), (.36, .047)], .362, .315, (.056, 1.03, .010, .070, .056), .032); f = lambda p: f0(p) + crumple(p); hp, h = band(V(0, .318, 0), V(0, 1, 0), .158, .134, .022, 36, mode='coat', loose=.3); cp, cf = cuff(.374, .044, .022)
    col = band(V(0, .985, -.010), V(0, 1, .12), .062, .058, .034, 26, .010)[0]; return [part(f, [0, .28, -.20], TOPHI, .0052, 2000, pat=P['cable'], gloss=.02, mode='coat'), hp, cp, col], lambda p: np.minimum(f(p), np.minimum(h(p), cf(p)))
@garment('tee-dress', 5)
def g():
    S_ = fit(.012, (.30, .180, .156, 0), (.42, .156, .129, 0), (.52, .137, .108, 0), (.58, .122, .095, 0), (.65, .107, .086, .001), (.70, .106, .085, .002)); f0 = topf(S_, TEE, .125, .325, TNK); f = lambda p: f0(p) + crumple(p); return [rim(f0.raw, .327, .011, zone=1, mode='coat', loose=.5), cuff(.123, .0595, .010, pat=0, zone=1, puff=.0025)[0], light(part(f, [0, .29, -.20], TOPHI, .0050, 2300, pat=P['stripe'], mode='coat', loose=DR['loose']), .325), dict(neckrib(f0, TNK), zone=1)], f
@garment('swimsuit', 5)
def g():
    b = lambda p: smin(torso(p) - .006, legf(p, .006), .012); nk = (.084, 1.0, .02, .135, .078); f = lambda p: smax(smax(smax(b(p), -np.minimum(neck(p, *nk), BACK(p, 1.0, .055)), .006), np.abs(p[:, 0]) - .078 - .09 * ss(.90, .80, p[:, 1]), .008), .405 - p[:, 1] + .35 * np.maximum(0, np.abs(p[:, 0]) - .03), .006)
    S_ = [(.39, .172, .142, 0), (.46, .146, .116, 0), (.54, .127, .098, 0), (.60, .112, .086, 0)]; sk = lambda p: smax(smax(tube(p, S_, 2.) - .008 * waves(p, 14, 1, .1, .40, .53), .405 - p[:, 1], .005), p[:, 1] - .555, .008); w, wf = band(V(0, .560, .001), V(0, 1, 0), .122, .094, .010, 32, .002, 3, zone=1, pat=0)
    return [part(f, [0, .38, -.14], [.20, 1.0, .16], .0046, 1100, pat=P['dots'], gloss=.2), part(sk, [0, .38, -.18], [.20, .58, .18], .0050, 700, pat=P['dots'], mode='skirt', loose=.2), w, bow(onto(f, [[0, .87, 0]])[0] + V(0, -.004, .008), .030, zone=1, half=True, faces=180)], lambda p: np.minimum(f(p), sk(p))

# ---------- coats ----------
@garment('puffer-coat', 7)
def g():
    PP = fit(.044, (.42, .172, .140, 0), (.52, .174, .142, 0), (.58, .172, .138, 0), (.65, .166, .132, 0), (.72, .164, .130, 0), (.79, .162, .130, 0), (.86, .156, .124, 0)); rs = [(-.03, .074), (.10, .080), (.25, .080), (.34, .068)]
    def f(p):
        s = along(p); arm = ss(-.01, .05, s + .35 * ((mir(p) - SH) @ -ARMIN)) * (mir(p)[:, 0] > .10) * ((mir(p) - SH) @ -ARMIN + np.clip(.9 * (s - .02), 0, .068) + .012 > -.03); u = np.where(arm > .5, s / .082 + .3, p[:, 1] / .082 + .1); puff = .012 * (np.abs(np.sin(np.pi * u)) ** .6 - .6); d = topf(PP, rs, .350, .480, None, .03)(p) - puff
        d = smax(d, -neck(p, .070, 1.04, .004, .110, .066), .010); return d + GROOVE(p)
    a = band(V(0, .985, -.008), V(0, 1, .10), .092, .086, .036, 28, .016, 5, pat=0)[0]; hp, h = band(V(0, .474, 0), V(0, 1, 0), .171, .141, .020, 36, zone=1); cp, cf = cuff(.360, .056, .018, zone=1); u = np.linspace(0, 1, 16); zp = onto(f, np.stack([u * 0, .955 - .48 * u, u * 0], 1), lift=.002); zp[:, 2] = gaussian_filter1d(np.maximum(zp[:, 2], (np.roll(zp[:, 2], 1) + np.roll(zp[:, 2], -1)) / 2), 1.2, mode='nearest') + .005
    return [part(f, [0, .43, -.24], [.49, 1.08, .24], .0056, 2300, gloss=.25), a, hp, cp, ribbon(zp, .006, .006, 6, zone=1)], lambda p: np.minimum(f(p), np.minimum(h(p), cf(p)))
@garment('wool-coat', 7)
def g():
    PP = fit(.034, (.22, .222, .196, 0), (.32, .204, .176, 0), (.42, .182, .152, 0), (.52, .162, .130, 0), (.58, .152, .120, 0), (.65, .144, .114, 0), (.72, .142, .112, 0), (.79, .142, .114, 0), (.86, .142, .110, 0)); rs = [(-.03, .068), (.10, .068), (.25, .068), (.36, .062)]
    lap = lambda p: .012 + .55 * np.clip(p[:, 1] - .80, 0, 1); f = lambda p: smax(smax(topf(PP, rs, .368, .245, None, .03)(p) - .005 * waves(p, 8, 1, 0, .25, .5), -neck(p, .066, 1.03, .010, .100, .062), .010), -smax(smax(np.abs(p[:, 0]) - .75 * np.clip(p[:, 1] - .83, 0, 1), .03 - p[:, 2], .004), .835 - p[:, 1], .004), .008) + GROOVE(p) * (p[:, 1] < .82)
    L = around(f, .003, .0055, lambda p: smax(smax(np.abs(p[:, 0]) - lap(p) - .050 * ss(.80, .86, p[:, 1]) - .012, lap(p) - .016 - np.abs(p[:, 0]), .003), smax(np.maximum(.800 - p[:, 1], p[:, 1] - .955), .0 - p[:, 2], .003), .004)); col = band(V(0, .978, -.014), V(0, 1, .22), .086, .078, .024, 28, .012, 5, pat=P['wool'], zone=1)[0]
    be = band(V(0, .615, 0), V(0, 1, 0), .153, .123, .015, 36, .003, 3, zone=0, pat=0, tint=.80)[0]; cu, cf = cuff(.352, .066, .018, pat=P['wool'], zone=1, tint=1.)
    return [part(f, [0, .21, -.24], [.49, 1.06, .24], .0058, 2400, pat=P['wool'], mode='long', loose=lambda v, n: ss(.45, .22, v[:, 1]) * .4), part(L, [0, .77, .02], [.16, .98, .17], .0046, 520, pat=P['wool'], zone=1), col, dict(be, w=weights(be['v'], 'long')), cu] + buttons(f, [.735, .545, .455], .034, .0125, 2, True), lambda p: np.minimum(f(p), cf(p))
@garment('denim-jacket', 7)
def g():
    PP = fit(.030, (.42, .158, .126, 0), (.58, .152, .120, 0), (.65, .144, .114, 0), (.72, .140, .110, 0), (.79, .138, .112, 0)); rs = [(-.03, .064), (.10, .064), (.28, .062), (.36, .056)]; gap = lambda p: smax(np.abs(p[:, 0]) - .036 - .10 * ss(.72, .98, p[:, 1]), -p[:, 2], .008); f = lambda p: smax(topf(PP, rs, .355, .585)(p), -np.minimum(gap(p), neck(p, .070, 1.0, .0, .085, .066)), .009)
    h0 = band(V(0, .590, 0), V(0, 1, 0), .152, .120, .018, 36)[1]; hem = lambda p: smax(h0(p), -gap(p), .005); cp, cf = cuff(.360, .053, .018, pat=P['denim'], puff=.002); seam = lambda v, n: 1 - .16 * (np.abs(v[:, 1] - .845) < .004) * (np.abs(v[:, 0]) < .15)
    c0 = lambda p: smax(smax(torus(p, V(0, .965, -.012), (0, 1, .15), .082, .017, 1.5), -smax(np.abs(p[:, 0]) - .030, -p[:, 2], .004), .008), -cap(p, V(0, .9, 0), V(0, 1.1, 0), .064), .006)
    return [part(f, TOPLO, TOPHI, .0050, 1500, pat=P['denim'], tint=seam), part(hem, [0, .56, -.14], [.17, .62, .14], .0042, 240, pat=P['denim'], tint=.93), cp, part(c0, [0, .92, -.12], [.12, 1.0, .10], .0046, 420, pat=P['denim'], tint=1.05), patch(f, 'pocket', (.098, .800), (.026, .024), .0045, 20, half=True, pat=P['denim'], tint=1.06)] + buttons(f, [.62, .70], .050, .007, GOLD, True) + buttons(f, [.812], .098, .006, GOLD, True), lambda p: np.minimum(f(p), np.minimum(hem(p), cf(p)))
@garment('beach-shirt', 7)
def g():
    PP = fit(.026, (.33, .190, .160, 0), (.42, .172, .142, 0), (.52, .156, .124, 0), (.58, .150, .116, 0), (.65, .142, .110, 0), (.72, .138, .106, 0)); gap = lambda p: smax(np.abs(p[:, 0]) - .050 - .018 * ss(.75, .95, p[:, 1]), -p[:, 2], .008); f0 = topf(PP, [(-.03, .062), (.10, .070), (.20, .078)], .205, .365); f = lambda p: smax(f0(p) - .005 * waves(p, 9, 1, .1, .36, .6), -np.minimum(gap(p), neck(p, .064, 1.0, .0, .066, .062)), .008)
    return [part(f, [0, .33, -.20], TOPHI, .0052, 1900, pat=P['flowers'], mode='coat', loose=lambda v, n: ss(.6, .36, v[:, 1]) * .5)], f

# ---------- shoes ----------
def upper(top, e=0., bk=.10): return lambda p: smax(smax(foot(p) - e, .018 - p[:, 1], .004), p[:, 1] - top - bk * (p[:, 2] + .02), .006)
def bootw(v):
    w = weights(v, 'foot'); k = ss(.10, .19, v[:, 1]) * .85; w[:, BONES.index('shin')] = k; w[:, BONES.index('foot')] = 1 - k; return w
def tall(top, r=(.043, .046), e=0.): return lambda p: smax(smax(smin(foot(p) - e, cap(p, V(0, .05, -.014), V(0, top + .05, -.006), *r), .03), .016 - p[:, 1], .004), p[:, 1] - top, .006)
@garment('sneakers', 2)
def g():
    up = upper(.074, .001, .16); toe = lambda p: smax(smax(up(p) - .0036, .098 - p[:, 2], .002), p[:, 1] - .036, .002); st = lambda p: smax(up(p) - .0036, np.minimum(np.abs(p[:, 2] - .012 + .5 * (p[:, 1] - .04)), np.abs(p[:, 2] - .030 + .5 * (p[:, 1] - .04))) - .0052 + 9 * np.maximum(0, .030 - np.abs(p[:, 0])), .002); hl = lambda p: smax(up(p) - .0036, p[:, 2] + .046, .002); so, s = sole(.036, .002)
    return [part(shoe(up), SLO, SHI, .0048, 620, mode='foot', gloss=.1), part(shoe(toe), SLO, SHI, .0040, 180, mode='foot', zone=1), part(shoe(st), SLO, SHI, .0036, 260, mode='foot', zone=1), part(shoe(hl), SLO, SHI, .0040, 130, mode='foot', zone=1), so] + laces(4, .026, .016, True, WHITE), lambda p: np.minimum(shoe(up)(p), s(p))
@garment('ankle-boots', 2)
def g():
    up = tall(.128); el = lambda p: smax(up(p) - .0012, np.maximum(np.abs(p[:, 2] + .016) - .012, .055 - p[:, 1]), .002); so, s = sole(.020, .001, DARK, .012); tab = [ribbon(fromShoe(np.array([V(0, .118, -.062), V(0, .138, -.064), V(0, .138, -.056), V(0, .120, -.054)])), .009, .003, 5, mode=bootw, half=True, up=lambda p: V(1., 0, 0), zone=1)]
    return [part(shoe(up), SLO, SHI, .0048, 900, mode=bootw, gloss=.45), part(shoe(el), SLO, SHI, .0040, 260, mode=bootw, zone=1, pat=P['rib']), so], lambda p: np.minimum(shoe(up)(p), s(p))
@garment('snow-boots', 2)
def g():
    up = lambda p: tall(.138, (.048, .050), .004)(p) - .004 * np.abs(np.sin(p[:, 1] * 105)) * ss(.05, .07, p[:, 1]); lo = lambda p: smax(up(p) - .0030, p[:, 1] - .045, .004); so, s = sole(.030, .006, DARK); c = fromShoe(V(0, .145, -.006)); b, bf = band(c, V(0, 1, 0), .072, .072, .024, 18, .012, 4, zone=1, pat=P['wool'], mode=bootw, half=True)
    return [part(shoe(up), SLO, SHI, .0050, 900, mode=bootw, gloss=.2), part(shoe(lo), SLO, SHI, .0050, 380, mode=bootw, zone=2, gloss=.3), so, b] + laces(3, .020, .016, True, WHITE), lambda p: np.minimum(np.minimum(shoe(up)(p), s(p)), bf(p))
bare = lambda p: footf(p); BO = lambda p, g=0: smin(ell(p * V(1, 0, 1), V(0, 0, .064), V(.041 + g, 1, .068 + g)), ell(p * V(1, 0, 1), V(0, 0, -.018), V(.035 + g, 1, .040 + g)), .04)
def flatsole(top, zone, g=.002, **kw):
    o = trace(lambda p: BO(p, g)); nn = unit(np.cross(np.roll(o, -1, 0) - np.roll(o, 1, 0), V(0, 1., 0))); nn *= np.sign((nn * (o - o.mean(0))).sum(1))[:, None]; v, nr, t = loft([o + nn * i + V(0, y, 0) for y, i in [(0, -.005), (.003, 0), (top - .003, 0), (top, -.004)]]); p = finish(v @ FM.T + FC, nr @ FM.T, t, True, mode='foot', zone=zone, gloss=.1, **kw); p['floor'] = .5; return p
FLO, FHI = V(.02, -.002, -.10), V(.20, .16, .16)
@garment('ballet-flats', 2)
def g():
    lim = lambda q: q[:, 1] - .024 - .055 * ss(.075, .112, q[:, 2]) - .026 * ss(-.02, -.05, q[:, 2]); f = lambda p: smax(smax(BOX(p), lim(toFoot(mir(p))), .006), .004 - p[:, 1], .003); BOX = lambda p: smin(bare(p) - .007, ell(toFoot(mir(p)), V(0, .022, .080), V(.042, .031, .056)), .015); c = FC + FM @ V(0, .046, .108)
    return [part(f, FLO, FHI, .0036, 900, mode='foot', gloss=.45), flatsole(.010, DARK), bow(c, .024, tuple(FM @ V(0, .75, .6)), tuple(FM @ V(0, .6, -.75)), faces=170, tails=False, mode='foot', zone=1) | {'half': True}], lambda p: f(p)
@garment('sandals', 2)
def g():
    b = lambda p: bare(p); st = lambda reg: (lambda p: smax(smax(np.abs(b(p) - .003) - .0045, reg(toFoot(mir(p))), .003), .012 - p[:, 1], .003)); A_ = st(lambda q: np.abs(q[:, 2] - .068 - .25 * (q[:, 1] - .04)) - .013); B_ = st(lambda q: np.maximum(np.abs(q[:, 1] - .070 - .15 * q[:, 2]) - .0075, 0 * q[:, 0] - 1)); C_ = st(lambda q: np.maximum(np.maximum(np.abs(q[:, 0]) - .007, .0 - q[:, 2]), q[:, 2] - .066))
    return [part(A_, FLO, FHI, .0032, 300, mode='foot'), part(B_, FLO, FHI, .0032, 260, mode='foot'), part(C_, FLO, FHI, .0032, 140, mode='foot'), flatsole(.014, 1, .004), patch_top(A_, V(0, .2, .070), .013)], None
def patch_top(f, c, size):
    """A flower on top of a sandal."""
    n = 20; s = shape2d('flower', n) * size; vs = []
    for k, l in [(1., .001), (.8, .005), (0, .0055)]: q = (np.c_[s[:, 0] * k, np.zeros(n), s[:, 1] * k] + c * V(1, 0, 1)) @ FM.T + FC; vs.append(onto(f, q, 1, .12, l))
    y = max(v[:, 1].max() for v in vs) - .006; vs = [np.c_[v[:, 0], np.maximum(v[:, 1], y), v[:, 2]] for v in vs]; v, nr, t = loft(vs, cap0=False, cap1=False); p = finish(v, nr, t, True, mode='foot', zone=2, gloss=.2); p['floor'] = .6; return p

# ---------- hats: sculpted on the head itself ----------
HO, HE = V(0, .056, -.014), V(.196, .188, .192); H = lambda f: (lambda p: HS * f(toHead(p))); hp = lambda q: np.asarray(q) * HS + HC; HLO, HHI = lambda y=-.10, r=.27: [0, y * HS + HC[1], -r * HS], lambda y=.34, r=.27: [r * HS, y * HS + HC[1], r * HS]
def tiltn(deg, w): a = np.radians(deg); return V(0, np.cos(a), -np.sin(a)), w
def hat(k, n, w, sq=1.): return dict(c=[round(float(x), 4) for x in HO], r=[round(float(x), 4) for x in HE * k * V(1, sq, 1)], n=[round(float(x), 4) for x in n] + [w])
Nb, Wb = tiltn(14, .046)
@garment('beanie', 9, hat(1.045, Nb, Wb))
def g():
    dome = lambda q: smax(ell(q, HO + V(0, .004, 0), HE * V(1.13, 1.17, 1.13)), Wb - q @ Nb, .01); f = lambda q: dome(q); u = lambda q: ell(q, HO, HE * 1.175); fold = lambda q: smax(np.abs(u(q)) - .0085, np.abs(q @ Nb - Wb - .021) - .030, .010); pc = HO + V(0, HE[1] * 1.17 + .042, -.012)
    pom = lambda q: np.linalg.norm(q - pc, axis=1) - .050 - .005 * np.sin(q[:, 0] * 190) * np.sin(q[:, 1] * 190) * np.sin(q[:, 2] * 190); return [part(H(f), HLO(-.02), HHI(.33), .0068, 700, mode='head', pat=P['cable'], gloss=.02), part(H(fold), HLO(-.10), HHI(.16), .0060, 620, mode='head', pat=P['rib'], gloss=.02), part(H(pom), HLO(.20, .08), HHI(.38, .08), .0058, 380, mode='head', zone=1, pat=P['wool'], soft=1)], None
Nk, Wk = tiltn(17, .040)
@garment('bucket-hat', 9, hat(1.045, Nk, Wk))
def g():
    T_ = rot([1, 0, 0], -17); loc = lambda q: (q - HO) @ T_ + HO       # the hat's own upright space
    crown = [(.02, .222, .220, -.014), (.10, .214, .212, -.014), (.20, .204, .202, -.014), (.27, .186, .184, -.014)]; c = lambda q: smax(smax(tube(q, crown, 2.), q[:, 1] - .268, .040), .040 - q[:, 1], .004)
    def brim(q): r = np.hypot(q[:, 0] / 1.0, (q[:, 2] + .014)); y = .072 - .50 * (r - .205); return smax(smax(np.abs(q[:, 1] - y) * .85 - .0055, r - .292, .006), .196 - r, .004)
    b = lambda q: smax(np.abs(tube(q, crown, 2.) - .002) - .0045, np.abs(q[:, 1] - .092) - .012, .004)
    L = lambda f: H(lambda q: f(loc(q))); return [part(L(c), HLO(-.02), HHI(.30), .0068, 700, mode='head'), part(L(brim), HLO(-.10, .33), HHI(.16, .33), .0060, 700, mode='head', tint=lambda v, n: 1 - .05 * (np.sin(np.hypot(v[:, 0], v[:, 2]) * 520) > .75)), part(L(b), HLO(.0), HHI(.18), .0056, 420, mode='head', zone=1)], None
Nr, Wr = V(-.10, .985, -.14), .105
def beretf(c=V(-.046, .170, -.040), R=.250, h=.080, e=.070, tilt=3, roll=-4, W=Wr, k=1.12):
    """A soft round disc with a full, rounded rim that sits right on its band and slouches to one side. c: its middle, R: how wide, h: half its height, e: how round the rim is."""
    N_ = unit(Nr); M = rot([0, 0, 1], roll) @ rot([1, 0, 0], tilt)
    def disc(q):
        p = (q - c) @ M; r = np.hypot(p[:, 0], p[:, 2]); a = np.arctan2(p[:, 0], p[:, 2]); y = p[:, 1] - .022 * (1 - np.minimum(r / R, 1) ** 2)
        d = np.stack([r - (R - e) - .003 * np.sin(a * 3 + 1), np.abs(y) - (h - e)], 1); return np.linalg.norm(np.maximum(d, 0), axis=1) + np.minimum(d.max(1), 0) - e
    return N_, lambda q: smax(smin(disc(q), smax(ell(q, HO, HE * k), q @ N_ - W - .10, .03), .035), W - .010 - q @ N_, .010)
def puffed(f, c, r, **kw):
    """A round, closed shape as an even net of points, all seen from its middle c. The usual way of making a mesh small leaves corners on something this smooth. r: about how far it reaches each way."""
    s = trimesh.creation.icosphere(subdivisions=4 if FINE else 3); d = unit(np.array(s.vertices) * V(*r)); a, b = np.zeros(len(d)), np.full(len(d), .45)
    for _ in range(26): m = (a + b) / 2; i = f(c + d * m[:, None]) < 0; a, b = np.where(i, m, a), np.where(i, b, m)
    v = hp(c + d * a[:, None]); return dict(finish(v, smooth(grad(H(f), v, .004), np.array(s.faces), 1), np.array(s.faces), False, **kw), lift=0, floor=0.)
def beretset(pat='wool', **kw):
    """The disc and its band, as parts, and the disc's shape."""
    N_, f = beretf(**kw); m = kw.get('c', V(-.046, .170, -.040)); bd = lambda q: smax(np.abs(ell(q, HO, HE * 1.12)) - .0075, np.abs(q @ N_ - Wr) - .013, .006); lo, hi = [-.44, HC[1] + .02, -.44], [.40, HC[1] + .44, .36]
    return f, [puffed(f, m, (.25, .12, .25), mode='head', pat=P[pat], gloss=.02), part(H(bd), lo, hi, .0062, 700, half=False, mode='head', pat=0, tint=.88)]
@garment('beret', 9, hat(1.03, unit(Nr), Wr))
def g():
    f, ps = beretset(); return ps + [ribbon(hp([V(-.046, .262, -.040), V(-.048, .286, -.042), V(-.052, .302, -.046)]), [.008, .007, .008], [.008, .007, .008], 7, mode='head')], None
Ns, Ws = tiltn(19, .040)
@garment('sun-hat', 9, hat(1.045, Ns, Ws))
def g():
    T_ = rot([1, 0, 0], -19); loc = lambda q: (q - HO) @ T_ + HO; c = lambda q: smax(ell(q, V(0, .066, -.014), V(.220, .200, .218)), .055 - q[:, 1], .006)
    def brim(q): r = np.hypot(q[:, 0], q[:, 2] + .014); a = np.arctan2(q[:, 0], q[:, 2] + .014); y = .080 - .06 * (r - .2) - 1.0 * np.maximum(0, r - .2) ** 2 + .010 * np.cos(3 * a) * ss(.22, .37, r); return smax(smax(np.abs(q[:, 1] - y) - .0052, r - .372, .006), .196 - r, .004)
    b = lambda q: smax(np.abs(ell(q, V(0, .066, -.014), V(.220, .200, .218)) - .002) - .0045, np.abs(q[:, 1] - .100) - .017, .004); L = lambda f: H(lambda q: f(loc(q))); bc = hp((V(.212, .100, -.060) - HO) @ T_.T + HO)
    return [part(L(c), HLO(-.02), HHI(.30), .0068, 650, mode='head', pat=P['straw']), part(L(brim), HLO(-.16, .41), HHI(.18, .41), .0066, 800, mode='head', pat=P['straw']), part(L(b), HLO(-.02), HHI(.20), .0056, 420, mode='head', zone=1), bow(bc, .075, (.95, .1, -.3), faces=260, mode='head', zone=1)], None

# ---------- glasses ----------
def frames(kind, size, c=(.082, -.020), rim=.0062, n=26, tilt=0.):
    a = np.linspace(0, 2 * np.pi, n, endpoint=False); s = shape2d(kind, n) if kind != 'cat' else np.stack([np.sin(a) * (1 + .10 * np.maximum(0, np.cos(a))), np.cos(a) * .72 + .42 * np.maximum(0, np.sin(a)) ** 3 * (np.cos(a) > -.5) * np.maximum(0, .5 + np.cos(a))], 1); s = s @ np.array([[np.cos(tilt), np.sin(tilt)], [-np.sin(tilt), np.cos(tilt)]]).T
    x = c[0] + s[:, 0] * size; y = c[1] + s[:, 1] * size; z = .176 - 1.5 * np.maximum(0, x - .05) ** 2 - .4 * np.maximum(0, x - .05) * .3; o = np.stack([x, y, z], 1); m = o.mean(0) + V(0, 0, .004); ps = [ribbon(hp(o), rim * HS, rim * HS, 6, closed=True, half=True, mode='head', gloss=.6, floor=.6)]
    v = np.r_[hp(o), hp((o - m) * .55 + m + V(0, 0, .003)), [hp(m)]]; i = np.arange(n); j = (i + 1) % n; t = np.r_[np.c_[i, j, i + n], np.c_[j, j + n, i + n], np.c_[i + n, j + n, np.full(n, 2 * n)]]; nr = unit(np.r_[(o - m) * V(5, 5, 0) + V(.10, 0, 1), (o - m) * V(2.5, 2.5, 0) + V(.10, 0, 1), [V(.10, 0, 1)]]); fn = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]])
    if (fn * nr[t[:, 0]]).sum() < 0: t = t[:, ::-1]
    ps.append(dict(finish(v, nr, t, True, mode='head', zone=1, pat=P['lens'], gloss=1.), floor=.8)); xo = x.max(); zo = z[np.argmax(x)]; yo = y[np.argmax(x)]; xi = x.min(); yi = y[np.argmin(x)]
    ps.append(ribbon(hp([V(xo - .002, yo, zo), V(xo + .014, yo, zo - .014), V(.186, -.018, .06), V(.192, -.022, 0), V(.190, -.040, -.030)]), rim * .8 * HS, rim * .8 * HS, 5, half=True, mode='head', gloss=.6, floor=.5)); ps.append(ribbon(hp([V(-xi - .003, yi, z[np.argmin(x)]), V(0, yi + .010, .181), V(xi + .003, yi, z[np.argmin(x)])]), rim * .8 * HS, rim * .8 * HS, 5, mode='head', gloss=.6, floor=.6)); return ps, None
@garment('round-shades', 9)
def g(): return frames('round', .054)
@garment('heart-shades', 9)
def g(): return frames('heart', .062, (.084, -.026))
@garment('cat-shades', 9)
def g(): return frames('cat', .058, (.084, -.022), .0068)

# ---------- bags: straps lie on whatever she wears (lift 1), the bag moves out as a whole (lift 2) ----------
def strap(pts, w, th, n=26, **kw):
    f = lambda p: np.minimum(torso(p), armf(p)); q = np.array([np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(pts)), np.array(pts)[:, i]) for i in range(3)]).T; q = gaussian_filter1d(q, 1.4, axis=0, mode='nearest')
    for _ in range(60): q = q - grad(f, q) * np.clip(f(q) - th * .8, -.02, .02)[:, None]
    for _ in range(2): q = gaussian_filter1d(q, 1., axis=0, mode='nearest')
    return dict(ribbon(q, w, th, 6, up=lambda p: grad(f, p), floor=.5, **kw), lift=1), q
@garment('shoulder-purse', 8)
def g():
    s, q = strap([V(.120, .57, .085), V(.080, .70, .10), V(.0, .84, .10), V(-.070, .945, .030), V(-.075, .955, -.03), V(-.02, .84, -.09), V(.10, .68, -.08), V(.140, .60, -.01), V(.130, .57, .060)], .0075, .004, zone=1); c = V(.100, .535, .064); B = rot([0, 1, 0], 38); loc = lambda p: (p - c) @ B
    f = lambda p: box(loc(p) * V(1, 1, 1), V(0, -.010, .022), (.074, .054, .026), .024); fl = lambda p: smax(np.abs(f(p) - .001) - .0045, np.maximum(-loc(p)[:, 1] - .012 + 3.2 * loc(p)[:, 0] ** 2 / .066, .010 - loc(p)[:, 2]), .004); k = c + B @ V(0, -.018, .052); kw = dict(half=False, mode='hips', lift=2)
    ck = trimesh.creation.icosphere(1); cl = dict(finish(np.array(ck.vertices) * .0095 + k, np.array(ck.vertices), np.array(ck.faces), False, mode='hips', zone=GOLD, gloss=.8), lift=2); return [s, part(f, c - .11, c + .11, .0052, 520, gloss=.3, **kw), part(fl, c - .11, c + .11, .0044, 420, zone=0, tint=.90, gloss=.3, **kw), cl], None
@garment('backpack', 8)
def g():
    c = V(0, .735, -.142); f = lambda p: smax(box(p, c, (.098, .118, .055), .045), -1. + 0 * p[:, 0], .01); pk = lambda p: box(p, c + V(0, -.048, -.052), (.070, .048, .022), .020); fl = lambda p: smax(np.abs(f(p) - .001) - .005, np.maximum(c[1] + .035 - p[:, 1], p[:, 2] + .127), .005); kw = dict(mode='chest', lift=2)
    a, q = strap([V(.062, .85, -.10), V(.074, .945, -.045), V(.080, .945, .02), V(.092, .86, .075), V(.110, .74, .070), V(.118, .66, .0), V(.09, .65, -.08)], .012, .0055, 22, half=True, zone=1); top = ribbon([c + V(-.022, .112, .01), c + V(-.018, .140, .01), c + V(.018, .140, .01), c + V(.022, .112, .01)], .006, .006, 6, zone=1, mode='chest')
    return [part(f, [0, .58, -.25], [.13, .88, -.08], .0058, 460, **kw), part(pk, [0, .60, -.26], [.11, .77, -.16], .0052, 300, zone=1, **kw), part(fl, [0, .74, -.26], [.13, .88, -.08], .0050, 320, tint=.90, **kw), a, dict(top, lift=2)], None
@garment('belt-bag', 8)
def g():
    r = prof(np.array([.575]), TORSO)[0]; b = band(V(0, .575, 0), V(0, 1, 0), r[0] + .004, r[1] + .004, .012, 36, .003, 3, zone=1, pat=0)[0]; b['lift'] = 1; c = V(0, .568, r[1] + .024); f = lambda p: smax(box(p, c, (.066, .036, .024), .022), 0 * p[:, 0] - 1, .01); z = ribbon([c + V(-.045, .012, .0245), c + V(0, .010, .026), c + V(.045, .012, .0245)], .0035, .0025, 5, zone=GOLD, mode='hips')
    return [b, part(f, [0, .51, .06], [.09, .63, .17], .0048, 360, mode='hips', lift=2, gloss=.2), dict(z, lift=2)], None
@garment('tote', 8)
def g():
    c = V(.135, .560, -.150); B = rot([0, 1, 0], 146); loc = lambda p: (p - c) @ B; f = lambda p: box(loc(p), V(0, 0, 0), (.104, .108, .024), .016) - .004 * np.sin(loc(p)[:, 0] * 45) * (loc(p)[:, 1] > .0); hs = []
    s, q = strap([V(.125, .66, -.095), V(.100, .80, -.090), V(.078, .945, -.040), V(.082, .945, .012), V(.112, .82, .060), V(.136, .70, .030), V(.142, .66, -.05)], .0085, .0045, 24, zone=1); kw = dict(half=False, mode='hips', lift=2); hv = shape2d('heart', 24) * .034; L = lambda z, k: c + np.c_[hv * k, np.full(24, z)] @ B.T
    v, nr, t = loft([L(.0235, 1.), L(.0275, .92), L(.0282, 0)], False, False); return [s, part(f, c - .13, c + .13, .0056, 620, **kw), dict(finish(v, nr, t, False, mode='hips', zone=1), lift=2, floor=.6)], None

# ---------- jewelry and hair clips ----------
def bead(c, r, k=0, **kw): s = trimesh.creation.icosphere(k + FINE); n = np.array(s.vertices); return dict(finish(np.asarray(c) + n * r, n, np.array(s.faces), kw.pop('half', False), gloss=.9, **kw), floor=.55)
@garment('hoop-earrings', 9)
def g():
    a = np.linspace(0, 2 * np.pi, 18, endpoint=False); ax = unit(V(.72, 0, .70)); e = unit(np.cross(V(0, 1., 0), ax)); c = V(.189, -.126, -.002); return [ribbon(hp(c + np.sin(a)[:, None] * e * .026 + np.cos(a)[:, None] * V(0, .026, 0)), .0042, .0042, 6, closed=True, half=True, mode='head', gloss=1., up=lambda p: ax)], None
@garment('pearl-necklace', 4)
def g():
    f = torso; q = []
    for t in np.linspace(0, 2 * np.pi, 30, endpoint=False):
        y = .950 - .020 * (1 + np.cos(t)) / 2 * 1.4; r = np.linspace(.02, .2, 200); P_ = np.stack([np.sin(t) * r, np.full(200, y), -.010 + np.cos(t) * r], 1); q.append(P_[np.argmax(f(P_) > .005)])
    return [bead(p, .0098, 1 if p[2] > 0 else 0) for p in q], None
@garment('star-necklace', 4)
def g():
    f = torso; q = []
    for t in np.linspace(0, 2 * np.pi, 28, endpoint=False):
        y = .950 - .045 * ((1 + np.cos(t)) / 2) ** 2; r = np.linspace(.02, .2, 200); P_ = np.stack([np.sin(t) * r, np.full(200, y), -.010 + np.cos(t) * r], 1); q.append(P_[np.argmax(f(P_) > .003)])
    return [ribbon(np.array(q), .0028, .0028, 5, closed=True, gloss=.9, floor=.6), dict(patch(lambda p: torso(p) - .003, 'star', (0, .892), .018, .005, 20, gloss=.9), floor=.6)], None
def pinned(d, r, k=1.045, both=False):
    """Hair is pressed flat around a clip, so it is not lost in big curls. d: which way from the middle of her head, r: how far around, both: on the right side too."""
    d = unit(V(*d)); return hat(k, V(0, 1, 0), 9) | dict(p=[round(float(x), 4) for x in HO + d / np.linalg.norm(d / HE) * k] + [-r if both else r])
def press(lean=12, k=1.04):
    """Hair lies flat along a headband and in front of it, so big curls start behind it. lean: how far forward the band goes at the top."""
    L = np.radians(lean); m = V(0, -np.sin(L), np.cos(L)); return hat(k, V(0, 1, 0), 9) | dict(b=[round(float(x), 4) for x in m] + [round(float(m @ HO), 4), 9])
def scalp(d, k): return hp(HO + unit(V(*d)) * HE * k)
@garment('hair-bow', 9, pinned((0, .52, -.85), .15))
def g(): return [bow(scalp((0, .86, -.62), 1.24), .150, (0, .10, 1), (0, 1, -.1), 700, half=True, mode='head', gloss=.15)], None
@garment('side-bow', 9, pinned((-.80, .52, .22), .12))
def g(): return [bow(scalp((-.80, .52, .22), 1.10), .072, (-.85, .30, .45), (.25, 1, 0), 420, mode='head', gloss=.15)], None
@garment('claw-clip', 9, pinned((0, .10, -1), .13))
def g():
    c = HO + V(0, .02, -HE[2] * 1.19); loc = lambda q: q - c
    def f(q): p = mir(loc(q)); d = smax(np.abs(ell(p, V(0, 0, .010), V(.082, .044, .046))) - .0075, .000 + p[:, 2] - .012, .006); t = np.abs(((p[:, 0] / .0215) % 1) - .5) * .0215 - .0062; return smin(smax(d, np.minimum(np.abs(p[:, 1]) - .016, t), .004), np.minimum(cap(p, V(0, .006, -.036), V(.062, .006, -.024), .0125, .011), cap(p, V(.028, .012, -.040), V(.034, .036, -.064), .008, .010)), .008)
    return [part(H(f), HLO(-.08, .30), [.13, .16 * HS + HC[1], -.12], .0046, 1100, mode='head', gloss=.8, floor=.4)], None
@garment('barrettes', 9, pinned((.68, .42, .60), .10, both=True))
def g():
    ps = []
    for k, (x, y) in enumerate([(.126, .150), (.147, .112)]):
        d = [(x + a * .030 * .62, y + a * .030 * .9) for a in np.linspace(-1, 1, 7)]; z = [HO[2] + HE[2] * 1.075 * np.sqrt(max(.02, 1 - (a / HE[0] / 1.075) ** 2 - ((b - HO[1]) / HE[1] / 1.075) ** 2)) for a, b in d]; q = np.array([[a, b, c] for (a, b), c in zip(d, z)]); ps.append(ribbon(hp(q), [.006, .0105, .0115, .0115, .0115, .0105, .006], .0055, 7, up=lambda p: p - hp(HO), half=True, mode='head', gloss=.7, zone=k, floor=.6))
    return ps, None

# How far her arms stay out, and which point on her body a bag rests on.
EXTRA = {'puffer-coat': dict(bulk=.034, sleeve=.360), 'wool-coat': dict(bulk=.020, sleeve=.352), 'denim-jacket': dict(bulk=.012, sleeve=.355), 'beach-shirt': dict(bulk=.012), 'cozy-sweater': dict(bulk=.016), 'sweater-dress': dict(bulk=.012), 'shoulder-purse': dict(hold=[.09, .56, .080], bulk=.012), 'tote': dict(hold=[.08, .56, -.08]), 'backpack': dict(hold=[0, .74, -.07]), 'belt-bag': dict(hold=[0, .575, .09])}
# ---------- making them ----------
def cover(f, b, bn):
    """For each point of her body: how far the garment reaches above it, and whether it is well inside. 0: bare."""
    F = lambda p: np.concatenate([f(c) for c in np.array_split(p, 8)]); inside = F(b) < -.0015; out = np.zeros(len(b)); live = inside.copy()
    for d in np.arange(.004, .25, .004):
        if not live.any(): break
        i = np.where(live)[0]; ok = f(b[i] + bn[i] * d) < 0; out[i[ok]] = d; live[i[~ok]] = False
    near = cKDTree(b).query_ball_point(b, .024); deep = np.array([inside[k].all() for k in near]); q = np.where(inside, np.clip(np.round((out + .002) * 500), 1, 127), 0).astype(int); return q | (deep << 7)
def make(id):
    f, layer, hat = G[id]; np.random.seed(zlib.crc32(id.encode()) % 2 ** 31); D = np.load(NPZ + '.npz'); b, bn = D['v'], D['n']; parts, cov = f(); M = V(-1, 1, 1); body = (np.r_[b, b * M], np.r_[bn, bn * M])
    B = [np.load(NPZ + 'mesh.npz')]; bake(parts, headmesh() + [(B[0]['v'], B[0]['t'])]); write(id, parts, (b, bn), cover(cov, b, bn) if cov else None, dict(layer=layer, **({'hat': hat} if hat else {}), **EXTRA.get(id, {}))); return id
def main():
    import importlib.util
    for m in ('clothes_tops', 'clothes_more', 'clothes_styles', 'clothes_new_tops', 'clothes_new_legs', 'clothes_new_extras', 'clothes_water', 'clothes_french', 'clothes_riding', 'clothes_hospital', 'clothes_boss', 'clothes_chef', 'clothes_club', 'clothes_college', 'clothes_asia', 'clothes_bay'):  # more garments, a file for each group
        if importlib.util.find_spec(m): importlib.import_module(m)
    ids = sys.argv[1:] or list(G)
    with Pool(2) as p: list(p.imap_unordered(make, ids))
if __name__ == '__main__': import clothes; clothes.main()  # one registry, shared with the other files
