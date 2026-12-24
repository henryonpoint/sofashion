"""Sculpts the hand shown close up at the nail bar (its mirror image is the other hand). usage: python3 tools/hand.py
Fingers point up (+y), the back of the hand faces the viewer (+z), the thumb is on the right (+x). Everything is made from maths."""
import json, numpy as np
from skimage.measure import marching_cubes
import fast_simplification
V = lambda *a: np.array(a, float); unit = lambda d: d / np.linalg.norm(d, axis=-1, keepdims=True)
def cap(p, a, b, ra, rb): ab = b - a; t = np.clip((p - a) @ ab / (ab @ ab), 0, 1); return np.linalg.norm(p - a - t[:, None] * ab, axis=1) - (ra + (rb - ra) * t)
def smin(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)
def ell(p, c, r): z = (p - c) / r; a = np.linalg.norm(z, axis=1); return a * (a - 1) / (np.linalg.norm(z / r, axis=1) + 1e-9)
F = []   # joints and thickness of each finger, thumb first
F.append(([V(.26, -.30, .0), V(.545, -.02, .02), V(.675, .30, -.02)], [.170, .134, .112]))
for x, y, ln, sp in ((.315, .27, .70, 9), (.108, .345, .80, 2), (-.105, .32, .74, -5), (-.305, .215, .60, -13)):
    a = np.radians(sp); d = V(np.sin(a), np.cos(a), 0); b = V(x, y, .0); m = b + d * ln * .50 + V(0, 0, .085); F.append(([b - d * .10, m, m + d * ln * .46 + V(0, 0, -.045)], [.122, .112, .098]))
def f(p):
    r = smin(ell(p, V(.0, -.06, -.01), V(.475, .50, .195)), cap(p, V(.0, -.40, -.02), V(-.01, -1.6, -.10), .235, .255), .22)
    for i, (j, w) in enumerate(F):
        g = smin(cap(p, j[0], j[1], w[0], w[1]), cap(p, j[1], j[2], w[1], w[2]), .03)
        r = smin(r, g, .13 if i == 0 else .075)
    return r
lo, hi, h = V(-.75, -1.55, -.40), V(.95, 1.36, .34), .021; ax = [np.arange(a, b, h) for a, b in zip(lo, hi)]; G = np.stack(np.meshgrid(*ax, indexing='ij'), -1)
v, t, _, _ = marching_cubes(f(G.reshape(-1, 3)).reshape(G.shape[:3]), 0, spacing=(h,) * 3); v = v + lo; v, t = fast_simplification.simplify(v.astype('f4'), t.astype('i4'), target_count=15000); v = v.astype(float)
grad = lambda p: unit(np.stack([f(p + e) - f(p - e) for e in np.eye(3) * .004], 1)); n = grad(v)
for _ in range(3): v = v - n * f(v)[:, None] * .8
n = grad(v); c = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]])
if (c * n[t[:, 0]]).sum() < 0: t = t[:, ::-1]
ao = np.ones(len(v))
for s in (.04, .09, .17): ao -= .30 * np.clip((s - f(v + n * s)) / s, 0, 1)
# rosy fingertips and knuckles
tint = np.ones((len(v), 3)); blush = np.zeros(len(v))
for i, (j, w) in enumerate(F):
    blush += .75 * np.exp(-(np.linalg.norm(v - j[2], axis=1) / .15) ** 2) + .42 * np.exp(-(np.linalg.norm(v - j[1] - V(0, 0, .09), axis=1) / .085) ** 2)
    if i: blush += .35 * np.exp(-(np.linalg.norm(v - (j[0] + V(0, .03, .12)), axis=1) / .10) ** 2)
tint = 1 - np.clip(blush, 0, 1)[:, None] * V(.0, .17, .15)
nails = []
for j, w in F:
    d = unit(j[2] - j[1]); up = unit(V(.38, 0, 1) if w[0] > .16 else V(0, 0, 1)); up = unit(up - d * (up @ d)); b = j[2] - d * .02; nails.append(dict(p=(b + up * w[2]).round(4).tolist(), d=d.round(4).tolist(), u=up.round(4).tolist(), w=round(w[2] * .88, 4)))
lo, hi = v.min(0), v.max(0); head = json.dumps(dict(n=len(v), t=len(t) * 3, lo=lo.tolist(), hi=hi.tolist(), nails=nails)).encode(); head += b' ' * (-len(head) % 4)
q = np.round((v - lo) / (hi - lo) * 65535).astype('<u2').tobytes(); q += b'\0' * (-len(q) % 4); by = lambda x: np.round(np.clip(x, 0, 1) * 255).astype('u1').tobytes()
open('public/girl/hand.bin', 'wb').write(np.uint32(len(head)).tobytes() + head + q + t.astype('<u2').tobytes() + np.round(n * 127).astype('i1').tobytes() + by(tint) + by(ao)); print(len(v), len(t))
