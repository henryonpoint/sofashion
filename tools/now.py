"""Makes the "Right now" styles: python3 tools/now.py
Writes src/data/items-now-<style>.json and colors-now.json. Walls, floors and looks are in now_rooms.py."""
import importlib, json, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).parent))
import nowkit

DATA = pathlib.Path(__file__).parent.parent / 'src/data'
dump = lambda v: json.dumps(v, ensure_ascii=False, separators=(',', ':'))
colors = {}; seen = set()
for s in ('soft', 'cherry', 'seventies', 'palazzo', 'thrifted'):
    if not (pathlib.Path(__file__).parent / f'now_{s}.py').exists(): continue
    m = importlib.import_module(f'now_{s}'); nowkit.ITEMS.clear(); m.build(); colors.update(m.COLORS)
    for d in nowkit.ITEMS:
        assert d['id'] not in seen, d['id']; seen.add(d['id']); assert d['cols'] in colors, d['cols']
    (DATA / f'items-now-{s}.json').write_text('[\n' + ',\n'.join(dump(d) for d in nowkit.ITEMS) + '\n]\n'); print(s, len(nowkit.ITEMS))
(DATA / 'colors-now.json').write_text('{\n' + ',\n'.join(f' {dump(k)}:{dump(v)}' for k, v in colors.items()) + '\n}\n'); print(len(seen), 'things')
if (pathlib.Path(__file__).parent / 'now_rooms.py').exists(): importlib.import_module('now_rooms').write(DATA, dump)
