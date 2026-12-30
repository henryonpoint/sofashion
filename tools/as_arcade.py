"""The claw arcade of Lantern Bay: a big claw machine full of soft toys, a drum machine and a photo sticker booth under a sky of lights. Writes as-arcade. Run: python3 tools/as_arcade.py
The toys, the claw and the drumsticks are made in src/places/as-arcade.ts."""
import math, os
import townkit
from townkit import *
townkit.BASIC += ("as-claw", "an-photo", "an-drum", "an-plush")
BACK = -2.9
WHITE, DARK, DEEP, VIO, LIL, HOT, PINK, CYAN, YEL, MINT, GOLD = "#fffaf6", "#2e2a55", "#3b3576", "#7a62e0", "#b9a4f5", "#ff5fa8", "#ff9ec6", "#6fe6ff", "#ffe07a", "#7ff0c8", "#f0bc55"
props, taps = [], []


def put(parts, x, z, block=False, **k): props.append(prop(parts, at=(x, z), block=block, shadow=k.pop("shadow", False), **k))
def tap(id, label, icon, at, box, stand, act, **k): taps.append({"id": id, "label": label, "icon": icon, "at": list(at), "box": list(box), "stand": list(stand), "act": act, **k})
def neon(pts, c, a=0.022, n=3, closed=False): return T(a, pts, c, closed, n=n, g="neon" if False else "glow")
def ring(x, y, z, r, c, n=26, a=0.022): return O(r, a, x, y, z, c, n=n, g="glow")
def star(x, y, z, k, c, g="glow"): return F("star", k, k, 0.04, x, y - k / 2, z, c, n=3, g=g)
def face(x, y, z, k=1.0): return [S(0.016 * k, 0.021 * k, 0.01, x + s * 0.05 * k, y, z, "#3b2350", n=6) for s in (-1, 1)] + [S(0.02 * k, 0.012 * k, 0.008, x + s * 0.085 * k, y - 0.03 * k, z - 0.012, "#ff9ab8", n=6) for s in (-1, 1)] + [S(0.011 * k, 0.008 * k, 0.008, x, y - 0.022 * k, z + 0.006, "#c9606f", n=5)]
def plush(x, y, z, i, k=1.0):
    c, d = (("#ffd45e", "#fff1c9"), ("#ff9ec6", "#ffe3ee"), ("#8fd8f7", "#e6f7ff"), ("#c9a4f0", "#f0e4ff"), ("#a5e6c0", "#e6faee"), ("#fff4ea", "#ffd9c4"))[i % 6]
    p = [S(0.13 * k, 0.12 * k, 0.12 * k, x, y, z, c, n=9), S(0.075 * k, 0.08 * k, 0.03 * k, x, y + 0.02 * k, z + 0.1 * k, d, n=7), S(0.135 * k, 0.12 * k, 0.12 * k, x, y + 0.17 * k, z + 0.01, c, n=10)] + face(x, y + 0.29 * k, z + 0.125 * k, k)
    if i % 3 == 0: p += [S(0.045 * k, 0.045 * k, 0.03 * k, x + s * 0.095 * k, y + 0.37 * k, z, c, n=6) for s in (-1, 1)]
    elif i % 3 == 1: p += [S(0.034 * k, 0.1 * k, 0.026 * k, x + s * 0.06 * k, y + 0.36 * k, z, c, n=6, e=[0, 0, -s * 10]) for s in (-1, 1)]
    else: p += [K(0.045 * k, 0.085 * k, x + s * 0.08 * k, y + 0.365 * k, z, c, n=5, e=[0, 0, -s * 16]) for s in (-1, 1)]
    return p


# ---------- walls: dark, with bands of light like a night sky ----------
p = [B(8.4, 0.3, 0.06, 0, 0, 0.03, DEEP), B(8.4, 0.035, 0.04, 0, 0.31, 0.06, HOT, g="glow"), B(8.4, 0.1, 0.12, 0, 2.95, 0.06, DEEP), B(8.4, 0.035, 0.04, 0, 2.92, 0.12, CYAN, g="glow"), B(8.4, 0.16, 0.2, 0, 4.64, 0.1, DEEP)]
# High up: a skyline in light, with a moon.
sky = [[-3.65, 3.2], [-3.65, 3.75], [-3.15, 3.75], [-3.15, 3.5], [-2.8, 3.5], [-2.8, 4.15], [-2.55, 4.35], [-2.3, 4.15], [-2.3, 3.45], [-1.85, 3.45], [-1.85, 3.9], [-1.25, 3.9], [-1.25, 3.35], [-0.8, 3.35], [-0.8, 4.05], [-0.3, 4.05], [-0.3, 3.6], [0.2, 3.6], [0.2, 4.3], [0.45, 4.5], [0.7, 4.3], [0.7, 3.4], [1.2, 3.4], [1.2, 3.85], [1.8, 3.85], [1.8, 3.5], [2.2, 3.5], [2.2, 4.1], [2.75, 4.1], [2.75, 3.6], [3.2, 3.6], [3.2, 3.9], [3.65, 3.9], [3.65, 3.2]]
for i in range(len(sky) - 1):
    (a, b), (c, d) = sky[i], sky[i + 1]; col = (HOT, CYAN, LIL, YEL)[(i // 4) % 4]
    if abs(a - c) < 0.01: p.append(B(0.03, abs(d - b) + 0.03, 0.03, a, min(b, d), 0.04, col, g="glow"))
    elif abs(b - d) < 0.01: p.append(B(abs(c - a) + 0.03, 0.03, 0.03, (a + c) / 2, b, 0.04, col, g="glow"))
    else: p.append(B(0.03, math.hypot(c - a, d - b) + 0.02, 0.03, (a + c) / 2, (b + d) / 2 - math.hypot(c - a, d - b) / 2, 0.04, col, g="glow", e=[0, 0, -math.degrees(math.atan2(c - a, d - b)) if d > b else -math.degrees(math.atan2(c - a, d - b))]))
p += [B(0.1, 0.12, 0.02, -2.55 + (i % 2) * 0.0 + (i // 3) * 3.0, 3.6 + (i % 3) * 0.22, 0.03, YEL, g="glow") for i in range(6)] + [S(0.03, 0.03, 0.01, -3.3 + ((i * 1.618) % 1) * 6.6, 4.1 + ((i * 0.37) % 1) * 0.45, 0.03, WHITE, n=5, g="glow") for i in range(12)]
p += [S(0.24, 0.24, 0.03, 1.5, 3.98, 0.03, "#fff0b8", n=18, g="glow")]
put(p, 0, BACK)
for s in (-1, 1): props.append(prop([B(5.8, 0.3, 0.06, 0, 0, 0.03, DEEP), B(5.8, 0.035, 0.04, 0, 0.31, 0.06, HOT, g="glow"), B(5.8, 0.1, 0.12, 0, 2.95, 0.06, DEEP), B(5.8, 0.035, 0.04, 0, 2.92, 0.12, CYAN, g="glow"), B(5.8, 0.16, 0.2, 0, 4.64, 0.1, DEEP)] + [q for i in range(4) for q in (ring(-2.1 + i * 1.4, 1.7 + (i % 2) * 0.5, 0.04, 0.3 - 0.06 * (i % 2), (CYAN, YEL, HOT, MINT)[i], 24), star(-2.1 + i * 1.4, 1.7 + (i % 2) * 0.5, 0.04, 0.22, (YEL, HOT, CYAN, LIL)[i]))], at=(s * 3.7, 0), ry=-90 * s, block=False, shadow=False))

# The door.
p = [B(1.02, 2.1, 0.05, 0, 0, 0.02, "#a9b8ff", g="pane"), S(0.09, 0.09, 0.01, -0.2, 1.5, 0.05, "#ffb0dc", n=10, g="glow"), S(0.06, 0.06, 0.01, 0.22, 1.2, 0.05, "#a9f2ff", n=9, g="glow"), S(0.05, 0.05, 0.01, 0.1, 1.75, 0.05, "#fff0c4", n=9, g="glow")] + [B(0.08, 2.14, 0.1, s * 0.54, 0, 0.05, VIO) for s in (-1, 1)] + [B(1.16, 0.09, 0.1, 0, 2.12, 0.05, VIO), B(1.0, 0.28, 0.06, 0, 0, 0.05, VIO), B(0.035, 0.4, 0.05, 0.36, 0.9, 0.09, GOLD), B(1.3, 0.02, 0.7, 0, 0.0, 0.55, HOT, r=0.01), F("star", 0.42, 0.42, 0.012, 0, 0.012, 0.75, YEL, n=3, e=[-90, 0, 0])]
put(p, -2.4, BACK); tap("door", "Go outside", "door", (-2.4, 0, -2.85), (1.1, 2.15, 0.25), (-2.4, -2.2), "go:as-neon.as-arcade")

# ---------- the claw machine: floor of the toys at 0.95, inside 1.5 by 0.9 ----------
CX, CZ = -0.55, -2.3
p = [B(1.86, 0.86, 1.1, 0, 0, 0, HOT, r=0.04), B(1.9, 0.09, 1.14, 0, 0.86, 0, WHITE, r=0.02), B(1.7, 0.03, 0.95, 0, 0.94, 0, "#ffe3f0"), B(1.72, 1.36, 0.03, 0, 0.95, -0.5, "#a48bf0", g="glow"), B(1.86, 0.42, 1.1, 0, 2.31, 0, HOT, r=0.04), B(1.66, 0.28, 0.03, 0, 2.38, 0.56, "#fff0c8", g="glow"), B(1.6, 0.03, 0.9, 0, 2.29, 0, "#fff6d8", g="glow")]
p += [B(0.06, 1.36, 0.06, sx * 0.89, 0.95, sz * 0.5, WHITE) for sx in (-1, 1) for sz in (-1, 1)] + [B(0.03, 1.36, 0.02, sx * 0.89, 0.95, 0.54, CYAN, g="glow") for sx in (-1, 1)]
p += [q for i, (x, c) in enumerate(((-0.55, YEL), (0, CYAN), (0.55, MINT))) for q in (F("heart" if i % 2 == 0 else "star", 0.2, 0.2, 0.03, x, 2.42, 0.58, (HOT, VIO, HOT)[i], n=4),)]
p += [star(-0.5 + i * 0.5, 1.75 + (i % 2) * 0.22, -0.47, 0.2, ("#d9ccff", "#ffe07a", "#d9ccff")[i]) for i in range(3)]
# The front: a panel with stick and button, and the door for the prize on the left.
p += [B(0.95, 0.1, 0.3, 0.35, 0.74, 0.64, WHITE, r=0.03, e=[14, 0, 0]), C(0.018, 0.13, 0.15, 0.84, 0.66, "#d9deea", n=7), S(0.05, 0.05, 0.05, 0.15, 0.94, 0.66, YEL, n=10), C(0.07, 0.035, 0.52, 0.83, 0.67, HOT, n=16), B(0.52, 0.4, 0.03, -0.52, 0.2, 0.55, DARK, r=0.02), B(0.58, 0.46, 0.02, -0.52, 0.17, 0.545, YEL, r=0.02), star(0.35, 0.45, 0.56, 0.3, "#ffd3e6", None)]
put(p, CX, CZ, block=[1.95, 1.3], shadow=True); tap("claw", "Claw machine", "as-claw", (CX, 0, CZ), (1.9, 2.7, 1.1), (CX, -1.15), "claw", face=180)

# ---------- the drum machine: a big drum on a stand, a round screen behind ----------
DX, DZ = 1.35, -2.0
p = [B(1.5, 0.14, 1.0, 0, 0, 0, VIO, r=0.03), B(1.5, 0.03, 0.03, 0, 0.1, 0.51, CYAN, g="glow"), B(1.4, 2.0, 0.24, 0, 0.14, -0.73, DEEP, r=0.04), C(0.6, 0.03, 0, 1.72, -0.6, "#57b8f0", n=30, e=[90, 0, 0], g="glow"), C(0.44, 0.032, 0, 1.72, -0.595, "#9fe0ff", n=28, e=[90, 0, 0], g="glow"), star(0, 1.72, -0.56, 0.5, "#fff3b0"), O(0.62, 0.045, 0, 1.72, -0.59, YEL, n=34, g="glow"), B(1.5, 0.3, 0.4, 0, 2.3, -0.63, HOT, r=0.05), star(-0.45, 2.45, -0.41, 0.2, YEL), star(0.45, 2.45, -0.41, 0.2, YEL), star(0, 2.45, -0.41, 0.24, WHITE)]
# The drum: red lacquer, brass nails around the skin, tilted to the player. Its skin is at 0.92.
p += [q for s in (-1, 1) for q in (B(0.1, 0.62, 0.5, s * 0.5, 0.12, 0.2, "#7c4c38", r=0.02), B(0.16, 0.06, 0.6, s * 0.5, 0.12, 0.2, "#7c4c38"))]
put(p, DX, DZ, block=[1.55, 1.1], shadow=True); tap("drum", "Big drum", "an-drum", (DX, 0, DZ), (1.5, 2.5, 1.0), (DX, -0.95), "drum", face=180)

# ---------- the sticker booth: a curtain, a lit frame, sample stickers ----------
PX = 2.98
p = [B(1.3, 2.3, 0.9, 0, 0, -0.02, PINK, r=0.05), B(0.62, 1.7, 0.04, -0.22, 0.12, 0.44, "#5a3f8f"), B(0.6, 1.68, 0.02, -0.22, 0.13, 0.455, "#fff0e4", g="glow"), B(1.36, 0.3, 0.98, 0, 2.18, 0, WHITE, r=0.05), B(0.05, 1.8, 0.05, -0.56, 0.1, 0.46, WHITE), B(0.05, 1.8, 0.05, 0.12, 0.1, 0.46, WHITE), B(0.4, 1.75, 0.03, 0.38, 0.12, 0.44, "#ffd3e6")]
p += [S(0.036, 1.62 / 2, 0.034, -0.49 + i * 0.062, 0.16, 0.48, (HOT, "#ff7fba")[i % 2], n=7) for i in range(4)] + [C(0.014, 0.72, -0.22, 1.86, 0.49, GOLD, n=6, e=[0, 0, 90])]
for i in range(6): x, y = 0.29 + (i % 2) * 0.17, 1.42 - (i // 2) * 0.3; p += [B(0.14, 0.2, 0.012, x, y, 0.462, WHITE, e=[0, 0, (-6, 5, 4)[i % 3]]), B(0.11, 0.13, 0.013, x, y + 0.05, 0.466, (CYAN, YEL, LIL, MINT, HOT, "#ffb79e")[i], e=[0, 0, (-6, 5, 4)[i % 3]]), S(0.034, 0.036, 0.008, x, y + 0.08, 0.476, ("#ffd9bd", "#a8714d", "#f0bf98")[i % 3], n=8), S(0.04, 0.028, 0.007, x, y + 0.115, 0.474, ("#3d2a28", "#1f1a28", "#8a5a3c")[i % 3], n=7)]
p += [q for i in range(7) for q in (S(0.035, 0.035, 0.03, -0.57 + i * 0.19, 2.295, 0.5, (YEL, WHITE, CYAN)[i % 3], n=7, g="glow"),)] + [F("heart", 0.36, 0.32, 0.06, 0, 2.44, 0.35, HOT, n=5), ring(0, 2.6, 0.35, 0.26, YEL, 24)]
put(p, PX, -2.35, block=[1.35, 1.0], shadow=True); tap("photo", "Sticker photos", "an-photo", (PX, 0, -2.35), (1.3, 2.4, 0.9), (PX - 0.1, -1.3), "photo", face=180)

# ---------- toys on a wall shelf and in a big bowl ----------
p = [B(2.9, 0.05, 0.36, 0, 0, 0.18, VIO), B(2.9, 0.03, 0.02, 0, -0.03, 0.36, YEL, g="glow")] + [q for i in range(6) for q in plush(-1.2 + i * 0.48, 0.05, 0.19, i * 2 + 1, 0.95)]
props.append(prop([dict(q, p=[q.get("p", [0, 0, 0])[0], q.get("p", [0, 0, 0])[1] + 1.55, q.get("p", [0, 0, 0])[2]]) for q in p], at=(-3.7, 0.7), ry=90, block=False, shadow=False))
p = [C(0.5, 0.42, 0, 0, 0, CYAN, top=0.62, n=22), O(0.62, 0.035, 0, 0.42, 0, WHITE, n=24, e=[90, 0, 0])] + [q for i in range(6) for q in plush(math.cos(i * 1.05) * 0.36, 0.34, math.sin(i * 1.05) * 0.3, i, 1.0)] + [q for q in plush(0, 0.55, 0.02, 2, 1.15)]
put(p, -2.85, 0.35, block=[1.2, 1.2], shadow=True)
# Round seats of light, and stars hanging from above.
seat = [C(0.24, 0.36, 0, 0, 0, DEEP, n=16), C(0.27, 0.1, 0, 0.34, 0, HOT, n=18), C(0.25, 0.03, 0, 0.02, 0, CYAN, n=16, g="glow")]
props.append(prop(seat, many=[[2.9, 0.5], [2.55, 1.15]], block=[0.55, 0.55], shadow=True))
taps.append({"id": "seat", "label": "Sit down", "icon": "seat", "at": [2.9, 0, 0.5], "box": [0.55, 0.6, 0.55], "stand": [2.25, 0.5], "act": "sit", "seat": {"p": [2.9, 0.46, 0.5], "ry": -25}})
p = [q for x, y, z, k, c in ((-1.7, 3.3, -0.9, 0.42, YEL), (-0.7, 3.75, -1.1, 0.3, PINK), (0.3, 3.2, -0.8, 0.36, CYAN), (1.2, 3.7, -1.0, 0.44, YEL), (2.1, 3.25, -0.9, 0.32, LIL), (-2.6, 3.8, -1.0, 0.3, MINT)) for q in (star(x, y, z, k, c), C(0.006, 4.65 - y - k / 2, x, y + k / 2 - 0.02, z, "#8a80cc", n=4))]
put(p, 0, 0)
PLACE = {"id": "as-arcade", "name": "Claw arcade", "icon": "as-claw", "kind": "room", "area": [-3.4, -2.6, 3.4, 2.7], "room": {"w": 7.4, "d": 5.8, "h": 4.7, "wall": "#4c449a", "wall2": "#544ca6", "wallPat": "stripe", "floor": "#4a4190", "floor2": "#584fa4", "floorPat": "stars", "trim": "#6f62d0"}, "view": {"tall": 4.4, "wide": 4, "pitch": 14, "portrait": {"tall": 6.5, "wide": 3.05, "pitch": 17, "y": 1.85}}, "arrive": {"start": {"at": [-2.4, -1.4], "face": 0}},
         "lamps": [{"at": [CX, 1.9, -1.2], "col": "#ffb0d8", "r": 4.0, "always": True}, {"at": [DX, 1.9, -1.1], "col": "#a9d8ff", "r": 3.8, "always": True}, {"at": [PX, 1.9, -1.2], "col": "#ffd9c0", "r": 3.2, "always": True}, {"at": [-2.4, 2.2, 0.2], "col": "#d9b8ff", "r": 4.2, "always": True}, {"at": [0.6, 2.6, 1.4], "col": "#ffc4e4", "r": 4.6, "always": True}], "props": props, "taps": taps}


def trim(parts):
    for q in parts:
        d = q.get("d", [1])[0]; cap = {"ball": 5 if d < 0.03 else 7 if d < 0.1 else 12, "cyl": 6 if d < 0.02 else 9 if d < 0.07 else 36}.get(q["s"])
        if cap and q.get("n", 99) > cap: q["n"] = cap


if __name__ == "__main__":
    for q in props: trim(q.get("parts") or [])
    save(os.path.join(os.path.dirname(__file__), "../src/data/places/as-arcade.json"), PLACE)
