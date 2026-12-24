"""Holiday decorations, second half: the rest of the year. Used by tools/holidays.py."""
from fest_winter import *


def pot(pts, c, seg=18, f="gloss", p=(0, 0, 0)):
    return lathe(pts, c, seg, p=p, f=f)


def stems(tips, foot, c, a=0.003, bend=0.35, f=None, y0=0.02):
    out = []
    for x, y, z in tips:
        out += tube(a, [[foot[0], y0, foot[2]], [foot[0] + (x - foot[0]) * bend * 0.5, foot[1], foot[2] + (z - foot[2]) * bend * 0.5], [x, y, z]], c, f=f)
    return out


def dome(n, R, y, r, cs="aab", H=0.72, n2=13):
    out = []
    for i in range(n):
        t = 1 - (i + 0.5) / n
        s = math.sqrt(1 - t * t)
        a = i * 2.39996
        out += bloom(r, math.sin(a) * s * R, y + t * R * H, math.cos(a) * s * R, cs[i % len(cs)], H=r * 1.05, n=n2, w=1.25, e=[math.degrees(math.acos(t)) * 0.8 * math.cos(a), 0, -math.degrees(math.acos(t)) * 0.8 * math.sin(a)])
    return out


# ---------------------------------------------------------------- Hanukkah
# a metal, b candles, c plate or cloth, d second color
colors("hol-light", silver=[CHROME, "#f7f9fb", "#3d6ea5", "#dbe8f0"], gold=[GOLD, "#f7f1e6", "#1c2f4f", "#f3ead9"], blue=[CHROME, "#3d6ea5", "#f7f9fb", "#6f9fc4"], bronze=[BRONZE, "#fbf5e9", "#8fa9c4", "#e3d3bc"])


def menorah():
    out = lathe([[0, 0], [0.075, 0], [0.078, 0.008], [0.05, 0.018], [0.016, 0.034], [0.011, 0.06], [0.018, 0.074], [0.011, 0.088], [0.0085, 0.15], [0.015, 0.162], [0.0085, 0.174], [0.0075, 0.27], [0.017, 0.282], [0.017, 0.29], [0, 0.29]], "a", 18, f="metal")
    for i in range(4):
        r = 0.05 + i * 0.047
        out += P("torus", [r, 0.0062, 180], [0, 0.246, 0], "a", n=20, e=[0, 0, 180], f="metal")
        for s in (1, -1):
            out += lathe([[0, 0.24], [0.0062, 0.24], [0.008, 0.25], [0.0155, 0.256], [0.0155, 0.264], [0, 0.264]], "a", 10, p=(s * r, 0, 0), f="metal")
    # The helper candle in the middle is lit first and stands higher; the others from right to left as we see them, one more each night.
    out += cyl(0.0068, 0.105, 0, 0.285, 0, "b", n=8, r=0.002) + flame(0, 0.388, 0, 1.0, "glow1", 0.08)
    xs = [0.05 + i * 0.047 for i in range(3, -1, -1)] + [-(0.05 + i * 0.047) for i in range(4)]
    for i, x in enumerate(xs):
        out += cyl(0.0068, 0.085, x, 0.26, 0, "b", n=8, r=0.002) + flame(x, 0.343, 0, 1.0, f"glow{i + 2}", 0)
    return out + halo(0.3, 0, 0.35, 0.03, b=0.14)


S.add("menorah", "Menorah", "holiday", "small", [0.42, 0.43, 0.16], "hol-light", menorah(), tap="candles", light={"y": 0.36, "r": 1.6})


def dreidel(x, z, k, ry, c, lean=0):
    p = box(0.05, 0.05, 0.05, 0, 0.03, 0, c, r=0.007, f="woody") + P("cone", [0.0345, 0.032], [0, 0, 0], c, n=4, e=[180, 45, 0], f="woody") + cyl(0.006, 0.036, 0, 0.078, 0, c, n=7, f="woody") + sum((box(q[0], q[1], 0.002, q[2], 0.036 + q[3], 0.0255, "a", r=0, f="metal") for q in ((0.026, 0.005, 0, 0.03), (0.005, 0.03, 0.01, 0.002), (0.005, 0.012, -0.0105, 0.002))), [])
    return move(p, x, 0, z, ry, k)


def coin(x, y, z, a=0.017, e=None, c="#dcb25c"):
    return cyl(a, 0.0045, x, y, z, c, n=12, r=0.001, e=e, f="metal")


S.add("dreidels", "Dreidels and gelt", "holiday", "small", [0.36, 0.14, 0.24], "hol-light", pot([[0, 0], [0.05, 0], [0.055, 0.006], [0.085, 0.03], [0.088, 0.036], [0.08, 0.034], [0.05, 0.012], [0, 0.012]], "c", 22, p=(-0.08, 0, -0.01)) + sum((coin(-0.08 + math.sin(i * 2.4) * 0.05 * math.sqrt(i / 14), 0.014 + 0.024 * (1 - i / 14), -0.01 + math.cos(i * 2.4) * 0.05 * math.sqrt(i / 14), e=[20 * math.sin(i * 5), 0, 24 * math.cos(i * 3)]) for i in range(14)), [])
      + dreidel(0.07, 0.0, 1.0, 20, "b") + dreidel(0.135, -0.055, 0.85, -30, "d") + coin(0.05, 0.0, 0.075) + coin(0.085, 0.0, 0.085) + coin(0.071, 0.0045, 0.078) + coin(0.13, 0, 0.055), tap="spin")
S.add("blue-table", "Blue table runner", "holiday", "small", [1.2, 0.3, 0.24], "hol-light", box(1.2, 0.004, 0.23, 0, 0, 0, "d", r=0.001, f="linen") + sum((box(1.2, 0.0046, 0.008, 0, 0, s, "c", r=0, f="linen") for s in (-0.1, -0.084, 0.084, 0.1)), []) + sum((box(0.018, 0.003, 0.004, s * 0.608, 0, -0.105 + i * 0.03, "d", r=0) for s in (1, -1) for i in range(8)), [])
      + sum((lathe([[0, 0.004], [0.026, 0.004], [0.03, 0.01], [0.036, 0.05], [0.032, 0.05], [0.028, 0.014], [0, 0.014]], "c", 14, p=(x, 0, 0), f="gloss") + cyl(0.026, 0.024, x, 0.012, 0, "b", n=12) + flame(x, 0.036, 0, 0.9, glow=0.1) for x in (-0.47, -0.16, 0.16, 0.47)), []) + sum((pot([[0, 0.004], [0.03, 0.004], [0.04, 0.03], [0.026, 0.07], [0.029, 0.078], [0, 0.074]], "a", 14, "metal", (x, 0, 0)) + move(dome(9, 0.042, 0.09, 0.032, "bbd", 0.85, 8), x) for x in (-0.315, 0, 0.315)), []), tap="lamp", light={"y": 0.15, "r": 1.4})


def plate(R, c, y=0.0, f="gloss", x=0, z=0):
    return lathe([[0, y], [R * 0.6, y], [R, y + R * 0.12], [R * 0.99, y + R * 0.15], [R * 0.6, y + 0.008], [0, y + 0.008]], c, 26, p=(x, 0, z), f=f)


def stand(R, h, c="a", f="gloss"):
    """A cake stand."""
    return lathe([[0, 0], [R * 0.5, 0], [R * 0.5, 0.006], [R * 0.2, 0.018], [R * 0.09, 0.04], [R * 0.09, h - 0.03], [R * 0.3, h - 0.012], [R, h - 0.01], [R, h + 0.004], [R * 0.96, h], [0, h]], c, 28, f=f)


S.add("donuts", "Jelly donuts", "holiday", "small", [0.28, 0.2, 0.28], "hol-light", stand(0.13, 0.08, "c") + sum((move(ball(0.034, 0, 0, 0, "#c98a4b", b=0.024, n=12, g="food") + ball(0.026, 0, 0.032, 0, "#fff6ea", b=0.0085, n=10, g="food") + ball(0.008, 0.0, 0.043, 0, "#b8303a", b=0.005, n=7, g="food"), x, 0.08 + y, z) for x, y, z in [(math.sin(a) * 0.078, 0, math.cos(a) * 0.078) for a in [i * 1.047 for i in range(6)]] + [(0, 0, 0), (0.035, 0.044, 0.015), (-0.03, 0.044, 0.025), (0, 0.044, -0.036)]), []), tap="eat")

# ---------------------------------------------------------------- New Year
# a mirror or balloon one, b balloon two, c ribbon and cord, d metal
colors("hol-party", gold=[CHROME, "#e6c77f", "#fbf6ec", GOLD], silver=[CHROME, "#e4e9ee", "#aebccb", CHROME], blush=["#f3d2ca", "#e2b09a", "#fbf1ea", ROSE], black=["#3a3737", "#e6c77f", "#fbf6ec", GOLD], sage=["#b7c7a0", "#fbf6ec", "#6f8f62", GOLD], blue=["#6f9fc4", "#f7f9fb", "#c8333f", CHROME], butter=["#f5e2a0", "#fbf6ec", "#f0b7c3", GOLD])


def mirrorball(x, y, z, r, c="a", n=16, g="spin"):
    """A ball of flat mirrors: rows of small tiles over a dark middle."""
    out = ball(r * 0.965, x, y - r * 0.965, z, "#8b8f98", n=12, g=g, f="metal")
    rows = max(6, round(n * 0.55))
    for j in range(rows):
        t = math.pi * (j + 0.5) / rows
        m = max(4, round(n * math.sin(t)))
        w = 2 * math.pi * r * math.sin(t) / m * 0.94
        h = math.pi * r / rows * 0.93
        for i in range(m):
            a = 2 * math.pi * (i + 0.5 * (j % 2)) / m
            out += box(w, h, 0.006, x + math.sin(a) * math.sin(t) * r * 0.975, y + math.cos(t) * r * 0.975 - h / 2, z + math.cos(a) * math.sin(t) * r * 0.975, c, r=0, e=[-(90 - math.degrees(t)), math.degrees(a), 0], f="metal", g=g)
    return out + cyl(r * 0.14, r * 0.12, x, y + r * 0.95, z, "d", n=10, r=0.002, f="metal")


S.add("disco", "Mirror ball", "holiday", "hang", [0.5, 0.95, 0.5], "hol-party", cyl(0.003, 0.5, 0, -0.5, 0, "d", n=5, f="metal") + mirrorball(0, -0.72, 0, 0.225, n=20), tap="spin", light={"y": -0.7, "col": "#fff1d8", "r": 3.6})
S.add("disco-trio", "Mirror ball cluster", "holiday", "hang", [1.05, 1.1, 0.6], "hol-party", sum((cyl(0.0025, h, x, -h, z, "d", n=5, f="metal") + mirrorball(x, -h - r, z, r, c, n) for x, z, h, r, c, n in ((-0.02, 0.05, 0.5, 0.18, "a", 15), (0.33, -0.05, 0.34, 0.12, "b", 11), (-0.34, -0.03, 0.72, 0.13, "b", 11), (0.2, 0.12, 0.86, 0.075, "a", 8))), []), tap="spin", light={"y": -0.7, "col": "#fff1d8", "r": 3.6})
S.add("disco-pile", "Mirror balls", "holiday", "floor", [0.74, 0.5, 0.6], "hol-party", mirrorball(-0.1, 0.25, -0.03, 0.25, "a", 20, None) + mirrorball(0.22, 0.13, 0.1, 0.13, "b", 12, None) + mirrorball(-0.2, 0.075, 0.21, 0.075, "b", 8, None) + mirrorball(0.075, 0.055, 0.235, 0.055, "a", 7, None), tap="wobble")


def coupe(x, y, z, fill="#f0cf7a"):
    return P("lathe", [12], [x, y, z], "#eaf2f2", pts=[[0, 0], [0.026, 0.001], [0.0035, 0.006], [0.0035, 0.05], [0.03, 0.062], [0.043, 0.085], [0.041, 0.085], [0.02, 0.064]], g="glass") + cyl(0.036, 0.004, x, y + 0.071, z, fill, n=12, r=0)


def coupes():
    out = plate(0.17, "d", f="metal")
    y = 0.012
    for n, m in ((0, 7), (1, 3), (2, 1)):
        if m == 7:
            spots = [(0, 0)] + [(math.sin(i * math.pi / 3) * 0.088, math.cos(i * math.pi / 3) * 0.088) for i in range(6)]
        elif m == 3:
            spots = [(math.sin(i * 2.094 + 0.52) * 0.05, math.cos(i * 2.094 + 0.52) * 0.05) for i in range(3)]
        else:
            spots = [(0, 0)]
        for x, z in spots:
            out += coupe(x, y + n * 0.086, z)
    return out + ball(0.008, 0, y + 0.2465, 0, "#c8333f", n=8)


S.add("coupes", "Coupe tower", "holiday", "small", [0.35, 0.28, 0.35], "hol-party", coupes(), tap="snap")


def balloon(x, y, z, r, c, g="sway", s=(0.0, 0.0), f="gloss", cord="c", to=None):
    out = ball(r, x, y, z, c, b=r * 1.14, n=16, g=g, f=f) + cone(r * 0.13, r * 0.14, x, y - r * 0.1, z, c, n=7, g=g, f=f)
    if to:
        out += tube(0.0018, [[x, y - r * 0.08, z], [(x + to[0]) / 2 + 0.02, (y + to[1]) / 2, (z + to[2]) / 2], list(to)], cord, g=g)
    return out


def bunch(list_, foot):
    return sum((balloon(x, y, z, r, c, to=foot) for x, y, z, r, c in list_), [])


S.add("balloons", "Balloon bouquet", "holiday", "floor", [0.72, 1.75, 0.6], "hol-party", bunch([(0, 1.42, 0, 0.145, "b"), (-0.19, 1.2, 0.05, 0.14, "a"), (0.19, 1.22, 0.04, 0.14, "c"), (0.02, 1.08, 0.13, 0.135, "b"), (-0.12, 1.4, -0.13, 0.13, "c"), (0.17, 1.44, -0.12, 0.13, "a"), (0.0, 0.98, -0.08, 0.125, "a")], (0, 0.1, 0)) + present(0.17, 0.11, 0.17, 0, 0, 0, "b", "d", rf="metal"), tap="pop")
S.add("balloon-sky", "Ceiling balloons", "holiday", "hang", [1.5, 0.95, 1.1], "hol-party", sum((balloon(x, -0.02 - r * 2.28 - dy, z, r, c) + ribbon(0.006, [[x, -0.02 - r * 2.3 - dy, z], [x + 0.02, -0.02 - r * 2.3 - dy - L * 0.35, z + 0.015], [x - 0.02, -0.02 - r * 2.3 - dy - L * 0.7, z], [x + 0.01, -0.02 - r * 2.3 - dy - L, z]], "c", tip=2, n=6, g="sway", f="metal") for x, z, r, c, dy, L in ((-0.55, 0.05, 0.14, "b", 0, 0.5), (-0.27, -0.2, 0.145, "a", 0, 0.42), (-0.2, 0.25, 0.13, "c", 0.02, 0.55), (0.06, 0.02, 0.15, "b", 0, 0.48), (0.33, -0.25, 0.135, "c", 0, 0.4), (0.38, 0.17, 0.145, "a", 0, 0.52), (0.62, -0.03, 0.13, "b", 0.02, 0.45))), []), tap="pop")


def confetti(n, w, d):
    cs = "abcd"
    out = []
    for i in range(n):
        x = (math.sin(i * 12.9898) * 43758.5453) % 1 - 0.5
        z = (math.sin(i * 78.233 + 1) * 43758.5453) % 1 - 0.5
        out += box(0.026 + 0.014 * ((i * 7) % 3) / 2, 0.0025, 0.017, x * w, 0.0035 + 0.0008 * (i % 3), z * d, cs[i % 4], r=0, e=[0, i * 47 % 180, 0], f="metal" if i % 4 == 3 else None)
    return out


S.add("confetti", "Confetti", "holiday", "rug", [1.7, 0.02, 1.1], "hol-party", confetti(120, 1.64, 1.04), tap="pop")
S.add("ice-bucket", "Ice bucket", "holiday", "small", [0.24, 0.36, 0.24], "hol-party", lathe([[0, 0], [0.07, 0], [0.072, 0.008], [0.098, 0.17], [0.103, 0.176], [0.098, 0.182], [0.09, 0.174], [0.068, 0.02], [0, 0.14]], "a", 24, f="metal") + sum((ringt(0.02, 0.005, s * 0.112, 0.14, 0, "d", n=14, e=[0, 0, 0], f="metal") for s in (1, -1)), []) + sum((box(0.034, 0.03, 0.034, math.sin(i * 2.1) * 0.05, 0.148 + 0.008 * (i % 2), math.cos(i * 2.1) * 0.05, "#eaf6fa", r=0.005, e=[i * 20, i * 40, 10]) for i in range(7)), [])
      + move(lathe([[0, 0], [0.034, 0], [0.036, 0.01], [0.036, 0.11], [0.03, 0.15], [0.0135, 0.19], [0.012, 0.24], [0.0155, 0.243], [0.0155, 0.255], [0, 0.257]], "#3f6b4f", 16, f="gloss") + cyl(0.0155, 0.055, 0, 0.206, 0, "b", top=0.0135, n=12, f="metal") + cyl(0.0367, 0.05, 0, 0.045, 0, "c", n=16, r=0.001), 0.012, 0.09, 0), tap="pop")


def starline(w=1.92):
    """Folded stars and beads on two loose strings."""
    out = []
    for y, drop, m, r, c, o in ((0.13, 0.1, 9, 0.058, "b", 0), (0.12, 0.24, 8, 0.045, "a", 0.5)):
        ln = drape(w - 0.06, drop, 2, y, 0.03 + o * 0.03)
        out += tube(0.0022, ln, "d")
        for i in range(m):
            t = (i + 0.5) / m
            u = (t * 2) % 1
            x = -(w - 0.06) / 2 + t * (w - 0.06)
            yy = y - drop * (1 - (2 * u - 1) ** 2)
            out += sum((cone(L * 0.24, L, x + math.sin(math.radians(a)) * L / 2, yy - r * 0.9 - L / 2 + math.cos(math.radians(a)) * L / 2, 0.03 + o * 0.03, c, n=4, e=[0, 0, -a], f="metal") for a, L in [(k * 72, r) for k in range(5)]), []) + ball(0.008, x, yy - 0.008, 0.03 + o * 0.03, WARM, n=6, g="glow")
    return out


S.add("starline", "String of stars", "holiday", "wall", [1.92, 0.42, 0.09], "hol-party", starline(), tap="lamp", light={"y": 0, "r": 0})

# ---------------------------------------------------------------- Lunar New Year
# a silk or paper, b flowers or fruit, c gold metal, d leaves or vase
colors("hol-lunar", red=["#c8232c", "#f2a24a", GOLD, "#4f7d4a"], coral=["#dc5a48", "#f0b7c3", GOLD, "#7d977f"], wine=["#8e2130", "#f0b7c3", GOLD, "#5f7d4d"], gold=["#e0b04e", "#c8232c", BRONZE, "#5f7d4d"])


def silk(x, y, z, r, c="a", squash=0.82, tassel=0.2, metal="c", rib=14, step=9):
    """A round silk lantern; y is its top."""
    h = r * squash * 2
    out = P("gourd", [r, h, 0.07], [x, y - h, z], c, n=rib, flare=0, r=step, f="linen")
    for yy in (y - 0.012, y - h - 0.014):
        out += cyl(r * 0.4, 0.026, x, yy, z, metal, n=14, r=0, f="metal")
    if tassel:
        out += ball(0.015, x, y - h - 0.052, z, metal, n=8, f="metal") + cyl(0.0125, tassel, x, y - h - 0.052 - tassel, z, c, top=0.006, n=8, r=0, f="fluted")
    return out


def silklamp(list_, y0=0.0):
    out = []
    for x, z, drop, r in list_:
        out += cyl(0.0035, drop, x, y0 - drop, z, "c", n=5, f="metal") + silk(x, y0 - drop - 0.022, z, r, tassel=r * 0.95) + halo(r * 2.2, x, y0 - drop - r, z + r, "#ff8a5a")
    return out


S.add("lantern", "Silk lantern", "holiday", "hang", [0.62, 1.2, 0.62], "hol-lunar", silklamp([(0, 0, 0.28, 0.3)]), tap="lamp", light={"y": -0.55, "col": "#ff9a6a", "r": 3})
S.add("lantern-trio", "Three lanterns", "holiday", "hang", [1.24, 1.22, 0.6], "hol-lunar", silklamp([(-0.38, 0.03, 0.2, 0.19), (0.05, -0.05, 0.46, 0.22), (0.43, 0.04, 0.14, 0.16)]), tap="lamp", light={"y": -0.6, "col": "#ff9a6a", "r": 3})
ln = drape(1.86, 0.1, 3, 0.18, 0.09)
S.add("lantern-string", "String of lanterns", "holiday", "wall", [1.92, 0.46, 0.19], "hol-lunar", tube(0.003, ln, "c", f="metal") + sum((silk(x, y, 0.09, 0.078, tassel=0.09, rib=9, step=6) + halo(0.2, x, y - 0.06, 0.17, "#ff8a5a") for x, y in ((-0.62, 0.08), (0, 0.08), (0.62, 0.08), (-0.31, 0.17), (0.31, 0.17))), []), tap="lamp", light={"y": 0, "r": 0})


def branches(tips, foot, y0, n, flower, leaf=None, R=0.024, seed=0, c="#6b4a35", a=0.006):
    """Bare branches with small flowers along them."""
    out = []
    for i, (x, y, z) in enumerate(tips):
        mid = [foot[0] + (x - foot[0]) * 0.32 + 0.03 * math.sin(i * 4), y0 + (y - y0) * 0.5, foot[2] + (z - foot[2]) * 0.3]
        line = [[foot[0] + 0.01 * math.sin(i * 2), y0, foot[2]], mid, [x, y, z]]
        side = [mid, [mid[0] + (0.09 if i % 2 else -0.11), mid[1] + (y - y0) * 0.2, mid[2] + 0.04], [mid[0] + (0.13 if i % 2 else -0.16), mid[1] + (y - y0) * 0.33, mid[2] + 0.06]]
        for ln_, m, q in ((line, n, a), (side, n // 2, a * 0.6)):
            out += tube(q, ln_, c, n=3)
            for j in range(m):
                t = 0.35 + 0.63 * (j + 0.5) / m if ln_ is line else 0.2 + 0.8 * (j + 0.5) / m
                p = bez(ln_, t)
                s = (j * 2.4 + i)
                k = R * (0.75 + 0.5 * ((j * 37 + i * 11 + seed) % 10) / 10)
                out += bloom(k, p[0] + math.sin(s) * 0.012, p[1] - k * 0.3, p[2] + math.cos(s) * 0.012, flower, H=k * 0.7, n=5, el=[42, 30], w=1.0, e=[40 * math.cos(s), 0, -40 * math.sin(s)])
            if leaf:
                out += swag(ln_, 0.01, 0.045, 0.016, m * 2, leaf, "leaf", el=[0.3, 1])
    return out


def bez(l, t):
    """Roughly the point on the curve through three points."""
    a, b, c = l
    if t < 0.5:
        u = t * 2
        return [a[i] + (b[i] - a[i]) * u for i in range(3)]
    u = (t - 0.5) * 2
    return [b[i] + (c[i] - b[i]) * u for i in range(3)]


colors("hol-plum", pink=["#c8232c", "#f6b9c4", GOLD], white=["#f7f1e6", "#fdf3ee", GOLD], coral=["#27466f", "#ee8f78", GOLD], magenta=["#fbf6ec", "#d9577f", BRONZE])
S.add("plum", "Blossom branches", "holiday", "floor", [0.86, 1.72, 0.62], "hol-plum", pot([[0, 0], [0.09, 0], [0.1, 0.01], [0.15, 0.17], [0.145, 0.28], [0.075, 0.38], [0.07, 0.43], [0.082, 0.45], [0.07, 0.45], [0.06, 0.4], [0, 0.4]], "a", 26) + ringt(0.074, 0.006, 0, 0.385, 0, "c", n=24, e=[90, 0, 0], f="metal") + branches([(-0.36, 1.34, 0.06), (-0.14, 1.66, -0.04), (0.14, 1.52, 0.1), (0.37, 1.24, 0.0), (0.05, 1.2, 0.2)], (0, 0, 0), 0.42, 10, "b", R=0.038), tap="bloom")

def tangerine(x, y, z, r, leaf=True):
    return ball(r, x, y, z, "b", b=r * 0.88, n=12) + cyl(0.0022, 0.012, x, y + r * 1.72, z, "#6b4a35", n=5) + (swag([[x, y + r * 1.75, z], [x + 0.012, y + r * 1.9, z + 0.006]], 0.002, 0.03, 0.015, 3, "d", "leaf", f="gloss") if leaf else [])


def envelope(x, y, z, ry):
    return move(box(0.0865, 0.0035, 0.1565, 0, -0.0005, 0, "c", r=0, f="metal") + box(0.083, 0.004, 0.153, 0, 0, 0, "a", r=0.001) + cyl(0.017, 0.0014, 0, 0.0036, -0.012, "c", n=14, r=0, f="metal") + sum((box(0.06, 0.0012, 0.004, 0, 0.0038, s, "c", r=0, f="metal") for s in (-0.05, 0.045)), []), x, y, z, ry)


S.add("envelopes", "Lucky envelopes", "holiday", "small", [0.36, 0.1, 0.24], "hol-lunar", box(0.35, 0.016, 0.23, 0, 0, 0, "c", r=0.006, f="metal") + envelope(-0.115, 0.0165, 0, 4) + envelope(-0.06, 0.0225, 0.002, -6) + envelope(0.0, 0.0285, 0, -14) + tangerine(0.1, 0.016, -0.045, 0.033) + tangerine(0.125, 0.016, 0.035, 0.03) + bloom(0.02, 0.062, 0.02, 0.065, "b", n=5, el=[40, 25]), tap="pop")
S.add("tangerines", "Bowl of tangerines", "holiday", "small", [0.3, 0.2, 0.3], "hol-lunar", pot([[0, 0], [0.055, 0], [0.057, 0.014], [0.1, 0.045], [0.14, 0.085], [0.136, 0.09], [0.095, 0.055], [0, 0.04]], "a", 28) + ringt(0.138, 0.0035, 0, 0.087, 0, "c", n=30, e=[90, 0, 0], f="metal") + sum((tangerine(math.sin(a) * 0.075, 0.052, math.cos(a) * 0.075, 0.037, i % 2 == 0) for i, a in enumerate([k * 1.047 for k in range(6)])), []) + tangerine(0, 0.05, 0, 0.036, False) + sum((tangerine(math.sin(a) * 0.04, 0.1, math.cos(a) * 0.04, 0.036) for a in (0.4, 2.5, 4.6)), []), tap="bloom")


def citrus():
    out = pot([[0, 0], [0.13, 0], [0.14, 0.01], [0.19, 0.2], [0.2, 0.27], [0.21, 0.29], [0.19, 0.29], [0.17, 0.26], [0, 0.26]], "a", 28) + ringt(0.196, 0.007, 0, 0.245, 0, "c", n=28, e=[90, 0, 0], f="metal") + cyl(0.17, 0.01, 0, 0.255, 0, "#5a3f34", n=20)
    out += tube(0.014, [[0, 0.26, 0], [0.012, 0.42, 0.006], [0, 0.6, 0]], "#6b4a35", n=5)
    out += ball(0.2, 0, 0.64, 0, "d", b=0.22, n=10)
    turn = [[math.sin(i * 1.25) * math.sin(math.pi * (i + 0.6) / 34) * 0.205, 0.86 - math.cos(math.pi * (i + 0.6) / 34) * 0.23, math.cos(i * 1.25) * math.sin(math.pi * (i + 0.6) / 34) * 0.205] for i in range(34)]
    out += swag(turn, 0.05, 0.11, 0.058, 210, "d", "leaf")
    for i in range(20):
        y = 1 - (i + 0.5) / 20 * 1.8
        a = i * 2.4
        s = math.sqrt(max(0, 1 - y * y))
        out += ball(0.035, math.sin(a) * s * 0.245, 0.86 + y * 0.24 - 0.035, math.cos(a) * s * 0.245, "b", n=9)
    return out + move(bow(0.17, 0, 0, 0, "a", tail=0.14), 0, 0.24, 0.205)


S.add("citrus", "Tangerine tree", "holiday", "floor", [0.66, 1.18, 0.66], "hol-lunar", citrus(), tap="bloom")


def knot():
    """A flat tied knot of cord with a tassel."""
    out = []
    for x, y, r in ((0, 0.17, 0.05), (-0.075, 0.095, 0.05), (0.075, 0.095, 0.05), (0, 0.02, 0.05), (-0.1, 0.17, 0.028), (0.1, 0.17, 0.028), (-0.1, 0.02, 0.028), (0.1, 0.02, 0.028)):
        out += ringt(r, 0.0085, x, y, 0.022, "a", n=18, f="velvet")
    for s in (1, -1):
        for d in (-0.035, 0, 0.035):
            out += tube(0.0075, [[s * -0.075 + d, 0.02 + abs(d), 0.028], [d, 0.095, 0.034 + 0.004 * s], [s * 0.075 + d, 0.17 - abs(d), 0.028]], "a", n=5, f="velvet")
    out += tube(0.004, [[0, 0.215, 0.02], [-0.02, 0.28, 0.018], [0, 0.31, 0.018], [0.02, 0.28, 0.018], [0, 0.215, 0.02]], "a", n=4) + tube(0.005, [[0, -0.03, 0.022], [0, -0.09, 0.022]], "a", n=5) + cyl(0.026, 0.01, 0, -0.085, 0.024, "c", n=16, e=[90, 0, 0], f="metal") + ball(0.018, 0, -0.14, 0.024, "c", n=10, f="metal") + cyl(0.024, 0.17, 0, -0.31, 0.024, "a", top=0.012, n=12, r=0.003, f="fluted")
    return out


S.add("knot", "Lucky knot", "holiday", "wall", [0.34, 0.64, 0.08], "hol-lunar", knot(), tap="wobble")

# ---------------------------------------------------------------- Valentine's Day
# a flowers, b second flowers or paper, c ribbon, d vase or metal
colors("hol-rose", red=["#b3202f", "#d94f63", "#f5e0dc", GOLD], blush=["#f0b9b9", "#fbeae4", "#d58a8f", ROSE], cream=["#f7ead8", "#f3cfc4", "#c98f86", GOLD], wine=["#6f1a2c", "#a63a4a", "#ecc9c2", BRONZE], butter=["#f6dd94", "#fdf6e3", "#b7c7a0", GOLD])


S.add("roses", "Vase of roses", "holiday", "small", [0.32, 0.42, 0.32], "hol-rose", pot([[0, 0], [0.045, 0], [0.05, 0.008], [0.062, 0.08], [0.052, 0.15], [0.06, 0.19], [0.052, 0.19], [0.044, 0.15], [0, 0.14]], "d", 24, "metal") + dome(17, 0.125, 0.235, 0.044) + swag(disc(0.075, 8, 0.225), 0.03, 0.075, 0.034, 44, "#5f7d4d", "leaf", True, f="plush"), tap="bloom")
S.add("rose-box", "Box of roses", "holiday", "small", [0.26, 0.2, 0.26], "hol-rose", cyl(0.115, 0.115, 0, 0, 0, "b", n=30, r=0.004, f="velvet") + cyl(0.117, 0.014, 0, 0.05, 0, "c", n=30, r=0.001, f="velvet") + dome(15, 0.1, 0.105, 0.036, "a", 0.42) + move(bow(0.1, 0, 0, 0, "c", tail=0.045), 0, 0.057, 0.116), tap="bloom")
S.add("letters", "Love letters", "holiday", "small", [0.38, 0.12, 0.26], "hol-rose", sum((move(box(0.17, 0.004, 0.115, 0, 0, 0, c, r=0.001) + ribbon(0.001, [[-0.083, 0.0052, -0.055], [0, 0.0054, 0.012], [0.083, 0.0052, -0.055]], "#c9a99c", tip=1, n=8, th=0.002), x, y, z, ry) for x, y, z, ry, c in ((-0.07, 0, 0.0, 10, "b"), (-0.065, 0.005, 0.005, -8, "#fdf6ec"), (-0.055, 0.01, 0, 16, "b"))), []) + cyl(0.0125, 0.0035, -0.055, 0.015, 0.012, "a", n=12, r=0.001, f="gloss")
      + ball(0.036, 0.115, 0, -0.045, "#2b3350", b=0.022, n=14, f="gloss") + cyl(0.013, 0.02, 0.115, 0.04, -0.045, "d", n=12, r=0.002, f="metal") + ribbon(0.028, [[0.115, 0.05, -0.045], [0.13, 0.09, -0.06], [0.165, 0.13, -0.09]], "b", tip=2, n=8, a=0.12, b=0.3, th=0.002) + move(bloom(0.03, 0, 0.012, 0, "a", n=13, w=1.25, e=[70, 0, 0]), 0.055, 0.0, 0.085, 30) + tube(0.002, [[0.06, 0.012, 0.08], [0.11, 0.006, 0.055], [0.17, 0.005, 0.045]], "#5f7d4d") + swag([[0.09, 0.008, 0.065], [0.15, 0.007, 0.05]], 0.003, 0.03, 0.014, 5, "#5f7d4d", "leaf"), tap="read")


def chocolates():
    out = box(0.24, 0.028, 0.17, 0, 0, 0, "a", r=0.004, f="velvet") + box(0.222, 0.004, 0.152, 0, 0.0265, 0, "#fdf6ec", r=0.001) + move(box(0.24, 0.02, 0.17, 0, 0, 0, "a", r=0.004, f="velvet") + box(0.241, 0.0205, 0.016, 0, 0, 0, "c", r=0, f="velvet"), 0.03, 0, -0.095, 0)
    for q in out[-2:]:
        q["e"] = [62, 0, 0]
        q["p"][1] = 0.062
        q["p"][0] = 0
    for i in range(5):
        for j in range(3):
            x, z = -0.088 + i * 0.044, -0.048 + j * 0.048
            c = ("#5b3626", "#8a5a3c", "#3d241b", "#f1ddc4")[(i * 2 + j) % 4]
            out += (ball(0.0155, x, 0.029, z, c, b=0.011, n=10, f="gloss", g="food") if (i + j) % 2 else box(0.028, 0.017, 0.028, x, 0.029, z, c, r=0.005, f="gloss", g="food")) + ball(0.004, x, 0.0475 - 0.002 * ((i + j) % 2), z, "a" if j % 2 else "d", b=0.0022, n=5, g="food")
    return out


S.add("chocolates", "Chocolates", "holiday", "small", [0.27, 0.16, 0.3], "hol-rose", chocolates(), tap="eat")
line2 = drape(1.86, 0.12, 2, 0.11, 0.055)
S.add("rose-garland", "Rose garland", "holiday", "wall", [1.92, 0.34, 0.16], "hol-rose", swag(line2, 0.03, 0.085, 0.034, 150, "#6f8f62", "leaf", f="plush") + sum((move(bloom(0.05 if i % 3 else 0.062, 0, 0, 0, "aab"[i % 3], n=12, w=1.25, e=[78, 0, 0]), x, y - 0.02, 0.075) for i, (x, y) in enumerate([(-0.93 + 1.86 * t, 0.11 - 0.12 * (1 - (2 * ((t * 2) % 1) - 1) ** 2)) for t in [(k + 0.5) / 13 for k in range(13)]])), []) + ribbon(0.03, [[-0.92, 0.12, 0.06], [-0.94, 0.02, 0.05], [-0.9, -0.08, 0.06], [-0.93, -0.16, 0.05]], "c", tip=2, n=8, f="velvet") + ribbon(0.03, [[0.92, 0.12, 0.06], [0.94, 0.02, 0.05], [0.9, -0.08, 0.06], [0.93, -0.16, 0.05]], "c", tip=2, n=8, f="velvet"), tap="bloom")

# ---------------------------------------------------------------- Easter and spring
# a vase, b flowers, c eggs, d leaves
colors("hol-spring", pastel=["#fbf6ec", "#f0b7c3", "#a9c8de", "#86a86c"], butter=["#dfe6cf", "#f2d37a", "#f7f1e6", "#7f9f62"], lilac=["#f3ead9", "#c3add6", "#f5e2a0", "#8fa87a"], white=["#cba67c", "#fdfaf2", "#d9c7a8", "#7d977f"], coral=["#f7f1e6", "#ee8f78", "#f5d9c4", "#86a86c"])
EGGS = ("c", "b", "a", "c", "b")


def egg(x, y, z, k=1.0, c="c", seg=10):
    o = {"a": "b", "b": "#fdfaf2", "c": "#fdfaf2"}[c]
    return move(lathe([[0, 0], [0.012, 0.0015], [0.021, 0.01], [0.0245, 0.023], [0.021, 0.04], [0.012, 0.053], [0, 0.057]], c, seg) + cyl(0.0246, 0.004, 0, 0.0215, 0, o, n=seg, r=0) + cyl(0.0236, 0.0016, 0, 0.0305, 0, o, n=seg, r=0, top=0.0228) + cyl(0.0232, 0.0016, 0, 0.0155, 0, o, n=seg, r=0, top=0.0238), x, y, z, 0, k)


S.add("egg-branches", "Egg branches", "holiday", "small", [0.6, 0.82, 0.5], "hol-spring", pot([[0, 0], [0.05, 0], [0.056, 0.008], [0.08, 0.07], [0.076, 0.13], [0.036, 0.19], [0.034, 0.23], [0.044, 0.245], [0.034, 0.245], [0.028, 0.2], [0, 0.2]], "a", 22) + branches([(-0.24, 0.62, 0.05), (-0.08, 0.79, -0.04), (0.11, 0.72, 0.06), (0.25, 0.56, 0.0)], (0, 0, 0), 0.23, 6, "b", R=0.027, a=0.0042) + sum((egg(x, y, z, 0.82, c) + tube(0.0008, [[x, y + 0.045, z], [x, y + 0.085, z]], "#c9b8a4") for x, y, z, c in ((-0.2, 0.42, 0.06, "c"), (0.0, 0.47, 0.09, "b"), (0.19, 0.39, 0.05, "c"), (-0.08, 0.58, 0.05, "a"), (0.115, 0.56, 0.08, "c"))), []), tap="bloom")
S.add("egg-bowl", "Painted eggs", "holiday", "small", [0.32, 0.17, 0.32], "hol-spring", pot([[0, 0], [0.05, 0], [0.052, 0.02], [0.03, 0.035], [0.06, 0.05], [0.145, 0.075], [0.143, 0.082], [0.06, 0.062], [0, 0.058]], "a", 28) + swag(disc(0.1, 10, 0.08), 0.02, 0.06, 0.008, 70, "d", "needle", True, sweep=0.7) + sum((egg(math.sin(a) * 0.075, 0.078, math.cos(a) * 0.075, 1.12, EGGS[i % 5]) for i, a in enumerate([k * 0.898 for k in range(7)])), []) + egg(0, 0.085, 0, 1.25, "c") + egg(0.03, 0.1, 0.025, 1.0, "b"), tap="wobble")


def tulip(x, y, z, foot, c="b", k=1.0, a=0):
    t = [x, y, z]
    return tube(0.0032, [[foot[0] * 0.3, 0.12, foot[2] * 0.3], [foot[0] + (x - foot[0]) * 0.4, (0.12 + y) / 2 + 0.02, foot[2] + (z - foot[2]) * 0.4], t], "d", n=4) + P("gourd", [0.0215 * k, 0.056 * k, 0.16], [x, y - 0.006, z], c, n=3, flare=0, r=6)


def tulips():
    out = pot([[0, 0], [0.06, 0], [0.066, 0.008], [0.085, 0.06], [0.07, 0.13], [0.08, 0.16], [0.07, 0.16], [0.06, 0.13], [0, 0.12]], "a", 26)
    for i in range(15):
        t = math.sqrt((i + 0.5) / 15)
        a = i * 2.4
        out += tulip(math.sin(a) * 0.19 * t, 0.4 - 0.13 * t * t + 0.02 * math.sin(i * 5), math.cos(a) * 0.17 * t, (math.sin(a) * 0.045 * t, 0, math.cos(a) * 0.045 * t), "bbbc"[i % 4])
    return out + sum((ribbon(0.036, [[math.sin(a) * 0.035, 0.13, math.cos(a) * 0.035], [math.sin(a) * 0.08, 0.25, math.cos(a) * 0.08], [math.sin(a) * R, h, math.cos(a) * R]], "d", tip=2 if abs(math.cos(a)) > 0.7 else 0, n=6, b=0.08, th=0.002) for a, R, h in [(i * 0.9 + 0.3, 0.13 + 0.05 * (i % 2), 0.31 + 0.05 * ((i * 2) % 3) - 0.05 * (i % 2)) for i in range(7)]), [])


S.add("tulips", "Tulip centrepiece", "holiday", "small", [0.44, 0.47, 0.4], "hol-spring", tulips(), tap="bloom")


def bunny(x, z, k, ry, c="a", up=True):
    p = ball(0.045, 0, 0, -0.004, c, b=0.052, d=0.055, n=20) + ball(0.032, 0, 0.082, 0.026, c, b=0.03, d=0.036, n=18) + ball(0.015, 0, 0.024, -0.062, c, n=10) + ball(0.034, 0, 0.022, 0.018, c, b=0.036, d=0.034, n=14)
    for s in (1, -1):
        p += ball(0.0105, s * 0.0145, 0.13, 0.012, c, b=0.04, d=0.0065, n=12, e=[-12 if up else -64, 0, -s * 9]) + ball(0.021, s * 0.029, 0, 0.006, c, b=0.026, d=0.036, n=12) + ball(0.013, s * 0.018, 0, 0.04, c, b=0.01, d=0.026, n=10) + ball(0.0026, s * 0.0235, 0.115, 0.051, "#8a7468", n=6)
    return move(p + ball(0.0032, 0, 0.1045, 0.0605, "b", b=0.0024, n=6), x, 0, z, ry, k)


S.add("bunnies", "Ceramic bunnies", "holiday", "small", [0.34, 0.27, 0.2], "hol-spring", bunny(-0.075, -0.01, 1.35, 28) + bunny(0.085, 0.02, 1.0, -40, up=False), tap="wobble")
S.add("spring-wreath", "Spring wreath", "holiday", "wall", [0.7, 0.74, 0.15], "hol-spring", swag(hoop(0.23, 12, 0.02, 0.035), 0.03, 0.1, 0.006, 90, "#a5835f", "needle", True, sweep=0.7) + swag(hoop(0.23, 12, 0.02, 0.045), 0.05, 0.085, 0.03, 130, "d", "leaf", True, f="plush") + sum((move(bloom(0.036 + 0.012 * (i % 2), 0, 0, 0, "bbc"[i % 3], n=9, el=[70, 20], w=1.1, e=[72, 0, 0]), math.sin(a) * 0.23, 0.02 + math.cos(a) * 0.23, 0.07) for i, a in enumerate([k * 0.483 + 0.1 for k in range(13)])), []) + move(bow(0.22, 0, 0, 0, "a", tail=0.16), 0, -0.215, 0.085), tap="bloom")
S.add("blossom-garland", "Blossom garland", "holiday", "wall", [1.92, 0.36, 0.14], "hol-spring", tube(0.006, line2, "#8a6a4e", n=4) + swag(line2, 0.03, 0.075, 0.026, 130, "d", "leaf", f="plush") + sum((move(bloom(0.03 + 0.008 * (i % 3), 0, 0, 0, "bbbc"[i % 4], n=6, el=[46, 26], w=1.05, e=[70 + 18 * math.sin(i * 3), 0, 25 * math.cos(i * 5)]), x + 0.02 * math.sin(i * 7), y - 0.01 + 0.03 * math.cos(i * 4), 0.065 + 0.012 * (i % 2)) for i, (x, y) in enumerate([(-0.92 + 1.84 * t, 0.11 - 0.12 * (1 - (2 * ((t * 2) % 1) - 1) ** 2)) for t in [(k + 0.5) / 38 for k in range(38)]])), []), tap="bloom")

# ---------------------------------------------------------------- Fourth of July and summer
# a cloth one, b cloth two, c cloth three, d basket, wood or cord
colors("hol-summer", classic=["#b8303a", "#f7f1e6", "#27466f", "#c9a172"], faded=["#c9706a", "#f7f1e6", "#7f9fbd", "#d9c7a8"], denim=["#6f9fc4", "#fbf6ec", "#1c2f4f", "#cba67c"], citrus=["#f2c14e", "#fbf6ec", "#7fa06a", "#c9a172"])


def fan(x, y, r, cs, z=0.02):
    out = []
    n = 12
    for i in range(n):
        a0 = math.radians(-90 + i * 180 / n)
        a1 = math.radians(-90 + (i + 1) * 180 / n)
        for (r0, r1), c in zip(((0.03, 0.4), (0.4, 0.7), (0.7, 1.0)), cs):
            am = (a0 + a1) / 2
            w = 2 * r1 * r * math.sin((a1 - a0) / 2) * 1.06
            m = (r0 + r1) / 2 * r
            out += box(w, (r1 - r0) * r, 0.005, x + math.sin(am) * m, y - math.cos(am) * m - (r1 - r0) * r / 2, z + 0.004 * (2 - (r0 > 0.3) - (r0 > 0.6)), c, r=0, e=[0, 24 if i % 2 else -24, math.degrees(am)], f="linen")
    return out


S.add("bunting", "Bunting fans", "holiday", "wall", [1.92, 0.36, 0.09], "hol-summer", box(1.9, 0.014, 0.012, 0, 0.155, 0.012, "d", r=0.004, f="woodx") + sum((fan(x, 0.16, 0.31, "bac" if i % 2 else "abc") for i, x in enumerate((-0.635, 0, 0.635))), []), tap="wobble")


def basket(w, h, d, x, y, z, c="d", handle=True, f="cane"):
    out = box(w, h, d, x, y, z, c, r=0.02, f=f) + box(w + 0.012, 0.018, d + 0.012, x, y + h - 0.012, z, c, r=0.008, f=f)
    if handle:
        out += tube(0.008, [[x - w * 0.42, y + h, z], [x - w * 0.36, y + h + w * 0.42, z], [x, y + h + w * 0.55, z], [x + w * 0.36, y + h + w * 0.42, z], [x + w * 0.42, y + h, z]], c, n=6, f=f)
    return out


def pitcher(x, z, liquid, k=1.0, y=0.0):
    return move(P("lathe", [18], [0, 0, 0], "#eaf4f4", pts=[[0, 0], [0.05, 0], [0.062, 0.05], [0.05, 0.13], [0.056, 0.18], [0.052, 0.18]], g="glass") + lathe([[0, 0.006], [0.046, 0.006], [0.057, 0.05], [0.047, 0.122], [0, 0.122]], liquid, 16, f="gloss") + sum((cyl(0.022, 0.005, math.sin(a) * 0.02, 0.118 + 0.002 * i, math.cos(a) * 0.02, "#f6d95a", n=12, r=0.001, e=[70, a * 57, 0]) for i, a in enumerate((0.4, 2.6, 4.4))), []) + tube(0.006, [[0.054, 0.15, 0], [0.1, 0.13, 0], [0.095, 0.06, 0], [0.06, 0.05, 0]], "#dcecec", n=5, g="glass") + swag([[0, 0.12, 0], [0.01, 0.17, 0.01]], 0.01, 0.035, 0.018, 8, "#6f9f5a", "leaf"), x, y, z, 0, k)


S.add("picnic", "Picnic basket", "holiday", "small", [0.6, 0.33, 0.36], "hol-summer", box(0.56, 0.005, 0.34, 0, 0, 0, "a", r=0.002, f="gingham") + basket(0.27, 0.13, 0.19, -0.12, 0.004, -0.04) + box(0.2, 0.012, 0.205, -0.12, 0.128, -0.036, "b", r=0.005, f="linen") + box(0.2, 0.075, 0.006, -0.12, 0.062, 0.063, "b", r=0.002, f="linen") + plate(0.075, "b", 0.005, x=0.17, z=0.075) + ringt(0.0735, 0.0022, 0.17, 0.0155, 0.075, "c", n=24, e=[90, 0, 0]) + sum((ball(0.012, 0.17 + math.sin(i * 2.2) * 0.026, 0.014, 0.075 + math.cos(i * 2.2) * 0.026, "a" if i % 3 else "c", n=8, f="gloss") for i in range(7)), []) + pitcher(0.13, -0.075, "#f7e08c", 0.9, 0.004), tap="wobble")


def lampline(w=1.92, drop=0.16, m=11, y=0.15):
    ln_ = drape(w - 0.04, drop, 2, y, 0.05)
    out = tube(0.0035, ln_, "d", n=4)
    for i in range(m):
        t = (i + 0.5) / m
        u = (t * 2) % 1
        x, yy = -(w - 0.04) / 2 + t * (w - 0.04), y - drop * (1 - (2 * u - 1) ** 2)
        out += cyl(0.0095, 0.026, x, yy - 0.03, 0.05, "d", n=7, r=0.002) + ball(0.024, x, yy - 0.076, 0.05, WARM, n=9, g="glow") + halo(0.11, x, yy - 0.05, 0.08)
    return out


S.add("festoon", "Fairy lights", "holiday", "wall", [1.92, 0.3, 0.12], "hol-summer", lampline(), tap="lamp", light={"y": 0, "r": 0})


def rosette(x, y, r, c, c2, z):
    out = []
    n = 32
    for i in range(n):
        a = 360 * i / n
        out += box(2 * math.pi * r / n * 1.12, r, 0.004, x + math.sin(math.radians(a)) * r / 2, y + math.cos(math.radians(a)) * r / 2 - r / 2, z, c, r=0, e=[0, 26 if i % 2 else -26, -a], f="linen")
    return out + cyl(r * 0.22, 0.012, x, y - 0.006, z + 0.01, c2, n=16, r=0.003, e=[90, 0, 0])


S.add("paper-fans", "Paper fans", "holiday", "wall", [1.0, 0.7, 0.09], "hol-summer", rosette(-0.24, 0.08, 0.25, "a", "b", 0.02) + rosette(0.16, 0.13, 0.2, "b", "c", 0.035) + rosette(0.32, -0.14, 0.17, "c", "b", 0.02) + rosette(0.0, -0.18, 0.15, "b", "a", 0.05), tap="wobble")


def pie(x, y, z, k, top, crust="#c98d4e", lattice=True):
    p = lathe([[0, 0], [0.085, 0], [0.108, 0.034], [0.104, 0.036], [0, 0.036]], "a", 26, f="gloss") + cyl(0.099, 0.03, 0, 0.008, 0, top, n=24, r=0.006, g="food") + P("torus", [0.103, 0.0085], [0, 0.037, 0], crust, n=26, e=[90, 0, 0], g="food")
    for i in range(24):
        a = 2 * math.pi * i / 24
        p += ball(0.0125, math.sin(a) * 0.104, 0.032, math.cos(a) * 0.104, crust, b=0.0065, n=6, g="food")
    if lattice:
        for i in range(-2, 3):
            L = 2 * math.sqrt(0.0098 - (i * 0.036) ** 2)
            p += box(0.018, 0.005, L, i * 0.036, 0.038, 0, crust, r=0.002, g="food") + box(L, 0.005, 0.018, 0, 0.0405, i * 0.036, crust, r=0.002, g="food")
    else:
        for i in range(9):
            a = 2 * math.pi * i / 9
            p += flat("leaf", 0.026, 0.04, 0.006, math.sin(a) * 0.062, 0.041, math.cos(a) * 0.062, crust, n=2, e=[90, math.degrees(a), 0], g="food")
    return move(p, x, y, z, 0, k)


S.add("lemonade", "Lemonade", "holiday", "small", [0.42, 0.24, 0.26], "hol-summer", box(0.4, 0.016, 0.24, 0, 0, 0, "d", r=0.007, f="woodx") + box(0.36, 0.003, 0.2, 0, 0.0155, 0, "a", r=0.001, f="gingham") + pitcher(-0.08, -0.02, "#f7e08c", 1.1, 0.018) + sum((move(P("lathe", [14], [0, 0, 0], "#eaf4f4", pts=[[0, 0], [0.026, 0], [0.03, 0.09], [0.028, 0.09]], g="glass") + cyl(0.0245, 0.06, 0, 0.004, 0, "#f7e08c", top=0.027, n=12) + cyl(0.0025, 0.12, 0.008, 0.01, 0, "a", n=5, e=[0, 0, -12]) + cyl(0.02, 0.004, 0.026, 0.074, 0, "#f6d95a", n=12, r=0.001, e=[0, 0, 80]), x, 0.0185, z) for x, z in ((0.07, 0.05), (0.13, -0.045))), []), tap="wobble")

# ---------------------------------------------------------------- Halloween
# a pumpkin, b second pumpkin, c black things, d metal
colors("hol-hallow", classic=["#d9702e", "#f1e3cd", "#2b2828", BRONZE], white=["#efe6d6", "#c9bfae", "#3a3737", GOLD], moody=["#5b3a4e", "#3b3340", "#1f1c1f", GOLD], sage=["#8c9f7c", "#efe6d6", "#33302e", BRONZE], blush=["#e6b3a4", "#f3e3d6", "#4a3a3c", ROSE])


def pumpkin(x, y, z, r, c, h=0.8, f=None, ribs=11, stem="#7a6a42", g=None, seed=0):
    return P("gourd", [r * 1.02, r * h * 2, 0.15], [x, y, z], c, n=ribs, flare=0.6, r=9 if r > 0.13 else 7 if r > 0.05 else 5, f=f, g=g) + tube(r * 0.085, [[x, y + r * h * 1.6, z], [x + r * 0.03, y + r * h * 2.0, z], [x + r * 0.2, y + r * h * 2.22, z + r * 0.05]], stem, n=5, f="woody")


def carved(x, y, z, r, c, kind=0, h=0.82, ry=0):
    """A pumpkin with light shining out of a cut pattern: friendly eyes and a smile, a moon with stars, or leaves."""
    p = pumpkin(0, 0, 0, r, c, h, ribs=12, seed=0.0)
    cy = r * h
    at = lambda u, v, d=1.035: [math.sin(u) * math.cos(v) * r * d, cy + math.sin(v) * r * h * d, math.cos(u) * math.cos(v) * r * d]
    if kind == 0:
        for s in (1, -1):
            q = at(s * 0.36, 0.26)
            p += P("flat", [r * 0.34, r * 0.3, r * 0.05], q, FIRE, shape="arch", n=6, e=[-14, s * 20, 0], g="glow")
        p += P("flat", [r * 0.13, r * 0.12, r * 0.05], at(0, 0.03), FIRE, shape="tri", n=1, e=[0, 0, 180], g="glow")
        for i in range(11):
            u = -0.6 + i * 0.12
            q = at(u, -0.4 + 0.34 * (u / 0.6) ** 2)
            hh = r * (0.13 - 0.09 * (u / 0.6) ** 2)
            p += box(r * 0.15, hh, r * 0.05, q[0], q[1] - hh / 2, q[2], FIRE, r=0, e=[18, math.degrees(u), math.degrees(u * 1.25)], g="glow")
    elif kind == 1:
        q = at(-0.1, 0.02)
        p += P("flat", [r * 0.72, r * 0.72, r * 0.05], q, FIRE, shape="moon", n=9, e=[0, -6, 0], g="glow")
        for u, v, k in ((0.42, 0.34, 0.2), (0.52, -0.12, 0.14), (0.24, 0.1, 0.12), (-0.55, 0.36, 0.13)):
            p += P("flat", [r * k, r * k, r * 0.05], at(u, v), FIRE, shape="star", n=1, e=[-v * 50, math.degrees(u), 0], g="glow")
    else:
        for i in range(14):
            u = -0.72 + (i % 7) * 0.24
            v = 0.28 - (i // 7) * 0.5 + 0.08 * math.sin(i * 2)
            p += P("flat", [r * 0.13, r * 0.26, r * 0.05], at(u, v), FIRE, shape="leaf", n=3, e=[-v * 50, math.degrees(u), 35 * (-1) ** i], g="glow")
    return move(p, x, y, z, ry)


S.add("jacks", "Carved pumpkins", "holiday", "floor", [0.92, 0.56, 0.62], "hol-hallow", carved(-0.18, 0, -0.06, 0.23, "a", 0) + carved(0.21, 0, 0.0, 0.17, "b", 1, 0.95) + carved(0.0, 0, 0.2, 0.105, "a", 2) + halo(0.6, 0, 0.22, 0.31, "#ff9a3c", b=0.4), tap="lamp", light={"y": 0.35, "col": "#ffa04a", "r": 2.4})
S.add("jack-small", "Little pumpkin lantern", "holiday", "small", [0.24, 0.25, 0.24], "hol-hallow", carved(0, 0, 0, 0.115, "a", 0) + halo(0.22, 0, 0.1, 0.13, "#ff9a3c"), tap="lamp", light={"y": 0.15, "col": "#ffa04a", "r": 0})
S.add("velvet-pumpkins", "Velvet pumpkins", "holiday", "small", [0.44, 0.2, 0.28], "hol-hallow", pumpkin(-0.1, 0, -0.02, 0.1, "a", 0.72, "velvet", 9) + pumpkin(0.095, 0, -0.035, 0.078, "b", 0.78, "velvet", 9) + pumpkin(0.04, 0, 0.075, 0.056, "c", 0.74, "velvet", 8), tap="wobble")


def bat(x, y, z, w, tilt=0, c="c"):
    """A folded paper bat."""
    return P("bat", [w, w * 0.22], [x, y, z], c, e=[0, 0, tilt] if tilt else None)


S.add("bats", "Paper bats", "holiday", "wall", [1.3, 0.8, 0.14], "hol-hallow", sum((bat(x, y, 0.02, w, 14 * math.sin(x * 19 + y * 7)) for x, y, w in ((-0.46, -0.24, 0.22), (-0.24, -0.08, 0.28), (-0.38, 0.16, 0.18), (0.02, 0.12, 0.3), (0.0, -0.18, 0.17), (0.26, 0.24, 0.24), (0.3, 0.02, 0.19), (0.5, 0.28, 0.2), (-0.12, 0.3, 0.15))), []), tap="wobble")
S.add("bat-branches", "Bat branches", "holiday", "floor", [0.8, 1.6, 0.6], "hol-hallow", pot([[0, 0], [0.09, 0], [0.1, 0.01], [0.13, 0.2], [0.11, 0.36], [0.075, 0.44], [0.085, 0.47], [0.075, 0.47], [0.06, 0.42], [0, 0.4]], "c", 26) + sum((tube(0.007, [[0, 0.44, 0], [x * 0.35 + 0.03 * math.sin(i * 3), 0.44 + (y - 0.44) * 0.5, z * 0.4], [x, y, z]], "#5a4238", n=4) + tube(0.0042, [[x * 0.35 + 0.03 * math.sin(i * 3), 0.44 + (y - 0.44) * 0.5, z * 0.4], [x * 0.5 + (0.12 if i % 2 else -0.12), 0.44 + (y - 0.44) * 0.72, z + 0.04], [x * 0.5 + (0.2 if i % 2 else -0.2), 0.44 + (y - 0.44) * 0.84, z + 0.05]], "#5a4238", n=3) for i, (x, y, z) in enumerate(((-0.32, 1.22, 0.05), (-0.1, 1.55, 0), (0.13, 1.42, 0.08), (0.33, 1.14, 0), (0.02, 1.2, 0.18)))), [])
      + sum((bat(x, y, z, w, 12 * math.sin(x * 19)) for x, y, z, w in ((-0.27, 1.12, 0.08, 0.2), (-0.08, 1.42, 0.05, 0.24), (0.16, 1.26, 0.13, 0.21), (0.28, 1.05, 0.05, 0.17), (0.02, 1.02, 0.18, 0.19))), []), tap="wobble")


def candelabra():
    out = lathe([[0, 0], [0.075, 0], [0.078, 0.01], [0.045, 0.024], [0.016, 0.05], [0.011, 0.1], [0.022, 0.12], [0.011, 0.14], [0.009, 0.24], [0.02, 0.255], [0.009, 0.27], [0.008, 0.33], [0.024, 0.342], [0.024, 0.35], [0, 0.35]], "c", 16, f="gloss") + candle(0, 0.345, 0, 0.19, 0.011, "b", glow=0.13)
    for s, r, z in ((1, 0.12, 0.02), (-1, 0.12, 0.02), (1, 0.19, -0.02), (-1, 0.19, -0.02)):
        out += tube(0.0062, [[0, 0.25, 0], [s * r * 0.45, 0.2, z * 0.5], [s * r * 0.95, 0.225, z], [s * r, 0.29, z]], "c", n=5, f="gloss") + lathe([[0, 0.285], [0.022, 0.29], [0.024, 0.302], [0, 0.302]], "c", 12, p=(s * r, 0, z), f="gloss") + candle(s * r, 0.3, z, 0.17 if r < 0.15 else 0.15, 0.0105, "b", glow=0.12)
    return out


S.add("candelabra", "Candelabra", "holiday", "small", [0.44, 0.57, 0.17], "hol-hallow", candelabra(), tap="lamp", light={"y": 0.5, "r": 2})


def cauldron():
    out = lathe([[0, 0.03], [0.06, 0.03], [0.115, 0.065], [0.135, 0.115], [0.12, 0.165], [0.108, 0.18], [0.122, 0.195], [0.112, 0.198], [0.1, 0.178], [0, 0.172]], "c", 28, f="gloss") + cyl(0.102, 0.006, 0, 0.172, 0, "a", n=24, f="gloss")
    for a in (0.5, 2.6, 4.7):
        out += cone(0.018, 0.05, math.sin(a) * 0.075, 0, math.cos(a) * 0.075, "c", n=8, e=[180, 0, 0], f="gloss")
    out += sum((ringt(0.026, 0.0055, s * 0.142, 0.135, 0, "d", n=16, f="metal") for s in (1, -1)), [])
    out += sum((cyl(0.024, 0.005, math.sin(a) * r, 0.1765, math.cos(a) * r, q, n=12, r=0.001) for a, r, q in ((0.6, 0.055, "#f2b25a"), (2.4, 0.06, "#f7d58a"), (4.4, 0.05, "#f2b25a"))), []) + sum((ball(0.008, math.sin(i * 1.9) * 0.07, 0.172, math.cos(i * 1.9) * 0.07, "#8e2130", n=7) for i in range(6)), [])
    out += tube(0.004, [[0.05, 0.176, 0.02], [0.09, 0.24, 0.03], [0.125, 0.29, 0.035], [0.14, 0.28, 0.035]], "d", n=5, f="metal")
    for x, z in ((-0.19, 0.075), (-0.225, 0.0), (0.2, 0.07)):
        out += P("lathe", [12], [x, 0, z], "#eaf2f2", pts=[[0, 0], [0.02, 0.002], [0.03, 0.02], [0.033, 0.055], [0.03, 0.055]], g="glass") + cyl(0.027, 0.03, x, 0.006, z, "a", n=12, r=0.004, f="gloss")
    return out


S.add("cauldron", "Cauldron punch", "holiday", "small", [0.52, 0.3, 0.32], "hol-hallow", cauldron(), tap="steam")

# ---------------------------------------------------------------- Thanksgiving and autumn
# a pumpkins, b second pumpkins, c leaves and wheat, d wood, metal or dish
colors("hol-autumn", harvest=["#d0733a", "#efe0c6", "#c99a4a", "#8a5a36"], muted=["#b98a6a", "#efe6d6", "#a89a6c", "#b18150"], plum=["#8a4150", "#e2c9b0", "#a97a48", "#6b4429"], sage=["#8c9f7c", "#f3ead9", "#c2a566", "#cba67c"])


def gourd(x, z, k, c, ry=0):
    return move(lathe([[0, 0], [0.03, 0.002], [0.048, 0.022], [0.05, 0.045], [0.036, 0.075], [0.022, 0.1], [0.019, 0.125], [0.011, 0.142], [0, 0.146]], c, 16, f="gloss") + tube(0.0055, [[0, 0.142, 0], [0.004, 0.162, 0], [0.018, 0.172, 0]], "#7a6a42", n=5), x, 0, z, ry, k)


def acorn(x, z, y=0.0, k=1.0):
    return move(ball(0.0105, 0, 0, 0, "d", b=0.013, n=8, f="gloss") + ball(0.012, 0, 0.016, 0, "#6b4a35", b=0.0065, n=8), x, y, z, 0, k)


S.add("gourds", "Gourds", "holiday", "small", [0.52, 0.21, 0.26], "hol-autumn", box(0.5, 0.016, 0.21, 0, 0, 0, "d", r=0.007, f="woodx") + move(pumpkin(-0.08, 0, -0.01, 0.075, "a", 0.72, ribs=9) + pumpkin(0.055, 0, -0.035, 0.055, "b", 0.8, ribs=9) + gourd(0.15, 0.0, 1.05, "b") + gourd(-0.185, -0.01, 0.95, "c") + pumpkin(0.03, 0, 0.055, 0.036, "a", 0.75, ribs=8) + acorn(0.1, 0.06) + acorn(0.125, 0.045) + acorn(-0.15, 0.07) + swag([[-0.2, 0.01, 0.06], [-0.06, 0.012, 0.075], [0.1, 0.01, 0.08], [0.21, 0.01, 0.05]], 0.012, 0.055, 0.035, 26, "c", "leaf"), 0, 0.015, 0), tap="wobble")
S.add("pumpkin-stack", "Heirloom pumpkins", "holiday", "floor", [0.84, 0.86, 0.6], "hol-autumn", pumpkin(-0.12, 0, -0.04, 0.24, "b", 0.56, ribs=13, seed=0.2) + pumpkin(-0.12, 0.262, -0.04, 0.18, "a", 0.58, ribs=11) + pumpkin(-0.12, 0.465, -0.04, 0.115, "b", 0.66, ribs=9, seed=0.3) + pumpkin(0.24, 0, 0.02, 0.17, "a", 0.8, ribs=11, seed=0.2) + pumpkin(0.06, 0, 0.21, 0.085, "b", 0.76, ribs=9), tap="wobble")


def wheat(x, y, z, foot, y0=0.16, k=1.0):
    d = [x - foot[0], y - y0, z - foot[2]]
    L = math.sqrt(sum(i * i for i in d))
    u = [i / L for i in d]
    ear = [[x, y, z], [x + u[0] * 0.055 * k, y + u[1] * 0.055 * k - 0.004, z + u[2] * 0.055 * k], [x + u[0] * 0.115 * k, y + u[1] * 0.105 * k - 0.014, z + u[2] * 0.115 * k]]
    return tube(0.0019, [[foot[0], y0, foot[2]], [(foot[0] + x) / 2 * 0.92, (y0 + y) / 2, (foot[2] + z) / 2 * 0.92], [x, y, z]], "c") + swag(ear, 0.006, 0.034 * k, 0.0085 * k, 15, "c", "needle", sweep=0.82)


S.add("wheat", "Vase of wheat", "holiday", "small", [0.42, 0.62, 0.36], "hol-autumn", pot([[0, 0], [0.05, 0], [0.056, 0.008], [0.08, 0.075], [0.07, 0.14], [0.042, 0.19], [0.048, 0.21], [0.04, 0.21], [0.034, 0.18], [0, 0.17]], "b", 24, "travertine") + sum((wheat(math.sin(i * 2.4) * 0.17 * math.sqrt((i + 0.5) / 22), 0.5 - 0.1 * (i / 22) + 0.02 * math.sin(i * 7), math.cos(i * 2.4) * 0.14 * math.sqrt((i + 0.5) / 22), (math.sin(i * 2.4) * 0.02, 0, math.cos(i * 2.4) * 0.02), 0.2) for i in range(22)), []) + move(bow(0.1, 0, 0, 0, "a", tail=0.09), 0, 0.172, 0.05), tap="bloom")
S.add("leaf-garland", "Leaf garland", "holiday", "wall", [1.92, 0.36, 0.14], "hol-autumn", tube(0.005, line2, "#7a5a40", n=4) + swag(line2, 0.04, 0.085, 0.05, 90, "c", "leaf", sweep=0.75) + swag(line2, 0.045, 0.075, 0.045, 54, "a", "leaf", tip=2, sweep=0.75) + swag(line2, 0.045, 0.09, 0.01, 90, "b", "needle", tip=5, sweep=0.8) + swag(line2, 0.05, 0, 0, 24, "#8e2130", "balls", r=0.0115, f="gloss") + sum((pumpkin(x, y, 0.065, 0.042, "ab"[i % 2], 0.76, ribs=8) for i, (x, y) in enumerate(((-0.93, 0.075), (0, 0.075), (0.93, 0.075)))), []), tap="bloom")
line = [[-0.56 + 1.12 * i / 6, 0.03, 0.012 * (-1) ** i] for i in range(7)]
S.add("harvest-runner", "Harvest runner", "holiday", "small", [1.26, 0.3, 0.26], "hol-autumn", box(1.24, 0.004, 0.24, 0, 0, 0, "b", r=0.001, f="linen") + swag(line, 0.03, 0.08, 0.044, 64, "c", "leaf", flare=0.5, sweep=0.75) + swag(line, 0.035, 0.09, 0.009, 60, "#d9b878", "needle", tip=3, flare=0.4, sweep=0.8) + swag(line, 0.045, 0, 0, 16, "#8e2130", "balls", r=0.011, f="gloss") + sum((pumpkin(x, 0.012, z, r, c, 0.74, ribs=8) for x, z, r, c in ((-0.33, 0.01, 0.052, "a"), (0.0, 0.0, 0.066, "a"), (0.32, -0.01, 0.05, "a"), (0.12, 0.04, 0.032, "b"), (-0.17, -0.02, 0.034, "b"))), []) + sum((cyl(0.021, 0.03, x, 0.004, 0, "d", n=12, r=0.004, f="metal") + candle(x, 0.03, 0, h, 0.0105, "b", glow=0.13) for x, h in ((-0.48, 0.2), (-0.235, 0.25), (0.215, 0.25), (0.47, 0.2))), []), tap="lamp", light={"y": 0.3, "r": 2.2})
S.add("pie-stand", "Pies", "holiday", "small", [0.52, 0.26, 0.3], "hol-autumn", [dict(q, p=[(q.get("p") or [0, 0, 0])[0] - 0.12, (q.get("p") or [0, 0, 0])[1], (q.get("p") or [0, 0, 0])[2] - 0.02]) for q in stand(0.125, 0.12, "b")] + pie(-0.12, 0.12, -0.02, 0.95, "#a8542a", lattice=False) + pie(0.125, 0, 0.02, 1.0, "#7a2438"), tap="eat")


def turkey():
    out = P("lathe", [28], [0, 0, 0], "b", pts=[[0, 0], [0.12, 0], [0.17, 0.018], [0.168, 0.024], [0.12, 0.01], [0, 0.01]], sc=[1.32, 1, 0.86], f="gloss")
    s = "#b5682f"
    out += ball(0.105, 0, 0.012, 0, s, b=0.066, d=0.08, n=20, f="gloss", g="food") + ball(0.066, 0.036, 0.05, 0.024, s, b=0.05, d=0.044, n=14, f="gloss", g="food") + ball(0.066, 0.036, 0.05, -0.024, s, b=0.05, d=0.044, n=14, f="gloss", g="food")
    for q in (1, -1):
        out += ball(0.048, -0.075, 0.03, q * 0.052, s, b=0.034, d=0.034, n=12, e=[0, 0, 24], f="gloss", g="food") + P("cap", [0.012, 0.075], [-0.128, 0.042, q * 0.05], s, e=[0, 0, 66], f="gloss", g="food") + ball(0.0135, -0.165, 0.049, q * 0.05, "#f6ead6", b=0.011, n=8, g="food") + ball(0.04, 0.04, 0.04, q * 0.082, s, b=0.018, d=0.016, n=10, e=[0, 0, -18], f="gloss", g="food")
    return out + swag([[0.19 * math.sin(a), 0.026, 0.115 * math.cos(a)] for a in [i * math.pi / 6 for i in range(12)]], 0.012, 0.05, 0.02, 60, "#6f8f45", "leaf", True) + swag([[0.17 * math.sin(a), 0.03, 0.105 * math.cos(a)] for a in [i * math.pi / 6 for i in range(12)]], 0.012, 0, 0, 16, "#a3283a", "balls", True, r=0.0105, f="gloss") + sum((ball(0.017, x, 0.016, z, "a", n=9, f="gloss") for x, z in ((0.15, 0.06), (-0.02, 0.105), (0.1, -0.085))), [])


S.add("turkey", "Turkey platter", "holiday", "small", [0.48, 0.17, 0.32], "hol-autumn", turkey(), tap="eat")
S.add("autumn-wreath", "Autumn wreath", "holiday", "wall", [0.72, 0.76, 0.15], "hol-autumn", swag(hoop(0.235, 12, 0.02, 0.04), 0.03, 0.09, 0.008, 110, "#d9b878", "needle", True, sweep=0.75) + swag(hoop(0.235, 12, 0.02, 0.05), 0.05, 0.08, 0.052, 90, "c", "leaf", True, sweep=0.75) + swag(hoop(0.235, 12, 0.02, 0.055), 0.05, 0.075, 0.046, 50, "a", "leaf", True, tip=2, sweep=0.75) + swag(hoop(0.235, 12, 0.02, 0.07), 0.05, 0, 0, 24, "#8e2130", "balls", True, r=0.0115, f="gloss") + pumpkin(-0.09, -0.24, 0.085, 0.048, "a", 0.74, ribs=8) + pumpkin(0.015, -0.265, 0.095, 0.058, "b", 0.74, ribs=9) + pumpkin(0.115, -0.23, 0.08, 0.042, "a", 0.74, ribs=8), tap="bloom")

# ---------------------------------------------------------------- Diwali
# a marigolds, b second marigolds or cloth, c third color, d brass or clay
colors("hol-diwali", marigold=["#f09a24", "#f6c544", "#a3254f", GOLD], magenta=["#c22a68", "#f3a83a", "#5b3a6e", GOLD], ivory=["#fbf1d9", "#f3b04f", "#c0533a", GOLD], teal=["#f0a02e", "#f7dc8a", "#1f6f72", BRONZE])


def diya(x, z, k=1.0, ry=0, c="d", y=0.0, f="metal", g="glow1"):
    p = lathe([[0, 0], [0.02, 0], [0.026, 0.006], [0.04, 0.018], [0.043, 0.026], [0.038, 0.026], [0.028, 0.014], [0, 0.012]], c, 16, f=f) + P("cone", [0.016, 0.026], [0, 0.007, 0.041], c, n=6, e=[76, 0, 0], f=f) + cyl(0.0355, 0.003, 0, 0.0185, 0, "#c98a2e", n=14, r=0) + ball(0.0065, 0, 0.022, 0.05, FIRE, b=0.017, n=7, g=g) + halo(0.085, 0, 0.042, 0.066)
    return move(p, x, y, z, ry, k)


def marigold(x, y, z, r, c, e=None):
    """A pompon of ruffles."""
    return P("gourd", [r, r * 0.95, 0.22], [x, y, z], c, n=9, flare=0.3, r=5) + P("gourd", [r * 0.68, r * 0.72, 0.24], [x, y + r * 0.5, z], c, n=7, flare=0.4, r=5)


S.add("diyas", "Diya lamps", "holiday", "small", [0.44, 0.09, 0.3], "hol-diwali", plate(0.14, "d", f="metal") + diya(0, 0.02, 1.15, 0, y=0.01) + diya(-0.155, 0.07, 0.95, -25) + diya(0.16, 0.065, 0.95, 25) + diya(-0.075, -0.05, 0.8, -10, y=0.012) + diya(0.08, -0.05, 0.8, 10, y=0.012) + sum((marigold(x, 0.008, z, r, c) for x, z, r, c in ((-0.08, 0.05, 0.028, "a"), (0.085, 0.045, 0.028, "b"), (0.0, -0.085, 0.03, "a"), (-0.18, -0.02, 0.026, "b"), (0.185, -0.02, 0.026, "a"))), []), tap="lamp", light={"y": 0.15, "r": 1.6})
S.add("diya", "Diya", "holiday", "small", [0.16, 0.08, 0.14], "hol-diwali", diya(0, 0, 1.3) + marigold(-0.06, 0, 0.025, 0.022, "a") + marigold(0.058, 0, 0.03, 0.019, "b"), tap="lamp", light={"y": 0.08, "r": 0})


def rope(x, y, z, L, r, cs, by=5):
    """Marigolds threaded close together, hanging down from y."""
    n = max(2, round(L / (r * 1.25)))
    h = L / n
    out = []
    for k in range(0, n, by):
        m = min(by, n - k)
        pts = []
        for i in range(m):
            y0 = -(k + i) * h
            pts += [[r * 0.62, y0], [r, y0 - h * 0.3], [r, y0 - h * 0.65]]
        out += lathe([[0, -k * h]] + pts + [[r * 0.62, -(k + m) * h], [0, -(k + m) * h]], cs[(k // by) % len(cs)], 9, p=(x, y, z), f="boucle")
    return out


def strands():
    out = []
    line = drape(1.86, 0.09, 4, 0.2, 0.05)
    for i in range(12):
        out += swag(line, 0, 0, 0, 5, "ab"[i % 2], "balls", r=0.0345, el=[i / 12, (i + 1) / 12], f="boucle")
    for i, (x, L) in enumerate(((-0.92, 0.38), (-0.69, 0.18), (-0.46, 0.27), (-0.23, 0.18), (0, 0.34), (0.23, 0.18), (0.46, 0.27), (0.69, 0.18), (0.92, 0.38))):
        top = 0.18 if i % 2 == 0 else 0.09
        out += rope(x, top, 0.055, L, 0.027, "ab" if i % 2 else "ba", 4) + ball(0.013, x, top - L - 0.024, 0.055, "d", n=8, f="metal") + cone(0.017, 0.03, x, top - L - 0.05, 0.055, "c", n=8)
    return out


S.add("marigolds", "Marigold garland", "holiday", "wall", [1.92, 0.5, 0.12], "hol-diwali", strands(), tap="bloom")


def rangoli():
    """Rings of petals, laid like colored powder."""
    y = 0.003
    out = cyl(0.62, 0.006, 0, 0, 0, "c", n=40, r=0.001)
    layers = ((16, 0.5, 0.2, 0.2, "b"), (16, 0.495, 0.13, 0.12, "a"), (8, 0.36, 0.28, 0.3, "#fbf6ec"), (8, 0.355, 0.23, 0.24, "c"), (8, 0.35, 0.17, 0.17, "a"), (8, 0.35, 0.1, 0.09, "b"), (8, 0.16, 0.2, 0.17, "#fbf6ec"), (8, 0.155, 0.13, 0.1, "a"))
    for i, (n, R, L, w, c) in enumerate(layers):
        out += [dict(q, ring=n) for q in P("flat", [w, L, 0.002], [0, y + 0.0036 + i * 0.0006, R], c, shape="leaf", n=4, e=[90, 0, 0])]
    out += [dict(q, ring=8) for q in P("cyl", [0.022, 0.0075], [0, 0.002, 0.455], "#fbf6ec", n=10, r=0)] + [dict(q, ring=16) for q in P("cyl", [0.014, 0.0075], [math.sin(0.196) * 0.585, 0.002, math.cos(0.196) * 0.585], "#fbf6ec", n=8, r=0)]
    return out + cyl(0.05, 0.0085, 0, 0.002, 0, "b", n=20, r=0) + cyl(0.026, 0.0095, 0, 0.002, 0, "c", n=16, r=0) + [dict(q, ring=8) for q in ball(0.009, 0, 0.004, 0.585, FIRE, b=0.014, n=5, g="glow")]


S.add("rangoli", "Rangoli", "holiday", "rug", [1.26, 0.03, 1.26], "hol-diwali", rangoli(), tap="bloom")
S.add("brass-lamp", "Brass oil lamp", "holiday", "floor", [0.36, 0.98, 0.36], "hol-diwali", lathe([[0, 0], [0.15, 0], [0.155, 0.014], [0.11, 0.03], [0.05, 0.05], [0.024, 0.08], [0.02, 0.2], [0.042, 0.225], [0.042, 0.245], [0.02, 0.265], [0.016, 0.45], [0.036, 0.475], [0.036, 0.495], [0.016, 0.52], [0.014, 0.68], [0.04, 0.71], [0.03, 0.73], [0.012, 0.74], [0.012, 0.77], [0.09, 0.795], [0.118, 0.82], [0.114, 0.826], [0.085, 0.806], [0.012, 0.8], [0.012, 0.85], [0.026, 0.87], [0.012, 0.895], [0.02, 0.92], [0.004, 0.965], [0, 0.97]], "d", 24, f="metal")
      + [dict(q, ring=5) for q in P("cone", [0.02, 0.034], [0, 0.798, 0.118], "d", n=6, e=[78, 0, 0], f="metal") + P("ball", [0.01, 0.026, 0.01], [0, 0.822, 0.126], FIRE, n=6, g="glow1")] + halo(0.34, 0, 0.84, 0.14) + ring(lambda a: marigold(math.sin(a) * 0.04, 0.485, math.cos(a) * 0.04, 0.027, "a"), 7) + rope(0.052, 0.49, 0.025, 0.2, 0.021, "ab", 3), tap="lamp", light={"y": 0.95, "r": 2.6})
S.add("sweets", "Plate of sweets", "holiday", "small", [0.3, 0.12, 0.3], "hol-diwali", plate(0.14, "d", f="metal") + sum((ball(0.027, math.sin(a) * 0.075, 0.012, math.cos(a) * 0.075, "#e59a2f", n=12, g="food") for a in [i * 0.9 for i in range(4)]), []) + ball(0.027, 0.005, 0.012, 0.0, "#e59a2f", n=12, g="food") + ball(0.027, 0.038, 0.052, 0.036, "#e59a2f", n=12, g="food") + sum((box(0.042, 0.018, 0.042, x, 0.013 + y, z, "#f4e2c0", r=0.003, e=[0, 45 + r, 0], g="food") + box(0.018, 0.002, 0.018, x, 0.031 + y, z, "#dfe3e8", r=0, e=[0, 45 + r, 0], f="metal", g="food") for x, y, z, r in ((-0.075, 0, 0.02, 0), (-0.055, 0, -0.045, 10), (0.0, 0, -0.08, -8), (0.062, 0, -0.055, 5), (-0.04, 0.019, -0.012, 20), (-0.085, 0.0, -0.012 + 0.075, 30))), []) + sum((ball(0.0055, math.sin(i * 2.4) * 0.09, 0.03 + 0.02 * (i % 2), math.cos(i * 2.4) * 0.08, "#8fae5a", b=0.003, n=5, g="food") for i in range(8)), []), tap="eat")

# ---------------------------------------------------------------- Birthday
# a icing, b flowers, c candles and ribbon, d stand
colors("hol-cake", cream=["#fbf4e6", "#f0b7c3", "#e6c77f", "#fdfaf4"], blush=["#f3cfc6", "#b3435a", "#fbf6ec", GOLD], sage=["#dfe6cf", "#fdf6e6", "#d58a6f", "#fdfaf4"], cocoa=["#6b4230", "#f3cfc6", "#e6c77f", GOLD], blue=["#c3d8e6", "#fdfaf4", "#e6c77f", CHROME])


def cake():
    out = stand(0.165, 0.11, "d")
    y = 0.112
    for a, h in ((0.125, 0.1), (0.085, 0.085)):
        out += cyl(a, h, 0, y, 0, "a", n=32, r=0.008, g="food")
        n = round(a * 170)
        out += [dict(q, ring=n) for q in ball(0.0075, 0, y - 0.002, a + 0.001, "a", n=6, g="food")]
        y += h
    out += sum((move(bloom(r, 0, 0, 0, c, n=11, w=1.25, e=[e, 0, 0], g="food"), math.sin(a) * R, yy, math.cos(a) * R, math.degrees(a)) for a, R, yy, r, c, e in ((0.35, 0.098, 0.212, 0.032, "b", 40), (0.75, 0.104, 0.206, 0.024, "a", 50), (0.02, 0.106, 0.206, 0.022, "a", 50), (-2.4, 0.1, 0.21, 0.03, "b", 40), (0.55, 0.1225, 0.158, 0.026, "b", 84), (0.95, 0.123, 0.165, 0.02, "b", 84))), [])
    out += swag([[0.02, 0.215, 0.105], [0.07, 0.19, 0.105], [0.095, 0.16, 0.09]], 0.012, 0.035, 0.017, 14, "#7d977f", "leaf", g="food")
    for i in range(7):
        a = 2 * math.pi * i / 7
        x, z = math.sin(a) * 0.055, math.cos(a) * 0.055
        out += cyl(0.0033, 0.075, x, y - 0.002, z, "c", n=6, r=0.001, f="metal") + flame(x, y + 0.072, z, 0.8, glow=0)
    return out + halo(0.2, 0, y + 0.08, 0.07)


S.add("cake", "Birthday cake", "holiday", "small", [0.34, 0.42, 0.34], "hol-cake", cake(), tap="lamp", light={"y": 0.4, "r": 1.4})


def arch():
    out = []
    R, H = 0.92, 1.12
    n = 46
    for i in range(n):
        t = i / (n - 1)
        # Up the left side, over the top and part of the way down on the right.
        s = t * (H + math.pi * R + H * 0.45)
        if s < H:
            x, y = -R, s
        elif s < H + math.pi * R:
            q = (s - H) / R
            x, y = -math.cos(q) * R, H + math.sin(q) * R * 0.92
        else:
            x, y = R, H - (s - H - math.pi * R)
        big = (0.15, 0.1, 0.125, 0.07, 0.115)[i % 5]
        j = i * 2.4
        x += math.sin(j) * 0.09
        z = math.cos(j) * 0.09
        out += ball(big, x, max(0, y - big + math.sin(j * 1.7) * 0.05), z, "abca"[i % 4] if i % 9 else "d", b=big * 1.06, n=11 if big > 0.1 else 9, f="metal" if not i % 9 else "gloss", g="sway")
    return out


S.add("balloon-arch", "Balloon arch", "holiday", "floor", [2.24, 2.12, 0.5], "hol-party", arch(), tap="pop", back=True)
S.add("pennants", "Pennants", "holiday", "wall", [1.92, 0.34, 0.07], "hol-party", tube(0.004, drape(1.86, 0.09, 2, 0.14, 0.025), "d", n=4) + sum((P("flat", [0.15, 0.17, 0.006], [x, y - 0.09, 0.025], "abc"[i % 3], shape="tri", n=1, f="linen") for i, (x, y) in enumerate([(-0.93 + 1.86 * t, 0.14 - 0.09 * (1 - (2 * ((t * 2) % 1) - 1) ** 2)) for t in [(k + 0.5) / 11 for k in range(11)]])), []) + move(bow(0.16, 0, 0, 0, "b", tail=0.14), -0.9, 0.13, 0.03) + move(bow(0.16, 0, 0, 0, "b", tail=0.14), 0.9, 0.13, 0.03), tap="wobble")
