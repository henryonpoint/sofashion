"""The picture books of the library as things for her homes: every one stands in a small walnut rest with its own cover to the front.
Run: python3 tools/library_items.py. Writes items-library.json and colors-library.json. The covers are in src/game/loans.ts."""
import json, pathlib, re
D = pathlib.Path(__file__).parent.parent / 'src/data'
BOOKS = re.findall(r"\{ id: '(\w+)', name: (?:'([^']+)'|\"([^\"]+)\"), c: '(#\w+)' \}", (D.parent / 'game/loans.ts').read_text())
W, H, T, Y, Z = 0.21, 0.255, 0.034, 0.022, 0.018
def box(w, h, d, x, y, z, c, f=None, **k): return {'s': 'box', 'd': [w, h, d], 'c': c, 'p': [x, y, z], **({'f': f} if f else {}), **{'r': 0, **k}}
M = Y + H * 0.54; F = Z + 0.001
def flat(shape, w, h, x, y, c, k=0, **q): return {'s': 'flat', 'shape': shape, 'd': [w, h, 0.004], 'c': c, 'p': [x, M + y, F + k * 0.0025], 'n': 2, **q}
def dot(r, x, y, c, k=0, s=1.0): return {'s': 'ball', 'd': [r, r * s, 0.004 + k * 0.002], 'c': c, 'p': [x, M + y, F], 'n': 14}
def bar(w, h, x, y, c, k=0, **q): return box(w, h, 0.004, x, M + y, F + k * 0.0025, c, **q)
def ring(R, r, x, y, c, e=None): return {'s': 'torus', 'd': [R, r], 'c': c, 'p': [x, M + y, F + 0.002], 'n': 20, **({'e': e} if e else {})}
def cat(c, l): return [flat('tri', 0.036, 0.04, s * 0.029, 0.044, c) for s in (-1, 1)] + [dot(0.052, 0, 0, c, 1, 0.88), dot(0.026, 0, -0.018, l, 2, 0.66)] + [dot(0.0065, s * 0.02, 0.006, '#33222e', 3) for s in (-1, 1)]
def house(c, r, w='#ffd45e'): return [bar(0.09, 0.066, 0, -0.056, c), flat('tri', 0.13, 0.066, 0, 0.042, r, 1)] + [bar(0.02, 0.022, s * 0.023, -0.03, w, 1) for s in (-1, 1)]
MARK = {
    'pop': [bar(0.03, 0.09, s * 0.042, -0.06, '#ffd9a8') for s in (-1, 1)] + [bar(0.044, 0.11, 0, -0.06, '#fff0d8', 1)] + [flat('tri', 0.04, 0.034, s * 0.042, 0.047, '#7fd0e0', 1) for s in (-1, 1)] + [flat('tri', 0.056, 0.04, 0, 0.07, '#7fd0e0', 2)],
    'dress': [flat('tri', 0.13, 0.11, 0, -0.018, '#8e2f4f'), bar(0.046, 0.05, 0, 0.022, '#8e2f4f', 1), flat('bow', 0.05, 0.03, 0, 0.018, '#ffd45e', 3)],
    'stars': [flat('star', 0.1, 0.1, 0, 0, '#ffe9a8')] + [dot(0.007, x, y, '#ffffff') for x, y in ((-0.06, 0.06), (0.066, 0.05), (0.05, -0.065), (-0.056, -0.05))],
    'flowers': [flat('flower', 0.12, 0.12, 0, 0.006, '#ffffff'), dot(0.022, 0, 0.006, '#ffc94d', 2)],
    'cats': cat('#5a4a68', '#8a7a9a'), 'flip': cat('#f59a45', '#fff0dc'),
    'sea': [dot(0.056, -0.008, -0.004, '#eafaff', 1, 0.6), flat('heart', 0.05, 0.04, 0.062, 0.02, '#eafaff', 1, e=[0, 0, 150]), dot(0.006, -0.036, 0.004, '#1c4a60', 3)] + [dot(0.007, -0.02 + i * 0.012, 0.05 + i * 0.016, '#bfeaff') for i in range(3)],
    'house': house('#fff3e0', '#c8445a'), 'homes': house('#ffe3b8', '#e8743c', '#4f8fae') + [bar(0.13, 0.008, 0, 0.01, '#fff6e6', 3, e=[0, 0, 9])],
    'mirror': [flat('leaf', 0.036, 0.062, 0, 0, c, i % 2, e=[0, 0, i * 45]) for i, c in enumerate(('#ff8fb0', '#ffc94d', '#8fd9a8', '#6fc7e8', '#b79be8', '#ff9f6e', '#ff8fb0', '#ffc94d'))],
    'ages': [flat('sail', 0.05, 0.1, 0.028, -0.002, '#e8b04a'), flat('sail', 0.05, 0.1, -0.028, -0.002, '#f7ecd8', 1, e=[0, 180, 0]), flat('bow', 0.07, 0.044, 0, 0.056, '#ff9fb8', 2)],
    'tide': [flat('star', 0.074, 0.074, 0.012, -0.004, '#ff9f6e')] + [bar(0.16, 0.012, 0, -0.066 + i * 0.024, c, i) for i, c in enumerate(('#bff0e6', '#7fd6cc'))] + [dot(0.014, -0.05, 0.05, '#fff3c4')],
    'worlds': [dot(0.042, 0, 0, '#ff9f6e', 2), ring(0.062, 0.005, 0, 0, '#ffe3a0', [62, 14, 0])] + [dot(0.006, x, y, '#ffffff') for x, y in ((-0.06, 0.066), (0.058, 0.058), (-0.05, -0.066))],
    'cook': [bar(0.1, 0.05, 0, -0.046, '#fff3dc', r=0.004), bar(0.12, 0.012, 0, 0.004, '#8e2f4f', 1), dot(0.009, 0, 0.022, '#ffd45e', 1)] + [flat('heart', 0.026, 0.026, x, y, '#ffe3d0') for x, y in ((-0.03, 0.05), (0.004, 0.07), (0.036, 0.046))],
    'case': [ring(0.04, 0.007, -0.01, 0.014, '#e8b04a'), bar(0.014, 0.056, 0.04, -0.074, '#c9905a', 0, e=[0, 0, 42]), dot(0.036, -0.01, 0.014, '#e6f4f8', 0), flat('bow', 0.05, 0.034, -0.01, 0.014, '#e2507e', 3)],
}
REST = [box(0.19, 0.022, 0.1, 0, 0, 0, '#7a4a30', 'woodx', r=0.004), box(0.17, 0.016, 0.01, 0, 0.022, 0.034, '#9a6240', 'woodx', r=0.003), box(0.03, 0.15, 0.01, 0, 0.02, -0.036, '#7a4a30', 'woody')]
def item(i, n):
    P = REST + [box(W, H, T, 0, Y, 0, 'a', r=0.003), box(W - 0.012, H + 0.0006, T - 0.012, 0.0066, Y - 0.0003, 0, '#fff6e2'), box(0.012, H - 0.002, 0.0012, -W / 2 + 0.014, Y + 0.001, F - 0.001, '#e8b04a', 'metal')]
    return {'id': f'lib-{i}', 'name': n, 'cat': 'small', 'styles': [], 'place': 'small', 'size': [0.22, 0.28, 0.11], 'cols': f'lib-{i}', 'tap': 'read', 'parts': P + MARK[i]}
dump = lambda v: json.dumps(v, ensure_ascii=False, separators=(',', ':')); num = lambda v: [num(q) for q in v] if isinstance(v, list) else {k: num(q) for k, q in v.items()} if isinstance(v, dict) else round(v, 4) if isinstance(v, float) else v
(D / 'items-library.json').write_text('[\n' + ',\n'.join(dump(num(item(i, a or b))) for i, a, b, _ in BOOKS) + '\n]\n'); (D / 'colors-library.json').write_text(dump({f'lib-{i}': [[c]] for i, _, _, c in BOOKS}) + '\n')
print(len(BOOKS), 'books')
