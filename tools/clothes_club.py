"""Clothes for the big dance club: huge headphones (on the ears, or resting round the neck), statement sunglasses, shoes and jewelry that glow. Same tools as clothes.py. Names and colors: src/data/clothes-club.json.
usage: python3 tools/clothes.py [id …], then the same with FINE=1."""
from clothes_new_extras import *
from clothes_new_legs import *
from doll import ribbon
from clothes_new_extras import ball

# ---------- headphones ----------
def cups(c, B, k, out, half=True, **kw):
    """One cup turned on a lathe: soft pad, shell, bright plate with a button. x of B goes out from the ear, y up. k: how big. out: from there to where she wears it."""
    n = 26 if not FINE else 44; a = np.linspace(0, 2 * np.pi, n, endpoint=False)
    def turn(P_, **m):
        L = [out(c + np.stack([0 * a + x, np.cos(a) * r * 1.10, np.sin(a) * r], 1) * k @ B.T) for r, x in P_]; v, nr, t = loft(L, False, P_[-1][0] < .01); return dict(finish(v, nr, t, half, **kw, **m), floor=.6)
    f = lambda P_: P_ if not FINE else [tuple(x) for x in CubicSpline(np.arange(len(P_)), np.array(P_))(np.linspace(0, len(P_) - 1, 2 * len(P_) - 1))]
    return [turn(f([(.030, -.022), (.044, -.034), (.062, -.034), (.0745, -.024), (.0765, -.010), (.070, .001)]), zone=DARK, pat=P['leather'], gloss=.15), turn(f([(.066, -.004), (.0775, .003), (.0800, .014), (.0775, .027), (.0680, .0375), (.0580, .0410), (.0500, .0412)]), gloss=.7),
            turn([(.0500, .0405), (.0500, .0440), (.0470, .0465), (.0360, .0480), (.0260, .0475), (.0245, .0450)], zone=1, gloss=.9), turn([(.0245, .0450), (.0240, .0490), (.0200, .0520), (.0120, .0530), (.0060, .0533)], gloss=.9)]
def ringpts(c, B, r, k=1.10, n=34): a = np.linspace(0, 2 * np.pi, n, endpoint=False); return c + np.stack([0 * a, np.cos(a) * r * k, np.sin(a) * r], 1) @ B.T
@garment('big-headphones', 9, press(4) | dict(p=[.205, -.030, -.006, -.165]))
def g():
    c = V(.222, -.040, -.004); B = rot([0, 0, 1], -5) @ rot([0, 1, 0], 6); kw = dict(mode='head')
    a = np.linspace(-1.50, 1.50, 27); arch = lambda x, y: np.stack([np.sin(a) * x, np.cos(a) * y + .030, 0 * a - .012], 1) + HO * V(1, 1, 0); u = np.cos(a).clip(0, 1); at = lambda x, y, z: c + B @ V(x, y, z)
    top = ribbon(hp(arch(.238, .1965)), (.0190 + .0130 * u ** .8) * HS, .0085 * HS, 10, up=UP, gloss=.55, **kw); inner = ribbon(hp(arch(.225, .1845)), (.0150 + .0130 * u ** .8) * HS, .0100 * HS, 8, up=UP, gloss=.10, zone=DARK, pat=P['leather'], **kw)
    line = ribbon(hp(arch(.2465, .2050)), .0040 * HS, .0026 * HS, 5, up=UP, gloss=.8, zone=1, **kw)
    slide = ribbon(hp([V(.243, .118, -.012), V(.246, .092, -.011), at(.024, .100, 0), at(.036, .074, 0)]), np.array([.0110, .0105, .0105, .0120]) * HS, .0050 * HS, 7, half=True, up=lambda p: V(1., 0, 0), gloss=.9, zone=SILVER, floor=.6, **kw)
    glow = ribbon(hp(ringpts(at(.0425, 0, 0), B, .0560)), .0050 * HS, .0036 * HS, 6, closed=True, half=True, up=lambda p: B[:, 0], zone=1, pat=P['light'], gloss=1., floor=.8, **kw)
    return cups(c, B, 1., hp, **kw) + [top, inner, line, slide, glow], None
@garment('neck-headphones', 9)
def g():      # they rest round her neck, both cups on her collarbones
    k = .82; ax = unit(V(.30, -.22, 1.)); c = V(.078, .893, .102); X_ = ax; Y_ = unit(V(.38, 1., .10) - ax * (V(.38, 1., .10) @ ax)); B = np.stack([X_, Y_, np.cross(X_, Y_)], 1); kw = dict(mode='chest'); at = lambda x, y, z: c + B @ V(x, y, z)
    s = lambda p: dict(p, lift=1)
    P_ = [at(.026, .052, 0), at(.012, .083, 0), V(.119, .978, .022), V(.104, .990, -.050), V(.060, .992, -.100), V(0, .992, -.116)]; pts = np.array(P_ + [q * V(-1, 1, 1) for q in P_[-2::-1]]); t = np.linspace(0, len(pts) - 1, 31); pts = CubicSpline(np.arange(len(pts)), pts)(t); mid = V(0, .985, -.03); up = lambda p: (p - mid) * V(1, .15, 1); w = .0120 + .0085 * np.sin(np.linspace(0, np.pi, 31)) ** 1.2; out_ = unit((pts - mid) * V(1, .1, 1))
    glow = ribbon(ringpts(at(.0425 * k, 0, 0), B, .0560 * k), .0040, .0030, 6, closed=True, half=True, up=lambda p: B[:, 0], zone=1, pat=P['light'], gloss=1., floor=.8, **kw)
    return [s(q) for q in cups(c, B, k, lambda q: q, **kw)] + [s(ribbon(pts + out_ * .006, w, .0062, 8, up=up, gloss=.55, **kw)), s(ribbon(pts - out_ * .003, w * .86, .0072, 7, up=up, gloss=.1, zone=DARK, pat=P['leather'], **kw)), s(ribbon(pts + out_ * .0125, .0030, .0018, 5, up=up, gloss=.8, zone=1, **kw)), s(glow)], None

# ---------- sunglasses that nobody overlooks ----------
@garment('moon-shades', 9)
def g():      # enormous round ones, two rims in two colors
    s = lensline(.0860, .0850, 1., 38); ps, _ = specs(s, (.0945, -.030), .0118, True, w=1.05, bridge=.020); inner, _ = specs(s * .855, (.0945, -.030), .0040, False, bridge=.020); q = inner[0]; q['v'] = q['v'] + V(0, 0, .0085); return ps + [dict(q, zone=GOLD, gloss=1.)], None
@garment('superstar-shades', 9)
def g():      # two big stars, each leaning out a little
    n = 50 * (2 if FINE else 1); a = np.linspace(0, 2 * np.pi, n, endpoint=False); f = np.abs(((a / (2 * np.pi / 5)) % 1) - .5) * 2; r = .600 + .400 * f ** 1.15; t = np.radians(-9); s = np.stack([np.sin(a) * r, np.cos(a) * r], 1) * .0985 @ np.array([[np.cos(t), np.sin(t)], [-np.sin(t), np.cos(t)]]); ps, _ = specs(s, (.0985, -.027), .0098, True, w=1.05, bridge=.004); ps[0]['gloss'] = .9; return ps, None
@garment('disco-visor', 9)
def g():      # one band of mirror from temple to temple with a line of small lamps along the top
    top = lambda x: .030 - .006 * x ** 2; bot = lambda x: -.062 + .016 * np.exp(-(x / .11) ** 2) + .012 * x ** 2; n = 33; x = np.linspace(-1, 1, n); X = x * .172; e = lambda y, o: hp(np.stack([X, y, wrapz(np.abs(X)) + o], 1)); z = wrapz(np.array([.172]))[0]; U = lambda p: V(0, .3, 1.)
    side = ribbon(hp(np.stack([np.full(5, .172), np.linspace(top(1.) + .004, bot(1.) - .002, 5), np.full(5, z + .007)], 1)), .0075 * HS, .0060 * HS, 6, half=True, gloss=.7, floor=.6, **hk); m = 13 if not FINE else 25; y = np.linspace(-.90, .90, m)
    return [shieldlens(top, bot, .172), ribbon(e(top(np.abs(x)) + .004, .006), .0098 * HS, .0078 * HS, 7, up=U, gloss=.7, floor=.6, **hk), ribbon(e(top(np.abs(x)) + .004, .0128), .0036 * HS, .0030 * HS, 5, up=U, zone=1, pat=P['light'], gloss=1., floor=.8, **hk), ribbon(e(bot(np.abs(x)), .005), .0050 * HS, .0050 * HS, 6, up=U, gloss=.7, floor=.6, **hk), side, arms((.172, .010, z + .004), .0085)], None
