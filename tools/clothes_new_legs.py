"""A bigger wardrobe from the waist down: jeans, trousers, shorts, skirts and shoes. Same tools as clothes.py. Names, prices and colors: src/data/clothes-new-legs.json."""
from clothes import *
from clothes_more import *
from clothes_styles import *

# ---------- helpers ----------
DEN = P['denim']
ang = lambda p: np.arctan2(p[:, 0], p[:, 2])
def leggy(L, R, bottom, e=.0150, top=.59, t=.012, k=.030, low=.075):
    """Trouser legs that stay close to her hips and are free below. L, R: the middle line of a leg and how wide it is there."""
    f0 = trousers(L, R, bottom, top, t, k); return lambda p: smax(f0(p), smin(torso(p), legf(p), .035) - e - low * ss(.500, .395, p[:, 1]), .008)
def creased(*l):
    """Folds in the cloth. l: (place, which way they run, depth, how many, how far)."""
    return lambda p: sum(folds(p, V(*c), V(*a), d, n, r) for c, a, d, n, r in l)
def long(f, wf):
    """What long trousers hide: everything but her toes."""
    c = toefree(f); return lambda p: np.minimum(c(p), wf(p))
def under(f, over, by=.011):
    """Keeps only what shows of a layer, and a little more: nothing can come through the one on top of it."""
    return lambda p: smax(f(p), -over(p) - by, .003)
def shell(f, th=.011, top=.42):
    """Hollow from below, so her legs show through an opening in a skirt."""
    return lambda p: smax(f(p), -smax(f(p) + th, p[:, 1] - top, .004), .003)
def hemmed(f, y, x, h=.010, **kw):
    """A turned hem around one leg. x: the middle of the leg there."""
    R = []; c = V(x, 0, 0)
    for u in np.r_[-1, np.linspace(-1, 1, 5)[1:-1], 1]: o = trace(lambda p: smax(f(p + c + V(0, y + h * u, 0)), .003 - x - p[:, 0], .004), 28, .17); nn = unit(np.cross(np.roll(o, -1, 0) - np.roll(o, 1, 0), V(0, 1., 0))); nn *= np.sign((nn * o).sum(1))[:, None]; R.append(o + c + V(0, y + h * u, 0) + nn * (-.004 if abs(u) == 1 else .0030))
    v, nr, t = loft(R); return dict(finish(v, nr, t, True, **{'tint': .96, **kw}), floor=.4)
def strings(wf, x=.013, y=.588, n=.09, **kw):
    """The two ends of a drawstring."""
    s = onto(wf, [[x, y, 0]])[0]; return [ribbon([s + V(0, 0, .002), s + V(.004, -n * .3, .011), s + V(.008, -n * .7, .0155), s + V(.009, -n, .0165)], .0042, .0036, 5, half=True, **{'zone': 1, **kw})]
def belt(y, t, h, zone=1, **kw):
    r = prof(np.array([y]), TORSO)[0]; return band(V(0, y, r[2]), V(0, 1, 0), r[0] + t, r[1] + t, h, 36, .002, 3, zone=zone, pat=0, **{'gloss': .3, **kw})
def frame(wf, y, w=.0165, h=.0135, zone=GOLD, lift=.005):
    """A square belt buckle."""
    z = onto(wf, [[0, y, 0]])[0][2] + lift; a = np.linspace(0, 2 * np.pi, 13)[:-1]; s = lambda x, k: k * np.sign(x) * np.abs(x) ** .45; return ribbon(np.stack([s(np.cos(a), w), y + s(np.sin(a), h), np.full(12, z)], 1), .0032, .0030, 5, closed=True, zone=zone, gloss=.8)
def dstitch(f, x, y0, y1, **kw): return seam(f, [(x(y), y) for y in np.linspace(y0, y1, 6)], .0016, **kw)
JB = lambda **k: waist(.588, h=.019, **{'pat': DEN, **k})

# ---------- jeans ----------
@level('bootcut-jeans', 3)
def g():
    f0 = leggy([V(.076, .480, -.002), V(.0905, .315, .004), V(.0935, .230, -.003), V(.106, .030, .002)], [.0690, .0555, .0555, .0810], .010, .0125); f1 = drape(f0, .013, .080, .010); f = lambda p: f1(p) + creased(((.092, .30, .02), (.2, 1, 0), .0020, 80, .05), ((.05, .46, .07), (.7, 1, 0), .0018, 80, .05), ((.10, .10, .03), (.1, 1, 0), .0016, 70, .05))(p)
    w, wf = JB(); return [part(f, [0, -.01, -.20], LEGHI, .0048, 1500, pat=DEN, tint=fade(.37, .26))] + jeans(f, w, wf), long(f, wf)
@level('bell-jeans', 3)
def g():
    # big seventies bells with a lighter wedge let into the outside of each leg
    f0 = leggy([V(.076, .480, -.002), V(.0895, .325, .004), V(.0940, .235, -.002), V(.1300, .020, .004)], [.0690, .0525, .0590, .1080], .015, .0142); f1 = lambda p: f0(p) - .0055 * np.cos(9 * np.arctan2(mir(p)[:, 0] - .112, p[:, 2])) * ss(.20, .03, p[:, 1]); f = drape(f1, .013, .080, .015)
    w, wf = JB(); we = lambda p: smax(np.abs(f(p) - .0010) - .0040, smax(np.abs(p[:, 2] - .004) - .30 * (.262 - p[:, 1]), np.maximum(.130 - mir(p)[:, 0], .021 - p[:, 1]), .003), .003)
    return [light(part(f, [0, -.01, -.22], [.30, .66, .22], .0050, 1650, pat=DEN, tint=fade(.36, .24)), -.05), part(we, [.09, .0, -.14], [.29, .28, .14], .0040, 420, zone=1, pat=DEN), hemmed(f, .020, .116, .0060, pat=DEN, tint=1.08)] + jeans(f, w, wf), long(f, wf)
@level('barrel-jeans', 3)
def g():
    f0 = leggy([V(.078, .480, -.002), V(.1110, .350, .003), V(.1170, .240, .002), V(.0990, .090, -.006)], [.0730, .0820, .0790, .0500], .098, .0165); f = lambda p: f0(p) + creased(((.100, .13, .02), (.15, 1, 0), .0026, 78, .05), ((.05, .46, .07), (.7, 1, 0), .0022, 70, .06), ((.07, .28, .05), (.5, 1, 0), .0022, 55, .06))(p)
    side_ = lambda y: .108 + .040 * np.sin((y - .10) / .46 * np.pi) * .9; w, wf = JB()
    return [part(f, LEGLO, LEGHI, .0050, 1500, pat=DEN, tint=fade(.34, .22)), dstitch(f, side_, .13, .50, floor=.7), hemmed(f, .103, .100, .010, pat=DEN, tint=1.05)] + jeans(f, w, wf), ALL(f, wf)
@level('skater-jeans', 3)
def g():
    f0 = leggy([V(.080, .470, -.002), V(.1080, .290, .004), V(.1150, .050, .000)], [.0830, .0900, .0910], .010, .0215, .575, .017, .045); f1 = drape(f0, .014, .080, .010); f = lambda p: f1(p) + creased(((.112, .075, .03), (.1, 1, .1), .0068, 88, .075), ((.105, .27, .05), (.35, 1, 0), .0040, 58, .07), ((.05, .43, .08), (.7, 1, 0), .0034, 60, .06), ((.13, .17, 0), (-.3, 1, 0), .0034, 62, .06))(p)
    r = prof(np.array([.572]), TORSO)[0]; w, wf = band(V(0, .572, r[2]), V(0, 1, 0), r[0] + .0190, r[1] + .0190, .0185, 34, .001, 3, pat=DEN); wash = lambda v, n: fade(.33, .26)(v, n) * (1 - .20 * ss(.05, .012, v[:, 1])); s = lambda k: onto(wf, [[k, .572, 0]])[0]
    kn = curve(f, [(.062, .345), (.150, .338)], .0020, .0016, half=True, zone=1, floor=.7); kn2 = curve(f, [(.060, .250), (.156, .246)], .0020, .0016, half=True, zone=1, floor=.7)
    return [light(part(f, [0, -.005, -.21], [.27, .64, .21], .0050, 1750, pat=DEN, tint=wash), -.05), w, seam(f, [(.050, .550), (.066, .528), (.092, .515), (.120, .511)]), patch(f, 'pocket', (.070, .470), (.036, .040), .0040, 20, back=True, half=True, pat=DEN, tint=1.07), kn, kn2] + loops(.572, .0165, t=.0215, pat=DEN) + buttons(wf, [.570], 0, .0095, GOLD), long(f, wf)

# ---------- trousers ----------
@level('paperbag-trousers', 3)
def g():
    f0 = leggy([V(.077, .480, -.002), V(.0980, .310, .003), V(.0990, .120, -.005)], [.0760, .0710, .0520], .125, .0200, .604); ga = lambda p: .0030 * np.cos(ang(p) * 26) * ss(.47, .575, p[:, 1]); f = lambda p: f0(p) - ga(p) + creased(((.100, .16, .02), (.15, 1, 0), .0024, 75, .06), ((.05, .46, .07), (.7, 1, 0), .0020, 70, .05))(p)
    U = [(.585, .128, .100, 0), (.602, .127, .099, 0), (.622, .141, .113, 0), (.645, .150, .122, 0)]; ruff = lambda p: smax(smax(smax(tube(p, U, 2.05) - .0065 * np.cos(ang(p) * 26) * ss(.600, .628, p[:, 1]), .590 - p[:, 1], .003), p[:, 1] - .634, .004), -smax(tube(p, U, 2.05) + .010, .606 - p[:, 1], .003), .003)
    b, bf = belt(.598, .0150, .0100, 0, tint=.94, gloss=.05); z = onto(bf, [[0, .598, 0]])[0]; ty = [bow(z + V(0, .000, .010), .046, (0, .05, 1), half=True, faces=320, tails=False, mode='hips', tint=.97), ribbon([z + V(.004, 0, .008), z + V(.014, -.034, .016), z + V(.019, -.080, .019)], [.0060, .0078, .0088], .0024, 5, half=True, up=lambda p: V(0, 0, 1.), mode='hips', tint=.97)]
    return [part(f, LEGLO, LEGHI, .0050, 1500), part(ruff, [0, .58, -.16], [.18, .66, .16], .0040, 620, floor=.35), b, hemmed(f, .131, .099, .011)] + ty, ALL(f, bf)
@level('sailor-trousers', 3)
def g():
    f0 = leggy([V(.075, .480, -.002), V(.0960, .300, .002), V(.1120, .045, .000)], [.0720, .0730, .0930], .036, .0135, .620, .0125); f1 = lambda p: f0(p) - .0030 * np.exp(-((mir(p)[:, 0] - .097) / .0050) ** 2) * ss(.47, .40, p[:, 1]) * (p[:, 2] > 0); f = drape(f1, .013, .080, .036)
    r = prof(np.array([.606]), TORSO)[0]; w, wf = band(V(0, .606, r[2]), V(0, 1, 0), r[0] + .0145, r[1] + .0145, .0260, 36, .001, 3, pat=0); g_ = ALL(f, wf)
    fl = [curve(g_, [(.064, .628), (.066, .56), (.068, .500)], .0024, .0022, half=True, zone=1, floor=.65), curve(g_, [(0, .497), (.034, .4975), (.068, .500)], .0024, .0022, half=True, zone=1, floor=.65)]
    bt = [patch(g_, 'round', (.050, y), .0102, .0062, 10, half=True, zone=GOLD, gloss=.6) for y in (.612, .576, .540)]
    return [light(part(f, [0, .015, -.21], [.27, .64, .21], .0050, 1500), 0), w, hemmed(f, .046, .110, .013)] + fl + bt, long(f, wf)
@level('culottes', 3)
def g():
    f0 = leggy([V(.075, .480, -.002), V(.1010, .330, .002), V(.1090, .180, .000)], [.0740, .0920, .1090], .194, .0150, .600); pl = lambda p: ss(.56, .47, p[:, 1]) * (np.exp(-((mir(p)[:, 0] - .052 - .10 * (.57 - p[:, 1])) / .0050) ** 2) + np.exp(-((mir(p)[:, 0] - .092 - .24 * (.57 - p[:, 1])) / .0055) ** 2)); f = lambda p: f0(p) + .0070 * pl(p) - .0030 * np.cos(6 * np.arctan2(mir(p)[:, 0] - .105, p[:, 2])) * ss(.36, .20, p[:, 1])
    w, wf = waist(.592, .0150, .0180); return [part(f, [0, .17, -.22], [.27, .64, .22], .0050, 1700, tint=lambda v, n: 1 - .16 * pl(v)), w, hemmed(f, .200, .108, .011)] + buttons(wf, [.592], .018, .0085, 1) + loops(.592, .0165, xs=(.066,), t=.0175), ALL(f, wf)
@level('capri-trousers', 3)
def g():
    f0 = leggy([V(.076, .480, -.002), V(.0910, .300, .004), V(.0955, .180, -.008)], [.0690, .0525, .0475], .194, .0115); f1 = lambda p: f0(p) + creased(((.05, .46, .07), (.7, 1, 0), .0016, 80, .05), ((.085, .29, -.03), (.1, 1, 0), .0018, 90, .04))(p); f = f1; w, wf = waist(.588, .013, .017)
    c = onto(f1, [[.3, .222, .012]], 0, .3, .002)[0]; b = bow(c + V(.005, 0, .002), .0190, (1, .05, .35), half=True, faces=170, zone=1, tails=True, mode='shin')
    return [part(f, LEGLO, LEGHI, .0046, 1300), w, b, hemmed(f, .201, .0953, .0110), dstitch(f1, lambda y: .081 + .010 * (.5 - y), .25, .52, zone=0, tint=.86, floor=.7)] + buttons(wf, [.588], 0, .0085, 1), ALL(f, wf)
@level('parachute-pants', 3)
def g():
    f0 = leggy([V(.079, .478, -.002), V(.1080, .340, .004), V(.1130, .200, .002), V(.1010, .108, -.006)], [.0800, .0930, .0930, .0640], .100, .0230, .592, .016, .045); se = lambda p, y: np.exp(-((p[:, 1] - y - .10 * (mir(p)[:, 0] - .10)) / .0045) ** 2)
    f1 = lambda p: f0(p) + creased(((.105, .15, .02), (.1, 1, 0), .0062, 82, .075), ((.112, .27, .05), (.25, 1, 0), .0046, 56, .07), ((.06, .44, .08), (.7, 1, 0), .0036, 60, .06), ((.12, .22, -.05), (-.2, 1, 0), .0044, 66, .07))(p) - .0030 * np.cos(ang(p) * 24) * ss(.53, .575, p[:, 1]); f = lambda p: f1(p) + .0042 * se(p, .335) + .0042 * se(p, .235)
    w, wf = band(V(0, .588, 0), V(0, 1, 0), .1310, .1030, .0190, 36, .004, 4); a, af = band(V(.100, .102, -.007), V(0, 1, 0), .0480, .0520, .0165, 22, rows=3); c = V(.146, .104, .002)
    tg = [ribbon([c, c + V(.012, -.012, .002), c + V(.015, -.034, .002)], .0026, .0026, 5, half=True, zone=1, mode='shin'), ribbon([c + V(.013, -.014, .002), c + V(.0155, -.026, .002)], .0062, .0062, 6, half=True, zone=1, tint=.8, mode='shin')]; pk = side(f1, .420, .040, .032, .009)
    return [part(f, LEGLO, [.29, .66, .20], .0050, 1750, gloss=.18, tint=lambda v, n: 1 - .16 * (se(v, .335) + se(v, .235))), w, a, part(pk, [.08, .35, -.06], [.24, .49, .07], .0044, 300, gloss=.18, tint=.95)] + tg + strings(wf), lambda p: smax(ALL(f, wf)(p), .122 - p[:, 1], .003)
@level('leather-trousers', 3)
def g():
    f0 = leggy([V(.076, .480, -.002), V(.0910, .300, .004), V(.0985, .080, -.006)], [.0690, .0545, .0555], .084, .0115); f1 = drape(f0, .010, .024, .084); kn = lambda p: sum(np.exp(-((p[:, 1] - y - .05 * mir(p)[:, 0]) / .0030) ** 2) for y in (.345, .327, .309, .291, .273)) * (p[:, 2] > .01) * ss(.048, .060, mir(p)[:, 0]); f = lambda p: f1(p) + .0030 * kn(p) + creased(((.05, .46, .07), (.7, 1, 0), .0020, 80, .05), ((.097, .14, .01), (.1, 1, 0), .0026, 84, .05), ((.09, .29, -.03), (.1, 1, 0), .0022, 90, .04))(p); L_ = dict(pat=P['leather'], gloss=.42)
    w, wf = waist(.588, h=.0185, **L_); zp = [curve(f, [(.060, .562), (.098, .530)], .0036, .0030, half=True, zone=SILVER, gloss=.9), curve(f, [(.118, .130), (.119, .090)], .0036, .0030, half=True, zone=SILVER, gloss=.9)]
    return [part(f, LEGLO, LEGHI, .0046, 1750, tint=lambda v, n: 1 - .10 * kn(v), **L_), w] + zp + loops(gloss=.4) + buttons(wf, [.586], 0, .0095, SILVER), ALL(f, wf)

# ---------- shorts ----------
@level('bermuda-shorts', 3)
def g():
    f0 = leggy([V(.075, .480, -.002), V(.0975, .340, .003), V(.1010, .235, .003)], [.0740, .0830, .0880], .252, .0150, .596); f = lambda p: f0(p) - .0032 * np.exp(-((mir(p)[:, 0] - .088 - .03 * (.5 - p[:, 1])) / .0055) ** 2) * ss(.55, .49, p[:, 1]) * (p[:, 2] > 0) + creased(((.05, .46, .07), (.7, 1, 0), .0016, 75, .05))(p)
    w, wf = waist(.592, .0150, .0180); b, bf = belt(.592, .0170, .0105); return [part(f, LEGLO, LEGHI, .0050, 1200), w, b, frame(bf, .592), hemmed(f, .262, .101, .0140), seam(f, FRONT, zone=0, tint=.8)] + loops(.592, .0170, t=.0205), ALL(f, wf)
@level('cycling-shorts', 1)
def g():
    W = fit(.0075); f = lambda p: smax(smax(smin(smax(tube(p, W, 2.1), .455 - p[:, 1], .05), smin(legf(p, .0075), ell(p, V(0, .464, -.002), V(.046, .050, .074)), .015), .014), .322 - p[:, 1], .005), p[:, 1] - .600, .004); w, wf = waist(.588, .0095, .0240, tint=1.03, gloss=.12); st = around(f, .0005, .0030, lambda p: smax(np.abs(p[:, 2] + .002) - .0085, .09 - p[:, 0], .003))
    c, cf = band(V(.0885, .331, .0040), V(0, 1, 0), .0500, .0500, .0075, 24, .002, 3, pat=0, tint=.93); return [part(f, LEGLO, LEGHI, .0050, 900, gloss=.12), part(st, [.08, .335, -.03], [.17, .57, .03], .0036, 220, zone=1), w, c], f
@level('sweat-shorts', 3)
def g():
    hem = lambda p: .362 + .030 * np.exp(-((mir(p)[:, 0] - .180) / .030) ** 2); f0 = leggy([V(.077, .480, -.002), V(.0995, .335, .003)], [.0780, .0860], .345, .0180, .592, .014, .040); raw = lambda p: f0(p) + creased(((.06, .46, .07), (.6, 1, 0), .0028, 62, .06), ((.10, .42, .06), (.2, 1, 0), .0020, 62, .06))(p) - .0022 * np.cos(ang(p) * 24) * ss(.53, .575, p[:, 1]); f = lambda p: smax(raw(p), hem(p) - p[:, 1], .006)
    w, wf = band(V(0, .588, 0), V(0, 1, 0), .1290, .1010, .0195, 36, .004, 4); st = lambda p: smax(np.abs(raw(p) - .0002) - .0026, np.abs(p[:, 1] - hem(p) - .0075) - .0068, .002)
    return [part(f, LEGLO, LEGHI, .0050, 1050), w, part(st, [0, .33, -.18], [.24, .44, .18], .0034, 620, zone=1), seam(f, [(.064, .570), (.080, .540), (.116, .508)], .0030, 0, tint=.78)] + strings(wf, n=.075), ALL(f, wf)

# ---------- short skirts ----------
MINI = dict(mode='skirt', loose=SHORTY)
HIPS = [(.50, .142, .114, 0), (.58, .127, .099, 0), (.62, .118, .092, 0)]
@level('bubble-skirt', 3)
def g():
    S_ = [(.300, .118, .102, 0), (.318, .150, .130, 0), (.345, .188, .166, 0), (.385, .203, .179, 0), (.430, .196, .170, 0), (.490, .167, .140, 0), (.545, .139, .110, 0), (.585, .124, .097, 0), (.62, .118, .092, 0)]
    f = lambda p: smax(smax(tube(p, S_, 2.) - .0075 * waves(p, 17, 1, 0, .44, .30) * ss(.31, .335, p[:, 1]) - .0065 * waves(p, 21, 1, 1, 0, 1) * ss(.44, .565, p[:, 1]) - .0040 * np.sin(ang(p) * 7 + p[:, 1] * 26), .322 - p[:, 1], .006), p[:, 1] - .600, .004); w, wf = waist(.590, .0155, .0175, gloss=.3)
    return [part(f, [0, .30, -.23], [.24, .63, .23], .0050, 1700, pat=P['satin'], gloss=.32, **MINI), w, bow(V(0, .588, -.112), .062, (0, 0, -1), faces=280, half=True, gloss=.3, mode='hips', tint=.97)], ALL(f, wf)
@level('lace-mini', 3)
def g():
    S_ = [(.27, .176, .154, 0), (.42, .157, .131, 0)] + HIPS; base = lambda p: tube(p, S_, 2.) - .0030 * waves(p, 6, 1, 0, .33, .50); f = lambda p: smax(smax(base(p), .352 - p[:, 1], .004), p[:, 1] - .600, .004); sc = lambda p: np.abs(np.sin(ang(p) * 11)) ** .7; la = lambda p: smax(smax(np.abs(base(p) + .0010) - .0040, .322 + .012 * (1 - sc(p)) - p[:, 1], .002), p[:, 1] - .372 + .0050 * np.abs(np.cos(ang(p) * 11)), .002); w, wf = waist(.590, .0125, .0115, gloss=.3)
    return [part(f, [0, .33, -.20], [.22, .63, .20], .0050, 950, pat=P['satin'], gloss=.38, **MINI), part(la, [0, .31, -.20], [.22, .385, .20], .0038, 1050, zone=1, pat=P['crochet'], zone2=0, **MINI), w, bow(onto(base, [[.062, .374, 0]])[0] + V(0, 0, .007), .024, (.35, 0, 1), faces=170, zone=1, **MINI)], ALL(f, wf)
@level('wrap-skort', 3)
def g():
    # a mini with a crossed front that folds over at a slant
    S_ = [(.28, .188, .166, 0), (.42, .159, .133, 0)] + HIPS; base = lambda p: tube(p, S_, 2.) - .0025 * waves(p, 5, 1, 0, .34, .48); f = lambda p: smax(smax(base(p), .352 - p[:, 1], .004), p[:, 1] - .600, .004); e = lambda p: p[:, 0] - .118 + 1.00 * np.clip(.560 - p[:, 1], 0, 1) + 5 * np.clip(.385 - p[:, 1], 0, 1) ** 1.6
    ov = lambda p: smax(smax(base(p) - .0080, smax(e(p), .015 - p[:, 2], .004), .003), np.maximum(.336 - p[:, 1], p[:, 1] - .596), .003); w, wf = waist(.590, .0165, .0165); y = np.linspace(.565, .345, 9); k = np.stack([.118 - (.560 - y).clip(0) - 5 * (.385 - y).clip(0) ** 1.6 - .003, y], 1); g_ = lambda p: ov(p)
    bt = [patch(lambda p: base(p) - .0075, 'round', c, .0110, .0060, 12, zone=1, gloss=.4, **MINI) for c in ((.082, .556), (.044, .519))]
    return [part(under(f, ov), [-.22, .33, -.20], [.22, .63, .20], .0050, 1300, half=False, **MINI), part(ov, [-.21, .32, -.02], [.17, .61, .21], .0046, 900, half=False, **MINI), w, curve(lambda p: base(p) - .0068, k[1:], .0020, .0018, zone=1, floor=.6, **MINI)] + bt, ALL(f, wf, ov)
@level('cargo-skirt', 3)
def g():
    S_ = [(.26, .178, .158, 0), (.42, .160, .134, 0)] + HIPS; base = lambda p: tube(p, S_, 2.) + .0045 * np.exp(-((mir(p)[:, 0] - .055) / .0040) ** 2) * (p[:, 2] > 0) * ss(.56, .50, p[:, 1]); f = lambda p: smax(smax(base(p), .325 - p[:, 1], .004), p[:, 1] - .598, .004); r = prof(np.array([.584]), TORSO)[0]; w, wf = band(V(0, .584, r[2]), V(0, 1, 0), r[0] + .0170, r[1] + .0170, .0185, 36, .001, 3, pat=0)
    t = lambda p: (mir(p)[:, 0], p[:, 1], p[:, 2]); pk = lambda o, y, h, zz: (lambda p: smax(base(p) - o, smax(smax(np.abs(p[:, 1] - y) - h, np.abs(p[:, 2] - .012) - zz, .010), .095 - mir(p)[:, 0], .004), .007)); a, b = pk(.0135, .415, .046, .048), pk(.0175, .455, .015, .051); LO, HI = [.08, .35, -.07], [.21, .50, .09]
    ty = curve(base, [(-.150, .345), (0, .343), (.150, .345)], .0022, .0020, n=26, zone=1, floor=.6, **MINI)
    return [part(f, [0, .30, -.20], [.22, .63, .20], .0048, 1100, **MINI), w, part(a, LO, HI, .0044, 330, tint=.97, **MINI), part(b, LO, HI, .0040, 230, tint=1.03, **MINI), seam(f, FRONT, zone=1, **MINI), curve(base, [(-.140, .3435), (0, .3415), (.140, .3435)], .0020, .0018, True, 24, zone=1, floor=.6, **MINI), ty] + buttons(wf, [.584], 0, .0095, SILVER) + [bead(onto(lambda p: b(p), [[.3, .449, z]], 0, .3, .001)[0], .0048, 0, half=True, zone=SILVER, mode='skirt') for z in (-.012, .036)] + loops(.584, .0165, t=.0195), ALL(f, wf)

# ---------- longer skirts ----------
MID = lambda a=.5: dict(mode='skirt', loose=lambda v, n: ss(.5, .22, v[:, 1]) * a)
@level('wrap-skirt', 3)
def g():
    S_ = [(.12, .212, .194, 0), (.26, .186, .164, 0), (.42, .160, .134, 0)] + HIPS; base = lambda p: tube(p, S_, 2.) - .0065 * waves(p, 8, 1, 0, .16, .50); f = lambda p: smax(smax(base(p), .190 - p[:, 1], .005), p[:, 1] - .602, .004); ed = lambda y: .092 - .33 * np.clip(.590 - y, 0, 1) - 6.5 * np.clip(.265 - y, 0, 1) ** 2
    main = lambda p: smax(smax(base(p) - .0080, .168 - p[:, 1], .005), p[:, 1] - .602, .004); cut_ = lambda p: np.where(p[:, 2] > 0, p[:, 0] - ed(p[:, 1]), -9.); ov = lambda p: smax(main(p), cut_(p), .004)       # solid, so nothing shows at her waist under a short top
    w, wf = waist(.592, .0190, .0155); y = np.linspace(.585, .180, 13); c = onto(lambda p: base(p) - .0080, [[.088, .590, 0]])[0]; o = unit(V(.55, 0, .8))
    ty = [bow(c + o * .010, .042, tuple(o), faces=280, tails=False, zone=0, mode='hips', tint=.96)] + [ribbon([c + o * .006, c + V(a, -.045, .020), c + V(a * 1.5, -.115, .036), c + V(a * 1.7, -.150, .042)], [.0050, .0075, .0085, .0095], .0022, 5, up=lambda p: o, mode='skirt', tint=.96) for a in (.004, .022)]
    return [part(under(f, ov), [-.24, .16, -.06], [.24, .62, .23], .0054, 700, half=False, tint=.93, **MID()), part(ov, [-.24, .15, -.23], [.24, .62, .23], .0054, 1900, half=False, **MID()), w] + ty, ALL(f, wf, main)
@level('cascade-skirt', 3)
def g():
    # two flounces that run across at a slant
    S_ = [(.14, .206, .186, 0), (.30, .178, .154, 0), (.42, .158, .132, 0)] + HIPS; Y = lambda p: p[:, 1] - .42 * p[:, 0] * ss(.62, .50, p[:, 1]); stp = lambda y, a, b: ss(y + .004, y - .004, a) * b
    raw = lambda p: (lambda y: tube(p, S_, 2.) - stp(.300, y, .012) - stp(.425, y, .010) - np.where(y < .300, .013 * waves(p, 14, 1, 1, 0, 1) * ss(.305, .205, y), np.where(y < .425, .011 * waves(p, 12, 1, 1, 0, 1) * ss(.430, .320, y), 0)))(Y(p)); f = lambda p: smax(smax(raw(p), .205 - Y(p), .005), p[:, 1] - .602, .004); w, wf = waist(.592, .0130, .0130)
    return [part(f, [-.27, .10, -.25], [.27, .63, .25], .0056, 2700, half=False, pat=P['ditsy'], **MID()), w], ALL(f, wf)
@level('slit-denim-skirt', 3)
def g():
    S_ = [(.06, .194, .184, 0), (.20, .177, .158, 0), (.40, .160, .133, 0)] + HIPS; base = lambda p: tube(p, S_, 2.) - .0030 * waves(p, 5, 1, 0, .06, .40); sl = lambda p: smax(np.abs(p[:, 0]) - .006 - .20 * np.clip(.330 - p[:, 1], 0, 1), np.maximum(.02 - p[:, 2], p[:, 1] - .334), .003); f0 = shell(lambda p: smax(smax(base(p), .086 - p[:, 1], .003), p[:, 1] - .600, .004), .012, .338); f = lambda p: smax(f0(p), -sl(p), .004) + GROOVE(p) * .7 * ss(.33, .36, p[:, 1]); w, wf = JB(t=.0165)
    y = np.linspace(.325, .092, 9); st = [curve(base, np.c_[.0145 + .20 * (.330 - y).clip(0), y], .0019, .0016, half=True, zone=1, floor=.7, **MID(.4)), curve(base, [(.012, .345), (.012, .45), (.012, .565)], .0019, .0016, half=True, zone=1, floor=.7, **MID(.4)), seam(base, FRONT, mode='skirt')]; pan = lambda v, n: 1 + .18 * np.exp(-(((np.abs(v[:, 0]) - .085) / .040) ** 2 + ((v[:, 1] - .36) / .12) ** 2)) * (n[:, 2] > .2) - .25 * (base(v) < -.006)
    ins = lambda p: smax(smax(np.abs(base(p) + .0125) - .0030, np.abs(p[:, 0]) - .017 - .20 * np.clip(.330 - p[:, 1], 0, 1), .003), np.maximum(np.maximum(.02 - p[:, 2], p[:, 1] - .365), .096 - p[:, 1]), .003)      # a panel sewn in behind the slit, so that it stays closed when she sits
    c = lambda p: smax(smax(base(p), .350 - p[:, 1], .003), p[:, 1] - .600, .003); return [part(f, [0, .04, -.21], [.22, .63, .21], .0050, 2100, pat=DEN, tint=pan, **MID(.4)), w, part(ins, [0, .07, .0], [.14, .39, .23], .0042, 420, pat=DEN, tint=.86, **MID(.4))] + st + [patch(base, 'pocket', (.062, .510), (.031, .032), .0036, 20, back=True, half=True, pat=DEN, tint=1.06, mode='skirt')] + buttons(wf, [.588], 0, .0095, GOLD) + loops(t=.0190, pat=DEN), ALL(c, wf)
@level('bias-maxi', 3)
def g():
    S_ = [(.02, .236, .222, .006), (.10, .200, .184, .003), (.20, .169, .150, 0), (.34, .154, .129, 0), (.44, .1480, .1200, 0), (.52, .1370, .1060, -.002), (.58, .1210, .0935, 0), (.62, .112, .086, 0)]; raw = lambda p: tube(p, S_, 2.05) - .0165 * waves(p, 9, 1, 0, .02, .26) - .0030 * np.sin(p[:, 1] * 30 + ang(p) * 2) * ss(.10, .22, p[:, 1]) * ss(.50, .40, p[:, 1]); f = lambda p: smax(smax(raw(p), .022 - p[:, 1], .004), p[:, 1] - .600, .004); w, wf = waist(.594, .0125, .0100, gloss=.35); kw = dict(mode='skirt', loose=lambda v, n: ss(.45, .08, v[:, 1]) * .5)
    return [part(f, [0, .0, -.27], [.28, .63, .27], .0056, 1900, pat=P['satin'], gloss=.45, **kw), w], lambda p: np.minimum(smax(f(p), .10 - p[:, 1], .003), wf(p))
@level('tulip-skirt', 3)
def g():
    S_ = [(.24, .146, .128, 0), (.34, .164, .142, 0), (.42, .163, .138, 0)] + HIPS; base = lambda p: tube(p, S_, 2.) + .0032 * np.cos(ang(p) * 18) * ss(.47, .575, p[:, 1])
    def petal(sg, o):       # one half that curves over the other
        hem = lambda p: .262 + 3.4 * np.clip(sg * p[:, 0] + .045, 0, 1) ** 1.6; return lambda p: smax(smax(base(p) - o, p[:, 1] - .600, .004), np.where(p[:, 2] > .0, hem(p), .262) - p[:, 1], .004)
    A, B_ = petal(1, .0115), petal(-1, 0); fr = lambda p: smax(A(p), -.004 - p[:, 2], .002); w, wf = waist(.590, .0170, .0165, zone=0); c = lambda p: smax(smax(base(p), .400 - p[:, 1], .003), p[:, 1] - .600, .003)
    return [part(under(B_, fr), [-.20, .24, -.18], [.20, .62, .18], .0050, 1500, half=False, **MINI), part(fr, [-.20, .24, -.02], [.20, .62, .19], .0048, 1100, half=False, **MINI), w] + buttons(wf, [.590], .045, .0100, 1), ALL(c, wf)
@level('kerchief-skirt', 3)
def g():
    S_ = [(.08, .236, .220, 0), (.24, .200, .178, 0), (.42, .163, .137, 0)] + HIPS; raw = lambda p: tube(p, S_, 2.) - .0110 * waves(p, 12, 1, 0, .10, .50); pt = lambda t: np.abs(t) ** .9
    A = lambda p: smax(smax(shell(lambda p: raw(p) + .0090, .0130, .36)(p), .110 + .125 * pt(np.cos(ang(p) * 2)) - p[:, 1], .003), p[:, 1] - .42, .004); f = lambda p: smax(smax(raw(p), .215 + .105 * pt(np.sin(ang(p) * 2)) - p[:, 1], .004), p[:, 1] - .600, .004); w, wf = waist(.590, .0150, .0140, zone=1); c = lambda p: smax(smax(raw(p), .325 - p[:, 1], .003), p[:, 1] - .600, .003); kw = MID(.55)
    return [part(A, [0, .09, -.26], [.27, .44, .26], .0054, 900, tint=.94, zone=1, **kw), part(f, [0, .20, -.25], [.26, .63, .25], .0054, 1500, pat=P['flowers'], **kw), w], ALL(c, wf)
@level('pencil-skirt', 3)
def g():
    S_ = [(.20, .136, .116, 0), (.30, .147, .125, 0), (.42, .1510, .1250, 0), (.50, .1405, .1115, 0), (.58, .1240, .0960, 0), (.62, .115, .089, 0)]; base = lambda p: tube(p, S_, 2.05); sl = lambda p: smax(np.abs(p[:, 0]) - .004 - .26 * np.clip(.315 - p[:, 1], 0, 1), .02 + p[:, 2], .003); f = lambda p: smax(smax(smax(base(p), .212 - p[:, 1], .004), p[:, 1] - .606, .004), -smax(sl(p), -(base(p) + .013), .003), .003) + .0030 * np.exp(-((mir(p)[:, 0] - .062) / .0035) ** 2) * ss(.50, .54, p[:, 1])
    w, wf = waist(.598, .0125, .0200); fl = [curve(base, [(.060, .540), (.115, .540)], .0066, .0046, half=True, tint=.96, mode='skirt')]; return [part(f, [0, .19, -.18], [.19, .63, .18], .0048, 1250, pat=P['tweed'], **MID(.25)), w] + fl + buttons(base, [.532], .088, .0060, 1, True, mode='skirt'), ALL(f, wf)
# ---------- shoes: helpers ----------
L_ = dict(pat=P['leather'], gloss=.5); FT = dict(mode='foot'); real = lambda q: np.asarray(q, float) @ FM.T + FC       # from the foot's own space to hers
SLO3, SHI3 = V(.0, -.012, -.13), V(.22, .16, .235)
rampf = lambda lo, hi: (lambda q: lo + (hi - lo) * ss(.066, -.010, q[:, 2]))       # how high the shoe lifts the foot, from the toes back to the heel
def tip(kind):
    """The outline of a shoe seen from above."""
    if kind == 'point': return lambda q, g=0.: smin(BO(q, .001 + g), smin(ell(q * V(1, 0, 1), V(0, 0, .092), V(.036 + g, 1, .062 + g)), cap(q * V(1, 0, 1), V(0, 0, .11), V(0, 0, .166), .0235 + g, .0100 + g), .02), .02)
    if kind == 'square': return lambda q, g=0.: smin(BO(q, g), smax(np.abs(q[:, 0]) - .0375 - g, np.abs(q[:, 2] - .078) - .059 - g, .018), .012)
    return lambda q, g=0.: BO(q, .002 + g)
def vamp(kind):
    """The volume of a thin shoe around her foot."""
    if kind == 'point': return lambda q, b: smin(b - .0072, smin(ell(q, V(0, .024, .092), V(.0385, .029, .066)), cap(q, V(0, .020, .110), V(0, .0125, .166), .0245, .0098), .030), .018)
    if kind == 'square': return lambda q, b: smin(b - .0072, smax(smax(np.abs(q[:, 0]) - .0385, np.abs(q[:, 2] - .078) - .058, .018), np.abs(q[:, 1] - .016) - .0165 - .10 * np.clip(.13 - q[:, 2], 0, .08), .012), .014)
    return lambda q, b: smin(b - .0070, ell(q, V(0, .021, .084), V(.0405, .0295, .060)), .015)
def lifted(H, out, over=.004):
    """What the sole of a heeled shoe hides of her foot, so it looks raised."""
    return BARE(lambda q, b: smax(out(q, .010), q[:, 1] - H(q) - over - .017 * ss(.012, .030, H(q)), .003))
def heelsole(H, out, th=.0042, zone=DARK, **kw): return part(BARE(lambda q, b: smax(out(q, .0012), np.abs(q[:, 1] - H(q) + th) - th, .0025)), SLO3, SHI3, .0036, 420, zone=zone, **{'gloss': .25, 'floor': .5, **FT, **kw})
def heel(H, kind='block', zone=0, **kw):
    a = dict(block=(.0205, .0190, .0205, .0180, 0), slim=(.0085, .0085, .0200, .0190, -.004), kitten=(.0075, .0075, .0175, .0170, .004), stack=(.0265, .0245, .0285, .0270, 0), spool=(.0165, .0160, .0195, .0180, .002))[kind]
    def f(q, b): h = np.maximum(H(q), .012); k = np.clip(q[:, 1] / h, 0, 1); e = k ** (1.0 if kind in ('block', 'stack') else 1.7); w = .0055 * np.sin(np.pi * k) * (kind == 'spool'); x = a[0] + (a[2] - a[0]) * e - w; z = a[1] + (a[3] - a[1]) * e - w; return smax(smax(np.abs(q[:, 0]) - x, np.abs(q[:, 2] + .036 + a[4] * (1 - k)) - z, .006), np.maximum(-q[:, 1], q[:, 1] - h + .002), .002)
    return part(BARE(f), SLO3, V(.18, .10, .05), .0034, 260, zone=zone, **{'gloss': .35, 'floor': .5, **FT, **kw})
def bands(reg, H=None, o=.0030, t=.0034):
    """Straps that lie on her bare foot. reg: where."""
    return BARE(lambda q, b: smax(smax(np.abs(b - o) - t, reg(q), .003), (H(q) - .004 if H else .008) - q[:, 1], .003))
ankleband = lambda y=.080, w=.0055, k=.10: (lambda q: np.abs(q[:, 1] - y - k * q[:, 2]) - w)
def bed(h=.0165, g=.006, dip=.0075, out=None, zone=1, **kw):
    """A sole with a soft hollow for her foot."""
    o = out or tip('round'); f = BARE(lambda q, b: smax(smax(smax(o(q, g), q[:, 1] - h - .004 * ss(.02, -.05, q[:, 2]), .005), -q[:, 1], .002), -smax(o(q, g - .0065), dip - q[:, 1], .004), .003)); return part(f, SLO3, SHI3, .0036, 620, zone=zone, **{'gloss': .06, 'floor': .55, **FT, **kw})
def cord(pts, w, th, lift=.0030, n=11, f=footf, **kw):
    """A strap along rough points in the foot's own space, laid on her skin."""
    q = real(np.array(pts)); u = np.linspace(0, 1, len(q)); q = np.stack([np.interp(np.linspace(0, 1, n), u, q[:, i]) for i in range(3)], 1); q = gaussian_filter1d(settle(f, q, lift), .7, axis=0, mode='nearest'); q = settle(f, q, lift, 20); return ribbon(q, w, th, 6, half=True, up=lambda p: grad(f, p), **{'floor': .55, **FT, **kw})
ankle = lambda p: smin(footf(p), legf(p), .02)
def ring(y=.082, w=.0052, th=.0027, k=.10, lift=.0028, n=16, f=ankle, **kw):
    """A strap all around her ankle or leg."""
    c = prof(np.array([max(y, .06)]), LEG)[0]; t = np.linspace(0, 2 * np.pi, n, endpoint=False); q = settle(f, np.stack([c[1] + .05 * np.sin(t), 0 * t + y + k * (c[2] + .035 * np.cos(t)), c[2] + .05 * np.cos(t)], 1), lift)
    return ribbon(q, w, th, 6, half=True, closed=True, up=lambda p: grad(f, p), **{'mode': bootw, 'floor': .55, 'gloss': .4, **kw})
clasp = lambda y=.082, r=.0066: buckle(lambda p: ankle(p) - .0056, (.030, y, 0), r, mode=bootw)
def fullfoot(q): return smin(foot(q), smax(outline(q, -.0015), np.abs(q[:, 1] - .017) - .015, .012), .012)       # reaches down to the sole all around, so no toe looks out
def lacing(up, back, zs, w=.0200, e=.0040, zone=WHITE, bow_=True, mode='foot', r=.0036):
    """Laces across the instep, with a small bow."""
    ls = []
    for i, z in enumerate(zs): x = np.linspace(-w, w, 6); q = onto(lambda q: up(q) - e, np.stack([x, x * 0, np.full(6, z)], 1), 1, .18, .0014); ls.append(ribbon(back(q), r, .0029, 5, up=lambda p: V(0, 1, .3), half=True, mode=mode, zone=zone))
    if bow_:
        c = onto(lambda q: up(q) - e, [[0, 0, zs[0] - .006]], 1, .18, .004)[0]
        for sg in (-1, 1): u = np.linspace(0, 2 * np.pi, 9); ls.append(ribbon(back(np.stack([c[0] + sg * (.0125 - .0125 * np.cos(u)), c[1] + .001 + .0055 * np.sin(u) - .0045 * (1 - np.cos(u)), c[2] + .002 + .007 * np.sin(u)], 1)), .0027, .0025, 4, half=True, mode=mode, zone=zone))
    return ls
def lugsole(S, top=.036, g=.004, zone=DARK, heel_=.0, tooth=.0045, freq=250, **kw):
    """A thick sole with teeth."""
    f = S(lambda q: smax(smax(outline(q, g) + tooth * ss(.44 * top, .36 * top, q[:, 1]) * (np.sin(freq * (q[:, 2] + .4 * np.abs(q[:, 0]))) > 0), q[:, 1] - top - heel_ * ss(.035, -.03, q[:, 2]), .0035), -q[:, 1], .0015)); return part(f, SLO3, SHI3, .0036, 780, zone=zone, **{'gloss': .12, 'floor': .45, **FT, **kw}), f
def shaft(T): return lambda p: (lambda q: (lambda r: np.hypot(q[:, 0] - r[:, 1], q[:, 2] - r[:, 2]) - r[:, 0])(prof(q[:, 1], T)))(mir(p))
def boot(T, ft, k=.022, y0=.05): s = shaft(T); return lambda p: smin(ft(p), smax(s(p), y0 - p[:, 1], .01), k)
def onleg(raw, o, h, reg): return lambda p: smax(np.abs(raw(p) - o) - h, reg(p), .0025)
ribs = lambda n=30, d=.10: (lambda v, nr: 1 - d * (np.cos(n * np.arctan2(np.abs(v[:, 0]) - .0965, v[:, 2] + .008)) > .1))
def slouch(y0, y1, amp=.0085, freq=105, e=.0095, wide=.006):
    """Knitted cloth that sinks into soft rings around her leg."""
    return lambda p: smax(smax(legf(p, e + wide * ss(y1, y0, p[:, 1])) - amp * (np.abs(np.sin(p[:, 1] * freq / 2 + .7 * np.sin(np.arctan2(mir(p)[:, 0] - .097, p[:, 2]) * 2 + p[:, 1] * 20))) - .4), y0 - p[:, 1], .006), p[:, 1] - y1, .005)
BLO, BHI = V(.0, -.012, -.125), V(.215, .30, .235)
def legw(v):
    """For boots that reach over the knee."""
    w = weights(v, 'body'); a = shaftw(v); k = ss(.150, .200, v[:, 1])[:, None]; return w * k + a * (1 - k)

# ---------- heels ----------
@garment('strappy-heels', 2)
def g():
    H, out = rampf(.0100, .0480), tip('round'); toe = bands(lambda q: np.abs(q[:, 2] - .083 - .10 * np.abs(q[:, 0])) - .0075, H); X = [cord([(-.034, .024, .060), (-.018, .050, .046), (.006, .064, .026), (.028, .072, .006), (.031, .078, -.010)], .0052, .0026), cord([(.036, .024, .060), (.020, .050, .046), (-.004, .064, .026), (-.026, .072, .006), (-.029, .078, -.010)], .0052, .0026, lift=.0046)]
    k = dict(gloss=.45)
    return [part(toe, FLO, FHI, .0032, 300, **FT, **k), ring(.086, .0044, .0026, gloss=.45), clasp(.086, .0062), cord([(0, .030, -.056), (0, .050, -.052), (0, .070, -.040), (0, .086, -.034)], .0050, .0026, gloss=.45), heelsole(H, out, .0048, 0, gloss=.4), heel(H, 'slim')] + X, lifted(H, out)
@garment('slingbacks', 2)
def g():
    H, out, va = rampf(.0085, .0360), tip('point'), vamp('point'); lim = lambda q: .015 + .034 * ss(.052, .082, q[:, 2]) - 9 * (q[:, 2] < .012); f = BARE(lambda q, b: smax(smax(smax(va(q, b), np.where(q[:, 2] > .02, q[:, 1] - lim(q), .02), .004), .034 - q[:, 2] + .30 * (q[:, 1] - .03), .005), H(q) - .003 - q[:, 1], .002)); sl = [cord([(.0385, .026, .046), (.037, .036, .026), (.034, .048, .000), (.026, .058, -.030), (0, .062, -.052), (-.024, .058, -.030), (-.032, .048, .000), (-.036, .036, .026), (-.0385, .026, .046)], .0046, .0026, n=19, gloss=.4)]
    capt = BARE(lambda q, b: smax(smax(va(q, b) - .0032, .126 - q[:, 2], .002), H(q) - .003 - q[:, 1], .002)); L = dict(FT, gloss=.4)
    return [part(f, SLO3, SHI3, .0036, 700, **L), part(capt, SLO3, SHI3, .0034, 200, zone=1, **L), buckle(lambda p: footf(p) - .0052, (.036, .043, .012), .0058), heelsole(H, out, .0036, DARK), heel(H, 'kitten', 1)] + sl, ALL(lifted(H, out), BARE(lambda q, b: smax(va(q, b), np.maximum(q[:, 1] - lim(q) - .008, .050 - q[:, 2]), .004)))
@garment('square-mules', 2)
def g():
    H, out = rampf(.0095, .0400), tip('square'); b2 = lambda q, b: smin(b, smax(smax(np.abs(q[:, 0]) - .036, np.abs(q[:, 2] - .070) - .030, .012), np.abs(q[:, 1] - .015) - .013, .010), .012); ba = lambda reg, o: BARE(lambda q, b: smax(smax(np.abs(b2(q, b) - o) - .0044, reg(q), .004), H(q) - .004 - q[:, 1], .003))
    f = ba(lambda q: np.abs(q[:, 2] - .062) - .0270, .0044); kn = ba(lambda q: np.abs(q[:, 2] - .062) - .0085, .0085); wr = [cord([(x * 1.0, .05, z), (x, .06, z - .01)], .001, .001) for x, z in ()]
    return [part(f, FLO, FHI, .0034, 620, gloss=.42, **FT), part(kn, V(.05, .025, -.05), FHI, .0032, 220, gloss=.42, tint=.97, **FT), heelsole(H, out, .0045, 0, gloss=.35), heel(H, 'block')], lifted(H, out)
@garment('disco-platforms', 2)
def g():
    H, out, va = rampf(.0270, .0600), tip('round'), vamp('round'); lim = lambda q: H(q) + .014 + .040 * ss(.054, .072, q[:, 2]) + .020 * ss(-.018, -.045, q[:, 2]); f = BARE(lambda q, b: smax(smax(smin(va(q, b), ell(q, V(0, .030, .080), V(.0430, .036, .060)), .012), q[:, 1] - lim(q), .004), H(q) - .004 - q[:, 1], .002))
    pf = BARE(lambda q, b: smax(smax(out(q, .0035), q[:, 1] - H(q) + .0005, .003), np.maximum(-q[:, 1], .012 - .55 * (q[:, 2] - .020) - .0 - 9 * (q[:, 2] > .036)) * 1., .003))
    return [part(f, SLO3, SHI3, .0036, 700, gloss=.5, pat=P['satin'], **FT), ring(.096, .0062, .0030, gloss=.45, pat=P['satin']), clasp(.096, .0078), part(pf, SLO3, SHI3, .0038, 520, zone=1, gloss=.4, floor=.5, **FT), heel(H, 'stack', 1, gloss=.4)], ALL(lifted(H, out), BARE(lambda q, b: smax(va(q, b), q[:, 1] - lim(q) - .006, .004)))
@garment('t-strap-heels', 2)
def g():
    H, out, va = rampf(.0095, .0430), tip('round'), vamp('round'); lim = lambda q: np.maximum(H(q) + .015, .021) + .026 * ss(.052, .084, q[:, 2]) + .026 * ss(-.016, -.042, q[:, 2]); f = BARE(lambda q, b: smax(smax(va(q, b), q[:, 1] - lim(q), .004), H(q) - .004 - q[:, 1], .002))
    tc = BARE(lambda q, b: smax(smax(smax(va(q, b) - .0030, q[:, 1] - lim(q) - .0010, .003), .098 - q[:, 2] - 5 * q[:, 0] ** 2, .002), H(q) - .004 - q[:, 1], .002))
    return [part(f, SLO3, SHI3, .0036, 640, gloss=.45, **FT), part(tc, SLO3, SHI3, .0034, 200, zone=1, gloss=.45, **FT), ring(.084, .0052), clasp(.084, .0064), cord([(0, .030, .084), (0, .046, .062), (0, .060, .040), (0, .076, .022), (0, .088, .014)], [.0074] * 4 + [.0062] * 4 + [.0052] * 3, .0026, mode=bootw, gloss=.4), heelsole(H, out, .0036, DARK), heel(H, 'spool', 1)], ALL(lifted(H, out), BARE(lambda q, b: smax(va(q, b), q[:, 1] - lim(q) - .010, .004)))
@garment('frill-sock-heels', 2)
def g():
    H, out, va = rampf(.0095, .0400), tip('square'), vamp('square'); lim = lambda q: np.maximum(H(q) + .012, .020) + .020 * ss(.060, .088, q[:, 2]) + .020 * ss(-.016, -.042, q[:, 2]); f = BARE(lambda q, b: smax(smax(va(q, b) - .001, q[:, 1] - lim(q), .004), H(q) - .004 - q[:, 1], .002)); top = .138
    so = BARE(lambda q, b: smax(smax(smin(b - .0032, cap(q, V(0, .06, -.006), V(0, .20, -.004), .0310, .0325), .02), q[:, 1] - top, .003), H(q) + .001 - q[:, 1], .003)); a = lambda q: np.arctan2(q[:, 0], q[:, 2] + .004)
    fr = lambda y, r: BARE(lambda q, b: smax(np.abs(np.hypot(q[:, 0], q[:, 2] + .004) - .0345 - (r + .0042 * np.sin(12 * a(q))) * ss(y + .004, y - .016, q[:, 1])) - .0024, np.abs(q[:, 1] - y + .006) - .0115, .002)); HI = V(.20, .19, .16)
    return [part(f, SLO3, SHI3, .0036, 640, gloss=.55, pat=P['satin'], **FT), part(so, FLO, HI, .0044, 620, mode=bootw, zone=1, pat=P['rib']), part(fr(top, .010), FLO, HI, .0036, 620, mode=bootw, zone=1, tint=1.02), part(fr(top - .017, .013), FLO, HI, .0036, 620, mode=bootw, zone=1), bow(real((0, .034, .100)) + V(0, .004, 0), .0170, tuple(FM @ V(0, .8, .5)), tuple(FM @ V(0, .5, -.8)), faces=150, tails=False, mode='foot', gloss=.5) | {'half': True}, heelsole(H, out, .0036, DARK), heel(H, 'block')], ALL(lifted(H, out), so, BARE(lambda q, b: smax(va(q, b), q[:, 1] - lim(q) - .006, .004)))
@garment('wedge-sandals', 2)
def g():
    H, out = rampf(.0130, .0500), tip('round'); we = BARE(lambda q, b: smax(smax(out(q, .0045), q[:, 1] - H(q), .003), np.maximum(-q[:, 1], .006 - .30 * (q[:, 2] - .10) - q[:, 1] - 9), .003)); cork = lambda v, n: 1 - .10 * (np.sin(v[:, 1] * 900) > .55) + .05 * np.sin(v[:, 0] * 310 + v[:, 1] * 170) * np.sin(v[:, 2] * 290)
    X = [cord([(-.037, .016, .076), (-.022, .038, .070), (.002, .044, .058), (.026, .034, .044), (.036, .026, .036)], .0105, .0030, n=13), cord([(.037, .016, .080), (.024, .036, .072), (.000, .044, .058), (-.026, .034, .042), (-.034, .026, .034)], .0105, .0030, lift=.0056, n=13)]; hc = bands(lambda q: np.maximum(np.maximum(np.abs(q[:, 1] - .064) - .024, q[:, 2] + .030), -1 + 0 * q[:, 0]), H)
    return X + [ring(.088, .0058, gloss=.1), part(hc, FLO, FHI, .0034, 220, **FT), clasp(.088, .0072), part(we, SLO3, SHI3, .0038, 640, zone=1, gloss=.05, floor=.5, tint=cork, **FT)], ALL(lifted(H, out), BARE(lambda q, b: smax(b - .004, np.maximum(q[:, 2] + .034, q[:, 1] - .084), .003)))

# ---------- flat shoes ----------
@garment('ribbon-flats', 2)
def g():
    va = vamp('round'); lim = lambda q: .022 + .024 * ss(.066, .098, q[:, 2]) + .022 * ss(-.02, -.05, q[:, 2]); f = BARE(lambda q, b: smax(smax(va(q, b), q[:, 1] - lim(q), .005), .004 - q[:, 1], .003)); ps = [part(f, FLO, FHI, .0036, 820, gloss=.35, pat=P['satin'], **FT), flatsole(.008, DARK)]
    skn = lambda p: smin(footf(p), legf(p), .02); c = lambda y: prof(np.array([y]), LEG)[0]; rows = []
    for sg in (1, -1):      # two ribbons that cross in front and behind
        t = np.linspace(0, 3 * np.pi, 34); y = .052 + .124 * (t / t[-1]) ** .92; a = sg * (np.pi / 2 - t); m = np.array([c(max(k, .06)) for k in y]); q = np.stack([m[:, 1] + np.sin(a) * .05, y, m[:, 2] + np.cos(a) * .05 + .010 * np.clip(1 - (y - .05) / .05, 0, 1)], 1); q = settle(skn, q, .0024 + .0010 * (sg > 0)); q = gaussian_filter1d(q, .8, axis=0, mode='nearest'); ps.append(ribbon(q, .0052, .0018, 5, half=True, up=lambda p: grad(skn, p), mode=bootw, zone=1, gloss=.35, floor=.6))
    ps += [ribbon(settle(skn, np.stack([.0972 + .05 * np.sin(u := np.linspace(0, 2 * np.pi, 14)[:-1]), 0 * u + .181, -.0100 + .05 * np.cos(u)], 1), .0030), .0052, .0020, 5, half=True, closed=True, up=lambda p: grad(skn, p), mode=bootw, zone=1, gloss=.35, floor=.6)]
    z = settle(skn, np.array([[.112, .181, .05]]), .004)[0]; ps.append(bow(z + V(.002, 0, .007), .0270, (.25, 0, 1), faces=230, half=True, zone=1, mode='shin', gloss=.35)); return ps, f
@garment('strap-flats', 2)
def g():
    va = vamp('square'); lim = lambda q: .021 + .020 * ss(.070, .096, q[:, 2]) + .024 * ss(-.02, -.05, q[:, 2]); f = BARE(lambda q, b: smax(smax(va(q, b), q[:, 1] - lim(q), .005), .004 - q[:, 1], .003)); ed = BARE(lambda q, b: smax(np.abs(va(q, b) - .0004) - .0024, np.abs(q[:, 1] - lim(q) + .0020) - .0026, .0015))
    return [part(f, SLO3, SHI3, .0036, 760, gloss=.3, **FT), part(ed, SLO3, SHI3, .0032, 380, zone=1, gloss=.3, **FT), cord([(.038, .014, .034), (.036, .032, .035), (.022, .052, .036), (0, .062, .037), (-.022, .052, .036), (-.036, .032, .035), (-.038, .014, .034)], .0070, .0028, n=15, zone=1, gloss=.3), buckle(lambda p: footf(p) - .0056, (.036, .034, .035), .0058), flatsole(.008, DARK, .003)], ALL(f, BARE(lambda q, b: smax(va(q, b), q[:, 1] - lim(q) - .004, .003)))
@garment('slim-loafers', 2)
def g():
    S, back = last(1.115); lim = lambda q: .050 + .040 * ss(.006, .036, q[:, 2]) + .012 * ss(-.030, -.060, q[:, 2]); up = lambda q: smax(smax(fullfoot(q), .012 - q[:, 1], .004), q[:, 1] - lim(q), .004); on = lambda reg, o=.0010, h=.0022: (lambda q: smax(np.abs(up(q) - o) - h, reg(q), .002)); u = lambda q: np.hypot(q[:, 0] / .029, (q[:, 2] - .052) / .054) - 1; ridge = on(lambda q: np.maximum(np.abs(u(q)) * .035 - .0021, np.maximum(.044 - q[:, 2], .036 - q[:, 1]))); st = on(lambda q: np.maximum(np.abs(q[:, 2] - .041) - .0100, .024 - q[:, 1]), .0018, .0030)
    t = np.linspace(0, 2 * np.pi, 11)[:-1]; e = lambda q: up(q) - .0048; bit = [ribbon(back(onto(e, np.stack([sg * .0165 + .0068 * np.cos(t), 0 * t, .041 + .0088 * np.sin(t)], 1), 1, .16, .0016)), .0022, .0022, 5, closed=True, half=True, mode='foot', zone=GOLD, gloss=.85, up=lambda p: V(0, 1, .2)) for sg in (1, -1)] + [ribbon(back(onto(e, [[x, 0, .041] for x in np.linspace(-.0125, .0125, 6)], 1, .16, .0024)), [.0022, .0028, .0036, .0036, .0028, .0022], .0026, 6, half=True, mode='foot', zone=GOLD, gloss=.85, up=lambda p: V(0, 1, .2))]
    return [part(S(up), BL, BH, .0042, 720, **FT, **L_), part(S(ridge), BL, BH, .0034, 240, tint=.93, **FT, **L_), part(S(st), BL, BH, .0034, 260, **FT, **L_), outsole(lambda p: outline(p, .0005), plain(.0135), back, DARK, .007)] + bit, lambda p: np.minimum(S(up)(p), S(lambda q: smax(outline(q, .0005), q[:, 1] - .0135, .004))(p))
@garment('boat-shoes', 2)
def g():
    S, back = last(1.12); lim = lambda q: .050 + .044 * ss(.000, .034, q[:, 2]) + .008 * ss(-.030, -.060, q[:, 2]); up = lambda q: smax(smax(fullfoot(q), .012 - q[:, 1], .004), q[:, 1] - lim(q), .004); on = lambda reg, o=.0010, h=.0024: (lambda q: smax(np.abs(up(q) - o) - h, reg(q), .002)); u = lambda q: np.hypot(q[:, 0] / .031, (q[:, 2] - .050) / .058) - 1; ridge = on(lambda q: np.maximum(np.abs(u(q)) * .035 - .0024, np.maximum(.030 - q[:, 2], .036 - q[:, 1]))); fac = on(lambda q: np.maximum(np.abs(q[:, 2] - .032) - .0165, .034 - q[:, 1]), .0014, .0030)
    e = lambda q: up(q) - .0022; y = .043; sd = [ribbon(back(settle(e, np.array([V(.05 * np.sin(a), y + .002 * np.cos(a * 2), -.022 + .055 * np.cos(a)) for a in np.linspace(np.pi / 2 - .35, 3 * np.pi / 2 + .35, 15)]), .0010)), .0026, .0022, 5, half=True, mode='foot', zone=1, up=lambda p: V(0, 1., 0))]
    return [part(S(up), BL, BH, .0042, 720, gloss=.2, pat=P['leather'], **FT), part(S(ridge), BL, BH, .0034, 260, gloss=.2, tint=.92, **FT), part(S(fac), BL, BH, .0036, 260, gloss=.2, pat=P['leather'], tint=.97, **FT)] + sd + lacing(up, back, [.024, .040], .0165, .0042, 1) + [outsole(lambda p: outline(p, .001), plain(.0200, .0014), back, WHITE)], lambda p: np.minimum(S(up)(p), S(lambda q: smax(outline(q, .001), q[:, 1] - .020, .004))(p))
@garment('brogues', 2)
def g():
    S, back = last(1.12); lim = lambda q: .058 + .034 * ss(-.010, .022, q[:, 2]) + .012 * ss(-.030, -.060, q[:, 2]); up = lambda q: smax(smax(fullfoot(q), .014 - q[:, 1], .004), q[:, 1] - lim(q), .004); on = lambda reg, o=.0008, h=.0024: (lambda q: smax(np.abs(up(q) - o) - h, reg(q), .0015)); wing = lambda q: .080 + .016 * np.cos(np.clip(np.abs(q[:, 0]) / .040, 0, 1) * np.pi) * -1 - .22 * np.maximum(0, np.abs(q[:, 0]) - .024)
    toe = on(lambda q: wing(q) - q[:, 2]); hl = on(lambda q: q[:, 2] + .030 - .35 * (q[:, 1] - .05)); eye = on(lambda q: np.maximum(np.abs(np.abs(q[:, 0]) - .0165) - .0085, np.maximum(np.maximum(-q[:, 2], q[:, 2] - .058), .040 - q[:, 1]))); e = lambda q: up(q) - .0032
    x = np.linspace(-.036, .036, 13 if not FINE else 19); q = np.stack([x, x * 0, wing(np.stack([x, x * 0, x * 0], 1)) + .0065], 1); q = onto(e, q, 1, .16, .0003); q = q[q[:, 1] > .020]; dots = [bead(back(c), .0021, 0, half=True, mode='foot', zone=DARK) for c in q]
    return [part(S(up), BL, BH, .0042, 700, gloss=.4, **FT), part(S(toe), BL, BH, .0032, 360, zone=1, gloss=.4, **FT), part(S(hl), BL, BH, .0034, 260, zone=1, gloss=.4, **FT), part(S(eye), BL, BH, .0034, 300, zone=1, gloss=.4, **FT)] + dots + lacing(up, back, [.012, .025, .038, .051], .0150, .0034, DARK, r=.0030) + [outsole(lambda p: outline(p, .0010), plain(.0150), back, DARK, .009)], lambda p: np.minimum(S(up)(p), S(lambda q: smax(outline(q, .001), q[:, 1] - .015, .004))(p))
@garment('moccasins', 2)
def g():
    S, back = last(1.10); lim = lambda q: .048 + .042 * ss(.002, .034, q[:, 2]) + .010 * ss(-.030, -.060, q[:, 2]); up = lambda q: smax(smax(fullfoot(q) - .001, .002 - q[:, 1], .005), q[:, 1] - lim(q), .005); u = lambda q: np.hypot(q[:, 0] / .032, (q[:, 2] - .048) / .058) - 1; a = lambda q: np.arctan2(q[:, 0], q[:, 2] - .048); f = lambda q: up(q) - .0016 * np.sin(a(q) * 26) * np.exp(-((u(q) - .16) / .13) ** 2) * (q[:, 2] > .03) * (q[:, 1] > .02); on = lambda reg, o=.0012, h=.0026: (lambda q: smax(np.abs(up(q) - o) - h, reg(q), .002)); ridge = on(lambda q: np.maximum(np.abs(u(q)) * .035 - .0024, np.maximum(.034 - q[:, 2], .034 - q[:, 1])))
    ps = [part(S(f), BL, BH, .0040, 950, gloss=.06, **FT), part(S(ridge), BL, BH, .0034, 280, gloss=.06, zone=1, **FT), outsole(lambda p: outline(p, -.0015), plain(.0075), back, 1)]; e = lambda q: up(q) - .0020
    for x in np.linspace(-.024, .024, 7): q = onto(e, [[x * .92, 0, .026], [x, 0, .040], [x * 1.06, 0, .053]], 1, .16, .0010); ps.append(ribbon(back(q), .0036, .0014, 4, half=True, mode='foot', up=lambda p: V(0, 1, .3), tint=1.03 if round(x * 1000) % 2 else .94))
    rim_ = [V(.036 * np.sin(t), .055, -.022 + .044 * np.cos(t)) for t in np.linspace(np.pi / 2 - .5, 3 * np.pi / 2 + .5, 13)]; ps.append(ribbon(back(settle(e, np.array([[c[0], .050, c[2]] for c in rim_]), .0004)), .0022, .0020, 5, half=True, mode='foot', zone=1, up=lambda p: V(0, 1., 0))); return ps + lacing(up, back, [.030], .014, .0040, 1), lambda p: S(up)(p)
@garment('mary-platforms', 2)
def g():
    # platform Mary Janes with slouchy socks
    S, back = last(1.14); lift = V(0, .012, 0); up0 = lambda q: smax(smin(foot(q - lift), smax(foot(q), q[:, 1] - .05, .01), .01), .030 - q[:, 1], .004); lim = lambda q: .056 + .052 * ss(.052, .082, q[:, 2]) + .014 * ss(-.022, -.055, q[:, 2]); up = lambda q: smax(up0(q), q[:, 1] - lim(q), .005); st = lambda c: (lambda q: smax(np.abs(up0(q) - .0022) - .0036, np.maximum(np.maximum(np.abs(q[:, 2] - c + .25 * (q[:, 1] - .06)) - .0068, .040 - q[:, 1]), q[:, 1] - .094 - .3 * (q[:, 2] - .03)), .003))
    so, sf = lugsole(S, .038, .003, DARK, .010); sk = slouch(.060, .222, .0085, 92, .0085, .009); ps = [part(S(up), SLO3, SHI3, .0044, 640, **FT, pat=P['leather'], gloss=.7), so, part(sk, V(.02, .04, -.09), V(.18, .25, .10), .0040, 1150, zone=1, tint=ribs(16, .05), gloss=0., mode=shaftw), part(S(lambda q: smax(foot(q - lift) + .003, np.maximum(.034 - q[:, 1], q[:, 1] - .115), .004)), SLO3, SHI3, .0050, 260, zone=1, gloss=0., mode=bootw)]
    for c in (.054, .032): f = st(c); ps += [part(S(f), SLO3, SHI3, .0036, 260, **FT, pat=P['leather'], gloss=.7), bead(back(onto(up0, [[.10, .060, c]], 0, .1)) [0] + V(.004, 0, 0), .0058, 0, half=True, mode='foot', zone=SILVER)]
    return ps, lambda p: np.minimum(np.minimum(S(up)(p), sk(p)), np.minimum(sf(p), S(lambda q: smax(foot(q - lift), q[:, 1] - .12, .004))(p)))

# ---------- sandals and slippers ----------
@garment('slides', 2)
def g():
    f = BARE(lambda q, b: smax(smax(np.abs(smin(b, smax(ell(q, V(0, .014, .058), V(.0400, .0300, .060)), .006 - q[:, 1], .01), .014) - .0045) - .0050, np.abs(q[:, 2] - .056 - .12 * (q[:, 1] - .03)) - .0260, .005), .010 - q[:, 1], .003)); st = BARE(lambda q, b: smax(smax(np.abs(smin(b, smax(ell(q, V(0, .014, .058), V(.0400, .0300, .060)), .006 - q[:, 1], .01), .014) - .0088) - .0026, np.abs(np.abs(q[:, 2] - .056 - .12 * (q[:, 1] - .03)) - .0110) - .0042, .002), .014 - q[:, 1], .003))
    return [part(f, FLO, FHI, .0036, 640, gloss=.12, **FT), part(st, FLO, FHI, .0032, 420, zone=1, gloss=.12, **FT), bed(.0215, .0085, .0080, zone=0, tint=.96)], BARE(lambda q, b: smax(BO(q, .006), q[:, 1] - .010, .003))
@garment('flip-flops', 2)
def g():
    X = [cord([(-.0145, .020, .102), (.002, .036, .084), (.020, .040, .062), (.033, .026, .040), (.036, .012, .024)], [.0040] * 4 + [.0052] * 4 + [.0062] * 5, .0026, n=13, gloss=.2), cord([(-.0145, .020, .102), (-.020, .034, .084), (-.028, .034, .062), (-.033, .024, .040), (-.032, .012, .022)], [.0040] * 4 + [.0052] * 4 + [.0062] * 5, .0026, n=13, gloss=.2), ribbon(real([(-.0145, .008, .106), (-.0145, .018, .1045), (-.0142, .026, .101)]), .0030, .0030, 6, half=True, gloss=.2, **FT)]
    fl = patch_top(BARE(lambda q, b: b - .003), V(-.0135, .2, .094), .0105); fl = dict(fl, zone=2) if isinstance(fl, dict) else fl; return X + [bed(.0130, .0060, .0070, zone=1)] + ([fl] if isinstance(fl, dict) else list(fl)), BARE(lambda q, b: smax(BO(q, .006), q[:, 1] - .007, .003))
@garment('gladiator-sandals', 2)
def g():
    lg = ankle; toe = bands(lambda q: np.minimum(np.abs(q[:, 2] - .084) - .0062, np.minimum(np.abs(q[:, 2] - .058) - .0058, np.maximum(np.abs(q[:, 0]) - .0052, np.maximum(.012 - q[:, 2], q[:, 2] - .086)))), None); hc = bands(lambda q: np.maximum(q[:, 2] + .028, q[:, 1] - .078), None); bk_ = []
    for y in (.112, .142, .172): c = settle(lg, np.array([[.16, y, -.012]]), .0066)[0]; t = np.linspace(0, 2 * np.pi, 9)[:-1]; bk_.append(ribbon(np.stack([np.full(8, c[0]), y + .0068 * np.sign(np.sin(t)) * np.abs(np.sin(t)) ** .5, c[2] + .0068 * np.sign(np.cos(t)) * np.abs(np.cos(t)) ** .5], 1), .0018, .0018, 5, closed=True, half=True, zone=GOLD, gloss=.8, mode=bootw, up=lambda p: V(1., 0, 0)))
    return [part(toe, FLO, FHI, .0032, 480, gloss=.2, **FT), *[ring(y, .0052, .0028, .12, gloss=.2) for y in (.084, .113, .142, .171)], ribbon(settle(ankle, np.array([V(c[1] + .010, y, c[2] + .05) for y in np.linspace(.056, .172, 11) for c in [prof(np.array([max(y, .06)]), LEG)[0]]]), .0040), .0052, .0026, 6, half=True, up=lambda p: grad(ankle, p), mode=bootw, gloss=.2, floor=.55), part(hc, FLO, FHI, .0036, 200, gloss=.2, **FT), bed(.0120, .0045, .0065, zone=1)] + bk_, BARE(lambda q, b: smax(b - .004, np.maximum(q[:, 2] + .032, q[:, 1] - .070), .003))
@garment('fisherman-sandals', 2)
def g():
    cg = lambda q: np.min([np.maximum(np.abs(q[:, 2] - .036 + .10 * np.abs(q[:, 0])) - .0056, q[:, 1] - .075), np.maximum(np.abs(q[:, 2] - .060 + .10 * np.abs(q[:, 0])) - .0056, q[:, 1] - .075), np.abs(q[:, 2] - .083 + .15 * np.abs(q[:, 0])) - .0056, np.maximum(np.abs(q[:, 0]) - .0078, np.maximum(.024 - q[:, 2], q[:, 1] - .072)), .104 - q[:, 2] - .20 * np.abs(q[:, 0])], 0); va = lambda q, b: smin(b, ell(q, V(0, .020, .078), V(.0375, .0265, .055)), .015); f = BARE(lambda q, b: smax(smax(np.abs(va(q, b) - .0040) - .0042, np.minimum(cg(q), np.maximum(q[:, 1] - .021, .0 * q[:, 0] - 1)), .003), .010 - q[:, 1], .003)); hc = bands(lambda q: smax(q[:, 2] + .014, np.abs(q[:, 1] - .040) - .023, .012), None, .0036, .0044)
    ti = lambda v, n: 1 - .07 * (np.sin(v[:, 1] * 900) > .4); return [part(f, FLO, FHI, .0032, 1250, **FT, **dict(L_, gloss=.25)), part(hc, FLO, FHI, .0032, 420, **FT, **dict(L_, gloss=.25)), ring(.082, .0064, .0032, gloss=.25), clasp(.082, .0078), bed(.0225, .0085, .0080, zone=1, tint=ti)], BARE(lambda q, b: np.minimum(smax(b - .004, np.maximum(q[:, 2] + .016, q[:, 1] - .060), .003), smax(BO(q, .006), q[:, 1] - .012, .003)))
@garment('fluffy-slippers', 2)
def g():
    S, back = last(1.15); fur = lambda q: .0034 * np.sin(q[:, 0] * 330 + 2 * np.sin(q[:, 2] * 150)) * np.sin(q[:, 2] * 310 + 2 * np.sin(q[:, 1] * 170)) + .0022 * np.sin(q[:, 1] * 420 + q[:, 0] * 260 + q[:, 2] * 200); up0 = lambda q: smax(smin(foot(q) - .004, ell(q, V(0, .046, .070), V(.051, .042, .058)), .02), .022 - q[:, 1], .006); up = lambda q: smax(smax(up0(q) - fur(q), .008 - q[:, 2] + .50 * (q[:, 1] - .050), .008), .0020 - footf(back(q)) / 1.15, .004)
    toe = lambda q: smax(up(q), .30 * (q[:, 2] - .30), .002); ro = S(lambda q: smax(smax(outline(q, .004), np.abs(q[:, 1] - .021) - .0095 - .5 * fur(q), .006), np.minimum(q[:, 2] - .02, 1), .004)); return [part(S(toe), SLO3, SHI3, .0038, 1500, pat=P['wool'], gloss=0., floor=.35, **FT), part(ro, SLO3, SHI3, .0042, 420, pat=P['wool'], gloss=0., floor=.4, **FT), outsole(lambda p: outline(p, .002), plain(.0180), back, 1), bow(back(onto(up0, [[0, 0, .066]], 1, .18, .005))[0] + V(0, .003, 0), .0300, tuple(FM @ V(0, .85, .5)), tuple(FM @ V(0, .5, -.85)), faces=260, tails=False, mode='foot', zone=1, gloss=.3) | {'half': True}], lambda p: np.minimum(S(up)(p), S(lambda q: smax(outline(q, .001), q[:, 1] - .012, .004))(p))

# ---------- boots ----------
@garment('cowboy-boots', 2)
def g():
    T = [(.03, .0350, .098, -.010), (.07, .0375, .098, -.010), (.10, .0390, .098, -.0085), (.14, .0425, .0980, -.0085), (.19, .0490, .0970, -.0095), (.26, .0545, .0950, -.006)]; H, out, va = rampf(.0080, .0320), tip('point'), vamp('point'); raw = boot(T, BARE(lambda q, b: smin(va(q, b) - .0012, b - .0095, .01))); a = lambda p: np.arctan2(mir(p)[:, 0] - .096, p[:, 2] + .007); top = lambda p: p[:, 1] - .216 - .022 * np.abs(np.sin(a(p))) ** 1.5
    f = lambda p: smax(smax(raw(p), BARE(lambda q, b: H(q) - .004 - q[:, 1])(p), .003), top(p), .003); ed = onleg(raw, .0010, .0030, lambda p: np.abs(top(p) + .0040) - .0044); K = dict(mode=shaftw, half=True, zone=1, floor=.65); ps = []
    def line(xy, w=.0019):       # stitching on the front, the outside and the inside of the shaft
        for t0 in (0, np.pi / 2 + .1, -np.pi / 2 - .1): q = np.array([V(.096 + .08 * np.sin(t0 + x / .050), y, -.007 + .08 * np.cos(t0 + x / .050)) for x, y in xy]); ps.append(ribbon(gaussian_filter1d(settle(raw, q, .0008), .5, axis=0, mode='nearest'), w, .0016, 4, up=lambda p: grad(raw, p), **K))
    for sg in (1, -1): line([(sg * x, y) for x, y in ((0, .120), (.012, .138), (.007, .154), (.017, .172), (.010, .188), (.004, .204))]); 
    line([(-.016, .140), (-.008, .122), (0, .104), (.008, .122), (.016, .140)]); tc = [ribbon(settle(BARE(lambda q, b: va(q, b) - .0012), real(q_), .0008), .0018, .0015, 4, up=lambda p: V(0, 1., .3), **dict(K, mode='foot')) for q_ in ([(-.030, .03, .088), (-.016, .05, .092), (0, .05, .074), (.016, .05, .092), (.030, .03, .088)], [(-.020, .03, .110), (-.010, .04, .106), (0, .04, .092), (.010, .04, .106), (.020, .03, .110)])]
    tb = [ribbon([V(.096 + sg * .0555, .205, -.006), V(.096 + sg * .0590, .232, -.006), V(.096 + sg * .0560, .249, -.006), V(.096 + sg * .0510, .232, -.006)], .0100, .0026, 5, half=True, mode='shin', up=lambda p, sg=sg: V(sg, 0, 0), zone=1) for sg in (1, -1)]
    return [part(f, BLO, BHI, .0048, 1200, mode=shaftw, **dict(L_, gloss=.3)), part(ed, V(.03, .19, -.08), V(.17, .25, .07), .0034, 320, zone=1, mode=shaftw), heelsole(H, out, .0036, DARK), heel(H, 'block', DARK)] + ps + tc + tb, ALL(lambda p: smax(raw(p), top(p), .003), lifted(H, out))
@garment('lug-chelsea', 2)
def g():
    S, back = last(1.17); lf = V(0, .007, 0); up = lambda q: smax(smax(smin(smin(foot(q - lf), smax(foot(q), q[:, 1] - .05, .01), .01), cap(q, V(0, .06, -.014), V(0, .20, -.008), .0400, .0410), .03), .028 - q[:, 1], .004), q[:, 1] - .146 - .10 * (q[:, 2] + .01) ** 2, .005); el = lambda q: smax(np.abs(up(q) - .0008) - .0030, np.maximum(np.maximum(np.abs(q[:, 2] + .008) - .0125 - .09 * (q[:, 1] - .10), .080 - q[:, 1]), .012 - np.abs(q[:, 0])), .002); so, sf = lugsole(S, .036, .004, DARK, .006); w = lambda q: smax(np.abs(up(q) - .0010) - .0032, np.abs(q[:, 1] - .046 - .010 * ss(.02, -.03, q[:, 2])) - .0030, .002)
    tb = [ribbon(back(np.array([V(0, .132, z0 - .0005), V(0, .160, z0 - .003), V(0, .161, z0 + .004), V(0, .134, z0 + z1)])), .0090, .0026, 5, half=True, mode=bootw, up=lambda p: V(1., 0, 0), zone=1) for z0, z1 in ((-.0525, .007),)]
    return [part(S(up), SLO3, V(.22, .20, .20), .0048, 1000, mode=bootw, **L_), part(S(el), SLO3, V(.22, .20, .20), .0036, 360, mode=bootw, zone=1, pat=P['rib']), part(S(w), SLO3, V(.22, .20, .20), .0036, 340, tint=.85, **FT, **L_), so] + tb, ALL(S(up), sf)
@garment('biker-boots', 2)
def g():
    T = [(.03, .0400, .098, -.010), (.08, .0430, .098, -.010), (.12, .0445, .098, -.009), (.17, .0490, .097, -.0095), (.25, .0530, .0955, -.007)]; S, back = last(1.14); ft = S(lambda q: smax(smin(foot(q), smax(outline(q, -.001), q[:, 1] - .044, .022), .02), .022 - q[:, 1], .004)); raw0 = boot(T, ft, .025); raw = lambda p: raw0(p) + folds(p, V(.098, .115, 0), V(0, 1, .25), .0022, 100, .035); top = lambda p: p[:, 1] - .220 - .05 * p[:, 2]; f = lambda p: smax(raw(p), top(p), .005); out = lambda q, g=0: outline(q, .0025 + g)
    st = onleg(raw, .0022, .0036, lambda p: np.minimum(np.abs(p[:, 1] - .194 - .05 * p[:, 2]) - .0080, np.maximum(np.abs(p[:, 1] - .110 + .22 * (p[:, 2] - .02)) - .0080, toFoot(mir(p))[:, 2] - .060))); dn = onleg(raw, .0020, .0036, lambda p: (lambda q: np.maximum(np.maximum(np.abs(q[:, 0]) - .0085, .000 - q[:, 2]), np.maximum(.030 - q[:, 1], q[:, 1] - .096)))(toFoot(mir(p)))); HI = V(.215, .26, .21); ps = []
    c = settle(raw, np.array([[.17, .1110, .008]]), .008)[0]; t = np.linspace(0, 2 * np.pi, 13)[:-1]; n = unit(grad(raw, c[None])[0]); e = unit(np.cross(n, V(0, 1., 0))); k = np.cross(e, n); ps.append(ribbon(c + (e * np.cos(t)[:, None] + k * np.sin(t)[:, None]) * .0135, .0026, .0026, 5, closed=True, half=True, zone=SILVER, gloss=.9, mode=bootw, up=lambda p: n)); c2 = settle(raw, np.array([[.17, .1935, .004]]), .0070)[0]; n2 = unit(grad(raw, c2[None])[0]); e2 = unit(np.cross(n2, V(0, 1., 0))); k2 = np.cross(e2, n2); sq = lambda x: np.sign(x) * np.abs(x) ** .5; ps.append(ribbon(c2 + (e2 * sq(np.cos(t))[:, None] + k2 * sq(np.sin(t))[:, None]) * .0110, .0024, .0024, 5, closed=True, half=True, zone=SILVER, gloss=.9, mode='shin', up=lambda p: n2))
    ps += [bead(settle(raw, np.array([[.098 + .07 * np.sin(a), .1935 + .05 * (-.009 + .07 * np.cos(a)), -.009 + .07 * np.cos(a)]]), .0062)[0], .0034, 0, half=True, zone=SILVER, mode='shin') for a in (-.9, -.45, 0, .45, .9)]
    return [part(f, BLO, HI, .0050, 1150, mode=shaftw, **L_), part(st, BLO, HI, .0036, 620, mode=shaftw, zone=1, **L_), part(dn, BLO, HI, .0036, 220, mode='foot', zone=1, **L_), outsole(lambda q: out(q), [(0, .004), (.003, .0005), (.012, .001), (.014, .003), (.016, .0002), (.026, 0), (.029, .005)], back, DARK, .010)] + ps, ALL(f, S(lambda q: smax(out(q), q[:, 1] - .028, .004)))
@garment('laceup-heel-boots', 2)
def g():
    T = [(.03, .0345, .098, -.010), (.07, .0350, .098, -.0095), (.10, .0335, .098, -.0085), (.14, .0370, .0975, -.009), (.19, .0445, .096, -.0105), (.26, .0480, .0945, -.006)]; H, out = rampf(.0080, .0400), tip('round'); va = lambda q, b: smin(b - .0082, ell(q, V(0, .021, .092), V(.0375, .029, .062)), .015); raw = boot(T, BARE(va)); top = lambda p: p[:, 1] - .212 - .10 * np.abs(p[:, 2] + .008); f = lambda p: smax(smax(raw(p), BARE(lambda q, b: H(q) - .004 - q[:, 1])(p), .003), top(p), .004); ed = onleg(raw, .0012, .0032, lambda p: np.abs(top(p) + .0040) - .0046)
    ls = []; W_ = .0125; Y = [(.072, .066), (.080, .052), (.092, .036), (.106, .028), (.122, .025), (.138, .025), (.154, .026), (.170, .028), (.186, .030)]; at = lambda x, y, z: settle(raw, real([(x, y, z)]), .0024)[0]; pr = [(at(-W_, y, z), at(W_, y, z)) for y, z in Y]
    for (a0, a1), (b0, b1) in zip(pr[:-1], pr[1:]):
        for a, b in ((a0, b1), (a1, b0)): m = settle(raw, ((a + b) / 2)[None], .0040)[0]; ls.append(ribbon([a, m, b], .0021, .0019, 4, half=True, mode=shaftw, zone=1, up=lambda p: V(0, .3, 1.)))
    ls += [bead(c, .0030, 0, half=True, mode=shaftw, zone=GOLD) for q in pr for c in q]; m = (pr[-1][0] + pr[-1][1]) / 2; ls.append(bow(m + V(0, .004, .008), .0230, tuple(FM @ V(0, .1, 1)), faces=200, half=True, zone=1, mode='shin')); wl = BARE(lambda q, b: smax(np.abs(va(q, b) - .0006) - .0024, np.abs(q[:, 2] - .080 + .5 * np.abs(q[:, 0])) - .0022 + 0 * q[:, 1], .0015))
    return [part(f, BLO, BHI, .0048, 1150, mode=shaftw, **L_), part(ed, V(.03, .18, -.08), V(.17, .25, .07), .0034, 260, tint=.9, mode=shaftw, **L_), part(lambda p: smax(wl(p), .014 - p[:, 1], .002), SLO3, SHI3, .0034, 180, tint=.88, **FT, **L_), heelsole(H, out, .0036, DARK), heel(H, 'spool', DARK)] + ls, ALL(lambda p: smax(raw(p), top(p), .004), lifted(H, out))
@garment('over-knee-boots', 2)
def g():
    T = [(.03, .0350, .098, -.010), (.07, .0355, .098, -.010), (.10, .0335, .098, -.0085), (.14, .0365, .0975, -.009), (.19, .0440, .096, -.0105), (.235, .0455, .0942, -.0080), (.270, .0440, .0920, .0010), (.300, .0460, .0900, .0050), (.335, .0520, .0880, .0040), (.38, .0590, .0850, .0020)]; H, out, va = rampf(.0085, .0340), tip('round'), vamp('round'); raw0 = boot(T, BARE(lambda q, b: va(q, b) - .0010)); raw = lambda p: raw0(p) + folds(p, V(.098, .110, 0), V(0, 1, .25), .0020, 105, .035) + folds(p, V(.092, .265, -.01), V(0, 1, .1), .0022, 95, .035); top = lambda p: p[:, 1] - .338 - .16 * (p[:, 2] - .01)
    f = lambda p: smax(smax(raw(p), BARE(lambda q, b: H(q) - .004 - q[:, 1])(p), .003), top(p), .004); ed = onleg(raw, .0012, .0032, lambda p: np.abs(top(p) + .0050) - .0056); HI = V(.215, .40, .21); z = settle(raw, np.array([[.093, y, -.09] for y in np.linspace(.300, .325, 4)]), .003); s0 = settle(raw, np.array([[.088, .330, -.09]]), .004)[0]
    ti = [ribbon([s0, s0 + V(sg * .006, -.022, -.005), s0 + V(sg * .009, -.052, -.002)], .0030, .0026, 5, half=True, mode='thigh', tint=.88) for sg in (1, -1)]
    return [part(f, BLO, HI, .0052, 1450, mode=legw, gloss=.10), part(ed, V(.02, .30, -.09), V(.17, .38, .09), .0036, 280, tint=.93, mode=legw, gloss=.10), heelsole(H, out, .0036, DARK), heel(H, 'block', 0, gloss=.12)] + ti, ALL(lambda p: smax(raw(p), top(p), .004), lifted(H, out))
@garment('rain-boots', 2)
def g():
    T = [(.03, .0420, .098, -.008), (.08, .0450, .098, -.009), (.12, .0465, .098, -.0085), (.17, .0510, .097, -.0090), (.25, .0550, .0955, -.007)]; S, back = last(1.15); ft = S(lambda q: smax(foot(q) - .001, .016 - q[:, 1], .004)); raw = boot(T, ft, .030); top = lambda p: p[:, 1] - .222; f = lambda p: smax(raw(p), top(p), .004); HI = V(.215, .26, .21); fx = S(lambda q: smax(np.abs(smax(foot(q) - .001, .010 - q[:, 1], .004) - .0010) - .0034, q[:, 1] - .030 - .034 * ss(-.030, -.050, q[:, 2]), .003))
    lp = [ribbon(settle(raw, np.array([V(.096 + .08 * np.sin(a), .192 - .010 * np.cos(a - 1.57), -.008 + .08 * np.cos(a)) for a in np.linspace(.6, 2.55, 9)]), .0016), .0056, .0022, 5, half=True, mode='shin', zone=1, gloss=.4, up=lambda p: grad(raw, p))]; c = settle(raw, np.array([[.17, .183, -.004]]), .0050)[0]; t = np.linspace(0, 2 * np.pi, 9)[:-1]; sq = lambda x: np.sign(x) * np.abs(x) ** .5; lp.append(ribbon(np.stack([np.full(8, c[0]), c[1] + .0085 * sq(np.sin(t)), c[2] + .0085 * sq(np.cos(t))], 1), .0022, .0022, 5, closed=True, half=True, zone=SILVER, gloss=.8, mode='shin', up=lambda p: V(1., 0, 0)))
    return [part(f, BLO, HI, .0050, 1050, mode=shaftw, gloss=.65), hemmed(lambda p: raw(p) - .0016, .213, .096, .0095, zone=1, gloss=.4, mode='shin', tint=1.), part(fx, SLO3, SHI3, .0040, 420, zone=1, gloss=.4, **FT), outsole(lambda p: outline(p, .0035), [(0, .004), (.003, .0005), (.010, .001), (.0115, .003), (.013, .0002), (.021, 0), (.024, .005)], back, 1, .004)] + lp, ALL(f, S(lambda q: smax(outline(q, .003), q[:, 1] - .024, .004)))
@garment('hiking-boots', 2)
def g():
    S, back = last(1.15); lf = V(0, .008, 0); up = lambda q: smax(smax(smin(smin(foot(q - lf), smax(foot(q), q[:, 1] - .05, .01), .01), cap(q, V(0, .06, -.014), V(0, .20, -.008), .0405, .0420), .03), .024 - q[:, 1], .004), q[:, 1] - .150 - .10 * q[:, 2], .005); on = lambda reg, o=.0012, h=.0030: (lambda q: smax(np.abs(up(q) - o) - h, reg(q), .002)); pad = on(lambda q: np.abs(q[:, 1] - .143 - .10 * q[:, 2]) - .0105, .0024, .0060); toe = on(lambda q: np.maximum(.086 - q[:, 2] - .30 * np.maximum(0, np.abs(q[:, 0]) - .015), q[:, 1] - .070)); hl = on(lambda q: np.maximum(q[:, 2] + .032 - .2 * (q[:, 1] - .05), q[:, 1] - .092)); ti = on(lambda q: np.maximum(np.abs(q[:, 1] - .038) - .0085, 0 * q[:, 0] - 1)); so, sf = lugsole(S, .032, .004, DARK, .005, .0045, 230)
    Y = [(.074, .062), (.086, .046), (.098, .034), (.113, .0285), (.128, .0290), (.143, .0300)]; e = lambda q: up(q) - .0034; at = lambda x, y, z: settle(e, np.array([[x, y, z]]), .0016)[0]; pr = [(at(-.0165, y, z), at(.0165, y, z)) for y, z in Y]; ls = []
    for (a0, a1), (b0, b1) in zip(pr[:-1], pr[1:]):
        for a, b in ((a0, b1), (a1, b0)): m = settle(e, ((a + b) / 2)[None], .0046)[0]; ls.append(ribbon(back(np.array([a, m, b])), .0030, .0027, 5, half=True, mode=bootw, zone=2, up=lambda p: V(0, .4, 1.)))
    ls += [bead(back(c), .0040, 0, half=True, mode=bootw, zone=GOLD) for q in pr for c in q]; ton = on(lambda q: np.maximum(np.maximum(np.abs(q[:, 0]) - .0150, .050 - q[:, 1]), np.maximum(-.0 - q[:, 2], q[:, 2] - .070)), .0004, .0028); HI = V(.22, .20, .20)
    for sg in (-1, 1): u = np.linspace(0, 2 * np.pi, 9); k = (pr[-1][0] + pr[-1][1]) / 2 + V(0, .002, .006); ls.append(ribbon(back(np.stack([k[0] + sg * (.014 - .014 * np.cos(u)), k[1] - .004 + .0085 * np.sin(u) - .006 * (1 - np.cos(u)), k[2] + .003 * np.sin(u)], 1)), .0027, .0026, 4, half=True, mode=bootw, zone=2))
    return [part(S(up), SLO3, HI, .0048, 830, mode=bootw, gloss=.12), part(S(pad), SLO3, HI, .0042, 340, mode=bootw, zone=1), part(S(ton), SLO3, HI, .0038, 260, mode=bootw, zone=1), part(S(toe), SLO3, HI, .0036, 240, tint=.80, **FT, **dict(L_, gloss=.2)), part(S(hl), SLO3, HI, .0036, 260, tint=.80, **FT, **dict(L_, gloss=.2)), so] + ls, ALL(S(up), sf, S(lambda q: smax(up(q) - .004, .12 - q[:, 1], .004)))
@garment('shearling-boots', 2)
def g():
    S, back = last(1.15); up = lambda q: smax(smax(smin(foot(q) - .002, cap(q, V(0, .05, -.014), V(0, .20, -.008), .0440, .0455), .03), .014 - q[:, 1], .004), q[:, 1] - .122, .006); fur = lambda q: .0026 * np.sin(q[:, 0] * 330 + 2 * np.sin(q[:, 2] * 150)) * np.sin(q[:, 2] * 310 + 2 * np.sin(q[:, 1] * 170)); cu = lambda q: smax(np.abs(np.hypot(q[:, 0], q[:, 2] + .012) - .0485) - .0085 - fur(q), np.abs(q[:, 1] - .121) - .0125 - fur(q), .008); on = lambda reg: (lambda q: smax(np.abs(up(q) - .0008) - .0022, reg(q), .0015)); sm = on(lambda q: np.abs(np.abs(q[:, 0]) - .0200 - .10 * np.clip(.09 - q[:, 1], 0, 1)) - .0026 + 9 * (q[:, 2] < -.0) * 1. + 0 * q[:, 0])
    se = S(lambda q: smax(sm(q), np.maximum(.030 - q[:, 1], np.maximum(q[:, 1] - .112, -q[:, 2])), .002)); HI = V(.22, .20, .20)
    return [part(S(up), SLO3, HI, .0048, 850, mode=bootw, gloss=.04), part(S(cu), SLO3, HI, .0040, 900, mode=bootw, zone=1, pat=P['wool'], gloss=0., floor=.4), part(se, SLO3, HI, .0032, 260, tint=.80, mode=bootw), outsole(lambda p: outline(p, .003), plain(.0210), back, 1)], ALL(S(up), S(lambda q: smax(outline(q, .003), q[:, 1] - .021, .004)), S(lambda q: smax(np.hypot(q[:, 0], q[:, 2] + .012) - .055, np.abs(q[:, 1] - .121) - .012, .004)))

# ---------- sneakers and skates ----------
def trainer(sc, low=.012, lift=0., lip=.070, e=0.):
    """The upper of a sneaker, with its padded opening, and a way to lay pieces on it."""
    S, back = last(sc); lf = V(0, lift, 0); ft = (lambda q: smin(foot(q - lf), smax(foot(q), q[:, 1] - .05, .01), .01)) if lift else foot; up = lambda q, x=0.: smax(smax(ft(q) - e - x, low - q[:, 1], .004), q[:, 1] - lip - lift - .010 * ss(-.03, -.062, q[:, 2]) - .16 * np.clip(q[:, 2] + .01, 0, .08), .006); on = lambda reg, o=.0040, h=.0: (lambda q: smax(smax(up(q, o), reg(q), .003), low - .002 - q[:, 1], .003)); return S, back, up, on
@garment('skate-shoes', 2)
def g():
    S, back, up, on = trainer(1.17, .016, .004, .068, .001); toe = on(lambda q: np.maximum(.070 - q[:, 2] - .55 * np.maximum(0, np.abs(q[:, 0]) - .010), q[:, 1] - .080)); sd = on(lambda q: np.maximum(np.maximum(q[:, 2] - .034 - .9 * (q[:, 1] - .05), q[:, 1] - .070), .018 - np.abs(q[:, 0]))); cl = on(lambda q: np.maximum(np.abs(q[:, 1] - .074 - .010 * ss(-.03, -.062, q[:, 2])) - .0095, q[:, 2] - .012), .0062); to = lambda q: smax(smax(np.abs(q[:, 0]) - .0235, np.abs(up(q, .0058) + .004 - 0) - .0068, .004), np.maximum(.004 - q[:, 2], np.maximum(q[:, 2] - .050, .050 - q[:, 1])), .005)
    tg = lambda q: smax(cap(q, V(-.011, .094, .0150), V(.011, .094, .0150), .0115) * 1., np.abs(q[:, 0]) - .0225, .006); st = lambda p: outline(p, .0035); so = outsole(st, plain(.026, .0006), back, WHITE); fx = S(lambda q: smax(np.abs(outline(q, .0035)) - .0016, np.abs(q[:, 1] - .0180) - .0021, .0012))
    return [part(S(up), BL, BH, .0044, 760, gloss=.05, **FT), part(S(toe), BL, BH, .0036, 320, gloss=.05, tint=.93, **FT), part(S(sd), BL, BH, .0036, 420, zone=1, gloss=.05, **FT), part(S(cl), BL, BH, .0038, 300, zone=0, tint=1.04, **FT), part(S(lambda q: smin(to(q), tg(q), .008)), BL, BH, .0040, 300, zone=1, **FT), part(fx, SLO3, SHI3, .0032, 420, zone=1, **FT), so] + lacing(lambda q: np.minimum(up(q, .0040), to(q)), back, [.022, .035, .048], .0215, .0005, 2, r=.0050), lambda p: np.minimum(S(up)(p), S(lambda q: smax(outline(q, .0035), q[:, 1] - .026, .004))(p))
@garment('running-shoes', 2)
def g():
    S, back, up, on = trainer(1.13, .024, .010, .066); wave = lambda q: .034 + .010 * np.sin((q[:, 2] - .010) * 40) + .014 * ss(-.02, -.06, q[:, 2]); bot = lambda q: .020 * ss(.075, .135, q[:, 2]) ** 1.5 + .010 * ss(-.035, -.075, q[:, 2]); out = lambda q: outline(q, .004) - .10 * np.clip(.022 - q[:, 1], 0, .02) - .003 * ss(-.03, -.07, q[:, 2]); mid = lambda q: smax(smax(out(q), q[:, 1] - wave(q), .005), bot(q) + .006 - q[:, 1], .003); base = lambda q: smax(smax(out(q) + .002, np.abs(q[:, 1] - bot(q) - .0042) - .0042, .003), np.abs(q[:, 2] - .035) - .11, .003); stripe = lambda q: smax(np.abs(mid(q)) - .0016, np.abs(q[:, 1] - wave(q) + .0090) - .0030, .0012)
    ov = on(lambda q: np.maximum(np.abs(np.abs(q[:, 2] - .012 - .55 * (q[:, 1] - .05)) - .0120) - .0044, .016 - np.abs(q[:, 0])), .0026); hl = on(lambda q: np.maximum(q[:, 2] + .038 - .25 * (q[:, 1] - .05), 0 * q[:, 0] - 1), .0030); toe = on(lambda q: np.maximum(.094 - q[:, 2] - .4 * np.maximum(0, np.abs(q[:, 0]) - .012), q[:, 1] - .058), .0026); tb = [ribbon(back(np.array([V(0, .076, -.0595), V(0, .100, -.066), V(0, .100, -.057), V(0, .082, -.052)])), .0075, .0024, 5, half=True, mode='foot', zone=1, up=lambda p: V(1., 0, 0))]
    return [part(S(up), BL, BH, .0044, 720, pat=P['knit'], gloss=.03, **FT), part(S(ov), BL, BH, .0034, 380, zone=1, gloss=.2, **FT), part(S(hl), BL, BH, .0036, 220, zone=1, gloss=.2, **FT), part(S(toe), BL, BH, .0034, 200, zone=1, gloss=.2, **FT), part(S(mid), SLO3, SHI3, .0040, 640, zone=WHITE, floor=.5, **FT), part(S(stripe), SLO3, SHI3, .0032, 380, zone=2, **FT), part(S(base), SLO3, SHI3, .0038, 300, zone=2, floor=.5, **FT)] + lacing(up, back, [.024, .037, .050], .0185, .0040, 2) + tb, lambda p: np.minimum(S(up)(p), S(lambda q: smax(outline(q, .003), q[:, 1] - .034, .004))(p))
@garment('platform-sneakers', 2)
def g():
    S, back, up, on = trainer(1.13, .040, .015, .068); toe = lambda q: smax(smax(up(q, .0030), .088 - q[:, 2], .002), .044 - q[:, 1], .002); eye = on(lambda q: np.maximum(np.maximum(np.abs(np.abs(q[:, 0]) - .0190) - .0065, .004 - q[:, 2]), np.maximum(q[:, 2] - .072, .060 - q[:, 1])), .0024); hl = on(lambda q: np.maximum(np.abs(q[:, 0]) - .0085, q[:, 2] + .03), .0030); out = lambda q: outline(q, .0025); T_ = .045; so = outsole(out, [(0, .005), (.0035, .0010), (.012, .0010), (.0135, .0002), (.0430, .0), (T_, .0045)], back, WHITE); ln = lambda y, h: S(lambda q: smax(np.abs(outline(q, .0025)) - .0017, np.abs(q[:, 1] - y) - h, .0010)); gum = S(lambda q: smax(np.abs(outline(q, .0025)) - .0014, q[:, 1] - .0095, .001))
    return [part(S(up), SLO3, SHI3, .0044, 720, gloss=.04, **FT), part(S(eye), SLO3, SHI3, .0036, 280, tint=.94, **FT), part(S(toe), SLO3, SHI3, .0038, 220, zone=WHITE, **FT), part(S(hl), SLO3, SHI3, .0036, 100, zone=1, **FT), so, part(ln(.0365, .0021), SLO3, SHI3, .0031, 440, zone=1, **FT), part(ln(.0280, .0021), SLO3, SHI3, .0031, 440, zone=1, **FT)] + lacing(up, back, [.020, .034, .048, .062], .0190, .0044, WHITE), ALL(S(up), S(lambda q: smax(out(q), q[:, 1] - T_, .004)), S(lambda q: smax(foot(q) - .002, q[:, 1] - .06, .004)))
@garment('roller-skates', 2)
def g():
    S, back = last(1.10); lf = V(0, .035, 0); up = lambda q: smax(smax(smin(smin(foot(q - lf), smax(foot(q - lf * .5), q[:, 1] - .09, .01), .01), cap(q, V(0, .09, -.014), V(0, .24, -.008), .0395, .0415), .03), .051 - q[:, 1], .004), q[:, 1] - .172 - .16 * q[:, 2], .005); on = lambda reg, o=.0012, h=.0030: (lambda q: smax(np.abs(up(q) - o) - h, reg(q), .002)); toe = on(lambda q: np.maximum(.078 - q[:, 2] - .30 * np.maximum(0, np.abs(q[:, 0]) - .015), .0 * q[:, 0] - 1)); hl = on(lambda q: np.maximum(q[:, 2] + .034, q[:, 1] - .128)); cu = on(lambda q: np.abs(q[:, 1] - .168 - .16 * q[:, 2]) - .0095, .0018, .0046); HI = V(.22, .24, .20)
    pl = outsole(lambda q: outline(q, .0015), [(.044, .008), (.0465, .001), (.053, 0), (.056, .005)], back, DARK, 0.); tr = S(lambda q: np.minimum(smax(np.abs(q[:, 0]) - .0130, np.maximum(np.abs(q[:, 1] - .039) - .010, np.minimum(np.abs(q[:, 2] - .072) - .014, np.abs(q[:, 2] + .026) - .014)), .003), np.minimum(cap(q, V(-.034, .0205, .072), V(.034, .0205, .072), .0042), cap(q, V(-.034, .0205, -.026), V(.034, .0205, -.026), .0042)))); cyl = lambda q, z: smax(np.hypot(q[:, 1] - .0205, q[:, 2] - z) - .0205, np.abs(np.abs(q[:, 0]) - .0310) - .0105, .005)
    wh = S(lambda q: np.minimum(cyl(q, .072), cyl(q, -.026))); hb = [bead(back(np.array([sg * .0425, .0205, z])) , .0052, 0, half=True, mode='foot', zone=SILVER) for sg in (1, -1) for z in (.072, -.026)]; stp = S(lambda q: cap(q, V(0, .044, .108), V(0, .029, .121), .0105, .0125))
    Y = [(.112, .056), (.124, .040), (.138, .030), (.153, .028), (.168, .029)]; e = lambda q: up(q) - .0030; at = lambda x, y, z: settle(e, np.array([[x, y, z]]), .0016)[0]; pr = [(at(-.0160, y, z), at(.0160, y, z)) for y, z in Y]; ls = []
    for (a0, a1), (b0, b1) in zip(pr[:-1], pr[1:]):
        for a, b in ((a0, b1), (a1, b0)): m = settle(e, ((a + b) / 2)[None], .0044)[0]; ls.append(ribbon(back(np.array([a, m, b])), .0030, .0026, 5, half=True, mode=bootw, zone=2, up=lambda p: V(0, .4, 1.)))
    k = (pr[-1][0] + pr[-1][1]) / 2 + V(0, .002, .006)
    for sg in (-1, 1): u = np.linspace(0, 2 * np.pi, 9); ls.append(ribbon(back(np.stack([k[0] + sg * (.015 - .015 * np.cos(u)), k[1] - .004 + .009 * np.sin(u) - .007 * (1 - np.cos(u)), k[2] + .003 * np.sin(u)], 1)), .0028, .0026, 4, half=True, mode=bootw, zone=2))
    return [part(S(up), SLO3, HI, .0048, 820, mode=bootw, gloss=.35), part(S(toe), SLO3, HI, .0036, 260, zone=1, gloss=.4, **FT), part(S(hl), SLO3, HI, .0036, 260, zone=1, mode=bootw, gloss=.4), part(S(cu), SLO3, HI, .0038, 300, zone=1, mode=bootw), pl, part(tr, SLO3, SHI3, .0036, 320, zone=SILVER, gloss=.7, **FT), part(wh, SLO3, SHI3, .0036, 760, zone=2, gloss=.25, floor=.45, **FT), part(stp, SLO3, SHI3, .0040, 90, zone=2, **FT)] + hb + ls, ALL(S(up), S(lambda q: smax(outline(q, .012), q[:, 1] - .10, .004)))
@garment('legwarmer-sneakers', 2)
def g():
    ps, c = G['high-tops'][0](); w = slouch(.088, .262, .0100, 88, .0130, .017); b1 = onleg(lambda p: legf(p, .0130), .0030, .0050, lambda p: np.abs(p[:, 1] - .256) - .0120); return ps + [part(w, V(.0, .07, -.12), V(.21, .29, .12), .0044, 1360, mode=shaftw, zone=2, tint=ribs(14, .06), gloss=0.), part(b1, V(.02, .23, -.08), V(.17, .28, .08), .0040, 260, mode='shin', zone=2, tint=ribs(14, .10), gloss=0.)], ALL(c, w)
@garment('legwarmer-flats', 2)
def g():
    ps, c = G['ballet-flats'][0](); w = slouch(.074, .270, .0110, 92, .0120, .015); b1 = onleg(lambda p: legf(p, .0110), .0026, .0046, lambda p: np.abs(p[:, 1] - .264) - .0130); return ps + [part(w, V(.01, .05, -.10), V(.19, .29, .11), .0044, 1300, mode=shaftw, zone=2, tint=ribs(18, .06), gloss=0.), part(b1, V(.02, .24, -.08), V(.17, .29, .08), .0040, 260, mode='shin', zone=2, tint=ribs(18, .10), gloss=0.)], ALL(c, w)
