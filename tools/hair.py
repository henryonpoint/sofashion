"""Combs every hairstyle lock by lock, in four textures, and bakes soft shading onto the hair, face and clothes.
usage: python3 tools/hair.py [filter]     (after tools/body.py). Everything is made from maths."""
import sys, os, json, pickle, numpy as np, trimesh
from multiprocessing import Pool
from scipy.ndimage import gaussian_filter1d
from scipy.sparse import coo_matrix
V = lambda *a: np.array(a, float)
OUT = 'public/girl/hair'
HE, HO = V(.196, .188, .192), V(0, .056, -.014)
TEX = ['straight', 'wavy', 'curly', 'coily']
unit = lambda d: np.array(d, float) / np.linalg.norm(d, axis=-1, keepdims=True)
onhair = lambda d, k=1.: HO + unit(d) * HE * k
ss = lambda x: np.clip(x, 0, 1) ** 2 * (3 - 2 * np.clip(x, 0, 1))
PX = .19
part = lambda t: V(PX * (1 - .75 * t), 1.0 - .42 * abs(t - .32) ** 1.6 * 2.2, .52 - 1.5 * t)

class Hair:
    def __init__(s, tex, seed=4): s.t = tex; s.L = []; s.r = np.random.default_rng(seed); s.vol = [1., 1.02, 1.05, 1.06][tex]
    def lock(s, path, w, th=None, loose=1., root=.4, tip=0., twist=.5, ridges=4, seg=10, n=20, normal=None, kind=0, amp=1., taper=.75):
        """One lock of hair. `loose` is where along its length it leaves the head and shows its texture."""
        th = w * .46 if th is None else th
        if kind == 0 and seg >= 8: n = int(n * 1.35)
        path = np.array(path, float); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(path, axis=0), axis=1))]; Len = d[-1]; d = d / Len
        free = Len * max(0, 1 - loose); T_ = s.t if kind == 0 and amp > 0 else 0
        per = [1, .175, .066, .030][T_]
        if T_ == 1: n = max(n, int(16 + free / per * 8))
        if T_ == 2: n = max(n, int(12 + free / per * 9)); seg = min(seg, 7)
        if T_ == 3: n = max(n, int(12 + free / per * 5)); seg = min(seg, 7)
        n = min(n, 110); u = np.linspace(0, 1, n); f = lambda A: np.stack([np.interp(u, d, np.array(A)[:, i]) for i in range(3)], 1)
        P = gaussian_filter1d(f(path), n / 26, axis=0, mode='nearest'); P[0], P[-1] = path[0], path[-1]
        if s.solid: P = s.around(P, np.full(n, w if np.isscalar(w) else max(w)))
        T = unit(np.gradient(P, axis=0) + 1e-12)
        O = P * V(1, .8, 1) if normal is None else f(normal) if np.ndim(normal) > 1 else np.tile(V(*normal), (n, 1))
        O = O - (O * T).sum(1)[:, None] * T; O = unit(gaussian_filter1d(unit(O + 1e-9), n / 20, axis=0, mode='nearest')); S = unit(np.cross(T, O) + 1e-12)
        if np.isscalar(w): W = w * (root + (1 - root) * np.clip(u / .22, 0, 1) ** .8) * (tip + (1 - tip) * np.clip((1 - u) / taper, 0, 1) ** .8); H = W * th / w
        else: W = np.interp(u, np.linspace(0, 1, len(w)), w); H = W * th / max(w)
        a = s.r.uniform(0, 1.5 if T_ == 1 else 6.28); env = ss((u - loose) / max(.12, .25 * (1 - loose))) if loose < 1 else np.zeros(n); x = u * Len / per * 2 * np.pi + a
        if T_ == 0 and kind == 0 and amp > 0 and loose < 1:      # straight hair still bends and drifts a little
            P = P + S * (np.sin(u * 4.2 + a) * .0075 * env * min(1, free / .2))[:, None] + O * (np.sin(u * 3.1 + a * 1.7) * .005 * env * min(1, free / .2))[:, None]
        if T_ == 1: P = P + (S * np.sin(x)[:, None] * .0095 + O * np.sin(x + 1.1)[:, None] * .008) * env[:, None] * amp + S * (np.sin(x)[:, None] * .0022)
        if T_ == 2:
            R = .0165 * amp * env * (1 - .25 * u); P = P + S * (np.sin(x) * R)[:, None] + O * (np.cos(x) * R)[:, None]; W = W * (1 - .50 * env); H = np.maximum(H, W * .75 * env)
            P = P + S * (np.sin(x * .8)[:, None] * .0026) * (1 - env[:, None])
        if T_ == 3: R = .006 * amp * env; P = P + S * (np.sin(x * .5) * R)[:, None] + O * (np.cos(x * .5) * R)[:, None]; W = W * (1 - .30 * env); H = np.maximum(H, W * .9 * env); b = 1 + (.30 * env + .07) * np.sin(x); W = W * b; H = H * b
        ang = np.linspace(0, 2 * np.pi, seg, endpoint=False); ph = s.r.uniform(0, 6); tw = twist * u[:, None]
        rg = 1 + .085 * np.cos(ridges * ang[None] + tw + ph) if kind == 0 else np.ones((n, seg))
        v = P[:, None] + S[:, None] * (np.cos(ang)[None] * rg * W[:, None])[..., None] + O[:, None] * (np.sin(ang)[None] * rg * H[:, None])[..., None]
        m = np.clip(.42 + .30 * np.cos(ridges * ang[None] + tw + ph) + .15 * np.sin(ang[None] * 5 + ph * 3) + .18 * u[:, None] + s.r.uniform(-.12, .12), 0, 1)
        if T_ == 3: m = np.clip(m * .7 + .22 * np.sin(x)[:, None] * env[:, None] + .12, 0, 1)
        s.L.append(dict(v=v, m=m, u=np.repeat(u[:, None] * min(1, Len / .45), seg, 1), n=n, seg=seg, kind=kind))
    solid = None
    def around(s, P, w):
        """Keep a lock outside the shoulders, arms and hood."""
        HR, HC, SO = s.solid; k = np.cbrt(np.linalg.det(HR)); q = P @ HR.T + HC; low = np.clip((-.17 - P[:, 1]) / .05, 0, 1)
        if low.max() == 0: return P
        def f(p):
            d = np.full(len(p), 9.)
            for o in SO:
                if o[0] == 'ell': z = (p - o[1]) / o[2]; a = np.linalg.norm(z, axis=1); e = a * (a - 1) / (np.linalg.norm(z / o[2], axis=1) + 1e-9)
                else: ab = o[2] - o[1]; t = np.clip((p - o[1]) @ ab / (ab @ ab), 0, 1); e = np.linalg.norm(p - o[1] - t[:, None] * ab, axis=1) - o[3]
                d = np.minimum(d, e)
            return d
        for _ in range(14):
            d = f(q) - (w * k * .42 + .003); g = np.stack([f(q + e) - f(q - e) for e in np.eye(3) * .002], 1); g[:, 1] *= .35; g /= np.linalg.norm(g, axis=1)[:, None] + 1e-9
            q = q - g * (np.minimum(d, 0) * low * .8)[:, None]
        m = gaussian_filter1d(q, 1.2, axis=0, mode='nearest'); q = q * (1 - low[:, None]) + m * low[:, None]; return (q - HC) @ np.linalg.inv(HR).T
    def ring(s, c, ax, R, r=.0075, kind=1):
        ax = unit(ax); e1 = unit(np.cross(ax, V(.3, .2, 1))); e2 = np.cross(ax, e1); a = np.linspace(0, 2 * np.pi, 19)
        p = c + (np.cos(a)[:, None] * e1 + np.sin(a)[:, None] * e2) * R; s.L.append(dict(n=19, seg=7, kind=kind, u=np.zeros((19, 7)), m=np.full((19, 7), .5), v=np.stack([p + (p - c) / R * np.cos(b) * r + ax * np.sin(b) * r * 1.4 for b in np.linspace(0, 2 * np.pi, 7, endpoint=False)], 1)))
    def arc(s, a, b, via, k=1., bulge=.03, n=12):
        u = np.linspace(0, 1, n)[:, None]; a, b, via = map(lambda z: np.array(z, float), (a, b, via)); return onhair(a * (1 - u) ** 2 + 2 * via * u * (1 - u) + b * u ** 2, k + bulge * np.sin(u * np.pi))
    def fall(s, a, via, E, to, w, k=1.02, tuck=0, **kw):
        """From the parting, round the head to E, then hanging free to the tip."""
        p = s.arc(a, E, via, k * s.vol, .03, 10); e = np.array(to, float); q0 = p[-1]; t = unit(p[-1] - p[-2]); u = np.linspace(0, 1, 11)[1:, None]
        c = q0 + t * np.linalg.norm(e - q0) * .45; q = q0 * (1 - u) ** 2 + 2 * c * u * (1 - u) + e * u ** 2; l1 = np.linalg.norm(np.diff(p, axis=0), axis=1).sum(); l2 = np.linalg.norm(np.diff(np.r_[p[-1:], q], axis=0), axis=1).sum()
        s.lock(np.r_[p, q], w, loose=l1 / (l1 + l2) * .82, n=26, **kw)
    # ---- building blocks ----
    def tuck(s, p, by=.11, f=.22): u = np.linspace(0, 1, len(p)); return HO + (p - HO) * (1 - by * np.clip(1 - u / f, 0, 1) ** 1.5)[:, None]   # roots start inside the scalp
    def comb(s, G, th, w=.030, k=1., lift=0., split=None):
        """Comb hair back from the hairline to one gathering point."""
        for lay in (0, 1):
            for i, a in enumerate(th):
                a = a + lay * (th[1] - th[0]) / 2; c = np.cos(a); nape = ss((-c - .08) / .40); y = -.24 + .86 * max(c, 0) ** .9 - 1.32 * nape; st = V(np.sin(a) * (1.02 if lay else 1), y + (.06 if lay else 0), c)
                if split is not None and st[0] * split < .04: st[0] = .04 * split
                via = unit(st) + unit(G); via = via + V(0, .25, 0) * (1 if c > -.3 else .2)
                s.lock(s.tuck(s.arc(st, G, via, .985 + .03 * lay, .03 + lift, 16), .11 - .20 * nape, .22 + .2 * nape), w, tip=.55, root=.22, n=22, seg=9, ridges=5)
    def gathersides(s, end, w=.034):
        for sd in (-1, 1):
            e = V(sd * end[0], end[1], end[2])
            for lay, (nn, k) in enumerate(((11, .985), (9, 1.02))):
                for i in range(nn):
                    t = (i + .5 * lay) / (nn - .5); s.lock(s.arc(part(t) + V(sd * .06, 0, 0), e + V(0, .10 * (t - .5), .30 * (.5 - t)), V(sd * (1.02 + .1 * np.sin(t * 3)), .42 - .25 * t, .55 - 1.75 * t), k, .035, 14), w, .016, tip=.5, root=.5, n=20, seg=9, ridges=5)
            for i in range(6):
                t = i / 5; s.lock(s.arc(V(.02 * sd, .75 - 1.0 * t, -1.0 + .15 * t), e + V(-.1 * sd, -.05, -.25), V(sd * .75, .2 - .8 * t, -1.0), 1., .03), .038, .016, tip=.5, root=.6, n=16, seg=9)
    def tail(s, g, d0, ln, spread, n=15, w=.030, z=-.02, sx=0., arch=.085):
        d0 = unit(d0); m = [n, n, int(n * 1.15), int(n * 1.5)][s.t]; ln = ln * [1, .97, .92, .78][s.t]; sp = spread * [1, 1.15, 1.45, 1.6][s.t]
        for i in range(m):
            a = i * 2.4; r = np.sqrt((i + .5) / m); o = V(np.cos(a) * r, 0, np.sin(a) * r); q = [g + o * .008, g + d0 * arch * .59 + o * sp * .5, g + d0 * arch + V(0, -.05, 0) + o * sp * .95]
            cut = 1 - .16 * r * s.r.random()       # weight: the fall swings in under the tie, fills out in the middle and curls softly at the ends
            for f in (.25, .5, .75, 1.): q.append(g + d0 * arch * (1 - .62 * f) + V(sx * (1.5 * f * f - .75 * np.sin(np.pi * f)), -.05 - (ln - .05) * f * cut, z * f) + o * sp * (1.05 + .14 * np.sin(np.pi * f) - (.62 if s.t < 2 else .2) * f * f))
            s.lock(q, w, w * .6, loose=.10, root=.5, n=22, normal=o + V(0, 0, 1e-3) + d0 * .2)
    def braid(s, g, L, out, sd, sz=.031, turns=3.55):
        N = 150; u = np.linspace(0, 1, N); cx = g + np.stack([out[0](u), -.012 - L * u, out[1](u)], 1); size = sz * (1.06 - .36 * u) * np.clip(.72 + u * 5, 0, 1)
        keep = s.solid; cx = s.around(cx, size * 3.6) if keep else cx; cx = gaussian_filter1d(cx, 5, axis=0, mode='nearest'); s.solid = None
        for k in range(3):
            ph = 2 * np.pi * (u * turns + k / 3.); c = cx + np.stack([np.sin(ph) * size * .98, np.zeros(N), np.sin(2 * ph) * size * .5], 1)
            s.lock(c, list((size * (1 + .16 * np.cos(2 * ph)))[::5] * 1.04), sz * .78, twist=1.2, seg=14, ridges=3, n=96, normal=np.stack([np.sin(ph) * .35, np.full(N, .25), np.cos(2 * ph) * .3 + 1.], 1), amp=0)
        s.solid = keep; e = cx[-1]; s.ring(e + V(0, .002, 0), V(sd * -.12, 1, -.05), .026, .0095)
        for i in range(9):
            a = i / 9 * 6.28; r = .021; s.lock([e + V(0, .012, 0), e + V(np.cos(a) * r * 1.35 + sd * .001, -.028, np.sin(a) * r * 1.35), e + V(np.cos(a) * r * 1.5 + sd * .006, -.066, np.sin(a) * r * 1.4 + .004), e + V(np.cos(a) * r * .3 + sd * .024, -.112 - .007 * (i % 3), np.sin(a) * r * .3 + .010)], .021, .015, loose=.2, seg=8, ridges=3, root=.6, n=14, amp=.5)
    def ball(s, c, R, ax, n=80, flat=1.):
        """A bun or puff."""
        ax = unit(ax)
        if s.t < 2 and flat < 1.01:      # wrapped bun
            e1 = unit(np.cross(ax, V(.2, .1, 1))); e2 = np.cross(ax, e1)
            for j in range(3):
                u = np.linspace(0, 1, 60); a = u * 2 * np.pi * 2.1 + j * 2.09; la = -.9 + 2.25 * u; rr = R * np.cos(la) * .80 + .004; p = c + (np.cos(a) * rr)[:, None] * e1 + (np.sin(a) * rr)[:, None] * e2 + (np.sin(la) * R * .75)[:, None] * ax
                s.lock(p, [R * .30, R * .36, R * .36, R * .34, R * .24, R * .10], R * .30, seg=10, n=46, ridges=5, twist=1.5, normal=p - c, amp=.35, loose=.99)
            s.ring(c - ax * R * .72, ax, R * .62, .008); return
        n = int(n * [.8, .85, 1, 1.25][s.t])
        for i in range(n):
            z = 1 - 1.86 * (i + .5) / n; a = i * 2.39996; r = np.sqrt(1 - z * z); e1 = unit(np.cross(ax, V(.2, .1, 1))); d = ax * z + (e1 * np.cos(a) + np.cross(ax, e1) * np.sin(a)) * r; s.curl(c + d * R * .35, d, R * .72, R * .30)
    def curl(s, p, d, L, w):
        """A short springy lock pointing outwards."""
        t = unit(np.cross(d, s.r.normal(0, 1, 3))); t2 = np.cross(d, t); u = np.linspace(0, 1, 12)[:, None]
        if s.t == 0: q = p + d * L * u + t * L * .10 * u ** 2; s.lock(q, w * .75, w * .5, n=7, seg=6, root=.8, amp=0, taper=.9)
        elif s.t == 1: q = p + d * L * u + t * L * .30 * np.sin(u * 4.2); s.lock(q, w * .72, w * .5, n=11, seg=6, root=.8, amp=0, taper=.8)
        else:
            tn = [0, 0, 1.6, 2.1][s.t]; rr = L * [0, 0, .27, .22][s.t]; a = u * tn * 6.28; q = p + d * L * (u * .85 + .1) + (t * np.cos(a) + t2 * np.sin(a)) * rr * np.minimum(1, u * 3 + .3)
            s.lock(q, w * [0, 0, .50, .46][s.t], w * [0, 0, .45, .44][s.t], n=[0, 0, 14, 15][s.t], seg=6, root=.9, tip=.35, amp=0, ridges=3)
    def sheet(s, y, r_in, w=.036, lo=66, front=True, rootdrop=0.):
        """Loose hair all round the head."""
        for sd in (-1, 1):
            for lay in (0, 1):
                m = [10, 10, 11, 13][s.t] - lay
                for i in range(m):
                    f = (i + .5 * lay) / (m - .5); ph = np.radians(lo + (178 - lo) * f); t = .02 + .93 * f; a = part(t) + V(sd * .012, 0, 0)
                    if rootdrop: a = V(sd * np.sin(ph), .30 + .42 * max(0, -np.cos(ph)), np.cos(ph))
                    E = V(sd * np.sin(ph), -.10 - .35 * max(0, -np.cos(ph)), np.cos(ph)); via = V(sd * (.35 + .75 * np.sin(ph)), .55, .55 - 1.55 * f) if not rootdrop else V(sd * np.sin(ph) * 1.1, .1, np.cos(ph) * 1.1)
                    R = r_in * [1, 1.04, 1.12, 1.16][s.t]; ph = np.radians(np.interp(np.degrees(ph), [60, 98, 98.01, 178], [40, 60, 124, 178])) if y < -.3 else ph      # in front of the shoulder or behind it
                    fr = max(0, 1 - f * 3.2); tp = V(sd * (np.sin(ph) * R * (1 - .22 * fr) + .012 * lay), y * [1, .97, .90, .80][s.t] * (1 - .05 * s.r.random()) + .03 * fr, np.cos(ph) * R - .010 + .075 * fr * (y < -.25))
                    s.fall(a, via, E, tp, w, .985 + .035 * lay, taper=.55, tip=.12)

# ---- the styles ----
def braids(h):
    """Slim overlapping locks swept over the ears, rounding out and then in again to two thick braids that drop over the shoulders and hang by their own weight."""
    h.lock([onhair(part(t), .985) for t in np.linspace(-.02, .95, 10)], .026, .010, root=.8, tip=.3, amp=0)       # closes the parting
    for s in (-1, 1):
        g = V(s * .200, -.140, -.072)
        for lay, (nn, k) in enumerate(((12, .985), (12, 1.018))):
            for i in range(nn):
                t = .01 + .95 * (i + .5 * lay) / (nn - .5); E = unit(V(s * (1. - .35 * t), .16 - .32 * t, -.16 - .80 * t)); p = h.arc(part(t) + V(s * .05, 0, 0), E, V(s * 1.12, .84 - .3 * t, .46 - 1.5 * t), k + .003 * (i % 2), .055, 14); p = h.tuck(p, .10, .14)
                w = V(s * (.262 - .11 * t), -.050 - .03 * t, -.075 - .085 * t); e = g + V(s * .034 * np.cos(i * 2.4), -.020 - .012 * (i % 3), .034 * np.sin(i * 2.4)); u = np.linspace(0, 1, 10)[1:, None]; q = p[-1] * (1 - u) ** 2 + 2 * w * u * (1 - u) + e * u ** 2
                h.lock(np.r_[p, q], .031 * h.r.uniform(.88, 1.1), .014, tip=.22, taper=.8, root=.45, n=28, seg=10, ridges=3, twist=.3, normal=np.r_[p, q] - V(0, .02, -.02))
        for i in range(9):
            t = i / 8; h.lock(np.r_[h.arc(V(.03 * s, .80 - 1.25 * t, -1.0 + .1 * t), V(s * .80, -.30 - .35 * t, -.72), V(s * .55, .25 - .85 * t, -1.0), 1., .03, 10), [V(s * .196, -.120, -.108), g + V(s * .008, -.02, -.01)]], .044, .018, tip=.5, root=.6, n=20, seg=9, ridges=6)
        h.braid(g, .37 + .012 * s, (lambda u, s=s: s * (.052 * np.sin(np.minimum(u * 2.6, np.pi / 2)) - .030 * u ** 2), lambda u, s=s: .165 * np.sin(np.minimum(u * 2.0, np.pi / 2)) + .012 * np.sin(u * 5 + s)), s, .036, 3.1)
def wisps(h, s):
    for i in range(4): h.lock(h.arc(V(PX + s * .05, 1, .45 - .2 * i), V(s * .95, .05 - .1 * i, .45 - .2 * i), V(s * .9, .8, .5 - .3 * i), 1.03, .07), .0028, .0025, seg=5, n=16, amp=0)
def longloose(h): h.sheet(-.52, .195, .040)
def bob(h): h.sheet(-.195, .168, .037)
def pixie(h):
    seam(h)
    for sd in (-1, 1):
        for lay in range(3):
            m = 9
            for i in range(m):
                f = (i + .33 * lay) / (m - .4); ph = np.radians(60 + 118 * f); st = part(.03 + .92 * f) + V(sd * .05, 0, 0); yy = [-.62, -.25, .12][lay] - .30 * f * (lay == 0); E = V(sd * np.sin(ph), yy, np.cos(ph)); p = onhair(E, 1.03)
                h.fall(st, V(sd * (.35 + .7 * np.sin(ph)), .6, .55 - 1.5 * f), V(sd * np.sin(ph), yy + .35, np.cos(ph)), p + V(sd * .006, -.004, -.012), .032, .985 + .025 * lay, taper=.7, amp=.6)
def pony(h):
    G = V(0, .93, -.62); h.comb(G, np.linspace(0, 2 * np.pi, 24, endpoint=False)); g = onhair(G, 1.05); h.ring(g, V(0, .8, -1), .032, .012); h.tail(g, V(0, .62, -1), .62, .066, 21, .032, -.035, 0., .150)
def seam(h): h.lock([onhair(part(t), .985) for t in np.linspace(-.02, .95, 10)], .040, .010, root=.8, tip=.0, taper=.7, amp=0)       # closes the parting
def buns(h):
    seam(h)
    for s in (-1, 1):
        G = V(s * .66, .82, -.10); h.comb(G, s * np.linspace(.06, np.pi - .02, 13), .030, split=s); backfill(h, G, s); d = unit(G); h.ring(onhair(G, 1.04), d, .043, .010); h.ball(onhair(G, 1.0) + d * .062, .064, d, 70)
def puffs(h):
    seam(h)
    for s in (-1, 1): G = V(s * .84, .62, -.14); h.comb(G, s * np.linspace(.06, np.pi - .02, 13), .030, split=s); backfill(h, G, s); d = unit(G); h.ring(onhair(G, 1.03), d, .030, .009); keep = h.t; h.t = max(h.t, 2); h.ball(onhair(G, 1.0) + d * .085, .098, d, 105, 2); h.t = keep
def backfill(h, G, s):
    for i in range(9):       # over the crown, from the parting to the bun
        a = part(-.02 + 1.05 * i / 8) + V(.012 * s, 0, 0); h.lock(h.tuck(h.arc(a, G, unit(a) + unit(G) + V(0, .3, 0), .990 + .010 * (i % 2), .03, 14), .06, .2), .036, .015, tip=.5, root=.5, n=20, seg=9, ridges=4)
    for i in range(8): y = -.86 + 1.64 * i / 7; st = V(.03 * s, y, -np.sqrt(max(0, 1 - y * y)) - .02); h.lock(h.tuck(h.arc(st, G, unit(st) + unit(G) + V(0, 0, -.25), .995 + .012 * (i % 2), .03, 16), .11 - .20 * max(0, 1 - i / 2.), .3), .034, tip=.55, root=.3, n=18, seg=9, ridges=5)
def topbun(h): G = V(0, 1, -.22); h.comb(G, np.linspace(0, 2 * np.pi, 24, endpoint=False)); d = unit(G); h.ring(onhair(G, 1.05), d, .052, .013); h.ball(onhair(G, 1.) + d * .076, .078, d, 85)
def halfup(h):
    h.sheet(-.52, .195, .036, 74, rootdrop=1); G = V(0, .70, -.86); h.comb_up = 1
    for lay in (0, 1):
        for i in range(17):
            a = -1.75 + 3.5 * (i + .5 * lay) / 16; c = np.cos(a); st = V(np.sin(a), -.12 + .74 * max(c, 0), c); h.lock(h.tuck(h.arc(st, G, unit(st) + unit(G) + V(0, .3, 0), 1.02 + .02 * lay, .035, 16)), .032, tip=.5, root=.22, n=18, seg=9, ridges=5)
    g = onhair(G, 1.07); h.ring(g, V(0, .4, -1), .020, .009); h.tail(g, V(0, .3, -1), .24, .035, 9, .024)
def pigtails(h):
    seam(h)
    h.gathersides((.97, -.30, -.22))
    for s in (-1, 1): g = onhair(V(s * .97, -.30, -.22), 1.03); h.ring(g, V(s, .1, -.1), .024, .010); h.tail(g, V(s, .15, -.05), .44, .044, 16, .025, .055, s * .034)
def sidebraid(h):
    seam(h)
    e = V(.80, -.92, -.12)
    for lay in (0, 1):
        for i in range(11):
            t = (i + .5 * lay) / 10.5; h.lock(h.arc(part(t) + V(.06, 0, 0), e + V(0, .1 * (t - .5), .3 * (.5 - t)), V(1.05, .42 - .25 * t, .55 - 1.75 * t), .985 + .035 * lay, .035), .034, .016, tip=.5, root=.5, n=20, seg=9)
            a = part(t) - V(.06, 0, 0); m = V(-.98 + .5 * t, -.25 - .3 * t, .20 - 1.0 * t); p = h.arc(a, m, V(-.95, .5, .5 - 1.5 * t), .985 + .03 * lay, .03, 9); q = h.arc(m, e + V(-.12, -.05 + .06 * t, -.2), V(-.1, -.75, -1.5), .985 + .03 * lay, .02, 11); h.lock(np.r_[p, q[1:]], .036, .016, tip=.5, root=.5, n=28, seg=9)
    for i in range(8): x = -.62 + 1.2 * i / 7; h.lock(h.arc(V(x * .4 + .08, .62, -.86), e + V(-.1, .05, -.2), V(x, -.35, -1.25), .99 + .012 * (i % 2), .03), .044, .016, tip=.5, root=.5, n=20, seg=9)
    h.braid(onhair(e, 1.02), .50, (lambda u: -.004 + .045 * np.sin(u * 2.2), lambda u: .125 * np.sin(np.minimum(u * 2.2, 1.57)) - .0 * u), 1, .036, 3.6); wisps(h, 1); wisps(h, -1)
def cloud(h):
    if h.t < 2:                          # smooth hair: a big bouncy blow-dry
        h.sheet(-.20, .176, .036); h.vol = 1.13; h.sheet(-.235, .232, .042, 60); return
    n = [230, 230, 250, 300][h.t]
    for i in range(n):
        z = 1 - 2 * (i + .5) / n; a = i * 2.39996; r = np.sqrt(1 - z * z); d = V(np.cos(a) * r, z, np.sin(a) * r); p = HO + d * HE; e = np.linalg.norm((p - V(0, -.045, .130)) / V(.166, .196, .16))
        if e < 1 or (d[1] < -.72): continue
        h.curl(onhair(d, .93), unit(d + V(0, .12 if d[1] > 0 else -.10, 0)), .105 * (1 + .25 * max(0, d[1])), .040)
STYLES = dict(braids=braids, long=longloose, bob=bob, pixie=pixie, pony=pony, buns=buns, halfup=halfup, puffs=puffs, topbun=topbun, pigtails=pigtails, sidebraid=sidebraid, cloud=cloud)

# ---- fringes ----
def fr(h, a, via, tip, w, k=1.03, th=.45): h.fall(a, via, unit(np.array(via, float) * .62 + unit((np.array(tip) - HO) / HE) * .5), tip, w, k, th=w * th, amp=.55, taper=.75)
A = lambda t: part(t) + V(0, .02, .05)
def front(x, y, k): return V(x, y, HO[2] + HE[2] * k * np.sqrt(max(.03, 1 - ((x - HO[0]) / HE[0] / k) ** 2 - ((y - HO[1]) / HE[1] / k) ** 2)))
def bend(P, t):
    """A smooth in-between of several guide curves."""
    P = np.array(P, float); x = t * (len(P) - 1); i = min(int(x), len(P) - 2); f = x - i; a, b = P[i], P[i + 1]; ma = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]) / 2; mb = (P[min(i + 2, len(P) - 1)] - P[i]) / 2
    return a * (2 * f ** 3 - 3 * f ** 2 + 1) + ma * (f ** 3 - 2 * f ** 2 + f) + b * (3 * f ** 2 - 2 * f ** 3) + mb * (f ** 3 - f ** 2)
def curve(p, n=16): return np.array([bend(p, t) for t in np.linspace(0, 1, n)])
def fan(h, guides, N, w, k0, k1, **kw):
    """Many slim locks laid like shingles between guide curves, so the hair flows as one sheet."""
    for i in range(N):
        t = i / (N - 1); q = bend(guides, t) + h.r.normal(0, .0016, (len(guides[0]), 2)) * np.linspace(0, 1, len(guides[0]))[:, None]; k = k0 + (k1 - k0) * t + .004 * (i % 2)
        p = np.array([front(x, y, k) for x, y in curve(q)]); p[0] = HO + (p[0] - HO) * .93; h.lock(p, w * h.r.uniform(.86, 1.12), w * .42, normal=p - HO, **{**dict(tip=.0, root=.45, n=26, amp=.55, loose=.62, taper=.62, ridges=3, twist=.3, seg=10), **kw})
def side(h):
    """A deep side parting: slim overlapping locks swept across the forehead, and a soft curl by each ear."""
    fan(h, [[(.024, .232), (-.078, .216), (-.158, .134), (-.193, .044), (-.200, -.030)], [(.032, .226), (-.045, .192), (-.115, .124), (-.166, .044), (-.188, -.012)], [(.039, .219), (-.004, .166), (-.054, .113), (-.106, .066), (-.150, .028)], [(.045, .212), (.031, .152), (.003, .110), (-.032, .083), (-.066, .068)]], 13, .0245, 1.012, 1.060)
    fan(h, [[(.062, .228), (.122, .202), (.174, .122), (.197, .036), (.200, -.035)], [(.056, .220), (.090, .173), (.134, .110), (.170, .045), (.189, -.008)], [(.050, .212), (.067, .152), (.099, .101), (.137, .055), (.171, .014)]], 9, .0245, 1.012, 1.055)
    for s in (-1, 1):       # two soft strands that frame the face, one long and one fine
        for q, (w, ln, dx, dz) in enumerate(((.0115, 1., 0., 0.), (.0055, .74, .008, -.016))):
            h.lock(curve([V(s * (.140 + dx), .118, .100 + dz), V(s * (.168 + dx), .050, .098 + dz), V(s * (.186 + dx), -.030 * ln, .082 + dz), V(s * (.186 + dx), -.095 * ln, .068 + dz), V(s * (.174 + dx), -.150 * ln, .072 + dz), V(s * (.168 + dx), -.198 * ln, .088 + dz)]), w, w * .5, root=.3, tip=0, taper=.62, n=28, seg=9, ridges=3, amp=.4, loose=.45)
    for i in range(7): x = -.9 + 1.8 * i / 6; h.lock(h.arc(V(PX + x * .2, 1, .35 - .1 * (i % 3)), V(x * 1.02, .12 - .1 * (i % 2), .42 - .25 * (i % 2)), V(x * .9, .85, .6), 1.045, .05), .0013, .0013, seg=4, n=18, amp=0, root=.6)       # flyaways
    for s in (-1, 1):
        for t, via, tip in [(.10, (.86, .56, .40), (.196, -.005, .012)), (.17, (.92, .50, .18), (.202, -.012, -.035)), (.25, (.96, .46, .0), (.204, -.030, -.075))]: fr(h, A(t) - V(0, .02, .05), V(s * via[0], via[1], via[2]), V(s * tip[0], tip[1], tip[2]), .046, 1.005, .36)
def full(h):
    for lay in (0, 1):
        for i in range(13):
            x = -1 + 2 * (i + .5 * lay) / 12.5; X = x * .165; z = .178 * np.sqrt(max(.05, 1 - (X / .197) ** 2)) + .004 + .004 * lay
            fr(h, V(.10 + x * .42, 1.0, .30), V(x * .85, .72, 1.02), V(X, .034 - .045 * max(0, abs(x) - .72) / .28 + .006 * h.r.uniform(-1, 1), z), .027, 1.02 + .02 * lay)
    for s in (-1, 1): fr(h, A(.10), V(s * .85, .5, .5), V(s * .190, -.075, .085), .028); fr(h, A(.06), V(s * .8, .5, .6), V(s * .186, -.03, .100), .028)
def curtain(h):
    for s in (-1, 1):
        for via, tip, w in [((.30, .72, 1.02), (.112, .060, .160), .028), ((.42, .66, .92), (.140, .028, .148), .031), ((.60, .58, .78), (.166, -.015, .126), .032), ((.74, .52, .64), (.186, -.065, .100), .032), ((.86, .45, .48), (.200, -.120, .072), .031), ((.20, .78, 1.02), (.080, .090, .172), .022)]:
            fr(h, V(PX * .5 + s * .03, 1., .50), V(via[0] * s, via[1], via[2]), V(tip[0] * s, tip[1], tip[2]), w)
FRINGES = dict(side=side, full=full, curtain=curtain)

# ---- the salon's styles ----
def smooth(P, n=40, g=1.6): P = np.array(P, float); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; u = np.linspace(0, d[-1], n); q = gaussian_filter1d(np.stack([np.interp(u, d, P[:, i]) for i in range(3)], 1), g, axis=0, mode='nearest'); q[0], q[-1] = P[0], P[-1]; return q
def around_y(q, wave, per, ph0=0., top=-.03, side=.6):
    """Big waves that run through neighbouring locks together, the way brushed-out curls do."""
    r = unit(q * V(1, 0, 1) + V(0, 0, 1e-6)); t = np.stack([r[:, 2], 0 * r[:, 0], -r[:, 0]], 1); y = q[:, 1]; e = ss((top - y) / .14); x = -y / per * 2 * np.pi + ph0
    return q + r * (np.sin(x) * wave * e)[:, None] + t * (np.cos(x) * wave * side * e)[:, None]
def hang(h, p, to, w, wave=0., per=.24, ph0=0., curl=0., pull=.45, n=28, amp=1., **kw):
    """A lock that follows the head along p and then hangs freely to its tip. `curl` turns the end outwards (+) or under (-)."""
    p = np.array(p, float); e = np.array(to, float); q0 = p[-1]; t = unit(p[-1] - p[-2]); u = np.linspace(0, 1, 17)[1:, None]; c = q0 + t * np.linalg.norm(e - q0) * pull
    q = q0 * (1 - u) ** 2 + 2 * c * u * (1 - u) + e * u ** 2; r = unit(e * V(1, 0, 1)); q = q + r * (ss((u - .55) / .45) ** 1.4 * curl) + V(0, 1, 0) * abs(curl) * .5 * ss((u - .8) / .2)
    P = np.r_[p, q]; P = around_y(P, wave, per, ph0) if wave else P; l1 = np.linalg.norm(np.diff(p, axis=0), axis=1).sum(); l2 = np.linalg.norm(np.diff(np.r_[p[-1:], q], axis=0), axis=1).sum()
    h.lock(P, w, loose=l1 / (l1 + l2) * .82, n=n, amp=amp, **{**dict(taper=.55, tip=.10), **kw})
def drape(h, Y, R, w=.036, m=10, lays=(0, 1), lo=64, wave=0., per=.24, curl=0., drop=False, k0=.985, split=True, jag=.05, face=.075, **kw):
    """Loose hair all round the head. Y(f, lay) is how far down each lock comes; f runs from the face to the back."""
    m = [m, m, m + 1, m + 3][h.t]; sh = [1, .97, .90, .80][h.t]; R = R * [1, 1.03, 1.10, 1.14][h.t]
    for sd in (-1, 1):
        for lay in lays:
            for i in range(m - lay % 2):
                f = (i + .5 * (lay % 2)) / (m - .5); ph = np.radians(lo + (178 - lo) * f); a = part(.02 + .93 * f) + V(sd * .012, 0, 0); y = Y(f, lay)
                if drop: a = V(sd * np.sin(ph), .34 + .42 * max(0, -np.cos(ph)), np.cos(ph))
                E = V(sd * np.sin(ph), -.10 - .35 * max(0, -np.cos(ph)), np.cos(ph)); via = V(sd * np.sin(ph) * 1.1, .1, np.cos(ph) * 1.1) if drop else V(sd * (.35 + .75 * np.sin(ph)), .55, .55 - 1.55 * f)
                p2 = np.radians(np.interp(np.degrees(ph), [60, 98, 98.01, 178], [38, 60, 122, 178])) if split and y < -.3 else ph; fr = max(0, 1 - f * 3.2)
                y = y * sh * (1 - jag * h.r.random()); hang(h, h.tuck(h.arc(a, E, via, (k0 + .033 * lay) * h.vol, .03, 10), .09 * drop, .5), V(sd * (np.sin(p2) * R * (1 - .22 * fr) + .010 * lay), y + .02 * fr, np.cos(p2) * R - .010 + face * fr * (y < -.25)), w, wave=wave, per=per, ph0=.35 * lay + sd * .4, curl=curl if np.isscalar(curl) else curl(f, lay), **kw)
def plait(h, P, size, turns, O, seg=12, n=96, flat=.78):
    """Three strands braided along any path. O is the direction that faces out."""
    N = len(P); u = np.linspace(0, 1, N); T = unit(np.gradient(P, axis=0) + 1e-12); O = unit(O - (O * T).sum(1)[:, None] * T); S = unit(np.cross(T, O)); keep = h.solid; h.solid = None; size = np.broadcast_to(size, (N,))
    for k in range(3):
        ph = 2 * np.pi * (u * turns + k / 3.); c = P + S * (np.sin(ph) * size * .98)[:, None] + O * (np.sin(2 * ph) * size * .5)[:, None]
        h.lock(c, list(size * (1 + .16 * np.cos(2 * ph)) * 1.04), float(size.max()) * flat, twist=1.2, seg=seg, ridges=3, n=n, normal=S * (np.sin(ph) * .35)[:, None] + O * (np.cos(2 * ph) * .3 + 1.)[:, None], amp=0)
    h.solid = keep
def bow(h, c, out, up, R):
    """A soft satin bow with two loops and two tails, in the colour of her hair ties."""
    out = unit(out); up = unit(up - out * (up @ out)); x = np.cross(up, out); L = lambda P, w, n=22: h.lock(np.array([c + x * a + up * b + out * d for a, b, d in P]), w, .008, seg=10, n=n, kind=1, amp=0, normal=[out + up * .001] * len(P), twist=0)
    for s in (-1, 1):
        for q in (-1, 1): L(curve3([(0, .02 * q * R, 0), (s * .45 * R, q * .34 * R, .10 * R), (s * .92 * R, q * .36 * R, .13 * R), (s * 1.12 * R, 0, .12 * R)]), [R * .10, R * .24, R * .30, R * .30, R * .24, R * .16])
        L(curve3([(0, 0, -.02 * R), (s * .22 * R, -.42 * R, .06 * R), (s * .40 * R, -.95 * R, .02 * R), (s * .62 * R, -1.42 * R, .05 * R)]), [R * .08, R * .16, R * .19, R * .21, R * .20])
    h.ring(c + out * .06 * R, x, R * .13, R * .085)
def curve3(p, n=16): return [bend(p, t) for t in np.linspace(0, 1, n)]
def strands(h, L, w=.0075):
    """Loose strands: each one is a list of points."""
    for i, P in enumerate(L): h.lock(np.array(curve3(P, 18)), w * (1 - .25 * (i % 2)), None, root=.35, tip=0, taper=.6, n=24, seg=8, ridges=3, amp=.6, loose=.35)
def lined(h, N, k=.992, w=.036):
    """A close layer from the parting to one gathering point N, so nothing shows through from any side."""
    for sd in (-1, 1): 
        for i in range(8): a = part(-.02 + 1.0 * i / 7) + V(.012 * sd, 0, 0); h.lock(h.arc(a, N, V(sd * (1.05 - .25 * i / 7), .45 - .5 * i / 7, .4 - 1.5 * i / 7), k, .02, 14), w, .014, tip=.5, root=.5, n=16, seg=8, ridges=4)

def layers(h):
    """Long, bouncy layers that sweep away from the face and turn under at the ends."""
    seam(h); drape(h, lambda f, l: -.50 - .02 * f, .205, .040, 10, (0,), wave=.010, per=.34, curl=-.075, tip=.14, taper=.34, jag=.02)
    drape(h, lambda f, l: -.42 - .03 * f, .226, .039, 10, (1,), wave=.012, per=.34, curl=-.070, tip=.12, taper=.36, jag=.02)
    drape(h, lambda f, l: -.31 - .05 * f, .232, .037, 9, (2,), lo=74, wave=.012, per=.34, curl=-.055, split=False, tip=.10, taper=.4, jag=.02)
    for sd in (-1, 1):      # the sweep: along the cheek, away from the jaw, back in at the collar
        for i, (y, o) in enumerate(((-.16, -.030), (-.235, -.035), (-.31, -.040))): hang(h, h.arc(part(.05 + .07 * i) + V(sd * .02, 0, 0), V(sd * .99, -.06 - .1 * i, .36 - .14 * i), V(sd * .92, .62, .55 - .2 * i), 1.045 + .012 * i, .035, 10), V(sd * (.198 + .008 * i), y, .080 - .012 * i), .030, wave=.010, per=.30, ph0=.5, curl=o, tip=.04, taper=.6)
def wolf(h):
    """A shaggy cut: a full feathery crown, choppy layers that flick out softly, thin lengths behind."""
    seam(h); drape(h, lambda f, l: -.235 - .16 * f, .172, .034, 10, (0,), wave=.008, per=.20, curl=.012, jag=.14, tip=.04, taper=.6, split=False)
    drape(h, lambda f, l: -.155 - .10 * f, .192, .035, 10, (1,), wave=.009, per=.19, curl=.020, jag=.20, tip=.04, taper=.6, split=False)
    drape(h, lambda f, l: -.075 - .05 * f, .204, .034, 10, (2,), lo=58, curl=.022, jag=.30, tip=.05, taper=.6, split=False, face=.03)
    for sd in (-1, 1):
        for i in range(9):
            f = i / 8; ph = np.radians(66 + 108 * f); E = V(sd * np.sin(ph), .30 - .22 * f, np.cos(ph)); hang(h, h.arc(part(.03 + .85 * f) + V(sd * .05, 0, 0), E, V(sd * (.35 + .7 * np.sin(ph)), .85, .5 - 1.4 * f), 1.05, .045, 9), onhair(E, 1.10) + V(0, -.070 - .02 * (i % 2), 0), .034, curl=.010, tip=.05, taper=.65, n=18, pull=.35)
def lowbun(h):
    """Brushed smooth and tied low at the back."""
    seam(h); N = V(.0, -.46, -.90); 
    for sd in (-1, 1):
        for lay, (nn, k) in enumerate(((12, .985), (11, 1.012))):
            for i in range(nn): t = (i + .5 * lay) / (nn - .5); e = N + V(sd * .20 * (1 - t), .20 * (t - .55), .10 * (1 - t)); h.lock(h.arc(part(t) + V(sd * .05, 0, 0), e, V(sd * (1.14 - .98 * t ** 1.6), .40 - .10 * t, .62 - 2.05 * t), k, .028, 18), .033, .015, tip=.6, root=.5, n=24, seg=9, ridges=5)
        for lay in (0, 1):
            for i in range(6): x = sd * (.08 + .82 * (i + .5 * lay) / 6); st = V(x, -.86 + .46 * abs(x), -np.sqrt(max(.03, 1 - x * x)) * .72); h.lock(h.tuck(h.arc(st, N + V(sd * .12, -.04, 0), unit(st) + unit(N) + V(0, -.05, -.1), .99 + .02 * lay, .02, 14), -.04, .3), .030, .014, tip=.6, root=.25, n=16, seg=8, ridges=4)
    d = unit(V(0, -.28, -1)); g = onhair(N, 1.0); h.ring(g + d * .010, d, .046, .010); h.ball(g + d * .055, .076, d, 84)
def tousled(h, c, R, ax):
    """A big soft bun made of loops that do not quite line up."""
    ax = unit(ax); e1 = unit(np.cross(ax, V(.2, .1, 1))); e2 = np.cross(ax, e1)
    if h.t == 3: h.ball(c, R * 1.04, ax, 105, 2); return
    h.ball(c - ax * R * .06, R * .74, ax, 60)
    for i in range(15):
        a0 = i * 2.4; tl = unit(ax + (e1 * np.cos(a0) + e2 * np.sin(a0)) * (.35 + .75 * h.r.random())); f1 = unit(np.cross(tl, V(.3, .2, 1))); f2 = np.cross(tl, f1); u = np.linspace(0, 1, 30); a = a0 + u * h.r.uniform(3.6, 5.4); r = R * h.r.uniform(.74, 1.0) * (.90 + .16 * np.sin(u * 3.14)); z = R * h.r.uniform(-.30, .45)
        p = c + tl * z * (1 - .5 * u)[:, None] + f1 * (np.cos(a) * r)[:, None] + f2 * (np.sin(a) * r)[:, None]; h.lock(p, [R * .06, R * .20, R * .24, R * .23, R * .17, R * .02], R * .17, seg=9, n=26, ridges=4, twist=1., normal=p - c, amp=.5, loose=.99)
    for i in range(7): a = i * .9 + .3; d = unit(e1 * np.cos(a) + e2 * np.sin(a) + ax * h.r.uniform(-.2, .7)); t = unit(np.cross(ax, d)); b = c + d * R * .80; h.lock(np.array(curve3([b - t * .03, b + d * .022, b + d * .034 + t * .022, b + d * .030 + t * .050 - V(0, .012, 0)], 10)), .0085, None, root=.5, tip=0, taper=.7, n=12, seg=7, ridges=3, amp=.5)
def messybun(h):
    """Piled up on top in a hurry, with soft strands left out."""
    G = V(0, 1, -.18); h.comb(G, np.linspace(0, 2 * np.pi, 24, endpoint=False), .031, 1.012, .016); d = unit(V(.05, 1, -.24)); h.ring(onhair(G, 1.04), d, .056, .012); tousled(h, onhair(G, 1.) + d * .082, .100, d)
    for s in (-1, 1): strands(h, [[onhair(V(s * .93, .20, .42), 1.0), V(s * .206, .00, .070), V(s * .200, -.075, .062), V(s * .184, -.140, .072), V(s * .192, -.185, .088)], [onhair(V(s * .98, .05, .10), 1.0), V(s * .216, -.035, .004), V(s * .206, -.100, -.004), V(s * .190, -.150, .006)]], .0105)
    strands(h, [[onhair(V(x, -.66, -.74), 1.0), onhair(V(x * 1.1, -.92, -.62), 1.06), V(x * .17, -.168 - .02 * (i % 2), -.125), V(x * .15 + .012, -.215 - .015 * (i % 3), -.140)] for i, x in enumerate((-.62, -.34, .05, .38, .66))], .0095)
def upper(h, G, sh=.012, k=1.02):
    """The top half brushed back to a point, over loose hair."""
    for lay in (0, 1):
        for i in range(17): a = -1.75 + 3.5 * (i + .5 * lay) / 16.5; c = np.cos(a); st = V(np.sin(a), -.06 + .70 * max(c, 0), c); h.lock(h.tuck(h.arc(st, G, unit(st) + unit(G) + V(0, .3, 0), k + sh * lay, .035, 16)), .033, .015, tip=.5, root=.22, n=18, seg=9, ridges=5)
def halfbow(h):
    """Half up with a satin bow, soft waves below."""
    drape(h, lambda f, l: -.47 - .03 * f, .196, .038, 9, wave=.021, per=.205, curl=-.015, drop=True, tip=.13, taper=.36); G = V(0, .80, -.66); upper(h, G)
    for lay in (0, 1):
        for i in range(8): x = -.62 + 1.24 * (i + .5 * lay) / 7.5; hang(h, h.arc(G + V(x * .22, 0, 0), V(x, -.18, -.95), V(x * .9, .55, -1.25), 1.045 + .02 * lay, .03, 9), V(x * .235, -.40 * [1, .97, .9, .82][h.t] + .03 * (i % 3), -.232), .034, wave=.019, per=.205, curl=-.01, tip=.13, taper=.36)
    g = onhair(G, 1.10); bow(h, g + V(0, .010, -.004), V(0, .60, -.80), V(0, .8, .6), .118)
def sidewaves(h):
    """A deep parting and big glossy waves brought over one shoulder."""
    seam(h); S = -1; ln = [1, .98, .93, .84][h.t]
    def go(p, x, z, y, w, ph=0., **kw): hang(h, p, V(x, y * ln, z), w, wave=.024, per=.200, ph0=ph, curl=-.010, n=38, amp=.8, **{**dict(tip=.05, taper=.42), **kw})
    for lay in (0, 1):
        for i in range(10):         # the full side
            f = (i + .5 * lay) / 9.5; ph = np.radians(58 + 118 * f); E = V(S * np.sin(ph), -.12 - .30 * max(0, -np.cos(ph)), np.cos(ph)); go(h.arc(part(.02 + .9 * f) + V(S * .02, 0, 0), E, V(S * (.4 + .75 * np.sin(ph)), .60, .62 - 1.55 * f), (.99 + .04 * lay) * h.vol, .040, 10), S * (.120 + .085 * np.sin(f * 2.6) + .012 * lay), .135 - .125 * f + .012 * lay, -.50 - .03 * np.sin(f * 7), .038, .3 * lay)
        for i in range(10):         # the other side is brushed behind the ear and round the back
            t = (i + .5 * lay) / 9.5; m = V(.97 - .55 * t, -.22 - .20 * t, -.16 - .74 * t); p = h.arc(part(t) + V(.05, 0, 0), m, V(1.08, .45 - .2 * t, .45 - 1.55 * t), .985 + .028 * lay, .03, 9); q = h.arc(m, V(-.62, -.62, -.62), V(.10, -.72 + .3 * t, -1.25), .975 + .025 * lay, .015, 10)
            go(np.r_[p, q[1:]], S * (.165 + .035 * np.cos(i * 2.4)), .050 + .045 * np.sin(i * 2.4), -.44 - .05 * (i % 3) / 2, .036, .2, root=.5)
    for i in range(8): x = -.7 + 1.45 * i / 7; go(h.arc(V(x * .4 + .06, .66, -.86), V(-.66 + .1 * x, -.55, -.62), V(x, -.30, -1.28), .992 + .014 * (i % 2), .03, 12), S * (.170 + .02 * (i % 3)), .02 + .010 * i, -.45, .042, .1)
    strands(h, [[onhair(V(.90, .22, .45), 1.0), V(.203, .0, .068), V(.192, -.07, .072), V(.176, -.130, .088), V(.190, -.178, .096)]], .010)
def bubble(h):
    """A high ponytail tied again and again, so it puffs out into bubbles."""
    G = V(0, .93, -.62); h.comb(G, np.linspace(0, 2 * np.pi, 24, endpoint=False)); g = onhair(G, 1.05); d = unit(V(0, .62, -1)); h.ring(g, V(0, .8, -1), .032, .012)
    C = np.array(curve3([g, g + d * .085 + V(0, .012, 0), g + V(0, -.050, -.165), g + V(0, -.19, -.190), g + V(0, -.34, -.182), g + V(0, -.50, -.165)], 90)); D = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]; D /= D[-1]; at = lambda u: np.stack([np.interp(u, D, C[:, i]) for i in range(3)], 1)
    T = unit(np.gradient(C, axis=0)); X = V(1, 0, 0); cut = [0, .245, .465, .665, .845]; Rm = [.060, .062, .056, .048]; fat = [1, 1.04, 1.12, 1.18][h.t]
    for b in range(4):
        u = np.linspace(cut[b], cut[b + 1], 14); P = at(u); t = np.stack([np.interp(u, D, T[:, i]) for i in range(3)], 1); o = unit(np.cross(t, X)); r = Rm[b] * fat * np.sin(np.linspace(.12, np.pi - .12, 14)) ** .62
        for lay, m in ((0, 9), (1, 11)):
            for i in range(m): a = (i + .5 * lay) / m * 2 * np.pi + b * .5; k = r * (.62 + .34 * lay); n0 = X * np.cos(a) + o * np.sin(a); h.lock(P + n0 * k[:, None], Rm[b] * .34, Rm[b] * .22, root=.55, tip=.55, taper=.25, n=16, seg=9, ridges=4, normal=n0, amp=.6, loose=.12)
        e = at(np.array([cut[b + 1]]))[0]; h.ring(e, t[-1], .0185, .0085)
    e = at(np.array([cut[4]]))[0]; td = unit(T[-3])
    for i in range(12): a = i * 2.4; r = .030 * np.sqrt((i + .5) / 12); o = V(np.cos(a) * r, 0, np.sin(a) * r); h.lock([e - td * .008 + o * .3, e + td * .03 + o * 1.2, e + td * .075 + o * 1.35, e + td * (.118 - .012 * (i % 3)) + o * .7], .017, .011, root=.6, tip=0, taper=.7, n=14, seg=8, ridges=3, loose=.2, normal=o + V(0, 0, -1e-3))
def bunstails(h):
    """Two little buns up high, each letting a long tail go."""
    seam(h)
    for s in (-1, 1):
        G = V(s * .70, .78, -.06); h.comb(G, s * np.linspace(.06, np.pi - .02, 13), .030, split=s); backfill(h, G, s); d = unit(G); g = onhair(G, 1.0); h.ring(onhair(G, 1.04), d, .038, .010)
        n = [13, 13, 14, 14][h.t]; ln = [.60, .59, .55, .47][h.t]; fat = [1, 1.1, 1.35, 1.5][h.t]
        for i in range(n):      # out from under the bun, over the ear and down in front of the shoulder
            a = i * 2.4; r = np.sqrt((i + .5) / n); o = V(np.cos(a), 0, np.sin(a)) * r * .034 * fat; b = g + V(s * .046, .014, 0); y = -ln * (1 - .15 * r * h.r.random()); q = curve3([b + o * .3, b + V(s * .040, .008, .006) + o * .7, b + V(s * .072, -.055, .014) + o, V(s * .250, -.02, .030) + o * 1.15, V(s * .236, -.17, .058) + o * 1.2, V(s * .212, b[1] + y * .85, .096) + o * 1.0, V(s * .222, b[1] + y, .108) + o * .35], 22)
            h.lock(around_y(np.array(q), .009, .26, s * .4), .029, .018, loose=.12, root=.5, n=28, normal=o + V(s * .002, 0, 1e-3), taper=.6, tip=.05)
        h.ball(g + d * .052, .062, d, 66)
def halo(a): return V(np.sin(a) * 1.0, .20 + .60 * np.cos(a) ** 1 if np.cos(a) > 0 else .20 + .62 * np.cos(a), .06 + .52 * np.cos(a) if np.cos(a) > 0 else .06 + .95 * np.cos(a))
def crown(h):
    """One braid that goes all the way round like a crown."""
    seam(h); A_ = np.linspace(np.pi - .1, 3 * np.pi + .1, 210); D_ = np.array([halo(a) for a in A_]); nr = unit(D_); P = gaussian_filter1d(onhair(D_, 1.075), 4, axis=0, mode='nearest'); plait(h, P, .0235, 9 * (1 + .1 / np.pi), nr, 11, 110, .8)
    for lay in (0, 1):
        for i in range(30):
            a = (i + .5 * lay) / 30 * 2 * np.pi; c = np.cos(a); nape = ss((-c - .08) / .40); st = V(np.sin(a), -.24 + .86 * max(c, 0) ** .9 - 1.32 * nape + .05 * lay, c); e = halo(a + .10); h.lock(h.tuck(h.arc(st, e, unit(st) + unit(e) + V(.10 * np.cos(a), 0, 0), .99 + .022 * lay, .02, 12), .11 - .20 * nape, .3), .031, .014, tip=.7, root=.25, n=14, seg=8, ridges=4)
            if lay == 0 or i % 2: t = .10 + .80 * (1 - c) / 2; s = 1 if np.sin(a) >= 0 else -1; r0 = part(t) + V(.02 * s, 0, 0); h.lock(h.arc(r0, e, unit(r0) + unit(e) + V(0, .10, 0), .992 + .012 * lay, .022, 12), .038, .015, tip=.7, root=.5, n=14, seg=8, ridges=4)
    for s in (-1, 1): strands(h, [[onhair(V(s * .93, .16, .40), 1.0), V(s * .205, -.01, .066), V(s * .196, -.080, .066), V(s * .182, -.135, .078), V(s * .190, -.178, .090)]], .0095)
    strands(h, [[onhair(V(x, -.70, -.70), 1.0), onhair(V(x * 1.05, -.92, -.60), 1.05), V(x * .16, -.170, -.120), V(x * .14, -.205, -.132)] for x in (-.5, .1, .55)], .008)
def boxbraids(h):
    """Long slim braids, some tied up in a knot on top."""
    G = V(0, .98, -.30); d = unit(G); g = onhair(G, 1.05); ln = .60
    def slim(P, w, turns, n=96): P = smooth(P, 110, 1.4); P = h.around(P, np.full(110, w * 2.4)) if h.solid else P; u = np.linspace(0, 1, 110); plait(h, P, w * (1.08 - .30 * u) * np.clip(.55 + u * 12, 0, 1), turns, unit(P * V(1, .25, 1) + V(0, .02, 0)), 5, n, .85); return P
    for lay in (0, 1):      # hair laid flat between the partings
        for i in range(20): a = -1.85 + 3.7 * (i + .5 * lay) / 19.5; c = np.cos(a); st = V(np.sin(a), -.08 + .70 * max(c, 0), c); h.lock(h.tuck(h.arc(st, G, unit(st) + unit(G) + V(0, .28, 0), .985 + .012 * lay, .02, 14)), .030, .012, tip=.5, root=.22, n=14, seg=7, ridges=4)
    for i in range(13): a = -1.62 + 3.24 * i / 12; c = np.cos(a); st = V(np.sin(a), .02 + .62 * max(c, 0), c); slim(h.tuck(h.arc(st, G, unit(st) + unit(G) + V(0, .3, 0), 1.035, .022, 20), .12, .16), .0100, 6, 28)
    for sd in (-1, 1):
        for lay in (0, 1):
            for i in range(8 - lay):
                f = (i + .5 * lay) / 7.; ph = np.radians(70 + 106 * f); a = V(sd * np.sin(ph), .56 + .34 * max(0, -np.cos(ph)) - .16 * lay, np.cos(ph)); E = V(sd * np.sin(ph), -.14 - .30 * max(0, -np.cos(ph)), np.cos(ph)); p2 = np.radians(np.interp(np.degrees(ph), [60, 98, 98.01, 176], [40, 62, 122, 179])); R = .196 + .014 * (1 - lay)
                p = h.tuck(h.arc(a, E, V(sd * np.sin(ph) * 1.1, .1, np.cos(ph) * 1.1), 1.0 + .022 * (1 - lay), .02, 14), .13, .55); e = V(sd * np.sin(p2) * R, -ln + .07 * h.r.random(), np.cos(p2) * R + .035 * (f < .27)); u = np.linspace(0, 1, 16)[1:, None]; t = unit(p[-1] - p[-2]); c = p[-1] + t * .20; q = p[-1] * (1 - u) ** 2 + 2 * c * u * (1 - u) + e * u ** 2
                P = slim(np.r_[p, q], .0118, 13.5, 56); z = P[-1]; h.ring(z, V(0, 1, 0), .0085, .0045) if (i + lay) % 3 == 0 else None
                for j in range(2): h.lock([z + V(0, .01, 0), z + V(.003 * (j * 2 - 1), -.014, 0), z + V(.004 * (j * 2 - 1), -.034 - .006 * j, .003)], .0072, .006, root=.7, tip=0, n=6, seg=5, ridges=2, amp=0)
    for i in range(9): x = -.8 + 1.6 * i / 8; h.lock(h.arc(V(x, .30, -np.sqrt(max(.05, 1 - x * x))), V(x * .85, -.62, -.75), V(x, -.2, -1.1), .985, .02, 10), .040, .014, tip=.6, root=.4, n=12, seg=7, ridges=4)
    h.ring(g + d * .006, d, .036, .011); c = g + d * .060; e1 = unit(np.cross(d, V(.2, .1, 1))); e2 = np.cross(d, e1)
    for j in range(5): u = np.linspace(0, 1, 60); a = u * 2 * np.pi * 1.35 + j * 1.257; la = -1.0 + 2.1 * u; R = .066; rr = R * np.cos(la) * .84 + .004; P = c + (np.cos(a) * rr)[:, None] * e1 + (np.sin(a) * rr)[:, None] * e2 + (np.sin(la) * R * .80)[:, None] * d; plait(h, P, .0125, 7, P - c, 5, 44, .9)
STYLES.update(layers=layers, lowbun=lowbun, messybun=messybun, halfbow=halfbow, sidewaves=sidewaves, bubble=bubble, bunstails=bunstails, wolf=wolf, crown=crown, boxbraids=boxbraids)

# ---- short styles for the guys, laid straight on the scalp ----
_scalp = None
def on(P, off=0.):
    """Move points onto the scalp (ears left out), then lift them off it."""
    global _scalp
    if _scalp is None:
        from scipy.spatial import cKDTree
        B = pickle.load(open('/tmp/girl/body.pkl', 'rb')); v = (B['head']['v'] - B['HC']) @ np.linalg.inv(B['HR']).T; v = v[(np.abs(v[:, 0]) < .1735) & (v[:, 1] > -.20)]; d = v - HO; r = np.linalg.norm(d, axis=1); _scalp = cKDTree(d / r[:, None]), r
    P = np.atleast_2d(np.array(P, float)); d = unit(P - HO); q, i = _scalp[0].query(d, 24); w = np.exp(-(q / .06) ** 2) + 1e-9; r = (_scalp[1][i] * w).sum(1) / w.sum(1)
    return HO + d * (r + np.broadcast_to(off, len(P)))[:, None]
def low(a):
    """Where hair ends at each angle round the head (degrees from the front): temple, sideburn, over the ear, down to the nape."""
    return np.interp(a, [50, 60, 66, 80, 84, 104, 118, 140, 180], [.075, .050, -.030, -.036, .020, .014, -.070, -.118, -.128])
def around(a, y, off=0.): a = np.radians(a); return on([[.17 * np.sin(a), y, .17 * np.cos(a)]], off)[0]
def sides(h, top=.140, off=(.014, .003), w=.019, rows=1, n=17, back=9., a0=57, a1=180, ln=0, tip=.6):
    """Clippered sides and back: smooth locks from the top down that melt into the skin at the hairline."""
    for sd in (-1, 1):
        for r in range(2):
            for i in range(n):
                a = a0 + (a1 - a0) * (i + .5 * r) / (n - .5); lo = low(min(180, a + back)) - .004; y0 = top - .012 * r; u = np.linspace(0, 1, 12)
                k = .45 + .55 * min(1, i / 3); P = np.array([around(min(180, a + back * t), y0 + (lo - y0) * t, np.interp(t, [0, .12, .75, 1], [off[0] * .2, (off[0] + .002 * r) * k, (off[1] + .001 * r) * k, -.0045])) for t in u]) * V(sd, 1, 1); h.lock(P, w, .0052, loose=.9, root=.8, tip=tip, taper=.3, n=13, seg=8, ridges=6, amp=0)
def nubs(h, m, L, w, keep, jit=.16, hook=.16):
    """Rounded tufts of tight curls all over; `keep` says how long they are at a point, or 0 for none."""
    for i in range(m):
        z = 1 - 1.75 * (i + .5) / m; a = i * 2.39996; q = np.sqrt(1 - z * z); d = V(np.cos(a) * q, z, np.sin(a) * q); p = on([HO + d * .18], -.002)[0]; k = keep(p, np.degrees(np.arctan2(abs(p[0]), p[2])))
        if k <= 0: continue
        e = unit(d + h.r.normal(0, jit, 3)); l = L * k * h.r.uniform(.88, 1.12); t = unit(np.cross(e, h.r.normal(0, 1, 3))); u = np.linspace(0, 1, 6)[:, None]; h.lock(p + e * l * u + t * l * hook * u ** 2, [w * .75, w, w * 1.08, w * .92, w * .5], w * .92, n=9, seg=8, ridges=4, twist=5, amp=0)
def sweep(h, p0, p1, p2, up, w, th=.5, lean=0., n=16, **kw):
    """A lock from p0 over p1 to p2 on the head. `up` is how high it stands at the root, the middle and the tip."""
    u = np.linspace(0, 1, 14); p0, p1, p2 = V(*p0), V(*p1), V(*p2); q = p0 * ((1 - u) ** 2)[:, None] + 2 * p1 * (u * (1 - u))[:, None] + p2 * (u ** 2)[:, None]; o = np.interp(u, np.linspace(0, 1, len(up)), up); o = gaussian_filter1d(o, 1.2, mode='nearest'); q = on(q, o); q[:, 2] += lean * np.sin(np.pi * np.clip(u * 1.6, 0, 1)) ; h.lock(q, w, w * th, n=n, seg=9, ridges=5, **kw)
def quiff(h):
    """Short sides, long on top, swept up off the forehead and over to one side."""
    sides(h, .150, (.016, .003)); r = h.r.uniform
    for z, m, up in ((-.13, 7, .024), (-.07, 8, .034), (-.01, 9, .042), (.045, 10, .048)):       # rows from the crown to the front
        for i in range(m): x = .118 - .235 * i / (m - 1); sweep(h, (x, .21, z + .03), (x - .035, .24, z - .035), (x - .062, .20, z - .105), (.004, up + r(-.004, .004), up * .75, .012), .026, .5, root=.6, tip=.25, taper=.6, amp=.5, loose=.5)
    for lay in (0, 1, 2):       # the front rises off the hairline
        m = 11 - lay
        for i in range(m): x = .108 - .212 * (i + .4 * (lay % 2)) / (m - 1); k = 1 - .35 * abs(x + .02) / .1; sweep(h, (x, .128 + .016 * lay, .145), (x - .012, .215, .115 - .02 * lay), (x - .066 - r(0, .012), .235, -.005 - .02 * lay), (.001, (.046 + .006 * lay) * k, (.058 + .004 * lay) * k, .040 * k, .020), .025, .55, lean=.012 * k, root=.55, tip=.22, taper=.62, amp=.5, loose=.45)
def crop(h):
    """Textured crop: everything pushed forward into a short choppy fringe, sides faded."""
    sides(h, .145, (.014, .002)); r = h.r.uniform
    for row, (z, m) in enumerate(((-.150, 8), (-.105, 9), (-.055, 10), (-.005, 11), (.040, 11), (.080, 11))):
        for i in range(m):
            x = -.122 + .244 * (i + .5 * (row % 2)) / (m - .5); x = x * (1 - .25 * (row == 0)); dx = r(-.022, .022); up = .020 + r(0, .014); sweep(h, (x, .20 if row else .15, z), (x + dx * .4, .23, z + .04), (x + dx, .20 if row < 4 else .155, z + .088), (.004, up, up + .006, .014), .022, .5, root=.6, tip=.12, taper=.7, amp=.5, loose=.5)
    for lay in (0, 1):
        for i in range(12 - lay): x = -.106 + .212 * (i + .5 * lay) / 11; sweep(h, (x * .95, .20, .085), (x, .165, .135), (x + r(-.016, .016), .094 + .012 * lay + r(-.007, .009) + .05 * abs(x), .155), (.012, .024 + .005 * lay, .022 + .004 * lay, .011), .021, .45, root=.6, tip=.10, taper=.6, amp=.4, loose=.5)
def curltop(h):
    """A crown of loose curls over short sides."""
    sides(h, .135, (.015, .003)); keep = h.t; h.t = 2; top = lambda p, an: 1. if p[1] > (.118 if an > 45 else .126) else 0
    nubs(h, 150, .044, .0185, top, .34, .55)
    for i in range(15): x = -.106 + .212 * (i % 8) / 7 + .012 * (i > 7); p = on([[x, .130 + .012 * (i > 7), .15]], .006)[0]; e = unit(V(x * 3 + h.r.normal(0, .3), .30 + h.r.normal(0, .25), 1)); L = .042; u = np.linspace(0, 1, 7)[:, None]; h.lock(p + e * L * u + V(h.r.normal(0, .3), -.55, 0) * L * u ** 2, [.013, .018, .019, .016, .008], .016, n=10, seg=8, ridges=4, twist=6, amp=0)       # curls tumble over the forehead
    h.t = keep
def afro(h):
    """A short rounded natural, tapered at the ears and neck."""
    def k(p, an):
        lo = low(an) if an > 50 else .120 - .02 * (an / 50) ** 4
        return 0 if p[1] < lo + .004 else .42 + .58 * ss((p[1] - lo) / .14) if an > 50 else .85
    nubs(h, 330, .046, .0175, k, .12)
def flow(h):
    """Grown out and pushed back from the face, down to the collar."""
    r = h.r.uniform
    for sd in (-1, 1):
        for lay in (0, 1, 2):
            m = 9
            for i in range(m):
                f = (i + .33 * lay) / (m - .4); a = 60 + 118 * f; x0 = sd * (.012 + .012 * lay); z0 = .135 - .27 * f; y1 = np.interp(f, [0, .25, .5, 1], [.055, .02, -.05, -.10]) + .035 * lay; P0 = on([[x0, .22 if f > .15 else .145, z0]], .010)[0]; q = around(min(180, a + 18), y1, .026 + .004 * lay) * V(sd, 1, 1); mid = around(a, .16, .040 + .006 * lay) * V(sd, 1, 1)
                e = around(min(180, a + 34), y1 - .075 - .03 * f + r(-.01, .01), .030 + .008 * lay) * V(sd, 1, 1); h.lock([P0, on([P0 * .5 + mid * .5 + V(0, .03, 0)], .046)[0], mid, q, e], .033, .015, loose=.55, root=.55, tip=.15, n=20, seg=9, ridges=5)
        for i in range(7): x = sd * (.010 + .100 * i / 6); sweep(h, (x, .128 - .03 * (i / 6) ** 2, .145), (x * 1.25, .24, .10), (x * 1.5 + sd * .02, .19, -.06), (.001, .042 - .012 * i / 6, .050 - .014 * i / 6, .040), .030, .5, lean=.008, root=.5, tip=.3, amp=.6, loose=.5)
def curtains(h):
    """Middle parting, ear length, two soft wings framing the face."""
    r = h.r.uniform; sides(h, .10, (.018, .004), a0=60)
    for sd in (-1, 1):
        for lay in (0, 1, 2):
            m = 8
            for i in range(m):
                f = (i + .33 * lay) / (m - .4); a = 66 + 112 * f; z0 = .125 - .275 * f; P0 = on([[sd * .008, .22 if f > .12 else .16, z0]], .012)[0]; mid = around(a, .165, .042 + .005 * lay) * V(sd, 1, 1); y1 = np.interp(f, [0, .4, 1], [.02, .0, -.05]) + .032 * lay; q = around(a + 2, y1 + .05, .040) * V(sd, 1, 1); e = around(a + 5, y1 + r(-.008, .008), .020) * V(sd, 1, 1)
                h.lock([P0, on([P0 * .5 + mid * .5 + V(0, .03, 0)], .046)[0], mid, q, e], .032, .015, loose=.6, root=.55, tip=.15, n=20, seg=9, ridges=5)
        for lay in (0, 1):      # the wings
            for i in range(6): f = i / 5; h.lock([on([[sd * .006, .158 + .035 * f, .13 - .03 * f]], .008)[0], on([[sd * (.030 + .01 * f), .165 + .03 * f, .14]], .040 + .006 * lay)[0], on([[sd * (.088 + .012 * f), .115 + .015 * f, .135]], .034 + .006 * lay)[0], on([[sd * (.132 + .010 * f), .055 + .02 * f, .105 - .01 * f]], .026)[0], on([[sd * (.160 + .004 * f), .018 + .012 * f - .012 * lay, .080 - .016 * f]], .026)[0]], .024, .011, loose=.62, root=.5, tip=.12, n=20, seg=9, ridges=5)
def manbun(h):
    """Pulled back into a small knot, sides clippered."""
    sides(h, .118, (.009, .002)); G = V(0, .80, -.75); g = on([HO + unit(G) * .18], .012)[0]
    for lay in (0, 1):
        for i in range(22):
            a = -np.pi + 2 * np.pi * (i + .5 * lay) / 22; an = abs(np.degrees(a)); y = .130 if an < 50 else np.interp(an, [50, 70, 130, 180], [.125, .112, .080, .055]); P0 = on([[.17 * np.sin(a), y, .17 * np.cos(a)]], .001)[0]; u = np.linspace(0, 1, 9)[:, None]; mid = (P0 + g) / 2 + V(0, .05 if an < 120 else 0, 0); q = P0 * (1 - u) ** 2 + 2 * mid * u * (1 - u) + g * u ** 2
            h.lock(on(q, np.interp(u[:, 0], [0, .15, .6, 1], [.002, .013 + .006 * lay, .017 + .006 * lay, .012])), .027, .010, tip=.5, root=.5, n=16, seg=9, ridges=6)
    d = unit(G); h.ring(g + d * .008, d, .026, .008); h.ball(g + d * .038, .042, d, 60)
GUYS = dict(quiff=(quiff, (0, 1)), crop=(crop, (0, 1)), curltop=(curltop, (2, 3)), afro=(afro, (3,)), flow=(flow, (1,)), curtains=(curtains, (0, 1)), manbun=(manbun, (0, 1)))

# ---- bake ----
def tris(n, seg):
    i, j = np.meshgrid(np.arange(n - 1), np.arange(seg), indexing='ij'); j2 = (j + 1) % seg; a, b, c, d = i * seg + j, i * seg + j2, (i + 1) * seg + j, (i + 1) * seg + j2
    return np.concatenate([np.stack([a, b, c], -1).reshape(-1, 3), np.stack([b, d, c], -1).reshape(-1, 3)])
def job(a):
    name, ti, fringe = a; B = pickle.load(open('/tmp/girl/body.pkl', 'rb')); HR, HC = B['HR'], B['HC']; h = Hair(ti); h.solid = None if fringe else (HR, HC, B['SOLID']); (GUYS[name][0] if name in GUYS else (FRINGES if fringe else STYLES)[name])(h)
    v = np.concatenate([l['v'].reshape(-1, 3) for l in h.L]); o = np.cumsum([0] + [l['n'] * l['seg'] for l in h.L]); t = np.concatenate([tris(l['n'], l['seg']) + k for l, k in zip(h.L, o)])
    vw = v @ HR.T + HC; nn = np.array(trimesh.Trimesh(vw, t, process=False).vertex_normals)
    c = np.concatenate([np.repeat(l['v'].mean(1)[:, None], l['seg'], 1).reshape(-1, 3) for l in h.L]) @ HR.T + HC
    if ((vw - c) * nn).sum() < 0: nn = -nn
    hd, bd = B['head'], B['body']; P = [vw, hd['v']] + [p['v'] for p in bd]; N = [nn, hd['n']] + [p['n'] for p in bd]; F = [t, hd['t']] + [p['t'] for p in bd]; of = np.cumsum([0] + [len(x) for x in P])
    tm = trimesh.Trimesh(np.concatenate(P), np.concatenate([f + k for f, k in zip(F, of)]), process=False); R = trimesh.ray.ray_pyembree.RayMeshIntersector(tm)
    AV, AN = np.concatenate(P), np.concatenate(N); AN = AN / (np.linalg.norm(AN, axis=1)[:, None] + 1e-9); K = 48; g = np.arange(K) + .5; phi = np.pi * (1 + 5 ** .5) * g; rr = np.sqrt(g / K); loc = np.stack([np.cos(phi) * rr, np.sin(phi) * rr, np.sqrt(1 - g / K)], 1)
    up = np.where(np.abs(AN[:, 1:2]) < .9, [[0, 1., 0]], [[1., 0, 0]]); t1 = unit(np.cross(up, AN)); t2 = np.cross(AN, t1); occ = np.zeros(len(AV)); o0 = AV + AN * .0024
    for l in loc: L, ri, _ = R.intersects_location(o0, t1 * l[0] + t2 * l[1] + AN * l[2], multiple_hits=False); np.add.at(occ, ri, np.exp(-np.linalg.norm(L - o0[ri], axis=1) / .11))
    ao = 1 - occ / K; rng = np.random.default_rng(1); sun = unit(V(-.42, .78, .62)); sh = np.zeros(len(AV)); NS = 14
    for _ in range(NS): d = unit(sun + rng.normal(0, .13, 3)); sh += ~R.intersects_any(AV + AN * .004, np.tile(d, (len(AV), 1)))
    sh /= NS
    for i in range(1, len(P)):
        T = F[i]; m = len(P[i]); e = np.r_[T[:, :2], T[:, 1:], T[:, ::2]]; W = coo_matrix((np.ones(2 * len(e)), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), (m, m)).tocsr(); dg = np.asarray(W.sum(1)).ravel() + 1e-9
        for X in (ao, sh):
            x = X[of[i]:of[i + 1]]
            for _ in range(5 if i == 1 else 2): x = .4 * x + .6 * (W @ x) / dg
            X[of[i]:of[i + 1]] = x
    lo, hi = v.min(0), v.max(0); by = lambda x: np.round(np.clip(x, 0, 1) * 255).astype('u1').tobytes(); nh = len(v); end = of[2] if fringe else of[-1]
    head = json.dumps(dict(lo=lo.tolist(), hi=hi.tolist(), n=nh, locks=[[l['n'], l['seg'], l['kind']] for l in h.L])).encode(); head += b' ' * (-len(head) % 4)
    q = np.round((v - lo) / (hi - lo) * 65535).astype('<u2').tobytes(); q += b'\0' * (-len(q) % 4)
    open(f"{OUT}/{'f-' if fringe else ''}{name}-{TEX[ti]}.bin", 'wb').write(np.uint32(len(head)).tobytes() + head + q + by(np.concatenate([l['m'].ravel() for l in h.L])) + by(np.concatenate([l['u'].ravel() for l in h.L])) + by(ao[:nh]) + by(sh[:nh]) + by(ao[nh:end]) + by(sh[nh:end]))
    return f'{name}-{TEX[ti]} {nh}v {len(t)}t'
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True); f = sys.argv[1:]; J = [(n, t, k) for k, D in ((0, STYLES), (1, FRINGES)) for n in D for t in range(4)] + [(n, t, 0) for n, g in GUYS.items() for t in g[1]]; J = [j for j in J if not f or any(x in f"{'f-' if j[2] else ''}{j[0]}-{TEX[j[1]]}" for x in f)]
    with Pool(4) as p: print(*p.imap_unordered(job, J), sep='\n')
