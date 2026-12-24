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
def write():
    with open(os.path.join(ROOT, 'src/data/colors-magazine.json'), 'w') as o: o.write('{\n' + ',\n'.join(f' {json.dumps(k)}: {json.dumps(v)}' for k, v in SETS.items()) + '\n}\n')
