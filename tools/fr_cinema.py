"""The little cinema: twelve paces deep, rose walls, sea-green velvet, a gold arch round the screen and a projector that is turned by hand. Run by itself: python3 tools/fr_cinema.py
Screen on the back wall, piano to its left, door to its right, two rows of seats, the projector at the front on the right. What moves is in src/places/fr-cinema.ts."""
import math, os
from townkit import *
import townkit

props, taps = [], []
def put(parts=None, **k): props.append(prop(parts, **k))
def quiet(parts=None, **k): props.append(prop(parts, block=False, shadow=False, **k))
def wall(x, z, w, d): props.append(prop([B(0.1, 0.1, 0.1, 0, -0.5, 0, "wood")], at=(x, z), block=[w, d], shadow=False))
def tap(id, label, icon, x, z, box, act, stand=None, y=0, **k): taps.append({"id": id, "label": label, **({"icon": icon} if icon else {}), "at": [x, y, z], "box": box, **({"stand": stand} if stand else {}), "act": act, **k})
W, DP, HH = 7.2, 6.0, 3.5; Z = -DP / 2; CX, SW, SH, CY = -0.15, 3.36, 2.1, 2.0
ROSE, ROSE2, GOLD, GOLD2, SEA, SEA2, INK, CREAM, OAK = "#b27482", "#a26473", "#e6b450", "#c98f34", "#1f7f7c", "#2c9a93", "#241a30", "#fff3dc", "#8a5236"

# ---------- the arch: gold, scalloped, with little lamps ----------
x0, x1, y0, y1 = CX - SW / 2, CX + SW / 2, CY - SH / 2, CY + SH / 2
arch = [B(0.3, y1 - 0.1, 0.16, x0 - 0.33, 0.1, Z + 0.1, GOLD, r=0.03), B(0.3, y1 - 0.1, 0.16, x1 + 0.33, 0.1, Z + 0.1, GOLD, r=0.03), *[B(0.05, y1 - 0.6, 0.03, x + d, 0.4, Z + 0.19, GOLD2, r=0.01) for x in (x0 - 0.33, x1 + 0.33) for d in (-0.07, 0.07)], *[B(0.4, 0.14, 0.24, x, y, Z + 0.12, "#f4cd74", r=0.03) for x in (x0 - 0.33, x1 + 0.33) for y in (0.02, y1 - 0.06)],
        B(SW + 1.1, 0.16, 0.22, CX, y1 + 0.06, Z + 0.12, GOLD, r=0.03), F("half", 1.7, 0.62, 0.1, CX, y1 + 0.2, Z + 0.1, GOLD, n=22), *[F("half", 0.24, 0.3, 0.05, CX - 0.6 + i * 0.3, y1 + 0.2, Z + 0.17, ("#f4cd74", CREAM)[i % 2], n=10) for i in range(5)], F("star", 0.24, 0.24, 0.05, CX, y1 + 0.62, Z + 0.17, CREAM, n=2)]
arch += [S(0.032, 0.032, 0.03, x0 - 0.33 + 0.0, 0.5 + i * 0.27, Z + 0.2, "#fff0c0", n=6, g="glow") for i in range(9)] + [S(0.032, 0.032, 0.03, x1 + 0.33, 0.5 + i * 0.27, Z + 0.2, "#fff0c0", n=6, g="glow") for i in range(9)] + [S(0.032, 0.032, 0.03, CX - SW / 2 + i * SW / 11, y1 + 0.14, Z + 0.25, "#fff0c0", n=6, g="glow") for i in range(12)]
arch += [B(SW + 0.4, y0 - 0.1, 0.5, CX, 0, Z + 0.25, "#7a3450", r=0.02), B(SW + 0.5, 0.05, 0.56, CX, y0 - 0.1, Z + 0.27, GOLD, r=0.015), *[F("half", 0.3, 0.22, 0.02, CX - 1.5 + i * 0.5, 0.4, Z + 0.51, GOLD2, n=10) for i in range(7)]]
quiet(arch, at=(0, 0)); wall(CX, Z + 0.3, SW + 1, 0.6)
# the curtains: each is hung from its outer end, so it can be drawn by making it narrow
def velvet(w, h, folds, amp=0.045):
    n = folds * 4 + 1; pts = [[w * i / (n - 1), y, math.sin(i / (n - 1) * folds * 2 * math.pi) * amp] for y in (h, h / 2, 0) for i in range(n)]
    return [{"s": "cloth", "d": [0.012], "c": SEA, "n": n, "pts": pts, "f": "velvet"}, B(abs(w), 0.05, 0.1, w / 2, 0.05, 0, GOLD, r=0.01)]
quiet(velvet(SW / 2 + 0.2, SH + 0.12, 9), at=(x0 - 0.19, y0 - 0.05, Z + 0.2), id="cur0"); quiet(velvet(-SW / 2 - 0.2, SH + 0.12, 9), at=(x1 + 0.19, y0 - 0.05, Z + 0.2), id="cur1")

# ---------- piano for the films nobody can hear ----------
PX, PZ = -3.18, -1.55
piano = [B(1.3, 1.1, 0.3, 0, 0, -0.2, INK, r=0.02, f="gloss"), B(1.36, 0.05, 0.38, 0, 1.1, -0.18, "#3a2b48", r=0.015, f="gloss"), B(1.3, 0.13, 0.32, 0, 0.6, 0.1, INK, r=0.02, f="gloss"), B(1.16, 0.025, 0.17, 0, 0.73, 0.15, "#fff8ec"), B(0.014, 0.03, 0.105, -0.5, 0.745, 0.11, INK, rep=[15, 0.073, 0, 0]), B(0.44, 0.28, 0.02, 0, 0.84, 0, CREAM, e=[-14, 0, 0]), *[B(0.08, 0.6, 0.08, s * 0.6, 0, 0.2, INK, r=0.02) for s in (-1, 1)], C(0.05, 0.02, 0.45, 1.15, -0.1, GOLD, n=10), C(0.012, 0.2, 0.45, 1.17, -0.1, GOLD, n=6), L([[0.04, 0.12], [0.1, 0]], "#ffb35e", seg=12, p=(0.45, 1.34, -0.1), g="glow"), H(0.5, 0.45, 1.4, 0, "#ff9f5e", n=12)]
quiet(move(piano, PX, 0, PZ, 1, 90)); wall(PX, PZ, 0.6, 1.4); quiet([C(0.17, 0.05, 0, 0.42, 0, SEA, n=14, f="velvet"), C(0.03, 0.4, 0, 0.02, 0, INK, n=8), C(0.17, 0.03, 0, 0, 0, INK, n=12)], at=(PX + 0.74, PZ)); wall(PX + 0.74, PZ, 0.4, 0.4)

# ---------- door ----------
OX = 2.72
quiet([B(1.12, 2.25, 0.06, 0, 0, 0.03, GOLD, r=0.02), B(0.98, 2.14, 0.06, 0, 0, 0.06, SEA, r=0.02, f="velvet"), *[S(0.022, 0.022, 0.014, -0.32 + (i % 3) * 0.32, 0.4 + (i // 3) * 0.36, 0.1, GOLD, n=6) for i in range(15)], C(0.02, 0.3, 0.38, 0.95, 0.12, GOLD, n=8), C(0.17, 0.02, 0, 1.78, 0.1, GOLD, n=18, e=[90, 0, 0]), C(0.14, 0.025, 0, 1.78, 0.1, "#bfe4ee", n=18, e=[90, 0, 0]), B(0.9, 0.26, 0.06, 0, 2.34, 0.05, INK, r=0.03), F("star", 0.15, 0.15, 0.03, 0, 2.47, 0.09, "#ffe08a", n=2, g="glow"), *[S(0.018, 0.018, 0.018, -0.34 + i * 0.136, 2.37, 0.09, "#fff0c0", n=5, g="glow") for i in range(6)]], at=(OX, Z))
quiet([B(1.0, 0.012, 1.0, 0, 0, 0, "#7a2440"), B(1.06, 0.008, 1.06, 0, 0, 0, GOLD)], at=(OX, Z + 0.7)); quiet([B(1.0, 0.012, 3.6, 0, 0, 0, "#7a2440"), B(1.06, 0.008, 3.66, 0, 0, 0, GOLD)], at=(OX - 0.55, 1.1), ry=0)

# ---------- seats: round backs with a gold rim ----------
ROWS, SEATX = (-0.15, 1.1), (-1.62, -0.88, -0.14, 0.6)
def seat(x, z): quiet([B(0.52, 0.13, 0.46, 0, 0.33, 0, SEA2, r=0.03, f="velvet"), B(0.5, 0.32, 0.12, 0, 0.42, 0.24, SEA, r=0.05, f="velvet"), F("half", 0.5, 0.42, 0.12, 0, 0.72, 0.24, SEA, n=16, r=0.03, f="velvet"), O(0.25, 0.016, 0, 0.72, 0.245, GOLD, n=16, arc=180), B(0.07, 0.36, 0.42, -0.3, 0.12, 0.02, INK, r=0), B(0.09, 0.05, 0.4, -0.3, 0.5, 0, GOLD2, r=0.02), B(0.07, 0.36, 0.42, 0.3, 0.12, 0.02, INK, r=0), B(0.09, 0.05, 0.4, 0.3, 0.5, 0, GOLD2, r=0.02), B(0.44, 0.3, 0.05, 0, 0.03, 0.2, INK, r=0), F("star", 0.09, 0.09, 0.015, 0, 0.78, 0.308, GOLD, n=2)], at=(x, z))
for z in ROWS:
    for x in SEATX: seat(x, z)
    wall((SEATX[0] + SEATX[-1]) / 2, z + 0.08, 2.9, 0.5)

# ---------- the projector: a box of oak and brass on three legs ----------
JX, JZ = 2.9, 1.55
quiet([*[C(0.022, 1.05, math.sin(a) * 0.17, 0, math.cos(a) * 0.17, OAK, n=6, e=[-math.cos(a) * 17, 0, math.sin(a) * 17]) for a in (0.5, 2.6, 4.7)], C(0.13, 0.05, 0, 1.0, 0, GOLD2, n=14), B(0.26, 0.36, 0.44, 0, 1.05, 0, "#a86a42", r=0.02, f="woody"), *[B(0.28, 0.025, 0.46, 0, y, 0, GOLD) for y in (1.05, 1.385)], B(0.012, 0.22, 0.3, -0.135, 1.12, 0, "#7c4a30"), C(0.07, 0.16, 0, 1.23, -0.3, GOLD, n=16, e=[90, 0, 0], f="metal"), C(0.055, 0.02, 0, 1.23, -0.385, "#cfeaff", n=16, e=[90, 0, 0]), B(0.05, 0.34, 0.05, 0, 1.4, 0.02, INK), B(0.16, 0.2, 0.16, 0, 1.4, -0.1, INK, r=0.02), C(0.05, 0.12, 0, 1.6, -0.1, INK, n=10, top=0.03)], at=(JX, JZ)); wall(JX, JZ, 0.5, 0.6)
def spool(rad): return [O(rad, 0.012, 0, 0, 0, GOLD, n=20, e=[0, 90, 0]), C(rad * 0.86, 0.035, -0.0175, 0, 0, INK, n=20, e=[0, 0, 90]), *[B(0.05, rad * 1.9, 0.02, 0, -rad * 0.95, 0, "#f4cd74", e=[a, 0, 0]) for a in (0, 60, 120)], C(0.028, 0.07, -0.035, 0, 0, GOLD2, n=8, e=[0, 0, 90])]
quiet(spool(0.19), at=(JX, 1.86, JZ - 0.0), id="reel0"); quiet(spool(0.14), at=(JX, 1.24, JZ + 0.38), id="reel1"); quiet([C(0.03, 0.06, 0, 0, 0, GOLD, n=10, e=[0, 0, -90]), B(0.02, 0.17, 0.025, 0.06, 0, 0, GOLD), C(0.022, 0.09, 0.07, 0.16, 0, "#c94f6a", n=8, e=[0, 0, -90])], at=(JX - 0.14, 1.2, JZ + 0.05), ry=180, id="crank")

# ---------- posters, lamps on the walls, tins of film, a bell ----------
for z in (0.1, 1.3): quiet(move([B(0.86, 1.16, 0.04, 0, 0, 0, GOLD, r=0.01), *[S(0.02, 0.02, 0.02, sx * 0.4, 0.1 + i * 0.24, 0.03, "#fff0c0", n=5, g="glow") for sx in (-1, 1) for i in range(5)]], -W / 2 + 0.03, 1.05, z, 1, 90), at=(0, 0))
def shell(x, z, ry): quiet(move([B(0.1, 0.2, 0.03, 0, -0.14, 0, GOLD, r=0.01), F("half", 0.34, 0.36, 0.05, 0, 0, 0.09, "#ffe0b0", n=14, g="glow"), H(0.6, 0, 0.1, 0.12, "#ffb06a", n=14)], x, 2.1, z, 1, ry), at=(0, 0))
shell(-W / 2 + 0.03, -0.75, 90); shell(-W / 2 + 0.03, 2.2, 90); shell(W / 2 - 0.03, -1.2, -90); shell(W / 2 - 0.03, 0.9, -90)
quiet(move([*[q for i in range(4) for q in (C(0.19 - 0.01 * (i % 2), 0.055, 0.01 * (i % 3), i * 0.058, 0.01 * (i % 2), ("#c9c3d6", GOLD, "#a9a3b8", "#d99a8a")[i], n=20, f="metal"), C(0.06, 0.004, 0.01 * (i % 3), i * 0.058 + 0.055, 0.01 * (i % 2), CREAM, n=10))]], 0, 0.52, 0), at=(-3.2, 2.45), id="tins"); quiet([B(0.5, 0.05, 0.5, 0, 0.47, 0, OAK, r=0.01), *[B(0.05, 0.47, 0.05, a * 0.2, 0, b * 0.2, OAK) for a in (-1, 1) for b in (-1, 1)]], at=(-3.2, 2.45)); wall(-3.2, 2.45, 0.5, 0.5)
quiet([B(0.05, 0.3, 0.2, 0, 0.1, 0, GOLD2, r=0.01), T(0.014, [[0, 0.36, 0], [-0.1, 0.42, 0], [-0.2, 0.36, 0]], GOLD, n=5), L([[0.09, 0], [0.07, 0.05], [0.045, 0.11], [0.02, 0.14]], "#ffd98a", seg=14, p=(-0.2, 0.2, 0), f="metal"), T(0.008, [[-0.2, 0.2, 0], [-0.2, 0.0, 0]], "#c94f6a", n=2), S(0.02, 0.02, 0.02, -0.2, 0, 0, "#c94f6a", n=6)], at=(W / 2 - 0.05, 1.35, -0.2), id="bell")

# ---------- taps ----------
n = 0
for z in ROWS:
    for x in SEATX:
        tap(f"seat-{n}", "Watch a film", "seat" if n in (2, 5) else None, x, z, [0.6, 1.1, 0.6], f"seat-{n}", [x, z - 0.62 if z < 0 else z - 0.55], seat={"p": [x, 0.48, z - 0.04], "ry": 180}); n += 1
tap("crank", "Turn the projector", "fq-crank", JX, JZ, [0.7, 2.1, 0.9], "crank", [JX - 0.66, JZ + 0.2], face=90)
tap("out", "Go outside", "go-out", OX, Z + 0.1, [1.1, 2.4, 0.3], "go:fr-quarter.fr-cinema", [OX, Z + 0.85])
tap("sweets", "Take some candy", "fq-candy", 1.55, -1.62, [0.7, 1.7, 0.6], "sweets", [1.55, -0.95], face=180)
tap("piano", "Hear the piano", None, PX, PZ, [0.7, 1.4, 1.3], "piano", [PX + 1.35, PZ + 0.5], face=270)
tap("poster0", "Look at the poster", None, -W / 2 + 0.05, 0.1, [0.2, 1.3, 0.9], "poster0", [-2.75, 0.1], y=1.0, face=270); tap("poster1", "Look at the poster", None, -W / 2 + 0.05, 1.3, [0.2, 1.3, 0.9], "poster1", [-2.75, 1.3], y=1.0, face=270)
tap("tins", "Tap the film tins", None, -3.2, 2.45, [0.6, 1.0, 0.6], "tins", [-2.6, 2.4], face=270); tap("bell", "Ring the bell", None, W / 2 - 0.2, -0.2, [0.5, 0.6, 0.5], "bell", [2.9, -0.2], y=1.3, face=90); tap("curtain", "Draw the curtains", None, CX, Z + 0.25, [SW, SH, 0.2], "curtain", [CX, -1.9], y=y0, face=180)
lamps = [{"at": [-3.0, 2.2, -0.8], "r": 2.6, "col": "#e0a884", "always": True}, {"at": [3.0, 2.2, -1.1], "r": 2.6, "col": "#e0a884", "always": True}, {"at": [-0.15, 2.9, 1.3], "r": 4.2, "col": "#ffd0a0", "always": True}, {"at": [CX, 2.9, -2.3], "r": 3.0, "col": "#ffc98a", "always": True}, {"at": [3.0, 2.2, 1.0], "r": 2.4, "col": "#e0a884", "always": True}]
place = {"id": "fr-cinema", "name": "Little cinema", "icon": "f-cinema", "kind": "room", "area": [-3.2, -2.35, 3.2, 2.7], "room": {"w": W, "d": DP, "h": HH, "wall": ROSE, "wall2": ROSE2, "wallPat": "damask", "floor": "#6b3a46", "floor2": "#7d4854", "floorPat": "fans", "trim": GOLD2}, "view": {"tall": 4.8, "wide": 5.0, "pitch": 14, "y": 1.35, "portrait": {"tall": 5.8, "wide": 3.8, "pitch": 14, "y": 1.45}},
         "arrive": {"start": {"at": [1.95, -0.6]}}, "lamps": lamps, "taps": taps, "props": props}
townkit.BASIC = townkit.BASIC + tuple({t["icon"] for t in taps if "icon" in t})
if __name__ == "__main__": save(os.path.join(os.path.dirname(__file__), "../src/data/places/fr-cinema.json"), place)
