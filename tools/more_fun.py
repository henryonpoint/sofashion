"""The movie theater, its big screen, the bowling lanes and the karaoke room. Run from the project folder: python3 tools/more_fun.py"""
import math, sys
sys.path.insert(0, "tools")
from townkit import B, C, D, F, H, K, L, O, S, T, bulbs, move, prop, sag, save

GOLD, BRASS, VEL, DEEP, CREAM, TEAL, INK = "#e9bd62", "#c9963f", "#c4304f", "#8f1c3a", "#fff3df", "#17545a", "#2a1a2f"


def velvet(x0, x1, y0, y1, z, c, folds=5, amp=0.05, tie=None, f="velvet"):
    """A hanging curtain with folds. `tie` = (height, x): held together there."""
    rows = [y1, y1 - 0.05] + ([tie[0] + 0.5, tie[0] + 0.16, tie[0], tie[0] - 0.14, tie[0] - 0.45] if tie else [(y0 + y1) / 2]) + [y0]
    n = folds * 4 + 1; pts = []
    for y in rows:
        for i in range(n):
            t = i / (n - 1); x = x0 + (x1 - x0) * t; a = amp
            if tie:
                k = max(0.0, 1 - abs(y - tie[0]) / 0.75) ** 1.4 if y >= tie[0] else max(0.0, 1 - (tie[0] - y) / 1.5) ** 0.8; x += (tie[1] + (t - 0.5) * 0.16 - x) * k; a = amp * (1 - 0.35 * k)
            pts.append([x, y, z + math.sin(t * folds * 2 * math.pi) * a])
    return {"s": "cloth", "d": [0.012], "c": c, "n": n, "pts": pts, "f": f}


def fan_light(x, y, z, k=1.0, c="#ffe2a8"):
    """A shell of light on the wall."""
    q = [K(0.05, 0.1, 0, -0.16, 0.05, BRASS, n=8), S(0.05, 0.05, 0.04, 0, -0.04, 0.05, GOLD, n=8)]
    q += [B(0.036, 0.3 - abs(i) * 0.03, 0.02, math.sin(i * 0.3) * 0.02, 0, 0.05, c, r=0.01, g="glow", e=[0, 0, -i * 17]) for i in range(-3, 4)] + [H(0.62, 0, 0.16, 0.09, "#8a5a20")]
    return move(q, x, y, z, k)


def out_door(x, z, c, glass="#ffe7ae", light=GOLD):
    return prop([B(1.3, 2.36, 0.1, 0, 0, 0, light, f="metal"), B(1.12, 2.26, 0.12, 0, 0, 0.02, c, f="gloss"), {"s": "arch", "d": [0.7, 1.3, 0.03], "p": [0, 0.8, 0.09], "c": glass, "g": "pane"}, *[B(0.025, 1.24, 0.02, i * 0.17, 0.8, 0.11, light) for i in (-1, 0, 1)], B(0.62, 0.36, 0.03, 0, 0.24, 0.085, light, r=0.02), B(0.52, 0.26, 0.03, 0, 0.29, 0.095, c, r=0.02), C(0.022, 0.3, -0.44, 0.9, 0.13, light, n=8)], at=(x, z), block=False, shadow=False)


# ---------------------------------------------------------------- the lobby
def cinema():
    props, taps = [], []; Z = -3.3; add = lambda parts, **k: props.append(prop(parts, **k)); flat = dict(at=(0, 0), block=False, shadow=False)
    lamps = [{"at": [0.5, 2.7, -1.9], "r": 3.6, "col": "#ffd08a", "always": True}, {"at": [-3.8, 2.3, -1.2], "r": 3.0, "col": "#ffc46a", "always": True}, {"at": [2.9, 2.4, -1.9], "r": 3.0, "col": "#ffcf9a", "always": True}, {"at": [5.2, 2.6, -0.9], "r": 3.2, "col": "#ff9fb4", "always": True}, {"at": [-5.3, 2.1, 1.0], "r": 2.8, "col": "#ffd9a0", "always": True}, {"at": [1.6, 3.0, 1.3], "r": 3.4, "col": "#ffdca8", "always": True}]
    # wainscot, brass lines, a stepped cornice and tall pilasters with light behind them
    wall = [B(12.6, 0.86, 0.06, 0, 0, Z + 0.03, "#0f3f46", f="gloss"), B(12.6, 0.04, 0.08, 0, 0.86, Z + 0.04, GOLD, f="metal"), B(12.6, 0.09, 0.08, 0, 0, Z + 0.05, GOLD, f="metal"), B(12.6, 0.2, 0.12, 0, 3.9, Z + 0.06, GOLD, f="metal"), B(12.6, 0.1, 0.2, 0, 3.78, Z + 0.1, CREAM), B(12.6, 0.06, 0.06, 0, 3.7, Z + 0.06, "#ffe2a8", g="glow")]
    for x in (-6.2, -2.43, 1.41, 4.42, 6.2): wall += [B(0.2, 3.7, 0.09, x, 0, Z + 0.045, CREAM, f="fluted"), B(0.28, 0.16, 0.14, x, 3.56, Z + 0.07, GOLD, f="metal"), B(0.28, 0.12, 0.14, x, 0, Z + 0.07, GOLD, f="metal")]
    for sx in (-1, 1): wall += [B(0.05, 0.86, 6.2, sx * 6.27, 0, -0.1, "#0f3f46", r=0), B(0.07, 0.04, 6.2, sx * 6.26, 0.86, -0.1, GOLD, r=0), B(0.08, 0.2, 6.2, sx * 6.25, 3.9, -0.1, GOLD, r=0)] + [q for z in (-1.7, 1.9) for q in move(fan_light(0, 0, 0), sx * 6.24, 2.1, z, 1.1, ry=-sx * 90)]
    add(wall, **flat)
    # a star of brass laid into the floor, and the red runner to the big door
    sun = [C(1.5, 0.006, 0, 0, 0, "#0f3f46", n=40), O(1.5, 0.018, 0, 0.004, 0, GOLD, n=48, e=[90, 0, 0]), C(0.3, 0.01, 0, 0, 0, GOLD, n=24)] + [F("tri", 0.22, 1.1, 0.008, math.sin(a) * 0.86, 0.008, math.cos(a) * 0.86, GOLD if i % 2 else CREAM, n=1, e=[-90, math.degrees(a) + 180, 0]) for i in range(16) for a in [i * math.pi / 8]]
    add(sun, at=(2.35, 1.15), block=False, shadow=False)
    add([B(1.5, 0.012, 5.1, 0, 0, 0, VEL, f="velvet", r=0), *[B(0.05, 0.016, 5.1, sx * 0.68, 0, 0, GOLD, r=0) for sx in (-1, 1)]], at=(0.5, -0.45), block=False, shadow=False)
    # the big door to the screen: stepped arches, velvet held back, a sunburst over it
    gate = [B(2.0, 2.86, 0.12, 0, 0, 0, GOLD, f="metal"), B(1.76, 2.74, 0.16, 0, 0, 0.02, TEAL, f="gloss"), B(1.56, 2.6, 0.18, 0, 0, 0.03, GOLD, f="metal"), B(1.42, 2.5, 0.19, 0, 0, 0.035, "#3a0f24"), B(1.2, 2.3, 0.02, 0, 0.02, 0.14, "#ff9f5e", g="glow"), velvet(-0.72, -0.05, 0.02, 2.5, 0.2, VEL, 4, 0.05, (1.15, -0.62)), velvet(0.05, 0.72, 0.02, 2.5, 0.2, VEL, 4, 0.05, (1.15, 0.62)), velvet(-0.74, 0.74, 2.12, 2.52, 0.24, DEEP, 7, 0.035)]
    gate += [S(0.05, 0.07, 0.05, sx * 0.6, 1.1, 0.28, GOLD, n=8, f="metal") for sx in (-1, 1)] + [B(1.48, 0.05, 0.05, 0, 2.1, 0.26, GOLD, f="metal")] + [H(1.0, 0, 1.2, 0.3, "#8a3a20", b=1.3)]
    gate += [B(0.09, 0.98 - abs(i) * 0.075, 0.05, math.sin(i * 0.2) * 0.12, 2.86, 0.06, (GOLD, CREAM)[i % 2], r=0.01, f="metal", e=[0, 0, -i * 12]) for i in range(-6, 7)] + [F("half", 0.84, 0.42, 0.1, 0, 3.06, 0.12, VEL, n=14, f="gloss"), F("star", 0.34, 0.34, 0.05, 0, 3.05, 0.2, "#ffe9a8", g="glow"), H(0.9, 0, 3.1, 0.22, "#8a6a24")]
    add(gate, at=(0.5, Z + 0.06), block=False, shadow=False)
    taps.append({"id": "screen", "label": "Go to your seat", "icon": "s-seats", "at": [0.5, 0, Z + 0.15], "box": [1.5, 2.5, 0.5], "stand": [0.5, -2.45], "act": "go:screen.start"})
    # light boxes for five posters; the pictures themselves are hung by the code
    for i, x in enumerate((-1.86, -0.99, 2.0, 2.92, 3.84)):
        add([B(0.84, 1.24, 0.1, 0, 0, 0, GOLD, f="metal"), B(0.74, 1.12, 0.02, 0, 0.06, 0.05, "#fff6e0", g="glow"), F("half", 0.44, 0.22, 0.05, 0, 1.33, 0.02, GOLD, n=10, f="metal"), H(0.66, 0, 0.6, 0.08, "#6a4a1c", b=0.9)], at=(x, 1.12, Z + 0.09), block=False, shadow=False)
        sid = ("rain", "gem", "moon", "ghost", "dress")[i]; taps.append({"id": f"film-{sid}", "label": ("Two umbrellas", "The sparkle job", "Moonlight encore", "Midnight crumbs", "The last stitch")[i], **({"icon": f"s-film-{sid}"} if i in (1, 3) else {}), "at": [x, 0.8, Z + 0.2], "box": [0.84, 1.7, 0.3], "stand": [x, -2.35], "face": 180, "act": f"film-{sid}"})
    # concessions: a long glowing counter, the corn machine, the fountain, and candy behind glass
    W = 2.6
    ctr = [B(W, 0.86, 0.62, 0, 0, 0, VEL, r=0.05, f="gloss"), B(W + 0.12, 0.06, 0.76, 0, 0.88, 0, CREAM, r=0.02, f="marble"), B(W + 0.04, 0.05, 0.68, 0, 0.83, 0, GOLD, f="metal"), B(W + 0.04, 0.1, 0.66, 0, 0, 0, GOLD, f="metal"), B(1.5, 0.5, 0.03, 0.1, 0.22, 0.31, "#ffe7b4", g="glow"), B(1.58, 0.03, 0.05, 0.1, 0.2, 0.32, GOLD), B(1.58, 0.03, 0.05, 0.1, 0.72, 0.32, GOLD), B(1.5, 0.02, 0.1, 0.1, 0.46, 0.34, GOLD)]
    ctr += [B(0.07, 0.6, 0.03, sx * (1.0 + i * 0.12) + (0.1 if sx > 0 else 0.0), 0.16, 0.32, (GOLD, CREAM)[i % 2], r=0.01) for sx in (-1, 1) for i in range(3) if not (sx > 0 and i > 1)]
    for i in range(9):
        c = ("#ff8fb4", "#8fd8ff", "#ffd95e", "#a8e8b8", "#cbb0ff")[i % 5]; x = -0.56 + i * 0.165
        ctr += [B(0.12, 0.15, 0.04, x, 0.235, 0.345, c, r=0.012), B(0.08, 0.05, 0.01, x, 0.29, 0.367, "white", r=0)] if i % 2 else [C(0.045, 0.13, x, 0.235, 0.35, c, n=9), S(0.05, 0.03, 0.05, x, 0.35, 0.35, "white", n=8)]
        ctr += [S(0.045, 0.045, 0.03, x, 0.49, 0.35, ("#ff6f9e", "#ffb347", "#7fc4e8")[i % 3], n=8), *[K(0.03, 0.05, x + s * 0.055, 0.51, 0.35, ("#ff6f9e", "#ffb347", "#7fc4e8")[i % 3], n=6, e=[0, 0, s * 90]) for s in (-1, 1)]]
    # the corn machine
    M = [B(0.94, 0.1, 0.56, 0, 0, 0, GOLD, r=0.02, f="metal"), *[B(0.045, 0.96, 0.045, sx * 0.43, 0.1, sz * 0.24, GOLD, f="metal") for sx in (-1, 1) for sz in (-1, 1)], B(0.98, 0.1, 0.6, 0, 1.06, 0, VEL, r=0.02, f="gloss"), F("half", 0.98, 0.42, 0.54, 0, 1.3, 0, VEL, n=14, f="gloss"), F("star", 0.24, 0.24, 0.03, 0, 1.26, 0.29, "#ffe9a8", g="glow"), B(0.84, 0.9, 0.03, 0, 0.12, -0.24, "#ffd98a", g="glow"), O(0.12, 0.012, 0, 0.98, 0, BRASS, n=14, e=[90, 0, 0])]
    M += [S(0.045, 0.04, 0.045, -0.36 + (i % 9) * 0.09, 0.1 + (i // 27) * 0.05 + (0.03 if (i * 7) % 3 == 0 else 0), -0.16 + ((i // 9) % 3) * 0.15, ("#fff3cf", "#ffe89a", "#ffdc78")[i % 3], n=5) for i in range(54)] + [B(0.4, 0.03, 0.03, 0, 0.97, 0, BRASS), H(0.9, 0, 0.6, 0.32, "#8a5a18")]
    ctr += move(M, -0.82, 0.94, -0.02)
    # the fountain
    for i, c in enumerate(("#ffe36a", "#ff5a7e", "#5ac8f5", "#8a5236")):
        x = 0.66 + i * 0.17; ctr += [C(0.066, 0.36, x, 1.36, -0.08, c, n=12, g="glow"), C(0.072, 0.04, x, 1.72, -0.08, GOLD, n=12, f="metal"), C(0.016, 0.1, x, 1.26, 0.08, GOLD, n=7, f="metal")]
    ctr += [B(0.78, 0.4, 0.2, 0.915, 0.94, -0.14, TEAL, r=0.03, f="gloss"), B(0.82, 0.05, 0.36, 0.915, 1.32, -0.04, GOLD, r=0.01, f="metal"), B(0.76, 0.03, 0.28, 0.915, 0.94, 0.08, "#c9b48a", f="metal"), F("star", 0.16, 0.16, 0.03, 0.915, 1.14, -0.02, "#ffe9a8", g="glow")]
    add(ctr, at=(-3.8, -2.05), block=[2.8, 0.8])
    # a menu of pictures over it: corn and cups in neon, nothing to read
    sign = [B(2.3, 0.72, 0.08, 0, 0, 0, "#0f3f46", r=0.05, f="gloss"), *[B(2.34, 0.03, 0.05, 0, y, 0.03, GOLD, g="glow") for y in (-0.01, 0.7)]]
    for i, c in enumerate(("#ffe89a", "#ff8fb4", "#e8a552")): x = -0.84 + i * 0.4; sign += [C(0.075, 0.2, x, 0.12, 0.08, "white", top=0.11, n=10), *[B(0.022, 0.2, 0.01, x + s * 0.055, 0.12, 0.175, VEL, e=[-8, 0, 0]) for s in (-1, 0, 1)], *[S(0.045, 0.045, 0.045, x + math.cos(a) * 0.06, 0.35 + (0.04 if a > 5 else 0), 0.09 + math.sin(a) * 0.04, c, n=6, g="glow") for a in (0, 1.5, 3, 4.5, 6)]]
    for i, c in enumerate(("#ffe36a", "#ff5a7e", "#5ac8f5")): x = 0.36 + i * 0.32; sign += [C(0.06, 0.26, x, 0.12, 0.08, c, top=0.085, n=10, g="glow"), C(0.09, 0.025, x, 0.38, 0.08, "white", n=12), C(0.01, 0.2, x + 0.03, 0.38, 0.08, VEL, n=6, e=[0, 0, -14])]
    add(sign, at=(-3.8, 2.72, Z + 0.1), block=False, shadow=False)
    taps.append({"id": "popcorn", "label": "Popcorn", "icon": "popcorn", "at": [-4.1, 0.5, -1.8], "box": [1.8, 1.7, 0.6], "stand": [-3.8, -1.25], "face": 180, "act": "popcorn"})
    taps.append({"id": "candy", "label": "Candy", "at": [-3.0, 0.15, -1.68], "box": [0.9, 0.6, 0.25], "stand": [-2.95, -1.2], "face": 180, "act": "candy"})
    # the ticket desk at the side
    tk = [B(1.7, 0.96, 0.5, 0, 0, 0, TEAL, r=0.05, f="gloss"), B(1.8, 0.06, 0.62, 0, 0.96, 0, CREAM, r=0.02, f="marble"), B(1.74, 0.09, 0.54, 0, 0, 0, GOLD, f="metal"), *[B(0.04, 0.72, 0.03, i * 0.13, 0.14, 0.25, GOLD, r=0.01) for i in range(-6, 7) if abs(i) > 2], F("star", 0.5, 0.5, 0.04, 0, 0.5, 0.26, GOLD, n=3, f="metal"), *[B(0.06, 1.35, 0.06, sx * 0.84, 1.0, 0, GOLD, f="metal") for sx in (-1, 1)], B(1.84, 0.34, 0.3, 0, 2.3, 0, VEL, r=0.05, f="gloss"), B(1.88, 0.035, 0.34, 0, 2.28, 0, GOLD, g="glow"), B(1.88, 0.035, 0.34, 0, 2.62, 0, GOLD, g="glow")]
    tk += [C(0.09, 0.08, -0.5, 1.02, 0.05, CREAM, n=14), C(0.05, 0.09, -0.5, 1.02, 0.05, VEL, n=10), C(0.05, 0.03, 0.56, 1.02, 0.08, GOLD, n=10), S(0.05, 0.045, 0.05, 0.56, 1.03, 0.08, GOLD, n=10, f="metal")]
    add(tk, at=(-5.25, 1.45), ry=90, block=[1.9, 0.6]); taps.append({"id": "tickets", "label": "Surprise me", "icon": "s-ticket", "at": [-5.2, 0.4, 1.45], "box": [0.7, 1.4, 1.6], "stand": [-4.45, 1.45], "face": -90, "act": "tickets"})
    # a round velvet seat under the chandelier
    seat = [C(0.86, 0.34, 0, 0.06, 0, VEL, n=28, r=0.05, f="velvet"), C(0.82, 0.07, 0, 0, 0, GOLD, n=28, f="metal"), C(0.36, 0.52, 0, 0.38, 0, VEL, top=0.26, n=20, f="velvet"), C(0.3, 0.05, 0, 0.9, 0, GOLD, n=20, f="metal"), L([[0.1, 0], [0.17, 0.1], [0.12, 0.22], [0.15, 0.26]], GOLD, p=(0, 0.95, 0), seg=14)] + [S(0.02, 0.02, 0.012, math.sin(a) * 0.32, 0.64, math.cos(a) * 0.32, GOLD, n=6) for a in [i * math.pi / 5 for i in range(10)]]
    seat += [S(0.075, 0.07, 0.075, math.sin(i * 2.4) * 0.05 * math.sqrt(i), 1.3 - i * 0.012, math.cos(i * 2.4) * 0.05 * math.sqrt(i), ("#ff8fb4", "#fff3f6", "#e8486c")[i % 3], n=7) for i in range(11)]
    add(seat, at=(2.35, 1.15), block=[1.6, 1.6]); taps.append({"id": "rest", "label": "Sit down", "icon": "seat", "at": [2.35, 0, 1.3], "box": [1.5, 1.2, 1.2], "stand": [2.35, 2.2], "act": "sit", "seat": {"p": [2.35, 0.43, 1.72], "ry": 0}})
    # the photo corner: golden scales, ropes on brass posts, two lights on legs
    scales = [B(2.0, 2.76, 0.06, 0, 0, 0, "#f0c3cc"), B(2.12, 0.08, 0.1, 0, 2.74, 0, GOLD, f="metal"), *[B(0.07, 2.76, 0.1, sx * 1.03, 0, 0, GOLD, f="metal") for sx in (-1, 1)]]
    for r in range(6):
        for i in range(5 if r % 2 else 4): x = (i - (2 if r % 2 else 1.5)) * 0.44; y = 0.24 + r * 0.44; scales += [F(("star", "heart")[(r + i) % 2], 0.17, 0.17, 0.02, x, y, 0.045, ("#c4304f", "#e9bd62")[(r + i) % 2], n=2)]
    add(scales, at=(5.3, Z + 0.16), block=False, shadow=False)
    rug = [B(1.7, 0.014, 4.4, 0, 0, 0, VEL, f="velvet", r=0), *[B(0.05, 0.018, 4.4, sx * 0.78, 0, 0, GOLD, r=0) for sx in (-1, 1)]]; add(rug, at=(5.3, -0.95), block=False, shadow=False)
    post = [C(0.13, 0.03, 0, 0, 0, GOLD, n=14, f="metal"), C(0.022, 0.86, 0, 0.03, 0, GOLD, n=8, f="metal"), S(0.05, 0.05, 0.05, 0, 0.88, 0, GOLD, n=10, f="metal")]
    ropes = [q for z in (-1.9, -0.5, 0.9) for q in move(post, 0, 0, z)] + [T(0.032, sag(0, 0.82, z0, 0, 0.82, z0 + 1.4, 0.24, 6), VEL, n=2, f="velvet") for z0 in (-1.9, -0.5)]
    add(ropes, at=(4.4, 0), block=False); add(ropes, at=(6.14, 0), block=False)
    taps.append({"id": "photo", "label": "Red carpet", "icon": "s-camera2", "at": [5.3, 0, -2.4], "box": [1.6, 2.3, 1.0], "stand": [5.3, -2.0], "face": 0, "act": "photo"})
    # a gumball globe, and the chandelier
    gum = [C(0.2, 0.05, 0, 0, 0, GOLD, n=16, f="metal"), C(0.045, 0.5, 0, 0.05, 0, GOLD, n=10, f="metal"), C(0.16, 0.26, 0, 0.52, 0, VEL, top=0.2, n=16, f="gloss"), B(0.12, 0.12, 0.03, 0, 0.58, 0.17, GOLD, f="metal"), S(0.028, 0.028, 0.03, 0, 0.62, 0.2, CREAM, n=8), D(0.2, 0.09, 0.2, 0, 1.08, 0, VEL, n=16), S(0.03, 0.03, 0.03, 0, 1.15, 0, GOLD, n=8)] + [S(0.04, 0.04, 0.04, math.sin(i * 2.4) * 0.15 * math.sqrt((i % 9 + 0.5) / 9), 0.79 + (i // 9) * 0.06, math.cos(i * 2.4) * 0.15 * math.sqrt((i % 9 + 0.5) / 9), ("#ff6f9e", "#5ac8f5", "#ffd95e", "#8fdc9a", "#b78fff")[i % 5], n=6) for i in range(36)] + [S(0.21, 0.19, 0.21, 0, 0.77, 0, "#e8f6ff", n=16, g="glass")]
    add(gum, at=(-2.05, -2.8), block=[0.4, 0.4], id="gum"); taps.append({"id": "gum", "label": "Gumballs", "at": [-2.1, 0, -2.7], "box": [0.42, 1.12, 0.4], "stand": [-2.1, -2.2], "face": 180, "act": "gum"})
    ch = [C(0.02, 0.5, 0, 0.9, 0, GOLD, n=6), C(0.12, 0.05, 0, 1.36, 0, GOLD, n=12)]
    for r, y, n in ((0.72, 0.6, 26), (0.5, 0.36, 18), (0.28, 0.14, 11)):
        ch += [O(r, 0.022, 0, y + 0.16, 0, GOLD, n=28, e=[90, 0, 0], f="metal"), C(r - 0.03, 0.02, 0, y + 0.13, 0, "#ffe9b8", n=24, g="glow")] + [K(0.026, 0.18, math.sin(a) * r, y - 0.02, math.cos(a) * r, "#fff6dc", n=5, g="glow", e=[180, 0, 0]) for a in [i * 2 * math.pi / n for i in range(n)]]
    ch += [S(0.07, 0.09, 0.07, 0, -0.02, 0, "#fff6dc", n=8, g="glow"), H(1.5, 0, 0.5, 0.76, "#8a6428")] + [T(0.008, [[0, 1.3, 0], [math.sin(a) * 0.4, 0.95, math.cos(a) * 0.4], [math.sin(a) * 0.72, 0.76, math.cos(a) * 0.72]], GOLD, n=2) for a in [i * math.pi / 3 for i in range(6)]]
    add(ch, at=(2.35, 2.66, 0.2), block=False, shadow=False, id="chandelier"); taps.append({"id": "chandelier", "label": "Chandelier", "at": [2.35, 2.6, 0.2], "box": [1.5, 1.2, 0.8], "stand": [1.2, 0.8], "face": 60, "act": "chandelier"})
    # the way out, back to the mall
    props.append(out_door(-5.68, Z + 0.06, "#0f3f46")); taps.append({"id": "door", "label": "Back to the mall", "icon": "door", "at": [-5.68, 0, Z + 0.15], "box": [1.2, 2.3, 0.4], "stand": [-5.62, -2.5], "act": "go:mallup.cinema"})
    return {"id": "cinema", "name": "Movies", "icon": "s-ticket", "kind": "room", "area": [-6.1, -2.95, 6.1, 3.0], "room": {"w": 12.6, "d": 6.6, "h": 4.1, "wall": "#1d6166", "wall2": "#24717a", "wallPat": "scales", "floor": "#fbeedd", "floor2": "#e9c9b0", "floorPat": "checker", "trim": GOLD}, "view": {"wide": 4.1, "tall": 4.7, "y": 1.5},
            "arrive": {"start": {"at": [-4.5, -0.6]}, "screen": {"at": [0.5, -2.1]}}, "props": props, "taps": taps, "lamps": lamps}


# ---------------------------------------------------------------- the big screen
SX, SW, SH, SY = -0.6, 5.12, 3.2, 1.12
ROWS = ((-0.7, 0.0), (0.65, 0.24), (2.0, 0.48))


def screen():
    props, taps = [], []; Z = -4.0; add = lambda parts, **k: props.append(prop(parts, **k)); flat = dict(at=(0, 0), block=False, shadow=False)
    # around the picture: three steps of gold and plum, a crown of rays, folds of velvet above
    fr = [B(SW + 1.5, 0.28, 0.3, SX, SY + SH + 0.12, Z + 0.2, GOLD, f="metal"), *[B(0.3, SY + SH + 0.2, 0.3, SX + s * (SW / 2 + 0.62), 0, Z + 0.2, "#6a2a5a", f="fluted") for s in (-1, 1)], *[B(0.12, SY + SH + 0.3, 0.36, SX + s * (SW / 2 + 0.83), 0, Z + 0.2, GOLD, f="metal") for s in (-1, 1)], B(SW + 0.3, SH + 0.24, 0.04, SX, SY - 0.12, Z + 0.03, "#1a1024")]
    fr += [B(0.1, 0.52 - abs(i) * 0.034, 0.08, SX + i * 0.16, SY + SH + 0.36, Z + 0.16, (GOLD, "#f3d9a0")[i % 2], r=0.02, f="metal") for i in range(-9, 10)] + [F("star", 0.4, 0.4, 0.06, SX, SY + SH + 0.3, Z + 0.38, "#ffe9a8", g="glow")]
    fr += [velvet(SX - SW / 2 - 0.5 + i * (SW + 1) / 5, SX - SW / 2 - 0.5 + (i + 1) * (SW + 1) / 5, SY + SH - 0.16 - (0.1 if i % 2 else 0), SY + SH + 0.16, Z + 0.4, DEEP, 4, 0.04) for i in range(5)]
    add(fr, **flat)
    stage = [B(SW + 1.7, 0.72, 0.8, SX, 0, Z + 0.5, "#6a2a5a", r=0.03, f="gloss"), B(SW + 1.76, 0.06, 0.88, SX, 0.72, Z + 0.5, "#a8683c", r=0.02, f="woodx"), B(SW + 1.74, 0.05, 0.84, SX, 0.03, Z + 0.5, GOLD, f="metal")] + [q for i in range(9) for q in (F("half", 0.5, 0.25, 0.03, SX - 3.0 + i * 0.75, 0.36, Z + 0.91, GOLD, n=8, f="metal"),)] + [B(0.12, 0.13, 0.24, SX + 3.0 - i * 0.0, 0.24 * i, Z + 1.0 + (2 - i) * 0.24, "#a8683c") for i in range(0)]
    add(stage, at=(0, 0), block=False, shadow=False); add([B(0.01, 0.01, 0.01, 0, 0, 0, INK, r=0)], at=(SX, Z + 0.5), block=[SW + 1.8, 1.0], shadow=False)
    # raised rows, small lights along every step
    for z, y in ROWS[1:]: add([B(5.5, y, 1.36, SX, 0, z + 0.05, "#5a2350", r=0.01), B(5.5, 0.02, 1.36, SX, y, z + 0.05, "#7a2f5c", f="velvet", r=0)] + [S(0.022, 0.022, 0.02, SX - 2.6 + i * 0.65, y - 0.07, z - 0.63, "#ffd98a", n=6, g="glow") for i in range(9)] + [S(0.022, 0.022, 0.022, SX + s * 2.76, y - 0.05, z + k * 0.5, "#ffd98a", n=6, g="glow") for s in (-1, 1) for k in (-1, 0, 1)], **flat)
    # plush seats with their backs to us, brass numbers left out on purpose
    chair = [B(0.62, 0.16, 0.52, 0, 0.3, -0.02, "#d8395c", r=0.06, f="velvet"), B(0.5, 0.3, 0.4, 0, 0, 0.02, "#4a1c3a", r=0.03), {"s": "arch", "d": [0.68, 0.78, 0.14], "p": [0, 0.38, 0.3], "c": "#c4304f", "r": 0.05, "flare": 0.7, "n": 8, "f": "velvet"}, {"s": "arch", "d": [0.7, 0.8, 0.03, 0.045], "p": [0, 0.38, 0.385], "c": GOLD, "flare": 0.7, "n": 8}, *[B(0.1, 0.09, 0.5, s * 0.39, 0.52, 0.0, "#8a4a2c", r=0.04) for s in (-1, 1)], *[B(0.07, 0.52, 0.36, s * 0.39, 0, 0.02, GOLD, r=0.02) for s in (-1, 1)], *[S(0.018, 0.018, 0.012, x, y, 0.38, GOLD, n=5) for x, y in ((-0.14, 0.72), (0.14, 0.72), (0, 0.86), (0, 0.6))]]
    k = 0
    for r, (z, y) in enumerate(ROWS):
        for i in range(5):
            x = SX + (i - 2) * 0.96; add(chair, at=(x, y, z), block=[0.8, 0.62]); taps.append({"id": f"seat-{k}", "label": "Sit here", **({"icon": "seat"} if (r, i) in ((0, 1), (0, 3), (1, 2), (2, 1), (2, 3)) else {}), "at": [x, y, z + 0.05], "box": [0.84, 1.1, 0.7], "stand": [x, z - 0.56], "face": 180, "act": f"seat-{k}"}); k += 1
    # shells of light and tall panels along the sides
    for s in (-1, 1): add([q for z in (-2.4, -0.2, 2.0) for q in move(fan_light(0, 0, 0), s * 4.74, 2.3, z, 1.35, ry=-s * 90)] + [B(0.05, 3.9, 0.9, s * 4.76, 0.5, z, "#5a2a66", f="velvet", r=0.02) for z in (-1.3, 0.9, 3.0)] + [B(0.07, 0.06, 7.8, s * 4.75, 0.5, 0, GOLD, r=0)], **flat)
    add([F("star", 0.12 + (i % 3) * 0.05, 0.12 + (i % 3) * 0.05, 0.02, -4.5 + (i * 0.83) % 9, 4.95 + ((i * 0.37) % 0.5) - 0.3, Z + 0.08, "#ffe9b8", n=1, g="glow") for i in range(12) if abs(-4.5 + (i * 0.83) % 9 - SX) > 3.5], **flat)
    lamps = [{"at": [-4.2, 2.3, -1.6], "r": 3.4, "col": "#ffbf7a", "always": True}, {"at": [4.2, 2.3, -1.6], "r": 3.4, "col": "#ffbf7a", "always": True}, {"at": [-4.2, 2.3, 1.8], "r": 3.2, "col": "#ff9f9a", "always": True}, {"at": [4.2, 2.3, 1.8], "r": 3.2, "col": "#ff9f9a", "always": True}]
    props.append(out_door(3.72, Z + 0.06, "#6a2a5a")); taps.append({"id": "door", "label": "Back to the lobby", "icon": "door", "at": [3.72, 0, Z + 0.15], "box": [1.2, 2.3, 0.4], "stand": [3.72, -3.2], "act": "go:cinema.screen"})
    taps.append({"id": "curtain", "label": "Curtain", "at": [SX + 2.2, 1.1, Z + 0.4], "box": [1.3, 2.8, 0.3], "stand": [SX + 2.6, -2.75], "face": 180, "act": "curtain"}); taps.append({"id": "lights", "label": "Stage lights", "at": [SX - 1.0, 0.2, Z + 0.95], "box": [3.6, 0.6, 0.25], "stand": [SX - 1.0, -2.6], "face": 180, "act": "lights"}); taps.append({"id": "bow", "label": "Take a bow", "icon": "s-dance", "at": [SX - 2.6, 0, Z + 1.0], "box": [0.9, 1.0, 0.4], "stand": [SX - 2.6, -2.6], "face": 0, "act": "bow"})
    return {"id": "screen", "name": "Movie", "icon": "s-seats", "kind": "room", "area": [-4.6, -3.0, 4.6, 3.6], "room": {"w": 9.6, "d": 8, "h": 5.1, "wall": "#46204f", "wall2": "#50275a", "wallPat": "fanfare", "floor": "#7a2a4c", "floor2": "#8c3356", "floorPat": "diamond", "trim": GOLD}, "view": {"wide": 4.4, "y": 1.7},
            "arrive": {"start": {"at": [3.5, -2.5]}}, "props": props, "taps": taps, "lamps": lamps}


if __name__ == "__main__":
    for f in (cinema, screen): p = f(); save(f"src/data/places/{p['id']}.json", p); print(p["id"], len(p["props"]), "props")
