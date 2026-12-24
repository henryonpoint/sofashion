"""Sculpts the cat and the dog, their ears, tails and clothes from soft blended volumes. Everything is made here from maths.
Run: python3 tools/pets.py            (writes public/pets/cat.bin and dog.bin, about 20 seconds)
A file is squeezed with gzip and holds: length of a JSON header, the header, then the numbers. src/view/petdoll.ts reads it."""
import gzip, json, os, sys, numpy as np, fast_simplification as fs
from skimage.measure import marching_cubes
V = lambda *a: np.array(a, float)
hexc = lambda h: np.array([int(h[i:i+2], 16) for i in (1, 3, 5)]) / 255.
OUT = 'public/pets'

# ---------- volumes ----------
def smin(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
def smax(a, b, k): return -smin(-a, -b, k)
def ell(p, c, r):
    q = (p - c) / r; k0 = np.linalg.norm(q, axis=1); k1 = np.linalg.norm(q / r, axis=1) + 1e-9
    return k0 * (k0 - 1) / k1
def cap(p, a, b, ra, rb=None):
    rb = ra if rb is None else rb; ab = b - a; t = np.clip(((p - a) @ ab) / (ab @ ab), 0, 1)
    return np.linalg.norm(p - a - t[:, None] * ab, axis=1) - (ra + (rb - ra) * t)
def chain(p, pts, rs, k=.02):
    d = cap(p, pts[0], pts[1], rs[0], rs[1])
    for i in range(1, len(pts) - 1): d = smin(d, cap(p, pts[i], pts[i + 1], rs[i], rs[i + 1]), k)
    return d
def mir(p): q = p.copy(); q[:, 0] = np.abs(q[:, 0]); return q
def step(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def turn(p, c, ax, deg):
    """Point p seen from a frame at c turned about an axis."""
    a = np.radians(deg); ax = ax / np.linalg.norm(ax); K = np.array([[0, -ax[2], ax[1]], [ax[2], 0, -ax[0]], [-ax[1], ax[0], 0]])
    R = np.eye(3) + np.sin(a) * K + (1 - np.cos(a)) * K @ K; return (p - c) @ R
def grad(f, p, e=.0009):
    g = np.stack([f(p + e * np.eye(3)[i]) - f(p - e * np.eye(3)[i]) for i in range(3)], 1)
    return g / (np.linalg.norm(g, axis=1)[:, None] + 1e-9)

NAMES = ['hips', 'belly', 'chest', 'neck', 'head', 'earL', 'earR', 'tail1', 'tail2', 'tail3', 'tail4', 'armL', 'foreL', 'armR', 'foreR', 'thighL', 'shinL', 'thighR', 'shinR', 'tongue']
PARENT = [-1, 0, 1, 2, 3, 4, 4, 0, 7, 8, 9, 2, 11, 2, 13, 0, 15, 0, 17, 4]
B = {n: i for i, n in enumerate(NAMES)}
FUR, PLAIN, EYE, NOSE, CLOTH, TRIM, GOLD = range(7)      # how the painter in petdoll.ts colours a point

class Pet:
    def __init__(s, name): s.name = name; s.parts = {}
    def weights(s, p, reach=.013):
        """Smooth shares for every joint, from how near each soft volume is."""
        T = s.trunk(p); H = s.head(p); N = s.neck(p); q = p
        W = np.zeros((len(p), 20)); L = [T, N, H] + [f(q) for f in s.legs]
        D = np.stack(L, 1); D = D - D.min(1)[:, None]; w = np.exp(-D / reach); w /= w.sum(1)[:, None]
        z = p[:, 2]; z0, z1, z2 = s.spine; a = step(z0, z1, z); b = step(z1, z2, z)
        W[:, 0] = w[:, 0] * (1 - a); W[:, 1] = w[:, 0] * a * (1 - b); W[:, 2] = w[:, 0] * b; W[:, 3] = w[:, 1]; W[:, 4] = w[:, 2]
        for i, (u, k) in enumerate([(11, s.elbow), (13, s.elbow), (15, s.hock), (17, s.hock)]):
            lo = 1 - step(k - .028, k + .028, p[:, 1]); W[:, u] = w[:, 3 + i] * (1 - lo); W[:, u + 1] = w[:, 3 + i] * lo
        return W
    def add(s, name, f, lo, hi, h, faces, kind=FUR, paint=None, W=None, t=None, ao=None, gloss=0., smooth=5):
        lo, hi = np.array(lo, float), np.array(hi, float); n = np.ceil((hi - lo) / h).astype(int) + 1; ax = [lo[i] + np.arange(n[i]) * h for i in range(3)]
        P = np.stack(np.meshgrid(*ax, indexing='ij'), -1).reshape(-1, 3); d = np.concatenate([f(c) for c in np.array_split(P, max(1, len(P) // 300000))]).reshape(n)
        v, tr, _, _ = marching_cubes(d, 0, spacing=(h,) * 3); v = v + lo; tr = tr[:, ::-1]
        if len(tr) > faces:
            for agg in (1, 2, 3, 5, 7):
                v1, t1 = fs.simplify(v.astype(np.float32), tr.astype(np.int32), target_count=faces, agg=agg)
                if len(t1) < faces * 1.12: break
            v, tr = v1.astype(float), t1
        for _ in range(2): v = v - grad(f, v) * np.clip(f(v), -h, h)[:, None]
        s.put(name, v, grad(f, v, .0014), tr, kind, paint, W, t, ao, gloss, smooth)
    def put(s, name, v, nrm, tr, kind=FUR, paint=None, W=None, t=None, ao=None, gloss=0., smooth=0):
        fn = np.cross(v[tr[:, 1]] - v[tr[:, 0]], v[tr[:, 2]] - v[tr[:, 0]])
        bad = (fn * nrm[tr].sum(1)).sum(1) < 0; tr = tr.copy(); tr[bad] = tr[bad][:, ::-1]
        w = W(v) if callable(W) else np.tile(np.eye(20)[W], (len(v), 1)) if isinstance(W, int) else s.weights(v)
        for _ in range(smooth):      # soften the joints along the surface
            m = np.zeros_like(w); c = np.zeros(len(v))
            for i, j in ((0, 1), (1, 2), (2, 0)):
                np.add.at(m, tr[:, i], w[tr[:, j]]); np.add.at(m, tr[:, j], w[tr[:, i]]); np.add.at(c, tr[:, i], 1); np.add.at(c, tr[:, j], 1)
            w = .4 * w + .6 * m / np.maximum(c, 1)[:, None]
        ix = np.argsort(-w, 1)[:, :3]; ww = np.take_along_axis(w, ix, 1); ww[ww < .02] = 0; ww /= ww.sum(1)[:, None]
        col = np.zeros((len(v), 4)) if paint is None else paint(v, nrm)
        full = lambda a, d: a(v) if callable(a) else np.full(len(v), d if a is None else a)
        info = np.stack([full(kind if callable(kind) else None, 0 if callable(kind) else kind), full(t, 0.) * 255, full(ao, 1.) * 255, np.full(len(v), gloss) * 255], 1)
        s.parts.setdefault(name, []).append((v, nrm, tr, ix, ww, col, info))
    def ball(s, name, c, r, W, seg=14, ring=9, front=None, **k):
        """A plain egg. `front` keeps only the side facing that way."""
        u, w = np.meshgrid(np.linspace(0, 2 * np.pi, seg + 1)[:-1], np.linspace(0, np.pi, ring + 1), indexing='xy'); d = np.stack([np.cos(u) * np.sin(w), np.sin(u) * np.sin(w), np.cos(w)], -1).reshape(-1, 3)
        i, j = np.meshgrid(np.arange(ring), np.arange(seg), indexing='ij'); j2 = (j + 1) % seg; a, b, e, g = i * seg + j, i * seg + j2, (i + 1) * seg + j, (i + 1) * seg + j2
        tr = np.concatenate([np.stack([a, e, b], -1).reshape(-1, 3), np.stack([b, e, g], -1).reshape(-1, 3)]); ar = np.linalg.norm(np.cross(d[tr[:, 1]] - d[tr[:, 0]], d[tr[:, 2]] - d[tr[:, 0]]), axis=1); tr = tr[ar > 1e-5]
        if front is not None:
            f = np.array(front, float); f /= np.linalg.norm(f); z = V(0, 0, 1); x = np.cross([0, 1., 0], f); x /= np.linalg.norm(x); y = np.cross(f, x); d = d @ np.stack([x, y, f]); tr = tr[(d[tr] @ f).min(1) > -.25]
            use = np.unique(tr); m = np.zeros(len(d), int); m[use] = np.arange(len(use)); d = d[use]; tr = m[tr]
        n = d / r; s.put(name, c + d * r, n / np.linalg.norm(n, axis=1)[:, None], tr, W=W, **k)
    def tube(s, name, pts, r, W, seg=5, **k):
        pts = np.array(pts, float); n = len(pts); T = np.gradient(pts, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; up = V(.05, .1, 1); S = np.cross(T, up); S /= np.linalg.norm(S, axis=1)[:, None]; O = np.cross(S, T)
        a = np.linspace(0, 2 * np.pi, seg + 1)[:-1]; nn = (S[:, None] * np.cos(a)[None, :, None] + O[:, None] * np.sin(a)[None, :, None]); v = pts[:, None] + nn * np.array(r)[:, None, None]
        i, j = np.meshgrid(np.arange(n - 1), np.arange(seg), indexing='ij'); j2 = (j + 1) % seg; tr = np.concatenate([np.stack([i * seg + j, i * seg + j2, (i + 1) * seg + j], -1).reshape(-1, 3), np.stack([i * seg + j2, (i + 1) * seg + j2, (i + 1) * seg + j], -1).reshape(-1, 3)])
        s.put(name, v.reshape(-1, 3), nn.reshape(-1, 3), tr, W=W, **k)
    def onto(s, x, y, lift=0.):
        p = np.stack([np.array(x, float), np.array(y, float), np.full(len(x), s.HC[2] + .30)], 1)
        for _ in range(90): p[:, 2] -= np.clip(s.head(p), -.02, .02) * .8
        p[:, 2] += lift; return p
    def write(s):
        head = dict(bones=[[PARENT[i]] + [round(float(x), 5) for x in s.pivot[i]] for i in range(20)], eye=[*s.EC, *s.ER], head=[*s.HC, *s.HR], paw=s.paw, foot=s.feet, parts={}); buf = bytearray()
        for name, l in s.parts.items():
            o = np.cumsum([0] + [len(x[0]) for x in l]); v, n, ix, ww, col, info = [np.concatenate([x[i] for x in l]) for i in (0, 1, 3, 4, 5, 6)]; t = np.concatenate([x[2] + k for x, k in zip(l, o)])
            lo, hi = v.min(0), v.max(0); hi = np.maximum(hi, lo + 1e-4); w8 = np.round(ww[:, 1:3] * 85).astype(int) * 3
            head['parts'][name] = dict(at=len(buf), n=len(v), t=len(t), lo=[round(float(x), 5) for x in lo], hi=[round(float(x), 5) for x in hi])
            # Put points in the order the triangles use them and store small differences, so the file squeezes well.
            tc = v[t].mean(1); order = np.lexsort((np.round(np.arctan2(tc[:, 0], tc[:, 1] - lo[1]) * 6), np.round((tc[:, 2] - lo[2]) / .012))); t = t[order]
            _, first = np.unique(t.ravel(), return_index=True); used = t.ravel()[np.sort(first)]; m = np.zeros(len(v), int); m[used] = np.arange(len(used)); t = m[t]; v, n, ix, w8, col, info = [x[used] for x in (v, n, ix, w8, col, info)]
            head['parts'][name]['n'] = len(used); f = t.ravel(); top = np.maximum.accumulate(np.concatenate([[-1], f[:-1]])); d16 = (top + 1 - f).astype('<u2'); q = np.round((v - lo) / (hi - lo) * 65535).clip(0, 65535).astype(int); dq = (np.diff(q, axis=0, prepend=0) & 65535).astype('<u2')
            two = lambda a: a.T.ravel().astype('<u2').tobytes()[1::2] + a.T.ravel().astype('<u2').tobytes()[0::2]
            nb = np.round(n * 127).astype('i1'); buf += two(dq) + two(d16[:, None]) + np.diff(nb.astype(int), axis=0, prepend=0).astype('i1').T.tobytes() + ix[:, :3].astype('u1').T.tobytes() + w8.astype('u1').T.tobytes() + np.round(col * 255).clip(0, 255).astype('u1').T.tobytes() + np.round(info).clip(0, 255).astype('u1').T.tobytes()
            print(f'  {name:12} {len(v):5} points {len(t):5} triangles')
        h = json.dumps(head, separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4); os.makedirs(OUT, exist_ok=True)
        z = gzip.compress(np.array([len(h)], '<u4').tobytes() + h + bytes(buf), 9, mtime=0); open(f'{OUT}/{s.name}.bin', 'wb').write(z); print(s.name, len(z) // 1000, 'KB')

def ear_leaf(p, base, tip, width, thick, cup, sharp=0.):
    """A rounded leaf from base to tip, hollow on the +z side. Returns the distance, how far along (0-1) and how deep in the hollow."""
    ax = tip - base; L = np.linalg.norm(ax); ax = ax / L; f = V(0, 0, 1); f = f - (f @ ax) * ax; f /= np.linalg.norm(f); r = np.cross(ax, f)
    d = p - base; u = d @ ax / L; x = d @ r; z = d @ f; uc = np.clip(u, 0, 1); round_ = np.sqrt(np.clip(1 - uc ** 1.7, 0, 1)) * (1 + .12 * np.sin(uc * np.pi)); point = np.clip(1 - uc, 0, 1) ** .86 * (1 + .30 * uc); w = width * (round_ * (1 - sharp) + point * sharp) + .0045
    bend = cup * (x / width) ** 2 * (1 - uc * .5); zz = z - bend; q = np.sqrt((x / w) ** 2 + (zz / (thick * (1 - .45 * uc))) ** 2); e = (q - 1) * np.minimum(w, thick * (1 - .45 * uc))
    e = smax(e, np.abs(d @ ax - L * .5) - L * .5, .006); return e, uc, np.clip(1 - np.abs(x) / (w * .78), 0, 1) * (zz > 0) * step(.02, .2, uc) * step(.98, .72, uc)
PINK = hexc('#ffb0ae'); DARK = hexc('#4a2c36')
def wears(s, neckc, neckax, collar, front, hem, sleeve, hoodc):
    """Clothes that hug the sculpted body, so every one fits both pets in every pose."""
    ax = neckax / np.linalg.norm(neckax); body = s.body; along = lambda p: (p - neckc) @ ax; lo, hi = s.lo, s.hi
    near = lambda p, r=.16: np.linalg.norm((p - neckc) * V(1, .8, 1), axis=1) - r
    def band(p, off, w, th=.006): q = smin(s.trunk(p), s.neck(p), .03); return smax(smax(q - off, off - th * 2.2 - q, .003), smax(np.abs(along(p)) - w, near(p), .003), .004)
    s.add('collar', lambda p: band(p, .010, .0095), neckc - .14, neckc + .14, .0038, 520, CLOTH, gloss=.25, ao=1.)
    tag = front + V(0, -.020, .012); s.ball('collar', tag, V(.0165, .0165, .0055), W=3, seg=14, ring=6, kind=GOLD, gloss=.9); s.ball('collar', tag + V(0, .017, -.002), V(.006, .006, .006), W=3, seg=8, ring=5, kind=GOLD, gloss=.9)
    # bandana: a rolled band and a soft triangle down the chest
    def ban(p):
        tri = smax(np.abs(p[:, 0]) - (.078 - .80 * np.clip(front[1] + .012 - p[:, 1], 0, 1)), p[:, 1] - front[1] - .012, .006); fl = np.abs(body(p) - .012 - .004 * np.sin(p[:, 0] * 70) * np.clip((front[1] - p[:, 1]) / .06, 0, 1)) - .0042
        return smin(band(p, .013, .013, .008), smax(smax(fl, tri, .004), neckc[2] - p[:, 2] - .01, .004), .006)
    edge = lambda d: np.clip(.5 + d / .04, 0, 1)      # painted as a crisp line where this is one half
    s.add('bandana', ban, neckc - V(.15, .19, .14), neckc + V(.15, .13, .19), .0038, 1100, CLOTH, t=1., ao=1.)
    knit = lambda p: .0012 * np.sin(np.arctan2(p[:, 0], p[:, 1] - s.pivot[2][1]) * 46)
    def coat(p, off, z0, neck, slv, flare=0.):
        b = body(p) - off - flare * step(hem + .10, hem, p[:, 2]) - flare * step(.1, 0, p[:, 1] - s.elbow); d = smax(b, z0 - p[:, 2], .006); d = smax(d, along(p) - neck, .005); return smax(d, s.elbow + slv - p[:, 1], .005)
    def sweater(p):
        d = coat(p, .013 + knit(p), hem, -.004, sleeve); roll = band(p, .021, .016, .011); d = smin(d, roll, .006)
        return smin(d, smax(smax(np.abs(body(p) - .014) - .006, np.abs(p[:, 2] - hem) - .010, .004), s.elbow + sleeve + .012 - p[:, 1], .004), .004)
    s.add('sweater', sweater, lo, hi, .0055, 1900, CLOTH, t=lambda v: np.clip((v[:, 2] - hem) / .40, .02, .9), ao=lambda v: edge(np.minimum(np.where(near(v) < 0, np.abs(along(v)) - .017, 1), np.minimum(np.abs(v[:, 2] - hem) - .011, v[:, 1] - s.elbow - sleeve - .012))))
    def rain(p):
        d = coat(p, .017, hem - .085, -.002, sleeve + .012, .010); hood = smax(ell(p, hoodc, V(.085, .040, .058)), -ell(p, hoodc + V(0, .030, .022), V(.062, .036, .045)), .010); d = smin(d, band(p, .024, .011, .010), .008); return smin(d, hood, .012)
    s.add('raincoat', rain, lo, hi, .0055, 1500, CLOTH, gloss=.55, ao=lambda v: edge(np.minimum(v[:, 2] - hem + .072, v[:, 1] - s.elbow - sleeve - .024)))
    for y in (.045, .085): s.ball('raincoat', s.skin(V(0, front[1] - y, front[2] + .2), V(0, 0, -1), .017), V(.009, .009, .005), W=2, seg=10, ring=5, kind=TRIM, gloss=.8)
def skin(s, p, d, off):
    p = p.copy()[None]
    for _ in range(80): p = p + d * np.clip(s.body(p) - off, -.02, .02)[:, None] * .8
    return p[0]
Pet.skin = skin

# ---------- the cat ----------
def cat():
    s = Pet('cat'); s.HC = V(0, .318, .150); s.HR = V(.128, .108, .108); H = s.HC
    s.pivot = [V(0, .185, -.095), V(0, .19, -.03), V(0, .195, .045), V(0, .225, .100), V(0, .262, .125), V(.080, .080, -.010) + H, V(-.080, .080, -.010) + H, V(0, .215, -.165), V(0, .262, -.215), V(0, .322, -.245), V(0, .388, -.245),
               V(.050, .165, .085), V(.052, .088, .085), V(-.050, .165, .085), V(-.052, .088, .085), V(.055, .165, -.105), V(.060, .080, -.118), V(-.055, .165, -.105), V(-.060, .080, -.118), H + V(0, -.070, .100)]
    s.spine = (-.115, -.005, .100); s.elbow = .085; s.hock = .080; s.EC, s.ER = V(.0560, .002, .0830), V(.0400, .0400, .0310)
    s.trunk = lambda p: smin(smin(ell(p, V(0, .186, -.100), V(.080, .080, .088)), ell(p, V(0, .176, -.005), V(.074, .072, .130)), .04), ell(p, V(0, .192, .070), V(.074, .082, .076)), .04)
    s.neck = lambda p: cap(p, V(0, .215, .085), V(0, .275, .128), .062, .066)
    def head(p):
        q = mir(p) - H; o = p - H; d = ell(o, V(0, .008, -.002), V(.122, .102, .104)); d = smin(d, ell(q, V(.060, -.030, .034), V(.070, .058, .066)), .035)
        d = smin(d, ell(q, V(.0240, -.0440, .0900), V(.0320, .0245, .0260)), .014); d = smin(d, ell(o, V(0, -.066, .082), V(.026, .018, .024)), .014); d = smin(d, cap(o, V(0, .014, .088), V(0, -.022, .108), .016, .013), .022)
        for a, y, l in ((.118, -.030, .024), (.112, -.056, .020)): d = smin(d, cap(q, V(a - .030, y + .006, .018), V(a + l, y - .018, .006), .022, .0045), .016)     # cheek tufts
        return smin(d, ell(q, s.EC, s.ER * V(1.06, 1.06, .80)), .012)
    s.head = head
    leg = lambda x: (lambda p: smin(chain(p, [V(x, .165, .080), V(x * 1.04, .085, .082), V(x * 1.04, .030, .086)], [.036, .0285, .0275], .02), ell(p, V(x * 1.04, .0225, .098), V(.0340, .0235, .0400)), .014))
    hind = lambda x: (lambda p: smin(smin(ell(p, V(x, .148, -.102), V(.044, .066, .064)), chain(p, [V(x * 1.06, .120, -.112), V(x * 1.09, .075, -.128), V(x * 1.09, .030, -.120)], [.040, .0285, .0275], .02), .02), ell(p, V(x * 1.09, .0225, -.104), V(.0345, .0235, .0420)), .014))
    s.legs = [leg(.050), leg(-.050), hind(.055), hind(-.055)]; tuft = lambda p: smin(cap(p, V(0, .220, .122), V(0, .172, .143), .040, .012), cap(mir(p), V(.026, .218, .116), V(.040, .184, .126), .030, .010), .008)
    def body(p):
        d = smin(smin(s.trunk(p), s.neck(p), .03), s.head(p), .018)
        for f in s.legs: d = smin(d, f(p), .022)
        return d
    s.body = body; s.lo, s.hi = V(-.20, -.01, -.24), V(.20, .47, .30); full = lambda p: smin(body(p), tuft(p), .014)
    s.paw = [.052, .098, .0598, -.104, .0225]; s.feet = [[12, .052, 0, .11], [14, -.052, 0, .11], [16, .06, 0, -.09], [18, -.06, 0, -.09], [16, .06, 0, -.14], [18, -.06, 0, -.14], [0, 0, .105, -.10], [0, 0, .15, -.175], [1, 0, .105, 0], [2, 0, .112, .06], [4, 0, .232, .22], [4, .1, .24, .16], [4, -.1, .24, .16], [0, .09, .15, -.10], [0, -.09, .15, -.10], [2, .07, .15, .07], [2, -.07, .15, .07], [4, .14, .29, .15], [4, -.14, .29, .15]]
    ao = lambda v: 1 - .30 * np.exp(-(np.clip(v[:, 1] - .115, 0, 1) / .03) ** 2) * (np.abs(v[:, 0]) < .045) * (v[:, 1] < .2) - .22 * np.exp(-((s.neck(v)) / .02) ** 2) * (v[:, 1] < .28) * (v[:, 2] > .06)
    s.add('body', full, s.lo, s.hi, .0050, 3900, ao=ao)
    def inner(base, tip, w, th, cup, sharp):
        def paint(v, n):
            _, u, x = ear_leaf(mir(v) - H, base, tip, w, th, cup, sharp); a = step(.10, .5, x) * step(-.1, .35, n[:, 2]); return np.concatenate([np.tile(PINK, (len(v), 1)) * (1 - .10 * x[:, None]), a[:, None] * .92], 1)
        return paint
    def ears(name, base, tip, w, th, cup, faces=360, extra=None, sharp=.85):
        for sg, b in ((1, 5), (-1, 6)):
            f = lambda p: np.where(p[:, 0] * sg > 0, 0, .05) + (lambda e: e if extra is None else extra(mir(p) - H, e))(ear_leaf(mir(p) - H, base, tip, w, th, cup, sharp)[0])
            c = H + (base + tip) / 2 * V(sg, 1, 1); s.add(name, f, c - .085, c + .085, .0040, faces, paint=inner(base, tip, w, th, cup, sharp), W=b, t=lambda v: .02 + .98 * ear_leaf(mir(v) - H, base, tip, w, th, cup)[1])
    ears('ears0', V(.062, .064, .0), V(.096, .170, .008), .056, .0130, -.014)
    ears('ears1', V(.066, .076, .012), V(.090, .108, .062), .050, .0125, -.012, 300, sharp=.6)            # small folded ears
    ears('ears2', V(.066, .064, -.002), V(.110, .196, .004), .062, .0125, -.016, 380, lambda p, e: smin(e, cap(p, V(.106, .180, .004), V(.114, .218, .000), .007, .0015), .006))        # tall ears with tufts
    tails(s, dict(tail0=([.0200, .0205, .0205, .0195, .0165], 0), tail1=([.0230, .0370, .0450, .0420, .0170], .0035), tail2=([.0230, .0270, .0230, .0001, .0001], 0)))
    for sg in (1, -1): s.ball('face', (s.EC + V(0, 0, 0)) * V(sg, 1, 1) + H, s.ER, W=4, seg=20, ring=10, front=(sg * .35, .02, 1), kind=EYE, gloss=1.)
    nz = s.onto([0], [H[1] - .0250])[0]
    def nose(p):
        o = p - nz - V(0, 0, .0015); y = o[:, 1]; w = .0150 * np.clip(.62 + y / .020, .18, 1.); return smax(np.linalg.norm(o * V(1, 1, 1) / np.stack([w, np.full(len(o), .0095), np.full(len(o), .0080)], 1), axis=1) * .0085 - .0085, np.abs(y) - .0090, .003)
    s.add('face', nose, nz - .024, nz + .024, .0016, 170, NOSE, W=4, gloss=.6)
    smile(s, H[1] - .0345, .0245, .0135, .0021)
    for sg in (1, -1):
        for k, (y, dy) in enumerate(((-.036, .012), (-.044, -.002), (-.052, -.016))):
            a = s.onto([sg * .040], [H[1] + y])[0]; u = np.linspace(0, 1, 6)[:, None]; pts = a + V(sg * .092, dy, -.030) * u + V(0, -.012, -.010) * u ** 2; s.tube('face', pts, np.linspace(.00125, .0004, 6), 4, seg=3, kind=PLAIN, paint=lambda v, n: np.tile([1, .98, .95, 1.], (len(v), 1)))
    wears(s, V(0, .238, .098), V(0, 1, .42), .012, V(0, .222, .155), -.045, .020, V(0, .262, .045)); s.write()

def smile(s, y, w, drop, r):
    H = s.HC; u = np.linspace(0, 1, 9); dark = lambda v, n: np.tile([*DARK, 1.], (len(v), 1))
    for sg in (1, -1):
        x = sg * (w * u); yy = y - drop * np.sin(np.clip(u * 1.12, 0, 1) * np.pi * .86) ** .85; s.tube('face', s.onto(x, yy, .0006), r * (1 - .45 * np.abs(u * 2 - 1) ** 3), 4, kind=PLAIN, paint=dark)
    yy = np.linspace(y + .010, y - .001, 4); s.tube('face', s.onto(np.zeros(4), yy, .0004), np.full(4, r * .85), 4, kind=PLAIN, paint=dark)
def tails(s, kinds):
    P = [s.pivot[i] for i in (7, 8, 9, 10)]; end = P[3] + (P[3] - P[2]) * .95; pts = P + [end]; T0 = P[0] + V(0, -.030, .035)
    seg = [np.linalg.norm(b - a) for a, b in zip(pts, pts[1:])]; tot = sum(seg)
    knots = np.array([pts[0] * 2 - pts[1]] + pts + [pts[-1] * 2 - pts[-2]])
    def curve(u, c=knots): i = min(int(u), len(c) - 4); f = u - i; a, b, d, e = c[i:i + 4]; return .5 * (2 * b + (d - a) * f + (2 * a - 5 * b + 4 * d - e) * f ** 2 + (3 * b - a - 3 * d + e) * f ** 3)
    def along(p):
        best = np.full(len(p), 9.); u = np.zeros(len(p)); at = 0
        for a, b, l in zip(pts, pts[1:], seg):
            t = np.clip((p - a) @ (b - a) / l ** 2, 0, 1); d = np.linalg.norm(p - a - t[:, None] * (b - a), axis=1); m = d < best; best = np.where(m, d, best); u = np.where(m, (at + t * l) / tot, u); at += l
        return u
    for name, (rs, tuf) in kinds.items():
        n = 3 if rs[3] < .001 else 5; pp = pts[:n]; rr = rs[:n]
        if name == 'tail2' and s.name == 'cat': pp = [pts[0], pts[1], pts[1] + (pts[2] - pts[1]) * .3]       # a bobtail
        m = 1.3 if name == 'tail2' and s.name == 'cat' else 4 if n == 5 else 2; uu = np.linspace(0, m, 15); pp = [curve(x) for x in uu]; rr = np.interp(uu, np.arange(5), rs if n == 5 else [*rs[:3], rs[2], rs[2]])
        f = lambda p, pp=pp, rr=rr, tuf=tuf: smin(chain(p, pp, rr, .012), cap(p, T0, pts[0], .034 if s.name == 'cat' else .040, rr[0]), .02) + tuf * (np.sin(along(p) * 24 + p[:, 0] * 70) + .7 * np.sin(along(p) * 41 - p[:, 0] * 95 + p[:, 2] * 40)) * step(.12, .4, along(p))
        def W(v):
            u = along(v) * tot; w = np.zeros((len(v), 20)); c = np.cumsum([0] + seg); a = [step(c[i] - .022, c[i] + .022, u) for i in range(4)]; a[0] = step(-.010, .022, u + .5 * np.linalg.norm(v - T0, axis=1) - .03)
            w[:, 0] = 1 - a[0]; w[:, 7] = a[0] * (1 - a[1]); w[:, 8] = a[1] * (1 - a[2]); w[:, 9] = a[2] * (1 - a[3]); w[:, 10] = a[3]; return w
        A = np.array(pp + [T0]); s.add(name, f, A.min(0) - .058, A.max(0) + .058, .0050, 460 if tuf == 0 else 640, W=W, t=along, smooth=2)

# ---------- the dog ----------
def dog():
    s = Pet('dog'); s.HC = V(0, .392, .185); s.HR = V(.130, .116, .112); H = s.HC
    s.pivot = [V(0, .235, -.120), V(0, .24, -.04), V(0, .245, .055), V(0, .285, .120), V(0, .330, .150), V(.088, .068, -.008) + H, V(-.088, .068, -.008) + H, V(0, .272, -.195), V(0, .322, -.240), V(0, .382, -.262), V(0, .440, -.258),
               V(.058, .205, .105), V(.060, .112, .105), V(-.058, .205, .105), V(-.060, .112, .105), V(.062, .205, -.130), V(.067, .100, -.148), V(-.062, .205, -.130), V(-.067, .100, -.148), H + V(0, -.076, .118)]
    s.spine = (-.145, -.010, .125); s.elbow = .108; s.hock = .102; s.EC, s.ER = V(.0560, .008, .0850), V(.0390, .0400, .0310)
    s.trunk = lambda p: smin(smin(ell(p, V(0, .235, -.125), V(.084, .084, .095)), ell(p, V(0, .228, -.005), V(.080, .076, .150)), .04), ell(p, V(0, .243, .088), V(.086, .095, .088)), .04)
    s.neck = lambda p: cap(p, V(0, .270, .105), V(0, .345, .155), .070, .068)
    def head(p):
        q = mir(p) - H; o = p - H; d = ell(o, V(0, .012, -.004), V(.120, .106, .106)); d = smin(d, ell(q, V(.056, -.034, .032), V(.070, .060, .068)), .035)
        d = smin(d, smin(ell(o, V(0, -.032, .104), V(.046, .036, .054)), ell(q, V(.0250, -.0460, .1160), V(.0340, .0290, .0370)), .012), .026); d = smin(d, ell(o, V(0, -.076, .096), V(.032, .017, .036)), .012)
        return smin(d, ell(q, s.EC, s.ER * V(1.08, 1.08, .80)), .012)
    s.head = head
    leg = lambda x: (lambda p: smin(chain(p, [V(x, .205, .100), V(x * 1.04, .110, .100), V(x * 1.04, .036, .104)], [.042, .0330, .0320], .02), ell(p, V(x * 1.04, .0265, .118), V(.0395, .0275, .0460)), .016))
    hind = lambda x: (lambda p: smin(smin(ell(p, V(x, .188, -.128), V(.049, .078, .072)), chain(p, [V(x * 1.06, .150, -.140), V(x * 1.09, .095, -.160), V(x * 1.09, .036, -.148)], [.045, .0325, .0320], .02), .02), ell(p, V(x * 1.09, .0265, -.130), V(.0395, .0275, .0470)), .016))
    s.legs = [leg(.058), leg(-.058), hind(.062), hind(-.062)]; tuft = lambda p: smin(cap(p, V(0, .288, .152), V(0, .218, .170), .048, .014), cap(mir(p), V(.030, .286, .145), V(.050, .232, .150), .036, .012), .010)
    def body(p):
        d = smin(smin(s.trunk(p), s.neck(p), .03), s.head(p), .020)
        for f in s.legs: d = smin(d, f(p), .024)
        return d
    s.body = body; s.lo, s.hi = V(-.17, -.01, -.27), V(.17, .53, .39); full = lambda p: smin(body(p), tuft(p), .016)
    s.paw = [.0603, .118, .0676, -.130, .0265]; s.feet = [[12, .06, 0, .13], [14, -.06, 0, .13], [16, .067, 0, -.11], [18, -.067, 0, -.11], [16, .067, 0, -.17], [18, -.067, 0, -.17], [0, 0, .15, -.12], [0, 0, .20, -.21], [1, 0, .15, 0], [2, 0, .148, .08], [4, 0, .305, .31], [4, .09, .31, .20], [4, -.09, .31, .20], [0, .09, .19, -.12], [0, -.09, .19, -.12], [2, .085, .2, .09], [2, -.085, .2, .09], [4, .12, .36, .18], [4, -.12, .36, .18]]
    ao = lambda v: 1 - .30 * np.exp(-(np.clip(v[:, 1] - .152, 0, 1) / .035) ** 2) * (np.abs(v[:, 0]) < .050) * (v[:, 1] < .25) - .22 * np.exp(-((s.neck(v)) / .02) ** 2) * (v[:, 1] < .35) * (v[:, 2] > .08)
    s.add('body', full, s.lo, s.hi, .0055, 4000, ao=ao)
    # floppy ears hang over the cheeks; the others stand up
    def flop(p):
        q = mir(p) - H; return smin(chain(q, [V(.074, .088, -.012), V(.118, .066, -.004), V(.140, .006, .012), V(.140, -.050, .024)], [.017, .021, .022, .020], .02), ell(q, V(.141, -.030, .020), V(.0170, .056, .047)), .018)
    for sg, b in ((1, 5), (-1, 6)):
        c = H + V(sg * .112, .008, .014); s.add('ears0', lambda p: np.where(p[:, 0] * sg > 0, 0, .05) + flop(p), c - V(.060, .125, .075), c + V(.060, .110, .075), .0040, 460, W=b, t=lambda v: np.clip(.3 + (H[1] + .06 - v[:, 1]) / .17, .02, 1))
    def up(name, base, tip, w, th, cup, faces, fold=None, sharp=.75):
        def paint(v, n): _, u, x = ear_leaf(mir(v) - H, base, tip, w, th, cup, sharp); return np.concatenate([np.tile(PINK, (len(v), 1)) * .97, (step(.10, .5, x) * step(-.1, .35, n[:, 2]) * (0 if fold else .85))[:, None]], 1)
        for sg, b in ((1, 5), (-1, 6)):
            def f(p):
                q = mir(p) - H; e = ear_leaf(q, base, tip, w, th, cup, sharp)[0]
                if fold: e = smin(smax(e, (q - fold[0]) @ fold[1], .010), ear_leaf(q, fold[0] + V(0, -.004, 0), fold[2], w * .80, th * .95, -.006, .5)[0], .012)
                return np.where(p[:, 0] * sg > 0, 0, .05) + e
            c = H + (base + tip) / 2 * V(sg, 1, 1); s.add(name, f, c - .095, c + .095, .0042, faces, paint=paint, W=b, t=lambda v: .02 + .98 * ear_leaf(mir(v) - H, base, tip, w, th, cup)[1])
    up('ears1', V(.066, .074, -.004), V(.100, .190, .000), .058, .0155, -.014, 380)
    up('ears2', V(.070, .072, -.004), V(.108, .160, .0), .050, .0150, -.012, 420, (V(.098, .126, .002), V(.2, 1, .1) / np.linalg.norm([.2, 1, .1]), V(.128, .082, .052)))
    tails(s, dict(tail0=([.0250, .0265, .0235, .0190, .0120], 0), tail1=([.0270, .0430, .0530, .0500, .0190], .0040), tail2=([.0290, .0310, .0270, .0001, .0001], 0)))
    for sg in (1, -1): s.ball('face', s.EC * V(sg, 1, 1) + H, s.ER, W=4, seg=18, ring=9, front=(sg * .35, .02, 1), kind=EYE, gloss=1.)
    nz = s.onto([0], [H[1] - .0150])[0] + V(0, 0, -.004)
    def nose(p): o = p - nz; q = mir(o); d = smin(ell(o, V(0, .002, 0), V(.0215, .0135, .0135)), ell(q, V(.012, -.003, .002), V(.0105, .0095, .0105)), .006); return smax(d, -ell(q, V(.0105, -.0035, .0135), V(.0042, .0032, .0040)), .002)
    s.add('face', nose, nz - .030, nz + .030, .0019, 340, NOSE, W=4, gloss=.9)
    smile(s, H[1] - .0480, .0330, .0155, .0024)
    # tongue: grows out when happy
    a = s.pivot[19]; s.pivot[19] = s.onto([0], [H[1] - .0615])[0] + V(0, 0, -.008); a = s.pivot[19]
    s.ball('tongue', a + V(0, -.016, .006), V(.0165, .0245, .0085), W=19, seg=14, ring=8, kind=PLAIN, gloss=.5, paint=lambda v, n: np.concatenate([np.tile(hexc('#ff8c9a'), (len(v), 1)) * (1 - .13 * np.exp(-(v[:, :1] / .003) ** 2)), np.ones((len(v), 1))], 1))
    wears(s, V(0, .305, .118), V(0, 1, .50), .012, V(0, .288, .192), -.062, .022, V(0, .335, .055)); s.write()

which = sys.argv[1:] or ['cat', 'dog']
for w in which: dict(cat=cat, dog=dog)[w]()
