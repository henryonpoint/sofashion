"""A ready-made walk-in closet for every style: python3 tools/closet_looks.py writes src/data/closet-looks.json.
Three plans for a room of 5.4 x 4.8 m; walls, rug, lamp and flowers are the style's own, taken from its other rooms."""
import glob, json, pathlib

DATA = pathlib.Path(__file__).parent.parent / 'src/data'
ITEMS = {i['id']: i for f in glob.glob(str(DATA / 'items-*.json')) for i in json.load(open(f))}
# Style: plan, color of the cupboards, color of the soft things.
STYLES = dict(modern=(1, 0, 0), pastel=(2, 4, 4), boho=(0, 1, 5), retro=(1, 6, 7), beachy=(2, 8, 8), luxurious=(1, 0, 9), classic=(0, 0, 6), cottage=(2, 5, 4), midcentury=(0, 2, 2), coastal=(1, 6, 0), paris=(1, 0, 4), farmhouse=(2, 1, 6), quiet=(0, 1, 1), deco=(1, 9, 9), soft=(2, 0, 4), cherry=(0, 7, 7), seventies=(1, 2, 9), palazzo=(0, 3, 0), thrifted=(2, 2, 5), bleached=(1, 8, 1), loft=(0, 3, 2), skyline=(1, 3, 0), engawa=(2, 1, 1), alpine=(1, 1, 0), lodge=(0, 1, 5))


def own(style, looks):
    """The first free rug, ceiling lamp and flowers this style uses anywhere."""
    out = {}
    for l in looks:
        things = [t for r in ([l] + list((l.get('rooms') or {}).values())) for t in r.get('things', [])] + (l.get('bed') or []) + (l.get('living') or [])
        for t in things:
            d = ITEMS[t['i']]
            k = 'rug' if d['place'] == 'rug' else 'lamp' if d['place'] == 'hang' and d.get('light') else 'small' if d['place'] == 'small' and d['cat'] == 'plant' else None
            if k and k not in out and not d.get('price') and (k != 'rug' or d['size'][0] <= 3.2) and not t['i'].startswith('kid-'):
                out[k] = {'i': t['i'], 'c': t.get('c', 0)}
    return out


def plan(n, k, s, mine):
    at = lambda i, x, z, r=0, c=k: {'i': i, 'c': c, 'at': [x, z], **({'r': r} if r else {})}
    if n == 0:
        t = [at('closet-shoe-wall', -0.6, -2.11), at('closet-bag-shelves', 0.6, -2.11), at('closet-dresses', -1.8, -2.11), at('closet-tops', 1.8, -2.11), at('closet-sweaters', -2.41, -1.2, 1), at('closet-three-mirror', 2.45, -0.8, 3), at('closet-island', 0, -0.45)]
        t += [at('closet-pouf', 0, 0.95, c=s), {'i': 'closet-scarves', 'c': k, 'at': [0.1, 1.7], 'wall': 'left'}]
    elif n == 1:
        t = [at('closet-three-mirror', 0, -2.15), at('closet-tops', -1.48, -2.11), at('closet-shoe-wall', 1.48, -2.11), at('closet-dresses', -2.41, -1.2, 1), at('closet-bag-shelves', 2.41, -1.2, 3), at('closet-island', 0, -0.45), at('closet-pouf', 0, 0.95, c=s)]
        t += [at('closet-sweaters', -2.41, 0.0, 1), at('closet-shoe-bench', 2.48, 0.02, 3, s), {'i': 'closet-hat-pegs', 'c': k, 'at': [0.02, 1.7], 'wall': 'right'}]
    else:
        t = [at('closet-dresses', -0.6, -2.11), at('closet-shoe-wall', 0.6, -2.11), at('closet-bag-shelves', 1.8, -2.11), at('closet-tops', -1.8, -2.11), at('closet-three-mirror', -2.45, -0.75, 1), at('closet-sweaters', 2.41, -1.2, 3), at('closet-island', 0.1, -0.4)]
        t += [at('closet-shoe-bench', 2.48, 0.02, 3, s), at('closet-pouf', 0.1, 0.95, c=s), {'i': 'closet-hat-pegs', 'c': k, 'at': [0.02, 1.7], 'wall': 'right'}]
    isle = next(i for i, q in enumerate(t) if q['i'] == 'closet-island')
    t += [{'i': 'closet-jewel-tree', 'c': k, 'on': isle, 'at': [-0.5, 0]}, {**mine.get('small', {'i': 'paris-flowers', 'c': (k + s) % 3}), 'on': isle, 'at': [0.5, 0]}]
    t += [{**mine['rug'], 'at': [0, 0.25]}] if 'rug' in mine else []
    lamp = mine.get('lamp', {'i': 'closet-chandelier', 'c': k})
    return t + [{**lamp, 'at': [0, -0.45]}]


if __name__ == '__main__':
    base = {l['style']: [l] for l in json.load(open(DATA / 'looks.json'))}
    for f in sorted(glob.glob(str(DATA / 'looks/*.json'))):
        l = json.load(open(f)); base.setdefault(l['style'], []).append(l)
    out = {s: {'things': plan(*STYLES[s], own(s, base[s]))} for s in STYLES}
    (DATA / 'closet-looks.json').write_text('{\n' + ',\n'.join(f' {json.dumps(k)}:{json.dumps(v, separators=(",", ":"))}' for k, v in out.items()) + '\n}\n')
    print(len(out), 'closets', set(base) - set(out))
