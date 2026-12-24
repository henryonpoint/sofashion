"""Makes the "Right now" styles: python3 tools/now.py
Writes src/data/items-now-<style>.json and colors-now.json. Walls, floors and looks are in now_rooms.py."""
import importlib, json, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).parent))
import nowkit

DATA = pathlib.Path(__file__).parent.parent / 'src/data'
dump = lambda v: json.dumps(v, ensure_ascii=False, separators=(',', ':'))
# Pieces with a lot on them get fewer facets.
LIGHTER = {'sm-puff-sofa': .85, 'sm-roll-bed': .85, 'sm-coffee-corner': .7, 'cc-velvet-sofa': .7, 'cc-scallop-bed': .7, 'cc-star-vanity': .75, 'cc-shoe-shelf': .8, 'cc-juice-cart': .75, 'sc-slouch-sofa': .75, 'sc-record-console': .7, 'sc-burl-bed': .8, 'pp-glass-chandelier': .75, 'pp-scallop-sofa': .75, 'pp-cabana-bed': .8, 'pp-painted-plates': .75, 'pp-arch-cabinet': .75, 'pp-lemon-tree': .8, 'pp-lacquer-wardrobe': .7, 'th-floral-sofa': .8, 'th-brass-bed': .7, 'th-hutch': .8, 'th-hanging-ivy': .6, 'th-plant-stand': .8, 'th-writing-desk': .8, 'th-tulip-pendant': .75, 'th-gallery-wall': .8, 'th-bookcase': .8}
colors = {}; seen = set()
for s in ('soft', 'cherry', 'seventies', 'palazzo', 'thrifted'):
    if not (pathlib.Path(__file__).parent / f'now_{s}.py').exists(): continue
    m = importlib.import_module(f'now_{s}'); nowkit.ITEMS.clear(); m.build(); colors.update(m.COLORS)
    for d in nowkit.ITEMS:
        if d['id'] in LIGHTER: nowkit.lighter(d, LIGHTER[d['id']])
    for d in nowkit.ITEMS:
        assert d['id'] not in seen, d['id']; seen.add(d['id']); assert d['cols'] in colors, d['cols']
    (DATA / f'items-now-{s}.json').write_text('[\n' + ',\n'.join(dump(d) for d in nowkit.ITEMS) + '\n]\n'); print(s, len(nowkit.ITEMS))
(DATA / 'colors-now.json').write_text('{\n' + ',\n'.join(f' {dump(k)}:{dump(v)}' for k, v in colors.items()) + '\n}\n'); print(len(seen), 'things')
if (pathlib.Path(__file__).parent / 'now_rooms.py').exists(): importlib.import_module('now_rooms').write(DATA, dump)
