"""The university library: the furniture of the reading room (`library`) and of the hidden round study (`stacks`).
Walls, galleries, books, dome and stairs are made in src/world/library/. Run it alone: python3 tools/more_library.py"""
import math, os
from townkit import *
from more_rooms import Room

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../src/data/places")
OAK, WAL, DARK, GOLD, BERRY, CREAM, GREEN = "#b4713f", "#8a5236", "#5e3424", "#e2ab4e", "#8e2f4f", "#f7ecd8", "#2f6b57"
WX, WY, WZ, M, LE, VE, GL = dict(f="woodx"), dict(f="woody"), dict(f="woodz"), dict(f="metal"), dict(f="leather"), dict(f="velvet"), dict(f="gloss")
COV = ("#9c3b4c", "#2f4f7c", "#3b7562", "#d69a43", "#ecd9b2", "#7b4530", "#447f8e", "#c4603c", "#684a7a", "#d8919a")
TABLES = [(-2.45, -3.2), (2.45, -3.2), (-2.45, -0.35), (2.45, -0.35)]
G = 3.0
HIDE = [B(0.02, 0.02, 0.02, 0, -0.6, 0, DARK)]


def book(x, y, z, w, h, d, c, ry=0):
    """A closed book lying down: cover, pages, cover."""
    return [B(w, h, d, x, y, z, c, e=[0, ry, 0]), B(w * 0.96, h * 0.6, d * 0.97, x + 0.012 * math.cos(math.radians(ry)), y + h * 0.2, z - 0.012 * math.sin(math.radians(ry)), "#fff6e2", e=[0, ry, 0])]


def pile(x, y, z, n, k=0, s=1.0):
    p = []; up = y
    for i in range(n): h = 0.035 + 0.012 * ((i * 7 + k) % 3); p += book(x, up, z, (0.27 - 0.012 * i) * s, h, (0.2 - 0.008 * i) * s, COV[(i * 3 + k) % 10], (i * 37 + k * 20) % 40 - 20); up += h
    return p


def leg(x, z, h=0.7): return L([[0.001, 0], [0.045, 0], [0.05, 0.04], [0.03, 0.08], [0.036, 0.2], [0.055, 0.42], [0.034, 0.52], [0.05, 0.56], [0.05, h], [0.001, h]], WAL, 9, (x, 0, z), **WY)


def table():
    """A long reading table with a green leather top and a brass line around it."""
    w, d = 3.0, 1.06; p = [B(w, 0.055, d, 0, 0.7, 0, OAK, r=0.018, **WX), B(w - 0.14, 0.1, d - 0.16, 0, 0.61, 0, WAL, **WX), B(w - 0.2, 0.004, d - 0.2, 0, 0.7545, 0, GREEN, **LE)]
    for s in (-1, 1): p += [B(w - 0.18, 0.006, 0.012, 0, 0.7545, s * (d / 2 - 0.1), GOLD, **M), B(0.012, 0.006, d - 0.18, s * (w / 2 - 0.1), 0.7545, 0, GOLD, **M)]
    return p + [leg(a * (w / 2 - 0.12), b * (d / 2 - 0.12)) for a in (-1, 1) for b in (-1, 1)] + [B(w - 0.3, 0.05, 0.06, 0, 0.12, 0, WAL, **WX)] + [B(0.05, 0.05, d - 0.2, s * (w / 2 - 0.12), 0.12, 0, WAL, **WZ) for s in (-1, 1)]


def lamp(x, z):
    """A brass reading lamp with a green glass shade. Its light is made in the code, for it can be switched on."""
    y = 0.758; return [L([[0.001, 0], [0.095, 0], [0.1, 0.012], [0.07, 0.03], [0.02, 0.045], [0.014, 0.06], [0.014, 0.3], [0.001, 0.31]], GOLD, 14, (x, y, z), **M), L([[0.022, 0.40], [0.06, 0.39], [0.115, 0.345], [0.145, 0.275], [0.15, 0.262], [0.138, 0.268], [0.105, 0.335], [0.02, 0.375]][::-1], "#2f9a72", 18, (x, y, z), **GL), S(0.02, 0.026, 0.02, x, y + 0.395, z, GOLD, n=8), C(0.0035, 0.09, x + 0.07, y + 0.19, z + 0.04, GOLD, n=4), S(0.011, 0.011, 0.011, x + 0.07, y + 0.17, z + 0.04, GOLD, n=6)]


def chair(c=BERRY):
    p = [B(0.42, 0.045, 0.42, 0, 0.42, 0, OAK, r=0.015, **WX), B(0.37, 0.045, 0.37, 0, 0.452, 0.005, c, r=0.02, **VE)] + [B(0.04, 0.43, 0.04, x, 0, z, OAK, **WY) for x in (-0.18, 0.18) for z in (-0.18, 0.18)]
    return p + [B(0.04, 0.5, 0.035, s * 0.18, 0.45, -0.195, OAK, e=[-6, 0, 0], **WY) for s in (-1, 1)] + [B(0.42, 0.1, 0.03, 0, 0.88, -0.245, OAK, r=0.012, e=[-6, 0, 0], **WX), B(0.34, 0.05, 0.02, 0, 0.62, -0.215, OAK, e=[-6, 0, 0], **WX)] + [B(0.025, 0.24, 0.015, x, 0.66, -0.228, OAK, e=[-6, 0, 0], **WY) for x in (-0.08, 0, 0.08)]


def armchair(c):
    """Deep, with wings and buttons, to disappear in."""
    p = [B(0.8, 0.2, 0.74, 0, 0.12, 0, c, r=0.07, **VE), B(0.56, 0.16, 0.6, 0, 0.32, 0.06, c, r=0.07, **VE), B(0.72, 0.78, 0.2, 0, 0.3, -0.33, c, r=0.09, e=[-9, 0, 0], **VE)]
    for s in (-1, 1): p += [B(0.17, 0.36, 0.7, s * 0.36, 0.24, 0.02, c, r=0.08, **VE), B(0.11, 0.46, 0.26, s * 0.36, 0.6, -0.24, c, r=0.05, e=[-6, s * 8, 0], **VE), C(0.022, 0.13, s * 0.3, 0, 0.28, DARK, top=0.035, n=8), C(0.022, 0.13, s * 0.3, 0, -0.28, DARK, top=0.035, n=8)]
    return p + [S(0.014, 0.014, 0.01, x, y, -0.2 - (y - 0.6) * 0.16, GOLD, n=6) for y in (0.66, 0.86) for x in (-0.18, 0, 0.18)]


def desk():
    """Where the librarian rules: a bow of walnut with a leaf in gold on the front."""
    p = []; n = 7; r = 2.6
    for i in range(n):
        a = math.radians(-32 + 64 * i / (n - 1)); x, z = math.sin(a) * r, math.cos(a) * r - r; e = [0, math.degrees(a), 0]; w = 0.5
        p += [B(w, 0.96, 0.4, x, 0, z, WAL, e=e, **WY), B(w * 0.72, 0.56, 0.03, x + math.sin(a) * 0.2, 0.22, z + math.cos(a) * 0.2, OAK, r=0.012, e=e, **WY), B(w + 0.04, 0.06, 0.62, x, 0.96, z + 0.02, OAK, r=0.015, e=e, **WX), B(w, 0.03, 0.03, x + math.sin(a) * 0.2, 0.88, z + math.cos(a) * 0.2, GOLD, e=e, **M), B(w + 0.01, 0.1, 0.44, x, 0, z, DARK, e=e)]
    p += [F("leaf", 0.22, 0.3, 0.03, 0, 0.5, 0.235, GOLD, **M), F("leaf", 0.16, 0.24, 0.03, -0.1, 0.45, 0.233, GOLD, e=[0, 0, 42], **M), F("leaf", 0.16, 0.24, 0.03, 0.1, 0.45, 0.233, GOLD, e=[0, 0, -42], **M)]
    y = 1.02; return p + pile(-0.95, y, -0.2, 4, 2) + pile(0.98, y, -0.2, 3, 5) + [L([[0.001, 0], [0.055, 0], [0.05, 0.02], [0.045, 0.045], [0.02, 0.06], [0.001, 0.064]], GOLD, 12, (0.35, y, 0.12), **M), S(0.01, 0.014, 0.01, 0.35, y + 0.062, 0.12, GOLD, n=6), C(0.045, 0.09, -0.42, y, 0.05, "#fff3e0", top=0.05, n=12, **GL), O(0.03, 0.008, -0.36, y + 0.045, 0.05, "#fff3e0", n=10)]


def my_card():
    """A sample of the library card in a brass stand: here she takes picture books home."""
    a = -18; return [B(0.3, 0.02, 0.14, 0, 0, 0, WAL, r=0.006, **WX), B(0.31, 0.215, 0.012, 0, 0.018, 0.006, GOLD, r=0.01, e=[a, 0, 0], **M), B(0.285, 0.19, 0.012, 0, 0.03, 0.012, "#fff6e2", r=0.008, e=[a, 0, 0]), B(0.285, 0.036, 0.013, 0, 0.184, -0.038, BERRY, r=0.006, e=[a, 0, 0]), F("maple", 0.085, 0.085, 0.006, -0.082, 0.125, -0.006, BERRY, e=[a, 0, 0])] + [B(0.13 - i * 0.03, 0.011, 0.006, 0.055 - i * 0.015, 0.15 - i * 0.03, -0.016 + i * 0.0097, "#d9b48a", e=[a, 0, 0]) for i in range(3)]


def returns():
    """Where books come home: a cabinet with a brass slot on top and a window. Behind it they slide down three boards onto a cushion."""
    p = [B(1.0, 0.09, 0.5, 0, 0, 0, DARK, r=0.012, **WX), B(0.96, 1.2, 0.03, 0, 0.09, -0.2, "#234a43", r=0)]
    for s in (-1, 1): p += [B(0.09, 1.2, 0.44, s * 0.435, 0.09, 0, WAL, r=0.012, **WY), B(0.02, 0.82, 0.02, s * 0.385, 0.2, 0.215, GOLD, **M)]
    p += [B(0.8, 0.1, 0.42, 0, 0.09, 0, OAK, r=0.008, **WX), B(0.8, 0.27, 0.42, 0, 1.02, 0, WAL, r=0.01, **WX), B(1.06, 0.07, 0.54, 0, 1.29, 0, OAK, r=0.018, **WX), B(0.79, 0.02, 0.02, 0, 0.2, 0.215, GOLD, **M), B(0.79, 0.02, 0.02, 0, 1.0, 0.215, GOLD, **M)]
    p += [B(0.52, 0.16, 0.02, 0, 1.075, 0.212, GOLD, r=0.02, **M), B(0.42, 0.07, 0.02, 0, 1.12, 0.217, "#2a1814", r=0.006)]
    p += [B(0.62, 0.022, 0.3, -0.07, 0.75, 0, OAK, e=[0, 0, -11], **WX), B(0.62, 0.022, 0.3, 0.07, 0.53, 0, OAK, e=[0, 0, 11], **WX), B(0.7, 0.09, 0.36, 0, 0.19, 0.0, BERRY, r=0.04, **VE)]
    return p + [F("maple", 0.15, 0.15, 0.02, 0, 1.45, 0.02, GOLD, **M), C(0.05, 0.02, 0, 1.36, 0.02, GOLD, n=14, **M)]


def flap(): return [B(0.41, 0.075, 0.012, 0, -0.075, 0, "#f0c878", r=0.006, **M), B(0.1, 0.012, 0.014, 0, -0.062, 0.008, "#b9822e", **M)]


def catalog():
    """Thirty small drawers with brass pulls."""
    p = [B(0.86, 0.16, 0.44, 0, 0, 0, DARK, **WX), B(0.84, 1.02, 0.42, 0, 0.16, 0, WAL, **WX), B(0.92, 0.05, 0.5, 0, 1.18, 0, OAK, r=0.012, **WX)]
    for j in range(6):
        for i in range(5):
            x, y = -0.32 + i * 0.16, 0.2 + j * 0.16; p += [B(0.145, 0.14, 0.02, x, y, 0.212, OAK, **WX), B(0.05, 0.035, 0.008, x, y + 0.075, 0.224, "#fff6e2"), S(0.014, 0.014, 0.014, x, y + 0.03, 0.232, GOLD, n=6)]
    fl = ((-0.1, 0, 0, "#f2b04e"), (0.02, 0.06, 0.03, "#e2785a"), (0.12, -0.02, -0.02, "#fbe6c0"))
    return p + pile(-0.22, 1.23, 0, 3, 4) + [C(0.07, 0.15, 0.24, 1.23, 0, "#4a90a0", top=0.05, n=12, **GL)] + [T(0.006, [[0.24, 1.36, 0], [0.24 + a, 1.6 + b, c]], "#7a8a5a", n=2) for a, b, c, _ in fl] + [S(0.05, 0.05, 0.05, 0.24 + a, 1.58 + b, c, h, n=8) for a, b, c, h in fl]


def globe_stand():
    return [L([[0.001, 0], [0.3, 0], [0.3, 0.03], [0.08, 0.08], [0.05, 0.2], [0.07, 0.34], [0.03, 0.42], [0.001, 0.42]], WAL, 16, **WY), O(0.5, 0.022, 0, 0.92, 0, GOLD, n=30, e=[90, 0, 0], **M), T(0.018, [[-0.5, 0.92, 0], [-0.36, 0.58, 0], [0, 0.42, 0], [0.36, 0.58, 0], [0.5, 0.92, 0]], GOLD, n=5, **M)]


def globe():
    """An old globe of an imagined world, as big as a beach ball."""
    r = 0.44; p = [S(r, r, r, 0, -r, 0, "#8fc4c4", n=22)]
    def land(lon, lat, a, b, c):
        lo, la = math.radians(lon), math.radians(lat); x, y, z = math.cos(la) * math.sin(lo), math.sin(la), math.cos(la) * math.cos(lo); return S(a, b, 0.02, x * r * 0.985, y * r * 0.985 - b, z * r * 0.985, c, n=11, e=[-lat, lon, 0])
    for q in ((0, 20, 0.13, 0.1, "#e8c98c"), (25, 5, 0.09, 0.13, "#d9a866"), (75, 35, 0.16, 0.09, "#c9b27a"), (110, -10, 0.09, 0.12, "#e3b877"), (165, 25, 0.14, 0.1, "#d9a866"), (200, -20, 0.1, 0.07, "#e8c98c"), (245, 30, 0.12, 0.13, "#c9b27a"), (290, -5, 0.13, 0.09, "#e3b877"), (320, 45, 0.08, 0.06, "#e8c98c"), (45, -40, 0.11, 0.06, "#c9b27a"), (255, -42, 0.12, 0.05, "#d9a866")): p.append(land(*q))
    return p + [O(r + 0.004, 0.006, 0, 0, 0, GOLD, n=28, e=[90, 0, 0]), C(0.012, 0.95, 0, -0.475, 0, GOLD, n=6)]


def fire():
    """The fireplace: carved stone, brass dogs, and a mantel with things on it. The flames are made in the code."""
    ST, S2 = "#f1e3cc", "#dcc6a5"; TR = dict(f="travertine"); p = [B(0.34, 1.12, 0.4, s * 0.72, 0, 0.0, ST, r=0.015, **TR) for s in (-1, 1)] + [B(1.9, 0.3, 0.44, 0, 1.12, 0.0, ST, r=0.015, **TR), B(2.1, 0.08, 0.56, 0, 1.42, 0.02, S2, r=0.02, **TR), B(1.2, 1.12, 0.02, 0, 0, -0.17, "#3a2622"), B(1.9, 0.06, 0.8, 0, 0, 0.18, S2, r=0.015, **TR)]
    for s in (-1, 1): p += [B(0.2, 0.8, 0.02, s * 0.72, 0.16, 0.2, S2, r=0.008), F("leaf", 0.13, 0.3, 0.02, s * 0.72, 0.56, 0.212, GOLD, **M), S(0.055, 0.055, 0.055, s * 0.48, 0.28, 0.12, GOLD, n=10, **M), C(0.016, 0.3, s * 0.48, 0.03, 0.12, GOLD, n=7, **M)]
    p += [B(0.34, 0.2, 0.02, 0, 1.18, 0.225, BERRY, r=0.01), F("leaf", 0.11, 0.15, 0.02, 0, 1.28, 0.24, GOLD, **M)] + [T(0.006, [[s * 0.22, 1.28, 0.23], [s * 0.4, 1.24, 0.23], [s * 0.62, 1.29, 0.23]], S2, n=3) for s in (-1, 1)]
    p += [C(0.055, 0.6, 0.3, 0.1, 0.04, "#7a4a30", n=8, e=[0, 12, 90]), C(0.055, 0.6, 0.3, 0.1, -0.08, "#6a3e28", n=8, e=[0, -10, 90]), C(0.05, 0.5, 0.25, 0.2, -0.01, "#8a5636", n=8, e=[0, 25, 88])]
    # on the mantel: candles, and a marble bust in a scarf and shades
    for i, h in enumerate((0.2, 0.3, 0.16)): p += [C(0.02, h, -0.78 + i * 0.12, 1.5, 0.04, "#fff3dc", n=8), S(0.014, 0.03, 0.014, -0.78 + i * 0.12, 1.51 + h, 0.04, "#ffcf6a", n=6, g="glow"), C(0.045, 0.02, -0.78 + i * 0.12, 1.5, 0.04, GOLD, n=9)]
    x = 0.68; W = "#fbf4e8"; return p + [B(0.2, 0.08, 0.16, x, 1.5, 0.04, S2), C(0.05, 0.1, x, 1.58, 0.04, W, n=10), S(0.13, 0.09, 0.08, x, 1.62, 0.03, W, n=12), C(0.04, 0.09, x, 1.74, 0.04, W, n=9), S(0.075, 0.095, 0.08, x, 1.8, 0.045, W, n=12), S(0.082, 0.07, 0.085, x, 1.88, 0.025, W, n=10), S(0.045, 0.045, 0.045, x, 1.97, 0.0, W, n=8), O(0.055, 0.028, x, 1.78, 0.04, BERRY, n=12, e=[90, 0, 0]), B(0.05, 0.16, 0.02, x + 0.04, 1.62, 0.12, BERRY, e=[-10, 0, 6], f="stripe"), B(0.055, 0.032, 0.012, x - 0.031, 1.885, 0.12, "#35223a", r=0.006), B(0.055, 0.032, 0.012, x + 0.031, 1.885, 0.12, "#35223a", r=0.006), B(0.12, 0.007, 0.01, x, 1.905, 0.122, "#35223a")]


def founder():
    """Over the mantel: the lady who gave the library, with a small blue book in her hand that has a moon on its back."""
    w, h, z, y0 = 0.86, 1.04, 0.04, 0.07; SK, HA = "#b57d59", "#e8e2ea"
    p = [B(w + 0.14, h + 0.14, 0.05, 0, 0, 0, GOLD, r=0.02, **M), B(w + 0.03, h + 0.03, 0.02, 0, 0.055, 0.02, "#7a4a2c"), B(w, h, 0.02, 0, y0, 0.024, "#24455f"), S(0.3, 0.36, 0.01, 0, y0 - 0.02, z + 0.005, BERRY, n=18), B(0.5, 0.2, 0.012, 0, y0, z + 0.004, BERRY, r=0.005), S(0.1, 0.05, 0.012, 0, y0 + 0.5, z + 0.012, "#fff3dc", n=12), B(0.075, 0.12, 0.01, 0, y0 + 0.52, z + 0.012, "#a9714f", r=0.004), S(0.17, 0.13, 0.01, 0, y0 + 0.7, z + 0.008, HA, n=16), S(0.08, 0.07, 0.01, 0, y0 + 0.9, z + 0.008, HA, n=12), S(0.125, 0.15, 0.012, 0, y0 + 0.56, z + 0.014, SK, n=16)]
    for s in (-1, 1): p += [S(0.012, 0.014, 0.004, s * 0.045, y0 + 0.71, z + 0.027, "#33222e", n=6), O(0.034, 0.005, s * 0.045, y0 + 0.724, z + 0.029, GOLD, n=12)]
    return p + [T(0.006, [[-0.04, y0 + 0.635, z + 0.028], [0, y0 + 0.62, z + 0.029], [0.045, y0 + 0.64, z + 0.028]], "#9a3a4a", n=3), S(0.028, 0.028, 0.008, 0, y0 + 0.47, z + 0.02, "#7fd0d8", n=8), B(0.24, 0.31, 0.02, 0.17, y0 + 0.08, z + 0.014, "#3f5fae", r=0.004, e=[0, 0, -8]), F("moon", 0.15, 0.15, 0.01, 0.19, y0 + 0.24, z + 0.03, "#ffe9a8", n=6), S(0.05, 0.035, 0.012, 0.08, y0 + 0.11, z + 0.026, SK, n=9), S(0.045, 0.03, 0.012, 0.28, y0 + 0.08, z + 0.026, SK, n=9)]


def door_way():
    """Two oak doors with glass and brass, under a green sign with an arrow and a door in white: the way out."""
    p = [B(2.0, 2.62, 0.1, 0, 0, -0.02, CREAM, r=0.02), B(1.76, 2.44, 0.06, 0, 0, 0.04, DARK)]
    for s in (-1, 1): p += [B(0.84, 2.36, 0.07, s * 0.43, 0.02, 0.06, OAK, r=0.012, **WY), B(0.56, 1.0, 0.02, s * 0.43, 1.18, 0.095, "#ffe6b0", g="pane"), B(0.58, 0.72, 0.02, s * 0.43, 0.22, 0.095, WAL, r=0.01, **WY), B(0.025, 1.0, 0.02, s * 0.43, 1.18, 0.105, OAK), B(0.56, 0.025, 0.02, s * 0.43, 1.66, 0.105, OAK), C(0.017, 0.42, s * 0.08, 0.9, 0.13, GOLD, n=8, **M), B(0.6, 0.12, 0.02, s * 0.43, 0.04, 0.1, GOLD, **M)]
    return p + [B(0.86, 0.3, 0.06, 0, 2.7, 0.04, "#2f8a62", r=0.02), B(0.3, 0.03, 0.02, -0.16, 2.835, 0.07, "#ffffff"), K(0.07, 0.12, 0.0, 2.85, 0.08, "#ffffff", n=3, e=[0, 0, -90]), B(0.13, 0.2, 0.012, 0.27, 2.75, 0.075, "#ffffff"), B(0.09, 0.17, 0.014, 0.27, 2.75, 0.078, "#2f8a62"), S(0.01, 0.01, 0.01, 0.3, 2.82, 0.09, "#ffffff", n=5)]


def lift():
    """The book lift: a hatch in a brass frame, with a rope beside it."""
    return [B(0.86, 1.5, 0.16, 0, 0.66, 0, WAL, r=0.015, **WY), B(0.66, 0.9, 0.02, 0, 0.98, 0.078, "#3a2018"), B(0.74, 0.05, 0.05, 0, 1.88, 0.08, GOLD, **M), B(0.74, 0.05, 0.1, 0, 0.94, 0.09, GOLD, **M), B(0.05, 0.94, 0.05, -0.35, 0.96, 0.08, GOLD, **M), B(0.05, 0.94, 0.05, 0.35, 0.96, 0.08, GOLD, **M), B(0.86, 0.66, 0.2, 0, 0, 0, DARK, **WY), O(0.1, 0.02, 0.0, 2.06, 0.1, GOLD, n=16, **M), C(0.012, 1.1, 0.3, 0.98, 0.13, "#e8cf9a", n=5), S(0.035, 0.05, 0.035, 0.3, 0.9, 0.13, BERRY, n=8)]


def lectern():
    """The stand for the big picture books, in the light of the great window."""
    return [B(0.6, 0.06, 0.5, 0, 0, 0, WAL, r=0.02, **WX), B(0.48, 0.05, 0.4, 0, 0.06, 0, OAK, r=0.02, **WX), L([[0.001, 0.1], [0.1, 0.1], [0.07, 0.18], [0.05, 0.3], [0.08, 0.44], [0.05, 0.56], [0.045, 0.78], [0.09, 0.86], [0.001, 0.88]], WAL, 14, **WY), B(1.02, 0.05, 0.62, 0, 0.93, 0.0, WAL, r=0.015, e=[24, 0, 0], **WX), B(1.02, 0.07, 0.04, 0, 0.8, 0.29, OAK, r=0.012, e=[24, 0, 0], **WX), F("leaf", 0.12, 0.17, 0.02, 0, 0.5, 0.085, GOLD, **M)]


def plant(): return [C(0.2, 0.36, 0, 0, 0, "#3f7f86", top=0.26, n=14, **GL), C(0.24, 0.02, 0, 0.35, 0, "#5a3a2a", n=12), T(0.02, [[0, 0.34, 0], [0.03, 0.7, 0], [-0.02, 1.1, 0]], "#7a5a3a", n=3)] + [part("flat", [0.2, 0.36, 0.012], [math.sin(i * 2.4) * (0.1 + 0.025 * (i % 4)), 0.62 + i * 0.075, math.cos(i * 2.4) * 0.14], ("#4f9a6a", "#3b7f58", "#6fb07a")[i % 3], shape="leaf", n=3, e=[-35 + 8 * (i % 3), math.degrees(i * 2.4) % 120 - 60, (i % 5 - 2) * 14]) for i in range(13)]


def cart():
    p = [B(0.9, 0.03, 0.4, 0, y, 0, OAK, r=0.01, **WX) for y in (0.2, 0.62)] + [C(0.018, 0.86, x, 0.1, z, GOLD, n=7, **M) for x in (-0.42, 0.42) for z in (-0.17, 0.17)] + [C(0.05, 0.03, x, 0.05, z, DARK, n=10, e=[90, 0, 0]) for x in (-0.42, 0.42) for z in (-0.17, 0.17)] + [T(0.018, [[0.42, 0.96, -0.17], [0.42, 0.96, 0.17]], GOLD, n=1)]
    for j, y in enumerate((0.23, 0.65)):
        x = -0.38
        for i in range(13):
            w = 0.036 + 0.01 * ((i * 5 + j) % 4); h = 0.22 + 0.02 * ((i * 3 + j) % 5)
            if x + w > 0.36: break
            p += [B(w, h, 0.18, x + w / 2, y, 0, COV[(i * 7 + j * 3) % 10]), B(w * 1.01, 0.012, 0.182, x + w / 2, y + h * 0.75, 0, "#eccf8a")]; x += w + 0.003
    return p


def ladder():
    """Oak and brass, on wheels. Its foot is at 0; hooks hold it to the rail."""
    h = 2.75; p = [B(0.46, 0.035, 0.09, 0, 0.3 + i * 0.3, 0.005, WAL, **WX) for i in range(8)]
    for s in (-1, 1): p += [B(0.055, h, 0.04, s * 0.25, 0.06, 0, OAK, **WY), C(0.06, 0.035, s * 0.25, 0.06, 0.035, GOLD, n=12, e=[90, 0, 0], **M), B(0.07, 0.06, 0.06, s * 0.25, 0.1, 0, GOLD, **M), T(0.014, [[s * 0.25, h, 0], [s * 0.25, h + 0.1, -0.02], [s * 0.25, h + 0.1, -0.1]], GOLD, n=3, **M)]
    return p


def library():
    q = Room(); stop = lambda at, block, ry=0: q.quiet(HIDE, at=(round(at[0], 3), round(at[1], 3)), block=block, **({"ry": ry} if ry else {}))
    # where nobody walks: the edge of the gallery, open at the stairs; around the stairs; the columns
    ex = 5.4; stop(((-9.2 + ex - 0.5) / 2, -5.3), [ex - 0.5 + 9.2, 0.1]); stop(((9.2 + ex + 0.5) / 2, -5.3), [9.2 - ex - 0.5, 0.1]); stop((0, -6.85), [24, 0.2])
    for s in (-1, 1):
        for at, b in (((9.2, -6.4), [0.2, 1.4]), ((10.6, -5.95), [2.8, 0.2]), ((11.9, -2), [0.4, 8]), ((4.62, -2.6), [0.46, 0.46]), ((9.22, -5.08), [0.3, 0.3]), ((3.82, -5.08), [0.3, 0.3])): stop((s * at[0], at[1]), b)
    sx, sz, r = 5.4, -4.15, 1.25; stop((sx, sz), [0.04, 0.04])
    for a in list(range(25, 232, 12)) + [292, 304, 316, 328]: t = math.radians(a); stop((sx + math.sin(t) * (r + 0.06), sz - math.cos(t) * (r + 0.06)), [0.28, 0.03], -a)
    t = math.radians(300); stop((sx + math.sin(t) * 0.68, sz - math.cos(t) * 0.68), [0.03, 1.1], -300)
    # the reading tables
    for i, (x, z) in enumerate(TABLES):
        tb = table() + lamp(-0.75, 0.12) + lamp(0.75, 0.12) + (pile(-1.25, 0.757, -0.2, 3, i), pile(1.2, 0.757, 0.26, 4, i + 3), pile(1.28, 0.757, -0.25, 2, i + 6))[i % 3] + (pile(0.02 if i % 2 else -0.05, 0.757, 0.3, 2 + i % 2, i + 8, 0.9) if i != 2 else [])
        q.put(tb, at=(x, z), block=[3.0, 1.06]); q.put(chair(), many=[[x + a, z - 0.72, 0] for a in (-0.95, 0, 0.95)] + [[x + a, z + 0.74, 180 + (8 if a > 0 else -12)] for a in (-0.95, 0.95)], block=False)
        for s, k in ((-1, "a"), (1, "b")): q.tap(f"lamp{i}{k}", "Lamps", (x + s * 0.75, 0.75, z + 0.12), (0.36, 0.5, 0.36), "lamp", stand=[round(x + s * 0.4, 2), round(z + 1.05, 2)])
    x, z = TABLES[2]; q.tap("study", "Study", (x, 0, z), (1.0, 1.05, 0.7), icon="x-lb-study", stand=[x, z + 1.15], face=180)
    x, z = TABLES[3]; q.tap("night", "Night at the library", (x, 0, z), (1.0, 1.05, 0.7), icon="x-lb-night", stand=[x, z + 1.15], face=180)
    # the middle: the book stand, the star in the floor, the window seat
    q.put(lectern(), at=(0, -4.35), block=[0.9, 0.55]); q.tap("read", "Picture books", (0, 0, -4.35), (1.1, 1.3, 0.7), icon="x-lb-open", stand=[0, -3.55], face=180)
    q.tap("dome", "Look up", (0, 0, 2.0), (1.6, 0.1, 1.6), icon="x-lb-sky", stand=[0, 2.0], face=180)
    q.quiet([B(0.42, 0.4, 0.13, -2.9, 0.54, -6.72, "#d9a441", r=0.06, e=[-14, 10, 6], **VE), B(0.4, 0.38, 0.13, 2.8, 0.54, -6.72, "#3f7f86", r=0.06, e=[-14, -12, -6], **VE), B(0.36, 0.34, 0.12, 2.4, 0.54, -6.66, CREAM, r=0.06, e=[-16, 8, 8], f="plaid")] + move(plant(), -1.75, 0.54, -6.6, 0.62) + move(plant(), 1.75, 0.54, -6.6, 0.62))
    # the left wing: the way out, the lift, the ladder, the desk
    q.put(door_way(), at=(-10.95, -5.84), block=False, shadow=False); q.tap("out", "Go outside", (-10.95, 0, -5.8), (1.8, 2.5, 0.3), "out", icon="door", stand=[-10.95, -5.35], face=180)
    q.put(lift(), at=(-9.72, -5.78), block=[0.86, 0.3], shadow=False); q.quiet(ladder(), at=(-6.4, -4.93), id="ladder")
    q.quiet([B(5.3, 0.03, 0.03, -6.45, 2.86, -5.12, GOLD, **M)] + [B(0.03, 0.03, 0.16, -9.0 + i * 1.27, 2.86, -5.2, GOLD, **M) for i in range(5)])
    q.tap("ladder", "Rolling ladder", (-6.5, 0, -4.95), (4.6, 2.6, 0.4), icon="x-lb-ladder", stand=[-6.5, -4.5], face=180)
    q.put(desk(), at=(-7.4, -1.3), block=[2.9, 0.75]); stop((-6.0, -1.9), [0.5, 0.6]); stop((-8.8, -1.9), [0.5, 0.6]); q.tap("desk", "Help out", (-7.1, 0, -1.4), (1.6, 1.7, 0.9), icon="x-lb-stamp", stand=[-7.4, -0.35], face=180)
    q.quiet(my_card(), at=(-8.36, 1.02, -1.33), ry=-14); q.tap("borrow", "Borrow books", (-8.4, 0.85, -1.4), (0.75, 0.75, 0.7), icon="x-lb-mycard", stand=[-8.55, -0.35], face=170)
    q.put(returns(), at=(-5.15, -1.35), block=[1.0, 0.5]); q.quiet(flap(), at=(-5.15, 1.19, -1.125), id="flap"); q.tap("back", "Book return", (-5.15, 0, -1.35), (1.0, 1.5, 0.5), icon="x-lb-back", stand=[-5.15, -0.45], face=180)
    q.put(cart(), at=(-9.6, -2.6), ry=70, block=[0.5, 0.9]); q.put(plant(), at=(-11.3, -4.5), block=[0.4, 0.4]); q.put(plant(), at=(-9.35, 1.6), block=[0.4, 0.4])
    um = [C(0.16, 0.5, 0, 0, 0, "#3f7f86", top=0.19, n=14, **GL), O(0.19, 0.014, 0, 0.49, 0, GOLD, n=16, e=[90, 0, 0])]
    for x, z, c, e, f in ((0.05, 0, BERRY, 5, -6), (-0.06, 0.04, "#d9a441", -4, 8), (0, -0.07, "#2f4f7c", -8, 2)): um.append(C(0.012, 0.75, x, 0.05, z, c, n=6, e=[e, 0, f])); um.append(S(0.05, 0.2, 0.05, x * 1.7, 0.36, z, c, n=8, e=[e, 0, f]))
    q.put(um, at=(-11.5, -3.4), block=[0.3, 0.3])
    # the right wing: the catalog, the shelf with a secret, the globe, the fireplace and chairs to sink into
    q.put(catalog(), at=(7.02, -4.9), block=[0.9, 0.5]); q.tap("catalog", "Card catalog", (7.02, 0, -4.85), (0.86, 1.25, 0.5), icon="x-lb-card", stand=[7.02, -4.2], face=180)
    q.tap("shelf", "Strange books", (8.35, 0, -5.2), (1.4, 2.6, 0.4), "shelf", stand=[8.35, -4.55], face=180)
    q.put(globe_stand(), at=(8.75, -2.6), block=[0.7, 0.7]); q.quiet(globe(), at=(8.75, 0.92, -2.6), id="globe"); q.tap("globe", "Globe", (8.75, 0, -2.6), (1.0, 1.4, 1.0), stand=[8.0, -2.1])
    q.put(fire(), at=(10.6, -5.6), block=[2.0, 0.7], shadow=False); q.quiet(move(founder(), 0, 0, 0, 0.86), at=(10.6, 2.1, -5.86)); q.tap("fire", "Fireplace", (10.6, 0, -5.5), (1.3, 1.1, 0.5), stand=[10.6, -4.55], face=180); q.tap("lady", "Painting", (10.6, 2.1, -5.86), (0.9, 1.1, 0.2), stand=[10.6, -4.55], face=180)
    q.put([C(a, 0.012, 0, i * 0.003, 0, c, n=36) for i, (a, c) in enumerate(((1.75, BERRY), (1.6, CREAM), (1.5, "#38605a"), (0.5, BERRY), (0.42, CREAM)))], at=(10.35, -2.9), block=False, shadow=False)
    for i, (x, z, ry, c) in enumerate(((9.75, -3.35, 38, "#38605a"), (11.15, -3.2, -34, BERRY), (7.0, 0.4, 32, BERRY), (8.9, 0.3, -30, "#38605a"))):
        a = math.radians(ry); q.put(armchair(c), at=(x, z), ry=ry, block=[0.76, 0.7]); q.sit(f"arm{i}", (round(x + 0.05 * math.sin(a), 2), 0.48, round(z + 0.05 * math.cos(a), 2)), ry, stand=[round(x + math.sin(a) * 0.75, 2), round(z + math.cos(a) * 0.75, 2)], icon="seat" if i == 0 else None)
    st = [L([[0.001, 0], [0.2, 0], [0.18, 0.03], [0.03, 0.08], [0.03, 0.44], [0.06, 0.5], [0.001, 0.5]], WAL, 14, **WY), C(0.28, 0.035, 0, 0.5, 0, OAK, n=22, **WX)]
    q.put(st + pile(0.08, 0.535, -0.08, 3, 1, 0.8) + [C(0.04, 0.075, -0.12, 0.535, 0.08, "#fff3e0", top=0.048, n=12, **GL), O(0.026, 0.008, -0.066, 0.57, 0.08, "#fff3e0", n=9), C(0.043, 0.004, -0.12, 0.608, 0.08, "#7a4a30", n=10)], at=(10.42, -3.75), block=[0.5, 0.5]); q.put(st + pile(0, 0.535, 0, 4, 5, 0.8), at=(7.95, 0.0), block=[0.5, 0.5]); q.put(plant(), at=(11.4, 1.75), block=[0.4, 0.4])
    q.tap("club", "Book club", (10.42, 0, -3.75), (0.7, 0.9, 0.7), icon="x-lb-club", stand=[10.4, -2.2], face=180)
    for i, x in enumerate((-8, -5.4, -2.6, 0, 2.6, 7.9)): q.tap(f"up{i}", "Gallery", (x, G + 0.02, -6.2), (2.0, 0.12, 1.4), "stroll", stand=[x, -5.95], face=0)
    for x in (-8.8, 8.8): q.put(plant(), at=(x, G + 0.03, -6.6), block=[0.4, 0.4])
    return {"id": "library", "name": "Library", "icon": "x-lb-study", "kind": "room", "area": [-12, -7, 12, 4.2], "view": {"tall": 9.2, "wide": 5, "y": 3.55, "pitch": 9, "portrait": {"tall": 10.9, "wide": 4.9, "y": 4.15, "pitch": 10}},
            "arrive": {"start": {"at": [-10.95, -5.2], "face": 0}, "stacks": {"at": [8.35, -4.4], "face": 0}}, "props": q.props, "taps": q.taps, "lamps": []}


def arch():
    """The way back: a round doorway of walnut and brass with warm light, and the green sign over it."""
    p = [B(1.36, 2.42, 0.1, 0, 0, -0.04, DARK, r=0.04), B(0.98, 1.72, 0.05, 0, 0.02, 0.02, "#ffd99a", g="glow"), S(0.49, 0.42, 0.03, 0, 1.33, 0.02, "#ffd99a", n=20, g="glow")]
    for s in (-1, 1): p += [B(0.14, 1.76, 0.14, s * 0.55, 0, 0.03, WAL, r=0.02, **WY), B(0.2, 0.1, 0.18, s * 0.55, 1.72, 0.03, GOLD, **M), B(0.2, 0.12, 0.18, s * 0.55, 0, 0.03, GOLD, **M)]
    p += [T(0.06, [[-0.55, 1.8, 0.03], [-0.4, 2.14, 0.03], [0, 2.3, 0.03], [0.4, 2.14, 0.03], [0.55, 1.8, 0.03]], WAL, n=8, **WX)]
    return p + [B(0.86, 0.3, 0.06, 0, 2.5, 0.04, "#2f8a62", r=0.02), B(0.3, 0.03, 0.02, -0.16, 2.635, 0.07, "#ffffff"), K(0.07, 0.12, 0.0, 2.65, 0.08, "#ffffff", n=3, e=[0, 0, -90]), B(0.13, 0.2, 0.012, 0.27, 2.55, 0.075, "#ffffff"), B(0.09, 0.17, 0.014, 0.27, 2.55, 0.078, "#2f8a62"), S(0.01, 0.01, 0.01, 0.3, 2.62, 0.09, "#ffffff", n=5)]


def telescope():
    """Three oak legs and a long brass tube that looks up through the round window."""
    p = [T(0.028, [[0, 1.12, 0], [math.sin(a) * 0.46, 0.02, math.cos(a) * 0.46]], OAK, n=2, **WY) for a in (0.5, 2.6, 4.7)] + [C(0.07, 0.1, 0, 1.08, 0, GOLD, n=14, **M), C(0.2, 0.02, 0, 0.42, 0, OAK, n=16, **WX)]
    a = math.radians(52); at = lambda k: [0, 1.24 + math.cos(a) * k, -math.sin(a) * k]; e = [-52, 0, 0]
    for k, r, h, c in ((-0.62, 0.035, 0.1, DARK), (-0.54, 0.05, 0.42, GOLD), (-0.14, 0.075, 0.06, "#c98a3a"), (-0.1, 0.07, 0.62, BERRY), (0.5, 0.085, 0.05, GOLD), (0.55, 0.095, 0.5, GOLD), (1.03, 0.11, 0.06, "#c98a3a")): x, y, z = at(k); p.append(C(r, h, x, y, z, c, n=18, e=e, **(M if c != BERRY else LE)))
    x, y, z = at(1.085); return p + [C(0.09, 0.01, x, y, z, "#9fd8ee", n=18, e=e, g="pane"), S(0.03, 0.03, 0.03, 0.1, 1.2, 0, GOLD, n=8, **M)]


def map_table():
    p = [B(1.3, 0.06, 0.86, 0, 0.74, 0, WAL, r=0.015, **WX), B(1.36, 0.03, 0.92, 0, 0.72, 0, GOLD, r=0.01, **M)] + [leg(x, z, 0.74) for x in (-0.54, 0.54) for z in (-0.32, 0.32)]
    p += [C(0.05, 0.02, -0.55, 0.8, -0.32, GOLD, n=14, **M), C(0.018, 0.16, -0.55, 0.82, -0.32, "#fff3dc", n=9), S(0.014, 0.03, 0.014, -0.55, 0.97, -0.32, "#ffc24a", n=7, g="glow")]
    return p + pile(0.52, 0.8, -0.3, 3, 4, 0.7)


def pedestal():
    """What the planets turn on: a drum of walnut with a dark blue top and a rim of brass."""
    return [L([[0.001, 0], [0.62, 0], [0.64, 0.05], [0.4, 0.14], [0.3, 0.3], [0.28, 0.5], [0.42, 0.68], [0.94, 0.76], [0.98, 0.8], [0.001, 0.8]], WAL, 30, **WY), C(1.0, 0.035, 0, 0.8, 0, GOLD, n=40, **M), C(0.955, 0.01, 0, 0.832, 0, "#24356e", n=40)] + [F("leaf", 0.14, 0.2, 0.03, math.sin(a) * 0.335, 0.3, math.cos(a) * 0.335, GOLD, e=[0, math.degrees(a), 0], **M) for a in (-0.7, 0, 0.7)]


def globe_lamp(c): return [C(0.05, 0.02, 0, 0, 0, GOLD, n=12, **M), S(0.09, 0.09, 0.09, 0, 0.1, 0, c, n=14, g="glow")]


def stacks():
    q = Room(); c = -1.0; R = 3.5
    for a in range(-165, 180, 15):
        if abs(a) < 48: continue
        t = math.radians(a); q.quiet(HIDE, at=(round(math.sin(t) * 3.3, 2), round(c + math.cos(t) * 3.3, 2)), block=[0.95, 0.06], ry=a)
    q.put(arch(), at=(-2.42, -3.18), ry=48, block=[1.3, 0.2], shadow=False); q.tap("out", "Library", (-2.36, 0, -3.1), (1.0, 2.1, 1.0), icon="door", stand=[-1.75, -2.5], face=228)
    q.put(pedestal(), at=(0, c), block=[1.6, 1.6]); q.tap("planets", "Planets", (0, 0, c), (2.0, 1.6, 2.0), icon="x-lb-orbit", stand=[0, 0.35], face=180)
    q.put(telescope(), at=(1.05, -3.1), ry=0, block=[0.6, 0.6], id="scope"); q.tap("scope", "Telescope", (1.05, 0, -3.1), (0.8, 2.0, 1.2), icon="k-scope", stand=[1.0, -2.35], face=180)
    q.put(map_table(), at=(-2.1, -0.75), ry=78, block=[1.3, 0.8]); q.tap("map", "Old map", (-2.1, 0, -0.75), (1.0, 1.2, 1.3), icon="x-lb-map", stand=[-1.35, 0.1], face=230)
    q.quiet([C(0.62, 0.012, 0, 0, 0, BERRY, n=36), C(0.54, 0.014, 0, 0, 0, "#c86f7f", n=36)], at=(2.35, 0.45)); q.put(armchair("#38605a"), at=(2.35, 0.35), ry=-52, block=[0.74, 0.7]); q.sit("nook", (2.31, 0.48, 0.38), -52, stand=[1.62, 0.9], icon="seat")
    q.tap("chest", "Chest", (2.45, 0, -2.0), (1.0, 0.9, 0.9), icon="x-lb-chest", stand=[1.75, -1.55], face=125)
    for x, z, k in ((-2.75, 0.85, 1), (2.95, -0.75, 4)): q.quiet(pile(0, 0, 0, 5, k, 1.15), at=(x, z))
    return {"id": "stacks", "name": "Secret study", "icon": "x-lb-door", "kind": "room", "area": [-3.3, -4.5, 3.3, 1.9], "view": {"tall": 5.9, "wide": 3.4, "y": 2.35, "pitch": 11, "portrait": {"tall": 7.2, "wide": 3.3, "y": 2.75, "pitch": 11}},
            "arrive": {"start": {"at": [-1.55, -2.3], "face": 40}}, "props": q.props, "taps": q.taps, "lamps": []}


if __name__ == "__main__":
    save(os.path.join(OUT, "library.json"), library()); save(os.path.join(OUT, "stacks.json"), stacks())
