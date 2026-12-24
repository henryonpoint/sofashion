"""Tops, dresses and coats for the bigger wardrobe. Same tools as clothes.py; names, prices and colors are in src/data/clothes-tops.json."""
from clothes import *
import doll
from doll import BONES
def part(*a, **k):
    """The two halves overlap by a hair at the middle, so no gap opens there when she walks."""
    q = doll.part(*a, **k)
    if q['half']: q['v'][np.abs(q['v'][:, 0]) < 1e-6, 0] = -.0007
    if k.get('mode') == 'long': q['w'] = even(q['w'])
    return q
def even(w):
    """Only four bones are stored for a point. A long coat has five low down, and dropping one of them pulled the halves apart: here the shins hand their share to the thighs."""
    w = w.copy(); I = BONES.index
    for a, b in (('thigh', 'shin'), ('thigh2', 'shin2')): w[:, I(a)] += w[:, I(b)]; w[:, I(b)] = 0
    return w

def still(parts):
    """A sleeveless body stays on her chest: where cloth followed the arm it made a fin in front of the armpit, and wings with her arms up."""
    I = BONES.index
    for q in parts:
        w = q['w'] = q['w'].copy(); k = q['v'][:, 1] < .90
        for b in ('clav', 'upper', 'fore', 'hand'): w[k, I('chest')] += w[k, I(b)]; w[k, I(b)] = 0
    return parts

# ---------- helpers ----------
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
def ring(c, rx, ry, plane='xz', n=28):
    a = np.linspace(0, 2 * np.pi, n, endpoint=False); o = np.zeros((n, 3)); i, j = 'xyz'.index(plane[0]), 'xyz'.index(plane[1]); o[:, i], o[:, j] = np.sin(a) * rx, np.cos(a) * ry; return o + V(*c)
FLOWER = [(np.sin(a) * (.52 + .48 * np.abs(np.cos(2.5 * a)) ** .55), np.cos(a) * (.52 + .48 * np.abs(np.cos(2.5 * a)) ** .55)) for a in np.linspace(0, 2 * np.pi, 40, endpoint=False)]
def decal(f, pts, c, size, lift=.004, back=False, **kw):
    """Like patch, for a drawn shape. Every point must be seen from its middle."""
    s = np.array(pts, float); n = len(s) * (3 if FINE else 1); a = np.linspace(0, len(s), n, endpoint=False); s = np.stack([np.interp(a, np.arange(len(s) + 1), np.r_[s[:, k], s[0, k]]) for k in (0, 1)], 1) * size; sg = -1 if back else 1; vs = []
    for k, l in [(1., -.002), (.99, lift), (.5, lift + .0008), (.0, lift + .001)]: vs.append(onto(f, np.c_[s * k + np.array(c)[None], np.zeros(n)], 2, .3 * sg, l, -sg))
    v, _, t = loft(vs, False, False); nn = grad(f, v); return dict(finish(v, nn, fixwind(v, nn, t), kw.pop('half', False), **kw), floor=.6)
def fixwind(v, nn, t): return t if (np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]) * nn[t[:, 0]]).sum() > 0 else t[:, ::-1]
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
PIT = lambda p: ell(mir(p), V(.108, .797, 0), V(.036, .036, .075))       # the skin just under the edge of a sleeveless top, hidden so it can not poke through
def bodice(S_, t=.010): return fit(t, *[a for a in S_ if .50 < a[0] < .70])       # the top of a dress, meeting its skirt exactly
PLACKET = lambda f, y0, y1, w=.013, **kw: curve(f, [(0, y0), (0, y1)], w, .0042, n=14, lift=.0012, tint=1., **kw)
def studs(f, pts, r=.0085, zone=GOLD, half=False, n=9, **kw): return [patch(f, 'round', c, r, .0055, n, zone=zone, half=half, **{'gloss': .5, **kw}) for c in pts]
def ruche(p, amp, freq, y0, y1): return amp * np.sin(p[:, 1] * freq + 1.2 * np.sin(np.arctan2(p[:, 0], p[:, 2]) * 3)) * ss(y0, y0 + .02, p[:, 1]) * ss(y1, y1 - .02, p[:, 1])
SW = lambda y0, y1, a: (lambda v, n: ss(y0, y1, v[:, 1]) * a * (np.abs(v[:, 0]) < .3))       # how freely a skirt swings
def skirt(S_, hem, top, wv=(0, 0), n=2., up=.30):
    """An open skirt. wv: (number of folds, depth at the hem)."""
    return lambda p: smax(smax(tube(p, S_, n) - (wv[1] * waves(p, wv[0], 1., .06, hem, hem + up) if wv[0] else 0), hem - p[:, 1], .005), p[:, 1] - top, .005)
ALL = lambda *fs: (lambda p: np.min([f(p) for f in fs], 0))
def armholes(f, lim, c=(.10, .905, 0), ry=.055, rz=.055, **kw): return bind(f, lambda p: np.abs(p[:, 0]) - lim(p), ring(c, rz, ry, 'zy', 20), half=True, **kw)

# ---------- tops ----------
@garment('baby-tee', 5)
def g():
    nk = (.070, 1.0, .020, .085, .068); f0 = topf(fit(.0085, (.42, .122, .096, 0), (.52, .1275, .099, 0)), [(-.03, .050), (.05, .049), (.10, .051)], .088, .548, nk); f = lambda p: f0(p) + crumple(p) * .7
    return [light(part(f, TOPLO, TOPHI, .0046, 1300), .548), dict(neckrib(f0, nk, .009, .006), zone=1), rim(f0.raw, .550, .009, .003, zone=1), cuff(.088, .0520, .008, pat=0, zone=1, puff=.002)[0], decal(f, FLOWER, (0, .835), .025, .003, zone=1), patch(f, 'round', (0, .835), .0080, .0062, 9, zone=GOLD)], f
@garment('graphic-sweatshirt', 5)
def g():
    f0 = topf(fit(.034, (.42, .170, .138, 0), (.55, .170, .136, 0), (.65, .162, .126, 0), (.72, .156, .120, 0), (.79, .150, .118, 0)), [(-.03, .066), (.12, .072), (.28, .074), (.36, .056)], .362, .470, (.068, 1.0, .016, .070, .064), .036); f = lambda p: f0(p) + crumple(p) * 1.4 + folds(p, V(.24, .78, .03), V(.6, 1, 0), .003, 70, .07); hp, h = band(V(0, .472, 0), V(0, 1, 0), .160, .128, .024, 36); cp, cf = cuff(.374, .047, .022)
    a = np.linspace(-np.pi / 2, np.pi / 2, 13); sun = np.r_[np.stack([np.sin(a), np.cos(a)], 1), [[.5, 0], [0, 0], [-.5, 0]]] - V(0, .4); bar = lambda x, y, w: curve(f, [(-x, y), (0, y), (x, y)], w, .0025, n=9, zone=1)
    return [light(part(f, TOPLO, TOPHI, .0050, 1500, gloss=.02), .470), hp, cp, neckrib(f0, (.068, 1.0, .016, .070, .064), .014, .008), decal(f, sun, (0, .795), .072, zone=1), bar(.072, .748, .0060), bar(.062, .725, .0052), bar(.046, .704, .0044)], ALL(f, h, cf)
@garment('ribbed-tank', 1)
def g():
    nk = (.068, 1.0, .02, .118, .072); t = topf(fit(.0068), None, 0, .43, None); lim = lambda p: .074 + .042 * ss(.90, .845, p[:, 1]); hole = lambda p: smin(neck(p, *nk), BACK(p, 1.0, .085), .01); raw = hug(t.raw)
    f = lambda p: smax(smax(smax(smax(raw(p), .43 - p[:, 1], .004), -hole(p), .006), np.abs(p[:, 0]) - lim(p), .006), p[:, 1] - 1., .004); return still([part(f, TOPLO, TOPHI, .0046, 1100, pat=P['rib']), bind(raw, hole, ring((0, .93, 0), .07, .07), .0075, tint=.92), armholes(raw, lim, w=.0085, tint=.92)]), ALL(f, PIT)
@garment('off-shoulder-knit', 5)
def g():
    f0 = topf(fit(.018, (.42, .142, .114, 0), (.55, .140, .110, 0), (.65, .126, .098, 0), (.72, .122, .094, 0)), [(-.03, .060), (.12, .062), (.30, .060), (.36, .046)], .362, .530, None, .03); T_ = [(.80, .262, .100, 0), (.840, .256, .100, 0), (.868, .240, .096, 0), (.900, .206, .084, 0), (.93, .18, .07, 0)]
    f = lambda p: smax(f0(p) + crumple(p), p[:, 1] - .880, .006); fold = lambda p: smax(np.abs(tube(p, T_, 2.3)) - .0075, np.abs(p[:, 1] - .868) - .030 + .1 * np.abs(p[:, 0]) * 0, .010); hp, h = band(V(0, .532, 0), V(0, 1, 0), .137, .108, .020, 36); cp, cf = cuff(.374, .044, .022)
    return [light(part(f, TOPLO, TOPHI, .0050, 1300, pat=P['knit'], gloss=.02), .53), part(fold, [0, .82, -.13], [.30, .92, .13], .0048, 760, pat=P['rib'], gloss=.02, tint=1.), hp, cp], ALL(f, h, cf, fold)
SHIRTNK = (.060, 1.0, .010, .066, .060); LEAF = [(.007, .940, .1), (.036, .884, .1), (.066, .918, .08), (.090, .948, .040), (.094, .955, -.010), (.066, .952, -.070), (0, .945, -.095)]
def cuffs(s=.360, r=.043, h=.021, **kw): return cuff(s, r, h, **{'pat': 0, 'puff': .002, **kw})
@garment('oxford-shirt', 5)
def g():
    curve_ = lambda p: .446 + .046 * ss(.07, .165, np.abs(p[:, 0])); P_ = fit(.024, (.36, .158, .130, 0), (.42, .156, .128, 0), (.55, .152, .121, 0), (.65, .144, .112, 0), (.72, .140, .108, 0), (.79, .138, .108, 0)); t = topf(P_, [(-.03, .062), (.12, .066), (.28, .064), (.35, .050)], .352, .36, SHIRTNK, .034)
    f = lambda p: smax(t(p) + crumple(p) * 1.4 + folds(p, V(.24, .78, .03), V(.6, 1, 0), .0025, 75, .06), curve_(p) - p[:, 1], .006); cp, cf = cuffs(.362, .046, .022); 
    return [part(f, TOPLO, TOPHI, .0050, 1500), PLACKET(f, .452, .945), collar(t.raw, LEAF), cp, patch(f, 'pocket', (.068, .815), (.026, .026), .0035, 20)] + studs(f, [(0, y) for y in (.86, .78, .70, .62, .54)], .0060, 1, gloss=.4), ALL(f, cf)
def vee(low, k, hi=.99):
    """A V neck: its lowest point and how fast it opens."""
    return lambda p: smin(neck(p, .064, 1.0, .012, .064, .062), smax(np.abs(p[:, 0]) - k * (p[:, 1] - low), .01 - p[:, 2], .004), .004)
def vline(low, k, n=9): u = np.linspace(0, 1, n); q = [(k * (.955 - low) * t, low + (.955 - low) * t, .09 - .05 * t) for t in u] + [(.064 * np.cos(a), .965, -.01 - .055 * np.sin(a)) for a in np.linspace(.4, np.pi / 2, 5)]; q = np.array(q); return np.r_[q[::-1] * V(-1, 1, 1), q[1:]]
@garment('turtleneck', 1)
def g():
    f = lambda p: smax(smax(smax(smin(tube(p, fit(.0085), 2.2), smax(skin(p) - .0085, .70 - p[:, 1] - 9 * (np.abs(p[:, 0]) > .15), .03), .020) + crumple(p) * .5, along(p) - .362, .004), .43 - p[:, 1], .004), p[:, 1] - 1.0, .004); co = band(V(0, .984, -.012), V(0, 1, .10), .060, .057, .032, 26, .007, 4)[0]
    return [part(f, TOPLO, TOPHI, .0048, 1400, pat=P['rib']), co, cuff(.362, .0355, .012, puff=.002)[0]], f
@garment('bustier-top', 5)
def g():
    t = topf(fit(.0095, (.42, .126, .100, 0), (.52, .129, .101, 0)), None, 0, .50, None); b = hug(t.raw, .0085); x_ = lambda p: np.abs(p[:, 0]); top = lambda p: np.where(p[:, 2] > 0, .874 + .016 * np.exp(-((x_(p) - .048) / .026) ** 2) - .040 * ss(.060, .120, x_(p)), .834); low = lambda p: .572 - .034 * np.exp(-(p[:, 0] / .050) ** 2)
    f = lambda p: smax(smax(b(p), p[:, 1] - top(p), .005), low(p) - p[:, 1], .005); bones = [curve(b, [(x * .92, .575), (x * .86, .68), (x, .82)], .0034, .0030, bk, 9, half=True, tint=.90) for x, bk in ((.034, False), (.074, False), (.034, True), (.074, True))]
    edge = bind(b, lambda p: top(p) - p[:, 1], [(.1 * np.sin(a), .86, .085 * np.cos(a)) for a in np.linspace(0, 2 * np.pi, 36, endpoint=False)], .0055, .0048, zone=1); hem = bind(b, lambda p: p[:, 1] - low(p), [(.12 * np.sin(a), .56, .095 * np.cos(a)) for a in np.linspace(0, 2 * np.pi, 32, endpoint=False)], .0055, .0045, zone=1, inset=.001)
    return still([part(f, TOPLO, TOPHI, .0046, 900, gloss=.12), edge, hem, straps(.888, .836, .056, .0095, .0036)] + bones), ALL(f, PIT)
@garment('tie-blouse', 5)
def g():
    S_ = fit(.010, (.44, .176, .146, 0), (.52, .156, .126, 0), (.58, .132, .103, 0), (.64, .110, .086, 0)); v_ = vee(.868, .62); t = topf(S_, [(-.03, .058), (.05, .078), (.12, .080), (.17, .052)], .168, .475, None); raw = lambda p: t.raw(p) + .008 * waves(p, 11, 1, 0, .48, .62) - .004 * np.sin(np.arctan2(*[((mir(p) - SH) @ a) for a in (V(0, 0, 1.), -ARMIN)]) * 7) * ss(.02, .10, along(p)) * (along(p) < .165) * (mir(p)[:, 0] > .13)
    f = lambda p: smax(smax(raw(p), .478 - p[:, 1], .005), -v_(p), .006); fr, ff = cuff(.176, .056, .014, pat=0, puff=.004)
    ps = [part(f, TOPLO, TOPHI, .0050, 1900), bind(raw, v_, vline(.868, .62), .0055, .0045, False), cuff(.166, .050, .006, pat=0, zone=1)[0], fr, rim(raw, .480, .007, .002, n=48)]
    return ps + [bow(onto(raw, [[0, y, 0]])[0] + V(0, 0, .010), s, (0, .06, 1), zone=1, half=True, faces=190) for y, s in ((.848, .034), (.765, .034), (.682, .034))], f
@garment('sweater-vest', 5)
def g():
    v_ = vee(.800, .46); PV = fit(.020, (.42, .142, .116, 0), (.55, .138, .108, 0), (.65, .124, .097, 0), (.72, .122, .096, 0)); b = topf(PV, None, 0, .518, None); lim = lambda p: .120 - .010 * ss(.84, .90, p[:, 1]); raw = lambda p: smin(b.raw(p), skin(p) - .020 - .009 * ss(.91, .95, p[:, 1]) * ss(.0, -.03, p[:, 2]), .01)
    vest = lambda p: smax(smax(smax(smax(raw(p) + crumple(p) * .6, p[:, 1] - .99, .003), .512 - p[:, 1], .005), -v_(p), .006), np.abs(p[:, 0]) - lim(p), .008)
    s0 = topf(fit(.006), [(-.03, .053), (.12, .059), (.28, .058), (.35, .046)], .352, .40, SHIRTNK, .02); s1 = lambda p: s0(p) + folds(p, V(.225, .80, .03), V(.6, 1, 0), .0025, 75, .06); sh = lambda p: smax(s1(p) + .014 * ss(-.001, -.010, vest(p)), .775 + .062 * ss(.085, .105, np.abs(p[:, 0])) - p[:, 1] - 9 * (np.abs(p[:, 0]) > .145), .004)
    cp, cf = cuffs(.360, .042, .019, zone=1)
    return still([part(vest, TOPLO, TOPHI, .0046, 1500, pat=P['argyle'], gloss=.02), armholes(raw, lim, (.115, .895, 0), .060, .060, w=.0070, pat=P['rib'])]) + [part(sh, TOPLO, TOPHI, .0050, 850, zone=1), collar(s0.raw, [(.007, .940, .1), (.034, .892, .1), (.058, .922, .08), (.076, .950, .040), (.080, .958, -.010), (.058, .955, -.066), (0, .950, -.090)], zone=1), rim(raw, .524, .018, .003, pat=P['rib']), cp, bind(raw, v_, vline(.800, .46), .0070, .0055, False, pat=P['rib'])], ALL(vest, lambda p: smax(s1(p), .775 + .062 * ss(.085, .105, np.abs(p[:, 0])) - p[:, 1] - 9 * (np.abs(p[:, 0]) > .145), .004), cf)
@garment('rugby-shirt', 5)
def g():
    nk = SHIRTNK; f0 = topf(fit(.024, (.42, .156, .126, 0), (.55, .152, .121, 0), (.65, .144, .112, 0), (.72, .140, .108, 0), (.79, .138, .108, 0)), [(-.03, .062), (.12, .064), (.28, .062), (.36, .048)], .362, .480, nk, .034); f = lambda p: f0(p) + crumple(p)
    ty = lambda p: np.minimum(np.abs(p[:, 1] - .708) - .040, np.abs(p[:, 1] - .570) - .012); ta = lambda p: np.minimum(np.abs(along(p) - .205) - .040, np.abs(along(p) - .310) - .010); right = lambda p: np.where(np.abs(p[:, 0]) > .154, ta(p), ty(p))
    s1 = lambda p: smax(f(p) - .0008, np.maximum(ty(p), np.abs(p[:, 0]) - .170), .001); s2 = lambda p: smax(f(p) - .0008, np.maximum(ta(p), .154 - np.abs(p[:, 0])), .001); inn = lambda p: f(p) + .0060 * ss(-.0015, -.0030, right(p)); cp, cf = cuff(.374, .044, .020); 
    return [light(part(inn, TOPLO, TOPHI, .0048, 1300), .48), part(s1, [0, .54, -.16], [.18, .77, .16], .0042, 560, zone=1, floor=.7), part(s2, [.15, .60, -.10], [.40, .90, .10], .0042, 480, zone=1, floor=.7), rim(f0.raw, .482, .011), cp, PLACKET(f, .815, .945, .016, zone=WHITE), collar(f0.raw, LEAF, zone=WHITE)] + studs(f, [(0, .885), (0, .840)], .0055, 0, gloss=.4), ALL(f, cf)

# ---------- dresses ----------
def straps(y0, y1, x0=.056, w=.0062, th=.0034, **kw): return shoulder([V(x0, y0 - .004, .085), V(x0 + .008, .915, .066), V(x0 + .014, .950, .025), V(x0 + .015, .960, -.012), V(x0 + .010, .935, -.050), V(x0, .89, -.075), V(x0 - .004, y1 - .004, -.080)], w, th, **kw)
def ringtop(f, y, w=.0045, th=.004, **kw): return bind(f, lambda p: y(p) - p[:, 1], [(.11 * np.sin(a), .85, .088 * np.cos(a)) for a in np.linspace(0, 2 * np.pi, 36, endpoint=False)], w, th, **{'tidy': 5, **kw})
@garment('slip-dress', 5)
def g():
    S_ = fit(.0095, (.15, .180, .164, 0), (.30, .164, .142, 0), (.40, .156, .128, 0), (.46, .151, .119, 0), (.50, .147, .112, 0), (.54, .137, .104, 0), (.58, .122, .094, 0), (.65, .107, .084, .001), (.72, .106, .084, .002)); t = topf(S_, None, 0, .165, None); top = lambda p: np.where(p[:, 2] > 0, .872 - .010 * np.exp(-(p[:, 0] / .035) ** 2) - .036 * ss(.056, .120, np.abs(p[:, 0])), .834)
    rr = lambda p: np.hypot(p[:, 0] * .9, p[:, 1] - .965); cowl = lambda p: .0034 * np.sin((rr(p) - .092) * 200) * np.exp(-((rr(p) - .128) / .034) ** 2) * ss(.03, .06, p[:, 2]); h = hug(t.raw); raw = lambda p: h(p) - .005 * waves(p, 7, 1, 0, .17, .45) + cowl(p) + folds(p, V(.07, .56, .08), V(.35, 1, 0), .0018, 65, .08)
    f = lambda p: smax(smax(raw(p), p[:, 1] - top(p), .005), .165 - p[:, 1], .005); return still([part(f, [0, .14, -.20], [.24, .93, .20], .0052, 2000, pat=P['satin'], mode='coat', loose=SW(.5, .2, .45), gloss=.25, soft=1), ringtop(h, top), straps(.872, .836)]), ALL(f, PIT)
@garment('wrap-dress', 5)
def g():
    S_ = [(.22, .216, .190, 0), (.42, .170, .142, 0), (.52, .142, .110, 0), (.60, .1155, .0895, 0), (.66, .109, .086, .001)]; v_ = vee(.835, .50); fw = dict(pat=P['flowers']); wv = lambda p: .008 * waves(p, 9, 1., .05, .24, .54)
    t = topf(bodice(S_, .011), [(-.03, .053), (.05, .062), (.12, .088)], .112, .60, None); fl = lambda p: .010 * np.cos(np.arctan2((mir(p) - SH) @ V(0, 0, 1.), (mir(p) - SH) @ -ARMIN) * 6) * ss(.03, .11, along(p)) * (mir(p)[:, 0] > .13) * (p[:, 1] > .72); raw = lambda p: t.raw(p) - fl(p)
    bod = lambda p: smax(smax(smax(smax(raw(p), along(p) - .112 - 9 * (mir(p)[:, 0] < .13), .004), p[:, 1] - 1.01, .003), .60 - p[:, 1], .004), -v_(p), .006); sk0 = lambda p: tube(p, S_, 2.) - wv(p); sk = lambda p: smax(smax(sk0(p), .245 - p[:, 1], .005), p[:, 1] - .604, .005)
    edge = lambda y: .085 - .16 * ss(.62, .24, y); y = np.linspace(.605, .236, 21); q = onto(sk0, np.stack([edge(y), y, y * 0], 1), lift=.012); q[:, 0] += .005 * np.sin(np.arange(21) * 2.2); q[:, 2] += .004 * np.cos(np.arange(21) * 2.2); ru = ribbon(q, np.linspace(.008, .021, 21), .0042, 6, mode='coat', loose=.3, floor=.4, **fw)
    y2 = np.linspace(.615, .868, 9); lapo = curve(raw, np.stack([-.095 + .095 * ((y2 - .615) / .253), y2], 1), .0055, .0040, n=9); w, wf = band(V(0, .606, .001), V(0, 1, 0), .1225, .0955, .016, 32, .004, 3, pat=0); bc = onto(sk0, [[.088, .604, 0]])[0] + V(.004, 0, .014)
    return [part(bod, TOPLO, TOPHI, .0048, 1000, **fw), part(sk, [0, .22, -.24], [.26, .65, .24], .0055, 1000, **fw, **DR), bind(raw, v_, vline(.835, .50), .0055, .0042, False), ru, lapo, w, bow(bc, .055, (.55, 0, 1), faces=300)], ALL(bod, sk, wf)
@garment('shirt-dress', 5)
def g():
    S_ = fit(.020, (.26, .206, .180, 0), (.42, .170, .142, 0), (.52, .146, .116, 0), (.58, .128, .100, 0), (.62, .120, .094, 0), (.66, .124, .097, 0), (.72, .130, .102, 0), (.79, .134, .106, 0)); t = topf(S_, [(-.03, .062), (.12, .062), (.24, .056)], .238, .27, SHIRTNK, .034); lo = lambda p: .290 + .032 * ss(.10, .21, np.abs(p[:, 0])); f = lambda p: smax(t(p) - .005 * waves(p, 8, 1, 0, .28, .56) + crumple(p) * .8, lo(p) - p[:, 1], .005)
    be, bf = band(V(0, .622, 0), V(0, 1, 0), .1245, .0985, .014, 34, .003, 3, zone=1, pat=0, gloss=.2); bz = .0985 + .004; bk = ribbon([V(-.016, .610, bz), V(-.016, .634, bz), V(.016, .634, bz), V(.016, .610, bz)], .0030, .0030, 5, closed=True, zone=GOLD, gloss=.7, mode='spine')
    return [part(f, [0, .26, -.22], TOPHI, .0052, 2000, mode='coat', loose=DR['loose']), PLACKET(f, .296, .945, .012, mode='coat', loose=.0), collar(t.raw, LEAF), be, bk, cuffs(.238, .0565, .018)[0]] + studs(f, [(0, y) for y in (.86, .78, .70)], .0060, WHITE) + studs(f, [(0, y) for y in (.54, .46, .38)], .0060, WHITE, mode='coat'), ALL(f, bf)
@garment('milkmaid-dress', 5)
def g():
    S_ = [(.16, .222, .200, 0), (.30, .190, .164, 0), (.42, .160, .134, 0), (.52, .138, .108, 0), (.60, .1155, .0895, 0), (.66, .109, .086, .001)]; di = dict(pat=P['ditsy']); t = topf(bodice(S_), [(-.03, .056), (.05, .080), (.11, .080), (.15, .050)], .148, .60, None); hole = lambda p: smax(np.abs(p[:, 0]) - .066, np.where(p[:, 2] > 0, .880, .925) - p[:, 1], .012)
    raw = lambda p: t.raw(p) - .0024 * waves(p, 19, 1, 1, 0, 1) * ss(.115, .095, np.abs(p[:, 0])); bod = lambda p: smax(smax(smax(smax(raw(p), along(p) - .148 - 9 * (mir(p)[:, 0] < .13), .004), p[:, 1] - 1.0, .003), .60 - p[:, 1], .004), -hole(p), .006)
    sk = skirt(S_, .285, .604, (13, .007)); ru = skirt([(y, a + .008, b + .008, c) for y, a, b, c in S_], .170, .300, (17, .012), up=.13); fr, _ = cuff(.156, .053, .012, pat=0, puff=.004)
    a = np.linspace(0, 2 * np.pi, 32, endpoint=False); q = [(.068 * np.sign(np.sin(x)) * abs(np.sin(x)) ** .6, .905 + .055 * (abs(np.sin(x)) > .55) - .02 * (np.cos(x) > .8), .085 * np.cos(x)) for x in a]; w = band(V(0, .606, .001), V(0, 1, 0), .1240, .0970, .013, 32, .004, 3, pat=0)[0]; z = onto(raw, [[0, .868, 0]])[0]
    return [part(bod, TOPLO, TOPHI, .0046, 1100, **di), part(sk, [0, .27, -.22], [.24, .64, .22], .0055, 700, **di, **DR), part(ru, [0, .15, -.25], [.27, .32, .25], .0055, 650, **di, **DR), fr, w, bind(raw, hole, q, .0055, .0045, tidy=2), bow(z + V(0, 0, .010), .046, (0, .08, 1), zone=1, half=True, faces=220)], ALL(bod, sk, ru)
@garment('knit-midi', 5)
def g():
    S_ = fit(.0095, (.13, .150, .138, 0), (.20, .144, .128, 0), (.30, .148, .126, 0), (.40, .152, .120, 0), (.46, .150, .114, 0), (.50, .146, .110, 0), (.54, .136, .103, 0), (.58, .1225, .0945, 0))
    raw = lambda p: smin(tube(p, S_, 2.2), smax(skin(p) - .0085, .60 - p[:, 1], .03), .012); f = lambda p: smax(smax(smax(raw(p) + crumple(p) * .6, along(p) - .362 - 9 * (p[:, 1] < .56), .004), .150 - p[:, 1], .004), p[:, 1] - 1.0, .004)
    return [part(f, [0, .13, -.18], TOPHI, .0052, 2300, pat=P['rib'], mode='coat', loose=SW(.45, .15, .2), gloss=.02), band(V(0, .966, -.010), V(0, 1, .10), .062, .058, .016, 26, .005, 3)[0], rim(raw, .153, .014, .003, mode='coat', loose=.2, pat=P['rib']), cuff(.366, .0375, .014, puff=.002)[0]], f
@garment('sixties-dress', 5)
def g():
    S_ = fit(.014, (.32, .208, .180, 0), (.42, .184, .155, 0), (.52, .162, .132, 0), (.60, .146, .115, 0), (.68, .132, .103, 0), (.75, .124, .096, 0)); t = topf(S_, [(-.03, .056), (.10, .058), (.17, .062)], .168, .338, SHIRTNK, .03); f = lambda p: t(p) + crumple(p) * .5
    fl = lambda p: smax(smax(np.abs(f(p) - .0055) - .0055, poly(np.abs(p[:, 0]), p[:, 1], [(.052, .520), (.112, .520), (.112, .492), (.052, .492)]) - .006, .004), -p[:, 2], .003)
    return [light(part(f, [0, .31, -.22], TOPHI, .0052, 1900, mode='coat', loose=DR['loose']), .338), collar(t.raw, [(.006, .940, .1), (.016, .903, .1), (.036, .886, .1), (.060, .888, .1), (.080, .908, .08), (.096, .938, .040), (.100, .952, -.010), (.070, .945, -.075), (0, .932, -.10)], zone=1), part(fl, [.03, .47, .02], [.14, .54, .20], .0044, 200, zone=1), rim(t.raw, .342, .015, .003, zone=1, mode='coat', loose=.5), cuffs(.166, .0630, .014, zone=1)[0]] + studs(f, [(0, .84), (0, .77), (0, .70)], .0100, 1, n=12), f
@garment('tiered-maxi', 5)
def g():
    S_ = [(.06, .230, .212, 0), (.24, .200, .178, 0), (.40, .166, .142, 0), (.52, .140, .110, 0), (.60, .1165, .0905, 0), (.68, .109, .086, .001)]; b = topf(bodice(S_, .0105), None, 0, .598, None); h = hug(b.raw); top = lambda p: np.where(p[:, 2] > 0, .876 - .040 * ss(.056, .120, np.abs(p[:, 0])), .836); raw = lambda p: h(p) - .0030 * waves(p, 17, 1, 1, 0, 1)
    bod = lambda p: smax(smax(raw(p), p[:, 1] - top(p), .005), .60 - p[:, 1], .004); T3 = lambda e: [(y, a + e, c + e, z) for y, a, c, z in S_]; A = skirt(T3(.018), .068, .250, (17, .011), up=.16); B_ = skirt(T3(.009), .232, .430, (15, .009), up=.18); C = skirt(T3(.0), .415, .604, (13, .007), up=.18); kw = dict(mode='coat', loose=SW(.5, .1, .5))
    kn = bow(V(.074, .968, -.004), .034, (0, .5, 1), (0, 1, -.4), faces=170); w = band(V(0, .606, .001), V(0, 1, 0), .1250, .0980, .013, 32, .004, 3, pat=0)[0]
    return still([part(bod, TOPLO, TOPHI, .0046, 950), ringtop(h, top, .0045, .0045), part(A, [0, .05, -.27], [.29, .27, .27], .0058, 620, **kw), part(B_, [0, .21, -.24], [.26, .45, .24], .0058, 480, **kw), part(C, [0, .40, -.21], [.23, .64, .21], .0055, 400, **kw), w, straps(.874, .838, .058, .0100), kn]), ALL(bod, A, B_, C, PIT)
@garment('ball-gown', 5)
def g():
    S_ = [(.0, .305, .285, 0), (.20, .275, .250, 0), (.40, .215, .190, 0), (.52, .160, .134, 0), (.59, .122, .095, 0), (.65, .109, .085, .001)]; b = topf(bodice(S_), None, 0, .585, None); h = hug(b.raw); top = lambda p: np.where(p[:, 2] > 0, .866 + .012 * np.exp(-((np.abs(p[:, 0]) - .046) / .028) ** 2), .850); bod = lambda p: smax(smax(h(p), p[:, 1] - top(p), .005), .588 - p[:, 1], .004); sa = dict(pat=P['satin'], gloss=.2)
    T_ = [(.80, .248, .097, 0), (.840, .241, .098, 0), (.868, .227, .095, 0), (.900, .198, .085, 0), (.93, .17, .07, 0)]; dr = lambda p: smax(np.abs(tube(p, T_, 2.3) + .0030 * np.sin((p[:, 1] - .12 * np.abs(p[:, 0])) * 210)) - .0075, np.abs(p[:, 1] - .858) - .024, .008); sk = skirt(S_, .018, .594, (12, .018), up=.55)
    w = band(V(0, .596, .001), V(0, 1, 0), .1270, .1000, .017, 32, .004, 3, zone=1, pat=0, gloss=.3)[0]; return [part(bod, TOPLO, TOPHI, .0048, 650, **sa), part(dr, [0, .81, -.13], [.28, .91, .13], .0044, 760, **sa), part(sk, [0, .0, -.33], [.35, .63, .33], .0068, 1600, mode='coat', loose=SW(.5, .1, .45), soft=1, **sa), w, bow(V(0, .600, -.114), .085, (0, 0, -1), zone=1, half=True, faces=280, gloss=.2)], ALL(bod, sk, dr, PIT)

# ---------- coats ----------
def edges(f, gap, q, w=.006, th=.0048, **kw): return bind(f, gap, q, w, th, False, half=True, inset=.002, **kw)
def opening(x0, x1, y0=.72, y1=.96): return lambda p: smax(np.abs(p[:, 0]) - x0 - x1 * ss(y0, y1, p[:, 1]), -p[:, 2] - .10 * ss(.52, .46, p[:, 1]), .008)       # an open front, wider towards her neck
@garment('trench-coat', 7)
def g():
    PP = fit(.032, (.19, .226, .202, 0), (.32, .200, .173, 0), (.42, .180, .150, 0), (.52, .158, .128, 0), (.58, .144, .115, 0), (.62, .137, .110, 0), (.66, .140, .111, 0), (.72, .144, .113, 0), (.79, .146, .117, 0), (.86, .142, .110, 0)); nk = (.066, 1.03, .010, .098, .062); vn = lambda p: smax(smax(np.abs(p[:, 0]) - .60 * np.clip(p[:, 1] - .815, 0, 1), .03 - p[:, 2], .004), .820 - p[:, 1], .004)
    t = topf(PP, [(-.03, .068), (.10, .069), (.25, .068), (.36, .064)], .366, .205, None, .03); raw = lambda p: t.raw(p) - .006 * waves(p, 8, 1, 0, .2, .56); f = lambda p: smax(smax(smax(raw(p) + crumple(p) * .7, .205 - p[:, 1], .006), -neck(p, *nk), .010), -vn(p), .008); kw = dict(mode='long', loose=lambda v, n: ss(.45, .2, v[:, 1]) * .4)
    lap = panel(t.raw, [(.002, .818), (.060, .866), (.098, .902), (.076, .914), (.086, .944), (.062, .958), (.034, .900)], .0105); co = collar(t.raw, [(.046, .944, .1), (.082, .898, .1), (.108, .930, .06), (.118, .950, .02), (.112, .955, -.025), (.075, .945, -.085), (0, .930, -.115)], ((.050, .958, .05), (.056, .966, .030), (.062, .974, -.010), (.044, .980, -.060), (0, .982, -.074)), .013, .010)
    y = np.linspace(.815, .210, 16); fold = ribbon(onto(raw, np.stack([y * 0 + .052, y, y * 0], 1), lift=.001), .0032, .0036, 5, tint=.80, floor=.6, **kw); be, _ = band(V(0, .622, 0), V(0, 1, 0), .1405, .1135, .016, 36, .004, 3, pat=0, tint=.90); be['w'] = weights(be['v'], 'long'); z = onto(t.raw, [[.012, .622, 0]])[0]
    cu, cf = cuff(.350, .0685, .009, pat=0, tint=.90); ep = ribbon([V(.088, .968, -.008), V(.120, .978, -.008), V(.152, .952, -.008)], [.014, .013, .011], .0045, 6, half=True, tint=.93)
    fold['w'] = even(fold['w'])
    return [part(f, [0, .17, -.25], [.49, 1.06, .25], .0058, 2100, **kw), lap, co, fold, be, cu, bow(z + V(0, 0, .012), .052, (0, 0, 1), faces=300, mode='spine', tint=.92)] + studs(t.raw, [(x, y) for y in (.765, .690) for x in (.060, -.034)], .0115, 1, n=10) + studs(raw, [(x, y) for y in (.540, .455) for x in (.066, -.040)], .0115, 1, n=10, mode='long'), ALL(f, cf)
@garment('moto-jacket', 7)
def g():
    PP = fit(.026, (.42, .150, .120, 0), (.56, .146, .116, 0), (.60, .140, .111, 0), (.65, .134, .106, 0), (.72, .134, .106, 0), (.79, .138, .111, 0)); t = topf(PP, [(-.03, .063), (.10, .061), (.28, .057), (.36, .050)], .362, .560, None, .03); raw = lambda p: t.raw(p) + folds(p, V(.225, .80, .03), V(.6, 1, 0), .0030, 75, .06) + crumple(p); gap = opening(.020, .046, .66, .96); nk = (.064, 1.0, .0, .080, .062)
    f = lambda p: smax(smax(raw(p), .560 - p[:, 1], .005), -np.minimum(gap(p), neck(p, *nk)), .008); LE = dict(pat=P['leather'], gloss=.3); lap = panel(raw, [(.024, .690), (.060, .755), (.116, .866), (.090, .884), (.098, .922), (.076, .952), (.060, .930), (.036, .800)], .009, **LE); co = collar(t.raw, [(.060, .938, .1), (.088, .896, .1), (.112, .928, .06), (.112, .950, .02), (.104, .956, -.025), (.070, .948, -.080), (0, .936, -.108)], ((.056, .955, .05), (.060, .964, .030), (.062, .972, -.010), (.044, .978, -.058), (0, .980, -.072)), .012, .009, **LE)
    zp = lambda pts, h=True, **k: curve(raw, pts, .0042, .0034, half=h, **{'lift': .0015, 'zone': SILVER, 'gloss': .8, 'tint': .92, **k}); ed = curve(raw, [(.028, .572), (.028, .70)], .0044, .0040, half=True, lift=.0015, zone=SILVER, gloss=.8, n=8)
    be = part(lambda p: smax(smax(np.abs(raw(p) - .003) - .0055, np.abs(p[:, 1] - .572) - .015, .004), -gap(p), .003), [0, .54, -.15], [.17, .60, .15], .0040, 520, gloss=.2, tint=.92, soft=1); cu, cf = cuff(.360, .0525, .010, pat=0, gloss=.35, tint=.95); ep = ribbon([V(.088, .962, -.008), V(.118, .972, -.008), V(.148, .948, -.008)], [.013, .012, .010], .0045, 6, half=True, tint=.96, gloss=.35)
    return [part(f, TOPLO, TOPHI, .0050, 1700, soft=1, **LE), lap, co, be, cu, ep, ed, zp([(.060, .640), (.104, .664)]), zp([(.040, .700), (.064, .748), (.092, .806)], lift=.0095)] + studs(raw, [(.096, .868), (.080, .930)], .0050, SILVER, True), ALL(f, cf)
@garment('big-blazer', 7)
def g():
    PP = fit(.032, (.40, .172, .142, 0), (.52, .162, .131, 0), (.58, .155, .124, 0), (.65, .148, .117, 0), (.72, .147, .115, 0), (.79, .149, .118, 0), (.86, .148, .112, 0), (.91, .130, .098, -.004)); t = topf(PP, [(-.03, .070), (.10, .067), (.28, .063), (.37, .060)], .366, .425, None, .026); raw = lambda p: t.raw(p) + crumple(p) * .6
    nk = (.064, 1.0, .0, .085, .062); gap = lambda p: smax(smax(np.abs(p[:, 0]) - .27 * np.clip(p[:, 1] - .690, 0, 1) - .55 * np.clip(.625 - p[:, 1], 0, 1) ** 1.3, .690 - p[:, 1] - 9 * (p[:, 1] < .625), .004), -p[:, 2] - .10 * ss(.52, .46, p[:, 1]), .006); f = lambda p: smax(smax(raw(p), .425 - p[:, 1], .006), -np.minimum(gap(p), neck(p, *nk)), .008) + GROOVE(p) * (p[:, 1] < .70)
    lap = panel(t.raw, [(.001, .688), (.050, .760), (.106, .872), (.080, .884), (.108, .912), (.096, .936), (.064, .950), (.046, .860)], .0085); co = collar(t.raw, [(.058, .940, .1), (.080, .893, .1), (.100, .926, .06), (.106, .950, .02), (.100, .956, -.025), (.068, .950, -.080), (0, .940, -.104)], ((.054, .955, .05), (.058, .964, .030), (.062, .972, -.010), (.044, .978, -.058), (0, .980, -.072)), .011, .007); pk = lambda p: smax(smax(np.abs(raw(p) - .004) - .005, poly(np.abs(p[:, 0]), p[:, 1], [(.070, .545), (.132, .545), (.132, .520), (.070, .520)]) - .003, .003), -p[:, 2], .003)
    cu, cf = cuff(.360, .0600, .006, pat=0, puff=.001); return [part(f, [0, .39, -.20], TOPHI, .0052, 1900), lap, co, part(pk, [.04, .50, .0], [.17, .57, .18], .0042, 180)] + studs(raw, [(.012, .655)], .0125, 1, n=12) + [patch(raw, 'pocket', (.098, .835), (.022, .006), .0045, 14)], ALL(f, cf)
@garment('teddy-coat', 7)
def g():
    PP = fit(.044, (.34, .196, .168, 0), (.42, .190, .160, 0), (.52, .182, .150, 0), (.58, .176, .143, 0), (.65, .169, .136, 0), (.72, .165, .132, 0), (.79, .163, .132, 0), (.86, .157, .126, 0)); fz = lambda p, a=.0014: a * (np.sin(p[:, 0] * 260 + 2 * np.sin(p[:, 1] * 90)) * np.sin(p[:, 1] * 250) * np.sin(p[:, 2] * 260 + 1.5 * np.sin(p[:, 1] * 120))); t = topf(PP, [(-.03, .078), (.10, .082), (.25, .082), (.35, .076)], .352, .365, None, .034)
    vn = lambda p: smax(smax(np.abs(p[:, 0]) - .55 * np.clip(p[:, 1] - .84, 0, 1), .03 - p[:, 2], .004), .84 - p[:, 1], .004); f = lambda p: smax(smax(smax(t.raw(p) - fz(p), .365 - p[:, 1], .014), -neck(p, .068, 1.03, .008, .100, .064), .010), -vn(p), .010) + GROOVE(p) * 1.4 * (p[:, 1] < .84)
    co = collar(t.raw, [(.004, .842, .1), (.062, .826, .1), (.112, .856, .1), (.130, .910, .06), (.128, .940, -.005), (.085, .930, -.095), (0, .912, -.135)], ((.010, .862, .1), (.045, .935, .07), (.060, .968, .02), (.062, .978, -.012), (.044, .986, -.060), (0, .988, -.076)), .016, .014, n=22, pat=P['wool'], gloss=.02); pk = lambda p: smax(smax(np.abs(t.raw(p) - .004) - .009, poly(np.abs(p[:, 0]), p[:, 1], [(.065, .580), (.125, .580), (.125, .500), (.065, .500)]) - .010, .006), -p[:, 2], .004) - fz(p, .0008)
    kw = dict(pat=P['wool'], gloss=.02); return [part(f, [0, .33, -.24], [.49, 1.06, .24], .0058, 1900, mode='coat', loose=SW(.5, .36, .2), soft=1, **kw), co, part(pk, [.04, .47, .0], [.16, .61, .20], .0050, 260, **kw)] + studs(t.raw, [(.022, y) for y in (.765, .665, .565)], .0145, 1, n=12, gloss=.4), f
@garment('varsity-jacket', 7)
def g():
    PP = fit(.032, (.42, .162, .130, 0), (.56, .162, .130, 0), (.65, .154, .122, 0), (.72, .149, .118, 0), (.79, .146, .118, 0)); t = topf(PP, [(-.03, .067), (.12, .070), (.28, .070), (.36, .054)], .356, .560, (.066, 1.0, .0, .062, .064), .032); arm = lambda p: smax(.012 - along(p) - .30 * ((mir(p) - SH) @ -ARMIN), np.maximum(9 * (mir(p)[:, 0] < .10) - 1., -((mir(p) - SH) @ -ARMIN) - .068), .002); f = lambda p: t(p) + crumple(p) + folds(p, V(.225, .80, .03), V(.6, 1, 0), .0030, 75, .06)
    bodyp = lambda p: smax(f(p), -arm(p), .001) + GROOVE(p); slv = lambda p: smax(f(p) - .0005, arm(p) - .002, .001); B = []; ribs = [(.560, .024, 0), (.549, .0032, 1), (.571, .0032, 1)]
    hp, h = band(V(0, .562, 0), V(0, 1, 0), .156, .124, .026, 38); st = [band(V(0, y, 0), V(0, 1, 0), .1595, .1275, .0040, 38, .0015, 3, zone=1, pat=0)[0] for y in (.553, .571)]; cp, cf = cuff(.370, .0500, .024, zone=0); cs = cuff(.370, .0535, .0040, zone=1, pat=0, puff=.0015)[0]
    col = band(V(0, .974, -.012), V(0, 1, .16), .071, .066, .020, 28, .006, 4)[0]; cl = band(V(0, .978, -.012), V(0, 1, .16), .0765, .0715, .0036, 28, .0015, 3, zone=1, pat=0)[0]; em = decal(f, FLOWER, (.066, .815), .034, .0045, zone=1, pat=P['wool'])
    return [part(bodyp, TOPLO, [.20, 1.08, .22], .0050, 1100, pat=P['wool']), part(slv, [.08, .55, -.12], [.45, 1.02, .12], .0050, 760, zone=1, gloss=.3), hp, *st, cp, cs, col, cl, em, patch(f, 'round', (.066, .815), .0115, .0075, 10, zone=0)] + studs(f, [(0, y) for y in (.88, .80, .72, .64)], .0080, SILVER), ALL(f, h, cf)
@garment('chunky-cardigan', 7)
def g():
    PP = fit(.034, (.36, .176, .148, 0), (.42, .176, .146, 0), (.55, .168, .136, 0), (.65, .157, .124, 0), (.72, .152, .120, 0), (.79, .148, .117, 0)); t = topf(PP, [(-.03, .069), (.12, .074), (.28, .076), (.35, .060)], .352, .400, None, .034); raw = lambda p: t.raw(p) + crumple(p); gap = opening(.026, .040, .66, .92); nk = (.066, 1.0, .0, .070, .064)
    hole = lambda p: np.minimum(gap(p), neck(p, *nk)); f = lambda p: smax(smax(raw(p), .400 - p[:, 1], .008), -hole(p), .010); y = np.linspace(.400, .925, 14); q = [(.027 + .040 * ss(.66, .92, v), v, .14 - .06 * ss(.7, .95, v)) for v in y] + [(.064 * np.cos(a), .962, -.004 - .058 * np.sin(a)) for a in np.linspace(.15, np.pi / 2, 5)]
    edge = edges(t.raw, hole, q, .0145, .0085, pat=P['rib'], tidy=3); hp = part(lambda p: smax(smax(np.abs(t.raw(p) - .001) - .0075, np.abs(p[:, 1] - .412) - .024, .006), -gap(p), .004), [0, .37, -.18], [.21, .45, .18], .0044, 700, pat=P['rib'], tint=.96); cp, cf = cuff(.362, .0575, .026)
    pk = part(lambda p: smax(smax(np.abs(raw(p) - .003) - .007, poly(np.abs(p[:, 0]), p[:, 1], [(.070, .580), (.128, .580), (.128, .485), (.070, .485)]) - .006, .004), -p[:, 2], .003), [.05, .46, .0], [.16, .61, .19], .0046, 240, pat=P['rib'])
    return [part(f, [0, .37, -.20], TOPHI, .0054, 1700, pat=P['cable'], gloss=.02), edge, hp, cp, pk] + studs(t.raw, [(.036, y) for y in (.70, .61, .52)], .0130, 1, True, 11, gloss=.3), ALL(f, cf)
EXTRA.update({'graphic-sweatshirt': dict(bulk=.018), 'oxford-shirt': dict(bulk=.010), 'rugby-shirt': dict(bulk=.010), 'ball-gown': dict(bulk=.030), 'off-shoulder-knit': dict(bulk=.012), 'trench-coat': dict(bulk=.020, sleeve=.348), 'moto-jacket': dict(bulk=.008, sleeve=.355), 'big-blazer': dict(bulk=.018, sleeve=.350), 'teddy-coat': dict(bulk=.032, sleeve=.342), 'varsity-jacket': dict(bulk=.014, sleeve=.358), 'chunky-cardigan': dict(bulk=.020, sleeve=.352)})
