"""Sews every garment onto the resting body of doll.py and writes public/doll/<id>.bin.
usage: python3 tools/clothes.py [id …]     (after tools/doll.py). Names, prices and colours live in src/data/clothes.json."""
import sys; sys.dont_write_bytecode = True       # keep the folder clean
import json, zlib, numpy as np
from multiprocessing import Pool
from scipy.spatial import cKDTree
from doll import *
P = {k: i for i, k in enumerate(['plain', 'denim', 'knit', 'rib', 'stripe', 'dots', 'gingham', 'flowers', 'wool', 'sequin', 'cable', 'plaid', 'straw', 'lens'])}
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
    s = shape2d(kind, n) * np.array(size); sg = -1 if back else 1; rings = [(1.06, -.003), (1., lift * .8), (.82, lift), (.0, lift * 1.15)]; vs = []
    for k, l in rings: q = np.c_[s * k + np.array(c)[None], np.zeros(n)]; vs.append(onto(f, q, 2, .3 * sg, l, -sg))
    v = np.concatenate(vs); nn = grad(f, v); ce = np.concatenate([vs[2] - vs[2].mean(0)] * 4); ce -= (ce * nn).sum(1)[:, None] * nn; m = np.r_[np.full(n, .9), np.full(n, .6), np.full(n, .08), np.zeros(n)][:, None]; nn = unit(nn * (1 - m * .5) + unit(ce) * m)
    i, j = np.meshgrid(np.arange(3), np.arange(n), indexing='ij'); j2 = (j + 1) % n; a, b, cc, d = i * n + j, i * n + j2, (i + 1) * n + j, (i + 1) * n + j2; t = np.concatenate([np.stack([a, cc, b], -1).reshape(-1, 3), np.stack([b, cc, d], -1).reshape(-1, 3)]); t = t[~((t >= 3 * n).sum(1) > 1)]
    fn = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]])
    if (fn * nn[t[:, 0]]).sum() < 0: t = t[:, ::-1]
    return finish(v, nn, t, half, **kw)
def band(c, ax, ra, rb, h, n=28, puff=.004, rows=5, **kw):
    """A knitted band: cuffs, hems and collars. Gives the mesh and its volume."""
    ax = unit(ax); e1 = unit(np.cross(ax, [0, 0, 1.])); e2 = np.cross(ax, e1); a = np.linspace(0, 2 * np.pi, n, endpoint=False); half = kw.pop('half', c[0] > .02); u = np.linspace(-1, 1, rows + 2); R = []
    for x in np.r_[-1, u[1:-1], 1]: o = -.007 if abs(x) == 1 else puff * (1 - x * x) - .0015; R.append(c + ax * h * x + e1 * ((ra + o) * np.cos(a))[:, None] + e2 * ((rb + o) * np.sin(a))[:, None])
    v, nr, t = loft(R)
    def f(p): d = (mir(p) if c[0] > .02 else p) - c; q = d @ ax; r = np.hypot(d @ e1 / ra, d @ e2 / rb); return smax((r - 1) * min(ra, rb), np.abs(q) - h, .004)
    return finish(v, nr, t, half, **{'pat': P['rib'], 'tint': .97, **kw}), f
def cuff(s=.372, r=.046, h=.021, **kw): return band(SH + ARM * s, ARM, r, r, h, 16, rows=3, **kw)

# ---------- the start outfit ----------
HT = [(.40, .146, .112, 0), (.55, .148, .114, 0), (.66, .143, .110, 0), (.80, .138, .106, 0), (.90, .124, .094, -.003), (.96, .085, .066, -.008), (1.02, .058, .055, -.012)]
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
    ps = [part(main, [0, .49, -.16], [.45, 1.05, .20], .0046, 1900), part(hood, [0, .85, -.21], [.18, 1.09, .16], .0046, 800, mode='chest', tint=1.), hp, cp, patch(main, 'star', (.072, .868), .026, zone=1, n=20), patch(main, 'kanga', (0, .592), (.112, .050), .0055, n=28)]
    both = lambda p: np.minimum(main(p), hood(p)); u = np.linspace(0, 1, 12)
    q = onto(both, np.stack([(.036 + .003 * u + .002 * np.sin(u * 4)), .945 - .135 * u, u * 0], 1), lift=.004); q[:, 2] = gaussian_filter1d(q[:, 2], 1.2, mode='nearest'); ps += [ribbon(q, .0062, .0055, half=True, zone=WHITE), ribbon([q[-1] + V(0, .004, 0), q[-1] - V(0, .006, 0), q[-1] - V(0, .016, 0)], [.0070, .0074, .0066], [.0070, .0074, .0066], half=True, zone=GOLD, gloss=.5)]
    return ps, lambda p: np.minimum(np.minimum(main(p), hood(p)), np.minimum(hem(p), cf(p)))
def jeanlegs(p, L, R, bottom, waist=(.134, .060, .098)):
    q = mir(p); d = smin(ell(p, V(0, .490, -.002), V(*waist)), chain(q, L, R, .035), .022); return smax(d, bottom - p[:, 1], .006)
@garment('cuffed-jeans', 3)
def g():
    L = [V(.080, .470, -.002), V(.092, .310, .008), V(.099, .172, 0)]
    f = lambda p: jeanlegs(p, L, [.080, .073, .070], .168) + folds(p, L[1] + V(0, -.012, .02), V(.15, 1, 0), .0024, 80, .06) + folds(p, L[2] + V(0, .055, 0), V(.1, 1, 0), .0030, 80, .06)
    def cuff(p): d = mir(p) - L[2] - V(0, .012, 0); r = np.hypot(d[:, 0], d[:, 2]); an = np.arctan2(d[:, 0], d[:, 2]); return smax(r - .0833 - .0012 * np.sin(an * 5), np.abs(d[:, 1]) - .028 - .0015 * np.sin(an * 3), .006)
    fade = lambda v, n: 1 + .30 * np.exp(-(((v[:, 0] - .09) / .045) ** 2 + ((v[:, 1] - .32) / .10) ** 2)) * (v[:, 2] > 0)
    return [part(f, [0, .14, -.14], [.20, .60, .14], .0046, 1500, pat=P['denim'], tint=fade), part(cuff, L[2] - .10, L[2] + .10, .004, 380, zone=1, pat=P['denim'])], lambda p: np.minimum(f(p), cuff(p))
SC = 1.36; foot = lambda p: smin(ell(p, V(0, .046, .058), V(.047, .040, .066)), smin(ell(p, V(0, .056, -.018), V(.041, .052, .050)), cap(p, V(0, .06, -.018), V(0, .125, -.020), .039, .040), .02), .035)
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
    q = d * lo[:, None]; s = np.r_[0, np.cumsum(np.linalg.norm(np.roll(q, -1, 0) - q, axis=1))]; u = np.linspace(0, s[-1], n, endpoint=False); q = np.r_[q, q[:1]]; return np.stack([np.interp(u, s, q[:, i]) for i in range(3)], 1)
def sole(top=.031, g=0., zone=WHITE, heel=0., lines=True, **kw):
    """A smooth rubber sole. heel: how much higher the back is."""
    o = trace(lambda p: outline(p, g)); nn = unit(np.cross(np.roll(o, -1, 0) - np.roll(o, 1, 0), V(0, 1., 0))); nn *= np.sign((nn * (o - o.mean(0))).sum(1))[:, None]; lift = heel * ss(.03, -.03, o[:, 2])
    R = [(0, -.007), (.0035, -.0015), (.40 * top, .0), (.55 * top, .0012 if lines else 0), (.90 * top, .0), (top, -.0045)]; rings = [o + nn * i + V(0, 1, 0) * (y * (1 + lift / top))[:, None] for y, i in [(np.full(len(o), y), i) for y, i in R]]
    if heel: rings[0][:, 1] = 0; rings[1][:, 1] = .0035
    v, nr, t = loft(rings); p = finish(fromShoe(v), nr @ FM.T, t, True, mode='foot', zone=zone, gloss=.15, **kw); p['floor'] = .5; return p, shoe(lambda p: smax(outline(p, g), np.abs(p[:, 1] - top / 2) - top / 2 - heel * ss(.03, -.03, p[:, 2]), .004))
@garment('high-tops', 2)
def g():
    up = lambda p, e=0: smax(smax(foot(p) - e, .018 - p[:, 1], .004), p[:, 1] - .096 - .10 * (p[:, 2] + .02), .006); toe = lambda p: smax(up(p, .0016), .088 - p[:, 2], .002); tong = lambda p: smax(smax(up(p, .0014), np.abs(p[:, 0]) - .016, .002), np.maximum(np.maximum(p[:, 2] - .086, .004 - p[:, 2]), .045 - p[:, 1]), .002); so, s = sole()
    return [part(shoe(up), SLO, SHI, .0048, 760, mode='foot', gloss=.12), part(shoe(toe), SLO, SHI, .0040, 260, mode='foot', zone=1, gloss=.12), part(shoe(tong), SLO, SHI, .0036, 170, mode='foot', zone=1, gloss=.1, tint=.97), so] + laces(), lambda p: np.minimum(shoe(up)(p), s(p))

# ---------- making them ----------
def cover(f, b, bn):
    """For each point of her body: how far the garment reaches above it, and whether it is well inside. 0: bare."""
    F = lambda p: np.concatenate([f(c) for c in np.array_split(p, 8)]); inside = F(b) < -.0015; out = np.zeros(len(b)); live = inside.copy()
    for d in np.arange(.004, .25, .004):
        if not live.any(): break
        i = np.where(live)[0]; ok = f(b[i] + bn[i] * d) < 0; out[i[ok]] = d; live[i[~ok]] = False
    near = cKDTree(b).query_ball_point(b, .024); deep = np.array([inside[k].all() for k in near]); q = np.where(inside, np.clip(np.round((out + .002) * 500), 1, 127), 0).astype(int); return q | (deep << 7)
def make(id):
    f, layer, hat = G[id]; np.random.seed(zlib.crc32(id.encode()) % 2 ** 31); D = np.load('/tmp/girl/doll.npz'); b, bn = D['v'], D['n']; parts, cov = f(); M = V(-1, 1, 1); body = (np.r_[b, b * M], np.r_[bn, bn * M])
    B = [np.load('/tmp/girl/dollmesh.npz')]; bake(parts, headmesh() + [(B[0]['v'], B[0]['t'])]); write(id, parts, (b, bn), cover(cov, b, bn) if cov else None, dict(layer=layer, **({'hat': hat} if hat else {}))); return id
if __name__ == '__main__':
    ids = sys.argv[1:] or list(G)
    with Pool(2) as p: list(p.imap_unordered(make, ids))
