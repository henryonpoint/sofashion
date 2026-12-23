"""Sculpts the character from soft blended volumes and combed hair, then bakes soft shading into it.
Everything is made here from maths; no outside art is used."""
import json, sys, numpy as np, trimesh, fast_simplification as fs
from skimage.measure import marching_cubes
from scipy.ndimage import gaussian_filter1d
V = lambda *a: np.array(a, float)
hexc = lambda h: np.array([int(h[i:i+2], 16) for i in (1, 3, 5)]) / 255.
rng = np.random.default_rng(4)
OUT = sys.argv[1]

# ---------- volumes ----------
def smin(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
def smax(a, b, k): return -smin(-a, -b, k)
def ell(p, c, r):
    q = (p - c) / r; k0 = np.linalg.norm(q, axis=1); k1 = np.linalg.norm(q / r, axis=1) + 1e-9
    return k0 * (k0 - 1) / k1
def cap(p, a, b, ra, rb=None):
    rb = ra if rb is None else rb; ab = b - a; t = np.clip(((p - a) @ ab) / (ab @ ab), 0, 1)
    return np.linalg.norm(p - a - t[:, None] * ab, axis=1) - (ra + (rb - ra) * t)
def box(p, c, half, r):
    q = np.abs(p - c) - (np.array(half) - r); return np.linalg.norm(np.maximum(q, 0), axis=1) + np.minimum(q.max(1), 0) - r
def chain(p, pts, rs, k=.02):
    d = cap(p, pts[0], pts[1], rs[0], rs[1])
    for i in range(1, len(pts) - 1): d = smin(d, cap(p, pts[i], pts[i + 1], rs[i], rs[i + 1]), k)
    return d
def rot(ax, deg):
    return trimesh.transformations.rotation_matrix(np.radians(deg), ax)[:3, :3]

PARTS = []
def grad(f, p, e=.0012):
    g = np.stack([f(p + e * np.eye(3)[i]) - f(p - e * np.eye(3)[i]) for i in range(3)], 1)
    return g / (np.linalg.norm(g, axis=1)[:, None] + 1e-9)
def mesh(name, f, lo, hi, h, color, faces=None, kind='cloth', gloss=0., M=None):
    lo, hi = np.array(lo), np.array(hi); n = np.ceil((hi - lo) / h).astype(int) + 1
    ax = [lo[i] + np.arange(n[i]) * h for i in range(3)]
    P = np.stack(np.meshgrid(*ax, indexing='ij'), -1).reshape(-1, 3)
    d = np.concatenate([f(c) for c in np.array_split(P, max(1, len(P) // 400000))]).reshape(n)
    v, t, _, _ = marching_cubes(d, 0, spacing=(h,) * 3); v = v + lo; t = t[:, ::-1]
    if faces and len(t) > faces: v, t = fs.simplify(v.astype(np.float32), t.astype(np.int32), target_count=faces); v = v.astype(float)
    for _ in range(2): v = v - grad(f, v) * np.clip(f(v), -h, h)[:, None]
    nrm = grad(f, v)
    fn = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]])
    if (fn * nrm[t[:, 0]]).sum() < 0: t = t[:, ::-1]
    c = color(v, nrm) if callable(color) else np.tile(hexc(color), (len(v), 1))
    loc = v.copy() if name == 'head' else np.full_like(v, 9.) if kind == 'skin' else None
    if M is not None: v = v @ M[0].T + M[1]; nrm = nrm @ M[0].T; nrm = nrm / (np.linalg.norm(nrm, axis=1)[:, None] + 1e-9)
    PARTS.append(dict(name=name, v=v, n=nrm, t=t, c=c, kind=kind, gloss=gloss, tan=np.cross(nrm, [1., .01, 0]) if loc is None else loc, smooth=1))

# ---------- pose ----------
HS = 1.2; HR = rot([0, 0, 1], -5) @ rot([1, 0, 0], 2) @ rot([0, 1, 0], 6) * HS; HC = V(.004, 1.300, .008)
HEAD = (HR, HC)
toHead = lambda p: (p - HC) @ HR

# ---------- head ----------
SKIN, BLUSH, LIP = hexc('#fbcdb0'), hexc('#f58f86'), hexc('#e6737f')
EC, ER = V(.077, -.030, .098), V(.0465, .0445, .0400)
def mir(p): q = p.copy(); q[:, 0] = np.abs(q[:, 0]); return q
def opening(q):
    u, v = q[:, 0] - EC[0], q[:, 1] - EC[1]; v = v - .05 * u
    return (np.sqrt((u / .0420) ** 2 + (v / np.where(v > 0, .0345, .0345)) ** 2) - 1) * .037
def skull(p):
    q = mir(p)
    d = ell(p, V(0, .055, -.012), V(.172, .168, .172))
    d = smin(d, ell(p, V(0, -.070, .012), V(.158, .124, .138)), .06)
    d = smin(d, ell(q, V(.074, -.092, .078), V(.064, .050, .054)), .05)
    d = smin(d, ell(p, V(0, -.172, .070), V(.040, .022, .034)), .06)
    return d
def headf(p):
    q = mir(p); d = skull(p)
    e = ell(q, EC, ER)
    d = smax(d, -(e - .001), .012)
    lid = smax(np.abs(e - .0035) - .0038, -opening(q), .003)
    lid = smax(lid, opening(q) - .026, .012)
    d = smin(d, lid, .020)
    d = smax(d, -smax(opening(q), .085 - p[:, 2], .003), .003)
    d = smin(d, cap(p, V(0, -.040, .132), V(0, -.075, .144), .008, .010), .03)
    d = smin(d, ell(p, V(0, -.086, .157), V(.0205, .0160, .0165)), .012)
    # soft lips: a gentle swelling, the colour is painted on
    x2 = (p[:, 0] / .050) ** 2; yl = p[:, 1] + .122; fz = np.clip((p[:, 2] - .05) / .03, 0, 1) * np.clip(1 - x2, 0, 1)
    d = d - fz * (.0042 * np.exp(-((yl + .0275 * (1 - x2) + .0045) / .0060) ** 2) + .0026 * np.exp(-((yl + .0110 * (1 - x2) - .0030) / .0050) ** 2) - .0050 * np.exp(-((yl + .0185 * (1 - x2)) / .0060) ** 2))
    d = smin(d, chain(p, [V(0, -.13, -.010), V(0, -.27, -.022)], [.036, .037]), .03)       # neck
    ear = smax(ell(q, V(.176, -.045, -.004), V(.024, .044, .030)), -ell(q, V(.196, -.042, .010), V(.013, .027, .015)), .008)
    return smin(d, ear, .012)
def headc(v, n):
    q = mir(v); c = np.tile(SKIN, (len(v), 1))
    def add(col, w): nonlocal c; w = np.clip(w, 0, 1)[:, None]; c = c * (1 - w) + col * w
    add(BLUSH, .72 * np.exp(-(((q[:, 0] - .106) / .034) ** 2 + ((q[:, 1] + .092) / .027) ** 2)))
    add(hexc('#ee7f74'), .55 * np.exp(-((q[:, 0] / .024) ** 2 + ((q[:, 1] + .086) / .017) ** 2)) * (v[:, 2] > .1))
    add(BLUSH, .55 * (np.abs(q[:, 0] - .185) < .03) * (np.abs(q[:, 1] + .045) < .035) * (v[:, 2] < .03))
    o = opening(q); fr = v[:, 2] > .08
    add(hexc('#c9736a'), .42 * np.exp(-((o - .004) / .010) ** 2) * fr * np.clip((v[:, 1] - EC[1]) / .02, 0, 1))
    return c
mesh('head', headf, [-.215, -.25, -.20], [.215, .245, .215], .0022, headc, 120000, 'skin', .22, HEAD)
# brows and lashes
def ribbon(name, pts, w, th, col, M=HEAD, kind='plain', gloss=.1, seg=10):
    pts = np.array(pts, float); n = len(pts); T = np.gradient(pts, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]
    O = pts - np.array([0, 0, -.05]); O[:, 1] *= .3; O /= np.linalg.norm(O, axis=1)[:, None]
    S = np.cross(T, O); S /= np.linalg.norm(S, axis=1)[:, None]; O = np.cross(S, T); a = np.linspace(0, 2 * np.pi, seg, endpoint=False)
    v = (pts[:, None] + S[:, None] * (np.cos(a)[None, :, None] * np.array(w)[:, None, None]) + O[:, None] * (np.sin(a)[None, :, None] * np.array(th)[:, None, None])).reshape(-1, 3)
    i, j = np.meshgrid(np.arange(n - 1), np.arange(seg), indexing='ij'); j2 = (j + 1) % seg
    t = np.concatenate([np.stack([i * seg + j, i * seg + j2, (i + 1) * seg + j], -1).reshape(-1, 3), np.stack([i * seg + j2, (i + 1) * seg + j2, (i + 1) * seg + j], -1).reshape(-1, 3)])
    tm = trimesh.Trimesh(v, t, process=False); trimesh.repair.fix_normals(tm); nn = np.array(tm.vertex_normals); t = np.array(tm.faces)
    if ((v - np.repeat(pts, seg, 0)) * nn).sum() < 0: nn = -nn; t = t[:, ::-1]
    vv, nn, tt = (v @ M[0].T + M[1], nn @ M[0].T / np.cbrt(np.linalg.det(M[0])), np.repeat(T, seg, 0) @ M[0].T) if M else (v, nn, np.repeat(T, seg, 0))
    PARTS.append(dict(name=name, v=vv, n=nn, t=t, c=np.tile(hexc(col), (len(v), 1)), kind=kind, gloss=gloss, tan=tt))
def onskin(x, y, lift=.002, f=skull):
    z = np.full(len(x), .25); p = np.stack([x, y, z], 1)
    for _ in range(60): p[:, 2] -= np.clip(f(p), -.02, .02) * .8
    p[:, 2] += lift; return p
for s in (-1, 1):
    u = np.linspace(0, 1, 22); x = .042 + .074 * u; y = .037 + .013 * np.sin(u * 2.5 + .1) - .006 * u
    p = onskin(x, y, .001); p[:, 0] *= s
    ribbon('brow', p, .0078 * np.sin(np.clip(u * .92 + .035, 0, 1) * np.pi) ** .55 * (1 - .30 * u), np.full(22, .0032), '#4b2a26')
    # upper lash line, thick and winged
    a = np.linspace(2.95, -.10, 34); eu = .0428 * np.cos(a); ev = .0352 * np.sin(a) + .05 * eu
    X, Y = EC[0] + eu, EC[1] + ev
    X[-3:] += [.001, .003, .006]; Y[-3:] += [.001, .003, .007]
    def eyez(X, Y, off): r = ER + off; q = 1 - ((X - EC[0]) / r[0]) ** 2 - ((Y - EC[1]) / r[1]) ** 2; return EC[2] + r[2] * np.sqrt(np.clip(q, .03, 1))
    Z = np.maximum(eyez(X, Y, .0092), onskin(X, Y, .0022)[:, 2]); Z = gaussian_filter1d(Z, 1.2, mode='nearest'); p = np.stack([X * s, Y, Z], 1); k = np.linspace(0, 1, 34)
    ribbon('lash', p, .0008 + .0023 * np.sin(np.clip(k * .9 + .02, 0, 1) * np.pi) ** .7 + .0012 * k * (k < .97), np.full(34, .0022), '#33191a')
    for i, L in ((33, .013), (31, .015), (29, .013)):
        b = np.array([X[min(i, 32)], Y[min(i, 32)], Z[min(i, 32)]]); dv = V(b[0] - EC[0], (b[1] - EC[1]) * .9, .018); dv /= np.linalg.norm(dv)
        q = np.linspace(0, 1, 7)[:, None]; lp = b + dv * L * .9 * q + V(0, .55, 0) * L * q ** 2; lp[:, 0] *= s
        ribbon('lash', lp, .0027 * (1 - q[:, 0]) ** .8 + .0002, .0016 * (1 - q[:, 0]) + .0002, '#33191a', seg=6)

# ---------- hair: combed locks ----------
HC1, HC2 = hexc('#3b221b'), hexc('#6a3d2c')
def lock(path, w, th, twist=0, M=HEAD, seg=26, ridges=5, root=.35, tip=.0, shade=1., n=40, normal=None, name='hair'):
    path = np.array(path, float); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(path, axis=0), axis=1))]; s /= s[-1]
    u = np.linspace(0, 1, n); from_s = lambda A: np.stack([np.interp(u, s, A[:, i]) for i in range(3)], 1)
    P = gaussian_filter1d(from_s(path), 1.6, axis=0, mode='nearest'); P[0], P[-1] = path[0], path[-1]
    T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None] + 1e-9
    if normal is None: O = P * V(1, .8, 1) - V(0, .0, 0)
    else: O = np.tile(normal, (n, 1)) if np.ndim(normal) == 1 else from_s(np.array(normal))
    O = O - (O * T).sum(1)[:, None] * T; O /= np.linalg.norm(O, axis=1)[:, None] + 1e-9; O = gaussian_filter1d(O, 2, axis=0, mode='nearest')
    S = np.cross(T, O); S /= np.linalg.norm(S, axis=1)[:, None]
    prof = (root + (1 - root) * np.clip(u / .22, 0, 1) ** .8) * (tip + (1 - tip) * np.clip((1 - u) / .75, 0, 1) ** .80) if np.isscalar(w) else 1
    W = (w * prof if np.isscalar(w) else np.interp(u, np.linspace(0, 1, len(w)), w)); H = W * (th / (w if np.isscalar(w) else max(w)))
    a = np.linspace(0, 2 * np.pi, seg, endpoint=False); ph = rng.uniform(0, 6)
    tw = twist * u[:, None]
    ridge = 1 + .085 * np.cos(ridges * 2 * (a[None] + tw * .4) + ph) + .035 * np.cos(ridges * 4.3 * a[None] + ph * 2)
    ca, sa = np.cos(a)[None] * ridge, np.sin(a)[None] * ridge
    v = P[:, None] + S[:, None] * (ca * W[:, None])[..., None] + O[:, None] * (sa * H[:, None])[..., None]
    v = v.reshape(-1, 3); i, j = np.meshgrid(np.arange(n - 1), np.arange(seg), indexing='ij'); j2 = (j + 1) % seg
    t = np.concatenate([np.stack([i * seg + j, i * seg + j2, (i + 1) * seg + j], -1).reshape(-1, 3), np.stack([i * seg + j2, (i + 1) * seg + j2, (i + 1) * seg + j], -1).reshape(-1, 3)])
    ref = (v - np.repeat(P, seg, 0)); fn = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]])
    if (fn * ref[t[:, 0]]).sum() < 0: t = t[:, ::-1]
    nn = np.array(trimesh.Trimesh(v, t, process=False).vertex_normals)
    streak = .5 + .32 * np.cos(ridges * 2 * (a[None] + tw * .4) + ph) + .18 * np.sin(a[None] * 11 + ph * 3)
    mixv = np.clip(streak * .6 + .25 * u[:, None] + rng.uniform(-.10, .10), 0, 1).reshape(-1, 1)
    c = (HC1 * (1 - mixv) + HC2 * mixv) * shade
    tt = np.repeat(T, seg, 0)
    if M: v, nn, tt = v @ M[0].T + M[1], nn @ M[0].T / np.cbrt(np.linalg.det(M[0])), tt @ M[0].T
    PARTS.append(dict(name=name, v=v, n=nn, t=t, c=c, kind='hair', gloss=1., tan=tt))
HE, HO = V(.187, .186, .188), V(0, .056, -.014)     # hair volume
def onhair(d, k=1.): d = np.array(d, float); d = d / np.linalg.norm(d, axis=-1, keepdims=True); return HO + d * HE * k
def arc(a, b, bulge=.02, k=1., n=14, via=None):
    a, b = np.array(a, float), np.array(b, float); u = np.linspace(0, 1, n)[:, None]
    q = a * (1 - u) + b * u if via is None else a * (1 - u) ** 2 + 2 * np.array(via, float) * u * (1 - u) + b * u ** 2
    return onhair(q, k + bulge * np.sin(u * np.pi))
# under-layer so no scalp shows
mesh('cap', lambda p: smax(ell(p, HO, HE * .975), -(ell(p, V(0, -.045, .130), V(.158, .188, .16))), .02), [-.2, -.16, -.22], [.2, .26, .2], .006, tuple and (lambda v, n: np.tile(HC1 * 1.15, (len(v), 1))), 6000, 'hair', .3, HEAD)
PX = .16     # side parting
part = lambda t: V(PX * (1 - .75 * t) , 1.0 - .42 * abs(t - .32) ** 1.6 * 2.2, .52 - 1.5 * t)
# combed sides, gathered low behind each ear
for s in (-1, 1):
    end = V(s * .90, -.84, -.12)
    for lay, (nn, k) in enumerate(((11, .985), (9, 1.02))):
        for i in range(nn):
            t = (i + .5 * lay) / (nn - .5); a = part(t) + V(s * .06, 0, 0)
            sidew = s * (1.02 + .1 * np.sin(t * 3)); via = V(sidew, .42 - .25 * t, .55 - 1.75 * t)
            lock(arc(a, end + V(0, .10 * (t - .5), .30 * (.5 - t)), .035, k, 16, via), .034, .016, .4, tip=.5, root=.5)
    # back panels
    for i in range(6):
        t = i / 5; a = V(.02 * s, .75 - 1.0 * t, -1.0 + .15 * t); lock(arc(a, end + V(-.1 * s, -.05, -.25), .03, 1.0, 12, V(s * .75, .2 - .8 * t, -1.0)), .036, .016, .4, tip=.5, root=.6)
# sweeping fringe
def fringe(a, via, tipxyz, w, k=1.03, th=.45, sh=1.):
    p = arc(a, via, .03, k, 12); e = np.array(tipxyz); u = np.linspace(0, 1, 12)[1:, None]; b = p[-1]; tn = (p[-1] - p[-2]); tn /= np.linalg.norm(tn)
    c1 = b + tn * np.linalg.norm(e - b) * .5; q = b * (1 - u) ** 2 + 2 * c1 * u * (1 - u) + e * u ** 2
    lock(np.r_[p, q], w, w * th, .5, root=.45, shade=sh, n=46)
A = lambda t: part(t) + V(0, .02, .05)
for (t, via, tip_, w) in [
    (.02, V(-.52, .52, .88), (-.146, .030, .146), .031), (.07, V(-.66, .50, .74), (-.176, .012, .108), .032), (.12, V(-.80, .46, .58), (-.196, -.050, .078), .033),
    (.17, V(-.90, .40, .42), (-.203, -.115, .058), .030), (-.02, V(-.36, .58, .95), (-.120, .050, .156), .030), (-.03, V(-.20, .66, 1.0), (-.088, .072, .168), .030), (-.05, V(.0, .75, 1.0), (-.046, .094, .174), .026), (-.03, V(.42, .66, .86), (.128, .088, .146), .028), (.0, V(.50, .60, .82), (.146, .062, .138), .028),
    (.02, V(.62, .55, .72), (.160, .040, .130), .028), (.07, V(.76, .50, .58), (.186, -.018, .098), .030), (.12, V(.88, .42, .44), (.202, -.095, .066), .030)]:
    fringe(A(t), via, tip_, w)
for (t, via, tip_, w) in [(.03, V(-.60, .5, .86), (-.166, -.086, .112), .009), (.05, V(.72, .5, .68), (.178, -.100, .100), .009), (0, V(-.2, .7, .98), (-.075, .098, .172), .010), (.0, V(.5, .62, .84), (.128, .078, .150), .011)]:
    fringe(A(t), via, tip_, w, 1.045, .6)
# real three-strand braids
for s in (-1, 1):
    g = onhair(V(s * .90, -.84, -.12), 1.0); L = .36; N = 150; u = np.linspace(0, 1, N)
    cx = g + np.stack([s * (.070 * np.sin(u * 1.9) + .020 * u), -.012 - L * u, .060 * np.sin(u * 2.4) + .03 * u], 1)
    size = .031 * (1.06 - .36 * u) * np.clip(.62 + u * 5, 0, 1)
    for k in range(3):
        ph = 2 * np.pi * (u * 3.55 + k / 3.)
        c = cx + np.stack([np.sin(ph) * size * .98, np.zeros(N), np.sin(2 * ph) * size * .50], 1)
        nr = np.stack([np.sin(ph) * .35, np.full(N, .25), np.cos(2 * ph) * .3 + 1.0], 1)
        lock(c, list(size[::5] * 1.02), .030 * .70, 2.2, seg=22, ridges=4, n=110, normal=nr)
    e = cx[-1]
    for i in range(9):
        a = i / 9 * 6.28; r = .016
        lock([e + V(0, .012, 0), e + V(np.cos(a) * r, -.03, np.sin(a) * r), e + V(np.cos(a) * r * 1.5 + s * .006, -.066, np.sin(a) * r * 1.4), e + V(np.cos(a) * r * .35 + s * .022, -.108 - .014 * (i % 3), np.sin(a) * r * .4)], .0125, .009, 1, seg=14, ridges=3, root=.6, n=20)
    mesh('tie', lambda p, e=e: np.sqrt((np.hypot(p[:, 0] - e[0], p[:, 2] - e[2]) - .0225) ** 2 + ((p[:, 1] - e[1] - .002) * .75) ** 2) - .0085, e - .035, e + .035, .0025, '#ff6f9f', 1500, 'cloth', .2, HEAD)
# loose wisps
for i in range(10):
    s = -1 if i % 2 else 1; a = V(PX + s * .05, 1, .45 - .14 * i); lock(arc(a, V(s * (.95), .05 - .06 * i, .45 - .16 * i), .075 + .02 * (i % 3), 1.03, 12, V(s * .9, .8, .5 - .2 * i)), .0028, .0025, 0, seg=6, ridges=1, n=24)

# ---------- clothes ----------
HOOD, RIB = hexc('#ff9dbd'), hexc('#ff87ae')
SL = {}
SH = {1: V(.118, .952, -.006), -1: V(-.118, .956, -.006)}
SL[-1] = [SH[-1], V(-.172, .835, -.004), V(-.182, .752, .030), V(-.176, .690, .058)]       # relaxed arm
SL[1] = [SH[1], V(.196, .852, -.012), V(.158, .772, .062), V(.110, .752, .118)]             # hand to pocket strap
def folds(p, c, ax, amp, freq, fall):
    d = p - c; ax = ax / np.linalg.norm(ax); q = d @ ax; an = np.arctan2(d[:, 0], d[:, 2] + .15)
    return amp * np.sin(q * freq + 1.3 * np.sin(an * 2 + q * 20)) * np.exp(-(np.linalg.norm(d, axis=1) / fall) ** 2)
def torso(p):
    d = ell(p, V(0, .872, -.002), V(.128, .155, .098)); d = smin(d, box(p, V(0, .795, 0), (.128, .085, .094), .075), .05)
    for s in (-1, 1): d = smin(d, cap(p, V(0, .955, -.006), SH[s], .058, .050), .04)
    return d
def sleeve(p, s): a = SL[s]; return chain(p, a, [.049, .045, .045, .041], .025)
def hoodie(p):
    d = torso(p)
    for s in (-1, 1): d = smin(d, sleeve(p, s), .045)
    d = d + folds(p, V(0, .735, .06), V(.1, 1, 0), .0042, 95, .10) + folds(p, V(-.15, .80, .01), V(.3, 1, 0), .0045, 120, .07) + folds(p, V(.17, .80, .02), V(-.7, .5, .6), .0050, 120, .07) + folds(p, V(.095, .905, .06), V(1, .7, 0), .0032, 95, .06) + folds(p, V(-.095, .905, .06), V(-1, .7, 0), .0032, 95, .06)
    d = d - .006 * np.exp(-((p[:, 1] - .722) / .022) ** 2) * (np.abs(p[:, 0]) < .15)                                  # blouse over the hem
    pk = smax(np.abs(p[:, 0]) - (.086 - .55 * np.clip(p[:, 1] - .748, 0, 1)), np.abs(p[:, 1] - .768) - .036, .010)          # pocket
    pk = np.where(p[:, 2] > 0, pk, 1); d = d - .0060 * np.clip(-pk / .004, 0, 1)
    d = smax(d, ell(p, V(0, 1.085, .015), V(.066, .085, .066)) * -1, .012)
    return smax(d, .706 - p[:, 1], .008)
def heart(p):
    x = np.abs(p[:, 0] - .056) / .017; y = (p[:, 1] - .902) / .017; return (np.sqrt(x ** 2 + (1.15 * y - .62 * np.sqrt(x + 1e-6)) ** 2) - 1) * .013
def hoodc(v, n):
    c = np.tile(HOOD, (len(v), 1));
    pk = smax(np.abs(v[:, 0]) - (.086 - .55 * np.clip(v[:, 1] - .748, 0, 1)), np.abs(v[:, 1] - .768) - .036, .010); st = (np.abs(pk + .0075) < .0012) & (v[:, 2] > 0)
    c[st] = c[st] * .86
    return c
mesh('hoodie', hoodie, [-.26, .69, -.13], [.27, 1.03, .20], .0036, hoodc, 46000, 'cloth', .05)
mesh('patch', lambda p: smax(heart(p), np.abs(hoodie(p) - .001) - .0030, .0025), [.03, .87, .04], [.085, .93, .13], .0016, '#fff6ef', 3000, 'cloth', .1)
def ribbed(name, c, ax, ra, rb, h, n, col=RIB):       # knitted cuffs and hem
    ax = ax / np.linalg.norm(ax); e1 = np.cross(ax, [0, 0, 1.]); e1 /= np.linalg.norm(e1); e2 = np.cross(ax, e1)
    def f(p):
        d = p - c; q = d @ ax; x, z = d @ e1, d @ e2; an = np.arctan2(z / rb, x / ra); r = np.hypot(x / ra, z / rb)
        return smax((r - 1) * min(ra, rb) + .0018 * np.cos(an * n) + 2.2 * q ** 2 / h * .25, np.abs(q) - h, .008)
    R = max(ra, rb) + h + .01; mesh(name, f, c - R, c + R, .0034, lambda v, nn: np.tile(col, (len(v), 1)), 9000, 'cloth', .05)
ribbed('hem', V(0, .706, 0), V(0, 1, .0), .118, .088, .021, 58)
for s in (-1, 1):
    ax = SL[s][3] - SL[s][2]; ribbed('cuff', SL[s][3] + ax / np.linalg.norm(ax) * .010, ax, .037, .037, .017, 26)
# hood: thick folded collar and the bag behind
def hood(p):
    a = np.arctan2(p[:, 0], p[:, 2] + .012); r = np.hypot(p[:, 0] * .92, p[:, 2] + .012); f = (1 - np.cos(a)) / 2       # 0 front, 1 back
    yc = .972 + .052 * f ** .7; rc = .070 + .016 * f; w = .021 + .016 * f; hh = .024 + .016 * f
    d = np.sqrt(((r - rc) / w) ** 2 + ((p[:, 1] - yc - .55 * (r - rc)) / hh) ** 2); d = (d - 1) * np.minimum(w, hh)
    bag = ell(p, V(0, .965, -.098), V(.098, .066, .052)); d = smin(d, bag, .025)
    d = d + .0025 * np.sin(a * 5 + p[:, 1] * 60) * f
    return smax(d, -cap(p, V(0, .92, -.004), V(0, 1.15, -.004), .050), .010)
mesh('hood', hood, [-.15, .88, -.17], [.15, 1.08, .12], .0036, lambda v, n: np.tile(HOOD, (len(v), 1)), 18000, 'cloth', .05)
for s in (-1, 1):       # drawstrings
    u = np.linspace(0, 1, 16); pts = np.stack([s * (.026 + .008 * u + .003 * np.sin(u * 5)), .962 - .088 * u, np.zeros(16)], 1)
    z = np.full(16, .2); q = np.stack([pts[:, 0], pts[:, 1], z], 1)
    for _ in range(80): q[:, 2] -= np.clip(np.minimum(hoodie(q), hood(q)), -.02, .02) * .7
    q[:, 2] = gaussian_filter1d(q[:, 2] + .004, 1.5, mode='nearest'); ribbon('string', q, np.full(16, .0042), np.full(16, .0040), '#fff4ec', None, 'cloth')
    ribbon('string', [q[-1] + V(0, .004, 0), q[-1] - V(0, .006, 0), q[-1] - V(0, .016, 0)], [.0056, .006, .0052], [.0056, .006, .0052], '#ffd166', None, 'plain', .5)
# jeans
DEN = hexc('#5f86c4')
LEG = {-1: [V(-.062, .665, -.002), V(-.072, .385, .008), V(-.076, .135, -.006)], 1: [V(.062, .665, -.002), V(.082, .385, .022), V(.104, .135, .004)]}
def jeans(p):
    d = ell(p, V(0, .672, -.002), V(.110, .070, .088))
    for s in (-1, 1): d = smin(d, chain(p, LEG[s], [.062, .049, .047], .03), .018)
    for s in (-1, 1):
        k = LEG[s][1]; a = LEG[s][2]
        d = d + folds(p, k + V(0, -.012, .02), V(.15 * s, 1, 0), .0036, 110, .055) + folds(p, a + V(0, .055, 0), V(.1, 1, 0), .0048, 100, .055) + folds(p, V(s * .05, .60, .05), V(-s * .8, 1, 0), .0034, 90, .06)
    return smax(d, .138 - p[:, 1], .006)
def jeanc(v, n):
    c = np.tile(DEN, (len(v), 1)); fade = np.zeros(len(v))
    for s in (-1, 1): fade += .34 * np.exp(-(((v[:, 0] - LEG[s][1][0]) / .032) ** 2 + ((v[:, 1] - .47) / .13) ** 2)) * (v[:, 2] > 0)
    c = c * (1 - fade[:, None]) + hexc('#a9c6ee') * fade[:, None]
    for s in (-1, 1):
        cx = np.interp(v[:, 1], [LEG[s][2][1], LEG[s][1][1], LEG[s][0][1]], [LEG[s][2][0], LEG[s][1][0], LEG[s][0][0]]); cz = np.interp(v[:, 1], [LEG[s][2][1], LEG[s][1][1], LEG[s][0][1]], [LEG[s][2][2], LEG[s][1][2], LEG[s][0][2]])
        m = (np.abs(v[:, 2] - cz) < .0022) & ((v[:, 0] - cx) * s > 0); c[m] = c[m] * .80
    return c
mesh('jeans', jeans, [-.16, .12, -.11], [.18, .75, .11], .0040, jeanc, 34000, 'cloth', .04)
for s in (-1, 1):
    a = LEG[s][2]
    def cuff(p, a=a):
        d = p - a - V(0, .012, 0); r = np.hypot(d[:, 0], d[:, 2]); an = np.arctan2(d[:, 0], d[:, 2])
        return smax(np.abs(r - .0530 - .0012 * np.sin(an * 5)) - .0070, np.abs(d[:, 1]) - .027 - .0015 * np.sin(an * 3), .006)
    mesh('turnup', cuff, a - .085, a + .085, .0036, lambda v, n: np.tile(hexc('#b9d2f2'), (len(v), 1)) * np.where(np.abs(np.abs(v[:, 1] - a[1] - .012) - .021) < .0014, .86, 1)[:, None], 9000, 'cloth', .04)
# shoes
for s in (-1, 1):
    a = LEG[s][2]; R = rot([0, 1, 0], 10 if s < 0 else 24); M = (R, V(a[0], 0, a[2] + .012))
    foot = lambda p: smin(ell(p, V(0, .046, .058), V(.047, .040, .066)), smin(ell(p, V(0, .056, -.018), V(.041, .052, .050)), cap(p, V(0, .06, -.018), V(0, .125, -.020), .039, .040), .02), .035)
    outline = lambda p, g=0: smin(ell(p * V(1, 0, 1), V(0, 0, .056), V(.053 + g, 1, .072 + g)), ell(p * V(1, 0, 1), V(0, 0, -.022), V(.044 + g, 1, .050 + g)), .04)
    def upper(p): return smax(smax(foot(p), .018 - p[:, 1], .004), p[:, 1] - .118 + .25 * (p[:, 2] + .02), .006)
    def upc(v, n):
        c = np.tile(hexc('#ff7fa9'), (len(v), 1)); toe = (v[:, 2] > .088); c[toe] = hexc('#fff8f2'); c[np.abs(v[:, 2] - .088) < .0022] = hexc('#e8628f')
        tong = (np.abs(v[:, 0]) < .016) & (v[:, 2] > .005) & (v[:, 2] < .086) & (v[:, 1] > .05); c[tong] = hexc('#fff1f3')
        return c
    mesh('shoe', upper, [-.07, .0, -.09], [.07, .15, .145], .0022, upc, 36000, 'cloth', .12, M)
    sole = lambda p: smax(outline(p), np.abs(p[:, 1] - .0155) - .0155, .008) - .0
    mesh('sole', sole, [-.075, -.01, -.095], [.075, .045, .145], .0022, lambda v, n: np.where((np.abs(v[:, 1] - .020) < .0030)[:, None], hexc('#ff7fa9'), hexc('#fffaf5')), 30000, 'plain', .15, M)
    for i in range(4):
        z = .024 + i * .017; x = np.linspace(-.022, .022, 9); q = np.stack([x, np.full(9, .16), np.full(9, z)], 1)
        for _ in range(60): q[:, 1] -= np.clip(foot(q), -.02, .02) * .7
        q[:, 1] += .0025; ribbon('lace', q, np.full(9, .0036), np.full(9, .0030), '#ffffff', M, 'cloth')
    if True:
        for sg in (-1, 1):
            u = np.linspace(0, 2 * np.pi, 16); b = np.stack([sg * (.011 - .011 * np.cos(u)), .094 + .006 * np.sin(u) - .002 * np.abs(np.cos(u)), .030 + .006 * np.sin(u)], 1); ribbon('lace', b, np.full(16, .0026), np.full(16, .0026), '#ffffff', M, 'cloth')
# hands
NAIL = '#ff6f9f'
def hand(s, wrist, d, palmn, curl):
    d = d / np.linalg.norm(d); palmn = palmn - (palmn @ d) * d; palmn /= np.linalg.norm(palmn); side = np.cross(d, palmn)   # side points to the thumb
    tips = []; segs = []
    for i in range(4):
        o = (1.5 - i) * .0128; L = [.034, .038, .036, .029][i]; b = wrist + d * .048 + side * o + palmn * .001; c1 = curl + i * .06
        m = b + (d * np.cos(c1) + palmn * np.sin(c1) + side * (1.5 - i) * .06) * L * .55; t = m + (d * np.cos(c1 * 2.1) + palmn * np.sin(c1 * 2.1)) * L * .55
        segs.append([b, m, t]); tips.append((t, (d * np.cos(c1 * 2.1) + palmn * np.sin(c1 * 2.1)), -palmn * np.cos(c1 * 2.1) + d * np.sin(c1 * 2.1)))
    tb = wrist + d * .018 + side * .016; tm = tb + (side * .8 + d * .62 + palmn * .25) * .024; tt = tm + (side * .30 + d * .92 + palmn * .25) * .022
    P1, P2 = wrist + d * .020, wrist + d * .042; B = np.stack([side, d, palmn], 1)
    def f(p):
        q = (p - (P1 + P2) / 2) @ B; r = ell(q, V(0, 0, 0), V(.0275, .031, .0150)); r = smin(r, cap(p, wrist - d * .035, wrist + d * .008, .0215, .0205), .016)
        for g in segs: r = smin(r, smin(cap(p, g[0], g[1], .0078, .0074), cap(p, g[1], g[2], .0074, .0068), .003), .0050)
        return smin(r, smin(cap(p, tb, tm, .0105, .0085), cap(p, tm, tt, .0085, .0072), .004), .010)
    def col(v, n):
        c = np.tile(SKIN, (len(v), 1))
        for g in segs + [[tb, tm, tt]]: w = .35 * np.exp(-(np.linalg.norm(v - g[2], axis=1) / .012) ** 2)[:, None]; c = c * (1 - w) + BLUSH * w
        return c
    lo, hi = wrist - .1, wrist + .12; mesh('hand', f, lo, hi, .0022 if False else .0026, col, 14000, 'skin', .15)
    for t, dd, up in tips + [(tt, side * .3 + d * .92, -palmn * .9 + side * .3)]:
        dd = dd / np.linalg.norm(dd); up = up - (up @ dd) * dd; up /= np.linalg.norm(up); sd = np.cross(dd, up); B2 = np.stack([sd, dd, up], 1); cc = t + dd * .0022 + up * .0050
        mesh('nail', lambda p: ell((p - cc) @ B2, V(0, 0, 0), V(.0050, .0070, .0026)), cc - .011, cc + .011, .0012, NAIL, 400, 'plain', .9)
for s in (-1, 1):
    ax = SL[s][3] - SL[s][2]; ax /= np.linalg.norm(ax); w = SL[s][3] + ax * .030
    if s < 0: hand(s, w, V(.02, -1, .30), V(1, 0, .10), .30)
    else: hand(s, w, V(-.80, -.02, .42), V(-.40, -.1, -1), .34)
# clips
for y, z, col in ((.062, 0, '#ffd166'), (.038, 0, '#8fd3ff')):
    p = onhair(V(.66, (y - .056) / .186 + .34, .74), 1.115); d = V(.30, -.55, -.42); d /= np.linalg.norm(d)
    ribbon('clip', [p - d * .020, p - d * .010, p, p + d * .010, p + d * .020], [.003, .0065, .0072, .0065, .003], [.003, .0042, .0045, .0042, .003], col, HEAD, 'plain', .8)

# ---------- eyeballs ----------
th, ph = np.meshgrid(np.linspace(0, np.pi, 60), np.linspace(0, 2 * np.pi, 90), indexing='ij')
S = np.stack([np.sin(th) * np.sin(ph), np.sin(th) * np.cos(ph), np.cos(th)], -1).reshape(-1, 3)
i, j = np.meshgrid(np.arange(59), np.arange(89), indexing='ij'); I = i * 90 + j
F = np.concatenate([np.stack([I, I + 90, I + 1], -1).reshape(-1, 3), np.stack([I + 1, I + 90, I + 91], -1).reshape(-1, 3)])
for s in (-1, 1):
    v = V(EC[0] * s, EC[1], EC[2]) + S * ER; n = S / ER; n /= np.linalg.norm(n, axis=1)[:, None]
    f = F if ((np.cross(v[F[:, 1]] - v[F[:, 0]], v[F[:, 2]] - v[F[:, 0]])) * n[F[:, 0]]).sum() > 0 else F[:, ::-1]
    uv = np.stack([(S[:, 0] * ER[0] + s * .0035) / .084 + .5, (S[:, 1] * ER[1] - .0010) / .084 + .5, np.zeros(len(S))], 1)       # eye picture position
    PARTS.append(dict(name='eye', v=v @ HR.T + HC, n=n @ HR.T / HS, t=f, c=np.ones((len(v), 3)), kind='eye', gloss=1, tan=uv))

# shorter legs, for cuter proportions
for p in PARTS:
    y = p['v'][:, 1]; p['v'][:, 1] = np.where(y > .66, y - .065, np.where(y > .15, .15 + (y - .15) * (.445 / .51), y))
# ---------- soft baked shading ----------
allv = np.concatenate([p['v'] for p in PARTS]); off = np.cumsum([0] + [len(p['v']) for p in PARTS]); allt = np.concatenate([p['t'] + o for p, o in zip(PARTS, off)])
tm = trimesh.Trimesh(allv, allt, process=False); R = trimesh.ray.ray_pyembree.RayMeshIntersector(tm)
nr = np.concatenate([p['n'] for p in PARTS]); K = 72
g = np.arange(K) + .5; phi = np.pi * (1 + 5 ** .5) * g; zz = np.sqrt(1 - g / K); rr = np.sqrt(g / K); loc = np.stack([np.cos(phi) * rr, np.sin(phi) * rr, zz], 1)
up = np.where(np.abs(nr[:, 1:2]) < .9, [[0, 1., 0]], [[1., 0, 0]]); t1 = np.cross(up, nr); t1 /= np.linalg.norm(t1, axis=1)[:, None]; t2 = np.cross(nr, t1); occ = np.zeros(len(allv)); o0 = allv + nr * .0022
for l in loc:
    d = t1 * l[0] + t2 * l[1] + nr * l[2]; loc_, ri, _ = R.intersects_location(o0, d, multiple_hits=False); dist = np.linalg.norm(loc_ - o0[ri], axis=1); occ[ri] += np.exp(-dist / .11)
ao = 1 - occ / K
sun = V(-.42, .78, .62); sun /= np.linalg.norm(sun); sh = np.zeros(len(allv)); NS = 20
for q in range(NS):
    d = sun + rng.normal(0, .13, 3); d /= np.linalg.norm(d); sh += ~R.intersects_any(allv + nr * .004, np.tile(d, (len(allv), 1)))
sh /= NS
for i, p in enumerate(PARTS):
    if p['name'] == 'head':
        q = mir((p['v'] - HC) @ np.linalg.inv(HR).T); k = (opening(q) < .0025) & (skull(q) < -.0015) & (q[:, 2] > .05); ao[off[i]:off[i + 1]][k] = .85; sh[off[i]:off[i + 1]][k] = .9

for i, p in enumerate(PARTS):
    if 'smooth' not in p: continue
    n = len(p['v']); e = trimesh.Trimesh(p['v'], p['t'], process=False).edges_unique
    from scipy.sparse import coo_matrix
    W = coo_matrix((np.ones(2 * len(e)), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), (n, n)).tocsr(); dg = np.asarray(W.sum(1)).ravel() + 1e-9
    for A in (ao, sh):
        x = A[off[i]:off[i + 1]]
        for _ in range(10 if p['name'] == 'head' else 5): x = .4 * x + .6 * (W @ x) / dg
        A[off[i]:off[i + 1]] = x
meta = []; buf = bytearray()
order = ['skin', 'cloth', 'plain', 'hair', 'eye']
for kind in order:
    ids = [i for i, p in enumerate(PARTS) if p['kind'] == kind]; vs, ns, cs, ts, tg, ex = [], [], [], [], [], []; o = 0
    for i in ids:
        p = PARTS[i]; n = len(p['v']); vs.append(p['v']); ns.append(p['n']); cs.append(p['c']); ts.append(p['t'] + o); tg.append(p['tan']); ex.append(np.stack([ao[off[i]:off[i + 1]], sh[off[i]:off[i + 1]], np.full(n, p['gloss'])], 1)); o += n
    e = {'kind': kind}
    for k, arr, dt in (('position', vs, 'f4'), ('normal', ns, 'f4'), ('color', cs, 'f4'), ('extra', ex, 'f4'), ('tan', tg, 'f4'), ('index', ts, 'u4')):
        b = np.concatenate(arr).astype('<' + dt).tobytes(); e[k] = [len(buf), len(b)]; buf += b
    e['tris'] = int(sum(map(len, ts))); meta.append(e)
open(OUT + '/girl.bin', 'wb').write(buf); json.dump(meta, open(OUT + '/girl.json', 'w')); print([(m['kind'], m['tris']) for m in meta], len(buf) // 1000, 'KB')
