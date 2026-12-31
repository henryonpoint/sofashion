"""Walls, floors, a window and a door for the mountain house in Montana. Run: python3 tools/mt_surfaces.py. The drawings are in src/view/patterns-montana.ts, the window and the door in src/view/openings-dream.ts."""
import json, os
out = {
    'wall': [
        {'id': 'riverstone', 'name': 'River stones', 'pat': 'riverstone', 'styles': ['alpine', 'lodge', 'farmhouse', 'cottage'], 'cols': [['#b3a593', '#8f8577'], ['#d3c7b4', '#e6dccb'], ['#8c9196', '#62666a'], ['#c0a184', '#8d7058'], ['#ebe4d8', '#cfc5b4'], ['#75706c', '#4a4644']]},
        {'id': 'logwall', 'name': 'Round logs', 'pat': 'logwall', 'styles': ['lodge', 'alpine', 'cottage', 'farmhouse'], 'cols': [['#cf9358', '#efe2cc'], ['#a8683c', '#d9c4a4'], ['#e2bd8a', '#f7efe0'], ['#7a5038', '#b9a184'], ['#b5aa9b', '#e9e4da'], ['#efe6d6', '#cfc2ac']]},
        {'id': 'woolplaid', 'name': 'Wool plaid', 'pat': 'woolplaid', 'styles': ['lodge', 'alpine', 'classic', 'thrifted', 'farmhouse'], 'cols': [['#f1e7d6', '#a9553f'], ['#e9e6da', '#55705c'], ['#ece6dc', '#7d8791'], ['#3f5247', '#1f2c27'], ['#8f3f35', '#3a2524'], ['#f3e6d2', '#c08a4a'], ['#34455a', '#1c2838']]},
        {'id': 'pinewood', 'name': 'Little pines', 'pat': 'pinewood', 'styles': ['lodge', 'alpine', 'cottage'], 'cols': [['#f4efe4', '#5f7f6a'], ['#e6ecea', '#4f6f7f'], ['#33483f', '#7f9a82'], ['#f6ebe0', '#b8795a'], ['#2f3d50', '#8fa6bd']]},
    ],
    'floor': [
        {'id': 'wideplank', 'name': 'Wide old boards', 'pat': 'wideplank', 'styles': ['alpine', 'lodge', 'farmhouse', 'cottage'], 'cols': [['#c4935f', '#7d5230'], ['#9a6b45', '#54351f'], ['#dfc19a', '#ab845a'], ['#6f4c36', '#38241a'], ['#bfb3a3', '#857a6c'], ['#efe4d0', '#c9b797']]},
        {'id': 'flagstone', 'name': 'Flagstones', 'pat': 'flagstone', 'styles': ['alpine', 'lodge', 'cottage', 'quiet'], 'cols': [['#a9a59d', '#7d7871'], ['#c9bca6', '#9b8d78'], ['#7f868c', '#565b60'], ['#b89c82', '#86694f'], ['#e2dccf', '#bdb4a3']]},
    ],
    'window': [
        {'id': 'timber', 'name': 'Timber and glass', 'styles': ['alpine', 'lodge', 'farmhouse'], 'cols': [['#a8713f', '#d9b382'], ['#6f4a30', '#9a6b45'], ['#d9b98c', '#f0e2c8'], ['#2f2d2c', '#5a5450'], ['#f3ede2', '#e0d5c2']]},
    ],
    'door': [
        {'id': 'lodgedoor', 'name': 'Planks and iron', 'styles': ['lodge', 'alpine', 'farmhouse', 'cottage'], 'cols': [['#a8713f', '#2f2b29'], ['#6f4a30', '#2a2625'], ['#3f5f52', '#2a2625'], ['#93453a', '#2a2625'], ['#d9b98c', '#4a4038'], ['#33455a', '#c9a25c']]},
    ],
}
with open(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'src/data/surfaces-montana.json'), 'w') as f:
    f.write('{\n' + ',\n'.join(f'"{k}": [\n' + ',\n'.join('  ' + json.dumps(q) for q in v) + '\n]' for k, v in out.items()) + '\n}\n')
