"""Clothes for a head chef: a jacket with two rows of buttons, a tall pleated hat and an apron to the knee. Same tools as clothes.py. Names and colors: src/data/clothes-chef.json.
usage: python3 tools/clothes.py [id …], then the same with FINE=1."""
from clothes_new_tops import *
import doll
from clothes_new_legs import waist

@garment('chef-jacket', 5)
def g():      # neat and fitted, a stand collar, the front folded over with a colored edge
    PP = fit(.018, (.46, .158, .128, 0), (.54, .149, .119, 0), (.60, .1385, .1095, 0), (.66, .1365, .1070, 0), (.72, .1380, .1075, 0), (.79, .1400, .1095, 0), (.86, .1390, .1060, 0), (.91, .125, .095, -.004)); t = topf(PP, [(-.03, .066), (.10, .0610), (.24, .0550), (.30, .0520)], .318, .470, None, .022); raw = lambda p: t.raw(p) + crumple(p) * .4
    nk = (.056, 1.0, .0, .054, .058); f = lambda p: smax(smax(raw(p), .470 - p[:, 1], .006), -neck(p, *nk), .007)
    flap = panel(t.raw, [(-.050, .478), (.050, .478), (.052, .60), (.056, .74), (.070, .900), (.030, .930), (-.030, .930), (-.070, .900), (-.056, .74), (-.052, .60)], .0052, .010, half=False, tint=1.0)
    pipe = [ribbon(onto(raw, np.stack([np.interp(y, [.478, .60, .74, .90], [.050, .052, .056, .070]), y, 0 * y], 1), lift=.0058), .0032, .0032, 5, half=True, zone=1, floor=.6) for y in [np.linspace(.895, .478, 18)]]
    co = band(V(0, .958, -.011), V(0, 1, .16), .0690, .0655, .0165, 30, .006, 4, pat=0); cp = band(V(0, .9745, -.0085), V(0, 1, .16), .0682, .0648, .0030, 30, .0075, 3, pat=0, zone=1)
    cu, cf = cuff(.300, .0560, .0200, pat=0, puff=.004); ce = cuff(.282, .0585, .0026, pat=0, puff=.004, zone=1)[0]; bt = studs(lambda p: raw(p) - .0040, [(x, y) for y in (.845, .765, .685, .605) for x in (.036, -.036)], .0092, 1, n=12)
    pen = [curve(lambda p: t.raw(p) - .003, [(.098, .830), (.098, .800)], .0030, .0030, n=6, zone=GOLD)]
    return [part(f, TOPLO, TOPHI, .0050, 1700), flap, *pipe, co[0], cp[0], cu, ce, rim(t.raw, .474, .008), *bt, *pen], ALL(f, cf)
@garment('chef-apron', 7)
def g():      # tied at the waist, with a pocket for a spoon and strings with a bow in front
    PP = fit(.030, (.05, .196, .170, 0), (.20, .186, .160, 0), (.32, .180, .153, 0), (.42, .172, .144, 0), (.52, .158, .129, 0), (.58, .148, .119, 0), (.62, .144, .115, 0)); base = lambda p: tube(p, PP, 2.2) - waves(p, 7, 0, .0030, .5, .2); keep = lambda p: smax(-p[:, 2] - .030, np.abs(p[:, 0]) - .152, .01)
    f = lambda p: smax(smax(smax(np.abs(base(p) + .001) - .0034, keep(p), .004), .205 - p[:, 1], .004), p[:, 1] - .585, .004); K = CO(.50, .33, .30); K = {**K, 'half': False}
    a = np.linspace(0, 2 * np.pi, 48, endpoint=False); g_ = lambda p: tube(p, PP, 2.2); st = ribbon(settle(g_, np.stack([.15 * np.sin(a), np.full(48, .580), .12 * np.cos(a)], 1), .0030), .0085, .0036, 6, closed=True, zone=1, up=lambda p: grad(g_, p), floor=.6); front = V(0, .572, .128)
    pk = panel(lambda p: base(p) - .002, [(.040, .470), (.125, .470), (.125, .385), (.118, .378), (.047, .378), (.040, .385)], .0048, .010, tint=.98, **{**CO(.5, .33, .3), 'half': False}); ed = panel(lambda p: base(p) - .002, [(.038, .476), (.127, .476), (.127, .466), (.038, .466)], .0072, .010, zone=1, **{**CO(.5, .33, .3), 'half': False})
    return [part(f, [-.24, .19, -.10], [.24, .60, .26], .0056, 1500, **K), st, bow(front, .036, (0, .1, 1), faces=240, zone=1), pk, ed], None
Nt, Wt = tiltn(16, .062)
@garment('chef-hat', 9, hat(1.03, Nt, Wt))
def g():      # a proud band and a tall cloud of pleats
    up_ = unit(V(.05, 1, -.12)); u = lambda q: ell(q, HO + V(0, 0, -.004), HE * V(1.07, 1.10, 1.09)); c0 = HO + Nt * .16
    def tall(q):      # a column that opens into a puff
        d = q - HO; h = d @ Nt; r = d - h[:, None] * Nt; a = np.arctan2(r[:, 0], r[:, 2]); s = np.sqrt((r[:, 0] / 1.02) ** 2 + ((r @ np.cross(V(1, 0, 0), Nt)) / 1.0) ** 2); R = .226 + .046 * ss(.17, .30, h) - .012 * ss(.10, .17, h) - .30 * np.clip(h - .315, 0, 1) ** 1.0 - .006 * np.cos(a * 16) * ss(.13, .20, h) - .010 * np.cos(a * 5 + 1) * ss(.22, .34, h); top = .368 + .012 * np.cos(a * 5) - .9 * np.clip(.13 - s, 0, 1) ** 2; return smax(smax(s - R, h - top, .045), .075 - h, .008)
    def bandf(q): d = q - HO; h = d @ Nt; r = d - h[:, None] * Nt; s = np.linalg.norm(r / 1.0, axis=1); return smax(np.abs(s - .2305) - .0065, np.abs(h - .108) - .046, .006)
    def pipe(q): d = q - HO; h = d @ Nt; r = d - h[:, None] * Nt; s = np.linalg.norm(r, axis=1); return smax(np.abs(s - .2360) - .0052, np.abs(h - .073) - .0062, .004)
    return [doll.part(H(tall), HLO(-.02, .42), HHI(.52, .42), .0082, 1500, mode='head', gloss=.02), doll.part(H(bandf), HLO(-.10, .42), HHI(.30, .42), .0072, 620, mode='head', gloss=.02), doll.part(H(pipe), HLO(-.14, .42), HHI(.26, .42), .0060, 420, zone=1, mode='head', gloss=.05)], None
EXTRA.update({'chef-jacket': dict(bulk=.012, sleeve=.290), 'chef-apron': dict(bulk=.004)})
