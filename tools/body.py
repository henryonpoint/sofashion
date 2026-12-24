"""Sculpts the head and body from soft blended volumes, and writes them small enough for a phone. Run before hair.py.
Everything is made here from maths; no outside art is used."""
import json, sys, numpy as np, trimesh, fast_simplification as fs
from skimage.measure import marching_cubes
from scipy.ndimage import gaussian_filter1d
V = lambda *a: np.array(a, float)
hexc = lambda h: np.array([int(h[i:i+2], 16) for i in (1, 3, 5)]) / 255.
rng = np.random.default_rng(4)
OUT = 'public/girl'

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
HS = .96; HR = rot([0, 0, 1], -5) @ rot([1, 0, 0], 2) @ rot([0, 1, 0], 6) * HS; HC = V(.004, 1.416, .004)
HEAD = (HR, HC)
toHead = lambda p: (p - HC) @ HR

# ---------- head ----------
SKIN, BLUSH, LIP = hexc('#fbcdb0'), hexc('#f58f86'), hexc('#e6737f')
EC, ER = V(.077, -.030, .098), V(.0465, .0445, .0400)
def mir(p): q = p.copy(); q[:, 0] = np.abs(q[:, 0]); return q
def skull(p):
    q = mir(p)
    d = ell(p, V(0, .055, -.012), V(.172, .168, .172))
    d = smin(d, ell(p, V(0, -.068, .012), V(.154, .128, .137)), .06)
    d = smin(d, ell(q, V(.071, -.090, .078), V(.061, .047, .052)), .05)
    d = smin(d, ell(p, V(0, -.175, .072), V(.031, .021, .032)), .06)
    return d
def headf(p):
    q = mir(p); d = skull(p)
    d = smin(d, ell(q, EC, V(.0500, .0470, .0425)), .018)
    d = smin(d, cap(p, V(0, -.042, .133), V(0, -.076, .145), .007, .008), .027)
    d = smin(d, ell(p, V(0, -.085, .156), V(.0165, .0138, .0155)), .012)
    # soft lips: a gentle swelling, the colour is painted on
    x2 = (p[:, 0] / .050) ** 2; yl = p[:, 1] + .122; fz = np.clip((p[:, 2] - .05) / .03, 0, 1) * np.clip(1 - x2, 0, 1)
    d = d - fz * (.0026 * np.exp(-((yl + .0290 * (1 - x2)) / .0075) ** 2) + .0018 * np.exp(-((yl + .0090 * (1 - x2) - .0030) / .0060) ** 2))
    d = smin(d, chain(p, [V(0, -.13, -.012), V(0, -.27, -.020), V(0, -.40, -.024)], [.040, .039, .046]), .03)       # neck
    return smin(d, earf(q), .007)
def earuv(q):
    e = q - V(.178, -.040, -.008); a = .20; v = e[:, 1] * np.cos(a) + e[:, 2] * np.sin(a); u = e[:, 2] * np.cos(a) - e[:, 1] * np.sin(a) * .4; x = e[:, 0] + u * .30
    return x, v, u, np.sqrt((v / .041) ** 2 + (u / (.031 * (1 + .18 * np.clip(v / .043, -1, 1)))) ** 2) + 1e-6
def earf(q):
    """A real little ear: a thin leaf with a rolled rim, an inner fold, a hollow and a soft lobe."""
    x, v, u, r = earuv(q); T = lambda c, X, t: np.sqrt(((r - c) * .034) ** 2 + (x - X) ** 2) - t
    d = smax((r - .93) * .030, np.abs(x + .006) - .0055, .003); lower = np.clip((-v - .010) / .016, 0, 1) * np.clip((u + .012) / .012, 0, 1)
    d = smin(d, T(.83, .0045, .0070 - .0075 * lower), .003); d = smin(d, T(.42, .0010, .0052 - .0070 * np.clip((u + .002) / .010, 0, 1)), .003)
    P = np.stack([x, v, u], 1); d = smax(d, -ell(P, V(.0055, -.003, .004), V(.0110, .0130, .0095)), .003)
    d = smin(d, ell(P, V(.000, -.031, .001), V(.0085, .0115, .0125)), .006); return smin(d, ell(P, V(.002, -.009, .0190), V(.0065, .0075, .0055)), .004)
def headc(v, n):
    q = mir(v); near = (np.abs(q[:, 0] - .185) < .03) * (np.abs(q[:, 1] + .045) < .05) * (v[:, 2] < .03); w = (.36 * near)[:, None]; x, a, b, r = earuv(q)
    bump = lambda c, s: np.exp(-((r - c) / s) ** 2); dark = near * (x > -.004) * (a > -.022) * (.42 * bump(.62, .10) + .55 * np.clip(1 - r / .36, 0, 1) ** .5)
    return (SKIN * (1 - w) + BLUSH * w) * (1 - dark[:, None] * V(.45, .75, .75))
mesh('head', headf, [-.215, -.38, -.20], [.215, .245, .215], .0026, headc, 24000, 'skin', .22, HEAD)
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
    d = ell(p, V(0, .872, -.002), V(.122, .155, .094)); d = smin(d, box(p, V(0, .795, 0), (.118, .085, .088), .072), .05)
    for s in (-1, 1): d = smin(d, cap(p, V(0, .955, -.006), SH[s], .054, .045), .04)
    return d
def sleeve(p, s): a = SL[s]; return chain(p, a, [.045, .040, .038, .035], .025)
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
mesh('hoodie', hoodie, [-.26, .69, -.13], [.27, 1.03, .20], .0036, hoodc, 9500, 'cloth', .05)
mesh('patch', lambda p: smax(heart(p), np.abs(hoodie(p) - .001) - .0030, .0025), [.03, .87, .04], [.085, .93, .13], .0016, '#fff6ef', 900, 'cloth', .1)
def ribbed(name, c, ax, ra, rb, h, n, col=RIB):       # knitted cuffs and hem
    ax = ax / np.linalg.norm(ax); e1 = np.cross(ax, [0, 0, 1.]); e1 /= np.linalg.norm(e1); e2 = np.cross(ax, e1)
    def f(p):
        d = p - c; q = d @ ax; x, z = d @ e1, d @ e2; an = np.arctan2(z / rb, x / ra); r = np.hypot(x / ra, z / rb)
        return smax((r - 1) * min(ra, rb) + .0018 * np.cos(an * n) + 2.2 * q ** 2 / h * .25, np.abs(q) - h, .008)
    R = max(ra, rb) + h + .01; mesh(name, f, c - R, c + R, .0034, lambda v, nn: np.tile(col, (len(v), 1)), 3600, 'cloth', .05)
ribbed('hem', V(0, .706, 0), V(0, 1, .0), .110, .083, .021, 58)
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
mesh('hood', hood, [-.15, .88, -.17], [.15, 1.08, .12], .0036, lambda v, n: np.tile(HOOD, (len(v), 1)), 3400, 'cloth', .05)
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
    d = ell(p, V(0, .672, -.002), V(.113, .072, .088))
    for s in (-1, 1): d = smin(d, chain(p, LEG[s], [.066, .048, .042], .035), .018)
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
mesh('jeans', jeans, [-.16, .12, -.11], [.18, .75, .11], .0040, jeanc, 6500, 'cloth', .04)
for s in (-1, 1):
    a = LEG[s][2]
    def cuff(p, a=a):
        d = p - a - V(0, .012, 0); r = np.hypot(d[:, 0], d[:, 2]); an = np.arctan2(d[:, 0], d[:, 2])
        return smax(np.abs(r - .0480 - .0012 * np.sin(an * 5)) - .0070, np.abs(d[:, 1]) - .027 - .0015 * np.sin(an * 3), .006)
    mesh('turnup', cuff, a - .085, a + .085, .0036, lambda v, n: np.tile(hexc('#b9d2f2'), (len(v), 1)) * np.where(np.abs(np.abs(v[:, 1] - a[1] - .012) - .021) < .0014, .86, 1)[:, None], 1500, 'cloth', .04)
# shoes
for s in (-1, 1):
    a = LEG[s][2]; R = rot([0, 1, 0], 10 if s < 0 else 24); M = (R * .97, V(a[0], 0, a[2] + .012))
    foot = lambda p: smin(ell(p, V(0, .046, .058), V(.047, .040, .066)), smin(ell(p, V(0, .056, -.018), V(.041, .052, .050)), cap(p, V(0, .06, -.018), V(0, .125, -.020), .039, .040), .02), .035)
    outline = lambda p, g=0: smin(ell(p * V(1, 0, 1), V(0, 0, .056), V(.053 + g, 1, .072 + g)), ell(p * V(1, 0, 1), V(0, 0, -.022), V(.044 + g, 1, .050 + g)), .04)
    def upper(p): return smax(smax(foot(p), .018 - p[:, 1], .004), p[:, 1] - .118 + .25 * (p[:, 2] + .02), .006)
    def upc(v, n):
        c = np.tile(hexc('#ff7fa9'), (len(v), 1)); toe = (v[:, 2] > .088); c[toe] = hexc('#fff8f2'); c[np.abs(v[:, 2] - .088) < .0022] = hexc('#e8628f')
        tong = (np.abs(v[:, 0]) < .016) & (v[:, 2] > .005) & (v[:, 2] < .086) & (v[:, 1] > .05); c[tong] = hexc('#fff1f3')
        return c
    mesh('shoe', upper, [-.07, .0, -.09], [.07, .15, .145], .0022, upc, 7000, 'cloth', .12, M)
    sole = lambda p: smax(outline(p), np.abs(p[:, 1] - .0155) - .0155, .008) - .0
    mesh('sole', sole, [-.075, -.01, -.095], [.075, .045, .145], .0022, lambda v, n: np.where((np.abs(v[:, 1] - .020) < .0030)[:, None], hexc('#ff7fa9'), hexc('#fffaf5')), 4500, 'plain', .15, M)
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
    lo, hi = wrist - .1, wrist + .12; mesh('hand', f, lo, hi, .0022 if False else .0026, col, 4200, 'skin', .15)
    for t, dd, up in tips + [(tt, side * .3 + d * .92, -palmn * .9 + side * .3)]:
        dd = dd / np.linalg.norm(dd); up = up - (up @ dd) * dd; up /= np.linalg.norm(up); sd = np.cross(dd, up); B2 = np.stack([sd, dd, up], 1); cc = t + dd * .0022 + up * .0050
        mesh('nail', lambda p: ell((p - cc) @ B2, V(0, 0, 0), V(.0050, .0070, .0026)), cc - .011, cc + .011, .0012, NAIL, 120, 'plain', .9)
for s in (-1, 1):
    ax = SL[s][3] - SL[s][2]; ax /= np.linalg.norm(ax); w = SL[s][3] + ax * .030
    if s < 0: hand(s, w, V(.02, -1, .30), V(1, 0, .10), .30)
    else: hand(s, w, V(-.80, -.02, .42), V(-.40, -.1, -1), .34)

# Grown-up proportions: long legs and a longer body. Hands, cuffs, shoes and trims move without being stretched.
LEGK, TORK = 1.24, 1.10
grow = lambda y: np.where(y > .66, .15 + .51 * LEGK + (y - .66) * TORK, np.where(y > .15, .15 + (y - .15) * LEGK, y))
slope = lambda y: np.where(y > .66, TORK, np.where(y > .15, LEGK, 1.))
for p in PARTS:
    n = p['name']; v = p['v']; y = v[:, 1].copy()
    if n == 'head': continue
    if n in ('hand', 'nail', 'cuff'):
        s = -1 if v[:, 0].mean() < 0 else 1; w = SL[s][3][1]; v[:, 1] = y + grow(w) - w
    elif n in ('turnup', 'hem', 'hood'): m = {'turnup': .147, 'hem': .706, 'hood': .965}[n]; v[:, 1] = y + grow(m) - m
    elif n in ('shoe', 'sole', 'lace'): pass
    else:
        v[:, 1] = grow(y); p['n'][:, 1] /= slope(y); p['n'] /= np.linalg.norm(p['n'], axis=1)[:, None] + 1e-9
# Simple solid shapes the hair must fall around: (kind, a, b, radius).
gp = lambda q: V(q[0], float(grow(q[1])), q[2])
SOLID = [('ell', gp(V(0, .872, -.002)), V(.136, .200, .106)), ('ell', gp(V(0, .972, -.090)), V(.108, .090, .066)), ('ell', gp(V(0, .975, .004)), V(.102, .052, .100))]
for s in (-1, 1): SOLID += [('cap', gp(V(0, .955, -.006)), gp(SH[s]), .066), ('cap', gp(SH[s]), gp(SL[s][1]), .060), ('cap', gp(SL[s][1]), gp(SL[s][2]), .056)]
# ---------- write ----------
import os, pickle; os.makedirs(OUT, exist_ok=True)
REF = dict(skin='#fbcdb0', top='#ff9dbd', bottom='#5f86c4', shoes='#ff7fa9', white='#fff8f2', gold='#ffd166', nails='#ff6f9f'); SLOTS = list(REF)
def slots(p):
    n = p['name']; c = p['c']; f = {'hand': 'skin', 'hoodie': 'top', 'hem': 'top', 'cuff': 'top', 'hood': 'top', 'patch': 'white', 'jeans': 'bottom', 'turnup': 'bottom', 'shoe': 'shoes', 'sole': 'shoes', 'lace': 'white', 'nail': 'nails'}.get(n)
    if n == 'string': f = 'white' if c[0, 2] > .7 else 'gold'
    s = np.full(len(c), SLOTS.index(f))
    if n in ('shoe', 'sole'): s[c.min(1) > .9] = SLOTS.index('white')
    ref = np.array([hexc(REF[k]) for k in SLOTS])[s]; return s, np.clip(c / ref, 0, 1.99)
def q16(v, lo, hi): return np.round((v - lo) / (hi - lo) * 65535).clip(0, 65535).astype('<u2')
def pack(parts, path, meta):
    v = np.concatenate([p['v'] for p in parts]); n = np.concatenate([p['n'] for p in parts]); o = np.cumsum([0] + [len(p['v']) for p in parts])
    t = np.concatenate([p['t'] + k for p, k in zip(parts, o)]); lo, hi = v.min(0), v.max(0); assert len(v) < 65536
    sl = [slots(p) if p['name'] != 'head' else (np.zeros(len(p['v']), int), np.clip(p['c'] / SKIN, 0, 1.99)) for p in parts]
    B = [('pos', q16(v, lo, hi)), ('index', t.astype('<u2')), ('nrm', np.round(n * 127).astype('i1')), ('tint', np.round(np.concatenate([x[1] for x in sl]) * 127.5).astype('u1')), ('slot', np.concatenate([x[0] for x in sl]).astype('u1')), ('gloss', np.concatenate([np.full(len(p['v']), p['gloss'] * 255) for p in parts]).astype('u1'))]
    buf = bytearray(); d = dict(lo=lo.tolist(), hi=hi.tolist(), n=len(v))
    for k, a in B:
        buf += b'\0' * (-len(buf) % 4); d[k] = [len(buf), a.size]; buf += a.tobytes()
    open(path, 'wb').write(buf); meta[os.path.basename(path)[:-4]] = d; print(path, len(v), len(t), len(buf) // 1000, 'KB')
meta = dict(slots=SLOTS)
head = [p for p in PARTS if p['name'] == 'head'][0]; body = [p for p in PARTS if p['name'] != 'head']
hw = dict(head); loc = dict(head); loc['v'] = (head['v'] - HC) @ np.linalg.inv(HR).T; loc['n'] = head['n'] @ HR / HS
pack([loc], OUT + '/head.bin', meta); pack(body, OUT + '/body.bin', meta)
meta['pose'] = dict(center=HC.tolist(), scale=HS); json.dump(meta, open(OUT + '/girl.json', 'w'))
os.makedirs('/tmp/girl', exist_ok=True); pickle.dump(dict(head=head, body=body, HR=HR, HC=HC, HS=HS, SOLID=SOLID), open('/tmp/girl/body.pkl', 'wb'))
