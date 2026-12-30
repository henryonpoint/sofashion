"""The diplomas from the university (the first, the second and the third degree look different; one color for every major and one for all of them) and a frame for what came out of each class. Run: python3 tools/college_items.py. Writes items-college.json and colors-college.json."""
import json, pathlib
D = pathlib.Path(__file__).parent.parent / 'src/data'
def box(w, h, d, x, y, z, c, f=None, **k): return {'s': 'box', 'd': [w, h, d], 'c': c, 'p': [x, y, z], 'r': 0, **({'f': f} if f else {}), **k}
def flat(shape, w, h, t, x, y, z, c, **k): return {'s': 'flat', 'shape': shape, 'd': [w, h, t], 'c': c, 'p': [x, y, z], 'n': 2, **k}
W, H = 0.8, 0.62
P = [box(W - 0.08, H - 0.08, 0.006, 0, -(H - 0.08) / 2, 0.012, '#fffaf0')]
for s in (-1, 1): P += [box(0.05, H, 0.034, s * (W - 0.05) / 2, -H / 2, 0.017, 'b', 'woodx'), box(0.006, H - 0.18, 0.002, s * (W / 2 - 0.1), -(H - 0.18) / 2, 0.016, '#e0ab4c', 'metal')]
for y in (-H / 2, H / 2 - 0.05): P.append(box(W - 0.1, 0.05, 0.034, 0, y, 0.017, 'b', 'woodx'))
for y in (-(H - 0.18) / 2, (H - 0.18) / 2): P.append(box(W - 0.2, 0.006, 0.002, 0, y - 0.003, 0.016, '#e0ab4c', 'metal'))
P += [flat('maple', 0.115, 0.115, 0.004, 0, 0.082, 0.017, 'a'), box(0.4, 0.022, 0.002, 0, 0.012, 0.016, '#5c3728'), box(0.3, 0.01, 0.002, 0, -0.022, 0.016, '#c9a87a'), box(0.34, 0.01, 0.002, 0, -0.05, 0.016, '#c9a87a'), box(0.26, 0.01, 0.002, 0, -0.078, 0.016, '#c9a87a'),
      box(0.15, 0.006, 0.002, -0.17, -0.165, 0.016, '#5c3728'), {'s': 'tube', 'd': [0.003], 'pts': [[-0.23, -0.15, 0.017], [-0.2, -0.135, 0.017], [-0.18, -0.155, 0.017], [-0.15, -0.135, 0.017], [-0.11, -0.15, 0.017]], 'c': '#5c3728', 'n': 8},
      box(0.035, 0.11, 0.004, 0.165, -0.24, 0.018, 'a', e=[0, 0, -14]), box(0.035, 0.11, 0.004, 0.205, -0.24, 0.018, 'a', e=[0, 0, 14]), {'s': 'cyl', 'd': [0.048, 0.01], 'p': [0.185, -0.13, 0.02], 'e': [90, 0, 0], 'c': '#e0ab4c', 'f': 'metal', 'n': 24}, {'s': 'cyl', 'd': [0.036, 0.012], 'p': [0.185, -0.13, 0.022], 'e': [90, 0, 0], 'c': 'a', 'n': 20}, flat('star', 0.034, 0.034, 0.004, 0.185, -0.147, 0.03, '#ffe3a0')]
A = ['#c9405f', '#3f8f9a', '#e0803a', '#2f5da8', '#3f8a5c', '#6b4aa8', '#b98a35']; B = ['#6a4129', '#8a5a3c', '#6a4129', '#4a2f24', '#8a5a3c', '#4a2f24', '#6a4129']
gold = '#e0ab4c'
def disc(r, t, x, y, z, c, f=None, **k): return {'s': 'cyl', 'd': [r, t], 'p': [x, y, z], 'e': [90, 0, 0], 'c': c, 'n': 28, **({'f': f} if f else {}), **k}
def lines(y, z, w=1.): return [box(0.36 * w, 0.02, 0.002, 0, y, z, '#5c3728')] + [box(q * w, 0.009, 0.002, 0, y - 0.034 - i * 0.027, z, '#c9a87a') for i, q in enumerate((.28, .32, .24))]
# the second: a gold frame, a mat in the color of the major, and the tassel of her cap over the corner
P2 = [box(W - 0.04, H - 0.04, 0.008, 0, -(H - 0.04) / 2, 0.01, 'a', 'velvet'), box(W - 0.25, H - 0.25, 0.006, 0, -(H - 0.25) / 2, 0.02, '#fffaf0')]
for s_ in (-1, 1): P2 += [box(0.03, H, 0.036, s_ * (W - 0.03) / 2, -H / 2, 0.018, gold, 'metal'), box(0.008, H - 0.24, 0.006, s_ * (W - 0.245) / 2, -(H - 0.24) / 2, 0.022, gold, 'metal')]
for y in (-H / 2, H / 2 - 0.03): P2.append(box(W - 0.06, 0.03, 0.036, 0, y, 0.018, gold, 'metal'))
for y in (-(H - 0.24) / 2, (H - 0.24) / 2 - 0.008): P2.append(box(W - 0.24, 0.008, 0.006, 0, y, 0.022, gold, 'metal'))
P2 += [flat('maple', 0.1, 0.1, 0.004, 0, 0.065, 0.025, 'a')] + lines(0.02, 0.024) + [disc(0.036, 0.008, 0, -0.125, 0.026, gold, 'metal'), flat('star', 0.04, 0.04, 0.004, 0, -0.145, 0.032, '#fff3d6')]
P2 += [{'s': 'tube', 'd': [0.007], 'pts': [[0.14, 0.316, 0.036], [0.26, 0.3, 0.046], [0.3, 0.2, 0.048], [0.302, 0.06, 0.046]], 'c': '#fff3c4', 'n': 14}, {'s': 'ball', 'd': [0.02, 0.018, 0.018], 'p': [0.302, 0.03, 0.046], 'c': gold, 'n': 10, 'f': 'metal'}, {'s': 'cyl', 'd': [0.03, 0.13, 0.013], 'p': [0.302, -0.095, 0.046], 'c': '#fff3c4', 'n': 14}]
# the third: a round one of wood with a laurel of gold and two ribbons
import math
R3 = 0.33
P3 = [disc(R3, 0.03, 0, 0, 0, 'b', 'woodx'), {'s': 'torus', 'd': [R3 - 0.006, 0.013], 'p': [0, 0, 0.03], 'c': gold, 'f': 'metal', 'n': 44}, disc(0.235, 0.008, 0, 0.0, 0.028, '#fffaf0'), {'s': 'torus', 'd': [0.235, 0.006], 'p': [0, 0, 0.036], 'c': 'a', 'n': 40}]
for i in range(9):
    for s_ in (-1, 1):
        t = math.radians(-78 + i * 18.5); x, y = 0.283 * math.cos(t) * s_, 0.283 * math.sin(t); P3.append(flat('leaf', 0.036, 0.078, 0.008, x, y, 0.04, gold, f='metal', e=[0, 0, (math.degrees(t) + 22) * s_ if s_ > 0 else -(math.degrees(t) + 22)]))
P3 += [flat('maple', 0.13, 0.13, 0.006, 0, 0.1, 0.034, 'a')] + [dict(q, d=[q['d'][0] * .84, *q['d'][1:]]) for q in lines(0.03, 0.033)] + [flat('star', 0.05, 0.05, 0.006, k * 0.07, -0.13 + (0 if k else -0.014), 0.034, gold, f='metal') for k in (-1, 0, 1)]
P3 += [box(0.07, 0.17, 0.006, k * 0.05, -0.47, 0.012, 'a', e=[0, 0, k * 9]) for k in (-1, 1)] + [{'s': 'flat', 'shape': 'bow', 'd': [0.2, 0.11, 0.03], 'p': [0, -0.325, 0.045], 'c': 'a'}, {'s': 'ball', 'd': [0.022, 0.022, 0.016], 'p': [0, -0.347, 0.062], 'c': gold, 'n': 10, 'f': 'metal'}]
# what came out of a class: a slim frame, a cream mat and a small gold leaf. Its picture is the one she took home (src/view/paintings.ts)
FW, FH = 0.7, 0.92
def work(k, name):
    p = [box(0.51, 0.68, 0.006, 0, -0.31, 0.018, '#ffffff', g='mine'), box(FW - 0.05, FH - 0.05, 0.01, 0, -(FH - 0.05) / 2, 0.008, '#fffaf0'), box(0.525, 0.695, 0.003, 0, -0.3175, 0.0145, 'b')]
    for s_ in (-1, 1): p.append(box(0.035, FH, 0.034, s_ * (FW - 0.035) / 2, -FH / 2, 0.017, 'a', 'woodx'))
    for y in (-FH / 2, FH / 2 - 0.035): p.append(box(FW - 0.07, 0.035, 0.034, 0, y, 0.017, 'a', 'woodx'))
    return {'id': 'own-work-' + k, 'name': name, 'cat': 'wall', 'styles': [], 'place': 'wall', 'size': [FW, FH, 0.036], 'cols': 'own-frame', 'tap': 'wobble', 'parts': p + [flat('maple', 0.055, 0.055, 0.005, 0, -0.392, 0.015, gold, f='metal')]}
WORKS = [work(k, n) for k, n in (('drape', 'My draping'), ('dye', 'My dyed silk'), ('card', 'My model room'), ('sunroom', 'My sunny room'), ('marble', 'My marbled paper'), ('clay', 'My pot'), ('pitch', 'My pitch'), ('lemon', 'My lemonade stall'), ('foam', 'My foam'), ('light', 'My light'), ('compose', 'My tune'), ('conduct', 'My concert'))]
def dip(i, name, size, parts): return {'id': i, 'name': name, 'cat': 'hidden', 'styles': [], 'place': 'wall', 'size': size, 'cols': 'college-major', 'tap': 'wobble', 'parts': parts}
dump = lambda v: json.dumps(v, ensure_ascii=False, separators=(',', ':'))
(D / 'items-college.json').write_text('[\n' + ',\n'.join(map(dump, [dip('college-diploma', 'Diploma', [W, H, 0.036], P), dip('own-diploma-2', 'Second diploma', [W, H, 0.06], P2), dip('own-diploma-3', 'Third diploma', [2 * R3, 2 * R3 + 0.16, 0.07], P3), *WORKS])) + '\n]\n'); (D / 'colors-college.json').write_text(dump({'college-major': [[a, b] for a, b in zip(A, B)]}) + '\n')
