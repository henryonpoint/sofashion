"""The surf suit of the water park: a one-piece with a covered back, short sleeves and shorts. Same tools as clothes.py. Names, prices and colors: src/data/clothes-water.json."""
from clothes_new_legs import *
from clothes_new_tops import *

NAPE = lambda p: ell(p, V(0, .893, -.062), V(.062, .052, .060))       # the skin of her upper back, hidden so it can not poke through when she leans
@garment('surf-swimsuit', 5)
def g():
    nk = (.066, 1.0, .018, .066, .060); f1 = topf(fit(.0080), [(-.03, .050), (.06, .049), (.16, .0465), (.22, .045)], .196, .540, nk); f0 = lambda p: f1(p) - .0035 * np.exp(-((p[:, 0] / .06) ** 2 + ((p[:, 1] - .90) / .06) ** 2)) * (p[:, 2] < -.01); f0.raw = f1.raw; W = fit(.0070)
    legs = lambda p: smax(smax(smin(smax(tube(p, W, 2.1), .455 - p[:, 1], .05), smin(legf(p, .0075), ell(p, V(0, .464, -.002), V(.046, .050, .074)), .015), .014), .350 - p[:, 1], .005), p[:, 1] - .590, .004)
    side = around(f0, .0006, .0032, lambda p: smax(np.abs(p[:, 2] + .002) - .0100, np.maximum(.09 - p[:, 0], p[:, 1] - .78), .003)); hem, hf = waist(.548, .0095, .0110, tint=1., zone=1, pat=0)
    c, cf = band(V(.0885, .358, .0040), V(0, 1, 0), .0510, .0510, .0075, 24, .002, 3, pat=0, tint=.93, zone=1); zp = curve(f0, [(0, .955), (0, .800)], .0050, .0040, n=12, lift=.0010, zone=1, gloss=.3)
    return [part(f0, TOPLO, TOPHI, .0048, 900, gloss=.10), part(legs, LEGLO, LEGHI, .0050, 560, gloss=.10, zone=1), hem, c, part(side, [.08, .54, -.03], [.17, .80, .03], .0038, 110, zone=1), dict(neckrib(f0, nk, .010, .0065), zone=1), cuff(.196, .0465, .0085, pat=0, zone=1, puff=.002)[0], zp], ALL(f0, legs, hf, cf, PIT, NAPE)
