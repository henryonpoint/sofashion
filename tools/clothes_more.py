"""More bottoms, shoes, hats, glasses, bags, jewelry and clips. Same tools as clothes.py. Names, prices and colors: src/data/clothes-more.json.
usage: python3 tools/clothes.py [id …], then the same with FINE=1."""
from clothes import *

# ---------- bottoms ----------
def level(id, layer):
    """Like @garment, for loose trousers and skirts."""
    def add(f): garment(id, layer)(lambda: (lambda r: ([dict(p, level=1) for p in r[0]], r[1]))(f())); return f
    return add
def seam(f, pts, w=.0022, zone=1, back=False, **kw):
    """A line of stitching on the front (or back) of a garment, the same on both sides."""
    sg = -1 if back else 1; n = max(5, len(pts) * 3); u = np.linspace(0, len(pts) - 1, n); q = np.stack([np.interp(u, np.arange(len(pts)), np.array(pts)[:, i]) for i in (0, 1)], 1)
    q = gaussian_filter1d(q, .8, axis=0, mode='nearest'); return ribbon(onto(f, np.c_[q, np.zeros(n)], 2, .3 * sg, .0012, -sg), w, .0014, 4, half=True, zone=zone, **{'floor': .6, 'up': lambda p: V(0, 0, 1.), **kw})
def loops(y=.588, h=.0165, xs=(.055, .108), t=.0165, **kw):
    """Belt loops on a waistband."""
    ps = []; r = prof(np.array([y]), TORSO)[0]
    for x in xs:
        z = (r[1] + t) * np.sqrt(1 - (x / (r[0] + t)) ** 2); o = unit(V(x / (r[0] + t) ** 2, 0, z / (r[1] + t) ** 2))
        for sg in (1, -1): d = o * V(1, 1, sg); q = np.stack([V(x, y + k * h, r[2] + sg * z) + d * e for k, e in ((-1, -.001), (-.8, .0012), (.8, .0012), (1, -.001))]); ps.append(ribbon(q, .0046, .0028, 5, half=True, floor=.6, up=lambda p, d=d: d, **kw))
    return ps
def drape(f, e=.012, z=.080, y=0.):
    """A long trouser leg that falls over the top of her shoe."""
    s = shoe(lambda q: smax(smax(smin(foot(q) - e, smax(outline(q, .008), q[:, 1] - .046, .006), .016), q[:, 2] - z, .010), .004 - q[:, 1], .004)); return lambda p: smax(smin(f(p), s(p), .022), y - p[:, 1], .005)
def toefree(f, z=.040):
    """What long trousers hide: not her toes, or the shoe would be cut away raggedly where it comes out."""
    return lambda p: smax(f(p), np.where(p[:, 1] < .14, toFoot(mir(p))[:, 2] / SC - z, -1.), .003)
def snug(f, e=.0135):
    """Keeps trousers close to her hips, so a top worn over them lies flat."""
    return lambda p: smax(f(p), smin(torso(p), legf(p), .035) - e - .075 * ss(.485, .385, p[:, 1]), .008)
FRONT = [(.046, .566), (.058, .548), (.082, .535), (.110, .530)]       # the edge of a front pocket
def jeans(f, w, wf, pocket=.504):
    d = P['denim']; return [w] + loops(pat=d) + [seam(f, FRONT), patch(f, 'pocket', (.062, pocket), (.031, .034), .0036, 20, back=True, half=True, pat=d, tint=1.06)] + buttons(wf, [.585], 0, .0095, GOLD)
def fade(y0=.40, k=.24): return lambda v, n: 1 + k * np.exp(-(((v[:, 0] - .088) / .040) ** 2 + ((v[:, 1] - y0) / .11) ** 2)) * (np.abs(n[:, 2]) > .2) - .10 * np.exp(-((v[:, 0] - .02) / .022) ** 2) * (v[:, 1] < .43)
@level('straight-jeans', 3)
def g():
    f0 = trousers([V(.076, .480, -.002), V(.0915, .300, .004), V(.099, .080, -.007)], [.0705, .0645, .0680], .088); f1 = drape(snug(f0), .010, .024, .088); f = lambda p: f1(p) + folds(p, V(.098, .13, .02), V(.12, 1, 0), .0026, 85, .06) + folds(p, V(.05, .46, .07), V(.7, 1, 0), .0020, 80, .05)
    w, wf = waist(.588, h=.019, pat=P['denim']); return [part(f, LEGLO, LEGHI, .0048, 1250, pat=P['denim'], tint=fade())] + jeans(f, w, wf), lambda p: np.minimum(f(p), wf(p))
@level('puddle-jeans', 3)
def g():
    f0 = trousers([V(.074, .480, -.002), V(.098, .290, .002), V(.114, .040, -.008)], [.0720, .0760, .0940], .005); f1 = snug(f0); f = drape(lambda p: f1(p) + .0040 * np.sin(p[:, 1] * 105 + 2.2 * np.sin(np.arctan2(mir(p)[:, 0] - .114, p[:, 2]) * 1.5)) * ss(.125, .05, p[:, 1]) + .0030 * np.cos(p[:, 0] * 190) * ss(.40, .12, p[:, 1]), .013, .080)
    w, wf = waist(.588, h=.019, pat=P['denim']); return [light(part(f, [0, -.01, -.20], [.27, .66, .20], .0050, 1600, pat=P['denim'], tint=fade()), -.05)] + jeans(f, w, wf), (lambda c: lambda p: np.minimum(c(p), wf(p)))(toefree(f))
def side(f, y, h, z=.034, out=.010, **kw):
    """A roomy pocket on the outside of the leg."""
    reg = lambda p: smax(smax(np.abs(p[:, 1] - y) - h, np.abs(p[:, 2] - .002) - z, .012), .085 - mir(p)[:, 0], .004); return lambda p: smax(f(p) - out, reg(p), .008)
@level('cargo-trousers', 3)
def g():
    f0 = trousers([V(.074, .480, -.002), V(.095, .300, .004), V(.102, .110, -.005)], [.0730, .0720, .0680], .098); f1 = drape(snug(f0, .0150), .009, .024, .098); f = lambda p: f1(p) + folds(p, V(.103, .15, .01), V(.12, 1, 0), .0042, 78, .07) + folds(p, V(.095, .30, .03), V(.2, 1, 0), .0028, 75, .05)
    w, wf = waist(.585, pat=0); c, cf = band(V(.102, .100, -.007), V(0, 1, 0), .0600, .0640, .015, 22, rows=3, pat=0, tint=.90); pk = side(f, .335, .046); fl = side(f, .374, .014, .037, .0135); LO, HI = [.08, .26, -.06], [.21, .42, .07]
    tie = [ribbon(np.array([V(.120, .100, .058), V(.128, .080, .066), V(.130, .060, .068)]) + V(k, 0, -k), .0030, .0030, 5, half=True, zone=1) for k in (0, .012)]
    return [part(f, LEGLO, LEGHI, .0050, 1300), part(pk, LO, HI, .0044, 330, tint=.96), part(fl, LO, HI, .0040, 200, tint=1.03), c, w, seam(f, FRONT, tint=.8, zone=0)] + loops(.585, .014, xs=(.06,)) + buttons(wf, [.585], 0, .009, 1), lambda p: np.minimum(np.minimum(f(p), wf(p)), np.minimum(cf(p), pk(p)))
@level('tailored-shorts', 3)
def g():
    f0 = trousers([V(.074, .480, -.002), V(.0985, .330, .002)], [.0730, .0830], .338); f1 = snug(f0, .0150); f = lambda p: f1(p) - .0035 * np.exp(-((mir(p)[:, 0] - .088) / .006) ** 2) * ss(.56, .50, p[:, 1]) * (p[:, 2] > 0); w, wf = waist(.588, .015, .017, zone=1)
    cu = band(V(.0967, .352, .002), V(0, 1, 0), .0830, .0830, .012, 30, .002, 3, pat=0, tint=.98)[0]; crease = lambda v, n: 1 - .10 * np.exp(-((np.abs(v[:, 0]) - .081) / .005) ** 2) * (v[:, 2] > 0); z = onto(wf, [[0, .588, 0]])[0]
    a = np.linspace(0, 2 * np.pi, 13)[:-1]; bk = ribbon(np.stack([.019 * np.sign(np.cos(a)) * np.abs(np.cos(a)) ** .5, .588 + .0165 * np.sign(np.sin(a)) * np.abs(np.sin(a)) ** .5, np.full(12, z[2] + .003)], 1), .0036, .0036, 5, closed=True, zone=GOLD, gloss=.7)
    return [part(f, LEGLO, LEGHI, .0050, 950, tint=crease), cu, w, bk, seam(f, FRONT, zone=0, tint=.8)] + loops(.588, .017, xs=(.062,), t=.0175), lambda p: np.minimum(f(p), wf(p))
FLOW = dict(mode='skirt', loose=lambda v, n: ss(.5, .25, v[:, 1]) * .5)
@level('slip-skirt', 3)
def g():
    S_ = [(.06, .172, .160, 0), (.20, .160, .146, 0), (.36, .152, .130, 0), (.46, .1460, .1170, 0), (.52, .1370, .1060, -.002), (.58, .1210, .0935, 0), (.62, .112, .086, 0)]; f = lambda p: smax(smax(tube(p, S_, 2.05) - waves(p, 7, .0070, 0, .10, .40), .130 - p[:, 1], .004), p[:, 1] - .600, .004); w, wf = waist(.594, .0125, .010, gloss=.35)
    return [part(f, [0, .10, -.20], [.21, .63, .20], .0052, 1300, pat=P['satin'], gloss=.45, **FLOW), w, rim(lambda p: tube(p, S_, 2.05) - waves(p, 7, .0070, 0, .10, .40), .133, .005, .002, pat=P['satin'], gloss=.45, mode='skirt', loose=.5)], lambda p: np.minimum(f(p), wf(p))
@level('denim-midi', 3)
def g():
    S_ = [(.12, .206, .186, 0), (.28, .182, .160, 0), (.42, .160, .133, 0), (.50, .142, .114, 0), (.58, .127, .099, 0), (.62, .118, .092, 0)]; f = lambda p: smax(smax(tube(p, S_, 2.) - waves(p, 5, .004, 0, .18, .42) + GROOVE(p) * .6, .190 - p[:, 1], .004), p[:, 1] - .600, .004); w, wf = waist(.588, .017, .019, pat=P['denim']); d = P['denim']
    pan = lambda v, n: 1 + .16 * np.exp(-(((v[:, 0] - .07) / .045) ** 2 + ((v[:, 1] - .40) / .10) ** 2)) * (n[:, 2] > .2); hem = [np.array([(x, .204) for x in np.linspace(.004, .15, 5)])]
    return [part(f, [0, .17, -.22], [.23, .63, .22], .0052, 1150, pat=d, tint=pan, **FLOW), w, seam(f, FRONT, mode='skirt')] + [patch(f, 'pocket', (.060, .522), (.030, .030), .0036, 20, back=True, half=True, pat=d, tint=1.06, mode='skirt')] + [seam(f, h, mode='skirt', loose=FLOW['loose'], back=b) for h in hem for b in (False, True)] + buttons(f, [.54, .49, .44, .39, .34, .29], 0, .0085, GOLD, mode='skirt', loose=FLOW['loose']) + buttons(wf, [.588], 0, .0095, GOLD) + loops(t=.0195, pat=d), lambda p: np.minimum(f(p), wf(p))
SHORTY = lambda v, n: ss(.5, .35, v[:, 1]) * .37
@level('mini-skirt', 3)
def g():
    S_ = [(.28, .190, .168, 0), (.42, .160, .134, 0), (.50, .142, .114, 0), (.58, .127, .099, 0), (.62, .118, .092, 0)]; f = lambda p: smax(smax(tube(p, S_, 2.) - waves(p, 5, .003, 0, .33, .46), .338 - p[:, 1], .004), p[:, 1] - .600, .004); w, wf = waist(.588, .017, .017)
    fl = lambda s: patch(f, 'pocket', (.068, .520), (.030, .027), .0065, 22, half=True, mode='skirt', tint=1.03, **s); return [part(f, [0, .32, -.20], [.22, .63, .20], .0050, 950, mode='skirt', loose=SHORTY), w, dict(fl({}), floor=.7), rim(lambda p: tube(p, S_, 2.) - waves(p, 5, .003, 0, .33, .46), .343, .007, .003, mode='skirt', loose=.37)] + buttons(f, [.528], .068, .009, 1, True, mode='skirt') + buttons(wf, [.588], 0, .010, 1), lambda p: np.minimum(f(p), wf(p))
@level('flared-leggings', 3)
def g():
    W = fit(.010); leg = drape(lambda p: smin(legf(p, .008), chain(mir(p), [V(.0900, .300, .004), V(.0950, .200, -.002), V(.1060, .020, .004)], [.0430, .0500, .0800], .03), .02), .016); f = lambda p: smax(smax(smin(smax(tube(p, W, 2.1), .455 - p[:, 1], .05), smin(leg(p), ell(p, V(0, .464, -.002), V(.046, .050, .074)), .015), .014), .010 - p[:, 1], .005), p[:, 1] - .590, .004)
    # a wide soft waist that wraps over at the front
    w, wf = waist(.584, .0145, .022); u = np.linspace(-1, 1, 7); x = [ribbon(onto(wf, np.stack([sg * u * .062, .585 - .017 * u, u * 0], 1), lift=.001 + .0012 * (sg > 0)), .0042, .0030, 5, zone=0, tint=.86, up=lambda p: V(0, 0, 1.)) for sg in (1, -1)]
    return [part(f, [0, -.005, -.20], LEGHI, .0050, 1450, gloss=.10), dict(w, tint=w['tint'] * .92)] + x, (lambda c: lambda p: np.minimum(c(p), wf(p)))(toefree(f))

# ---------- shoes ----------
def last(sc):
    """A shoe a little smaller or bigger than the usual one: into its own space, and back."""
    return (lambda f: (lambda p: sc * f(toFoot(mir(p)) / sc))), (lambda q: (np.asarray(q) * sc) @ FM.T + FC)
def outsole(out, rows, back, zone=DARK, heel=0., **kw):
    """A sole from the bottom up. out: its outline. rows: (height, how far in). heel: how much higher the back is."""
    o = trace(out); nn = unit(np.cross(np.roll(o, -1, 0) - np.roll(o, 1, 0), V(0, 1., 0))); nn *= np.sign((nn * (o - o.mean(0))).sum(1))[:, None]; top = rows[-1][0]; up = 1 + heel / top * ss(.035, -.030, o[:, 2])
    v, nr, t = loft([o - nn * i + V(0, 1, 0) * (y * np.where(y > .004, up, 1))[:, None] for y, i in rows]); p = finish(back(v), nr @ FM.T, t, True, **{'mode': 'foot', 'zone': zone, 'gloss': .12, **kw}); p['floor'] = .5; return p
def plain(top, lip=.0012): return [(0, .006), (.0035, .0012), (.45 * top, lip), (.55 * top, 0), (.92 * top, 0), (top, .005)]
def sock(S, top=.140, frill=False, e=.0035, zone=1):
    """A sock that fills the shoe and stands a little above it."""
    f = lambda q: smax(smin(foot(q) + e, cap(q, V(0, .05, -.016), V(0, top + .05, -.0085), .0350, .0360), .02), np.maximum(.030 - q[:, 1], q[:, 1] - top), .003); a = np.arctan2; ps = [part(S(f), SLO, SHI, .0048, 520, mode='body', zone=zone, pat=P['rib'])]
    r = lambda q: smax(np.abs(np.hypot(q[:, 0], q[:, 2] + .0105) - .0385 - (.0045 + .0035 * np.sin(11 * a(q[:, 0], q[:, 2] + .0105))) * ss(top, top - .020, q[:, 1])) - .0028, np.abs(q[:, 1] - top + .010) - .012, .003)
    ps.append(part(S(r), SLO, SHI, .0040, 420, mode='body', zone=zone, tint=1.02) if frill else part(S(lambda q: smax(np.abs(np.hypot(q[:, 0], q[:, 2] + .0105) - .0365) - .0030, np.abs(q[:, 1] - top + .008) - .010, .004)), SLO, SHI, .0044, 220, mode='body', zone=zone, tint=1.02)); return ps, S(f)
BL, BH = V(.02, -.01, -.13), V(.21, .16, .20)
@garment('chunky-loafers', 2)
def g():
    S, back = last(1.15); lim = lambda q: .057 + .036 * ss(.004, .034, q[:, 2]) + .012 * ss(-.030, -.060, q[:, 2]); up = lambda q: smax(smax(foot(q), .024 - q[:, 1], .004), q[:, 1] - lim(q), .005)
    u = lambda q: np.hypot(q[:, 0] / .030, (q[:, 2] - .052) / .056) - 1; ridge = lambda q: smax(np.abs(up(q) - .0012) - .0022, np.maximum(np.abs(u(q)) * .035 - .0026, np.maximum(.046 - q[:, 2], .045 - q[:, 1])), .002); st = lambda q: smax(np.abs(up(q) - .0025) - .0035, np.maximum(np.abs(q[:, 2] - .044) - .0105, .032 - q[:, 1]), .003)
    x = np.linspace(-.011, .011, 5); slot = ribbon(back(onto(up, np.stack([x, x * 0, np.full(5, .044)], 1), 1, .16, .0062)), .0030, .0016, 5, up=lambda p: V(0, 1, .2), half=True, mode='foot', zone=DARK); so, sf = sock(S, .134)
    return [part(S(up), BL, BH, .0046, 620, mode='foot', pat=P['leather'], gloss=.5), part(S(ridge), BL, BH, .0036, 260, mode='foot', pat=P['leather'], gloss=.5, tint=.92), part(S(st), BL, BH, .0036, 260, mode='foot', pat=P['leather'], gloss=.5), slot, outsole(lambda p: outline(p, .003), [(0, .006), (.003, .001), (.013, .0012), (.015, .0035), (.017, .0002), (.034, 0), (.038, .006)], back)] + so, lambda p: np.minimum(np.minimum(S(up)(p), sf(p)), S(lambda q: smax(outline(q, .003), q[:, 1] - .036, .004))(p))
@garment('retro-sneakers', 2)
def g():
    S, back = last(1.12); up = lambda q, e=0: smax(smax(foot(q) - e, .012 - q[:, 1], .004), q[:, 1] - .070 - .010 * ss(-.03, -.062, q[:, 2]) - .16 * np.clip(q[:, 2] + .01, 0, .08), .006); on = lambda reg, e=.0044: (lambda q: smax(smax(up(q, e), reg(q), .003), .010 - q[:, 1], .003))
    toe = on(lambda q: np.maximum(.092 - q[:, 2] - .35 * np.maximum(0, np.abs(q[:, 0]) - .012), q[:, 1] - .062)); eye = on(lambda q: np.maximum(np.maximum(np.abs(np.abs(q[:, 0]) - .0195 - .10 * np.maximum(0, .06 - q[:, 2])) - .0065, .010 - q[:, 2]), np.maximum(q[:, 2] - .080, .046 - q[:, 1]))); hl = on(lambda q: np.maximum(q[:, 2] + .040 - .35 * (q[:, 1] - .05), 0 * q[:, 0] - 1))
    ln = on(lambda q: np.maximum(np.abs(q[:, 1] - .040 - .010 * np.sin((q[:, 2] - .01) * 38)) - .0052, np.maximum(np.abs(q[:, 2] - .012) - .052, .025 - np.abs(q[:, 0])))); ps = [part(S(f), BL, BH, .0032, n, mode='foot', zone=1, pat=0, gloss=.05) for f, n in ((toe, 300), (eye, 330), (hl, 240), (ln, 330))]; ls = []
    for i in range(4): x = np.linspace(-.0205, .0205, 6); q = onto(lambda q: up(q, .0042), np.stack([x, x * 0, np.full(6, .026 + i * .0145)], 1), 1, .16, .0015); ls.append(ribbon(back(q), .0036, .0028, 5, up=lambda p: V(0, 1, .2), half=True, mode='foot', zone=WHITE))
    return [part(S(up), BL, BH, .0044, 900, mode='foot', gloss=.1)] + ps + ls + [outsole(lambda p: outline(p, .001), plain(.021, .0015), back, 2)], lambda p: np.minimum(S(up)(p), S(lambda q: smax(outline(q, .001), q[:, 1] - .021, .004))(p))
def shaftw(v):
    k = ss(.080, .165, v[:, 1]); w = weights(v, 'foot') * 0; w[:, BONES.index('foot')] = 1 - k; w[:, BONES.index('shin')] = k; return w
BARE = lambda f: (lambda p: f(toFoot(mir(p)), footf(p)))        # a thin shoe right on her bare foot: f(place, distance to the foot)
def buckle(f, q, r=.0072, **kw):
    """A little gold square on the outside of a strap."""
    c = FC + FM @ V(*q); n = unit(grad(f, c[None])[0]); c = c - n * f(c[None])[0] + n * .0035; e = unit(np.cross(n, V(0, 1., 0))); k = np.cross(e, n); a = np.linspace(0, 2 * np.pi, 9)[:-1]; sq = lambda x: np.sign(x) * np.abs(x) ** .5
    return ribbon(c + (e * sq(np.cos(a))[:, None] + k * sq(np.sin(a))[:, None]) * r, .0022, .0022, 5, closed=True, half=True, zone=GOLD, gloss=.8, up=lambda p: n, **{'mode': 'foot', **kw})
@garment('knee-boots', 2)
def g():
    T = [(.05, .0370, .098, -.010), (.10, .0360, .098, -.008), (.14, .0385, .0975, -.009), (.19, .0465, .096, -.0105), (.235, .0500, .0945, -.006), (.30, .0510, .092, 0)]
    def shaft(p): q = mir(p); r = prof(q[:, 1], T); return np.hypot(q[:, 0] - r[:, 1], q[:, 2] - r[:, 2]) - r[:, 0]
    ft = BARE(lambda q, b: smin(smin(b - .0085, ell(q, V(0, .024, .080), V(.041, .031, .064)), .02), smax(BO(q, .002), q[:, 1] - .020, .006), .01)); raw = lambda p: smin(ft(p), smax(shaft(p), .05 - p[:, 1], .01), .022) + folds(p, V(.098, .115, 0), V(0, 1, .25), .0018, 105, .03); top = lambda p: p[:, 1] - .262 - .20 * p[:, 2]
    f = lambda p: smax(smax(raw(p), .010 - p[:, 1], .003), top(p), .005); rm = lambda p: smax(np.abs(raw(p) - .0014) - .0034, np.abs(top(p) + .007) - .0080, .003); LO, HI = [.02, .0, -.12], [.20, .30, .19]; hl = BARE(lambda q, b: smax(smax(BO(q, .003), q[:, 2] + .012, .003), np.maximum(-q[:, 1], q[:, 1] - .020), .003))
    zq = np.array([[.05 + 0 * y, y, -.005] for y in np.linspace(.085, .245, 9)]); zq = onto(raw, zq, 0, .02, .0008, 1)
    return [part(f, LO, HI, .0050, 1300, mode=shaftw, pat=P['leather'], gloss=.4), part(rm, LO, HI, .0042, 280, mode=shaftw, pat=P['leather'], gloss=.4, tint=.92), ribbon(zq, .0026, .0022, 4, half=True, mode=shaftw, zone=GOLD, gloss=.7, up=lambda p: V(-1., 0, 0)), part(hl, FLO, FHI, .0040, 160, mode='foot', zone=DARK), flatsole(.013, DARK, .0045)], f
@garment('ankle-strap-heels', 2)
def g():
    lim = lambda q: .036 + .050 * ss(.068, .100, q[:, 2]) + .016 * ss(-.018, -.045, q[:, 2]); box_ = lambda q, b: smin(b - .0065, ell(q, V(0, .021, .088), V(.037, .028, .062)), .015); low = lambda q: .003 + .024 * ss(.048, -.004, q[:, 2])
    heel = lambda q: smax(np.maximum(np.abs(q[:, 0]) - .0135 - .10 * q[:, 1], np.abs(q[:, 2] + .038 - .10 * q[:, 1]) - .0125 - .16 * q[:, 1]), np.maximum(-q[:, 1], q[:, 1] - .036), .004); f = BARE(lambda q, b: smin(smax(smax(box_(q, b), q[:, 1] - lim(q), .005), low(q) - q[:, 1], .004), heel(q), .004)); co = BARE(lambda q, b: smax(box_(q, b), q[:, 1] - lim(q) - .012, .005))
    st = BARE(lambda q, b: smax(np.abs(b - .003) - .0034, np.minimum(np.abs(q[:, 1] - .078 - .10 * q[:, 2]) - .0055, np.maximum(np.maximum(np.abs(q[:, 0]) - .008, q[:, 2] + .02), np.abs(q[:, 1] - .060) - .02)), .003))
    return [part(f, FLO, FHI, .0036, 950, mode='foot', gloss=.45), part(st, FLO, FHI, .0032, 380, mode=bootw, gloss=.4), buckle(st, (.030, .078, 0), mode=bootw)], co
@garment('mary-janes', 2)
def g():
    S, back = last(1.15); up0 = lambda q: smax(foot(q), .022 - q[:, 1], .004); lim = lambda q: .047 + .060 * ss(.048, .080, q[:, 2]) + .014 * ss(-.022, -.055, q[:, 2]); up = lambda q: smax(up0(q), q[:, 1] - lim(q), .005); st = lambda q: smax(np.abs(up0(q) - .0022) - .0036, np.maximum(np.maximum(np.abs(q[:, 2] - .037 + .25 * (q[:, 1] - .06)) - .0085, .034 - q[:, 1]), q[:, 1] - .108), .003); so, sf = sock(S, .140, True)
    c = back(onto(up0, [[.10, .056, .038]], 0, .1)); a = np.linspace(0, 2 * np.pi, 9)[:-1]; e = lambda x: np.sign(x) * np.abs(x) ** .5; n = unit(FM @ V(1, .45, 0)); k = FM @ V(0, 0, 1.); j = np.cross(k, n); bk = ribbon(c + n * .008 + (k * e(np.cos(a))[:, None] * 1.15 + j * e(np.sin(a))[:, None]) * .0105, .0026, .0026, 5, closed=True, half=True, mode='foot', zone=GOLD, gloss=.8, up=lambda p: n)
    return [part(S(up), BL, BH, .0046, 640, mode='foot', pat=P['leather'], gloss=.7), part(S(st), BL, BH, .0036, 280, mode='foot', pat=P['leather'], gloss=.7), bk, outsole(lambda p: outline(p, .002), plain(.027), back, DARK, .006)] + so, lambda p: np.minimum(np.minimum(S(up)(p), sf(p)), S(lambda q: smax(outline(q, .002), q[:, 1] - .027, .004))(p))
@garment('clogs', 2)
def g():
    S, back = last(1.16); bare_ = lambda q: footf(back(q)) / 1.16; up0 = lambda q: smax(smin(foot(q) - .001, ell(q, V(0, .046, .074), V(.048, .038, .056)), .02), .030 - q[:, 1], .004); up = lambda q: smax(smax(up0(q), .006 - q[:, 2] + .55 * (q[:, 1] - .050), .006), .0035 - bare_(q), .004)
    st = lambda q: smax(np.abs(up0(q) - .0022) - .0036, np.maximum(np.abs(q[:, 2] - .038 - .45 * (q[:, 1] - .06)) - .0095, .034 - q[:, 1]), .003); o = trace(lambda p: outline(p, .001), 34); o = o[o[:, 2] > .012]; o = o[::(2 if FINE else 1)]; n = unit(o - V(0, 0, .05)); stud = [bead(back(onto(up0, [q + V(0, .0405, 0) + m * .02], 0 if abs(m[0]) > .7 else 2, None, .001)[0] if False else (q + V(0, .0395, 0) - m * .0015)), .0040, 0, half=True, mode='foot', zone=GOLD) for q, m in zip(o, n)]
    return [part(S(up), BL, BH, .0044, 850, mode='foot', gloss=.12), part(S(st), BL, BH, .0036, 280, mode='foot', gloss=.15, tint=.93), outsole(lambda p: outline(p, .001), plain(.032), back, 1, .012, tint=lambda v, n: 1 - .05 * np.sin(v[:, 1] * 420))] + stud, lambda p: np.minimum(S(up)(p), S(lambda q: smax(outline(q, .001), q[:, 1] - .032 - .012 * ss(.035, -.03, q[:, 2]), .004))(p))
@garment('espadrilles', 2)
def g():
    toe = lambda q, b: smin(b - .006, ell(q, V(0, .034, .082), V(.043, .031, .056)), .015); f = BARE(lambda q, b: smax(smax(toe(q, b), np.maximum(.058 - q[:, 2] - .30 * np.maximum(0, np.abs(q[:, 0]) - .012), .022 - q[:, 1]), .005), .0025 - b, .003)); hl = BARE(lambda q, b: smax(np.abs(b - .0035) - .0035, np.maximum(np.maximum(q[:, 2] + .022, .022 - q[:, 1]), q[:, 1] - .068), .003)); st = BARE(lambda q, b: smax(np.abs(b - .003) - .0034, np.abs(q[:, 1] - .074 - .12 * q[:, 2]) - .0060, .003)); back = lambda q: np.asarray(q) @ FM.T + FC
    rows = [(0, .005), (.003, .0005)] + [(y, i) for k in range(4) for y, i in ((.0045 + k * .0065, .0016), (.0075 + k * .0065, 0))] + [(.031, .006)]; so = outsole(lambda p: BO(p, .006), rows, back, 1, .012, tint=lambda v, n: 1 - .08 * (np.sin(np.arctan2(v[:, 0] - .1, v[:, 2] - .03) * 60) > 0)); base = BARE(lambda q, b: smax(BO(q, .006), q[:, 1] - .029 - .010 * ss(.035, -.03, q[:, 2]), .004))
    return [part(f, FLO, FHI, .0036, 520, mode='foot'), part(hl, FLO, FHI, .0034, 260, mode='foot'), part(st, FLO, FHI, .0034, 280, mode=bootw), buckle(st, (.030, .074, 0), mode=bootw), so], lambda p: np.minimum(np.minimum(f(p), hl(p)), base(p))

# ---------- hats ----------
def tilted(deg):
    """The hat's own upright space, leaning back by some degrees."""
    T_ = rot([1, 0, 0], -deg); return (lambda f: H(lambda q: f((q - HO) @ T_ + HO))), (lambda q: hp((np.asarray(q) - HO) @ T_.T + HO))
Nc, Wc = tiltn(15, .040)
@garment('baseball-cap', 9, hat(1.045, Nc, Wc))
def g():
    L, up = tilted(15); C_ = V(0, .060, -.014); dome = lambda q: ell(q, C_, V(.216, .203, .216)); c = lambda q: smax(dome(q), .044 - q[:, 1], .006); an = lambda q: np.arctan2(q[:, 0], q[:, 2] + .014)
    c2 = lambda q: c(q) + .0042 * np.exp(-((np.abs(((an(q) / (np.pi / 3) + .5) % 1) - .5) * np.pi / 3 * np.hypot(q[:, 0], q[:, 2] + .014)) / .0045) ** 2)
    def visor(q): z = q[:, 2] - .160; y = .062 - .16 * z - 1.3 * z ** 2 * (z > 0) - 1.9 * q[:, 0] ** 2; return smax(smax(np.abs(q[:, 1] - y) * .92 - .0060, (np.hypot(q[:, 0] / .172, z / .170) - 1) * .165, .006), -(np.hypot(q[:, 0], q[:, 2] + .014) - .200), .004)
    st = lambda v, n: 1 - .07 * (np.sin(np.hypot(v[:, 0], v[:, 2] - .2) * 330) > .8); f = L(c); return [part(L(c2), HLO(-.02), HHI(.30), .0066, 900, mode='head', gloss=.04), part(L(visor), HLO(-.14, .05)[:2] + [.09 * HS], HHI(.14, .36), .0056, 520, mode='head', zone=1, tint=st, gloss=.04), bead(up(C_ + V(0, .204, 0)), .0125, 1, mode='head', zone=1), patch(f, 'flower', (0, HC[1] + .142 * HS), .043, .0065, 40, zone=1, mode='head'), patch(f, 'round', (0, HC[1] + .142 * HS), .013, .0095, 10, zone=GOLD, mode='head')], None
Nf, Wf = tiltn(17, .040)
@garment('felt-hat', 9, hat(1.045, Nf, Wf))
def g():
    L, up = tilted(17); crown = [(.02, .226, .226, -.014), (.10, .216, .218, -.014), (.20, .200, .206, -.014), (.30, .176, .188, -.014), (.36, .160, .172, -.014)]; tb = lambda q: tube(q, crown, 2.05)
    c = lambda q: smax(smax(smax(tb(q), q[:, 1] - .318 - .10 * (q[:, 2] + .014) - .9 * np.clip(np.abs(q[:, 0]), 0, .06) ** 1.5, .030), .040 - q[:, 1], .004), -ell(q, V(.150, .300, .150), V(.062, .090, .075)), .030); c0 = c; c = lambda q: smax(c0(mir(q)), -9 + 0 * q[:, 0], .01)
    def brim(q): r = np.hypot(q[:, 0] / .97, q[:, 2] + .014); a = np.arctan2(q[:, 0], q[:, 2] + .014); y = .066 - .05 * (r - .2) + .24 * np.sin(a) ** 2 * np.maximum(0, r - .24) - .16 * np.maximum(0, np.cos(a)) * np.maximum(0, r - .24); return smax(smax(np.abs(q[:, 1] - y) - .0058, r - .352, .007), .196 - r, .004)
    b = lambda q: smax(np.abs(tb(q) - .0025) - .0050, np.abs(q[:, 1] - .094) - .021, .004); kn = bow(up(V(.219, .094, -.030)), .034, (1, .05, 0), faces=160, tails=False, mode='head', zone=1)
    return [part(L(c), HLO(-.02), HHI(.36), .0070, 800, mode='head', pat=P['wool'], gloss=.02), part(L(brim), HLO(-.14, .37), HHI(.20, .37), .0066, 850, mode='head', pat=P['wool'], gloss=.02), part(L(b), HLO(-.02), HHI(.20), .0056, 420, mode='head', zone=1), kn], None
def spots(f, out, r=.0135, n=92, seg=9, c=hp(HO), **kw):
    """Printed dots, evenly all round a hat. out: where there are none."""
    vs, ns, ts, k = [], [], [], 0
    for i in range(n):
        y = 1 - 2 * (i + .5) / n; a = i * np.pi * (3 - 5 ** .5) + .4; d = V(np.sqrt(1 - y * y) * np.sin(a), y, np.sqrt(1 - y * y) * np.cos(a)); p = c + d * .24
        for _ in range(60): p = p - d * f(p[None])[0] * .8
        if out(p[None])[0] > 0: continue
        m = grad(f, p[None])[0]; e = unit(np.cross(m, V(.3, .2, 1.))); g_ = np.cross(m, e); t = np.linspace(0, 2 * np.pi, seg, endpoint=False); q = np.r_[[p], p + (e * np.cos(t)[:, None] + g_ * np.sin(t)[:, None]) * r]
        for _ in range(8): q = q - grad(f, q) * f(q)[:, None]
        nn = grad(f, q); q = q + nn * np.r_[.0032, np.full(seg, .0022)][:, None]; vs.append(q); ns.append(nn); ts.append([[k, k + 1 + j, k + 1 + (j + 1) % seg] for j in range(seg)]); k += seg + 1
    v, nn, t = np.concatenate(vs), np.concatenate(ns), np.concatenate(ts); fn = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); bad = (fn * nn[t[:, 0]]).sum(1) < 0; t[bad] = t[bad][:, ::-1]
    return [finish(v, nn, t, False, **{'mode': 'head', 'zone': 1, 'gloss': .3, **kw})]
Nh, Wh = tiltn(31, .038)
@garment('headscarf', 9, hat(1.02, Nh, Wh - .035))
def g():
    fwd = unit(np.cross(V(1., 0, 0), Nh)); fwd = fwd * np.sign(fwd[2]); d = lambda q: ell(q, HO + V(0, .002, -.002), HE * V(1.072, 1.065, 1.082)); fan = lambda q: np.arctan2(q @ Nh - Wh + .01, (q - kn) @ fwd + .02); f = lambda q: smax(d(q) - .0055 * np.sin(fan(q) * 21) * ss(.13, -.06, q[:, 2]) * ss(1.7, 1.2, fan(q)), Wh - q @ Nh, .008); rm = lambda q: smax(np.abs(d(q) + .010) - .0155, np.abs(q @ Nh - Wh - .006) - .010, .006)
    kn = HO + V(0, -.112, -.190); k = hp(kn); LO, HI = k - V(.10, .22, .09), k + V(.10, .06, .06); tail = lambda p: smin(ell(p, k, V(.034, .028, .028)), smin(smax(ell(mir(p), k + V(.030, -.070, -.016), V(.030, .078, .013)), -9 + 0 * p[:, 0], .01), 9 + 0 * p[:, 0], .01), .012)
    fall = lambda q: smax(np.abs(ell(q, HO + V(0, .002, -.002), HE * V(1.090, 1.082, 1.100))) - .0050, np.maximum(-.118 - q[:, 1] + 1.15 * np.abs(q[:, 0]), np.maximum(q[:, 2] + .02, q @ Nh - Wh - .03)), .006); kw = dict(mode='head', pat=P['satin'], gloss=.45)
    return [part(H(f), HLO(-.16), HHI(.30), .0068, 900, **kw), part(H(rm), HLO(-.18), HHI(.30), .0056, 560, mode='head', pat=P['satin'], gloss=.45, tint=.95), part(H(fall), HLO(-.20), HHI(.12), .0060, 300, **kw), part(tail, [0, LO[1], LO[2]], HI, .0052, 260, mode='head', gloss=.45)] + spots(H(f), H(lambda q: Wh + .030 - q @ Nh)), None
@garment('earmuffs', 9)
def g():
    a = np.linspace(-1.80, 1.80, 23); k = V(.230, .203, 0); q = np.stack([np.sin(a) * k[0], np.cos(a) * k[1], 0 * a - .010], 1) + HO * V(1, 1, 0); c = V(.232, -.052, -.008); fz = lambda q: ell(q, c, V(.044, .070, .070)) - .0045 * np.sin(q[:, 0] * 210) * np.sin(q[:, 1] * 210) * np.sin(q[:, 2] * 210)
    return [ribbon(hp(q), .0150, .0080, 7, mode='head', zone=1, up=lambda p: p - hp(HO)), part(H(fz), hp(c) - .11, hp(c) + .11, .0058, 420, mode='head', pat=P['wool'], gloss=.02, soft=1)], None

# ---------- glasses ----------
def specs(s, c=(.082, -.020), rim=.0062, lens=True, w=1., bridge=.010):
    """Glasses from the outline of one lens, clockwise from the top. lens: False leaves only the frame."""
    n = len(s); x = c[0] + s[:, 0]; y = c[1] + s[:, 1]; z = .176 - 1.5 * np.maximum(0, x - .05) ** 2 - .12 * np.maximum(0, x - .05); o = np.stack([x, y, z], 1); m = o.mean(0) + V(0, 0, .004); ps = [ribbon(hp(o), rim * HS * w, rim * HS, 6, closed=True, half=True, mode='head', gloss=.6, floor=.6)]
    if lens:
        v = np.r_[hp(o), hp((o - m) * .55 + m + V(0, 0, .003)), [hp(m)]]; i = np.arange(n); j = (i + 1) % n; t = np.r_[np.c_[i, j, i + n], np.c_[j, j + n, i + n], np.c_[i + n, j + n, np.full(n, 2 * n)]]; nr = unit(np.r_[(o - m) * V(5, 5, 0) + V(.10, 0, 1), (o - m) * V(2.5, 2.5, 0) + V(.10, 0, 1), [V(.10, 0, 1)]]); fn = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]])
        if (fn * nr[t[:, 0]]).sum() < 0: t = t[:, ::-1]
        ps.append(dict(finish(v, nr, t, True, mode='head', zone=1, pat=P['lens'], gloss=1.), floor=.8))
    k = np.argmax(x + .3 * y); xo, yo, zo = o[k]; r = min(rim, .0062) * .85 * HS; ps.append(ribbon(hp([V(xo - .002, yo, zo), V(xo + .012, yo, zo - .014), V(.187, -.014, .06), V(.193, -.020, 0), V(.190, -.040, -.030)]), r, r, 5, half=True, mode='head', gloss=.6, floor=.5)); k = np.argmin(x - .15 * y); xi, yi, zi = o[k]
    ps.append(ribbon(hp([V(-xi - .001, yi, zi), V(-xi * .5, yi + bridge * .8, .180), V(0, yi + bridge, .182), V(xi * .5, yi + bridge * .8, .180), V(xi + .001, yi, zi)]), r, r, 5, mode='head', gloss=.6, floor=.6)); return ps, None
def lensline(a, b, sq=1., n=26): t = np.linspace(0, 2 * np.pi, n * (2 if FINE else 1), endpoint=False); e = lambda x: np.sign(x) * np.abs(x) ** sq; return np.stack([a * e(np.sin(t)), b * e(np.cos(t))], 1)
@garment('oval-shades', 9)
def g(): return specs(lensline(.053, .033), (.082, -.026), .0052)
@garment('big-square-shades', 9)
def g(): s = lensline(.066, .056, .62, 30); s[:, 0] *= 1 + .10 * s[:, 1] / .056; return specs(s, (.086, -.026), .0088, bridge=.016)
@garment('reading-glasses', 9)
def g(): return specs(lensline(.060, .053, .86, 28), (.083, -.022), .0052, False, bridge=.012)

# ---------- bags ----------
def ring(c, B, r, w=.0026, n=10, **kw): a = np.linspace(0, 2 * np.pi, n, endpoint=False); return ribbon(np.asarray(c) + np.stack([np.sin(a) * r, np.cos(a) * r, 0 * a], 1) @ B.T, w, w, 5, closed=True, up=lambda p: B[:, 2], **{'mode': 'hips', 'zone': GOLD, 'gloss': .7, **kw})
SHOULDER = [V(.078, .945, -.040), V(.082, .945, .012)]        # where a short strap crosses her shoulder
@garment('crescent-bag', 8)
def g():
    c = V(.128, .640, -.122); B = rot([0, 1, 0], 140); loc = lambda p: (p - c) @ B; ck = lambda q: -.95 * (q[:, 0] / .10) ** 2 * .045
    def f(p): q = loc(p); y = q[:, 1] - .62 * q[:, 0] ** 2 / .105; return smax(np.sqrt((q[:, 0] / .108) ** 2 + (y / .058) ** 2 + (q[:, 2] / .030) ** 2 + 1e-9) - 1, (y - .024) / .05, .06) * .032
    kw = dict(half=False, mode='hips', lift=2); s, q = strap([V(.124, .735, -.098), V(.104, .83, -.092), *SHOULDER, V(.112, .86, .062), V(.137, .780, .030), V(.142, .745, -.050)], .0095, .0045, 22, zone=0)
    x = np.linspace(-.082, .082, 11); zp = ribbon((np.stack([x, .62 * x ** 2 / .105 + .0255, 0 * x], 1)) @ B.T + c, .0040, .0032, 5, zone=GOLD, mode='hips', gloss=.7); return [s, part(f, c - .14, c + .14, .0052, 700, gloss=.35, pat=P['leather'], **kw), dict(zp, lift=2)] + [dict(ring(c + B @ V(k * .090, .060, 0), B, .0115, .0030), lift=2) for k in (-1, 1)] + [dict(ribbon(np.array([V(k * .090, .070, 0), V(k * .062, .108, -.004), V(k * .016, .142, -.014)]) @ B.T + c, .0075, .0036, 5, mode='hips', up=lambda p: B[:, 2]), lift=2) for k in (-1, 1)], None
@garment('mini-handbag', 8)
def g():
    c = V(-.112, .520, .066); B = rot([0, 1, 0], -40); loc = lambda p: (p - c) @ B; wd = lambda q: 1 + .9 * (q[:, 1] + .01); f = lambda p: box(loc(p) * V(1, 1, 1) * np.c_[wd(loc(p)), np.ones(len(p)), np.ones(len(p))], V(0, -.004, .024), (.066, .050, .027), .013)
    fl = lambda p: smax(np.abs(f(p) - .0012) - .0040, np.maximum(-loc(p)[:, 1] + .010, .008 - loc(p)[:, 2]), .003); a = np.linspace(-np.pi / 2, np.pi / 2, 11); hd = ribbon(np.stack([.034 * np.sin(a), .046 + .044 * np.cos(a) ** .8, 0 * a + .024], 1) @ B.T + c, .0052, .0052, 6, mode='hips', gloss=.3, up=lambda p: B[:, 2]); kw = dict(half=False, mode='hips', lift=2)
    s, q = strap([V(-.120, .575, .075), V(-.080, .70, .10), V(.0, .84, .10), V(.070, .945, .030), V(.075, .955, -.03), V(.02, .84, -.09), V(-.10, .68, -.08), V(-.140, .60, -.01), V(-.130, .575, .050)], .0060, .0040, zone=0)
    k = B @ V(0, .008, .0560) + c; bar = ribbon([k + B @ V(-.012, 0, 0), k, k + B @ V(.012, 0, 0)], .0048, .0036, 6, zone=GOLD, mode='hips', gloss=.8, up=lambda p: B[:, 2]); return [s, part(f, c - .12, c + .12, .0050, 480, gloss=.4, pat=P['leather'], **kw), part(fl, c - .12, c + .12, .0042, 360, gloss=.4, pat=P['leather'], tint=.90, **kw), dict(hd, lift=2), dict(bar, lift=2)], None
@garment('quilted-bag', 8)
def g():
    c = V(.108, .528, .068); B = rot([0, 1, 0], 40); loc = lambda p: (p - c) @ B; b0 = lambda p: box(loc(p), V(0, -.004, .024), (.076, .048, .026), .016)
    qu = lambda p: .0036 * (np.abs(np.sin((loc(p)[:, 0] + loc(p)[:, 1]) * 88)) ** .45 * np.abs(np.sin((loc(p)[:, 0] - loc(p)[:, 1]) * 88)) ** .45 - .6); f = lambda p: b0(p) - qu(p); fl = lambda p: smax(np.abs(b0(p) - .0030) - .0045, np.maximum(-loc(p)[:, 1] - .012, .004 - loc(p)[:, 2]), .004) - qu(p) * .5; kw = dict(half=False, mode='hips', lift=2, gloss=.45)
    n = 57; w = np.where(np.arange(n) % 2, .0068, .0030); s, q = strap([V(.120, .57, .085), V(.080, .70, .10), V(.0, .84, .10), V(-.070, .945, .030), V(-.075, .955, -.03), V(-.02, .84, -.09), V(.10, .68, -.08), V(.140, .60, -.01), V(.130, .57, .060)], w, .0040, n, zone=GOLD, gloss=.8); k = c + B @ V(0, -.014, .0580)
    return [s, part(f, c - .12, c + .12, .0044, 1000, **kw), part(fl, c - .12, c + .12, .0040, 760, tint=.95, **kw), dict(ring(k, B, .0085, .0032, 8), lift=2)], None
@garment('basket-bag', 8)
def g():
    c = V(.134, .520, -.146); B = rot([0, 1, 0], 146); loc = lambda p: (p - c) @ B; R_ = lambda q: 1 + 1.7 * (q[:, 1] + .02); an = lambda q: np.arctan2(q[:, 0] / .100, q[:, 2] / .055)
    def out(q): r = np.sqrt((q[:, 0] / .098) ** 2 + (q[:, 2] / .054) ** 2 + 1e-9); return (r - R_(q)) * .062
    weave = lambda q: .0034 * np.sin(an(q) * 17 + np.pi * np.floor(q[:, 1] * 62)) * np.abs(np.sin(np.pi * q[:, 1] * 62)) ** .5; f = lambda p: smax(smax(out(loc(p)) - weave(loc(p)), np.abs(loc(p)[:, 1]) - .074, .014), -smax(out(loc(p)) + .008, .058 - loc(p)[:, 1], .003), .004)
    a = np.linspace(0, 2 * np.pi, 24, endpoint=False); k = 1 + 1.7 * .095; rm = ribbon(np.stack([.098 * k * np.sin(a), 0 * a + .074, .054 * k * np.cos(a)], 1) @ B.T + c, .0070, .0070, 6, closed=True, mode='hips', zone=1); hs = [dict(ribbon(np.stack([.050 * np.sin(t), .074 + .060 * np.cos(t) ** .8 * 1., 0 * t + sg * .052], 1) @ B.T + c, .0055, .0040, 5, mode='hips', zone=1, up=lambda p: B[:, 2]), lift=2) for t in [np.linspace(-np.pi / 2, np.pi / 2, 9)] for sg in (1, -1)]
    s, q = strap([V(.128, .585, -.100), V(.120, .68, -.096), V(.100, .82, -.090), *SHOULDER, V(.112, .82, .060), V(.136, .70, .030), V(.146, .600, -.05)], .0080, .0045, 22, zone=1); return [s, part(f, c - .16, c + .16, .0050, 1500, half=False, mode='hips', lift=2, gloss=.02, soft=0), dict(rm, lift=2)] + hs, None

# ---------- jewelry and clips ----------
def chainline(drop, e=.003, n=28, k=2., top=.950):
    """Points of a necklace lying on her neck and chest."""
    out = []
    for t in np.linspace(0, 2 * np.pi, n, endpoint=False): y = top - drop * ((1 + np.cos(t)) / 2) ** k; r = np.linspace(.02, .2, 300); P_ = np.stack([np.sin(t) * r, np.full(300, y), -.010 + np.cos(t) * r], 1); out.append(P_[np.argmax(torso(P_) > e)])
    return np.array(out)
@garment('layered-chains', 4)
def g():
    a, b = chainline(.034, .0034, 44, top=.976), chainline(.066, .0030, 30, 2.4, top=.965); w = np.where(np.arange(44) % 2, .0050, .0022); f = lambda p: torso(p) - .003; return [ribbon(a, w, .0030, 5, closed=True, gloss=.9, floor=.6), ribbon(b, .0022, .0022, 5, closed=True, gloss=.9, floor=.6), dict(patch(f, 'round', (0, .885), .0135, .0045, 16, gloss=.9), floor=.6)], None
@garment('huggie-hoops', 9)
def g():
    a = np.linspace(0, 2 * np.pi, 16, endpoint=False); ax = unit(V(.72, 0, .70)); e = unit(np.cross(V(0, 1., 0), ax)); c = V(.190, -.114, -.002); return [ribbon(hp(c + np.sin(a)[:, None] * e * .0125 + np.cos(a)[:, None] * V(0, .0140, 0)), .0064 * (1 - .25 * np.cos(a)), .0050 * (1 - .25 * np.cos(a)), 7, closed=True, half=True, mode='head', gloss=1., up=lambda p: ax)], None
@garment('pearl-drops', 9)
def g():
    c = V(.192, -.102, .000); return [bead(hp(c), .0078, 1, half=True, mode='head', zone=GOLD), ribbon(hp([c, c - V(0, .012, 0), c - V(0, .024, 0)]), .0022, .0022, 5, half=True, mode='head', zone=GOLD, gloss=1.), bead(hp(c - V(0, .036, 0)), .0150, 2, half=True, mode='head', zone=0)], None
@garment('velvet-choker', 4)
def g():
    c, ax = V(0, 1.000, -.0155), unit(V(0, 1, .12)); b = band(c, ax, .0470, .0470, .0085, 30, .0030, 3, pat=0, mode='neck', half=False)[0]; k = c + V(0, -.0100, .0520); a = np.linspace(0, 2 * np.pi, 10)[:-1]
    return [dict(b, floor=.45), dict(finish(*((lambda s: (k + np.array(s.vertices) * V(.0085, .0110, .0050), unit(np.array(s.vertices) / V(.0085, .0110, .0050)), np.array(s.faces)))(trimesh.creation.icosphere(1 + FINE))), False, mode='neck', zone=1, gloss=1.), floor=.6)], None
@garment('pearl-clips', 9, pinned((.68, .42, .60), .10, both=True))
def g():
    ps = []
    for k, (x, y, m) in enumerate([(.118, .158, 5), (.146, .112, 4)]):
        q = []
        for i in range(m): a = i - (m - 1) / 2; u, v = x + a * .0130, y + a * .0165; z = HO[2] + HE[2] * 1.105 * np.sqrt(max(.02, 1 - (u / HE[0] / 1.105) ** 2 - ((v - HO[1]) / HE[1] / 1.105) ** 2)); ps.append(bead(hp((u, v, z)), .0125 - .0011 * abs(a), 1, half=True, mode='head')); q.append((u, v, z - .006))
        ps.append(ribbon(hp(q), .0052, .0040, 5, half=True, mode='head', zone=GOLD, gloss=.8, up=lambda p: p - hp(HO)))
    return ps, None
EXTRA.update({'crescent-bag': dict(hold=[.09, .64, -.070]), 'mini-handbag': dict(hold=[-.09, .54, .080], bulk=.012), 'quilted-bag': dict(hold=[.09, .54, .080], bulk=.012), 'basket-bag': dict(hold=[.08, .54, -.08])})
