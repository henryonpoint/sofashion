"""Pillows and throws for sofas, beds and chairs: python3 tools/cushions.py writes items-cushions.json and colors-cushions.json.
Names start with pillow- or throw-: src/game/rest.ts knows by that how they lie. a cloth, b trim, c second cloth or fringe. After changing: tools/item-thumbs.cjs."""
import json, math, os
from nowkit import box, orb, part, roll, tube, flat, rod
LEAN = -14
COLS = {
 "cush-calm": [["#f3ebde", "#cdb494", "#d8c4a6"], ["#d9c6ab", "#f5ecdd", "#a98a68"], ["#b9c2a6", "#f2e8d8", "#8b9a78"], ["#c9d6de", "#f7f5ef", "#8fa9ba"], ["#e6c3b4", "#f7efe6", "#c58f7c"], ["#8f7a68", "#e8dac6", "#5e4b3e"], ["#4c4a52", "#d9d4cc", "#8b868c"], ["#fbf8f2", "#2f2d36", "#d9d2c6"]],
 "cush-rich": [["#8e2f3f", "#d9a94e", "#f0d9c4"], ["#2f5a4a", "#d9a94e", "#dfe3cd"], ["#26395c", "#e6cf9c", "#dfe5ee"], ["#c26a35", "#f3dfc2", "#7d3b22"], ["#d9a23a", "#fbf1d8", "#8a5a24"], ["#6b4a78", "#e3c9e6", "#efe0f0"], ["#2c2a33", "#d9b566", "#ece5da"], ["#e39aa8", "#8e2f3f", "#fbeae6"]],
 "cush-fresh": [["#f2a7bb", "#fff7f3", "#d9748f"], ["#a9c9e8", "#fffdf8", "#5f8fbe"], ["#f3dc8c", "#fffaf0", "#d7a93d"], ["#a9cfae", "#fffdf6", "#5f9a6c"], ["#c9b3e6", "#fffaff", "#8d6fbe"], ["#e5674f", "#fff3ea", "#a83a2c"], ["#fffaf3", "#e58aa4", "#f3b9c8"], ["#2f2d36", "#fffaf3", "#8b868c"]],
}
K = 0
def body(w, h, t, f, c="a", **k): return part("pillow", [w, h, t], 0, 0, 0, c, f, e=[LEAN, 0, 0], **k)
def at(h, x, y, z):
    """A point on an upright pillow, after it leans back."""
    a = math.radians(LEAN); u = y - h / 2; return [x, h / 2 + u * math.cos(a) - z * math.sin(a), u * math.sin(a) + z * math.cos(a)]
def rim(w, h, n=6, out=0.0):
    f = [math.sin((i / n - 0.5) * math.pi) for i in range(n)]; c = lambda v: 1 - 0.07 * (1 - v * v); W, H = w / 2 + out, h / 2 + out
    return [at(h, *p) for p in [(v * W, h / 2 - H * c(v), 0) for v in f] + [(W * c(v), h / 2 + v * H, 0) for v in f] + [(-v * W, h / 2 + H * c(v), 0) for v in f] + [(-W * c(v), h / 2 - v * H, 0) for v in f]]
def piping(w, h, c="b", a=0.0055, f=None): return tube(rim(w, h), a, c, f, closed=True, n=3)
def tassels(w, h, c="b"):
    out = []
    for x in (-1, 1):
        for y in (0, 1):
            p = at(h, x * (w / 2 + 0.008), h * y + (0.012 if not y else 0), 0); out += [orb(0.013, x=p[0], y=p[1], z=p[2], c=c, n=7), part("cone", [0.014, 0.05], p[0] + x * 0.012, max(0, p[1] - 0.055), p[2] + 0.006, c, None, n=7)]
    return out
def fringe(w, h, c="c", n=16):
    out = []
    for s in (-1, 1):
        for i in range(n):
            p = at(h, s * (w / 2 * 0.97 + 0.012), h * (0.05 + 0.9 * i / (n - 1)), 0); out.append(box(0.034, 0.007, 0.006, p[0], p[1], p[2], c, r=0))
    return out
def poms(w, h, c="b", n=7):
    pts = rim(w, h, n, 0.008); return [orb(0.014, x=p[0], y=max(0.014, p[1]), z=p[2], c=c, f="plush", n=6) for p in pts]
def bulge(w, h, t, x, y): q = max(0, (1 - (x * 2 / w) ** 4) * (1 - ((y - h / 2) * 2 / h) ** 4)) ** 0.5; return 0.004 + q * t / 2
def line(w, h, t, pts, c="b", a=0.004): return tube([at(h, x, y, bulge(w, h, t, x, y) + 0.001) for x, y in pts], a, c, n=2)
def button(h, t, c="b", k=0.45): p = at(h, 0, h / 2, t / 2 * k + 0.004); return orb(0.017, 0.017, 0.009, x=p[0], y=p[1], z=p[2], c=c, n=10, e=[LEAN, 0, 0])

A = []
def add(id, name, w, h, parts, cols, styles, d=0.2, tap="wobble"):
    A.append({"id": id, "name": name, "cat": "small", "styles": styles.split(), "place": "small", "size": [w, h, d], "cols": "cush-" + cols, "tap": tap, "parts": flat(parts)})
S = 0.42
add("pillow-linen", "Linen pillow", S, S, [body(S, S, .14, "linen"), piping(S, S)], "calm", "quiet coastal farmhouse beachy bleached loft modern")
add("pillow-velvet", "Velvet pillow", S, S, [body(S, S, .15, "velvet"), piping(S, S, "a")], "rich", "paris deco cherry palazzo midcentury luxurious classic loft")
add("pillow-boucle", "Bouclé pillow", .40, .40, [body(.40, .40, .16, "boucle")], "calm", "quiet soft modern bleached midcentury")
add("pillow-big", "Big square pillow", .54, .52, [body(.54, .52, .17, "linen"), piping(.54, .52, "a")], "calm", "quiet coastal soft bleached loft farmhouse boho")
add("pillow-lumbar", "Long striped pillow", .58, .30, [body(.58, .30, .13, "linen"), [line(.58, .30, .13, [(x, .012), (x, .08), (x, .15), (x, .22), (x, .288)], "b") for x in (-.2, -.185, .185, .2)], ], "calm", "quiet coastal farmhouse modern bleached midcentury loft")
add("pillow-tassel", "Tassel pillow", S, S, [body(S, S, .14, "damask", k=1), piping(S, S, "b", .007), tassels(S, S)], "rich", "paris palazzo classic luxurious deco")
add("pillow-round", "Round pleated pillow", .40, .40, [body(.40, .40, .15, "velvet", shape="round", tip=1), button(.40, .15)], "rich", "deco soft cherry palazzo midcentury retro modern")
add("pillow-shell", "Shell pillow", .44, .40, [body(.44, .40, .14, "velvet", shape="shell")], "calm", "coastal beachy soft pastel deco cherry")
add("pillow-knot", "Knot pillow", .30, .27, [tube([[.108 * math.cos(2 * t) * (1 + .42 * math.cos(3 * t)) , .148 + .108 * math.sin(2 * t) * (1 + .42 * math.cos(3 * t)), .046 * math.sin(3 * t)] for t in [i / 30 * 2 * math.pi for i in range(30)]], .036, "a", "velvet", closed=True, n=9)], "calm", "soft modern quiet midcentury", d=.2)
add("pillow-bolster", "Velvet bolster", .60, .19, [roll(.095, .60, 0, .095, 0, "a", "velvet", seg=18), [orb(.014, .02, .02, x=s * .30, y=.095, z=0, c="b", n=8) for s in (-1, 1)]], "rich", "paris deco classic luxurious midcentury palazzo")
add("pillow-fur", "Fluffy pillow", S, S, [body(S, S, .19, "plush")], "calm", "soft cherry luxurious pastel modern loft", d=.22)
add("pillow-leopard", "Leopard pillow", .52, .32, [body(.52, .32, .14, "leopard", k=1), piping(.52, .32, "b")], "calm", "cherry thrifted palazzo deco loft")
add("pillow-check", "Checkerboard pillow", S, S, [body(S, S, .14, "checker", k=1), piping(S, S)], "fresh", "soft thrifted seventies retro modern")
add("pillow-stripe", "Striped pillow", S, S, [body(S, S, .14, "cabana", k=1), piping(S, S)], "fresh", "palazzo coastal beachy bleached retro")
add("pillow-gingham", "Gingham frill pillow", .42, .42, [body(.36, .36, .14, "gingham", k=1, flare=.035, r=26)], "fresh", "cherry farmhouse cottage pastel soft")
add("pillow-floral", "Flowery frill pillow", .42, .42, [body(.36, .36, .14, "floral", k=1, flare=.035, r=26)], "fresh", "cottage cherry paris farmhouse pastel thrifted")
add("pillow-bow", "Bow pillow", .42, .34, [body(.42, .34, .14, "linen"),
    [part("pillow", [.12, .10, .04], s * .062, .14, .066, "b", "velvet", e=[LEAN, 0, s * 12]) for s in (-1, 1)], orb(.02, x=0, y=.19, z=.084, c="b", f="velvet", n=9), [tube([[0, .18, .083], [s * .03, .13, .092], [s * .045, .075, .09]], .012, "b", "velvet", n=5) for s in (-1, 1)]], "fresh", "cherry soft pastel paris")
add("pillow-flower", "Flower pillow", .44, .42, [body(.44, .42, .15, "plush", shape="flower"), [part("pillow", [.15, .15, .07], 0, .135, .056, "b", "plush", e=[LEAN, 0, 0], shape="round", n=4)]], "fresh", "soft pastel seventies retro cherry", d=.22)
add("pillow-heart", "Heart pillow", .42, .38, [body(.42, .38, .16, "velvet", shape="heart")], "fresh", "cherry pastel soft")
add("pillow-pompom", "Pom-pom pillow", .43, .43, [body(.40, .40, .14, "dots", k=1), poms(.40, .40)], "fresh", "boho pastel beachy cottage retro thrifted")
add("pillow-fringe", "Fringed plaid pillow", .50, .38, [body(.44, .38, .14, "plaid", k=1), fringe(.44, .38)], "rich", "farmhouse cottage boho thrifted classic loft")
add("pillow-woven", "Woven pillow", .44, .44, [body(.44, .44, .14, "houndstooth", k=1), tassels(.44, .44, "c")], "calm", "boho loft midcentury thrifted modern")
add("pillow-leather", "Leather pillow", .46, .34, [body(.46, .34, .13, "leather"), piping(.46, .34, "a"), button(.34, .13, "a", .9)], "rich", "loft midcentury modern seventies thrifted")
add("pillow-scallop", "Wavy edge pillow", .46, .46, [body(.40, .40, .15, "linen", flare=.03, r=11), piping(.40, .40)], "fresh", "palazzo pastel coastal cherry paris soft")
add("pillow-sleep", "Bed pillow", .64, .42, [body(.58, .36, .19, "linen", flare=.028, r=9)], "calm", "quiet paris coastal farmhouse soft cottage classic bleached loft modern", d=.22)

def folded(w, d, f, c="a", n=3, th=.024, puff=.011):
    small = 1 if f in ("plaid", "cabana", "checker", "floral") else None
    """A throw folded in layers, each a little smaller and off, with a round fold at the back."""
    out = []
    for i in range(n): out.append(box(w * (1 - .012 * i), th, d * (.97 - .02 * i), .003 * (-1) ** i, i * (th - .003), .004 - .004 * i, c, f, r=puff, k=small))
    return out
def ends(w, d, y=.004, c="b", n=None):
    n = n or max(8, round(d / .035)); return [box(.045, .006, .010, s * (w / 2 + .014), y, -d / 2 + .02 + i * (d - .04) / (n - 1), c, r=0) for s in (-1, 1) for i in range(n)]
def front(w, d, y=.004, c="b", n=None):
    n = n or round(w / .035); return [box(.010, .006, .045, -w / 2 + .02 + i * (w - .04) / (n - 1), y, d / 2 + .01, c, r=0) for i in range(n)]
def stripes(w, d, xs, c="b", y=.068): return [box(k, .003, d * .92, x, y - .002, 0, c, "linen", r=0) for x, k in xs]
def throw(id, name, w, d, parts, cols, styles, h=.075): add(id, name, w, h, parts, cols, styles, d=d)
throw("throw-knit", "Chunky knit throw", .48, .42, [folded(.42, .40, "boucle", n=3, th=.028, puff=.013), ends(.42, .40, .006, "a")], "calm", "quiet soft farmhouse coastal bleached loft modern")
throw("throw-plaid", "Plaid throw", .46, .44, [folded(.44, .38, "plaid"), front(.44, .38, .005, "c")], "rich", "farmhouse cottage classic thrifted loft")
throw("throw-fur", "Fluffy throw", .48, .42, [folded(.48, .42, "plush", n=2, th=.042, puff=.02)], "calm", "luxurious soft cherry loft modern deco")
throw("throw-stripe", "Striped cotton throw", .46, .44, [folded(.44, .38, "cabana"), front(.44, .38, .005, "a")], "fresh", "coastal beachy bleached palazzo retro")
throw("throw-crochet", "Crochet squares throw", .46, .42, [folded(.46, .42, "checker"), [orb(.022, .007, .022, x=x, y=.071, z=z, c="c", n=8) for x in (-.15, -.05, .05, .15) for z in (-.13, -.045, .045, .13)]], "fresh", "seventies thrifted boho retro cottage")
W = 1.24
throw("throw-bed-knit", "Knit bed throw", 1.32, .54, [folded(W, .52, "boucle", n=2, th=.034, puff=.015), ends(W, .52, .008, "a")], "calm", "quiet soft farmhouse coastal bleached modern", h=.07)
throw("throw-bed-velvet", "Velvet bed runner", 1.24, .50, [folded(W, .50, "velvet", n=2, th=.03, puff=.013), [box(W * .985, .004, .022, 0, .055, z, "b", "velvet", r=0) for z in (-.19, .19)]], "rich", "paris deco luxurious palazzo classic cherry", h=.06)
throw("throw-bed-quilt", "Folded quilt", 1.24, .56, [folded(W, .54, "floral", n=3, th=.03, puff=.014)], "fresh", "cottage farmhouse cherry pastel thrifted paris", h=.085)
throw("throw-bed-plaid", "Plaid bed throw", 1.32, .54, [folded(W, .52, "plaid", n=2, th=.03, puff=.013), ends(W, .52, .006, "c")], "rich", "farmhouse classic loft midcentury boho thrifted", h=.06)
throw("throw-bed-fur", "Fluffy bed throw", 1.24, .56, [folded(W, .56, "plush", n=2, th=.044, puff=.021)], "calm", "luxurious soft cherry deco loft pastel", h=.09)
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "src", "data")
def clean(v):
    if isinstance(v, float): v = round(v, 3); return int(v) if v == int(v) else v
    if isinstance(v, (list, tuple)): return [clean(i) for i in v]
    if isinstance(v, dict): return {k: clean(i) for k, i in v.items() if i is not None}
    return v
open(D + "/items-cushions.json", "w").write("[\n" + ",\n".join(json.dumps(clean(d), separators=(",", ":"), ensure_ascii=False) for d in A) + "\n]\n")
open(D + "/colors-cushions.json", "w").write("{\n" + ",\n".join(f' "{k}": ' + json.dumps(v) for k, v in COLS.items()) + "\n}\n"); print(len(A), "things")
