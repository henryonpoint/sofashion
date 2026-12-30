"""Clothes from Lantern Bay: a hanbok from Korea, kimono and yukata from Japan, a qipao and a knot-button jacket from China, a chut thai from Thailand, with the shoes and hair pieces that belong to them, and what people wear in the streets there.
Kimono, yukata and hanbok close left over right: the edge one sees runs from her left shoulder (x > 0) down to her right. Same tools as clothes.py. Names, prices and colors: src/data/clothes-asia.json.
usage: python3 tools/clothes.py [id …], then the same with FINE=1."""
from clothes_new_tops import *
import clothes as CL, clothes_new_tops as NT, clothes_new_legs as LG, clothes_new_extras as EX, clothes_more as MO
def part(f, lo, hi, h, faces, **kw): return NT.part(f, lo, hi, h, faces * (.68 if CL.FINE else .70), **kw)       # long gowns have a lot of cloth: keep the files small

# ---------- helpers ----------
def line(f, q, w, th, lift=.004, n=26, smooth_=1.0, up=None, **kw):
    """A band of cloth along rough points in space, lying on f. The points may cross her middle."""
    n = n if CL.FINE else max(8, int(n * .7))
    q = np.asarray(q, float); u = np.r_[0, np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]; t = np.linspace(0, u[-1], n); q = np.stack([np.interp(t, u, q[:, i]) for i in range(3)], 1); w = np.interp(np.linspace(0, 1, n), np.linspace(0, 1, np.size(w)), np.atleast_1d(w))
    for _ in range(3): q = settle(f, gaussian_filter1d(q, smooth_, axis=0, mode='nearest'), lift, 40)
    return ribbon(q, w, th, 8 if CL.FINE else 6, up=up or (lambda p: grad(f, p)), **{'floor': .5, **kw})
def stepped(f, edge, h=.0045, soft=.0025):
    """The front of a wrapped garment: her left side lies on top. edge(p): where its edge is, more than zero on top."""
    return lambda p: f(p) - h * ss(-soft, soft, edge(p)) * ss(-.01, .03, p[:, 2])
def pouch(p, s0, s1, deep, th=.015, r=.022, lean=(.62, .30, .72)):
    """The long part of a kimono sleeve: a flat square bag of cloth that hangs from her arm, open towards her hand. lean: how far it hangs back, down and along her arm, so it falls to her hip when she stands."""
    q = mir(p) - SH; e = V(0, 0, -1.) * lean[0] + ARMIN * lean[1]; k = np.linalg.norm(e) / np.linalg.norm(lean); l = lean[2] / np.linalg.norm(lean); e = unit(e); n = unit(np.cross(ARM, e)); t = q @ e / k; s = q @ ARM - t * l; b = q @ n; m = (s0 + s1) / 2
    x = np.stack([np.abs(s - m) - (s1 - s0) / 2 + r, np.abs(t - deep / 2) - deep / 2 + r], 1); f = (np.linalg.norm(np.maximum(x, 0), axis=1) + np.minimum(x.max(1), 0) - r) * .85; return smax(f, np.abs(b) - th - .004 * np.cos(s * 40) * ss(0, deep, t), .010)
def onsleeve(v):
    """A whole kimono sleeve goes with her arm, also what hangs far below it."""
    s = np.clip((mir(v) - SH) @ ARM, .02, .352); w = weights(SH + s[:, None] * ARM, 'body'); I = BONES.index; w[:, I('fore')] += w[:, I('hand')]; w[:, I('hand')] = 0; o = mir(v) - SH; k = ss(.045, .150, o @ V(0, 0, -1.)) * .9; m = w[:, I('fore')] * k; w[:, I('fore')] -= m; w[:, I('upper')] += m; return w       # what hangs stays with her upper arm, so it falls when she lifts her hand
def wide(bag, rs, frm=.075, faces=1000, **kw):
    """Her sleeve and the bag that hangs from it. It starts under the cloth of her shoulder."""
    f = lambda p: smax(smax(smin(sleeve(p, rs, bag[1] + .004), pouch(p, *bag), .024), frm - along(p), .004), along(p) - bag[1] - .004 - 9 * (((mir(p) - SH) @ V(0, 0, -1.) * .62 + (mir(p) - SH) @ ARMIN * .30) > .055), .004); return part(f, [.10, .34, -.34], [.56, .95, .12], .0056, faces, mode=onsleeve, **kw)
ERI = [(0, .955, -.090), (.040, .962, -.076), (.066, .968, -.030), (.070, .955, .018), (.054, .925, .055), (.014, .868, .10)]       # the collar of a kimono: round the back of her neck, a little away from it, then down
def crossed(f, low, end, w, th, lift, inner=0., **kw):
    """A collar that crosses in front, her left over her right. low: how high the crossing is, end: where the upper one disappears."""
    a = [V(x - inner * (k > 1), y, z) for k, (x, y, z) in enumerate(ERI[:-1])]; m = V(-1, 1, 1); top = a + [V(.012 - inner, low + .010, .11), V(-.022, low - .042, .12), V(*end, .12)]; un = [q * m for q in a] + [V(-.012 + inner, low + .012, .11), V(.010, low - .012, .11)]; return [line(f, un, w, th, lift, 24, **kw), line(f, top, w, th, lift + .0035, 36, **kw)]

# ---------- Japan ----------
RS = [(-.03, .060), (.08, .064), (.20, .066), (.33, .064)]
def robe(S_, hem, low=.872, rs=RS):
    """The cloth of a kimono without its sleeves: straight from her shoulders to her ankles, wrapped to her right."""
    PP = fit(.020, *[a for a in S_ if a[0] < .88]); t = topf(PP, rs, .115, hem, None, .036); ed = lambda p: p[:, 0] + .052 + .045 * ss(.60, .02, p[:, 1])
    raw = stepped(lambda p: t.raw(p) + crumple(p) * .6, lambda p: np.where(p[:, 1] < .66, ed(p), -1.)); hole = lambda p: smin(neck(p, .068, 1.0, -.004, .070, .078), smax(smax(np.abs(p[:, 0]) - .64 * (p[:, 1] - low), .01 - p[:, 2], .004), .80 - p[:, 1], .004), .004)
    f = lambda p: smax(smax(smax(raw(p), hem - p[:, 1], .004), p[:, 1] - 1.0, .003), -hole(p), .006); return t.raw, f, ed
KIM = [(.0, .146, .128, .004), (.10, .149, .130, .003), (.25, .1525, .131, .002), (.38, .155, .128, 0), (.47, .153, .122, 0), (.53, .147, .115, 0), (.58, .139, .107, 0), (.62, .133, .102, 0), (.68, .1300, .1005, 0), (.76, .1300, .1020, 0), (.84, .1310, .1020, 0)]
def obi(y0, y1, S_, e, **kw):
    """A stiff wide sash with clean edges."""
    f = lambda p: smax(tube(p, S_, 2.1) - e, np.maximum(y0 - p[:, 1], p[:, 1] - y1), .004); return part(f, [0, y0 - .02, -.17], [.19, y1 + .02, .17], .0046, 620, **kw), f
SLV = lambda v, n: SW(.45, .02, .22)(v, n)
@garment('kimono', 5)
def g():
    raw, f, ed = robe(KIM, .062); cl = dict(pat=P['blossom'], zone2=3, gloss=.2); bag = (.085, .325, .300); ps = [part(f, [-.26, 0, -.20], [.26, 1.04, .20], .0062, 2400, half=False, mode='coat', loose=SLV, **cl), wide(bag, RS, **{**cl, 'pat': P['blossom sleeve']})]; sl = lambda p: smin(sleeve(p, RS, bag[1]), pouch(p, *bag), .024)
    ps += crossed(raw, .868, (-.058, .715), .0165, .0050, .0055, .010, zone=WHITE, tint=1.); ps += [dict(q, floor=.5) for q in crossed(raw, .856, (-.066, .715), .0175, .0050, .0085, zone=0, gloss=.2, pat=P['satin'], tint=.97)]
    ob, of = obi(.600, .728, KIM, .012, zone=1, zone2=4, pat=P['brocade'], gloss=.25, soft=1); ps.append(ob); g_ = lambda p: tube(p, KIM, 2.1) - .012
    a = np.linspace(0, 2 * np.pi, 44, endpoint=False); rnd = lambda y, k=0.: np.stack([.15 * np.sin(a), y + k * np.cos(a), .12 * np.cos(a)], 1); ps.append(ribbon(settle(g_, rnd(.664, -.002), .003), .0062, .0050, 6, closed=True, up=lambda p: grad(g_, p), zone=2, gloss=.2, floor=.6)); kn = onto(g_, [[0, .662, 0]])[0]
    ps += [EX.ball(kn + V(0, 0, .007), V(.0115, .0085, .0070), 1, zone=2, gloss=.2), ribbon(settle(g_, np.array([[-.008, .662, .12], [-.034, .668, .12], [-.056, .657, .12]]), .0055), .0046, .0040, 6, zone=2, floor=.6, up=lambda p: grad(g_, p)), ribbon(settle(g_, np.array([[.008, .662, .12], [.034, .656, .12], [.056, .668, .12]]), .0055), .0046, .0040, 6, zone=2, floor=.6, up=lambda p: grad(g_, p))]       # the cord, tied in front
    b0 = lambda p: tube(p, KIM, 2.1) - .008; ps.append(ribbon(settle(b0, rnd(.733, -.006), .001), .0085, .0075, 7, closed=True, up=lambda p: grad(b0, p) + V(0, .8, 0), zone=2, pat=P['satin'], gloss=.2, floor=.55, tint=1.05))       # the scarf that peeks out above the sash
    fo = lambda p: smax(tube(p, KIM, 2.1) - .0075 - .003 * ss(.60, .565, p[:, 1]), np.abs(p[:, 1] - .583) - .026, .006); ps.append(part(fo, [0, .54, -.17], [.19, .625, .17], .0050, 420, pat=P['blossom'], zone2=3, gloss=.2))       # the fold under it
    c = V(0, .672, -.150); bx = lambda p: smin(box(p - V(0, 0, .010) * 0, c + V(0, .010, 0), (.086, .060, .036), .026), ell(p, c + V(0, .066, .006), V(.088, .024, .040)), .02); fl = lambda p: smax(np.abs(box(p, c + V(0, -.014, -.004), (.088, .062, .034), .022) - .002) - .006, np.maximum(p[:, 1] - c[1] + .028, p[:, 2] - c[2] + .004), .005)
    dr = dict(zone=1, zone2=4, pat=P['brocade'], gloss=.25, mode='spine'); ps += [part(bx, [0, .58, -.21], [.11, .79, -.08], .0050, 420, soft=1, **dr), part(fl, [0, .57, -.21], [.11, .67, -.10], .0046, 260, tint=.95, **dr), ribbon([V(-.096, .664, -.120), V(-.088, .664, -.188), V(0, .664, -.1905), V(.088, .664, -.188), V(.096, .664, -.120)], .0062, .0048, 6, zone=2, gloss=.2, mode='spine', up=lambda p: V(0, 0, -1.), floor=.6)]
    y = np.linspace(.562, .068, 22); ps.append(line(raw, [V(-.052 - .045 * float(ss(.60, .02, np.array(k))), k, .13) for k in y], .0048, .0030, .0040, 30, zone=0, pat=P['satin'], tint=.90, mode='coat', loose=SLV)); ps.append(rim(lambda p: tube(p, KIM, 2.1) - .002, .066, .0055, .0030, n=44, zone=2, mode='coat', loose=SLV)); return ps, ALL(f, of, bx, sl)
EXTRA.update({'kimono': dict(bulk=.040, stiff=.75)})
def yukata(low, hem, ob, bag, men=False):
    S_ = KIM if not men else [(y, a + (.004 if y > .55 else 0), b + .003, c) for y, a, b, c in KIM]; raw, f, ed = robe(S_, hem, low); cl = dict(pat=P['hemp'], zone2=2, gloss=.03); ps = [part(f, [-.26, .02, -.20], [.26, 1.04, .20], .0062, 2100, half=False, mode='coat', loose=SLV, **cl), wide(bag, RS, faces=900, **{**cl, 'pat': P['hemp sleeve']})]; sl = lambda p: smin(sleeve(p, RS, bag[1]), pouch(p, *bag), .024)
    ps += crossed(raw, low - .010, (-.066, ob[1] - .010), .0180, .0048, .0070, zone=0, pat=0, gloss=.03, tint=.94); w, of = obi(*ob, S_, .014, zone=1, pat=0, gloss=.12, soft=1); ps.append(w); g_ = lambda p: tube(p, S_, 2.1) - .014
    y = np.linspace(min(ob[0], .562), hem + .008, 22); ps.append(line(raw, [V(-.052 - .045 * float(ss(.60, .02, np.array(k))), k, .13) for k in y], .0046, .0030, .0040, 30, zone=0, tint=.88, mode='coat', loose=SLV)); ps.append(rim(lambda p: tube(p, S_, 2.1) - .002, hem + .006, .0050, .0026, n=44, tint=.93, mode='coat', loose=SLV)); return ps, ALL(f, of, sl), S_, g_
@garment('yukata', 5)
def g():
    ps, cv, S_, g_ = yukata(.868, .060, (.622, .712), (.055, .320, .165)); fo = lambda p: smax(tube(p, KIM, 2.1) - .0075 - .003 * ss(.61, .58, p[:, 1]), np.abs(p[:, 1] - .600) - .024, .006); ps.append(part(fo, [0, .55, -.17], [.19, .64, .17], .0050, 420, pat=P['hemp'], zone2=2, gloss=.03))
    c = V(0, .676, -.140); wing = lambda p: (lambda q: smax(ell(q, V(.072, -.004, -.014), V(.078, .060, .030)), -ell(q, V(.140, -.020, -.010), V(.040, .030, .012)), .008))((mir(p) - c) @ rot([0, 0, 1], -20).T); kn = lambda p: box(p, c + V(0, .002, -.008), (.021, .044, .034), .016)       # a bow with drooping wings, flat against her back
    kw = dict(zone=1, gloss=.12, mode='spine', floor=.45); return ps + [part(wing, [0, .54, -.22], [.18, .79, -.08], .0050, 520, soft=1, **kw), part(kn, [0, .61, -.20], [.04, .75, -.09], .0046, 130, tint=1.06, **kw)] + [line(g_, np.stack([.15 * np.sin(a), .667 + 0 * a, .12 * np.cos(a)], 1), .0036, .0036, .0020, 40, zone=2, floor=.6) for a in (np.linspace(-2.6, 2.6, 30),)], cv
@garment('plain-yukata', 5)
def g():
    ps, cv, S_, g_ = yukata(.850, .058, (.548, .598), (.055, .322, .135), True); c = V(0, .575, -.138); kn = lambda p: smin(box((p - c) @ rot([0, 0, 1], 28).T, V(.004, 0, 0), (.040, .017, .012), .008), box((p - c) @ rot([0, 0, 1], -52).T, V(0, .008, -.006), (.030, .016, .010), .008), .003); ps.append(part(kn, [-.06, .51, -.18], [.06, .64, -.10], .0044, 360, half=False, zone=1, gloss=.12, mode='hips', floor=.45)); return ps, cv
EXTRA.update({'yukata': dict(bulk=.038, stiff=.65), 'plain-yukata': dict(bulk=.034, stiff=.4)})

# ---------- Korea ----------
@garment('hanbok', 5)
def g():
    S_ = [(.0, .292, .280, 0), (.12, .284, .270, 0), (.26, .264, .247, 0), (.40, .234, .213, 0), (.54, .191, .168, 0), (.66, .140, .117, 0), (.73, .1230, .1000, 0), (.79, .1185, .0965, .001), (.86, .1185, .0940, .001)]; fo = lambda p: .0165 * waves(p, 15, 1, 1, 0, 1) * (.30 + .70 * ss(.55, .05, p[:, 1])) * ss(.80, .70, p[:, 1]) + .0036 * waves(p, 15, 1, 1, 0, 1) * ss(.60, .74, p[:, 1]); sk0 = lambda p: tube(p, S_, 2.) - fo(p); sk = lambda p: smax(smax(sk0(p), .006 - p[:, 1], .004), p[:, 1] - .80, .004); mv = dict(mode='coat', loose=SW(.60, .05, .30))
    # the short jacket: round sleeves, a curved hem that is a little lower in front
    PP = fit(.022, (.66, .156, .134, 0), (.72, .147, .124, .001), (.79, .1370, .1150, .002), (.86, .1330, .1020, .002)); rs = [(-.03, .057), (.06, .060), (.15, .069), (.24, .076), (.31, .069), (.360, .050)]; t = topf(PP, None, 0, .5, None); slv = lambda p: sleeve(p, rs, .358, .012); raw = lambda p: smin(t.raw(p), slv(p), .032); hem = lambda p: .724 + .016 * ss(0, -.10, p[:, 2]) + .010 * ss(.04, .13, np.abs(p[:, 0])); low = .868
    ed = lambda p: p[:, 0] + .026; hole = lambda p: smin(neck(p, .063, 1.0, .002, .066, .066), smax(smax(np.abs(p[:, 0]) - .60 * (p[:, 1] - low), .01 - p[:, 2], .004), .80 - p[:, 1], .004), .004); f = lambda p: smax(smax(smax(stepped(lambda p: raw(p) + crumple(p) * .5, ed, .0032)(p), np.where(mir(p)[:, 0] > .178, -9, hem(p) - p[:, 1]), .005), p[:, 1] - 1.0, .003), -hole(p), .006); sa = dict(gloss=.14, pat=P['satin'])
    git = [(0, .966, -.074), (.044, .972, -.058), (.062, .972, -.020), (.064, .958, .020), (.048, .925, .055), (.010, .864, .10)]; m = V(-1, 1, 1); top = [V(*q) for q in git] + [V(-.026, .822, .12), V(-.052, .796, .12)]; un = [V(*q) * m for q in git[:5]] + [V(-.016, .876, .11), V(.004, .852, .11)]; inn = lambda q: [V(a - .0085 * (k > 1), b + .0068, c) for k, (a, b, c) in enumerate(q)]; ino = lambda q: [V(a + .0085 * (k > 1), b + .0068, c) for k, (a, b, c) in enumerate(q)]
    co = [line(raw, un, .0135, .0044, .0050, 22, zone=2, **sa), line(raw, ino(un), .0062, .0040, .0075, 22, zone=WHITE, tint=1.), line(raw, top, .0140, .0044, .0082, 34, zone=2, **sa), line(raw, inn(top[:-1]) + [V(-.038, .812, .12)], .0062, .0040, .0112, 32, zone=WHITE, tint=1.)]
    # the ribbon: one loop towards her left arm, two long ends down over the skirt
    both_ = lambda p: smin(raw(p), smax(sk0(p), p[:, 1] - .74, .004), .03); kn = onto(raw, [[-.040, .800, 0]])[0] + V(0, 0, .010); tie = dict(zone=2, gloss=.18, pat=P['satin'], floor=.6)
    lp = settle(raw, np.array([kn, kn + V(.030, .016, 0), kn + V(.066, .018, 0), kn + V(.086, .004, 0), kn + V(.062, -.010, 0), kn + V(.026, -.008, 0), kn]), .010); u = np.linspace(0, 6, 22); lp = np.stack([np.interp(u, np.arange(7), lp[:, i]) for i in range(3)], 1); lp = gaussian_filter1d(lp, 1.0, axis=0, mode='nearest'); lp[:, 2] += .005 * np.sin(np.linspace(0, np.pi, 22))
    ps = [ribbon(lp, .0130, .0034, 6, up=lambda p: grad(raw, p) + V(0, .35, 0), **tie), line(both_, [kn, V(-.036, .75, .13), V(-.030, .66, .15), V(-.022, .56, .19), V(-.018, .455, .22)], [.011, .0165, .0175, .0180, .0190], .0030, .0085, 26, mode='coat', loose=SW(.70, .35, .30), **tie), line(both_, [kn, V(-.052, .75, .13), V(-.056, .67, .15), V(-.060, .585, .18), V(-.064, .510, .20)], [.011, .0165, .0175, .0180, .0190], .0030, .0105, 24, mode='coat', loose=SW(.70, .35, .30), **tie), dict(EX.ball(kn + V(0, 0, .004), V(.0105, .0125, .0080), 1, zone=2, gloss=.18), floor=.65)]
    q = np.array([V(-.034, y, .12) for y in np.linspace(.778, .735, 6)]); se = line(raw, q, .0022, .0022, .0030, 8, zone=1, tint=.86, **sa); cu, cf = cuff(.345, .0520, .0170, zone=2, pat=P['satin'], gloss=.14, puff=.002); cw, _ = cuff(.366, .0475, .0065, zone=WHITE, pat=0, puff=.003)
    a = np.linspace(0, 2 * np.pi, 48, endpoint=False); he = line(raw, [V(.14 * np.sin(k), float(hem(np.array([[.14 * np.sin(k), 0, .12 * np.cos(k)]]))[0]) + .003, .12 * np.cos(k)) for k in np.r_[a, a[:1]]], .0052, .0040, .0005, 60, zone=1, tint=.93, **sa)
    return [part(sk, [0, 0, -.31], [.32, .83, .31], .0068, 2000, soft=1, gloss=.10, **mv), part(f, [-.47, .66, -.20], [.47, 1.04, .20], .0052, 2300, half=False, zone=1, **sa), he, se, cu, cw, *co, *ps], ALL(f, sk, cf)
EXTRA.update({'hanbok': dict(bulk=.040, stiff=.7)})

# ---------- China ----------
def frog(f, c, turn=0., s=1., zone=1):
    """A knot button of covered cord, with a small loop to each side."""
    a = np.radians(turn); R = np.array([[np.cos(a), np.sin(a)], [-np.sin(a), np.cos(a)]]); u = np.linspace(0, 1, 13 if CL.FINE else 9); ps = []
    for sg in (1, -1): q = np.stack([sg * (.003 + .024 * np.sin(np.pi * u) ** .8), .0072 * np.sin(2 * np.pi * u) * np.sin(np.pi * u) ** .4], 1) * s @ R + np.array(c); ps.append(ribbon(settle(f, np.c_[q, .10 - 5 * np.maximum(0, np.abs(q[:, 0]) - .06) ** 1.6], .0018, 90), .0025, .0025, 5, zone=zone, gloss=.3, floor=.7, up=lambda p: grad(f, p)))
    return [EX.join(ps, floor=.7), dict(EX.ball(settle(f, np.array([[*c, .10 - 5 * max(0, abs(c[0]) - .06) ** 1.6]]), .0045, 90)[0], .0058 * s, 1, zone=zone, gloss=.4), floor=.75)]
STAND = [(0, .950, -.078), (.052, .962, -.050), (.062, .966, -.010), (.054, .950, .036), (.0, .938, .062)]
def standing(h=.0215, y=.980, zone=0, trim=1, r=(.0565, .0545), **kw):
    """A stand-up collar, open in front in two round corners, with piping along the top."""
    c = V(0, y, -.012); ax = unit(V(0, 1, .14)); e2 = unit(np.cross(ax, V(1., 0, 0))); n = 44; a = np.linspace(.10, 2 * np.pi - .10, n); hh = h * (1 - .62 * np.exp(-(np.minimum(a, 2 * np.pi - a) / .30) ** 2)); at = lambda k, o: c + ax * (k)[:, None] + V(1., 0, 0) * ((r[0] + o) * np.sin(a))[:, None] + e2 * np.sign(e2[2]) * ((r[1] + o) * np.cos(a))[:, None]
    R = [at(-h + 0 * a, .0), at(-h * .2 + 0 * a, .0032), at(-h + 2 * hh * .93, .0040), at(-h + 2 * hh, .0010), at(-h + 2 * hh * .9, -.0030), at(-h * .2 + 0 * a, -.0035), at(-h + 0 * a, -.0035)]; v = np.concatenate(R); m = len(R); i, j = np.meshgrid(np.arange(m - 1), np.arange(n - 1), indexing='ij'); A = i * n + j; t = np.concatenate([np.stack([A, A + 1, A + n], -1).reshape(-1, 3), np.stack([A + 1, A + n + 1, A + n], -1).reshape(-1, 3)]); tm = trimesh.Trimesh(v, t, process=False); nr = np.array(tm.vertex_normals); o = v[n:2 * n] - c
    if (o * nr[n:2 * n]).sum() < 0: nr = -nr; t = t[:, ::-1]
    return [dict(finish(v, nr, t, False, zone=zone, mode='chest', **kw), floor=.4), ribbon(at(-h + 2 * hh, .0008), .0026, .0026, 5, zone=trim, gloss=.3, mode='chest', floor=.7)]
SIDE_ = [(.0, .940), (-.022, .905), (-.062, .884), (-.104, .868), (-.122, .845)]       # where a qipao closes: from her throat down to under her right arm
@garment('qipao', 5)
def g():
    S_ = [(.05, .146, .124, .002), (.20, .1475, .124, .002), (.32, .1470, .122, .001), (.42, .1440, .1160, 0), (.50, .1360, .1050, 0), (.56, .1230, .0940, 0), (.62, .1110, .0850, .001), (.68, .1060, .0830, .002)]; t = topf(bodice([(.42, .1440, .1160, 0)] + S_[4:], .0095), [(-.03, .0545), (.03, .0535), (.075, .0530)], .070, .3, None, .026); raw = lambda p: smin(t.raw(p), smax(tube(p, S_, 2.1), p[:, 1] - .66, .01), .012); hem = .090; top = .335
    sl = lambda p: smax(smax(np.abs(p[:, 2]) - .0015 - .050 * ss(top, hem, p[:, 1]), .055 - np.abs(p[:, 0]), .003), p[:, 1] - top, .004); f = lambda p: smax(smax(smax(smax(raw(p) + crumple(p) * .4, hem - p[:, 1], .004), p[:, 1] - .985, .003), -neck(p, .056, 1.0, -.006, .044, .054), .005), -sl(p), .004); cl = dict(pat=P['blossom'], zone2=2, gloss=.25); pi = dict(zone=1, gloss=.3, floor=.65, pat=P['satin'])
    mv = dict(mode='coat', loose=SW(.42, .08, .16)); ed = line(raw, [V(x, y, .12 if x > -.10 else .05) for x, y in SIDE_], .0034, .0032, .0022, 26, **pi); y = np.linspace(hem + .003, top, 12); sd = [ribbon(settle(raw, np.stack([.16 + 0 * y, y, sg * (.0025 + .050 * ss(top, hem, y))], 1), .0008), .0030, .0034, 5, half=True, up=lambda p: grad(raw, p), **pi, **mv) for sg in (1, -1)]
    he = [line(raw, [V(k * .118, hem + .003, sg * .13) for k in np.linspace(-1, 1, 9)], .0034, .0034, .0004, 34, **pi, **mv) for sg in (1, -1)]; cp, cf = cuff(.0695, .0535, .0052, pat=P['satin'], zone=1, puff=.003, gloss=.3)
    return [part(f, [0, .06, -.17], TOPHI, .0050, 2300, mode='coat', loose=SW(.42, .08, .16), **cl), *standing(**cl), ed, *sd, *he, cp] + frog(raw, (0, .930), 0, .85) + frog(raw, (-.060, .8845), 14, .95) + frog(raw, (-.106, .800), 4, .8) + frog(raw, (-.100, .735), 4, .8), ALL(lambda p: smax(raw(p), np.maximum(hem - p[:, 1], sl(p) * -1), .004), PIT)
EXTRA.update({'qipao': dict(bulk=.010, stiff=.35)})
@garment('knot-button-top', 5)
def g():
    P_ = fit(.0105, (.50, .144, .114, 0), (.56, .1370, .1085, 0), (.62, .1235, .0975, .001), (.68, .1075, .0845, .002)); t = topf(P_, [(-.03, .0550), (.04, .0600), (.085, .0660)], .082, .3, None, .026); f = lambda p: smax(smax(smax(t.raw(p) + crumple(p) * .5, .548 - p[:, 1], .004), p[:, 1] - .985, .003), -neck(p, .056, 1.0, -.006, .044, .054), .005); cl = dict(pat=P['satin'], gloss=.2); pi = dict(zone=1, gloss=.3, floor=.65, pat=P['satin']); ed = line(t.raw, [V(x, y, .12 if x > -.10 else .05) for x, y in SIDE_], .0034, .0032, .0022, 26, **pi)
    cp, cf = cuff(.081, .0665, .0050, pat=P['satin'], zone=1, puff=.003, gloss=.3); return [part(f, TOPLO, TOPHI, .0048, 1400, **cl), *standing(pat=P['satin'], gloss=.2), ed, cp, rim(t.raw, .553, .0045, .0030, zone=1, pat=P['satin'], gloss=.3)] + frog(t.raw, (0, .930), 0, .85) + frog(t.raw, (-.060, .8845), 14, .95) + frog(t.raw, (-.078, .775), 8, .85), peek(ALL(f, PIT), .562)
@garment('tang-jacket', 7)
def g():
    PP = fit(.032, (.42, .164, .135, 0), (.52, .160, .129, 0), (.65, .150, .119, 0), (.72, .146, .115, 0), (.79, .145, .117, 0), (.86, .143, .110, 0)); t = topf(PP, [(-.03, .066), (.12, .066), (.26, .065), (.350, .063)], .346, .470, None, .030); raw = lambda p: t.raw(p) + arms(p, .6); f = lambda p: smax(smax(smax(raw(p), .470 - p[:, 1], .005), p[:, 1] - .99, .003), -neck(p, .060, 1.0, -.006, .046, .058), .006) + GROOVE(p) * .7; cl = dict(pat=P['brocade'], zone2=2, gloss=.2)
    cu, cf = cuff(.340, .0655, .0175, pat=0, zone=3, puff=.003); return [part(f, [0, .44, -.20], TOPHI, .0052, 1900, **cl), *standing(.0220, .982, r=(.0620, .0600), **cl), cu, rim(t.raw, .4755, .0050, .0030, zone=1, pat=P['satin'], gloss=.3)] + [q for y in (.905, .815, .725, .635, .545) for q in frog(raw, (0, y), 0, 1.15)], peek(ALL(f, cf), .500)
EXTRA.update({'tang-jacket': dict(bulk=.020, sleeve=.342)})

# ---------- Thailand ----------
SIN = [(.03, .1500, .1290, .002), (.20, .1500, .1290, .002), (.34, .1500, .1260, .001), (.44, .1470, .1190, 0), (.52, .1370, .1070, 0), (.58, .1230, .0950, 0), (.64, .1140, .0880, .001)]
def pleats(p, w=.040): return .0050 * (.5 + .5 * np.cos(p[:, 0] / w * np.pi * 3)) * ss(w + .004, w - .006, np.abs(p[:, 0])) * ss(-.01, .03, p[:, 2]) * ss(.60, .54, p[:, 1]) + .006 * ss(w + .006, w - .004, np.abs(p[:, 0])) * ss(-.01, .03, p[:, 2])
def tubeskirt(hem, top, main, band_):
    """A long tube of silk with a bunch of straight pleats in front and a woven border at the hem."""
    b = lambda p: tube(p, SIN, 2.05) - pleats(p); f = lambda p: smax(smax(b(p), hem - p[:, 1], .004), p[:, 1] - top, .004); mv = dict(mode='coat', loose=SW(.42, .06, .18)); y0, y1 = hem + .010, hem + .098
    return b, f, [part(lambda p: smax(f(p), y1 - p[:, 1], .001), [0, y1 - .02, -.17], [.19, .66, .19], .0052, 1050, **main, **mv), part(lambda p: smax(f(p), p[:, 1] - y1, .001), [0, hem - .02, -.17], [.19, y1 + .02, .19], .0048, 900, **band_, **mv)] + [rim(b, y, .0042, .0026, n=60, zone=GOLD, gloss=.6, **mv) for y in (hem + .006, y1, y1 + .013)]
@garment('chut-thai', 5)
def g():
    b, f, ps = tubeskirt(.040, .604, dict(pat=P['brocade'], zone2=2, gloss=.25), dict(zone=3, pat=P['brocade'], zone2=2, gloss=.3)); h = hug(topf(bodice(SIN[4:], .0095), None, 0, .4, None).raw, .0095); top = lambda p: np.where(p[:, 2] > 0, .872, .852); bod = lambda p: smax(smax(h(p), p[:, 1] - top(p), .005), .596 - p[:, 1], .004)
    d = lambda p: (p[:, 1] - .8360 - 1.36 * p[:, 0]) * .592; wd = lambda p: .043 - .013 * ss(.86, .95, p[:, 1]); H_ = lambda p: smin(h(p), skin(p) - .0095, .01); sab = lambda p: smax(smax(np.abs(H_(p) - .0040) - .0050, np.abs(d(p)) - wd(p), .003), .604 - p[:, 1], .004); sa = dict(zone=1, pat=P['satin'], gloss=.25)
    on_ = lambda p: H_(p) - .009; e = []
    def along_d(k, z, th=.0030, w_=.0036, lift=.0010, **kw):
        x = np.linspace(-.115, .090, 40); q = np.stack([x, .8360 + 1.36 * x + k / .592, z * (.13 - .5 * np.maximum(0, x))], 1)
        for _ in range(8): q = settle(on_, q, lift, 30); q[:, 1] += (k * wd(q) / .043 - d(q)) / .592 * .8
        q = gaussian_filter1d(q, 1.2, axis=0, mode='nearest'); q = q[(q[:, 1] < .982) & (q[:, 1] > .612)]; return ribbon(q[::2], w_, th, 6, up=lambda p: grad(on_, p), **kw)
    e = [along_d(k, z, zone=GOLD, gloss=.6, floor=.65) for k in (.0405, -.0405) for z in (1, -1)]
    e += [along_d(k, z, .0026, .0050, .0002, tint=.90, floor=.5, **sa) for k in (-.020, 0., .020) for z in (1, -1)]; back = [V(.080, .945, -.060), V(.078, .880, -.098), V(.074, .78, -.116), V(.072, .66, -.128), V(.074, .54, -.155), V(.076, .40, -.170), V(.078, .27, -.178)]; q = np.array([[np.interp(k, np.linspace(0, 1, 7), np.array(back)[:, i]) for i in range(3)] for k in np.linspace(0, 1, 20)]); far = lambda p: smin(on_(p), tube(p, SIN, 2.05) - .004, .02); q = gaussian_filter1d(settle(far, q, .006, 60), 1.2, axis=0, mode='nearest'); mv = dict(mode='coat', loose=SW(.70, .25, .40)); up = lambda p: V(.12, 0, -1.)
    fall = [ribbon(q, np.interp(np.linspace(0, 1, 20), [0, .2, 1], [.026, .033, .038]), .0036, 8, up=up, floor=.5, **sa, **mv)] + [ribbon(q + V(k, 0, -.003), .0030, .0030, 5, up=up, zone=GOLD, gloss=.6, floor=.65, **mv) for k in (-.0345, .0345)] + [ribbon([q[-1] + V(-.038, .006, -.003), q[-1] + V(.038, .006, -.003)], .0060, .0036, 6, up=up, zone=GOLD, gloss=.6, floor=.65, **mv)]
    w, wf = sash(.606, -.0015, .0140, zone=GOLD, gloss=.7); z = onto(wf, [[0, .606, 0]])[0]; bu = [dict(EX.slab(EX.pts2('round', 14) * [.024, .0185], z + V(0, 0, .002), np.eye(3), .0050, .5, zone=GOLD, gloss=.8, mode='hips'), floor=.6), dict(EX.ball(z + V(0, 0, .0095), V(.0085, .0068, .0040), 1, zone=1, gloss=.9, mode='hips'), floor=.7)]
    return still([part(bod, TOPLO, TOPHI, .0048, 800, **{**sa, 'tint': .93}), part(sab, [-.15, .62, -.13], [.15, .99, .15], .0044, 1500, half=False, **sa), *e]) + ps + fall + [w, *bu], ALL(both(sab), bod, f, wf, PIT)
EXTRA.update({'chut-thai': dict(bulk=.012, stiff=.6)})
@garment('silk-tube-skirt', 3)
def g():
    b, f, ps = tubeskirt(.075, .604, dict(pat=P['satin'], gloss=.2), dict(zone=1, pat=P['brocade'], zone2=2, gloss=.25)); w, wf = waist(.592, .0145, .0170, zone=1, pat=P['brocade'], zone2=2, gloss=.2); return ps + [w], ALL(f, wf)
EXTRA.update({'silk-tube-skirt': dict(stiff=.4)})

# ---------- what belongs with them ----------
BO, FT, BARE, bootw = LG.BO, LG.FT, LG.BARE, LG.bootw
def tabi(S, lift=.010, top=.150, zone=WHITE, sh=None):
    """A white sock with a place of its own for the big toe, closed with small hooks at the inside."""
    up = V(0, lift, 0); sp = lambda q: .0060 * np.exp(-((q[:, 0] + .0140) / .0028) ** 2) * ss(.084, .100, q[:, 2]) * ss(.0, .012, q[:, 1]); g = lambda q: LG.fullfoot(q) - .0030; f = lambda q: smax(smin(g(q - up) + sp(q - up), cap(q, V(0, .05, -.016), V(0, top + .05, -.0085), .0385, .0405), .02), q[:, 1] - top, .004); f0 = S(f)
    rg = lambda q: smax(np.abs(np.hypot(q[:, 0], q[:, 2] + .0105) - .0400) - .0034, np.abs(q[:, 1] - top + .006) - .008, .004); return EX.join([part(f0, LG.SLO3, V(.18, top + .02, .18), .0040, 900, zone=zone, gloss=.02, mode=bootw)] + ([part(S(rg), LG.SLO3, V(.18, top + .02, .18), .0040, 200, zone=zone, gloss=.02, mode=bootw)] if zone == WHITE and top > .11 else [])), f
def thongs(back, up, h, zone=1, w=.0062, **kw):
    """The two soft straps of a Japanese sandal, from between her toes to the sides."""
    ps = []
    for sg in (1, -1):
        q = np.array([(-.0140, h + .010, .103), (-.0140 + sg * .010, h + .034, .082), (-.004 + sg * .030, h + .034, .056), (-.001 + sg * .0375, h + .014, .028), (-.001 + sg * .0370, h - .004, .010)]); u = np.linspace(0, 1, 5); q = np.stack([np.interp(np.linspace(0, 1, 17), u, q[:, i]) for i in range(3)], 1); q = gaussian_filter1d(settle(up, q, .0035), 1., axis=0, mode='nearest'); q = settle(up, q, .0035, 20); ps.append(ribbon(back(q), np.interp(np.linspace(0, 1, 17), [0, .3, 1], [.0045, w, w]), .0046, 7, up=lambda p, q=q: grad(lambda z: up(z), toFoot(p)) @ FM.T, half=True, zone=zone, **{'gloss': .15, 'floor': .55, **FT, **kw}))
    c = up_ = np.array([[-.0140, h - .002, .106], [-.0140, h + .012, .104]]); ps.append(ribbon(back(c), .0036, .0036, 6, half=True, zone=zone, **{'gloss': .15, 'floor': .6, **FT, **kw})); return ps
TOES = lambda q: np.minimum(smax(LG.outline(q, .014), q[:, 1] - .046, .003), np.maximum(np.maximum(np.abs(q[:, 0]) - .055, .075 - q[:, 2]), q[:, 1] - .050))
S1 = lambda f: (lambda p: f(toFoot(mir(p)))); B1 = lambda q: np.asarray(q, float) @ FM.T + FC
@garment('zori-and-tabi', 2)
def g():
    so, f = tabi(S1, .003, .068); o = LG.tip('round'); h = lambda q: .021 + .010 * ss(.05, -.05, q[:, 2]); top = lambda q: smax(smax(o(q, .0045), q[:, 1] - h(q), .004), h(q) - .0075 - q[:, 1], .002); mid = lambda q: smax(smax(o(q, .0030), q[:, 1] - h(q) + .0070, .003), -q[:, 1], .003); kw = dict(floor=.5, **FT)
    return [so, part(S1(top), LG.SLO3, LG.SHI3, .0036, 460, zone=0, pat=P['leather'], gloss=.45, **kw), part(S1(mid), LG.SLO3, LG.SHI3, .0036, 420, zone=2, pat=P['brocade'], zone2=0, gloss=.4, **kw)] + thongs(B1, f, .024, 1, pat=P['satin']), S1(lambda q: np.minimum(f(q), TOES(q)))
@garment('wooden-geta', 2)
def g():
    o = lambda q, e=0.: smax(np.abs(q[:, 0]) - .0385 - e, np.abs(q[:, 2] - .040) - .098 - e, .022); w = lambda q: smax(smax(o(q), q[:, 1] - .0175, .003), -q[:, 1], .002); cut = lambda q: np.minimum(smax(np.abs(q[:, 2] - .036) - .024, q[:, 1] - .0080, .003), smax(.108 - q[:, 2] - .4 * q[:, 1], q[:, 1] - .30 * (q[:, 2] - .108), .002)); bd = lambda q: smax(smax(w(q), -cut(q), .002), -smax(o(q, -.006), .0085 - q[:, 1], .004), .003); kw = dict(floor=.55, **FT)
    return [part(S1(bd), LG.SLO3, LG.SHI3, .0034, 760, zone=0, gloss=.18, tint=lambda v, n: 1 - .07 * (np.sin(v[:, 0] * 900 + 3 * np.sin(v[:, 2] * 40)) > .35), **kw)] + thongs(B1, lambda q: footf(B1(q)), .012, 1, .0068, pat=0), BARE(lambda q, b: smax(smax(np.abs(q[:, 0]) - .040, np.abs(q[:, 2] - .04) - .10, .01), q[:, 1] - .0080, .003))
@garment('flower-shoes', 2)
def g():
    so, f = tabi(S1, .006, .135); up = V(0, .006, 0); va = lambda q: smin(smin(LG.fullfoot(q - up) - .0050, ell(q, V(0, .026, .092), V(.0400, .030, .060)), .016), cap(q, V(0, .024, .128), V(0, .047, .158), .0165, .0050), .016); lim = lambda q: .034 + .022 * ss(.062, .094, q[:, 2]) + .024 * ss(-.02, -.05, q[:, 2]); sk = dict(pat=P['satin'], gloss=.3, **FT)
    sh = lambda q: smax(smax(va(q), q[:, 1] - lim(q) - .3 * np.maximum(0, q[:, 2] - .13), .004), .006 - q[:, 1], .003); ed = lambda q: smax(np.abs(va(q) - .0006) - .0028, np.abs(q[:, 1] - lim(q) - .3 * np.maximum(0, q[:, 2] - .13) + .0020) - .0030, .0015); tp = lambda q: smax(np.abs(va(q) - .0008) - .0026, np.maximum(.128 - q[:, 2] - .5 * np.abs(q[:, 0]), .016 - q[:, 1]), .002)
    fl = patch_top(S1(lambda q: va(q)), B1(np.array([[0, .2, .104]]))[0] * V(1, 0, 1) + V(0, .2, 0), .0145); fl = [dict(fl, zone=2)] if isinstance(fl, dict) else [dict(k, zone=2) for k in fl]
    return [so, part(S1(sh), LG.SLO3, V(.19, .10, .21), .0036, 760, **sk), part(S1(ed), LG.SLO3, V(.19, .10, .21), .0032, 380, zone=1, **sk), part(S1(tp), LG.SLO3, V(.19, .10, .21), .0030, 200, zone=1, **sk), *fl, part(S1(lambda q: smax(smax(va(q) - .001, q[:, 1] - .0085, .002), -q[:, 1], .002)), LG.SLO3, LG.SHI3, .0036, 260, zone=WHITE, floor=.6, **FT)], S1(lambda q: np.minimum(f(q), smax(va(q), q[:, 1] - lim(q) - .006, .003)))
@garment('silk-flats', 2)
def g():
    va = LG.vamp('round'); lim = lambda q: .024 + .022 * ss(.064, .092, q[:, 2]) + .024 * ss(-.02, -.05, q[:, 2]); f = BARE(lambda q, b: smax(smax(va(q, b), q[:, 1] - lim(q), .005), .004 - q[:, 1], .003)); ed = BARE(lambda q, b: smax(np.abs(va(q, b) - .0004) - .0024, np.abs(q[:, 1] - lim(q) + .0020) - .0026, .0015)); sk = dict(pat=P['satin'], gloss=.3); g_ = BARE(va)
    fl = []
    for x, z, r in ((-.004, .108, .0125), (.017, .098, .0080), (-.021, .097, .0072)): k = patch_top(g_, B1(np.array([[x, 0, z]]))[0] * V(1, 0, 1) + V(0, .2, 0), r); fl += [dict(j, zone=2) for j in ([k] if isinstance(k, dict) else k)]
    return [part(f, LG.SLO3, LG.SHI3, .0036, 760, **sk, **FT), part(ed, LG.SLO3, LG.SHI3, .0032, 380, zone=1, **sk, **FT), LG.cord([(.038, .014, .034), (.036, .032, .035), (.022, .052, .036), (0, .062, .037), (-.022, .052, .036), (-.036, .032, .035), (-.038, .014, .034)], .0056, .0028, n=15, zone=0, **sk), bead(onto(footf, B1(np.array([[.030, .046, .0355]])), 0, .2, .005)[0], .0062, 1, half=True, mode='foot', zone=1), *fl, LG.flatsole(.008, WHITE, .003)], ALL(f, BARE(lambda q, b: smax(va(q, b), q[:, 1] - lim(q) - .004, .003)))
hk = EX.hk
@garment('folded-flower-pins', 9, pinned((-.80, .34, .42), .15))
def g():
    ps = []
    for d, k, r, z, n, lay in (((-.82, .42, .40), 1.10, .058, 0, 8, 2), ((-.74, .14, .60), 1.10, .040, 1, 6, 1), ((-.88, .10, .18), 1.11, .036, 2, 6, 1)): c = EX.on(d, k); B = EX.facing(EX.out(c)); ps += EX.blossom(hp(c), B, r, n, z, .30, layers=lay, mid=GOLD, pat=P['satin'])
    c = hp(EX.on((-.90, .02, .34), 1.12)); 
    for i, x in enumerate((-.017, 0, .017)):
        q = c + V(-.004, 0, x); L = .115 - .018 * abs(i - 1); ps.append(ribbon([q, q - V(-.002, L, 0)], .0013, .0013, 4, zone=GOLD, gloss=.6, **hk)); ps.append(EX.join([EX.leaf(q - V(-.002, y, 0), EX.facing((-1, 0, .25), (0, 1, 0)), .0125, .0068, zone=(0, 1, 0)[i]) for y in np.linspace(.026, L, 4)], floor=.65))
    return ps, None
@garment('braid-ribbon', 9, pinned((0, -.10, -1), .16))
def g():
    c = hp(EX.on((0, -.02, -1), 1.20)); kw = dict(gloss=.2, pat=P['satin'], **hk); e = np.linspace(0, 1, 18); ps = []
    for sg, L in ((1, .47), (-1, .44)): ps.append(ribbon(np.stack([sg * (.006 + .017 * ss(0, .25, e) + .006 * e), c[1] - L * e, c[2] - .010 - .020 * np.sin(e * 2.4) - (.004 if sg > 0 else 0)], 1), .010 + .013 * ss(0, .22, e), .0034, 6, up=lambda p: V(0, 0, -1), loose=lambda v, n: ss(c[1] - .08, c[1] - .45, v[:, 1]) * .45, **kw)); ps += [ribbon([V(sg * .029 - .021, c[1] - L * k, c[2] - .030 - .010 * np.sin(k * 2.4)), V(sg * .029 + .021, c[1] - L * k, c[2] - .030 - .010 * np.sin(k * 2.4))], .0030, .0030, 5, up=lambda p: V(0, 0, -1), zone=GOLD, gloss=.6, floor=.65, loose=.35, **hk) for k in (.93, .88)]
    B = EX.facing((0, .05, -1)); wing = lambda p: (lambda q: smax(ell(q, V(.040, .004, 0), V(.042, .026, .014)), -ell(q, V(.060, 0, .012), V(.024, .010, .008)), .006))(mir((p - c) @ B)); ps.append(CL.part(wing, c - .10, c + .10, .0046, 460, half=False, **kw)); ps.append(dict(EX.ball(c + V(0, .004, -.012), V(.014, .015, .010), 1, zone=1, gloss=.4, **hk))); return ps, None
@garment('jasmine-garland', 9, pinned((0, -.05, -1), .20))
def g():
    a = np.linspace(-1.12, 1.12, 27); ps = []; b = []
    for i, x in enumerate(a):
        c = EX.on((np.sin(x), -.08 + .20 * np.cos(x), -np.cos(x)), 1.10); z = EX.out(c); t = V(np.cos(x), 0, np.sin(x))
        for s in (.010, -.010): q = hp(c + np.cross(z, t) * s + z * .004 * (i % 2)); b.append(EX.ball(q, V(.0085, .0085, .0135), 0, EX.facing(z * .5 + np.cross(z, t) * np.sign(s)), gloss=.15, zone=0, **hk))
    ps.append(EX.join(b, floor=.75)); c = EX.on((.93, .10, .16), 1.12); B = EX.facing(EX.out(c)); ps += EX.blossom(hp(c), B, .046, 5, 1, .25, layers=2, mid=GOLD, pat=0); q = hp(c); ps.append(EX.join([EX.ball(q - V(-.002, .030 + .021 * k, .002), .0080, 0 if k % 2 else 1, gloss=.15, zone=0, **hk) for k in range(5)], floor=.75)); ps.append(ribbon([q - V(-.002, .125, .002), q - V(-.002, .165, .002)], [.0055, .0095], [.0055, .0095], 7, zone=1, floor=.6, **hk)); return ps, None
@garment('trailing-ribbons', 9, pinned((.92, .30, .05), .10, both=True))
def g():
    c = hp(EX.on((.93, .34, -.02), 1.08)); n = EX.out(EX.on((.93, .34, -.02), 1.)); kw = dict(gloss=.2, pat=P['satin'], half=True, **hk); e = np.linspace(0, 1, 16); ps = [bow(c, .044, tuple(n), (.1, 1, 0), 280, tails=False, **kw)]
    for s, L in ((1, .40), (-1, .33)): ps.append(ribbon(np.stack([c[0] + .010 + .014 * np.sin(e * 3) + .010 * e, c[1] - .004 - L * e, c[2] + s * (.004 + .020 * e + .008 * np.sin(e * 6))], 1), ss(0, .1, e) * .0060 + .0050, .0028, 5, up=lambda p: V(1, 0, 0), loose=lambda v, m: ss(c[1] - .05, c[1] - .38, v[:, 1]) * .55, **kw))
    return ps, None
@garment('round-fan', 8)
def g():
    c, B = EX.HAND - ARM * .010 + ARMIN * .004, EX.HB; up = lambda q: np.asarray(q, float) @ B.T + c; m = V(0, .135, 0); s = EX.pts2('round', 26); s = s / np.abs(s).max() * .078; h = dict(mode='hand'); d = EX.slab(s, up(m), B, .0022, .1, 0, .9, pat=P['blossom'], zone2=2, gloss=.1, **h); d2 = EX.slab(s * V(-1, 1), up(m - V(0, 0, .0010)), B @ np.diag([-1., 1, -1]), .0022, .1, 0, .9, pat=P['blossom'], zone2=2, gloss=.1, **h); a = np.linspace(0, 2 * np.pi, 34, endpoint=False); wood = dict(zone=1, gloss=.4, floor=.65, **h); e = np.linspace(0, 1, 7)
    return [dict(d, floor=.75), dict(d2, floor=.7), ribbon(up(np.stack([.079 * np.sin(a), m[1] + .079 * np.cos(a), 0 * a], 1)), .0042, .0042, 6, closed=True, **wood), ribbon(up([[0, -.055, 0], [0, .02, 0], [0, .075, 0]]), .0056, .0050, 7, **wood), EX.ball(up([0, .058, 0]), V(.010, .008, .007), 1, B, zone=GOLD, gloss=.6, **h), ribbon(up(np.stack([.004 * np.sin(e * 5), -.056 - .034 * e, .003 + 0 * e], 1)), .0022, .0022, 4, zone=2, floor=.7, **h), EX.ball(up([0, -.093, .003]), .0062, 0, zone=GOLD, gloss=.6, **h), ribbon(up([[0, -.096, .003], [0, -.132, .003]]), [.0050, .0080], [.0050, .0080], 7, zone=2, floor=.6, **h)], None
@garment('knot-bag', 8)
def g():
    c, B, loc, wd = EX.inhand(.135); f = lambda p: (lambda q: smax(smin(ell(q, V(0, -.020, 0), V(.072, .062, .040)), box(q, V(0, -.045, 0), (.056, .026, .026), .022), .03) - .0022 * np.cos(q[:, 0] * 150 + 14 * q[:, 1]) * ss(-.03, .03, q[:, 1]), q[:, 1] - .040, .008))(loc(p)); ps = [part(f, c - .12, c + .12, .0050, 620, half=False, mode='hand', pat=P['hemp'], zone2=1, gloss=.04)]
    for sg, L in ((1, .125), (-1, .100)): u = np.linspace(0, np.pi, 15); q = np.stack([sg * .012 + .050 * np.cos(u) * (1 - .25 * np.sin(u)), .024 + L * np.sin(u) ** .8, sg * .010 * np.sin(u) + 0 * u], 1); ps.append(EX.handcord((c, B, loc, wd), q, .0125, .0060, pat=P['hemp'], zone2=1, gloss=.04))
    return ps, None
EXTRA.update({'knot-bag': EXTRA.get('top-handle-bag', {})})
@garment('tiny-bag', 8)
def g():
    at = c, B, loc, wd = EX.placed((.110, .545, .070), 40); f = lambda p: box(loc(p), V(0, 0, .012), (.034, .026, .0135), .012); fl = EX.flapon(f, loc, lambda q: .004 + 6 * q[:, 0] ** 2, front=.0); lt = dict(pat=P['leather'], gloss=.6); n = 45; u = np.linspace(0, np.pi, 11); out = lambda ps: [EX.out2(k) for k in ps]
    ch = [EX.ball(wd(V(-.044, .006 - .009 * k, .020 + .002 * k)), .0050, 0, zone=(1, GOLD)[k % 2], **EX.hips) for k in range(5)] + [EX.slab(EX.pts2('heart', 18) * .0135, wd(V(-.044, -.049, .030)), B, .0050, .6, zone=1, gloss=.5, **EX.hips)]
    return [EX.across(np.where(np.arange(n) % 2, .0040, .0026), .0034, n, .03, zone=GOLD, gloss=.8), part(f, c - .08, c + .08, .0036, 380, **EX.bg, **lt), part(fl, c - .08, c + .08, .0034, 240, tint=.92, **EX.bg, **lt), EX.cord(at, np.stack([.020 * np.cos(u), .024 + .026 * np.sin(u), .012 + 0 * u], 1), .0034, .0034, zone=GOLD, gloss=.8), *out([EX.ball(wd(V(0, .002, .0305)), V(.0060, .0060, .0035), 1, B, zone=GOLD, **EX.hips), *ch])], None
@garment('silk-knot-charm', 8)
def g():
    # a norigae: a jade ring and a silk knot with a long tassel, worn on the ribbon of a hanbok
    c = V(.040, .720, .158); B = np.eye(3); kw = dict(mode='coat', loose=SW(.72, .40, .22)); a = np.linspace(0, 2 * np.pi, 21)[:-1]; z = lambda y: V(.040, y, .158 + .16 * (.72 - y)); ps = [ribbon([V(.018, .772, .142), V(.034, .765, .149), z(.742)], .0030, .0030, 5, zone=1, floor=.65, **kw), EX.ball(z(.742), V(.0085, .0065, .0060), 1, zone=1, gloss=.2, **kw), dict(ribbon(np.stack([.040 + .0165 * np.sin(a), .716 + .0165 * np.cos(a), np.full(20, z(.716)[2])], 1), .0062, .0058, 7, closed=True, zone=0, gloss=.7, floor=.6, **kw))]
    for s in (1, -1): u = np.linspace(0, 2 * np.pi, 17); ps.append(ribbon(np.stack([.040 + s * (.013 - .013 * np.cos(u)), .682 + .009 * np.sin(u), np.full(17, z(.682)[2])], 1), .0030, .0030, 5, zone=1, floor=.65, **kw))
    ps.append(EX.ball(z(.682), V(.0080, .0100, .0065), 1, zone=1, gloss=.2, **kw)); ps.append(EX.ball(z(.664), V(.0085, .0060, .0080), 1, zone=GOLD, gloss=.6, **kw))
    for x in (-.006, 0, .006): ps.append(ribbon([z(.664) + V(x * .5, 0, 0), z(.61) + V(x, 0, 0), z(.535) + V(x * 1.5, 0, 0)], [.0040, .0050, .0058], [.0040, .0050, .0058], 6, zone=1, tint=1 - .05 * (x == 0), floor=.55, **kw))
    return [dict(p, lift=0) for p in ps], None

# ---------- the streets ----------
@garment('deep-bucket-hat', 9, hat(1.045, Nk, Wk))
def g():
    T_ = rot([1, 0, 0], -15); loc = lambda q: (q - HO) @ T_ + HO; crown = [(.02, .220, .218, -.014), (.10, .209, .207, -.014), (.18, .188, .186, -.014), (.235, .150, .148, -.014)]; c = lambda q: smax(smax(tube(q, crown, 2.), q[:, 1] - .238, .060), .030 - q[:, 1], .004); y_ = lambda r: .072 - 1.15 * (r - .205); far = lambda q: np.hypot(q[:, 0], q[:, 2] + .014)
    brim = lambda q: (lambda r: smax(smax(np.abs(q[:, 1] - y_(r)) * .62 - .0060, r - .256, .006), .196 - r, .004))(far(q)); L = lambda f: H(lambda q: f(loc(q))); st = lambda v, n: 1 - .10 * (np.sin(np.hypot(v[:, 0], v[:, 2]) * 700) > .80)
    lab = EX.on((.55, .50, .66), 1.16); return [CL.part(L(c), HLO(-.02), HHI(.30), .0068, 760, mode='head', pat=P['corduroy'], tint=st), CL.part(L(brim), HLO(-.14, .33), HHI(.16, .33), .0060, 780, mode='head', pat=P['corduroy'], tint=st)], None
def widelegs(top=.600): return LG.leggy([V(.075, .480, -.002), V(.1040, .300, .003), V(.1150, .030, .004)], [.0770, .0930, .1130], .014, .0150, top, .014, .045)
@garment('wide-pleat-trousers', 3)
def g():
    f0 = widelegs(.606); xs = ((.046, .10), (.086, .17)); pl = lambda p: sum(np.exp(-((mir(p)[:, 0] - a - b * (.59 - p[:, 1])) / .0052) ** 2) for a, b in xs) * ss(.625, .560, p[:, 1]) * (p[:, 2] > -.02); f = lambda p: f0(p) + -.0042 * pl(p) - .0040 * np.cos(7 * np.arctan2(mir(p)[:, 0] - .110, p[:, 2])) * ss(.42, .06, p[:, 1])
    w, wf = waist(.602, .0155, .0220); k = onto(wf, [[.052, .602, 0]])[0]; s = dict(mode='hips', tint=.94); ti = [ribbon(settle(wf, np.array([[.052, .604, .12], [.030, .607, .12], [0, .604, .13], [-.040, .600, .12]]), .002), .0075, .0036, 6, floor=.55, up=lambda p: grad(wf, p), **s), EX.ball(k + V(0, 0, .006), V(.0105, .0120, .0075), 1, gloss=.05, **s)] + [ribbon([k + V(0, 0, .006), k + V(a * .4, -.05, .014), k + V(a, -L, .022)], [.0065, .0085, .0095], .0028, 6, floor=.5, up=lambda p: V(0, 0, 1.), mode='skirt', tint=.94) for a, L in ((.012, .125), (-.010, .100))]
    return [part(f, [0, .0, -.23], [.28, .66, .23], .0050, 2000, tint=lambda v, n: 1 - .17 * pl(v)), w, LG.hemmed(f, .034, .115, .010)] + ti, LG.long(f, wf)
@garment('skirt-over-trousers', 3)
def g():
    f0 = widelegs(.590); f = lambda p: f0(p) - .0030 * np.cos(6 * np.arctan2(mir(p)[:, 0] - .110, p[:, 2])) * ss(.36, .06, p[:, 1]) + folds(p, V(.112, .085, .03), V(.1, 1, .1), .0046, 80, .075); S_ = [(.340, .214, .194, 0), (.42, .190, .168, 0), (.52, .1500, .1200, 0), (.58, .1290, .1000, 0), (.62, .1230, .0940, 0)]; n = 22; sw = lambda p: LG.ang(p) * n; pl = lambda p: np.sin(sw(p) + .55 * np.sin(sw(p))); sk = lambda p: tube(p, S_, 2.05) - .0068 * pl(p) * ss(.60, .46, p[:, 1]); g_ = lambda p: smax(smax(smax(sk(p), .345 - p[:, 1], .003), p[:, 1] - .600, .004), -smax(sk(p) + .010, p[:, 1] - .44, .004), .003)
    w, wf = waist(.594, .0165, .0190, zone=1); mv = dict(mode='skirt', loose=lambda v, n: ss(.5, .34, v[:, 1]) * .35); return [part(f, [0, .0, -.23], [.28, .52, .23], .0052, 1400), LG.hemmed(f, .034, .115, .010), part(g_, [0, .32, -.24], [.25, .64, .24], .0046, 2600, zone=1, tint=lambda v, n: 1 - .16 * ss(-.2, -1, pl(v)), **mv), w, LG.belt(.594, .0215, .0085, zone=2, gloss=.5)[0], LG.frame(wf, .594, .0135, .0115, SILVER, .008)], LG.long(ALL(f, g_), wf)
@garment('tech-trousers', 3)
def g():
    f0 = LG.leggy([V(.078, .478, -.002), V(.1030, .340, .004), V(.1060, .220, .004), V(.0985, .098, -.006)], [.0790, .0830, .0780, .0600], .088, .0200, .594, .016, .042); se = lambda p, y, s: np.exp(-((p[:, 1] - y - s * (mir(p)[:, 0] - .10)) / .0036) ** 2) * (p[:, 2] > -.01); f = lambda p: f0(p) + LG.creased(((.105, .135, .02), (.1, 1, 0), .0052, 84, .065), ((.06, .44, .08), (.7, 1, 0), .0030, 60, .06), ((.11, .22, -.05), (-.2, 1, 0), .0040, 70, .06))(p) + .0036 * (se(p, .330, .55) + se(p, .255, -.45))
    w, wf = waist(.590, .0170, .0190, zone=1); pk = LG.side(f0, .385, .043, .036, .012); fl = LG.side(f0, .420, .014, .038, .0155); cu, _ = band(V(.0985, .094, -.007), V(0, 1, 0), .0570, .0610, .0140, 22, rows=3, zone=1); kw = dict(gloss=.14); st = []
    for y in (.452, .318): q = settle(f0, np.stack([.105 + .10 * np.sin(np.linspace(-.6, 2.7, 15)), np.full(15, y), .10 * np.cos(np.linspace(-.6, 2.7, 15))], 1), .0025); st.append(ribbon(q, .0060, .0030, 6, up=lambda p: grad(f0, p), half=True, zone=1, floor=.6, mode='body'))
    bk = LG.dangle if hasattr(LG, 'dangle') else None; bu = [dict(bead(onto(lambda p: f0(p) - .003, [[.128, y, 0]])[0], .0068, 0, half=True, mode='body', zone=SILVER)) for y in (.452, .318)]
    return [part(f, LEGLO, [.29, .66, .20], .0050, 1700, **kw), w, cu, part(pk, [.08, .32, -.07], [.24, .45, .07], .0044, 320, tint=.93, **kw), part(fl, [.08, .38, -.07], [.24, .45, .07], .0042, 220, tint=.86, **kw)] + st + bu + LG.strings(wf, zone=SILVER), lambda p: smax(ALL(f, wf)(p), .090 - p[:, 1], .003)
def flatzip(raw, x, y0, y1, zone=SILVER, lift=.004): return [curve(raw, [(x, v) for v in np.linspace(y0, y1, 6)], .0052, .0034, lift=lift, zone=DARK, gloss=.1), curve(raw, [(x, v) for v in np.linspace(y0, y1, 6)], .0026, .0030, lift=lift + .003, zone=zone, gloss=.8)]
@garment('cropped-jacket', 7)
def g():
    PP = fit(.036, (.60, .172, .138, 0), (.66, .170, .136, 0), (.72, .164, .130, 0), (.79, .158, .127, 0), (.86, .150, .118, 0)); t = topf(PP, [(-.03, .070), (.10, .078), (.24, .076), (.355, .068)], .350, .622, None, .034); raw = lambda p: t.raw(p) + arms(p, 1.1); gap = opening(.012, .050, .66, .94); hole = lambda p: np.minimum(gap(p), neck(p, .064, 1.0, .0, .060, .062)); f = lambda p: smax(smax(raw(p), np.where(mir(p)[:, 0] > .225, -9, .622 - p[:, 1]), .006), -hole(p), .008); lt = dict(pat=P['leather'], gloss=.3)
    y = np.linspace(.630, .925, 13); zp = edges(raw, gap, [(.012 + .050 * ss(.66, .94, v), v, .13) for v in y], .0060, .0050, zone=SILVER, gloss=.7, tidy=3); co = collar(t.raw, [(.050, .905, .1), (.086, .872, .1), (.114, .900, .08), (.112, .940, .02), (.100, .952, -.035), (.070, .945, -.085), (0, .935, -.108)], ((.048, .908, .1), (.056, .945, .05), (.064, .972, -.010), (.046, .982, -.060), (0, .984, -.074)), .014, .010, **lt); pk = [panel(t.raw, [(.066, .775), (.124, .775), (.124, .752), (.095, .744), (.066, .752)], .0072, .011, tint=.93, **lt)]; pb = [patch(raw, 'pocket', (.095, .722), (.030, .034), .0050, 18, half=True, tint=.97, **lt)]
    hb = NT.hemband(t.raw, gap, .634, .0125, tint=.94, **lt); cu, cf = cuff(.350, .0640, .0140, pat=P['leather'], gloss=.3, puff=.004, tint=.94); return [part(f, [0, .59, -.22], TOPHI, .0054, 2000, **lt), zp, co, hb, cu] + pk + pb + [dict(b, half=True) for b in buttons(lambda p: t.raw(p) - .007, [.757], .095, .0075, SILVER)], peek(ALL(f, cf), .640)
@garment('tech-shell', 7)
def g():
    PP = fit(.036, (.40, .186, .156, 0), (.50, .180, .148, 0), (.58, .174, .139, 0), (.65, .168, .133, 0), (.72, .162, .128, 0), (.79, .158, .127, 0), (.86, .150, .118, 0)); t = topf(PP, [(-.03, .070), (.10, .076), (.24, .074), (.355, .064)], .352, .425, None, .034); raw = lambda p: t.raw(p) + arms(p, 1.2) + folds(p, V(.12, .50, .08), V(.4, 1, 0), .0036, 60, .07); hole = lambda p: neck(p, .062, 1.0, .0, .056, .062); xs = lambda y: .030 + .28 * np.clip(y - .80, 0, 1); f = lambda p: smax(smax(smax(raw(p), .425 + .018 * ss(-.05, .08, p[:, 2]) - p[:, 1], .006), p[:, 1] - 1.0, .003), -hole(p), .008); sh = dict(gloss=.18); mv = dict(mode='coat', loose=SW(.52, .42, .10))
    yo = lambda p: .858 - .35 * np.maximum(0, np.abs(p[:, 0]) - .10) - .05 * ss(.02, -.05, p[:, 2]); up = lambda p: smax(np.abs(raw(p) - .0006) - .0042, np.maximum(yo(p) - p[:, 1], -hole(p)), .003); up2 = lambda p: smax(up(p), along(p) - .13, .003)
    z_ = [(xs(v), v) for v in np.linspace(.445, .925, 12)]; zz = [curve(raw, z_, .0095, .0040, lift=.003, zone=1, n=30, **{}), curve(raw, z_, .0030, .0032, lift=.0070, zone=2, n=30, gloss=.5)]; cl = lambda p: smax(smax(torus(p, V(0, .982, -.012), (0, 1, .15), .070, .0125, 2.6), np.abs(p[:, 1] - .984 + .15 * p[:, 2]) - .034, .006), -cap(p, V(0, .88, -.012), V(0, 1.12, -.012), .058), .005)
    st = line(raw, [V(-.15, .800, .04), V(-.10, .792, .12), V(0, .786, .13), V(.10, .792, .12), V(.15, .800, .04)], .0085, .0036, .0060, 26, zone=1, floor=.6); bz = onto(raw, [[-.052, .788, 0]])[0]; bu = part(lambda p: box(p, bz + V(0, 0, .011), (.017, .0125, .0055), .004), bz - .03, bz + .035, .0032, 160, half=False, zone=DARK, gloss=.4); pk = [curve(raw, [(-.070, .610), (-.128, .640)], .0095, .0040, lift=.003, zone=1), curve(raw, [(-.072, .612), (-.126, .639)], .0028, .0030, lift=.0068, zone=2), curve(raw, [(.078, .610), (.134, .640)], .0095, .0040, lift=.003, zone=1), curve(raw, [(.080, .612), (.132, .639)], .0028, .0030, lift=.0068, zone=2)]
    cu, cf = cuff(.352, .0590, .0170, zone=1, pat=0, puff=.004, gloss=.15); return [part(f, [0, .40, -.23], TOPHI, .0054, 2100, **sh, **mv), part(up2, [0, .74, -.20], [.40, 1.03, .20], .0046, 900, zone=1, **sh), part(cl, [0, .93, -.12], [.12, 1.05, .10], .0044, 460, zone=1, **sh), *zz, st, bu, *pk, cu], peek(ALL(f, cf), .470)
@garment('silk-bomber', 7)
def g():
    PP = fit(.040, (.52, .166, .134, 0), (.56, .176, .144, 0), (.62, .176, .141, 0), (.68, .170, .134, 0), (.74, .164, .130, 0), (.79, .160, .128, 0), (.86, .152, .120, 0)); t = topf(PP, [(-.03, .070), (.10, .080), (.24, .084), (.32, .078), (.36, .056)], .356, .565, None, .034); gap = opening(.022, .040, .66, .96); hole = lambda p: np.minimum(gap(p), neck(p, .064, 1.0, .0, .060, .062)); raw = lambda p: t.raw(p) + folds(p, V(.25, .74, .03), V(.6, 1, 0), .0044, 62, .08) + folds(p, V(.33, .665, .0), V(.5, -1, 0), .0040, 85, .06) + crumple(p) * .6; f = lambda p: smax(smax(raw(p), .565 - p[:, 1], .008), -hole(p), .008)
    cutl = lambda p: mir(p)[:, 0] - .118 - .55 * (.93 - p[:, 1]) * (p[:, 1] > .80) - .0715 * (p[:, 1] <= .80) + 9 * (p[:, 1] < .60) * 0; body = lambda p: smax(f(p), cutl(p), .002); slv = lambda p: smax(f(p), -cutl(p), .002); sa = dict(gloss=.2, soft=1); h0 = band(V(0, .568, 0), V(0, 1, 0), .162, .132, .025, 38)[1]; hem = lambda p: smax(h0(p) - .003, -gap(p), .005); r_ = dict(pat=P['rib'], zone=1)
    y = np.linspace(.555, .925, 14); zp = edges(raw, gap, [(.022 + .040 * ss(.66, .96, v), v, .13) for v in y], .0052, .0042, zone=GOLD, gloss=.8, tidy=3); c0 = lambda p: smax(smax(torus(p, V(0, .972, -.012), (0, 1, .16), .076, .013, 1.9), -smax(np.abs(p[:, 0]) - .042, -p[:, 2], .004), .006), -cap(p, V(0, .9, -.012), V(0, 1.1, -.012), .062), .005); cp, cf = cuff(.370, .0490, .026, zone=1)
    return [part(body, [0, .53, -.22], [.24, 1.03, .22], .0052, 1500, pat=P['blossom'], zone2=3, **sa), part(slv, [.10, .50, -.20], TOPHI, .0052, 1000, zone=2, pat=P['satin'], **sa), part(hem, [0, .53, -.18], [.20, .61, .18], .0044, 420, **r_), zp, part(c0, [0, .93, -.12], [.12, 1.02, .10], .0046, 420, **r_), cp], peek(ALL(f, hem, cf), .575)
@garment('boxy-cable-vest', 5)
def g():
    v_ = vee(.815, .42); PV = fit(.028, (.50, .152, .124, 0), (.58, .150, .120, 0), (.65, .142, .112, 0), (.72, .138, .108, 0), (.79, .138, .110, 0), (.86, .134, .104, 0)); b = topf(PV, None, 0, .540, None); lim = lambda p: .146 - .008 * ss(.84, .92, p[:, 1]); raw = lambda p: smin(b.raw(p), skin(p) - .020 - .009 * ss(.91, .95, p[:, 1]) * ss(.0, -.03, p[:, 2]), .01); hem = lambda p: .532 + .022 * (p[:, 2] > -.004)
    vest = lambda p: smax(smax(smax(smax(raw(p) + crumple(p) * .5, p[:, 1] - .99, .003), hem(p) - p[:, 1], .005), -v_(p), .006), np.abs(p[:, 0]) - lim(p), .008); s0 = topf(fit(.006), [(-.03, .053), (.12, .066), (.26, .068), (.35, .046)], .352, .40, TNK, .02); s1 = lambda p: s0(p) + folds(p, V(.225, .80, .03), V(.6, 1, 0), .0030, 72, .06); sh = lambda p: smax(s1(p) + .014 * ss(-.001, -.010, vest(p)), .775 + .062 * ss(.085, .105, np.abs(p[:, 0])) - p[:, 1] - 9 * (np.abs(p[:, 0]) > .145), .004); cp, cf = cuffs(.360, .042, .019, zone=1); kn = dict(pat=P['cable'], gloss=.0)
    return still([part(vest, TOPLO, TOPHI, .0048, 1600, **kn), armholes(raw, lim, (.135, .890, 0), .066, .070, w=.0085, pat=P['rib'])]) + [part(sh, TOPLO, TOPHI, .0050, 850, zone=1), LG.belt(.5, 0, 0) if False else rim(raw, .562, .012, .003, pat=P['rib']), cp, bind(raw, v_, vline(.815, .42), .0080, .0060, False, pat=P['rib'])], peek(ALL(vest, lambda p: smax(s1(p), .775 + .062 * ss(.085, .105, np.abs(p[:, 0])) - p[:, 1] - 9 * (np.abs(p[:, 0]) > .145), .004), cf), .565)
@garment('platform-loafers', 2)
def g():
    S, back = LG.last(1.15); lift = V(0, .014, 0); up0 = lambda q: smin(foot(q - lift), smax(foot(q), q[:, 1] - .05, .01), .01); lim = lambda q: .070 + .036 * ss(.004, .034, q[:, 2]) + .012 * ss(-.030, -.060, q[:, 2]); up = lambda q: smax(smax(up0(q), .034 - q[:, 1], .004), q[:, 1] - lim(q), .005); u = lambda q: np.hypot(q[:, 0] / .030, (q[:, 2] - .052) / .056) - 1; ridge = lambda q: smax(np.abs(up(q) - .0012) - .0022, np.maximum(np.abs(u(q)) * .035 - .0026, np.maximum(.046 - q[:, 2], .058 - q[:, 1])), .002); st = lambda q: smax(np.abs(up(q) - .0025) - .0035, np.maximum(np.abs(q[:, 2] - .044) - .0105, .044 - q[:, 1]), .003); lt = dict(pat=P['leather'], gloss=.7)
    so, sf = LG.lugsole(S, .044, .004, DARK, .012); x = np.linspace(-.018, .018, 7); bar = ribbon(back(onto(up, np.stack([x, x * 0, np.full(7, .044)], 1), 1, .16, .0070)), .0032, .0032, 6, half=True, mode='foot', zone=GOLD, gloss=.9); hb = [dict(ribbon(back(onto(up, np.stack([sg * .017 + .0065 * np.cos(np.linspace(0, 6.28, 10)[:-1]), np.zeros(9), .044 + .0085 * np.sin(np.linspace(0, 6.28, 10)[:-1])], 1), 1, .16, .0066)), .0022, .0022, 5, closed=True, half=True, mode='foot', zone=GOLD, gloss=.9)) for sg in (1, -1)]
    sk, skf = MO.sock(S, .138); return [part(S(up), LG.SLO3, LG.SHI3, .0044, 700, **FT, **lt), part(S(ridge), LG.SLO3, LG.SHI3, .0034, 260, tint=.90, **FT, **lt), part(S(st), LG.SLO3, LG.SHI3, .0036, 260, **FT, **lt), bar, *hb, so] + sk, lambda p: np.minimum(np.minimum(S(up)(p), skf(p)), np.minimum(sf(p), S(lambda q: smax(foot(q - lift), q[:, 1] - .12, .004))(p)))
@garment('split-toe-boots', 2)
def g():
    lf = .012; so, f = tabi(S1, lf, .185, 0); f1 = lambda q: f(q) - .0035; o = lambda q, e=0.: LG.BO(q, .0015 + e); sole_ = lambda q: smax(smax(smax(o(q), q[:, 1] - .0150, .003), -q[:, 1], .002), -smax(np.abs(q[:, 0] + .0140) - .0016, .098 - q[:, 2], .002), .002); hl = lambda q: smax(smax(np.abs(q[:, 0]) - .0255, np.abs(q[:, 2] + .030) - .0230, .010), np.maximum(-q[:, 1], q[:, 1] - .030), .003); lt = dict(pat=P['leather'], gloss=.45)
    hooks = [EX.ball(B1(np.array([[-.0375, y, -.012 - .10 * (y - .1)]]))[0], V(.0030, .0062, .0055), 0, half=True, zone=GOLD, mode=bootw) for y in (.092, .114, .136, .158)]; return [part(S1(f1), LG.SLO3, V(.19, .21, .18), .0042, 1150, mode=bootw, **lt), part(S1(sole_), LG.SLO3, LG.SHI3, .0034, 520, zone=1, floor=.5, gloss=.2, **FT), part(S1(hl), LG.SLO3, V(.18, .06, .05), .0036, 220, zone=1, floor=.5, gloss=.2, **FT)] + hooks, S1(lambda q: np.minimum(f1(q), TOES(q)))
@garment('wrap-hanbok-dress', 5)
def g():
    S_ = [(.300, .236, .218, 0), (.40, .204, .186, 0), (.50, .1620, .1370, 0), (.60, .1260, .1010, 0), (.68, .1130, .0900, .001), (.74, .1110, .0890, .002)]; n = 20; sw = lambda p: LG.ang(p) * n; pl = lambda p: np.sin(sw(p) + .55 * np.sin(sw(p))); sk0 = lambda p: tube(p, S_, 2.05) - .0075 * pl(p) * ss(.70, .50, p[:, 1]); sk = lambda p: smax(smax(sk0(p), .302 - p[:, 1], .004), p[:, 1] - .735, .004); mv = dict(mode='coat', loose=SW(.60, .30, .30))
    PP = fit(.0125, (.66, .118, .094, .001), (.72, .1150, .0920, .002)); t = topf(PP, [(-.03, .056), (.06, .058), (.16, .066), (.215, .068)], .205, .3, None, .028); raw = t.raw; low = .862; ed = lambda p: p[:, 0] + .024; hole = lambda p: smin(neck(p, .062, 1.0, .002, .064, .064), smax(smax(np.abs(p[:, 0]) - .60 * (p[:, 1] - low), .01 - p[:, 2], .004), .80 - p[:, 1], .004), .004); f = lambda p: smax(smax(smax(stepped(lambda p: raw(p) + crumple(p) * .5, ed, .0030)(p), .700 - p[:, 1], .004), p[:, 1] - 1.0, .003), -hole(p), .006); sa = dict(pat=P['linen'], gloss=.02)
    git = [(0, .966, -.074), (.044, .972, -.058), (.062, .972, -.020), (.064, .958, .020), (.048, .925, .055), (.010, .858, .10)]; m = V(-1, 1, 1); co = [line(raw, [V(*q) * m for q in git[:5]] + [V(-.016, .870, .11), V(.004, .846, .11)], .0110, .0042, .0050, 22, zone=2, tint=.97, gloss=.05), line(raw, [V(*q) for q in git] + [V(-.034, .790, .12), V(-.070, .720, .10)], .0112, .0042, .0080, 36, zone=2, gloss=.05)]
    sf = lambda p: tube(p, S_, 2.05) - .004; a = np.linspace(0, 2 * np.pi, 44, endpoint=False); w = ribbon(settle(sf, np.stack([.12 * np.sin(a), .708 + 0 * a, .10 * np.cos(a)], 1), .001), .0125, .0070, 7, closed=True, up=lambda p: grad(sf, p), zone=2, gloss=.05, floor=.5); kn = onto(sf, [[-.050, .708, 0]])[0] + V(0, 0, .010); tie = dict(zone=2, gloss=.05, floor=.6); lp = kn + np.array([[0, 0, 0], [.026, .014, .002], [.056, .013, .003], [.070, 0, .002], [.052, -.010, .002], [.022, -.008, .001], [0, 0, 0]]); u = np.linspace(0, 6, 20); lp = gaussian_filter1d(np.stack([np.interp(u, np.arange(7), lp[:, i]) for i in range(3)], 1), 1., axis=0, mode='nearest')
    ps = [ribbon(lp, .0090, .0030, 6, up=lambda p: V(0, .3, 1), **tie), EX.ball(kn, V(.0105, .0115, .0080), 1, zone=2, gloss=.05)] + [line(sk0, [kn, V(-.052 + x * .4, .62, .13), V(-.056 + x, .5, .17), V(-.058 + x * 1.5, L, .20)], [.0085, .0110, .0120, .0125], .0028, .0060, 20, mode='coat', loose=SW(.66, .38, .30), **tie) for x, L in ((.016, .44), (-.010, .48))]; cu, cf = cuff(.200, .0665, .0085, zone=2, pat=0, puff=.003)
    return [part(sk, [0, .28, -.26], [.27, .76, .26], .0054, 2100, tint=lambda v, n: 1 - .15 * ss(-.2, -1, pl(v)) * ss(.70, .60, v[:, 1]), gloss=.06, **mv), part(f, [-.42, .66, -.18], [.42, 1.04, .18], .0050, 1700, half=False, zone=1, **sa), w, cu, *co, *ps], ALL(f, sk, PIT)
EXTRA.update({'wrap-hanbok-dress': dict(bulk=.012), 'silk-bomber': EXTRA.get('bomber-jacket', {}), 'cropped-jacket': dict(bulk=.026, sleeve=.35), 'tech-shell': dict(bulk=.030, sleeve=.35), 'tiny-bag': dict(hold=[.09, .54, .080], bulk=.012)})
