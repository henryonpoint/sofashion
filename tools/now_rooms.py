"""Walls, floors and whole rooms for the "Right now" styles. Called by now.py."""
import json, pathlib


def s(id, name, pat, styles, *cols): return {'id': id, 'name': name, 'pat': pat, 'styles': styles.split(), 'cols': [list(c) for c in cols]}


WALLS = [
    s('chalkwash', 'Chalky plaster', 'chalkwash', 'soft quiet boho cherry thrifted', ('#f1e8da', '#dccbb4'), ('#d9ccbd', '#bfae9c'), ('#ecc9bd', '#d6a496'), ('#c3cab0', '#a3ad8c'), ('#f3e0ac', '#e2c47e'), ('#b98f74', '#97705a'), ('#7a5344', '#5f3d33'), ('#8ba5a8', '#6c888c'), ('#6b4256', '#523044'), ('#6e7454', '#555b3f')),
    s('colorblock', 'Two color paint', 'colorblock', 'seventies soft cherry midcentury', ('#f1dfbd', '#c67a3a'), ('#efe2cb', '#7c7a3c'), ('#ead3ab', '#7a4629'), ('#f6e6df', '#7c2230'), ('#f3ead9', '#c9b79f'), ('#f4e6c0', '#8fa287'), ('#f4e3da', '#5b3446'), ('#eef0e6', '#5f8f94')),
    s('scallopedge', 'Scalloped paint', 'scallopedge', 'palazzo cherry coastal', ('#f8eedb', '#4fb3b5'), ('#f8eedb', '#e0523c'), ('#fbe6e0', '#8a2434'), ('#f6ecd6', '#e8a3a6'), ('#f8f0de', '#e9bf55'), ('#eef3ee', '#2f7f66'), ('#f4eedd', '#33569c')),
    s('supergraphic', 'Swooping bands', 'supergraphic', 'seventies', ('#f1dfbd', '#a8482a'), ('#efe0c2', '#7a4629'), ('#f0e2c2', '#7c7a3c'), ('#f3dfd0', '#5b3446'), ('#eee6d4', '#3f6f74')),
    s('awning', 'Cabana stripe', 'awning', 'palazzo coastal paris', ('#fbf3e2', '#58b5b6'), ('#fbf3e2', '#e4604a'), ('#fbf3e2', '#f0b2b0'), ('#fbf3e2', '#ecc75f'), ('#fbf3e2', '#3f8a6c'), ('#fbf3e2', '#4a6fb0'), ('#f3e4d6', '#8a2f3c'), ('#f3e4cc', '#6f4a35')),
    s('ticking', 'Fine stripe', 'ticking', 'cherry thrifted paris cottage', ('#fbf1e4', '#a23a48'), ('#fbf1e4', '#7a5240'), ('#f7efdf', '#7c8f6b'), ('#f4efe4', '#6d87a0'), ('#fbeee6', '#d08d86'), ('#f8f0d8', '#c99a3e'), ('#7c2230', '#a34a55')),
    s('cafecheck', 'Little gingham', 'cafecheck', 'cherry cottage thrifted', ('#fbf3e6', '#b23a48'), ('#fbf3e6', '#8a5c45'), ('#fbf3e6', '#e0a7a0'), ('#fbf3e6', '#8fa57c'), ('#fbf6e6', '#e6c46a'), ('#f7f4ec', '#7f9fbb')),
    s('bouquet', 'Garden flowers', 'bouquet', 'thrifted cottage cherry paris', ('#f4ead5', '#b2604f'), ('#dfe0c8', '#8a4b45'), ('#4c5b45', '#e9cfb0'), ('#5a2a35', '#e6b3a6'), ('#f0d9cc', '#8e3f4b'), ('#33454f', '#dfc49a'), ('#efe3c4', '#6d7f52'), ('#4a3128', '#dba98f')),
    s('vine', 'Climbing vine', 'vine', 'thrifted cottage farmhouse', ('#f6eedd', '#7c8f5c'), ('#f4e7d3', '#a86450'), ('#dfe5d2', '#5f7a55'), ('#5f6b4c', '#dcd9b2'), ('#f3e3dc', '#9a5a5f'), ('#e6e8e2', '#57748a')),
    s('brokencheck', 'Skipping checks', 'brokencheck', 'soft palazzo seventies modern', ('#f6eee0', '#c8b49b'), ('#f6eee0', '#7a4f3b'), ('#f7efdf', '#e9c877'), ('#f6efe2', '#8b2b39'), ('#f4efe2', '#5aa7a9'), ('#f4eddc', '#8d9b78')),
    s('fans', 'Shell fans', 'fans', 'palazzo deco coastal', ('#f7eede', '#5db0b0'), ('#f7e9dd', '#dd8f86'), ('#f7efda', '#d9ab4a'), ('#2f5f58', '#d9c48f'), ('#6e2331', '#e0b48c'), ('#f5efe2', '#b8a48a')),
    s('mosaic', 'Tiny tiles', 'mosaic', 'palazzo cherry seventies soft', ('#f3ebdd', '#ffffff'), ('#e3a59c', '#fbf1ea'), ('#7c2230', '#e2b9ae'), ('#58b5b6', '#f3f3e6'), ('#c67a3a', '#efd9b5'), ('#7c7a3c', '#dcd7ae'), ('#6a4332', '#b99a80'), ('#e9c35c', '#fbf3da'), ('#8fa58a', '#eef0e2')),
]
FLOORS = [
    s('cocoacheck', 'Cocoa checks', 'checker', 'cherry seventies palazzo deco', ('#f5ead8', '#6a4030'), ('#f5e6d6', '#8a2434'), ('#f7efdf', '#cdb79d'), ('#f5ebd6', '#58a9ab'), ('#f6ead2', '#d9603f'), ('#f5e9cf', '#7c7a3c'), ('#f7ece0', '#e0aaa2'), ('#efe6d6', '#3f5f55'), ('#c98d58', '#5a3322')),
    s('skipcheck', 'Skipping checks', 'brokencheck', 'soft palazzo cherry seventies', ('#f4ecdf', '#cdbba4'), ('#f4e9d8', '#6a4030'), ('#f6edda', '#e6c672'), ('#f5ece0', '#8a2434'), ('#f4eee0', '#5fa9aa'), ('#f2ecdc', '#98a585')),
    s('finechips', 'Fine terrazzo', 'finechips', 'soft palazzo modern', ('#f4ece0', '#b7a48f'), ('#f3e4d8', '#c0705c'), ('#efeee4', '#7f9a86'), ('#f5e9d2', '#cf9a48'), ('#f0ebe6', '#7a3a44'), ('#5a3d31', '#d9bfa0'), ('#e9f0ec', '#4f9a9c')),
    s('cork', 'Cork', 'cork', 'seventies midcentury', ('#d0a270', '#8f5f36'), ('#b98652', '#6d4426'), ('#e0c094', '#ab7d4c'), ('#9a6a44', '#523220')),
    s('darkboards', 'Old dark boards', 'darkboards', 'thrifted quiet cherry deco', ('#7d5136', '#4d2e1d'), ('#64402c', '#36200f'), ('#9c6b45', '#663f25'), ('#4b332a', '#271710'), ('#b98a5e', '#83583a')),
    s('gridtile', 'Colored tiles', 'gridtile', 'palazzo seventies cherry coastal', ('#5fb3b2', '#f3efe0'), ('#c5633f', '#ecd9bd'), ('#efb6ac', '#fdf5ec'), ('#7d2a36', '#e2bdb0'), ('#8b8a4a', '#e6e0ba'), ('#e6bd55', '#fbf3da'), ('#f2ebdd', '#c3b39c'), ('#6a4332', '#c3a78c'), ('#3f6f9c', '#e9eee9')),
    s('softpile', 'Deep carpet', 'softpile', 'soft seventies cherry', ('#ece1d0', '#cfbea6'), ('#d5c4b2', '#b39d88'), ('#8a5a3c', '#643d27'), ('#c57a45', '#9a5529'), ('#8a8750', '#66643a'), ('#e6c3b8', '#cb9e92'), ('#6d2531', '#4c1620'), ('#f1dfae', '#d9bf80')),
]


def write(DATA, dump):
    (DATA / 'surfaces-now.json').write_text('{\n "wall": [\n  ' + ',\n  '.join(dump(d) for d in WALLS) + '\n ],\n "floor": [\n  ' + ',\n  '.join(dump(d) for d in FLOORS) + '\n ]\n}\n')
    print(len(WALLS), 'walls', len(FLOORS), 'floors')
    p = pathlib.Path(__file__).parent / 'now_looks.py'
    if p.exists():
        import now_looks; now_looks.write(DATA, dump)
