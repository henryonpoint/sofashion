"""Colorways of the magazine collection. A slot has one material: a is the fabric or body, b legs or frame, c the accent, d something extra such as stone, brass or bedding."""
import json, os
from mag_kit import ROOT
SETS = {}
def style(name, rows, wood, lamp, art, bed):
    """rows: fabric, wood, accent, extra. The other sets of a style follow it, so rooms match."""
    SETS[name] = rows; SETS[name + '-wood'] = wood; SETS[name + '-lamp'] = lamp; SETS[name + '-art'] = art; SETS[name + '-bed'] = bed
# extra is stone. Wood: body, plinth, fronts, stone top. Lamp: shade, base, detail. Art: shape, frame, accent, paper. Bed: headboard, wood, throw, bedding.
style('mag-quiet', [['#efe7da', '#c9a57d', '#cdbca4', '#e2d3bd'], ['#d8c8b2', '#b58c63', '#f5efe5', '#dac8ae'], ['#b7a994', '#8f6a4a', '#efe7da', '#e6dccb'], ['#8f8873', '#6f513b', '#e9dfcf', '#d2c5b1'], ['#f7f3ec', '#d9bc96', '#b98d72', '#ece4d8'], ['#94634c', '#7c563c', '#ead9c6', '#dccbb4']],
    [['#c9a57d', '#5a4a3e', '#c9a57d', '#e2d3bd'], ['#b58c63', '#4a3c33', '#b58c63', '#ece4d8'], ['#8f6a4a', '#3b3029', '#8f6a4a', '#e6dccb'], ['#6f513b', '#2f2723', '#6f513b', '#d2c5b1'], ['#efe7da', '#c9a57d', '#efe7da', '#c9a57d']],
    [['#f8ecd6', '#efe6d8', '#c9a57d'], ['#f8ecd6', '#dac8ae', '#6f513b'], ['#f3e2c6', '#8f8873', '#c9a57d'], ['#f8ecd6', '#94634c', '#c9a57d'], ['#fbf4e8', '#4a4038', '#b58c63']],
    [['#eadfce', '#c9a57d', '#cdbca4', '#fbf6ec'], ['#cdbca4', '#6f513b', '#8f8873', '#f5efe5'], ['#94634c', '#c9a57d', '#dac8ae', '#fbf6ec'], ['#4a4038', '#c9a57d', '#b98d72', '#f5efe5'], ['#a3a78c', '#d9bc96', '#e2d3bd', '#fbf6ec']],
    [['#e9dfcf', '#c9a57d', '#cdbca4', '#faf6ee'], ['#d8c8b2', '#b58c63', '#a98f74', '#f7f3ec'], ['#b7a994', '#8f6a4a', '#8f8873', '#f3ece0'], ['#8f8873', '#6f513b', '#d2c5b1', '#efe7da'], ['#94634c', '#7c563c', '#b98d72', '#f3e8da']])
SETS['mag-stone'] = [['#e2d3bd', '#c9a57d', '#cdbca4', '#f5efe5'], ['#f3ede2', '#b58c63', '#a98f74', '#e2d3bd'], ['#cbb79c', '#6f513b', '#efe7da', '#f5efe5'], ['#b9aea0', '#4a4038', '#8f8873', '#efe7da'], ['#a5796a', '#6f513b', '#ead9c6', '#f5efe5'], ['#5b5650', '#c9a57d', '#b7a994', '#e6dccb']]
# Paris. extra is brass. Wood: body, brass, fronts, marble. Lamp: shade or glass, brass, detail. Art: main, gilt frame, accent, ground.
style('mag-paris', [['#74866c', '#7a4c33', '#e8dcc9', '#c9a35e'], ['#b8737a', '#8a5b3e', '#efe2d4', '#c9a35e'], ['#e6dacb', '#8a5b3e', '#b9736e', '#c9a35e'], ['#4b6280', '#6f4630', '#e6dacb', '#c4a468'], ['#7b303c', '#5f3a2a', '#e9d6c4', '#c9a35e'], ['#c99a45', '#7a4c33', '#efe4d2', '#b98f4c']],
    [['#8a5b3e', '#c9a35e', '#9a6846', '#f4efea'], ['#6f4630', '#c9a35e', '#7a4c33', '#e8dedb'], ['#f3eee6', '#c9a35e', '#f3eee6', '#f4efea'], ['#8f9d8a', '#c9a35e', '#8f9d8a', '#f4efea'], ['#5b6d80', '#c4a468', '#5b6d80', '#e9e6e4'], ['#3b3331', '#c9a35e', '#3b3331', '#dccfc8']],
    [['#fbf0df', '#c9a35e', '#f4e3d3'], ['#f4c9bd', '#c9a35e', '#fbf0df'], ['#e3ecdf', '#c9a35e', '#fbf0df'], ['#f3dca6', '#b98f4c', '#fbf0df'], ['#dbe6ee', '#c4a468', '#fbf0df']],
    [['#b9736e', '#c9a35e', '#6f8469', '#ece2d2'], ['#48617f', '#c9a35e', '#d6a55c', '#efe6d8'], ['#7b303c', '#c9a35e', '#d9b9a6', '#e6dacb'], ['#5d6b55', '#3b3331', '#c98f6e', '#f1eadf'], ['#3b3331', '#c9a35e', '#b9736e', '#f4eee4']],
    [['#e6dacb', '#c9a35e', '#b9736e', '#fbf7f0'], ['#8f9d8a', '#8a5b3e', '#e8dcc9', '#fbf7f0'], ['#c98f8c', '#c9a35e', '#7b303c', '#fbf4ee'], ['#5b7292', '#c4a468', '#d8c8b2', '#f6f4ef'], ['#7b303c', '#5f3a2a', '#d9b9a6', '#f8f0e8']])
# Marble, metal, ceramic, plaster.
SETS['mag-marble'] = [['#f6f3f0', '#c9a35e', '#4a4038', '#fbf8f3'], ['#e9dcd5', '#c9a35e', '#4a4038', '#fbf8f3'], ['#8d9a8c', '#c9a35e', '#33302e', '#f4efe6'], ['#5a5452', '#d0a24c', '#26211f', '#f4efe6'], ['#a7685f', '#c9a35e', '#33302e', '#f7efe8'], ['#6f8290', '#d5d3cf', '#33302e', '#f6f6f4']]
SETS['mag-tub'] = [['#f7f4ef', '#c9a35e', '#fdfbf7', '#cfe6e6'], ['#7d9079', '#c9a35e', '#fdfbf7', '#cfe6e6'], ['#5d748f', '#c4a468', '#fdfbf7', '#cfe6e6'], ['#c79a92', '#c9a35e', '#fdfbf7', '#cfe6e6'], ['#33302e', '#c9a35e', '#fdfbf7', '#cfe6e6'], ['#a5583f', '#3b3835', '#fdfbf7', '#cfe6e6']]
SETS['mag-rug'] = [['#a8574c', '#40506a', '#cfa66a', '#e0cdb2'], ['#6f8a94', '#3f5262', '#c98f6e', '#e4d8c4'], ['#8a9476', '#5d5140', '#b9736e', '#e6dac4'], ['#7b303c', '#2f3540', '#c9a35e', '#d8bfa2'], ['#c7a58a', '#8d6f5c', '#8d9a86', '#efe4d2']]
SETS['mag-flowers'] = [['#e9a6a0', '#6f8a5a', '#f3cfc6', '#f6f3f0'], ['#fbf6ee', '#6f8a5a', '#f4ead9', '#6f8290'], ['#b9505a', '#6f8a5a', '#cf7a7c', '#f6f3f0'], ['#e8b06a', '#6f8a5a', '#f3d3a0', '#8d9a8c'], ['#8fa7c4', '#6f8a5a', '#b9cadd', '#f6f3f0']]
# Mid-century. extra is brass or steel. Wood: walnut, legs, fronts, brass. Lamp: shade, base, brass. Rug and art: ground or first shape, second, third, fourth.
style('mag-mid', [['#6b7446', '#8b5637', '#c8952f', '#c7a052'], ['#c8952f', '#8b5637', '#6b7446', '#c7a052'], ['#b4552f', '#7a4a30', '#e9dcc3', '#c7a052'], ['#ece1cc', '#8b5637', '#b4552f', '#c7a052'], ['#3f6b6d', '#7a4a30', '#d79a3a', '#c7a052'], ['#9a5a34', '#66402b', '#ece1cc', '#c7a052']],
    [['#8b5637', '#5f3a26', '#96603f', '#c7a052'], ['#7a4a30', '#3a2a22', '#e9dcc3', '#c7a052'], ['#a9744c', '#6f4630', '#a9744c', '#c7a052'], ['#66402b', '#2f2420', '#6f4731', '#c7a052'], ['#8b5637', '#2f2b2a', '#c8952f', '#2f2b2a']],
    [['#fbf1de', '#8b5637', '#c7a052'], ['#fbf1de', '#6b7446', '#c7a052'], ['#fbf1de', '#b4552f', '#c7a052'], ['#f7dfae', '#3f6b6d', '#c7a052'], ['#fbf1de', '#2f2b2a', '#c7a052']],
    [['#ead9ba', '#c8952f', '#6b7446', '#b4552f'], ['#6b7446', '#ead9ba', '#c8952f', '#8b5637'], ['#f1e6d2', '#b4552f', '#3f6b6d', '#d79a3a'], ['#b4552f', '#ead9ba', '#d79a3a', '#6f3a26'], ['#3b4a4a', '#ead9ba', '#c8952f', '#b4552f']],
    [['#8b5637', '#dcb987', '#c8952f', '#f8f1e4'], ['#8b5637', '#dcb987', '#6b7446', '#f8f1e4'], ['#7a4a30', '#dcb987', '#b4552f', '#f8f1e4'], ['#a9744c', '#dcb987', '#3f6b6d', '#f6efe2'], ['#66402b', '#dcb987', '#9a5a34', '#ece1cc']])
SETS['mag-pot'] = [['#e9dfcd', '#8b5637', '#c8952f', '#6b7446'], ['#b4552f', '#8b5637', '#e9dfcd', '#6b7446'], ['#3f6b6d', '#a9744c', '#d79a3a', '#6b7446'], ['#2f2b2a', '#a9744c', '#e9dfcd', '#6b7446'], ['#c8952f', '#66402b', '#b4552f', '#6b7446']]
SETS['mag-leather'] = [['#9a5a34', '#66402b', '#ece1cc', '#c7a052'], ['#33302e', '#8b5637', '#ece1cc', '#c7a052'], ['#ece1cc', '#7a4a30', '#c8952f', '#c7a052'], ['#6b7446', '#8b5637', '#ece1cc', '#c7a052'], ['#b4552f', '#66402b', '#ece1cc', '#c7a052']]
# Coastal. extra is woven cane. Wood: body, legs, fronts, brass. Lamp: shade, blue ceramic, white oak or brass.
style('mag-coast', [['#f4efe5', '#d9c09c', '#4f7499', '#c79f68'], ['#e6dbc7', '#c4a47a', '#2f4b6e', '#b58a55'], ['#f5f1e8', '#d9c09c', '#8fb0c8', '#c79f68'], ['#a8c0d0', '#d9c09c', '#f5f1e8', '#c79f68'], ['#f5f1e8', '#d9c09c', '#7d9a88', '#c79f68'], ['#34506f', '#c4a47a', '#f3ede1', '#b58a55']],
    [['#d9c09c', '#c9ad85', '#dfc8a6', '#c79f68'], ['#f7f4ed', '#d9c09c', '#f7f4ed', '#c79f68'], ['#c4a47a', '#a98a62', '#c4a47a', '#b58a55'], ['#7f9db4', '#d9c09c', '#7f9db4', '#c79f68'], ['#35506c', '#c4a47a', '#35506c', '#c79f68'], ['#a9b9a8', '#d9c09c', '#a9b9a8', '#c79f68']],
    [['#fbf3e4', '#3f668f', '#d9c09c'], ['#fbf3e4', '#f3f1ec', '#d9c09c'], ['#fbf3e4', '#88abc4', '#c9a35e'], ['#fbf3e4', '#7d9a88', '#d9c09c'], ['#fbf3e4', '#24415f', '#c9a35e']],
    [['#8fb0c8', '#d9c09c', '#3f668f', '#f7f3ea'], ['#c9d8df', '#f3eee4', '#6f93ae', '#e9dcc4'], ['#7d9a88', '#c4a47a', '#4f7060', '#f7f3ea'], ['#34506f', '#d9c09c', '#1f3550', '#efe4d2'], ['#e0b9a0', '#d9c09c', '#4f7499', '#f7f3ea']],
    [['#d9c09c', '#d9c09c', '#4f7499', '#fbf8f2'], ['#c79f68', '#f3eee4', '#8fb0c8', '#fbf8f2'], ['#c4a47a', '#a98a62', '#2f4b6e', '#f7f2e8'], ['#d9c09c', '#d9c09c', '#7d9a88', '#fbf8f2'], ['#b58a55', '#8f7048', '#f3ede1', '#c3d3de']])
SETS['mag-china'] = [['#f6f4ef', '#3f668f', '#7f9fc4', '#d9c09c'], ['#3f668f', '#f6f4ef', '#8fb0c8', '#d9c09c'], ['#f6f4ef', '#4f7060', '#a9b9a8', '#d9c09c'], ['#88abc4', '#f6f4ef', '#f3ede1', '#c4a47a'], ['#f6f4ef', '#24415f', '#e9a6a0', '#c4a47a']]
def write():
    with open(os.path.join(ROOT, 'src/data/colors-magazine.json'), 'w') as o: o.write('{\n' + ',\n'.join(f' {json.dumps(k)}: {json.dumps(v)}' for k, v in SETS.items()) + '\n}\n')
