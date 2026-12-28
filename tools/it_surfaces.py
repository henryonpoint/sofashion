"""Painted tiles from the warm coast, for walls and floors, in all their colors. Run: python3 tools/it_surfaces.py. The drawings are in src/view/patterns-riviera.ts."""
import json, os
W = '#fbf7ec'
out = {
    'wall': [
        {'id': 'lemontile', 'name': 'Lemon tiles', 'pat': 'lemontile', 'styles': ['coastal', 'palazzo', 'farmhouse', 'cottage'], 'cols': [[W, '#2f6fb0'], [W, '#4f9a86'], ['#eaf4f6', '#2f86a8'], ['#fdf3d9', '#d9833c'], [W, '#c8566a'], ['#f3f1ea', '#5b6470']]},
        {'id': 'fishtile', 'name': 'Little fish tiles', 'pat': 'fishtile', 'styles': ['coastal', 'beachy', 'palazzo'], 'cols': [[W, '#3f8fc0'], [W, '#3fa59a'], ['#e6f3f2', '#2f7f98'], ['#fbeee4', '#e07f62'], ['#fdf5dc', '#dba63a'], ['#eef0fa', '#6a78c4']]},
    ],
    'floor': [
        {'id': 'startile', 'name': 'Painted star tiles', 'pat': 'startile', 'styles': ['coastal', 'palazzo', 'classic', 'boho'], 'cols': [[W, '#3a78b5'], [W, '#4b9c93'], ['#f7f1e2', '#6f93b4'], ['#fbf3e2', '#d98a4c'], [W, '#c56a7a'], ['#f4f0e6', '#7d9a5f'], ['#f6f3ec', '#5c6570']]},
        {'id': 'insetclay', 'name': 'Clay with painted squares', 'pat': 'insetclay', 'styles': ['farmhouse', 'coastal', 'palazzo', 'boho'], 'cols': [['#d99a78', '#2f6fb0'], ['#e6bfa0', '#3f8f9c'], ['#c8805f', '#2f7a6a'], ['#efdcc2', '#3a78b5'], ['#f1e8d8', '#d98a4c'], ['#b9694c', '#f0c24a']]},
    ],
}
with open(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'src/data/surfaces-riviera.json'), 'w') as f:
    f.write('{\n' + ',\n'.join(f'"{k}": [\n' + ',\n'.join('  ' + json.dumps(q) for q in v) + '\n]' for k, v in out.items()) + '\n}\n')
