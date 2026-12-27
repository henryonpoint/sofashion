"""The top of the Eiffel Tower: an iron deck high over the city. Writes src/data/places/fr-tower.json."""
from fr_riverkit import *
props, taps = [], []
def tap(id, label, icon, x, z, box, act, stand, y=0, **k): taps.append(dict(id=id, label=label, at=[x, y, z], box=box, act=act, stand=stand, **({"icon": icon} if icon else {}), **k))
I, I2, I3 = "#b07f5f", "#c4946f", "#8f644b"
W, BACK, FRONT = 8.2, -2.55, 2.6
lattice = lambda x, y, w, h, z, n=1, c=I2, t=0.035: [m for i in range(n) for m in (T(t, [[x + i * w / n, y, z], [x + (i + 1) * w / n, y + h, z]], c, n=1), T(t, [[x + (i + 1) * w / n, y, z], [x + i * w / n, y + h, z]], c, n=1))]
# The deck: planks on iron, with the girder under its front edge in plain sight.
quiet(props, [B(W, 0.12, FRONT - BACK + 0.1, 0, -0.17, 0.02, I3), B(W + 0.1, 0.16, 0.12, 0, -0.12, FRONT + 0.05, I), B(W + 0.1, 0.12, 0.1, 0, -0.95, FRONT + 0.03, I), row(B(0.1, 0.8, 0.08, -W / 2, -0.9, FRONT + 0.03, I), 9, W / 8), row(S(0.03, 0.03, 0.02, -W / 2 + 0.2, -0.04, FRONT + 0.12, I2, n=6), 20, (W - 0.4) / 19)] + lattice(-W / 2, -0.86, W, 0.76, FRONT + 0.03, 8))
# The railing: a net of iron with a wooden rail to lean on. A gap at the lift.
X0, X1 = -1.45, 3.9; n = 10; w = X1 - X0
quiet(props, [B(w, 0.07, 0.16, (X0 + X1) / 2, 1.06, BACK, "#a9683f", r=0.02), B(w, 0.04, 0.05, (X0 + X1) / 2, 0.92, BACK, I), B(w, 0.05, 0.06, (X0 + X1) / 2, 0.1, BACK, I), row(B(0.05, 1.06, 0.06, X0, 0, BACK, I), n + 1, w / n), row(B(0.02, 0.82, 0.02, X0 + w / n / 2, 0.12, BACK, I2), n, w / n)] + lattice(X0, 0.14, w, 0.78, BACK, n, I2, 0.012))
wall(props, (X0 + X1) / 2, BACK, w, 0.2)
# Two lattice posts, the arch between them and the beam it carries.
for s in (-1, 1):
    x = s * 3.98; q = [B(0.07, 3.5, 0.09, x - 0.19, 0, BACK - 0.02, I), B(0.07, 3.5, 0.09, x + 0.19, 0, BACK - 0.02, I), B(0.62, 0.14, 0.4, x, 0, BACK, I3), B(0.56, 0.1, 0.34, x, 3.02, BACK, I)]
    for i in range(6): q += lattice(x - 0.17, 0.16 + i * 0.48, 0.34, 0.46, BACK - 0.01, 1, I2, 0.017) + [B(0.4, 0.035, 0.05, x, 0.14 + i * 0.48, BACK, I)]
    q += [T(0.045, [[x - s * 0.2, 1.9, BACK], [x - s * 0.42, 2.5, BACK], [x - s * 0.95, 2.95, BACK], [x - s * 1.7, 3.14, BACK]], I, n=9), T(0.025, [[x - s * 0.2, 2.25, BACK], [x - s * 0.36, 2.66, BACK], [x - s * 0.75, 2.98, BACK], [x - s * 1.2, 3.12, BACK]], I2, n=7), {"s": "torus", "d": [0.15, 0.022], "p": [x - s * 0.42, 2.86, BACK], "c": I2, "n": 16}]
    quiet(props, q)
quiet(props, [B(W + 0.3, 0.08, 0.12, 0, 3.16, BACK, I), B(W + 0.3, 0.08, 0.12, 0, 3.56, BACK, I)] + lattice(-W / 2, 3.2, W, 0.38, BACK, 16, I2, 0.018) + [B(W + 0.4, 0.09, 0.5, 0, 3.64, BACK + 0.1, I3), T(0.008, [[-3.9, 3.12, BACK + 0.1], [0, 3.02, BACK + 0.12], [3.9, 3.12, BACK + 0.1]], "#5a4038", n=8)] + [S(0.045, 0.055, 0.045, -3.6 + i * 0.6, 3.05 + abs(i - 6) * 0.012, BACK + 0.12, "#ffe2a0", n=7, g="glow") for i in range(13)])
# The lift she came up in: a golden cage with a lit cabin inside, open.
LX = -2.5
quiet(props, [B(1.7, 2.75, 0.5, LX, 0, BACK - 0.3, I3), B(1.24, 2.2, 0.06, LX, 0.04, BACK - 0.03, "#fff0cf", g="glow"), B(1.24, 0.9, 0.05, LX, 0.04, BACK - 0.01, "#c98a5c"), B(1.24, 0.05, 0.07, LX, 0.94, BACK, GOLD), T(0.05, [[LX - 0.72, 0, BACK + 0.04], [LX - 0.72, 2.2, BACK + 0.04], [LX - 0.5, 2.62, BACK + 0.04], [LX, 2.8, BACK + 0.04], [LX + 0.5, 2.62, BACK + 0.04], [LX + 0.72, 2.2, BACK + 0.04], [LX + 0.72, 0, BACK + 0.04]], GOLD, n=24), F("star", 0.24, 0.24, 0.05, LX, 2.5, BACK + 0.07, GOLD, n=2, g="glow")] + [row(B(0.025, 2.16, 0.03, LX + s * 0.63 - 0.05 * (1 + s), 0.04, BACK + 0.06, GOLD), 3, 0.05) for s in (-1, 1)] + [B(1.5, 0.02, 0.5, LX, 0.0, BACK + 0.5, "#b8434f"), B(1.4, 0.022, 0.4, LX, 0.0, BACK + 0.5, RED)])
wall(props, LX, BACK - 0.15, 1.7, 0.4); tap("out", "Go down", "go-out", LX, BACK, [1.2, 2.5, 0.4], "go:fr-eiffel.fr-tower", [LX, -1.6])
# The big telescope on its foot.
SX = -0.35
put(props, [C(0.24, 0.05, 0, 0, 0, I3, n=14), C(0.05, 0.95, 0, 0.04, 0, "#5f7f78", top=0.04, n=10), S(0.1, 0.09, 0.1, 0, 1.0, 0, GOLD, n=10), C(0.13, 0.62, 0, 1.12, 0.22, "#6fae9d", top=0.1, n=16, e=[-82, 0, 0], r=0.01), C(0.145, 0.07, 0, 1.2, -0.36, GOLD, n=16, e=[-82, 0, 0]), C(0.105, 0.06, 0, 1.115, 0.24, GOLD, n=16, e=[-82, 0, 0]), S(0.055, 0.055, 0.04, 0, 1.105, 0.32, NAVY, n=9), S(0.035, 0.035, 0.035, 0.15, 1.12, 0.02, GOLD, n=7)], at=(SX, -1.95), ry=-42, block=[0.4, 0.5], shadow=True)
tap("scope", "Telescope", "fe-scope", SX, -1.95, [0.6, 1.5, 0.8], "sheet:fr-scope", [SX, -1.2])
# The lever for the lights: a brass switch with a lamp for each color.
KX = 1.5
put(props, [B(0.5, 0.82, 0.32, 0, 0, 0, "#7d4a3a", r=0.02), B(0.56, 0.06, 0.38, 0, 0.82, 0, GOLD, r=0.015), B(0.4, 0.5, 0.02, 0, 0.16, 0.165, "#96604a"), F("star", 0.2, 0.2, 0.02, 0, 0.42, 0.18, GOLD, n=2), B(0.1, 0.03, 0.26, 0, 0.88, 0, "#4b3340")] + [S(0.032, 0.032, 0.02, -0.15 + i * 0.1, 0.84, 0.19, c, n=8, g="glow") for i, c in enumerate(("#ffd35e", "#ff8fb0", "#7fc0ff", "#9be0b0"))], at=(KX, -1.95), block=[0.6, 0.4])
props.append({"parts": [C(0.022, 0.4, 0, 0, 0, GOLD, n=8), S(0.06, 0.06, 0.06, 0, 0.38, 0, RED, n=10)], "at": [KX, 0.88, -1.95], "id": "lever", "block": False, "shadow": False})
tap("lights", "Tower lights", "fe-lever", KX, -1.95, [0.7, 1.5, 0.5], "lights", [KX, -1.2])
# The little stand with towers of every color.
CX = 3.2
st = [B(1.3, 0.78, 0.55, 0, 0, 0, "#f3a0b0", r=0.02), B(1.42, 0.05, 0.66, 0, 0.78, 0, CREAM, r=0.015), row(B(0.13, 0.7, 0.02, -0.52, 0.04, 0.28, CREAM), 5, 0.26), row(C(0.025, 1.3, -0.62, 0.8, -0.2, GOLD, n=7), 2, 1.24), row(B(0.176, 0.05, 0.75, -0.7, 2.12, 0.05, RED, e=[14, 0, 0]), 5, 0.35), row(B(0.176, 0.05, 0.75, -0.525, 2.12, 0.05, CREAM, e=[14, 0, 0]), 4, 0.35), row(F("half", 0.17, 0.1, 0.03, -0.7, 2.03, 0.42, RED, n=4, e=[0, 0, 180]), 5, 0.35), row(F("half", 0.17, 0.1, 0.03, -0.525, 2.03, 0.42, CREAM, n=4, e=[0, 0, 180]), 4, 0.35), B(1.2, 0.03, 0.2, 0, 1.3, -0.2, "#a9683f")]
for i, c in enumerate(("#c98f52", "#f0627f", "#7fb4e0", "#e9b64c", "#5fae8a", "#8b7ad0")): x = -0.5 + i * 0.2; st += [K(0.055, 0.2, x, 1.33, -0.2, c, n=4, e=[0, 45, 0]), K(0.02, 0.2, x, 1.42, -0.2, c, n=4), B(0.075, 0.012, 0.075, x, 1.39, -0.2, CREAM)]
for i, c in enumerate(("#ff8fa8", "#ffd35e", "#7fb4e0")): st += [B(0.2, 0.02, 0.14, -0.1, 0.83 + i * 0.02, 0.08, c, e=[0, i * 7, 0])]
put(props, st, at=(CX, -1.55), block=[1.4, 0.7])
tap("shop", "Little towers", "f-eiffel", CX, -1.55, [1.4, 2.1, 0.6], "shop", [2.7, -0.8])
# The best place for a photo, a bench, and somewhere to throw a paper plane.
taps += [dict(id="plane", label="Paper plane", icon="fe-plane", at=[0.6, 0, -2.5], box=[0.7, 1.2, 0.3], act="plane", stand=[0.55, -2.0]), dict(id="ribbon", label="Tie a ribbon", icon="fe-ribbon", at=[2.3, 0, -2.5], box=[0.6, 1.2, 0.3], act="ribbon", stand=[2.2, -2.05])]
quiet(props, [C(0.52, 0.012, -1.0, 0, 0.75, GOLD, n=26), C(0.47, 0.016, -1.0, 0, 0.75, CREAM, n=26), F("star", 0.42, 0.42, 0.012, -1.0, 0.018, 0.75, RED, n=2, e=[-90, 0, 0])]); tap("photo", "Take a photo", "camera", -1.0, 0.75, [0.9, 0.3, 0.6], "photo", [-1.0, 0.8])
put(props, [row(B(1.6, 0.05, 0.12, 0, 0.42, -0.14, "#c07f4e", r=0.01), 3, 0, 0, 0.14)] + [m for s in (-1, 1) for m in (T(0.025, [[s * 0.62, 0, -0.16], [s * 0.62, 0.22, -0.1], [s * 0.62, 0.42, -0.16]], IRON, n=6), T(0.025, [[s * 0.62, 0, 0.16], [s * 0.62, 0.22, 0.1], [s * 0.62, 0.42, 0.16]], IRON, n=6))], at=(1.9, 1.2), block=[1.6, 0.4])
taps += [dict(id="seat", label="Sit down", icon="seat", at=[1.9, 0, 1.2], box=[1.6, 0.6, 0.5], act="sit", stand=[1.9, 1.85], seat={"p": [1.9, 0.47, 1.2]})]
place = {"id": "fr-tower", "name": "Top of the tower", "icon": "f-eiffel", "kind": "room", "area": [-3.7, -2.2, 3.7, 2.3], "room": {"w": 8, "d": 5, "h": 3.6, "wall": "#8fc7ee", "floor": "#c99a6a", "bare": True},
         "view": {"tall": 4.7, "wide": 4.2, "pitch": 8, "y": 1.45, "portrait": {"tall": 6.3, "wide": 3.4, "pitch": 8, "y": 1.9}}, "ground": [{"r": [-4.1, -2.6, 4.1, 2.6], "c": "#d9a877", "c2": "#c08c5e", "pat": "planks"}],
         "props": props, "taps": taps, "arrive": {"start": {"at": [-2.4, -0.6]}}}
finish("fr-tower.json", place)
