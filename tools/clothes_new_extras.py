"""Even more bags, jewelry, hats, glasses and hair clips. Same tools as clothes.py. Names, prices and colors: src/data/clothes-new-extras.json.
usage: python3 tools/clothes.py [id …], then the same with FINE=1."""
from clothes import *
from scipy.spatial import cKDTree
from clothes_more import tilted, specs, lensline, chainline, ring, SHOULDER

# ---------- helpers ----------
def join(ps, **kw):
    """Many small pieces of one color as one."""
    o = np.cumsum([0] + [len(p['v']) for p in ps]); r = {**ps[0], **kw}
    for k in ('v', 'n', 'tint', 'loose', 'w'): r[k] = np.concatenate([p[k] for p in ps])
    r['t'] = np.concatenate([p['t'] + a for p, a in zip(ps, o)]); return r
def ball(c, r, k=1, B=None, **kw):
    """A round or oval bead. r: one size or three, B: which way it is turned."""
    s = trimesh.creation.icosphere(k + (FINE and k < 2)); n = np.array(s.vertices); r = V(1, 1, 1) * r; B = np.eye(3) if B is None else B; return dict(finish(np.asarray(c) + (n * r) @ B.T, unit((n / r) @ B.T), np.array(s.faces), kw.pop('half', False), **{'gloss': .9, **kw}), floor=.55)
def facing(z, up=(0, 1., 0)): z = unit(V(*z)); x = unit(np.cross(V(*up), z)); return np.stack([x, np.cross(z, x), z], 1)
def turned(B, deg): return B @ rot([0, 0, 1], deg)
def slab(s, c, B, th=.006, dome=.3, bend=0., bevel=.82, lite=False, **kw):
    """A flat shape with soft edges and a gently rounded face. s: outline around the middle, B: how it is turned, bend: how far its edges fall back."""
    n = len(s); r = np.hypot(*s.T)
    if lite:        # petals and leaves: only an edge, a rise and a middle
        v = np.r_[np.c_[s, -bend * r ** 2], np.c_[s * .6, r * 0 + th - bend * (.6 * r) ** 2], [[0, 0, (1 + dome) * th], [0, 0, -th * .4]]]; d = unit(np.c_[s, 0 * r]); nn = unit(np.r_[d * .7 + V(0, 0, .7), d * .15 + V(0, 0, 1.), [[0, 0, 1.], [0, 0, -1.]]]); i = np.arange(n); j = (i + 1) % n; t = np.r_[np.c_[i, j, i + n], np.c_[j, j + n, i + n], np.c_[i + n, j + n, i * 0 + 2 * n], np.c_[j, i, i * 0 + 2 * n + 1]]
        fn = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); want = np.r_[np.ones(3 * n), -np.ones(n)]; bad = fn[:, 2] * want < 0; t[bad] = t[bad][:, ::-1]; return dict(finish(v @ B.T + c, nn @ B.T, t, kw.pop('half', False), **kw), floor=.6)
    R = [(1., -1, 0), (1., .1, .4), (bevel, 1., .9), (.45, 1. + dome * .8, 1.)]; vs = []
    for k, z, _ in R: q = s * k; vs.append(np.c_[q, z * th - bend * (q ** 2).sum(1)])
    v = np.concatenate(vs + [[[0, 0, (1 + dome) * th]]]); d = unit(np.c_[s, 0 * r]); ns = [d * 1. + V(0, 0, -.4), d * .8 + V(0, 0, .7), d * .25 + V(0, 0, 1.), d * .10 * dome + V(0, 0, 1.)]; nn = unit(np.concatenate(ns + [[[0, 0, 1.]]])); nn = unit(nn + np.c_[2 * bend * v[:, :2], 0 * v[:, 0]])
    i, j = np.meshgrid(np.arange(3), np.arange(n), indexing='ij'); j2 = (j + 1) % n; a, b, cc, e = i * n + j, i * n + j2, (i + 1) * n + j, (i + 1) * n + j2; t = np.concatenate([np.stack([a, cc, b], -1).reshape(-1, 3), np.stack([b, cc, e], -1).reshape(-1, 3), [[3 * n + k, 4 * n, 3 * n + (k + 1) % n] for k in range(n)], [[0, k, k + 1] for k in range(1, n - 1)]])
    fn = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); bad = (fn * nn[t].sum(1)).sum(1) < 0; t[bad] = t[bad][:, ::-1]
    return dict(finish(v @ B.T + c, nn @ B.T, t, kw.pop('half', False), **kw), floor=.5)
def pts2(kind, n=20): return shape2d(kind, n * 2 if FINE else n)
def on(d, k): d = unit(V(*d)); return HO + d / np.linalg.norm(d / HE) * k       # a point k times as far out as her head, in that direction
def out(q): return unit((np.asarray(q) - HO) / HE ** 2)       # straight out from her head there
def hairline(lean=12, a0=1.78, k=1.08, n=27, drop=0.):
    """The line of a headband from ear to ear. lean: how far forward it goes at the top."""
    L = np.radians(lean); u = V(0, np.cos(L), np.sin(L)); a = np.linspace(-a0, a0, n); d = np.sin(a)[:, None] * V(1, 0, 0) + np.cos(a)[:, None] * u; k = np.broadcast_to(k, n); return a, HO + d / np.linalg.norm(d / HE, axis=1)[:, None] * k[:, None]
def ringed(deg, w, k=1.04, f=.11): N_ = tiltn(deg, w)[0]; return hat(k, V(0, 1, 0), 9) | dict(b=[round(float(x), 4) for x in N_] + [w, f])
def circlet(deg, w, k, n=40, a0=np.pi, dy=0.):
    """A line around her head where the slanted plane of a hat cuts it."""
    N_, W_ = tiltn(deg, w); f = unit(np.cross(V(1., 0, 0), N_)); f = f * np.sign(f[2]); a = np.linspace(-a0, a0, n, endpoint=a0 < 3); c = N_ * W_; c = c + (HO - c) - N_ * ((HO - c) @ N_); d = np.sin(a)[:, None] * V(1, 0, 0) + np.cos(a)[:, None] * f; r = np.zeros(n)
    lo, hi = np.zeros(n), np.full(n, .5)
    for _ in range(26): r = (lo + hi) / 2; ins = ell(c + d * r[:, None], HO, HE * k) < 0; lo, hi = np.where(ins, r, lo), np.where(ins, hi, r)
    return a, c + d * r[:, None] + N_ * dy
UP = lambda p: p - hp(HO)
hk = dict(mode='head')
def blossom(c, B, r, petals=5, zone=0, deep=.35, rnd=0., mid=GOLD, layers=1, n=10, wide=.98, **kw):
    """A cloth flower: rounded petals that rise from the middle."""
    ps = []
    for l in range(layers):
        for i in range(petals):
            a = 2 * np.pi * (i + .5 * l) / petals + rnd; R_ = r * (1 - .32 * l); d = V(np.sin(a), np.cos(a), 0); Q = np.stack([V(np.cos(a), -np.sin(a), 0), d * np.cos(deep + .35 * l) + V(0, 0, np.sin(deep + .35 * l)), 0 * d], 1); Q[:, 2] = np.cross(Q[:, 0], Q[:, 1]); s = pts2('round', n); s = np.c_[s[:, 0] * R_ * (wide * np.pi / petals), s[:, 1] * R_ * .5]; s[:, 0] *= 1 + .25 * s[:, 1] / (R_ * .5)
            ps.append(slab(s, c + B @ (Q @ V(0, R_ * .52, 0) + V(0, 0, .004 * l * r / .03)), B @ Q, r * .05, -.8, 0., .7, lite=n < 10, **{'mode': 'head', 'zone': zone, 'gloss': .08, 'tint': 1. if (i + l) % 2 else .95, **kw}))
    return [join(ps, floor=.7)] + ([ball(c + B @ V(0, 0, r * .16), r * V(.21, .21, .16), 0 if r < .05 else 1, B, mode='head', zone=mid, gloss=.3)] if mid is not None else [])
def leaf(c, B, l, w, **kw): u = np.linspace(-1, 1, 7); s = np.r_[np.c_[w * (1 - np.abs(u) ** 1.8), u * l], np.c_[-w * (1 - np.abs(u[1:-1]) ** 1.8), u[1:-1] * l][::-1]]; return slab(s, c, B, l * .10, .3, 2.5, .6, **{'mode': 'head', 'gloss': .1, **kw})

# ---------- hair clips ----------
@garment('knot-headband', 9, press())
def g():
    a, q = hairline(k=1.09); u = np.cos(a).clip(0, 1); w = .011 + .021 * u ** .7; w[13] = .016; w[[12, 14]] = .023; kw = dict(gloss=.12, pat=P['satin'], **hk); c = on((0, np.cos(.21), np.sin(.21)), 1.12); B = facing(out(c), (0, -.2, 1)); L = lambda p: (p - hp(c)) @ B
    f = lambda p: (lambda z: smin(ell(z, V(0, 0, 0), V(.024, .046, .021)), smin(ell(mir(z), V(.032, 0, -.004), V(.026, .040, .016)), 9 + 0 * z[:, 0], .01), .006) + .0020 * np.sin(z[:, 0] * 260 + z[:, 1] * 60))(L(p)); return [ribbon(hp(q), w, .0075 + .004 * u, 8, up=UP, **kw), part(f, hp(c) - .085, hp(c) + .085, .0052, 420, half=False, **kw)], None
@garment('pearl-headband', 9, press(16))
def g():
    a, q = hairline(16, k=1.075, n=29); e = np.linspace(-1.42, 1.42, 23); _, p = hairline(16, 1.42, 1.115, 23); r = .0078 + .0072 * np.cos(e * 1.08).clip(0, 1); return [ribbon(hp(q), .0075, .0045, 6, up=UP, zone=1, gloss=.6, pat=P['satin'], **hk), join([ball(hp(c), k * 1.05, 1, **hk) for c, k in zip(p, r)])], None
@garment('leaf-headband', 9, press(18))
def g():
    a, q = hairline(18, k=1.075); ps = []; e = np.linspace(.13, 1.42, 9); L = np.radians(18); u = V(0, np.cos(L), np.sin(L)); m = V(0, -np.sin(L), np.cos(L))
    for i, x in enumerate(e):
        for sg in (1, -1): c = on(np.sin(x) * V(1, 0, 0) + np.cos(x) * u + sg * m * .075, 1.10 + .012 * (i % 2)); t = -np.cos(x) * V(1, 0, 0) + np.sin(x) * u + sg * m * .55 ; z = out(c); ps.append(leaf(hp(c), facing(z + .18 * sg * m, t), .034 - .008 * x, .0125 - .002 * x, gloss=.75, tint=1 - .06 * (i % 2)))
    return [ribbon(hp(q), .0042, .0040, 6, up=UP, gloss=.8, **hk), join(ps, half=True, floor=.6)], None
@garment('zigzag-headband', 9, press(10))
def g():
    n = 47; a, q = hairline(10, 1.72, 1.075, n); L = np.radians(10); m = V(0, -np.sin(L), np.cos(L)); z = np.where(np.arange(n) % 4 < 2, 1, -1) * .0125 * np.cos(a * .8).clip(0, 1); q = np.array([on(p - HO + m * d * 1.25, 1.08) for p, d in zip(q, z)]); return [ribbon(hp(q), .0066, .0062, 6, up=UP, gloss=.7, **hk)], None
@garment('scarf-headband', 9, press(14))
def g():
    a, q = hairline(14, 1.95, 1.09, 31); u = np.cos(a * .8).clip(0, 1); kw = dict(gloss=.45, pat=P['satin'], **hk); w = .012 + .026 * u ** .7; fold = [ribbon(hp(q + V(0, -np.sin(.24), np.cos(.24)) * o), w * s, t, 7, up=UP, tint=tn, **kw) for o, s, t, tn in ((0, 1., .0068, 1.), (-.010, .42, .0105, .95))]
    c = on((.97, -.10, -.12), 1.12); k = hp(c); z = unit(V(.95, 0, .1)); tails = []
    for (x, l, s) in ((.018, .19, .3), (-.022, .15, -.25)): e = np.linspace(0, 1, 8); p = k + np.stack([.014 + .030 * e - .012 * np.sin(e * 5), -.010 - l * e, x * (.3 + e) + .010 * np.sin(e * 6 + s)], 1); tails.append(ribbon(p, .010 + .013 * np.sin(e * 2.6), .0032, 6, up=lambda p: z, zone=0, **kw))
    return fold + [bow(k + z * .012, .040, tuple(z), faces=260, tails=False, **kw)] + tails, None
@garment('twist-band', 9, ringed(12, .098))
def g():
    a, q = circlet(12, .098, 1.09, 44); w = np.where(np.abs(a) < .26, .016 + .10 * np.abs(a), .042 - .016 * ss(1.0, 2.4, np.abs(a))); kw = dict(pat=P['rib'], gloss=.04, **hk); c = q[np.argmin(np.abs(a))]; B = facing(out(c)); x = np.linspace(-1, 1, 9)
    tw = [ribbon(hp(c + np.stack([x * .050, sg * .022 * np.sin(x * 1.5), .012 + .007 * sg * np.cos(x * 1.5) - 4 * (x * .05) ** 2], 1) @ B.T), .0215, .0080, 8, up=lambda p: B[:, 2], tint=1.02, **kw) for sg in (1, -1)]; return [ribbon(hp(q), w, .0075, 8, closed=True, up=UP, **kw)] + tw, None
@garment('flower-crown', 9, ringed(20, .118))
def g():
    a, q = circlet(20, .118, 1.10, 36); rng = np.random.default_rng(3); big, small, lv = [], [], []; e = np.linspace(-2.5, 2.5, 13); _, p = circlet(20, .118, 1.125, 13, 2.5); up_ = tiltn(20, 0)[0]
    for i, c in enumerate(p):
        z = out(c) + .35 * up_; s = (.050 if i % 2 == 0 else .034) * (1.05 - .10 * abs(e[i])); (big if i % 2 == 0 else small).append(blossom(hp(c + up_ * rng.uniform(-.006, .008)), facing(z), s, 5, zone=0 if i % 2 == 0 else 1, layers=2 if i % 2 == 0 else 1, rnd=rng.uniform(0, 6), n=8))
        for sg in (1, -1): t = unit(np.cross(up_, out(c))) * sg + up_ * rng.uniform(-.7, .7); c2 = on(c - HO + t * .036, 1.10); lv.append(leaf(hp(c2), facing(out(c2) + .2 * up_, t), .026, .010, zone=2, lite=True, tint=rng.uniform(.88, 1.08)))
    return [ribbon(hp(q), .0055, .0055, 5, closed=True, up=UP, zone=2, tint=.8, **hk)] + [join([f[0] for f in l]) for l in (big, small)] + [join([f[1] for f in l + m]) for l, m in ((big, small),)] + [join(lv, floor=.6)], None
@garment('tiara', 9, press(26))
def g():
    a, q = hairline(26, 1.30, 1.075, 31); L = np.radians(26); u = V(0, np.cos(L), np.sin(L)); m = V(0, -np.sin(L), np.cos(L)); ps = [ribbon(hp(q), .0052, .0045, 6, up=UP, gloss=.9, **hk)]; gem, prl = [], []
    P_ = lambda x, h: on(np.sin(x) * V(1, 0, 0) + np.cos(x) * u, 1.075) + (out(on(np.sin(x) * V(1, 0, 0) + np.cos(x) * u, 1.)) * .55 + m * .45 + V(0, .5, 0)) * h; X = [0, .25, .47, .67, .84]; HT_ = [.066, .050, .039, .030, .020]
    for i, (x, h) in enumerate(zip(X, HT_)):
        w = .125 if i == 0 else .10 - .008 * i; e = np.linspace(-1, 1, 9); arc = np.array([P_(x + w * np.sin(k * 1.57) * (1. if abs(k) < 1 else 1), h * (1 - abs(k)) ** .62) for k in e])
        ps.append(ribbon(hp(arc), .0030, .0030, 5, gloss=.9, half=i > 0, **hk)); c = P_(x, h * .42); B = facing(m + .4 * u, u); (gem if i else ps).append(ball(hp(c), V(.0088, .0125, .0065) * (1 - .10 * i), 1, B, half=i > 0, zone=1, gloss=1., **hk)); (prl if i else ps).append(ball(hp(P_(x, h * 1.07)), .0070 - .0007 * i, 1, half=i > 0, zone=2, **hk))
    return ps + [join(gem), join(prl)], None
@garment('flower-claw', 9, pinned((0, .10, -1), .15))
def g():
    c = hp(on((0, .10, -1), 1.13)); B = facing((0, .08, -1)); return [dict(p, gloss=.5) for p in blossom(c + B @ V(0, 0, -.004), B, .100, 5, deep=.38, mid=None, wide=.74, n=12)] + [join([ribbon(c + B @ V(0, 0, .01) + np.array([V(0, 0, 0), V(np.sin(t) * .010, np.cos(t) * .010, .018), V(np.sin(t) * .020, np.cos(t) * .020, .030)]) @ B.T, .0026, .0026, 5, zone=1, gloss=.4, **hk) for t in np.linspace(0, 6.28, 6)[:-1]] + [ball(c + B @ V(0, 0, .014), V(.014, .014, .010), 1, B, zone=1, gloss=.4, **hk)])], None
def dotted(places, make): return [join([make(hp(on(d, k)), turned(facing(out(on(d, k))), t), s) for d, k, t, s in places], half=True, floor=.6)]
@garment('star-clips', 9, pinned((.68, .58, .53), .125, both=True))
def g(): return dotted([((.52, .74, .52), 1.085, 12, .026), ((.70, .56, .52), 1.09, -14, .021), ((.80, .36, .52), 1.09, 20, .017)], lambda c, B, s: slab(pts2('star', 20) * s, c, B, .0045, .8, 4., .80, gloss=.9, **hk)), None
@garment('butterfly-clips', 9, pinned((.66, .60, .53), .15, both=True))
def g():
    a = np.linspace(0, 2 * np.pi, 18, endpoint=False); wing = lambda x, y, w, h, t: (np.stack([np.sin(a) * w * (1 + .25 * np.cos(a)), np.cos(a) * h], 1) @ np.array([[np.cos(t), np.sin(t)], [-np.sin(t), np.cos(t)]]).T) + [x, y]; w_, b_ = [], []
    for d, k, t, s in [((.42, .84, .48), 1.09, -22, 1.05), ((.68, .60, .56), 1.095, 16, 1.), ((.86, .30, .50), 1.095, -10, .85)]:
        c = hp(on(d, k)); B = turned(facing(out(on(d, k))), t)
        for sg in (1, -1):
            Q = B @ rot([0, 1, 0], -34 * sg)
            for x, y, w, h, r in ((.021, .012, .019, .016, -.5), (.015, -.013, .0125, .0125, .5)): o = V(x * sg, y, 0) * s; w_.append(slab(wing(0, 0, w, h, r * sg) * s, c + Q @ o + B[:, 2] * .005, Q, .0024, .6, 0, .8, gloss=.8, **hk))
        b_.append(ball(c + B[:, 2] * .007, V(.0034, .017, .0040) * s, 1, B, zone=1, gloss=.8, **hk))
    return [join(w_, half=True, floor=.65), join(b_, half=True, floor=.65)], None
@garment('little-bows', 9, pinned((.80, .50, .42), .095, both=True))
def g(): c = on((.80, .50, .42), 1.115); return [dict(bow(hp(c), .054, tuple(out(c)), (.1, 1, 0), 300, gloss=.10, pat=P['satin'], **hk), half=True)], None
@garment('silk-ribbon', 9, pinned((0, .05, -1), .20))
def g():
    c = hp(on((0, .30, -1), 1.17)); kw = dict(gloss=.45, pat=P['satin'], **hk); e = np.linspace(0, 1, 14); ps = [bow(c, .085, (0, .22, -1), faces=480, tails=False, half=True, **kw)]
    ps.append(ribbon(np.stack([.012 + .040 * e + .012 * np.sin(e * 7), c[1] - .010 - .42 * e, c[2] - .012 - .018 * np.sin(e * 3.1) - .006 * np.sin(e * 9)], 1), .012 + .006 * e, .0032, 6, up=lambda p: V(.2, 0, -1), half=True, loose=lambda v, n: ss(c[1] - .05, c[1] - .42, v[:, 1]) * .5, **kw)); return ps, None
@garment('tortoise-barrette', 9, pinned((0, .24, -1), .135))
def g():
    a = np.linspace(-.42, .42, 13); L = lambda y, k: np.array([on((np.sin(t), y, -np.cos(t)), k) for t in a]); q = L(.24, 1.105); e = np.abs(np.linspace(-1, 1, 13)); return [ribbon(hp(q), .033 * (1 - e ** 8 * .5), .0085, 10, up=UP, pat=P['leopard'], gloss=.8, **hk), ribbon(hp(L(.24, 1.125)[1:-1]), .0030, .0040, 5, up=UP, zone=GOLD, gloss=.9, **hk)], None
@garment('silk-flower', 9, pinned((.84, .30, .46), .11))
def g(): c = on((.84, .30, .46), 1.10); B = facing(out(c) + V(0, 0, .20)); return [p for l, (r, d) in enumerate(((.066, .20), (.052, .55), (.036, .90))) for p in blossom(hp(c) + B[:, 2] * .004 * l, B, r, 5 if l else 6, deep=d, rnd=.6 * l, mid=None, pat=P['satin'])] + [ball(hp(c) + B[:, 2] * .024, .012, 1, zone=1, gloss=.5, **hk)], None

# ---------- hats ----------
Q14 = lambda deg=15, w=.040, k=1.045: hat(k, *tiltn(deg, w))
def angle(q): return np.arctan2(q[:, 0], q[:, 2] + .014)
def far(q): return np.hypot(q[:, 0], q[:, 2] + .014)
def visorf(y0=.060, w=.170, l=.150, z0=.160, curve=1.9, slope=.16, th=.0058, drop=1.0, r0=.200):
    """The peak of a cap. l: how long, curve: how much its sides bend down."""
    def f(q): z = q[:, 2] - z0; y = y0 - slope * z - drop * z ** 2 * (z > 0) - curve * q[:, 0] ** 2; return smax(smax(np.abs(q[:, 1] - y) * .92 - th, (np.hypot(q[:, 0] / w, z / l) - 1) * min(w, l), .006), r0 - far(q), .004)
    return f
def loop(up, y, w, th, a=.2245, b=.2265, zc=-.014, sq=0., **kw):
    """A smooth band all round a crown, in the hat's own space."""
    t = np.linspace(0, 2 * np.pi, 40, endpoint=False); q = up(np.stack([a * np.sin(t), y + sq * np.cos(t), zc + b * np.cos(t)], 1)); c = up(V(0, y, zc)); return ribbon(q, w * HS, th, 7, closed=True, up=lambda p: unit(p - c), **{'mode': 'head', 'floor': .5, **kw})
VBOX = (HLO(-.16, .05)[:2] + [.06 * HS], HHI(.14, .40))
@garment('soft-cap', 9, Q14())
def g():
    L, up = tilted(15); C_ = V(0, .058, -.014); dome = lambda q: ell(q, C_, V(.2170, .210, .2200)) + .0022 * np.sin(angle(q) * 5 + q[:, 1] * 40) * ss(.10, .16, q[:, 1]) * ss(.27, .20, q[:, 1]); back = lambda q: ell(q * V(1, 1, 1) - V(0, .062, -.225), V(0, 0, 0), V(.058, .036, .06)); c = lambda q: smax(smax(dome(q), .040 - q[:, 1], .006), -back(q), .006)
    sm = lambda q: c(q) + .0030 * np.exp(-((np.abs(((angle(q) / (np.pi / 3) + .5) % 1) - .5) * np.pi / 3 * far(q)) / .0040) ** 2); st = lambda v, n: 1 - .07 * (np.sin(np.hypot(v[:, 0], v[:, 2] - .2) * 330) > .8)
    a = np.linspace(np.pi - .42, np.pi + .42, 9); tab = ribbon(up(np.stack([np.sin(a) * .221, .046 + 0 * a, -.014 + np.cos(a) * .224], 1)), .0125, .0045, 6, up=UP, tint=.94, **hk); bk = ribbon(up([V(-.012, .046, -.242), V(.012, .046, -.242)]), .0165, .0040, 6, up=UP, zone=GOLD, gloss=.8, **hk)
    return [part(L(sm), HLO(-.02), HHI(.30), .0066, 950, gloss=.03, **hk), part(L(visorf(l=.158, curve=2.6)), *VBOX, .0056, 520, zone=1, tint=st, gloss=.03, **hk), ball(up(C_ + V(0, .211, 0)), .0120, 1, zone=0, gloss=.05, **hk), tab, bk], None
@garment('trucker-cap', 9, Q14())
def g():
    L, up = tilted(15); C_ = V(0, .060, -.014); dome = lambda q: ell(q, C_ + V(0, .004, .012), V(.216, .222, .206)); body = lambda q: smax(dome(q), .044 - q[:, 1], .006); cut = lambda q: np.abs(angle(q)) - 1.02 + .25 * ss(.12, .28, q[:, 1]); fr = lambda q: smax(body(q) - .0030, cut(q) * .18, .003); bk = lambda q: smax(body(q), -cut(q) * .18 - .004, .003)
    mesh = lambda v, n: .86 + .14 * (np.sin((v[:, 0] + v[:, 1]) * 330) * np.sin((v[:, 1] - v[:, 0] + v[:, 2]) * 330) > -.2); rope = visorf(w=.176, l=.150, curve=.95, slope=.10, drop=.4); a = np.linspace(-.82, .82, 15); q = np.stack([np.sin(a) * .2235, .064 - .9 * (np.sin(a) * .21) ** 2 * .9, -.002 + np.cos(a) * .213], 1)
    return [part(L(fr), HLO(-.02), HHI(.31), .0062, 560, gloss=.02, **hk), part(L(bk), HLO(-.02), HHI(.31), .0062, 620, zone=1, pat=P['crochet'], tint=mesh, gloss=.02, **hk), part(L(rope), *VBOX, .0056, 480, zone=1, gloss=.03, **hk), ribbon(up(q), .0040, .0040, 6, up=UP, zone=2, **hk), ball(up(C_ + V(0, .226, .010)), .0120, 1, zone=1, gloss=.05, **hk)], None
@garment('baker-cap', 9, hat(1.045, *tiltn(14, .052), .95))
def g():
    L, up = tilted(14); C_ = V(0, .142, -.026); top = lambda q: smin(ell(q, C_, V(.262, .118, .258)), smax(ell(q, HO, HE * 1.115), q[:, 1] - .15, .02), .03); k = 8; se = lambda q: np.abs(((angle(q) / (2 * np.pi / k)) % 1) - .5) * 2 * np.pi / k * far(q)
    c = lambda q: smax(top(q) + .0060 * np.exp(-(se(q) / .008) ** 2) * ss(.08, .15, q[:, 1]) - .0030 * np.cos(angle(q) * 24) * np.exp(-((q[:, 1] - .078) / .020) ** 2), .052 - q[:, 1], .006); bd = lambda q: smax(np.abs(ell(q, HO, HE * 1.125)) - .0060, np.abs(q[:, 1] - .056) - .014, .005)
    return [part(L(c), HLO(-.02, .30), HHI(.30, .30), .0068, 1300, pat=P['wool'], gloss=.02, **hk), part(L(bd), HLO(-.02), HHI(.16), .0060, 420, pat=P['wool'], tint=.90, **hk), part(L(visorf(.060, .160, .098, .165, 2.6, .35, .0066, .5, .205)), *VBOX, .0056, 380, pat=P['wool'], tint=.95, **hk), ball(up(C_ + V(0, .120, 0)), V(.017, .010, .017), 1, pat=P['wool'], **hk)], None
@garment('cowboy-hat', 9, hat(1.045, *tiltn(15, .044)))
def g():
    L, up = tilted(15); crown = [(.02, .222, .226, -.014), (.10, .213, .222, -.014), (.20, .197, .215, -.014), (.30, .176, .200, -.014), (.40, .150, .180, -.014)]; tb = lambda q: tube(q, crown, 2.1)
    top = lambda q: .322 + .60 * (q[:, 2] + .014) ** 2 * (q[:, 2] > -.014) - .15 * (q[:, 2] + .014) ** 2 - .035 * np.exp(-(q[:, 0] / .040) ** 2) - .9 * np.abs(q[:, 0]) ** 2.2; c = lambda q: smax(smax(smax(tb(q), q[:, 1] - top(q), .026), .042 - q[:, 1], .004), -ell(mir(q), V(.190, .300, .105), V(.075, .100, .080)), .035)
    def brim(q): r = np.hypot(q[:, 0] / .98, (q[:, 2] + .014) / 1.0); a = angle(q); s = np.sin(a) ** 2; e = np.maximum(0, r - .215); y = .066 - .10 * e + (3.6 * e ** 1.6) * s ** 1.6 - .55 * e * np.maximum(0, np.cos(a)) ** 3 - .25 * e * np.maximum(0, -np.cos(a)) ** 3; lim = .345 + .030 * np.cos(a) ** 2; return smax(smax((np.abs(q[:, 1] - y) - .0060) * (1 - .30 * s * ss(.24, .34, r)), r - lim, .008), .196 - r, .004)
    b = lambda q: smax(np.abs(tb(q) - .0030) - .0050, np.abs(q[:, 1] - .088) - .011, .004); e = lambda a: up(np.stack([np.sin(a) * .222, .088 + 0 * a, -.014 + np.cos(a) * .230], 1)); m = [ball(p, .0095, 1, zone=2, gloss=.8, **hk) for p in e(np.linspace(-2.6, 2.6, 13))]
    return [part(L(c), HLO(-.02), HHI(.40), .0070, 820, pat=P['wool'], gloss=.02, **hk), part(L(brim), HLO(-.16, .39), HHI(.30, .39), .0066, 900, pat=P['wool'], gloss=.02, **hk), part(L(b), HLO(-.02), HHI(.20), .0056, 420, zone=1, gloss=.2, **hk), join(m)], None
@garment('boater', 9, hat(1.045, *tiltn(13, .050), .92))
def g():
    L, up = tilted(13); tb = lambda q: tube(q, [(.0, .222, .224, -.014), (.30, .216, .218, -.014)], 2.); c = lambda q: smax(smax(tb(q), q[:, 1] - .254 + .28 * far(q) ** 2, .012), .050 - q[:, 1], .004); brim = lambda q: smax(smax(np.abs(q[:, 1] - .066 + .02 * (far(q) - .2)) - .0072, far(q) - .345, .006), .200 - far(q), .004); 
    c0 = up(V(.226, .116, .010)); B = facing((1, .05, .04)); kn = [ribbon(c0 + np.array([V(sg * .006, 0, .006), V(sg * .036, .004, .010), V(sg * .062, .0, .002)]) @ B.T, [.018, .027, .030], .0050, 6, up=lambda p: B[:, 2], zone=1, gloss=.15, **hk) for sg in (1, -1)] + [ribbon(c0 + np.array([V(0, .026, .010), V(0, 0, .015), V(0, -.026, .010)]) @ B.T, .013, .0060, 6, up=lambda p: B[:, 2], zone=1, tint=.92, **hk)]
    return [part(L(c), HLO(-.02), HHI(.26), .0066, 650, pat=P['straw'], **hk), part(L(brim), HLO(-.12, .37), HHI(.20, .37), .0062, 850, pat=P['straw'], **hk), loop(up, .116, .036, .0060, .2205, .2225, zone=1, gloss=.15), loop(up, .116, .0085, .0085, .2205, .2225, zone=2, gloss=.15)] + kn, None
@garment('fedora', 9, hat(1.045, *tiltn(11, .052)))
def g():
    L, up = tilted(11); crown = [(.02, .222, .226, -.014), (.10, .212, .218, -.014), (.20, .196, .208, -.014), (.30, .166, .190, -.014), (.36, .145, .172, -.014)]; tb = lambda q: tube(q, crown, 2.05); c = lambda q: smax(smax(smax(tb(q), q[:, 1] - .292 - .04 * (q[:, 2] + .014) + .036 * np.exp(-(q[:, 0] / .050) ** 2) * ss(.16, .05, q[:, 2]) + .8 * np.abs(q[:, 0]) ** 2, .022), .050 - q[:, 1], .004), -ell(mir(q), V(.145, .300, .150), V(.066, .100, .075)), .030)
    def brim(q): r = far(q); a = angle(q); e = np.maximum(0, r - .21); y = .070 + 2.4 * e ** 1.5 * np.maximum(0, -np.cos(a)) ** 1.2 - .42 * e * np.maximum(0, np.cos(a)) ** 1.5 + .9 * e ** 1.4 * np.sin(a) ** 4; return smax(smax((np.abs(q[:, 1] - y) - .0058) * .92, r - .292, .007), .196 - r, .004)
    b = lambda q: smax(np.abs(tb(q) - .0028) - .0050, np.abs(q[:, 1] - .100) - .024, .004); c0 = up(V(.221, .100, .0)); B = facing((1, .1, .0)); kn = ribbon(c0 + np.array([V(-.022, 0, .003), V(-.018, 0, .010), V(.018, 0, .010), V(.022, 0, .003)]) @ B.T, .026, .0045, 6, up=lambda p: B[:, 2], zone=1, tint=.92, **hk)
    fe = leaf(c0 + B @ V(.004, .052, .012), facing(B[:, 2], B[:, 1] + .35 * V(0, 0, -1)), .056, .0125, zone=2, tint=1.); return [part(L(c), HLO(-.02), HHI(.34), .0068, 900, pat=P['wool'], gloss=.02, **hk), part(L(brim), HLO(-.14, .32), HHI(.22, .32), .0062, 850, pat=P['wool'], gloss=.02, **hk), part(L(b), HLO(-.02), HHI(.20), .0056, 420, zone=1, gloss=.15, **hk), kn, fe], None
@garment('sun-visor', 9, ringed(14, .046, f=.10))
def g():
    L, up = tilted(14); tb = lambda q: ell(q, HO, HE * 1.115); st = lambda v, n: 1 - .07 * (np.sin(np.hypot(v[:, 0], v[:, 2] - .2) * 330) > .8)
    return [loop(up, .070, .027, .0075, .2150, .2130, gloss=.03), loop(up, .070, .0060, .0105, .2150, .2130, zone=1), part(L(visorf(.056, .180, .160, .150, 1.7, .20)), *VBOX, .0056, 520, zone=0, tint=st, gloss=.05, **hk)], None
@garment('straw-visor', 9, ringed(15, .048, f=.10))
def g():
    L, up = tilted(15); tb = lambda q: ell(q, HO, HE * 1.115); lim = lambda a: .225 + .165 * np.maximum(0, np.cos(a * .62)) ** .8
    def brim(q): r = far(q); a = angle(q); e = np.maximum(0, r - .205); return smax(smax((np.abs(q[:, 1] - .062 + .22 * e + 1.1 * e ** 2 - .9 * e * np.sin(a) ** 2 * 0) - .0062) * .92, r - lim(a), .007), .200 - r, .004)
    c = up(V(0, .072, -.236)); return [loop(up, .076, .026, .0080, .2145, .2125, zone=1, pat=P['satin'], gloss=.2), part(L(brim), HLO(-.18, .41), HHI(.18, .41), .0062, 900, pat=P['straw'], **hk), bow(c, .062, (0, .15, -1), faces=280, half=True, zone=1, pat=P['satin'], gloss=.2, **hk)], None
@garment('trapper-hat', 9, hat(1.045, *tiltn(12, .020)))
def g():
    L, up = tilted(12); fz = lambda q, a=.0042: a * np.sin(q[:, 0] * 190) * np.sin(q[:, 1] * 190) * np.sin(q[:, 2] * 190); c = lambda q: smax(ell(q, HO + V(0, .006, 0), HE * V(1.135, 1.16, 1.135)) + .0035 * np.exp(-(q[:, 0] / .006) ** 2), .055 - q[:, 1], .01); u = lambda q: ell(q, HO, HE * 1.17)
    fr = lambda q: smax(smax(np.abs(u(q) - .004) - .0165, np.abs(q[:, 1] - .118) - .044, .014), .02 - q[:, 2], .014) - fz(q); side = lambda q: smax(smax(np.abs(u(np.c_[q[:, 0], np.maximum(q[:, 1], .02 + 0 * q[:, 1]), q[:, 2]]) - .003 * 0) - .0165, smax(q[:, 1] - .110, -.150 - q[:, 1] + 2.6 * (q[:, 2] + .012) ** 2 / .16, .01), .014), np.abs(q[:, 2] + .020) - .072 - .05 * ss(-.05, .07, q[:, 1]), .014) - fz(q); bk = lambda q: smax(smax(np.abs(u(q) - .002) - .0165, np.abs(q[:, 1] - .058) - .050, .012), q[:, 2] + .02, .012) - fz(q)
    fur = lambda q: np.minimum(np.minimum(fr(q), side(q)), bk(q)); return [part(L(c), HLO(-.02), HHI(.32), .0066, 700, pat=P['leather'], gloss=.12, **hk), part(L(fur), HLO(-.26, .28), HHI(.22, .28), .0060, 2100, zone=1, pat=P['wool'], gloss=.02, soft=1, **hk)], None
@garment('earflap-hat', 9, hat(1.045, *tiltn(14, .0)))
def g():
    Nb, Wb = tiltn(14, .040); L, up = tilted(14); u = lambda q: ell(q, HO + V(0, .004, 0), HE * V(1.13, 1.17, 1.13)); d = lambda q: smax(u(q), .040 - q[:, 1], .008); flap = lambda q: smax(np.abs(ell(np.c_[q[:, 0], np.maximum(q[:, 1], .035), q[:, 2]], HO, HE * 1.125) - .001) - .0085, smax(q[:, 1] - .075, np.hypot((q[:, 2] + .014) / .080, (q[:, 1] - .045) / .165) * .08 - .08, .008), .008)
    fold = lambda q: smax(np.abs(ell(q, HO, HE * 1.15)) - .0075, np.abs(q[:, 1] - .058) - .019, .007); pc = HO + V(0, HE[1] * 1.17 + .036, 0); fz = lambda q: .0045 * np.sin(q[:, 0] * 190) * np.sin(q[:, 1] * 190) * np.sin(q[:, 2] * 190); pom = lambda q: np.linalg.norm(q - pc, axis=1) - .046 - fz(q)
    e0 = up(V(.214, -.118, -.012)); t = np.linspace(0, 1, 13); br = join([ribbon(e0 + np.stack([.006 + .0062 * np.sin(t * 19 + k), -.17 * t, .0062 * np.cos(t * 19 + k) + .010 * np.sin(t * 2)], 1), .0052, .0052, 5, half=True, zone=1, **hk) for k in (0, 2.09, 4.19)]); ta = join([ribbon(e0 + np.array([V(.006, -.168, .010), V(.006 + .004 * np.sin(k), -.195, .010 + .004 * np.cos(k)), V(.006 + .009 * np.sin(k), -.220, .010 + .009 * np.cos(k))]), .0036, .0036, 4, half=True, zone=1, **hk) for k in np.linspace(0, 6.28, 7)[:-1]])
    return [part(L(d), HLO(-.02), HHI(.33), .0068, 700, pat=P['cable'], gloss=.02, **hk), part(L(flap), HLO(-.24), HHI(.16), .0056, 420, pat=P['cable'], gloss=.02, **hk), part(L(fold), HLO(-.04), HHI(.16), .0058, 520, zone=1, pat=P['rib'], gloss=.02, **hk), part(L(pom), HLO(.18, .13), HHI(.38, .13), .0058, 360, zone=1, pat=P['wool'], soft=1, **hk), br, ta], None
@garment('knit-hood', 9, hat(1.02, *tiltn(-12, -.135)))
def g():
    # her whole head but the face: cheeks and brows stay free
    hd_ = lambda q: smin(ell(q, HO, HE * V(1.075, 1.085, 1.075)), ell(q, V(0, -.050, .004), V(.222, .150, .182)), .035); nk_ = lambda q: smin(hd_(q), smax(np.hypot(q[:, 0], (q[:, 2] + .012) * 1.02) - .098 - .10 * ss(-.21, -.33, q[:, 1]), np.abs(q[:, 1] + .235) - .080, .02), .05); face = lambda q: smax(np.hypot(q[:, 0] / .168, (q[:, 1] + .032) / .142) * .15 - .15, .02 - q[:, 2], .01)
    f = lambda q: smax(smax(np.abs(nk_(q) + .001) - .0085, -face(q), .010), -.305 - q[:, 1], .010); a = np.linspace(0, 2 * np.pi, 44, endpoint=False); e = np.stack([np.sin(a) * .171, -.032 + np.cos(a) * .145, 0 * a], 1); e = onto(lambda q: nk_(q) - .004, e, 2, .3, 0); return [part(H(f), HLO(-.32, .30), HHI(.32, .30), .0068, 2000, pat=P['knit'], gloss=.02, mode=HEADNECK), ribbon(hp(e), .0125, .0100, 7, closed=True, up=lambda p: grad(H(nk_), p), pat=P['rib'], gloss=.02, tint=.96, **hk)], None
def HEADNECK(v): w = weights(v, 'head'); k = ss(1.075, 1.0, v[:, 1]) * .85; w[:, BONES.index('neck')] = k; w[:, BONES.index('head')] = 1 - k; return w
@garment('snow-headband', 9, ringed(20, .022, f=.13))
def g():
    L, up = tilted(20); tb = lambda q: ell(q, HO, HE * 1.13); hh = lambda q: .046 + .012 * ss(.10, -.02, np.abs(q[:, 2] + .014)); b = lambda q: smax(np.abs(tb(q)) - .0125, np.abs(q[:, 1] - .052) - hh(q), .014) + .010 * np.exp(-(q[:, 0] / .020) ** 2) * (q[:, 2] > 0); c = up(V(0, .052, .216)); kn = lambda p: box((p - c) @ facing((0, .25, 1)), V(0, 0, 0), (.021, .064, .024), .018)
    return [part(L(b), HLO(-.16), HHI(.20), .0062, 1100, pat=P['cable'], gloss=.02, **hk), part(kn, c - .08, c + .08, .0052, 260, pat=P['rib'], gloss=.02, **hk)], None
@garment('crochet-kerchief', 9, hat(1.045, *tiltn(40, .050)))
def g():
    m = V(0, -np.sin(np.radians(27)), np.cos(np.radians(27))); w = m @ HO; cl = lambda q: ell(q, HO, HE * V(1.085, 1.085, 1.12)); tri = lambda q: np.maximum(q @ m - w, -.100 - q[:, 1] + 1.02 * np.abs(q[:, 0])); sc = lambda q: .007 * np.abs(np.sin(np.abs(q[:, 0]) * 62)); f = lambda q: smax(np.abs(cl(q)) - .0052, tri(q) + sc(q), .006)
    a, q = hairline(27, 1.70, 1.10); ps = [part(H(f), HLO(-.16), HHI(.30), .0062, 1200, pat=P['crochet'], gloss=.02, **hk), ribbon(hp(q), .0105, .0060, 6, up=UP, zone=1, **hk)]; e = q[-1]; t = np.linspace(0, 1, 9); return ps + [ribbon(hp(np.stack([e[0] - .002 - .004 * t + .006 * np.sin(t * 5), e[1] + .006 - .27 * t, e[2] - .002 - .012 * t], 1)), .0062, .0030, 5, half=True, zone=1, **hk)], None
@garment('garden-party-hat', 9, hat(1.03, unit(V(.20, .965, -.10)), .098))
def g():
    N_ = unit(V(.20, .965, -.10)); e1 = unit(np.cross(N_, V(0, 0, 1.))); e2 = np.cross(e1, N_); T_ = np.stack([e1, N_, e2], 1); C_ = HO + N_ * .115; loc = lambda q: (q - C_) @ T_; L = lambda f: H(lambda q: f(loc(q))); up = lambda q: hp(np.asarray(q) @ T_.T + C_)
    if up(V(1, 0, 0))[0] < up(V(0, 0, 0))[0]: raise ValueError('turned')
    c = lambda q: smax(smax(tube(q, [(-.05, .172, .172, 0), (.06, .160, .160, 0), (.12, .148, .148, 0)], 2.), q[:, 1] - .100 + .9 * (q[:, 0] ** 2 + q[:, 2] ** 2), .030), smax(-ell(q @ T_.T + C_, HO, HE * 1.0), -.040 - q[:, 1], .004), .004)
    def brim(q): r = np.hypot(q[:, 0], q[:, 2]); a = np.arctan2(q[:, 0], q[:, 2]); e = np.maximum(0, r - .15); return smax(smax((np.abs(q[:, 1] + .010 + .10 * e + .5 * e ** 2 + .020 * np.sin(2 * a + .6) * ss(.18, .36, r)) - .0055) * .95, r - .355, .007), .150 - r, .004)
    b = lambda q: smax(np.abs(tube(q, [(-.05, .172, .172, 0), (.06, .160, .160, 0), (.10, .150, .150, 0)], 2.) - .0025) - .0050, np.abs(q[:, 1] - .016) - .017, .004); lo, hi = HLO(-.16, .42), HHI(.40, .42); lo[0] = -.44 * HS; kw = dict(half=False, **hk); k = up(V(-.150, .046, .095)); B = facing(T_ @ V(-.75, .50, .62)); fl = blossom(k, B, .090, 6, deep=.22, zone=1, mid=None, n=9, pat=P['satin']) + blossom(k + B[:, 2] * .008, B, .066, 5, deep=.55, rnd=.5, zone=1, mid=None, n=9, pat=P['satin']) + [ball(k + B[:, 2] * .026, .016, 1, zone=2, gloss=.6, **hk)]
    pl = [leaf(k + B @ V(np.sin(t) * .10, np.cos(t) * .10, .006), turned(B, -np.degrees(t)), .070, .017, zone=2, tint=1 - .05 * i) for i, t in enumerate((-.35, -.85, .20))]; return [part(L(c), lo, hi, .0072, 700, pat=P['straw'], **kw), part(L(brim), lo, hi, .0068, 1300, pat=P['straw'], **kw), part(L(b), lo, hi, .0060, 500, zone=1, pat=P['satin'], gloss=.25, **kw), join(fl[:2], floor=.65), fl[2], join(pl)], None
@garment('pillbox', 9, hat(1.03, unit(V(-.10, .985, -.08)), .138))
def g():
    N_ = unit(V(-.10, .985, -.08)); e1 = unit(np.cross(N_, V(0, 0, 1.))); T_ = np.stack([e1, N_, np.cross(e1, N_)], 1); C_ = HO + N_ * .138; L = lambda f: H(lambda q: f((q - C_) @ T_)); up = lambda q: hp(np.asarray(q) @ T_.T + C_); tb = lambda q: tube(q, [(-.05, .152, .152, 0), (.08, .143, .143, 0)], 2.); c = lambda q: smax(smax(tb(q), q[:, 1] - .086 + .9 * (q[:, 0] ** 2 + q[:, 2] ** 2), .034), -ell(q @ T_.T + C_, HO, HE * 1.0), .004); b = lambda q: smax(np.abs(tb(q) - .002) - .0045, np.abs(q[:, 1] + .006) - .010, .003); lo, hi = HLO(.06, .22), HHI(.36, .22); lo[0] = -.22 * HS; kw = dict(half=False, **hk); k = up(V(0, .030, .152))
    return [part(L(c), lo, hi, .0062, 800, pat=P['wool'], gloss=.05, **kw), part(L(b), lo, hi, .0052, 420, zone=1, pat=P['satin'], gloss=.25, **kw), bow(k, .070, (0, .15, 1), faces=380, tails=False, zone=1, pat=P['satin'], gloss=.25, **hk)], None

# ---------- glasses ----------
def zf(x): return .176 - 1.5 * np.maximum(0, x - .05) ** 2 - .12 * np.maximum(0, x - .05)       # how far forward glasses sit, from her nose to her temple
def arms(p, r=.0050, **kw): p = V(*p); return ribbon(hp([p, V(p[0] + .013, p[1], p[2] - .014), V(.187, -.014, .06), V(.193, -.020, 0), V(.190, -.040, -.030)]), r * HS, r * HS, 5, half=True, **{'mode': 'head', 'gloss': .6, 'floor': .5, **kw})
def soft_line(p, n=26):
    """A smooth closed outline through a few points (x, y), clockwise from the top."""
    p = np.array(p, float); m = len(p); u = np.linspace(0, m, n * (2 if FINE else 1), endpoint=False); return np.stack([CubicSpline(np.arange(m + 1), np.r_[p, p[:1]][:, i], bc_type='periodic')(u) for i in (0, 1)], 1)
@garment('aviators', 9)
def g():
    s = soft_line([(-.030, .040), (0, .043), (.030, .040), (.051, .026), (.055, .002), (.040, -.028), (.010, -.047), (-.018, -.040), (-.037, -.014), (-.043, .018)]); ps, _ = specs(s * 1.04, (.082, -.024), .0040, True, bridge=.004); x = np.array([-.036, -.018, 0, .018, .036]); return ps + [ribbon(hp(np.stack([x, .0165 + .003 * (1 - (x / .036) ** 2), zf(np.abs(x)) + .003], 1)), .0034 * HS, .0034 * HS, 5, gloss=.7, floor=.6, **hk)], None
def shieldlens(top, bot, x1, zone=1, n=17, m=5, dz=.006, **kw):
    """One wide lens from temple to temple. top, bot: its edges for each sideways step x (0 to 1)."""
    if FINE: n = 33; m = 7
    x = np.linspace(-1, 1, n); u = np.linspace(0, 1, m); X = x[None] * x1; Y = top(np.abs(x))[None] * (1 - u[:, None]) + bot(np.abs(x))[None] * u[:, None]; Z = wrapz(np.abs(X)) + dz + .006 * np.sin(np.pi * u)[:, None]; v = hp(np.stack([X + 0 * Y, Y, Z], -1).reshape(-1, 3)); i, j = np.meshgrid(np.arange(m - 1), np.arange(n - 1), indexing='ij'); a, b, c, d = i * n + j, i * n + j + 1, (i + 1) * n + j, (i + 1) * n + j + 1; t = np.concatenate([np.stack([a, c, b], -1).reshape(-1, 3), np.stack([b, c, d], -1).reshape(-1, 3)])
    tm = trimesh.Trimesh(v, t, process=False); nr = np.array(tm.vertex_normals); nr = -nr if nr[:, 2].mean() < 0 else nr; fn = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); t = t[:, ::-1] if fn[:, 2].mean() < 0 else t; return dict(finish(v, nr, t, False, zone=zone, **{'pat': P['lens'], 'gloss': 1., **hk, **kw}), floor=.8)
def wrapz(x): return .180 - 3.4 * np.maximum(0, x - .035) ** 2 - 26 * np.maximum(0, x - .13) ** 3
@garment('wrap-shades', 9)
def g():
    top = lambda x: .006 + .010 * x - .004 * np.exp(-(x / .12) ** 2); bot = lambda x: -.050 + .030 * np.exp(-(x / .13) ** 2) + .034 * x ** 3; n = 31; x = np.linspace(-1, 1, n); X = x * .163; e = lambda y, o: hp(np.stack([X, y, wrapz(np.abs(X)) + o], 1)); th = .0052 + .0035 * np.abs(x) ** 2; z = wrapz(np.array([.163]))[0]
    return [shieldlens(top, bot, .163), ribbon(e(top(np.abs(x)) + .003, .005), .0052 * HS, th * HS, 6, up=lambda p: V(0, .3, 1.), gloss=.6, floor=.6, **hk), ribbon(e(bot(np.abs(x)), .005), .0028 * HS, .0036 * HS, 5, up=lambda p: V(0, .3, 1.), gloss=.6, floor=.6, **hk), ribbon(hp([V(.160, -.004, z + .008), V(.180, -.006, z - .025), V(.194, -.012, .02), V(.197, -.022, -.01), V(.190, -.042, -.034)]), np.array([.0165, .0150, .0090, .0070, .0050]) * HS, .0050 * HS, 6, up=lambda p: V(1., 0, .2), half=True, gloss=.6, floor=.5, **hk)], None
@garment('shield-shades', 9)
def g():
    top = lambda x: .032 + .004 * x ** 2 - .010 * x ** 6; bot = lambda x: -.066 + .034 * np.exp(-(x / .16) ** 2) + .020 * x ** 2 + .022 * x ** 8; n = 31; x = np.linspace(-1, 1, n); X = x * .150; e = lambda y, o: hp(np.stack([X, y, wrapz(np.abs(X)) + o], 1)); z = wrapz(np.array([.150]))[0]; side = lambda y: ribbon(hp(np.stack([np.full(5, .150), np.linspace(top(1.) + .001, bot(1.), 5), np.full(5, z + .007)], 1)), .0040 * HS, .0040 * HS, 5, half=True, gloss=.7, floor=.6, **hk)
    return [shieldlens(top, bot, .150), ribbon(e(top(np.abs(x)) + .001, .006), .0050 * HS, .0062 * HS, 6, up=lambda p: V(0, .3, 1.), gloss=.7, floor=.6, **hk), ribbon(e(bot(np.abs(x)), .005), .0032 * HS, .0036 * HS, 5, up=lambda p: V(0, .3, 1.), gloss=.7, floor=.6, **hk), side(0), arms((.150, .014, z + .004), .0062)], None
@garment('chunky-frames', 9)
def g(): s = lensline(.062, .053, .70, 32); s[:, 0] *= 1 + .08 * s[:, 1] / .053; return specs(s, (.084, -.022), .0092, False, w=1.05, bridge=.010)
@garment('big-round-shades', 9)
def g(): return specs(lensline(.065, .064, 1., 34), (.084, -.026), .0098, True, w=1.1, bridge=.014)
@garment('tinted-rimless', 9)
def g():
    s = lensline(.056, .042, .66, 30); ps, _ = specs(s, (.082, -.024), .0030, True, bridge=.008); lens = ps[1]; lens['v'] = lens['v'].copy(); x = np.array([-.030, -.015, 0, .015, .030]); ps = [lens, *ps[2:]]; c = [ball(hp((.082 + sg * .045, -.006 if sg < 0 else -.004, zf(np.array([.082 + sg * .045]))[0] + .004)), .0052, 0, half=True, zone=0, **hk) for sg in (1, -1)]; return [dict(p, zone=1) if p is lens else p for p in ps] + c, None
@garment('metal-hearts', 9)
def g(): s = pts2('heart', 34) * [.064, .062]; return specs(s, (.085, -.022), .0034, True, bridge=.006)
@garment('star-party-glasses', 9)
def g():
    a = np.linspace(0, 2 * np.pi, 40 * (2 if FINE else 1), endpoint=False); f = np.abs(((a / (2 * np.pi / 5)) % 1) - .5) * 2; r = .57 + .43 * f ** 1.5; s = np.stack([np.sin(a) * r, np.cos(a) * r], 1) * .073; ps, _ = specs(s, (.090, -.024), .0084, True, w=1.15, bridge=.012); ps[0]['pat'] = P['sequin']; ps[0]['gloss'] = .9; return ps, None
@garment('cat-readers', 9)
def g():
    s = soft_line([(-.034, .038), (0, .041), (.034, .044), (.064, .053), (.059, .020), (.044, -.020), (.012, -.040), (-.022, -.036), (-.045, -.012), (-.048, .018)], 30); return specs(s, (.082, -.022), .0062, False, bridge=.008)
@garment('browline-glasses', 9)
def g():
    s = lensline(.055, .046, .80, 30); ps, _ = specs(s, (.082, -.024), .0034, False, bridge=.012); x = np.linspace(-.058, .062, 11); y = .044 - 7. * x ** 2 * (x < 0) - 4.5 * x ** 2 * (x > 0) + .006 * np.exp(-((x - .06) / .02) ** 2); q = np.stack([.082 + x, -.024 + y, zf(.082 + x) + .002], 1); return [dict(p, zone=1) for p in ps] + [ribbon(hp(q), np.array([.005, .0085, .0098, .0102, .0102, .0102, .0102, .0104, .0108, .0100, .006]) * HS, .0060 * HS, 7, up=lambda p: V(0, .15, 1.), half=True, gloss=.7, floor=.6, **hk)], None
@garment('six-sided-glasses', 9)
def g():
    a = np.radians([0, 60, 120, 180, 240, 300]); c = np.stack([np.sin(a + np.pi / 6) * .060, np.cos(a + np.pi / 6) * .055], 1); m = 5 * (2 if FINE else 1); s = np.concatenate([c[i] + (c[(i + 1) % 6] - c[i]) * np.linspace(0, 1, m, endpoint=False)[:, None] for i in range(6)]); s = np.roll(s, m // 2, 0); return specs(s, (.083, -.024), .0040, True, bridge=.008)
@garment('chain-glasses', 9)
def g():
    ps, _ = specs(lensline(.054, .036, .92, 26), (.082, -.026), .0056, False, bridge=.010); t = np.linspace(0, 1, 19); q = np.stack([.197 + .006 * np.sin(np.pi * t) - .197 * ss(.45, 1., t), -.040 - .150 * np.sin(np.pi * np.minimum(t * .92, 1)) ** .8 - .165 * ss(.45, 1, t), .010 - .010 * t - .082 * ss(.3, 1., t)], 1); return ps + [ribbon(hp(q), .0018, .0018, 4, half=True, zone=1, gloss=.8, **hk), join([ball(hp(c), .0098 if i % 2 == 0 else .0062, i % 3 == 0, half=True, zone=1, **hk) for i, c in enumerate(q[1:])])], None
@garment('snow-goggles', 9, ringed(12, .112, f=.10))
def g():
    # pushed up on her forehead, with the strap around her hair
    L, up = tilted(12); y0 = .126; a = lambda q: angle(q) / .92; rr = lambda q: smax(np.abs(q[:, 1] - y0 + .012 * np.exp(-(a(q) / .16) ** 2) * (q[:, 1] < y0)) - .050 + .010 * a(q) ** 2, (np.abs(a(q)) - 1) * .19, .030); u = lambda q: ell(q, HO, HE * 1.12); fr = lambda q: smax(smax(u(q) - .040, -u(q) - .012, .008), rr(q), .010); lens = lambda q: smax(smax(u(q) - .046, -u(q) + .020, .006), rr(q) + .013, .010); t = np.linspace(.86, 2 * np.pi - .86, 33); e = up(np.stack([np.sin(t) * .2120, y0 - .010 + 0 * t, -.014 + np.cos(t) * .2080], 1)); c = up(V(0, y0, -.014))
    return [part(L(fr), HLO(-.06), HHI(.30), .0060, 900, gloss=.25, **hk), part(L(lens), HLO(-.06), HHI(.30), .0056, 480, zone=1, gloss=1., tint=lambda v, n: .85 + .35 * ss(1.40, 1.55, v[:, 1]), **hk), ribbon(e, .024, .0060, 6, up=lambda p: unit(p - c), zone=2, pat=P['rib'], gloss=.03, **hk)], None

# ---------- bags ----------
def placed(c, deg): c = V(*c); B = rot([0, 1, 0], deg); return c, B, (lambda p: (p - c) @ B), (lambda q: np.asarray(q, float) @ B.T + c)
FRONT, SIDE = ((.108, .528, .068), 40), ((.130, .640, -.122), 140)       # across her body and resting on her left hip, or under her left arm
CROSS = [V(.120, .548, .085), V(.080, .70, .10), V(.0, .84, .10), V(-.070, .945, .030), V(-.075, .955, -.03), V(-.02, .84, -.09), V(.10, .68, -.08), V(.140, .58, -.01), V(.128, .548, .060)]       # from her left hip over her right shoulder
def across(w=.0070, th=.0042, n=32, up=0., pts=None, **kw): q = strap([p + V(0, up * (p[1] < .6), 0) for p in CROSS] if pts is None else pts, .007, th, n)[1]; return onbody(clear(q, th + .0042), w, th, **kw)
def clear(q, gap, fixed=0, k=6):
    """Moves the middle line of a strap out until it lies `gap` above her real skin everywhere, and keeps it smooth. fixed: this many points at each end stay."""
    global SKIN
    if SKIN is None: b = np.load(NPZ + 'mesh.npz'); m = trimesh.Trimesh(b['v'], b['t'], process=False); SKIN = (np.array(m.vertices), np.array(m.vertex_normals), cKDTree(b['v']))
    v, nr, T = SKIN; e = np.minimum(np.arange(len(q)), np.arange(len(q))[::-1]) >= fixed
    for r in range(40):
        d, j = T.query(q, k=k); n = unit(nr[j].mean(1)); h = ((q - v[j].mean(1)) * n).sum(1); near_ = d[:, 0] < .05; q = q + n * (np.clip(gap - h, 0, .02) * e * near_)[:, None]
        if r < 34: s_ = gaussian_filter1d(q, .8, axis=0, mode='nearest'); q = np.where(((np.arange(len(q)) > 0) & (np.arange(len(q)) < len(q) - 1))[:, None], s_, q)
    return q
SKIN = None
def onbody(q, w, th, **kw):
    f = lambda p: np.minimum(torso(p), armf(p)); return dict(ribbon(q, w, th, 6, floor=.5, **{'up': lambda p: grad(f, p), **kw}), lift=1)
def slung(at, a, b, w=.0085, th=.0045, n=34, **kw):
    """One strap from one end of a bag that hangs under her arm, over her shoulder, to the other end. a, b: the ends in the bag's own space."""
    f = lambda p: np.minimum(torso(p), armf(p)); A, Z = at[3](V(*a)), at[3](V(*b)); P_ = np.array([A, A * .6 + V(.104, A[1] * .4 + .82 * .6, -.092) * .4, V(.100, .83, -.092), V(.076, .955, -.040), V(.080, .960, .012), V(.108, .86, .062), V(.126, .780, .034), Z * .5 + V(.134, .74, -.030) * .5, Z]); u = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P_, axis=0), axis=1))]; t = np.linspace(0, u[-1], n); q = np.stack([np.interp(t, u, P_[:, i]) for i in range(3)], 1); k = gaussian_filter1d(q, 1.4, axis=0, mode='nearest'); q[1:-1] = k[1:-1]; m = ss(.70, .78, q[:, 1]); e = np.minimum(np.arange(n), np.arange(n)[::-1]); m = m * ss(1, 6, e)
    for _ in range(60): d = f(q) - th * .8; d = np.where(d > 0, d * m, d * (e > 0)); q = q - grad(f, q) * np.clip(d, -.02, .02)[:, None]
    q = clear(q, th + .0045, 1); g_ = grad(f, q); z = at[1][:, 2]; h = ss(.70, .78, q[:, 1])[:, None]; ups = unit(g_ * h + z * (1 - h)); return onbody(q, w, th, up=lambda p: ups[cKDTree(q).query(p)[1]], **kw)
def out2(p): return dict(p, lift=2)
bg = dict(half=False, mode='hips', lift=2); hips = dict(mode='hips')
def cord(at, pts, w=.0040, th=.0034, seg=5, up=None, **kw): B = at[1]; return out2(ribbon(at[3](pts), w, th, seg, up=(lambda p: B[:, 2]) if up is None else (lambda p: unit(B @ V(*up))), **{**hips, **kw}))
def buckle(at, c, w, h, r=.0024, **kw): a = np.linspace(0, 2 * np.pi, 13)[:-1]; e = lambda x: np.sign(x) * np.abs(x) ** .5; return cord(at, np.stack([c[0] + w * e(np.sin(a)), c[1] + h * e(np.cos(a)), c[2] + 0 * a], 1), r, r, closed=True, **{'zone': GOLD, 'gloss': .8, **kw})
def flapon(f, loc, low, off=.0018, th=.0042, front=.004): return lambda p: smax(np.abs(f(p) - off) - th, np.maximum(low(loc(p)) - loc(p)[:, 1], front - loc(p)[:, 2]), .004)
@garment('baguette-bag', 8)
def g():
    at = c, B, loc, wd = placed((.112, .655, -.090), 140); f = lambda p: box(loc(p) * np.c_[1 + .5 * (loc(p)[:, 1] + .03), np.ones(len(p)), np.ones(len(p))], V(0, 0, 0), (.108, .042, .0235), .013); fl = flapon(f, loc, lambda q: -.012 + 0 * q[:, 0], front=-.030); lt = dict(pat=P['leather'], gloss=.4)
    tab = cord(at, [V(0, .030, .0275), V(0, .0, .0300), V(0, -.022, .0300)], .0125, .0034, 6, **lt); return [slung(at, (.098, .058, 0), (-.075, .050, 0), .0088, .0042, **lt), part(f, c - .14, c + .14, .0050, 460, **bg, **lt), part(fl, c - .14, c + .14, .0044, 460, tint=.95, **bg, **lt), tab, buckle(at, (0, -.006, .0325), .0175, .0120)] + [out2(ring(c + B @ V(k * .098, .050, 0), B, .0105, .0030)) for k in (-1, 1)], None
@garment('bucket-bag', 8)
def g():
    at = c, B, loc, wd = placed((.112, .520, .074), 40); an = lambda q: np.arctan2(q[:, 0] / .062, (q[:, 2] - .024) / .046); rad = lambda q: np.sqrt((q[:, 0] / .062) ** 2 + ((q[:, 2] - .024) / .046) ** 2 + 1e-9)
    o = lambda q: (rad(q) - (1.0 - .16 * np.exp(-((q[:, 1] - .038) / .013) ** 2) + .10 * ss(.045, .070, q[:, 1]))) * .052 - .0035 * np.cos(an(q) * 11) * ss(-.005, .045, q[:, 1]); f = lambda p: (lambda q: smax(smax(o(q), np.abs(q[:, 1] - .002) - .066, .010), -smax(o(q) + .008, .046 - q[:, 1], .003), .004))(loc(p)); a = np.linspace(0, 2 * np.pi, 24, endpoint=False)
    dr = cord(at, np.stack([.0545 * np.sin(a), .038 + 0 * a, .024 + .0415 * np.cos(a)], 1), .0036, .0036, 5, closed=True, zone=1); k = V(.006, .038, .068); ends = [cord(at, [k, k + V(sg * .010, -.018, .006), k + V(sg * .014, -.052 - .008 * sg, .003)], .0030, .0030, 5, zone=1) for sg in (1, -1)] + [out2(ball(wd(k + V(sg * .014, -.060 - .008 * sg, .003)), V(.0066, .0100, .0066), 1, zone=1, gloss=.4, **hips)) for sg in (1, -1)] + [out2(ball(wd(k), .0078, 1, zone=GOLD, **hips))]
    base = part(lambda p: smax(o(loc(p)) - .0022, np.abs(loc(p)[:, 1] + .060) - .0135, .004), c - .13, c + .13, .0048, 260, zone=1, pat=P['leather'], gloss=.3, **bg); return [across(.0075, .0042, zone=1), part(f, c - .13, c + .13, .0048, 1050, pat=P['leather'], gloss=.3, **bg), base, dr] + ends, None
HAND = WR + ARM * .100 + ARMIN * .028       # what she carries by its handle
HB = np.stack([V(0, 0, 1.), -ARM, unit(np.cross(V(0, 0, 1.), -ARM))], 1)
def inhand(drop): c = HAND + ARM * drop; return c, HB, (lambda p: (p - c) @ HB), (lambda q: np.asarray(q, float) @ HB.T + c)
bh = dict(half=False, mode='hand'); 
def plain0(ps): return [dict(p, lift=0) for p in ps]
def handcord(at, pts, w, th=None, **kw): return dict(cord(at, pts, w, th or w, **{'mode': 'hand', **kw}), lift=0)
@garment('top-handle-bag', 8)
def g():
    at = c, B, loc, wd = inhand(.094); f = lambda p: (lambda q: box(q * np.c_[1 + 1.6 * (q[:, 1] + .02), np.ones(len(q)), 1 + 2.5 * (q[:, 1] + .03)], V(0, 0, 0), (.080, .054, .034), .010))(loc(p)); lt = dict(pat=P['leather'], gloss=.45); fl = lambda p: smax(np.abs(f(p) - .0015) - .0040, np.maximum(.014 - loc(p)[:, 1], loc(p)[:, 1] - .080), .004); a = np.linspace(-np.pi / 2, np.pi / 2, 13)
    hd = handcord(at, np.stack([.036 * np.sin(a), .048 + .052 * np.cos(a) ** .75, 0 * a], 1), .0058, gloss=.4); st = [handcord(at, [V(x, .040, .0325), V(x, .010, .0375), V(x, -.006, .0385)], .0062, .0030, tint=.9, **lt) for x in (0,)]; return [part(f, c - .12, c + .12, .0050, 560, **bh, **lt), part(fl, c - .12, c + .12, .0044, 460, tint=.93, **bh, **lt), hd] + st + [dict(ball(wd(V(0, .010, .0420)), V(.0125, .0078, .0045), 1, B, zone=GOLD, mode='hand'))] + [dict(ball(wd(V(x, .048, z)), .0068, 0, zone=GOLD, mode='hand')) for x in (-.036, .036) for z in (0,)], None
@garment('hobo-bag', 8)
def g():
    at = c, B, loc, wd = placed((.104, .640, -.104), 146)
    def f(p): q = loc(p); y = q[:, 1] - 3.6 * q[:, 0] ** 2; d = (np.sqrt((q[:, 0] / .138) ** 2 + (y / .082) ** 2 + (q[:, 2] / .040) ** 2 + 1e-9) - 1) * .046; return smax(d, y - .030, .012) + .0036 * np.sin(q[:, 0] * 62 + 1.2 * np.sin(q[:, 1] * 30)) * ss(-.07, -.01, q[:, 1]) * ss(.10, .06, np.abs(q[:, 0]))
    lt = dict(pat=P['leather'], gloss=.25); x = np.linspace(-.092, .092, 13); st = lambda k, p: cord(at, p, k, .0048, 6, **lt); return [slung(at, (.108, .040, 0), (-.086, .022, 0), np.interp(np.linspace(0, 1, 34), [0, .12, .5, .88, 1], [.020, .015, .012, .015, .020]), .0050, **lt), part(f, c - .18, c + .18, .0056, 1050, **bg, **lt), cord(at, np.stack([x, 3.6 * x ** 2 + .0325, 0 * x], 1), .0050, .0034, zone=GOLD, gloss=.7)] + [out2(ball(wd(V(-.030, .042, .018)), V(.0045, .0085, .0035), 1, B, zone=GOLD, **hips))], None
@garment('leather-tote', 8)
def g():
    at = c, B, loc, wd = placed((.118, .570, -.114), 146); wdn = lambda q: np.c_[q[:, 0] / (1 + 1.5 * (q[:, 1] + .09)), q[:, 1], q[:, 2] / (1 + 1.0 * (q[:, 1] + .09))]; o = lambda p: box(wdn(loc(p)), V(0, 0, 0), (.098, .096, .033), .012) + .0022 * np.sin(loc(p)[:, 0] * 38 + 1) * ss(-.05, .08, loc(p)[:, 1]); f = lambda p: smax(smax(o(p), loc(p)[:, 1] - .088, .003), -smax(o(p) + .007, -.04 - loc(p)[:, 1], .003), .003); lt = dict(pat=P['leather'], gloss=.3)
    a = np.linspace(-1, 1, 11); lines = [cord(at, np.stack([a * .108, .070 + 0 * a, sg * (.0405 - 0 * a)], 1), .0016, .0030, 4, tint=.8) for sg in (1,)]; hd = [cord(at, [V(x, .036, sg * .0395), V(x, .080, sg * .0425), V(x, .118, sg * .020), V(x, .140, 0)], .0062, .0042, 6, zone=1, gloss=.3) for x in (-.050, .050) for sg in (1, -1)]; tag = [cord(at, [V(.050, .064, .047), V(.054, .040, .050), V(.055, .012, .049)], [.0030, .0085, .0095], .0028, 6, zone=1, gloss=.3)]
    return [slung(at, (.050, .134, 0), (-.050, .134, 0), .0078, .0045, zone=1, gloss=.3), part(f, c - .17, c + .17, .0054, 1150, **bg, **lt)] + lines + hd + tag, None
@garment('saddle-bag', 8)
def g():
    at = c, B, loc, wd = placed((.110, .524, .070), 40); o = lambda q: smax(np.hypot(q[:, 0] / 1.12, (q[:, 1] - .040) * .96) - .080, q[:, 1] - .046, .016); f = lambda p: (lambda q: smax(o(q), np.abs(q[:, 2] - .022) - .0235 * (1 - .22 * ss(-.05, .05, q[:, 1])), .014))(loc(p)); fo = lambda q: np.hypot(q[:, 0] / 1.02, (q[:, 1] - .046) * 1.05) - .068; fl = lambda p: smax(np.abs(f(p) - .0020) - .0046, np.maximum(fo(loc(p)), .010 - loc(p)[:, 2]), .004); lt = dict(pat=P['leather'], gloss=.35)
    a = np.linspace(-1.42, 1.42, 17); st = cord(at, np.stack([.0635 * np.sin(a), .046 - .060 * np.cos(a), .0520 - .004 * np.abs(np.sin(a)) - .0 * a], 1), .0014, .0022, 4, zone=1, tint=1.2); return [across(.0085, .0045, zone=1, gloss=.3), part(f, c - .13, c + .13, .0050, 520, **bg, **lt), part(fl, c - .13, c + .13, .0044, 480, tint=.94, **bg, **lt), st, cord(at, [V(0, .030, .0535), V(0, .0, .0540), V(0, -.036, .0520)], [.0105, .0105, .0085], .0032, 6, zone=1, gloss=.3), buckle(at, (0, -.008, .0570), .0155, .0110)] + [out2(ring(wd(V(k * .072, .048, .022)), B, .0095, .0028)) for k in (-1, 1)], None
@garment('heart-bag', 8)
def g():
    at = c, B, loc, wd = placed((.108, .520, .070), 40); s = pts2('heart', 34) * [.066, .062]; sh = lambda k: s * k; R = [(.86, -.0010), (1., .006), (1.02, .0125), (1.02, .0315), (1., .038), (.86, .0455), (.55, .0500)]; v, nr, t = loft([wd(np.c_[sh(k), np.full(len(s), z)]) for k, z in R]); seam = [cord(at, np.c_[sh(1.03), np.full(len(s), z)], .0024, .0024, 5, closed=True, zone=GOLD, gloss=.8) for z in (.022,)]
    n = 57; return [across(np.where(np.arange(n) % 2, .0055, .0024), .0034, n, .01, zone=GOLD, gloss=.8), dict(finish(v, nr, t, False, pat=P['satin'], gloss=.5, mode='hips'), lift=2, floor=.5)] + seam + [out2(ball(wd(V(x, .052, .022)), .0070, 1, zone=GOLD, **hips)) for x in (-.034, .034)] + [out2(ball(wd(V(0, .040, .022)), V(.010, .0065, .010), 1, B, zone=GOLD, **hips))], None
@garment('pearl-bag', 8)
def g():
    at = c, B, loc, wd = inhand(.086); r = .0142; ps = []; X = np.linspace(-.060, .060, 6)
    for j, y in enumerate(np.linspace(-.044, .032, 4)):
        w = 1 - .10 * (y < -.04) - .06 * (y > .03); o = (j % 2) * .5 * (X[1] - X[0]); q = [(x * w + o * (1 if x < .06 else 0), y, z) for x in X[: 6 - j % 2] for z in (.016, -.016)] + [(sg * .073 * w, y, 0) for sg in (1, -1)]; ps += [dict(ball(wd(k), r, 0 if FINE else 1, mode='hand')) for k in q]
    core = lambda p: box(loc(p), V(0, -.005, 0), (.062, .042, .018), .012); a = np.linspace(-1.5, 1.5, 11); hd = [ball(wd(V(.044 * np.sin(k), .042 + .052 * np.cos(k), 0)), .0098, 1, mode='hand') for k in a]; fr = [handcord(at, [V(-.066, .042, z), V(0, .044, z), V(.066, .042, z)], .0042, .0052, zone=GOLD, gloss=.8, up=(0, 1, 0)) for z in (.008, -.008)]
    return [join(ps, floor=.6), join(hd, floor=.6), part(core, c - .1, c + .1, .0056, 160, zone=0, tint=.80, gloss=.2, **bh), *fr, ball(wd(V(0, .052, 0)), .0080, 1, zone=GOLD, mode='hand')], None
@garment('shell-clutch', 8)
def g():
    at = c, B, loc, wd = inhand(.030); n = 41 if not FINE else 81; a = np.linspace(-1.92, 1.92, n); R = .074 * (1 - .10 * np.abs(a / 1.92) ** 3) * (1 + .035 * np.abs(np.cos(a * 6.55))); hz = -.040; rows = [(.10, .0070), (.35, .0165), (.65, .0190), (.88, .0135), (1., .0030)]; vs, ts = [], []
    for sg in (1, -1):
        V_ = [np.stack([np.sin(a) * R * k * (1 if k > .2 else 1), hz + .012 + np.cos(a) * R * k, sg * (z + .0042 * k * np.abs(np.cos(a * 6.55)) * (k < .95))], 1) for k, z in rows]; v = np.concatenate(V_); m = len(rows); i, j = np.meshgrid(np.arange(m - 1), np.arange(n - 1), indexing='ij'); A, B_, C, D = i * n + j, i * n + j + 1, (i + 1) * n + j, (i + 1) * n + j + 1; t = np.concatenate([np.stack([A, B_, C], -1).reshape(-1, 3), np.stack([B_, D, C], -1).reshape(-1, 3)]); tm = trimesh.Trimesh(v, t, process=False); nr = np.array(tm.vertex_normals); flip = nr[:, 2].mean() * sg < 0; nr = -nr if flip else nr; t = t[:, ::-1] if (np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]])[:, 2].mean() * sg < 0) else t; vs.append(dict(finish(wd(v), nr @ B.T, t, False, mode='hand', gloss=.75), floor=.55))
    rm = handcord(at, np.c_[np.sin(a) * R * 1.01, hz + .012 + np.cos(a) * R * 1.01, 0 * a][::2], .0030, .0045, zone=GOLD, gloss=.8); base = lambda p: box(loc(p), V(0, hz + .002, 0), (.034, .012, .0150), .008); return vs + [rm, part(base, c - .1, c + .1, .0044, 160, zone=0, gloss=.7, **bh), ball(wd(V(0, hz + .012 + .077, 0)), .0085, 1, zone=1, mode='hand')], None
@garment('camera-bag', 8)
def g():
    at = c, B, loc, wd = placed((.110, .526, .066), 40); f = lambda p: box(loc(p), V(0, -.002, .026), (.074, .050, .028), .020); pk = lambda p: box(loc(p), V(0, -.014, .052), (.056, .030, .010), .010); a = np.linspace(0, 2 * np.pi, 36, endpoint=False); e = lambda x, k=.42: np.sign(x) * np.abs(x) ** k; lt = dict(pat=P['leather'], gloss=.35)
    z1 = [cord(at, np.stack([.0752 * e(np.sin(a)), -.002 + .0512 * e(np.cos(a)), .026 + z + 0 * a], 1), .0026, .0026, 5, closed=True, tint=.8) for z in (.017, -.016)]; x = np.linspace(-.048, .048, 7); zp = cord(at, np.stack([x, .0085 + 0 * x, .0625 + 0 * x], 1), .0032, .0024, zone=GOLD, gloss=.7); pl = cord(at, [V(.046, .008, .0645), V(.052, -.004, .0665), V(.054, -.020, .0655)], [.0030, .0046, .0050], .0024, 5, zone=GOLD, gloss=.7)
    st = across(.0160, .0040, zone=1); s2 = across(.0052, .0052, zone=2); return [st, s2, part(f, c - .12, c + .12, .0050, 560, **bg, **lt), part(pk, c - .13, c + .13, .0046, 300, tint=.95, **bg, **lt), *z1, zp, pl] + [out2(ring(wd(V(k * .078, .034, .026)), B @ rot([0, 1, 0], 90), .0100, .0028)) for k in (-1, 1)], None
@garment('gym-bag', 8)
def g():
    at = c, B, loc, wd = placed((.128, .560, -.128), 146); cyl = lambda q: np.hypot(q[:, 1] * 1.04, q[:, 2]); f = lambda p: (lambda q: smax(cyl(q) - .062 + .0022 * np.cos(q[:, 0] * 55) * ss(.0, -.05, -q[:, 1]), np.abs(q[:, 0]) - .098, .016))(loc(p)); en = lambda p: (lambda q: smax(cyl(q) - .0645, np.abs(q[:, 0]) - .1010, .016))(loc(p)); a = np.linspace(-np.pi * .98, np.pi * .98, 25)
    bd = [cord(at, np.stack([x + 0 * a, .0640 * np.cos(a) / 1.04, .0640 * np.sin(a)], 1), .0080, .0030, 5, zone=2, up=None) for x in (-.040, .040)]; bd = [out2(ribbon(wd(np.stack([x + 0 * a, .0640 * np.cos(a) / 1.04, .0640 * np.sin(a)], 1)), .0080, .0030, 5, zone=2, mode='hips', up=lambda p, x=x: unit(p - wd(V(x, 0, 0))))) for x in (-.040, .040)]; hd = [cord(at, [V(-.040, .046, sg * .038), V(-.036, .080, sg * .036), V(-.014, .100, sg * .024), V(.014, .100, sg * .024), V(.036, .080, sg * .036), V(.040, .046, sg * .038)], .0070, .0038, 5, zone=2) for sg in (1, -1)]
    zp = cord(at, [V(-.074, .0615, 0), V(0, .0625, 0), V(.074, .0615, 0)], .0040, .0022, up=(0, 1, 0), zone=1); return [slung(at, (.090, .064, 0), (-.090, .064, 0), .0092, .0045, zone=2), part(f, c - .16, c + .16, .0056, 620, gloss=.12, **bg), *[part(lambda p, k=k: smax(en(p), .074 - k * loc(p)[:, 0], .004), c - .16, c + .16, .0050, 230, zone=1, gloss=.12, **bg) for k in (1, -1)], zp] + bd + hd, None
@garment('net-bag', 8)
def g():
    at = c, B, loc, wd = placed((.122, .555, -.120), 146); rng = np.random.default_rng(5); H_ = lambda y: np.interp(y, [-.090, -.082, -.055, -.02, .02, .055, .075], [.12, .55, .92, 1., .92, .74, .66]); P3 = lambda a, y: np.stack([.078 * H_(y) * np.sin(a), y, .050 * H_(y) * np.cos(a)], 1); ys = np.linspace(-.088, .070, 9); N = 12; net = []
    for sg in (1, -1):
        for k in range(N): a = 2 * np.pi * (k + .5 * sg * np.arange(9) * .9) / N; q = P3(a, ys); net.append(out2(ribbon(wd(q), .0024, .0024, 3, mode='hips', up=lambda p: unit(p - c))))
    a = np.linspace(0, 2 * np.pi, 20, endpoint=False); rim_ = cord(at, P3(a, 0 * a + .071), .0046, .0046, 6, closed=True); fr = []
    for x, y, z, r in ((-.034, -.052, .012, .024), (.020, -.058, -.010, .025), (.044, -.030, .012, .023), (-.010, -.030, -.018, .024), (-.042, -.012, -.004, .023), (.006, -.016, .020, .025), (.030, .006, -.008, .023), (-.018, .016, .004, .024)):
        d = facing(rng.normal(0, 1, 3)); o = ball(wd(V(x, y, z)), V(r * .92, r * .92, r * 1.12), 1, B @ d, zone=1, gloss=.25, **hips); tip = ball(wd(V(x, y, z)) + (B @ d)[:, 2] * r * 1.12, r * .24, 0, zone=1, gloss=.2, **hips); fr += [o, tip]
    hd = []; lf = [out2(leaf(wd(V(*q)), B @ rot([1, 0, 0], -40) @ rot([0, 0, 1], t), .022, .010, zone=2, mode='hips')) for q, t in (((-.010, .046, .014), 30), ((.012, .040, .012), -40))]
    return [slung(at, (.052, .068, 0), (-.052, .068, 0), .0052, .0042), out2(join(net, floor=.6)), rim_, out2(join(fr, floor=.5))] + hd + lf, None
@garment('sling-bag', 8)
def g():
    s = across(.0105, .0045, 36, pts=[V(.030, .79, .12), V(.0, .84, .11), V(-.055, .925, .050), V(-.075, .955, -.005), V(-.055, .90, -.07), V(.0, .82, -.10), V(.08, .74, -.09), V(.125, .70, -.03), V(.120, .69, .04), V(.075, .74, .10), V(.030, .79, .12)], zone=1); z = onto(torso, [[.020, .800, 0]])[0]; c = z + V(0, 0, .022); B = facing((.05, .10, 1), (.62, .78, 0)); loc = lambda p: (p - c) @ B; ch = dict(half=False, mode='chest', lift=2)
    f = lambda p: (lambda q: smax(np.sqrt((q[:, 0] / .048) ** 2 + ((q[:, 1]) / .094) ** 2 + (q[:, 2] / .026) ** 2 + 1e-9) * .030 - .030, np.abs(q[:, 2]) - .024, .008) - .0010 * np.sin(q[:, 1] * 240) * 0)(loc(p)); pk = lambda p: (lambda q: smax(np.sqrt((q[:, 0] / .040) ** 2 + ((q[:, 1] + .020) / .058) ** 2 + ((q[:, 2] - .008) / .026) ** 2 + 1e-9) * .028 - .028, .010 - q[:, 2], .004))(loc(p)); y = np.linspace(-.062, .066, 9); cd = lambda q, w, t, **k: dict(ribbon(np.asarray(q) @ B.T + c, w, t, 5, mode='chest', up=lambda p: B[:, 2], **k), lift=2)
    return [s, part(f, c - .12, c + .12, .0050, 520, gloss=.18, **ch), part(pk, c - .12, c + .12, .0046, 260, tint=.93, gloss=.18, **ch), cd(np.stack([.026 - .0 * y, y, .0245 - 2.2 * y ** 2], 1), .0032, .0026, zone=1), cd([V(.026, .062, .0190), V(.034, .050, .0230), V(.036, .034, .0230)], .0036, .0024, zone=GOLD, gloss=.7)], None
@garment('little-backpack', 8)
def g():
    c = V(0, .750, -.136); kw = dict(mode='chest', lift=2); lt = dict(pat=P['leather'], gloss=.3); an = lambda p: np.arctan2(p[:, 0], -(p[:, 2] - c[2])); o = lambda p: box(p, c, (.080, .092, .046), .040); f = lambda p: smax(o(p) + .010 * ss(.065, .090, p[:, 1] - c[1]) - .0026 * np.cos(an(p) * 13) * ss(.030, .075, p[:, 1] - c[1]), p[:, 1] - c[1] - .088, .006); fl = lambda p: smax(np.abs(box(p, c + V(0, .010, 0), (.078, .092, .050), .040) - .002) - .0050, np.maximum(c[1] + .018 + 5. * p[:, 0] ** 2 - p[:, 1], p[:, 2] - c[2] - .010), .005); pk = lambda p: box(p, c + V(0, -.050, -.044), (.052, .034, .016), .014)
    q = strap([V(.050, .85, -.10), V(.066, .945, -.045), V(.074, .945, .02), V(.088, .86, .075), V(.106, .76, .070), V(.114, .68, .0), V(.075, .68, -.09)], .0095, .0050, 24)[1]; a = onbody(clear(q, .0092), .0095, .0050, half=True, zone=1, gloss=.3); top = ribbon([c + V(-.020, .096, .012), c + V(-.017, .124, .012), c + V(.017, .124, .012), c + V(.020, .096, .012)], .0060, .0050, 6, zone=1, mode='chest'); tb = ribbon([c + V(0, .030, -.0545), c + V(0, .005, -.0565), c + V(0, -.020, -.0640)], .0100, .0032, 6, zone=1, mode='chest', gloss=.3, up=lambda p: V(0, 0, -1.)); bk = [ball(c + V(0, -.006, -.0610), V(.0090, .0070, .0042), 1, zone=GOLD, mode='chest')]
    return [part(f, [0, .62, -.25], [.12, .86, -.07], .0054, 520, **kw, **lt), part(fl, [0, .72, -.25], [.12, .88, -.07], .0050, 380, tint=.92, **kw, **lt), part(pk, [0, .64, -.25], [.09, .76, -.15], .0048, 240, tint=.96, **kw, **lt), a, dict(top, lift=2), dict(tb, lift=2)] + [dict(b, lift=2) for b in bk], None
@garment('phone-pouch', 8)
def g():
    at = c, B, loc, wd = placed((.104, .560, .078), 32); f = lambda p: box(loc(p), V(0, -.006, .012), (.036, .062, .0125), .012); fl = flapon(f, loc, lambda q: .020 + 0 * q[:, 0], front=.0); lt = dict(pat=P['leather'], gloss=.4); n = 41; return [across(np.where(np.arange(n) % 2, .0062, .0044), .0044, n, .02, zone=1), part(f, c - .10, c + .10, .0046, 340, **bg, **lt), part(fl, c - .10, c + .10, .0042, 260, tint=.93, **bg, **lt), out2(ball(wd(V(0, .024, .0300)), V(.0075, .0075, .0035), 1, B, zone=GOLD, **hips)), cord(at, [V(.030, .050, .014), V(.045, .030, .022), V(.048, .004, .024)], .0022, .0022, zone=1), out2(ball(wd(V(.048, -.004, .024)), .0085, 1, zone=1, gloss=.6, **hips)), out2(ball(wd(V(.048, -.020, .024)), .0068, 1, zone=GOLD, **hips))], None
@garment('school-satchel', 8)
def g():
    at = c, B, loc, wd = placed((.112, .515, .070), 40); f = lambda p: box(loc(p), V(0, -.002, .026), (.090, .062, .027), .010); fl = flapon(f, loc, lambda q: -.018 + 2.2 * q[:, 0] ** 2 * 0, front=.0, off=.0020, th=.0046); lt = dict(pat=P['leather'], gloss=.35); a = np.linspace(-1.45, 1.45, 9)
    st = [cord(at, [V(x, .048, .0560), V(x, .010, .0610), V(x, -.030, .0600), V(x, -.050, .0570)], .0085, .0034, 6, zone=1, gloss=.3) for x in (-.050, .050)]; bk = [buckle(at, (x, -.026, .0640), .0130, .0090) for x in (-.050, .050)]; hd = cord(at, np.stack([.030 * np.sin(a), .058 + .024 * np.cos(a), .026 + 0 * a], 1), .0058, .0046, 6, zone=1); return [across(.0095, .0045, zone=1, gloss=.3), part(f, c - .14, c + .14, .0052, 460, **bg, **lt), part(fl, c - .14, c + .14, .0046, 520, tint=.94, **bg, **lt), hd] + st + bk, None
@garment('puffy-tote', 8)
def g():
    at = c, B, loc, wd = placed((.120, .575, -.116), 146); q3 = lambda q: .0085 * (np.abs(np.sin(np.pi * (q[:, 1] + .004) / .050)) ** .55 * np.abs(np.cos(np.pi * q[:, 0] / .076)) ** .30 - .55); o = lambda p: box(loc(p), V(0, 0, 0), (.108, .092, .038), .030) - q3(loc(p)); f = lambda p: smax(smax(o(p), loc(p)[:, 1] - .086, .010), -smax(o(p) + .012, .030 - loc(p)[:, 1], .004), .005)
    hd = [cord(at, [V(x, .078, sg * .026), V(x, .108, sg * .018), V(x, .134, 0)], .0112, .0060, 6) for x in (-.052, .052) for sg in (1, -1)]; return [slung(at, (.052, .128, 0), (-.052, .128, 0), .0118, .0060), part(f, c - .17, c + .17, .0056, 1300, gloss=.22, soft=1, **bg)] + hd, None
EXTRA.update({k: dict(hold=[.09, .54, .080], bulk=.012) for k in ('bucket-bag', 'saddle-bag', 'heart-bag', 'camera-bag', 'phone-pouch', 'school-satchel')} | {k: dict(hold=[.09, .62, -.075]) for k in ('baguette-bag', 'hobo-bag')} | {k: dict(hold=[.08, .55, -.08]) for k in ('leather-tote', 'net-bag', 'puffy-tote', 'gym-bag')} | {'sling-bag': dict(hold=[.02, .80, .10]), 'little-backpack': dict(hold=[0, .75, -.07])})

# ---------- jewelry: necklaces and scarves are laid on whatever she wears ----------
def cloth(p): return dict(p, lift=1)
def beadline(q, r, m, k=0, sizes=None, **kw):
    """m beads along a line, one size or many."""
    q = np.asarray(q); L_ = np.r_[0, np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]; t = np.linspace(0, L_[-1], m); c = np.stack([np.interp(t, L_, q[:, i]) for i in range(3)], 1); rr = np.full(m, r) if sizes is None else r * np.asarray(sizes(np.linspace(0, 1, m))); return join([ball(x, y, k, **{'mode': 'chest', **kw}) for x, y in zip(c, rr)], floor=.55)

def hung(p): return [cloth(k) for k in p]
neck = dict(mode='chest')
def front(x, y, e=.004): return onto(torso, [[x, y, 0]], lift=e)[0]
def face_out(p): n = grad(torso, p[None])[0]; return facing(n, (0, 1, 0))
@garment('tennis-necklace', 6)
def g(): q = chainline(.026, .0045, 60, 2., top=.968); q = np.r_[q, q[:1]]; return hung([beadline(q[:-1], .0056, 58, 0, lambda t: 1 + .30 * np.cos(2 * np.pi * t), gloss=1.), ribbon(q[:-1], .0022, .0018, 4, closed=True, zone=1, gloss=.9, floor=.6)]), None
def links(q, m, a, b, r, **kw):
    """A chain of m flat oval links, every second one turned on edge."""
    q = np.asarray(q); d = np.r_[q, q[:1]]; L_ = np.r_[0, np.cumsum(np.linalg.norm(np.diff(d, axis=0), axis=1))]; at = lambda t: np.array([np.interp(t % L_[-1], L_, d[:, i]) for i in range(3)]); ps = []; k = 9; u = np.linspace(0, 2 * np.pi, k, endpoint=False)
    for i in range(m): t = (i + .5) * L_[-1] / m; c = at(t); x = unit(at(t + .003) - at(t - .003)); n = grad(torso, c[None])[0]; n = unit(n - x * (n @ x)); y = np.cross(n, x); y2 = unit(y + (n * 1.6 if i % 2 else 0)); ps.append(ribbon(c + n * .001 + np.sin(u)[:, None] * x * a + np.cos(u)[:, None] * y2 * b, r, r, 4, closed=True, mode='chest', **kw))
    return join(ps, floor=.6)
@garment('chunky-chain', 6)
def g(): q = chainline(.034, .0062, 60, 1.8, top=.968); return hung([links(q, 26, .0112, .0078, .0036, gloss=.9)]), None
@garment('oval-locket', 6)
def g():
    q = chainline(.056, .0035, 40, 2.3, top=.965); c = front(0, .886, .008); B = face_out(c); s = ball(c, V(.0155, .0200, .0062), 2, B, gloss=.9, mode='chest'); a = np.linspace(0, 2 * np.pi, 20, endpoint=False); rm = ribbon(c + np.stack([np.sin(a) * .0160, np.cos(a) * .0205, 0 * a], 1) @ B.T, .0022, .0022, 5, closed=True, gloss=.9, mode='chest'); h = shape2d('heart', 20) * .0085; L = lambda z, k: c + np.c_[h * k, np.full(20, z)] @ B.T; v, nr, t = loft([L(.0045, 1.), L(.0078, .92), L(.0086, 0)], False, False); return hung([ribbon(q, .0024, .0024, 5, closed=True, gloss=.9, floor=.6), dict(s, floor=.6), dict(rm, floor=.6), dict(finish(v, nr, t, False, mode='chest', zone=1, gloss=.8), floor=.6), ring(c + V(0, .0235, 0), B, .0040, .0016)]), None
@garment('layered-pearls', 6)
def g(): a, b, c = chainline(.020, .0055, 60, 1.6, top=.972), chainline(.050, .0060, 60, 2., top=.964), chainline(.092, .0065, 60, 2.4, top=.958); return hung([beadline(a, .0066, 34, 0), beadline(b, .0076, 38, 0, lambda t: 1 + .22 * np.cos(2 * np.pi * t)), beadline(c, .0084, 44, 0, lambda t: 1 + .25 * np.cos(2 * np.pi * t))]), None
@garment('shell-necklace', 6)
def g():
    q = chainline(.034, .0045, 80, 1.9, top=.965); ps = [ribbon(q[::2], .0026, .0026, 5, closed=True, zone=1, floor=.6)]; sh = []
    for i in (4, 9, 14, 19): 
        for k in (i, 80 - i): c = q[k] - V(0, .008, 0); B = facing(grad(torso, c[None])[0], q[(k + 1) % 80] - q[k - 1]) @ rot([0, 0, 1], 90); sh += [ball(c + B[:, 2] * .003, V(.0064, .0098, .0050), 1, B, mode='chest', gloss=.6)]
    c = q[0] - V(0, .016, 0) + V(0, 0, .004); B = face_out(c); a = np.linspace(-1.25, 1.25, 25); r = .023 * (1 + .05 * np.cos(a * 13)); e = np.stack([np.sin(a) * r, .012 - np.cos(a) * r * 1.05], 1); e = np.r_[e, [[.004, .0145], [-.004, .0145]]]; L = lambda k, z: c + np.c_[e * V(k, k) + V(0, .012) * (1 - k), z * np.ones(len(e))] @ B.T; v, nr, t = loft([L(1., -.001), L(.97, .0035), L(.70, .0070), L(.30, .0062), L(0, .0050)], False, False); ps += [join(sh, floor=.55), dict(finish(v, nr, t, False, mode='chest', gloss=.6), floor=.55)]; cb = [ball(q[k] + unit(grad(torso, q[k][None])[0]) * .002, .0044, 0, zone=GOLD, mode='chest') for k in (2, 7, 12, 17, 22, 78, 73, 68, 63, 58)]; return hung(ps + [join(cb, floor=.6)]), None
@garment('lariat', 6)
def g():
    q = chainline(.040, .0036, 44, 2.6, top=.966); c = q[0]; y = np.linspace(c[1], c[1] - .085, 9); d = np.array([front(0, k, .0045) for k in y]); e = d[-1]; B = face_out(e); return hung([ribbon(q, .0026, .0024, 5, closed=True, gloss=.9, floor=.6), ribbon(d, .0024, .0024, 5, gloss=.9, floor=.6), ring(c + V(0, 0, .0025), B, .0085, .0026), ball(e - V(0, .010, 0) + B[:, 2] * .003, V(.0076, .0130, .0076), 1, B, zone=1, mode='chest', gloss=1.), ball(d[4] + B[:, 2] * .002, .0046, 1, zone=1, mode='chest', gloss=1.)]), None
@garment('collar-necklace', 6)
def g():
    a = np.linspace(.0, 2 * np.pi, 48, endpoint=False); q = chainline(.030, .0050, 48, 1.1, top=.966); n = grad(torso, q); return hung([ribbon(q, .0088 * (1 + .25 * np.cos(a)), .0030, 7, closed=True, up=lambda p: grad(torso, p), gloss=1., floor=.6)]), None
def hoop(R, w, th=None, c=(.189, -.114, -.002), zone=0, tall=1.): c = V(*c) - V(0, R * tall - .010, 0); a = np.linspace(0, 2 * np.pi, 22 if not FINE else 44, endpoint=False); return ribbon(hp(c + np.sin(a)[:, None] * EA * R + np.cos(a)[:, None] * V(0, R * tall, 0)), w, th or w, 6, closed=True, half=True, mode='head', gloss=1., zone=zone, up=lambda p: EX)
EX = unit(V(.72, 0, .70)); EA = unit(np.cross(V(0, 1., 0), EX)); EB = np.stack([EA, V(0, 1., 0), EX], 1)
def ear(p, r, k=1, B=None, **kw): return dict(ball(hp(p), r, k, EB if B is None else B, half=True, **{'mode': 'head', 'gloss': 1., **kw}), floor=.6)
@garment('big-hoops', 9)
def g(): return [dict(hoop(.043, .0040), floor=.6)], None
@garment('ear-cuffs', 9)
def g():
    ps = [dict(hoop(.0125, .0050, .0042), floor=.6)]
    for y, z, t in ((-.020, .006, 25), (-.040, -.006, 5)): a = np.linspace(0, 2 * np.pi, 16, endpoint=False); c = V(.205, y, z); ps.append(dict(ribbon(hp(c + np.sin(a)[:, None] * V(.012, .003, 0) + np.cos(a)[:, None] * V(0, .002, .0125)), .0046, .0034, 6, closed=True, half=True, mode='head', gloss=1., up=lambda p: V(0, 1., 0)), floor=.6))
    return ps, None
@garment('chandelier-earrings', 9)
def g():
    c = V(.194, -.106, .004); ps = [ear(c, .0095, zone=0)]; d = c - V(0, .026, 0); a = np.linspace(-np.pi * .5, np.pi * .5, 11); q = d + np.sin(a)[:, None] * EA * .024 - np.cos(a)[:, None] * V(0, .020, 0); ps += [dict(ribbon(hp(np.r_[q, [d + V(0, .016, 0)]]), .0030, .0030, 5, closed=True, half=True, mode='head', zone=1, gloss=1.), floor=.6), ear(d - V(0, .004, 0), V(.0088, .0120, .0060), zone=0)]
    for x, y in ((-.022, -.010), (-.0115, -.024), (0, -.029), (.0115, -.024), (.022, -.010)): p0 = d + EA * x + V(0, y, 0); ps += [ear(p0 - V(0, .006, 0), .0038, 0, zone=1), ear(p0 - V(0, .0165 + .006 * (x == 0), 0), V(.0058, .0092, .0050), 1 if x == 0 else 0, zone=0)]
    return ps, None
@garment('bow-earrings', 9)
def g():
    c = V(.196, -.110, .004); t = np.linspace(0, 2 * np.pi, 13)[:-1]; ps = [ear(c, .0085)]
    for s_ in (1, -1): q = c + np.outer(.004 + .014 * (1 - np.cos(t)), EA * s_) + np.outer(.0125 * np.sin(t) * (1 - np.cos(t)) / 1.3, V(0, 1., 0)); ps.append(dict(ribbon(hp(q), .0050, .0036, 6, closed=True, half=True, mode='head', gloss=1., up=lambda p: EX), floor=.6)); r = np.array([c, c + EA * s_ * .008 - V(0, .020, 0), c + EA * s_ * .016 - V(0, .046, 0)]); ps.append(dict(ribbon(hp(CubicSpline([0, .5, 1], r)(np.linspace(0, 1, 7))), np.linspace(.0044, .0062, 7), .0034, 6, half=True, mode='head', gloss=1., up=lambda p: EX), floor=.6))
    return ps, None
@garment('pearl-hoops', 9)
def g():
    c = V(.189, -.114 - .021, -.002); a = np.linspace(.75, 2 * np.pi - .75, 9); return [dict(hoop(.0310, .0030, zone=GOLD, tall=1.05), floor=.6), dict(join([ball(hp(c + V(0, 0, 0) + EA * np.sin(k) * .0310 + V(0, np.cos(k) * .0326 , 0)), .0080 if abs(k - np.pi) > .2 else .0100, 1, half=True, mode='head', gloss=.9) for k in a]), floor=.6)], None
def wrist(d, r=.031, n=22, tilt=0., wob=0.):
    """A ring around her left wrist, d along her arm."""
    c = SH + ARM * d; x = V(0, 0, 1.); y = unit(np.cross(ARM, x)); a = np.linspace(0, 2 * np.pi, n if not FINE else 2 * n, endpoint=False); return c + np.cos(a)[:, None] * x * r + np.sin(a)[:, None] * y * r + ARM * (tilt * np.sin(a + 1) + wob * np.sin(3 * a))[:, None]
def armup(q, d): c = SH + ARM * d; w = q - c; return unit(w - np.outer(w @ ARM, ARM) if q.ndim > 1 else w - ARM * (w @ ARM))
@garment('bracelet-stack', 6)
def g():
    ps = [cloth(dict(ribbon(wrist(.352, .0335, tilt=.002), .0042, .0026, 6, closed=True, gloss=1., up=lambda p: armup(p, .352)), floor=.6)), cloth(dict(ribbon(wrist(.340, .0350, tilt=-.003), .0022, .0022, 5, closed=True, zone=1, gloss=1.), floor=.6))]; q = wrist(.364, .0335, 60, tilt=.002); w = .0026 + .0026 * np.abs(np.sin(np.arange(len(q)) * np.pi / (3 if not FINE else 6))) ** .6; ps.append(cloth(dict(ribbon(q, w, w, 5, closed=True, zone=1, gloss=1., up=lambda p: armup(p, .364)), floor=.6))); return ps, None
@garment('watch', 6)
def g():
    d = .352; q = wrist(d, .0325, 28); out = lambda p: armup(p, d); st = cloth(dict(ribbon(q, .0088, .0024, 6, closed=True, zone=1, pat=P['leather'], gloss=.3, up=out), floor=.5)); n = unit(V(.18, .25, 1.) - ARM * (V(.18, .25, 1.) @ ARM)); c = SH + ARM * d + n * .0355; B = facing(n, ARM); a = np.linspace(0, 2 * np.pi, 24, endpoint=False); L = lambda r, z: c + np.c_[np.stack([np.sin(a), np.cos(a)], 1) * r, np.full(24, z)] @ B.T; v, nr, t = loft([L(.0150, -.004), L(.0165, .0005), L(.0160, .0040), L(.0132, .0050)], False, False); f, fn, ft = loft([L(.0134, .0042), L(.0134, .0046), L(0, .0048)], False, False); hd = [cloth(dict(ribbon(np.array([c + B @ V(0, 0, .0052), c + B @ V(x, y, .0052)]), .0013, .0008, 4, zone=DARK, up=lambda p: B[:, 2]), floor=.7)) for x, y in ((.0085, .0030), (-.0030, .0065))]
    return [st, cloth(dict(finish(v, nr, t, False, gloss=1.), floor=.6)), cloth(dict(finish(f, fn, ft, False, zone=WHITE, gloss=.7), floor=.7)), cloth(dict(ball(c + B @ V(.0180, 0, .001), .0030, 0, gloss=1.), floor=.6))] + hd, None
def tail(pts, w, th, n=14, gap=.006, zone=0, **kw):
    """A hanging end of cloth lying on her front."""
    q = np.array(pts); t = np.linspace(0, 1, n); u = np.r_[0, np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]; q = CubicSpline(u / u[-1], q)(t); f = torso
    for _ in range(50): q = q - grad(f, q) * np.clip(f(q) - gap, -.02, .02)[:, None] * V(0, 0, 1)
    return cloth(dict(ribbon(q, np.interp(t, np.linspace(0, 1, len(w)), w) if np.ndim(w) else w, th, 8, up=lambda p: grad(f, p), zone=zone, **{'mode': 'chest', **kw}), floor=.5)), q
def wrap(y, r, w, th, tilt=.012, n=40, bump=.0, **kw): a = np.linspace(0, 2 * np.pi, n, endpoint=False); q = np.stack([np.sin(a) * r, y - tilt * np.cos(a) + bump * np.sin(3 * a + 1), -.012 + np.cos(a) * r * 1.02], 1); return cloth(dict(ribbon(q, w, th, 10, closed=True, up=lambda p: unit((p - V(0, y, -.012)) * V(1, 0, 1) + V(0, .15, 0)), **{'mode': 'neck', **kw}), floor=.45)), q
@garment('silk-scarf', 6)
def g():
    kw = dict(pat=P['satin'], gloss=.4, tint=lambda v, n: .92 + .10 * np.sin(v[:, 0] * 160 + v[:, 1] * 90)); b, q = wrap(.976, .0580, .0150, .0085, bump=.0015, **kw); k = V(.030, .958, .056); t1, _ = tail([k, V(.046, .925, .085), V(.052, .885, .095)], [.008, .018, .024, .004], .0034, 12, .006, **{'gloss': .4, 'pat': P['satin'], 'zone': 0}); t2, _ = tail([k, V(.022, .928, .085), V(.012, .895, .095)], [.008, .016, .021, .004], .0034, 12, .009, **{'gloss': .4, 'pat': P['satin'], 'zone': 0}); return [b, t1, t2, cloth(dict(ball(k + V(0, .002, .005), V(.0130, .0115, .0105), 1, gloss=.4, pat=P['satin'], mode='neck'), floor=.5))], None
@garment('winter-scarf', 8)
def g():
    kw = dict(pat=P['knit'], gloss=.02); b, _ = wrap(.984, .0720, .0290, .0170, .014, bump=.003, **kw); b2, _ = wrap(.966, .0820, .0230, .0150, .020, bump=-.003, **kw); ps = [b, b2]
    for pts, gap in (([V(.034, .950, .080), V(.050, .88, .105), V(.052, .78, .11), V(.050, .690, .11)], .010), ([V(.018, .945, .085), V(.012, .90, .108), V(.004, .84, .11), V(.0, .790, .11)], .020)):
        t, q = tail(pts, [.018, .027, .029, .029], .0072, 16, gap, **kw); ps.append(t); e = q[-1]; d = unit(q[-1] - q[-2]); n = grad(torso, e[None])[0]; x = unit(np.cross(d, n)); ps.append(cloth(join([ribbon(np.array([e + x * k - d * .014, e + x * k * 1.04 + d * .013 + n * .001, e + x * k * 1.08 + d * .027]), .0030, .0028, 4, mode='chest', **kw) for k in np.linspace(-.025, .025, 8)], floor=.5))); m = q[-4:-1]; ps.append(cloth(dict(ribbon(m[:2] + n * .0010, .0298, .0074, 8, up=lambda p, n=n: n, zone=1, mode='chest', **kw), floor=.5)))
    return ps, None
@garment('skinny-scarf', 6)
def g():
    kw = dict(pat=P['satin'], gloss=.3); b, _ = wrap(.970, .0600, .0085, .0060, .010, **kw); ps = [b]
    for x, y, g_ in ((.034, .600, .008), (.008, .660, .012)): t, q = tail([V(.016, .962, .060), V(.4 * x + .008, .90, .105), V(x, .80, .11), V(x * 1.05, y, .11)], [.007, .0125, .0140, .0145], .0036, 20, g_, **kw); ps.append(t); e = q[-1]; ps.append(cloth(join([ribbon(np.array([e + V(k, .002, 0), e + V(k * 1.1, -.012, .001), e + V(k * 1.15, -.026, 0)]), .0018, .0018, 3, mode='chest', zone=1) for k in np.linspace(-.011, .011, 6)], floor=.5)))
    return ps + [cloth(dict(ball(V(.016, .956, .066), V(.0100, .0095, .0090), 1, mode='neck', **kw), floor=.5))], None
@garment('skinny-tie', 6)
def g():
    kw = dict(pat=P['satin'], gloss=.25); b, _ = wrap(.968, .0560, .0080, .0045, .012, **kw); k = V(0, .944, .064); q = [k, V(.001, .90, .100), V(.002, .80, .11), V(.0, .700, .11), V(0, .682, .11)]; t, _ = tail(q, [.0070, .0095, .0120, .0140, .0010], .0034, 22, .008, **kw); L = np.array([[-.012, .010], [.012, .010], [.0068, -.011], [-.0068, -.011]]); n = facing((0, .25, 1), (0, 1, 0)); return [b, t, cloth(dict(ball(k + V(0, .001, .006), V(.0118, .0128, .0080), 1, n, mode='chest', **kw), floor=.5))], None
def waist(y, e, n=56, dip=0.):
    a = np.linspace(0, 2 * np.pi, n, endpoint=False); r = np.linspace(.03, .2, 400); out = []
    for t in a: yy = y - dip * (1 + np.cos(t)) / 2; P_ = np.stack([np.sin(t) * r, np.full(400, yy), -.006 + np.cos(t) * r], 1); out.append(P_[np.argmax(torso(P_) > e)])
    return np.array(out)
@garment('waist-belt', 6)
def g():
    q = waist(.658, .0050); lt = dict(pat=P['leather'], gloss=.3); c = q[0] + V(0, 0, .005); B = face_out(q[0]); a = np.linspace(0, 2 * np.pi, 20, endpoint=False); e = lambda x: np.sign(x) * np.abs(x) ** .5; f = c + np.stack([.0185 * e(np.sin(a)), .0195 * e(np.cos(a)), .002 + 0 * a], 1) @ B.T; ps = [ribbon(q, .0150, .0034, 7, closed=True, up=lambda p: unit(grad(torso, p) * V(1, 0, 1)), mode='hips', **lt), ribbon(f, .0036, .0032, 6, closed=True, zone=GOLD, gloss=.9, mode='hips'), ribbon(np.array([c + B @ V(-.016, 0, .004), c + B @ V(.014, 0, .004)]), .0026, .0024, 5, zone=GOLD, gloss=.9, mode='hips'), ribbon(np.array([c + B @ V(.016, 0, .0015), c + B @ V(.032, -.001, -.001), c + B @ V(.048, -.004, -.009)]), np.array([.0135, .0130, .0070]), .0030, 7, up=lambda p: B[:, 2], mode='hips', **lt)]; return [cloth(dict(p, floor=.5)) for p in ps], None
@garment('chain-belt', 6)
def g():
    q = waist(.640, .0060, 72, .030); ps = [links(q, 34, .0118, .0080, .0032, gloss=.9)]; e = q[5]; y = np.linspace(0, .062, 8); d = np.array([front(e[0], e[1] - k, .007) for k in y]); B = face_out(e); ps += [links(np.array([*d, *d[::-1]]), 10, .0100, .0066, .0028, gloss=.9), ball(d[-1] - V(0, .010, 0), V(.0100, .0130, .0060), 1, B, zone=1, gloss=1., mode='hips'), ball(e + B[:, 2] * .003, V(.0125, .0125, .0060), 1, B, zone=1, gloss=1., mode='hips')]; return [cloth(dict(p, floor=.6)) for p in ps], None
@garment('bead-necklace', 6)
def g():
    q = chainline(.030, .0070, 80, 1.6, top=.966); L_ = np.r_[0, np.cumsum(np.linalg.norm(np.diff(np.r_[q, q[:1]], axis=0), axis=1))]; m = 30; big = lambda i: 1 + .42 * np.cos(2 * np.pi * i / m); w = np.cumsum([0] + [(big(i) + big(i + 1)) / 2 for i in range(m)]); c = [np.array([np.interp(t / w[-1] * L_[-1], L_, np.r_[q, q[:1]][:, i]) for i in range(3)]) for t in w[:-1]]; r = L_[-1] / w[-1] * .5; k = lambda i: 1 if (i < 6 or i > m - 6) else 0; return hung([join([ball(c[i], r * big(i), k(i), mode='chest', gloss=.6) for i in range(m) if i % 3 == z], floor=.55) | {'zone': z} for z in range(3)]), None
@garment('coin-necklace', 6)
def g():
    q = chainline(.040, .0040, 60, 2., top=.965); ps = [ribbon(q, .0024, .0024, 5, closed=True, gloss=.9, floor=.6)]; a = np.linspace(0, 2 * np.pi, 14, endpoint=False)
    for i, r in ((0, .0150), (5, .0115), (-5, .0115), (9, .0095), (-9, .0095)): c = q[i] - V(0, r * .95, 0); n = grad(torso, c[None])[0]; c = c + n * (.005 - torso(c[None])[0]); B = facing(n, (0, 1, 0)); L = lambda k, z: c + np.c_[np.stack([np.sin(a), np.cos(a)], 1) * r * k, np.full(14, z)] @ B.T; v, nr, t = loft([L(.96, -.0010), L(1., .0014), L(.90, .0030), L(.80, .0020), L(0, .0022)], False, False); ps.append(dict(finish(v, nr, t, False, mode='chest', gloss=1.), floor=.6))
    return hung(ps), None
@garment('flower-choker', 6)
def g():
    b, q = wrap(1.000, .0492, .0058, .0030, .004, zone=1, gloss=.3, pat=P['satin']); k = V(.022, .993, .036); B = facing((.45, .1, 1), (0, 1, 0)); k = k + B[:, 2] * .013; ps = [b]
    fl = blossom(k, B, .0290, zone=0, mode='neck', pat=P['satin'], gloss=.25); return ps + [cloth(p) for p in fl], None
