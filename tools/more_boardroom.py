"""The boardroom on top of the tower: the long dark table, the city behind it and a screen that is really a window.
Run it alone: python3 tools/more_boardroom.py"""
import math, os
import townkit
from townkit import *
from more_rooms import Room

INK, INK2, BRASS, CREAM, BLUSH, WINE, WALNUT, MARBLE = "#35304f", "#433c62", "#d9ab5e", "#fff4e8", "#f0a9ae", "#5a2a3c", "#7a4836", "#efe5e2"
W, DD, HH, Z = 16.4, 8.2, 4.8, -4.1
TOP, TZ = 0.76, -0.75


def panels(x0, x1, y0=0.0, y1=HH, z=0.0, n=None):
    """A wall in deep ink with raised panels and thin brass lines."""
    w = x1 - x0; m = (x0 + x1) / 2; n = n or max(1, round(w / 1.15)); s = w / n
    p = [B(w, y1 - y0, 0.2, m, y0, z - 0.1, INK)]
    if y1 - y0 > 2: p += [q for i in range(n) for q in (B(s - 0.2, y1 - y0 - 1.0, 0.03, x0 + (i + 0.5) * s, y0 + 0.62, z + 0.012, INK2, r=0.01), B(s - 0.36, 0.015, 0.012, x0 + (i + 0.5) * s, y1 - 0.5, z + 0.03, BRASS), B(s - 0.36, 0.015, 0.012, x0 + (i + 0.5) * s, y0 + 0.74, z + 0.03, BRASS))]
    return p


def chair(c, boss=False):
    """A round velvet chair on a brass foot. It turns, so it is made around its own middle."""
    k = 1.14 if boss else 1.0; h = 0.78 if boss else 0.46
    p = [C(0.27 * k, 0.03, 0, 0, 0, BRASS, n=20), C(0.03, 0.36, 0, 0.02, 0, BRASS, n=8), C(0.3 * k, 0.13, 0, 0.36, 0, c, n=22, f="velvet")]
    p += [B(0.6 * k, h, 0.13, 0, 0.44, -0.27 * k, c, r=0.06, f="velvet"), *[B(0.12, 0.24, 0.42 * k, s * 0.3 * k, 0.42, -0.08, c, r=0.055, f="velvet") for s in (-1, 1)]]
    if boss: p += [T(0.018, [[-0.3, 1.0, -0.23], [-0.31, 1.24, -0.27], [0, 1.36, -0.29], [0.31, 1.24, -0.27], [0.3, 1.0, -0.23]], BRASS, n=5), *[S(0.02, 0.02, 0.012, x * 0.14, 0.72 + y * 0.17, -0.225, BRASS, n=6) for x in (-1, 0, 1) for y in (0, 1, 2)]]
    return p


def table():
    """Seven meters of dark cherry with a brass edge, on two brass drums."""
    p = [B(6.9, 0.07, 1.62, 0, TOP - 0.08, TZ, "#4a2330", r=0.03, f="gloss"), B(6.94, 0.022, 1.66, 0, TOP - 0.055, TZ, BRASS, r=0.01), B(5.6, 0.004, 0.5, 0, TOP - 0.01, TZ, "#65303f", f="gloss")]
    for x in (-2.1, 2.1): p += [C(0.46, 0.64, x, 0.02, TZ, "#3a1c28", n=26, f="fluted"), C(0.54, 0.05, x, 0, TZ, BRASS, n=26), C(0.52, 0.04, x, 0.64, TZ, BRASS, n=26)]
    return p


def setting(c, k):
    """What lies in front of a chair: a pad with a pencil, and a glass or a cup."""
    p = [B(0.27, 0.014, 0.2, 0, 0, 0, c, r=0.004), B(0.24, 0.006, 0.17, 0, 0.013, 0, CREAM), part("cap", [0.008, 0.17], [0.17, 0.008, 0.02], BRASS, n=6, e=[90, 20, 0])]
    return p + ([C(0.036, 0.085, -0.24, 0, -0.02, CREAM, top=0.042, n=14), O(0.024, 0.007, -0.287, 0.044, -0.02, CREAM, n=10), C(0.036, 0.004, -0.24, 0.078, -0.02, "#7a4a3a", n=12)] if k else [C(0.03, 0.11, -0.24, 0, -0.02, "#dff2f7", top=0.038, n=14, g="glass"), C(0.028, 0.06, -0.24, 0.005, -0.02, "#ffb3bd", top=0.031, n=12)])


def lamp():
    """Three brass hoops of light over the table."""
    p = []
    for x, y, r in ((-1.9, 0.0, 0.62), (0, -0.16, 0.8), (1.9, 0.0, 0.62)):
        p += [O(r, 0.032, x, y, 0, BRASS, n=40, e=[90, 0, 0]), O(r - 0.035, 0.018, x, y - 0.012, 0, "#ffe9bd", n=40, e=[90, 0, 0], g="glow")] + [B(0.012, HH - 3.55 - y, 0.012, x + s * r * 0.86, y, 0, BRASS) for s in (-1, 1)]
    return p


def shelf():
    """A tall brass shelf for what the company has made."""
    p = [B(0.035, 3.1, 0.035, sx * 0.78, 0, sz * 0.2, BRASS) for sx in (-1, 1) for sz in (-1, 1)] + [B(1.62, 0.045, 0.46, 0, y, 0, "#4a2330", r=0.01, f="gloss") for y in (0.1, 0.85, 1.6, 2.35, 3.08)]
    return p + [B(1.56, 0.012, 0.012, 0, y - 0.012, 0.22, "#ffe3ae", g="glow") for y in (0.85, 1.6, 2.35, 3.08)]


def city_plant():
    return [C(0.3, 0.62, 0, 0, 0, BRASS, top=0.36, n=22, f="fluted"), C(0.33, 0.02, 0, 0.6, 0, "#5d4034", n=18)] + [q for i in range(11) for q in ((lambda a, u, l: [T(0.012, [[0, 0.58, 0], [math.sin(a) * l * 0.35, 0.8 + u * 0.5, math.cos(a) * l * 0.35], [math.sin(a) * l * 0.62, 0.86 + u * 0.72, math.cos(a) * l * 0.62]], "#4c8558", n=3), S(0.12, 0.02, 0.29, math.sin(a) * l * 0.86, 0.84 + u * 0.8, math.cos(a) * l * 0.86, ("#5f9a63", "#7fb77a", "#4c8558")[i % 3], n=9, e=[8, math.degrees(a), 0], g="sway")])(i * 2.4, 0.3 + (i % 4) * 0.26, 0.42 + (i % 3) * 0.12))]


def boardroom():
    q = Room(); w2 = 4.0; n0, n1, ny0, ny1 = 4.75, 7.55, 0.95, 3.05
    # the back wall: a door, the shelf, a window as wide as the table, and the screen
    q.quiet(panels(-W / 2, -w2, n=4) + panels(w2, n0, n=1) + panels(n1, W / 2, n=1) + panels(n0, n1, 0, ny0) + panels(n0, n1, ny1, HH) + panels(-w2, w2, 4.25, HH), at=(0, 0, Z))
    q.quiet([B(8.0, 0.32, 0.34, 0, 0, 0, "#4a2330", r=0.01, f="gloss"), B(8.0, 0.02, 0.36, 0, 0.31, 0, BRASS)] + [B(0.07, 4.0, 0.12, -w2 + i * 8 / 3, 0.3, 0, BRASS) for i in range(4)] + [B(8.0, 0.07, 0.12, 0, 4.2, 0, BRASS)], at=(0, 0, Z))
    # curtains, tied with brass
    for s in (-1, 1): q.quiet([part("lathe", [12], [s * 3.78 + i * s * -0.1, 0.02, 0], WINE, pts=[[0.07, 0], [0.075, 1.4], [0.06, 1.5], [0.08, 1.6], [0.085, 4.2]], f="velvet") for i in range(3)] + [C(0.16, 0.05, s * 3.68, 1.48, 0, BRASS, n=14, sc=[1.3, 1, 0.8])], at=(0, 0, Z + 0.28), id="curtain" + ("L" if s < 0 else "R"))
    for s in (-1, 1): q.quiet([{**p, "p": [p.get("p", [0, 0, 0])[2] * s * -1, p.get("p", [0, 0, 0])[1], p.get("p", [0, 0, 0])[0]], "d": [p["d"][2], p["d"][1], p["d"][0]]} for p in panels(-DD / 2, 8)], at=(s * W / 2, 0, 0))
    q.quiet([B(W, 0.12, 0.03, 0, 0, 0.02, "#2a2540")], at=(0, 0, Z))
    # a rug, so the table stands on something soft
    q.quiet([B(8.4, 0.014, 3.9, 0, 0, 0, "#5b4a78", r=0.006, f="plush"), B(8.1, 0.016, 3.6, 0, 0, 0, "#6d5a8c", r=0.006, f="plush"), B(7.9, 0.018, 3.4, 0, 0, 0, "#5b4a78", r=0.006, f="plush")], at=(0, 0, -1.1))
    q.put(table(), at=(0, 0), id="table", block=False); q.wall(6.9, 1.5, 0, TZ)
    q.quiet([C(0.36, 0.022, 0, 0, 0, BRASS, n=40, f="metal"), C(0.33, 0.012, 0, 0.018, 0, CREAM, n=40), O(0.335, 0.008, 0, 0.03, 0, BRASS, n=40, e=[90, 0, 0])], at=(0, TOP - 0.006, TZ + 0.12), id="plate")
    cols = ("#c9667a", "#3f8f8a", "#e0a24c", "#8a78c8")
    for i, x in enumerate((-2.75, -1.42, 1.42, 2.75)):
        q.quiet(chair(BLUSH if i in (1, 2) else "#d98f9c"), at=(x, 0, -2.0), id=f"chair{i}", ry=(3 - i * 2) * 5); q.quiet(setting(cols[i], i % 2), at=(x, TOP - 0.006, TZ - 0.5)); q.wall(0.6, 0.55, x, -2.0)
    q.quiet(chair("#b8354f", True), at=(0, 0, -2.05), id="bosschair"); q.wall(0.66, 0.6, 0, -2.05)
    q.quiet(lamp(), at=(0, 3.55, TZ), id="rings")
    # door, shelf, plants
    q.quiet([B(1.34, 2.62, 0.1, 0, 0, 0, BRASS, r=0.01), B(1.16, 2.5, 0.12, 0, 0, 0.02, WINE, f="velvet")] + [S(0.024, 0.024, 0.014, x * 0.29, 0.35 + y * 0.45, 0.085, BRASS, n=6) for x in (-1, 0, 1) for y in range(5)] + [B(0.035, 0.7, 0.05, 0.44, 0.85, 0.11, BRASS, r=0.01), B(0.5, 0.17, 0.02, 0, 2.74, 0.02, "#fff0c0", g="glow", r=0.01), F("arch", 0.09, 0.12, 0.01, 0, 2.825, 0.035, WINE)], at=(-7.25, 0, Z + 0.04))
    q.quiet(shelf(), at=(-5.3, 0, Z + 0.32), id="shelf"); q.wall(1.7, 0.6, -5.3, Z + 0.32)
    for x, z in ((-7.6, 2.5), (4.35, Z + 0.55), (7.65, 2.4)): q.put(city_plant(), at=(x, z), k=1 if z > 0 else 0.86, block=[0.6, 0.6], shadow=False)
    # the frame of the screen
    q.quiet([B(n1 - n0 + 0.24, 0.1, 0.12, (n0 + n1) / 2, y, 0.03, BRASS, r=0.01) for y in (ny0 - 0.09, ny1)] + [B(0.1, ny1 - ny0 + 0.1, 0.12, x, ny0 - 0.04, 0.03, BRASS, r=0.01) for x in (n0 - 0.06, n1 + 0.06)] + [B(1.9, 0.07, 0.34, (n0 + n1) / 2, 0.55, 0.16, "#4a2330", r=0.02, f="gloss")], at=(0, 0, Z))
    # the globe on its own feet, near the front so she can walk up to it
    q.put([T(0.024, [[math.sin(a) * 0.36, 0, math.cos(a) * 0.36], [math.sin(a) * 0.12, 0.26, math.cos(a) * 0.12], [0, 0.34, 0]], BRASS, n=5) for a in (0.5, 2.6, 4.7)] + [C(0.03, 0.14, 0, 0.32, 0, BRASS, n=10), O(0.6, 0.02, 0, 1.08, 0, BRASS, n=44, arc=180, e=[0, 0, -113]), S(0.035, 0.035, 0.035, -0.235, 1.6, 0, BRASS, n=9), S(0.035, 0.035, 0.035, 0.235, 0.49, 0, BRASS, n=9)], at=(-5.0, 0.7), id="globe", block=[0.9, 0.9])
    # Things to tap
    q.tap("work", "Get to work", (0.74, 0.3, TZ + 0.25), (1.5, 0.7, 1.0), icon="bz-work", stand=[0, 0.55], face=180)
    q.tap("out", "Office", (-7.25, 0, Z + 0.1), (1.3, 2.5, 0.4), icon="door", stand=[-7.25, Z + 0.75], face=180)
    q.tap("globe", "Globe", (-5.0, 0, 0.7), (1.2, 1.8, 1.2), icon="bz-globe", stand=[-4.1, 1.3], face=235)
    q.tap("screen", "Screen", ((n0 + n1) / 2, ny0, Z + 0.05), (n1 - n0, ny1 - ny0, 0.2), icon="bz-screen", stand=[(n0 + n1) / 2, Z + 1.3], face=180)
    q.tap("shelf", "Our products", (-5.3, 0.1, Z + 0.3), (1.6, 3.0, 0.5), icon="bz-product", stand=[-5.3, Z + 1.1], face=180)
    q.sit("bosschair", (0, 0.49, -2.0), 0, stand=[-0.72, -2.75], icon="bz-chair", label="Boss chair")
    return {"id": "boardroom", "name": "Boardroom", "icon": "bz-chair", "kind": "room", "area": [-7.95, -3.7, 7.95, 3.1], "room": {"w": W, "d": DD, "h": HH, "wall": INK, "floor": MARBLE, "bare": True},
            "ground": [{"r": [-W / 2, -DD / 2, W / 2, 8], "c": MARBLE, "c2": "#d9ccd0", "pat": "marble"}], "view": {"tall": 5.0, "wide": 4.6, "y": 1.6}, "arrive": {"start": {"at": [-6.6, -2.7], "face": 60}, "table": {"at": [0, 0.7], "face": 180}}, "props": q.props, "taps": q.taps, "lamps": [{"at": [x, 3.2, -0.6], "col": "#ffd9a0", "always": True, "r": 4.6} for x in (-2.6, 2.6)] + [{"at": [-6.4, 2.9, -2.6], "col": "#ffcf9a", "always": True, "r": 3.4}, {"at": [6.2, 2.9, -2.4], "col": "#ffcf9a", "always": True, "r": 3.4}]}


if __name__ == "__main__":
    keep = townkit.BASIC; townkit.BASIC = keep + ("bz-work", "bz-globe", "bz-screen", "bz-product", "bz-chair")
    save(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../src/data/places/boardroom.json"), boardroom())
    townkit.BASIC = keep
