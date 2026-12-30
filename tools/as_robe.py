"""The robe of the hot springs: a cotton yukata, closed left over right as she wears it, tied with a sash. It is lent there and never sold, so it is not in the clothes files.
usage: python3 tools/as_robe.py, then the same with FINE=1."""
import sys; sys.dont_write_bytecode = True
import numpy as np
import clothes
from clothes_tops import *

@garment('ag-robe', 7)
def g():
    S_ = fit(.026, (.150, .172, .150, 0), (.24, .170, .148, 0), (.34, .168, .142, 0), (.44, .164, .134, 0), (.52, .154, .124, 0), (.58, .142, .112, 0), (.62, .138, .108, 0), (.68, .141, .110, 0), (.76, .143, .112, 0), (.86, .142, .109, 0), (.91, .126, .096, -.004))
    t = topf(S_, [(-.03, .068), (.08, .070), (.20, .078), (.31, .088)], .312, .16, None, .028)
    vn = lambda p: smin(neck(p, .066, 1.0, .004, .066, .066), smax(np.abs(p[:, 0]) - .60 * np.clip(p[:, 1] - .845, 0, 1), .01 - p[:, 2], .004), .006)
    raw = lambda p: t.raw(p) + crumple(p) * .6
    slit = lambda p: smax(np.abs(p[:, 0] + .052 + .05 * (.40 - p[:, 1])) - .20 * np.clip(.36 - p[:, 1], 0, 1) ** 1.2, -p[:, 2] + .02, .004)
    f = lambda p: smax(smax(smax(raw(p) - .0035 * waves(p, 7, 1, 0, .16, .5), .165 - p[:, 1], .006), -vn(p), .006), -slit(p), .004)
    # her left side (x above 0) lies on top: the long edge runs from her left shoulder down to her right hip
    r2 = lambda p: t.raw(p)
    top = curve(r2, [(.060, .955), (.050, .915), (.022, .872), (-.022, .815), (-.062, .755), (-.092, .690), (-.104, .640)], .0135, .0052, n=20, half=False, zone=1, lift=.003)
    low = curve(r2, [(-.060, .955), (-.050, .915), (-.026, .880), (-.004, .852)], .0125, .0046, n=10, half=False, zone=1, lift=.001)
    back = bind(r2, vn, [(.064 * np.cos(a), .962, -.006 - .060 * np.sin(a)) for a in np.linspace(.05, np.pi - .05, 14)], .0120, .0055, False, zone=1)
    skirt_ = curve(raw, [(-.106, .585), (-.094, .48), (-.080, .36), (-.066, .25), (-.056, .172)], .0050, .0034, n=16, half=False, tint=.90, mode='coat', loose=.3)
    sash, sf = band(V(0, .622, 0), V(0, 1, 0), .1420, .1120, .036, 36, .004, 5, zone=2, pat=0, gloss=.12)
    line = [band(V(0, y, 0), V(0, 1, 0), .1475, .1175, .0035, 34, .002, 3, zone=3, pat=0)[0] for y in (.638, .606)]
    knot = bow(V(.030, .622, .120), .085, (.12, 0, 1), faces=360, zone=2)
    cu, cf = band(SH + ARM * .306, ARM, .0885, .0885, .008, 18, rows=3, zone=1, pat=0, puff=.002)
    return [part(f, [0, .14, -.24], [.49, 1.06, .24], .0056, 2300, pat=P['windowpane'], mode='coat', loose=SW(.5, .2, .22)), top, low, back, skirt_, sash, *line, knot, cu], ALL(f, sf)
EXTRA.update({'ag-robe': dict(bulk=.026, sleeve=.300)})
if __name__ == '__main__': clothes.make('ag-robe')
