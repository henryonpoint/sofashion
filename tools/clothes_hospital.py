"""Clothes for a doctor: scrubs, a tailored white coat, soft shoes, a stethoscope, a cap and a badge. Same tools as clothes.py. Names, prices and colors: src/data/clothes-hospital.json.
usage: python3 tools/clothes.py [id …], then the same with FINE=1."""
from clothes_new_tops import *
import doll
import clothes_new_legs as LG, clothes_new_extras as EX

def around_(f, off, th, region, k=.003): return lambda p: smax(np.abs(f(p) - off) - th, region(p), k)
def scrubs(PP, y0, slope, hem, sl=((-.03, .060), (.10, .067), (.17, .069))):
    """A top with an open V at the neck, edged in the second color."""
    nk = (.062, 1.0, .010, .060, .062); t = topf(PP, list(sl), .170, .3, nk, .030)
    vn = lambda p: smax(smax(np.abs(p[:, 0]) - slope * np.clip(p[:, 1] - y0, 0, 1), .02 - p[:, 2], .004), y0 - p[:, 1], .004); op = lambda p: smin(neck(p, *nk), vn(p), .010)
    f = lambda p: smax(smax(t(p) + crumple(p) * .7, -op(p), .006), hem - p[:, 1], .006); ed = around_(t.raw, .0022, .0036, lambda p: np.abs(op(p) - .0072) - .0072); return t, f, ed
def edge(ed, faces=620): return part(ed, [0, .74, -.16], [.16, 1.06, .18], .0046, faces, zone=1, floor=.6)
@garment('scrub-top', 5)
def g():      # roomy and straight, a pocket with a heart on it
    PP = fit(.022, (.48, .150, .121, 0), (.55, .146, .116, 0), (.65, .140, .109, 0), (.72, .138, .107, 0), (.79, .138, .108, 0), (.86, .137, .105, 0)); t, f, ed = scrubs(PP, .855, .46, .500)
    pk = patch(t.raw, 'pocket', (.066, .790), (.029, .031), .0050, 20, tint=.96)
    return [light(part(f, TOPLO, TOPHI, .0050, 1600), .500), edge(ed), rim(t.raw, .503, .010), cuff(.167, .0708, .0105, pat=0, puff=.0025)[0], pk, patch(lambda p: t.raw(p) - .0050, 'heart', (.066, .796), .0115, .0030, 18, zone=1)], f
@garment('wrap-scrub-top', 5)
def g():      # follows her waist, crosses over and ties at the side
    PP = fit(.013, (.48, .142, .115, 0), (.55, .135, .107, 0), (.60, .127, .099, 0), (.65, .123, .095, .001), (.72, .126, .099, .001), (.79, .131, .104, .001), (.86, .133, .102, 0)); t, f, ed = scrubs(PP, .838, .40, .505, ((-.03, .058), (.10, .064), (.17, .066)))
    a = np.linspace(0, 1, 9); lap = [(-.002 + .112 * u ** .9, .838 - .218 * u) for u in a]; w = curve(t.raw, lap, .0052, .0040, n=16, lift=.0016, zone=1, half=False); z = onto(t.raw, [[lap[-1][0], lap[-1][1], 0]])[0]
    return [light(part(f, TOPLO, TOPHI, .0050, 1500), .505), edge(ed), w, cuff(.167, .0680, .0105, pat=0, zone=1, puff=.0025)[0], bow(z + V(.004, 0, .010), .040, (.55, .05, 1), faces=260, zone=1), rim(t.raw, .508, .010)], f
def thigh(f, x, y, w, h, **kw):
    """A pocket on the outside of her leg."""
    a = part(lambda p: smax(np.abs(f(p) - .0035) - .0042, np.maximum(np.maximum(np.abs(p[:, 2] - x) - w, .115 - p[:, 0]), np.abs(p[:, 1] - y) - h), .004), [.09, y - h - .02, -.10], [.22, y + h + .02, .12], .0042, 260, tint=.96, **kw); b = part(lambda p: smax(np.abs(f(p) - .0065) - .0036, np.maximum(np.maximum(np.abs(p[:, 2] - x) - w - .002, .115 - p[:, 0]), np.abs(p[:, 1] - y - h + .010) - .013), .004), [.09, y, -.10], [.22, y + h + .03, .12], .0040, 180, **{**kw, 'zone': 1}); return [a, b]
@garment('scrub-trousers', 3)
def g():      # straight and easy, a drawstring and a pocket on the leg
    f1 = trousers([V(.0765, .480, -.002), V(.0965, .300, .004), V(.1045, .070, -.003)], [.0735, .0680, .0650], .062); f = drape(lambda p: f1(p) + folds(p, V(.1, .10, 0), V(.1, 1, 0), .0022, 70, .05), .009, .080, .040); w, wf = waist(.588, .0145, .0170)
    return [part(f, LEGLO, LEGHI, .0050, 1500), w, LG.hemmed(f, .074, .1035, .0100), *thigh(f1, .004, .345, .036, .046)] + LG.strings(wf), ALL(f, wf)
@garment('scrub-joggers', 3)
def g():      # narrow at the ankle, with a stripe down the side
    f0 = trousers([V(.074, .480, -.002), V(.092, .300, .006), V(.098, .125, 0)], [.0705, .0590, .0480], .118); f = lambda p: f0(p) + folds(p, V(.098, .155, 0), V(.1, 1, 0), .0030, 80, .07); w, wf = waist(.588, .0140, .0170, pat=P['rib']); a, af = band(V(.098, .118, -.002), V(0, 1, 0), .0420, .0440, .0180, 20, rows=3)
    st = around_(f, .001, .0034, lambda p: smax(np.abs(p[:, 2]) - .0075, .11 - p[:, 0] * 1.05 - .02 * ss(.3, .1, p[:, 1]), .003)); return [part(f, LEGLO, LEGHI, .0050, 1300), part(st, [.08, .13, -.03], [.19, .58, .03], .0036, 260, zone=1), w, a] + LG.strings(wf), ALL(f, wf, af)
@garment('doctor-coat', 7)
def g():      # cut like a good blazer and long to the knee, with a pen in the pocket
    PP = fit(.028, (.24, .205, .178, 0), (.32, .191, .164, 0), (.42, .174, .145, 0), (.52, .157, .127, 0), (.58, .148, .118, 0), (.65, .1415, .1115, 0), (.72, .142, .111, 0), (.79, .1445, .1145, 0), (.86, .144, .110, 0), (.91, .128, .097, -.004)); t = topf(PP, [(-.03, .068), (.10, .0645), (.28, .0595), (.37, .0560)], .366, .245, None, .026); raw = lambda p: t.raw(p) + crumple(p) * .5; Y = .700
    nk = (.064, 1.0, .0, .085, .062); gap = lambda p: smax(smax(np.abs(p[:, 0]) - .30 * np.clip(p[:, 1] - Y, 0, 1) - .30 * np.clip(.585 - p[:, 1], 0, 1) ** 1.15, Y - p[:, 1] - 9 * (p[:, 1] < .585), .004), -p[:, 2] - .10 * ss(.52, .46, p[:, 1]), .006); vent = lambda p: smax(np.abs(p[:, 0]) - .16 * np.clip(.40 - p[:, 1], 0, 1), p[:, 2], .005)
    f = lambda p: smax(smax(raw(p) - .003 * waves(p, 8, 1, 0, .25, .5), .245 - p[:, 1], .006), -np.minimum(np.minimum(gap(p), vent(p)), neck(p, *nk)), .008) + GROOVE(p) * ((p[:, 1] < Y) & (p[:, 1] > .585))
    lap = panel(t.raw, [(.001, Y - .002), (.048, .768), (.101, .872), (.077, .884), (.105, .910), (.094, .936), (.064, .950), (.046, .860)], .0085); co = collar(t.raw, [(.058, .940, .1), (.079, .894, .1), (.099, .926, .06), (.106, .950, .02), (.100, .956, -.025), (.068, .950, -.080), (0, .940, -.104)], ((.054, .955, .05), (.058, .964, .030), (.062, .972, -.010), (.044, .978, -.058), (0, .980, -.072)), .011, .007)
    hip = [panel(raw, [(.066, .528), (.128, .528), (.128, .442), (.120, .434), (.074, .434), (.066, .442)], .0052, .009, tint=.975, **CO(.5, .4, .2)), panel(raw, [(.063, .536), (.131, .536), (.131, .518), (.063, .518)], .0085, .010, **CO(.5, .4, .2))]; ch = panel(t.raw, [(.066, .838), (.112, .838), (.112, .800), (.107, .795), (.071, .795), (.066, .800)], .0050, .009, half=True, tint=.975)
    pen = [curve(lambda p: t.raw(p) - .0055, [(x, .826), (x, .856)], .0034, .0034, n=6, zone=k) for x, k in ((.079, 1), (.090, GOLD))]; be = curve(raw, [(-.075, .612), (0, .606), (.075, .612)], .0110, .0040, back=True, n=14, tint=.97, half=False); cu, cf = cuff(.360, .0560, .006, pat=0, puff=.001)
    return [part(f, [0, .22, -.24], [.49, 1.06, .24], .0056, 2300, **CO(.50, .33, .30)), lap, co, *hip, ch, *pen, be, cu] + studs(raw, [(.012, y) for y in (.675, .612)], .0110, 1, n=12), ALL(f, cf)
@garment('cloud-sneakers', 2)
def g():      # soft knitted slip-ons on a thick light sole
    S, back, up, on = LG.trainer(1.18, .020, .006, .066, .001); col = on(lambda q: np.maximum(np.abs(q[:, 1] - .066 - .012 * ss(-.02, -.06, q[:, 2])) - .0085, q[:, 2] - .022), .0056); st = lambda p: outline(p, .0050); so = outsole(st, LG.plain(.034, .0010), back, WHITE, .008)
    strap = on(lambda q: np.abs(q[:, 2] - .036 - .5 * (q[:, 1] - .06)) - .0115, .0052); tab = S(lambda q: smax(cap(q, V(0, .070, -.066), V(0, .096, -.070), .0085), np.abs(q[:, 0]) - .0075, .003)); stripe = S(lambda q: smax(np.abs(outline(q, .0050)) - .0017, np.abs(q[:, 1] - .0230) - .0026, .0012)); FT = dict(mode='foot')
    return [part(S(up), LG.BL, LG.BH, .0044, 820, pat=P['knit'], **FT), part(S(col), LG.BL, LG.BH, .0038, 320, pat=P['rib'], tint=.95, **FT), part(S(strap), LG.BL, LG.BH, .0036, 260, zone=1, **FT), part(tab, LG.BL, LG.BH, .0034, 120, zone=1, **FT), part(stripe, LG.SLO3, LG.SHI3, .0032, 420, zone=1, **FT), so], lambda p: np.minimum(S(up)(p), S(lambda q: smax(outline(q, .005), q[:, 1] - .034, .004))(p))
over = lambda p: smin(torso(p), smax(np.linalg.norm(p - V(0, .955, -.014), axis=1) - .060, .90 - p[:, 1], .01), .02) - .031       # lies over scrubs and coat alike
def hang(pts, lift=.002):
    """Points around her neck and down her front. A point is (x, height) in front, or a full point behind."""
    return np.array([q if len(q) == 3 else onto(over, [[q[0], q[1], 0]], lift=lift)[0] for q in pts], float)
def smooth(q, n=40): from scipy.interpolate import splprep, splev; t, _ = splprep(np.asarray(q).T, s=2e-5); return np.stack(splev(np.linspace(0, 1, n * (2 if FINE else 1)), t), 1)
@garment('stethoscope', 8)
def g():
    tube_ = dict(gloss=.35, floor=.55, mode='chest'); back = [(.070, .962, .020), (.084, .982, -.030), (.052, .990, -.088), (0, .992, -.104), (-.052, .990, -.088), (-.084, .982, -.030), (-.070, .962, .020)]
    main = smooth(hang([(.064, .700), (.068, .745), (.072, .80), (.074, .86), (.072, .915), *back, (-.072, .915), (-.074, .86), (-.070, .800), (-.066, .770)]), 54); j = main[-1]
    ps = [ribbon(main, .0066, .0066, 7, **tube_)]
    for s, x in ((0, -.040), (1, -.092)): q = smooth(np.r_[[j], hang([(-.066 + (x + .066) * .5, .748), (x, .715), (x + (.006 if s else -.004), .675)])], 12); ps += [ribbon(q, .0040, .0040, 6, zone=SILVER, gloss=.9, floor=.55, mode='chest'), dict(ball(q[-1], V(.0085, .0100, .0085), 1, zone=DARK, half=False, mode='chest'), floor=.5)]
    c = hang([(.064, .684)], .006)[0]; disc = lambda r, d, z, k, g_: part(lambda p: smax(np.hypot(p[:, 0] - c[0], p[:, 1] - c[1]) - r, np.abs(p[:, 2] - c[2] - z) - d, .003), c - .035, c + .035, .0032, 240, half=False, zone=k, gloss=g_, floor=.6, mode='chest')
    return ps + [disc(.0205, .0055, .002, SILVER, .9), disc(.0150, .0030, .0085, 1, .4)], None
def ball(c, r, k=1, **kw): s = trimesh.creation.icosphere(k + FINE); n = np.array(s.vertices); return finish(np.asarray(c) + n * r, unit(n / r), np.array(s.faces), kw.pop('half', False), **kw)
@garment('hospital-badge', 8)
def g():      # a ribbon with a card: a picture of a face and a heart
    back = [(.066, .962, .016), (.080, .980, -.030), (.050, .988, -.086), (0, .990, -.100), (-.050, .988, -.086), (-.080, .980, -.030), (-.066, .962, .016)]; q = smooth(hang([(0, .722), (.022, .760), (.046, .82), (.062, .885), *back, (-.062, .885), (-.046, .82), (-.022, .760), (0, .722)]), 54)
    f2 = lambda p: over(p) - .0030; card = panel(f2, [(-.0270, .714), (.0270, .714), (.0270, .640), (-.0270, .640)], .0060, .010, half=False, zone=WHITE, gloss=.3, mode='chest'); up_ = lambda p: unit(p - V(0, p[:, 1].mean(), -.01) * V(1, 1, 1) if p.ndim > 1 else p)
    face = patch(lambda p: f2(p) - .0060, 'round', (0, .690), .0135, .0024, 16, zone=1, mode='chest'); h = patch(lambda p: f2(p) - .0060, 'heart', (0, .657), .0100, .0024, 18, zone=0, mode='chest'); clip = patch(f2, 'round', (0, .722), .0075, .0090, 10, zone=SILVER, gloss=.8, mode='chest'); return [ribbon(q, .0070, .0018, 5, up=lambda p: unit((p - V(0, 0, -.012)) * V(1, .25, 1)), floor=.55, mode='chest'), card, face, h, clip], None
Nc, Wc = tiltn(26, .030)
@garment('scrub-cap', 9, hat(.985, Nc, Wc))
def g():      # soft and gathered, with a band and a bow at the back
    d = lambda q: ell(q, HO + V(0, .006, -.012), HE * V(1.036, 1.052, 1.095)); ga = lambda q: .0050 * np.sin(np.arctan2(q[:, 0], q[:, 2] + .01) * 15) * ss(.115, .02, q @ Nc - Wc) * ss(.12, -.08, q[:, 2]); f = lambda q: smax(d(q) + ga(q), Wc - q @ Nc, .010); u = lambda q: ell(q, HO + V(0, 0, -.006), HE * V(1.048, 1.06, 1.095)); rm = lambda q: smax(np.abs(u(q)) - .0075, np.abs(q @ Nc - Wc - .012) - .0170, .007)
    rot_b = np.stack([V(-1., 0, 0), V(0, 1., 0), V(0, 0, -1.)], 1); k = scalp((0, .02, -1) , 1.14); return [doll.part(H(f), HLO(-.10, .34), HHI(.34, .34), .0064, 1050, mode='head', gloss=.03), doll.part(H(rm), HLO(-.14), HHI(.16), .0056, 560, zone=1, mode='head', gloss=.05), doll.part(lambda p: .075 * bowf((p - k) @ rot_b / .075), k - .085, k + .085, .0046, 320, half=False, mode='head', zone=1, floor=.45)], None
EXTRA.update({'scrub-top': dict(bulk=.012), 'wrap-scrub-top': dict(bulk=.006), 'doctor-coat': dict(bulk=.020, sleeve=.346)})
