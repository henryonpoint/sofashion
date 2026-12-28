"""Riding clothes: smart ones for the show ring and western ones for the meadows. Same tools as clothes.py. Names, prices and colors: src/data/clothes-riding.json.
usage: python3 tools/clothes.py [id …], then the same with FINE=1."""
from clothes_new_tops import *
import doll
import clothes_new_legs as LG, clothes_new_extras as EX

LEA = dict(pat=P['leather'], gloss=.4)
# ---------- smart ----------
@garment('show-jacket', 7)
def g():      # short, one row of buttons, a velvet collar and two vents at the back for the saddle
    PP = fit(.022, (.44, .192, .160, 0), (.49, .181, .149, 0), (.54, .159, .127, 0), (.595, .1375, .1090, 0), (.635, .1300, .1035, .001), (.68, .1285, .1030, .002), (.74, .133, .108, .002), (.79, .1365, .1115, .001), (.86, .136, .106, 0)); t = topf(PP, [(-.03, .062), (.06, .060), (.20, .056), (.32, .052), (.355, .051)], .352, .470, None, .026); nk = (.062, 1.0, .004, .070, .060)
    vn = lambda p: smax(smax(np.abs(p[:, 0]) - .008 - .36 * np.clip(p[:, 1] - .800, 0, 1), .02 - p[:, 2], .004), .800 - p[:, 1], .004); op = lambda p: smax(np.abs(p[:, 0]) - .62 * np.clip(.590 - p[:, 1], 0, 1) ** 1.2, -p[:, 2], .006); vent = lambda p: smax(np.abs(np.abs(p[:, 0]) - .058) - .30 * np.clip(.570 - p[:, 1], 0, 1) ** 1.3, p[:, 2], .006)
    f = lambda p: smax(smax(smax(smax(t.raw(p) + arms(p, .8) + crumple(p) * .5 + folds(p, V(.225, .80, .03), V(.6, 1, 0), .0020, 75, .06), .462 - .018 * ss(.05, -.10, p[:, 2]) - p[:, 1], .007), -np.minimum(neck(p, *nk), vn(p)), .007), -smax(op(p), p[:, 1] - .590, .004), .008), -smax(vent(p), p[:, 1] - .570, .003), .005) + GROOVE(p) * .7 * (p[:, 1] < .80) * (p[:, 1] > .59)
    sh = collar(t.raw, [(.006, .797, .1), (.042, .838, .1), (.070, .872, .1), (.098, .912, .07), (.108, .944, .02), (.102, .954, -.030), (.072, .946, -.084), (0, .934, -.112)], ((.004, .800, .1), (.034, .880, .09), (.054, .950, .045), (.061, .972, -.010), (.043, .980, -.058), (0, .982, -.071)), .011, .008, n=22); vel = panel(lambda p: t.raw(p) - .0100, [(.060, .872), (.098, .914), (.108, .944), (.078, .950), (.056, .924)], .0050, .010, half=True, zone=1, pat=P['velvet'])
    da = [curve(t.raw, [(.064, .810), (.055, .70), (.053, .62), (.068, .53)], .0020, .0020, n=12, half=True, tint=.86, back=k) for k in (False, True)]; pk = [panel(t.raw, [(.074, .556), (.134, .546), (.134, .526), (.076, .536)], .0070, .011, tint=.95, **CO(.5, .42, .1))]
    return [part(f, [0, .43, -.22], [.49, 1.06, .22], .0050, 2300, **CO(.5, .42, .1)), sh, vel, *da, *pk, cuff(.345, .0540, .0120, pat=P['velvet'], puff=.003, zone=1)[0]] + studs(t.raw, [(0, y) for y in (.775, .725, .672, .618)], .0092, GOLD, n=11), peek(f, .530)
@garment('show-shirt', 5)
def g():      # a high soft collar and a folded tie with a pin
    P_ = fit(.010, (.54, .1330, .1050, 0), (.58, .1315, .1035, 0), (.62, .1265, .0990, .001), (.67, .1210, .0955, .001), (.72, .1215, .0985, .002), (.79, .1265, .1035, .001)); t = topf(P_, [(-.03, .054), (.10, .053), (.25, .049), (.345, .045)], .350, .54, (.052, 1.02, .0, .066, .056), .028); f = lambda p: smax(t(p) + folds(p, V(.225, .80, .03), V(.6, 1, 0), .0020, 75, .05) + crumple(p) * .6, .555 - p[:, 1], .005)
    b, _ = EX.wrap(.970, .0600, .0165, .0090, bump=.0016, pat=P['satin'], gloss=.18); tie = [panel(f, [(0, .950), (.030, .946), (.026, .900), (.034, .858), (0, .846)], .0100, .010, zone=1, pat=P['satin'], gloss=.18), panel(lambda p: f(p) - .0080, [(-.012, .948), (.022, .950), (.030, .880), (.004, .868), (-.018, .884)], .0060, .010, half=False, zone=1, pat=P['satin'], gloss=.18)]; cp, cf = cuffs(.356, .0445, .020)
    return [part(f, TOPLO, TOPHI, .0050, 1500), PLACKET(f, .562, .85), cp, b, *tie] + studs(f, [(0, y) for y in (.80, .74, .68, .625)], .0056, 1, gloss=.4) + studs(lambda p: f(p) - .0140, [(.006, .915)], .0085, GOLD, n=10, gloss=.9), ALL(f, cf)
@level('breeches', 1)
def g():      # snug, with a high waist and soft suede at the knees and the seat
    W = fit(.0085); f0 = lambda p: smax(smax(smin(smax(tube(p, W, 2.1), .455 - p[:, 1], .05), smin(legf(p, .0085), ell(p, V(0, .464, -.002), V(.047, .051, .075)), .015), .014), .098 - p[:, 1], .005), p[:, 1] - .600, .004); f = lambda p: f0(p) + folds(p, V(.07, .47, .06), V(.8, 1, 0), .0012, 85, .04) + folds(p, V(.088, .27, -.04), V(.1, 1, 0), .0012, 95, .03)
    inner = lambda p: mir(p)[:, 0] - (.088 - .012 * ss(.26, .40, p[:, 1])); knee = lambda p: smax(np.abs(f0(p) - .0006) - .0022, smax(inner(p) - .006 + .5 * np.maximum(0, p[:, 2] - .02), np.abs(p[:, 1] - .275) - .085, .010), .003); seat = lambda p: smax(np.abs(f0(p) - .0006) - .0022, smax(smax(p[:, 2] + .012, p[:, 1] - .535, .012), .43 - p[:, 1] - .10 * ss(.10, .0, mir(p)[:, 0]), .012), .003); w, wf = waist(.594, .0135, .0165)
    return [part(f, LEGLO, LEGHI, .0048, 1350, gloss=.05), part(knee, LEGLO, LEGHI, .0044, 420, zone=1, pat=P['wool']), part(seat, LEGLO, LEGHI, .0044, 420, zone=1, pat=P['wool']), w, *[curve(f0, [(.050, .572), (.092, .560), (.112, .535)], .0020, .0018, half=True, n=8, tint=.84)]] + buttons(wf, [.594], .0, .0080, GOLD), ALL(f, wf)
@garment('tall-boots', 2)
def g():      # smooth to the knee, higher outside, with a cuff of brown leather and a little spur strap
    T = [(.05, .0370, .098, -.010), (.10, .0350, .098, -.008), (.14, .0375, .0975, -.009), (.19, .0455, .096, -.0105), (.235, .0490, .0945, -.006), (.30, .0510, .092, 0)]
    def shaft(p): q = mir(p); r = prof(q[:, 1], T); return np.hypot(q[:, 0] - r[:, 1], q[:, 2] - r[:, 2]) - r[:, 0]
    ft = BARE(lambda q, b: smin(smin(b - .0085, ell(q, V(0, .024, .080), V(.041, .031, .064)), .02), smax(BO(q, .002), q[:, 1] - .020, .006), .01)); raw = lambda p: smin(ft(p), smax(shaft(p), .05 - p[:, 1], .01), .022) + folds(p, V(.098, .115, 0), V(0, 1, .25), .0026, 95, .032); top = lambda p: p[:, 1] - .268 - .16 * p[:, 2] - .22 * np.clip(mir(p)[:, 0] - .095, 0, 1)
    f = lambda p: smax(smax(raw(p), .010 - p[:, 1], .003), top(p), .005); rm = lambda p: smax(np.abs(raw(p) - .0014) - .0036, np.abs(top(p) + .017) - .0170, .003); LO, HI = [.02, .0, -.12], [.20, .31, .19]; hl = BARE(lambda q, b: smax(smax(BO(q, .003), q[:, 2] + .012, .003), np.maximum(-q[:, 1], q[:, 1] - .018), .003)); st = lambda p: smax(np.abs(raw(p) - .0012) - .0032, np.abs(p[:, 1] - .070 - .30 * (p[:, 2] - .01)) - .0058, .003)
    return [part(f, LO, HI, .0050, 1300, mode=shaftw, **LEA), part(rm, LO, HI, .0042, 380, mode=shaftw, zone=1, **LEA), part(st, LO, [.20, .14, .19], .0040, 260, mode=shaftw, zone=1, **LEA), part(hl, FLO, FHI, .0040, 160, mode='foot', zone=DARK), flatsole(.013, DARK, .0045)], f
@garment('paddock-boots', 2)
def g():      # short lace-up boots for the stable
    up = tall(.112); so, s = sole(.018, .001, DARK, .012); tp = lambda p: smax(np.abs(shoe(up)(p) - .0010) - .0032, np.abs(p[:, 1] - .106) - .0070, .003)
    return [part(shoe(up), SLO, SHI, .0048, 900, mode=bootw, **LEA), part(tp, SLO, SHI, .0042, 260, mode=bootw, zone=1, **LEA), so] + laces(5, .018, .016, True, 1), lambda p: np.minimum(shoe(up)(p), s(p))
@garment('quilted-vest', 7)
def g():      # a slim quilted vest with a cord collar
    lim = lambda p: .130 + .014 * ss(.92, .80, p[:, 1]); gap, hole = opened(.004, .018, (.066, 1.02, .0, .062, .064), .72, .95); PP = fit(.026, (.42, .170, .139, 0), (.50, .163, .132, 0), (.58, .154, .123, 0), (.65, .1445, .1145, 0), (.72, .1415, .1115, 0), (.79, .1430, .1140, 0), (.86, .142, .110, 0)); raw = hug(topf(PP, None, 0, .3, None).raw, .024, .152)
    def quilt(p): u = ang(p) * 13 / 2 / np.pi; v = p[:, 1] / .078; g_ = np.minimum(np.abs(((u + v / 2 + .5) % 1) - .5), np.abs(((u - v / 2 + .5) % 1) - .5)); return .0078 * np.exp(-g_ / .08) - .0022
    f = lambda p: smax(smax(smax(smax(raw(p) + quilt(p), p[:, 1] - .962, .006), .450 - p[:, 1], .008), -hole(p), .007), np.abs(p[:, 0]) - lim(p), .009); bi = dict(zone=1, pat=P['corduroy'])
    col = part(lambda p: smax(torus(p, V(0, .974, -.012), (0, 1, .14), .082, .0130, 2.2), -smax(np.abs(p[:, 0]) - .008, -p[:, 2], .004), .006), [0, .92, -.14], [.13, 1.03, .12], .0048, 460, **bi); ah = armholes(raw, lim, c=(.130, .880, 0), ry=.080, rz=.075, w=.0062, th=.0050, **bi); he = hemband(raw, gap, .456, .009, .003, .0062, **bi); pk = [panel(raw, [(.058, .600), (.116, .600), (.116, .522), (.058, .522)], .0075, .012), curve(raw, [(.056, .600), (.118, .600)], .0058, .0040, half=True, n=6, lift=.0070, **bi)]
    return [part(f, [0, .42, -.22], [.20, 1.02, .22], .0050, 1900), col, ah, he, *pk] + studs(raw, [(.010, y) for y in (.84, .76, .68, .60, .52)], .0085, GOLD, n=10), peek(f, .455)
@garment('riding-helmet', 9, hat(1.05, *tiltn(12, .044)))
def g():      # velvet, with a little peak, a stripe and a soft harness
    L, up = tilted(12); C_ = V(0, .044, -.014); dome = lambda q: ell(q, C_, V(.232, .226, .240)); c = lambda q: smax(dome(q), .034 - q[:, 1] - .10 * np.maximum(0, -q[:, 2] - .08), .008); rm = lambda q: smax(np.abs(dome(q) - .0020) - .0062, np.abs(q[:, 1] - .043 + .10 * np.maximum(0, -q[:, 2] - .08)) - .0100, .004); stp = lambda q: smax(np.abs(dome(q) - .0010) - .0040, smax(np.abs(q[:, 0]) - .0165, .055 - q[:, 1], .003), .003)
    def peak(q): z = q[:, 2] - .175; y = .050 - .22 * z - 1.6 * q[:, 0] ** 2; return smax(smax(np.abs(q[:, 1] - y) - .0062, (np.hypot(q[:, 0] / .165, z / .105) - 1) * .105, .006), -(np.hypot(q[:, 0], q[:, 2] + .014) - .215), .004)
    vel = dict(pat=P['velvet'], gloss=.05, mode='head'); return [doll.part(L(c), HLO(-.04), HHI(.32), .0070, 900, **vel), doll.part(L(rm), HLO(-.06), HHI(.16), .0060, 520, zone=1, gloss=.3, mode='head'), doll.part(L(stp), HLO(-.02), HHI(.34), .0060, 260, zone=1, gloss=.2, mode='head'), doll.part(L(peak), HLO(-.10, .05)[:2] + [.09 * HS], HHI(.14, .34), .0056, 420, **vel), bead(up(C_ + V(0, .229, 0)), .0120, 1, mode='head', zone=1)], None
# ---------- western ----------
def yoke(p, low, dip): return low - dip * np.maximum(0, 1 - np.abs(np.abs(p[:, 0]) - .062) / .062) ** .9      # two points on her chest, two on her back
@garment('western-shirt', 5)
def g():
    P_ = fit(.011, (.54, .1330, .1050, 0), (.58, .1315, .1035, 0), (.62, .1270, .0995, .001), (.67, .1230, .0970, .001), (.72, .1240, .1000, .002), (.79, .129, .1045, .001)); t = topf(P_, [(-.03, .056), (.10, .055), (.25, .051), (.345, .047)], .350, .54, SHIRTNK, .030); f = lambda p: smax(t(p) + folds(p, V(.225, .80, .03), V(.6, 1, 0), .0020, 75, .05) + crumple(p) * .8, .555 - p[:, 1], .005)
    yk = lambda p: smax(smax(np.abs(t.raw(p) - .0022) - .0026, yoke(p, .866, .046) - p[:, 1], .003), smax(-neck(p, *SHIRTNK), np.abs(p[:, 0]) - .148, .004), .004); cp, cf = cuffs(.356, .0445, .024, zone=1); a = np.linspace(.004, .124, 13); pipe = [curve(lambda p: t.raw(p) - .0030, np.c_[a, yoke(np.c_[a, a * 0, a * 0], .866, .046)], .0024, .0022, n=18, half=True, zone=WHITE, back=k) for k in (False, True)]
    pk = [panel(t.raw, [(.036, .806), (.062, .796), (.088, .806), (.086, .762), (.062, .750), (.038, .762)], .0060, .010, zone=1)]; pearl = dict(gloss=.9)
    return [part(f, TOPLO, TOPHI, .0050, 1500), part(yk, [0, .78, -.17], [.17, 1.0, .17], .0046, 700, zone=1), *pipe, PLACKET(f, .562, .945), collar(t.raw, LEAF), cp, *pk] + studs(f, [(0, y) for y in (.87, .80, .73, .67, .62)], .0068, WHITE, **pearl) + studs(lambda p: t.raw(p) - .0060, [(.062, .788)], .0066, WHITE, half=True, **pearl), ALL(f, cf)
@garment('fringe-jacket', 7)
def g():      # soft suede with strips along the yoke and the sleeves
    PP = fit(.028, (.44, .172, .142, 0), (.52, .165, .134, 0), (.59, .152, .121, 0), (.65, .147, .116, 0), (.72, .145, .113, 0), (.79, .144, .115, 0), (.86, .142, .110, 0)); nk = (.064, 1.0, .0, .070, .062); t = topf(PP, [(-.03, .066), (.12, .064), (.28, .060), (.355, .057)], .354, .470, None, .028); gap, hole = opened(.012, .040, nk, .60, .96); raw = lambda p: t.raw(p) + arms(p, .8); su = dict(pat=P['wool'], gloss=.02); f = lambda p: smax(smax(raw(p) + crumple(p), .470 - p[:, 1], .006), -hole(p), .007)
    co = collar(t.raw, [(.030, .930, .1), (.056, .880, .1), (.092, .902, .08), (.110, .940, .035), (.107, .956, -.015), (.072, .950, -.074), (0, .940, -.102)], ((.026, .940, .09), (.044, .958, .055), (.058, .973, -.006), (.042, .981, -.056), (0, .983, -.070)), .011, .008, tint=1.05, **su); rng = np.random.default_rng(7); S_ = []; ps = []
    def strip(root, d, l, n, w=.0056):      # one strip of suede; it moves with the place where it is sewn on
        u = np.linspace(0, 1, 4)[:, None]; q = root + d * u * l + n * (.0065 + .006 * np.sin(u * 2.4)); r = ribbon(q, [w, w, w * .95, w * .6], .0017, 4, half=True, up=lambda p: np.tile(n, (len(p), 1)), tint=rng.uniform(.70, .98), **su); r['w'] = np.repeat(weights(root[None], None), len(r['v']), 0); S_.append(r)
    for back in (1, -1):
        for x in np.linspace(.048 if back > 0 else .008, .128, 8 if back > 0 else 10):
            y = float(yoke(np.array([[x, 0, 0]]), .840, .030)[0]); o = onto(t.raw, np.array([[x, y, back * .02]]), 2, .3 * back, .004, -back)[0]; n = grad(t.raw, o[None])[0]; strip(o, unit(V(.02, -1, 0) - n * (V(.02, -1, 0) @ n)), rng.uniform(.105, .125), n)
        a = np.linspace(.048 if back > 0 else .002, .132, 12); ps.append(curve(t.raw, np.c_[a, yoke(np.c_[a, a * 0, a * 0], .846, .030)], .0060, .0034, n=16, half=True, back=back < 0, lift=.005, tint=.80, **su))
    for s in np.linspace(.03, .325, 15):      # along the back of her sleeves
        o = onto(t.raw, (SH + ARM * s - ARMIN * .012)[None], 2, -.16, .002, 1)[0]; n = grad(t.raw, o[None])[0]; d = ARM * .80 - ARMIN * .25; strip(o, unit(d - n * (d @ n)), .066, unit(n), .0070)
    return [part(f, [0, .43, -.20], TOPHI, .0052, 1900, **su), co, *ps, EX.join(S_), cuff(.352, .0580, .0085, puff=.002, tint=.94, **su)[0]], peek(f, .480)
EXTRA.update({'show-jacket': dict(bulk=.022, sleeve=.342), 'fringe-jacket': dict(bulk=.024, sleeve=.346), 'western-shirt': dict(bulk=.010), 'show-shirt': dict(bulk=.008), 'quilted-vest': dict(bulk=.020)})
