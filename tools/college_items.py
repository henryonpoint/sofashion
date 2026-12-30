"""The diploma from the university, to hang at home: one color for every major and one for all of them. Run: python3 tools/college_items.py. Writes items-college.json and colors-college.json."""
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
dump = lambda v: json.dumps(v, ensure_ascii=False, separators=(',', ':'))
(D / 'items-college.json').write_text('[\n' + dump({'id': 'college-diploma', 'name': 'Diploma', 'cat': 'hidden', 'styles': [], 'place': 'wall', 'size': [W, H, 0.036], 'cols': 'college-major', 'tap': 'wobble', 'parts': P}) + '\n]\n'); (D / 'colors-college.json').write_text(dump({'college-major': [[a, b] for a, b in zip(A, B)]}) + '\n')
