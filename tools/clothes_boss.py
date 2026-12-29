"""Clothes for the boss of a big company: a sharp jacket with golden buttons and a briefcase. Same tools as clothes.py. The rest of the style uses these and older cuts in new cloth: src/data/clothes-boss.json.
usage: python3 tools/clothes.py [id …], then the same with FINE=1."""
from clothes_new_tops import *
import clothes_new_extras as EX, clothes_new_legs as LG
from clothes_new_extras import ball, box, handcord, inhand

@garment('boss-blazer', 7)
def g():      # strong shoulders, a small waist, wide lapels and two rows of golden buttons
    PP = fit(.024, (.42, .186, .156, 0), (.48, .176, .146, 0), (.54, .160, .130, 0), (.595, .1420, .1130, 0), (.635, .1345, .1070, .001), (.68, .1340, .1075, .002), (.74, .1390, .1130, .002), (.79, .1440, .1160, .001), (.86, .1470, .1110, 0), (.91, .1310, .0980, -.004)); t = topf(PP, [(-.03, .073), (.05, .070), (.20, .0610), (.30, .0565), (.37, .0545)], .366, .440, None, .022); raw = lambda p: t.raw(p) + crumple(p) * .45
    Y = .735; nk = (.064, 1.0, .0, .085, .062); vn = lambda p: smax(smax(np.abs(p[:, 0]) - .34 * np.clip(p[:, 1] - Y, 0, 1), .02 - p[:, 2], .004), Y - p[:, 1], .004); f = lambda p: smax(smax(raw(p), .440 - p[:, 1], .006), -np.minimum(neck(p, *nk), vn(p)), .008)
    lap = panel(t.raw, [(.001, Y - .002), (.058, .790), (.124, .892), (.094, .900), (.126, .930), (.104, .945), (.064, .952), (.044, .868)], .0095); co = collar(t.raw, [(.058, .940, .1), (.082, .893, .1), (.106, .930, .06), (.110, .952, .02), (.102, .957, -.025), (.068, .950, -.080), (0, .940, -.104)], ((.054, .955, .05), (.058, .964, .030), (.062, .972, -.010), (.044, .978, -.058), (0, .980, -.072)), .011, .007)
    y = np.linspace(Y - .004, .448, 14); ed = ribbon(onto(raw, np.stack([.048 + .016 * (Y - y), y, 0 * y], 1), lift=.0010), .0034, .0034, 5, tint=.84, floor=.6, **CO(.5, .42, .1)); pk = [panel(raw, [(.076, .545), (.140, .545), (.140, .520), (.076, .520)], .0075, .010, tint=.96, **CO(.5, .42, .1))]
    hk = patch(raw, 'pocket', (.100, .842), (.021, .006), .0048, 14, zone=1); fold = panel(t.raw, [(.082, .848), (.092, .870), (.101, .852), (.112, .868), (.118, .848)], .0060, .007, half=False, zone=1); cu, cf = cuff(.360, .0560, .0060, pat=0, puff=.001)
    bt = studs(raw, [(x, yy) for yy in (.690, .635) for x in (.040, -.040)], .0118, GOLD, n=14) + studs(raw, [(x, .575) for x in (.040, -.040)], .0118, GOLD, n=14, **CO(.5, .42, .1))
    return [part(f, [0, .40, -.22], [.49, 1.06, .22], .0052, 2200, **CO(.5, .42, .1)), lap, co, ed, *pk, hk, fold, cu, *bt], ALL(f, cf)
@garment('briefcase', 8)
def g():      # hard, slim, with golden corners, two locks and her initials-to-be
    bh = dict(mode='hand', half=False); at = c, B, loc, wd = inhand(.108); lt = dict(pat=P['leather'], gloss=.5); f = lambda p: box(loc(p), V(0, -.004, 0), (.108, .066, .024), .007) + .0022 * (np.abs(loc(p)[:, 2]) < .0022); a = np.linspace(-np.pi / 2, np.pi / 2, 13)
    hd = handcord(at, np.stack([.034 * np.sin(a), .058 + .042 * np.cos(a) ** .6, 0 * a], 1), .0062, zone=1, gloss=.4); band_ = lambda p: smax(np.abs(f(p) - .0012) - .0030, np.abs(np.abs(loc(p)[:, 0]) - .070) - .0095, .003)
    corner = lambda p: smax(np.abs(f(p) - .0010) - .0028, .163 - np.abs(loc(p)[:, 0]) - np.abs(loc(p)[:, 1] + .004), .003)
    return [part(f, c - .13, c + .13, .0050, 700, **bh, **lt), part(band_, c - .13, c + .13, .0042, 420, zone=1, **bh, **lt), part(corner, c - .13, c + .13, .0042, 380, zone=GOLD, gloss=.9, **bh), hd] + [dict(ball(wd(V(x, .046, .0275)), V(.0125, .0080, .0045), 1, B, zone=GOLD, mode='hand')) for x in (-.070, .070)] + [dict(ball(wd(V(0, .020, .0265)), V(.0090, .0090, .0030), 1, B, zone=GOLD, mode='hand'))], None
EXTRA.update({'boss-blazer': dict(bulk=.022, sleeve=.352)})
