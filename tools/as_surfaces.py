"""Walls, floors, windows and doors for the two homes of Lantern Bay. Run: python3 tools/as_surfaces.py. The drawings are in src/view/patterns-asia.ts, the window and the doors in src/view/openings-dream.ts."""
import json, os
out = {
    'wall': [
        {'id': 'cloudsilk', 'name': 'Silk with clouds', 'pat': 'cloudsilk', 'styles': ['skyline', 'engawa', 'luxurious', 'deco', 'classic'], 'cols': [['#efe4d2', '#c9a878'], ['#dfe6df', '#93ad9c'], ['#f1d9cf', '#cf8f7c'], ['#d5dfe8', '#8aa5be'], ['#33486b', '#c9a55c'], ['#8f2f2c', '#d9a95a'], ['#2f5d57', '#a9c4a0']]},
        {'id': 'ricepaper', 'name': 'Rice paper panels', 'pat': 'ricepaper', 'styles': ['engawa', 'quiet', 'soft', 'bleached'], 'cols': [['#f8f2e4', '#b98a5c'], ['#f8f2e4', '#6b4a36'], ['#eef0e4', '#8a9a78'], ['#fbeee8', '#c9998a'], ['#eae6dc', '#3a3431']]},
        {'id': 'slatwall', 'name': 'Slim wood slats', 'pat': 'slatwall', 'styles': ['skyline', 'midcentury', 'modern', 'soft', 'quiet'], 'cols': [['#b98457', '#5a3b28'], ['#8a5f41', '#3a2519'], ['#dcc09a', '#8f6f4e'], ['#4a3a34', '#1f1816'], ['#e9e2d6', '#b5aa9a'], ['#7f9a8a', '#48604f']]},
        {'id': 'wavetile', 'name': 'Blue wave tiles', 'pat': 'wavetile', 'styles': ['engawa', 'skyline', 'coastal', 'beachy'], 'cols': [['#f3f1e8', '#3f6f9a'], ['#dcebe2', '#5f9a86'], ['#e4eef2', '#33548a'], ['#fbeee6', '#cf7f66'], ['#f3ecd9', '#c9a04a'], ['#33486b', '#c9d6df']]},
        {'id': 'inkhills', 'name': 'Ink mountains', 'pat': 'inkhills', 'styles': ['engawa', 'skyline', 'quiet'], 'cols': [['#f3efe4', '#6f8583'], ['#eef0ea', '#7f9a78'], ['#f6e8dc', '#b8806a'], ['#e3e9ee', '#6a86a3'], ['#3f4f5c', '#a9bcc4']]},
    ],
    'floor': [
        {'id': 'tatamimat', 'name': 'Tatami mats', 'pat': 'tatamimat', 'styles': ['engawa', 'quiet', 'bleached', 'soft'], 'cols': [['#dcd5a4', '#4c5f48'], ['#e2d6aa', '#3a3a3c'], ['#d9cc98', '#7a4a34'], ['#e6dfc4', '#8a7f6a'], ['#d3d3a2', '#33486b'], ['#e4d8b4', '#8f3f3a']]},
        {'id': 'nonyatile', 'name': 'Nonya flower tiles', 'pat': 'nonyatile', 'styles': ['skyline', 'boho', 'retro', 'palazzo', 'cottage'], 'cols': [['#f3ead6', '#3f9a93'], ['#f6e6dc', '#d9707f'], ['#eaf0ea', '#4f7fae'], ['#f6ecd0', '#d98f3a'], ['#eef0dc', '#6f9a5f'], ['#ece4ee', '#8a6aa8']]},
        {'id': 'mossstones', 'name': 'Stones in moss', 'pat': 'mossstones', 'styles': ['engawa', 'cottage', 'boho'], 'cols': [['#7f9f58', '#a9aba3'], ['#6a8f55', '#c4beae'], ['#98b26c', '#8f9694'], ['#a58f5a', '#b3aea3']]},
        {'id': 'raked', 'name': 'Raked gravel', 'pat': 'raked', 'styles': ['engawa', 'quiet', 'bleached'], 'cols': [['#e6e1d5', '#c4bcaa'], ['#d6d6d0', '#adada6'], ['#efe3cb', '#cdb891'], ['#cfd6d2', '#a3aea8']]},
        {'id': 'hinoki', 'name': 'Long cypress boards', 'pat': 'hinoki', 'styles': ['engawa', 'skyline', 'soft', 'quiet', 'midcentury'], 'cols': [['#dcb888', '#a97c4e'], ['#b98457', '#7a5030'], ['#8a5f41', '#54351f'], ['#ecdcc0', '#c4a77c'], ['#5a4132', '#33231a'], ['#c9c0b2', '#998e7d']]},
    ],
    'window': [
        {'id': 'skyglass', 'name': 'Wall of glass', 'styles': ['skyline', 'modern', 'soft', 'luxurious', 'loft'], 'cols': [['#8a6a4c', '#e4d6c0'], ['#3a3634', '#d8cfc2'], ['#f3ede2', '#e6dcc8'], ['#c9a25c', '#efe4d0'], ['#5f7d74', '#e3e6da']]},
    ],
    'door': [
        {'id': 'paperdoor', 'name': 'Paper lattice', 'styles': ['engawa', 'quiet', 'soft'], 'cols': [['#b98457', '#f8f1e0'], ['#6b4a36', '#f8f1e0'], ['#2f2a2c', '#f3ead9'], ['#dcc09a', '#fbf6ea'], ['#7f9a86', '#f8f4e6']]},
        {'id': 'moondoor', 'name': 'Lacquer moon', 'styles': ['skyline', 'luxurious', 'deco'], 'cols': [['#a32f2b', '#d9b45e'], ['#6b4430', '#c9a25c'], ['#2f5d57', '#d9b45e'], ['#2c2729', '#d9b45e'], ['#e9dcc6', '#b98a4a'], ['#33486b', '#d9b45e']]},
    ],
}
with open(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'src/data/surfaces-asia.json'), 'w') as f:
    f.write('{\n' + ',\n'.join(f'"{k}": [\n' + ',\n'.join('  ' + json.dumps(q) for q in v) + '\n]' for k, v in out.items()) + '\n}\n')
