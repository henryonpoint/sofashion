"""The beauty lab of Lantern Bay: glowing shelves full of pretty bottles, a counter to mix a serum, a chair for sheet masks, a mirror for lips and a nail bar. Writes as-beauty. Run: python3 tools/as_beauty.py
Everything that moves is made in src/places/as-beauty.ts."""
import math, os
import townkit
from townkit import *
townkit.BASIC += ("as-mask", "an-serum", "an-lips", "an-nails")
BACK = -2.9
WHITE, CREAM, PINK, ROSE, HOT, MINT, SKY, LIL, GOLD, GLASS = "#fffaf8", "#fff1e8", "#ffc2d8", "#ff9cbe", "#ff6f9e", "#a9e6d2", "#a9dcf5", "#cdb8f5", "#e8bf6a", "#e6f4fb"
props, taps = [], []


def put(parts, x, z, block=False, **k): props.append(prop(parts, at=(x, z), block=block, shadow=k.pop("shadow", False), **k))
def tap(id, label, icon, at, box, stand, act, **k): taps.append({"id": id, "label": label, "icon": icon, "at": list(at), "box": list(box), "stand": list(stand), "act": act, **k})


def bottle(kind, x, y, z, c, cap=WHITE, k=1.0):
    """Six shapes: dropper, round jar, tall lotion, pump, little heart perfume, tube."""
    if kind == 0: return [C(0.042 * k, 0.1 * k, x, y, z, c, n=10), C(0.02 * k, 0.03 * k, x, y + 0.1 * k, z, GOLD, n=8), S(0.021 * k, 0.034 * k, 0.021 * k, x, y + 0.125 * k, z, cap, n=7)]
    if kind == 1: return [C(0.062 * k, 0.05 * k, x, y, z, c, n=12), C(0.065 * k, 0.028 * k, x, y + 0.05 * k, z, cap, n=12)]
    if kind == 2: return [C(0.034 * k, 0.17 * k, x, y, z, c, n=10), C(0.03 * k, 0.05 * k, x, y + 0.17 * k, z, cap, n=10)]
    if kind == 3: return [B(0.08 * k, 0.12 * k, 0.055 * k, x, y, z, c, r=0.015), C(0.014 * k, 0.045 * k, x, y + 0.12 * k, z, GOLD, n=6), B(0.05 * k, 0.018 * k, 0.022 * k, x - 0.012 * k, y + 0.16 * k, z, cap)]
    if kind == 4: return [F("heart", 0.12 * k, 0.11 * k, 0.045 * k, x, y + 0.055 * k, z, c, n=4), C(0.016 * k, 0.04 * k, x, y + 0.1 * k, z, GOLD, n=7)]
    return [B(0.056 * k, 0.13 * k, 0.026 * k, x, y + 0.03 * k, z, c, r=0.01), C(0.02 * k, 0.035 * k, x, y, z, cap, n=8)]


def leaf(x, y, z, c, r=0, k=1.0): return S(0.05 * k, 0.17 * k, 0.012, x, y, z, c, n=6, e=[-12, 0, r])
def pot(x, z, y=0, k=1.0, c=WHITE):
    p = [C(0.15 * k, 0.24 * k, x, y, z, c, top=0.18 * k, n=14), C(0.16 * k, 0.02, x, y + 0.23 * k, z, "#8a6a58", n=14)]
    for i in range(9): a = i * 2.4; p.append(T(0.012 * k, [[x, y + 0.22 * k, z], [x + math.cos(a) * 0.12 * k, y + (0.5 + 0.05 * (i % 4)) * k, z + math.sin(a) * 0.1 * k], [x + math.cos(a) * 0.3 * k, y + (0.62 + 0.07 * (i % 3)) * k, z + math.sin(a) * 0.22 * k]], "#63b089", n=4)); p.append(S(0.075 * k, 0.018 * k, 0.05 * k, x + math.cos(a) * 0.3 * k, y + (0.6 + 0.07 * (i % 3)) * k, z + math.sin(a) * 0.22 * k, ("#7cc79c", "#63b089", "#97d8ae")[i % 3], n=7, e=[0, -a * 57.3, -20]))
    return p


# ---------- the walls ----------
p = []
for i in range(19): p.append(B(0.05, 1.05, 0.03, -3.6 + i * 0.4, 0.12, 0.02, "#ffe3ee"))
p += [B(7.4, 0.12, 0.05, 0, 0, 0.03, WHITE), B(7.4, 0.06, 0.07, 0, 1.17, 0.03, WHITE), B(7.4, 0.14, 0.16, 0, 2.9, 0.08, WHITE), B(7.2, 0.035, 0.05, 0, 2.86, 0.15, "#ffd2e4", g="glow"), B(7.4, 0.16, 0.2, 0, 4.64, 0.1, WHITE)]
put(p, 0, BACK)
for s in (-1, 1): props.append(prop([B(5.8, 0.12, 0.05, 0, 0, 0.03, WHITE), B(5.8, 1.05, 0.02, 0, 0.12, 0.01, "#ffeef5"), B(5.8, 0.06, 0.07, 0, 1.17, 0.03, WHITE), B(5.8, 0.14, 0.16, 0, 2.9, 0.08, WHITE), B(5.8, 0.16, 0.2, 0, 4.64, 0.1, WHITE)], at=(s * 3.7, 0), ry=-90 * s, block=False, shadow=False))
# Above it: round-topped windows with the lights of the street, and garlands between them.
p = []
for i in range(5):
    x = -2.9 + i * 1.45; p += [B(0.86, 0.66, 0.03, x, 3.2, 0.02, "#bfd8f7", g="pane"), C(0.43, 0.03, x, 3.86, 0.035, "#bfd8f7", n=22, e=[90, 0, 0], g="pane"), O(0.45, 0.035, x, 3.86, 0.05, WHITE, n=16, arc=180), B(0.07, 0.68, 0.07, x - 0.45, 3.18, 0.05, WHITE), B(0.07, 0.68, 0.07, x + 0.45, 3.18, 0.05, WHITE), B(1.02, 0.07, 0.14, x, 3.13, 0.07, WHITE), B(0.03, 1.1, 0.04, x, 3.18, 0.05, WHITE), B(0.86, 0.03, 0.04, x, 3.84, 0.05, WHITE)]
    if i < 4: p += [T(0.014, sag(x + 0.45, 4.35, 0.12, x + 1.0, 4.35, 0.12, 0.16, 5), "#7cc79c", n=3)] + [S(0.05, 0.045, 0.04, x + 0.5 + j * 0.115, 4.33 - 0.15 * math.sin((j + 0.5) / 4 * math.pi), 0.14, ("#ff9cbe", WHITE, "#ffc2d8", "#f59ad0")[j], n=7) for j in range(4)]
put(p, 0, BACK)
# The door: glass with a round top, the street's lights behind it.
p = [B(1.02, 2.1, 0.05, 0, 0, 0.02, "#bfd8f7", g="pane"), S(0.09, 0.09, 0.01, -0.2, 1.5, 0.05, "#ffd6ea", n=10, g="glow"), S(0.06, 0.06, 0.01, 0.22, 1.2, 0.05, "#c9f2ff", n=9, g="glow"), S(0.05, 0.05, 0.01, 0.1, 1.75, 0.05, "#fff0c4", n=9, g="glow")] + [B(0.08, 2.14, 0.1, s * 0.54, 0, 0.05, ROSE) for s in (-1, 1)] + [B(1.16, 0.09, 0.1, 0, 2.12, 0.05, ROSE), B(1.0, 0.28, 0.06, 0, 0, 0.05, ROSE), B(0.035, 0.4, 0.05, 0.36, 0.9, 0.09, GOLD), B(1.3, 0.02, 0.7, 0, 0.0, 0.55, "#ff9cbe", r=0.01), F("heart", 0.36, 0.32, 0.012, 0, 0.012, 0.55, "#ffe3ee", n=5, e=[-90, 0, 0])]
put(p, -2.4, BACK); tap("door", "Go outside", "door", (-2.4, 0, -2.85), (1.1, 2.15, 0.25), (-2.4, -2.2), "go:as-neon.as-beauty")

# ---------- the glowing shelves, with the counter in front ----------
COL = (ROSE, MINT, SKY, LIL, "#ffdf9e", "#ffb79e", WHITE, "#f59ad0", "#8fd0e8")
W = 2.55; p = [B(W + 0.16, 2.05, 0.1, 0, 0.75, 0.03, WHITE), B(W, 1.95, 0.03, 0, 0.8, 0.09, "#fff0dc", g="glow")]
for j in range(4):
    y = 0.98 + j * 0.45; p += [B(W + 0.05, 0.03, 0.3, 0, y, 0.22, WHITE), B(W, 0.012, 0.015, 0, y - 0.012, 0.36, "#ffe2b0", g="glow")]
    n = 14; x = -W / 2 + 0.11
    for i in range(n):
        kind = ((i // 3) * 2 + j * 3 + (i % 3 == 2)) % 6; p += bottle(kind, x + i * (W - 0.22) / (n - 1), y + 0.03, 0.22 + 0.04 * (i % 2), COL[((i // 3) * 2 + j) % 9], WHITE if (i + j) % 3 else GOLD, 1.12)
p += [B(0.06, 2.05, 0.34, s * (W / 2 + 0.05), 0.75, 0.2, WHITE) for s in (-1, 1)] + [B(W + 0.22, 0.09, 0.4, 0, 2.78, 0.2, ROSE)]
# A pretty arch over it with a drop, the picture of the shop.
p += [L([[0, 0.3], [0.035, 0.24], [0.09, 0.14], [0.115, 0.05], [0.09, -0.02], [0, -0.05]][::-1], "#ff9cbe", seg=12, p=(0, 2.44, 0.3))]
put(p, -0.45, BACK)
# The mixing counter: white with ribs, a marble top, trays. The vessel itself is made in code.
p = [B(2.1, 0.8, 0.55, 0, 0, 0, "#ffd9e6", r=0.03), B(2.22, 0.055, 0.66, 0, 0.8, 0, WHITE, r=0.02), B(2.12, 0.08, 0.57, 0, 0, 0, GOLD)] + [C(0.045, 0.7, -0.98 + i * 0.14, 0.085, 0.27, "#ffeaf2", n=7) for i in range(15)]
p += [C(0.17, 0.018, -0.82, 0.856, 0.05, GOLD, n=16)] + bottle(0, -0.88, 0.874, 0.08, MINT, GOLD, 1.2) + bottle(4, -0.75, 0.874, 0.02, HOT, WHITE, 1.1) + [B(0.3, 0.02, 0.22, 0.84, 0.856, 0.04, LIL, r=0.008)] + bottle(1, 0.78, 0.876, 0.06, SKY, WHITE) + bottle(3, 0.92, 0.876, 0.02, "#ffdf9e", GOLD)
put(p, -0.45, -1.72, block=[2.25, 0.7], shadow=True); tap("lab", "Mix a serum", "an-serum", (-0.45, 0.8, -1.72), (1.5, 0.7, 0.6), (-0.45, -1.0), "lab", face=180)

# ---------- the mask chair, with a round mirror of light ----------
p = [O(0.52, 0.045, 0, 1.72, 0.1, WHITE, n=34), O(0.52, 0.028, 0, 1.72, 0.14, "#fff0dc", n=34, g="glow"), C(0.49, 0.03, 0, 1.72, 0.05, "#d9eefb", n=30, e=[90, 0, 0]), S(0.2, 0.03, 0.004, -0.12, 1.92, 0.083, "#eaf6fd", n=10, e=[0, 0, 35]), B(1.35, 0.045, 0.34, 0, 0.98, 0.2, WHITE, r=0.015), B(0.045, 0.16, 0.3, -0.55, 0.82, 0.18, GOLD), B(0.045, 0.16, 0.3, 0.55, 0.82, 0.18, GOLD)]
for i, c in enumerate(("#d5d9e6", "#3f3a4c", "#ffab6e", "#ffc2d8")): p += [B(0.15, 0.2, 0.012, -0.42 + i * 0.2, 1.03, 0.2, WHITE, e=[-8, 0, 0], r=0.01), S(0.05, 0.056, 0.008, -0.42 + i * 0.2, 1.08, 0.218, c, n=9)] + [K(0.02, 0.04, -0.42 + i * 0.2 + s * 0.032, 1.17, 0.216, c, n=4) for s in (-1, 1)]
p += bottle(2, 0.44, 1.025, 0.2, ROSE, GOLD) + bottle(1, 0.56, 1.025, 0.2, MINT)
put(p, 1.75, BACK)
p = [C(0.27, 0.05, 0, 0, 0, GOLD, n=18), C(0.045, 0.36, 0, 0.04, 0, GOLD, n=8), S(0.36, 0.09, 0.33, 0, 0.36, 0, "#ff9cbe", n=16), S(0.35, 0.36, 0.09, 0, 0.5, -0.31, "#ffb3cd", n=16), S(0.24, 0.24, 0.05, 0, 0.6, -0.235, "#ffc8da", n=14)]
put(p, 1.75, -1.45, block=[0.8, 0.8], shadow=True, id="chair"); tap("mask", "Sheet mask", "as-mask", (1.75, 0, -1.45), (0.9, 1.25, 0.8), (1.75, -0.7), "mask")
p = [C(0.16, 0.02, 0, 0, 0, GOLD, n=12), C(0.02, 0.62, 0, 0, 0, GOLD, n=6), C(0.2, 0.025, 0, 0.62, 0, WHITE, n=16), C(0.08, 0.07, -0.05, 0.645, 0, "#ffd9e6", n=12), S(0.05, 0.03, 0.05, -0.05, 0.71, 0, WHITE, n=8)] + bottle(0, 0.08, 0.645, 0.03, LIL, GOLD, 1.1)
put(p, 2.5, -1.35, block=[0.4, 0.4], shadow=True)

# ---------- lips: a little mirror table by the right wall ----------
p = [B(1.05, 0.06, 0.46, 0, 0.74, 0.25, WHITE, r=0.02), B(1.0, 0.15, 0.42, 0, 0.6, 0.24, "#ffb3cd", r=0.02), S(0.022, 0.022, 0.022, 0, 0.655, 0.47, GOLD, n=7)] + [C(0.03, 0.6, sx * 0.44, 0, 0.09 + dz, GOLD, n=7) for sx in (-1, 1) for dz in (0, 0.32)]
p += [B(0.8, 0.92, 0.05, 0, 0.92, 0.06, WHITE, r=0.03), B(0.66, 0.78, 0.02, 0, 0.99, 0.085, "#d9eefb"), S(0.14, 0.03, 0.004, -0.1, 1.55, 0.098, "#ffffff", n=8, e=[0, 0, 40])] + [S(0.034, 0.034, 0.03, sx * 0.365, 0.92 + 0.09 + i * 0.185, 0.095, "#fff0cc", n=8, g="glow") for sx in (-1, 1) for i in range(5)]
for i, c in enumerate(("#e8425f", "#ff7f8f", "#c9405f", "#ff9c9c", "#d9587a", "#ffb0a0", "#b03050")): p += [C(0.018, 0.06, -0.4 + i * 0.085, 0.8, 0.33, WHITE if i % 2 else "#4c4458", n=8), C(0.013, 0.035, -0.4 + i * 0.085, 0.86, 0.33, c, top=0.008, n=8)]
p += bottle(4, 0.33, 0.8, 0.3, HOT, GOLD, 1.2)
props.append(prop(p, at=(3.66, -0.35), ry=-90, block=[1.05, 0.55], shadow=False)); tap("lips", "Lip tint", "an-lips", (3.4, 0, -0.35), (0.55, 1.85, 1.05), (2.75, -0.35), "lips", face=60)

# ---------- the nail bar, in front on the left ----------
p = [B(1.3, 0.07, 0.56, 0, 0.72, 0, WHITE, r=0.03), B(0.12, 0.72, 0.4, -0.5, 0, 0, MINT, r=0.03), B(0.12, 0.72, 0.4, 0.5, 0, 0, MINT, r=0.03), B(1.0, 0.12, 0.34, 0, 0.3, 0, "#c4f0e2", r=0.02), S(0.17, 0.05, 0.12, 0.02, 0.77, 0.08, PINK, n=12), C(0.09, 0.012, -0.48, 0.79, 0.02, GOLD, n=12), T(0.016, [[-0.5, 0.79, -0.16], [-0.5, 1.12, -0.16], [-0.36, 1.2, -0.08], [-0.2, 1.16, 0.0]], WHITE, n=5), D(0.1, 0.07, 0.1, -0.18, 1.09, 0.0, WHITE, n=12), S(0.05, 0.03, 0.05, -0.18, 1.07, 0.0, "#fff0cc", n=8, g="glow")]
for i, c in enumerate((HOT, "#ff9c9c", LIL, SKY, MINT, "#ffdf6e", "#8f7fe8", "#d9587a")): p += [C(0.022, 0.045, 0.26 + (i % 4) * 0.075, 0.79 + (i // 4) * 0.0, -0.04 - (i // 4) * 0.1, c, n=8), C(0.012, 0.045, 0.26 + (i % 4) * 0.075, 0.835, -0.04 - (i // 4) * 0.1, WHITE, n=6)]
put(p, -2.55, 0.5, block=[1.35, 0.62], shadow=True)
st = [C(0.2, 0.04, 0, 0, 0, GOLD, n=14), C(0.035, 0.36, 0, 0.03, 0, GOLD, n=7), C(0.21, 0.1, 0, 0.38, 0, "#8fd8c0", n=16), C(0.2, 0.02, 0, 0.475, 0, "#b9ecdb", n=16)]
props.append(prop(st, many=[[-2.55, -0.12]], block=[0.45, 0.45], shadow=True)); tap("nails", "Nail gems", "an-nails", (-2.55, 0, 0.5), (1.3, 1.2, 0.6), (-1.55, 0.45), "nails", face=-90)

# ---------- small things ----------
put(pot(0, 0, k=1.25), 3.2, -2.35, block=[0.5, 0.5], shadow=True); put(pot(0, 0, k=1.0, c=PINK), -3.3, -1.7, block=[0.4, 0.4], shadow=True)
for x, z in ((0.55, 1.0),): put([C(1.35, 0.012, 0, 0, 0, "#ffd3e2", n=36), C(1.2, 0.014, 0, 0, 0, "#fff3f7", n=36), F("flower", 1.3, 1.3, 0.004, 0, 0.012, 0, "#ffdfea", n=6, e=[-90, 0, 0])], x, z)
# Round lamps like bubbles.
p = [q for x, y, r in ((-1.5, 3.25, 0.2), (-0.95, 3.7, 0.15), (-0.45, 3.1, 0.14), (0.35, 3.5, 0.22), (0.9, 3.05, 0.13), (1.5, 3.75, 0.17)) for q in (C(0.006, 4.6 - y - r, x, y + r, 0, GOLD, n=4), S(r, r, r, x, y - r, 0, "#fff0e0", n=14, g="glow"))]
put(p, 0.2, -1.0)
PLACE = {"id": "as-beauty", "name": "Beauty lab", "icon": "as-mask", "kind": "room", "area": [-3.4, -2.6, 3.4, 2.7], "room": {"w": 7.4, "d": 5.8, "h": 4.7, "wall": "#ffdbe8", "wall2": "#ffe6ef", "wallPat": "pinstripe", "floor": "#fbeee6", "floor2": "#f2d9d3", "floorPat": "herringbone", "trim": WHITE}, "view": {"tall": 4.4, "wide": 4, "pitch": 14, "portrait": {"tall": 6.5, "wide": 3.05, "pitch": 17, "y": 1.75}}, "arrive": {"start": {"at": [-2.4, -1.4], "face": 0}},
         "lamps": [{"at": [-0.45, 2.0, -2.0], "col": "#ffe2c4", "r": 4.2}, {"at": [1.75, 1.9, -1.9], "col": "#fff0e4", "r": 3.4}, {"at": [0.6, 2.4, 0.2], "col": "#ffd3e0", "r": 4.6}], "props": props, "taps": taps}


def trim(parts):
    for q in parts:
        d = q.get("d", [1])[0]; cap = {"ball": 5 if d < 0.03 else 8 if d < 0.1 else 14, "cyl": 6 if d < 0.02 else 9 if d < 0.07 else 36}.get(q["s"])
        if cap and q.get("n", 99) > cap: q["n"] = cap


if __name__ == "__main__":
    for q in props: trim(q.get("parts") or [])
    save(os.path.join(os.path.dirname(__file__), "../src/data/places/as-beauty.json"), PLACE)
