"""Walls, floors, windows and doors of the magazine collection. The drawings are in src/view/patterns-magazine.ts."""
import json, os
def S(id, name, pat, styles, *cols): return {'id': id, 'name': name, **({'pat': pat} if pat else {}), 'styles': styles.split(), 'cols': [list(c) for c in cols]}
OUT = {
    'wall': [
        S('boiserie', 'Panelled wall', 'boiserie', 'paris classic luxurious palazzo', ('#f3efe7', '#b9ad9b'), ('#e4ddcf', '#a89a82'), ('#c9d0c2', '#8b967f'), ('#ecd5cb', '#b98f80'), ('#b9c5cf', '#7f909f'), ('#5a6b5f', '#35433a'), ('#3f4a5c', '#232b38'), ('#6b2b36', '#421820')),
        S('shirtstripe', 'Shirt stripe', 'shirtstripe', 'coastal paris farmhouse classic', ('#f8f4ea', '#a9c0d3'), ('#f8f4ea', '#c9bda6'), ('#f8f4ea', '#a7b79c'), ('#f9f1ea', '#dcaea0'), ('#f8f2e4', '#d9bd84'), ('#33475f', '#5b7290')),
        S('garden', 'Painted garden', 'garden', 'paris farmhouse coastal classic palazzo', ('#efe9da', '#d98f86'), ('#d3dedb', '#f3ebdf'), ('#c9d6c4', '#f1d2c4'), ('#f0dcd0', '#b9656a'), ('#3f5a53', '#e8b7a4'), ('#2f4058', '#d9c39a'), ('#e6ca8f', '#fbf3e4')),
        S('fanfare', 'Golden fans', 'fanfare', 'deco luxurious palazzo', ('#1d4a3f', '#c79d4e'), ('#262528', '#c79d4e'), ('#5f1d2a', '#d0a55c'), ('#efe4d3', '#c0954c'), ('#22365a', '#c9a35a'), ('#d9b3a2', '#f4e3cf')),
    ],
    'floor': [
        S('oakbone', 'Oak herringbone', 'oakbone', 'paris quiet farmhouse classic', ('#d8b487', '#a0764a'), ('#e7d6bb', '#bf9f76'), ('#b98a5e', '#7a5031'), ('#8a5f42', '#53341f'), ('#5f4433', '#33231a')),
        S('marbletile', 'Marble tiles', 'marbletile', 'quiet paris deco luxurious modern', ('#f4f1ec', '#8f8a86'), ('#efe4d6', '#b08f6c'), ('#e9d5cd', '#a2726a'), ('#3b3a3c', '#a79f96'), ('#d3dcd3', '#6d8374')),
        S('travertile', 'Travertine tiles', 'travertile', 'quiet midcentury coastal bleached modern', ('#e9dcc6', '#b99c74'), ('#efe8dc', '#c3b295'), ('#d9c4a6', '#a07f56'), ('#d5cfc6', '#9a9084')),
        S('terracotta', 'Terracotta tiles', 'terracotta', 'farmhouse seventies boho cottage thrifted', ('#c98262', '#a35a3e'), ('#d9a184', '#b9775a'), ('#a9634a', '#7c412e'), ('#dcbfa2', '#b8926f')),
        S('brassline', 'Stone with brass lines', 'brassline', 'deco luxurious palazzo', ('#efe6d8', '#b98f47'), ('#39373a', '#c79d4e'), ('#2a5548', '#c79d4e'), ('#e6cfc3', '#b98f47')),
    ],
    'window': [S('slim', 'Slim frame', None, 'quiet midcentury deco coastal modern', ('#f3eee4', '#e6dac5'), ('#c9a577', '#e9dcc6'), ('#7a4e33', '#94633f'), ('#2f2d2e', '#4a4644'), ('#b9924f', '#2b292b'), ('#8d9a86', '#efe8da'), ('#fbf8f1', '#d9c09c'))],
    'door': [S('smooth', 'Smooth door', None, 'quiet midcentury deco coastal modern', ('#efe8dc', '#c9a35e'), ('#c79f70', '#efe6d6'), ('#7d4f34', '#c7a052'), ('#2b292b', '#d2a550'), ('#1f4a3e', '#d2a550'), ('#7f9072', '#efe6d6'), ('#617b99', '#efe6d6'), ('#8d9a8c', '#c9a35e'), ('#fbf8f1', '#d9c09c'), ('#5f1d2a', '#d2a550'), ('#cd5139', '#d2a550'), ('#2f8c86', '#d2a550'), ('#5c6e4c', '#c9a35e'))],
}
def write():
    f = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'data', 'surfaces-magazine.json')
    with open(f, 'w') as o: o.write('{\n' + ',\n'.join(f'"{k}": [\n' + ',\n'.join(json.dumps(s) for s in v) + '\n]' for k, v in OUT.items()) + '\n}\n')
