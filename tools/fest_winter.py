"""Holiday decorations, first half: Christmas and winter, candles and set tables. Used by tools/holidays.py."""
import math

from festkit import *

S = Shop("holiday", "hol-")
GOLD, CHROME, ROSE, BRONZE, BLACK = "#d9b36a", "#d6d8dc", "#e2b09a", "#8c6a44", "#2b2828"
WARM = "#ffe2a0"
SMALL = {"y": 0.2, "r": 0}  # it burns, but does not light the whole room

# ---------------------------------------------------------------- Christmas and winter
# a greenery, b ornaments and presents, c ribbon and cloth, d metal
colors("hol-xmas", classic=["#3f7a58", "#b8303a", "#9c2834", GOLD], winter=["#6c9484", "#e4e9ee", "#c9d3dc", CHROME], blush=["#5f9074", "#ecbdb6", "#f3dcd3", ROSE],
       forest=["#366b52", "#2f5486", "#27466f", GOLD], natural=["#6d9166", "#f3ead9", "#cfbda3", BRONZE])
# a snow-covered green, the rest the same
colors("hol-flock", winter=["#d3e0dc", "#dfe5ea", "#c4cfd9", CHROME], classic=["#c3d6ca", "#b02a33", "#8e2130", GOLD], blush=["#d8e2da", "#ecbdb6", "#f3dcd3", ROSE], forest=["#c0d3cb", "#27466f", "#1f3a5c", GOLD], natural=["#d2ddcf", "#e8d9c0", "#cfbda3", BRONZE])


def tree(R, H, n, y=0.16, balls=(26, 0.042), lights=95, flock=False, tiers=9, size=1.0, extra=()):
    k = dict(p=None)
    fir = lambda shape=None, n=0, c="a", **q: P("fir", [R, H, tiers, size], [0, y, 0], c, n=n, shape=shape, **q)
    out = fir(None, n, "a", f="plush", c2="white" if flock else None)
    out += fir("bulbs", lights, WARM, r=0.0125, g="glow")
    out += fir("balls", balls[0], "b", r=balls[1], el=[0.02, 0.9], f="gloss") + fir("balls", balls[0] // 2, "d", r=balls[1] * 0.78, tip=3, el=[0.06, 0.95], f="metal")
    out += cyl(0.045, y + 0.2, 0, 0.02, 0, "#6b4a35", n=8, f="woody")
    # A metal collar and a velvet skirt.
    out += cyl(R * 0.36, y * 0.95, 0, 0, 0, "d", top=R * 0.29, n=20, r=0.01, f="metal")
    out += halo(R * 1.5, 0, H * 0.45, R * 0.9, b=H * 0.62) + halo(R * 0.9, 0, H * 0.4, R * 1.02, b=H * 0.4)
    return out


def star(x, y, z, r, c="d", f="metal"):
    """A folded star, pointed like paper."""
    out = []
    for i in range(8):
        a = i * 45
        L = r if i % 2 == 0 else r * 0.62
        out += cone(L * 0.17, L, x + math.sin(math.radians(a)) * L / 2, y - L / 2 + math.cos(math.radians(a)) * L / 2, z, c, n=4, e=[0, 0, -a], f=f)
    return out


ORN = dict(tap="lamp", light={"y": 1.1, "col": "#ffcf8a", "r": 3.4})
S.add("tree", "Christmas tree", "holiday", "floor", [1.36, 2.42, 1.36], "hol-xmas", tree(0.68, 2.12, 175, balls=(20, 0.047), lights=100) + P("fir", [0.68, 2.12, 9, 1], [0, 0.16, 0], "c", shape="bow", n=5, r=0.026, el=[0.05, 0.9], f="velvet") + star(0, 2.31, 0, 0.13), **ORN)
S.add("tree-flocked", "Snowy tree", "holiday", "floor", [1.3, 2.3, 1.3], "hol-flock", tree(0.65, 2.0, 180, balls=(22, 0.044), lights=100, flock=True, size=1.08) + star(0, 2.19, 0, 0.12), **ORN)
S.add("tree-slim", "Slim tree", "holiday", "floor", [0.8, 2.2, 0.8], "hol-xmas", tree(0.4, 1.94, 160, balls=(20, 0.034), lights=80, tiers=11, size=0.8) + star(0, 2.12, 0, 0.1), **ORN)


def bowknots(n, R, H, y):
    out = []
    for i in range(n):
        h = (i + 0.7) / n * 0.86
        a = i * 137.5
        r = R * (1 - h) ** 0.92 * 0.97
        out += move(bow(0.17, 0, 0, 0, "c", tail=0, seg=7), math.sin(math.radians(a)) * r, y + h * H, math.cos(math.radians(a)) * r, a)
    return out


S.add("tree-bows", "Bow tree", "holiday", "floor", [1.16, 2.16, 1.16], "hol-xmas", P("fir", [0.58, 1.9, 8, 1], [0, 0.16, 0], "a", n=175, f="plush") + P("fir", [0.58, 1.9, 8, 1], [0, 0.16, 0], WARM, shape="bulbs", n=80, r=0.0125, g="glow") + bowknots(8, 0.58, 1.9, 0.16) + move(bow(0.24, 0, 0, 0, "c", tail=0.3), 0, 2.03, 0.02)
      + cyl(0.045, 0.3, 0, 0.02, 0, "#6b4a35", n=8, f="woody") + cyl(0.21, 0.17, 0, 0, 0, "d", top=0.17, n=20, r=0.01, f="metal") + halo(0.85, 0, 0.9, 0.55, b=1.2), **ORN)
S.add("tree-mini", "Little tree", "holiday", "small", [0.34, 0.66, 0.34], "hol-xmas", P("fir", [0.165, 0.5, 6, 0.95], [0, 0.12, 0], "a", n=70, f="plush") + P("fir", [0.165, 0.5, 6, 1], [0, 0.12, 0], WARM, shape="bulbs", n=30, r=0.008, g="glow") + P("fir", [0.165, 0.5, 6, 1], [0, 0.12, 0], "b", shape="balls", n=10, r=0.016, el=[0.03, 0.85], f="gloss")
      + lathe([[0.055, 0], [0.075, 0.02], [0.085, 0.11], [0.09, 0.125], [0.078, 0.125], [0.07, 0.1], [0, 0.1]], "d", 16, f="metal") + move(star(0, 0, 0, 0.035), 0, 0.628, 0) + halo(0.3, 0, 0.2, 0.17, b=0.38), tap="lamp", light={"y": 0.4, "r": 0})


def wreath(R, n, c="a", kind="needle", L=0.12, w=0.016, thick=0.055, z=0.05):
    return swag(hoop(R, 12, 0, z), thick, L, w, n, c, kind, True, f="plush")


def bulbs(pts, R, n, r=0.0095, shut=False, tip=1):
    return swag(pts, R, 0, 0, n, WARM, "bulb", shut, r=r, g="glow", tip=tip)


S.add("wreath", "Fir wreath", "holiday", "wall", [0.7, 0.82, 0.16], "hol-xmas", move(wreath(0.235, 240) + bulbs(hoop(0.235, 12, 0, 0.06), 0.1, 26, shut=True) + swag(hoop(0.235, 12, 0, 0.07), 0.07, 0, 0, 13, "b", "balls", True, r=0.021, f="gloss") + swag(hoop(0.235, 12, 0, 0.075), 0.07, 0, 0, 9, "d", "balls", True, r=0.015, tip=4, f="metal")
      + bow(0.32, 0, -0.21, 0.13, "c", tail=0.2), y=0.05) + halo(0.55, 0, 0.05, 0.17), tap="lamp", light={"y": 0, "r": 0})
S.add("wreath-hoop", "Hoop wreath", "holiday", "wall", [0.62, 0.66, 0.12], "hol-xmas", ringt(0.28, 0.0065, 0, 0.02, 0.03, "d", n=44, f="metal") + swag([[0.28 * math.sin(a), 0.02 + 0.28 * math.cos(a), 0.035] for a in [math.radians(i) for i in range(118, 285, 18)]], 0.045, 0.12, 0.034, 72, "a", "leaf", f="plush", flare=0.35)
      + swag([[0.28 * math.sin(a), 0.02 + 0.28 * math.cos(a), 0.05] for a in [math.radians(i) for i in range(135, 265, 18)]], 0.05, 0, 0, 22, "b", "balls", r=0.0115, f="gloss") + bow(0.2, 0.02, -0.265, 0.075, "c", tail=0.13), tap="bloom")


def garland(w=1.92, drop=0.17, swags=2, n=300, L=0.115, bow_=True):
    line = drape(w - 0.1, drop, swags, 0.1, 0.055)
    out = swag(line, 0.045, L, 0.016, n, "a", "needle", f="plush") + bulbs(line, 0.075, 46) + swag(line, 0.06, 0, 0, 13, "b", "balls", r=0.02, f="gloss") + swag(line, 0.06, 0, 0, 10, "d", "balls", r=0.014, tip=5, f="metal")
    if bow_:
        for i in range(swags + 1):
            out += bow(0.17, -(w - 0.1) / 2 + i * (w - 0.1) / swags, 0.11, 0.1, "c", tail=0.2)
    return out + halo(w * 0.55, 0, 0, 0.13, b=0.3)


S.add("garland", "Fir garland", "holiday", "wall", [1.92, 0.42, 0.16], "hol-xmas", garland(), tap="lamp", light={"y": 0, "r": 0})
line = [[-0.66, 0.045, 0.02], [-0.4, 0.05, -0.01], [-0.12, 0.045, 0.02], [0.14, 0.05, -0.01], [0.4, 0.045, 0.02], [0.66, 0.045, 0]]
S.add("mantel", "Mantel garland", "holiday", "small", [1.36, 0.34, 0.24], "hol-xmas", swag(line, 0.045, 0.12, 0.017, 260, "a", f="plush") + bulbs(line, 0.085, 34) + swag(line, 0.07, 0, 0, 13, "b", "balls", r=0.022, f="gloss") + swag(line, 0.07, 0, 0, 9, "d", "balls", r=0.016, tip=5, f="metal")
      + sum((cyl(0.024, 0.014, x, 0.055, -0.045, "d", n=12, r=0.004, f="metal") + candle(x, 0.065, -0.045, h, 0.0105, "c") for x, h in ((-0.42, 0.24), (-0.3, 0.19), (0.27, 0.19), (0.4, 0.25))), []) + halo(0.6, 0, 0.1, 0.13, b=0.2), tap="lamp", light={"y": 0.2, "r": 1.6})


def stocking(x, y, z, c, cuff, k=1.0, f="velvet", ry=0):
    out = ribbon(0.13, [[0, 0, 0], [0, -0.12, 0.006], [0.005, -0.2, 0.004], [0.035, -0.265, 0.002], [0.1, -0.295, 0]], c, tip=2, n=12, th=0.05, b=0.7, f=f)
    leg = P("cap", [0.062, 0.29], [0, -0.25, 0], c, sc=[1, 1, 0.45], f=f) + ball(0.062, 0.018, -0.318, 0, c, b=0.058, d=0.03, n=12, f=f) + P("cap", [0.05, 0.17], [0.055, -0.36, 0], c, e=[0, 0, 74], sc=[1, 1, 0.55], f=f)
    return move(leg + box(0.142, 0.075, 0.072, 0, -0.035, 0, cuff, r=0.024, f="boucle") + ringt(0.018, 0.003, -0.05, 0.05, 0, "d", n=10, f="metal"), x, y, z, 0, k)


row = [[-0.52, 0.2, 0.05], [-0.26, 0.17, 0.055], [0, 0.2, 0.05], [0.26, 0.17, 0.055], [0.52, 0.2, 0.05]]
S.add("stockings", "Stockings", "holiday", "wall", [1.16, 0.58, 0.16], "hol-xmas", swag(row, 0.035, 0.1, 0.015, 170, "a", f="plush") + bulbs(row, 0.06, 22) + sum((stocking(x, 0.08, 0.085, c, q) for x, c, q in ((-0.38, "c", "#f7f1e6"), (0, "b", "#f7f1e6"), (0.38, "c", "#f7f1e6"))), []), tap="lamp", light={"y": 0, "r": 0})

# a paper one, b paper two, c ribbon, d gold things
colors("hol-gift", classic=["#b02a33", "#f3ead9", "#2f5f45", GOLD], winter=["#eef1f4", "#aebccb", "#f7f9fb", CHROME], blush=["#f0c9c0", "#fbf1ea", "#c98f86", ROSE], forest=["#27466f", "#f3ead9", "#8e2130", GOLD], natural=["#cba67c", "#f3ead9", "#5b7a55", BRONZE], blue=["#3d6ea5", "#f7f9fb", "#1c2f4f", CHROME], party=["#f3dcd3", "#d9b36a", "#fbf6ec", GOLD])
S.add("presents", "Presents", "holiday", "floor", [0.84, 0.52, 0.56], "hol-gift", present(0.4, 0.22, 0.32, -0.19, 0, -0.06, "a", "c", ry=8) + present(0.3, 0.17, 0.24, -0.2, 0.223, -0.06, "b", "d", rf="metal", ry=-12) + present(0.27, 0.3, 0.25, 0.22, 0, -0.1, "b", "c", ry=-14) + present(0.24, 0.12, 0.18, 0.13, 0, 0.16, "a", "d", rf="metal", ry=24) + present(0.15, 0.13, 0.15, 0.335, 0, 0.13, "d", "c", f="metal", ry=-6), tap="wobble")
S.add("present-tower", "Present tower", "holiday", "floor", [0.46, 0.84, 0.42], "hol-gift", present(0.4, 0.24, 0.36, 0, 0, 0, "b", "c", tie=False) + present(0.32, 0.2, 0.29, 0.01, 0.242, 0, "a", "d", rf="metal", ry=14, tie=False) + present(0.25, 0.17, 0.23, -0.01, 0.444, 0, "b", "c", ry=-10, tie=False) + present(0.17, 0.11, 0.16, 0, 0.616, 0, "a", "c", ry=12), tap="wobble")
S.add("present", "Little present", "holiday", "small", [0.24, 0.2, 0.2], "hol-gift", present(0.2, 0.11, 0.15, 0, 0, 0, "a", "c", ry=10), tap="pop")

# ---------------------------------------------------------------- Candles for every holiday
# a holders, b wax, c greenery, d ribbon and flowers
colors("hol-candle", brass=[GOLD, "#fbf5e9", "#5b7a55", "#f3ead9"], classic=[GOLD, "#a92a34", "#2f5f45", "#a92a34"], silver=[CHROME, "#fdfdfb", "#7c9a8d", "#e4e9ee"], blush=[ROSE, "#f0c9c0", "#7d977f", "#ecbdb6"], black=[BLACK, "#2b2828", "#6d6a5c", "#c26a35"], blue=[CHROME, "#3d6ea5", "#7c9a8d", "#f7f9fb"], autumn=[BRONZE, "#c26a35", "#8c7a3f", "#e0a34e"], sage=[GOLD, "#b7c7a0", "#6f8f62", "#f6c9a4"], navy=[GOLD, "#27466f", "#2a5540", "#27466f"], red=[GOLD, "#c8333f", "#3f6b4f", "#c8333f"])


def holder(x, z, h, c="a", f="metal"):
    """A turned candlestick."""
    return lathe([[0, 0], [0.042, 0], [0.042, 0.006], [0.018, 0.016], [0.007, 0.03], [0.007, h * 0.45], [0.014, h * 0.5], [0.007, h * 0.55], [0.0065, h - 0.028], [0.018, h - 0.016], [0.018, h], [0, h]], c, 12, p=(x, 0, z), f=f)


S.add("tapers", "Taper candles", "holiday", "small", [0.34, 0.5, 0.2], "hol-candle", sum((holder(x, z, h) + candle(x, h - 0.004, z, 0.21, 0.0105, "b", glow=0.13) for x, z, h in ((-0.11, 0.02, 0.17), (0.01, -0.04, 0.26), (0.12, 0.03, 0.12))), []), tap="lamp", light={"y": 0.45, "r": 1.5})
S.add("pillars", "Pillar candles", "holiday", "small", [0.36, 0.26, 0.26], "hol-candle", lathe([[0, 0], [0.165, 0], [0.175, 0.012], [0.17, 0.016], [0.155, 0.01], [0, 0.01]], "a", 24, f="metal", sc=[1, 1, 0.72]) + sum((cyl(a, h, x, 0.01, z, "b", n=16, r=0.006) + flame(x, 0.01 + h, z, 1.1, glow=0.13) for x, z, h, a in ((-0.075, -0.02, 0.19, 0.036), (0.02, 0.035, 0.1, 0.038), (0.08, -0.025, 0.145, 0.034))), [])
      + swag([[-0.13, 0.02, 0.05], [-0.04, 0.02, 0.085], [0.07, 0.02, 0.08], [0.135, 0.02, 0.03]], 0.012, 0.05, 0.02, 34, "c", "leaf", f="plush"), tap="lamp", light={"y": 0.2, "r": 1.3})
S.add("window-candle", "Window candle", "holiday", "small", [0.13, 0.33, 0.13], "hol-candle", lathe([[0, 0], [0.055, 0], [0.058, 0.008], [0.03, 0.018], [0.012, 0.03], [0.012, 0.05], [0.024, 0.056], [0.024, 0.062], [0, 0.062]], "a", 16, f="metal") + ringt(0.018, 0.0035, 0.06, 0.03, 0, "a", n=12, f="metal") + candle(0, 0.06, 0, 0.19, 0.0115, "b", k=1.25, glow=0.2) + swag(disc(0.036, 8, 0.03), 0.01, 0.038, 0.007, 34, "c", shut=True, f="plush"), tap="lamp", light={"y": 0.3, "r": 0})

# Tables: a greenery, b flowers or fruit, c cloth, d metal
colors("hol-table", classic=["#2f5f45", "#b02a33", "#f3ead9", GOLD], winter=["#7c9a8d", "#e4e9ee", "#f7f9fb", CHROME], blush=["#7d977f", "#ecbdb6", "#fbf1ea", ROSE], forest=["#2a5540", "#27466f", "#f3ead9", GOLD], natural=["#6f8f62", "#f3ead9", "#d9c7a8", BRONZE], blue=["#8fa9a0", "#3d6ea5", "#dbe8f0", CHROME], autumn=["#a9803a", "#c26a35", "#ecdcc0", BRONZE], plum=["#8c7a3f", "#6f3049", "#e9d6c4", GOLD], red=["#5f7d4d", "#c8333f", "#f5e6d8", GOLD], spring=["#86a86c", "#f0b7c3", "#f8f1e2", GOLD], butter=["#8fb078", "#f2d37a", "#fbf6ec", GOLD], summer=["#6f8f62", "#f7f1e6", "#6f9fc4", CHROME], marigold=["#6f8f45", "#f0a02e", "#a3254f", GOLD])


def runner(L, n, cand, cloth=0.24):
    line = [[-L / 2 + L * i / 6, 0.035, 0.012 * (-1) ** i] for i in range(7)]
    out = box(L + 0.12, 0.004, cloth, 0, 0, 0, "c", r=0.001, f="linen") + swag(line, 0.026, 0.085, 0.024, n, "a", "leaf", f="plush", flare=0.45) + swag(line, 0.04, 0.09, 0.013, n // 2, "a", "needle", f="plush", flare=0.4, tip=3) + swag(line, 0.045, 0, 0, max(8, n // 10), "b", "balls", r=0.017, f="gloss")
    for x, h in cand:
        out += cyl(0.022, 0.03, x, 0.004, 0, "d", n=12, r=0.004, f="metal") + candle(x, 0.03, 0, h, 0.0105, "c", glow=0.13)
    return out


S.add("runner", "Table garland", "holiday", "small", [1.26, 0.36, 0.24], "hol-table", runner(1.12, 130, ((-0.42, 0.24), (-0.14, 0.3), (0.14, 0.3), (0.42, 0.24))), tap="lamp", light={"y": 0.34, "r": 2.2})
S.add("runner-short", "Centrepiece", "holiday", "small", [0.66, 0.32, 0.24], "hol-table", runner(0.52, 80, ((-0.14, 0.24), (0.14, 0.24))), tap="lamp", light={"y": 0.3, "r": 1.8})


def setting(x=0, z=0):
    out = lathe([[0, 0], [0.09, 0], [0.128, 0.007], [0.126, 0.01], [0.088, 0.005], [0, 0.005]], "d", 24, p=(x, 0, z), f="metal")
    out += lathe([[0, 0.006], [0.07, 0.006], [0.104, 0.017], [0.102, 0.02], [0.07, 0.011], [0, 0.011]], "#fdfaf4", 24, p=(x, 0, z), f="gloss")
    out += box(0.045, 0.012, 0.15, x, 0.012, z, "c", r=0.004, e=[0, 12, 0], f="linen") + swag([[x - 0.025, 0.03, z - 0.04], [x + 0.002, 0.032, z], [x + 0.02, 0.03, z + 0.045]], 0.004, 0.035, 0.012, 12, "a", "leaf") + swag([[x - 0.012, 0.033, z + 0.01], [x + 0.01, 0.033, z + 0.02]], 0.006, 0, 0, 3, "b", "balls", r=0.0075, f="gloss")
    for s, L in ((-0.147, 0.12), (0.147, 0.125)):
        out += box(0.008, 0.003, L, x + s, 0, z + 0.012, "d", r=0, f="metal")
    out += box(0.018, 0.003, 0.03, x - 0.147, 0, z - 0.058, "d", r=0.001, f="metal")
    return out


def glass(x, z, h=0.14, a=0.028):
    return P("lathe", [10], [x, 0, z], "#e9f2f4", pts=[[0, 0], [a * 0.9, 0.002], [0.004, 0.01], [0.004, h * 0.45], [a, h * 0.62], [a * 1.05, h * 0.8], [a * 0.85, h]], g="glass")


S.add("setting", "Place setting", "holiday", "small", [0.38, 0.15, 0.27], "hol-table", setting(-0.02, 0.01) + glass(0.158, -0.09), tap="wobble")


def roofed(x, z, w, h, d, wall, roof, y=0, snow=None):
    """A little house with a pitched roof."""
    L = math.hypot(w / 2 + 0.012, w * 0.42)
    a = math.degrees(math.atan2(w * 0.42, w / 2))
    out = box(w, h, d, x, y, z, wall, r=0.003) + P("flat", [w, w * 0.42, d - 0.002], [x, y + h + w * 0.21, z], wall, shape="tri", n=1, e=[180, 0, 0])
    for s in (1, -1):
        out += box(L + 0.006, 0.009, d + 0.022, x + s * (w / 4 + 0.003), y + h + w * 0.21 - 0.002, z, roof, r=0.002, e=[0, 0, -s * a])
    return out


# a dough or ceramic, b icing, c sweets, d base
colors("hol-ginger", classic=["#a5673a", "#fffaf2", "#b02a33", "#f3ead9"], blush=["#b3774c", "#fdf3ee", "#ecbdb6", "#f3dcd3"], winter=["#93603c", "#f7f9fb", "#aebccb", "#e7e5e2"], natural=["#a5673a", "#fbf5e9", "#6f8f62", "#cba67c"])


def ginger():
    w, h, d = 0.2, 0.13, 0.17
    out = cyl(0.19, 0.014, 0, 0, 0, "d", n=26, r=0.005, f="woodx") + ball(0.16, 0, 0.004, 0, "b", b=0.012, n=18, f="boucle") + roofed(0, 0, w, h, d, "a", "a", 0.012)
    top = 0.012 + h
    pk = top + w * 0.42
    slope = math.degrees(math.atan2(w * 0.42, w / 2))
    # Icing along the eaves, up the gable and on the ridge; two rows of round sweets on the roof.
    for s in (1, -1):
        out += tube(0.0055, [[s * (w / 2 + 0.008), top - 0.006, d / 2 + 0.01], [0, pk + 0.004, d / 2 + 0.01]], "b", f="gloss", n=3)
        for i in range(8):
            out += ball(0.0075, s * (w / 2 + 0.011), top - 0.016 - 0.004 * (i % 2), -d / 2 + (i + 0.5) * d / 8, "b", b=0.01, n=5)
        for j in range(3):
            t = 0.24 + j * 0.27
            for i in range(4):
                out += cyl(0.0095, 0.006, s * (w / 2 + 0.004) * (1 - t), top + w * 0.42 * t + 0.003, -d / 2 + (i + 0.5 + 0.0 * j) * d / 4, "c" if (i + j) % 2 else "b", n=7, r=0, e=[0, 0, -s * slope], f="gloss")
        out += box(0.032, 0.04, 0.004, s * 0.06, 0.058, d / 2, WARM, r=0.002, g="glow") + sum((box(q[0], q[1], 0.006, s * 0.06 + q[2], 0.056 + q[3], d / 2 + 0.001, "b", r=0) for q in ((0.04, 0.005, 0, -0.002), (0.04, 0.005, 0, 0.04), (0.004, 0.044, 0, 0), (0.005, 0.044, 0.018, 0), (0.005, 0.044, -0.018, 0), (0.036, 0.004, 0, 0.019))), [])
        out += cyl(0.007, 0.05, s * 0.034, 0.012, d / 2 + 0.03, "c", n=7, f="gloss") + ball(0.011, s * 0.034, 0.055, d / 2 + 0.03, "b", n=7)
    out += box(0.044, 0.072, 0.005, 0, 0.012, d / 2, "c", r=0.002, f="gloss") + ringt(0.024, 0.0035, 0, 0.084, d / 2 + 0.003, "b", n=14, arc=180) + ball(0.0035, 0.013, 0.045, d / 2 + 0.006, "b", n=5) + ball(0.013, 0, pk - 0.052, d / 2 - 0.004, "b", n=10)
    for i in range(9):
        out += ball(0.0085, 0, pk - 0.001, -d / 2 + i * d / 8, "b", n=6)
    out += box(0.034, 0.07, 0.034, 0.055, pk - 0.055, -0.03, "a", r=0.002) + box(0.042, 0.012, 0.042, 0.055, pk + 0.012, -0.03, "b", r=0.005)
    for x, z, k in ((-0.145, 0.055, 1), (0.145, 0.04, 1.15), (0.1, 0.12, 0.7)):
        for j in range(3):
            out += cone(0.026 * k * (1 - j * 0.24), 0.036 * k, x, 0.013 + j * 0.02 * k, z, "b", n=7, f="boucle")
    return out + halo(0.2, 0, 0.06, d / 2 + 0.02)


S.add("gingerbread", "Gingerbread house", "holiday", "small", [0.38, 0.27, 0.36], "hol-ginger", ginger(), tap="lamp", light={"y": 0.1, "r": 0})


def mug(x, z, c="c", ry=0, y=0.0):
    return move(lathe([[0, 0], [0.03, 0], [0.034, 0.005], [0.036, 0.07], [0.033, 0.07], [0.031, 0.056], [0, 0.056]], c, 14, f="gloss") + ringt(0.018, 0.005, 0.043, 0.036, 0, c, n=12, f="gloss") + cyl(0.031, 0.003, 0, 0.054, 0, "#6b4028", n=12, r=0.001) + ball(0.011, 0.008, 0.055, 0.006, "#fffaf2", b=0.007, n=7) + ball(0.01, -0.011, 0.055, 0.002, "#fffaf2", b=0.007, n=7) + ball(0.009, 0, 0.055, -0.013, "#fffaf2", b=0.006, n=7), x, y, z, ry)


# a tray, b jars, c mugs, d metal
colors("hol-cocoa", classic=["#8a5a36", "#f7f1e6", "#b02a33", GOLD], winter=["#e7e5e2", "#f7f9fb", "#aebccb", CHROME], blush=["#d2ab7c", "#fbf1ea", "#ecbdb6", ROSE], natural=["#b18150", "#f3ead9", "#6f8f62", BRONZE])
S.add("cocoa", "Cocoa station", "holiday", "small", [0.54, 0.3, 0.32], "hol-cocoa", box(0.52, 0.016, 0.3, 0, 0, 0, "a", r=0.007, f="woodx") + sum((box(0.012, 0.03, 0.3, s * 0.254, 0.004, 0, "a", r=0.005, f="woodz") for s in (1, -1)), [])
      + lathe([[0, 0.016], [0.05, 0.016], [0.062, 0.05], [0.058, 0.12], [0.036, 0.165], [0.038, 0.18], [0.03, 0.18], [0, 0.17]], "b", 18, p=(-0.16, 0, -0.05), f="gloss") + lathe([[0, 0.178], [0.036, 0.178], [0.03, 0.194], [0.008, 0.2], [0.01, 0.216], [0, 0.22]], "d", 14, p=(-0.16, 0, -0.05), f="metal") + tube(0.006, [[-0.21, 0.14, -0.05], [-0.255, 0.13, -0.05], [-0.25, 0.06, -0.05], [-0.216, 0.05, -0.05]], "b", f="gloss") + tube(0.007, [[-0.11, 0.09, -0.05], [-0.07, 0.12, -0.05], [-0.05, 0.16, -0.05]], "b", f="gloss")
      + P("cyl", [0.046, 0.12], [0.02, 0.016, -0.07], "#e9f2f4", n=16, g="glass") + swag([[0.02, 0.03, -0.07], [0.02, 0.11, -0.07]], 0.03, 0, 0, 40, "#fffaf2", "berry", r=0.0145) + cyl(0.047, 0.018, 0.02, 0.136, -0.07, "d", n=16, r=0.004, f="metal") + ball(0.01, 0.02, 0.153, -0.07, "d", n=8, f="metal")
      + P("cyl", [0.034, 0.1], [0.125, 0.016, -0.08], "#e9f2f4", n=14, g="glass") + sum((tube(0.0055, [[0.125 + a, 0.022, -0.08 + b], [0.125 + a * 1.6, 0.15, -0.08 + b * 1.5], [0.125 + a * 1.6 + 0.012, 0.172, -0.08 + b * 1.5], [0.125 + a * 1.6 + 0.028, 0.158, -0.08 + b * 1.5]], q) for a, b, q in ((0.012, 0.006, "c"), (-0.012, 0.004, "#fffaf2"), (0, -0.014, "c"))), [])
      + mug(-0.045, 0.075, ry=-20, y=0.016) + mug(0.075, 0.07, ry=25, y=0.016) + mug(0.185, 0.03, ry=60, y=0.016), tap="steam")


# a coat, b trousers and hat, c hair and boots, d gold
colors("hol-cracker", classic=["#a92a34", "#2f5f45", BLACK, GOLD], winter=["#8fa9c4", "#eef1f4", "#55504f", CHROME], blush=["#ecbdb6", "#7d977f", "#6b4429", ROSE], forest=["#27466f", "#8e2130", BLACK, GOLD], natural=["#cba67c", "#f3ead9", "#6b4429", BRONZE])


def cracker():
    skin = "#eec7a3"
    out = lathe([[0, 0], [0.075, 0], [0.078, 0.012], [0.066, 0.02], [0.062, 0.034], [0, 0.034]], "d", 20, f="metal")
    for s in (1, -1):
        out += cyl(0.02, 0.075, s * 0.024, 0.034, 0, "c", top=0.018, n=10, f="gloss") + ball(0.021, s * 0.024, 0.03, 0.012, "c", b=0.012, d=0.03, n=9, f="gloss") + cyl(0.0205, 0.075, s * 0.024, 0.105, 0, "b", n=10, f="gloss")
        out += cyl(0.0145, 0.1, s * 0.064, 0.196, 0, "a", top=0.017, n=10, e=[0, 0, s * 7], f="gloss") + ball(0.014, s * 0.071, 0.172, 0.0, skin, n=8) + cyl(0.0175, 0.016, s * 0.069, 0.2, 0, "d", n=10, r=0.003, f="metal", e=[0, 0, s * 7])
        out += ball(0.023, s * 0.055, 0.286, 0, "d", b=0.009, n=10, f="metal") + ball(0.0035, s * 0.0125, 0.349, 0.031, BLACK, n=6) + box(0.013, 0.003, 0.004, s * 0.0125, 0.363, 0.031, "c", r=0.001, e=[0, 0, s * 8])
    out += lathe([[0, 0.172], [0.056, 0.172], [0.05, 0.2], [0.044, 0.23], [0.052, 0.27], [0.05, 0.294], [0.02, 0.306], [0, 0.306]], "a", 18, f="gloss") + cyl(0.0465, 0.014, 0, 0.222, 0, "d", n=18, r=0.003, f="metal") + sum((ball(0.005, s * 0.018, 0.238 + i * 0.018, 0.047, "d", n=6, f="metal") for s in (1, -1) for i in range(3)), [])
    out += cyl(0.034, 0.07, 0, 0.306, 0, skin, n=16, r=0.012) + ball(0.006, 0, 0.34, 0.034, skin, n=7) + ball(0.036, 0, 0.29, 0.006, "c", b=0.022, d=0.034, n=12, f="boucle") + ribbon(0.009, [[-0.018, 0.336, 0.034], [0, 0.332, 0.038], [0.018, 0.336, 0.034]], "c", tip=1, n=5)
    out += cyl(0.037, 0.062, 0, 0.37, 0, "b", top=0.043, n=18, r=0.004, f="gloss") + cyl(0.0385, 0.01, 0, 0.37, 0, "d", n=18, r=0.002, f="metal") + cyl(0.0445, 0.008, 0, 0.428, 0, "d", n=18, r=0.002, f="metal") + ball(0.011, 0, 0.402, 0.041, "d", b=0.013, d=0.004, n=8, f="metal") + bloom(0.022, 0, 0.434, 0, "a", H=0.05, n=9, el=[88, 60])
    out += cyl(0.0035, 0.29, 0.09, 0.034, 0.03, "d", n=6, f="metal") + move(star(0, 0, 0, 0.018), 0.09, 0.334, 0.03)
    return out


S.add("cracker", "Toy guard", "holiday", "small", [0.2, 0.49, 0.17], "hol-cracker", cracker(), tap="wobble")

colors("hol-star", white=["#fbf6ec", GOLD, "#f3ead9", GOLD], red=["#c8333f", GOLD, "#8e2130", GOLD], blush=["#f0c9c0", ROSE, "#fbf1ea", ROSE], silver=["#e4e9ee", CHROME, "#aebccb", CHROME], gold=["#e6c77f", GOLD, "#fbf6ec", GOLD], navy=["#27466f", GOLD, "#f3ead9", GOLD])


def paperstar(x, y, z, r, c="a", n=1):
    """A round star of paper cones."""
    out = ball(r * 0.36, x, y - r * 0.36, z, "#ffd9a0", n=10, g="glow")
    m = 18
    for i in range(m):
        q = 1 - (i + 0.5) / m * 2
        a = i * 2.39996
        s = math.sqrt(1 - q * q)
        dx, dy, dz = math.sin(a) * s, q, math.cos(a) * s
        L = r * 0.76
        out += cone(r * 0.26, L, x + dx * r * 0.62, y - L / 2 + dy * r * 0.62, z + dz * r * 0.62, c, n=4, e=[math.degrees(math.acos(max(-1, min(1, dy)))), math.degrees(math.atan2(dx, dz)), 0], f="linen")
    return out


S.add("paper-star", "Paper star", "holiday", "hang", [0.62, 0.95, 0.62], "hol-star", cyl(0.003, 0.4, 0, -0.38, 0, "b", n=5, f="metal") + paperstar(0, -0.64, 0, 0.3) + halo(0.62, 0, -0.64, 0.3), tap="lamp", light={"y": -0.64, "r": 2.6})
S.add("paper-stars", "Three paper stars", "holiday", "hang", [1.1, 1.05, 0.6], "hol-star", sum((cyl(0.003, h, x, -h, z, "b", n=5, f="metal") + paperstar(x, -h - r * 0.9, z, r, c) for x, z, h, r, c in ((-0.33, 0, 0.42, 0.19, "a"), (0.08, 0.1, 0.72, 0.23, "c"), (0.4, -0.06, 0.26, 0.15, "a"))), []) + halo(0.7, 0, -0.65, 0.35), tap="lamp", light={"y": -0.7, "r": 2.6})

# a base, b houses or snow, c roofs and trees, d metal
colors("hol-snow", classic=["#8a5a36", "#fffaf2", "#2f5f45", GOLD], winter=["#e7e5e2", "#fdfdfb", "#aebccb", CHROME], blush=["#e2b09a", "#fff6f1", "#7d977f", ROSE], forest=["#1c2f4f", "#fffaf2", "#2a5540", GOLD])
S.add("globe", "Snow globe", "holiday", "small", [0.22, 0.27, 0.22], "hol-snow", cyl(0.1, 0.022, 0, 0, 0, "a", n=28, r=0.008, f="woodx") + cyl(0.088, 0.04, 0, 0.02, 0, "a", top=0.08, n=28, r=0.006, f="woodx") + cyl(0.08, 0.008, 0, 0.056, 0, "d", n=24, r=0.003, f="metal") + ball(0.074, 0, 0.052, 0, "b", b=0.024, n=18, f="boucle") + P("fir", [0.032, 0.085, 5, 0.9], [-0.026, 0.09, -0.012], "c", n=26, c2="white") + P("fir", [0.024, 0.06, 5, 0.9], [0.036, 0.09, -0.025], "c", n=20, c2="white") + move(roofed(0, 0, 0.034, 0.026, 0.03, "b", "a"), 0.016, 0.092, 0.02) + box(0.008, 0.012, 0.003, 0.016, 0.096, 0.035, WARM, r=0, g="glow")
      + sum((ball(0.0028, 0.07 * math.sin(i * 2.4) * (0.3 + 0.5 * ((i * 7) % 5) / 5), 0.13 + (i * 37 % 100) / 1000, 0.07 * math.cos(i * 2.4) * (0.3 + 0.5 * ((i * 7) % 5) / 5), "b", n=4) for i in range(16)), []) + P("ball", [0.096, 0.094, 0.096], [0, 0.062, 0], "#e9f4fa", n=22, g="glass"), tap="pop", light={"y": 0.1, "r": 0})


def village():
    out = []
    for x, z, w, h, d in ((-0.21, 0, 0.1, 0.12, 0.09), (-0.09, 0.02, 0.09, 0.085, 0.085), (0.03, -0.005, 0.1, 0.17, 0.09), (0.15, 0.02, 0.105, 0.095, 0.085)):
        out += roofed(x, z, w, h, d, "b", "b")
        for r in range(2 if h > 0.1 else 1):
            for s in (-1, 1):
                out += box(0.018, 0.028, 0.003, x + s * 0.024, 0.045 + r * 0.055 + (0 if h > 0.1 else -0.002), z + d / 2, WARM, r=0.001, g="glow")
        out += P("flat", [0.022, 0.04, 0.003], [x, 0.02, z + d / 2 + 0.0], WARM, shape="arch", n=4, g="glow")
    for x, z, k in ((-0.275, 0.03, 1), (0.235, 0.03, 1.2), (0.09, 0.055, 0.7), (-0.15, 0.06, 0.6)):
        out += cone(0.03 * k, 0.11 * k, x, 0, z, "c", n=10, f="boucle")
    return out + halo(0.4, 0, 0.07, 0.08, b=0.16)


S.add("village", "Snowy village", "holiday", "small", [0.6, 0.23, 0.16], "hol-snow", village(), tap="lamp", light={"y": 0.1, "r": 0})


def deer(x, z, k, ry, c="d", f="metal"):
    p = ball(0.058, -0.002, 0.108, 0, c, b=0.033, d=0.03, n=14, f=f) + ball(0.034, 0.03, 0.118, 0, c, b=0.036, d=0.028, n=12, f=f) + ribbon(0.03, [[0.036, 0.15, 0], [0.056, 0.185, 0], [0.066, 0.222, 0]], c, th=0.026, n=5, a=1, b=0.7, f=f) + ball(0.026, 0.083, 0.212, 0, c, b=0.012, d=0.012, n=9, f=f, e=[0, 0, -18]) + ball(0.008, -0.05, 0.142, 0, c, b=0.013, n=6, f=f)
    for s in (1, -1):
        for a, b in ((0.034, 0.05), (-0.034, -0.044)):
            p += tube(0.006, [[a, 0.14, s * 0.014], [b, 0.07, s * 0.018], [a * 1.05, 0, s * 0.018]], c, n=4, f=f)
        p += tube(0.0028, [[0.066, 0.225, s * 0.006], [0.056, 0.262, s * 0.026], [0.066, 0.3, s * 0.034], [0.09, 0.325, s * 0.028]], c, f=f) + tube(0.0024, [[0.057, 0.26, s * 0.026], [0.084, 0.275, s * 0.03]], c, f=f, n=3) + tube(0.0024, [[0.064, 0.294, s * 0.034], [0.044, 0.322, s * 0.042]], c, f=f, n=3) + flat("leaf", 0.012, 0.022, 0.004, 0.06, 0.222, s * 0.02, c, n=2, e=[90, 0, 0], f=f)
    return move(p, x, 0, z, ry, k)


S.add("deer", "Brass deer", "holiday", "small", [0.42, 0.34, 0.16], "hol-xmas", deer(-0.1, 0, 1.0, 8) + deer(0.11, 0.02, 0.8, 172), tap="wobble")
S.add("cone-trees", "Velvet trees", "holiday", "small", [0.38, 0.46, 0.18], "hol-xmas", sum((cyl(0.034, 0.012, x, 0, z, "d", n=14, r=0.003, f="metal") + cyl(0.005, 0.05, x, 0.01, z, "d", n=6, f="metal") + cone(a, h, x, 0.05, z, c, n=18, f="velvet") + ball(0.009, x, 0.045 + h, z, "d", n=8, f="metal") for x, z, a, h, c in ((-0.12, 0.0, 0.056, 0.28, "a"), (0.0, -0.025, 0.066, 0.39, "c"), (0.12, 0.02, 0.05, 0.21, "b"))), []), tap="wobble")


# a cloth, b piping or ribbon, c fringe
colors("hol-cloth", tartan=["#8e2130", "#2f5f45", "#f3ead9"], green=["#2a5540", "#8e2130", "#f3ead9"], winter=["#c9d3dc", "#f7f9fb", "#fdfdfb"], blush=["#ecbdb6", "#c98f86", "#fbf1ea"], navy=["#1f3a5c", GOLD, "#f3ead9"], natural=["#e3d3bc", "#8a5a36", "#fbf5e9"], blue=["#3d6ea5", "#f7f9fb", "#dbe8f0"], rust=["#b5583a", "#e0a34e", "#f1e3cd"], plum=["#5b3a4e", "#c26a35", "#ecdcc0"], spring=["#dfe6cf", "#f0b7c3", "#fffaf2"], butter=["#f5e2a0", "#8fb078", "#fffaf2"], red=["#c8333f", GOLD, "#f5e6d8"], black=["#2b2828", "#c26a35", "#e7e5e2"], magenta=["#a3254f", "#f0a02e", GOLD], gold=["#e6cf98", GOLD, "#fbf6ec"])


def pillow(w, h, th, c, f):
    """A stuffed pillow, leaning back a little."""
    return P("pillow", [w, h, th], [0, -0.004, 0], c, e=[-14, 0, 0], f=f)


S.add("cushion", "Plaid cushion", "holiday", "small", [0.42, 0.42, 0.2], "hol-cloth", pillow(0.42, 0.42, 0.13, "a", "gingham"), tap="wobble")
S.add("cushion-bow", "Bow cushion", "holiday", "small", [0.44, 0.32, 0.2], "hol-cloth", pillow(0.44, 0.3, 0.13, "a", "velvet") + bow(0.19, 0, 0.15, 0.062, "b", tail=0.1), tap="wobble")


def throw(w=1.24, d=0.56):
    out = box(w, 0.03, d, 0, 0, 0, "a", r=0.013, f="gingham") + box(w * 0.985, 0.03, d * 0.96, 0.004, 0.024, -0.006, "a", r=0.013, f="gingham")
    for s in (1, -1):
        out += sum((box(0.05, 0.007, 0.011, s * (w / 2 + 0.018), 0.008, -d / 2 + 0.03 + i * (d - 0.06) / 11, "c", r=0) for i in range(12)), [])
    return out


S.add("throw", "Plaid throw", "holiday", "small", [1.32, 0.06, 0.56], "hol-cloth", throw(), tap="wobble")
S.add("bow", "Velvet bow", "holiday", "wall", [0.56, 0.62, 0.14], "hol-cloth", bow(0.54, 0, 0.14, 0.02, "a", tail=0.42, k=0.15), tap="wobble")


def lantern(x, z, w, h, c="a", f="metal", pillar=0.5):
    t = 0.012
    out = box(w, 0.018, w, 0, 0, 0, c, r=0.004, f=f) + box(w, 0.016, w, 0, h * 0.74, 0, c, r=0.004, f=f)
    for a in (1, -1):
        for b in (1, -1):
            out += box(t, h * 0.74, t, a * (w / 2 - t / 2), 0.004, b * (w / 2 - t / 2), c, r=0, f=f)
    out += box(w - 0.02, h * 0.71, w - 0.02, 0, 0.018, 0, "#e9f2f4", r=0, g="glass") + P("cone", [w * 0.62, h * 0.16], [0, h * 0.75, 0], c, n=4, e=[0, 45, 0], f=f) + ringt(w * 0.16, 0.005, 0, h * 0.94, 0, c, n=16, f=f)
    out += cyl(w * 0.21, h * 0.74 * pillar, 0, 0.018, 0, "b", n=16, r=0.006) + flame(0, 0.018 + h * 0.74 * pillar, 0, 1.6, glow=0)
    return move(out, x, 0, z)


S.add("lanterns", "Lanterns", "holiday", "floor", [0.56, 0.62, 0.36], "hol-candle", lantern(-0.12, -0.03, 0.24, 0.6) + lantern(0.15, 0.05, 0.18, 0.4) + halo(0.5, 0, 0.26, 0.17) + swag([[-0.22, 0.02, 0.14], [-0.08, 0.02, 0.16], [0.05, 0.02, 0.17], [0.2, 0.02, 0.16]], 0.02, 0.07, 0.022, 44, "c", "leaf", f="plush"), tap="lamp", light={"y": 0.35, "r": 2})

