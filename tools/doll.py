"""The walking doll: sculpts her body in a resting pose (arms slightly out), works out how it bends, and writes it small.
Also holds the sculpting tools shared with clothes.py. Run after body.py and hair.py:  python3 tools/doll.py, then again with FINE=1 for the close-up set.
Only her left half (x >= 0) is stored; the game mirrors it. Everything is made here from maths."""
import glob, json, os, sys, numpy as np, trimesh, fast_simplification as fs
from skimage.measure import marching_cubes
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter1d
from scipy.interpolate import CubicSpline
from scipy.sparse import coo_matrix
FINE = os.environ.get('FINE') == '1'       # the detailed set for the creator and photos: the same shapes on a finer grid
OUT = 'public/doll/fine' if FINE else 'public/doll'; NPZ = '/tmp/girl/dollf' if FINE else '/tmp/girl/doll'
V = lambda *a: np.array(a, float)
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
unit = lambda d: np.array(d, float) / (np.linalg.norm(d, axis=-1, keepdims=True) + 1e-9)

# ---------- volumes ----------
def smin(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
def smax(a, b, k): return -smin(-a, -b, k)
def ell(p, c, r):
    q = (p - c) / r; k0 = np.linalg.norm(q, axis=1); k1 = np.linalg.norm(q / r, axis=1) + 1e-9; return k0 * (k0 - 1) / k1
def cap(p, a, b, ra, rb=None):
    rb = ra if rb is None else rb; ab = b - a; t = np.clip(((p - a) @ ab) / (ab @ ab), 0, 1); return np.linalg.norm(p - a - t[:, None] * ab, axis=1) - (ra + (rb - ra) * t)
def box(p, c, half, r): q = np.abs(p - c) - (np.array(half) - r); return np.linalg.norm(np.maximum(q, 0), axis=1) + np.minimum(q.max(1), 0) - r
def chain(p, pts, rs, k=.02):
    d = cap(p, pts[0], pts[1], rs[0], rs[1])
    for i in range(1, len(pts) - 1): d = smin(d, cap(p, pts[i], pts[i + 1], rs[i], rs[i + 1]), k)
    return d
def torus(p, c, ax, R, r, sy=1.):
    d = p - c; ax = unit(ax); q = d @ ax; rr = np.linalg.norm(d - q[:, None] * ax, axis=1); return np.hypot(rr - R, q / sy) - r
def rot(ax, deg): return trimesh.transformations.rotation_matrix(np.radians(deg), ax)[:3, :3]
def mir(p): q = p.copy(); q[:, 0] = np.abs(q[:, 0]); return q
def prof(y, P):
    """Smooth in-between values of a list of (height, a, b, …), lowest first."""
    P = np.array(P, float); P = P[np.argsort(P[:, 0])]; t = np.interp(y, P[:, 0], np.arange(len(P))); i = np.clip(t.astype(int), 0, len(P) - 2); f = t - i; f = (f * f * (3 - 2 * f) * .5 + f * .5)[:, None]
    return P[i, 1:] * (1 - f) + P[i + 1, 1:] * f
def tube(p, P, n=2.25):
    """An upright body-shaped tube. P: (height, half width, half depth, forwards)."""
    q = prof(p[:, 1], P); x = np.abs(p[:, 0]) / q[:, 0]; z = np.abs(p[:, 2] - q[:, 2]) / q[:, 1]; r = (x ** n + z ** n) ** (1 / n); g = np.sqrt((x / q[:, 0]) ** 2 + (z / q[:, 1]) ** 2) / (np.hypot(x, z) + 1e-6) + 1e-6
    return (r - 1) / np.maximum(g, 1 / np.maximum(q[:, 0], q[:, 1]))

# ---------- skeleton (her left side; the other is its mirror) ----------
ARM = unit(V(np.sin(np.radians(40)), -np.cos(np.radians(40)), 0)); ARMIN = V(ARM[1], -ARM[0], 0)      # along the arm, and towards her body
SH = V(.120, .925, -.006); LU, LF = .185, .185
EL, WR = SH + ARM * LU, SH + ARM * (LU + LF)
HIP, KN, AN = V(.078, .470, -.002), V(.090, .285, .006), V(.098, .090, -.006)
JOINTS = dict(hips=V(0, .50, 0), spine=V(0, .610, 0), chest=V(0, .740, 0), neck=V(0, .985, -.018), head=V(0, 1.09, -.014), clav=V(.040, .930, -.006), upper=SH, fore=EL, hand=WR, thigh=HIP, shin=KN, foot=AN)
BONES = ['hips', 'spine', 'chest', 'neck', 'head', 'clav', 'upper', 'fore', 'hand', 'thigh', 'shin', 'foot', 'thigh2', 'shin2']       # the last two: the other leg, for skirts
HS, HC = 1.2, V(0, 1.280, .004)
toHead = lambda p: (p - HC) / HS
FM = rot([0, 1, 0], 14); FC = V(.098, 0, -.004)       # feet point a little outwards
toFoot = lambda p: (p - FC) @ FM

# ---------- her body ----------
TORSO = [(.42, .104, .080, -.004), (.47, .117, .090, -.004), (.52, .121, .092, -.004), (.58, .113, .085, 0), (.65, .098, .075, .002), (.72, .096, .074, .002), (.79, .102, .080, .002), (.86, .108, .078, -.001), (.91, .104, .066, -.005), (.955, .074, .050, -.010), (1.0, .046, .044, -.016), (1.2, .044, .044, -.016)]
def torso(p): return smin(smax(tube(p, TORSO, 2.1), .462 - p[:, 1], .05), ell(mir(p), V(.040, .820, .038), V(.046, .046, .034)), .05)
along = lambda p: (mir(p) - SH) @ ARM
def armf(p, rs=((-.02, .047), (.06, .040), (.17, .0345), (.24, .034), (.37, .0265)), end=.385):
    q = mir(p); s = (q - SH) @ ARM; d = np.linalg.norm(q - SH - np.clip(s, -.0, 9)[:, None] * ARM, axis=1); return smax(d - prof(s, rs)[:, 0], s - end, .004)
# (height, half width, middle x, middle z): thigh, a small knee, a soft calf that sits a little back, a slim ankle
LEG = [(.02, .0255, .098, -.006), (.09, .0255, .098, -.006), (.13, .0290, .0975, -.008), (.185, .0365, .096, -.0105), (.225, .0375, .0945, -.0090), (.262, .0365, .0925, -.0010), (.290, .0378, .0905, .0050), (.325, .0420, .0885, .0045), (.38, .0500, .0845, .002), (.44, .0570, .0800, -.001), (.50, .0600, .0770, -.002)]
def legf(p, extra=0.):
    q = mir(p); g = prof(q[:, 1], LEG); return smax(smax(np.hypot(q[:, 0] - g[:, 1], q[:, 2] - g[:, 2]) - g[:, 0] - extra, q[:, 1] - .50, .02), .075 - q[:, 1], .01)
def footf(p):
    q = toFoot(mir(p)); d = smin(ell(q, V(0, .022, .066), V(.037, .026, .055)), ell(q, V(0, .034, -.018), V(.031, .034, .036)), .035); d = smin(d, chain(q, [V(0, .10, -.006), V(0, .045, -.004)], [.0275, .029], .02), .03)
    for i in range(5): d = smin(d, ell(q, V(-.0245 + .0125 * i, .012, .121 - .0022 * (i - .6) ** 2), V(.0066, .0078, .0125) * (1.25 if i == 0 else .95)), .0045)
    return smax(d, -q[:, 1], .006)
def bodyf(p):
    d = smin(torso(p), armf(p, end=.372) + .006 * ss(.350, .362, along(p)) * (mir(p)[:, 0] > .25), .035); d = smin(d, legf(p), .012); return smin(d, smax(footf(p), p[:, 1] - .16, .02), .018)
def handparts(curl=.30):
    d, palm = ARM, ARMIN; side = V(0, 0, 1.); w = WR; segs = []; tips = []
    for i in range(4):
        o = (1.5 - i) * .0128; L = [.034, .038, .036, .029][i]; b = w + d * .048 + side * o + palm * .001; c1 = curl + i * .05; m = b + (d * np.cos(c1) + palm * np.sin(c1) + side * (1.5 - i) * .06) * L * .55; e = d * np.cos(c1 * 2.1) + palm * np.sin(c1 * 2.1); t = m + e * L * .55
        segs.append([b, m, t]); tips.append((t, e, -palm * np.cos(c1 * 2.1) + d * np.sin(c1 * 2.1)))
    tb = w + d * .018 + side * .016; tm = tb + (side * .8 + d * .62 + palm * .25) * .024; tt = tm + (side * .30 + d * .92 + palm * .25) * .022; tips.append((tt, side * .3 + d * .92, -palm * .9 + side * .3)); return segs, (tb, tm, tt), tips
HK = 1.28; toHand = lambda p: WR + (p - WR) / HK
def handf(p):
    p = toHand(p); segs, (tb, tm, tt), _ = handparts(); d, palm = ARM, ARMIN; B = np.stack([V(0, 0, 1.), d, palm], 1); r = ell((p - WR - d * .031) @ B, V(0, 0, 0), V(.0275, .031, .0150)); r = smin(r, cap(p, WR - d * .030, WR + d * .008, .0205, .0205), .016)
    for g in segs: r = smin(r, smin(cap(p, g[0], g[1], .0078, .0074), cap(p, g[1], g[2], .0074, .0068), .003), .0050)
    return HK * smin(r, smin(cap(p, tb, tm, .0105, .0085), cap(p, tm, tt, .0085, .0072), .004), .010)
def handarm(p): s = (p - SH) @ ARM; return smax(smin(handf(p), armf(p), .0004 + .012 * ss(.350, .385, s)) + .006 * ss(.343, .331, s), .330 - s, .003)

# ---------- how things bend ----------
def weights(p, mode='body'):
    """How much each bone moves each point. Modes: body, skirt, coat (skirt with sleeves), long (a long coat, stiffer), or the name of one bone."""
    q = mir(p); W = np.zeros((len(p), len(BONES))); I = BONES.index
    if mode in BONES: W[:, I(mode)] = 1; return W
    y = q[:, 1]; s = (q - SH) @ ARM; perp = np.linalg.norm(q - SH - s[:, None] * ARM, axis=1); side = (q - SH) @ -ARMIN
    arm = ss(-.045, .055, s + .35 * side) * ss(-.040, .015, np.where(y < .93, side + np.clip(.9 * (s - .02), 0, .068) + .012, 1)) * (q[:, 0] > .055) * ss(.055, .10, q[:, 0])
    if mode == 'skirt': arm *= 0
    long = mode == 'long'
    if mode in ('coat', 'long'): mode = 'skirt'; sl = True
    else: sl = mode != 'skirt'
    clav = arm * (1 - ss(-.03, .07, s)) + (1 - arm) * .55 * ss(.86, .94, y) * ss(.035, .10, q[:, 0]) * sl * ss(1.0, .95, y)
    fore = ss(LU - .035, LU + .035, s); hand = ss(LU + LF - .030, LU + LF + .022, s)
    W[:, I('clav')] = clav; rest = arm * ss(-.03, .07, s)
    W[:, I('upper')] = rest * (1 - fore); W[:, I('fore')] = rest * fore * (1 - hand); W[:, I('hand')] = rest * fore * hand
    left = 1 - W.sum(1); head = ss(1.05, 1.12, y); neck = ss(.93, 1.01, y) * (1 - head); chest = ss(.67, .80, y); spine = ss(.54, .66, y)
    W[:, I('head')] = left * head; W[:, I('neck')] = left * neck; low = left * (1 - head - neck).clip(0); W[:, I('chest')] = low * chest; W[:, I('spine')] = low * (1 - chest) * spine; hip = low * (1 - chest) * (1 - spine)
    if mode == 'skirt':
        leg = ss(.54, .36, y); lr = ss(-.10, .10, q[:, 0]) if not long else ss(-.24, .24, q[:, 0]); knee = ss(.31, .19, y) * (.30 if long else .75); leg = leg * (.80 if long else 1)
        W[:, I('hips')] = hip * (1 - leg)
        for a, b, k in (('thigh', 'shin', lr), ('thigh2', 'shin2', 1 - lr)): W[:, I(a)] += hip * leg * k * (1 - knee); W[:, I(b)] += hip * leg * k * knee
    else:
        leg = ss(.525, .415, y + .22 * np.maximum(0, .07 - q[:, 0])); shin = ss(KN[1] + .045, KN[1] - .045, y); foot = ss(AN[1] + .035, AN[1] - .012, y)
        seam = .008 + .027 * ss(.385, .43, y); own = ss(-1, 1, q[:, 0] / seam); W[:, I('thigh2')] = hip * leg * (1 - own); leg = leg * own; hip2 = hip * (1 - leg) - W[:, I('thigh2')]      # both legs share the middle seam
        W[:, I('hips')] = hip2; W[:, I('thigh')] = hip * leg * (1 - shin); W[:, I('shin')] = hip * leg * shin * (1 - foot); W[:, I('foot')] = hip * leg * shin * foot
    return W / W.sum(1, keepdims=True)

# ---------- meshes ----------
def grad(f, p, e=.0012):
    g = np.stack([f(p + e * np.eye(3)[i]) - f(p - e * np.eye(3)[i]) for i in range(3)], 1); return g / (np.linalg.norm(g, axis=1)[:, None] + 1e-9)
def part(f, lo, hi, h, faces, half=True, tint=None, mode='body', zone=0, zone2=1, pat=0, gloss=.05, loose=0., detail=None, soft=0, lift=0, floor=0.):
    """Turns a volume into a small mesh. half: sculpt x >= 0 only and let the game mirror it. detail: a bumpier volume used only for the light."""
    lo, hi = np.array(lo, float), np.array(hi, float)
    if FINE: h *= .62; faces *= 3.4
    if half: lo[0] = -.024 - (-.024 % h)
    n = np.ceil((hi - lo) / h).astype(int) + 1; ax = [lo[i] + np.arange(n[i]) * h for i in range(3)]; P = np.stack(np.meshgrid(*ax, indexing='ij'), -1).reshape(-1, 3)
    d = np.concatenate([f(c) for c in np.array_split(P, max(1, len(P) // 300000))]).reshape(n)
    v, t, _, _ = marching_cubes(d, 0, spacing=(h,) * 3); v = v + lo; t = t[:, ::-1]
    if len(t) > faces: v, t = fs.simplify(v.astype(np.float32), t.astype(np.int32), target_count=int(faces)); v = v.astype(float)
    for _ in range(2): v = v - grad(f, v) * np.clip(f(v), -h, h)[:, None]
    edge = np.zeros(len(v), bool)
    if half:        # cut cleanly down the middle
        if v[:, 0].min() < 0: v, t, _ = trimesh.intersections.slice_faces_plane(v, t, V(1., 0, 0), V(0., 0, 0)); v = np.array(v); t = np.array(t); m = trimesh.Trimesh(v, t, process=True, merge_norm=True); m.update_faces(m.nondegenerate_faces()); m.remove_unreferenced_vertices(); v, t = np.array(m.vertices), np.array(m.faces)
        edge = v[:, 0] < 1e-5; v[edge, 0] = 0
    nr = grad(detail or f, v, .002 if detail is None else .0014); nr[edge, 0] = 0; nr = unit(nr); fn = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]])
    if (fn * nr[t[:, 0]]).sum() < 0: t = t[:, ::-1]
    if soft: nr = smooth(nr, t, soft)
    return dict(finish(v, nr, t, half, tint, mode, zone, zone2, pat, gloss, loose), lift=lift, floor=floor)
def smooth(x, t, n):
    m = len(x); e = np.r_[t[:, :2], t[:, 1:], t[:, ::2]]; W = coo_matrix((np.ones(2 * len(e)), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), (m, m)).tocsr(); dg = np.asarray(W.sum(1)).ravel() + 1e-9
    for _ in range(n): x = .4 * x + .6 * (W @ x) / (dg[:, None] if x.ndim > 1 else dg)
    return x
def finish(v, nr, t, half, tint=None, mode='body', zone=0, zone2=1, pat=0, gloss=.05, loose=0.):
    f = lambda k, dflt: np.full(len(v), dflt) if k is None else (np.asarray(k(v, nr), float) if callable(k) else np.full(len(v), float(k)))
    tn = f(tint, 1.)
    if mode in ('skirt', 'coat', 'long'): tn = tn * (1 - .55 * ss(.75, .97, -nr[:, 1]) * (v[:, 1] < .5))        # the shade inside a skirt
    return dict(v=v, n=nr, t=t, tint=tn, loose=f(loose, 0.), w=weights(v, mode) if isinstance(mode, str) else mode(v), half=half, zone=zone, zone2=zone2, pat=pat, gloss=gloss)
def ribbon(pts, w, th, seg=6, **kw):
    """A soft cord or strap along a path."""
    pts = np.array(pts, float); n = len(pts); w = np.broadcast_to(np.array(w, float), n); th = np.broadcast_to(np.array(th, float), n); up = kw.pop('up', None); half = kw.pop('half', False); closed = kw.pop('closed', False)
    if FINE and n > 2 and (up is None or callable(up) or np.ndim(up) == 1):
        x = np.arange(n + closed); y = np.linspace(0, n - 1 + closed, (n * 2) if closed else (n * 2 - 1), endpoint=not closed); wrap = (lambda a: np.concatenate([a, a[:1]])) if closed else (lambda a: a)
        pts = CubicSpline(x, wrap(pts), bc_type='periodic' if closed else 'natural')(y); w = np.interp(y, x, wrap(w)); th = np.interp(y, x, wrap(th)); n = len(pts); seg = round(seg * 1.7)
    T = np.gradient(pts, axis=0) if not closed else np.roll(pts, -1, 0) - np.roll(pts, 1, 0); T = unit(T); O = np.tile(V(0, 0, 1.), (n, 1)) if up is None else np.broadcast_to(np.array(up(pts) if callable(up) else up, float), (n, 3)); S = unit(np.cross(T, O)); O = np.cross(S, T); a = np.linspace(0, 2 * np.pi, seg, endpoint=False)
    ca, sa = np.cos(a), np.sin(a); v = (pts[:, None] + S[:, None] * (ca[None, :, None] * w[:, None, None]) + O[:, None] * (sa[None, :, None] * th[:, None, None])).reshape(-1, 3); nr = unit((S[:, None] * (ca[None, :, None] * th[:, None, None]) + O[:, None] * (sa[None, :, None] * w[:, None, None])).reshape(-1, 3))
    floor = kw.pop('floor', .55); m = n if closed else n - 1; i, j = np.meshgrid(np.arange(m), np.arange(seg), indexing='ij'); j2 = (j + 1) % seg; i2 = (i + 1) % n; t = np.concatenate([np.stack([i * seg + j, i * seg + j2, i2 * seg + j], -1).reshape(-1, 3), np.stack([i * seg + j2, i2 * seg + j2, i2 * seg + j], -1).reshape(-1, 3)])
    if not closed: t = np.r_[t, [[0, k + 1, k] for k in range(1, seg - 1)], [[(n - 1) * seg, (n - 1) * seg + k, (n - 1) * seg + k + 1] for k in range(1, seg - 1)]]
    fn = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]])
    if (fn * nr[t[:, 0]]).sum() < 0: t = t[:, ::-1]
    return dict(finish(v, nr, t, half, **kw), floor=floor)
def onto(f, q, axis=2, frm=.3, lift=.002, sign=-1):
    """Drop points onto a surface along one axis."""
    q = np.array(q, float); q[:, axis] = frm
    for _ in range(140): q[:, axis] += sign * np.clip(f(q), -.02, .02) * .7
    q[:, axis] -= sign * lift; return q

# ---------- soft shading ----------
def readhead():
    m = json.load(open('public/girl/girl.json'))['head']; b = open('public/girl/head.bin', 'rb').read(); lo, hi = V(*m['lo']), V(*m['hi'])
    v = np.frombuffer(b, '<u2', m['pos'][1], m['pos'][0]).reshape(-1, 3) / 65535. * (hi - lo) + lo; return v, np.frombuffer(b, '<u2', m['index'][1], m['index'][0]).reshape(-1, 3).astype(int)
def full(p):
    if not p['half']: return p['v'], p['n'], p['t']
    k = len(p['v']); M = V(-1, 1, 1); return np.r_[p['v'], p['v'] * M], np.r_[p['n'], p['n'] * M], np.r_[p['t'], p['t'][:, ::-1] + k]
def bake(parts, others, K=56, near=.11):
    """Dark in the folds and under the chin, and a soft shadow from the light at the upper left. Leaves ao, sh and sh2 (mirror side) on each part."""
    A = [full(p) for p in parts]; M = [(a[0], a[2]) for a in A] + others; o = np.cumsum([0] + [len(m[0]) for m in M]); tm = trimesh.Trimesh(np.concatenate([m[0] for m in M]), np.concatenate([m[1] + k for m, k in zip(M, o)]), process=False); R = trimesh.ray.ray_pyembree.RayMeshIntersector(tm)
    AV, AN = np.concatenate([a[0] for a in A]), np.concatenate([a[1] for a in A]); g = np.arange(K) + .5; phi = np.pi * (1 + 5 ** .5) * g; rr = np.sqrt(g / K); loc = np.stack([np.cos(phi) * rr, np.sin(phi) * rr, np.sqrt(1 - g / K)], 1)
    up = np.where(np.abs(AN[:, 1:2]) < .9, [[0, 1., 0]], [[1., 0, 0]]); t1 = unit(np.cross(up, AN)); t2 = np.cross(AN, t1); occ = np.zeros(len(AV)); o0 = AV + AN * .003
    for l in loc: L, ri, _ = R.intersects_location(o0, t1 * l[0] + t2 * l[1] + AN * l[2], multiple_hits=False); np.add.at(occ, ri, np.exp(-np.linalg.norm(L - o0[ri], axis=1) / near))
    ao = 1 - occ / K; rng = np.random.default_rng(1); sun = unit(V(-.42, .78, .62)); sh = np.zeros(len(AV)); N = 16
    for _ in range(N): sh += ~R.intersects_any(AV + AN * .006, np.tile(unit(sun + rng.normal(0, .16, 3)), (len(AV), 1)))
    sh /= N; k = 0
    for p, a in zip(parts, A):
        m = len(a[0]); x, y = smooth(ao[k:k + m], a[2], 2), smooth(sh[k:k + m], a[2], 2); k += m; n = len(p['v'])
        p['ao'], p['sh'], p['sh2'] = np.maximum((x[:n] + x[n:]) / 2 if p['half'] else x, p.get('floor', 0)), np.maximum(y[:n], p.get('floor', 0)), np.maximum(y[n:] if p['half'] else y, p.get('floor', 0))

# ---------- her height ----------
LONG, SHORT = .105, .024       # everything is sewn on the short figure above; when it is saved, her legs grow this much longer and her neck this much shorter
def grow(p):
    q = np.array(p, float); y = q[..., 1]; q[..., 1] = y + LONG * np.clip((y - .09) / .38, 0, 1) - SHORT * np.clip((y - .970) / .070, 0, 1); return q
def grown(p, n):
    y = p[:, 1]; k = 1 + LONG / .38 * ((y > .09) & (y < .47)) - SHORT / .070 * ((y > .970) & (y < 1.04)); return unit(n / np.stack([k * 0 + 1, k, k * 0 + 1], 1))
# ---------- write ----------
def write(name, parts, body=None, cover=None, extra=None):
    """body: (points, normals) of her half body, for layering. cover: how far this garment reaches above each of them."""
    v = np.concatenate([p['v'] for p in parts]); o = np.cumsum([0] + [len(p['v']) for p in parts]); t = np.concatenate([p['t'] + k for p, k in zip(parts, o)]); g = grow(v); lo, hi = g.min(0), g.max(0); n = len(v); assert n < 65536
    cat = lambda k: np.concatenate([p[k] for p in parts]); u8 = lambda x, s=255.: np.round(np.clip(np.asarray(x) * s, 0, 255)).astype('u1'); w = cat('w'); ix = np.argsort(-w, 1)[:, :4]; ww = np.take_along_axis(w, ix, 1); ww /= ww.sum(1, keepdims=True); q = np.round(ww * 255).astype(int); q[:, 0] = 255 - q[:, 1:].sum(1)
    B = [np.round((g - lo) / (hi - lo + 1e-9) * 65535).astype('<u2'), t.astype('<u2')]
    if body is not None:
        d, i = cKDTree(body[0]).query(mir(v)); lv = np.concatenate([np.full(len(p['v']), p.get('level', 0)) for p in parts]) > 0      # level: loose cloth goes by her body at the same height, so a top over it hides just what it covers
        if lv.any(): i[lv] = cKDTree(body[0] * V(1, 4, 1)).query(mir(v[lv]) * V(1, 4, 1))[1]
        hh = ((mir(v) - body[0][i]) * body[1][i]).sum(1); far = d > .28; i = np.where(far, 65535, i); B += [i.astype('<u2')]
    B += [np.round(grown(v, cat('n')) * 127).astype('i1'), (ix[:, 0] | ix[:, 1] << 4).astype('u1'), (ix[:, 2] | ix[:, 3] << 4).astype('u1'), q[:, 1:].astype('u1'), u8(cat('tint'), 127.5), u8(cat('ao')), u8(cat('sh')), u8(cat('sh2')), u8(cat('loose'))]
    if body is not None: B += [np.clip(np.round(hh * 1000 / 2) + 20, 0, 255).astype('u1')]
    if cover is not None: B += [cover.astype('u1')]
    if FINE and body is None: B = B[:1] + B[1:] + hairshade(v)
    head = dict(lo=[round(float(x), 5) for x in lo], hi=[round(float(x), 5) for x in hi], n=n, t=len(t), body=body is not None, cover=0 if cover is None else len(cover), parts=[[len(p['v']), len(p['t']), int(p['half']), p['zone'], p['zone2'], p['pat'], round(p['gloss'], 3), p.get('lift', 0)] for p in parts], **(extra or {}))
    if 'hold' in head: head['hold'] = [round(float(x), 4) for x in grow(V(*head['hold']))]
    j = json.dumps(head, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4); buf = np.uint32(len(j)).tobytes() + j + b''.join(b.tobytes() for b in B); os.makedirs(OUT, exist_ok=True); open(f'{OUT}/{name}.bin', 'wb').write(buf)
    m = sum(len(p['t']) * (1 + p['half']) for p in parts); print(f'{name}: {n} points stored, {m} triangles worn, {len(buf) // 1024} KB', flush=True)

def hairshade(v):
    """How hair darkens her shoulders was worked out for the first sculpt's points. For each point here: the nearest of those on the left and right, and the lightest value any hairstyle gives it."""
    m = json.load(open('public/girl/girl.json')); hn, bn = m['head']['n'], m['body']['n']; q = m['body']; lo, hi = V(*q['lo']), V(*q['hi']); old = np.frombuffer(open('public/girl/body.bin', 'rb').read(), '<u2', q['pos'][1], q['pos'][0]).reshape(-1, 3) / 65535. * (hi - lo) + lo
    top = np.zeros((2, bn), 'u1')
    for f in sorted(glob.glob('public/girl/hair/*.bin')):
        if '/f-' in f: continue
        a = np.frombuffer(open(f, 'rb').read(), 'u1')[-2 * (hn + bn):].reshape(2, -1)[:, hn:]; top = np.maximum(top, a)
    out = []
    for sg in (1, -1):
        d, i = cKDTree(old).query(v * V(sg, 1, 1)); arm = (v[:, 0] > .15) & (v[:, 1] < .88); out.append(np.where((d > .05) | arm | (v[:, 1] < .55), 65535, i).astype('<u2'))
    return out + [top[k][np.where(i == 65535, 0, i)] for k in (0, 1) for i in out]
def headmesh():
    v, t = readhead(); v = v * HS + HC; s = trimesh.creation.icosphere(3); return [(v, t), (np.array(s.vertices) * V(.196, .188, .192) * HS * 1.02 * V(1, 1, 1) + HC + V(0, .067, -.03), np.array(s.faces))]
if __name__ == '__main__':
    parts = [part(bodyf, [0, -.01, -.14], [.40, 1.14, .17], .0052, 3000, mode='body', gloss=.15), part(handarm, WR - V(.07, .20, .07), WR + V(.17, .06, .10), .0030, 760, mode='body', gloss=.15)]
    for p in parts: x = along(p['v']); p['floor'] = .80 * ss(.30, .325, x) * ss(.385, .355, x) * (p['v'][:, 0] > .25)      # no dark line where hand and arm meet
    for tip, d, up in handparts()[2]:
        d = unit(d); up = unit(up - (up @ d) * d); B = np.stack([np.cross(d, up), d, up], 1); s = trimesh.creation.icosphere(2 if FINE else 1); c = WR + (tip + d * .0024 + up * .0048 - WR) * HK
        nv = np.array(s.vertices); parts.append(finish(c + nv * V(.0052, .0074, .0026) * HK @ B.T, unit(nv / V(.0052, .0074, .0026) @ B.T), np.array(s.faces), True, mode='hand', zone=1, gloss=.9))
    hm = headmesh(); bake(parts, hm); write('body', parts)
    np.savez(NPZ + '.npz', v=np.concatenate([p['v'] for p in parts]), n=np.concatenate([p['n'] for p in parts]))
    F = [full(p) for p in parts]; k = np.cumsum([0] + [len(f[0]) for f in F]); np.savez(NPZ + 'mesh.npz', v=np.concatenate([f[0] for f in F]), t=np.concatenate([f[2] + o for f, o in zip(F, k)]))
    if FINE: sys.exit()
    # Her head with fewer triangles, using only points that are already in public/girl/head.bin, so every face shape still works.
    v, t = readhead(); fv, ft = fs.simplify(v.astype(np.float32), t.astype(np.int32), target_count=6400); _, i = cKDTree(v).query(fv); t = i[ft]; t = t[(t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 0] != t[:, 2])]
    t = t[~((v[t][:, :, 1] < -.30).all(1))]; u, inv = np.unique(t, return_inverse=True); inv = inv.reshape(-1, 3)
    json_head = np.uint32([len(u), len(inv)]).tobytes() + u.astype('<u2').tobytes() + inv.astype('<u2').tobytes(); open(OUT + '/head.bin', 'wb').write(json_head); print('head', len(u), len(inv), len(json_head) // 1024, 'KB')
    json.dump(dict(bones=BONES, joints={k: [round(float(x), 5) for x in grow(v)] for k, v in JOINTS.items()}, arm=[round(float(x), 5) for x in ARM], center=[round(float(x), 5) for x in grow(HC)], long=LONG, scale=HS), open(OUT + '/rig.json', 'w'))
