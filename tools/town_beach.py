"""The beach: boardwalk in front, sand, then the sea. Pier with a big wheel on the left, lifeguard tower and volleyball on the right. x -17…17, water from z = -6."""
import math, random
from townkit import *
import town_beachhouse

r = random.Random(9)
props, taps, lamps = [], [], []
W_, A_, S_, U_ = ["winter"], ["autumn"], ["spring"], ["summer"]
WARM = ["spring", "summer", "autumn"]; COLD = ["autumn", "winter"]
def put(parts=None, **k): props.append(prop(parts, **k))
def quiet(parts=None, **k): props.append(prop(parts, block=False, shadow=False, **k))
def blob(x, z, w, d, n=8, wob=0.15): return [[x + math.sin(a) * w * (1 + wob * math.sin(a * 3)), z + math.cos(a) * d] for a in [i * 2 * math.pi / n for i in range(n)]]

ground = [
    {"r": [-70, -8.5, 70, 40], "c": "sand"},
    *[{"pts": blob(x, z, w, w * 0.28), "c": "#f1d59f"} for x, z, w in ((-9, -4.6, 2.4), (-2, -3.6, 3), (4, -0.6, 2.6), (10, -3.8, 2.4), (15, 0.6, 2.2), (-5.5, 0.8, 2), (20, -3, 3))],
    *[{"pts": blob(x, z, w, w * 0.3), "c": "#fcedc9"} for x, z, w in ((-5.5, -1.8, 2.4), (1.4, -4.6, 1.8), (7.6, -1.2, 2.2), (12.4, -4.9, 1.8), (-14, 0.2, 2.2))],
    *[{"pts": blob(x, z, w, w * 0.34), "c": "#ffffff", "season": W_} for x, z, w in ((-6, -1.6, 3.4), (2.6, 0.5, 3.0), (9.5, -2.6, 3.6), (15.5, -0.6, 2.6), (-14, 0.6, 2.6), (22, -2, 4), (-22, 0, 5))],
    {"r": [-70, 2.5, 70, 5.4], "c": "#e3b98a", "c2": "#c08c5f", "pat": "planks"},
    {"r": [-70, 2.42, 70, 2.56], "c": "#b9825a"}, {"r": [-70, 5.36, 70, 5.55], "c": "#b9825a"},
    {"r": [-70, 5.55, 70, 40], "c": "sand"},
    *[{"pts": blob(x, 7.0 + (x % 3) * 0.35, 1.7 + (x % 2) * 0.5, 0.42), "c": ("grass", "grass2")[x % 2]} for x in range(-21, 22, 3)],
]

# ---------- boardwalk ----------
rail = []
for a, b in ((-34, -14.6), (-11.4, -6.0), (-3.0, 3.2), (6.2, 7.75), (14.2, town_beachhouse.PATH[0]), (town_beachhouse.PATH[1], 34)):
    n = max(1, round((b - a) / 1.7)); s = (b - a) / n
    for i in range(n + 1):
        x = a + i * s
        rail += [C(0.07, 0.85, x, 0, 0, "#fff4f8", n=6), S(0.09, 0.08, 0.09, x, 0.83, 0, "#ff8fb8" if i % 2 else "#6fcbe8", n=6)]
        if i < n:
            rail.append(T(0.022, sag(x, 0.74, 0, x + s, 0.74, 0, 0.14, 4), "#d9a877", n=2))
quiet(rail, at=(0, 2.45))
props += [prop([B(0.1, 0.1, 0.1, 0, -0.4, 0, "sand")], at=((a + b) / 2, 2.45), block=[b - a, 0.1], shadow=False) for a, b in ((-17.5, -14.6), (-11.4, -6.0), (-3.0, 3.2), (6.2, 7.75), (14.2, town_beachhouse.PATH[0]), (town_beachhouse.PATH[1], 24.2))]
LAMPS = [-16.2, -8.6, -2.9, 7.0, 15.6]
put(use="lamp-post", many=[[x, 2.75, 0, 0.95] for x in LAMPS], col=["#2f6f8f"]); lamps += [{"at": [x, 2.5, 2.9], "r": 3.6} for x in LAMPS]
put(use="park-bench", at=(-10.2, 4.75 - 1.6), ry=0, col=["#fff4f8", "#2f6f8f"]); put(use="park-bench", at=(11.9, 3.15), ry=0, col=["#ff9ec4", "#2f6f8f"])
taps.append({"id": "bench", "label": "Sit down", "icon": "seat", "at": [11.9, 0, 3.15], "box": [1.7, 1.0, 0.6], "act": "sit", "seat": {"p": [11.9, 0.48, 3.17]}})
taps.append({"id": "bench2", "label": "Sit down", "icon": "seat", "at": [-10.2, 0, 3.15], "box": [1.7, 1.0, 0.6], "act": "sit", "seat": {"p": [-10.2, 0.48, 3.17]}})
put(use="planter-box", many=[[-5.3, 2.9, 0, 0.9], [14.7, 2.9, 0, 0.9]], col=["#6fcbe8", "#ff8fb8", "#ffd95e"])
# signpost that opens the map
put([C(0.06, 2.3, 0, 0, 0, "#a86a45", n=8), S(0.1, 0.1, 0.1, 0, 2.28, 0, "gold", n=8), B(0.95, 0.28, 0.06, 0.28, 1.8, 0.05, "#ff8fb8", r=0.03, e=[0, 0, 4]), K(0.2, 0.18, 0.86, 1.88, 0.05, "#ff8fb8", n=4, e=[0, 0, -86], sc=[1, 1, 0.3]), B(0.85, 0.26, 0.06, -0.26, 1.44, 0.05, "#6fcbe8", r=0.03, e=[0, 0, -3]), B(0.8, 0.26, 0.06, 0.24, 1.08, 0.05, "#ffd95e", r=0.03, e=[0, 0, 3])]
    + move([F("leaf", 0.12, 0.18, 0.03, 0, 0, 0, "#fff4f8"), F("heart", 0.17, 0.16, 0.03, 0.3, 0, 0, "#fff4f8")], 0.15, 1.94, 0.1) + move([F("star", 0.18, 0.18, 0.03, 0, 0, 0, "#fff4f8")], -0.35, 1.57, 0.1) + move([F("cloud", 0.26, 0.2, 0.03, 0, 0, 0, "#fff4f8")], 0.3, 1.22, 0.1), at=(3.9, 2.95), block=[0.4, 0.3])
taps.append({"id": "map", "label": "Map", "icon": "map", "at": [3.9, 0, 2.95], "box": [1.3, 2.4, 0.4], "stand": [3.9, 3.7], "act": "sheet:map"})

# ---------- pier ----------
PX = -13
Z0, Z1 = -4.6, -23
pier = [B(3.2, 0.12, Z0 - Z1, 0, 0.28, (Z0 + Z1) / 2, "#d9a877")] + [B(3.2, 0.02, 0.05, 0, 0.4, Z0 - 0.4, "#b9825a", rep=[44, 0, 0, -0.41])]
for i in range(9):
    z = Z0 - 0.2 - i * 2.25
    for s in (-1, 1):
        pier += [C(0.11, 1.5, s * 1.55, -0.45, z, "#fff4f8", n=8), S(0.14, 0.12, 0.14, s * 1.55, 1.05, z, "#6fcbe8", n=8), C(0.13, 0.35, s * 1.55, -0.1, z, "#8f82ad", n=8)]
        if i < 8:
            pier += [T(0.03, [[s * 1.55, 0.95, z], [s * 1.55, 0.95, z - 2.25]], "#fff4f8", n=1), T(0.025, [[s * 1.55, 0.65, z], [s * 1.55, 0.65, z - 2.25]], "#fff4f8", n=1)]
            if i % 2 == 0:
                pier += [C(0.05, 2.6, s * 1.55, 0.95, z, "#fff4f8", n=6)] + bulbs((s * 1.55, 3.5, z), (s * 1.55, 3.5, z - 4.5), 0.55, 8, size=0.07)
    if i % 2 == 0:
        pier += bulbs((-1.55, 3.5, z), (1.55, 3.5, z), 0.4, 7, size=0.06) + [H(1.5, 0, 0.42, z, "#ffb866", b=1.6, flat=True)]
pier += [B(2.6, 0.14, 1.0, 0, 0.0, Z0 + 0.4, "#d9a877", e=[-22, 0, 0])]
# entrance arch with a shining sun
pier += [C(0.12, 3.3, s * 1.75, 0, Z0 + 0.15, "#ff8fb8", n=10) for s in (-1, 1)] + [O(1.75, 0.09, 0, 3.25, Z0 + 0.15, "#ff8fb8", n=22, arc=180)] + move([C(0.55, 0.12, 0, -0.06, 0, "#ffd95e", n=22, e=[90, 0, 0])] + [K(0.13, 0.26, math.sin(a) * 0.74, math.cos(a) * 0.74 - 0.13, 0, "#ffd95e", n=4, e=[0, 0, -math.degrees(a)]) for a in [i * math.pi / 5 for i in range(10)]] + [S(0.05, 0.07, 0.03, s * 0.17, 0.03, 0.08, "ink", n=6) for s in (-1, 1)] + [T(0.025, [[-0.18, -0.1, 0.08], [0, -0.2, 0.09], [0.18, -0.1, 0.08]], "ink", n=3)], 0, 4.75, Z0 + 0.2, 0.95) + [H(1.8, 0, 4.7, Z0 + 0.3, "#ffb84e")]
quiet(pier, at=(PX, 0))
props += [prop([B(0.1, 0.1, 0.1, 0, -0.6, 0, "sand")], many=[[PX - 1.6, -9.2], [PX + 1.6, -9.2]], block=[0.16, 9.4], shadow=False)]
# pavilion and big wheel at the far end
deck = [B(15, 0.2, 9, 0, 0.22, 0, "#d9a877")] + [C(0.2, 1.3, x, -0.9, 4.2, "#8f82ad", n=8) for x in (-7, -3.5, 0, 3.5, 7)]
for x, w, h, c, c2 in ((-4.8, 3.4, 2.6, "#8fdcc4", "#fff4f8"), (5.0, 3.6, 2.4, "#ffc4d9", "#ff5a92")):
    deck += [B(w, h, 2.6, x, 0.4, 1.0, c), part("cone", [w * 0.78, 1.5], [x, 0.4 + h, 1.0], c2 if c2 != "#fff4f8" else "#ff9d4d", n=4, e=[0, 45, 0]), S(0.14, 0.14, 0.14, x, 1.85 + h, 1.0, "gold", n=8), B(w * 0.7, 1.0, 0.06, x, 1.1, 2.32, "#ffdf9a", g="pane"), H(2.4, x, 1.6, 2.6, "#ffae5e")]
    deck += [B(w / 7, 0.05, 0.8, x - w / 2 + (i + 0.5) * w / 7, 2.35, 2.6, ("#ff8fb8", "#fff4f8")[i % 2], e=[24, 0, 0]) for i in range(7)]
quiet(deck, at=(PX - 1, -26.5))
quiet([T(0.12, [[s * 1.9, 0.4, 0.5], [0, 5.4, 0.5]], "#fff4f8") for s in (-1, 1)] + [T(0.12, [[s * 1.9, 0.4, -0.5], [0, 5.4, -0.5]], "#e8d9f2") for s in (-1, 1)], at=(PX - 1, -27))
RW = 4.1
wheel = [O(RW, 0.09, 0, 0, z, "#cdb1ff", n=36) for z in (-0.3, 0.3)] + [O(RW * 0.55, 0.05, 0, 0, 0.3, "#ff8fb8", n=26), C(0.4, 0.9, 0, -0.45, 0, "#ff5a92", n=16, e=[90, 0, 0])]
for i in range(12):
    a = i * math.pi / 6
    wheel += [T(0.035, [[0, 0, 0.3], [math.sin(a) * RW, math.cos(a) * RW, 0.3]], "#fff4f8", n=1)]
for i in range(36):
    a = i * math.pi / 18
    wheel.append(S(0.1, 0.1, 0.07, math.sin(a) * RW, math.cos(a) * RW - 0.1, 0.42, ("#ffe08a", "#ff8fb8", "#8fe0ff")[i % 3], n=6, g="glow"))
wheel += [H(1.5, math.sin(a) * RW, math.cos(a) * RW, 0.5, ("#ffb84e", "#ff5a9a", "#4eb8ff")[i % 3], n=10) for i, a in enumerate([k * math.pi / 6 for k in range(12)])]
props.append(prop(wheel, at=(PX - 1, 5.5, -27), id="wheel", block=False, shadow=False))
# The dance club out in the sea (src/world/club/dome.ts), over a bridge from the end of the pier.
taps.append({"id": "club", "label": "Dance club", "icon": "cb-club", "at": [-11.0, 0.4, -11.4], "box": [1.2, 1.2, 1.2], "stand": [PX + 1.0, -10.6], "act": "club"})
taps.append({"id": "dome", "label": "Dance club", "at": [-1.6, 0, -19.4], "box": [9.0, 5.8, 1], "stand": [PX + 1.0, -10.6], "act": "club"})
taps.append({"id": "scope", "label": "Look out", "icon": "spyglass", "at": [PX + 0.9, 0.4, -12.2], "box": [0.7, 1.5, 0.7], "stand": [PX + 0.2, -11.9], "act": "scope"})
quiet([C(0.05, 0.9, 0, 0, 0, "#8f82ad", n=8), C(0.18, 0.05, 0, 0, 0, "#8f82ad", n=12), C(0.09, 0.6, 0, 0.85, 0, "#5b459c", top=0.13, n=12, e=[-72, 0, 0]), C(0.14, 0.06, 0, 1.18, -0.3, "gold", n=12, e=[-72, 0, 0])], at=(PX + 0.95, 0.4, -12.25))
lamps += [{"at": [PX, 2.6, -6], "r": 4.5}, {"at": [PX, 2.6, -11], "r": 4}]

# ---------- loungers, umbrellas ----------
for i, (x, z, a, b, c) in enumerate(((-6.3, -1.9, "#ff8fb8", "#fff4f8", "#ff5a92"), (-1.7, -2.3, "#6fcbe8", "#fff4f8", "#ffd95e"), (1.6, -1.6, "#ffc94d", "#fff4f8", "#ff8a73"))):
    put(use="beach-umbrella", at=(x, z - 0.35), ry=i * 20, col=[a, b, c], season=["spring", "summer"] if i else WARM, block=[0.25, 0.25])
    for s in ((-1, 1) if i == 0 else (1,)):
        lx = x + s * 0.82
        put(use="lounger", at=(lx, z), ry=s * -6, col=[a if s > 0 else "#cdb1ff", "#fff4f8", c], season=WARM)
        taps.append({"id": f"rest{i}{'a' if s < 0 else ''}", "label": "Lie down", "icon": "lounger", "at": [lx, 0, z], "ry": s * -6, "box": [0.75, 0.9, 1.9], "stand": [lx + s * 0.75, z + 0.7], "act": "sit", "seat": {"p": [lx, 0.46, z + 0.2], "ry": s * -6, "pose": "lie"}, "season": WARM})
quiet([B(1.0, 0.02, 1.7, 0, 0, 0, "#ff8a73"), *[B(1.0, 0.012, 0.16, 0, 0.014, -0.6 + i * 0.4, "#fff4f8") for i in range(4)]], at=(-0.4, -0.2), ry=20, season=["summer"])
quiet([S(0.19, 0.17, 0.12, 0, 0, 0, "#cdb1ff", n=12), O(0.13, 0.018, 0, 0.32, 0, "#9a72e8", n=14), S(0.1, 0.05, 0.05, 0.03, 0.3, 0.02, "#ffd95e", n=8)], at=(-5.05, -0.7), season=["spring", "summer"])

# ---------- ice cream stand ----------
IX, IZ = -8.0, -0.6
st = [B(2.7, 1.05, 1.5, 0, 0, 0, "#ff9ec4", r=0.05), B(2.9, 0.09, 1.75, 0, 1.03, 0.05, "#fff4f8", r=0.03), B(2.7, 1.35, 0.1, 0, 1.1, -0.7, "#8fdcc4")] + [B(0.12, 1.35, 0.12, x, 1.1, z, "#fff4f8") for x in (-1.28, 1.28) for z in (-0.65, 0.65)] + [B(2.5, 0.09, 0.02, 0, 0.2 + i * 0.26, 0.76, "#ffc4d9") for i in range(3)]
st += [B(0.36, 0.05, 1.35, -1.26 + i * 0.36, 2.5, 0.52, "#ff5a92" if i % 2 == 0 else "#fff4f8", e=[16, 0, 0]) for i in range(8)] + [B(0.36, 0.05, 1.0, -1.26 + i * 0.36, 2.52, -0.5, "#ff5a92" if i % 2 == 0 else "#fff4f8", e=[-16, 0, 0]) for i in range(8)] + [S(0.18, 0.1, 0.02, -1.26 + i * 0.36, 2.2, 1.17, "#ff5a92" if i % 2 == 0 else "#fff4f8", n=8) for i in range(8)]
st += [q for i, c in enumerate(("#ff9ec4", "#fff4dc", "#9be8cc", "#8a5a44", "#cdb1ff", "#ffd95e")) for q in (C(0.15, 0.1, -0.9 + i * 0.36, 1.12, 0.45, "white", n=12), S(0.135, 0.1, 0.135, -0.9 + i * 0.36, 1.17, 0.45, c, n=10))]
st += move([K(0.32, 0.95, 0, -0.95, 0, "#f0b46a", n=14, e=[180, 0, 0]), S(0.42, 0.36, 0.4, 0, -0.12, 0, "#ff9ec4", n=18), S(0.35, 0.3, 0.33, 0, 0.36, 0, "#fff4dc", n=16), S(0.27, 0.24, 0.26, 0, 0.78, 0, "#9be8cc", n=14), S(0.08, 0.08, 0.08, 0, 1.22, 0, "red", n=8), H(1.2, 0, 0.3, 0.5, "#ff7fae")], 0, 3.5, -0.1, 0.95)
st += bulbs((-1.4, 2.35, 1.2), (1.4, 2.35, 1.2), 0.18, 8, ("#ffe08a", "#ff9ec4", "#8fe0ff"), size=0.05)
st += [q for i, x in enumerate((-0.8, -0.3, 0.3, 0.8)) for q in (K(0.06, 0.2, x, 1.75, -0.6, "#f0b46a", n=8, e=[180, 0, 0]), S(0.09, 0.08, 0.06, x, 1.92, -0.6, ("#ff9ec4", "#8a5a44", "#cdb1ff", "#fff4dc")[i], n=8))]
put(st, at=(IX, IZ), block=[2.8, 1.6]); taps.append({"id": "stand", "label": "Ice cream", "icon": "icecream", "at": [IX, 0, IZ], "box": [2.9, 2.6, 1.7], "stand": [IX, 0.85], "act": "treat", "season": WARM}); taps.append({"id": "stand", "label": "Hot cocoa", "icon": "cocoa", "at": [IX, 0, IZ], "box": [2.9, 2.6, 1.7], "stand": [IX, 0.85], "act": "treat2", "season": W_})
lamps.append({"at": [IX, 2.0, 0.6], "r": 3.4, "col": "#ffc0d8"})

# ---------- lifeguard tower ----------
TX, TZ = 6.4, -3.6
tw = [T(0.07, [[sx * 1.0, 0, sz * 0.85], [sx * 0.72, 1.7, sz * 0.62]], "#fff4f8", n=1) for sx in (-1, 1) for sz in (-1, 1)] + [T(0.04, [[-0.95, 0.3, 0.8], [0.75, 1.6, 0.65]], "#fff4f8", n=1), T(0.04, [[0.95, 0.3, 0.8], [-0.75, 1.6, 0.65]], "#fff4f8", n=1), B(2.0, 0.12, 1.7, 0, 1.68, 0, "#e2574f"), B(1.7, 1.75, 0.08, 0, 1.8, -0.7, "#ffd95e"), B(0.08, 1.75, 1.0, -0.82, 1.8, -0.25, "#ffd95e"), B(0.08, 1.75, 1.0, 0.82, 1.8, -0.25, "#ffd95e")]
tw += [B(2.2, 0.1, 1.3, 0, 3.57, -0.1, "#e2574f", e=[8, 0, 0]), B(2.24, 0.1, 0.12, 0, 3.49, 0.56, "#fff4f8")] + [C(0.03, 0.55, x, 1.8, 0.78, "#fff4f8", n=6) for x in (-0.92, 0.92)] + [B(0.55, 0.05, 0.05, x, 2.3, 0.78, "#fff4f8") for x in (-0.66, 0.66)]
tw += [B(0.05, 1.95, 0.05, x, 0, 1.12, "#fff4f8", e=[-16, 0, 0]) for x in (-0.28, 0.28)] + [B(0.56, 0.05, 0.05, 0, 0.3 + i * 0.36, 1.28 - i * 0.1, "#fff4f8") for i in range(4)]
tw += [O(0.26, 0.075, -1.02, 1.05, 0.82, "#ff7f4e", n=18), B(0.16, 0.18, 0.17, -1.02, 1.22, 0.82, "#fff4f8"), B(0.16, 0.18, 0.17, -1.02, 0.7, 0.82, "#fff4f8"), C(0.025, 1.5, 0.95, 3.55, -0.3, "#fff4f8", n=6), F("tri", 0.7, 0.55, 0.03, 1.28, 4.75, -0.3, "#ff5a92", n=1, e=[0, 0, 90], g="sway"), B(0.6, 0.06, 0.4, 0, 2.18, -0.25, "#fff4f8"), B(0.5, 0.4, 0.05, 0, 1.8, -0.2, "#fff4f8")]
put(tw, at=(TX, TZ), block=[2.1, 1.9]); taps.append({"id": "tower", "label": "Climb up", "icon": "wave" if False else "spyglass", "at": [TX, 0, TZ], "box": [2.2, 3.75, 2.0], "stand": [TX, -1.8], "act": "tower"})
# surfboards
put(use="surfboard", at=(3.6, -4.2), ry=8, col=["#ff8fb8", "#fff4f8", "#ffd95e"], block=[0.4, 0.3]); put(use="surfboard", at=(4.3, -4.1), ry=-6, col=["#6fcbe8", "#ffd95e", "#fff4f8"], block=[0.4, 0.3], sc=1.06)
props.append(prop(use="surfboard", at=(2.9, -4.1), ry=-4, col=["#ffc94d", "#fff4f8", "#ff5a92"], id="board", block=[0.4, 0.3]))
quiet([S(0.5, 0.12, 0.3, 0, -0.03, 0, "#f1d59f", n=10)], many=[[2.9, -4.05], [3.6, -4.15], [4.3, -4.05]])
taps.append({"id": "surf", "label": "Surf", "icon": "surf", "at": [3.6, 0, -4.15], "box": [2.1, 2.1, 0.5], "stand": [3.4, -3.3], "act": "surf", "season": WARM})
# the surf shop: a little shack right by the boards, its door to the boardwalk
SX, SZ = 9.1, 1.0
WDS = ("#8fe0d6", "#7fd4ca")
sk = [B(3.5, 0.2, 2.1, 0, 0, -0.95, "#e6c9a4"), B(3.3, 2.75, 1.8, 0, 0.2, -0.95, WDS[0])] + [B(3.32, 0.04, 1.82, 0, 0.2 + i * 0.34, -0.95, WDS[1]) for i in range(1, 8)] + [B(0.14, 2.75, 0.14, x, 0.2, -0.03, "#fffaf0") for x in (-1.62, 1.62)]
sk += [B(3.9, 0.12, 2.5, 0, 2.93, -0.85, "#fffaf0"), F("tri", 3.7, 0.95, 2.0, 0, 3.5, -0.95, WDS[0], n=1, e=[0, 0, 180]), *[B(2.2, 0.13, 2.5, s * 0.98, 3.4, -0.85, "#ff7a6b", e=[0, 0, -s * 27]) for s in (-1, 1)]]
# door with a round window, and the two panes left and right of it
sk += [B(1.36, 2.36, 0.1, 0, 0.2, 0.0, "#fffaf0"), B(1.12, 2.2, 0.08, 0, 0.2, 0.04, "#ff7a6b"), C(0.36, 0.06, 0, 1.6, 0.06, "#fffaf0", n=18, e=[90, 0, 0]), C(0.29, 0.07, 0, 1.6, 0.065, "#ffdf9a", n=18, e=[90, 0, 0], g="pane"), B(0.8, 0.5, 0.03, 0, 0.4, 0.08, "#ff9d8a"), C(0.022, 0.4, 0.42, 1.0, 0.13, "gold", n=6)]
for s in (-1, 1):
    sk += [B(0.8, 1.2, 0.08, s * 1.13, 1.0, -0.02, "#fffaf0"), B(0.66, 1.06, 0.08, s * 1.13, 1.07, 0.02, "#ffdf9a", g="pane"), B(0.86, 0.1, 0.24, s * 1.13, 0.9, 0.1, "#e0ac74")] + [S(0.12, 0.11, 0.1, s * 1.13 - 0.24 + i * 0.24, 0.97, 0.12, ("#ff8fb8", "#ffd95e", "#fff4f8")[i], n=7) for i in range(3)]
sk += [q for i in range(8) for c in (("#ff7a6b", "#fffaf0")[i % 2],) for q in (B(0.44, 0.05, 0.75, -1.54 + i * 0.44, 2.6, 0.32, c, e=[22, 0, 0]), S(0.22, 0.1, 0.02, -1.54 + i * 0.44, 2.36, 0.67, c, n=6))]
# the sign: a big board across the gable with a wave on it
sk += [S(1.5, 0.27, 0.07, 0, 3.32, 0.45, "#ffd95e", n=18), S(1.38, 0.2, 0.075, 0, 3.39, 0.455, "#fffaf0", n=18), T(0.045, [[-0.95 + i * 0.19, 3.57 + 0.09 * math.sin(i * 1.57), 0.54] for i in range(11)], "#1fb5ad", n=20, g="neon"), H(1.6, 0, 3.55, 0.6, "#8ffff2")]
sk += [H(1.3, 0, 1.4, 0.3, "#ffcf8a"), B(1.7, 0.12, 0.5, 0, 0, 0.3, "#f2dcbc"), B(1.2, 0.03, 0.4, 0, 0.12, 0.32, "#1fb5ad")]
put(sk, at=(SX, SZ)); props.append(prop([B(0.1, 0.1, 0.1, 0, -0.4, 0, "sand")], at=(SX, SZ - 0.95), block=[3.5, 2.0], shadow=False))
put(use="surfboard", at=(SX - 1.95, SZ - 0.1), ry=12, col=["#ff7a6b", "#fff4f8", "#ffd95e"], block=[0.3, 0.3]); put(use="surfboard", at=(SX + 1.95, SZ - 0.1), ry=-12, col=["#1fb5ad", "#fff4f8", "#ff8fb8"], block=[0.3, 0.3])
ground.append({"r": [SX - 0.8, SZ + 0.3, SX + 0.8, 2.5], "c": "#f2dcbc", "c2": "#d9b98c", "pat": "planks"})
taps.append({"id": "surfshop", "label": "Surf shop", "icon": "s-avboard", "at": [SX, 0.1, SZ + 0.1], "box": [1.4, 2.4, 0.4], "stand": [SX, SZ + 0.75], "act": "go:surfshop"})
lamps.append({"at": [SX, 2.1, SZ + 0.8], "r": 3.6, "col": "#ffd9a0"})
# volleyball
NX = 12.6
put([q for s in (-1, 1) for q in (C(0.05, 2.1, s * 1.9, 0, 0, "#ff5a92", n=8), S(0.08, 0.08, 0.08, s * 1.9, 2.08, 0, "gold", n=8))] + [B(3.8, 0.06, 0.03, 0, 1.95, 0, "#fff4f8"), B(3.8, 0.05, 0.03, 0, 1.25, 0, "#fff4f8")] + [B(0.015, 0.7, 0.015, -1.8 + i * 0.2, 1.27, 0, "#fff4f8") for i in range(19)] + [B(3.8, 0.015, 0.015, 0, 1.4 + i * 0.14, 0, "#fff4f8") for i in range(4)], at=(NX, -2.2), ry=0, block=[3.9, 0.15])
quiet([B(4.6, 0.012, 0.07, 0, 0, z, "#6fcbe8") for z in (-1.9, 1.7)] + [B(0.07, 0.012, 3.6, x, 0, -0.1, "#6fcbe8") for x in (-2.3, 2.3)], at=(NX, -2.2))
taps.append({"id": "volley", "label": "Play ball", "icon": "ball", "at": [NX, 0, -1.2], "box": [1.6, 1.4, 1.2], "stand": [NX, -1.1], "act": "volley"})
taps.append({"id": "castle", "label": "Build", "icon": "castle", "at": [-3.9, 0, -4.3], "box": [1.5, 1.1, 1.0], "stand": [-3.9, -3.2], "act": "castle", "season": WARM})
quiet([C(0.12, 0.2, 0, 0, 0, "#ff5a92", top=0.16, n=12), O(0.13, 0.012, 0, 0.2, 0, "#fff4f8", n=12, arc=180), B(0.05, 0.36, 0.03, 0.32, 0.0, 0.05, "#ffd95e", e=[0, 0, -30]), F("half", 0.15, 0.17, 0.03, 0.45, 0.33, 0.05, "#6fcbe8", n=4, e=[0, 0, 150])], at=(-2.8, -3.8), season=WARM)

# ---------- palms, rocks, lighthouse, islands, boats ----------
put(use="tree-palm", many=[[-16.8, 0.6, 0, 1.15], [-4.2, 1.2, 190, 0.95], [16.1, -5.9, 0, 1.1], [17.2, -6.2, 170, 1.2]])
quiet(use="tree-palm", many=[[25.6, -0.6, 20, 1.3], [-19.4, -2.4, 200, 1.3], [17.2, 0.2, 60, 1.25], [-20.4, 1.4, 10, 1.1]])
grassy = [K(0.03, 0.42 + 0.2 * (i % 3), math.sin(i * 2.4) * 0.2, 0, math.cos(i * 2.4) * 0.12, ("#9fcf7a", "#7dbb70", "#c3dd8a")[i % 3], n=3, g="sway", e=[math.cos(i * 2.4) * 14, 0, -math.sin(i * 2.4) * 18]) for i in range(9)]
quiet(grassy, many=[[x + r.uniform(-1, 1), r.uniform(5.9, 8.0), r.uniform(0, 180), r.uniform(0.8, 1.3)] for x in range(-20, 21, 1) for _ in range(2)] + [[-15.8, -0.2, 0], [-16.6, -4.0, 40, 1.2], [15.6, -4.4, 0, 1.2], [16.9, 1.4, 80, 1.1], [14.6, 0.5, 20, 0.9], [-4.8, 0.7, 60, 0.9], [-17.4, 2.0, 0, 1.0], [13.4, 1.6, 0, 0.9]])
quiet([q for i in range(5) for q in (C(0.01, 0.3, math.sin(i * 2) * 0.25, 0, math.cos(i * 2) * 0.12, "leaf", n=4, g="sway"), F("flower", 0.17, 0.17, 0.03, math.sin(i * 2) * 0.25, 0.32, math.cos(i * 2) * 0.12, ("#ff7fae", "#fff4f8", "#ffb35c")[i % 3], n=1, g="sway"))], many=[[x, 6.2 + (x % 3) * 0.3, 0, 1.2] for x in (-17, -14.6, -12.5, -10, -8, -5.4, -3.6, -1.4, 1, 3.2, 5.2, 7.4, 9.4, 11.6, 13.8, 16, 18)], season=WARM)
rocks = [S(0.9, 0.6, 0.7, 0, -0.1, 0, "#b7a5cf", n=10), S(0.6, 0.42, 0.55, 0.9, -0.1, 0.25, "#c9badd", n=9), S(0.5, 0.34, 0.42, -0.85, -0.1, 0.3, "#a592c2", n=9), S(0.3, 0.2, 0.3, 0.3, -0.05, 0.75, "#d6cae6", n=8)]
quiet(rocks, many=[[16.6, -6.6, 0, 1.1], [18.8, -8.4, 60, 1.7], [22, -10.5, 120, 2.4], [-17.6, -6.8, 30, 1.1], [-20.5, -9, 80, 1.8]])
LX, LZ = 19.5, -19
lh = [S(5.2, 1.7, 3.4, 0.6, -0.7, 0, "#b7a5cf", n=16), S(3.4, 1.5, 2.6, -1.8, -0.6, 0.6, "#c9badd", n=14), S(3.4, 0.5, 2.2, 0.6, 2.35, 0, "grass", n=14)]
for i in range(6):
    lh.append(C(1.0 - i * 0.08, 1.05, 0.6, 2.7 + i * 1.03, 0, "#fff4f8" if i % 2 else "#ff6f7f", top=0.92 - i * 0.08, n=16))
lh += [C(0.85, 0.14, 0.6, 8.9, 0, "#5b459c", n=16), C(0.42, 0.75, 0.6, 9.0, 0, "#fff3b8", n=12, g="glow"), part("cone", [0.75, 0.7], [0.6, 9.75, 0], "#ff6f7f", n=14), S(0.1, 0.12, 0.1, 0.6, 10.4, 0, "gold", n=8), H(3.0, 0.6, 9.4, 0.6, "#ffd98a"), B(2.0, 1.3, 1.4, 3.2, 2.7, 0.2, "#fff4f8"), part("cone", [1.7, 0.9], [3.2, 4.0, 0.2], "#ff9d4d", n=4, e=[0, 45, 0]), B(0.4, 0.5, 0.05, 3.2, 3.1, 0.92, "#ffdf9a", g="pane")]
quiet(lh, at=(LX, LZ))
props.append(prop([F("tri", 1.6, 9.5, 0.02, 0, 0, 0, "#fff3b8", n=1, g="halo")], at=(LX + 0.6, 9.4, LZ), id="beam", block=False, shadow=False)) if False else None
for x, z, w, h, c in ((-32, -33, 11, 3.2, "#a99be0"), (-22, -34, 8, 2.2, "#c2b2ec"), (30, -33, 12, 3.8, "#a99be0"), (12.5, -34.2, 6, 1.4, "#c9d2f4")):
    quiet([S(w * 0.5, h, 1.0, 0, -h * 0.9, 0, c, n=22), S(w * 0.3, h * 0.8, 1.0, w * 0.28, -h * 0.62, 0.2, c, n=18)], at=(x, z))
def boat(a, b): return [part("ball", [1.0, 0.32, 0.36], [0, -0.12, 0], a, n=14), B(1.7, 0.07, 0.6, 0, 0.36, 0, "#fff4f8", r=0.03), C(0.03, 2.4, 0, 0.3, 0, "#a86a45", n=5), F("sail", 1.2, 1.95, 0.04, 0.66, 1.6, 0, "#fff8f2", n=6), F("sail", 0.75, 1.55, 0.04, -0.43, 1.4, 0, b, n=6, e=[0, 180, 0])]
for n, x, z, k, a, b in (("boat1", 4, -17, 1.2, "#ff6f7f", "#ffc94d"), ("boat2", -5, -24, 1.4, "#5a9bf0", "#ff8fb8"), ("boat3", 11, -28, 1.5, "#7fd6b8", "#cdb1ff")):
    props.append(prop(boat(a, b), at=(x, z), id=n, sc=k, block=False, shadow=False, season=WARM if n != "boat1" else None))
quiet([S(0.22, 0.2, 0.22, 0, -0.08, 0, "#ff6f7f", n=10), C(0.16, 0.08, 0, 0.18, 0, "#fff4f8", n=10), C(0.02, 0.3, 0, 0.25, 0, "#5b459c", n=5)], many=[[-8, -10], [-3.5, -10.4], [1.2, -10.2], [6, -10.6], [10.6, -10.1]], season=["spring", "summer"])

# A rail by the dunes where a horse waits for a ride along the water; the horse itself is made by code.
HX, HZ = 15.55, -3.2
put([q for s in (-1, 1) for q in (B(0.13, 1.05, 0.13, s * 0.85, 0, 0, "#b98d6a"), S(0.1, 0.07, 0.1, s * 0.85, 1.05, 0, "#d9b48c", n=8))] + [B(1.7, 0.1, 0.09, 0, 0.82, 0, "#d9b48c"), O(0.09, 0.022, 0.12, 0.76, 0.06, "#fff4f8", n=12), C(0.17, 0.26, 0.62, 0, -0.42, "#6fb8d0", n=12, top=0.2), C(0.17, 0.02, 0.62, 0.23, -0.42, "#c9f0f5", n=12)], at=(HX, HZ + 1.5), block=[1.9, 0.5])
props.append(prop([B(0.1, 0.1, 0.1, 0, -0.4, 0, "sand")], at=(HX, HZ), block=[0.9, 2.3], shadow=False))
taps.append({"id": "ride", "label": "Beach ride", "icon": "h-beach", "at": [HX, 0, HZ], "box": [1.1, 1.9, 2.5], "stand": [HX - 1.05, HZ - 0.5], "act": "ride"})
PLACE_HORSE = {"at": [HX - 1.3, HZ - 0.2]}

# ---------- shells and hidden things (the shells themselves are made by code) ----------
SH = [(-15.2, -3.4), (-9.6, -5.0), (0.5, -5.2), (9.4, -5.1), (16.9, -1.0)]
for i, (x, z) in enumerate(SH):
    taps.append({"id": f"shell{i}", "label": "Shell", "at": [x, 0, z], "box": [0.6, 0.35, 0.5], "act": "shell"})
taps += [{"id": "crab", "label": "Crab", "at": [14.2, 0, -5.4], "box": [1.0, 0.5, 0.7], "stand": [14.1, -4.6], "act": "crab"}, {"id": "bottle", "label": "Bottle", "at": [-6.6, 0, -6.3], "box": [0.8, 0.5, 0.7], "stand": [-6.6, -5.5], "act": "bottle"},
         {"id": "dig", "label": "Treasure", "at": [12.9, 0, 0.9], "box": [0.9, 0.25, 0.8], "stand": [12.9, 1.6], "act": "dig"}, {"id": "dolphin", "label": "Sea", "at": [1.5, 0, -13], "box": [6, 1.2, 2.4], "stand": [1.5, -5.9], "act": "dolphin"}]
quiet([B(0.62, 0.012, 0.13, 0, 0, 0, "#d98a5e", e=[0, 45, 0]), B(0.62, 0.014, 0.13, 0, 0, 0, "#d98a5e", e=[0, -45, 0])], at=(12.9, 0.9))

# ---------- cold months: a bonfire with logs to sit on ----------
FX_, FZ = 0.0, -2.4
put([S(0.17, 0.12, 0.15, math.sin(a) * 0.62, -0.02, math.cos(a) * 0.62, ("#b7a5cf", "#c9badd")[i % 2], n=8) for i, a in enumerate([k * math.pi / 5 for k in range(10)])] + [C(0.08, 1.0, 0, 0.12, 0, "#8a5a3e", n=8, e=[62, k * 60, 0]) for k in range(6)] + [H(3.0, 0, 0.03, 0.2, "#ff9a3e", flat=True), H(2.0, 0, 0.8, 0.3, "#ff7a2e")], at=(FX_, FZ), season=W_, block=[1.4, 1.4])
for x, z, ry in ((-1.75, -2.1, 70), (1.75, -2.1, -70), (0.0, -4.0, 0)):
    put([C(0.24, 1.6, 0, -0.56, 0, "#a86a45", n=12, e=[0, 0, 90]), C(0.2, 1.63, 0, -0.575, 0, "#e3b98a", n=12, e=[0, 0, 90])] if False else [B(1.6, 0.42, 0.46, 0, 0, 0, "#a86a45", r=0.2), B(1.64, 0.3, 0.32, 0, 0.06, 0, "#e3b98a", r=0.14)], at=(x, z), ry=ry, season=W_)
taps.append({"id": "fire", "label": "Warm up", "icon": "fire", "at": [0, 0, FZ], "box": [1.4, 1.5, 1.2], "stand": [0.0, -1.2], "act": "fire", "season": W_})
drift = [S(0.7, 0.2, 0.4, 0, -0.04, 0, "white", n=12), S(0.45, 0.16, 0.32, 0.6, -0.04, 0.08, "#f1f6ff", n=10)]
quiet(drift, many=[[-15, -1.0], [-10.6, 1.6, 20], [-3.6, 1.9, 0], [5, 0.6, 160], [12.6, -3.6, 0, 1.1], [15.8, 0.6, 30], [2.4, 1.9, 0, 0.8], [6.6, 1.9, 0, 0.8]], season=W_)
quiet([S(0.13, 0.1, 0.1, q[0], q[1] - 0.08, q[2], "#2f9468", n=6) for q in sag(-1.4, 2.5, 1.25, 1.4, 2.5, 1.25, 0.25, 14)] + bulbs((-1.4, 2.5, 1.3), (1.4, 2.5, 1.3), 0.25, 9, ("#ff6a7a", "#ffd95e", "#7dffb8", "#6fc8ff"), size=0.07), at=(IX, IZ), season=W_)

# stairs down to the subway
props.append(prop(use="subway-entry", at=(-13.3, 4.0), col=["#7a4fd0", "#fff4f8"]))
taps.append({"id": "subway", "label": "Subway", "icon": "s-train", "at": [-13.60, 0, 4.0], "box": [1.2, 2.3, 2.8], "ry": -90, "stand": [-14.85, 4.0], "face": 90, "act": "down"})

PLACE = {"id": "beach", "name": "Beach", "icon": "summer", "kind": "street", "area": [-17, -13, town_beachhouse.EDGE, 5.2],
         "view": {"tall": 7.8, "wide": 5.2, "pitch": 11, "y": 2.35, "portrait": {"tall": 10.4, "wide": 4.9, "pitch": 11, "y": 3.2}},
         "sky": {"haze": [12, 24, 0.45], "horizon": -35, "sun": [0.1, 0.36]},
         "arrive": {"start": {"at": [-0.5, 3.6]}, "subway": {"at": [-14.85, 3.95]}, "surfshop": {"at": [SX, 2.0]}, "surf": {"at": [3.4, -2.9]}, "horse": PLACE_HORSE, "club": {"at": [PX, -9.6], "face": 60}},
         "ground": ground, "props": props, "taps": taps, "lamps": lamps}

town_beachhouse.add(props, taps, lamps, ground, PLACE["arrive"])


def write(path): save(path, PLACE)
