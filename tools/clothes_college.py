"""Clothes for college: Maple Hill (a maple leaf and an open book), the Starlight house (star, heart, moon) and the big day (gown and cap). Same tools as clothes.py. Names, prices and colors: src/data/clothes-college.json.
usage: python3 tools/clothes.py [id …], then the same with FINE=1."""
from clothes_new_tops import *
import trimesh
from scipy.spatial import cKDTree
import clothes_tops as CT, clothes_styles as CS, clothes_new_legs as LG, clothes_new_extras as EX, clothes_more as CM
from clothes_new_legs import *
from clothes_tops import part, panel, collar, decal, curve, bind, rim, studs, still, armholes, vee, vline, settle, poly, SW, ALL, SHIRTNK, TOPLO, TOPHI, even
from doll import ribbon, weights

# ---------- the signs ----------
R_ = [(0, 1.), (.17, .60), (.38, .70), (.33, .36), (.62, .52), (.68, .36), (.98, .28), (.76, .02), (.86, -.16), (.36, -.30), (.42, -.52), (.065, -.42), (.055, -.95)]
MAPLE = np.array(R_ + [(-x, y) for x, y in R_[:0:-1]]); STAR = shape2d('star', 20); HEART = shape2d('heart', 24)
FONT = {'M': [[(-.5, -.5), (-.42, .5), (0, -.2), (.42, .5), (.5, -.5)]], 'A': [[(-.46, -.5), (0, .5), (.46, -.5)], [(-.27, -.14), (.27, -.14)]], 'P': [[(-.34, -.5), (-.34, .47), (.16, .47), (.36, .25), (.16, .0), (-.34, .0)]], 'L': [[(-.34, .5), (-.34, -.46), (.36, -.46)]], 'E': [[(.36, .47), (-.34, .47), (-.34, -.47), (.38, -.47)], [(-.34, .02), (.26, .02)]], 'H': [[(-.38, .5), (-.38, -.5)], [(.38, .5), (.38, -.5)], [(-.38, 0), (.38, 0)]], 'I': [[(0, .5), (0, -.5)]]}
WIDE = {'I': .55, 'M': 1.28}
def word(f, s, c, h, bend=0., w=.0042, back=False, **kw):
    """A word sewn on in cord, straight or in an arc (bend: how much it turns from end to end). c: its middle, h: how high the letters are."""
    adv = np.array([WIDE.get(q, 1.) for q in s]) * h * .98; x = np.cumsum(adv) - adv / 2 - adv.sum() / 2; R = adv.sum() / bend if bend else 1e9; ps = []
    for q, u in zip(s, x):
        a = u / R; cs, sn = np.cos(a), np.sin(a)
        for line in FONT.get(q, []): P_ = [(X * cs + Y * sn, -X * sn + Y * cs) for X, Y in np.array(line) * h * .82]; P_ = [((c[0] + R * sn + X) * (-1 if back else 1), c[1] - R * (1 - cs) + Y) for X, Y in P_]; ps.append(curve(f, P_, w, .0030, back=back, n=(len(P_) - 1) * (4 if FINE else 2) + 1, zone=1, **kw))
    return EX.join(ps, floor=.6)
def flip(s): return np.array(s) * V(-1, 1)[:2]
def leafbadge(f, c, size, z=(1, 2), back=False, **kw): return [decal(f, MAPLE * 1.0, c, size * 1.17, .0034, back, zone=z[0], **kw), decal(f, MAPLE * V(.80, .82)[:2] + V(0, .02)[:2], c, size * 1.06, .0050, back, zone=z[1], **kw)]
def signs(f, c, size, gap, z=(2, 1, 2), back=False, **kw):
    """Star, heart and moon in a row, the way the house wears them."""
    s = -1 if back else 1; return [decal(f, STAR if not back else flip(STAR), (c[0] - gap * s, c[1]), size * 1.12, .0044, back, zone=z[0], **kw), decal(f, HEART * .92 + V(0, -.02)[:2], c, size, .0044, back, zone=z[1], **kw), panelmoon(f, (c[0] + gap * s, c[1]), size, back, zone=z[2], **kw)]
def panelmoon(f, c, size, back=False, **kw):
    """The crescent: two arcs with a strip between them."""
    n = 25 if FINE else 13; t = np.linspace(0, 1, n); a = .66 + (2 * np.pi - 1.32) * t; o = np.stack([np.cos(a), np.sin(a)], 1); b = .98 + (2 * np.pi - 1.96) * t; i = np.stack([.40 + .76 * np.cos(b), .76 * np.sin(b)], 1); i[0], i[-1] = o[0], o[-1]; M = np.array([[.94, .34], [-.34, .94]]); o, i = (o @ M + V(-.12, 0)[:2]) * size, (i @ M + V(-.12, 0)[:2]) * size; m = (o + i) / 2; sg = -1 if back else 1
    if back: o, i, m = o * V(-1, 1)[:2], i * V(-1, 1)[:2], m * V(-1, 1)[:2]
    L = [onto(f, np.c_[q + np.array(c)[None], np.zeros(n)], 2, .3 * sg, l, -sg) for q, l in ((o, -.002), (o * .99 + m * .01, .0040), (m, .0052), (i * .99 + m * .01, .0040), (i, -.002))]; v = np.concatenate(L); k = np.arange(n - 1); t = np.concatenate([np.r_[np.c_[r * n + k, r * n + k + 1, (r + 1) * n + k], np.c_[r * n + k + 1, (r + 1) * n + k + 1, (r + 1) * n + k]] for r in range(4)]); nn = grad(f, v)
    fn = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); bad = (fn * nn[t[:, 0]]).sum(1) < 0; t[bad] = t[bad][:, ::-1]; return dict(finish(v, nn, t, False, **kw), floor=.6)

def on(ps, signs):
    """Signs bend exactly like the cloth under them. The cloth is made of flat pieces with points a few centimeters apart; a letter that followed her arm more closely than that would sink into it."""
    out = []; C = [p for p in ps if p['zone'] == 0 and p.get('lift', 0) in (0, 1) and len(p['v']) > 200]
    for q in signs:
        x = mir(q['v']); W = np.zeros_like(q['w']); best = np.full(len(x), 9.)
        for p in C:
            T = p['v'][p['t']]; K = cKDTree(T.mean(1)).query(x, 20)[1]; c = trimesh.triangles.closest_point(T[K.ravel()], np.repeat(x, 20, 0)).reshape(-1, 20, 3); e = np.linalg.norm(c - x[:, None], axis=2); j = e.argmin(1); r = np.arange(len(x)); d, f = e[r, j], K[r, j]; b = trimesh.triangles.points_to_barycentric(T[f], c[r, j]).clip(0, 1); b /= b.sum(1, keepdims=True); k = d < best; w = (p['w'][p['t'][f]] * b[..., None]).sum(1); W[k] = w[k]; best[k] = d[k]
        out.append(dict(q, w=W))
    return ps + out

# ---------- tops ----------
SNK = (.068, 1.0, .016, .070, .064)
def sweatshirt():
    f0 = topf(fit(.032, (.42, .166, .135, 0), (.55, .167, .134, 0), (.65, .160, .125, 0), (.72, .155, .119, 0), (.79, .149, .117, 0)), [(-.03, .066), (.12, .072), (.28, .074), (.36, .056)], .362, .478, SNK, .036); f = lambda p: f0(p) + crumple(p) * 1.2 + folds(p, V(.24, .78, .03), V(.6, 1, 0), .003, 70, .07); hp, h = band(V(0, .480, 0), V(0, 1, 0), .157, .1265, .025, 36); cp, cf = cuff(.374, .047, .023)
    vn = curve(f0.raw, [(-.020, .915), (0, .886), (.020, .915)], .0030, .0026, n=9, tint=.88)       # the small stitched V below the neck
    return f, [light(part(f, TOPLO, TOPHI, .0050, 1500, gloss=.02), .478), hp, cp, neckrib(f0, SNK, .014, .008), vn], ALL(f, h, cf)
@garment('maple-sweatshirt', 5)
def g(): f, ps, c = sweatshirt(); return on(ps, [word(f, 'MAPLE', (0, .836), .046, .60, .0052), word(f, 'HILL', (0, .655), .032, 0., .0042)] + leafbadge(f, (0, .744), .052)), c
@garment('starlight-sweatshirt', 5)
def g(): f, ps, c = sweatshirt(); return on(ps, signs(f, (0, .775), .0300, .064)), c
@garment('maple-hoodie', 5)
def g():
    ps, c = G['baggy-hoodie'][0](); PP = [(.36, .150, .122, 0), (.415, .160, .131, 0), (.455, .180, .149, 0), (.55, .177, .143, 0), (.66, .166, .132, 0), (.80, .154, .122, 0), (.90, .136, .104, -.003), (.955, .092, .070, -.008), (.975, .074, .062, -.012), (.996, .032, .032, -.016), (1.2, .026, .026, -.016)]
    f = lambda p: tube(p, PP, 2.25) + folds(p, V(.11, .82, .08), V(-.8, 1, 0), .0030, 60, .08); return on(ps, leafbadge(f, (0, .715), .060, (1, 2))), c
@garment('cable-vest', 5)
def g():
    ps, c = G['sweater-vest'][0](); PV = fit(.020, (.42, .142, .116, 0), (.55, .138, .108, 0), (.65, .124, .097, 0), (.72, .122, .096, 0)); b = topf(PV, None, 0, .518, None); raw = lambda p: smin(b.raw(p), CT.skin(p) - .020 - .009 * ss(.91, .95, p[:, 1]) * ss(.0, -.03, p[:, 2]), .01); ps[0] = dict(ps[0], pat=P['cable'])
    v = [bind(raw, vee(lo, k), vline(lo, k), .0036, .0036, False, zone=2, pat=P['rib'], floor=.6) for lo, k in ((.778, .500), (.762, .528))]; h = [rim(lambda p: raw(p) - .0012, y, .0052, .0024, zone=2, pat=P['rib']) for y in (.556, .574)]; return ps + v + h, c
@garment('letter-cardigan', 7)
def g():
    ps, c = G['chunky-cardigan'][0](); PP = fit(.034, (.36, .176, .148, 0), (.42, .176, .146, 0), (.55, .168, .136, 0), (.65, .157, .124, 0), (.72, .152, .120, 0), (.79, .148, .117, 0)); t = topf(PP, [(-.03, .069), (.12, .074), (.28, .076), (.35, .060)], .352, .400, None, .034); ps[0] = dict(ps[0], pat=P['knit'])
    return ps + [decal(lambda p: t.raw(p) + np.minimum(crumple(p), 0) - (.001 if FINE else .0040), MAPLE, (.088, .760), .038, .0036, zone=1, pat=P['wool'])] + [part(lambda p, s=s: smax(np.abs(t.raw(p) + crumple(p) - (.0020 if FINE else .0050)) - .0036, np.abs(along(p) - s) - .0078, .0020), [.10, .62, -.12], [.38, .95, .12], .0042, 260, half=False, zone=1, pat=P['rib'], floor=.5) for s in (.262, .292)], c

# ---------- jackets ----------
VP = fit(.032, (.42, .162, .130, 0), (.56, .162, .130, 0), (.65, .154, .122, 0), (.72, .149, .118, 0), (.79, .146, .118, 0)); vt = topf(VP, [(-.03, .067), (.12, .070), (.28, .070), (.36, .054)], .356, .560, (.066, 1.0, .0, .062, .064), .032)
def varsity(): ps, c = G['varsity-jacket'][0](); return ps[:-6] + ps[-4:], c       # without its flower
@garment('maple-varsity', 7)
def g(): ps, c = varsity(); f = lambda p: vt(p) + crumple(p); w = dict(pat=P['wool']); return on(ps, leafbadge(f, (.066, .812), .034, **w) + leafbadge(f, (0, .725), .066, back=True, **w) + [word(f, 'MAPLE', (0, .838), .035, .46, .0046, back=True)]), c
@garment('starlight-varsity', 7)
def g(): ps, c = varsity(); f = lambda p: vt(p) + crumple(p); w = dict(pat=P['wool']); return on(ps, signs(f, (.080, .812), .0165, .039, **w) + signs(f, (0, .775), .037, .085, back=True, **w)), c
@garment('maple-blazer', 7)
def g():      # the blazer with piping, and on its pocket a shield with leaf and book
    ps, c = G['crest-blazer'][0](); PP = fit(.026, (.40, .188, .162, 0), (.46, .176, .148, 0), (.52, .160, .129, 0), (.58, .143, .113, 0), (.63, .135, .106, 0), (.72, .136, .106, 0), (.79, .139, .111, 0), (.86, .138, .104, 0), (.91, .124, .093, -.004)); t = topf(PP, [(-.03, .062), (.10, .061), (.28, .058), (.37, .054)], .366, .440, None, .026); raw = lambda p: t.raw(p) + crumple(p) * .5
    x, y = .084, .796; sh = np.array([(-.021, .026), (0, .022), (.021, .026), (.0215, .002), (.0135, -.018), (0, -.030), (-.0135, -.018), (-.0215, .002)]); at = lambda s, k=1.: [(x + a * k, y + b * k) for a, b in s]
    book = [panel(raw, at([(s * .0005, -.0085), (s * .0140, -.0055), (s * .0125, -.0165), (s * .0005, -.0200)]), .0084, .006, half=False, zone=1) for s in (-1, 1)]; return ps[:-7] + ps[-2:] + [panel(raw, at(sh, 1.17), .0050, .008, half=False, zone=1), panel(raw, at(sh), .0068, .008, half=False, zone=2), decal(raw, MAPLE, (x, y + .0085), .0125, .0086, zone=GOLD, gloss=.3)] + book, c

# ---------- skirts and shoes ----------
@garment('maple-kilt', 3)
def g():      # flat pleats that all lie the same way, long enough to reach her knees
    S_ = [(.20, .222, .200, 0), (.30, .200, .176, 0), (.42, .166, .140, 0), (.50, .143, .115, 0), (.58, .127, .099, 0), (.62, .118, .092, 0)]; fold = lambda p: (np.arctan2(p[:, 0], p[:, 2]) * 22 / 2 / np.pi) % 1; b = lambda p: tube(p, S_, 2.)
    raw = lambda p: b(p) - (.0095 * (np.where(fold(p) < .74, fold(p) / .74, (1 - fold(p)) / .26) - .55)) * ss(.560, .44, p[:, 1]); r = lambda p: raw(mir(p)); f = lambda p: smax(smax(r(p), .248 - p[:, 1], .003), p[:, 1] - .600, .004); w, wf = waist(.588, .017, .017); kw = dict(mode='skirt', loose=lambda v, n: ss(.52, .26, v[:, 1]) * .5)
    pin = [curve(b, [(-.092, y), (-.060, y)], .0062, .0036, n=6, zone=2, lift=.0045, gloss=.3) for y in (.545, .515)] + [patch(lambda p: b(p) - .0045, 'round', (-.064, y), .0072, .0050, 9, zone=GOLD, gloss=.8) for y in (.545, .515)]
    return [part(f, [0, .22, -.24], [.25, .63, .24], .0050, 1900, pat=P['plaid'], **kw), w] + pin, lambda p: np.minimum(f(p), wf(p))
@garment('canvas-lows', 2)
def g():      # low canvas shoes with a rubber toe and one line round the sole
    S, back, up, on = trainer(1.14, .018, .004, .064); toe = lambda q: smax(up(q, .0034), .094 - q[:, 2] + .25 * np.abs(q[:, 0]), .003); eye = on(lambda q: np.maximum(np.maximum(np.abs(np.abs(q[:, 0]) - .0185) - .0070, -.002 - q[:, 2]), np.maximum(q[:, 2] - .078, .046 - q[:, 1])), .0022); hl = on(lambda q: np.maximum(np.maximum(np.abs(q[:, 0]) - .0100, q[:, 2] + .03), .020 - q[:, 1]), .0030); out = lambda q: outline(q, .0022); T_ = .030; so = outsole(out, [(0, .005), (.0035, .0010), (.0280, .0002), (T_, .0040)], back, WHITE); ln = S(lambda q: smax(np.abs(out(q)) - .0017, np.abs(q[:, 1] - .0205) - .0022, .0010))
    return [part(S(up), SLO3, SHI3, .0044, 640, gloss=.03, **FT), part(S(eye), SLO3, SHI3, .0036, 260, tint=.93, gloss=.03, **FT), part(S(toe), SLO3, SHI3, .0038, 180, zone=WHITE, **FT), part(S(hl), SLO3, SHI3, .0036, 100, zone=1, **FT), so, part(ln, SLO3, SHI3, .0031, 420, zone=1, **FT)] + lacing(up, back, [.018, .032, .046, .060], .0190, .0044, WHITE), ALL(S(up), S(lambda q: smax(out(q), q[:, 1] - T_, .004)), S(lambda q: smax(foot(q) - .002, q[:, 1] - .06, .004)))

# ---------- scarf, bags, glasses ----------
@garment('college-scarf', 8)
def g():      # long and wide, with stripes that run its whole length
    kw = dict(pat=P['wool'], gloss=.02); ps = []
    for y, r, w, th, tl in ((.986, .0740, .0320, .0165, .014), (.964, .0850, .0270, .0150, .022)):
        ps.append(EX.wrap(y, r, w, th, tl, 26, bump=.002, **kw)[0])
        for d, k in ((-.40, 1), (.0, 2), (.40, 1)): ps.append(EX.wrap(y + d * w * 1.25, r + th * (.83 - .55 * abs(d)), w * .155, .0026, tl, 26, bump=.002, zone=k, **kw)[0])
    for pts, gap in (([V(.040, .950, .082), V(.056, .88, .107), V(.060, .76, .11), V(.058, .600, .11)], .011), ([V(.012, .945, .086), V(-.004, .90, .110), V(-.014, .82, .11), V(-.018, .700, .11)], .022)):
        W = [.022, .034, .036, .036]; t, q = EX.tail(pts, W, .0072, 12, gap, **kw); ps.append(t); d = np.gradient(q, axis=0); n = grad(torso, q); x = unit(np.cross(d, n)); u = np.interp(np.linspace(0, 1, len(q)), np.linspace(0, 1, 4), W)[:, None]
        for k_, z in ((-.52, 1), (.0, 2), (.52, 1)): ps.append(EX.cloth(dict(ribbon(q + x * u * k_ + n * (.0066 - .0014 * abs(k_)), .0052, .0022, 5, up=lambda p: grad(torso, p), zone=z, mode='chest', **kw), floor=.5)))
        e = q[-1]; d, n, x = unit(q[-1] - q[-2]), n[-1], x[-1]; ps.append(EX.cloth(EX.join([ribbon(np.array([e + x * k - d * .012, e + x * k * 1.03 + d * .013 + n * .001, e + x * k * 1.06 + d * .028]), .0030, .0028, 4, mode='chest', zone=1, **kw) for k in np.linspace(-.030, .030, 8)], floor=.5)))
    return ps, None
@garment('maple-tote', 8)
def g():      # plain canvas with a big leaf, and a book looking out
    c = V(.135, .560, -.150); B = rot([0, 1, 0], 146); loc = lambda p: (p - c) @ B; f = lambda p: box(loc(p), V(0, 0, 0), (.108, .112, .026), .014) - .003 * np.sin(loc(p)[:, 0] * 45) * (loc(p)[:, 1] > .0); kw = dict(half=False, mode='hips', lift=2)
    s, q = strap([V(.125, .66, -.095), V(.100, .80, -.090), V(.078, .945, -.040), V(.082, .945, .012), V(.112, .82, .060), V(.136, .70, .030), V(.142, .66, -.05)], .0095, .0042, 24, zone=1); bk = part(lambda p: box(loc(p), V(.022, .118, -.002), (.052, .034, .013), .004), c - .17, c + .19, .0052, 120, zone=2, **kw); pg = part(lambda p: box(loc(p), V(-.048, .112, .002), (.024, .030, .010), .004), c - .17, c + .19, .0052, 90, zone=WHITE, **kw)
    he = part(lambda p: smax(np.abs(f(p) - .0006) - .0022, np.abs(loc(p)[:, 1] - .098) - .011, .002), c - .14, c + .14, .0050, 300, zone=1, **kw); lf = [dict(EX.slab(MAPLE * k, c + B @ V(0, -.010, .0255), B, th=h, half=False, mode='hips', zone=z), lift=2) for k, h, z in ((.060, .0040, 1), (.049, .0062, 2))]
    return [s, part(f, c - .14, c + .14, .0056, 560, pat=P['linen'], **kw), he, bk, pg] + lf, None
@garment('leather-backpack', 8)
def g():      # a soft leather one: a long flap, two belts with buckles, a pocket
    c = V(0, .735, -.146); lt = dict(pat=P['leather'], gloss=.4); kw = dict(mode='chest', lift=2, **lt); f = lambda p: box(p, c, (.104, .122, .056), .036) - .004 * np.cos((p[:, 0]) * 22); fl = lambda p: smax(np.abs(f(p) - .0025) - .0048, np.maximum(c[1] - .030 - .018 * np.cos(p[:, 0] * 16) - p[:, 1], np.maximum(p[:, 2] + .110, -1)), .005); pk = lambda p: box(p, c + V(0, -.074, -.054), (.078, .036, .020), .015)
    bl = lambda p: smax(np.abs(np.minimum(np.minimum(f(p) - .0065, pk(p)), fl(p)) - .001) - .0040, np.maximum(np.maximum(np.abs(np.abs(p[:, 0]) - .046) - .0085, p[:, 2] + .165), np.maximum(p[:, 1] - c[1] - .050, c[1] - .096 - p[:, 1])), .002)
    a, q = strap([V(.062, .85, -.10), V(.074, .945, -.045), V(.080, .945, .02), V(.092, .86, .075), V(.110, .74, .070), V(.118, .66, .0), V(.09, .65, -.08)], .0115, .0052, 22, half=True, zone=1, **lt); top = dict(ribbon([c + V(-.024, .116, .012), c + V(-.020, .148, .010), c + V(.020, .148, .010), c + V(.024, .116, .012)], .0070, .0050, 6, zone=1, mode='chest', **lt), lift=2); z = c[2] - .083
    n = 12; t = np.linspace(0, 2 * np.pi, n, endpoint=False); e = lambda x: np.sign(x) * np.abs(x) ** .5; bk = [dict(ribbon(np.stack([.046 + .0145 * e(np.sin(t)), c[1] - .055 + .0115 * e(np.cos(t)), 0 * t + z], 1), .0026, .0026, 5, closed=True, half=True, up=lambda p: V(0, 0, 1.), mode='chest', zone=GOLD, gloss=.9), lift=2)]
    return [part(f, [0, .58, -.25], [.14, .90, -.07], .0056, 480, **kw), part(pk, [0, .60, -.27], [.12, .74, -.16], .0050, 260, **kw), part(fl, [0, .66, -.27], [.14, .91, -.09], .0048, 460, tint=.92, **kw), part(bl, [.02, .60, -.30], [.08, .82, -.14], .0040, 260, zone=1, **kw), a, top] + bk, None
@garment('study-glasses', 9)
def g(): ps, c = CM.specs(CM.lensline(.0640, .0610, 1., 28), (.0845, -.024), .0066, False, w=.9, bridge=.013); return ps, c

# ---------- the big day ----------
@garment('graduation-gown', 7)
def g():      # falls from a yoke in deep folds, with bell sleeves, and over it the long stole of what she studied
    PP = fit(.036, (.14, .250, .226, 0), (.24, .234, .208, 0), (.34, .216, .187, 0), (.44, .198, .168, 0), (.54, .183, .150, 0), (.65, .169, .134, 0), (.72, .163, .128, 0), (.79, .157, .125, 0), (.86, .147, .114, 0)); t = topf(PP, [(-.03, .070), (.08, .072), (.20, .077), (.30, .082), (.352, .083)], .346, .165, (.064, 1.02, .008, .100, .062), .032)
    deep = lambda p: ss(.845, .77, p[:, 1]) * (np.abs(p[:, 0]) < .30); f0 = lambda p: t(p) - .0055 * waves(p, 15, 1, .45, .3, .8) * deep(p) * ss(.075, .11, along(p) + 9 * (np.abs(p[:, 0]) < .17)); f = lambda p: f0(p) + .5 * GROOVE(p); wo = dict(gloss=.12)
    b = part(f, [0, .13, -.27], [.50, 1.06, .27], .0060, 2500, mode='long', loose=lambda v, n: ss(.45, .16, v[:, 1]) * .45 * (np.abs(v[:, 0]) < .30), **wo); v = b['v']; m = v[:, 0] < 1e-6; v[m, 0] -= .010 * ss(.44, .20, v[m, 1])
    raw = lambda p: t.raw(p) - .0055; path = [V(0, .963, -.078), V(.040, .966, -.062), V(.066, .958, -.020), V(.074, .945, .030), V(.072, .905, .085), V(.066, .84, .115), V(.062, .74, .125), V(.062, .62, .13), V(.064, .50, .15), V(.066, .415, .155)]; q = CubicSpline(np.arange(len(path)), np.array(path))(np.linspace(0, len(path) - 1, 44 if FINE else 26)); q = settle(raw, q, .0055, 60); q[1:-1] = gaussian_filter1d(q, 1., axis=0, mode='nearest')[1:-1]; q[0, 0] = -.002
    w = np.interp(np.linspace(0, 1, len(q)), [0, .15, .35, 1], [.016, .021, .0275, .0275]); up = lambda p: grad(raw, p); lg = lambda p: dict(p, w=even(weights(p['v'], 'long'))); st = [lg(dict(ribbon(q, w, .0046, 8, half=True, up=up, zone=1, pat=P['satin'], gloss=.3), floor=.55))]; n = grad(raw, q); x = unit(np.cross(np.gradient(q, axis=0), n))
    st += [lg(dict(ribbon((q + x * (w * k)[:, None] + n * .0040)[(9 if FINE else 6):], .0026, .0022, 5, half=True, up=up, zone=2, gloss=.4), floor=.55)) for k in (-.72, .72)]; e = lambda p: raw(p) - .0095
    ends = [lg(decal(e, MAPLE, (s * .064, .475), .0215, .0030, zone=2, gloss=.3)) for s in (-1, 1)] + [lg(decal(e, STAR, (s * .063, .540), .0095, .0030, zone=2, gloss=.3)) for s in (-1, 1)]; col = CT.collar(t.raw, [(.006, .925, .1), (.034, .905, .1), (.058, .930, .07), (.074, .950, .035), (.078, .958, -.012), (.056, .955, -.066), (0, .950, -.088)], zone=WHITE, lift=.0060)
    return [b, *st, *ends, col], f
@garment('graduation-cap', 9, hat(1.03, *tiltn(12, .070), .89))
def g():      # a snug cap, the square board on it, and a tassel in the color of what she studied
    L, up = CM.tilted(12); C_ = V(0, .058, -.014); dome = lambda q: smax(ell(q, C_, V(.2110, .188, .2130)), .062 - q[:, 1], .006); a_ = np.linspace(0, 2 * np.pi, 56 if FINE else 34, endpoint=False); Y = .234; M = rot([0, 1, 0], 45)
    board = lambda q: box((q - V(0, Y, -.014)) @ M, V(0, 0, 0), (.188, .0085, .188), .008); hk = dict(mode='head'); b = up(V(0, Y + .012, -.014)); s = V(.133, Y + .0125, .095); cord = [V(0, Y + .013, -.014), V(.067, Y + .0140, .044), s, V(.165, Y + .004, .113), V(.172, Y - .030, .118), V(.172, Y - .062, .118)]; q = CubicSpline(np.arange(6), np.array(cord))(np.linspace(0, 5, 26 if FINE else 15))
    tie = up(V(.172, Y - .070, .118)); ts = EX.join([ribbon(up(np.array([V(.172 + .010 * np.sin(a) * .4, Y - .072, .118 + .010 * np.cos(a) * .4), V(.172 + .012 * np.sin(a), Y - .110, .118 + .012 * np.cos(a)), V(.172 + .0155 * np.sin(a), Y - .150, .118 + .0155 * np.cos(a))])), .0072 * HS, .0066 * HS, 4, zone=1, pat=P['satin'], gloss=.3, **hk) for a in np.linspace(0, 2 * np.pi, 7)[:-1]], floor=.55)
    return [part(L(dome), HLO(-.02), HHI(.32), .0068, 420, gloss=.08, **hk), dict(ribbon(up(np.stack([np.sin(a_) * .2150, .072 + 0 * a_, -.014 + np.cos(a_) * .2170], 1)), .0190, .0085, 7, closed=True, up=lambda p: unit((p - hp(HO)) * V(1, .1, 1)), tint=.90, gloss=.08, **hk), floor=.4), part(L(board), HLO(.06, .32), HHI(.38, .32), .0056, 460, half=True, gloss=.10, floor=.55, **hk), EX.ball(b, V(.0150, .0075, .0150), 1, zone=1, gloss=.3, **hk), dict(ribbon(up(q), .0040 * HS, .0036 * HS, 5, zone=1, gloss=.3, **hk), floor=.6), EX.ball(tie, .0125, 1, zone=GOLD, gloss=.8, **hk), ts], None

EXTRA.update({'maple-sweatshirt': dict(bulk=.018), 'starlight-sweatshirt': dict(bulk=.018), 'maple-hoodie': dict(bulk=.030), 'letter-cardigan': dict(bulk=.020, sleeve=.352), 'maple-varsity': dict(bulk=.014, sleeve=.358), 'starlight-varsity': dict(bulk=.014, sleeve=.358), 'maple-blazer': dict(bulk=.012, sleeve=.350), 'graduation-gown': dict(bulk=.044, sleeve=.338), 'maple-tote': dict(hold=[.08, .56, -.08]), 'leather-backpack': dict(hold=[0, .74, -.07])})
