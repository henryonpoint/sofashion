"""Sculpts the horses: body, mane, tail, tack, from soft blended volumes. Everything is made here from maths.
Run: python3 tools/horse.py [riding cob pony baroque]     (writes public/horse/<breed>.bin, about a minute each)
The file is read by readPet in src/view/petdoll.ts; src/view/horse/ paints and moves it. Facing +z, metres, feet on y = 0."""
import gzip, json, os, sys, numpy as np, fast_simplification as fs
from skimage.measure import marching_cubes
from scipy.ndimage import map_coordinates
V = lambda *a: np.array(a, float)
OUT = 'public/horse'; FAST = float(os.environ.get('FAST', 1))      # FAST=1.6 for a quick look
def smin(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
def smax(a, b, k): return -smin(-a, -b, k)
def ell(p, c, r):
    q = (p - c) / r; k0 = np.linalg.norm(q, axis=1); k1 = np.linalg.norm(q / r, axis=1) + 1e-9; return k0 * (k0 - 1) / k1
def cap(p, a, b, ra, rb=None):
    rb = ra if rb is None else rb; ab = b - a; t = np.clip(((p - a) @ ab) / (ab @ ab), 0, 1); return np.linalg.norm(p - a - t[:, None] * ab, axis=1) - (ra + (rb - ra) * t)
def chain(p, pts, rs, k=.02):
    d = cap(p, pts[0], pts[1], rs[0], rs[1])
    for i in range(1, len(pts) - 1): d = smin(d, cap(p, pts[i], pts[i + 1], rs[i], rs[i + 1]), k)
    return d
def mir(p): q = p.copy(); q[:, 0] = np.abs(q[:, 0]); return q
def step(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def grad(f, p, e=.002):
    g = np.stack([f(p + e * np.eye(3)[i]) - f(p - e * np.eye(3)[i]) for i in range(3)], 1); return g / (np.linalg.norm(g, axis=1)[:, None] + 1e-9)
def unit(v): return v / (np.linalg.norm(v) + 1e-12)
def spline(pts, n):
    """n points along a smooth line through pts, evenly spread."""
    pts = np.array(pts, float); k = np.vstack([2 * pts[0] - pts[1], pts, 2 * pts[-1] - pts[-2]]); out = []
    for i in range(len(pts) - 1):
        a, b, c, d = k[i:i + 4]; t = np.linspace(0, 1, 24, endpoint=i == len(pts) - 2)[:, None]; out.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3))
    q = np.vstack(out); s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]); u = np.linspace(0, s[-1], n); return np.stack([np.interp(u, s, q[:, i]) for i in range(3)], 1)

NAMES = ['root', 'loin', 'chest', 'neck1', 'neck2', 'neck3', 'head', 'jaw', 'earL', 'earR', 'tail1', 'tail2', 'tail3', 'tail4', 'tail5'] + [f'{q}{b}' for q in ('fl', 'fr', 'hl', 'hr') for b in ('up', 'mid', 'can', 'pas', 'hoof')]
PARENT = [-1, 0, 1, 2, 3, 4, 5, 6, 6, 6, 0, 10, 11, 12, 13, 2, 15, 16, 17, 18, 2, 20, 21, 22, 23, 0, 25, 26, 27, 28, 0, 30, 31, 32, 33]
NB = len(NAMES); B = {n: i for i, n in enumerate(NAMES)}
# How the painter in src/view/horse colours a point.
COAT, PLAIN, EYE, HOOF, MANE, TAIL, PAD, LEATHER, METAL, RUG, RIBBON, FEATHER, BOOT, BONNET, FLOWER, FLEECE = range(16)

class Horse:
    def __init__(s, name, **o):
        s.name = name; s.parts = {}; s.o = dict(leg=1., bone=1., wide=1., belly=0., neck=1., arch=0., muscle=0., head=1.10, size=1.08, feather=False, lift=0., short=0.); s.o.update(o); s.shape()
    # ---------- the body ----------
    def shape(s):
        o = s.o; L = o['leg']; w = o['wide']; bn = o['bone']; k = .0 + (L - 1) * .62      # everything above the elbows moves with the length of the legs
        up = V(0, .62 * (L - 1), 0); z0 = -o['short']
        T = lambda x, y, z: V(x, y, z + (z0 * step(.1, -.3, z) if z < .1 else 0)) + up
        s.up = up; ar = o['arch']; N = o['neck']
        # neck line: base, middle, top; the arch lifts and curls it
        s.N = [T(0, .960, .285), T(0, 1.150 + ar * .02, .425 + ar * .01), T(0, 1.330 + ar * .055, .555 - ar * .005), T(0, 1.465 + ar * .075, .640 + ar * .01)]
        s.O = T(0, 1.452 + ar * .070, .735 + ar * .035); ang = np.radians(50 + ar * 14); s.f = V(0, -np.sin(ang), np.cos(ang)); s.u = V(0, np.cos(ang), np.sin(ang)); s.hs = o['head']
        s.toH = lambda p: np.stack([(p - s.O)[:, 0], (p - s.O) @ s.u, (p - s.O) @ s.f], 1) / s.hs
        s.atH = lambda x, y, z: s.O + (V(1, 0, 0) * x + s.u * y + s.f * z) * s.hs
        s.EC = V(.0735, .0205, .0560); s.ER = V(.0530, .0465, .0275); s.EN = unit(V(.80, .24, .40))      # middle, size and direction of an eye, in the head's own frame
        fx = .122 * (.5 + .5 * w); hx = .118 * (.5 + .5 * w)
        s.F = [T(fx * .78, 1.020, .235), T(fx, .715, .225), V(fx, .425 * L, .262), V(fx, .158 * L, .258), V(fx, .055, .300)]
        s.H = [T(hx * .85, 1.000, -.345), T(hx * 1.16, .765, -.235), V(hx * 1.02, .480 * L, -.485 + z0), V(hx, .168 * L, -.462 + z0), V(hx, .055, -.415 + z0)]
        m = o['muscle']; be = o['belly']; mus = 1 + m * .10
        def trunk(p):
            q = mir(p); d = ell(p, T(0, .888 - be * .4, .085), V(.200 * w, .225 + be * .6, .345)); d = smin(d, ell(p, T(0, .935 - be * .3, -.170), V(.186 * w, .185 + be * .6, .270)), .09)
            d = smin(d, ell(q, T(.068 * w, .955, -.365), V(.128 * w * mus, .178 * mus, .190)), .07); d = smin(d, ell(q, T(.062 * w, .895, .345), V(.118 * w * mus, .160 * mus, .150)), .07)
            return smin(d, ell(p, T(0, 1.066, .205), V(.060 * w, .098, .185)), .08)
        def neck(p):
            q = p.copy(); q[:, 0] /= .66 * N; ks = [.215, .168, .134, .112]; return chain(q, s.N, [r * (1 + (N - 1) * .55) for r in ks], .07) * .8
        s.trunk = trunk; s.neck = neck
        def head(p):
            h = s.toH(p); q = mir(h); d = ell(h, V(0, .002, -.012), V(.090, .096, .108)); d = smin(d, ell(q, V(.040, -.064, .032), V(.053, .080, .092)), .040)
            d = smin(d, cap(h * V(1.04, 1, 1), V(0, .026, .070), V(0, -.004, .262), .062, .047), .035); d = smin(d, cap(h * V(1.1, 1, 1), V(0, -.062, .090), V(0, -.052, .255), .043, .034), .03)
            d = smin(d, ell(h, V(0, -.018, .288), V(.067, .066, .068)), .042); d = smin(d, ell(q, V(.036, .008, .314), V(.031, .031, .034)), .022); d = smin(d, ell(h, V(0, -.032, .336), V(.046, .035, .030)), .020)
            d = smin(d, ell(h, V(0, -.072, .294), V(.038, .026, .036)), .018)
            # a soft brow over each eye, and a hollow in front of it
            e = q - s.EC; n = s.EN; t = unit(V(0, 0, 1) - n * n[2]); v = np.cross(t, n); v = v * np.sign(v[1]); c = np.stack([e @ t, e @ v, e @ n], 1); d = smin(d, ell(c, V(0, .008, -.012), V(.064, .055, .037)), .022)
            d = smax(d, -ell(q, V(.0475, .0140, .3280), V(.0125, .0095, .0150)), .010)      # nostrils
            m = np.abs(h[:, 1] + .047 + .10 * np.clip(.30 - h[:, 2], 0, .1) - .012 * step(.05, 0, np.abs(h[:, 0]))) ; return (d + .0055 * np.exp(-(m / .0045) ** 2) * step(.215, .245, h[:, 2])) * s.hs       # the line of the mouth
        s.head = head
        def fore(sg):
            j = [x * V(sg, 1, 1) for x in s.F]; a, e, kn, ft, c = j; bb = bn
            def f(p):
                d = cap(p, a + V(sg * .012, -.03, .05), e + V(0, .06, .045), .078 * mus, .092 * mus); d = smin(d, cap(p, e + V(0, .035, .012), kn + V(0, .06, 0), .080 * bb * mus, .049 * bb), .05); d = smin(d, cap(p, kn + V(0, .05, 0), kn + V(0, -.035, .003), .0490 * bb, .0460 * bb), .03)
                d = smin(d, ell(p, kn + V(0, 0, .010), V(.050, .052, .050) * bb), .02); d = smin(d, cap(p, kn + V(0, -.03, 0), ft + V(0, .02, 0), .0400 * bb, .0370 * bb), .02); d = smin(d, ell(p, ft + V(0, 0, -.004), V(.0455, .046, .049) * bb), .02)
                return smin(d, cap(p, ft, c + V(0, .025, -.004), .0400 * bb, .0460 * bb), .02)
            return f
        def hind(sg):
            j = [x * V(sg, 1, 1) for x in s.H]; a, st, hk, ft, c = j; bb = bn
            def f(p):
                d = ell(p, a + V(sg * .018, -.100, -.020), V(.092 * w * mus, .200, .168 * mus)); d = smin(d, cap(p, st + V(-sg * .010, .03, -.02), hk + (st - hk) * .22, .106 * mus, .054 * bb), .06); d = smin(d, cap(p, hk + (st - hk) * .3, hk, .056 * bb, .046 * bb), .03)
                d = smin(d, cap(p, hk + V(0, .012, -.012), hk + V(0, .055, -.026), .040 * bb, .026 * bb), .035); d = smin(d, cap(p, hk, ft + V(0, .02, 0), .0440 * bb, .0390 * bb), .025); d = smin(d, ell(p, ft + V(0, 0, -.004), V(.0465, .047, .050) * bb), .02)
                return smin(d, cap(p, ft, c + V(0, .025, -.004), .0410 * bb, .0470 * bb), .02)
            return f
        s.legs = [fore(1), fore(-1), hind(1), hind(-1)]
        def body(p):
            d = smin(smin(trunk(p), neck(p), .09), head(p), .045)
            for f in s.legs: d = smin(d, f(p), .035)
            return smax(d, .056 - p[:, 1], .010)
        s.body = body; s.lo, s.hi = V(-.36, .03, -.86), V(.36, 1.90, 1.35)
        # the same skin on a grid, for everything that only has to lie on it
        h = .016; lo = V(-.52, -.04, -1.0); n = (59, 122, 153); G = np.stack(np.meshgrid(*[lo[i] + np.arange(n[i]) * h for i in range(3)], indexing='ij'), -1).reshape(-1, 3); g = np.concatenate([body(c) for c in np.array_split(G, 8)]).reshape(n); s.skin = lambda p: map_coordinates(g, ((np.atleast_2d(p) - lo) / h).T, order=1, mode='nearest')
        gg = np.stack(np.gradient(g, h), -1); s.nrm = lambda p: (lambda q: q / (np.linalg.norm(q, axis=1)[:, None] + 1e-9))(np.stack([map_coordinates(gg[..., i], ((np.atleast_2d(p) - lo) / h).T, order=1, mode='nearest') for i in range(3)], 1))
        s.dock = T(0, 1.055, -.525); d = s.dock
        s.Tl = [d, d + V(0, -.035, -.080), d + V(0, -.190, -.150), d + V(0, -.390, -.165), d + V(0, -.590, -.150)]
        jaw = s.atH(0, -.060, .06); H = lambda x, y, z: s.O + V(x, y, z) * s.hs; s.ear = (V(.046, .078, -.040), V(.064, .208, -.014))
        s.pivot = [T(0, .980, -.300), T(0, .980, -.080), T(0, .960, .140), s.N[0] + V(0, .06, .02), s.N[1] + V(0, .03, 0), s.N[2] + V(0, .01, 0), s.N[3] + V(0, .015, .005), jaw, H(.046, .078, -.040), H(-.046, .078, -.040), *s.Tl]
        for q in (s.F, s.H):
            for sg in (1, -1): s.pivot += [x * V(sg, 1, 1) for x in q]
    # ---------- which bones a point follows ----------
    def legw(s, p, q, sg):
        """Shares of the five bones of one leg."""
        j = [x * V(sg, 1, 1) for x in q]; W = np.zeros((len(p), 5)); rem = np.ones(len(p))
        for i, r in ((1, .055), (2, .036), (3, .026), (4, .014)):
            n = unit(unit(j[i] - j[i - 1]) + unit((j[i + 1] if i < 4 else j[4] + V(0, -.05, .01)) - j[i])); c = j[i] + (V(0, .030, -.012) if i == 4 else 0); a = step(-r, r, (p - c) @ n); W[:, i - 1] = rem * (1 - a); rem = rem * a
        W[:, 4] = rem; return W
    def weights(s, p):
        D = np.stack([s.trunk(p), s.neck(p), s.head(p) - .004] + [f(p) for f in s.legs], 1); D = D - D.min(1)[:, None]; w = np.exp(-D / .022); w /= w.sum(1)[:, None]; W = np.zeros((len(p), NB))
        z = p[:, 2]; a = step(-.30, -.02, z); b = step(-.04, .24, z); W[:, 0] = w[:, 0] * (1 - a); W[:, 1] = w[:, 0] * a * (1 - b); W[:, 2] = w[:, 0] * b
        rem = np.ones(len(p))
        for i, r in ((3, .12), (4, .10), (5, .09)):
            n = unit(s.N[min(i - 2, 3)] - s.N[max(i - 4, 0)]); a = step(-r, r, (p - s.pivot[i]) @ n); W[:, i - 1] += w[:, 1] * rem * (1 - a); rem = rem * a
        W[:, 5] += w[:, 1] * rem; h = s.toH(p); jw = step(.06, .15, h[:, 2]) * step(-.040, -.062, h[:, 1]); W[:, 6] = w[:, 2] * (1 - jw); W[:, 7] = w[:, 2] * jw
        for i, q in enumerate((s.F, s.F, s.H, s.H)): W[:, 15 + i * 5:20 + i * 5] = w[:, 3 + i, None] * s.legw(p, q, 1 if i % 2 == 0 else -1)
        # the lower legs belong to one leg only
        low = p[:, 1] < s.F[1][1] - .10
        if low.any():
            k = np.where(p[:, 2] > -.05, 0, 2) + np.where(p[:, 0] > 0, 0, 1)
            for i, q in enumerate((s.F, s.F, s.H, s.H)):
                m = low & (k == i)
                if m.any(): x = np.zeros((m.sum(), NB)); x[:, 15 + i * 5:20 + i * 5] = s.legw(p[m], q, 1 if i % 2 == 0 else -1); W[m] = x
        return W
    # ---------- meshes ----------
    def ao(s, v, n, f=None):
        f = f or s.body; a = np.zeros(len(v)); 
        for h, k in ((.03, .9), (.07, .55), (.14, .35)): a += k * np.clip(h - f(v + n * h), 0, h) / h
        return np.clip(1 - .62 * a, .35, 1)
    def add(s, name, f, lo, hi, h, faces, kind=COAT, paint=None, W=None, t=None, ao=None, gloss=0., smooth=5, keep=None):
        lo, hi = np.array(lo, float), np.array(hi, float); n = np.ceil((hi - lo) / h).astype(int) + 1; ax = [lo[i] + np.arange(n[i]) * h for i in range(3)]
        # Look roughly first, then finely only where the skin is.
        ev = lambda P: np.concatenate([f(c) for c in np.array_split(P, max(1, len(P) // 200000))]); q = 4; n = ((n - 1 + q - 1) // q) * q + 1; ax = [lo[i] + np.arange(n[i]) * h for i in range(3)]; m = (n - 1) // q + 1
        c = ev(np.stack(np.meshgrid(*[a[::q] for a in ax], indexing='ij'), -1).reshape(-1, 3)).reshape(m); d = np.repeat(np.repeat(np.repeat(c, q, 0), q, 1), q, 2)[:n[0], :n[1], :n[2]].copy(); nearby = np.abs(c) < h * q * 2.0
        for a in range(3): nearby = nearby | np.roll(nearby, 1, a) | np.roll(nearby, -1, a)
        M = np.repeat(np.repeat(np.repeat(nearby, q, 0), q, 1), q, 2)[:n[0], :n[1], :n[2]]; ix = np.argwhere(M); d[M] = ev(lo + ix * h)
        v, tr, _, _ = marching_cubes(d, 0, spacing=(h,) * 3); v = v + lo; tr = tr[:, ::-1]
        if len(tr) > faces:
            for agg in (1, 2, 3, 5, 7):
                v1, t1 = fs.simplify(v.astype(np.float32), tr.astype(np.int32), target_count=faces, agg=agg)
                if len(t1) < faces * 1.12: break
            v, tr = v1.astype(float), t1
        for _ in range(2): v = v - grad(f, v) * np.clip(f(v), -h, h)[:, None]
        n = grad(f, v)
        if keep is not None: m = keep(v)[tr].min(1) > 0; tr = tr[m]
        s.put(name, v, n, tr, kind, paint, W, t, s.ao(v, n) if ao is None else ao, gloss, smooth)
    def put(s, name, v, nrm, tr, kind=COAT, paint=None, W=None, t=None, ao=None, gloss=0., smooth=0):
        fn = np.cross(v[tr[:, 1]] - v[tr[:, 0]], v[tr[:, 2]] - v[tr[:, 0]]); bad = (fn * nrm[tr].sum(1)).sum(1) < 0; tr = tr.copy(); tr[bad] = tr[bad][:, ::-1]
        w = W(v) if callable(W) else np.tile(np.eye(NB)[W], (len(v), 1)) if isinstance(W, (int, np.integer)) else W if W is not None else s.weights(v)
        for _ in range(smooth):
            m = np.zeros_like(w); c = np.zeros(len(v))
            for i, j in ((0, 1), (1, 2), (2, 0)): np.add.at(m, tr[:, i], w[tr[:, j]]); np.add.at(m, tr[:, j], w[tr[:, i]]); np.add.at(c, tr[:, i], 1); np.add.at(c, tr[:, j], 1)
            w = .4 * w + .6 * m / np.maximum(c, 1)[:, None]
        ix = np.argsort(-w, 1)[:, :3]; ww = np.take_along_axis(w, ix, 1); ww[ww < .02] = 0; ww /= ww.sum(1)[:, None]
        col = np.zeros((len(v), 4)) if paint is None else paint(v, nrm) if callable(paint) else np.broadcast_to(paint, (len(v), 4)).astype(float)
        full = lambda a, d: a(v) if callable(a) else np.broadcast_to(d if a is None else a, len(v)).astype(float)
        info = np.stack([full(kind, 0), full(t, 0.) * 255, full(ao, 1.) * 255, full(gloss, 0.) * 255], 1); s.parts.setdefault(name, []).append((v, nrm, tr, ix, ww, col, info))
    def tube(s, name, pts, w, th, side, W, seg=6, caps=False, **k):
        """A soft band along pts: w half its width, th half its thickness, side the direction of its width at each point. paint gets how far around and along."""
        pts = np.array(pts, float); n = len(pts); w = np.broadcast_to(w, n); th = np.broadcast_to(th, n); T = np.gradient(pts, axis=0); T /= np.linalg.norm(T, axis=1)[:, None] + 1e-12; S = np.broadcast_to(side, (n, 3)) - (np.broadcast_to(side, (n, 3)) * T).sum(1)[:, None] * T; S = S / (np.linalg.norm(S, axis=1)[:, None] + 1e-12); O = np.cross(S, T)
        a = np.linspace(0, 2 * np.pi, seg + 1)[:-1]; ca, sa = np.cos(a)[None, :, None], np.sin(a)[None, :, None]; v = pts[:, None] + S[:, None] * ca * w[:, None, None] + O[:, None] * sa * th[:, None, None]; nn = S[:, None] * ca * th[:, None, None] + O[:, None] * sa * w[:, None, None]; nn /= np.linalg.norm(nn, axis=2)[:, :, None] + 1e-12
        i, j = np.meshgrid(np.arange(n - 1), np.arange(seg), indexing='ij'); j2 = (j + 1) % seg; tr = np.concatenate([np.stack([i * seg + j, i * seg + j2, (i + 1) * seg + j], -1).reshape(-1, 3), np.stack([i * seg + j2, (i + 1) * seg + j2, (i + 1) * seg + j], -1).reshape(-1, 3)])
        if caps: tr = np.concatenate([tr, [[0, q + 1, q] for q in range(1, seg - 1)], [[(n - 1) * seg, (n - 1) * seg + q, (n - 1) * seg + q + 1] for q in range(1, seg - 1)]])
        k = {a: np.repeat(b, seg, 0) if isinstance(b, np.ndarray) and len(b) == n and a in ('t', 'ao', 'W') else b for a, b in k.items()}
        if isinstance(W, np.ndarray): W = np.repeat(W, seg, 0)
        s.put(name, v.reshape(-1, 3), nn.reshape(-1, 3), tr, W=W, **k)
    def band(s, name, P, w, N, W, kind, t, ao, rnd, round_=.55, side=None):
        """A flat lock of hair along P, three points across and a little domed. The painter cuts it into fine strands."""
        P = np.array(P, float); n = len(P); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None] + 1e-12; S = np.cross(N, T); S /= np.linalg.norm(S, axis=1)[:, None] + 1e-9; N = np.cross(T, S); w = np.broadcast_to(w, n)[:, None]; k = np.sin(round_); v = np.stack([P - S * w - N * w * k * .55, P, P + S * w - N * w * k * .55], 1).reshape(-1, 3); nn = np.stack([N - S * k * 1.3, N, N + S * k * 1.3], 1).reshape(-1, 3); nn /= np.linalg.norm(nn, axis=1)[:, None]
        tr = []
        for i in range(n - 1):
            for j in range(2): a = i * 3 + j; tr += [[a, a + 1, a + 3], [a + 1, a + 4, a + 3]]
        u = np.linspace(0, 1, n); full = lambda x: np.repeat(np.broadcast_to(x, n), 3); s.put(name, v, nn, np.array(tr), W=np.repeat(W, 3, 0), kind=kind, paint=np.stack([np.tile([0, .5, 1.], n), np.repeat(u, 3), np.full(n * 3, rnd), np.full(n * 3, 1.)], 1), t=full(t), ao=full(ao), gloss=.4)
    def ball(s, name, c, r, W, seg=10, ring=7, ax=None, **k):
        """An egg; ax are its three axes as rows."""
        u, w = np.meshgrid(np.linspace(0, 2 * np.pi, seg + 1)[:-1], np.linspace(0, np.pi, ring + 1), indexing='xy'); d = np.stack([np.cos(u) * np.sin(w), np.sin(u) * np.sin(w), np.cos(w)], -1).reshape(-1, 3)
        i, j = np.meshgrid(np.arange(ring), np.arange(seg), indexing='ij'); j2 = (j + 1) % seg; a, b, e, g = i * seg + j, i * seg + j2, (i + 1) * seg + j, (i + 1) * seg + j2; tr = np.concatenate([np.stack([a, e, b], -1).reshape(-1, 3), np.stack([b, e, g], -1).reshape(-1, 3)]); ar = np.linalg.norm(np.cross(d[tr[:, 1]] - d[tr[:, 0]], d[tr[:, 2]] - d[tr[:, 0]]), axis=1); tr = tr[ar > 1e-5]
        A = np.eye(3) if ax is None else np.array(ax); n = d / r; n /= np.linalg.norm(n, axis=1)[:, None]; s.put(name, c + (d * r) @ A, n @ A, tr, W=W, **k)
    def onto(s, p, d, off=0., f=None):
        """Slide a point along d until it is `off` above the skin."""
        f = f or s.skin; p = np.array(p, float).reshape(-1, 3); d = np.broadcast_to(d, p.shape)
        for _ in range(120): p = p + d * np.clip(f(p) - off, -.03, .03)[:, None] * .7
        return p
    def write(s):
        Z = s.o['size']; s.pivot = [x * Z for x in s.pivot]; O, hs = s.O * Z, s.hs * Z; fit = [x * Z for x in s.fit]; s.parts = {k: [(x[0] * Z, *x[1:]) for x in l] for k, l in s.parts.items()}
        eye = [0, 0, 0, *s.ER]; head = dict(bones=[[PARENT[i]] + [round(float(x), 5) for x in s.pivot[i]] for i in range(NB)], eye=[round(float(x), 5) for x in eye], head=[round(float(x), 5) for x in (*O, *s.u, *s.f, hs)], paw=[round(float(x), 5) for x in fit], parts={}); buf = bytearray(); tot = 0
        for name, l in s.parts.items():
            o = np.cumsum([0] + [len(x[0]) for x in l]); v, n, ix, ww, col, info = [np.concatenate([x[i] for x in l]) for i in (0, 1, 3, 4, 5, 6)]; t = np.concatenate([x[2] + k for x, k in zip(l, o)]); lo, hi = v.min(0), v.max(0); hi = np.maximum(hi, lo + 1e-4); w8 = np.round(ww[:, 1:3] * 85).astype(int) * 3
            head['parts'][name] = dict(at=len(buf), n=len(v), t=len(t), lo=[round(float(x), 5) for x in lo], hi=[round(float(x), 5) for x in hi]); tc = v[t].mean(1); order = np.lexsort((np.round(np.arctan2(tc[:, 0], tc[:, 1] - lo[1]) * 6), np.round((tc[:, 2] - lo[2]) / .02))); t = t[order]
            _, first = np.unique(t.ravel(), return_index=True); used = t.ravel()[np.sort(first)]; m = np.zeros(len(v), int); m[used] = np.arange(len(used)); t = m[t]; v, n, ix, w8, col, info = [x[used] for x in (v, n, ix, w8, col, info)]
            head['parts'][name]['n'] = len(used); f = t.ravel(); top = np.maximum.accumulate(np.concatenate([[-1], f[:-1]])); d16 = (top + 1 - f).astype('<u2'); q = np.round((v - lo) / (hi - lo) * 65535).clip(0, 65535).astype(int); q &= ~7; dq = (np.diff(q, axis=0, prepend=0) & 65535).astype('<u2')
            two = lambda a: a.T.ravel().astype('<u2').tobytes()[1::2] + a.T.ravel().astype('<u2').tobytes()[0::2]; nb = np.round(n * 63).astype(int) * 2; buf += two(dq) + two(d16[:, None]) + np.diff(nb, axis=0, prepend=0).astype('i1').T.tobytes() + ix[:, :3].astype('u1').T.tobytes() + w8.astype('u1').T.tobytes() + np.round(col * 255).clip(0, 255).astype('u1').T.tobytes() + np.round(info).clip(0, 255).astype('u1').T.tobytes()
            print(f'  {name:12} {len(v):5} points {len(t):5} triangles')
        h = json.dumps(head, separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4); os.makedirs(OUT, exist_ok=True); z = gzip.compress(np.array([len(h)], '<u4').tobytes() + h + bytes(buf), 9, mtime=0); open(f'{OUT}/{s.name}.bin', 'wb').write(z); print(s.name, len(z) // 1000, 'KB', flush=True)
    # ---------- hair ----------
    def crest(s, n, a=0., b=1.):
        """Points along the top of the neck, from between the ears to the withers, and the bone each follows."""
        c = spline([s.O + V(0, .05, -.085) * s.hs, s.N[3] + V(0, .06, -.06), s.N[2] + V(0, .06, -.10), s.N[1] + V(0, .08, -.14), s.N[0] + V(0, .16, -.10)], 60); p = c[np.round(np.linspace(a, b, n) * 59).astype(int)]; d = p - np.array([[0, 0, 0]] * n); up = unit(V(0, .8, -.6)); return s.onto(p + up * .05, -up, -.004)
    def lock(s, name, root, out, length, w, th, kind, n=8, seg=6, curl=(0., 3., 0.), gap=.006, W=None, rnd=.5, fall=.35, tip=.12, sweep=None, sway=1., root_in=.0):
        """One lock of hair. It leaves the skin along `out`, bends down by its weight, and lies on the body without going into it."""
        st = length / (n * 3); p = np.array(root, float); d = unit(np.array(out, float)); P = [p.copy()]; amp, turns, ph = curl
        for i in range(n * 3):
            g = V(0, -1, 0) + (0 if sweep is None else np.array(sweep)); d = unit(d + (g - d) * fall * (.35 + i / (n * 3)) ); p = p + d * st; u = (i + 1) / (n * 3); lim = gap + th * 1.0
            for _ in range(3):
                e = float(s.skin(p)[0])
                if e < lim: nn = s.nrm(p)[0]; p = p + nn * (lim - e); d = unit(d - nn * min(0, d @ nn))
            P.append(p.copy())
        P = np.array(P); P = spline(P[::3] if len(P) % 3 == 1 else np.vstack([P[::3], P[-1:]]), n); u = np.linspace(0, 1, n); N = s.nrm(P); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; S = np.cross(N, T); S /= np.linalg.norm(S, axis=1)[:, None] + 1e-9
        P = P + S * (amp * np.sin(u * turns * np.pi + ph) * u ** .7)[:, None] + N * (amp * .45 * (1 + np.cos(u * turns * np.pi + ph)) * u)[:, None]
        ww = w * np.minimum(1, .72 + u * 1.3) * (1 - np.clip((u - .35) / .65, 0, 1) ** 1.8 * .62); tt = th * (1 - .75 * u ** 2); 
        if W is None:
            near = np.argmin(np.linalg.norm(np.array([s.pivot[i] for i in (3, 4, 5, 6)])[None] - np.array(root)[None, None], axis=2)); W = s.weights(np.array(root)[None]); W = np.repeat(W, n, 0)
        a = np.linspace(0, 2 * np.pi, seg + 1)[:-1]; paint = np.stack([np.tile(np.cos(a) * .5 + .5, n), np.repeat(u, seg), np.full(n * seg, rnd), np.zeros(n * seg)], 1)
        
        if name != '_tmp': s.band(name, P, ww * 1.12, N, W, kind, np.clip(u * length / .45, 0, 1) * sway, .66 + .34 * np.clip(u * 3, 0, 1), rnd)
        return P
    def manes(s):
        R = np.random.RandomState(4); side = -1
        def loose(name, n, length, w, curl, th=.012):
            """Two layers that fall to the right, and a shorter fringe over the left side, so the neck is dressed on both sides."""
            c = s.crest(12, .0, 1.); u = np.linspace(0, 1, 12); N = s.nrm(c); rr = th * 1.9 * np.minimum(1, np.minimum(u * 6 + .35, (1 - u) * 5 + .15)); aa = np.linspace(0, 2 * np.pi, 7)[:-1]
            s.tube(name, c + N * .002, rr, rr * .85, V(1, 0, 0), s.weights(c), seg=6, kind=MANE, paint=np.stack([np.repeat(u * 6 % 1, 6), np.full(72, .08), np.repeat(u * 5 % 1, 6), np.zeros(72)], 1), ao=.9, gloss=.4)
            for row, (m, sd, L0, g, ww) in enumerate(((n - 3, side, .80, .007, 1.10), (n - 3, -side, .62, .005, 1.05), (n, side, 1., .015, .90), (n - 5, side, .86, .025, .62))):
                c = s.crest(m, .0 + .02 * (row == 0), 1. - .02 * (row == 0))
                for i, q in enumerate(c):
                    u = i / (m - 1); L = length * L0 * (.74 + .40 * np.sin(u * np.pi * .85 + .15) + .16 * R.rand()) * (1 - .35 * step(.78, 1, u)); s.lock(name, q + V(sd * .002, -.003, 0), V(sd * .80, .32, .05), L, w * ww * (.88 + .28 * R.rand()), th, MANE, n=(8 if row > 1 else 6) if length > .3 else 6, curl=(curl[0] * (.6 + .7 * R.rand()), curl[1], R.rand() * 2.2 + u * 4), rnd=R.rand(), sweep=(-sd * .06, 0, .10 - .16 * R.rand() - .22 * u), fall=.46, gap=g)
        def fore(name, length, w, curl, n=5):
            b = s.O + V(0, .100, -.050) * s.hs
            for i in range(n):
                x = (i - (n - 1) / 2) / n; s.lock(name, b + V(x * .070, -.006 * abs(x), .014 * (i % 2)), unit(V(x * .8 - .06, .50, .80)), length * (1 - .5 * abs(x + .08)) * (.92 + .16 * R.rand()), w * (1.1 - .3 * abs(x)), .0135, MANE, n=8, curl=(curl[0], curl[1], R.rand() * 2 + (2 if x > 0 else 0)), W=np.tile(np.eye(NB)[6], (8, 1)), rnd=R.rand(), sweep=s.f * .9 + V(x * .55 - .16, 0, 0), fall=.42, gap=.005 + .005 * (i % 2), sway=.8)
        loose('mane0', 16, .225, .034, (.006, 2., 0), th=.013); fore('mane0', .185, .030, (.006, 2.), 9)
        loose('mane1', 17, .430, .037, (.032, 3.4, 0), th=.015); fore('mane1', .265, .031, (.018, 3.0), 10)
        # single plaits with a ribbon at each end
        def plait(name, root, out, length, r, W, kind, sweep, nk=None, tie=True, sway=.6):
            L0 = s.lock('_tmp', root, out, length, .01, r * .8, kind, n=9, W=W if isinstance(W, np.ndarray) and len(W) == 9 else np.repeat(W[:1], 9, 0), sweep=sweep, fall=.4, gap=.004)
            nk = nk or max(4, int(length / (r * 1.45))); P = spline(L0, nk * 2 + 1); N = s.nrm(P); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; S = np.cross(N, T); S /= np.linalg.norm(S, axis=1)[:, None]
            for i in range(nk * 2 - 1):
                u = i / (nk * 2 - 1); rr = r * (1 - .42 * u); sd = 1 if i % 2 else -1; c = P[i] + S[i] * sd * rr * .52 + N[i] * rr * .2; t = unit(T[i] * 1.0 - S[i] * sd * .75); nn = unit(N[i]); ss = np.cross(nn, t); s.ball(name, c, V(rr * .62, rr * .66, rr * 1.12), W[0:1].repeat((7 + 0) * 5 + 7 * 1, 0) if False else (lambda v, w=W[0]: np.tile(w, (len(v), 1))), seg=5, ring=3, ax=np.stack([ss, nn, t]), kind=kind, paint=(lambda v, n, c=c, ss=ss, t=t, rr=rr: np.stack([np.clip((v - c) @ ss / rr * .5 + .5, 0, 1), np.clip((v - c) @ t / rr * .25 + .5, 0, 1), np.full(len(v), .3 + .3 * (i % 2)), np.zeros(len(v))], 1)), t=u * length / .45 * sway, ao=.86, gloss=.4)
            e = P[-2]
            if tie: s.ball(name, e, V(r * .62, r * .62, r * .42), (lambda v, w=W[0]: np.tile(w, (len(v), 1))), seg=8, ring=5, ax=np.stack([S[-1], N[-1], T[-1]]), kind=RIBBON, t=length / .45 * sway, gloss=.3)
            for q in (-.5, 0, .5): s.lock(name, e + T[-1] * r * .3, unit(T[-1] + S[-1] * q), r * 2.6, r * .42, r * .3, kind, n=4, seg=5, W=np.repeat(W[:1], 4, 0), rnd=.5 + q * .5, gap=.004, sway=sway)
        c = s.crest(9, .02, .97)
        for i, q in enumerate(c): plait('mane2', q, V(side * .8, .5, -.05), .215 + .03 * np.sin(i / 8 * np.pi), .0230, s.weights(q[None]), MANE, V(0, 0, -.20))
        s.lock('mane2', s.O + V(0, .098, -.045) * s.hs, V(0, .6, .7), .05, .03, .014, MANE, n=4, W=np.tile(np.eye(NB)[6], (4, 1)), sweep=s.f, fall=.5); plait('mane2', s.O + V(-.004, .100, -.030) * s.hs, unit(V(0, .5, .8)), .150, .0210, np.eye(NB)[6:7], MANE, s.f * .9)
        # show braids: a row of little buttons
        c = s.crest(12, .03, .96)
        for i, q in enumerate(c):
            wq = s.weights(q[None])[0]; W = lambda v, w=wq: np.tile(w, (len(v), 1)); n = s.nrm(q[None])[0]; o = q + n * .014 + V(side * .006, 0, 0)
            s.ball('mane3', o, V(.0215, .0215, .0195), W, seg=9, ring=6, kind=MANE, paint=(lambda v, nn, o=o: np.stack([np.arctan2(v[:, 1] - o[1], v[:, 2] - o[2]) / 6.283 + .5, np.linalg.norm(v - o, axis=1) * 18, np.full(len(v), .5), np.zeros(len(v))], 1)), ao=.95, gloss=.4)
            a = np.linspace(0, 2 * np.pi, 9); s.tube('mane3', o - n * .008 + np.stack([np.zeros(9), np.cos(a), np.sin(a)], 1) * .0165, .0048, .0048, n, (lambda v, w=wq: np.tile(w, (len(v), 1))), seg=5, kind=RIBBON, gloss=.3)
        q = s.O + V(0, .104, -.030) * s.hs; s.ball('mane3', q, V(.020, .020, .020), 6, seg=9, ring=6, kind=MANE, paint=np.array([.5, .3, .5, 0.]), gloss=.4)
        # one thick braid that runs along the crest
        c = s.crest(26, .0, .98); Wc = s.weights(c); nn = s.nrm(c); T = np.gradient(c, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]
        for i, q in enumerate(c):
            sd = 1 if i % 2 else -1; S = np.cross(nn[i], T[i]); t = unit(T[i] - S * sd * .7); k = .030 * (1 - .15 * i / 25); o = q + nn[i] * .010 + S * sd * k * .42; ss = np.cross(nn[i], t); s.ball('mane4', o, V(k * .60, k * .62, k * 1.05), (lambda v, w=Wc[i]: np.tile(w, (len(v), 1))), seg=8, ring=5, ax=np.stack([ss, nn[i], t]), kind=MANE, paint=(lambda v, n, o=o, ss=ss, t=t, k=k: np.stack([np.clip((v - o) @ ss / k * .5 + .5, 0, 1), np.clip((v - o) @ t / k * .25 + .5, 0, 1), np.full(len(v), .3 + .3 * (i % 2)), np.zeros(len(v))], 1)), ao=.9, gloss=.4)
        plait('mane4', c[-1], V(side * .7, .4, -.4), .17, .0250, Wc[-1:], MANE, V(0, 0, -.3)); fore('mane4', .160, .022, (.004, 2.), 4)
    def tailw(s, P):
        """How the tail's bones share points: by how far down they are."""
        c = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(np.array(s.Tl), axis=0), axis=1))]); best = np.full(len(P), 9.); u = np.zeros(len(P))
        for i in range(4):
            a, b = s.Tl[i], s.Tl[i + 1]; l = c[i + 1] - c[i]; t = np.clip((P - a) @ (b - a) / l ** 2, 0, 1); d = np.linalg.norm(P - a - t[:, None] * (b - a), axis=1); m = d < best; best = np.where(m, d, best); u = np.where(m, c[i] + t * l, u)
        W = np.zeros((len(P), NB)); rem = np.ones(len(P))
        for i in range(1, 5): a = step(c[i] - .07, c[i] + .07, u); W[:, 9 + i] = rem * (1 - a); rem = rem * a
        W[:, 14] = rem; a = step(-.02, .045, u + .35 * np.linalg.norm(P - s.dock, axis=1)); W *= a[:, None]; W[:, 0] += 1 - a; return W
    def tails(s):
        R = np.random.RandomState(9); d = s.dock
        def locks(name, n, end, w, spread, curl):
            """Locks that leave the dock one below the other, spread softly and end at different heights."""
            for i in range(n):
                a = ((i * .618) % 1) * 2 - 1; k = i / (n - 1); inner = i % 3 == 0; core = spline([s.Tl[0], *s.Tl[1:4], s.Tl[4], s.Tl[4] + V(0, -.16, .03)], 40); L = end * (.70 + .30 * R.rand()); m = 9; idx = np.clip(np.linspace(k * 8, 39 * L, m), 0, 39); P = np.stack([np.interp(idx, np.arange(40), core[:, q]) for q in range(3)], 1); u = np.linspace(0, 1, m)
                ang = a * np.pi * .98; rad = spread * (np.sin(np.clip(u * 1.15, 0, 1) * np.pi * .55) ** .9 * (.80 + .45 * R.rand()) + .012 / spread) * (.45 if inner else 1); o = np.stack([np.sin(ang) * rad, np.zeros(m), -np.cos(ang) * rad * .8], 1); P = P + o; ph = R.rand() * 1.6 + a * 1.5
                N = np.tile(unit(V(np.sin(ang), .12, -np.cos(ang))), (m, 1)); tan = np.gradient(P, axis=0); S = np.cross(N, tan); S /= np.linalg.norm(S, axis=1)[:, None]; P = P + S * (curl[0] * np.sin(u * curl[1] * np.pi + ph) * u)[:, None] + N * (curl[0] * .45 * np.cos(u * curl[1] * np.pi + ph) * u)[:, None]
                ww = w * (.62 + .62 * np.sin(np.clip(u * 1.1, 0, 1) * np.pi * .7)) * (1 - np.clip((u - .40) / .60, 0, 1) ** 1.6 * .58) * (1.25 if inner else .85 + .3 * R.rand()); s.band(name, P, ww, N, s.tailw(P), TAIL, u, (.64 if inner else .84) + .16 * u, R.rand())
            c = spline(s.Tl[:3], 6); r = np.array([.024, .032, .034, .030, .022, .010]); s.tube(name, c, r, r, V(1, 0, 0), s.tailw(c), seg=7, kind=TAIL, paint=np.stack([np.tile(np.arange(7) / 7, 6), np.repeat(np.linspace(.05, .5, 6), 7), np.full(42, .4), np.zeros(42)], 1), ao=.72, gloss=.4)
        locks('tail0', 26, .84, .034, .050, (.010, 2.4)); locks('tail1', 36, 1.02, .037, .074, (.044, 3.4))
        # braided: a thick plait with a ribbon, loose at its end
        def braid(name, a, b, r, tail):
            core = spline([s.Tl[0], *s.Tl[1:4], s.Tl[4]], 80); P = core[int(a * 79):int(b * 79)]; nk = int(np.linalg.norm(np.diff(P, axis=0), axis=1).sum() / (r * .74)); P = spline(P[::6], nk); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; X = V(1, 0, 0); W = s.tailw(P)
            for i in range(nk - 1):
                u = i / nk; k = r * (1 - .25 * u) * min(1, .72 + u * 3); sd = 1 if i % 2 else -1; n = np.cross(X, T[i]); n = n * (1 if n[2] < 0 else -1); t = unit(T[i] - X * sd * .8); o = P[i] + X * sd * k * .46; ss = np.cross(n, t); s.ball(name, o, V(k * .62, k * .80, k * 1.15), (lambda v, w=W[i]: np.tile(w, (len(v), 1))), seg=7, ring=5, ax=np.stack([ss, n, t]), kind=TAIL, paint=(lambda v, nn, o=o, ss=ss, t=t, k=k: np.stack([np.clip((v - o) @ ss / k * .5 + .5, 0, 1), np.clip((v - o) @ t / k * .25 + .5, 0, 1), np.full(len(v), .3 + .3 * (i % 2)), np.zeros(len(v))], 1)), t=u * .6, ao=.88, gloss=.4)
            e = P[-1]; s.ball(name, e, V(r * .74, r * .74, r * .42), (lambda v, w=W[-1]: np.tile(w, (len(v), 1))), seg=10, ring=6, ax=np.stack([X, V(0, 0, 1), V(0, 1, 0)]), kind=RIBBON, t=.6, gloss=.3)
            for i in range(tail):
                an = i * 2.4; m = 6; u = np.linspace(0, 1, m); L = .20 * (.8 + .3 * R.rand()); rr = r * .8 * np.sin(u * np.pi * .75) + .002; Q = e + np.stack([np.sin(an) * rr, -u * L, np.cos(an) * rr], 1); aa = np.linspace(0, 2 * np.pi, 7)[:-1]; s.band(name, Q, r * .55 * (1 - .5 * u ** 2), np.tile(V(np.sin(an), .1, np.cos(an)), (m, 1)), s.tailw(Q), TAIL, .6 + .4 * u, .85, R.rand())
        braid('tail2', .02, .80, .054, 7)
    # ---------- body, face, hooves ----------
    def flesh(s):
        def paint(v, n):
            c = np.zeros((len(v), 4))      # r: inside an ear, g: ear at all
            for sg in (1, -1):
                e, u = s.earf(v, sg); ex = s.earx; b, t = s.ear; ax = unit(t - b); f = unit(V(.28, -.05, 1)); f = unit(f - ax * (f @ ax)); nn = n * V(sg, 1, 1); on = step(.012, .002, e) * step(.0, .12, u) * (v[:, 0] * sg > 0)
                c[:, 1] = np.maximum(c[:, 1], on); c[:, 0] = np.maximum(c[:, 0], on * step(.25, .75, nn @ f) * step(.05, .25, u) * step(.97, .70, u) * step(.86, .52, ex))
            return c
        for name, h, faces in (('body', .0085 * FAST, 3700), ('far', .012 * FAST, 1450)):
            s.add(name, s.body, s.lo, s.hi, h, faces, smooth=6)
            for sg, b in ((1, 8), (-1, 9)): c = s.O + (s.ear[0] + s.ear[1]) / 2 * V(sg, 1, 1) * s.hs; s.add(name, lambda p, sg=sg: smax(s.earf(p, sg)[0], -.012 - (p - s.atH(0, .06, -.03)) @ s.u * .5 - .02, .01), c - .13 * s.hs, c + .13 * s.hs, .0045, 150 if name == 'body' else 50, W=b, paint=paint, ao=1.)
        for name, sg_, rg in (('hooves', 11, 3), ('farhooves', 8, 2)):
            for i, q in enumerate((s.F, s.F, s.H, s.H)):
                sg = 1 if i % 2 == 0 else -1; c = q[4] * V(sg, 1, 1); b = s.o['bone'] ** .6; n = 4 if rg == 3 else 3; u = np.linspace(0, 1, n); y = np.interp(u, [0, 1], [.078, .0]); r = (.0475 + .0155 * u ** 1.1) * b; r[-1] *= .97; P = np.stack([np.full(n, c[0]), y, c[2] - .008 + .016 * u], 1)
                s.tube(name, P, r, r * 1.08, V(1, 0, 0), 19 + i * 5, seg=sg_, kind=HOOF, caps=True, ao=.8 + .2 * (1 - u), gloss=.45)
        for sg in (1, -1):
            n = s.EN * V(sg, 1, 1); t = unit(V(0, 0, 1) - n * n[2]); v = np.cross(t, n); v = v * np.sign(v[1]); A = lambda q: V(1, 0, 0) * q[0] + s.u * q[1] + s.f * q[2]; ax = np.stack([A(t), A(v), A(n)]); c = s.atH(*(s.EC * V(sg, 1, 1))); r = s.ER * s.hs
            m, k = 16, 5; a = np.linspace(0, 2 * np.pi, m + 1)[:-1]; ph = np.linspace(0, 1.45, k + 1); d = np.array([[np.cos(x) * np.sin(y), np.sin(x) * np.sin(y), np.cos(y)] for y in ph for x in a]); i, j = np.meshgrid(np.arange(k), np.arange(m), indexing='ij'); j2 = (j + 1) % m; g = lambda a, b: a * m + b; tr = np.concatenate([np.stack([g(i, j), g(i + 1, j), g(i, j2)], -1).reshape(-1, 3), np.stack([g(i, j2), g(i + 1, j), g(i + 1, j2)], -1).reshape(-1, 3)])[m:]
            s.put('eyes', c + (d * r) @ ax, (d / r / np.linalg.norm(d / r, axis=1)[:, None]) @ ax, tr, EYE, paint=np.stack([d[:, 0] * .4 + .5, d[:, 1] * .4 + .5, np.full(len(d), .5 + sg * .5), np.zeros(len(d))], 1), W=6, gloss=1.)
            for q in range(6):      # lashes along the upper lid, longer towards the back
                x = -.84 + q * .20; yy = -.02 + .74 * max(0, 1 - 1.12 * x * x) ** .72; x, yy = x * .866 - yy * .5, x * .5 + yy * .866; b = c + (V(x, yy, np.sqrt(max(.02, 1 - x * x - yy * yy))) * r * 1.01) @ ax; u = np.linspace(0, 1, 4)[:, None]; L = (.027 - .0030 * q) * s.hs; o = unit(V(x * .9 - .12, yy * .9, .62)); P = b + (o @ ax) * u * L + (V(-.10, .35, 0) @ ax) * u ** 2 * L; s.tube('lashes', P, np.linspace(.0036, .0006, 4) * s.hs, np.linspace(.0022, .0005, 4), ax[0], 6, seg=3, kind=PLAIN, paint=np.array([.10, .06, .07, 1.]), t=0.)
    def earf(s, p, sg):
        b, t = s.ear; q = (p * V(sg, 1, 1) - s.O) / s.hs; ax = t - b; L = np.linalg.norm(ax); ax = ax / L; f = unit(V(.28, -.05, 1)); f = unit(f - (f @ ax) * ax); r = np.cross(ax, f); d = q - b; u = d @ ax / L; x = d @ r; z = d @ f; uc = np.clip(u, 0, 1)
        w = .034 * (np.sin(np.clip(uc * .86 + .20, 0, 1) * np.pi) ** .75 * 1.02 + .02) * (1 - .25 * uc) + .002; bend = -.34 * x * x / .036 + .006 * np.sin(uc * 3.1); zz = z + .75 * x * x / .036 * .5 - .010 * uc * 0 - .012; th = .0095 * (1 - .4 * uc); s.earx = np.abs(x) / w; e = (np.sqrt((x / w) ** 2 + ((z - .52 * x * x / .036 + .010) / th) ** 2) - 1) * np.minimum(w, th); e = smax(e, np.abs(d @ ax - L * .5) - L * .52, .006); return e * s.hs, u
    def feathers(s):
        """Long silky hair around the fetlocks."""
        R = np.random.RandomState(2)
        for i, q in enumerate((s.F, s.F, s.H, s.H)):
            sg = 1 if i % 2 == 0 else -1; ft = q[3] * V(sg, 1, 1); can = q[2] * V(sg, 1, 1)
            for k in range(13):
                a = k * 2.399; up = (k % 3) / 2; r = .036 * s.o['bone']; o = V(np.sin(a), 0, np.cos(a)); base = ft + (can - ft) * (.10 + .30 * up) * (1 if o[2] < .3 else .45) + o * r * .8; n = 6; u = np.linspace(0, 1, n); L = base[1] - .012 - .02 * R.rand(); out = .034 + .022 * up + (.014 if o[2] < 0 else 0); P = base + o * (out * np.sin(u * np.pi * .62))[:, None] + V(0, -1, 0) * (u * L)[:, None] + V(0, 0, .035) * (u ** 1.5)[:, None]; aa = np.linspace(0, 2 * np.pi, 6)[:-1]
                w = np.zeros((n, NB)); g = step(ft[1] + .03, ft[1] - .05, P[:, 1]); w[:, 17 + i * 5] = 1 - g; w[:, 18 + i * 5] = g; s.band('feather', P, .030 * (1 - .45 * u ** 2), np.tile(o, (n, 1)), w, FEATHER, u * .35, .74 + .26 * u, R.rand())
    # ---------- tack ----------
    def shell(s, name, mask, off, th, lo, hi, h, faces, kind, edge=None, W=None, soft=.006, extra=None, **k):
        """A layer that lies on the skin wherever `mask` is below 0, `off` above it and `th` thick. edge: how far a point is from its rim, for the painted border."""
        sk = s.skin
        def f(p): d = smax(np.abs(sk(p) - off - th / 2) - th / 2, mask(p), soft); return d if extra is None else extra(p, d)
        s.add(name, f, lo, hi, h * FAST, faces, kind, W=W, t=(lambda v: np.clip(-mask(v) / .10 if edge is None else edge(v), 0, 1)), smooth=2, ao=lambda v: np.clip(.80 + .20 * step(off * .3, off + th, sk(v)), 0, 1), **k)
    def tack(s):
        w = s.o['wide']; up = s.up[1]; X = V(1, 0, 0); back = float(s.onto(V(0, 1.4, .03) + s.up, V(0, -1, 0))[0][1]); s.back = back; half = float(s.onto(V(.5, back - .20, .06), V(-1, 0, 0))[0][0]); eye9 = np.eye(NB); mid = eye9[1] * .5 + eye9[2] * .5; M = lambda v: np.tile(mid, (len(v), 1)); at = lambda *p: V(*p) + V(0, back - 1.10, 0)
        kz = 1 / s.o['size']; s.fit = [back + .052 - .040 * kz, half, .010]
        def rrect(p, c, r, rad):      # a rounded rectangle seen from the side
            q = np.abs(np.stack([p[:, 2] - c[0], p[:, 1] - c[1]], 1)) - np.array(r) + rad; return np.linalg.norm(np.maximum(q, 0), axis=1) + np.minimum(q.max(1), 0) - rad
        lo, hi = V(-.42, .30, -.62), V(.42, 1.36, .62)
        def padw(v):      # the pad hangs from the back and gives way only a little to the legs
            W = s.weights(v); k = np.ones(NB); k[15:25] = .30; k[25:] = .85; W = W * k; W[:, 1] += .5 * (1 - W.sum(1)); W[:, 2] += 1 - W.sum(1); return W
        # pads
        s.shell('pad-english', lambda p: smax(rrect(p, (.020, back - .10), (.232, .33), .07) + .10 * np.clip((p[:, 1] - back + .05) , 0, 1), back - .385 - p[:, 1] + .22 * np.clip(-.10 - p[:, 2], 0, 1), .02), .007, .013, lo, hi, .0095, 480, PAD, W=padw, paint=np.array([0., 0, 0, 0]))
        s.shell('pad-western', lambda p: rrect(p, (.010, back - .10), (.262, .335), .03), .006, .016, lo, hi, .0095, 480, PAD, W=padw, paint=np.array([0., 0, 0, 0]))
        # an English saddle: seat, two flaps, a roll in front of the knee
        seat = lambda p, c, d: smin(smin(smin(d, ell(p, V(0, back + .040, c[0]), V(.062, .040, .050)), .05), ell(p, V(0, back + .050, c[1]), V(.105 * w ** .5, .042, .048)), .05), ell(p, V(0, back + .020, (c[0] + c[1]) / 2), V(.085 * w ** .5, .036, .16)), .04)
        def flap(p):
            y = back - p[:, 1]; z = p[:, 2] - .030; a = np.maximum(np.abs(z - .035 * np.clip(y / .2, 0, 1.2)) - (.150 - .10 * np.clip((.10 - y) / .10, 0, 1) * 0 + .012 * np.sin(np.clip(y / .32, 0, 1) * 3.1)), y - .315); return a + .05 * (np.clip((y - .22) / .10, 0, 1) * np.clip(np.abs(z - .035) / .15, 0, 1)) ** 2 * 1.2
        s.shell('saddle-english', flap, .022, .014, lo, hi, .0080, 900, LEATHER, W=M, soft=.008, gloss=.35, extra=lambda p, d: smin(seat(p, (.170, -.150), d), smax(np.abs(s.skin(p) - .040) - .014, ell(p * V(0, 1, 1) + V(.2, 0, 0) * 0, V(0, back - .17, .165), V(1, .10, .026)), .008), .012), paint=lambda v, n: np.stack([step(back - .10, back - .06, v[:, 1]) * 0 + .9 * step(.02, .05, s.skin(v) - .02) * step(back - .06, back + .0, v[:, 1]), np.zeros(len(v)), np.zeros(len(v)), np.zeros(len(v))], 1))
        # a Western saddle: a horn, a high back, wide fenders, square skirts with stitching
        def fend(p): y = back - p[:, 1]; return np.minimum(np.maximum(np.abs(p[:, 2] + .02) - .245, y - .17), np.maximum(np.abs(p[:, 2] - .035) - .075 - .03 * np.clip((y - .1) / .2, 0, 1), y - .345))
        def west(p, d):
            d = seat(p, (.150, -.165), d); d = smin(d, ell(p, V(0, back + .085, -.185), V(.120 * w ** .5, .055, .030)), .03); d = smin(d, ell(p, V(0, back + .055, .155), V(.090, .046, .040)), .03); d = smin(d, cap(p, V(0, back + .07, .165), V(0, back + .135, .185), .018, .015), .015); return smin(d, ell(p, V(0, back + .145, .188), V(.030, .014, .032)), .008)
        tool = lambda v, n: np.stack([.75 * step(back - .02, back + .02, v[:, 1]), .75 * np.exp(-((np.abs(fend(v)) - .016) / .0045) ** 2) * (v[:, 1] < back), np.zeros(len(v)), np.zeros(len(v))], 1)
        s.shell('saddle-western', fend, .027, .016, lo, hi, .0080, 1050, LEATHER, W=M, soft=.007, gloss=.25, extra=west, paint=tool)
        for sg in (1, -1):
            for z, y in ((-.18, .05), (.16, .06), (-.18, .145)): c = s.onto(V(sg * .5, back - y, z), V(-sg, 0, 0), .040)[0]; n = s.nrm(c)[0]; t = unit(np.cross(n, V(0, 1, 0))); s.ball('saddle-western', c, V(.016, .016, .006), M, seg=9, ring=5, ax=np.stack([t, np.cross(n, t), n]), kind=METAL, gloss=.8)
        # girth, stirrup leathers and stirrups, right under her feet
        for name, z0, k in (('saddle-english', .085, .022), ('saddle-western', .080, .030)):
            pts = np.array([[np.cos(a) * .6, np.sin(a) * .6, 0] for a in np.linspace(np.radians(-8), np.radians(-172), 15)]) + V(0, back - .24, z0); c = np.array([0, back - .24, z0]); d = c - pts; d /= np.linalg.norm(d, axis=1)[:, None]; P = s.onto(pts, d, .012); s.tube(name, P, k, .006, V(0, 0, 1), s.weights(P), seg=6, kind=LEATHER, paint=np.array([0., 0, 0, 0]), gloss=.2)
            for sg in (1, -1):
                fx = half + .062 * kz; foot = V(sg * fx, back + .052 - .040 * kz - .398 * kz, .010 + .012 * kz); a = s.onto(V(sg * .5, back - .10, .055), V(-sg, 0, 0), .040)[0]; q = s.onto(V(sg * .5, back - .24, .052), V(-sg, 0, 0), .044)[0]; wd = .010 if 'eng' in name else .020; s.tube(name, spline([a, q, foot + V(0, .100, 0)], 6), wd, .0045, V(0, 0, 1), np.tile(mid, (6, 1)), seg=5, kind=LEATHER, paint=np.array([0., 0, 0, 0]), gloss=.2)
                if 'eng' in name: a = np.linspace(-.5 * np.pi - 2.45, -.5 * np.pi + 2.45, 13); P = foot + V(0, .036, 0) + np.stack([np.cos(a) * .054, np.sin(a) * .062, np.zeros(13)], 1); P[:, 1] = np.maximum(P[:, 1], foot[1] - .004); P = np.vstack([P, P[:1]]); s.tube(name, P, .0062, .0062, V(0, 0, 1), np.tile(mid, (14, 1)), seg=5, kind=METAL, gloss=.9)
                else:
                    a = np.linspace(-.5 * np.pi - 2.6, -.5 * np.pi + 2.6, 13); P = foot + V(0, .038, 0) + np.stack([np.cos(a) * .058, np.sin(a) * .066, np.zeros(13)], 1); P[:, 1] = np.maximum(P[:, 1], foot[1] - .004); s.tube(name, np.vstack([P, P[:1]]), .022, .006, V(0, 0, 1), np.tile(mid, (14, 1)), seg=6, kind=LEATHER, paint=np.array([.6, 0, 0, 0]), gloss=.3)
        # ---- bridles: straps laid round the head
        O, u, f, hs = s.O, s.u, s.f, s.hs; H = eye9[6]
        def ring(z, a0, a1, n, off, lean=0., cy=-.02): a = np.linspace(np.radians(a0), np.radians(a1), n); D = X * np.sin(a)[:, None] + u * np.cos(a)[:, None]; c = O + (u * cy + f * z) * hs; P = c + D * .22 + f * (np.cos(a) * lean)[:, None] * hs; return s.onto(P, -D, off, s.head)
        def strap(name, P, wd, kind=LEATHER, th=.0040, side=None, col=0., n=None): P = spline(P, n or max(6, len(P))); N = s.nrm(P); T = np.gradient(P, axis=0); s.tube(name, P + N * th * .4, wd, th, np.cross(N, T) if side is None else side, np.tile(H, (len(P), 1)), seg=4, kind=kind, paint=np.array([col, 0., 0, 0]), gloss=.35)
        def cheek(name, z, y, wd, sg, kind=LEATHER, col=0.):      # from behind the ear down to the corner of the mouth
            P = [s.O + V(sg * .030, .105, -.075) * hs, *[s.onto(O + (X * sg * .3 + u * b + f * a) * hs, V(-sg, 0, 0), .002)[0] for a, b in ((-.055, .045), (-.018, -.030), (.060, -.052), (.150, -.040), (z, y))]]; P[0] = s.onto(P[0] + V(0, .06, 0), V(0, -1, 0), .003)[0]; strap(name, P, wd, kind, col=col, n=11)
        poll = lambda sg: s.onto(s.O + V(sg * .030, .105, -.075) * hs + V(0, .06, 0), V(0, -1, 0), .003)[0]
        def crown(name, wd, kind): a, b = poll(1), poll(-1); m = s.onto((a + b) / 2 + V(0, .06, 0), V(0, -1, 0), .004)[0]; strap(name, [a, m, b], wd, kind, n=7)
        def throat(name, wd, kind):      # loose under the throat, and it belongs to the head alone
            a = [s.onto(O + (X * sg * .3 + u * .010 + f * -.036) * hs, V(-sg, 0, 0), .003)[0] for sg in (1, -1)]; w0 = a[0][0]; q = np.linspace(0, np.pi, 11); P = np.array([(a[0] + a[1]) / 2 * V(0, 1, 1) + V(np.cos(x) * w0, 0, 0) - u * np.sin(x) ** .8 * .118 * hs + f * np.sin(x) * .016 * hs for x in q]); s.tube(name, P, wd * .55, wd * .55, X, np.tile(H, (11, 1)), seg=4, kind=kind, paint=np.array([0., 0., 0, 0]), gloss=.35)
        for name, kind, z, wd in (('bridle-english', LEATHER, .175, .0085), ('bridle-halter', RIBBON, .165, .0110)):
            strap(name, ring(z, 0, 360, 19, .003, .030), wd * 1.15, kind, col=.0); [cheek(name, z - .002, -.030, wd, sg, kind) for sg in (1, -1)]; crown(name, wd, kind); throat(name, wd * .75, kind)
            if kind == LEATHER: strap(name, ring(.004, -96, 96, 13, .003, -.040, .03), wd * 1.05, col=.9)
            for sg in (1, -1): c = s.onto(O + (X * sg * .3 + u * (-.032) + f * z) * hs, V(-sg, 0, 0), .006)[0]; s.ball(name, c, V(.0115, .0115, .005) * hs, 6, seg=9, ring=4, ax=np.stack([f, u, X * sg]), kind=METAL, gloss=.9)
            if kind == RIBBON: c = O + (u * -.112 + f * z) * hs; a = np.linspace(0, 6.283, 9); s.tube(name, c + (f * np.cos(a)[:, None] + u * np.sin(a)[:, None]) * .016, .004, .004, X, np.tile(H, (9, 1)), seg=5, kind=METAL, gloss=.9)
        [cheek('bridle-western', .225, -.042, .0110, sg) for sg in (1, -1)]; crown('bridle-western', .0110, LEATHER); strap('bridle-western', ring(.002, -96, 96, 13, .003, -.040, .03), .0125, col=.8)
        for sg in (1, -1): c = s.onto(O + (X * sg * .3 + u * .035 + f * (-.030)) * hs, V(-sg, 0, 0), .008)[0]; s.ball('bridle-western', c, V(.017, .017, .006) * hs, 6, seg=10, ring=5, ax=np.stack([f, u, X * sg]), kind=METAL, gloss=.9)
        for name in ('bridle-english', 'bridle-western'):
            for sg in (1, -1):
                c = s.onto(O + (X * sg * .3 + u * (-.046) + f * .238) * hs, V(-sg, 0, 0), .004)[0]; a = np.linspace(0, 6.283, 11); s.tube(name, c + (f * np.cos(a)[:, None] + u * np.sin(a)[:, None]) * .019 * hs, .0038, .0038, X, np.tile(H, (11, 1)), seg=5, kind=METAL, gloss=.9)
                if name[7:] == 'english': strap(name, [s.onto(O + (X * sg * .3 + u * (-.034 - .004 * i) + f * (.165 + .024 * i)) * hs, V(-sg, 0, 0), .002)[0] for i in range(4)], .0070, n=4)
        # ---- boots: soft wraps with two straps, and bells over the front hooves
        for i, q in enumerate((s.F, s.F, s.H, s.H)):
            sg = 1 if i % 2 == 0 else -1; kn, ft = q[2] * V(sg, 1, 1), q[3] * V(sg, 1, 1); n = 8; uu = np.linspace(0, 1, n); P = (kn + V(0, -.055, 0)) * (1 - uu)[:, None] + (ft + V(0, -.004, -.004)) * uu[:, None]; r = np.interp(uu, [0, .12, .5, .85, 1.], [.044, .049, .049, .057, .055]) * s.o['bone']; w8 = np.zeros((n, NB)); g = step(ft[1] + .03, ft[1] - .02, P[:, 1]); w8[:, 17 + i * 5] = 1 - g; w8[:, 18 + i * 5] = g; s.tube('boots', P, r, r * 1.06, X, w8, seg=12, kind=BOOT, paint=np.stack([np.repeat(np.exp(-((uu - .30) / .07) ** 2) + np.exp(-((uu - .68) / .07) ** 2), 12)] + [np.zeros(n * 12)] * 3, 1), caps=True, ao=.95, gloss=.12)
            if i < 2: c = q[4] * V(sg, 1, 1); y = np.array([.108, .092, .060, .034, .036]); r = np.array([.040, .050, .062, .073, .068]) * s.o['bone'] ** .7; P = np.stack([np.full(5, c[0]), y, c[2] + np.array([-.020, -.014, -.004, .004, .004])], 1); s.tube('boots', P, r, r * 1.08, X, 19 + i * 5, seg=14, kind=BOOT, paint=np.stack([np.repeat([.8, 0, 0, .6, .6], 14)] + [np.zeros(70)] * 3, 1), ao=.95, gloss=.12)
        # ---- ear bonnet
        def bon(p): h = s.toH(p); return np.maximum(np.maximum(h[:, 2] - .085 + np.abs(h[:, 0]) * .95, -.085 - h[:, 2]), .030 - h[:, 1] - .02 * step(.0, -.06, h[:, 2]))
        c = O; s.add('bonnet', lambda p: smax(np.abs(s.skin(p) - .0055) - .0035, bon(p) * hs, .004), c - .20, c + .20, .0062 * FAST, 420, BONNET, W=6, paint=lambda v, n: np.stack([step(-.016, -.008, bon(v))] + [np.zeros(len(v))] * 3, 1), ao=.96)
        for sg, b in ((1, 8), (-1, 9)): c = O + (s.ear[0] + s.ear[1]) / 2 * V(sg, 1, 1) * hs; s.add('bonnet', lambda p, sg=sg: s.earf(p, sg)[0] - .0042, c - .14, c + .14, .0050 * FAST, 200, BONNET, W=b, paint=lambda v, n, sg=sg: np.stack([step(.24, .12, s.earf(v, sg)[1])] + [np.zeros(len(v))] * 3, 1), ao=.98)
        # ---- a soft blanket over the back, a winter rug, and flowers around the neck
        s.shell('over-blanket', lambda p: rrect(p, (-.10, back - .06), (.36, .36), .03), .010, .018, lo - V(0, 0, .2), hi, .0095, 1500, RUG, paint=np.array([0., 0, 0, 0]))
        rug = lambda p: np.maximum(np.maximum(back - .46 - up * .0 - p[:, 1] - .03 * np.sin((p[:, 2] + .3) * 5), (p - (s.N[0] + V(0, .10, .02))) @ unit(V(0, .36, .93))), np.where((p[:, 2] < s.dock[2] + .02) & (p[:, 1] < s.dock[1] + .02), np.abs(p[:, 0]) * -1 + .055, -1))
        s.shell('over-rug', rug, .008, .018, V(-.45, .30, -.80), V(.45, 1.45, .70), .0105, 1900, RUG, soft=.008)
        c = s.onto(V(.6, back - .10, -.33), V(-1, 0, 0), .030)[0]; n = s.nrm(c)[0]; t = unit(np.cross(V(0, 1, 0), n)); s.ball('plate', c, V(.070, .024, .005), None, seg=16, ring=6, ax=np.stack([t, np.cross(n, t), n]), kind=METAL, gloss=.8)
        R = np.random.RandomState(5); cols = ['#ff9ab8', '#fff3ea', '#f7c948', '#e0506e', '#c9a4e8', '#ffb27a']; hx = lambda c: np.array([int(c[i:i + 2], 16) for i in (1, 3, 5)]) / 255.
        def flower(name, o, n, r, W, col, t=0.):
            """Five petals and a middle."""
            a = unit(np.cross(n, V(.3, .5, .8))); b = np.cross(n, a); ph = R.rand() * 6
            for i in range(5): an = ph + i * 1.2566; d = a * np.cos(an) + b * np.sin(an); s.ball(name, o + d * r * .52 + n * r * .10, V(r * .48, r * .36, r * .14), W, seg=5, ring=3, ax=np.stack([unit(d + n * .35), np.cross(n, d), unit(n - d * .35)]), kind=FLOWER, paint=np.array([*(hx(col) * (.94 + .06 * (i % 2))), 1]), t=t, ao=.97)
            s.ball(name, o + n * r * .22, V(r * .22, r * .22, r * .16), W, seg=5, ring=3, ax=np.stack([a, b, n]), kind=FLOWER, paint=np.array([1., .78, .30, 1] if col != '#f7c948' else [.62, .36, .2, 1]), t=t)
        def leaf(name, o, d, n, r, W, t=0.): s.ball(name, o + d * r, V(r, r * .42, r * .12), W, seg=5, ring=3, ax=np.stack([d, np.cross(n, d), n]), kind=FLOWER, paint=np.array([.42, .62, .40, 1]), t=t)
        Q = lambda o: (lambda v, w0=s.weights(o[None])[0]: np.tile(w0, (len(v), 1))); ax = unit(V(0, .50, .86)); c0 = s.N[0] + V(0, .02, .05); a = unit(np.cross(ax, X)); m = 17
        for i in range(m):
            an = i / m * 6.283; D = X * np.sin(an) + a * np.cos(an); o = s.onto(c0 + D * .5, -D, .012)[0]; n = s.nrm(o)[0]; tn = unit(np.cross(ax, n)); [leaf('over-garland', o, unit(tn * k + ax * R.uniform(-.8, .8)), n, .034, Q(o)) for k in (1, -1)]; flower('over-garland', o + n * .010 + ax * R.uniform(-.012, .012), unit(n + ax * .3), .036 + .010 * R.rand(), Q(o), cols[i % len(cols)])
        # flowers tucked into mane and tail, or a bow
        c = s.crest(8, .06, .92)
        for i, o in enumerate(c): n = unit(s.nrm(o)[0] + X * (-.9 if i % 2 else .7)); flower('touch-flowers', o + n * .028, n, .024 + .006 * (i % 3), Q(o), cols[(i * 2 + 1) % 6]); leaf('touch-flowers', o + n * .022, unit(V(0, -.6, -.8 + (i % 2))), n, .022, Q(o))
        for i, (y, x) in enumerate(((.05, .0), (.13, .035), (.19, -.03), (.29, .02))): o = s.dock + V(x, -y, -.105 - .9 * min(y, .10)); W = s.tailw(o[None]); flower('touch-flowers', o, unit(V(x * 6, .3, -1)), .032 - .003 * i, (lambda v, W=W: np.repeat(W, len(v), 0)), cols[i], t=.05 + y)
        def bow(name, o, n, up_, r, W, t=0.):
            sd = np.cross(up_, n)
            for sg in (1, -1): s.ball(name, o + sd * sg * r * .62 + up_ * r * .10, V(r * .60, r * .40, r * .20), W, seg=9, ring=6, ax=np.stack([unit(sd * sg + up_ * .28), unit(up_ - sd * sg * .28), n]), kind=RIBBON, t=t, gloss=.25); P = spline([o, o + sd * sg * r * .30 - up_ * r * .62 + n * r * .12, o + sd * sg * r * .50 - up_ * r * 1.35 + n * r * .05], 5); s.tube(name, P, np.array([.10, .18, .22, .25, .27]) * r, .0045, sd, W, seg=5, kind=RIBBON, t=t, gloss=.25)
            s.ball(name, o + n * r * .10, V(r * .22, r * .20, r * .20), W, seg=8, ring=5, ax=np.stack([sd, up_, n]), kind=RIBBON, t=t, gloss=.25)
        o = s.dock + V(0, -.050, -.128); W = s.tailw(o[None]); bow('touch-bow', o, V(0, .25, -.97), V(0, .97, .25), .100, lambda v: np.repeat(W, len(v), 0)); o = s.O + V(.050, .118, -.052) * hs; bow('touch-bow', o, unit(V(.45, .45, .77)), unit(V(-.2, .9, -.4)), .058, 6)
    fit = [0.]
    def build(s): s.flesh(); s.manes(); s.tails(); (s.feathers() if s.o['feather'] else None); s.tack(); s.write()

BREEDS = dict(riding=dict(size=1.19, arch=.42, head=1.15, leg=1.02), cob=dict(size=1.10, leg=.90, bone=1.24, wide=1.20, belly=.03, neck=1.22, muscle=.9, head=1.17, feather=True, arch=.35), pony=dict(size=1.0, leg=.80, bone=1.10, wide=1.10, belly=.025, neck=1.14, head=1.15, short=.05, muscle=.3), baroque=dict(size=1.14, head=1.13, leg=.98, bone=1.05, wide=1.08, neck=1.20, arch=1., muscle=.8))
if __name__ == '__main__':
    for w in sys.argv[1:] or BREEDS: Horse(w, **BREEDS[w]).build()
