"""Colorways of the dream collection. A slot has one material in a thing: a is the main cloth or body, b wood, legs or frame, c the accent, d something extra."""
import json, os
from mag_kit import ROOT
SETS = {
    # Cloth, wood, cushions, throw: white cloud, oat, sea mist, driftwood, shell, sea grass, deep sea.
    'dream': [['#efe8dc', '#dccdb6', '#d9cdb9', '#b9c8ce'], ['#dfd2bd', '#cbae88', '#f2ebdf', '#a9bcc3'], ['#c6d2d7', '#dccdb6', '#efe8dc', '#dccdb4'], ['#cbc3b6', '#ab8f70', '#eae2d4', '#93a6a6'], ['#ecd2c4', '#d5b68f', '#f5ece1', '#c98a72'], ['#9db0a1', '#c2a176', '#ebe2d1', '#dcc79f'], ['#4b6374', '#c2a176', '#e6dccb', '#b3c3ca'], ['#c98d74', '#8f6a4c', '#f0e2d0', '#e3c9a6']],
    # Wood, feet or metal, fronts, linen or top.
    'dream-wood': [['#e0d2bd', '#c9b79e', '#ebdfcd', '#efe8dc'], ['#ece7de', '#dccdb6', '#f3efe7', '#c6d2d7'], ['#c2b19b', '#9f8d76', '#d0c1ac', '#e9e1d3'], ['#c39f72', '#a27f55', '#d2b186', '#efe5d5'], ['#8a6a4f', '#5f4736', '#9b795c', '#e3d5c2'], ['#b3c2c7', '#dccdb6', '#c2ced2', '#f0eadf'], ['#5a463a', '#b99a63', '#695246', '#d9ccba']],
    # Rug, pattern, edge.
    'dream-rug': [['#d3b98f', '#efe6d6', '#b9a27c'], ['#ece4d6', '#cfc0a8', '#ddd1bd'], ['#c3cfd4', '#eee7db', '#a3b5bc'], ['#b5a58f', '#e6dccb', '#94846e'], ['#dfb9a3', '#f3e8da', '#bf8c73'], ['#8f9f8c', '#e6ddca', '#74856f'], ['#4a4642', '#d8cbb7', '#332f2c']],
    'dream-wool': [['#ece4d6', '#cdbb9f', '#ddd1bd'], ['#d5dcdd', '#f1ebe0', '#a3b5bc'], ['#d8cbb8', '#f1e9dc', '#b9a68d'], ['#e8d0c2', '#f5ece1', '#c08d76'], ['#a9b5a4', '#ece4d3', '#7f8f79'], ['#5b6a73', '#dcd2c2', '#3f4b53']],
    # Shade, base, detail.
    'dream-lamp': [['#f6ecd9', '#dccdb6', '#efe8dc'], ['#e2c79c', '#c3a882', '#efe8dc'], ['#f6ecd9', '#b9c8ce', '#dccdb6'], ['#f3e4cc', '#8a6a4f', '#d9b36a'], ['#efd9cb', '#c98d74', '#f5ece1'], ['#e9e3d4', '#46423e', '#d9b36a']],
    # Leaves, trunk, pot, moss and younger leaves.
    'dream-plant': [['#7f9563', '#a8916f', '#e6dccb', '#a5b57f'], ['#5f7f54', '#8a6f52', '#c9b18c', '#88a26a'], ['#93a68c', '#b3a18a', '#b9c8ce', '#b7c5aa'], ['#4f6f4a', '#6f5642', '#46423e', '#7c9660'], ['#76906a', '#a8916f', '#c98d74', '#a3b482']],
    # Paint, frame, second paint, paper.
    'dream-art': [['#b4c5cc', '#dccdb6', '#dccbb0', '#f5f0e6'], ['#dcc3a0', '#c3a882', '#a9bcc3', '#f7f2e9'], ['#5f7d8c', '#dccdb6', '#cdbba0', '#f3ede2'], ['#c98d74', '#8a6a4f', '#e2c7a6', '#f7f0e4'], ['#94a58f', '#c2a176', '#d8caa9', '#f5f0e4'], ['#2f2c2a', '#2f2c2a', '#b99a63', '#f1eadd']],
    # Kids: wood or paint, cloth, second cloth, linen: oak and sage, white and sky, oak and clay, white and rose, walnut and navy, sage and butter.
    'dream-kids': [['#dcc6a4', '#a9b89c', '#e3c08a', '#f3ece0'], ['#f0ebe2', '#a9c0cc', '#e2cfae', '#f6f1e8'], ['#d3b48a', '#c98d74', '#e6cfa6', '#f2e8da'], ['#f1ebe3', '#dfb0a4', '#c9b9a0', '#f7efe8'], ['#8a6a4f', '#4b6374', '#d8a860', '#ece2d2'], ['#aab79f', '#e6cc8f', '#c98d74', '#f5eedf'], ['#e2d0b3', '#b7a7c4', '#dfc3b8', '#f4eee6']],
    # Leather or cloth, steel, wood or cushion, throw: cognac, black, bottle green, stone, oxblood, navy.
    'loft': [['#a8683f', '#2f2d2c', '#8f6541', '#e5d9c6'], ['#3a3431', '#2a2827', '#a57d53', '#d8c6aa'], ['#4a5a48', '#2f2d2c', '#a57d53', '#d9c7a4'], ['#cfc6b8', '#3a3836', '#9c754c', '#a8683f'], ['#6e2f2c', '#2f2d2c', '#8f6541', '#e0cfb6'], ['#39485a', '#8c8a88', '#b08a5e', '#d6c8b2']],
    # Steel, wood, accent, extra.
    'loft-iron': [['#33302f', '#a0754a', '#b8965a', '#e5d9c6'], ['#8b8986', '#b98f61', '#33302f', '#dcd3c5'], ['#4d5a53', '#8f6541', '#b8965a', '#e8ddca'], ['#e6e0d6', '#c3a07a', '#a8683f', '#f3ede2'], ['#7a3f30', '#6d4d35', '#b8965a', '#e5d9c6'], ['#b08d4f', '#5c4232', '#33302f', '#efe5d5']],
    # Rug, pattern, edge.
    'loft-rug': [['#a9563f', '#e3d1b5', '#3b3d4a'], ['#575450', '#d9cebd', '#2f2d2c'], ['#d9cfbf', '#8a7f72', '#a8683f'], ['#46566a', '#d8c9ae', '#a9563f'], ['#6d7a5c', '#e2d5b8', '#3a3f36']],
    # First paint, frame, second paint, paper.
    'loft-art': [['#2c2a29', '#2c2a29', '#b4613d', '#f0e8da'], ['#b4613d', '#a0754a', '#2f4250', '#f2eadc'], ['#36506a', '#2c2a29', '#d8a24a', '#f0ebe0'], ['#8a8f7c', '#a0754a', '#dccdb6', '#f5efe3'], ['#c98f8a', '#e6e0d6', '#6e2f2c', '#f7efe6']],
}


def write():
    with open(os.path.join(ROOT, 'src/data/colors-dream.json'), 'w') as o: o.write('{\n' + ',\n'.join(f' {json.dumps(k)}: {json.dumps(v)}' for k, v in SETS.items()) + '\n}\n')
