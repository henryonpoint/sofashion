"""The palace wall and the palace floor in all their colors. Run: python3 tools/fr_surfaces.py. The drawings are in src/view/patterns-france.ts."""
import json, os
G = '#cfa24a'
out = {
    'wall': [{'id': 'giltpanel', 'name': 'Gilded panels', 'pat': 'giltpanel', 'styles': ['luxurious', 'palazzo', 'paris', 'classic'], 'cols': [['#f5efe2', G], ['#cfdfe4', G], ['#f1d6d0', G], ['#d3dfc8', G], ['#f3e3b8', G], ['#ddd1e6', G], ['#f7f4ee', '#c3c7cc'], ['#8fb3b8', '#e2bd6a'], ['#7f3546', '#d9b25e'], ['#33504a', '#d9b25e']]}],
    'floor': [{'id': 'palaceparquet', 'name': 'Palace parquet', 'pat': 'palaceparquet', 'styles': ['luxurious', 'palazzo', 'paris', 'classic'], 'cols': [['#dcb685', '#b07f4c'], ['#eddcc0', '#c9a87c'], ['#c08d5c', '#85572f'], ['#8d6243', '#573822'], ['#d9cdbd', '#a8998a'], ['#e9c6b2', '#c08e78']]}],
}
with open(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'src/data/surfaces-france.json'), 'w') as f:
    f.write('{\n' + ',\n'.join(f'"{k}": [\n' + ',\n'.join('  ' + json.dumps(q) for q in v) + '\n]' for k, v in out.items()) + '\n}\n')
