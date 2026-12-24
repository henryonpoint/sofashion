"""Walls, floors, windows and curtains of the dream homes."""
import json, os
from mag_kit import ROOT
W = lambda id, name, pat, styles, *cols: {'id': id, 'name': name, 'pat': pat, 'styles': styles.split(), 'cols': [list(c) for c in cols]}
Q = lambda id, name, styles, *cols: {'id': id, 'name': name, 'styles': styles.split(), 'cols': [list(c) for c in cols]}
FR = [('#fbf7f0', '#e8dfd2'), ('#d9c6a6', '#efe6d6'), ('#33302f', '#4a4643'), ('#8a6a4f', '#d9c6a6'), ('#a9bcc3', '#fbf7f0'), ('#5d6b5c', '#efe6d6'), ('#b99a63', '#fbf7f0')]
ALL = {
    'wall': [
        W('loftbrick', 'Painted brick', 'loftbrick', 'loft thrifted farmhouse', ('#f1ebe2', '#cfc4b6'), ('#dcd0c2', '#a99682'), ('#c98a6b', '#8f5640'), ('#b9b3ab', '#7f7972'), ('#5c5653', '#3a3634'), ('#dfe5e4', '#a9b8ba')),
        W('limewash', 'Limewash', 'limewash', 'bleached quiet coastal loft', ('#f8f4ec', '#e9e0d2'), ('#e3d7c5', '#c4b093'), ('#cfd9dc', '#a5b7be'), ('#e9d3c3', '#cfa68e'), ('#c3cbbb', '#97a48f'), ('#8f9aa0', '#66737b'), ('#b9866c', '#965f49')),
        W('beadboard', 'Beadboard', 'beadboard', 'bleached coastal farmhouse', ('#f5f0e7', '#cfc3b0'), ('#d6dfe1', '#a7b8be'), ('#e6dac6', '#bda98a'), ('#c5cfc1', '#92a18e'), ('#5f7482', '#43545f'), ('#ecd9cd', '#c9a592')),
        W('grasscloth', 'Grasscloth', 'grasscloth', 'bleached coastal quiet midcentury', ('#eadfcb', '#c4af8a'), ('#d8c7a8', '#a98d63'), ('#cdd6d3', '#94a7a5'), ('#e6d4c6', '#bd9a83'), ('#6e7d70', '#4b584d'), ('#52606c', '#37434d')),
        W('branches', 'Painted branches', 'branches', 'quiet farmhouse coastal paris', ('#f4eee3', '#b5a98f'), ('#e4e9e4', '#8fa394'), ('#e3eaee', '#8ba3b1'), ('#f3e3d8', '#c78f78'), ('#4c5a50', '#a9b89f'), ('#3f4d5c', '#b9a77f')),
        W('ripples', 'Sand ripples', 'ripples', 'bleached soft coastal', ('#f2eadd', '#d8c7aa'), ('#dfe7e9', '#aec0c7'), ('#efdccf', '#d3aa94'), ('#dfe3d6', '#aebaa1'), ('#5f7482', '#8aa0ac')),
        W('seatile', 'Sea glaze tiles', 'seatile', 'bleached coastal soft', ('#f3eee4', '#d3c8b6'), ('#c9d8dc', '#8fabb5'), ('#cddacb', '#93ab93'), ('#ecd0c2', '#cd9782'), ('#6f8f98', '#466670')),
    ],
    'floor': [
        W('oldboards', 'Old wide boards', 'oldboards', 'loft farmhouse thrifted', ('#c99d70', '#8f6238'), ('#b58a63', '#74502f'), ('#dcc6a6', '#a98b62'), ('#8a6549', '#54392a'), ('#c3b9ab', '#8c8073'), ('#efe8dd', '#c4b6a2')),
        W('bleachoak', 'Bleached oak', 'bleachoak', 'bleached coastal quiet soft', ('#eadcc6', '#bfa47e'), ('#f0e9dd', '#cdbda5'), ('#dcc6a5', '#a98a60'), ('#d6cfc4', '#a1978a'), ('#d8dcd9', '#a3aca9')),
        W('chevron', 'Chevron oak', 'chevron', 'quiet paris farmhouse', ('#dcbf97', '#a67f51'), ('#e9dac2', '#bfa27a'), ('#b98e63', '#774f30'), ('#8c684d', '#553a2a'), ('#cfc6b9', '#968a7b')),
        W('slabs', 'Stone slabs', 'slabs', 'loft modern quiet bleached', ('#e6dfd4', '#bdb19f'), ('#cfccc7', '#9b9792'), ('#8e8c8a', '#5f5d5c'), ('#dfd2bf', '#b89e7c')),
        W('seatile', 'Sea glaze tiles', 'seatile', 'bleached coastal soft', ('#eae3d6', '#c8bca7'), ('#c9d8dc', '#8fabb5'), ('#cddacb', '#93ab93'), ('#e2bfae', '#c48b74'), ('#6f8f98', '#466670')),
    ],
    'window': [Q('steel', 'Steel panes', 'loft modern farmhouse', FR[2], FR[0], FR[1], FR[5], FR[6], ('#6e2f2c', '#8f6541')), Q('arches', 'Row of arches', 'bleached coastal quiet', ('#e4d8c5', '#efe6d6'), FR[0], *FR[2:]), Q('grand', 'Grand arch', 'quiet paris bleached', FR[0], FR[1], *FR[2:])],
    'door': [Q('steel', 'Steel and glass', 'loft modern', ('#33302f', '#4a4643'), ('#fbf7f0', '#e8dfd2'), ('#5d6b5c', '#4b584a'), ('#6e2f2c', '#5a2624'), ('#b99a63', '#a3854f')), Q('arched', 'Arched light', 'bleached coastal quiet', ('#e3d0b3', '#cdb592'), ('#fbf7f0', '#d9c6a6'), ('#c3cfd4', '#a9bcc3'), ('#a9724a', '#8a5a38'), ('#5d6b5c', '#4b584a'), ('#8c4438', '#74352b'))],
    'curtain': [Q('sheer', 'Sheer linen', 'bleached coastal quiet loft soft', ('#fbf7ef', '#d9c6a6'), ('#eee3d0', '#b99a63'), ('#d5dfe3', '#d9c6a6'), ('#f0dccf', '#b99a63'), ('#d3dccf', '#d9c6a6'), ('#8f9aa3', '#33302f'), ('#fbf7ef', '#33302f'), ('#f4e6c2', '#d9c6a6'), ('#f6ead6', '#7a4e33'))],
}


def write():
    with open(os.path.join(ROOT, 'src/data/surfaces-dream.json'), 'w') as o: o.write('{\n' + ',\n'.join(f' {json.dumps(k)}: [\n  ' + ',\n  '.join(json.dumps(v) for v in l) + '\n ]' for k, l in ALL.items()) + '\n}\n')
