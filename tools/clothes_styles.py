"""Style collections: rocker, modern chic, preppy, evening, boho and ballet. Same tools as clothes.py. Names, prices and colors: src/data/clothes-styles.json."""
from clothes import *
from clothes_more import *
import doll

# ---------- helpers (the first ones work like those in clothes_tops.py) ----------
def part(*a, **k):
    """The two halves overlap by a hair at the middle, so no gap opens there when she walks."""
    q = doll.part(*a, **k)
    if q['half']: q['v'][np.abs(q['v'][:, 0]) < 1e-6, 0] = -.0007
    return q
def poly(x, y, pts):
    """Distance to a flat outline with straight sides (negative inside)."""
    P_ = np.array(pts, float); d = np.full(len(x), 9.); s = np.ones(len(x)); j = len(P_) - 1
    for i in range(len(P_)):
        e = P_[j] - P_[i]; wx, wy = x - P_[i, 0], y - P_[i, 1]; h = np.clip((wx * e[0] + wy * e[1]) / (e @ e), 0, 1); d = np.minimum(d, (wx - e[0] * h) ** 2 + (wy - e[1] * h) ** 2)
        c = np.stack([y >= P_[i, 1], y < P_[j, 1], e[0] * wy > e[1] * wx]); s = np.where(c.all(0) | (~c).all(0), -s, s); j = i
    return s * np.sqrt(d)
def settle(f, q, lift, n=70):
    """Lays rough points onto the cloth, a little above it."""
    for _ in range(n): q = q - grad(f, q) * np.clip(f(q) - lift, -.015, .015)[:, None] * .7
    return q
def along_(pts, n):
    """Evenly along a line of points, keeping its corners."""
    P_ = np.array(pts, float); L = np.linalg.norm(np.diff(P_, axis=0), axis=1); k = np.maximum(1, np.round(L / L.sum() * n * (2 if FINE else 1))).astype(int); return np.concatenate([P_[i] + (P_[i + 1] - P_[i]) * np.linspace(0, 1, m, endpoint=False)[:, None] for i, m in enumerate(k)] + [P_[-1:]])
def panel(f, pts, lift=.008, h=.013, half=True, **kw):
    """A flat piece with a drawn outline and clean edges, lying on the cloth: lapels and flaps."""
    from scipy.spatial import Delaunay
    P_ = np.array(pts, float); per = np.linalg.norm(np.roll(P_, -1, 0) - P_, axis=1).sum(); h = h * (.55 if FINE else 1); o = along_(np.r_[P_, P_[:1]], per / h / (2 if FINE else 1))[:-1]; gx, gy = np.meshgrid(np.arange(P_[:, 0].min(), P_[:, 0].max(), h), np.arange(P_[:, 1].min(), P_[:, 1].max(), h)); g = np.c_[gx.ravel(), gy.ravel()]; g = g[poly(g[:, 0], g[:, 1], P_) < -.45 * h]
    q = np.r_[o, g]; t = Delaunay(q).simplices; c = q[t].mean(1); t = t[poly(c[:, 0], c[:, 1], P_) < 0]; m = len(o); up = lambda a, l: onto(f, np.c_[a, np.zeros(len(a))], 2, .3, l); dn = poly(q[:, 0], q[:, 1], P_); v = np.r_[up(q, 0.) , up(o, -.002)]; nn = grad(f, v); v[:len(q)] += nn[:len(q)] * (lift * (.82 + .18 * ss(0, -.010, dn)))[:, None]
    mid = P_.mean(0); out = np.zeros((len(v), 3)); e = unit(np.c_[np.roll(o, -1, 0) - np.roll(o, 1, 0), np.zeros(m)]); w = np.cross(e, V(0, 0, 1.)); w *= np.sign((poly(o[:, 0] + w[:, 0] * .002, o[:, 1] + w[:, 1] * .002, P_)))[:, None]; out[:m] = w * .45; out[-m:] = w * 1.6; a = np.arange(m); b = (a + 1) % m; k = len(q); t = np.r_[t, np.c_[a, b, a + k], np.c_[b, b + k, a + k]]
    nn = unit(nn + out); fn = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); bad = (fn * nn[t].sum(1)).sum(1) < 0; t[bad] = t[bad][:, ::-1]; return dict(finish(v, nn, t, half, **kw), floor=.45)
def collar(f, outer, inner=((.008, .952, .06), (.040, .966, .040), (.056, .974, -.012), (.040, .980, -.056), (0, .982, -.068)), lift=.0075, roll=.006, n=17, rows=4, **kw):
    """A folded collar from the middle of her throat round to the middle of her back. outer, inner: rough points of its two edges on her left side."""
    n = n * 2 if FINE else n; rows = rows * 2 if FINE else rows; O = along_(outer, 40); u_ = np.r_[0, np.cumsum(np.linalg.norm(np.diff(O, axis=0), axis=1))]; keep = [0]; C_ = np.array(outer, float); us = np.array([u_[np.argmin(np.linalg.norm(O - c, axis=1))] for c in C_]); L = np.diff(us); k = np.maximum(1, np.round(L / L.sum() * n)).astype(int); x = np.r_[np.concatenate([np.linspace(us[i], us[i + 1], m, endpoint=False) for i, m in enumerate(k)]), us[-1]]
    line = lambda P_, z: np.stack([np.interp(z, np.linspace(0, 1, len(P_)), P_[:, i]) for i in range(3)], 1); Oq = np.stack([np.interp(x, u_, O[:, i]) for i in range(3)], 1); In = np.array(inner, float); iu = np.r_[0, np.cumsum(np.linalg.norm(np.diff(In, axis=0), axis=1))]; z = np.linspace(0, 1, len(x)); z = .35 * z + .65 * np.clip((x / us[-1]), 0, 1); Iq = np.stack([np.interp(z * iu[-1], iu, In[:, i]) for i in range(3)], 1)
    R = []; N = []
    for a in np.r_[-.12, np.linspace(0, 1, rows), 1.0]:
        q = Iq + (Oq - Iq) * a; last = len(R) == rows + 1; l = -.012 if a < 0 else -.002 if last else lift + roll * np.sin(np.pi * min(1, a * 1.0 + .25)) * (1 - a); q = settle(f, q, l); q[-1, 0] = 0; R.append(q)
    m = len(x); v = np.concatenate(R); i, j = np.meshgrid(np.arange(len(R) - 1), np.arange(m - 1), indexing='ij'); A = i * m + j; t = np.concatenate([np.stack([A, A + 1, A + m], -1).reshape(-1, 3), np.stack([A + 1, A + m + 1, A + m], -1).reshape(-1, 3)]); g_ = grad(f, v); fn = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]])
    if (fn * g_[t[:, 0]]).sum() < 0: t = t[:, ::-1]; fn = -fn
    # the front end gets a small wall down to the cloth
    e = np.arange(1, len(R) - 1) * m; w0 = len(v); v = np.r_[v, settle(f, v[e], -.002)]; a = np.arange(len(e) - 1); t = np.r_[t, np.c_[e[a], e[a + 1], w0 + a], np.c_[e[a + 1], w0 + a + 1, w0 + a]]; nr = np.zeros_like(v); fn = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]])
    for c in range(3): np.add.at(nr, t[:, c], fn)
    nr = unit(unit(nr) + .6 * grad(f, v)); nr[np.abs(v[:, 0]) < 1e-6, 0] = 0; return dict(finish(v, unit(nr), t, True, **kw), floor=.45)
def bind(f, hole, q, w=.007, th=.005, closed=True, tidy=2, inset=.003, **kw):
    """A soft edge where a garment meets an opening. q: rough points near that edge."""
    q = np.array(q, float); wrap = 'wrap' if closed else 'nearest'
    for _ in range(90):
        for g in (f, lambda p: hole(p) - inset): q = q - grad(g, q) * np.clip(g(q), -.02, .02)[:, None] * .7
    for _ in range(tidy): q = gaussian_filter1d(q, .8, axis=0, mode=wrap)
    return ribbon(q, w, th, 6, closed=closed, up=lambda p: unit(grad(f, p) - .4 * grad(hole, p)), **{'floor': .4, 'tint': .97, **kw})
def curve(f, pts, w=.0035, th=.003, back=False, n=None, lift=.001, **kw):
    """A cord lying on the cloth along points drawn on the front: seams, zips, stitches."""
    P_ = np.array(pts, float); n = n or max(6, len(P_) * 4); u = np.linspace(0, len(P_) - 1, n); q = np.stack([np.interp(u, np.arange(len(P_)), P_[:, k]) for k in (0, 1)], 1); sg = -1 if back else 1
    q = onto(f, np.c_[q, np.zeros(n)], 2, .3 * sg, lift, -sg); return ribbon(q, w, th, 5, up=lambda p: grad(f, p), **{'floor': .5, **kw})
skin = lambda p: smin(torso(p), armf(p), .035)       # her chest and arms as one, with the soft shoulder between them
def hug(f, e=.0105, lim=.121): return lambda p: smin(f(p), smax(smax(skin(p) - e - .008 * np.exp(-((np.abs(p[:, 0]) - .114) ** 2 + (p[:, 1] - .840) ** 2) / .026 ** 2), np.abs(p[:, 0]) - lim, .008), .74 - p[:, 1], .02), .006)       # a sleeveless shape that also covers the root of her arm
def shoulder(q, w, th, lift=.0030, **kw):
    """A strap lying right on her skin."""
    q = gaussian_filter1d(np.array([np.interp(np.linspace(0, 1, 22), np.linspace(0, 1, len(q)), np.array(q)[:, i]) for i in range(3)]).T, 1.2, axis=0, mode='nearest')
    for _ in range(80): q = q - grad(skin, q) * np.clip(skin(q) - lift, -.02, .02)[:, None] * .8
    return ribbon(q, w, th, 6, up=lambda p: grad(skin, p), half=True, **{'floor': .5, **kw})
PIT = lambda p: ell(mir(p), V(.110, .838, 0), V(.036, .052, .080))       # the skin under her arm, hidden by a sleeveless top
def bodice(S_, t=.010): return fit(t, *[a for a in S_ if .50 < a[0] < .70])       # the top of a dress, meeting its skirt exactly
def ruche(p, amp, freq, y0, y1): return amp * np.sin(p[:, 1] * freq + 1.2 * np.sin(np.arctan2(p[:, 0], p[:, 2]) * 3)) * ss(y0, y0 + .02, p[:, 1]) * ss(y1, y1 - .02, p[:, 1])
SW = lambda y0, y1, a: (lambda v, n: ss(y0, y1, v[:, 1]) * a * (np.abs(v[:, 0]) < .3))       # how freely a skirt swings
def skirt(S_, hem, top, wv=(0, 0), n=2., up=.30):
    """An open skirt. wv: (number of folds, depth at the hem)."""
    return lambda p: smax(smax(tube(p, S_, n) - (wv[1] * waves(p, wv[0], 1., .06, hem, hem + up) if wv[0] else 0), hem - p[:, 1], .005), p[:, 1] - top, .005)
ALL = lambda *fs: (lambda p: np.min([f(p) for f in fs], 0))
def vee(low, k, hi=.99):
    """A V neck: its lowest point and how fast it opens."""
    return lambda p: smin(neck(p, .064, 1.0, .012, .064, .062), smax(np.abs(p[:, 0]) - k * (p[:, 1] - low), .01 - p[:, 2], .004), .004)
def vline(low, k, n=9): u = np.linspace(0, 1, n); q = [(k * (.955 - low) * t, low + (.955 - low) * t, .09 - .05 * t) for t in u] + [(.064 * np.cos(a), .965, -.01 - .055 * np.sin(a)) for a in np.linspace(.4, np.pi / 2, 5)]; q = np.array(q); return np.r_[q[::-1] * V(-1, 1, 1), q[1:]]
def edges(f, gap, q, w=.006, th=.0048, **kw): return bind(f, gap, q, w, th, False, half=True, inset=.002, **kw)
def opening(x0, x1, y0=.72, y1=.96): return lambda p: smax(np.abs(p[:, 0]) - x0 - x1 * ss(y0, y1, p[:, 1]), -p[:, 2] - .10 * ss(.52, .46, p[:, 1]), .008)       # an open front, wider towards her neck
def star(c, r, turn=0., inner=.45): a = np.arange(10) * np.pi / 5 + turn; k = np.where(np.arange(10) % 2, inner, 1) * r; return [(c[0] + np.sin(t) * x, c[1] + np.cos(t) * x) for t, x in zip(a, k)]
def moved(pts, c, s=1., turn=0.): p = np.array(pts, float) * s; return [(c[0] + x * np.cos(turn) - y * np.sin(turn), c[1] + x * np.sin(turn) + y * np.cos(turn)) for x, y in p]
BOLT = [(.10, 1.), (-.52, -.10), (-.06, -.10), (-.30, -1.), (.54, .22), (.06, .22), (.42, 1.)]


# ---------- rocker ----------
@garment('band-tee', 5)
def g():
    PP = fit(.030, (.36, .170, .140, 0), (.42, .168, .137, 0), (.55, .160, .127, 0), (.65, .152, .118, 0), (.72, .148, .114, 0), (.79, .144, .112, 0), (.86, .138, .106, 0)); wash = lambda v, n: 1 + .13 * np.sin(v[:, 0] * 23 + 2 * np.sin(v[:, 1] * 17)) * np.sin(v[:, 1] * 21 + 1.4) + .06 * np.sin(v[:, 0] * 61 + v[:, 1] * 47)
    def art(f):
        kw = dict(half=False); return [panel(f, star((0, .755), .078, .12), .0022, .012, zone=1, **kw), panel(f, moved(BOLT, (.002, .752), .088, -.12), .0044, .012, zone=2, **kw)] + [panel(f, star(c, r, .3), .0022, .012, zone=2, **kw) for c, r in (((-.078, .815), .017), ((.080, .700), .017), ((.074, .822), .011))]
    return tee(PP, [(-.03, .062), (.10, .072), (.20, .077)], .198, .402, TNK, 0, 1900, extra=art, tint=wash, mode='coat', loose=SW(.50, .40, .15))
@garment('flannel-shirt', 7)
def g():
    PP = fit(.030, (.34, .176, .148, 0), (.42, .172, .144, 0), (.55, .164, .131, 0), (.65, .154, .120, 0), (.72, .149, .115, 0), (.79, .145, .114, 0)); t = topf(PP, [(-.03, .064), (.12, .068), (.28, .066), (.35, .056)], .352, .32, None, .032); raw = lambda p: t.raw(p) + crumple(p) * 1.5 + folds(p, V(.24, .78, .03), V(.6, 1, 0), .0028, 75, .06)
    gap = opening(.030, .040, .66, .95); hole = lambda p: np.minimum(gap(p), neck(p, .062, 1.0, .0, .070, .062)); low = lambda p: .382 + .018 * ss(.08, .17, np.abs(p[:, 0])); f = lambda p: smax(smax(raw(p), low(p) - p[:, 1], .006), -hole(p), .008); pl = dict(pat=P['plaid']); y = np.linspace(.392, .93, 16)
    ed = edges(raw, gap, [(.030 + .040 * ss(.66, .95, v), v, .13) for v in y], .0095, .0038, tidy=3, tint=.88, mode='coat', loose=SW(.50, .40, .15), **pl); co = collar(t.raw, [(.058, .944, .1), (.070, .884, .1), (.100, .920, .07), (.110, .948, .025), (.104, .956, -.020), (.070, .950, -.076), (0, .940, -.100)], ((.054, .956, .05), (.058, .966, .030), (.061, .974, -.010), (.043, .980, -.058), (0, .982, -.070)), .010, .008, tint=.86, **pl)
    cp, cf = cuff(.352, .0540, .022, puff=.002, **pl); pk = [patch(raw, 'pocket', (.092, .800), (.027, .028), .0040, 20, half=True, tint=.95, **pl)]; return [part(f, [0, .35, -.21], TOPHI, .0052, 1800, mode='coat', loose=SW(.50, .40, .15), **pl), ed, co, cp] + pk + buttons(raw, [.812], .092, .0055, 1, True) + buttons(raw, [.52, .60, .68, .76], .037, .0055, 1), ALL(f, cf)
@level('ripped-jeans', 3)
def g():
    f0 = trousers([V(.076, .480, -.002), V(.0915, .300, .004), V(.099, .080, -.007)], [.0705, .0635, .0690], .088); f1 = drape(snug(f0), .010, .024, .088)
    def rips(p):
        q = mir(p); r = lambda x, y, a, b: ell(np.c_[q[:, 0] - x, q[:, 1] - y + .0036 * np.sin(q[:, 0] * 160), q[:, 2] - .058], V(0, 0, 0), V(a, b, .046)); return np.minimum(r(.092, .292, .040, .0165), r(.084, .385, .024, .0085))
    whole = lambda p: f1(p) + folds(p, V(.098, .13, .02), V(.12, 1, 0), .0026, 85, .06) + folds(p, V(.05, .46, .07), V(.7, 1, 0), .0020, 80, .05); f = lambda p: smax(whole(p), -rips(p), .004); w, wf = waist(.588, h=.019, pat=P['denim']); th = []
    for x, y, a, n in ((.092, .292, .036, 4), (.084, .385, .021, 2)):
        for i in range(n): k = (i - (n - 1) / 2) * .0070; u = np.linspace(-1, 1, 6); q = onto(whole, np.stack([x + a * u, y + k + .0016 * np.sin(u * 3 + i), 0 * u], 1), 2, .2, -.0035); th.append(ribbon(q, .0013, .0012, 4, half=True, zone=WHITE, floor=.85, up=lambda p: V(0, 0, 1.)))
    worn = lambda v, n: fade(.33, .20)(v, n) + .22 * np.exp(-(rips(v) / .006) ** 2)
    return [part(f, LEGLO, LEGHI, .0044, 1500, pat=P['denim'], tint=worn)] + th + jeans(whole, w, wf), lambda p: np.minimum(smax(f(p), -rips(p) - .010, .002), wf(p))
@level('chain-skirt', 3)
def g():
    S_ = [(.28, .190, .168, 0), (.42, .162, .136, 0), (.50, .143, .115, 0), (.58, .127, .099, 0), (.62, .118, .092, 0)]; an = lambda p: np.arctan2(p[:, 0], p[:, 2]); flat = lambda p: ss(.52, .40, np.abs(an(p))); base = lambda p: tube(p, S_, 2.); pl = lambda p: .0085 * (np.abs(((an(p) * 16 / 2 / np.pi) % 1) - .5) * 4 - 1) * ss(.58, .42, p[:, 1]) * (1 - flat(p))
    f = lambda p: smax(smax(base(p) - pl(p), .335 - p[:, 1], .004), p[:, 1] - .600, .004); w, wf = waist(.588, .018, .017, pat=P['plaid']); kw = dict(mode='skirt', loose=SHORTY); ps = [part(f, [0, .31, -.21], [.23, .63, .21], .0050, 1700, pat=P['plaid'], **kw), w]
    fr = curve(base, [(-.052, .575), (-.055, .46), (-.060, .345)], .0030, .0028, lift=.001, tint=.72, **kw); ps.append(fr)
    for y in (.548, .508): ps += [curve(base, [(-.098, y), (-.020, y)], .0075, .0034, lift=.0014, zone=2, gloss=.4, mode='skirt'), dict(ribbon(onto(base, [(-.052 + a, y + b, 0) for a, b in ((-.0115, -.0115), (-.0115, .0115), (.0115, .0115), (.0115, -.0115))], lift=.0042), .0024, .0024, 5, closed=True, zone=SILVER, gloss=.9, mode='skirt'), floor=.7)]
    for d, x0, x1 in ((.060, .030, .1395), (.098, .040, .1390)):
        n = 27; u = np.linspace(0, 1, n); a = np.linspace(np.arcsin(x0 / .15), 2.25, n); y = .578 - d * 4 * u * (1 - u); q = np.stack([np.sin(a) * .16, y, np.cos(a) * .14], 1); out = unit(q * V(1, 0, 1.3)); g_ = lambda p: np.minimum(base(p) - np.maximum(pl(p), 0), wf(p))
        for _ in range(60): q = q - out * np.clip(g_(q) - .0045, -.02, .02)[:, None] * .7
        ps.append(ribbon(q, np.where(np.arange(n) % 2, .0050, .0024), .0030, 5, zone=SILVER, gloss=.9, floor=.65, up=lambda p, o=out: unit(p * V(1, 0, 1.3)), mode='skirt'))
    return ps, lambda p: np.minimum(f(p), wf(p))
@garment('combat-boots', 2)
def g():
    S, back = last(1.15); top = .162; up = tall(top, (.0425, .0440), .001); cr = lambda q: up(q) + .0016 * np.sin(q[:, 1] * 160 + 2 * np.sin(q[:, 2] * 30)) * ss(.055, .080, q[:, 1]) * ss(.130, .105, q[:, 1]); toe = lambda q: smax(up(q) - .0022, .078 - q[:, 2] - .3 * np.maximum(0, np.abs(q[:, 0]) - .02), .002); hl = lambda q: smax(up(q) - .0022, np.maximum(q[:, 2] + .034, q[:, 1] - .085), .002)
    pad = lambda q: smax(np.abs(up(q) - .0022) - .0050, np.abs(q[:, 1] - top + .006) - .0085, .004); fac = lambda q: smax(np.abs(up(q) - .0014) - .0026, np.maximum(np.maximum(np.abs(np.abs(q[:, 0]) - .0235) - .0085, .045 - q[:, 1]), np.maximum(-q[:, 2], q[:, 1] - top + .012)), .002)
    # a line that runs over the instep and up the front of the shaft
    spine = [(.066, None), (.053, None), (.040, None), (None, .098), (None, .114), (None, .130), (None, .146)]
    def pt(i, x):
        z, y = spine[i]; e = lambda q: up(q) - .0040; return onto(e, [[x, 0, z]], 1, .16, .0012)[0] if y is None else onto(e, [[x, y, 0]], 2, .2, .0012)[0]
    ls = []; W_ = .0215
    for i in range(len(spine) - 1):
        for sg in (1, -1): a, b = pt(i, -W_ * sg), pt(i + 1, W_ * sg); m = (a + b) / 2 + unit(V(0, .6, 1.)) * (.0055 + .0014 * sg); ls.append(ribbon(back([a, (a + m) / 2 + V(0, .001, .001), m, (b + m) / 2 + V(0, .001, .001), b]), .0027, .0024, 4, half=True, mode=bootw, zone=1, up=lambda p: V(0, .5, 1.)))
    ls += [bead(back(pt(i, W_ * s)), .0036, 0, half=True, mode=bootw, zone=SILVER) for i in range(len(spine)) for s in (1, -1)]
    k = pt(6, 0) + V(0, .002, .007)
    for sg in (-1, 1): u = np.linspace(0, 2 * np.pi, 10); ls.append(ribbon(back(np.stack([k[0] + sg * (.014 - .014 * np.cos(u)), k[1] - .004 + .0085 * np.sin(u) - .006 * (1 - np.cos(u)), k[2] + .002 * np.sin(u)], 1)), .0024, .0024, 4, half=True, mode=bootw, zone=1))
    lug = lambda q: outline(q, .004) - .0022 * np.sign(np.sin(np.arctan2(q[:, 0], q[:, 2] - .02) * 22)); so = outsole(lambda q: outline(q, .004), [(0, .006), (.003, .001), (.010, .001), (.0115, .0035), (.0135, .0002), (.022, 0), (.0235, .0028), (.0255, 0), (.036, 0), (.040, .006)], back, DARK, .006); wl = outsole(lambda q: outline(q, .0052), [(.0335, .004), (.0345, 0), (.0365, 0), (.0375, .004)], back, 1)
    tab = ribbon(back([V(0, top - .012, -.0600), V(0, top + .016, -.0625), V(0, top + .017, -.0560), V(0, top - .004, -.0530)]), .0085, .0026, 5, mode=bootw, half=True, up=lambda p: V(1., 0, 0), zone=0); LO, HI = V(.02, -.01, -.13), V(.21, .30, .20); L_ = dict(pat=P['leather'], gloss=.45)
    return [part(S(cr), LO, HI, .0048, 1000, mode=bootw, **L_), part(S(toe), LO, HI, .0040, 220, mode=bootw, **L_), part(S(hl), LO, HI, .0040, 160, mode=bootw, **L_), part(S(fac), LO, HI, .0036, 330, mode=bootw, tint=.95, **L_), part(S(pad), LO, HI, .0042, 260, mode=bootw, tint=.92, **L_), so, wl, tab] + ls, lambda p: np.minimum(S(up)(p), S(lambda q: smax(outline(q, .004), q[:, 1] - .036, .004))(p))
@garment('studded-belt-bag', 8)
def g():
    r = prof(np.array([.572]), TORSO)[0]; A, B_ = r[0] + .008, r[1] + .008; b = band(V(0, .572, 0), V(0, 1, 0), A, B_, .0150, 36, .003, 3, pat=P['leather'], gloss=.4)[0]; b['lift'] = 1; ps = [b]
    for i in range(26):
        t = (i + .5) / 26 * 2 * np.pi
        if abs(np.sin(t) - .50) < .40 and np.cos(t) > 0 or abs(np.sin(t)) < .15 and np.cos(t) > 0: continue
        c = V(np.sin(t) * (A + .0025), .572, np.cos(t) * (B_ + .0025)); o = unit(V(np.sin(t) / A, 0, np.cos(t) / B_)); e = np.cross(V(0, 1., 0), o); q = np.array([c + (e * a + V(0, 1, 0) * d) * .0078 for a, d in ((1, 1), (-1, 1), (-1, -1), (1, -1))]); v = np.r_[np.repeat(q, 2, 0), np.tile(c + o * .0062, (4, 1))]; ns = [unit(np.cross(q[(k + 1) % 4] - q[k], c + o * .0062 - q[k])) for k in range(4)]; ns = [m * np.sign(m @ o) for m in ns]
        vs = np.concatenate([[q[k], q[(k + 1) % 4], c + o * .0062] for k in range(4)]); nn = np.repeat(ns, 3, 0); tt = np.arange(12).reshape(4, 3); fn = np.cross(vs[1] - vs[0], vs[2] - vs[0]); tt = tt if fn @ nn[0] > 0 else tt[:, ::-1]; ps.append(dict(finish(vs, nn, tt, False, zone=SILVER, gloss=.9), lift=1, floor=.7))
    ps.append(dict(ribbon([V(-.019, .555, B_ + .006), V(-.019, .589, B_ + .006), V(.019, .589, B_ + .006), V(.019, .555, B_ + .006)], .0032, .0030, 5, closed=True, zone=SILVER, gloss=.9), lift=1)); ang = .62; O = unit(V(np.sin(ang) / A, 0, np.cos(ang) / B_)); E = np.cross(V(0, 1., 0), O); M = np.stack([E, V(0, 1, 0), O], 1); c = V(np.sin(ang) * A, .545, np.cos(ang) * B_) + O * .022; loc = lambda p: (p - c) @ M; kw = dict(half=False, mode='hips', lift=2, pat=P['leather'], gloss=.4)
    f = lambda p: box(loc(p), V(0, 0, 0), (.054, .046, .020), .014); fl = lambda p: smax(np.abs(f(p) - .0014) - .0042, np.maximum(-.004 + .20 * np.abs(loc(p)[:, 0]) - loc(p)[:, 1], .004 - loc(p)[:, 2]), .003); ps += [part(f, c - .085, c + .085, .0048, 420, **kw), part(fl, c - .085, c + .085, .0042, 340, tint=.92, **kw)]
    ps += [dict(bead(c + M @ V(x, .034 - .0265 * (1 - abs(x) / .046) - .002, .0245), .0040, 0, mode='hips', zone=SILVER), lift=2) for x in (-.040, -.022, 0, .022, .040)]; u = np.linspace(0, 1, 15); q = np.stack([-.046 + .092 * u, .030 - .110 * u * (1 - u) * 1.9, .026 + 0 * u], 1) @ M.T + c; ps.append(dict(ribbon(q, np.where(np.arange(15) % 2, .0046, .0022), .0028, 5, zone=SILVER, gloss=.9, mode='hips', up=lambda p: O), lift=2)); return ps, None
@garment('chain-choker', 4)
def g():
    n = 30; a = chainline(.004, .0045, n, top=.990); b = chainline(.062, .0032, 36, 2.2, top=.966); f = lambda p: torso(p) - .003; odd = np.arange(n) % 2; o = np.arange(36) % 2
    return [ribbon(a, np.where(odd, .0105, .0045), np.where(odd, .0050, .0034), 5, closed=True, gloss=.9, floor=.6), ribbon(b, np.where(o, .0042, .0020), .0026, 5, closed=True, gloss=.9, floor=.6), dict(panel(f, moved(BOLT, (0, .950), .0185, -.1), .0050, .005, half=False, gloss=.9, zone=1), floor=.8), dict(ribbon(onto(f, [(np.sin(t) * .0062, .9745 + np.cos(t) * .0062, 0) for t in np.linspace(0, 2 * np.pi, 11)[:-1]], lift=.0045), .0022, .0022, 5, closed=True, gloss=.9), floor=.7)], None
@garment('slouchy-beanie', 9, hat(1.045, Nb, Wb))
def g():
    dome = lambda q: smax(ell(q, HO + V(0, .004, 0), HE * V(1.12, 1.10, 1.13)), Wb - q @ Nb, .01); bag_ = lambda q: ell((q - HO - V(0, .125, -.115)) @ rot([1, 0, 0], 38), V(0, 0, 0), V(.176, .130, .165)); sl = lambda q: .0065 * np.sin((q[:, 1] * .8 - q[:, 2] * .6) * 62 + 1.6 * np.sin(q[:, 0] * 9)) * ss(.05, -.06, q[:, 2]) * ss(.02, .10, q @ Nb - Wb)
    f = lambda q: smin(dome(q), smax(bag_(q), Wb - q @ Nb, .01), .06) + sl(q); u = lambda q: ell(q, HO, HE * 1.165); fold = lambda q: smax(np.abs(u(q)) - .0085, np.abs(q @ Nb - Wb - .020) - .029, .010)
    return [part(H(f), HLO(-.04, .36), HHI(.36, .34), .0070, 950, mode='head', pat=P['knit'], gloss=.02), part(H(fold), HLO(-.10), HHI(.16), .0060, 620, mode='head', pat=P['rib'], gloss=.02), patch(H(lambda q: u(q) - .0085), 'pocket', (.062, hp((0, .122, 0))[1]), (.026, .018), .0045, 16, zone=1, mode='head')], None

# ---------- modern chic ----------
both = lambda f: (lambda p: np.maximum(f(p), f(p * V(-1, 1, 1))))       # what a slanted garment hides on both sides: her body is stored once for left and right
@garment('one-shoulder-tee', 5)
def g():
    PP = fit(.020, (.40, .152, .124, 0), (.52, .148, .118, 0), (.58, .142, .111, 0), (.65, .134, .102, 0), (.72, .134, .101, 0), (.79, .136, .103, 0)); t = topf(PP, [(-.03, .060), (.10, .066), (.20, .069)], .196, .455, None, .034); raw = lambda p: t.raw(p) + crumple(p) * 1.3 + .0035 * np.sin((p[:, 1] - .42 * p[:, 0]) * 105) * ss(.74, .84, p[:, 1] - .42 * p[:, 0]) * ss(.12, .02, p[:, 0])
    line = lambda p: .934 + .42 * p[:, 0] - .020 * ss(-.03, .06, p[:, 2]) + .10 * np.clip(p[:, 0] - .055, 0, 1); hole = lambda p: np.minimum(line(p) - p[:, 1], smax(neck(p, .062, 1.0, .006, .062, .062), -p[:, 0] - .02, .01)); f = lambda p: smax(smax(smax(raw(p), along(p) - .196 - 9 * (np.abs(p[:, 0]) < .15), .005), .455 - p[:, 1], .006), -hole(p), .007)
    a = np.linspace(0, 2 * np.pi, 40, endpoint=False); q = np.stack([-.075 + .150 * np.sin(a), .90 + .063 * np.sin(a), .095 * np.cos(a)], 1); ed = bind(raw, hole, q, .0085, .0052, tidy=3, pat=P['rib']); ed['w'] = weights(ed['v'], 'body'); m = V(-1, 1, 1); st = shoulder([V(.052, .855, .10), V(.062, .915, .066), V(.070, .950, .025), V(.071, .960, -.012), V(.066, .935, -.050), V(.054, .88, -.080)], .0100, .0036, zone=1); st = dict(st, v=st['v'] * m, n=st['n'] * m, t=st['t'][:, ::-1], half=False); st['w'] = weights(st['v'], 'body')
    cu = cuff(.194, .0705, .010, pat=0, puff=.0025)[0]; return [light(part(f, [-.46, .43, -.18], [.46, 1.02, .18], .0052, 2500, half=False, soft=1, mode='coat', loose=SW(.50, .40, .12)), .455), rim(t.raw, .457, .010, mode='coat', loose=SW(.50, .40, .12)), cu, ed, st], both(f)
def hoodf(R, yc, zc=-.012, gap=.006):
    """A hood lying on her back, open at the front. R: how much bigger than the usual one."""
    def h(p):
        a = np.arctan2(p[:, 0], p[:, 2] - zc); r = np.hypot(p[:, 0] * .92, p[:, 2] - zc); f = (1 - np.cos(a)) / 2; y = yc + .048 * f ** .7; rc = .090 + .024 * f; w = (.027 + .020 * f) * R; hh = (.038 + .018 * f) * R
        d = np.sqrt(((r - rc) / w) ** 2 + ((p[:, 1] - y - .55 * (r - rc)) / hh) ** 2); d = (d - 1) * np.minimum(w, hh); d = smin(d, ell(p, V(0, .930, -.140), V(.135, .105, .074)), .03) + folds(p, V(0, .93, -.18), V(.2, 1, 0), .0030, 60, .09)
        d = smax(d, -smax(np.abs(p[:, 0]) - gap - .95 * np.clip(p[:, 1] - .925, 0, 1), -p[:, 2], .006), .010); return smax(d, -cap(p, V(0, .92, .004), V(0, 1.15, .004), .064), .010)
    return h
@garment('baggy-hoodie', 5)
def g():
    PP = [(.36, .150, .122, 0), (.415, .160, .131, 0), (.455, .180, .149, 0), (.55, .177, .143, 0), (.66, .166, .132, 0), (.80, .154, .122, 0), (.90, .136, .104, -.003), (.955, .092, .070, -.008), (.975, .074, .062, -.012), (.996, .032, .032, -.016), (1.2, .026, .026, -.016)]
    def main(p):
        d = smin(tube(p, PP, 2.25), sleeve(p, [(-.03, .064), (.12, .078), (.26, .082), (.33, .074), (.365, .052)], .362, .012), .036) + folds(p, V(.25, .74, .03), V(.6, 1, 0), .0042, 62, .08) + folds(p, V(.11, .82, .08), V(-.8, 1, 0), .0030, 60, .08) + folds(p, V(.14, .50, .06), V(.3, 1, 0), .0040, 58, .09)
        d = smax(d, -neck(p, .076, 1.045, .030, .110, .083), .012); return smax(d, .416 - p[:, 1], .008)
    hood = hoodf(1.12, .960); hp_, hem = band(V(0, .404, 0), V(0, 1, 0), .166, .137, .024, 38, .005, mode='coat', loose=.10); cp, cf = cuff(.376, .0465, .024); pk = lambda p: smax(smax(np.abs(main(p) - .003) - .0065, poly(np.abs(p[:, 0]), p[:, 1], [(-.05, .600), (.066, .600), (.112, .520), (.112, .450), (-.05, .450)]) - .006, .004), -p[:, 2], .003)
    ps = [light(part(main, [0, .38, -.20], [.47, 1.05, .22], .0052, 1900, mode='coat', loose=SW(.50, .38, .10)), .40), part(hood, [0, .80, -.25], [.20, 1.09, .16], .0050, 750, mode='chest', lift=3), hp_, cp, part(pk, [0, .43, .04], [.14, .62, .19], .0048, 420, tint=.97)]; u = np.linspace(0, 1, 13); al = lambda p: np.minimum(main(p), hood(p))
    q = onto(al, np.stack([.036 + .004 * u + .002 * np.sin(u * 4), .945 - .175 * u, u * 0], 1), lift=.0045); q[:, 2] = gaussian_filter1d(q[:, 2], 1.2, mode='nearest'); ps += [ribbon(q, .0066, .0056, half=True, zone=1), ribbon([q[-1] + V(0, .004, 0), q[-1] - V(0, .006, 0), q[-1] - V(0, .018, 0)], [.0074, .0078, .0070], [.0074, .0078, .0070], half=True, zone=1, tint=.86)]
    return ps, ALL(main, hem, cf)
@garment('boxy-tee', 5)
def g():
    PP = fit(.030, (.50, .158, .128, 0), (.55, .157, .127, 0), (.65, .153, .121, 0), (.72, .149, .116, 0), (.79, .146, .113, 0), (.86, .140, .107, 0)); f0 = topf(PP, [(-.03, .062), (.10, .070), (.17, .073)], .170, .548, (.062, 1.0, .014, .050, .062), .028); f = lambda p: f0(p) + crumple(p) * .7
    return [light(part(f, TOPLO, TOPHI, .0050, 1500), .548), rim(f0.raw, .553, .012), neckrib(f0, (.062, 1.0, .014, .050, .062), .0125, .0065), cuff(.168, .0745, .011, pat=0, puff=.0025)[0], patch(f, 'pocket', (.056, .795), (.027, .029), .0045, 20, tint=.97)], f
@level('pleated-trousers', 3)
def g():
    L, R = [V(.078, .480, -.002), V(.100, .300, .003), V(.110, .055, -.004)], [.0775, .0800, .0790]; f0 = trousers(L, R, .046, .604, .013, .042); f1 = lambda p: smax(f0(p), smin(torso(p), legf(p), .035) - .0205 - .075 * ss(.50, .40, p[:, 1]), .008)
    def tucks(p, a=1.): x = mir(p)[:, 0]; y = p[:, 1]; k = lambda c, w: np.exp(-((x - c - .10 * (.60 - y)) / w) ** 2); return ss(.44, .52, y) * (p[:, 2] > .02) * a * (.0055 * (k(.046, .0045) + k(.078, .0045)) - .0055 * (k(.056, .008) + k(.088, .008)))
    line = lambda p: .0034 * np.exp(-((mir(p)[:, 0] - .096 - .012 * ss(.4, .1, p[:, 1])) / .0055) ** 2) * ss(.52, .44, p[:, 1]) * (p[:, 2] > 0); f2 = lambda p: f1(p) + tucks(p) - line(p); f = drape(f2, .013, .080, .040); w, wf = waist(.594, .0165, .018); hem = rim_leg(f, .066, .020)
    cr = lambda v, n: 1 + .07 * np.exp(-((np.abs(v[:, 0]) - .096 - .012 * ss(.4, .1, v[:, 1])) / .004) ** 2) * (v[:, 2] > 0) * (v[:, 1] < .5) - .30 * np.clip(tucks(v) / .0055, 0, 1); z = onto(wf, [[0, .594, 0]])[0]; be = band(V(0, .594, 0), V(0, 1, 0), prof(np.array([.594]), TORSO)[0][0] + .0185, prof(np.array([.594]), TORSO)[0][1] + .0185, .0105, 36, .002, 3, zone=1, pat=0, gloss=.35)[0]
    bk = ribbon([V(-.0145, .582, z[2] + .0055), V(-.0145, .606, z[2] + .0055), V(.0145, .606, z[2] + .0055), V(.0145, .582, z[2] + .0055)], .0028, .0028, 5, closed=True, zone=GOLD, gloss=.8); return [part(f, [0, .02, -.21], LEGHI, .0050, 1700, tint=cr), hem, w, be, bk] + loops(.594, .0165, xs=(.052, .108), t=.0215), (lambda c: lambda p: np.minimum(c(p), wf(p)))(toefree(f))
def rim_leg(f, y, h, puff=.0030, n=26, **kw):
    """A turn-up around one trouser leg, following its own outline."""
    R = []; c = V(.110, 0, -.004)
    for x in np.r_[-1, np.linspace(-1, 1, 5)[1:-1], 1]: o = trace(lambda p: f(p + c + V(0, y + h * x, 0)), n, .16); nn = unit(np.cross(np.roll(o, -1, 0) - np.roll(o, 1, 0), V(0, 1., 0))); nn *= np.sign((nn * o).sum(1))[:, None]; R.append(o + c + V(0, y + h * x, 0) + nn * (-.004 if abs(x) == 1 else puff))
    v, nr, t = loft(R); return dict(finish(v, nr, t, True, **{'tint': .95, **kw}), floor=.4)
@level('baggy-joggers', 3)
def g():
    f0 = trousers([V(.077, .480, -.002), V(.101, .300, .004), V(.103, .135, -.002)], [.0780, .0820, .0660], .108, .594, .014, .042); f1 = lambda p: smax(f0(p), smin(torso(p), legf(p), .035) - .0215 - .085 * ss(.50, .40, p[:, 1]), .008)
    f = lambda p: f1(p) + folds(p, V(.103, .155, .01), V(.12, 1, 0), .0058, 72, .075) + folds(p, V(.100, .29, .04), V(.25, 1, 0), .0036, 60, .07) + folds(p, V(.06, .45, .07), V(.7, 1, 0), .0030, 70, .06) - .0022 * waves(p, 22, 1, 1, 0, 1) * ss(.54, .575, p[:, 1])
    w, wf = band(V(0, .588, 0), V(0, 1, 0), .1300, .1020, .019, 36, .004, 4); a, af = band(V(.100, .104, -.008), V(0, 1, 0), .0485, .0530, .021, 22, rows=4); s = onto(wf, [[.012, .590, 0]])[0]; tie = [ribbon([s + V(0, 0, .002), s + V(.006, -.020, .010), s + V(.010, -.050, .013), s + V(.011, -.082, .0145)], .0046, .0040, 5, half=True, zone=1), ribbon([s + V(.011, -.080, .0145), s + V(.0112, -.092, .0148)], .0054, .0050, 5, half=True, zone=1, tint=.8)]
    return [part(f, LEGLO, LEGHI, .0052, 1500), w, a, seam(f, [(.060, .572), (.078, .540), (.112, .505)], .0030, 0, tint=.78)] + tie, lambda p: smax(ALL(f, wf)(p), .135 - p[:, 1], .003)       # boots stay outside the cuffs
@garment('bomber-jacket', 7)
def g():
    PP = fit(.040, (.44, .164, .134, 0), (.50, .176, .144, 0), (.58, .178, .143, 0), (.65, .172, .136, 0), (.72, .166, .131, 0), (.79, .160, .128, 0), (.86, .152, .120, 0)); t = topf(PP, [(-.03, .070), (.10, .080), (.24, .086), (.32, .080), (.36, .056)], .356, .505, None, .034); gap = opening(.022, .040, .66, .96); hole = lambda p: np.minimum(gap(p), neck(p, .064, 1.0, .0, .060, .062))
    raw = lambda p: t.raw(p) + folds(p, V(.25, .74, .03), V(.6, 1, 0), .0044, 62, .08) + folds(p, V(.33, .665, .0), V(.5, -1, 0), .0040, 85, .06) + crumple(p) * 1.4 + folds(p, V(.13, .57, .07), V(.2, 1, 0), .0030, 70, .07); f = lambda p: smax(smax(raw(p), .505 - p[:, 1], .008), -hole(p), .008); sa = dict(pat=P['satin'], gloss=.18); h0 = band(V(0, .508, 0), V(0, 1, 0), .160, .130, .027, 38)[1]; hem = lambda p: smax(h0(p) - .003, -gap(p), .005)
    y = np.linspace(.50, .925, 15); zp = edges(raw, gap, [(.022 + .040 * ss(.66, .96, v), v, .13) for v in y], .0052, .0042, zone=SILVER, gloss=.8, tidy=3); c0 = lambda p: smax(smax(torus(p, V(0, .972, -.012), (0, 1, .16), .076, .013, 1.9), -smax(np.abs(p[:, 0]) - .042, -p[:, 2], .004), .006), -cap(p, V(0, .9, -.012), V(0, 1.1, -.012), .062), .005)
    cp, cf = cuff(.370, .0490, .026, zone=1); r_ = dict(pat=P['rib'], zone=1); pk = curve(raw, [(.078, .590), (.118, .650)], .0105, .0040, half=True, tint=.90, **sa); pz = curve(raw, [(.080, .592), (.117, .648)], .0032, .0030, half=True, lift=.0045, zone=SILVER, gloss=.8)
    return [part(f, [0, .47, -.22], TOPHI, .0054, 1900, soft=1, **sa), part(hem, [0, .47, -.17], [.20, .55, .17], .0044, 420, **r_), zp, part(c0, [0, .93, -.12], [.12, 1.02, .10], .0046, 420, **r_), cp, pk, pz], lambda p: smax(ALL(f, hem, cf)(p), .512 - p[:, 1], .003)       # a longer top peeks out neatly below
@garment('asymmetric-knit', 5)
def g():
    PP = fit(.030, (.34, .166, .138, 0), (.42, .164, .136, 0), (.55, .158, .125, 0), (.65, .148, .114, 0), (.72, .144, .110, 0), (.79, .141, .110, 0)); t = topf(PP, [(-.03, .064), (.12, .072), (.28, .072), (.36, .056)], .364, .30, (.066, 1.03, .010, .070, .064), .034); low = lambda p: .462 + .50 * p[:, 0] * ss(.22, .16, np.abs(p[:, 0])); f0 = lambda p: t(p) + crumple(p) * 1.2 + folds(p, V(.25, .76, .03), V(.6, 1, 0), .0030, 66, .07)
    f = lambda p: smax(f0(p), np.where(np.abs(p[:, 0]) > .20, -9, low(p) - p[:, 1]), .006); a = np.linspace(0, 2 * np.pi, 44, endpoint=False); q = np.stack([.16 * np.sin(a), .462 + .08 * np.sin(a), .13 * np.cos(a)], 1); he = bind(t.raw, lambda p: p[:, 1] - low(p) - .010, q, .0165, .0062, tidy=2, inset=0., pat=P['rib'], floor=.5, mode='coat', loose=SW(.50, .40, .12)); he['w'] = weights(he['v'], 'coat')
    n = 60 if FINE else 30; th = np.linspace(0, 2 * np.pi, n, endpoint=False); ps = []      # a big soft collar, folded over itself and lower on one side
    def ro(y, r, sl): return np.stack([np.sin(th) * r, y + sl * np.sin(th) + .010 * np.cos(th * 2) - .016 * np.cos(th), -.008 + np.cos(th) * r * .93], 1)
    v, nr, tt = loft([ro(*k) for k in ((.985, .052, 0), (1.000, .060, 0), (1.006, .072, .001), (.998, .086, .003), (.980, .097, .006), (.958, .105, .009), (.940, .106, .011), (.934, .098, .012), (.940, .080, .010))], False, False); ps.append(dict(finish(v, smooth(nr, tt, 1), tt, False, pat=P['rib'], mode='chest'), floor=.35))
    cp, cf = cuff(.362, .0560, .032); return [part(f, [-.47, .34, -.18], [.47, 1.04, .18], .0054, 2300, half=False, pat=P['knit'], gloss=.02, mode='coat', loose=SW(.50, .40, .12)), he, cp] + ps, ALL(both(f), cf)
@garment('pointed-boots', 2)
def g():
    T = [(.03, .0350, .098, -.010), (.07, .0365, .098, -.010), (.10, .0350, .098, -.0085), (.14, .0375, .0975, -.009), (.19, .0440, .096, -.0105), (.25, .0480, .0945, -.006)]
    def shaft(p): q = mir(p); r = prof(q[:, 1], T); return np.hypot(q[:, 0] - r[:, 1], q[:, 2] - r[:, 2]) - r[:, 0]
    pt = lambda q: smin(ell(q, V(0, .024, .092), V(.0385, .031, .066)), cap(q, V(0, .022, .110), V(0, .0125, .180), .0255, .0085), .030); top = lambda p: p[:, 1] - .178 + .55 * np.abs(p[:, 2] + .008) * (p[:, 1] > .12) * .5; ft = BARE(lambda q, b: smin(b - .0085, pt(q), .018)); ov = lambda q: smin(BO(q, .001), smin(ell(q * V(1, 0, 1), V(0, 0, .092), V(.036, 1, .062)), cap(q * V(1, 0, 1), V(0, 0, .11), V(0, 0, .176), .0235, .0085), .02), .02)
    raw = lambda p: smin(ft(p), smax(shaft(p), .05 - p[:, 1], .01), .022); f = lambda p: smax(smax(raw(p), BARE(lambda q, b: .0075 + .013 * ss(.055, .0, q[:, 2]) - q[:, 1])(p), .003), top(p), .005); LO, HI = [.01, -.005, -.12], [.21, .23, .23]; L_ = dict(pat=P['leather'], gloss=.5)
    hl = BARE(lambda q, b: smax(smax(BO(q, .0005) + .10 * (.024 - q[:, 1]), q[:, 2] + .014, .003), np.maximum(-q[:, 1], q[:, 1] - .026), .003)); so = BARE(lambda q, b: smax(ov(q) - .0015, np.abs(q[:, 1] - .0045 - .013 * ss(.055, .0, q[:, 2])) - .0038, .0025)); el = lambda p: smax(np.abs(raw(p) - .0006) - .0034, BARE(lambda q, b: np.maximum(np.maximum(np.abs(q[:, 2] + .012) - .0125 - .06 * (q[:, 1] - .09), .070 - q[:, 1]), .012 - np.abs(q[:, 0])))(p), .002); el2 = lambda p: smax(el(p), top(p) + .004, .003)
    return [part(f, LO, HI, .0046, 1300, mode=shaftw, **L_), part(el2, LO, HI, .0034, 300, mode=shaftw, pat=P['rib'], tint=.80), part(hl, LO, HI, .0040, 170, mode='foot', zone=DARK, gloss=.2), part(so, LO, HI, .0036, 380, mode='foot', zone=DARK, gloss=.2)], ALL(lambda p: smax(raw(p), top(p), .004), BARE(lambda q, b: smax(smin(b - .010, pt(q) - .004, .01), q[:, 1] - .07, .004)))
@garment('slim-shades', 9)
def g(): return specs(lensline(.060, .0215, .50, 28), (.084, -.018), .0056, bridge=.004)

# ---------- preppy ----------
@level('tennis-skirt', 3)
def g():
    S_ = [(.28, .196, .174, 0), (.42, .165, .139, 0), (.50, .143, .115, 0), (.58, .127, .099, 0), (.62, .118, .092, 0)]; base = lambda p: tube(p, S_, 2.); fold = lambda p: (np.arctan2(p[:, 0], p[:, 2]) * 20 / 2 / np.pi) % 1       # flat pleats that all lie the same way
    raw = lambda p: base(p) - (.0085 * (np.where(fold(p) < .72, fold(p) / .72, (1 - fold(p)) / .28) - .55)) * ss(.585, .44, p[:, 1]); f = lambda p: smax(smax(raw(mir(p)), .338 - p[:, 1], .003), p[:, 1] - .600, .004); r = lambda p: raw(mir(p)); w, wf = waist(.588, .017, .016); kw = dict(mode='skirt', loose=SHORTY)
    st = [part(lambda p, y=y: smax(np.abs(r(p) - .0006) - .0034, np.abs(p[:, 1] - y) - .0062, .0015), [0, y - .02, -.20], [.23, y + .02, .20], .0040, 520, zone=1, **kw) for y in (.364, .386)]; return [part(f, [0, .32, -.21], [.23, .63, .21], .0048, 1700, **kw), w] + st, lambda p: np.minimum(f(p), wf(p))
@garment('polo-sweater', 5)
def g():
    PP = fit(.022, (.42, .146, .117, 0), (.55, .144, .114, 0), (.65, .134, .105, 0), (.72, .131, .102, 0), (.79, .132, .103, 0)); nk = (.060, 1.0, .010, .066, .060); vn = lambda p: smax(smax(np.abs(p[:, 0]) - .30 * np.clip(p[:, 1] - .865, 0, 1) - .001, .03 - p[:, 2], .003), .865 - p[:, 1], .003); t = topf(PP, [(-.03, .060), (.10, .063), (.17, .060)], .168, .520, nk, .030); raw = lambda p: t.raw(p) + crumple(p) * .8; f = lambda p: smax(smax(smax(smax(raw(p), p[:, 1] - 1.01, .003), along(p) - .168 - 9 * (np.abs(p[:, 0]) < .15), .004), -smin(neck(p, *nk), vn(p), .003), .006), .533 - p[:, 1], .006)
    hp_, h = band(V(0, .524, 0), V(0, 1, 0), .1400, .1105, .021, 36); st = [band(V(0, y, 0), V(0, 1, 0), .1432, .1137, .0038, 38, .0036, 3, zone=1, pat=0)[0] for y in (.517, .531)]; cp, cf = cuff(.170, .0585, .017); cs = cuff(.170, .0605, .0036, zone=1, pat=0, puff=.003)[0]; kn = dict(pat=P['rib'])
    LF = [(.004, .905, .1), (.040, .874, .1), (.072, .908, .08), (.094, .944, .040), (.098, .954, -.010), (.068, .950, -.072), (0, .942, -.097)]; pl = curve(raw, [(0, .800), (0, .872)], .0125, .0042, n=9, lift=.0010, **kn); return [part(f, TOPLO, TOPHI, .0050, 1600, pat=P['cable'], gloss=.02), hp_, *st, cp, cs, collar(t.raw, LF, ((.006, .900, .09), (.034, .950, .055), (.056, .970, -.006), (.040, .980, -.056), (0, .982, -.068)), .0095, .006, tint=.98, **kn), pl] + buttons(raw, [.852, .818], 0, .0062, 1), ALL(f, h, cf)
@garment('crest-blazer', 7)
def g():
    PP = fit(.026, (.40, .188, .162, 0), (.46, .176, .148, 0), (.52, .160, .129, 0), (.58, .143, .113, 0), (.63, .135, .106, 0), (.72, .136, .106, 0), (.79, .139, .111, 0), (.86, .138, .104, 0), (.91, .124, .093, -.004)); t = topf(PP, [(-.03, .062), (.10, .061), (.28, .058), (.37, .054)], .366, .440, None, .026); raw = lambda p: t.raw(p) + crumple(p) * .5; Y = .735; y1 = .615
    gap = lambda p: smax(smax(np.abs(p[:, 0]) - .34 * np.clip(p[:, 1] - Y, 0, 1) - .60 * np.clip(y1 - p[:, 1], 0, 1) ** 1.25, Y - p[:, 1] - 9 * (p[:, 1] < y1), .004), -p[:, 2], .006); nk = (.064, 1.0, .0, .085, .062); f = lambda p: smax(smax(raw(p), .440 - p[:, 1], .006), -np.minimum(gap(p), neck(p, *nk)), .008) + GROOVE(p) * (p[:, 1] < Y); wo = dict(pat=P['wool'], gloss=.03)
    LP = [(.001, Y - .002), (.052, .800), (.094, .872), (.072, .884), (.098, .910), (.088, .934), (.062, .948), (.046, .875)]; lap = panel(t.raw, LP, .0085, **wo); co = collar(t.raw, [(.056, .940, .1), (.076, .895, .1), (.096, .926, .06), (.103, .950, .02), (.098, .956, -.025), (.067, .950, -.080), (0, .940, -.102)], ((.052, .955, .05), (.057, .964, .030), (.061, .972, -.010), (.044, .978, -.058), (0, .980, -.071)), .011, .007, tint=.94, **wo)
    pp = dict(half=True, zone=1, floor=.7); up = lambda p: t.raw(p) - .0085; pi = [ribbon(onto(up, [(x, y, 0) for x, y in q], 2, .3, .0012), .0028, .0026, 5, up=lambda p: grad(t.raw, p), **pp) for q in ([(.003, Y), (.030, .769), (.052, .800), (.075, .838), (.093, .871)], [(.073, .885), (.086, .898), (.098, .910)])]; y = np.linspace(y1 - .004, .452, 9); pi.append(ribbon(onto(raw, [(.004 + .60 * max(0, y1 - k) ** 1.25, k, 0) for k in y], 2, .3, .0010), .0028, .0026, 5, up=lambda p: grad(raw, p), **pp))
    he = rim(raw, .445, .0036, .0030, zone=1, pat=0, n=44, mode='coat', loose=SW(.50, .40, .12)); o = he['v']; bad = (np.abs(o[:, 0]) < .60 * (y1 - .445) ** 1.25 + .006) & (o[:, 2] > 0); tt = he['t'][~bad[he['t']].any(1)]; he = dict(he, t=tt); pk = [panel(raw, [(.066, .545), (.120, .545), (.120, .520), (.066, .520)], .0050, .010, **wo), curve(raw, [(.066, .5215), (.120, .5215)], .0026, .0030, half=True, lift=.0050, zone=1, n=6)]
    cx, cy = .083, .800; sh = [(-.019, .024), (0, .020), (.019, .024), (.0195, .002), (.012, -.016), (0, -.027), (-.012, -.016), (-.0195, .002)]; cr = [panel(raw, [(cx + x * 1.18, cy + y_ * 1.16) for x, y_ in sh], .0050, .008, half=False, zone=1), panel(raw, [(cx + x, cy + y_) for x, y_ in sh], .0066, .008, half=False, zone=2), panel(raw, [(cx - .0185, cy + .0045), (cx + .0185, cy + .0045), (cx + .017, cy - .0045), (cx - .017, cy - .0045)], .0080, .008, half=False, zone=1), panel(raw, star((cx, cy + .0135), .0070), .0082, .006, half=False, zone=GOLD, gloss=.4), panel(raw, moved([(0, 1), (1, 0), (0, -1), (-1, 0)], (cx, cy - .0140), .0055), .0082, .006, half=False, zone=GOLD, gloss=.4)]
    cu, cf = cuff(.360, .0535, .006, pat=0, puff=.001, tint=.9); return [part(f, [0, .40, -.21], TOPHI, .0052, 1700, mode='coat', loose=SW(.50, .40, .12), **wo), lap, co, he, cu] + pi + pk + cr + buttons(raw, [.712, .640], .014, .0105, GOLD), ALL(f, cf)
@garment('tie-shirt', 1)
def g():
    PP = fit(.013); nk = (.058, 1.0, .010, .062, .058); t = topf(PP, [(-.03, .058), (.12, .059), (.22, .057)], .228, .43, nk, .028); f = lambda p: t(p) + crumple(p) + folds(p, V(.20, .82, .03), V(.6, 1, 0), .0025, 75, .06); cu = [cuff(.226, .0600, .015, pat=0, puff=.003)[0], cuff(.204, .0605, .008, pat=0, puff=.002, tint=.93)[0]]
    LF = [(.005, .938, .1), (.040, .886, .1), (.064, .918, .08), (.086, .948, .040), (.090, .955, -.010), (.064, .952, -.068), (0, .945, -.092)]; e = lambda p: t.raw(p) - .0035; tie = [(-.0105, .905), (.0105, .905), (.0240, .690), (0, .655), (-.0240, .690)]; kn_ = [(-.0165, .942), (.0165, .942), (.0110, .902), (-.0110, .902)]; ps = [panel(e, tie, .0040, .012, half=False, zone=1, gloss=.2), panel(e, kn_, .0110, .008, half=False, zone=1, gloss=.2)]
    for y in (.862, .800, .738, .690): w0 = .0105 + (.905 - y) / .215 * .0135; w = min(w0, .0225 if y < .7 else 1); ps.append(panel(e, [(-w * .97, y - w * .55), (w * .97, y + w * .55), (w * 1.0, y + w * .55 - .0125), (-w * 1.0, y - w * .55 - .0125)] if y > .7 else [(-.0225, .6905 - .012), (.0238, .7035), (.0236, .6910), (-.012, .672)], .0056, .009, half=False, zone=2, gloss=.2))
    return [part(f, TOPLO, TOPHI, .0050, 1450), curve(t.raw, [(0, .43), (0, .67)], .0125, .0040, n=9, lift=.0010), collar(t.raw, LF, lift=.0120)] + cu + ps + buttons(t.raw, [.62], 0, .0060, WHITE), f
@garment('sock-loafers', 2)
def g():
    S, back = last(1.15); lim = lambda q: .054 + .040 * ss(.004, .034, q[:, 2]) + .012 * ss(-.030, -.060, q[:, 2]); up = lambda q: smax(smax(foot(q), .018 - q[:, 1], .004), q[:, 1] - lim(q), .005); on = lambda reg, o=.0012, h=.0024: (lambda q: smax(np.abs(up(q) - o) - h, reg(q), .002)); u = lambda q: np.hypot(q[:, 0] / .028, (q[:, 2] - .050) / .052) - 1
    ridge = on(lambda q: np.maximum(np.abs(u(q)) * .035 - .0024, np.maximum(.046 - q[:, 2], .040 - q[:, 1]))); st = on(lambda q: np.maximum(np.abs(q[:, 2] - .044) - .0085, .026 - q[:, 1]), .0022, .0034); fr = []
    for x in (-.0165, -.0082, 0, .0082, .0165): q = onto(lambda q: up(q) - .0045, [[x, 0, .050], [x * 1.18, 0, .060], [x * 1.30, 0, .070]], 1, .16, .0012); fr.append(ribbon(back(q), .0044, .0018, 5, half=True, mode='foot', gloss=.4, up=lambda p: V(0, 1, .3), tint=.93))
    knot = [ribbon(back(onto(lambda q: up(q) - .0050, [[-.014, 0, .049], [0, 0, .0475], [.014, 0, .049]], 1, .16, .0012)), .0044, .0030, 5, half=True, mode='foot', gloss=.4, up=lambda p: V(0, 1, .3))]; so = outsole(lambda p: outline(p, .0015), plain(.026), back, DARK, .006)
    top = .252; body_ = lambda p: smin(legf(p, .0055), S(lambda q: smin(foot(q) + .0035, cap(q, V(0, .05, -.015), V(0, .15, -.011), .0325, .0335), .02))(p), .012); sk = lambda p: smax(smax(body_(p), p[:, 1] - top, .004), .020 - p[:, 1], .004); LO, HI = [.02, .01, -.10], [.19, .28, .17]; bandy = lambda y, h, o, **k: part(lambda p: smax(np.abs(body_(p) - o) - .0030, np.abs(p[:, 1] - y) - h, .0025), [.03, y - .03, -.08], [.16, y + .03, .08], .0040, 300, **k)
    L_ = dict(mode='foot', pat=P['leather'], gloss=.55); return [part(S(up), BL, BH, .0046, 620, **L_), part(S(ridge), BL, BH, .0036, 240, tint=.92, **L_), part(S(st), BL, BH, .0036, 240, **L_), so, part(sk, LO, HI, .0050, 780, zone=1, pat=P['rib'], gloss=.02, soft=2), bandy(top - .012, .0125, .0020, zone=1, pat=P['rib'], tint=1.02), bandy(top - .036, .0042, .0004, zone=2), bandy(top - .051, .0042, .0004, zone=2)] + fr + knot, lambda p: np.minimum(np.minimum(S(up)(p), sk(p)), S(lambda q: smax(outline(q, .0015), q[:, 1] - .026, .004))(p))
@garment('padded-headband', 9, press(14, 1.05))
def g():
    a = np.linspace(-1.86, 1.86, 27); k = V(.2205, .2075); q = np.stack([np.sin(a) * k[0], np.cos(a) * k[1], .040 - .055 * np.abs(np.sin(a)) ** 2], 1) + HO * V(1, 1, 0); u = np.cos(a).clip(0, 1); return [ribbon(hp(q), .0130 + .0230 * u ** .8, .0060 + .0170 * u ** .8, 9, mode='head', gloss=.25, pat=P['satin'], up=lambda p: p - hp(HO))], None

# ---------- elegant ----------
def floor_(p, y=.012): return y - p[:, 1]
GOWN = lambda a=.45, y=.42: dict(mode='coat', loose=SW(y, .06, a))
@garment('column-gown', 5)
def g():
    S_ = fit(.0100, (.0, .182, .182, .014), (.10, .166, .158, .008), (.24, .156, .138, 0), (.38, .152, .124, 0), (.46, .148, .115, 0), (.52, .139, .106, 0), (.58, .1235, .0950, 0), (.64, .110, .086, .001)); t = topf(S_, None, 0, .01, None); h = hug(t.raw, .0095, .126); top = lambda p: np.where(p[:, 2] > 0, .885, .880 + 9 * p[:, 0] ** 2); x_ = lambda p: np.abs(p[:, 0])
    raw = lambda p: h(p) - .0045 * waves(p, 11, 1, 0, .02, .50); f = lambda p: smax(smax(raw(p), smin(p[:, 1] - top(p), smax(.052 - x_(p), p[:, 1] - 1.0, .004), .008), .005), floor_(p), .004); sa = dict(pat=P['satin'], gloss=.25); ps = [part(f, [0, .0, -.20], [.21, 1.0, .20], .0052, 2100, soft=1, **sa, **GOWN(.35))]
    for k, (dy, z) in enumerate(((.905, 0), (.878, 1), (.848, 2), (.815, 3))):     # soft folds that hang from shoulder to shoulder
        u = np.linspace(-1, 1, 19); y = .962 - .012 * k * .4 - (.962 - dy) * (1 - np.abs(u) ** 2.2); x = u * (.088 + .010 * k); q = np.stack([x, y, .16 - .10 * np.abs(u) ** 3], 1); g_ = lambda p: smin(h(p), skin(p) - .006, .01)
        for _ in range(70): n = grad(g_, q); q = q - n * np.clip(g_(q) - (.0045 + .0018 * (3 - k)), -.02, .02)[:, None] * .7
        q = gaussian_filter1d(q, .8, axis=0, mode='nearest'); ps.append(ribbon(q, .0165 * (1 - .45 * np.abs(u) ** 2), .0070 * (1 - .30 * np.abs(u) ** 2), 7, up=lambda p: grad(g_, p) + V(0, .25, 0), floor=.5, tint=1.02, **sa))
    be = band(V(0, .600, .001), V(0, 1, 0), .1262, .0985, .0080, 34, .003, 3, pat=0, tint=.93, gloss=.3)[0]; ps += [be, bead(onto(h, [[.088, .955, 0]])[0] + V(0, 0, .009), .0095, 1, half=True, zone=GOLD)]; return ps, ALL(f, PIT)
@garment('mermaid-gown', 5)
def g():
    S_ = [(.0, .262, .250, -.012), (.06, .222, .208, -.008), (.13, .176, .160, -.003), (.20, .150, .132, 0), (.28, .1475, .126, 0), (.38, .1500, .121, 0), (.46, .1475, .1140, 0), (.52, .1385, .1050, 0), (.58, .1220, .0935, 0), (.65, .108, .085, .001)]; b = topf(bodice(S_), None, 0, .585, None); h = hug(b.raw); top = lambda p: np.where(p[:, 2] > 0, .868, .850); sa = dict(pat=P['satin'], gloss=.28)
    raw = lambda p: smin(h(p), tube(p, S_, 2.05), .01) - .013 * waves(p, 9, 1, 0, .02, .20) + ruche(p, .0016, 190, .47, .74); f = lambda p: smax(smax(raw(p), p[:, 1] - top(p), .005), floor_(p), .004)
    T_ = [(.78, .252, .098, 0), (.830, .245, .100, 0), (.868, .228, .096, 0), (.905, .194, .083, 0), (.94, .16, .066, 0)]; dr = lambda p: smax(np.abs(tube(p, T_, 2.3) + .0032 * np.sin((p[:, 1] - .16 * np.abs(p[:, 0]) + .3 * p[:, 0] ** 2) * 185)) - .0080, np.abs(p[:, 1] - .862) - .034, .009); z = onto(lambda p: np.minimum(dr(p), h(p)), [[0, .862, 0]])[0]
    return [part(f, [0, .0, -.29], [.30, .90, .28], .0056, 2300, soft=1, **sa, **GOWN(.4, .30)), part(dr, [0, .81, -.13], [.28, .92, .13], .0046, 800, **sa), dict(ribbon([z + V(0, .036, -.002), z + V(0, .015, .004), z + V(0, -.015, .004), z + V(0, -.036, -.002)], [.0130, .0085, .0085, .0130], .0060, 7, tint=.95, **sa), floor=.6)], ALL(f, dr, PIT)
@level('wide-jumpsuit', 5)
def g():
    L, R = [V(.076, .480, -.002), V(.100, .290, .002), V(.116, .040, -.006)], [.0730, .0800, .0960]; f0 = trousers(L, R, .008, .60, .011, .034); f1 = lambda p: smax(f0(p), smin(torso(p), legf(p), .035) - .0145 - .090 * ss(.485, .385, p[:, 1]), .008); fold = lambda p: .0040 * np.exp(-((mir(p)[:, 0] - .090 - .020 * ss(.45, .1, p[:, 1])) / .006) ** 2) * ss(.56, .46, p[:, 1]) + .0028 * np.cos(p[:, 0] * 170) * ss(.38, .10, p[:, 1])
    leg = drape(lambda p: f1(p) - fold(p), .013, .080, .010); S_ = fit(.0135, (.56, .126, .098, 0), (.62, .117, .092, 0), (.68, .118, .093, .001), (.74, .121, .095, .002)); v_ = vee(.838, .56); lim = lambda p: .108 + .020 * ss(.90, .80, p[:, 1]); b = topf(S_, None, 0, .57, None); br = lambda p: smin(b.raw(p), smax(skin(p) - .0125, .78 - p[:, 1], .02), .010)
    bod = lambda p: smax(smax(smax(smax(br(p) + crumple(p) * .5 - .0020 * np.cos((np.abs(p[:, 0]) - .30 * (p[:, 1] - .60)) * 210) * ss(.80, .64, p[:, 1]), .575 - p[:, 1], .004), p[:, 1] - 1.0, .003), -v_(p), .006), np.abs(p[:, 0]) - lim(p), .008); w, wf = band(V(0, .600, .001), V(0, 1, 0), .1275, .0985, .0165, 36, .003, 3, pat=0, tint=.95); z = onto(wf, [[0, .600, 0]])[0]; a = np.linspace(0, 2 * np.pi, 17)[:-1]
    bk = ribbon(np.stack([.0165 * np.cos(a), .600 + .0165 * np.sin(a), np.full(16, z[2] + .003)], 1), .0036, .0036, 5, closed=True, zone=1, gloss=.8); ar = bind(br, lambda p: np.abs(p[:, 0]) - lim(p), [(.115, .895 + .060 * np.cos(k), .055 * np.sin(k)) for k in np.linspace(0, 2 * np.pi, 20, endpoint=False)], .0050, .0042, half=True)
    return [part(leg, [0, -.005, -.21], LEGHI, .0052, 1600), part(bod, TOPLO, TOPHI, .0048, 900), bind(br, v_, vline(.838, .56), .0052, .0042, False), ar, w, bk], (lambda c: ALL(c, bod, wf, PIT))(toefree(leg))
@garment('cape-coat', 7)
def g():
    PP = fit(.032, (.18, .224, .200, 0), (.32, .200, .172, 0), (.42, .180, .149, 0), (.52, .160, .128, 0), (.58, .150, .118, 0), (.65, .144, .113, 0), (.72, .142, .111, 0), (.79, .142, .113, 0), (.86, .140, .108, 0)); t = topf(PP, [(-.03, .066), (.10, .064), (.25, .063), (.36, .058)], .366, .205, (.064, 1.03, .006, .090, .062), .03); f = lambda p: t(p) - .005 * waves(p, 8, 1, 0, .2, .5) + GROOVE(p) * .5 * ss(.34, .46, p[:, 1]); wo = dict(pat=P['wool'], gloss=.02)
    # the cape follows her arms, so it moves with them
    cone = lambda p: smin(sleeve(p, [(-.06, .074), (.05, .083), (.14, .095), (.24, .108)], .9), tube(p, fit(.052, (.60, .215, .150, 0), (.72, .192, .146, 0), (.79, .172, .140, 0), (.86, .156, .131, 0), (.91, .134, .114, -.005)), 2.2), .055); lim = lambda p: smax(.665 - p[:, 1], along(p) - .222, .010)
    cr = lambda p: cone(p) - .0055 * waves(p, 12, 1, 0, .66, .86); cape = lambda p: smax(smax(smax(cr(p), lim(p), .006), -smax(np.abs(p[:, 0]) - .012 - .30 * np.clip(.93 - p[:, 1], 0, 1), -p[:, 2], .004), .006), -neck(p, .068, 1.03, .004, .090, .068), .006); co = collar(lambda p: cr(p) - .001, [(.014, .925, .12), (.056, .878, .12), (.100, .905, .1), (.122, .950, .035), (.118, .965, -.020), (.080, .950, -.100), (0, .935, -.130)], ((.014, .955, .09), (.050, .985, .055), (.070, 1.000, -.008), (.050, 1.008, -.064), (0, 1.010, -.082)), .0150, .010, zone=1, **wo)
    cu, cf = cuff(.356, .0610, .016, zone=1, **wo); be = band(V(0, .600, 0), V(0, 1, 0), .1535, .1215, .0130, 36, .003, 3, zone=1, pat=0, gloss=.2)[0]; be = dict(be, w=weights(be['v'], 'long')); co_ = part(f, [0, .17, -.24], TOPHI, .0060, 1700, mode='long', loose=lambda v, n: ss(.45, .2, v[:, 1]) * .4, **wo); v = co_['v']; m = v[:, 0] < 1e-6; v[m, 0] -= .010 * ss(.44, .20, v[m, 1])       # the fronts overlap, so the coat stays closed
    return [co_, part(cape, [0, .60, -.22], [.42, 1.03, .22], .0056, 1500, **wo), co, cu, be] + buttons(t.raw, [.53, .46, .39], .030, .0120, 1, True, mode='long') + buttons(cr, [.875], 0, .0120, 1), ALL(f, cf, cape)
@garment('evening-clutch', 8)
def g():
    c = WR + ARM * .108 + ARMIN * .030; B = np.stack([V(0, 0, 1.), -ARM, unit(np.cross(V(0, 0, 1.), -ARM))], 1); loc = lambda p: (p - c) @ B; f = lambda p: box(loc(p), V(0, 0, 0), (.080, .042, .0150), .012); fl = lambda p: smax(np.abs(f(p) - .0012) - .0038, np.maximum(-loc(p)[:, 1] - .004, 0 * p[:, 0] - 1), .003); kw = dict(half=False, mode='hand', pat=P['satin'], gloss=.5); ps = [part(f, c - .11, c + .11, .0050, 380, **kw), part(fl, c - .11, c + .11, .0044, 340, tint=.93, **kw)]
    for sg in (1, -1): k = c + B @ V(0, -.004, sg * .0200); s = trimesh.creation.icosphere(1 + FINE); n = np.array(s.vertices); ps.append(dict(finish(n * .0100 + k, n, np.array(s.faces), False, mode='hand', zone=GOLD, gloss=.9), floor=.7))
    return ps, None
@garment('statement-drops', 9)
def g():
    c = V(.194, -.106, .004); ps = [bead(hp(c), .0125, 1, half=True, mode='head'), ribbon(hp([c - V(0, .008, 0), c - V(0, .022, 0)]), .0026, .0026, 5, half=True, mode='head', zone=GOLD, gloss=1.)]; ax = unit(V(.72, 0, .70)); e = unit(np.cross(V(0, 1., 0), ax)); d = c - V(0, .046, 0); a = np.linspace(0, 2 * np.pi, 16, endpoint=False)
    ps.append(ribbon(hp(d + np.sin(a)[:, None] * e * .0205 + np.cos(a)[:, None] * V(0, .0265, 0)), .0042, .0042, 6, closed=True, half=True, mode='head', zone=GOLD, gloss=1., up=lambda p: ax)); s = trimesh.creation.icosphere(1 + FINE); n = np.array(s.vertices); M = np.stack([e, V(0, 1., 0), ax], 1); r = V(.0125, .0180, .0070); ps.append(dict(finish(hp(d + (n * r) @ M.T), unit((n / r) @ M.T), np.array(s.faces), True, mode='head', gloss=1.), floor=.6))
    for x, y in ((-.0165, -.030), (0, -.040), (.0165, -.030)): ps.append(bead(hp(d + e * x + V(0, y, 0)), .0082 if x else .0098, 1, half=True, mode='head', zone=1))
    return ps, None

# ---------- boho and ballet ----------
PETAL = lambda c, r, n=5, turn=0.: [(c[0] + np.sin(a) * r * (.50 + .50 * np.abs(np.cos(n / 2 * (a - turn))) ** .6), c[1] + np.cos(a) * r * (.50 + .50 * np.abs(np.cos(n / 2 * (a - turn))) ** .6)) for a in np.linspace(0, 2 * np.pi, 26)[:-1]]
@garment('peasant-top', 5)
def g():
    PP = fit(.016, (.40, .176, .148, 0), (.48, .162, .132, 0), (.58, .144, .113, 0), (.65, .134, .102, 0), (.72, .132, .100, 0), (.79, .134, .103, 0)); nk = (.080, 1.0, .018, .075, .072); vn = lambda p: smax(smax(np.abs(p[:, 0]) - .22 * np.clip(p[:, 1] - .850, 0, 1) - .001, .03 - p[:, 2], .003), .850 - p[:, 1], .003); an = lambda p: np.arctan2((mir(p) - SH) @ V(0, 0, 1.), (mir(p) - SH) @ -ARMIN); s_ = lambda p: along(p)
    t = topf(PP, [(-.03, .060), (.08, .068), (.20, .084), (.29, .090), (.335, .066), (.352, .040)], .350, .450, None, .034); ga = lambda p: .0036 * np.cos(an(p) * 9) * ss(.18, .30, s_(p)) * (mir(p)[:, 0] > .16); neckg = lambda p: .0024 * np.cos(np.arctan2(p[:, 0], p[:, 2]) * 22) * ss(.83, .90, p[:, 1]) * (np.abs(p[:, 0]) < .13)
    raw = lambda p: t.raw(p) - ga(p) - neckg(p) - .006 * waves(p, 9, 1, 0, .46, .60); hole = lambda p: smin(neck(p, *nk), vn(p), .003); f = lambda p: smax(smax(smax(raw(p), p[:, 1] - 1.01, .003), .455 - p[:, 1], .005), -hole(p), .006); fr, ff = cuff(.366, .0400, .011, pat=0, zone=1); fl = cuff(.352, .0470, .010, pat=0, puff=.004)[0]
    a = np.linspace(0, 2 * np.pi, 40, endpoint=False); q = [(.080 * np.sin(k), .952 - .030 * np.cos(k), .014 + .070 * np.cos(k)) for k in np.linspace(.12, 2 * np.pi - .12, 40)]; ed = bind(raw, lambda p: neck(p, *nk), q, .0062, .0050, False, zone=1); em = []; e = lambda p: raw(p) + neckg(p)
    # stitched flowers down both sides of the opening
    for k, y in enumerate((.838, .790, .744, .700)): x = .050 - .004 * k; em += [panel(e, PETAL((x, y), .0165 - .001 * k, 5, .3 * k), .0044, .009, zone=1 if k % 2 == 0 else 2), patch(e, 'round', (x, y), .0048, .0062, 8, half=True, zone=2 if k % 2 == 0 else 1)]
    for k, y in enumerate((.814, .767, .722)): x = .048 - .004 * k; em += [panel(e, [(x + sg * .004, y + .001), (x + sg * .013, y + .010), (x + sg * .021, y + .008), (x + sg * .014, y - .001)], .0030, .010, zone=2) for sg in (1, -1)]
    st = [curve(e, [(.020, .845), (.018, .76), (.016, .672)], .0026, .0026, half=True, zone=1, n=9), curve(e, [(0, .672), (.016, .672)], .0026, .0026, half=True, zone=1, n=4)]; z = onto(raw, [[.010, .905, 0]])[0]; tie = [ribbon([z + V(.004, .012, .001), z + V(.006, -.012, .006), z + V(.012, -.045, .007), z + V(.013, -.075, .008)], .0024, .0024, 5, half=True, zone=1)]; en = z + V(.013, -.086, .009); tie.append(dict(ribbon([en + V(0, .013, 0), en + V(0, .006, 0), en - V(0, .012, 0)], [.0035, .0060, .0072], [.0035, .0060, .0072], 6, half=True, zone=1), floor=.6))
    return [part(f, TOPLO, TOPHI, .0050, 2000, mode='coat', loose=SW(.52, .44, .2)), rim(raw, .460, .0070, .0030, zone=1, pat=0, n=44, mode='coat', loose=SW(.52, .44, .2)), fr, fl, ed] + em + st + tie, ALL(f, ff)
@level('boho-skirt', 3)
def g():
    S_ = [(.02, .262, .242, 0), (.22, .222, .198, 0), (.40, .174, .148, 0), (.50, .146, .117, 0), (.58, .127, .099, 0), (.62, .118, .092, 0)]; T3 = lambda e: [(y, a + e, b + e, c) for y, a, b, c in S_]; kw = dict(mode='skirt', loose=lambda v, n: ss(.5, .12, v[:, 1]) * .5); fl = dict(pat=P['ditsy'], zone2=1)
    st = lambda y, a, b: ss(y + .003, y - .003, a) * b
    raw = lambda p: tube(p, S_, 2.) - st(.216, p[:, 1], .007) - st(.398, p[:, 1], .007) - np.where(p[:, 1] < .216, .010 * waves(p, 19, 1, .15, .04, .216), np.where(p[:, 1] < .398, .008 * waves(p, 15, 1, .15, .216, .398), .006 * waves(p, 11, 1, 0, .398, .58))); f = lambda p: smax(smax(raw(p), .040 - p[:, 1], .005), p[:, 1] - .600, .005); w, wf = waist(.588, .016, .014); la = []
    for y, e, k, d in ((.219, .007, 15, .008), (.401, .0, 11, .006), (.052, .014, 19, .010)):       # a strip of lace at every seam
        t_ = T3(e); h = lambda p, t_=t_, k=k, d=d, y=y: tube(p, t_, 2.) - d * waves(p, k, 1, 1, 0, 1); la.append(rim(h, y, .0085, .0040, n=60 if y > .3 else 84, zone=1, tint=lambda v, n: 1 - .10 * (np.sin(np.arctan2(v[:, 0], v[:, 2]) * 60) > .2), **kw))
    z = onto(wf, [[.030, .588, 0]])[0]; tie = [ribbon([z + V(0, 0, .003), z + V(.004, -.030, .012), z + V(.008, -.075, .022), z + V(.010, -.110, .030)], .0028, .0028, 5, half=False, zone=1, mode='skirt'), ribbon([z + V(0, 0, .003), z + V(-.008, -.028, .012), z + V(-.013, -.070, .022), z + V(-.014, -.095, .028)], .0028, .0028, 5, half=False, zone=1, mode='skirt')] + [dict(ribbon([z + V(*c) + V(0, .010, 0), z + V(*c), z + V(*c) - V(0, .014, 0)], [.004, .0072, .0085], [.004, .0072, .0085], 6, zone=1, mode='skirt'), floor=.6) for c in ((.010, -.120, .032), (-.014, -.105, .030))]
    return [part(f, [0, .02, -.30], [.31, .63, .30], .0062, 2200, **kw, **fl), w] + la + tie, ALL(f, wf)
@garment('fringe-bag', 8)
def g():
    s, q = strap([V(.120, .57, .085), V(.080, .70, .10), V(.0, .84, .10), V(-.070, .945, .030), V(-.075, .955, -.03), V(-.02, .84, -.09), V(.10, .68, -.08), V(.140, .60, -.01), V(.130, .57, .060)], .0085, .0055, tint=.88); c = V(.108, .530, .070); B = rot([0, 1, 0], 40); loc = lambda p: (p - c) @ B; kw = dict(half=False, mode='hips', lift=2, gloss=.04)
    f = lambda p: (lambda q: smax(box(q, V(0, .002, .022), (.074, .050, .022), .020), np.hypot(q[:, 0] / .95, (q[:, 1] - .030)) - .082, .010))(loc(p)); fl = lambda p: smax(np.abs(f(p) - .0018) - .0044, np.maximum(-loc(p)[:, 1] - .014 + 2.6 * loc(p)[:, 0] ** 2, .006 - loc(p)[:, 2]), .003); ps = [s, part(f, c - .12, c + .12, .0050, 420, **kw), part(fl, c - .12, c + .12, .0044, 360, tint=1.06, **kw)]; rng = np.random.default_rng(4)
    for x in np.linspace(-.062, .062, 13):      # strips of suede that hang from the flap
        y = -.012 + 2.4 * x * x; L_ = .098 - 6 * x * x + rng.uniform(-.006, .006); q = np.array([V(x, y, .0485 - 1.2 * x * x), V(x * 1.02, y - L_ * .35, .0515 - 1.2 * x * x), V(x * 1.05 + rng.uniform(-.002, .002), y - L_ * .70, .0500 - 1.4 * x * x), V(x * 1.08 + rng.uniform(-.003, .003), y - L_, .0480 - 1.4 * x * x)]) @ B.T + c; ps.append(dict(ribbon(q, [.0046, .0044, .0042, .0036], .0016, 4, half=False, mode='hips', up=lambda p: B[:, 2], tint=rng.uniform(.88, 1.02)), lift=2))
    ps += [dict(ribbon(np.array([V(x, -.004 + 2.5 * x * x, .0500 - 1.2 * x * x) for x in np.linspace(-.058, .058, 9)]) @ B.T + c, .0042, .0028, 5, mode='hips', tint=.80, up=lambda p: B[:, 2]), lift=2), dict(bead(c + B @ V(0, .012, .0500), .0085, 1, mode='hips', zone=GOLD), lift=2)]; return ps, None
@garment('ballet-wrap', 5)
def g():
    PP = fit(.0125, (.50, .134, .104, 0), (.58, .127, .098, 0)); v_ = vee(.838, .62); t = topf(PP, [(-.03, .052), (.12, .049), (.25, .0455), (.33, .0400)], .322, .540, None, .024); raw = lambda p: t.raw(p) + crumple(p) * .6; f = lambda p: smax(smax(smax(raw(p), .562 - p[:, 1], .004), p[:, 1] - 1.0, .003), -v_(p), .006); kn = dict(pat=P['knit'], gloss=.02)
    u = np.linspace(0, 1, 13); over = ribbon(onto(raw, np.stack([.004 + (-.118) * u, .846 - .250 * u, 0 * u], 1), 2, .3, .0012), .0085, .0046, 6, up=lambda p: grad(raw, p), pat=P['rib'], tint=.97, floor=.5); un = curve(raw, [(-.004, .846), (.030, .775)], .0075, .0034, n=7, pat=P['rib'], tint=.90); be = band(V(0, .585, 0), V(0, 1, 0), .1300, .1010, .0200, 36, .0035, 4, pat=P['rib'], tint=.97)[0]; bc = onto(raw, [[-.098, .592, 0]])[0]; o = unit(V(-.75, 0, .66))
    return [part(f, TOPLO, TOPHI, .0048, 1300, **kn), bind(raw, v_, vline(.838, .62), .0085, .0050, False, pat=P['rib']), over, un, be, cuff(.318, .0435, .0170, puff=.003)[0], bow(bc + o * .018, .062, tuple(o), faces=280, pat=0, tint=.96)], ALL(f, lambda p: smax(smax(raw(p), .583 - p[:, 1], .004), p[:, 1] - .66, .004))
@level('tulle-skirt', 3)
def g():
    S_ = [(.12, .262, .244, 0), (.24, .236, .216, 0), (.38, .194, .170, 0), (.48, .160, .133, 0), (.55, .137, .109, 0), (.60, .121, .094, 0)]; T3 = lambda e: [(y, a + e, b + e, c) for y, a, b, c in S_]; w, wf = waist(.594, .0160, .0170, pat=P['satin'], gloss=.35); kw = dict(mode='skirt', loose=lambda v, n: ss(.52, .2, v[:, 1]) * .5)
    lay = lambda e, lo, k, d: (lambda p: smax(smax(tube(p, T3(e), 2.) - d * waves(p, k, 1, 0, lo, .58) , lo - .006 * np.sin(np.arctan2(mir(p)[:, 0], p[:, 2]) * 5 + k) - p[:, 1], .003), p[:, 1] - .600, .004)); A, B_, C = lay(-.014, .150, 11, .012), lay(-.004, .180, 12, .010), lay(.012, .214, 12, .012)
    bk = bow(V(0, .594, -.112), .060, (0, 0, -1), faces=260, half=True, tails=True, pat=P['satin'], gloss=.35, mode='hips'); return [part(A, [0, .12, -.28], [.29, .30, .28], .0062, 650, zone=0, tint=.97, floor=.65, **kw), part(B_, [0, .15, -.28], [.29, .33, .28], .0062, 650, zone=1, tint=.98, floor=.65, **kw), part(C, [0, .19, -.27], [.28, .63, .27], .0060, 1300, zone=0, soft=2, **kw), w, bk], ALL(A, B_, C, wf)

# How far her arms stay out, and which point on her body a bag rests on.
EXTRA.update({'flannel-shirt': dict(bulk=.014, sleeve=.350), 'band-tee': dict(bulk=.010), 'studded-belt-bag': dict(hold=[.07, .56, .085], bulk=.012), 'baggy-hoodie': dict(bulk=.030), 'boxy-tee': dict(bulk=.010), 'bomber-jacket': dict(bulk=.030, sleeve=.350), 'asymmetric-knit': dict(bulk=.018), 'polo-sweater': dict(bulk=.010), 'mermaid-gown': dict(bulk=.012), 'cape-coat': dict(bulk=.034, sleeve=.350), 'peasant-top': dict(bulk=.014), 'fringe-bag': dict(hold=[.09, .56, .080], bulk=.012), 'crest-blazer': dict(bulk=.012, sleeve=.350)})
